/* The Storage drawing on the home page: one table's B-link tree drawn as
   its pages. The drawing is figures/storage.svg (the still frame, also shown
   as an <img> without script). Near the viewport this script inlines it, so
   the site's colour tokens and theme switch apply, and plays the timeline: a
   lookup, inserts, a split and a reader following the right link, an update,
   a delete and purge, then a row large enough for an overflow chain. Off
   screen it stops; with reduced motion it holds the still frame. Click or
   Space pauses. Generated from the figure sources (model + live layer); edit
   those, not this file. */
(function () {
  "use strict";
  if (!window.fetch || !("IntersectionObserver" in window)) return;
  // the home figure (#stfig) and any docs figure frame marked data-anim="storage"
  document.querySelectorAll('#stfig, [data-anim="storage"]').forEach(setup);

  function setup(fig) {
  var stage = fig.querySelector("[data-src]");
  if (!stage) return;
  function fallback() {
    if (stage.querySelector("svg, img")) return;
    var img = new Image(600, 368);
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
        stage.setAttribute("aria-label", "Storage figure. Press Space to pause or play, Right arrow for the next step.");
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

const GEO = {"P":{"origin":[113.52108238345556,135.67037056498984],"scale":1.059675931596806,"azimuth":62,"elevation":30},"WIDTH":600,"HEIGHT":368,"CROPS":{"top":[130.51,-1.36,252.68,219.73],"mid":[172.18,110.43,216.63,188.37],"leaf":[177.79,114.82,311.44,270.82],"split":[177.79,119.43,329.05,286.13],"midsplit":[177.79,84.33,329.05,286.13],"update":[177.79,-3.18,411.99,358.25],"chain":[314.58,129.24,242.05,210.48],"stub":[181.21,78.67,358.36,311.62]},"EXTENT":[3.11,2,593.79,364],"ROUTES":{"probe":[{"pts":[[41.9,34.8,119.60000000000001]]},{"link":"rootRm"},{"pts":[[132.9,82.8,71.60000000000001]]},{"link":"intOld"},{"pts":[[183.04744891716626,118.19999999999999,25.000000000000004],[183.04744891716626,118.19999999999999,22.200000000000003]]}],"chase":[{"pts":[[132.9,82.8,71.60000000000001]]},{"link":"intOld"},{"pts":[[191.16,138.2,21.400000000000002],[191.16,138.2,5.3],[170.79999999999998,138.2,5.3]]},{"link":"leafRl"},{"pts":[[267.3163832130185,118.19999999999999,25.000000000000004],[267.3163832130185,118.19999999999999,22.200000000000003]]}],"snapshot":[{"pts":[[183.04744891716626,118.19999999999999,23.000000000000004]]},{"link":"undo"}]},"LINKS":{"rootSep":[[44.8,34.8,114.60000000000001],[44.8,34.8,117.60000000000001],[44.8,45.6,117.60000000000001],[35,45.6,117.60000000000001],[35,45.6,78.5],[100,45.6,78.5],[100,51.300000000000004,78.5],[100,51.300000000000004,74]],"rootRm":[[41.9,34.8,114.60000000000001],[41.9,34.8,121.60000000000001],[230,34.8,121.60000000000001],[230,45.6,121.60000000000001],[230,45.6,78.5],[230,45.6,78.5],[230,51.300000000000004,78.5],[230,51.300000000000004,74]],"leftRl":[[40.800000000000004,88,51.3],[40.800000000000004,89.8,51.3],[40.800000000000004,89.8,46.9],[129.6,89.8,46.9]],"next":[[334.76,84,72.30000000000001],[334.76,86,72.30000000000001],[334.76,86,64.4]],"intSep":[[214.6056215554195,82.8,68.60000000000001],[214.6056215554195,82.8,71.60000000000001],[214.6056215554195,93.6,71.60000000000001],[125,93.6,71.60000000000001],[125,93.6,32.5],[67,93.6,32.5],[67,99.3,32.5],[67,99.3,28]],"intOld":[[132.9,82.8,68.60000000000001],[132.9,82.8,75.60000000000001],[242,82.8,75.60000000000001],[242,93.6,75.60000000000001],[242,93.6,32.5],[197,93.6,32.5],[197,99.3,32.5],[197,99.3,28]],"intNewSep":[[217.5056215554195,82.8,68.60000000000001],[217.5056215554195,82.8,71.60000000000001],[245,82.8,71.60000000000001],[245,93.6,71.60000000000001],[245,93.6,32.5],[197,93.6,32.5],[197,99.3,32.5],[197,99.3,28]],"intNew":[[132.9,82.8,68.60000000000001],[132.9,82.8,75.60000000000001],[251.8,82.8,75.60000000000001],[251.8,93.6,75.60000000000001],[251.8,93.6,32.5],[327,93.6,32.5],[327,99.3,32.5],[327,99.3,28]],"prevRl":[[40.800000000000004,136,5.3],[40.800000000000004,137.8,5.3],[40.800000000000004,137.8,0.9],[129.6,137.8,0.9]],"leafRl":[[170.79999999999998,136,5.3],[170.79999999999998,137.8,5.3],[170.79999999999998,137.8,0.9],[259.6,137.8,0.9]],"stub":[[274.582766426037,118.19999999999999,21.000000000000004],[274.582766426037,118.19999999999999,38],[257.6,118.19999999999999,38],[257.6,94.6,38],[257.6,94.6,77.12],[257.6,85.2,77.12],[259.6,85.2,77.12]],"undo":[[345.09999999999997,118.99999999999999,55],[345.09999999999997,118.99999999999999,118.3],[345.09999999999997,-6.4,118.3],[323,-6.4,118.3],[323,-12.1,118.3]]},"TOK_LIFT":1.2,"CELL_W":11.43276642603695,"PEND_WAIT":[-15.672335739630512,0,14],"VER_FROM":[-139.95255108283374,130.6,-92.8]};
// Storage, as one pure timeline. Every pose the page draws and every word it prints comes from
// stateAt(t) and the tables below. Inlined into the page with "export " stripped.
//
// Numbers (consistent across steps; checked against nusadb-btree, see STATE.md "Storage figure"):
// a leaf entry is row_id u64 + len u16 + value; the value is the 24-byte version header + tuple.
// With 766-byte tuples an entry is 10 + 24 + 766 = 800 bytes, so an 8,192-byte leaf (19-byte header,
// 8,173 bytes for entries) holds 10 of them with 173 bytes free; the 11th does not fit and the leaf
// splits. Ten rows a leaf is what lets every entry show as its own cell at page scale.

const MODEL = {
  page: 8192,
  leafHeader: 19,
  capacity: 8173, // LEAF_CAPACITY = PAGE_SIZE - 19
  entry: 800, // row_id 8 + len 2 + header 24 + tuple 766
  len: 790, // the len field: header + tuple
  tuple: 766,
  sep: 16, // an interior entry: separator u64 + child u64
  root: { id: 564, sep: 3901, child: 3, rightmost: 563, count: 1 },
  left: { id: 3, link: 563, high: 3901, count: 389, rightmost: 836 },
  interior: { id: 563, count: 344, sep: [7331, 1178], last: [7341, 1179], rightmost: 1180 },
  prev: { id: 1179, link: 1180, high: 7341, count: 10, first: 7331 },
  leaf: { id: 1180, count: 8, first: 7341 },
  right: { id: 1214 },
  row: 7345, // looked up, updated, deleted: the fifth entry of page 1180
  rowIndex: 4,
  xmin: 880, // the transaction that wrote row 7345's current version
  inserts: [7349, 7350],
  split: 7351,
  txnInsert: 907,
  txnUpdate: 912,
  txnOld: 909, // a snapshot taken before 912 committed
  txnDelete: 915,
  slot: 37, // undo arena slot the old version is parked in
  slots: [36, 37, 38],
  big: { row: 7352, txn: 920, value: 16000, chain: [1215, 1216], used: [8181, 7795], stub: 36, lenField: "0x8024" },
};
// a chained value: the leaf keeps a 36-byte stub (24-byte header, u32 total, u64 first page), so the
// entry is 10 + 36 bytes; the other 15,976 bytes fill chain pages of 8,181 payload bytes each
const freeAt = (count) => MODEL.capacity - count * MODEL.entry;

// The seven steps. Each has a short title, one plain sentence, and the parts that act in it; the rest dims.
// Roles: root, interior, leaf, right, entry, arena, chain.
const STEPS = [
  {
    title: "A lookup ends at the leaf",
    caption: "get(7345) reads root page 564, interior page 563 and leaf page 1180, and stops there: the leaf entry is the row, its 24-byte version header (xmin, xmax, undo) in front of the tuple bytes.",
    act: ["root", "interior", "leaf", "entry"],
  },
  {
    title: "Inserts fill the leaf",
    caption: "Row ids only grow, so transaction 907's rows 7349 and 7350 go to the end of the rightmost leaf: count 10, 173 bytes free.",
    act: ["leaf"],
  },
  {
    title: "The leaf splits",
    caption: "Row 7351 needs 800 bytes and does not fit. New page 1214 takes it and is written first; then page 1180 gets right_link 1214 and high_key 7351.",
    act: ["leaf", "right"],
  },
  {
    title: "A reader follows the right link",
    caption: "A lookup of 7351 that read page 563 before the split was published reaches page 1180, finds the key at or past high_key, and follows right_link to page 1214 instead of starting over. Then page 563 gets the separator.",
    act: ["interior", "leaf", "right"],
  },
  {
    title: "An update keeps the old version",
    caption: "Transaction 912 updates row 7345: the old version goes to slot 37 of the undo arena, then the leaf entry gets xmin 912 and undo 37. A snapshot that cannot see 912 reads slot 37.",
    act: ["leaf", "entry", "arena"],
  },
  {
    title: "A delete, then purge",
    caption: "Transaction 915 sets xmax in place. Once no snapshot can still see the row, purge removes it from the leaf and frees slot 37.",
    act: ["leaf", "entry", "arena"],
  },
  {
    title: "A large row goes to an overflow chain",
    caption: "Transaction 920 inserts row 7352, 16,000 bytes. Overflow pages take all but its first 24 bytes, written last page first; then page 1214 gets a 46-byte stub: those 24 header bytes, the total and the first page, 1215.",
    act: ["right", "entry", "chain"],
  },
];

// Phases in order: [name, seconds, extra, step].
const PHASES = [
  ["idle", 1.4, undefined, 0],
  ["descend", 7.2, undefined, 0],
  ["read", 3.6, undefined, 0],
  ["insert", 3.0, 0, 1],
  ["insert", 3.0, 1, 1],
  ["nofit", 3.0, undefined, 2],
  ["newpage", 3.8, undefined, 2],
  ["relink", 3.4, undefined, 2],
  ["chase", 7.0, undefined, 3],
  ["publish", 3.8, undefined, 3],
  ["park", 4.0, undefined, 4],
  ["install", 2.8, undefined, 4],
  ["oldread", 4.4, undefined, 4],
  ["delete", 3.0, undefined, 5],
  ["purge", 4.4, undefined, 5],
  ["rest", 1.0, undefined, 5],
  ["chain", 5.0, undefined, 6],
  ["stub", 4.0, undefined, 6],
  ["hold", 2.6, undefined, 6],
  ["reset", 1.4, undefined, 6],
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
const INSERT_AT = [0, 1].map((n) => PHASES.findIndex((p) => p[0] === "insert" && p[2] === n));

const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
function phaseAt(t) {
  for (let i = PHASES.length - 1; i >= 0; i--) if (t >= STARTS[i]) return i;
  return 0;
}
// progress through the phase `i` at time t: 0 before it, 1 after it
const through = (i, t) => clamp((t - STARTS[i]) / PHASES[i][1]);
// a pulse that rises over a..a+r and falls over b..b+r (phase fractions)
const pulse = (u, a, b, r = 0.06) => ease((u - a) / r) * (1 - ease((u - b) / r));

// The whole picture at time t. Opacities and progress values are 0..1.
function stateAt(time) {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const i = phaseAt(t);
  const u = through(i, t);
  const s = {
    t, i, u, step: PHASES[i][3],
    // a probe or snapshot token travelling one of the routes (GEO.ROUTES), f = 0..1 along it
    token: { show: 0, route: "probe", f: 0, label: "" },
    hit: { rootRm: 0, intRm: 0, row: 0, hk: 0, right: 0, slot: 0, rl: 0, count: 0, intCount: 0, rightCount: 0 },
    calloutA: 0, // the entry of row 7345, open over its cell
    calloutB: 0, // the stub of row 7352, open over its cell
    ins: [0, 0], // cells of rows 7349 and 7350 sliding into page 1180
    pending: 0, // row 7351 waiting over the 173 free bytes
    pendingFly: 0, // and its move onto page 1214
    right: 0, // page 1214 rising
    relink: 0, // right_link arrow drawing itself; right_link and high_key set past 0.5
    published: 0, // separator cell dropping into page 563; rightmost pointer moves to 1214
    parkFly: 0, // the old version moving to slot 37
    parked: 0, // slot 37 holds it
    installed: 0, // entry carries xmin 912, undo 37
    deleted: 0, // xmax 915 stamped
    purged: 0, // row 7345's cell leaves, the cells after it close up, slot 37 frees
    chain: [0, 0], // overflow pages 1215, 1216 rising (1216 first)
    next: 0, // 1215's next arrow to 1216
    stub: 0, // stub cell sliding into page 1214
    stubLink: 0, // the stub's link to page 1215 drawing itself
    undo: 0, // the entry's undo pointer to slot 37 drawing itself (step 5); undoGone fades it at purge
    undoGone: 0,
    // links that are active now (0..1): their bright copy shows, grows with a token riding them, then a
    // dash flows along them. Keys: rootRm, rootSep, intOld, intSep, intNewSep, intNew, leftRl, prevRl,
    // leafRl, undo, next, stub.
    flow: {},
    fade: 1,
  };
  const at = (name) => (i === PH[name] ? u : i > PH[name] ? 1 : 0);
  s.ins = INSERT_AT.map((k) => (i > k ? 1 : i === k ? ease((u - 0.1) / 0.55) : 0));
  if (INSERT_AT.includes(i)) s.hit.count = pulse(u, 0.55, 0.9);

  // step 1: get(7345) goes root, interior, leaf; the cell lights; its entry opens over it
  if (i === PH.descend) {
    s.token.show = ease(u / 0.06) * (1 - ease((u - 0.84) / 0.08));
    s.token.label = `get(${MODEL.row})`;
    s.token.route = "probe";
    s.token.f = ease((u - 0.08) / 0.72);
    s.hit.rootRm = pulse(u, 0.06, 0.34);
    s.hit.intRm = pulse(u, 0.4, 0.62);
    s.hit.row = ease((u - 0.78) / 0.06);
    s.calloutA = ease((u - 0.84) / 0.14);
  }
  if (i === PH.descend) s.flow = { rootRm: 1, intOld: 1 };
  if (i === PH.read) {
    s.hit.row = 1 - ease((u - 0.8) / 0.2);
    s.calloutA = 1 - ease((u - 0.8) / 0.2);
    const off = 1 - ease((u - 0.6) / 0.4);
    s.flow = { rootRm: off, intOld: off };
  }

  // step 3: the split. Row 7351 waits over the free bytes it does not fit, 1214 rises, the row moves
  if (i === PH.nofit) s.pending = ease(u / 0.35);
  if (i === PH.newpage) {
    s.pending = 1;
    s.right = ease(u / 0.4);
    s.pendingFly = ease((u - 0.42) / 0.5);
  }
  if (i > PH.newpage) (s.right = 1), (s.pendingFly = 1), (s.pending = 1);
  s.relink = at("relink") > 0 ? ease(at("relink") / 0.7) : 0;
  if (i === PH.relink) {
    s.hit.rl = pulse(u, 0.4, 0.9);
    s.hit.hk = pulse(u, 0.4, 0.9);
    s.flow = { leafRl: ease((u - 0.72) / 0.12) };
  }

  // step 4: a reader that read page 563 before the publish reaches 1180, checks high_key, hops
  if (i === PH.chase) {
    s.token.show = ease(u / 0.05) * (1 - ease((u - 0.9) / 0.08));
    s.token.label = `get(${MODEL.split})`;
    s.token.route = "chase";
    s.token.f = ease((u - 0.06) / 0.8);
    s.hit.intRm = pulse(u, 0.02, 0.24);
    s.hit.hk = pulse(u, 0.4, 0.62);
    s.hit.right = ease((u - 0.84) / 0.06);
    s.flow = { intOld: 1, leafRl: 1 };
  }
  s.published = at("publish") > 0 ? ease(at("publish") / 0.65) : 0;
  if (i === PH.publish) {
    s.hit.right = 1 - ease(u / 0.25);
    s.hit.intCount = pulse(u, 0.5, 0.9);
    const on = ease((u - 0.68) / 0.1) * (1 - ease((u - 0.9) / 0.1));
    s.flow = { intOld: 1 - ease(u / 0.3), leafRl: 1 - ease((u - 0.2) / 0.3), intNewSep: on, intNew: on };
  }

  // step 5: the update parks the old version in slot 37, installs the new one; an old snapshot reads it
  if (i === PH.park) {
    s.calloutA = ease(u / 0.2);
    s.hit.row = ease(u / 0.2);
    s.parkFly = ease((u - 0.24) / 0.62);
    s.parked = s.parkFly >= 0.999 ? 1 : 0;
  }
  if (i > PH.park) (s.parkFly = 1), (s.parked = 1);
  s.installed = at("install") > 0 ? ease(at("install") / 0.5) : 0;
  if (i > PH.park && i < PH.purge) (s.calloutA = 1), (s.hit.row = 1);
  // the entry's undo pointer: drawn as the entry gets undo 37, gone with slot 37 at purge
  s.undo = at("install") > 0 ? ease((at("install") - 0.3) / 0.6) : 0;
  if (i === PH.oldread) {
    s.flow = { undo: 1 - ease((u - 0.86) / 0.14) };
    s.token.show = ease(u / 0.08) * (1 - ease((u - 0.9) / 0.1));
    s.token.label = `txn ${MODEL.txnOld}`;
    s.token.route = "snapshot";
    s.token.f = ease((u - 0.1) / 0.5);
    s.hit.slot = ease((u - 0.56) / 0.08);
  }

  // step 6: delete stamps xmax, purge removes the row and frees the slot
  s.deleted = at("delete") > 0 ? ease(at("delete") / 0.5) : 0;
  s.purged = at("purge") > 0 ? ease((at("purge") - 0.2) / 0.55) : 0;
  if (i === PH.purge) {
    s.calloutA = 1 - ease((u - 0.2) / 0.2);
    s.hit.row = 1 - ease((u - 0.2) / 0.2);
    s.hit.count = pulse(u, 0.62, 0.92);
  }
  // purge frees slot 37: the pointer into it fades with the open entry it starts from
  if (i >= PH.purge) s.undoGone = ease((at("purge") - 0.2) / 0.2);

  // step 7: the chain is written last page first (1216, then 1215), then the stub is published
  if (i === PH.chain) {
    s.chain = [ease((u - 0.46) / 0.3), ease((u - 0.06) / 0.3)];
    s.next = ease((u - 0.78) / 0.18);
  }
  if (i > PH.chain) (s.chain = [1, 1]), (s.next = 1);
  if (i === PH.stub) {
    s.stub = ease(u / 0.36);
    s.stubLink = ease((u - 0.34) / 0.3);
    s.flow = { stub: ease((u - 0.66) / 0.1), next: ease((u - 0.66) / 0.1) };
    s.calloutB = ease((u - 0.6) / 0.2);
    s.hit.rightCount = pulse(u, 0.28, 0.7);
  }
  if (i > PH.stub) (s.stub = 1), (s.stubLink = 1), (s.calloutB = 1);
  if (i === PH.hold) s.flow = { stub: 1, next: 1 };

  // reset: the changes fade out, then the drawing is back at its first state
  if (i === PH.reset) {
    s.fade = 1 - ease(u / 0.5);
    s.calloutB = s.fade;
    if (u >= 0.5) Object.assign(s, { undo: 0, undoGone: 0, fade: 1, ins: [0, 0], right: 0, relink: 0, published: 0, parkFly: 0, parked: 0, installed: 0, deleted: 0, purged: 0, pending: 0, pendingFly: 0, chain: [0, 0], next: 0, stub: 0, stubLink: 0, calloutA: 0, calloutB: 0 });
  }
  return s;
}

// What the readout prints at time t (one line, mono).
function readoutAt(time) {
  const s = stateAt(time);
  const M = MODEL;
  const name = PHASES[s.i][0];
  switch (name) {
    case "idle": return `table accounts: root page ${M.root.id}`;
    case "descend": return `get(${M.row}): page ${M.root.id}, ${M.interior.id}, ${M.leaf.id}`;
    case "read": return `row ${M.row}: len ${M.len}, xmin ${M.xmin}, xmax 0`;
    case "insert": {
      const n = PHASES[s.i][2];
      const count = M.leaf.count + n + 1;
      return `txn ${M.txnInsert} inserts row ${M.inserts[n]}: count ${count}, ${freeAt(count)} B free`;
    }
    case "nofit": return `row ${M.split} needs ${M.entry} B, ${freeAt(10)} B free: split`;
    case "newpage": return `page ${M.right.id} written first: row ${M.split}`;
    case "relink": return `page ${M.leaf.id}: right_link ${M.right.id}, high_key ${M.split}`;
    case "chase": return s.u < 0.36 ? `get(${M.split}) read page ${M.interior.id} before the publish` : `${M.split} is not below high_key ${M.split}: right_link ${M.right.id}`;
    case "publish": return `page ${M.interior.id}: separator ${M.split}, rightmost_child ${M.right.id}`;
    case "park": return `txn ${M.txnUpdate} updates row ${M.row}: old version to undo slot ${M.slot}`;
    case "install": return `row ${M.row}: xmin ${M.txnUpdate}, undo ${M.slot}`;
    case "oldread": return `txn ${M.txnOld}'s snapshot reads the version in slot ${M.slot}`;
    case "delete": return `txn ${M.txnDelete} deletes row ${M.row}: xmax ${M.txnDelete}`;
    case "purge": case "rest": return `purge removes row ${M.row} and frees slot ${M.slot}`;
    case "chain": {
      const n = s.u < 0.44 ? 1 : 0;
      return `txn ${M.big.txn} inserts row ${M.big.row}, ${M.big.value} B: overflow page ${M.big.chain[n]}, ${M.big.used[n]} B`;
    }
    case "stub": case "hold": return `page ${M.right.id}: row ${M.big.row}, len ${M.big.lenField}, stub to page ${M.big.chain[0]}`;
    default: return `table accounts: root page ${M.root.id}`;
  }
}
const stepLabel = (step) => `${step + 1} / ${STEPS.length}`;
const stepWords = (step) => `Step ${stepLabel(step)}. ${STEPS[step].title}. ${STEPS[step].caption}`;

// Which part the phone view frames at time t.
function focusAt(time) {
  const s = stateAt(time);
  const name = PHASES[s.i][0];
  switch (name) {
    case "descend": return s.u < 0.36 ? "top" : s.u < 0.6 ? "mid" : "leaf";
    case "read": case "insert": case "nofit": return "leaf";
    case "newpage": case "relink": return "split";
    case "chase": return s.u < 0.24 ? "mid" : "split";
    case "publish": return "midsplit";
    case "park": return s.u < 0.24 ? "leaf" : "update";
    case "install": return "leaf";
    case "oldread": return s.u < 0.16 ? "leaf" : "update";
    case "delete": case "purge": case "rest": return "leaf";
    case "chain": return "chain";
    case "stub": case "hold": return "stub";
    default: return "top";
  }
}

const P = GEO.P;
const q = (s) => svg.querySelector(s);
const qa = (s) => [...svg.querySelectorAll(s)];
const readout = fig.querySelector("[data-readout]");
const stepItems = [...fig.querySelectorAll("[data-steps] li")];
const liveRegion = fig.querySelector("[data-live]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 640px)");

const token = q("[data-token]");
const tokenText = q("[data-token-text]");
const hits = Object.fromEntries(qa("[data-hit]").map((el) => [el.dataset.hit, el]));
const vals = Object.fromEntries(qa("[data-v]").map((el) => [el.dataset.v, el]));
const co = Object.fromEntries(qa("[data-co]").map((el) => [el.dataset.co, el]));
const cells = qa("[data-cell]");
const dead = q("[data-dead]");
const right = q("[data-right]");
const rightCell = q("[data-right-cell]");
const pending = q("[data-pending]");
const sepNew = q("[data-sepnew]");
const sepCap = q("[data-sepcap]");
const ptrOld = q("[data-ptr-old]");
const parked = q("[data-parked]");
const ver = q("[data-ver]");
const calloutA = q("[data-callout-a]");
const calloutB = q("[data-callout-b]");
const chainEls = qa("[data-chain]");
const nextCap = q("[data-nextcap]");
const undoCap = q("[data-undocap]");
const stub = q("[data-stub]");
const stubCap = q("[data-stubcap]");
const rlCap = q("[data-rlcap]");
// lines that draw themselves: a path and the arrow head shown when it arrives. The lines keep their
// width when the drawing scales (non-scaling stroke), so their dashes are measured on screen: the
// path's length is scaled by the current user-to-screen factor on every change.
const drawn = (sel) => {
  const g = q(sel);
  const paths = [...g.querySelectorAll(".nb-draw")];
  return { g, paths, len: paths[0].getTotalLength(), head: g.querySelector("[data-head]"), last: "" };
};
const screenScale = (el) => {
  const m = el.getScreenCTM();
  return m ? Math.hypot(m.a, m.b) || 1 : 1;
};
const rlink = drawn("[data-rlink]");
const ptrNew = drawn("[data-ptr-new]");
const ptrSep = drawn("[data-ptr-sep]");
const stubLink = drawn("[data-stub-link]");
const nextLink = drawn("[data-next-link]");
const undoLink = drawn("[data-undo-link]");
// every link's bright copy: grows with the token that rides it, then carries a flowing dash
const flows = qa("[data-link]").map((g) => ({
  key: g.dataset.link, path: g.querySelector("[data-flow]"), head: g.querySelector("[data-fhead]"), last: "",
}));
flows.forEach((f) => (f.len = f.path.getTotalLength()));

const fix = (v) => Math.round(v * 1000) / 1000;
const move = (el, by) => {
  const t = by[0] || by[1] || by[2] ? translateAlong(P, by) : "";
  if (t) el.setAttribute("transform", t);
  else el.removeAttribute("transform");
};
const show = (el, a) => {
  const v = a <= 0.001 ? "0" : a >= 0.999 ? "1" : a.toFixed(3);
  if (el.style.opacity !== v) el.style.opacity = v;
};
const setText = (el, s) => {
  if (el && el.textContent !== s) el.textContent = s;
};
function drawTo(d, f, alpha = 1) {
  const v = Math.round(f * 1000) / 1000;
  const L = v > 0 && v < 1 ? fix(d.len * screenScale(d.paths[0])) : 0;
  const key = `${v} ${L} ${alpha}`;
  if (key === d.last) return;
  d.last = key;
  show(d.g, v > 0 ? alpha : 0);
  d.paths.forEach((path) => {
    path.style.strokeDasharray = L ? `${L} ${L}` : "none";
    path.style.strokeDashoffset = L ? String(fix(L * (1 - v))) : "0";
  });
  if (d.head) show(d.head, ease((v - 0.9) / 0.1));
}
// a lift, travel and drop between two points: up to `top`, across, down
function hop(from, to, f, top) {
  const lift = ease(f / 0.3), travel = ease((f - 0.2) / 0.6), drop = ease((f - 0.7) / 0.3);
  const z = from[2] + (top - from[2]) * lift - (top - to[2]) * drop;
  return [from[0] + (to[0] - from[0]) * travel, from[1] + (to[1] - from[1]) * travel, z];
}
// Routes: legs of free points and of links the token rides (the link's line, lifted). Lengths are
// measured on screen, so a link's growing copy (a screen-space dash) keeps pace with the token.
const ROUTE = Object.fromEntries(Object.entries(GEO.ROUTES).map(([key, legs]) => {
  const pts = [], spans = {};
  const lenOf = () => {
    let total = 0;
    for (let n = 1; n < pts.length; n++) {
      const a = iso(pts[n - 1], P), b = iso(pts[n], P);
      total += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    return total;
  };
  legs.forEach((leg) => {
    if (leg.link) {
      const line = GEO.LINKS[leg.link].map((p) => [p[0], p[1], p[2] + GEO.TOK_LIFT]);
      pts.push(line[0]);
      const a = lenOf();
      pts.push(...line.slice(1));
      spans[leg.link] = [a, lenOf()];
    } else pts.push(...leg.pts);
  });
  const seg = pts.slice(1).map((p, n) => {
    const a = iso(pts[n], P), b = iso(p, P);
    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  });
  return [key, { pts, seg, spans, total: seg.reduce((x, y) => x + y, 0) }];
}));
function along(key, f) {
  const { pts, seg, total } = ROUTE[key];
  let d = clamp(f) * total;
  for (let n = 0; n < seg.length; n++) {
    if (d <= seg[n] || n === seg.length - 1) {
      const u = seg[n] ? Math.min(1, d / seg[n]) : 1;
      return pts[n].map((v, j) => v + (pts[n + 1][j] - v) * u);
    }
    d -= seg[n];
  }
  return pts[pts.length - 1];
}

// wide screens: the drawing cropped to its extent; narrow: the view follows the acting part (tau 0.3 s)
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

let lastStep = -1, lastText = "";
function draw(time) {
  const s = stateAt(time);
  const M = MODEL, fade = s.fade;

  // the token
  if (s.token.show > 0) {
    move(token, along(s.token.route, s.token.f));
    setText(tokenText, s.token.label);
  }
  show(token, s.token.show);

  // links: the active ones show their bright copy, grown as far as the token riding them has come,
  // then a dash flows along them in their direction; still and quiet otherwise
  const ride = s.token.show > 0 ? ROUTE[s.token.route] : null;
  const dist = ride ? clamp(s.token.f) * ride.total : 0;
  flows.forEach((fl) => {
    const on = (s.flow[fl.key] || 0) * fade;
    const span = ride && ride.spans[fl.key];
    const g = span ? clamp((dist - span[0]) / Math.max(1e-6, span[1] - span[0])) : 1;
    let dash = "none", off = "0";
    if (on > 0 && g > 0 && g < 1) {
      const L = fix(fl.len * screenScale(fl.path));
      dash = `${fix(L * g)} ${fix(L + 2)}`;
    } else if (on > 0 && !still.matches) {
      dash = "5 7";
      off = String(fix(-((time * 22) % 12)));
    }
    const a = on > 0 && g > 0 ? on : 0;
    const key = `${a.toFixed(3)} ${dash} ${off}`;
    if (key !== fl.last) {
      fl.last = key;
      show(fl.path, a);
      fl.path.style.strokeDasharray = dash;
      fl.path.style.strokeDashoffset = off;
    }
    show(fl.head, on * ease((g - 0.94) / 0.06));
  });
  show(hits["564-rm"], s.hit.rootRm);
  show(hits["563-rm"], s.hit.intRm);
  show(hits.row, s.hit.row * fade);
  show(hits["1180-hk"], s.hit.hk);
  show(hits["1180-rl"], s.hit.rl);
  show(hits.right, s.hit.right);
  show(hits.slot, s.hit.slot);
  show(hits["1180-count"], s.hit.count);
  show(hits["563-count"], s.hit.intCount);
  show(hits["1214-count"], s.hit.rightCount);

  // page 1180: two rows slide in; later row 7345 is marked dead, leaves, and the cells after it close up
  const close = s.purged * fade;
  cells.forEach((el, n) => {
    let z = 0, a = 1;
    if (n >= 8) {
      const f = s.ins[n - 8];
      a = Math.min(1, f * 1.8) * fade;
      z = 12 * (1 - f);
    }
    if (n === M.rowIndex) {
      a = 1 - close;
      z = -2.6 * close;
    }
    show(el, a);
    move(el, [n > M.rowIndex ? -GEO.CELL_W * close : 0, 0, z]);
  });
  show(dead, s.deleted * fade);
  const count = M.leaf.count + (s.ins[0] > 0.5 ? 1 : 0) + (s.ins[1] > 0.5 ? 1 : 0) - (s.purged > 0.5 ? 1 : 0);
  const shown = fade < 0.5 ? M.leaf.count : count;
  setText(vals["1180-count"], String(shown));
  setText(vals["1180-free"], `${freeAt(shown)} B free`);

  // the split: 1214 rises, row 7351 moves onto it, then 1180 is relinked
  show(right, s.right * fade);
  move(right, [0, 0, -7 * (1 - s.right)]);
  show(rightCell, s.pendingFly >= 0.999 ? 1 : 0);
  show(pending, s.pending * fade * (s.pendingFly >= 0.999 ? 0 : 1));
  if (s.pending > 0) {
    const w = GEO.PEND_WAIT;
    const from = [w[0], w[1], w[2] + 6 * (1 - ease(s.pending))];
    move(pending, s.pendingFly > 0 ? hop(from, [0, 0, 0], s.pendingFly, w[2] + 4) : from);
  }
  drawTo(rlink, s.relink * fade);
  show(rlCap, s.relink > 0 ? fade : 0);
  const relinked = s.relink > 0.5 && fade > 0.5;
  setText(vals["1180-rl"], relinked ? String(M.right.id) : "none");
  setText(vals["1180-hk"], relinked ? String(M.split) : "INF_KEY");

  // the publish: separator cell drops into 563, its pointer to 1180, rightmost_child moves to 1214
  const pub = s.published * fade;
  show(sepNew, Math.min(1, pub * 2));
  move(sepNew, [0, 0, 12 * (1 - ease(pub / 0.5))]);
  show(sepCap, ease((pub - 0.45) / 0.1));
  drawTo(ptrSep, ease((pub - 0.5) / 0.3));
  show(ptrOld, 1 - ease((pub - 0.45) / 0.15));
  drawTo(ptrNew, ease((pub - 0.5) / 0.5));
  const published = pub > 0.5;
  setText(vals["563-count"], String(M.interior.count + (published ? 1 : 0)));
  setText(vals["563-rm"], String(published ? M.right.id : M.interior.rightmost));

  // the update: the old version flies to slot 37; the entry gets xmin 912 and undo 37
  show(calloutA, s.calloutA);
  move(calloutA, [0, 0, -10 * (1 - ease(s.calloutA))]);
  const flying = s.parkFly > 0 && s.parkFly < 1;
  show(ver, flying ? Math.min(1, s.parkFly * 6) : 0);
  if (flying) {
    const f = GEO.VER_FROM;
    move(ver, hop(f, [0, 0, 0], s.parkFly, Math.max(f[2], 0) + 22));
  }
  show(parked, s.parked * (1 - s.purged) * fade);
  setText(co.xmin, String(s.installed > 0.5 ? M.txnUpdate : M.xmin));
  setText(co.undo, s.installed > 0.5 ? String(M.slot) : "none");
  setText(co.xmax, s.deleted > 0.5 ? String(M.txnDelete) : "0");
  const undoAlpha = (1 - s.undoGone) * fade;
  drawTo(undoLink, s.undo, undoAlpha);
  show(undoCap, s.undo > 0 ? undoAlpha : 0);

  // the overflow chain, last page first, then the stub and its link
  chainEls.forEach((el) => {
    const j = Number(el.dataset.chain);
    show(el, s.chain[j] * fade);
    move(el, [0, 0, (j === 0 ? 10 : -7) * (1 - s.chain[j])]);
  });
  drawTo(nextLink, s.next * fade);
  show(nextCap, s.next > 0 ? fade : 0);
  show(stub, Math.min(1, s.stub * 2) * fade);
  move(stub, [0, 0, 10 * (1 - s.stub)]);
  drawTo(stubLink, s.stubLink * fade);
  show(stubCap, s.stubLink > 0 ? fade : 0);
  const stubIn = s.stub > 0.5 && fade > 0.5;
  setText(vals["1214-count"], stubIn ? "2" : "1");
  setText(vals["1214-free"], `${freeAt(1) - (stubIn ? 10 + M.big.stub : 0)} B free`);
  show(calloutB, s.calloutB);
  move(calloutB, [0, 0, -10 * (1 - ease(s.calloutB))]);

  // words
  const text = readoutAt(time);
  if (text !== lastText) {
    lastText = text;
    if (readout) readout.textContent = text;
  }
  if (s.step !== lastStep) {
    lastStep = s.step;
    svg.dataset.act = STEPS[s.step].act.join(" ");
    stepItems.forEach((li, n) => li.classList.toggle("on", n === s.step));
    if (liveRegion && fig.contains(document.activeElement)) liveRegion.textContent = stepWords(s.step);
  }
  return s.step;
}

// ---------------------------------------------------------------- loop and controls
const STILL_AT = STARTS[PH.read] + 1.6; // reduced motion and no script: row 7345 read from its leaf
const pinned = /[#&]st=([\d.]+)/.exec(location.hash);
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
    draw(clock);
    follow(clock, 0, true);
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
narrow.addEventListener?.("change", () => {
  viewMoving = true;
  run();
});
draw(clock);
follow(clock, 0, true);


  }
  }
})();
