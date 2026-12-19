/* Blogs — filtering, search and article utilities (no dependencies) */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

  /* Listing filters + search ---------------------------------------------- */
  var filterButtons = Array.prototype.slice.call(
    document.querySelectorAll(".filter-btn[data-filter]")
  );
  var grid = document.getElementById("post-grid");
  var cards = grid
    ? Array.prototype.slice.call(grid.querySelectorAll(".post-card"))
    : [];
  var featuredSection = document.querySelector(".blog-featured");
  var featuredCard = featuredSection
    ? featuredSection.querySelector(".featured-card")
    : null;
  var totalCards = cards.length + (featuredCard ? 1 : 0);
  var searchInput = document.getElementById("blog-search");
  var countEl = document.getElementById("filter-count");
  var emptyEl = document.getElementById("blog-empty");

  if (filterButtons.length && grid && cards.length) {
    var validFilters = filterButtons.map(function (btn) {
      return btn.getAttribute("data-filter") || "all";
    });
    var currentFilter = "all";
    var filterToken = 0;

    try {
      var params = new URLSearchParams(window.location.search);
      var initial = params.get("category");
      if (initial && validFilters.indexOf(initial) !== -1) currentFilter = initial;
    } catch (error) {
      currentFilter = "all";
    }

    var syncUrl = function () {
      if (!window.history || !window.history.replaceState) return;
      try {
        var url = new URL(window.location.href);
        if (currentFilter === "all") {
          url.searchParams.delete("category");
        } else {
          url.searchParams.set("category", currentFilter);
        }
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      } catch (error) {
        /* history unavailable — ignore */
      }
    };

    var applyFilters = function (animate) {
      var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var visible = 0;
      var visibleCards = [];
      var token = ++filterToken;

      cards.forEach(function (card) {
        var cat = card.getAttribute("data-category") || "";
        var haystack = card.getAttribute("data-search") || "";
        var matchCat = currentFilter === "all" || cat === currentFilter;
        var matchQuery = !query || haystack.indexOf(query) !== -1;
        var show = matchCat && matchQuery;

        card.hidden = !show;
        card.classList.remove("is-entering");
        if (show) {
          visible += 1;
          visibleCards.push(card);
          card.classList.add("is-visible");
        }
      });

      var showFeatured = false;
      if (featuredCard) {
        var fCat = featuredCard.getAttribute("data-category") || "";
        var fHaystack = featuredCard.getAttribute("data-search") || "";
        showFeatured =
          (currentFilter === "all" || fCat === currentFilter) &&
          (!query || fHaystack.indexOf(query) !== -1);
        if (featuredSection) featuredSection.hidden = !showFeatured;
        if (showFeatured) visible += 1;
      }

      filterButtons.forEach(function (btn) {
        var active = btn.getAttribute("data-filter") === currentFilter;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      if (countEl) {
        if (visible === totalCards) {
          countEl.textContent = "Showing all " + visible + " essays";
        } else {
          countEl.textContent = "Showing " + visible + " of " + totalCards + " essays";
        }
      }

      if (emptyEl) emptyEl.hidden = visible !== 0;

      if (animate && !prefersReducedMotion) {
        requestAnimationFrame(function () {
          if (token !== filterToken) return;
          visibleCards.forEach(function (card, index) {
            card.style.setProperty("--enter-i", String(Math.min(index, 8)));
            card.classList.add("is-entering");
          });
        });
      }
    };

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentFilter = btn.getAttribute("data-filter") || "all";
        syncUrl();
        applyFilters(true);
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        applyFilters(true);
      });
    }

    applyFilters(false);
  }

  /* Article: share + table of contents ------------------------------------ */
  var shareStatus = document.getElementById("share-status");
  var shareButtons = Array.prototype.slice.call(document.querySelectorAll("[data-share]"));

  shareButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var kind = btn.getAttribute("data-share");
      var url = window.location.href;
      var title = document.title;

      if (kind === "x") {
        window.open(
          "https://twitter.com/intent/tweet?text=" +
            encodeURIComponent(title) +
            "&url=" +
            encodeURIComponent(url),
          "_blank",
          "noopener,noreferrer,width=600,height=480"
        );
        return;
      }

      if (kind === "linkedin") {
        window.open(
          "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(url),
          "_blank",
          "noopener,noreferrer,width=600,height=560"
        );
        return;
      }

      if (kind === "copy") {
        var done = function (ok) {
          if (shareStatus) {
            shareStatus.textContent = ok ? "Link copied to clipboard." : "Could not copy — copy the URL manually.";
          }
        };
        var fallbackCopy = function () {
          try {
            var area = document.createElement("textarea");
            area.value = url;
            area.setAttribute("readonly", "");
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            var ok = document.execCommand("copy");
            document.body.removeChild(area);
            done(ok);
          } catch (error) {
            done(false);
          }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(
            function () {
              done(true);
            },
            fallbackCopy
          );
        } else {
          fallbackCopy();
        }
      }
    });
  });

  var tocLinks = Array.prototype.slice.call(
    document.querySelectorAll(".post-toc a[href^='#']")
  );
  var headings = Array.prototype.slice.call(
    document.querySelectorAll(".post-body h2[id]")
  );

  if (tocLinks.length && headings.length && "IntersectionObserver" in window) {
    var linkFor = function (id) {
      return tocLinks.find(function (a) {
        return a.getAttribute("href") === "#" + id;
      });
    };

    var setActive = function (id) {
      tocLinks.forEach(function (a) {
        a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
      });
    };

    if ("IntersectionObserver" in window) {
      var tocObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActive(entry.target.id);
            }
          });
        },
        { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
      );
      headings.forEach(function (heading) {
        tocObserver.observe(heading);
      });
    }

    tocLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        var target = link.getAttribute("href").slice(1);
        if (linkFor(target)) setActive(target);
      });
    });
  }
})();
