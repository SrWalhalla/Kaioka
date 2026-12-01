'use strict';
/* =====================================================================
   SPRITES EM PIXEL ART
   Todos são desenhados com retângulos, de frente para a DIREITA, com os
   pés na origem (0,0). Inimigos são espelhados (flip) para olhar Caioka.
   Cada função recebe (t = tempo em segundos, e = entidade).
   ===================================================================== */
const SPR = {};   // camada do mundo (dessaturada conforme o capítulo)
const ACC = {};   // detalhes que sempre aparecem em cor real (brilhos, olhos do laser)

/* ---------------------------------------------------------------------
   CAIOKA
   --------------------------------------------------------------------- */
const CPAL = {
  normal: { SK: '#f0cfae', SKS: '#d3a684', HAIR: '#1b1b26', HAIRH: '#3e3e58', TUN: '#405b8c', TUNS: '#2a3d63', TUNH: '#5c7bb0',
            PANT: '#34344a', PANTS: '#1e1e2b', BOOT: '#17171d', SCARF: '#b8323a', SCARFS: '#7a1d24', BELT: '#7a5a32', EYE: '#111118' },
  fused:  { SK: '#f7ddc2', SKS: '#e2b894', HAIR: '#fff1b8', HAIRH: '#ffffff', TUN: '#f1ecff', TUNS: '#bfb6e6', TUNH: '#ffffff',
            PANT: '#5a4a96', PANTS: '#3a2c6a', BOOT: '#2a2050', SCARF: '#ffb43a', SCARFS: '#d07414', BELT: '#e8b848', EYE: '#ffcf3a' },
  mirror: { SK: '#4a4a5c', SKS: '#36364a', HAIR: '#0a0a10', HAIRH: '#26263a', TUN: '#1c1c2a', TUNS: '#121220', TUNH: '#2e2e44',
            PANT: '#18182a', PANTS: '#08080e', BOOT: '#050508', SCARF: '#3a3a52', SCARFS: '#24243a', BELT: '#2a2a3a', EYE: '#ffffff' },
};

function swordShape(hx, hy, ang, len, level, glow, fused) {
  const sx = Math.sin(ang), cy = Math.cos(ang);
  if (glow > 0 || level === 2 || fused) {
    G.globalAlpha = glow > 0 ? 0.5 : 0.25;
    for (let k = 0; k <= len; k += 2) R(hx + sx * k - 2, hy - cy * k - 2, 5, 5, fused ? '#fff4b0' : '#ffffff');
    G.globalAlpha = 1;
  }
  const w = level >= 1 ? 3 : 2;
  for (let k = 2; k <= len; k++) {
    R(hx + sx * k - (w - 1) / 2, hy - cy * k - (w - 1) / 2, w, w, k > len - 3 ? '#ffffff' : (k % 4 === 0 ? '#eef2f8' : '#c9d2df'));
  }
  if (level >= 1) for (let k = 4; k < len - 3; k += 1) R(hx + sx * k, hy - cy * k, 1, 1, '#8a96aa');   // sulco
  L(hx - cy * 3, hy - sx * 3, hx + cy * 3, hy + sx * 3, level === 2 ? '#e0b030' : '#8a6b2f', 2); // guarda
  L(hx, hy, hx - sx * 4, hy + cy * 4, '#5a3b1f', 2);                                          // cabo
}

function earWing(bx, by, ang, len, outer, inner, fat = 4) {
  const dx = Math.cos(ang), dy = Math.sin(ang), px = -dy, py = dx;
  for (let k = 0; k <= len; k++) {
    const p = k / len, w = 1 + fat * Math.sin(Math.PI * Math.min(1, p * 1.15));
    const curl = Math.sin(p * Math.PI) * len * 0.12;
    const x = bx + dx * k + px * curl, y = by + dy * k + py * curl;
    E(x, y, w * 0.6, w * 0.5, outer);
    if (inner && p > 0.15 && p < 0.85) E(x + px * 0.6, y + py * 0.6, w * 0.3, w * 0.25, inner);
  }
}

// asa de penas: leque que se abre (open 0..1), com contorno dourado
function angelWing(bx, by, open, flap, size, t) {
  const n = 8;
  for (let i = n - 1; i >= 0; i--) {
    const k = i / (n - 1);
    const a = lerp(-1.45, -3.0, k) * open + (-Math.PI / 2) * (1 - open) + flap * 0.12 * (1 - k * 0.5);
    const len = (12 + 22 * Math.sin(Math.PI * (0.25 + k * 0.6))) * size * (0.4 + 0.6 * open);
    const tx = bx + Math.cos(a) * len, ty = by + Math.sin(a) * len;
    L(bx, by + 1, tx, ty + 1, '#c89a3a', 3);
    L(bx, by, tx, ty, i % 2 ? '#ffffff' : '#fff3d6', 3);
    R(tx - 1, ty - 1, 2, 2, '#ffe9a8');
  }
  for (let i = 0; i < 4; i++) {   // penas de cobertura
    const a = lerp(-1.6, -2.7, i / 3) * open + (-Math.PI / 2) * (1 - open);
    L(bx, by, bx + Math.cos(a) * 9 * size, by + Math.sin(a) * 9 * size, '#f0d48a', 2);
  }
}

SPR.caioka = (t, e) => {
  const C = e.fused ? CPAL.fused : (e.mirror ? CPAL.mirror : CPAL.normal);
  const pose = e.pose || 'idle';
  const wp = e.wp || 0;
  if (pose === 'lying') { G.translate(2, -6); G.rotate(-Math.PI / 2); }
  if (pose === 'sit') { G.translate(0, 6); }
  if (e.lean) G.rotate(e.lean);
  const moving = pose === 'walk' || pose === 'run';
  const run = pose === 'run';
  const breathe = Math.sin(t * 2.2);
  let bob = 0, cr = 0;
  if (pose === 'idle' || pose === 'laser' || pose === 'cast') bob = Math.round(breathe * 0.6);
  if (moving) bob = -Math.round(Math.abs(Math.sin(wp)) * (run ? 2 : 1));
  if (pose === 'charge') cr = 3;
  if (pose === 'guard') cr = 2;
  if (pose === 'kneel') cr = 7;
  if (pose === 'sit') cr = 8;
  if (pose === 'jump') bob = -1;

  // ---- asas celestiais + orelhas de Dogear (atrás de tudo) ----
  if (e.fused) {
    const open = e.wingOpen ?? 1, f = Math.sin(t * 3.2);
    angelWing(-3, -30 + cr, open, f, 1.0, t);
    angelWing(-1, -28 + cr, open * 0.8, f, 0.72, t + 1);
    earWing(-2, -33 + cr, -2.35 + f * 0.25, 13 * open + 2, '#b07a46', '#f4d29c', 3);
  }

  // ---- pernas ----
  const legs = (hx, ph, back) => {
    const col = back ? C.PANTS : C.PANT, boot = back ? '#0c0c10' : C.BOOT;
    let fx = hx, fy = 0, kx, ky;
    const hy = -14 + cr + bob;
    if (moving) {
      const a = run ? 7 : 5;
      fx = hx + Math.sin(wp + ph) * a;
      fy = -Math.max(0, Math.cos(wp + ph)) * (run ? 4 : 2);
    } else if (pose === 'jump') { fx = hx + (back ? -3 : 4); fy = back ? -4 : -6; }
    else if (pose === 'kneel') { fx = back ? hx - 6 : hx + 5; fy = 0; }
    else if (pose === 'sit') { fx = hx + 10; fy = -2; }
    else if (pose === 'charge' || pose === 'guard') { fx = hx + (back ? -4 : 4); }
    else if (pose === 'atk') { fx = hx + (back ? -4 : 5); }
    kx = (hx + fx) / 2 + (pose === 'kneel' ? (back ? -3 : 3) : 1.5) + (pose === 'sit' ? 0 : 0);
    ky = (hy + fy) / 2 + (pose === 'kneel' ? (back ? 2 : -3) : 0) - (pose === 'sit' ? 3 : 0);
    if (pose === 'kneel' && back) { kx = hx - 2; ky = -1; fx = hx - 8; fy = -1; }
    L(hx, hy, kx, ky, col, 3); L(kx, ky, fx, fy - 1, col, 3);
    R(fx - 2, fy - 2, 5, 2, boot); R(fx + 2, fy - 2, 1, 1, boot);
  };
  legs(-2, Math.PI, true);   // perna de trás (mais escura)
  legs(2, 0, false);         // perna da frente

  G.translate(0, bob + cr);

  // ---- cachecol (balança com o vento e a velocidade) ----
  const len = run ? 15 : moving ? 12 : 10;
  for (let i = 0; i < len; i++) {
    const k = i / len;
    const x = -5 - i * (moving ? 1.1 : 0.7), y = -27 + i * (moving ? 0.25 : 0.7) + Math.sin(t * (moving ? 12 : 4) - i * 0.6) * 2 * k;
    R(x, y, 2, 2, i % 3 === 2 ? C.SCARFS : C.SCARF);
  }

  // ---- braço de trás ----
  let bh = [-6, -15];
  if (moving) bh = [-3 - Math.sin(wp) * 4, -15];
  if (pose === 'atk') bh = [-7, -20];
  if (pose === 'cast') bh = [-7, -16];
  if (pose === 'charge') bh = [-8, -17];
  if (pose === 'guard') bh = [6, -20];
  if (pose === 'kneel') bh = [-4, -13];
  if (pose === 'sit') bh = [-8, -12];
  L(-4, -25, bh[0], bh[1], C.TUNS, 3); R(bh[0] - 1, bh[1] - 1, 3, 3, C.SKS);

  // ---- tronco ----
  R(-5, -27, 10, 13, C.TUN); R(-5, -27, 2, 13, C.TUNS); R(3, -26, 1, 8, C.TUNH);
  R(-6, -16, 12, 2, C.TUN); R(-6, -15, 12, 1, C.TUNS);
  R(-5, -19, 10, 2, C.BELT); R(1, -19, 2, 2, '#d8c080');
  if (e.fused) {   // armadura celestial com o emblema de Dogear
    R(-6, -26, 12, 9, '#fff6e0'); R(-6, -26, 12, 1, '#e8b840'); R(-6, -18, 12, 1, '#e8b840');
    R(-7, -18, 14, 4, '#f4e6c0'); R(-7, -15, 14, 1, '#c8962e');
    R(-9, -28, 5, 5, '#f0d48a'); R(-9, -28, 5, 1, '#ffffff');
    R(-1, -24, 3, 3, '#d89a5c'); R(-2, -25, 1, 2, '#8e5a34'); R(2, -25, 1, 2, '#8e5a34'); R(0, -23, 1, 1, '#2a1a14');
  } else if (e.armor) {   // armadura de inspiração samurai
    R(-6, -26, 12, 8, '#a8323a');
    R(-6, -24, 12, 1, '#d9a93a'); R(-6, -21, 12, 1, '#d9a93a');
    R(-7, -18, 14, 5, '#7a1f26'); R(-7, -18, 14, 1, '#d9a93a'); R(-7, -15, 14, 1, '#5a141a');
    R(-9, -28, 5, 6, '#a8323a'); R(-9, -28, 5, 1, '#d9a93a'); R(-9, -25, 5, 1, '#d9a93a');
  }
  R(-5, -29, 10, 3, C.SCARF); R(-5, -27, 10, 1, C.SCARFS);   // cachecol no pescoço

  // ---- cabeça ----
  const hx0 = pose === 'laser' ? 1 : 0, hy0 = pose === 'kneel' ? 1 : 0;
  G.save(); G.translate(hx0, hy0);
  R(-5, -38, 10, 10, C.SK); R(-5, -30, 10, 1, C.SKS); R(-2, -34, 2, 3, C.SKS);
  const H_ = C.HAIR, HH = C.HAIRH;
  R(-6, -41, 12, 5, H_); R(-7, -39, 3, 9, H_); R(-6, -31, 2, 2, H_);
  R(-1, -37, 6, 2, H_); R(3, -36, 3, 2, H_); R(5, -35, 1, 2, H_);
  R(-10, -42, 4, 3, H_); R(-9, -44, 3, 2, H_); R(-5, -45, 4, 4, H_); R(-3, -47, 2, 2, H_);
  R(0, -44, 4, 3, H_); R(1, -46, 2, 2, H_); R(4, -42, 4, 2, H_); R(6, -40, 2, 2, H_);
  R(-3, -41, 5, 1, HH); R(-4, -44, 2, 1, HH);
  if (e.fused) { R(-12, -45, 3, 3, H_); R(-7, -49, 3, 4, H_); R(2, -49, 3, 3, H_); R(7, -45, 3, 3, H_); }
  if (e.armor && !e.fused) {   // elmo
    R(-7, -41, 14, 4, '#7a1f26'); R(-7, -41, 14, 1, '#d9a93a');
    R(-8, -38, 3, 7, '#7a1f26');
    L(-1, -42, -5, -48, '#d9a93a', 2); L(1, -42, 5, -48, '#d9a93a', 2);
  }
  // olhos e expressão
  const ex = e.expr || '';
  if (pose === 'hurt' || ex === 'hurt') {
    L(1, -35, 3, -33, C.EYE); L(1, -32, 3, -33, C.EYE); R(-2, -34, 1, 2, C.EYE);
  } else if (ex === 'closed' || pose === 'lying' || (pose === 'sit' && ex !== 'open') || (Math.sin(t * 0.9) > 0.985 && !e.eye)) {
    R(1, -33, 3, 1, C.EYE); R(-2, -33, 1, 1, C.EYE);
  } else {
    R(2, -35, 2, 3, C.EYE); R(-2, -35, 1, 3, C.EYE);
    if (!e.mirror) R(2, -35, 1, 1, '#ffffff');
    if (ex === 'sad') { R(1, -37, 3, 1, C.SKS); }
    if (ex === 'determined' || pose === 'atk' || pose === 'charge') R(1, -36, 4, 1, H_);
  }
  if (ex === 'smile') { R(1, -30, 3, 1, '#a86a5a'); R(4, -31, 1, 1, '#a86a5a'); }
  else R(2, -30, 2, 1, '#b07868');
  G.restore();

  // ---- braço da frente + espada ----
  if (pose === 'lying' || pose === 'sit') {
    L(3, -25, 6, -16, C.TUN, 3); R(5, -17, 3, 3, C.SK);
    if (pose === 'sit') { swordShape(-10, -6, 1.75, 14 + (e.sword || 0) * 3, e.sword || 0, 0, false); }
    return;
  }
  let hnd = [6, -16], ang = e.ang ?? 0.35;
  if (pose === 'idle') ang = (e.ang ?? 0.35) + breathe * 0.03;
  if (moving) { hnd = [5 + Math.sin(wp) * 2, -16]; ang = 2.3; }
  if (pose === 'jump') { hnd = [6, -20]; ang = 1.2; }
  if (pose === 'atk') { hnd = [3 + Math.sin(ang) * 7, -24 - Math.cos(ang) * 6]; }
  if (pose === 'guard') { hnd = [8, -20]; ang = 0.08; }
  if (pose === 'charge') { hnd = [-5, -16]; ang = -2.3; }
  if (pose === 'laser') { hnd = [6, -17]; ang = 2.4; }
  if (pose === 'hurt') { hnd = [2, -19]; ang = -0.4; }
  if (pose === 'dodge') { hnd = [4, -20]; ang = 0.6; }
  if (pose === 'kneel') { hnd = [7, -12]; ang = 2.95; }
  const ARMC = e.fused ? '#f4e6c0' : e.armor ? '#7a1f26' : C.TUN;
  if (pose === 'cast') {
    swordShape(bh[0], bh[1], 2.7, 12 + (e.sword || 0) * 3, e.sword || 0, 0, e.fused);
    L(3, -25, 6, -33, ARMC, 3); R(5, -36, 3, 3, C.SK); R(8, -37, 1, 2, C.SK);
    return;
  }
  L(3, -25, hnd[0], hnd[1], ARMC, 3);
  swordShape(hnd[0] + 1, hnd[1], ang, 14 + (e.sword || 0) * 3, e.sword || 0, e.buff || 0, e.fused);
  R(hnd[0] - 1, hnd[1] - 1, 3, 3, C.SK);
};

// Olhos brilhando (laser) e aura da fusão: sempre em cor real
ACC.caioka = (t, e) => {
  const pose = e.pose || 'idle';
  if (pose === 'lying') return;
  if (e.lean) G.rotate(e.lean);
  let cr = 0;
  if (pose === 'charge') cr = 3; if (pose === 'guard') cr = 2; if (pose === 'kneel') cr = 7; if (pose === 'sit') cr = 8;
  G.translate(pose === 'laser' ? 1 : 0, cr + (pose === 'kneel' ? 1 : 0));
  const glow = e.eye || 0;
  if (glow > 0) {
    const c = e.fused ? '#ffe680' : '#ff3a3a';
    G.globalAlpha = 0.35 * glow; E(3, -34, 4 + glow * 4, 3 + glow * 2, c);
    G.globalAlpha = 0.8 * glow; E(3, -34, 2 + glow, 1 + glow, '#ffd0c0');
    G.globalAlpha = 1;
    R(2, -35, 2, 3, glow > 0.5 ? '#ffffff' : c); R(-2, -35, 1, 3, c);
    if (glow > 0.3) { for (let i = 0; i < 4; i++) R(4 + i * 2, -34 - (i % 2), 1, 1, c); }
  }
  if (e.fused) {
    R(2, -35, 2, 3, '#ffd23a'); R(2, -35, 1, 1, '#ffffff'); R(-2, -35, 1, 3, '#ffd23a');
    const hy = -54 + Math.sin(t * 2) * 1;
    G.globalAlpha = 0.35; ERING(0, hy, 9, 3, '#fff2b0', 0, 2); G.globalAlpha = 1;
    ERING(0, hy, 7, 2, '#ffd84a', 0, 1, 0.04);
    const a = t * 3; R(Math.cos(a) * 7, hy + Math.sin(a) * 2, 1, 1, '#ffffff');
  }
  if (pose === 'cast' && e.castCol) {
    G.globalAlpha = 0.5 + 0.3 * Math.sin(t * 20); E(7, -37, 4, 4, e.castCol); G.globalAlpha = 1; R(6, -38, 3, 3, '#ffffff');
  }
  if (e.buff > 0) {     // concentração: brilho na lâmina
    G.globalAlpha = 0.3 + 0.2 * Math.sin(t * 12);
    E(0, -20, 12, 16, '#ffd86a'); G.globalAlpha = 1;
  }
};

/* ---------------------------------------------------------------------
   DOGEAR — só a cabeça, voando com as próprias orelhas
   (sempre em cor: ele é a primeira coisa quente do mundo)
   --------------------------------------------------------------------- */
SPR.dogear = (t, e) => {
  const fl = Math.sin(t * (e.fast ? 26 : 15) + (e.ph || 0));
  const ex = e.expr || 'happy';
  const sleep = ex === 'sleep';
  const flap = sleep ? 0.2 : fl;
  // orelhas-asas
  earWing(-3, -9, -2.3 - flap * 0.75, 9, '#7e4e2e', null, 3);
  const BODY = '#d89a5c', LIGHT = '#eab47c', MUZ = '#f7e1c0';
  E(0, -6, 6, 5, BODY);
  E(-1, -9, 4, 2, LIGHT);
  R(-6, -6, 1, 3, '#b87a44');
  E(3, -3, 3.5, 2, MUZ);
  R(5, -6, 2, 2, '#2a1a14'); R(5, -6, 1, 1, '#6a4a3a');
  // olhos
  const EY = '#1a1010';
  if (sleep) { R(-2, -7, 2, 1, EY); R(2, -7, 2, 1, EY); }
  else if (ex === 'happy') { R(-2, -8, 1, 1, EY); R(-3, -7, 1, 1, EY); R(-1, -7, 1, 1, EY); R(2, -8, 1, 1, EY); R(1, -7, 1, 1, EY); R(3, -7, 1, 1, EY); }
  else {
    R(-2, -8, 2, 2, EY); R(2, -8, 2, 2, EY); R(-2, -8, 1, 1, '#fff'); R(2, -8, 1, 1, '#fff');
    if (ex === 'worried' || ex === 'sad') { R(-3, -10, 2, 1, '#9a6034'); R(3, -10, 2, 1, '#9a6034'); R(-1, -11, 1, 1, '#9a6034'); R(2, -11, 1, 1, '#9a6034'); }
    if (ex === 'determined') { R(-3, -10, 3, 1, '#6a3a1a'); R(2, -10, 3, 1, '#6a3a1a'); }
  }
  // boca
  if (ex === 'happy' || ex === 'bark') { R(2, -1, 3, 2, '#c0405a'); R(3, 0, 2, 2, '#ff8aa0'); }
  else if (ex === 'sad' || ex === 'worried') { R(2, -1, 3, 1, '#7a4a3a'); }
  else R(3, -1, 2, 1, '#7a4a3a');
  R(-4, -4, 2, 1, '#f09080');   // bochecha
  earWing(2, -10, -0.9 + flap * 0.75, 9, '#8e5a34', '#c88a5a', 3);
};

/* ---------------------------------------------------------------------
   ET verde (o guia)
   --------------------------------------------------------------------- */
SPR.et = (t) => {
  const fl = Math.round(Math.sin(t * 2) * 2);
  G.translate(0, fl - 3);
  const GR = '#5fc65a', DK = '#3f9a3c';
  R(-2, -6, 2, 6, DK); R(1, -6, 2, 6, DK);
  R(-3, -15, 6, 10, GR); R(-3, -15, 2, 10, DK);
  L(-3, -14, -8, -8, DK, 2); L(3, -14, 8, -9, DK, 2);
  L(0, -31, 1, -37, DK); R(-1, -40, 4, 4, '#b6f0a8');
  E(0, -23, 8, 8, GR); E(0, -17, 5, 3, GR); E(-2, -27, 4, 2, '#8ae086');
  E(-4, -23, 3, 3, '#050505'); E(4, -23, 3, 3, '#050505');
  R(-5, -25, 1, 1, '#fff'); R(3, -25, 1, 1, '#fff');
  R(-1, -17, 3, 1, DK);
};

/* ---------------------------------------------------------------------
   ALTAMIR, O MAGO — adulto, forte, sem camisa, tatuagens rúnicas
   e.cast (0..1) ergue o cajado
   --------------------------------------------------------------------- */
SPR.mage = (t, e) => {
  const SK = '#c98f62', SKD = '#9e6a42', SKL = '#e2ac7c', PANT = '#2c2a52', PANTD = '#1e1c3a', CAPE = '#22305c', CAPED = '#161f40', GOLD = '#d9b04a';
  const c = e.cast || 0;
  const br = Math.round(Math.sin(t * 1.6) * 0.6);
  // manto preso aos ombros, caindo atrás
  for (let y = -44; y < -2; y++) {
    const k = (y + 44) / 42;
    const x0 = -9 - k * 5 + Math.sin(t * 1.8 + y * 0.15) * 1.5 * k;
    R(x0, y, 7 + k * 3, 1, y % 6 === 0 ? CAPED : CAPE);
    if ((y * 7) % 11 === 0) R(x0 + 2, y, 1, 1, '#c8d4ff');   // estrelas bordadas
  }
  // pernas (calça larga) e botas
  L(-3, -24, -6, -2, PANTD, 5); L(3, -24, 6, -2, PANT, 5);
  R(-9, -3, 7, 3, '#1a1410'); R(4, -3, 8, 3, '#241a12');
  R(-7, -26, 14, 4, '#6a2c8a'); R(-7, -26, 14, 1, GOLD); R(4, -25, 3, 8, '#6a2c8a');   // faixa
  G.translate(0, br);
  // braço de trás
  L(-8, -42, -11, -32, SKD, 4); L(-11, -32, -9, -24, SKD, 4); R(-12, -31, 5, 2, GOLD);
  // tronco: ombros largos, peitoral e abdômen definidos
  for (let y = -46; y < -26; y++) { const k = (y + 46) / 20; const hw = Math.round(lerp(10, 6, k)); R(-hw, y, hw * 2, 1, SK); }
  R(-10, -46, 20, 1, SKL); R(-9, -45, 3, 2, SKL); R(6, -45, 3, 2, SKL);
  R(-7, -43, 6, 4, SKL); R(1, -43, 6, 4, SKL); R(-7, -39, 6, 1, SKD); R(1, -39, 6, 1, SKD); R(0, -43, 1, 5, SKD);
  for (let r = 0; r < 3; r++) { R(-3, -37 + r * 3, 2, 2, SKL); R(1, -37 + r * 3, 2, 2, SKL); R(-1, -37 + r * 3, 1, 2, SKD); }
  R(-6, -30, 1, 4, SKD); R(5, -30, 1, 4, SKD);
  R(-3, -48, 6, 3, SK);                                   // pescoço
  R(-9, -47, 4, 2, GOLD); R(5, -47, 4, 2, GOLD);          // fechos do manto
  // cabeça: barba curta, cabelo longo preso, diadema
  R(-4, -58, 9, 10, SK); R(-4, -50, 9, 2, '#3a2418'); R(-3, -49, 7, 2, '#3a2418');
  R(-5, -60, 10, 4, '#2a1a12'); R(-6, -58, 3, 8, '#2a1a12'); L(-6, -52, -9, -40, '#2a1a12', 2);
  R(-4, -58, 9, 1, GOLD); R(0, -59, 2, 2, '#7ad8ff');
  R(2, -55, 2, 1, '#1a1010'); R(-1, -55, 1, 1, '#1a1010'); R(1, -57, 4, 1, '#2a1a12');
  // braço da frente com o cajado
  const ang = lerp(0.2, -0.9, c);
  const sx = 8, sy = -43;
  const ex = sx + Math.sin(0.4 + ang * 0.6) * 9, ey = sy + Math.cos(0.4 + ang * 0.6) * 9 - c * 10;
  E(sx + 1, sy + 3, 3, 3, SK);
  L(sx, sy, ex, ey, SK, 4); R(ex - 2, ey - 2, 5, 2, GOLD);
  const hx = ex + 2, hy = ey - 2;
  L(hx, hy + 18 - c * 6, hx, hy - 22 - c * 6, '#6a4a2a', 2);
  R(hx - 2, hy - 24 - c * 6, 5, 2, GOLD); R(hx - 1, hy - 28 - c * 6, 3, 4, '#bfe8ff');
  R(hx - 1, hy - 1, 3, 3, SKL);
};
ACC.mage = (t, e) => {
  const c = e.cast || 0;
  G.translate(0, Math.round(Math.sin(t * 1.6) * 0.6));
  const glow = 0.55 + 0.25 * Math.sin(t * 2.5) + c * 0.4;
  const col = e.rune || '#8fe6ff';
  G.globalAlpha = clamp(glow, 0, 1);
  // runas no peito e nos braços
  R(-5, -42, 1, 3, col); R(-6, -41, 3, 1, col); R(4, -42, 1, 3, col); R(3, -41, 3, 1, col);
  R(0, -36, 1, 6, col); R(-2, -33, 5, 1, col);
  R(-11, -35, 1, 3, col); R(-10, -28, 1, 2, col);
  G.globalAlpha = 1;
  // cristal do cajado
  const ang = lerp(0.2, -0.9, c);
  const ex = 8 + Math.sin(0.4 + ang * 0.6) * 9, ey = -43 + Math.cos(0.4 + ang * 0.6) * 9 - c * 10;
  const cx = ex + 3, cy = ey - 28 - c * 6;
  G.globalAlpha = 0.3 + 0.3 * glow; E(cx, cy, 4 + c * 4, 4 + c * 4, col); G.globalAlpha = 1;
  R(cx - 1, cy - 2, 2, 4, '#ffffff');
  if (c > 0.5) { R(2, -55, 2, 1, col); R(-1, -55, 1, 1, col); }
};

/* ---------------------------------------------------------------------
   INIMIGOS ORIGINAIS (redesenhados com mais detalhes onde possível)
   e.wind (0..1) = preparação de ataque; e.anim = 'atk' durante o golpe
   --------------------------------------------------------------------- */
SPR.byzobi = (t, e) => {
  const sp = e.anim === 'atk' ? 8 : 3.2;
  const p = Math.abs(Math.sin(t * sp));
  const sq = (e.wind || 0) * 4;
  const rx = Math.round(13 + 3 * (1 - p) + sq), ry = Math.round(10 - 2 * (1 - p) - sq * 0.6);
  G.translate(0, -Math.round(p * 10 * (1 - (e.wind || 0))));
  E(0, -ry, rx, ry, '#4f7fb0');
  E(0, -ry + 2, rx - 3, ry - 4, '#7fb0e0');
  E(-3, -ry - 2, rx - 6, ry - 6, '#9fcaf0');
  R(-rx + 4, -ry * 2 + 3, 5, 2, '#e6f4ff'); R(-rx + 3, -ry * 2 + 5, 2, 1, '#e6f4ff');
  R(-rx + 1, -3, 2, 3, '#4f7fb0'); R(rx - 4, -2, 2, 2, '#4f7fb0');
  E(5, -ry - 1, 5, 5, '#ffffff'); E(7, -ry, 2, 3, '#111'); R(6, -ry - 2, 1, 1, '#fff');
  R(2, -ry + 5, 6, 1, '#2a4a70');
};

SPR.arriaga = (t, e) => {
  const sw = Math.round(Math.sin(t * 3));
  const GR = '#6fa04a', DK = '#4a7a3a';
  const w = e.wind || 0;
  R(-4, -9, 3, 9, DK); R(1, -9, 3, 9, DK); R(-5, -1, 5, 1, '#2a2a2a'); R(1, -1, 5, 1, '#2a2a2a');
  G.translate(0, sw);
  R(-5, -20, 10, 11, '#5a8a3a'); R(-5, -13, 10, 5, '#6b4a2a'); R(-5, -13, 10, 1, '#3a2a18');
  R(-3, -11, 2, 3, '#8a6a4a'); R(1, -10, 2, 2, '#8a6a4a');
  R(-8, -19, 3, 8, GR);
  E(0, -26, 6, 6, GR); E(-2, -29, 3, 2, '#8ac06a');
  L(-6, -27, -13, -31, GR, 2); L(6, -27, 12, -31, GR, 2);
  R(-3, -34, 2, 4, '#e8e0c0'); R(2, -34, 2, 4, '#e8e0c0');
  R(1, -28, 3, 2, '#ffd84a'); R(-3, -28, 2, 2, '#ffd84a'); R(2, -28, 1, 1, '#000');
  R(0, -22, 5, 1, '#1a1a1a'); R(1, -23, 1, 1, '#fff'); R(3, -23, 1, 1, '#fff');
  const ca = -0.3 - w * 1.6 + (e.anim === 'atk' ? 1.6 : 0);
  const hx = 7, hy = -16;
  R(5, -19, 3, 7, GR);
  const ex = hx + Math.sin(ca) * 17, ey = hy - Math.cos(ca) * 17;
  L(hx, hy, ex, ey, '#6b4a2a', 3);
  E(ex, ey, 3, 3, '#6b4a2a'); R(ex + 1, ey - 2, 1, 1, '#bbb'); R(ex - 2, ey, 1, 1, '#bbb'); R(ex + 2, ey + 1, 1, 1, '#bbb');
};

SPR.mairac = (t, e) => {
  const BONE = '#e2dccb', DB = '#a8a290', DK = '#6a6458';
  const sp = e.anim === 'atk' ? 12 : 5;
  for (let i = 0; i < 4; i++) {
    const ph = Math.round(Math.sin(t * sp + i * 1.4) * 2);
    const fx = -17 + i * 11, ax = -5 + i * 3.3;
    const jx = (ax + fx) / 2 + (i < 2 ? -5 : 5);
    L(ax, -16, jx, -28 + ph, DB, 1); L(jx, -28 + ph, fx + 5, 0, DB, 1);
    L(ax + 1, -15, jx + 2, -27 + ph, BONE, 2); L(jx + 2, -27 + ph, fx, 0, BONE, 1);
    R(jx + 1, -28 + ph, 2, 2, DK);
  }
  E(-3, -17, 10, 7, BONE);
  for (let i = -8; i <= 4; i += 3) R(i, -22, 1, 10, DB);
  E(-6, -19, 3, 2, '#f4f0e4');
  E(9, -15, 5, 4, BONE);
  R(9, -18, 2, 2, '#000'); R(12, -17, 2, 2, '#000'); R(10, -15, 1, 1, '#000'); R(13, -15, 1, 1, '#000');
  const m = Math.round(Math.sin(t * 6)) + (e.wind || 0) * 3;
  R(12, -12, 2, 5 + m, '#fff'); R(15, -13, 2, 5 - m, '#fff');
  // fios de teia pendurados
  G.globalAlpha = 0.5; L(-3, -24, -4, -60, '#ffffff', 1); G.globalAlpha = 1;
};

SPR.byzale = (t, e) => {
  const fl = Math.round(Math.sin(t * 2) * 3);
  G.translate(0, -8 + fl);
  for (let y = -46; y <= -4; y++) {
    const hw = Math.round(5 + ((y + 46) / 42) * 9);
    R(-hw, y, hw * 2, 1, y % 6 === 0 ? '#2e2e3a' : '#1c1c26');
  }
  for (let x = -14; x <= 14; x += 2) R(x, -4, 2, 2 + Math.round(Math.abs(Math.sin(t * 3 + x)) * 5), '#1c1c26');
  E(0, -46, 8, 9, '#1c1c26');
  E(2, -45, 5, 6, '#030305');
  R(3, -46, 2, 1, '#ffffff'); R(6, -46, 2, 1, '#ffffff');
  const reach = (e.wind || 0) * -6 + (e.anim === 'atk' ? 6 : 0);
  L(5, -36, 20 + reach, -24, '#2e2e3a', 2); L(20 + reach, -24, 25 + reach, -20, '#2e2e3a', 1);
  L(-5, -36, -16, -22, '#2e2e3a', 2); L(-16, -22, -17, -14, '#2e2e3a', 1);
  R(25 + reach, -21, 1, 3, '#cfcfd8'); R(27 + reach, -22, 1, 3, '#cfcfd8');
};

SPR.vipac = (t, e) => {
  const br = Math.round(Math.sin(t * 1.4));
  const w = e.wind || 0;
  R(-15, -13, 10, 13, '#5f5248'); R(5, -13, 10, 13, '#5f5248');
  R(-16, -2, 12, 2, '#3a322c'); R(5, -2, 12, 2, '#3a322c');
  G.translate(0, br + w * 3);
  E(0, -29, 18, 17, '#a39382');
  E(-4, -24, 14, 10, '#8f806f');
  for (let i = 0; i < 4; i++) E(-12 + i * 8, -38 + (i % 2) * 2, 5, 5, '#c4b6a4');
  for (let i = 0; i < 3; i++) E(-8 + i * 8, -28, 5, 4, '#a89a8c');
  R(-16, -22, 6, 10, '#6b5d52');
  G.translate(w * -4, w * 4);
  E(15, -34, 9, 8, '#8a7a6c');
  L(18, -41, 25, -55, '#e8e0c8', 4); L(24, -53, 26, -57, '#ffffff', 2);
  R(17, -36, 3, 2, '#ffcc33'); R(14, -28, 8, 2, '#2a2420');
};

SPR.yllim = (t, e) => {
  const fl = Math.round(Math.sin(t * 2.4) * 3);
  G.translate(0, -8 + fl);
  const open = 6 + Math.round(Math.abs(Math.sin(t * 3)) * 4) + Math.round((e.wind || 0) * 5);
  E(0, -26, 17, 15, '#b07cb0');
  E(-5, -33, 8, 5, '#c89ac8');
  E(2, -24, 11, open + 2, '#2a0f1a');
  for (let i = -9; i <= 11; i += 4) {
    L(i, -24 - open - 1, i + 1, -24 - open + 3, '#ffffff', 2);
    L(i, -24 + open + 1, i + 1, -24 + open - 3, '#ffffff', 2);
  }
  E(4, -21 + Math.round(open / 3), 6, 3, '#c0506a');
  R(-5, -39, 4, 3, '#ffee88'); R(3, -39, 4, 3, '#ffee88'); R(-4, -39, 2, 3, '#000'); R(4, -39, 2, 3, '#000');
  L(-14, -24, -24, -12, '#8a5a8a', 2); L(-24, -12, -27, -6, '#8a5a8a', 1);
  L(12, -12, 22, -8, '#8a5a8a', 2); L(22, -8, 26, -10, '#8a5a8a', 1);
  R(-28, -6, 1, 3, '#fff'); R(-26, -5, 1, 3, '#fff'); R(26, -11, 3, 1, '#fff'); R(26, -9, 3, 1, '#fff');
};

SPR.bigeoma = (t, e) => {
  const br = Math.round(Math.sin(t * 1.8));
  const w = e.wind || 0;
  R(-6, -22, 5, 22, '#33414f'); R(2, -22, 5, 22, '#33414f'); R(-7, -2, 7, 2, '#1a222a'); R(2, -2, 8, 2, '#1a222a');
  G.translate(0, br);
  R(-9, -42, 18, 21, '#4b5b70'); R(-9, -42, 18, 3, '#2c3644'); R(-9, -42, 3, 21, '#3a4858');
  R(-7, -35, 14, 1, '#2c3644'); R(-7, -29, 14, 1, '#2c3644'); R(-9, -23, 18, 3, '#2c3644');
  R(-5, -54, 10, 12, '#c7b090');
  R(-6, -57, 12, 5, '#1a1a1a'); R(-2, -60, 4, 4, '#1a1a1a');
  R(0, -50, 2, 2, '#fff'); R(3, -50, 2, 2, '#fff'); R(0, -47, 2, 2, '#fff'); R(3, -47, 2, 2, '#fff');
  R(1, -50, 1, 2, '#000'); R(4, -50, 1, 2, '#000'); R(1, -47, 1, 2, '#000'); R(4, -47, 1, 2, '#000');
  R(-3, -52, 9, 1, '#222');
  R(-1, -43, 4, 1, '#6a5a40');
  R(-13, -44, 5, 5, '#2c3644'); R(8, -44, 5, 5, '#2c3644');
  const a = -0.5 - w * 1.4 + (e.anim === 'atk' ? 1.8 : 0);
  const ex = 9 + Math.sin(a + 0.6) * 9, ey = -40 - Math.cos(a + 0.6) * 9;
  L(9, -40, ex, ey, '#c7b090', 3);
  L(ex, ey, ex + Math.sin(a) * 13, ey - Math.cos(a) * 13, '#dfe8f3', 2); R(ex - 3, ey - 1, 6, 2, '#8a6b2f');
  L(9, -34, 16, -38, '#c7b090', 3); R(16, -40, 4, 4, '#c7b090');
  L(-9, -40, -16, -34, '#c7b090', 3); L(-9, -33, -14, -26, '#c7b090', 3);
};

SPR.juida = (t, e) => {
  const fl = Math.round(Math.sin(t * 2.6) * 3);
  G.translate(0, -6 + fl);
  const w = e.wind || 0;
  for (let i = 0; i < 7; i++) {
    for (let y = 0; y < 22; y++) {
      const x = -12 + i * 4 + Math.sin(t * 4 + y * 0.45 + i) * (1 + y * 0.14) + (e.anim === 'atk' ? y * 0.8 : 0) - w * y * 0.3;
      R(x, -16 + y, 2, 1, y > 16 ? '#3a2a44' : '#2a2030');
    }
  }
  E(0, -27, 12, 13, '#d8d8de');
  E(0, -26, 11, 12, '#f2f2f2');
  E(-1, -24, 9, 9, '#ffffff');
  R(-6, -30, 4, 7, '#000'); R(3, -30, 4, 7, '#000');
  R(-5, -29, 1, 1, '#555'); R(4, -29, 1, 1, '#555');
  E(0, -17, 3 + w * 2, 1 + w * 2, '#111');
  R(-1, -38, 3, 2, '#bbb'); R(-8, -34, 2, 1, '#bbb'); R(7, -34, 2, 1, '#bbb');
  L(-10, -25, -12, -20, '#999'); L(10, -25, 12, -20, '#999');
};

/* ---- Jaugon e sua forma demoníaca ---- */
SPR.jaugon = (t, e) => {
  if (e.transformed) return drawJaugonDemon(t, e);
  const sw = Math.round(Math.sin(t * 2));
  const SK = '#b07a54', HR = '#5a3a22';
  const w = e.wind || 0;
  R(-5, -11, 4, 11, '#6b5540'); R(1, -11, 4, 11, '#6b5540'); R(-6, -2, 5, 2, '#2a2018'); R(1, -2, 6, 2, '#2a2018');
  G.translate(0, sw);
  // capa
  for (let y = -24; y < -3; y++) R(-9 - (y + 24) * 0.25 + Math.sin(t * 3 + y * 0.3), y, 4, 1, '#3a3040');
  R(-6, -23, 12, 13, '#d9cdb0'); R(-6, -23, 2, 13, '#b0a488'); R(-6, -12, 12, 2, '#8a7a5a');
  R(-9, -22, 3, 10, '#d9cdb0'); R(-9, -13, 3, 3, SK);
  R(-7, -38, 14, 10, HR); R(-8, -32, 3, 12, HR);
  R(-5, -35, 10, 11, SK);
  R(-6, -38, 12, 5, HR); R(-5, -35, 4, 2, HR);
  R(1, -31, 2, 2, '#1a1a1a'); R(-3, -31, 2, 2, '#1a1a1a'); R(0, -33, 4, 1, HR);
  R(0, -26, 3, 1, '#7a4a3a');
  const a = 0.4 - w * 1.2 + (e.anim === 'atk' ? 1.4 : 0);
  L(6, -22, 8 + Math.sin(a) * 6, -16 - Math.cos(a) * 6 + 6, '#d9cdb0', 3);
  const hx = 8 + Math.sin(a) * 6, hy = -10 - Math.cos(a) * 6;
  L(hx, hy, hx + Math.sin(a) * 16, hy - Math.cos(a) * 16, '#9a9aa8', 2);
};

function drawJaugonDemon(t, e) {
  const sw = Math.round(Math.sin(t * 3));
  const SK = '#8a4a46';
  for (let i = 0; i < 12; i++) {
    const x = Math.sin(t * 2 + i * 2.1) * 22, y = -((t * 22 + i * 9) % 62);
    R(x, y, 3, 3, i % 2 ? '#2a2a33' : '#555560');
  }
  R(-7, -14, 6, 14, '#3a2a30'); R(2, -14, 6, 14, '#3a2a30');
  R(-9, -2, 8, 2, '#14100f'); R(2, -2, 9, 2, '#14100f');
  G.translate(0, sw);
  // asas rasgadas
  for (let k = 0; k < 6; k++) L(-8, -34, -26 - k * 2, -50 + k * 7 + Math.sin(t * 4 + k) * 2, '#1a1518', 2);
  R(-10, -34, 20, 21, '#2a2328');
  R(-10, -34, 20, 2, '#4a3a42');
  L(-8, -13, -10, -6, '#2a2328', 2); L(0, -13, 1, -5, '#2a2328', 2); L(7, -13, 9, -7, '#2a2328', 2);
  R(-15, -37, 8, 7, '#1a1518'); R(7, -37, 8, 7, '#1a1518');
  L(-14, -37, -18, -45, '#cfc8c0', 2); L(14, -37, 18, -45, '#cfc8c0', 2);
  const a = (e.wind || 0) * -1.3 + (e.anim === 'atk' ? 1.2 : 0);
  L(-14, -32, -18, -16, SK, 4); L(14, -32, 18 + a * 6, -16 - a * 8, SK, 4);
  R(-21, -16, 6, 4, '#cfc8c0'); R(16 + a * 6, -16 - a * 8, 6, 4, '#cfc8c0');
  E(0, -45, 9, 9, SK);
  L(-5, -53, -10, -62, '#e6dfd2', 3); L(-10, -62, -7, -68, '#e6dfd2', 2);
  L(5, -53, 11, -63, '#e6dfd2', 3); L(11, -63, 8, -70, '#e6dfd2', 2);
  G.globalAlpha = 0.5; R(-5, -47, 5, 4, '#ffffff'); R(1, -47, 5, 4, '#ffffff'); G.globalAlpha = 1;
  R(-4, -46, 3, 2, '#ffffff'); R(2, -46, 3, 2, '#ffffff');
  R(-4, -40, 9, 1, '#1a0a0a'); for (let i = -4; i < 5; i += 2) R(i, -39, 1, 2, '#fff');
}
ACC.jaugon = (t, e) => {
  if (!e.transformed) return;
  G.translate(0, Math.round(Math.sin(t * 3)));
  G.globalAlpha = 0.5 + 0.3 * Math.sin(t * 6);
  R(-4, -46, 3, 2, '#ff3030'); R(2, -46, 3, 2, '#ff3030');
  G.globalAlpha = 1;
};

/* ---------------------------------------------------------------------
   NOVOS INIMIGOS
   --------------------------------------------------------------------- */
SPR.cinzal = (t, e) => {   // lobo de cinzas
  const atk = e.anim === 'atk';
  const ph = t * (atk ? 16 : 5);
  const FUR = '#5a5560', DK = '#36323a', LT = '#8e8894';
  const w = e.wind || 0;
  G.translate(0, w * 2);
  for (let i = 0; i < 9; i++) R(-13 - i, -15 - i * 0.6 + Math.sin(t * 5 + i * 0.6) * 1.5, 3, 2, i % 2 ? FUR : DK);
  const leg = (x, o, c) => L(x, -9, x + Math.sin(ph + o) * (atk ? 4 : 2), 0, c, 2);
  leg(-9, 0, DK); leg(7, 2, DK);
  E(0, -12, 13, 5, FUR); E(1, -9, 10, 2, DK); E(-3, -15, 8, 2, LT);
  for (let i = 0; i < 6; i++) R(-9 + i * 3, -18 - (i % 2), 2, 3, LT);
  for (let i = 0; i < 4; i++) R(-6 + i * 4, -12 + (i % 2), 2, 1, '#c98a6a');   // brasas na pele
  leg(-6, 3, FUR); leg(10, 5, FUR);
  E(12, -17, 5, 4, FUR);
  const jaw = atk || w > 0.5 ? 2 : 0;
  R(15, -18, 6, 3, FUR); R(15, -15 + jaw, 5, 1, DK); R(20, -17, 2, 2, '#111');
  if (jaw) { R(16, -15, 1, 2, '#fff'); R(18, -15, 1, 2, '#fff'); }
  L(10, -20, 9, -25, DK, 2); L(13, -20, 13, -25, DK, 2);
  R(14, -19, 2, 1, '#ffeeaa');
};

SPR.lamuria = (t, e) => {   // máscara chorosa com asas de papel
  const fl = Math.sin(t * 2) * 3;
  G.translate(0, -30 + fl);
  const flap = Math.sin(t * 6);
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) {
    L(s * 3, -6, s * (9 + k * 3), -12 - k * 2 + flap * (3 + k), k % 2 ? '#c8c2d4' : '#a8a2b8', 2);
  }
  for (let i = -5; i <= 5; i += 2) for (let y = 0; y < 16; y++) R(i + Math.sin(t * 3 + y * 0.4 + i) * 1.2, y, 2, 1, y > 11 ? '#2e2a3a' : '#4a4458');
  E(0, -6, 7, 9, '#d8d4e0'); E(0, -5, 6, 8, '#f6f4f8');
  R(-4, -9, 3, 1, '#222'); R(-4, -8, 2, 2, '#111'); R(2, -9, 3, 1, '#222'); R(3, -8, 2, 2, '#111');
  R(-5, -11, 2, 1, '#888'); R(4, -11, 2, 1, '#888');
  R(-2, 0, 4, 1, '#555'); R(-3, 1, 1, 1, '#555'); R(2, 1, 1, 1, '#555');
};
ACC.lamuria = (t) => {
  G.translate(0, -30 + Math.sin(t * 2) * 3);
  const a = (t * 14) % 9, b = (t * 14 + 4) % 9;
  R(-4, -6 + a, 1, 2, '#8fd0ff'); R(3, -6 + b, 1, 2, '#8fd0ff');
};

SPR.sentinela = (t, e) => {   // golem de pedra
  const STONE = '#8a8478', DK = '#5e584e', LT = '#b0a898';
  const br = Math.round(Math.sin(t * 1.2));
  const w = e.wind || 0;
  R(-10, -14, 7, 14, DK); R(3, -14, 7, 14, DK); R(-11, -3, 9, 3, '#4a453d'); R(2, -3, 9, 3, '#4a453d');
  G.translate(0, br);
  R(-20, -36, 8, 18, DK); R(-20, -18, 9, 7, STONE);
  R(-13, -38, 26, 24, STONE); R(-13, -38, 26, 3, LT); R(-13, -38, 3, 24, DK);
  L(-6, -36, -2, -28, DK); L(-2, -28, -7, -20, DK); L(6, -34, 9, -24, DK);
  R(-9, -16, 3, 2, '#6a7a4a'); R(7, -37, 4, 2, '#6a7a4a');   // musgo
  R(-6, -48, 12, 10, STONE); R(-6, -48, 12, 2, LT);
  R(0, -44, 5, 2, '#2a2a2a');
  const up = w * 14 - (e.anim === 'atk' ? 6 : 0);
  R(12, -36 - up, 8, 20, STONE); R(12, -36 - up, 8, 2, LT);
  R(12, -16 - up, 10, 8, LT); R(12, -16 - up, 10, 1, '#d0c8b8');
};
ACC.sentinela = (t, e) => {
  G.translate(0, Math.round(Math.sin(t * 1.2)));
  const a = 0.6 + 0.4 * Math.sin(t * 3);
  G.globalAlpha = a; R(0, -44, 5, 2, '#7ad8ff'); R(-2, -30, 4, 6, '#5ab8ff'); G.globalAlpha = 1;
};

SPR.reflexo = (t, e) => {
  SPR.caioka(t, Object.assign({}, e, { mirror: true, sword: 1, armor: false, fused: false }));
};
ACC.reflexo = (t, e) => {
  if ((e.pose || 'idle') === 'lying') return;
  const g = Math.sin(t * 23) > 0.7;
  R(2, -35, 2, 3, '#ffffff');
  if (g) { G.globalAlpha = 0.6; R(-6, -30 + Math.round(Math.sin(t * 50) * 10), 14, 1, '#bfe8ff'); G.globalAlpha = 1; }
};

SPR.arauto = (t, e) => {   // arauto celeste com trombeta
  G.translate(0, -10 + Math.sin(t * 2) * 2);
  const flap = Math.sin(t * 4) * 3;
  for (let k = 0; k < 6; k++) L(-3, -34, -12 - k * 2, -46 + k * 3 + flap, k % 2 ? '#f4f0e0' : '#d8d0b8', 2);
  for (let y = -36; y <= 0; y++) {
    const hw = Math.round(4 + (y + 36) / 36 * 8);
    R(-hw, y, hw * 2, 1, y % 5 ? '#e8e2d0' : '#cfc8b4');
  }
  R(-12, -2, 24, 2, '#d9b04a'); R(-6, -24, 12, 1, '#d9b04a');
  E(0, -40, 6, 7, '#e8e2d0'); E(1, -39, 4, 5, '#1a1a22');
  R(1, -41, 1, 4, '#e8c060');
  ERING(0, -51, 6, 2, '#ffe08a', 0, 1);
  const lift = (e.wind || 0) * 4;
  L(4, -30, 14, -34 - lift, '#d9b04a', 2); E(16, -35 - lift, 2, 3, '#f0cc60');
};

SPR.querubim = (t, e) => {   // anel com olho e quatro asas
  G.translate(0, -32 + Math.sin(t * 3) * 3);
  const f = Math.sin(t * 12);
  for (const [a, s] of [[-0.6, 1], [0.6, 1], [Math.PI + 0.6, -1], [Math.PI - 0.6, -1]]) {
    const ang = a + f * 0.25 * s;
    for (let k = 0; k < 4; k++) L(Math.cos(ang) * 8, Math.sin(ang) * 8, Math.cos(ang + k * 0.12) * (16 - k), Math.sin(ang + k * 0.12) * (16 - k), k % 2 ? '#fff8e8' : '#e8dcc0', 2);
  }
  ERING(0, 0, 9, 9, '#c8a040', t * 1.5, 2, 0.12);
  ERING(0, 0, 7, 3, '#fff0b0', -t * 2, 1);
  const op = (e.wind || 0) > 0.3 ? 4 : 3;
  E(0, 0, 4, op, '#ffffff'); E(1, 0, 2, 2, '#3a6ad0'); R(1, 0, 1, 1, '#000');
};

/* ---------------------------------------------------------------------
   RUMOUAN — forma humana
   --------------------------------------------------------------------- */
SPR.rumouan = (t, e) => {
  const GOLD = '#e9c86a', LG = '#f7e6a8', DG = '#b8963e', SK = '#f5d5bd';
  const kneel = e.pose === 'kneel';
  const sway = Math.round(Math.sin(t * 1.6) * 0.6);
  if (kneel) G.translate(0, 9);
  // cabelo longo atrás, até a cintura
  for (let s = 0; s < 8; s++) {
    for (let u = 0; u <= 26; u++) {
      const k = u / 26;
      const x = -3 - u * 0.3 - s * 0.7 - Math.sin(t * 1.4 + u * 0.18 + s) * 2 * k;
      const y = -44 + u * 1.25;
      R(x, y, 2, 2, (u + s) % 6 === 0 ? LG : (s % 3 === 0 ? DG : GOLD));
    }
  }
  // vestido longo
  const bot = kneel ? -8 : 0;
  for (let y = -30; y <= bot; y++) {
    const p = (y + 30) / 30;
    const hw = Math.round(4 + p * (kneel ? 10 : 7) + (y > -6 ? Math.sin(t * 2 + y) * 0.8 : 0));
    R(-hw, y, hw * 2, 1, y % 7 === 0 ? '#aeb2cc' : (p > 0.85 ? '#9aa0bc' : '#cdd0e4'));
  }
  R(-4, -32, 8, 9, '#dadcf0'); R(-4, -24, 8, 1, '#9aa0bc');
  G.translate(0, sway);
  R(-6, -31, 2, 10, SK); R(4, -31, 2, 11, SK); R(4, -21, 2, 2, SK);
  R(-1, -35, 3, 3, SK);
  R(-4, -44, 9, 10, SK); R(-4, -35, 9, 1, '#e0bca4');
  R(-5, -47, 10, 4, GOLD); R(-6, -45, 3, 10, GOLD); R(1, -44, 4, 2, GOLD); R(4, -43, 2, 9, GOLD); R(4, -35, 2, 8, LG);
  R(-3, -47, 4, 1, LG);
  if (e.expr === 'cry') { R(2, -40, 2, 1, '#3a3040'); R(2, -38, 1, 2, '#9fd0ff'); }
  else if (e.expr === 'soft') { R(1, -40, 3, 1, '#3a3040'); R(2, -37, 2, 1, '#c07a70'); R(4, -38, 1, 1, '#c07a70'); }
  else { R(2, -40, 2, 1, '#3a3040'); R(2, -39, 2, 1, '#6a5a60'); R(-1, -40, 1, 1, '#3a3040'); }
  R(1, -42, 3, 1, DG);
  if (e.expr !== 'soft') R(2, -37, 2, 1, '#b07a70');
};

/* ---------------------------------------------------------------------
   RUMOUAN — ANJO DA GLÓRIA (desenhado direto no mundo, sem buffer)
   e.x,e.y = centro do peito. Escala monumental.
   --------------------------------------------------------------------- */
function drawAngel(g, e, t) {
  const prev = G; G = g;
  g.save();
  g.translate(Math.round(e.x + (e.dx || 0)), Math.round(e.y + (e.dy || 0) + Math.sin(t * 1.1) * 3));
  const A = e.alpha ?? 1;
  g.globalAlpha = A;
  const glow = 0.6 + 0.4 * Math.sin(t * 2.2);
  const wind = e.wind || 0, atk = e.anim === 'atk' ? 1 : 0;

  // raios de glória
  g.save(); g.rotate(t * 0.08);
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2;
    g.globalAlpha = A * (0.025 + 0.02 * Math.sin(t * 2 + i));
    POLY([[0, -20], [Math.cos(a - 0.04) * 200, Math.sin(a - 0.04) * 200 - 20], [Math.cos(a + 0.04) * 200, Math.sin(a + 0.04) * 200 - 20]], '#fff2c0');
  }
  g.restore(); g.globalAlpha = A;

  // grande auréola dentada atrás da cabeça
  ERING(0, -40, 30, 30, '#ffe9a0', 0, 2, 0.04);
  ERING(0, -40, 25, 25, '#fff8dc', 0, 1, 0.05);
  for (let k = 0; k < 24; k++) {
    const a = k / 24 * Math.PI * 2 + t * 0.2;
    R(Math.cos(a) * 34, -40 + Math.sin(a) * 34, 2, 2, '#ffd86a');
  }

  // asas: três pares em leque, com olhos nas penas
  const wings = [
    { by: -18, c: -1.05, sp: 1.2, len: 86 },
    { by: -6, c: -0.2, sp: 1.0, len: 96 },
    { by: 8, c: 0.55, sp: 0.9, len: 66 },
    { by: 22, c: 1.05, sp: 0.6, len: 40 },
  ];
  wings.forEach((w, wi) => {
    for (const s of [-1, 1]) {
      const flap = Math.sin(t * 1.3 + wi * 0.7) * 0.1 - wind * 0.15 + atk * 0.12;
      const n = 11;
      for (let f = 0; f < n; f++) {
        const k = f / (n - 1);
        const ang = w.c - w.sp / 2 + k * w.sp + flap;
        const ax = s * Math.cos(ang), ay = Math.sin(ang);
        const len = w.len * (0.62 + 0.38 * Math.sin(Math.PI * (0.2 + k * 0.8)));
        const bx = s * 7, by = w.by;
        const tx = bx + ax * len, ty = by + ay * len;
        L(bx, by + 2, tx, ty + 2, '#a8812c', 4);
        L(bx, by, tx, ty, f % 2 ? '#fff8e6' : '#f3e6c0', 4);
        L(bx + ax * len * 0.3, by + ay * len * 0.3, tx, ty, '#ffffff', 2);
        L(bx + ax * len * 0.6, by + ay * len * 0.6 + 2, tx, ty + 1, '#d9b860', 1);
        if ((f + wi) % 3 === 1) {        // olhos nas penas
          const ex = bx + ax * len * 0.72, ey = by + ay * len * 0.72;
          const blink = Math.sin(t * 1.7 + f * 1.3 + wi) > 0.93;
          E(ex, ey, 3, blink ? 0 : 2, '#ffffff');
          if (!blink) { R(ex - 1, ey - 1, 2, 2, '#c8902a'); R(ex, ey - 1, 1, 1, '#2a1a08'); }
        }
      }
      // penas de cobertura douradas
      for (let f = 0; f < 6; f++) {
        const ang = w.c - w.sp / 3 + f * (w.sp / 8) + flap;
        L(s * 7, w.by, s * 7 + s * Math.cos(ang) * w.len * 0.35, w.by + Math.sin(ang) * w.len * 0.35, '#e8c870', 3);
      }
    }
  });

  // manto de luz que se dissolve para baixo
  for (let y = 0; y < 92; y++) {
    const hw = 9 + y * 0.42 + Math.sin(t * 2 + y * 0.12) * 2;
    g.globalAlpha = A * clamp(1.4 - y / 80, 0, 1);
    R(-hw + Math.sin(t + y * 0.05) * 2, y, hw * 2, 1, y % 9 === 0 ? '#e8c870' : (y % 2 ? '#fffaf0' : '#f6eedc'));
  }
  g.globalAlpha = A;
  for (let k = -2; k <= 2; k++) L(k * 6, 2, k * 13 + Math.sin(t * 2 + k) * 3, 70, '#e0c060', 1);

  // braços abertos e lança de luz
  const ra = wind * -0.6 + atk * 0.5;
  L(-9, -12, -24, 4 - ra * 10, '#f4e4c8', 3); L(9, -12, 22, 2, '#f4e4c8', 3);
  R(-27, 2 - ra * 10, 4, 4, '#fff0dc'); R(21, 1, 4, 4, '#fff0dc');
  L(-25, -58 - ra * 10, -25, 70 - ra * 10, '#ffe39a', 2);
  POLY([[-25, -70 - ra * 10], [-29, -58 - ra * 10], [-25, -54 - ra * 10], [-21, -58 - ra * 10]], '#ffffff');

  // armadura celestial
  E(0, -6, 10, 12, '#f0d890'); E(0, -8, 8, 9, '#fff0c0');
  L(-7, -14, 0, -2, '#c8a040'); L(7, -14, 0, -2, '#c8a040'); R(-8, 4, 16, 2, '#c8a040');
  E(-11, -13, 6, 4, '#e8c870'); E(11, -13, 6, 4, '#e8c870'); E(-11, -14, 4, 2, '#fff4d0'); E(11, -14, 4, 2, '#fff4d0');
  E(0, -8, 2, 3, '#ffffff');

  // cabeça: máscara serena, cabelo de luz e coroa
  for (let s = 0; s < 9; s++) {
    for (let u = 0; u < 20; u++) {
      const x = -6 + s * 1.5 + Math.sin(t * 2 + u * 0.3 + s) * (u * 0.2);
      g.globalAlpha = A * (1 - u / 20);
      R(x - u * 0.3 * (s < 4 ? 1 : -0.6), -32 - u * 1.6, 2, 2, u % 3 ? '#fff4b8' : '#ffe080');
    }
  }
  g.globalAlpha = A;
  E(0, -28, 6, 7, '#fff4dc'); E(0, -26, 5, 5, '#fffaf0');
  if (atk || wind > 0.4) { R(-4, -29, 3, 1, '#ffffff'); R(1, -29, 3, 1, '#ffffff'); }
  else { R(-4, -29, 3, 1, '#c8a050'); R(1, -29, 3, 1, '#c8a050'); }
  R(-1, -24, 2, 1, '#e0b090');
  for (let k = -3; k <= 3; k++) R(k * 2 - 1, -38 - (k % 2 === 0 ? 4 : 2), 2, k % 2 === 0 ? 5 : 3, '#ffd24a');
  R(-7, -35, 14, 2, '#e8b830');

  // auréolas múltiplas (giroscópio)
  ERING(0, -44, 12, 3, '#ffffff', 0, 2);
  ERING(0, -4, 44, 11, '#ffe9a0', t * 0.4, 1, 0.03);
  ERING(0, -4, 52, 13, '#fff4c8', -t * 0.3 + 1, 1, 0.03);
  ERING(0, -4, 36, 36, '#ffefb0', 0, 1, 0.06, t % (Math.PI * 2), t % (Math.PI * 2) + 2.2);

  // orbes orbitando
  for (let k = 0; k < 7; k++) {
    const a = t * 0.9 + k / 7 * Math.PI * 2;
    const x = Math.cos(a) * 60, y = -4 + Math.sin(a) * 16;
    E(x, y, 2, 2, '#ffffff'); g.globalAlpha = A * 0.4; E(x, y, 4, 4, '#fff0b0'); g.globalAlpha = A;
  }

  if (e.flash > 0) { g.globalAlpha = e.flash * 0.55; E(0, 0, 34, 70, '#ffffff'); }
  g.restore(); g.globalAlpha = 1;
  G = prev;
}

/* ---------------------------------------------------------------------
   OBJETOS DO CENÁRIO
   --------------------------------------------------------------------- */
SPR.lantern = (t, e) => {   // ponto de descanso
  R(-1, -30, 2, 30, '#3a3430'); R(-4, -1, 8, 1, '#2a2420');
  R(-5, -38, 10, 8, '#2a2420'); R(-4, -37, 8, 6, e.lit ? '#ffe9a0' : '#555');
  R(-6, -39, 12, 1, '#3a3430'); R(-3, -41, 6, 2, '#3a3430');
};
ACC.lantern = (t, e) => {
  if (!e.lit) return;
  const f = 0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 5.3);
  G.globalAlpha = f; R(-4, -37, 8, 6, '#ffd36a'); R(-2, -36, 4, 4, '#fff4c0'); G.globalAlpha = 1;
};

SPR.rose = (t, e) => {
  const s = Math.sin(t * 1.5) * 0.15;
  L(0, 0, Math.round(s * 8), -9, '#3a6a2a', 1);
  R(-2 + Math.round(s * 4), -5, 2, 1, '#4a8a3a');
};
ACC.rose = (t) => {
  const s = Math.round(Math.sin(t * 1.5) * 0.15 * 8);
  R(s - 2, -12, 5, 3, '#c8202e'); R(s - 1, -13, 3, 1, '#e83040'); R(s, -12, 1, 1, '#7a0a14');
  G.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2); E(s, -11, 6, 5, '#ff4050'); G.globalAlpha = 1;
};

SPR.door = (t, e) => {   // passagem para um caminho alternativo
  const c = e.dark || '#3a3a42';
  R(-12, -36, 3, 36, c); R(9, -36, 3, 36, c); R(-12, -38, 24, 3, c);
  R(-9, -35, 18, 35, '#0c0c10');
  for (let i = 0; i < 6; i++) R(-8 + ((i * 7 + Math.floor(t * 3)) % 16), -30 + i * 5, 1, 1, '#6a6a7a');
};
ACC.door = (t, e) => {
  G.globalAlpha = 0.15 + 0.1 * Math.sin(t * 2); R(-9, -35, 18, 35, '#a0c8ff'); G.globalAlpha = 1;
};

SPR.sign = () => {
  R(-1, -14, 2, 14, '#5a4a3a'); R(-8, -20, 16, 8, '#7a6448'); R(-8, -20, 16, 1, '#9a8468');
  R(-6, -17, 9, 1, '#3a2a1a'); R(-6, -15, 6, 1, '#3a2a1a');
};

SPR.orb = (t, e) => { G.translate(0, -8 + Math.sin(t * 3) * 2); E(0, 0, 3, 3, '#ffffff'); };
ACC.orb = (t, e) => {
  G.translate(0, -8 + Math.sin(t * 3) * 2);
  const c = e.c || '#ffd86a';
  G.globalAlpha = 0.35; E(0, 0, 6, 6, c); G.globalAlpha = 1; E(0, 0, 2, 2, c); R(-1, -1, 1, 1, '#fff');
};

SPR.heart = (t) => { G.translate(0, -10 + Math.sin(t * 3) * 2); };
ACC.heart = (t) => {
  G.translate(0, -10 + Math.sin(t * 3) * 2);
  const C1 = '#ff4a6a', C2 = '#ff9ab0';
  R(-4, -3, 3, 3, C1); R(1, -3, 3, 3, C1); R(-4, -1, 8, 2, C1); R(-3, 1, 6, 1, C1); R(-2, 2, 4, 1, C1); R(-1, 3, 2, 1, C1);
  R(-3, -2, 1, 1, C2);
  G.globalAlpha = 0.25; E(0, 0, 8, 7, C1); G.globalAlpha = 1;
};

SPR.spring = (t) => {   // nascente
  E(0, -2, 14, 3, '#5a5a62'); E(0, -2, 11, 2, '#3a5a8a');
  R(-1, -16, 2, 14, '#6a8aba');
};
ACC.spring = (t) => {
  for (let i = 0; i < 6; i++) { const y = (t * 30 + i * 6) % 18; R(-1 + Math.sin(i + t) * 2, -18 + y, 2, 2, '#7ac8ff'); }
  G.globalAlpha = 0.3; E(0, -2, 12, 3, '#6ab8ff'); G.globalAlpha = 1;
};

SPR.sprout = (t) => {
  R(-6, -2, 12, 2, '#6a645a');
  const s = Math.sin(t * 2) * 1;
  L(0, -2, s, -9, '#4a8a3a'); E(-2 + s, -9, 2, 1, '#5aa04a'); E(2 + s, -10, 2, 1, '#5aa04a');
};
ACC.sprout = (t) => { G.globalAlpha = 0.2 + 0.1 * Math.sin(t * 3); E(0, -7, 7, 6, '#8aff8a'); G.globalAlpha = 1; };

SPR.house = (t) => {   // casa em ruínas (memória)
  R(-26, -34, 52, 34, '#6a625a'); R(-26, -34, 52, 2, '#857c72');
  POLY([[-30, -34], [0, -52], [18, -42], [12, -34]], '#4a4038');
  R(-18, -26, 10, 10, '#1a1814'); R(-18, -26, 10, 1, '#857c72'); L(-18, -26, -8, -16, '#4a4038');
  R(6, -22, 9, 22, '#2a2420'); R(13, -12, 1, 1, '#c8a060');
  R(20, -34, 6, 12, '#5a524a');
};

SPR.log = () => { E(0, -4, 18, 4, '#4a3a2c'); E(-18, -4, 3, 4, '#6a5a44'); E(-18, -4, 1, 2, '#3a2a1c'); R(-10, -8, 22, 1, '#5a4a38'); };

SPR.web = (t) => {
  G.globalAlpha = 0.5;
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; L(0, -40, Math.cos(a) * 26, -40 + Math.sin(a) * 26, '#e8e8e8'); }
  for (let r = 6; r < 26; r += 6) RING(0, -40, r, '#d8d8d8', 0.3, 1);
  G.globalAlpha = 1;
};

const SPRITE = (kind) => SPR[kind] || SPR.byzobi;

/* ---------------------------------------------------------------------
   RETRATOS (diálogos e HUD)
   --------------------------------------------------------------------- */
const PORTRAIT = {
  CAIOKA: { kind: 'caioka', y: -36, e: () => ({ pose: 'idle', sword: state.sword, armor: state.armor, expr: '' }) },
  DOGEAR: { kind: 'dogear', y: -6, scale: 2, e: () => ({ expr: dlgState.dogExpr || 'happy' }) },
  ET: { kind: 'et', y: -26, e: () => ({}) },
  RUMOUAN: { kind: 'rumouan', y: -40, e: () => ({ expr: dlgState.rumExpr || '' }) },
  JAUGON: { kind: 'jaugon', y: -32, e: () => ({ transformed: dlgState.jaugonDemon }) },
  BIGEOMA: { kind: 'bigeoma', y: -50, e: () => ({}) },
  REFLEXO: { kind: 'reflexo', y: -36, e: () => ({ pose: 'idle' }) },
  ALTAMIR: { kind: 'mage', y: -52, e: () => ({ cast: 0 }) },
};
const dlgState = { dogExpr: 'happy', rumExpr: '', jaugonDemon: false };

function drawPortrait(cv, who, t = now() / 1000) {
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, cv.width, cv.height);
  const p = PORTRAIT[who]; if (!p) return false;
  sbx.clearRect(0, 0, SB, SB);
  const prev = G; G = sbx;
  sbx.save(); sbx.translate(SOX, SOY); SPRITE(p.kind)(t, p.e()); if (ACC[p.kind]) ACC[p.kind](t, p.e()); sbx.restore();
  G = prev;
  const s = p.scale || 1, size = cv.width / s;
  g.fillStyle = '#20202a'; g.fillRect(0, 0, cv.width, cv.height);
  g.drawImage(sbuf, SOX - size / 2, SOY + p.y - size / 2, size, size, 0, 0, cv.width, cv.height);
  return true;
}

/* ---------------------------------------------------------------------
   ÍCONES DAS HABILIDADES (10x10, cada letra é uma cor)
   --------------------------------------------------------------------- */
const ICON_PAL = { q: '#a070ff', X: '#ffffff', g: '#bfbfbf', r: '#ff4a4a', o: '#ff9a3a', y: '#ffd84a', b: '#4aa8ff', c: '#9fe8ff', v: '#6ad86a', p: '#ff8ab8', w: '#c08a5a', k: '#555555' };
const ICONS = {
  golpe:     ['........XX', '.......XXg', '......XXg.', '.....XXg..', '..y.XXg...', '...yXg....', '...wy.....', '..ww.y....', '.ww.......', '..........'],
  rapido:    ['..........', 'cc........', '..cc...XX.', '....cXXg..', 'ccc.XXg...', '...XXg....', 'cc..y.....', '...w......', '..w.......', '..........'],
  carregar:  ['....yy....', '...y..y...', '..y.XX.y..', '.y..XX..y.', '.y.XXXX.y.', '.y..XX..y.', '..y.XX.y..', '...y..y...', '....yy....', '..........'],
  guarda:    ['.XXXXXXXX.', '.XggggggX.', '.XgXXXXgX.', '.XgXggXgX.', '.XgXXXXgX.', '..XgggggX.', '..XXggXX..', '...XggX...', '....XX....', '..........'],
  laser:     ['..........', '.XXX......', 'XrrrXrrrrr', 'XrXrXrrrrr', '.XXX......', '..........', '.XXX......', 'XrrrXrrrrr', 'XrXrXrrrrr', '.XXX......'],
  brasa:     ['....o.....', '...oo..o..', '...oyo.o..', '..oyyoo...', '..oyyyo...', '.oyyXyyo..', '.oyXXXyo..', '.ooyXyoo..', '..ooooo...', '..........'],
  mare:      ['..........', '...bb.....', '..bccb....', '.bc..cb...', 'bc....cb.b', '......bccb', 'b.bb....b.', 'bccbcb.bcb', 'bbbbbbbbbb', '..........'],
  florescer: ['...pp.....', '..pyyp....', '...pp..pp.', '....v.pyyp', '..v.v..pp.', '...vv..v..', '....v.vv..', '....vvv...', '.....v....', '..........'],
  sombra:    ['....qq....', '...q..q...', '..q.kk.q..', '..qkXXkq..', '.qkXqqXkq.', '.qkXqqXkq.', '..qkXXkq..', 'q.q.kk.q.q', '.q.q..q.q.', 'q.q.qq.q.q'],
  fusao:     ['.w......w.', 'ww......ww', 'ww.yyyy.ww', '.wyyXXyyw.', '..yXXXXy..', '..yXXXXy..', '...yXXy...', '....yy....', '..........', '..........'],
};
function iconURL(name) {
  const grid = ICONS[name]; const c = document.createElement('canvas'); c.width = 10; c.height = 10;
  const g = c.getContext('2d');
  grid.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = ICON_PAL[ch] || '#fff'; g.fillRect(x, y, 1, 1); } }));
  return c;
}
