/* Fig. 1 on the home page: the write path, drawn as the objects involved.
   The drawing is figures/write-path.svg (the still frame, also shown as an
   <img> without script). Near the viewport this script inlines it, so the
   site's colour tokens and theme switch apply, and plays the timeline:
   two transactions, their commits, then a checkpoint. Off screen it stops;
   with reduced motion it holds the still frame. Generated from the figure
   sources (model + live layer); edit those, not this file. */
(function () {
  "use strict";
  if (!window.fetch || !("IntersectionObserver" in window)) return;
  // the home figure (#wpfig) and any docs figure frame marked data-anim="write-path"
  document.querySelectorAll('#wpfig, [data-anim="write-path"]').forEach(setup);

  function setup(fig) {
  var stage = fig.querySelector("[data-src]");
  if (!stage) return;
  function fallback() {
    if (stage.querySelector("svg, img")) return;
    var img = new Image(600, 372);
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
        stage.setAttribute("aria-label", "Write path figure. Press Space to pause or play, Right arrow for the next step.");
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

const GEO = {"P":{"origin":[337.38091807756564,181.1907306428294],"scale":1.444487960056526,"azimuth":122,"elevation":30},"WIDTH":600,"HEIGHT":372,"CROPS":{"session":[15.63,42,236,205.22],"cache":[211.74,0,236,205.22],"write":[111.21,62.43,236,205.22],"fsync":[186.64,110.9,236,205.22],"pages":[254.63,53.29,236,205.22],"copy":[209.7,26.95,236,205.22],"ckpt":[352.63,40.88,236,205.22],"wal":[159.52,94.44,236,205.22]},"PHONE_RATIO":1.15,"ST":5.2,"F":3.6986538031327023,"BUF_STRIP":[-86,-68,20],"WAL_STRIP":[-80,25,12.899999999999999],"TILES":[{"x":17.5,"z":20.4},{"x":-16.5,"z":13.4},{"x":34.5,"z":13.4}],"CHIP_FACE":-55.9,"NEW_TILES":[{"x":-17,"z":35.199999999999996},{"x":-3,"z":35.199999999999996},{"x":11,"z":35.199999999999996}],"SEG_FACE":40,"CK_H":10.4,"SWEEP_H":32,"HOP_COPY":62,"EXTENT":[9,-4.93,582,356.77]};
// The write path as one pure timeline (v3). Every pose the page draws and every word it prints comes
// from stateAt(t) and the tables below. Inlined into the page with "export " stripped.

const MODEL = {
  imageBefore: 1200,
  imageAfter: 1205,
  pages: 12,
  pageKiB: 8,
  records: [
    { lsn: 1201, txn: 7, kind: "insert", page: 2, sql: "INSERT INTO accounts" },
    { lsn: 1202, txn: 7, kind: "insert", page: 6, sql: "INSERT INTO accounts" },
    { lsn: 1203, txn: 7, kind: "commit", page: -1, sql: "COMMIT" },
    { lsn: 1204, txn: 8, kind: "update", page: 9, sql: "UPDATE accounts …" },
    { lsn: 1205, txn: 8, kind: "commit", page: -1, sql: "COMMIT" },
  ],
  // older segments in btree.wal.pages/ (never rewritten) and the one this checkpoint writes; the engine
  // names a segment by the lsn its image covers (20 digits) and a stamp, shortened here
  segments: ["…000731-…-full.seg", "…001034-….seg", "…001200-….seg"],
  segmentNew: "…001205-….seg",
};
const DIRTY = MODEL.records.filter((r) => r.page >= 0).map((r) => r.page);

// The seven steps. Each has one plain sentence and the parts that act in it; the rest dims.
// Roles: session, buffer, cache, wal, disk, pages, ckpt.
const STEPS = [
  { caption: "Transaction 7 inserts two rows: each change becomes a redo record in the append buffer, and the page it changed turns dirty in the page cache.", act: ["session", "buffer", "cache"] },
  { caption: "COMMIT adds a commit record, writes the buffered records to btree.wal in one write and calls fsync; COMMIT returns only when fsync is done.", act: ["session", "buffer", "wal", "disk"] },
  { caption: "Transaction 8 updates a row: one more record in the append buffer and one more dirty page.", act: ["session", "buffer", "cache"] },
  { caption: "Its COMMIT is written and fsynced the same way, so btree.wal now holds lsn 1201 to 1205.", act: ["session", "buffer", "wal", "disk"] },
  { caption: "A checkpoint copies only the dirty pages into a new immutable segment in btree.wal.pages/; the older segments are never rewritten.", act: ["cache", "pages"] },
  { caption: "It writes btree.wal.ckpt.tmp, an image that names every live page, and renames it to btree.wal.ckpt.", act: ["ckpt"] },
  { caption: "Then it truncates btree.wal to 0 B; on restart the engine opens the image and replays only the log written after it.", act: ["wal"] },
];

// Phases in order: [name, seconds, extra, step]. stmt/append carry the record index, write/fsync the txn.
const PHASES = [
  ["idle", 1.6, undefined, 0],
  ["stmt", 3.9, 0, 0],
  ["stmt", 4.5, 1, 0],
  ["append", 1.8, 2, 1],
  ["write", 2.0, 7, 1],
  ["fsync", 4.4, 7, 1],
  ["stmt", 4.9, 3, 2],
  ["append", 1.8, 4, 3],
  ["write", 1.9, 8, 3],
  ["fsync", 4.4, 8, 3],
  ["segment", 5.4, undefined, 4],
  ["image", 5.2, undefined, 5],
  ["truncate", 4.4, undefined, 6],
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
const PH = Object.fromEntries(PHASES.map(([name], k) => [name, k]).reverse());
const phaseOf = (name, extra) => PHASES.findIndex((p) => p[0] === name && p[2] === extra);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (v) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
// eased progress of [a, b] seconds inside phase i, at loop time t
const seg = (t, i, a, b) => (i < 0 ? 0 : ease((t - STARTS[i] - a) / (b - a)));
// a critically damped settle with time constant s: arrives without overshoot
function critStep(tau, s) {
  if (tau <= 0) return 0;
  const x = tau / s;
  return 1 - (1 + x) * Math.exp(-x);
}
// a unit step through a lightly damped spring (one small overshoot), for things that land
function springStep(tau, freq, zeta) {
  if (tau <= 0) return 0;
  const w = 2 * Math.PI * freq;
  const k = Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * tau) * (Math.cos(w * k * tau) + (zeta / k) * Math.sin(w * k * tau));
}

function phaseAt(t) {
  let i = 0;
  while (i + 1 < STARTS.length && t >= STARTS[i + 1]) i++;
  return i;
}

// the batch of records that one write carries: txn 7 = records 0..2, txn 8 = records 3..4
const BATCH = { 7: [0, 1, 2], 8: [3, 4] };
const batchOf = (n) => (n <= 2 ? 7 : 8);
const slotOf = (n) => BATCH[batchOf(n)].indexOf(n);
const bornAt = (n) => {
  const r = MODEL.records[n];
  return phaseOf(r.kind === "commit" ? "append" : "stmt", n);
};

function stateAt(time) {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const i = phaseAt(t);
  const M = MODEL;
  const step = PHASES[i][3];
  const reset = seg(t, PH.reset, 0, 0.9);

  // records: in the append buffer (drop in 0.45 s after the statement arrives), in flight during the
  // write (one write for the whole batch), on btree.wal after it, gone again at truncate
  const records = M.records.map((r, n) => {
    const born = bornAt(n);
    const w = phaseOf("write", batchOf(n));
    const drop = t < STARTS[born] ? 0 : critStep(t - STARTS[born] - 0.35, 0.09);
    const fly = t < STARTS[w] ? 0 : clamp01((t - STARTS[w] - 0.15) / 1.35);
    const inBuf = t >= STARTS[born] + 0.3 && fly <= 0 ? 1 : 0;
    const onWal = fly >= 1 ? 1 : 0;
    return { n, slot: slotOf(n), drop, inBuf, fly, onWal };
  });
  const truncate = seg(t, PH.truncate, 0.5, 1.4);

  // fsync: a sweep runs down the file onto the disk (0.15..0.75 s), then the disk lamp comes on (90 ms
  // attack) and stays until the next phase, where it only fades darker
  let sweep = -1, lamp = 0;
  PHASES.forEach(([name], k) => {
    if (name !== "fsync") return;
    const u = t - STARTS[k];
    if (u >= 0 && u < PHASES[k][1]) sweep = clamp01((u - 0.15) / 0.6);
    if (u < 0.75) return;
    const next = STARTS[k + 1];
    if (t >= next + 0.6) return;
    const on = ease((u - 0.75) / 0.09);
    const off = t >= next ? ease((t - next) / 0.5) : 0;
    lamp += on * (1 - off);
  });
  if (sweep >= 1) sweep = -1;

  // pages: dirty 1.7 s after their statement (a phone view has panned to the page cache by then), clean again once the checkpoint has copied them
  const S = PH.segment;
  const dirty = new Array(M.pages).fill(0);
  M.records.forEach((r, n) => {
    if (r.page < 0) return;
    const k = bornAt(n);
    if (t < STARTS[k]) return;
    const up = ease((t - STARTS[k] - 1.7) / 0.35);
    const c = DIRTY.indexOf(r.page);
    const down = ease((t - STARTS[S] - 1.25 - 0.45 * c - 1.25) / 0.4);
    dirty[r.page] = up * (1 - down);
  });
  // the new segment file appears (created), then each dirty page's copy flies into it
  const segNew = seg(t, S, 0.15, 0.75) * (1 - reset);
  const copies = DIRTY.map((p, c) => ({
    page: p,
    fly: t < STARTS[S] ? 0 : clamp01((t - STARTS[S] - 1.25 - 0.45 * c) / 1.3),
    show: (t >= STARTS[S] + 1.25 + 0.45 * c ? 1 : 0) * (1 - reset),
  }));

  // image: btree.wal.ckpt.tmp is written on top of the old image, then renamed over it: the old one goes
  // (unlinked by the rename) and the new one settles into its place, losing ".tmp"
  const I = PH.image;
  const tmpIn = seg(t, I, 0.2, 0.8);
  const oldOut = seg(t, I, 2.2, 2.5);
  const settle = t < STARTS[I] + 2.45 ? 0 : critStep(t - STARTS[I] - 2.45, 0.1);
  const renamed = t >= STARTS[I] + 2.45 + 0.3;
  const image = { tmpIn: tmpIn * (1 - reset), oldOut: oldOut * (1 - reset), settle, renamed };

  // the statement slip: the current transaction's statements, typed in as they arrive
  const slip = slipAt(t, i);
  return { t, i, step, records, truncate, sweep, lamp, dirty, segNew, copies, image, slip, reset };
}

function slipAt(t, i) {
  const M = MODEL;
  const lines = [];
  const typed = (k) => clamp01((t - STARTS[k] - 0.05) / 0.45);
  let head = "session";
  if (i >= PH.segment) {
    head = "session";
    lines.push({ text: "CHECKPOINT", a: typed(PH.segment) });
  } else {
    const txn = i >= phaseOf("stmt", 3) ? 8 : 7;
    head = `txn ${txn}`;
    BATCH[txn].forEach((n) => {
      const k = bornAt(n);
      if (t >= STARTS[k]) lines.push({ text: M.records[n].sql, a: typed(k) });
    });
    if (i === PH.idle) head = "session";
  }
  return { head, lines };
}

// what is happening now, in plain words, from the same instant as the pose
function readoutAt(time) {
  const s = stateAt(time);
  const M = MODEL;
  const [name, , extra] = PHASES[s.i];
  const u = s.t - STARTS[s.i];
  if (name === "stmt" || name === "append") {
    const r = M.records[extra];
    if (r.kind === "commit") return `txn ${r.txn}, commit record lsn ${r.lsn} in the append buffer`;
    return u < 1.7 ? `txn ${r.txn}, ${r.kind} record lsn ${r.lsn} in the append buffer` : `txn ${r.txn}, lsn ${r.lsn} buffered, page ${r.page} dirty`;
  }
  if (name === "write") return `txn ${extra}, ${BATCH[extra].length} records written to btree.wal`;
  if (name === "fsync") return u < 0.75 ? `txn ${extra}, fsync btree.wal` : `txn ${extra}, fsync done, COMMIT returned`;
  if (name === "segment") return `checkpoint, pages ${DIRTY.join(", ")} written to a new segment`;
  if (name === "image") return s.image.renamed ? "checkpoint, renamed to btree.wal.ckpt" : "checkpoint, btree.wal.ckpt.tmp written";
  if (name === "truncate") return u < 0.5 ? "checkpoint, truncate btree.wal" : "checkpoint, btree.wal truncated to 0 B";
  if (name === "reset") return `restart replays only the log after lsn ${M.imageAfter}`;
  return `image covers lsn ${M.imageBefore}, btree.wal is 0 B`;
}

// the size line on btree.wal
function walSizeAt(time) {
  const s = stateAt(time);
  const n = s.records.filter((r) => r.onWal).length;
  if (s.truncate > 0.5 || n === 0) return "0 B";
  return `${n} records`;
}

// where a phone-sized view looks at this instant (a key of the crops table)
function focusAt(time) {
  const s = stateAt(time);
  const [name] = PHASES[s.i];
  const u = s.t - STARTS[s.i];
  if (name === "idle") return "session";
  if (name === "stmt") return u < 1.05 ? "session" : "cache";
  if (name === "append") return "session";
  if (name === "write") return "write";
  if (name === "fsync") return "fsync";
  if (name === "segment") return u < 1.2 ? "pages" : "copy";
  if (name === "image") return "ckpt";
  return "wal";
}

const stepLabel = (step) => `${step + 1} / ${STEPS.length}`;
const stepWords = (step) => `Step ${stepLabel(step)}. ${STEPS[step].caption}`;

const P = GEO.P;
const q = (s) => svg.querySelector(s);
const qa = (s) => [...svg.querySelectorAll(s)];
const readout = fig.querySelector("[data-readout]");
const stepEl = fig.querySelector("[data-step]");
const captionEl = fig.querySelector("[data-caption]");
const liveRegion = fig.querySelector("[data-live]");
const stepItems = [...fig.querySelectorAll("[data-steps] li")];
const playBtn = fig.querySelector("[data-play]");
const nextBtn = fig.querySelector("[data-next]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 640px)");

const sqlEls = qa("[data-sql]");
const slipHead = q("[data-slip-head]");
const bufEls = qa("[data-buf]");
const walEls = qa("[data-wal]");
const flyEls = qa("[data-fly]");
const copyEls = qa("[data-copy]");
const dirtyEls = Object.fromEntries(qa("[data-dirty]").map((el) => [el.dataset.dirty, el]));
const segNew = q("[data-segnew]");
const ckOld = q("[data-ckold]");
const ckTmp = q("[data-cktmp]");
const ckTmpName = ckTmp.querySelector("[data-ckname]");
const walSize = q("[data-walsize]");
const sweep = q(".nb-sweep");
const sweepRect = q("[data-sweep]");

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
  if (el.textContent !== s) el.textContent = s;
};

// a lift, travel and drop: straight up to `top`, across, straight down onto the target
function hop(from, delta, f, top) {
  const lift = ease(f / 0.28), travel = ease((f - 0.22) / 0.56), drop = ease((f - 0.72) / 0.28);
  const z0 = from[2], z1 = from[2] + delta[2];
  const z = z0 + (top - z0) * lift - (top - z1) * drop;
  return [delta[0] * travel, delta[1] * travel, z - z0];
}

// narrow screens: the view box follows the acting objects (exponential follow, tau 0.3 s)
// wide screens: the drawing cropped to its own extent (it sits on the page, not in a card)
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
  // statement slip
  setText(slipHead, s.slip.head);
  sqlEls.forEach((el, j) => {
    const line = s.slip.lines[j];
    setText(el, line ? line.text.slice(0, Math.ceil(line.text.length * line.a)) : "");
  });
  // append buffer: each slot shows the record of the current batch that sits there
  const batch = s.i >= PHASES.findIndex((p) => p[0] === "stmt" && p[2] === 3) && s.i < PH.segment ? BATCH[8] : BATCH[7];
  bufEls.forEach((el, j) => {
    const n = batch[j];
    const r = n === undefined ? null : s.records[n];
    if (!r || !r.inBuf) return show(el, 0);
    const rec = MODEL.records[n];
    setText(el.querySelector("[data-lsn]"), `lsn ${rec.lsn}`);
    setText(el.querySelector("[data-kind]"), rec.kind);
    el.firstElementChild.classList.toggle("nb-commit", rec.kind === "commit");
    show(el, Math.min(1, r.drop * 1.6));
    move(el, [0, 0, 7 * (1 - r.drop)]);
  });
  // one write carries the batch from the buffer onto btree.wal
  const from = [GEO.BUF_STRIP[0], GEO.BUF_STRIP[1], GEO.BUF_STRIP[2]];
  flyEls.forEach((el, j) => {
    const n = batch[j];
    const r = n === undefined ? null : s.records[n];
    if (!r || r.fly <= 0 || r.fly >= 1) return show(el, 0);
    const rec = MODEL.records[n];
    setText(el.querySelector("[data-lsn]"), `lsn ${rec.lsn}`);
    setText(el.querySelector("[data-kind]"), rec.kind);
    el.firstElementChild.classList.toggle("nb-commit", rec.kind === "commit");
    const delta = [GEO.WAL_STRIP[0] - from[0], GEO.WAL_STRIP[1] - from[1], GEO.WAL_STRIP[2] + n * GEO.ST - (from[2] + j * GEO.ST)];
    const top = Math.max(from[2], GEO.WAL_STRIP[2] + n * GEO.ST) + 12 + j * GEO.ST;
    show(el, 1);
    move(el, hop([0, 0, from[2] + j * GEO.ST], delta, r.fly, top));
  });
  walEls.forEach((el, n) => {
    show(el, s.records[n].onWal * (1 - s.truncate));
    move(el, [0, 0, 5 * s.truncate]);
  });
  setText(walSize, walSizeAt(time));
  // fsync: the sweep runs down the file onto the disk, then the lamp
  if (s.sweep >= 0) {
    show(sweep, Math.min(1, Math.sin(Math.PI * s.sweep) * 1.4));
    sweepRect.setAttribute("y", fix(s.sweep * (GEO.SWEEP_H + 2) - 2));
  } else show(sweep, 0);
  stage.style.setProperty("--nb-lamp", s.lamp.toFixed(3));
  // pages
  for (const p in dirtyEls) show(dirtyEls[p], s.dirty[p]);
  show(segNew, s.segNew);
  move(segNew, [0, 0, 9 * (1 - s.segNew)]);
  copyEls.forEach((el, c) => {
    const cp = s.copies[c];
    show(el, cp.show);
    el.firstElementChild.classList.toggle("nb-dirty", cp.fly < 1);
    const t0 = GEO.TILES[c], t1 = GEO.NEW_TILES[c];
    const delta = [t1.x - t0.x, GEO.SEG_FACE - GEO.CHIP_FACE, t1.z - t0.z];
    move(el, hop([0, 0, t0.z], delta, cp.fly, GEO.HOP_COPY));
  });
  // image
  show(ckOld, 1 - s.image.oldOut);
  show(ckTmp, s.image.tmpIn);
  move(ckTmp, [0, 0, 8 * (1 - s.image.tmpIn) - GEO.CK_H * s.image.settle]);
  setText(ckTmpName, s.image.renamed ? "btree.wal.ckpt" : "btree.wal.ckpt.tmp");
  // words
  const text = readoutAt(time);
  if (text !== lastText) {
    lastText = text;
    if (readout) readout.textContent = text;
  }
  if (s.step !== lastStep) {
    lastStep = s.step;
    svg.dataset.act = STEPS[s.step].act.join(" ");
    if (stepEl) stepEl.textContent = `Step ${stepLabel(s.step)}`;
    if (captionEl) captionEl.textContent = STEPS[s.step].caption;
    stepItems.forEach((li, n) => li.classList.toggle("on", n === s.step));
    if (liveRegion && fig.contains(document.activeElement)) liveRegion.textContent = stepWords(s.step);
  }
  return s.step;
}

// ---------------------------------------------------------------- loop and controls
const STILL_AT = STARTS[PHASES.findIndex((p) => p[0] === "fsync")] + 2.0; // reduced motion: txn 7 durable
const pinned = /^#t=([\d.]+)/.exec(location.hash);
let clock = pinned ? Number(pinned[1]) : still.matches ? STILL_AT : 0;
let playing = !still.matches && !pinned;
let stopAt = Infinity;
let frame = 0, last = 0, visible = false, viewMoving = true;
const speed = () => (1);
const label = () => {
  if (playBtn) playBtn.textContent = playing ? "Pause" : "Play";
};
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  if (playing) {
    clock += dt * speed();
    if (clock >= stopAt) {
      clock = stopAt;
      playing = false;
      stopAt = Infinity;
      label();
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
  label();
  run();
};
// Next step: play on to the end of the current step (or of the next one, if this one is done)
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
  label();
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
playBtn?.addEventListener("click", toggle);
nextBtn?.addEventListener("click", next);
// No visible buttons: a click on the drawing pauses or plays it, as Space does when it has focus.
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
  label();
  draw(clock);
  run();
});
narrow.addEventListener?.("change", () => {
  viewMoving = true;
  run();
});
label();
draw(clock);
follow(clock, 0, true);


  }
  }
})();
