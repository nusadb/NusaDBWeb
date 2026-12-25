/* The Log records drawing on the home page: one update on its
   way into btree.wal, seen from the front and above. The drawing is
   figures/log-records.svg (the still frame, also shown as an <img> without
   script). Near the viewport this script inlines it, so the site's colour
   tokens and theme switch apply, and plays the timeline: the record, lz4,
   the seal, the frame and its CRC, the append, a torn tail cut off on open,
   then the two replay passes. Off screen it stops; with reduced motion it
   holds the still frame. Click or Space pauses. Generated from the figure
   sources (model + live layer); edit those, not this file. */
(function () {
  "use strict";
  if (!window.fetch || !("IntersectionObserver" in window)) return;
  // the home figure (#lrfig) and any docs figure frame marked data-anim="log-records"
  document.querySelectorAll('#lrfig, [data-anim="log-records"]').forEach(setup);

  function setup(fig) {
  var stage = fig.querySelector("[data-src]");
  if (!stage) return;
  function fallback() {
    if (stage.querySelector("svg, img")) return;
    var img = new Image(600, 202);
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
        stage.setAttribute("aria-label", "Log records figure. Press Space to pause or play, Right arrow for the next step.");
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

const GEO = {"P":{"origin":[380,265.1841768811403],"scale":0.9704921094999509,"azimuth":90,"elevation":40},"WIDTH":760,"HEIGHT":330,"CROPS":{"rec":[28.02,38.54,290.87,252.93],"lz4":[132.37,38.54,290.87,252.93],"keys":[177.79,38.54,290.87,252.93],"seal":[300.55,38.54,290.87,252.93],"frame":[455.53,38.54,290.87,252.93],"append":[425.33,38.54,290.87,252.93],"walL":[57.79,38.54,290.87,252.93],"walM":[244.63,38.54,290.87,252.93],"walR":[377.53,38.54,290.87,252.93]},"EXTENT":[4,38.54,752,252.93],"PROBE":[[-234,0,0],[-166.57,0,0],[-70.47,0,0],[-2.5799999999999983,0,0],[66.55,0,0],[135.68,0,0],[175.97999999999996,0,0]],"LINKS":{"d2wal":[[190,-72.4,0],[190,-118,0],[66.55,-118,0],[66.55,-161.6,0]],"mk2key":[[-51.85,-118,0],[-26.65,-118,0]],"key2seal":[[35.75,-107.6,0],[35.75,-74.4,0]],"seal2c":[[78.35,-59,0],[135.35,-59,0]],"lz2b":[[-57.65,-59,0],[-6.65,-59,0]],"a2lz":[[-159.65,-59,0],[-108.65,-59,0]]},"PATH":[[-134.25,-59,0],[-128.05,-59,0],[-39.2,-59,0],[-32.25,-59,0],[-25.3,-59,0],[101,-59,0],[106.75,-59,0],[217.5,-59,8]],"PK_W":[36.6,35.1,43.5],"HEAD_Y":-175};
// Log records, as one pure timeline. Every pose the page draws and every word it prints comes from
// stateAt(t) and the tables below. Inlined into the page with "export " stripped.
//
// Numbers are real: probe-main.rs in this folder builds the update below with the engine's own codecs
// and frames it with nusadb-wal's WalWriter (output in probe-run.txt; sources in STATE.md "Log
// records figure"). The sealed bytes (nonce, ciphertext, tag, crc) change on every run, because the
// nonce base is random; the ones shown are from the saved run.

const MODEL = {
  txn: 905, table: 17, row: 42,
  payload: 122, // tag 1 + keylen 4 + key 25 + vallen 4 + tuple 88
  min: 64, // COMPRESS_MIN_BYTES: up to 64 bytes a payload is stored as is
  lz4: 116, // lz4 block with its 4-byte size in front
  body: 117, // kind byte + 116
  sealed: 145, // nonce 12 + ciphertext 117 + tag 16
  lsn: 1206,
  frame: 161, // header 16 + 145
  crc: "0b7c300b",
  commit: { lsn: 1207, bytes: 62 },
  written: 223, // 161 + 62, one write from the append buffer
  // btree.wal as it stands, from its first frame (a checkpoint empties the file; lsns keep
  // climbing); sizes are sealed frame sizes
  strip: [
    { lsn: 1203, bytes: 153, kind: "put", txn: 903 },
    { lsn: 1204, bytes: 157, kind: "put", txn: 904 },
    { lsn: 1205, bytes: 62, kind: "commit", txn: 904 },
    { lsn: 1206, bytes: 161, kind: "put", txn: 905 },
    { lsn: 1207, bytes: 62, kind: "commit", txn: 905 },
    { lsn: 1208, bytes: 159, kind: "put", txn: 906, len: 143, onDisk: 68 },
  ],
};

const STEPS = [
  {
    title: "An update becomes a record",
    caption: "Transaction 905 updates row 42 of table 17. The change goes to the log as it happens, as one put record: a tag byte, a 25-byte key (update, transaction, table, row) and the 88-byte new tuple, 122 bytes in all.",
    act: ["rec"],
  },
  {
    title: "Over 64 bytes, so lz4",
    caption: "A payload of 64 bytes or less is stored as it is. This one is compressed with lz4, its size in front: 116 bytes, and with the kind byte a 117-byte body.",
    act: ["rec", "lz4"],
  },
  {
    title: "Sealed with the data key",
    caption: "With --encryption-key-file, the body is sealed with AES-256-GCM-SIV under the database's data key, kept in btree.wal.key and unsealed with the master key. The additional data is domain 1, scope 0 and lsn 1206, so the record cannot be moved: a 12-byte nonce, 117 bytes of ciphertext and a 16-byte tag.",
    act: ["lz4", "seal", "key"],
  },
  {
    title: "Framed and checksummed",
    caption: "The header is lsn 1206 (8 bytes), len 145 (4) and a CRC32 (4) taken over lsn, len and the sealed body, so a frame can be checked without the key.",
    act: ["seal", "frame"],
  },
  {
    title: "Appended, then fsync",
    caption: "The frame and transaction 905's 62-byte commit record leave the append buffer in one write to the end of btree.wal, 223 bytes. The commit returns after fsync.",
    act: ["frame", "wal"],
  },
  {
    title: "A torn tail is cut off",
    caption: "The process dies while lsn 1208 is written: its header says 143 bytes, fewer are on disk. On open the reader checks each frame's CRC and tag, stops at the short one and cuts the file after lsn 1207. A frame whose CRC holds but whose tag fails cannot come from a crash, so recovery refuses the log there instead.",
    act: ["wal", "reader"],
  },
  {
    title: "Replay in two passes",
    caption: "The first pass collects the transactions with a commit record, 904 and 905. The second applies only their records, in log order. Transaction 903 never committed, so lsn 1203 is skipped.",
    act: ["wal", "reader"],
  },
];

// Phases in order: [name, seconds, extra, step].
const PHASES = [
  ["idle", 1.4, undefined, 0],
  ["record", 4.4, undefined, 0],
  ["lz4", 4.8, undefined, 1],
  ["unseal", 3.4, undefined, 2],
  ["seal", 4.8, undefined, 2],
  ["frame", 5.4, undefined, 3],
  ["append", 4.6, undefined, 4],
  ["fsync", 2.6, undefined, 4],
  ["crash", 3.0, undefined, 5],
  ["scan", 8.0, undefined, 5],
  ["cut", 3.0, undefined, 5],
  ["pass1", 5.4, undefined, 6],
  ["pass2", 5.4, undefined, 6],
  ["hold", 1.8, undefined, 6],
  ["reset", 1.6, undefined, 6],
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
const LINK_KEYS = ["a2lz", "lz2b", "mk2key", "key2seal", "seal2c", "d2wal"];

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

// The whole picture at time t. Opacities and progress values are 0..1.
// The record's bytes travel as one packet along the board: pk.at is a float index into the drawing's
// stops (GEO.PATH: 0 in front of the engine, 1 at the lz4 chip's input, 2 at its output, 3 between the
// chips, 4 and 5 at the cipher chip, 6 before the frame tray, 7 on the tray), pk.v which form it has
// (0 record 122 B, 1 lz4 body 117 B, 2 sealed body 145 B), pk.show its opacity.
function stateAt(time) {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const i = phaseAt(t);
  const u = through(i, t);
  const done = (name) => i > PH[name];
  const now = (name) => i === PH[name];
  const s = {
    t, i, u, step: PHASES[i][3], fade: 1,
    card: [0, 0, 0, 0], body: 0, dh: [0, 0, 0], bracket: 0,
    pk: { show: 0, at: 0, v: 0 },
    draw: Object.fromEntries(LINK_KEYS.map((key) => [key, 0])),
    flow: {},
    hit: { lz4: 0, seal: 0, key: 0, master: 0, crc: 0, buf: 0, fsync: 0 },
    frames: [1, 1, 1, 0, 0, 0], miss: 0, cut: 0,
    ok: Array(6).fill(0), on: Array(6).fill(0), x: Array(6).fill(0),
    probe: { show: 0, at: -0.6 },
  };
  const dr = s.draw;
  const pk = s.pk;
  const lerp = (a, b, f) => a + (b - a) * f;

  // 1: the engine writes the put record on its card, field by field; the packet comes out in front
  if (now("record")) {
    s.card = s.card.map((_, n) => span(u, 0.08 + n * 0.13, 0.3 + n * 0.13));
    Object.assign(pk, { show: span(u, 0.74, 0.92), at: 0, v: 0 });
  } else if (done("record")) s.card = [1, 1, 1, 1];

  // 2: into lz4 and out as the body
  if (now("lz4")) {
    dr.a2lz = span(u, 0.02, 0.22);
    s.flow.a2lz = u < 0.5 ? 1 : 0;
    s.hit.lz4 = pulse(u, 0.34, 0.7);
    dr.lz2b = span(u, 0.5, 0.7);
    s.flow.lz2b = u > 0.5 ? 1 : 0;
    if (u < 0.4) Object.assign(pk, { v: 0, at: span(u, 0.12, 0.3), show: 1 - span(u, 0.3, 0.38) });
    else Object.assign(pk, { v: 1, at: lerp(2, 3, span(u, 0.66, 0.9)), show: span(u, 0.6, 0.68) });
  } else if (done("lz4")) Object.assign(dr, { a2lz: 1, lz2b: 1 });

  // 3: the data key is unsealed with the master key, then the body is sealed under it
  if (now("unseal")) {
    s.hit.master = pulse(u, 0.05, 0.62);
    dr.mk2key = span(u, 0.2, 0.55);
    s.hit.key = pulse(u, 0.5, 0.96);
    s.flow.mk2key = u > 0.2 ? 1 : 0;
    Object.assign(pk, { v: 1, at: 3, show: 1 });
  } else if (done("unseal")) dr.mk2key = 1;
  if (now("seal")) {
    dr.key2seal = span(u, 0.04, 0.28);
    s.flow.key2seal = u < 0.6 ? 1 : 0;
    s.flow.lz2b = u < 0.3 ? 1 : 0;
    s.hit.seal = pulse(u, 0.26, 0.7);
    s.hit.key = pulse(u, 0, 0.6);
    dr.seal2c = span(u, 0.5, 0.72);
    s.flow.seal2c = u > 0.5 ? 1 : 0;
    if (u < 0.4) Object.assign(pk, { v: 1, at: lerp(3, 4, span(u, 0.04, 0.26)), show: 1 - span(u, 0.26, 0.34) });
    else Object.assign(pk, { v: 2, at: lerp(5, 6, span(u, 0.66, 0.9)), show: span(u, 0.6, 0.68) });
  } else if (done("seal")) Object.assign(dr, { key2seal: 1, seal2c: 1 });

  // 4: the body lands on the frame tray; lsn and len drop on, the crc is taken over all of it
  if (now("frame")) {
    s.flow.seal2c = u < 0.24 ? 1 : 0;
    Object.assign(pk, { v: 2, at: lerp(6, 7, span(u, 0.02, 0.2)), show: 1 - span(u, 0.22, 0.27) });
    s.body = span(u, 0.2, 0.25);
    s.dh = [span(u, 0.32, 0.44), span(u, 0.42, 0.54), span(u, 0.78, 0.9)];
    s.bracket = span(u, 0.54, 0.7);
    s.hit.crc = pulse(u, 0.56, 0.98);
  } else if (done("frame")) (s.body = 1), (s.dh = [1, 1, 1]), (s.bracket = 1);

  // 5: appended with the commit record in one write, then fsync
  if (now("append")) {
    dr.d2wal = span(u, 0.04, 0.3);
    s.flow.d2wal = 1;
    s.hit.buf = pulse(u, 0.12, 0.6);
    s.frames[3] = span(u, 0.3, 0.62);
    s.frames[4] = span(u, 0.5, 0.82);
  } else if (done("append")) (dr.d2wal = 1), (s.frames[3] = 1), (s.frames[4] = 1);
  if (now("fsync")) s.hit.fsync = pulse(u, 0.1, 0.8);

  // 6: a crash tears lsn 1208; the reader checks each frame and the file is cut after 1207
  if (i >= PH.crash && i < PH.reset) s.frames[5] = now("crash") ? span(u, 0.2, 0.5) : 1;
  if (now("crash")) s.miss = span(u, 0.45, 0.65);
  else if (i > PH.crash && i < PH.reset) s.miss = 1;
  if (now("scan")) {
    const w = walk(u, 6);
    s.probe = { show: ease(u / 0.06), at: w.at };
    for (let n = 0; n < 6; n++) {
      const lit = n < w.slot || (n === w.slot && w.dwell);
      if (n < 5) s.ok[n] = lit ? 1 : 0;
      else s.x[n] = lit ? 1 : 0;
    }
  }
  if (now("cut")) {
    s.probe = { show: 1 - ease((u - 0.7) / 0.3), at: 5 };
    s.ok = [1, 1, 1, 1, 1, 0];
    s.x[5] = 1 - span(u, 0.3, 0.6);
    s.cut = span(u, 0.2, 0.6);
  }
  if (i > PH.cut && i < PH.reset) s.cut = 1;
  if (s.cut > 0) {
    s.frames[5] = 1 - s.cut;
    s.miss = 1 - s.cut;
  }

  // 7: pass 1 collects the commits, pass 2 applies their records in log order
  if (now("pass1") || now("pass2")) {
    const w = walk(u, 5);
    s.probe = { show: ease(u / 0.06), at: w.at };
    const seen = (n) => n < w.slot || (n === w.slot && w.dwell);
    if (now("pass1")) {
      s.ok = s.ok.map(() => 1 - ease(u / 0.1));
      for (const n of [2, 4]) s.on[n] = seen(n) ? 1 : 0;
    } else {
      for (const n of [2, 4]) s.on[n] = 1;
      for (const n of [1, 3]) s.on[n] = seen(n) ? 1 : 0;
      s.x[0] = seen(0) ? 1 : 0;
    }
  }
  if (now("hold") || now("reset")) {
    s.on = [0, 1, 1, 1, 1, 0];
    s.x[0] = 1;
  }

  // reset: the changes fade out, then the drawing is back at its first state
  if (now("reset")) {
    s.fade = 1 - ease(u / 0.5);
    if (u >= 0.5) {
      Object.assign(s, { fade: 1, card: [0, 0, 0, 0], body: 0, dh: [0, 0, 0], bracket: 0, frames: [1, 1, 1, 0, 0, 0], miss: 0, cut: 0, on: Array(6).fill(0), x: Array(6).fill(0) });
      LINK_KEYS.forEach((key) => (dr[key] = 0));
    }
  }
  return s;
}

// What the readout prints at time t (one line, mono).
function readoutAt(time) {
  const s = stateAt(time);
  const M = MODEL;
  const name = PHASES[s.i][0];
  switch (name) {
    case "record": return `txn ${M.txn} updates row ${M.row}: put, key 25 B, tuple 88 B, ${M.payload} B`;
    case "lz4": return `${M.payload} B is over ${M.min}: lz4 ${M.lz4} B, body ${M.body} B with the kind byte`;
    case "unseal": return "btree.wal.key: the data key, unsealed with the master key";
    case "seal": return `AES-256-GCM-SIV, aad 1, 0, ${M.lsn}: 12 + ${M.body} + 16 = ${M.sealed} B`;
    case "frame": return s.u < 0.56 ? `lsn ${M.lsn}, len ${M.sealed}` : `lsn ${M.lsn}, len ${M.sealed}, crc32 ${M.crc}: ${M.frame} B`;
    case "append": return `one write: lsn ${M.lsn} (${M.frame} B) and commit ${M.commit.lsn} (${M.commit.bytes} B), ${M.written} B`;
    case "fsync": return `fsync: txn ${M.txn} is durable`;
    case "crash": return "crash while lsn 1208 is written: 68 of 159 B on disk";
    case "scan": {
      const w = walk(s.u, 6);
      const f = M.strip[w.slot];
      if (w.slot === 5 && w.dwell) return "lsn 1208: len 143, 52 B after the header: torn";
      return `lsn ${f.lsn}: crc ok, tag ok`;
    }
    case "cut": return "btree.wal cut after lsn 1207";
    case "pass1": return "pass 1: txns 904 and 905 have commits, 903 has none";
    case "pass2": case "hold": return "pass 2: lsn 1204 and 1206 applied in order, 1203 skipped";
    default: return "btree.wal ends at lsn 1205";
  }
}
const stepLabel = (step) => `${step + 1} / ${STEPS.length}`;
const stepWords = (step) => `Step ${stepLabel(step)}. ${STEPS[step].title}. ${STEPS[step].caption}`;

// Which part the phone view frames at time t.
function focusAt(time) {
  const s = stateAt(time);
  const name = PHASES[s.i][0];
  switch (name) {
    case "idle": case "record": return "rec";
    case "lz4": return "lz4";
    case "unseal": return "keys";
    case "seal": return s.u < 0.4 ? "keys" : "seal";
    case "frame": return "frame";
    case "append": case "fsync": return "append";
    case "crash": return "walR";
    default: return s.probe.at < 1.5 ? "walL" : s.probe.at < 3.5 ? "walM" : "walR";
  }
}

const P = GEO.P;
const q = (s) => svg.querySelector(s);
const qa = (s) => [...svg.querySelectorAll(s)];
const readout = fig.querySelector("[data-readout]");
const sayItems = [...fig.querySelectorAll("[data-say] > div")];
const stepItems = [...fig.querySelectorAll("[data-steps] li")];
const liveRegion = fig.querySelector("[data-live]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 640px)");

const byData = (name) => Object.fromEntries(qa(`[data-${name}]`).map((el) => [el.dataset[name], el]));
const cardLines = qa("[data-card]");
const packets = qa("[data-pk]");
const body = q("[data-body]");
const dh = byData("dh");
const hits = byData("hit");
const frames = byData("fr");
const fileParts = byData("fs");
const ok = byData("ok");
const on = byData("on");
const xs = byData("x");
const bracket = q("[data-bracket]");
const miss = q("[data-miss]");
const token = q("[data-token]");
// lines that draw themselves in, with a brighter copy that carries a flowing dash while active. The
// lines keep their width when the drawing scales, so dashes are measured on screen: the path's
// length is scaled by the current user-to-screen factor on every change.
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
// the packet's position: a float index into its stops
function pathAt(f) {
  const pts = GEO.PATH;
  const x = Math.max(0, Math.min(pts.length - 1, f));
  const n = Math.min(pts.length - 2, Math.floor(x));
  const u = x - n;
  return pts[n].map((v, j) => v + (pts[n + 1][j] - v) * u);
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

  // the record: written on its card, then one packet riding the traces, then the frame on the tray
  cardLines.forEach((el, n) => show(el, s.card[n] * fade));
  const pt = pathAt(s.pk.at);
  packets.forEach((el, v) => {
    const a = v === s.pk.v ? s.pk.show * fade : 0;
    show(el, a);
    if (a > 0) move(el, pt);
  });
  show(body, s.body * fade);
  ["lsn", "len", "crc"].forEach((key, n) => riseIn(dh[key], s.dh[n] * fade, 14));
  show(bracket, s.bracket * fade);

  // links: drawn in once, dim afterwards, a dash flowing while active
  links.forEach((d) => drawLink(d, s.draw[d.key] * (d.key in s.draw ? 1 : 0), (s.flow[d.key] || 0) * fade, time));
  Object.entries(s.hit).forEach(([key, a]) => {
    show(hits[key], a * fade);
    show(hits[`${key}f`], a * fade);
  });
  fig.style.setProperty("--nb-lamp", String(fix(s.hit.fsync * fade)));

  // btree.wal: appended frames drop in, the torn one appears and is cut away
  // appended frames slide on at the right end of the file
  // and the file grows under them: each appended run of bytes is its own part of the file
  [3, 4].forEach((n) => {
    show(frames[n], Math.min(1, s.frames[n] * 1.6 * fade));
    move(frames[n], [14 * (1 - ease(s.frames[n])), 0, 5 * (1 - ease(s.frames[n]))]);
    show(fileParts[n], Math.min(1, s.frames[n] * 3) * fade);
  });
  show(frames[5], s.frames[5] * fade);
  move(frames[5], [0, 0, s.cut > 0 ? 8 * ease(s.cut) : 6 * (1 - ease(s.frames[5]))]);
  show(fileParts[5], Math.min(1, s.frames[5] * 3) * fade);
  show(miss, s.miss * fade);
  for (let n = 0; n < s.ok.length; n++) {
    show(ok[n], s.ok[n] * fade);
    show(on[n], s.on[n] * fade);
    show(xs[n], s.x[n] * fade);
  }

  // the reader
  show(token, s.probe.show * fade);
  if (s.probe.show > 0) move(token, probeAt(s.probe.at));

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
    sayItems.forEach((el, n) => el.classList.toggle("on", n === s.step));
    if (liveRegion && fig.contains(document.activeElement)) liveRegion.textContent = stepWords(s.step);
  }
  return s.step;
}

// ---------------------------------------------------------------- loop and controls
const STILL_AT = STARTS[PH.fsync] + 1.4; // reduced motion and no script: the frame appended, all forms shown
const pinned = /[#&]lr=([\d.]+)/.exec(location.hash);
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
