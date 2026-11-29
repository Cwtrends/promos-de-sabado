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

/* Faixa "Ofertas de hoje" (home) · kits com foto limpa ampliada, Economize e brinde · 29/11/2026 */
(function(){
  if (window.cwOdExtraOn) return; window.cwOdExtraOn = 1;
  var p = location.pathname.replace(/\/$/, ''); if (p !== '' && p !== '/index.php') return;
  var K = {"5994":["Whey Bold 900g + Bold Crunch",13.9,""],"6012":["Beef Protein Adaptogen 900g + Sachê Isolate Protein",12.9,""],"6076":["2 Hit Protein Adaptogen",30.0,""],"6126":["3 Pastas de Amendoim Dr. Peanut 600g",21.0,""],"6220":["Tasty Whey Adaptogen 900g + Cabelo Pele e Unha em Goma",49.9,""],"6254":["Évora XT Darkness 300g + 3 Sachês Diabo Verde",14.7,""],"6262":["2 Caixas Whey Grego Bar Nutrata",25.0,""],"6288":["Whey Nyer 1kg + Whey HD Black Skull 900g",40.0,"Coqueteleira"],"6402":["Kit Whey Double Tasty + Creatina 7Belo Max Titanium",28.0,""],"6404":["Kit 100% Pure Whey Probiótica + Creatina",33.0,"Coqueteleira"],"6406":["Kit Whey Concentrado Dux + Creatina em Goma Goalmy",40.0,"Coqueteleira"],"6408":["Creatina em Goma + Cabelo Pele e Unha Goalmy",30.0,""],"6412":["Go! My Run Atlhetica + Iron Man Energy Gel",40.0,"Garrafa squeeze"],"6414":["Dimethylex Under Labz + T Sek",30.0,""],"6416":["Pre Workout Dux + Dimethylex Stim Free",20.0,""],"6420":["Dextrose + Hidraton Body Action",25.0,""],"6422":["Creatina Dark Lab + Glutamina Adaptogen",20.0,""],"6424":["2 Proteínas Vegetais Prograss TrustFuel",100.0,"Coqueteleira"],"6426":["Hard Mass 3kg + Whey Prime Body Action",30.0,"Coqueteleira"],"6428":["Whey HD Black Skull 900g + Doce de Leite Zero",39.9,""],"6430":["Whey Concentrado Dux 900g + 2 Moranguete Pro",19.8,""],"6436":["Whey W100 Nutrata 900g + 2 Whey Grego Bar",15.8,""],"6438":["Best Whey Atlhetica 900g + Magnésio e Inositol",44.9,""],"6442":["Top Whey 3W Max Titanium 900g + Melatonina",59.9,""],"6444":["Whey Dark Lab 900g + 2 Creatine Protein Bar",13.8,""],"6446":["Whey 100% Max Titanium 900g + 2 Cookies Proteicos",25.8,""],"6448":["Whey 100% Pure Integralmedica 900g + 2 Crisp Bar",19.8,""],"6474":["3 Creatinas em Goma Goalmy",49.8,""],"6476":["Whey Nyer 1kg + Whey 100% Pure Integralmedica",59.9,"Coqueteleira"],"6478":["Kit Whey Dark Lab + Creatina 300g",30.0,"Coqueteleira"],"6482":["Creatina em Goma Goalmy + Pasta de Amendoim Dr. Peanut",30.0,""],"6484":["Power Whey Dux 810g + Pre Workout Bane",65.0,""],"6486":["Whey W100 Nutrata 900g + Caixa Charge Bar",60.0,"Coqueteleira"],"6488":["Iso Whey Zero Dark Lab + Pré Treino Venom",64.9,"Camiseta"],"6490":["Whey 100% Max Titanium + Warzone Night Sem Cafeína",50.0,"Coqueteleira"],"6492":["Tasty Whey 900g + Colágeno Verisol Adaptogen",30.0,""],"6496":["Whey Concentrado Dux 1,8kg + Magnésio e Inositol",44.9,""],"6500":["3 Whey Top Taste Body Action 900g + 2 Charge Bar",19.8,""],"6506":["Crazy Clown Demons Lab + 5 Sachês Insane Clown",29.5,""],"6508":["Massa Nitro Probiótica 2,52kg + Maltodextrina 1kg",19.9,""],"6512":["2 Whey Nyer 1kg + Dark Pump",69.9,""],"6514":["2 Protein Crush Under Labz 900g",0,"Camiseta"],"6522":["Caixa Prestígio Nutrata + Caixa Moranguete Pro",40.0,""],"6532":["2 Caixas Barz Kids Z2",19.9,""],"6536":["Whey Prime Body Action 900g + Coqueteleira",19.9,""]};
  function nz(s){ return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/^kit\s+/,'').replace(/[^a-z0-9]+/g,' ').trim(); }
  var porNome = {}; Object.keys(K).forEach(function(id){ porNome[nz(K[id][0])] = id; });
  function brl(v){ return 'R$ ' + v.toFixed(2).replace('.', ','); }
  var st = document.createElement('style');
  st.textContent = '.cwod-im{overflow:hidden;border-radius:6px}'
   + '.cwod-c img.cwod-f[data-cw2]{opacity:1!important;visibility:visible!important;transform:scale(1.1) translateY(-2%);transform-origin:50% 50%}'
   + '.cwod-c.cweco img.cwod-f{transform:translateY(-10px)}.cwod-c.cweco img.cwod-f[data-cw2]{transform:scale(1.1) translateY(-9%)}'
   + '.cwod-eco{position:absolute;left:50%;transform:translateX(-50%);bottom:0;background:#16A34A;color:#fff;font-weight:800;font-size:10.5px;padding:2px 7px;border-radius:10px;z-index:2;white-space:nowrap}'
   + '.cwod-br{width:48px!important;height:48px!important;border-width:2px!important}'
   + '.cwod-l.cwg{color:#15803d;font-weight:700;font-size:10.5px;letter-spacing:-.2px;text-overflow:clip}';
  document.head.appendChild(st);
  var cache = {};
  var IMG = {6474:'https://cdn.jsdelivr.net/gh/Cwtrends/promos-de-sabado@4ed1b296b5af/kits/6474_leque.jpg'};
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
  function trata(c){
    var n = c.querySelector('.cwod-n'); if (!n) return;
    var id = porNome[nz(n.textContent)]; if (!id) return;
    var k = K[id], tag = (c.querySelector('.cwod-tag') || {}).textContent || '';
    var a = c.querySelector('.cwod-im');
    if (k[1] > 0 && a && !a.querySelector('.cwod-eco')) { var e = document.createElement('span'); e.className = 'cwod-eco'; e.textContent = 'Economize ' + brl(k[1]); a.appendChild(e); c.classList.add('cweco'); }
    if (/KIT/.test(tag)) {
      var l = c.querySelector('.cwod-l');
      if (l && k[2]) { var t = '+ ' + k[2] + ' de presente'; if (l.textContent !== t) { l.textContent = t; l.classList.add('cwg'); } }
      else if (l && l.textContent) { l.textContent = ''; }
      var im = c.querySelector('img.cwod-f');
      if (im) img2(id).then(function(u){ if (u && im.src !== u) { im.src = u; im.setAttribute('data-cw2', '1'); } });
    }
  }
  function run(){ [].forEach.call(document.querySelectorAll('.cwod-c'), trata); }
  var t; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(run, 150); }).observe(document.documentElement, {childList:true, subtree:true, attributes:true, attributeFilter:['src']});
  run();
})();

/* Vitrine com bolinha de brinde: a foto principal não troca ao passar o mouse · 29/11/2026 */
(function(){
  if (window.cwBrFixOn) return; window.cwBrFixOn = 1;
  function trava(i){
    if (!i.closest('.cw-br-on') || i.closest('.cw-br')) return;
    var s = i.getAttribute('src') || '';
    if (!/^http/.test(s)) return;
    var f = i.getAttribute('data-cw1');
    if (!f) { i.setAttribute('data-cw1', s); return; }
    if (s !== f) i.setAttribute('src', f);
  }
  function run(){ [].forEach.call(document.querySelectorAll('.cw-br-on .image img'), trava); }
  new MutationObserver(function(l){
    l.forEach(function(m){ if (m.type === 'attributes' && m.target.tagName === 'IMG') trava(m.target); });
    run();
  }).observe(document.documentElement, {childList:true, subtree:true, attributes:true, attributeFilter:['src']});
  run();
})();
