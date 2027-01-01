/* 26/12/2026 (Juliano 18h09 e 18h18): compra a partir de R$ 399,90, no Pix ou no cartão, ganha a regata No More Treino Fofo. Vale no site inteiro.
   Brinde = produto 6788 (R$ 0,01, tamanhos com o SKU da regata 2812, baixa no Tiny pelo pedido). SEM FOTO no cadastro de propósito: com foto a Tray manda pro Google e pro Meta a R$ 0,01. O tamanho é escolhido aqui no carrinho.
   Conta o valor no cartão (o do web_api), que é o maior dos dois: assim ninguém que leu "Pix ou cartão" fica sem. Acaba sozinho em 01/02/2027 00h (era 05/01; Juliano esticou em 31/12 21h36). */
(function(){
  if (window.cwRegata || /^\/(checkout|admin)/.test(location.pathname) || /[?&]pedidoscw/.test(location.search)) return; window.cwRegata = 1;
  var D = document, W = window, G = '6788', MIN = 399.9, FIM = Date.parse('2027-02-01T00:00:00-03:00');
  var FOTO = 'https://images.tcdn.com.br/img/img_prod/920697/regata_longline_no_more_treino_fofo_on_off_cwtre_1_20261119222319_1c12619c73ef.jpg';
  var ORDEM = ['P', 'M', 'G', 'G (camiseta)', 'GG', 'XG'], MED = { P: '51 x 70 cm', M: '54 x 74 cm', G: '56 x 76 cm', GG: '63 x 82 cm', XG: '65 x 84 cm' };
  /* a página do brinde e os cards dele não aparecem pra ninguém */
  if (/^\/regata-no-more-treino-fofo-cwtrends-brinde/.test(location.pathname)) { location.replace('/acessorios/vestuario/linha-cwtrends/regata-do-suco-cwtrends'); return; }
  var st = D.createElement('style');
  st.textContent = 'li.item:has(div.product[data-ga4-id="' + G + '"]),.item:has(>div.product[data-ga4-id="' + G + '"]),div.product[data-ga4-id="' + G + '"]{display:none!important}'
    + '.cwrg{margin:12px 14px;padding:12px;border:2px solid #111;border-radius:12px;background:#FFF6D6;color:#111;font-size:13px;line-height:1.35;text-align:left;font-family:inherit}'
    + '.cwrg-l{display:flex;align-items:center;gap:12px}.cwrg-l img{width:58px;height:58px;object-fit:contain;background:#fff;border-radius:8px;flex:none}.cwrg-l>div{flex:1;min-width:0}'
    + '.cwrg b.t{display:block;font-size:15px;font-weight:800;color:#111;line-height:1.25}.cwrg span.s{display:block;margin-top:2px;color:#333}'
    + '.cwrg-b{height:7px;border-radius:7px;background:#fff;margin-top:8px;overflow:hidden;border:1px solid #d9c987}.cwrg-b i{display:block;height:100%;background:#111;transition:width .4s}'
    + '.cwrg-t{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.cwrg-t button{flex:1 0 auto;min-width:44px;height:44px;padding:0 6px;border:2px solid #111;border-radius:8px;background:#fff;color:#111;font-size:15px;font-weight:800;cursor:pointer;font-family:inherit}.cwrg-t button.on{background:#111;color:#fff}@media(hover:hover){.cwrg-t button:hover{background:#111;color:#fff}}.cwrg-t button[disabled]{opacity:.5}'
    + '.cwrg-x{background:none;border:0;padding:0;margin-top:3px;color:#111;font-size:13px;font-weight:700;text-decoration:underline;cursor:pointer;font-family:inherit}'
    + '.cwrg-m{display:block;margin-top:8px;font-size:12px;color:#444}'
    /* 27/12: tela baixa, a faixa da regata ficava cortada pelo quadro do frete */ + '@media(max-width:991px) and (max-height:760px){.plugoo-cart-preview-sidebar .cwrg{margin:4px 14px!important;padding:8px 10px!important}.plugoo-cart-preview-sidebar .cwrg-l img{width:40px;height:40px}.plugoo-cart-preview-sidebar .cwrg b.t{font-size:14px}.plugoo-cart-preview-sidebar .cwrg-b{margin-top:5px}}@media(max-width:991px) and (max-height:760px){.plugoo-cart-preview-sidebar .cwrg-l:has(.cwrg-b) span.s{display:none}}'
    + '.cwrg-p{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}.cwrg-p>div{width:100%;max-width:400px;max-height:92vh;overflow:auto;background:#fff;border-radius:16px;padding:20px;text-align:center;color:#111}.cwrg-p img{width:150px;height:150px;object-fit:contain}.cwrg-p h4{margin:6px 0 4px;font-size:21px;font-weight:800;color:#111;line-height:1.2;text-transform:none}.cwrg-p p{margin:0;font-size:14px;color:#333}.cwrg-p .cwrg-t{justify-content:center;margin:16px 0 12px}';
  (D.head || D.documentElement).appendChild(st);
  function R(v){ return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function sess(){ try { return W.cart.session() || ''; } catch (e) { return ''; } }
  function J(u){ return fetch(u, { credentials: 'same-origin', cache: 'no-store' }).then(function(r){ return r.json(); }); }
  function carr(){ var s = sess(); if (!s) return Promise.reject(0); return J('/web_api/carts/' + s + '?n=' + Date.now()).then(function(a){ return (Array.isArray(a) ? a : []).map(function(x){ return x.Cart; }); }); }
  var TAM = null, tamT = 0;
  function tams(f){ if (TAM && !f && Date.now() - tamT < 12e4) return Promise.resolve(TAM); return J('/web_api/products/variants?product_id=' + G + '&limit=50&n=' + Date.now()).then(function(d){
      var l = (d.Variants || []).map(function(x){ x = x.Variant; return { id: String(x.id), n: String((((x.Sku || [])[0]) || {}).value || ''), a: String(x.available) === '1' && (x.stock === undefined || +x.stock > 0) }; }).filter(function(x){ return x.a; });
      if (l.some(function(x){ return x.n === 'G'; })) l = l.filter(function(x){ return x.n !== 'G (camiseta)'; });
      l.sort(function(a, b){ return ORDEM.indexOf(a.n) - ORDEM.indexOf(b.n); }); TAM = l; tamT = Date.now(); return l; }); }
  function vivo(){ return Date.now() < FIM; }
  var S = null, ocup = 0, abre = 0;
  function le(){ return Promise.all([carr(), tams().catch(function(){ return []; })]).then(function(z){
      var b = z[0].filter(function(i){ return String(i.product_id) === G; }), o = z[0].filter(function(i){ return String(i.product_id) !== G; });
      var t = Math.round(o.reduce(function(s, i){ return s + (+i.price || 0) * (+i.quantity || 0); }, 0) * 100) / 100;
      S = { t: t, n: o.length, b: b, tams: z[1], ok: vivo() && t >= MIN - 0.001 }; return S; }); }
  function tira(b){ return b.reduce(function(p, i){ return p.then(function(){ return fetch('/web_api/carts/' + sess() + '/' + G + '/' + i.variant_id, { method: 'DELETE', credentials: 'same-origin' }); }); }, Promise.resolve()); }
  function poe(v){ return fetch('/web_api/cart/', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ Cart: { session_id: sess(), product_id: G, quantity: '1', variant_id: v } }) }).then(function(r){ if (!r.ok) throw 0; }); }
  /* redesenha o carrinho lateral e a janela Meu Carrinho */
  function tela(){ try { W.cart.listProduct(); } catch (e) {}
    if (D.querySelector('.modal.cart-preview.in .modal-content')) return fetch('/mvc/store/element/snippets/cart_preview/?loja=920697', { cache: 'no-store', credentials: 'same-origin' }).then(function(r){ return r.arrayBuffer(); }).then(function(x){ var h = new DOMParser().parseFromString(new TextDecoder('iso-8859-1').decode(x), 'text/html').querySelector('.modal-content'), d = D.querySelector('.modal.cart-preview.in .modal-content'); if (h && d) d.innerHTML = h.innerHTML; }).catch(function(){});
    return Promise.resolve(); }
  function escolhe(id){ if (ocup) return Promise.reject(1); ocup = 1; var ant = S ? S.b : [];
    return le().then(function(s){ if (!s.ok) throw 2; ant = s.b; return tira(ant); }).then(function(){ return poe(id); }).then(function(){ abre = 0; try { (W.dataLayer = W.dataLayer || []).push({ event: 'cw_regata', tamanho: nome(id) }); } catch (e) {} ocup = 0; return le(); }).then(function(){ return tela(); }).then(function(){ desenha(); },
      function(e){ ocup = 0; return tams(1).catch(function(){}).then(le).then(function(){ desenha(); throw e; }); }); }
  function nome(id){ var x = (TAM || []).filter(function(v){ return v.id === String(id); })[0]; return x ? x.n : ''; }
  function nomeItem(i){ return nome(i.variant_id) || (String(i.product_name || '').match(/Tamanho<\/strong>\s*([^<]+)/i) || [])[1] || ''; }
  function bts(s){ var a = s.b[0] ? String(s.b[0].variant_id) : ''; return '<div class="cwrg-t">' + s.tams.map(function(v){ return '<button type="button" data-v="' + v.id + '"' + (v.id === a ? ' class="on"' : '') + '>' + v.n + '</button>'; }).join('') + '</div>'; }
  function med(s){ return '<span class="cwrg-m">' + s.tams.map(function(v){ return MED[v.n] ? '<b>' + v.n + '</b> ' + MED[v.n] : ''; }).filter(Boolean).join(' · ') + '. Largura x altura.<br>Se errar o tamanho, a troca do brinde é presencial, na loja em Curitiba. Pra trocar por envio, o frete de ida e volta é por sua conta.</span>'; }
  function html(s){ var im = '<img alt="Regata No More Treino Fofo" src="' + FOTO + '">';
    if (!s.ok) { var f = MIN - s.t; return '<div class="cwrg-l">' + im + '<div><b class="t">Faltam ' + R(f) + ' pra ganhar esta regata</b><span class="s">Nas compras a partir de R$ 399,90, 1 por pedido</span><div class="cwrg-b"><i style="width:' + Math.max(4, Math.min(100, s.t / MIN * 100)).toFixed(0) + '%"></i></div></div></div>'; }
    if (s.b.length && !abre) return '<div class="cwrg-l">' + im + '<div><b class="t">A sua regata vai no pedido</b><span class="s">Tamanho <b>' + nomeItem(s.b[0]) + '</b>, 1 por pedido</span><button type="button" class="cwrg-x">Trocar o tamanho</button></div></div>';
    return '<div class="cwrg-l">' + im + '<div><b class="t">Você ganhou a regata</b><span class="s">Escolha o seu tamanho, 1 por pedido</span></div></div>' + bts(s) + med(s); }
  function desenha(){ foto(); var al = [], l = D.querySelector('.plugoo-cart-preview-sidebar .list'), m = D.querySelector('.modal.cart-preview.in .cart-preview-list') || D.querySelector('.modal.cart-preview.in .modal-body'); var topo = S && S.ok && (!S.b.length || abre); /* 27/12: falta o tamanho = quadro em cima da lista; embaixo ele ficava escondido pela area do frete */ if (l) al.push([l.parentNode, topo ? l : l.nextSibling && l.nextSibling.className === 'cwrg' ? l.nextSibling.nextSibling : l.nextSibling, topo ? 1 : 2, l]); if (m) al.push([m, null]);
    al.forEach(function(x){ var b = x[0].querySelector(':scope>.cwrg'), v = S && S.n && vivo() && (S.tams.length || S.b.length); if (!v) { if (b) b.remove(); return; } var h = html(S); if (!b) { b = D.createElement('div'); b.className = 'cwrg'; x[0].insertBefore(b, x[1]); } else if (x[2] && (x[2] === 1) !== !!(b.compareDocumentPosition(x[3]) & 4)) { x[0].insertBefore(b, x[1]); if (x[2] === 1) x[0].scrollTop = 0; } if (b.getAttribute('data-h') !== h) { b.setAttribute('data-h', h); b.innerHTML = h; } }); }
  /* o cadastro não tem foto (ver o topo): a miniatura do carrinho é posta aqui */
  /* sem foto no cadastro, a lista do carrinho da Tray quebra (procura a miniatura): aqui ela recebe a foto antes de montar */
  function remenda(){ var c = W.cart; if (!c || !c.forProduct || c.cwRg) return !!(c && c.cwRg); var o = c.forProduct, u = { http: FOTO, https: FOTO }; c.cwRg = 1;
    c.forProduct = function(l){ try { (Array.isArray(l) ? l : []).forEach(function(x){ var i = x && x.Cart; if (i && String(i.product_id) === G && !(i.product_image && i.product_image.thumbs)) i.product_image = { http: FOTO, https: FOTO, thumbs: { 30: u, 90: u, 180: u } }; }); } catch (e) {} return o.apply(this, arguments); };
    carr().then(function(l){ if (l.some(function(i){ return String(i.product_id) === G; })) c.listProduct(); }).catch(function(){}); return true; }
  if (!remenda()) var rT = setInterval(function(){ if (remenda()) clearInterval(rT); }, 100);
  function foto(){ [].forEach.call(D.querySelectorAll('.plugoo-cart-preview-sidebar .cart-preview-item, .modal.cart-preview.in .cart-preview-item'), function(i){ if (!i.querySelector('[data-id="' + G + '"],[data-product-id="' + G + '"]')) return; var im = i.querySelector('img'), a = i.querySelector('.cartpreview-image a, .cart-preview-item-image, .image'); if (im) { if (im.getAttribute('src') !== FOTO) { im.setAttribute('src', FOTO); im.removeAttribute('srcset'); } } else if (a) a.insertAdjacentHTML('afterbegin', '<img alt="" src="' + FOTO + '">'); }); }
  var roda = 0, denovo = 0;
  function confere(){ if (roda || ocup) { denovo = 1; return; } roda = 1;
    le().then(function(s){ if (s.b.length && (!s.ok || s.b.length > 1 || +s.b[0].quantity > 1)) { var v = s.ok ? String(s.b[0].variant_id) : ''; ocup = 1; return tira(s.b).then(function(){ return v ? poe(v) : 0; }).then(function(){ ocup = 0; return le(); }, function(){ ocup = 0; }).then(tela); } }).then(function(){ desenha(); }).catch(function(){}).then(function(){ roda = 0; if (denovo) { denovo = 0; setTimeout(confere, 400); } }); }
  function popup(segue){ var p = D.createElement('div'); p.className = 'cwrg-p';
    p.innerHTML = '<div role="dialog" aria-label="Escolha o tamanho da regata"><img alt="" src="' + FOTO + '"><h4>Você ganhou esta regata</h4><p>Escolha o tamanho e ela vai no seu pedido</p>' + bts(S) + med(S) + '<button type="button" class="cwrg-x" style="margin-top:14px">Continuar sem a regata</button></div>';
    D.body.appendChild(p);
    p.addEventListener('click', function(e){ e.stopPropagation(); var b = e.target.closest('button'); if (e.target === p) { p.remove(); return; } if (!b) return; if (b.className === 'cwrg-x') { try { sessionStorage.setItem('cwRgNao', '1'); } catch (x) {} p.remove(); segue(); return; }
      [].forEach.call(p.querySelectorAll('.cwrg-t button'), function(x){ x.disabled = true; }); b.classList.add('on'); escolhe(b.getAttribute('data-v')).then(function(){ p.remove(); segue(); }, function(){ p.remove(); if (S && S.ok && S.tams.length) popup(segue); }); }); }
  W.cwRgLe = function(){ return le(); }; /* o Comprar agora lê de novo antes de seguir */
  var livre = 0, SEL = '.plugoo-cart-preview-sidebar .cart-preview-footer-actions a, .botao-prosseguir-compra, a[href*="redirect_cart_service"], a[href*="/checkout/cart"]';
  /* foi finalizar sem escolher o tamanho: pergunta antes de abrir o pagamento. O cw-preco.js (cwVerCar) chama esta mesma função */
  W.cwRgBarra = function(f, e){ if (livre || !f || /cart-toggle/.test(f.className)) return false; var nao = 0; try { nao = sessionStorage.getItem('cwRgNao'); } catch (x) {}
    if (nao || !S || !S.ok || S.b.length || !S.tams.length) return false; e.preventDefault(); e.stopImmediatePropagation(); if (D.querySelector('.cwrg-p')) return true;
    var h = f.getAttribute('href') || ''; popup(function(){ livre = 1; if (D.contains(f)) f.click(); else location.href = h || '/checkout/cart?session_id=' + encodeURIComponent(sess()) + '&store_id=920697'; setTimeout(function(){ livre = 0; }, 1500); }); return true; };
  W.addEventListener('click', function(e){ var t = e.target; if (!t || !t.closest || t.closest('.cwrg-p')) return;
    var b = t.closest('.cwrg button'); if (b) { e.preventDefault(); e.stopPropagation(); if (b.className === 'cwrg-x') { abre = 1; desenha(); return; } [].forEach.call(b.parentNode.children, function(x){ x.disabled = true; x.classList.toggle('on', x === b); }); escolhe(b.getAttribute('data-v')).catch(function(){}); return; }
    var f = t.closest(SEL); if (f) W.cwRgBarra(f, e);
  }, true);
  var tm = 0; function logo(){ clearTimeout(tm); tm = setTimeout(confere, 350); }
  function ini(){ confere(); var q = D.querySelector('.plugoo-cart-preview-sidebar'), k = ''; function chave(){ var a = q ? [].map.call(q.querySelectorAll('.cart-preview-item'), function(i){ return i.textContent.replace(/\s+/g, ''); }).join('|') : '', m = D.querySelector('.modal.cart-preview.in'); return a + '#' + (m ? [].map.call(m.querySelectorAll('.cart-preview-item, .cart-preview-item-name'), function(i){ return i.textContent.replace(/\s+/g, ''); }).join('|') + '!' : ''); }
    setInterval(function(){ if (!q) q = D.querySelector('.plugoo-cart-preview-sidebar'); foto(); var n = chave(); if (n !== k) { k = n; logo(); } else if (S && S.n && ((q && q.querySelector('.list') && !q.querySelector('.cwrg')) || (D.querySelector('.modal.cart-preview.in .cart-preview-list, .modal.cart-preview.in .modal-body') && !D.querySelector('.modal.cart-preview.in .cwrg')))) desenha(); }, 500); }
  W.cwRegataEstado = function(){ return S; };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', ini); else ini();
})();
