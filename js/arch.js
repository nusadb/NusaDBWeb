/* The Architecture drawing on the home page, and Fig. 1 of
   docs/internals.html (slabs only, no text column). The slabs are the boxes
   of the layer list, drawn in CSS inside their own rows, so each one stays
   beside its text at every width. This script lays an overlay over columns 1 to 4 from
   the measured slabs and runs the two paths on it: a query goes down from the
   client through the protocol, the SQL engine and the StorageEngine trait to
   transactions and storage, and its rows come back up; a COMMIT goes down the
   right to the log, the log is fsynced (the lamp on the log slab), and only
   then does ok go back up to the client. The query never touches the log.
   The overlay is laid out again whenever the list changes size. Off screen it
   stops; with reduced motion it shows the paths without packets. Click or
   Space pauses. Without this file the CSS lines stay. */
(function () {
  "use strict";
  if (!window.requestAnimationFrame || !("IntersectionObserver" in window)) return;
  // the home stack (#layers) and the one in the Layers figure on docs/internals.html
  document.querySelectorAll(".arch-wrap").forEach(start);

  function start(wrap) {
    const NS = "http://www.w3.org/2000/svg";
    const fig = wrap.querySelector("[data-arch]");
    const rows = [...wrap.querySelectorAll(".arch-row")];
    if (!fig || rows.length !== 8) return;
    // rows: 0 L1 client, 1 L2 protocol, 2 L3 SQL, 3 trait, 4 L4 transactions, 5 L5 storage, 6 L6 log, 7 L7 files
    const LOG = 6;
    // the layers each route stops at, in order
    const LAYERS = { q: [0, 1, 2, 3, 4, 5], d: [0, 1, 2, 3, 4, LOG], u: [LOG, 0] };
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const el = (name, attrs, parent) => {
      const e = document.createElementNS(NS, name);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(e);
      return e;
    };

    // ------------------------------------------------------------ the overlay
    // two layers: lines, pins and pads under the line labels, the packet over them
    const svg = el("svg", { "aria-hidden": "true", focusable: "false" });
    const over = el("svg", { class: "ax-over", "aria-hidden": "true", focusable: "false" });
    fig.appendChild(svg);
    fig.appendChild(over);
    const pins = el("g", { class: "ax-pin" }, svg);
    fig.tabIndex = 0;
    fig.setAttribute("role", "group");
    fig.setAttribute("aria-roledescription", "animated figure");
    fig.setAttribute("aria-label", "Architecture figure: a query and a COMMIT travelling through the layers. Press Space to pause or play.");
    const mkRoute = (cls) => {
      const g = el("g", { class: cls }, svg);
      return {
        g,
        lane: el("path", { class: "ax-lane" }, g),
        arw: el("path", { class: "ax-arw" }, g),
        pads: el("g", {}, g),
        flow: el("path", { class: "ax-flow", opacity: "0" }, g),
        pts: [], stops: [], padEls: [],
      };
    };
    const R = { q: mkRoute("ax-q"), d: mkRoute("ax-c"), u: mkRoute("ax-c") };
    // the packet: a record strip as on the Write path drawing, a dark header
    // cell and a light body cell with a top face, lying across the line
    // The header cell sits on the line; the body reaches in over the slabs (to
    // the right on the query line, to the left on the commit lines), so the
    // packet stays inside the drawing's column.
    const tok = el("g", { class: "ax-tok", opacity: "0" }, over);
    const tokTop = el("path", { class: "t" }, tok);
    const tokHdr = el("path", { class: "h" }, tok);
    const tokBody = el("path", { class: "b" }, tok);
    const tokText = el("text", { class: "tb", y: "3.3", "text-anchor": "middle" }, tok);
    const WORD = { 1: "query", 2: "COMMIT", 3: "rows", 4: "ok" };
    const HW = 12, BW = 40, TH = 7, TD = 5.5, TS = 4.7; // header, body, half height, top depth, top skew
    const shapeTok = (k) => {
      const dir = k === 1 || k === 3 ? 1 : -1;
      const x0 = -HW / 2, x1 = HW / 2, xb = x1 + BW;
      const box = (a, b) => `M${a} ${-TH} H${b} V${TH} H${a} Z`;
      const L = dir > 0 ? x0 : -xb, Rr = dir > 0 ? xb : x1;
      tokTop.setAttribute("d", `M${L} ${-TH} l${TS} ${-TD} H${Rr + TS} l${-TS} ${TD} Z`);
      tokHdr.setAttribute("d", box(x0, x1));
      tokBody.setAttribute("d", dir > 0 ? box(x1, xb) : box(-xb, x0));
      tokText.setAttribute("x", String(dir > 0 ? x1 + BW / 2 : -(x1 + BW / 2)));
    };

    // ------------------------------------------------------------ polyline helpers
    const lengths = (pts) => {
      const acc = [0];
      for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return acc;
    };
    const pointAt = (rt, a) => {
      const { pts, acc } = rt;
      a = Math.max(0, Math.min(acc[acc.length - 1], a));
      for (let i = 1; i < pts.length; i++) {
        if (a <= acc[i] || i === pts.length - 1) {
          const seg = acc[i] - acc[i - 1] || 1;
          const f = (a - acc[i - 1]) / seg;
          return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
        }
      }
      return pts[pts.length - 1];
    };
    // the part of a route between arc a and arc b, in the direction a to b
    const slice = (rt, a, b) => {
      const out = [pointAt(rt, a)];
      const lo = Math.min(a, b), hi = Math.max(a, b);
      const inner = [];
      for (let i = 1; i < rt.pts.length - 1; i++) if (rt.acc[i] > lo && rt.acc[i] < hi) inner.push(rt.pts[i]);
      if (b < a) inner.reverse();
      out.push(...inner, pointAt(rt, b));
      return "M" + out.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
    };
    const snap = (v) => Math.round(v * 2) / 2;
    const fmt = (pts) => "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");

    // ------------------------------------------------------------ layout from the measured slabs
    let ready = false;
    function layout() {
      if (getComputedStyle(fig).display === "none") {
        ready = false;
        return;
      }
      const W = wrap.getBoundingClientRect();
      const cs = getComputedStyle(wrap);
      const sy = parseFloat(cs.getPropertyValue("--sy")) || 14;
      const sx = parseFloat(cs.getPropertyValue("--sx")) || 12;
      const B = rows.map((r) => {
        const b = r.querySelector(".arch-box").getBoundingClientRect();
        return { l: b.left - W.left, r: b.right - W.left, t: b.top - W.top, b: b.bottom - W.top, m: (b.top + b.bottom) / 2 - W.top };
      });
      const K = rows[0].querySelector(".arch-k").getBoundingClientRect();
      const kl = K.left - W.left, kr = K.right - W.left;
      const H = W.height;
      fig.style.width = kr + "px";
      fig.style.height = H + "px";
      for (const s of [svg, over]) {
        s.setAttribute("width", kr);
        s.setAttribute("height", H);
        s.setAttribute("viewBox", `0 0 ${kr} ${H}`);
      }
      const lq = kl + 10, ld = kr - 30, lu = kr - 14;

      // query: on the left, into the end faces of L1..L5 (the trait included)
      const qL = LAYERS.q;
      const qy = (i) => B[i].m - sy; // the middle of a slab's left end
      const qx = (i) => B[i].l - sx;
      build(R.q, [[qx(0), qy(0)], [lq, qy(0)], [lq, qy(5)], [qx(5), qy(5)]], qL, (i) => [qx(i), qy(i)], lq);
      // COMMIT: down the inner right line through L2, L3, the trait and L4, past L5, into L6
      const dL = LAYERS.d;
      build(R.d, [[B[0].r, B[0].m + 6], [ld, B[0].m + 6], [ld, B[LOG].m - 6], [B[LOG].r, B[LOG].m - 6]], dL, (i) => [B[i].r, B[i].m], ld);
      // ok: up the outer right line from L6 to L1
      build(R.u, [[B[LOG].r, B[LOG].m + 8], [lu, B[LOG].m + 8], [lu, B[0].m - 8], [B[0].r, B[0].m - 8]], LAYERS.u, null, lu);
      // pins between neighbouring slabs, near both ends: from under a slab down
      // to the middle of the top face of the slab below it
      pins.textContent = "";
      for (let i = 0; i < rows.length - 1; i++) {
        const y1 = B[i].b, y2 = B[i + 1].t - sy / 2;
        if (y2 - y1 < 4) continue;
        for (const x of [B[i].l + 20 - sx / 2, B[i].r - 22 - sx / 2]) {
          el("rect", { class: "r", x: snap(x - 1.5), y: snap(y1), width: 3, height: snap(y2 - y1) }, pins);
          el("ellipse", { class: "w", cx: snap(x), cy: snap(y2), rx: 3.4, ry: 1.5 }, pins);
        }
      }
      ready = true;
    }
    // a route: its line, side stubs to the layers it stops at, contact pads and an arrowhead at its end.
    // The packet rides the vertical part only: its first and last stops are the two corners.
    function build(rt, pts, layers, contact, laneX) {
      pts = pts.map((p) => [snap(p[0]), snap(p[1])]);
      rt.pts = pts;
      rt.acc = lengths(pts);
      const last = pts.length - 1;
      const y0 = pts[0][1], first = pts[1][0] - pts[0][0];
      rt.stops = layers.map((layer, n) => {
        if (n === 0) return { layer, a: rt.acc[1], p: pts[0] };
        if (n === layers.length - 1) return { layer, a: rt.acc[last - 1], p: pts[last] };
        const c = contact(layer).map(snap);
        return { layer, a: Math.abs(first) + (c[1] - y0), p: c, lane: [snap(laneX), c[1]] };
      });
      // the line stops at the arrowhead's base, so no stroke end shows past its tip
      const [ex, ey] = pts[last];
      const dir = Math.sign(ex - pts[last - 1][0]) || 1;
      let d = fmt([...pts.slice(0, last), [ex - 6 * dir, ey]]);
      rt.stops.forEach((s) => {
        if (s.lane) d += " " + fmt([s.lane, s.p]);
      });
      rt.lane.setAttribute("d", d);
      rt.arw.setAttribute("d", `M${ex} ${ey} l${-6.5 * dir} -3.6 v7.2 z`);
      rt.pads.textContent = "";
      rt.padEls = rt.stops.map((s, n) => {
        const last = n === rt.stops.length - 1;
        // the end carries the arrowhead instead of a pad
        return el("rect", { class: "ax-pad", x: (s.p[0] - 1.5).toFixed(1), y: (s.p[1] - 4).toFixed(1), width: last ? 0 : 3, height: 8 }, rt.pads);
      });
    }

    // ------------------------------------------------------------ the timeline (seconds)
    // A run is one packet on one route: it waits at each stop it names, hops between them.
    const HOP = 0.55, WAIT = 0.3;
    const SEGS = []; // {rt, k, t0, t1, s0, s1} stop indices; s0 == s1 is a wait
    let t = 0.4;
    const wait = (rt, k, s, d) => { SEGS.push({ rt, k, t0: t, t1: t + d, s0: s, s1: s }); t += d; };
    const hop = (rt, k, s0, s1, d) => { SEGS.push({ rt, k, t0: t, t1: t + d, s0, s1 }); t += d; };
    // query down L1 to L5, rows back up
    const Q0 = t;
    wait("q", 1, 0, 0.35);
    for (let s = 1; s <= 5; s++) { hop("q", 1, s - 1, s, HOP); wait("q", 1, s, s === 5 ? 0.7 : WAIT); }
    hop("q", 3, 5, 0, 1.7);
    wait("q", 3, 0, 0.45);
    const Q1 = t;
    t += 0.75;
    // COMMIT down to the log, fsync, then ok back up
    const C0 = t;
    wait("d", 2, 0, 0.35);
    for (let s = 1; s <= 5; s++) { hop("d", 2, s - 1, s, s === 5 ? 0.85 : HOP); if (s < 5) wait("d", 2, s, WAIT); }
    const FS = t; // at the log
    wait("d", 2, 5, 1.15);
    const C1 = t;
    hop("u", 4, 0, 1, 1.7);
    wait("u", 4, 1, 0.45);
    const U1 = t;
    const LOOP = t + 0.8;
    const ACTIVE = { q: [Q0, Q1], d: [C0, C1], u: [C1, U1] };
    const ease = (f) => (f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2);
    const smooth = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
    const lampAt = (x) => smooth(FS + 0.2, FS + 0.32, x) * (1 - smooth(FS + 1.0, FS + 1.4, x));
    const STILL_AT = 0;

    // ------------------------------------------------------------ drawing one moment
    let lastLit = "";
    let lastLamp = "";
    function draw(clock) {
      const x = ((clock % LOOP) + LOOP) % LOOP;
      const moving = !still.matches || pinned;
      const lit = new Set();
      const padsOn = new Set();
      let seg = null;
      if (moving) for (const s of SEGS) if (x >= s.t0 && x < s.t1) { seg = s; break; }
      // lamp
      const lamp = moving ? lampAt(x) : 0;
      const lv = lamp.toFixed(2);
      if (lv !== lastLamp) { lastLamp = lv; rows[LOG].style.setProperty("--lamp", lv); }
      if (lamp > 0.05) lit.add(LOG);
      if (seg) {
        const rt = R[seg.rt];
        const L = LAYERS[seg.rt];
        if (seg.s0 === seg.s1) {
          lit.add(L[seg.s0]);
          padsOn.add(seg.rt + seg.s0);
        } else if (!ready) {
          // no overlay (phone): light the layer the packet is nearest by stop index
          const at = seg.s0 + (seg.s1 - seg.s0) * ease((x - seg.t0) / (seg.t1 - seg.t0));
          L.forEach((layer, n) => { if (Math.abs(at - n) < 0.2) lit.add(layer); });
        }
        if (ready) {
          const f = seg.s0 === seg.s1 ? 0 : ease((x - seg.t0) / (seg.t1 - seg.t0));
          const a0 = rt.stops[seg.s0].a, a1 = rt.stops[seg.s1].a;
          const a = a0 + (a1 - a0) * f;
          // a packet that passes a stop without waiting still lights it
          if (seg.s0 !== seg.s1) rt.stops.forEach((s, n) => { if (Math.abs(s.a - a) < 9) { lit.add(s.layer); padsOn.add(seg.rt + n); } });
          const p = pointAt(rt, a);
          tok.setAttribute("transform", `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);
          if (tok.getAttribute("data-k") !== String(seg.k)) {
            tok.setAttribute("data-k", seg.k);
            tokText.textContent = WORD[seg.k];
            shapeTok(seg.k);
          }
          tok.setAttribute("opacity", "1");
        }
      } else {
        tok.setAttribute("opacity", "0");
      }
      // flows: a dash flows along the active route, from where its run started to the packet
      for (const key of ["q", "d", "u"]) {
        const rt = R[key];
        if (!ready || !moving) { rt.flow.setAttribute("opacity", "0"); continue; }
        const [w0, w1] = ACTIVE[key];
        let op = 0;
        if (x >= w0 && x < w1) op = 1;
        else if (x >= w1 && x < w1 + 0.4) op = 1 - (x - w1) / 0.4;
        rt.flow.setAttribute("opacity", op.toFixed(2));
        if (op <= 0) continue;
        let from = 0, to = rt.acc[rt.acc.length - 1];
        if (seg && seg.rt === key) {
          // the run's own start: the first stop of the current direction
          const back = seg.s1 < seg.s0 || (seg.s0 === seg.s1 && seg.k === 3);
          from = back ? rt.acc[rt.acc.length - 1] : 0;
          const f = seg.s0 === seg.s1 ? 0 : ease((x - seg.t0) / (seg.t1 - seg.t0));
          const a0 = rt.stops[seg.s0].a, a1 = rt.stops[seg.s1].a;
          to = a0 + (a1 - a0) * f;
        }
        if (Math.abs(to - from) < 0.5) { rt.flow.setAttribute("d", ""); continue; }
        rt.flow.setAttribute("d", slice(rt, from, to));
        rt.flow.style.strokeDashoffset = (-(clock * 22) % 7).toFixed(2);
      }
      // lit slabs and pads
      const litKey = [...lit].sort().join(",") + "|" + [...padsOn].sort().join(",");
      if (litKey !== lastLit) {
        lastLit = litKey;
        rows.forEach((r, n) => r.classList.toggle("lit", lit.has(n)));
        for (const k of ["q", "d", "u"]) R[k].padEls.forEach((p, n) => p.classList.toggle("on", padsOn.has(k + n)));
      }
    }

    // ------------------------------------------------------------ loop and controls
    const pinned = /[#&]ar=([\d.]+)/.exec(location.hash);
    let clock = pinned ? Number(pinned[1]) : STILL_AT;
    let playing = !still.matches && !pinned;
    let frame = 0, last = 0, visible = false;
    function tick(now) {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      if (playing) clock += dt;
      draw(clock);
      frame = visible && playing ? requestAnimationFrame(tick) : 0;
    }
    const run = () => {
      if (!frame && visible && playing) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    const toggle = () => {
      if (still.matches) return;
      playing = !playing;
      run();
    };
    wrap.classList.add("live");
    layout();
    draw(clock);
    if (window.ResizeObserver) new ResizeObserver(() => { layout(); draw(clock); }).observe(wrap);
    else window.addEventListener("resize", () => { layout(); draw(clock); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); draw(clock); });
    // Off screen nothing is drawn, but the clock keeps wall time while the loop plays: back in
    // view, the packets are where they would have been had they kept running.
    let hiddenAt = 0;
    new IntersectionObserver((entries) => {
      const seen = entries[entries.length - 1].isIntersecting;
      if (seen === visible) return;
      visible = seen;
      if (!visible) {
        hiddenAt = performance.now();
        return;
      }
      if (hiddenAt && playing) clock += (performance.now() - hiddenAt) / 1000;
      hiddenAt = 0;
      run();
    }, { rootMargin: "120px 0px" }).observe(wrap);
    fig.addEventListener("click", toggle);
    // on a phone the overlay is hidden; a tap on a slab pauses there
    wrap.addEventListener("click", (event) => {
      if (getComputedStyle(fig).display === "none" && event.target.closest(".arch-k")) toggle();
    });
    fig.addEventListener("keydown", (event) => {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        toggle();
      }
    });
    const onMotion = () => {
      playing = !still.matches && !pinned;
      if (still.matches) clock = STILL_AT;
      draw(clock);
      run();
    };
    if (still.addEventListener) still.addEventListener("change", onMotion);
  }
})();
