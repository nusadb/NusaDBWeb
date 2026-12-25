/* Shared behaviour for the NusaDB site: theme toggle, menus, copy buttons,
   tabs, the on-page contents list and chart tooltips. The write-path figure
   on the home page has its own script, js/write-path.js. No framework and no
   build step. Every page reads fine without this file; it only adds the
   controls that need a script. */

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

  /* ---- hero: the two sessions replay in time order ---------------------- */

  /* Row by row, session 1 then session 2; output lands after the statement
     and the refused COMMIT comes last. Only opacity changes, so a screen
     reader has the whole table; the end state is the static table. */
  var skew = document.querySelector(".skew");
  if (skew && motion) afterPaint(function () {
    var cells = [];
    skew.querySelectorAll(".skew-t td pre").forEach(function (pre) {
      // one block per line, re-opening a span cut by a line break
      var out = [], cur = "", open = "";
      pre.innerHTML.split(/(<span class="[^"]*">|<\/span>|\n)/).forEach(function (t) {
        if (t === "\n") { out.push(cur + (open && "</span>")); cur = open; return; }
        if (t.indexOf("<span") === 0) open = t; else if (t === "</span>") open = "";
        cur += t;
      });
      out.push(cur);
      pre.innerHTML = '<span class="ln">' + out.join('</span><span class="ln">') + "</span>";
      cells.push(pre);
    });
    var timers = [];
    var replay = function () {
      timers.forEach(clearTimeout);
      timers = [];
      skew.classList.remove("rd");
      skew.querySelectorAll(".on, .hit").forEach(function (el) { el.classList.remove("on", "hit"); });
      skew.classList.add("rp");
      var t = 300, at = function (el, c, ms) { timers.push(setTimeout(function () { el.classList.add(c); }, ms)); };
      cells.forEach(function (pre) {
        var typed = true;
        at(pre.closest("tr"), "on", t);
        pre.querySelectorAll(".ln").forEach(function (ln) {
          var now = !!ln.querySelector(".p");
          if (now) t += 90; else if (typed) t += 150;
          typed = now;
          at(ln, "on", t);
        });
        t += 60;
      });
      at(skew.querySelector("td.refused"), "hit", t - 60);
      timers.push(setTimeout(function () { skew.classList.replace("rp", "rd"); }, t + 500));
    };
    // corner of the table; title bar on a phone
    [skew.querySelector(".skew-t thead td"), skew.querySelector(".skew-head")].forEach(function (host, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "rp-btn" + (i ? " m" : "");
      b.textContent = "Replay";
      b.setAttribute("aria-label", "Replay the two sessions");
      b.addEventListener("click", replay);
      host.appendChild(b);
    });
    replay();
  });

  /* ---- home: the chart's bars grow once ------------------------------- */

  // Sections no longer fade in; the write path figure is the one animated
  // drawing on the page.
  if (motion && document.querySelector(".hero")) afterPaint(function () {
    var charts = document.querySelectorAll(".chart");
    charts.forEach(function (c) { c.classList.add("grow"); });
    onSight(charts, function (c) { c.classList.add("in"); }, { threshold: 0.4 });
  });

  /* ---- home: driver tabs ---------------------------------------------- */

  document.querySelectorAll(".drv-tabs").forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll("[role=tab]"));
    function pick(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle("on", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.classList.toggle("on", on);
      });
      if (focus) tab.focus();
      if (tab.scrollIntoView && list.scrollWidth > list.clientWidth) {
        tab.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(t, false); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (i + 1) % tabs.length;
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") n = 0;
        else if (e.key === "End") n = tabs.length - 1;
        if (n === null) return;
        e.preventDefault();
        pick(tabs[n], true);
      });
    });
  });

  /* ---- year stamp ------------------------------------------------------ */

  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
