'use strict';
/* =====================================================================
   HISTÓRIA: capítulos, fases, diálogos com escolhas e cutscenes
   ===================================================================== */

/* ---------------------------------------------------------------------
   1. CAPÍTULOS E FASES
   --------------------------------------------------------------------- */
const CHAPTERS = {
  1: { label: 'CAPÍTULO I', acc: '#d8d8d8', acc2: '#6a6a6a', title: 'VALE CINZENTO', sub: 'Onde tudo perdeu a cor.', level: '1' },
  2: { label: 'CAPÍTULO II', acc: '#b9dca8', acc2: '#5a7a54', title: 'FLORESTA SUSSURRANTE', sub: 'As árvores lembram o que você esqueceu.', level: '2' },
  3: { label: 'CAPÍTULO III', acc: '#ecc48c', acc2: '#8a6a48', title: 'RUÍNAS DE GUARUPASES', sub: 'O reino que você chamava de casa.', level: '3' },
  4: { label: 'CAPÍTULO IV', acc: '#9ccaf2', acc2: '#4a6a90', title: 'LAGO DOS ESPELHOS', sub: 'Tudo o que você foi, olhando de volta.', level: '4' },
  5: { label: 'CAPÍTULO V', acc: '#ffd870', acc2: '#a08040', title: 'ESCADARIA DO CÉU', sub: 'Quanto mais alto, mais difícil olhar.', level: '5' },
  6: { label: 'CAPÍTULO FINAL', acc: '#ff8fb4', acc2: '#b05a7a', title: 'CAMPO DE ROSAS', sub: 'Onde a glória encontra o fim.', level: '6' },
};

const LEVELS = {
  '1': { ch: 1, name: 'Vale Cinzento', theme: 'vale', w: 1800, sat: 0, seed: 11, start: 60, events: [
    { type: 'sign', x: 160, label: 'Ler placa', lines: [['NARRADOR', '"Guarupases — 3 léguas." Alguém riscou o nome do reino até a madeira rasgar.']] },
    { type: 'talk', auto: 1, x: 260, id: 'c1_first' },
    { type: 'enc', x: 400, foes: ['byzobi'], tips: ['Observe o ícone acima do inimigo: ele mostra o que fará no próximo turno.', 'Quando ele atacar, aperte ESPAÇO (ou clique) no instante em que o anel se fecha.', 'No Golpe, acerte o tempo de novo para encadear mais cortes.'] },
    { type: 'rose', x: 580, label: 'Olhar a rosa', ph: 24 },
    { type: 'enc', x: 780, foes: ['byzobi', 'arriaga'], tips: ['Clique em um inimigo (ou use ←/→) para escolher o alvo.', 'Inimigos CARREGANDO podem ser interrompidos com Corte Rápido.'] },
    { type: 'lantern', x: 920, label: 'Descansar' },
    { type: 'dogear', auto: 1, x: 1040 },
    { type: 'door', x: 1190, to: '1b', label: 'Trilha estreita' },
    { type: 'enc', x: 1310, foes: ['arriaga', 'arriaga'], tips: ['Concentrar dobra o próximo ataque físico e quebra escudos.'] },
    { type: 'talk', auto: 1, x: 1420, id: 'c1_yellow' },
    { type: 'enc', x: 1530, foes: ['byzobi', 'byzobi', 'arriaga'], tips: ['Contra grupos, o Laser Ocular atravessa todos os inimigos.'] },
    { type: 'lantern', x: 1650, label: 'Descansar' },
    { type: 'boss', auto: 1, x: 1700, id: 'mairac', show: 'mairac', foes: ['mairac'] },
  ] },
  '1b': { ch: 1, name: 'Trilha Estreita', theme: 'vale', w: 720, sat: 0, seed: 12, start: 70, dark: 0.3, events: [
    { type: 'back', x: 36, to: '1', toX: 1190, label: 'Voltar' },
    { type: 'talk', auto: 1, x: 150, id: 'side1' },
    { type: 'enc', x: 380, foes: ['arriaga', 'arriaga', 'arriaga'], sc: 1.15 },
    { type: 'heart', x: 560, consume: 1 },
    { type: 'sign', x: 650, label: 'Ler inscrição', lines: [['NARRADOR', 'Entalhado na pedra: "C. + R." O resto foi apagado pela chuva.'], ['CAIOKA', '...']] },
  ] },
  '2': { ch: 2, name: 'Floresta Sussurrante', theme: 'floresta', w: 2000, sat: 0.15, seed: 21, start: 60, dark: 0.12, events: [
    { type: 'talk', auto: 1, x: 120, id: 'c2_start' },
    { type: 'enc', x: 330, foes: ['byzale'], tips: ['VOADORES recebem menos dano de golpes. Corte Rápido, Laser e magias acertam em cheio.'] },
    { type: 'enc', x: 560, foes: ['cinzal', 'cinzal'], tips: ['Cinzal uiva para fortalecer a matilha. Derrube um antes que isso aconteça.'] },
    { type: 'talk', auto: 1, x: 720, id: 'c2_whisper' },
    { type: 'lantern', x: 860, label: 'Descansar' },
    { type: 'mage', x: 1000, id: 'florescer', label: 'Falar com o mago', ph: 66, consume: 1 },
    { type: 'enc', x: 1180, foes: ['byzale', 'cinzal'], tips: ['Florescer cura 30% e regenera por 3 turnos. Use antes que a vida fique baixa.'] },
    { type: 'door', x: 1300, to: '2b', label: 'Entre as raízes' },
    { type: 'log', x: 1430, label: 'Sentar um pouco' },
    { type: 'enc', x: 1570, foes: ['cinzal', 'byzale', 'cinzal'] },
    { type: 'lantern', x: 1760, label: 'Descansar' },
    { type: 'boss', auto: 1, x: 1810, id: 'vipac', show: 'vipac', foes: ['vipac'] },
  ] },
  '2b': { ch: 2, name: 'Entre as Raízes', theme: 'floresta', w: 720, sat: 0.15, seed: 22, start: 70, dark: 0.35, events: [
    { type: 'back', x: 36, to: '2', toX: 1300, label: 'Voltar' },
    { type: 'enc', x: 380, foes: ['yllim'], tips: ['Yllim abre a boca para engolir: interrompa com Corte Rápido!'] },
    { type: 'heart', x: 560, consume: 1 },
    { type: 'sign', x: 650, label: 'Ler casca', lines: [['NARRADOR', 'Na casca da árvore, duas alturas marcadas a faca. Uma delas parou de crescer.']] },
  ] },
  '3': { ch: 3, name: 'Ruínas de Guarupases', theme: 'ruinas', w: 2100, sat: 0.32, seed: 31, start: 60, events: [
    { type: 'talk', auto: 1, x: 120, id: 'c3_start' },
    { type: 'enc', x: 320, foes: ['sentinela'], tips: ['Sentinela ergue o punho por um turno: cause dano suficiente para quebrar a concentração.'] },
    { type: 'enc', x: 540, foes: ['lamuria', 'arriaga@2.2'], tips: ['Lamúria cura aliados. Brasa (queimadura) IMPEDE curas.'] },
    { type: 'house', x: 720, label: 'Entrar na casa', ph: 56 },
    { type: 'lantern', x: 880, label: 'Descansar' },
    { type: 'enc', x: 1020, foes: ['bigeoma'], id: 'bigeoma' },
    { type: 'mage', x: 1190, id: 'sombra', label: 'Falar com o mago', ph: 66, consume: 1 },
    { type: 'door', x: 1310, to: '3b', label: 'Porão da muralha' },
    { type: 'enc', x: 1460, foes: ['lamuria', 'sentinela', 'lamuria'] },
    { type: 'enc', x: 1690, foes: ['bigeoma', 'arriaga@2.2'] },
    { type: 'lantern', x: 1860, label: 'Descansar' },
    { type: 'boss', auto: 1, x: 1910, id: 'juida', show: 'juida', foes: ['juida'] },
  ] },
  '3b': { ch: 3, name: 'Porão da Muralha', theme: 'ruinas', w: 720, sat: 0.32, seed: 32, start: 70, dark: 0.4, events: [
    { type: 'back', x: 36, to: '3', toX: 1310, label: 'Voltar' },
    { type: 'enc', x: 380, foes: ['bigeoma', 'bigeoma'], sc: 1.1 },
    { type: 'heart', x: 560, consume: 1 },
    { type: 'sign', x: 650, label: 'Ler carta', lines: [['NARRADOR', 'Uma carta sem remetente: "Se um dia você esquecer quem é, procure pelo amarelo."'], ['DOGEAR', 'Amarelo! Eu falei!', { expr: 'happy' }]] },
  ] },
  '4': { ch: 4, name: 'Lago dos Espelhos', theme: 'lago', w: 2000, sat: 0.5, seed: 41, start: 60, dark: 0.1, events: [
    { type: 'talk', auto: 1, x: 120, id: 'c4_start' },
    { type: 'enc', x: 330, foes: ['reflexo'], tips: ['Reflexo IMITA a ação que você fizer neste turno. Guarda faz ele só se proteger; Laser faz ele disparar de volta.'] },
    { type: 'enc', x: 560, foes: ['lamuria@1.5', 'yllim@1.3'] },
    { type: 'talk', auto: 1, x: 720, id: 'c4_dog' },
    { type: 'lantern', x: 860, label: 'Descansar' },
    { type: 'mage', x: 960, id: 'mare', label: 'Falar com o mago', ph: 66, consume: 1 },
    { type: 'enc', x: 1060, foes: ['reflexo', 'lamuria@1.5'], tips: ['Maré quebra o escudo de todos de uma vez. Combine com o Laser.'] },
    { type: 'door', x: 1180, to: '4b', label: 'Ilha de névoa' },
    { type: 'enc', x: 1340, foes: ['yllim@1.4', 'yllim@1.4'] },
    { type: 'log', x: 1480, label: 'Olhar o lago' },
    { type: 'enc', x: 1620, foes: ['reflexo@1.2', 'sentinela@1.4'] },
    { type: 'lantern', x: 1780, label: 'Descansar' },
    { type: 'boss', auto: 1, x: 1830, id: 'jaugon', show: 'jaugon', foes: ['jaugon'] },
  ] },
  '4b': { ch: 4, name: 'Ilha de Névoa', theme: 'lago', w: 720, sat: 0.5, seed: 42, start: 70, dark: 0.3, events: [
    { type: 'back', x: 36, to: '4', toX: 1180, label: 'Voltar' },
    { type: 'enc', x: 380, foes: ['reflexo@1.3', 'reflexo@1.3'] },
    { type: 'heart', x: 560, consume: 1 },
    { type: 'sign', x: 650, label: 'Olhar a água', lines: [['NARRADOR', 'Por um instante, o reflexo mostra Caioka sorrindo ao lado de alguém de cabelos claros.'], ['NARRADOR', 'Depois, só a água.']] },
  ] },
  '5': { ch: 5, name: 'Escadaria do Céu', theme: 'escadaria', w: 2000, sat: 0.72, seed: 51, start: 60, vignette: 0.35, events: [
    { type: 'talk', auto: 1, x: 120, id: 'c5_start' },
    { type: 'enc', x: 330, foes: ['arauto'], tips: ['Arauto fortalece (Hino) e protege (Bênção) aliados. Priorize-o.'] },
    { type: 'enc', x: 560, foes: ['querubim', 'sentinela@1.6'] },
    { type: 'talk', auto: 1, x: 740, id: 'c5_dog' },
    { type: 'lantern', x: 880, label: 'Descansar' },
    { type: 'enc', x: 1040, foes: ['arauto', 'querubim'] },
    { type: 'door', x: 1180, to: '5b', label: 'Ponte de nuvens' },
    { type: 'log', x: 1320, label: 'Olhar as nuvens' },
    { type: 'enc', x: 1460, foes: ['bigeoma@1.7', 'arauto'] },
    { type: 'mage', x: 1560, id: 'laser2', label: 'Falar com o mago', ph: 66, consume: 1 },
    { type: 'lantern', x: 1640, label: 'Descansar' },
    { type: 'enc', x: 1780, foes: ['arauto', 'querubim', 'sentinela@1.6'], tips: ['Os Guardiões do Portão. Use tudo o que aprendeu.'] },
    { type: 'gate', auto: 1, x: 1900 },
  ] },
  '5b': { ch: 5, name: 'Ponte de Nuvens', theme: 'escadaria', w: 720, sat: 0.72, seed: 52, start: 70, vignette: 0.35, events: [
    { type: 'back', x: 36, to: '5', toX: 1180, label: 'Voltar' },
    { type: 'enc', x: 380, foes: ['querubim', 'querubim', 'reflexo@1.5'] },
    { type: 'heart', x: 560, consume: 1 },
    { type: 'sign', x: 650, label: 'Ler pedra', lines: [['NARRADOR', '"Aquilo que se coloca acima de tudo acaba sendo a única coisa que não se pode tocar."']] },
  ] },
  '6': { ch: 6, name: 'Campo de Rosas', theme: 'rosas', w: 1150, sat: 1, seed: 61, start: 50, vignette: 0.25, events: [
    { type: 'talk', auto: 1, x: 150, id: 'c6_walk' },
    { type: 'talk', auto: 1, x: 470, id: 'c6_silence' },
    { type: 'boss', auto: 1, x: 760, id: 'rumouan', show: 'rumouan', foes: ['rumouan'] },
  ] },
};

/* ---------------------------------------------------------------------
   2. DIÁLOGO (com retratos, escolhas e expressões)
   --------------------------------------------------------------------- */
let dlgActive = false, dlgAdvance = null;
addEventListener('keydown', (e) => {
  if (!dlgActive) return;
  if (['Space', 'Enter', 'KeyE', 'KeyJ'].includes(e.code) && !e.repeat && dlgAdvance) dlgAdvance();
  if (/^Digit[1-4]$/.test(e.code) && choiceKeys) choiceKeys(parseInt(e.code.slice(5)) - 1);
});
let choiceKeys = null;

function setExpr(o) {
  if (!o) return;
  if (o.expr) { dlgState.dogExpr = o.expr; D.expr = o.expr; }
  if (o.rum) dlgState.rumExpr = o.rum;
  if (o.cai !== undefined) P.expr = o.cai;
  if (o.pose) P.pose = o.pose;
}

function dialogueLine(who, text, o = {}) {
  return new Promise((res) => {
    setExpr(o);
    const name = who === 'NARRADOR' ? '' : who === 'VOZ' ? '???' : who;
    $('#dlg-name').textContent = name || '·';
    $('#dlg-name').style.visibility = name ? 'visible' : 'hidden';
    const hasPort = drawPortrait($('#dlg-port'), who);
    ui.dlg.classList.toggle('noport', !hasPort);
    ui.dlg.classList.toggle('narrator', who === 'NARRADOR');
    ui.dlg.classList.toggle('whisper', who === 'VOZ');
    $('#dlg-choices').innerHTML = '';
    const textEl = $('#dlg-text');
    textEl.textContent = '';
    ui.dlg.classList.remove('ready');
    let i = 0, done = false;
    const speed = o.slow ? 55 : who === 'VOZ' ? 40 : 24;
    const portT = setInterval(() => { if (hasPort) drawPortrait($('#dlg-port'), who); }, 120);
    const timer = setInterval(() => {
      i++; textEl.textContent = text.slice(0, i);
      if (i % 3 === 0 && text[i] !== ' ') SFX.play('blip');
      if (i >= text.length) finish();
    }, speed * TS);
    function finish() { clearInterval(timer); textEl.textContent = text; done = true; ui.dlg.classList.add('ready'); if (AUTO) setTimeout(adv, 20); }
    function adv() {
      if (!done) { finish(); return; }
      clearInterval(portT);
      ui.dlg.onclick = null; dlgAdvance = null; ui.dlg.classList.remove('ready'); res();
    }
    dlgAdvance = adv;
    ui.dlg.onclick = adv;
  });
}

async function talk(lines) {
  const hadX = !ui.xhud.classList.contains('hidden');
  hide(ui.xhud); hide(ui.prompt);
  dlgActive = true; show(ui.dlg);
  for (const l of lines) {
    if (typeof l === 'function') { hide(ui.dlg); await l(); show(ui.dlg); continue; }
    const [who, text, o] = l;
    await dialogueLine(who, text, o || {});
  }
  hide(ui.dlg); dlgActive = false;
  if (hadX && S.mode === 'explore') show(ui.xhud);
}

// Mostra uma fala e opções. Retorna o índice escolhido.
function choice(who, text, options, o = {}) {
  return new Promise(async (res) => {
    const hadX = !ui.xhud.classList.contains('hidden');
    hide(ui.xhud); dlgActive = true; show(ui.dlg);
    setExpr(o);
    const hasPort = drawPortrait($('#dlg-port'), who);
    ui.dlg.classList.toggle('noport', !hasPort);
    ui.dlg.classList.toggle('narrator', who === 'NARRADOR');
    ui.dlg.classList.remove('whisper', 'ready');
    $('#dlg-name').textContent = who === 'NARRADOR' ? '·' : who; $('#dlg-name').style.visibility = who === 'NARRADOR' ? 'hidden' : 'visible';
    $('#dlg-text').textContent = text;
    const box = $('#dlg-choices'); box.innerHTML = '';
    ui.dlg.onclick = null; dlgAdvance = null;
    const pickIt = (i) => {
      choiceKeys = null; box.innerHTML = ''; hide(ui.dlg); dlgActive = false;
      if (hadX && S.mode === 'explore') show(ui.xhud);
      SFX.play('select'); res(i);
    };
    options.forEach((op, i) => {
      const b = document.createElement('button');
      b.className = 'choice'; b.textContent = `${i + 1}. ${op}`;
      b.onclick = (ev) => { ev.stopPropagation(); pickIt(i); };
      box.appendChild(b);
    });
    choiceKeys = (i) => { if (i < options.length) pickIt(i); };
    if (AUTO) setTimeout(() => pickIt(Math.floor(Math.random() * options.length)), 30);
  });
}

/* ---------------------------------------------------------------------
   3. APRESENTAÇÃO: transições, faixas, banners, câmera
   --------------------------------------------------------------------- */
async function fadeTo(on, ms = 500, white = false) {
  ui.fade.classList.toggle('white', white);
  ui.fade.style.transition = `opacity ${ms * TS}ms linear`;
  ui.fade.classList.toggle('on', on);
  await wait(ms);
}
function letterbox(on) { ui.letterbox.classList.toggle('on', on); if (on) { hide(ui.xhud); hide(ui.prompt); } }

function banner(lvl, name, sub = '', long = false) {
  ui.banner.querySelector('.b-lvl').textContent = lvl;
  ui.banner.querySelector('.b-name').textContent = name;
  ui.banner.querySelector('.b-sub').textContent = sub;
  ui.banner.classList.toggle('long', long);
  ui.banner.style.animation = 'none'; void ui.banner.offsetWidth; ui.banner.style.animation = '';
  show(ui.banner);
  return wait(long ? 4200 : 2800).then(() => hide(ui.banner));
}

function toast(name, line, head = 'NOVO EQUIPAMENTO', icon = null) {
  return new Promise((res) => {
    const ic = ui.toast.querySelector('.t-icon');
    ic.innerHTML = ''; ic.classList.toggle('hidden', !icon);
    if (icon) ic.appendChild(iconURL(icon));
    ui.toast.querySelector('.t-head').textContent = head;
    ui.toast.querySelector('.t-name').textContent = name;
    ui.toast.querySelector('.t-line').textContent = line;
    ui.toast.style.animation = 'none'; void ui.toast.offsetWidth; ui.toast.style.animation = '';
    show(ui.toast);
    SFX.play('pickup');
    const done = () => { clearTimeout(tm); ui.toast.onclick = null; removeEventListener('keydown', kd); hide(ui.toast); res(); };
    const kd = (e) => { if (['Space', 'Enter', 'KeyE'].includes(e.code)) done(); };
    const tm = setTimeout(done, (AUTO ? 30 : 6000) * TS);
    setTimeout(() => addEventListener('keydown', kd), 300 * TS);
    ui.toast.onclick = done;
  });
}

function camPan(toX, ms = 1200) { const x0 = cam.x; const tx = clamp(toX, 0, S.lv.w - W); return tween(ms, (p) => { cam.x = lerp(x0, tx, p); }, easeInOut); }
function camZoom(z, zx, zy, ms = 800) {
  const z0 = cam.zoom, x0 = cam.zx, y0 = cam.zy;
  return tween(ms, (p) => { cam.zoom = lerp(z0, z, p); cam.zx = lerp(x0, zx, p); cam.zy = lerp(y0, zy, p); }, easeInOut);
}
function satTo(v, ms = 1000) { const s0 = fx.satOver >= 0 ? fx.satOver : fx.sat; return tween(ms, (p) => { fx.satOver = lerp(s0, v, p); }); }

async function gearEffect(col = '#ffffff') {
  spawn(24, P.x, P.y - 22, { spread: 14, vx: 0, vy: -1.4, life: 36, s: 2, c: col, col: true });
  ringFx(P.x, P.y - 22, 32, 400, col);
  fx.flashCol = '255,255,255';
  await tween(400, (p) => { fx.flash = 0.5 * (1 - p); });
}

/* ---------------------------------------------------------------------
   4. EVENTOS DO MAPA
   --------------------------------------------------------------------- */
const EVENT = {};

EVENT.talk = async (ev) => { await SCRIPT[ev.id](ev); };
EVENT.sign = async (ev) => { await talk(ev.lines); };

EVENT.lantern = async (ev) => {
  ev.ent.lit = true; ev.done = true; state.flags[ev.key] = 1;
  SFX.play('heal');
  state.hp = stats().maxHp; state.en = 100;
  state.levelId = S.levelId; state.cpX = ev.x;
  spawn(16, ev.x, GY - 34, { spread: 6, vy: -0.6, life: 40, s: 1, c: '#ffe08a', col: true });
  floater(P.x, P.y - 54, 'Vida e energia restauradas', 'heal');
  saveGame();
  updateXHud();
  await wait(500);
};

EVENT.door = async (ev) => {
  await fadeTo(true, 400);
  loadLevel(ev.to);
  await fadeTo(false, 400);
};
EVENT.back = async (ev) => { await fadeTo(true, 400); loadLevel(ev.to, ev.toX + 14); await fadeTo(false, 400); };

EVENT.heart = async (ev) => {
  ev.done = true; state.flags[ev.key] = 1;
  if (ev.ent) ev.ent.vis = false;
  state.hearts++;
  const st = stats(); state.hp = st.maxHp;
  await gearEffect('#ff6a8a');
  await toast('CORAÇÃO DE COR', `Vida máxima +12 (agora ${st.maxHp})`, 'FRAGMENTO ENCONTRADO');
  saveGame();
};

EVENT.orb = async (ev) => { ev.done = true; if (ev.ent) ev.ent.vis = false; state.en = 100; SFX.play('pickup'); floater(P.x, P.y - 50, 'EN cheia', 'en'); };

EVENT.rose = async (ev) => {
  ev.done = true; state.flags[ev.key] = 1;
  await talk([
    ['NARRADOR', 'Entre a grama morta, uma rosa. Vermelha.'],
    ['NARRADOR', 'É a única coisa com cor em todo o vale.'],
    ['CAIOKA', 'Eu já vi rosas assim. Em algum lugar...', { cai: 'sad' }],
  ]);
  const c = await choice('CAIOKA', 'O que fazer com ela?', ['Guardar a rosa.', 'Deixar onde está.']);
  state.choices.rose = c;
  if (c === 0) {
    state.hope++;
    ev.ent.vis = false;
    await talk([['NARRADOR', 'Caioka guarda a rosa junto ao peito. Ela continua vermelha, mesmo ali.'], ['CAIOKA', '...Só por precaução.', { cai: '' }]]);
  } else {
    await talk([['CAIOKA', 'Ela parece melhor aqui do que estaria comigo.', { cai: '' }]]);
  }
  P.expr = '';
};

EVENT.dogear = async () => SCRIPT.meetDogear();
EVENT.house = async (ev) => SCRIPT.house(ev);
EVENT.mage = async (ev) => SCRIPT.mage(ev);
EVENT.log = async (ev) => SCRIPT.contemplate(ev);
EVENT.boss = async (ev) => BOSS[ev.id](ev);
EVENT.gate = async (ev) => SCRIPT.gate(ev);

/* ---------------------------------------------------------------------
   5. ROTEIROS
   --------------------------------------------------------------------- */
const SCRIPT = {};

SCRIPT.intro = async () => {
  P.pose = 'lying';
  const et = ent('et', P.x + 30, GY, { z: 4, shadow: 6, flip: true });
  S.ents.push(et);
  letterbox(true);
  await fadeTo(false, 1200);
  await wait(800);
  await talk([['ET', 'Ei... você finalmente acordou.']]);
  P.pose = 'kneel'; await wait(500); P.pose = 'idle';
  const c = await choice('ET', 'Você lembra do seu nome?', ['Caioka.', '...Não sei.']);
  state.choices.name = c;
  if (c === 0) { state.hope++; await talk([['ET', 'Bom. Então ainda resta alguma coisa.']]); }
  else await talk([['ET', 'Caioka. Seu nome é Caioka. Guarde isso, pelo menos.']]);
  await talk([
    ['ET', 'Use A e D (ou as setas) para caminhar. Clicar e segurar no chão também funciona.'],
    ['ET', 'Quando encontrar algo hostil, você vai lutar. Os inimigos sempre mostram o que vão fazer. Observe.'],
    ['ET', 'E quando atacarem, aperte ESPAÇO no instante do impacto. Assim você esquiva.'],
    ['ET', 'Seu laser não vem da espada, Caioka. Vem dos seus olhos. Do que você ainda consegue enxergar.'],
    ['ET', 'Não sei o que aconteceu com você, Caioka... mas sei que ainda existe um caminho.'],
    ['ET', 'Vá. Talvez, ao final dele, você encontre aquilo que perdeu.'],
  ]);
  await tween(900, (p) => { et.alpha = 1 - p; et.dy = -20 * p; });
  et.vis = false; S.ents = S.ents.filter((e) => e !== et);
  letterbox(false);
};

SCRIPT.c1_first = async () => {
  await talk([['CAIOKA', 'Tudo está tão quieto.'], ['CAIOKA', 'Não lembro de como cheguei aqui. Só lembro de ter caído.']]);
};
SCRIPT.side1 = async () => {
  await talk([['NARRADOR', 'A trilha se fecha entre as pedras. Lá no fundo, algo pulsa.'], ...(state.dogear ? [['DOGEAR', 'Tô sentindo cheiro de coisa boa. E de coisa ruim.', { expr: 'worried' }]] : [])]);
};

SCRIPT.meetDogear = async () => {
  letterbox(true);
  const dx = P.x + 64;
  D.vis = true; D.follow = false; D.x = dx; D.y = GY - 14; D.expr = 'sleep';
  const branch = ent('log', dx, GY, { z: 1 }); S.ents.push(branch);
  await camPan(P.x - 90, 900);
  await talk([['NARRADOR', 'Sobre um galho caído, algo pequeno dorme. Uma cabeça de cachorro. Só a cabeça.']]);
  await wait(600);
  for (let i = 0; i < 6; i++) { if (Math.random() < 0.6) spawn(1, D.x + 4, D.y - 12, { vx: 0.2, vy: -0.3, life: 40, s: 1, c: '#ffffff', col: true }); await wait(120); }
  D.expr = 'normal'; SFX.play('bark');
  await tween(400, (p) => { D.y = GY - 14 - p * 20; });
  await tween(1400, (p) => { D.x = lerp(dx, P.x, p) + Math.sin(p * Math.PI * 4) * 16; D.y = GY - 34 - Math.sin(p * Math.PI * 2) * 14; D.fast = true; });
  D.fast = false; D.expr = 'happy'; D.flip = true;
  await talk([
    ['NARRADOR', 'Ela voa batendo as próprias orelhas. Sem corpo. Sem peso.'],
    ['CAIOKA', '...O que é você?'],
    ['DOGEAR', 'Au! Eu sou Dogear!', { expr: 'bark' }],
    ['DOGEAR', 'Você tem cheiro de tristeza. Posso ir junto?', { expr: 'normal' }],
  ]);
  const c = await choice('CAIOKA', '...', ['Pode vir.', 'Faça o que quiser.', 'Eu ando melhor sozinho.']);
  state.choices.dogear = c;
  if (c === 0) { state.aff += 2; await talk([['DOGEAR', 'Au au! As orelhas giram de tanta alegria!', { expr: 'happy' }]]); }
  else if (c === 1) { state.aff += 1; await talk([['DOGEAR', 'Então eu quero ir!', { expr: 'happy' }]]); }
  else { await talk([['DOGEAR', '...Então eu vou um pouquinho atrás.', { expr: 'sad' }], ['NARRADOR', 'Ele foi. Só que um pouquinho atrás.']]); }
  state.dogear = true; D.follow = true; D.flip = false;
  S.ents = S.ents.filter((e) => e !== branch);
  await gearEffect('#ffd8a0');
  await toast('DOGEAR', 'Ataca sozinho a cada turno, às vezes late para te dar energia e enche o VÍNCULO.', 'NOVO COMPANHEIRO');
  letterbox(false);
};

SCRIPT.c1_yellow = async () => {
  if (!state.dogear) return;
  await talk([
    ['DOGEAR', 'Caioka, por que o mundo é cinza?', { expr: 'normal' }],
    ['CAIOKA', 'Não sei. Acho que sempre foi.'],
    ['DOGEAR', 'Não foi não. Eu lembro do amarelo.', { expr: 'happy' }],
    ['CAIOKA', '...Amarelo.'],
  ]);
};

SCRIPT.c2_start = async () => {
  await talk([
    ['DOGEAR', 'Vaga-lumes! Olha, Caioka, eles brilham verdinho!', { expr: 'happy' }],
    ['CAIOKA', '...Verde.', { cai: '' }],
    ['NARRADOR', 'Pela primeira vez em muito tempo, o mundo mostra uma cor que Caioka não precisou procurar.'],
  ]);
};
SCRIPT.c2_whisper = async () => {
  fx.dark = 0.25;
  await talk([['VOZ', '— Você vai ficar, não vai?', { slow: 1 }]]);
  const c = await choice('CAIOKA', 'A voz parece vir de todas as árvores ao mesmo tempo.', ['Responder: "Eu fiquei."', 'Seguir em silêncio.']);
  state.choices.whisper = c;
  if (c === 0) await talk([['VOZ', '...Ficou?', { slow: 1 }], ['CAIOKA', 'Fiquei. Até não ter mais nada para ficar.'], ['DOGEAR', '...', { expr: 'sad' }]]);
  else { state.hope++; await talk([['NARRADOR', 'Caioka não responde. Dogear pousa no ombro dele, sem dizer nada.'], ['NARRADOR', 'Às vezes, isso basta.']]); }
  fx.dark = S.lv.dark || 0;
};

SCRIPT.contemplate = async (ev) => {
  const n = (state.flags.sits = (state.flags.sits || 0) + 1);
  letterbox(true);
  P.pose = 'sit'; P.expr = 'open';
  D.follow = false;
  await tween(700, (p) => { D.x = lerp(D.x, P.x + 4, p); D.y = lerp(D.y, P.y - 48, p); });
  D.expr = 'sleep';
  await camZoom(1.25, P.x - cam.x, P.y - 30, 1800);
  await wait(4200);                 // silêncio: só o vento
  const lines = {
    '2': [['CAIOKA', '...Faz tempo que eu não paro.'], ['DOGEAR', 'Zzz... amarelo... Zzz...', { expr: 'sleep' }]],
    '4': [['CAIOKA', 'A água devolve tudo. Até o que eu não queria ver.'], ['DOGEAR', 'Ela devolve você também.', { expr: 'normal' }]],
    '5': [['CAIOKA', 'Daqui de cima, o vale parece pequeno.'], ['DOGEAR', 'O vale ficou do mesmo tamanho. Você que cresceu.', { expr: 'happy' }]],
  }[S.lv.ch] || [['CAIOKA', '...']];
  if (!ev.done) await talk(lines);
  ev.done = true;
  await camZoom(1, W / 2, H / 2, 900);
  P.pose = 'idle'; P.expr = ''; D.expr = 'happy'; D.follow = true;
  letterbox(false);
};

SCRIPT.c3_start = async () => {
  await talk([
    ['CAIOKA', 'Guarupases. Eu cresci aqui.'],
    ['DOGEAR', 'Era bonito?', { expr: 'normal' }],
    ['CAIOKA', 'Era barulhento. Cheio de gente. Cheio de... tudo.'],
  ]);
};
SCRIPT.house = async (ev) => {
  ev.done = true; state.flags[ev.key] = 1;
  const c = await choice('CAIOKA', 'A casa ainda está de pé. Mais ou menos.', ['Entrar e lembrar.', 'Ainda não.']);
  state.choices.house = c;
  if (c === 0) {
    state.hope++;
    await fadeTo(true, 500); fx.dark = 0.45; await fadeTo(false, 500);
    await talk([
      ['NARRADOR', 'Uma mesa posta para dois. A poeira cobre as duas cadeiras por igual.'],
      ['CAIOKA', 'Ela sentava ali. Sempre do lado da janela.', { cai: 'sad' }],
      ['CAIOKA', 'Eu achava que se eu deixasse tudo no lugar, ela voltaria.'],
      ['DOGEAR', 'E ela voltou?', { expr: 'sad' }],
      ['CAIOKA', 'Não. Mas eu continuei arrumando a mesa.'],
    ]);
    await fadeTo(true, 500); fx.dark = 0; await fadeTo(false, 500);
    P.expr = '';
  } else await talk([['CAIOKA', 'Ainda não. Talvez na volta.'], ['DOGEAR', 'Tudo bem. A casa espera.', { expr: 'normal' }]]);
};

SCRIPT.c4_start = async () => {
  await talk([
    ['NARRADOR', 'O lago é tão parado que o céu parece ter dois andares.'],
    ['NARRADOR', 'Na água, um Caioka que não sorri acompanha cada passo.'],
    ['DOGEAR', 'Caioka... aquele ali embaixo é você?', { expr: 'worried' }],
    ['CAIOKA', 'Era.'],
  ]);
};
SCRIPT.c4_dog = async () => {
  const c = await choice('DOGEAR', 'Caioka... se você ficar inteiro de novo, ainda vai querer brincar comigo?', ['Claro que vou.', 'Não sei se eu vou ficar inteiro.'], { expr: 'normal' });
  state.choices.whole = c;
  if (c === 0) { state.aff++; await talk([['DOGEAR', 'Promete? Promessa de orelha?', { expr: 'happy' }], ['CAIOKA', '...Promessa de orelha.', { cai: 'smile' }]]); }
  else { state.hope--; await talk([['DOGEAR', 'Então eu brinco com o pedaço que sobrar. Serve.', { expr: 'happy' }], ['CAIOKA', '...', { cai: 'sad' }]]); }
  P.expr = '';
};

SCRIPT.c5_start = async () => {
  await talk([
    ['CAIOKA', 'Ela está lá em cima. Eu sei.'],
    ['DOGEAR', 'Quem?', { expr: 'normal' }],
    ['CAIOKA', 'Rumouan.'],
    ['NARRADOR', 'O nome pesa mais do que a escada inteira.'],
  ]);
};
SCRIPT.c5_dog = async () => {
  const c = await choice('DOGEAR', 'Quando tudo acabar... você ainda vai precisar de mim?', ['Não é questão de precisar. Eu quero você comigo.', 'Espero que não. Você merece descansar.'], { expr: 'sad' });
  state.choices.need = c;
  if (c === 0) { state.aff += 2; await talk([['DOGEAR', '...Minhas orelhas estão quentes.', { expr: 'happy' }]]); }
  else { state.aff++; await talk([['DOGEAR', 'Eu descanso depois. Agora eu sou orelha de trabalho.', { expr: 'determined' }]]); }
};

SCRIPT.gate = async () => {
  letterbox(true);
  await talk([
    ['NARRADOR', 'No topo da escadaria, um portão que não leva a lugar nenhum. Só luz.'],
    ['DOGEAR', 'Do outro lado tem cheiro de flor. Muita flor.', { expr: 'normal' }],
    ['CAIOKA', 'Vamos.'],
  ]);
  await tween(1600, (p) => { P.x += 0.5; fx.flash = p; fx.flashCol = '255,250,235'; });
  await nextChapter(6, true);
};

SCRIPT.c6_walk = async () => {
  await talk([
    ['DOGEAR', 'Caioka... é tudo colorido.', { expr: 'happy' }],
    ['CAIOKA', 'É.'],
    ['DOGEAR', 'Tem vermelho, amarelo, aquele rosa que não tem nome...', { expr: 'happy' }],
  ]);
};
SCRIPT.c6_silence = async () => {
  letterbox(true);
  P.pose = 'idle';
  await camZoom(0.92, W / 2, H / 2, 1200).catch(() => {});
  await camPan(cam.x + 140, 5200);
  await wait(1200);
  await camPan(clamp(P.x - W * 0.42, 0, S.lv.w - W), 1600);
  await camZoom(1, W / 2, H / 2, 800);
  letterbox(false);
};

/* ---------------------------------------------------------------------
   5b. ALTAMIR, O MAGO — concede as magias ao longo da jornada
   --------------------------------------------------------------------- */
const SPELLS = {
  brasa:     { name: 'BRASA', icon: 'brasa', col: '#ff9a3a', rgb: '255,150,60', line: 'Queima o alvo por 3 turnos e IMPEDE que ele se cure. Nascida das cinzas do Vale Cinzento.' },
  florescer: { name: 'FLORESCER', icon: 'florescer', col: '#8aff8a', rgb: '140,255,140', line: 'Cura 30% da vida e regenera por 3 turnos. A teimosia da floresta que se recusa a morrer.' },
  sombra:    { name: 'GRILHÃO DE SOMBRA', icon: 'sombra', col: '#b080ff', rgb: '170,120,255', line: 'Prende o alvo: ele perde a próxima ação e qualquer ataque carregado é cancelado — até os que o Corte Rápido não interrompe. Chefes resistem por 3 turnos.' },
  mare:      { name: 'MARÉ', icon: 'mare', col: '#5ab8ff', rgb: '90,184,255', line: 'Onda do Lago dos Espelhos: atinge todos, quebra escudos e encharca (+20% de dano recebido).' },
  laser2:    { name: 'OLHAR DA AURORA', icon: 'laser', col: '#ffb040', rgb: '255,190,90', line: 'O Laser Ocular evolui: +25% de dano, custa 32 EN e agora QUEBRA escudos.' },
};

async function mageGrant(mage, key) {
  const sp = SPELLS[key];
  mage.rune = sp.col;
  letterbox(true);
  SFX.play('magic');
  // conjuração: o cajado se ergue e um círculo rúnico surge sob Caioka
  const circle = { a: 0, k: 0 };
  const cfx = addFx(4200, (g, p, t) => {
    G = g; const k = circle.k;
    g.globalAlpha = 0.8 * k;
    ERING(P.x, GY - 1, 22 * k, 5 * k, sp.col, 0, 1, 0.03);
    ERING(P.x, GY - 1, 16 * k, 3.5 * k, '#ffffff', 0, 1, 0.05);
    for (let i = 0; i < 8; i++) { const a = t * 1.5 + i / 8 * Math.PI * 2; R(P.x + Math.cos(a) * 19 * k, GY - 1 + Math.sin(a) * 4.3 * k, 2, 1, sp.col); }
    g.globalAlpha = 1;
    light(P.x, GY - 10, 40 * k, sp.rgb, 0.35 * k);
  }, { col: true });
  await tween(900, (p) => { mage.cast = easeOut(p); circle.k = p; });
  // transferência de energia: corrente de partículas do cristal até Caioka
  const cx = mage.x - 12, cy = mage.y - 72;
  SFX.play('charge');
  await tween(1500, (p) => {
    for (let i = 0; i < 3; i++) {
      const q = Math.random();
      const x = lerp(cx, P.x, q), y = lerp(cy, P.y - 30, q) - Math.sin(q * Math.PI) * 26 + rand(-3, 3);
      spawn(1, x, y, { vx: (P.x - cx) * 0.004, vy: 0.2, jit: 0.15, life: 18, s: 2, colors: [sp.col, '#ffffff'], col: true });
    }
    light(cx, cy, 24, sp.rgb, 0.6); P.pose = 'cast'; P.castCol = sp.col;
  });
  // absorção
  SFX.play('heal');
  fx.flash = 0.6; fx.flashCol = sp.rgb;
  spawn(30, P.x, P.y - 24, { spread: 6, vy: -1.2, life: 36, s: 2, colors: [sp.col, '#ffffff'], col: true });
  ringFx(P.x, P.y - 24, 34, 500, sp.col); ringFx(P.x, P.y - 24, 22, 400, '#ffffff');
  await tween(500, (p) => { fx.flash = 0.6 * (1 - p); });
  if (key === 'laser2') state.laser2 = true; else state.skills[key] = 1;
  P.pose = 'idle';
  await tween(500, (p) => { mage.cast = 1 - p; circle.k = 1 - p; });
  await toast(sp.name, sp.line, 'MAGIA DESBLOQUEADA', key === 'laser2' ? 'laser' : sp.icon);
  await cfx;
  letterbox(false);
  saveGame();
}

async function mageLeave(mage) {
  SFX.play('magic');
  await tween(800, (p) => { mage.alpha = 1 - p; mage.dy = -6 * p; if (Math.random() < 0.8) spawn(1, mage.x + rand(-8, 8), mage.y - rand(0, 60), { vx: 0, vy: -1, life: 24, s: 1, c: mage.rune || '#8fe6ff', col: true }); });
  mage.vis = false;
}

SCRIPT.mageFirst = async () => {
  const mage = ent('mage', P.x + 70, GY, { z: 4, shadow: 10, flip: true, alpha: 0 });
  S.ents.push(mage);
  letterbox(true);
  await tween(700, (p) => { mage.alpha = p; });
  await talk([
    ['NARRADOR', 'Das cinzas da teia, alguém aplaude. Devagar.'],
    ['ALTAMIR', 'Nada mal, para quem esqueceu o próprio nome há tão pouco tempo.'],
    ['CAIOKA', 'Quem é você?', { cai: 'determined' }],
    ['ALTAMIR', 'Altamir. Mago, andarilho, colecionador de coisas que ainda brilham.'],
    ['DOGEAR', 'Caioka... ele tá sem camisa.', { expr: 'normal' }],
    ['ALTAMIR', 'Magia de verdade se carrega na pele, pequeno. As runas não gostam de tecido.'],
    ['ALTAMIR', 'Este vale virou cinza. Mas toda cinza já foi fogo um dia. Estenda a mão.'],
  ]);
  P.expr = '';
  await mageGrant(mage, 'brasa');
  await talk([['ALTAMIR', 'Nos veremos onde as árvores sussurram. Não deixe essa brasa apagar.']]);
  await mageLeave(mage);
  S.ents = S.ents.filter((e) => e !== mage);
  letterbox(false);
};

SCRIPT.mage = async (ev) => {
  ev.done = true; state.flags[ev.key] = 1;
  const mage = ev.ent;
  mage.flip = mage.x > P.x;
  letterbox(true);
  const L0 = {
    florescer: async () => {
      await talk([
        ['ALTAMIR', 'As árvores me contaram que você parou para respirar. Bom sinal.'],
        ['CAIOKA', 'Você estava me seguindo?'],
        ['ALTAMIR', 'Eu sigo o que floresce. Ultimamente, tem sido você.'],
      ]);
      const c = await choice('CAIOKA', '...', ['Por que você me ajuda?', 'Só me ensine.']);
      if (c === 0) { state.hope++; await talk([['ALTAMIR', 'Porque alguém me ajudou um dia, numa floresta como esta. E eu nunca agradeci.']]); }
      else await talk([['ALTAMIR', 'Direto. Gosto disso. Então preste atenção nas folhas.']]);
      await talk([['ALTAMIR', 'Esta floresta apodreceu por dentro e, mesmo assim, insiste em brotar. Leve essa teimosia com você.']]);
      await mageGrant(mage, 'florescer');
      await talk([['ALTAMIR', 'Cuidar de si também é lutar, Caioka. Talvez seja a luta mais difícil.']]);
    },
    sombra: async () => {
      await talk([
        ['ALTAMIR', 'Guarupases... Eu conheci esta praça cheia de música.'],
        ['ALTAMIR', 'As sombras daqui guardam tudo o que o reino perdeu. Não fuja delas. Use-as.'],
        ['CAIOKA', 'Sombras não são... ruins?'],
        ['ALTAMIR', 'Sombra é só o lugar onde a luz está esperando para voltar.'],
        ['DOGEAR', 'Eu tenho medo de sombra.', { expr: 'worried' }],
        ['ALTAMIR', 'Então segure firme no seu amigo. É assim que todo mundo atravessa.'],
      ]);
      await mageGrant(mage, 'sombra');
      await talk([['ALTAMIR', 'Há inimigos cuja força não se interrompe com pressa. Prenda-os. Depois, ataque.']]);
    },
    mare: async () => {
      await talk([
        ['DOGEAR', 'Você de novo! Trouxe camisa dessa vez?', { expr: 'happy' }],
        ['ALTAMIR', 'Nunca.'],
        ['ALTAMIR', 'O lago devolve tudo, Caioka. Até a força que você joga nele.'],
        ['ALTAMIR', 'Jaugon espera do outro lado da água. Ele se esconde atrás de muralhas. A maré leva muralhas embora.'],
      ]);
      await mageGrant(mage, 'mare');
      await talk([['ALTAMIR', 'E, quando ele mostrar o que realmente é... confie em quem voa ao seu lado.']]);
    },
    laser2: async () => {
      await talk([
        ['ALTAMIR', 'Daqui em diante, eu não posso subir.'],
        ['CAIOKA', 'Por quê?'],
        ['ALTAMIR', 'Porque a luz lá em cima é dela. E porque esta parte do caminho é só sua.'],
        ['ALTAMIR', 'Mas posso afiar o que você já tem. Seus olhos, Caioka. Eles nunca deixaram de enxergar.'],
      ]);
      await mageGrant(mage, 'laser2');
      const c = await choice('CAIOKA', '...', ['Obrigado, Altamir.', 'Você vai ficar bem?']);
      if (c === 0) await talk([['ALTAMIR', 'Agradeça vivendo. É o único pagamento que eu aceito.']]);
      else { state.hope++; await talk([['ALTAMIR', 'Eu sempre fico. É o meu truque mais antigo.']]); }
      await talk([['ALTAMIR', 'Quando a luz ficar insuportável, lembre: ela não é maior do que você.']]);
    },
  }[ev.id];
  await L0();
  await mageLeave(mage);
  letterbox(false);
};

/* ---------------------------------------------------------------------
   6. CHEFES
   --------------------------------------------------------------------- */
const BOSS = {};

async function bossIntro(ev, lines, subtitle) {
  letterbox(true);
  const boss = ev.ents && ev.ents[0];
  if (boss) await camPan(boss.x - W * 0.55, 1200);
  const def = ENEMY[ev.foes[0]];
  await wait(300);
  fx.shake = 4; SFX.play('boom');
  await banner('CHEFE', def.name.toUpperCase(), subtitle || def.sub || '');
  if (lines) await talk(lines);
  await camPan(P.x - 74, 700);
  letterbox(false);
}

async function chapterReward(fn) { await fadeTo(false, 400); await fn(); }

BOSS.mairac = async (ev) => {
  const m = ev.ents[0];
  m.dy = -70;
  await bossIntro(ev, null);
  letterbox(true);
  await tween(500, (p) => { m.dy = -70 * (1 - easeIn(p)); });
  fx.shake = 6; SFX.play('boom');
  await talk([['DOGEAR', 'Caioka... ela é enorme.', { expr: 'worried' }], ['CAIOKA', 'Fique atrás de mim.', { cai: 'determined' }]]);
  letterbox(false);
  ev.tips = ['Mairac prepara OITO PATAS: interrompa com Corte Rápido!', 'A Teia reduz seu dano físico. A Guarda remove a teia.'];
  ev.after = async () => {
    await fadeTo(false, 400);
    await SCRIPT.mageFirst();
    const a = SWORD_BONUS[0], b = SWORD_BONUS[1];
    state.sword = 1; syncGear(); await gearEffect();
    await toast('ESPADA I', `Ataque +${b - a}. Os fios de Mairac reforçaram a lâmina.`);
    P.pose = 'idle';
    await talk([['DOGEAR', 'A gente conseguiu! Quer dizer... você conseguiu. Eu mordi.', { expr: 'happy' }], ['CAIOKA', 'A gente conseguiu.', { cai: 'smile' }]]);
    P.expr = '';
    await nextChapter(2);
  };
  await encounter(ev, null);
};

BOSS.vipac = async (ev) => {
  await bossIntro(ev, [['DOGEAR', 'Ele tem pedra no lugar do coração!', { expr: 'worried' }], ['CAIOKA', 'Então eu quebro a pedra.', { cai: 'determined' }]]);
  ev.tips = ['A COURAÇA reduz muito o dano: quebre com Concentrar + ataque.', 'A INVESTIDA pode ser interrompida com Corte Rápido.'];
  ev.after = async () => {
    await fadeTo(false, 400);
    P.expr = '';
    const et = ent('et', P.x + 40, GY, { z: 4, shadow: 6, flip: true }); S.ents.push(et);
    letterbox(true);
    await talk([
      ['ET', 'Você chegou até aqui...'],
      ['ET', 'Tenho a sensação de que os próximos serão diferentes.'],
      ['ET', 'Não sei se está mais forte ou apenas mais acostumado à dor.'],
    ]);
    const c = await choice('CAIOKA', '...', ['Estou mais forte.', 'Estou acostumado.']);
    state.choices.pain = c;
    if (c === 0) { state.hope++; await talk([['ET', 'Talvez as duas coisas sejam a mesma. Mas fico feliz em ouvir isso.']]); }
    else await talk([['ET', 'Então que a dor, pelo menos, te ensine a se proteger.']]);
    state.armor = true; syncGear(); await gearEffect('#ff6a5a');
    await toast('ARMADURA SAMURAI', 'Dano recebido −20% (permanente).');
    await talk([['ET', 'Continue, Caioka. Ainda falta muito para o fim.']]);
    await tween(900, (p) => { et.alpha = 1 - p; et.dy = -20 * p; });
    S.ents = S.ents.filter((e) => e !== et);
    letterbox(false);
    await nextChapter(3);
  };
  await encounter(ev, null);
};

BOSS.juida = async (ev) => {
  await bossIntro(ev, [['NARRADOR', 'Uma máscara branca flutua sobre o que restou da praça. Por trás dela, nada.'], ['DOGEAR', 'Ela não tem rosto, Caioka...', { expr: 'worried' }], ['CAIOKA', 'Tem sim. Só não é dela.']]);
  ev.tips = ['Juidá se cura com ABSORVER. Mantenha-a queimando com Brasa.', 'MARÉ NEGRA pode ser interrompida com Corte Rápido.'];
  ev.after = async () => {
    await fadeTo(false, 400);
    state.sword = 2; syncGear(); await gearEffect('#ffd84a');
    await toast('ESPADA II', `Ataque +${SWORD_BONUS[2] - SWORD_BONUS[1]}. A lâmina agora brilha sozinha.`);
    await talk([['DOGEAR', 'Você tá sorrindo?', { expr: 'normal' }], ['CAIOKA', 'Não.', { cai: 'smile' }], ['DOGEAR', 'Tava sim.', { expr: 'happy' }]]);
    P.expr = '';
    await nextChapter(4);
  };
  await encounter(ev, null);
};

BOSS.jaugon = async (ev) => {
  dlgState.jaugonDemon = false;
  await bossIntro(ev, [
    ['JAUGON', 'Então é você...'],
    ['JAUGON', 'Depois de tudo, ainda insiste em continuar?'],
    ['JAUGON', 'Fui eu quem deu início ao seu fim, Caioka. E agora você veio até mim?'],
  ]);
  letterbox(true);
  const c = await choice('CAIOKA', '...', ['Eu vim terminar isso.', 'Eu não sei por que vim.']);
  state.choices.jaugon = c;
  if (c === 0) await talk([['JAUGON', 'Terminar? Olhe para você. Não restou quase nada.']]);
  else { state.hope--; await talk([['JAUGON', 'Ninguém sabe. É por isso que todos voltam para mim.'], ['JAUGON', 'Olhe para você. Não restou quase nada.']]); }
  await talk([['JAUGON', 'Vamos terminar o que começou.']]);
  letterbox(false);
  ev.tips = ['Jaugon troca de postura. Observe cada intenção.', 'Lembre-se: Guarda + esquiva perfeita = contra-ataque.'];
  ev.opts = {
    noDeath: true,
    onPlayerTurn: async (B) => {
      const j = B.foes.find((f) => f.kind === 'jaugon');
      if (!state.fusionUnlocked && j && j.demon && (B.hp < stats().maxHp * 0.6 || j.hp < j.max * 0.38 || B.round > 12)) await STORY.fusionFirst(B);
    },
  };
  ev.tipLose = 'Jaugon se transforma na metade da vida. Use Brasa e guarde energia para o Laser.';
  ev.after = async () => {
    await fadeTo(false, 400);
    letterbox(true);
    await talk([
      ['NARRADOR', 'Jaugon se desfaz em fumaça. Antes de sumir, ele olha para Caioka quase com alívio.'],
      ['JAUGON', 'Então... ainda restava alguma coisa.'],
      ['DOGEAR', 'Zzz... que cansaço bom...', { expr: 'sleep' }],
      ['CAIOKA', 'Obrigado, Dogear.', { cai: 'smile' }],
    ]);
    P.expr = ''; D.expr = 'happy';
    letterbox(false);
    await nextChapter(5);
  };
  await encounter(ev, null);
};

BOSS.rumouan = async (ev) => {
  const r = ev.ents[0];
  r.flip = true; r.expr = '';
  letterbox(true);
  await camPan(r.x - W * 0.55, 1600);
  await wait(800);
  await talk([['NARRADOR', 'No centro do campo, de costas, uma mulher de cabelos longos e loiros.'], ['NARRADOR', 'O vento passa por ela sem mexer um fio.']]);
  r.flip = true;
  await camPan(P.x - 70, 1000);
  await tween(1400, (p) => { P.pose = 'walk'; P.x += 0.45; P.wp += 0.18; });
  P.pose = 'idle';
  dlgState.rumExpr = '';
  await talk([
    ['RUMOUAN', 'Você realmente veio até aqui...'],
    ['RUMOUAN', 'Por um momento, achei que poderíamos ser diferentes. Achei que finalmente alguém ficaria.'],
    ['RUMOUAN', 'Mas você sabe como terminou.'],
    ['RUMOUAN', 'Eu te feri... e, mesmo assim, você continua.'],
  ]);
  const c = await choice('RUMOUAN', 'Diga, Caioka... ainda existe alguma coisa aí dentro?', ['Existe.', 'Eu vim descobrir.']);
  state.choices.inside = c;
  if (c === 0) { state.hope++; await talk([['RUMOUAN', 'Então me mostre.']]); }
  else await talk([['RUMOUAN', 'Corajoso. Ou perdido. Com você nunca soube a diferença.'], ['RUMOUAN', 'Então me mostre.']]);
  fx.shake = 4; SFX.play('boom');
  await banner('CHEFE FINAL', 'RUMOUAN', 'Aquela que Não Ficou', false);
  letterbox(false);
  ev.tips = ['ESPELHO FRIO reflete magias e o laser. Use golpes enquanto ele estiver ativo.', 'PROMESSA pode ser interrompida com Corte Rápido.'];
  ev.tipLose = 'Rumouan reflete magia com o Espelho Frio. O Anjo da Glória carrega um golpe enorme: cause dano para quebrá-lo ou use a Guarda.';
  ev.opts = {};
  ev.after = () => SCRIPT.ending();
  await encounter(ev, null);
};

/* ---------------------------------------------------------------------
   7. CUTSCENES DE COMBATE
   --------------------------------------------------------------------- */
const STORY = {};

STORY.jaugonTransform = async (f, B) => {
  f.demon = true; f.charging = null; f.shield = 0;
  B.input = false;
  hide(ui.bhud); letterbox(true);
  log('');
  await talk([['JAUGON', 'Você acha que isso é tudo o que eu sou?']]);
  SFX.play('boom');
  await tween(1200, (p) => {
    fx.shake = 2 + 4 * p; f.ent.flash = (Math.floor(p * 16) % 2) * 0.85;
    if (Math.random() < 0.7) spawn(1, f.ent.x + rand(-16, 16), f.ent.y - rand(0, 50), { vx: 0, vy: -1.3, life: 26, s: 2, c: Math.random() < 0.5 ? '#222' : '#e8e8e8' });
    fx.dark = 0.4 * p;
  });
  f.ent.transformed = true; f.ent.shadow = 14; f.ent.flash = 0; dlgState.jaugonDemon = true;
  fx.flash = 1; fx.flashCol = '255,255,255'; fx.shake = 10;
  spawn(30, f.ent.x, f.ent.y - 30, { spread: 20, vx: 0, vy: -1.6, life: 40, s: 3, colors: ['#ffffff', '#222222'] });
  await tween(550, (p) => { fx.flash = 1 - p; });
  f.atk *= 1.2; f.defv += 2;
  await banner('FORMA DEMONÍACA', 'JAUGON', 'O que sobra quando a raiva fica sozinha');
  fx.dark = 0.2;
  f.intent = f.def.ai(f, B);
  letterbox(false); show(ui.bhud);
  updateBHud();
};

STORY.fusionFirst = async (B) => {
  B.input = false;
  hide(ui.bhud); letterbox(true);
  const j = B.foes.find((f) => !f.dead);
  await talk([
    ['JAUGON', 'É isso. É assim que você termina. Sozinho.'],
    ['DOGEAR', 'Ele não tá sozinho!', { expr: 'determined' }],
    ['DOGEAR', 'Caioka! Me deixa ajudar de verdade!', { expr: 'determined' }],
    ['CAIOKA', 'Dogear, você é pequeno demais para—'],
    ['DOGEAR', 'Eu sou pequeno. Mas eu guardei todas as cores que você deixou cair pelo caminho.', { expr: 'normal' }],
    ['DOGEAR', 'O vermelho da rosa. O verde dos vaga-lumes. O azul da água. Tá tudo aqui dentro.', { expr: 'happy' }],
  ]);
  const c = await choice('DOGEAR', 'Confia em mim?', ['Confio.', 'Tenho medo... mas confio.'], { expr: 'normal' });
  state.choices.trust = c;
  await talk([[c === 0 ? 'DOGEAR' : 'DOGEAR', c === 0 ? 'Então segura firme!' : 'Medo é só coragem que ainda não secou. Segura!', { expr: 'determined' }]]);
  state.fusionUnlocked = true;
  B.firstFusion = true; B.bond = 100;
  letterbox(false);
  await ACT.fusao();
  B.firstFusion = false;
  await toast('ULTIMATE SUPREMA', 'Durante a fusão: Uivo da Aurora. Dano enorme em todos. Encerra a fusão (Caioka fica exausto e Dogear dorme).', 'FUSÃO DESBLOQUEADA');
  show(ui.bhud);
  updateBHud();
};

const HOLY = ['#ffffff', '#fff2c0', '#ffd86a'];

// FUSÃO CELESTIAL: Dogear se torna receptáculo de luz e se une a Caioka
STORY.fusionCutscene = async (long) => {
  B.input = false;
  hide(ui.bhud); letterbox(true);
  MUSIC.play('gloria', { fade: 1.2, fadeIn: 1.5, transpose: -2 });
  D.vis = true; D.follow = false; D.expr = 'determined';
  const sx = D.x, sy = D.y, d0 = fx.dark;
  // 1. o mundo escurece e Dogear se posiciona diante de Caioka, brilhando
  await tween(long ? 900 : 450, (p) => {
    D.x = lerp(sx, P.x + 14, easeOut(p)); D.y = lerp(sy, P.y - 36, easeOut(p));
    fx.dark = lerp(d0, 0.55, p); light(D.x, D.y - 6, 10 + 20 * p, '255,235,170', 0.6 * p);
  });
  camZoom(long ? 1.55 : 1.3, P.x - cam.x, P.y - 30, long ? 1000 : 450);
  if (long) await talk([['DOGEAR', 'Eu sou o receptáculo. Você é a luz. Agora!', { expr: 'determined' }]]);
  // 2. coluna de luz desce do céu sobre os dois
  SFX.play('holy');
  const col = { w: 0, a: 0 };
  const colFx = addFx(long ? 4600 : 2600, (g, p, t) => {
    G = g;
    const w = col.w;
    g.globalAlpha = col.a * 0.25; R(P.x - w * 1.8, 0, w * 3.6, GY, '#fff2c0');
    g.globalAlpha = col.a * 0.55; R(P.x - w, 0, w * 2, GY, '#fff8e0');
    g.globalAlpha = col.a; R(P.x - w * 0.3, 0, Math.max(1, w * 0.6), GY, '#ffffff');
    g.globalAlpha = col.a * 0.8; ERING(P.x, GY - 1, w * 2.4, w * 0.5, '#ffd86a', 0, 1, 0.05);
    g.globalAlpha = 1;
    light(P.x, P.y - 30, 30 + w * 3, '255,240,200', 0.5 * col.a);
    if (Math.random() < 0.5 * col.a) spawn(1, P.x + rand(-30, 30), -2, { vx: rand(-0.2, 0.2), vy: 0.6, jit: 0.1, life: 160, s: 2, c: '#ffffff', col: true, sway: 0.8 });
  }, { col: true });
  await tween(long ? 900 : 500, (p) => { col.w = 14 * easeOut(p); col.a = p; });
  // 3. Dogear gira e se funde, deixando um rastro dourado
  SFX.play('fusion');
  await tween(long ? 2000 : 1100, (p) => {
    const a = p * Math.PI * (long ? 7 : 5), r = 24 * (1 - easeIn(p)) + 1;
    D.x = P.x + Math.cos(a) * r; D.y = P.y - 28 + Math.sin(a) * r * 0.5; D.fast = true;
    spawn(2, D.x, D.y - 6, { vx: 0, vy: 0, jit: 0.25, life: 22, s: 2, colors: HOLY, col: true });
    fx.shake = 2 * p; P.pose = 'charge'; P.buff = p;
    fx.satOver = lerp(fx.sat, 1, p);
  });
  // 4. explosão de luz: Caioka renasce com asas e auréola
  D.vis = false; D.fast = false;
  P.fused = true; P.wingOpen = 0; P.pose = 'idle'; P.buff = 0;
  fx.flash = 1; fx.flashCol = '255,250,232'; fx.shake = 10;
  SFX.play('boom');
  spawn(46, P.x, P.y - 28, { spread: 4, life: 46, s: 2, colors: HOLY, col: true });
  for (let i = 0; i < 3; i++) ringFx(P.x, P.y - 28, 36 + i * 18, 700 + i * 220, HOLY[i]);
  await tween(700, (p) => { fx.flash = 1 - p; });
  // 5. as asas se abrem devagar, penas caem
  await tween(long ? 1300 : 700, (p) => {
    P.wingOpen = easeBack(p); P.dy = -4 * Math.sin(p * Math.PI);
    if (Math.random() < 0.6) spawn(1, P.x + rand(-26, 10), P.y - rand(20, 50), { vx: rand(-0.4, 0.2), vy: 0.3, jit: 0.1, life: 90, s: 2, c: '#ffffff', col: true, sway: 0.8 });
  });
  P.wingOpen = 1; P.dy = 0;
  await tween(500, (p) => { col.a = 1 - p; fx.dark = lerp(0.55, d0, p); });
  if (long) await banner('FUSÃO CELESTIAL', 'CAIOKA & DOGEAR', 'Toda cor perdida, guardada num só coração', true);
  else await wait(300);
  camZoom(1, W / 2, H / 2, 600);
  fx.satOver = Math.max(fx.sat, 0.8);
  letterbox(false); show(ui.bhud);
};

// ULTIMATE SUPREMA — UIVO DA AURORA: laser celestial branco e dourado
STORY.supremeCutscene = async (target) => {
  hide(ui.bhud); letterbox(true);
  const d0 = fx.dark;
  await camZoom(1.25, P.x - cam.x + 50, P.y - 40, 600);
  SFX.play('holy');
  // 1. ascensão e carregamento: círculos sagrados diante dos olhos, luz convergindo
  const ch = { k: 0 };
  const ex = () => P.x + 5, ey = () => P.y - 34 + P.dy;
  const chargeFx = addFx(3200, (g, p, t) => {
    G = g; const k = ch.k; if (k <= 0) return;
    const x = ex() + 9, y = ey();
    g.globalAlpha = 0.9 * k;
    ERING(x, y, 4 + 9 * k, 11 * k, '#ffd86a', 0, 1, 0.05);
    ERING(x, y, 2 + 6 * k, 7 * k, '#ffffff', 0, 1, 0.07);
    for (let i = 0; i < 6; i++) { const a = t * 3 + i / 6 * Math.PI * 2; R(x + Math.cos(a) * 3 * k, y + Math.sin(a) * 10 * k, 1, 2, '#fff2c0'); }
    for (let i = 0; i < 4; i++) { const a = -t * 2 + i / 4 * Math.PI * 2; R(x + 7 * k + Math.cos(a) * 2, y + Math.sin(a) * 6 * k, 1, 1, '#ffd86a'); }
    g.globalAlpha = 0.5 * k; E(x, y, 3 + 3 * k, 3 + 3 * k, '#ffffff');
    g.globalAlpha = 1;
    light(x, y, 20 + 40 * k, '255,236,180', 0.6 * k);
  }, { col: true });
  SFX.play('charge');
  await tween(1500, (p) => {
    P.dy = -16 * easeOut(p); P.eye = p; ch.k = easeOut(p); fx.dark = lerp(d0, 0.5, p);
    for (let i = 0; i < 2; i++) { const a = rand(0, 6.28), r = rand(40, 90); spawn(1, ex() + Math.cos(a) * r, ey() + Math.sin(a) * r, { vx: -Math.cos(a) * r / 24, vy: -Math.sin(a) * r / 24, jit: 0, life: 24, s: 1, colors: HOLY, col: true }); }
    fx.shake = 1.5 * p;
  });
  banner('ULTIMATE SUPREMA', 'UIVO DA AURORA', '');
  SFX.play('bark'); await wait(350);
  // 2. disparo: núcleo branco concentrado, bordas douradas pulsando
  SFX.play('laser'); SFX.play('boom');
  const x0 = ex() + 9, y0 = ey();
  const beam = { len: 0, a: 1, th: 0 };
  const endX = cam.x + W + 30;
  const beamFx = addFx(2400, (g, p, t) => {
    G = g; const L0 = beam.len, th = beam.th; if (L0 <= 0) return;
    const fl = Math.sin(t * 50) * 1;
    g.globalAlpha = beam.a * 0.25; R(x0, y0 - th * 2.4 - fl, L0, th * 4.8 + fl * 2, '#ffd86a');
    g.globalAlpha = beam.a * 0.7; R(x0, y0 - th * 1.3, L0, th * 2.6, '#ffe7a0');
    g.globalAlpha = beam.a; R(x0, y0 - th * 0.7, L0, th * 1.4, '#fffaf0'); R(x0, y0 - 1, L0, 2, '#ffffff');
    g.globalAlpha = beam.a * 0.9;
    for (let i = 0; i < L0; i += 7) { const o = ((i / 7 + Math.floor(t * 40)) % 3) - 1; R(x0 + i, y0 - th * 1.4 - 1 + o, 3, 1, '#ffd86a'); R(x0 + i + 3, y0 + th * 1.4 + o, 3, 1, '#ffd86a'); }
    g.globalAlpha = beam.a; E(x0, y0, th * 1.6 + fl, th * 1.6 + fl, '#ffffff');
    g.globalAlpha = 1;
    for (let i = 0; i < L0; i += 40) light(x0 + i, y0, 34, '255,240,200', 0.22 * beam.a);
  }, { col: true });
  ch.k = 0;
  fx.flash = 0.75; fx.flashCol = '255,248,225';
  await tween(260, (p) => { beam.len = (endX - x0) * easeOut(p); beam.th = 2 + 4 * p; fx.flash = 0.75 * (1 - p); fx.shake = 9; });
  // 3. impacto grandioso: cruz de luz, anéis e penas
  for (const f of B.alive()) {
    const fxp = f.ent.x, fyp = foeMid(f);
    addFx(1400, (g, p) => {
      G = g; const k = Math.sin(Math.PI * Math.min(1, p * 1.3));
      g.globalAlpha = k; R(fxp - 50 * k, fyp - 1, 100 * k, 3, '#ffffff'); R(fxp - 1, fyp - 60 * k, 3, 120 * k, '#ffffff');
      g.globalAlpha = k * 0.5; R(fxp - 30 * k, fyp - 4, 60 * k, 9, '#ffe7a0'); R(fxp - 4, fyp - 36 * k, 9, 72 * k, '#ffe7a0');
      g.globalAlpha = 1 - p; RING(fxp, fyp, 10 + p * 60, '#ffd86a', 0.1); RING(fxp, fyp, 6 + p * 40, '#ffffff', 0.14);
      g.globalAlpha = 1;
      light(fxp, fyp, 70, '255,240,200', 0.5 * k);
    }, { col: true });
    spawn(26, fxp, fyp, { spread: 8, life: 60, s: 2, colors: HOLY, col: true, sway: 0.6 });
    hitStop(60);
  }
  await tween(1000, () => { fx.shake = 7; beam.th = 6 + Math.sin(now() / 40); if (Math.random() < 0.7) spawn(1, rand(x0, endX), y0 + rand(-8, 8), { vx: rand(0.5, 2), vy: rand(-0.6, 0.6), life: 26, s: 1, colors: HOLY, col: true }); });
  await tween(500, (p) => { beam.a = 1 - p; beam.th = 6 * (1 - p) + 1; P.dy = -16 * (1 - p); fx.dark = lerp(0.5, d0, p); });
  beam.len = 0;
  await Promise.all([beamFx, chargeFx]);
  P.dy = 0; P.eye = 0;
  await camZoom(1, W / 2, H / 2, 500);
  fx.satOver = -1;
  letterbox(false); show(ui.bhud);
};

STORY.rumouanAscend = async (f, B) => {
  f.dead = true; f.gone = true; f.charging = null;
  B.input = false;
  hide(ui.bhud); letterbox(true);
  f.ent.expr = 'cry';
  await talk([
    ['RUMOUAN', 'Você não entende.', { rum: '' }],
    ['RUMOUAN', 'Eu não sou só isso. Nunca fui.'],
    ['RUMOUAN', 'Eu sou tudo o que você colocou acima de si mesmo.'],
    ['RUMOUAN', 'Cada noite que você me esperou. Cada desculpa que você inventou por mim.'],
    ['RUMOUAN', 'Você me fez grande demais, Caioka. Agora, olhe.'],
  ]);
  SFX.play('holy');
  MUSIC.play('gloria', { fade: 2.5, fadeIn: 2 }); B.angelPhase = true;
  await tween(1800, (p) => {
    f.ent.dy = -40 * easeIn(p); f.ent.flash = p;
    fx.flash = p * 0.9; fx.flashCol = '255,250,230'; fx.shake = 3 * p;
    light(f.ent.x, f.ent.y - 30 + f.ent.dy, 30 + p * 120, '255,240,200', p);
    if (Math.random() < 0.9) spawn(2, f.ent.x + rand(-30, 30), f.ent.y - rand(0, 80), { vx: 0, vy: -1.5, life: 30, s: 2, colors: ['#ffffff', '#ffe08a'], col: true });
  });
  f.ent.vis = false;
  B.opts.retryFoes = ['angel'];
  const a = makeFoe('angel'); a.uid = ++B.uid;
  B.foes.push(a); S.ents.push(a.ent);
  layoutFoes(true);
  a.ent.alpha = 0; a.intent = a.def.ai(a, B);
  SFX.play('boom'); fx.shake = 12;
  await tween(1200, (p) => { fx.flash = 0.9 * (1 - p); a.ent.alpha = p; fx.bloom = 0.5 * (1 - p) + 0.05; fx.dark = 0.38 * p; });
  fx.bloom = 0.05;
  await banner('SEGUNDA FORMA', 'ANJO DA GLÓRIA', 'Aquilo que não se pode olhar de frente', true);
  await talk([
    ['DOGEAR', 'Caioka... eu não consigo olhar pra ela!', { expr: 'worried' }],
    ['CAIOKA', 'Então não olhe para ela. Olhe para mim.', { cai: 'determined' }],
  ]);
  P.expr = '';
  letterbox(false); show(ui.bhud);
  tip('GLÓRIA carrega por 2 turnos: cause dano suficiente para quebrá-la ou prepare a Guarda.');
  updateBHud();
  return true;
};

STORY.angelFall = async (f, B) => {
  B.input = false;
  hide(ui.bhud); letterbox(true);
  SFX.play('boom');
  await tween(2400, (p) => {
    f.ent.flash = Math.floor(p * 12) % 2 ? 0.8 : 0.2; fx.shake = 4 * (1 - p);
    f.ent.alpha = 1 - easeIn(p); fx.bloom = 0.4 * Math.sin(p * Math.PI);
    if (Math.random() < 0.95) spawn(3, f.ent.x + rand(-80, 80), f.ent.y + rand(-70, 60), { vx: rand(-1.2, -0.2), vy: rand(-0.6, 0.6), life: 160, s: 2, colors: FLOWER_COLS, col: true, sway: 1 });
  });
  f.ent.vis = false; fx.bloom = 0; fx.dark = 0;
  await wait(600);
};

STORY.angelHp = async (f, B) => {
  if (f.prompted || f.hp > f.max * 0.3) return;
  f.prompted = true;
  if (!state.fusionUnlocked || B.fusionUsed || B.dogKO || B.fused) return;
  B.input = false;
  hide(ui.bhud);
  await talk([['DOGEAR', 'Agora, Caioka! Junto! Do jeito que só a gente sabe!', { expr: 'determined' }]]);
  B.bond = 100;
  show(ui.bhud); updateBHud();
};

/* ---------------------------------------------------------------------
   8. ENCERRAMENTO NO CAMPO DE ROSAS
   --------------------------------------------------------------------- */
SCRIPT.ending = async () => {
  hide(ui.xhud); letterbox(true);
  MUSIC.play('ending', { fade: 3, fadeIn: 4 });
  await fadeTo(true, 10);
  const angelGone = ent('rumouan', P.x + 90, GY, { flip: true, z: 3, shadow: 9, scale: 1.15, pose: 'kneel', expr: 'cry' });
  S.ents.push(angelGone);
  P.pose = 'idle'; D.vis = true; D.follow = true; D.expr = 'sad';
  fx.satOver = 0.4; fx.bloom = 0; fx.dark = 0;
  cam.x = clamp(P.x - 110, 0, S.lv.w - W);
  await fadeTo(false, 1800);
  for (let i = 0; i < 40; i++) spawn(1, angelGone.x + rand(-40, 40), rand(20, 120), { vx: rand(-0.4, 0.4), vy: 0.4, life: 200, s: 2, colors: [pick(FLOWER_COLS)], col: true, sway: 1 });
  await talk([
    ['NARRADOR', 'A luz se desfaz em pétalas. No meio das rosas, só uma mulher ajoelhada.'],
    ['RUMOUAN', '...Por quê? Por que você não desistiu?', { rum: 'cry' }],
    ['CAIOKA', 'Acabou...'],
    ['CAIOKA', 'Passei tanto tempo tentando encontrar algo que nem sabia explicar.'],
    ['CAIOKA', 'Talvez eu nunca volte a ser quem era.'],
    ['CAIOKA', 'Mas... ainda sou eu.'],
  ]);
  const c = await choice('RUMOUAN', 'E eu? O que eu sou para você agora?', ['Eu te perdoo.', 'Alguém que eu precisava deixar ir.', 'Alguém que me ensinou a sentir. Obrigado.'], { rum: 'cry' });
  state.choices.final = c;
  const replies = [
    [['RUMOUAN', 'Perdoar não apaga nada.', { rum: '' }], ['CAIOKA', 'Não. Mas me deixa andar sem carregar.'], ['RUMOUAN', '...Então ande leve, Caioka.', { rum: 'soft' }]],
    [['RUMOUAN', 'Deixar ir... Você sempre segurou tudo com tanta força.', { rum: 'cry' }], ['CAIOKA', 'Eu sei. Por isso doeu tanto soltar.'], ['RUMOUAN', 'Obrigada por soltar.', { rum: 'soft' }]],
    [['RUMOUAN', 'Mesmo depois de tudo?', { rum: 'cry' }], ['CAIOKA', 'Principalmente depois de tudo.'], ['RUMOUAN', '...Eu também aprendi algumas coisas com você.', { rum: 'soft' }]],
  ][c];
  await talk(replies);
  angelGone.expr = 'soft';
  await satTo(1, 2500);
  await talk([['RUMOUAN', 'Cuide das cores, Caioka.', { rum: 'soft' }]]);
  SFX.play('holy');
  await tween(2600, (p) => {
    angelGone.dissolve = p;
    if (Math.random() < 0.9) spawn(2, angelGone.x + rand(-10, 10), GY - rand(0, 50), { vx: rand(0.3, 1.2), vy: -rand(0.2, 0.8), life: 180, s: 2, colors: FLOWER_COLS, col: true, sway: 1 });
  });
  S.ents = S.ents.filter((e) => e !== angelGone);
  // silêncio e contemplação
  await wait(1200);
  P.pose = 'sit'; P.expr = 'open';
  D.follow = false;
  await tween(900, (p) => { D.x = lerp(D.x, P.x + 6, p); D.y = lerp(D.y, P.y - 50, p); });
  D.expr = 'happy';
  fx.vibrance = 0;
  await tween(3000, (p) => { fx.vibrance = 10 * p; });
  await camZoom(0.9, W / 2, H / 2, 2000);
  await camPan(cam.x + 160, 6500);
  await wait(1500);
  await camPan(clamp(P.x - 130, 0, S.lv.w - W), 2200);
  await camZoom(1, W / 2, H / 2, 900);
  await talk([
    ['DOGEAR', 'Caioka... tá tudo colorido.', { expr: 'happy' }],
    ['CAIOKA', 'Tá.', { cai: 'smile' }],
    ['DOGEAR', 'Você vai ficar bem?', { expr: 'normal' }],
    ['CAIOKA', state.hope >= 3 ? 'Vou. Não hoje, talvez. Mas vou.' : state.hope >= 1 ? 'Acho que sim. Um dia de cada vez.' : 'Não sei. Mas agora eu quero descobrir.', { cai: 'smile' }],
    ['DOGEAR', state.aff >= 4 ? 'Eu vou estar aqui. De orelha e tudo.' : 'Eu vou estar por perto. Um pouquinho atrás, se precisar.', { expr: 'happy' }],
  ]);
  await wait(800);
  await talk([
    ['NARRADOR', 'E, pela primeira vez em muito tempo, o vazio deixou de existir.'],
    ['NARRADOR', 'As cores retornaram ao reino de Guarupases.'],
    ['NARRADOR', 'Caioka não recuperou o passado. Ele finalmente conseguiu seguir sem ser definido por ele.'],
    ['NARRADOR', ['Ele carregou o perdão como quem carrega uma flor: com cuidado, e sem apertar.', 'Ele abriu as mãos. E descobriu que elas ainda sabiam segurar outras coisas.', 'Ele guardou o que aprendeu. E deixou o resto florescer.'][c]],
  ]);
  game.classList.add('colored');
  await wait(1200);
  letterbox(false);
  state.finished = true;
  saveGame(true);
  await fadeTo(true, 1500);
  P.pose = 'idle'; cam.zoom = 1;
  await fadeTo(false, 1200);
  await rollCredits();
  hide($('#credits'));
  $('#theend .e-stats').innerHTML = `Nível ${state.lvl} · ${state.wins} batalhas vencidas · ${state.perfects} esquivas perfeitas · ${state.hearts}/5 corações de cor<br>Vínculo com Dogear: ${state.aff >= 4 ? 'inseparáveis' : state.aff >= 2 ? 'amigos' : 'um pouquinho atrás'}`;
  show(ui.theend);
};

/* ---------------------------------------------------------------------
   9. FLUXO DA CAMPANHA
   --------------------------------------------------------------------- */
async function nextChapter(n, fromWhite = false) {
  await fadeTo(true, fromWhite ? 900 : 700, fromWhite);
  fx.flash = 0;
  await startChapter(n);
}

async function startChapter(n, x) {
  const c = CHAPTERS[n];
  state.levelId = c.level; state.cpX = LEVELS[c.level].start;
  S.mode = 'cutscene';
  loadLevel(c.level, x);
  hide(ui.xhud); hide(ui.bhud);
  saveGame();
  await wait(300);
  await fadeTo(false, 900);
  await banner(c.label, c.title, c.sub, true);
  S.mode = 'explore'; show(ui.xhud);
  $('#xh-help').style.opacity = '1'; helpTimer = n === 1 ? 0 : 8;
}

/* ---------------------------------------------------------------------
   10. SALVAR / CARREGAR (somente conveniência local)
   --------------------------------------------------------------------- */
const SAVE_KEY = 'caioka_save_v2';
function saveGame(finished) {
  try {
    const data = JSON.parse(JSON.stringify(state));
    if (finished) data.finished = true;
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) { /* armazenamento indisponível: o jogo segue sem salvar */ }
}
function loadSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return s && !s.finished ? s : null; } catch (e) { return null; }
}
