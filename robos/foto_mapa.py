"""Mapa da foto principal por sabor (CwTrends). So le a API publica da loja, sem chave nenhuma.
Grava site/sabor/foto.json {produto: id do sabor que aparece na foto principal}.
Quem usa: a pagina do produto (abre com esse sabor marcado) e o robo do Painel CW (fs22Rodar), que troca a foto quando esse sabor zera.
Uso: python robos/foto_mapa.py"""
import io, json, re, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

LOJA, SAIDA = "https://www.cwtrends.com.br", "site/sabor/foto.json"
# foto principal diferente da foto do sabor, conferida no olho em 22/12 (arquivo da foto -> sabor)
FIXO = {
 "100_whey_pote_900g_max_titanium_1_20261119222243_ae927e9d7c33.jpg": "669",
 "gold_whey_900g_adaptogen_1_20261119222248_b8a466a6e503.jpg": "5140",
 "whey_grego_havanna_bar_40g_nutrata_1_20261119222316_9dee2bc2ffb2.jpg": "3872",
 "vasculor_pr_treino_sem_cafena_300g_darkness_1_20261119222336_b220f71e0ced.jpg": "4754",
 "colgeno_verisol_youth_300g_adaptogen_1_20261119222444_6b29fd12e44f.jpg": "6532",
 "pasta_de_amendoim_1kg_la_ganexa_5600_1_22cdfa3b789ae06a6bf49b69b4b185e4.jpg": "6692",
 "saltz_pastilha_de_eletrlitos_13g_z2_foods_1_20261119222201_eb191cb46893.jpg": "6914",
 "go_gel_recovery_30g_caixa_com_10_atlhetica_nutri_1_20261119222607_ba02a55c2567.jpg": "7320",
 "psichotic_black_pre_workout_300g_demons_lab_6542_1_2e3b3986d5f9fb754b15e20bc8b2ba70.jpg": "7352"
}


def get(url, tent=4):
    for i in range(tent):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "cw-robo"}), timeout=40) as r:
                return r.read()
        except Exception:
            if i == tent - 1:
                raise
            time.sleep(2 * (i + 1))


def js(p):
    return json.loads(get(LOJA + p))


def ahash(url):
    try:
        im = Image.open(io.BytesIO(get(url))).convert("RGBA")
        return Image.alpha_composite(Image.new("RGBA", im.size, (255,) * 4), im).convert("RGB").resize((24, 24)).tobytes()
    except Exception:
        return None


def um(p):
    pid = str(p["id"])
    vs = [x["Variant"] for x in js(f"/web_api/products/variants?product_id={pid}&limit=50").get("Variants", [])]
    if "sabor" not in " ".join(s.get("type", "") for v in vs for s in v.get("Sku", [])).lower():
        return None
    vs = [v for v in vs if v.get("VariantImage")]
    im = p.get("ProductImage") or []
    h0 = ahash(im[0].get("https")) if im and vs else None
    if not h0:
        return None
    fx = FIXO.get(im[0]["https"].split("/")[-1])
    if fx:
        return (pid, p["name"]) + (next((v for v in vs if str(v["id"]) == fx), None), 0)
    best, bd = None, 999
    for v in vs:
        h = ahash(v["VariantImage"][0].get("https"))
        d = sum(abs(a - b) for a, b in zip(h0, h)) / len(h0) if h else 999
        if d < bd:
            best, bd = v, d
    return pid, p["name"], best, bd


def main():
    ps, pg = [], 1
    while True:
        l = [x["Product"] for x in js(f"/web_api/products?available=1&has_variation=1&limit=50&page={pg}").get("Products", [])]
        ps += l
        if len(l) < 50:
            break
        pg += 1
    ps = [p for p in ps if str(p.get("has_variation")) == "1" and str(p.get("is_kit")) != "1" and not re.search(r"camiseta|regata|bon[eé]|meia|shorts", p["name"], re.I)]
    with ThreadPoolExecutor(5) as ex:
        rs = [r for r in ex.map(um, ps) if r]
    novo = {}
    for pid, nome, best, bd in rs:
        if best is None or bd > 4:
            print(f"  foto sem sabor certo: {pid} {nome} ({bd:.1f}, mais perto {best and best['Sku'][0]['value']}, disp {best and best['available']})")
            continue
        novo[pid] = str(best["id"])
        if str(best["available"]) != "1":
            print(f"  FOTO DE SABOR ZERADO: {pid} {nome}: {best['Sku'][0]['value']}")
    print(len(ps), "produtos,", len(novo), "no mapa")
    if len(novo) < 80:
        raise SystemExit("poucos produtos, nao gravo")
    json.dump(novo, open(SAIDA, "w"), separators=(",", ":"), sort_keys=True)


if __name__ == "__main__":
    main()
