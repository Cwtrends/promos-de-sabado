/* CwTrends · bloco de preço (Pix em destaque, cartão numa linha) · aprovado 29/11/2026 */
(function(){
  if (window.cwPrecoOn) return; window.cwPrecoOn = 1;
  var css = ''
  + '.old-price-wrap{display:none!important}'
  + '.rebuilded-price .new-price-avista{display:flex!important;align-items:center;gap:8px;flex-wrap:wrap}'
  + '.product-price .rebuilded-price .new-price-avista{justify-content:center}'
  + '.rebuilded-price .price-avista{font-weight:900!important;color:#111!important;font-size:26px!important;letter-spacing:-1px;line-height:1.1}'
  + '#form_comprar .rebuilded-price .price-avista{font-size:34px!important}'
  + '.rebuilded-price .price-avista-text{font-size:0!important}'
  + '.rebuilded-price .price-avista-text:after{content:"\\25C6  Pix";font-size:12px;background:#32BCAD;color:#fff;font-weight:800;padding:3px 10px;border-radius:20px;white-space:nowrap}'
  + '.rebuilded-price .new-full-price,.rebuilded-price .new-price-in-installments{display:none!important}'
  + '.rebuilded-price .cw-pc{font-size:13px;color:#555;margin-top:4px}'
  + '.product-price .rebuilded-price .cw-pc{text-align:center}'
  + 'div.product[data-ga4-id] .product-button{background:#111!important;color:#fff!important;border-color:#111!important;font-weight:800!important;border-radius:8px!important}';
  var st = document.createElement('style'); st.id = 'cw-preco-css'; st.textContent = css; document.head.appendChild(st);
  function txt(el){ return el ? el.textContent.replace(/\s+/g,' ').trim() : ''; }
  function run(){
    [].forEach.call(document.querySelectorAll('.rebuilded-price'), function(b){
      var card = txt(b.querySelector('.price-card')), parc = txt(b.querySelector('.price-plots')) || '6x';
      if (!card) return;
      var linha = 'ou ' + card + ' em até ' + parc + ' sem juros';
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
  run(); document.addEventListener('DOMContentLoaded', run); window.addEventListener('load', run);
  new MutationObserver(agenda).observe(document.documentElement, {childList:true, subtree:true, characterData:true});
})();
