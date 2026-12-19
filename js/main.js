/* Prakash — portfolio interactions (no dependencies) */
(function () {
  "use strict";

  var docEl = document.documentElement;
  var body = document.body;
  var prefersReducedMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
  var finePointer = window.matchMedia
    ? window.matchMedia("(hover: hover) and (pointer: fine)").matches
    : false;

  /* Theme toggle ----------------------------------------------------------- */
  var themeToggle = document.getElementById("theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function syncTheme(theme, persist) {
    var dark = theme === "dark";
    docEl.setAttribute("data-theme", dark ? "dark" : "light");
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#0d0e12" : "#5b62d6");
    if (themeToggle) {
      themeToggle.setAttribute("aria-checked", String(dark));
      themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      themeToggle.title = dark ? "Switch to light mode" : "Switch to dark mode";
    }
    if (persist) {
      try {
        localStorage.setItem("pr-theme", dark ? "dark" : "light");
      } catch (error) {
        /* storage unavailable — ignore */
      }
    }
  }

  var initialTheme = docEl.getAttribute("data-theme");
  if (initialTheme !== "dark" && initialTheme !== "light") {
    try {
      initialTheme = localStorage.getItem("pr-theme");
    } catch (error) {
      initialTheme = null;
    }
    if (initialTheme !== "dark" && initialTheme !== "light") {
      initialTheme =
        window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    }
  }
  syncTheme(initialTheme, false);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = docEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
      syncTheme(next, true);
    });
  }

  window.addEventListener("storage", function (event) {
    if (event.key === "pr-theme" && (event.newValue === "dark" || event.newValue === "light")) {
      syncTheme(event.newValue, false);
    }
  });

  /* Scroll progress bar ---------------------------------------------------- */
  var progressBar = document.createElement("div");
  progressBar.className = "scroll-progress";
  progressBar.setAttribute("aria-hidden", "true");
  var progressFill = document.createElement("span");
  progressBar.appendChild(progressFill);
  body.appendChild(progressBar);

  function updateProgress() {
    var max = docEl.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    progressFill.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
  }

  /* Header shadow on scroll ------------------------------------------------ */
  var header = document.getElementById("site-header");
  var heroEl = document.querySelector(".hero");

  function updateHeroScroll() {
    if (prefersReducedMotion || !heroEl) return;
    var rect = heroEl.getBoundingClientRect();
    if (rect.bottom < -80 || rect.top > window.innerHeight + 80) return;
    var offset = Math.max(-1, Math.min(1, -rect.top / Math.max(rect.height, 1)));
    heroEl.style.setProperty("--hero-scroll", offset.toFixed(3));
  }

  /* Parallax elements ------------------------------------------------------ */
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));

  function updateParallax() {
    if (prefersReducedMotion || !parallaxEls.length) return;
    var vh = window.innerHeight;

    parallaxEls.forEach(function (el) {
      var host = el.parentElement || el;
      var rect = host.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) return;
      var speed = parseFloat(el.getAttribute("data-parallax")) || 0.06;
      var offset = (rect.top + rect.height / 2 - vh / 2) * -speed;
      var clamped = Math.max(-36, Math.min(36, offset));
      el.style.setProperty("--parallax-y", clamped.toFixed(1) + "px");
    });
  }

  var scrollTicking = false;

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
      updateProgress();
      updateParallax();
      updateHeroScroll();
      scrollTicking = false;
    });
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  /* Mobile navigation ------------------------------------------------------ */
  var toggle = document.getElementById("nav-toggle");
  var navLinks = document.getElementById("nav-links");

  if (toggle && navLinks) {
    var setNavOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      navLinks.classList.toggle("is-open", open);
    };

    toggle.addEventListener("click", function () {
      setNavOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    navLinks.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNavOpen(false);
    });

    document.addEventListener("click", function (event) {
      if (
        navLinks.classList.contains("is-open") &&
        !event.target.closest("#nav-links") &&
        !event.target.closest("#nav-toggle")
      ) {
        setNavOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setNavOpen(false);
    });
  }

  /* Page transitions (curtain on internal navigation) --------------------- */
  if (!prefersReducedMotion) {
    document.addEventListener("click", function (event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
      if (!link) return;
      if (link.target && link.target !== "_self") return;
      if (link.hasAttribute("download")) return;
      var href = link.getAttribute("href");
      if (!href || href.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(href)) return;
      var url;
      try {
        url = new URL(link.href, window.location.href);
      } catch (error) {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      event.preventDefault();
      if (document.body.classList.contains("is-leaving")) return;
      document.body.classList.add("is-leaving");
      setTimeout(function () {
        window.location.href = url.href;
      }, 460);
    });
    window.addEventListener("pageshow", function () {
      document.body.classList.remove("is-leaving");
    });
  }

  /* Split-word headings ---------------------------------------------------- */
  var splitHeadings = Array.prototype.slice.call(
    document.querySelectorAll(
      ".section-title, .cta-title, .gallery-title, .resume-title, .not-found-title, .not-found-code, .blog-title, .category-title, .post-title"
    )
  );

  function splitHeading(el) {
    if (prefersReducedMotion || !el || el.getAttribute("data-split") === "done") return;
    var wordIndex = 0;
    var textNodes = [];
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
    while (walker.nextNode()) {
      var node = walker.currentNode;
      if (node.nodeValue && node.nodeValue.trim()) textNodes.push(node);
    }
    textNodes.forEach(function (textNode) {
      var parts = textNode.nodeValue.split(/(\s+)/);
      var fragment = document.createDocumentFragment();
      parts.forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          fragment.appendChild(document.createTextNode(" "));
        } else {
          var word = document.createElement("span");
          word.className = "word";
          word.style.setProperty("--i", String(wordIndex));
          wordIndex += 1;
          var inner = document.createElement("span");
          inner.className = "word-inner";
          inner.textContent = part;
          word.appendChild(inner);
          fragment.appendChild(word);
        }
      });
      if (textNode.parentNode) textNode.parentNode.replaceChild(fragment, textNode);
    });
    el.classList.remove("reveal");
    el.classList.add("split-title");
    el.setAttribute("data-split", "done");
  }

  splitHeadings.forEach(splitHeading);

  /* FAQ accordion ---------------------------------------------------------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll(".faq-list .faq-item"));

  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item && other.open) other.open = false;
      });
    });
  });

  /* Scroll reveal + animated counters (started once intro is done) -------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));

  function animateCounter(el) {
    var target = Number(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    if (!isFinite(target)) return;

    if (prefersReducedMotion) {
      el.textContent = target + suffix;
      return;
    }

    var duration = 1400;
    var start = null;

    var step = function (timestamp) {
      if (start === null) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }

  function initScrollAnimations() {
    var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    var splitEls = Array.prototype.slice.call(document.querySelectorAll(".split-title"));

    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
      revealEls.forEach(function (el) {
        el.classList.add("is-visible");
      });
      splitEls.forEach(function (el) {
        el.classList.add("is-in");
      });
      counters.forEach(animateCounter);
      return;
    }

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });

    if (splitEls.length) {
      var splitObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              splitObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -30px 0px" }
      );

      splitEls.forEach(function (el) {
        splitObserver.observe(el);
      });
    }

    if (counters.length) {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      counters.forEach(function (el) {
        counterObserver.observe(el);
      });
    }
  }

  /* Intro preloader -------------------------------------------------------- */
  var preloader = document.getElementById("preloader");
  var readyFired = false;

  function markReady() {
    if (readyFired) return;
    readyFired = true;
    body.classList.add("is-ready");
    initScrollAnimations();
  }

  var introSeen = false;
  try {
    introSeen = sessionStorage.getItem("pr-intro-seen") === "1";
  } catch (error) {
    introSeen = false;
  }

  var showIntro =
    !!(preloader && !prefersReducedMotion && !introSeen && finePointer && window.innerWidth >= 900);

  if (showIntro) {
    docEl.classList.add("is-loading");

    var countEl = document.getElementById("preloader-count");
    var barEl = document.getElementById("preloader-bar");
    var duration = 560;
    var startTime = null;
    var introFinished = false;

    var finishIntro = function () {
      if (introFinished) return;
      introFinished = true;
      clearTimeout(watchdog);
      try {
        sessionStorage.setItem("pr-intro-seen", "1");
      } catch (error) {
        /* storage unavailable — ignore */
      }
      if (countEl) countEl.textContent = "100";
      if (barEl) barEl.style.transform = "scaleX(1)";
      docEl.classList.remove("is-loading");
      preloader.classList.add("is-done");
      markReady();
      setTimeout(function () {
        preloader.setAttribute("hidden", "");
      }, 900);
    };

    var watchdog = setTimeout(finishIntro, 1800);

    var tickIntro = function (now) {
      if (startTime === null) startTime = now;
      var progress = Math.min((now - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.round(eased * 100);
      if (countEl) countEl.textContent = (value < 10 ? "0" : "") + value;
      if (barEl) barEl.style.transform = "scaleX(" + eased.toFixed(3) + ")";
      if (progress < 1) {
        requestAnimationFrame(tickIntro);
      } else {
        setTimeout(finishIntro, 100);
      }
    };

    requestAnimationFrame(tickIntro);
  } else {
    if (preloader) preloader.setAttribute("hidden", "");
    requestAnimationFrame(function () {
      requestAnimationFrame(markReady);
    });
  }

  /* Tabs ------------------------------------------------------------------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('[role="tabpanel"]'));

  var activateTab = function (tab) {
    var name = tab.getAttribute("data-tab");

    tabs.forEach(function (t) {
      var selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      t.setAttribute("tabindex", selected ? "0" : "-1");
    });

    panels.forEach(function (panel) {
      panel.hidden = panel.getAttribute("data-panel") !== name;
    });
  };

  if (tabs.length) {
    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activateTab(tab);
      });

      tab.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
        if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
        if (event.key === "Home") next = tabs[0];
        if (event.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          event.preventDefault();
          activateTab(next);
          next.focus();
        }
      });
    });
  }

  /* Artwork lightbox ------------------------------------------------------- */
  var galleryCards = Array.prototype.slice.call(document.querySelectorAll(".gallery-card"));
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxClose = document.getElementById("lightbox-close");
  var lightboxPrev = document.getElementById("lightbox-prev");
  var lightboxNext = document.getElementById("lightbox-next");

  if (lightbox && lightboxImg && galleryCards.length) {
    var currentIndex = 0;
    var lastFocused = null;
    var closeTimer = null;
    var supportsWebp = (function () {
      try {
        var test = document.createElement("canvas");
        return test.toDataURL("image/webp").indexOf("data:image/webp") === 0;
      } catch (error) {
        return false;
      }
    })();

    var getVisibleCards = function () {
      return galleryCards.filter(function (card) {
        return !card.hidden;
      });
    };

    var replayClass = function (el, className) {
      el.classList.remove(className);
      void el.offsetWidth;
      el.classList.add(className);
    };

    var showSlide = function (index) {
      var cards = getVisibleCards();
      if (!cards.length) return;

      currentIndex = (index + cards.length) % cards.length;
      var card = cards[currentIndex];
      var img = card.querySelector("img");
      var title = card.getAttribute("data-title") || "";
      var caption = card.getAttribute("data-caption") || "";
      var tag = card.getAttribute("data-tag") || "";

      var fullJpg = card.getAttribute("data-full") || "";
      var fullWebp = card.getAttribute("data-full-webp") || "";
      lightboxImg.src = (supportsWebp && fullWebp ? fullWebp : fullJpg) || (img && img.currentSrc) || "";
      lightboxImg.alt = (img && img.alt) || title;
      var parts = [];
      if (title) parts.push(title);
      if (tag) parts.push(tag);
      if (caption) parts.push(caption);
      lightboxCaption.textContent =
        parts.join(" · ") + "  (" + (currentIndex + 1) + " / " + cards.length + ")";

      if (!prefersReducedMotion) {
        replayClass(lightboxImg, "is-switching");
        replayClass(lightboxCaption, "is-switching");
      }
    };

    var openLightbox = function (card, trigger) {
      lastFocused = trigger || document.activeElement;
      var cards = getVisibleCards();
      currentIndex = Math.max(0, cards.indexOf(card));
      clearTimeout(closeTimer);
      lightbox.classList.remove("is-closing");
      showSlide(currentIndex);
      lightbox.hidden = false;
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
      lightboxClose.focus();
    };

    var closeLightbox = function () {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
      if (prefersReducedMotion) {
        lightbox.hidden = true;
        lightboxImg.removeAttribute("src");
        if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
        return;
      }
      lightbox.classList.add("is-closing");
      clearTimeout(closeTimer);
      closeTimer = setTimeout(function () {
        lightbox.classList.remove("is-closing");
        lightbox.hidden = true;
        lightboxImg.removeAttribute("src");
        if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
      }, 230);
    };

    galleryCards.forEach(function (card) {
      card.addEventListener("click", function () {
        openLightbox(card, card);
      });
    });

    lightboxClose.addEventListener("click", closeLightbox);
    lightboxPrev.addEventListener("click", function () {
      showSlide(currentIndex - 1);
    });
    lightboxNext.addEventListener("click", function () {
      showSlide(currentIndex + 1);
    });

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", function (event) {
      if (!lightbox.classList.contains("is-open")) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showSlide(currentIndex - 1);
      if (event.key === "ArrowRight") showSlide(currentIndex + 1);
    });
  }

  /* Custom magnetic cursor ------------------------------------------------- */
  if (finePointer && !prefersReducedMotion) {
    var cursorDot = document.createElement("div");
    var cursorRing = document.createElement("div");
    var cursorLabel = document.createElement("span");
    cursorDot.className = "cursor-dot";
    cursorRing.className = "cursor-ring";
    cursorRing.setAttribute("aria-hidden", "true");
    cursorDot.setAttribute("aria-hidden", "true");
    cursorRing.appendChild(cursorLabel);
    body.appendChild(cursorDot);
    body.appendChild(cursorRing);

    var pointerX = window.innerWidth / 2;
    var pointerY = window.innerHeight / 2;
    var ringX = pointerX;
    var ringY = pointerY;
    var cursorStarted = false;
    var cursorRaf = null;

    document.addEventListener(
      "pointermove",
      function (event) {
        if (event.pointerType && event.pointerType !== "mouse") return;
        pointerX = event.clientX;
        pointerY = event.clientY;
        cursorDot.style.transform = "translate3d(" + pointerX + "px," + pointerY + "px,0)";

        if (!cursorStarted) {
          cursorStarted = true;
          ringX = pointerX;
          ringY = pointerY;
          body.classList.add("has-custom-cursor");
          body.classList.remove("cursor-hidden");
        }

        if (!cursorRaf) cursorRaf = requestAnimationFrame(renderCursor);
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", function () {
      body.classList.add("cursor-hidden");
    });

    document.addEventListener("mouseenter", function () {
      if (cursorStarted) body.classList.remove("cursor-hidden");
    });

    document.addEventListener("pointerover", function (event) {
      var target = event.target && event.target.closest
        ? event.target.closest("a, button, summary, .gallery-card")
        : null;

      if (!target) {
        cursorRing.classList.remove("is-hover", "is-view");
        cursorLabel.textContent = "";
        return;
      }

      var isView = target.classList.contains("gallery-card");
      cursorRing.classList.add("is-hover");
      cursorRing.classList.toggle("is-view", isView);
      cursorLabel.textContent = isView ? "view" : "";
    });

    var renderCursor = function () {
      ringX += (pointerX - ringX) * 0.16;
      ringY += (pointerY - ringY) * 0.16;
      cursorRing.style.transform =
        "translate3d(" + ringX.toFixed(2) + "px," + ringY.toFixed(2) + "px,0)";

      if (Math.abs(pointerX - ringX) > 0.1 || Math.abs(pointerY - ringY) > 0.1) {
        cursorRaf = requestAnimationFrame(renderCursor);
      } else {
        ringX = pointerX;
        ringY = pointerY;
        cursorRing.style.transform =
          "translate3d(" + ringX + "px," + ringY + "px,0)";
        cursorRaf = null;
      }
    };

    /* Magnetic buttons */
    var magneticEls = Array.prototype.slice.call(document.querySelectorAll(".btn"));
    magneticEls.forEach(function (el) {
      var rect = null;

      el.addEventListener("pointerenter", function () {
        rect = el.getBoundingClientRect();
        el.style.transition = "transform 0.12s ease-out";
      });

      el.addEventListener("pointermove", function (event) {
        if (!rect) rect = el.getBoundingClientRect();
        var x = event.clientX - rect.left - rect.width / 2;
        var y = event.clientY - rect.top - rect.height / 2;
        el.style.transform =
          "translate(" + (x * 0.16).toFixed(2) + "px," + (y * 0.2).toFixed(2) + "px)";
      });

      el.addEventListener("pointerleave", function () {
        rect = null;
        el.style.transition = "";
        el.style.transform = "";
      });
    });

    /* Subtle 3D tilt on cards */
    var tiltEls = Array.prototype.slice.call(document.querySelectorAll("[data-tilt]"));
    tiltEls.forEach(function (el) {
      var rect = null;

      el.addEventListener("pointerenter", function () {
        rect = el.getBoundingClientRect();
        el.style.transition =
          "transform 0.12s ease-out, box-shadow 0.35s ease, background-color 0.3s ease, border-color 0.3s ease";
      });

      el.addEventListener("pointermove", function (event) {
        if (!rect) rect = el.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width - 0.5;
        var py = (event.clientY - rect.top) / rect.height - 0.5;
        el.style.transform =
          "perspective(900px) translateY(-6px) rotateX(" +
          (-py * 6).toFixed(2) +
          "deg) rotateY(" +
          (px * 6).toFixed(2) +
          "deg)";
      });

      el.addEventListener("pointerleave", function () {
        rect = null;
        el.style.transition = "";
        el.style.transform = "";
      });
    });

    /* Hero glow and portrait drift follow pointer (throttled to one frame) */
    if (heroEl) {
      var heroStage = heroEl.querySelector(".hero-stage");
      var heroPointerRaf = 0;
      var heroPointerX = 0;
      var heroPointerY = 0;

      var applyHeroPointer = function () {
        heroPointerRaf = 0;
        var rect = heroEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var nx = (heroPointerX - rect.left) / rect.width - 0.5;
        var ny = (heroPointerY - rect.top) / rect.height - 0.5;
        heroEl.style.setProperty("--gx", (nx * 36).toFixed(1) + "px");
        heroEl.style.setProperty("--gy", (ny * 26).toFixed(1) + "px");
        if (heroStage) {
          heroStage.style.setProperty("--drift-x", (nx * 16).toFixed(1) + "px");
          heroStage.style.setProperty("--drift-y", (ny * 12).toFixed(1) + "px");
        }
      };

      heroEl.addEventListener(
        "pointermove",
        function (event) {
          if (event.pointerType && event.pointerType !== "mouse") return;
          heroPointerX = event.clientX;
          heroPointerY = event.clientY;
          if (!heroPointerRaf) heroPointerRaf = requestAnimationFrame(applyHeroPointer);
        },
        { passive: true }
      );

      heroEl.addEventListener("pointerleave", function () {
        if (heroPointerRaf) {
          cancelAnimationFrame(heroPointerRaf);
          heroPointerRaf = 0;
        }
        heroEl.style.setProperty("--gx", "0px");
        heroEl.style.setProperty("--gy", "0px");
        if (heroStage) {
          heroStage.style.setProperty("--drift-x", "0px");
          heroStage.style.setProperty("--drift-y", "0px");
        }
      });
    }
  }

  /* Footer year ------------------------------------------------------------ */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
