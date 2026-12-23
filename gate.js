// Pestanya Concerts: no es veu abans de dv. 27/11/2026 a les 10:00 (hora peninsular).
// Atenció: és un bloqueig al navegador; no és secret real (vegeu les notes del repositori).
(function () {
  var OPEN = Date.parse("2026-11-27T10:00:00+01:00");
  var root = document.documentElement;
  // Mòbil: fins al 6/1/2027 a les 10:00 (hora peninsular) la pre-compra va a sobre dels concerts; després tornen a l'ordre habitual.
  var SWAP = Date.parse("2027-01-06T10:00:00+01:00");
  if (Date.now() < SWAP) {
    root.classList.add("shop-first");
    if (SWAP - Date.now() < 2147483647) setTimeout(function () { root.classList.remove("shop-first"); }, SWAP - Date.now());
  }
  if (Date.now() >= OPEN) { root.classList.add("gate-open"); return; }
  if (/(^|\/)concerts(\.html)?$/.test(location.pathname)) location.replace("/");
  var ms = OPEN - Date.now();
  if (ms < 2147483647) setTimeout(function () { root.classList.add("gate-open"); }, ms);
})();
