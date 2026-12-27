  /* 26/12/2026: 1) Pix ja vem marcado (o cliente troca se quiser). 2) e-mail com jeito de erro: pergunta antes de continuar. */
  try { if (!window.cwPixJa && location.pathname.replace(/\/+$/, "") === "/checkout") { window.cwPixJa = 1; var pxN = 0, pxU = 0, pxT = 0, pxV = 0;
    document.addEventListener("click", function (e) { if (e.isTrusted && e.target.closest && e.target.closest(".ch-payment-group, .ch-payment-group-header")) pxU = 1; }, true);
    var DOM = ["gmail.com", "hotmail.com", "outlook.com", "yahoo.com.br", "yahoo.com", "icloud.com", "live.com", "uol.com.br", "terra.com.br", "bol.com.br"];
    var dif = function (a, b) { var p = [], u, i, j; if (Math.abs(a.length - b.length) > 2) return 9; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { u = [i]; for (j = 1; j <= b.length; j++) u[j] = Math.min(p[j] + 1, u[j - 1] + 1, p[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); p = u; } return p[b.length]; };
    var sug = function (v) { var g = "", m = v.split("@"), i, d; try { g = localStorage.getItem("cwEmail") || ""; } catch (x) {} if (m.length !== 2 || m[1].indexOf(".") < 1) return ""; if (g && g !== v && dif(g, v) <= 2) return g; if (DOM.indexOf(m[1]) >= 0) return ""; for (i = 0; i < DOM.length; i++) { d = dif(m[1], DOM[i]); if (d === 1 || (d === 2 && DOM[i].length > 8 && m[1].charAt(0) === DOM[i].charAt(0))) return m[0] + "@" + DOM[i]; } return ""; };
    setInterval(function () { try {
      var r = document.getElementById("pix"), h = r && r.closest(".ch-payment-group"), c = document.querySelector("input[name=payment_method_id]:checked");
      var fz = [].filter.call(document.querySelectorAll("button.btn-finall"), function (x) { return x.offsetParent; })[0];
      /* so vale quando a Tray libera o Finalizar: se marcou cedo demais, desmarca e marca de novo */
      if (fz && !fz.disabled) { if (pxN && pxN < 90) { pxN = 90; if (window.dataLayer) window.dataLayer.push({ event: "cw_pix_marcado" }); } }
      else if (r && h && h.offsetHeight > 0 && !r.disabled && !pxU && (!c || c === r) && (pxV || (pxV = Date.now())) && Date.now() - pxV > 140 && Date.now() - pxT > (/selected/.test(h.className) ? 9000 : 900)) { if (pxN >= 90 && !c) pxN = 0; if (pxN < 12) { pxN++; pxT = Date.now(); /* 27/12: tocar na bolinha fazia a Tray pedir tudo 2 vezes; no titulo pede 1 */ (h.querySelector("h3") || r).click(); } }
      var f = document.getElementById("login-email"), b = document.getElementById("cw-mail-ok"), s = f && f.offsetParent ? sug(String(f.value || "").trim().toLowerCase()) : "";
      if (!s) { if (b) b.parentNode.removeChild(b); return; }
      if (b && b.getAttribute("data-e") === s) return; if (b) b.parentNode.removeChild(b);
      b = document.createElement("button"); b.type = "button"; b.id = "cw-mail-ok"; b.setAttribute("data-e", s); b.textContent = "Quis dizer " + s + "? Toque pra corrigir"; b.style.cssText = "display:block;width:100%;margin:8px 0;padding:10px 12px;border:1px solid #1f7a00;border-radius:6px;background:#f1fbf0;color:#111;font:600 14px Arial,sans-serif;text-align:left;cursor:pointer";
      b.onclick = function () { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(f, s); ["input", "keyup", "change"].forEach(function (t) { f.dispatchEvent(new Event(t, { bubbles: true })); }); };
      var w = f.closest("div") || f; w.parentNode.insertBefore(b, w.nextSibling);
    } catch (x) {} }, 100);
  } } catch (e) {}
