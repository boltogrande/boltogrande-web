(function () {
  // Logo de la capçalera: el parteix en dues capes (BOLTÓ | GRANDE) perquè es moguin per separat en passar-hi el cursor (CSS)
  // i, al mòbil/tàctil, en tocar-lo (aquí) durant uns instants.
  var home = document.querySelector(".site-header .home");
  if (!home) return;
  var img = home.querySelector("img");
  if (img) {
    img.classList.add("lg-main");
    ["lg-l", "lg-r"].forEach(function (c) {
      var k = img.cloneNode(false);
      k.className = c; k.alt = ""; k.setAttribute("aria-hidden", "true");
      home.appendChild(k);
    });
    home.classList.add("split");
  }
  var t;
  home.addEventListener("touchstart", function () {
    home.classList.add("wob");
    clearTimeout(t);
    t = setTimeout(function () { home.classList.remove("wob"); }, 900);
  }, { passive: true });
})();
