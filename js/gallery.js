/* Art Gallery filtering */
(function () {
  "use strict";

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".art-grid .gallery-card"));
  var countEl = document.getElementById("filter-count");

  if (!filterButtons.length || !cards.length) return;

  var applyFilter = function (filter) {
    var visible = 0;

    cards.forEach(function (card) {
      var show = filter === "all" || card.getAttribute("data-category") === filter;
      card.hidden = !show;
      if (show) visible += 1;
    });

    filterButtons.forEach(function (btn) {
      var active = btn.getAttribute("data-filter") === filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (countEl) {
      if (filter === "all") {
        countEl.textContent = "Showing all " + visible + " artworks";
      } else {
        countEl.textContent = "Showing " + visible + " of " + cards.length + " artworks";
      }
    }
  };

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyFilter(btn.getAttribute("data-filter") || "all");
    });
  });
})();
