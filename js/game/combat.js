'use strict';
// ----- shots -----
function hitObstacle(o, dmg, fire) {
  if (!(o.hp > 0)) return;
  o.hp -= dmg; sparks(o.x + o.w / 2, o.y + o.d / 2, 4, o.type === 'barrel' ? '#ffaa44' : '#c8a060', 20);
  if (o.type === 'barrel' && (fire || o.hp <= 0)) o.fuse = o.fuse || (fire ? 20 : 4);
  else if (o.hp <= 0) breakCrate(o);
}
function drawTags() {
  for (const g of G.tags || []) { if (g.x < G.cam.x - 120 || g.x > G.cam.x + VW + 120) continue;
    ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(-0.06); ctx.globalAlpha = g.got ? 0.35 : 0.9; ctx.font = 'bold 20px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.shadowColor = '#30e0d0'; ctx.shadowBlur = g.got ? 0 : 8;
    ctx.fillStyle = '#30e0d0'; ctx.fillText('LEO WAS HERE', 0, 0); ctx.font = '13px sans-serif'; ctx.fillText('→ 🎸', 0, 14); ctx.restore();
    if (!g.got && G.time % 20 === 0) part({ x: g.x + rand(-40, 40), y: g.y, z: rand(4, 20), vz: 0.6, g: 0, life: 40, size: 2, color: '#aafff4', kind: 'spark' }); }
}
function checkTags() {
  for (const g of G.tags || []) if (!g.got && Math.hypot(player.x - g.x, player.y - g.y) < 80) { g.got = true; Save.tags[g.k] = true; missionEvent('tag'); G.bloodRun += 25; const n = G.tags.filter(q => q.got).length; addText(`🎸 LEO TAG ${n}/3 · +25 🩸`, g.x, g.y - 40, '#30e0d0', 17, 90); SFX.pickup(); ringFx(g.x, g.y, '#30e0d0', 70); saveGame();
    if (G.tags.every(q => q.got) && !Save.tags['all_' + G.levelIdx]) { Save.tags['all_' + G.levelIdx] = true; G.bloodRun += 100; banner('ALL TAGS FOUND', '+100 🩸 · Leo was definitely here'); } }
}
function breakCrate(o) {
  if (o.gold) { SFX.special(); addShake(6); addText('GOLDEN CRATE!', o.x + o.w / 2, o.y - 30, '#ffcc33', 20, 90); ringFx(o.x + o.w / 2, o.y + o.d / 2, '#ffcc33', 90); for (let i = 0; i < 9; i++) pickups.push({ type: 'blood', x: o.x + o.w / 2, y: o.y + o.d / 2, z: 20, vz: rand(4, 7), vx: rand(-3, 3), vy: rand(-2, 2), val: 14, t: 0 }); pickups.push({ type: 'charge', x: o.x + o.w / 2, y: o.y + o.d / 2, z: 20, vz: 6, vx: 0, vy: 0, t: 0 }); }
  SFX.hit(); for (let i = 0; i < 10; i++) part({ x: o.x + o.w / 2, y: o.y + o.d / 2, z: 15, vx: rand(-3, 3), vy: rand(-3, 3), vz: rand(2, 6), life: 60, size: rand(3, 6), color: '#8a6030', kind: 'chunk', rot: rand(0, 6), vr: rand(-0.3, 0.3), g: 0.4 });
  const r = Math.random(), type = r < 0.4 ? 'heal' : r < 0.65 ? 'charge' : 'blood';
  pickups.push({ type, x: o.x + o.w / 2, y: o.y + o.d / 2, z: 20, vz: 5, vx: 0, vy: 0, val: 6, t: 0 });
  obstacles.splice(obstacles.indexOf(o), 1);
}
function damageCore(dmg) {
  const c = G.core; if (!c || c.hp <= 0 || G.state !== 'play') return; c.hp -= dmg; c.flash = 6; sparks(c.x + c.w / 2, c.y + c.d / 2, 6, '#ffdd55', 30); SFX.zap();
  if (G.time - (c.warn || -999) > 180) { c.warn = G.time; addText('THE GENERATOR IS UNDER ATTACK!', c.x + c.w / 2, c.y - 50, '#ff5555', 16, 70); vibrate(30); }
  if (c.hp <= 0) { c.hp = 0; explosion(c.x + c.w / 2, c.y + c.d / 2, 120, 0, 0); G.overrun = true; playerDie(); }
}
function updateObstacles() {
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const o = obstacles[i];
    if (o.type === 'turret') {
      if (o.flash > 0) o.flash--; if (o.cd > 0) { o.cd--; } let best = null, bd = o.heavy ? 420 : 340;
      for (const z of enemies) { if (z.dead || z.emerge > 0 || z.d.dummy) continue; const d = Math.hypot(z.x - o.x - 12, z.y - o.y - 11); if (d < bd) { bd = d; best = z; } }
      if (best) { const ta = Math.atan2(best.y - 20 - (o.y - 20), best.x - (o.x + 12)); o.ang += angDiff(ta, o.ang) * (o.heavy ? 0.35 : 0.25); if (o.cd <= 0 && Math.abs(angDiff(ta, o.ang)) < 0.3) { if (o.heavy) { o.cd = 5; o.flash = 3; shoot('bullet', o.x + 16 + Math.cos(o.ang) * 22, o.y + 4 + Math.sin(o.ang) * 14, o.ang + rand(-0.06, 0.06), { spd: 19, dmg: 1.5 * (1 + Math.max(0, labLv('mg') - 1) * 0.04), life: 30, r: 6, z: 32, pierce: 1 }); sfx('mg', () => { A.noise(0.05, 0.2, 'bandpass', 1400); A.tone(140, 'square', 0.04, 0.06, 60); }, 60); } else { o.cd = Math.max(9, 26 - Save.base.turret * 3); o.flash = 4; shoot('bullet', o.x + 12 + Math.cos(o.ang) * 16, o.y + 4 + Math.sin(o.ang) * 12, o.ang, { spd: 16, dmg: 1.2 * (1 + 0.15 * Save.base.turret), life: 26, r: 5, z: 30 }); sfx('turret', () => A.tone(700, 'square', 0.04, 0.03, 300), 70); } } }
      else o.ang += 0.01;
      continue;
    }
    if (o.type === 'barrel' && o.hp > 0 && !(o.fuse > 0) && player && G.state === 'play' && G.speedrun) { // v64: BARREL BOMBS · v65: running missions only; the first touch starts 3-2-1, touching it again changes nothing
      const pr = (player.r || 14) + 10, touch = player.x > o.x - pr && player.x < o.x + o.w + pr && player.y > o.y - pr && player.y < o.y + o.d + pr;
      if (touch && !(o.tf > 0)) { SFX.click && SFX.click(); o.tf = 180; }
      else if (o.tf > 0) { if (o.tf % 60 === 0) sfx('tick', () => A.tone(1100, 'square', 0.04, 0.05, 900), 100); if (--o.tf <= 0) o.fuse = 1; } }
    if (o.fuse > 0) { if (G.time % 3 === 0) flame(o.x + o.w / 2, o.y + o.d / 2, o.h); if (--o.fuse === 0) { obstacles.splice(i, 1); G.noFireBoom = o.style === 'lab'; explosion(o.x + o.w / 2, o.y + o.d / 2, 115, 10 * player.dmgMul, 16); if (o.style === 'lab') { fires.pop(); acids.push({ x: o.x + o.w / 2, y: o.y + o.d / 2, r: 70, life: 500 }); } G.noFireBoom = false; } }
    else if (o.type === 'brazier' && G.time % 4 === 0 && o.x > G.cam.x - 60 && o.x < G.cam.x + VW + 60) flame(o.x + 12, o.y + o.d / 2, o.h - 6, 0.8);
    else if (o.burning && G.time % 4 === 0 && o.x > G.cam.x - 100 && o.x < G.cam.x + VW + 100) { flame(o.x + rand(20, o.w - 20), o.y + o.d / 2, o.h + 4, 1.4); if (G.time % 8 === 0) part({ x: o.x + rand(30, o.w - 30), y: o.y + o.d / 2, z: o.h + 20, vx: rand(-0.3, 0.6), vy: 0, vz: rand(0.8, 1.4), g: -0.005, life: 110, size: rand(8, 13), color: 'rgba(25,20,22,0.45)', kind: 'smoke' }); }
  }
}
function updateShots() {
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; s.life--; s.x += s.vx; s.y += s.vy; if (s.kind === 'knife') s.rot += 0.6;
    if (s.kind === 'flame') { s.r += 0.6; s.vx *= 0.96; s.vy *= 0.96; }
    if (s.kind === 'flare' && G.time % 2 === 0) part({ x: s.x, y: s.y, z: s.z, vx: rand(-0.4, 0.4), vy: rand(-0.4, 0.4), vz: rand(0, 0.5), g: 0, life: 16, size: 3, color: '#ff8833', kind: 'fire' });
    let dead = s.life <= 0;
    const a = Math.atan2(s.vy, s.vx);
    for (const z of enemies) {
      if (dead) break; if (z.dead || z.emerge > 0 || s.hits.has(z)) continue;
      if (Math.abs(z.x - s.x) < z.r + s.r && Math.abs(z.y - s.y) < z.r + s.r && Math.hypot(z.x - s.x, z.y - s.y) < z.r + s.r) {
        s.hits.add(z); const res = damageEnemy(z, s.dmg, { ang: a, kb: s.kb || 3, fire: s.fire, byP: s.pl, knife: s.knife, bolt: s.bolt, split: s.split, bounced: s.bounced });
        if (res === 'immune') continue; if (res === 'blocked') { dead = true; break; }
        if (s.pierce > 0) s.pierce--; else dead = true;
      }
    }
    if (!dead) for (const e of eshots) if (e.kind === 'orb' && Math.hypot(e.x - s.x, e.y - s.y) < e.r + s.r) { e.life = 0; sparks(e.x, e.y, 8, '#cc66ff', e.z); if (!s.melee) { dead = true; break; } }
    const b = G.boss; if (!dead && b && !s.hits.has(b) && Math.hypot(b.x - s.x, b.y - s.y) < b.r + s.r) { s.hits.add(b); damageBoss(b, s.dmg, { ang: a, fire: s.fire, dir: [s.vx, s.vy] }); dead = true; }
    if (!dead) for (const o of obstacles) if (o.type !== 'lamp' && o.type !== 'barricade' && o.type !== 'turret' && o.type !== 'core' && s.z < o.h + 6 && pointInBox(s.x, s.y, o)) { dead = true; if (o.hp > 0) hitObstacle(o, s.dmg, s.fire); else sparks(s.x, s.y, 3, '#aaa', s.z); break; }
    if (s.fire) for (const o of oils) if (!o.burn && ((s.x - o.x) / o.rx) ** 2 + ((s.y - o.y) / o.ry) ** 2 < 1) igniteOil(o);
    if (s.x < G.cam.x - 80 || s.x > G.cam.x + VW + 80 || s.y < G.L.TOP - 10 || s.y > G.L.BOT + 10) dead = true;
    if (dead) { if (s.fire && !s.noZone) fires.push({ x: s.x, y: s.y, r: 26, life: 100, owner: 'player' }); shots.splice(i, 1); }
  }
}
function igniteOil(o) { o.burn = true; SFX.explode(); addShake(6); fires.push({ x: o.x, y: o.y, r: Math.max(o.rx, o.ry) * 0.9, life: 420, owner: 'env', oil: o }); addText('IGNITED!', o.x, o.y - 40, '#ff8800', 18); }
function updateEShots() {
  const p = player;
  for (let i = eshots.length - 1; i >= 0; i--) {
    const e = eshots[i]; e.life--;
    e.vz -= e.g || 0; e.x += e.vx; e.y += e.vy; e.z += e.vz;
    if (e.kind === 'orb') { const a2 = Math.atan2(p.y - e.y, p.x - e.x); e.vx += Math.cos(a2) * 0.12; e.vy += Math.sin(a2) * 0.12; const sp2 = Math.hypot(e.vx, e.vy); if (sp2 > 3.8) { e.vx *= 3.8 / sp2; e.vy *= 3.8 / sp2; } if (G.time % 3 === 0) part({ x: e.x, y: e.y, z: e.z, g: 0, life: 18, size: 4, color: '#bb55ff', kind: 'fire' }); }
    if ((e.kind === 'spore' || e.kind === 'toxin') && G.time % 3 === 0) part({ x: e.x, y: e.y, z: e.z, g: 0.1, life: 14, size: 3, color: e.kind === 'spore' ? '#b8d860' : '#88cc22' });
    if (e.kind === 'vomit' && G.time % 3 === 0) part({ x: e.x, y: e.y, z: e.z, g: 0.1, life: 14, size: 2.5, color: '#88cc22' });
    let dead = e.life <= 0;
    if (!dead && e.z < 40 && Math.hypot(e.x - p.x, e.y - p.y) < p.r + e.r) { hurtPlayer(e.dmg, e.x, e.y, 5); dead = true; }
    if (!dead && buddy && buddy.down <= 0 && e.z < 40 && Math.hypot(e.x - buddy.x, e.y - buddy.y) < buddy.r + e.r) { hurtBuddy(e.dmg, e.x, e.y); dead = true; }
    if (!dead && e.z <= 0) { dead = true; if (e.acid) acids.push({ x: e.x, y: e.y, r: 34, life: 420 }); if (e.spore) { gases.push({ x: e.x, y: e.y, r: 62, life: 300 }); ringFx(e.x, e.y, '#b8d860', 60); } }
    if (dead) eshots.splice(i, 1);
  }
}
function updateZones() {
  const p = player;
  for (let i = fires.length - 1; i >= 0; i--) {
    const f = fires[i]; f.life--;
    if (G.time % 3 === 0) for (let k = 0; k < Math.ceil(f.r / 30); k++) { const a = rand(0, Math.PI * 2), r = rand(0, f.r); flame(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * 0.7, 2, f.r > 40 ? 1.2 : 0.8); }
    for (const z of enemies) if (!z.dead && Math.hypot(z.x - f.x, z.y - f.y) < f.r + z.r) z.burn = Math.max(z.burn, 90);
    if (G.boss && Math.hypot(G.boss.x - f.x, G.boss.y - f.y) < f.r + G.boss.r) G.boss.burn = Math.max(G.boss.burn, 60);
    if (f.owner !== 'player' && Math.hypot(p.x - f.x, p.y - f.y) < f.r + 6) hurtTick(0.16);
    for (const o of oils) if (!o.burn && Math.hypot(o.x - f.x, o.y - f.y) < f.r + o.rx) igniteOil(o);
    if (f.life <= 0) { if (f.oil) oils.splice(oils.indexOf(f.oil), 1); fires.splice(i, 1); }
  }
  for (let i = acids.length - 1; i >= 0; i--) { const a = acids[i]; a.life--; if (Math.hypot(p.x - a.x, p.y - a.y) < a.r) hurtTick(0.2); if (G.time % 9 === 0) part({ x: a.x + rand(-a.r, a.r) * 0.7, y: a.y + rand(-a.r, a.r) * 0.4, z: 1, vz: rand(0.4, 1.2), g: 0, life: 18, size: 2.5, color: '#aaff33', kind: 'spark' }); if (a.life <= 0) acids.splice(i, 1); }
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i]; if (r.delay > 0) { r.delay--; continue; } r.r += r.speed;
    const d = Math.hypot(p.x - r.x, p.y - r.y);
    if (!r.hit && Math.abs(d - r.r) < r.thick && hurtPlayer(r.dmg, r.x, r.y, 9)) r.hit = true;
    if (buddy && !r.hitB && Math.abs(Math.hypot(buddy.x - r.x, buddy.y - r.y) - r.r) < r.thick && hurtBuddy(r.dmg, r.x, r.y)) r.hitB = true;
    for (const z of enemies) if (!z.dead && Math.abs(Math.hypot(z.x - r.x, z.y - r.y) - r.r) < r.thick && z.type !== 'dog' && z.type !== 'armored') z.stun = Math.max(z.stun, 20);
    if (G.time % 2 === 0) { const a = rand(0, Math.PI * 2); dust(r.x + Math.cos(a) * r.r, r.y + Math.sin(a) * r.r, 1); }
    if (r.r > r.max) rings.splice(i, 1);
  }
  for (let i = teles.length - 1; i >= 0; i--) if (--teles[i].life <= 0) teles.splice(i, 1);
  for (let i = flashes.length - 1; i >= 0; i--) if (--flashes[i].life <= 0) flashes.splice(i, 1);
  // Leo's encore speaker
  if (G.speaker) { const S2 = G.speaker, cx2 = S2.x + S2.w / 2, cy2 = S2.y + S2.d / 2; S2.life--;
    if (S2.life % 36 === 0) { ringFx(cx2, cy2, '#30e0d0', 230); sfx('boom', () => { A.tone(55, 'sine', 0.3, 0.2, 40); A.noise(0.08, 0.15, 'lowpass', 300); }); for (const z of enemies) if (!z.dead && Math.hypot(z.x - cx2, z.y - cy2) < 230) { damageEnemy(z, 2.4 * S2.dm, { aoe: true, ang: Math.atan2(z.y - cy2, z.x - cx2), kb: 3 }); } if (G.boss && Math.hypot(G.boss.x - cx2, G.boss.y - cy2) < 260) damageBoss(G.boss, 3 * S2.dm, { ang: 0, aoe: true }); }
    if (S2.life % 8 === 0) part({ x: cx2 + rand(-16, 16), y: cy2, z: 50, vx: rand(-1.5, 1.5), vy: rand(-0.5, 0.5), vz: rand(1.5, 2.5), g: 0, life: 60, size: 10, color: ['#30e0d0', '#ffcc33', '#ff66aa'][randi(0, 2)], kind: 'note' });
    if (S2.life <= 0) { const i2 = obstacles.indexOf(S2); if (i2 >= 0) obstacles.splice(i2, 1); dust(cx2, cy2, 6); G.speaker = null; } }
  // Maya's rain of bolts
  if (G.rain) {
    const R = G.rain; R.t++;
    if (R.t % 3 === 0 && R.n < 48) { R.n++; const vis = enemies.filter(z => !z.dead && z.emerge <= 0 && z.x > G.cam.x && z.x < G.cam.x + VW); let tx, ty; if (G.boss && Math.random() < 0.3) { tx = G.boss.x + rand(-20, 20); ty = G.boss.y + rand(-10, 10); } else if (vis.length) { const z = vis[randi(0, vis.length - 1)]; tx = z.x; ty = z.y; } else { tx = player.x + rand(-300, 300); ty = player.y + rand(-200, 200); } skybolts.push({ x: tx, y: ty, z: 420, dmg: 7 * R.dm }); }
    if (R.n >= 48 && !skybolts.length) G.rain = null;
  }
  for (let i = skybolts.length - 1; i >= 0; i--) {
    const s = skybolts[i]; s.z -= 26;
    if (s.z <= 0) { sparks(s.x, s.y, 6, '#ffeeaa', 2); dust(s.x, s.y, 2); lightFlash(s.x, s.y, 80, 6, 'rgba(255,240,180,0.4)');
      for (const z of enemies) if (!z.dead && Math.hypot(z.x - s.x, z.y - s.y) < 38 + z.r) damageEnemy(z, s.dmg, { aoe: true, ang: rand(0, 6), kb: 3 });
      if (G.boss && Math.hypot(G.boss.x - s.x, G.boss.y - s.y) < 38 + G.boss.r) damageBoss(G.boss, s.dmg, { ang: 0, aoe: true });
      skybolts.splice(i, 1); }
  }
}
function updatePickups() {
  const p = player;
  for (let i = pickups.length - 1; i >= 0; i--) {
    const k = pickups[i]; k.t++;
    k.vz -= 0.35; k.z += k.vz; if (k.z < 0) { k.z = 0; k.vz *= -0.4; }
    const dx = p.x - k.x, dy = p.y - k.y, d = Math.hypot(dx, dy) || 1, magnet = (k.keep && !k.fake && k.type !== 'sand' ? 3000 : k.type === 'blood' || k.type === 'dark' ? 230 : 110) * (1 + pk('magnet') * 0.6) * (G.magT > 0 && (k.type === 'blood' || k.type === 'dark' || k.type === 'heal' || k.type === 'frost') ? 25 : 1);
    if (k.t > 20 && d < magnet) { const f = 0.7 + (1 - d / magnet) * 1.3; k.vx += dx / d * f; k.vy += dy / d * f; }
    k.vx *= 0.88; k.vy *= 0.88; k.x += k.vx; k.y += k.vy;
    if (d < 22 && k.t > 10) {
      if (k.type === 'blood') { missionEvent('blood', { n: k.val }); G.bloodRun += k.val; G.bonusBlood = (G.bonusBlood || 0) + k.val; SFX.pickup(); }
      else if (k.type === 'cat') { spawnRunCat(); SFX.heal(); addText('🐈 A CAT JOINS YOU!', p.x, p.y - 70, '#ffdd88', 16, 80); }
      else if (k.type === 'arm') { if (k.fake) G.roccoFake = true; else G.roccoArm = true; SFX.pickup(); addText(k.fake ? 'AN ARM?' : 'ROCCO\'S ARM!', p.x, p.y - 70, '#ffcc33', 16, 70); }
      else if (k.type === 'dark') { Save.dark += k.val; G.darkRun += k.val; saveGame(); SFX.heal(); addText('+' + k.val + ' ☢️ GREEN BLOOD', p.x, p.y - 70, '#88ff55', 16, 70); }
      else if (k.type === 'sand') { Save.sandBag = (Save.sandBag || 0) + 1; Save.sandN = 0; saveGame(); SFX.heal(); if (performance.now() - (window._banT || -1e9) < 3000) G.sandMsg = true; else sandMsg(); } // v54: waits until a big banner (GATE…) is gone
      else if (k.type === 'frost') { hint('frost'); if (G.frostN < TUNE.frost.max) G.frostN++; updateFrostBtn(); SFX.pickup(); addText('+1 ❄ FROST BOMB', p.x, p.y - 70, '#aaeeff', 16, 60); }
      else if (k.type === 'heal') { const v = Math.round(p.max * 0.3 * (1 + labPer('serum'))); p.hp = Math.min(p.max, p.hp + v); SFX.heal(); addText('+' + v + ' HP', p.x, p.y - 70, '#55ff88', 16); }
      else { p.spc = Math.min(p.spcMax, p.spc + 40); SFX.pickup(); addText('+CHARGE', p.x, p.y - 70, '#ffcc33', 16); }
      pickups.splice(i, 1); continue;
    }
    if (k.t > 1400 && !k.keep) pickups.splice(i, 1);
  }
}
function updateParticles() {
  for (let i = parts.length - 1; i >= 0; i--) {
    const q = parts[i]; q.life--;
    q.x += q.vx; q.y += q.vy; q.z += q.vz; q.vz -= q.g; q.rot += q.vr;
    if (q.z <= 0 && q.g > 0) {
      if (q.kind === 'blood') { q.life = 0; if (Cfg.gore && Math.random() < 0.12 && decals.length < 90) decals.push({ x: q.x, y: q.y, r: rand(2, 5), c: 'rgba(120,0,0,.6)' }); }
      else { q.z = 0; q.vz *= -0.3; q.vx *= 0.6; q.vy *= 0.6; q.vr *= 0.5; }
    }
    if (q.life <= 0) parts.splice(i, 1);
  }
  if (enemies.length > 24 && G.time % 10 === 0) { let n = 0; for (let i = corpses.length - 1; i >= 0; i--) { const c = corpses[i]; if (c.life < 9999 && ++n > 14 && c.life > 45) c.life = 45; } } // v70.13: in a big crowd the older fallen zombies fade sooner
  for (let i = corpses.length - 1; i >= 0; i--) { const c = corpses[i]; c.t++; const F = c.fly; if (F) { c.x += F.vx; c.y += F.vy; F.h += F.vz; F.vz -= 0.45; F.r += F.vr; if (F.h <= 0) { F.h = 0; if (Math.abs(F.vz) > 2.5) { F.vz *= -0.3; F.vx *= 0.5; F.vy *= 0.5; F.vr *= 0.4; bloodBurst(c.x, c.y, 0, 3, 4); } else { c.fly = null; c.t = Math.max(c.t, 30); } } else c.t = Math.min(c.t, 6); } if (--c.life <= 0) corpses.splice(i, 1); }
  for (let i = texts.length - 1; i >= 0; i--) { const t = texts[i]; t.y += t.vy; t.vy *= 0.95; if (--t.life <= 0) texts.splice(i, 1); }
  if (G.shake > 0) G.shake *= 0.88; if (G.shake < 0.3) G.shake = 0;
  if (G.flash > 0) G.flash--;
  if (G.comboT > 0 && --G.comboT === 0) G.combo = 0;
}
function updateCamera() {
  const p = player, L = G.L;
  const tx = p.x - VW * 0.5 + Math.cos(p.aim) * 50, ty = p.y - VIEW_H * 0.56 + Math.sin(p.aim) * 30;
  G.cam.x += (tx - G.cam.x) * 0.1; G.cam.y += (ty - G.cam.y) * 0.1;
  // v34: camera limits ease to their new values (no jump when a gate opens or a hold starts)
  if (G.cL === undefined || !isFinite(G.cL)) { G.cL = G.camL; G.cR = G.camR; } else { G.cL += (G.camL - G.cL) * 0.05; G.cR += (G.camR - G.cR) * 0.05; if (Math.abs(G.cL - G.camL) < 1) G.cL = G.camL; if (Math.abs(G.cR - G.camR) < 1) G.cR = G.camR; }
  G.cam.x = clamp(G.cam.x, G.cL, Math.max(G.cL, G.cR - VW)); G.cam.y = clamp(G.cam.y, -70, L.BOT + 70 - VIEW_H);
}
function checkProgress() {
  const L = G.L, p = player, P = L.plan;
  if (G.mode === 'raid') {
    if (G.phase === 'raidBreak') { if (G.breakT % 60 === 0 && G.wave > 0) addText('NEXT WAVE IN ' + Math.ceil(G.breakT / 60), p.x, p.y - 90, '#ffcc33', 16, 40); if (--G.breakT <= 0) { G.wave++; G.phase = 'wave'; G.waveTotal = Math.round((9 + G.wave * 6 + Save.raids * 4) * TUNE.def.raidWave); G.waveSpawned = 0; banner(`WAVE ${G.wave} / ${raidWaves()}`, G.wave === raidWaves() ? 'The big one' : 'Here they come'); SFX.roar(); vibrate(40); } }
    else if (G.phase === 'wave' && G.waveSpawned >= G.waveTotal && !enemies.some(z => !z.dead)) { G.slowmo = 50; G.focus = { x: player.x, y: player.y }; if (G.wave >= raidWaves()) raidWin(); else { G.phase = 'raidBreak'; G.breakT = 480; banner('WAVE CLEARED', 'Repair your walls'); SFX.heal(); } }
    if (G.core) $('bossFill').style.width = Math.max(0, G.core.hp / G.core.max * 100) + '%';
    return;
  }
  if (G.mode === 'training') { if (--G.trainT <= 0) trainingDone(); return; }
  if (G.mode === 'bonus') { bonusTick(); return; }
  if ((G.phase === 'street' || G.phase === 'street2') && G.gate < G.gates.length && p.x > G.gates[G.gate] - 430 && !G.tutHold) startLockdown();
  if (G.phase === 'lockdown' && G.lockKills >= G.lockNeed) endLockdown();
  if ((G.phase === 'street' || G.phase === 'street2') && G.gate >= G.gates.length && p.x > L.ARENA + 140) { if (P.boss && (kindOf() === 4 || G.mode !== 'campaign')) { if (G.robo && G.robo.robo === 2 && !G.robo.dead) { if (G.time % 120 === 0) hintMsg('Get Rocco’s arm back from the robot dog first!'); p.x = Math.min(p.x, L.ARENA + 130); } else startBoss(); } else if (P.safe) toSafe(); else levelComplete(); }
  if (G.mode === 'campaign') sideTick();
  if (G.endT > 0 && --G.endT === 0) { if (P.safe) toSafe(); else levelComplete(); }
  if (G.phase === 'toSafe' && p.x > P.safe.fx + 12 && p.x < P.safe.fx2 - 12 && p.y < L.TOP + P.safe.fy - 6) startHold();
  if (G.phase === 'hold') { if (--G.holdT <= 0) openSafe(); else if (G.holdT % 600 === 0) addText(Math.round(G.holdT / 60) + ' SECONDS', p.x, p.y + 80, '#ffcc33', 20, 60); }
  updateSafeTalk();
  if (G.phase === 'enter') { G.doorOpen = Math.min(1, G.doorOpen + 0.02); if (Math.abs(p.x - P.safe.door) < 30 && p.y < L.TOP + 40) { levelComplete(); return; }
    // v52: 5 s after the door opens the hero walks in by themselves (TUNE.autoEnter); 3 s later the level ends anyway
    G.enterT = (G.enterT || 0) + 1; if (G.enterT === TUNE.autoEnter * 60) G.autoIn = true; if (G.enterT > (TUNE.autoEnter + 3) * 60) levelComplete(); }
}
function startLockdown() {
  const RB = G.gates[G.gate]; G.phase = 'lockdown'; G.lockKills = 0; G.minX = RB - 1000; G.camL = RB - 1000;
  G.lockNeed = Math.max(4, Math.round((TUNE.gates.kills[G.gate] + G.levelIdx * TUNE.gates.perChapter) * (diffOn() ? DF().gate : 1) * (G.tutor ? TUNE.gates.tutorial : 1)));
  banner(`GATE ${G.gate + 1} / ${G.gates.length}`, `Kill ${G.lockNeed} to break through`); SFX.roar(); addShake(8); vibrate(40);
  for (let i = 0; i < (G.tutor ? 3 : 8); i++) { const s = spawnSpot(); if (s) spawnEnemy(pickW(G.L.mix), s.x, s.y, { emerge: s.emerge }); }
  hintMsg('The roadblock won\'t move · kill zombies to blow it open');
}
function endLockdown() {
  G.slowmo = 60; G.focus = player ? { x: player.x, y: player.y } : null;
  const L = G.L, RB = G.gates[G.gate], gi = ++G.gate; G.phase = 'street2'; G.minX = 10; G.camL = 0; G.spawnMaxX = gi < G.gates.length ? G.gates[gi] - 60 : L.plan.boss ? L.ARENA_R - 60 : L.W - 20;
  for (const y of [L.TOP + 120, (L.TOP + L.BOT) / 2, L.BOT - 120]) explosion(RB + 13, y, 90, 6, 0);
  for (const o of obstacles) if (o.rb === gi && o.type === 'barrier') for (let i = 0; i < 4; i++) part({ x: o.x + 13, y: o.y + rand(0, o.d), z: 20, vx: rand(-2, 4), vy: rand(-2, 2), vz: rand(3, 7), life: 90, size: rand(4, 8), color: '#8a8a90', kind: 'chunk', rot: rand(0, 6), vr: 0.2, g: 0.4 });
  obstacles = obstacles.filter(o => !(o.rb === gi && o.type === 'barrier'));
  banner('BREAKTHROUGH!', 'Keep moving'); vibrate([50, 30, 80]);
}
