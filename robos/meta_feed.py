"""Dados complementares do catálogo do Meta: preço no Pix (planilha Feed Meta Pix) + foto certa de TODOS os produtos.
26/12/2026, ok do Juliano ("Corrige todos"). A planilha mandava a foto em branco fora do Compre & Ganhe e o Meta
trocava a foto principal pela segunda do site, que é a tabela nutricional. Aqui nenhuma linha sai sem foto.
Ordem da foto: aba fotos_cg (brinde no círculo) > coluna image_link da planilha > foto 1 do site (robos/fotos_meta.py)."""
import csv, io, os, sys, time, urllib.request
P = 'https://docs.google.com/spreadsheets/d/1t5_ZC-iRkGWQBVTex-owssnU7IdPg6jciPvp6opDjG4/export?format=csv&gid='
D = os.path.join(os.path.dirname(__file__), '..', 'site', 'dados')
def aba(gid):
    for t in range(4):
        try:
            x = urllib.request.urlopen(urllib.request.Request(P + gid, headers={'User-Agent': 'Mozilla/5.0'}), timeout=40).read().decode('utf-8')
            if x.startswith('id,'): return list(csv.DictReader(io.StringIO(x)))
            erro = 'resposta sem cabeçalho'
        except Exception as e: erro = e
        time.sleep(5 * (t + 1))
    sys.exit(f'planilha não abriu ({erro}): nada gravado')
pr = [r for r in aba('0') if (r.get('id') or '').strip()]
ok = lambda u: (u or '').startswith('https://images.tcdn.com.br/')
cg = {r['id'].strip(): r['image_link'].strip() for r in aba('756380514') if ok(r.get('image_link'))}
st = {r['id']: r['image_link'] for r in csv.DictReader(open(os.path.join(D, 'fotos-meta.csv'), encoding='utf-8'))}
s = io.StringIO(); w = csv.writer(s, lineterminator='\n'); w.writerow(['id', 'price', 'sale_price', 'image_link']); n = 0; sem = []
for r in pr:
    i = r['id'].strip(); f = cg.get(i) or (r.get('image_link') if ok(r.get('image_link')) else '') or st.get(i)
    if not f: sem.append(i); continue   # sem foto certa a linha não sai: melhor o Meta usar só o feed da Tray
    w.writerow([i, r.get('price', ''), r.get('sale_price', ''), f]); n += 1
if n < 250: sys.exit(f'só {n} linhas: nada gravado')
open(os.path.join(D, 'meta-feed.csv'), 'w', encoding='utf-8').write(s.getvalue())
print(n, 'produtos,', len(cg), 'com foto de brinde, sem foto:', sem)
