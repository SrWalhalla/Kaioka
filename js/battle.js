'use strict';
/* =====================================================================
   COMBATE POR TURNOS COM COMANDOS DE TEMPO
   - O jogador escolhe ações; os inimigos anunciam a próxima jogada.
   - Ao ser atacado, aperte ESPAÇO/clique no instante do impacto:
     perfeito = esquiva total, bom = bloqueio (metade do dano).
   - O Golpe encadeia até 3 cortes se o tempo for acertado.
   ===================================================================== */

/* ---------------------------------------------------------------------
   1. PROGRESSO E ATRIBUTOS DE CAIOKA
   --------------------------------------------------------------------- */
const SWORD_BONUS = [0, 4, 9];
const SWORD_NAMES = ['Espada básica', 'Espada I', 'Espada II'];
const state = {
  lvl: 1, xp: 0, hp: 110, en: 40, sword: 0, armor: false, dogear: false, hearts: 0,
  skills: { golpe: 1, rapido: 1, carregar: 1, guarda: 1, laser: 1, brasa: 0, mare: 0, florescer: 0, sombra: 0 }, laser2: false,
  fusionUnlocked: false, aff: 0, hope: 0, choices: {}, flags: {}, levelId: '1', cpX: 40,
  wins: 0, deaths: 0, perfects: 0, fusions: 0, tipsSeen: {},
};
const stats = () => ({
  maxHp: 110 + 15 * (state.lvl - 1) + state.hearts * 12,
  atk: 9 + 2 * (state.lvl - 1) + SWORD_BONUS[state.sword],
  armor: state.armor ? 0.2 : 0,
});
const xpNeed = (L) => 40 + 30 * (L - 1);

/* ---------------------------------------------------------------------
   2. HABILIDADES
   --------------------------------------------------------------------- */
const SKILLS = {
  golpe:    { name: 'Golpe', key: '1', cost: 0, tgt: 1, desc: 'Combo de até 3 cortes. Acerte o tempo para encadear. +EN' },
  rapido:   { name: 'Corte Rápido', key: '2', cost: 0, tgt: 1, desc: 'Interrompe quem está CARREGANDO. Dano total em voadores.' },
  carregar: { name: 'Concentrar', key: '3', cost: 0, tgt: 0, desc: 'Próximo ataque físico ×2 e QUEBRA escudos. +EN' },
  guarda:   { name: 'Guarda', key: '4', cost: 0, tgt: 0, desc: 'Metade do dano, esquiva custa metade e tem janela maior, contra-ataque e limpa efeitos. +EN' },
  laser:    { name: 'Laser Ocular', key: '5', cost: 40, tgt: 0, mag: 1, desc: 'Disparo dos olhos que atravessa TODOS. Ignora defesa.' },
  brasa:    { name: 'Brasa', key: '6', cost: 20, tgt: 1, mag: 1, desc: 'Brasa das cinzas do vale: queima por 3 turnos e IMPEDE curas do alvo.' },
  florescer:{ name: 'Florescer', key: '7', cost: 30, tgt: 0, mag: 1, desc: 'Força da floresta: cura 30% da vida e regenera por 3 turnos.' },
  sombra:   { name: 'Grilhão de Sombra', key: '8', cost: 35, tgt: 1, mag: 1, desc: 'Sombras das ruínas prendem o alvo: perde a próxima ação e cancela QUALQUER carga. Chefes resistem por 3 turnos.' },
  mare:     { name: 'Maré', key: '9', cost: 30, tgt: 0, mag: 1, desc: 'Onda do lago: atinge todos, quebra escudos e encharca (+20% de dano).' },
};
const SKILL_ORDER = ['golpe', 'rapido', 'carregar', 'guarda', 'laser', 'brasa', 'florescer', 'sombra', 'mare'];
const laserCost = () => (state.laser2 ? 32 : 40);
const FOE_ATK_MUL = 1.18;   // dificuldade geral (versão anterior: inimigos bem mais fracos)
const FUSION = { turns: 3, dmgMul: 1.5, exhaustTurns: 2, exhaustMul: 0.7 };

/* ---------------------------------------------------------------------
   3. INIMIGOS (moves: t = tipo, p = potência, hits, proj = projétil)
   --------------------------------------------------------------------- */
function W8(pairs) { const tot = pairs.reduce((a, p) => a + p[1], 0); let r = Math.random() * tot; for (const [k, w] of pairs) { if ((r -= w) < 0) return k; } return pairs[0][0]; }

const ENEMY = {
  byzobi: { name: 'Byzobi', hp: 36, atk: 8, def: 0, xp: 10, shadow: 13, h: 22,
    moves: { bump: { n: 'Trombada', t: 'hit', p: 1 }, salto: { n: 'Salto', t: 'charge', next: 'esmaga', int: 1 }, esmaga: { n: 'Esmagamento', t: 'hit', p: 1.9 } },
    ai: () => W8([['bump', 72], ['salto', 28]]) },
  arriaga: { name: 'Arriaga', hp: 56, atk: 9, def: 1, xp: 14, shadow: 9, h: 36,
    moves: { clava: { n: 'Clavada', t: 'hit', p: 1 }, furia: { n: 'Fúria', t: 'hit', p: 0.65, hits: 2 }, escudo: { n: 'Escudar-se', t: 'guard', p: 0.5 } },
    ai: (f) => W8([['clava', 55], ['furia', 30], ['escudo', f.last === 'escudo' ? 0 : 15]]) },
  mairac: { name: 'Mairac', hp: 250, atk: 11, def: 2, xp: 60, shadow: 18, h: 28, scale: 1.45, boss: 1, sub: 'A Tecelã de Ossos',
    moves: { picada: { n: 'Picada', t: 'hit', p: 1 }, teia: { n: 'Teia', t: 'debuff', st: 'teia', p: 0.5, proj: 'web' },
             oito: { n: 'Oito Patas', t: 'charge', next: 'patas', int: 1 }, patas: { n: 'Chuva de Patas', t: 'hit', p: 0.55, hits: 4, fast: 1 },
             casulo: { n: 'Casulo', t: 'guard', p: 0.6 } },
    ai: (f, B) => (f.turn % 4 === 3 ? 'oito' : (!B.pst.teia && Math.random() < 0.35) ? 'teia' : (f.hp < f.max * 0.5 && f.last !== 'casulo' && Math.random() < 0.3) ? 'casulo' : 'picada') },
  byzale: { name: 'Byzale', hp: 66, atk: 12, def: 1, xp: 20, shadow: 10, fly: 1, h: 54, rim: '#c8c8d4',
    moves: { garra: { n: 'Garra Fria', t: 'hit', p: 1 }, lamento: { n: 'Lamento', t: 'debuff', st: 'melancolia', p: 0.7, proj: 'wave' }, sumir: { n: 'Esvanecer', t: 'guard', p: 0.7 } },
    ai: (f) => W8([['garra', 55], ['lamento', 25], ['sumir', f.last === 'sumir' ? 0 : 20]]) },
  cinzal: { name: 'Cinzal', hp: 74, atk: 12, def: 2, xp: 20, shadow: 14, h: 24,
    moves: { mordida: { n: 'Mordida', t: 'hit', p: 1.05, fast: 1 }, matilha: { n: 'Matilha', t: 'hit', p: 0.45, hits: 3, fast: 1 }, uivo: { n: 'Uivo', t: 'buff', p: 1.3 } },
    ai: (f, B) => (B.alive().length > 1 && !f.buffT && f.last !== 'uivo' && Math.random() < 0.3 ? 'uivo' : W8([['mordida', 60], ['matilha', 40]])) },
  vipac: { name: 'Vipac', hp: 460, atk: 14, def: 5, xp: 90, shadow: 22, h: 58, scale: 1.4, boss: 1, sub: 'O Chifre que Não Cede',
    moves: { chifrada: { n: 'Chifrada', t: 'hit', p: 1.15 }, pedra: { n: 'Pedregulho', t: 'hit', p: 1, proj: 'rock' },
             investida: { n: 'Investida', t: 'charge', next: 'impacto', int: 1 }, impacto: { n: 'Impacto', t: 'hit', p: 2.4 },
             couraca: { n: 'Couraça', t: 'guard', p: 0.7 }, terremoto: { n: 'Terremoto', t: 'hit', p: 0.75, hits: 2, proj: 'quake' } },
    ai: (f) => (f.turn % 5 === 2 ? 'investida' : (f.hp < f.max * 0.65 && f.last !== 'couraca' && Math.random() < 0.3) ? 'couraca' : W8([['chifrada', 40], ['pedra', 30], ['terremoto', 30]])) },
  yllim: { name: 'Yllim', hp: 104, atk: 15, def: 3, xp: 32, shadow: 14, fly: 1, h: 50,
    moves: { mordida: { n: 'Mordida', t: 'hit', p: 1.15 }, devorar: { n: 'Abrir a Boca', t: 'charge', next: 'engolir', int: 1 }, engolir: { n: 'Engolir', t: 'drain', p: 2 } },
    ai: () => W8([['mordida', 70], ['devorar', 30]]) },
  sentinela: { name: 'Sentinela', hp: 130, atk: 14, def: 6, xp: 34, shadow: 16, h: 50,
    moves: { punho: { n: 'Punho de Pedra', t: 'hit', p: 1.1 }, muralha: { n: 'Muralha', t: 'guardAll', p: 0.45 },
             sismo: { n: 'Erguer Punho', t: 'charge', next: 'tremor', brk: 45 }, tremor: { n: 'Tremor', t: 'hit', p: 1, hits: 2, proj: 'quake' } },
    ai: (f, B) => (f.turn % 3 === 2 ? 'sismo' : (!B.alive().some((x) => x.shield) && f.last !== 'muralha' && Math.random() < 0.35) ? 'muralha' : 'punho') },
  bigeoma: { name: 'Bigeoma', hp: 120, atk: 16, def: 4, xp: 36, shadow: 12, h: 62,
    moves: { corte: { n: 'Corte Preciso', t: 'hit', p: 1.05 }, danca: { n: 'Dança de Lâminas', t: 'hit', p: 0.55, hits: 3, fast: 1 }, desdem: { n: 'Desdém', t: 'buff', p: 1.5, self: 1 } },
    ai: (f) => W8([['corte', 45], ['danca', 35], ['desdem', f.buffT ? 0 : 20]]) },
  lamuria: { name: 'Lamúria', hp: 80, atk: 13, def: 2, xp: 28, shadow: 8, fly: 1, h: 46,
    moves: { lagrima: { n: 'Lágrima', t: 'hit', p: 0.95, proj: 'tear' }, cancao: { n: 'Canção Triste', t: 'debuff', st: 'melancolia', p: 0.5, proj: 'wave' }, consolo: { n: 'Consolo', t: 'heal', p: 0.22 } },
    ai: (f, B) => (B.alive().some((x) => x.hp < x.max * 0.5) && Math.random() < 0.5 && f.last !== 'consolo' ? 'consolo' : W8([['lagrima', 60], ['cancao', 40]])) },
  juida: { name: 'Juidá', hp: 700, atk: 18, def: 5, xp: 130, shadow: 12, fly: 1, h: 44, scale: 1.4, boss: 1, sub: 'A Máscara que Engole',
    moves: { tentaculo: { n: 'Tentáculos', t: 'hit', p: 0.75, hits: 2 }, abraco: { n: 'Abraço Frio', t: 'debuff', st: 'teia', p: 0.8 },
             absorver: { n: 'Absorver', t: 'heal', p: 0.12, self: 1 }, mareNegra: { n: 'Maré Negra', t: 'charge', next: 'ondas', int: 1 },
             ondas: { n: 'Ondas Negras', t: 'hit', p: 0.6, hits: 4, proj: 'dark' } },
    ai: (f, B) => (f.hp < f.max * 0.75 && f.last !== 'absorver' && Math.random() < 0.32 ? 'absorver' : f.turn % 4 === 3 ? 'mareNegra' : W8([['tentaculo', 60], ['abraco', B.pst.teia ? 0 : 40]])),
    onHp: async (f, B) => { if (!f.summoned && f.hp < f.max * 0.5) { f.summoned = 1; await summon(B, ['lamuria'], 'Juidá chama suas lágrimas!'); tip('A Lamúria cura Juidá: derrube-a primeiro ou mantenha Juidá queimando.'); } } },
  reflexo: { name: 'Reflexo', hp: 140, atk: 18, def: 4, xp: 48, shadow: 10, h: 48, rim: '#bfc8e0',
    moves: { copia: { n: 'Imitar', t: 'copy' }, eCorte: { n: 'Corte Espelhado', t: 'hit', p: 1 }, eCombo: { n: 'Combo Espelhado', t: 'hit', p: 0.55, hits: 3 },
             eLaser: { n: 'Laser Espelhado', t: 'hit', p: 1.7, proj: 'laser' }, eGuarda: { n: 'Guarda Espelhada', t: 'guard', p: 0.6 }, eMagia: { n: 'Magia Espelhada', t: 'hit', p: 1.2, proj: 'dark' } },
    ai: () => 'copia' },
  arauto: { name: 'Arauto', hp: 170, atk: 19, def: 5, xp: 60, shadow: 10, fly: 1, h: 56,
    moves: { trombeta: { n: 'Trombeta', t: 'hit', p: 0.5, hits: 3, proj: 'wave' }, hino: { n: 'Hino', t: 'buff', p: 1.3 }, bencao: { n: 'Bênção', t: 'guardAll', p: 0.4 } },
    ai: (f, B) => W8([['trombeta', 50], ['hino', f.buffT || f.last === 'hino' ? 0 : 25], ['bencao', f.last === 'bencao' ? 0 : 25]]) },
  querubim: { name: 'Querubim', hp: 105, atk: 17, def: 3, xp: 50, shadow: 8, fly: 1, h: 44,
    moves: { olhar: { n: 'Olhar', t: 'hit', p: 1, proj: 'beam' }, restaurar: { n: 'Restaurar', t: 'heal', p: 0.25 } },
    ai: (f, B) => (B.alive().some((x) => x !== f && x.hp < x.max * 0.6) && f.last !== 'restaurar' && Math.random() < 0.6 ? 'restaurar' : 'olhar') },
  jaugon: { name: 'Jaugon', hp: 1000, atk: 22, def: 6, xp: 200, shadow: 10, h: 42, scale: 1.3, boss: 1, sub: 'Aquele que Deu Início ao Fim',
    moves: { golpeSeco: { n: 'Golpe Seco', t: 'hit', p: 1.1 }, desprezo: { n: 'Desprezo', t: 'debuff', st: 'melancolia', p: 0.6, proj: 'wave' },
             postura: { n: 'Postura', t: 'guard', p: 0.6 }, sequencia: { n: 'Sequência', t: 'hit', p: 0.6, hits: 3, fast: 1 },
             garra: { n: 'Garra Infernal', t: 'hit', p: 0.95, hits: 2 }, chamas: { n: 'Chamas Negras', t: 'hit', p: 1.4, proj: 'dark' },
             fim: { n: 'O Fim', t: 'charge', next: 'fimRelease', brk: 140 }, fimRelease: { n: 'O Fim', t: 'hit', p: 3 },
             rugido: { n: 'Rugido', t: 'debuff', st: 'teia', p: 0.5, proj: 'wave' } },
    ai: (f, B) => {
      if (!f.demon) return f.turn % 4 === 3 ? 'sequencia' : (f.last !== 'postura' && Math.random() < 0.2) ? 'postura' : (!B.pst.melancolia && Math.random() < 0.3) ? 'desprezo' : 'golpeSeco';
      return f.turn % 4 === 1 && f.last !== 'fim' ? 'fim' : W8([['garra', 45], ['chamas', 35], ['rugido', B.pst.teia ? 0 : 20]]);
    },
    onHp: async (f, B) => { if (!f.demon && f.hp <= f.max * 0.5) await STORY.jaugonTransform(f, B); } },
  rumouan: { name: 'Rumouan', hp: 540, atk: 25, def: 6, xp: 0, shadow: 9, h: 50, scale: 1.15, boss: 1, sub: 'Aquela que Não Ficou',
    moves: { silencio: { n: 'Lâmina do Silêncio', t: 'hit', p: 1.1 }, promessa: { n: 'Promessa', t: 'charge', next: 'quebrada', int: 1 },
             quebrada: { n: 'Promessa Quebrada', t: 'hit', p: 0.75, hits: 3, fast: 1 }, espelho: { n: 'Espelho Frio', t: 'mirror' },
             lembranca: { n: 'Lembrança', t: 'heal', p: 0.08, self: 1, st: 'melancolia' } },
    ai: (f, B) => (f.turn % 4 === 2 ? 'promessa' : (!f.mirror && f.last !== 'espelho' && Math.random() < 0.28) ? 'espelho' : (f.hp < f.max * 0.6 && f.last !== 'lembranca' && Math.random() < 0.22) ? 'lembranca' : 'silencio'),
    onDeath: async (f, B) => STORY.rumouanAscend(f, B) },
  angel: { name: 'Anjo da Glória', hp: 980, atk: 30, def: 7, xp: 0, h: 80, boss: 1, big: 1,
    moves: { julgamento: { n: 'Julgamento', t: 'hit', p: 0.5, hits: 4, proj: 'pillar' }, asas: { n: 'Asas de Lâmina', t: 'hit', p: 0.85, hits: 2, proj: 'feather' },
             aureola: { n: 'Auréola Sagrada', t: 'guard', p: 0.7, heal: 0.04 }, gloria: { n: 'Glória', t: 'charge', next: 'gloriaFinal', brk: 220, turns: 2 },
             gloriaFinal: { n: 'Glória Insuportável', t: 'hit', p: 3, proj: 'nova' }, contemplacao: { n: 'Contemplação', t: 'debuff', st: 'both', p: 0.6, proj: 'light' },
             querubins: { n: 'Coro Celeste', t: 'summon', kinds: ['querubim', 'querubim'] } },
    ai: (f, B) => {
      if (!f.called && f.hp < f.max * 0.6) { f.called = 1; return 'querubins'; }
      if (f.turn % 5 === 3) return 'gloria';
      return W8([['julgamento', 35], ['asas', 35], ['aureola', f.last === 'aureola' || f.shield ? 0 : 15], ['contemplacao', B.pst.teia || f.last === 'contemplacao' ? 0 : 15]]);
    },
    onHp: async (f, B) => STORY.angelHp(f, B),
    onDeath: async (f, B) => { await STORY.angelFall(f, B); return false; } },
};

/* ---------------------------------------------------------------------
   4. ESTADO DA BATALHA
   --------------------------------------------------------------------- */
let B = null;
let actionResolver = null;

function makeFoe(kind0, sc = 1) {
  const [kind, own] = kind0.split('@');   // "tipo@escala" fortalece um inimigo base
  const def = ENEMY[kind];
  const s = def.boss ? 1 : (own ? parseFloat(own) : sc);
  const f = {
    kind, def, name: def.name, max: Math.round(def.hp * s), atk: def.atk * Math.pow(s, 0.85) * FOE_ATK_MUL, defv: Math.round(def.def * Math.pow(s, 0.7)),
    xp: Math.round(def.xp * s), turn: 0, last: null, intent: null, charging: null, shield: 0, burn: 0, burnDmg: 0, wet: 0, stun: 0,
    mirror: 0, buffT: 0, atkMul: 1, dead: false,
  };
  f.hp = f.max;
  f.ent = def.big ? ent('angel', 0, 90, { battle: true, z: 2 })
    : ent(kind, 0, GY, { flip: true, battle: true, z: 3, shadow: def.shadow || 10, scale: def.scale || 1, rim: def.rim, fly: def.fly, seed: Math.random() * 99 });
  return f;
}

function layoutFoes(instant = true) {
  const list = B.foes.filter((f) => !f.gone);
  const big = list.some((f) => f.def.big || f.def.boss);
  let slots;
  if (list.length === 1) slots = [list[0].def.big ? 236 : 226];
  else if (list.length === 2) slots = big ? [214, 274] : [208, 260];
  else slots = big ? [190, 240, 290] : [196, 240, 284];
  if (big && list.length > 1) {   // chefe no centro-direita, servos nas laterais
    const boss = list.find((f) => f.def.big || f.def.boss);
    const rest = list.filter((f) => f !== boss);
    if (boss.def.big) { boss.slot = 246; rest.forEach((f, i) => (f.slot = [168, 298][i] ?? 300)); }
    else { boss.slot = slots[list.length - 1]; rest.forEach((f, i) => (f.slot = slots[i])); }
  } else list.forEach((f, i) => (f.slot = slots[i]));
  list.forEach((f) => { f.homeX = cam.x + f.slot; if (instant) f.ent.x = f.homeX; });
}

const foeTop = (f) => (f.def.big ? f.ent.y - 70 : f.ent.y - (f.def.h || 30) * (f.def.scale || 1) - 6);
const foeMid = (f) => (f.def.big ? f.ent.y - 6 : f.ent.y - (f.def.h || 30) * (f.def.scale || 1) * 0.55);

/* ---------------------------------------------------------------------
   5. INTERFACE DE BATALHA
   --------------------------------------------------------------------- */
const bui = { skills: $('#skills'), foes: $('#foes'), special: $('#special'), log: $('#blog'), party: $('#party') };
const skillBtn = {};
function buildSkillButtons() {
  bui.skills.innerHTML = '';
  SKILL_ORDER.forEach((k) => {
    if (!state.skills[k]) return;
    const s = SKILLS[k];
    const b = document.createElement('button');
    b.className = 'sk' + (s.mag ? ' mag' : '');
    b.dataset.sk = k;
    b.title = s.desc;
    const ic = iconURL(k);
    b.appendChild(ic);
    b.insertAdjacentHTML('beforeend', `<span class="sk-t"><span class="sk-l">${s.name}</span><span class="sk-s"></span></span><span class="sk-k">${s.key}</span>`);
    b.addEventListener('click', () => chooseSkill(k));
    b.addEventListener('mouseenter', () => { if (B) log(s.desc); });
    bui.skills.appendChild(b);
    skillBtn[k] = b;
  });
  Object.keys(skillBtn).forEach((k) => { if (!state.skills[k]) delete skillBtn[k]; });
}
bui.special.addEventListener('click', () => chooseSkill(B && B.fused ? 'suprema' : 'fusao'));

function log(text) { bui.log.textContent = text || ''; }
function tip(text) { if (!text) { hide(ui.tip); return; } ui.tip.textContent = text; show(ui.tip); }

function floater(x, y, text, cls = '') {
  const d = document.createElement('div');
  d.className = 'floater ' + cls; d.textContent = text;
  const [sx, sy] = toScreen(x, y);
  d.style.left = sx + '%'; d.style.top = sy + '%';
  ui.floaters.appendChild(d);
  setTimeout(() => d.remove(), 1100 * Math.max(TS, 0.3));
}

function setBar(el, v, max, label) {
  const p = clamp(v / max, 0, 1) * 100;
  const i = el.querySelector('i'), b = el.querySelector('b');
  const prev = parseFloat(i.style.width || '100');
  i.style.width = p + '%';
  if (b) { if (p < prev) { b.style.transition = 'none'; b.style.width = prev + '%'; void b.offsetWidth; b.style.transition = ''; } b.style.width = p + '%'; }
  el.dataset.v = label;
  el.classList.toggle('low', el.classList.contains('hp') && p < 30 && p > 0);
}

function intentText(f) {
  if (f.dead) return ['', ''];
  if (f.stun) return ['Atordoado', ''];
  if (f.charging) {
    const m = f.def.moves[f.charging.next];
    const how = f.charging.int ? 'use Corte Rápido' : f.charging.brk ? `quebre com ${Math.max(0, f.charging.brk - f.charging.dmg)} de dano${state.skills.sombra ? ' ou Grilhão' : ''}` : 'defenda-se';
    return [`⚠ ${m.n}${f.charging.left > 1 ? ` em ${f.charging.left} turnos` : ''}`, how, true];
  }
  const m = f.def.moves[f.intent]; if (!m) return ['', ''];
  const T = { hit: m.hits > 1 ? `${m.hits} golpes` : m.proj ? 'à distância' : 'golpe', charge: 'vai carregar', guard: 'escudo', guardAll: 'escudo em todos', heal: 'cura', buff: 'fortalecer', debuff: m.st === 'teia' ? 'prende (−dano físico)' : m.st === 'melancolia' ? '−EN' : 'enfraquece', drain: 'drena vida', mirror: 'reflete magia!', copy: 'imitará sua próxima ação', summon: 'invoca aliados' };
  return [`${m.n}`, T[m.t] || '', m.t === 'charge' || (m.t === 'hit' && m.p * (m.hits || 1) >= 1.8)];
}

function updateBHud() {
  if (!B) return;
  const st = stats();
  const q = (s) => bui.party.querySelector(s);
  setBar(q('.bar.hp'), B.hp, st.maxHp, `${B.hp}/${st.maxHp}`);
  setBar(q('.bar.en'), B.en, 100, `EN ${B.en} · esquiva ${dodgeCost()}`);
  const bond = q('.bar.bond');
  bond.classList.toggle('hidden', !state.dogear);
  setBar(bond, B.bond, 100, B.dogKO ? 'Dogear dormindo' : B.fused ? `FUSÃO ${B.fuseT}t` : `Vínculo ${B.bond}%`);
  bond.classList.toggle('full', B.bond >= 100 && state.fusionUnlocked && !B.fusionUsed);
  q('.pt-lvl').textContent = 'Nv.' + state.lvl;
  const sts = [];
  if (B.charged) sts.push(['Concentrado ×2', 'good']);
  if (B.guard) sts.push(['Guarda', 'good']);
  if (B.pst.regen) sts.push([`Regenerando ${B.pst.regen}`, 'good']);
  if (B.fused) sts.push(['FUSÃO', 'good']);
  if (B.pst.teia) sts.push([`Teia ${B.pst.teia}`, 'bad']);
  if (B.pst.melancolia) sts.push([`Melancolia ${B.pst.melancolia}`, 'bad']);
  if (B.exhaust) sts.push([`Exausto ${B.exhaust}`, 'bad']);
  q('.pt-status').innerHTML = sts.map(([s, c]) => `<span class="${c}">${s}</span>`).join('');
  // botões
  for (const k in skillBtn) {
    const b = skillBtn[k], s = SKILLS[k];
    const cost = B.fused ? 0 : (k === 'laser' ? laserCost() : s.cost);
    let sub = cost ? `${cost} EN` : '';
    if (k === 'golpe') sub = `~${Math.round(st.atk * (B.charged ? 2 : 1))}×3`;
    if (k === 'laser') b.querySelector('.sk-l').textContent = state.laser2 ? 'Olhar da Aurora' : 'Laser Ocular';
    if (k === 'rapido') sub = 'interrompe';
    if (k === 'carregar') sub = B.charged ? 'ativo' : 'quebra escudo';
    if (k === 'guarda') sub = '+22 EN';
    b.querySelector('.sk-s').textContent = sub;
    b.disabled = !B.input || B.en < cost || (k === 'carregar' && B.charged);
    b.classList.toggle('armed', k === 'carregar' && B.charged);
  }
  const sp = bui.special;
  const canFuse = state.fusionUnlocked && state.dogear && !B.fusionUsed && !B.dogKO;
  sp.classList.toggle('hidden', !(canFuse || B.fused));
  sp.classList.toggle('supreme', !!B.fused);
  sp.querySelector('.sp-l').textContent = B.fused ? 'SUPREMA' : 'FUSÃO';
  sp.querySelector('.sp-s').textContent = B.fused ? `Uivo da Aurora · ${B.fuseT} turnos` : B.bond >= 100 ? '[F] Dogear está pronto!' : `Vínculo ${B.bond}/100`;
  sp.disabled = !B.input || (!B.fused && B.bond < 100);
  // inimigos
  const alive = B.foes.filter((f) => !f.gone);
  if (bui.foes.childElementCount !== alive.length || bui.foes.dataset.sig !== alive.map((f) => f.uid).join() || alive.some((f) => !f.card)) {
    bui.foes.innerHTML = '';
    alive.forEach((f) => {
      const d = document.createElement('div');
      d.className = 'foe' + (f.def.boss ? ' boss' : '');
      d.innerHTML = `<div class="f-top"><span class="f-name"></span><span class="f-tags"></span></div><div class="bar hp"><i></i><b></b></div><div class="f-intent"></div><div class="f-st"></div>`;
      d.addEventListener('click', () => { if (!f.dead) { B.target = f; SFX.play('select'); updateBHud(); } });
      f.card = d; bui.foes.appendChild(d);
    });
    bui.foes.dataset.sig = alive.map((f) => f.uid).join();
  }
  alive.forEach((f) => {
    const d = f.card;
    d.classList.toggle('sel', B.target === f && !f.dead);
    d.classList.toggle('dead', f.dead);
    d.querySelector('.f-name').textContent = f.name.toUpperCase();
    const tags = [];
    if (f.def.fly) tags.push('VOADOR');
    if (f.def.boss) tags.push('CHEFE');
    d.querySelector('.f-tags').textContent = tags.join(' · ');
    setBar(d.querySelector('.bar'), Math.max(0, f.hp), f.max, `${Math.max(0, f.hp)}/${f.max}`);
    const [a, b2, danger] = intentText(f);
    const it = d.querySelector('.f-intent');
    it.innerHTML = a ? `▸ ${a} <em>${b2}</em>` : '';
    it.classList.toggle('danger', !!danger);
    const s = [];
    if (f.shield) s.push(`Escudo ${Math.round(f.shield * 100)}%`);
    if (f.mirror) s.push('Espelho');
    if (f.burn) s.push(`Queimando ${f.burn}`);
    if (f.wet) s.push(`Encharcado ${f.wet}`);
    if (f.buffT) s.push(`Fortalecido ${f.buffT}`);
    d.querySelector('.f-st').textContent = s.join(' · ');
  });
}

/* ---------------------------------------------------------------------
   6. COMANDO DE TEMPO
   --------------------------------------------------------------------- */
// Custo da esquiva: 10 EN (5 em Guarda; 4 durante a fusão)
const DODGE_COST = 10;
function dodgeCost() { return !B ? DODGE_COST : B.fused ? 4 : B.guard ? 5 : DODGE_COST; }
function winMul() {
  let w = 1;
  if (B && B.guard) w *= 1.6;
  if (B && B.pst.teia) w *= 0.65;
  if (B && B.fused) w *= 1.3;
  return w;
}

// Anel que se fecha sobre (x,y). Resolve 'perfect' | 'good' | 'miss'.
function timingWindow(x, y, dur, o = {}) {
  return new Promise((res) => {
    const w = o.win ?? winMul();
    const perf = 85 * w * TS, good = 200 * w * TS;
    const t0 = now(), tEnd = t0 + dur * TS;
    let pressT = null, denied = false;
    const def = !o.combo;                  // esquiva defensiva: consome energia de verdade
    const cost = def ? dodgeCost() : 0;
    const onP = () => {
      if (pressT !== null || denied) return;
      if (def && B) {
        if (B.en < cost) { denied = true; floater(P.x, P.y - 66, 'SEM ENERGIA', 'hurt'); SFX.play('block'); return; }
        B.en -= cost; updateBHud();
        floater(P.x - 12, P.y - 46, `-${cost} EN`, 'en');
      }
      pressT = now();
    };
    pressListeners.add(onP);
    const col = o.combo ? '#ffd86a' : '#8fe0ff';
    const label = o.combo ? 'COMBO!' : 'ESQUIVA!';
    const sx = () => toScreen(x, y - 30);
    const [px, py] = sx(); ui.cmd.style.left = px + '%'; ui.cmd.style.top = py + '%';
    const tc = document.body.classList.contains('touch');
    ui.cmd.textContent = o.combo ? (tc ? 'COMBO! toque' : 'COMBO! [ESPAÇO]') : (B && B.en < cost ? 'SEM ENERGIA PARA ESQUIVAR' : `ESQUIVA ${tc ? 'toque' : '[ESPAÇO]'} · ${cost} EN`); show(ui.cmd);
    addFx((dur * TS + good) / TS, (g, p, t) => {
      G = g;
      const tt = now();
      const k = clamp((tt - t0) / (tEnd - t0), 0, 1);
      const r = lerp(30, 7, k);
      g.globalAlpha = 0.9;
      RING(x, y, 7, '#ffffff', 0.25, 1);
      g.globalAlpha = 0.5 + 0.5 * k;
      RING(x, y, r, pressT ? '#666' : col, 0.18, 2);
      if (k >= 1) { g.globalAlpha = 0.5; E(x, y, 7, 7, col); }
      g.globalAlpha = 1;
    }, { col: true });
    setTimeout(() => {
      pressListeners.delete(onP);
      hide(ui.cmd);
      let r = 'miss';
      if (AUTO) {
        const [ap, ag] = window.__AUTOP || [0.3, 0.65];
        const canTry = !def || (B && B.en >= cost + 15 && Math.random() < 0.7);
        if (canTry) { if (def) { B.en -= cost; window.__dodgeSpent = (window.__dodgeSpent || 0) + cost; } const q = Math.random(); r = q < ap ? 'perfect' : q < ag ? 'good' : 'miss'; }
      }
      else if (pressT !== null) { const d = Math.abs(pressT - tEnd); r = d <= perf ? 'perfect' : d <= good ? 'good' : 'miss'; }
      res(r);
    }, dur * TS + good);
  });
}

/* ---------------------------------------------------------------------
   7. EFEITOS DE COMBATE
   --------------------------------------------------------------------- */
// Corte em meia-lua: mais grosso no meio, com rastro e brilho
function slashFx(x, y, dir, size = 22, col = '#ffffff', w = 3) {
  return addFx(240, (g, p) => {
    G = g;
    const n = Math.round(size * 1.4);
    for (let i = 0; i < n; i++) {
      const k = i / n;
      if (k > p * 1.6) break;
      const fade = clamp(1 - (p * 1.6 - k) * 1.3, 0, 1);
      if (fade <= 0) continue;
      const a = lerp(-1.15, 1.15, k) * dir;
      const th = Math.max(1, Math.round(w * Math.sin(Math.PI * k) + 1));
      const px = x + Math.sin(a) * size * 0.62 * dir, py = y - Math.cos(a) * size + size * 0.9;
      g.globalAlpha = fade * 0.35; R(px - th, py - th, th * 2 + 1, th * 2 + 1, col);
      g.globalAlpha = fade; R(px - th / 2, py - th / 2, th, th, '#ffffff');
      g.globalAlpha = fade * 0.8; R(px + Math.sin(a) * -3 * dir, py + 2, Math.max(1, th - 1), Math.max(1, th - 1), col);
    }
    g.globalAlpha = 1;
    light(x, y, size, '255,255,255', 0.25 * (1 - p));
  }, { col: true });
}
function impactFx(x, y, col = '#ffffff', s = 1) {
  spawn(Math.round(8 * s), x, y, { spread: 3, life: 14, s: 2, colors: [col, '#ffffff'], col: true });
  return addFx(200, (g, p) => {
    G = g; g.globalAlpha = 1 - p;
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; L(x + Math.cos(a) * 3 * s, y + Math.sin(a) * 3 * s, x + Math.cos(a) * (4 + p * 12) * s, y + Math.sin(a) * (4 + p * 12) * s, col, 1); }
    g.globalAlpha = 1;
  }, { col: true });
}
function ringFx(x, y, max, dur, col) {
  return addFx(dur, (g, p) => { G = g; g.globalAlpha = 1 - p; RING(x, y, 6 + (max - 6) * easeOut(p), col, 0.14); g.globalAlpha = 1; }, { col: true });
}

async function hitFlash(e, dir = 1, big = false) {
  SFX.play(big ? 'crit' : 'hit');
  fx.shake = Math.max(fx.shake, big ? 4 : 2);
  hitStop(big ? 85 : 40);
  const ox = e.dx;
  e.flashCol = big ? '255,240,200' : '255,255,255';
  await tween(big ? 340 : 260, (p) => {
    const k = 1 - p;
    e.flash = k * 0.95;
    e.dx = ox + dir * (big ? 11 : 6) * k * Math.abs(Math.sin(p * 9));
    e.rot = -0.14 * k * Math.sin(p * Math.PI) * (big ? 1.6 : 1);
  });
  e.dx = ox; e.rot = 0;
}

/* ---------------------------------------------------------------------
   8. DANO
   --------------------------------------------------------------------- */
function calcFoeDmg(f, mult, o = {}) {
  const st = stats();
  let d = st.atk * mult * rand(0.92, 1.08);
  if (B.fused) d *= FUSION.dmgMul;
  if (B.exhaust) d *= FUSION.exhaustMul;
  if (o.phys && B.pst.teia) d *= 0.7;
  if (o.phys && f.def.fly && !o.air) d *= 0.6;
  if (!o.pierce) d -= f.defv * (o.phys ? 1 : 0.5);
  if (f.wet) d *= 1.2;
  if (f.shield && !o.breaker && !o.ult) d *= (1 - f.shield);
  return Math.max(1, Math.round(d));
}

async function damageFoe(f, dmg, o = {}) {
  if (f.dead) return;
  if (f.mirror && o.magic && !o.ult) {   // Espelho Frio
    floater(f.ent.x, foeTop(f), 'REFLETIDO!', 'block');
    SFX.play('block');
    ringFx(f.ent.x, foeMid(f), 26, 300, '#bfe8ff');
    await wait(150);
    await hurtPlayer(Math.round(dmg * 0.5), { noTiming: true });
    return;
  }
  if (o.breaker && f.shield) { f.shield = 0; floater(f.ent.x, foeTop(f) - 8, 'ESCUDO QUEBRADO!', 'small'); SFX.play('block'); }
  f.hp = Math.max(0, f.hp - dmg);
  floater(f.ent.x + rand(-6, 6), foeTop(f), (o.crit ? '' : '-') + (o.crit ? `${dmg}!` : dmg), o.cls || (o.crit ? 'crit' : o.small ? 'small' : ''));
  if (f.charging) {
    f.charging.dmg += dmg;
    if (f.charging.brk && f.charging.dmg >= f.charging.brk) { f.charging = null; f.stun = 1; floater(f.ent.x, foeTop(f) - 12, 'QUEBRADO!', 'crit'); }
  }
  if (!f.def.big) hitFlash(f.ent, 1, o.big || o.crit);
  else { SFX.play(o.big ? 'crit' : 'hit'); fx.shake = Math.max(fx.shake, 3); tween(220, (p) => { f.ent.flash = 1 - p; }); }
  B.dealt += dmg;
  updateBHud();
}

async function hurtPlayer(dmg, o = {}) {
  const st = stats();
  B.hp = Math.max(0, B.hp - dmg);
  if (B.hp <= 0 && B.opts.noDeath && !state.fusionUnlocked) { B.hp = 1; B.saveFusion = true; }
  floater(P.x, P.y - 52, '-' + dmg, 'hurt');
  SFX.play('hurt');
  fx.shake = Math.max(fx.shake, dmg > st.maxHp * 0.15 ? 6 : 3);
  spawn(6, P.x + 4, P.y - 24, { vx: -1.2, vy: -0.8, spread: 6, life: 16, s: 2, c: '#ffffff' });
  const pose = P.pose; P.pose = 'hurt';
  await tween(300, (p) => { P.flash = (1 - p) * 0.9; P.dx = -7 * (1 - p) * Math.abs(Math.sin(p * 10)); });
  P.dx = 0; P.pose = pose === 'hurt' ? 'idle' : pose;
  if (B.guard) P.pose = 'guard';
  updateBHud();
}

function gainEn(n, silent) {
  if (B.pst.melancolia && n > 0) n = Math.round(n / 2);
  B.en = clamp(B.en + n, 0, 100);
  if (!silent && n > 0) floater(P.x - 10, P.y - 44, `+${n} EN`, 'en');
}
function gainBond(n) {
  if (!state.dogear || B.dogKO || B.fused || B.fusionUsed) return;
  B.bond = clamp(B.bond + n, 0, 100);
}

/* ---------------------------------------------------------------------
   9. AÇÕES DE CAIOKA
   --------------------------------------------------------------------- */
async function runTo(x, ms = 160) {
  const x0 = P.dx; P.pose = 'run'; P.trail = true;
  spawn(6, P.x + P.dx - 4, P.y - 1, { vx: -0.8, vy: -0.3, jit: 0.3, life: 18, s: 2, c: '#bbbbbb' });   // poeira da arrancada
  await tween(ms, (p) => { P.dx = lerp(x0, x, easeOut(p)); P.wp += 0.6; });
  P.trail = false;
}
async function runBack(ms = 240) { const x0 = P.dx; P.pose = 'run'; P.flip = true; P.trail = false; await tween(ms, (p) => { P.dx = lerp(x0, 0, easeInOut(p)); P.wp += 0.5; }); P.flip = false; P.dx = 0; P.pose = 'idle'; }
async function swing(a0, a1, ms = 120) { P.pose = 'atk'; SFX.play('swing'); await tween(ms, (p) => { P.ang = lerp(a0, a1, easeOut(p)); }); }

const ACT = {};

ACT.golpe = async (f) => {
  const charged = B.charged; B.charged = false; P.buff = 0;
  const mult = charged ? 2 : 1;
  log(charged ? 'Golpe concentrado!' : 'Caioka ataca!');
  const reach = f.ent.x - P.x - (f.def.big ? 60 : 20 + (f.def.scale || 1) * 6);
  P.pose = 'atk'; await tween(130, (p) => { P.dx = -6 * p; P.dy = 1.5 * p; P.ang = lerp(0.35, -0.9, p); });
  P.dy = 0;
  await runTo(reach, 150);
  const hy = foeMid(f);
  const hit = async (k, a0, a1, m, crit) => {
    await swing(a0, a1, 110);
    slashFx(f.ent.x - 14, hy, k === 1 ? -1 : 1, k === 2 ? 28 : 22, crit ? '#ffe680' : '#ffffff');
    const d = calcFoeDmg(f, m * mult * (crit ? 1.3 : 1), { phys: 1, breaker: charged && k === 0 });
    impactFx(f.ent.x - 8, hy, '#ffffff', crit ? 1.4 : 1);
    await damageFoe(f, d, { crit, big: charged });
  };
  await hit(0, -0.7, 2.0, 1, false);
  if (charged) { ringFx(f.ent.x - 6, hy, 30, 380, '#ffd86a'); spawn(16, f.ent.x - 6, hy, { spread: 4, life: 22, s: 2, colors: ['#ffd86a', '#ffffff'], col: true }); }
  gainEn(12, true);
  let r = await timingWindow(f.ent.x, hy, 360, { combo: 1, win: B.fused ? 1.3 : 1 });
  if (r !== 'miss' && !f.dead && f.hp > 0) {
    await hit(1, 2.0, -0.4, 0.6, r === 'perfect');
    gainEn(4, true);
    r = await timingWindow(f.ent.x, hy, 320, { combo: 1, win: B.fused ? 1.3 : 1 });
    if (r !== 'miss' && f.hp > 0) {
      P.dy = -6;
      await swing(-0.8, 2.6, 130); P.dy = 0;
      slashFx(f.ent.x - 12, hy + 4, 1, 30, r === 'perfect' ? '#ffe680' : '#ffffff', 4);
      const d = calcFoeDmg(f, 0.6 * mult * (r === 'perfect' ? 1.3 : 1), { phys: 1 });
      impactFx(f.ent.x - 8, hy, '#ffffff', 1.5);
      await damageFoe(f, d, { crit: r === 'perfect', big: true });
      gainEn(4, true);
    }
  }
  floater(P.x - 10, P.y - 44, '+EN', 'en');
  await runBack();
  P.ang = 0.35;
};

ACT.rapido = async (f) => {
  const charged = B.charged; B.charged = false; P.buff = 0;
  log('Corte Rápido!');
  const reach = f.ent.x - P.x - (f.def.big ? 60 : 18);
  P.pose = 'atk'; P.ang = -0.4;
  SFX.play('dodge'); P.trail = true;
  await tween(90, (p) => { P.dx = lerp(0, reach, easeIn(p)); if (Math.random() < 0.8) spawn(1, P.x + P.dx - 6, P.y - rand(6, 30), { vx: -1.5, vy: 0, life: 10, s: 1, c: '#ffffff' }); });
  P.trail = false;
  if (f.def.fly) P.dy = -14;
  await swing(-0.4, 2.4, 70);
  slashFx(f.ent.x - 10, foeMid(f), 1, 18, '#9fe8ff', 2);
  let interrupted = false;
  if (f.charging && f.charging.int) { f.charging = null; f.stun = 1; interrupted = true; }
  const d = calcFoeDmg(f, 0.75 * (charged ? 2 : 1), { phys: 1, air: 1, breaker: charged });
  impactFx(f.ent.x - 6, foeMid(f), '#9fe8ff');
  await damageFoe(f, d, { big: charged });
  if (interrupted) { floater(f.ent.x, foeTop(f) - 12, 'INTERROMPIDO!', 'crit'); fx.shake = 5; SFX.play('crit'); log(`${f.name} perdeu a concentração!`); }
  gainEn(8);
  P.dy = 0;
  await runBack(200);
  P.ang = 0.35;
};

ACT.carregar = async () => {
  log('Caioka concentra sua força...');
  SFX.play('charge');
  P.pose = 'charge';
  await tween(650, (p) => {
    if (Math.random() < 0.7) spawn(1, P.x + rand(-16, 16), P.y - rand(0, 40), { vx: (P.x - (P.x + rand(-16, 16))) * 0.02, vy: -0.8, life: 20, s: 1, c: '#ffd86a', col: true });
    P.buff = p;
  });
  ringFx(P.x, P.y - 22, 26, 300, '#ffd86a');
  B.charged = true; P.buff = 1;
  gainEn(10);
  floater(P.x, P.y - 54, 'CONCENTRADO', 'small');
  await wait(200);
  P.pose = 'idle';
};

ACT.guarda = async () => {
  log('Caioka assume a guarda.');
  SFX.play('block');
  P.pose = 'guard'; B.guard = true;
  const cleansed = B.pst.teia || B.pst.melancolia;
  B.pst.teia = 0; B.pst.melancolia = 0;
  ringFx(P.x, P.y - 22, 30, 350, '#ffffff');
  await wait(150); ringFx(P.x, P.y - 22, 24, 300, '#bfe8ff');
  gainEn(22);
  if (cleansed) floater(P.x, P.y - 60, 'Efeitos removidos', 'small');
  await wait(300);
};

ACT.laser = async () => {
  B.en -= B.fused ? 0 : laserCost();
  log(state.laser2 ? 'OLHAR DA AURORA!' : 'LASER OCULAR!');
  P.pose = 'laser';
  const ex = P.x + 4, ey = P.y - 34;
  // concentração: brilho cresce nos olhos e partículas convergem
  SFX.play('charge');
  await tween(620, (p) => {
    P.eye = p;
    if (Math.random() < 0.9) { const a = rand(0, 6.28), r = rand(14, 26); spawn(1, ex + Math.cos(a) * r, ey + Math.sin(a) * r, { vx: -Math.cos(a) * r / 14, vy: -Math.sin(a) * r / 14, jit: 0, life: 14, s: 1, c: B.fused ? '#ffe680' : '#ff5050', col: true }); }
    light(ex, ey, 10 + p * 20, B.fused ? '255,230,140' : '255,80,80', 0.5 * p);
  });
  SFX.play('laser');
  const targets = B.alive().sort((a, b) => a.ent.x - b.ent.x);
  let stop = null;
  for (const f of targets) if (f.mirror) { stop = f; break; }
  const endX = stop ? stop.ent.x - 8 : cam.x + W + 10;
  const col = B.fused ? '#ffe680' : state.laser2 ? '#ff7a3a' : '#ff3a3a';
  const beam = { len: 0, th: 2, a: 1 };
  fx.flash = 0.35; fx.flashCol = B.fused ? '255,240,160' : '255,120,120'; fx.shake = 5;
  const done = addFx(1100, (g, p, t) => {
    G = g; const L0 = beam.len;
    g.globalAlpha = beam.a * 0.45; R(ex, ey - beam.th - 3, L0, beam.th * 2 + 6, col);
    g.globalAlpha = beam.a; R(ex, ey - beam.th, L0, beam.th * 2 + 1, col); R(ex, ey - 1, L0, 2, '#ffffff');
    g.globalAlpha = beam.a * 0.7;
    for (let i = 0; i < L0; i += 5) R(ex + i, ey - beam.th - 4 - ((i / 5 + Math.round(t * 30)) % 4), 2, 1, '#ffd0d0');
    E(ex + L0, ey, beam.th + 3, beam.th + 3, '#ffffff');
    g.globalAlpha = 1;
    for (let i = 0; i < L0; i += 24) light(ex + i, ey, 22, B.fused ? '255,230,140' : '255,60,60', 0.4 * beam.a);
  }, { col: true });
  await tween(140, (p) => { beam.len = (endX - ex) * p; fx.flash = 0.35 * (1 - p); });
  const hits = [];
  for (const f of targets) {
    if (stop && f !== stop) { if (f.ent.x > stop.ent.x) continue; }
    const d = calcFoeDmg(f, state.laser2 ? 2.1 : 1.7, { pierce: 1, air: 1, breaker: state.laser2 });
    impactFx(f.ent.x - 4, ey, col, 1.4);
    hits.push(damageFoe(f, d, { big: true, magic: 1, breaker: state.laser2 }));
    await wait(70);
  }
  await tween(380, (p) => { beam.th = 2 + Math.round(Math.sin(p * 18) + 1); P.eye = 1; });
  await Promise.all(hits);
  await tween(220, (p) => { beam.a = 1 - p; P.eye = 1 - p; });
  P.eye = 0; P.pose = 'idle';
  await done.catch(() => {});
};

async function castPose(col, ms = 420) {
  P.pose = 'cast'; P.castCol = col;
  SFX.play('magic');
  await tween(ms, (p) => {
    if (Math.random() < 0.8) { const a = rand(0, 6.28); spawn(1, P.x + 7 + Math.cos(a) * 10, P.y - 37 + Math.sin(a) * 10, { vx: -Math.cos(a) * 0.6, vy: -Math.sin(a) * 0.6, jit: 0, life: 14, s: 1, c: col, col: true }); }
    light(P.x + 7, P.y - 37, 16, '255,255,255', 0.3);
  });
}

ACT.brasa = async (f) => {
  B.en -= B.fused ? 0 : SKILLS.brasa.cost;
  log('Brasa!');
  await castPose('#ff9a3a');
  SFX.play('fire');
  const sx = P.x + 8, sy = P.y - 38, tx = f.ent.x, ty = foeMid(f);
  const ball = { x: sx, y: sy, on: true };
  addFx(5000, (g) => { if (!ball.on) return false; G = g; E(ball.x, ball.y, 4, 4, '#ff6a1a'); E(ball.x, ball.y, 2, 2, '#ffe08a'); light(ball.x, ball.y, 24, '255,140,40', 0.6); }, { col: true });
  await tween(380, (p) => { ball.x = lerp(sx, tx, p); ball.y = lerp(sy, ty, p) - Math.sin(p * Math.PI) * 26; spawn(1, ball.x, ball.y, { vx: rand(-0.3, 0.3), vy: -0.4, life: 16, s: 2, colors: ['#ff9a3a', '#ffd84a', '#ff4a1a'], col: true }); if (Math.random() < 0.5) spawn(1, ball.x, ball.y, { vx: rand(-0.2, 0.2), vy: -0.6, life: 30, s: 2, c: '#8a8a8a' }); });
  ball.on = false;
  spawn(22, tx, ty, { spread: 6, life: 26, s: 2, colors: ['#ff9a3a', '#ffd84a', '#ff4a1a', '#ffffff'], col: true, vy: -1 });
  spawn(14, tx, ty, { spread: 8, life: 50, s: 2, colors: ['#7a7a7a', '#a0a0a0'], vy: -0.5, sway: 0.4 });   // cinzas do vale
  fx.flash = 0.2; fx.flashCol = '255,160,80';
  const d = calcFoeDmg(f, 0.85, { magic: 1 });
  await damageFoe(f, d, { magic: 1 });
  if (!f.mirror || f.dead) {
    if (!(f.mirror)) { f.burn = 3; f.burnDmg = Math.max(2, Math.round(stats().atk * 0.45 * (B.fused ? FUSION.dmgMul : 1))); floater(f.ent.x, foeTop(f) - 10, 'QUEIMANDO', 'burn'); }
  }
  P.pose = 'idle';
};

ACT.mare = async () => {
  B.en -= B.fused ? 0 : SKILLS.mare.cost;
  log('Maré!');
  await castPose('#5ab8ff');
  SFX.play('water');
  const wave = { x: P.x + 10 };
  const fxw = addFx(1300, (g, p, t) => {
    G = g;
    for (let i = 0; i < 46; i++) {
      const x = wave.x - i * 2;
      const h = Math.max(0, 26 * Math.sin((i / 46) * Math.PI) * (1 - p * 0.5));
      R(x, GY - h, 2, h + 2, i % 4 === 0 ? '#bfe8ff' : '#3a9ae8');
      R(x, GY - h, 2, 1, '#ffffff');
    }
    light(wave.x - 40, GY - 10, 40, '80,170,255', 0.35);
  }, { col: true });
  const targets = B.alive();
  const hitDone = new Set();
  const proms = [];
  await tween(800, (p) => {
    wave.x = lerp(P.x + 10, cam.x + W + 60, p);
    if (Math.random() < 0.9) spawn(1, wave.x - rand(0, 40), GY - rand(10, 26), { vx: rand(0.2, 1), vy: -rand(0.5, 1.4), g: 0.06, life: 24, s: 1, c: '#9fd8ff', col: true });
    for (const f of targets) if (!hitDone.has(f) && wave.x - 20 > f.ent.x) {
      hitDone.add(f);
      const d = calcFoeDmg(f, 0.9, { magic: 1, breaker: 1, air: 1 });
      proms.push(damageFoe(f, d, { magic: 1, breaker: 1 }).then(() => { if (!f.mirror && f.hp > 0) { f.wet = 2; } }));
    }
  });
  await Promise.all(proms);
  P.pose = 'idle';
  await fxw;
};

ACT.florescer = async () => {
  B.en -= B.fused ? 0 : SKILLS.florescer.cost;
  log('Florescer!');
  await castPose('#8aff8a');
  SFX.play('heal');
  const st = stats();
  const flowers = [];
  for (let i = 0; i < 14; i++) flowers.push({ x: P.x + rand(-20, 20), c: pick(['#ff8ab0', '#ffd84a', '#ffffff', '#ff5a7a', '#c58bff']), d: rand(0, 0.4) });
  const fxf = addFx(1500, (g, p) => {
    G = g;
    for (const fl of flowers) {
      const k = clamp((p - fl.d) * 3, 0, 1) * (p > 0.8 ? (1 - p) * 5 : 1);
      if (k <= 0) continue;
      L(fl.x, GY, fl.x, GY - 6 * k, '#4a9a3a');
      E(fl.x, GY - 6 * k, 2 * k, 2 * k, fl.c); R(fl.x, GY - 6 * k, 1, 1, '#ffe86a');
    }
    light(P.x, P.y - 20, 40, '160,255,160', 0.35 * (1 - p));
  }, { col: true });
  spawn(20, P.x, P.y - 20, { spread: 14, vx: 0, vy: -0.8, life: 40, s: 2, colors: ['#8aff8a', '#ffd0e0', '#ffffff'], col: true });
  spawn(18, P.x, P.y - 40, { spread: 22, vx: 0.3, vy: 0.4, life: 70, s: 2, colors: ['#4a9a3a', '#7ad05a', '#a8e06a'], col: true, sway: 0.8 });   // folhas da floresta
  const heal = Math.round(st.maxHp * 0.3);
  B.hp = Math.min(st.maxHp, B.hp + heal);
  floater(P.x, P.y - 52, '+' + heal, 'heal');
  B.pst.regen = 3;
  updateBHud();
  await wait(700);
  P.pose = 'idle';
  await fxf;
};

ACT.sombra = async (f) => {
  B.en -= B.fused ? 0 : SKILLS.sombra.cost;
  log('Grilhão de Sombra!');
  await castPose('#a070ff');
  SFX.play('charge');
  const x = f.ent.x, top = foeTop(f), base = f.ent.y;
  const vines = [];
  for (let i = 0; i < 7; i++) vines.push({ x: x + rand(-16, 16), ph: rand(0, 6), h: rand(0.6, 1) });
  const grip = { p: 0 };
  const fxv = addFx(1500, (g, p, t) => {
    G = g;
    const k = Math.min(1, p * 2.2) * (p > 0.85 ? (1 - p) / 0.15 : 1);
    g.globalAlpha = 0.5 * k; E(x, base, 24, 4, '#1a0a2a'); g.globalAlpha = 1;
    for (const v of vines) {
      const H0 = (base - top) * v.h * k;
      for (let y = 0; y < H0; y += 2) {
        const w = Math.sin(y * 0.15 + t * 6 + v.ph) * (4 + grip.p * -2);
        const xx = lerp(v.x, x, grip.p * (y / Math.max(1, H0))) + w;
        R(xx, base - y, 2, 2, y % 6 < 2 ? '#8a4ad0' : '#2a1040');
      }
    }
    if (grip.p > 0.3) { g.globalAlpha = grip.p * k; for (let r = 0; r < 3; r++) ERING(x, foeMid(f) + r * 8 - 8, 14 - r, 3, '#6a2aa0', t * 2 + r, 1); g.globalAlpha = 1; }
    light(x, foeMid(f), 30, '120,60,200', 0.35 * k);
  }, { col: true });
  await wait(450);
  await tween(350, (p) => { grip.p = p; });
  const immune = f.def.boss && f.bindCD > 0;
  const d = calcFoeDmg(f, 0.5, { magic: 1 });
  await damageFoe(f, d, { magic: 1 });
  if (!f.mirror && !f.dead) {
    if (immune) { floater(f.ent.x, foeTop(f) - 12, `RESISTE (${f.bindCD})`, 'block'); }
    else {
      const wasCharging = !!f.charging;
      f.charging = null; f.stun = 1;
      if (f.def.boss) f.bindCD = 3;
      floater(f.ent.x, foeTop(f) - 12, wasCharging ? 'CARGA CANCELADA!' : 'PRESO!', 'crit');
      fx.shake = 3;
    }
  }
  P.pose = 'idle';
  await fxv;
};

ACT.fusao = async () => {
  B.fusionUsed = true;
  state.fusions++;
  await STORY.fusionCutscene(B.firstFusion);
  B.fused = true; B.fuseT = FUSION.turns; B.bond = 100;
  P.fused = true; D.vis = false;
  B.en = 100;
  updateBHud();
  log('FUSÃO! Dano ×1.5, habilidades sem custo e a ULTIMATE SUPREMA disponível.');
};

ACT.suprema = async (f) => {
  log('ULTIMATE SUPREMA — UIVO DA AURORA!');
  await STORY.supremeCutscene(f);
  const st = stats();
  const proms = [];
  for (const x of B.alive()) {
    const d = Math.round(st.atk * (x === f ? 5.5 : 2.6) * FUSION.dmgMul * rand(0.97, 1.03));
    proms.push(damageFoe(x, d, { ult: 1, big: 1, cls: x === f ? 'big' : 'crit' }));
    await wait(80);
  }
  await Promise.all(proms);
  await endFusion(true);
};

async function endFusion(afterUlt) {
  B.fused = false; P.fused = false; B.fuseT = 0;
  fx.satOver = -1;
  if (B.music) MUSIC.play(B.angelPhase ? 'gloria' : B.music[0], { transpose: B.angelPhase ? 0 : B.music[1], fade: 1.5 });
  B.exhaust = FUSION.exhaustTurns; B.dogKO = true; B.bond = 0;
  fx.flash = 0.6; fx.flashCol = '255,240,200';
  spawn(30, P.x, P.y - 24, { spread: 12, vy: -1, life: 36, s: 2, colors: ['#ffe680', '#ffffff', '#ffb0d0'], col: true });
  D.vis = true; D.follow = false; D.expr = 'sleep'; D.x = P.x - 14; D.y = P.y - 10;
  tween(600, (p) => { fx.flash = 0.6 * (1 - p); });
  floater(P.x, P.y - 56, afterUlt ? 'Fusão desfeita' : 'A fusão se desfez', 'small');
  log('A fusão terminou. Caioka está exausto e Dogear dorme.');
  updateBHud();
  await wait(500);
}

/* ---------------------------------------------------------------------
   10. DOGEAR: ajuda automática
   --------------------------------------------------------------------- */
async function dogearAct() {
  if (!state.dogear || B.dogKO || B.fused) return;
  const alive = B.alive(); if (!alive.length) return;
  const f = B.target && !B.target.dead ? B.target : alive[0];
  D.follow = false;
  const sx = D.x, sy = D.y;
  if (Math.random() < 0.25 && B.en < 90) {
    D.expr = 'bark'; SFX.play('bark');
    log('Dogear late! (+10 EN)');
    await tween(260, (p) => { D.y = sy - Math.sin(p * Math.PI) * 6; });
    ringFx(D.x, D.y - 6, 14, 260, '#ffd86a');
    gainEn(10); gainBond(5);
    D.expr = 'happy';
  } else {
    log('Dogear ataca!');
    D.expr = 'determined'; D.fast = true;
    const tx = f.ent.x - 12, ty = foeMid(f);
    await tween(240, (p) => { D.x = lerp(sx, tx, easeOut(p)); D.y = lerp(sy, ty, easeOut(p)) - Math.sin(p * Math.PI) * 12; });
    const d = Math.max(1, Math.round(3 + state.lvl * 0.8));
    impactFx(tx + 4, ty, '#ffd8a0', 0.7);
    damageFoe(f, d, { small: 1 });
    gainBond(6);
    D.expr = 'happy';
    await tween(240, (p) => { D.x = lerp(tx, sx, easeInOut(p)); D.y = lerp(ty, sy, easeInOut(p)); });
    D.fast = false;
  }
  D.follow = true;
}

/* ---------------------------------------------------------------------
   11. TURNO DOS INIMIGOS
   --------------------------------------------------------------------- */
const PROJ = {
  web: (g, x, y) => { G = g; RING(x, y, 4, '#ffffff', 0.5, 1); R(x - 1, y - 1, 3, 3, '#e8e8e8'); },
  rock: (g, x, y) => { G = g; E(x, y, 4, 3, '#8a7a6c'); R(x - 2, y - 2, 2, 1, '#b0a090'); },
  tear: (g, x, y) => { G = g; E(x, y, 2, 3, '#7ac8ff'); R(x, y - 4, 1, 2, '#bfe8ff'); },
  wave: (g, x, y, t) => { G = g; for (let k = 0; k < 3; k++) { g.globalAlpha = 0.8 - k * 0.25; ERING(x + k * 5, y, 3, 7 - k, '#e8e0ff', 0, 1, 0.2, Math.PI / 2, Math.PI * 1.5); } g.globalAlpha = 1; },
  dark: (g, x, y) => { G = g; E(x, y, 5, 5, '#1a0a20'); E(x, y, 3, 3, '#6a2a8a'); R(x - 1, y - 1, 2, 2, '#ff60ff'); },
  beam: (g, x, y, t, sx, sy) => { G = g; L(sx, sy, x, y, '#ffe8a0', 2); L(sx, sy, x, y, '#ffffff', 1); },
  laser: (g, x, y, t, sx, sy) => { G = g; R(Math.min(sx, x), sy - 2, Math.abs(sx - x), 5, '#3a3a5a'); R(Math.min(sx, x), sy - 1, Math.abs(sx - x), 2, '#ffffff'); },
  feather: (g, x, y) => { G = g; L(x - 4, y - 1, x + 4, y + 1, '#ffffff', 2); R(x + 3, y, 2, 1, '#d9b860'); },
  quake: (g, x, y, t) => { G = g; for (let k = -2; k <= 2; k++) R(x + k * 4, GY - 3 - Math.abs(Math.sin(t * 30 + k)) * 6, 3, 4, '#8a7a6c'); },
};

async function foeStrike(f, m, i, n) {
  const e = f.ent;
  const first = i === 0;
  if (first) { await tween(m.fast ? 160 : 280, (p) => { e.wind = p; if (!f.def.big) e.dx = 4 * p; }); }
  e.wind = 0;
  const dur = (n > 1 ? 520 : 700) * (m.fast ? 0.82 : 1) * (i > 0 ? 0.9 : 1);
  const tx = P.x, ty = P.y - 24;
  const timing = timingWindow(tx, ty, dur);
  const kind = m.proj;
  if (!kind) {
    const reach = (P.x + 22 + (f.def.scale || 1) * 6) - e.x;
    await tween(Math.max(0, dur - 200), (p) => { e.dx = 4 + Math.sin(p * 30) * 0.6; });
    e.anim = 'atk';
    await tween(200, (p) => { e.dx = lerp(4, reach, easeIn(p)); });
  } else if (kind === 'pillar' || kind === 'nova' || kind === 'light') {
    e.anim = 'atk';
    const col = kind === 'nova' ? '#ffffff' : '#fff2b0';
    addFx(dur, (g, p, t) => {
      G = g;
      if (kind === 'pillar') { g.globalAlpha = p; R(tx - 6 * p, 0, 12 * p + 1, GY, col); g.globalAlpha = 0.6; RING(tx, GY - 2, 14 * (1 - p) + 4, '#ffe08a', 0.2, 1); }
      else if (kind === 'light') { g.globalAlpha = 0.5 * p; E(tx, ty, 20 * (1 - p) + 4, 20 * (1 - p) + 4, col); }
      else { g.globalAlpha = 0.25 + p * 0.5; E(e.x - 30, e.y, 20 + p * 60, 20 + p * 60, col); fx.bloom = p * 0.6; }
      g.globalAlpha = 1;
      light(tx, ty, 30, '255,240,190', p * 0.6);
    }, { col: true });
    if (kind === 'nova') SFX.play('holy');
    await wait(dur);
  } else {
    e.anim = 'atk';
    const sx = e.x - (f.def.big ? 20 : 10), sy = foeMid(f);
    const pr = { x: sx, y: sy };
    const shotDur = Math.min(dur, 420);
    await wait(dur - shotDur);
    const pfx = addFx(shotDur, (g, p, t) => { PROJ[kind](g, pr.x, pr.y, t, sx, sy); }, { col: kind === 'laser' || kind === 'beam' });
    await tween(shotDur, (p) => { pr.x = lerp(sx, tx + 6, p); pr.y = kind === 'quake' ? GY : lerp(sy, ty, p) - (kind === 'rock' ? Math.sin(p * Math.PI) * 20 : 0); });
    await pfx;
  }
  const r = await timing;
  const st = stats();
  let dmg = f.atk * m.p * f.atkMul * rand(0.9, 1.1);
  dmg *= 1 - st.armor;
  if (B.guard) dmg *= 0.5;
  if (B.fused) dmg *= 0.7;
  if (r === 'good') dmg *= 0.5;
  dmg = Math.max(1, Math.round(dmg));
  if (kind === 'nova') { fx.flash = 0.9; fx.flashCol = '255,250,230'; tween(700, (p) => { fx.flash = 0.9 * (1 - p); fx.bloom = 0.6 * (1 - p); }); }
  let landed = true;
  if (r === 'perfect') {
    landed = false; state.perfects++;
    SFX.play('dodge');
    floater(P.x, P.y - 56, B.guard ? 'CONTRA!' : 'ESQUIVA!', 'dodge');
    P.pose = 'dodge';
    await tween(180, (p) => { P.dx = -12 * Math.sin(p * Math.PI); P.dy = -6 * Math.sin(p * Math.PI); });
    P.dx = 0; P.dy = 0;
    gainBond(8);
    if (B.guard && !kind && !f.dead) {   // contra-ataque na guarda
      P.pose = 'atk'; await swing(-0.6, 2.0, 90);
      slashFx(e.x + e.dx - 12, foeMid(f), 1, 18);
      await damageFoe(f, calcFoeDmg(f, 0.6, { phys: 1 }), { small: 1 });
    }
    P.pose = B.guard ? 'guard' : 'idle';
  } else if (r === 'good') {
    SFX.play('block');
    floater(P.x + 8, P.y - 62, 'BLOQUEIO', 'block');
    impactFx(P.x + 10, P.y - 24, '#bfe8ff');
    P.pose = 'guard';
    gainBond(4);
    await hurtPlayer(dmg);
  } else {
    impactFx(P.x + 6, P.y - 24, '#ffffff', 1.2);
    await hurtPlayer(dmg);
  }
  if (!kind) {
    e.anim = null;
    await tween(240, (p) => { e.dx = lerp(e.dx, 0, easeInOut(p)); });
    e.dx = 0;
  } else e.anim = null;
  return landed;
}

function applyStatus(st) {
  if (st === 'teia' || st === 'both') { B.pst.teia = 2; floater(P.x, P.y - 66, 'PRESO NA TEIA', 'small'); }
  if (st === 'melancolia' || st === 'both') { B.pst.melancolia = 2; floater(P.x, P.y - 72, 'MELANCOLIA', 'small'); }
}

async function summon(B_, kinds, text) {
  log(text);
  for (const k of kinds) {
    if (B.foes.filter((x) => !x.gone).length >= 3) break;
    const f = makeFoe(k, B.opts.sc || 1); f.uid = ++B.uid;
    B.foes.push(f); S.ents.push(f.ent);
    f.intent = f.def.ai(f, B);
  }
  layoutFoes(false);
  const list = B.foes.filter((x) => !x.gone);
  await tween(500, (p) => { list.forEach((f) => { f.ent.x = lerp(f.ent.x || f.homeX, f.homeX, p); if (!f.ent.x) f.ent.x = f.homeX; }); });
  list.forEach((f) => { f.ent.x = f.homeX; });
  for (const f of list) if (f.ent.alpha < 1) f.ent.alpha = 1;
  spawn(20, cam.x + 240, 90, { spread: 40, vy: -0.5, life: 30, s: 2, c: '#ffffff', col: true });
  updateBHud();
  await wait(400);
}

async function foeAct(f) {
  if (f.dead) return;
  f.shield = 0; f.mirror = 0;
  if (f.burn) {
    const d = f.burnDmg; f.burn--;
    floater(f.ent.x, foeTop(f), '-' + d, 'burn');
    spawn(8, f.ent.x, foeMid(f), { spread: 6, vy: -0.8, life: 20, s: 2, colors: ['#ff9a3a', '#ffd84a'], col: true });
    f.hp = Math.max(0, f.hp - d); B.dealt += d;
    updateBHud(); await wait(260);
    if (f.hp <= 0) return;
  }
  if (f.stun) { f.stun = 0; log(`${f.name} está atordoado!`); floater(f.ent.x, foeTop(f), 'Atordoado', 'small'); await wait(500); return; }
  const e = f.ent;
  let key = f.intent, m = f.def.moves[key];
  if (f.charging) {
    f.charging.left--;
    if (f.charging.left > 0) {
      log(`${f.name} continua carregando...`);
      await tween(500, (p) => { e.wind = p * 0.6; light(e.x, foeMid(f), 40, '255,240,200', p * 0.5); });
      e.wind = 0; return;
    }
    key = f.charging.next; m = f.def.moves[key]; f.charging = null;
  } else if (m.t === 'charge') {
    f.charging = { next: m.next, int: !!m.int, brk: m.brk ? Math.round(m.brk * (f.max / f.def.hp)) : 0, dmg: 0, left: m.turns || 1 };
    log(`${f.name} começa a carregar: ${f.def.moves[m.next].n}!`);
    SFX.play('charge');
    await tween(600, (p) => { e.wind = p * 0.8; if (Math.random() < 0.6) spawn(1, e.x + rand(-12, 12), foeMid(f) + rand(-10, 10), { vx: 0, vy: -1, life: 18, s: 1, c: '#ff6a5a', col: true }); });
    e.wind = 0.3;
    f.last = key; f.turn++;
    updateBHud();
    return;
  }
  e.wind = 0;
  f.last = key; f.turn++;
  log(`${f.name}: ${m.n}!`);
  updateBHud();
  if (m.t === 'hit' || m.t === 'drain') {
    const n = m.hits || 1;
    let total = 0;
    for (let i = 0; i < n; i++) {
      const hp0 = B.hp;
      await foeStrike(f, m, i, n);
      total += hp0 - B.hp;
      if (B.hp <= 0) break;
    }
    if (m.t === 'drain' && total > 0 && !f.burn) { const h = Math.round(total * 0.6); f.hp = Math.min(f.max, f.hp + h); floater(f.ent.x, foeTop(f), '+' + h, 'heal'); }
  } else if (m.t === 'debuff') {
    if (m.p) { const landed = await foeStrike(f, { ...m, proj: m.proj || 'wave' }, 0, 1); if (landed) applyStatus(m.st); }
    else applyStatus(m.st);
  } else if (m.t === 'guard') {
    f.shield = m.p;
    SFX.play('block'); ringFx(e.x, foeMid(f), 28, 400, '#ffffff');
    if (m.heal && !f.burn) { const h = Math.round(f.max * m.heal); f.hp = Math.min(f.max, f.hp + h); floater(e.x, foeTop(f), '+' + h, 'heal'); }
    await wait(500);
  } else if (m.t === 'guardAll') {
    SFX.play('block');
    for (const x of B.alive()) { x.shield = Math.max(x.shield, x === f ? 0.7 : m.p); ringFx(x.ent.x, foeMid(x), 26, 400, '#ffffff'); }
    await wait(500);
  } else if (m.t === 'heal') {
    const tg = m.self ? f : B.alive().sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    SFX.play('heal');
    if (tg.burn) { floater(tg.ent.x, foeTop(tg), 'Cura impedida!', 'burn'); log('A queimadura impede a cura!'); }
    else { const h = Math.round(tg.max * m.p * (tg.def.boss && tg !== f ? 0.3 : 1)); tg.hp = Math.min(tg.max, tg.hp + h); floater(tg.ent.x, foeTop(tg), '+' + h, 'heal'); spawn(12, tg.ent.x, foeMid(tg), { spread: 8, vy: -0.8, life: 26, s: 2, c: '#c8ffc8', col: true }); }
    if (m.st) applyStatus(m.st);
    await wait(500);
  } else if (m.t === 'buff') {
    SFX.play('magic');
    const list = m.self ? [f] : B.alive();
    for (const x of list) { x.atkMul = m.p; x.buffT = 2; ringFx(x.ent.x, foeMid(x), 22, 400, '#ff8a6a'); }
    floater(e.x, foeTop(f), 'ATAQUE ↑', 'small');
    await wait(500);
  } else if (m.t === 'mirror') {
    f.mirror = 1; SFX.play('magic');
    ringFx(e.x, foeMid(f), 30, 500, '#bfe8ff');
    floater(e.x, foeTop(f), 'ESPELHO: reflete magia', 'small');
    await wait(500);
  } else if (m.t === 'summon') {
    await summon(B, m.kinds, `${f.name}: ${m.n}!`);
  } else if (m.t === 'copy') {
    const lp = B.lastAct || 'golpe';
    const map = { golpe: 'eCombo', rapido: 'eCorte', carregar: 'eCorte', guarda: 'eGuarda', laser: 'eLaser', brasa: 'eMagia', mare: 'eMagia', florescer: 'eGuarda', fusao: 'eCorte', suprema: 'eCorte' };
    const k2 = map[lp] || 'eCorte'; const m2 = f.def.moves[k2];
    log(`Reflexo imita você: ${m2.n}!`);
    if (m2.t === 'guard') { f.shield = m2.p; ringFx(e.x, foeMid(f), 28, 400, '#ffffff'); await wait(500); }
    else { for (let i = 0; i < (m2.hits || 1); i++) { await foeStrike(f, m2, i, m2.hits || 1); if (B.hp <= 0) break; } }
  }
}

/* ---------------------------------------------------------------------
   12. DESENHO DE APOIO (intenções e alvo) — camada colorida
   --------------------------------------------------------------------- */
function drawIntentIcon(x, y, m, t) {
  const col = { hit: '#ffffff', drain: '#ff8aa0', guard: '#9fd0ff', guardAll: '#9fd0ff', heal: '#8aff8a', buff: '#ff9a6a', debuff: '#c08aff', mirror: '#bfe8ff', copy: '#dddddd', summon: '#ffe08a', charge: '#ff4a3a' }[m.t] || '#fff';
  R(x - 5, y - 5, 11, 10, 'rgba(0,0,0,0.65)');
  const c = col;
  switch (m.t) {
    case 'hit': case 'drain':
      if (m.proj) { R(x - 3, y - 1, 5, 2, c); R(x + 2, y - 2, 2, 4, c); R(x - 4, y - 3, 1, 1, c); R(x - 4, y + 2, 1, 1, c); }
      else { L(x - 3, y + 3, x + 3, y - 3, c, 1); L(x - 2, y + 3, x + 3, y - 2, c, 1); R(x - 3, y + 1, 1, 1, '#d9a93a'); R(x - 1, y + 3, 1, 1, '#d9a93a'); }
      if (m.t === 'drain') R(x + 2, y + 2, 2, 2, '#ff4a6a');
      break;
    case 'guard': case 'guardAll':
      R(x - 3, y - 3, 7, 4, c); R(x - 2, y + 1, 5, 1, c); R(x - 1, y + 2, 3, 1, c); R(x, y + 3, 1, 1, c);
      if (m.t === 'guardAll') { R(x + 4, y - 4, 1, 3, c); R(x - 5, y - 4, 1, 3, c); }
      break;
    case 'heal': R(x - 1, y - 3, 3, 7, c); R(x - 3, y - 1, 7, 3, c); break;
    case 'buff': R(x, y - 3, 1, 7, c); R(x - 1, y - 2, 3, 1, c); R(x - 2, y - 1, 5, 1, c); break;
    case 'debuff': R(x, y - 3, 1, 7, c); R(x - 1, y + 2, 3, 1, c); R(x - 2, y + 1, 5, 1, c); break;
    case 'mirror': R(x, y - 3, 1, 1, c); R(x - 1, y - 2, 3, 1, c); R(x - 2, y - 1, 5, 2, c); R(x - 1, y + 1, 3, 1, c); R(x, y + 2, 1, 1, c); break;
    case 'summon': R(x, y - 3, 1, 7, c); R(x - 3, y, 7, 1, c); R(x - 2, y - 2, 1, 1, c); R(x + 2, y - 2, 1, 1, c); R(x - 2, y + 2, 1, 1, c); R(x + 2, y + 2, 1, 1, c); break;
    case 'copy': R(x - 3, y - 3, 4, 4, c); R(x, y, 4, 4, '#888'); break;
    case 'charge': G.globalAlpha = 0.6 + 0.4 * Math.sin(t * 10); R(x - 1, y - 4, 3, 5, c); R(x - 1, y + 2, 3, 2, c); G.globalAlpha = 1; break;
    default: R(x - 1, y - 1, 3, 3, c);
  }
  if ((m.hits || 1) > 1) for (let k = 0; k < m.hits; k++) R(x - 4 + k * 3, y + 6, 2, 1, c);
}

function drawBattleOverlay(g, t) {
  if (!B || S.mode !== 'battle') return;
  G = g;
  for (const f of B.alive()) {
    const x = Math.round(f.ent.x), y = Math.round(foeTop(f) - 4 + Math.sin(t * 4) * 1);
    let m = f.charging ? f.def.moves[f.charging.next] : f.def.moves[f.intent];
    if (!m) continue;
    const danger = !!f.charging;
    if (danger) { g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 10); R(x - 1, y - 8, 3, 6, '#ff4a3a'); R(x - 1, y - 1, 3, 2, '#ff4a3a'); g.globalAlpha = 1; }
    else drawIntentIcon(x, y - 4, m, t);
    if (B.target === f && B.input) {
      const ay = y - 14 + Math.round(Math.sin(t * 6) * 2);
      R(x - 3, ay, 7, 1, '#ffd84a'); R(x - 2, ay + 1, 5, 1, '#ffd84a'); R(x - 1, ay + 2, 3, 1, '#ffd84a'); R(x, ay + 3, 1, 1, '#ffd84a');
    }
  }
}

/* ---------------------------------------------------------------------
   13. LAÇO DA BATALHA
   --------------------------------------------------------------------- */
function chooseSkill(k) {
  if (!B || !B.input || !actionResolver) return;
  const cost = B.fused ? 0 : (k === 'laser' ? laserCost() : SKILLS[k] ? SKILLS[k].cost : 0);
  if (SKILLS[k] && B.en < cost) return;
  if (k === 'fusao' && !(state.fusionUnlocked && B.bond >= 100 && !B.fusionUsed && !B.dogKO)) return;
  if (k === 'suprema' && !B.fused) return;
  if (k === 'carregar' && B.charged) return;
  SFX.play('select');
  const r = actionResolver; actionResolver = null; B.input = false;
  updateBHud();
  r(k);
}

function battleKeys() {
  if (!B || !B.input) return;
  for (const k of SKILL_ORDER) if (state.skills[k] && kHit('Digit' + SKILLS[k].key, 'Numpad' + SKILLS[k].key)) return chooseSkill(k);
  if (kHit('KeyF')) return chooseSkill(B.fused ? 'suprema' : 'fusao');
  if (kHit('ArrowLeft', 'ArrowRight', 'Tab', 'KeyA', 'KeyD')) {
    const al = B.alive().sort((a, b) => a.ent.x - b.ent.x); if (!al.length) return;
    const i = al.indexOf(B.target); const dir = kHit('ArrowLeft', 'KeyA') ? -1 : 1;
    B.target = al[(i + dir + al.length) % al.length]; SFX.play('select'); updateBHud();
  }
  if (ptr.clicked) {
    const wx = cam.x + ptr.x, wy = ptr.y - cam.oy;
    for (const f of B.alive()) { if (Math.abs(wx - f.ent.x) < (f.def.big ? 50 : 18) && wy > foeTop(f) - 10 && wy < f.ent.y + 4) { B.target = f; SFX.play('select'); updateBHud(); } }
  }
}

function autoPick() {   // jogador automático (testes)
  const al = B.alive();
  const chargingInt = al.find((f) => f.charging && f.charging.int);
  if (chargingInt) { B.target = chargingInt; return 'rapido'; }
  const brk = al.find((f) => f.charging && !f.charging.int && !(f.def.boss && f.bindCD));
  if (brk && state.skills.sombra && B.en >= 35) { B.target = brk; return 'sombra'; }
  if (B.fused) return 'suprema';
  if (state.fusionUnlocked && B.bond >= 100 && !B.fusionUsed && !B.dogKO && al.some((f) => f.def.boss)) return 'fusao';
  const st = stats();
  if (B.hp < st.maxHp * 0.4 && state.skills.florescer && B.en >= 30 && !B.pst.regen) return 'florescer';
  if (B.hp < st.maxHp * 0.25 && B.en < 30) return 'guarda';
  const healer = al.find((f) => !f.burn && !f.mirror && Object.values(f.def.moves).some((m) => m.t === 'heal' || m.t === 'drain'));
  if (healer && state.skills.brasa && B.en >= 20) { B.target = healer; return 'brasa'; }
  if (al.some((f) => f.shield >= 0.6) && state.skills.mare && B.en >= 30) return 'mare';
  if (al.length >= 2 && B.en >= laserCost() + 10 && !al.some((f) => f.mirror)) return 'laser';
  const boss = al.find((f) => f.def.boss && !f.burn && !f.mirror);
  if (boss && state.skills.brasa && B.en >= 20) { B.target = boss; return 'brasa'; }
  const small = al.filter((f) => !f.def.boss).sort((a, b) => a.hp - b.hp)[0];
  if (small && al.length > 1) B.target = small;
  if (!B.charged && Math.random() < 0.15) return 'carregar';
  return 'golpe';
}

function waitAction() {
  return new Promise((res) => {
    B.input = true; actionResolver = res;
    if (!B.target || B.target.dead) B.target = B.alive()[0];
    log(B.opts.prompt || 'Escolha sua ação.');
    P.pose = B.guard ? 'guard' : 'idle';
    updateBHud();
    if (AUTO) setTimeout(() => chooseSkill(autoPick()), 30);
  });
}

async function killFoe(f) {
  if (f.def.onDeath) { const keep = await f.def.onDeath(f, B); if (keep) return; }
  f.dead = true; f.charging = null;
  state.kills = (state.kills || 0) + 1;
  B.xp += f.xp;
  log(`${f.name} foi derrotado!`);
  if (f.def.big) return;
  tween(800, (p) => {
    f.ent.dissolve = p;
    if (Math.random() < 0.5) spawn(1, f.ent.x + rand(-12, 12), f.ent.y - rand(0, 40), { vx: 0, vy: -0.8, life: 22, s: 2, c: '#ffffff' });
  }).then(() => { f.ent.vis = false; f.gone = true; updateBHud(); });
  updateBHud();
}

async function checkFoes() {
  for (const f of [...B.foes]) {
    if (f.dead) continue;
    if (f.def.onHp && f.hp > 0) await f.def.onHp(f, B);
    if (f.hp <= 0) await killFoe(f);
  }
}

async function runBattle(kinds, opts = {}) {
  const st = stats();
  B = {
    opts, foes: [], uid: 0, hp: clamp(state.hp, 1, st.maxHp), en: state.en, bond: clamp(state.aff * 8, 0, 30),
    charged: false, guard: false, pst: { teia: 0, melancolia: 0, regen: 0 }, fused: false, fuseT: 0, fusionUsed: false,
    exhaust: 0, dogKO: false, input: false, target: null, xp: 0, dealt: 0, round: 0, lastAct: null,
    alive() { return this.foes.filter((f) => !f.dead && !f.gone); },
  };
  bui.foes.innerHTML = ''; bui.foes.dataset.sig = '';
  kinds.forEach((k) => { const f = makeFoe(k, opts.sc || 1); f.uid = ++B.uid; B.foes.push(f); });
  S.mode = 'battle'; S.hideProps = true;
  const bossK = kinds.map((k) => k.split('@')[0]).find((k) => BOSS_MUSIC[k]);
  const mus = bossK ? BOSS_MUSIC[bossK] : ['battle', BATTLE_TR[S.lv.ch] || 0];
  B.music = mus;
  MUSIC.play(mus[0], { transpose: mus[1], fade: 0.7, fadeIn: 0.5 });
  cam.x = clamp(cam.x, 0, S.lv.w - W);
  P.x = cam.x + 74; P.dx = 0; P.dy = 0; P.flip = false; P.face = 1; P.pose = 'idle'; P.fused = false; P.eye = 0; P.buff = 0; P.alpha = 1; P.dissolve = 0;
  D.follow = true; D.expr = 'determined';
  B.foes.forEach((f) => S.ents.push(f.ent));
  layoutFoes(true);
  buildSkillButtons();
  hide(ui.xhud); show(ui.bhud); tip(null);
  cam.oy = -16;
  B.foes.forEach((f) => { f.intent = f.def.ai(f, B); });
  updateBHud();
  if (opts.onStart) await opts.onStart(B);
  // entrada dos inimigos
  B.foes.forEach((f) => { if (!f.def.big) { f.ent.dx = 70; f.ent.alpha = 0; } });
  await tween(500, (p) => { B.foes.forEach((f) => { if (!f.def.big) { f.ent.dx = 70 * (1 - easeOut(p)); f.ent.alpha = p; } }); });
  if (opts.tips && opts.tips.length) tip(opts.tips[0]);
  if (opts.surprise) {
    log('Ataque surpresa!');
    for (const f of B.alive()) { await damageFoe(f, calcFoeDmg(f, 1, { phys: 1 }), {}); }
    await checkFoes();
  }
  if (opts.ambush) { log('Emboscada!'); await enemyPhase(); }

  while (true) {
    if (!B.alive().length) return endBattle('win');
    if (B.hp <= 0) return endBattle('lose');
    B.round++;
    if (opts.tips && opts.tips[B.round - 1]) tip(opts.tips[B.round - 1]); else if (B.round > (opts.tips ? opts.tips.length : 0) + 1) tip(null);
    B.guard = false;
    if (opts.onPlayerTurn) await opts.onPlayerTurn(B);
    if (B.saveFusion && !state.fusionUnlocked && STORY.fusionFirst) { B.saveFusion = false; await STORY.fusionFirst(B); }
    let k;
    while (true) {
      k = await waitAction();
      const s = SKILLS[k];
      let target = B.target && !B.target.dead ? B.target : B.alive()[0];
      if (k === 'fusao') { await ACT.fusao(); B.lastAct = k; continue; }   // a fusão não gasta o turno
      B.lastAct = k;
      await ACT[k](target);
      break;
    }
    await checkFoes();
    if (!B.alive().length) return endBattle('win');
    await dogearAct();
    await checkFoes();
    if (!B.alive().length) return endBattle('win');
    if (B.hp <= 0) return endBattle('lose');
    await enemyPhase();
    if (B.hp <= 0) return endBattle('lose');
    // fim da rodada
    if (B.pst.regen) { const h = Math.round(stats().maxHp * 0.06); B.hp = Math.min(stats().maxHp, B.hp + h); floater(P.x, P.y - 50, '+' + h, 'heal'); B.pst.regen--; }
    if (B.pst.teia) B.pst.teia--; if (B.pst.melancolia) B.pst.melancolia--;
    if (B.exhaust) B.exhaust--;
    if (B.fused) { B.fuseT--; if (B.fuseT <= 0) await endFusion(false); }
    updateBHud();
  }
}

async function enemyPhase() {
  for (const f of B.alive()) {
    await foeAct(f);
    await checkFoes();
    if (B.hp <= 0) return;
    if (!B.alive().length) return;
  }
  for (const f of B.alive()) {
    if (f.wet) f.wet--;
    if (f.bindCD) f.bindCD--;
    if (f.buffT) { f.buffT--; if (!f.buffT) f.atkMul = 1; }
    if (!f.charging) f.intent = f.def.ai(f, B);
  }
  updateBHud();
}

async function endBattle(res) {
  B.input = false; tip(null); log('');
  P.buff = 0; P.eye = 0; P.fused = false; B.charged = false;
  D.follow = true; D.expr = res === 'win' ? 'happy' : 'sad'; D.vis = state.dogear;
  if (res === 'lose') {
    state.deaths++;
    log('Caioka caiu...');
    P.pose = 'lying';
    await tween(500, (p) => { P.flash = 0.5 * (1 - p); });
    await wait(900);
    return 'lose';
  }
  await wait(600);
  state.wins++;
  const st = stats();
  state.hp = Math.min(st.maxHp, B.hp + Math.round(st.maxHp * 0.15));
  state.en = clamp(Math.max(B.en, 30) + 10, 0, 100);
  if (B.xp > 0) await gainXp(B.xp);
  return 'win';
}

async function gainXp(n) {
  floater(P.x, P.y - 60, `+${n} XP`, 'small');
  state.xp += n;
  while (state.xp >= xpNeed(state.lvl)) {
    state.xp -= xpNeed(state.lvl);
    const before = stats();
    state.lvl++;
    const after = stats();
    state.hp = Math.min(after.maxHp, state.hp + (after.maxHp - before.maxHp) + Math.round(after.maxHp * 0.2));
    SFX.play('level');
    spawn(24, P.x, P.y - 22, { spread: 14, vx: 0, vy: -1.4, life: 36, s: 2, c: '#ffe08a', col: true });
    ringFx(P.x, P.y - 22, 34, 400, '#ffe08a');
    await toast(`NÍVEL ${state.lvl}`, `Vida máx. ${before.maxHp} → ${after.maxHp} · Ataque ${before.atk} → ${after.atk}`, 'CAIOKA FICOU MAIS FORTE');
  }
}

function cleanupBattle() {
  if (!B) return;
  S.ents = S.ents.filter((e) => !e.battle);
  S.mode = 'explore'; S.hideProps = false;
  hide(ui.bhud); show(ui.xhud); cam.oy = 0;
  musicForLevel();
  P.pose = 'idle'; P.dx = 0; P.fused = false; D.expr = 'happy';
  B = null;
  updateXHud();
}

/* ---------------------------------------------------------------------
   14. ENCONTROS NO MAPA
   --------------------------------------------------------------------- */
async function battleTransition() {
  SFX.play('crit');
  fx.flash = 0.8; fx.flashCol = '255,255,255';
  await tween(260, (p) => { cam.zoom = 1 + 0.25 * p; cam.zx = P.x - cam.x; cam.zy = P.y - 24; fx.flash = 0.8 * (1 - p); });
  await fadeTo(true, 220);
  cam.zoom = 1;
}

async function encounter(ev, mode) {
  S.mode = 'battle';
  hide(ui.prompt);
  await battleTransition();
  // a câmera enquadra a arena de batalha à frente de Caioka
  cam.x = clamp(P.x - 74, 0, S.lv.w - W);
  ev.ents.forEach((e) => (e.vis = false));
  const opts = Object.assign({ sc: ev.sc || S.lv.sc || 1 }, ev.opts || {});
  if (mode === 'surprise') opts.surprise = true;
  if (ev.tips) opts.tips = ev.tips;
  let res;
  const px = P.x;
  while (true) {
    const pr = runBattle(opts.retryFoes || ev.foes, opts);
    await wait(10);
    await fadeTo(false, 400);
    res = await pr;
    if (res === 'win') break;
    await defeatScreen(ev.tipLose);
    S.ents = S.ents.filter((e) => !e.battle);
    state.hp = stats().maxHp; state.en = Math.max(state.en, 50);
    opts.surprise = false;
    cam.x = clamp(px - 74, 0, S.lv.w - W);
  }
  ev.done = true; state.flags[ev.key] = 1;
  await fadeTo(true, 300);
  cleanupBattle();
  P.x = px + 4; P.pose = 'idle';
  S.ents = S.ents.filter((e) => !ev.ents.includes(e));
  if (ev.after) await ev.after();
  await fadeTo(false, 400);
  saveGame();
}

async function defeatScreen(tipText) {
  const tips = [
    'Observe a intenção acima de cada inimigo antes de agir.',
    'A esquiva custa energia: guarde EN para os golpes mais fortes do inimigo.',
    'Inimigos CARREGANDO podem ser interrompidos com Corte Rápido ou presos com Grilhão de Sombra.',
    'Escudos se quebram com Concentrar + ataque, ou com a Maré.',
    'A Guarda reduz o dano, barateia a esquiva e recupera muita energia.',
  ];
  $('#defeat .d-tip').textContent = 'Dica: ' + (tipText || pick(tips));
  await deathSequence();
  const r = await deathChoice();
  await afterDeath();
  if (r === 'menu') { await returnToMenu(); throw ABORT; }
  P.pose = 'idle';
}