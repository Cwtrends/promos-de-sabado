function () {
/* 12/12/2026 · "Entrega na segunda-feira (promo de sábado)" só aparece se o carrinho tiver produto da promo de sábado.
   Roda pelo GTM porque o checkout não carrega o cw-preco.js. Sem resposta do carrinho, a opção fica escondida. */
try { (function(){
  if (window.cwSegOn) return; window.cwSegOn = 1;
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
      esconde();
    }).catch(function(){ tem = false; esconde(); });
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
    /* 12/12 12h30: o "CW pix checkout" já escreve o Pix em destaque. Aqui só completa o texto quando o carrinho é todo da promo de sábado. */
    [].forEach.call(document.querySelectorAll('.cw-sab-px, .cw-sab-tot'), function(e){ e.remove(); });
    if (!tem || !document.body || !CART.length || !CART.every(eP)) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, l = [];
    while ((n = w.nextNode())) if (/\bno Pix\s*\)?\s*$/.test(n.nodeValue) && !/cr.dito/.test(n.nodeValue) && n.parentElement && !n.parentElement.closest('script,style')) l.push(n);
    l.forEach(function(t){ t.nodeValue = t.nodeValue.replace(/\bno Pix(\s*\)?\s*)$/, 'no Pix ou crédito à vista$1'); });
  }
  setInterval(function(){ confere(); esconde(); try { cupom(); pix(); } catch(e){} }, 800);
  esconde(); confere();
})(); } catch (e) {}
return "ok";
}