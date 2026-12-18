/* Art Gallery filtering */
(function () {
  "use strict";

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".art-grid .gallery-card"));
  var countEl = document.getElementById("filter-count");

  if (!filterButtons.length || !cards.length) return;

  var filterToken = 0;

  var applyFilter = function (filter) {
    var visible = 0;
    var visibleCards = [];
    var token = ++filterToken;

    cards.forEach(function (card) {
      var show = filter === "all" || card.getAttribute("data-category") === filter;
      card.hidden = !show;
      card.classList.remove("is-entering");
      if (show) {
        visible += 1;
        visibleCards.push(card);
        card.classList.add("is-visible");
      }
    });

    requestAnimationFrame(function () {
      if (token !== filterToken) return;
      visibleCards.forEach(function (card, index) {
        card.style.setProperty("--enter-i", String(Math.min(index, 8)));
        card.classList.add("is-entering");
      });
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
