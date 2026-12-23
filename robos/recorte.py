"""Recorte da foto principal dos produtos (CwTrends): tamanho certo desde o primeiro instante, sem a foto crescer depois.
So le a API publica. Grava site/dados/recorte.css, uma regra por foto (pelo nome do arquivo). Substitui o recorte feito no navegador (cwTrim) nos cards.
Uso: python robos/recorte.py"""
import io, json, os, re, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

LOJA, SAIDA, MEM = "https://www.cwtrends.com.br", "site/dados/recorte.css", "site/dados/recorte.json"


def get(url, tent=4):
    for i in range(tent):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "cw-robo"}), timeout=40) as r:
                return r.read()
        except Exception:
            if i == tent - 1:
                raise
            time.sleep(2 * (i + 1))


def caixa(url):
    im = Image.open(io.BytesIO(get(url))).convert("RGBA")
    im = Image.alpha_composite(Image.new("RGBA", im.size, (255,) * 4), im).convert("RGB")
    k = min(1, 700 / max(im.size))
    im = im.resize((round(im.width * k), round(im.height * k)))
    m = Image.eval(im, lambda v: 255 if v < 238 else 0).split()
    a = Image.merge("RGB", m).convert("L").point(lambda v: 255 if v else 0)
    b = a.getbbox()
    if not b:
        return None
    pad = round(max(b[2] - b[0], b[3] - b[1]) * .03)
    x0, y0, x1, y1 = max(0, b[0] - pad), max(0, b[1] - pad), min(im.width, b[2] + pad), min(im.height, b[3] + pad)
    L = max(im.size)  # a foto fica contida num quadrado
    ox, oy = (L - im.width) / 2, (L - im.height) / 2
    w, h = (x1 - x0) / L, (y1 - y0) / L
    cx, cy = (ox + (x0 + x1) / 2) / L, (oy + (y0 + y1) / 2) / L
    s = min(1 / w, 1 / h)
    return [round(-(cx - .5) * s * 100, 1), round(-(cy - .5) * s * 100, 1), round(s, 3)]


mem = json.load(open(MEM)) if os.path.exists(MEM) else {}
urls, pg = [], 1
while True:
    d = json.loads(get(f"{LOJA}/web_api/products?available=1&limit=50&page={pg}"))
    for x in d.get("Products", []):
        im = x["Product"].get("ProductImage") or []
        if im and im[0].get("https"):
            urls.append(im[0]["https"])
    if pg * 50 >= int(d["paging"]["total"]):
        break
    pg += 1
urls = sorted(set(urls))
nomes = {u: u.split("/")[-1] for u in urls}
falta = [u for u in urls if nomes[u] not in mem]


def um(u):
    try:
        return nomes[u], caixa(u)
    except Exception as e:
        print("erro", nomes[u], e)
        return nomes[u], False


with ThreadPoolExecutor(8) as ex:
    for n, c in ex.map(um, falta):
        if c is not False:
            mem[n] = c
vivos = {nomes[u] for u in urls}
mem = {n: c for n, c in sorted(mem.items()) if n in vivos}
if len(mem) < 100:
    raise SystemExit("poucas fotos lidas, nao gravo")
json.dump(mem, open(MEM, "w"), ensure_ascii=False, separators=(",", ":"))
css = ["div.product .image .space-image{overflow:hidden}"]
regra = {}  # pelo fim do nome do arquivo (mesmo fim = mesma foto). O tema tira o data-src depois de carregar, por isso os dois.
for n, c in mem.items():
    if c and c[2] > 1.02:
        regra[n[-20:]] = c
for f, c in regra.items():
    css.append(f'.product .image img[data-src$="{f}"],.product .image img[src$="{f}"]{{transform:translate({c[0]}%,{c[1]}%) scale({c[2]})}}')
open(SAIDA, "w").write("\n".join(css))
print(len(mem), "fotos", len(falta), "novas", len(css), "regras")
