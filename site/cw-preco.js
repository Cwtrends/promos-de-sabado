/* 26/12/2026: PÁGINA MAIS LEVE. 1) o mesmo pedido de produto feito várias vezes ao mesmo tempo vira um só (a home pedia as 2 listas do Compre & Ganhe 36 vezes cada).
   2) até a página abrir, esses pedidos vão com prioridade baixa, pra foto principal passar na frente. As fotos longe da tela esperam pelo tema (loading=lazy, 26/12).
   Carrinho nunca é guardado. Desligar pra testar: ?cwleve=0 */
(function(){
  var W = window, D = document; if (W.cwLeve || /[?&]cwleve=0/.test(location.search) || /^\/(checkout|admin)/.test(location.pathname)) return; W.cwLeve = 1;
  var f0 = W.fetch, M = {}, VALE = 15000;
  if (f0 && W.Response && Response.prototype.clone) W.fetch = function(u, o){
    var s = typeof u === 'string' ? u : '', met = String(o && o.method || 'GET').toUpperCase(), k = s.replace(/^https?:\/\/www\.cwtrends\.com\.br/, '');
    if (met !== 'GET' || !/^\/web_api\/products(\/\d+)?\/?(\?|$)/.test(k) || (o && (o.signal || o.cache === 'no-store' || o.cache === 'reload'))) return f0.apply(this, arguments);
    var m = M[k]; if (m && Date.now() - m.t < VALE) return m.p.then(function(r){ return r.clone(); });
    if (D.readyState !== 'complete') { var n = {}; for (var x in o || {}) n[x] = o[x]; n.priority = 'low'; o = n; }
    m = M[k] = { t: Date.now(), p: f0.call(W, u, o) }; m.p.then(function(r){ if (!r.ok) delete M[k]; }, function(){ delete M[k]; });
    /* 02/01/2027: guarda id e sabores por endereço, pra faixa da home. A API pública NÃO traz estoque de produto comum (vem vazio): nunca tratar vazio como zero */
    if (/^\/(index\.php)?$/.test(location.pathname)) m.p.then(function(r){ return r.ok ? r.clone().json() : 0; }).then(function(d){ var c = d && d.Product; if (!c) return; var z = c.url && (c.url.https || c.url.http) || ''; (W.cwEst = W.cwEst || {})[String(z).replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0].replace(/\/$/, '').toLowerCase()] = { id: String(c.id), kit: String(c.is_kit) === '1', sab: (c.Variant || []).length }; }).catch(function(){});
    return m.p.then(function(r){ return r.clone(); });
  };
})();

/* 26/12/2026 22h (Juliano: "ainda tá muito lento"): A PÁGINA APARECE ANTES. O miolo já está lido quando o rodapé entra, mas tudo esperava o fim dos 30 scripts da Tray (1 a 1,5 s a mais em branco).
   cwLido() = o miolo já foi lido. cwCedo(f) = roda f nessa hora. As fotos da primeira tela entram direto, sem esperar o carregador do tema. Desligar pra testar: ?cwcedo=0 */
(function(){
  var W = window, D = document, off = /[?&]cwcedo=0/.test(location.search), fila = [], fim = 0, n = 0;
  W.cwLido = function(){ return D.readyState !== 'loading' || (!off && !!D.querySelector('footer')); };
  W.cwCedo = function(f){ if (fim) { try { f(); } catch (e) {} } else fila.push(f); };
  if (/^\/(checkout|admin)/.test(location.pathname)) { W.cwFim = 1; return; }
  if (!off) { var c = D.createElement('style'); c.textContent = 'html.cw-af2 main.site-main,html.cw-af2 footer.footer{transition:none!important}img.swiper-lazy[data-cwft]{opacity:1!important}html.cw-af body{background:#f0f0f0!important}'
    /* nome do produto e atalhos do topo já no tamanho final: antes mudavam depois de aparecer (o visual do nome vem do GTM, regra cwl6css; se mudar lá, mudar aqui) */
    + '.product-info>.product-name{font-size:12.5px!important;font-weight:700!important;color:#111!important;line-height:1.3!important;text-align:center!important;display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important;min-height:2.6em}'
    + 'html.cwtm.cw-semch main.site-main{margin-top:34px}'; (D.head || D.documentElement).appendChild(c); if (!D.getElementById('cwCh')) D.documentElement.classList.add('cw-semch'); }
  /* a faixa de atalhos do topo (#cwCh, tema) entra depois: o lugar dela fica guardado e solta no mesmo instante. Nunca usar :has() no html aqui: o navegador recalcula a página toda (0,5 s virou 2,9 s) */
  function atalhos(){ var h = D.querySelector('header.header'), o, fim2 = function(){ if (!D.getElementById('cwCh')) return 0; D.documentElement.classList.remove('cw-semch'); if (o) o.disconnect(); return 1; }; if (fim2()) return; if (h) { o = new MutationObserver(fim2); o.observe(h, { childList: true, subtree: true }); } setTimeout(function(){ D.documentElement.classList.remove('cw-semch'); }, 9000); }
  W.cwCedo(atalhos);
  function fotos(){ if (off || n > 5) return; [].forEach.call(D.querySelectorAll('.product-images .swiper-slide:first-child img.swiper-lazy[data-src], .showcase-catalog .product img.lazyload[data-src]'), function(i){ if (n > 5 || i.getAttribute('data-cwft')) return; i.setAttribute('data-cwft', '1'); n++; if (n < 3) i.setAttribute('fetchpriority', 'high'); if (!/empty/.test(i.getAttribute('data-src'))) i.src = i.getAttribute('data-src'); }); }
  (function v(){ fotos(); if (W.cwLido()) { fim = 1; fila.forEach(function(f){ try { f(); } catch (e) {} }); W.cwFim = 1; return; } setTimeout(v, 25); })();
})();

/* 23/12/2026 (Juliano): miniatura própria nos favoritos dele. Só nos endereços internos: Painel, Pedidos do site e o que limpa o cache (?cwlimpa, que cai em ?x=número). O cliente continua vendo o ícone da loja. */
(function(){
  var q = location.search, k = /[?&]pedidoscw=painel/.test(q) ? 'painel' : /[?&]pedidoscw/.test(q) ? 'pedidos' : /[?&]cwlimpa=/.test(q) || /^\?x=\d{13}$/.test(q) ? 'limpa' : ''; if (!k) return;
  var u = 'https://cwtrends.github.io/promos-de-sabado/site/img/fav/' + k + '.png';
  function poe(){ var h = document.head; if (!h) return; var l = [].slice.call(document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]')); if (l.length === 1 && l[0].href === u) return; l.forEach(function(x){ x.remove(); }); var n = document.createElement('link'); n.rel = 'icon'; n.type = 'image/png'; n.sizes = '64x64'; n.href = u; h.appendChild(n); }
  poe(); document.addEventListener('DOMContentLoaded', poe); setTimeout(poe, 1500); setTimeout(poe, 5000);
})();

/* 22/12/2026 · RECESSO 24/12 a 04/01, tudo pelo relógio de Brasília. A = até 23/12 12h (última entrega). H = 23/12 12h às 19h (loja física aberta, ok do Juliano 23/12 12h17). B = de 23/12 19h até 05/01 00h. Fora disso não faz nada.
   Prévia: abrir qualquer página com ?cwrec=a ou ?cwrec=b (vale só naquela aba). Pode apagar depois de 05/01/2027. */
(function(){
  if (window.cwRecesso) return;
  var forca = ''; try { var q = /[?&]cwrec=([abhn])/i.exec(location.search); if (q) sessionStorage.setItem('cwrec', q[1].toUpperCase()); forca = sessionStorage.getItem('cwrec') || ''; } catch (e) {}
  window.cwRecesso = function(){ if (forca) return forca === 'N' ? '' : forca; var t = Date.now(); return t < Date.UTC(2026, 11, 23, 15) ? 'A' : t < Date.UTC(2026, 11, 23, 22) ? 'H' : t < Date.UTC(2027, 0, 5, 3) ? 'B' : ''; };
  var TOPO = { A: 'Pediu até 12h de 23/12, chega no mesmo dia em Curitiba. Depois, sai a partir de 05/01', H: 'Loja aberta hoje até 19h. Pelo site, os pedidos saem a partir de 05/01', B: '' };
  /* 26/12 (Juliano 18h18): 2 assuntos, 2 mensagens que se alternam. 18h36: sem "Pix ou cartão" (o valor é o mesmo) e faixa na cor da areia do banner. Some com o recesso em 05/01. */
  var DUAS = ['Compras a partir de <b>R$ 399,90</b> ganham uma <b>regata</b>', 'Loja em <b>recesso</b> até 04/01. Envios a partir de <b>05/01</b>'], vez = 0;
  /* 31/12 (Juliano 21h36): a regata vai até 31/01. Depois do recesso a faixa continua, alternando com a frase que já está no tema (hoje a do cashback). Sai sozinha em 01/02. */
  var RGFIM = Date.parse('2027-02-01T00:00:00-03:00'), TEMA = '';
  function rgFaixa(){ var f = window.cwRecesso(); return f === 'B' || (!f && Date.now() < RGFIM); }
  function frase(){ return vez && window.cwRecesso() !== 'B' ? (TEMA || DUAS[0]) : DUAS[vez]; }
  function poe(e, t){ if (e && e.textContent !== t) e.textContent = t; }
  function faixa(){ var a = document.querySelector('.top-header a'); if (!a) return; if (/^\/(promos|checkout)/.test(location.pathname)) return;
    if (!a.getAttribute('data-cwduas')) { a.setAttribute('data-cwduas', '1'); TEMA = a.textContent.trim().replace(/[<>&]/g, ''); var st = document.createElement('style'); var T = 'html header.header .top-header.cwduas.cwduas'; a.parentNode.className += ' cwduas'; st.textContent = T + '{background:#F6EAD6!important;height:auto!important;white-space:normal!important;text-align:center!important}' + T + ' a{color:#111!important;font-weight:500!important;text-transform:none!important;letter-spacing:0!important;font-size:14px!important;transition:opacity .25s;animation:none!important;white-space:normal!important;padding:6px 12px!important}' + T + ' a b{font-weight:800!important;color:#111!important}' + T + ' a::after,' + T + ' a::before{content:none!important}@media(max-width:767px){' + T + ' a{display:flex!important;align-items:center;justify-content:center;width:100%!important;box-sizing:border-box!important;min-height:44px!important;font-size:13px!important;line-height:1.3!important}}'; document.head.appendChild(st);
      setInterval(function(){ if (!rgFaixa()) return; a.style.opacity = 0; setTimeout(function(){ vez = 1 - vez; faixa(); a.style.opacity = 1; }, 250); }, 5000); }
    if (a.textContent !== frase().replace(/<[^>]+>/g, '')) a.innerHTML = '<span>' + frase() + '</span>'; var h = /R\$ 399,90|recesso/.test(frase()) || !/volta|cashback/i.test(frase()) ? '/ofertas' : '/cashback'; if (a.getAttribute('href') !== h) a.setAttribute('href', h); }
  function vai(){
    var f = window.cwRecesso(); if (!f) { if (rgFaixa()) faixa(); return; }
    if (f === 'B') faixa(); else poe(document.querySelector('.top-header a'), TOPO[f]);
    if (f === 'A') return;
    [].forEach.call(document.querySelectorAll('.cwb-i b, .benefits-title, .cwb-in b'), function(b){ if (/^\s*Entrega (no mesmo dia|hoje)/i.test(b.textContent) || b.getAttribute('data-cwrec')) { b.setAttribute('data-cwrec', '1'); poe(b, 'Envio a partir de 05/01'); var p = b.parentNode, m = p && p.querySelector('small, .benefits-subtitle'); poe(m, f === 'H' ? 'Loja aberta hoje até 19h' : 'Loja em recesso de 24/12 a 04/01'); } });
    [].forEach.call(document.querySelectorAll('#noticia_dados p'), function(p){ if (/^\s*Pediu até 12h/.test(p.textContent)) p.textContent = 'De 24/12 a 04/01 a loja está em recesso. Os pedidos feitos agora saem a partir de 05/01.'; });
  }
  var t; new MutationObserver(function(){ if (!document.querySelector('[data-cwduas]') && document.querySelector('.top-header a')) vai(); clearTimeout(t); t = setTimeout(vai, 60); }).observe(document.documentElement, { childList: true, subtree: true });
  vai(); cwCedo(vai); document.addEventListener('DOMContentLoaded', vai); setInterval(vai, 30000);
})();

/* 23/12/2026 (ok do Juliano 12h13): Google. 1) busca interna, "sem resultados" e promo de sábado do grupo ficam fora do Google; 2) texto principal da home diz "Suplementos em Curitiba". */
(function(){
  if (window.cwGoogleOn) return; window.cwGoogleOn = 1;
  try {
    if (/^\/(loja\/busca\.php|sem-resultados-na-busca|promos-de-sabado-do-grupo)/.test(location.pathname)) {
      var m = document.querySelectorAll('meta[name="robots"]'); [].forEach.call(m, function(x){ x.setAttribute('content', 'noindex,follow'); });
      if (!m.length) { var n = document.createElement('meta'); n.name = 'robots'; n.content = 'noindex,follow'; document.head.appendChild(n); }
    }
    if (location.pathname === '/') {
      var h = function(){ var e = document.querySelector('h1.title-store'); if (e) e.textContent = 'CwTrends Suplementos em Curitiba'; };
      h(); document.addEventListener('DOMContentLoaded', h);
    }
  } catch (e) {}
})();
/* 24/12/2026 (ok do Juliano 09h54): página de marca saía no Google sem o nome da marca (" em Curitiba Suplementos com...", "Todos os produtos"). O nome vem da descrição da própria página ("Marca X"), então vale pra marca nova também. */
(function(){
  if (window.cwMarcaOn) return; window.cwMarcaOn = 1;
  try {
    var d = document.querySelector('meta[name="description"]'), m = d && /^\s*Marca\s+(.+?)\s*$/.exec(d.content || '');
    if (!m || !/^\s*(Marca .+ )?em Curitiba/.test(document.title)) return;
    var n = m[1].replace(/\.$/, ''), t = n + ' em Curitiba com Entrega no Mesmo Dia',
      x = 'Compre ' + n + ' em Curitiba com entrega no mesmo dia ou retire na loja, na Av. Anita Garibaldi, 1874, no Boa Vista, pelo mesmo preço do site.';
    document.title = t; d.content = x;
    [['og:title', t], ['og:description', x]].forEach(function(o){ var e = document.querySelector('meta[property="' + o[0] + '"]'); if (e) e.content = o[1]; });
    var h = function(){
      var e = document.querySelector('h1.catalog-name'); if (e && /^\s*Todos os produtos\s*$/.test(e.textContent)) e.textContent = n;
      [].forEach.call(document.querySelectorAll('.breadcrumb [itemprop="name"]'), function(b){ if (/^\s*P.gina de busca\s*$/.test(b.textContent)) b.textContent = n; });
    };
    h(); document.addEventListener('DOMContentLoaded', h);
  } catch (e) {}
})();
/* 24/12/2026: tabela dentro do post do blog saía com as colunas grudadas. */
(function(){
  if (!/^\/blog\//.test(location.pathname) || document.getElementById('cw-tab-blog')) return;
  var e = document.createElement('style'); e.id = 'cw-tab-blog';
  e.textContent = '.cwb table{width:100%;border-collapse:collapse;margin:14px 0 20px;font-size:15px;line-height:1.35}.cwb th,.cwb td{text-align:left;padding:10px 12px 10px 0;border-bottom:1px solid #dcdcdc;vertical-align:top}.cwb th{font-size:13px;color:#555;font-weight:700}@media(max-width:700px){.cwb table{font-size:13px}.cwb th{font-size:12px}.cwb th,.cwb td{padding:9px 8px 9px 0}}';
  document.head.appendChild(e);
})();
/* 23/12/2026: link de produto zerado cai na categoria (Tray > Redirecionamento de URLs, 302) com ?cwid=ID. Se o produto já voltou, abre o produto. O "?volta=1" faz o desvio da Tray não pegar. */
(function(){
  try {
    var q = /[?&]cwid=(\d+)/.exec(location.search); if (!q || window.cwIdOn) return; window.cwIdOn = 1;
    if (!document.querySelector('link[rel="canonical"]')) { var c = document.createElement('link'); c.rel = 'canonical'; c.href = 'https://www.cwtrends.com.br' + location.pathname; document.head.appendChild(c); }
    fetch('/web_api/products/' + q[1]).then(function(r){ return r.json(); }).then(function(j){
      var p = j && j.Product, u = p && p.url && p.url.https;
      if (p && String(p.available) === '1' && /^https:\/\/www\.cwtrends\.com\.br\/[^?]+$/.test(u)) return location.replace(u + '?volta=1');
      history.replaceState(history.state, '', location.pathname);
    }).catch(function(){});
  } catch (e) {}
})();
/* 23/12/2026 (ok do Juliano 17h04): quem abre pelo link um produto com TODOS os sabores zerados vai pra categoria dele, sem aviso. Confere na página fresca antes de sair (a guardada pode estar velha). Entrou estoque, a página volta sozinha. Pra ver a página zerada: ?cwzero=0. */
(function(){
  if (window.cwZeroOn || /[?&]cwzero=0/.test(location.search)) return; window.cwZeroOn = 1;
  var OFF = /schema\.org\/OutOfStock/, ON = /schema\.org\/InStock/, st;
  var mostra = function(){ if (st) { st.remove(); st = 0; } };
  var vai = function(){
    try {
      if (!document.querySelector('#NavVisitados[data-page="product"]')) return;
      var h = document.documentElement.innerHTML; if (!OFF.test(h) || ON.test(h)) return;
      var l = document.querySelectorAll('.breadcrumb a[href]'), a = l[l.length - 1]; if (!a) return;
      var u = new URL(a.href, location.href); if (u.host !== location.host || u.pathname === '/' || /pagamento-em-duas-formas/.test(u.pathname) || u.pathname === location.pathname) return;
      st = document.createElement('style'); st.textContent = 'main{visibility:hidden!important}'; document.head.appendChild(st); setTimeout(mostra, 4000);
      fetch(location.pathname + (location.search ? location.search + '&' : '?') + 'cwz=' + Date.now(), { cache: 'no-store' }).then(function(r){ return r.ok ? r.text() : ''; }).then(function(t){
        if (t && OFF.test(t) && !ON.test(t)) location.replace(u.pathname); else mostra();
      }).catch(mostra);
    } catch (e) { mostra(); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vai); else vai();
})();
/* 23/12/2026: tabela dos posts do blog (table.cwb-tab). */
(function(){
  if (!/^\/blog\//.test(location.pathname) || window.cwTabOn) return; window.cwTabOn = 1;
  var c = document.createElement('style'); c.textContent = '.cwb table.cwb-tab{width:100%!important;border-collapse:collapse;margin:14px 0 18px;font-family:Montserrat,Arial,sans-serif;font-size:15px;line-height:1.35}' +
    '.cwb .cwb-tab th,.cwb .cwb-tab td{text-align:left;vertical-align:top;padding:10px 12px 10px 0;border:0;border-bottom:1px solid #e3e6e2;color:#1b1b1b}.cwb .cwb-tab th{font-size:13px;font-weight:700;color:#5b5b5b;border-bottom:2px solid #0b0b0d}.cwb .cwb-tab td:first-child{font-weight:700}' +
    '@media(max-width:600px){.cwb table.cwb-tab{font-size:13px}.cwb .cwb-tab th,.cwb .cwb-tab td{padding-right:7px}.cwb .cwb-tab th{font-size:12px}}';
  document.head.appendChild(c);
})();
/* 23/12/2026: título "suplementos em Curitiba" visível na home. No ar a opção 3 (ok do Juliano 23/12 16h03). As outras: ?cwh1=1 ou 2. */
(function(){
  try {
    if (location.pathname !== '/' || window.cwH1On) return;
    var q = /[?&]cwh1=([123])/.exec(location.search), modo = q ? q[1] : '3'; window.cwH1On = modo;
    var css = '.cwh1{font-family:Montserrat,sans-serif;box-sizing:border-box;margin:0 auto;padding:22px 16px 20px;max-width:1240px;text-align:center;background:#fff}' +
      '.cwh1 h1{margin:0;font-size:24px;line-height:1.2;font-weight:800;color:#111;letter-spacing:-.3px}' +
      '.cwh1 p{margin:6px 0 0;font-size:14px;line-height:1.45;font-weight:500;color:#555}' +
      '.cwod .cwh1{background:none;text-align:left;padding:4px 0 16px;max-width:none}.cwod .cwh1 h1{color:#fff}.cwod .cwh1 p{color:#bdbdbd}' +
      '#cwav-home .cwav-h h1{display:inline;margin:0;font-family:inherit;font-size:23px;line-height:1.2;font-weight:800;color:#111}' +
      '@media(max-width:767px){.cwh1{padding:18px 16px 16px}.cwh1 h1{font-size:20px}.cwh1 p{font-size:13px}#cwav-home .cwav-h h1{font-size:18px}}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var velho = function(){ var v = document.querySelector('h1.title-store'); if (v) { var n = document.createElement('span'); n.className = v.className; n.textContent = v.textContent; n.style.display = 'none'; v.parentNode.replaceChild(n, v); } };
    var bloco = function(t, d){ var e = document.createElement('section'); e.className = 'cwh1'; e.innerHTML = '<h1>' + t + '</h1><p>' + d + '</p>'; return e; };
    var fez = 0, tenta = function(){
      if (fez) return;
      var od = document.querySelector('main .cwod');
      if (modo === '1' && od) { od.parentNode.insertBefore(bloco('Suplementos em Curitiba', 'Whey, creatina, pré treino e vitaminas. No site e na Av. Anita Garibaldi, 1874.'), od); fez = 1; }
      if (modo === '2' && od && od.firstElementChild) { var alvo = od.firstElementChild; alvo = alvo.children.length > 1 ? alvo : od; alvo.insertBefore(bloco('Suplementos em Curitiba', 'Whey, creatina, pré treino e vitaminas. No site e na Av. Anita Garibaldi, 1874.'), alvo.firstChild); fez = 1; }
      if (modo === '3') { var a = document.querySelector('#cwav-home .cwav-h > b'); if (a) { var h = document.createElement('h1'); h.textContent = 'Loja de suplementos em Curitiba'; a.parentNode.replaceChild(h, a); fez = 1; } }
      if (fez) { velho(); if (ob) ob.disconnect(); }
    };
    var ob = window.MutationObserver ? new MutationObserver(tenta) : null;
    if (ob) { ob.observe(document.documentElement, { childList: true, subtree: true }); setTimeout(function(){ ob.disconnect(); }, 20000); }
    tenta();
  } catch (e) {}
})();
/* 12/12 guarda: o arquivo pode ser chamado pelo tema e pelo GTM; roda uma vez só */
if (!window.cwPrecoArq) { window.cwPrecoArq = 1;
/* 28/12 (Juliano aprovou): riscado e "Economize" só com preço que o site JÁ COBROU (maior preço vendido, no Pix). Sem preço cobrado, sem riscado e sem Economize. id:preço no Pix:endereço. Refazer com gp28/refmap.py quando os preços mudarem (doc card-antigo-na-lista-2812). */
window.cwDeL='1:209.9:onccax|3:389.9:186epu7|5:219.9:1rjpjwc|7:79.9:v00oyg|9:349.9:svhw89|11:569.9:1kx4zr4|15:269.9:1wm5ogp|17:199.9:1jko2li|41:59.9:10q2u1o|43:79.9:cveqes|45:119.9:g7okpb|59:69.9:55bi7r|61:79.9:6yv11a|97:29.9:1xe7kbp|109:169.9:168x9c2|111:259.9:18koueg|113:89.9:2zwe9u|177:69.9:1pv20be|203:99.9:6eh1ko|277:79.9:1gceoj5|315:199.9:695uva|317:239.9:17hen3z|447:699.9:1ykx4b2|455:119.9:1p59mg9|457:119.9:xk4wzz|461:19.9:e3svvi|463:129.9:u8c1bs|477:199.9:169j3kd|481:159.9:7vwyc4|511:109.9:11vwkyf|513:49.9:mg52pv|519:29.9:1vdjr6f|523:149.9:17h3vhi|587:79.9:17844r5|623:99.9:mgzm1|639:169.9:3e9zqq|691:119.9:1aplxgi|837:229.9:1djy0jr|855:19.9:iv9q1v|859:99.9:176pqjo|861:189.9:18vwgf6|863:149.9:8vuguj|957:29.9:sbrv9k|987:109.9:1tel1wv|991:29.9:415kd4|997:339.9:r1zmcv|999:79.9:1d5jcvd|1101:79.9:1uhrr8c|1283:7.9:1ecknef|1335:69.9:1b2p9gq|1369:119.9:1b2mzuf|1413:9.9:1rujjw5|1451:149.9:123rdur|1459:13.9:1c0h5nj|1491:119.9:1wpd254|1493:189.9:1kd5wec|1527:99.9:qv8ont|1669:19.9:687ca6|1675:19.9:ta9qd4|1679:19.9:npswbx|1681:19.9:1m4avix|1685:19.9:chaght|1693:19.9:682rkw|1721:19.9:6lki4d|1763:79.9:1oynyf2|1839:13.9:1t7ojq4|1841:139.9:d0hulp|1843:14.9:8onpb6|1905:129.9:1xjoxea|1907:149.9:1f75go6|1937:24.9:19984th|1939:22.9:1jk7791|1941:22.9:14bmsew|1953:21.9:1cf65jd|1967:119.9:1vcui9|2029:84.9:8cws41|2039:79.9:y4k52u|2053:169.9:1ipwpat|2077:79.9:y3d6el|2109:22.9:5tgtc9|2157:79.9:1xbryk6|2179:109.9:oii3vw|2253:9.9:cdibk4|2394:79.9:1ovq6p2|2400:109.9:1f34qzb|2478:19.9:13t14xl|2544:29.9:tcigot|2602:29.9:1ud6c3x|2606:99.9:15g4u3p|2630:169.9:h0nqgc|2634:79.9:1mbjymv|2754:7.9:11g12kk|2758:149.9:ggi9nb|2810:79.9:1gqycqt|2812:79.9:eshjac|2822:22.9:1v7t50e|2824:22.9:n7rprz|2862:29.9:s3rodv|2874:189.9:6omphk|2888:149.9:1wl8eyq|2904:89.9:1i5d832|3016:89.9:ypyx6c|3018:69.9:fwoymr|3050:19.9:i542f5|3054:249.9:15e6ec6|3056:249.9:1tww9lb|3132:19.9:1ezaag5|3158:129.9:f4m5g0|3162:89.9:gfrle2|3172:4.9:mdb37v|3200:39.9:s50975|3202:59.9:1j1nt6y|3208:39.9:pui5ba|3214:69.9:tvro1o|3216:59.9:1uwg1xc|3242:109.9:ccqri|3244:179.9:1bbzji0|3250:119.9:8u07qx|3256:19.9:1adwg1x|3282:19.9:tjmhte|3324:129.9:1kda08t|3326:69.9:1nqhvub|3348:119.9:18e9va7|3364:15.9:14cjbv2|3382:9.9:z3kys0|3396:109.9:1q64gok|3398:109.9:ms4qkg|3414:39.9:8mjkuk|3418:129.9:1jsjxmt|3422:79.9:bbqhid|3426:59.9:1ssnrke|3518:159.9:gjp5w0|3588:69.9:iz269g|3654:99.9:yde68f|3710:89.9:zodu5o|3724:69.9:17k12ky|3782:4.9:1qw5qie|3794:99.9:5uun5v|3820:69.9:faraii|3824:11.9:1ffyx3c|3832:79.9:r7bsv0|3834:79.9:78v4g6|3840:119.9:128og5f|3874:79.9:lpe8aj|3886:29.9:1uhhj93|3890:19.9:fb31mk|3974:119.9:229boy|3976:99.9:1aklh9|3978:89.9:blwtzc|3982:149.9:1nnecy1|4172:49.9:41n587|4206:59.9:77h8ex|4244:10.9:12o96cb|4246:89.9:5j9lyz|4250:8.9:bqgew2|4352:219.9:1erg0pa|4356:79.9:7rlcfv|4358:79.9:1n5s6hp|4362:39.9:1wmf71c|4372:49.9:o93wq3|4436:49.9:111mnx0|4438:164.9:17tuopj|4452:99.9:shhjtg|4458:89.9:1ge08sq|4466:79.9:1qi7uuz|4472:49.9:19vmym1|4510:9.9:17yfxas|4512:9.9:1apa3e8|4600:139.9:m1xw8a|4602:11.9:ix039i|4612:29.9:d77ddi|4618:199.9:1diyzht|4620:129.9:2rd0r0|4638:149.9:jlcvjl|4648:49.9:1k1pvqe|4650:109.9:1brp9zf|4652:169.9:t3y3e3|4654:59.9:1j7po3c|4656:79.9:1uzuea3|4688:9.9:7v5sb1|4690:69.9:3wwwbq|4692:14.9:dhwa7p|4730:44.9:408crd|4732:9.9:2nxif6|4740:64.9:1olenll|4774:179.9:1issfts|4792:109.9:w0lgv7|4794:99.9:1hakwsw|4796:119.9:xo6ty8|4802:209.9:97b3fc|4806:69.9:16wfi5t|4808:189.9:1ifqlo|4834:59.9:liyw9z|4846:49.9:htag7j|4856:6.9:14qwd5i|4874:149.9:15q4uok|4876:34.9:1qo4upp|4880:159.9:kscbaw|4882:99.9:1r3b6h|4884:79.9:1jp8uhv|4886:29.9:18755eq|4890:159.9:eo1v0h|4892:99.9:h5o3ly|4894:89.9:16odm6b|4950:89.9:1h8q280|4952:109.9:1py0xp8|4954:79.9:1tqjx4i|4956:59.9:1035r98|4958:14.9:1mq0s1|4964:9.9:q0v2kb|4966:49.9:1848q3|4968:19.9:infr24|5022:119.9:gflfny|5024:59.9:1tw87ax|5030:99.9:mptxp5|5034:59.9:17jldrj|5036:79.9:12iuu1m|5038:119.9:1v5lkf4|5040:12.9:bl1deu|5042:79.9:fymgla|5044:99.9:kqnoox|5050:219.9:ocio93|5052:219.9:mmntqc|5090:14.9:1n8ili6|5092:149.9:1m2au21|5094:69.9:ez8rwn|5096:19.9:1rg1lb4|5098:79.9:dgowoo|5126:49.9:feu680|5132:79.9:17h5ca5|5134:189.9:1nlghfw|5142:99.9:17buo4i|5146:199.9:iinapd|5194:49.9:1gczt0d|5196:69.9:1hfpf0m|5198:49.9:1cu2x4n|5202:59.9:a7inkw|5204:139.9:ucywb|5214:9.9:14vw9k4|5250:79.9:1evbf35|5252:89.9:ox1x9l|5256:4.9:1bya012|5262:13.9:esvg7o|5266:99.9:t1kjkb|5272:59.9:e5i7uk|5274:79.9:13asy1j|5276:119.9:1ntu6pa|5306:89.9:178l2qz|5308:7.5:1egy03q|5312:49.9:44ydkv|5420:79.9:yv9ibm|5422:99.9:15ay7z8|5424:79.9:1ko26yn|5426:9.9:1x642kz|5430:299.9:1n9fntx|5440:49.9:149tytu|5442:19.9:1sownen|5444:19.9:14nsiin|5454:79.9:1cl1xjx|5456:59.9:tsogpn|5460:119.9:14pmuly|5462:119.9:y4o6o9|5464:39.9:p7wt59|5466:19.9:puar60|5468:109.9:1dsfkm3|5476:69.9:vm4exn|5478:149.9:nstb8s|5480:79.9:1u9ihkb|5482:89.9:1soh46q|5486:79.9:1288h7i|5490:39.9:137giok|5494:12.9:1oojy5x|5508:22.9:cgel3g|5582:39.9:7e00n1|5586:14.9:rwfari|5588:99.9:rifx36|5590:13.9:1pyws17|5592:13.9:15a5vf0|5594:319.9:rc91re|5596:89.9:1uashgb|5598:89.9:192f2yd|5600:69.9:1cnis8m|5602:39.9:1mjglk|5604:99.9:a8fjua|5606:159.9:10ye5ez|5610:49.9:1tv0eah|5612:69.9:9e4lzr|5614:79.9:15deqd2|5616:149.9:inxq8b|5618:149.9:14xzo0p|5620:9.9:1ssmtnc|5624:19.9:1bokf03|5626:89.9:1avvo3w|5628:89.9:w7vtd|5630:119.9:1ak2ab9|5638:69.9:1pa471c|5640:99.9:160a80p|5642:159.9:urb7p8|5646:119.9:1147dh|5648:59.9:ipzt2j|5654:19.9:t5sna0|5656:149.9:c9j1x1|5660:9.9:13ayqj0|5672:169.9:1mybn7h|5678:99.9:1m0ustx|5682:49.9:19g5e42|5684:49.9:1hquqhk|5756:49.9:x255h7|5758:229.9:9og9n2|5760:59.9:1elek4i|5762:239.9:1hf0nfw|5764:49.9:fgboz0|5770:59.9:1ta86qi|5780:99.9:1fp1uly|5782:129.9:lml3cl|5788:12.9:11t3yxf|5794:99.9:1uksw7n|5800:39.9:1idij3o|5802:19.9:1vevy2c|5806:89.9:128rj3o|5808:229.9:1xtf1ee|5812:7.9:2vvndi|5814:16.9:14oa4xg|5816:119.9:ut2jr9|5830:99.9:5izr6j|5832:8.9:1gf1lmn|5856:99.9:gg7a1v|5858:9.9:1nxqgk|5860:14.9:1v8tk41|5934:7.5:1qfsppu|5936:159.9:ljqutp|5938:9.9:9ca9ym|5940:89.9:10imoqn|5954:79.9:xxi2zg|5958:99.9:19gffpx|5960:229.9:1jy3odd|5962:149.9:1f6u1bv|5964:99.9:kf50lf|5966:119.9:1rxoln6|5972:149.9:hydqyk|5978:149.9:ehm4rs|5980:129.9:p9a51l|5982:6.9:xuyax3|5984:6.9:6ho8rz|5990:8.9:1u7oklu|6038:19.9:28rysl|6110:149.9:3634tr|6114:99.9:1azvl5m|6116:39.9:1xpb5ya|6118:29.9:ofwqfw|6134:179.9:ntf4jz|6136:8.9:1fys9ty|6138:69.9:vuiyl0|6140:39.9:15eo9ik|6148:79.9:win3sj|6152:39.9:a8bzi5|6154:39.9:rq7ir5|6156:39.9:128kx5u|6158:79.9:5ernqo|6160:109.9:1ftu6pe|6164:79.9:oppmuw|6168:4.9:ibfjr3|6170:49.9:pjyo93|6172:29.9:i0j79q|6174:49.9:31gyf8|6176:99.9:1jmbg5j|6180:129.9:1w643jd|6188:79.9:1fn3gr8|6190:69.9:1gxql8|6196:99.9:o5hrwt|6200:99.9:b393jk|6202:79.9:11899q3|6204:139.9:ql1rdy|6218:59.9:zmizga|6224:12.9:sof3wj|6226:19.9:vb0skn|6230:89.9:7xou83|6268:129.9:a3bosz|6270:119.9:1l665b1|6272:119.9:12aetme|6274:34.9:8h3hwq|6276:11.9:kr5ns2|6282:79.9:mtkv79|6284:89.9:1exvtvt|6326:69.9:9rolh8|6330:49.9:18d8kcq|6334:49.9:v8phmo|6338:89.9:1gphc0s|6356:7.9:w81o8s|6358:49.9:1xfun7h|6370:109.9:yldedp|6372:29.9:170wyuh|6376:29.9:xc6dal|6378:29.9:17p3i02|6380:79.9:rx3e4f|6382:74.9:1jcxeuv|6384:209.9:m19uhd|6386:29.9:1sxoqmp|6390:59.9:1u44lj5|6394:49.9:ulq4nt|6398:59.9:1oikn76|6400:149.9:hllygs|6452:69.9:y35bbj|6454:7.9:n3agm3|6460:249.9:9mhat6|6468:129.9:8w8ptd|6472:269.9:14k9hcj|6512:309.7:120oz6w|6516:12.9:kayq89|6520:129.9:19o9pv3|6526:49.9:65b1m0|6534:139.9:8b7vzb|6540:49.9:14rrni7|6624:89.9:164mtip|6626:79.9:rhah8s|6632:39.9:b6svob|6644:129.9:1wvm60e|6650:59.9:yei0b6|6652:39.9:1eglkay|6658:69.9:kla4tk|6672:79.9:3vsglv|6674:39.9:1khx3uo|6680:209.9:1g3nsms|6682:189.9:10hj2bz|6684:189.9:1q0xnm2|6686:119.9:1xo1e9x|6688:119.9:1or15ka|6694:89.9:1fzape8|6700:189.9:1f0nzig|6736:89.9:1fao09c|6740:79.9:rnewby|6760:119.9:1g5m16i|6762:149.9:1yk4qtm|6764:149.9:1etrtab|6768:159.9:1ttvb6b|6790:69.9:1fs9y1e|6792:59.9:1u2udta';
(function(){ var I = {}, U = {}; window.cwDeL.split('|').forEach(function(x){ x = x.split(':'); I[x[0]] = +x[1]; U[x[2]] = +x[1]; });
  function h(t){ for (var n = 0, i = 0; i < t.length; i++) n = (Math.imul(n, 31) + t.charCodeAt(i)) >>> 0; return n.toString(36); }
  /* cheio = preço cheio da Tray já no Pix. Devolve o "de" que pode aparecer, ou 0 */
  window.cwDe = function(id, href, cheio){ var r = I[id] || (href ? U[h(String(href).replace(/^https?:\/\/[^\/]+/, '').split(/[?#]/)[0].replace(/\/$/, ''))] : 0) || 0; return cheio ? Math.min(r, cheio) : r; }; })();
/* 19/12 09h40: produto da promo de sábado NÃO aparece fora da página do grupo (busca, vitrines, sugestões). Carrinho e checkout continuam normais. */
(function(){
  if (/^\/(promos-de-sabado-do-grupo|checkout|carrinho|loja\/carrinho)/.test(location.pathname)) return;
  try { var s = document.createElement('style'); s.textContent = 'li.item:has(a[href*="/promos-de-sabado-do-grupo/"]),.swiper-slide:has(a[href*="/promos-de-sabado-do-grupo/"]),li.item:has(a[href*="/parte-do-pagamento-"]),.swiper-slide:has(a[href*="/parte-do-pagamento-"]){display:none!important}'; (document.head || document.documentElement).appendChild(s); } catch(e){}
  function some(){ [].forEach.call(document.querySelectorAll('a[href*="/promos-de-sabado-do-grupo/"],a[href*="/parte-do-pagamento-"]'), function(a){ if (a.closest('[class*="cart"],#cw-ps-volta')) return; var c = a.closest('li.item,.swiper-slide,.product,li'); if (c && c.style.display !== 'none') c.style.setProperty('display', 'none', 'important'); }); }
  some(); try { var tq = 0; new MutationObserver(function(){ if (!tq) tq = setTimeout(function(){ tq = 0; some(); }, 120); }).observe(document.documentElement, {childList:true, subtree:true}); } catch(e){}
})();
/* 23/12/2026 · Resumo embaixo do nome (etiquetas + frase) em TODOS os produtos (pedido do Juliano: "por que em alguns tem e outros não?").
   Sai da própria descrição (FICHA RÁPIDA e "Pra quem é"), então produto novo já nasce com ele. Os 11 da tag "CW resumo do produto" do GTM seguem com o texto de lá. */
(function(){
  if (window.cwResOn || !/^\/.+/.test(location.pathname)) return; window.cwResOn = 1;
  var GTM = [9, 1, 3, 837, 1335, 177, 4690, 1905, 623, 859, 691], n = 0;
  function tx(e){ return (e ? e.textContent : '').replace(/\s+/g, ' ').trim(); }
  function preco(){ var a = document.querySelector('.product-form .new-price-avista'), m = a && a.textContent.match(/R\$\s*([\d.]+,\d{2})/); return m ? parseFloat(m[1].replace(/\./g, '').replace(',', '.')) : 0; }
  function monta(){
    var h = document.querySelector('.product-form h1.product-name, h1.product-name'), d = document.querySelector('.cwb'), i = document.querySelector('input[name="ProductComment[product_id]"], #form_comprar input[name="product_id"], #product_id');
    if (!h || !d) return 0; if (i && GTM.indexOf(+i.value) >= 0) return 1; if (document.getElementById('cwres')) return 1;
    var kit = /kits-e-combos|ganhe-brindes/.test(location.pathname), ch = [], dose = 0, f = '';
    [].forEach.call(d.querySelectorAll('.cwb-fx-g p'), function(p){
      var b = p.querySelector('b'); if (!b) return; var v = tx(b), l = tx(p).slice(v.length).trim(), m = l.match(/^doses?\b/i) && v.match(/^~?(\d{1,3})$/);
      if (m) { if (+m[1] > 3) { dose = +m[1]; ch.unshift(v.replace('~', 'cerca de ') + ' doses'); } return; }
      if (!/\d/.test(v) || /^[01]$/.test(v) || /kcal|varia/i.test(l) || ch.length > 2) return;
      var o1 = (v + ' ' + l).replace(/ por (dose|por\u00e7\u00e3o)$/i, ''); if (o1 !== v) ch.push(o1);
    });
    if (dose && !kit && preco()) ch.splice(1, 0, 'R$ ' + (preco() / dose).toFixed(2).replace('.', ',') + ' a dose no Pix');
    if (ch.length < 4) tx(d.querySelector('.cwb-fx-r')).split('|').some(function(x){ x = x.trim(); if (!x || x.length > 26 || /^cont|confira|sabor|vari|medida/i.test(x) || ch.join(' ').toLowerCase().indexOf(x.toLowerCase()) >= 0) return false; ch.push(x.charAt(0).toLowerCase() === x.charAt(0) || /^[A-Z]{2}|^IFOS/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1)); return true; });
    [].some.call(d.querySelectorAll('h2'), function(e){ if (!/^Pra quem/i.test(tx(e))) return false; var q = e.nextElementSibling; f = tx(q && q.tagName === 'UL' ? q.querySelector('li') : q); f = (/^[\s\S]*?[.!?](?=\s)/.exec(f) || [f])[0] || ''; return true; });
    if (!ch.length && !f) return 1;
    var c = document.createElement('div'), s = document.createElement('style'); c.id = 'cwres';
    s.textContent = '#cwres{margin:8px 0 12px}#cwres .ch{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}#cwres .ch span{background:#eafbe6;border:1px solid #b9ecae;color:#14532d;font-weight:700;font-size:12.5px;padding:4px 10px;border-radius:20px;line-height:1.3}#cwres p{margin:0;font-size:13.5px;color:#444;line-height:1.45}';
    c.appendChild(s); if (ch.length) { var k = document.createElement('div'); k.className = 'ch'; ch.slice(0, 4).forEach(function(x){ var o = document.createElement('span'); o.textContent = x; k.appendChild(o); }); c.appendChild(k); }
    if (f) { var p = document.createElement('p'); p.textContent = f; c.appendChild(p); }
    var g = document.getElementById('cwav-prod'); h.parentNode.insertBefore(c, g && g.parentNode === h.parentNode ? g.nextSibling : h.nextSibling); return 1;
  }
  (function v(){ var ok = 0; try { ok = monta(); } catch(e){ ok = 1; } if (!ok && ++n < 80) setTimeout(v, 60); })();
})();

/* 23/12/2026 (Juliano: "ele dá uma tremida"): guarda o lugar das peças que chegam depois, pra página não pular.
   Card: botão/sabor e etiqueta de cashback. Página do produto: estrelas antigas da Tray (sempre escondidas depois). Home: faixa Ofertas de hoje não muda de altura quando troca de aba. */
(function(){
  if (window.cwFixoOn || /^\/(checkout|admin)/.test(location.pathname)) return; window.cwFixoOn = 1;
  var P = 'div.product[data-ga4-id]', semSabor = ':not(:has(a[href*="kits-e-combos"])):not(:has(.actions form)):not([data-ga4-name*="Camiseta"]):not([data-ga4-name*="Regata"]):not([data-ga4-name*="Coqueteleira"])', cg = [];
  try { cg = JSON.parse(localStorage.getItem('cwCgIds') || '[]'); } catch (e) {}
  /* produtos com bolinha de BRINDE no card: ficam com o botão, sem caixinha. Começa com a lista de 23/12 e depois aprende sozinha com o que aparece na tela. */
  var brV = ['3','863','1905','15','2179','5758','3396','5134','4438','5482']; try { brV = JSON.parse(localStorage.getItem('cwBrV2') || 'null') || brV; } catch (e) {} window.cwBrV = brV;
  /* o mesmo produto aparece mais de uma vez na página e só alguns cards ganham a bolinha: basta um. Sai da lista quando nenhum card dele tem bolinha numa página em que outros têm. */
  setTimeout(function(){ var m = 0, com = {}, vis = {}; [].forEach.call(document.querySelectorAll('div.product[data-ga4-id]'), function(c){ var i = c.getAttribute('data-ga4-id'); vis[i] = 1; if (c.classList.contains('cw-br-on')) com[i] = 1; }); Object.keys(com).forEach(function(i){ if (brV.indexOf(i) < 0) { brV.push(i); m = 1; } });
    if (Object.keys(com).length) brV.slice().forEach(function(i){ if (vis[i] && !com[i]) { brV.splice(brV.indexOf(i), 1); m = 1; } }); if (m) try { localStorage.setItem('cwBrV2', JSON.stringify(brV)); } catch (e) {} }, 6000);
  var s = document.createElement('style'); s.id = 'cw-fixo';
  s.textContent = P + semSabor + ' .actions{min-height:92px;display:flex!important;flex-direction:column;justify-content:flex-end}' + P + semSabor + ' .actions>*{flex:none!important;width:100%}' + P + ' .cw-nmt{font-weight:700}' + '@media(max-width:768px){' + P + semSabor + ' .actions{min-height:96px}}'
    + (cg.length ? cg.map(function(i){ return 'div.product[data-ga4-id="' + (+i || 0) + '"] .actions'; }).join(',') + '{min-height:0!important}' : '')
    + P + ':has(.actions) .product-price{position:relative;padding-bottom:33px!important}' + P + ' .cwp-cbx{position:absolute;left:0;right:0;bottom:0}'
    + '.product-form h1~.product-rating,.product-main .product-rating,h1.product-name~.product-rating,#form_comprar .loading-plugoo{display:none!important}.cwod-in .cwod-g{height:319px;box-sizing:border-box;justify-content:flex-start!important}.cwod-in .cwod-g>.cwod-c{margin:0!important}@media(min-width:901px){.cwod-in .cwod-g>.cwod-c,.cwod.cwfx i{flex:0 0 calc((100% - 60px)/6)!important;min-width:0!important;width:auto!important;max-width:none!important}}@media(max-width:768px){.cwod-in .cwod-g{height:278px}}.cwod-in .cwod-g:has(.cwBk){height:347px}@media(max-width:768px){.cwod-in .cwod-g:has(.cwBk){height:306px}}html.cw-esp .product-form,html.cw-esp .product-tabs{opacity:0}.product-form,.product-tabs{transition:opacity .2s}#form_comprar:not(.is-kit) .rebuilded-price:has(.new-price-avista){min-height:60px}#cw-2f{font-size:13px;line-height:18px;color:#555;margin:0 0 2px}#cw-2f b{color:#111}html.cwfx-sem #idestrelastop{position:absolute!important}#cw-cb.cwfx-cb{display:block!important;margin:6px 0 12px}#cw-cb.cwfx-cb span{display:inline-block;font-size:12px;color:#0A9A00;background:#F1FBF0;border-radius:20px;padding:3px 10px}#cw-cb.cwfx-cb .cw-cb-prazo{font-size:11px;color:#888;margin:4px 0 0 4px;line-height:1.3}.cwfx-est{height:20px;margin:6px 0 4px}.product-form:has(#idestrelastop) .cwfx-est,.product-form:has(#cwav-prod) .cwfx-av{display:none}.cwfx-av{height:31px}@media(max-width:480px){.cwfx-av{height:55px}}.cwp-esp .actions>.product-button{opacity:0!important}.cwfx~*{opacity:0!important}.cwod.cwfx{background:#0c0c0c;height:375px;padding:14px 0;margin:10px 0 22px;box-sizing:border-box;overflow:hidden}.cwfx>div{max-width:1220px;margin:0 auto;padding:0 20px}.cwfx b{display:block;color:#fff;font-size:19px;font-weight:800;line-height:32px;margin-bottom:12px}.cwfx p{display:flex;gap:12px;margin:0}.cwfx i{flex:0 0 calc((100% - 60px) / 6);min-width:170px;height:299px;border-radius:10px;background:linear-gradient(#f4f4f4,#f4f4f4) 50% 22px/62% 118px no-repeat,linear-gradient(#efefef,#efefef) 10px 170px/80% 12px no-repeat,linear-gradient(#efefef,#efefef) 10px 226px/52% 16px no-repeat,linear-gradient(#e6e6e6,#e6e6e6) 50% 256px/calc(100% - 20px) 32px no-repeat,#fff}@media(max-width:768px){.cwfx b{width:104px;height:32px;border-radius:16px;background:#fff;color:transparent}.cwod.cwfx{height:330px}.cwfx>div{padding:0 14px}.cwfx i{min-width:0;flex:0 0 144px;height:258px;background-position:50% 18px,10px 130px,10px 180px,50% 216px}}.cw-seg{position:absolute;left:0;top:0;right:0;bottom:0;overflow:hidden;z-index:6;pointer-events:none}.cw-seg img{position:absolute;object-fit:contain;background:#fff}';
  if (/^\/?(index\.php)?$/.test(location.pathname)) s.textContent += 'main.site-main>#banner-brands,main.site-main>#box-video,main.site-main>.section-avaliacoes,main.site-main>.container:has(.banners-grid)~.container:has(.banners-grid){display:none!important}';
  /* 23/12 18h30: visual da caixinha de sabor e do cashback, igual ao do cw-melhorias.js (mudou lá, muda aqui) */
  s.textContent += ''
   + 'div.product.cwp-ok .actions{display:block!important}div.product.cwp-ok .actions>.product-button{display:none!important}'
   + '.cwp-c{display:block;text-align:left}.cwp-c select{width:100%;height:42px;border:1px solid #bbb;border-radius:8px;background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'8\' fill=\'none\' stroke=\'%23111\' stroke-width=\'2\'%3E%3Cpath d=\'M1 1l5 5 5-5\'/%3E%3C/svg%3E") no-repeat right 12px center;-webkit-appearance:none;appearance:none;padding:0 30px 0 12px;font-size:14px;font-family:inherit;color:#111;text-overflow:ellipsis;margin:0 0 8px;cursor:pointer}.cwp-c select.falta{border-color:#d11;box-shadow:0 0 0 2px rgba(221,17,17,.18)}'
   + '.cwp-q{display:flex;gap:8px}.cwp-n{display:flex;align-items:center;border:1px solid #bbb;border-radius:8px;height:42px;flex:none;background:#fff}.cwp-n button{width:30px;height:40px;border:0;background:none;font-size:18px;line-height:1;cursor:pointer;color:#111;padding:0}.cwp-n i{font-style:normal;min-width:18px;text-align:center;font-size:14px;font-weight:700}'
   + '.cwp-add{flex:1;min-width:0;height:42px;border:0;border-radius:8px;background:#111;color:#fff;font-weight:700;font-size:14px;cursor:pointer;font-family:inherit;padding:0 6px}.cwp-add[disabled]{opacity:.6}'
   + '@media(max-width:768px){.cwp-c select{font-size:16px;height:44px;padding-left:9px}.cwp-n{height:44px}.cwp-n button{width:27px;height:42px}.cwp-n i{min-width:14px}.cwp-add{height:44px;font-size:13px}.cwp-q{gap:6px}}'
   + '.cwp-cb{display:inline-flex;align-items:center;gap:5px;margin:0 auto;padding:4px 9px;border-radius:20px;background:#ecfbe7;color:#14640a;font-size:12px;font-weight:700;line-height:1.2;white-space:nowrap}.cwp-cbx{text-align:center}'
   + '.cwp-cb i{font-style:normal}@media(max-width:768px){.cwp-cb{font-size:11px;padding:4px 7px}.cwp-cb i{display:none}}'
   + '.cwp-mini .cwp-cb{font-size:11px;padding:4px 7px}.cwp-mini .cwp-cb i{display:none}.cwp-mini .cwp-n button{width:22px}.cwp-mini .cwp-n i{min-width:14px}.cwp-mini .cwp-q{gap:5px}.cwp-mini .cwp-add{font-size:12.5px;padding:0 2px}';
  (document.head || document.documentElement).appendChild(s);
  /* página do produto: a coluna do preço só aparece quando os textos que chegam depois já estão no lugar (até 1,3 s) */
  /* 23/12 tarde (vídeo do Juliano): a linha do cashback e a das avaliações chegavam até 2 s depois e empurravam o botão Comprar 2 vezes.
     O cashback agora nasce junto com o preço (3% do valor no cartão, igual à conta da Tray; a tag do GTM só confirma o texto) e as estrelas têm lugar guardado. */
  var EST = null, PID = ''; try { EST = JSON.parse(localStorage.getItem('cwEstJ') || 'null'); } catch (e) {}
  if (/^\/.+\/.+/.test(location.pathname)) fetch('https://cwtrends.github.io/promos-de-sabado/site/dados/estrelas.json?' + Math.floor(Date.now() / 36e5)).then(function(r){ return r.json(); }).then(function(j){ EST = j; try { localStorage.setItem('cwEstJ', JSON.stringify(j)); } catch (e) {} }).catch(function(){ EST = EST || {}; });
  function lugar(f){
    if (!f) return false;
    if (!document.getElementById('cw-cb') && !/kit/.test(f.className)) {
      var ct = ((f.querySelector('.cw-pc, .new-price-in-installments, .price-card') || {}).textContent || '').match(/R\$\s*([\d.]+,\d{2})(?:\s*em at|\s*$|\D)/), ac = f.querySelector('.actions'), v = ct ? Math.floor(parseFloat(ct[1].replace(/\./g, '').replace(',', '.')) * 3 + 0.001) / 100 : 0;
      if (!ac || !f.querySelector('.cw-pc')) return false;
      /* 23/12 (Juliano): avisar que dá pra combinar as formas de pagamento. Vale a partir de R$ 103,20 (mínimo R$ 50 por forma). */
      if (v >= 3.09 && !document.getElementById('cw-2f')) { var u = document.createElement('div'); u.id = 'cw-2f'; u.innerHTML = 'Dá pra pagar <b>parte no Pix e parte no cartão</b>'; ac.parentNode.insertBefore(u, ac); }
      if (v >= 1) { var d = document.createElement('div'); d.id = 'cw-cb'; d.className = 'cwfx-cb'; d.innerHTML = '<span></span><div class="cw-cb-prazo">Liberado 7 dias depois da entrega e vale por 45 dias</div>'; d.firstChild.textContent = '3% volta como cashback pra próxima compra (R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ')'; ac.parentNode.insertBefore(d, ac); }
    }
    var h1 = document.querySelector('.product-form h1.product-name'); if (h1 && !document.getElementById('cwav-prod') && !document.querySelector('.cwfx-av')) { var a = document.createElement('div'); a.className = 'cwfx-av'; h1.parentNode.insertBefore(a, h1.nextSibling); setTimeout(function(){ if (!document.getElementById('cwav-prod')) a.remove(); }, 9000); }
    if (!EST) return false;
    var id = (document.querySelector('[name="product_id"], #product_id') || {}).value || (f.getAttribute('action') || '').replace(/.*IdProd=(\d+).*/, '$1');
    PID = String(id || ''); if (id && !EST[id] && !document.documentElement.classList.contains('cwfx-sem')) { document.documentElement.classList.add('cwfx-sem'); setTimeout(function(){ var a = document.getElementById('idestrelastop'); if (a && /\d/.test(a.textContent)) document.documentElement.classList.remove('cwfx-sem'); }, 6000); } /* sem avaliação o Lily deixava uma linha vazia que empurrava tudo */
    if (EST[id] && !document.querySelector('.cwfx-est') && !document.getElementById('idestrelastop')) { var e = document.createElement('div'); e.className = 'cwfx-est'; f.parentNode.insertBefore(e, f); setTimeout(function(){ if (!document.getElementById('idestrelastop')) e.remove(); }, 9000); }
    return true;
  }
  /* 23/12 18h30 (vídeo do Juliano: "todas as telas, não fica padrão o tempo, não fica fixo"): em cada categoria o card trocava 4 vezes (Ver produto > Comprar > Escolher sabor > caixinha) e o Economiza chegava até 2 s depois.
     Agora o card nasce pronto antes de a página aparecer: botão final, caixinha de sabor no lugar (os sabores entram nela em seguida, sem mexer em nada), Economiza e cashback. */
  var ROUPA = /camiseta|regata|cropped|bermuda|legging|moletom|jaqueta|shorts?\b|\btop\b|\bmeia/i, OBJ = /coqueteleira|garrafa|squeeze|shaker|gal[aã]o|porta ?c[aá]psula|necessaire|bon[eé](?![a-zà-ú])|bolsa|mochila|toalha/i;
  function dn(v){ return String(v || '').replace(/[^\d,]/g, '').replace(',', '.'); }
  function rs(v){ return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function nasce(){
    var l = [].filter.call(document.querySelectorAll(P + ':not([data-cwn1])'), function(c){ return c.querySelector('.actions') && !c.closest('#form_comprar'); }), w = l.map(function(c){ return c.offsetWidth; });
    l.forEach(function(c, i){
      c.setAttribute('data-cwn1', '1'); var id = c.getAttribute('data-ga4-id'), n = c.getAttribute('data-ga4-name') || '', ac = c.querySelector('.actions'), a = c.querySelector('.actions>a.product-button'), kit = !!c.querySelector('a[href*="kits-e-combos"]'), pr = c.querySelector('.product-price'), pa = c.querySelector('.price-avista'), px = pa ? parseFloat(dn(pa.textContent)) || 0 : 0;
      if (w[i]) c.classList.toggle('cwp-mini', w[i] < 215);
      if (px && pr && !c.querySelector('.cwp-cb')) { var ct = parseFloat(dn((c.querySelector('.price-card') || {}).textContent)) || px / 0.94, cv = Math.floor(ct * 3 + 0.001) / 100; if (cv >= 1) { var cb = document.createElement('div'); cb.className = 'cwp-cbx'; cb.innerHTML = '<span class="cwp-cb">' + rs(cv) + ' de volta<i> em crédito</i></span>'; pr.appendChild(cb); } }
      if (!a || !/^\s*(ver produto|comprar)\s*$/i.test(a.textContent)) return;
      a.textContent = kit || /^\s*\d+\s+[^%]|\s\+\s/.test(n) ? 'Escolher sabores' : ROUPA.test(n) ? 'Escolher tamanho' : OBJ.test(n) ? 'Escolher modelo' : 'Escolher sabor'; a.setAttribute('data-lt6', '1');
      if (kit || a.textContent !== 'Escolher sabor' || cg.indexOf(id) >= 0 || brV.indexOf(id) >= 0) return;
      var d = document.createElement('div'); d.className = 'cwp-c ph'; d.innerHTML = '<select aria-label="Sabor"><option>' + (w[i] && w[i] < 215 ? 'Sabor' : 'Escolha o sabor') + '</option></select><div class="cwp-q"><div class="cwp-n"><button type="button" aria-label="Menos">−</button><i>1</i><button type="button" aria-label="Mais">+</button></div><button type="button" class="cwp-add">Comprar</button></div>';
      d.querySelector('.cwp-add').onclick = function(){ a.click(); }; ac.appendChild(d); c.classList.add('cwp-ok');
      setTimeout(function(){ if (d.parentNode && !window.cwMelhorias) { d.remove(); c.classList.remove('cwp-ok'); } }, 6000);
    });
  }
  cwCedo(nasce); document.addEventListener('readystatechange', function(){ try { nasce(); } catch (e) {} }); document.addEventListener('DOMContentLoaded', function(){ var q = 0; new MutationObserver(function(){ if (!q) q = requestAnimationFrame(function(){ q = 0; try { nasce(); } catch (e) {} }); }).observe(document.body, {childList: true, subtree: true}); });
  if (document.readyState !== 'loading') try { nasce(); } catch (e) {}
  /* home: a página ficava em branco até a faixa Ofertas de hoje carregar (1,2 s a mais). Agora abre na hora com o lugar da faixa desenhado. */
  function faixa(){ var p = location.pathname.replace(/\/$/, ''); if (p !== '' && p !== '/index.php' || document.querySelector('.cwod')) return; var m = document.querySelector('main.site-main'), e = document.querySelector('.banners-grid'); if (!m || !e) return; while (e.parentElement && e.parentElement !== m) e = e.parentElement; if (e.parentElement !== m) return;
    var s = document.createElement('section'); s.className = 'cwod cwfx'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<div><b>Ofertas de hoje</b><p><i></i><i></i><i></i><i></i><i></i><i></i></p></div>'; m.insertBefore(s, e.nextElementSibling);
    var o = new MutationObserver(function(){ if (m.querySelector('.cwod:not(.cwfx)')) { s.remove(); o.disconnect(); } }); o.observe(m, {childList:true}); setTimeout(function(){ s.remove(); o.disconnect(); }, 12000); }
  function vant(){ [].forEach.call(document.querySelectorAll('.benefits-subtitle p, #cwNvB small'), function(e){ if (!e.children.length && /^Aceitamos as principais bandeiras/i.test(e.textContent.trim())) e.textContent = 'Ou parte no Pix e parte no cartão'; }); }
  function pronto(){ try { vant(); setTimeout(vant, 60); setTimeout(vant, 400); } catch (e) {} try { faixa(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pronto); else pronto();
  (function(){ var h = document.documentElement, t0 = 0, dep = 0, yy = null; if (!/^\/.+/.test(location.pathname)) return; h.classList.add('cw-esp');
    (function v(){ var f = document.getElementById('form_comprar'), ja = cwLido(); if (ja && !t0) t0 = Date.now(); var k = document.querySelector('#cwres, .cwdot'), l = lugar(f); if (k && l && (cg.indexOf(PID) < 0 || document.getElementById('cwtk-aviso'))) { /* com sabor, a lista de sabores muda de tamanho quando o GTM chega: espera ela parar por 0,2 s */
        var vb = f.querySelector('.product-variants li') || /kit/.test(f.className) ? f.querySelector('.actions') : null, y = vb ? Math.round(vb.getBoundingClientRect().top + window.pageYOffset) : 0; if (vb && !(window.google_tag_manager && window.google_tag_manager['GTM-N9P54DLJ'])) y = -Date.now(); if (y !== yy) { yy = y; dep = Date.now() + (vb ? 90 : 0); } }
      if ((ja && !f) || (dep && Date.now() - dep > 120) || (t0 && Date.now() - t0 > 1300)) return h.classList.remove('cw-esp'); setTimeout(v, 50); })(); })();
  /* página do produto: ao marcar o sabor a Tray apaga as fotos e carrega de novo. A foto de antes fica por cima até a nova chegar. */
  var gal = null, bom = [], seg = null;
  function cx(i){ var s = i.closest('.product-images,.thumbs-list,.swiper-container'); return (s && gal.contains(s) ? s : gal).getBoundingClientRect(); } /* 23/12 tarde: a foto do lado (escondida pelo carrossel) entrava na capa e cobria o texto do produto */
  function vis(){ return [].filter.call(gal.querySelectorAll('img'), function(i){ if (i.closest('.cw-seg') || i.getAttribute('role') === 'presentation' || i.offsetWidth < 30) return false; var r = i.getBoundingClientRect(), g = cx(i); return r.right > g.left + 4 && r.left < g.right - 4 && r.bottom > g.top + 4 && r.top < g.bottom - 4; }); }
  function ok(i){ return i.complete && i.naturalWidth > 40 && !/empty\.png/.test(i.currentSrc || i.src) && +getComputedStyle(i).opacity > .9; }
  function guarda(){ if (seg) return; var l = vis(); if (!l.length || !l.every(ok)) return; var g = gal.getBoundingClientRect(); bom = l.map(function(i){ var r = i.getBoundingClientRect(); return [i.currentSrc || i.src, r.left - g.left, r.top - g.top, r.width, r.height]; }); }
  function solta(t0){ var l = vis(); if ((l.length && l.every(ok) && Date.now() - t0 > 350) || Date.now() - t0 > 3000) { if (seg) seg.remove(); seg = null; guarda(); } else setTimeout(function(){ solta(t0); }, 60); }
  function troca(){ if (seg || !bom.length) return; var l = vis(); if (l.length && l.every(ok)) return; seg = document.createElement('div'); seg.className = 'cw-seg';
    bom.forEach(function(b){ var i = new Image(); i.src = b[0]; i.alt = ''; i.style.cssText = 'left:' + b[1] + 'px;top:' + b[2] + 'px;width:' + b[3] + 'px;height:' + b[4] + 'px'; seg.appendChild(i); }); if (getComputedStyle(gal).position === 'static') gal.style.position = 'relative'; gal.appendChild(seg); solta(Date.now()); }
  function liga(){ gal = document.querySelector('.product-gallery'); if (!gal || !document.getElementById('form_comprar')) return; setInterval(guarda, 200); new MutationObserver(function(ms){ if (ms.some(function(m){ return !(m.target.closest && m.target.closest('.cw-seg')) && /swiper-wrapper|product-gallery|product-images|thumbs/.test(String(m.target.className)); })) troca(); }).observe(gal, {childList: true, subtree: true}); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liga); else liga();
  /* no celular, a Tray rola a página sozinha até o sabor quando ele é marcado. Sem toque do cliente, fica no topo. */
  var mexeu = 0; ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function(e){ addEventListener(e, function(){ mexeu = 1; }, {passive: true, capture: true}); });
  try { if (performance.getEntriesByType('navigation')[0].type === 'navigate' && !location.hash) addEventListener('scroll', function(){ if (!mexeu && document.getElementById('form_comprar') && scrollY > 0 && performance.now() < 9000) window.scrollTo(0, 0); }, {passive: true}); } catch (e) {}
})();
/* CwTrends · bloco de preço (Pix em destaque, cartão numa linha) · aprovado 29/11/2026 */
(function(){
  if (window.cwPrecoOn) return; window.cwPrecoOn = 1;
  var css = ''
  + '.rebuilded-price .old-price-wrap{display:flex!important;align-items:center;gap:6px;line-height:1.2;margin-bottom:2px}.product-price .rebuilded-price .old-price-wrap{justify-content:center}.rebuilded-price .new-old-price span{text-decoration:line-through;color:#999!important;font-size:13px!important}'
  + '.rebuilded-price .new-price-avista{display:flex!important;align-items:center;gap:8px;flex-wrap:wrap}'
  + '.product-price .rebuilded-price .new-price-avista{justify-content:center}'
  + '.rebuilded-price .price-avista{font-weight:900!important;color:#111!important;font-size:26px!important;letter-spacing:-1px;line-height:1.1}'
  + '#form_comprar .rebuilded-price .price-avista{font-size:34px!important}'
  + '.rebuilded-price .price-avista-text{font-size:0!important}'
  + '.rebuilded-price .price-avista-text:after{content:"\\25C6  Pix";font-size:12px;background:#32BCAD;color:#fff;font-weight:800;padding:3px 10px;border-radius:20px;white-space:nowrap}'
  + '.rebuilded-price .new-full-price,.rebuilded-price .new-price-in-installments{display:none!important}'
  + '.rebuilded-price .cw-pc{font-size:13px;color:#555;margin-top:4px}'
  + '.product-price .rebuilded-price .cw-pc{text-align:center}'
  + '@media(max-width:600px){div.product .rebuilded-price .new-price-avista{flex-wrap:nowrap!important;gap:5px}div.product .rebuilded-price .price-avista{font-size:20px!important;letter-spacing:-.5px}div.product .rebuilded-price .price-avista-text:after{font-size:10px;padding:2px 7px}div.product .rebuilded-price .cw-pc{font-size:11.5px}}'
  + 'div.product[data-ga4-id] .product-button{background:#111!important;color:#fff!important;border-color:#111!important;font-weight:800!important;border-radius:8px!important}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  /* 23/12: a página só aparece (classe cw-af do tema) depois que o recorte das fotos chegou, ou em 600 ms */
  var pt = 0, pronto = function(){ if (!cwLido() || !window.cwFim) return setTimeout(pronto, 20); pt = pt || Date.now();
    /* 23/12 18h30: nas listas, espera também as peças do GTM (tamanho do nome, bolinha do brinde), até 0,6 s, pra abrir de uma vez e não mudar mais */
    if (Date.now() - pt < (window.cwEspera || (/[?&]cwcedo=0/.test(location.search) ? 600 : 120)) && location.pathname.length > 1 && !document.getElementById('form_comprar') && (!window.cwLt6 || [].slice.call(document.querySelectorAll('div.product[data-ga4-id]'), 0, 8).some(function(c){ return (window.cwBrV || []).indexOf(c.getAttribute('data-ga4-id')) >= 0 && !c.classList.contains('cw-br-on'); }))) return setTimeout(pronto, 30);
    st.id = 'cw-preco-css'; if (location.pathname.length > 1) { var h = document.documentElement; h.className = h.className.replace(/\s*cw-af(?!2)/g, ''); } }, rc = document.createElement('link'); rc.rel = 'stylesheet'; rc.href = 'https://cwtrends.github.io/promos-de-sabado/site/dados/recorte.css?v=' + Math.floor(Date.now() / 36e5); rc.onload = rc.onerror = pronto; setTimeout(pronto, 600); document.head.appendChild(rc);
  function txt(el){ return el ? el.textContent.replace(/\s+/g,' ').trim() : ''; }
  function valorTray(){ try { var d = window.dataLayer || []; for (var i = 0; i < d.length; i++) { var x = d[i]; if (x && x[1] === 'view_item' && x[2] && x[2].items && x[2].items.length === 1) return parseFloat(x[2].items[0].price) || 0; if (x && x.priceSell && !x.length) return parseFloat(x.priceSell) || 0; } } catch (e) {} return 0; }
  function run(){
    [].forEach.call(document.querySelectorAll('.rebuilded-price'), function(b){
      var card = '', parc = txt(b.querySelector('.price-plots')) || '6x';
      // 04/12: cartão = Pix / 0,94 SEMPRE (regra da loja), em todo lugar (página, vitrine, busca, home).
      // A Tray manda .price-card errado no card de produto com sabor (preço cheio 297,76) e não manda na página do produto.
      var num = function(s){ s = String(s || '').replace(/[^\d,]/g, '').replace(',', '.'); return s ? parseFloat(s) : 0; };
      // Se a Tray mandou o cartão e ele bate com Pix ÷ 0,94 (diferença de centavos), usa o da Tray (é o que cobra no checkout).
      var v = num(txt(b.querySelector('.price-avista'))) / 0.94, tc = txt(b.querySelector('.price-card')), tv = num(tc);
      /* 27/12: na página do produto a Tray não manda o cartão no bloco; usa o do cadastro (53,08), que é o cobrado, e não a conta (53,09) */
      if (!tv && v && document.getElementById('form_comprar') && !b.closest('div.product[data-ga4-id]')) { var rg = valorTray(); if (rg && Math.abs(rg - v) <= 0.05) { tv = rg; tc = 'R$ ' + rg.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); } }
      if (tv && (!v || Math.abs(tv - v) <= 0.05)) card = tc;
      else if (v) card = 'R$ ' + (Math.round(v * 100) / 100).toFixed(2).replace('.', ',');
      if (!card) return;
      var linha = b.closest('div.product[data-ga4-id]') ? card + ' em ' + parc + ' sem juros' : 'ou ' + card + ' em até ' + parc + ' sem juros';
      var pc = b.querySelector('.cw-pc');
      if (!pc) { pc = document.createElement('div'); pc.className = 'cw-pc'; b.appendChild(pc); }
      if (pc.textContent !== linha) pc.textContent = linha;
    });
    [].forEach.call(document.querySelectorAll('div.product[data-ga4-id] a.product-button'), function(a){
      if (a.getAttribute('data-cwbt')) return;
      if (/\/kits-e-combos\//.test(a.getAttribute('href') || '') && /^\s*Comprar\s*$/.test(a.textContent)) a.textContent = 'Comprar o kit';
      a.setAttribute('data-cwbt', '1');
    });
  }
  var t; function agenda(){ clearTimeout(t); t = setTimeout(run, 120); }
  run(); cwCedo(run); document.addEventListener('DOMContentLoaded', run); window.addEventListener('load', run);
  new MutationObserver(agenda).observe(document.documentElement, {childList:true, subtree:true, characterData:true});
})();

/* Faixa "Ofertas de hoje" (home) · kits com foto limpa ampliada, Economize e brinde · 29/11/2026 */
(function(){
  if (window.cwOdExtraOn) return; window.cwOdExtraOn = 1;
  var p = location.pathname.replace(/\/$/, ''); if (p !== '' && p !== '/index.php') return;
  var K = {"5994":["Whey Bold 900g + Bold Crunch",13.9,""],"6012":["Beef Protein Adaptogen 900g + Sachê Isolate Protein",12.9,""],"6076":["2 Hit Protein Adaptogen",30.0,""],"6126":["3 Pastas de Amendoim Dr. Peanut 600g",21.0,""],"6262":["2 Caixas Whey Grego Bar Nutrata",25.0,""],"6288":["Whey Nyer 1kg + Whey HD Black Skull 900g",40.0,"Coqueteleira"],"6402":["Kit Whey Double Tasty + Creatina 7Belo Max Titanium",28.0,""],"6404":["Kit 100% Pure Whey Probiótica + Creatina",33.0,"Coqueteleira"],"6582":["Kit 100% Pure Whey Probiótica + Creatina",30.0,"Coqueteleira"],"6406":["Kit Whey Concentrado Dux + Creatina em Goma Goalmy",40.0,"Coqueteleira"],"6408":["Creatina em Goma + Cabelo Pele e Unha Goalmy",30.0,""],"6412":["Go! My Run Atlhetica + Iron Man Energy Gel",40.0,"Garrafa squeeze"],"6416":["Pre Workout Dux + Dimethylex Stim Free",20.0,""],"6420":["Dextrose + Hidraton Body Action",25.0,""],"6422":["Creatina Dark Lab + Glutamina Adaptogen",20.0,""],"6424":["2 Proteínas Vegetais Prograss TrustFuel",100.0,"Coqueteleira"],"6426":["Hard Mass 3kg + Whey Prime Body Action",30.0,""],"6574":["Hit Protein Adaptogen 900g + Bacio di Latte Pistache",7.9,""],"6576":["Rampage Under Labz 300g + Camiseta Treino Fofo ON OFF",59.9,""],"6430":["Whey Concentrado Dux 900g + 2 Moranguete Pro",19.8,""],"6442":["Top Whey 3W Max Titanium 900g + Melatonina",59.9,""],"6444":["Whey Dark Lab 900g + 2 Creatine Protein Bar",13.8,""],"6446":["Whey 100% Max Titanium 900g + 2 Moranguete Pro Bar",15.8,""],"6474":["3 Creatinas em Goma Goalmy",49.8,""],"6476":["Whey Nyer 1kg + Whey 100% Pure Integralmedica",59.9,"Coqueteleira"],"6478":["Kit Whey Dark Lab + Creatina 300g",30.0,"Coqueteleira"],"6482":["Creatina em Goma Goalmy + Pasta de Amendoim Dr. Peanut",30.0,""],"6484":["Power Whey Dux 810g + Pre Workout Bane",65.0,""],"6486":["Whey W100 Nutrata 900g + Caixa Charge Bar",60.0,"Coqueteleira"],"6488":["Iso Whey Zero Dark Lab + Pré Treino Venom",64.9,"Camiseta"],"6490":["Whey 100% Max Titanium + Warzone Night Sem Cafeína",50.0,"Coqueteleira"],"6492":["Tasty Whey 900g + Colágeno Verisol Adaptogen",30.0,""],"6592":["Whey Concentrado Dux 1,8kg + BCAA em Goma",39.9,""],"6864":["Whey Concentrado Dux 1,8kg + Coqueteleira CW",19.9,""],"6594":["Fresh Whey Dux 900g + 2 Protein Crisp Bar",19.8,""],"6500":["3 Whey Top Taste Body Action 900g + 2 Charge Bar",19.8,""],"6506":["Crazy Clown Demons Lab + 5 Sachês Insane Clown",29.5,""],"6508":["Massa Nitro Probiótica 2,52kg + Maltodextrina 1kg",19.9,""],"6580":["Massa Nitro Probiótica 2,52kg + Maltodextrina Body Action 1kg",29.9,""],"6512":["2 Whey Nyer 1kg + Dark Pump",69.9,""],"6514":["2 Protein Crush Under Labz 900g",0,"Camiseta"],"6522":["Caixa Prestígio Nutrata + Caixa Moranguete Pro",40.0,""],"6532":["2 Caixas Barz Kids Z2",19.9,""],"6536":["Whey Prime Body Action 900g + Coqueteleira",19.9,""]};
  function nz(s){ return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/^kit\s+/,'').replace(/[^a-z0-9]+/g,' ').trim(); }
  var porNome = {}; Object.keys(K).forEach(function(id){ porNome[nz(K[id][0])] = id; });
  function r90(v){ v = Math.round(v*100)/100; var c = Math.round(v*100) % 100; return (c === 0 || c === 90) ? v : Math.floor(v - 0.9 + 1e-9) + 0.9; } function brl(v){ return 'R$ ' + v.toFixed(2).replace('.', ','); }
  var st = document.createElement('style');
  st.textContent = '.cwod-im{overflow:hidden;border-radius:6px}'
   + '.cwod-c img.cwod-f[data-cw2]{opacity:1!important;visibility:visible!important}'
   + '.cwod-eco{position:absolute;left:50%;transform:translateX(-50%);bottom:0;background:#E8F5E9;color:#1B5E20;font-weight:700;font-size:10.5px;padding:2px 7px;border-radius:6px;z-index:2;white-space:nowrap}'
   + '.cwod-br{width:48px!important;height:48px!important;border-width:2px!important}'
   + '.cwod-c.cwkit .cwod-off{display:none!important}'

   + '.cwod-l.cwg{color:#15803d;font-weight:700;font-size:10.5px;letter-spacing:-.2px;text-overflow:clip}';
  document.head.appendChild(st);
  var cache = {};
  var IMG = {};
  function img2(id){
    if (IMG[id]) return Promise.resolve(IMG[id]);
    if (cache[id]) return cache[id];
    var s = null; try { s = sessionStorage.getItem('cwi2:' + id); } catch(e){}
    if (s) return (cache[id] = Promise.resolve(s));
    return (cache[id] = fetch('/web_api/products/' + id, {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(d){
      var l = (d && d.Product && d.Product.ProductImage) || []; var u = (l[1] || {}).https || '';
      try { if (u) sessionStorage.setItem('cwi2:' + id, u); } catch(e){}
      return u;
    }).catch(function(){ return ''; }));
  }
  var BRINDE = /coqueteleira|camiseta|garrafa|squeeze|brinde/i;
  function num(t){ var m = String(t||'').replace(/\./g,'').match(/(\d+),(\d{2})/); return m ? +(m[1]+'.'+m[2]) : 0; }
  function pixItem(li){
    var r = li.querySelector('input[type=radio][value*="-"]');
    var pid = r ? r.value.split('-')[1] : '';
    if (pid) return fetch('/web_api/products/' + pid, {credentials:'same-origin'}).then(function(x){ return x.json(); }).then(function(d){
      var P = d && d.Product; if (!P) return 0; var c = +P.price || 0, pr = +P.promotional_price || 0;
      return Math.round((pr > 0 && pr < c ? pr : c) * 0.94 * 100) / 100;
    });
    var a = li.querySelector('a[href]'); if (!a) return Promise.resolve(0);
    return fetch(a.getAttribute('href'), {credentials:'same-origin'}).then(function(x){ return x.arrayBuffer(); }).then(function(b){
      var d = new DOMParser().parseFromString(new TextDecoder('iso-8859-1').decode(b), 'text/html');
      var f = d.querySelector('#form_comprar .price-avista'); return f ? num(f.textContent) : 0;
    });
  }
  var ecoMem = {};
  function ecoAuto(id, url, nome){
    if (ecoMem[id]) return ecoMem[id];
    try { var c = JSON.parse(localStorage.getItem('cweco2:' + id) || 'null'); if (c && Date.now() - c.t < 6*36e5) return (ecoMem[id] = Promise.resolve(c.v)); } catch(e){}
    return (ecoMem[id] = fetch(url, {credentials:'same-origin'}).then(function(x){ return x.arrayBuffer(); }).then(function(b){
      var d = new DOMParser().parseFromString(new TextDecoder('iso-8859-1').decode(b), 'text/html');
      var lis = [].slice.call(d.querySelectorAll('li.tray-kit-item')).filter(function(li){ return !BRINDE.test(li.textContent.replace(/sabor[\s\S]*/i,'')); });
      if (!lis.length) return null;
      return Promise.all(lis.map(pixItem)).then(function(v){
        if (v.some(function(x){ return !x; })) return null;
        var soma = v.reduce(function(a,b){ return a+b; }, 0);
        var q = String(nome||'').match(/^\s*(?:kit\s+)?(\d+)\s/i); if (lis.length === 1 && q) soma = soma * +q[1];
        try { localStorage.setItem('cweco2:' + id, JSON.stringify({v:soma, t:Date.now()})); } catch(e){}
        return soma;
      });
    }).catch(function(){ return null; }));
  }
  function trata(c){
    var n = c.querySelector('.cwod-n'); if (!n) return;
    var tag0 = (c.querySelector('.cwod-tag') || {}).textContent || '';
    var id = porNome[nz(n.textContent)];
    if (!id) { if (!/KIT/.test(tag0)) return; id = 'n' + nz(n.textContent).replace(/ /g,''); K[id] = [n.textContent, 0, '']; }
    var k = K[id], tag = (c.querySelector('.cwod-tag') || {}).textContent || '';
    var a = c.querySelector('.cwod-im');
    function poe(v){ if (!(v > 0.5) || !a) return; var e = a.querySelector('.cwod-eco'); if (!e) { e = document.createElement('span'); e.className = 'cwod-eco'; a.appendChild(e); } e.textContent = brl(r90(v)) + ' a menos'; c.classList.add('cweco'); }
    if (!c.getAttribute('data-cweco')) {
      c.setAttribute('data-cweco', '1');
      if (/KIT/.test(tag) && a) {
        var kp = num((c.querySelector('.cwod-px') || {}).textContent);
        ecoAuto(id, a.getAttribute('href'), n.textContent).then(function(soma){ poe(soma && kp ? Math.round((soma - kp) * 100) / 100 : k[1]); });
      } else poe(k[1]);
    }
    if (/KIT/.test(tag)) {
      c.classList.add('cwkit');
      var l = c.querySelector('.cwod-l');
      if (l && k[2]) { var t = '+ ' + k[2] + ' de presente'; if (l.textContent !== t) { l.textContent = t; l.classList.add('cwg'); } }
      else if (l && l.textContent) { l.textContent = ''; }
      var im = c.querySelector('img.cwod-f');
      if (im && !im.getAttribute('data-cwtr')) { im.setAttribute('data-cwtr', '1'); img2(id).then(function(u){ if (!u) return; (window.cwTrim ? window.cwTrim(u) : Promise.resolve('')).then(function(d){ im.src = d || u; im.setAttribute('data-cw2', '1'); }); }); }
    }
  }
  function run(){ [].forEach.call(document.querySelectorAll('.cwod-c:not(.cwod-v)'), trata); }
  var t; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(run, 150); }).observe(document.documentElement, {childList:true, subtree:true, attributes:true, attributeFilter:['src']});
  run();
})();

/* Vitrine com bolinha de brinde: a foto principal não troca ao passar o mouse (bloqueia o hover do tema, não mexe na imagem) · 29/11/2026 */
(function(){
  if (window.cwBrFixOn) return; window.cwBrFixOn = 2;
  ['mouseover','mouseenter','mouseout','mouseleave'].forEach(function(ev){
    document.addEventListener(ev, function(e){
      var t = e.target; if (!t || !t.closest) return;
      if (t.closest('.cw-br-on')) e.stopPropagation();
    }, true);
  });
  [].forEach.call(document.querySelectorAll('img[data-cw1]'), function(i){ i.removeAttribute('data-cw1'); });
})();

/* Vitrines e página do produto: Economize em reais no lugar da %, e "de" riscado nos kits (soma dos avulsos no Pix) · 29/11/2026 */
(function(){
  if (window.cwEcoVitOn) return; window.cwEcoVitOn = 1;
  var st = document.createElement('style');
  st.textContent = '.old-price-wrap .tag-discount{display:none!important}.old-price-wrap{display:flex!important;align-items:center;gap:6px;flex-wrap:wrap}.product-price .old-price-wrap{justify-content:center}.new-old-price span{text-decoration:line-through;color:#999!important}'
   + '.cw-eco{background:#E8F5E9;color:#1B5E20;font-weight:700;font-size:11px;padding:2px 8px;border-radius:6px;white-space:nowrap;line-height:1.4}'
   + '#form_comprar .cw-eco{font-size:13px;padding:3px 10px}'
   + 'html:not(:has(#form_comprar.is-kit)) .product-gallery .tag-discount{display:none!important}'  /* 28/12: a % vinha do preço cheio da Tray */
   + '.cwod-c.cwav .cwod-off{display:none!important}.new-old-price.cw-semde{display:none!important}#form_comprar:not(.is-kit)>.new-old-price{display:flex;align-items:center;font-size:0!important;font-style:normal!important;text-decoration:none!important;margin-bottom:4px}#form_comprar:not(.is-kit)>.new-old-price span{font-size:15px!important;font-style:normal!important;color:#6b6b6b!important}html body #form_comprar .new-old-price span.cw-eco{display:inline-block;text-decoration:none!important;color:#14610f!important;background:#e9fbe2!important;border-radius:12px!important;font-size:13px!important;padding:3px 10px;margin-left:8px!important}'
   + '.cwod-c:not(.cwvc) .cwod-off{display:none!important}'  /* 24/12: a % comparava Pix com cartao (Vasculor -15% no lugar de 9%) */
   + '.cw-et-box{position:relative}'
   + '.cw-et{position:absolute;left:3%;bottom:3%;background:#111;color:#fff;border-radius:10px;padding:6px 14px 8px;z-index:6;line-height:1.1;pointer-events:none;text-align:left}'
   + '.cw-et s{display:block;color:#aaa;font-size:15px;font-weight:600}.cw-et b{display:block;font-size:30px;font-weight:800;color:#fff}'
   + '.cw-et-p{position:absolute;right:3%;top:3%;background:#16A34A;color:#fff;font-weight:800;font-size:17px;line-height:1.3;padding:3px 11px;border-radius:14px;z-index:6;pointer-events:none}'
   + '.cw-et-p.cw-sm{font-size:12px;padding:2px 8px;border-radius:10px}'
   + '.cw-pr{position:absolute;pointer-events:none;z-index:6}.cw-pr span{position:absolute;top:79%;transform:translateX(-50%);white-space:nowrap;font-weight:800;color:#111;line-height:1;letter-spacing:-.01em}'
   + '.cw-cg .product-gallery .tag-discount{display:none!important}.cw-nokit-c{white-space:pre-line;font-size:12px;font-weight:600;color:#666;line-height:1.3;text-align:center;margin:6px 4px 2px}@media(max-width:768px){.cw-nokit-c{font-size:10.5px}}'
   + '@media(max-width:768px){.cw-et{padding:4px 10px 6px;border-radius:8px}.cw-et s{font-size:12px}.cw-et b{font-size:22px}.cw-et-p{font-size:14px}.cw-et-p.cw-sm{font-size:11px}}';
  document.head.appendChild(st);
  var BRINDE = /coqueteleira|camiseta|garrafa|squeeze|brinde/i;
  function num(t){ var m = String(t||'').replace(/\./g,'').match(/(\d+),(\d{2})/); return m ? +(m[1]+'.'+m[2]) : 0; }
  function r90(v){ v = Math.round(v*100)/100; var c = Math.round(v*100) % 100; return (c === 0 || c === 90) ? v : Math.floor(v - 0.9 + 1e-9) + 0.9; } function brl(v){ return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function pagina(u){ return fetch(u, {credentials:'same-origin'}).then(function(x){ return x.arrayBuffer(); }).then(function(b){ return new DOMParser().parseFromString(new TextDecoder('iso-8859-1').decode(b), 'text/html'); }); }
  function pixItem(li){
    var r = li.querySelector('input[type=radio][value*="-"]'), pid = r ? r.value.split('-')[1] : '';
    if (pid) return fetch('/web_api/products/' + pid, {credentials:'same-origin'}).then(function(x){ return x.json(); }).then(function(d){
      var P = d && d.Product; if (!P) return 0; var c = +P.price || 0, pr = +P.promotional_price || 0;
      return Math.round((pr > 0 && pr < c ? pr : c) * 0.94 * 100) / 100;
    });
    var a = li.querySelector('a[href]'); if (!a) return Promise.resolve(0);
    return pagina(a.getAttribute('href')).then(function(d){ var f = d.querySelector('#form_comprar .price-avista'); return f ? num(f.textContent) : 0; });
  }
  var mem = {};
  function soma(id, url, nome, docPronto){
    if (mem[id]) return mem[id];
    try { var c = JSON.parse(localStorage.getItem('cweco2:' + id) || 'null'); if (c && Date.now() - c.t < 6*36e5) return (mem[id] = Promise.resolve(c.v)); } catch(e){}
    return (mem[id] = (docPronto ? Promise.resolve(docPronto) : pagina(url)).then(function(d){
      var lis = [].slice.call(d.querySelectorAll('li.tray-kit-item')).filter(function(li){ return !BRINDE.test(li.textContent.replace(/sabor[\s\S]*/i,'')); });
      if (!lis.length) return null;
      return Promise.all(lis.map(pixItem)).then(function(v){
        if (v.some(function(x){ return !x; })) return null;
        var s = v.reduce(function(a,b){ return a+b; }, 0);
        var q = String(nome||'').match(/^\s*(?:kit\s+)?(\d+)\s/i); if (lis.length === 1 && q) s = s * +q[1];
        s = Math.round(s * 100) / 100;
        try { localStorage.setItem('cweco2:' + id, JSON.stringify({v:s, t:Date.now()})); } catch(e){}
        return s;
      });
    }).catch(function(){ return null; }));
  }
  function pilula(wrap, eco){
    var e = wrap.querySelector('.cw-eco'); if (!e) { e = document.createElement('span'); e.className = 'cw-eco'; wrap.appendChild(e); }
    e.textContent = 'Economize ' + brl(r90(eco));
  }
  function caixa(b){ return b.parentElement || b; }
  function avulso(b){
    var z = caixa(b), de = z.querySelector('.new-old-price span'), pix = num((b.querySelector('.price-avista')||{}).textContent);
    var v = de ? (+de.getAttribute('data-cwde') || num(de.textContent)) : 0; if (!v || !pix || v <= pix) return false;
    /* 05/12: Pix com Pix. O "de" riscado vira o preço cheio no Pix (cheio x 0,94) e o Economize compara Pix com Pix */
    if (!de.getAttribute('data-cwde')) de.setAttribute('data-cwde', v);
    var idp = b.getAttribute('data-product-id') || ''; if (!idp) (window.dataLayer || []).forEach(function(d){ if (!idp && d && d.idProduct) idp = String(d.idProduct); });
    var vp = window.cwDe(idp, '', Math.round(v * 0.94 * 10) / 10), w = z.querySelector('.old-price-wrap');
    if (vp - pix <= 0.5) { if (w) w.style.display = 'none'; return true; }
    de.textContent = brl(vp);
    if (w) pilula(w, Math.round((vp - pix) * 100) / 100);
    return true;
  }
  function kit(b, id, url, nome, doc){
    soma(id, url, nome, doc).then(function(s){
      var pix = num((b.querySelector('.price-avista')||{}).textContent);
      if (!s || !pix || s - pix <= 0.5) return;
      var z = caixa(b), w = z.querySelector('.old-price-wrap');
      if (!w) { w = document.createElement('div'); w.className = 'old-price-wrap'; z.insertBefore(w, b); }
      var o = w.querySelector('.new-old-price');
      if (!o) { o = document.createElement('div'); o.className = 'new-old-price'; o.innerHTML = '<span></span>'; w.insertBefore(o, w.firstChild); }
      o.querySelector('span').textContent = brl(s);
      pilula(w, Math.round((s - pix) * 100) / 100);
      etiqueta(b, s, pix, doc === document);
    });
  }
  /* Etiqueta por cima da foto do kit (02/12/2026): pagina do kit = Pix + riscado (a % ja aparece na tag cw-kit-de), vitrine = so a %. A arte do kit e limpa. */
  function posEt(sl, e){
    var i = sl.querySelector('img'); if (!i || !i.naturalWidth || !i.clientWidth) return;
    var W = i.clientWidth, H = i.clientHeight, cs = getComputedStyle(i), nw = i.naturalWidth, nh = i.naturalHeight, k = W / nw;
    if (cs.objectFit === 'contain' || cs.objectFit === 'scale-down') k = Math.min(W / nw, H / nh); else if (cs.objectFit === 'cover') k = Math.max(W / nw, H / nh); else if (cs.objectFit === 'fill') k = 0;
    var dw = k ? nw * k : W, dh = k ? nh * k : H, op = (cs.objectPosition || '50% 50%').split(' ');
    var px = parseFloat(op[0]) / 100, py = parseFloat(op[1] || op[0]) / 100; if (isNaN(px)) px = .5; if (isNaN(py)) py = .5;
    var ri = i.getBoundingClientRect(), rs = sl.getBoundingClientRect();
    var x = ri.left - rs.left + (W - dw) * px, y = ri.top - rs.top + (H - dh) * py;
    e.style.left = Math.round(x + dw * 0.03) + 'px'; e.style.bottom = 'auto';
    e.style.top = Math.round(y + dh * 0.97 - e.offsetHeight) + 'px';
  }
  /* itens do kit (sem brinde) e texto "No kit: ..." com o valor de cada um no Pix, somando o Pix do kit */
  function itensKit(d){
    return [].slice.call(d.querySelectorAll('li.tray-kit-item')).map(function(li){
      var a = li.querySelector('.tray-kit-name a') || li.querySelector('.tray-kit-name');
      return { n: (a ? a.textContent : '').replace(/\s+/g, ' ').trim(), h: a && a.getAttribute ? (a.getAttribute('href') || '') : '', p: +(li.getAttribute('data-price') || 0) };
    }).filter(function(x){ return x.p > 0 && !BRINDE.test(x.n); });
  }
  function textoKit(its, pix, nomeKit){
    if (!its || !its.length || !pix) return '';
    var limpa = function(t){ return t.replace(/^\s*kit\s+/i, '').replace(/^\s*\d+\s+/, '').replace(/\b\d+([,.]\d+)?\s?(kg|g|ml)\b/gi, '').replace(/\s+/g, ' ').trim(); };
    var nz = function(t){ return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function(w){ return w.length > 1; }); };
    var partes = String(nomeKit || '').split(' + ').map(limpa).filter(Boolean);
    var base = function(t){ t = t.split(' (')[0].split(' - ')[0].replace(/^100%\s+/i, '').replace(/\b(Refil|Pote|Novos Sabores|Hipercal[oó]rico)\b/gi, '').replace(/\s+/g, ' ').trim(); return t.split(' ').slice(0, 3).join(' '); };
    var rot = its.map(function(x){ return base(x.n); });
    if (partes.length === its.length) {
      var usado = {}, pares = [];
      its.forEach(function(x, i){ var wi = nz(x.n); partes.forEach(function(pt, j){ pares.push({i:i, j:j, sc: nz(pt).filter(function(w){ return wi.indexOf(w) >= 0; }).length}); }); });
      pares.sort(function(a, b){ return b.sc - a.sc; });
      var feito = {}; pares.forEach(function(q){ if (q.sc > 0 && !feito[q.i] && !usado[q.j]) { feito[q.i] = 1; usado[q.j] = 1; rot[q.i] = partes[q.j].split(' ').slice(0, 4).join(' '); } });
    }
    var vs = its.map(function(x){ return Math.round(x.p * 0.94 * 100) / 100; }), so = vs.reduce(function(a, c){ return a + c; }, 0);
    if (its.length === 1) { var q = Math.round(pix / vs[0]); return q > 1 && Math.abs(pix / q - vs[0]) < 0.06 ? 'No kit: ' + brl(Math.round(pix / q * 100) / 100) + ' cada no Pix' : ''; }
    var mn = Math.min.apply(null, its.map(function(x){ return x.p; })), mxp = Math.max.apply(null, its.map(function(x){ return x.p; }));
    if (mxp - mn <= 0.1) { var ig = Math.round(pix / its.length * 100) / 100; vs = vs.map(function(){ return ig; }); so = pix; }
    var dif = Math.round((pix - so) * 100) / 100;
    if (Math.abs(dif) <= 0.05) { var mx = vs.indexOf(Math.max.apply(null, vs)); vs[mx] = Math.round((vs[mx] + dif) * 100) / 100; }
    var chave = function(x){ return nz(x.n.split(' (')[0]).join(' '); };
    var iguais = its.every(function(x){ return chave(x) === chave(its[0]); });
    return iguais ? 'No kit: ' + brl(Math.round(pix / its.length * 100) / 100) + ' cada no Pix' : 'No kit: ' + its.map(function(x, k){ return rot[k] + ' ' + brl(vs[k]); }).join(' · ') + ' no Pix';
  }
  var memI = {};
  function itensCard(id, url){
    if (memI[id]) return memI[id];
    try { var c = JSON.parse(localStorage.getItem('cwnk:' + id) || 'null'); if (c && Date.now() - c.t < 6*36e5) return (memI[id] = Promise.resolve(c.v)); } catch(e){}
    return (memI[id] = pagina(url).then(function(d){ var v = itensKit(d); try { localStorage.setItem('cwnk:' + id, JSON.stringify({v:v, t:Date.now()})); } catch(e){} return v; }).catch(function(){ return []; }));
  }
  /* Valor de cada produto escrito embaixo dele na foto do kit (estilo 1, Juliano 02/12).
     kits-pos.json: {id:{img:carimbo da foto 1, p:[[x do centro do produto 0-1, indice do item no plano],...]}} gerado junto com a arte.
     So escreve se a foto no ar for a mesma (carimbo no nome) e a soma da planilha fechar com o Pix. */
  var posP = null;
  function posKits(){
    if (posP) return posP;
    return (posP = fetch('https://cwtrends.github.io/promos-de-sabado/site/kits-pos.json?v=' + Math.floor(Date.now() / 6e5)).then(function(x){ return x.json(); }).catch(function(){ return {}; }));
  }
  function rotulos(e, pix, ps){
    if (!e || e.t !== 'kit' || !e.i || !e.i.length || !pix || !ps || !ps.p || !ps.p.length) return null;
    if (e.i.some(function(x){ return x.v == null; })) return null;
    var soma = e.i.reduce(function(a, x){ return a + x.q * x.v; }, 0); if (Math.abs(soma - pix) > 0.05) return null;
    var vs = ps.p.map(function(a){ return e.i[a[1]] ? e.i[a[1]].v : null; }); if (vs.some(function(v){ return v == null; })) return null;
    var pg = [], R = [];
    ps.p.forEach(function(a, k){ if (vs[k] > 0) pg.push({x:a[0], v:vs[k]}); else R.push({x:a[0], t:'Brinde'}); });
    if (pg.length > 1 && pg.every(function(o){ return Math.abs(o.v - pg[0].v) < 0.005; }))
      R.unshift({x: pg.reduce(function(a, o){ return a + o.x; }, 0) / pg.length, t: brl(pg[0].v) + ' cada'});
    else pg.forEach(function(o){ R.push({x:o.x, t:brl(o.v)}); });
    return R;
  }
  function poeRotulos(box, img, R){
    if (!box || !img || box.querySelector('.cw-pr')) return;
    var lay = document.createElement('div'); lay.className = 'cw-pr';
    R.forEach(function(r){ var s = document.createElement('span'); s.textContent = r.t; s.style.left = (r.x * 100).toFixed(1) + '%'; lay.appendChild(s); });
    box.classList.add('cw-et-box'); box.appendChild(lay);
    var fz = function(){
      if (!img.naturalWidth || !img.clientWidth) return;
      var W = img.clientWidth, H = img.clientHeight, k = Math.min(W / img.naturalWidth, H / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
      var ri = img.getBoundingClientRect(), rb = box.getBoundingClientRect();
      lay.style.left = (ri.left - rb.left + (W - dw) / 2) + 'px'; lay.style.top = (ri.top - rb.top + (H - dh) / 2) + 'px';
      lay.style.width = dw + 'px'; lay.style.height = dh + 'px'; lay.style.fontSize = (dw * 0.046).toFixed(1) + 'px';
    };
    fz(); img.addEventListener('load', fz); window.addEventListener('resize', fz); setTimeout(fz, 800); setTimeout(fz, 2500);
    if (window.ResizeObserver) try { new ResizeObserver(fz).observe(img); } catch(e){}
  }
  function fotoBate(img, ps){ var u = img && ((img.getAttribute('src') || '') + ' ' + (img.getAttribute('data-src') || '')); return !!(u && ps && ps.img && u.indexOf('_1_' + ps.img + '_') >= 0); }
  /* Plano dos kits (planilha "Kits · valor de cada produto no kit (foto)", 02/12): tipo KIT ou COMPRE & GANHE e o valor de cada produto no kit.
     Compre & Ganhe: nada escrito na foto (so o circulo do brinde). KIT: % na vitrine + linha com o valor de cada produto, so se a soma fechar com o Pix do kit. */
  var PLAN_ID = '1V6dpCxts5dnz0Q4LLZyvFIe3UbedSn64RInKDMKQIJk', planoP = null;
  function nnum(v){ v = String(v == null ? '' : v).trim(); if (!v) return null; if (v.indexOf(',') >= 0) v = v.replace(/\./g, '').replace(',', '.'); var x = parseFloat(v); return isNaN(x) ? null : x; }
  function csvLinhas(t){ var L = [], r = [], c = '', q = false; for (var i = 0; i < t.length; i++) { var ch = t[i]; if (q) { if (ch === '"') { if (t[i+1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === ',') { r.push(c); c = ''; } else if (ch === '\n') { r.push(c); L.push(r); r = []; c = ''; } else if (ch !== '\r') c += ch; } if (c || r.length) { r.push(c); L.push(r); } return L; }
  function planoDeCsv(t){ var P = {}, cur = null; csvLinhas(t).slice(1).forEach(function(r){ var id = String(r[0] || '').trim(); if (/^\d+$/.test(id)) { cur = P[id] = { t: 'kit', i: [] }; } var nm = String(r[3] || '').trim(); if (cur && nm) cur.i.push({ n: nm, q: parseInt(r[4], 10) || 1, v: nnum(r[6]) }); }); return P; }
  function plano(){
    if (planoP) return planoP;
    try { var c = JSON.parse(localStorage.getItem('cwplano3') || 'null'); if (c && Date.now() - c.t < 6e5) return (planoP = Promise.resolve(c.v)); } catch(e){}
    var salva = function(P){ try { localStorage.setItem('cwplano3', JSON.stringify({v:P, t:Date.now()})); } catch(e){} return P; };
    /* 06/12: fonte principal = kits-nokit.json (gerado da Mesa, valor de cada item que o Juliano decide); a planilha antiga fica só de reserva */
    return (planoP = fetch('https://cwtrends.github.io/promos-de-sabado/site/kits-nokit.json?v=' + Math.floor(Date.now() / 6e5)).then(function(x){ if (!x.ok) throw 0; return x.json(); }).then(salva)
      .catch(function(){ return fetch('https://docs.google.com/spreadsheets/d/' + PLAN_ID + '/gviz/tq?tqx=out:csv&gid=0').then(function(x){ if (!x.ok) throw 0; return x.text(); }).then(function(t){ if (/<html/i.test(t)) throw 0; return salva(planoDeCsv(t)); }); })
      .catch(function(){ return {}; }));
  }
  function etiqueta(b, s, pix, pag){
    var pc = Math.round((1 - pix / s) * 100);
    if (pag) {
      var sl = document.querySelector('.product-gallery .product-images .image.swiper-slide:not(.swiper-slide-duplicate)');
      var pidEl = document.querySelector('[data-product-kit-id][data-product-id]'), kid = pidEl ? pidEl.getAttribute('data-product-id') : '';
      Promise.all([plano(), posKits()]).then(function(r){
        var e = r[0][kid], ps = r[1][kid]; if (e && e.t === 'cg') { document.documentElement.classList.add('cw-cg'); return; }
        var R = rotulos(e, pix, ps); if (!R) return;
        /* todas as copias da foto 1 no carrossel (o loop do swiper duplica) */
        [].forEach.call(document.querySelectorAll('.product-gallery .product-images .image.swiper-slide'), function(x){ var i = x.querySelector('img'); if (fotoBate(i, ps)) poeRotulos(x, i, R); });
      });
      /* a descricao do kit tinha a arte antiga (com preco) embutida: troca pela foto principal atual */
      var mi = sl && sl.querySelector('img'), mu = mi && (mi.getAttribute('data-src') || mi.src);
      if (mu) [].forEach.call(document.querySelectorAll('#descricao img'), function(x){ var u = x.getAttribute('src') || ''; if (/img_prod\/920697\/.*_1_\d{14}_/.test(u) && u !== mu) x.setAttribute('src', mu); });
    } else {
      var cd = b.closest('div.product[data-ga4-id]'), im = cd && cd.querySelector('.image');
      if (!im || im.querySelector('.cw-et-p')) return;
      var id = cd.getAttribute('data-ga4-id');
      Promise.all([plano(), posKits()]).then(function(r){
        var e = r[0][id], ps = r[1][id]; if (!e || e.t !== 'kit' || im.querySelector('.cw-et-p')) return;
        im.classList.add('cw-et-box');
        if (pc >= 1) { var q = document.createElement('div'); q.className = 'cw-et-p cw-sm'; q.textContent = '-' + pc + '%'; im.appendChild(q); }
        var i = im.querySelector('img'), R = rotulos(e, pix, ps); if (R && fotoBate(i, ps)) poeRotulos(im, i, R);
      });
    }
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if (!e.isIntersecting) return; io.unobserve(e.target); var f = e.target._cwk; if (f) f(); });
  }, {rootMargin:'300px'}) : null;
  /* 28/12: na página do produto avulso a Tray põe o "de" solto em cima do preço (e refaz quando troca o sabor). Riscado = preço já cobrado, com o Economize do lado */
  function pgDe(){
    var f = document.querySelector('#form_comprar:not(.is-kit)'), a = f && f.querySelector('.new-old-price'), sp = a && a.querySelector('span:not(.cw-eco)'); if (!sp || a.closest('.old-price-wrap') || document.querySelector('li.tray-kit-item')) return;
    var id = ''; (window.dataLayer || []).forEach(function(d){ if (!id && d && d.idProduct) id = String(d.idProduct); }); var pix = num((f.querySelector('.price-avista') || {}).textContent); if (!id || !pix) return;
    if (!sp.getAttribute('data-cwde')) sp.setAttribute('data-cwde', num(sp.textContent));
    var vp = window.cwDe(id, '', Math.round(+sp.getAttribute('data-cwde') * 9.4) / 10), ok = vp - pix > 0.5, e = a.querySelector('.cw-eco'), t = ok ? 'Economize ' + brl(r90(vp - pix)) : '';
    a.classList.toggle('cw-semde', !ok); if (!ok) return; if (sp.textContent !== brl(vp)) sp.textContent = brl(vp);
    if (!e) { e = document.createElement('span'); e.className = 'cw-eco'; a.appendChild(e); } if (e.textContent !== t) e.textContent = t;
  }
  function run(){
    pgDe();
    [].forEach.call(document.querySelectorAll('.rebuilded-price:not([data-cwe])'), function(b){
      if (!b.querySelector('.price-avista')) return;
      b.setAttribute('data-cwe', '1');
      var ehKit = document.querySelector('li.tray-kit-item') && document.querySelector('#form_comprar') && document.querySelector('#form_comprar').contains(b);
      var cd = b.closest('div.product[data-ga4-id]');
      if (cd && cd.querySelector('a.product-button[href*="/kits-e-combos/"]')) ehKit = true;
      if (!ehKit && avulso(b)) return;
      var form = b.closest('#form_comprar') || (document.querySelector('#form_comprar') && document.querySelector('#form_comprar').contains(b) ? b : null);
      if (form && document.querySelector('li.tray-kit-item')) {
        var h1 = document.querySelector('h1');
        kit(b, 'p' + location.pathname, location.href, h1 ? h1.textContent : '', document);
        return;
      }
      var card = b.closest('div.product[data-ga4-id]'); if (!card) return;
      var a = card.querySelector('a.product-button[href*="/kits-e-combos/"]'); if (!a) return;
      var id = card.getAttribute('data-ga4-id'), url = a.getAttribute('href');
      var im = card.querySelector('img[alt]'), nome = (card.querySelector('.product-name') || {}).textContent || (im ? im.getAttribute('alt') : '');
      var f = function(){ kit(b, id, url, nome); };
      if (io) { card._cwk = f; io.observe(card); } else f();
    });
    [].forEach.call(document.querySelectorAll('.cwod-c:not(.cwkit):not([data-cwav])'), function(c){
      var s = c.querySelector('.cwod-l s'), pix = num((c.querySelector('.cwod-px')||{}).textContent);
      if (!c.querySelector('.cwod-n')) return;
      if (/KIT/.test((c.querySelector('.cwod-tag')||{}).textContent || '')) { c.setAttribute('data-cwav', '1'); return; }
      c.setAttribute('data-cwav', '1');
      if (!s || !pix) return;
      if (s.getAttribute('data-cwpx')) return;
      var v = window.cwDe('', (c.querySelector('a[href]') || {}).href, Math.round(num(s.textContent) * 0.94 * 10) / 10); s.setAttribute('data-cwpx', v); if (v - pix <= 0.5) { s.style.display = 'none'; return; }
      s.textContent = brl(v); /* 05/12: Pix com Pix */
      var a = c.querySelector('.cwod-im'); if (!a || a.querySelector('.cwod-eco')) return;
      var e = document.createElement('span'); e.className = 'cwod-eco'; e.textContent = brl(r90(v - pix)) + ' a menos';
      a.appendChild(e); c.classList.add('cweco', 'cwav');
    });
  }
  /* 27/12: não espera mais a página ficar parada (qualquer coisa piscando impedia de rodar); roda no máximo a cada 0,15 s */
  var t = 0; new MutationObserver(function(){ if (!t) t = setTimeout(function(){ t = 0; run(); }, 150); }).observe(document.documentElement, {childList:true, subtree:true});
  run();
})();

/* Faixa "Ofertas de hoje" e vitrines · fotos sem sobra de branco, Leve 3 em leque montado, brinde com 2 ou 3 unidades · 29/11/2026 noite */
(function(){
  if (window.cwMontaOn) return; window.cwMontaOn = 1;
  var mem = {};
  function carrega(u){
    return new Promise(function(ok){ var i = new Image(); i.crossOrigin = 'anonymous'; i.onload = function(){ ok(i); }; i.onerror = function(){ ok(null); }; i.src = u; });
  }
  // recorta o branco em volta; devolve um canvas só com o produto
  function recorte(u){
    if (mem[u]) return mem[u];
    return (mem[u] = carrega(u).then(function(i){
      if (!i) return null;
      var k = Math.min(1, 700 / Math.max(i.naturalWidth, i.naturalHeight)), w = Math.round(i.naturalWidth * k), h = Math.round(i.naturalHeight * k);
      var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(i, 0, 0, w, h);
      var d; try { d = g.getImageData(0, 0, w, h).data; } catch(e){ return null; }
      var x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (var y = 0; y < h; y += 2) for (var x = 0; x < w; x += 2) { var p = (y * w + x) * 4; if (d[p] < 238 || d[p+1] < 238 || d[p+2] < 238) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
      if (x1 < 0) return c;
      var pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.03); x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
      var o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
      return o;
    }).catch(function(){ return null; }));
  }
  function url(c){ try { return c.toDataURL('image/jpeg', 0.88); } catch(e){ return ''; } }
  window.cwTrim = function(u){ return recorte(u).then(function(c){ return c ? url(c) : ''; }); };
  // várias fotos num quadro: leque (potes) ou pilha (barras deitadas)
  function monta(cs, larg, alt, modo){
    var o = document.createElement('canvas'); o.width = larg; o.height = alt; var g = o.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, larg, alt);
    var n = cs.length;
    if (modo === 'pilha') {
      var hh = alt / (1 + (n - 1) * 0.55);
      cs.forEach(function(c, k){ var s = Math.min(larg * 0.86 / c.width, hh / c.height), w = c.width * s, h = c.height * s;
        var x = (larg - w) / 2 + (k - (n - 1) / 2) * larg * 0.06, y = k * hh * 0.55 + (hh - h) / 2; g.drawImage(c, x, y, w, h); });
      return o;
    }
    var pos = n === 3 ? [[0.27, 0.88, -6], [0.73, 0.88, 6], [0.5, 1, 0]] : n === 2 ? [[0.36, 0.95, -4], [0.64, 0.95, 4]] : [[0.5, 1, 0]];
    var ordem = n === 3 ? [cs[1], cs[2], cs[0]] : cs;
    ordem.forEach(function(c, k){
      var q = pos[k], hMax = alt * 0.96 * q[1], wMax = larg * (n === 3 ? 0.46 : n === 2 ? 0.56 : 0.96) * q[1];
      var s = Math.min(wMax / c.width, hMax / c.height), w = c.width * s, h = c.height * s;
      g.save(); g.translate(larg * q[0], alt - (alt - hMax) / 2 - h / 2 - alt * 0.02); g.rotate(q[2] * Math.PI / 180);
      g.shadowColor = 'rgba(0,0,0,.12)'; g.shadowBlur = 8; g.drawImage(c, -w / 2, -h / 2, w, h); g.restore();
    });
    return o;
  }
  // ---------- Leve 3: 3 sabores em leque ----------
  var sab = {};
  function sabores(href){
    if (sab[href]) return sab[href];
    try { var c = JSON.parse(localStorage.getItem('cw3t:' + href) || 'null'); if (c && Date.now() - c.t < 6*36e5) return (sab[href] = Promise.resolve(c.v)); } catch(e){}
    return (sab[href] = fetch(href, {credentials:'same-origin'}).then(function(r){ return r.text(); }).then(function(h){
      var m = h.match(/id_produto=(\d+)/); if (!m) return [];
      return fetch('/web_api/products/variants?product_id=' + m[1] + '&limit=50', {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(d){
        var vis = {}, out = [];
        (d.Variants || []).forEach(function(x){
          var v = x.Variant || {}; if (String(v.available) !== '1') return; if (v.stock !== undefined && !(+v.stock > 0)) return;
          var im = (v.VariantImage || [])[0]; if (!im || !im.https) return;
          var k = String(im.https).split('?')[0]; if (vis[k]) return; vis[k] = 1; out.push(im.https);
        });
        try { localStorage.setItem('cw3t:' + href, JSON.stringify({v:out, t:Date.now()})); } catch(e){}
        return out;
      });
    }).catch(function(){ return []; }));
  }
  // 06/12: montagem guardada por produto; o cartão nasce escondido e já recebe a montagem pronta (sem a troca de foto de meio segundo)
  var m3 = {};
  (function(){ var s = document.createElement('style'); s.textContent = '.cwod-c[data-cw3m] img.cwod-f:not([data-cw2]):not([data-cw3x]){opacity:0!important}'; document.head.appendChild(s); })();
  function leve3(c){
    if (c.getAttribute('data-cw3m')) return; c.setAttribute('data-cw3m', '1');
    var a = c.querySelector('.cwod-im'), im = c.querySelector('img.cwod-f'); if (!a || !im) return;
    var href = a.getAttribute('href');
    if (m3[href]) { im.src = m3[href]; im.setAttribute('data-cw2', '1'); return; }
    var solta = setTimeout(function(){ im.setAttribute('data-cw3x', '1'); }, 1500);
    sabores(href).then(function(us){
      if (!us.length) { clearTimeout(solta); im.setAttribute('data-cw3x', '1'); return; }
      var tres = [us[0], us[1 % us.length], us[2 % us.length]];
      return Promise.all(tres.map(recorte)).then(function(cs){
        clearTimeout(solta);
        if (cs.some(function(x){ return !x; })) { im.setAttribute('data-cw3x', '1'); return; }
        var d = url(monta(cs, 640, 470, 'leque')); if (!d) { im.setAttribute('data-cw3x', '1'); return; }
        m3[href] = d; im.src = d; im.setAttribute('data-cw2', '1');
      });
    });
  }
  // ---------- brinde com 2 ou mais unidades (faixa e vitrines) ----------
  function brindes(img, n){
    if (!img || img.getAttribute('data-cwbn')) return; var u = img.currentSrc || img.src; if (!u || /^data:/.test(u)) return;
    img.setAttribute('data-cwbn', '1');
    recorte(u).then(function(c){
      if (!c) return; var k = Math.min(n, 3), cs = []; for (var i = 0; i < k; i++) cs.push(c);
      var d = url(monta(cs, 300, 300, c.width > c.height * 1.3 ? 'pilha' : 'leque')); if (d) img.src = d;
    });
  }
  var st = document.createElement('style');
  st.textContent = '.cwod-c img.cwod-f{height:112px!important;max-height:none!important;aspect-ratio:auto!important;margin:4px 0 2px!important;transform:none!important;object-fit:contain!important}'
   + '.cwod-c .cwod-im{padding-bottom:20px}.cwod-c .cwod-eco{bottom:1px}'
   + '.cwod-g{align-items:stretch!important}.cwod-g>.cwod-c{align-self:stretch!important;margin-top:0!important;margin-bottom:0!important;height:auto!important}.cwod-c .cwod-b{margin-top:auto!important}'
   + '@media(max-width:900px){.cwod-c img.cwod-f{height:104px!important}'
   + '.cwod-c .cwod-n{-webkit-line-clamp:3!important;line-clamp:3!important;max-height:none!important;height:auto!important;min-height:0!important}'
   + '.cwod-c .cwod-px{white-space:normal!important;line-height:1.1}.cwod-c .cwod-px small{display:block;font-size:10px;margin-top:1px}'
   + '.cwod-c .cwod-b{margin-top:auto!important}}';
  document.head.appendChild(st);
  function run(){
    [].forEach.call(document.querySelectorAll('.cwod-c'), function(c){
      var tag = (c.querySelector('.cwod-tag') || {}).textContent || '';
      if (/LEVE\s*3/i.test(tag)) {
        var b = c.querySelector('.cwod-l b'); if (b && /Economiza\s/.test(b.textContent)) { var m = b.textContent.replace(/\./g,'').match(/(\d+),(\d{2})/); if (m) { var v = +(m[1]+'.'+m[2]); var cc = Math.round(v*100) % 100; if (cc !== 0 && cc !== 90) v = Math.floor(v - 0.9 + 1e-9) + 0.9; b.textContent = 'Economize R$ ' + v.toFixed(2).replace('.', ','); } }
        leve3(c); return;
      }
      var l = c.querySelector('.cwod-l'), n = l && l.textContent.match(/^\s*(?:\+|Ganhe)\s*(\d+)\s/);
      if (n && +n[1] > 1) brindes(c.querySelector('.cwod-br img'), +n[1]);
    });
    [].forEach.call(document.querySelectorAll('.cw-br'), function(b){
      var m = ((b.querySelector('small') || {}).textContent || '').match(/(\d+)\s*x/i);
      if (m && +m[1] > 1) brindes(b.querySelector('img'), +m[1]);
    });
  }
  /* 27/12: não espera mais a página ficar parada (qualquer coisa piscando impedia de rodar); roda no máximo a cada 0,15 s */
  var t = 0; new MutationObserver(function(){ if (!t) t = setTimeout(function(){ t = 0; run(); }, 150); }).observe(document.documentElement, {childList:true, subtree:true});
  run();
})();

/* Faixa do topo (brinde da pasta) e nota do Google com o mesmo número em todo o site · 05/12/2026 */
(function(){
  if (window.cwTxt0512) return; window.cwTxt0512 = 1;
  var TOPO = '3% do valor volta pra você em crédito pra próxima compra no site'; /* 06/12: ação da pasta encerrada */
  var AV = '3.248';
  var st6 = document.createElement('style'); st6.textContent = 'html body .cw-eco,html body .cwod-eco{background:#E8F5E9!important;color:#1B5E20!important;font-weight:700!important;border-radius:6px!important}'; (document.head || document.documentElement).appendChild(st6); /* 05/12 selo opção B por cima do verde da cwl6css */
  function topo(){ var a = document.querySelector('.top-header a'); if (a && /212,66|199,90|pasta de amendoim/i.test(a.textContent)) a.textContent = TOPO; }
  function nota(){
    [].forEach.call(document.querySelectorAll('p, span.sobre-a-loja, div.text'), function(e){
      if (e.children.length || e.getAttribute('data-cwav5')) return;
      var t = e.textContent, n = t
        .replace(/mais de 3\.000 avaliações 5 estrelas/i, 'nota 5,0 no Google com ' + AV + ' avaliações')
        .replace(/Mais de 3\.200 avaliações/, AV + ' avaliações')
        .replace(/com mais de 3\.200 avaliações/, 'com ' + AV + ' avaliações');
      if (n !== t) { e.textContent = n; e.setAttribute('data-cwav5', '1'); }
    });
  }
  var st7 = document.createElement('style'); st7.textContent = 'div.product .product-name.cw-nm2{display:block!important;-webkit-line-clamp:unset!important;max-height:none!important;overflow:visible!important;height:auto!important;margin-bottom:10px!important}.cw-nm2 .cw-nmt{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.cw-nm2 .cw-mk{display:block;font-size:12px;font-weight:500;color:#888;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cw-nm2 .cw-sep{display:none}'; (document.head || document.documentElement).appendChild(st7);
  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function marca(){ /* 05/12 opção 3: nome em cima, marca menor e cinza embaixo, com respiro antes do preço */
    [].forEach.call(document.querySelectorAll('div.product .product-name:not(.cw-nm2)'), function(e){
      if (e.children.length) return; var t = e.textContent.trim(), i = t.lastIndexOf(' - ');
      if (i < 3 || t.length - i > 40) return;
      e.innerHTML = '<span class="cw-nmt">' + esc(t.slice(0, i)) + '</span><span class="cw-mk"><span class="cw-sep"> - </span>' + esc(t.slice(i + 3)) + '</span>';
      e.classList.add('cw-nm2');
    });
  }
  function tudo(){ try { topo(); nota(); marca(); } catch(e){} }
  tudo(); cwCedo(tudo); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tudo);
  var t; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(tudo, 50); }).observe(document.documentElement, {childList:true, subtree:true, characterData:true});
})();

/* Compre & Ganhe de produto SEM sabor (a troca antiga só funciona com sabor) · 05/12/2026
   Ômega 3 Dux 180 (4438) → kit 6562 com SmartDose; Creatina Probiótica 300g (4472) → kit 6564 com Strap.
   Mesmas travas da troca antiga: com cupom não troca; kit sem estoque ou mais caro que o avulso, cai no avulso. */
(function(){
  if (window.cwTrocaNV) return; window.cwTrocaNV = 1;
  var NV = {'4472': '6564'}, passa = false;
  function sess(){ try { return cart.session(); } catch(e){ return ''; } }
  function cupom(){ try { var a = JSON.parse(localStorage.getItem('cwCupomOk') || 'null'); if (a && a.code && a.s === sess()) return true; var c = JSON.parse(localStorage.getItem('cwCupomLink') || 'null'); if (c && c.code && Date.now() - c.ts < 6048e5) return true; } catch(e){} return false; }
  function prod(id){ return fetch('/web_api/products/' + id, {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(j){ return j.Product; }); }
  function preco(p){ var c = parseFloat(p.promotional_price) || 0; return c > 0 ? c : (parseFloat(p.price) || 0); }
  function noCarrinho(kit){ return fetch('/web_api/carts/' + sess() + '?n=' + Date.now(), {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(a){ var n = 0; (Array.isArray(a) ? a : []).forEach(function(x){ x = x.Cart; if (x.product_id === kit) n += parseInt(x.quantity, 10) || 0; }); return n; }).catch(function(){ return -1; }); }
  function abre(){ var a = document.querySelectorAll('a.cart-toggle'); for (var i = 0; i < a.length; i++) if (a[i].offsetParent) { a[i].click(); break; } }
  document.addEventListener('click', function(ev){
    var bt = ev.target.closest && ev.target.closest('#button-buy'); if (!bt || passa) return;
    var f = document.getElementById('form_comprar'); if (!f) return;
    var m = String(f.getAttribute('action') || '').match(/IdProd=(\d+)/), id = m ? m[1] : '', kit = NV[id];
    if (!kit || f.querySelector('input[name=variacao]') || cupom()) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    var q = parseInt((f.querySelector('[name=quant]') || {}).value, 10) || 1;
    var normal = function(){ passa = true; bt.click(); setTimeout(function(){ passa = false; }, 500); };
    Promise.all([prod(kit), prod(id)]).then(function(r){
      var K = r[0], A = r[1];
      if (!K || String(K.available) !== '1' || (+K.stock || 0) < q || preco(K) > preco(A) + 0.01) return normal();
      var url = String(K.url && (K.url.https || K.url.http) || '').replace(/^https?:\/\/[^/]+/, '');
      return fetch(url, {credentials:'same-origin', cache:'no-cache'}).then(function(x){ return x.arrayBuffer(); }).then(function(b){
        var d = new DOMParser().parseFromString(new TextDecoder(document.characterSet || 'windows-1252').decode(b), 'text/html'), kf = d.getElementById('form_comprar');
        if (!kf || kf.querySelector('input[type=radio]')) return normal();
        var body = new URLSearchParams();
        [].forEach.call(kf.querySelectorAll('input'), function(i){ if (i.type === 'radio' || i.type === 'checkbox' || i.type === 'submit') return; body.append(i.name, i.name === 'quant' ? String(q) : i.value); });
        if (!body.has('quant')) body.append('quant', String(q));
        return noCarrinho(kit).then(function(antes){
          if (antes < 0) return normal();
          return fetch('/mvc/store/element/snippets/cart_preview/?loja=920697&callback=' + encodeURIComponent(kf.getAttribute('action')), {method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8','X-Requested-With':'XMLHttpRequest'}, body: body.toString()})
            .then(function(){ return noCarrinho(kit); }).then(function(depois){
              if (depois < antes + q) return normal();
              try { window.dataLayer = window.dataLayer || []; dataLayer.push({event:'cw_troca_kit', produto:id, kit:kit, qtd:q, origem:'sem-sabor'}); } catch(e){}
              abre();
            });
        });
      });
    }).catch(normal);
  }, true);

  /* 10/12/2026 · troca TAMBÉM no carrinho (pedido 61040 saiu sem o strap).
     O vigia do carrinho de cupom-janela.js só troca linha COM sabor (variant_id), então a creatina
     e o ômega sem sabor que entravam pela listagem, busca ou carrinho lateral ficavam avulsos.
     Aqui: achou 4438/4472 avulso no carrinho, põe o kit e tira o avulso. Mesmas travas. */
  var ocup = false, feito = {};
  function kitForm(K){
    var url = String(K.url && (K.url.https || K.url.http) || '').replace(/^https?:\/\/[^/]+/, '');
    return fetch(url, {credentials:'same-origin', cache:'no-cache'}).then(function(x){ return x.arrayBuffer(); }).then(function(b){
      var d = new DOMParser().parseFromString(new TextDecoder(document.characterSet || 'windows-1252').decode(b), 'text/html');
      var kf = d.getElementById('form_comprar'); return (kf && !kf.querySelector('input[type=radio]')) ? kf : null;
    });
  }
  function poeKit(kit, q){
    return prod(kit).then(function(K){
      if (!K || String(K.available) !== '1' || (+K.stock || 0) < q) return false;
      return kitForm(K).then(function(kf){
        if (!kf) return false;
        var body = new URLSearchParams();
        [].forEach.call(kf.querySelectorAll('input'), function(i){ if (i.type === 'radio' || i.type === 'checkbox' || i.type === 'submit') return; body.append(i.name, i.name === 'quant' ? String(q) : i.value); });
        if (!body.has('quant')) body.append('quant', String(q));
        return noCarrinho(kit).then(function(antes){
          if (antes < 0) return false;
          return fetch('/mvc/store/element/snippets/cart_preview/?loja=920697&callback=' + encodeURIComponent(kf.getAttribute('action')), {method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8','X-Requested-With':'XMLHttpRequest'}, body: body.toString()})
            .then(function(){ return noCarrinho(kit); }).then(function(depois){ return depois >= antes + q; });
        });
      });
    }).catch(function(){ return false; });
  }
  function tira(s, id){
    var r = function(){ return fetch('/web_api/carts/' + s + '/' + id + '/0', {method:'DELETE', credentials:'same-origin'}).then(function(x){ return x.ok; }).catch(function(){ return false; }); };
    return r().then(function(ok){ return ok || new Promise(function(t){ setTimeout(function(){ r().then(t); }, 900); }); });
  }
  function atualiza(){
    try { if (window.cart && cart.listProduct) cart.listProduct(); } catch(e){}
  }
  function vigia(){
    var s = sess(); if (ocup || !s || cupom()) return; ocup = true;
    fetch('/web_api/carts/' + s + '?n=' + Date.now(), {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(a){
      var fila = Promise.resolve(), mudou = false;
      (Array.isArray(a) ? a : []).forEach(function(x){
        x = x.Cart; var id = String(x.product_id), kit = NV[id], v = String(x.variant_id || '0'), q = parseInt(x.quantity, 10) || 1;
        if (!kit || (v !== '0' && v !== '') || feito[s + id]) return;
        feito[s + id] = 1;
        fila = fila.then(function(){
          return Promise.all([prod(kit), prod(id)]).then(function(r){
            if (!r[0] || preco(r[0]) > preco(r[1]) + 0.01) return false;
            return poeKit(kit, q);
          }).then(function(ok){
            if (!ok) return;
            return tira(s, id).then(function(t){
              mudou = true;
              try { window.dataLayer = window.dataLayer || []; dataLayer.push({event: t ? 'cw_troca_carrinho' : 'cw_troca_carrinho_erro', produto:id, kit:kit, qtd:q, origem:'sem-sabor'}); } catch(e){}
            });
          });
        });
      });
      return fila.then(function(){ if (mudou) atualiza(); });
    }).catch(function(){}).then(function(){ ocup = false; });
  }
  if (!/\/checkout/.test(location.pathname)) {
    setTimeout(vigia, 1500);
    document.addEventListener('click', function(e){ if (e.target.closest && e.target.closest('a.cart-toggle, #button-buy, .botao-comprar, [class*=buy], [class*=comprar]')) setTimeout(vigia, 1200); }, true);
    setInterval(function(){ if (document.visibilityState === 'visible') vigia(); }, 8000);
  }
})();

/* 06/12/2026 · tira o banner Estica Black do rotativo da home (pedido do Juliano). Provisório: o certo é apagar o slot 1 no tema. */
(function(){var n=0;function tira(){var w=document.querySelector('.banner-home .swiper-container, .banner-home .swiper');var sw=w&&w.swiper;
 if(!sw){if(++n<40)setTimeout(tira,150);return}
 var rm=[];[].forEach.call(sw.slides,function(s){if(!s.classList.contains('swiper-slide-duplicate')&&s.querySelector('img[src*="/settings/estica1_"],img[src*="/settings/bannerbrownie"]'))rm.push(+s.getAttribute('data-swiper-slide-index'))});
 if(!rm.length)return;rm.sort(function(a,b){return b-a}).forEach(function(i){sw.removeSlide(i)});sw.update();if(sw.slideToLoop)sw.slideToLoop(0,0)}
 if(location.pathname==='/'||location.pathname==='')tira()})();

/* 06/12: produtos que entraram em promo saíram das faixas 28/30 da Tray; esconde o bloco "Leve mais, pague menos" da tag do GTM pra eles. Tirar daqui quando a lista f da tag "CW desconto progressivo" for limpa no GTM. */
(function(){var FORA=['6204','5962','6284','4880'];var n=0;function id(){var i=document.querySelector('input[name="ProductComment[product_id]"]')||document.querySelector('[name="product_id"]')||document.querySelector('#product_id');return i&&i.value}
function tira(){var p=id();if(!p){if(++n<40)setTimeout(tira,150);return}/* 06/12 tarde: Leve 2/Leve 3 desligado na Tray, some de todos */
var st=document.createElement('style');st.textContent='#cw-progressivo{display:none!important}';document.head.appendChild(st);
var b=document.getElementById('cw-progressivo');if(b)b.remove();if(++n<60)setTimeout(tira,250)}tira()})();


/* 06/12/2026 · Faixa "Ofertas de hoje": sem Black Week (aba e vitrine da home) e com rodízio automático das abas, parando quando o cliente mexe. */
(function(){
  var p = location.pathname.replace(/\/$/, ''); if (p !== '' && p !== '/index.php') return;
  if (window.cwOdRodaOn) return; window.cwOdRodaOn = 1;
  var st = document.createElement('style'); st.textContent = '.cwod-tab.cw-fora{display:none!important}'; document.head.appendChild(st);
  var mexeu = 0, n = 0;
  function abas(){ return [].slice.call(document.querySelectorAll('.cwod-tabs .cwod-tab')); }
  function limpa(){
    abas().forEach(function(b){ if (/black\s*week|black\s*friday/i.test(b.textContent)) { b.classList.add('cw-fora'); if (b.classList.contains('on')) { var o = abas().filter(function(x){ return !/black/i.test(x.textContent); })[0]; if (o) o.click(); } } });
    [].forEach.call(document.querySelectorAll('h2'), function(h){
      if (!/^\s*black\s*(week|friday)\s*$/i.test(h.textContent)) return;
      var s = h; for (var i = 0; i < 6 && s && s.parentElement && !/showcase|vitrine|section|container/i.test(s.className); i++) s = s.parentElement;
      if (s && s !== document.body) s.style.display = 'none';
    });
  }
  /* 06/12: cada volta da aba mostra outros produtos (avança uma tela de cards a cada visita) */
  var visitas = {};
  function gira(nome){
    var cs = [].filter.call(document.querySelectorAll('.cwod-c:not(.cwod-v)'), function(c){ return c.offsetParent; }); if (cs.length < 2) return;
    var box = cs[0].parentElement, n = cs.length, vis = Math.max(1, Math.floor(box.clientWidth / Math.max(1, cs[0].offsetWidth)));
    if (n <= vis) return;
    visitas[nome] = (visitas[nome] || 0) + 1;
    var off = ((visitas[nome] - 1) * vis) % n; if (!off) return;
    for (var k = 0; k < off; k++) box.appendChild(cs[k]);
    [].forEach.call(box.querySelectorAll('.cwod-v'), function(v){ box.appendChild(v); });
    box.scrollLeft = 0;
  }
  function liga(){
    var f = document.querySelector('.cwod-in'); if (!f) { if (++n < 60) return setTimeout(liga, 250); return; }
    limpa(); setTimeout(limpa, 1500);
    ['touchstart','mousedown','wheel','keydown'].forEach(function(ev){ f.addEventListener(ev, function(e){ if (e.isTrusted) mexeu = Date.now(); }, {passive:true}); });
    f.addEventListener('mouseenter', function(){ mexeu = Date.now(); });
    setInterval(function(){
      if (document.hidden || Date.now() - mexeu < 20000) return;
      var r = f.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      var a = abas().filter(function(b){ return !b.classList.contains('cw-fora') && b.offsetParent; }); if (a.length < 2) return;
      var i = a.findIndex(function(b){ return b.classList.contains('on'); });
      var prox = a[(i + 1) % a.length]; prox.click(); limpa();
      setTimeout(function(){ gira(prox.textContent.trim()); }, 30);
    }, 7000);
  }
  liga();
})();


/* 06/12/2026 · Ação da pasta de amendoim encerrada (pedido do Juliano): some o aviso do brinde no carrinho e no checkout. */
(function(){ var s = document.createElement('style'); s.textContent = '.cw-acao{display:none!important}'; (document.head || document.documentElement).appendChild(s); })();


/* 06/12/2026 tarde · Aba "Leve 3, pague menos" vira "Validade curta" (categoria 466). Cards montados pela API pública, no mesmo visual da faixa. */
(function(){
  var p = location.pathname.replace(/\/$/, ''); if (p !== '' && p !== '/index.php') return;
  if (window.cwVcOn) return; window.cwVcOn = 1;
  function brl(v){ return 'R$ ' + v.toFixed(2).replace('.', ','); }
  function r10(v){ return Math.round(v*10)/10; }
  function esc(t){ var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
  var dados = null;
  var VAL = {};
  function carrega(){
    if (dados) return dados;
    var pv = fetch('https://cwtrends.github.io/promos-de-sabado/site/validades.json?v=' + Math.floor(Date.now() / 6e5)).then(function(r){ return r.json(); }).then(function(d){ VAL = d.p || {}; }).catch(function(){});
    return (dados = fetch('/web_api/products?category_id=466&available=1&limit=50').then(function(r){ return r.json(); }).then(function(d){
      var ps = (d.Products || []).map(function(x){ return x.Product; }).filter(function(q){ return String(q.available) !== '0' && (q.stock == null || +q.stock > 0); });
      return Promise.all(ps.map(function(q){
        var base = {id:q.id, nome:q.name, url:(q.url||{}).https || '#', img:((q.ProductImage||[])[0]||{}).https || '', cheio:+q.price, promo:+q.promotional_price};
        /* 10/12 noite: sem lista fixa. Lê todos os sabores do produto e usa o que estiver disponível e em promoção válida */
        return fetch('/web_api/products/variants?product_id=' + q.id + '&limit=50').then(function(r){ return r.json(); }).then(function(d){ return (d.Variants || []).map(function(x){ return x.Variant; }); }).catch(function(){ return []; }).then(function(l){
          if (!l.length) return base;
          var hoje = new Date().toISOString().slice(0,10); var v = l.filter(function(x){ return x && String(x.available) !== '0' && (x.stock == null || +x.stock > 0) && +x.promotional_price > 0 && (!x.end_promotion || x.end_promotion === '0000-00-00' || x.end_promotion >= hoje); })[0]; if (!v) return base; /* 10/12: a API pública não manda o estoque do sabor; sabor zerado vem com available 0 */
          var sab = ((v.Sku||[])[0]||{}).value || '';
          base.nome = q.name.replace(/\s*-\s*[^-]+$/, '') + (sab ? ' · ' + sab : ''); base.cheio = +v.price; base.promo = +v.promotional_price; base.url += (base.url.indexOf('?') < 0 ? '?' : '&') + 'variant_id=' + v.id;
          var im = ((v.VariantImage||[])[0]||{}).https; if (im) base.img = im;
          return base;
        });
      })).then(function(l){ return pv.then(function(){ return l.filter(function(x){ return x && x.promo > 0 && x.promo < x.cheio; }); }); });
    }).catch(function(){ return []; }));
  }
  function cards(l){
    return l.map(function(x){
      var pix = Math.round(x.promo*0.94*100)/100, ris = window.cwDe(x.id, '', r10(x.cheio*0.94)), eco = Math.round((ris - pix)*100)/100;
      return '<div class="cwod-c cweco cwvc"><span class="cwod-off" style="background:#E8590C">' + (VAL[x.id] ? 'Vence ' + esc(VAL[x.id]) : 'Validade curta') + '</span><a class="cwod-im" href="' + esc(x.url) + '"><img class="cwod-f" src="' + esc(x.img) + '" alt="' + esc(x.nome) + '" loading="lazy" data-cw2="1">' + (eco > 0.5 ? '<span class="cwod-eco">' + brl(eco) + ' a menos</span>' : '') + '</a><a class="cwod-n" href="' + esc(x.url) + '">' + esc(x.nome) + '</a><div class="cwod-l">' + '<s data-cwpx="' + ris + '">' + (eco > 0.5 ? brl(ris) : '') + '</s>' + '</div><div class="cwod-px">' + brl(pix) + ' <small>no Pix</small></div><a class="cwod-b" href="' + esc(x.url) + '" style="display:flex;align-items:center;justify-content:center;text-align:center;text-decoration:none">Ver oferta</a></div>';
    }).join('');
  }
  function gv(){ var l = [].slice.call(document.querySelectorAll('.cwod-in .cwod-g')).filter(function(g){ return g.offsetParent; }); return l[0] || null; }
  function tab(){ return [].slice.call(document.querySelectorAll('.cwod-tabs .cwod-tab')).filter(function(b){ return /leve\s*3|validade/i.test(b.textContent); })[0]; }
  function aplica(){
    var t = tab(); if (!t) return;
    if (!/validade/i.test(t.textContent)) t.textContent = 'Validade curta';
    if (!t.classList.contains('on')) return;
    var g = gv(); if (!g || g.querySelector('.cwvc') || g.getAttribute('data-cwvc') === '1') return;
    g.setAttribute('data-cwvc', '1'); g.style.visibility = 'hidden';
    carrega().then(function(l){
      if (!tab() || !tab().classList.contains('on') || !g.offsetParent) { g.removeAttribute('data-cwvc'); g.style.visibility = ''; return; }
      if (!l.length) { tab().style.display = 'none'; g.style.visibility = ''; return; }
      g.innerHTML = cards(l); g.removeAttribute('data-cwvc'); g.style.visibility = '';
      var w = g.closest('.cwod-w'); if (w) w.scrollLeft = 0;
    });
  }
  var n = 0;
  /* 06/12: cada volta da aba mostra outros produtos (avança uma tela de cards a cada visita) */
  var visitas = {};
  function gira(nome){
    var cs = [].filter.call(document.querySelectorAll('.cwod-c:not(.cwod-v)'), function(c){ return c.offsetParent; }); if (cs.length < 2) return;
    var box = cs[0].parentElement, n = cs.length, vis = Math.max(1, Math.floor(box.clientWidth / Math.max(1, cs[0].offsetWidth)));
    if (n <= vis) return;
    visitas[nome] = (visitas[nome] || 0) + 1;
    var off = ((visitas[nome] - 1) * vis) % n; if (!off) return;
    for (var k = 0; k < off; k++) box.appendChild(cs[k]);
    [].forEach.call(box.querySelectorAll('.cwod-v'), function(v){ box.appendChild(v); });
    box.scrollLeft = 0;
  }
  /* 23/12: a aba nascia da antiga "Leve 3"; com o Leve 2/Leve 3 desligado ela sumiu. Agora é própria, com a grade dela. */
  function cria(f){
    var ts = f.querySelector('.cwod-tabs'), w = f.querySelector('.cwod-w'); if (tab() || !ts || !w) return;
    var b = document.createElement('button'), g = document.createElement('div'), nv = w.querySelectorAll('.cwod-nav'); b.type = 'button'; b.className = 'cwod-tab'; b.setAttribute('data-k', 'vc'); b.setAttribute('role', 'tab'); b.textContent = 'Validade curta';
    g.className = 'cwod-g'; g.hidden = true; w.appendChild(g); ts.insertBefore(b, ts.querySelector('[data-k="cg"]'));
    function setas(){ if (nv.length < 2 || !b.classList.contains('on')) return; nv[0].hidden = g.scrollLeft < 4; nv[1].hidden = g.scrollLeft + g.clientWidth > g.scrollWidth - 4; }
    g.addEventListener('scroll', setas, {passive:true});
    b.addEventListener('click', function(){ [].forEach.call(ts.children, function(x){ x.classList.toggle('on', x === b); }); [].forEach.call(w.querySelectorAll('.cwod-g'), function(x){ x.hidden = x !== g; }); aplica(); setTimeout(setas, 60); carrega().then(function(){ setTimeout(setas, 60); }); });
    ts.addEventListener('click', function(e){ var x = e.target.closest('.cwod-tab'); if (x && x !== b) { g.hidden = true; b.classList.remove('on'); } }, true);
    [].forEach.call(nv, function(x, i){ x.addEventListener('click', function(e){ if (!b.classList.contains('on')) return; e.stopImmediatePropagation(); g.scrollBy({left: (i ? 1 : -1) * g.clientWidth * .8, behavior: 'smooth'}); }, true); });
  }
  function liga(){
    var f = document.querySelector('.cwod-in'); if (!f) { if (++n < 60) setTimeout(liga, 250); return; }
    carrega().then(function(l){ if (l.length) cria(f); var t = tab(); if (t && !l.length) t.style.display = 'none'; aplica(); });
    aplica();
    new MutationObserver(function(){ var t = tab(); if (t && !t.classList.contains('on')) [].forEach.call(document.querySelectorAll('.cwod-in .cwod-g[data-cwvc]'), function(x){ x.removeAttribute('data-cwvc'); }); aplica(); setTimeout(aplica, 60); }).observe(f, {childList:true, subtree:true, attributes:true, attributeFilter:['class']});
  }
  liga();
})();

/* 06/12/2026 · Preço do sabor escolhido. A Tray escreve o Pix da página pelo preço cheio do sabor e ignora a promoção que está só no sabor
   (ex.: SuperCoffee 380g Doce de Leite: carrinho cobra 166,91 = 156,90 no Pix, mas a página mostrava 189,90). Aqui o Pix segue o sabor marcado. */
(function(){
  if (window.cwVarPrecoOn) return; window.cwVarPrecoOn = 1;
  var cache = {};
  function brl(v){ return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function hoje(){ var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function variante(id){
    if (!cache[id]) cache[id] = fetch('/web_api/products/variants/' + id, {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(d){ return d.Variant || null; }).catch(function(){ delete cache[id]; return null; });
    return cache[id];
  }
  function marcado(f){
    var ins = f.querySelectorAll('input[type=radio][name^=radioVariant]:checked'); if (ins.length === 1) return ins[0].value;
    var m = location.search.match(/[?&]variant_id=(\d+)/); return m ? m[1] : '';
  }
  var ult = '';
  function ajusta(){
    var f = document.getElementById('form_comprar'); if (!f || f.querySelector('.tray-kit-item')) return;
    if (f.querySelectorAll('input[type=radio][name^=radioVariant]').length && new Set([].map.call(f.querySelectorAll('input[type=radio][name^=radioVariant]'), function(i){ return i.name; })).size > 1) return;
    var id = marcado(f); if (!id) return;
    variante(id).then(function(v){
      if (!v) return;
      var cheio = +v.price || 0, pr = +v.promotional_price || 0, h = hoje();
      var ativa = pr > 0 && pr < cheio && (!v.start_promotion || v.start_promotion <= h) && (!v.end_promotion || v.end_promotion === '0000-00-00' || v.end_promotion >= h);
      var pix = Math.round((ativa ? pr : cheio) * 0.94 * 100) / 100;
      var el = f.querySelector('.price-avista'); if (!el) return;
      var alvo = brl(pix);
      if (el.textContent.trim() !== alvo) { el.textContent = alvo; }
      ult = id + '|' + alvo;
    });
  }
  var t; function agenda(){ clearTimeout(t); t = setTimeout(ajusta, 150); }
  document.addEventListener('change', function(e){ if (e.target && /^radioVariant/.test(e.target.name || '')) agenda(); }, true);
  ajusta(); cwCedo(ajusta); document.addEventListener('DOMContentLoaded', ajusta); window.addEventListener('load', ajusta);
  new MutationObserver(function(){ var f = document.getElementById('form_comprar'), el = f && f.querySelector('.price-avista'); if (el && ult.split('|')[1] !== el.textContent.trim()) agenda(); }).observe(document.documentElement, {childList:true, subtree:true, characterData:true});
})();

/* 06/12/2026 · Cards da faixa "Ofertas de hoje" no modelo B aprovado pelo Juliano:
   produto maior (foto cortada rente), nome numa linha, valor de cada item (um por linha quando os preços são diferentes,
   "R$ X cada" quando são iguais), preço no Pix, "Economiza R$ X" embaixo do preço, sem riscado e sem selo em cima da foto.
   Os valores de cada item vêm do kits-nokit.json e só aparecem se a soma bater com o Pix do kit. */
(function(){
  if (window.cwCardBOn) return; window.cwCardBOn = 1;
  var p = location.pathname.replace(/\/$/, ''); if (p !== '' && p !== '/index.php') return;
  var css = ''
   + '.cwod-c.cwB .cwod-tag,.cwod-c.cwB .cwod-eco,.cwod-c.cwB .cwod-l s{display:none!important}'
   + '.cwod-c.cwB .cwod-im{padding-bottom:0!important;aspect-ratio:1/0.9;display:flex!important;align-items:center;justify-content:center}'
   + '.cwod-c.cwB .cwod-im img.cwod-f{width:100%!important;height:100%!important;object-fit:contain!important}'
   + '.cwod-c.cwB .cwod-n{display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:2!important;line-clamp:2!important;white-space:normal!important;overflow:hidden!important;line-height:1.25!important;height:2.5em!important;min-height:2.5em!important;max-height:2.5em!important}'
   + '.cwod-c.cwB .cwB-it{font-size:11px;color:#555;line-height:1.35;min-height:30px;margin-top:2px}'
   + '.cwod-c.cwB .cwB-it div{white-space:normal;line-height:1.3}'
   + '.cwod-c.cwB:not(.cwBk):not(.cwvc) .cwod-l.br{white-space:normal!important;height:auto!important;max-height:30px;overflow:hidden;line-height:1.35!important;font-size:11px}'
   + '.cwod-c.cwB .cwod-br{overflow:visible!important;bottom:12px!important;right:6px!important}.cwod-c.cwB .cwod-br img{border-radius:50%}.cwod-br .cwB-gt{position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);background:#3ED90C;color:#111;font:800 9.5px/1.2 Montserrat,Arial,sans-serif;padding:2px 7px;border-radius:9px;white-space:nowrap}'
   + '.cwod-c.cwB .cwB-g{font-size:11.5px;font-weight:600;color:#555;line-height:1.3;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
   + '@media(max-width:600px){.cwod-c.cwB .cwod-im{aspect-ratio:1/0.82}.cwod-c.cwB .cwB-it{font-size:10.5px}}'
   + '.cwod-c.cwB .cwB-eco{font-size:11px;font-weight:700;color:#1B5E20;margin-top:1px;white-space:nowrap}'
   + '.cwod-c.cwB.cwBk .cwod-l,.cwod-c.cwB.cwvc .cwod-l{display:none!important}'
   + '.cwod-c.cwB{height:auto!important;min-height:0!important}.cwod-c.cwB>*{flex-shrink:0!important}'
   + '.cwod-c.cwB .cwod-px{margin-top:auto!important}.cwod-c.cwB .cwod-b{margin-top:6px!important;position:static!important}.cwod-c.cwB .cwB-eco{min-height:15px;margin-bottom:0}'
   + '.cwod-c.cwB .cwB-it,.cwod-c.cwB .cwod-l{min-height:30px}'
   + '.cwod-c.cwB.cwkit [class*=cwod-pct],.cwod-c.cwB.cwkit .cwod-tag{display:none!important}'
   /* 27/12 (prévia aprovada pelo Juliano 1h04): sem buraco no meio do card. Nome > peso e marca > preço > uma linha verde só (economia ou brinde) */
   + '.cwod-c.cwB .cwod-n{height:auto!important;min-height:0!important}.cwod-c.cwB:not(.cwBk) .cwB-it,.cwod-c.cwB:not(.cwBk) .cwod-l{display:none!important}'
   + '.cwod-c.cwB .cwB-g{font-size:11px;letter-spacing:-.1px}.cwod-c.cwB .cwB-g div{overflow:hidden;text-overflow:ellipsis}'
   + '.cwod-c.cwB .cwB-de{height:14px;font-size:11px;line-height:14px;color:#6b6b6b;text-decoration:line-through;margin-top:auto!important}.cwod-c.cwB .cwB-de~.cwod-px{margin-top:0!important}'
   + '.cwod-c.cwB .cwB-eco{color:#15803d;line-height:15px;overflow:hidden;text-overflow:ellipsis}'
   + '.cwod-c.cwvc .cwod-off{position:absolute!important;top:0!important;left:0!important;border-radius:10px 0 8px 0!important;font-size:10px!important;padding:4px 8px!important;line-height:12px!important}'
   + '.cwod-c.cwB.cwvc .cwod-im{margin-top:10px!important;height:94px!important;aspect-ratio:auto!important}'
   + '.dots:has(>:only-child){display:none!important}@media(min-width:901px){.cwod-c.cwB.cwvc .cwod-im{height:141px!important}}@media(max-width:768px){.cwod~.showcase-slide{padding-top:22px!important}}';
  var st = document.createElement('style'); st.id = 'cw-card-b'; st.textContent = css; document.head.appendChild(st);
  function num(s){ s = String(s || '').replace(/\./g, '').match(/(\d+),(\d{2})/); return s ? +(s[1] + '.' + s[2]) : 0; }
  function brl(v){ return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function curto(n){ return String(n || '').replace(/^\s*kit\s+/i, '').replace(/\s*\(?\d+([.,]\d+)?\s?(g|kg|ml|caps|c[aá]psulas|doses)\)?(?=\s|$|\+)/gi, '').replace(/\s{2,}/g, ' ').replace(/\s+\+\s+/g, ' + ').trim(); }
  function nz(s){ return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/^kit\s+/,'').replace(/[^a-z0-9]+/g,' ').trim(); }
  /* 24/12 (Juliano: "nomes incompletos, principalmente a quantidade"): marca e peso saem do fim do nome e ganham linha propria, "318g . Adaptogen" */
  function medida(c, n, cheio){
    if (c.classList.contains('cwkit') || c.querySelector('.cwB-g') || /kits-e-combos/i.test(n.getAttribute('href') || '')) return;
    var q = (cheio.match(/\(([^)]*\d[^)]*)\)/) || [])[1] || (cheio.match(/\b\d+(?:[.,]\d+)?\s?(?:g|kg|ml)\b/i) || [])[0] || '', m = (cheio.match(/\s-\s([^-]+)$/) || [])[1] || '';
    var t = cheio.replace(/\s-\s[^-]+$/, '').replace(/\s*\([^)]*\d[^)]*\)/, ''); if (c.classList.contains('cwvc')) t = t.replace(/\s*Validade Curta/i, '');
    if (!q && !m) return;
    t = curto(t); n.textContent = TIPO[t] || t; n.setAttribute('title', cheio.trim());
    var d = document.createElement('div'); d.className = 'cwB-g'; d.cwP = [q.toLowerCase().replace(/(\d)kG/i, '$1kg'), m.trim().replace(/^Dux Human Health$/i, 'Dux').replace(/^Goalmy Gummies$/i, 'Goalmy')].filter(Boolean); n.parentNode.insertBefore(d, n.nextSibling);
    peso(c);
  }
  var TIPO = {'Diabo Verde': 'Pré Treino Diabo Verde', 'Massa Nitro': 'Hipercalórico Massa Nitro'}, cx = null;
  function larg(){ var v = [].filter.call(document.querySelectorAll('.cwod-c.cwB'), function(x){ return x.offsetWidth; })[0]; return (v ? v.clientWidth : (innerWidth > 900 ? 187 : 145)) - 18; }
  function cabe(t, el, peso0){ try { cx = cx || document.createElement('canvas').getContext('2d'); var z = getComputedStyle(el); cx.font = (peso0 || z.fontWeight) + ' ' + z.fontSize + ' ' + z.fontFamily; return cx.measureText(t).width <= larg(); } catch (e) { return t.length < 20; } }
  function peso(c){
    var g = c.querySelector('.cwB-g'), n = c.querySelector('.cwod-n'); if (!g || !g.cwP || !n) return;
    var p = g.cwP, duas = p.length > 1 && cabe(n.textContent, n), k = (duas ? '2' : '1') + p.join('|'); if (g.cwK === k) return; g.cwK = k;
    if (duas) { g.textContent = ''; p.forEach(function(t){ var d = document.createElement('div'); d.textContent = t; g.appendChild(d); }); }
    else g.textContent = p.join(' · ').replace(/ cápsulas/, ' cáps');
  }
  /* brinde na mesma linha verde da economia, sem quebrar: tira palavras do fim até caber */
  function verde(c){
    if (c.classList.contains('cwkit')) return;
    var e = c.querySelector('.cwB-eco'), l = c.querySelector('.cwod-l.br'); if (!e || !l || !/^Ganhe /.test(l.textContent)) return;
    var t = l.textContent.trim().replace(/^Ganhe 1 /, 'Ganhe ').replace(/^(Ganhe (?:\d+ )?Camisetas?) .*/, '$1');
    while (!cabe(t, e, 700) && t.split(' ').length > 2) t = t.replace(/ \S+$/, '');
    t = t.replace(/ (de|em|com|e|\+)$/, '').replace(/^Ganhe (\d+) Protein$/, '+ $1 Protein Crisp'); if (e.textContent !== t) e.textContent = t;
  }
  var planoP = null;
  function plano(){
    if (planoP) return planoP;
    return (planoP = fetch('https://cwtrends.github.io/promos-de-sabado/site/kits-nokit.json?v=' + Math.floor(Date.now() / 6e5)).then(function(r){ return r.ok ? r.json() : {}; }).catch(function(){ return {}; }));
  }
  var ids = null;
  function idDe(c){
    var a = c.querySelector('.cwod-n'), h = a && a.getAttribute('href') || '';
    var m = h.match(/IdProd=(\d+)/i); if (m) return Promise.resolve(m[1]);
    var path = h.replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0];
    if (!ids) ids = fetch('/web_api/products?is_kit=1&available=1&limit=50', {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(d){
      var o = {}; (d.Products || []).forEach(function(x){ var q = x.Product || {}, u = q.url && (q.url.https || q.url) || ''; o[String(u).replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0]] = String(q.id); o['n:' + nz(q.name)] = String(q.id); }); return o;
    }).catch(function(){ return {}; });
    return ids.then(function(o){ return o[path] || o['n:' + nz(a ? a.textContent : '')] || ''; });
  }
  function linhas(e, pix){
    if (!e || e.t !== 'kit' || !e.i || !e.i.length) return null;
    var soma = e.i.reduce(function(s, x){ return s + (x.q || 1) * x.v; }, 0); if (Math.abs(soma - pix) > 0.05) return null;
    var pagos = e.i.filter(function(x){ return x.v > 0; }), brindes = e.i.filter(function(x){ return !(x.v > 0); });
    if (!pagos.length) return null;
    var vs = pagos.map(function(x){ return x.v; }), l;
    if (Math.max.apply(null, vs) - Math.min.apply(null, vs) < 0.01) l = [brl(vs[0]) + ' cada'];
    else l = pagos.map(function(x){ return (x.q > 1 ? x.q + ' ' : '') + x.n + ' ' + brl(x.v) + (x.q > 1 ? ' cada' : ''); });
    brindes.forEach(function(x){ l.push(x.n + ' de brinde'); });
    if (l.length > 2) l = [l[0], l.slice(1).join(' · ')];
    return l;
  }
  /* 24/12 (Juliano escolheu a opcao A): etiqueta GRATIS no circulo e "Ganhe 1 ..." embaixo */
  function gratis(c){
    if (c.classList.contains('cwkit')) return;
    var b = c.querySelector('.cwod-br'), l = c.querySelector('.cwod-l.br');
    if (b && !b.querySelector('.cwB-gt')) { var t = document.createElement('i'); t.className = 'cwB-gt'; t.textContent = 'GRÁTIS'; b.appendChild(t); }
    if (l && /^\s*\+\s*\S/.test(l.textContent) && !/de presente/i.test(l.textContent)) {
      var x = l.textContent.replace(/^\s*\+\s*/, '').trim(), g = c.querySelector('.cwB-g'), m = String((g && g.cwP || []).slice(-1)[0] || '').trim();
      if (m && x.length > m.length + 4 && x.slice(-m.length).toLowerCase() === m.toLowerCase()) x = x.slice(0, -m.length).trim();
      l.textContent = 'Ganhe ' + (/^\d/.test(x) ? '' : '1 ') + x;
    }
  }
  /* 28/12: riscado em cima do Pix e "Economize" embaixo. Kit: soma dos itens separados. Avulso: maior preço que o site já cobrou (cwDe) */
  function risca(c){
    var e = c.querySelector('.cwB-eco'), d = c.querySelector('.cwB-de'), pix = num((c.querySelector('.cwod-px') || {}).textContent); if (!e || !d || !pix) return;
    var n = c.querySelector('.cwod-n'), h = (n && n.getAttribute('href')) || '', kit = c.classList.contains('cwkit') || /kits-e-combos/i.test(h), ev = 0, s = c.querySelector('.cwod-l s');
    if (kit) ev = num((c.querySelector('.cwod-eco') || {}).textContent);
    else if (s) { var g = s.getAttribute('data-cwpx'); ev = (g != null ? +g : window.cwDe('', h, Math.round(num(s.textContent) * 9.4) / 10)) - pix; }
    ev = Math.round(ev * 100) / 100; if (Math.abs(ev - Math.round(ev)) < 0.03) ev = Math.round(ev);
    var a = ev > 0.5 ? brl(pix + ev) : '', b = ev > 0.5 ? 'Economize ' + brl(ev) : ''; if (d.textContent !== a) d.textContent = a;
    if (!/^(Ganhe |\+ |R\$)/.test(e.textContent) && e.textContent !== b) e.textContent = b;
  }
  function trata(c){
    if (c.getAttribute('data-cwb')) { gratis(c); peso(c); risca(c); verde(c); return; } c.setAttribute('data-cwb', '1'); c.classList.add('cwB');
    var n = c.querySelector('.cwod-n'); if (n && !n.getAttribute('data-cwnome')) { n.setAttribute('data-cwnome', n.textContent.trim()); n.setAttribute('title', n.textContent.trim()); var cheioN = n.textContent; n.textContent = curto(cheioN); medida(c, n, cheioN); }
    gratis(c);
    var px = c.querySelector('.cwod-px'), pix = num(px && px.textContent);
    if (px && !c.querySelector('.cwB-eco') && !c.classList.contains('cwam')) { var e = document.createElement('div'); e.className = 'cwB-eco'; px.parentNode.insertBefore(e, px.nextSibling); e = document.createElement('div'); e.className = 'cwB-de'; px.parentNode.insertBefore(e, px); }
    risca(c);
    verde(c);
    /* sem linha de itens nem brinde: reserva o espaço pra o preço ficar na mesma altura em todos os cards */
    if (n && !c.querySelector('.cwB-it') && !((c.querySelector('.cwod-l') || {}).textContent || '').trim()) { var it0 = document.createElement('div'); it0.className = 'cwB-it'; var g0 = c.querySelector('.cwB-g') || n; g0.parentNode.insertBefore(it0, g0.nextSibling); }
    var img = c.querySelector('img.cwod-f');
    if (img && window.cwTrim) { var corta = function(){ var u = img.currentSrc || img.src; if (!u || /^data:/.test(u) || /\/empty\.png/.test(u) || img.getAttribute('data-cwtrim') === u) return; window.cwTrim(u).then(function(d){ if (d && (img.currentSrc || img.src) === u) { img.setAttribute('data-cwtrim', d); img.src = d; } }); }; if (img.complete) corta(); img.addEventListener('load', corta); }
    var hk = (n && n.getAttribute('href')) || '', bt = c.querySelector('.cwod-b');
    var ehKit = c.classList.contains('cwkit') || /kits-e-combos/i.test(hk) || (bt && /comprar o kit/i.test(bt.textContent));
    if (!ehKit) return;
    var brinde = ''; var l = c.querySelector('.cwod-l'); if (l) { var m = l.textContent.match(/\+\s*(.+?)\s+de presente/i); if (m) brinde = m[1] + ' de presente'; }
    Promise.all([idDe(c), plano()]).then(function(r){
      var ls = linhas(r[1][r[0]], pix); if (!ls) ls = [];
      if (brinde && ls.length < 2) ls.push(brinde);
      if (!ls.length) return;
      var box = c.querySelector('.cwB-it'); if (!box) { box = document.createElement('div'); box.className = 'cwB-it'; n.parentNode.insertBefore(box, n.nextSibling); }
      box.innerHTML = ''; ls.forEach(function(t){ var d = document.createElement('div'); d.textContent = t; box.appendChild(d); });
      c.classList.add('cwBk');
    });
  }
  function run(){ [].forEach.call(document.querySelectorAll('.cwod-c:not(.cwod-v)'), trata); }
  /* 08/12: card novo da faixa é arrumado na hora (antes de aparecer), sem esperar 200 ms; evita o card trocar de cara depois de pintado. */
  function novos(){ var l = document.querySelectorAll('.cwod-c:not(.cwod-v):not(.cwod-sk):not([data-cwb])'); if (l.length) [].forEach.call(l, trata); }
  var t; new MutationObserver(function(){ novos(); clearTimeout(t); t = setTimeout(run, 200); }).observe(document.documentElement, {childList:true, subtree:true});
  run(); window.addEventListener('load', run); if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
})();

/* 06/12/2026 · Validade nos sabores de Validade Curta: na página do produto, ao lado do sabor, "vence MM/AA";
   produto sem sabor ganha a linha "Validade MM/AAAA" acima do preço. Datas em site/validades.json (fonte Recebimento CW). */
(function(){
  if (window.cwValSaborOn) return; window.cwValSaborOn = 1;
  var V = null;
  function dados(){ if (!V) V = fetch('https://cwtrends.github.io/promos-de-sabado/site/validades.json?v=' + Math.floor(Date.now() / 6e5)).then(function(r){ return r.ok ? r.json() : {v:{}, p:{}}; }).catch(function(){ return {v:{}, p:{}}; }); return V; }
  var st = document.createElement('style');
  st.textContent = '.cw-vence{display:inline-block;margin-left:5px;font-size:10px;font-weight:700;color:#C2410C;background:#FFF1E6;border-radius:4px;padding:1px 5px;vertical-align:middle}.cw-vence-p{font-size:13px;font-weight:700;color:#C2410C;margin:4px 0}';
  document.head.appendChild(st);
  function aplica(){
    var f = document.getElementById('form_comprar'); if (!f) return;
    dados().then(function(d){
      [].forEach.call(f.querySelectorAll('li[data-id]'), function(li){
        var dt = d.v && d.v[li.getAttribute('data-id')]; if (!dt || li.querySelector('.cw-vence')) return;
        var alvo = li.querySelector('span[id^=label_valor]') || li.querySelector('label') || li;
        var s = document.createElement('span'); s.className = 'cw-vence'; s.textContent = 'vence ' + dt; alvo.appendChild(s);
      });
      var dl = (window.dataLayer || []).filter(function(x){ return x && x.idProduct; })[0];
      var pd = dl && d.p && d.p[String(dl.idProduct)];
      if (pd && !f.querySelector('.cw-vence-p')) { var pr = f.querySelector('.rebuilded-price') || f.querySelector('.actions'); if (pr) { var q = document.createElement('div'); q.className = 'cw-vence-p'; q.textContent = 'Validade ' + pd.replace('/', '/20'); pr.parentNode.insertBefore(q, pr); } }
    });
  }
  var t; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(aplica, 250); }).observe(document.documentElement, {childList:true, subtree:true});
  aplica(); window.addEventListener('load', aplica);
})();

/* 06/12/2026 · Modelo B também nas vitrines do tema (categoria, busca, "Quem viu este produto", home):
   sem selo de % em cima da foto, sem riscado e sem pílula; "Economiza R$ X" (Pix com Pix) embaixo do Pix;
   nos kits, o valor de cada item (kits-nokit.json, só se a soma bater com o Pix). Página do produto não muda. */
(function(){
  if (window.cwCardBNOn) return; window.cwCardBNOn = 1;
  var css = ''
   + 'div.product.cwBn .cw-et-p,div.product.cwBn .product-tags,div.product.cwBn .tag-discount{display:none!important}'
   /* 27/12: card mais curto que o vizinho espalhava a sobra e o preço descia; agora o preço fica na mesma altura e a sobra vai pra cima do botão */
   + 'div.product.cwBn .product-info{justify-content:flex-start!important}div.product.cwBn .product-info>.product-name,div.product.cwBn .product-info>.product-price{flex-grow:0!important}'
   + 'div.product.cwBn .old-price-wrap{display:none!important}'
   + 'div.product.cwBn .image .space-image img{width:100%!important;height:100%!important;object-fit:contain!important;padding:4px}'
   + 'div.product.cwBn .cwBn-de{margin-top:5px;height:16px;line-height:16px;font-size:12.5px;color:#6b6b6b;text-decoration:line-through;text-align:center}'
   + 'div.product.cwBn .cwBn-eco{font-size:12px;font-weight:700;color:#14610f;min-height:20px;line-height:20px;margin:5px auto 0;text-align:center;width:fit-content;max-width:100%;padding:0 10px;border-radius:12px;background:#e9fbe2;box-sizing:border-box}div.product.cwBn .cwBn-eco:empty{background:none}'
   + 'html body div.product.cwBn .cwp-cb{background:none!important;color:#555!important;font-weight:500!important;padding:0!important}div.product.cwBn .cwp-cb:before{content:"+"}'
   + 'div.product.cwBn .cwBn-it{font-size:12px;color:#555;line-height:1.3;text-align:center;margin:3px 4px 0;min-height:31px}'
   + 'div.product.cwBn .cwBn-it div{white-space:normal}'
   + '@media(max-width:768px){div.product.cwBn .cwBn-it,div.product.cwBn .cwBn-eco{font-size:11px}}';
  var st = document.createElement('style'); st.id = 'cw-card-bn'; st.textContent = css; document.head.appendChild(st);
  function num(s){ s = String(s || '').replace(/\./g, '').match(/(\d+),(\d{2})/); return s ? +(s[1] + '.' + s[2]) : 0; }
  function brl(v){ return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  /* 07/12 noite: kits de Natal não têm riscado, então o "Economiza" vem da soma dos avulsos no Pix menos o Pix do kit (igual à aba Amigo secreto da home). Manter igual à lista KITS da aba Amigo secreto. */
  var NAT = {'6588':['5196','4244'],'6590':['5196','6372'],'6598':['6372','6454','5262'],'6596':['5202','6454'],'6600':['6540','5194'],'6602':['5202','5198'],'6606':['6166','5198'],'6608':['6144','41'],'6612':['6452','1101'],'6610':['3978','6148'],'6616':['5640','5036'],'6618':['6228','1837'],'6614':['5276','5036'],'6586':['5038','6520']};
  var KE = {}; try { KE = JSON.parse(localStorage.getItem('cwKitEco') || '{}') || {}; } catch (e) {}
  var AV = {};
  function avPix(id){ if (!AV[id]) AV[id] = fetch('/web_api/products/' + id).then(function(r){ return r.json(); }).then(function(d){ var q = d.Product || {}, pp = +q.promotional_price || 0, c = +q.price || 0, v = pp > 0 && pp < c ? pp : c; return Math.round(v * 0.94 * 100) / 100; }).catch(function(){ return 0; }); return AV[id]; }
  var P = null;
  function plano(){ if (!P) { var g = null; try { g = JSON.parse(localStorage.getItem('cwKitNk') || 'null'); } catch (e) {} var b = fetch('https://cwtrends.github.io/promos-de-sabado/site/kits-nokit.json?v=' + Math.floor(Date.now() / 6e5)).then(function(r){ return r.ok ? r.json() : {}; }).then(function(j){ try { localStorage.setItem('cwKitNk', JSON.stringify(j)); } catch (e) {} return j; }).catch(function(){ return g || {}; }); P = g ? Promise.resolve(g) : b; } return P; }
  function linhas(e, pix){
    if (!e || e.t !== 'kit' || !e.i || !e.i.length) return null;
    var soma = e.i.reduce(function(s, x){ return s + (x.q || 1) * x.v; }, 0); if (Math.abs(soma - pix) > 0.05) return null;
    var pagos = e.i.filter(function(x){ return x.v > 0; }), brindes = e.i.filter(function(x){ return !(x.v > 0); });
    if (!pagos.length) return null;
    var vs = pagos.map(function(x){ return x.v; }), l;
    if (Math.max.apply(null, vs) - Math.min.apply(null, vs) < 0.01) l = [brl(vs[0]) + ' cada'];
    else l = pagos.map(function(x){ return (x.q > 1 ? x.q + ' ' : '') + x.n + ' ' + brl(x.v) + (x.q > 1 ? ' cada' : ''); });
    brindes.forEach(function(x){ l.push(x.n + ' de brinde'); });
    if (l.length > 2) l = [l[0], l.slice(1).join(' · ')];
    return l;
  }
  function trata(c){
    if (c.closest('#form_comprar')) return;
    c.classList.add('cwBn');
    /* 06/12: foto sem sobra de branco em todo card (produto ocupa o quadro) */
    var fi = c.querySelector('.image img'); if (fi && window.cwTrim && !fi.getAttribute('data-cwbni')) { fi.setAttribute('data-cwbni', '1'); /* 08/12: não recorta a imagem vazia de espera (empty.png) e só troca a foto se ela ainda for a mesma que foi recortada. Sem isso, no iPhone o recorte da imagem vazia chegava depois da foto de verdade e deixava o card em branco. */ var tr = function(){ var u = fi.currentSrc || fi.src; if (!u || /^data:/.test(u) || /\/empty\.png/.test(u) || fi.naturalWidth < 40 || fi.getAttribute('data-cwtrim') === u) return; fi.setAttribute('data-cwtrim', u); if (getComputedStyle(fi).transform !== 'none') return; /* 23/12: recorte pronto em site/dados/recorte.css */ window.cwTrim(u).then(function(d){ if (d && (fi.currentSrc || fi.src) === u) { fi.setAttribute('data-cwtrim', d); fi.src = d; fi.style.objectFit = 'contain'; } }); }; if (fi.complete && fi.naturalWidth) tr(); fi.addEventListener('load', tr); }
    var pr = c.querySelector('.product-price'), av = c.querySelector('.new-price-avista'); if (!pr || !av) return;
    var pix = num((c.querySelector('.price-avista') || {}).textContent);
    /* Economiza: pílula Pix com Pix já calculada; sem ela, riscado x 0,94 menos o Pix */
    var ehk = /kits-e-combos/.test((c.querySelector('a[href]') || {}).href || ''), pl = ehk ? c.querySelector('.cw-eco') : null, ev = pl ? num(pl.textContent) : 0;
    if (!ev) { var de = c.querySelector('.new-old-price span'); var dv = de ? (+de.getAttribute('data-cwde') || 0) : 0; if (!dv && de && !/kits-e-combos/.test((c.querySelector('a[href]') || {}).href || '')) { dv = num(de.textContent); if (dv) de.setAttribute('data-cwde', dv); } if (dv && pix) { ev = Math.round((window.cwDe(c.getAttribute('data-ga4-id'), '', Math.round(dv * 9.4) / 10) - pix) * 100) / 100; var ce = Math.round(ev * 100) % 100; if (ev > 0 && ce && ce !== 90) ev = Math.floor(ev - 0.9 + 1e-9) + 0.9; } }
    if (!ev) ev = +c.getAttribute('data-cwne') || 0;
    /* kits: a economia vem da soma dos avulsos e demora; guarda a última pra próxima página já abrir com ela */
    var ki = c.getAttribute('data-ga4-id'), kc = KE[ki]; if (ki !== '6514' && /kits-e-combos/.test((c.querySelector('a[href]') || {}).href || '')) { if (ev > 0.5 && pix && (!kc || kc[0] !== pix || kc[1] !== ev)) { KE[ki] = [pix, ev]; try { localStorage.setItem('cwKitEco', JSON.stringify(KE)); } catch (e) {} } else if (!ev && kc && kc[0] === pix) ev = kc[1]; }
    var e = c.querySelector('.cwBn-eco'); if (!e) { e = document.createElement('div'); e.className = 'cwBn-eco'; av.parentNode.insertBefore(e, av.nextSibling); }
    /* 27/12: o 6514 tem frase própria (bloco cwCrush1412). Escrever o Economiza aqui fazia os dois trocarem o texto sem parar, e isso ainda segurava a conta de economia dos outros kits. */
    var tx = ki === '6514' ? 'R$ 119,90 cada + camiseta de presente' : ev > 0.5 ? 'Economize ' + brl(ev) : ''; if (e.textContent !== tx) e.textContent = tx;
    /* 28/12: riscado pequeno em cima do Pix (opção 3 aprovada) */
    var dl = c.querySelector('.cwBn-de'), dt = ev > 0.5 && pix && ki !== '6514' ? brl(pix + ev) : ''; if (!dl) { dl = document.createElement('div'); dl.className = 'cwBn-de'; av.parentNode.insertBefore(dl, av); } if (dl.textContent !== dt) dl.textContent = dt;
    var kn = c.getAttribute('data-ga4-id');
    if (NAT[kn] && pix && !c.getAttribute('data-cwnq')) { c.setAttribute('data-cwnq', '1'); Promise.all(NAT[kn].map(avPix)).then(function(l){ var so = l.reduce(function(x, y){ return x + y; }, 0), d = Math.round((so - pix) * 100) / 100; if (l.every(Boolean) && d > 0.5) { c.setAttribute('data-cwne', d); var e2 = c.querySelector('.cwBn-eco'); if (e2) e2.textContent = 'Economize ' + brl(d); } }); }
    var a = c.querySelector('a.product-info, a.space-image'), h = a && a.getAttribute('href') || '';
    if (!/kits-e-combos/i.test(h) || c.getAttribute('data-cwbn')) return;
    c.setAttribute('data-cwbn', '1');
    var id = c.getAttribute('data-ga4-id'), nm = c.querySelector('.product-name');
    plano().then(function(j){
      var ls = linhas(j[id], num((c.querySelector('.price-avista') || {}).textContent)); if (!ls || !nm) return;
      var b = c.querySelector('.cwBn-it'); if (!b) { b = document.createElement('div'); b.className = 'cwBn-it'; nm.parentNode.insertBefore(b, nm.nextSibling); }
      b.innerHTML = ''; ls.forEach(function(t){ var d = document.createElement('div'); d.textContent = t; b.appendChild(d); });
    });
  }
  function run(){ [].forEach.call(document.querySelectorAll('div.product[data-ga4-id]'), trata); }
  /* 23/12: antes esperava a página parar de mudar por 0,25 s (chegava a 2 s). Agora roda antes de a página aparecer e, depois, no máximo a cada 0,15 s */
  var t = 0; new MutationObserver(function(){ if (!t) t = setTimeout(function(){ t = 0; run(); }, 150); }).observe(document.documentElement, {childList:true, subtree:true, characterData:true});
  run(); document.addEventListener('readystatechange', run); window.addEventListener('load', run);
})();

/* 06/12/2026 17h10 · Juliano: valor de cada item volta pra foto do kit; some o texto embaixo do nome nos cards */
(function(){ if (window.cwSemItensOn) return; window.cwSemItensOn = 1;
  var st = document.createElement('style'); st.id = 'cw-sem-itens';
  st.textContent = 'div.product .cwBn-it,div.product .cw-nokit-c,.cwod-c .cwB-it,.cwod-c .cw-nokit-c{display:none!important}.cwod-c.cwB.cwBk .cwod-l{display:none!important}';
  document.head.appendChild(st); })();

/* 06/12/2026 17h20 · O cache de fotos (cwci*) enchia o localStorage do domínio e o admin da Tray (mesmo domínio) ficava em branco.
   Limpa os caches nossos quando passar de ~1,5 MB e não deixa a chave crescer. */
(function(){
  try {
    var ks = [], tot = 0;
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i), n = (localStorage.getItem(k) || '').length; tot += n; ks.push([k, n]); }
    if (tot > 1500000) ks.forEach(function(x){ if (/^(cwci\d*:|cweco2:|cwi2:|cwnk:|cw3t:|cwKp)/.test(x[0])) localStorage.removeItem(x[0]); });
  } catch(e){}
})();


/* CW: na página do produto, mostra todos os kits em que ele entra (preço do kit no Pix, quanto economiza, link). 06/12 */
(function () {
  if (window.cwKitsProdOn) return; window.cwKitsProdOn = 1; var NK = {};
  if (/\/checkout|\/carrinho|\/loja\/carrinho/.test(location.pathname)) return;
  var PIX = 0.94, H = 36e5, CATS_FORA = { 452: 1, 464: 1, 488: 1 }, STOP = { de: 1, da: 1, 'do': 1, e: 1, com: 1, em: 1, kit: 1, human: 1, health: 1, nutrition: 1, labs: 1, lab: 1 }, GEN = {}; 'whey protein proteina 100% 900g 1kg 300g 600g refil pote pre treino creatina 3w sache bar barra caixa zero'.split(' ').forEach(function (w) { GEN[w] = 1; });
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function toks(s) { return norm(s).replace(/[^a-z0-9,% ]+/g, ' ').split(/\s+/).filter(function (t) { return t && !STOP[t]; }); }
  function brl(n) { return 'R$ ' + n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function pix(v) { return Math.round(v * PIX * 100) / 100; }
  function pixOf(p) { var o = (p.payment_option_details || []).filter(function (x) { return x.type === 'pix'; })[0]; var v = o && +o.value; return v > 0 ? v : pix(eff(p)); }
  function eff(p) { var a = +p.price || 0, b = +p.promotional_price || 0; return b > 0 && b < a ? b : a; }
  function eco(v) { var c = Math.floor(v * 100 + 1e-6) / 100, r = Math.floor(c); var f = c - r; return f >= 0.9 ? r + 0.9 : r; } /* termina em ,00 ou ,90, pra baixo */
  function cache(k, ttl, fn) { var c = ls(k); if (c && Date.now() - c.t < ttl) return Promise.resolve(c.v); return fn().then(function (v) { ls(k, { t: Date.now(), v: v }); return v; }); }
  function get(u, txt) { return fetch(u, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw r.status; return txt ? r.arrayBuffer().then(function (b) { return new TextDecoder('windows-1252').decode(b); }) : r.json(); }); }
  function pid() { var f = document.getElementById('form_comprar'); var m = f && String(f.getAttribute('action') || '').match(/IdProd=(\d+)/); return m ? m[1] : ''; }

  function kits() {
    return cache('cwKp4_lista', H, function () {
      var pg = [1, 2, 3];
      return Promise.all(pg.map(function (p) { return get('/web_api/products?is_kit=1&available=1&limit=50&page=' + p).catch(function () { return {}; }); })).then(function (rs) {
        var v = [];
        rs.forEach(function (j) { (j.Products || []).forEach(function (x) { var p = x.Product;
          if (!p || String(p.available) !== '1' || CATS_FORA[p.category_id] || /gr[aá]tis\s*$/i.test(p.name) || /promo de s[aá]bado/i.test(p.name) || /promos-de-sabado/.test(JSON.stringify(p.url || ''))) return;
          var u = (p.url && (p.url.https || p.url.http)) || ''; u = String(u).replace(/^https?:\/\/[^/]+/, '');
          v.push({ id: p.id, br: /brinde\s*$/i.test(p.name), nome: p.name, url: u, pix: pixOf(p), img: (p.ProductImage && p.ProductImage[0] && (p.ProductImage[0].https || p.ProductImage[0].http)) || '' });
        }); });
        return v;
      });
    });
  }
  function comp(k) {
    return cache('cwKp4_c_' + k.id, 12 * H, function () {
      return get(k.url, 1).then(function (h) {
        var d = new DOMParser().parseFromString(h, 'text/html');
        return [].map.call(d.querySelectorAll('.tray-kit-item'), function (li) {
          var a = li.querySelector('.tray-kit-name a'), ref = ((li.querySelector('small') || {}).textContent || '').replace(/^\s*Ref:\s*/i, '').trim();
          var labs = [].map.call(li.querySelectorAll('input[type=radio][name^=radioVariant]'), function (r) { if (r.disabled) return null; var lb = r.closest('label') || r.parentNode; return (lb ? lb.textContent : '').replace(/\s+/g, ' ').trim(); }).filter(Boolean);
          return { ref: ref, url: a ? String(a.getAttribute('href') || '').replace(/^https?:\/\/[^/]+/, '').split('?')[0] : '', nome: a ? a.textContent.replace(/\s+/g, ' ').trim() : '', sab: labs };
        });
      });
    });
  }
  function avulsoPix(ref, nome) {
    function pega(j, ok) { var ps = (j.Products || []).map(function (x) { return x.Product; }).filter(function (x) { return x && String(x.is_kit) !== '1' && String(x.category_id) !== '488' && !/promo de s[aá]bado/i.test(x.name || ''); });
      var p = ps.filter(ok)[0] || (ps.length === 1 ? ps[0] : null); return p ? pixOf(p) : 0; }
    function porNome() { return nome ? get('/web_api/products?name=' + encodeURIComponent(nome)).then(function (j) { return pega(j, function (x) { return norm(x.name).trim() === norm(nome).trim(); }); }) : Promise.resolve(0); }
    return cache('cwKp4_r_' + (ref || norm(nome).replace(/\W+/g, '')), 3 * H, function () {
      if (!ref) return porNome();
      return get('/web_api/products?reference=' + encodeURIComponent(ref)).then(function (j) { return pega(j, function (x) { return String(x.reference || '').trim() === ref; }); }).then(function (v) { return v || porNome(); });
    });
  }

  function desenha(lista, meuNome) {
    var alvo = document.querySelector('.cw-of-p') || document.getElementById('button-buy');
    var bloco = alvo && (alvo.classList && alvo.classList.contains('cw-of-p') ? alvo : (alvo.closest('.cw-of-p') || alvo.parentNode));
    if (!bloco || !bloco.parentNode || document.getElementById('cwkp')) return;
    var css = document.createElement('style'); css.id = 'cwkp-css';
    css.textContent = '#cwkp{margin:10px 0;padding:12px 14px;border:1.5px solid #16a900;border-radius:12px;background:#fff;font-family:inherit;color:#222}' +
      '#cwkp .cwkp-t{font-weight:700;font-size:15px;margin-bottom:8px}#cwkp .cwkp-r{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #eee}' +
      '#cwkp .cwkp-r:first-of-type{border-top:0}#cwkp img{width:52px;height:52px;object-fit:contain;flex:0 0 52px}' +
      '#cwkp .cwkp-n{font-size:13px;line-height:1.3;font-weight:600}#cwkp .cwkp-s{font-size:12px;color:#555;margin-top:1px}#cwkp .cwkp-s.cada{font-size:14px;font-weight:700;color:#111}' +
      '#cwkp .cwkp-p{font-size:13px;margin-top:2px}#cwkp .cwkp-p b{color:#16a900}' +
      '#cwkp a.cwkp-b{margin-left:auto;flex:0 0 auto;background:#111;color:#fff!important;border-radius:8px;padding:9px 14px;font-weight:700;font-size:13px;text-decoration:none;white-space:nowrap}' +
      'a.cw-of-p[href*="/kits-e-combos/"],a.cw-of-p[href*="/kits-promocionais/"]' + lista.map(function (k) { return ',a.cw-of-p[href*="' + String(k.url).replace(/["\\]/g, '') + '"],a.cw-of-p[href$="IdProd=' + (+k.id) + '"]'; }).join('') + '{display:none!important}' +
      '@media(max-width:600px){#cwkp a.cwkp-b{padding:8px 10px}}';
    document.head.appendChild(css);
    var d = document.createElement('div'); d.id = 'cwkp';
    d.innerHTML = '<div class="cwkp-t"></div>';
    d.querySelector('.cwkp-t').textContent = 'Também tem em kit, sai mais barato';
    lista.forEach(function (k) {
      var r = document.createElement('div'); r.className = 'cwkp-r';
      r.innerHTML = (k.img ? '<img alt="" loading="lazy">' : '') + '<div><div class="cwkp-n"></div>' + (k.obs ? '<div class="cwkp-s"></div>' : '') + '<div class="cwkp-p"></div></div><a class="cwkp-b">Ver kit</a>';
      if (k.img) r.querySelector('img').src = k.img;
      r.querySelector('.cwkp-n').textContent = k.nome;
      if (k.obs) { r.querySelector('.cwkp-s').textContent = k.obs; if (k.cada) r.querySelector('.cwkp-s').className = 'cwkp-s cada'; }
      var p = r.querySelector('.cwkp-p'); var b1 = document.createElement('b'); b1.textContent = brl(k.pix) + ' no Pix'; p.appendChild(b1);
      if (k.eco >= 1) p.appendChild(document.createTextNode('. Economiza ' + brl(k.eco)));
      var a = r.querySelector('a'); a.href = k.url;
      a.addEventListener('click', function () { try { window.dataLayer = window.dataLayer || []; dataLayer.push({ event: 'cw_kit_produto_click', de: pid(), para: k.id }); } catch (e) {} });
      d.appendChild(r);
    });
    bloco.parentNode.insertBefore(d, bloco);
    try { window.dataLayer = window.dataLayer || []; dataLayer.push({ event: 'cw_kit_produto_visto', de: pid(), kits: lista.map(function (k) { return k.id; }).join(',') }); } catch (e) {}
  }

  function rodar() {
    var id = pid(); if (!id || document.getElementById('cwkp')) return;
    var aqui = location.pathname.replace(/\/$/, '');
    Promise.all([get('/web_api/products/' + id), kits(), fetch('https://cwtrends.github.io/promos-de-sabado/site/kits-nokit.json?v=' + Math.floor(Date.now() / 6e5)).then(function (r) { return r.json(); }).catch(function () { return {}; })]).then(function (r) {
      NK = r[2] || {};
      var me = r[0] && r[0].Product, ks = r[1] || []; if (!me || String(me.is_kit) === '1') return;
      var ref = String(me.reference || '').trim(), mt = toks(String(me.name).replace(/\s-\s[^-]+$/, '').replace(/[()]/g, ' ')), marca = toks((String(me.name).match(/\s-\s([^-]+)$/) || [])[1] || '')[0] || '';
            var chaves = mt.filter(function (t) { return t.length >= 3 && !GEN[t] && !/^\d/.test(t); });
      var cand = ks.filter(function (k) { var kt = toks(k.nome); return (marca && kt.indexOf(marca) >= 0) || chaves.some(function (w) { return kt.indexOf(w) >= 0; }); }).slice(0, 8);
      if (!cand.length) return;
      return Promise.all(cand.map(function (k) { return comp(k).then(function (it) { return { k: k, it: it }; }).catch(function () { return null; }); })).then(function (cs) {
        var meus = cs.filter(function (c) { return c && c.it.some(function (x) { return (ref && x.ref === ref) || (x.url && x.url.replace(/\/$/, '') === aqui); }); });
        if (!meus.length) return;
        return Promise.all(meus.map(function (c) {
          return Promise.all(c.it.map(function (x) { return (x.ref || x.nome) ? avulsoPix(x.ref, x.nome) : Promise.resolve(0); })).then(function (vs) {
            var gift = {}, zero = ((NK[c.k.id] || {}).i || []).filter(function (z) { return !(+z.v); }).map(function (z) { return norm(z.n); });
            c.it.forEach(function (x, i) { if (/^COQ/i.test(x.ref) || /coqueteleira|camiseta|strap/i.test(x.nome) || zero.some(function (n) { return norm(x.nome).indexOf(n) >= 0; })) gift[i] = 1; });
            if (c.k.br && !Object.keys(gift).length) gift[c.it.length - 1] = 1;
            var ib = Object.keys(gift).length ? +Object.keys(gift)[0] : -1;
            var soma = vs.reduce(function (a, b, i) { return gift[i] ? a : a + b; }, 0), falta = vs.some(function (v, i) { return !gift[i] && !v; });
            /* 22/12: kit de uma linha só (2 potes iguais) não traz a quantidade na página; vem do nome ("Kit 2 ...") */
            var qn = c.it.length === 1 && (String(c.k.nome).match(/^(?:kit\s+)?([2-6])\s/i) || [])[1], cada = qn ? +qn : 0; if (cada) soma = soma * cada;
            var linhasMeu = c.it.filter(function (x) { return (ref && x.ref === ref) || (x.url && x.url.replace(/\/$/, '') === aqui); });
            var obs = '';
            if (linhasMeu.length === 2) { var a = linhasMeu[0].sab, b = linhasMeu[1].sab; var curta = a.length <= b.length ? a : b, longa = a.length <= b.length ? b : a;
              if (curta.length && curta.length <= 3 && longa.length > curta.length) obs = '1 ' + curta.join(' ou ') + ' + 1 do sabor que você quiser'; }
            if (cada) obs = brl(Math.round(c.k.pix / cada * 100) / 100) + ' cada';
            if (ib >= 0) { var bn = c.it[ib].nome.replace(/\s*\([^)]*\)/g, '').replace(/\s+-\s+[^-]+$/, '').trim(); obs = (obs ? obs + '. ' : '') + 'Vai ' + bn + ' de brinde'; }
            return { id: c.k.id, nome: c.k.nome, url: c.k.url, img: c.k.img, pix: c.k.pix, eco: falta ? 0 : eco(soma - c.k.pix), br: ib >= 0, obs: obs, cada: cada };
          });
        })).then(function (lista) {
          lista = lista.filter(function (k) { return k.eco >= 1 || k.br; }).sort(function (a, b) { return (b.cada ? 1 : 0) - (a.cada ? 1 : 0) || b.eco - a.eco; }).slice(0, 4);
          if (lista.length) desenha(lista, me.name);
        });
      });
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(rodar, 700); }); else setTimeout(rodar, 700);
})();



/* 23/12/2026 (Juliano): a aba "Amigo secreto" saiu da faixa Ofertas de hoje. */

/* 08/12/2026 · Página do pedido (/my-account/orders/...): previsão de entrega certa pra entrega no mesmo dia.
   A tabela de frete da Tray tem prazo fixo de 1 dia e não tem horário de corte, então a página dizia "amanhã" até pra pedido pago às 9h.
   Regra (Juliano): pago até 12h de dia útil chega no mesmo dia, à tarde; depois das 12h, no próximo dia útil. Sem sábado, domingo e feriado.
   Só troca quando o frete do pedido é "mesmo dia" e a etapa ainda diz "Entrega prevista". Feriados: lista FER (atualizar todo ano). */
(function(){
  if (window.cwPrevOn) return; window.cwPrevOn = 1;
  if (!/^\/my-account\/orders\/./.test(location.pathname)) return;
  var MES = {jan:0, fev:1, mar:2, abr:3, mai:4, jun:5, jul:6, ago:7, set:8, out:9, nov:10, dez:11};
  var FER = ['2026-12-24', '2026-12-25', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-04', /* recesso: loja entrega ate 23/12 e volta 05/01 (Juliano, 08/12) */ '2027-03-26', '2027-04-21', '2027-05-01', '2027-05-27', '2027-09-07', '2027-09-08', '2027-10-12', '2027-11-02', '2027-11-15', '2027-11-20', '2027-12-25'];
  function p2(n){ return (n < 10 ? '0' : '') + n; }
  function iso(d){ return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function util(d){ var w = d.getDay(); return w > 0 && w < 6 && FER.indexOf(iso(d)) < 0; }
  function prox(d){ var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); while (!util(x)) x.setDate(x.getDate() + 1); return x; }
  function le(s){
    s = String(s || '');
    var m = /(\d{1,2})\s+([a-zç]{3})[a-zç.]*,?\s+(\d{4})(?:\D+(\d{1,2})\s*[h:]\s*(\d{2}))?/i.exec(s), mes = m && MES[m[2].toLowerCase()];
    if (m && mes != null) return {d: new Date(+m[3], mes, +m[1]), h: m[4] != null ? +m[4] + (+m[5]) / 60 : null};
    m = /(\d{2})\/(\d{2})\/(\d{4})(?:\D+(\d{1,2})\s*[h:]\s*(\d{2}))?/.exec(s);
    return m ? {d: new Date(+m[3], +m[2] - 1, +m[1]), h: m[4] != null ? +m[4] + (+m[5]) / 60 : null} : null;
  }
  var SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function texto(p){
    if (p.h == null) return 'Pedido pago até 12h de dia útil chega no mesmo dia, à tarde. Depois das 12h, no próximo dia útil.';
    if (iso(prox(p.d)) === '2027-01-05' && !(util(p.d) && p.h < 12)) return 'Loja em recesso de 24/12 a 04/01. O seu pedido sai a partir de 05/01';
    var dia = (util(p.d) && p.h < 12) ? p.d : prox(p.d), hoje = new Date(), am = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1);
    var quando = iso(dia) === iso(hoje) ? 'hoje' : iso(dia) === iso(am) ? 'amanhã' : SEM[dia.getDay()];
    return 'Entrega prevista para ' + quando + ', ' + p2(dia.getDate()) + '/' + p2(dia.getMonth() + 1) + ', à tarde';
  }
  function roda(){
    var tl = document.querySelector('.app__timeline'); if (!tl) return;
    var st = tl.querySelector('[data-test="timeline-step-delivery"]') || [].filter.call(tl.querySelectorAll('.app__timeline__step'), function(s){ var l = s.querySelector('.app__timeline__step__label'); return l && /Previs|Entrega prevista/i.test(l.textContent); })[0];
    if (!st || /cancel/i.test(st.className)) return;
    var alvo = [].filter.call(st.querySelectorAll('*'), function(e){ return !e.children.length && /Entrega prevista para\s+\d/i.test(e.textContent); })[0];
    if (!alvo) return roda2(tl, st);
    var main = tl.closest('main') || document.body;
    if (!/mesmo dia para pedidos/i.test(main.textContent)) return;
    var passos = [].slice.call(tl.querySelectorAll('.app__timeline__step')), dt = '';
    ['Pagamento confirmado', 'Pedido realizado'].some(function(rot){
      return passos.some(function(s){ var l = s.querySelector('.app__timeline__step__label'), d = s.querySelector('.app__timeline__step__date'); if (l && d && l.textContent.indexOf(rot) >= 0 && /\d/.test(d.textContent)) { dt = d.textContent; return true; } return false; });
    });
    var p = le(dt); if (!p) return;
    alvo.textContent = texto(p);
  }
  /* 18/12: layout novo da Tray (etapa "Previsão de entrega" com a data embaixo, sem hora nas etapas). Pedido 61356 pago sexta 8h02 mostrava 21/12.
     A hora vem dos dados do pedido que a própria página já carregou (Vue). Sem hora, mostra "até DD/MM" com a data da Tray. */
  function hora_(){
    var ach = [], vis = 0;
    function anda(o, k, n){ if (!o || n > 6 || ++vis > 4000) return; if (typeof o === 'string') { var m = /(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})|(\d{2})\/(\d{2})\/(\d{4})\D{1,6}(\d{1,2})[:h](\d{2})/.exec(o); if (m) ach.push({k: k, d: m[1] ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(+m[8], +m[7] - 1, +m[6]), h: m[1] ? +m[4] + (+m[5]) / 60 : +m[9] + (+m[10]) / 60}); return; } if (typeof o !== 'object') return; for (var x in o) { if (/^_|^\$/.test(x)) continue; try { anda(o[x], k + '.' + x, n + 1); } catch (e) {} } }
    try { var r = document.querySelector('#app'); var v = r && r.__vue__; var st = v && v.$store && v.$store.state; anda(st && st.order ? st.order : st, '', 0); } catch (e) {}
    if (!ach.length) return null;
    var pag = ach.filter(function(a){ return /pay|pag|confirm/i.test(a.k); })[0];
    if (pag) return pag;
    ach.sort(function(a, b){ return (a.d - b.d) || (a.h - b.h); });
    return ach[0];
  }
  function roda2(tl, st){
    var lb = st.querySelector('.app__timeline__step__label'), dd = st.querySelector('.app__timeline__step__date');
    if (!lb || !dd || !/Previs/i.test(lb.textContent) || dd.getAttribute('data-cw') === dd.textContent) return;
    var main = tl.closest('main') || document.body;
    if (!/mesmo dia para pedidos/i.test(main.textContent)) return;
    var tr = le(dd.textContent); if (!tr) return;
    var p = hora_(), novo;
    if (p && p.h != null) { var dia = (util(p.d) && p.h < 12) ? p.d : prox(p.d); novo = p2(dia.getDate()) + '/' + p2(dia.getMonth() + 1) + '/' + dia.getFullYear(); if (lb.textContent.indexOf('à tarde') < 0) lb.textContent = 'Previsão de entrega (à tarde)'; }
    else novo = 'até ' + p2(tr.d.getDate()) + '/' + p2(tr.d.getMonth() + 1);
    dd.textContent = novo; dd.setAttribute('data-cw', novo);
  }
  window.cwPrevHora = hora_;
  var t; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(roda, 120); }).observe(document.documentElement, {childList: true, subtree: true, characterData: true});
  roda();
  window.cwPrevTeste = function(s){ var p = le(s); return p ? texto(p) : 'nao li a data'; };
})();

/* 08/12/2026 · Tela de pedidos (?pedidoscw): deixa as validades dos sabores de Validade Curta em window.cwVd,
   pra tag "CW Pedidos do site" escrever "vcto MM.AA" na linha do sabor da mensagem de separação. Fonte: site/validades.json. */
(function(){
  if (window.cwVdOn || !/pedidoscw/.test(location.search)) return; window.cwVdOn = 1;
  function pega(){ fetch('https://cwtrends.github.io/promos-de-sabado/site/validades.json?v=' + Math.floor(Date.now() / 6e5)).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){ if (d) window.cwVd = {v: d.v || {}, p: d.p || {}}; }).catch(function(){}); }
  pega(); setInterval(pega, 6e5);
})();

/* 08/12/2026 · Topo do computador: com a janela mais estreita o nome do cliente caia pra linha de baixo e sobrava so "Ola,".
   Agora mostra so o primeiro nome ("Ola, Juliano") e nunca quebra a linha. */
(function(){
  if (window.cwOlaOn) return; window.cwOlaOn = 1;
  var st = document.createElement('style');
  st.textContent = 'header .account .account-name,header .account .account-option{white-space:nowrap!important}header .account .account-name{overflow:hidden;text-overflow:ellipsis;max-width:150px}html.cwtp header .account .account-name,html.cwtp header .account .account-name *,html.cwtp header .account .account-option,html.cwtp header .account .account-option>a{color:#fff!important}html.cwtp header .account .account-option>a:hover{color:#0CFE00!important}';
  (document.head || document.documentElement).appendChild(st);
  function arruma(){
    var l = document.querySelectorAll('[data-customer="name"]');
    for (var i = 0; i < l.length; i++) {
      var s = l[i], t = (s.textContent || '').trim(); if (!t || s.getAttribute('data-cw1') === t) continue;
      var p = t.split(/\s+/)[0], n = p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
      s.textContent = n; s.setAttribute('data-cw1', n);
    }
  }
  var n = 0, iv = setInterval(function(){ arruma(); if (++n > 40) clearInterval(iv); }, 500);
  document.addEventListener('DOMContentLoaded', arruma);
})();

/* Promos de sábado do grupo (categoria 488) · 11/12/2026 v2 · 19/12 Adaptogen: ids 6690 a 6750
   Na página das promos e nos produtos "| Promo de Sábado": faixa do topo, linha de vantagens, nome sem "| Promo de Sábado",
   preço de antes e economia calculados do site, selo de brinde, banner da degustação, sem cashback e sem barra de frete grátis no carrinho. */
(function(){
  if (window.cwPsab) return; window.cwPsab = 2;
  /* 12/12 21h45: depois das 19h a página guardada pela Tray ainda mostrava os produtos. Passou do fim, esconde tudo e avisa. */
  var FIM = Date.parse('2026-12-19T22:00:00Z');
  if (Date.now() > FIM && /^\/promos-de-sabado-do-grupo/.test(location.pathname)) {
    var se = document.createElement('style');
    se.textContent = '.list-product,.products-list,.catalog-content,.showcase,#cw-ps-ch,.cw-ps-side,#cw-ps-ban,.pagination,.filter-block,.page-content .row,.product-form,#form_comprar,.product-container,.product-wrapper,.cw-ps-volta{display:none!important}'
      + '#cw-ps-fim{max-width:640px;margin:40px auto;padding:28px 22px;text-align:center;font-family:inherit;background:#F4F4F4;border-radius:14px}#cw-ps-fim b{display:block;font-size:22px;margin-bottom:8px;color:#111}#cw-ps-fim p{margin:0 0 16px;color:#444;font-size:15px}#cw-ps-fim a{display:inline-block;background:#111;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:700}';
    (document.head || document.documentElement).appendChild(se);
    var poe = function(){
      if (!document.body || document.getElementById('cw-ps-fim')) return;
      var d = document.createElement('div'); d.id = 'cw-ps-fim';
      d.innerHTML = '<b>As promos de sábado encerraram às 19h</b><p>Fica de olho no grupo, sábado que vem tem mais.</p><a href="/">Ver o site</a>';
      var alvo = document.querySelector('main') || document.querySelector('.page-content') || document.querySelector('.container') || document.body;
      var h = document.querySelector('header'); if (h && h.parentNode) h.parentNode.insertBefore(d, h.nextSibling); else alvo.insertBefore(d, alvo.firstChild);
      var a = document.querySelector('.top-header a'); if (a) a.textContent = 'Promos de sábado encerradas';
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poe); else poe();
    setTimeout(poe, 1500);
    return;
  }
  var TOPO = 'Promo de sábado, vale até 19h ou até acabar o estoque';
  var V = [
    ['Retire na loja', 'Pronto em até 2h, avisamos por e-mail'],
    ['Entrega na segunda à tarde', 'Curitiba e região. Outras cidades, opções no carrinho'],
    ['No Pix ou crédito à vista', 'Ou em até 6x no cartão'],
    ['Vale até 19h', 'Ou até acabar o estoque']
  ];
  var M = {"6690": {"de": 169.9}, "6692": {"de": 209.8}, "6694": {"de": 99.9}, "6696": {"de": 319.9}, "6698": {"de": 159.9}, "6700": {"de": 209.9}, "6702": {"de": 99.8}, "6704": {"de": 79.9}, "6706": {"de": 69.9}, "6708": {"de": 89.9}, "6710": {"de": 79.9}, "6712": {"de": 119.9}, "6714": {"de": 39.9}, "6716": {"de": 129.9}, "6718": {"de": 49.9}, "6720": {"de": 79.9}, "6722": {"de": 49.9}, "6724": {"de": 39.9}, "6726": {"de": 59.9}, "6728": {"de": 39.9}, "6730": {"de": 79.9}, "6732": {"de": 79.9}, "6734": {"de": 119.9}, "6736": {"de": 109.9}, "6738": {"de": 34.9}, "6740": {"de": 89.9}, "6742": {"de": 139.9}, "6744": {"g": "Pasta de Amendoim (600g)", "gv": 49.9}, "6746": {"de": 49.9}, "6748": {"de": 79.9}, "6750": {"g": "Regata Longline No More Treino Fofo ON OFF", "gv": 79.9}};
  var NC = {"6692": "Kit Gold Whey + Creatina Platinum", "6702": "Kit Creatina Flavor + Goma Cabelo, Pele e Unha", "6744": "100% Whey Nyer (1kg)", "6750": "Vasculor Sem Cafeína (300g)", "6742": "Energy Gel com Cafeína (cx 10)", "6704": "Dila Pump Sem Cafeína (318g)", "6730": "Joint Osteo Colágeno Tipo 2", "6732": "Multivitamínico Daily Formula", "6734": "Moranguete Pro Bar (cx 12)", "6736": "Bold Tube Mista (cx 12)", "6740": "Repositor Liquidz (cx 14)", "6748": "Vinagre de Maçã com B12 em Goma"};
  var BAN = 'https://assets-cdn.moda.app/mcp-exports/1f52308f-1754-44ab-85f9-eaf2f65effe6/vcrdt-7caaeb8348fe88fb4bac7ef19075464f/jpeg-r1-f0-w0-p2.jpeg?Expires=1831716000&KeyName=mpwa&Signature=wbAayb_p2sKgnQw2wcyTeExhJr8';
  var RX = /\s*\|\s*Promo de S.{1,2}bado\s*$/i;
  function R(v){ return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function cat(){ return /^\/promos-de-sabado-do-grupo\/?$/.test(location.pathname); }
  function idProd(){ var f = document.getElementById('form_comprar'), m = f && String(f.getAttribute('action') || '').match(/IdProd=(\d+)/); return m ? m[1] : ''; }
  function ehPromo(){
    if (/^\/promos-de-sabado-do-grupo/.test(location.pathname)) return true;
    return !!M[idProd()];
  }
  var st = document.createElement('style');
  st.textContent = 'html.cw-psab #cw-cb,html.cw-psab .cw-desc-frete{display:none!important}html.cw-psab-cart #cw-frete .cw-fg,html.cw-psab-cart .cw-frete .cw-fg,html.cw-psab-cart .cw-frete-modal,html.cw-psab-cart .cw-cup{display:none!important}'
    + 'html.cw-psab div.product .old-price-wrap,html.cw-psab div.product .cwBn-eco,html.cw-psab div.product .cwBn-de,html.cw-psab .product-form .cw-kit-de,html.cw-psab .product-form .cwBn-eco{display:none!important}'
    + '.cw-ps-de{font-size:13px;color:#888;margin:2px 0 2px}.cw-ps-de s{color:#999}.cw-ps-eco{display:inline-block;font-size:12px;font-weight:700;color:#1B5E20;background:#E8F5E9;border-radius:6px;padding:2px 8px;margin:2px 0 4px}'
    + '.cw-ps-g{display:block;background:#F2F2F2;border:1px solid #D9D9D9;color:#222;font-size:12px;line-height:1.3;padding:6px 8px;border-radius:8px;margin:0 0 8px;text-align:center}.cw-ps-g b{color:#111;font-weight:800}.cw-ps-g span{display:block;color:#555;font-weight:600;font-size:11px;margin-top:1px}.cw-ps-av{font-size:12px;color:#444;font-weight:600;margin:0 0 2px}'
    + '.product-form .cw-ps-g{position:static;display:inline-block;margin:6px 0;max-width:none;font-size:13px}'
    + 'html.cw-psab .rebuilded-price .price-avista-text:after{content:"\\25C6  Pix ou cr\\E9 dito \\E0  vista"!important}html.cw-psab div.product .rebuilded-price .price-avista-text:after{display:block;width:max-content;margin:4px auto 0}html.cw-psab .cw-ps-av{display:none!important}'
    + '#cw-ps-ban{margin:0 0 18px}#cw-ps-ban img{display:block;width:100%;height:auto;border-radius:10px}'
    /* 12/12 00h50: no celular o preço era cortado pela pílula ao lado; agora preço inteiro numa linha e a pílula embaixo */
    + 'html.cw-psab div.product .new-price-avista{flex-wrap:wrap!important;justify-content:center!important;row-gap:2px}html.cw-psab div.product .new-price-avista .price-avista{white-space:nowrap}html.cw-psab div.product .new-price-avista .price-avista-text{flex:0 0 100%;text-align:center}html.cw-psab div.product .rebuilded-price .price-avista-text:after{margin:2px auto 0!important;white-space:nowrap}';
  (document.head || document.documentElement).appendChild(st);
  function nomes(){
    [].forEach.call(document.querySelectorAll('div.product .product-name, h1, .product-name'), function(e){
      var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) { if (RX.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(RX, ''); }
    });
  }
  function selo(m){ var d = document.createElement('div'); d.className = 'cw-ps-g'; var b = document.createElement('b'); b.textContent = 'Ganhe ' + m.g; d.appendChild(b); if (m.gv) { var s = document.createElement('span'); s.textContent = 'Brinde de ' + R(m.gv); d.appendChild(s); } return d; }
  function avista(box){ if (box.parentNode.querySelector('.cw-ps-av')) return; var a = document.createElement('div'); a.className = 'cw-ps-av'; a.textContent = 'No Pix ou crédito à vista'; box.parentNode.insertBefore(a, box.nextSibling); }
  function linhaDe(m, box, pix){
    if (!m.de || !pix || m.de <= pix + 0.005) return;
    var d = document.createElement('div'); d.className = 'cw-ps-de'; d.innerHTML = 'de <s>' + R(m.de) + '</s> no Pix';
    var e = document.createElement('div'); e.className = 'cw-ps-eco'; e.textContent = 'Economiza ' + R(Math.round((m.de - pix) * 100) / 100);
    box.parentNode.insertBefore(d, box); box.parentNode.insertBefore(e, box);
  }
  function precoPix(root){ var p = root.querySelector('.price-avista'); return p ? Number(p.textContent.replace(/[^\d,]/g, '').replace(',', '.')) : 0; }
  function cards(){
    [].forEach.call(document.querySelectorAll('div.product[data-ga4-id]'), function(c){
      if (c.getAttribute('data-cwps')) return; var m = M[c.getAttribute('data-ga4-id')]; if (!m) return;
      var box = c.querySelector('.rebuilded-price'); if (!box) return;
      c.setAttribute('data-cwps', '1');
      linhaDe(m, box, precoPix(c));
      var pid = c.getAttribute('data-ga4-id'), nm0 = c.querySelector('.product-name'); if (NC[pid] && nm0) { nm0.textContent = NC[pid]; nm0.setAttribute('title', NC[pid]); }
      avista(box); if (m.g) { var nm = c.querySelector('.product-name'); if (nm) nm.parentNode.insertBefore(selo(m), nm); }
    });
  }
  function produto(){
    var f = document.querySelector('.product-form'); if (!f || f.getAttribute('data-cwps')) return;
    var m = M[idProd()]; if (!m) return; var box = f.querySelector('.rebuilded-price'); if (!box) return;
    f.setAttribute('data-cwps', '1'); linhaDe(m, box, precoPix(f)); avista(box);
    if (m.g) box.parentNode.insertBefore(selo(m), box);
    /* 18/12 19h40: aviso do "levando 2 ou mais" (desconto progressivo 32, 34 e 36 da Tray), aprovado pelo Juliano */
    var l2 = L2[idProd()];
    if (l2 && !document.getElementById('cw-l2')) {
      var d = document.createElement('div'); d.id = 'cw-l2';
      d.innerHTML = '<b>Levando 2 ou mais, ' + l2 + ' cada</b><span>No Pix ou crédito à vista. O valor aparece na hora do pagamento.</span>';
      box.parentNode.insertBefore(d, box.nextSibling);
    }
  }
  var L2 = {"6694": "R$ 79,90", "6696": "R$ 279,90", "6700": "R$ 179,90"};
  st.textContent += '#cw-l2{margin:10px 0 12px;padding:10px 12px;border:2px solid #1db954;border-radius:10px;background:#F1FBF4;color:#111;font-size:14px;line-height:1.35;max-width:420px;text-align:left}#cw-l2 b{display:block;font-size:15px;font-weight:800}#cw-l2 span{display:block;color:#444;font-size:12.5px;margin-top:2px}';
  function banner(){
    if (!cat() || document.getElementById('cw-ps-ban')) return;
    var l = document.querySelector('.list-product'); if (!l) return;
    var d = document.createElement('div'); d.id = 'cw-ps-ban'; var pc = document.createElement('picture'); var so = document.createElement('source'); so.media = '(max-width: 767px)'; so.srcset = 'https://assets-cdn.moda.app/mcp-exports/fc1afd65-d085-45a3-83ba-fa964360c106/vcrdt-634a94e157f87065463f75a5b164aea1/jpeg-r1-f0-w0-p1.jpeg?Expires=1831716000&KeyName=mpwa&Signature=hwSIxDUCDvzuJRqWCMJIuowUx1k'; pc.appendChild(so); var i = document.createElement('img'); i.src = BAN; i.alt = 'Último sábado do ano é Adaptogen, degustação das 10h às 14h'; pc.appendChild(i); d.appendChild(pc);
    l.parentNode.insertBefore(d, l);
  }

  var GR = [["Kits", ["6692", "6702"]], ["Compre & Ganhe", ["6744", "6750"]], ["Proteínas", ["6690", "6694", "6696", "6698", "6700"]], ["Hipercalóricos", ["6720"]], ["Creatinas", ["6746"]], ["Aminoácidos", ["6722", "6724"]], ["Pré Treinos", ["6704", "6706", "6708", "6710", "6712"]], ["Vitaminas e Saúde", ["6726", "6728", "6730", "6732", "6748"]], ["Gourmet", ["6734", "6736"]], ["Emagrecimento", ["6714", "6716", "6718"]], ["Corrida e Endurance", ["6738", "6740", "6742"]]], SEL = '';
  /* 12/12 00h49: categorias em bolinhas com foto, deslizando pro lado (opção B aprovada pelo Juliano) */
  var FOTO = {"Kits": "https://images.tcdn.com.br/img/img_prod/920697/180_kit_gold_whey_900g_creatina_platinum_300g_promo_1_20261218173405_3b2a415516a1.jpg", "Compre & Ganhe": "https://images.tcdn.com.br/img/img_prod/920697/180_compre_100_whey_1kg_e_ganhe_pasta_de_amendoim_600g_1_20261218173450_e6474d407b0a.jpg", "Proteínas": "https://images.tcdn.com.br/img/img_prod/920697/180_tasty_whey_900g_promo_de_sabado_6700_1_8cdce51830d0922763f912ebf4f796ed.jpg", "Hipercalóricos": "https://images.tcdn.com.br/img/img_prod/920697/180_massa_nitro_2_52kg_promo_de_sabado_6720_1_1340a3c38e9f8c4375de7be4ceb2007b.jpg", "Creatinas": "https://images.tcdn.com.br/img/img_prod/920697/180_creatina_7belo_300g_promo_de_sabado_6746_1_8cb4e815d887b59e0fd1f95d897da881.jpg", "Aminoácidos": "https://images.tcdn.com.br/img/img_prod/920697/180_glutamina_300g_promo_de_sabado_6722_1_c065fb5e24c0412045bfb95d60bd4de6.jpg", "Pré Treinos": "https://images.tcdn.com.br/img/img_prod/920697/180_insane_clown_pre_treino_350g_promo_de_sabado_6712_1_33688e83b23ab212724bf792c9b8fb3e.jpg", "Vitaminas e Saúde": "https://images.tcdn.com.br/img/img_prod/920697/180_joint_osteo_complex_colageno_tipo_2_60_caps_promo_de_sabado_6730_1_2b69fb7db339e91d047b99ef7a892e8e.jpg", "Gourmet": "https://images.tcdn.com.br/img/img_prod/920697/180_moranguete_pro_bar_45g_caixa_com_12_promo_de_sabado_6734_1_fd7805480e59d45c64827234c5da5dfa.jpg", "Emagrecimento": "https://images.tcdn.com.br/img/img_prod/920697/180_supercoffee_kopenhagen_220g_promo_de_sabado_6716_1_da656b8c2c036dab128200d97fbaca5f.jpg", "Corrida e Endurance": "https://images.tcdn.com.br/img/img_prod/920697/180_energy_gel_com_cafeina_40g_caixa_com_10_25g_carbo_promo_de_sabado_6742_1_245445a665288100c07603ac1e1d5436.jpg"};
  st.textContent += '#cw-ps-ch{display:flex;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;gap:14px;margin:0 0 16px;padding:6px 2px 4px}#cw-ps-ch::-webkit-scrollbar{display:none}'
    + '@media (max-width:767px){#cw-ps-ch{margin:0 -15px 16px;padding:6px 15px 4px}}'
    + '@media (min-width:768px){#cw-ps-ch{flex-wrap:wrap;overflow:visible;gap:8px}#cw-ps-ch a{flex:0 0 72px}}'
    + '#cw-ps-ch a{flex:0 0 74px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;font-size:12px;line-height:1.2;font-weight:700;color:#222;text-decoration:none;cursor:pointer}'
    + '#cw-ps-ch .ci{width:68px;height:68px;border-radius:50%;background:#fff;border:2px solid #e3e3e3;display:flex;align-items:center;justify-content:center;overflow:hidden;box-sizing:border-box}'
    + '#cw-ps-ch .ci img{width:54px;height:54px;object-fit:contain}#cw-ps-ch a.on .ci{border:3px solid #3ED90C}#cw-ps-ch a.on .tt{color:#000}'
    + '#cw-ps-ch .todas{font:800 20px/1 Montserrat,Arial,sans-serif;color:#000;background:#3ED90C;width:100%;height:100%;display:flex;align-items:center;justify-content:center}'
    + 'html.cw-psab-cat .filter-categories,html.cw-psab-cat [class*="filter"] [data-filter-name*="ategor"]{}';
  function filtra(g){
    SEL = g; var ids = null; GR.forEach(function(x){ if (x[0] === g) ids = x[1]; });
    [].forEach.call(document.querySelectorAll('div.product[data-ga4-id]'), function(c){
      var it = c.closest('.item') || c; it.style.display = (!ids || ids.indexOf(c.getAttribute('data-ga4-id')) >= 0) ? '' : 'none';
    });
    [].forEach.call(document.querySelectorAll('#cw-ps-ch a, .cw-ps-side a'), function(a){ a.classList.toggle('on', (a.getAttribute('data-g') || '') === g); });
  }
  function chips(){
    if (!cat() || document.getElementById('cw-ps-ch')) return;
    var ref = document.getElementById('cw-ps-ban') || document.querySelector('.list-product'); if (!ref) return;
    var d = document.createElement('div'); d.id = 'cw-ps-ch';
    var tot = 0; GR.forEach(function(x){ tot += x[1].length; });
    [['', tot, 'Todas']].concat(GR.map(function(x){ return [x[0], x[1].length, x[0]]; })).forEach(function(x){
      var a = document.createElement('a'); a.setAttribute('data-g', x[0]); a.setAttribute('data-n', x[1]);
      var ci = document.createElement('span'); ci.className = 'ci';
      if (x[0] && FOTO[x[0]]) { var im = document.createElement('img'); im.src = FOTO[x[0]]; im.alt = x[2]; im.loading = 'lazy'; ci.appendChild(im); }
      else { var td = document.createElement('span'); td.className = 'todas'; td.textContent = x[1]; ci.appendChild(td); }
      var tt = document.createElement('span'); tt.className = 'tt'; tt.textContent = x[2];
      a.appendChild(ci); a.appendChild(tt);
      a.addEventListener('click', function(e){ e.preventDefault(); filtra(x[0]); var l = document.querySelector('.list-product'); if (l && x[0]) l.scrollIntoView({behavior:'smooth', block:'start'}); });
      d.appendChild(a);
    });
    ref.parentNode.insertBefore(d, ref);
    var fb = document.querySelector('.filter-block-categories');
    if (fb && !document.querySelector('.cw-ps-side')) {
      var sd = document.createElement('section'); sd.className = 'filter-block cw-ps-side'; var h = document.createElement('h4'); h.className = 'filter-title'; h.textContent = 'Categorias'; sd.appendChild(h);
      [].forEach.call(d.querySelectorAll('a'), function(a0){ var a = document.createElement('a'); a.setAttribute('data-g', a0.getAttribute('data-g')); a.textContent = a0.querySelector('.tt').textContent; var sm = document.createElement('small'); sm.textContent = a0.getAttribute('data-n'); a.appendChild(sm); a.addEventListener('click', function(e){ e.preventDefault(); a0.click(); }); sd.appendChild(a); });
      fb.parentNode.insertBefore(sd, fb);
    }
    filtra('');
  }

  /* 11/12 noite: páginas 2+, links sem cache, menu do topo leva pros grupos da promo, botão de voltar */
  var VER = 'p' + Math.floor(Date.now() / 6e5);
  st.textContent += 'html.cw-psab-c .pagination,html.cw-psab .filter-block-categories{display:none!important}.cw-ps-side{margin:0 0 20px}.cw-ps-side a{display:flex;justify-content:space-between;padding:6px 2px;font-size:14px;color:#333;cursor:pointer;text-decoration:none;border-radius:6px}.cw-ps-side a.on{font-weight:800;color:#111;background:#f2f2f2;padding:6px 8px}.cw-ps-side a small{color:#999}#cw-ps-volta{position:fixed;left:12px;bottom:14px;z-index:9999;background:#111;color:#fff;font-weight:800;font-size:13px;padding:11px 16px;border-radius:24px;box-shadow:0 4px 14px rgba(0,0,0,.25);text-decoration:none}';
  var MENU = {'ofertas':'', 'compre & ganhe':'Compre & Ganhe', 'kits':'Kits', 'whey protein':'Proteínas', 'whey':'Proteínas', 'creatina':'Creatinas', 'pré treino':'Pré Treinos', 'vitaminas':'Vitaminas e Saúde', 'doces fit':'Gourmet', 'mais vendidos':''};
  var paginas = false;
  function maisPaginas(){
    if (paginas || !cat()) return; var pg = document.querySelector('.pagination'); if (!pg) return; paginas = true;
    var hrefs = []; [].forEach.call(pg.querySelectorAll('a[href*="pg="]'), function(a){ var h = a.getAttribute('href'); if (hrefs.indexOf(h) < 0) hrefs.push(h); });
    var l = document.querySelector('.list-product'); if (!l || !hrefs.length) return;
    document.documentElement.classList.add('cw-psab-c');
    hrefs.forEach(function(h){
      fetch(h + (h.indexOf('?') < 0 ? '?' : '&') + 'cwv=' + VER, {credentials:'same-origin'}).then(function(r){ return r.arrayBuffer(); }).then(function(b){ return new TextDecoder('iso-8859-1').decode(b); }) /* 11/12 noite: a página vem em ISO-8859-1; como texto UTF-8 os acentos viravam S\ufffdbado */.then(function(t){
        var d = new DOMParser().parseFromString(t, 'text/html'), lp = d.querySelector('.list-product'); if (!lp) return;
        [].forEach.call(lp.children, function(it){ var id = (it.querySelector('div.product[data-ga4-id]') || {getAttribute:function(){return '';}}).getAttribute('data-ga4-id'); if (id && !l.querySelector('div.product[data-ga4-id="' + id + '"]')) { var nv = document.importNode(it, true); [].forEach.call(nv.querySelectorAll('img[data-src]'), function(im){ im.src = im.getAttribute('data-src'); im.classList.remove('lazyload'); im.classList.add('lazyloaded'); }); [].forEach.call(nv.querySelectorAll('[data-srcset]'), function(im){ im.setAttribute('srcset', im.getAttribute('data-srcset')); }); l.appendChild(nv); } }); /* 11/12 19h20: fotos da página 2 vinham em branco (lazyload não pegava os cards novos) */
        tudo(); if (SEL) filtra(SEL);
      }).catch(function(){});
    });
  }
  function links(){
    [].forEach.call(document.querySelectorAll('a[href*="/promos-de-sabado-do-grupo/"]:not([data-cwv])'), function(a){ var h = a.getAttribute('href'); a.setAttribute('data-cwv', '1'); if (h.indexOf('cwv=') < 0) a.setAttribute('href', h + (h.indexOf('?') < 0 ? '?' : '&') + 'cwv=' + VER); });
    [].forEach.call(document.querySelectorAll('#cwNvUl a, #cwCh a'), function(a){
      var k = a.textContent.trim().toLowerCase(); if (!(k in MENU) || a.getAttribute('data-cwps')) return;
      a.setAttribute('data-cwps', '1'); a.setAttribute('href', '/promos-de-sabado-do-grupo?cwv=' + VER + (MENU[k] ? '#g=' + encodeURIComponent(MENU[k]) : ''));
      a.addEventListener('click', function(e){ if (cat()) { e.preventDefault(); filtra(MENU[k]); var l = document.querySelector('.list-product'); if (l) l.scrollIntoView({behavior:'smooth', block:'start'}); } });
    });
  }
  function hashGrupo(){ var m = location.hash.match(/g=([^&]+)/); if (m && cat()) { var g = decodeURIComponent(m[1]); if (SEL !== g) filtra(g); } }
  function volta(){
    try { if (ehPromo()) sessionStorage.setItem('cwPsabVeio', String(Date.now())); if (cat()) return; var t = +sessionStorage.getItem('cwPsabVeio') || 0; if (!t || Date.now() - t > 108e5) return; } catch(e){ return; }
    if (/^\/checkout/.test(location.pathname) || document.getElementById('cw-ps-volta')) return;
    var a = document.createElement('a'); a.id = 'cw-ps-volta'; a.href = '/promos-de-sabado-do-grupo?cwv=' + VER; a.textContent = '← Voltar pras promos de sábado'; (document.body || document.documentElement).appendChild(a);
  }
  function aplica(){
    volta();
    if (!ehPromo()) return;
    document.documentElement.classList.add('cw-psab');
    var a = document.querySelector('.top-header a'); if (a && a.textContent !== TOPO) a.textContent = TOPO;
    var it = document.querySelectorAll('#cwNvB .cwb-i');
    for (var i = 0; i < V.length && i < it.length; i++) {
      var b = it[i].querySelector('b'), s = it[i].querySelector('small');
      if (b && b.textContent !== V[i][0]) b.textContent = V[i][0];
      if (s && s.textContent !== V[i][1]) s.textContent = V[i][1];
    }
    /* 12/12 10h45: a faixa de vantagens do tema (a que aparece no celular) ainda dizia "Frete grátis acima de R$ 189,90" */
    [].forEach.call(document.querySelectorAll('.benefits-item'), function(bi, k){
      var t = bi.querySelector('.benefits-title p'), u = bi.querySelector('.benefits-subtitle p'), j = k % 5; if (j > 3) return;
      if (t && t.textContent !== V[j][0]) t.textContent = V[j][0];
      if (u && u.textContent !== V[j][1]) u.textContent = V[j][1];
    });
    nomes(); cards(); produto(); banner(); chips(); links(); maisPaginas(); hashGrupo(); if (SEL) filtra(SEL);
  }

  var TODOS = false;
  function troca(root, de, para){
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, l = [];
    while ((n = w.nextNode())) l.push(n);
    l.forEach(function(n){ var t = n.nodeValue; if (de.test(t) && t.indexOf(para) < 0) n.nodeValue = t.replace(de, para); });
  }
  function textoCarrinho(){
    var sb = document.querySelector('.plugoo-cart-preview-sidebar'); if (!sb) return;
    [].forEach.call(sb.querySelectorAll('a[href*="/promos-de-sabado-do-grupo/"]'), function(a){
      var it = a; for (var i = 0; i < 6 && it.parentElement && !/item|product/i.test(it.className || ''); i++) it = it.parentElement;
      troca(it, /\bno Pix\s*$/, 'no Pix ou crédito à vista'); troca(it, /\bno cartão\s*$/, 'no cartão em até 6x');
      var nm = it.querySelectorAll('*'); [].forEach.call(nm, function(e){ if (!e.children.length && RX.test(e.textContent)) e.textContent = e.textContent.replace(RX, ''); });
    });
    if (TODOS) { var ft = sb.querySelector('.cart-preview-footer') || sb; troca(ft, /no Pix\s*$/, 'no Pix ou crédito à vista'); }
  }

  /* 18/12 19h50: janela "Meu Carrinho" depois do Comprar. Produto da promo: "no Pix ou crédito à vista" (CSS, o texto é de outro script).
     Com levando 2 (desconto progressivo 32, 34, 36) mostra o total já com o desconto, na conta da Tray: (cartão − desconto) − 6%. */
  var L2P = {"6694": [95.64, 11.13], "6696": [308.40, 3.45], "6700": [202.02, 5.27]}, L2D = 0, L2T = 0, L2Q = {}, L2N = [[/Hit Protein/i, "6694"], [/Tasty Iso \(/i, "6696"], [/Tasty Whey/i, "6700"]];
  /* 19/12 10h30: com o levando 2 o carrinho mostra direto o valor final (linha e total), sem o valor sem desconto antes */
  st.textContent += '.cw-l2r .cw-pix-valor,.cw-l2r .cw-pix-txt{display:none!important}.cw-l2rv{display:block;color:#1a7f1a;font-weight:700;font-size:14px;line-height:1.25}.cw-l2rv small{display:block;font-size:11px;font-weight:400;color:#555}.cw-l2f .cw-pix-total,.cw-l2f .cw-pix-cartao{display:none!important}.cw-l2f #cw-l2-tot,.cw-l2f #cw-l2-tot2{font-size:18px;margin:0;font-weight:700;color:#1a7f1a;text-align:right}.cw-l2f #cw-l2-tot2 small{display:block;font-size:12px;font-weight:400;color:#555}.cw-l2r .cw-pix-cartao{display:none!important}.cw-l2f #cw-l2-tot small{display:block;font-size:12px;font-weight:400;color:#555}';
  st.textContent += 'tr.cw-ps-it .cw-pix-txt:after,html.cw-psab-todos .cart-preview-footer .cw-pix-total:after{content:" ou cr\\E9 dito \\E0  vista"}#cw-l2-tot{margin:6px 0 0;font-size:13px;font-weight:700;color:#1a7f1a;text-align:right}';
  function l2conta(L){
    var D = 0, Q = {}; L.forEach(function(x){ var k = String(x.Cart.product_id); if (L2P[k]) Q[k] = (Q[k] || 0) + (+x.Cart.quantity || 0); }); /* a Tray soma os sabores do mesmo produto */ Object.keys(Q).forEach(function(k){ var p = L2P[k]; if (Q[k] >= 2) D += Math.round(p[0] * Q[k] * p[1]) / 100; });
    L2Q = {}; Object.keys(Q).forEach(function(k){ if (Q[k] >= 2) L2Q[k] = 1; });
    L2D = Math.round(D * 100) / 100; L2T = Date.now(); modalPix();
  }
  function modalPix(){
    [].forEach.call(document.querySelectorAll('tr.cart-preview-item'), function(tr){ if (/Promo de S.{1,2}bado/i.test(tr.textContent) && !tr.classList.contains('cw-ps-it')) tr.classList.add('cw-ps-it'); });
    var sub = document.querySelector('.cart-preview-footer .cart-preview-subtotal'), e = document.getElementById('cw-l2-tot');
    function brl2(v){ return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
    [].forEach.call(document.querySelectorAll('tr.cart-preview-item'), function(tr){
      var td = tr.querySelector('.cart-preview-item-price-box'); if (!td) return; var v = td.querySelector('.cw-l2rv'), id = '';
      if (/Promo de S.{1,2}bado/i.test(tr.textContent)) L2N.forEach(function(x){ if (!id && x[0].test(tr.querySelector('.cart-preview-item-name') ? tr.querySelector('.cart-preview-item-name').textContent : '')) id = x[1]; });
      var ca = td.querySelector('.cw-pix-cartao'), mk = ca && ca.textContent.match(/R\$\s*([\d.]+,\d{2})/), k = mk ? +mk[1].replace(/\./g, '').replace(',', '.') : 0;
      var qt = tr.querySelector('.cart-preview-quantity-tag'), q = qt ? (+qt.textContent.trim() || 1) : 1;
      if (!id || !L2Q[id] || !k || !L2D) { td.classList.remove('cw-l2r'); if (v) v.remove(); return; }
      var f = Math.round(k * (1 - L2P[id][1] / 100) * 0.94 * 100) / 100, h = brl2(f) + ' no Pix ou crédito à vista<small>' + (q > 1 ? q + 'x ' + brl2(Math.round(f / q * 100) / 100) + ', ' : '') + 'com o levando 2</small>';
      if (!v) { v = document.createElement('span'); v.className = 'cw-l2rv'; var b = td.querySelector('b.block') || td; b.insertBefore(v, b.firstChild); }
      if (v.innerHTML !== h) v.innerHTML = h; td.classList.add('cw-l2r');
    });
    var sb = document.querySelector('.plugoo-cart-preview-sidebar');
    if (sb) {
      [].forEach.call(sb.querySelectorAll('.cart-preview-item'), function(it){
        var pr = it.querySelector('.price'); if (!pr) return; var v = pr.querySelector('.cw-l2rv'), id = '', nmE = it.querySelector('.name'), nm = nmE ? nmE.textContent : '';
        if (it.querySelector('a[href*="/promos-de-sabado-do-grupo/"]')) L2N.forEach(function(x){ if (!id && x[0].test(nm)) id = x[1]; });
        var ca = pr.querySelector('.cw-pix-cartao'), mk = ca && ca.textContent.match(/R\$\s*([\d.]+,\d{2})/), k = mk ? +mk[1].replace(/\./g, '').replace(',', '.') : 0;
        var qe = it.querySelector('.cart-preview-qtd'), q = qe ? (+qe.textContent.trim() || 1) : 1;
        if (!id || !L2Q[id] || !k || !L2D) { pr.classList.remove('cw-l2r'); if (v) v.remove(); return; }
        var f = Math.round(k * q * (1 - L2P[id][1] / 100) * 0.94 * 100) / 100, h = brl2(f) + ' no Pix ou crédito à vista<small>' + (q > 1 ? q + 'x ' + brl2(Math.round(f / q * 100) / 100) + ', ' : '') + 'com o levando 2</small>';
        if (!v) { v = document.createElement('span'); v.className = 'cw-l2rv'; pr.insertBefore(v, pr.firstChild); }
        if (v.innerHTML !== h) v.innerHTML = h; pr.classList.add('cw-l2r');
      });
      var vl = sb.querySelector('.total .value'), e2 = sb.querySelector('#cw-l2-tot2');
      if (vl) {
        var c2 = vl.querySelector('.cw-pix-cartao'), m2 = c2 && c2.textContent.match(/R\$\s*([\d.]+,\d{2})/);
        if (!L2D || !m2) { vl.classList.remove('cw-l2f'); if (e2) e2.remove(); }
        else {
          var C2 = +m2[1].replace(/\./g, '').replace(',', '.'), b2 = Math.round((C2 - L2D) * 100) / 100, p2 = Math.round((b2 - Math.round(b2 * 6) / 100) * 100) / 100;
          var t2 = brl2(p2) + ' no Pix ou crédito à vista<small>ou ' + brl2(b2) + ' no cartão em até 6x sem juros, já com o levando 2</small>';
          if (!e2) { e2 = document.createElement('div'); e2.id = 'cw-l2-tot2'; vl.appendChild(e2); }
          if (e2.innerHTML !== t2) e2.innerHTML = t2; vl.classList.add('cw-l2f');
        }
      }
    }
    if (!sub || !L2D) { if (e) e.remove(); if (sub) sub.classList.remove('cw-l2f'); return; }
    var c = sub.querySelector('.cw-pix-cartao'), m = c && c.textContent.match(/R\$\s*([\d.]+,\d{2})/); if (!m) return;
    var C = +m[1].replace(/\./g, '').replace(',', '.'), b = Math.round((C - L2D) * 100) / 100, px = Math.round((b - Math.round(b * 6) / 100) * 100) / 100;
    var t = brl2(px) + ' no Pix ou crédito à vista<small>ou ' + brl2(b) + ' no cartão em até 6x sem juros, já com o levando 2</small>';
    if (!e) { e = document.createElement('div'); e.id = 'cw-l2-tot'; sub.appendChild(e); }
    if (e.innerHTML !== t) e.innerHTML = t; sub.classList.add('cw-l2f');
  }
  try { var mpT = 0; new MutationObserver(function(){ if (mpT) return; mpT = setTimeout(function(){ mpT = 0; try { var ft = document.querySelector('.cart-preview-footer'), gv = document.querySelector('.plugoo-cart-preview-sidebar .total'); if (((ft && ft.getClientRects().length) || (gv && gv.getClientRects().length)) && Date.now() - L2T > 1500) chkL2(); modalPix(); } catch(e){} }, 150); }).observe(document.documentElement, {childList:true, subtree:true}); } catch(e){}
  var l2ult = 0;
  function chkL2(){
    if (Date.now() - l2ult < 1500) return; l2ult = Date.now();
    var el = document.querySelector('[data-session]'), s = el ? el.getAttribute('data-session') : ''; if (!s) return;
    fetch('/web_api/carts/' + encodeURIComponent(s) + '?n=' + Date.now(), {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(l){
      var L = (Array.isArray(l) ? l : []).filter(function(x){ return x && x.Cart; }), ok = function(x){ return /Promo de S.{1,2}bado/i.test(x.Cart.product_name || ''); };
      document.documentElement.classList.toggle('cw-psab-todos', L.length > 0 && L.every(ok)); l2conta(L);
    }).catch(function(){});
  }

  var CHK = null, chkT = 0;
  function chkCarrinho(){
    if (Date.now() - chkT < 3000) return; chkT = Date.now();
    var m = location.search.match(/session_id=([^&]+)/), sid = m ? decodeURIComponent(m[1]) : '';
    if (!sid) { try { sid = (window.cart && cart.session && cart.session()) || localStorage.getItem('cwSid') || ''; } catch(e){} }
    if (!sid) { CHK = false; return; }
    fetch('/web_api/carts/' + encodeURIComponent(sid) + '?n=' + Date.now(), {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(l){
      var L = (Array.isArray(l) ? l : []).filter(function(x){ return x && x.Cart; });
      var novo = L.some(function(x){ return M[x.Cart.product_id] || /\|\s*Promo de S.{1,2}bado/i.test(x.Cart.product_name || ''); });
      if (novo !== CHK) { CHK = novo; segunda(); }
    }).catch(function(){ CHK = false; });
  }
  /* Entrega na segunda-feira (tabela 38): só aparece se o carrinho tiver produto da promo de sábado */
  function segunda(){
    var temPromo;
    /* 12/12 11h40: no checkout o texto da própria opção ("promo de sábado") enganava a conferência. Agora vale só o carrinho de verdade (web_api). Sem resposta = esconde. */
    if (/^\/checkout/.test(location.pathname)) { chkCarrinho(); temPromo = CHK === true; }
    else temPromo = document.documentElement.classList.contains('cw-psab-cart');
    var w = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT), n, alvo = [];
    while ((n = w.nextNode())) if (/Entrega na segunda-feira/i.test(n.nodeValue)) alvo.push(n.parentElement);
    alvo.forEach(function(e){
      var c = e.closest('.cw-op, label, li, tr') || e;
      if (c.id === 'cw-frete' || c.classList.contains('cw-frete')) c = e;
      c.style.display = temPromo ? '' : 'none';
    });
  }
  var ult = 0;
  function carrinho(){
    if (Date.now() - ult < 1500) return; ult = Date.now();
    var el = document.querySelector('[data-session]'), s = el ? el.getAttribute('data-session') : '';
    if (!s) return;
    fetch('/web_api/carts/' + encodeURIComponent(s) + '?n=' + Date.now(), {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(l){
      var L = (Array.isArray(l) ? l : []).filter(function(x){ return x && x.Cart; }), ok = function(x){ return M[x.Cart.product_id] || /Promo de S[áa]bado/i.test(x.Cart.product_name || ''); };
      var tem = L.some(ok); TODOS = L.length > 0 && L.every(ok);
      document.documentElement.classList.toggle('cw-psab-cart', tem); textoCarrinho(); segunda();
    }).catch(function(){});
  }
  function tudo(){ try { aplica(); } catch(e){} }
  tudo(); cwCedo(tudo); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tudo);
  var t; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(function(){ tudo(); if (document.querySelector('#cw-frete, .cw-frete, .cw-frete-modal, .plugoo-cart-preview-sidebar')) { carrinho(); textoCarrinho(); } try { segunda(); } catch(e){} }, 120); }).observe(document.documentElement, {childList:true, subtree:true, characterData:true});
})();

/* 13/12/2026 · Aba "Compre & Ganhe" da faixa da home com TODOS os produtos (o código do GTM corta em 9 sorteados por dia)
   e o "Ver todos com brinde" indo pra /ofertas/ganhe-brindes (o link antigo /compre-e-ganhe-black-friday caía na home).
   Os que faltam são montados no mesmo modelo de card do GTM (classes cwod-), com Adicionar e escolha de sabor no card. */
(function(){
  var p = location.pathname.replace(/\/$/, ''); if (p !== '' && p !== '/index.php') return;
  if (window.cwCgTodosOn) return; window.cwCgTodosOn = 1;
  var URL_CG = '/ofertas/ganhe-brindes', LOJA = '0d2ginee';
  function esc(t){ var d = document.createElement('div'); d.textContent = t == null ? '' : String(t); return d.innerHTML.replace(/"/g, '&quot;'); }
  function brl(v){ return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function hoje(){ var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function caminho(u){ try { return new URL(u, location.href).pathname.replace(/\/$/, '').toLowerCase(); } catch(e){ return ''; } }
  function secao(){
    var t = document.querySelectorAll('.title-section');
    for (var i = 0; i < t.length; i++) if (/compre\s*&\s*ganhe/i.test(t[i].textContent)) { var a = t[i]; while (a && a.querySelectorAll('div.product[data-ga4-id]').length < 2) a = a.parentElement; return a; }
    return null;
  }
  function daSecao(s){
    var l = [], vis = {};
    [].forEach.call(s.querySelectorAll('div.product[data-ga4-id]'), function(d){
      var id = d.getAttribute('data-ga4-id'); if (vis[id]) return; vis[id] = 1;
      var a = d.querySelector('a[href]'), tj = d.querySelector('.cw-tarja'), m = tj && tj.textContent.match(/manda (.+?) junto/i), im = tj && tj.querySelector('img');
      l.push({id: id, path: a ? caminho(a.href) : '', brinde: tj ? {nome: m ? m[1] : 'brinde', img: im ? im.src : ''} : null});
    });
    return l;
  }
  function arrumaLinks(){ [].forEach.call(document.querySelectorAll('a[href*="compre-e-ganhe-black-friday"]'), function(a){ a.href = URL_CG; }); }
  function abaCg(){ return [].slice.call(document.querySelectorAll('.cwod-tabs .cwod-tab')).filter(function(b){ return b.getAttribute('data-k') === 'cg' || /compre\s*&\s*ganhe/i.test(b.textContent); })[0]; }
  function grade(){ return [].slice.call(document.querySelectorAll('.cwod-in .cwod-g')).filter(function(g){ return g.offsetParent; })[0] || null; }
  function produto(id){
    return fetch('/web_api/products/' + id, {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(d){
      var c = d && d.Product; if (!c || String(c.available) !== '1') return null;
      var cheio = +c.price || 0, pr = +c.promotional_price || 0, fim = String(c.end_promotion || ''), ini = String(c.start_promotion || '');
      var vale = pr > 0 && pr < cheio && (!fim || fim === '0000-00-00' || fim >= hoje()) && (!ini || ini === '0000-00-00' || ini <= hoje());
      var base = vale ? pr : cheio;
      return {id: c.id, nome: c.name, url: (c.url && (c.url.https || c.url.http)) || '#', img: ((c.ProductImage || [])[0] || {}).https || '', pix: Math.round(base * 0.94 * 100) / 100, cheio: cheio, promo: vale, cat: String(c.category_id || ''), kit: String(c.is_kit) === '1', off: vale ? Math.round((1 - Math.round(base * 0.94 * 100) / 100 / cheio) * 100) : 0, est: c.stock, vars: (c.Variant || []).map(function(v){ return v.id; })};
    }).catch(function(){ return null; });
  }
  function sabores(x){
    if (!x.vars.length) return Promise.resolve([]);
    return Promise.all(x.vars.map(function(v){
      return fetch('/web_api/products/variants/' + v, {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(d){
        var c = d && d.Variant; if (!c || String(c.available) === '0' || (c.stock != null && +c.stock <= 0)) return null;
        return {id: c.id, nome: (c.Sku || []).map(function(k){ return k.value; }).join(' / ') || 'Opção ' + v};
      }).catch(function(){ return null; });
    })).then(function(l){ return l.filter(Boolean); });
  }
  function envia(x, vid){
    try { (window.dataLayer = window.dataLayer || []).push({event:'cw_vitrine_add', cw_prod:x.id, cw_dia:0, cw_tipo:x.promo && !x.brinde ? 'destaque' : 'cg', cw_qtd:1}); } catch(e){}
    var f = document.createElement('form'); f.method = 'post'; f.action = '/loja/cartService.php?loja=' + LOJA + '&acao=incluir&IdProd=' + encodeURIComponent(x.id);
    function campo(n, v){ var i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v; f.appendChild(i); }
    if (vid) campo('variacao', vid); campo('quant', '1'); document.body.appendChild(f); f.submit();
  }
  function escolhe(card, x, ops){
    var v = card.querySelector('.cwod-p'); if (v) v.remove();
    var g = document.createElement('div'); g.className = 'cwod-p';
    g.innerHTML = '<div class="cwod-ph"><span>Qual sabor?</span><button type="button" class="cwod-pf" aria-label="Fechar">&times;</button></div><div class="cwod-ps">' + esc(x.nome) + '</div><div class="cwod-pl"></div>';
    var l = g.querySelector('.cwod-pl');
    ops.forEach(function(o){ var b = document.createElement('button'); b.type = 'button'; b.className = 'cwod-o'; b.textContent = o.nome; b.addEventListener('click', function(){ envia(x, o.id); }); l.appendChild(b); });
    g.querySelector('.cwod-pf').addEventListener('click', function(){ g.remove(); });
    card.appendChild(g);
  }
  function card(x, br){
    var c = document.createElement('div'); c.className = 'cwod-c cwcg-extra'; c.setAttribute('data-cwid', x.id);
    c.innerHTML = (br ? '<span class="cwod-tag">COM BRINDE</span>' : x.off >= 5 ? '<span class="cwod-off">-' + x.off + '%</span>' : '') + '<a class="cwod-im" href="' + esc(x.url) + '"><img class="cwod-f" src="' + esc(x.img) + '" alt="' + esc(x.nome) + '" loading="lazy">'
      + (br && br.img ? '<span class="cwod-br"><img alt="" src="' + esc(br.img) + '"></span>' : '') + '</a>'
      + '<a class="cwod-n" href="' + esc(x.url) + '">' + esc(x.nome) + '</a>'
      + (br ? '<div class="cwod-l br">+ ' + esc(br.nome) + '</div>' : '<div class="cwod-l">' + (x.off >= 5 ? '<s>' + brl(x.cheio) + '</s>' : '') + '</div>')
      + '<div class="cwod-px">' + brl(x.pix) + ' <small>no Pix</small></div><button type="button" class="cwod-b">Adicionar</button>';
    var b = c.querySelector('.cwod-b');
    b.addEventListener('click', function(){
      var t = b.textContent; b.disabled = true; b.textContent = 'Um segundo';
      sabores(x).then(function(l){ b.disabled = false; b.textContent = t;
        if (x.vars.length && !l.length) { location.href = x.url; return; }
        if (l.length <= 1) envia(x, l[0] && l[0].id); else escolhe(c, x, l);
      });
    });
    return c;
  }
  var ocupado = 0;
  function completa(){
    arrumaLinks();
    var t = abaCg(); if (!t || !t.classList.contains('on') || ocupado) return;
    var g = grade(); if (!g || g.getAttribute('data-cwcg') === '1') return;
    var cs = [].slice.call(g.querySelectorAll('.cwod-c:not(.cwod-v)'));
    if (!cs.length || g.querySelector('.cwod-sk')) return;
    var s = secao(); if (!s) return;
    var lista = daSecao(s), tem = {};
    cs.forEach(function(c){ var a = c.querySelector('a.cwod-n, a.cwod-im'); if (a) tem[caminho(a.href)] = 1; if (c.getAttribute('data-cwid')) tem['id:' + c.getAttribute('data-cwid')] = 1; });
    var falta = lista.filter(function(i){ return !tem[i.path] && !tem['id:' + i.id]; });
    g.setAttribute('data-cwcg', '1'); if (!falta.length) return;
    ocupado = 1;
    Promise.all(falta.map(function(i){ return produto(i.id).then(function(x){ return x ? card(x, i.brinde || {nome:'brinde', img:''}) : null; }); })).then(function(l){
      ocupado = 0;
      var ver = g.querySelector('.cwod-v');
      l.forEach(function(c){ if (c) g.insertBefore(c, ver || null); });
      arrumaLinks();
    }).catch(function(){ ocupado = 0; });
  }
  /* 23/12/2026 (Juliano: "dá pra deixar com mais destaques"): a 1a aba vinha com 5 a 7 produtos. Aqui entram os mais vendidos do site
     que estão em promoção valendo e com estoque, até fechar 16 cards. Lista em ordem de venda (pedidos de 08 a 23/12);
     quem sai da promoção ou zera sai sozinho e o próximo da lista entra. No máximo 3 por categoria. */
  var DEST = [1,861,4650,5196,837,5638,997,6140,3214,61,3,9,691,5978,457,5038,3418,463,859,4656,4654,5478,17,277,5142,4950,1905,2758,481,6520,6188,5762,6138,5936,6358,2053,5134,4846,3162,5422,4600,3056,623], DEST_MAX = 16, dLiga = 0;
  function destaques(){
    var t = document.querySelector('.cwod-tabs .cwod-tab[data-k="dia"]'); if (!t || !t.classList.contains('on') || dLiga) return;
    var g = grade(); if (!g || g.querySelector('.cwod-sk')) return;
    var cs = [].slice.call(g.querySelectorAll('.cwod-c')); if (!cs.length) return;
    dLiga = 1;
    var tem = {}, q = cs.length, cat = {}, i = 0;
    cs.forEach(function(c){ var a = c.querySelector('a.cwod-n, a.cwod-im'); if (a) tem[caminho(a.href)] = 1; });
    (function lote(){
      if (q >= DEST_MAX || i >= DEST.length) return;
      var ids = DEST.slice(i, i + 6); i += 6;
      Promise.all(ids.map(produto)).then(function(l){
        l.forEach(function(x){
          if (!x || q >= DEST_MAX || !x.promo || x.kit || x.off < 10 || (x.est != null && +x.est < 3) || tem[caminho(x.url)] || (cat[x.cat] || 0) >= 3) return;
          tem[caminho(x.url)] = 1; cat[x.cat] = (cat[x.cat] || 0) + 1; q++; g.appendChild(card(x, null));
        });
        g.dispatchEvent(new Event('scroll'));
        lote();
      });
    })();
  }
  var n = 0;
  function liga(){
    var f = document.querySelector('.cwod-in'); if (!f) { if (++n < 80) setTimeout(liga, 250); return; }
    completa(); destaques();
    var tm; new MutationObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ completa(); destaques(); }, 80); }).observe(f, {childList:true, subtree:true, attributes:true, attributeFilter:['class']});
  }
  arrumaLinks(); liga();
})();

/* 02/01/2027 (Juliano 9h17: "Temos bacio mesmo? Cadê a coqueteleira do whey?"): faixa "Ofertas de hoje" da home.
   1) produto com sabor e nenhum sabor à venda sai da faixa (o GTM só olha se o produto está ligado). Falhou a leitura = fica. 2) produto de Compre & Ganhe mostra o presente em qualquer aba (o GTM só põe se o card de baixo já tiver carregado).
   PRES = avulso: [página com o presente, nome, foto]. Trocou o presente: mudar aqui também. */
(function(){
  var p0 = location.pathname.replace(/\/$/, ''); if ((p0 !== '' && p0 !== '/index.php') || window.cwFaixaOn) return; window.cwFaixaOn = 1;
  var D = document, PRES = {"3": [6864, "Coqueteleira CW", "coqueteleira_cw_600ml_cwtrends_1721_2715_1_20261119223055_af5194340e95"], "3324": [6500, "2 Charge Bar", "charge_bar_nestl_45g_nutrata_1_20261119222428_c96ac5a8553f"], "6188": [6580, "Maltodextrina 1kg", "maltodextrina_1kg_body_action_1_20261119222418_4e4835408985"], "6200": [6536, "Coqueteleira Body Action", "coqueteleira_performance_600ml_body_action_1_20261119222332_e31b9924f76e"], "4652": [6012, "Sachê Isolate Protein", "isolate_protein_sach_30g_new_millen_1_20261119222454_ae5796431470"], "5618": [6444, "2 Creatine Protein Bar", "creatine_protein_bar_45g_dark_lab_1_20261119222506_e7749c0680e4"], "863": [6446, "2 Moranguete Pro Bar", "moranguete_pro_bar_45g_bel_chocolates_1_20261119222457_5f183299fad1"], "4472": [6564, "Strap CwTrends", "strap_no_more_treino_fofo_par_cwtrends_1_20261119222315_b6eebe9355d7"], "5482": [6576, "Camiseta Treino Fofo ON OFF", "camiseta_treino_fofo_on_off_cwtrends_1_20261119222318_8c0a1a9be35b"], "5758": [6584, "Camiseta Caveira Preta Dark Lab", "camiseta_caveira_preta_dry_fit_dark_lab_1_20261119222509_5e239e39ab3c"], "1905": [6678, "2 Liquidz", "repositor_de_eletrlitos_sach_5g_liquidz_1_20261119222516_e89d819086f9"], "5276": [6812, "Multivitamínico Nyer", "multivitamnico_60_cpsulas_nyer_nutrition_1_20261119222441_4ac0e41dc104"]}, ok = {};
  function temKit(k){ return ok[k] || (ok[k] = fetch('/web_api/products/' + k, {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(d){ var c = d && d.Product; return !!c && String(c.available) === '1' && +c.stock > 0; }).catch(function(){ return false; })); }
  function info(c){ var a = c.querySelector('a.cwod-n, a.cwod-im'); if (!a) return null; var h = ''; try { h = new URL(a.getAttribute('href'), location.href).pathname.replace(/\/$/, '').toLowerCase(); } catch(e){} return (window.cwEst || {})[h] || null; }
  var sb = {};
  function zerou(id){ return sb[id] || (sb[id] = fetch('/web_api/products/variants?product_id=' + id + '&limit=50', {credentials:'same-origin', priority:'low'}).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){ var l = d && d.Variants; return !!(l && l.length && l.every(function(v){ return v && v.Variant && String(v.Variant.available) === '0'; })); }).catch(function(){ return false; })); }
  function poe(c, g){
    if (c.querySelector('.cwod-br')) return; var im = c.querySelector('.cwod-im'), l = c.querySelector('.cwod-l'); if (!im) return;
    var s = D.createElement('span'); s.className = 'cwod-br'; var i = D.createElement('img'); i.alt = ''; i.src = 'https://images.tcdn.com.br/img/img_prod/920697/' + g[2] + '.jpg'; s.appendChild(i); im.appendChild(s);
    if (l) { l.className = 'cwod-l br'; l.textContent = '+ ' + g[1]; }
  }
  function run(){
    [].forEach.call(D.querySelectorAll('.cwod-g .cwod-c:not(.cwod-sk):not(.cwod-v)'), function(c){
      var x = info(c); if (!x) return;
      if (!x.kit && x.sab && !c.getAttribute('data-cwzer')) { c.setAttribute('data-cwzer', '1'); zerou(x.id).then(function(z){ if (z) c.remove(); }); }
      var g = !x.kit && PRES[x.id]; if (!g || c.getAttribute('data-cwpres')) return; c.setAttribute('data-cwpres', '1');
      if (!c.querySelector('.cwod-br')) temKit(g[0]).then(function(v){ if (v) poe(c, g); });
    });
  }
  var t = 0, n = 0; function agenda(){ if (!t) t = setTimeout(function(){ t = 0; run(); }, 120); }
  (function liga(){ var f = D.querySelector('.cwod-in'); if (!f) { if (++n < 120) setTimeout(liga, 250); return; } run(); new MutationObserver(agenda).observe(f, {childList:true, subtree:true}); var k = 0, iv = setInterval(function(){ run(); if (++k > 12) clearInterval(iv); }, 700); })();
})();

/* 13/12/2026 Pagina do kit: uma conta so, Pix com Pix (achados A07/A08 do cw-site).
   Some o "de R$" nativo da Tray (preco cheio no cartao), o riscado vira "Separados R$ X" no Pix,
   a % da foto passa a ser a economia real no Pix, e os campos de sabor ganham nome. */
(function(){
  /* 27/12: endereço com /kits-e-combos/ entrava direto no vai() antes de o formulário existir e desistia: ficava -21% e "de R$ 510,40". Agora sempre espera. */
  if (!document.querySelector('#form_comprar.is-kit li.tray-kit-item')) {
    var t0 = 0, w0 = setInterval(function(){ if (document.querySelector('#form_comprar.is-kit') && document.readyState !== 'loading') { clearInterval(w0); vai(); } else if (++t0 > 300) clearInterval(w0); }, 50);
  } else vai();
  function num(t){ t = String(t||'').replace(/[^\d,]/g,'').replace(',', '.'); return +t || 0; }
  function vai(){
    var f = document.querySelector('#form_comprar.is-kit'); if (!f) return;
    var st = document.createElement('style');
    st.textContent = '#form_comprar.is-kit > .new-old-price{display:none!important}'
      + '#form_comprar.is-kit .old-price-wrap .new-old-price,#form_comprar.is-kit .old-price-wrap .new-old-price span{text-decoration:none!important;color:#555!important;font-size:13px!important}'
      + '#form_comprar.is-kit .old-price-wrap .new-old-price s{color:#999;text-decoration:line-through!important}';
    document.head.appendChild(st);
    nomes();
    var n = 0, iv = setInterval(function(){ if (conta() || ++n > 40) clearInterval(iv); }, 250);
  }
  function conta(){
    var f = document.querySelector('#form_comprar.is-kit'), w = f && f.querySelector('.old-price-wrap'), sp = w && w.querySelector('.new-old-price span');
    if (!sp || !w.querySelector('.cw-eco')) return false;
    var sep = num(/Separados/.test(sp.textContent) ? sp.getAttribute('data-cwsep') : sp.textContent), pix = num((f.querySelector('.price-avista') || document.querySelector('.price-avista') || {}).textContent);
    if (!sep || !pix) return false;
    if (!/Separados/.test(sp.textContent)) { var vv = sp.textContent.trim(); sp.setAttribute('data-cwsep', vv); sp.innerHTML = 'Separados <s>' + vv + '</s>'; }
    if (!w.getAttribute('data-cwobs')) { w.setAttribute('data-cwobs', 1); new MutationObserver(function(){ var s2 = w.querySelector('.new-old-price span'); if (s2 && !/Separados/.test(s2.textContent)) conta(); }).observe(w, {childList:true, subtree:true, characterData:true}); }
    var tg = document.querySelector('.product-gallery .tag-discount'), pc = Math.floor((sep - pix) / sep * 100);
    if (tg) { if (pc >= 1) tg.textContent = '-' + pc + '%'; else tg.style.display = 'none'; }
    return true;
  }
  function nomes(){
    var li = [].slice.call(document.querySelectorAll('li.tray-kit-item')); if (!li.length) return;
    var nm = li.map(function(l){ return ((l.querySelector('.tray-kit-name') || {}).textContent || '').trim().replace(/\s+-\s+[^-]+$/, ''); });
    var iguais = nm.every(function(x){ return x === nm[0]; });
    var ord = ['1\u00ba', '2\u00ba', '3\u00ba', '4\u00ba', '5\u00ba', '6\u00ba'];
    li.forEach(function(l, i){
      var tt = l.querySelectorAll('.varTit'); if (!tt.length) return;
      [].forEach.call(tt, function(t){
        if (!/^\s*sabor\s*:?\s*$/i.test(t.textContent)) return;
        var pal = /^whey\b/i.test(nm[i]) ? 'whey' : 'item'; t.textContent = iguais ? 'Sabor do ' + (ord[i] || (i + 1) + '\u00ba') + ' ' + pal + ':' : 'Sabor do ' + nm[i] + ':';
      });
    });
  }
})();

/* 13/12/2026 Janela "Meu Carrinho" (achado A03 do cw-site): botao principal "Ir para o pagamento",
   "Continuar comprando" vira link discreto. */
(function(){
  var st = document.createElement('style');
  st.textContent = '.modal.cart-preview .botao-continuar-comprando,.modal.cart-preview .botao-continuar-comprando .botao-commerce-img{background:none!important;border:0!important;box-shadow:none!important;color:#555!important;text-decoration:underline!important;font-weight:500!important;text-transform:none!important;padding-left:0!important;padding-right:0!important}'
    + '.modal.cart-preview .botao-prosseguir-compra .botao-commerce-img{text-transform:none!important;font-size:15px!important;font-weight:700!important;padding-left:22px!important;padding-right:22px!important}';
  document.head.appendChild(st);
  function txt(){
    [].forEach.call(document.querySelectorAll('.modal.cart-preview .botao-prosseguir-compra .botao-commerce-img'), function(e){ if (e.textContent.trim() !== 'Ir para o pagamento') e.textContent = 'Ir para o pagamento'; });
    [].forEach.call(document.querySelectorAll('.modal.cart-preview .botao-continuar-comprando .botao-commerce-img'), function(e){ if (e.textContent.trim() !== 'Continuar comprando') e.textContent = 'Continuar comprando'; });
  }
  txt();
  var tm; new MutationObserver(function(){ clearTimeout(tm); tm = setTimeout(txt, 60); }).observe(document.body || document.documentElement, {childList:true, subtree:true});
})();

/* 13/12/2026 Busca que entende o cliente (achado A06 do cw-site): busca generica por tipo de produto
   vai direto pra categoria certa. Marca e nome de produto continuam na busca normal. */
(function(){
  if (!/\/loja\/busca\.php/.test(location.pathname)) return;
  var q = (new URLSearchParams(location.search).get('palavra_busca') || '');
  var n = q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[-_.,;:!?]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!n) return;
  var M = [
    [/^(creatina )?(gummy|gummies|goma|gomas|em goma|de goma)( de creatina)?$|^creatina (gummy|gummies|goma|gomas|em goma|de goma)$|^gomas? de creatina$/, '/aminoacidos/creatina/creatina-gummy'],
    [/^(creatina )?creapure$/, '/creapure'],
    [/^(whey )?(isolado|isolada|iso)( whey)?$|^whey protein isolado$|^proteina isolada$/, '/whey-protein/proteina-isolada'],
    [/^whey (concentrado|concentrada)$|^whey protein concentrado$/, '/whey-protein/proteina-concentrada'],
    [/^(whey )?(zero lactose|sem lactose)$/, '/whey-protein/proteina-zero-lactose'],
    [/^(proteina vegetal|whey vegano|whey vegetal|proteina vegana|vegano|vegana)$/, '/proteina-vegetal'],
    [/^(pre treino|pretreino|pre workout|preworkout)$/, '/pre-treino'],
    [/^(pre treino |pretreino )?sem cafeina$/, '/pre-treino/pre-treino-sem-cafeina'],
    [/^(barra de proteina|barras de proteina|barra proteica|barrinha|barrinhas|barrinha de proteina|barra)$/, '/gourmet/barra-de-proteina'],
    [/^(termogenico|termogenicos|queimador|queimador de gordura)$/, '/emagrecimento-e-definicao/termogenicos'],
    [/^(colageno|colagenos)$/, '/saude-e-bem-estar/colageno'],
    [/^(omega 3|omega3|omega)$/, '/vitaminas-e-minerais/omega-3'],
    [/^(multivitaminico|multivitaminicos|multi vitaminico|polivitaminico)$/, '/vitaminas-e-minerais/multivitaminico'],
    [/^(hipercalorico|hipercaloricos|mass gainer|massa muscular)$/, '/ganho-de-massa/hipercalorico']
  ];
  for (var i = 0; i < M.length; i++) if (M[i][0].test(n)) {
    try { (window.dataLayer = window.dataLayer || []).push({event: 'cw_busca_atalho', cw_busca_termo: n, cw_busca_destino: M[i][1]}); } catch (e) {}
    location.replace(M[i][1]);
    return;
  }
})();
}

/* 13/12: a tag do GTM "brinde kit off" ainda liga o Insane Clown (1905) ao kit antigo 6552 (2 Saltz, desligado)
   e por isso esconde a tarja de brinde dele. O brinde certo é o kit 6678 (2 Liquidz). Aqui tira o 1905 dessa regra. */
(function(){
  if (window.cwFixBrKit) return; window.cwFixBrKit = 1;
  var CERTO = {'3': 6864, '1905': 6678, '6188': 6580}; /* 26/12: Massa Nitro agora ganha a Maltodextrina Body Action (kit 6580); a tag 77 do GTM ainda aponta pro 6508 */
  function limpa(){
    var s = document.getElementById('cw-br-kit-off'); if (!s || s.getAttribute('data-cw-fix')) return;
    s.setAttribute('data-cw-fix','1');
    var regras = s.textContent.split('{'); if (regras.length < 2) return;
    var sel = regras[0].split(','), resto = '{' + regras.slice(1).join('{');
    var fo = document.getElementById('form_comprar'), pg = fo && (String(fo.getAttribute('action') || '').match(/IdProd=(\d+)/) || [])[1]; /* 01/01/2027: na página do próprio produto, o aviso do presente também volta */
      var fica = sel.filter(function(x){ if (pg && CERTO[pg] && /^\s*(#cwtk-aviso|a\.cw-of-p)\s*$/.test(x)) return false; for (var id in CERTO) if (x.indexOf('data-ga4-id="' + id + '"') >= 0) return false; return true; });
    s.textContent = fica.length ? fica.join(',') + resto : '';
  }
  var n = 0, iv = setInterval(function(){ limpa(); if (++n > 40) clearInterval(iv); }, 250);
  try { new MutationObserver(limpa).observe(document.head, {childList: true}); } catch(e) {}

/* 13/12/2026 Selo "Tem presente escondido nesse ..." sem cortar o nome do brinde (achado A10 do cw-site) */
(function(){
  var st = document.createElement('style');
  st.textContent = '.cw-of-selo,.cw-of-selo *{white-space:normal!important;text-overflow:clip!important;overflow:visible!important}';
  (document.head || document.documentElement).appendChild(st);
})();
})();

/* 27/12 (Juliano 22h, "pode alterar sim, pela API"): faixa do grupo acima do rodapé (banner_footer_img do tema) vira a do Massa Nitro.
   A Tray não deixa gravar no tema pela API (PUT /themes dá 401), então a imagem vem do nosso repositório. Vale em todas as páginas.
   Quando a imagem for trocada no tema, este bloco para sozinho (só mexe se achar grupo_whey_2012). */
(function(){
  if (window.cwGrupoFx2712) return; window.cwGrupoFx2712 = 1;
  var NOVO = 'https://cwtrends.github.io/promos-de-sabado/site/banners/grupo_massanitro_2712.jpg';
  function troca(){ [].forEach.call(document.querySelectorAll('img[src*="grupo_whey_2012"],img[data-src*="grupo_whey_2012"]'), function(i){ i.setAttribute('src', NOVO); if (i.getAttribute('data-src')) i.setAttribute('data-src', NOVO); i.removeAttribute('srcset'); i.setAttribute('alt', 'O Massa Nitro saiu R$ 20 mais barato no grupo de ofertas'); }); }
  var vistos = [];
  function liga(){ [].forEach.call(document.querySelectorAll('img[src*="grupo_whey_2012"],img[data-src*="grupo_whey_2012"],img[src*="grupo_massanitro_2712"]'), function(i){ if (vistos.indexOf(i) >= 0) return; vistos.push(i); new MutationObserver(troca).observe(i, {attributes:true, attributeFilter:['src','data-src','srcset']}); }); troca(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liga); else liga();
  window.addEventListener('load', liga);
})();

/* 23/12: a Tray guarda a home por até 4 h, então banner trocado no tema demora pra todo mundo ver. Aqui o banner velho vira o certo na hora:
   até 19h de 23/12 "A loja só descansa depois das 19h"; depois disso o do recesso. Apagar este bloco em 05/01. */
(function(){
  var p = location.pathname.replace(/\/$/, ''); if (p !== '' && p !== '/index.php') return;
  var A = Date.now(), V = Date.parse('2027-01-05T00:00:00-03:00'); if (A >= V) return;
  /* 26/12 (Juliano 18h17): banner da praia com a regata. A Tray não deixa trocar banner pela API, então a imagem vem do nosso repositório. */
  var RX = /(amigo_kit|amigosecreto|natal7_provocacao|verao_juice|hoje19|recesso)_(desk|mob)_\w+\.jpg/, NOVO = 'https://cwtrends.github.io/promos-de-sabado/site/banners/praia399_';
  function troca(){ [].forEach.call(document.querySelectorAll('.banner-home img'), function(i){ var s = i.getAttribute('src') || '', m = s.match(RX); if (!m) return; i.setAttribute('src', NOVO + m[2] + '_2612c.jpg'); i.setAttribute('alt', 'Compre a partir de R$ 399,90 e ganhe uma regata'); i.removeAttribute('srcset'); var a = i.closest('a'); if (a) a.href = '/ofertas'; }); }
  troca(); if (document.readyState === 'loading') { var o = new MutationObserver(troca); o.observe(document.documentElement, {childList:true, subtree:true}); document.addEventListener('DOMContentLoaded', function(){ troca(); o.disconnect(); }); }
})();

/* 01/01/2027 (Juliano 19h02): banner "Ano novo, promo nova" no lugar da praia, de 04/01 14h (Juliano 01/01 22h31) até 31/01. Ver antes: ?cwjan=1. Apagar quando o banner estiver trocado no tema. */
(function(){
  var p = location.pathname.replace(/\/$/, ''); if (p !== '' && p !== '/index.php') return;
  var A = Date.now(); if (!/[?&]cwjan=1/.test(location.search) && (A < Date.parse('2027-01-04T14:00:00-03:00') || A >= Date.parse('2027-02-01T00:00:00-03:00'))) return;
  function troca(){ [].forEach.call(document.querySelectorAll('.banner-home img, .banner-home source'), function(i){ ['src', 'data-src', 'srcset', 'data-srcset'].forEach(function(k){ var m = (i.getAttribute(k) || '').match(/praia399_(desk|mob)/); if (m) i.setAttribute(k, 'https://cwtrends.github.io/promos-de-sabado/site/banners/jan399_' + m[1] + '_0401.jpg'); else return; if (i.tagName === 'IMG') { i.setAttribute('alt', 'Ano novo, promo nova. Nas compras a partir de R$ 399,90 a regata vai de presente'); var a = i.closest('a'); if (a) a.href = '/ofertas'; } }); }); }
  troca(); var o = new MutationObserver(troca); o.observe(document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'data-src', 'srcset']}); window.addEventListener('load', function(){ troca(); setTimeout(function(){ o.disconnect(); }, 4000); });
  if (document.readyState === 'complete') setTimeout(function(){ o.disconnect(); }, 4000);
})();

/* 14/12 (Juliano): kits de Natal de goma, colágeno, ômega, pasta e barras não aparecem na página de Kits (/ofertas/kits-e-combos). 23/12: a aba Amigo secreto acabou. */
(function(){
  if (window.cwKitsSoAmigo) return; window.cwKitsSoAmigo = 1;
  if (!/^\/ofertas\/kits-e-combos\/?$/.test(location.pathname)) return;
  var FORA = ['6586','6588','6590','6596','6598','6600','6602','6606','6610'];
  var sel = FORA.map(function(id){ return 'li.item:has(div.product[data-ga4-id="' + id + '"])'; }).join(',');
  var st = document.createElement('style'); st.textContent = sel + '{display:none!important}'; document.head.appendChild(st);
})();

/* 14/12 (Juliano): acerto do menu "Todas as categorias" (o menu nasce no tema, js/personalizacao.js).
   Hipercalórico sai de Pré Treino e vai pra coluna nova Ganho de Massa. Endurance sai de Emagrecimento e vai pra Pré Treino.
   Veganos sai de Emagrecimento e vai pra Proteínas. Cafeína fica em Emagrecimento e aparece também em Pré Treino.
   Quando alguém acertar a lista COLS no tema, este bloco não faz nada (só mexe se achar os links no lugar antigo). */
(function(){
  if (window.cwMenuFix1412) return; window.cwMenuFix1412 = 1;
  function fix(){
    var cols = document.querySelector('#cwMg .cw-cols'); if (!cols) return false;
    if (cols.getAttribute('data-fix1412')) return true; cols.setAttribute('data-fix1412', '1');
    function col(h){ var d = cols.children; for (var i = 0; i < d.length; i++){ var a = d[i].querySelector('a.cw-h'); if (a && a.getAttribute('href') === h) return d[i]; } return null; }
    function lk(c, h){ if (!c) return null; var as = c.querySelectorAll('a'); for (var i = 0; i < as.length; i++) if (as[i].getAttribute('href') === h && !/cw-h/.test(as[i].className)) return as[i]; return null; }
    function novo(t, h, c){ var a = document.createElement('a'); a.textContent = t; a.href = h; if (c) a.className = c; return a; }
    var pro = col('/whey-protein'), pre = col('/pre-treino'), ema = col('/emagrecimento-e-definicao');
    var hip = lk(pre, '/ganho-de-massa/hipercalorico'), end = lk(ema, '/endurance'), veg = lk(ema, '/suplementos-veganos');
    if (pre){
      if (!lk(pre, '/emagrecimento-e-definicao/cafeina')) pre.appendChild(novo('Cafeína', '/emagrecimento-e-definicao/cafeina'));
      if (end) pre.appendChild(end);
    }
    if (pro && veg) pro.appendChild(veg);
    // 17/12 (Juliano): Sachês de whey tinham sumido do menu. Entram em Proteínas, logo depois do Whey Hidrolisado.
    if (pro && !lk(pro, '/whey-protein/monodose')) { var hid = lk(pro, '/whey-protein/proteina-hidrolisada'), sa = novo('Sachês e Doses Avulsas', '/whey-protein/monodose'); if (hid && hid.nextSibling) pro.insertBefore(sa, hid.nextSibling); else pro.appendChild(sa); }
    if (!col('/ganho-de-massa')){
      var g = document.createElement('div');
      g.appendChild(novo('Ganho de Massa', '/ganho-de-massa', 'cw-h'));
      g.appendChild(hip || novo('Hipercalórico', '/ganho-de-massa/hipercalorico'));
      g.appendChild(novo('Pré Hormonal', '/ganho-de-massa/testo-booster'));
      cols.insertBefore(g, ema || null);
    }
    return true;
  }
  var n = 0, iv = setInterval(function(){ if (fix() || ++n > 60) clearInterval(iv); }, 250);
  // 17/12 (Juliano): em meia tela o menu cortava (linha de cima e os botões de objetivo). Agora encolhe e quebra linha.
  try { var st = document.createElement('style'); st.textContent =
    '#cwMg .cw-ob{flex-wrap:wrap!important;row-gap:8px}' +
    '@media (max-width:1279px){#cwMg .cw-cols{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px 16px!important}}' +
    '@media (max-width:1279px){html.cwtd #cwNvUl{gap:10px!important;overflow:visible!important}html.cwtd #cwNvUl>li>a{font-size:11.5px!important;letter-spacing:0!important}html.cwtd #cwNvUl>li.cw-o>a{padding:0 10px}}' +
    '@media (max-width:1099px){html.cwtd #cwNvUl>li:has(>a[href$="/mais-vendidos"]),html.cwtd #cwNvUl>li:has(>a[href$="/gourmet"]),html.cwtd #cwNvUl>li:has(>a[href$="/vitaminas-e-minerais"]){display:none!important}}' +
    '@media (max-width:899px){html.cwtd #cwNvUl>li:has(>a[href$="/pre-treino"]),html.cwtd #cwNvUl>li:has(>a[href$="/aminoacidos/creatina"]){display:none!important}}';
    document.head.appendChild(st); } catch (e) {}
})();

/* 14/12 (Juliano): 2 Protein Crush (6514) não tem economia contra o avulso (os dois saem a R$ 119,90 cada, igual ao avulso).
   O que ele ganha é a camiseta. Troca qualquer "Economiza/Economize" desse kit pela frase certa e esconde o riscado do kit. */
(function cwCrush1412(){
  var TX = 'R$ 119,90 cada + camiseta de presente';
  function ehCrush(el){ var c = el.closest('[data-ga4-id="6514"], li.item, .product'); if (!c) return false; if (c.getAttribute('data-ga4-id') === '6514' || c.querySelector('[data-ga4-id="6514"]')) return true; var a = c.querySelector('a[href*="2-protein-crush-900g"]'); return !!a; }
  function roda(){
    if (!/2-protein-crush/.test(location.pathname) && !document.querySelector('[data-ga4-id="6514"], a[href*="2-protein-crush-900g"]')) return;
    if (/2-protein-crush-900g-under-labz/.test(location.pathname)) { [].forEach.call(document.querySelectorAll('.cw-eco, .cwBn-eco, .cwB-eco'), function(e){ if (e.textContent !== TX) e.textContent = TX; }); }
    [].forEach.call(document.querySelectorAll('.cw-eco, .cwBn-eco, .cwB-eco, .cwod-eco'), function(e){ if (ehCrush(e) && e.textContent !== TX) e.textContent = TX; });
    [].forEach.call(document.querySelectorAll('[data-ga4-id="6514"] .new-old-price, [data-ga4-id="6514"] .cwod-l s'), function(s){ s.style.display = 'none'; });
  }
  roda(); var n = 0, iv = setInterval(function(){ roda(); if (++n > 40) clearInterval(iv); }, 500);
  try { var tq = 0; new MutationObserver(function(){ if (!tq) tq = setTimeout(function(){ tq = 0; roda(); }, 60); }).observe(document.documentElement, {childList: true, subtree: true}); } catch (e) {}
})();


/* 14/12/2026 · Página de produto: aviso de prazo colado no botão Comprar (dossiê dos concorrentes, item 4).
   Regra (Juliano, 25/11): pago até 12h de dia útil chega no mesmo dia, à tarde, em Curitiba e região
   (São José dos Pinhais, Pinhais, Colombo, Almirante Tamandaré). Depois das 12h, próximo dia útil.
   Sem sábado, domingo, feriado e recesso (mesma lista FER do módulo da página do pedido). Hora sempre de Brasília.
   Não aparece em produto sem estoque (sem botão Comprar) nem em "Promo de Sábado" (sai na segunda). */
(function(){
  if (window.cwHojeOn) return; window.cwHojeOn = 1;
  var FER = ['2026-12-24', '2026-12-25', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-04', '2027-03-26', '2027-04-21', '2027-05-01', '2027-05-27', '2027-09-07', '2027-09-08', '2027-10-12', '2027-11-02', '2027-11-15', '2027-11-20', '2027-12-25'];
  var SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function p2(n){ return (n < 10 ? '0' : '') + n; }
  function iso(d){ return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function util(d){ var w = d.getDay(); return w > 0 && w < 6 && FER.indexOf(iso(d)) < 0; }
  var fBR;
  function agoraBR(){
    var o = {}, f = fBR = fBR || new Intl.DateTimeFormat('en-US', {timeZone: 'America/Sao_Paulo', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'});
    f.formatToParts(new Date()).forEach(function(x){ o[x.type] = +x.value; });
    return {d: new Date(o.year, o.month - 1, o.day), h: o.hour, m: o.minute};
  }
  function texto(n){
    n = n || agoraBR();
    if (window.cwRecesso && window.cwRecesso() === 'H') return 'Na loja, dá pra comprar hoje até 19h. Pelo site, o seu pedido <b>sai a partir de 05/01</b>.';
    if (window.cwRecesso && window.cwRecesso() === 'B') return 'A loja está em recesso. O seu pedido <b>sai a partir de 05/01</b>.';
    if (util(n.d) && n.h < 12) {
      var falta = (12 * 60) - (n.h * 60 + n.m), fh = Math.floor(falta / 60), fm = falta % 60;
      var resto = fh ? fh + 'h' + (fm ? p2(fm) : '') : fm + ' min';
      return 'Pague até 12h e <b>receba hoje à tarde</b> em Curitiba e região. Faltam ' + resto + '.';
    }
    var x = new Date(n.d.getFullYear(), n.d.getMonth(), n.d.getDate() + 1);
    while (!util(x)) x.setDate(x.getDate() + 1);
    var am = new Date(n.d.getFullYear(), n.d.getMonth(), n.d.getDate() + 1);
    var q = iso(x) === iso(am) ? 'amanhã à tarde, ' + p2(x.getDate()) + '/' + p2(x.getMonth() + 1) : SEM[x.getDay()] + ' à tarde, ' + p2(x.getDate()) + '/' + p2(x.getMonth() + 1);
    return 'Pague hoje e <b>receba ' + q + '</b>, em Curitiba e região.';
  }
  window.cwHojeTeste = function(ano, mes, dia, h, m){ return texto({d: new Date(ano, mes - 1, dia), h: h, m: m || 0}).replace(/<\/?b>/g, ''); };
  var st = document.createElement('style');
  st.textContent = '.cw-hoje{display:flex;gap:8px;align-items:flex-start;margin:10px 0 4px;padding:9px 12px;border:1px solid #cfe9cc;border-left:4px solid #1f9d16;border-radius:8px;background:#f3fbf2;color:#1d2a1c;font-size:13px;line-height:1.4}.cw-hoje svg{flex:0 0 18px;margin-top:1px}.cw-hoje b{color:#137a0d}';
  (document.head || document.documentElement).appendChild(st);
  var ICO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1f9d16" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="6" width="14" height="11" rx="1"/><path d="M15 9h4l3 3v5h-7z"/><circle cx="6" cy="18.5" r="1.8"/><circle cx="18" cy="18.5" r="1.8"/></svg>';
  function poe(){
    var b = document.getElementById('button-buy'); if (!b || !b.offsetParent) return;
    var h1 = document.querySelector('h1'); if (h1 && /promo de s[áa]bado/i.test(h1.textContent)) return;
    var box = b.closest('.tray-buy-button'); if (!box) return;
    var el = document.querySelector('.cw-hoje');
    if (!el) { el = document.createElement('div'); el.className = 'cw-hoje'; box.parentNode.insertBefore(el, box.nextSibling); }
    var t = ICO + '<span>' + texto() + '</span>';
    if (el.cwT !== t) { el.cwT = t; el.innerHTML = t; }
  }
  var n = 0, iv = setInterval(function(){ poe(); if (++n > 20) { clearInterval(iv); setInterval(poe, 60000); } }, 500);
  document.addEventListener('DOMContentLoaded', poe);
})();

// Texto curto no topo das categorias por necessidade (14/12). O tema nao mostra o campo "description" da categoria.
(function(){
  if (window.cwCatTopoOn) return; window.cwCatTopoOn = 1;
  var T = {
    '/whey-protein/proteina-zero-lactose': 'Pra quem passa mal com leite e não quer ficar sem proteína. Aqui tem whey zero lactose e proteína da carne, que não leva leite. Zero lactose não é o mesmo que sem leite: quem tem alergia à proteína do leite deve ficar com a proteína da carne.',
    '/whey-protein/proteina-3w': 'Whey 3W junta concentrado, isolado e hidrolisado na mesma dose. Costuma ter mais sabor que o isolado e sai mais barato por dose.',
    '/whey-protein/proteina-isolada': 'Whey isolado tem mais proteína por dose e menos lactose, gordura e carboidrato que o concentrado. É o escolhido por quem sente desconforto com o whey comum ou está secando.',
    '/whey-protein/pronto-para-beber': 'Bebida proteica que já vem pronta, é só abrir e tomar. Vai na bolsa, na mochila ou na lancheira e garante a proteína do lanche.',
    '/creapure': 'Creapure é a creatina com o selo da fabricante alemã AlzChem, conhecida pelo controle de qualidade. A dose é a mesma de qualquer creatina, 3g por dia, todo dia.',
    '/pre-treino/pre-treino-com-cafeina': 'Pré treino com cafeína é pra quem quer disposição e foco do começo ao fim do treino. Toma uns 30 minutos antes e não junta com outro estimulante no mesmo dia.'
  };
  var t = T[location.pathname.replace(/\/+$/, '')]; if (!t) return;
  var st = document.createElement('style');
  st.textContent = '.cw-cat-topo{margin:6px 0 14px;font-size:14px;line-height:1.5;color:#333;max-width:900px}';
  (document.head || document.documentElement).appendChild(st);
  function poe(){
    if (document.querySelector('.cw-cat-topo')) return true;
    var info = document.querySelector('.catalog-header .catalog-info'); if (!info) return false;
    var p = document.createElement('p'); p.className = 'cw-cat-topo'; p.textContent = t;
    info.parentNode.insertBefore(p, info.nextSibling); return true;
  }
  if (!poe()) { var n = 0, iv = setInterval(function(){ if (poe() || ++n > 40) clearInterval(iv); }, 250); document.addEventListener('DOMContentLoaded', poe); }
})();

/* 17/12 (Juliano): a Black acabou, mas a busca do site ainda mostrava "Black Friday" em "Ofertas da semana" (tag do GTM).
   Este bloco troca, em qualquer lugar da página, link e texto da Black pelos de hoje. Ofertas, Kits e Compre & Ganhe. */
(function(){
  if (window.cwSemBlack1712) return; window.cwSemBlack1712 = 1;
  var URL = [[/\/kits-black-friday\/?$/, '/ofertas/kits-e-combos'], [/\/compre-e-ganhe-black-friday\/?$/, '/ofertas/ganhe-brindes'], [/\/black-friday(\/black-week)?\/?$/, '/ofertas']];
  var TXT = { 'black friday': 'Ofertas', 'black week': 'Ofertas', 'ver a black week': 'Ver as ofertas', 'ver tudo da black week': 'Ver todas as ofertas' };
  function roda(){
    var as = document.querySelectorAll('a[href*="black-friday"]');
    for (var i = 0; i < as.length; i++){ var a = as[i], h = a.getAttribute('href') || '';
      for (var j = 0; j < URL.length; j++) if (URL[j][0].test(h)) { a.setAttribute('href', h.replace(URL[j][0], URL[j][1])); break; }
      var t = (a.textContent || '').trim().toLowerCase(); if (TXT[t] && a.children.length === 0) a.textContent = TXT[t]; }
  }
  roda();
  try { var ag = 0; new MutationObserver(function(){ if (ag) return; ag = 1; setTimeout(function(){ ag = 0; roda(); }, 30); }).observe(document.documentElement, {childList: true, subtree: true}); } catch (e) {}
})();

/* 17/12 (Juliano): "não dá mais pra procurar por marcas". O menu antigo tinha Marcas; o menu novo (Todas as categorias) não.
   Linha "Compre por marca" embaixo das colunas, com Dux e Adaptogen primeiro. As páginas de marca da Tray são /slug. */
(function(){
  if (window.cwMarcas1712) return; window.cwMarcas1712 = 1;
  var M = [['Dux Human Health','dux-nutrition'],['Adaptogen','adaptogen'],['3VS Nutrition','3vs-nutrition'],['Atlhetica Nutrition','atlhetica-nutrition'],['Bel Chocolates','bel-chocolates'],['Bio Sport','bio-sport'],['Black Skull','black-skull'],['Body Action','body-action'],['Bold Snacks','bold-snacks'],['Caffeine Army','caffeine-army'],['Canibal Inc.','canibal'],['Dark Lab','dark-lab'],['Darkness','darkness'],['Demons Lab','demons-lab'],['Dr. Peanut','dr-peanut'],['Elemento Puro','elemento-puro'],['Forday','forday'],['FTW','ftw'],['Goalmy Gummies','goalmy-gummies'],['Integralmedica','integralmedica'],['La Ganexa','la-ganexa'],['Liquidz','liquidz'],['Max Titanium','max-titanium'],['Mrs. Taste','mrs-taste'],['New Millen','new-millen'],['Nutrata','nutrata'],['Nyer Nutrition','nyer-nutrition'],['Optimum Nutrition','optimum-nutrition-'],['Power Supplements','power-supplements'],['Probiótica','probiotica'],['Puravida','puravida'],['Shark Pro','shark-pro'],['Trustfuel','trustfuel'],['Under Labz','under-labz'],['Universal Nutrition','universal-nutrition'],['Vitafor','vitafor'],['XPRO Nutrition','xpro-nutrition'],['Z2 Foods','z2-foods']];
  function poe(){
    var c = document.querySelector('#cwMg .container'); if (!c) return false; if (document.getElementById('cwMk')) return true;
    var d = document.createElement('div'); d.id = 'cwMk';
    var t = document.createElement('a'); t.className = 'cw-h'; t.textContent = 'Compre por marca'; t.href = 'javascript:void(0)'; d.appendChild(t);
    var w = document.createElement('div'); w.className = 'cwmk-l';
    M.forEach(function(m){ var a = document.createElement('a'); a.href = '/' + m[1]; a.textContent = m[0]; w.appendChild(a); });
    d.appendChild(w); c.appendChild(d);
    var st = document.createElement('style'); st.textContent = '#cwMk{margin-top:20px;padding-top:16px;border-top:1px solid #eee}#cwMk .cw-h{cursor:default}#cwMk .cwmk-l{display:flex;flex-wrap:wrap;gap:6px 18px}#cwMk .cwmk-l a{font:500 13px Montserrat,Arial,sans-serif;color:#444;text-decoration:none;padding:3px 0}#cwMk .cwmk-l a:hover{color:#000;text-decoration:underline}';
    document.head.appendChild(st); return true;
  }
  var n = 0, iv = setInterval(function(){ if (poe() || ++n > 60) clearInterval(iv); }, 250);
})();

/* 17/12 (Juliano): Compre & Ganhe do Hit + Bacio di Latte desligado (a barra acabou). Esconde o banner da home que levava pra ele.
   Pra esconder outro banner de kit que acabou, é só pôr um pedaço do endereço dele na lista. */
(function(){
  var FORA = ['hit-protein-adaptogen-900g-bacio-di-latte-pistache'];
  function roda(){ [].forEach.call(document.querySelectorAll('.banners-grid a, .banner a'), function(a){ var h = a.getAttribute('href') || '';
    for (var i = 0; i < FORA.length; i++) if (h.indexOf(FORA[i]) >= 0) { var it = a.closest('.item') || a; it.style.display = 'none'; } }); }
  roda(); var n = 0, iv = setInterval(function(){ roda(); if (++n > 20) clearInterval(iv); }, 300);
})();

/* 17/12/2026 · Tela de compra do Painel dentro do site (?pedidoscw=compra): sem a faixa do Google e sem pedir o PIN de novo.
   O GTM interno abre um iframe do Painel; aqui ele passa a abrir a tela ?compra. */
(function(){
  if (window.cwCompraOn || !/[?&]pedidoscw=compra(&|$)/.test(location.search)) return; window.cwCompraOn = 1;
  var U = 'https://script.google.com/a/macros/cwtrends.com.br/s/AKfycbz4cquj4eWCITVkb6rUt0XpiiefHRCBV1kn8SRwUwH3Jc_xCYg0yqytHesfrhsTeKb_/exec?compra';
  var t0 = Date.now(), feito = 0;
  var ti = setInterval(function(){
    var f = [].slice.call(document.querySelectorAll('iframe')).filter(function(x){ return /AKfycbz4cquj/.test(x.src || ''); })[0];
    if (f) { if (f.src !== U) f.src = U; feito = 1; clearInterval(ti); return; }
    if (Date.now() - t0 > 4000 && !feito) { clearInterval(ti);
      var n = document.createElement('iframe'); n.src = U; n.allow = 'clipboard-write';
      n.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;background:#fff';
      document.body.appendChild(n); document.title = 'Comprar · Painel CW'; }
  }, 150);
})();

/* 22/12/2026 · Selo "Validade MM/AAAA" na foto do card (categoria, busca, home), em cima da foto pra não empurrar o preço. Datas em site/validades.json (p e c). */
(function(){
  if (window.cwValCardOn) return; window.cwValCardOn = 1;
  var D = null, st = document.createElement('style');
  st.textContent = 'div.product .image{position:relative}.cw-vcard{position:absolute;left:8px;top:8px;z-index:3;font-size:11px;font-weight:700;line-height:1.2;color:#fff;background:#C2410C;border-radius:5px;padding:3px 7px;pointer-events:none}@media(max-width:768px){.cw-vcard{font-size:10px;left:5px;top:5px;padding:2px 5px}}';
  document.head.appendChild(st);
  function poe(){ if (!D) return; [].forEach.call(document.querySelectorAll('div.product[data-ga4-id]:not([data-cwvcd])'), function(c){
    var i = c.getAttribute('data-ga4-id'), dt = (D.p && D.p[i]) || (D.c && D.c[i]), im = c.querySelector('.image'); if (!im) return; c.setAttribute('data-cwvcd', '1'); if (!dt) return;
    var s = document.createElement('span'); s.className = 'cw-vcard'; s.textContent = 'Validade ' + dt.replace('/', '/20'); im.appendChild(s); }); }
  fetch('https://cwtrends.github.io/promos-de-sabado/site/validades.json?v=' + Math.floor(Date.now() / 6e5)).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){ D = d; poe(); }).catch(function(){});
  var t; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(poe, 250); }).observe(document.documentElement, {childList:true, subtree:true});
})();

/* 22/12/2026 · Página do produto: a Tray guarda a página e continua mostrando sabor que já zerou. Aqui o sabor da lista de validade (validades.json, chave v)
   some se a API pública disser que ele está indisponível. E o "de R$ X" riscado some se for menor ou igual ao preço de hoje. */
(function(){
  if (window.cwSaborZeradoOn) return; window.cwSaborZeradoOn = 1;
  var V = null, S = {}, L = null;
  var st = document.createElement('style'); st.textContent = '#form_comprar li.cw-zerado{display:none!important}'; document.head.appendChild(st);
  function n(t){ var m = String(t || '').replace(/\./g, '').match(/(\d+),(\d{2})/); return m ? +(m[1] + '.' + m[2]) : 0; }
  function some(li){ if (!li.classList.contains('cw-zerado')) li.classList.add('cw-zerado');
    var r = li.querySelector('input');
    if (li.classList.contains('selecionada') || (r && r.checked)) { /* nao escolhe outro sabor pelo cliente: volta pra "Escolha o sabor" */
      if (r) r.checked = false; li.classList.remove('selecionada', 'cwsel'); var cx = li.closest('ul'), h = document.querySelector('#form_comprar #selectedVariant'), v = document.querySelector('#form_comprar .varTit');
      if (li.closest('form.is-kit')) { h = v = null; while (cx && cx.id !== 'form_comprar' && !h) { cx = cx.parentElement; if (cx) { h = cx.querySelector('[data-id="selectedVariant"]'); v = cx.querySelector('.varTit'); if (cx.querySelectorAll('[data-id="selectedVariant"]').length > 1) { h = v = null; break; } } } }
      if (h) h.value = ''; if (v) v.innerHTML = 'Escolha o <b>sabor</b>'; } }
  function ve(){ var f = document.getElementById('form_comprar'); if (!f) return;
    /* 23/12: vale pra todos os sabores, nao so os da lista de validade. 1 leitura por produto; item de kit que nao vier nela e lido um a um. */
    var P = f.getAttribute('data-id'); if (P && L === null) { L = 1; fetch('/web_api/products/variants?product_id=' + P + '&limit=50').then(function(r){ return r.json(); }).then(function(d){
      (d.Variants || []).forEach(function(x){ var v = x.Variant || {}; S[v.id] = String(v.available) === '0' ? 0 : 1; }); L = 2; ve(); }).catch(function(){ L = 2; ve(); }); }
    if (L === 2) [].forEach.call(f.querySelectorAll('li[data-id], li[class*="variacao-"]'), function(li){ var id = li.getAttribute('data-id') || (li.className.match(/variacao-(\d+)/) || [])[1]; if (!/^\d+$/.test(id || '')) return;
      if (S[id] === 0) return some(li); if (S[id] !== undefined) return; S[id] = 1;
      fetch('/web_api/products/variants/' + id).then(function(r){ return r.json(); }).then(function(d){ if (d && d.Variant && String(d.Variant.available) === '0') { S[id] = 0; ve(); } }).catch(function(){}); });
    var a = f.querySelector('.new-old-price'), p = f.querySelector('.new-price-avista .price-avista, .price-avista'); if (a && p) { var x = n((a.querySelector('span') || a).textContent), y = n(p.textContent), q = x > 0 && y > 0 && x <= y / 0.94 + 0.02; if ((a.style.display === 'none') !== q) a.style.display = q ? 'none' : ''; } }
  fetch('https://cwtrends.github.io/promos-de-sabado/site/validades.json?v=' + Math.floor(Date.now() / 6e5)).then(function(r){ return r.ok ? r.json() : {}; }).then(function(d){ V = (d && d.v) || {}; ve(); }).catch(function(){});
  var t; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(ve, 200); }).observe(document.documentElement, {childList:true, subtree:true}); ve();
  [1000, 1800, 2800, 4000, 6000].forEach(function(x){ setTimeout(ve, x); }); /* outra tag pode marcar o sabor zerado depois */
})();

/* 22/12: ficha rapida da descricao com a foto principal de hoje (a da descricao ficava no sabor antigo, ate zerado) */
(function () {
  if (window.cwFichaFotoOn) return; window.cwFichaFotoOn = 1;
  function vai() {
    var og = document.querySelector('meta[property="og:image"]'), im = document.querySelector('.cwb-fx-i img');
    if (!og || !og.content || !im || !document.querySelector('.product-form .product-variants .lista_radios li')) return;
    if (im.src !== og.content && /img_prod/.test(og.content)) { im.removeAttribute('srcset'); im.src = og.content; }
  }
  var n = 0, t = setInterval(function () { vai(); if (++n > 12) clearInterval(t); }, 500); vai();
})();

// Ficha da loja física pro Google (dados estruturados Store), em todas as páginas (22/12)
(function(){
  if (window.cwLojaLdOn) return; window.cwLojaLdOn = 1;
  try {
    var ld = {
      "@context": "https://schema.org",
      "@type": "Store",
      "@id": "https://www.cwtrends.com.br/#loja",
      "name": "CwTrends Suplementos",
      "url": "https://www.cwtrends.com.br/",
      "image": "https://images.tcdn.com.br/img/img_prod/920697/gold_standard_2_27kg_optimum_nutrition_447_1_c4e8104954e021175a3cc520cc348a62.jpeg",
      "telephone": "+55 41 99979-8599",
      "priceRange": "$$",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Av. Anita Garibaldi, 1874, Boa Vista",
        "addressLocality": "Curitiba",
        "addressRegion": "PR",
        "postalCode": "82200-540",
        "addressCountry": "BR"
      },
      "areaServed": { "@type": "City", "name": "Curitiba" },
      "openingHoursSpecification": [
        { "@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday"], "opens": "09:00", "closes": "19:00" },
        { "@type": "OpeningHoursSpecification", "dayOfWeek": "Saturday", "opens": "09:00", "closes": "15:00" }
      ],
      "specialOpeningHoursSpecification": [
        { "@type": "OpeningHoursSpecification", "validFrom": "2026-12-24", "validThrough": "2027-01-04", "opens": "00:00", "closes": "00:00" }
      ],
      "sameAs": [
        "https://www.instagram.com/cwtrends_suplementos",
        "https://www.facebook.com/cwtrends",
        "https://www.youtube.com/channel/UCODq8wZYkcAEsgpHikdkOWg"
      ]
    };
    var s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'cw-loja-ld';
    s.text = JSON.stringify(ld);
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();

/* 23/12: estrelas no card da vitrine (Juliano). Nota de site/dados/estrelas.json, lida do Lily 5x por dia (robos/estrelas.py). Produto sem avaliação não mostra nada. */
(function(){
  if (window.cwEstCard || /^\/(checkout|admin)/.test(location.pathname)) return; window.cwEstCard = 1;
  var D = null, st = document.createElement('style');
  st.textContent = '.cw-est{display:flex;align-items:center;justify-content:center;gap:4px;height:18px;margin:3px 0 0;font-size:12px;color:#555;line-height:1}.cw-est i{font-style:normal;position:relative;display:inline-block;color:#ddd;letter-spacing:1px;font-size:14px}.cw-est i:before{content:"\\2605\\2605\\2605\\2605\\2605"}.cw-est i b{position:absolute;left:0;top:0;overflow:hidden;white-space:nowrap;color:#F5A623;font-weight:400}.cw-est i b:before{content:"\\2605\\2605\\2605\\2605\\2605"}';
  function poe(){ if (!D) return; [].forEach.call(document.querySelectorAll('div.product[data-ga4-id]:not([data-cwest])'), function(c){
    c.setAttribute('data-cwest', '1'); var v = D[c.getAttribute('data-ga4-id')], n = c.querySelector('.product-name'), t = c.querySelector('.product-rating'); if (!n) return;
    /* a linha antiga da Tray e o Lily têm as MESMAS avaliações (importadas em 18/12): uma linha só, com a contagem maior, nunca a soma */
    if (t) { var q = parseInt((t.textContent.match(/\((\d+)\)/) || [])[1], 10) || 0, a = t.querySelectorAll('.icon.active').length; if (q && a && (!v || q > v[1])) v = [a, q]; if (v) t.style.setProperty('display', 'none', 'important'); }
    if (!v) return;
    var e = document.createElement('div'); e.className = 'cw-est'; e.setAttribute('aria-label', 'Nota ' + String(v[0].toFixed(1)).replace('.', ',') + ' de 5, ' + v[1] + (v[1] === 1 ? ' avaliação' : ' avaliações'));
    e.innerHTML = '<i><b style="width:' + Math.round(v[0] / 5 * 100) + '%"></b></i><span>(' + v[1] + ')</span>'; n.parentNode.insertBefore(e, n.nextSibling); }); }
  function vai(){ (document.head || document.documentElement).appendChild(st); fetch('https://cwtrends.github.io/promos-de-sabado/site/dados/estrelas.json?' + Math.floor(Date.now() / 36e5)).then(function(r){ return r.json(); }).then(function(j){ D = j; poe(); setInterval(poe, 1200); }).catch(function(){}); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vai); else vai();
})();

/* 23/12: aviso de kit na janela "Meu Carrinho" mais claro (Juliano: "que estranho essa forma de ver isso"). A tag CW ofertas monta e faz a troca; aqui só o texto:
   quanto custa levar 2, sabores curtos e um botão só. Se o cliente já tem os 2, a troca tira os 2 avulsos (antes tirava 1 e ficava com 3). */
(function(){
  if (window.cwKitAviso || /^\/(checkout|admin)/.test(location.pathname)) return; window.cwKitAviso = 1;
  var K = {}, st = document.createElement('style');
  st.textContent = '.modal.cart-preview a.cw-of-m[data-cwk] .cw-of-ambos{display:none!important}.modal.cart-preview a.cw-of-m[data-cwk] .cw-of-t1{font-size:15px}.modal.cart-preview a.cw-of-m[data-cwk] .cw-of-t2 b{font-weight:700;color:#111}.modal.cart-preview a.cw-of-m[data-cwk] .cw-of-sab-l>span:first-child{font-weight:400!important}.modal.cart-preview a.cw-of-m[data-tam] .cw-of-sab{display:none!important}';
  function R(v){ return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function preco(id){ return K[id] || (K[id] = fetch('/web_api/products/' + id).then(function(r){ return r.json(); }).then(function(j){ var p = j.Product || {}, m = String(p.payment_option || '').match(/R\$\s*([\d.]+,\d{2})/); if (m) return parseFloat(m[1].replace(/\./g, '').replace(',', '.')); var c = +p.price, o = +p.promotional_price; return Math.round((o > 0 && o < c ? o : c) * 94) / 100; }).catch(function(){ K[id] = null; return 0; })); }
  /* id do kit: vem no link (IdProd ou número no fim) ou na lista de kits que a tag CW ofertas guarda */
  function kitId(a){ var h = String(a.getAttribute('href') || ''), m = h.match(/IdProd=(\d+)/) || h.split(/[?#]/)[0].match(/-(\d{4,})\/?$/); if (m) return m[1]; try { var p = h.replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0].replace(/\/$/, ''), k = (JSON.parse(localStorage.getItem('cwOfKits') || '{}').v || []).filter(function(x){ return String(x.path || x.url || '').replace(/^https?:\/\/[^/]+/, '').replace(/\/$/, '') === p; })[0]; return k ? String(k.id) : ''; } catch (e) { return ''; } }
  function sess(){ try { return window.cart.session(); } catch (e) { return ''; } }
  function carr(){ return fetch('/web_api/carts/' + sess(), { credentials: 'same-origin' }).then(function(r){ return r.json(); }).then(function(a){ return (a || []).map(function(x){ return x.Cart; }); }); }
  function arruma(){
    var a = document.querySelector('.modal.cart-preview.in a.cw-of-m'); if (!a) return; var bt = a.querySelector('.cw-of-bt'); if (!bt) return;
    [].forEach.call(a.querySelectorAll('.cw-of-sab-l'), function(l, i, L){ var s = l.firstElementChild, u = l.lastElementChild, m = s && s.textContent.match(/^Sabor do (.+?): (.+)$/); if (m && L.length > 1 && a.getAttribute('data-cwk') === 'n') s.textContent = (i + 1) + 'º sabor: ' + m[2]; if (u && /^trocar /.test(u.textContent)) u.textContent = 'trocar'; });
    if (a.getAttribute('data-cwk') || !/^Trocar pelo kit$/.test(bt.textContent)) return;
    var t1 = a.querySelector('.cw-of-t1'), t2 = a.querySelector('.cw-of-t2'), id = kitId(a); if (!t1 || !t2 || !id) return;
    var x = t1.textContent, m = x.match(/^Levando (\d+) (.+?) (?:vem (.+) de presente|(sai mais barato|no kit ganha presente).*)$/), extra = t2.textContent.replace(/\. (Os outros itens|Sai só).*$/, ''), tem = /Sai só 1 unidade/.test(t2.textContent);
    a.setAttribute('data-cwk', m ? 'n' : 'k');
    preco(id).then(function(p){ if (!p) return;
      if (!m) { t2.innerHTML = '<b>Tudo por ' + R(p) + ' no Pix.</b> ' + extra; if (bt.textContent === 'Trocar pelo kit') bt.textContent = 'Levar o kit'; return; }
      var n = +m[1], q = tem ? n : 1; a.setAttribute('data-n', n); if (/camiseta|regata/i.test(m[3] || '')) a.setAttribute('data-tam', '1');
      t1.textContent = tem ? (m[3] ? 'Seus ' + n + ' podem ir com ' + m[3] + ' de presente' : 'Seus ' + n + (/ganha/.test(m[4]) ? ' ganham presente no kit' : ' saem mais barato no kit')) : (m[3] ? 'Leva mais ' + (n - 1) + ' e vai ' + m[3] + ' de presente' : 'Leva mais ' + (n - 1) + (/ganha/.test(m[4]) ? ' e ganha presente' : ' e paga menos em cada um'));
      t2.innerHTML = '<b>' + n + ' ' + m[2] + ' por ' + R(p) + ' no Pix' + (m[3] ? '' : ', ' + R(p / n) + ' cada') + '.</b> ' + extra; if (bt.textContent === 'Trocar pelo kit') bt.textContent = /camiseta|regata/i.test(m[3] || '') ? 'Escolher o tamanho' : tem ? 'Trocar pelo kit' : 'Levar ' + n;
    });
  }
  /* o kit entrou: tira os avulsos que ele cobre (a tag tira só 1; com camiseta o cliente escolhe o tamanho na página do kit e nada era tirado) */
  function limpa(o){ var tent = 0; (function ve(){ if (++tent > 14) return; setTimeout(function(){ carr().then(function(c){ var k = c.some(function(x){ return String(x.product_id) === o.kit; }), s = c.filter(function(x){ return String(x.product_id) === o.pid; })[0]; if (!k) return ve(); try { sessionStorage.removeItem('cwKitT'); } catch (e) {} if (!s) return;
      setTimeout(function(){ carr().then(function(c2){ var a = c2.filter(function(x){ return String(x.product_id) === o.pid; })[0], fica = Math.max(0, o.q - o.n), v = o.v ? '/' + o.v : ''; if (!a || +a.quantity <= fica) return;
        fetch('/web_api/carts/' + sess() + '/' + o.pid + v, { method: 'DELETE', credentials: 'same-origin' }).then(function(r){ if (!r.ok) throw 0; if (fica) return fetch('/web_api/cart/', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ Cart: { session_id: sess(), product_id: o.pid, quantity: String(fica), variant_id: String(o.v) } }) }); })
          .then(function(){ return fetch('/mvc/store/element/snippets/cart_preview/?loja=920697', { cache: 'no-store', credentials: 'same-origin' }); }).then(function(r){ return r.arrayBuffer(); }).then(function(x){ var h = new DOMParser().parseFromString(new TextDecoder('iso-8859-1').decode(x), 'text/html').querySelector('.modal-content'), d = document.querySelector('.modal.cart-preview.in .modal-content'); if (h && d) d.innerHTML = h.innerHTML; }).catch(function(){}); }); }, 1500); }).catch(ve); }, 900); })(); }
  document.addEventListener('click', function(e){ var t = e.target; if (!t.closest) return; var a = t.closest('.modal.cart-preview a.cw-of-m[data-cwk="n"]');
    if (!a) { if (t.closest('#button-buy, .botao-comprar, button, a') && /^\s*comprar\s*$/i.test(t.closest('button, a') ? t.closest('button, a').textContent : '')) { try { var g = JSON.parse(sessionStorage.getItem('cwKitT') || 'null'); if (g && Date.now() - g.t < 6e5 && String((window.dataLayer || []).map(function(x){ return x && x.idProduct; }).filter(Boolean).pop() || '') === g.kit) limpa(g); } catch (x) {} } return; }
    if (!t.closest('.cw-of-bt')) return; var n = +a.getAttribute('data-n') || 0, kit = kitId(a), d = document.querySelector('.modal.cart-preview.in .cw-of-linha .cart-preview-item-delete'), pid = d && d.getAttribute('data-product-id'), tam = a.hasAttribute('data-tam'); if (n < 2 || !pid) return;
    if (tam) { e.preventDefault(); e.stopPropagation(); }
    carr().then(function(c){ var it = c.filter(function(x){ return String(x.product_id) === pid; }), o = it.length === 1 ? { kit: kit, pid: pid, v: +it[0].variant_id || 0, q: +it[0].quantity, n: n, t: Date.now() } : null; if (tam) { try { if (o) sessionStorage.setItem('cwKitT', JSON.stringify(o)); } catch (x) {} location.href = a.getAttribute('href'); } else if (o && o.q > 1) limpa(o); }).catch(function(){ if (tam) location.href = a.getAttribute('href'); }); }, true);
  (document.head || document.documentElement).appendChild(st); setInterval(function(){ try { arruma(); } catch (e) {} }, 300);
})();

/* 23/12/2026 18h (Juliano: "em um lugar diz um valor, em outro lugar diz outro valor?"): a Tray e o navegador guardam as páginas por até 4 h. Quando a oferta do dia entra ou sai, a lista seguia com o preço velho e a faixa "Ofertas de hoje" já vinha com o novo.
   Aqui o preço de cada card (e o da página do produto) é conferido com o preço atual da loja; se estiver diferente, é corrigido na tela. Igual, não mexe em nada. */
(function(){
  if (window.cwVivoOn || /^\/(checkout|admin|my-account|loja\/(checkout|central))/.test(location.pathname) || /[?&]pedidoscw/.test(location.search)) return; window.cwVivoOn = 1;
  var P = {}, vez = {}, ini = null;
  function num(s){ s = String(s || '').replace(/[^\d,]/g, '').replace(',', '.'); return s ? parseFloat(s) : 0; }
  function brl(v){ return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function poe(e, t){ if (e && e.textContent.trim() !== t) e.textContent = t; }
  function form(){ return document.querySelector('#form_comprar .rebuilded-price'); }
  function pid(f){ var i = f && f.getAttribute('data-product-id'); if (!i && f) (window.dataLayer || []).forEach(function(d){ if (!i && d && d.idProduct) i = d.idProduct; }); return i ? String(i) : ''; }
  function troca(b, x, card){
    var pa = b.querySelector('.price-avista'); if (!pa || !x.pix) return; var antes = num(pa.textContent); if (!antes || Math.abs(antes - x.pix) < 0.03) return;
    var z = b.parentElement || b, w = z.querySelector('.old-price-wrap'), ec = w && w.querySelector('.cw-eco'), kit = card && /kits-e-combos/.test((card.querySelector('a[href]') || {}).href || '');
    poe(pa, brl(x.pix)); poe(b.querySelector('.price-card'), brl(x.cart)); if (x.parc) poe(b.querySelector('.price-a-part'), brl(x.parc));
    if (!card) return;
    if (card) { card.setAttribute('data-ga4-price', x.cheio.toFixed(2)); card.setAttribute('data-ga4-promotion', x.cart < x.cheio ? x.cart.toFixed(2) : ''); }
    if (kit) { var kb = card.querySelector('.cwp-cb'); if (kb && kb.firstChild && kb.firstChild.nodeType === 3) kb.firstChild.nodeValue = brl(Math.floor(x.cart * 3 + 0.001) / 100) + ' de volta'; if (ec) { var e0 = num(ec.textContent) + antes - x.pix; if (e0 > 0.5) ec.textContent = 'Economize ' + brl(e0); else w.style.display = 'none'; } return; }
    var cb = card && card.querySelector('.cwp-cb'), cv = Math.floor(x.cart * 3 + 0.001) / 100; if (cb && cb.firstChild && cb.firstChild.nodeType === 3) cb.firstChild.nodeValue = brl(cv) + ' de volta';
    var vp = window.cwDe(b.getAttribute('data-product-id') || (card && card.getAttribute('data-ga4-id')), '', Math.round(x.cheio * 9.4) / 10), eco = Math.round((vp - x.pix) * 100) / 100, pc = Math.round((1 - x.cart / x.cheio) * 100);
    if (x.cart < x.cheio && eco > 0.5) {
      if (!w) { w = document.createElement('div'); w.className = 'old-price-wrap'; w.innerHTML = '<div class="new-old-price"><span></span></div>'; z.insertBefore(w, b); }
      w.style.display = ''; var de = w.querySelector('.new-old-price span'); if (de) { de.setAttribute('data-cwde', x.cheio); de.textContent = brl(vp); }
      if (ec) ec.textContent = 'Economize ' + brl(eco);
      var tg = (card || document).querySelector(card ? '.tag-discount .discount-value' : '.product-gallery .tag-discount'); if (tg && /%/.test(tg.textContent)) [].forEach.call(tg.childNodes, function(n){ if (n.nodeType === 3 && /%/.test(n.nodeValue)) n.nodeValue = pc + '%'; });
    } else {
      if (ec) ec.remove(); if (w) w.style.display = 'none';
      [].forEach.call((card || document).querySelectorAll(card ? '.tag-discount' : '.product-gallery .tag-discount'), function(t){ t.style.display = 'none'; });
    }
  }
  function aplica(){
    [].forEach.call(document.querySelectorAll('div.product[data-ga4-id]'), function(c){ var x = P[c.getAttribute('data-ga4-id')], b = x && c.querySelector('.rebuilded-price'); if (b) troca(b, x, c); });
    /* página do produto: só o preço que veio na página guardada. Depois que o cliente marca o sabor, a Tray já traz o preço atual daquele sabor. */
    var f = form(), y = f && P[pid(f)]; if (!y || document.querySelector('#form_comprar.is-kit')) return;
    if (ini && Math.abs(num(ini) - y.pix) >= 0.03 && ((f.querySelector('.price-avista') || {}).textContent || '').trim() === ini) troca(f, y, null);
    /* etiqueta de % e cashback vieram com a página guardada: refaz enquanto o preço na tela for o atual do produto */
    if (Math.abs(num((f.querySelector('.price-avista') || {}).textContent) - y.pix) > 0.03) return;
    var pc = Math.round((1 - y.cart / y.cheio) * 100), tg = document.querySelector('.product-gallery .tag-discount'); if (tg && !tg.querySelector('*')) { if (y.cart < y.cheio) { if (num(tg.textContent) !== pc) tg.textContent = '-' + pc + '%'; } else tg.style.display = 'none'; }
    [].forEach.call(document.querySelectorAll('#cw-cb, #form_comprar [class*="cashback"], #form_comprar [id*="cashback"]'), function(e){ var w = document.createTreeWalker(e, 4), n; while ((n = w.nextNode())) { var v = n.nodeValue.replace(/R\$\s*[\d.]+,\d{2}/, brl(Math.floor(y.cart * 3 + 0.001) / 100)); if (v !== n.nodeValue) n.nodeValue = v; } });
  }
  function busca(){
    var f = form(); if (f && ini === null && !vez.form) { vez.form = 1; ini = ((f.querySelector('.price-avista') || {}).textContent || '').trim(); }
    var l = [].map.call(document.querySelectorAll('div.product[data-ga4-id]'), function(c){ return c.getAttribute('data-ga4-id'); }); if (f) l.unshift(pid(f));
    l = l.filter(function(i){ if (!/^\d+$/.test(i || '') || vez[i]) return false; vez[i] = 1; return true; });
    for (var i = 0; i < l.length; i += 50) fetch('/web_api/products?id=' + l.slice(i, i + 50).join(',') + '&limit=50&attrs=id,price,promotional_price,payment_option_details', { cache: 'no-store', credentials: 'same-origin' }).then(function(r){ return r.json(); }).then(function(d){
      (d.Products || []).forEach(function(q){ q = q.Product; var px = 0, pl = 0; (q.payment_option_details || []).forEach(function(o){ if (o.type === 'pix' && !px) px = +o.value; else if (o.type === 'credit_card' && !pl) pl = +o.value; });
        var ch = +q.price || 0, pm = +q.promotional_price || 0; if (px && ch) P[q.id] = { pix: px, cheio: ch, cart: pm > 0 && pm < ch ? pm : ch, parc: pl }; });
      aplica();
    }).catch(function(){});
    aplica();
  }
  var t = 0; function agenda(){ if (!t) t = setTimeout(function(){ t = 0; busca(); }, 400); }
  busca(); document.addEventListener('DOMContentLoaded', busca); [2500, 5000, 8000].forEach(function(m){ setTimeout(aplica, m); });
  new MutationObserver(function(ms){ for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) return agenda(); }).observe(document.documentElement, { childList: true, subtree: true });
})();

/* 23/12/2026 18h (Juliano: "não tem que aparecer as imagens das coqueteleiras?"): na janela de compra rápida e na página do produto, a opção de cor mostrava só um quadrado colorido da Tray. Agora mostra a foto daquela opção. */
(function(){
  if (window.cwFotoCorOn || /^\/(checkout|admin)/.test(location.pathname)) return; window.cwFotoCorOn = 1;
  var F = {}, st = document.createElement('style');
  st.textContent = '#cwq .cwq-im img[src*="variant_colors"]{opacity:0}#cwq .cwq-im img.cwfc{object-fit:contain!important;background:#fff;transform:scale(1.3)}li[data-variant-type] img.cwfc{object-fit:contain!important;background:#fff}';
  (document.head || document.documentElement).appendChild(st);
  function foto(v){ return F[v] || (F[v] = fetch('/web_api/products/variants/' + v, { credentials: 'same-origin' }).then(function(r){ return r.json(); }).then(function(d){ d = d.Variant || d; var i = (d.VariantImage || [])[0]; if (!i) return ''; var t = i.thumbs && (i.thumbs[180] || i.thumbs[90]); return t && t.https || i.https || ''; }).catch(function(){ return ''; })); }
  function troca(b, v){ var i = b.querySelector('img'); if (!i || i.getAttribute('data-cwfc') || !/variant_colors/.test(i.src + (i.getAttribute('data-src') || ''))) return; i.setAttribute('data-cwfc', '1'); v = String(v || '').split('-')[0]; if (!/^\d+$/.test(v)) { i.style.opacity = 1; return; }
    foto(v).then(function(u){ if (!u) { i.style.opacity = 1; return; } var n = new Image(); n.onload = function(){ i.classList.add('cwfc'); i.removeAttribute('data-src'); i.classList.remove('lazyload'); i.src = u; i.style.opacity = 1; }; n.onerror = function(){ i.style.opacity = 1; }; n.src = u; }); }
  function ve(){ var ti = document.querySelector('#cwq .cwq-t'); if (ti && ti.textContent === 'Escolha a cor' && document.querySelector('#cwq .cwq-im img[src*="variant_colors"]') && /coqueteleira|garrafa/i.test((document.querySelector('#cwq .cwq-n') || {}).textContent || '')) ti.textContent = 'Escolha o modelo';
    [].forEach.call(document.querySelectorAll('#cwq .cwq-im[data-v]'), function(b){ troca(b, b.getAttribute('data-v')); }); [].forEach.call(document.querySelectorAll('#form_comprar li[data-variant-type][data-id]'), function(l){ troca(l, l.getAttribute('data-id')); }); }
  var t = 0; new MutationObserver(function(){ if (!t) t = setTimeout(function(){ t = 0; ve(); }, 40); }).observe(document.documentElement, { childList: true, subtree: true }); ve();
})();

/* 23/12: melhorias aprovadas pelo Juliano (atalhos e Comprar à vista, sabor no card, cashback no card). ?previa=1 mostra também o quadro de presentes, que está em stand by. */
(function(){
  try { var m = /[?&]previa=([01])/.exec(location.search); if (m) { if (m[1] === '1') localStorage.setItem('cwPrevia', '1'); else localStorage.removeItem('cwPrevia'); }
    window.cwPrevTudo = localStorage.getItem('cwPrevia') === '1'; } catch (e) {}
  if (/^\/(checkout|admin)/.test(location.pathname) || /[?&]pedidoscw/.test(location.search)) return;
  var s = document.createElement('script'); s.src = 'https://cwtrends.github.io/promos-de-sabado/site/cw-melhorias.js?v=' + Math.floor(Date.now() / 6e5); document.head.appendChild(s);
})();

/* 23/12 (Juliano, bio do recesso): página /links, que abre pelo link da bio. No recesso não promete entrega no dia; o botão da Black Week (acabou) vira Ofertas. */
(function(){
  if (!/^\/links\/?$/.test(location.pathname)) return;
  function ajusta(){
    var s = document.querySelector('.cwl .sub'), r = window.cwRecesso && window.cwRecesso();
    if (s && (r === 'B' || r === 'H') && !s.cwR) { s.cwR = 1; s.textContent = 'Loja em recesso até 04/01. Os pedidos do site saem a partir de 05/01.'; }
    [].forEach.call(document.querySelectorAll('.cwl a.dest'), function(a){ if (!/black/i.test(a.textContent)) return; a.href = '/ofertas'; a.textContent = '🔥 Ofertas do site'; });
  }
  ajusta(); if (document.readyState === 'loading') { var o = new MutationObserver(ajusta); o.observe(document.documentElement, {childList:true, subtree:true}); document.addEventListener('DOMContentLoaded', function(){ ajusta(); o.disconnect(); }); }
})();

/* 27/12/2026: conta no Analytics qual botão da página da bio (/links) foi tocado: evento cw_bio, com o nome do botão. Só mede, não segura o clique. */
(function(){
  if (window.cwBioOn || !/^\/links\/?$/.test(location.pathname)) return; window.cwBioOn = 1;
  document.addEventListener('click', function(e){
    try {
      var a = e.target && e.target.closest && e.target.closest('.cwl a'); if (!a || !window.dataLayerGa4) return;
      (function(){ window.dataLayerGa4.push(arguments); })('event', 'cw_bio', { botao: a.textContent.replace(/[^A-Za-zÀ-ú0-9@ ,]/g, '').trim().slice(0, 60), transport_type: 'beacon' });
    } catch (x) {}
  }, true);
})();

/* 23/12: /contato dizia "Sábado: 10h às 14h" no meio da página. O certo é 9h às 15h (texto mora no cadastro da Tray). */
(function(){
  if (!/^\/contato\/?$/.test(location.pathname)) return;
  function f(){ [].forEach.call(document.querySelectorAll('.board p'), function(p){ if (/10h às 14h/.test(p.textContent)) p.textContent = p.textContent.replace('10h às 14h', '09h às 15h'); }); }
  f(); document.addEventListener('DOMContentLoaded', f);
})();

/* 24/12/2026 (video do Juliano, 1h44): o Adicionar da faixa da home levava pro carrinho cru da Tray, sem aviso, sem o brinde do card
   e somando de novo a cada toque. Agora fica na pagina: troca pela versao com brinde quando tem, mostra "Foi pro carrinho" e acerta o numero do topo.
   Se algo falhar, segue pelo caminho antigo. */
(function(){
  var p = location.pathname.replace(/\/$/, ''); if ((p !== '' && p !== '/index.php') || window.cwFaixaAddOn) return;
  window.cwFaixaAddOn = 1;
  var nativo = HTMLFormElement.prototype.submit, card = null, ocupado = 0;
  document.addEventListener('click', function(e){ var c = e.target.closest && e.target.closest('.cwod-c'); if (!c) return; if (ocupado && e.target.closest('.cwod-b,.cwod-o')) { e.preventDefault(); e.stopImmediatePropagation(); return; } card = c; }, true);
  function sessao(){ try { return cart.session() || ''; } catch(e){ return ''; } }
  function conta(){
    var s = sessao(); if (!s) return Promise.resolve(-1);
    return fetch('/web_api/carts/' + s + '?n=' + Date.now(), {credentials:'same-origin', cache:'no-store'}).then(function(r){ return r.json(); })
      .then(function(d){ return (Array.isArray(d) ? d : []).reduce(function(t, l){ return t + (parseInt(l.Cart.quantity, 10) || 0); }, 0); }).catch(function(){ return -1; });
  }
  function numero(n){ if (n >= 0) [].forEach.call(document.querySelectorAll('.cart-quantity'), function(e){ if (!e.children.length) e.textContent = n; }); }
  function poe(f){
    var fd = new URLSearchParams(), c = card, url = f.getAttribute('action'), id = (url.match(/IdProd=(\d+)/) || [])[1];
    [].forEach.call(f.querySelectorAll('input[name]'), function(i){ fd.append(i.name, i.value); });
    var q = parseInt(fd.get('quant'), 10) || 1, v = fd.get('variacao') || '', kit = fd.getAll('variants_kit[]').length > 0;
    var a0 = -1, b = c && c.querySelector('.cwod-b'), t = b ? b.textContent : '', nome = c ? (c.querySelector('.cwod-n') || {}).textContent || '' : '', im = c && c.querySelector('img.cwod-f'), br = c && c.querySelector('.cwod-l.br');
    if (/segundo|colocando/i.test(t)) t = 'Adicionar';
    ocupado = 1; if (b) { b.textContent = 'Colocando...'; b.disabled = true; }
    function solta(){ ocupado = 0; if (b) { b.textContent = t; b.disabled = false; } var j = c && c.querySelector('.cwod-p'); if (j) j.remove(); f.remove(); }
    conta().then(function(antes){
      a0 = antes; if (antes < 0) throw 0;
      return (!kit && v && window.cwTam ? window.cwTam(id) : Promise.resolve(null)).catch(function(){ return null; }).then(function(t){
        return t ? tamanho(t, v, q, nome) : (!kit && v && window.cwTrocaAdd ? window.cwTrocaAdd(id, v, q) : false);
      }).catch(function(e){ if (e === 'fechou') throw e; return false; }).then(function(ok){
        if (ok) return true;
        return fetch(url, {method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8'}, body:fd.toString()}).then(function(){ return false; });
      }).then(function(comBrinde){
        return conta().then(function(n){
          if (n <= antes || !window.cwAvisoCarrinho) throw 0;
          numero(n); solta();
          window.cwAvisoCarrinho(nome + (comBrinde && br ? ' ' + br.textContent.trim().replace(/^Ganhe\s+(1\s+)?/, '+ ') : ''), q, im ? im.currentSrc || im.src : '');
        });
      });
    }).catch(function(e){
      if (e === 'fechou') return solta();
      conta().then(function(n){ ocupado = 0; if (b) { b.textContent = t; b.disabled = false; } if (a0 >= 0 && n > a0) location.href = '/loja/carrinho.php?loja=920697'; else nativo.call(f); });
    });
  }
  /* 27/12 (ok do Juliano 1h33): brinde com camiseta comprado pela faixa ia com M sem perguntar. Agora abre a escolha do tamanho antes do carrinho */
  function tamanho(t, v, q, nome){
    return new Promise(function(ok, nao){
      var D = document, w = D.createElement('div'); w.className = 'cwtf';
      w.innerHTML = '<div class="cwtf-c" role="dialog" aria-modal="true" aria-label="Escolher o tamanho"><button type="button" class="cwtf-x" aria-label="Fechar">×</button><div class="cwtf-n"></div><div class="cwtf-t"></div><button type="button" class="cwtf-b">Pôr no carrinho</button></div>';
      if (!D.getElementById('cwtf-css')) { var st = D.createElement('style'); st.id = 'cwtf-css'; st.textContent = '.cwtf{position:fixed;left:0;top:0;right:0;bottom:0;z-index:100001;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;font-family:Montserrat,Arial,sans-serif}.cwtf-c{position:relative;background:#fff;color:#111;width:100%;max-width:440px;box-sizing:border-box;border-radius:16px 16px 0 0;padding:18px 16px calc(16px + env(safe-area-inset-bottom));max-height:90vh;overflow:auto}.cwtf-n{font-weight:800;font-size:16px;line-height:1.3;margin:0 40px 14px 0}.cwtf-x{position:absolute;right:10px;top:10px;width:36px;height:36px;border:0;border-radius:50%;background:#f1f1f1;color:#111;font-size:22px;line-height:1;cursor:pointer;padding:0}.cwtf-b{display:block;width:100%;height:50px;margin:14px 0 0;border:0;border-radius:8px;background:#3ED90C;color:#111;font:800 15px Montserrat,Arial,sans-serif;cursor:pointer}.cwtf-b[disabled]{opacity:.6}@media(min-width:600px){.cwtf{align-items:center}.cwtf-c{border-radius:16px}}'; D.head.appendChild(st); }
      w.querySelector('.cwtf-n').textContent = nome; w.querySelector('.cwtf-t').appendChild(t.el); t.qtd(q); D.body.appendChild(w);
      var b = w.querySelector('.cwtf-b'), foi = 0;
      function sai(){ w.remove(); D.removeEventListener('keydown', esc); }
      function fecha(){ if (foi) return; sai(); nao('fechou'); }
      function esc(e){ if (e.key === 'Escape') fecha(); }
      D.addEventListener('keydown', esc); w.querySelector('.cwtf-x').onclick = fecha; w.onclick = function(e){ if (e.target === w) fecha(); };
      b.onclick = function(){
        if (foi || t.falta()) return; foi = 1; b.disabled = true; b.textContent = 'Pondo no carrinho...';
        t.poe(v).then(function(y){ if (y === true) { sai(); return ok(true); } foi = 0; b.disabled = false; b.textContent = 'Pôr no carrinho'; }, function(){ sai(); ok(false); });
      };
    });
  }
  HTMLFormElement.prototype.submit = function(){
    var a = String(this.getAttribute('action') || '');
    if (/cartService\.php/.test(a) && /acao=incluir/.test(a) && /IdProd=\d/.test(a) && card && !ocupado) return poe(this);
    return nativo.apply(this, arguments);
  };
  /* voltar do carrinho mostrava 0 */
  window.addEventListener('pageshow', function(e){ if (e.persisted) { ocupado = 0; conta().then(numero); } });
})();

/* 24/12/2026 (video do Juliano): no celular "Ver carrinho" caia no carrinho cru da Tray, porque o 1o link de carrinho da pagina mora no menu escondido.
   Agora abre sempre o carrinho da loja (Pix grande e brinde). E quando o navegador barra o GTM (aba privada do iPhone, bloqueador), o Finalizar
   passa pelo carrinho da Tray por baixo (o brinde por valor entra ali) e ja abre o pagamento, sem mostrar a pagina crua. */
(function(){
  if (window.cwVerCarOn || /^\/checkout/.test(location.pathname)) return; window.cwVerCarOn = 1;
  function visivel(e){ if (!e || !e.offsetParent) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.right > 0 && r.left < innerWidth; }
  var indo = 0, PRE = null;
  function ses(){ try { return cart.session() || ''; } catch (x) { return ''; } }
  function qs(s){ return '?session_id=' + encodeURIComponent(s) + '&store_id=920697'; }
  function lista(s){ return fetch('/web_api/carts/' + s, {credentials:'same-origin', cache:'no-store'}).then(function(r){ return r.json(); }).then(function(l){ if (!Array.isArray(l) || !l.length) throw 0; return l; }); }
  /* mesma conta da variável "CW passa carrinho var" do GTM: itens pagos, em ordem */
  function conta(l){ return l.map(function(x){ return x.Cart; }).filter(function(c){ return parseFloat(c.price) > 0; }).map(function(c){ return c.product_id + '_' + (c.variant_id || '') + 'x' + c.quantity; }).sort().join('|'); }
  /* 26/12 22h50: o brinde por valor da Tray sempre teve mínimo acima de R$ 199,00 no cartão (hoje R$ 399,90). Abaixo disso não precisa abrir o carrinho dela, que custa 0,8 s e às vezes 3 s.
     CRIOU BRINDE POR VALOR COM MÍNIMO MENOR? Baixar este número, senão o brinde não entra. */
  var MIN_BRINDE = 199;
  function total(l){ return l.reduce(function(a, x){ return a + (parseFloat(x.Cart.price) || 0) * (+x.Cart.quantity || 0); }, 0); }
  /* 26/12: a tela do pagamento é igual pra todo carrinho, então o navegador já baixa antes do clique (Chrome e Android; no iPhone não existe esse recurso e nada muda). Só o HTML: não roda nada, não conta visita. */
  var pcT = 0, pcE = null;
  window.cwPreCk = function(){ var s = ses(); if (!s || Date.now() - pcT < 200000 || !window.HTMLScriptElement || !HTMLScriptElement.supports || !HTMLScriptElement.supports('speculationrules')) return; pcT = Date.now(); if (pcE) pcE.remove(); pcE = document.createElement('script'); pcE.type = 'speculationrules'; pcE.textContent = JSON.stringify({ prefetch: [{ source: 'list', urls: ['/checkout' + qs(s)], eagerness: 'immediate' }] }); document.head.appendChild(pcE); };
  ['pointerover', 'pointerdown', 'touchstart'].forEach(function(e){ window.addEventListener(e, function(x){ var t = x.target; if (t && t.closest && t.closest('#button-buy, .cwja, .cwp-b, .cwja-a, #cwav, .plugoo-cart-preview-sidebar, .modal.cart-preview, .cwp-add, .lista_radios, .product-variants')) window.cwPreCk(); }, { passive: true, capture: true }); });
  /* abre o carrinho da Tray por baixo (é ali que o servidor põe o brinde por valor) e avisa o checkout que esse carrinho já passou */
  function prepara(){
    var s = ses(), t0 = ult; if (!s) return Promise.reject(0);
    return lista(s).then(function(l){
      var k = s + '#' + conta(l); window.cwPreCk(); if (total(l) < MIN_BRINDE) { try { sessionStorage.setItem('cwCartSeen', conta(l)); } catch (x) {} PRE = { k: k, t: t0, ok: Date.now(), p: Promise.resolve(1) }; return PRE.p; }
      if (PRE && PRE.k === k) { PRE.t = t0; return PRE.p; }
      var o = { k: k, t: t0 };
      o.p = fetch('/checkout/cart' + qs(s), {credentials:'same-origin', cache:'no-store'}).then(function(r){ if (!r.ok) throw 0; return r.text(); }).then(function(){ if (PRE === o) try { sessionStorage.setItem('cwCartSeen', conta(l)); } catch (x) {} o.ok = Date.now(); return 1; });
      PRE = o; o.p.catch(function(){ if (PRE === o) PRE = null; }); return o.p;
    });
  }
  /* usado pelo Comprar agora: conta do carrinho e ida direta pro pagamento */
  window.cwPagar = { prepara: function(){ prepara().catch(function(){}); }, conta: function(){ var s = ses(); return s ? lista(s).then(conta).catch(function(){ return ''; }) : Promise.resolve(''); },
    ir: function(){ var s = ses(), q = qs(s), foi = 0, vai = function(u){ if (foi) return; foi = 1; location.href = u; }; setTimeout(function(){ vai('/checkout/cart' + q); }, 6000); prepara().then(function(){ return cupom(s); }).then(function(){ vai('/checkout' + q); }).catch(function(){ vai('/checkout/cart' + q); }); } };
  /* cupom que veio no link (?cupom=) ou já aceito nesse carrinho: a janela do carrinho aplica; quem vai direto pro pagamento aplica aqui */
  function cupom(s){
    var L = null, O = null; try { L = JSON.parse(localStorage.getItem('cwCupomLink') || 'null'); O = JSON.parse(localStorage.getItem('cwCupomOk') || 'null'); } catch (x) {}
    if (L && Date.now() - L.ts > 6048e5) L = null; var c = L ? L.code : O && O.s === s ? O.code : ''; if (!c || (L && L.nao === s)) return Promise.resolve();
    var t = new Promise(function(o){ setTimeout(o, 2500); });
    var f = fetch('/checkout/api/coupon' + qs(s), {method:'POST', credentials:'same-origin', headers:{Accept:'application/json', 'Content-Type':'application/json', Fingerprint:String(Date.now())}, body:JSON.stringify({code:c, customer_id:0})}).then(function(d){ return d.json().catch(function(){ return {}; }).then(function(j){ try { if (d.ok && j.data) { localStorage.setItem('cwCupomOk', JSON.stringify({code:c, s:s})); localStorage.removeItem('cwCupomLink'); } else if (L) { L.nao = s; localStorage.setItem('cwCupomLink', JSON.stringify(L)); } } catch (x) {} }); }).catch(function(){});
    return Promise.race([f, t]);
  }
  function texto(b){ var c = b.closest('.plugoo-cart-preview-sidebar, .modal.cart-preview'); if (!c) return ''; var x = c.querySelector('.cwrg'), t = c.textContent; if (x) t = t.replace(x.textContent, ''); return (t.match(/(R\$\s*[\d.,]+|\b\d{1,2}\b)/g) || []).join(' '); }
  /* carrinho aberto na tela: já deixa pronto, assim o clique não espera */
  var ult = '';
  setInterval(function(){
    var b = [].filter.call(document.querySelectorAll('.plugoo-cart-preview-sidebar .cart-preview-footer-actions a, .modal.cart-preview.in .botao-prosseguir-compra'), visivel)[0]; if (!b) { ult = ''; return; }
    var t = texto(b); if (t === ult) return; ult = t;
    prepara().catch(function(){});
  }, 900);
  window.addEventListener('pageshow', function(e){ if (e.persisted) indo = 0; });
  window.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href], .botao-prosseguir-compra'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var h = a.getAttribute('href') || '';
    if (a.classList.contains('cart-toggle') && /redirect_cart_service/.test(h)) {
      var o = [].filter.call(document.querySelectorAll('a.cart-toggle:not([href])'), visivel)[0];
      if (o && document.querySelector('.plugoo-cart-preview-sidebar')) { e.preventDefault(); e.stopImmediatePropagation(); o.click(); }
      return;
    }
    /* 26/12/2026 (auditoria do GPT que o Juliano mandou): vale pra TODO cliente. Antes só valia com o GTM barrado (cwE1) e quase todo mundo caía no carrinho cru da Tray no meio da compra. */
    if (!(/\/checkout\/cart\?|\/checkout\?|redirect_cart_service/.test(h) || a.classList.contains('botao-prosseguir-compra'))) return;
    if (window.cwRgBarra && window.cwRgBarra(a, e)) return; /* 26/12: regata sem tamanho escolhido */
    var s = ses(); if (!s) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (indo) return; indo = 1;
    a.style.opacity = '.6'; if (/finalizar/i.test(a.textContent) && !a.children.length) a.textContent = 'Abrindo o pagamento...';
    var q = qs(s), foi = 0, vai = function(u){ if (foi) return; foi = 1; location.href = u; };
    setTimeout(function(){ vai('/checkout/cart' + q); }, 6000);
    if (PRE && PRE.ok && Date.now() - PRE.ok < 120000 && PRE.t === texto(a) && PRE.k.indexOf(s + '#') === 0) return void cupom(s).then(function(){ vai('/checkout' + q); });
    prepara().then(function(){ return cupom(s); }).then(function(){ vai('/checkout' + q); }).catch(function(){ vai('/checkout/cart' + q); });
  }, true);
})();

/* 24/12/2026: nas listas, vitrines e busca a etiqueta do circulo diz GRATIS (antes BRINDE), igual a faixa da home */
(function(){
  if (window.cwGratisOn) return; window.cwGratisOn = 1;
  function f(){ [].forEach.call(document.querySelectorAll('.cw-br small'), function(e){ if (/BRINDE/.test(e.textContent)) e.textContent = e.textContent.replace('BRINDE', 'GRÁTIS'); }); }
  f(); new MutationObserver(f).observe(document.documentElement, {childList:true, subtree:true});
})();

/* 24/12/2026: frete gratis no Parana ate 3kg (forma de envio 40). Ligada na Tray, mas o cliente so ve de 05/01 a 03/02/2027.
   No carrinho lateral quem cuida e o gtm/frete-lateral.js; aqui, qualquer outra lista de frete da loja. */
(function(){
  if (window.cwFretePR) return; window.cwFretePR = 1;
  var h = Date.now(); if (h >= 1799118000000 && h < 1801710000000) return;
  function f(){
    if (!document.body || !/Frete gr.tis no Paran/i.test(document.body.textContent)) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, l = [];
    while ((n = w.nextNode())) if (/Frete gr.tis no Paran.*Olist/i.test(n.nodeValue) && !/SCRIPT|STYLE/.test(n.parentElement.tagName)) l.push(n.parentElement);
    l.forEach(function(e){ var c = e.closest('[data-checkout-shipping-id], .cw-op, label, li, tr') || e; if (c.style.display !== 'none') c.style.display = 'none'; });
  }
  f(); var t = 0; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(f, 60); }).observe(document.documentElement, {childList:true, subtree:true});
})();

/* 24/12/2026: COMPRAR DE NOVO. Link ?denovo=PRODUTO.SABOR.QTD (varios separados por _) poe tudo no carrinho e ja abre o carrinho.
   Confere estoque antes, troca pela versao com brinde quando tem, nao soma de novo se a pagina recarregar. Sem desconto. */
(function(){
  var m = location.search.match(/[?&]denovo=([\d._]+)/); if (!m || window.cwDeNovoOn) return; window.cwDeNovoOn = 1;
  var its = m[1].split('_').map(function(x){ x = x.split('.'); return {p: x[0], v: x[1] && x[1] !== '0' ? x[1] : '', q: Math.min(10, Math.max(1, parseInt(x[2], 10) || 1))}; }).filter(function(x){ return x.p; }).slice(0, 10);
  if (!its.length) return;
  try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])denovo=[^&]*&?/, '$1').replace(/[?&]$/, '') + location.hash); } catch(e){}
  var cx = document.createElement('div');
  cx.id = 'cw-denovo';
  cx.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(255,255,255,.94);display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font-family:inherit;color:#111';
  cx.innerHTML = '<div style="max-width:340px"><div class="t" style="font-size:20px;font-weight:700;line-height:1.3">Colocando no carrinho</div><div class="s" style="font-size:15px;color:#555;margin-top:8px">É rapidinho</div><div class="b"></div></div>';
  (document.body || document.documentElement).appendChild(cx);
  function q(s){ return cx.querySelector(s); }
  function sess(){ try { return cart.session() || ''; } catch(e){ var d = document.querySelector('[data-session]'); return d ? d.getAttribute('data-session') : ''; } }
  function J(u){ return fetch(u, {credentials:'same-origin', cache:'no-store'}).then(function(r){ return r.json(); }); }
  function espera(){ return new Promise(function(ok, no){ var n = 0, t = setInterval(function(){ if (sess() && (window.cwTrocaAdd || n > 15)) { clearInterval(t); ok(sess()); } else if (++n > 60) { clearInterval(t); no(); } }, 200); }); }
  function botao(txt, url){ return '<a href="' + url + '" style="display:block;margin-top:14px;padding:14px 18px;border-radius:8px;background:#111;color:#fff;font-weight:700;font-size:16px;text-decoration:none">' + txt + '</a>'; }
  var tem = [], falta = [];
  function pronto(){ var s = sess(); return '/checkout/cart?session_id=' + encodeURIComponent(s) + '&store_id=920697'; }
  function um(i, s, car){
    return J('/web_api/products/' + i.p).then(function(r){
      var P = r && r.Product; if (!P) throw 0;
      i.n = P.name; i.u = (P.url && (P.url.https || P.url)) || '/'; i.u = String(i.u).replace(/^https?:\/\/[^\/]+/, '') || '/';
      if (String(P.available) !== '1') { falta.push(i); return; }
      if (!i.v && String(P.has_variation) === '1') { i.pag = 1; falta.push(i); return; }
      if (car.some(function(c){ return String(c.product_id) === i.p && (!i.v || String(c.variant_id) === i.v); })) { tem.push(i); return; }
      var a = i.v && window.cwTrocaAdd ? window.cwTrocaAdd(i.p, i.v, i.q).catch(function(){ return false; }) : Promise.resolve(false);
      return a.then(function(ok){
        if (ok) { tem.push(i); return; }
        return fetch('/web_api/cart/', {method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json'}, body: JSON.stringify({Cart: {session_id: s, product_id: i.p, quantity: String(i.q), variant_id: i.v || '0'}})}).then(function(x){ if (x.ok) tem.push(i); else { i.pag = 1; falta.push(i); } });
      });
    }).catch(function(){ falta.push(i); });
  }
  espera().then(function(s){
    return J('/web_api/carts/' + encodeURIComponent(s) + '?n=' + Date.now()).catch(function(){ return []; }).then(function(l){
      var car = (Array.isArray(l) ? l : []).map(function(x){ return x.Cart || {}; });
      return its.reduce(function(p, i){ return p.then(function(){ return um(i, s, car); }); }, Promise.resolve());
    });
  }).then(function(){
    try { (window.dataLayer = window.dataLayer || []).push({event: 'cw_comprar_de_novo', itens: tem.length, faltou: falta.length}); } catch(e){}
    if (!falta.length) {
      var ab = [].filter.call(document.querySelectorAll('a.cart-toggle:not([href])'), function(e){ var r = e.getBoundingClientRect(); return e.offsetParent && r.width > 0 && r.right > 0 && r.left < innerWidth; })[0];
      if (!ab || !document.querySelector('.plugoo-cart-preview-sidebar')) { location.href = pronto(); return; }
      ab.click();
      var n = 0, t = setInterval(function(){
        var sb = document.querySelector('.plugoo-cart-preview-sidebar'), r = sb && sb.getBoundingClientRect(), ok = sb && r.width > 0 && r.left < innerWidth - 40 && r.right > 40 && /R\$/.test(sb.textContent) && sb.querySelector('img');
        if (ok && n > 2) { clearInterval(t); cx.style.transition = 'opacity .25s'; cx.style.opacity = '0'; setTimeout(function(){ cx.remove(); }, 260); }
        else if (++n > 25) { clearInterval(t); location.href = pronto(); }
      }, 200);
      return;
    }
    /* kit ou produto que precisa escolher sabor: abre a pagina dele, sem dizer que acabou */
    if (!tem.length && falta.every(function(i){ return i.pag && i.u; })) { location.href = falta[0].u; return; }
    var f = falta[0], nome = String(f.n || 'Esse produto').replace(/[<>&]/g, '');
    if (tem.length) { q('.t').textContent = nome + ' acabou'; q('.s').textContent = 'O resto do pedido já está no carrinho.'; q('.b').innerHTML = botao('Ver o carrinho', pronto()) + botao('Ver outros sabores', f.u || '/'); }
    else { q('.t').textContent = f.n ? nome + (f.v ? ' está sem esse sabor agora' : ' acabou') : 'Não achamos esse produto'; q('.s').textContent = f.n ? 'Dá uma olhada no que tem agora.' : ''; q('.b').innerHTML = botao(f.n && f.v ? 'Ver outros sabores' : 'Ver a loja', f.n && f.v ? f.u : '/'); }
  }).catch(function(){ cx.remove(); });
})();

/* 24/12/2026: botao COMPRAR DE NOVO em Minha conta > Meus pedidos. Le nome, sabor e quantidade do pedido na tela, acha o produto e usa o link ?denovo. */
(function(){
  if (!/^\/my-account/.test(location.pathname) || window.cwDeNovoMC) return; window.cwDeNovoMC = 1;
  var N = function(t){ return String(t || '').replace(/\s+/g, ' ').trim().toLowerCase(); };
  function J(u){ return fetch(u, {credentials:'same-origin'}).then(function(r){ return r.json(); }); }
  function item(s){
    var a = s.querySelector('.app__order-products__product-name a') || s.querySelector('.app__order-products__product-name'), v = s.querySelector('.app__order-products__product-variation'), q = s.querySelector('.app__order-products__product-quantity');
    var nome = a ? a.textContent.replace(/\s+/g, ' ').trim() : '', sab = v ? N(v.textContent.replace(/^[^:]*:/, '')) : '', qt = parseInt(q && q.textContent, 10) || 1;
    if (!nome || /(^|\n)\s*Brinde\s*($|\n)/i.test(s.innerText) || /R\$\s*0,0[01](?!\d)/.test(s.innerText)) return Promise.resolve(null);
    return J('/web_api/products?limit=20&name=' + encodeURIComponent(nome)).then(function(r){
      var p = (r.Products || []).map(function(x){ return x.Product; }).filter(function(x){ return N(x.name) === N(nome); }).sort(function(x, y){ return (+y.available) - (+x.available); })[0]; if (!p) return {falta: nome};
      if (!sab) return {l: p.id + '.0.' + qt};
      return J('/web_api/products/variants?product_id=' + p.id + '&limit=50').then(function(d){
        var z = (d.Variants || []).map(function(x){ return x.Variant || x; }).filter(function(x){ return [].concat(x.Sku || []).some(function(k){ return N(k.value) === sab; }); })[0];
        return {l: p.id + '.' + (z ? z.id : 0) + '.' + qt};
      });
    }).catch(function(){ return {falta: nome}; });
  }
  function vai(b){
    if (b.disabled) return; b.disabled = true; b.textContent = 'Colocando no carrinho';
    Promise.all([].map.call(document.querySelectorAll('.app__order-products__product'), item)).then(function(l){
      l = l.filter(Boolean); var ok = l.filter(function(x){ return x.l; }).map(function(x){ return x.l; });
      if (ok.length) { location.href = '/?denovo=' + ok.join('_'); return; }
      b.textContent = 'Esse pedido não tem produto à venda agora';
    });
  }
  var css = 'display:inline-block;border:0;border-radius:4px;background:#111;color:#fff;font-weight:700;font-size:13px;line-height:1.2;padding:9px 14px;cursor:pointer;text-decoration:none;font-family:inherit';
  function tela(){
    if (!/^\/my-account\/orders/.test(location.pathname)) return;
    var h = document.querySelector('.app__order-products__header'), sec = h && h.parentElement;
    if (sec && document.querySelector('.app__order-products__product') && !document.getElementById('cw-dn')) {
      var b = document.createElement('button'); b.id = 'cw-dn'; b.type = 'button'; b.textContent = 'Comprar de novo'; b.style.cssText = css + ';font-size:15px;padding:13px 22px;margin:14px 0 4px';
      b.onclick = function(){ vai(b); }; sec.appendChild(b);
      if (location.hash === '#denovo') { try { history.replaceState(history.state, '', location.pathname); } catch(e){} vai(b); }
    }
    [].forEach.call(document.querySelectorAll('.app__order-list__order'), function(o){
      if (o.querySelector('.cw-dnl')) return;
      var a = [].filter.call(o.querySelectorAll('a[href*="/my-account/orders/"]'), function(x){ return /Ver detalhes/i.test(x.textContent); })[0]; if (!a) return;
      var c = document.createElement('a'); c.className = 'cw-dnl'; c.href = a.getAttribute('href').split('#')[0] + '#denovo'; c.textContent = 'Comprar de novo'; c.style.cssText = css + ';margin-right:8px'; a.parentNode.insertBefore(c, a);
    });
  }
  tela(); setInterval(tela, 700);
})();

/* 26/12/2026: regata de brinde a partir de R$ 399,90 (site/regata.js). Vai até 31/01 (Juliano 31/12). Apagar depois de 01/02. */
(function(){ if (window.cwRegata || Date.now() >= Date.parse('2027-02-02T00:00:00-03:00') || /^\/(checkout|admin)/.test(location.pathname)) return; var j = document.createElement('script'); j.async = true; j.src = 'https://cwtrends.github.io/promos-de-sabado/site/regata.js?v=' + Math.floor(Date.now() / 6e5); j.onerror = function(){ var k = document.createElement('script'); k.src = 'https://cdn.jsdelivr.net/gh/Cwtrends/promos-de-sabado@main/site/regata.js'; document.head.appendChild(k); }; (document.head || document.documentElement).appendChild(j); })();

/* 26/12/2026 (Juliano 20h11): regra de troca de brinde na página Política de Trocas. A página da Tray não muda pela API, então o trecho entra por aqui, antes de "Reembolso de Valores". */
(function(){
  if (!/^\/politica-de-trocas/.test(location.pathname)) return;
  function poe(){
    var d = document.querySelector('.is-custom-page .board_htm'); if (!d || document.getElementById('cw-troca-brinde')) return;
    var h = [].filter.call(d.querySelectorAll('h3'), function(x){ return /Reembolso de Valores/i.test(x.textContent); })[0];
    var b = document.createElement('div'); b.id = 'cw-troca-brinde'; b.style.marginBottom = '18px';
    b.innerHTML = '<h3><strong>Troca de Brindes</strong></h3>' +
      '<p>Camiseta, regata e outros brindes com tamanho vão no tamanho que você escolheu na compra. Se quiser trocar o tamanho, a troca é presencial, na loja da Av. Anita Garibaldi, 1874, em Curitiba, com a peça sem uso e conforme os tamanhos disponíveis no dia. A peça passa por análise antes da troca.</p>' +
      '<p>Se preferir trocar por envio, o frete de ida e o de volta são por sua conta.</p>' +
      '<p>Brinde com defeito, ou enviado em tamanho diferente do que você escolheu, a gente resolve e o frete é por nossa conta.</p>' +
      '<p>Se você desistir da compra dentro dos 7 dias, o brinde volta junto com o produto.</p>';
    if (h) d.insertBefore(b, h); else d.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poe); poe();
})();

/* 26/12/2026: ANALYTICS CERTO NO CARRINHO. 1) na página do produto a Tray manda o 1o [data-product-id] da página, que era sempre o whey do menu (produto 1): agora o 1o é o produto da página.
   2) compra pela lista, busca e ofertas não mandava add_to_cart nenhum: agora manda, com o item lido do carrinho. */
(function(){
  var W = window, D = document; if (W.cwGa4On || /^\/(checkout|admin)/.test(location.pathname)) return; W.cwGa4On = 1; var sub = 0;
  function marca(){ if (D.querySelector('meta[data-product-id]')) return; var i = D.querySelector('input[name="ProductComment[product_id]"]'), id = i && i.value, d = W.dataLayer || []; if (!id && D.getElementById('form_comprar')) for (var k = 0; k < d.length; k++) if (d[k] && d[k].idProduct) { id = d[k].idProduct; break; } if (!id || !/^\d+$/.test(String(id)) || !D.getElementById('form_comprar')) return; var m = D.createElement('meta'); m.setAttribute('data-product-id', id); D.head.insertBefore(m, D.head.firstChild); }
  cwCedo(marca); D.addEventListener('DOMContentLoaded', marca); W.addEventListener('load', marca);
  W.addEventListener('submit', function(e){ marca(); if (e.target && e.target.id === 'form_comprar') sub = Date.now(); }, true);
  function n(t){ return String(t || '').toLowerCase().replace(/\(ref\.[\s\S]*$/, '').replace(/[^a-z0-9à-ú]+/g, ' ').trim(); }
  function manda(nome, q){ var s = ''; try { s = cart.session(); } catch (x) {} if (!s || !W.dataLayerGa4 || Date.now() - sub < 8000) return;
    fetch('/web_api/carts/' + s, { credentials: 'same-origin', cache: 'no-store' }).then(function(r){ return r.json(); }).then(function(l){ var a = n(nome), v = (l || []).map(function(x){ return x.Cart; }).filter(function(c){ return +c.price > 0.05; }), c = v.filter(function(c){ var b = n(c.product_name); return a && (b.indexOf(a.slice(0, 22)) === 0 || a.indexOf(b.slice(0, 22)) === 0); }).pop() || v[v.length - 1]; if (!c) return;
      var qt = +q || 1; (function(){ W.dataLayerGa4.push(arguments); })('event', 'add_to_cart', { currency: 'BRL', value: Math.round(c.price * qt * 100) / 100, items: [{ item_id: String(c.product_id), item_name: String(c.product_name).replace(/\s*\(Ref\.[\s\S]*$/, '').replace(/<[^>]*>/g, ' ').trim(), price: +c.price, quantity: qt }], cw_onde: 'lista' });
      /* 27/12: o Pixel Meta novo da Tray só avisa o carrinho na página do produto; pela lista a gente avisa */ try { var px = W.fbq && W.fbq.getState && (W.fbq.getState().pixels || [])[0]; if (px) W.fbq('trackSingle', px.id, 'AddToCart', { content_ids: [String(c.product_id)], content_type: 'product', content_name: String(c.product_name).replace(/\s*\(Ref\.[\s\S]*$/, '').replace(/<[^>]*>/g, ' ').trim(), value: Math.round(c.price * qt * 100) / 100, currency: 'BRL' }, { eventID: 'cwl' + c.product_id + '.' + Date.now() }); } catch (x) {} }).catch(function(){}); }
  setInterval(function(){ var f = W.cwAvisoCarrinho; if (!f || f.cwga) return; var g = function(a, b){ try { manda(a, b); } catch (x) {} return f.apply(this, arguments); }; g.cwga = 1; g.cwja = f.cwja; W.cwAvisoCarrinho = g; }, 400);
})();

/* 26/12/2026 (auditoria do GPT, ok do Juliano 20h18: "tomem partido"): 1) COMPRAR AGORA na página do produto: põe no carrinho pelo caminho normal (sabor, tamanho, brinde) e segue direto pro pagamento.
   2) no computador, foto da listagem mais baixa pra preço e botão aparecerem sem rolar. 3) busca: quem tem todas as palavras vem primeiro, e palavra escrita errada é corrigida. */
(function(){
  if (window.cwJaOn || /^\/(checkout|admin)/.test(location.pathname)) return; window.cwJaOn = 1;
  var D = document, st = D.createElement('style');
  st.textContent = '.cwja{display:block;width:100%;box-sizing:border-box;margin:10px 0 0;padding:15px 12px;border:2px solid #111;border-radius:6px;background:#fff;color:#111;font:700 14px Montserrat,Arial,sans-serif;text-align:center;cursor:pointer}.cwja:hover{background:#111;color:#fff}.cwja[disabled]{opacity:.6;cursor:default}'
    + '.cwp-f .cwja-b img{display:none}.cwp-f .cwja-b button:not(.cwja-f){flex:0 0 50px!important;width:50px!important;min-width:0!important;padding:0!important;font-size:0!important;border:2px solid #111!important;border-radius:6px;background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23111%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Ccircle cx=%279%27 cy=%2720%27 r=%271.3%27/%3E%3Ccircle cx=%2718%27 cy=%2720%27 r=%271.3%27/%3E%3Cpath d=%27M2 3h3l2.6 11.5h11L21 7.5%27/%3E%3Cpath d=%27M13.5 4v6M10.5 7h6%27/%3E%3C/svg%3E") center/26px no-repeat!important}.cwp-f .cwja-b .cwp-p{flex:1;min-width:0;overflow:hidden}.cwp-f .cwja-b .cwp-p span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cwp-f .cwja-b .cwja-f{flex:0 0 142px!important;height:48px;border:0;border-radius:6px;background:#3ED90C;color:#111;font:800 14px Montserrat,Arial,sans-serif;cursor:pointer}@media(max-width:380px){.cwp-f .cwja-b{gap:8px}.cwp-f .cwja-b .cwja-f{flex-basis:118px!important;font-size:13px}.cwp-f .cwja-b button:not(.cwja-f){flex-basis:46px!important;width:46px!important}}'
    /* 27/12: o aviso subia deslizando e quem tocava em "Ir pro pagamento" na hora acertava o vazio. Agora ja nasce no lugar */
    + '#cwav,#cwav.on{transform:translate(-50%,0)!important;transition:opacity .1s!important}#cwav{opacity:0;visibility:hidden}#cwav.on{opacity:1;visibility:visible}'
    + '#cwav .cwja-a~.cwav-v{background:#fff!important;color:#111!important;border:1px solid #111!important}#cwav .cwja-a{background:#3ED90C!important;color:#111!important;border:0!important;border-radius:6px!important;font-weight:800!important;padding:11px 14px!important;cursor:pointer}'
    + '@media(min-width:992px){.showcase-catalog .product .image{height:180px!important}.showcase-catalog .product .image .space-image{height:180px!important;padding:0!important;display:flex!important;align-items:center;justify-content:center}.showcase-catalog .product .image .space-image img{position:static!important;transform:none!important;width:auto!important;max-width:88%!important;height:170px!important;object-fit:contain!important;margin:0 auto!important}.showcase-catalog .product .product-info{padding-top:8px!important}.col-content .catalog-header{margin-top:-14px}.catalog-cols .breadcrumb{margin-bottom:12px!important;margin-top:-14px}}';
  D.head.appendChild(st);
  function vis(e){ return !!(e && e.offsetParent); }
  /* 27/12: 1) na 1ª página da visita a Tray responde vários pedidos ao mesmo tempo e cada um abre um carrinho: o produto entrava num e a página olhava outro, vazio.
     Assim que a página fica pronta, acerta qual é o carrinho que vale (1 vez por visita).
     2) quem marca o sabor e toca em Comprar em seguida: a Tray demora pra confirmar o sabor (variant_selected).
     O toque dado antes disso espera (no máximo 3 s) e segue sozinho. */
  var cedoT = 0, sesOk = false, sesT = 0; try { sesOk = sessionStorage.getItem('cwSesOk') === '1'; } catch (x) {}
  function calma(){ var n = (performance.timing || {}).domContentLoadedEventEnd; return !!n && Date.now() - n > 150 && !(window.jQuery && window.jQuery.active); }
  function acerta(){
    if (sesT) return; sesT = 1; function fim(){ sesOk = true; try { sessionStorage.setItem('cwSesOk', '1'); } catch (x) {} }
    fetch('/nocache/app.php', { credentials: 'same-origin', cache: 'no-store' }).then(function(r){ return r.json(); }).then(function(d){
      var a = cart.session(), h = d && d.hash; if (h && /^\w{20,}$/.test(h) && a && a !== h) [].forEach.call(D.querySelectorAll('html,[data-session]'), function(e){ [].forEach.call(e.attributes, function(k){ if (k.value === a) e.setAttribute(k.name, h); }); });
    }).catch(function(){}).then(fim);
  }
  if (!sesOk) { var sesI = setInterval(function(){ if (calma()) { clearInterval(sesI); acerta(); } }, 60); setTimeout(function(){ clearInterval(sesI); sesOk = true; }, 12000); }
  function pronta(){
    if (!sesOk || !calma()) return false;
    var f = D.getElementById('form_comprar'), s = f && f.querySelector('[name="variant_selected"]'), a = f && f.querySelector('[name="variacao"]');
    return !(s && a && +a.value > 0 && s.value === '0');
  }
  window.addEventListener('click', function(e){
    var b = e.target && e.target.closest && e.target.closest('#button-buy'); if (!b || b.cwVai || (!cedoT && pronta())) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (cedoT) return; cedoT = Date.now();
    (function g(){ if (!pronta() && Date.now() - cedoT < 3000) return setTimeout(g, 50); cedoT = 0; b.cwVai = 1; try { b.click(); } finally { b.cwVai = 0; } })();
  }, true);
  /* 27/12 17h30: o mesmo na lista e na busca (Comprar do tema e o nosso com caixinha de sabor): toque antes de acertar o carrinho punha o produto num carrinho e a loja mostrava outro, vazio */
  window.addEventListener('click', function(e){
    var b = e.target && e.target.closest && e.target.closest('form.add-to-cart,.cwp-c:not(.ph) .cwp-add'); if (!b || b.cwVai || (!b.cwEsp && sesOk && calma())) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (b.cwEsp) return; b.cwEsp = Date.now(); b.style.opacity = '.55';
    (function g(){ if (!(sesOk && calma()) && Date.now() - b.cwEsp < 3000) return setTimeout(g, 50); b.cwEsp = 0; b.style.opacity = ''; b.cwVai = 1; try { b.click(); } finally { b.cwVai = 0; } })();
  }, true);
  function ja(){
    var b = D.querySelector('#button-buy'), v = D.querySelector('.cwja');
    if (!b || !vis(b) || b.disabled || !/comprar/i.test(b.textContent || b.value || '')) { if (v && !v.disabled) v.style.display = 'none'; return; }
    if (v) { v.style.display = ''; return; }
    var cx = b.closest('#product-form-box') || b.parentNode; v = D.createElement('button'); v.type = 'button'; v.className = 'cwja'; v.textContent = 'Comprar agora'; cx.parentNode.insertBefore(v, cx.nextSibling);
    v.onclick = function(){ compra(v); };
    /* 26/12: os avisos (devolução, recesso) entravam entre os 2 botões e o Comprar agora descia na hora do clique. Fica sempre colado no Comprar. */
    if (!cx.getAttribute('data-cwja')) { cx.setAttribute('data-cwja', '1'); new MutationObserver(function(){ var b2 = D.querySelector('.cwja'); if (b2 && cx.nextElementSibling !== b2) cx.parentNode.insertBefore(b2, cx.nextSibling); }).observe(cx.parentNode, { childList: true }); }
  }
  /* carrinho pronto: confere a regata e abre o pagamento */
  function segue(v, fim){
    function vai(){ try { (window.dataLayer = window.dataLayer || []).push({event: 'cw_comprar_agora', cw_onde: v.className}); } catch (x) {} v.disabled = true; v.textContent = 'Abrindo...'; window.cwPagar.ir(); setTimeout(fim, 9000); }
    (window.cwRgLe ? window.cwRgLe() : Promise.resolve()).catch(function(){}).then(function(){
      var g = D.createElement('button'); g.type = 'button'; g.style.display = 'none'; g.onclick = function(){ g.remove(); vai(); }; D.body.appendChild(g);
      var ok = { preventDefault: function(){}, stopImmediatePropagation: function(){}, stopPropagation: function(){} };
      if (window.cwRgBarra && window.cwRgBarra(g, ok)) return fim(); /* ganhou a regata e falta o tamanho: a janela dela chama o vai() depois */
      g.remove(); vai();
    });
  }
  function compra(v){
    var b = D.querySelector('#button-buy'), t = v.textContent; if (!b) return; if (!window.cwPagar) return b.click();
    var T = Date.now(), ini, ant = null; if (window.cwPreCk) window.cwPreCk(); v.disabled = true; v.textContent = 'Abrindo...';
    function fim(){ v.disabled = false; v.textContent = t; }
    /* produto sem brinde e sem troca: a 1ª mudança do carrinho já é a final */
    var pid = (D.querySelector('#form_comprar [name="product_id"], #product_id, input[name="ProductComment[product_id]"]') || {}).value || (((D.querySelector('#form_comprar') || {}).action || '').match(/IdProd=(\d+)/) || [])[1] || '', cg = []; try { cg = JSON.parse(localStorage.getItem('cwCgIds') || '[]'); } catch (x) {}
    var direto = !!pid && cg.length > 0 && cg.map(String).concat(window.cwBrV || []).indexOf(String(pid)) < 0 && !D.querySelector('#cwtk-aviso, #form_comprar.is-kit');
    /* espera o carrinho mudar e parar de mudar (a troca pelo item com brinde acontece aqui) */
    function olha(){ window.cwPagar.conta().then(function(k){
      if (k && k !== ini && (k === ant || direto)) return segue(v, fim);
      if (k && k !== ini && k !== ant) window.cwPagar.prepara(); /* adianta enquanto confere se parou de mudar */
      ant = k; if (Date.now() - T > (k === ini ? 9000 : 15000)) return fim(); setTimeout(olha, k !== ini ? 300 : 150);
    }); }
    window.cwPagar.conta().then(function(k){ ini = k; b.click(); setTimeout(olha, 200);
      /* falta escolher algo (tamanho da camiseta, por exemplo): sobe até a escolha e solta o botão */
      setTimeout(function(){ var e = D.querySelector('.cwtam-erro, #span_erro_carrinho'); if (v.disabled && e && e.offsetParent && e.textContent.trim() && getComputedStyle(e).display !== 'none') { T = 0; e.scrollIntoView({block: 'center'}); } }, 1500); });
  }
  /* celular: na barra fixa, o Comprar vira o ícone do carrinho e o verde é o Comprar agora */
  function barra(){
    var c = D.querySelector('.cwp-f .cwp-b'), o = c && c.querySelector('button:not(.cwja-f)'), v = c && c.querySelector('.cwja-f'); if (!o) return;
    var b = D.querySelector('#button-buy'), pode = b && !b.disabled && /^\s*comprar\s*$/i.test(o.textContent);
    if (!pode) { if (v && !v.disabled) { v.remove(); c.classList.remove('cwja-b'); } return; }
    if (v) return; c.classList.add('cwja-b'); o.setAttribute('aria-label', 'Pôr no carrinho'); v = D.createElement('button'); v.type = 'button'; v.className = 'cwja-f'; v.textContent = 'Comprar agora'; v.onclick = function(e){ e.stopPropagation(); compra(v); }; c.appendChild(v);
  }
  /* listagem, busca e home: o aviso "Foi pro carrinho" ganha o botão que vai direto pro pagamento */
  function aviso(){ var f = window.cwAvisoCarrinho; if (!f || f.cwja) return; var n = function(){ var r = f.apply(this, arguments); try { var x = D.querySelector('#cwav .cwav-b'); if (x && !x.querySelector('.cwja-a') && window.cwPagar) { var g = D.createElement('button'); g.type = 'button'; g.className = 'cwja-a'; g.textContent = 'Ir pro pagamento'; g.onclick = function(){ segue(g, function(){ g.disabled = false; g.textContent = 'Ir pro pagamento'; }); }; x.insertBefore(g, x.firstChild); } } catch (e) {} return r; }; n.cwja = 1; n.cwga = f.cwga; window.cwAvisoCarrinho = n; }
  setInterval(function(){ barra(); aviso(); }, 500); barra(); aviso();
  ja(); if (window.cwCedo) cwCedo(ja); setInterval(ja, 1000);

  /* busca */
  if (!/\/loja\/busca\.php/.test(location.pathname)) return;
  function n(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  var q = n(new URLSearchParams(location.search).get('palavra_busca')), ws = q.split(' ').filter(function(w){ return w.length > 1; }); if (!ws.length) return;
  function dist(a, b){ if (Math.abs(a.length - b.length) > 2) return 9; var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { var u = [i]; for (j = 1; j <= b.length; j++) u[j] = Math.min(p[j] + 1, u[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = u; } return p[b.length]; }
  var V = 'whey protein proteina concentrado isolado hidrolisado creatina creapure monohidratada titanium dux nutrata adaptogen vitafor integralmedica probiotica prograss trustfuel demons black skull darkness under labz bodyaction universal optimum gold standard caffeine supercoffee coqueteleira camiseta regata cropped termogenico cafeina glutamina bcaa colageno omega vitamina magnesio multivitaminico hipercalorico pasta amendoim barra protein chocolate baunilha morango prestigio beef vegetal gummy goma melatonina zma beta alanina arginina citrulina pre treino carnitina maltodextrina dextrose palatinose eletrolitos hydrolite tasty hot horus psichotic insane clown rampage vasculor'.split(' ');
  function itens(){ return [].slice.call(D.querySelectorAll('.showcase-catalog ul.list-product > li.item')); }
  function ordena(){
    var l = itens(); if (l.length < 2 || ws.length < 2 || l[0].parentNode.getAttribute('data-cwo') || /ordem|order|variacao=|page=|pg=/i.test(location.search.replace(/palavra_busca=[^&]*/, ''))) return; l[0].parentNode.setAttribute('data-cwo', '1');
    var tem = [], nao = []; l.forEach(function(e){ var t = ' ' + n(e.textContent.slice(0, 1200)); (ws.every(function(w){ return t.indexOf(' ' + w) >= 0; }) ? tem : nao).push(e); });
    if (tem.length && nao.length) tem.concat(nao).forEach(function(e){ e.parentNode.appendChild(e); });
  }
  function corrige(){
    if (/[?&]cwc=1/.test(location.search)) return; var l = itens();
    if (l.length && (ws.length < 2 || l.some(function(e){ var t = ' ' + n(e.textContent.slice(0, 1200)); return ws.every(function(w){ return t.indexOf(' ' + w) >= 0; }); }))) return;
    var m = 0, c = ws.map(function(w){ if (w.length < 4 || V.indexOf(w) >= 0) return w; var o = V.map(function(x){ return [x, dist(w, x)]; }).sort(function(a, b){ return a[1] - b[1]; })[0]; if (o && o[1] <= (w.length > 6 ? 2 : 1)) { m = 1; return o[0]; } return w; });
    if (m) location.replace('/loja/busca.php?loja=920697&cwc=1&palavra_busca=' + encodeURIComponent(c.join(' ')));
  }
  function roda(){ ordena(); corrige(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', roda); else roda();
})();

/* 27/12/2026 (prévia aprovada pelo Juliano 1h33): quem vem do anúncio via o brinde só 2 telas abaixo. No celular, uma faixa com o brinde fica colada em cima da barra de compra
   até o quadro do brinde aparecer na tela. Copia o #cwtk-aviso: sem quadro (cupom, brinde sem estoque), sem faixa. Tocar leva até o quadro. */
(function(){
  if (window.cwBrTopoOn || /^\/(checkout|admin)/.test(location.pathname)) return; window.cwBrTopoOn = 1;
  var D = document, f = null, st = D.createElement('style');
  st.textContent = '.cwbt{display:none}@media(max-width:768px){.cwbt{display:flex;align-items:center;gap:10px;box-sizing:border-box;width:auto;margin:-9px -14px 9px;padding:7px 14px;background:#F1FBF0;border:0;border-bottom:1px solid #d6efd2;font:600 13px/1.25 Montserrat,Arial,sans-serif;color:#111;text-align:left;cursor:pointer}.cwbt[hidden]{display:none}.cwbt img{width:40px!important;height:40px!important;object-fit:contain;box-sizing:border-box;background:#fff;border:2px solid #3ED90C;border-radius:50%;flex:none;display:block!important}.cwbt b{color:#15803d;font-weight:800}}';
  D.head.appendChild(st);
  function ve(){
    var a = D.getElementById('cwtk-aviso'), p = D.querySelector('.cwp-f');
    if (!a || !p || !a.offsetParent) { if (f) f.hidden = true; return; }
    var nome = ((a.querySelector('b') || {}).textContent || '').trim(), im = a.querySelector('img'); if (!nome) return;
    if (!f) { f = D.createElement('div'); f.className = 'cwbt'; f.setAttribute('role', 'button'); f.onclick = function(){ var x = D.getElementById('cwtk-aviso'); if (x) x.scrollIntoView({block: 'center', behavior: 'smooth'}); }; }
    if (f.cwN !== nome) { f.cwN = nome; f.textContent = ''; if (im) { var i = D.createElement('img'); i.alt = ''; i.src = im.currentSrc || im.src; f.appendChild(i); } var s = D.createElement('span'), b = D.createElement('b'); s.textContent = 'Comprando esse, ganhe '; b.textContent = nome; s.appendChild(b); f.appendChild(s); }
    if (f.parentNode !== p) p.insertBefore(f, p.firstChild);
    f.hidden = a.getBoundingClientRect().top < innerHeight - 90;
  }
  var t = 0; function logo(){ if (t) return; t = requestAnimationFrame(function(){ t = 0; ve(); }); }
  function liga(){ if (!D.getElementById('form_comprar')) return; ve(); addEventListener('scroll', logo, {passive: true}); addEventListener('resize', logo); new MutationObserver(logo).observe(D.body, {childList: true, subtree: true}); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', liga); else liga();
})();

/* 27/12/2026 (Juliano 10h59 e auditoria): o sabor escolhido acompanha o cliente.
   1) lista, busca e janela de sabor: escolheu o sabor, a foto troca e o link do card já abre naquele sabor. 2) busca com o sabor escrito ("whey dux chocolate") já marca o sabor no card e na página.
   3) Ver kit leva o sabor escolhido pro 1º item que aceita; o que falta fica pedindo escolha. 4) kit sem todos os sabores: o Comprar agora leva até o que falta, sem ficar em "Abrindo...". */
(function(){
  var W = window, D = document; if (W.cwSaborOn || /^\/(checkout|admin)/.test(location.pathname)) return; W.cwSaborOn = 1;
  var FT = {}, INI = (location.search.match(/[?&]variant_id=(\d+)/) || [])[1] || '';
  function n(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function pal(s){ return n(s).split(' ').filter(function(w){ return w && !/^(de|do|da|e|com|sabor)$/.test(w); }); }
  function foto(v){ return FT[v] || (FT[v] = fetch('/web_api/products/variants/' + v, { credentials: 'same-origin' }).then(function(r){ return r.json(); }).then(function(d){ d = d.Variant || d; var i = (d.VariantImage || [])[0]; return i ? { g: i.https || '', p: (i.thumbs && i.thumbs[180] && i.thumbs[180].https) || i.https || '' } : null; }).catch(function(){ delete FT[v]; return null; })); }
  /* só troca depois que a foto nova baixou; se a pessoa mudar de novo no meio, vale a última */
  function poe(im, v, tam){ if (!im) return; if (!im.cwO) im.cwO = im.currentSrc || im.src; im.cwV = v; if (!v) { im.src = im.cwO; return; }
    foto(v).then(function(f){ if (im.cwV !== v) return; var u = f && f[tam]; if (!u) { im.src = im.cwO; return; } var x = new Image(); x.onload = function(){ if (im.cwV === v) { im.removeAttribute('srcset'); im.src = u; } }; x.src = u; }); }
  /* qual opção o texto da busca aponta: tem que ser uma só */
  function acha(ops, q, nome){
    var nm = pal(nome), s = pal(q).filter(function(w){ return nm.indexOf(w) < 0; }); if (!s.length) return null;
    var l = ops.map(function(o){ return { o: o, w: pal(o.t) }; }).filter(function(x){ return x.w.length; });
    var a = l.filter(function(x){ return x.w.every(function(w){ return s.indexOf(w) >= 0; }); }), m = Math.max.apply(null, a.map(function(x){ return x.w.length; }).concat(0)); a = a.filter(function(x){ return x.w.length === m; });
    if (a.length === 1) return a[0].o; if (a.length) return null;
    var c = s.filter(function(w){ return l.some(function(x){ return x.w.indexOf(w) >= 0; }); }); if (!c.length) return null;
    a = l.filter(function(x){ return c.every(function(w){ return x.w.indexOf(w) >= 0; }); }); return a.length === 1 ? a[0].o : null;
  }
  function busca(u){ try { u = new URL(u, location.href); return u.host === location.host && /\/loja\/busca\.php/.test(u.pathname) ? u.searchParams.get('palavra_busca') || '' : ''; } catch (e) { return ''; } }

  /* ---- card ---- */
  function links(c, v){ [].forEach.call(c.querySelectorAll('a.space-image, a.product-info, a.product-button'), function(a){ try { var u = new URL(a.href); if (v) u.searchParams.set('variant_id', v); else u.searchParams.delete('variant_id'); a.href = u.href; } catch (e) {} }); }
  function card(se){ var c = se.closest('div.product'); if (!c) return; poe(c.querySelector('.image img'), se.value, 'g'); links(c, se.value); }
  D.addEventListener('change', function(e){ var s = e.target; if (s && s.matches && s.matches('.cwp-c select')) { s.cwMao = 1; card(s); } }, true);
  /* comprou pela lista: a caixinha volta pra "Escolha o sabor" e a foto volta junto */
  D.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('.cwp-c .cwp-add'), s = b && b.closest('.cwp-c').querySelector('select'); if (!s || !s.value) return; var k = 0, t = setInterval(function(){ if (!s.value) { clearInterval(t); card(s); } else if (++k > 40) clearInterval(t); }, 250); }, true);
  var Q = busca(location.href);
  if (Q) { var vz = 0, iv = setInterval(function(){ [].forEach.call(D.querySelectorAll('.showcase-catalog .cwp-c:not(.ph) select'), function(s){ if (s.cwQ) return; s.cwQ = 1; if (s.value || s.cwMao) return;
      var c = s.closest('div.product'), o = acha([].filter.call(s.options, function(x){ return x.value; }).map(function(x){ return { v: x.value, t: x.text.split(' · ')[0] }; }), Q, c && c.getAttribute('data-ga4-name')); if (o) { s.value = o.v; card(s); } }); if (++vz > 120) clearInterval(iv); }, 250); }

  /* ---- janela de sabor ---- */
  D.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('#cwq .cwq-s button[data-v]'); if (!b) return; var v = String(b.getAttribute('data-v')).split('-')[0], j = b.closest('#cwq'); if (!/^\d+$/.test(v) || j.querySelectorAll('.cwq-s').length > 1) return;
    poe(j.querySelector('.cwq-top img'), v, 'p'); var a = j.querySelector('a.cwq-v'); if (a) try { var u = new URL(a.href); u.searchParams.set('variant_id', v); a.href = u.href; } catch (x) {} });

  /* ---- página do produto e do kit ---- */
  function op(r){ return r.closest('label') || r.parentNode; }
  function liga(){
    var f = D.getElementById('form_comprar'); if (!f) return;
    if (/\bis-kit\b/.test(f.className) || f.querySelector('.tray-kit-item')) return kit(f);
    var rs = [].slice.call(f.querySelectorAll('input[type=radio][name^=radioVariant]')); if (rs.length < 2) return;
    var esc = rs.some(function(r){ return r.value === INI; }) ? INI : '';
    if (!esc) { var o = acha(rs.filter(function(r){ return !r.disabled; }).map(function(r){ return { r: r, t: op(r).textContent }; }), busca(D.referrer), (D.querySelector('h1') || {}).textContent); if (o && !o.r.checked) { op(o.r).click(); } if (o) esc = o.r.value; }
    f.addEventListener('change', function(e){ if (e.isTrusted && /^radioVariant/.test(e.target.name || '')) { esc = e.target.value; leva(); } }, true);
    f.addEventListener('click', function(e){ if (e.isTrusted && e.target.closest('.lista_radios li')) setTimeout(function(){ var r = f.querySelector('input[type=radio][name^=radioVariant]:checked'); if (r) { esc = r.value; leva(); } }, 60); }, true);
    function leva(){ if (/^\d+$/.test(esc)) [].forEach.call(D.querySelectorAll('#cwkp a.cwkp-b'), function(a){ var h = a.href.split('#')[0] + '#cwv=' + esc; if (a.href !== h) a.href = h; }); }
    var k = 0, t = setInterval(function(){ leva(); if (++k > 40) clearInterval(t); }, 400);
  }
  function grupos(f){ return [].filter.call(f.querySelectorAll('li.tray-kit-item [data-id="menuVars"]'), function(g){ return g.querySelector('input[type=radio]'); }); }
  function kit(f){
    var st = D.createElement('style'); st.textContent = '.cwsb-av{margin:6px 0 2px;font-size:13px;line-height:1.35;color:#8a4b00}.cwsb-ok{margin:6px 0 2px;font-size:13px;line-height:1.35;color:#14640a;font-weight:600}@keyframes cwsb{0%,100%{box-shadow:0 0 0 0 rgba(61,220,16,0)}50%{box-shadow:0 0 0 5px rgba(61,220,16,.55)}}.cwsb-p{animation:cwsb .6s 3;border-radius:8px}'; D.head.appendChild(st);
    function pend(){ return grupos(f).filter(function(g){ return !g.querySelector('input[type=radio]:checked'); }); }
    var v = (location.hash.match(/[#&]cwv=(\d+)/) || [])[1];
    if (v) { var g = grupos(f), r = null; g.some(function(x){ return r = [].filter.call(x.querySelectorAll('input[type=radio]'), function(i){ return i.value.split('-')[0] === v && !i.disabled; })[0]; });
      if (r) { var gr = r.closest('[data-id="menuVars"]'); if (!gr.querySelector('input[type=radio]:checked')) op(r).click(); }
      else if (g.length) fetch('/web_api/products/variants/' + v).then(function(x){ return x.json(); }).then(function(d){ var s = (((d.Variant || {}).Sku || [])[0] || {}).value; if (!s) return; var m = D.createElement('div'); m.className = 'cwsb-av'; m.textContent = s + ' não entra nesse kit. Escolha um dos sabores abaixo.'; g[0].insertBefore(m, g[0].firstChild); }).catch(function(){}); }
    function vai(e){ var p = pend(); if (!p.length) return; e.preventDefault(); e.stopImmediatePropagation(); p[0].scrollIntoView({ block: 'center', behavior: 'smooth' }); p[0].classList.remove('cwsb-p'); void p[0].offsetWidth; p[0].classList.add('cwsb-p'); }
    W.addEventListener('click', function(e){ if (e.target.closest && e.target.closest('.cwja, .cwp-b button')) vai(e); }, true);
    /* a barra fixa diz o que falta */
    function barra(){ var p = pend(), gs = grupos(f), t = ''; if (p.length) t = gs.length > 1 && p.length === 1 ? 'Falta 1 sabor' : p.length > 1 ? 'Falta escolher ' + p.length + ' sabores' : 'Falta o sabor';
      [].forEach.call(D.querySelectorAll('.cwp-f .cwja-f'), function(b){ if (b.disabled) return; var x = p.length ? (p.length === 1 && gs.length > 1 ? 'Escolher o ' + (gs.indexOf(p[0]) + 1) + 'º sabor' : p.length > 1 ? 'Escolher sabores' : 'Escolher o sabor') : 'Comprar agora'; if (b.textContent !== x) b.textContent = x; }); }
    setInterval(barra, 300); f.addEventListener('change', function(){ setTimeout(barra, 30); }, true); barra();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', liga); else liga();
})();

/* 27/12/2026: página "não encontramos" no celular saía com o texto cortado na esquerda e sem saída. Agora traz a busca de novo (com o que a pessoa digitou) e atalhos. */
(function(){
  var D = document, K = 'cwUltBusca'; if (/^\/(checkout|admin)/.test(location.pathname) || window.cwSemResOn) return; window.cwSemResOn = 1;
  D.addEventListener('submit', function(e){ var i = e.target && e.target.querySelector && e.target.querySelector('input[name="palavra_busca"]'); if (i && i.value.trim()) try { sessionStorage.setItem(K, i.value.trim().slice(0, 80)); } catch (x) {} }, true);
  if (!/^\/sem-resultados-na-busca\/?$/.test(location.pathname)) return;
  function faz(){
    var h = [].filter.call(D.querySelectorAll('h1,h2,h3,p,strong,div'), function(x){ return !x.children.length && /n[ãa]o encontramos o produto/i.test(x.textContent); })[0], pai = h && (h.closest('.page-content, .page-search, .board, section, main .container') || h.parentNode); if (!pai || D.querySelector('.cwsr')) return;
    var q = ''; try { if (/busca|cwtrends\.com\.br/.test(D.referrer)) q = sessionStorage.getItem(K) || ''; } catch (e) {}
    var b = D.createElement('div'); b.className = 'cwsr';
    b.innerHTML = '<style>.cwsr{box-sizing:border-box;max-width:640px;margin:18px auto 40px;padding:0 16px;font-family:Montserrat,Arial,sans-serif;color:#111;text-align:left}.cwsr h1{font-size:22px;line-height:1.25;font-weight:800;margin:0 0 6px;color:#111}.cwsr p{font-size:15px;line-height:1.45;margin:0 0 14px;color:#444}.cwsr form{display:flex;gap:8px;margin:0 0 20px}.cwsr input{flex:1;min-width:0;height:48px;box-sizing:border-box;border:1.5px solid #111;border-radius:8px;padding:0 12px;font-size:16px;background:#fff}.cwsr button{height:48px;border:0;border-radius:8px;background:#3ddc10;color:#0b0b0b;font-weight:800;font-size:15px;padding:0 18px}.cwsr .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cwsr a{display:flex;align-items:center;justify-content:center;min-height:48px;border:1.5px solid #d9d9d9;border-radius:8px;background:#fff;color:#111;font-weight:700;font-size:14px;text-decoration:none;text-align:center;padding:4px 8px}.cwsr a.o{grid-column:1/-1;background:#111;border-color:#111;color:#fff}</style><h1></h1><p></p><form action="/loja/busca.php" method="get"><input type="hidden" name="loja" value="920697"><input name="palavra_busca" aria-label="Buscar produto" placeholder="Ex.: whey dux"><button type="submit">Buscar</button></form><div class="g"><a class="o" href="/ofertas">Ver as ofertas de hoje</a><a href="/whey-protein">Whey</a><a href="/aminoacidos/creatina">Creatina</a><a href="/pre-treino">Pré treino</a><a href="/ofertas/kits-e-combos">Kits</a><a href="/vitaminas-e-minerais">Vitaminas</a><a href="/mais-vendidos">Mais vendidos</a></div>';
    b.querySelector('h1').textContent = 'Não achamos esse produto'; b.querySelector('p').textContent = q ? 'Você buscou "' + q + '". Tente com menos palavras ou vá direto na categoria.' : 'Busque pelo nome ou vá direto na categoria.'; b.querySelector('input[name="palavra_busca"]').value = q;
    pai.style.display = 'none'; pai.parentNode.insertBefore(b, pai);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', faz); else faz();
})();

/* 27/12/2026 (Juliano 11h30): Coqueteleira DC mostra o herói em vez da cor, na janela e na página do produto. Só muda o que aparece: o pedido, o Tiny e o estoque seguem pela cor.
   E a foto das opções não cobre mais o nome. */
(function(){
  var D = document; if (window.cwHeroiOn || /^\/(checkout|admin)/.test(location.pathname)) return; window.cwHeroiOn = 1;
  var H = { 7196: 'Mulher-Maravilha', 7198: 'Superman', 7200: 'Batman' }, COR = { 'Vermelho': H[7196], 'Azul': H[7198], 'Preto': H[7200] };
  var st = D.createElement('style'); st.textContent = '#cwq .cwq-s button.cwq-im img.cwfc{transform:scale(1.22)!important;clip-path:inset(9%)}#cwq .cwq-s button.cwq-im{height:auto;width:80px}.cwhe{display:block;margin-top:4px;font-size:12px;line-height:1.2;font-weight:600;color:#111;text-align:center}';
  (D.head || D.documentElement).appendChild(st);
  function tx(e, t){ if (e && e.textContent !== t) e.textContent = t; }
  function ve(){
    [].forEach.call(D.querySelectorAll('#cwq .cwq-im[data-v]'), function(b){ var n = H[String(b.getAttribute('data-v')).split('-')[0]]; if (n) tx(b.querySelector('span'), n); });
    [].forEach.call(D.querySelectorAll('#form_comprar li[data-variant-type][data-id]'), function(l){ var n = H[String(l.getAttribute('data-id')).split('-')[0]]; if (!n) return;
      var u = l.parentNode; if (!u.cwH) { u.cwH = 1; u.style.cssText += ';display:flex;flex-wrap:wrap;gap:12px;height:auto'; } if (!l.querySelector('.cwhe')) { l.style.cssText += ';width:auto;min-width:76px;height:auto;display:flex;flex-direction:column;align-items:center;overflow:visible'; var s = D.createElement('span'); s.className = 'cwhe'; s.textContent = n; l.appendChild(s); var i = l.querySelector('img'); if (i) { i.alt = n; i.title = n; } }
      var cx = l.closest('.cor_variacao, .tray-kit-item') || D, h = cx.querySelector('.texto_variacao h2'), c = cx.querySelector('[id^="cor_nome"]'); if (h) tx(h, 'Escolha o herói'); if (c) { var t = c.textContent.replace(/[():\s]/g, ''); if (COR[t]) c.textContent = ' ' + COR[t]; } });
  }
  var t = 0; new MutationObserver(function(){ if (!t) t = setTimeout(function(){ t = 0; ve(); }, 40); }).observe(D.documentElement, { childList: true, subtree: true, characterData: true }); ve();
})();

/* 27/12/2026 (ok do Juliano 12h56): loja física no topo de /contato: fachada, rota, ficha do Google, WhatsApp, horário, estacionamento, retirada e entrega. O aviso do recesso some sozinho em 05/01. */
(function(){
  if (window.cwCtOn || !/^\/contato\/?$/.test(location.pathname)) return; window.cwCtOn = 1;
  var FICHA='https://www.google.com/maps?cid=11048074677645406685',
      ROTA='https://www.google.com/maps/dir/?api=1&destination=CwTrends+Suplementos&destination_place_id=ChIJAQCMFPDl3JQR3fEKVWKlUpk',
      WA='https://api.whatsapp.com/send?phone=5541999798599';
  function vai(){
    var h=document.querySelector('.box-form'); if(!h||document.querySelector('.cwct')) return !!h;
    var rec=(window.cwCtAgora||Date.now())<Date.parse('2027-01-05T00:00:00-03:00');
    var c=document.createElement('style'); c.textContent=
    '.cwct{background:#fff;border-radius:12px;overflow:hidden;margin:0 0 28px;color:#111;box-shadow:0 1px 4px rgba(0,0,0,.08)}'+
    '.cwct *{box-sizing:border-box}.cwct-f{display:block;width:100%;height:auto!important;aspect-ratio:5/4;object-fit:cover}'+
    '.cwct-c{padding:18px 16px 16px}.cwct h2{font-size:20px;line-height:1.25;font-weight:700;margin:0 0 4px}'+
    '.cwct p{margin:0;font-size:15px;line-height:1.45}.cwct-r{background:#f8ead9;border-radius:8px;padding:10px 12px;margin:12px 0 0!important;font-weight:600}'+
    '.cwct-b{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0 4px}.cwct-b a{display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:8px;font-size:15px;font-weight:700;text-decoration:none;text-align:center;background:#fff;color:#111;border:1.5px solid #111}'+
    '.cwct-b a.p{grid-column:1/-1;background:#111;color:#fff}.cwct ul{list-style:none;margin:14px 0 0;padding:0}.cwct li{padding:12px 0;border-top:1px solid #eee;font-size:15px;line-height:1.45}.cwct li b{display:block;font-size:15px;margin-bottom:2px}'+
    '@media(min-width:900px){.cwct{display:grid;grid-template-columns:46% 54%}.cwct-f{height:100%!important;aspect-ratio:auto;object-position:18% 50%}.cwct-c{padding:26px 28px}.cwct h2{font-size:24px}}';
    document.head.appendChild(c);
    var d=document.createElement('section'); d.className='cwct'; d.setAttribute('aria-label','Loja física');
    d.innerHTML='<img class="cwct-f" src="https://cwtrends.github.io/promos-de-sabado/site/fotos/fachada/fachada-contato.jpg" alt="Fachada da loja na Av. Anita Garibaldi, 1874, em Curitiba" width="1000" height="800">'+
    '<div class="cwct-c"><h2>Av. Anita Garibaldi, 1874</h2><p>Boa Vista, Curitiba, PR. CEP 82200-540</p>'+
    (rec?'<p class="cwct-r">A loja está em recesso e volta em 05/01, às 9h. O site segue aberto e os pedidos saem a partir desse dia.</p>':'')+
    '<div class="cwct-b"><a class="p" href="'+ROTA+'" target="_blank" rel="noopener">Como chegar</a><a href="'+FICHA+'" target="_blank" rel="noopener">Ver no Google</a><a href="'+WA+'" target="_blank" rel="noopener">WhatsApp</a></div>'+
    '<ul><li><b>Horário</b>Segunda a sexta das 9h às 19h. Sábado das 9h às 15h. Domingo fechado.</li>'+
    '<li><b>Estacionamento</b>Tem estacionamento na loja.</li>'+
    '<li><b>Compre no site e retire aqui</b>'+(rec?'A retirada volta em 05/01. ':'')+'Fica pronto em até 2 horas e você recebe um e‑mail avisando. Pode mandar buscar por aplicativo.</li>'+
    '<li><b>Entrega</b>'+(rec?'A entrega volta em 05/01. ':'')+'Em Curitiba, pagou até 12h de segunda a sexta, chega no mesmo dia, à tarde. Frete grátis a partir de R$ 189,90 no Pix.</li></ul></div>';
    var cols=h.closest('.cols')||h; cols.parentNode.insertBefore(d,cols); return true;
  }
  if(!vai()){var n=0,t=setInterval(function(){if(vai()||++n>40)clearInterval(t)},100)}
})();

/* 27/12/2026 (Juliano, 16h31): sabor em inglês aparece em português, com o nome do rótulo entre parênteses. Só muda o que aparece; o cadastro na Tray, o Tiny e os kits continuam iguais.
   Sabor novo em inglês: acrescentar aqui. Nome de fantasia que não diz o sabor: confirmar na fábrica ou nos ingredientes antes de pôr aqui. */
(function(){
  var W = window, D = document; if (W.cwSabPt || /^\/(checkout|admin)/.test(location.pathname)) return; W.cwSabPt = 1;
  var T = { 'Apple Pie': 'Torta de Maçã', 'Caramel Smores': 'Caramelo com Marshmallow', 'Choco Truffle': 'Trufa de Chocolate', 'Chocolat Mint': 'Chocolate com Menta', 'Chocolate Mint': 'Chocolate com Menta', 'Choco Mint': 'Chocolate com Menta',
    'Chocolate Peanut Butter': 'Chocolate com Pasta de Amendoim', 'Crazy Mango': 'Manga', 'Mango Twist': 'Manga', 'Dark Chocolate': 'Chocolate Amargo', 'Double Chocolate': 'Chocolate Duplo', 'Double Rich Chocolate': 'Chocolate Duplo', 'Double Expresso': 'Café Expresso Duplo',
    'Dulce De Leche Cream': 'Doce de Leite Cremoso', 'Dulce De Leche Crunchy': 'Doce de Leite Crocante', 'Dulce de Leche': 'Doce de Leite', 'Freezin Cola': 'Cola', 'Fruit Punch': 'Ponche de Frutas', 'Gelato Di Latte': 'Sorvete de Leite', 'Grape': 'Uva', 'Grape Candy': 'Bala de Uva',
    'Green Apple': 'Maçã Verde', 'Green bomb': 'Maçã Verde', 'Iced Coffee': 'Café Gelado', 'Lime': 'Limão', 'Lemon': 'Limão', 'Melon Fresh': 'Melão', 'Milk Cream': 'Leite Cremoso', 'Orange': 'Laranja', 'Orange Juice': 'Suco de Laranja', 'Redberry': 'Frutas Vermelhas', 'Red Fruits': 'Frutas Vermelhas', 'Yellow Fruits': 'Frutas Amarelas',
    'Strawberry Banana': 'Morango com Banana', 'Strawberry Cream': 'Morango com Creme', 'Strawberry Milkshake': 'Milkshake de Morango', 'Tropical Fruit': 'Frutas Tropicais', 'Vanilla': 'Baunilha', 'Vanilla Cream': 'Baunilha Cremosa', 'Vanilla Late': 'Baunilha com Café', 'Vanilla Ice Cream': 'Sorvete de Baunilha',
    'White Mocha': 'Café com Chocolate Branco', 'White Mocca': 'Café com Chocolate Branco', 'Whitte Mocca': 'Café com Chocolate Branco', 'Peanut Butter': 'Pasta de Amendoim', 'Salted Caramel': 'Caramelo Salgado', 'Butter Cookies': 'Biscoito Amanteigado',
    /* 27/12: conferidos na fábrica ou nos ingredientes. Golden Triple: site da Dux. Blue Crystal: aroma de blueberry. Yellow Blood: aroma de frutas amarelas. Fruit Battle: frutas vermelhas com maracujá. Fruit (Ectoplasma): só o nome traduzido, a fábrica não diz qual fruta. Blue Vanilla fica em inglês: distribuidora diz baunilha azul, o rótulo na foto mostra blueberry (Insane Clown) e blue raspberry (Ectoplasma) */
    'Golden Triple': 'Leite, Leite Condensado e Chocolate Branco', 'Blue Crystal': 'Blueberry', 'Yellow Blood': 'Frutas Amarelas', 'Fruit Battle': 'Frutas Vermelhas com Maracujá', 'Strawbear Swiss': 'Morango', 'Fruit': 'Frutas' };
  function vai(){ [].forEach.call(D.querySelectorAll('select option:not([data-cwt]),span[id^=label_valor]:not([data-cwt]),#cwq .cwq-s button:not([data-cwt])'), function(e){
    e.setAttribute('data-cwt', '1'); var n = e.firstChild; while (n && !(n.nodeType === 3 && n.nodeValue.trim())) n = n.nextSibling; if (!n) return;
    var m = n.nodeValue.replace(/\s+/g, ' ').trim().split(' · ')[0]; if (Object.prototype.hasOwnProperty.call(T, m)) n.nodeValue = n.nodeValue.replace(/\s+/g, ' ').replace(m, T[m] + ' (' + m + ')'); }); }
  var p = 0; function agenda(){ if (p) return; p = 1; setTimeout(function(){ p = 0; try { vai(); } catch (x) {} }, 60); }
  cwCedo(vai); D.addEventListener('DOMContentLoaded', vai); new MutationObserver(agenda).observe(D.documentElement, { childList: true, subtree: true });
})();

/* 28/12/2026 (Juliano, 16h09): depois de "Limpar carrinho", quem já tinha se identificado via a tela de pagamento carregar 2 vezes. A Tray percebe o carrinho novo só lá dentro,
   chama /checkout/clear e recarrega. Aqui a mesma chamada é feita na loja, logo depois de limpar. Não mexe em carrinho, preço nem frete. */
(function(){
  if (window.cwLimpaId || /^\/(checkout|admin)/.test(location.pathname)) return; window.cwLimpaId = 1;
  /* 30/12: ?cwtray=1 desliga este conserto só naquela aba, pro suporte da Tray conseguir ver o defeito (chamado 2242106) */
  try { if (/[?&]cwtray=1\b/.test(location.search)) sessionStorage.setItem('cwLimpaOff', '1'); } catch (x) {}
  document.addEventListener('click', function(e){ try { if (sessionStorage.getItem('cwLimpaOff') === '1') return; } catch (x) {}
    if (!e.target.closest || !e.target.closest('button.clean-cart')) return; var s = ''; try { s = window.cart.session() || ''; } catch (x) {} if (!/^\w{26,40}$/.test(s)) return;
    try { sessionStorage.removeItem('cwEmailFeito'); } catch (x) {} /* deixa o e-mail do cliente entrar sozinho de novo */
    setTimeout(function(){ try { fetch('/checkout/clear?store_id=920697&session_id=' + s, { method: 'POST', credentials: 'same-origin', keepalive: true, headers: { 'X-Requested-With': 'XMLHttpRequest' } }).catch(function(){}); } catch (x) {} }, 900);
  }, true);
})();

/* 31/12/2026 (Juliano 17h02 "Pode colocar já"): quanto vale o presente, embaixo do aviso do Compre & Ganhe na página do produto.
   M = avulso: [produto do brinde, quantidade, palavra que tem que estar no nome do brinde do aviso]. Preço lido ao vivo (Pix = cartão x 0,94). Brinde trocado e mapa velho = não mostra nada.
   Compre & Ganhe novo: acrescentar aqui. */
(function(){
  if (window.cwValeBrOn || /^\/(checkout|admin)/.test(location.pathname)) return; window.cwValeBrOn = 1;
  var D = document, M = {5134:[5262,1,'crunch'],863:[5590,2,'moranguete'],2179:[4856,5,'sach'],3396:[4602,1,'red bull'],4438:[4172,1,'smartdose'],5482:[2810,1,'camiseta'],6188:[4886,1,'maltodextrina'],5758:[5684,1,'camiseta'],3:[1721,1,'coqueteleira'],15:[1413,2,'crisp'],1905:[5812,2,'liquidz'],5276:[5272,1,'multivitam']}, P = {};
  function preco(i){ return P[i] || (P[i] = fetch('/web_api/products/' + i, {credentials: 'same-origin'}).then(function(r){ return r.json(); }).then(function(d){ var p = d.Product || {}, c = Number(p.promotional_price) || Number(p.price) || 0; return Math.round(c * 9.4) / 10; }).catch(function(){ delete P[i]; return 0; })); }
  function ve(){
    var a = D.getElementById('cwtk-aviso'), f = D.getElementById('form_comprar'); if (a && /coqueteleira/i.test((a.querySelector('b') || {}).textContent || '')) { var w = D.createTreeWalker(a, 4), x; while ((x = w.nextNode())) if (x.data.indexOf('outro sabor do brinde') >= 0) x.data = x.data.replace('outro sabor do brinde', 'outra cor da coqueteleira'); }
    if (!a || !f || a.cwVb) return;
    var pid = (String(f.getAttribute('action') || '').match(/IdProd=(\d+)/) || [])[1], m = M[pid], b = a.querySelector('b'); if (!m || !b || b.textContent.toLowerCase().indexOf(m[2]) < 0) return;
    a.cwVb = 1; preco(m[0]).then(function(v){ if (!(v > 0)) { a.cwVb = 0; return; } if (a.querySelector('.cwvb')) return;
      var e = D.createElement('strong'); e.className = 'cwvb'; e.style.cssText = 'display:block;margin-top:4px;font-size:14px;font-weight:800;color:#1f7a00'; e.textContent = 'De presente, vale R$ ' + (v * m[1]).toFixed(2).replace('.', ','); b.parentNode.appendChild(e); });
  }
  var n = 0, t = setInterval(function(){ ve(); if (++n > 60) clearInterval(t); }, 500);

/* 02/01/2027 Frete: "acima de R$ 189,90" vira "a partir de R$ 189,90" (189,90 ja e gratis). Achado da auditoria do GPT. */
(function(){
  var rx = /acima de R\$\s?189,90/gi;
  function fx(){
    try {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) if (rx.test(n.nodeValue)) { rx.lastIndex = 0; n.nodeValue = n.nodeValue.replace(rx, function(m){ return (m.charAt(0) === 'A' ? 'A' : 'a') + ' partir de R$ 189,90'; }); }
    } catch (e) {}
  }
  function tr(){
    try {
      var q = document.querySelectorAll('.modal-track-content p');
      for (var i = 0; i < q.length; i++) if (/\u00ef\u00bf\u00bd|\ufffd/.test(q[i].textContent)) q[i].textContent = 'Acompanhe a entrega do seu pedido com o c\u00f3digo de rastreio de 13 d\u00edgitos, que est\u00e1 no e-mail de confirma\u00e7\u00e3o de envio.';
    } catch (e) {}
  }
  document.addEventListener('click', function(){ setTimeout(tr, 50); setTimeout(tr, 600); }, true);
  function go(){ fx(); tr(); setTimeout(fx, 1500); setTimeout(fx, 4000); setTimeout(tr, 4000); }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
})();

/* 02/01/2027 (ok do Juliano em 31/12 21h35): some com os 4 banners menores da home, que têm arte de Natal. Procura pelo nome do arquivo:
   quando o tema ganhar arte nova (outro nome), volta a aparecer sozinho. Ver como era: ?cwnatal=1 */
(function(){
  var p = location.pathname.replace(/\/$/, ''); if ((p !== '' && p !== '/index.php') || /[?&]cwnatal=1/.test(location.search)) return;
  var V = ['vit1_2wheydux', 'vit2_purewhey', 'vit3_isozero', 'vit4_hitbacio'];
  function some(){ [].forEach.call(document.querySelectorAll('.banners-grid'), function(g){
    var it = g.querySelectorAll('.item'), vivo = 0;
    [].forEach.call(it, function(x){ var i = x.querySelector('img'), s = i ? (i.getAttribute('src') || '') + (i.getAttribute('data-src') || '') : ''; if (V.some(function(v){ return s.indexOf(v) >= 0; })) x.style.setProperty('display', 'none', 'important'); else vivo++; });
    if (it.length && !vivo){ var c = g.parentNode; (c && c.classList.contains('container') && c.children.length === 1 ? c : g).style.setProperty('display', 'none', 'important'); }
  }); }
  some(); document.addEventListener('DOMContentLoaded', some); window.addEventListener('load', some);
})();
