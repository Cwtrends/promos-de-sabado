"""Foto principal de cada produto pro catálogo do Meta (26/12/2026, ok do Juliano: "Corrige todos").
O feed da Tray chegava no Meta com a tabela nutricional como foto principal. Este arquivo manda sempre a foto 1 do site.
O Compre & Ganhe continua com a foto do brinde, que vem da planilha Feed Meta Pix (prioridade 1 no Gestor de Comércio)."""
import csv, io, json, os, sys, time, urllib.request
B = 'https://www.cwtrends.com.br/web_api/products?limit=50&available=1&page='
def pega(u):
    for t in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 CWFotos'}), timeout=40))
        except Exception as e:
            erro = e; time.sleep(3 * (t + 1))
    raise erro
L, pg, tot = {}, 1, None
while True:
    d = pega(B + str(pg)); tot = int(d['paging']['total'])
    for x in d['Products']:
        p = x['Product']; f = [i.get('https') for i in p.get('ProductImage') or [] if i.get('https')]
        if f and 'images.tcdn.com.br' in f[0]: L[int(p['id'])] = f[0]
    if pg * 50 >= tot or not d['Products']: break
    pg += 1; time.sleep(.3)
if len(L) < tot * .9: sys.exit(f'só {len(L)} fotos de {tot} produtos: não gravei')
s = io.StringIO(); w = csv.writer(s, lineterminator='\n'); w.writerow(['id', 'image_link'])
for i in sorted(L): w.writerow([i, L[i]])
a = os.path.join(os.path.dirname(__file__), '..', 'site', 'dados', 'fotos-meta.csv')
open(a, 'w', encoding='utf-8').write(s.getvalue()); print(len(L), 'fotos de', tot, 'produtos')
