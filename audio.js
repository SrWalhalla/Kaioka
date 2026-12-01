'use strict';
/* =====================================================================
   TRILHA SONORA ORIGINAL — sintetizada em tempo real (Web Audio).
   Nenhum arquivo externo: todas as músicas abaixo são composições
   originais escritas para Caioka, em notação de graus da escala.

   Notação da melodia: "grau:duração" em semicolcheias (16 por compasso).
   "r:n" = pausa. Graus acima de 6 sobem uma oitava (7 = tônica aguda).
   O tema principal ("Tema de Caioka") reaparece em várias faixas:
   menor e esparso no início, maior e pleno no final.
   ===================================================================== */

const SCALES = {
  aeolian: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], harm: [0, 2, 3, 5, 7, 8, 11],
  phryg: [0, 1, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11], lydian: [0, 2, 4, 6, 7, 9, 11],
};

// Tema de Caioka (8 compassos) — base do leitmotiv
const THEME = '4:6 3:2 2:4 0:4 | 2:6 3:2 4:8 | 4:4 5:4 7:6 6:2 | 6:8 4:8 | 4:6 3:2 2:4 0:4 | 2:6 1:2 0:8 | 3:4 2:4 1:4 2:4 | 1:8 r:8';

const TRACKS = {
  title: { bpm: 72, root: 50, scale: 'aeolian', chords: [0, 5, 2, 6, 0, 5, 3, 4],
    pad: { vol: 0.05, type: 'triangle', cut: 1400 }, arp: { pat: 'x.x.x.x.x.x.x.x.', vol: 0.025, oct: 1, type: 'triangle' },
    lead: { notes: THEME, vol: 0.06, oct: 1, type: 'bell' }, bass: { pat: 'x...............', vol: 0.06 } },
  vale: { bpm: 60, root: 45, scale: 'aeolian', chords: [0, 5, 3, 4],
    pad: { vol: 0.05, type: 'triangle', cut: 900 }, wind: 0.02,
    lead: { notes: 'r:8 4:8 | 2:16 | r:8 3:4 2:4 | 0:12 r:4', vol: 0.045, oct: 1, type: 'bell' } },
  floresta: { bpm: 84, root: 52, scale: 'dorian', chords: [0, 3, 0, 6, 0, 3, 5, 4],
    pad: { vol: 0.04, type: 'triangle', cut: 1200 }, arp: { pat: 'x..x..x.x..x..x.', vol: 0.03, oct: 1, type: 'pluck' },
    lead: { notes: 'r:8 4:2 5:2 7:4 | 6:6 5:2 4:8 | r:8 2:2 3:2 4:4 | 3:12 r:4 | r:8 4:2 5:2 7:4 | 9:6 8:2 7:8 | 6:4 5:4 4:4 3:4 | 4:12 r:4', vol: 0.045, oct: 1, type: 'flute' },
    drums: { h: '....x.......x...', vol: 0.3 } },
  ruinas: { bpm: 76, root: 48, scale: 'harm', chords: [0, 5, 3, 4],
    pad: { vol: 0.045, type: 'sawtooth', cut: 800 }, bass: { pat: 'x.....x.x.......', vol: 0.07 },
    lead: { notes: '4:4 5:2 4:2 3:8 | 2:4 3:2 2:2 1:8 | 0:4 1:2 2:2 3:4 4:4 | 6:12 r:4', vol: 0.05, oct: 1, type: 'bell' },
    drums: { k: 'x.......x.......', h: '..x...x...x...x.', vol: 0.4 } },
  lago: { bpm: 66, root: 55, scale: 'lydian', chords: [3, 0, 5, 4, 3, 0, 1, 4],
    pad: { vol: 0.045, type: 'triangle', cut: 1100 }, arp: { pat: 'x.x.x.x.x.x.x.x.', vol: 0.022, oct: 1, type: 'bell', spread: 1 },
    lead: { notes: 'r:16 | 4:6 3:2 2:4 0:4 | r:16 | 2:6 3:2 4:8 | r:16 | 4:4 5:4 7:8 | r:16 | 6:8 4:8', vol: 0.04, oct: 1, type: 'flute' } },
  escadaria: { bpm: 92, root: 50, scale: 'major', chords: [0, 4, 5, 3, 0, 4, 3, 4],
    pad: { vol: 0.045, type: 'choir', cut: 1800 }, arp: { pat: 'x.xxx.xxx.xxx.xx', vol: 0.025, oct: 1, type: 'pluck' },
    bass: { pat: 'x.......x...x...', vol: 0.06 },
    lead: { notes: '4:4 5:4 7:8 | 6:4 7:4 8:8 | 9:6 8:2 7:4 4:4 | 5:16 | 4:4 5:4 7:8 | 6:4 7:4 9:8 | 8:4 7:4 6:4 5:4 | 4:16', vol: 0.045, oct: 1, type: 'flute' },
    drums: { k: 'x.......x.......', h: '....x.......x...', vol: 0.35 } },
  rosas: { bpm: 80, root: 53, scale: 'major', chords: [0, 5, 3, 4, 0, 5, 3, 4],
    pad: { vol: 0.05, type: 'triangle', cut: 1600 }, arp: { pat: 'x.x.x.x.x.x.x.x.', vol: 0.025, oct: 1, type: 'pluck' },
    lead: { notes: THEME, vol: 0.05, oct: 1, type: 'flute' }, bass: { pat: 'x.......x.......', vol: 0.05 } },
  battle: { bpm: 132, root: 45, scale: 'aeolian', chords: [0, 0, 5, 6, 0, 0, 3, 4],
    pad: { vol: 0.03, type: 'sawtooth', cut: 1200 }, bass: { pat: 'x.xxx.xxx.xxx.xx', vol: 0.07, type: 'square' },
    arp: { pat: 'xxxxxxxxxxxxxxxx', vol: 0.018, oct: 1, type: 'pluck' },
    lead: { notes: '7:2 r:2 7:2 6:2 4:4 r:4 | 4:2 5:2 6:2 7:2 6:4 4:4 | 5:4 4:4 2:4 4:4 | 6:8 7:8 | 7:2 r:2 7:2 6:2 4:4 r:4 | 4:2 5:2 6:2 7:2 9:4 7:4 | 8:4 7:4 6:4 5:4 | 4:8 1:8', vol: 0.04, oct: 1, type: 'square' },
    drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', vol: 0.55 } },
  boss: { bpm: 144, root: 50, scale: 'phryg', chords: [0, 1, 0, 6, 0, 1, 5, 4],
    pad: { vol: 0.04, type: 'sawtooth', cut: 900 }, bass: { pat: 'xxx.xxx.xx.xxx.x', vol: 0.08, type: 'square' },
    arp: { pat: 'x.x.x.x.x.x.x.x.', vol: 0.02, oct: 1, type: 'square' },
    lead: { notes: '0:4 1:4 3:2 1:2 0:4 | 6:4 5:4 3:8 | 0:4 1:4 3:2 4:2 5:4 | 4:8 1:8 | 7:4 8:4 7:2 5:2 4:4 | 3:4 1:4 0:8 | 1:2 0:2 1:2 3:2 4:4 5:4 | 4:16', vol: 0.045, oct: 1, type: 'saw' },
    drums: { k: 'x..xx...x..xx...', s: '....x.......x..x', h: 'xxxxxxxxxxxxxxxx', vol: 0.6 } },
  jaugon: { bpm: 150, root: 48, scale: 'harm', chords: [0, 0, 5, 4, 0, 0, 1, 4],
    pad: { vol: 0.05, type: 'choir', cut: 700 }, bass: { pat: 'x.x.xx.xx.x.xx.x', vol: 0.09, type: 'square' },
    lead: { notes: '0:2 r:2 0:2 r:2 3:4 2:4 | 1:4 0:4 6:8 | 0:2 r:2 0:2 r:2 3:4 4:4 | 5:4 4:4 3:8 | 7:6 6:2 5:4 4:4 | 3:6 2:2 1:8 | 0:4 1:4 2:4 3:4 | 4:16', vol: 0.045, oct: 1, type: 'saw' },
    drums: { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', h: '..x...x...x...x.', vol: 0.65 } },
  rumouan: { bpm: 108, root: 47, scale: 'aeolian', chords: [0, 5, 2, 6, 0, 5, 3, 4],
    pad: { vol: 0.05, type: 'sawtooth', cut: 1500 }, arp: { pat: 'x.xxx.xxx.xxx.xx', vol: 0.022, oct: 1, type: 'pluck' },
    bass: { pat: 'x.....x.x.......', vol: 0.07 }, lead: { notes: THEME, vol: 0.055, oct: 1, type: 'flute' },
    drums: { k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', vol: 0.45 } },
  gloria: { bpm: 120, root: 50, scale: 'major', chords: [0, 5, 3, 4, 0, 5, 1, 4],
    pad: { vol: 0.06, type: 'choir', cut: 2200 }, arp: { pat: 'xxxxxxxxxxxxxxxx', vol: 0.02, oct: 2, type: 'bell' },
    bass: { pat: 'x.x.x.x.x.x.x.x.', vol: 0.08 }, lead: { notes: THEME, vol: 0.055, oct: 2, type: 'bell' },
    drums: { k: 'x...x...x...x..x', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', vol: 0.6 } },
  gameover: { bpm: 54, root: 50, scale: 'aeolian', chords: [0, 5, 3, 4],
    pad: { vol: 0.05, type: 'triangle', cut: 800 }, lead: { notes: '4:8 3:8 | 2:8 0:8 | r:16 | 1:16', vol: 0.045, oct: 1, type: 'bell' } },
  ending: { bpm: 76, root: 53, scale: 'major', chords: [0, 5, 3, 4, 0, 5, 3, 4],
    pad: { vol: 0.055, type: 'choir', cut: 2000 }, arp: { pat: 'x.xxx.xxx.xxx.xx', vol: 0.025, oct: 1, type: 'bell' },
    bass: { pat: 'x.......x...x...', vol: 0.06 }, lead: { notes: THEME, vol: 0.06, oct: 1, type: 'flute' },
    drums: { k: 'x.......x.......', h: '....x.......x...', vol: 0.3 } },
};

function parseMelody(str) {
  const ev = []; let step = 0;
  str.replace(/\|/g, ' ').split(/\s+/).filter(Boolean).forEach((tok) => {
    const [d, n] = tok.split(':'); const len = parseInt(n || '1', 10);
    if (d !== 'r') ev.push({ step, deg: parseInt(d, 10), len });
    step += len;
  });
  return { ev, len: step };
}

const MUSIC = {
  ac: null, bus: null, sfxBus: null, rev: null, revIn: null, cur: null, fading: [],
  vol: 0.55, sfxVol: 0.8, muted: false, want: null, wantOpt: null,

  loadPrefs() {
    try { const p = JSON.parse(localStorage.getItem('caioka_audio') || 'null'); if (p) { this.vol = p.v; this.sfxVol = p.s; this.muted = !!p.m; } } catch (e) { /* sem armazenamento */ }
  },
  savePrefs() { try { localStorage.setItem('caioka_audio', JSON.stringify({ v: this.vol, s: this.sfxVol, m: this.muted })); } catch (e) { /* sem armazenamento */ } },

  init(ac) {
    if (this.ac) return;
    this.ac = ac;
    this.bus = ac.createGain(); this.bus.connect(ac.destination);
    this.sfxBus = ac.createGain(); this.sfxBus.connect(ac.destination);
    // reverberação sintética (cauda de ruído decrescente)
    const len = Math.floor(ac.sampleRate * 2.6), ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    this.rev = ac.createConvolver(); this.rev.buffer = ir;
    this.revIn = ac.createGain(); this.revIn.gain.value = 0.35;
    this.revIn.connect(this.rev); this.rev.connect(this.bus);
    this.applyVol();
    if (this.want) { const w = this.want; this.want = null; this.play(w, this.wantOpt); }
  },
  applyVol() {
    if (!this.ac) return;
    const t = this.ac.currentTime;
    this.bus.gain.setTargetAtTime(this.muted ? 0 : this.vol, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(this.muted ? 0 : this.sfxVol, t, 0.05);
  },
  setVolume(v, s) { if (v !== undefined) this.vol = v; if (s !== undefined) this.sfxVol = s; this.applyVol(); this.savePrefs(); },
  toggleMute() { this.muted = !this.muted; this.applyVol(); this.savePrefs(); return this.muted; },

  // Troca de faixa com transição suave. Repetir a mesma faixa não reinicia.
  play(name, opt = {}) {
    if (!this.ac) { this.want = name; this.wantOpt = opt; return; }
    const tr = opt.transpose || 0;
    if (this.cur && this.cur.name === name && this.cur.tr === tr) return;
    this.stop(opt.fade ?? 1.4);
    const def = TRACKS[name]; if (!def) return;
    const ac = this.ac, g = ac.createGain();
    g.gain.setValueAtTime(0.0001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(1, ac.currentTime + (opt.fadeIn ?? 1.2));
    g.connect(this.bus);
    const send = ac.createGain(); send.gain.value = 1; g.connect(send); send.connect(this.revIn);
    const mel = def.lead ? parseMelody(def.lead.notes) : null;
    const p = { name, tr, def, g, mel, step: 0, next: ac.currentTime + 0.08, timer: null };
    p.timer = setInterval(() => this.tick(p), 40);
    this.cur = p;
  },
  stop(fade = 1.2) {
    const p = this.cur; if (!p) return;
    this.cur = null;
    const t = this.ac.currentTime;
    p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(Math.max(0.0001, p.g.gain.value), t);
    p.g.gain.exponentialRampToValueAtTime(0.0001, t + fade);
    clearInterval(p.timer);
    setTimeout(() => { try { p.g.disconnect(); } catch (e) { /* já desconectado */ } }, (fade + 3) * 1000);
  },

  midi(def, deg, oct, tr) {
    const sc = SCALES[def.scale];
    const o = Math.floor(deg / 7), i = ((deg % 7) + 7) % 7;
    return def.root + tr + sc[i] + 12 * (o + oct);
  },
  tick(p) {
    const ac = this.ac, def = p.def, sp = 60 / def.bpm / 4;
    while (p.next < ac.currentTime + 0.25) { this.step(p, p.step, p.next, sp); p.step++; p.next += sp; }
  },
  step(p, s, t, sp) {
    const def = p.def, bars = def.chords.length, bar = Math.floor(s / 16) % bars, st = s % 16;
    const ch = def.chords[bar], tr = p.tr;
    const tones = [ch, ch + 2, ch + 4];
    if (def.pad && st === 0) tones.forEach((d) => this.voice(p, def.pad.type, this.midi(def, d, 0, tr), t, sp * 16, def.pad.vol, def.pad.cut));
    if (def.bass && def.bass.pat[st] === 'x') this.voice(p, def.bass.type === 'square' ? 'bassq' : 'bass', this.midi(def, ch, -1, tr), t, sp * 1.8, def.bass.vol);
    if (def.arp && def.arp.pat[st] === 'x') {
      const order = def.arp.spread ? [0, 1, 2, 3, 2, 1] : [0, 1, 2, 1];
      const k = order[Math.floor(s / 1) % order.length];
      const d = k === 3 ? ch + 7 : tones[k];
      this.voice(p, def.arp.type, this.midi(def, d, def.arp.oct, tr), t, sp * 1.5, def.arp.vol);
    }
    if (p.mel) {
      const ms = s % Math.max(p.mel.len, 16);
      for (const e of p.mel.ev) if (e.step === ms) this.voice(p, def.lead.type, this.midi(def, e.deg, def.lead.oct, tr), t, sp * e.len, def.lead.vol);
    }
    if (def.drums) {
      const dv = def.drums.vol;
      if (def.drums.k && def.drums.k[st] === 'x') this.drum(p, 'k', t, dv);
      if (def.drums.s && def.drums.s[st] === 'x') this.drum(p, 's', t, dv);
      if (def.drums.h && def.drums.h[st] === 'x') this.drum(p, 'h', t, dv * (st % 4 === 0 ? 1 : 0.6));
    }
    if (def.wind && st === 0 && bar % 2 === 0) this.drum(p, 'wind', t, def.wind);
  },
  voice(p, type, m, t, dur, vol, cut = 2400) {
    const ac = this.ac, f = 440 * Math.pow(2, (m - 69) / 12);
    const g = ac.createGain(); g.connect(p.g);
    const flt = ac.createBiquadFilter(); flt.type = 'lowpass'; flt.connect(g);
    const osc = (tp, fr, det = 0) => { const o = ac.createOscillator(); o.type = tp; o.frequency.value = fr; o.detune.value = det; o.connect(flt); o.start(t); o.stop(t + dur + 1.6); return o; };
    let a = 0.01, rel = 0.25;
    switch (type) {
      case 'triangle': case 'sawtooth': case 'choir':
        flt.frequency.value = cut; a = Math.min(0.6, dur * 0.3); rel = 1.2;
        osc(type === 'choir' ? 'sine' : type, f, -7); osc(type === 'choir' ? 'triangle' : type, f, 7);
        if (type === 'choir') { const v = osc('sine', f * 2, 3); const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 5; lg.gain.value = 4; lfo.connect(lg); lg.connect(v.detune); lfo.start(t); lfo.stop(t + dur + 1.6); }
        break;
      case 'bass': flt.frequency.value = 600; osc('triangle', f); rel = 0.15; break;
      case 'bassq': flt.frequency.value = 500; osc('square', f); osc('triangle', f / 2); rel = 0.1; break;
      case 'pluck': flt.frequency.value = 2600; osc('triangle', f); osc('square', f * 2, 0); vol *= 0.7; rel = 0.18; dur = Math.min(dur, 0.12); break;
      case 'bell': flt.frequency.value = 5000; osc('sine', f); osc('sine', f * 2.01); osc('sine', f * 3.98); rel = 1.4; dur = Math.min(dur, 0.25); break;
      case 'flute': {
        flt.frequency.value = 2200; a = 0.06; rel = 0.3;
        const o = osc('triangle', f); osc('sine', f * 2);
        const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 5.5; lg.gain.value = 9; lfo.connect(lg); lg.connect(o.detune); lfo.start(t + 0.15); lfo.stop(t + dur + 1);
        break;
      }
      case 'square': flt.frequency.value = 1800; osc('square', f); rel = 0.08; vol *= 0.7; break;
      case 'saw': flt.frequency.value = 1500; osc('sawtooth', f, -5); osc('sawtooth', f, 5); rel = 0.1; vol *= 0.7; break;
      default: osc('sine', f);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.setValueAtTime(vol, t + Math.max(a, dur * 0.85));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + rel);
    setTimeout(() => { try { g.disconnect(); } catch (e) { /* ok */ } }, (t - ac.currentTime + dur + 2) * 1000);
  },
  drum(p, k, t, vol) {
    const ac = this.ac, g = ac.createGain(); g.connect(p.g);
    if (k === 'k') {
      const o = ac.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
      o.connect(g); g.gain.setValueAtTime(0.22 * vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); o.start(t); o.stop(t + 0.3);
      return;
    }
    const dur = k === 'h' ? 0.04 : k === 's' ? 0.16 : 1.6;
    const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(); src.buffer = buf;
    const f = ac.createBiquadFilter();
    f.type = k === 'wind' ? 'bandpass' : 'highpass'; f.frequency.value = k === 'h' ? 7000 : k === 's' ? 1500 : 500;
    if (k === 'wind') { f.Q.value = 0.8; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(900, t + 0.8); f.frequency.linearRampToValueAtTime(300, t + 1.6); }
    src.connect(f); f.connect(g);
    const pk = (k === 'h' ? 0.05 : k === 's' ? 0.12 : 0.5) * vol;
    g.gain.setValueAtTime(k === 'wind' ? 0.0001 : pk, t);
    if (k === 'wind') g.gain.linearRampToValueAtTime(pk, t + 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.start(t); src.stop(t + dur + 0.05);
    if (k === 's') { const o = ac.createOscillator(); o.frequency.value = 190; const og = ac.createGain(); og.gain.setValueAtTime(0.06 * vol, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); o.connect(og); og.connect(p.g); o.start(t); o.stop(t + 0.12); }
  },
};
MUSIC.loadPrefs();

// Faixa de cada situação
const THEME_MUSIC = { vale: 'vale', floresta: 'floresta', ruinas: 'ruinas', lago: 'lago', escadaria: 'escadaria', rosas: 'rosas' };
const BOSS_MUSIC = { mairac: ['boss', 0], vipac: ['boss', -3], juida: ['boss', 3], jaugon: ['jaugon', 0], rumouan: ['rumouan', 0], angel: ['gloria', 0] };
const BATTLE_TR = { 1: 0, 2: 2, 3: 3, 4: 5, 5: 7, 6: 7 };
function musicForLevel() { if (S.lv) MUSIC.play(THEME_MUSIC[S.lv.theme] || 'vale'); }
