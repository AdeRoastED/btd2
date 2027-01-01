'use strict';
// ----- enemies -----
function spawnEnemy(type, x, y, opts = {}) {
  if (type === 'diver' && !opts.minion && G.L && player && typeof puddles !== 'undefined' && puddles.length) { const ps = puddles.filter(q => { const dd = Math.hypot(q.x - player.x, q.y - player.y); return dd > 220 && dd < 640 && q.x > G.minX + 30 && q.x < G.maxX - 30; }); if (ps.length) { const q = pick(ps); x = q.x; y = q.y; opts = Object.assign({}, opts, { emerge: 48, dive: true }); } }
  if (type === 'drone' && !opts.minion && !opts.swarm && player) setTimeout(() => { if (!player || G.state === 'menu') return; for (let k = 0; k < 3; k++) spawnEnemy('drone', x + rand(-50, 50), clamp(y + rand(-40, 40), G.L.TOP + 30, G.L.BOT - 30), { emerge: opts.emerge || 10, swarm: true, minion: true }); }, 0);
  if (type === 'hoarder' && (G.tutor || !(G.mode === 'campaign' || G.mode === 'bonus') || enemies.some(o => !o.dead && o.type === 'hoarder'))) type = 'shambler'; // v46: one at a time, story/extra levels only
  const d = ZT[type], prog = clamp(player.x / G.L.ARENA, 0, 1), mul = (1 + prog * 0.35) * (G.mode === 'campaign' || G.mode === 'bonus' ? (G.L.diff || 1) * DF().hp * (stg() ? stg().hp : 1) : G.mode === 'raid' ? DF().hp * (1 + (Save.raids || 0) * 0.02) : 1);
  const z = { type, d, x, y, r: d.r, vx: 0, vy: 0, hp: d.hp * mul, max: d.hp * mul, spd: d.spd * rand(0.88, 1.12), face: -1, flash: 0, stun: 0, burn: 0, walk: rand(0, 10), t: randi(0, 200),
    atkT: randi(20, 60), state: 'walk', st: 0, emerge: opts.emerge || 0, em0: opts.emerge || 1, dive: !!opts.dive, dead: false, minion: !!opts.minion, buffT: 0 };
  if (G.speedrun) z.spd *= SPEED.zspd; // v57
  { const eb = (kindOf() === 2 ? (subOf() > 5 ? 0.3 : 0.22) : subOf() >= 0 || G.mode === 'bonus' ? 0.035 : 0) * (diffOn() ? DF().elite : 1) + (G.domLv || 0) * 0.04; if (!opts.minion && !d.dummy && G.mode !== 'training' && (opts.elite || G.wRule === 'elite' || Math.random() < eb)) { const ek = pick(Object.keys(ELITES)); z.elite = ek; z.nick = pick(ZNICKS); z.hp *= ek === 'giant' ? 4 : 2.2; z.max = z.hp; if (ek === 'fast') z.spd *= 1.6; if (ek === 'shield') z.eShield = 3; if (ek === 'giant') { z.sc = 1.4; z.r = d.r * 1.35; } } }
  if (G.assist) { z.hp *= 1 - 0.08 * G.assist; z.max = z.hp; }
  if (diffOn() && !d.dummy) z.spd *= DF().zspd;
  if (G.wRule === 'speed') z.spd *= 1.5; if (G.wRule === 'swarm') { z.sc = 0.7; z.hp *= 0.45; z.max = z.hp; z.spd *= 1.3; }
  if (d.look && (type === 'shambler' || type === 'sprinter' || type === 'puker')) {
    const shirts = type === 'sprinter' ? ['#a02a2a', '#2a5a8a', '#d0d0d0', '#6a2a6a', '#3a6a3a'] : ['#5a4632', '#3a4a5a', '#6a5a4a', '#4a2a2a', '#2e3e2e', '#7a7060', '#4a3a5a'];
    z.look = Object.assign({}, d.look, { shirt: shirts[randi(0, shirts.length - 1)], skin: shade(d.look.skin, randi(-18, 14)), hairStyle: type === 'shambler' ? ['messy', 'bald', 'short', 'long'][randi(0, 3)] : d.look.hairStyle });
  }
  enemies.push(z); return z;
}
function damageEnemy(z, dmg, src) {
  if (z.dead || z.emerge > 0) return 'dead';
  if (z.eShield > 0 && !src.aoe) { z.eShield--; sparks(z.x, z.y - 30, 6, '#66ccff', 30); SFX.block(); if (!z.eShield) addText('SHIELD BROKEN', z.x, z.y - 64, '#66ccff', 13, 40); return 'blocked'; }
  if (z.phased && !src.aoe) { if (Math.random() < 0.2) addText('PHASED', z.x, z.y - 60, '#aaccff', 12, 25); return 'immune'; }
  if (z.d.shield && z.stun <= 0 && !src.aoe) { if (src.melee) { z.stun = 60; addText('GUARD BROKEN', z.x, z.y - 64, '#ffcc33', 13, 40); } else if (src.ang !== undefined && Math.cos(src.ang) * Math.cos(z.fa || 0) + Math.sin(src.ang) * Math.sin(z.fa || 0) < -0.35) { sparks(z.x + Math.cos(z.fa || 0) * 16, z.y + Math.sin(z.fa || 0) * 10, 5, '#ffffff', 26); SFX.block(); if (Math.random() < 0.3) addText('BLOCKED', z.x, z.y - 60, '#cccccc', 13, 30); return 'blocked'; } }
  let dd = dmg * perkOnHit(z, src); if (z.d.armor && !src.fire) dd *= 1 - z.d.armor;
  z.hp -= dd; z.flash = 6; z.lastAoe = !!src.aoe && (src.kb || 0) >= 6; z.lastAng = src.ang || 0;
  const kb = (src.kb || 2) * (z.type === 'armored' ? 0.5 : 1); z.vx += Math.cos(src.ang || 0) * kb; z.vy += Math.sin(src.ang || 0) * kb;
  if (src.fire) z.burn = Math.max(z.burn, 150);
  bloodBurst(z.x, z.y, src.ang || 0, Cfg.hq ? 7 : 5, 30);
  addText(String(Math.max(1, Math.round(dd))), z.x + rand(-6, 6), z.y - 52, src.fire ? '#ff9933' : '#ffffff', 14, 30);
  SFX.hit();
  if (!z.lost && Cfg.gore && z.hp > 0 && z.hp < z.max * 0.5 && z.d.look && !z.d.robot && !z.d.crawler && !z.d.dummy && Math.random() < 0.4) { z.lost = Math.random() < 0.5 ? 'f' : 'b'; const sk = (z.look || z.d.look).skin; for (let k = 0; k < 2; k++) part({ x: z.x, y: z.y, z: 34, vx: Math.cos(src.ang || 0) * rand(2, 4) + rand(-1, 1), vy: rand(-1.5, 1.5), vz: rand(3, 6), g: 0.35, life: 300, size: k ? 5 : 7, color: k ? '#8a0a14' : sk, kind: 'chunk', rot: rand(0, 6), vr: rand(-0.3, 0.3) }); bloodBurst(z.x, z.y - 20, src.ang || 0, 8); }
  if (z.hp <= 0) killEnemy(z);
  return 'hit';
}
function killEnemy(z) {
  if (z.dead) return; z.dead = true; perkOnKill(z); clipOnKill(z);
  if (!z.d.dummy && G.mode !== 'training') missionEvent('kill', { t: z.type, elite: !!z.elite });
  if ((G.mode === 'campaign' || G.mode === 'bonus') && G.L && G.L.TOP !== undefined && !z.d.dummy) { const li = G.levelIdx; Save.kmap = Save.kmap || {}; const km = Save.kmap[li] || (Save.kmap[li] = new Array(KM_W * KM_H).fill(0)); const bx = clamp(Math.floor(z.x / G.L.W * KM_W), 0, KM_W - 1), by = clamp(Math.floor((z.y - G.L.TOP) / (G.L.BOT - G.L.TOP) * KM_H), 0, KM_H - 1); km[by * KM_W + bx]++; Save.lk = Save.lk || {}; Save.lk[li] = (Save.lk[li] || 0) + 1; }
  if (z.elite) { vibrate(25); gainXP(4); for (let k = 0; k < 4; k++) pickups.push({ type: 'blood', x: z.x, y: z.y, z: 20, vz: rand(4, 6), vx: rand(-2, 2), vy: rand(-2, 2), val: Math.max(1, Math.round(3 * (G.bloodMul || 1))), t: 0 });
    if (z.elite === 'explode') { ringFx(z.x, z.y, '#ff6622', 100); explosion(z.x, z.y, 95, 3, 0); fires.pop(); if (player && dist(player, z) < 95) hurtPlayer(14, z.x, z.y, 10); }
    if (z.elite === 'split') for (let k = 0; k < 2; k++) { const c2 = spawnEnemy(z.type === 'brute' ? 'shambler' : z.type, z.x + rand(-20, 20), z.y + rand(-15, 15), { minion: true }); c2.hp = c2.max = Math.max(1, z.max * 0.12); c2.sc = 0.75; c2.spd *= 1.2; } }
  G.kills++; const cUp = G.comboF !== G.time; if (cUp) { G.combo++; G.comboF = G.time; if (G.combo > (G.maxCombo || 0)) G.maxCombo = G.combo; } G.comboT = 90; if (cUp && G.combo === 20 && G.mode !== 'training') missionEvent('combo'); if (!z.d.dummy) { Save.zk[z.type] = (Save.zk[z.type] || 0) + 1; Save.st.kills++; Save.st.heroK[G.hero] = (Save.st.heroK[G.hero] || 0) + 1; if (G.combo > Save.st.combo) Save.st.combo = G.combo; } { const k = player.wpn === 'sig' ? player.id : player.wpn, xp = G.mode === 'training' ? trainXp(z.type === 'dummy' ? 12 : 4) : 1; if (G.mode === 'training' && xp) addHeroXP(G.hero, Math.ceil(xp / 6) * TUNE.hero.xp.trainKill / 2); Save.wxp[k] = (Save.wxp[k] || 0) + xp; G.xpGain[k] = (G.xpGain[k] || 0) + xp; if (G.mode === 'training') { G.score += 10 + G.combo; } } if (G.phase === 'lockdown') { G.lockKills++; if (G.lockKills === G.lockNeed) addText('BREACHING!', player.x, player.y - 90, '#ffcc33', 22, 60); }
  if (G.kills % 17 === 0 && G.mode !== 'training') addText(pick(KILL_QUIPS), z.x, z.y - 70, '#ffffff', 15, 45);
  if (player.ultC < player.ultMax) player.ultC = Math.min(player.ultMax, player.ultC + TUNE.ult.killSec * 60);
  if (!z.d.dummy && G.mode !== 'training') addHeroXP(G.hero, z.elite ? TUNE.hero.xp.elite : TUNE.hero.xp.kill);
  if (z.elite && diffOn() && Math.random() < DF().dark) pickups.push({ type: 'dark', x: z.x, y: z.y, z: 24, vz: 6, vx: rand(-1, 1), vy: rand(-1, 1), val: 1, t: 0 });
  if (z.elite && !G.cat && G.mode !== 'training' && Math.random() < TUNE.cat.drop) pickups.push({ type: 'cat', x: z.x, y: z.y, z: 24, vz: 5, vx: rand(-1, 1), vy: rand(-1, 1), t: 0 });
  if (z.elite && Math.random() < TUNE.frost.drop) pickups.push({ type: 'frost', x: z.x, y: z.y, z: 24, vz: 5, vx: rand(-1, 1), vy: rand(-1, 1), t: 0 });
  const frenzy = G.combo >= 10 ? 2 : 1;
  pickups.push({ type: 'blood', x: z.x, y: z.y, z: 20, vz: 4, vx: rand(-1.5, 1.5), vy: rand(-1.5, 1.5), val: Math.max(1, Math.round(z.d.blood * TUNE.econ.zBlood * frenzy * (G.bloodMul || 1) * (z.type === zodToday() && G.mode !== 'training' ? 2 : 1))), t: 0 });
  // v46: hoarder jackpot · splitter splits in two
  if (z.type === 'balloon') { gases.push({ x: z.x, y: z.y, r: 75, life: 220 }); SFX.explode(); for (let k = 0; k < 10; k++) part({ x: z.x, y: z.y, z: 60, vx: rand(-4, 4), vy: rand(-3, 3), vz: rand(1, 5), g: 0.2, life: 40, size: 4, color: pick(['#3a7aff', '#55cc44', '#ffcc22', '#aa55ff', '#ff8822']), kind: 'spark' }); }
  if (z.type === 'hoarder') { const n = 10 + (G.levelIdx || 0) * 2; for (let k = 0; k < n; k++) pickups.push({ type: 'blood', x: z.x, y: z.y, z: 24, vz: rand(3, 6), vx: rand(-3, 3), vy: rand(-2.5, 2.5), val: Math.max(1, Math.round(4 * (G.bloodMul || 1) * (replayNow() ? 0.5 : 1))), t: 0 }); for (let k = 0; k < 16; k++) part({ x: z.x, y: z.y, z: 30, vx: rand(-4, 4), vy: rand(-3, 3), vz: rand(2, 6), g: 0.25, life: 50, size: 5, color: '#f2f0e8', kind: 'spark' }); addText('🧻 JACKPOT!', z.x, z.y - 70, '#ffcc33', 18, 70); SFX.pickup(); }
  if (!z.d.dummy && G.mode !== 'training') { if (z.type === 'conductor' && !z.whistled) Save.st.ticket = (Save.st.ticket || 0) + 1; if (z.type === 'splitter' && z.mini) Save.st.halves = (Save.st.halves || 0) + 1; }
  if (z.type === 'splitter' && !z.mini) for (let k = 0; k < 2; k++) { const m = spawnEnemy('splitter', z.x + (k ? 18 : -18), clamp(z.y + rand(-10, 10), G.L.TOP + 30, G.L.BOT - 30), { emerge: 8, minion: true }); m.mini = true; m.sc = 0.68; m.r = 9; m.hp = m.max = z.max * 0.38; m.spd *= 1.3; m.vx = (k ? 3 : -3); for (let j = 0; j < 6; j++) part({ x: z.x, y: z.y, z: 20, vx: rand(-3, 3), vy: rand(-2, 2), vz: rand(1, 4), g: 0.25, life: 30, size: 3, color: '#88cc66', kind: 'spark' }); }
  if (z.type === 'bloater') { SFX.explode(); addShake(8); ringFx(z.x, z.y, '#aacc44', 120); gases.push({ x: z.x, y: z.y, r: 90, life: 300 }); for (let k = 0; k < 14; k++) part({ x: z.x, y: z.y, z: 20, vx: rand(-3, 3), vy: rand(-3, 3), vz: rand(1, 4), g: 0.1, life: 40, size: rand(4, 8), color: 'rgba(150,200,60,0.6)', kind: 'smoke' }); for (const o2 of enemies) if (o2 !== z && !o2.dead && dist(o2, z) < 100) damageEnemy(o2, 4, { aoe: true, ang: Math.atan2(o2.y - z.y, o2.x - z.x), kb: 6 }); if (dist(player, z) < 95) hurtPlayer(14, z.x, z.y, 8); }
  player.spc = Math.min(player.spcMax, player.spc + 5);
  const r = Math.random();
  if (r < (0.06 + (G.assist || 0) * 0.03) * (diffOn() ? DF().heal : 1)) pickups.push({ type: 'heal', x: z.x, y: z.y, z: 20, vz: 5, vx: 0, vy: 0, t: 0 });
  else if (r < 0.1) pickups.push({ type: 'charge', x: z.x, y: z.y, z: 20, vz: 5, vx: 0, vy: 0, t: 0 });
  gibs(z.x, z.y, z.type === 'armored' ? 10 : 7, z.d.look ? z.d.look.skin : '#999');
  if (z.d.look || SPR[z.type]) { corpses.push({ x: z.x, y: z.y, face: z.face, look: z.look || z.d.look, d: z.robo !== undefined && sprOK('robodog') ? { s: 1 } : z.d, type: z.robo !== undefined && sprOK('robodog') ? 'robodog' : z.type, t: 0, life: Cfg.hq ? 420 : 200, fly: z.lastAoe && z.type !== 'bloater' ? { vx: Math.cos(z.lastAng) * rand(4, 7), vy: Math.sin(z.lastAng) * rand(2, 4), vz: rand(6, 9), h: 0, r: 0, vr: (Math.random() < 0.5 ? -1 : 1) * rand(0.15, 0.3) } : null }); while (corpses.length > (Cfg.hq ? 22 : crowded() ? 5 : 10)) corpses.shift(); }
  if (Cfg.gore) decals.push({ x: z.x + rand(-6, 6), y: z.y + rand(-4, 4), r: rand(12, 22), c: Math.random() < 0.3 ? 'rgba(60,90,40,.65)' : 'rgba(110,0,0,.65)' });
  while (decals.length > (crowded() ? 35 : 90)) decals.shift();
  SFX.kill();
  if (cUp && G.combo > 1 && G.combo % 5 === 0) addText(G.combo + 'x CARNAGE!', z.x, z.y - 60, '#ffcc00', 20, 55);
  if (z.type === 'dog') sparks(z.x, z.y, 14);
  if (z.robo === 2) { G.robo = null; pickups.push({ type: 'arm', x: z.x, y: z.y, z: 20, vz: 6, vx: 0, vy: 0, t: 0, keep: true }); for (let i = 0; i < TUNE.dark.robodog; i++) pickups.push({ type: 'dark', x: z.x, y: z.y, z: 24, vz: rand(5, 8), vx: rand(-3, 3), vy: rand(-2, 2), val: 1, t: 0 }); addText('ROCCO\'S ARM!', z.x, z.y - 60, '#ffcc33', 20, 90); }
}
function chooseTarget(z) {
  if (G.decoy && !z.boss && dist(z, G.decoy) < SPEED.cat.pull) { if (!z.lured) { z.lured = 1; G.lured = (G.lured || 0) + 1; } return G.decoy; } // v64: speedrun decoy cat · v65: counts the zombies it led away
  let t = player, bd = dist(z, player);
  if (buddy && buddy.down <= 0) { const db = dist(z, buddy); if (db < bd - 20) { t = buddy; bd = db; } }
  if (G.core && G.core.hp > 0 && bd > 230) { const c = G.core; return { x: c.x + c.w / 2, y: c.y + c.d / 2, r: 30, isCore: true }; }
  for (const a of allies) { const d = dist(z, a); if (d < 460 && d < bd + 200) { t = a; bd = d; } }
  if (G.speaker) { const S2 = G.speaker, sx = S2.x + S2.w / 2, sy = S2.y + S2.d + 14; if (Math.hypot(z.x - sx, z.y - sy) < 480) return { x: sx, y: sy, r: 26 }; }
  return t;
}
function updateEnemies() {
  for (let i = enemies.length - 1; i >= 0; i--) {
    const z = enemies[i];
    if (z.dead) { enemies.splice(i, 1); continue; }
    z.t++; if (z.flash > 0) z.flash--; if (z.atkT > 0) z.atkT--;
    if (z.emerge > 0) { z.emerge--; if (z.t % 5 === 0) dust(z.x, z.y, 1); continue; }
    if (z.d.dummy) { z.vx = z.vy = 0; if (--z.life <= 0) { dust(z.x, z.y, 6); enemies.splice(i, 1); } continue; }
    if (z.buffT > 0) z.buffT--; z.phased = !!z.d.phase && (z.t % 210) < 70;
    if (z.burn > 0) { z.burn--; z.hp -= 0.035 * (z.d.fireWeak ? 2.5 : 1); if (z.t % 4 === 0) flame(z.x, z.y, rand(10, 40)); if (z.hp <= 0) { killEnemy(z); continue; } }
    const t = chooseTarget(z), dx = t.x - z.x, dy = t.y - z.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    if (z.stun > 0) { z.stun--; z.vx *= 0.85; z.vy *= 0.85; if (z.t % 10 === 0) part({ x: z.x, y: z.y, z: 56, vz: 0, g: 0, life: 12, size: 2, color: '#ffee66', kind: 'spark' }); }
    else if (zombieSpecial(z, t, d, ux, uy)) { }
    else if (z.state === 'lunge') {
      z.vx *= 0.75; z.vy *= 0.75; z.st++;
      if (z.st === z.d.wind && z.bT) { damageBarricade(z.bT, z.d.dmg * 0.8); z.bT = null; }
      else if (z.st === z.d.wind) { z.vx += ux * 3; z.vy += uy * 3; if (d < z.r + (t.r || 12) + z.d.reach + 10) { if (t === player) hurtPlayer(z.d.dmg, z.x, z.y, 6); else if (t.isCore) damageCore(z.d.dmg); else if (t.isBuddy) hurtBuddy(z.d.dmg, z.x, z.y); else { t.life -= 40; sparks(t.x, t.y, 4, '#a080ff'); } } }
      if (z.st > z.d.wind + 14) { z.state = 'walk'; z.atkT = 40; }
    } else if (z.state === 'spit') {
      z.vx *= 0.8; z.vy *= 0.8; z.st++;
      if (z.st === 16) { const T = 38, g = 0.32; eshots.push({ kind: 'vomit', x: z.x + ux * 14, y: z.y + uy * 10, z: 34, vx: dx / T, vy: dy / T, vz: (0.5 * g * T * T - 34) / T, g, r: 9, dmg: 10, acid: true, life: 90 }); SFX.spit(); }
      if (z.st > 32) z.state = 'walk';
    } else {
      if (z.slowT > 0) z.slowT--; if (z.elite === 'regen' && z.hp < z.max) z.hp = Math.min(z.max, z.hp + z.max * 0.0015); const sp = z.spd * (G.boss ? 1.1 : 1) * (z.buffT > 0 ? 1.5 : 1) * (z.phased ? 1.5 : 1) * (z.slowT > 0 ? 0.5 : 1);
      z.vx += (ux * sp - z.vx) * 0.12; z.vy += (uy * sp - z.vy) * 0.12;
      if (d < z.r + (t.r || 12) + z.d.reach && z.atkT <= 0) { z.state = 'lunge'; z.st = 0; z.bT = null; }
      else if (z.hitObs && z.atkT <= 0) { z.state = 'lunge'; z.st = 0; z.bT = z.hitObs; }
      else if (z.d.ranged && d < 330 && d > 120 && z.atkT <= 0) { z.state = 'spit'; z.st = 0; z.atkT = 170; }
    }
    z.fa = Math.atan2(dy, dx); const ox = z.x, oy = z.y; z.x += z.vx; z.y += z.vy; if (z.d.fly) { z.x = clamp(z.x, G.minX + 10, G.maxX - 10); z.y = clamp(z.y, G.L.TOP + 10, G.L.BOT - 24); } else pushOut(z); z.moved = Math.hypot(z.x - ox, z.y - oy);
    if (Math.abs(dx) > 3) z.face = dx < 0 ? -1 : 1;
    z.walk += Math.hypot(z.vx, z.vy) * 0.12 + 0.01;
    if (!G.arena && (z.x < G.cam.x - 700 || z.x > G.cam.x + VW + 900)) enemies.splice(i, 1);
    if (G.arena && z.x < G.L.ARENA - 20) z.dead = true;
    if (z.x < G.minX - 40) z.dead = true;
    if (z.y > G.L.BOT - 30 && z.emerge <= 0 && G.L.base) z.y = G.L.BOT - 33;
  }
  // separation
  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i]; if (a.dead || a.emerge > 0) continue;
    for (let j = i + 1; j < enemies.length; j++) {
      const b = enemies[j]; if (b.dead || b.emerge > 0) continue; const dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r; if (dx > rr || dx < -rr || dy > rr || dy < -rr) continue;
      const d = Math.hypot(dx, dy) || 0.01; if (d < rr) { const push = (rr - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push; }
    }
  }
  if (enemies.length && Math.random() < 0.007) { const nz = enemies.find(z => !z.dead && player && Math.hypot(z.x - player.x, z.y - player.y) < 400); if (nz) SFX.groan(); }
}
const ph0 = () => G.phase;
function spawnSpot() {
  const L = G.L, c = G.cam;
  for (let tries = 0; tries < 8; tries++) {
    const r = Math.random(); let x, y, emerge = 0;
    if (r < 0.3) { const ds = doors.filter(d => d.x > c.x - 60 && d.x < c.x + VW + 60 && Math.hypot(d.x - player.x, d.y - player.y) > 240); if (!ds.length) continue; const d = ds[randi(0, ds.length - 1)]; x = d.x; y = d.y + 4; emerge = 36; }
    else if (r < 0.75) { x = Math.min(c.x + VW + rand(40, 120), G.L.W - 30); y = rand(L.TOP + 30, L.BOT - 40); }
    else if (r < 0.88 && c.x > 300) { x = c.x - rand(40, 100); y = rand(L.TOP + 30, L.BOT - 20); }
    else { x = c.x + rand(60, VW - 60); y = L.BOT - 8; emerge = 30; if (Math.abs(x - player.x) < 180) continue; }
    if (x > G.spawnMaxX || x < G.minX + 10 || x > G.maxX - 10) continue;
    if (G.phase === 'hold' || G.phase === 'toSafe' || G.phase === 'enter' || G.phase === 'speed') { const S = G.L.plan.safe; if (x > S.fx - 30 && x < S.fx2 + 30 && y < G.L.TOP + S.fy + 30) continue; }
    if (obstacles.some(o => !o.broken && pointInBox(x, y, { x: o.x - 14, y: o.y - 14, w: o.w + 28, d: o.d + 28 }))) continue;
    return { x, y, emerge };
  }
  return null;
}
function baseSpawn() {
  const L = G.L, F = L.fort;
  for (let tries = 0; tries < 8; tries++) {
    const r = Math.random(); let x, y, emerge = 0;
    if (r < 0.35) { x = rand(30, 120); y = rand(L.TOP + 30, L.BOT - 50); }
    else if (r < 0.7) { x = L.W - rand(30, 120); y = rand(L.TOP + 30, L.BOT - 50); }
    else if (r < 0.85) { x = rand(80, L.W - 80); y = L.BOT - 36; emerge = 30; }
    else { const ds = doors; if (!ds.length) continue; const d = ds[randi(0, ds.length - 1)]; x = d.x; y = d.y + 4; emerge = 36; }
    if (x > F.x1 - 40 && x < F.x2 + 40 && y < F.y2 + 50) continue;
    if (obstacles.some(o => !o.broken && pointInBox(x, y, { x: o.x - 14, y: o.y - 14, w: o.w + 28, d: o.d + 28 }))) continue;
    return { x, y, emerge };
  }
  return null;
}
function updateSpawns() {
  if (G.mode === 'raid') {
    if (G.phase !== 'wave' || --G.spawnT > 0) return;
    G.spawnT = Math.max(10, 40 - G.wave * 7 - Save.raids * 2) * rand(0.7, 1.3) * TUNE.def.raid / DF().spawn;
    if (G.waveSpawned >= G.waveTotal || enemies.length >= TUNE.def.raidCap) return;
    const mix = Object.assign({}, G.wave === 1 ? { shambler: 6, sprinter: 3 } : G.wave === 2 ? { shambler: 5, sprinter: 3, puker: 2, armored: 1 } : { shambler: 4, sprinter: 4, puker: 2, armored: 3, dog: 2 }, Save.raids >= 4 ? { scrambler: 2, bloater: 1, riot: 1 } : {}, Save.raids >= 6 ? { spiker: 1.5, ghoul: 1.5, brute: 0.6 } : {});
    if (G.siege && G.wave === raidWaves() && !G.siegeBrutes) { G.siegeBrutes = true; for (let k = 0; k < 2 + Math.floor(Save.raids / 10); k++) { const s2 = baseSpawn(); if (s2) spawnEnemy('brute', s2.x, s2.y, { emerge: s2.emerge }); } banner('SIEGE!', 'Brutes at the walls'); SFX.roar(); }
    const s = baseSpawn(); if (s) { spawnEnemy(pickW(mix), s.x, s.y, { emerge: s.emerge }); G.waveSpawned++; }
    return;
  }
  if (G.mode === 'training') {
    if (G.phase !== 'train' || --G.spawnT > 0) return;
    G.spawnT = rand(18, 34); if (enemies.filter(z => z.d.dummy).length >= 7) return;
    const L = G.L, F = L.fort, side = Math.random();
    const x = side < 0.33 ? rand(F.x1 - 380, F.x1 - 60) : side < 0.66 ? rand(F.x2 + 60, F.x2 + 380) : rand(F.x1, F.x2), y = side < 0.66 ? rand(L.TOP + 40, L.BOT - 60) : rand(F.y2 + 60, L.BOT - 50);
    if (obstacles.some(o => pointInBox(x, y, { x: o.x - 16, y: o.y - 16, w: o.w + 32, d: o.d + 32 }))) return;
    const z = spawnEnemy('dummy', x, y, { emerge: 18 }); z.life = randi(120, 220); z.hp = z.max = 3; z.face = x < player.x ? 1 : -1;
    if (Math.random() < 0.25) { const s = baseSpawn(); if (s) spawnEnemy('shambler', s.x, s.y, { emerge: s.emerge }); }
    return;
  }
  if (G.phase === 'boss' || G.endT > 0 || (G.tut && G.tut < 4)) return;
  const L = G.L, prog = clamp(player.x / (ph0() === 'speed' ? G.speedFin : L.ARENA), 0, 1), ph = G.phase;
  if (ph === 'speed') { // v56: more zombies, mostly ahead; the ones left far behind are removed
    if (G.time % 30 === 0) enemies = enemies.filter(z => z.dead || z.x > player.x - SPEED.cull); if (inSafeYard(L, player.x, player.y)) return;
    if (--G.spawnT > 0) return; G.spawnT = lerp(SPEED.rate[0], SPEED.rate[1], prog) * rand(0.7, 1.3) / (diffOn() ? DF().spawn : 1);
    if (enemies.filter(z => !z.dead).length >= SPEED.cap) return;
    const mix = Object.assign({}, L.mix); if (ZT.sprinter) mix.sprinter = (mix.sprinter || 0) + SPEED.sprint;
    for (let k = 0; k < (Math.random() < 0.5 ? 2 : 1); k++) {
      if (Math.random() < SPEED.side) { // v59: tacklers rush in from the top or bottom of the street, a bit ahead of you
        const top = Math.random() < 0.5, x = player.x + rand(120, 520), y = top ? L.TOP + 18 : L.BOT - 18;
        if (x < G.speedFin - 150 && !obstacles.some(o => !o.broken && pointInBox(x, y, { x: o.x - 16, y: o.y - 16, w: o.w + 32, d: o.d + 32 }))) { const z = spawnEnemy(pickW(mix), x, y, { emerge: 0 }); if (z) z.spd *= SPEED.tackle; continue; }
      }
      const s = spawnSpot(); if (s) spawnEnemy(pickW(mix), s.x, s.y, { emerge: s.emerge });
    }
    if ((G.crowdT = (G.crowdT || 0) - 1) <= 0 && player.x < G.speedFin - 700) { // a wall of zombies across the street ahead: find the gap or roll through
      G.crowdT = lerp(SPEED.crowd[0], SPEED.crowd[1], prog); const x = Math.min(G.cam.x + VW + 80, G.speedFin - 200), n = 5 + Math.round(prog * 3), gap = randi(0, n - 1);
      for (let k = 0; k < n; k++) { if (k === gap) continue; const y = L.TOP + 40 + (L.BOT - L.TOP - 80) * (k + 0.5) / n; if (!obstacles.some(o => !o.broken && pointInBox(x, y, { x: o.x - 14, y: o.y - 14, w: o.w + 28, d: o.d + 28 }))) spawnEnemy(pickW(L.mix), x + rand(-20, 20), y, { emerge: 0 }); }
    }
    return;
  }
  if (ph === 'lockdown' || ph === 'hold' || ph === 'enter' || ph === 'bonus') {
    if (--G.spawnT > 0) return;
    const hk = ph === 'hold' && !G.bonus ? 1 - G.holdT / ((G.holdMax || L.plan.safe.hold) * 60) : 0;
    const bk = G.bonus ? 1 - G.bonusT / (G.bonus.time * 60) : 0;
    const ek = G.bonus && G.bonus.endless ? clamp((G.bonus.time * 60 - G.bonusT) / (60 * 300), 0, 1) : 0;
    G.spawnT = (G.wRule === 'horde' || G.wRule === 'swarm' ? 0.5 : 1) * (ph === 'bonus' ? (G.bonus.endless ? lerp(26, 6, ek) : G.bonus.id === 'hordenight' ? lerp(16, 7, bk) : lerp(26, 14, bk)) : ph === 'lockdown' ? 34 : ph === 'enter' ? 50 : lerp(30, 17, G.bonus ? bk : hk) * (ph === 'hold' && !G.bonus ? TUNE.def.hold : 1)) * rand(0.7, 1.3) / (diffOn() ? DF().spawn : 1);
    if (enemies.length >= (G.wRule === 'horde' || G.wRule === 'swarm') * 20 + (ph === 'bonus' && (G.bonus.id === 'hordenight' || G.bonus.endless) ? (G.bonus.endless ? 30 + Math.floor(ek * 15) : 40) : ph === 'hold' ? TUNE.def.holdCap : 28)) return;
    const mix = ph === 'hold' ? Object.assign({}, L.mix, { armored: 2.5, sprinter: 4 }) : L.mix;
    for (let k = 0; k < (ph === 'hold' && Math.random() < TUNE.def.holdDouble ? 2 : 1); k++) { const s = spawnSpot(); if (s) spawnEnemy(pickW(mix), s.x, s.y, { emerge: s.emerge }); }
    return;
  }
  if ((G.hordes === 0 && prog > 0.33 && G.phase === 'street2') || (G.hordes <= 1 && prog > 0.7)) {
    G.hordes++; banner('HORDE!', 'They heard you'); SFX.roar(); addShake(10);
    for (let i = 0; i < 9 + G.hordes * 3; i++) { const s = spawnSpot(); if (s) spawnEnemy(pickW(L.mix), s.x, s.y, { emerge: s.emerge }); }
  }
  if (--G.spawnT > 0) return;
  G.spawnT = lerp(L.rate[0], L.rate[1], prog) * rand(0.7, 1.3) / (diffOn() ? DF().spawn : 1) / (stg() ? stg().sp : 1) * (G.tutor ? (G.tutReplay ? 2.6 : 1.8) : 1) * (1 - (G.domLv || 0) * 0.12) * (G.blackout ? 0.9 : 1) * (G.wRule === 'horde' || G.wRule === 'swarm' ? 0.5 : 1);
  if (enemies.length >= 26 + (G.wRule === 'horde' || G.wRule === 'swarm' ? 14 : 0)) return;
  const n = Math.random() < 0.2 + prog * 0.35 ? 2 : 1;
  for (let k = 0; k < n; k++) { const s = spawnSpot(); if (s) spawnEnemy(pickW(L.mix), s.x, s.y, { emerge: s.emerge }); }
}
function updateAllies() {
  for (let i = allies.length - 1; i >= 0; i--) {
    const a = allies[i]; a.life--;
    if (a.life <= 0) { for (let k = 0; k < 10; k++) part({ x: a.x, y: a.y, z: rand(0, 40), vz: 1, g: 0, life: 25, size: 3, color: '#a080ff', kind: 'spark' }); allies.splice(i, 1); continue; }
    const t = nearestTarget(a.x, a.y, 420);
    const ox = player.x + Math.cos(i * 2.1 + G.time * 0.01) * 70 - a.x, oy = player.y + Math.sin(i * 2.1 + G.time * 0.01) * 50 - a.y;
    a.vx += (clamp(ox * 0.05, -3, 3) - a.vx) * 0.1; a.vy += (clamp(oy * 0.05, -3, 3) - a.vy) * 0.1;
    a.x += a.vx; a.y += a.vy; pushOut(a); a.walk += Math.hypot(a.vx, a.vy) * 0.13;
    if (t) { a.aim = Math.atan2(t.y - a.y, t.x - a.x); a.face = Math.cos(a.aim) >= 0 ? 1 : -1; if (--a.atkCd <= 0) { shoot('knife', a.x, a.y, a.aim, { spd: 17, dmg: 1.6 * player.dmgMul, life: 30, rot: 0 }); a.atkCd = 14; a.atk = 10; } }
    if (a.atk > 0) a.atk--;
  }
}
