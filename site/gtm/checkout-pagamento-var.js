/* 27/12/2026: trocar a entrega fazia a Tray desmarcar o pagamento, e o Finalizar ficava apagado sem explicar. Marca de novo a mesma forma que o cliente tinha escolhido. */
try{if(/^\/checkout\/?$/.test(location.pathname)&&!window.cwPgM){window.cwPgM=1;(function(){var D=document,K="",A=0,N=0,V=0,T=0;
D.addEventListener("click",function(e){var x=e.target.closest?e.target:0,g=x&&x.closest(".ch-payment-group"),i;if(g&&e.isTrusted){i=g.querySelector("input[name=payment_method_id]");K=i?i.id:"";A=0}else if(x&&x.closest(".ch-shipping-card")){A=Date.now();N=0;V=0} },true);
setInterval(function(){try{if(!A||!K)return;if(Date.now()-A>20000){A=0;return}
var r=D.getElementById(K),g=r&&r.closest(".ch-payment-group"),c=D.querySelector("input[name=payment_method_id]:checked");if(c||!g||!g.offsetHeight||r.disabled||[].some.call(D.querySelectorAll(".ch-shipping-card"),function(s){return s.offsetHeight>0})){V=0;return}
if(!V){V=Date.now();return}if(Date.now()-V<400||Date.now()-T<2500||N>2)return;N++;T=Date.now();(g.querySelector("h3")||r).click()}catch(x){} },150)})()} }catch(e){}
