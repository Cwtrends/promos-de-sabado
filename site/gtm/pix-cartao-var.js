function () {
/* 22/12/2026 · PIX + CARTÃO. (1) põe a opção no Pagamento e divide o valor ali mesmo (23/12). (2) nas partes (item "Parte do pagamento no ..."), deixa só o meio certo e volta sozinho.
   ABERTO = 1: todo mundo (liberado pelo Juliano 23/12 0h16). 0 = só quem abriu com ?cwvp=1. Motor: Painel CW, bloco vp26. */
try { (function(){
  var ABERTO = 1, PAG = '/pagar-pix-cartao', D = document, H = D.documentElement;
  if (window.cwVpOn) return; window.cwVpOn = 1;
  try { var q = /[?&]cwvp=([01])/.exec(location.search); if (q) localStorage.setItem('cwVpT', q[1]); if (!ABERTO && localStorage.getItem('cwVpT') === '1') ABERTO = 1; } catch(e){}
  if (!/^\/checkout/.test(location.pathname)) return;
  var s = D.createElement('style');
  s.textContent = '#cwvp-op{cursor:pointer}#cwvp-op .ic{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;line-height:36px;text-align:center;justify-content:center;background:#F1F3EE;color:#157a0c;font-weight:800;font-size:12px;margin-right:4px;flex:none}'
   + 'html.cwvp #order-bump-widget,html.cwvp .ch-coupon-form,html.cwvp #coupon-form,html.cwvp .ch-cashback-earn-box,html.cwvp .order-products-section,html.cwvp [data-cwvp-x]{display:none!important}'
   + '#cwvp-b{background:#111;color:#fff;border-radius:12px;padding:14px 16px;margin:0 0 14px;font-size:15px;line-height:1.4}#cwvp-b b{display:block;font-size:17px;margin-bottom:2px}'
   + '#cwvp-v{position:fixed;inset:0;background:rgba(255,255,255,.96);z-index:99999;display:flex;align-items:center;justify-content:center;font:bold 20px Arial;color:#111;text-align:center;padding:20px}';
  s.textContent += 'html.cwvp-a [data-test="payment-groups"] header.selected:not(.cwvp-h){border-color:transparent!important;background:none!important}html.cwvp-a header.selected:not(.cwvp-h)>*:not(h3){display:none!important}html.cwvp-a header.selected:not(.cwvp-h) .ch-payment-radio{border-color:#ccc!important;background:#fff!important}html.cwvp-a header.selected:not(.cwvp-h) h3 *{color:#777!important}html.cwvp-a [id="finalize-order"]{display:none!important}'
   + '#cwvp-f{background:#fff;padding:14px 15px 16px;color:#111;font-size:15px;line-height:1.4;cursor:default}#cwvp-f label{font-weight:700;margin:0 0 6px;display:block}#cwvp-f .v{display:flex;align-items:center;border:2px solid #111;border-radius:8px;height:50px;padding:0 12px;font-size:20px;font-weight:700}#cwvp-f .v input{border:0!important;outline:0;box-shadow:none!important;background:none;font:inherit;width:100%;margin:0 0 0 8px;padding:0;height:46px;color:#111}#cwvp-f input[type=range]{width:100%;height:32px;margin:6px 0;accent-color:#157a0c}#cwvp-f .l{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #eee;padding:9px 0}#cwvp-f .l small{color:#157a0c;font-weight:700;display:block;font-size:12px}#cwvp-f .z b{font-size:19px}#cwvp-f .e{color:#B3261E;font-weight:700}#cwvp-go,#cwvp-p .b{display:block;width:100%;border:0;border-radius:8px;background:#111;color:#fff!important;font-weight:700;font-size:16px;padding:15px;margin:10px 0 0;text-align:center;cursor:pointer;text-decoration:none}#cwvp-go:disabled{opacity:.5}#cwvp-f p{margin:10px 0 0;font-size:12px;color:#666}'
   + 'html.cwvp-t main>*:not(#cwvp-p){display:none!important}html.cwvp-t #cwvp-v{display:none!important}#cwvp-p{max-width:560px;margin:0 auto;padding:26px 16px 50px;color:#111;font-size:16px;line-height:1.45}#cwvp-p .k{background:#fff;border:1px solid #ddd;border-radius:12px;padding:22px;text-align:center}#cwvp-p h1{font-size:22px;line-height:1.3;margin:4px 0 8px;font-weight:700}#cwvp-p .ok{color:#157a0c}#cwvp-p .r{font-size:32px;font-weight:700}#cwvp-p .q{width:220px;height:220px;margin:12px auto}#cwvp-p .cc{word-break:break-all;font-size:12px;background:#f5f5f3;border-radius:8px;padding:10px;color:#444;text-align:left}#cwvp-p .n{font-size:13px;color:#666;margin:12px 0 0}#cwvp-p .g{width:42px;height:42px;border:4px solid #e3e5df;border-top-color:#157a0c;border-radius:50%;margin:8px auto 14px;animation:cwvpg 1s linear infinite}@keyframes cwvpg{to{transform:rotate(360deg)}}';
  (D.head || H).appendChild(s);
  function g(){ try { var o = JSON.parse(localStorage.getItem('cwVP') || 'null'); return o && Date.now() - o.t < 3 * 36e5 ? o : null; } catch(e){ return null; } }
  function sid(){ var m = location.search.match(/session_id=([^&]+)/); return m ? decodeURIComponent(m[1]) : ''; }
  function num(t){ var m = String(t || '').match(/R\$\s*([\d.]+,\d{2})/); return m ? parseFloat(m[1].replace(/\./g, '').replace(',', '.')) : 0; }
  function brl(v){ return 'R$ ' + Number(v).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function grupo(id){ var i = D.getElementById(id); return i ? i.closest('header') : null; }
  function parte(){ var e = D.querySelectorAll('.ch-product-name, .ch-products td, .ch-products p'); for (var i = 0; i < e.length; i++) { var m = /Parte do pagamento no (cart|Pix)/i.exec(e[i].textContent); if (m) return /pix/i.test(m[1]) ? 'P' : 'C'; } return ''; }
  /* total do pedido no cartão: soma das linhas da tabela da Tray, sem o desconto da forma de pagamento */
  function total(){ var t = ''; [].forEach.call(D.querySelectorAll('.order-summary-table'), function(x){ t += ' ' + x.textContent.replace(/\s+/g, ' '); }); var m = t.match(/Total do pedido\s*(R\$\s*[\d.,]+)/), d = t.match(/Desconto da forma de pagamento\s*-?\s*(R\$\s*[\d.,]+)/); return m ? num(m[1]) + (d ? num(d[1]) : 0) : 0; }
  function some(){ var o = D.getElementById('cwvp-op'); if (o) o.remove(); }
  /* ---- opção dentro do próprio Pagamento (Juliano 23/12: sem abrir outra tela) ---- */
  var API = 'https://script.google.com/macros/s/AKfycbz4cquj4eWCITVkb6rUt0XpiiefHRCBV1kn8SRwUwH3Jc_xCYg0yqytHesfrhsTeKb_/exec', aberta = 0, val = 0, indo = 0;
  function api(o){ var u = API + '?t=' + Date.now(); Object.keys(o).forEach(function(c){ u += '&' + c + '=' + encodeURIComponent(o[c]); }); return fetch(u).then(function(r){ return r.json(); }); }
  function guarda(r, f){ try { localStorage.setItem('cwVP', JSON.stringify({ n: String(r.n), k: r.k, f: f, v: f === 'P' ? r.pix : r.cartao, c: r.cartao, p: r.pix, u: r.url, t: Date.now() })); } catch(e){} }
  function frete(){ var t = ''; [].forEach.call(D.querySelectorAll('.order-summary-table'), function(x){ t += ' ' + x.textContent.replace(/\s+/g, ' '); }); var m = t.match(/Frete\s*(R\$\s*[\d.,]+)/); return m ? num(m[1]) : 0; }
  function conta(c){ var t = Math.round(total() * 100), pr = t - Math.round(frete() * 100), k = Math.round(c * 100), b = t - k, d = Math.round(Math.min(Math.max(b, 0), pr) * 0.06); return { c: k / 100, p: (b - d) / 100, d: d / 100, t: (k + b - d) / 100 }; }
  function maxC(){ var lo = 5000, hi = Math.round(total() * 100); while (lo < hi) { var m = Math.ceil((lo + hi) / 2); if (conta(m / 100).p >= 50) lo = m; else hi = m - 1; } return lo / 100; }
  function fecha(){ aberta = 0; H.classList.remove('cwvp-a'); var h = D.querySelector('#cwvp-op header'); if (h) h.className = 'ch-payment-group'; var b = D.getElementById('cwvp-f'); if (b) b.remove(); }
  function abre(){ var h = D.querySelector('#cwvp-op header'); if (!h || D.getElementById('cwvp-f')) return; aberta = 1; H.classList.add('cwvp-a'); h.className = 'ch-payment-group active selected cwvp-h';
    var mx = maxC(), b = D.createElement('div'); b.id = 'cwvp-f'; if (!(val >= 50 && val <= mx)) val = Math.min(mx, Math.max(50, Math.round(total() / 2)));
    b.innerHTML = '<label for="cwvp-i">Quanto no cart\u00e3o?</label><div class="v">R$<input id="cwvp-i" inputmode="decimal" autocomplete="off"></div><input id="cwvp-s" type="range" min="50" max="' + Math.floor(mx) + '" step="1" aria-label="Valor no cart\u00e3o"><div class="l"><span>Cart\u00e3o, em at\u00e9 6x</span><b data-a></b></div><div class="l"><span>Pix <small data-d></small></span><b data-b></b></div><div class="l z"><span>Voc\u00ea paga no total</span><b data-z></b></div><div class="e" data-e></div><button type="button" id="cwvp-go">Continuar pro cart\u00e3o</button><p>Primeiro o cart\u00e3o, depois o Pix. Se o Pix n\u00e3o for pago em 30 minutos, o valor do cart\u00e3o \u00e9 estornado.</p>';
    h.appendChild(b); var i = b.querySelector('#cwvp-i'), s = b.querySelector('#cwvp-s'), go = b.querySelector('#cwvp-go'), q = function(a){ return b.querySelector('[data-' + a + ']'); };
    function le(){ return parseFloat(String(i.value).replace(/\./g, '').replace(',', '.')) || 0; }
    function pinta(){ var c = le(), x = conta(c), e = c < 50 ? 'O m\u00ednimo no cart\u00e3o \u00e9 R$ 50,00.' : x.p < 50 ? 'O m\u00e1ximo no cart\u00e3o \u00e9 ' + brl(maxC()) + ', porque o Pix precisa ter pelo menos R$ 50,00.' : ''; val = c; q('a').textContent = brl(x.c); q('b').textContent = brl(Math.max(0, x.p)); q('d').textContent = x.d > 0 ? '6% de desconto, menos ' + brl(x.d) : ''; q('z').textContent = brl(x.t); q('e').textContent = e; go.disabled = !!e || !!indo; }
    i.value = val.toFixed(2).replace('.', ','); s.value = val; i.oninput = function(){ s.value = le(); pinta(); }; s.oninput = function(){ i.value = Number(s.value).toFixed(2).replace('.', ','); pinta(); }; b._p = pinta; b._t = total(); pinta();
    [i, s].forEach(function(e){ ['keydown', 'keyup', 'keypress'].forEach(function(k){ e.addEventListener(k, function(ev){ ev.stopPropagation(); }); }); });
    go.onclick = function(){ if (indo) return; indo = Date.now(); go.disabled = true; go.textContent = 'Abrindo o cart\u00e3o...'; api({ vp: 'comecar', s: sid(), v: le() }).then(function(r){ if (!r.ok) throw new Error(r.erro); if (r.estado === 'CARTAO' && r.url) { guarda(r, 'C'); location.href = r.url; return; } guarda(r, 'C'); indo = 0; painel(r); }).catch(function(e){ indo = 0; go.disabled = false; go.textContent = 'Continuar pro cart\u00e3o'; q('e').textContent = /fetch|JSON|network|Load failed/i.test(e.message) ? 'A conex\u00e3o caiu. Tenta de novo.' : e.message; }); };
  }
  function opcao(){
    var c = D.querySelector('[data-test="payment-groups"]'), p = grupo('pix'), t = total(); if (!c || !p || !sid()) return;
    if (D.querySelector('#payment .ch-loading')) return; if (t < 103.2) { if (D.getElementById('cwvp-op')) fecha(); return some(); }
    var f = D.getElementById('cwvp-f'); if (f && !indo && Math.abs(f._t - t) > 0.005) { f.remove(); abre(); }   /* mudou cupom, frete ou item: refaz a conta */
    if (D.getElementById('cwvp-op')) return;
    var d = D.createElement('div'); d.id = 'cwvp-op'; d.className = 'ch-payment-groups ch-vspace-md ch-payment-level-0';
    d.innerHTML = '<header class="ch-payment-group"><h3 class="ch-payment-group-header ch-flex" role="button" tabindex="0"><div class="ch-payment-group-header-title"><div class="ch-payment-radio"><div class="ch-payment-radio-dot"></div></div> <span class="ic">1+1</span> <span>Pix + cart\u00e3o<small class="ch-payment-group-subtitle">Voc\u00ea escolhe quanto vai em cada um. 6% de desconto na parte do Pix</small></span></div><div class="ch-payment-group-header-plots"><span class="ch-payment-group-header-condition">2 partes</span></div></h3></header>';
    var vai = function(e){ if (e.type === 'keydown' && e.key !== 'Enter') return; e.preventDefault(); e.stopPropagation(); if (!indo) aberta ? fecha() : abre(); };
    var h3 = d.querySelector('h3'); h3.addEventListener('click', vai); h3.addEventListener('keydown', vai); c.appendChild(d); if (aberta) abre();
  }
  /* escolheu outra forma: fecha a nossa. Se era a que já estava marcada, só fecha (clicar de novo desmarcaria) */
  D.addEventListener('click', function(e){ if (!aberta || !e.target.closest) return; var h = e.target.closest('[data-test="payment-groups"] header.ch-payment-group'); if (!h || h.closest('#cwvp-op')) return; if (indo) { e.preventDefault(); e.stopPropagation(); return; } fecha(); if (/selected/.test(h.className)) { e.preventDefault(); e.stopPropagation(); } }, true);
  /* voltou pelo navegador: a página vem congelada como estava, então destrava */
  window.addEventListener('pageshow', function(e){ if (!e.persisted) return; indo = 0; saiu = 0; pulou = 0; var v = D.getElementById('cwvp-v'), g1 = D.getElementById('cwvp-go'); if (v) v.remove(); if (g1) { g1.disabled = false; g1.textContent = 'Continuar pro cart\u00e3o'; } });
  /* ---- depois de pagar cada parte: continua aqui mesmo, no lugar do pedido auxiliar ---- */
  var pn = null, pe = '', pfim = 0, ptm = 0, pD = 0;
  function esc(x){ return String(x || '').replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function caixa(h){ if (!pn) { var m = D.querySelector('main') || D.body; pn = D.createElement('div'); pn.id = 'cwvp-p'; m.insertBefore(pn, m.firstChild); H.classList.add('cwvp-t'); scrollTo(0, 0); } pn.innerHTML = '<div class="k">' + h + '</div>'; }
  function gira(k, h, p){ if (pe === k) return; pe = k; caixa('<div class="g"></div><h1>' + h + '</h1><p>' + p + '</p>'); }
  function acabou(h, p, z){ if (pe === 'fim') return; pe = 'fim'; clearTimeout(ptm); try { localStorage.removeItem('cwVP'); } catch(e){} caixa('<h1>' + h + '</h1><p>' + p + '</p><a class="b" href="' + (z ? 'https://wa.me/5541999798599' : '/') + '">' + (z ? 'Chamar no WhatsApp' : 'Voltar pra loja') + '</a>'); }
  function painel(r){
    var o = g() || {}, e = r.estado; clearTimeout(ptm);
    if (e === 'CARTAO') { gira('conf', 'Confirmando o cart\u00e3o', 'Leva poucos segundos. N\u00e3o fecha essa p\u00e1gina.'); if (Date.now() - pD > 90000) { location.href = PAG + '?n=' + o.n + '&k=' + encodeURIComponent(o.k); return; } ptm = setTimeout(ve, 2000); }
    else if (e === 'PIX' && !r.qr) { if (o.f === 'P' && o.fim === 'P' && Date.now() - o.tf < 60000) { gira('busca', 'Abrindo o seu Pix', 'O c\u00f3digo j\u00e1 aparece aqui.'); ptm = setTimeout(ve, 2000); } else { gira('indo', '<span class="ok">Cart\u00e3o aprovado.</span>', 'Agora o Pix de ' + brl(r.pix) + '...'); r.n = r.n || o.n; r.k = o.k || r.k; guarda(r, 'P'); location.href = r.url; } }
    else if (e === 'PIX') { pfim = Date.now() + r.falta * 1000; if (pe !== 'pix') { pe = 'pix'; caixa('<h1><span class="ok">Cart\u00e3o aprovado.</span> Agora o Pix de ' + brl(r.pix) + '</h1><p>Voc\u00ea tem at\u00e9 o rel\u00f3gio zerar.</p><div class="r"></div><div class="q"></div><div class="cc">' + esc(r.qr) + '</div><button type="button" class="b">Copiar o c\u00f3digo do Pix</button><p class="n">Pagou? Essa p\u00e1gina muda sozinha. Se o tempo acabar, os ' + brl(r.cartao) + ' do cart\u00e3o s\u00e3o estornados.</p>');
        var Q = function(){ try { new QRCode(pn.querySelector('.q'), { text: r.qr, width: 220, height: 220, correctLevel: QRCode.CorrectLevel.L }); } catch(x){} }; if (window.QRCode) Q(); else { var j = D.createElement('script'); j.src = 'https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js'; j.integrity = 'sha384-3zSEDfvllQohrq0PHL1fOXJuC/jSOO34H46t6UQfobFOmxE5BpjjaIJY5F2/bMnU'; j.crossOrigin = 'anonymous'; j.onload = Q; j.onerror = function(){ var x = pn.querySelector('.q'); if (x) x.remove(); }; D.head.appendChild(j); }
        pn.querySelector('button').onclick = function(){ var b = this, ok = function(){ b.textContent = 'Copiado'; setTimeout(function(){ b.textContent = 'Copiar o c\u00f3digo do Pix'; }, 2500); }, sel = function(){ var x = D.createRange(), y = getSelection(); x.selectNodeContents(pn.querySelector('.cc')); y.removeAllRanges(); y.addRange(x); try { D.execCommand('copy'); ok(); } catch(z){} }; navigator.clipboard ? navigator.clipboard.writeText(r.qr).then(ok, sel) : sel(); }; } ptm = setTimeout(ve, 4000); }
    else if (e === 'PAGO') acabou('<span class="ok">Pedido ' + esc(r.n || o.n) + ' pago</span>', 'Recebemos ' + brl(r.cartao) + ' no cart\u00e3o e ' + brl(r.pix) + ' no Pix. Voc\u00ea recebe o aviso por e-mail quando ele sair.');
    else if (e === 'ESTORNADO') acabou('O tempo do Pix acabou', 'O pedido n\u00e3o foi fechado e os ' + brl(r.cartao) + ' do cart\u00e3o foram estornados. O valor volta na fatura, no prazo do banco do seu cart\u00e3o.', 1);
    else if (e === 'ESTORNADO_2') acabou('O Pix chegou depois do prazo', 'O cart\u00e3o e o Pix foram devolvidos. Se ainda quiser o pedido, chama a gente.', 1);
    else if (e === 'CONFERIR') acabou('Estamos conferindo o seu pagamento', 'A loja j\u00e1 foi avisada e fala com voc\u00ea.', 1);
    else location.href = PAG + '?n=' + o.n + '&k=' + encodeURIComponent(o.k);
  }
  function ve(){ var o = g(); if (!o) return; if (!pD) pD = Date.now(); if (D.hidden) { clearTimeout(ptm); ptm = setTimeout(ve, 3000); return; } api({ vp: 'ver', n: o.n, k: o.k }).then(function(r){ if (!r.ok) throw new Error(r.erro); painel(r); }).catch(function(){ clearTimeout(ptm); ptm = setTimeout(ve, 5000); }); }
  setInterval(function(){ var x = pn && pn.querySelector('.r'); if (!x) return; var s = Math.max(0, Math.round((pfim - Date.now()) / 1000)); x.textContent = ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); }, 500);
  function tela(t){ if (D.getElementById('cwvp-v')) return; var v = D.createElement('div'); v.id = 'cwvp-v'; v.textContent = t; D.body.appendChild(v); }
  /* a Tray às vezes abre a parte no carrinho: passa direto pro pagamento */
  var pulou = 0;
  function pula(){ if (!/^\/checkout\/cart/.test(location.pathname) || !g() || !/Parte do pagamento no/i.test(D.body.innerText)) return false; if (Date.now() - pulou < 5000) return true; var o = g(); pulou = Date.now(); tela(o.f === 'C' ? 'Abrindo o cart\u00e3o...' : 'Abrindo o Pix...');
    /* na 1ª abertura a Tray cai no carrinho e perde o número do pedido; abrindo o mesmo link de novo, vai direto e com o número */
    if (o.u && !(o.re > 1)) { o.re = (o.re || 0) + 1; try { localStorage.setItem('cwVP', JSON.stringify(o)); } catch(e){} location.href = o.u; return true; }
    var b = [].filter.call(D.querySelectorAll('button,a'), function(x){ return /^\s*Continuar\s*$/.test(x.textContent) && !x.disabled; })[0]; if (b) b.click(); setTimeout(function(){ var v = D.getElementById('cwvp-v'); if (v && !saiu) v.remove(); }, 7000); return true; }
  var clicou = 0, saiu = 0, ultc = 0;
  function partes(f){
    var o = g(), a = grupo('pix'), b = grupo('bank_billet') || grupo('bank-billet'), i = D.querySelector('input[name="payment_method_id"][id$="-card"]'), c = i ? i.closest('header') : null;
    H.classList.add('cwvp'); some();
    /* só o que importa: some dados pessoais, endereço, lista do item e linhas que confundem (já vão preenchidos) */
    if (!/^#finaliza/.test(location.hash)) { [].forEach.call(D.querySelectorAll('.step'), function(x){ if (x.id !== 'payment' && !x.querySelector('#payment') && !x.contains(D.getElementById('finalize-order'))) x.setAttribute('data-cwvp-x', '1'); }); var tb = D.querySelector('.order-products-section'), ti = tb && tb.previousElementSibling; if (ti && /Produtos/.test(ti.textContent)) ti.setAttribute('data-cwvp-x', '1');
      [].forEach.call(D.querySelectorAll('div,p,span,tr,small,li'), function(e){ if (e.children.length < 4 && e.textContent.length < 90 && (/^\s*Frete\s*a calcular/.test(e.textContent) || (f === 'C' ? /^\s*(em at\u00e9 \dx sem juros, )?ou R\$ [\d.,]+ no Pix/.test(e.textContent) : /^\s*ou R\$ [\d.,]+ no cart/.test(e.textContent)))) e.setAttribute('data-cwvp-x', '1'); }); }
    [].forEach.call(D.querySelectorAll('[data-test="payment-groups"] header.ch-payment-group'), function(h){ var bom = f === 'P' ? h === a : h !== a && h !== b && !!h.querySelector('[id$="-card"]'); if (bom) h.removeAttribute('data-cwvp-x'); else h.setAttribute('data-cwvp-x', '1'); });
    [].forEach.call(D.querySelectorAll('.step, .ch-payment-step'), function(x){ if (x.id !== 'payment' && /produto \u00e9 digital/i.test(x.textContent) && !x.querySelector('#payment')) x.setAttribute('data-cwvp-x', '1'); });
    var pg = D.getElementById('payment'); if (pg && !D.getElementById('cwvp-b') && o) { var n = D.createElement('div'); n.id = 'cwvp-b'; n.innerHTML = f === 'C' ? '<b>Parte 1 de 2: ' + brl(o.c) + ' no cart\u00e3o</b>Depois vem o Pix de ' + brl(o.p) + '.' : '<b>Parte 2 de 2: ' + brl(o.p) + ' no Pix</b>Toca em Gerar c\u00f3digo do Pix.'; pg.parentNode.insertBefore(n, pg); }
    var alvo = f === 'P' ? a : c; if (alvo && clicou < 4 && !/selected|active/.test(alvo.className) && Date.now() - ultc > 3000) { clicou++; ultc = Date.now(); (alvo.querySelector('h3') || alvo).click(); }
    /* o clique em finalizar é sempre do cliente (a Tray manda isTrusted). O "N\u00e3o sou um rob\u00f4" é dela, só quando acha suspeito */
    if (!/^#finaliza/.test(location.hash)) [].forEach.call(D.querySelectorAll('[id="finalize-order"]'), function(z){ if (z.textContent.trim() === 'Finalizar pedido') z.textContent = f === 'P' ? 'Gerar c\u00f3digo do Pix' : 'Pagar no cart\u00e3o'; });
    /* terminou: volta pra nossa página, que mostra o próximo passo */
    if (/^#finaliza/.test(location.hash) && o && !saiu) { var t = D.body.innerText; if (/n\u00e3o aprovado|tente novamente|Tentar novamente/i.test(t)) return; if (/N\u00famero do pedido|Pagamento confirmado|Recebemos o seu pedido/i.test(t)) { saiu = 1; try { o.fim = f; o.tf = Date.now(); localStorage.setItem('cwVP', JSON.stringify(o)); } catch(e){} f === 'C' ? gira('conf', 'Confirmando o cart\u00e3o', 'Leva poucos segundos. N\u00e3o fecha essa p\u00e1gina.') : gira('busca', 'Abrindo o seu Pix', 'O c\u00f3digo j\u00e1 aparece aqui.'); ve(); } }
  }
  /* oferta "Aproveite para incluir no seu pedido": "Escolha o sabor" e nada de sabor indispon\u00edvel (Juliano 22/12) */
  function oferta(){
    [].forEach.call(D.querySelectorAll('#order-bump-widget .ob-variations'), function(v){
      var l = v.querySelector('legend'), s = v.querySelector('select'), b = v.querySelector('label'), nome = b ? b.textContent.trim().toLowerCase() : 'sabor', t = /tamanho|cor/.test(nome) ? (nome === 'cor' ? 'Escolha a cor' : 'Escolha o tamanho') : 'Escolha o sabor';
      if (l && l.textContent !== t) l.textContent = t; if (b && b.style.display !== 'none') b.style.display = 'none';
      if (s) { [].slice.call(s.options).forEach(function(o){ if (/indispon/i.test(o.textContent)) o.remove(); else if (/^\s*Selecione/.test(o.textContent)) o.textContent = t; }); if (s.options.length < 2) { var c = v.closest('.ob-card'); if (c) c.style.display = 'none'; } }
      var p = v.parentNode; [].forEach.call(p.querySelectorAll('p,span,small,div'), function(e){ if (!e.children.length && /^\s*Selecione uma varia/.test(e.textContent)) e.textContent = t + ' pra adicionar.'; });
    });
  }
  setInterval(function(){ try { oferta(); } catch(e){} }, 400);
  setInterval(function(){ try { if (pn || pula()) return; var f = parte(), ob = g(); if (f && ob && ob.fim === f && Date.now() - ob.tf < 21e5) { gira('conf', 'Abrindo o seu pagamento', 'S\u00f3 um instante.'); return ve(); } if (f) partes(f); else if (ABERTO && !/^#finaliza/.test(location.hash)) opcao(); } catch(e){} }, 500);
})(); } catch(e){}
return '1';
}
