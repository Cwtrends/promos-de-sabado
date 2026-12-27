/* 26/12/2026: 1) resposta da Tray parada ha mais de 1,2 s (frete e formas de pagamento, so leitura): pede de novo e usa a que chegar primeiro. 2) resumo do pedido na tela do e-mail, embaixo do formulario. */
try { if (!window.cwRapido && location.pathname.replace(/\/+$/, "") === "/checkout") { window.cwRapido = 1;
  if (!/[?&]cwrap=0/.test(location.search)) (function () { var P = XMLHttpRequest.prototype, ab = P.open, en = P.send, hd = P.setRequestHeader, RE = /\/checkout\/api\/(shipping\/cotation|paymentsGroups)(\?|\/?$)/;
    P.open = function (m, u, a) { this.cwR = String(m).toUpperCase() === "GET" && a !== false && RE.test(String(u)) ? { u: String(u), h: {} } : null; return ab.apply(this, arguments); };
    P.setRequestHeader = function (k, v) { if (this.cwR) this.cwR.h[k] = v; return hd.apply(this, arguments); };
    P.send = function () { var x = this, c = x.cwR; if (c) { c.t = setTimeout(function () { if (x.readyState === 4) return; var t0 = Date.now(); fetch(c.u, { headers: c.h, credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.ok ? r.text() : null; }).then(function (t) {
        if (!t || x.readyState === 4 || x.readyState === 0) return; var v = x.responseType === "json" ? JSON.parse(t) : t, f = [x.onreadystatechange, x.onload, x.onloadend];
        x.onreadystatechange = x.onload = x.onloadend = x.onabort = x.onerror = null; x.abort();
        var D = function (k, z) { Object.defineProperty(x, k, { configurable: true, get: function () { return z; } }); };
        D("readyState", 4); D("status", 200); D("statusText", "OK"); D("response", v); if (x.responseType !== "json") D("responseText", t); D("responseURL", c.u); x.getAllResponseHeaders = function () { return "content-type: application/json\r\n"; }; x.getResponseHeader = function (k) { return /content-type/i.test(k) ? "application/json" : null; };
        ["readystatechange", "load", "loadend"].forEach(function (k, i) { if (f[i]) f[i].call(x, new ProgressEvent(k)); });
        if (window.dataLayer) window.dataLayer.push({ event: "cw_checkout_refez", cw_onde: c.u.split("?")[0].slice(-20), cw_ms: Date.now() - t0 });
      }).catch(function () {}); }, 1200); x.addEventListener("loadend", function () { clearTimeout(c.t); }); } return en.apply(x, arguments); }; })();
  (function () { var L = null, ped = 0, S = (/[?&]session_id=(\w+)/.exec(location.search) || [])[1];
    var R = function (v) { return "R$ " + v.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, "."); }, E = function (t) { var d = document.createElement("i"); d.textContent = t; return d.innerHTML; };
    var nome = function (x) { return String(x.product_name || "").replace(/\s*\(Ref\.[\s\S]*$/, "").replace(/<[^>]*>/g, " ").replace(/\s*\(Brinde\)/i, "").trim(); };
    setInterval(function () { try { var f = document.getElementById("login-email"), a = document.getElementById("cw-resumo");
      if (!f || !f.offsetParent) { if (a) a.parentNode.removeChild(a); return; }
      if (!ped && S) { ped = 1; fetch("/web_api/carts/" + S).then(function (r) { return r.json(); }).then(function (j) { L = j.map(function (x) { return x.Cart; }); }).catch(function () {}); }
      if (a || !L || !L.length) return;
      var h = [].filter.call(document.querySelectorAll("h1,h2,h3,h4,p,div,span,strong"), function (e) { return e.children.length < 2 && /^\s*Informe seu e-mail/i.test(e.textContent) && e.offsetParent; }).pop(); if (!h) return;
      var pg = L.filter(function (x) { return +x.price > 0.05; }), br = L.filter(function (x) { return +x.price <= 0.05; }), tot = 0; if (!pg.length) return; pg.forEach(function (x) { tot += x.price * x.quantity; });
      var cp = 0; try { var o = JSON.parse(localStorage.getItem("cwCupomOk") || "null"); cp = o && o.s === S; } catch (x) {}
      var li = pg.slice(0, 2).map(function (x) { var i = x.product_image || {}, t = ((i.thumbs || {})["180"] || i).https; return '<div class="l">' + (t ? '<img src="' + E(t) + '" alt="">' : "") + "<span>" + (x.quantity > 1 ? "<b>" + (+x.quantity) + "x</b> " : "") + E(nome(x)) + "</span></div>"; }).join("");
      if (pg.length > 2) li += '<div class="m">e mais ' + (pg.length === 3 ? "1 produto" : pg.length - 2 + " produtos") + "</div>";
      br.slice(0, 2).forEach(function (x) { li += '<div class="m"><b class="g">GRÁTIS</b> ' + E(nome(x)) + "</div>"; });
      var d = document.createElement("div"); d.id = "cw-resumo";
      d.innerHTML = "<style>#cw-resumo{display:flex;flex-direction:column;max-width:616px;margin:0 auto 20px;border:1px solid #dcdcdc;border-radius:10px;background:#fff;font-family:Arial,sans-serif;font-weight:400;color:#111;text-align:left;overflow:hidden;box-sizing:border-box}#cw-resumo .t{order:-2;font-size:13px;font-weight:700;color:#555;padding:10px 14px 0}#cw-resumo .l{display:flex;align-items:center;gap:12px;padding:8px 14px;font-size:14px;line-height:1.3}#cw-resumo img{width:52px;height:52px;object-fit:contain;flex:none}#cw-resumo .m{padding:0 14px 8px 78px;font-size:13px;line-height:1.4;color:#333}#cw-resumo .g{background:#3ED90C;color:#111;font-size:11px;padding:2px 6px;border-radius:4px}#cw-resumo .p{order:-1;margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;background:#f4f4f4;padding:10px 14px;font-size:13px;line-height:1.3}#cw-resumo .v{font-size:20px;font-weight:700;white-space:nowrap}#cw-resumo em{font-style:normal;background:#32BCAD;color:#fff;font-size:11px;font-weight:700;padding:3px 8px;border-radius:20px;margin-left:6px;vertical-align:3px}#cw-resumo small{display:block;font-size:12px;color:#555}</style>" +
        '<div class="t">Seu pedido</div>' + li + '<div class="p">' + (cp ? "<div>Cupom aplicado<small>O total com desconto aparece no próximo passo</small></div>" : '<div>Total sem o frete<small>Frete no próximo passo</small></div><div style="text-align:right"><span class="v">' + R(Math.round(tot * 94) / 100) + "</span><em>Pix</em><small>ou " + R(tot) + " em até 6x</small></div>") + "</div>";
      /* 27/12: embaixo do formulario. Em cima, ele chegava depois e empurrava o botao Continuar 180 px */
      var vt = [].filter.call(document.querySelectorAll("a,button"), function (e) { return /^\s*Voltar ao carrinho\s*$/i.test(e.textContent) && e.offsetParent; })[0], cx = f; while (cx.parentNode && !(cx.contains(h) && (!vt || cx.contains(vt)))) cx = cx.parentNode; if (!cx || cx === document.body || cx === document.documentElement) return;
      var ul = vt || cx.lastElementChild; while (ul.parentNode !== cx) ul = ul.parentNode; d.style.margin = "16px auto 90px"; cx.insertBefore(d, ul.nextSibling);
    } catch (x) {} }, 200); })();
} } catch (e) {}
