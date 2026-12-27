/* 27/12/2026 (video do Juliano): 1) oferta "Leva junto" nao pisca o item errado; 2) carrinho vazio nao diz "Combina com seu pedido"; 3) depois do Finalizar, aviso enquanto a Tray gera o pedido; 4) retirada com a data da volta e aviso do WhatsApp certo pra quem retira. */
try{if(/^\/checkout/.test(location.pathname)&&!window.cwAvs){window.cwAvs=1;(function(){var D=document,s=D.createElement("style"),t0=0,g=0;
s.textContent="#order-bump-widget .ob-card:not([data-cwok]){visibility:hidden;animation:cwob 0s linear 4s forwards}@keyframes cwob{to{visibility:visible}}#cwger{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;box-sizing:border-box;width:calc(100% - 32px);max-width:420px;padding:16px 18px;border-radius:10px;background:#111;color:#fff;font:700 16px/1.35 Arial,sans-serif;text-align:center;pointer-events:none}#cwger small{display:block;font-weight:400;font-size:14px;margin-top:2px}";
(D.head||D.documentElement).appendChild(s);
function v(e){return !!(e&&e.offsetParent)}
D.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest('[id="finalize-order"]');if(b&&!b.disabled){t0=Date.now();g=0}},true);
function desafio(){return [].some.call(D.querySelectorAll('iframe[src*="bframe"]'),function(f){var r=f.getBoundingClientRect();return r.width>50&&r.height>50&&r.top>-50&&getComputedStyle(f).visibility!=="hidden"})}
function troca(a,b){var w=D.createTreeWalker(D.body,4),n;while(n=w.nextNode())if(n.nodeValue.indexOf(a)>=0)n.nodeValue=n.nodeValue.replace(a,b)}
setInterval(function(){try{
var h=D.querySelector(".cwl6r h3"),x=v(D.querySelector(".empty-cart"));if(h){var q=x?"Pra come\u00e7ar seu pedido":"Combina com seu pedido";if(h.textContent!==q)h.textContent=q}
var a=D.getElementById("cwger"),z=D.getElementById("cw-prazo"),on=0;
if(t0){var fim=z||/N\u00famero do pedido/i.test(D.body.innerText);if(fim||Date.now()-t0>180000)t0=0;else{var f=[].some.call(D.querySelectorAll('[id="finalize-order"]'),v);if(f||desafio())g=0;else{g=g||Date.now();on=Date.now()-g>300&&Date.now()-g<25000}}}
if(on&&!a){a=D.createElement("div");a.id="cwger";a.setAttribute("role","status");a.innerHTML="Gerando seu pedido<small>Leva alguns segundos. N\u00e3o feche essa tela.</small>";D.body.appendChild(a)}else if(!on&&a)a.parentNode.removeChild(a);
if(z&&!z.cwR&&/RETIRADA NA LOJA/.test(z.textContent)){z.cwR=1;if(Date.now()<Date.UTC(2027,0,5,12))troca("A gente avisa quando estiver pronto","Retirada a partir de ter\u00e7a, 05/01, \u00e0s 9h")}
if(z&&z.cwR)troca("A gente avisa quando sair pra entrega","A gente avisa quando estiver pronto pra retirar");
}catch(e){}},250)})()}}catch(e){}
