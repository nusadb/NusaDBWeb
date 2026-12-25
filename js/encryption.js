/* The Encryption at rest drawing on the docs page (How NusaDB works):
   the master key file and btree.wal.key, the data key that seals the
   segments, the checkpoint image and the log, the spill keys that never
   leave the process, and each sealed string (nonce, ciphertext, tag) with
   the associated data that binds it to its place, until a page moved to
   another slot fails its tag. The drawing is figures/encryption.svg (the
   still frame, also shown as an <img> without script). Near the viewport
   this script inlines it, so the site's colour tokens and theme switch
   apply, and plays the timeline. Off screen it stops; with reduced motion
   it holds the still frame. Click or Space pauses. Generated from the
   figure sources (model + live layer); edit those, not this file. */
(function () {
  "use strict";
  if (!window.fetch || !("IntersectionObserver" in window)) return;
  // the docs figure frame marked data-anim="encryption" (figure.fig.fig-live)
  document.querySelectorAll('[data-anim="encryption"]').forEach(setup);

  function setup(fig) {
  var stage = fig.querySelector("[data-src]");
  if (!stage) return;
  function fallback() {
    if (stage.querySelector("svg, img")) return;
    var img = new Image(600, 262);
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
        svg.removeAttribute("width");
        svg.removeAttribute("height");
        stage.tabIndex = 0;
        stage.setAttribute("role", "group");
        stage.setAttribute("aria-roledescription", "animated figure");
        stage.setAttribute("aria-label", "Encryption at rest figure. Press Space to pause or play.");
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

const GEO = {"P":{"origin":[380,341.70969884163935],"scale":1.11683615775788,"azimuth":90,"elevation":40},"CROPS":{"keysA":[43.43,61.76,269.11,269.11],"keysB":[201.65,75.89,240.86,240.86],"tray":[331.62,49.2,336.92,323.61],"trayL":[43.43,81.1,291.71,291.71],"files":[97.11,49.2,260.63,260.63],"seg":[345.75,49.2,308.67,308.67],"spill":[470.06,68.83,254.98,254.98]},"EXTENT":[10,49.2,740,323.61],"PROBE":[-22,60.5],"LINKS":{"t2seg":[[226.4,-34,0],[236,-34,0],[236,-181.6,0],[236,-182.6,2.4],[236,-196,2.4],[85,-196,2.4],[85,-207.6,2.4]],"t2ckpt":[[226.4,-34,0],[236,-34,0],[236,-181.6,0],[236,-182.6,2.4],[236,-196,2.4],[-72,-196,2.4],[-72,-207.6,2.4]],"t2wal":[[226.4,-34,0],[236,-34,0],[236,-181.6,0],[236,-182.6,2.4],[236,-196,2.4],[-159,-196,2.4],[-159,-207.6,2.4]],"mk2key":[[-141.6,-147,0],[-122.4,-147,0]],"key2dk":[[-51.6,-147,0],[-34.4,-147,0]],"t2spill":[[226.4,-34,0],[236,-34,0],[236,-127,0],[111,-127,0],[111,-135.6,0]],"t2tmp":[[226.4,-34,0],[236,-34,0],[236,-127,0],[192,-127,0],[192,-135.6,0]],"dk2aes":[[0,-136.6,0],[0,-126,0],[-154,-126,0],[-154,-81,0],[-140.4,-81,0]],"sk2aes":[[-167.6,-68,0],[-140.4,-68,0]],"aes2t":[[-51.6,-74,0],[-38,-74,0],[-38,-34,0],[-26.4,-34,0]]},"SLOT_STEP":49,"HOP":18};
// Encryption at rest, as one pure timeline. Every pose the page draws and every word it prints comes
// from stateAt(t) and the tables below. Inlined into the page with "export " stripped.
//
// Sizes come from the engine source (STATE.md "Encryption figure" lists file:line for each): a sealed
// string is nonce 12 + ciphertext + tag 16; a page is 8192 B, so a sealed page slot is 8220 B; a log
// record's AAD is domain 1, scope 0, lsn (17 B); a page's is domain 3, page id u64, slot u32 and the
// segment name (37 B for an incremental segment), 50 B. Page ids, slots, the generation, lsn 1206 and
// its 117-byte body (from the Log records probe) are illustrative.

const MODEL = {
  lsn: 1206, body: 117, sealed: 145, // the Log records figure's update, sealed
  covered: 1205, // the image covers lsn 1205; its segment's name starts with it
  segName: 37, // {covered_lsn:020}-{stamp:016x}
  page: 8192, slot: 8220, // PAGE_SIZE, SEALED_PAGE_SIZE
  slots: [
    { slot: 0, page: 3 },
    { slot: 1, page: 1180 },
    { slot: 2, page: 563 },
    { slot: 3, page: 1214 },
  ],
};

// The strings the tray shows, one at a time. Each cell: [name, value, width in world units].
// aad: what the seal is bound to (not stored); sealed: what is written.
const STRINGS = [
  { key: "env", aad: [["nusadb data key 1", "17 B", 76], ["id", "16 B", 26]], sealed: [["nonce", "12 B", 30], ["data key", "32 B", 44], ["tag", "16 B", 26]] },
  { key: "log", aad: [["domain", "1", 30], ["scope", "0", 28], ["lsn", "1206", 28]], sealed: [["nonce", "12 B", 30], ["ciphertext", "117 B", 66], ["tag", "16 B", 26]] },
  { key: "dir", aad: [["domain", "4", 30], ["header", "44 B", 30], ["names", "39 B", 30]], sealed: [["nonce", "12 B", 30], ["directory", "80 B", 52], ["tag", "16 B", 26]] },
  { key: "rec", aad: [["domain", "2", 30], ["covers", "1205", 30], ["n", "1", 22]], sealed: [["nonce", "12 B", 30], ["ciphertext", "record", 66], ["tag", "16 B", 26]] },
  { key: "page", aad: [["domain", "3", 30], ["page", "1180", 28], ["slot", "1", 24], ["segment name", "37 B", 56]], sealed: [["nonce", "12 B", 30], ["ciphertext", "8192 B", 122], ["tag", "16 B", 26]] },
  { key: "spill", aad: [["domain", "5", 30], ["page", "1214", 28], ["gen", "3", 22]], sealed: [["nonce", "12 B", 30], ["ciphertext", "8192 B", 122], ["tag", "16 B", 26]] },
  { key: "exec", aad: [["nusadb spill record", "19 B", 84]], sealed: [["nonce", "12 B", 30], ["ciphertext", "rows", 66], ["tag", "16 B", 26]] },
  { key: "read", aad: [["domain", "3", 30], ["page", "1180", 28], ["slot", "1", 24], ["segment name", "37 B", 56]], sealed: [["nonce", "12 B", 30], ["ciphertext", "8192 B", 122], ["tag", "fails", 26]], fail: true },
];
const SK = Object.fromEntries(STRINGS.map((s, n) => [s.key, n]));

const STEPS = [
  { title: "The data key", act: ["keys", "dkey", "tray"] },
  { title: "Pages in a segment", act: ["dkey", "seal", "tray", "seg"] },
  { title: "The checkpoint image", act: ["dkey", "seal", "tray", "ckpt"] },
  { title: "A log record", act: ["dkey", "seal", "tray", "wal"] },
  { title: "Spill files", act: ["skey", "seal", "tray", "spill"] },
  { title: "A moved page", act: ["seal", "tray", "seg", "reader"] },
];

// Phases in order: [name, seconds, step].
const PHASES = [
  ["idle", 1.2, 0],
  ["unseal", 5.2, 0],
  ["pages", 6.4, 1],
  ["dir", 4.6, 2],
  ["rec", 3.8, 2],
  ["log", 5.6, 3],
  ["spill", 4.4, 4],
  ["exec", 4.0, 4],
  ["swap", 3.6, 5],
  ["read", 5.4, 5],
  ["hold", 2.0, 5],
  ["reset", 1.8, 5],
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
const LINK_KEYS = ["mk2key", "key2dk", "dk2aes", "sk2aes", "aes2t", "t2wal", "t2ckpt", "t2seg", "t2spill", "t2tmp"];
const HIT_KEYS = ["master", "keyf", "dkey", "skey", "aes", "wal", "dir", "rec", "spill", "tmp"];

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

// The whole picture at time t. Opacities and progress values are 0..1.
// str: which string the tray shows (index into STRINGS) and its opacity; slots: how far each segment
// slot is written (0..1); swap: 0..1, slots 1 and 2 exchanged; fail: the read's tag and slot 1 marked.
function stateAt(time) {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const i = phaseAt(t);
  const u = through(i, t);
  const done = (name) => i > PH[name];
  const now = (name) => i === PH[name];
  const s = {
    t, i, u, step: PHASES[i][2], fade: 1,
    str: { n: -1, show: 0 },
    draw: Object.fromEntries(LINK_KEYS.map((key) => [key, 0])),
    flow: {},
    hit: Object.fromEntries(HIT_KEYS.map((key) => [key, 0])),
    frame: 0, dir: 0, rec: 0, slots: [0, 0, 0, 0], slotOn: [0, 0, 0, 0], swap: 0, fail: 0,
    probe: { show: 0, at: 0 },
  };
  const dr = s.draw;
  const showStr = (key, a, b, c = 1.1, d = 1.2) => {
    s.str = { n: SK[key], show: span(u, a, b) * (1 - span(u, c, d)) };
  };

  // 1: the envelope in btree.wal.key opens under the master key: the data key, in memory
  if (now("unseal")) {
    s.hit.master = pulse(u, 0.04, 0.5);
    dr.mk2key = span(u, 0.1, 0.32);
    s.flow.mk2key = u > 0.1 && u < 0.6 ? 1 : 0;
    s.hit.keyf = pulse(u, 0.26, 0.74);
    showStr("env", 0.3, 0.42);
    dr.key2dk = span(u, 0.56, 0.78);
    s.flow.key2dk = u > 0.56 ? 1 : 0;
    s.hit.dkey = pulse(u, 0.72, 1.2);
  } else if (done("unseal")) Object.assign(dr, { mk2key: 1, key2dk: 1 });

  // 2..4: the data key seals what the database writes: the string forms, then leaves for its file
  const seal = (key, link, hitKey, a = 0.24, b = 0.36) => {
    s.hit.dkey = pulse(u, 0, 0.36);
    dr.dk2aes = Math.max(dr.dk2aes, span(u, 0, 0.2));
    s.flow.dk2aes = u < 0.4 ? 1 : 0;
    s.hit.aes = pulse(u, 0.12, 0.5);
    dr.aes2t = Math.max(dr.aes2t, span(u, 0.18, 0.32));
    s.flow.aes2t = u > 0.18 && u < 0.56 ? 1 : 0;
    showStr(key, a, b);
    dr[link] = Math.max(dr[link], span(u, 0.5, 0.72));
    s.flow[link] = u > 0.5 ? 1 : 0;
    if (hitKey) s.hit[hitKey] = pulse(u, 0.68, 1.2);
  };
  const sealedOnce = (link) => {
    dr.dk2aes = 1;
    dr.aes2t = 1;
    dr[link] = 1;
  };
  if (now("log")) {
    seal("log", "t2wal", "wal");
    s.frame = span(u, 0.66, 0.8);
  } else if (done("log")) sealedOnce("t2wal"), (s.frame = 1);
  if (now("dir")) seal("dir", "t2ckpt", "dir"), (s.dir = span(u, 0.66, 0.8));
  else if (done("dir")) sealedOnce("t2ckpt"), (s.dir = 1);
  if (now("rec")) seal("rec", "t2ckpt", "rec"), (s.rec = span(u, 0.66, 0.8));
  else if (done("rec")) s.rec = 1;
  if (now("pages")) {
    seal("page", "t2seg", null, 0.2, 0.3);
    // the slots are written in order; the tray shows slot 1's page (1180)
    for (let n = 0; n < 4; n++) {
      s.slots[n] = span(u, 0.56 + n * 0.1, 0.64 + n * 0.1);
      s.slotOn[n] = pulse(u, 0.56 + n * 0.1, 0.7 + n * 0.1);
    }
  } else if (done("pages")) sealedOnce("t2seg"), (s.slots = [1, 1, 1, 1]);

  // 5: spill files are sealed under keys that never leave the process
  const spill = (key, link, hitKey) => {
    s.hit.skey = pulse(u, 0, 0.4);
    dr.sk2aes = Math.max(dr.sk2aes, span(u, 0, 0.22));
    s.flow.sk2aes = u < 0.44 ? 1 : 0;
    s.hit.aes = pulse(u, 0.14, 0.52);
    dr.aes2t = 1;
    s.flow.aes2t = u > 0.18 && u < 0.56 ? 1 : 0;
    showStr(key, 0.24, 0.36);
    dr[link] = Math.max(dr[link], span(u, 0.5, 0.74));
    s.flow[link] = u > 0.5 ? 1 : 0;
    s.hit[hitKey] = pulse(u, 0.7, 1.2);
  };
  if (now("spill")) spill("spill", "t2spill", "spill");
  else if (done("spill")) (dr.sk2aes = 1), (dr.t2spill = 1);
  if (now("exec")) spill("exec", "t2tmp", "tmp");
  else if (done("exec")) dr.t2tmp = 1;

  // 6: slots 1 and 2 exchanged; page 1180 is read from slot 1 and fails its tag
  if (now("swap")) s.swap = span(u, 0.15, 0.85);
  if (i > PH.swap) s.swap = 1;
  if (now("read")) {
    s.probe = { show: span(u, 0, 0.12), at: span(u, 0.04, 0.3) };
    s.hit.aes = pulse(u, 0.34, 0.7);
    showStr("read", 0.4, 0.52);
    s.fail = span(u, 0.64, 0.76);
  }
  if (now("hold")) {
    s.probe = { show: 1, at: 1 };
    s.str = { n: SK.read, show: 1 };
    s.fail = 1;
  }
  if (now("reset")) {
    s.fade = 1 - ease(u / 0.5);
    s.probe = { show: 1 - ease(u / 0.4), at: 1 };
    s.str = { n: SK.read, show: 1 - ease(u / 0.4) };
    s.fail = 1;
    if (u >= 0.5) {
      Object.assign(s, { fade: 1, frame: 0, dir: 0, rec: 0, slots: [0, 0, 0, 0], swap: 0, fail: 0, str: { n: -1, show: 0 }, probe: { show: 0, at: 0 } });
      LINK_KEYS.forEach((key) => (dr[key] = 0));
    }
  }
  return s;
}

// What the readout prints at time t (one line).
function readoutAt(time) {
  const s = stateAt(time);
  const M = MODEL;
  switch (PHASES[s.i][0]) {
    case "unseal": return "btree.wal.key holds the data key sealed under the master key: 12 + 32 + 16 = 60 B";
    case "log": return `log record at lsn ${M.lsn}: aad 1, 0, ${M.lsn}; 12 + ${M.body} + 16 = ${M.sealed} B`;
    case "dir": return "image page directory: aad 4, the image header and its segment names";
    case "rec": return `image records: aad 2, lsn ${M.covered} covered, position in the image`;
    case "pages": return `page 1180 at slot 1 of the segment: aad 3, 1180, 1, its name; 12 + ${M.page} + 16 = ${M.slot} B`;
    case "spill": return "btree.wal.spill: aad 5, page id, write generation, under a key that is never written";
    case "exec": return "query spill files in tmp/: aad \"nusadb spill record\", under a key that is never written";
    case "swap": return "slots 1 and 2 exchanged: each sealed page is intact";
    case "read": return s.fail > 0.5 ? "page 1180 in the segment fails authentication: it was altered, moved, or written under another key" : "read page 1180 from slot 1: aad 3, 1180, 1, its name";
    case "hold": case "reset": return "page 1180 in the segment fails authentication: it was altered, moved, or written under another key";
    default: return "--encryption-key-file names the master key; it never touches the data directory";
  }
}
const stepWords = (step) => `Step ${step + 1} of ${STEPS.length}. ${STEPS[step].title}.`;

// Which part the phone view frames at time t.
function focusAt(time) {
  const s = stateAt(time);
  const name = PHASES[s.i][0];
  switch (name) {
    case "idle": return "keysA";
    case "unseal": return s.u < 0.5 ? "keysA" : s.u < 0.8 ? "keysB" : "tray";
    case "pages": return s.u < 0.5 ? "tray" : "seg";
    case "dir": case "rec": case "log": return s.u < 0.5 ? "tray" : "files";
    case "spill": case "exec": return s.u < 0.24 ? "trayL" : s.u < 0.5 ? "tray" : "spill";
    case "swap": return "seg";
    case "read": return s.u < 0.5 ? "seg" : "tray";
    default: return "tray";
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
const strs = byData("str");
const slots = byData("slot");
const hits = byData("hit");
const frame = q("[data-frame]");
const pieces = byData("piece");
const fail = q("[data-fail]");
const tagFail = q("[data-tagfail]");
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
// an object that drops into place as it appears
const riseIn = (el, f, by = 7, dx = 0) => {
  show(el, Math.min(1, f * 1.6));
  move(el, [dx, 0, by * (1 - ease(f))]);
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

// slots 1 and 2 exchanged: slot 1's page is lifted, carried over and set down; slot 2's slides under it
function swapMoves(w) {
  const up = ease(w / 0.3), across = ease((w - 0.3) / 0.4), down = ease((w - 0.7) / 0.3);
  return {
    1: [GEO.SLOT_STEP * across, 0, GEO.HOP * (up - down)],
    2: [-GEO.SLOT_STEP * across, 0, 0],
  };
}

let lastStep = -1, lastText = "";
function draw(time) {
  const s = stateAt(time);
  const fade = s.fade;

  // the string at hand on the tray
  Object.entries(strs).forEach(([n, el]) => {
    const f = Number(n) === s.str.n ? s.str.show * fade : 0;
    riseIn(el, f, 6);
  });
  show(tagFail, s.fail * fade);

  // links: drawn in once, dim afterwards, a dash flowing while active
  links.forEach((d) => drawLink(d, s.draw[d.key] || 0, (s.flow[d.key] || 0) * fade, time));
  Object.entries(s.hit).forEach(([key, a]) => {
    show(hits[key], a * fade);
    show(hits[`${key}f`], a * fade);
  });
  s.slotOn.forEach((a, n) => show(hits[`slot${n}`], a * fade));

  // the files: frame 1206 lands on btree.wal, the segment's slots are written, two are exchanged
  riseIn(frame, s.frame * fade, 8);
  riseIn(pieces.dir, s.dir * fade, 8);
  riseIn(pieces.rec, s.rec * fade, 8);
  const moves = swapMoves(s.swap);
  Object.entries(slots).forEach(([n, el]) => {
    const f = s.slots[n] * fade;
    show(el, Math.min(1, f * 1.6));
    const m = moves[n] || [0, 0, 0];
    move(el, [m[0], 0, m[2] + 8 * (1 - ease(f))]);
  });
  show(fail, s.fail * fade);

  // the reader
  show(token, s.probe.show * fade);
  if (s.probe.show > 0) move(token, [GEO.PROBE[0] + (GEO.PROBE[1] - GEO.PROBE[0]) * s.probe.at, 0, 0]);

  // words
  const text = readoutAt(time);
  if (text !== lastText) {
    lastText = text;
    if (readout) readout.textContent = text;
  }
  if (s.step !== lastStep) {
    lastStep = s.step;
    svg.dataset.act = STEPS[s.step].act.join(" ");
    if (liveRegion && fig.contains(document.activeElement)) liveRegion.textContent = stepWords(s.step);
  }
  return s.step;
}

// ---------------------------------------------------------------- loop and controls
const STILL_AT = STARTS[PH.log] + 0.8 * PHASES[PH.log][1]; // reduced motion: every file sealed, the log string on the tray
const pinned = /[#&]enc=([\d.]+)/.exec(location.hash);
let clock = pinned ? Number(pinned[1]) : still.matches ? STILL_AT : 0;
let playing = !still.matches && !pinned;
let raf = 0, last = 0, visible = false, viewMoving = true;
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  if (playing) clock += dt;
  draw(clock);
  viewMoving = follow(clock, dt, still.matches);
  raf = visible && (playing || viewMoving) ? requestAnimationFrame(tick) : 0;
}
const run = () => {
  if (!raf && visible) {
    last = 0;
    raf = requestAnimationFrame(tick);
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
  if (liveRegion) liveRegion.textContent = stepWords(lastStep < 0 ? 0 : lastStep);
});
still.addEventListener?.("change", () => {
  playing = !still.matches && !pinned;
  if (still.matches) clock = STILL_AT;
  draw(clock);
  follow(clock, 0, true);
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
