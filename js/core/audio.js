'use strict';
/* ---------- 2. AUDIO ---------- */
const A = {
  ctx: null, master: null, music: null, nbuf: null,
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC(); try { this.ctx.onstatechange = () => { const st = this.ctx.state; if ((st === 'interrupted' || (st === 'suspended' && !G.sleeping)) && typeof pauseGame === 'function') pauseGame(); }; } catch (e) {} this.master = this.ctx.createGain(); this.master.gain.value = 0.7;
      try { const c = this.ctx, comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2; comp.connect(c.destination);
        const len = Math.floor(c.sampleRate * 1.7), ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
        const conv = c.createConvolver(); conv.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.22; this.master.connect(comp); this.master.connect(wet); wet.connect(conv); conv.connect(comp); this.comp = comp;
      } catch (e) { this.master.connect(this.ctx.destination); }
      this.music = this.ctx.createGain(); this.music.gain.value = 0.38; this.music.connect(this.master); this.out = this.master; this.sfxBus = this.ctx.createGain(); this.sfxBus.connect(this.out); this.rainBus = this.ctx.createGain(); this.rainBus.connect(this.out); this.master = this.sfxBus; volApply(); // v50: effects / music / rain each have their own volume
      const n = this.ctx.sampleRate * 2; this.nbuf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
      const d = this.nbuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') this.ctx.resume();
  },
  tone(f, type, d, v = 0.1, slide = null, delay = 0, dest = null) {
    if (!this.ctx || (!dest && !Cfg.sfx)) return;
    const t = dest ? delay : this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(dest || this.master); o.start(t); o.stop(t + d + 0.03);
  },
  voice(f, d, v, f1, f2, slide) {
    if (!this.ctx || !Cfg.sfx) return; const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.linearRampToValueAtTime(slide, t + d);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5 + Math.random() * 4; lg.gain.value = f * 0.06; lfo.connect(lg); lg.connect(o.frequency);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.25); g.gain.setValueAtTime(v, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    for (const [fq, q] of [[f1, 6], [f2, 8]]) { const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(fq, t); bp.frequency.linearRampToValueAtTime(fq * 0.8, t + d); bp.Q.value = q; o.connect(bp); bp.connect(g); }
    g.connect(this.master); o.start(t); lfo.start(t); o.stop(t + d + 0.05); lfo.stop(t + d + 0.05);
  },
  noise(d, v = 0.2, ftype = null, fq = 1000, at = null, dest = null) {
    if (!this.ctx || (!dest && !Cfg.sfx)) return;
    const t = at != null ? at : this.ctx.currentTime;
    const s = this.ctx.createBufferSource(); s.buffer = this.nbuf;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    let node = s; if (ftype) { const f = this.ctx.createBiquadFilter(); f.type = ftype; f.frequency.value = fq; s.connect(f); node = f; }
    node.connect(g); g.connect(dest || this.master); s.start(t, Math.random() * 0.8); s.stop(t + d + 0.03);
  }
};
const Amb = {
  node: null,
  start() {
    if (!A.ctx || this.node || !Cfg.sfx) return; const inB = G.state === 'base'; if (!inB && (!outdoor() || !Cfg.hq)) return;
    const c = A.ctx, mk = pan => { const s = c.createBufferSource(); s.buffer = A.nbuf; s.loop = true; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = inB ? 1500 : 2200; bp.Q.value = 0.4; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5000; const g = c.createGain(); g.gain.value = 0.0001; let out = g; if (c.createStereoPanner && pan) { const pn = c.createStereoPanner(); pn.pan.value = pan; g.connect(pn); out = pn; } s.connect(bp); bp.connect(lp); lp.connect(g); out.connect(A.rainBus || A.master); s.start(0, Math.random() * 1.5); return { s, g, lp }; };
    if (!inB) { const M = mk(0); M.g.gain.exponentialRampToValueAtTime(0.06, c.currentTime + 1.5); this.node = { ch: [M] }; return; }
    const ws = c.createBufferSource(); ws.buffer = A.nbuf; ws.loop = true; const wl = c.createBiquadFilter(); wl.type = 'lowpass'; wl.frequency.value = 420; wl.Q.value = 5; const wg = c.createGain(); wg.gain.value = 0.0001; const lfo = c.createOscillator(); lfo.frequency.value = 0.13; const lg = c.createGain(); lg.gain.value = 200; lfo.connect(lg); lg.connect(wl.frequency); ws.connect(wl); wl.connect(wg); wg.connect(A.rainBus || A.master); ws.start(); lfo.start();
    this.node = { ch: [mk(-0.85), mk(0.85)], w: { s: ws, g: wg, lfo } }; this.win(true);
  },
  win(init) { const n = this.node; if (!n || !n.w || G.state !== 'base') return; const t = A.ctx.currentTime, tc = init ? 0.6 : 0.15, sh = [!!Save.winL, !!Save.winR];
    n.ch.forEach((q, i) => { q.lp.frequency.setTargetAtTime(sh[i] ? 900 : 6500, t, tc); q.g.gain.setTargetAtTime(sh[i] ? 0.03 : 0.13, t, tc); });
    n.w.g.gain.setTargetAtTime(!sh[0] && !sh[1] ? 0.1 : 0.0001, t, tc * 2); },
  stop() { if (!this.node) return; const n = this.node; this.node = null; const t = A.ctx.currentTime; try { for (const q of n.ch) { q.g.gain.setTargetAtTime(0.0001, t, 0.2); q.s.stop(t + 0.8); } if (n.w) { n.w.g.gain.setTargetAtTime(0.0001, t, 0.2); n.w.s.stop(t + 0.8); n.w.lfo.stop(t + 0.8); } } catch (e) {} }
};
const lastSfx = {};
const sfx = (name, fn, gap = 0) => { const now = performance.now(); if (gap && lastSfx[name] && now - lastSfx[name] < gap) return; lastSfx[name] = now; try { fn(); } catch (e) {} };
const SFX = {
  bolt: () => sfx('bolt', () => { A.tone(900, 'triangle', 0.09, 0.07, 280); A.noise(0.05, 0.1, 'highpass', 3000); }, 30),
  swing: () => sfx('swing', () => A.noise(0.14, 0.3, 'bandpass', 700)),
  flare: () => sfx('flare', () => { A.tone(300, 'sawtooth', 0.15, 0.06, 900); A.noise(0.3, 0.1, 'highpass', 2000); }),
  knife: () => sfx('knife', () => { A.noise(0.06, 0.14, 'highpass', 4000); A.tone(1300, 'sine', 0.05, 0.03, 600); }, 40),
  hit: () => sfx('hit', () => { A.noise(0.08, 0.28, 'lowpass', 1300); A.tone(180, 'sine', 0.06, 0.08, 90); }, 35),
  kill: () => sfx('kill', () => { A.tone(130, 'sine', 0.18, 0.16, 38); A.noise(0.16, 0.3, 'bandpass', 420); A.noise(0.08, 0.12, 'highpass', 2600); if (Math.random() < 0.35) A.voice(rand(90, 140), 0.35, 0.05, 520, 1100, rand(50, 70)); }, 40),
  hurt: () => sfx('hurt', () => { A.tone(220, 'square', 0.16, 0.09, 70); A.tone(90, 'sine', 0.2, 0.25, 45); A.noise(0.1, 0.2, 'bandpass', 900); }),
  block: () => sfx('block', () => { A.tone(1500, 'square', 0.05, 0.05, 900); A.tone(700, 'square', 0.08, 0.04, 500); }, 60),
  pickup: () => sfx('pickup', () => { A.tone(700, 'sine', 0.07, 0.05); A.tone(1050, 'sine', 0.09, 0.05, null, 0.06); }, 60),
  heal: () => sfx('heal', () => [523, 659, 784, 1046].forEach((f, i) => A.tone(f, 'sine', 0.22, 0.07, null, i * 0.07))),
  special: () => sfx('special', () => { A.tone(220, 'sawtooth', 0.45, 0.1, 880); A.noise(0.35, 0.15, 'bandpass', 1500); }),
  ult: () => sfx('ult', () => { A.tone(110, 'sawtooth', 1.0, 0.18, 440); A.tone(165, 'square', 1.0, 0.08, 660); A.noise(0.8, 0.25, 'lowpass', 900); }),
  explode: () => sfx('explode', () => { A.noise(0.9, 0.55, 'lowpass', 420); A.tone(90, 'sine', 0.7, 0.4, 28); A.tone(60, 'sawtooth', 0.5, 0.12, 25); A.noise(0.15, 0.25, 'highpass', 3000); }, 70),
  roar: () => sfx('roar', () => { A.voice(85, 1.3, 0.22, 380, 900, 55); A.voice(62, 1.4, 0.18, 300, 700, 40); A.noise(1.0, 0.3, 'lowpass', 400); A.tone(45, 'sine', 1.2, 0.3, 30); }),
  spit: () => sfx('spit', () => A.noise(0.22, 0.18, 'bandpass', 600), 80),
  click: () => sfx('click', () => A.tone(520, 'square', 0.04, 0.05)),
  roll: () => sfx('roll', () => A.noise(0.18, 0.18, 'bandpass', 1800)),
  dash: () => sfx('dash', () => { A.noise(0.25, 0.25, 'bandpass', 2500); A.tone(400, 'sine', 0.2, 0.08, 1300); }),
  buzz: () => sfx('buzz', () => A.tone(110, 'square', 0.08, 0.05), 250),
  thunder: () => sfx('thunder', () => { A.noise(2.8, 0.1, 'lowpass', 160); A.tone(42, 'sine', 2.2, 0.035, 28); }),
  zap: () => sfx('zap', () => { A.tone(1800, 'square', 0.1, 0.04, 200); A.noise(0.1, 0.1, 'highpass', 5000); }, 120),
  groan: () => sfx('groan', () => { const f = rand(75, 130), v = pick([[500, 1000], [700, 1150], [400, 850], [600, 1700]]); A.voice(f, rand(0.7, 1.4), 0.07, v[0], v[1], f * rand(0.6, 0.85)); }, 900)
};
const NOTES = { c: 130.81, C: 65.41, D: 73.42, E: 82.41, F: 87.31, G: 98.0, A: 110.0, B: 123.47, b: 58.27 };
const TRACKS = {
  menu: { prog: [0, 7, 5, 0], tempo: 72, kick: 'x.......x.......', snare: '................', hat: '....x.......x...', bass: 'D.......F.......', lead: 'D...F...A...F...' },
  base: { prog: [0, 5, -3, 7], tempo: 74, kick: 'x.......x..x....', snare: '....x.......x...', hat: '..x...x...x.x.x.', bass: 'C.......A.......', lead: 'E.G.B...C.E.G...', bw: 'sine', kv: 0.45, sv: 0.12, lv: 0.035, ld: 0.9, pad: true },
  metro: { prog: [0, 0, 3, -2], tempo: 96, kick: 'x...x...x...x...', snare: '....x.......x..x', hat: '..x...x...x...x.', bass: 'E.E...E.G...F.E.', lead: '' },
  lab: { prog: [0, 1, 0, -2], tempo: 116, kick: 'x.x...x.x.x.....', snare: '....x.......x...', hat: 'xxxxxxxxxxxxxxxx', bass: 'F.F.F.F.E.E.D.D.', lead: 'A.......G.......' },
  crypt: { prog: [0, -4, -2, -5], tempo: 80, kick: 'x.......x..x....', snare: '........x.......', hat: 'x...x...x...x...', bass: 'A.....A.F.....E.', lead: 'A...C...E...D...' },
  streets: { prog: [0, -2, 3, 0], tempo: 104, kick: 'x..x..x...x.x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'D..D..C.b.....A.', lead: 'D.......F...E...' }
};
const Music = {
  on: false, track: null, step: 0, next: 0, timer: null, boss: false, bar: 0, int: 0,
  play(name) { if (!A.ctx) return; this.track = TRACKS[name] || TRACKS.menu; if (!this.on) { this.on = true; this.step = 0; this.bar = 0; this.next = A.ctx.currentTime + 0.05; this.tick(); } },
  stop() { this.on = false; clearTimeout(this.timer); },
  tick() {
    if (G.sleeping || document.hidden) { this.timer = setTimeout(() => this.tick(), 250); return; }
    if (!this.on) return; const tempo = this.track.tempo * (this.boss ? 1.28 : 1);
    while (this.next < A.ctx.currentTime + 0.12) { if (Cfg.music) this.note(this.step, this.next); this.next += 15 / tempo; this.step = (this.step + 1) % 16; if (!this.step) this.bar++; }
    this.timer = setTimeout(() => this.tick(), 25);
  },
  note(s, t) {
    const T = this.track, M = A.music, c = A.ctx, P = T.prog || [0, 0, -2, -4], semi = P[this.bar % P.length], tr = Math.pow(2, semi / 12), fill = this.bar % 4 === 3 && s >= 12, hot = this.int > 0.45 || this.boss;
    if (fill && (s % 2 === 0 || this.boss)) A.noise(0.09, (T.sv || 0.3) * (0.6 + (s - 12) * 0.12), 'bandpass', 1500 + s * 60, t, M);
    if (hot && s % 2 === 1 && T.tempo > 85) { const b2 = T.bass[s - (s % 4)] || T.bass[0]; const nb = NOTES[b2 !== '.' ? b2 : T.bass.replace(/\./g, '')[0]]; if (nb) A.tone(nb / 2 * tr, 'square', 0.09, 0.05, null, t, M); }
    if (hot && s % 4 === 2) A.noise(0.12, 0.07, 'highpass', 6000, t, M);
    if (this.bar % 8 === 0 && s === 0) { A.noise(1.6, 0.12, 'highpass', 4000, t, M); }
    if (T.kick[s] === 'x' || (this.boss && s % 4 === 0)) { const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(M); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12); g.gain.setValueAtTime(T.kv || 0.8, t); g.gain.exponentialRampToValueAtTime(0.01, t + 0.35); o.start(t); o.stop(t + 0.36); }
    if (T.snare[s] === 'x' || (this.boss && s === 14)) A.noise(0.15, T.sv || 0.32, 'bandpass', 1800, t, M);
    if (T.hat[s] === 'x') A.noise(0.03, 0.12, 'highpass', 8000, t, M);
    const b = T.bass[s]; if (b && b !== '.') { A.tone((NOTES[b] * tr) / 2, 'sine', T.pad ? 1.4 : 0.3, 0.16, null, t, M); A.tone((NOTES[b] * tr), T.bw || 'sawtooth', T.pad ? 1.6 : 0.22, T.pad ? 0.22 : 0.15, null, t, M); if (T.pad) [2, 2.52, 3, 3.78].forEach(m => A.tone((NOTES[b] * tr) * m, 'triangle', 2.2, 0.018, null, t, M)); }
    const l = T.lead && (this.bar % 4 === 1 ? T.lead[(s + 8) % 16] : T.lead[s]); if (l && l !== '.' && !(this.bar % 4 === 2 && !hot)) { A.tone((NOTES[l] * (this.bar % 2 ? tr * 1.0 : tr)) * 4, 'triangle', T.ld || 0.5, T.lv || 0.05, null, t, M); A.tone((NOTES[l] * (this.bar % 2 ? tr * 1.0 : tr)) * 4 * 1.006, 'sine', (T.ld || 0.5) * 1.4, (T.lv || 0.05) * 0.6, null, t, M); A.tone((NOTES[l] * (this.bar % 2 ? tr * 1.0 : tr)) * 2, 'sine', (T.ld || 0.5) * 1.8, (T.lv || 0.05) * 0.4, null, t + 0.01, M); }
  }
};
