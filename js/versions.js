/* The versions drawing on the docs page (How NusaDB works, Versions and
   visibility): one row's versions in leaf page 1180 and the undo arena, the
   transactions that write and read it, the lock table and the purge thread,
   on the board of the other figures. The drawing is figures/versions.svg (the
   still frame, also shown as an <img> without script). Near the viewport this
   script inlines it, so the site's colour tokens and theme switch apply, and
   plays the timeline: an update parks the old version in slot 37, a reader
   whose view began earlier follows the undo pointer to it, a later reader
   reads the leaf, purge frees the slot, a delete stamps xmax and purge
   removes the row. Off screen nothing is drawn; with reduced motion it holds
   the still frame. Click or Space pauses. Generated from the figure sources
   (model + live layer); edit those, not this file. */
(function () {
  "use strict";
  if (!window.fetch || !("IntersectionObserver" in window)) return;
  // the docs figure frame marked data-anim="versions" (figure.fig.fig-live)
  document.querySelectorAll('[data-anim="versions"]').forEach(setup);

  function setup(fig) {
  var stage = fig.querySelector("[data-src]");
  if (!stage) return;
  function fallback() {
    if (stage.querySelector("svg, img")) return;
    var img = new Image(600, 175);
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
        stage.setAttribute("aria-label", "Versions and visibility. Press Space to pause or play.");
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

const GEO = {"P":{"origin":[43.427331887201774,80.49121806967845],"scale":0.6173644022020697,"azimuth":90,"elevation":40},"WIDTH":760,"HEIGHT":250,"CROPS":{"left":[26.25,16.44,343.6,217.13],"right":[382.34,16.44,343.6,217.13]},"EXTENT":[8,16.44,744,217.13],"LINKS":{"p2a":[[828,187.6,0],[828,10.4,0]],"undo":[[306.3,129.2,56.13000000000001],[306.3,129.2,68.13000000000001],[482,129.2,68.13000000000001],[482,129.2,13.4],[712,129.2,13.4],[712,5.8,13.4]]},"TOKEN":{"w912:cell":[[214,212,38.88],[214,212,96],[199.80885843631472,23.199999999999996,96],[199.80885843631472,23.199999999999996,59.42]],"w912:lock":[[214,212,38.88],[214,212,45.68],[68,212,45.68],[68,212,40.68]],"c914:cell":[[360,212,38.88],[360,212,96],[199.80885843631472,23.199999999999996,96],[199.80885843631472,23.199999999999996,59.42]],"c914:lock":[[360,212,38.88],[360,212,45.68],[68,212,45.68],[68,212,40.68]],"r913:cell":[[506,212,38.88],[506,212,96],[199.80885843631472,23.199999999999996,96],[199.80885843631472,23.199999999999996,59.42]],"r913:lock":[[506,212,38.88],[506,212,45.68],[68,212,45.68],[68,212,40.68]],"r915:cell":[[652,212,38.88],[652,212,96],[199.80885843631472,23.199999999999996,96],[199.80885843631472,23.199999999999996,59.42]],"r915:lock":[[652,212,38.88],[652,212,45.68],[68,212,45.68],[68,212,40.68]],"w916:cell":[[214,212,38.88],[214,212,96],[199.80885843631472,23.199999999999996,96],[199.80885843631472,23.199999999999996,59.42]],"w916:lock":[[214,212,38.88],[214,212,45.68],[68,212,45.68],[68,212,40.68]]},"PARK":[[-358.79999999999995,126.80000000000001,-7.800000000000001],[-358.79999999999995,126.80000000000001,66.33000000000001],[0,85.4,0],[0,0,0]],"TOK_LIFT":0};
// Versions and visibility, as one pure timeline. Every pose the page draws and every word it prints
// comes from stateAt(t) and the tables below. Inlined into the page with "export " stripped.
//
// What happens, and in which order, follows nusadb-btree (mvcc.rs, engine.rs update / delete /
// begin / begin_statement / purge_pass, see STATE.md "Versions figure"). Page 1180, row 7345, slot
// 37 and the transaction ids match the Storage figure; the row values (qty 10, qty 15) are the old
// flat figure's. All of them are illustrative.

const MODEL = {
  page: 1180,
  rows: [7341, 7342, 7343, 7344, 7345, 7346, 7347, 7348],
  row: 7345,
  rowIndex: 4,
  count: 8,
  free: "1773 B free", // 8173 - 8 x 800 (Storage figure arithmetic)
  freeAfter: "2573 B free", // one 800-byte entry fewer
  len: 790, // len field: 24-byte header + 766-byte tuple
  old: { xmin: 880, tuple: "qty 10" },
  neu: { tuple: "qty 15" },
  writer: 912, // UPDATE row 7345
  reader: 913, // REPEATABLE READ, begins while 912 is active
  loser: 914, // UPDATE row 7345 while 912 holds the row lock: 40001
  later: 915, // REPEATABLE READ, begins after 912 committed
  deleter: 916, // DELETE row 7345, after 915 began
  slot: 37,
  slots: [36, 37, 38],
  db: "nusadb",
};
const M = MODEL;

// Phases in order: [name, seconds].
const PHASES = [
  ["idle", 2.2],
  ["lock", 2.6],
  ["park", 3.4],
  ["install", 3.0],
  ["view", 2.6],
  ["read1", 4.4],
  ["conflict", 3.4],
  ["commit", 2.4],
  ["read2", 3.8],
  ["read3", 4.6],
  ["purge1", 3.6],
  ["end913", 2.2],
  ["purge2", 3.8],
  ["delete", 5.4],
  ["read4", 4.0],
  ["purge3", 4.0],
  ["hold", 2.8],
  ["reset", 2.0],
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
// the still frame (reduced motion, no script): both readers have read, one old value, one new
// late in read3: both readers have their answer, the leaf cell and the tuple are lit (no highlight mid-fade)
const STILL_AT = STARTS[PH.read3] + PHASES[PH.read3][1] * 0.9;

const LINK_KEYS = ["undo", "p2a"];
// the parts a hit can light: the row's cell on the leaf, the callout's fields, slot 37, the lock entry
const HIT_KEYS = ["cell", "xmin", "xmax", "undo", "tuple", "slot", "lock", "purge"];
// the transaction boxes: lane (front row place) and what each one is
const BOXES = {
  w912: { lane: 1, txn: M.writer },
  c914: { lane: 2, txn: M.loser },
  r913: { lane: 3, txn: M.reader },
  r915: { lane: 4, txn: M.later },
  w916: { lane: 1, txn: M.deleter },
};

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

// The whole picture at time t. Values are 0..1 unless said otherwise.
//   entry: the callout's xmin / xmax / undo / tuple words; slot: 0..1 the parked version in slot 37
//   free: the arena's free list; box[key]: { on, status }; lock: { on, text }; purge: its status
//   park: 0..1 the old version flying from the entry to slot 37 (null when not flying)
//   tok: { from, to, f, label } a request flying from a box to the row's cell or the lock table
//   gone: 0..1 the row removed from the leaf by purge
function stateAt(time) {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const i = phaseAt(t);
  const u = through(i, t);
  const name = PHASES[i][0];
  const now = (n) => i === PH[n];
  const after = (n) => i > PH[n] && i < PH.reset;
  const s = {
    t, i, u, name,
    entry: { xmin: String(M.old.xmin), xmax: "0", undo: "none", tuple: M.old.tuple },
    hit: Object.fromEntries(HIT_KEYS.map((k) => [k, 0])),
    draw: Object.fromEntries(LINK_KEYS.map((k) => [k, 0])),
    flow: {},
    slot: 0, free: String(M.slot), park: null, tok: null, gone: 0,
    count: String(M.count), freeBytes: M.free,
    box: Object.fromEntries(Object.keys(BOXES).map((k) => [k, { on: 0, status: "" }])),
    lock: { on: 0, text: "" },
    purge: "every 10 s",
  };
  const B = s.box;
  const tok = (from, to, f, label) => (s.tok = { from, to, f: clamp(f), label });

  const at = (n, from = 0) => i > PH[n] || (i === PH[n] && u > from); // phase n reached (past u = from)
  const before = (n, upto = 1) => i < PH[n] || (i === PH[n] && u <= upto);
  const live = i < PH.reset || u < 0.5; // the second half of reset is the start again

  // ---- the row's version header and tuple, as the callout shows them
  if (live) {
    if (at("install", 0.02)) (s.entry.xmin = String(M.writer)), (s.entry.tuple = M.neu.tuple);
    if (at("install", 0.45) && before("purge2", 0.5)) s.entry.undo = String(M.slot);
    if (at("delete", 0.46)) s.entry.xmax = String(M.deleter);
    // slot 37 holds the old version from the park until purge frees it
    if (at("park", 0.5) && before("purge2", 0.5)) s.free = "empty";
    if (now("park")) s.slot = span(u, 0.86, 0.96);
    else if (at("park") && before("purge2")) s.slot = now("purge2") ? 1 - span(u, 0.5, 0.72) : 1;
    if (now("install")) s.draw.undo = span(u, 0.45, 0.85);
    else if (at("install") && before("purge2")) s.draw.undo = now("purge2") ? 1 - span(u, 0.5, 0.72) : 1;
    // the row leaves the leaf in the last purge pass
    if (now("purge3")) s.gone = span(u, 0.5, 0.78);
    else if (at("purge3")) s.gone = 1;
    if (s.gone > 0) (s.count = String(M.count - 1)), (s.freeBytes = M.freeAfter);
  } else s.gone = 1 - span(u, 0.5, 1); // the row is back

  // ---- txn 912: lock, park, install; active until its commit
  if (now("lock")) {
    B.w912 = { on: span(u, 0, 0.25), status: "UPDATE 7345" };
    if (u > 0.2 && u < 0.75) tok("w912", "lock", (u - 0.2) / 0.5, "lock row 7345");
    s.lock = { on: span(u, 0.65, 0.8), text: `${M.writer} exclusive` };
    s.hit.lock = pulse(u, 0.65, 0.95);
  } else if (i > PH.lock && i < PH.commit) {
    B.w912 = { on: 1, status: "UPDATE 7345" };
    s.lock = { on: 1, text: `${M.writer} exclusive` };
  }
  if (now("park")) {
    if (u < 0.4) tok("w912", "cell", u / 0.4, "UPDATE 7345");
    s.hit.cell = pulse(u, 0.32, 0.95);
    s.hit.tuple = pulse(u, 0.36, 0.62);
    if (u > 0.4 && u < 0.92) s.park = clamp((u - 0.4) / 0.5);
  }
  if (now("install")) {
    s.hit.cell = pulse(u, 0.02, 0.6);
    s.hit.xmin = pulse(u, 0.02, 0.45);
    s.hit.tuple = pulse(u, 0.02, 0.45);
    s.hit.undo = pulse(u, 0.45, 0.9);
    s.flow.undo = u > 0.45 ? 1 : 0;
  }

  // ---- txn 913 (REPEATABLE READ): its view is taken at BEGIN, while 912 is active
  if (now("view")) B.r913 = { on: span(u, 0.05, 0.35), status: "REPEATABLE READ" };
  else if (i > PH.view && i < PH.end913) B.r913 = { on: 1, status: at("read1", 0.86) ? `read ${M.old.tuple}` : "REPEATABLE READ" };
  const walkToSlot = (u0) => {
    // the walk: the leaf version's creator is not visible; the undo pointer leads to slot 37
    s.hit.cell = pulse(u0, 0.26, 0.48);
    s.hit.xmin = pulse(u0, 0.3, 0.52);
    s.hit.undo = pulse(u0, 0.46, 0.72);
    s.flow.undo = u0 > 0.46 && u0 < 0.86 ? 1 : 0;
    s.hit.slot = pulse(u0, 0.66, 0.98);
  };
  if (now("read1")) {
    if (u < 0.32) tok("r913", "cell", u / 0.3, "read 7345");
    walkToSlot(u);
  }

  // ---- txn 914: its UPDATE meets the row lock 912 holds: 40001 at once, nothing written
  if (now("conflict")) {
    B.c914 = { on: span(u, 0, 0.18) * (1 - span(u, 0.82, 0.98)), status: u > 0.5 ? "40001" : "UPDATE 7345" };
    if (u > 0.14 && u < 0.5) tok("c914", "lock", (u - 0.14) / 0.34, "lock row 7345");
    s.hit.lock = pulse(u, 0.44, 0.8);
  }

  // ---- 912 commits: its row lock is released
  if (now("commit")) {
    B.w912 = { on: 1 - span(u, 0.5, 0.95), status: "committed" };
    s.lock = { on: 1 - span(u, 0.25, 0.5), text: `${M.writer} exclusive` };
  }

  // ---- 913 reads again under the same view: 912 is still in its active set
  if (now("read2")) {
    if (u < 0.32) tok("r913", "cell", u / 0.3, "read 7345");
    walkToSlot(u);
  }

  // ---- txn 915 (REPEATABLE READ) begins after the commit: it sees 912 and reads the leaf
  if (now("read3")) {
    B.r915 = { on: span(u, 0, 0.18), status: u > 0.58 ? `read ${M.neu.tuple}` : "REPEATABLE READ" };
    if (u > 0.22 && u < 0.58) tok("r915", "cell", (u - 0.22) / 0.34, "read 7345");
    s.hit.cell = pulse(u, 0.54, 0.92);
    s.hit.xmin = pulse(u, 0.56, 0.8);
    s.hit.tuple = pulse(u, 0.66, 0.95);
  } else if (i > PH.read3 && i < PH.purge3) B.r915 = { on: 1, status: `read ${M.neu.tuple}` };
  if (now("purge3")) B.r915 = { on: 1 - span(u, 0, 0.18), status: "committed" };

  // ---- purge passes (every 10 s by default): a version is freed once every view sees past it
  const pass = (u0) => {
    s.hit.purge = pulse(u0, 0.04, 0.9);
    s.flow.p2a = u0 > 0.06 && u0 < 0.7 ? 1 : 0;
  };
  s.draw.p2a = 1;
  if (now("purge1")) {
    pass(u);
    s.hit.slot = pulse(u, 0.4, 0.92);
    s.purge = u > 0.4 ? "kept slot 37" : "pass";
  } else if (i > PH.purge1 && i < PH.purge2) s.purge = "kept slot 37";

  // ---- 913 commits: its view is gone
  if (now("end913")) B.r913 = { on: 1 - span(u, 0.3, 0.8), status: "committed" };

  if (now("purge2")) {
    pass(u);
    s.purge = u > 0.5 ? "freed slot 37" : "pass";
    s.hit.slot = pulse(u, 0.25, 0.6);
    s.hit.undo = pulse(u, 0.5, 0.88);
  } else if (i > PH.purge2 && i < PH.purge3) s.purge = "freed slot 37";

  // ---- txn 916 deletes row 7345: xmax stamped in place, then it commits
  if (now("delete")) {
    B.w916 = { on: span(u, 0, 0.12) * (1 - span(u, 0.88, 1)), status: u > 0.78 ? "committed" : "DELETE 7345" };
    if (u > 0.08 && u < 0.27) tok("w916", "lock", (u - 0.08) / 0.18, "lock row 7345");
    s.lock = { on: span(u, 0.24, 0.3) * (1 - span(u, 0.78, 0.86)), text: `${M.deleter} exclusive` };
    s.hit.lock = pulse(u, 0.24, 0.42);
    if (u > 0.28 && u < 0.47) tok("w916", "cell", (u - 0.28) / 0.18, "DELETE 7345");
    s.hit.cell = pulse(u, 0.44, 0.76);
    s.hit.xmax = pulse(u, 0.46, 0.76);
  }

  // ---- 915 reads after 916 committed: 916 began after its view, so the row is still there
  if (now("read4")) {
    if (u < 0.32) tok("r915", "cell", u / 0.3, "read 7345");
    s.hit.cell = pulse(u, 0.28, 0.6);
    s.hit.xmin = pulse(u, 0.3, 0.55);
    s.hit.xmax = pulse(u, 0.5, 0.8);
    s.hit.tuple = pulse(u, 0.7, 0.98);
  }

  // ---- 915 ends, then a purge pass removes the row: every view sees the delete
  if (now("purge3")) {
    pass(clamp((u - 0.15) / 0.85));
    s.purge = u > 0.5 ? "removed 7345" : "pass";
  } else if (now("hold") || (now("reset") && u < 0.5)) s.purge = "removed 7345";
  return s;
}

// What the head of the figure says at time t (one line).
function readoutAt(time) {
  const s = stateAt(time);
  const u = s.u;
  switch (s.name) {
    case "lock": return `txn ${M.writer}, UPDATE row ${M.row}: takes the row's exclusive lock`;
    case "park": return `the old version, header and tuple, goes to free slot ${M.slot}`;
    case "install": return u < 0.45 ? `the leaf entry gets the new version: xmin ${M.writer}, ${M.neu.tuple}` : `its undo field now points to slot ${M.slot}, the old version`;
    case "view": return `txn ${M.reader}, REPEATABLE READ: read view active ${M.writer}, horizon ${M.reader + 1}`;
    case "read1": return u < 0.5 ? `${M.reader} reads row ${M.row} and cannot see xmin ${M.writer}: ${M.writer} is active` : `so it follows undo ${M.slot}: xmin ${M.old.xmin} is visible, xmax 0, ${M.old.tuple}`;
    case "conflict": return u < 0.5 ? `txn ${M.loser}, UPDATE row ${M.row}: asks for the row lock` : `${M.loser} gets 40001 at once: ${M.writer} holds the lock`;
    case "commit": return `${M.writer} commits and its row lock is released`;
    case "read2": return `${M.reader} reads again: ${M.writer} is still in its active set: ${M.old.tuple}`;
    case "read3": return u < 0.58 ? `txn ${M.later} begins after the commit; its view sees ${M.writer}` : `${M.later} reads the version in the leaf: xmin ${M.writer}, ${M.neu.tuple}`;
    case "purge1": return `purge pass: slot ${M.slot} stays, txn ${M.reader}'s view cannot see ${M.writer}`;
    case "end913": return `${M.reader} commits and its read view is gone`;
    case "purge2": return u < 0.5 ? `purge pass: every open view now sees ${M.writer}` : `so slot ${M.slot} is freed and the entry's undo is none`;
    case "delete":
      if (u < 0.28) return `txn ${M.deleter}, DELETE row ${M.row}: takes the row's exclusive lock`;
      if (u < 0.46) return `${M.deleter} holds the lock and goes to row ${M.row}'s entry`;
      return u < 0.78 ? `${M.deleter} stamps xmax ${M.deleter} in place; the entry stays in the leaf` : `${M.deleter} commits and its row lock is released`;
    case "read4": return `${M.later} reads: ${M.deleter} is past its horizon, the row is live: ${M.neu.tuple}`;
    case "purge3":
      if (u < 0.2) return `${M.later} commits`;
      return u < 0.5 ? `purge pass: every open view now sees xmax ${M.deleter}` : `so row ${M.row} is removed: count ${M.count - 1}, ${M.freeAfter}`;
    case "hold": return `leaf page ${M.page}: count ${M.count - 1}, ${M.freeAfter}; slot ${M.slot} free`;
    // the first half of reset still shows the row gone; the second half brings it back
    case "reset": if (u < 0.5) return `leaf page ${M.page}: count ${M.count - 1}, ${M.freeAfter}; slot ${M.slot} free`;
    // falls through
    default: return `row ${M.row} in page ${M.page}: xmin ${M.old.xmin}, xmax 0, undo none, ${M.old.tuple}`;
  }
}

// Which window the phone view frames at time t: left (leaf page, the entry, lock table, writers) or
// right (undo arena, readers, purge).
function focusAt(time) {
  const s = stateAt(time);
  const u = s.u;
  switch (s.name) {
    case "park": return u < 0.45 ? "left" : "right";
    case "view": case "purge1": case "purge2": case "end913": return "right";
    case "read1": case "read2": return u < 0.24 || u > 0.55 ? "right" : "left";
    case "read3": case "read4": return u < 0.25 ? "right" : "left";
    case "purge3": return u < 0.45 ? "right" : "left";
    default: return "left";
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
const words = byData("v");
const boxes = byData("box");
const slotEl = q("[data-slot]");
const parkEl = q("[data-park]");
const tokenEl = q("[data-token]");
const tokenText = q("[data-token-text]");
const tokenChip = q("[data-token] .vs-tok");
const lockEl = q("[data-lock]");
const rowEl = q("[data-row]");
const entryEl = q("[data-entry]");
const screenScale = (el) => {
  const m = el.getScreenCTM();
  return m ? Math.hypot(m.a, m.b) || 1 : 1;
};
const links = qa("[data-link]").map((g) => {
  const paths = [...g.querySelectorAll(".vs-draw")];
  return {
    key: g.dataset.link, g, paths, len: paths[0].getTotalLength(), head: g.querySelector("[data-head]"),
    flow: g.querySelector("[data-flow]"), fhead: g.querySelector("[data-fhead]"), last: "", lastFlow: "",
  };
});

// which parts are at full tone in each phase
const ACT = {
  idle: ["leaf", "entry", "arena"],
  lock: ["lock", "w912"], park: ["leaf", "entry", "arena", "w912"], install: ["leaf", "entry", "arena", "w912"],
  view: ["r913"], read1: ["leaf", "entry", "arena", "r913"], conflict: ["lock", "c914"], commit: ["lock", "w912"],
  read2: ["leaf", "entry", "arena", "r913"], read3: ["leaf", "entry", "r915"],
  purge1: ["purge", "arena", "r913"], end913: ["r913"], purge2: ["purge", "arena", "entry"],
  delete: ["lock", "leaf", "entry", "w916"], read4: ["leaf", "entry", "r915"], purge3: ["purge", "leaf", "entry", "r915"],
  hold: ["leaf", "arena"], reset: ["leaf", "entry", "arena"],
};

const STILL_ACT = ["leaf", "entry", "arena", "r913", "r915"];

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
const say = (el, str) => {
  if (el && el.textContent !== str) el.textContent = str;
};
// an object that rises into place as it appears
const riseIn = (el, f, by = 7) => {
  show(el, Math.min(1, f * 1.6));
  move(el, [0, 0, by * (1 - ease(f))]);
};
function drawLink(d, f, active, time) {
  const v = Math.round(f * 1000) / 1000;
  const L = v > 0 && v < 1 ? fix(d.len * screenScale(d.paths[0])) : 0;
  const key = `${v} ${L}`;
  if (key !== d.last) {
    d.last = key;
    show(d.g, v > 0 ? 1 : 0);
    d.paths.forEach((path) => {
      path.style.strokeDasharray = L ? `${L} ${L}` : "none";
      path.style.strokeDashoffset = L ? String(fix(L * (1 - v))) : "0";
    });
    show(d.head, ease((v - 0.9) / 0.1));
  }
  let dash = "none", off = "0", a = 0;
  if (active > 0 && v > 0) {
    a = active;
    if (v < 1) {
      const Lf = fix(d.len * screenScale(d.flow));
      dash = `${fix(Lf * v)} ${fix(Lf + 2)}`;
    } else if (!still.matches) {
      dash = "5 7";
      off = String(fix(-((time * 22) % 12)));
    }
  }
  const fk = `${a.toFixed(3)} ${dash} ${off}`;
  if (fk !== d.lastFlow) {
    d.lastFlow = fk;
    show(d.flow, a);
    d.flow.style.strokeDasharray = dash;
    d.flow.style.strokeDashoffset = off;
  }
  show(d.fhead, a * ease((v - 0.94) / 0.06));
}
// a point f (0..1, eased, by length) along a polyline of world points
function along(path, f) {
  const lens = path.slice(1).map((p, n) => Math.hypot(p[0] - path[n][0], p[1] - path[n][1], p[2] - path[n][2]));
  let left = ease(f) * lens.reduce((a, b) => a + b, 0);
  for (let n = 0; n < lens.length; n++) {
    if (left <= lens[n] || n === lens.length - 1) {
      const u = lens[n] ? Math.min(1, left / lens[n]) : 0;
      return [0, 1, 2].map((j) => path[n][j] + (path[n + 1][j] - path[n][j]) * u);
    }
    left -= lens[n];
  }
  return path[path.length - 1];
}

// wide screens: the drawing's extent; narrow: a window that follows the acting part (tau 0.3 s)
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

let lastPhase = "", lastText = "";
function draw(time) {
  const s = stateAt(time);

  Object.entries(s.hit).forEach(([key, a]) => show(hits[key], a));
  links.forEach((d) => drawLink(d, s.draw[d.key] || 0, s.flow[d.key] || 0, time));

  // the entry, the leaf page's words, the arena
  for (const key of ["xmin", "xmax", "undo", "tuple"]) say(words[key], s.entry[key]);
  say(words.count, s.count);
  say(words.free, s.freeBytes);
  say(words.freelist, s.free === "empty" ? "free list empty" : `free list ${s.free}`);
  show(slotEl, s.slot);
  const gone = s.gone;
  show(rowEl, 1 - gone);
  show(entryEl, 1 - gone);
  move(entryEl, [0, 0, 6 * gone]);

  // the transactions, the lock table, the purge thread
  for (const [key, el] of Object.entries(boxes)) {
    const b = s.box[key];
    riseIn(el, b.on, 6);
    say(words[key], b.status);
  }
  show(lockEl, s.lock.on);
  say(words.lock, s.lock.text);
  say(words.purge, s.purge);

  // what flies: the old version to slot 37, a request token to the cell or the lock table
  if (s.park !== null) {
    show(parkEl, Math.min(1, s.park * 10));
    move(parkEl, along(GEO.PARK, s.park));
  } else show(parkEl, 0);
  if (s.tok) {
    const path = GEO.TOKEN[`${s.tok.from}:${s.tok.to}`];
    // the chip is gone as it reaches the cell or the lock table, where the lit part takes over,
    // so it never sits over the leaf page's rim or the row ids at the end of its flight
    show(tokenEl, Math.min(1, s.tok.f * 8) * (1 - ease((s.tok.f - 0.8) / 0.15)));
    move(tokenEl, along(path, s.tok.f));
    say(tokenText, s.tok.label);
    // the words show where the request starts; on the way the chip is empty and see-through,
    // so it never covers a label it passes
    const away = ease((s.tok.f - 0.1) / 0.08);
    show(tokenText, 1 - away);
    show(tokenChip, 1 - 0.65 * away);
  } else show(tokenEl, 0);

  // words
  const text = readoutAt(time);
  if (text !== lastText) {
    lastText = text;
    if (readout) readout.textContent = text;
  }
  const phase = still.matches ? "still" : s.name;
  if (phase !== lastPhase) {
    lastPhase = phase;
    // reduced motion holds one frame: both readers, the leaf, the entry and the arena at full tone
    svg.dataset.act = (still.matches ? STILL_ACT : ACT[s.name]).join(" ");
    if (liveRegion && fig.contains(document.activeElement)) liveRegion.textContent = text;
  }
}

// ---------------------------------------------------------------- loop and controls
const pinned = /[#&]vs=([\d.]+)/.exec(location.hash);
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
  lastPhase = "";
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
