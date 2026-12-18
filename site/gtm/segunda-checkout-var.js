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
    while ((n = w.nextNode())) if (/Entrega na segunda-feira/i.test(n.nodeValue)) l.push(n.parentElement);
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
  setInterval(function(){ confere(); esconde(); try { cupom(); pix(); combina(); } catch(e){} }, 800);
  esconde(); confere();
})(); } catch (e) {}
return "ok";
}