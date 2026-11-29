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
  function r90(v){ v = Math.round(v*100)/100; var c = Math.round(v*100) % 100; return (c === 0 || c === 90) ? v : Math.floor(v - 0.9 + 1e-9) + 0.9; } function brl(v){ return 'R$ ' + v.toFixed(2).replace('.', ','); }
  var st = document.createElement('style');
  st.textContent = '.cwod-im{overflow:hidden;border-radius:6px}'
   + '.cwod-c img.cwod-f[data-cw2]{opacity:1!important;visibility:visible!important;transform:scale(1.1) translateY(-2%);transform-origin:50% 50%}'
   + '.cwod-c.cweco img.cwod-f{transform:translateY(-10px)}.cwod-c.cweco img.cwod-f[data-cw2]{transform:scale(1.1) translateY(-9%)}'
   + '.cwod-eco{position:absolute;left:50%;transform:translateX(-50%);bottom:0;background:#16A34A;color:#fff;font-weight:800;font-size:10.5px;padding:2px 7px;border-radius:10px;z-index:2;white-space:nowrap}'
   + '.cwod-br{width:48px!important;height:48px!important;border-width:2px!important}'
   + '.cwod-c.cwkit .cwod-off{display:none!important}'
   + '@media(max-width:900px){.cwod-c img.cwod-f{height:100px!important}}'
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
        var q = String(nome||'').match(/^\s*(\d+)\s/); if (lis.length === 1 && q) soma = soma * +q[1];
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
    function poe(v){ if (!(v > 0.5) || !a) return; var e = a.querySelector('.cwod-eco'); if (!e) { e = document.createElement('span'); e.className = 'cwod-eco'; a.appendChild(e); } e.textContent = 'Economize ' + brl(r90(v)); c.classList.add('cweco'); }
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
      if (im) img2(id).then(function(u){ if (u && im.src !== u) { im.src = u; im.setAttribute('data-cw2', '1'); } });
    }
  }
  function run(){ [].forEach.call(document.querySelectorAll('.cwod-c'), trata); }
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
   + '.cw-eco{background:#16A34A;color:#fff;font-weight:800;font-size:11px;padding:2px 8px;border-radius:10px;white-space:nowrap;line-height:1.4}'
   + '#form_comprar .cw-eco{font-size:13px;padding:3px 10px}'
   + '.cwod-c.cwav .cwod-off{display:none!important}';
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
        var q = String(nome||'').match(/^\s*(\d+)\s/); if (lis.length === 1 && q) s = s * +q[1];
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
    var v = de ? num(de.textContent) : 0; if (!v || !pix || v <= pix) return false;
    var w = z.querySelector('.old-price-wrap'); if (w && v - pix > 0.5) pilula(w, Math.round((v - pix) * 100) / 100);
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
    });
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if (!e.isIntersecting) return; io.unobserve(e.target); var f = e.target._cwk; if (f) f(); });
  }, {rootMargin:'300px'}) : null;
  function run(){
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
      var v = num(s.textContent); if (v - pix <= 0.5) return;
      var a = c.querySelector('.cwod-im'); if (!a || a.querySelector('.cwod-eco')) return;
      var e = document.createElement('span'); e.className = 'cwod-eco'; e.textContent = 'Economize ' + brl(r90(v - pix));
      a.appendChild(e); c.classList.add('cweco', 'cwav');
    });
  }
  var t; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(run, 150); }).observe(document.documentElement, {childList:true, subtree:true});
  run();
})();

/* Faixa "Ofertas de hoje": Leve 3 com 3 sabores diferentes (fotos das variações com estoque) e Compre & Ganhe com 2 brindes no círculo · 29/11/2026 noite */
(function(){
  if (window.cwOd3On) return; window.cwOd3On = 1;
  var p = location.pathname.replace(/\/$/, ''); if (p !== '' && p !== '/index.php') return;
  function r90(v){ v = Math.round(v*100)/100; var c = Math.round(v*100) % 100; return (c === 0 || c === 90) ? v : Math.floor(v - 0.9 + 1e-9) + 0.9; }
  function brl(v){ return 'R$ ' + v.toFixed(2).replace('.', ','); }
  function num(t){ var m = String(t||'').replace(/\./g,'').match(/(\d+),(\d{2})/); return m ? +(m[1]+'.'+m[2]) : 0; }
  var st = document.createElement('style');
  st.textContent = '.cwod-c.cw3 .cwod-im{position:relative}'
   + '.cwod-c.cw3 img.cwod-f{visibility:hidden!important}'
   + '.cw3w{position:absolute;left:0;right:0;top:0;bottom:4px;display:flex;align-items:center;justify-content:center;pointer-events:none}'
   + '.cw3w img{height:100%;width:auto;max-width:56%;object-fit:contain;position:relative}'
   + '.cw3w img.l{transform:translateX(34%) rotate(-7deg) scale(.88);z-index:1}'
   + '.cw3w img.m{z-index:2}'
   + '.cw3w img.r{transform:translateX(-34%) rotate(7deg) scale(.88);z-index:1}'
   + '.cwod-br.cw2b{display:flex!important;align-items:center;justify-content:center;overflow:hidden}'
   + '.cwod-br.cw2b img{width:62%!important;height:auto!important;max-height:80%;object-fit:contain;position:static!important}'
   + '.cwod-br.cw2b img+img{margin-left:-26%}'
   + '.cwod-br.cw2b.cw2v{flex-direction:column}.cwod-br.cw2b.cw2v img{width:88%!important;max-height:none}.cwod-br.cw2b.cw2v img+img{margin-left:0;margin-top:-4%}';
  document.head.appendChild(st);
  var mem = {};
  function sabores(href){
    if (mem[href]) return mem[href];
    try { var c = JSON.parse(localStorage.getItem('cw3s:' + href) || 'null'); if (c && Date.now() - c.t < 6*36e5) return (mem[href] = Promise.resolve(c.v)); } catch(e){}
    return (mem[href] = fetch(href, {credentials:'same-origin'}).then(function(r){ return r.text(); }).then(function(h){
      var m = h.match(/id_produto=(\d+)/); if (!m) return [];
      return fetch('/web_api/products/variants?product_id=' + m[1] + '&limit=50', {credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(d){
        var vis = {}, out = [];
        (d.Variants || []).forEach(function(x){
          var v = x.Variant || {}; if (v.available !== '1' && v.available !== 1) return;
          if (v.stock !== undefined && !(+v.stock > 0)) return;
          var im = (v.VariantImage || [])[0]; if (!im) return;
          var u = (im.thumbs && im.thumbs['180'] && im.thumbs['180'].https) || im.https; if (!u) return;
          var chave = String(im.https || u).split('?')[0]; if (vis[chave]) return; vis[chave] = 1; out.push(u);
        });
        out = out.length >= 2 ? out.slice(0, 3) : [];
        try { localStorage.setItem('cw3s:' + href, JSON.stringify({v:out, t:Date.now()})); } catch(e){}
        return out;
      });
    }).catch(function(){ return []; }));
  }
  function leve3(c){
    if (c.getAttribute('data-cw3')) return; c.setAttribute('data-cw3', '1');
    var b = c.querySelector('.cwod-l b'); if (b && /Economiza/.test(b.textContent)) { var v = num(b.textContent); if (v) b.textContent = 'Economize ' + brl(r90(v)); }
    var a = c.querySelector('.cwod-im'); if (!a) return;
    sabores(a.getAttribute('href')).then(function(us){
      if (!us.length || a.querySelector('.cw3w')) return;
      var w = document.createElement('span'); w.className = 'cw3w';
      var ordem = us.length === 3 ? [[us[1],'l'],[us[0],'m'],[us[2],'r']] : [[us[1],'l'],[us[0],'m']];
      ordem.forEach(function(o){ var i = document.createElement('img'); i.src = o[0]; i.alt = ''; i.className = o[1]; i.loading = 'lazy'; w.appendChild(i); });
      a.appendChild(w); c.classList.add('cw3');
    });
  }
  function doisBrindes(c){
    var l = c.querySelector('.cwod-l'), br = c.querySelector('.cwod-br'); if (!l || !br) return;
    var m = l.textContent.match(/^\s*\+\s*(\d+)\s/); if (!m || +m[1] < 2) return;
    var im = br.querySelector('img'); if (!im || br.querySelectorAll('img').length > 1) return;
    br.appendChild(im.cloneNode(true)); br.classList.add('cw2b');
    function deitada(){ if (im.naturalWidth > im.naturalHeight * 1.2) br.classList.add('cw2v'); }
    if (im.complete && im.naturalWidth) deitada(); else im.addEventListener('load', deitada);
  }
  function run(){
    [].forEach.call(document.querySelectorAll('.cwod-c'), function(c){
      var tag = (c.querySelector('.cwod-tag') || {}).textContent || '';
      if (/LEVE\s*3/i.test(tag)) leve3(c); else doisBrindes(c);
    });
  }
  var t; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(run, 150); }).observe(document.documentElement, {childList:true, subtree:true});
  run();
})();
