(function () {
  // Mòbil/tàctil: en tocar el logo de la capçalera tremola uns instants (a l'escriptori ho fa el cursor amb CSS)
  var home = document.querySelector(".site-header .home");
  if (!home) return;
  var t;
  home.addEventListener("touchstart", function () {
    home.classList.add("wob");
    clearTimeout(t);
    t = setTimeout(function () { home.classList.remove("wob"); }, 900);
  }, { passive: true });
})();
