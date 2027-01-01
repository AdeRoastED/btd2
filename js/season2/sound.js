'use strict';
/* ===== S2 SOUND POLISH (all sounds are made by code, no audio files) ===== */
const S2S = {
  at(d) { return A.ctx ? A.ctx.currentTime + d : 0; },
  hit() { A.tone(55, 'sawtooth', 1.1, 0.15, 38); A.tone(41, 'sine', 1.3, 0.25, 30); A.noise(0.7, 0.28, 'lowpass', 220); },
  stab(fs, d, v, type = 'square', delay = 0.06) { fs.forEach(f => A.tone(f, type, d, v, f * 0.985, delay)); },
  sting(kind, key) { if (!A.ctx || !Cfg.sfx) return; sfx('s2sting', () => {
    if (kind === 'sub') { A.tone(98, 'square', 0.45, 0.09, 62); A.noise(0.3, 0.2, 'lowpass', 400); this.stab([196, 233], 0.35, 0.035, 'sawtooth', 0.04); }
    else { this.hit(); this.stab([146.8, 174.6, 207.7], 0.7, 0.04); this.stab([138.6, 164.8, 196], 1.1, 0.035, 'sawtooth', 0.55); }
    const K = {
      trucker: () => { [0.9, 1.25].forEach(t => { A.tone(233, 'sawtooth', 0.32, 0.06, null, t); A.tone(294, 'sawtooth', 0.32, 0.05, null, t); }); },
      avalanche: () => { for (let i = 0; i < 9; i++) A.tone(1700 + Math.random() * 1400, 'sine', 0.5, 0.022, null, 0.5 + i * 0.07); },
      general: () => { for (let i = 0; i < 12; i++) A.noise(0.06, 0.12 + i * 0.012, 'bandpass', 1900, this.at(0.45 + i * 0.045)); A.noise(0.25, 0.3, 'bandpass', 1500, this.at(1.0)); },
      founder: () => { [110, 164.8, 220, 261.6].forEach(f => A.tone(f, 'sine', 1.8, 0.05, f * 0.97, 0.6)); A.tone(55, 'triangle', 2, 0.1, 49, 0.6); },
      tollbooth: () => this.kaching(0.35),
      skater: () => { A.tone(500, 'sine', 0.5, 0.05, 1500, 0.3); A.noise(0.5, 0.08, 'bandpass', 3000, this.at(0.3)); },
      drill: () => A.tone(2600, 'sine', 0.4, 0.06, 2950, 0.35),
      subjectone: () => this.whoosh(0.3)
    }; (K[key] || (() => {}))();
  }, 400); },
  kaching(d = 0) { A.tone(1568, 'triangle', 0.08, 0.06, null, d); A.tone(2093, 'triangle', 0.35, 0.06, null, d + 0.07); A.tone(2637, 'sine', 0.4, 0.035, null, d + 0.07); A.noise(0.06, 0.12, 'highpass', 5000, this.at(d)); },
  coins() { sfx('s2coin', () => this.kaching(0), 250); },
  spin() { sfx('s2spin', () => { A.tone(380, 'sine', 0.6, 0.05, 1200); A.noise(0.9, 0.07, 'bandpass', 2600); }, 400); },
  shout() { sfx('s2shout', () => { A.voice(150, 0.45, 0.09, 600, 1300, 120); A.voice(160, 0.3, 0.07, 650, 1400, 130); }, 400); },
  whoosh(d = 0) { if (!A.ctx) return; A.tone(520, 'sine', 0.7, 0.04, 140, d); A.tone(780, 'sine', 0.6, 0.02, 210, d + 0.05); A.noise(0.6, 0.09, 'bandpass', 900, this.at(d)); },
  phase(on) { sfx('s2phase', () => on ? this.whoosh(0) : A.tone(160, 'sine', 0.35, 0.05, 420), 600); },
  morph() { sfx('s2morph', () => { A.tone(60, 'sawtooth', 1.7, 0.12, 180); A.tone(90, 'square', 1.7, 0.05, 260); A.noise(1.6, 0.18, 'lowpass', 500); }, 1500); },
  horn() { sfx('s2horn', () => { A.tone(349, 'square', 0.22, 0.05); A.tone(440, 'square', 0.22, 0.04); }, 900); },
  crackle() { if (!A.ctx || !Cfg.sfx || document.hidden) return; if (Math.random() < 0.09) A.noise(0.02 + Math.random() * 0.04, 0.02 + Math.random() * 0.05, 'highpass', 1800 + Math.random() * 2500); if (Math.random() < 0.006) A.noise(0.5, 0.04, 'lowpass', 300); },
  sizzle() { if (!A.ctx || !Cfg.sfx) return; if (Math.random() < 0.25) A.noise(0.08, 0.025, 'highpass', 5500); }
};
{ // hooks: each sound sits on an existing moment, nothing else changes
  const _zs = zombieSpecial; zombieSpecial = function (z, ...r) {
    const c0 = z.coinCd, s0 = z.spinT, w0 = z.whT, g0 = z.phasedS1; const v = _zs.call(this, z, ...r);
    if (z.type === 'tollbooth' && z.coinCd === 150 && c0 !== 150) S2S.coins();
    if (z.type === 'skater' && z.spinT === 70 && s0 !== 70) S2S.spin();
    if (z.type === 'drill' && z.whT === 40 && w0 !== 40 && z.whK === 'shout') S2S.shout();
    if (z.type === 'subjectone' && g0 !== undefined && g0 !== z.phasedS1 && Math.abs(z.x - G.cam.x - VW / 2) < VW * 0.6) S2S.phase(z.phasedS1);
    return v; };
  const _ig = s2IntroGo; s2IntroGo = function (o) { _ig(o); if (G.state === 'bintro' && G.bi) S2S.sting(o.kind, o.key); };
  const _p2 = BOSSES.founder.onPhase2; BOSSES.founder.onPhase2 = b => { _p2(b); S2S.morph(); };
  const _ro = renderOutpost; renderOutpost = function () { _ro.apply(this, arguments); if (G.outpost && !G.stargaze) { S2S.crackle(); if (G.braai && G.braai.items.some(i => i.st === 'grill')) S2S.sizzle(); } };
  if (typeof damageCore === 'function') { const _dc = damageCore; damageCore = function (...a) { const C = G.convoy, h0 = C && C.hp; const v = _dc.apply(this, a); if (C && C.hp < h0) S2S.horn(); return v; }; }
}
