"""site/dados/google-codigos.tsv: codigo de barras e prazo de separacao de cada produto, pro Google Merchant ler 1 vez por dia.
Por que existe: o feed da Tray so manda o codigo do produto pai. Quem tem sabor vai sem codigo (239 de 341 em 27/12/2026),
e o Google juntava o sache de 30g com o pacote de 810g. O codigo de cada sabor esta na Tray: aqui vai o do sabor mais vendido com estoque.
Escolhido uma vez, o sabor so troca se o codigo sair do cadastro ou zerar o estoque. Sem chave nenhuma, so le paginas publicas."""
import csv, datetime as dt, json, os, re, sys, time, urllib.request
sys.argv = sys.argv[:1]
AQ = "site/dados/google-codigos.tsv"
LOJA = "https://www.cwtrends.com.br"
fonte = open("robos/google_loja.py", encoding="utf8").read()
FEED = LOJA + re.search(r'LOJA \+ "(/xml/[^"]+)"', fonte).group(1)
# dias em que a loja nao separa pedido (alem de sabado e domingo). Fim do recesso: 05/01/2027
VOLTA = dt.date(2027, 1, 5)
FERIADOS = {dt.date(2027, 2, 8), dt.date(2027, 2, 9), dt.date(2027, 3, 26), dt.date(2027, 4, 21), dt.date(2027, 5, 27), dt.date(2027, 9, 7), dt.date(2027, 9, 8), dt.date(2027, 10, 12), dt.date(2027, 11, 2), dt.date(2027, 11, 15)}


def get(url, tent=3):
    for i in range(tent):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 cw-robo"}), timeout=60) as r:
                return r.read()
        except Exception:
            if i == tent - 1:
                raise
            time.sleep(3 * (i + 1))


def vale(e):
    """confere o digito do codigo de barras; os que comecam com 2 sao de uso interno e o Google recusa"""
    e = (e or "").strip()
    if not re.fullmatch(r"\d{8}|\d{12,14}", e):
        return False
    z = e.zfill(14)
    if z[:2] in ("02", "04") or (len(e) == 13 and e[0] == "2"):
        return False
    return (10 - sum(int(c) * (3 if i % 2 == 0 else 1) for i, c in enumerate(z[:13])) % 10) % 10 == int(z[13])


def prazo(hoje):
    """dias uteis ate o pedido sair. No recesso, conta ate o dia da volta. Fora dele, 0 (ate 12h) a 1."""
    if hoje >= VOLTA:
        return 0, 1
    n, d = 0, hoje
    while d < VOLTA:
        d += dt.timedelta(1)
        n += d.weekday() < 5
    return n, n


campo = lambda it, t: (re.search(rf"<{t}>(.*?)</{t}>", it, re.S) or [0, ""])[1].replace("<![CDATA[", "").replace("]]>", "").strip()
itens = get(FEED).decode("iso-8859-1").split("<item>")[1:]
if len(itens) < 150:
    sys.exit(f"feed veio curto ({len(itens)}), nada gravado")
pais = {campo(i, "g:id"): campo(i, "g:gtin") for i in itens}
antes = {}
if os.path.exists(AQ):
    antes = {l["id"]: l["gtin"] for l in csv.DictReader(open(AQ, encoding="utf8"), delimiter="\t")}
# todos passam pela conferencia: codigo que o cadastro repete em mais de 1 sabor nao prova qual sabor e, entao nao vai
falta = list(pais)
var = {}
for k in range(0, len(falta), 8):
    pg = 1
    while True:
        d = json.loads(get(f"{LOJA}/web_api/products/variants?product_id={','.join(falta[k:k+8])}&limit=50&page={pg}"))
        for x in d.get("Variants", []):
            var.setdefault(str(x["Variant"]["product_id"]), []).append(x["Variant"])
        if pg * 50 >= int(d["paging"]["total"]):
            break
        pg += 1
esc, duvida = {i: g for i, g in pais.items() if vale(g) and not var.get(i)}, []
for i in falta:
    if not var.get(i):
        continue
    todos = [(v.get("ean") or "").strip() for v in var[i]]
    vs = [v for v in var[i] if str(v.get("available")) == "1" and vale(v.get("ean")) and todos.count(v["ean"].strip()) == 1]
    if any(todos.count(e) > 1 for e in todos if e):
        duvida.append(i)
    if vs:
        cod = [v["ean"].strip() for v in vs]
        esc[i] = antes[i] if antes.get(i) in cod else max(vs, key=lambda v: (int(v.get("quantity_sold") or 0), -int(v["id"])))["ean"].strip()
ruins = {e for i in duvida for e in [(v.get("ean") or "").strip() for v in var[i]] if e and [(v.get("ean") or "").strip() for v in var[i]].count(e) > 1}
esc = {i: "" if g in ruins else g for i, g in esc.items()}
# mesmo codigo em 2 produtos confunde o Google: fica so no primeiro (o de linha), menos no de validade curta
usado, dup = {}, 0
for i in sorted(esc, key=int):
    if esc[i] in usado:
        esc[i] = ""; dup += 1
    else:
        usado[esc[i]] = i
# o Google le a 0h: a rodada das 23h35 ja conta como o dia seguinte
hoje = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(hours=2)).date()
a, b = prazo(hoje)
with open(AQ, "w", encoding="utf8") as f:
    f.write("id\tgtin\tmin_handling_time\tmax_handling_time\n")
    for i in sorted(pais, key=int):
        f.write(f"{i}\t{esc.get(i, '')}\t{a}\t{b}\n")
print(len(pais), "produtos,", sum(bool(x) for x in esc.values()), "com codigo (antes", sum(vale(g) for g in pais.values()), "), repetidos", dup, ", separacao", a, "a", b, ", sabores com codigo repetido no cadastro:", duvida)
