/* Checkout da CW quando o navegador barra o Google Tag Manager (aba privada do iPhone, bloqueador).
   Instalado como script do nosso aplicativo na Tray (external_scripts). Com o GTM funcionando, nao faz nada.
   gtm.js aqui do lado e a copia do GTM publicado, atualizada pelo GitHub Actions da branch main. */
(function () {
  if (!/^\/checkout/.test(location.pathname) || window.cwCkOn) return;
  window.cwCkOn = 1;
  var ID = 'GTM-N9P54DLJ', t0 = Date.now();
  function tem() { return !!(window.google_tag_manager && window.google_tag_manager[ID]); }
  function copia() {
    if (window.cwE1 || tem()) return;
    window.cwE1 = 1;
    window.dataLayer = window.dataLayer || [];
    if (!window.dataLayer.some(function (x) { return x && x.event === 'gtm.js'; })) window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/gh/Cwtrends/promos-de-sabado@checkout/gtm.js?v=' + Math.floor(Date.now() / 36e5);
    document.head.appendChild(s);
  }
  function testa() {
    if (tem()) return;
    fetch('https://www.googletagmanager.com/gtm.js?id=' + ID, {mode: 'no-cors', credentials: 'omit'}).then(function () {
      var iv = setInterval(function () { if (tem()) clearInterval(iv); else if (Date.now() - t0 > 7000) { clearInterval(iv); copia(); } }, 300);
    }, copia);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', testa); else setTimeout(testa, 200);
})();
