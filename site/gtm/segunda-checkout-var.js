function () {
/* 12/12/2026 · "Entrega na segunda-feira (promo de sábado)" só aparece se o carrinho tiver produto da promo de sábado.
   Roda pelo GTM porque o checkout não carrega o cw-preco.js. Sem resposta do carrinho, a opção fica escondida. */
try { (function(){
  if (window.cwSegOn) return; window.cwSegOn = 1;
  /* 18/12: a entrega na segunda (forma 38) nasce escondida por CSS e só aparece com a classe cw-seg-sim, que entra quando o carrinho tem promo */
  try { var cs = document.createElement('style'); cs.textContent = 'html:not(.cw-seg-sim) [data-checkout-shipping-id="38"]{display:none!important}'; (document.head || document.documentElement).appendChild(cs); } catch(e){}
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
  function combina(){
    var box = document.querySelector('.cwl6r'); if (!box || !tem || box.getAttribute('data-cwps') === '1') return;
    box.setAttribute('data-cwps', '1');
    var noCart = {}; CART.forEach(function(x){ noCart[String(x.Cart.product_id)] = 1; });
    promos().then(function(l){
      var g = box.querySelector('.cwl6r-g'); if (!g) return;
      var esc4 = l.filter(function(p){ return !noCart[String(p.id)]; }).map(function(p){ return [Math.random(), p]; }).sort(function(a, b){ return a[0] - b[0]; }).map(function(x){ return x[1]; }).slice(0, 4); if (!esc4.length) return;
      g.innerHTML = esc4.map(function(p){
        var cart = +p.promotional_price > 0 && +p.promotional_price < +p.price ? +p.promotional_price : +p.price, pv = Math.round(cart * 0.94 * 100) / 100;
        var img = ((p.ProductImage || [])[0] || {}).https || '', url = (p.url || {}).https || '#', nome = String(p.name || '').replace(/\s*\|\s*Promo de S.{1,2}bado\s*$/i, '');
        return '<a class="cwl6r-c" href="' + esc(url) + '"><img src="' + esc(img) + '" alt="' + esc(nome) + '" loading="lazy"><div class="cwl6r-n">' + esc(nome) + '</div><div class="cwl6r-p">' + brl(pv) + '<small>no Pix ou crédito à vista</small></div><div class="cwl6r-b">Ver produto</div></a>';
      }).join('');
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
  function recesso(){
    if (Date.now() >= Date.UTC(2027, 0, 5, 3)) return;
    [].forEach.call(document.querySelectorAll('.ch-shipping-card'), function(c){
      if (!/Correios|SEDEX|PAC|Olist|Jadlog|Loggi/i.test(c.getAttribute('data-checkout-shipping-name') || '')) return;
      [].forEach.call(c.querySelectorAll('*'), function(e){
        if (e.children.length || e.className === 'cw-rec') return;
        var t = e.textContent, m = t.match(/em at. (\d+) dias? .teis/i), p = t.match(/Previsto para (\d\d)\/(\d\d)\/(\d{4})/i), d = m ? +m[1] : 0;
        if (p) { var a = new Date(), f = new Date(+p[3], p[2] - 1, +p[1]); a.setHours(0, 0, 0, 0); while (a < f && d < 60) { a.setDate(a.getDate() + 1); if (a.getDay() % 6 && !/^(25\/12|1\/1)$/.test(a.getDate() + '/' + (a.getMonth() + 1))) d++; } }
        if (!d) return;
        var n = e.nextElementSibling, x = 'Sai em 05/01, depois do recesso da loja. Chega em até ' + d + (d > 1 ? ' dias úteis' : ' dia útil') + ' a partir daí.';
        if (!n || n.className !== 'cw-rec') { n = document.createElement(e.tagName); n.className = 'cw-rec'; e.parentNode.insertBefore(n, e.nextSibling); }
        if (n.textContent !== x) n.textContent = x;
        e.style.display = 'none';
      });
    });
    [].forEach.call(document.querySelectorAll('#cw-prazo div'), function(e){ if (!e.children.length && /vale o prazo do frete que voc. escolheu\.$/.test(e.textContent)) e.textContent = 'Outras cidades: vale o prazo do frete que você escolheu, contado a partir de 05/01.'; });
  }
  var crT = 0; try { new MutationObserver(function(){ if (crT) return; crT = requestAnimationFrame(function(){ crT = 0; try { recesso(); } catch(e){} try { linhas(); } catch(e){} try { credito(); } catch(e){} }); }).observe(document.documentElement, {childList:true, subtree:true, characterData:true}); } catch(e){}
  setInterval(function(){ confere(); esconde(); try { recesso(); cupom(); pix(); combina(); credito(); } catch(e){} }, 800);
  esconde(); confere();
})(); } catch (e) {}
return "ok";
}