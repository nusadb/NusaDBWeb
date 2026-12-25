/* The page cache drawing on the docs page "How NusaDB works": pages
   coming into a cache bounded by --max-resident-bytes, the clock
   evicting a clean page, a changed page written to btree.wal.spill and
   read back, seen from the front and above. The drawing is
   figures/page-cache.svg (the still frame, also shown as an <img>
   without script). Near the viewport this script inlines it, so the
   site's colour tokens and theme switch apply, and plays the timeline;
   the figure head prints what happens. Off screen it stops; with reduced
   motion it holds the still frame. Click or Space pauses, Right arrow
   plays to the end of the next step. Generated from the figure sources
   (model + live layer); edit those, not this file. */
(function () {
  "use strict";
  if (!window.fetch || !("IntersectionObserver" in window)) return;
  // the docs figure frame marked data-anim="page-cache" (figure.fig.fig-live)
  document.querySelectorAll('[data-anim="page-cache"]').forEach(setup);

  function setup(fig) {
  var stage = fig.querySelector("[data-src]");
  if (!stage) return;
  function fallback() {
    if (stage.querySelector("svg, img")) return;
    var img = new Image(600, 238);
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
        stage.setAttribute("aria-label", "Page cache figure. Press Space to pause or play, Right arrow for the next step.");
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

const GEO = {"P":{"origin":[380,341.3131671530441],"scale":0.883866426755137,"azimuth":90,"elevation":40},"WIDTH":760,"HEIGHT":340,"CROPS":{"cache":[177.91,21.88,338,296.24],"right":[346.91,21.88,338,296.24]},"EXTENT":[6,21.88,748,296.24],"PTS":{"seg214":[11.784000000000006,-153,24.798],"seg260":[75.016,-153,24.798],"wait":[202.61999999999995,-228.2,76.34299999999999],"slot2":[-53.25000000000001,-228,76.34299999999999],"slot3":[-5.950000000000024,-228,76.34299999999999],"spill0":[194.3,-151,36.396],"seg214up":[11.784000000000006,-167,54.798],"seg260up":[75.016,-167,54.798],"spillUp":[164.3,-181,82.396]},"HAND":{"stations":[[-147.85,104.99],[-100.55000000000001,104.99],[-53.25000000000001,104.99],[-5.950000000000024,104.99],[41.34999999999999,104.99],[88.65,104.99],[88.65,12.5],[41.34999999999999,12.5],[-5.950000000000024,12.5],[-53.25000000000001,12.5],[-100.55000000000001,12.5],[-147.85,12.5]],"right":[132.3,104.99,12.5],"left":[-191.5,12.5,104.99]},"PHONE_RATIO":1.14,"PHONE_MIN":560};
// Page cache, eviction and spill, as one pure timeline. Every pose the page draws and every word it
// prints comes from stateAt(t) and the tables below. Inlined into the page with "export " stripped.
//
// The rules are the engine's (nusadb-btree/src/store.rs, sources in ../STATE.md "Page cache
// figure"): a page not resident is read from its segment and checked against the CRC32 the image
// keeps for it (PageFile::read), then make_room runs before the frame goes in (insert_frame). The
// clock passes a referenced frame after clearing its bit (second chance), takes the first clean
// frame that is not referenced, and when the sweep finds none spills the first changed frame it
// passed to btree.wal.spill (pick_victim with a spill file). A spilled page comes back as a changed
// page and its spill slot is freed. New frames go in referenced; a write marks a frame changed and
// referenced. Page ids, slots and CRC values are illustrative.

// Twelve frames: the cache bound is --max-resident-bytes 98304, 98304 / 8192 = 12 frames.
// Slots run around the DIMM: top row 0..5 left to right, bottom row 6..11 right to left, so the clock
// goes round in one loop.
const MODEL = {
  bound: 98304,
  frames: 12,
  // [slot, page, changed, referenced] at the start
  start: [
    [0, 3, 0, 1], [1, 17, 1, 1], [2, 41, 0, 0], [3, 56, 1, 0], [4, 88, 0, 0], [5, 102, 1, 0],
    [6, 131, 1, 0], [7, 164, 0, 0], [8, 190, 1, 0], [9, 207, 0, 0], [10, 233, 1, 1], [11, 251, 1, 0],
  ],
  // pages that come in later, and the slot they take
  later: [[2, 214], [3, 260]],
  // where the two reads find their pages in the image (illustrative): segment index, slot, crc32
  reads: {
    214: { seg: 1, slot: 4, crc: "5f1a09c2" },
    260: { seg: 2, slot: 1, crc: "c03e7d41" },
  },
  spillSlot: 0,
};
const TILE_KEYS = [...MODEL.start.map(([s, p]) => `${s}:${p}`), ...MODEL.later.map(([s, p]) => `${s}:${p}`)];
const pageOf = Object.fromEntries(MODEL.start.map(([s, p]) => [s, p]));

const STEPS = [
  {
    title: "Loaded on first use",
    caption: "Page 214 is not in memory, so it is read from its segment in btree.wal.pages/ and its bytes are checked against the CRC32 the checkpoint image btree.wal.ckpt keeps for it.",
  },
  {
    title: "The clock evicts a clean page",
    caption: "The cache holds 12 frames of 8 KiB, the bound --max-resident-bytes 98304 allows. To make room the clock hand clears the bit of each referenced frame and passes it, then evicts page 41, unchanged since the last checkpoint and not referenced. Nothing is written; its segment still holds it.",
  },
  {
    title: "Pages change",
    caption: "Updates change pages 3, 214, 88, 164 and 207. A changed page differs from its copy in the image, so it can no longer simply leave memory.",
  },
  {
    title: "No clean page left: a spill",
    caption: "Page 260 is read from its segment. The clock finds no clean frame in its sweep, so the first changed frame it passed, page 56, is written to btree.wal.spill and leaves memory. Page 260 takes its frame.",
  },
  {
    title: "Read back from the spill",
    caption: "Page 56 is needed again and is read back from btree.wal.spill, still changed, and its spill slot is freed. To make room the clock passes page 260 once to clear its bit, and evicts it on the next round.",
  },
];

// The sweeps: one entry per frame the hand stops at. "clear": referenced, its bit is cleared;
// "pass": changed, passed by; "first": changed, the first one passed (kept for a spill);
// "victim": clean and not referenced, evicted; "spill": the kept changed frame goes to the spill.
const SWEEP_A = [[0, "clear"], [1, "clear"], [2, "victim"]];
const SWEEP_C = [[3, "first"], [4, "clear"], [5, "pass"], [6, "pass"], [7, "clear"], [8, "pass"], [9, "clear"], [10, "clear"], [11, "pass"], [0, "clear"], [1, "pass"], [2, "clear"], [3, "spill"]];
const LAP = [4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2];
const SWEEP_D = [...LAP.map((s) => [s, "pass"]), [3, "clear"], ...LAP.map((s) => [s, "pass"]), [3, "victim"]];
const UPDATED = ["0:3", "2:214", "4:88", "7:164", "9:207"]; // the frames the updates change

// Phases in order: [name, seconds, acting roles, step].
const PHASES = [
  ["idle", 1.8, ["cache"], 0],
  ["readA", 3.8, ["image", "pages", "cache"], 0],
  ["sweepA", 3.3, ["cache", "hand"], 1],
  ["evictA", 1.2, ["cache", "hand"], 1],
  ["insertA", 1.6, ["cache", "hand"], 1],
  ["updates", 3.4, ["cache"], 2],
  ["readC", 3.6, ["image", "pages", "cache"], 3],
  ["sweepC", 5.6, ["cache", "hand"], 3],
  ["spill", 2.0, ["cache", "hand", "spill"], 3],
  ["insertC", 1.6, ["cache", "hand"], 3],
  ["readD", 3.0, ["spill", "cache"], 4],
  ["sweepD", 4.6, ["cache", "hand"], 4],
  ["evictD", 1.2, ["cache", "hand"], 4],
  ["insertD", 2.0, ["cache", "spill"], 4],
  ["hold", 2.0, ["cache", "spill"], 4],
  ["reset", 1.6, ["cache"], 4],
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
const PH = Object.fromEntries(PHASES.map(([name], i) => [name, i]).reverse());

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
const pulse = (u, a, b, r = 0.08) => ease((u - a) / r) * (1 - ease((u - b) / r));

// Where the hand is during a sweep that starts at slot `from`: each entry gets an equal share; the
// hand moves for the first `mv` of it and dwells for the rest. `at` is a float slot index along the
// loop (it may pass 12; the page wraps it), `n` the entry, `done` whether its action has happened.
function sweepAt(u, list, from, mv = 0.4) {
  const x = clamp(u) * list.length;
  const n = Math.min(list.length - 1, Math.floor(x));
  const f = x - n;
  const prev = n === 0 ? from : list[n - 1][0];
  const to = list[n][0];
  let step = (to - prev + 12) % 12;
  if (step === 0 && n > 0) step = 12;
  // unwrap: count whole laps so the hand only ever goes forward
  let base = from;
  for (let j = 0; j < n; j++) {
    const a = j === 0 ? from : list[j - 1][0];
    let d = (list[j][0] - a + 12) % 12;
    if (d === 0 && j > 0) d = 12;
    base += d;
  }
  const arrived = f >= mv || u >= 1;
  return { at: base + step * ease(f / mv), n, done: f >= mv + (1 - mv) * 0.35 || u >= 1, entry: list[n], said: arrived || n === 0 ? list[n] : list[n - 1], sn: arrived || n === 0 ? n : n - 1 };
}

const startTiles = () => {
  const t = {};
  for (const [s, p, d, r] of MODEL.start) t[`${s}:${p}`] = { show: 1, dirty: d, ref: r, drop: 0 };
  for (const [s, p] of MODEL.later) t[`${s}:${p}`] = { show: 0, dirty: 0, ref: 1, drop: 0 };
  return t;
};
// Apply a sweep's actions up to entry n (and n itself when done) to the tiles.
function applySweep(T, list, n, done) {
  for (let j = 0; j <= n; j++) {
    if (j === n && !done) break;
    const [slot, act] = list[j];
    const key = keyAt(T, slot);
    if (act === "clear" && key) T[key].ref = 0;
  }
}
function keyAt(T, slot) {
  return Object.keys(T).find((k) => Number(k.split(":")[0]) === slot && T[k].show > 0.5) ?? null;
}

// The whole picture at time t. Opacities and progress values are 0..1.
// Packets (pages in flight, outside any frame) ride routes of named points (GEO.PTS in the page):
// pk[name] = { show, at } where at is a float index into ROUTES[name].
const ROUTES = {
  p214: ["seg214", "seg214up", "wait", "slot2"],
  p260: ["seg260", "seg260up", "wait", "slot3"],
  p56down: ["slot3", "spillUp", "spill0"],
  p56up: ["spill0", "spillUp", "wait", "slot3"],
};
function stateAt(time) {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const i = phaseAt(t);
  const u = through(i, t);
  const name = PHASES[i][0];
  const now = (n) => i === PH[n];
  const after = (n) => i > PH[n];
  const T = startTiles();
  const s = {
    t, i, u, name, step: PHASES[i][3], act: PHASES[i][2], fade: 1,
    tiles: T,
    hand: { at: 0, show: 1, mark: -1, markA: 0 },
    first: 0,
    pk: Object.fromEntries(Object.keys(ROUTES).map((k) => [k, { show: 0, at: 0 }])),
    ck: { idle: 1, 214: 0, 260: 0 },
    crc: 0,
    cell: { 214: 0, 260: 0 },
    spilled: 0,
    sweep: null,
  };
  const pk = s.pk;
  const hand = s.hand;
  const sweep = (list, from, mv) => {
    const w = sweepAt(u, list, from, mv);
    applySweep(T, list, w.n, w.done);
    hand.mark = w.said[0];
    hand.markA = w.sn === w.n ? 1 : 0.45;
    s.sweep = { ...w, list: list === SWEEP_A ? "A" : list === SWEEP_C ? "C" : "D" };
    return w.at;
  };

  // the image's directory line on btree.wal.ckpt: idle, then the entry of the page being read
  const ckFor = (p, a, b) => {
    if (now(a)) {
      s.ck.idle = 1 - span(u, 0.02, 0.12);
      s.ck[p] = span(u, 0.06, 0.16);
    } else if (i > PH[a] && i < PH[b]) (s.ck.idle = 0), (s.ck[p] = 1);
    else if (now(b)) (s.ck[p] = 1 - span(u, 0.7, 0.9)), (s.ck.idle = span(u, 0.75, 0.95));
  };
  ckFor(214, "readA", "insertA");
  ckFor(260, "readC", "insertC");

  // 1 and 4: a page is read from its segment, checked against the CRC32 in the image, and waits
  if (now("readA") || now("readC")) {
    const p = now("readA") ? 214 : 260;
    s.cell[p] = span(u, 0.12, 0.22) * (1 - span(u, 0.9, 1));
    Object.assign(pk[`p${p}`], { show: span(u, 0.22, 0.32), at: u < 0.5 ? span(u, 0.22, 0.45) : 1 + span(u, 0.5, 0.86) });
    s.crc = pulse(u, 0.42, 0.8);
  }

  // 2: the clock: bits cleared on referenced frames, page 41 evicted, 214 takes its frame
  if (i >= PH.sweepA && i < PH.insertA) pk.p214 = { show: 1, at: 2 };
  if (now("sweepA")) hand.at = sweep(SWEEP_A, 0, 0.4);
  else if (after("sweepA")) applySweep(T, SWEEP_A, SWEEP_A.length - 1, true);
  if (now("evictA")) {
    hand.mark = 2;
    hand.markA = 1 - span(u, 0.6, 0.9);
    T["2:41"].drop = span(u, 0.1, 0.8);
    T["2:41"].show = 1 - span(u, 0.25, 0.8);
  } else if (after("evictA")) T["2:41"].show = 0;
  if (now("insertA")) {
    pk.p214 = { show: 1 - span(u, 0.55, 0.65), at: 2 + span(u, 0, 0.55) };
    T["2:214"].show = span(u, 0.5, 0.6);
  } else if (after("insertA")) T["2:214"].show = 1;

  // 3: updates change five pages; a write marks the frame changed and referenced
  UPDATED.forEach((k, n) => {
    const f = now("updates") ? span(u, 0.06 + n * 0.15, 0.16 + n * 0.15) : after("updates") ? 1 : 0;
    T[k].dirty = Math.max(T[k].dirty, f);
    if (f > 0.5) T[k].ref = 1;
  });

  // 4: page 260 is read; the sweep finds no clean frame; page 56, the first changed one passed,
  // goes to btree.wal.spill and 260 takes its frame
  if (i >= PH.sweepC && i < PH.insertC) pk.p260 = { show: 1, at: 2 };
  if (now("sweepC")) {
    hand.at = sweep(SWEEP_C, 3, 0.35);
    s.first = 1;
  } else if (after("sweepC")) applySweep(T, SWEEP_C, SWEEP_C.length - 1, true);
  if (now("spill")) {
    hand.mark = 3;
    hand.markA = 1 - span(u, 0.7, 0.95);
    s.first = 1 - span(u, 0.1, 0.3);
    T["3:56"].show = 1 - span(u, 0.08, 0.16);
    pk.p56down = { show: u > 0.78 ? 0 : span(u, 0.06, 0.14), at: 2 * span(u, 0.1, 0.75) };
    s.spilled = span(u, 0.72, 0.8);
  }
  if (after("spill")) s.spilled = 1;
  if (after("spill") && i < PH.insertD) T["3:56"].show = 0;
  if (now("insertC")) {
    pk.p260 = { show: 1 - span(u, 0.55, 0.65), at: 2 + span(u, 0, 0.55) };
    T["3:260"].show = span(u, 0.5, 0.6);
  } else if (after("insertC")) T["3:260"].show = 1;

  // 5: page 56 is read back from the spill, still changed; 260 keeps its second chance once, then
  // is evicted; 56 takes the frame and its spill slot is freed
  if (now("readD")) pk.p56up = { show: span(u, 0.1, 0.2), at: u < 0.5 ? span(u, 0.1, 0.45) : 1 + span(u, 0.5, 0.86) };
  if (i > PH.readD && i < PH.insertD) pk.p56up = { show: 1, at: 2 };
  if (now("sweepD")) hand.at = 16 + sweep(SWEEP_D, 4, 0.45) - 4;
  else if (after("sweepD")) applySweep(T, SWEEP_D, SWEEP_D.length - 1, true);
  if (now("evictD")) {
    hand.mark = 3;
    hand.markA = 1 - span(u, 0.6, 0.9);
    T["3:260"].drop = span(u, 0.1, 0.8);
    T["3:260"].show = 1 - span(u, 0.25, 0.8);
  } else if (after("evictD")) T["3:260"].show = 0;
  if (now("insertD")) {
    pk.p56up = { show: 1 - span(u, 0.42, 0.5), at: 2 + span(u, 0, 0.42) };
    T["3:56"].show = span(u, 0.38, 0.46);
    s.spilled = 1 - span(u, 0.6, 0.85);
  }
  if (now("insertD") || after("insertD")) T["3:56"].ref = 1;
  if (after("insertD")) (T["3:56"].show = 1), (s.spilled = 0);

  // the hand's place along its loop (a float slot index; it only goes forward)
  const HAND = {
    sweepA: hand.at, evictA: 2, insertA: 2 + span(u, 0.55, 0.9), updates: 3, readC: 3,
    sweepC: hand.at, spill: 15, insertC: 15 + span(u, 0.55, 0.9), readD: 16,
    sweepD: hand.at, evictD: 39, insertD: 39 + span(u, 0.5, 0.8), hold: 40, reset: 40,
  };
  hand.at = HAND[name] ?? 0;

  // reset: the frames that differ from the first state fade out, then the first state fades in; the
  // hand leaves and comes back at slot 0
  if (now("reset")) {
    const S0 = startTiles();
    const out = span(u, 0.04, 0.4), back = span(u, 0.5, 0.86);
    for (const k of Object.keys(T)) {
      const a = T[k], b = S0[k];
      if (a.show === b.show && a.dirty === b.dirty && a.ref === b.ref) continue;
      T[k] = u < 0.45 ? { ...a, show: a.show * (1 - out), drop: 0 } : { ...b, show: b.show * back };
    }
    hand.show = u < 0.45 ? 1 - out : back;
    hand.at = u < 0.45 ? 40 : 0;
  }
  return s;
}

// What the readout prints at time t (one line, mono, at most 42 characters).
const sweepWords = (s) => {
  const w = s.sweep;
  const [slot, act] = w.said;
  const key = keyAt(s.tiles, slot) ?? `${slot}:${pageOf[slot]}`;
  const p = key.split(":")[1];
  if (w.list === "D") {
    if (act === "pass") return w.sn < 11 ? "clock: changed pages are passed by" : "clock: second round, changed passed by";
    return act === "clear" ? "clock: p260 referenced, bit cleared" : "clock: p260 clean and not referenced";
  }
  switch (act) {
    case "clear": return `clock: p${p} referenced, bit cleared`;
    case "pass": return `clock: p${p} changed, passed by`;
    case "first": return "clock: p56 changed, the first one passed";
    case "victim": return `clock: p${p} clean and not referenced`;
    case "spill": return "no clean page: p56 goes to the spill";
    default: return "";
  }
};
function readoutAt(time) {
  const s = stateAt(time);
  const R = MODEL.reads;
  switch (s.name) {
    case "readA": case "readC": {
      const p = s.name === "readA" ? 214 : 260;
      return s.u < 0.42 ? `p${p} not resident: read from its segment` : `p${p} crc32 ${R[p].crc} matches the image`;
    }
    case "sweepA": case "sweepC": case "sweepD": return sweepWords(s);
    case "evictA": return "p41 evicted: unchanged, nothing written";
    case "insertA": return "p214 takes the free frame";
    case "updates": return s.u < 0.84 ? "updates change p3, p214, p88, p164, p207" : "no clean page left: all 12 changed";
    case "spill": return "p56 written to btree.wal.spill, slot 0";
    case "insertC": return "p260 takes p56's frame";
    case "readD": return "p56 needed: read back from btree.wal.spill";
    case "evictD": return "p260 evicted: unchanged, nothing written";
    case "insertD": return s.u < 0.6 ? "p56 is back in memory, still changed" : "its slot in btree.wal.spill is free again";
    case "hold": return "p56 is back in memory, still changed";
    default: return "cache full: 12 of 12 frames in use";
  }
}
const stepLabel = (step) => `${step + 1} / ${STEPS.length}`;
const stepWords = (step) => `Step ${stepLabel(step)}. ${STEPS[step].title}. ${STEPS[step].caption}`;

// Which window the phone view shows at time t: "cache" (all frames) or "right" (columns 3 to 5, the
// waiting page and btree.wal.spill).
function focusAt(time) {
  const s = stateAt(time);
  switch (s.name) {
    case "readA": case "readC": case "spill": case "insertC": case "readD": case "insertD": return "right";
    case "insertA": return s.u < 0.2 ? "right" : "cache";
    default: return "cache";
  }
}

const P = GEO.P;
const q = (s) => svg.querySelector(s);
const qa = (s) => [...svg.querySelectorAll(s)];
const readout = fig.querySelector("[data-readout]");
const liveRegion = fig.querySelector("[data-live]");
const still = matchMedia("(prefers-reduced-motion: reduce)");

const byData = (name) => Object.fromEntries(qa(`[data-${name}]`).map((el) => [el.dataset[name], el]));
const tiles = Object.fromEntries(qa("[data-tile]").map((el) => [el.dataset.tile, {
  el, dirty: el.querySelector("[data-dirty]"), one: [...el.querySelectorAll('[data-ref="1"]')], zero: [...el.querySelectorAll('[data-ref="0"]')],
}]));
const packets = byData("pk");
const marks = byData("mark");
const ck = byData("ck");
const cells = byData("cell");
const hits = byData("hit");
const first = q("[data-first]");
const spilledEl = q("[data-spilled]");
const handEl = q("[data-hand]");

const fix = (v) => Math.round(v * 1000) / 1000;
const move = (el, by) => {
  const t = by[0] || by[1] || by[2] ? translateAlong(P, by) : "";
  if (t) el.setAttribute("transform", t);
  else el.removeAttribute("transform");
};
const show = (el, a) => {
  if (!el) return;
  const v = a <= 0.001 ? "0" : a >= 0.999 ? "1" : a.toFixed(3);
  if (el.style.opacity !== v) el.style.opacity = v;
};
const lerp3 = (a, b, f) => a.map((v, j) => v + (b[j] - v) * f);
// a packet's place: a float index into its route of named points; legs that climb arc a little
function routeAt(name, f) {
  const pts = ROUTES[name].map((key) => GEO.PTS[key]);
  const x = Math.max(0, Math.min(pts.length - 1, f));
  const n = Math.min(pts.length - 2, Math.floor(x));
  const u = x - n;
  const p = lerp3(pts[n], pts[n + 1], u);
  const lift = Math.abs(pts[n + 1][0] - pts[n][0]) > 20 ? Math.sin(Math.PI * u) * 10 : 0;
  return [p[0], p[1], p[2] + lift];
}
// the hand's place: a float slot index along its loop (wrapped), with the corners between the rows
function handAt(f) {
  const H = GEO.HAND;
  const x = ((f % 12) + 12) % 12;
  const n = Math.floor(x);
  const u = x - n;
  const a = H.stations[n], b = H.stations[(n + 1) % 12];
  let px, pz;
  if (n === 5 || n === 11) {
    // round the end of the rows: out to the side lane, along it, and in again
    const side = n === 5 ? H.right : H.left;
    const legs = [[a[0], a[1]], [side[0], side[1]], [side[0], side[2]], [b[0], b[1]]];
    const lens = [Math.abs(legs[1][0] - legs[0][0]), Math.abs(legs[2][1] - legs[1][1]), Math.abs(legs[3][0] - legs[2][0])];
    let d = u * lens.reduce((s, v) => s + v, 0);
    let j = 0;
    while (j < 2 && d > lens[j]) d -= lens[j++];
    const g = lens[j] ? d / lens[j] : 0;
    px = legs[j][0] + (legs[j + 1][0] - legs[j][0]) * g;
    pz = legs[j][1] + (legs[j + 1][1] - legs[j][1]) * g;
  } else {
    px = a[0] + (b[0] - a[0]) * u;
    pz = a[1] + (b[1] - a[1]) * u;
  }
  return [px, 0, pz];
}

// wide boxes show the whole board; narrow ones (under GEO.PHONE_MIN px) show one of two windows across it
const FULL = GEO.EXTENT;
let view = FULL.slice();
const narrowMq = matchMedia("(max-width: 640px)");
const isNarrow = () => narrowMq.matches;
const cropAt = (time) => GEO.CROPS[focusAt(time)];
function follow(time, s, dt, jump) {
  const target = isNarrow() ? cropAt(time) : FULL;
  const a = jump ? 1 : 1 - Math.exp(-dt / 0.35);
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

let lastStep = -1, lastText = "", lastAct = "";
function draw(time) {
  const s = stateAt(time);

  // frames: shown or gone, clean or changed, the referenced bit, a drop when evicted
  for (const [key, t] of Object.entries(s.tiles)) {
    const d = tiles[key];
    if (!d) continue;
    show(d.el, t.show);
    show(d.dirty, t.dirty);
    d.one.forEach((el) => show(el, t.ref));
    d.zero.forEach((el) => show(el, 1 - t.ref));
    move(d.el, [0, 0, -9 * ease(t.drop)]);
  }
  // pages in flight
  for (const [key, p] of Object.entries(s.pk)) {
    show(packets[key], p.show);
    if (p.show > 0) move(packets[key], routeAt(key, p.at));
  }
  show(spilledEl, s.spilled);
  // the clock hand and its marks
  show(handEl, s.hand.show);
  move(handEl, handAt(s.hand.at));
  for (let n = 0; n < 12; n++) show(marks[n], n === s.hand.mark ? s.hand.markA : 0);
  show(first, s.first);
  // the image's directory line and the segment slot being read
  Object.entries(s.ck).forEach(([key, a]) => show(ck[key], a));
  Object.entries(s.cell).forEach(([key, a]) => show(cells[key], a));
  show(hits.crc, s.crc);

  // words
  const text = readoutAt(time);
  if (readout && text !== lastText) {
    lastText = text;
    readout.textContent = text;
  }
  const act = s.act.join(" ");
  if (act !== lastAct) {
    lastAct = act;
    svg.dataset.act = act;
  }
  if (s.step !== lastStep) {
    lastStep = s.step;
    if (liveRegion && fig.contains(document.activeElement)) liveRegion.textContent = stepWords(s.step);
  }
  return s;
}

// ---------------------------------------------------------------- loop and controls
const STILL_AT = STARTS[PH.spill] + 1.9; // reduced motion and no script: page 56 on the spill, 260 waiting
const pinned = /[#&]pc=([\d.]+)/.exec(location.hash);
let clock = pinned ? Number(pinned[1]) : still.matches ? STILL_AT : 0;
let playing = !still.matches && !pinned;
let stopAt = Infinity;
let frame = 0, last = 0, visible = false, viewMoving = true;
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  if (playing) {
    clock += dt;
    if (clock >= stopAt) {
      clock = stopAt;
      playing = false;
      stopAt = Infinity;
    }
  }
  const s = draw(clock);
  viewMoving = follow(clock, s, dt, still.matches);
  frame = visible && (playing || viewMoving) ? requestAnimationFrame(tick) : 0;
}
const run = () => {
  if (!frame && visible) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
};
const toggle = () => {
  playing = !playing;
  stopAt = Infinity;
  run();
};
// Right arrow: play on to the end of the current step (or of the next one, if this one is done)
const STEP_ENDS = STEPS.map((_, n) => {
  let lastK = 0;
  PHASES.forEach((p, k) => {
    if (p[3] === n) lastK = k;
  });
  return STARTS[lastK] + PHASES[lastK][1];
});
const next = () => {
  const local = ((clock % LOOP) + LOOP) % LOOP;
  const base = clock - local;
  const now = PHASES[phaseAt(local)][3];
  let end = base + STEP_ENDS[now];
  if (end - clock < 0.05) end = base + (now + 1 < STEPS.length ? STEP_ENDS[now + 1] : LOOP + STEP_ENDS[0]);
  if (still.matches) {
    clock = end - 0.001;
    follow(clock, draw(clock), 0, true);
    return;
  }
  stopAt = end - 0.001;
  playing = true;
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
    if (clock >= stopAt) {
      clock = stopAt;
      playing = false;
      stopAt = Infinity;
    }
  }
  hiddenAt = 0;
  run();
}, { rootMargin: "120px 0px" }).observe(stage);
stage.addEventListener("click", toggle);
stage.addEventListener("keydown", (event) => {
  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    toggle();
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    next();
  }
});
stage.addEventListener("focus", () => {
  if (liveRegion) liveRegion.textContent = stepWords(lastStep < 0 ? 0 : lastStep);
});
still.addEventListener?.("change", () => {
  playing = !still.matches;
  if (still.matches) clock = STILL_AT;
  draw(clock);
  run();
});
if ("ResizeObserver" in window) {
  new ResizeObserver(() => {
    viewMoving = true;
    run();
  }).observe(stage);
}
follow(clock, draw(clock), 0, true);


  }
  }
})();
