/* The leaf page drawing on the docs page (How NusaDB works, Pages and the
   B-link tree): one 8,192-byte leaf page as a slab on the page cache plate,
   its header fields and entries as cells on its top with their byte
   offsets, and entry 1 opened into row_id, len, xmin, xmax, undo and the
   tuple bytes. A reader walks the fields in order.
   The drawing is figures/leaf-page.svg (the still frame, also shown as
   an <img> without script). Near the viewport this script inlines it, so
   the site's colour tokens and theme switch apply, and plays the loop.
   Off screen nothing is drawn, but the loop's clock keeps wall time; with
   reduced motion it holds the still frame. Click or Space pauses.
   Generated from the figure sources (model + live layer); edit those, not
   this file. */
(function () {
  "use strict";
  if (!window.fetch || !("IntersectionObserver" in window)) return;
  document.querySelectorAll('[data-anim="leaf-page"]').forEach(setup);

  function setup(fig) {
  var stage = fig.querySelector("[data-src]");
  if (!stage) return;
  function fallback() {
    if (stage.querySelector("svg, img")) return;
    var img = new Image(600, 168);
    img.src = stage.getAttribute("data-src");
    img.alt = fig.getAttribute("data-alt") || "";
    stage.appendChild(img);
  }
  var io = new IntersectionObserver(function (entries) {
    if (!entries.some(function (en) { return en.isIntersecting; })) return;
    io.disconnect();
    fetch(stage.getAttribute("data-src"))
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (text) {
        stage.innerHTML = text;
        var svg = stage.querySelector("svg");
        if (!svg) throw new Error("no svg");
        stage.tabIndex = 0;
        stage.setAttribute("role", "group");
        stage.setAttribute("aria-roledescription", "animated figure");
        stage.setAttribute("aria-label", "Leaf page, little-endian. Press Space to pause or play.");
        start(svg);
      })
      .catch(fallback);
  }, { rootMargin: "800px 0px" });
  io.observe(fig);

  function start(svg) {
const AZIMUTH = 45, ELEVATION = 30, RADIANS = Math.PI / 180, UNIT = Math.sqrt(1.6);
function cameraOf({ scale, azimuth = AZIMUTH, elevation = ELEVATION }) {
    const a = azimuth * RADIANS;
    const e = elevation * RADIANS;
    return { sinA: Math.sin(a), cosA: Math.cos(a), sinE: Math.sin(e), cosE: Math.cos(e), k: scale * UNIT };
}
function iso([x, y, z], projection) {
    const { origin } = projection;
    const { sinA, cosA, sinE, cosE, k } = cameraOf(projection);
    return [origin[0] + (x * sinA - y * cosA) * k, origin[1] + ((x * cosA + y * sinA) * sinE - z * cosE) * k];
}
function axisVector(projection, [dx, dy, dz]) {
    const origin = iso([0, 0, 0], projection);
    const moved = iso([dx, dy, dz], projection);
    return [moved[0] - origin[0], moved[1] - origin[1]];
}
const fine = (value) => Math.round(value * 100) / 100;
function translateAlong(projection, by) {
    const [x, y] = axisVector(projection, by);
    return `translate(${fine(x)} ${fine(y)})`;
}

const GEO = {"P":{"origin":[34.63265928259318,166.4996959031112],"scale":0.7230083055968757,"azimuth":90,"elevation":40},"WIDTH":760,"HEIGHT":260,"CROPS":{"start":[10,26.46,238.13,207.07],"head":[71.9,26.46,238.13,207.07],"entries":[301.6,26.46,238.13,207.07],"cardL":[108.11,26.46,238.13,207.07],"cardM":[328.72,26.46,238.13,207.07],"cardH":[284.15,26.46,238.13,207.07],"cardR":[416.09,26.46,238.13,207.07],"free":[501.87,26.46,238.13,207.07]},"EXTENT":[10,26.46,740,207.07],"TARGET":{"kind":24.3,"rl":90.66,"hk":191.82,"count":272.09999999999997,"e0":359.34,"e1":484.85999999999996,"e2":603.42,"free":706.0999999999999}};
// Leaf page, little-endian: one pure timeline. Every pose the page draws and every word it prints
// comes from stateAt(t) and the tables below. Inlined into the page with "export " stripped.
//
// The layout is the engine's leaf node codec (nusadb-btree node.rs) and version header (mvcc.rs).
// The page is the Storage figure's leaf page 1180 at its start: eight rows 7341 to 7348, each a
// 766-byte tuple behind its 24-byte header (len 790, entry 800 bytes). Page, row and transaction
// numbers are illustrative; offsets, widths and field names are the source's.

const MODEL = {
  page: 1180,
  count: 8,
  entry: 800, // 10 bytes of framing + len
  len: 790, // 24-byte header + 766-byte tuple
  tuple: 766,
  row0: 7341,
  row1: 7342,
  e1at: 819, // 19 + 800
  freeAt: 6419, // 19 + 8 x 800
  free: 1773, // 8192 - 6419
  xmin: 880,
};

// The header fields and entries on the page's top, in byte order: key, name, the line under it,
// the byte offset printed above it (null: not printed).
const CELLS = [
  { key: "kind", name: "kind", sub: "u8", off: "0" },
  { key: "rl", name: "right_link", sub: "u64 page id", off: "1" },
  { key: "hk", name: "high_key", sub: "u64, exclusive", off: "9" },
  { key: "count", name: "count", sub: "u16", off: "17" },
  { key: "e0", name: "entry 0", sub: "sorted by row_id", off: "19" },
  { key: "e1", name: "entry 1", sub: "", off: null },
  { key: "e2", name: "entries 2 to 7", sub: "", off: null },
];
// entry 1 opened: the card's fields, offset in the entry, and the lines under the name
const FIELDS = [
  { key: "row", name: "row_id", lines: ["u64", "engine-assigned"], off: "+0" },
  { key: "len", name: "len", lines: ["u16"], off: "+8" },
  { key: "xmin", name: "xmin", lines: ["u64", "creating txn"], off: "+10" },
  { key: "xmax", name: "xmax", lines: ["u64, 0 = live", "deleting txn"], off: "+18" },
  { key: "undo", name: "undo", lines: ["u64", "previous version"], off: "+26" },
  { key: "tuple", name: "tuple bytes", lines: ["encoded by", "the SQL layer"], off: "+34" },
];

// Phases in order: [name, seconds, where the reader stands]. The readout says what each one reads.
const PHASES = [
  ["idle", 1.8, "kind"],
  ["kind", 2.6, "kind"],
  ["rl", 2.8, "rl"],
  ["hk", 2.8, "hk"],
  ["count", 2.6, "count"],
  ["e0", 3.0, "e0"],
  ["open", 2.8, "e1"],
  ["row", 2.4, "e1"],
  ["len", 3.0, "e1"],
  ["xmin", 2.4, "e1"],
  ["xmax", 2.6, "e1"],
  ["undo", 2.6, "e1"],
  ["tuple", 2.8, "e1"],
  ["header", 3.0, "e1"],
  ["free", 2.8, "free"],
  ["back", 2.0, "kind"],
];

const STARTS = (() => {
  let t = 0;
  return PHASES.map(([, d]) => {
    const s = t;
    t += d;
    return s;
  });
})();
const LOOP = STARTS[STARTS.length - 1] + PHASES[PHASES.length - 1][1];
const PH = Object.fromEntries(PHASES.map(([name], i) => [name, i]));
const HIT_KEYS = ["kind", "rl", "hk", "count", "e0", "e1", "e2", "free"];
const FIELD_KEYS = FIELDS.map((f) => f.key);

const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
function phaseAt(t) {
  for (let i = PHASES.length - 1; i >= 0; i--) if (t >= STARTS[i]) return i;
  return 0;
}
const through = (i, t) => clamp((t - STARTS[i]) / PHASES[i][1]);
const span = (u, a, b) => ease((u - a) / (b - a));

// The whole picture at time t. Values are 0..1 unless said otherwise.
//   reader: { from, to, f } the reader walks from one cell to the next in the first part of a phase
//   hit[key]: a page cell is lit; field[key]: a field of the opened entry is lit
//   open: the fan from entry 1 to the card is drawn; card: the card is at full tone
//   bracket: the version header bracket is lit
function stateAt(time) {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const i = phaseAt(t);
  const u = through(i, t);
  const name = PHASES[i][0];
  const prev = PHASES[(i + PHASES.length - 1) % PHASES.length][2];
  const s = {
    t, i, u, name,
    reader: { from: prev, to: PHASES[i][2], f: span(u, 0, 0.32) },
    hit: Object.fromEntries(HIT_KEYS.map((k) => [k, 0])),
    field: Object.fromEntries(FIELD_KEYS.map((k) => [k, 0])),
    open: 0, card: 0, bracket: 0,
  };
  const lit = span(u, 0.22, 0.4) * (1 - span(u, 0.9, 1));
  if (["kind", "rl", "hk", "count", "e0", "free"].includes(name)) s.hit[name] = lit;
  // entry 1 stays lit while it is open
  const e1on = i >= PH.open && i <= PH.header;
  if (e1on) s.hit.e1 = name === "open" ? span(u, 0.2, 0.4) : name === "header" ? 1 - span(u, 0.85, 1) : 1;
  // the fan from entry 1 opens to the card, and stays while its fields are read
  if (name === "open") s.open = span(u, 0.3, 0.75);
  else if (i > PH.open && i <= PH.header) s.open = 1;
  if (name === "header") s.open = 1 - span(u, 0.85, 1);
  s.card = name === "open" ? span(u, 0.3, 0.6) : e1on ? (name === "header" ? 1 - span(u, 0.85, 1) : 1) : 0;
  if (FIELD_KEYS.includes(name)) s.field[name] = span(u, 0.08, 0.26) * (1 - span(u, 0.9, 1));
  if (name === "header") {
    s.bracket = span(u, 0.05, 0.25) * (1 - span(u, 0.85, 1));
    for (const k of ["xmin", "xmax", "undo"]) s.field[k] = s.bracket;
  }
  return s;
}

// What the head of the figure says at time t (one line).
function readoutAt(time) {
  const s = stateAt(time);
  const M = MODEL;
  switch (s.name) {
    case "kind": return "byte 0: kind, u8, 1 byte; 0 = leaf";
    case "rl": return "byte 1: right_link, u64, 8 bytes; the right sibling's page id, none here";
    case "hk": return "byte 9: high_key, u64, 8 bytes, exclusive; INF_KEY here, the last leaf";
    case "count": return `byte 17: count, u16, 2 bytes; ${M.count} entries`;
    case "e0": return `byte 19: entry 0, row ${M.row0}, ${M.entry} bytes; entries sorted by row_id`;
    case "open": return `byte ${M.e1at}: entry 1 opens, row ${M.row1}`;
    case "row": return `+0, byte ${M.e1at}: row_id, u64, 8 bytes; ${M.row1}, assigned by the engine`;
    case "len": return `+8: len, u16, 2 bytes; ${M.len} bytes follow; high bit set = overflow stub`;
    case "xmin": return `+10: xmin, u64, 8 bytes; txn ${M.xmin} created this version`;
    case "xmax": return "+18: xmax, u64, 8 bytes; 0 = live, else the deleting txn";
    case "undo": return "+26: undo, u64, 8 bytes; the previous version, none here";
    case "tuple": return `+34: tuple bytes, ${M.tuple} bytes, encoded by the SQL layer`;
    case "header": return "version header, 24 bytes: xmin, xmax, undo decide visibility";
    case "free": return `bytes ${M.freeAt} to 8192: free space, ${M.free} bytes`;
    case "back": return "back to byte 0";
    default: return `leaf page ${M.page}: 8,192 bytes, read from byte 0`;
  }
}

// Which part the phone view frames at time t.
function focusAt(time) {
  const s = stateAt(time);
  switch (s.name) {
    case "rl": case "hk": case "count": return "head";
    case "e0": case "open": return "entries";
    case "row": case "len": case "xmin": return "cardL";
    case "xmax": case "undo": return "cardM";
    case "header": return "cardH";
    case "tuple": return "cardR";
    case "free": return "free";
    default: return "start";
  }
}

const P = GEO.P;
const q = (s) => svg.querySelector(s);
const qa = (s) => [...svg.querySelectorAll(s)];
const readout = fig.querySelector("[data-readout]");
const liveRegion = fig.querySelector("[data-live]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 640px)");

const byData = (name) => Object.fromEntries(qa(`[data-${name}]`).map((el) => [el.dataset[name], el]));
const hits = byData("hit");
const fields = byData("field");
const readerEl = q("[data-reader]");
const bracketEl = q("[data-bracket]");
const colEl = q("[data-col]");
const screenScale = (el) => {
  const m = el.getScreenCTM();
  return m ? Math.hypot(m.a, m.b) || 1 : 1;
};
const fans = qa("[data-fanline]").map((path) => ({ path, len: path.getTotalLength(), last: "" }));

const fix = (v) => Math.round(v * 1000) / 1000;
const move = (el, by) => {
  if (!el) return;
  const t = by[0] || by[1] || by[2] ? translateAlong(P, by) : "";
  if (t) el.setAttribute("transform", t);
  else el.removeAttribute("transform");
};
const show = (el, a) => {
  if (!el) return;
  const v = a <= 0.001 ? "0" : a >= 0.999 ? "1" : a.toFixed(3);
  if (el.style.opacity !== v) el.style.opacity = v;
};
// a line drawn on from its start: the dash is set in screen pixels (strokes do not scale)
function drawOn(d, f) {
  const v = Math.round(f * 1000) / 1000;
  const L = v > 0 && v < 1 ? fix(d.len * screenScale(d.path)) : 0;
  const key = `${v} ${L}`;
  if (key === d.last) return;
  d.last = key;
  show(d.path, v > 0 ? 1 : 0);
  d.path.style.strokeDasharray = L ? `${L} ${L}` : "none";
  d.path.style.strokeDashoffset = L ? String(fix(L * (1 - v))) : "0";
}

// wide screens: the drawing's extent; narrow: the view follows the field being read (tau 0.3 s)
const FULL = GEO.EXTENT;
let view = FULL.slice();
function follow(time, dt, jump) {
  const target = narrow.matches ? GEO.CROPS[focusAt(time)] : FULL;
  const a = jump ? 1 : 1 - Math.exp(-dt / 0.3);
  let moving = false;
  view = view.map((v, n) => {
    const next = v + (target[n] - v) * a;
    if (Math.abs(target[n] - next) > 0.05) {
      moving = true;
      return next;
    }
    return target[n];
  });
  svg.setAttribute("viewBox", view.map(fix).join(" "));
  return moving;
}

let lastPhase = "", lastText = "", lastX = Infinity;
function draw(time) {
  const s = stateAt(time);
  // the reader, under the field it reads
  const r = s.reader;
  const x = GEO.TARGET[r.from] + (GEO.TARGET[r.to] - GEO.TARGET[r.from]) * r.f;
  if (Math.abs(x - lastX) > 0.001) {
    lastX = x;
    readerEl.setAttribute("transform", translateAlong(P, [x, 0, 0]) || "translate(0 0)");
  }
  Object.entries(s.hit).forEach(([key, a]) => show(hits[key], a));
  Object.entries(s.field).forEach(([key, a]) => show(fields[key], a));
  show(colEl, s.hit.e1);
  show(bracketEl, s.bracket);
  fans.forEach((d) => drawOn(d, s.open));

  const text = readoutAt(time);
  if (text !== lastText) {
    lastText = text;
    if (readout) readout.textContent = text;
  }
  if (s.name !== lastPhase) {
    lastPhase = s.name;
    svg.dataset.act = s.card > 0.5 || s.name === "open" ? "page card" : "page";
    if (liveRegion && fig.contains(document.activeElement)) liveRegion.textContent = text;
  }
}

// ---------------------------------------------------------------- loop and controls
const STILL_AT = STARTS[PH.header] + 1.2; // reduced motion and no script: entry 1 open, its header bracketed
const pinned = /[#&]lp=([\d.]+)/.exec(location.hash);
let clock = pinned ? Number(pinned[1]) : still.matches ? STILL_AT : 0;
let playing = !still.matches && !pinned;
let frame = 0, last = 0, visible = false, viewMoving = true;
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  if (playing) clock += dt;
  draw(clock);
  viewMoving = follow(clock, dt, still.matches);
  frame = visible && (playing || viewMoving) ? requestAnimationFrame(tick) : 0;
}
const run = () => {
  if (!frame && visible) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
};
const toggle = () => {
  if (still.matches) return;
  playing = !playing;
  stage.setAttribute("aria-pressed", playing ? "false" : "true");
  run();
};
// Off screen nothing is drawn, but the clock keeps wall time while the loop plays: back in view,
// the drawing is where it would have been had it kept running. A figure never seen starts at 0.
let hiddenAt = 0;
new IntersectionObserver((entries) => {
  const seen = entries[entries.length - 1].isIntersecting;
  if (seen === visible) return;
  visible = seen;
  if (!visible) {
    hiddenAt = performance.now();
    return;
  }
  if (hiddenAt && playing) {
    clock += (performance.now() - hiddenAt) / 1000;
  }
  hiddenAt = 0;
  run();
}, { rootMargin: "120px 0px" }).observe(stage);
stage.addEventListener("click", toggle);
stage.addEventListener("keydown", (event) => {
  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    toggle();
  }
});
stage.addEventListener("focus", () => {
  if (liveRegion) liveRegion.textContent = readoutAt(clock);
});
still.addEventListener?.("change", () => {
  playing = !still.matches;
  if (still.matches) clock = STILL_AT;
  draw(clock);
  run();
});
narrow.addEventListener?.("change", () => {
  viewMoving = true;
  run();
});
draw(clock);
follow(clock, 0, true);


  }
  }
})();
