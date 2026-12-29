import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

/* ════════════════════════════════════════════════════════════════════════
   ✏️  EDIT ME — everything you'll want to tweak lives in this top block
   ════════════════════════════════════════════════════════════════════════ */

/* ── 1. FLYER IMAGES ─────────────────────────────────────────────────────
   Folder + list of card faces. Add / remove / rename lines freely.
   (These are 1280px-tall WebP copies of your PNGs — 4:5 and 5:7 both work; cards take the artwork's shape.)   */
const FLYER_DIR = './assets/flyers/';
const FLYERS = [
  { file: 'CRT.webp',        name: 'CRT'        },
  { file: 'Chrome.webp',     name: 'Chrome'     },
  { file: 'Heat.webp',       name: 'Heat'       },
  { file: 'Hyperpop.webp',   name: 'Hyperpop'   },
  { file: 'Ice.webp',        name: 'Ice'        },
  { file: 'Internet.webp',   name: 'Internet'   },
  { file: 'Pink-Stars.webp', name: 'Pink Stars' },
  { file: 'Y2K.webp',        name: 'Y2K'        },
  { file: '1-4236.webp',     name: 'Circuit'    },
  { file: '2-4233.webp',     name: 'Block'      },
  { file: '3-4238.webp',     name: 'Alert'      },
  { file: '4-4235.webp',     name: 'Blocky'     },
  { file: '5-4232.webp',     name: 'Signal'     },
  { file: '6-4234.webp',     name: 'Gradient'   },
  { file: 'Poster.webp',     name: 'Poster'     },
];

/* ── 2. PACK CONTENTS ────────────────────────────────────────────────────
   'pool'  → each pack draws CARDS_PER_PACK random flyers from FLYERS (no dupes)
   'fixed' → every pack contains exactly the flyers listed in FIXED_SET
   Either way, every card rolls its own random rarity / finish.            */
const PACK_MODE      = 'pool';                 // 'pool' | 'fixed'
const FIXED_SET      = ['Chrome.webp', 'Internet.webp', 'Pink-Stars.webp', 'CRT.webp'];
const CARDS_PER_PACK = 4;

/* ── 3. RARITY ODDS ──────────────────────────────────────────────────────
   `weight` is the pull chance. Weights are relative (they're normalised),
   so 55/25/15/5 = percentages, but 11/5/3/1 would work the same.
   Order matters: lowest tier first (drives the reveal "upgrade" tease).
   Test a finish instantly with  ?force=ultra  (or ?force=rare,ultra,common,uncommon) */
const RARITY_CONFIG = {
  common:   { weight: 55, label: 'Common',     finish: 'Standard Gloss', color: '#f2f2f2' },
  uncommon: { weight: 25, label: 'Uncommon',   finish: 'Matte Foil',     color: '#B6FF00' },
  rare:     { weight: 15, label: 'Rare',       finish: 'Holographic',    color: '#5c86ff' },
  ultra:    { weight:  5, label: 'Ultra Rare', finish: '24K Gold Foil',  color: '#ffc933' },
};

/* ── 4. EVENT INFO ───────────────────────────────────────────────────────
   Shown on the pack wrapper and in the "Details" sheet.                */
const EVENT = {
  title:    'DECADENCE',
  subtitle: 'PREGAME',
  date:     'DEC 30 + 31',
  time:     '5–6 PM',
  address:  '6810 S 15th Pl',
  lineup:   ['DJ Kub', 'DJ Soup', 'Lampie'],
  note:     '',            // ← optional extra line of text at the bottom of the Details sheet
  packArt:  { front: './assets/pack/front.webp', back: './assets/pack/back.webp' },   // ← pack artwork images (front has the printed text)
  packLines: ['deca pregame pack', '2026'],   // ← only used to draw a stand-in pack if the images above fail to load
};

/* ── 5. MOTION / EFFECTS ─────────────────────────────────────────────────
   Common cards land quietly. Anything rarer gets a show that scales with
   the tier: colour halo, expanding ring, sparks, a light sweep across the
   card and a ripple through the background dots.                          */
const FX = {
  pulls:     true,    // the show for uncommon / rare / ultra pulls (false = every card lands quietly)
  ripSparks: false,   // sparks along the tear when the pack opens
  shake:     0.35,    // camera shake on rare + ultra pulls (0 = none, 1 = full)
  swipeHint: true,    // a touch dot slides along the top of the pack to show where to swipe (stops once the visitor starts)
};

/* ── 6. MUSIC ────────────────────────────────────────────────────────────
   Playlist for the controls along the bottom edge. Add / remove / reorder
   lines freely; files live in MUSIC_DIR. Playback starts on the visitor's
   first tap (browsers block sound before that) unless autoplay is false. */
const MUSIC_DIR = './assets/music/';
const TRACKS = [
  { file: 'a-little-bit-trvcy-remix.m4a',   title: 'A Little Bit (TRVCY Remix)',   artist: 'Kaskade & Crankdat' },
  { file: 'one-more-time-zoey808-flip.m4a', title: 'One More Time (Zoey808 Flip)', artist: 'Zoey808' },
  { file: 'section.m4a',                    title: 'Section',                      artist: '' },
  { file: 'give-you-love.m4a',              title: 'Give You Love',                artist: 'SLANDER, Excision, Blanke' },
];
const MUSIC = {
  autoplay: true,
  volume: 0.8,    // where the volume bar starts (0–1)
  max: 0.45,      // how loud the music is with the bar all the way up (1 = the file's full level). Lower = quieter overall.
};

/* ── 6b. VISUALIZER ──────────────────────────────────────────────────────
   Faint bars along the bottom of the backdrop that move with the music.
   Each track needs a matching .viz file next to it — after adding or
   changing a track, run:  python tools/make_viz.py                        */
const VIZ = {
  enabled: true,
  fps: 25, bands: 24,      // must match tools/make_viz.py
  opacity: 0.22,           // how dark the bars are (0–1)
  height: 0.34,            // tallest bar, as a fraction of the screen height
  dots: true,              // dot grid across the whole backdrop; ripples outward on each bass hit
  dotGap: 26,              // spacing between dots, in px
  dotOpacity: 0.16,        // how dark the dots are (0–1)
};

/* ── 7. SOUND EFFECTS ────────────────────────────────────────────────────
   Pack-opening sounds, one file per moment (in ./assets/sfx/). Swap any
   file name for your own recording. Leave a name empty ('') to fall back
   to a simple built-in synthesised sound for that moment.                 */
const SFX = {
  enabled: true,
  volume: 0.55,           // overall level, relative to the music
  files: {
    crinkle: 'crinkle.mp3',   // foil rustle while the pack is handled / torn
    rip:     'rip.mp3',       // the tear
    whoosh:  'whoosh.mp3',    // pack sliding in / away, card coming in
    card:    'card.mp3',      // a card being flicked aside or dealt
    chime:   'chime.mp3',     // a card landing face-up (louder for rarer cards)
    tick:    '',              // each rarity "upgrade" during the spin
    tap:     '',              // small UI click
  },
};
const SFX_DIR = './assets/sfx/';

/* ── 8. VISIT COUNTER ────────────────────────────────────────────────────
   GoatCounter (no cookies). `code` is the first part of your dashboard
   address: https://CODE.goatcounter.com — set it to '' to switch counting off.
   Besides page visits it records four events: "pack-opened", "all-cards-seen", "card-shared" and "pack-shared". */
const ANALYTICS = { code: 'lampie' };

/* ── 9. SHARING ──────────────────────────────────────────────────────────
   "Share" (shown while a card is up) makes a picture of the card with its
   rarity, the odds of pulling it and the site name, and opens the phone's
   share sheet with that picture, a line of text and the link.             */
const SHARE = {
  url:  'https://lampie.net',   // link sent with the picture
  site: 'lampie.net',           // printed on the picture
  tag:  'PU TO THE DECA PREGAME',   // added to the end of every message, before the link
  lines: [                      // the message sent with the picture — one is picked at random each time (the link is added after it)
    'tbh just pu to the pregame',
    "we should go to jacob's deca pregame",
    'whens the last time we really heard Lampie mix',
    'damn bruh DJ soup lowkey ass tbh',
    'look at this crazyyy card i j pulled',
    'God i love gambling',
    'I want u this new years',
    'Im ryan le and I approve this message',
  ],
};

/* Rows of text shown when "Details" is tapped — add / edit lines freely. */
const DETAILS = [
  ['When',   `${EVENT.date} · ${EVENT.time}`],
  ['Where',  EVENT.address],
  ['Lineup', EVENT.lineup.join(' · ')],
];

/* ════════════════════════════════════════════════════════════════════════
   Engine below — no need to edit for normal tweaks
   ════════════════════════════════════════════════════════════════════════ */

const TIERS = Object.keys(RARITY_CONFIG);
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand = (a, b) => a + Math.random() * (b - a);
const ease = {
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inCubic: (t) => t * t * t,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outQuart: (t) => 1 - Math.pow(1 - t, 4),
  outBack: (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2),
  linear: (t) => t,
};

const theme = { dark: false, ink: '26,26,26' };   // set by applyTheme() further down

/* ── visit counter (GoatCounter) ────────────────────────────────────────── */
const isLocal = ['localhost', '127.0.0.1', ''].includes(location.hostname);       // don't count your own testing
if (ANALYTICS.code && !isLocal) {
  const sc = document.createElement('script');
  sc.async = true; sc.src = 'https://gc.zgo.at/count.js';
  sc.dataset.goatcounter = `https://${ANALYTICS.code}.goatcounter.com/count`;
  document.head.appendChild(sc);
}
function track(name) {      // custom event, e.g. track('pack-opened')
  try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) { /* never let counting break the page */ }
}

/* ── tiny tween engine ─────────────────────────────────────────────────── */
const tweens = [];
function tween(target, to, dur, { ease: e = ease.outCubic, delay = 0, onUpdate } = {}) {
  return new Promise((res) => {
    for (const t of tweens) if (t.target === target) for (const k in to) delete t.to[k];
    tweens.push({ target, to: { ...to }, from: null, dur: Math.max(dur, 1e-4), ease: e, delay, t: 0, res, onUpdate });
  });
}
const wait = (s) => tween({}, {}, s);
function updateTweens(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    if (tw.delay > 0) { tw.delay -= dt; continue; }
    if (!tw.from) { tw.from = {}; for (const k in tw.to) tw.from[k] = tw.target[k]; }
    tw.t += dt;
    const p = Math.min(tw.t / tw.dur, 1), e = tw.ease(p);
    for (const k in tw.to) tw.target[k] = tw.from[k] + (tw.to[k] - tw.from[k]) * e;
    if (tw.onUpdate) tw.onUpdate(e, p);
    if (p >= 1) { tweens.splice(tweens.indexOf(tw), 1); tw.res(); }
  }
}

/* ── renderer / scene / camera ─────────────────────────────────────────── */
const canvas = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setClearColor(0x000000, 0);   // the window's CSS backdrop shows through
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.NeutralToneMapping;   // keeps flyer colours true while taming highlights
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const vp = { w: 1, h: 1, left: 0, top: 0 };   // canvas rect inside the OS window
const FOV = 38;
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
const cam = { d: 8, push: 0, shake: 0 };

const CARD_W = 2, CARD_H = 2.5, CARD_T = 0.014, CARD_R = 0.1;
const TABLE_Z = -0.5;   // the tabletop sits this far below the "held" plane (z = 0)
const PACK_W = 2.28, PACK_H = 3.9, PACK_D = 0.27, CRIMP = 0.062, TEAR_V = 0.905;   // proportions match assets/pack/front.webp

function viewSize() {
  const h = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * cam.d;
  return { w: h * camera.aspect, h };
}

/* Procedural studio environment → PMREM. Big softbox on top, cool + magenta
   strip lights at the sides so foil/holo/gold have real highlights to catch,
   and a dim fill behind the camera so metallic flyers stay readable head-on. */
function buildEnvironment() {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(44, 44, 44), new THREE.MeshBasicMaterial({ color: 0x3a3a3a, side: THREE.BackSide })));
  const panel = (w, h, pos, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(18, 10, [0, 17, 5], 9);       // overhead softbox
  panel(4, 24, [-18, 2, 6], 7);       // strip light, left  (crisp highlight on foil)
  panel(4, 24, [18, 2, 6], 5);        // strip light, right
  panel(30, 20, [0, 0, 20], 0.35);    // soft fill from behind the camera
  panel(12, 2, [0, -15, 9], 2.5);     // low bounce
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.03).texture;
  pm.dispose();
  return tex;
}
scene.environment = buildEnvironment();

const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
keyLight.position.set(-3, 5, 6);
scene.add(keyLight);
const rimL = new THREE.PointLight(0xffffff, 0, 14, 2); rimL.position.set(-4.6, 1.2, 0.5); scene.add(rimL);
const rimR = new THREE.PointLight(0xffffff, 0, 14, 2); rimR.position.set(4.6, -0.8, 0.5); scene.add(rimR);
const rim = { k: 0 };

/* ── small procedural textures ─────────────────────────────────────────── */
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}
const glowTex = canvasTex(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)');
  r.addColorStop(0.6, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
});
const raysTex = canvasTex(512, 512, (g) => {
  g.translate(256, 256);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2 + rand(-0.05, 0.05), len = rand(140, 250), w = rand(0.012, 0.05);
    const gr = g.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
    gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0);
    g.lineTo(Math.cos(a - w) * len, Math.sin(a - w) * len); g.lineTo(Math.cos(a + w) * len, Math.sin(a + w) * len); g.fill();
  }
});
const lineTex = canvasTex(8, 64, (g) => {
  const r = g.createLinearGradient(0, 0, 0, 64);
  r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.5, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 8, 64);
});

const FONT = '"Arial Black","Avenir Next","Helvetica Neue",Impact,sans-serif';
function fitText(g, text, maxW, px, style = 'italic 900') {
  do { g.font = `${style} ${px}px ${FONT}`; px -= 2; } while (g.measureText(text).width > maxW && px > 10);
}

/* ── pack artwork: plain white matte pouch, three lines of pixel type ───── */
const SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif';
const PIXEL = '"VT323","Courier New",monospace';      // VT323 is loaded in index.html
function spaced(g, text, cx, y, tracking) {      // canvas text with letter-spacing, centred on cx
  let w = 0; for (const ch of text) w += g.measureText(ch).width + tracking; w -= tracking;
  let x = cx - w / 2; g.textAlign = 'left';
  for (const ch of text) { g.fillText(ch, x, y); x += g.measureText(ch).width + tracking; }
}
function drawPouch(g, W, H) {
  g.fillStyle = '#f6f6f5'; g.fillRect(0, 0, W, H);
  const ch = H * CRIMP;
  for (const y of [0, H - ch]) {                 // heat-sealed ends: a band of fine vertical ridges
    const y0 = y + ch * 0.2, hh = ch * 0.6;
    g.fillStyle = 'rgba(0,0,0,.035)'; g.fillRect(0, y0, W, hh);
    for (let x = 4; x < W; x += 16) {
      g.fillStyle = 'rgba(0,0,0,.075)'; g.fillRect(x, y0, 5, hh);
      g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x + 5, y0, 3, hh);
    }
  }
}
function drawPackFront(logo) {
  return canvasTex(1024, 1700, (g, W, H) => {
    drawPouch(g, W, H);
    const lines = EVENT.packLines, lh = 84, cy = H * 0.49;
    if (logo) {
      const k = Math.min(520 / logo.width, 300 / logo.height);
      g.drawImage(logo, W / 2 - (logo.width * k) / 2, cy - (lines.length * lh) / 2 - logo.height * k - 50, logo.width * k, logo.height * k);
    }
    g.fillStyle = '#0a0a0a'; g.textBaseline = 'middle';
    lines.forEach((t, i) => {
      let px = 76; do { g.font = `400 ${px}px ${PIXEL}`; px -= 2; } while (g.measureText(t).width + t.length * 3 > W - 190 && px > 20);
      spaced(g, t, W / 2, cy + (i - (lines.length - 1) / 2) * lh, 3);
    });
  });
}
function drawPackBack() { return canvasTex(1024, 1700, (g, W, H) => drawPouch(g, W, H)); }
// Tangent-space normal map: a few short creases at the heat seals + faint soft folds —
// just enough for the foil's reflections to break up slightly. (Seal ridges come from the artwork.)
const packNormalTex = (() => {
  const W = 256, H = 440, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }), ch = H * CRIMP;
  g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) {           // a few broad, soft-edged folds across the body
    const r = rand(30, 110), v = Math.random() < 0.5 ? 255 : 0;
    g.save(); g.translate(rand(0, W), rand(ch, H - ch)); g.rotate(rand(0, 3.14)); g.scale(1, rand(0.25, 0.6));
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
    gr.addColorStop(0, `rgba(${v},${v},${v},.14)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
  }
  for (let i = 0; i < 36; i++) {           // short pinch creases right at each seal
    const top = i % 2 === 0, x = rand(0, W), len = rand(14, 55), w = rand(3, 11), lean = rand(-16, 16), v = Math.random() < 0.5 ? 255 : 0;
    const y0 = top ? ch : H - ch, y1 = top ? ch + len : H - ch - len;
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, `rgba(${v},${v},${v},.5)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - w / 2, y0); g.lineTo(x + w / 2, y0); g.lineTo(x + lean + 1, y1); g.lineTo(x + lean - 1, y1); g.fill();
  }
  const sm = document.createElement('canvas'); sm.width = W / 4; sm.height = H / 4;      // cheap blur: down-sample and lay back over
  sm.getContext('2d').drawImage(c, 0, 0, sm.width, sm.height);
  g.globalAlpha = 0.6; g.drawImage(sm, 0, 0, W, H); g.globalAlpha = 1;
  const src = g.getImageData(0, 0, W, H).data, out = g.createImageData(W, H);
  const hgt = (x, y) => src[(clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)) * 4] / 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let nx = 0, ny = 0;
    if (y > ch && y < H - ch) { nx = (hgt(x - 1, y) - hgt(x + 1, y)) * 5; ny = (hgt(x, y + 1) - hgt(x, y - 1)) * 5; }
    const l = Math.hypot(nx, ny, 1), i = (y * W + x) * 4;
    out.data[i] = (nx / l * 0.5 + 0.5) * 255; out.data[i + 1] = (ny / l * 0.5 + 0.5) * 255; out.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[i + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  return new THREE.CanvasTexture(c);
})();

/* ── card back: plain charcoal stock with one line of type ──────────────── */
const cardBackTex = canvasTex(512, 640, (g, W, H) => {
  g.fillStyle = '#1c1c1c'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(244,243,239,.82)'; g.textBaseline = 'middle'; g.font = `500 15px ${SANS}`;
  spaced(g, `${EVENT.title} ${EVENT.subtitle}`, W / 2, H / 2, 5);
});

/* ── background: stars, glow, rays, dimmer ─────────────────────────────── */
const mkSprite = (tex, order) => {      // plain (not additive) blending, so the colour reads on a light backdrop as well as a dark one
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
  s.renderOrder = order; s.visible = false; scene.add(s); return s;
};
const glow = mkSprite(glowTex, 2), rays = mkSprite(raysTex, 2);
// expanding rings that go out from behind a rarer card as it lands
const ringTex = canvasTex(256, 256, (g) => {
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.8, 'rgba(255,255,255,0)'); r.addColorStop(0.92, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
});
const rings = [0, 1].map(() => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, opacity: 0, depthWrite: false }));
  m.position.z = -0.2; m.renderOrder = 2; m.visible = false; scene.add(m); return m;
});
function ringOut(i, color, size, dur, delay = 0) {
  const m = rings[i]; m.material.color.set(color); m.scale.set(1.6, 1.6, 1); m.material.opacity = 0; m.visible = true;
  tween(m.scale, { x: size, y: size }, dur, { delay, ease: ease.outCubic, onUpdate: (e, p) => { m.material.opacity = 0.75 * (1 - p); } }).then(() => { m.visible = false; });
}
const fx = { glow: 0, glowScale: 7, rays: 0, z: -0.8 };
// veil over the table while one card is inspected — it sits just above the dealt cards, well below the inspected one, so a tilted card never dips through it
const dimmer = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshBasicMaterial({ color: 0xf4f3ef, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
dimmer.position.z = -0.3; dimmer.renderOrder = 1; scene.add(dimmer);

/* ── soft contact shadows ──────────────────────────────────────────────────
   Each pack/card owns two blurred quads on the table: a tight "contact"
   shadow and a wide soft one. As the object lifts, the contact shadow fades,
   the soft one grows and drifts down-right (sun is upper-left); as it tilts,
   the shadow narrows with it. Cheap on phones, and it softens with height. */
const shadowTexture = (frac, blur) => canvasTex(256, 256, (g, W, H) => {
  const sz = W * frac;
  g.shadowColor = '#fff'; g.shadowBlur = blur; g.shadowOffsetX = W * 2; g.fillStyle = '#fff';
  g.fillRect(-W * 2 + (W - sz) / 2, (H - sz) / 2, sz, sz);
});
const SH_SHARP = 0.84, SH_SOFT = 0.5;
const shadowSharpTex = shadowTexture(SH_SHARP, 9), shadowSoftTex = shadowTexture(SH_SOFT, 46);
const shadowGeo = new THREE.PlaneGeometry(1, 1);
function makeShadow() {
  const group = new THREE.Group();
  const mk = (tex) => new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map: tex, color: 0x000000, transparent: true, opacity: 0, depthWrite: false }));
  const contact = mk(shadowSharpTex), soft = mk(shadowSoftTex); soft.position.z = 0.0015;
  group.add(contact, soft); group.visible = false; scene.add(group);
  return { group, contact, soft };
}
function placeShadow(sh, pos, w, h, rx, ry, rz, level = 0) {
  const floor = TABLE_Z + 0.004 + level, hgt = Math.max(0, pos.z - floor - 0.016);
  const sx = w * Math.max(0.04, Math.abs(Math.cos(ry))), sy = h * Math.max(0.04, Math.abs(Math.cos(rx)));
  const lift = 1 - Math.exp(-hgt * 3.5), spread = 1 + hgt * 0.24;
  sh.group.visible = true;
  sh.group.position.set(pos.x + hgt * 0.62 + 0.014, pos.y - hgt * 0.8 - 0.018, floor);
  sh.group.rotation.z = rz;
  sh.contact.scale.set(sx / SH_SHARP, sy / SH_SHARP, 1); sh.contact.material.opacity = 0.3 * (1 - lift);
  sh.soft.scale.set((sx * spread) / SH_SOFT, (sy * spread) / SH_SOFT, 1); sh.soft.material.opacity = (0.13 + 0.12 * lift) / (1 + hgt * 0.25);
}
const packShadow = makeShadow(), stripShadow = makeShadow();

/* ── particles (one pooled Points cloud for sparks / bursts / gold dust) ─ */
const sparkTex = canvasTex(64, 64, (g) => {      // small four-point glint
  g.translate(32, 32);
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 11);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(-12, -12, 24, 24); g.fillStyle = '#fff';
  for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(0, -31); g.lineTo(3.2, 0); g.lineTo(0, 31); g.lineTo(-3.2, 0); g.fill(); g.rotate(Math.PI / 2); }
});
const P_MAX = 700;
const P = { pos: new Float32Array(P_MAX * 3), col: new Float32Array(P_MAX * 4), vel: new Float32Array(P_MAX * 3),
  life: new Float32Array(P_MAX), max: new Float32Array(P_MAX), grav: new Float32Array(P_MAX), i: 0 };
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(P.pos, 3));
pGeo.setAttribute('color', new THREE.BufferAttribute(P.col, 4));      // RGBA: each spark fades through its own alpha
const pMesh = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.2, map: sparkTex, vertexColors: true, transparent: true, depthWrite: false }));
pMesh.frustumCulled = false; pMesh.renderOrder = 3; scene.add(pMesh);
for (let i = 0; i < P_MAX; i++) P.pos[i * 3 + 1] = 999;   // park unused particles off-screen
const _c = new THREE.Color();
function emit(x, y, z, vx, vy, vz, color, life, grav = 2.5) {
  const i = P.i; P.i = (P.i + 1) % P_MAX; _c.set(color);
  if (!theme.dark) _c.offsetHSL(0, 0, -0.14);      // a touch deeper so sparks show against the light backdrop
  P.pos.set([x, y, z], i * 3); P.vel.set([vx, vy, vz], i * 3); P.col.set([_c.r, _c.g, _c.b, 1], i * 4);
  P.life[i] = P.max[i] = life; P.grav[i] = grav;
}
const sparkCol = (color) => (theme.dark && Math.random() < 0.25 ? '#ffffff' : color);      // white glints only read on the dark backdrop
function burst(x, y, z, n, color, speed = 4, life = 0.9, grav = 2.5) {
  for (let k = 0; k < n; k++) {
    const a = rand(0, Math.PI * 2), s = speed * rand(0.25, 1);
    emit(x, y, z, Math.cos(a) * s, Math.sin(a) * s, rand(-0.5, 1.5), sparkCol(color), life * rand(0.5, 1), grav);
  }
}
function updateParticles(dt) {
  for (let i = 0; i < P_MAX; i++) {
    if (P.life[i] <= 0) continue;
    P.life[i] -= dt; const j = i * 3;
    if (P.life[i] <= 0) { P.col[i * 4 + 3] = 0; P.pos[j + 1] = 999; continue; }
    P.vel[j + 1] -= P.grav[i] * dt;
    P.pos[j] += P.vel[j] * dt; P.pos[j + 1] += P.vel[j + 1] * dt; P.pos[j + 2] += P.vel[j + 2] * dt;
    P.col[i * 4 + 3] = Math.min(1, (P.life[i] / P.max[i]) * 1.6);
  }
  pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
}

/* ── sound effects: small Web Audio synth (or your own files, see SFX) ──── */
const audio = { ctx: null, out: null, noise: null, buffers: {}, lastCrinkle: 0 };
function sfxUnlock() {       // must run inside a tap / key press
  if (!SFX.enabled) return;
  if (!audio.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const a = (audio.ctx = new AC());
    audio.out = a.createGain(); audio.out.gain.value = sfxGain(); audio.out.connect(a.destination);
    const len = a.sampleRate, buf = a.createBuffer(1, len, len), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    audio.noise = buf;
    music.route(a);
    a.onstatechange = () => { if (a.state !== 'running' && !document.hidden) a.resume().catch(() => {}); };      // keep it awake (the music may be running through it)
    for (const [name, file] of Object.entries(SFX.files)) {     // optional recorded replacements
      if (file) fetch(SFX_DIR + file).then((r) => r.arrayBuffer()).then((b) => a.decodeAudioData(b)).then((b) => { audio.buffers[name] = b; })
        .catch(() => console.warn(`[sfx] Could not load ${SFX_DIR + file} — using the built-in sound`));
    }
  }
  if (audio.ctx.state === 'suspended') audio.ctx.resume();
}
const sfxGain = () => SFX.volume * Math.min(1.6, music.sfxScale);      // the volume bar scales the effects along with the music
const sfxReady = () => SFX.enabled && audio.ctx && audio.ctx.state === 'running' && !sfx.muted;
function playFile(name, gain = 1, rate = 1, delay = 0) {       // returns true if a recorded file handled it
  const b = audio.buffers[name]; if (!b) return false;
  const src = audio.ctx.createBufferSource(), g = audio.ctx.createGain();
  src.buffer = b; src.playbackRate.value = rate; g.gain.value = gain; src.connect(g).connect(audio.out); src.start(audio.ctx.currentTime + delay); return true;
}
function noiseHit({ t = 0, dur = 0.2, type = 'bandpass', f0 = 1000, f1 = f0, q = 1, gain = 0.2, attack = 0.005 }) {
  const a = audio.ctx, now = a.currentTime + t, src = a.createBufferSource(), flt = a.createBiquadFilter(), g = a.createGain();
  src.buffer = audio.noise; src.loop = true; flt.type = type; flt.Q.value = q;
  flt.frequency.setValueAtTime(f0, now); flt.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + dur);
  g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(gain, now + attack); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  src.connect(flt).connect(g).connect(audio.out); src.start(now, Math.random() * 0.8); src.stop(now + dur + 0.05);
}
function tone({ t = 0, dur = 0.3, f0 = 440, f1 = f0, type = 'sine', gain = 0.15, attack = 0.008 }) {
  const a = audio.ctx, now = a.currentTime + t, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, now); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + dur);
  g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(gain, now + attack); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g).connect(audio.out); o.start(now); o.stop(now + dur + 0.05);
}
const sfx = {
  muted: localStorage.getItem('packMuted') === '1',      // the Mute toggle silences these and the music
  crinkle() {       // foil rustle while the pack is handled / torn
    if (!sfxReady()) return;
    const now = performance.now(), gap = audio.buffers.crinkle ? 420 : 120; if (now - audio.lastCrinkle < gap) return; audio.lastCrinkle = now;
    if (playFile('crinkle', rand(0.35, 0.55), rand(0.9, 1.2))) return;
    for (let i = 0; i < 3; i++) noiseHit({ t: rand(0, 0.09), dur: rand(0.018, 0.045), type: 'highpass', f0: rand(3000, 6500), gain: rand(0.03, 0.08), attack: 0.001 });
  },
  rip() {           // the tear
    if (!sfxReady() || playFile('rip')) return;
    noiseHit({ dur: 0.38, f0: 900, f1: 5200, q: 0.9, gain: 0.42 });
    noiseHit({ t: 0.03, dur: 0.26, type: 'highpass', f0: 3500, f1: 8000, gain: 0.16 });
    tone({ dur: 0.22, f0: 120, f1: 55, gain: 0.22 });
  },
  whoosh(g = 0.12) { // pack or card sliding through the air
    if (!sfxReady() || playFile('whoosh', Math.min(0.8, g * 4.5), rand(0.95, 1.08))) return;
    noiseHit({ dur: 0.5, type: 'lowpass', f0: 500, f1: 1700, q: 0.6, gain: g * 1.5, attack: 0.18 });
  },
  tick(step) {      // each rarity "upgrade" during the spin
    if (!sfxReady() || playFile('tick')) return;
    tone({ dur: 0.16, f0: 660 * Math.pow(1.19, step), type: 'sine', gain: 0.1 });
    noiseHit({ dur: 0.03, type: 'highpass', f0: 5000, gain: 0.03, attack: 0.001 });
  },
  card(delay = 0) { // a card flicked aside or dealt onto the table
    if (!sfxReady() || playFile('card', 0.8, rand(0.92, 1.1), delay)) return;
    noiseHit({ t: delay, dur: 0.14, type: 'highpass', f0: 2500, f1: 6000, gain: 0.07, attack: 0.01 });
  },
  tap() {           // small UI click
    if (!sfxReady() || playFile('tap')) return;
    tone({ dur: 0.05, f0: 720, f1: 420, type: 'triangle', gain: 0.06, attack: 0.002 });
  },
  chime(tier) {     // card lands face-up: one soft bell for a common, a fuller chord the rarer it is
    if (!sfxReady() || playFile('chime', [0.3, 0.45, 0.7, 1][tier] || 0.3, [0.94, 1, 1.06, 1.12][tier] || 1)) return;
    const notes = [[784], [784, 988], [784, 988, 1175], [659, 784, 988, 1319, 1568]][tier] || [784];
    notes.forEach((f, i) => {
      const t = i * 0.09, d = 0.9 + tier * 0.35;
      tone({ t, dur: d, f0: f, gain: 0.09 }); tone({ t, dur: d * 0.5, f0: f * 2.76, gain: 0.018 });
    });
  },
};

/* ── background visualizer (pre-analysed levels, synced to the track's clock) ─
   Reading levels from a small data file — rather than tapping the live audio —
   keeps the music a plain <audio> element, which is what lets it play on
   iPhones with the ringer switched off. */
const viz = (() => {
  const cv = $('viz'), g = cv && cv.getContext('2d'), cache = new Map();
  const N = VIZ.bands, level = new Float32Array(N), HIST = 96, bassHist = new Float32Array(HIST);
  let data = null, w = 0, h = 0, dpr = 1, live = false, dirty = true, hi = 0, acc = 0, pulses = [];
  const fit = () => {      // checked every frame: phones change the viewport as the address bar hides/shows
    const d = Math.min(window.devicePixelRatio || 1, 2), nw = Math.round(cv.clientWidth * d), nh = Math.round(cv.clientHeight * d);
    if (nw && nh && (nw !== w || nh !== h || d !== dpr)) { w = cv.width = nw; h = cv.height = nh; dpr = d; dirty = true; }
  };
  return {
    refresh() { dirty = true; },      // redraw once (theme changed)
    pulse(color, power = 1, delay = 0) { if (VIZ.enabled && VIZ.dots && cv) pulses.push({ color, power, t: -delay, dur: 1.5 }); },      // coloured ring through the dots, out from the card
    load(file) {         // fetch <track>.viz (once) when a track is selected
      data = null; if (!VIZ.enabled || !cv) return;
      const url = MUSIC_DIR + file.replace(/\.[^.]+$/, '') + '.viz';
      if (!cache.has(url)) cache.set(url, fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => (b ? new Uint8Array(b) : null)).catch(() => null));
      cache.get(url).then((d) => { if (music.file === file) data = d; });
    },
    draw(dt) {
      if (!VIZ.enabled || !cv) return;
      fit(); if (!w) return;
      const el = music.el, on = data && !el.paused && !el.ended;
      const f = on ? el.currentTime * VIZ.fps : 0, i0 = Math.floor(f), k = f - i0, frames = data ? Math.floor(data.length / N) : 0;
      let any = false, bass = 0;
      for (let b = 0; b < N; b++) {
        let t = 0;
        if (on && i0 < frames) { const a = data[i0 * N + b], c = data[Math.min(i0 + 1, frames - 1) * N + b]; t = (a + (c - a) * k) / 255; }
        level[b] += (t - level[b]) * (1 - Math.pow(t > level[b] ? 1e-7 : 0.02, dt));     // snap up, ease down
        if (level[b] > 0.004) any = true;
        if (b < 4) bass += level[b] / 4;
      }
      // rolling history of the bass, sampled ~60×/s, so the ripple can travel outward over time
      acc += dt; while (acc >= 1 / 60) { acc -= 1 / 60; hi = (hi + 1) % HIST; bassHist[hi] = Math.pow(bass, 2.2); }
      let ripple = false; for (let i = 0; i < HIST; i++) if (bassHist[i] > 0.003) { ripple = true; break; }
      for (const p of pulses) p.t += dt;
      pulses = pulses.filter((p) => p.t < p.dur);
      if (!any && !ripple && !pulses.length && !live && !dirty) return;          // nothing moving → leave the last frame up
      live = any || ripple || pulses.length > 0; dirty = false;
      g.clearRect(0, 0, w, h);

      if (VIZ.dots) {      // dot grid: always faintly there; each bass hit sends a ring of larger dots out from bottom-centre
        const gap = VIZ.dotGap * dpr, base = 1.05 * dpr, cols = Math.ceil(w / gap), rows = Math.ceil(h / gap);
        const ox = (w - (cols - 1) * gap) / 2, oy = (h - (rows - 1) * gap) / 2, reach = Math.hypot(w / 2, h);
        g.fillStyle = `rgba(${theme.ink},${VIZ.dotOpacity})`; g.beginPath();
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const x = ox + c * gap, y = oy + r * gap, dist = Math.hypot(x - w / 2, h - y) / reach;      // 0 at bottom-centre → 1 at the far corners
          const past = bassHist[(hi - Math.round(dist * (HIST - 1)) + HIST * 2) % HIST];
          const rad = base + past * (1 - dist * 0.55) * 2.6 * dpr;
          g.moveTo(x + rad, y); g.arc(x, y, rad, 0, 6.2832);
        }
        g.fill();
        const far = Math.hypot(w / 2, h / 2) * 1.08, band = 64 * dpr;
        for (const p of pulses) {      // rarity ripple: a ring of coloured dots travelling out from the card
          if (p.t < 0) continue;
          const q = p.t / p.dur, R = (1 - Math.pow(1 - q, 2.2)) * far;
          g.fillStyle = p.color; g.globalAlpha = Math.min(1, (1 - q) * 1.4); g.beginPath();
          for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
            const x = ox + c * gap, y = oy + r * gap, k = 1 - Math.abs(Math.hypot(x - w / 2, y - h / 2) - R) / band;
            if (k <= 0.05) continue;
            const rad = (1 + k * 3.4 * p.power) * dpr;
            g.moveTo(x + rad, y); g.arc(x, y, rad, 0, 6.2832);
          }
          g.fill(); g.globalAlpha = 1;
        }
      }
      if (any) {           // bars: bass in the middle, treble toward both edges, rising from the bottom
        const bars = N * 2, step = w / bars, bw = Math.max(2, step * 0.42), maxH = h * VIZ.height;
        g.fillStyle = `rgba(${theme.ink},${VIZ.opacity})`;
        for (let j = 0; j < bars; j++) {
          const b = j < N ? N - 1 - j : j - N, bh = Math.pow(level[b], 1.4) * maxH;
          if (bh > 0.5) g.fillRect(j * step + (step - bw) / 2, h - bh, bw, bh);
        }
      }
    },
  };
})();

/* ── music player (plain <audio>, one track at a time) ──────────────────── */
const music = (() => {
  const el = new Audio(); el.preload = 'metadata'; el.muted = sfx.muted;
  let i = 0, started = false, fails = 0, dragging = false;
  // volume: iPhones / iPads ignore a page's volume setting, so there the music is passed through a Web Audio
  // volume stage instead (see route()). That needs the "audio session" feature (iOS 16.4+), which also keeps
  // sound playing with the ringer switched off; on older iPhones the bar is hidden.
  const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const canVol = iOS ? 'audioSession' in navigator && SFX.enabled
    : (() => { try { const a = new Audio(); a.volume = 0.5; return a.volume === 0.5; } catch (e) { return false; } })();
  let gain = null;
  // `level` is where the bar sits (0–1); the loudness sent to the speakers is level² — ears hear loudness on a curve,
  // so squaring it makes equal moves of the bar sound like equal steps instead of everything happening at the low end
  const loud = () => level * level * clamp(MUSIC.max, 0, 1), DEFAULT_LEVEL = clamp(MUSIC.volume, 0, 1);
  let level = parseFloat(localStorage.getItem('packVol3')); if (!(level >= 0 && level <= 1)) level = DEFAULT_LEVEL;
  if (!canVol) level = DEFAULT_LEVEL;
  el.volume = loud();
  const seek = $('mSeek'), vol = $('mVol');
  const fmt = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '–:––');
  const paint = (at) => {      // scrub bar + clock; `at` = position being dragged to
    const d = el.duration, known = d > 0 && isFinite(d), t = at != null ? at : el.currentTime, p = known ? clamp(t / d, 0, 1) : 0;
    seek.style.setProperty('--p', `${p * 100}%`); seek.setAttribute('aria-valuenow', String(Math.round(p * 100))); $('mTime').textContent = `${fmt(known ? t : 0)} / ${fmt(known ? d : NaN)}`;
  };
  for (const ev of ['timeupdate', 'durationchange', 'loadedmetadata', 'emptied', 'seeked']) el.addEventListener(ev, () => { if (!dragging) paint(); });
  // press anywhere on the scrub bar and drag; the track jumps when the finger lifts
  let dragAt = 0;
  const ready = () => el.duration > 0 && isFinite(el.duration);
  const dragTo = (e) => { const r = seek.getBoundingClientRect(); dragAt = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1) * el.duration; paint(dragAt); };
  seek.addEventListener('pointerdown', (e) => {
    if (!ready()) return;
    dragging = true; seek.classList.add('drag'); try { seek.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    dragTo(e); e.preventDefault();
  });
  seek.addEventListener('pointermove', (e) => { if (dragging) dragTo(e); });
  const dragEnd = (e) => {
    if (!dragging) return;
    if (e.type === 'pointerup') el.currentTime = Math.min(dragAt, el.duration - 0.25);
    dragging = false; seek.classList.remove('drag'); paint();
  };
  seek.addEventListener('pointerup', dragEnd); seek.addEventListener('pointercancel', dragEnd);
  seek.addEventListener('keydown', (e) => {      // ← / → skip 5 seconds
    if (!ready() || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    el.currentTime = clamp(el.currentTime + (e.key === 'ArrowRight' ? 5 : -5), 0, el.duration - 0.25); e.stopPropagation();
  });
  const setVolume = (v) => {
    level = clamp(v, 0, 1); el.volume = loud(); if (gain) gain.gain.value = loud(); if (audio.out) audio.out.gain.value = sfxGain();
    vol.value = Math.round(level * 100); vol.style.setProperty('--p', `${level * 100}%`); localStorage.setItem('packVol3', String(level));
  };
  vol.hidden = !canVol; vol.addEventListener('input', () => setVolume(vol.value / 100));
  const btn = () => $('mPlay');
  const load = (n, play) => {
    if (!TRACKS.length) return;
    i = (n + TRACKS.length) % TRACKS.length; const t = TRACKS[i];
    el.src = MUSIC_DIR + t.file; viz.load(t.file); $('mTitle').textContent = t.artist ? `${t.title} — ${t.artist}` : t.title;
    if (play) el.play().catch(() => {});
  };
  const sync = () => { const on = !el.paused; btn().classList.toggle('playing', on); btn().setAttribute('aria-label', on ? 'Pause' : 'Play'); };
  el.addEventListener('play', sync); el.addEventListener('pause', sync);
  const busy = (on) => $('music').classList.toggle('loading', on);
  el.addEventListener('waiting', () => busy(true)); el.addEventListener('loadstart', () => busy(!el.paused));
  el.addEventListener('playing', () => { fails = 0; busy(false); }); el.addEventListener('pause', () => busy(false));
  el.addEventListener('ended', () => load(i + 1, true));
  el.addEventListener('error', () => {      // unplayable file → skip it (but never loop forever)
    console.warn(`[music] Could not play ${TRACKS[i] && TRACKS[i].file}`);
    if (++fails < TRACKS.length) load(i + 1, started);
  });
  return {
    el, setVolume,
    route(ctx) {      // iPhone / iPad only, once, from the first tap: music → volume stage → speakers
      if (!iOS || !canVol || gain) return;
      try {
        navigator.audioSession.type = 'playback';
        const g = ctx.createGain(); g.gain.value = loud();
        ctx.createMediaElementSource(el).connect(g).connect(ctx.destination); gain = g;
      } catch (e) { console.warn('[music] volume stage unavailable', e); }
    },
    get sfxScale() { return DEFAULT_LEVEL > 0 ? (level * level) / (DEFAULT_LEVEL * DEFAULT_LEVEL) : 1; },      // effects: unchanged at the bar's starting position, then follow it
    get file() { return TRACKS[i] ? TRACKS[i].file : ''; },
    init() { $('music').classList.toggle('empty', !TRACKS.length); setVolume(level); load(0, false); paint(); },
    start() {       // called on the visitor's first interaction
      if (started || !TRACKS.length) return; started = true;
      if (MUSIC.autoplay) el.play().catch(() => { started = false; });
    },
    toggle() { started = true; if (el.paused) { busy(true); el.play().catch(() => busy(false)); } else el.pause(); },
    step(d) { const playing = !el.paused; if (d < 0 && el.currentTime > 3) { el.currentTime = 0; return; } load(i + d, playing); },
  };
})();
const unlockAudio = () => { sfxUnlock(); music.start(); };

/* ── optional gyroscope tilt ───────────────────────────────────────────── */
const gyro = { x: 0, y: 0, base: null, asked: false };
function requestGyro() {
  if (gyro.asked) return; gyro.asked = true;
  const D = window.DeviceOrientationEvent; if (!D) return;
  const on = (e) => {
    if (e.beta == null || e.gamma == null) return;
    if (!gyro.base) gyro.base = { b: e.beta, g: e.gamma };
    gyro.base.b += (e.beta - gyro.base.b) * 0.004; gyro.base.g += (e.gamma - gyro.base.g) * 0.004;   // slow re-centre
    gyro.x = clamp((e.beta - gyro.base.b) / 40, -1, 1) * 0.5;
    gyro.y = clamp((e.gamma - gyro.base.g) / 40, -1, 1) * 0.5;
  };
  const attach = () => window.addEventListener('deviceorientation', on);
  if (typeof D.requestPermission === 'function') D.requestPermission().then((s) => s === 'granted' && attach()).catch(() => {});
  else attach();
}

/* ── flyer textures ────────────────────────────────────────────────────── */
const texLoader = new THREE.TextureLoader(), texCache = new Map();
function loadFlyer(file) {
  if (!texCache.has(file)) texCache.set(file, new Promise((res) => {
    texLoader.load(FLYER_DIR + file, (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); res(t);
    }, undefined, () => {
      console.warn(`[pack] Could not load ${FLYER_DIR + file} — check FLYERS / FLYER_DIR at the top of main.js`);
      res(canvasTex(512, 640, (g, W, H) => {
        g.fillStyle = '#2a1030'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.textAlign = 'center';
        g.font = '700 26px sans-serif'; g.fillText('Missing image', W / 2, H / 2 - 16); g.font = '20px sans-serif'; g.fillText(file, W / 2, H / 2 + 20);
      }));
    });
  }));
  return texCache.get(file);
}

/* ── rarity roll + pack contents ───────────────────────────────────────── */
const forced = (new URLSearchParams(location.search).get('force') || '').split(',').filter((k) => RARITY_CONFIG[k]);
function rollRarity(i) {
  if (forced.length) return forced[i % forced.length];
  const total = TIERS.reduce((s, k) => s + RARITY_CONFIG[k].weight, 0);
  let r = Math.random() * total;
  for (const k of TIERS) { r -= RARITY_CONFIG[k].weight; if (r < 0) return k; }
  return TIERS[0];
}
function pickFlyers() {
  const want = (new URLSearchParams(location.search).get('flyers') || '').split(',').filter(Boolean);   // ?flyers=Heat,Ice,… picks specific cards (testing)
  if (want.length) return want.slice(0, CARDS_PER_PACK).map((n) => FLYERS.find((x) => x.file.startsWith(n + '.')) || { file: n + '.webp', name: n });
  if (PACK_MODE === 'fixed') {
    return FIXED_SET.slice(0, CARDS_PER_PACK).map((f) => FLYERS.find((x) => x.file === f) || { file: f, name: f });
  }
  const pool = [...FLYERS];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const out = [];
  for (let i = 0; i < CARDS_PER_PACK; i++) out.push(pool[i % pool.length]);
  return out;
}

/* ── card geometry + materials ─────────────────────────────────────────── */
const cardShape = (() => {
  const s = new THREE.Shape(), w = CARD_W, h = CARD_H, r = CARD_R, x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
})();
const faceGeo = (() => {
  const g = new THREE.ShapeGeometry(cardShape, 8), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / CARD_W + 0.5, p.getY(i) / CARD_H + 0.5);
  return g;
})();
const edgeGeo = new THREE.ExtrudeGeometry(cardShape, { depth: CARD_T, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -CARD_T / 2);

/* Foil overlay: an additive layer floated just above the print. It only ever
   ADDS light in moving bands/sparkles (and backs off over bright areas), so
   the flyer text underneath stays legible on every tier. */
const OVERLAY_FRAG = /* glsl */`
precision highp float;
uniform float uKind, uTime, uStrength, uFlash; uniform vec2 uTilt; uniform sampler2D uMap; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 rainbow(float h){ return 0.5 + 0.5 * cos(6.28318 * (h + vec3(0.0, 0.33, 0.67))); }
void main(){
  vec2 uv = vUv; vec3 col = vec3(0.0);
  float lum = dot(texture2D(uMap, uv).rgb, vec3(0.299, 0.587, 0.114));
  float sweep = uv.x * 0.8 + uv.y * 0.45 - 0.62 - uTilt.x * 1.5 + uTilt.y * 1.0;
  if (uKind < 1.5) {                       // UNCOMMON — brushed matte foil
    float streak = hash(vec2(floor(uv.y * 520.0), 3.0)) * 0.6 + hash(vec2(floor(uv.y * 130.0), 7.0)) * 0.4;
    float band = exp(-sweep * sweep * 9.0), band2 = exp(-pow(sweep + 0.55, 2.0) * 30.0);
    col = vec3(0.85, 0.93, 1.0) * (band * (0.10 + 0.20 * streak) + band2 * 0.08 + 0.03 * streak);
    col *= mix(1.0, 0.5, smoothstep(0.6, 0.95, lum));
  } else if (uKind < 2.5) {                // RARE — prismatic holo
    float h = uv.x * 0.9 + uv.y * 1.4 + uTilt.x * 2.4 + uTilt.y * 1.8;
    float lines = 0.5 + 0.5 * sin((uv.x + uv.y * 1.25) * 150.0);
    vec2 gq = uv * vec2(64.0, 80.0); vec2 cell = floor(gq); float sp = hash(cell);
    float tw = pow(max(0.0, sin(sp * 50.0 + uTilt.x * 24.0 + uTilt.y * 29.0)), 10.0) * step(0.6, sp) * smoothstep(0.5, 0.1, length(fract(gq) - 0.5));
    float band = exp(-sweep * sweep * 7.0);
    col = rainbow(h) * (0.10 + 0.10 * lines + 0.32 * band) + rainbow(sp + h) * tw * 0.4;
    col *= mix(1.0, 0.4, smoothstep(0.55, 0.95, lum));
  } else {                                 // ULTRA — 24K gold foil
    vec3 gold = vec3(1.0, 0.76, 0.28);
    float band = exp(-sweep * sweep * 10.0), band2 = exp(-pow(sweep - 0.5, 2.0) * 40.0);
    vec2 gq = uv * vec2(120.0, 150.0); vec2 cell = floor(gq); float sp = hash(cell);
    float tw = pow(max(0.0, sin(sp * 60.0 + uTilt.x * 30.0 + uTilt.y * 36.0 + uTime * 1.3)), 18.0) * step(0.86, sp) * smoothstep(0.5, 0.1, length(fract(gq) - 0.5));
    vec2 d = min(uv, 1.0 - uv); float edge = min(d.x * 2.0, d.y * 2.5);
    float frame = 1.0 - smoothstep(0.030, 0.040, edge);
    col = (gold * (band * 0.30 + band2 * 0.14) + vec3(1.0, 0.92, 0.7) * tw * 0.6) * mix(1.0, 0.5, smoothstep(0.6, 0.95, lum)) * (1.0 - frame);
    col += gold * frame * (0.5 + 0.9 * band + 0.5 * band2);
  }
  // one bright band that crosses the card as it lands (uFlash runs 0 → 1)
  float fl = exp(-pow(uv.x * 0.7 + uv.y * 0.5 - (uFlash * 1.9 - 0.35), 2.0) * 70.0) * sin(uFlash * 3.14159);
  col += vec3(1.0, 0.98, 0.94) * fl * 0.55;
  gl_FragColor = vec4(col * uStrength, 1.0);
}`;
const OVERLAY_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

function makeFrontMaterial(tier, map) {
  // emissiveMap = the flyer itself at low strength → a legibility "floor" under the metal tiers
  const lit = (k) => ({ emissive: 0xffffff, emissiveMap: map, emissiveIntensity: k });
  switch (tier) {
    case 'uncommon': return new THREE.MeshPhysicalMaterial({ map, metalness: 0.6, roughness: 0.35, envMapIntensity: 1.0, ...lit(0.28) });
    case 'rare': return new THREE.MeshPhysicalMaterial({ map, metalness: 0.7, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08,
      iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [180, 820], envMapIntensity: 1.15, ...lit(0.34) });
    case 'ultra': return new THREE.MeshPhysicalMaterial({ map, color: 0xfff0cc, metalness: 0.9, roughness: 0.24, clearcoat: 0.6, clearcoatRoughness: 0.15,
      envMapIntensity: 1.25, emissive: 0xffe9bd, emissiveMap: map, emissiveIntensity: 0.34 });
    default: return new THREE.MeshPhysicalMaterial({ map, metalness: 0.05, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.15, specularIntensity: 0.7, envMapIntensity: 1.0 });
  }
}
const BACK_GLOW = 0x3a3a3a;   // faint self-light so the print stock never goes muddy
function makeCard(flyer, tier, map, index) {
  const group = new THREE.Group();
  const frontMat = makeFrontMaterial(tier, map);
  const backMat = new THREE.MeshStandardMaterial({ map: cardBackTex, metalness: 0, roughness: 0.78, emissive: BACK_GLOW, emissiveMap: cardBackTex, emissiveIntensity: 1.2 });
  const edgeMat = new THREE.MeshStandardMaterial(tier === 'ultra' ? { color: 0xffc94a, metalness: 1, roughness: 0.25 } : { color: 0xe9e9f2, metalness: 0.1, roughness: 0.6 });
  const front = new THREE.Mesh(faceGeo, frontMat); front.position.z = CARD_T / 2 + 0.0015;
  const back = new THREE.Mesh(faceGeo, backMat); back.rotation.y = Math.PI; back.position.z = -(CARD_T / 2 + 0.0015);
  group.add(new THREE.Mesh(edgeGeo, edgeMat), front, back);
  let overlayMat = null;
  const kind = TIERS.indexOf(tier);
  if (kind > 0) {
    overlayMat = new THREE.ShaderMaterial({ vertexShader: OVERLAY_VERT, fragmentShader: OVERLAY_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uKind: { value: Math.min(kind, 3) }, uTime: { value: 0 }, uStrength: { value: 1 }, uFlash: { value: 0 }, uTilt: { value: new THREE.Vector2() }, uMap: { value: map } } });
    const ov = new THREE.Mesh(faceGeo, overlayMat); ov.position.z = CARD_T / 2 + 0.004; group.add(ov);
  }
  front.userData.cardIndex = index;
  group.visible = false; scene.add(group);
  return { group, front, flyer, tier, tierIdx: kind, frontMat, backMat, edgeMat, overlayMat, rx: 0, ry: Math.PI, rz: 0, s: 1, live: 0, sparkle: false,
    spread: { rz: 0, x: 0, y: 0 }, shadow: makeShadow(),
    ax: map.image && map.image.width ? clamp((map.image.width / map.image.height) / (CARD_W / CARD_H), 0.6, 1.25) : 1 };   // width factor so the card matches its artwork's shape
}
function disposeCard(c) {
  scene.remove(c.group); scene.remove(c.shadow.group); c.shadow.contact.material.dispose(); c.shadow.soft.material.dispose();
  [c.frontMat, c.backMat, c.edgeMat, c.overlayMat].forEach((m) => m && m.dispose());
}

/* ── the booster pack ──────────────────────────────────────────────────── */
function packZ(u, v) {
  if (v <= CRIMP || v >= 1 - CRIMP) return 0.004;
  const t = (v - CRIMP) / (1 - 2 * CRIMP);
  const bv = Math.pow(Math.sin(Math.PI * t), 0.42), bu = Math.pow(Math.sin(Math.PI * u), 0.5);
  const sag = 1 + 0.16 * (0.5 - t);                                        // contents settle toward the bottom
  const lump = 1 + 0.03 * Math.sin(u * 7.3 + t * 3.1) * Math.sin(t * 9.4 + u * 2.2);   // gentle unevenness
  return 0.004 + PACK_D * bu * bv * sag * lump;
}
function packPartGeo(v0, v1, su, sv) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= sv; j++) for (let i = 0; i <= su; i++) {
    const u = i / su, v = v0 + ((v1 - v0) * j) / sv;
    pos.push((u - 0.5) * PACK_W, (v - 0.5) * PACK_H, packZ(u, v)); uv.push(u, v);
  }
  for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) {
    const a = j * (su + 1) + i, b = a + 1, c = a + su + 1, d = c + 1; idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
const pack = (() => {
  const group = new THREE.Group(); scene.add(group);
  // pearly white foil: bright white film with a soft mirror sheen and a faint pearl shift as it tilts
  const foil = (map, extra = {}) => new THREE.MeshPhysicalMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.46, metalness: 0.45, roughness: 0.26,
    iridescence: 0.55, iridescenceIOR: 1.35, iridescenceThicknessRange: [220, 480], clearcoat: 0.5, clearcoatRoughness: 0.22,
    normalMap: packNormalTex, normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: 1.15, side: THREE.DoubleSide, ...extra });
  const frontTex = drawPackFront(null), backTex = drawPackBack();
  const mats = { front: foil(frontTex), back: foil(backTex), sFront: foil(frontTex, { transparent: true }), sBack: foil(backTex, { transparent: true }) };
  const bodyGeo = packPartGeo(0, TEAR_V, 40, 72);
  const stripCY = ((TEAR_V + 1) / 2 - 0.5) * PACK_H;
  const stripGeo = packPartGeo(TEAR_V, 1, 40, 10).translate(0, -stripCY, 0);
  const body = new THREE.Group(), strip = new THREE.Group();
  const bf = new THREE.Mesh(bodyGeo, mats.front), bb = new THREE.Mesh(bodyGeo, mats.back); bb.rotation.y = Math.PI;
  const sf = new THREE.Mesh(stripGeo, mats.sFront), sb = new THREE.Mesh(stripGeo, mats.sBack); sb.rotation.y = Math.PI;
  body.add(bf, bb); strip.add(sf, sb); strip.position.y = stripCY; group.add(body, strip);
  // glowing tear line + hot "head" that follows the finger
  const tearY = (TEAR_V - 0.5) * PACK_H;
  const line = new THREE.Mesh(new THREE.PlaneGeometry(PACK_W, 0.035), new THREE.MeshBasicMaterial({ map: lineTex, color: 0x1a1a1a, transparent: true, opacity: 0, depthTest: false, depthWrite: false }));   // thin dark tear that follows the swipe
  line.position.set(0, tearY, 0.09); line.renderOrder = 4; group.add(line);
  const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xbfeaff, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  head.scale.set(0.9, 0.9, 1); head.position.set(0, tearY, 0.1); head.renderOrder = 5; group.add(head);
  // real artwork (EVENT.packArt); the drawn stand-in above stays if an image is missing
  const setMap = (ms, t) => { for (const m of ms) { m.map = m.emissiveMap = t; m.needsUpdate = true; } };
  const art = (url, ms) => { if (url) texLoader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); ms.loaded = true; setMap(ms, t); }); };
  const fronts = [mats.front, mats.sFront], backs = [mats.back, mats.sBack];
  art(EVENT.packArt.front, fronts); art(EVENT.packArt.back, backs);
  if (document.fonts && document.fonts.load) document.fonts.load(`64px ${PIXEL}`).then(() => { if (!fronts.loaded) setMap(fronts, drawPackFront(null)); }, () => {});
  return { group, body, strip, stripCY, mats, line, head, tearY, tx: 0, ty: 0, rx: 0, ry: 0, scale: 1, y: 0, stripOpacity: 1, ready: null };
})();
const rip = { p: 0, dir: 1, hold: false, lastP: 0 };

/* ── state ─────────────────────────────────────────────────────────────── */
let state = 'boot';        // pack | busy | reveal | summary | inspect
let cards = [], current = -1, active = null, slots = [];
const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
const clock = new THREE.Clock();
const v3 = new THREE.Vector3();

/* ── HUD helpers ───────────────────────────────────────────────────────── */
const show = (id, on = true) => $(id).classList.toggle('show', on);
function shareLabel() { const l = $('share').querySelector('.lbl'); if (l) l.textContent = state === 'summary' ? 'Share your pulls' : 'Share your pull'; }
function showShare() {      // labelled prompt for the whole pack and for uncommon-and-up cards; a plain icon for a common card
  $('share').classList.toggle('big', state === 'summary' || (!!active && active.tierIdx > 0)); shareLabel(); placeShare(); show('share');
}
function placeShare() {      // the labelled prompt sits centred just under the card (or under the four dealt cards)
  let y = null;
  if (state === 'summary' && slots.length) y = Math.max(...slots.map((sl) => worldToScreen(v3.set(0, sl.y - (CARD_H * sl.s) / 2, sl.z)).y));
  else if (active) y = worldToScreen(v3.set(0, -CARD_H / 2, state === 'inspect' ? 0.8 : 0)).y;
  if (y != null) $('share').style.setProperty('--y', `${Math.round(Math.min(vp.top + y + 22, window.innerHeight - 150))}px`);
}
function buildDots() { $('dots').textContent = ''; }
function setDot(i) { $('dots').textContent = `${i + 1} / ${cards.length}`; placeDot(); }   // quiet card counter
function placeDot() {      // park the counter just above the top-left corner of the card being revealed
  const c = cards[current]; if (!c) return;
  const p = worldToScreen(v3.set(-(CARD_W * c.ax) / 2, CARD_H / 2, 0));
  $('dots').style.transform = `translate(${Math.round(vp.left + p.x + 2)}px, ${Math.round(vp.top + p.y - 22)}px)`;
}
function flash({ color = '#9fe9ff', y = 0.45, opacity = 0.95, dur = 0.55, streak = true } = {}) {
  if (!$('flash')) return;
  for (const id of ['flash']) {
    const el = $(id); el.style.setProperty('--fc', color); el.style.setProperty('--fy', `${y * 100}%`);
    el.style.setProperty('--fo', opacity); el.style.setProperty('--fd', `${dur}s`);
    el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  }
}
const worldToScreen = (v) => { v.project(camera); return { x: (v.x * 0.5 + 0.5) * vp.w, y: (-v.y * 0.5 + 0.5) * vp.h }; };
const lx = (e) => e.clientX - vp.left, ly = (e) => e.clientY - vp.top;   // pointer → canvas-local px

/* ── flow: new pack → rip → reveal ×N → summary ────────────────────────── */
function newPack(first = false) {
  cards.forEach(disposeCard);
  const picks = pickFlyers();
  const rolls = picks.map((_, i) => rollRarity(i));
  cards = []; current = -1; active = null;
  pack.ready = Promise.all(picks.map((f) => loadFlyer(f.file))).then((texes) => {
    cards = picks.map((f, i) => makeCard(f, rolls[i], texes[i], i));
    buildDots();
  });
  // reset wrapper
  rip.p = rip.lastP = 0; rip.hold = false;
  pack.group.add(pack.strip); pack.strip.scale.setScalar(1);
  pack.strip.position.set(0, pack.stripCY, 0); pack.strip.rotation.set(0, 0, 0);
  pack.stripOpacity = 1; pack.tx = pack.ty = 0; pack.line.material.opacity = 0;
  pack.group.visible = true; pack.y = first ? 0 : 7.5;
  fx.glow = 0; fx.rays = 0; rim.k = 0;
  show('actions', false); show('dots', false); show('share', false);
  if (!first) { sfx.whoosh(); tween(pack, { y: 0 }, 1.0, { ease: ease.outCubic }).then(() => { state = 'pack'; }); }
  else state = 'pack';
}

async function completeRip() {
  if (state !== 'pack') return;
  state = 'busy'; rip.hold = false; rip.p = 1;
  track('pack-opened');
  sfx.rip();
  const a = worldToScreen(pack.group.localToWorld(v3.set(0, pack.tearY, 0)));
  flash({ color: '#ffe9b8', y: a.y / vp.h, opacity: 0.9 });
  for (let i = 0; FX.ripSparks && i < 70; i++) {     // sparks along the whole seam
    pack.group.localToWorld(v3.set(rand(-PACK_W / 2, PACK_W / 2), pack.tearY, 0.1));
    emit(v3.x, v3.y, v3.z, rand(-2.5, 2.5), rand(0.5, 5), rand(0, 2), Math.random() < 0.5 ? '#ffd27a' : '#fff3d0', rand(0.4, 1.1), 6);
  }
  cam.shake = FX.ripSparks ? 0.12 : 0;
  tween(cam, { push: -0.2 }, 0.25).then(() => tween(cam, { push: 0 }, 0.9, { ease: ease.inOut }));
  tween(pack.line.material, { opacity: 0 }, 0.35);
  // the torn strip lifts away and drifts off the top of the frame
  const d = rip.dir, S = pack.strip;
  scene.attach(S);
  tween(S.position, { x: S.position.x + d * 0.9, y: viewSize().h / 2 + 1.8, z: 0.9 }, 1.1, { ease: ease.inOut });
  tween(S.rotation, { x: -0.9, z: -d * 0.5 }, 1.1, { ease: ease.inOut });
  pack.tx = pack.ty = 0;
  await Promise.all([pack.ready, wait(0.28)]);
  // stack of cards slides up out of the pack while the wrapper drops away
  sfx.whoosh(0.2);
  const sc = pack.scale;
  cards.forEach((c, i) => {
    c.group.visible = true; c.rx = 0; c.ry = Math.PI; c.rz = 0; c.s = 0.86 * sc; c.live = 0;
    c.group.position.set(0, pack.y - 0.25 * sc, 0.024 - i * 0.016);   // stacked flat, centred between the pack walls
    // 1) the pack slides down off the stack, which only drifts up a little and stays squared-up inside it
    tween(c.group.position, { y: 0.15 + i * 0.03 }, 1.2, { ease: ease.inOut });
    // 2) only once the stack is clear of the opening does it come forward, grow to full size and fan slightly
    tween(c.group.position, { z: 0.4 - i * 0.06, x: (i - 1.5) * 0.02 }, 0.6, { ease: ease.inOut, delay: 0.8 });
    tween(c, { s: 1, rz: (i - 1.5) * -0.012 }, 0.6, { ease: ease.inOut, delay: 0.8 });
  });
  const offscreen = -(viewSize().h / 2 + (PACK_H * sc) / 2 + 0.4);
  tween(pack, { y: offscreen }, 1.1, { ease: ease.inOut }).then(() => { pack.group.visible = false; });
  await wait(1.55);
  for (let i = 1; i < cards.length; i++) {
    const c = cards[i];
    tween(c.group.position, { y: -8 }, 0.45, { ease: ease.inCubic, delay: (i - 1) * 0.04 }).then(() => { c.group.visible = false; });
  }
  show('dots');
  await wait(0.3);
  await revealCard(0);
}

async function revealCard(i) {
  state = 'busy'; current = i; setDot(i);
  const c = cards[i], tIdx = c.tierIdx, P0 = c.group.position;
  tilt.x = tilt.y = tilt.tx = tilt.ty = 0; c.live = 0; c.rx = 0; c.rz = 0;
  if (i > 0) {
    c.group.visible = true; c.s = 1; c.ry = Math.PI; P0.set(0, -7, 0);
    sfx.whoosh();
  }
  tween(P0, { x: 0, y: 0, z: 0 }, 0.5);
  tween(c, { rz: 0 }, 0.3);
  // Spin the face-down card; the glow "upgrades" through the tiers as it slows.
  const turns = 1 + tIdx, dur = 1.0 + tIdx * 0.5;
  let stage = -1;
  const loud = FX.pulls && tIdx > 0;      // anything above common gets the show
  fx.z = -0.8; fx.glowScale = 6.5;
  await tween(c, { ry: Math.PI + Math.PI * (2 * turns + 1) }, dur, { ease: ease.outQuart, onUpdate: (e, p) => {
    const s = Math.min(tIdx, Math.floor(Math.min(p * 1.35, 0.999) * (tIdx + 1)));
    if (s !== stage) {
      stage = s; const col = RARITY_CONFIG[TIERS[s]].color;
      c.backMat.emissive.set(col).multiplyScalar(0.55);
      if (s > 0) {      // each step up the tiers: tick, small puff, halo and ripple in that tier's colour
        sfx.tick(s);
        if (loud) {
          glow.material.color.set(col); rays.material.color.set(col);
          burst(0, 0, -0.3, 14, col, 4.5, 0.7, 1); viz.pulse(col, 0.55);
          fx.glow = 0.5; tween(fx, { glow: 0.28 }, 0.35); cam.shake = 0.03 * s;
        }
      }
    }
  } });
  c.ry = 0; c.backMat.emissive.setHex(BACK_GLOW);
  const tier = RARITY_CONFIG[c.tier], col = tier.color;
  sfx.chime(tIdx); setDot(i);
  tween(cam, { push: -0.06 - tIdx * 0.03 }, 0.25).then(() => tween(cam, { push: 0 }, 0.8, { ease: ease.inOut }));
  if (loud) {
    glow.material.color.set(col); rays.material.color.set(col); rimL.color.set(col); rimR.color.set(col);
    burst(0, 0, 0.2, [0, 36, 70, 130][tIdx], col, [0, 5, 7, 9][tIdx], 1.2, tIdx === 3 ? 1.2 : 2.5);      // sparks
    ringOut(0, col, [0, 7, 9, 11][tIdx], 0.9);                                                           // ring out from behind the card
    if (tIdx >= 2) ringOut(1, col, [0, 0, 12.5, 15][tIdx], 1.3, 0.14);
    viz.pulse(col, [0, 0.75, 1, 1.3][tIdx]);                                                             // ripple through the dots
    if (tIdx >= 2) viz.pulse(col, 0.8, 0.28);
    if (tIdx === 3) viz.pulse(col, 0.8, 0.56);
    if (c.overlayMat) { const u = c.overlayMat.uniforms.uFlash; u.value = 0; tween(u, { value: 1 }, 0.9, { ease: ease.inOut, delay: 0.08 }); }   // light sweep
    c.s = 1.07; tween(c, { s: 1 }, 0.6);                                                                 // small pop
    cam.shake = [0, 0.03, 0.07, 0.14][tIdx];
    fx.glow = 0.62; fx.glowScale = 7 + tIdx;
    tween(fx, { glow: [0, 0.22, 0.32, 0.42][tIdx], rays: [0, 0, 0.16, 0.28][tIdx] }, 0.7);              // halo (+ slow rays on rare / ultra)
    tween(rim, { k: [0, 0, 3, 6][tIdx] }, 0.5);
  } else { fx.glow = 0; fx.rays = 0; }
  c.sparkle = FX.pulls && tIdx === 3;
  tween(c, { live: 1 }, 0.5);
  active = c;
  await wait(0.25);
  state = 'reveal'; showShare();
 
}

async function nextCard(dir = 1) {
  if (state !== 'reveal') return;
  state = 'busy'; sfx.card(); show('share', false);
  const c = cards[current]; c.sparkle = false;
  tween(c, { live: 0, rz: -dir * 0.5 }, 0.35);
  tween(fx, { glow: 0, rays: 0 }, 0.3); tween(rim, { k: 0 }, 0.3);
  await tween(c.group.position, { x: dir * 6.5, y: 0.6, z: -1 }, 0.38, { ease: ease.inCubic });
  c.group.visible = false; active = null;
  if (current < cards.length - 1) await revealCard(current + 1);
  else await toSummary();
}

function computeSlots() {
  const { w, h } = viewSize(), n = cards.length;
  const cols = w > h * 1.05 ? n : Math.min(2, n), rows = Math.ceil(n / cols), gap = 0.05;
  const s = Math.min((w * 0.9 - gap * (cols - 1)) / cols / CARD_W, (h * (cols === 2 ? 0.58 : 0.5) - gap * (rows - 1)) / rows / CARD_H);
  const cw = CARD_W * s, chh = CARD_H * s, cy = h * 0.045;
  slots = cards.map((c, i) => ({ z: TABLE_Z + 0.02 + i * 0.03, x: ((i % cols) - (cols - 1) / 2) * (cw + gap) + c.spread.x * s, y: cy + ((rows - 1) / 2 - Math.floor(i / cols)) * (chh + gap) + c.spread.y * s, s: s * 0.95, rz: c.spread.rz }));
}
async function toSummary() {
  track('all-cards-seen');
  state = 'busy'; show('dots', false);
  // loose, hand-dealt spread: each card gets its own -5°…+5° lean and a small nudge
  cards.forEach((c, i) => { c.spread = { rz: (i % 2 ? 1 : -1) * rand(0.025, 0.087) * (Math.random() < 0.8 ? 1 : -1), x: rand(-0.08, 0.08), y: rand(-0.08, 0.08) }; });
  computeSlots();
  cards.forEach((c, i) => {
    const sl = slots[i];
    c.group.visible = true; c.rx = 0; c.ry = 0; c.rz = rand(-0.6, 0.6); c.s = sl.s; c.live = 0;
    c.group.position.set(sl.x * 1.6, -7 - i, 1.4);   // dealt from the hand, down onto the table
    tween(c.group.position, { x: sl.x, y: sl.y, z: sl.z }, 0.7, { ease: ease.outCubic, delay: i * 0.13 });
    tween(c, { rz: sl.rz, live: 0.2 }, 0.7, { delay: i * 0.13 });
    c.sparkle = FX.pulls && c.tierIdx === 3;
  });
  cards.forEach((_, n) => sfx.card(n * 0.13 + 0.35));
  await wait(0.7 + cards.length * 0.13);
  show('actions'); state = 'summary'; showShare();
}
async function inspect(i) {
  if (state !== 'summary') return;
  state = 'busy'; sfx.tap(); sfx.whoosh(0.1);
  const c = cards[i]; active = c; current = i; tilt.x = tilt.y = tilt.tx = tilt.ty = 0;
  show('actions', false); show('share', false);
  const tier = RARITY_CONFIG[c.tier];
  glow.material.color.set(tier.color); rays.material.color.set(tier.color); fx.z = 0.5; fx.glowScale = 6 + c.tierIdx;
  rimL.color.set(tier.color); rimR.color.set(tier.color);
  tween(dimmer.material, { opacity: 0.9 }, 0.45);
  tween(fx, { glow: FX.pulls ? [0, 0.2, 0.28, 0.38][c.tierIdx] : 0, rays: 0 }, 0.5);
  tween(rim, { k: [0, 0, 3, 6][c.tierIdx] }, 0.5);
  tween(c, { s: 1, rz: 0, live: 1 }, 0.45, { ease: ease.outBack });
  await tween(c.group.position, { x: 0, y: 0, z: 0.8 }, 0.45);
  state = 'inspect'; showShare();
}
async function uninspect() {
  if (state !== 'inspect') return;
  state = 'busy'; sfx.tap(); show('share', false);
  const c = active, sl = slots[cards.indexOf(c)];
  tilt.tx = tilt.ty = 0;
  tween(dimmer.material, { opacity: 0 }, 0.35); tween(fx, { glow: 0, rays: 0 }, 0.3); tween(rim, { k: 0 }, 0.3);
  tween(c, { s: sl.s, rz: sl.rz, live: 0.2 }, 0.4);
  await tween(c.group.position, { x: sl.x, y: sl.y, z: sl.z }, 0.4);
  active = null; show('actions'); state = 'summary'; showShare();
}
async function openAnother() {
  if (state !== 'summary') return;
  state = 'busy'; sfx.tap(); show('actions', false); show('share', false);
  cards.forEach((c, i) => { c.sparkle = false; tween(c.group.position, { y: -9 }, 0.45, { ease: ease.inCubic, delay: i * 0.05 }); tween(c, { rz: rand(-0.5, 0.5) }, 0.45); });
  if (pack.strip.parent === scene) tween(pack.strip.position, { y: pack.strip.position.y + 4 }, 0.45, { ease: ease.inCubic });   // sweep the old strip off the table
  await wait(0.6);
  newPack();
}

/* ── share a card: picture (card + rarity + odds + site) → share sheet ──── */
function cardOdds(c) {      // chance of this flyer in this finish
  const total = TIERS.reduce((n, k) => n + RARITY_CONFIG[k].weight, 0), tierP = RARITY_CONFIG[c.tier].weight / total;
  const inPack = PACK_MODE === 'pool' ? Math.min(1, CARDS_PER_PACK / FLYERS.length) : 1;      // is this flyer in a given pack at all?
  const pct = tierP * 100;
  return { tierPct: `${pct < 10 ? +pct.toFixed(1) : Math.round(pct)}%`, packs: Math.max(1, Math.round(1 / (inPack * tierP))) };
}
function cardPicture(c) {      // the scene as it looks right now with a caption drawn on. c = one card (squared up for the shot), or null = the whole pack laid out
  const keep = c && c.group.rotation.clone();
  if (c) {
    c.group.rotation.set(-0.05, 0.14, 0);
    if (c.overlayMat) { nrm.set(0, 0, 1).applyEuler(c.group.rotation); c.overlayMat.uniforms.uTilt.value.set(nrm.x, nrm.y); }
  }
  renderer.render(scene, camera);
  const W = canvas.width, H = canvas.height, k = W / vp.w, out = document.createElement('canvas'); out.width = W; out.height = H;
  const g = out.getContext('2d'), ink = `rgb(${theme.ink})`, quiet = `rgba(${theme.ink},.6)`, mono = 'ui-monospace,"SF Mono",Menlo,Consolas,monospace';
  g.fillStyle = theme.dark ? '#141414' : '#F4F3EF'; g.fillRect(0, 0, W, H);
  if ($('viz').width) g.drawImage($('viz'), 0, 0, W, H);
  g.drawImage(canvas, 0, 0, W, H);      // must be read straight after the render, before the browser clears it
  if (c) c.group.rotation.copy(keep);
  const line = (text, y, px, col, weight = 400) => {
    g.font = `${weight} ${px * k}px ${mono}`; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = `${px * 0.08 * k}px`;
    let t = text; while (g.measureText(t).width > W - 36 * k && t.length > 8) t = t.slice(0, -2);
    g.fillText(t === text ? t : t + '…', W / 2, y);
  };
  line(`${EVENT.title} ${EVENT.subtitle} — ${EVENT.date}, ${EVENT.time}`.toUpperCase(), 28 * k, 11, quiet);
  if (c) {
    const tier = RARITY_CONFIG[c.tier], odds = cardOdds(c), y0 = H * 0.875;
    line(`${c.flyer.name} — ${tier.label}`.toUpperCase(), y0, 14, ink, 700);
    line(`${tier.finish} · ${odds.tierPct} of cards · 1 in ${odds.packs} packs`, y0 + 22 * k, 11, quiet);
  } else {      // whole pack: what was in it, rarest first, then the best card and its odds
    const y0 = H * 0.845, best = cards.reduce((a, b) => (b.tierIdx > a.tierIdx ? b : a)), odds = cardOdds(best);
    const tally = [...TIERS].reverse().map((t) => [cards.filter((x) => x.tier === t).length, RARITY_CONFIG[t].label]).filter(([n]) => n).map(([n, l]) => `${n} ${l}`).join(' · ');
    line(tally.toUpperCase(), y0, 13, ink, 700);
    line(`Best pull: ${best.flyer.name} — ${RARITY_CONFIG[best.tier].label} · 1 in ${odds.packs} packs`, y0 + 22 * k, 11, quiet);
  }
  line(SHARE.site, H - 30 * k, 14, ink, 700);
  return out;
}
let shareBusy = false;
const shareIcon = $('share').innerHTML;
async function shareCard() {
  const whole = state === 'summary', c = whole ? null : active;      // the whole pack from the 4-card view, otherwise the card that's up
  if ((!c && !whole) || !cards.length || shareBusy || (state !== 'reveal' && state !== 'inspect' && !whole)) return;
  shareBusy = true; sfx.tap();
  const btn = $('share');
  const say = (t) => { btn.textContent = t; setTimeout(() => { btn.innerHTML = shareIcon; shareLabel(); }, 2200); };      // brief note in place of the icon
  try {
    const blob = await new Promise((res) => cardPicture(c).toBlob(res, 'image/jpeg', 0.92));
    const name = `decadence-pregame-${(c ? c.flyer.name : 'pack').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`;
    const file = new File([blob], name, { type: 'image/jpeg' });
    const text = [SHARE.lines[Math.floor(Math.random() * SHARE.lines.length)], SHARE.tag, SHARE.url].filter(Boolean).join(' ');
    track(c ? 'card-shared' : 'pack-shared');
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text });      // phone share sheet
    else {      // computers without a share sheet: save the picture and copy the text + link
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      let copied = false; try { await navigator.clipboard.writeText(text); copied = true; } catch (e) { /* clipboard blocked */ }
      say(copied ? 'Saved · link copied' : 'Picture saved');
    }
  } catch (e) { if (!e || e.name !== 'AbortError') { console.warn('[share]', e); say('Could not share'); } }
  shareBusy = false;
}

/* ── pointer input (one handler for mouse + touch) ─────────────────────── */
const ptr = { down: false, id: null, x0: 0, y0: 0, x: 0, y: 0, t0: 0, moved: 0, mode: null, holdTimer: 0 };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function packScreen() {
  const l = worldToScreen(pack.group.localToWorld(v3.set(-PACK_W / 2, pack.tearY, 0)));
  const r = worldToScreen(pack.group.localToWorld(v3.set(PACK_W / 2, pack.tearY, 0)));
  const b = worldToScreen(pack.group.localToWorld(v3.set(0, -PACK_H / 2, 0)));
  const t = worldToScreen(pack.group.localToWorld(v3.set(0, PACK_H / 2, 0)));
  return { x0: Math.min(l.x, r.x), x1: Math.max(l.x, r.x), tearY: (l.y + r.y) / 2, top: t.y, bottom: b.y };
}
canvas.addEventListener('pointerdown', (e) => {
  if (ptr.down) return;
  unlockAudio(); measure();
  canvas.setPointerCapture(e.pointerId);
  Object.assign(ptr, { down: true, id: e.pointerId, x0: lx(e), y0: ly(e), x: lx(e), y: ly(e), t0: performance.now(), moved: 0, mode: null });
  if (state === 'pack') {
    const r = packScreen(), band = Math.max(34, (r.bottom - r.top) * 0.09);
    const onPack = lx(e) > r.x0 - 20 && lx(e) < r.x1 + 20 && ly(e) > r.top - 20 && ly(e) < r.bottom + 20;
    ptr.mode = Math.abs(ly(e) - r.tearY) < band && lx(e) > r.x0 - 50 && lx(e) < r.x1 + 50 ? 'rip' : 'tilt';
    ptr.packW = r.x1 - r.x0; ptr.inBand = ptr.mode === 'rip';
    if (onPack) ptr.holdTimer = setTimeout(() => { if (ptr.down && ptr.moved < 10 && state === 'pack') { ptr.mode = 'hold'; rip.hold = true; rip.dir = 1; sfx.crinkle(); } }, 320);
  } else if (state === 'reveal' || state === 'inspect') ptr.mode = 'tilt';
  else if (state === 'summary') ptr.mode = 'pick';
});
canvas.addEventListener('pointermove', (e) => {
  if (!ptr.down || e.pointerId !== ptr.id) return;
  const dx = lx(e) - ptr.x, dy = ly(e) - ptr.y;
  ptr.x = lx(e); ptr.y = ly(e); ptr.moved = Math.max(ptr.moved, Math.hypot(ptr.x - ptr.x0, ptr.y - ptr.y0));
  if (state === 'pack') {
    if (ptr.mode === 'hold' && ptr.inBand && ptr.moved > 14) { ptr.mode = 'rip'; rip.hold = false; }   // paused, then swiped
    if (ptr.mode === 'rip') {
      const tdx = ptr.x - ptr.x0;
      if (Math.abs(tdx) > 6 && rip.p < 0.05) rip.dir = Math.sign(tdx);
      rip.p = Math.max(rip.p, clamp((tdx * rip.dir) / (ptr.packW * 0.72), 0, 1));
      if (rip.p > 0.02) sfx.crinkle();
      if (rip.p >= 0.98) completeRip();
    } else if (ptr.mode === 'tilt') {
      pack.ty = clamp(pack.ty + dx * 0.009, -0.9, 0.9); pack.tx = clamp(pack.tx + dy * 0.007, -0.5, 0.5);
      if (Math.hypot(dx, dy) > 5) sfx.crinkle();
    }
  } else if ((state === 'reveal' || state === 'inspect') && ptr.mode === 'tilt') {
    tilt.ty = clamp(tilt.ty + dx * 0.008, -0.75, 0.75); tilt.tx = clamp(tilt.tx + dy * 0.006, -0.55, 0.55);
  }
});
function pointerEnd(e) {
  if (!ptr.down || e.pointerId !== ptr.id) return;
  ptr.down = false; clearTimeout(ptr.holdTimer);
  requestGyro();   // iOS only grants motion access from inside a tap handler
  if (e.type === 'pointerup') {   // fast flicks can end without a final pointermove
    ptr.x = lx(e); ptr.y = ly(e); ptr.moved = Math.max(ptr.moved, Math.hypot(ptr.x - ptr.x0, ptr.y - ptr.y0));
  }
  const dt = performance.now() - ptr.t0, dx = ptr.x - ptr.x0, tap = ptr.moved < 10 && dt < 450;
  if (state === 'pack') {
    if (ptr.mode === 'hold' && ptr.inBand && ptr.moved > 14) ptr.mode = 'rip';
    if (ptr.mode === 'rip') {
      if (Math.abs(dx) > 6 && rip.p < 0.05) rip.dir = Math.sign(dx);
      rip.p = Math.max(rip.p, clamp((dx * rip.dir) / (ptr.packW * 0.72), 0, 1));
    }
    if (ptr.mode === 'rip' && rip.p > 0.55) tween(rip, { p: 1 }, 0.12).then(completeRip);
    else if (ptr.mode === 'rip') tween(rip, { p: 0 }, 0.25);
    rip.hold = false;
  } else if (state === 'reveal') {
    tilt.tx = tilt.ty = 0;
    if (tap) nextCard(1);
    else if (Math.abs(dx) > 70 && dt < 450) nextCard(Math.sign(dx));
  } else if (state === 'inspect') {
    tilt.tx = tilt.ty = 0;
    if (tap) uninspect();
  } else if (state === 'summary' && tap) {
    ndc.set((lx(e) / vp.w) * 2 - 1, -(ly(e) / vp.h) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(cards.map((c) => c.front), false)[0];
    if (hit) inspect(hit.object.userData.cardIndex);
  }
}
canvas.addEventListener('pointerup', pointerEnd);
canvas.addEventListener('pointercancel', pointerEnd);
window.addEventListener('keydown', (e) => {      // desktop niceties
  if (e.key !== ' ' && e.key !== 'Enter' && e.key !== 'ArrowRight') return;
  unlockAudio();
  if (state === 'pack') completeRip(); else if (state === 'reveal') nextCard(1); else if (state === 'inspect') uninspect();
});

/* ── DOM wiring ────────────────────────────────────────────────────────── */
$('again').addEventListener('click', openAnother);
$('share').addEventListener('click', shareCard);
$('top').textContent = `${EVENT.title} ${EVENT.subtitle} — ${EVENT.date}, ${EVENT.time}`;
const setMuted = (m) => { sfx.muted = m; music.el.muted = m; localStorage.setItem('packMuted', m ? '1' : '0'); $('mute').classList.toggle('on', m); $('mute').setAttribute('aria-label', m ? 'Unmute' : 'Mute'); $('mute').setAttribute('aria-pressed', String(m)); };
setMuted(sfx.muted);
$('mute').addEventListener('click', () => setMuted(!sfx.muted));
music.init();
// light / dark: starts light; the visitor's choice is remembered. The pack and cards are lit by the scene, so they look the same in both.
function applyTheme(dark, save) {
  theme.dark = dark; theme.ink = dark ? '237,236,232' : '26,26,26';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const bg = dark ? '#141414' : '#F4F3EF';
  dimmer.material.color.set(bg); document.querySelector('meta[name="theme-color"]').setAttribute('content', bg);
  $('theme').classList.toggle('on', dark); $('theme').setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  if (save) localStorage.setItem('packTheme', dark ? 'dark' : 'light');
  viz.refresh();
}
{ const saved = localStorage.getItem('packTheme'); applyTheme(saved === 'dark', false); }
$('theme').addEventListener('click', () => { sfx.tap(); applyTheme(!theme.dark, true); });
$('mPlay').addEventListener('click', () => music.toggle());
$('mNext').addEventListener('click', () => music.step(1));
$('mPrev').addEventListener('click', () => music.step(-1));
// browsers only allow sound after a tap / key press — start the playlist on the first one (outside the music controls)
for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(ev, (e) => { sfxUnlock(); if (!(e.target instanceof Element && e.target.closest('#music'))) music.start(); }, true);
$('sheetTitle').textContent = `${EVENT.title} ${EVENT.subtitle}`;
for (const [k, v] of DETAILS) {
  const dt = document.createElement('dt'), dd = document.createElement('dd');
  dt.textContent = k; dd.textContent = v; $('sheetList').append(dt, dd);
}
$('sheetNote').textContent = EVENT.note || '';
const sheet = (open) => { $('sheet').classList.toggle('open', open); $('sheet').setAttribute('aria-hidden', String(!open)); };
$('details').addEventListener('click', () => { sfx.tap(); sheet(true); });
$('sheetClose').addEventListener('click', () => sheet(false));
$('sheet').addEventListener('click', (e) => { if (e.target === $('sheet')) sheet(false); });

/* ── resize ────────────────────────────────────────────────────────────── */
function measure() { const r = canvas.getBoundingClientRect(); vp.left = r.left; vp.top = r.top; vp.w = Math.max(1, r.width); vp.h = Math.max(1, r.height); }
function resize() {
  measure();
  const k = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  renderer.setSize(vp.w, vp.h, false);
  camera.aspect = vp.w / vp.h;
  cam.d = Math.max(CARD_W / 0.78 / (k * camera.aspect), CARD_H / 0.6 / k);   // card fills ~78% width or ~60% height
  camera.updateProjectionMatrix();
  const v = viewSize();
  pack.scale = Math.min(1, (v.h * 0.6) / PACK_H, (v.w * 0.8) / PACK_W);
  camera.updateMatrixWorld(); placeDot();
  if (state === 'summary' || state === 'inspect') computeSlots();
  placeShare();
  if (state === 'summary' || state === 'inspect') {
    computeSlots();
    cards.forEach((c, i) => { if (c !== active) { c.group.position.set(slots[i].x, slots[i].y, slots[i].z); c.s = slots[i].s; } });
  }
}
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(canvas);

/* ── main loop ─────────────────────────────────────────────────────────── */
const nrm = new THREE.Vector3();
let sparkleAcc = 0, hintSweep = 0, hintT = -1.4;
const hintEl = $('hint');
let simTime = 0;
function tick(dt) {
  const t = (simTime += dt);
  updateTweens(dt);

  // camera: slow breathing + punch + shake
  cam.shake *= Math.pow(0.002, dt);
  const shk = cam.shake * FX.shake;
  camera.position.set(Math.sin(t * 0.31) * 0.03 + rand(-1, 1) * shk, Math.cos(t * 0.27) * 0.025 + rand(-1, 1) * shk, cam.d + cam.push);
  camera.lookAt(0, 0, 0);

  // pack
  if (pack.group.visible) {
    if (rip.hold && state === 'pack') { rip.p = Math.min(1, rip.p + dt / 0.85); sfx.crinkle(); if (rip.p >= 1) completeRip(); }
    else if (state === 'pack' && !ptr.down && rip.p > 0 && rip.p < 1 && !tweens.some((tw) => tw.target === rip)) rip.p = Math.max(0, rip.p - dt * 3);
    if (!ptr.down) { pack.tx *= Math.pow(0.25, dt); pack.ty *= Math.pow(0.25, dt); }
    const k = 1 - Math.pow(0.0005, dt);
    const free = state === 'pack' ? 1 : 0;   // once ripped, square the pack up so the cards slide out cleanly
    pack.rx += ((pack.tx + gyro.x * 0.7 + Math.sin(t * 0.9) * 0.04) * free - pack.rx) * (free ? k : 1 - Math.pow(1e-6, dt));
    pack.ry += ((pack.ty + gyro.y * 0.7 + Math.sin(t * 0.6) * 0.16) * free - pack.ry) * (free ? k : 1 - Math.pow(1e-6, dt));
    const sh = state === 'pack' ? rip.p * 0.004 : 0;
    pack.group.rotation.set(pack.rx + rand(-sh, sh), pack.ry, rand(-sh, sh));
    pack.group.position.set(0, pack.y + Math.sin(t * 1.3) * 0.06, 0);
    pack.group.scale.setScalar(pack.scale * (1 + rip.p * 0.03));
    pack.mats.sFront.opacity = pack.mats.sBack.opacity = pack.stripOpacity;
    if (state === 'pack') {
      // tear line grows from the swipe's starting edge; idle shimmer hints at the gesture
      const p = rip.p, d = rip.dir;
      pack.strip.position.y = pack.stripCY + p * 0.05;
      pack.line.scale.x = Math.max(p, 0.001); pack.line.position.x = -d * (PACK_W / 2) * (1 - p);
      pack.line.material.opacity = p > 0 ? 0.8 : 0;
      pack.head.material.opacity = 0;
      if (FX.ripSparks && p > rip.lastP + 0.004) {
        pack.group.localToWorld(v3.set(d * (p - 0.5) * PACK_W, pack.tearY, 0.1));
        for (let i = 0; i < 3; i++) emit(v3.x, v3.y, v3.z, rand(-1.5, 1.5), rand(0.5, 3.5), rand(0, 1.5), Math.random() < 0.5 ? '#ffd27a' : '#fff3d0', rand(0.3, 0.7), 7);
      }
      rip.lastP = p;
      cam.push += (-0.6 * p - cam.push) * 0.2;
    } else pack.head.material.opacity = 0;
  }

  if (pack.group.visible) {
    const ps = pack.scale, torn = pack.strip.parent === scene;
    v3.copy(pack.group.position); if (torn) v3.y -= ((1 - TEAR_V) / 2) * PACK_H * ps;
    placeShadow(packShadow, v3, PACK_W * ps, PACK_H * ps * (torn ? TEAR_V : 1), pack.rx, pack.ry, 0);
  } else packShadow.group.visible = false;
  if (pack.strip.parent === scene) placeShadow(stripShadow, pack.strip.position, PACK_W * pack.scale, PACK_H * (1 - TEAR_V) * pack.scale, pack.strip.rotation.x, pack.strip.rotation.y, pack.strip.rotation.z);
  else stripShadow.group.visible = false;

  // swipe cue: slides left → right along the tear line, fades, pauses, repeats — only while the pack is waiting untouched
  if (FX.swipeHint && state === 'pack' && !ptr.down && rip.p < 0.01) {
    hintT += dt;
    const cyc = hintT < 0 ? -1 : hintT % 2.7, q = clamp(cyc / 1.25, 0, 1), e = ease.inOut(q);
    const r = packScreen(), x0 = r.x0 + (r.x1 - r.x0) * 0.14, x = x0 + (r.x1 - r.x0) * 0.72 * e;
    const o = cyc < 0 ? 0 : cyc < 0.25 ? cyc / 0.25 : cyc > 1.25 ? Math.max(0, 1 - (cyc - 1.25) / 0.4) : 1;
    hintEl.style.opacity = (o * 0.8).toFixed(3);
    hintEl.style.transform = `translate(${(vp.left + x).toFixed(1)}px, ${(vp.top + r.tearY).toFixed(1)}px) scale(${(1.25 - 0.25 * Math.min(1, Math.max(0, cyc) / 0.25)).toFixed(3)})`;
    hintEl.style.setProperty('--w', `${Math.max(0, x - x0 - 8).toFixed(1)}px`);
  } else if (hintT !== -0.9) { hintT = -0.9; hintEl.style.opacity = '0'; }

  // cards
  const kt = 1 - Math.pow(0.0002, dt);
  tilt.x += (tilt.tx - tilt.x) * kt; tilt.y += (tilt.ty - tilt.y) * kt;
  sparkleAcc += dt;
  const doSparkle = sparkleAcc > 0.07; if (doSparkle) sparkleAcc = 0;
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i]; if (!c.group.visible) { c.shadow.group.visible = false; continue; }
    let rx = c.rx, ry = c.ry;
    if (c === active) { rx += (tilt.x + gyro.x + Math.sin(t * 0.9) * 0.05) * c.live; ry += (tilt.y + gyro.y + Math.sin(t * 0.7) * 0.11) * c.live; }
    else if (c.live > 0) { rx += (gyro.x * 0.6 + Math.sin(t * 0.8 + i) * 0.03) * c.live; ry += (gyro.y * 0.6 + Math.sin(t * 0.6 + i * 1.7) * 0.09) * c.live; }
    c.group.rotation.set(rx, ry, c.rz); c.group.scale.set(c.s * c.ax, c.s, c.s);
    placeShadow(c.shadow, c.group.position, CARD_W * c.s * c.ax, CARD_H * c.s, rx, ry, c.rz, i * 0.03);
    if (c.overlayMat) {
      nrm.set(0, 0, 1).applyEuler(c.group.rotation);
      c.overlayMat.uniforms.uTilt.value.set(nrm.x, nrm.y); c.overlayMat.uniforms.uTime.value = t;
    }
    if (c.sparkle && doSparkle) {     // gold dust drifting off ultra rares
      const side = Math.random() < 0.5, u = rand(-0.5, 0.5), sgn = Math.random() < 0.5 ? -1 : 1;
      c.group.localToWorld(v3.set(side ? sgn * CARD_W / 2 : u * CARD_W, side ? u * CARD_H : sgn * CARD_H / 2, 0.05));
      emit(v3.x, v3.y, v3.z, rand(-0.25, 0.25), rand(0.1, 0.7), rand(0, 0.4), sparkCol('#ffcf5a'), rand(0.7, 1.4), -0.3);
    }
  }

  // glow / rays / rim / stars
  glow.visible = fx.glow > 0.004; rays.visible = fx.rays > 0.004;
  glow.position.set(0, 0, fx.z); glow.material.opacity = fx.glow; glow.scale.setScalar(fx.glowScale * (1 + Math.sin(t * 2.2) * 0.04));
  rays.position.set(0, 0, fx.z - 0.05); rays.material.opacity = fx.rays; rays.material.rotation = t * 0.12; rays.scale.setScalar(fx.glowScale * 1.25);
  rimL.intensity = rimR.intensity = FX.pulls ? rim.k : 0;
  dimmer.visible = dimmer.material.opacity > 0.01;

  updateParticles(dt);
  viz.draw(dt);
  renderer.render(scene, camera);
}
function frame() { tick(Math.min(clock.getDelta(), 0.05)); requestAnimationFrame(frame); }

/* ── boot ──────────────────────────────────────────────────────────────── */
resize();
newPack(true);
requestAnimationFrame(() => { frame(); $('loader').classList.add('done'); });
FLYERS.forEach((f, i) => setTimeout(() => loadFlyer(f.file), 1500 + i * 250));   // warm the cache for later packs

// handy for debugging from the console
window.__pack = { cardPicture: () => cardPicture(active).toDataURL('image/jpeg', 0.8), get state() { return state; }, get cards() { return cards.map((c) => `${c.flyer.name} — ${c.tier}`); }, completeRip, nextCard, tilt, RARITY_CONFIG,
  async step(sec) { for (let i = 0; i < sec * 60; i++) { tick(1 / 60); await null; await null; } return state; } };   // advance time manually (testing)
