function () {
/* 24/12: frete gratis PR (forma 40) so aparece de 05/01 a 03/02/2027 */
try{(function(){var h=Date.now();if(h>=1799118e6&&h<180171e7){document.documentElement.classList.add("cw-fpr");return}setInterval(function(){if(!document.body||!/Frete gr.tis no Paran/.test(document.body.textContent))return;var w=document.createTreeWalker(document.body,4),n,l=[];while(n=w.nextNode())/Frete gr.tis no Paran.*Olist/.test(n.nodeValue)&&!/SCRIPT|STYLE/.test(n.parentElement.tagName)&&l.push(n.parentElement);l.forEach(function(e){(e.closest("[data-checkout-shipping-id],label,li,tr")||e).style.display="none"})},600)})()}catch(e){}
/* 12/12/2026 · "Entrega na segunda-feira (promo de sábado)" só aparece se o carrinho tiver produto da promo de sábado.
   Roda pelo GTM porque o checkout não carrega o cw-preco.js. Sem resposta do carrinho, a opção fica escondida. */
try { (function(){
  if (window.cwSegOn) return; window.cwSegOn = 1;
  /* 18/12: a entrega na segunda (forma 38) nasce escondida por CSS e só aparece com a classe cw-seg-sim, que entra quando o carrinho tem promo */
  try { var cs = document.createElement('style'); cs.textContent = 'html:not(.cw-seg-sim) [data-checkout-shipping-id="38"]{display:none!important}footer.footer .footer-content{display:none!important}footer.footer{background:0 0!important;border:0!important}html:not(.cw-fpr) [data-checkout-shipping-id="40"]{display:none!important}'; (document.head || document.documentElement).appendChild(cs); } catch(e){}
  var IDS = ',6620,6622,6624,6626,6628,6630,6632,6634,6636,6638,6640,6642,6644,6646,6648,6650,6652,6654,6656,6658,6660,6662,6664,6666,6668,6670,6672,6674,6676,';
  var tem = false, ult = 0, CART = [];
  function eP(x){ return IDS.indexOf(',' + x.Cart.product_id + ',') >= 0 || /\|\s*Promo de S.{1,2}bado/i.test(x.Cart.product_name || ''); }
  function brl(v){ return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function sid(){
    var m = location.search.match(/session_id=([^&]+)/); if (m) return decodeURIComponent(m[1]);
    try { if (window.cart && cart.session) { var s = cart.session(); if (s) return s; } } catch(e){}
    var d = document.querySelector('[data-session]'); return d ? d.getAttribute('data-session') : '';
  }
  function confere(){
    if (Date.now() - ult < 2500) return; ult = Date.now();
    var s = sid(); if (!s) { tem = false; return; }
    fetch('/web_api/carts/' + encodeURIComponent(s) + '?n=' + Date.now(), {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(l){
      var L = (Array.isArray(l) ? l : []).filter(function(x){ return x && x.Cart; });
      tem = L.some(function(x){ return IDS.indexOf(',' + x.Cart.product_id + ',') >= 0 || /\|\s*Promo de S.{1,2}bado/i.test(x.Cart.product_name || ''); });
      CART = L;
      document.documentElement.classList.toggle('cw-seg-sim', tem);
      esconde();
    }).catch(function(){ tem = false; document.documentElement.classList.remove('cw-seg-sim'); esconde(); });
  }
  function caixa(e){
    var c = e;
    while (c.parentElement && c.parentElement !== document.body) {
      var t = c.parentElement.textContent || '';
      if (/Retir|Correios|SEDEX|PAC|Olist|mesmo dia/i.test(t.replace(/Promo de s.bado sai na segunda[^.]*\./ig, ''))) return c;
      c = c.parentElement;
    }
    return e;
  }
  function esconde(){
    if (!document.body) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, l = [];
    while ((n = w.nextNode())) {
      if (/Entrega na segunda-feira/i.test(n.nodeValue)) l.push(n.parentElement);
      /* 24/12: rodapé do checkout dizia sábado 10h às 14h; o certo é 9h às 15h */
      else if (/\b10h?\s*(às|as)\s*14h/i.test(n.nodeValue) && !/SCRIPT|STYLE/.test(n.parentElement.tagName)) n.nodeValue = n.nodeValue.replace(/\b10h?\s*(às|as)\s*14h/i, '9h às 15h');
    }
    l.forEach(function(e){ var c = caixa(e); c.style.display = tem ? '' : 'none'; });
  }
  /* 12/12 12h10: com produto da promo no carrinho some o cupom e o valor no Pix ou crédito à vista aparece no produto e no total */
  function cupom(){
    [].forEach.call(document.querySelectorAll('#coupon, .ch-coupon-principal-container, .modal-coupon-shipping'), function(e){ e.style.display = tem ? 'none' : ''; });
    [].forEach.call(document.querySelectorAll('.order-summary-table tr, .ch-cart-summary tr'), function(r){ if (/Cupom de desconto|Adicionar cupom/i.test(r.textContent)) r.style.display = tem ? 'none' : ''; });
    [].forEach.call(document.querySelectorAll('.ch-cart-summary-link-coupon, [class*="coupon-container"], [class*="cart-coupon"]'), function(e){ e.style.display = tem ? 'none' : ''; });
  }
  function pix(){
    /* 12/12 12h40: a troca de texto brigava com o "CW pix checkout" e piscava. Agora não mexe no preço. */
    [].forEach.call(document.querySelectorAll('.cw-sab-px, .cw-sab-tot'), function(e){ e.remove(); });
  }
  /* 12/12 12h40: "Combina com seu pedido" mostra produtos da promo de sábado quando o carrinho tem promo */
  var PROMO = null;
  function promos(){
    if (PROMO) return PROMO;
    PROMO = fetch('/web_api/products?category_id=488&available=1&limit=50', {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(d){
      return (d.Products || []).map(function(x){ return x.Product; }).filter(function(p){ return String(p.available) === '1' && (p.stock == null || +p.stock > 0); });
    }).catch(function(){ PROMO = null; return []; });
    return PROMO;
  }
  function esc(t){ var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
  /* 24/12 (Juliano): "Combina com seu pedido" nunca sugere a mesma categoria do carrinho. 1 item de cada grupo que falta, dos mais vendidos. */
  var GR = {cre: [296,406,454,288,290,292,294,340,410], prot: [278,280,282,284,286,300,302,342,344,370,384,456], vit: [320,314,316,318,322,418,312], pre: [304,306,308,310,356,360,438], doce: [332,9,29,31,181,254,428,446,448,137], massa: [350,352,354]};
  var GN = {cre: /creatin|glutamin|bcaa|amino/i, prot: /whey|prote[i\u00ed]n|isolad|beef|case[i\u00ed]n|colag|carnibol/i, vit: /[o\u00f4]mega|vitamin|magn[e\u00e9]s|zma/i, pre: /pr[e\u00e9][ -]?treino|pre[ -]?work|vasculor|termog/i, doce: /\bbar\b|barra|pasta de amend|wafer/i, massa: /massa|mass |hipercal/i};
  function grupos(cat, nome){ var g = []; for (var k in GR) if (GR[k].indexOf(+cat) >= 0 || (nome && GN[k].test(nome))) g.push(k); return g; }
  function temSabor(p){ return !(p.Variant || []).length ? Promise.resolve(true) : fetch('/web_api/products/variants?product_id=' + p.id + '&limit=50', {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(d){ return (d.Variants || []).some(function(v){ return String((v.Variant || v).available) === '1'; }); }).catch(function(){ return false; }); }
  function lista(c){ return fetch('/web_api/products?category_id=' + c + '&available=1&limit=50', {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(d){ return (d.Products || []).map(function(x){ return x.Product; }).filter(function(p){ return String(p.available) === '1' && String(p.available_for_purchase) !== '0' && String(p.is_kit) !== '1' && !/sach[e\u00ea]|caixa|display|validade curta|promo de s/i.test(p.name); }); }).catch(function(){ return []; }); }
  function combinaCat(){
    var box = document.querySelector('.cwl6r'), lp = document.querySelector('.ch-cart .ch-product-list-container');
    if (!box && lp && CART.length) { box = document.createElement('div'); box.className = 'cwl6r'; box.innerHTML = '<h3>Combina com seu pedido</h3><div class="cwl6r-g"></div>'; if (tem) box.style.display = 'none'; lp.parentNode.insertBefore(box, lp.nextSibling); }
    if (!box || tem || !CART.length) return;
    var chave = CART.map(function(x){ return x.Cart.product_id; }).sort().join(); if (box.getAttribute('data-cwcat') === chave) return;
    box.setAttribute('data-cwcat', chave); box.style.visibility = 'hidden';
    Promise.all(CART.map(function(x){ return fetch('/web_api/products/' + x.Cart.product_id, {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(d){ return grupos((d.Product || {}).category_id, x.Cart.product_name); }).catch(function(){ return grupos(0, x.Cart.product_name); }); })).then(function(l){
      var ja = [].concat.apply([], l), quer = ['cre', 'prot', 'vit', 'pre', 'doce'].filter(function(k){ return ja.indexOf(k) < 0; }).slice(0, 4);
      return lista(484).then(function(top){ return Promise.all(quer.map(function(k){
        function acha(L){ var c = L.filter(function(p){ return GR[k].indexOf(+p.category_id) >= 0 && !ja.some(function(j){ return GN[j].test(p.name); }); }).sort(function(a, b){ return (+b.promotional_price > 0) - (+a.promotional_price > 0) || (k === 'cre' ? a.price - b.price : 0); }).slice(0, 5), i = 0; return (function vai(){ return i >= c.length ? null : temSabor(c[i]).then(function(ok){ return ok ? c[i] : (i++, vai()); }); })(); }
        return Promise.resolve(k === 'cre' ? null : acha(top)).then(function(p){ return p || lista(GR[k][0]).then(acha); });
      })); });
    }).then(function(ps){
      ps = ps.filter(Boolean); var g = box.querySelector('.cwl6r-g'); if (g && ps.length) g.innerHTML = ps.map(cartao).join('');
      box.style.visibility = ''; if (!ps.length) box.style.display = 'none';
    }).catch(function(){ box.style.visibility = ''; });
  }
  /* 24/12 (Juliano: "preço em evidência sempre o Pix"): o resumo do carrinho mostrava o total do cartao e ainda chamava de Pix. */
  try { var c3 = document.createElement('style'); c3.textContent = '.cwtc-h{display:none!important}.cwtc-t{display:block;text-align:right;font-size:22px;font-weight:800;color:#1a7f1a;line-height:1.2}.cwtc-t small{font-size:14px;font-weight:700}.cwtc-s{display:block;text-align:right;font-size:13px;color:#555}.cwtc-p{font-weight:700;color:#1a7f1a}'; (document.head || document.documentElement).appendChild(c3); } catch(e){}
  function so(e){ return [].map.call(e.childNodes, function(n){ return n.nodeType === 3 ? n.nodeValue : ''; }).join(''); }
  function troca(e, c, h){ var td = e.parentElement, v = td.querySelector('.' + c); if (!e.classList.contains('cwtc-h')) e.classList.add('cwtc-h'); if (!v) { v = document.createElement('span'); v.className = c; td.appendChild(v); } if (v.innerHTML !== h) v.innerHTML = h; }
  function carrinho(){
    var tp = document.querySelector('strong.ch-cart-total-price'), T = tp && (tp.closest('.ch-cart-summary-container') || tp.closest('table')); if (!tp) return;
    var ps = [].slice.call(T.querySelectorAll('p')), pb = ps.filter(function(p){ return /com desconto/i.test(so(p)); })[0], K = num(so(tp)), X = pb ? num(so(pb)) : 0; if (!K || !X || X >= K) return;
    var pc = ps.filter(function(p){ return /sem juros/i.test(so(p)); })[0], n = pc && so(pc).match(/(\d+)x/);
    troca(tp, 'cwtc-t', brl(X) + ' no Pix' + (tem ? ' ou crédito à vista' : ''));
    ps.forEach(function(p){ if (p !== pb) p.classList.add('cwtc-h'); }); troca(pb, 'cwtc-s', 'ou ' + brl(K) + ' no cartão em até ' + (n ? n[1] : 6) + 'x sem juros');
    [].forEach.call(T.querySelectorAll('tr'), function(l){ if (!/^\s*(Cupom|Desconto)/i.test(l.textContent)) return; [].forEach.call(l.querySelectorAll('td span, td strong, td b'), function(e){ var c = !e.children.length && !/^cwtc/.test(e.className) && /^\s*-?\s*R\$\s*[\d.]+,\d{2}\s*$/.test(e.textContent) ? num(e.textContent) : 0; if (c) troca(e, 'cwtc-p', '- ' + brl(Math.round(c * 94) / 100) + ' no Pix'); }); });
    var sn = T.querySelector('.ch-cart-subtotal-name'), tr = sn && sn.closest('tr'), u = tr && tr.cells[tr.cells.length - 1], S = 0; if (!u || u.contains(sn)) return;
    [].forEach.call(u.querySelectorAll('span'), function(e){ if (!S && !e.closest('.cw-ov') && !e.classList.contains('cwtc-p')) S = num(so(e)); }); if (!S) return;
    [].forEach.call(u.children, function(e){ if (!e.classList.contains('cwtc-p')) e.classList.add('cwtc-h'); });
    var v = u.querySelector('.cwtc-p'), t = brl(Math.round(S * 94) / 100) + ' no Pix'; if (!v) { v = document.createElement('span'); v.className = 'cwtc-p'; u.appendChild(v); } if (v.textContent !== t) v.textContent = t;
  }
  function cartao(p){
        var cart = +p.promotional_price > 0 && +p.promotional_price < +p.price ? +p.promotional_price : +p.price, pv = Math.round(cart * 0.94 * 100) / 100;
        var img = ((p.ProductImage || [])[0] || {}).https || '', url = (p.url || {}).https || '#', nome = String(p.name || '').replace(/\s*\|\s*Promo de S.{1,2}bado\s*$/i, '');
        return '<a class="cwl6r-c" href="' + esc(url) + '"><img src="' + esc(img) + '" alt="' + esc(nome) + '" loading="lazy"><div class="cwl6r-n">' + esc(nome) + '</div><div class="cwl6r-p">' + brl(pv) + '<small>no Pix' + (tem ? ' ou crédito à vista' : '') + '</small></div><div class="cwl6r-b">Ver produto</div></a>';
      }
  function combina(){
    var box = document.querySelector('.cwl6r'); if (!box || !tem || box.getAttribute('data-cwps') === '1') return;
    box.setAttribute('data-cwps', '1');
    var noCart = {}; CART.forEach(function(x){ noCart[String(x.Cart.product_id)] = 1; });
    promos().then(function(l){
      var g = box.querySelector('.cwl6r-g'); if (!g) return;
      var esc4 = l.filter(function(p){ return !noCart[String(p.id)]; }).map(function(p){ return [Math.random(), p]; }).sort(function(a, b){ return a[0] - b[0]; }).map(function(x){ return x[1]; }).slice(0, 4); if (!esc4.length) return;
      g.innerHTML = esc4.map(cartao).join(''); box.style.display = '';
    });
  }
  /* 18/12 19h20: com promo no carrinho, "no Pix" vira "no Pix ou crédito à vista" (os 31 produtos têm 6% no cartão em 1x).
     Produto: só CSS, sem mexer no texto (o "CW pix checkout" recria esses spans). Resumo: troca texto do .cw-res, que só é reescrito quando o valor muda. */
  try { var cc = document.createElement('style'); cc.textContent = 'html.cw-seg-sim .cw-ov .cw-px:after{content:"ou cr\\E9 dito \\E0  vista";display:block;font-size:11px;font-weight:700;color:#1a7f1a;margin-top:-1px}html.cw-seg-sim .ch-product-price-unit .cw-ov{display:none!important}'; (document.head || document.documentElement).appendChild(cc); } catch(e){}
  function num(t){ var m = String(t || '').match(/R\$\s*([\d.]+,\d{2})/); return m ? +m[1].replace(/\./g, '').replace(',', '.') : 0; }
  function poe(e, t){ if (e && e.textContent !== t) e.textContent = t; }
  function credito(){
    if (!tem) return;
    [].forEach.call(document.querySelectorAll('.cw-res'), function(r){
      [].forEach.call(r.querySelectorAll('.l > span:first-child'), function(s){ if (/^Desconto no Pix \(6%\)$/.test(s.textContent.trim())) poe(s, 'Desconto no Pix ou crédito à vista (6%)'); });
      var t = r.querySelector('.t > span'), b = r.querySelector('.t > b'), sub = r.querySelector('.s'); if (!t || !b) return;
      var U = 0, sec = r.closest('.order-summary-section') || document;
      [].forEach.call(sec.querySelectorAll('table.order-summary-table tr'), function(tr){ if (/Desconto da forma/i.test(tr.textContent)) U = num(tr.textContent); });
      /* a Tray tira os 6% depois do desconto do "levando 2"; antes de escolher o pagamento a conta do resumo tirava antes e mostrava menos */
      var P = 0, D = 0, F = 0, lp = null;
      [].forEach.call(r.querySelectorAll('.l'), function(l){ var a = l.firstElementChild, z = l.lastElementChild; if (!a || !z) return; var la = a.textContent.trim(), v = num(z.textContent);
        if (/^Produtos/.test(la)) P = v; else if (/^Desconto no Pix/.test(la)) lp = z; else if (/^Frete/.test(la)) F = v; else if (/^-/.test(z.textContent.trim())) D += v; });
      var px = 0, pd = 0; if (P) { pd = Math.round((P - D) * 6) / 100; px = Math.round((P - D - pd + F) * 100) / 100; }
      if (/^Total no Pix/.test(t.textContent)) {
        poe(t, 'Total no Pix ou crédito à vista');
        if (!U && px) { if (lp) poe(lp, '- ' + brl(pd)); poe(b, brl(px)); }
        return;
      }
      if (!/^Total no (cart|cr)/.test(t.textContent)) return;
      var K = num(b.textContent); if (!K) return;
      if (U > 0) { poe(t, 'Total no crédito à vista'); if (sub) poe(sub, 'ou ' + brl(Math.round((K + U) * 100) / 100) + ' em até 6x sem juros'); }
      else { poe(t, 'Total no cartão'); if (sub) poe(sub, 'em até 6x sem juros, ou ' + brl(px || Math.round(K * 0.94 * 100) / 100) + ' no crédito à vista'); }
    });
  }
  /* 19/12 10h30: linha do produto da promo no checkout. Sempre "no Pix ou crédito à vista" (não depende de ler o carrinho)
     e, com o "levando 2", mostra direto o valor final (o mesmo do total), num elemento próprio ao lado; o "CW pix checkout" não mexe nele. */
  var L2 = [[/Hit Protein/i, 11.13], [/Tasty Iso \(/i, 3.45], [/Tasty Whey/i, 5.27]];
  try { var c2 = document.createElement('style'); c2.textContent = 'td.cw-psl .cw-px:after{content:"ou cr\\E9 dito \\E0  vista";display:block;font-size:11px;font-weight:700;color:#1a7f1a;margin-top:-1px}td.cw-psl .ch-product-price-unit .cw-ov{display:none!important}td.cw-l2on .ch-product-price .cw-ov,td.cw-l2on .ch-product-price-unit{display:none!important}.cw-l2v{display:block;text-align:right;color:#1a7f1a;font-weight:700;font-size:15px;line-height:1.2}.cw-l2v small{display:block;font-size:11px;font-weight:700}.cw-l2v em{display:block;font-style:normal;font-size:11px;font-weight:400;color:#555}'; (document.head || document.documentElement).appendChild(c2); } catch(e){}
  function linhas(){
    var tds = document.querySelectorAll('td.product-section-product-price'); if (!tds.length) return;
    var info = [], soma = {};
    [].forEach.call(tds, function(td){
      var tr = td.closest('tr'); if (!tr || !/Promo de S.{1,2}bado/i.test(tr.textContent)) { td.classList.remove('cw-psl', 'cw-l2on'); return; }
      td.classList.add('cw-psl');
      var nome = tr.textContent.replace(/\s+/g, ' '), pct = 0, base = '';
      var tb = tr.closest('table'), ti = [].indexOf.call(tds, td) >= 0 ? (tb ? (tb.__cwk || (tb.__cwk = 't' + Math.random())) : 'x') : 'x';
      L2.forEach(function(x){ if (!pct && x[0].test(nome)) { pct = x[1]; base = ti + String(x[0]); } });
      var u = td.querySelector('.ch-product-price-unit'), mq = u && u.textContent.match(/\((\d+)\s*x/i), q = mq ? +mq[1] : 1;
      var mk = td.textContent.match(/R\$\s*([\d.]+,\d{2})\s*no cart/i), k = mk ? +mk[1].replace(/\./g, '').replace(',', '.') : 0;
      info.push({td: td, pct: pct, base: base, q: q, k: k}); if (pct) soma[base] = (soma[base] || 0) + q;
    });
    info.forEach(function(o){
      var v = o.td.querySelector('.cw-l2v');
      if (!o.pct || !o.k || (soma[o.base] || 0) < 2) { o.td.classList.remove('cw-l2on'); if (v) v.remove(); return; }
      var f = Math.round(o.k * (1 - o.pct / 100) * 0.94 * 100) / 100, cada = Math.round(f / o.q * 100) / 100;
      var h = brl(f) + ' no Pix<small>ou crédito à vista</small><em>' + (o.q > 1 ? o.q + 'x ' + brl(cada) + ', ' : '') + 'com o levando 2</em>';
      if (!v) { v = document.createElement('span'); v.className = 'cw-l2v'; o.td.appendChild(v); }
      if (v.innerHTML !== h) v.innerHTML = h;
      o.td.classList.add('cw-l2on');
    });
  }
  /* 23/12 · recesso até 05/01: Correios e Olist contavam o prazo a partir de hoje (pedido 61646). Mostra que sai em 05/01. Apagar depois de 05/01. */
  function uteis(p){ var d = 0, a = new Date(), f = new Date(+p[3], p[2] - 1, +p[1]); a.setHours(0, 0, 0, 0); while (a < f && d < 60) { a.setDate(a.getDate() + 1); if (a.getDay() % 6 && !/^(25\/12|1\/1)$/.test(a.getDate() + '/' + (a.getMonth() + 1))) d++; } return d; }
  function recesso(){
    if (Date.now() >= Date.UTC(2027, 0, 5, 3)) return;
    [].forEach.call(document.querySelectorAll('.ch-cart-shipping .ch-cart-shipping-delivery *'), function(e){ if (e.children.length) return; var x = e.textContent, m = x.match(/^\s*Entrega estimada em at. (\d+) dias? .teis/i), p = x.match(/^\s*Previsto para (\d\d)\/(\d\d)\/(\d{4})/i), d = m ? +m[1] : p ? uteis(p) : 0; if (d) e.textContent = 'Sai em 05/01, depois do recesso da loja. Chega em até ' + d + (d > 1 ? ' dias úteis' : ' dia útil') + ' a partir daí.'; });
    [].forEach.call(document.querySelectorAll('.ch-shipping-card'), function(c){
      if (!/Correios|SEDEX|PAC|Olist|Jadlog|Loggi/i.test(c.getAttribute('data-checkout-shipping-name') || '')) return;
      [].forEach.call(c.querySelectorAll('*'), function(e){
        if (e.children.length || e.className === 'cw-rec') return;
        var t = e.textContent, m = t.match(/em at. (\d+) dias? .teis/i), p = t.match(/Previsto para (\d\d)\/(\d\d)\/(\d{4})/i), d = m ? +m[1] : 0;
        if (p) d = uteis(p);
        if (!d) return;
        var n = e.nextElementSibling, x = 'Sai em 05/01, depois do recesso da loja. Chega em até ' + d + (d > 1 ? ' dias úteis' : ' dia útil') + ' a partir daí.';
        if (!n || n.className !== 'cw-rec') { n = document.createElement(e.tagName); n.className = 'cw-rec'; e.parentNode.insertBefore(n, e.nextSibling); }
        if (n.textContent !== x) n.textContent = x;
        e.style.display = 'none';
      });
    });
    [].forEach.call(document.querySelectorAll('#cw-prazo div'), function(e){ if (!e.children.length && /vale o prazo do frete que voc. escolheu\.$/.test(e.textContent)) e.textContent = 'Outras cidades: vale o prazo do frete que você escolheu, contado a partir de 05/01.'; });
  }
  /* 24/12 (Juliano): a oferta "Leva junto" do checkout. A Tray escolhe so pelo valor do carrinho; aqui a gente escolhe pelo que a pessoa ja leva:
     nunca oferece a mesma categoria do carrinho e, se a Tray mandar mais de uma, mostra so a primeira que combina. Preco em destaque = Pix. */
  try { var c4 = document.createElement('style'); c4.textContent = '#order-bump-widget .ob-card__price>:not(.cw-obp){display:none!important}#order-bump-widget .cw-obn,#order-bump-widget.cw-obv,.ob-carousel__nav,.ob-carousel__dots{display:none!important}.ob-carousel__slide{flex:1 0 100%!important}.cw-obp b{color:#1a7f1a;font-size:18px}.cw-obp small{color:#666;font-size:12px;margin-left:6px}.cw-frb{margin:0 0 12px;padding:10px 12px;border:1px solid #cdeccd;background:#f3fbf3;border-radius:8px;font-size:13px;line-height:1.4;color:#1a7f1a;font-weight:700}.cw-frd{display:block;font-size:12px;font-weight:700;color:#1a7f1a;margin-top:3px}'; (document.head || document.documentElement).appendChild(c4); } catch(e){}
  var OG = null, OK0 = '';
  function oferta(){
    var w = document.getElementById('order-bump-widget'); if (!w || !CART.length) return;
    [].forEach.call(w.querySelectorAll('.ob-card__price'), function(p){
      var a = num((p.querySelector('.ob-card__price-bump') || {}).textContent), o = num((p.querySelector('.ob-card__price-original') || {}).textContent); if (!a) return;
      var h = '<b>' + brl(Math.round(a * 94) / 100) + ' no Pix</b><small>' + brl(a) + ' no cartão</small>' + (o > a ? '<small><s>' + brl(Math.round(o * 94) / 100) + '</s></small>' : ''), v = p.querySelector('.cw-obp');
      if (!v) { v = document.createElement('span'); v.className = 'cw-obp'; p.appendChild(v); } if (v.getAttribute('data-h') !== h) { v.setAttribute('data-h', h); v.innerHTML = h; }
    });
    var k = CART.map(function(x){ return x.Cart.product_id; }).sort().join();
    if (OK0 !== k) { OK0 = k; OG = null; Promise.all(CART.map(function(x){ return fetch('/web_api/products/' + x.Cart.product_id, {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(d){ return {n: x.Cart.product_name, g: grupos((d.Product || {}).category_id, x.Cart.product_name)}; }).catch(function(){ return {n: x.Cart.product_name, g: grupos(0, x.Cart.product_name)}; }); })).then(function(l){ if (OK0 === k) { OG = l; oferta(); } }); }
    if (!OG) { w.classList.add('cw-obv'); return; }
    var ja = w.querySelector('.ob-card--added') ? 1 : 0, sp = function(t){ return String(t || '').replace(/\s+/g, ' ').trim().toLowerCase(); };
    [].slice.call(w.querySelectorAll('.ob-card')).sort(function(a, b){ return /creat/i.test(b.textContent) - /creat/i.test(a.textContent); }).forEach(function(c){
      var n = sp((c.querySelector('.ob-card__product') || {}).textContent), dentro = c.classList.contains('ob-card--added'), g = grupos(0, n);
      var ok = dentro || (!ja && !OG.some(function(x){ return x.g.some(function(y){ return g.indexOf(y) >= 0; }); })); if (ok && !dentro) ja = 1;
      (c.closest('li') || c).classList.toggle('cw-obn', !ok); if (ok) c.setAttribute('data-cwok', '1'); else c.removeAttribute('data-cwok');
    });
    w.classList.toggle('cw-obv', !w.querySelector('[data-cwok]'));
  }
  /* 24/12 (Juliano): deixar claro no checkout o frete gratis ate 3kg no Parana e, acima disso, que a loja paga R$ 20,00 e o cliente so a diferenca */
  function freteSul(){
    var cs = [].slice.call(document.querySelectorAll('.ch-shipping-card')); if (!cs.length) return;
    var nm = function(c){ return c.getAttribute('data-checkout-shipping-name') || ''; }, bx = document.querySelector('.cw-frb'), S = 0;
    CART.forEach(function(x){ S += (+x.Cart.price || 0) * (+x.Cart.quantity || 0); });
    var uf = (((document.querySelector('.ch-address-card-selected') || {}).textContent || '').match(/\/(PR|SC|RS)\b/) || [])[1];
    var doug = cs.some(function(c){ return /mesmo dia/i.test(nm(c)); }), g40 = document.documentElement.classList.contains('cw-fpr') && cs.some(function(c){ return c.getAttribute('data-checkout-shipping-id') === '40'; });
    var t = doug || !uf || S < 319.02 ? '' : g40 ? 'Frete grátis no Paraná, seu pedido tem até 3kg.' : (uf === 'PR' && document.documentElement.classList.contains('cw-fpr') ? 'Seu pedido passou de 3kg. ' : '') + 'A gente paga R$ 20,00 do frete e você paga só a diferença.';
    if (!t) { if (bx) bx.remove(); } else { if (!bx) { bx = document.createElement('div'); bx.className = 'cw-frb'; } var pai = cs[0].parentNode; if (bx.parentNode !== pai) pai.insertBefore(bx, cs[0]); poe(bx, t); }
    cs.forEach(function(c){
      var d = c.querySelector('.cw-frd'), v = 0; if (!t || !/Correios|SEDEX|PAC|Olist Envios|Jadlog|J&T|Loggi/i.test(nm(c))) { if (d) d.remove(); return; }
      [].forEach.call(c.querySelectorAll('*'), function(e){ if (!v && !e.children.length && !e.classList.contains('cw-frd') && /^\s*R\$\s*[\d.]+,\d{2}\s*$/.test(e.textContent)) v = num(e.textContent); }); if (!v) return;
      if (!d) { d = document.createElement('span'); d.className = 'cw-frd'; var r = c.querySelector('.cw-rec'); (r ? r.parentNode : c).appendChild(d); }
      poe(d, v > 20 ? 'Você paga ' + brl(v - 20) + ' (a gente paga R$ 20,00)' : 'Sai grátis pra você');
    });
  }
  var crT = 0; try { new MutationObserver(function(){ if (crT) return; crT = requestAnimationFrame(function(){ crT = 0; try { recesso(); } catch(e){} try { linhas(); } catch(e){} try { credito(); } catch(e){} try { carrinho(); } catch(e){} try { oferta(); freteSul(); } catch(e){} }); }).observe(document.documentElement, {childList:true, subtree:true, characterData:true}); } catch(e){}
  setInterval(function(){ confere(); esconde(); try { recesso(); cupom(); pix(); combina(); combinaCat(); credito(); oferta(); freteSul(); } catch(e){} try { carrinho(); } catch(e){} }, 800);
  esconde(); confere();
})(); } catch (e) {}
return "ok";
}