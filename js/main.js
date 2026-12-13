/* Shared behaviour for the NusaDB site: theme toggle, menus, copy buttons,
   tabs, the on-page contents list, chart tooltips, and the two moving
   figures on the home page. No framework and no build step. Every page reads fine
   without this file; it only adds the controls that need a script. */

(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var IO = "IntersectionObserver" in window;
  var motion = !reduceMotion && IO;
  // Work that needs layout waits until the first frame is on screen.
  function afterPaint(fn) { requestAnimationFrame(function () { setTimeout(fn, 0); }); }
  // Calls fn once for each element the first time it comes on screen.
  function onSight(els, fn, opts) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { io.unobserve(en.target); fn(en.target); }
      });
    }, opts || { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---- colour scheme -------------------------------------------------- */

  var KEY = "nusadb-theme";
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
  } catch (e) { /* storage blocked: follow the media query */ }

  function currentTheme() {
    var set = root.getAttribute("data-theme");
    if (set) return set;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  var themeBtn = document.getElementById("themeBtn");
  if (themeBtn) {
    var paint = function () {
      var dark = currentTheme() === "dark";
      themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      themeBtn.innerHTML = dark
        ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></svg>'
        : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z"/></svg>';
    };
    paint();
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(KEY, next); } catch (e) { /* ignore */ }
      if (!reduceMotion) {
        // Colours cross-fade for a moment; the new icon fades in.
        root.classList.add("theme-x");
        setTimeout(function () { root.classList.remove("theme-x"); }, 320);
      }
      paint();
      if (!reduceMotion) themeBtn.classList.add("swap");
    });
    themeBtn.addEventListener("animationend", function () { themeBtn.classList.remove("swap"); });
  }

  /* ---- masthead + sidebar toggles ------------------------------------ */

  var burger = document.getElementById("burger");
  var mastNav = document.getElementById("mastNav");
  if (burger && mastNav) {
    burger.addEventListener("click", function () {
      var open = mastNav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mastNav.addEventListener("click", function (ev) {
      if (ev.target.tagName === "A") {
        mastNav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  // The header is borderless at the top of the page and gains a rule once
  // the page scrolls under it. Without script the rule is always there.
  // A 5 px marker at the top of the page tells when it has scrolled away.
  var mast = document.querySelector(".masthead");
  if (mast && IO) {
    var top = document.createElement("div");
    top.setAttribute("aria-hidden", "true");
    top.style.cssText = "position:absolute;top:0;left:0;width:1px;height:5px;pointer-events:none";
    document.body.appendChild(top);
    new IntersectionObserver(function (en) {
      mast.classList.toggle("scrolled", !en[0].isIntersecting);
    }).observe(top);
  }

  var sideBtn = document.querySelector(".sidebar-toggle");
  var side = document.querySelector(".sidebar");
  if (sideBtn && side) {
    sideBtn.addEventListener("click", function () {
      var open = side.classList.toggle("open");
      sideBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---- copy buttons --------------------------------------------------- */

  document.querySelectorAll(".code").forEach(function (block) {
    var btn = block.querySelector(".copy");
    var pre = block.querySelector("pre");
    if (!btn || !pre) return;
    btn.addEventListener("click", function () {
      // Prompt markers (.p) are dropped so the clipboard holds what a shell accepts.
      var clone = pre.cloneNode(true);
      clone.querySelectorAll(".p").forEach(function (n) { n.remove(); });
      var text = clone.textContent.replace(/\s+$/, "");
      var done = function () {
        var label = btn.querySelector("em");
        btn.dataset.done = "1";
        if (label) label.textContent = "Copied";
        setTimeout(function () {
          btn.dataset.done = "";
          if (label) label.textContent = "Copy";
        }, 1600);
      };
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) { /* give up quietly */ }
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
    });
  });

  /* ---- tabs (session examples, drivers) ------------------------------- */

  /* Without script every panel is visible, one under the other. With it,
     one panel shows at a time and the arrow keys move between tabs. */
  document.querySelectorAll("[data-tabs]").forEach(function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t, false); });
      t.addEventListener("keydown", function (ev) {
        var k = ev.key, j = -1;
        if (k === "ArrowRight" || k === "ArrowDown") j = (i + 1) % tabs.length;
        else if (k === "ArrowLeft" || k === "ArrowUp") j = (i - 1 + tabs.length) % tabs.length;
        else if (k === "Home") j = 0;
        else if (k === "End") j = tabs.length - 1;
        if (j >= 0) { ev.preventDefault(); select(tabs[j], true); }
      });
    });
    var first = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
    select(first, false);
  });

  /* ---- heading anchors + table of contents ---------------------------- */

  var prose = document.querySelector(".prose");
  var tocBox = document.getElementById("toc");
  if (prose) {
    var heads = prose.querySelectorAll("h2[id], h3[id]");
    heads.forEach(function (h) {
      var a = document.createElement("a");
      a.className = "anchor";
      a.href = "#" + h.id;
      a.setAttribute("aria-label", "Link to this section");
      a.textContent = "#";
      h.appendChild(a);
    });
    if (tocBox && heads.length > 2) {
      var ul = document.createElement("ul");
      heads.forEach(function (h) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = "#" + h.id;
        a.textContent = (h.textContent || "").replace(/#$/, "").trim();
        if (h.tagName === "H3") a.className = "lv3";
        li.appendChild(a);
        ul.appendChild(li);
      });
      tocBox.appendChild(ul);
      var links = tocBox.querySelectorAll("a");
      // The current section is the last heading above a line 100 px down.
      // Observers fire when a heading crosses it or a block crosses the
      // window's edge; one marker slides to the current entry.
      var cur = -1, mark = null;
      if (!tocBox.classList.contains("toc-inline")) {
        mark = document.createElement("i");
        mark.className = "toc-mark";
        mark.setAttribute("aria-hidden", "true");
        ul.appendChild(mark);
        tocBox.classList.add("has-mark");
      }
      var spy = function () {
        var best = 0;
        for (var i = 0; i < heads.length; i++) {
          if (heads[i].getBoundingClientRect().top <= 100) best = i; else break;
        }
        if (best === cur) return;
        cur = best;
        links.forEach(function (l, i) { l.classList.toggle("on", i === best); });
        if (mark) {
          var l = links[best];
          mark.style.height = l.offsetHeight + "px";
          mark.style.transform = "translateY(" + l.offsetTop + "px)";
          mark.style.opacity = "1";
        }
      };
      if (IO) {
        var o1 = new IntersectionObserver(spy, { rootMargin: "-100px 0px 0px 0px" });
        var o2 = new IntersectionObserver(spy);
        heads.forEach(function (h) { o1.observe(h); });
        [].forEach.call(prose.children, function (el) { o2.observe(el); });
      } else {
        spy();
      }
    }
  }

  /* ---- chart tooltips --------------------------------------------------- */

  document.querySelectorAll(".chart").forEach(function (chart) {
    var tip = document.createElement("div");
    tip.className = "chart-tip";
    tip.hidden = true;
    chart.style.position = "relative";
    chart.appendChild(tip);
    function show(bar) {
      var cr = chart.getBoundingClientRect(), br = bar.getBoundingClientRect();
      tip.textContent = bar.getAttribute("data-tip");
      tip.style.left = (br.left - cr.left + Math.min(br.width, cr.width - 40) / 2) + "px";
      tip.style.top = (br.top - cr.top) + "px";
      tip.hidden = false;
    }
    chart.querySelectorAll(".bar").forEach(function (bar) {
      bar.addEventListener("mouseenter", function () { show(bar); });
      bar.addEventListener("focus", function () { show(bar); });
      bar.addEventListener("mouseleave", function () { tip.hidden = true; });
      bar.addEventListener("blur", function () { tip.hidden = true; });
    });
  });

  /* ---- Fig. 1: the write path ------------------------------------------ */

  /* Steps: 0 empty log; 1-2 inserts dirty p2 and p6; 3 commit + fsync;
     4 update dirties p9; 5 commit + fsync; 6 checkpoint writes the changed
     pages to a new segment and the image now covers lsn 1205; 7 the log is
     truncated. The markup holds the drawing at step 5, which is what a reader
     without script, or with reduced motion and no interaction, sees. */
  var fig = document.getElementById("logfig");
  if (fig) {
    var frames = fig.querySelectorAll(".lf-frame");
    var pages = fig.querySelectorAll(".lf-page[data-dirty]");
    var sync1 = document.getElementById("lfSync1");
    var sync2 = document.getElementById("lfSync2");
    var seg = document.getElementById("lfSeg");
    var segBox = document.getElementById("lfSegBox");
    var segTxt = document.getElementById("lfSegTxt");
    var arrow = document.getElementById("lfCkptArrow");
    var covers = document.getElementById("lfCovers");
    var state = document.getElementById("lfState");
    var playBtn = document.getElementById("lfPlay");
    var stepBtn = document.getElementById("lfStep");
    var LABELS = [
      "btree.wal is empty; the image covers lsn 1200",
      "txn 7 inserts a row: record appended, page p2 changed",
      "txn 7 inserts another row: page p6 changed",
      "txn 7 commits: <b>fsync</b>, COMMIT returns",
      "txn 8 updates a row: page p9 changed",
      "txn 8 commits: <b>fsync</b>, COMMIT returns",
      "CHECKPOINT: p2, p6, p9 go to a new segment; image covers lsn 1205",
      "image published, btree.wal truncated to 0 bytes"
    ];
    var step = 5;
    var timer = null;

    function render(n) {
      step = n;
      frames.forEach(function (f, i) {
        var s = +f.getAttribute("data-step");
        // On truncation the records leave oldest first.
        f.style.transitionDelay = n === 7 ? i * 70 + "ms" : "";
        f.classList.toggle("off", !(s <= n && n < 7));
      });
      pages.forEach(function (p) {
        var touched = +p.getAttribute("data-dirty") <= n;
        var cls = n === 6 ? "d-box-brand" : (touched && n < 6 ? "d-dirty" : "d-clean");
        if (!touched) cls = "d-clean";
        p.setAttribute("class", "lf-page " + cls);
      });
      sync1.classList.toggle("on", n >= 3 && n < 7);
      sync2.classList.toggle("on", n >= 5 && n < 7);
      var written = n >= 6;
      segBox.setAttribute("stroke-dasharray", written ? "0" : "4 3");
      segTxt.textContent = written ? "…1205….seg" : "next .seg";
      seg.style.opacity = (n >= 5) ? "1" : "0.35";
      arrow.style.opacity = (n === 6) ? "1" : (n >= 5 && n < 6 ? "0.5" : "0");
      covers.textContent = written ? "covers lsn 1205" : "covers lsn 1200";
      state.innerHTML = LABELS[n];
    }

    // How long each step stays: commits and the checkpoint hold longer.
    var HOLD = [1300, 1000, 1000, 1500, 1000, 1500, 2200, 1700];
    function tick() { render((step + 1) % LABELS.length); }
    function loop() { timer = setTimeout(function () { tick(); loop(); }, HOLD[step]); }
    function play() {
      if (timer) return;
      // While it plays by itself the caption is not read out at every step.
      state.setAttribute("aria-live", "off");
      loop();
      playBtn.textContent = "Pause";
    }
    function halt() { clearTimeout(timer); timer = null; }
    function pause() {
      halt();
      playBtn.textContent = "Play";
    }
    playBtn.addEventListener("click", function () { if (timer) pause(); else play(); });
    stepBtn.addEventListener("click", function () { pause(); state.setAttribute("aria-live", "polite"); tick(); });

    if (!motion) {
      pause();
      render(5);
    } else {
      // Empty log off screen; plays while on screen unless paused by hand.
      render(0);
      playBtn.textContent = "Play";
      var wants = true;
      playBtn.addEventListener("click", function () { wants = !!timer; });
      stepBtn.addEventListener("click", function () { wants = false; });
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { if (wants) play(); } else if (timer) { halt(); playBtn.textContent = "Play"; }
        });
      }, { threshold: 0.35 }).observe(fig);
    }
  }

  /* ---- hero: Fig. 0 draws itself, then one statement walks it ---------- */

  /* Outlines draw (stroke-dashoffset) row by row, then the connectors, then
     the labels fade in. A marker then follows one INSERT from the wire frame
     to the page and on to the log, filling each cell it reaches for a moment,
     and leaves. Nothing loops. Outlines are drawn on temporary copies with no
     fill; the real shapes and labels only change opacity, so the drawing a
     screen reader or a still page gets is the finished one. */
  var hero = document.querySelector(".hero-fig");
  if (hero && !reduceMotion && "animate" in Element.prototype) (function () {
    var NS = "http://www.w3.org/2000/svg", EASE = "cubic-bezier(.2,.7,.2,1)";
    var running = [], extras = [], timers = [];
    function svgNow() {
      return [].filter.call(hero.querySelectorAll(".fig-scroll svg"), function (v) { return v.getBoundingClientRect().width > 0; })[0];
    }
    function anim(el, frames, ms, delay, ease) {
      var a = el.animate(frames, { duration: ms, delay: delay || 0, easing: ease || EASE, fill: "backwards" });
      running.push(a);
      return a;
    }
    function make(tag, attrs, parent) {
      var el = document.createElementNS(NS, tag);
      for (var k in attrs) el.setAttribute(k, attrs[k]);
      parent.appendChild(el);
      extras.push(el);
      return el;
    }
    function length(el) {
      if (el.getTotalLength) return el.getTotalLength();
      var b = el.getBBox();
      return 2 * (b.width + b.height);
    }
    function stop() {
      running.forEach(function (a) { a.cancel(); });
      timers.forEach(clearTimeout);
      extras.forEach(function (el) { el.remove(); });
      running = []; extras = []; timers = [];
    }
    function stopBox(svg, key) {
      var els = svg.querySelectorAll('[data-stop="' + key + '"]'), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      [].forEach.call(els, function (el) {
        var b = el.getBBox();
        x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
      });
      return els.length ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
    }
    function draw(svg) {
      var over = make("g", { "aria-hidden": "true" }, svg);
      var rowStart = function (r) { return r === 9 ? 760 : r === 10 ? 1540 : r * 120; };
      svg.querySelectorAll("[data-r]").forEach(function (g) {
        var r = +g.getAttribute("data-r"), t0 = rowStart(r);
        g.querySelectorAll("rect, line, path").forEach(function (el) {
          var dashed = el.hasAttribute("stroke-dasharray") || el.classList.contains("d-dash");
          if (!dashed) {
            var c = el.cloneNode(false), len = length(el) + 2;
            c.removeAttribute("marker-end"); c.removeAttribute("data-stop");
            c.setAttribute("style", "fill:none;stroke-dasharray:" + len + " " + len);
            over.appendChild(c);
            anim(c, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], r === 10 ? 300 : 480, t0);
          }
          anim(el, [{ opacity: 0 }, { opacity: 1 }], 340, t0 + (dashed ? 80 : 300));
        });
        g.querySelectorAll("text").forEach(function (el) {
          anim(el, [{ opacity: 0 }, { opacity: 1 }], 380, r === 10 ? 1640 : 1160 + 70 * Math.min(r, 6));
        });
      });
      // the copies go once the real outlines are fully back
      timers.push(setTimeout(function () { over.remove(); }, 2100));
      return 2200;
    }
    function walk(svg, t) {
      var layer = make("g", { "aria-hidden": "true" }, svg);
      var keys = svg.getAttribute("data-route").split(" ");
      var dot = make("circle", { r: 4, "class": "hd-dot" }, layer);
      var frames = [], at = 0, prev = null, SEG = 60, DWELL = 50;
      function key(x, y, o) { frames.push({ transform: "translate(" + x + "px," + y + "px)", opacity: o, at: at }); }
      keys.forEach(function (k) {
        if (k === "|") { key(prev.x, prev.y, 0); prev = null; return; }
        var p, b = null;
        if (k.indexOf(",") > 0) { p = k.split(","); p = { x: +p[0], y: +p[1] }; }
        else { b = stopBox(svg, k); if (!b) return; p = { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }
        if (prev) at += SEG + Math.min(130, Math.hypot(p.x - prev.x, p.y - prev.y) * 0.35);
        else { if (frames.length) at += 120; key(p.x, p.y, 0); at += 120; }
        key(p.x, p.y, 1);
        if (b) {
          var hit = make("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 4, "class": "hd-hit" }, layer);
          layer.insertBefore(hit, dot);
          anim(hit, [{ opacity: 0 }, { opacity: 0.26, offset: 0.25 }, { opacity: 0 }], 520, t + at);
          at += DWELL; key(p.x, p.y, 1);
        }
        prev = p;
      });
      at += 220; key(prev.x, prev.y, 0);
      var a = anim(dot, frames.map(function (f) {
        return { transform: f.transform, opacity: f.opacity, offset: f.at / at, easing: EASE };
      }), at, t, "linear");
      a.onfinish = function () { stop(); };
    }
    function play() {
      stop();
      var svg = svgNow();
      if (!svg) return;
      walk(svg, draw(svg));
      hero.classList.add("hd-on");
    }
    var btn = document.getElementById("hdReplay");
    if (btn) btn.addEventListener("click", play);
    // Measuring the drawing forces layout, so it waits for the first frame;
    // CSS keeps the drawing blank until then. Start on sight. If the page
    // came so late that the finished drawing is already showing, leave it;
    // Replay still works.
    afterPaint(function () {
      if (!IO || (performance.now() > 1800 && hero.getBoundingClientRect().top < innerHeight)) { hero.classList.add("hd-on"); return; }
      var svg = svgNow();
      if (svg) { draw(svg); running.forEach(function (a) { a.pause(); }); }
      hero.classList.add("hd-on");
      onSight([hero], function () { play(); }, { threshold: 0.3 });
    });
  })();

  /* ---- home: blocks below the fold fade up once ------------------------ */

  if (motion && document.querySelector(".hero")) afterPaint(function () {
    var units = [].filter.call(document.querySelectorAll(".sec > .wrap > *"), function (el) {
      return el.getBoundingClientRect().top > innerHeight * 0.92;
    });
    units.forEach(function (el) { el.classList.add("rv-u"); });
    onSight(units, function (el) { el.classList.add("in"); });
  });

  /* ---- year stamp ------------------------------------------------------ */

  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
