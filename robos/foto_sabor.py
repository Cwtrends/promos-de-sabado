"""Robo da foto por sabor (CwTrends).

Para cada produto com sabor:
- descobre qual sabor aparece na foto principal (compara a foto com a foto de cada sabor);
- se esse sabor esgotou, troca as fotos do produto pelas fotos do primeiro sabor disponivel;
- grava site/sabor/foto.json {produto: sabor da foto}, que o site usa pra abrir a pagina ja com esse sabor marcado.

Leitura pela API publica da loja. Escrita pela rota ct do Painel (chave em CT_KEY).
Uso: python foto_sabor.py [--aplicar]
"""
import io, json, os, re, sys, time, urllib.request
from PIL import Image

LOJA = "https://www.cwtrends.com.br"
ROTA = os.environ.get("CT_URL", "")
CHAVE = os.environ.get("CT_KEY", "")
APLICA = "--aplicar" in sys.argv
SAIDA = os.environ.get("SAIDA", "site/sabor/foto.json")


def get(url, tent=3):
    for i in range(tent):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "cw-robo"}), timeout=40) as r:
                return r.read()
        except Exception:
            if i == tent - 1:
                raise
            time.sleep(2)


def js(path):
    return json.loads(get(LOJA + path))


_hash = {}


def ahash(url):
    if url in _hash:
        return _hash[url]
    try:
        im = Image.open(io.BytesIO(get(url))).convert("RGBA")
        fundo = Image.new("RGBA", im.size, (255, 255, 255, 255))
        im = Image.alpha_composite(fundo, im).convert("RGB").resize((24, 24))
        h = [c for px in im.getdata() for c in px]
    except Exception:
        h = None
    _hash[url] = h
    return h


def dist(a, b):
    return sum(abs(x - y) for x, y in zip(a, b)) / len(a)


def ct(ops):
    body = json.dumps({"k": CHAVE, "ops": ops}).encode()
    req = urllib.request.Request(ROTA, data=body, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read())


def produtos():
    out, pg = [], 1
    while True:
        r = js(f"/web_api/products?available=1&has_variation=1&limit=50&page={pg}")
        ps = [x["Product"] for x in r.get("Products", [])]
        out += ps
        if len(ps) < 50:
            return out
        pg += 1


def main():
    try:
        mapa = json.load(open(SAIDA))
    except Exception:
        mapa = {}
    novo, trocas = {}, []
    for p in produtos():
        if str(p.get("has_variation")) != "1" or str(p.get("is_kit")) == "1" or re.search(r"camiseta|regata|bon[eé]|meia|shorts", p["name"], re.I):
            continue
        pid = str(p["id"])
        vs = [x["Variant"] for x in js(f"/web_api/products/variants?product_id={pid}&limit=50").get("Variants", [])]
        nomes = " ".join(" ".join(s.get("type", "") for s in v.get("Sku", [])) for v in vs).lower()
        if "sabor" not in nomes:
            continue
        vs = [v for v in vs if v.get("VariantImage")]
        ok = [v for v in vs if str(v.get("available")) == "1"]
        if not ok:
            continue
        imgs = p.get("ProductImage") or []
        if not imgs:
            continue
        h0 = ahash(imgs[0].get("https"))
        if not h0:
            continue
        # sabor da foto principal: o mais parecido
        best, bd = None, 999
        for v in vs:
            h = ahash(v["VariantImage"][0].get("https"))
            if h:
                d = dist(h0, h)
                if d < bd:
                    best, bd = v, d
        if best is None or bd > 4:  # foto principal nao bate com nenhum sabor: deixa como esta
            continue
        if str(best.get("available")) == "1":
            novo[pid] = str(best["id"])
            continue
        alvo = ok[0]
        fotos = [i.get("https") for i in alvo["VariantImage"] if i.get("https")]
        nome_old = " ".join(s["value"] for s in best.get("Sku", []))
        nome_new = " ".join(s["value"] for s in alvo.get("Sku", []))
        trocas.append({"id": pid, "produto": p["name"], "de": nome_old, "para": nome_new, "fotos": fotos})
        novo[pid] = str(alvo["id"])
    print(f"{len(novo)} produtos com sabor na foto, {len(trocas)} pra trocar")
    for t in trocas:
        print(f"  {t['id']} {t['produto']}: {t['de']} -> {t['para']}")
    if APLICA and trocas:
        for i in range(0, len(trocas), 20):
            lote = trocas[i:i + 20]
            ops = [{"m": "post", "c": f"/products/{t['id']}/images",
                    "b": {"Images": {f"picture_source_{n + 1}": u for n, u in enumerate(t['fotos'][:6])}}} for t in lote]
            r = ct(ops)
            print(json.dumps(r)[:600])
    if APLICA:
        os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
        json.dump(novo, open(SAIDA, "w"), separators=(",", ":"), sort_keys=True)


if __name__ == "__main__":
    main()
