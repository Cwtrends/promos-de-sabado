/* Robô de compra da CW (26/12/2026, ok do Juliano). Todo dia faz o caminho do cliente até o checkout, no celular e no computador, e PARA antes de se identificar.
   Nunca preenche dados, nunca fecha pedido, limpa o carrinho no fim. Grava robo/compra.json. Não conta no GA4, Meta nem TikTok (as medições ficam barradas). */
let PW; try { PW = require('playwright-core'); } catch (e) { PW = require('playwright'); }
const { chromium } = PW, fs = require('fs'), path = require('path');
const LOJA = 'https://www.cwtrends.com.br', PASTA = __dirname, PALAVRA = 'creatina';
const LIM = { home: 8, busca: 12, aviso: 8, checkout: 6, tela: 12 };
const MEDE = /google-analytics\.com|analytics\.google\.com|googleadservices|doubleclick\.net|facebook\.(com|net)|analytics\.tiktok|clarity\.ms|metricool|pageviews\.tray|bat\.bing/;
const seg = t => +((Date.now() - t) / 1000).toFixed(1);
const ex = process.env.CW_CHROME || undefined;

async function caminho(b, cel) {
  const R = { aparelho: cel ? 'celular' : 'computador', ok: false, etapa: 'abrir a página inicial', tempos: {}, avisos: [] };
  const c = await b.newContext({ viewport: cel ? { width: 390, height: 844 } : { width: 1366, height: 800 }, isMobile: cel, hasTouch: cel, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', ignoreHTTPSErrors: !!process.env.HTTPS_PROXY });
  await c.route(u => MEDE.test(u.hostname), r => r.abort());
  const p = await c.newPage(); let S = '';
  const carrinho = () => p.evaluate(async s => (await (await fetch('/web_api/carts/' + s)).json()).map(x => ({ id: String(x.Cart.product_id), v: String(x.Cart.variant_id || 0), q: +x.Cart.quantity, preco: +x.Cart.price })), S);
  try {
    let t = Date.now();
    await p.goto(LOJA + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await p.waitForFunction(() => { const i = [...document.querySelectorAll('.banner-home img')].find(x => x.offsetWidth > 100); return i && i.complete && i.naturalWidth > 100; }, null, { timeout: 20000 });
    R.tempos.home = seg(t);

    R.etapa = 'buscar "' + PALAVRA + '"'; t = Date.now();
    await p.goto(LOJA + '/loja/busca.php?loja=920697&palavra_busca=' + PALAVRA, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await p.waitForFunction(() => document.querySelectorAll('.showcase-catalog .product').length > 2 && document.querySelector('#cw-preco-css'), null, { timeout: 25000 });
    await p.waitForTimeout(3500); R.tempos.busca = +(seg(t) - 3.5).toFixed(1);
    await p.evaluate(() => { const o = [...document.querySelectorAll('button,a')].find(x => x.offsetParent && /Ok, entendi/.test(x.textContent)); if (o) o.click(); });
    const alvo = await p.evaluate(() => {
      for (const d of document.querySelectorAll('.showcase-catalog .product')) {
        if (!d.offsetParent || [...d.querySelectorAll('select')].some(s => s.offsetParent)) continue;
        const bt = [...d.querySelectorAll('*')].filter(x => x.offsetWidth > 30 && /^\s*(comprar|adicionar)\s*$/i.test(x.textContent || x.value || '')).pop();
        const pr = (d.innerText.match(/R\$\s*([\d.]+,\d\d)/) || [])[1], a = d.querySelector('a[href*="cwtrends"], a[href^="/"]'), n = d.querySelector('.product-name, .name, h2, h3');
        if (bt && pr && a) { bt.setAttribute('data-robo', '1'); return { nome: (n ? n.innerText : a.title || '').replace(/\s+/g, ' ').trim(), preco: +pr.replace(/\./g, '').replace(',', '.'), link: a.href, id: d.getAttribute('data-ga4-id') || (d.querySelector('[data-ga4-id]') || { getAttribute() { return ''; } }).getAttribute('data-ga4-id') }; }
      } return null;
    });
    if (!alvo) throw Error('nenhum produto da busca tem botão Comprar e preço');
    R.produto = alvo.nome; R.preco = alvo.preco;

    if (cel) {
      R.etapa = 'clicar em Comprar na busca'; t = Date.now();
      await p.locator('[data-robo="1"]').click({ timeout: 10000 });
      await p.waitForSelector('.cwja-a', { state: 'visible', timeout: 20000 }); R.tempos.aviso = seg(t);
      R.etapa = 'ir pro pagamento pelo aviso "Foi pro carrinho"'; await p.waitForTimeout(600); t = Date.now();
      await p.locator('.cwja-a').click({ timeout: 10000 });
    } else {
      R.etapa = 'abrir o produto'; await p.goto(alvo.link, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await p.waitForSelector('.cwja', { state: 'visible', timeout: 25000 }); await p.waitForTimeout(2500);
      R.etapa = 'clicar em Comprar agora'; t = Date.now(); await p.locator('.cwja').first().click({ timeout: 10000 });
    }
    await p.waitForURL(/\/checkout/, { timeout: 40000, waitUntil: 'commit' }); R.tempos.checkout = seg(t);

    R.etapa = 'conferir o carrinho no checkout'; S = new URL(p.url()).searchParams.get('session_id') || '';
    if (!S) throw Error('checkout abriu sem carrinho');
    const L = await carrinho(), it = alvo.id ? L.find(x => x.id === alvo.id) : L[0];
    if (!it) throw Error('o produto não está no carrinho');
    if (it.q !== 1) throw Error('entrou ' + it.q + ' unidades em vez de 1');
    if (!(it.preco > 0)) throw Error('produto com preço zerado');
    if (it.preco < alvo.preco - 0.02 || it.preco > alvo.preco * 1.15) throw Error('preço do carrinho (' + it.preco + ') não bate com o da busca (' + alvo.preco + ')');

    R.etapa = 'abrir a tela do checkout';
    if (!process.env.CW_SEM_TELA) {
      /* tela de identificação: campo de e-mail e botão Continuar. Ela não mostra produto nem preço; esses já foram conferidos no carrinho. */
      await p.waitForFunction(() => { const v = x => x.offsetWidth > 40; return [...document.querySelectorAll('input')].some(x => v(x) && /mail|cpf/i.test([x.type, x.name, x.id, x.placeholder, x.getAttribute('aria-label')].join(' '))) && [...document.querySelectorAll('button,a,input[type=submit]')].some(x => v(x) && /^\s*continuar\s*$/i.test(x.textContent || x.value || '')); }, null, { timeout: 45000 });
      R.tempos.tela = seg(t);
      const topo = () => p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /^\s*continuar\s*$/i.test(x.textContent) && x.offsetWidth > 40); return b ? Math.round(b.getBoundingClientRect().top + scrollY) : 0; }), t0 = await topo();
      /* resumo do pedido em cima do e-mail (GTM versão 309): tem que mostrar o total do Pix */
      R.resumo = await p.waitForSelector('#cw-resumo .v', { state: 'visible', timeout: 8000 }).then(h => h.innerText()).catch(() => '');
      if (!R.resumo) R.avisos.push('o resumo do pedido não apareceu na tela do e-mail');
      else if (Math.abs(+R.resumo.replace(/[^\d,]/g, '').replace(',', '.') - it.preco * 0.94) > 0.02) R.avisos.push('resumo do pedido mostra ' + R.resumo + ' e o Pix do carrinho dá ' + (it.preco * 0.94).toFixed(2));
      const t1 = await topo(); R.continuar = [t0, t1]; if (Math.abs(t1 - t0) > 5) R.avisos.push('o botão Continuar saiu do lugar: ' + t0 + ' para ' + t1);
    }
    await p.waitForTimeout(1500); await p.screenshot({ path: path.join(PASTA, 'ultima-' + R.aparelho + '.jpg'), type: 'jpeg', quality: 55 }).catch(() => {});
    for (const k in LIM) if (R.tempos[k] > LIM[k]) R.avisos.push('lento em ' + k + ': ' + R.tempos[k] + ' s (limite ' + LIM[k] + ' s)');
    R.ok = true; R.etapa = 'completo';
  } catch (e) {
    R.erro = String(e.message || e).split('\n')[0].slice(0, 200);
    await p.screenshot({ path: path.join(PASTA, 'ultima-' + R.aparelho + '.jpg'), type: 'jpeg', quality: 55 }).catch(() => {});
  }
  try { if (S) { for (const x of await carrinho()) await p.evaluate(u => fetch(u, { method: 'DELETE' }), '/web_api/carts/' + S + '/' + x.id + '/' + x.v); R.carrinho_limpo = (await carrinho().catch(() => [])).length === 0; } } catch (e) { R.carrinho_limpo = false; }
  await c.close(); return R;
}

(async () => {
  const b = await chromium.launch({ executablePath: ex, args: ['--no-sandbox'], proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
  const out = [];
  for (const cel of [true, false]) { let r = await caminho(b, cel); if (!r.ok) { const antes = r.etapa + ': ' + r.erro; await new Promise(z => setTimeout(z, 60000)); r = await caminho(b, cel); if (r.ok) r.avisos.push('falhou na 1ª tentativa (' + antes + ') e passou na 2ª'); r.tentativas = 2; } out.push(r); }
  /* 26/12: o servidor do checkout da Tray às vezes segura a resposta uns 3 s. Mede 20 aberturas dele e 20 de outra página da loja, só leitura, pra saber de quem é a demora. */
  const srv = {}; for (const [k, u] of [['checkout', '/checkout?store_id=920697&session_id=robo'], ['loja', '/noticias?robo=']]) { const v = []; for (let i = 0; i < 20; i++) { const t = Date.now(); try { await (await fetch(LOJA + u + i, { headers: { 'user-agent': 'Mozilla/5.0 Chrome/140 CWRobo' } })).text(); v.push(Date.now() - t); } catch (e) { v.push(30000); } await new Promise(z => setTimeout(z, 300)); } v.sort((a, b) => a - b); srv[k] = { mediana_ms: v[10], pior_ms: v[19], acima_de_2s: v.filter(x => x > 2000).length + ' de 20' }; }
  await b.close();
  const f = path.join(PASTA, 'compra.json'); let H = []; try { H = JSON.parse(fs.readFileSync(f)).historico || []; } catch (e) {}
  const u = { quando: new Date().toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }), ok: out.every(x => x.ok), testes: out, servidor: srv };
  fs.writeFileSync(f, JSON.stringify({ ultima: u, historico: [u, ...H].slice(0, 60) }, null, 1)); console.log(JSON.stringify(u, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
