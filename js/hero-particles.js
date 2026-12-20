/* Hero particle wordmark — pointer scatter effect (no dependencies) */
(function () {
  "use strict";

  var hero = document.getElementById("home");
  if (!hero) return;

  var stage = hero.querySelector(".hero-stage");
  var title = hero.querySelector(".hero-title");
  var wordEls = title
    ? Array.prototype.slice.call(title.querySelectorAll(".hero-word > span"))
    : [];
  if (!stage || !title || !wordEls.length) return;

  var motionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
  var pointerQuery = window.matchMedia
    ? window.matchMedia("(hover: hover) and (pointer: fine)")
    : null;

  function canRun() {
    return !(motionQuery && motionQuery.matches) && !!(pointerQuery && pointerQuery.matches);
  }

  if (!canRun()) return;

  /* Canvas is padded around the stage so particles can drift freely. */
  var PAD_X = 160;
  var PAD_Y = 120;
  var GRID = 2;
  var MAX_RADIUS = 58;
  var MAX_FORCE = 50;
  var FRICTION = 0.91;
  var HOVER_RETURN = 2.45;
  var MIN_SPEED = 0.15;

  var canvas = null;
  var ctx = null;
  var staticCanvas = null;
  var staticCtx = null;
  var width = 0;
  var height = 0;
  var pixelWidth = 0;
  var pixelHeight = 0;
  var scaleX = 1;
  var scaleY = 1;
  var words = [];
  var colors = [];
  var particles = [];
  var activeParticles = [];
  var active = false;
  var destroyed = false;
  var rafId = 0;
  var lastFrame = 0;
  var resizeTimer = 0;
  var scatterRadius = MAX_RADIUS;
  var scatterForce = MAX_FORCE;
  var hitBox = null;
  var resizeObserver = null;
  var themeObserver = null;

  function readWords() {
    var canvasRect = canvas.getBoundingClientRect();
    return wordEls.map(function (el) {
      var cs = window.getComputedStyle(el);
      var rect = el.getBoundingClientRect();
      var text = el.textContent.trim();
      if (cs.textTransform === "uppercase") text = text.toUpperCase();
      return {
        text: text,
        left: rect.left - canvasRect.left,
        top: rect.top - canvasRect.top,
        width: rect.width,
        height: rect.height,
        font: [cs.fontStyle, cs.fontWeight, cs.fontSize, cs.fontFamily].join(" "),
        fontSize: parseFloat(cs.fontSize) || 64,
        letterSpacing: cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing,
        color: cs.color
      };
    });
  }

  function applyFont(context, word) {
    context.font = word.font;
    if ("letterSpacing" in context) {
      try {
        context.letterSpacing = word.letterSpacing;
      } catch (error) {
        /* Canvas letterSpacing unsupported — ignore */
      }
    }
  }

  function drawWord(context, word) {
    applyFont(context, word);
    context.textAlign = "left";
    context.textBaseline = "alphabetic";

    var metrics = context.measureText("Hg");
    var ascent =
      typeof metrics.fontBoundingBoxAscent === "number"
        ? metrics.fontBoundingBoxAscent
        : word.fontSize * 0.8;
    var descent =
      typeof metrics.fontBoundingBoxDescent === "number"
        ? metrics.fontBoundingBoxDescent
        : word.fontSize * 0.2;
    var baseline = word.top + (word.height - ascent - descent) / 2 + ascent;
    var textWidth = context.measureText(word.text).width;
    var x = word.left + (word.width - textWidth) / 2;

    context.fillText(word.text, x, baseline);
  }

  function smoothstep(edge0, edge1, value) {
    var t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function hash(x, y) {
    var n = Math.imul(x + 1, 374761393) + Math.imul(y + 1, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function paintStatic() {
    if (!staticCtx || !staticCanvas) return;
    staticCtx.setTransform(1, 0, 0, 1, 0, 0);
    staticCtx.clearRect(0, 0, pixelWidth, pixelHeight);
    staticCtx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    staticCtx.imageSmoothingEnabled = true;
    for (var i = 0; i < words.length; i++) {
      staticCtx.fillStyle = colors[i];
      drawWord(staticCtx, words[i]);
    }
  }

  function renderStatic() {
    if (!ctx || !staticCanvas) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pixelWidth, pixelHeight);
    ctx.drawImage(staticCanvas, 0, 0);
  }

  function renderParticles() {
    if (!ctx || !staticCanvas) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pixelWidth, pixelHeight);
    ctx.drawImage(staticCanvas, 0, 0);

    var i;
    var particle;

    for (i = 0; i < activeParticles.length; i++) {
      particle = activeParticles[i];
      ctx.clearRect(particle.tile.x, particle.tile.y, particle.tile.w, particle.tile.h);
    }

    ctx.imageSmoothingEnabled = true;
    for (i = 0; i < activeParticles.length; i++) {
      particle = activeParticles[i];
      var tile = particle.tile;
      var distance = Math.sqrt(particle.dx * particle.dx + particle.dy * particle.dy);
      var scale = 1 - 0.78 * smoothstep(0, 26, distance);
      var drawWidth = tile.w * scale;
      var drawHeight = tile.h * scale;
      var drawX = tile.x + particle.dx * scaleX + (tile.w - drawWidth) / 2;
      var drawY = tile.y + particle.dy * scaleY + (tile.h - drawHeight) / 2;
      ctx.globalAlpha = 1 - 0.22 * smoothstep(0, 50, distance);
      ctx.drawImage(
        staticCanvas,
        tile.x,
        tile.y,
        tile.w,
        tile.h,
        drawX,
        drawY,
        drawWidth,
        drawHeight
      );
    }
    ctx.globalAlpha = 1;
  }

  function buildParticles() {
    particles = [];

    words.forEach(function (word) {
      var left = Math.max(0, Math.floor(word.left - 6));
      var top = Math.max(0, Math.floor(word.top - 6));
      var right = Math.min(Math.ceil(width), Math.ceil(word.left + word.width + 6));
      var bottom = Math.min(Math.ceil(height), Math.ceil(word.top + word.height + 6));
      var sampleWidth = right - left;
      var sampleHeight = bottom - top;
      if (sampleWidth <= 0 || sampleHeight <= 0) return;

      var offscreen = document.createElement("canvas");
      offscreen.width = sampleWidth;
      offscreen.height = sampleHeight;
      var offctx = offscreen.getContext("2d", { willReadFrequently: true });
      if (!offctx) return;

      offctx.translate(-left, -top);
      offctx.fillStyle = "#000";
      drawWord(offctx, word);

      var data = offctx.getImageData(0, 0, sampleWidth, sampleHeight).data;
      for (var y = 0; y < sampleHeight; y += GRID) {
        for (var x = 0; x < sampleWidth; x += GRID) {
          var sampleX = Math.min(sampleWidth - 1, x + Math.floor(GRID / 2));
          var sampleY = Math.min(sampleHeight - 1, y + Math.floor(GRID / 2));
          if (data[(sampleY * sampleWidth + sampleX) * 4 + 3] <= 120) continue;

          var cellX = left + x;
          var cellY = top + y;
          var tileX = Math.round(cellX * scaleX);
          var tileY = Math.round(cellY * scaleY);
          var tileRight = Math.round((cellX + GRID) * scaleX);
          var tileBottom = Math.round((cellY + GRID) * scaleY);

          particles.push({
            x: cellX + GRID / 2,
            y: cellY + GRID / 2,
            dx: 0,
            dy: 0,
            active: false,
            jitter: (hash(cellX, cellY) - 0.5) * 1.5,
            boost: 0.55 + hash(cellX + 31, cellY + 17) * 0.75,
            tile: {
              x: tileX,
              y: tileY,
              w: Math.max(1, tileRight - tileX),
              h: Math.max(1, tileBottom - tileY)
            }
          });
        }
      }
    });
  }

  function computeHitBox() {
    var minX = Infinity;
    var minY = Infinity;
    var maxX = -Infinity;
    var maxY = -Infinity;
    words.forEach(function (word) {
      minX = Math.min(minX, word.left);
      minY = Math.min(minY, word.top);
      maxX = Math.max(maxX, word.left + word.width);
      maxY = Math.max(maxY, word.top + word.height);
    });
    if (!isFinite(minX)) {
      hitBox = null;
      return;
    }
    hitBox = {
      left: minX - scatterRadius,
      top: minY - scatterRadius,
      right: maxX + scatterRadius,
      bottom: maxY + scatterRadius
    };
  }

  function build() {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    pixelWidth = Math.max(1, Math.round(rect.width * dpr));
    pixelHeight = Math.max(1, Math.round(rect.height * dpr));
    width = rect.width;
    height = rect.height;
    scaleX = pixelWidth / width;
    scaleY = pixelHeight / height;

    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!staticCanvas) staticCanvas = document.createElement("canvas");
    staticCanvas.width = pixelWidth;
    staticCanvas.height = pixelHeight;
    staticCtx = staticCanvas.getContext("2d");
    if (!staticCtx) return;

    words = readWords();
    colors = words.map(function (word) {
      return word.color;
    });
    paintStatic();

    var fontSize = words.length ? words[0].fontSize : 96;
    scatterRadius = Math.max(44, Math.min(MAX_RADIUS, fontSize * 0.5));
    scatterForce = MAX_FORCE * (scatterRadius / MAX_RADIUS);

    buildParticles();
    computeHitBox();

    cancelAnimationFrame(rafId);
    rafId = 0;
    activeParticles = [];
    renderStatic();
  }

  function startLoop() {
    if (rafId) return;
    lastFrame = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function scatterAt(px, py) {
    if (!active || destroyed || !particles.length) return;
    var radiusSq = scatterRadius * scatterRadius;
    var changed = false;

    for (var i = 0; i < particles.length; i++) {
      var particle = particles[i];
      var tx = particle.x - px;
      var ty = particle.y - py;
      var distSq = tx * tx + ty * ty;
      if (distSq >= radiusSq) continue;

      if (!particle.active) {
        particle.active = true;
        activeParticles.push(particle);
      }
      var speed = scatterForce * (1 - Math.sqrt(distSq) / scatterRadius) * particle.boost;
      var angle = Math.atan2(ty, tx) + 0.45 + particle.jitter;
      particle.dx = Math.cos(angle) * speed;
      particle.dy = Math.sin(angle) * speed;
      changed = true;
    }

    if (changed) startLoop();
  }

  function tick(now) {
    rafId = 0;
    if (!active || destroyed) return;

    var dt = Math.min(100, Math.max(1, now - lastFrame));
    lastFrame = now;
    var decay = Math.pow(FRICTION, dt / (16.667 * HOVER_RETURN));
    var remaining = 0;

    for (var i = 0; i < activeParticles.length; i++) {
      var particle = activeParticles[i];
      particle.dx *= decay;
      particle.dy *= decay;
      if (Math.abs(particle.dx) + Math.abs(particle.dy) < MIN_SPEED) {
        particle.dx = 0;
        particle.dy = 0;
        particle.active = false;
      } else {
        activeParticles[remaining++] = particle;
      }
    }
    activeParticles.length = remaining;

    if (remaining === 0) {
      renderStatic();
      return;
    }

    renderParticles();
    rafId = requestAnimationFrame(tick);
  }

  function pointerPosition(event) {
    if (!canvas || !hitBox) return null;
    var rect = canvas.getBoundingClientRect();
    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;
    if (x < hitBox.left || x > hitBox.right || y < hitBox.top || y > hitBox.bottom) {
      return null;
    }
    return { x: x, y: y };
  }

  function onPointerMove(event) {
    if (!active || destroyed) return;
    if (event.pointerType && event.pointerType !== "mouse") return;
    var pos = pointerPosition(event);
    if (!pos) return;
    scatterAt(pos.x, pos.y);
  }

  function onPointerDown(event) {
    if (!active || destroyed) return;
    if (event.pointerType && event.pointerType !== "mouse") return;
    var pos = pointerPosition(event);
    if (!pos) return;
    scatterAt(pos.x, pos.y);
  }

  function refreshColors() {
    if (!active || !words.length) return;
    var next = wordEls.map(function (el) {
      return window.getComputedStyle(el).color;
    });
    var changed = false;
    for (var i = 0; i < next.length; i++) {
      if (next[i] !== colors[i]) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    colors = next;
    paintStatic();
    if (activeParticles.length) {
      renderParticles();
    } else {
      renderStatic();
    }
  }

  function onResize() {
    if (!active || destroyed) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (active && !destroyed) build();
    }, 160);
  }

  function teardown() {
    destroyed = true;
    if (!active) return;
    active = false;
    cancelAnimationFrame(rafId);
    rafId = 0;
    clearTimeout(resizeTimer);
    hero.removeEventListener("pointermove", onPointerMove);
    hero.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("resize", onResize);
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (themeObserver) {
      themeObserver.disconnect();
      themeObserver = null;
    }
    stage.classList.remove("has-particle-title");
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    canvas = null;
    ctx = null;
    staticCanvas = null;
    staticCtx = null;
    particles = [];
    activeParticles = [];
    words = [];
    colors = [];
  }

  function showCanvas() {
    if (active || destroyed || !canRun()) return;

    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "hero-particle-canvas";
      canvas.setAttribute("aria-hidden", "true");
      if (!canvas.getContext("2d")) {
        canvas = null;
        return;
      }
      stage.appendChild(canvas);
    }

    build();
    if (!particles.length) return;

    active = true;
    stage.classList.add("has-particle-title");
    hero.addEventListener("pointermove", onPointerMove, { passive: true });
    hero.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("resize", onResize);

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(function () {
        onResize();
      });
      resizeObserver.observe(stage);
    }
    themeObserver = new MutationObserver(refreshColors);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"]
    });
  }

  function activate() {
    if (active || destroyed || !canRun()) return;

    if (document.fonts) {
      var pending = [];
      if (document.fonts.load) {
        wordEls.forEach(function (el) {
          var cs = window.getComputedStyle(el);
          var spec = [cs.fontStyle, cs.fontWeight, cs.fontSize, cs.fontFamily].join(" ");
          try {
            pending.push(document.fonts.load(spec, el.textContent.trim() || "A"));
          } catch (error) {
            /* Ignore font loading errors */
          }
        });
      }
      if (document.fonts.ready) pending.push(document.fonts.ready);
      if (pending.length) {
        Promise.all(pending).then(showCanvas, showCanvas);
        return;
      }
    }

    showCanvas();
  }

  function waitForIntro(callback) {
    var lastWord = wordEls[wordEls.length - 1];

    function whenSettled() {
      var transform = window.getComputedStyle(lastWord).transform;
      var settled =
        !transform || transform === "none" || transform === "matrix(1, 0, 0, 1, 0, 0)";
      if (settled) {
        callback();
        return;
      }

      var done = false;
      var fallback = 0;

      function finish() {
        if (done) return;
        done = true;
        lastWord.removeEventListener("transitionend", onEnd);
        clearTimeout(fallback);
        callback();
      }

      function onEnd(event) {
        if (event.target === lastWord && event.propertyName === "transform") finish();
      }

      lastWord.addEventListener("transitionend", onEnd);
      fallback = setTimeout(finish, 1700);
    }

    if (document.body.classList.contains("is-ready")) {
      requestAnimationFrame(whenSettled);
      return;
    }

    var observer = new MutationObserver(function () {
      if (document.body.classList.contains("is-ready")) {
        observer.disconnect();
        requestAnimationFrame(whenSettled);
      }
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  if (motionQuery && motionQuery.addEventListener) {
    motionQuery.addEventListener("change", function (event) {
      if (event.matches) teardown();
    });
  }
  if (pointerQuery && pointerQuery.addEventListener) {
    pointerQuery.addEventListener("change", function () {
      if (!pointerQuery.matches) teardown();
    });
  }

  waitForIntro(activate);
})();
