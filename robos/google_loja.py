"""Arquivos que o Google Merchant Center le 1 vez por dia. Sem chave nenhuma, so le paginas publicas.
site/dados/google-loja.tsv   = o que tem na loja fisica (codigo CW1874 do Perfil da Empresa). O estoque do site e o mesmo da loja.
site/dados/google-roupas.tsv = cor, genero, idade e tamanho das roupas (robos/roupas.json).
O feed da Tray so traz produto com estoque: saiu do feed, sai daqui."""
import html, json, re, sys, time, urllib.request

LOJA = "https://www.cwtrends.com.br"
FEED = LOJA + "/xml/xml.php?Chave==A3boNXZsd2bvdGf3kjNwITO"
CODIGO = "CW1874"


def get(url, tent=3):
    for i in range(tent):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 cw-robo"}), timeout=60) as r:
                return r.read()
        except Exception:
            if i == tent - 1:
                raise
            time.sleep(3 * (i + 1))


def campo(it, tag):
    m = re.search(rf"<{tag}>(.*?)</{tag}>", it, re.S)
    return html.unescape(m.group(1)).strip() if m else ""


def grava(arq, linhas):
    open(arq, "w", encoding="utf8").write("\n".join("\t".join(l) for l in linhas) + "\n")


itens = get(FEED).decode("iso-8859-1").split("<item>")[1:]
if len(itens) < 150:
    sys.exit(f"feed veio curto ({len(itens)}), nada gravado")
loja, no_feed = [], set()
for it in itens:
    i, nome = campo(it, "g:id"), campo(it, "title")
    if campo(it, "g:availability") != "in stock":
        continue
    no_feed.add(i)
    kit = campo(it, "g:is_bundle").lower() in ("yes", "true") or "kits internos" in campo(it, "g:product_type")
    if kit or re.search(r"promo de s[aá]bado|teste|^kit\b", nome, re.I):
        continue
    loja.append(i)
grava("site/dados/google-loja.tsv", [["store_code", "id", "availability"]] + [[CODIGO, i, "in_stock"] for i in sorted(loja, key=int)])

ORDEM = ["PP", "P", "M", "G", "GG", "XG", "XGG", "EGG"]
roupas = [["id", "color", "gender", "age_group", "size"]]
for i, r in json.load(open("robos/roupas.json", encoding="utf8")).items():
    if i == "_" or i not in no_feed:
        continue
    if len(r) > 2:
        tam = r[2]
    else:
        vs = [v["Variant"] for v in json.loads(get(f"{LOJA}/web_api/variants?product_id={i}&limit=50")).get("Variants", [])]
        ts = {v["Sku"][0]["value"].replace(" ", "").split("/")[0] for v in vs if str(v.get("available")) == "1" and v.get("Sku")}
        tam = "/".join(sorted(ts, key=lambda t: (ORDEM.index(t) if t in ORDEM else 99, t)))
    if tam:
        roupas.append([i, r[0], r[1], "adult", tam])
grava("site/dados/google-roupas.tsv", roupas)
print(len(loja), "na loja,", len(roupas) - 1, "roupas, feed", len(itens))
