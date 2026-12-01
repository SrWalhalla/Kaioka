'use strict';
/* =====================================================================
   LAÇO PRINCIPAL: atualização, renderização em camadas e inicialização
   Ordem de desenho:
     1. mundo (cenário, entidades, partículas comuns) → buffer
     2. dessaturação do buffer conforme o capítulo
     3. camada colorida (Dogear, olhos, magias, rosas, indicadores)
     4. luzes aditivas, vinheta, lampejos
   ===================================================================== */

const vignetteC = (() => {
  const [c, g] = mkCanvas(W, H);
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  return c;
})();

function updateParticles(dt, t) {
  const k = dt * 60;
  fx.particles = fx.particles.filter((p) => p.life > 0);
  for (const p of fx.particles) {
    p.x += p.vx * k + (p.sway ? Math.sin(t * 2 + p.ph) * p.sway * 0.3 * k : 0);
    p.y += p.vy * k; p.vy += p.g * k; p.life -= k;
  }
}
function drawParticles(g, col) {
  G = g;
  for (const p of fx.particles) {
    if (p.col !== col) continue;
    const a = clamp(p.life / p.max, 0, 1);
    if (p.glow) { g.globalAlpha = a * 0.3; R(p.x - 1, p.y - 1, p.s + 2, p.s + 2, p.c); }
    g.globalAlpha = a;
    R(p.x, p.y, p.s, p.s, p.c);
  }
  g.globalAlpha = 1;
}
function drawFxs(g, col, t) {
  const n = now();
  for (const f of fx.fxs) {
    if (f.col !== col || f.over) continue;
    const p = clamp((n - f.t0) / Math.max(1, f.dur), 0, 1);
    g.save();
    const r = f.draw(g, p, t);
    g.restore(); g.globalAlpha = 1;
    if (r === false || p >= 1) f.over = true;
  }
}
function sweepFxs() {
  fx.fxs = fx.fxs.filter((f) => { if (f.over || now() - f.t0 > f.dur + 50) { f.res(); return false; } return true; });
}

function drawLights(g) {
  if (!fx.lights.length) return;
  g.globalCompositeOperation = 'lighter';
  for (const l of fx.lights) {
    const gr = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
    gr.addColorStop(0, `rgba(${l.c},${l.a})`); gr.addColorStop(1, `rgba(${l.c},0)`);
    g.fillStyle = gr; g.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
  }
  g.globalCompositeOperation = 'source-over';
  fx.lights = [];
}

function render(t, dt) {
  let sx = 0, sy = 0;
  if (fx.shake > 0.3) { sx = Math.round(rand(-1, 1) * fx.shake); sy = Math.round(rand(-1, 1) * fx.shake); fx.shake *= Math.pow(0.88, dt * 60); } else fx.shake = 0;
  const z = cam.zoom;
  const cx = Math.round(cam.x);
  const T = [z, 0, 0, z, cam.zx * (1 - z) + sx, cam.zy * (1 - z) + sy + Math.round(cam.oy)];

  // ---- 1. mundo ----
  wctx.setTransform(1, 0, 0, 1, 0, 0);
  wctx.fillStyle = '#000'; wctx.fillRect(0, 0, W, H);
  wctx.setTransform(...T);
  drawWorldLayers(wctx, t);
  wctx.setTransform(...T); wctx.translate(-cx, 0);
  const list = allEnts();
  drawEntsWorld(wctx, t, list);
  drawParticles(wctx, false);
  drawFxs(wctx, false, t);
  wctx.setTransform(...T);
  drawFront(wctx, t);
  wctx.setTransform(1, 0, 0, 1, 0, 0);

  // ---- 2. dessaturação ----
  const sat = fx.satOver >= 0 ? fx.satOver : fx.sat;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (sat < 0.995 || fx.vibrance) ctx.putImageData(desaturate(wctx.getImageData(0, 0, W, H), sat, fx.vibrance), 0, 0);
  else ctx.drawImage(wbuf, 0, 0);

  // ---- 3. camada colorida ----
  ctx.setTransform(...T); ctx.translate(-cx, 0);
  for (const e of list) if (e.kind === 'lantern' && e.lit) light(e.x, e.y - 34, 46, '255,220,140', 0.45);
  drawEntsAccent(ctx, t, list);
  drawParticles(ctx, true);
  drawFxs(ctx, true, t);
  drawBattleOverlay(ctx, t);
  if (P.fused) light(P.x + P.dx, P.y - 26 + P.dy, 34, '255,230,150', 0.16);
  for (const e of list) if (e.kind === 'angel') light(e.x, e.y - 20, 130, '255,236,190', (0.12 + fx.dark * 0.6) * (e.alpha ?? 1));

  // ---- 4. escuridão, luzes, vinheta, lampejos ----
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (fx.dark > 0) { ctx.fillStyle = `rgba(0,0,12,${fx.dark})`; ctx.fillRect(0, 0, W, H); }
  ctx.setTransform(...T); ctx.translate(-cx, 0);
  drawLights(ctx);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (fx.vignette > 0) { ctx.globalAlpha = fx.vignette * (1 - Math.min(1, sat) * 0.35); ctx.drawImage(vignetteC, 0, 0); ctx.globalAlpha = 1; }
  if (fx.bloom > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,245,220,${fx.bloom * (0.85 + 0.15 * Math.sin(t * 3))})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (fx.flash > 0) { ctx.fillStyle = `rgba(${fx.flashCol},${fx.flash})`; ctx.fillRect(0, 0, W, H); }
  sweepFxs();
}

let lastT = now();
function frame(n) {
  const dt = Math.min(0.05, (n - lastT) / 1000); lastT = n;
  const t = n / 1000;
  try {
    updateExplore(dt);
    if (S.mode === 'battle' && !paused) battleKeys();
    updateTouchVisibility();
    ui.bhud.classList.toggle('locked', !!(B && !B.input));
    if (kHit('KeyM')) { MUSIC.toggleMute(); syncAudioUI(); }
    if (P.fused && Math.random() < 0.7) spawn(1, P.x + P.dx + rand(-10, 10), P.y + P.dy - rand(0, 44), { vx: 0, vy: -0.7, jit: 0.2, life: 26, s: 1, colors: ['#ffe680', '#ffffff', '#ffb0d0', '#9fe8ff'], col: true });
    if (D.vis && !D.fused && D.expr === 'sleep' && Math.random() < 0.02) spawn(1, D.x + 4, D.y - 14, { vx: 0.15, vy: -0.25, jit: 0, life: 60, s: 1, c: '#ffffff', col: true });
    if (S.art && S.art.th.amb) S.art.th.amb(t);
    if (P.trail) { P.hist = (P.hist || []); P.hist.push({ dx: P.dx, dy: P.dy }); if (P.hist.length > 4) P.hist.shift(); } else if (P.hist && P.hist.length) P.hist.shift();
    updateParticles(dt, t);
    render(t, dt);
  } catch (err) { console.error(err); }
  pressed.clear(); ptr.clicked = false;
  requestAnimationFrame(frame);
}

/* ---------------------------------------------------------------------
   TELA INICIAL E INÍCIO DE JOGO
   --------------------------------------------------------------------- */
function resetState() {
  const fresh = {
    lvl: 1, xp: 0, hp: 110, en: 40, sword: 0, armor: false, dogear: false, hearts: 0,
    skills: { golpe: 1, rapido: 1, carregar: 1, guarda: 1, laser: 1, brasa: 0, mare: 0, florescer: 0, sombra: 0 }, laser2: false,
    fusionUnlocked: false, aff: 0, hope: 0, choices: {}, flags: {}, levelId: '1', cpX: 60,
    wins: 0, deaths: 0, perfects: 0, fusions: 0, tipsSeen: {}, kills: 0, finished: false,
  };
  for (const k in state) delete state[k];
  Object.assign(state, fresh);
}

function toTitle() {
  resetState();
  game.classList.remove('colored');
  S.mode = 'title'; S.busy = false;
  loadLevel('1', 70);
  P.pose = 'lying'; D.vis = false;
  cam.x = 0;
  hide(ui.theend); hide(ui.dlg); hide(ui.defeat); hide(ui.xhud); hide(ui.bhud); hide(ui.toast); hide(ui.banner); hide($('#credits')); hide($('#pause')); paused = false;
  fx.dark = 0; fx.satOver = -1; fx.bloom = 0; cam.oy = 0; cam.zoom = 1;
  letterbox(false);
  ui.fade.classList.remove('on', 'white');
  const sv = loadSave();
  const cont = $('#btn-continue');
  if (sv) { cont.textContent = `CONTINUAR · ${CHAPTERS[LEVELS[sv.levelId].ch].label} · Nv.${sv.lvl}`; show(cont); $('#btn-start').classList.remove('primary'); } else { hide(cont); $('#btn-start').classList.add('primary'); }
  show(ui.title);
  MUSIC.play('title', { fade: 1.5 });
}

async function newGame() {
  hide(ui.title);
  resetState();
  S.mode = 'cutscene';
  await fadeTo(true, 500);
  loadLevel('1', 70);
  state.hp = stats().maxHp;
  hide(ui.xhud);
  await banner(CHAPTERS[1].label, CHAPTERS[1].title, CHAPTERS[1].sub, true);
  P.pose = 'lying';
  await SCRIPT.intro();
  S.mode = 'explore'; show(ui.xhud);
  helpTimer = 0; $('#xh-help').style.opacity = '1';
  saveGame();
}

async function continueGame() {
  const sv = loadSave(); if (!sv) return newGame();
  hide(ui.title);
  resetState(); Object.assign(state, sv);
  await fadeTo(true, 400);
  S.mode = 'cutscene';
  loadLevel(sv.levelId, sv.cpX);
  state.hp = stats().maxHp; state.en = 100;
  await fadeTo(false, 700);
  const c = CHAPTERS[LEVELS[sv.levelId].ch];
  await banner(c.label, c.title, 'Você retoma o caminho.', false);
  S.mode = 'explore'; show(ui.xhud);
}

/* ---------------------------------------------------------------------
   PAUSA, VOLUME E RETORNO AO MENU
   --------------------------------------------------------------------- */
let paused = false, pauseFromTitle = false;
function syncAudioUI() {
  $('#vol-music').value = Math.round(MUSIC.vol * 100); $('#vol-music-v').textContent = Math.round(MUSIC.vol * 100) + '%';
  $('#vol-sfx').value = Math.round(MUSIC.sfxVol * 100); $('#vol-sfx-v').textContent = Math.round(MUSIC.sfxVol * 100) + '%';
  $('#btn-mute').textContent = MUSIC.muted ? 'SOM: DESLIGADO' : 'SOM: LIGADO';
}
function openPause(fromTitle = false) {
  if (paused) return;
  if (!fromTitle && !(S.mode === 'explore' || S.mode === 'battle')) return;
  paused = true; pauseFromTitle = fromTitle;
  $('#pause .p-title').textContent = fromTitle ? 'OPÇÕES' : 'PAUSA';
  $('#btn-menu').classList.toggle('hidden', fromTitle);
  $('#btn-resume').textContent = fromTitle ? 'FECHAR' : 'CONTINUAR';
  syncAudioUI(); show($('#pause'));
  if (!fromTitle && S.mode === 'explore' && !S.busy) { S.busy = true; S.pauseLock = true; }
}
function closePause() {
  paused = false; hide($('#pause'));
  if (S.pauseLock) { S.pauseLock = false; S.busy = false; }
}
// Interrompe qualquer roteiro em andamento e volta à tela inicial.
const ABORT = new Error('ABORT');
async function returnToMenu() {
  closePause();
  S.aborting = true;
  await fadeTo(true, 600);
  if (B) { S.ents = S.ents.filter((e) => !e.battle); B.input = false; B = null; }
  actionResolver = null;
  hide(ui.bhud); hide(ui.xhud); hide(ui.dlg); hide(ui.toast); hide(ui.banner); hide($('#credits')); hide(ui.defeat); hide(ui.cmd); tip(null);
  dlgActive = false; dlgAdvance = null; choiceKeys = null;
  cam.oy = 0; cam.zoom = 1; fx.dark = 0; fx.bloom = 0; fx.flash = 0; fx.satOver = -1; fx.vibrance = 0;
  P.fused = false; P.eye = 0; P.dy = 0;
  S.aborting = false;
  toTitle();
}

/* Game Over: o mundo perde a cor devagar antes da tela aparecer */
const DEATH_LINES = [
  'Até quem procura as cores precisa descansar um pouco.',
  'O vazio é paciente. Mas Dogear também é.',
  'Cair não apaga o caminho que já foi andado.',
  'O cinza voltou. Por enquanto.',
  'Às vezes, levantar é a parte mais corajosa.',
];
async function deathSequence() {
  MUSIC.play('gameover', { fade: 1.5, fadeIn: 2 });
  hide(ui.bhud); hide(ui.cmd); tip(null);
  const s0 = fx.satOver >= 0 ? fx.satOver : fx.sat, d0 = fx.dark;
  camZoom(1.25, P.x - cam.x, P.y - 20, 2200);
  await tween(2200, (p) => { fx.satOver = lerp(s0, 0, p); fx.dark = lerp(d0, 0.55, p); if (Math.random() < 0.3) spawn(1, cam.x + rand(0, W), -4, { vx: rand(-0.2, 0.1), vy: 0.35, jit: 0.05, life: 400, s: 1, c: '#bbbbbb', sway: 0.5 }); });
  $('#defeat .d-line').textContent = pick(DEATH_LINES);
}
function deathChoice() {
  return new Promise((res) => {
    show(ui.defeat);
    if (AUTO) return setTimeout(() => res('retry'), 50);
    $('#btn-retry').onclick = () => res('retry');
    $('#btn-quit').onclick = () => res('menu');
  });
}
async function afterDeath() {
  hide(ui.defeat);
  await fadeTo(true, 400);
  fx.dark = 0; fx.satOver = -1; cam.zoom = 1;
}

/* Créditos: sobem suavemente depois do encerramento */
function rollCredits() {
  return new Promise((res) => {
    const c = $('#credits');
    c.classList.remove('fast');
    const roll = c.querySelector('.cr-roll');
    roll.style.animation = 'none'; void roll.offsetWidth; roll.style.animation = '';
    show(c);
    const end = () => { roll.removeEventListener('animationend', end); res(); };
    roll.addEventListener('animationend', end);
    $('#btn-skip').onclick = () => c.classList.add('fast');
    if (AUTO) setTimeout(() => c.classList.add('fast'), 50);
  });
}

/* ---------------------------------------------------------------------
   CONTROLES DE TOQUE
   --------------------------------------------------------------------- */
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
function setupTouch() {
  if (!isTouch) return;
  document.body.classList.add('touch');
  document.querySelectorAll('#touch .tb').forEach((b) => {
    const k = b.dataset.k;
    const down = (e) => {
      e.preventDefault(); e.stopPropagation(); SFX.unlock();
      if (b.dataset.toggle) { keys[k] = !keys[k]; b.classList.toggle('toggled', !!keys[k]); return; }
      keys[k] = true; pressed.add(k); b.classList.add('on');
      if (k === 'Space' || k === 'KeyJ') emitPress('key');
    };
    const up = (e) => { if (b.dataset.toggle) return; e.preventDefault(); keys[k] = false; b.classList.remove('on'); };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });
}
function goFullscreen() {
  if (!isTouch) return;
  try {
    const el = document.documentElement;
    const r = el.requestFullscreen ? el.requestFullscreen() : el.webkitRequestFullscreen && el.webkitRequestFullscreen();
    if (r && r.then) r.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {});
  } catch (e) { /* sem tela cheia: segue normalmente */ }
}
function updateTouchVisibility() {
  if (!isTouch) return;
  const on = S.mode === 'explore' && !S.busy && !paused;
  $('#touch').classList.toggle('hidden', !on);
}

function init() {
  setupTouch();
  $('#btn-start').onclick = () => { SFX.unlock(); goFullscreen(); newGame(); };
  $('#btn-continue').onclick = () => { SFX.unlock(); goFullscreen(); continueGame(); };
  $('#btn-again').onclick = () => toTitle();
  $('#btn-options').onclick = () => { SFX.unlock(); openPause(true); };
  $('#btn-pause').onclick = () => openPause(false);
  $('#btn-resume').onclick = () => closePause();
  $('#btn-menu').onclick = () => returnToMenu();
  $('#btn-mute').onclick = () => { MUSIC.toggleMute(); syncAudioUI(); };
  $('#vol-music').oninput = (e) => { MUSIC.setVolume(e.target.value / 100); syncAudioUI(); };
  $('#vol-sfx').oninput = (e) => { MUSIC.setVolume(undefined, e.target.value / 100); syncAudioUI(); SFX.play('select'); };
  addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') return;
    if (paused) closePause(); else if (!ui.title.classList.contains('hidden')) openPause(true); else openPause(false);
  });
  document.querySelectorAll('button').forEach((b) => b.addEventListener('pointerdown', () => SFX.play('select')));
  // retratos do HUD
  setInterval(() => {
    document.querySelectorAll('.xh-port, .pt-port').forEach((c) => { if (c.offsetParent) drawPortrait(c, 'CAIOKA'); });
  }, 250);
  toTitle();
  requestAnimationFrame(frame);
}

// Ganchos para testes automatizados
window.__CAIOKA = { state, S, P, D, cam, fx, LEVELS, startChapter, loadLevel, runBattle, get B() { return B; }, stats };
init();
