// CVT Monitor: página de novidades. Arquivo separado porque a CSP do site não permite script inline.
// O botão de download conta pelo /api/download com a origem do utm_source de quem chegou
// (o aviso de versão nova do app abre a página com ?utm_source=app-atualizacao).
// Sem JavaScript, o botão continua funcionando e conta como "novidades".
(function () {
  'use strict';
  var origem = 'novidades';
  try {
    var src = (new URLSearchParams(window.location.search).get('utm_source') || '').toLowerCase();
    if (/^[a-z0-9._-]{1,40}$/.test(src)) origem = src;
  } catch (e) { /* sem URLSearchParams: fica "novidades" */ }
  var links = document.querySelectorAll('[data-apk]');
  for (var i = 0; i < links.length; i++) links[i].href = 'api/download?o=' + encodeURIComponent(origem);
})();
