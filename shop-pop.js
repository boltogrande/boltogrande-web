(function () {
  // Pop-up de pre-compra de la pàgina d'inici.
  // - Només surt si existeix la imatge (assets/popup-shop.webp); si no, no es mostra res.
  // - Surt un cop acabada la presentació, i una vegada per sessió del navegador.
  // - No es tanca amb Esc ni tocant fora: només amb la X o amb el botó "Compra ara" (que porta a la botiga).
  var pop = document.getElementById("shop-pop");
  if (!pop) return;
  var root = document.documentElement, KEY = "bg-shop-pop";
  var home = document.getElementById("shop-home");   // bloc de la home: surt sempre que hi hagi imatge
  var seen = false;
  try { seen = !!sessionStorage.getItem(KEY); } catch (e) {}
  // Canvi de text programat: a partir del 4/1/2027 a les 14:00 (hora peninsular) ja no hi ha detall de regal.
  // Canvia el títol del pop-up i el text del requadre de la home. (La "i" va en minúscula expressament.)
  var NOGIFT = Date.parse("2027-01-04T14:00:00+01:00");
  function noGift() {
    [document.getElementById("shop-pop-t"), home && home.querySelector(".shop-home-media p")].forEach(function (el) {
      if (el) el.innerHTML = 'Guilty Pèsol · vinil <span style="text-transform:none">i</span> CD';
    });
  }
  if (Date.now() >= NOGIFT) noGift();
  else if (NOGIFT - Date.now() < 2147483647) setTimeout(noGift, NOGIFT - Date.now());   // si algú té la pàgina oberta
  var card = pop.querySelector(".shop-pop-card"), x = document.getElementById("shop-pop-x"), btn = document.getElementById("shop-pop-btn"), img = document.getElementById("shop-pop-img");

  function close() {
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    pop.hidden = true; root.classList.remove("shop-pop-open");
    document.removeEventListener("keydown", keys, true);
  }
  function keys(e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); return; }
    if (e.key === "Tab") {   // el focus no surt del pop-up (X <-> botó)
      var a = document.activeElement;
      if (e.shiftKey && a === x) { e.preventDefault(); btn.focus(); }
      else if (!e.shiftKey && a === btn) { e.preventDefault(); x.focus(); }
      else if (a !== x && a !== btn) { e.preventDefault(); x.focus(); }
    }
  }
  function open() {
    pop.hidden = false; root.classList.add("shop-pop-open");
    document.addEventListener("keydown", keys, true);
    card.focus({ preventScroll: true });
  }
  x.addEventListener("click", close);
  btn.addEventListener("click", function () { close(); });   // l'enllaç s'obre igualment a la botiga
  pop.addEventListener("click", function (e) { if (e.target === pop) e.stopPropagation(); });   // tocar fora no fa res

  function waitIntro(n) {
    if (!root.classList.contains("intro") && !root.classList.contains("anim") && !root.classList.contains("reveal")) { setTimeout(open, 500); return; }
    if (n < 240) setTimeout(function () { waitIntro(n + 1); }, 250);   // com a màxim ~60 s
  }
  var probe = new Image();
  probe.onload = function () { if (home) home.classList.add("on"); if (!seen) waitIntro(0); };   // només si la imatge existeix
  probe.onerror = function () {};
  probe.src = img.getAttribute("src");
})();
