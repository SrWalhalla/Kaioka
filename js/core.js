'use strict';
/* =====================================================================
   CAIOKA — núcleo: utilitários, primitivas de pixel art, câmera,
   efeitos, luz, dessaturação progressiva, entrada e som.
   Arquivos (carregados nesta ordem):
     core.js    → este arquivo
     sprites.js → personagens e inimigos em pixel art
     world.js   → cenários, fases e exploração lateral
     battle.js  → combate por turnos com comandos de tempo
     story.js   → diálogos, cutscenes e campanha
     main.js    → laço de renderização e inicialização
   ===================================================================== */

/* ---------------------------------------------------------------------
   1. UTILITÁRIOS
   --------------------------------------------------------------------- */
// window.__TS acelera o tempo em testes automatizados; window.__AUTO joga sozinho.
const TS = window.__TS || 1;
const AUTO = !!window.__AUTO;
const $ = (s) => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const irand = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wait = (ms) => new Promise((r) => setTimeout(r, ms * TS));
const easeOut = (x) => 1 - (1 - x) * (1 - x);
const easeIn = (x) => x * x;
const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const easeBack = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, t) => a + (b - a) * t;
const now = () => performance.now();

// Hit-stop: congela todas as animações por alguns milissegundos no impacto
let hitStopUntil = 0;
function hitStop(ms) { hitStopUntil = Math.max(hitStopUntil, now() + ms * TS); }
function tween(ms, fn, ease = (x) => x) {
  return new Promise((res) => {
    const d = ms * TS; let t0 = now(), last = t0;
    function step(n) {
      if (n < hitStopUntil) { t0 += n - last; last = n; requestAnimationFrame(step); return; }
      if (last < hitStopUntil && n >= hitStopUntil) t0 += hitStopUntil - last;
      last = n;
      const p = d <= 0 ? 1 : clamp((n - t0) / d, 0, 1);
      fn(ease(p));
      if (p < 1) requestAnimationFrame(step); else res();
    }
    requestAnimationFrame(step);
  });
}

function seeded(seed) {           // gerador pseudoaleatório fixo (cenários estáveis)
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (n) => Math.abs((Math.sin(n * 12.9898) * 43758.5453) % 1);

// Ruído 1D suave (soma de senos com fases aleatórias)
function mkNoise(rnd, oct = 4) {
  const f = [], ph = [], am = [];
  for (let i = 0; i < oct; i++) { f.push(0.004 * Math.pow(2.1, i) * rand(0.8, 1.2)); ph.push(rnd() * 100); am.push(Math.pow(0.5, i)); }
  const tot = am.reduce((a, b) => a + b, 0);
  return (x) => { let s = 0; for (let i = 0; i < oct; i++) s += Math.sin(x * f[i] + ph[i]) * am[i]; return s / tot; };
}

const hexToRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgb = (a) => `rgb(${Math.round(a[0])},${Math.round(a[1])},${Math.round(a[2])})`;
const mixC = (a, b, t) => { const A = hexToRgb(a), B = hexToRgb(b); return rgb(A.map((v, i) => lerp(v, B[i], t))); };

/* ---------------------------------------------------------------------
   2. CANVAS E PRIMITIVAS DE PIXEL ART
   --------------------------------------------------------------------- */
const W = 320, H = 180;      // resolução lógica (ampliada com pixels nítidos)
const GY = 150;              // linha dos pés
const game = $('#game');
const canvas = $('#screen');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
const wbuf = document.createElement('canvas');   // camada do mundo (recebe a dessaturação)
wbuf.width = W; wbuf.height = H;
const wctx = wbuf.getContext('2d', { willReadFrequently: true });
wctx.imageSmoothingEnabled = false;

const SB = 220, SOX = 110, SOY = 200;   // buffer de sprite e sua origem (pés)
const sbuf = document.createElement('canvas'); sbuf.width = SB; sbuf.height = SB;
const sbx = sbuf.getContext('2d'); sbx.imageSmoothingEnabled = false;
const sbuf2 = document.createElement('canvas'); sbuf2.width = SB; sbuf2.height = SB;
const sbx2 = sbuf2.getContext('2d');

let G = ctx; // contexto de desenho atual

const R = (x, y, w, h, c) => { G.fillStyle = c; G.fillRect(Math.round(x), Math.round(y), w, h); };
function E(cx, cy, rx, ry, c) {
  G.fillStyle = c;
  rx = Math.max(0, rx); ry = Math.max(0, Math.round(ry));
  for (let y = -ry; y <= ry; y++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.0001))));
    G.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1);
  }
}
function L(x0, y0, x1, y1, c, th = 1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  G.fillStyle = c;
  const o = Math.floor(th / 2);
  for (let i = 0; i < 600; i++) {
    G.fillRect(x0 - o, y0 - o, th, th);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}
function RING(cx, cy, r, c, step = 0.12, s = 2) {
  G.fillStyle = c;
  for (let a = 0; a < Math.PI * 2; a += step) {
    G.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), s, s);
  }
}
// Anel elíptico inclinado (auréolas)
function ERING(cx, cy, rx, ry, c, rot = 0, s = 1, step = 0.05, a0 = 0, a1 = Math.PI * 2) {
  G.fillStyle = c;
  const cr = Math.cos(rot), sr = Math.sin(rot);
  for (let a = a0; a < a1; a += step) {
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    G.fillRect(Math.round(cx + x * cr - y * sr), Math.round(cy + x * sr + y * cr), s, s);
  }
}
// Polígono preenchido (pixelado pelo próprio canvas)
function POLY(pts, c) {
  G.fillStyle = c; G.beginPath();
  G.moveTo(Math.round(pts[0][0]), Math.round(pts[0][1]));
  for (let i = 1; i < pts.length; i++) G.lineTo(Math.round(pts[i][0]), Math.round(pts[i][1]));
  G.closePath(); G.fill();
}
function grad(g, y0, y1, cols, bands = 24, x = 0, w = W) {
  const prev = G; G = g;
  for (let i = 0; i < bands; i++) {
    const k = i / (bands - 1);
    const seg = k * (cols.length - 1), j = Math.min(cols.length - 2, Math.floor(seg));
    R(x, Math.round(y0 + (y1 - y0) * i / bands), w, Math.ceil((y1 - y0) / bands) + 1, mixC(cols[j], cols[j + 1], seg - j));
  }
  G = prev;
}
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }

/* ---------------------------------------------------------------------
   3. CÂMERA, EFEITOS E LUZ
   --------------------------------------------------------------------- */
const cam = { x: 0, zoom: 1, zx: W / 2, zy: H / 2, sx: 0, sy: 0, oy: 0 };

const fx = {
  shake: 0, flash: 0, flashCol: '255,255,255', dark: 0, bloom: 0,
  sat: 0, satOver: -1, vibrance: 0,
  particles: [], fxs: [], lights: [],
  vignette: 0.5, tint: null,
};

// Partículas em coordenadas do mundo. col=true → desenhada em cor real, sem dessaturação.
function spawn(n, x, y, o = {}) {
  for (let i = 0; i < n; i++) {
    fx.particles.push({
      x: x + rand(-(o.spread || 0), o.spread || 0), y: y + rand(-(o.spreadY ?? o.spread ?? 0), o.spreadY ?? o.spread ?? 0),
      vx: o.vx !== undefined ? o.vx + rand(-(o.jit ?? .2), o.jit ?? .2) : rand(-1.2, 1.2),
      vy: o.vy !== undefined ? o.vy + rand(-(o.jit ?? .2), o.jit ?? .2) : rand(-1.5, .2),
      g: o.g || 0, drag: o.drag || 1, life: (o.life || 30) * rand(0.8, 1.2), max: o.life || 30, s: o.s || 2,
      c: o.colors ? o.colors[i % o.colors.length] : (o.c || '#ffffff'),
      col: !!o.col, glow: o.glow || 0, front: !!o.front, sway: o.sway || 0, ph: Math.random() * 6,
    });
  }
}

// Efeito genérico: draw(g, p, t) recebe o progresso 0..1. Resolve ao terminar.
function addFx(dur, draw, o = {}) {
  return new Promise((res) => {
    fx.fxs.push({ t0: now(), dur: dur * TS, draw, col: o.col !== false, front: !!o.front, res, screen: !!o.screen });
  });
}
function light(x, y, r, c = '255,240,200', a = 0.5) { fx.lights.push({ x, y, r, c, a }); }

/* ---------------------------------------------------------------------
   4. SPRITES: cópia com contorno, brilho, transparência e dissolução
   --------------------------------------------------------------------- */
function blit(tg, e, fn, t, o = {}) {
  sbx.clearRect(0, 0, SB, SB);
  const prev = G; G = sbx;
  sbx.save(); sbx.translate(SOX, SOY); fn(t, e); sbx.restore();
  G = prev;
  if (o.outline !== false) {
    sbx2.clearRect(0, 0, SB, SB);
    sbx2.drawImage(sbuf, 0, 0);
    sbx2.globalCompositeOperation = 'source-in';
    sbx2.fillStyle = o.rim || e.rim || '#000000'; sbx2.fillRect(0, 0, SB, SB);
    sbx2.globalCompositeOperation = 'source-over';
    sbx.globalCompositeOperation = 'destination-over';
    sbx.drawImage(sbuf2, 1, 0); sbx.drawImage(sbuf2, -1, 0); sbx.drawImage(sbuf2, 0, 1); sbx.drawImage(sbuf2, 0, -1);
    sbx.globalCompositeOperation = 'source-over';
  }
  if (e.flash > 0) {
    sbx.globalCompositeOperation = 'source-atop';
    sbx.fillStyle = `rgba(${e.flashCol || '255,255,255'},${e.flash})`;
    sbx.fillRect(0, 0, SB, SB);
    sbx.globalCompositeOperation = 'source-over';
  }
  const sc = e.scale || 1;
  tg.save();
  tg.translate(Math.round(e.x + (e.dx || 0)), Math.round(e.y + (e.dy || 0)));
  if (e.flip) tg.scale(-sc, sc); else if (sc !== 1) tg.scale(sc, sc);
  if (e.rot) tg.rotate(e.rot);
  const a = e.alpha ?? 1;
  if (e.dissolve > 0) {
    for (let y = 0; y < SB; y += 2) {
      const h = hash(y + (e.seed || 0)), sx = Math.round((h - 0.5) * e.dissolve * 40);
      tg.globalAlpha = clamp(a * (1 - e.dissolve * (0.6 + h * 0.6)), 0, 1);
      tg.drawImage(sbuf, 0, y, SB, 2, -SOX + sx, -SOY + y - Math.round(e.dissolve * 8 * h), SB, 2);
    }
  } else {
    tg.globalAlpha = a;
    tg.drawImage(sbuf, -SOX, -SOY);
  }
  tg.restore();
  tg.globalAlpha = 1;
}

function shadowAt(g, x, y, w, alpha = 0.35) {
  g.fillStyle = `rgba(0,0,0,${alpha})`;
  for (let i = -2; i <= 2; i++) {
    const ww = Math.round(w * Math.sqrt(1 - (i * i) / 9));
    g.fillRect(Math.round(x - ww), Math.round(y + i + 1), ww * 2, 1);
  }
}

/* ---------------------------------------------------------------------
   5. DESSATURAÇÃO (o mundo começa monocromático)
   --------------------------------------------------------------------- */
function desaturate(img, s, vib) {
  const d = img.data;
  const k = s, cool = (1 - Math.min(1, s)) * 6;   // leve tom frio no monocromático
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const l = r * 0.3 + g * 0.59 + b * 0.11;
    d[i] = l + (r - l) * k - cool * 0.5;
    d[i + 1] = l + (g - l) * k;
    d[i + 2] = l + (b - l) * k + cool;
    if (vib) { d[i] += vib; d[i + 1] += vib; d[i + 2] += vib * 0.6; }
  }
  return img;
}

/* ---------------------------------------------------------------------
   6. ENTRADA (teclado e mouse)
   --------------------------------------------------------------------- */
const keys = {};
const pressed = new Set();         // teclas pressionadas neste quadro
const pressListeners = new Set();  // ouvintes de "ação" (esquiva, combo)
const ptr = { x: 0, y: 0, down: false, clicked: false, onGame: false };

function emitPress(src) { [...pressListeners].forEach((f) => f(src)); }

addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  if (!e.repeat) {
    pressed.add(e.code);
    if (e.code === 'Space' || e.code === 'KeyJ' || e.code === 'Enter') emitPress('key');
  }
  keys[e.code] = true;
  SFX.unlock();
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
addEventListener('pointerdown', () => SFX.unlock(), { capture: true });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; ptr.down = false; });

function ptrPos(e) {
  const r = game.getBoundingClientRect();
  ptr.x = (e.clientX - r.left) / r.width * W;
  ptr.y = (e.clientY - r.top) / r.height * H;
}
game.addEventListener('pointerdown', (e) => {
  SFX.unlock();
  ptrPos(e);
  const onUI = e.target.closest('button, .foe, #dialogue, #toast, .screen');
  if (onUI) return;
  ptr.down = true; ptr.clicked = true;
  emitPress('mouse');
});
addEventListener('pointermove', (e) => ptrPos(e));
addEventListener('pointerup', () => { ptr.down = false; });

const kDown = (...codes) => codes.some((c) => keys[c]);
const kHit = (...codes) => codes.some((c) => pressed.has(c));

/* ---------------------------------------------------------------------
   7. SOM (sintetizado, sem arquivos externos)
   --------------------------------------------------------------------- */
const SFX = {
  ac: null, on: true, last: {},
  unlock() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    if (AUTO && !window.__AUDIOTEST) return;
    try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ac = null; }
    if (this.ac && typeof MUSIC !== 'undefined') MUSIC.init(this.ac);
  },
  tone(f0, f1, dur, type = 'square', vol = 0.06, delay = 0) {
    const ac = this.ac; if (!ac || !this.on) return;
    const t = ac.currentTime + delay;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(MUSIC.sfxBus || ac.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol = 0.08, hp = 800, delay = 0) {
    const ac = this.ac; if (!ac || !this.on) return;
    const t = ac.currentTime + delay;
    const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol;
    s.buffer = buf; s.connect(f).connect(g).connect(MUSIC.sfxBus || ac.destination); s.start(t);
  },
  play(k) {
    if (!this.ac || !this.on) return;
    const n = now(); if (this.last[k] && n - this.last[k] < 40) return; this.last[k] = n;
    switch (k) {
      case 'blip': this.tone(520, 500, 0.03, 'square', 0.015); break;
      case 'select': this.tone(660, 880, 0.06, 'square', 0.04); break;
      case 'hit': this.noise(0.09, 0.12, 1200); this.tone(220, 90, 0.1, 'square', 0.05); break;
      case 'crit': this.noise(0.16, 0.16, 600); this.tone(330, 60, 0.2, 'sawtooth', 0.07); break;
      case 'hurt': this.noise(0.12, 0.12, 400); this.tone(160, 60, 0.18, 'sawtooth', 0.06); break;
      case 'dodge': this.tone(500, 1400, 0.12, 'triangle', 0.06); break;
      case 'block': this.tone(900, 700, 0.08, 'square', 0.05); this.noise(0.05, 0.08, 3000); break;
      case 'swing': this.noise(0.07, 0.05, 2500); break;
      case 'laser': this.tone(1400, 300, 0.6, 'sawtooth', 0.05); this.tone(700, 200, 0.6, 'square', 0.03); break;
      case 'charge': this.tone(200, 900, 0.5, 'triangle', 0.05); break;
      case 'magic': this.tone(600, 1200, 0.25, 'triangle', 0.05); this.tone(900, 1800, 0.25, 'sine', 0.04, 0.05); break;
      case 'fire': this.noise(0.35, 0.1, 300); this.tone(300, 120, 0.3, 'sawtooth', 0.04); break;
      case 'water': this.noise(0.5, 0.08, 200); this.tone(400, 200, 0.4, 'sine', 0.05); break;
      case 'heal': [523, 659, 784].forEach((f, i) => this.tone(f, f, 0.18, 'sine', 0.05, i * 0.08)); break;
      case 'level': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, f, 0.16, 'square', 0.04, i * 0.09)); break;
      case 'boom': this.noise(0.6, 0.2, 80); this.tone(120, 30, 0.6, 'sawtooth', 0.08); break;
      case 'fusion': [262, 330, 392, 523, 659, 784].forEach((f, i) => this.tone(f, f * 1.01, 0.4, 'triangle', 0.05, i * 0.1)); break;
      case 'step': this.noise(0.03, 0.02, 1500); break;
      case 'jump': this.tone(300, 600, 0.1, 'square', 0.03); break;
      case 'bark': this.tone(700, 400, 0.08, 'square', 0.05); this.tone(650, 380, 0.08, 'square', 0.05, 0.1); break;
      case 'pickup': this.tone(880, 1320, 0.12, 'square', 0.04); this.tone(1320, 1760, 0.12, 'square', 0.03, 0.08); break;
      case 'holy': [392, 494, 587, 784].forEach((f, i) => this.tone(f, f, 1.2, 'sine', 0.035, i * 0.05)); break;
    }
  },
};
