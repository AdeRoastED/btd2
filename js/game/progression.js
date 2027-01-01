'use strict';
/* ---------- v30: hero XP, frost bombs, green blood, cat helpers ---------- */
function addHeroXP(id, n) {
  if (!HEROES[id] || n <= 0) return; const b0 = heroLv(id); Save.hxp[id] = (Save.hxp[id] || 0) + n; if (G.hero === id) G.hxpGain = (G.hxpGain || 0) + n;
  const b1 = heroLv(id); if (b1 > b0 && player && G.state === 'play') { addText(`⭐ ${HEROES[id].name.toUpperCase()} LEVEL ${b1}!`, player.x, player.y - 110, '#ffee66', 20, 110); SFX.heal(); vibrate(30); }
}
function trainXp(n) { const d = DAY(); if (Save.trDay !== d) { Save.trDay = d; Save.trXp = 0; } const ok = Math.max(0, Math.min(n, TUNE.daily.trainXpCap - Save.trXp)); Save.trXp += ok; if (!ok && !G.capMsg) { G.capMsg = true; player && addText('DAILY TRAINING XP CAP · COME BACK TOMORROW', player.x, player.y - 90, '#ffcc33', 14, 120); } return ok; }
const frostLeft = () => (G.frostN || 0) + (Save.frost || 0);
function updateFrostBtn() { const b = $('bFrost'); if (!b) return; const n = player ? frostLeft() : 0; b.classList.toggle('hidden', !n); $('bFrostTxt').textContent = n; }
function throwFrost(p) {
  if (!frostLeft()) { SFX.buzz(); return; }
  if (p === player && G.mode !== 'training') missionEvent('frost');
  if (G.frostN > 0) G.frostN--; else { Save.frost--; saveGame(); }
  const t = nearestTarget(p.x, p.y, 320), D = TUNE.frost.throwDist, x1 = t ? t.x : p.x + Math.cos(p.aim) * D, y1 = t ? t.y : p.y + Math.sin(p.aim) * D * 0.8;
  G.frostB.push({ x0: p.x, y0: p.y, x1, y1, t: 0, T: 26 }); SFX.swing(); updateFrostBtn(); if (G.tutFrost) G.tutFrost = 2;
}
function frostBurst(x, y) {
  const cr = labLv('cryo'), R = TUNE.frost.radius * (1 + 0.03 * cr), T = Math.round((TUNE.frost.slowSec + 0.25 * cr) * 60);
  (G.fxA = G.fxA || []).push({ x, y, t: 0, w: R * 1.7 }); ringFx(x, y, '#aaeeff', R); ringFx(x, y, '#ffffff', R * 0.6); lightFlash(x, y, R, 16, 'rgba(150,230,255,0.45)'); addShake(5);
  sfx('frost', () => { A.noise(0.5, 0.18, 'highpass', 3200); A.tone(1400, 'sine', 0.3, 0.05, 500); }, 80);
  for (let i = 0; i < 26; i++) { const a = rand(0, 6.28), r = rand(0, R); part({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.7, z: rand(0, 30), vz: rand(0.5, 2), g: 0, life: rand(30, 60), size: rand(2, 5), color: Math.random() < 0.5 ? '#ccf4ff' : '#88ddff', kind: 'spark' }); }
  for (const z of enemies) if (!z.dead && dist(z, { x, y }) < R + z.r) { z.slowT = Math.max(z.slowT || 0, T); z.frostT = T; damageEnemy(z, 1, { aoe: true, ang: Math.atan2(z.y - y, z.x - x), kb: 2 }); }
  if (G.boss && dist(G.boss, { x, y }) < R + 40) { G.boss.stunT = Math.max(G.boss.stunT || 0, 40); addText('CHILLED', G.boss.x, G.boss.y - 120, '#aaeeff', 16, 50); }
}
let pendingCat = false;
function spawnRunCat() { if (G.cat || !player) return; G.cat = { x: player.x - 40, y: player.y + 24, t: 0, face: 1, walk: 0 }; ringFx(G.cat.x, G.cat.y, '#ffdd88', 40); }
function drawCatRow() { const r = $('catRow'); if (r) r.classList.add('hidden'); return; if (!r) return; const show = (pendingMode === 'campaign' || pendingMode === 'bonus') && !labLv('catlab'), c = TUNE.cat.levelCost; r.classList.toggle('hidden', !show); if (!show) return;
  r.innerHTML = `<button class="btn ${pendingCat ? 'green' : 'sec'}" style="font-size:.72rem;padding:5px 12px">🐈 ${pendingCat ? '✓ CAT COMES ALONG' : `BRING A CAT · ${c} 🩸`} <small style="opacity:.75">(this level only · grabs blood you miss)</small></button>`;
  r.firstChild.onclick = () => { SFX.click(); if (pendingCat) { pendingCat = false; Save.blood += c; } else if (Save.blood >= c) { pendingCat = true; Save.blood -= c; } else { SFX.buzz(); return; } saveGame(); drawCatRow(); }; }
const catBank = () => { const h = Math.min(TUNE.cat.capHours, (Date.now() - (Save.catT || Date.now())) / 3600000); return Math.floor(h * TUNE.cat.perHour * (Save.cats || 0)); };
function collectCats() { const n = catBank(); if (n < 5) return 0; Save.blood += n; Save.catT = Date.now(); saveGame(); return n; }
/* v64: SPEEDRUN DECOY CAT: the cat button sends a cat running off to the side; zombies near it chase the cat for 3 s instead of you. Every 5 s. */
function runDecoy() { const p = player, L = G.L, up = p.y - L.TOP > L.BOT - p.y, C = SPEED.cat; G.catCd = C.cd;
  G.decoy = { x: p.x + 20, y: p.y, vx: -C.spd * 0.3, vy: (up ? -1 : 1) * C.spd * 0.5, /* runs back and to the side: the zombies chasing it turn away from your path */ t: C.life, r: 14, life: 1e9, walk: 0, face: 1, isDecoy: true }; G.decoy.c = G.decoy;
  ringFx(p.x, p.y, '#ffdd88', 50); sfx('meow', () => { A.tone(900, 'triangle', 0.08, 0.06, 1300); A.tone(1300, 'triangle', 0.1, 0.05, 700); }, 200); addText('🐈 MEOW!', p.x, p.y - 70, '#ffdd88', 15, 40); }
function decoyTick() { if (G.catCd > 0) G.catCd--; const D = G.decoy; if (!D) return; const L = G.L;
  D.x += D.vx; D.y += D.vy; if (D.y < L.TOP + 40 || D.y > L.BOT - 40) { D.vy = -D.vy * 0.6; D.y = clamp(D.y, L.TOP + 40, L.BOT - 40); } D.walk += 0.4; D.t--;
  if (D.t <= 0) { ringFx(D.x, D.y, '#ffdd88', 30); dust(D.x, D.y, 6); G.decoy = null; } }
function v30Tick() {
  if (G.fxA) for (let i = G.fxA.length - 1; i >= 0; i--) if (++G.fxA[i].t >= 30) G.fxA.splice(i, 1);
  for (let i = G.frostB.length - 1; i >= 0; i--) { const f = G.frostB[i], k = ++f.t / f.T, x = lerp(f.x0, f.x1, k), y = lerp(f.y0, f.y1, k);
    part({ x, y, z: 30 + Math.sin(k * Math.PI) * 60, vz: 0, g: 0, life: 10, size: 4, color: '#aaeeff', kind: 'spark' }); if (f.t >= f.T) { frostBurst(f.x1, f.y1); G.frostB.splice(i, 1); } }
  crabTick(); if (G.magT > 0) G.magT--;
  const c = G.cat, p = player; if (!c || !p) return; c.t++;
  let tgt = null, bd = 1e9; for (const k of pickups) { if (k.type !== 'blood' || k.t < 20) continue; const dp = dist(k, p); if (dp < 150 || dp > TUNE.cat.radius * (1 + labPer('catlab'))) continue; const d = dist(k, c); if (d < bd) { bd = d; tgt = k; } }
  const gx = tgt ? tgt.x : p.x - 38 * (p.face || 1), gy = tgt ? tgt.y : p.y + 22, dx = gx - c.x, dy = gy - c.y, d = Math.hypot(dx, dy) || 1, sp = (tgt ? 5.2 : Math.min(6, d * 0.08)) * (1 + labPer('catlab'));
  if (d > 4) { c.x += dx / d * Math.min(sp, d); c.y += dy / d * Math.min(sp, d); c.walk += 0.3; if (Math.abs(dx) > 2) c.face = dx > 0 ? 1 : -1; }
  if (tgt && d < 14) { G.bloodRun += tgt.val; missionEvent('blood', { n: tgt.val }); pickups.splice(pickups.indexOf(tgt), 1); if (c.t % 3 === 0) addText('🐈 +' + tgt.val, c.x, c.y - 30, '#ffaaaa', 11, 30); }
  if (dist(c, p) > 600) { c.x = p.x - 30; c.y = p.y + 20; }
}
/* v49: Pinchy the crab: follows the hero, scuttles to the closest zombie and pinches its ankles (short stun) */
function crabTick() {
  const c = G.crab, p = player; if (!c || !p || G.state !== 'play') return; c.t++; if (c.cd > 0) c.cd--; if (c.stT > 0 && --c.stT <= 0) c.st = 'walk';
  let tgt = null, bd = TUNE.crab.range; if (c.cd <= 0) for (const z of enemies) { if (z.dead || z.emerge > 0 || z.d.fly) continue; const dp = dist(z, p); if (dp > TUNE.crab.range) continue; const d = dist(z, c); if (d < bd) { bd = d; tgt = z; } }
  const gx = tgt ? tgt.x : p.x + 34 * (p.face || 1), gy = tgt ? tgt.y + 4 : p.y + 26, dx = gx - c.x, dy = gy - c.y, d = Math.hypot(dx, dy) || 1, sp = tgt ? 5 : Math.min(5.5, d * 0.08);
  if (d > 4 && c.st !== 'pinch') { c.x += dx / d * Math.min(sp, d); c.y += dy / d * Math.min(sp, d); c.walk += 0.4; if (Math.abs(dx) > 2) c.face = dx > 0 ? 1 : -1; }
  if (tgt && d < 18) { c.st = 'pinch'; c.stT = 24; c.cd = TUNE.crab.every; tgt.stun = Math.max(tgt.stun || 0, TUNE.crab.stun); damageEnemy(tgt, TUNE.crab.dmg * (p.dmgMul || 1), { ang: Math.atan2(tgt.y - c.y, tgt.x - c.x), kb: 2 }); sfx('pinch', () => A.tone(1400, 'square', 0.05, 0.04, 700), 120); if (c.t % 3 === 0) addText(pick(['PINCH!', 'SNIP!', '🦀!']), tgt.x, tgt.y - 60, '#ff8855', 12, 30); }
  if (dist(c, p) > 600) { c.x = p.x + 30; c.y = p.y + 20; }
}
function drawCrab(c) { const S = SPR.pinchy; if (!S || !S.img) return; const Q = S.s, moving = c.st !== 'pinch' && Math.hypot(c.x - (c.px || c.x), c.y - (c.py || c.y)) > 0.4; c.px = c.x; c.py = c.y;
  const fi = c.st === 'pinch' ? Q.pinch[Math.min(Q.pinch.length - 1, Math.floor((24 - c.stT) / 6))] : moving ? Q.walk[Math.floor(c.walk) % Q.walk.length] : Q.idle[Math.floor(G.time / 14) % Q.idle.length]; drawSpr('pinchy', c.x, c.y, 0.9, c.face || 1, fi, {}); }
function drawRunCat(c) {
  const b = Math.abs(Math.sin(c.walk)) * 2, f = c.face; ctx.save(); ctx.translate(c.x, c.y); ctx.scale(f, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 1, 11, 4, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#2b2b33'; ctx.beginPath(); ctx.ellipse(-1, -8 - b, 10, 6, 0, 0, 6.29); ctx.fill();
  ctx.fillRect(-9, -6 - b, 2.5, 6 + b); ctx.fillRect(5, -6 - b, 2.5, 6 + b);
  ctx.strokeStyle = '#2b2b33'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, -10 - b); ctx.quadraticCurveTo(-18, -16 - b, -15, -24 - b + Math.sin(c.t * 0.1) * 3); ctx.stroke();
  ctx.beginPath(); ctx.arc(9, -15 - b, 5.5, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.moveTo(5, -18 - b); ctx.lineTo(6, -25 - b); ctx.lineTo(9, -20 - b); ctx.moveTo(10, -20 - b); ctx.lineTo(13, -25 - b); ctx.lineTo(14, -17 - b); ctx.fill();
  ctx.fillStyle = '#ffdd44'; ctx.fillRect(10, -16 - b, 1.6, 1.6); ctx.fillRect(12.6, -16 - b, 1.6, 1.6); ctx.restore();
}
function budInside() { if (buddy && G.phase === 'hold' && G.L.plan.safe && buddy.x < G.L.plan.safe.x0) { buddy.x = player.x + 30; buddy.y = player.y + 10; } }
function arisHealAllies(p, sm = 1) {
  const R = TUNE.aris.radius; ringFx(p.x, p.y, '#55ff88', R); lightFlash(p.x, p.y, R, 18, 'rgba(80,255,140,0.35)');
  const list = [buddy].concat(G.actors || []).filter(q => q && q !== p && q.hp !== undefined && dist(q, p) < R);
  for (const q of list) { const v = Math.round((q.max || 100) * TUNE.aris.allyHeal * sm); q.healUntil = G.time + 120; q.hp = Math.min(q.max || 100, q.hp + v); if (q.down > 0) { q.down = 0; q.hp = Math.max(q.hp, Math.round(q.max * 0.45)); } addText('+' + v, q.x, q.y - 80, '#55ff88', 16); for (let i = 0; i < 10; i++) part({ x: q.x + rand(-14, 14), y: q.y, z: rand(0, 40), vz: 1.5, g: 0, life: 40, size: 4, color: '#55ff88', kind: 'plus' }); }
}
function guitarRiff(solo) {
  const C = A.ctx; if (!C || !Cfg.sfx) return; const t0 = C.currentTime + 0.01;
  const ws = C.createWaveShaper(), cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; cv[i] = Math.tanh(x * 6); } ws.curve = cv;
  const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; const out = C.createGain(); out.gain.value = 0.06; ws.connect(lp); lp.connect(out); out.connect(A.master);
  const note = (f, at, d, v = 1) => { for (const m of [1, 1.5]) { const o = C.createOscillator(), g = C.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * m, at); o.frequency.linearRampToValueAtTime(f * m * 1.012, at + d); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v * (m > 1 ? 0.6 : 1), at + 0.01); g.gain.exponentialRampToValueAtTime(0.001, at + d); o.connect(g); g.connect(ws); o.start(at); o.stop(at + d + 0.02); } };
  let t = t0; if (solo) { const run = [330, 392, 440, 494, 587, 659, 587, 659, 784]; run.forEach((f, i) => note(f, t + i * 0.07, 0.12, 0.7)); t += run.length * 0.07 + 0.02; }
  note(82.4, t, 1.3); note(164.8, t, 1.3, 0.6); note(110, t + 0.005, 1.2, 0.5);
}
function powerChord(p, dm) {
  ringFx(p.x, p.y, '#30e0d0', 190); ringFx(p.x, p.y, '#ffffff', 140); lightFlash(p.x, p.y, 220, 14, 'rgba(80,255,230,0.4)'); addShake(12);
  sfx('chord', () => { guitarRiff(p === player); A.noise(0.5, 0.18, 'lowpass', 700, A.ctx.currentTime + (p === player ? 0.65 : 0)); }, 400);
  for (const z of enemies) if (!z.dead && dist(z, p) < 190) { damageEnemy(z, 5 * dm, { aoe: true, ang: Math.atan2(z.y - p.y, z.x - p.x), kb: 16 }); z.stun = Math.max(z.stun, 80); }
  if (G.boss && dist(G.boss, p) < 220) damageBoss(G.boss, 10 * dm, { ang: 0, aoe: true });
  for (let i = 0; i < 10; i++) part({ x: p.x + rand(-30, 30), y: p.y + rand(-14, 14), z: rand(20, 50), vx: rand(-2, 2), vy: rand(-1, 1), vz: rand(1, 3), g: 0, life: 50, size: 10, color: '#30e0d0', kind: 'note' });
}
function useUlt(p) {
  if (p.ultC < p.ultMax) { SFX.buzz(); addText(`ULTIMATE IN ${Math.ceil((p.ultMax - p.ultC) / 60)}s`, p.x, p.y - 70, '#ff88bb', 14, 40); return; }
  if (p === player) G.mUlt = 1;
  p.ultC = 0; p.ultRdy = false; p.ultN = (p.ultN || 0) + 1; if (G.tutUlt) G.tutUlt = 2; SFX.ult(); vibrate([60, 40, 90]); addShake(20); G.flash = 16; G.flashCol = '255,60,140'; G.hitStop = 8;
  banner(p.H.ultName, 'Ultimate'); const dm = p.dmgMul;
  if (p.id === 'maya') G.rain = { t: 0, n: 0, dm };
  else if (p.id === 'leo') { const sp = { type: 'speaker', x: p.x - 22, y: p.y - 10, w: 44, d: 26, h: 54, life: 540, dm }; obstacles.push(sp); G.speaker = sp; ringFx(p.x, p.y, '#30e0d0', 220); }
  else if (p.id === 'ben') {
    addShake(32); ringFx(p.x, p.y, '#ffcc66', 360, 40); ringFx(p.x, p.y, '#ff8844', 260, 30); lightFlash(p.x, p.y, 400, 20, 'rgba(255,200,120,0.5)');
    for (let i = 0; i < 40; i++) dust(p.x + rand(-300, 300), p.y + rand(-200, 200), 1);
    for (let i = 0; i < 6; i++) decals.push({ x: p.x + rand(-120, 120), y: p.y + rand(-80, 80), r: rand(20, 40), c: 'rgba(0,0,0,0.45)', crack: true, a: rand(0, 6) });
    for (const z of enemies) if (!z.dead && dist(z, p) < 340) { damageEnemy(z, 12 * dm, { ang: Math.atan2(z.y - p.y, z.x - p.x), kb: 14 }); z.stun = 150; }
    if (G.boss && dist(G.boss, p) < 380) { damageBoss(G.boss, 28 * dm, { ang: 0, aoe: true }); G.boss.stunT = 90; }
  } else if (p.id === 'aris') {
    lightFlash(p.x, p.y, 500, 30, 'rgba(255,120,30,0.6)');
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = rand(90, 230); fires.push({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * 0.8, r: 46, life: 420, owner: 'player' }); }
    for (const z of enemies) if (!z.dead && z.x > G.cam.x - 50 && z.x < G.cam.x + VW + 50) { z.burn = 360; damageEnemy(z, 3 * dm, { ang: 0, fire: true }); }
    for (const o of oils) o.burn = true;
  } else {
    for (let i = 0; i < 3; i++) { const a = p.aim + (i - 1) * 2.1; allies.push({ x: p.x + Math.cos(a) * 50, y: p.y + Math.sin(a) * 40, r: 12, life: 480, atkCd: i * 6, face: 1, aim: 0, walk: 0, vx: 0, vy: 0 }); }
    for (let i = 0; i < 20; i++) part({ x: p.x + rand(-40, 40), y: p.y + rand(-20, 20), z: rand(0, 40), vz: 1, g: 0, life: 30, size: 4, color: '#a080ff', kind: 'spark' });
  }
}
function updatePlayer() {
  const p = player, H = p.H; if (G.speedrun) { if (In.spcQ && !(G.catCd > 0)) runDecoy(); In.spcQ = false; In.ultQ = false; In.swapQ = false; In.budQ = false; }
  // movement input
  let mx = In.mx, my = In.my;
  if (G.autoIn && G.phase === 'enter' && G.L.plan.safe) { mx = G.L.plan.safe.door - p.x; my = G.L.TOP + 20 - p.y; } // v52: auto-walk into the safe house
  const mm = Math.hypot(mx, my); if (mm > 1) { mx /= mm; my /= mm; }
  // aiming
  let manual = In.fire && In.aimOn, ax = In.ax, ay = In.ay, fire = manual;
  if (!manual && autoAimOn()) { const t = nearestTarget(p.x, p.y, 430); if (t) { ax = t.x - p.x; ay = t.y - p.y; fire = true; } }
  if (manual && Cfg.assist !== false && isTouch) { const a0 = Math.atan2(ay, ax); let best = null, bd = 0.22; for (const z of enemies) { if (z.dead || z.emerge > 0 || z.d.dummy) continue; const dz2 = Math.hypot(z.x - p.x, z.y - p.y); if (dz2 > 430) continue; const da = Math.abs(angDiff(Math.atan2(z.y - p.y, z.x - p.x), a0)); if (da < bd) { bd = da; best = z; } } if (G.boss && !best) { const da = Math.abs(angDiff(Math.atan2(G.boss.y - p.y, G.boss.x - p.x), a0)); if (da < 0.22) best = G.boss; } if (best) { const ta = Math.atan2(best.y - p.y, best.x - p.x), na = a0 + angDiff(ta, a0) * 0.6; ax = Math.cos(na); ay = Math.sin(na); } }
  if (fire || (In.aimOn && !isTouch)) p.aim = Math.atan2(ay, ax);
  else if (mm > 0.2 && G.time - p.lastFire > 30) p.aim = Math.atan2(my, mx);
  const fx = Math.cos(p.aim); if (Math.abs(fx) > 0.15) p.face = fx > 0 ? 1 : -1;
  // roll
  if (In.rollQ) { In.rollQ = false; if (p.rollCd <= 0 && p.rollT <= 0 && p.dashT <= 0) { p.rollT = 16; G.mRoll = 1; p.rollCd = G.speedrun ? SPEED.roll : Math.round(42 * Math.pow(0.7, pk('roll'))); p.rollA = mm > 0.2 ? Math.atan2(my, mx) : p.aim; SFX.roll(); dust(p.x, p.y, 4); } }
  const onOil = oils.some(o => !o.burn && ((p.x - o.x) / o.rx) ** 2 + ((p.y - o.y) / o.ry) ** 2 < 1);
  if (p.slowT > 0) p.slowT--;
  const spd = H.speed * p.spdMul * (p.enraged ? 1.15 : 1) * (G.relievedT > 0 ? 1.12 : 1) * (p.slowT > 0 ? 0.55 : 1);
  if (G.relievedT > 0) G.relievedT--;
  if (Save.base.med > 0 && G.time - p.lastHurt > 180 && p.hp < p.max) p.hp = Math.min(p.max, p.hp + TUNE.med.per * 1.5 * Save.base.med);
  if (p.dashT > 0) {
    p.dashT--; p.vx = Math.cos(p.dashA) * 18; p.vy = Math.sin(p.dashA) * 18; p.trail.push({ x: p.x, y: p.y, f: p.face, life: 14 });
    for (const z of enemies) if (!z.dead && !p.dashHits.has(z) && dist(z, p) < z.r + 26) { p.dashHits.add(z); damageEnemy(z, 6 * p.dmgMul, { ang: p.dashA, kb: 4, melee: true }); }
    if (G.boss && !p.dashHits.has(G.boss) && dist(G.boss, p) < G.boss.r + 26) { p.dashHits.add(G.boss); damageBoss(G.boss, 8 * p.dmgMul, { ang: p.dashA, melee: true }); }
  } else if (p.rollT > 0) { p.rollT--; const s = 8.5 * (0.5 + p.rollT / 32); p.vx = Math.cos(p.rollA) * s; p.vy = Math.sin(p.rollA) * s; }
  else { const k = onOil ? 0.05 : 0.3; p.vx += (mx * spd - p.vx) * k; p.vy += (my * spd - p.vy) * k; }
  p.x += p.vx; p.y += p.vy; pushOut(p);
  // actions
  if (fire && p.atkCd <= 0 && p.dashT <= 0 && p.rollT <= 0) heroAttack(p);
  if (In.spcQ) { In.spcQ = false; if (p.spc >= p.spcMax) useSpecial(p); else SFX.buzz(); }
  if (In.ultQ) { In.ultQ = false; useUlt(p); }
  if (In.swapQ) { In.swapQ = false; swapWeapon(); }
  if (In.budQ) { In.budQ = false; callBuddy(); }
  if (In.frostQ) { In.frostQ = false; throwFrost(p); }
  if (G.diffIdx > 0) { if (G.budT > 0 && buddy && --G.budT <= 0) { addText(buddy.H.name.toUpperCase() + ': ' + pick(['Gotta go! Call me!', 'Be right back!', 'Out of breath!', 'Covering the rear!']), buddy.x, buddy.y - 74, '#88ffaa', 14, 90); ringFx(buddy.x, buddy.y, '#55ff88', 60); buddy = null; G.budCd = G.diffIdx === 1 ? 1800 : Infinity; } else if (G.budCd > 0 && G.budCd !== Infinity) { G.budCd--; if (G.budCd === 0) addText('🤝 COMPANION READY', p.x, p.y - 84, '#55ff88', 14, 60); } }
  if (p.storm > 0 && --p.stormT <= 0) {
    const n = 16, off = (3 - p.storm) * (Math.PI / n), dm = p.dmgMul * wMul('chloe') * spMul('chloe') * (p.enraged ? 1.25 : 1);
    for (let i = 0; i < n; i++) shoot('knife', p.x, p.y, off + i * Math.PI * 2 / n, { spd: 15, dmg: 2.4 * dm, life: 34, pierce: 1, rot: 0 });
    p.storm--; p.stormT = 7; p.atkAnim = 12; sfx('storm', () => { A.noise(0.12, 0.25, 'highpass', 3500); A.tone(1500, 'sine', 0.08, 0.04, 700); });
  }
  p.spc = Math.min(p.spcMax, p.spc + 0.11 * p.spcMul);
  if (p.ultC < p.ultMax) p.ultC++; if (p.ultC >= p.ultMax && !p.ultRdy) { p.ultRdy = true; addText('ULTIMATE READY!', p.x, p.y - 80, '#ff3388', 22, 80); SFX.special(); }
  if (G.diffIdx > 0 && p.spcLock > 0) { p.spcLock--; p.spc = G.diffIdx === 1 ? p.spcMax * (1 - p.spcLock / 1800) * 0.999 : 0; }
  for (const k of ['atkCd', 'atkAnim', 'iframes', 'tick', 'shieldT', 'rollCd', 'muzzle']) if (p[k] > 0) p[k]--;
  if (p.swing && --p.swing.t <= 0) p.swing = null;
  if (p.regenT > 0) { p.regenT--; p.hp = Math.min(p.max, p.hp + 0.12); if (G.time % 10 === 0) part({ x: p.x + rand(-12, 12), y: p.y, z: rand(10, 45), vz: 1.2, g: 0, life: 30, size: 3, color: '#55ff88', kind: 'plus' }); }
  for (let i = p.trail.length - 1; i >= 0; i--) if (--p.trail[i].life <= 0) p.trail.splice(i, 1);
  if (!p.enraged && p.hp < p.max * 0.3) { p.enraged = true; SFX.roar(); addShake(12); addText('BLOOD RAGE!', p.x, p.y - 70, '#ff2222', 22, 60); }
  else if (p.enraged && p.hp > p.max * 0.5) p.enraged = false;
  const sp = Math.hypot(p.vx, p.vy); p.walk += sp * 0.13; if (sp > 2 && !(p.z > 0) && G.time % (Cfg.hq ? 7 : 12) === 0) part({ x: p.x - p.vx * 2 + rand(-4, 4), y: p.y + rand(-2, 2), z: 2, vx: -p.vx * 0.15, vy: rand(-0.3, 0.3), vz: 0.35, g: 0, life: 22, size: rand(3, 5), color: G.L && G.L.theme === 'lab' ? 'rgba(170,190,170,0.35)' : 'rgba(160,150,140,0.35)', kind: 'smoke' });
  if (sp > 1 && G.time % 14 === 0) part({ x: p.x, y: p.y, z: 1, vz: 0.3, g: 0, life: 18, size: 3, color: 'rgba(120,110,100,0.3)', kind: 'smoke' });
  if (G.hintT > 0 && --G.hintT === 0) $('hint').style.opacity = 0;
  for (const o of obstacles) if (o.type === 'barricade' && !o.gap && o.hp < o.max && Math.hypot(clamp(p.x, o.x, o.x + o.w) - p.x, clamp(p.y, o.y, o.y + o.d) - p.y) < 75) {
    o.hp = Math.min(o.max, o.hp + 0.9 * (1 + labPer('autorepair'))); p.repairing = 8;
    if (o.broken && o.hp > o.max * 0.4 && !enemies.some(z => !z.dead && pointInBox(z.x, z.y, { x: o.x - z.r, y: o.y - z.r, w: o.w + z.r * 2, d: o.d + z.r * 2 }))) { o.broken = false; addText('FIXED!', o.x + o.w / 2, o.y - 24, '#55ff88', 15, 40); }
    if (G.time % 12 === 0) { sparks(o.x + o.w / 2 + rand(-10, 10), o.y + o.d / 2, 3, '#ffdd88', 24); sfx('ham', () => A.tone(rand(500, 700), 'square', 0.04, 0.05), 100); }
    break;
  }
  if (p.repairing > 0) p.repairing--;
}
function playerDie() {
  if (G.state !== 'play') return; G.downs = (G.downs || 0) + 1;
  if (buddy && buddy.down <= 0 && !buddy.revUsed && !G.overrun) {
    buddy.revUsed = true; const p = player; p.hp = Math.round(p.max * 0.4); p.iframes = 150; p.enraged = false;
    for (const z of enemies) if (!z.dead && dist(z, p) < 140) { z.stun = 90; z.vx += (z.x - p.x) * 0.05; z.vy += (z.y - p.y) * 0.05; }
    ringFx(p.x, p.y, '#55ff88', 160); SFX.heal(); vibrate([40, 30, 60]); addText(buddy.H.name.toUpperCase() + ' PULLED YOU UP!', p.x, p.y - 80, '#55ff88', 19, 90); return;
  }
  gibs(player.x, player.y, 14, player.H.look.skin); SFX.kill(); SFX.roar(); addShake(25);
  if (G.mode === 'campaign') { Save.fails = Save.fails || {}; const fk = G.levelIdx + '_' + subOf(); Save.fails[fk] = (Save.fails[fk] || 0) + 1; }
  G.state = 'dying'; G.dieT = 70; Save.st.deaths++; bankBlood();
  $('hpFill').style.width = '0%'; $('hpTxt').textContent = '0 / ' + player.max; // v70
}
