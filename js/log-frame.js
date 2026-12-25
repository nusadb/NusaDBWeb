/* The log frame drawing on the docs page (How NusaDB works, The log): one
   frame of btree.wal as cells on the file, lsn, len and crc32 then the
   body, with their byte offsets and the bracket over the bytes the CRC32
   covers. The body takes its three forms in turn: stored, lz4 and sealed.
   The drawing is figures/log-frame.svg (the still frame, also shown as
   an <img> without script). Near the viewport this script inlines it, so
   the site's colour tokens and theme switch apply, and plays the loop.
   Off screen nothing is drawn, but the loop's clock keeps wall time; with
   reduced motion it holds the still frame. Click or Space pauses.
   Generated from the figure sources (model + live layer); edit those, not
   this file. */
(function () {
  "use strict";
  if (!window.fetch || !("IntersectionObserver" in window)) return;
  document.querySelectorAll('[data-anim="log-frame"]').forEach(setup);

  function setup(fig) {
  var stage = fig.querySelector("[data-src]");
  if (!stage) return;
  function fallback() {
    if (stage.querySelector("svg, img")) return;
    var img = new Image(600, 108);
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
        stage.setAttribute("aria-label", "Log frame. Press Space to pause or play.");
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

const GEO = {"P":{"origin":[74.32595573440642,141.4666130120903],"scale":0.6817212547071815,"azimuth":90,"elevation":40},"WIDTH":760,"HEIGHT":260,"CROPS":{"start":[10,63.62,278.8,132.76],"head":[135.76,63.62,278.8,132.76],"crc":[135.76,63.62,278.8,132.76],"body":[400.76,63.62,278.8,132.76],"end":[433.61,63.62,278.8,132.76]},"EXTENT":[10,63.62,740,132.76],"SHIFT":{"stored":0,"lz4":45.360000000000014,"sealed":90.72000000000003}};
// Log frame on btree.wal: one pure timeline. Every pose the page draws and every word it prints
// comes from stateAt(t) and the tables below. Inlined into the page with "export " stripped.
//
// The layout is the log writer's (nusadb-wal writer.rs, crypto.rs). The byte counts are those of a
// real run of the writer (logrec/probe-run.txt): a commit record is 17 bytes, stored as is in an
// 18-byte body; a put record of 122 bytes is lz4-compressed to 116, a 117-byte body; sealed, that
// body becomes 12 + 117 + 16 = 145 bytes. The lsn numbers are illustrative.

const MODEL = {
  lsn: 1206,
  forms: {
    stored: { payload: 17, body: 18, frame: 34 },
    lz4: { payload: 122, packed: 116, body: 117, frame: 133 },
    sealed: { plain: 117, body: 145, frame: 161 },
  },
};
const FORMS = ["stored", "lz4", "sealed"];
// the header cells: key, name, the lines under it, byte offset
const HEAD = [
  { key: "lsn", name: "lsn", lines: ["u64", "log position"], off: "0" },
  { key: "len", name: "len", lines: ["u32", "body bytes"], off: "8" },
  { key: "crc", name: "crc32", lines: ["u32", "of lsn, len, body"], off: "12" },
];
// the body in each form: its cells, byte offsets, and where the frame ends
const BODY = {
  stored: [
    { key: "kind", name: "kind", lines: ["u8", "0 = stored"], off: "16" },
    { key: "payload", name: "payload", lines: ["17 B", "stored as is"], off: "17" },
  ],
  lz4: [
    { key: "kind", name: "kind", lines: ["u8", "1 = lz4"], off: "16" },
    { key: "payload", name: "payload", lines: ["122 B", "lz4 to 116 B"], off: "17" },
  ],
  sealed: [
    { key: "nonce", name: "nonce", lines: ["12 bytes"], off: "16" },
    { key: "ct", name: "ciphertext", lines: ["AES-256-GCM-SIV", "of kind + payload"], off: "28" },
    { key: "tag", name: "tag", lines: ["16 bytes"], off: "145" },
  ],
};
const END = { stored: "34", lz4: "133", sealed: "161" };

// Phases in order: [name, seconds, the form the body has]
const PHASES = [
  ["idle", 1.8, "stored"],
  ["lsn", 2.6, "stored"],
  ["len", 2.6, "stored"],
  ["crc", 2.6, "stored"],
  ["cover", 3.0, "stored"],
  ["body", 2.6, "stored"],
  ["stored", 3.2, "stored"],
  ["lz4", 3.8, "lz4"],
  ["sealed", 4.0, "sealed"],
  ["sealcrc", 3.2, "sealed"],
  ["hold", 2.4, "sealed"],
  ["back", 2.0, "stored"],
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
const HIT_KEYS = ["lsn", "len", "crc", "kind", "payload", "nonce", "ct", "tag"];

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
//   form: weights of the three body forms (they cross over at the start of a phase that changes it)
//   hit[key]: a cell is lit (body cells: in the form shown); bracket: the CRC bracket is lit
function stateAt(time) {
  const t = ((time % LOOP) + LOOP) % LOOP;
  const i = phaseAt(t);
  const u = through(i, t);
  const name = PHASES[i][0];
  const now = PHASES[i][2];
  const before = PHASES[(i + PHASES.length - 1) % PHASES.length][2];
  const f = before === now ? 1 : span(u, 0.02, 0.24);
  const form = Object.fromEntries(FORMS.map((k) => [k, 0]));
  form[now] += f;
  form[before] += 1 - f;
  const s = {
    t, i, u, name, form, now, f,
    hit: Object.fromEntries(HIT_KEYS.map((k) => [k, 0])),
    bracket: 0,
  };
  const lit = (a, b) => span(u, a, a + 0.14) * (1 - span(u, b, b + 0.1));
  if (name === "lsn" || name === "len" || name === "crc") s.hit[name] = lit(0.1, 0.88);
  if (name === "cover" || name === "sealcrc") {
    s.bracket = lit(0.12, 0.88);
    s.hit.crc = name === "cover" ? lit(0.12, 0.88) * 0.5 : 0;
  }
  if (name === "body") s.hit.kind = s.hit.payload = lit(0.1, 0.88);
  if (name === "stored" || name === "lz4") {
    s.hit.kind = lit(0.24, 0.55);
    s.hit.payload = lit(0.55, 0.88);
  }
  if (name === "sealed") {
    s.hit.nonce = lit(0.24, 0.48);
    s.hit.ct = lit(0.46, 0.7);
    s.hit.tag = lit(0.68, 0.88);
  }
  return s;
}

// What the head of the figure says at time t (one line).
function readoutAt(time) {
  const s = stateAt(time);
  const F = MODEL.forms;
  switch (s.name) {
    case "lsn": return `byte 0: lsn, u64, 8 bytes; the record's log position, ${MODEL.lsn}`;
    case "len": return `byte 8: len, u32, 4 bytes; the body's length, ${F.stored.body} here`;
    case "crc": return "byte 12: crc32, u32, 4 bytes";
    case "cover": return "the CRC32 covers lsn, len and the body, not its own 4 bytes";
    case "body": return "byte 16: the body, len bytes; a kind byte, then the payload";
    case "stored": return `a ${F.stored.payload}-byte commit record, at most 64: kind 0, stored as is; len ${F.stored.body}`;
    case "lz4": return `a ${F.lz4.payload}-byte put record, over 64: kind 1, lz4 to ${F.lz4.packed} bytes; len ${F.lz4.body}`;
    case "sealed": return `--encryption-key-file: nonce 12 + ciphertext ${F.sealed.plain} + tag 16; len ${F.sealed.body}`;
    case "sealcrc": return "sealed, the CRC is taken over the sealed bytes; the aad binds the lsn";
    case "hold": return `frame ${MODEL.lsn}, sealed: 16 + ${F.sealed.body} = ${F.sealed.frame} bytes on btree.wal`;
    case "back": return `a small record again: stored as is, frame ${F.stored.frame} bytes`;
    default: return `frame ${MODEL.lsn} on btree.wal: a 16-byte header, then the body`;
  }
}

// Which part the phone view frames at time t.
function focusAt(time) {
  const s = stateAt(time);
  switch (s.name) {
    case "lsn": case "len": return "head";
    case "crc": return "crc";
    case "cover": case "sealcrc": return "crc";
    case "body": case "stored": case "lz4": case "back": return "body";
    case "sealed": return s.u < 0.6 ? "body" : "end";
    case "hold": return "end";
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
const forms = byData("form");
const brlit = byData("brlit");
const nextEl = q("[data-next]");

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

// wide screens: the drawing's extent; narrow: the view follows the field named (tau 0.3 s)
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

let lastPhase = "", lastText = "", lastKey = "";
function draw(time) {
  const s = stateAt(time);
  // the body's forms cross over; the incoming one settles down onto the file, the frame after it
  // moves with the body's end
  const key = FORMS.map((f) => s.form[f].toFixed(3)).join(" ");
  if (key !== lastKey) {
    lastKey = key;
    FORMS.forEach((f) => {
      const w = s.form[f];
      show(forms[f], w);
      move(forms[f], [0, 0, f === s.now ? 5 * (1 - ease(w)) : 0]);
    });
    move(nextEl, [FORMS.reduce((sum, f) => sum + s.form[f] * GEO.SHIFT[f], 0), 0, 0]);
  }
  ["lsn", "len", "crc"].forEach((k) => show(hits[k], s.hit[k]));
  FORMS.forEach((f) => BODY[f].forEach((c) => show(hits[`${f}-${c.key}`], s.hit[c.key] * s.form[f])));
  show(brlit.a, s.bracket);
  FORMS.forEach((f) => show(brlit[f], s.bracket * s.form[f]));

  const text = readoutAt(time);
  if (text !== lastText) {
    lastText = text;
    if (readout) readout.textContent = text;
  }
  if (s.name !== lastPhase) {
    lastPhase = s.name;
    svg.dataset.act = "disk";
    if (liveRegion && fig.contains(document.activeElement)) liveRegion.textContent = text;
  }
}

// ---------------------------------------------------------------- loop and controls
const STILL_AT = STARTS[PH.sealcrc] + 1.4; // reduced motion and no script: the sealed body, the CRC bracket lit
const pinned = /[#&]lf=([\d.]+)/.exec(location.hash);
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
