function () {
/* 22/12/2026 · PIX + CARTÃO. (1) põe a opção no Pagamento e leva pra /pagar-pix-cartao?s=SESSÃO. (2) nas partes (item "Parte do pagamento no ..."), deixa só o meio certo e volta sozinho.
   ABERTO = 0: só aparece pra quem abriu o site com ?cwvp=1 (teste). 1 = todo mundo. Motor: Painel CW, bloco vp26. */
try { (function(){
  var ABERTO = 0, PAG = '/pagar-pix-cartao', D = document, H = D.documentElement;
  if (window.cwVpOn) return; window.cwVpOn = 1;
  try { var q = /[?&]cwvp=([01])/.exec(location.search); if (q) localStorage.setItem('cwVpT', q[1]); if (!ABERTO && localStorage.getItem('cwVpT') === '1') ABERTO = 1; } catch(e){}
  if (!/^\/checkout/.test(location.pathname)) return;
  var s = D.createElement('style');
  s.textContent = '#cwvp-op{cursor:pointer}#cwvp-op .ic{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;line-height:36px;text-align:center;justify-content:center;background:#F1F3EE;color:#157a0c;font-weight:800;font-size:12px;margin-right:4px;flex:none}'
   + 'html.cwvp #order-bump-widget,html.cwvp .ch-coupon-form,html.cwvp #coupon-form,html.cwvp .ch-cashback-earn-box,html.cwvp .order-products-section,html.cwvp [data-cwvp-x]{display:none!important}'
   + '#cwvp-b{background:#111;color:#fff;border-radius:12px;padding:14px 16px;margin:0 0 14px;font-size:15px;line-height:1.4}#cwvp-b b{display:block;font-size:17px;margin-bottom:2px}'
   + '#cwvp-v{position:fixed;inset:0;background:rgba(255,255,255,.96);z-index:99999;display:flex;align-items:center;justify-content:center;font:bold 20px Arial;color:#111;text-align:center;padding:20px}';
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
  function opcao(){
    var c = D.querySelector('[data-test="payment-groups"]'), p = grupo('pix'), t = total(); if (!c || !p || !sid()) return;
    if (t < 103.2 || D.querySelector('#payment .ch-loading')) return some();
    if (D.getElementById('cwvp-op')) return;
    var d = D.createElement('div'); d.id = 'cwvp-op'; d.className = 'ch-payment-groups ch-vspace-md ch-payment-level-0';
    d.innerHTML = '<header class="ch-payment-group"><h3 class="ch-payment-group-header ch-flex" role="button" tabindex="0"><div class="ch-payment-group-header-title"><div class="ch-payment-radio"><div class="ch-payment-radio-dot"></div></div> <span class="ic">1+1</span> <span>Pix + cart\u00e3o<small class="ch-payment-group-subtitle">Voc\u00ea escolhe quanto vai em cada um. 6% de desconto na parte do Pix</small></span></div><div class="ch-payment-group-header-plots"><span class="ch-payment-group-header-condition">2 partes</span></div></h3></header>';
    var vai = function(e){ if (e.type === 'keydown' && e.key !== 'Enter') return; e.preventDefault(); e.stopPropagation(); tela('Abrindo Pix + cart\u00e3o...'); try { localStorage.removeItem('cwVP'); } catch(x){} location.href = PAG + '?s=' + encodeURIComponent(sid()); };
    d.addEventListener('click', vai); d.addEventListener('keydown', vai); c.appendChild(d);
  }
  function tela(t){ if (D.getElementById('cwvp-v')) return; var v = D.createElement('div'); v.id = 'cwvp-v'; v.textContent = t; D.body.appendChild(v); }
  /* a Tray às vezes abre a parte no carrinho: passa direto pro pagamento */
  var pulou = 0;
  function pula(){ if (!/^\/checkout\/cart/.test(location.pathname) || !g() || !/Parte do pagamento no/i.test(D.body.innerText)) return false; if (Date.now() - pulou < 5000) return true; var o = g(); pulou = Date.now(); tela(o.f === 'C' ? 'Abrindo o cart\u00e3o...' : 'Abrindo o Pix...');
    /* na 1ª abertura a Tray cai no carrinho e perde o número do pedido; abrindo o mesmo link de novo, vai direto e com o número */
    if (o.u && !(o.re > 1)) { o.re = (o.re || 0) + 1; try { localStorage.setItem('cwVP', JSON.stringify(o)); } catch(e){} location.href = o.u; return true; }
    var b = [].filter.call(D.querySelectorAll('button,a'), function(x){ return /^\s*Continuar\s*$/.test(x.textContent) && !x.disabled; })[0]; if (b) b.click(); setTimeout(function(){ var v = D.getElementById('cwvp-v'); if (v && !saiu) v.remove(); }, 7000); return true; }
  var clicou = 0, saiu = 0, ultc = 0, fim = 0, ultf = 0, ini = Date.now();
  /* no Pix a tela fica coberta com "Gerando o seu Pix"; se a Tray pedir "N\u00e3o sou um rob\u00f4", descobre */
  function robo(){ var o = g(), v = D.getElementById('cwvp-v'), c = [].some.call(D.querySelectorAll('iframe[src*="recaptcha"]'), function(i){ var b = i.getBoundingClientRect(); return !i.closest('.grecaptcha-badge') && b.width > 200 && b.height > 60 && b.top > -50 && getComputedStyle(i).visibility !== 'hidden'; }); if (saiu) return; if (o && o.f === 'P' && !c && Date.now() - ini < 20000 && !/^#finaliza/.test(location.hash)) tela('Gerando o seu Pix de ' + brl(o.p) + '...'); else if (v) v.remove(); }
  function partes(f){
    var o = g(), a = grupo('pix'), b = grupo('bank_billet') || grupo('bank-billet'), i = D.querySelector('input[name="payment_method_id"][id$="-card"]'), c = i ? i.closest('header') : null;
    H.classList.add('cwvp'); some(); robo();
    /* só o que importa: some dados pessoais, endereço, lista do item e linhas que confundem (já vão preenchidos) */
    if (!/^#finaliza/.test(location.hash)) { [].forEach.call(D.querySelectorAll('.step'), function(x){ if (x.id !== 'payment' && !x.querySelector('#payment') && !x.contains(D.getElementById('finalize-order'))) x.setAttribute('data-cwvp-x', '1'); }); var tb = D.querySelector('.order-products-section'), ti = tb && tb.previousElementSibling; if (ti && /Produtos/.test(ti.textContent)) ti.setAttribute('data-cwvp-x', '1');
      [].forEach.call(D.querySelectorAll('div,p,span,tr,small,li'), function(e){ if (e.children.length < 4 && e.textContent.length < 90 && (/^\s*Frete\s*a calcular/.test(e.textContent) || (f === 'C' ? /^\s*(em at\u00e9 \dx sem juros, )?ou R\$ [\d.,]+ no Pix/.test(e.textContent) : /^\s*ou R\$ [\d.,]+ no cart/.test(e.textContent)))) e.setAttribute('data-cwvp-x', '1'); }); }
    [].forEach.call(D.querySelectorAll('[data-test="payment-groups"] header.ch-payment-group'), function(h){ var bom = f === 'P' ? h === a : h !== a && h !== b && !!h.querySelector('[id$="-card"]'); if (bom) h.removeAttribute('data-cwvp-x'); else h.setAttribute('data-cwvp-x', '1'); });
    [].forEach.call(D.querySelectorAll('.step, .ch-payment-step'), function(x){ if (x.id !== 'payment' && /produto \u00e9 digital/i.test(x.textContent) && !x.querySelector('#payment')) x.setAttribute('data-cwvp-x', '1'); });
    var pg = D.getElementById('payment'); if (pg && !D.getElementById('cwvp-b') && o) { var n = D.createElement('div'); n.id = 'cwvp-b'; n.innerHTML = f === 'C' ? '<b>Parte 1 de 2: ' + brl(o.c) + ' no cart\u00e3o</b>Depois vem o Pix de ' + brl(o.p) + '.' : '<b>Parte 2 de 2: ' + brl(o.p) + ' no Pix</b>O c\u00f3digo aparece em seguida.'; pg.parentNode.insertBefore(n, pg); }
    var alvo = f === 'P' ? a : c; if (alvo && clicou < 4 && !/selected|active/.test(alvo.className) && Date.now() - ultc > 3000) { clicou++; ultc = Date.now(); (alvo.querySelector('h3') || alvo).click(); }
    /* Pix: finaliza sozinho, o cliente só vê o código */
    var fz = D.getElementById('finalize-order'); if (f === 'P' && o && a && /selected|active/.test(a.className) && fz && !fz.disabled && fim < 3 && Date.now() - ini > 2500 && Date.now() - ultf > 4500 && Date.now() - ultc > 1000 && !D.querySelector('#payment .ch-loading, iframe[src*="/checkout/recaptcha"]') && !/^#finaliza/.test(location.hash)) { fim++; ultf = Date.now(); fz.click(); }
    /* terminou: volta pra nossa página, que mostra o próximo passo */
    if (/^#finaliza/.test(location.hash) && o && !saiu) { var t = D.body.innerText; if (/n\u00e3o aprovado|tente novamente|Tentar novamente/i.test(t)) return; if (/N\u00famero do pedido|Pagamento confirmado|Recebemos o seu pedido/i.test(t)) { saiu = 1; try { o.fim = f; o.tf = Date.now(); localStorage.setItem('cwVP', JSON.stringify(o)); } catch(e){} tela(f === 'C' ? 'Confirmando o cart\u00e3o...' : 'Abrindo o seu Pix...'); setTimeout(function(){ location.href = PAG + '?n=' + o.n + '&k=' + encodeURIComponent(o.k); }, 900); } }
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
  setInterval(function(){ try { if (pula()) return; var f = parte(); if (f) partes(f); else if (ABERTO && !/^#finaliza/.test(location.hash)) opcao(); } catch(e){} }, 500);
})(); } catch(e){}
return '1';
}
