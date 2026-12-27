/* 23/12/2026 · Melhorias do site aprovadas pelo Juliano (23/12 11h22), no ar pra todos:
   1 atalhos e Comprar sempre à vista na página do produto · 2 sabor e quantidade no card · 4 etiqueta de cashback no card.
   3 quadro de presentes por valor: EM STAND BY, só aparece com ?previa=1 (window.cwPrevTudo). Só pode ir ao ar junto com a baixa automática no Painel. */
(function(){
  if (window.cwMelhorias) return; window.cwMelhorias = 1; var TUDO = !!window.cwPrevTudo;
  var V = '#3ddc10', D = document, W = window;
  /* presentes: valor no Pix, só produto fora da promoção; vale o maior */
  var PRES = [
    { min: 99.9, n: '1 bombom zero açúcar', img: 'https://images.tcdn.com.br/img/img_prod/920697/bombom_sortido_zero_acar_15g_caixa_com_8_diferen_1_20261119222531_44e9ef232d39.jpg' },
    { min: 199.9, n: '1 dose de Tasty Whey e 1 de Dila Pump', img: 'https://images.tcdn.com.br/img/img_prod/920697/tasty_whey_sach_34g_adaptogen_1_20261119222302_aea1e4e9500b.jpg' },
    { min: 299.9, n: '1 coqueteleira Dux de 850ml', img: 'https://images.tcdn.com.br/img/img_prod/920697/coqueteleira_dc_850ml_dux_human_health_1_20261119222549_a2c1b6e5ded1.jpg' }];
  var CATP = ['175', '450', '452', '460', '462', '464', '466', '488'];
  function R(v){ return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function num(s){ var m = String(s || '').replace(/\./g, '').match(/(\d+),(\d{2})/); return m ? +(m[1] + '.' + m[2]) : 0; }
  function el(t, c, h){ var e = D.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; }
  function J(u){ return fetch(u, { credentials: 'same-origin' }).then(function(r){ return r.json(); }); }
  function sess(){ try { return W.cart.session(); } catch (e) { return ''; } }
  function hojeSP(){ return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date()); }
  function promo(x){ var c = +x.price || 0, o = +x.promotional_price || 0, f = String(x.end_promotion || ''), i = String(x.start_promotion || ''), h = hojeSP(); return o > 0 && o < c && (/^0|^$/.test(f) || f.slice(0, 10) >= h) && (/^0|^$/.test(i) || i.slice(0, 10) <= h); }
  function paga(x){ return promo(x) ? +x.promotional_price : +x.price || 0; }
  var st = el('style'); st.textContent = ''
   + '.cwp-t{transition:top .15s;position:fixed;left:0;right:0;z-index:900;background:#fff;border-bottom:1px solid #e3e3e3;box-shadow:0 3px 10px rgba(0,0,0,.07);display:none}.cwp-t.on{display:block}'
   + '.cwp-ti{max-width:1240px;margin:0 auto;padding:0 16px;display:flex;align-items:center;gap:18px;height:60px}'
   + '.cwp-l{scroll-behavior:smooth;position:relative;display:flex;gap:4px;overflow-x:auto;flex:1;min-width:0;scrollbar-width:none;height:100%}.cwp-l::-webkit-scrollbar{display:none}'
   + '.cwp-l a{flex:none;display:flex;align-items:center;padding:0 10px;font-size:13px;font-weight:600;color:#444;text-decoration:none;border-bottom:3px solid transparent;border-top:3px solid transparent;white-space:nowrap;cursor:pointer}.cwp-l a.on{color:#111;border-bottom-color:' + V + '}'
   + '.cwp-b{display:flex;align-items:center;gap:12px;flex:none}.cwp-b img{width:44px;height:44px;object-fit:contain}.cwp-p{line-height:1.2;text-align:left}.cwp-p b{font-size:18px;color:#111;font-weight:800;white-space:nowrap}.cwp-p b small{font-size:12px;font-weight:600;color:#555}.cwp-p span{display:block;font-size:12px;color:#555;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
   + '.cwp-b button{background:' + V + ';color:#0b0b0b;border:0;border-radius:6px;height:44px;padding:0 26px;font-size:14px;font-weight:800;text-transform:uppercase;cursor:pointer;font-family:inherit}'
   + '.cwp-f{position:fixed;left:0;right:0;bottom:0;z-index:900;background:#fff;border-top:1px solid #e3e3e3;box-shadow:0 -3px 12px rgba(0,0,0,.1);padding:9px 14px calc(9px + env(safe-area-inset-bottom));display:none}.cwp-f.on{display:block}.cwp-f .cwp-b{justify-content:space-between}.cwp-f .cwp-b button{flex:1;max-width:210px;height:48px}'
   + '@media(max-width:768px){.cwp-ti{height:42px;padding:0 6px}.cwp-t .cwp-b{display:none}.cwp-l a{font-size:13px}}@media(min-width:769px){.cwp-f{display:none!important}}'
   + '@keyframes cwpPisca{0%,100%{box-shadow:0 0 0 0 rgba(61,220,16,0)}50%{box-shadow:0 0 0 5px rgba(61,220,16,.55)}}.cwp-pisca{animation:cwpPisca .6s 3;border-radius:8px}'
   + 'div.product.cwp-ok .actions{display:block!important}div.product.cwp-ok .actions>.product-button{display:none!important}'
   + '.cwp-c{display:block;text-align:left}.cwp-c select{width:100%;height:42px;border:1px solid #bbb;border-radius:8px;background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'8\' fill=\'none\' stroke=\'%23111\' stroke-width=\'2\'%3E%3Cpath d=\'M1 1l5 5 5-5\'/%3E%3C/svg%3E") no-repeat right 12px center;-webkit-appearance:none;appearance:none;padding:0 30px 0 12px;font-size:14px;font-family:inherit;color:#111;text-overflow:ellipsis;margin:0 0 8px;cursor:pointer}.cwp-c select.falta{border-color:#d11;box-shadow:0 0 0 2px rgba(221,17,17,.18)}'
   + '.cwp-q{display:flex;gap:8px}.cwp-n{display:flex;align-items:center;border:1px solid #bbb;border-radius:8px;height:42px;flex:none;background:#fff}.cwp-n button{width:30px;height:40px;border:0;background:none;font-size:18px;line-height:1;cursor:pointer;color:#111;padding:0}.cwp-n i{font-style:normal;min-width:18px;text-align:center;font-size:14px;font-weight:700}'
   + '.cwp-add{flex:1;min-width:0;height:42px;border:0;border-radius:8px;background:#111;color:#fff;font-weight:700;font-size:14px;cursor:pointer;font-family:inherit;padding:0 6px}.cwp-add[disabled]{opacity:.6}'
   + '@media(max-width:768px){.cwp-c select{font-size:16px;height:44px;padding-left:9px}.cwp-n{height:44px}.cwp-n button{width:27px;height:42px}.cwp-n i{min-width:14px}.cwp-add{height:44px;font-size:13px}.cwp-q{gap:6px}}'
   + '.cwp-cb{display:inline-flex;align-items:center;gap:5px;margin:0 auto;padding:4px 9px;border-radius:20px;background:#ecfbe7;color:#14640a;font-size:12px;font-weight:700;line-height:1.2;white-space:nowrap}.cwp-cbx{text-align:center}'
   + '.cwp-cb i{font-style:normal}@media(max-width:768px){.cwp-cb{font-size:11px;padding:4px 7px}.cwp-cb i{display:none}}'
   + '.cwp-mini .cwp-cb{font-size:11px;padding:4px 7px}.cwp-mini .cwp-cb i{display:none}.cwp-mini .cwp-n button{width:22px}.cwp-mini .cwp-n i{min-width:14px}.cwp-mini .cwp-q{gap:5px}.cwp-mini .cwp-add{font-size:12.5px;padding:0 2px}'
   + '.cwp-g{margin:12px 14px;padding:12px 12px 10px;border:1px solid #dcdcdc;border-radius:12px;background:#fff;color:#111;font-size:13px;line-height:1.35;text-align:left}.cwp-g h4{margin:0 0 10px;font-size:14px;font-weight:700;color:#111;text-transform:none;letter-spacing:0;font-family:inherit;line-height:1.35}'
   + '.cwp-gb{position:relative;height:6px;border-radius:6px;background:#e9e9e9;margin:0 0 -3px}.cwp-gb i{position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:' + V + ';transition:width .4s}'
   + '.cwp-gs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.cwp-gs div{text-align:center;font-size:11.5px;color:#555;padding-top:10px}.cwp-gs span{display:flex;align-items:center;justify-content:center;width:54px;height:54px;margin:0 auto 5px;border-radius:50%;border:2px solid #ddd;background:#fff;overflow:hidden;font-size:24px}.cwp-gs span img{width:84%;height:84%;object-fit:contain}.cwp-gs b{display:block;font-size:12.5px;color:#111}.cwp-gs .ok span{border-color:' + V + '}.cwp-gs .ok b:after{content:" ✓";color:#14830a}'
   + '.cwp-g p{margin:9px 0 0;font-size:11.5px;color:#666}'
   + '.cwp-tag{position:fixed;left:10px;bottom:86px;z-index:99999;pointer-events:none;background:#111;color:#fff;font:700 10px/1 Arial,sans-serif;padding:5px 7px;border-radius:5px;opacity:.6}';
  (D.head || D.documentElement).appendChild(st);

  /* ---------- 1. página do produto ---------- */
  /* não usar elemento.scrollTo: o Prototype da Tray troca essa função e rola a página inteira */
  function pagina(){
    var bt = D.getElementById('button-buy'), f = D.getElementById('form_comprar'), ds = D.getElementById('descricao'); if (!bt || !f || !ds || D.querySelector('.cwp-t')) return;
    var alvos = [], vs = f.querySelector('.product-variants');
    if (vs && vs.querySelector('li')) alvos.push([/kit/.test(f.className) ? 'Escolher' : 'Sabores', vs]);
    var QUE = [[/^pra quem/i, 'Pra quem é'], [/^o que (ele|ela|eles|cada um) faz/i, 'O que faz'], [/^o que tem/i, 'O que tem'], [/^como (tomar|usar)/i, 'Como tomar'], [/^d[úu]vidas/i, 'Dúvidas'], [/^composi/i, 'Composição']];
    [].forEach.call(ds.querySelectorAll('h2'), function(h){ QUE.forEach(function(q){ if (q[0].test(h.textContent.trim())) alvos.push([q[1], h]); }); });
    function rev(){ var a = D.getElementById('idestrelastop'), t = D.getElementById('depoimento-review-app'); return a && a.offsetParent && t && t.offsetHeight > 40 ? t : null; }
    var topo = el('div', 'cwp-t'), ti = el('div', 'cwp-ti'), li = el('div', 'cwp-l'), pe = el('div', 'cwp-f'), im = D.querySelector('meta[property="og:image"]');
    function caixa(){ var b = el('div', 'cwp-b', (im && im.content ? '<img alt="" src="' + im.content.replace(/"/g, '') + '">' : '') + '<div class="cwp-p"><b></b><span></span></div><button type="button">Comprar</button>'); b.querySelector('button').onclick = compra; return b; }
    function cab(){ var b = 0; [].forEach.call(D.querySelectorAll('header.header .bg, header.header nav.nav'), function(h){ b = Math.max(b, h.getBoundingClientRect().bottom); }); return Math.min(b, 190); }
    function falta(){ return [].filter.call(f.querySelectorAll('.varTit'), function(v){ return /escolha/i.test(v.textContent); })[0] || (f.querySelector('.lista_radios li') && !f.querySelector('.lista_radios li.selecionada, .lista_radios input:checked') ? vs : null); }
    function vai(e){ W.scrollTo({ top: Math.max(0, W.scrollY + e.getBoundingClientRect().top - cab() - topo.offsetHeight - 18), behavior: 'smooth' }); }
    function compra(){ var q = falta(); if (q) { vai(q); var x = q.closest('.product-variants') || q; x.classList.remove('cwp-pisca'); void x.offsetWidth; x.classList.add('cwp-pisca'); return; } bt.click(); }
    alvos = alvos.map(function(a){ return { n: a[0], e: a[1] }; });
    function ir(a){ if (a.e.offsetParent) return vai(a.e); var td = D.querySelector('.tabs-nav .description-link-tab'), te = D.querySelector('.tab-link-mobile.description-link-tab'), t = td && td.offsetParent ? td : te || td; if (t) t.click(); setTimeout(function(){ vai(a.e); }, 350); }
    function poeAt(a){ a.l = el('a'); a.l.textContent = a.n; a.l.onclick = function(){ a.f ? vai(rev() || a.e) : ir(a); }; li.appendChild(a.l); }
    alvos.forEach(poeAt);
    ti.appendChild(li); ti.appendChild(caixa()); topo.appendChild(ti); pe.appendChild(caixa()); D.body.appendChild(topo); D.body.appendChild(pe);
    function ve(){
      var r = bt.getBoundingClientRect(), on = !!bt.offsetParent && r.bottom < cab(); topo.classList.toggle('on', on); topo.style.top = (cab() - 1) + 'px';
      pe.classList.toggle('on', !!bt.offsetParent && (on || r.top > innerHeight)); if (!pe.classList.contains('on') && !on) return;
      var p = f.querySelector('.new-price-avista .price-avista, .price-avista'), q = falta(), tx = q ? 'Escolha o sabor' : '', s = f.querySelector('.lista_radios li.selecionada, .lista_radios input:checked'); if (/kit/.test(f.className) && q) tx = 'Escolha os sabores';
      if (!q && s && !/kit/.test(f.className)) tx = (s.closest('li') || s).textContent.trim().replace(/\s+/g, ' '); if (!tx) tx = ((f.querySelector('.new-price-in-installments') || {}).textContent || '').replace(/\s+/g, ' ').trim();
      [].forEach.call(D.querySelectorAll('.cwp-p'), function(x){ var b = x.firstChild, h = p ? p.textContent.trim() + ' <small>no Pix</small>' : ''; if (b.innerHTML !== h) b.innerHTML = h; if (x.lastChild.textContent !== tx) x.lastChild.textContent = tx; });
      var y = cab() + topo.offsetHeight + 40, at = null; if (!alvos.some(function(a){ return a.f; })) { var rv = rev(); if (rv) { rv = { n: 'Avaliações', e: rv, f: 1 }; alvos.push(rv); poeAt(rv); } }
      alvos.forEach(function(a){ if (a.e.offsetParent && a.e.getBoundingClientRect().top <= y) at = a; }); alvos.forEach(function(a){ var l = a.l, o = a === at; if (l.classList.contains('on') !== o) { l.classList.toggle('on', o); if (o) li.scrollLeft = l.offsetLeft - 40; } });
    }
    W.addEventListener('scroll', function(){ ve(); setTimeout(ve, 160); setTimeout(ve, 380); }, { passive: true }); W.addEventListener('resize', ve); setInterval(ve, 700); ve();
  }

  /* ---------- 2. sabor e quantidade no card ---------- */
  var VAL = {}, VR = {}, fila = [], tm = 0;
  fetch('https://cwtrends.github.io/promos-de-sabado/site/validades.json?v=' + Math.floor(Date.now() / 6e5)).then(function(r){ return r.json(); }).then(function(d){ VAL = d.v || {}; }).catch(function(){});
  /* 23/12 18h30: sabores guardados por 5 min na aba, pra categoria que a pessoa já viu abrir com a caixinha cheia */
  var GV = {}; try { GV = JSON.parse(sessionStorage.getItem('cwVar') || '{}') || {}; } catch (e) {}
  function guarda(i, l){ GV[i] = [Date.now(), l.map(function(v){ return { id: v.id, product_id: v.product_id, available: v.available, price: v.price, promotional_price: v.promotional_price, start_promotion: v.start_promotion, end_promotion: v.end_promotion, Sku: (v.Sku || []).map(function(s){ return { type: s.type, value: s.value }; }) }; })]; try { sessionStorage.setItem('cwVar', JSON.stringify(GV)); } catch (e) {} }
  function desf(c){ var p = c.querySelector('.cwp-c.ph'); if (p) { p.remove(); c.classList.remove('cwp-ok'); } }
  function lote(){ tm = 0; var ids = fila.splice(0, 8); if (!ids.length) return; if (fila.length) tm = setTimeout(lote, 200);
    (function pag(n, ac){ J('/web_api/products/variants?product_id=' + ids.join(',') + '&limit=50&page=' + n).then(function(d){ (d.Variants || []).forEach(function(x){ ac.push(x.Variant); }); var t = d.paging && +d.paging.total || 0; if (t > n * 50 && n < 8) return pag(n + 1, ac);
      ids.forEach(function(i){ var l = ac.filter(function(v){ return String(v.product_id) === i; }); FEITO[i] = l; guarda(i, l); (VR[i] || []).forEach(function(c){ monta(c, i, l); }); }); }).catch(function(){}); })(1, []); }
  var io = 'IntersectionObserver' in W ? new IntersectionObserver(function(es){ es.forEach(function(e){ if (!e.isIntersecting) return; io.unobserve(e.target); var i = e.target.getAttribute('data-ga4-id'); if (!FEITO[i] && GV[i] && Date.now() - GV[i][0] < 3e5) FEITO[i] = GV[i][1]; if (FEITO[i]) monta(e.target, i, FEITO[i]); else if (VR[i]) VR[i].push(e.target); else { VR[i] = [e.target]; fila.push(i); if (!tm) tm = setTimeout(lote, 20); } }); }, { rootMargin: '600px' }) : null;
  var FEITO = {}, CG = Promise.all(['452', '464'].map(function(k){ return J('/web_api/products?category_id=' + k + '&limit=50&attrs=Product.id').then(function(d){ return (d.Products || []).map(function(x){ return String(x.Product.id); }); }).catch(function(){ return []; }); })).then(function(a){ var l = a[0].concat(a[1]); try { if (l.length) localStorage.setItem('cwCgIds', JSON.stringify(l.slice(0, 60))); } catch (e) {} return l; });
  var CGL = []; try { CGL = JSON.parse(localStorage.getItem('cwCgIds') || '[]'); } catch (e) {}
  function monta(c, id, l){ (CGL.length ? Promise.resolve(CGL) : CG).then(function(g){ if (g.indexOf(id) < 0 && (W.cwBrV || []).indexOf(id) < 0 && !c.classList.contains('cw-br-on')) monta2(c, id, l); if (c.querySelector('.cwp-c.ph')) desf(c); }); }
  function monta2(c, id, l){
    if (c.querySelector('.cwp-c:not(.ph)') || !l.length) return; var ac = c.querySelector('.actions'); if (!ac) return;
    var tipo = function(v){ return String((((v.Sku || [])[0]) || {}).type || ''); }; if (/camiseta|regata|cropped|moletom|bon[ée]|coqueteleira|garrafa/i.test(c.getAttribute('data-ga4-name') || '') || l.some(function(v){ return (v.Sku || []).length !== 1 || !/sabor/i.test(tipo(v)) || /^(PP?|M|GG?|XGG?|EG)$/i.test(v.Sku[0].value); })) return;
    var at = l.filter(function(v){ return String(v.available) === '1'; }); if (!at.length) return;
    var ps = at.map(paga), dif = Math.max.apply(null, ps) - Math.min.apply(null, ps) > 0.02;
    var cx = el('div', 'cwp-c'), se = el('select'), q = 1; se.setAttribute('aria-label', 'Sabor'); /* 27/12: sobrou 1 sabor só, já vem marcado e fica marcado depois de comprar */ var um = at.length === 1; if (!um) se.appendChild(new Option(c.offsetWidth < 215 ? 'Sabor' : 'Escolha o sabor', ''));
    at.sort(function(a, b){ return a.Sku[0].value.localeCompare(b.Sku[0].value, 'pt'); }).forEach(function(v){ var x = VAL[v.id]; se.appendChild(new Option(v.Sku[0].value + (x ? ' · vence ' + x : '') + (dif ? ' · ' + R(Math.round(paga(v) * 94) / 100) : ''), v.id)); });
    var ln = el('div', 'cwp-q'), n = el('div', 'cwp-n', '<button type="button" aria-label="Menos">−</button><i>1</i><button type="button" aria-label="Mais">+</button>'), b = el('button', 'cwp-add'); b.type = 'button'; b.textContent = 'Comprar';
    var bs = n.querySelectorAll('button'); bs[0].onclick = function(){ q = Math.max(1, q - 1); n.children[1].textContent = q; }; bs[1].onclick = function(){ q = Math.min(20, q + 1); n.children[1].textContent = q; };
    se.onchange = function(){ se.classList.remove('falta'); };
    b.onclick = function(){ if (!se.value) { se.classList.add('falta'); se.focus(); try { se.showPicker && se.showPicker(); } catch (e) {} return; }
      var v = at.filter(function(x){ return String(x.id) === se.value; })[0]; b.disabled = true; b.textContent = 'Colocando...';
      /* o POST soma com o que já está no carrinho */
      fetch('/web_api/cart/', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ Cart: { session_id: sess(), product_id: id, quantity: String(q), variant_id: se.value } }) })
      .then(function(r){ return r.json().then(function(d){ if (!r.ok) throw d; }); }).then(function(){ try { (W.dataLayer = W.dataLayer || []).push({ event: 'cw_compra_lista', produto: id, variacao: String(v.id), qtd: q }); } catch (e) {} b.disabled = false; b.textContent = 'Comprar'; var im = c.querySelector('.image img'), nm = c.getAttribute('data-ga4-name') + ' · ' + v.Sku[0].value; if (W.cwAvisoCarrinho) W.cwAvisoCarrinho(nm, q, im ? im.currentSrc || im.src : ''); try { W.cart.reload && W.cart.reload(); } catch (e) {} conta(); if (!um) se.value = ''; q = 1; n.children[1].textContent = 1; })
      .catch(function(){ b.disabled = false; b.textContent = 'Comprar'; se.classList.add('falta'); var o = c.querySelector('.actions>.product-button'); if (o) o.click(); }); };
    ln.appendChild(n); ln.appendChild(b); cx.appendChild(se); cx.appendChild(ln); var ph = ac.querySelector('.cwp-c.ph'); if (ph) ac.replaceChild(cx, ph); else ac.appendChild(cx); c.classList.add('cwp-ok'); c.classList.remove('cwp-esp'); if (um) { se.value = String(at[0].id); se.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  function conta(){ J('/web_api/carts/' + sess()).then(function(a){ var t = (a || []).reduce(function(s, x){ return s + (+x.Cart.quantity || 0); }, 0); [].forEach.call(D.querySelectorAll('header [data-cart="amount"], header .cart-count, header .cart-quantity'), function(e){ e.textContent = t; }); }).catch(function(){}); }
  function cards(){ [].forEach.call(D.querySelectorAll('div.product[data-ga4-id]:not([data-cwp])'), function(c){
      if (c.closest('#form_comprar')) return; c.setAttribute('data-cwp', '1'); var h = (c.querySelector('a.space-image') || {}).href || '';
      if (io && !/kits-e-combos/i.test(h)) setTimeout(function(){ if (c.classList.contains('cw-br-on')) desf(c); else if (c.querySelector('.actions>.product-button')) io.observe(c); }, 0);
    });
    [].forEach.call(D.querySelectorAll('div.product[data-ga4-id]'), function(c){ if (c.offsetWidth) c.classList.toggle('cwp-mini', c.offsetWidth < 215); if (c.querySelector('.cwp-cb')) return; var p = num((c.querySelector('.price-avista') || {}).textContent), o = c.querySelector('.product-price'); if (!p || !o || !c.querySelector('.actions')) return;
      /* 3% do valor cheio (cartão), igual à Tray na página do produto */ var ct = num((c.querySelector('.price-card') || {}).textContent) || p / 0.94, v = Math.floor(ct * 3 + 0.001) / 100; if (v < 1) return; o.appendChild(el('div', 'cwp-cbx', '<span class="cwp-cb">' + R(v) + ' de volta<i> em crédito</i></span>')); });
  }

  /* ---------- 3. quadro de presentes ---------- */
  var PR = {}, ult = '', pend = 0;
  function prod(id){ return PR[id] || (PR[id] = J('/web_api/products/' + id).then(function(d){ return d.Product; }).catch(function(){ PR[id] = null; return null; })); }
  function vari(id){ var k = 'v' + id; return PR[k] || (PR[k] = J('/web_api/products/variants/' + id).then(function(d){ return d.Variant; }).catch(function(){ PR[k] = null; return null; })); }
  function fora(){ return J('/web_api/carts/' + sess()).catch(function(){ return []; }).then(function(a){ a = (Array.isArray(a) ? a : []).map(function(x){ return x.Cart; });
    return Promise.all(a.map(function(i){ return Promise.all([prod(i.product_id), +i.variant_id ? vari(i.variant_id) : null]).then(function(z){ var p = z[0], v = z[1]; if (!p || +i.price <= 0) return 0;
      var ct = [String(p.category_id)].concat((p.related_categories || []).map(String)); if (String(p.is_kit) === '1' || promo(p) || (v && promo(v)) || +i.price < 0.97 * (+(v && +v.price ? v : p).price) || ct.some(function(x){ return CATP.indexOf(x) >= 0; }) || VAL[i.variant_id]) return 0;
      return +i.price * +i.quantity * 0.94; }); })).then(function(l){ return { n: a.length, t: Math.round(l.reduce(function(x, y){ return x + y; }, 0) * 100) / 100 }; }); }); }
  function quadro(d){
    var t = d.t + 0.01, px = PRES.filter(function(p){ return t < p.min; })[0], g = PRES.filter(function(p){ return t >= p.min; }).pop(), w = 0, L = [16.7, 50, 83.3];
    PRES.forEach(function(p, i){ var a = i ? PRES[i - 1].min : 0, x0 = i ? L[i - 1] : 0; if (t >= p.min) w = L[i]; else if (t > a) w = x0 + (L[i] - x0) * (t - a) / (p.min - a); }); if (!px) w = 100;
    var tit = !g && d.t < 0.5 ? 'Presente em compras a partir de ' + R(PRES[0].min) : g ? 'Você ganhou ' + g.n + (px ? '. Com mais ' + R(px.min - d.t) + ', vira ' + px.n : '') : 'Faltam ' + R(px.min - d.t) + ' pra ganhar ' + px.n;
    return '<h4>' + tit + '</h4><div class="cwp-gb"><i style="width:' + w.toFixed(1) + '%"></i></div><div class="cwp-gs">' + PRES.map(function(p){ return '<div class="' + (t >= p.min ? 'ok' : '') + '"><span>' + (p.img ? '<img alt="" src="' + p.img + '">' : '🎁') + '</span><b>' + R(p.min) + '</b>' + p.n + '</div>'; }).join('') + '</div><p>Conta o valor no Pix dos produtos sem promoção. Vai o presente do maior valor.</p>';
  }
  function presentes(){ if (!TUDO) return; var al = [], s = D.querySelector('.plugoo-cart-preview-sidebar .list'), m = D.querySelector('.modal.cart-preview.in .cart-preview-list, .modal.cart-preview.in .modal-body');
    if (s) al.push([s, 0]); if (m) al.push([m, 1]); if (!al.length) return; if (pend) return; pend = 1;
    fora().then(function(d){ pend = 0; al.forEach(function(x){ var a = x[0], pai = x[1] ? a : a.parentNode, b = pai.querySelector('.cwp-g'); if (!d.n) { if (b) b.remove(); return; } var h = quadro(d); if (!b) { b = el('div', 'cwp-g'); if (x[1]) a.appendChild(b); else pai.insertBefore(b, a.nextSibling); } if (b.getAttribute('data-h') !== h) { b.setAttribute('data-h', h); b.innerHTML = h; } }); }, function(){ pend = 0; }); }
  W.cwPreviaPres = presentes;

  function tudo(){ try { pagina(); } catch (e) { console.log('previa1', e); } try { cards(); } catch (e) { console.log('previa2', e); } }
  function ini(){ tudo(); setInterval(tudo, 1200); var tc; new MutationObserver(function(){ if (!tc) tc = setTimeout(function(){ tc = 0; try { cards(); } catch (e) {} }, 60); }).observe(D.body, { childList: true, subtree: true }); if (!TUDO) return; D.body.appendChild(el('div', 'cwp-tag', 'PRÉVIA')); presentes(); var t; new MutationObserver(function(ms){ if (ms.every(function(x){ return x.target.closest && x.target.closest('.cwp-g'); })) return; clearTimeout(t); t = setTimeout(presentes, 500); }).observe(D.querySelector('.plugoo-cart-preview-sidebar') || D.createElement('i'), { childList: true, subtree: true });
    var mo = null; setInterval(function(){ var m = D.querySelector('.modal.cart-preview.in'); if (m !== mo || (m && !m.querySelector('.cwp-g'))) { mo = m; if (m) presentes(); } }, 900); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', ini); else ini();
})();
