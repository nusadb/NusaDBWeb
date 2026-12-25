/* The data directory drawing on the docs page (How NusaDB works, Files in
   a data directory): the files a nusadb-server keeps under its data
   directory, global/ and base/<db>/, on the SSD of the board scene, with a
   hard-link snapshot beside them. The drawing is figures/data-dir.svg (the
   still frame, also shown as an <img> without script). Near the viewport
   this script inlines it, so the site's colour tokens and theme switch
   apply, and plays the timeline: start and global/cluster.lock, the checks,
   a second server refused, the first connection opening nusadb, writes, a
   checkpoint, then the snapshot. Off screen it stops; with reduced motion it
   holds the still frame. Click or Space pauses. Generated from the figure
   sources (model + live layer); edit those, not this file. */
(function () {
  "use strict";
  if (!window.fetch || !("IntersectionObserver" in window)) return;
  document.querySelectorAll('[data-anim="data-dir"]').forEach(setup);

  function setup(fig) {
  var stage = fig.querySelector("[data-src]");
  if (!stage) return;
  function fallback() {
    if (stage.querySelector("svg, img")) return;
    var img = new Image(600, 183);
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
        stage.setAttribute("aria-label", "Files in a data directory. Press Space to pause or play.");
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

const GEO = {"P":{"origin":[81.89821182943604,217.71040894059496],"scale":0.652464441575319,"azimuth":90,"elevation":40},"WIDTH":760,"HEIGHT":300,"CROPS":{"global":[30.63,35.95,262.32,228.1],"base":[144.21,35.95,262.32,228.1],"keyrow":[72.61,35.95,262.32,228.1],"nusadb":[144.21,35.95,262.32,228.1],"cache":[173.55,35.95,262.32,228.1],"snap":[467.78,35.95,262.32,228.1]},"EXTENT":[6,35.95,748,228.1],"LINKS":{"s2g":[[153.74,-6.697599999999989,0],[153.74,-47.29759999999999,0],[51.26,-47.29759999999999,0],[51.26,-51.89759999999999,0]],"s2n":[[171.74,-6.697599999999989,0],[171.74,-51.89759999999999,0]],"x2g":[[80.83999999999999,-6.697599999999989,0],[80.83999999999999,-41.29759999999999,0],[40.26,-41.29759999999999,0],[40.26,-51.89759999999999,0]],"k2s":[[6.599999999999994,14.102400000000012,0],[6.599999999999994,23.70240000000001,0],[159.74,23.70240000000001,0],[159.74,18.10240000000001,0]],"c2n":[[304.22,-0.6975999999999886,0],[304.22,-34.29759999999999,0],[290.14,-34.29759999999999,0],[290.14,-51.89759999999999,0]]},"FLYTO":{"tile":[[290.14,-51.89759999999999,24.2],[341.82,-51.89759999999999,24.2],[341.82,-205.4488,24.2]],"seg":[[290.14,-51.89759999999999,24.2],[341.82,-51.89759999999999,24.2],[341.82,-159.6232,24.2]]}};
// Files in a data directory, as one pure timeline. Every pose the page draws and every word it
// prints comes from stateAt(t) and the tables below. Inlined into the page with "export " stripped.
//
// The order of events follows the engine source (the server's database manager and the btree
// engine's open, checkpoint and backup paths). Byte sizes, the snapshot date and the database
// name "shop" are illustrative.

const MODEL = {
  dbs: ["nusadb", "shop"],
  walBefore: "612 B", // btree.wal of nusadb before the start: three frames since its last checkpoint
  walAfter: "1220 B", // after the writes
  walShop: "410 B",
  snap: "nusadb-2026-12-25",
};

// Phases in order: [name, seconds]. The readout says what each one does.
const PHASES = [
  ["idle", 1.8],
  ["lock", 3.2],
  ["catalog", 3.2],
  ["check", 3.8],
  ["second", 3.6],
  ["open", 3.4],
  ["unseal", 3.0],
  ["spill", 3.2],
  ["image", 3.2],
  ["replay", 3.0],
  ["write", 5.0],
  ["spillpage", 3.2],
  ["segment", 3.8],
  ["rename", 3.0],
  ["truncate", 2.8],
  ["snapmk", 2.0],
  ["snaplink", 6.4],
  ["hold", 2.6],
  ["reset", 1.8],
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
const LINK_KEYS = ["s2g", "s2n", "x2g", "k2s", "c2n"];
// the parts a hit can light (a face flash): g = global/, n = base/nusadb/, s = base/shop/
const HIT_KEYS = ["gformat", "gdbs", "nformat", "nkey", "nowner", "sformat", "skey", "sowner", "master", "nengine", "nckpt", "npages", "nwal", "nspill"];
const SNAP_KEYS = ["pages", "format", "key", "ckpt", "segA", "segB"];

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
//   held.cluster / held.nusadb: the lock files are held (lit)
//   tiles[n]: { load, dirty, gone } for the page cache's 8 frames
//   wal: frames of nusadb's btree.wal shown (0..6, fractional while one slides on), drop: truncated
//   segB: the new segment; ckpt: 0 the old image, 1 the new one (a swap)
//   spill: { make, lift } created, then unlinked (lifted off its place, its name gone)
//   snap: each snapshot entry 0..1; link: the file being linked; fly: a page copy riding the trace
//   from the page cache to the SSD { key, f } (f 0..1 along the trace)
function stateAt(time) {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const i = phaseAt(t);
  const u = through(i, t);
  const name = PHASES[i][0];
  const done = (n) => i > PH[n];
  const now = (n) => i === PH[n];
  const s = {
    t, i, u, name, fade: 1,
    held: { cluster: 0, nusadb: 0 },
    hit: Object.fromEntries(HIT_KEYS.map((k) => [k, 0])),
    draw: Object.fromEntries(LINK_KEYS.map((k) => [k, 0])),
    flow: {},
    server: 0, ghost: 0,
    tiles: Array.from({ length: 8 }, () => ({ load: 0, dirty: 0, gone: 0 })),
    wal: 3, drop: 0, segB: 0, ckpt: 0,
    spill: { make: 0, lift: 0 },
    snap: Object.fromEntries(SNAP_KEYS.map((k) => [k, 0])),
    fly: null, link: null,
    walText: MODEL.walBefore,
  };
  const dr = s.draw;
  const after = (n) => i >= PH[n] && i < PH.reset;

  // the server process is up from the lock on
  if (now("lock")) s.server = span(u, 0, 0.2);
  else if (after("lock")) s.server = 1;

  // 1: global/cluster.lock, held for the server's life
  if (now("lock")) {
    dr.s2g = span(u, 0.15, 0.55);
    s.flow.s2g = 1;
    s.held.cluster = span(u, 0.5, 0.7);
  } else if (after("lock")) (dr.s2g = 1), (s.held.cluster = 1);

  // 2: global/format checked, global/databases read
  if (now("catalog")) {
    s.hit.gformat = pulse(u, 0.08, 0.5);
    s.hit.gdbs = pulse(u, 0.45, 0.92);
    s.flow.s2g = 1;
  }

  // 3: every database's format, key envelope (opened with the master key) and owner, before any opens
  if (now("check")) {
    s.hit.nformat = pulse(u, 0.04, 0.4);
    s.hit.sformat = pulse(u, 0.04, 0.4);
    s.hit.master = pulse(u, 0.3, 0.75);
    dr.k2s = span(u, 0.3, 0.5);
    s.flow.k2s = u > 0.3 && u < 0.78 ? 1 : 0;
    s.hit.nkey = pulse(u, 0.36, 0.75);
    s.hit.skey = pulse(u, 0.36, 0.75);
    s.hit.nowner = pulse(u, 0.7, 0.98);
    s.hit.sowner = pulse(u, 0.7, 0.98);
  } else if (after("check")) dr.k2s = 1;

  // 4: a second server on the same directory exits at once
  if (now("second")) {
    s.ghost = span(u, 0, 0.15) * (1 - span(u, 0.72, 0.92));
    dr.x2g = span(u, 0.15, 0.45) * (1 - span(u, 0.72, 0.92));
    s.flow.x2g = u > 0.15 && u < 0.72 ? 1 : 0;
  }

  // 5: the first connection to nusadb opens it: engine marker, then btree.wal.lock
  if (now("open")) {
    s.hit.nengine = pulse(u, 0.05, 0.45);
    dr.s2n = span(u, 0.35, 0.7);
    s.flow.s2n = 1;
    s.held.nusadb = span(u, 0.65, 0.85);
  } else if (after("open")) (dr.s2n = 1), (s.held.nusadb = 1);

  // 6: the data key, unsealed with the master key; the format checked again
  if (now("unseal")) {
    s.hit.master = pulse(u, 0.04, 0.5);
    s.flow.k2s = u < 0.5 ? 1 : 0;
    s.hit.nkey = pulse(u, 0.2, 0.62);
    s.hit.nformat = pulse(u, 0.6, 0.96);
  }

  // 7: btree.wal.spill made empty, then unlinked at once
  if (now("spill")) {
    s.spill.make = span(u, 0.05, 0.3);
    s.spill.lift = span(u, 0.5, 0.8);
  } else if (after("spill")) s.spill = { make: 1, lift: 1 };

  // 8: the image and its segments; pages load as queries touch them
  if (now("image")) {
    s.hit.nckpt = pulse(u, 0.04, 0.45);
    s.hit.npages = pulse(u, 0.3, 0.75);
    for (let n = 0; n < 4; n++) s.tiles[n].load = span(u, 0.45 + n * 0.1, 0.6 + n * 0.1);
  } else if (after("image")) for (let n = 0; n < 4; n++) s.tiles[n].load = 1;

  // 9: btree.wal replayed after the image
  if (now("replay")) s.hit.nwal = pulse(u, 0.05, 0.9);

  // 10: commits append to btree.wal; changed pages stay in the cache
  if (now("write")) {
    s.wal = 3 + 3 * span(u, 0.1, 0.85);
    s.flow.s2n = 1;
    [1, 3].forEach((n, k) => (s.tiles[n].dirty = span(u, 0.2 + k * 0.25, 0.3 + k * 0.25)));
    s.tiles[4].load = span(u, 0.55, 0.65);
    s.tiles[4].dirty = span(u, 0.6, 0.7);
    s.tiles[5].load = span(u, 0.72, 0.82);
    s.tiles[5].dirty = span(u, 0.78, 0.88);
    if (u > 0.6) s.walText = MODEL.walAfter;
  } else if (after("write")) {
    s.wal = 6;
    s.walText = MODEL.walAfter;
    for (const n of [1, 3, 4, 5]) (s.tiles[n].load = 1), (s.tiles[n].dirty = 1);
  }

  // 11: the cache is at its bound: one changed page goes to the (unlinked) spill file
  if (now("spillpage")) {
    dr.c2n = span(u, 0.05, 0.35);
    s.flow.c2n = 1;
    s.hit.nspill = pulse(u, 0.72, 0.98);
    if (u > 0.1) s.tiles[4].gone = span(u, 0.1, 0.18);
    if (u > 0.1 && u < 0.8) s.fly = { key: "tile", f: clamp((u - 0.1) / 0.66) };
  } else if (after("spillpage")) (dr.c2n = 1), (s.tiles[4].gone = 1);

  // 12: checkpoint: the changed pages (the spilled one too) to a new segment
  if (now("segment")) {
    s.flow.c2n = 1;
    s.hit.nspill = pulse(u, 0.02, 0.3);
    if (u > 0.04 && u < 0.62) s.fly = { key: "seg", f: clamp((u - 0.04) / 0.55) };
    s.segB = span(u, 0.58, 0.75);
    for (const n of [1, 3, 5]) s.tiles[n].dirty = 1 - span(u, 0.7, 0.9);
    s.tiles[4].gone = 1;
  } else if (after("segment")) {
    s.segB = 1;
    for (const n of [1, 3, 5]) s.tiles[n].dirty = 0;
  }

  // 13: btree.wal.ckpt.tmp written and fsynced, renamed over btree.wal.ckpt
  if (now("rename")) {
    s.ckpt = span(u, 0.2, 0.75);
    s.hit.nckpt = pulse(u, 0.45, 0.95);
  } else if (after("rename")) s.ckpt = 1;

  // 14: the log truncated to zero bytes
  if (now("truncate")) {
    s.drop = span(u, 0.1, 0.6);
    s.hit.nwal = pulse(u, 0.1, 0.8);
    if (u > 0.4) s.walText = "0 B";
  } else if (after("truncate")) (s.drop = 1), (s.walText = "0 B");

  // 15: the snapshot directory, then hard links: format, key, the image, then its segments
  if (now("snapmk")) s.snap.pages = span(u, 0.2, 0.7);
  else if (after("snapmk")) s.snap.pages = 1;
  if (now("snaplink")) {
    // each link: the file it names lights, then its second name appears in the snapshot
    const order = ["format", "key", "ckpt", "segA", "segB"];
    const src = { format: "nformat", key: "nkey", ckpt: "nckpt", segA: "npages", segB: "npages" };
    order.forEach((key, n) => {
      const a = n / order.length, b = (n + 1) / order.length;
      const f = clamp((u - a) / (b - a));
      if (u >= a && u < b) s.link = key;
      s.hit[src[key]] = Math.max(s.hit[src[key]], u >= a && u < b ? pulse(f, 0.02, 0.7, 0.12) : 0);
      s.snap[key] = u >= a ? span(f, 0.35, 0.8) : 0;
    });
  } else if (after("snaplink")) for (const key of SNAP_KEYS) s.snap[key] = 1;

  // reset: everything the run made fades, then the directory is at rest again
  if (now("reset")) {
    s.fade = 1 - ease(u / 0.55);
    if (u >= 0.55) {
      Object.assign(s, {
        fade: 1, server: 0, held: { cluster: 0, nusadb: 0 }, wal: 3, drop: 0, segB: 0, ckpt: 0,
        spill: { make: 0, lift: 0 }, walText: MODEL.walBefore,
        tiles: Array.from({ length: 8 }, () => ({ load: 0, dirty: 0, gone: 0 })),
        snap: Object.fromEntries(SNAP_KEYS.map((k) => [k, 0])),
      });
      LINK_KEYS.forEach((key) => (dr[key] = 0));
    } else {
      // what the run made is still there while it fades
      Object.assign(s, {
        server: 1, held: { cluster: 1, nusadb: 1 }, wal: 6, drop: 1, segB: 1, ckpt: 1, spill: { make: 1, lift: 1 }, walText: "0 B",
        snap: Object.fromEntries(SNAP_KEYS.map((k) => [k, 1])),
      });
      for (const n of [0, 1, 2, 3, 5]) s.tiles[n].load = 1;
      s.tiles[4].gone = 1;
      Object.assign(dr, { s2g: 1, s2n: 1, k2s: 1, c2n: 1 });
    }
  }
  return s;
}

// What the head of the figure says at time t (one line).
function readoutAt(time) {
  const s = stateAt(time);
  switch (s.name) {
    case "lock": return "start: the server takes global/cluster.lock and holds it while it runs";
    case "catalog": return "global/format checked; global/databases lists nusadb and shop";
    case "check": return "each database's btree.wal.format, btree.wal.key and owner, checked before any opens";
    case "second": return "a second nusadb-server on this directory exits at once: the lock is held";
    case "open": return "first connection to nusadb: engine checked, btree.wal.lock taken; shop stays closed";
    case "unseal": return "the data key in btree.wal.key, unsealed with the master key; format checked";
    case "spill": return "btree.wal.spill made empty and unlinked at once: scratch, never read by recovery";
    case "image": return "btree.wal.ckpt opened; pages load from its segments as queries touch them";
    case "replay": return "btree.wal replayed: only the records after the image";
    case "write": return "commits append to btree.wal and fsync; changed pages stay in the cache";
    case "spillpage": return "the cache is at its bound: a changed page goes to the spill file";
    case "segment": return "checkpoint: the changed pages go to a new segment in btree.wal.pages/";
    case "rename": return "btree.wal.ckpt.tmp written and fsynced, then renamed over btree.wal.ckpt";
    case "truncate": return "btree.wal truncated to 0 bytes";
    case "snapmk": return "hard-link snapshot on the same file system: mkdir btree.wal.pages";
    case "snaplink": {
      const k = s.link || "segB";
      if (k === "segA" || k === "segB") return "ln: btree.wal.pages/*.seg, after the image: the segments it names";
      return `ln: btree.wal.${k}, a second name for the same file`;
    }
    case "hold": return "the snapshot: format, key, image and its segments, a copy of nusadb";
    case "reset": return "server stopped";
    default: return "data directory at rest: no server running";
  }
}

// Which part the phone view frames at time t.
function focusAt(time) {
  const s = stateAt(time);
  switch (s.name) {
    case "lock": case "catalog": case "second": return "global";
    case "check": return s.u < 0.3 ? "base" : "keyrow";
    case "open": case "unseal": return s.u < 0.2 && s.name === "unseal" ? "keyrow" : "nusadb";
    case "spill": case "image": case "replay": return "nusadb";
    case "write": case "spillpage": case "segment": return "cache";
    case "rename": case "truncate": return "nusadb";
    case "snapmk": case "snaplink": case "hold": return "snap";
    default: return "base";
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
const held = byData("held");
const frames = byData("fr");
const tiles = byData("tile");
const dirty = byData("dirty");
const ckpt = byData("ckpt");
const snap = byData("snap");
const fly = byData("fly");
const spillEl = byData("spill");
const segB = q("[data-segb]");
const ghost = q("[data-ghost]");
const walSize = q("[data-walsize]");
const screenScale = (el) => {
  const m = el.getScreenCTM();
  return m ? Math.hypot(m.a, m.b) || 1 : 1;
};
const links = qa("[data-link]").map((g) => {
  const paths = [...g.querySelectorAll(".dd-draw")];
  return {
    key: g.dataset.link, g, paths, len: paths[0].getTotalLength(), head: g.querySelector("[data-head]"),
    flow: g.querySelector("[data-flow]"), fhead: g.querySelector("[data-fhead]"), last: "", lastFlow: "",
  };
});

// which parts are at full tone in each phase
const ACT = {
  idle: ["disk", "global", "nusadb", "shop"],
  lock: ["global", "front"], catalog: ["global"], check: ["nusadb", "shop", "front"], second: ["global", "front"],
  open: ["nusadb", "front"], unseal: ["nusadb", "front"], spill: ["nusadb"], image: ["nusadb", "front"], replay: ["nusadb"],
  write: ["nusadb", "front"], spillpage: ["nusadb", "front"], segment: ["nusadb", "front"], rename: ["nusadb"], truncate: ["nusadb"],
  snapmk: ["snap"], snaplink: ["nusadb", "snap"], hold: ["global", "nusadb", "snap"], reset: ["disk", "global", "nusadb", "shop"],
};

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
// a page copy on its way to its file: it rides the trace from the page cache (c2n), then climbs onto
// the files to the spill file or the pages folder (GEO.FLYTO); f 0..1 by length
function flyAt(key, f) {
  const path = GEO.LINKS.c2n.map(([x, y]) => [x, y, 1.2]).concat(GEO.FLYTO[key]);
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

let lastPhase = "", lastText = "", lastWal = "";
function draw(time) {
  const s = stateAt(time);
  const fade = s.fade;

  svg.style.setProperty("--dd-up", String(fix(0.45 + 0.55 * s.server)));
  show(held.cluster, s.held.cluster * fade);
  show(held.nusadb, s.held.nusadb * fade);
  Object.entries(s.hit).forEach(([key, a]) => show(hits[key], a * fade));
  show(ghost, s.ghost);
  links.forEach((d) => drawLink(d, s.draw[d.key] || 0, (s.flow[d.key] || 0) * fade, time));

  // btree.wal of nusadb: three frames at rest, three more appended, all gone at the truncate
  for (let n = 0; n < 6; n++) {
    const f = Math.max(0, Math.min(1, s.wal - n));
    show(frames[n], (1 - s.drop) * (n < 3 ? 1 : f));
    move(frames[n], [n >= 3 ? 10 * (1 - ease(f)) : 0, 0, 6 * ease(s.drop)]);
  }
  if (walSize && s.walText !== lastWal) {
    lastWal = s.walText;
    walSize.textContent = s.walText;
  }

  // the page cache
  for (let n = 0; n < 8; n++) {
    const t = s.tiles[n];
    show(tiles[n], t.load * (1 - t.gone) * fade);
    show(dirty[n], t.dirty);
  }

  // the spill file: made, then only the open file without its name
  show(spillEl.file, s.spill.make * (1 - s.spill.lift) * fade);
  show(spillEl.open, s.spill.lift * fade);

  // the checkpoint: a new segment, a new image
  riseIn(segB, s.segB * fade, 6);
  show(ckpt["0"], 1 - s.ckpt * fade);
  riseIn(ckpt["1"], s.ckpt * fade, 6);

  // the snapshot
  for (const [key, el] of Object.entries(snap)) riseIn(el, s.snap[key] * fade, 4);

  // what flies
  for (const [key, el] of Object.entries(fly)) {
    const on = s.fly && s.fly.key === key;
    show(el, on ? Math.min(1, s.fly.f * 8) * (1 - ease((s.fly.f - 0.92) / 0.08)) : 0);
    if (on) move(el, flyAt(key, s.fly.f));
  }

  // words
  const text = readoutAt(time);
  if (text !== lastText) {
    lastText = text;
    if (readout) readout.textContent = text;
  }
  if (s.name !== lastPhase) {
    lastPhase = s.name;
    svg.dataset.act = ACT[s.name].join(" ");
    if (liveRegion && fig.contains(document.activeElement)) liveRegion.textContent = text;
  }
}

// ---------------------------------------------------------------- loop and controls
const STILL_AT = STARTS[PH.hold] + 1; // reduced motion and no script: checkpointed, snapshot made
const pinned = /[#&]dd=([\d.]+)/.exec(location.hash);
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
