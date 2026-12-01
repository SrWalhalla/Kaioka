'use strict';
/* =====================================================================
   MUNDO: cenários com paralaxe, fases lineares e exploração lateral
   ===================================================================== */

/* ---------------------------------------------------------------------
   1. AJUDANTES DE CENÁRIO
   --------------------------------------------------------------------- */
function hills(g, w, base, amp, col, nz, top = null) {
  g.fillStyle = col;
  for (let x = 0; x < w; x++) {
    const h = Math.round(base - (nz(x) + 1) / 2 * amp);
    g.fillRect(x, h, 1, H - h);
    if (top) { g.fillStyle = top; g.fillRect(x, h, 1, 1); g.fillStyle = col; }
  }
}
function deadTree(x, base, h, col, rnd, th = 3) {
  L(x, base, x, base - h, col, th);
  const br = (x0, y0, ang, len, w, d) => {
    if (d <= 0 || len < 3) return;
    const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
    L(x0, y0, x1, y1, col, Math.max(1, w));
    br(x1, y1, ang - 0.4 - rnd() * 0.4, len * 0.7, w - 1, d - 1);
    if (rnd() < 0.7) br(x1, y1, ang + 0.4 + rnd() * 0.4, len * 0.65, w - 1, d - 1);
  };
  br(x, base - h, -Math.PI / 2 - 0.5, h * 0.45, th - 1, 4);
  br(x, base - h, -Math.PI / 2 + 0.5, h * 0.42, th - 1, 4);
  br(x, base - h * 0.6, -Math.PI / 2 + 0.9, h * 0.3, th - 1, 3);
}
function roundTree(x, base, h, trunk, leaf, leaf2, rnd) {
  R(x - 2, base - h, 4, h, trunk);
  const r = h * 0.45;
  for (let i = 0; i < 6; i++) E(x + (rnd() - 0.5) * r * 1.4, base - h - (rnd() * r * 0.8), r * (0.5 + rnd() * 0.4), r * (0.4 + rnd() * 0.3), i % 2 ? leaf : leaf2);
}
function pine(x, base, h, col) {
  R(x - 1, base - h * 0.25, 3, h * 0.25, col);
  for (let y = 0; y < h * 0.85; y++) { const hw = Math.round((y / (h * 0.85)) * h * 0.22 + (y % 6 < 2 ? 1 : 0)); R(x - hw, base - h + y, hw * 2 + 1, 1, col); }
}
function column(x, base, h, w, col, dk, lt, broken, rnd) {
  R(x - w / 2, base - h, w, h, col); R(x - w / 2, base - h, 2, h, dk); R(x + w / 2 - 2, base - h, 1, h, lt);
  for (let k = 3; k < w - 3; k += 3) R(x - w / 2 + k, base - h, 1, h, dk);
  R(x - w / 2 - 2, base - 4, w + 4, 4, dk);
  if (!broken) { R(x - w / 2 - 3, base - h - 4, w + 6, 4, lt); R(x - w / 2 - 2, base - h - 1, w + 4, 1, dk); }
  else { for (let k = 0; k < w; k++) R(x - w / 2 + k, base - h - Math.round(rnd() * 5), 1, 5, col); }
}
function cloud(x, y, s, c1, c2) {
  E(x, y, 14 * s, 5 * s, c1); E(x - 9 * s, y + 1, 8 * s, 4 * s, c1); E(x + 10 * s, y + 1, 9 * s, 4 * s, c1);
  E(x - 2 * s, y - 4 * s, 8 * s, 4 * s, c1); if (c2) E(x, y + 3 * s, 16 * s, 2 * s, c2);
}
const layerW = (lw, f) => Math.ceil(W + (lw - W) * f) + 2;

/* ---------------------------------------------------------------------
   2. TEMAS (um por capítulo). Cada camada: { f: paralaxe, build(g,w,rnd) }
      ou { dyn(g,t,camx) } para elementos animados entre camadas.
   --------------------------------------------------------------------- */
const THEMES = {};

THEMES.vale = {
  sky: ['#7e848c', '#a8acb0', '#c8c8c2'],
  layers: [
    { f: 0.04, build(g, w, rnd) { G = g; for (let i = 0; i < w / 60; i++) cloud(rnd() * w, 16 + rnd() * 40, 1 + rnd(), '#b4b8bc', '#9a9ea4'); } },
    { f: 0.14, build(g, w, rnd) {
      hills(g, w, 120, 34, '#8a9088', mkNoise(rnd), '#9aa098');
      G = g; for (let x = 60; x < w; x += 260 + rnd() * 200) { // moinho distante
        const b = 112; R(x - 2, b - 26, 4, 26, '#6e746c');
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.3; L(x, b - 26, x + Math.cos(a) * 12, b - 26 + Math.sin(a) * 12, '#6e746c', 1); }
      }
    } },
    { f: 0.32, build(g, w, rnd) {
      hills(g, w, 134, 24, '#70766c', mkNoise(rnd), '#7e8478');
      G = g; for (let x = 20; x < w; x += 40 + rnd() * 80) deadTree(x, 134 - rnd() * 6, 18 + rnd() * 16, '#5e6258', rnd, 2);
    } },
    { f: 0.62, build(g, w, rnd) {
      G = g; const nz = mkNoise(rnd);
      for (let x = 0; x < w; x++) { const h = Math.round(146 - (nz(x) + 1) * 4); R(x, h, 1, H - h, '#5c6056'); }
      for (let x = 40; x < w; x += 110 + rnd() * 140) deadTree(x, 146, 36 + rnd() * 24, '#45483f', rnd, 3);
      for (let x = 10; x < w; x += 30 + rnd() * 50) { E(x, 145, 4 + rnd() * 5, 2 + rnd() * 2, '#6a6e64'); }
      for (let x = 90; x < w; x += 300 + rnd() * 200) { for (let k = 0; k < 6; k++) { R(x + k * 10, 132, 2, 14, '#4a4c44'); } R(x, 136, 52, 1, '#4a4c44'); R(x, 141, 52, 1, '#4a4c44'); }
    } },
    { dyn(g, t, cx) {   // névoa
      G = g;
      for (let i = 0; i < 3; i++) {
        g.globalAlpha = 0.12 + i * 0.04;
        const y = 118 + i * 12, off = (t * (4 + i * 3) - cx * (0.4 + i * 0.2)) % 160;
        for (let x = -160; x < W + 160; x += 160) E(x + off, y, 70, 5 + i, '#e8e8e8');
      }
      g.globalAlpha = 1;
    } },
    { f: 1, build(g, w, rnd) {
      G = g;
      R(0, GY - 3, w, H, '#6a645a'); R(0, GY - 3, w, 2, '#7e786c');
      for (let x = 0; x < w; x += 2) { if (rnd() < 0.5) R(x, GY - 4 - Math.round(rnd() * 3), 1, 3, '#5a6650'); }
      R(0, GY + 6, w, H, '#5a5448');
      for (let i = 0; i < w / 6; i++) { const x = rnd() * w, y = GY + 2 + rnd() * 26; R(x, y, 2 + rnd() * 3, 1, rnd() < 0.5 ? '#7a7468' : '#4e483e'); }
      for (let i = 0; i < w / 40; i++) { const x = rnd() * w, y = GY + 8 + rnd() * 18; E(x, y, 3, 2, '#827c70'); R(x - 2, y + 1, 5, 1, '#4e483e'); }
    } },
  ],
  front: { f: 1.25, build(g, w, rnd) {
    G = g; for (let x = 0; x < w; x += 3) { const h = 4 + rnd() * 10; if (rnd() < 0.55) L(x, H, x + rnd() * 4 - 2, H - h, '#262824', 1); }
    for (let x = 100; x < w; x += 240 + rnd() * 260) { E(x, H + 2, 18, 10, '#1e201c'); }
  } },
  amb(t) { if (Math.random() < 0.25) spawn(1, cam.x + rand(0, W + 40), rand(20, 140), { vx: -0.25, vy: 0.08, jit: 0.1, life: 260, s: 1, c: '#e0e0e0', sway: 0.3 }); },
};

THEMES.floresta = {
  sky: ['#1c2824', '#2e3e36', '#46584c'],
  layers: [
    { f: 0.1, build(g, w, rnd) {
      G = g; for (let x = 0; x < w; x += 8 + rnd() * 10) { R(x, 0, 3 + rnd() * 3, H, '#3e5248'); }
      for (let x = 0; x < w; x += 12) E(x + rnd() * 6, 6 + rnd() * 14, 18, 12, '#2c3c34');
    } },
    { f: 0.28, build(g, w, rnd) {
      G = g; for (let x = 0; x < w; x += 22 + rnd() * 26) { const tw = 5 + rnd() * 4; R(x, 0, tw, 140, '#2e4038'); R(x, 0, 1, 140, '#3a5046'); }
      for (let x = 0; x < w; x += 16) E(x + rnd() * 8, rnd() * 10, 22, 14, '#22322a');
      hills(g, w, 140, 10, '#26342c', mkNoise(rnd));
    } },
    { dyn(g, t, cx) {   // feixes de luz entre as copas
      g.globalAlpha = 0.07 + 0.02 * Math.sin(t * 0.7);
      for (let k = 0; k < 5; k++) {
        const x = ((k * 97 - cx * 0.3) % 420 + 420) % 420 - 50;
        G = g; POLY([[x, 0], [x + 18, 0], [x + 70, 150], [x + 40, 150]], '#e8ffd8');
      }
      g.globalAlpha = 1;
    } },
    { f: 0.6, build(g, w, rnd) {
      G = g;
      for (let x = 20; x < w; x += 60 + rnd() * 70) {
        const tw = 10 + rnd() * 8;
        R(x, 0, tw, 148, '#1f2b24'); R(x, 0, 2, 148, '#2c3c32'); R(x + tw - 2, 0, 2, 148, '#18221c');
        L(x, 146, x - 8, 150, '#1f2b24', 3); L(x + tw, 146, x + tw + 8, 150, '#1f2b24', 3);
        for (let v = 0; v < 3; v++) { const vx = x + rnd() * tw; for (let y = 0; y < 30 + rnd() * 40; y++) R(vx + Math.sin(y * 0.3) * 1, y, 1, 1, '#3a5a36'); }
      }
      for (let x = 0; x < w; x += 20) E(x + rnd() * 10, rnd() * 8, 26, 12, '#18241e');
      for (let x = 30; x < w; x += 50 + rnd() * 60) { R(x, 141, 2, 5, '#c8c0b0'); E(x + 1, 140, 4, 2, '#5ab8c8'); }  // cogumelos
    } },
    { f: 1, build(g, w, rnd) {
      G = g;
      R(0, GY - 3, w, H, '#2e3428'); R(0, GY - 3, w, 2, '#3e5a34');
      for (let x = 0; x < w; x += 2) if (rnd() < 0.6) R(x, GY - 4 - Math.round(rnd() * 4), 1, 4, '#3a5a32');
      for (let i = 0; i < w / 18; i++) { const x = rnd() * w; for (let k = 0; k < 5; k++) L(x, GY, x - 8 + k * 4, GY - 6 - rnd() * 4, '#2e4a2a', 1); }
      for (let i = 0; i < w / 5; i++) R(rnd() * w, GY + 3 + rnd() * 26, 2, 1, rnd() < 0.5 ? '#3a4030' : '#262c22');
    } },
  ],
  front: { f: 1.3, build(g, w, rnd) {
    G = g; for (let x = 0; x < w; x += 40 + rnd() * 50) { for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.35; L(x, H + 4, x + Math.cos(a) * 26, H + 4 + Math.sin(a) * 22, '#0f1612', 2); } }
  } },
  lightsAt: [],
  amb(t) {
    if (Math.random() < 0.18) spawn(1, cam.x + rand(0, W), rand(60, 148), { vx: 0, vy: -0.05, jit: 0.25, life: 220, s: 1, c: '#d8ff7a', col: true, glow: 4, sway: 0.6 });
  },
};

THEMES.ruinas = {
  sky: ['#38303e', '#7a5a5c', '#cc9c76'],
  layers: [
    { f: 0.02, build(g, w) { G = g; E(220, 104, 26, 26, '#e8b070'); E(220, 104, 20, 20, '#f4c88a'); } },
    { f: 0.1, build(g, w, rnd) {
      G = g; let x = 0;
      while (x < w) {
        const bw = 10 + rnd() * 24, bh = 20 + rnd() * 50;
        R(x, 124 - bh, bw, bh + 60, '#4a3a46');
        if (rnd() < 0.3) E(x + bw / 2, 124 - bh, bw / 2, bw / 2.5, '#4a3a46');
        if (rnd() < 0.3) R(x + bw / 2 - 1, 124 - bh - 14, 2, 14, '#4a3a46');
        for (let k = 0; k < 4; k++) if (rnd() < 0.4) R(x + 2 + rnd() * (bw - 4), 124 - bh + 6 + rnd() * bh, 2, 2, '#c89060');
        x += bw + rnd() * 6;
      }
    } },
    { f: 0.3, build(g, w, rnd) {
      G = g; let x = 0;
      while (x < w) {
        const bw = 30 + rnd() * 50, bh = 18 + rnd() * 30;
        R(x, 138 - bh, bw, bh + 20, '#5a4848');
        for (let k = 0; k < bw; k += 3) R(x + k, 138 - bh - Math.round(rnd() * 6), 3, 6, '#5a4848');
        for (let k = 6; k < bw - 8; k += 12) { R(x + k, 138 - bh + 8, 5, 8, '#2e2428'); E(x + k + 2, 138 - bh + 8, 2, 2, '#2e2428'); }
        x += bw + 20 + rnd() * 60;
      }
    } },
    { f: 0.6, build(g, w, rnd) {
      G = g;
      R(0, 144, w, H, '#5e5250');
      for (let x = 30; x < w; x += 70 + rnd() * 90) {
        const r = rnd();
        if (r < 0.5) column(x, 146, 40 + rnd() * 40, 10, '#8a7c70', '#62564e', '#a8988a', rnd() < 0.5, rnd);
        else if (r < 0.75) { // arco
          column(x, 146, 50, 8, '#7a6c62', '#584c46', '#988a7e', false, rnd); column(x + 40, 146, 50, 8, '#7a6c62', '#584c46', '#988a7e', false, rnd);
          for (let a = 0; a <= Math.PI; a += 0.05) R(x + 20 - Math.cos(a) * 22, 96 - Math.sin(a) * 14, 4, 4, '#7a6c62');
        } else { // estátua quebrada
          R(x - 6, 126, 12, 20, '#6a5e56'); E(x, 120, 5, 6, '#7a6e66'); R(x - 10, 124, 4, 8, '#6a5e56');
        }
      }
    } },
    { f: 1, build(g, w, rnd) {
      G = g;
      R(0, GY - 3, w, H, '#6a5e54'); R(0, GY - 3, w, 2, '#8a7e70');
      for (let y = GY; y < H; y += 7) { R(0, y, w, 1, '#544a42'); for (let x = (y * 3) % 16; x < w; x += 16) R(x, y, 1, 7, '#544a42'); }
      for (let i = 0; i < w / 30; i++) { const x = rnd() * w; R(x, GY - 3, 4 + rnd() * 6, 2, '#4a6a3a'); }
      for (let i = 0; i < w / 50; i++) { const x = rnd() * w; R(x, GY + 4 + rnd() * 20, 6, 4, '#7a6e62'); R(x, GY + 4, 6, 1, '#9a8e80'); }
    } },
  ],
  front: { f: 1.3, build(g, w, rnd) {
    G = g; for (let x = 50; x < w; x += 160 + rnd() * 200) { R(x, H - 14, 26, 14, '#241c1a'); R(x + 4, H - 20, 10, 6, '#241c1a'); R(x + 30, H - 8, 12, 8, '#241c1a'); }
  } },
  amb(t) { if (Math.random() < 0.3) spawn(1, cam.x + rand(0, W), rand(140, 180), { vx: rand(-0.1, 0.2), vy: -0.35, jit: 0.15, life: 160, s: 1, c: pick(['#ff9a4a', '#ffcc66']), col: true, glow: 2, sway: 0.4 }); },
};

THEMES.lago = {
  sky: ['#0c1224', '#1c2848', '#3a4a74'],
  water: 112,
  layers: [
    { f: 0, build(g, w, rnd) { G = g; for (let i = 0; i < 90; i++) R(rnd() * W, rnd() * 100, 1, 1, rnd() < 0.2 ? '#ffffff' : '#9aa8d0'); } },
    { f: 0.03, build(g, w) { G = g; g.globalAlpha = 0.25; E(90, 38, 22, 22, '#dfe8ff'); g.globalAlpha = 1; E(90, 38, 15, 15, '#eef2ff'); E(85, 35, 3, 3, '#c8d0e8'); E(94, 42, 2, 2, '#c8d0e8'); } },
    { f: 0.1, build(g, w, rnd) { hills(g, w, 112, 34, '#1a2238', mkNoise(rnd), '#28324e'); } },
    { dyn(g, t, cx) {   // reflexo na água
      const wy = 112;
      reflectTmp.getContext('2d').clearRect(0, 0, W, H);
      reflectTmp.getContext('2d').drawImage(wbuf, 0, 0);
      for (let y = wy; y < H; y++) {
        const sy = wy - (y - wy) * 1.1 - 1;
        if (sy < 0) break;
        const off = Math.sin(t * 2 + y * 0.6) * (1 + (y - wy) * 0.05);
        g.drawImage(reflectTmp, 0, Math.floor(sy), W, 1, Math.round(off), y, W, 1);
      }
      g.fillStyle = 'rgba(14,30,64,0.45)'; g.fillRect(0, wy, W, H - wy);
      G = g; g.globalAlpha = 0.35;
      for (let i = 0; i < 26; i++) { const x = (i * 53 + t * 6 - cx * 0.6) % (W + 40); R(((x % (W + 40)) + W + 40) % (W + 40) - 20, wy + 3 + (i * 7) % 36, 6 + (i % 4) * 3, 1, '#9ab8f0'); }
      g.globalAlpha = 1;
    } },
    { f: 0.3, build(g, w, rnd) {
      G = g;
      for (let x = 40; x < w; x += 180 + rnd() * 160) {
        E(x, 112, 30, 4, '#121a2c');
        for (let s = 0; s < 9; s++) { const sx = x - 14 + s * 3.5; for (let y = 0; y < 20; y++) R(sx + Math.sin(y * 0.3) * 2, 86 + y, 1, 1, '#18223a'); }
        E(x, 84, 16, 8, '#18223a');
      }
    } },
    { f: 0.6, build(g, w, rnd) {
      G = g; for (let i = 0; i < w / 30; i++) { const x = rnd() * w, y = 122 + rnd() * 20; E(x, y, 5, 1.5, '#2a4a3a'); if (rnd() < 0.3) { R(x - 1, y - 3, 3, 2, '#e88ab0'); R(x, y - 4, 1, 1, '#ffd0e0'); } }
    } },
    { f: 1, build(g, w, rnd) {
      G = g;
      for (let x = 0; x < w; x += 6) { R(x, GY - 2, 5, 6, rnd() < 0.5 ? '#5a4a3a' : '#4e4032'); R(x, GY - 2, 5, 1, '#7a6650'); }
      R(0, GY + 4, w, 2, '#2a2018');
      for (let x = 10; x < w; x += 34) { R(x, GY + 4, 3, 26, '#3a2e24'); }
      for (let x = 80; x < w; x += 200) { R(x, GY - 26, 2, 24, '#3a2e24'); R(x - 3, GY - 32, 8, 6, '#2a2018'); }
    } },
  ],
  front: { f: 1.3, build(g, w, rnd) {
    G = g; for (let x = 0; x < w; x += 4 + rnd() * 10) { const h = 10 + rnd() * 20; L(x, H, x + rnd() * 3, H - h, '#0a0e18', 1); if (rnd() < 0.2) R(x, H - h - 4, 2, 5, '#1a1410'); }
  } },
  lamps: 200,
  amb(t) { if (Math.random() < 0.15) spawn(1, cam.x + rand(0, W), rand(90, 150), { vx: rand(-0.1, 0.1), vy: -0.1, jit: 0.1, life: 240, s: 1, c: '#bfe0ff', col: true, glow: 3, sway: 0.4 }); },
};
const reflectTmp = document.createElement('canvas'); reflectTmp.width = W; reflectTmp.height = H;

THEMES.escadaria = {
  sky: ['#6aa4e4', '#bcd6f0', '#fff0d2'],
  layers: [
    { f: 0.02, build(g) { G = g; g.globalAlpha = 0.3; E(250, 30, 34, 34, '#fff6d0'); g.globalAlpha = 1; E(250, 30, 16, 16, '#fffbe8'); } },
    { f: 0.06, build(g, w, rnd) {
      G = g;
      for (let i = 0; i < w / 50; i++) { const x = rnd() * w, y = 50 + rnd() * 30; R(x - 10, y, 20, 6, '#c8ccd8'); POLY([[x - 10, y + 6], [x + 10, y + 6], [x, y + 18]], '#a8acb8'); R(x - 2, y - 6, 4, 6, '#e8e8f0'); }
      for (let x = 0; x < w; x += 18) cloud(x + rnd() * 10, 124 + rnd() * 8, 1.3 + rnd(), '#ffffff', '#e4eaf4');
    } },
    { f: 0.2, build(g, w, rnd) {
      G = g;
      for (let x = 60; x < w; x += 200 + rnd() * 150) {
        const y = 70 + rnd() * 30;
        E(x, y, 26, 6, '#c8c0b0'); POLY([[x - 24, y], [x + 24, y], [x + 6, y + 30], [x - 4, y + 28]], '#a89a88');
        for (let k = -2; k <= 2; k++) column(x + k * 8, y - 2, 18, 4, '#f0ece4', '#c8c0b0', '#ffffff', false, rnd);
        R(x - 20, y - 24, 40, 3, '#f0e8d8');
        g.globalAlpha = 0.6; R(x + 18, y + 4, 2, 50, '#e8f4ff'); g.globalAlpha = 1;
      }
      for (let x = 0; x < w; x += 22) cloud(x + rnd() * 10, 140 + rnd() * 6, 1.6, '#ffffff', '#e8eef8');
    } },
    { dyn(g, t, cx) {   // raios dourados
      g.globalAlpha = 0.1 + 0.03 * Math.sin(t);
      G = g;
      for (let k = 0; k < 4; k++) { const x = 230 + k * 22 - cx * 0.02; POLY([[x, -10], [x + 10, -10], [x - 90 + k * 10, 160], [x - 130 + k * 10, 160]], '#fff4c0'); }
      g.globalAlpha = 1;
    } },
    { f: 0.55, build(g, w, rnd) {
      G = g;
      for (let x = 30; x < w; x += 90 + rnd() * 70) {
        const h = 60 + rnd() * 40;
        column(x, 146, h, 12, '#ece6da', '#c4bcae', '#ffffff', rnd() < 0.2, rnd);
        R(x - 8, 146 - h - 6, 16, 2, '#d9b860');
        if (rnd() < 0.35) { // estátua angelical
          const sx = x + 40; R(sx - 4, 118, 8, 28, '#e0dace'); E(sx, 113, 4, 5, '#e8e2d6');
          for (let k = 0; k < 5; k++) L(sx - 3, 120, sx - 14 - k * 2, 104 + k * 4, '#d8d2c4', 2), L(sx + 3, 120, sx + 14 + k * 2, 104 + k * 4, '#d8d2c4', 2);
        }
      }
    } },
    { f: 1, build(g, w, rnd) {
      G = g;
      R(0, GY - 3, w, H, '#e4ded2'); R(0, GY - 3, w, 2, '#fffaf0'); R(0, GY - 1, w, 1, '#d9b860');
      for (let y = GY + 4; y < H; y += 8) { R(0, y, w, 1, '#c8c0b2'); R(0, y + 1, w, 1, '#f4efe6'); }
      for (let x = 0; x < w; x += 24) R(x, GY - 1, 1, H, '#d4ccbe');
    } },
  ],
  front: { f: 1.35, build(g, w, rnd) { G = g; for (let x = 0; x < w; x += 30) cloud(x + rnd() * 20, H + 2, 1.6 + rnd(), '#ffffff', null); } },
  amb(t) {
    if (Math.random() < 0.08) spawn(1, cam.x + rand(0, W + 60), -4, { vx: -0.2, vy: 0.25, jit: 0.05, life: 600, s: 2, c: '#ffffff', sway: 0.8 });
    if (Math.random() < 0.15) spawn(1, cam.x + rand(0, W), rand(40, 150), { vx: 0, vy: -0.12, jit: 0.1, life: 200, s: 1, c: '#ffe08a', col: true, glow: 3 });
  },
};

// Campo de rosas: flores animadas pelo vento em várias profundidades
const FLOWER_COLS = ['#e8203a', '#ff4a6a', '#ff8ab0', '#ffffff', '#ffd84a', '#ff9a3c', '#c58bff', '#ff5a8a', '#d0103a', '#fff0a0'];
let flowerSets = null;
function windAt(t, x) { return Math.sin(t * 1.1 + x * 0.018) * 0.6 + Math.sin(t * 0.37 + x * 0.004) * 0.9; }
function buildFlowers(lw) {
  const rnd = seeded(4242), mk = (n, f, y0, y1, s0, s1) => {
    const w = layerW(lw, f), a = [];
    for (let i = 0; i < n * w / 320; i++) a.push({ x: rnd() * w, y: y0 + rnd() * (y1 - y0), h: s0 + rnd() * (s1 - s0), c: FLOWER_COLS[Math.floor(rnd() * FLOWER_COLS.length)], rose: rnd() < 0.45, ph: rnd() * 6 });
    a.sort((p, q) => p.y - q.y);
    return { f, a };
  };
  flowerSets = { mid: mk(160, 0.8, 136, 150, 3, 6), near: mk(130, 1, 152, 176, 6, 12), front: mk(26, 1.3, 172, 186, 14, 24) };
}
function drawFlowerSet(g, set, t, cx, big) {
  G = g;
  const off = cx * set.f;
  for (const fl of set.a) {
    const x = fl.x - off; if (x < -20 || x > W + 20) continue;
    const sw = (windAt(t, fl.x) + Math.sin(t * 2.3 + fl.ph) * 0.25) * fl.h * 0.22;
    const tx = x + sw, ty = fl.y - fl.h;
    L(x, fl.y, tx, ty, big ? '#2e7a34' : '#3a8a3e', big ? 2 : 1);
    if (big) { L(x + 1, fl.y - fl.h * 0.4, x + 6 + sw * 0.5, fl.y - fl.h * 0.6, '#3a8a3e', 2); }
    const s = big ? 4 : fl.h > 8 ? 2 : 1;
    if (fl.rose) {
      E(tx, ty, s + 1, s, fl.c); R(tx - (s >> 1), ty - (s >> 1), Math.max(1, s), Math.max(1, s), '#7a0a20');
      if (s > 1) { R(tx - s, ty, 1, 1, '#ffffff'); R(tx + 1, ty - s, 1, 1, '#ffffff'); }
    } else {
      R(tx - s, ty, s * 2 + 1, 1, fl.c); R(tx, ty - s, 1, s * 2 + 1, fl.c); R(tx, ty, 1, 1, '#ffe86a');
    }
  }
}
THEMES.rosas = {
  sky: ['#4a8ce0', '#8ec2f2', '#f4e4d6', '#ffd2bc'],
  layers: [
    { f: 0.02, build(g) { G = g; g.globalAlpha = 0.25; E(70, 34, 40, 40, '#fff8e0'); g.globalAlpha = 0.5; E(70, 34, 20, 20, '#fffbe8'); g.globalAlpha = 1; E(70, 34, 11, 11, '#ffffff'); } },
    { dyn(g, t, cx) { G = g; for (let i = 0; i < 7; i++) { const x = ((i * 120 + t * 3 - cx * 0.04) % 900 + 900) % 900 - 120; cloud(x, 22 + (i * 17) % 50, 1.6 + (i % 3) * 0.5, '#ffffff', '#e8eef8'); } } },
    { f: 0.08, build(g, w, rnd) {
      hills(g, w, 118, 30, '#8ab8a0', mkNoise(rnd), '#a0c8b0');
      G = g; for (let i = 0; i < w * 2; i++) { const x = rnd() * w, y = 100 + rnd() * 40; if (g.getImageData(Math.floor(x), Math.floor(y), 1, 1).data[3]) R(x, y, 1, 1, pick(['#f8b0c8', '#fff0f0', '#f0d890', '#d8b0f0'])); }
    } },
    { f: 0.22, build(g, w, rnd) {
      hills(g, w, 130, 22, '#5aa858', mkNoise(rnd), '#72bc6a');
      G = g; for (let i = 0; i < w * 3; i++) { const x = rnd() * w, y = 112 + rnd() * 40; if (g.getImageData(Math.floor(x), Math.floor(y), 1, 1).data[3]) R(x, y, 1, 1, pick(FLOWER_COLS)); }
      for (let x = 200; x < w; x += 500 + rnd() * 300) roundTree(x, 126, 26, '#6a4a32', '#4aa04a', '#62b45a', rnd);
    } },
    { f: 0.5, build(g, w, rnd) {
      G = g; const nz = mkNoise(rnd);
      for (let x = 0; x < w; x++) { const h = Math.round(140 - (nz(x) + 1) * 3); R(x, h, 1, H - h, '#4a9a4a'); }
      for (let i = 0; i < w * 2.5; i++) { const x = rnd() * w, y = 136 + rnd() * 14; R(x, y, 1 + (rnd() < 0.3), 1, pick(FLOWER_COLS)); }
    } },
    { dyn(g, t, cx) { if (!flowerSets) return; drawFlowerSet(g, flowerSets.mid, t, cx, false); } },
    { f: 1, build(g, w, rnd) {
      G = g;
      R(0, GY - 4, w, H, '#3e8e42'); R(0, GY - 4, w, 2, '#5aac52');
      for (let i = 0; i < w * 1.5; i++) R(rnd() * w, GY - 2 + rnd() * 30, 1, 2, rnd() < 0.5 ? '#2e7a34' : '#58a850');
    } },
    { dyn(g, t, cx) { if (!flowerSets) return; drawFlowerSet(g, flowerSets.near, t, cx, false); } },
  ],
  frontDyn(g, t, cx) { if (flowerSets) drawFlowerSet(g, flowerSets.front, t, cx, true); },
  amb(t) {
    if (Math.random() < 0.5) spawn(1, cam.x + W + rand(0, 30), rand(10, 170), { vx: -rand(0.5, 1.1), vy: rand(-0.05, 0.2), jit: 0.1, life: 420, s: pick([1, 2]), colors: [pick(FLOWER_COLS)], col: true, sway: 0.9 });
  },
};

/* ---------------------------------------------------------------------
   3. CONSTRUÇÃO DA ARTE DE UMA FASE (pré-renderizada)
   --------------------------------------------------------------------- */
function buildLevelArt(lv) {
  const th = THEMES[lv.theme];
  const rnd = seeded(lv.seed || 1);
  const [sky, sg] = mkCanvas(W, H);
  grad(sg, 0, H, th.sky, 30);
  const layers = th.layers.map((L0) => {
    if (L0.dyn) return { dyn: L0.dyn };
    const w = layerW(lv.w, L0.f);
    const [c, g] = mkCanvas(w, H);
    L0.build(g, w, rnd);
    return { c, f: L0.f };
  });
  let front = null;
  if (th.front) { const w = layerW(lv.w, th.front.f); const [c, g] = mkCanvas(w, H); th.front.build(g, w, rnd); front = { c, f: th.front.f }; }
  if (lv.theme === 'rosas') buildFlowers(lv.w);
  G = ctx;
  return { sky, layers, front, th };
}

/* ---------------------------------------------------------------------
   4. ESTADO DA CENA E ENTIDADES
   --------------------------------------------------------------------- */
const S = {
  mode: 'title',     // 'title' | 'explore' | 'battle' | 'cutscene'
  lv: null, art: null,
  ents: [],          // objetos, inimigos de campo, NPCs, inimigos de batalha
  busy: false,       // um roteiro está rodando (sem controle do jogador)
  hideProps: false,
  hint: null,
};

function ent(kind, x, y = GY, o = {}) {
  return Object.assign({ kind, x, y, dx: 0, dy: 0, flip: false, vis: true, alpha: 1, flash: 0, dissolve: 0, z: 0, shadow: 0 }, o);
}

const P = ent('caioka', 60, GY, { z: 5, shadow: 10, pose: 'idle', ang: 0.35, sword: 0, armor: false, vy: 0, air: 0, face: 1, wp: 0, buff: 0, eye: 0 });
const D = ent('dogear', 40, GY - 40, { z: 6, colorful: true, vis: false, follow: true, expr: 'happy', ph: 0 });

/* ---------------------------------------------------------------------
   5. CARREGAR UMA FASE
   --------------------------------------------------------------------- */
const PROP_KIND = { mage: 'mage', lantern: 'lantern', rose: 'rose', door: 'door', back: 'door', sign: 'sign', heart: 'heart', orb: 'orb', spring: 'spring', sprout: 'sprout', house: 'house', log: 'log', et: 'et', web: 'web' };

function loadLevel(id, x) {
  const lv = LEVELS[id];
  S.lv = lv; S.levelId = id;
  S.art = buildLevelArt(lv);
  S.ents = [];
  lv.events.forEach((ev, i) => {
    ev.key = id + ':' + i;
    ev.done = !!state.flags[ev.key];
    if (ev.type === 'enc' && !ev.done) {
      ev.ents = ev.foes.slice(0, 3).map((k0, j) => {
        const k = k0.split('@')[0], def = ENEMY[k];
        return ent(k, ev.x + j * 18, GY, { flip: true, z: 3 - j, shadow: def.shadow || 10, field: ev, fly: def.fly, bob: Math.random() * 6, scale: def.fieldScale || 1, rim: def.rim });
      });
      S.ents.push(...ev.ents);
    }
    const pk = PROP_KIND[ev.type];
    if (pk && !(ev.done && ev.consume)) {
      ev.ent = ent(pk, ev.x, GY, { z: 1, lit: ev.type === 'lantern' && ev.done, ev });
      if (ev.type === 'et') { ev.ent.z = 4; ev.ent.shadow = 6; }
      if (ev.type === 'mage') { ev.ent.z = 4; ev.ent.shadow = 10; ev.ent.flip = true; }
      S.ents.push(ev.ent);
    }
    if (ev.type === 'boss' && !ev.done && ev.show) {
      const def = ENEMY[ev.show];
      ev.ents = [ent(ev.show, ev.x + 60, GY, { flip: true, z: 3, shadow: def.shadow || 12, scale: def.scale || 1, rim: def.rim, field: ev })];
      S.ents.push(...ev.ents);
    }
  });
  fx.sat = lv.sat; fx.satOver = -1; fx.vibrance = 0; fx.particles = []; fx.fxs.forEach((f) => f.res()); fx.fxs = [];
  fx.vignette = lv.vignette ?? 0.5; fx.dark = lv.dark || 0;
  applyChapterUI(lv);
  P.x = x ?? lv.start ?? 40; P.y = GY; P.vy = 0; P.air = 0; P.dx = P.dy = 0; P.face = 1; P.flip = false; P.pose = 'idle';
  P.vis = true; P.alpha = 1; P.dissolve = 0; syncGear();
  D.x = P.x - 16; D.y = GY - 40; D.follow = true; D.vis = state.dogear;
  cam.x = clamp(P.x - W * 0.4, 0, lv.w - W); cam.zoom = 1;
  updateXHud();
  if (S.mode !== 'title') musicForLevel();
}

function applyChapterUI(lv) {
  const c = CHAPTERS[lv.ch];
  game.style.setProperty('--uisat', String(clamp(0.15 + lv.sat * 0.85, 0, 1)));
  game.style.setProperty('--acc', c.acc);
  game.style.setProperty('--acc2', c.acc2);
  $('#xh-chap').textContent = c.label;
  $('#xh-title').textContent = lv.name;
}

function syncGear() { P.sword = state.sword; P.armor = state.armor; D.vis = state.dogear && !P.fused; }

/* ---------------------------------------------------------------------
   6. EXPLORAÇÃO
   --------------------------------------------------------------------- */
const ui = {
  xhud: $('#xhud'), bhud: $('#bhud'), dlg: $('#dialogue'), toast: $('#toast'), banner: $('#banner'),
  title: $('#title'), defeat: $('#defeat'), theend: $('#theend'), fade: $('#fade'), floaters: $('#floaters'),
  prompt: $('#prompt'), letterbox: $('#letterbox'), cmd: $('#cmd'), tip: $('#tip'),
};
const show = (e) => e.classList.remove('hidden');
const hide = (e) => e.classList.add('hidden');

function toScreen(x, y) {
  const sx = (x - cam.x - cam.zx) * cam.zoom + cam.zx, sy = (y - cam.zy) * cam.zoom + cam.zy + cam.oy;
  return [sx / W * 100, sy / H * 100];
}

let fieldSwing = 0, stepT = 0, helpTimer = 0;
function updateExplore(dt) {
  const lv = S.lv; if (!lv) return;
  const t = now() / 1000;
  // Dogear acompanha Caioka
  if (D.follow) {
    const tx = P.x - P.face * 15, ty = P.y - 38 + Math.sin(t * 3) * 3 + P.dy;
    D.x = lerp(D.x, tx, 1 - Math.pow(0.02, dt)); D.y = lerp(D.y, ty, 1 - Math.pow(0.03, dt));
    D.flip = P.face < 0;
  }
  // inimigos de campo balançam
  S.ents.forEach((e) => {
    if (e.field && S.mode === 'explore') {
      e.dx = Math.sin(t * 0.8 + e.bob) * 6;
      if (e.fly) e.dy = -6 + Math.sin(t * 2 + e.bob) * 2;
    }
  });
  if (S.mode !== 'explore' || S.busy) { hide(ui.prompt); return; }

  // movimento
  let dir = 0;
  if (kDown('KeyA', 'ArrowLeft')) dir -= 1;
  if (kDown('KeyD', 'ArrowRight')) dir += 1;
  if (!dir && ptr.down && ptr.onGame !== false) {
    const wx = cam.x + ptr.x;
    if (Math.abs(wx - P.x) > 6) dir = Math.sign(wx - P.x);
  }
  let running = kDown('ShiftLeft', 'ShiftRight') || (ptr.down && Math.abs(cam.x + ptr.x - P.x) > 120);
  if (AUTO) { dir = 1; running = true; }
  const sp = (running ? 105 : 66) * dt * (AUTO ? 4 : 1);
  if (dir) { P.face = dir; P.flip = dir < 0; }
  P.x = clamp(P.x + dir * sp, 12, lv.w - 12);
  if (kHit('Space', 'KeyW') && !P.air && !kHit('KeyW')) { P.vy = -150; P.air = 1; SFX.play('jump'); }
  if (P.air) { P.vy += 520 * dt; P.dy += P.vy * dt; if (P.dy >= 0) { P.dy = 0; P.vy = 0; P.air = 0; } }
  if (dir) { P.wp += dt * (running ? 15 : 10); stepT += dt; if (stepT > (running ? 0.22 : 0.32)) { stepT = 0; if (!P.air) SFX.play('step'); } }
  P.pose = P.air ? 'jump' : dir ? (running ? 'run' : 'walk') : 'idle';
  if (fieldSwing > 0) { fieldSwing -= dt; P.pose = 'atk'; P.ang = lerp(2.0, -0.6, fieldSwing / 0.25); }
  else P.ang = 0.35;
  if (helpTimer < 12) { helpTimer += dt; if (helpTimer >= 12) $('#xh-help').style.opacity = '0.25'; }

  // câmera
  const target = clamp(P.x - W * 0.42 + P.face * 20, 0, lv.w - W);
  cam.x = lerp(cam.x, target, 1 - Math.pow(0.04, dt));

  // eventos
  let near = null;
  for (const ev of lv.events) {
    if (ev.done && ev.type !== 'door' && ev.type !== 'back' && ev.type !== 'lantern' && ev.type !== 'sign' && ev.type !== 'log') continue;
    const d = P.x - ev.x;
    if (ev.type === 'enc') {
      const lead = ev.ents[0];
      const fx_ = lead.x + lead.dx;
      const facing = Math.sign(fx_ - P.x) === P.face;
      if (kHit('KeyJ') && Math.abs(fx_ - P.x) < 40 && facing) { fieldSwing = 0.25; SFX.play('swing'); return runScript(() => encounter(ev, 'surprise')); }
      if (Math.abs(fx_ - P.x) < 16) return runScript(() => encounter(ev, null));
      continue;
    }
    if (ev.auto && !ev.done && d >= 0 && d < 40) { ev.done = true; if (!ev.repeat) state.flags[ev.key] = 1; return runScript(() => EVENT[ev.type](ev)); }
    if (ev.type === 'heart' || ev.type === 'orb') { if (!ev.done && Math.abs(d) < 10) return runScript(() => EVENT[ev.type](ev)); continue; }
    if (EVENT[ev.type] && !ev.auto && Math.abs(d) < (ev.r || 18)) near = ev;
  }
  if (kHit('KeyJ') && fieldSwing <= 0) { fieldSwing = 0.25; SFX.play('swing'); }
  if (near) {
    const [sx, sy] = toScreen(near.x, GY - (near.ph || 44));
    ui.prompt.style.left = sx + '%'; ui.prompt.style.top = sy + '%';
    ui.prompt.textContent = `${document.body.classList.contains('touch') ? 'FALAR ▸' : '[E]'} ${near.label || 'Interagir'}`;
    show(ui.prompt);
    const clickedIt = ptr.clicked && Math.abs(cam.x + ptr.x - near.x) < 16;
    const autoUse = AUTO && near.type !== 'door' && near.type !== 'back' && !near.done;
    if (kHit('KeyE', 'ArrowUp', 'KeyW', 'Enter') || clickedIt || autoUse) { hide(ui.prompt); return runScript(() => EVENT[near.type](near)); }
  } else hide(ui.prompt);
  updateXHud();
}

function runScript(fn) {
  S.busy = true; hide(ui.prompt);
  P.pose = 'idle'; P.dy = 0; P.air = 0; P.vy = 0;
  Promise.resolve().then(fn).catch((err) => { if (err !== ABORT) console.error(err); }).finally(() => { S.busy = false; });
}

function updateXHud() {
  if (!S.lv) return;
  const st = stats();
  const q = (s) => ui.xhud.querySelector(s);
  q('.bar.hp i').style.width = (state.hp / st.maxHp * 100) + '%';
  q('.bar.hp').dataset.v = `${state.hp}/${st.maxHp}`;
  q('.bar.en i').style.width = (state.en / 100 * 100) + '%';
  q('.bar.en').dataset.v = `EN ${state.en}`;
  q('.xh-lvl').textContent = 'Nv.' + state.lvl;
  q('.xh-xp i').style.width = (state.xp / xpNeed(state.lvl) * 100) + '%';
  $('.xh-prog i').style.width = (clamp(P.x / S.lv.w, 0, 1) * 100) + '%';
}

/* ---------------------------------------------------------------------
   7. DESENHO DO MUNDO (chamado pelo laço principal)
   --------------------------------------------------------------------- */
function drawWorldLayers(g, t) {
  const art = S.art; if (!art) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return; }
  g.drawImage(art.sky, 0, 0);
  for (const L0 of art.layers) {
    if (L0.dyn) { g.save(); L0.dyn(g, t, cam.x); g.restore(); G = g; continue; }
    g.drawImage(L0.c, -Math.round(cam.x * L0.f), 0);
  }
}
function drawFront(g, t) {
  const art = S.art; if (!art) return;
  if (art.front) g.drawImage(art.front.c, -Math.round(cam.x * art.front.f), 0);
  if (art.th.frontDyn) { g.save(); art.th.frontDyn(g, t, cam.x); g.restore(); }
}

function allEnts() {
  const list = S.ents.filter((e) => e.vis && !(S.hideProps && !e.battle && e !== P));
  list.push(P, D);
  return list.filter((e) => e.vis).sort((a, b) => (a.z || 0) - (b.z || 0));
}

function drawEntsWorld(g, t, list) {
  for (const e of list) {
    if (e.shadow) shadowAt(g, e.x + e.dx, e.y, (e.shadow - (e.fly ? 3 : 0)) * (e.scale || 1), e.fly ? 0.2 : 0.32);
  }
  for (const e of list) {
    if (e.kind === 'angel') { drawAngel(g, e, t); continue; }
    if (e.colorful) continue;
    if (e.hist && e.hist.length) {   // pós-imagens durante investidas
      e.hist.forEach((h, i) => blit(g, Object.assign({}, e, { dx: h.dx, dy: h.dy, alpha: 0.12 + i * 0.06, flash: 0.6, flashCol: e.fused ? '255,230,150' : '160,200,255' }), SPRITE(e.kind), t, { outline: false }));
    }
    blit(g, e, SPRITE(e.kind), t);
  }
}
function drawEntsAccent(g, t, list) {
  for (const e of list) {
    if (e.kind === 'angel') continue;
    if (e.colorful) blit(g, e, SPRITE(e.kind), t);
    else if (ACC[e.kind] && e.alpha > 0 && !(e.dissolve > 0.5)) blit(g, e, ACC[e.kind], t, { outline: false });
  }
}
