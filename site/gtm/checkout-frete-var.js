/* 27/12 17h50: a escolha feita no carrinho manda; lembranca vale 30 min e so no mesmo carrinho. */
/* 26/12/2026: frete. A Tray troca o codigo da entrega quando o pedido muda de faixa (11 pago, 21 gratis) e desmarca a escolha, sem avisar.
   Se a mesma entrega continua valendo sem ficar mais cara, marca de novo. Se nao, avisa e leva ate as opcoes. */
try { if (!window.cwFrAj && location.pathname.replace(/\/+$/, "") === "/checkout" && !/[?&]cwfr=0/.test(location.search)) { window.cwFrAj = 1; (function () {
  var LS = "cwFreteUlt", des = 0, tent = 0, rolou = 0, mex = 0, ur = 0, U = null, eu = 0, S = (/session_id=(\w+)/.exec(location.search) || [])[1] || ""; try { U = JSON.parse(localStorage.getItem(LS) || "null"); if (U && (U.s !== S || Date.now() - U.t > 18e5)) U = null; } catch (e) {}
  var lat = function () { try { var o = JSON.parse(localStorage.getItem("cwFreteEscolhido") || "null"); return o && Date.now() - o.t < 18e5; } catch (e) {} };
  var tipo = function (n) { return /mesmo dia/i.test(n) ? "dia" : /retirar/i.test(n) ? "ret" : String(n).replace(/\s+/g, " ").trim().slice(0, 40); };
  var val = function (r) { var v = null; [].forEach.call(r.querySelectorAll("*"), function (e) { if (v !== null || e.children.length || e.closest(".cw-frd,.cw-frete-co,.cw-ov")) return; var t = e.textContent.trim(), m = t.match(/^R\$\s*([\d.]+,\d{2})$/); if (m) v = +m[1].replace(/\./g, "").replace(",", "."); else if (/^gr[aá]tis$/i.test(t)) v = 0; }); return v; };
  var nome = function (c) { return c.getAttribute("data-checkout-shipping-name") || ""; }, sel = function (c) { return c.querySelector("input:checked") || /selected/.test(c.className); };
  var guarda = function (k, v) { if (v === null || (U && U.k === k && U.v === v)) return; U = { k: k, v: v, s: S, t: Date.now() }; try { localStorage.setItem(LS, JSON.stringify(U)); } catch (e) {} };
  document.addEventListener("click", function (e) { var c = e.target.closest && e.target.closest(".ch-shipping-card"); if (!c) return; var v = val(c); if (v === null) return; window.cwFrV = v; window.cwFrT = Date.now(); if (!eu) guarda(tipo(nome(c)), v); }, true);
  ["touchstart", "wheel", "keydown", "mousedown"].forEach(function (t) { window.addEventListener(t, function () { mex = Date.now(); }, { passive: true, capture: true }); });
  setInterval(function () { try {
    var C = [].filter.call(document.querySelectorAll(".ch-shipping-card"), function (c) { return c.offsetHeight > 0; }), b = document.getElementById("cw-fralta");
    if (!C.length || C.some(sel) || lat()) { des = 0; rolou = 0; if (b) b.parentNode.removeChild(b); return; }
    if (!des) { des = Date.now(); return; } if (Date.now() - des < 600) return;
    var c = U && C.filter(function (x) { return tipo(nome(x)) === U.k; })[0], v = c ? val(c) : null;
    if (c && v !== null && v <= U.v + 0.01 && !tent) { tent = Date.now(); eu = 1; c.click(); eu = 0; if (window.dataLayer) window.dataLayer.push({ event: "cw_frete_mantido" }); return; }
    if (tent && Date.now() - tent < 3000) return;
    if (!b) { b = document.createElement("div"); b.id = "cw-fralta"; b.setAttribute("role", "status"); b.style.cssText = "margin:0 0 12px;padding:12px 14px;border:2px solid #1f7a00;background:#f1fbf0;border-radius:8px;font:700 14px/1.4 Arial,sans-serif;color:#111";
      b.textContent = c && v > U.v ? "O valor do pedido mudou e a entrega também. Escolha de novo como você quer receber pra liberar o pagamento." : "Falta escolher como você quer receber. É só tocar numa opção pra liberar o pagamento."; C[0].parentNode.insertBefore(b, C[0]); if (window.dataLayer) window.dataLayer.push({ event: "cw_frete_falta" }); }
    var r = b.getBoundingClientRect(); /* a tela da Tray rola sozinha ate o cupom: insiste ate 5 vezes, e para se o cliente mexer */
    if (rolou < 5 && Date.now() - mex > 1200 && Date.now() - ur > 700 && (r.top < 40 || r.top > innerHeight * 0.6)) { rolou++; ur = Date.now(); b.scrollIntoView({ block: "center" }); }
  } catch (x) {} }, 200);
  setInterval(function () { try { var s = [].filter.call(document.querySelectorAll(".ch-shipping-step.step-closed .ch-summary-item"), function (x) { return x.offsetHeight > 0 && x.textContent.trim(); })[0]; if (!s) return; tent = 0; var v = val(s), t = s.textContent; if (v !== null && /mesmo dia|retirar/i.test(t)) guarda(tipo(t), v); } catch (x) {} }, 1000);
})(); } } catch (e) {}
