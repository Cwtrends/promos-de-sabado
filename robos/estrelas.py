"""Nota de cada produto (quadro publico do Lily) pro card da vitrine. Sem chave nenhuma, so le paginas publicas.
Grava site/dados/estrelas.json {id do produto: [nota, quantas avaliacoes]}. Quem usa: site/cw-preco.js."""
import json, re, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

LOJA, SAIDA = "https://www.cwtrends.com.br", "site/dados/estrelas.json"


def get(url, tent=3):
    for i in range(tent):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 cw-robo"}), timeout=40) as r:
                return r.read().decode("utf8", "replace")
        except Exception:
            if i == tent - 1:
                raise
            time.sleep(3 * (i + 1))


Q = "https://avalie.meuarquivodigital.com"
BUILD = ""


def um(pid):
    try:
        n = json.loads(get(f"{Q}/_next/data/{BUILD}/reviews/920697/{pid}/tray.json"))["pageProps"]["data"]["data"]["numberReviews"]
    except Exception:
        return pid, None
    q = int(n.get("maxReviews") or 0)
    return pid, ([round(float(n["avgReview"]), 1), q] if q > 0 else 0)


def main():
    global BUILD
    BUILD = re.search(r'"buildId":"([^"]+)"', get(f"{Q}/reviews/920697/1/tray")).group(1)
    ids, pg = [], 1
    while True:
        l = [x["Product"] for x in json.loads(get(f"{LOJA}/web_api/products?available=1&limit=50&page={pg}")).get("Products", [])]
        ids += [str(p["id"]) for p in l if str(p.get("is_kit")) != "1"]
        if len(l) < 50:
            break
        pg += 1
    with ThreadPoolExecutor(4) as ex:
        rs = dict(ex.map(um, ids))
    try:
        velho = json.load(open(SAIDA))
    except Exception:
        velho = {}
    falhou = [p for p, v in rs.items() if v is None]
    novo = {p: v for p, v in rs.items() if v}
    novo.update({p: velho[p] for p in falhou if p in velho})
    print(len(ids), "produtos,", len(novo), "com nota,", len(falhou), "sem resposta")
    if len(falhou) > len(ids) / 3 or len(novo) < 15:
        raise SystemExit("leitura ruim, nao gravo")
    json.dump(novo, open(SAIDA, "w"), separators=(",", ":"), sort_keys=True)


if __name__ == "__main__":
    main()
