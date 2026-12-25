/* The Recovery drawing on "How NusaDB works": one database opening
   after a crash, seen from the front and above. The drawing is
   figures/recovery.svg (the still frame, also shown as an <img> without
   script). Near the viewport this script inlines it, so the site's colour
   tokens and theme switch apply, and plays the timeline: the format check,
   the checkpoint image, the log read up to a torn frame, the two replay
   passes, a prepared transaction taking its locks again and the cut. Off
   screen it stops; with reduced motion it holds the still frame. Click or
   Space pauses. Generated from the figure sources (model + live layer);
   edit those, not this file. */
(function () {
  "use strict";
  if (!window.fetch || !("IntersectionObserver" in window)) return;
  // the docs figure frame marked data-anim="recovery" (figure.fig.fig-live)
  document.querySelectorAll('[data-anim="recovery"]').forEach(setup);

  function setup(fig) {
  var stage = fig.querySelector("[data-src]");
  if (!stage) return;
  function fallback() {
    if (stage.querySelector("svg, img")) return;
    var img = new Image(600, 264);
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
        stage.setAttribute("aria-label", "Recovery figure. Press Space to pause or play, Right arrow for the next step.");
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

const GEO = {"P":{"origin":[380,301.4137304590537],"scale":1.1221173629068646,"azimuth":90,"elevation":40},"WIDTH":760,"HEIGHT":330,"CROPS":{"fmt":[53.38,76.85,270,216],"ckpt":[53.38,16,270,216],"ckptR":[315.68,16,270,216],"walL":[53.38,31.16,270,216],"walR":[223.71,20.29,270,216],"eng":[433.22,20,284.92,227.94],"locks":[433.22,20,284.92,227.94]},"EXTENT":[41.87,16,676.27,298],"PROBE":[[-235,0,0],[-188,0,0],[-134,0,0],[-85,0,0],[-36,0,0],[13,0,0],[57,0,0]],"LINKS":{"bus":[[113.4,-126,0],[119.5,-126,0],[119.5,-160,0],[125.6,-160,0]],"e2lk":[[176,-147.6,0],[176,-108.8,0]]}};
// Recovery, as one pure timeline. Every pose the page draws and every word it prints comes from
// stateAt(t) and the tables below. Inlined into the page with "export " stripped.
//
// The scene is the server board at start, after a crash. The log's frames are the same illustrative
// ones the Log records figure draws (lsn 1203 to 1208, txns 903 to 906, 1208 torn), so the two
// figures agree. Sources for every step: STATE.md "Recovery figure".

const MODEL = {
  format: 3, // ENCRYPTED_FORMAT_VERSION: the Log records frames are sealed, so the directory is format 3
  covered: 1202, // the image covers up to here; the log starts at 1203 (a checkpoint empties it)
  prepared: 901, // its prepare records ride in the image, after the committed state
  committed: [904, 905],
  applied: [1204, 1206],
  skipped: 1203,
  next: 1208, // the writer resumes at the last good lsn + 1
  // btree.wal as it stands at start
  strip: [
    { lsn: 1203, kind: "put", txn: 903 },
    { lsn: 1204, kind: "put", txn: 904 },
    { lsn: 1205, kind: "commit", txn: 904 },
    { lsn: 1206, kind: "put", txn: 905 },
    { lsn: 1207, kind: "commit", txn: 905 },
    { lsn: 1208, kind: "put", txn: 906, torn: true },
  ],
};

const STEPS = [
  {
    title: "Check the data format",
    caption: "btree.wal.format says data format 3. A newer format would be refused with every file untouched; an older one would be upgraded first.",
    act: ["fmt", "eng"],
  },
  {
    title: "Open the checkpoint image",
    caption: "btree.wal.ckpt is read: the header with the position it covers, lsn 1202, the names of the page segments, the page directory and the logical records. No page is read.",
    act: ["ckpt", "pages", "eng"],
  },
  {
    title: "Read the log after the image",
    caption: "The reader checks btree.wal frame by frame from lsn 1203. Frame 1208 is shorter than its length field says: a torn tail, so the durable prefix ends after lsn 1207.",
    act: ["wal", "reader", "eng"],
  },
  {
    title: "First pass: collect the commits",
    caption: "Transactions 904 and 905 have a commit marker in the prefix. Transaction 903 has none.",
    act: ["wal", "reader", "ckpt", "eng"],
  },
  {
    title: "Second pass: re-apply in log order",
    caption: "The image's records apply first, then lsn 1204 and 1206. Lsn 1203 belongs to 903 and is skipped; nothing is undone.",
    act: ["wal", "reader", "ckpt", "eng"],
  },
  {
    title: "Prepared transactions get their locks back",
    caption: "Transaction 901 was prepared before the checkpoint. It takes its locks again and waits for COMMIT PREPARED or ROLLBACK PREPARED.",
    act: ["ckpt", "locks", "eng"],
  },
  {
    title: "The torn tail is cut off",
    caption: "The file is cut after lsn 1207 and synced before anything is appended. The next record gets lsn 1208.",
    act: ["wal", "eng"],
  },
];

// Phases in order: [name, seconds, step].
const PHASES = [
  ["idle", 1.6, 0],
  ["format", 3.6, 0],
  ["header", 2.8, 1],
  ["names", 2.6, 1],
  ["dir", 2.8, 1],
  ["records", 2.6, 1],
  ["scan", 7.6, 2],
  ["pass1", 5.6, 3],
  ["pass2", 6.8, 4],
  ["prepared", 4.6, 5],
  ["cut", 3.6, 6],
  ["hold", 2.2, 6],
  ["reset", 1.6, 6],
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
const LINK_KEYS = ["bus", "e2lk"];
const SECTIONS = ["hdr", "names", "dir", "recs", "prep"];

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
// the reader walks frames 0..n-1: in each slot it moves for the first 40%, then dwells
function walk(u, n) {
  const x = clamp(u) * n;
  const i = Math.min(n - 1, Math.floor(x));
  const f = ease((x - i) / 0.4);
  return { at: i - 1 + f + (i === 0 ? 0.4 * (1 - f) : 0), slot: i, dwell: x - i >= 0.4 || u >= 1 };
}
// pass 2 spends its first part on the image's records, then walks the frames
const P2_IMG = 0.2;

// The whole picture at time t. Opacities and progress values are 0..1.
function stateAt(time) {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const i = phaseAt(t);
  const u = through(i, t);
  const name = PHASES[i][0];
  const now = (n) => name === n;
  const after = (n) => i > PH[n];
  const s = {
    t, i, u, name, step: PHASES[i][2], fade: 1,
    card: Array(7).fill(0),
    draw: Object.fromEntries(LINK_KEYS.map((key) => [key, 0])),
    flow: {},
    hit: { fmt: 0, hdr: 0, names: 0, dir: 0, recs: 0, prep: 0, segs: 0 },
    sec: { recs: 0, prep: 0 }, // "on": applied (records) or collected (prepare)
    ok: Array(6).fill(0), on: Array(6).fill(0), x: Array(6).fill(0),
    miss: 0, cut: 0, torn: 0,
    probe: { show: 0, at: -0.6 },
    locks: [0, 0], holds: 0,
  };
  const dr = s.draw;

  // 1: btree.wal.format is read over the bus
  if (now("format")) {
    dr.bus = span(u, 0.04, 0.32);
    s.flow.bus = 1;
    s.hit.fmt = pulse(u, 0.22, 0.86);
    s.card[0] = span(u, 0.62, 0.84);
  }
  if (i > PH.format) (dr.bus = 1), (s.card[0] = 1);

  // 2: the image: header, segment names, page directory, records; the segments stay unread
  if (now("header")) {
    s.flow.bus = 1;
    s.hit.hdr = pulse(u, 0.06, 0.9);
    s.card[1] = span(u, 0.55, 0.8);
  }
  if (i > PH.header) s.card[1] = 1;
  if (now("names")) {
    s.flow.bus = 1;
    s.hit.names = pulse(u, 0.06, 0.9);
    s.hit.segs = pulse(u, 0.2, 0.96);
  }
  if (now("dir")) {
    s.flow.bus = 1;
    s.hit.dir = pulse(u, 0.06, 0.9);
    s.hit.segs = pulse(u, 0.04, 0.9) * 0.6;
  }
  if (now("records")) {
    s.flow.bus = 1;
    s.hit.recs = pulse(u, 0.06, 0.9);
    s.hit.prep = pulse(u, 0.3, 0.9);
  }

  // 3: the reader checks each frame; 1208 is short (torn) and the prefix ends after 1207
  if (now("scan")) {
    s.flow.bus = 1;
    const w = walk(u, 6);
    s.probe = { show: ease(u / 0.06), at: w.at };
    for (let n = 0; n < 6; n++) {
      const lit = n < w.slot || (n === w.slot && w.dwell);
      if (n < 5) s.ok[n] = lit ? 1 : 0;
      else s.x[n] = lit ? 1 : 0;
    }
    s.miss = w.slot === 5 && w.dwell ? 1 : 0;
    s.card[2] = span(u, 0.92, 1);
  }
  if (i > PH.scan && i < PH.reset) {
    s.card[2] = 1;
    s.miss = 1;
    s.torn = 1;
    s.x[5] = 1;
  }

  // 4: pass 1 collects the commits
  if (now("pass1") || now("pass2")) {
    const v = now("pass1") ? u : clamp((u - P2_IMG) / (1 - P2_IMG));
    const w = walk(v, 5);
    const going = now("pass1") || u >= P2_IMG;
    s.probe = { show: going ? ease(v / 0.06) : 0, at: w.at };
    const seen = (n) => going && (n < w.slot || (n === w.slot && w.dwell));
    if (now("pass1")) {
      s.ok = s.ok.map(() => 1 - ease(u / 0.1));
      for (const n of [2, 4]) s.on[n] = seen(n) ? 1 : 0;
      s.card[3] = span(u, 0.86, 0.98);
    } else {
      // 5: pass 2 applies the image's records, then the committed operations in log order
      s.card[3] = 1;
      s.sec.recs = span(u, 0.02, 0.1);
      s.hit.recs = pulse(u, 0.02, P2_IMG - 0.02);
      for (const n of [2, 4]) s.on[n] = 1;
      for (const n of [1, 3]) s.on[n] = seen(n) ? 1 : 0;
      s.x[0] = seen(0) ? 1 : 0;
      s.card[4] = span(u, 0.86, 0.98);
    }
  }
  if (i > PH.pass2 && i < PH.reset) {
    s.card[3] = 1;
    s.card[4] = 1;
    s.sec.recs = 1;
    s.on = [0, 1, 1, 1, 1, 0];
    s.x[0] = 1;
  }
  if (i > PH.pass1 && i < PH.reset) s.card[3] = 1;

  // 6: the prepared transaction comes back holding its locks
  if (now("prepared")) {
    s.hit.prep = pulse(u, 0.02, 0.5);
    s.sec.prep = span(u, 0.04, 0.14);
    dr.e2lk = span(u, 0.2, 0.42);
    s.flow.e2lk = u > 0.2 ? 1 : 0;
    s.locks = [span(u, 0.38, 0.56), span(u, 0.5, 0.68)];
    s.holds = span(u, 0.36, 0.5);
    s.card[5] = span(u, 0.72, 0.9);
  }
  if (i > PH.prepared && i < PH.reset) {
    dr.e2lk = 1;
    s.sec.prep = 1;
    s.locks = [1, 1];
    s.holds = 1;
    s.card[5] = 1;
  }

  // 7: the torn tail is cut off; the next record gets lsn 1208
  if (now("cut")) {
    s.cut = span(u, 0.1, 0.5);
    s.card[6] = span(u, 0.56, 0.78);
  }
  if (i > PH.cut && i < PH.reset) (s.cut = 1), (s.card[6] = 1);
  if (s.cut > 0) {
    s.miss = 1 - s.cut;
    s.x[5] = 1 - s.cut;
  }

  // reset: the changes fade out, then the drawing is back at its first state
  if (now("reset")) {
    s.fade = 1 - ease(u / 0.5);
    s.cut = 1;
    if (u >= 0.5) {
      Object.assign(s, {
        fade: 1, card: Array(7).fill(0), sec: { recs: 0, prep: 0 }, ok: Array(6).fill(0), on: Array(6).fill(0),
        x: Array(6).fill(0), miss: 0, cut: 0, torn: 0, locks: [0, 0], holds: 0,
      });
      LINK_KEYS.forEach((key) => (dr[key] = 0));
    }
  }
  return s;
}

// What the figure's head line prints at time t.
function readoutAt(time) {
  const s = stateAt(time);
  const M = MODEL;
  switch (s.name) {
    case "format": return `btree.wal.format: data format ${M.format}, not newer, so it opens`;
    case "header": return `btree.wal.ckpt header: the image covers up to lsn ${M.covered}`;
    case "names": return "segment names: the image's pages lie in two segments";
    case "dir": return "page directory: where each page lies; no page is read";
    case "records": return `logical records: the committed state, then prepared txn ${M.prepared}`;
    case "scan": {
      const w = walk(s.u, 6);
      if (w.slot === 5 && w.dwell) return "lsn 1208: len 143, only 52 B after the header: torn";
      return `lsn ${M.strip[w.slot].lsn}: crc and tag ok`;
    }
    case "pass1": return "pass 1: txns 904 and 905 have commit markers, 903 has none";
    case "pass2": return s.u < P2_IMG ? "pass 2: the image's records apply first" : "pass 2: lsn 1204 and 1206 applied in order, 1203 skipped";
    case "prepared": return `txn ${M.prepared} is prepared: it takes its locks again and waits`;
    case "cut": case "hold": return `btree.wal cut after lsn 1207; the next record is lsn ${M.next}`;
    case "reset": return "btree.wal cut after lsn 1207";
    default: return "server start: btree.wal ends in a torn frame";
  }
}
const stepLabel = (step) => `${step + 1} / ${STEPS.length}`;
const stepWords = (step) => `Step ${stepLabel(step)}. ${STEPS[step].title}. ${STEPS[step].caption}`;

// Which part the phone view frames at time t.
function focusAt(time) {
  const s = stateAt(time);
  switch (s.name) {
    case "idle": return "fmt";
    case "format": return s.u < 0.6 ? "fmt" : "eng";
    case "header": return s.u < 0.5 ? "ckpt" : "eng";
    case "names": case "dir": return "ckpt";
    case "records": return "ckptR";
    case "scan": return s.u > 0.93 ? "eng" : s.probe.at < 2.5 ? "walL" : "walR";
    case "pass1": return s.u > 0.84 ? "eng" : s.probe.at < 2.5 ? "walL" : "walR";
    case "pass2": return s.u < P2_IMG ? "ckptR" : s.u > 0.84 ? "eng" : s.probe.at < 2.5 ? "walL" : "walR";
    case "prepared": return "locks";
    case "cut": return s.u < 0.5 ? "walR" : "eng";
    default: return "walR";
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
const cardLines = qa("[data-card]");
const hits = byData("hit");
const secs = byData("sec");
const ok = byData("ok");
const on = byData("on");
const xs = byData("x");
const lockTiles = qa("[data-lock]");
const holds = q("[data-holds]");
const miss = q("[data-miss]");
const torn = q("[data-torn]");
const tail = q("[data-tail]");
const token = q("[data-token]");
// lines that draw themselves in, with a brighter copy that carries a flowing dash while active. The
// lines keep their width when the drawing scales, so dashes are measured on screen.
const screenScale = (el) => {
  const m = el.getScreenCTM();
  return m ? Math.hypot(m.a, m.b) || 1 : 1;
};
const links = qa("[data-link]").map((g) => {
  const paths = [...g.querySelectorAll(".nb-draw")];
  return {
    key: g.dataset.link, g, paths, len: paths[0].getTotalLength(), head: g.querySelector("[data-head]"),
    flow: g.querySelector("[data-flow]"), fhead: g.querySelector("[data-fhead]"), last: "", lastFlow: "",
  };
});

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
  // the bright copy: grows with the line while it draws in, then a dash flows along it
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
// the reader's position: a float index into its stops (-1 is where it enters)
function probeAt(f) {
  const pts = GEO.PROBE;
  const x = Math.max(0, Math.min(pts.length - 1, f + 1));
  const n = Math.min(pts.length - 2, Math.floor(x));
  const u = x - n;
  return pts[n].map((v, j) => v + (pts[n + 1][j] - v) * u);
}

// wide screens: the drawing's extent; narrow: the view follows the acting part (tau 0.3 s)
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
  const fade = s.fade;

  cardLines.forEach((el, n) => show(el, s.card[n] * fade));
  links.forEach((d) => drawLink(d, s.draw[d.key] || 0, (s.flow[d.key] || 0) * fade, time));
  Object.entries(s.hit).forEach(([key, a]) => show(hits[key], a * fade));
  Object.entries(s.sec).forEach(([key, a]) => show(secs[key], a * fade));
  for (let n = 0; n < s.ok.length; n++) {
    show(ok[n], s.ok[n] * fade);
    show(on[n], s.on[n] * fade);
    show(xs[n], s.x[n] * fade);
  }
  // torn lsn 1208: its missing bytes outlined once the reader finds it short, then cut away with
  // the part of the file that holds it
  show(miss, s.miss * fade);
  show(torn, 1 - s.cut);
  move(torn, [0, 0, 9 * ease(s.cut)]);
  show(tail, 1 - s.cut);
  lockTiles.forEach((el, n) => riseIn(el, s.locks[n] * fade, 12));
  show(holds, s.holds * fade);

  show(token, s.probe.show * fade);
  if (s.probe.show > 0) move(token, probeAt(s.probe.at));

  const text = readoutAt(time);
  if (readout && text !== lastText) {
    lastText = text;
    readout.textContent = text;
  }
  if (s.step !== lastStep) {
    lastStep = s.step;
    svg.dataset.act = STEPS[s.step].act.join(" ");
    if (liveRegion && fig.contains(document.activeElement)) liveRegion.textContent = stepWords(s.step);
  }
  return s.step;
}

// ---------------------------------------------------------------- loop and controls
const STILL_AT = STARTS[PH.prepared] + 4.3; // reduced motion and no script: replay done, locks back
const pinned = /[#&]rc=([\d.]+)/.exec(location.hash);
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
    if (p[2] === n) lastK = k;
  });
  return STARTS[lastK] + PHASES[lastK][1];
});
const next = () => {
  const local = ((clock % LOOP) + LOOP) % LOOP;
  const base = clock - local;
  const now = PHASES[phaseAt(local)][2];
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
