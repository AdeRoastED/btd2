'use strict';
// ----- player -----
function hurtPlayer(dmg, sx, sy, kb = 6) {
  if (G.god) return false; if (G.speedrun) dmg *= SPEED.dmg;
  const p = player; if (!p || G.state !== 'play') return false;
  if (p.iframes > 0 || p.rollT > 0 || p.dashT > 0) return false;
  if (p.bubble) { p.bubble = false; p.iframes = 30; ringFx(p.x, p.y, '#8cf', 60); SFX.block(); return false; }
  let d = dmg * (G.wRule === 'glass' ? 2 : 1) * (1 - p.H.armor) * DF().dmg * Math.pow(0.9, pk('armor')) * (1 - (G.assist || 0) * 0.06);
  if (pk('thorns')) for (const z of enemies) if (!z.dead && Math.hypot(z.x - sx, z.y - sy) < 6) damageEnemy(z, 2 * pk('thorns') * p.dmgMul, { aoe: true, ang: Math.atan2(z.y - p.y, z.x - p.x), kb: 6 });
  const a = Math.atan2(p.y - sy, p.x - sx);
  if (p.shieldT > 0) { d *= 0.1; SFX.block(); sparks(p.x + Math.cos(p.aim) * 14, p.y + Math.sin(p.aim) * 14, 8); p.iframes = 18; }
  else { vibrate(d > 15 ? [50, 30, 50] : 35); p.lastHurt = G.time; p.iframes = 50; p.vx += Math.cos(a) * kb; p.vy += Math.sin(a) * kb; SFX.hurt(); G.flash = 10; G.flashCol = '255,0,0'; addShake(10); G.combo = 0; G.comboT = 0; }
  p.hp -= d; hpFloor(p); bloodBurst(p.x, p.y, a, 8);
  addText('-' + Math.round(d), p.x, p.y - 58, '#ff5555', 15);
  if (p.hp <= 0) { p.hp = 0; playerDie(); }
  return true;
}
/* v45: stage 1-1 (tutorial + replay) and Training are gentle: hero HP never goes under 20% */
function easyFloor() { return G.mode === 'training' || (G.mode === 'campaign' && G.levelIdx === 0 && subOf() === 0); }
function hpFloor(p) { if (p === player && easyFloor()) p.hp = Math.max(p.hp, p.max * TUNE.easyFloor); }
function hurtTick(d) { const p = player; if (G.state !== 'play' || p.dashT > 0) return; p.hp -= d * (1 - p.H.armor) * (p.shieldT > 0 ? 0.2 : 1); hpFloor(p); p.tick = 6; if (p.hp <= 0) { p.hp = 0; playerDie(); } }
function nearestTarget(x, y, range) {
  let best = null, bd = range;
  for (const z of enemies) { if (z.dead || z.emerge > 0) continue; const d = Math.hypot(z.x - x, z.y - y); if (d < bd && z.x > G.cam.x - 20 && z.x < G.cam.x + VW + 20) { bd = d; best = z; } }
  if (G.boss && G.boss.state !== 'intro') { const d = Math.hypot(G.boss.x - x, G.boss.y - y); if (d < bd + 60) best = G.boss; }
  return best;
}
/* ---------- LEVEL-UP CARDS ---------- */
const PERKS = [
  ['dmg', '🔪', 'Sharp Edges', '+15% damage', 5, 'c'], ['rate', '⏩', 'Quick Hands', '+15% attack speed', 4, 'c'], ['hp', '❤️', 'Thick Skin', '+20 max health and heal 20', 5, 'c'],
  ['speed', '👟', 'Running Shoes', '+8% move speed', 3, 'c'], ['regen', '🩹', 'Bandages', 'Regenerate health over time', 3, 'c'], ['magnet', '🧲', 'Magnet', 'Pick things up from much further', 2, 'c'],
  ['armor', '🦺', 'Kevlar', 'Take 10% less damage', 3, 'c'], ['blood', '🩸', 'Blood Money', '+25% blood', 3, 'c'], ['charge', '⚡', 'Focus', 'Special charges 25% faster', 3, 'c'],
  ['roll', '🌀', 'Ninja Roll', 'Roll recharges 30% faster', 2, 'c'], ['heal', '💊', 'Medkit', 'Heal 50% right now', 9, 'c'],
  ['crit', '🎯', 'Lucky Shot', '12% chance to deal double damage', 3, 'r'], ['vamp', '🧛', 'Bloodthirst', 'Heal 1 health per kill', 3, 'r'], ['fire', '🔥', 'Hot Lead', '15% chance to set zombies on fire', 3, 'r'],
  ['freeze', '❄️', 'Chill Rounds', '15% chance to slow zombies', 2, 'r'], ['pierce', '🗡️', 'Piercing', 'Shots go through +1 zombie', 3, 'r'], ['thorns', '🌵', 'Spiky Jacket', 'Zombies that hit you take damage', 3, 'r'],
  ['ultfast', '💉', 'Adrenaline', 'Ultimate needs 5 fewer kills', 2, 'r'], ['shield', '🫧', 'Bubble', 'Blocks a hit every 15 seconds', 2, 'r'],
  ['multi', '✌️', 'Twin Shot', 'Fire an extra shot (Ben: bigger swings)', 2, 'e'], ['boom', '💥', 'Exploding Corpses', '15% chance zombies explode on death', 3, 'e'], ['orbit', '💀', 'Guardian Skulls', 'Skulls orbit you and hurt zombies', 3, 'e'],
  ['drone', '🛸', 'Drone Buddy', 'A little drone shoots for you', 2, 'e'], ['chain', '⚡', 'Chain Spark', 'Every 6th hit zaps 3 nearby zombies', 3, 'e'],
  ['maya_x', '🏹', 'Split Bolts', 'Maya: bolts split in 3 when they hit', 1, 'h', 'maya'], ['ben_x', '🌋', 'Aftershock', 'Ben: every 4th swing makes a shockwave', 1, 'h', 'ben'],
  ['aris_x', '🧯', 'Fire Pools', 'Dr. Aris: flares leave burning pools', 1, 'h', 'aris'], ['chloe_x', '🪃', 'Ricochet', 'Chloe: knives bounce to another zombie', 1, 'h', 'chloe'], ['leo_x', '🔊', 'Bass Drop', 'Leo: a sonic pulse every 3 seconds', 1, 'h', 'leo']
];
const RAR = { c: ['COMMON', '#9aa'], r: ['RARE', '#4af'], e: ['EPIC', '#c6f'], h: ['HERO', '#fc3'] };
const pk = id => (G.pk && G.pk[id]) || 0;
const perksOn = () => G.mode === 'campaign' || G.mode === 'bonus';
function xpNeed() { return 10 + G.plv * 7; }
function gainXP(n) {
  if (!perksOn() || !player) return; G.xp += n;
  if (G.xp >= xpNeed() && G.state === 'play' && !G.cardQ) { G.xp -= xpNeed(); G.plv++; G.cardQ = true; setTimeout(openCards, 250); }
}
function openCards() {
  if (G.state !== 'play') { G.cardQ = false; return; }
  const pool = PERKS.filter(P => (!P[6] || P[6] === G.hero) && pk(P[0]) < P[4] && !(P[0] === 'heal' && player.hp > player.max * 0.8));
  const w = P => ({ c: 10, r: 5, e: 2.5, h: 3 }[P[5]]) * (P[0] === 'heal' && player.hp < player.max * 0.4 ? 4 : 1);
  const picks = []; for (let n = 0; n < 3 && pool.length; n++) { let tot = pool.reduce((a, P) => a + w(P), 0), r = Math.random() * tot; let idx = 0; for (; idx < pool.length; idx++) { r -= w(pool[idx]); if (r <= 0) break; } picks.push(pool.splice(Math.min(idx, pool.length - 1), 1)[0]); }
  if (!picks.length) { G.cardQ = false; return; }
  G.state = 'cards'; resetInput(); $('touch').classList.add('hidden'); SFX.special(); vibrate(30);
  $('cardLv').textContent = 'LEVEL ' + (G.plv + 1);
  $('cardRow').innerHTML = picks.map(P => `<div class="pcard r-${P[5]}" data-id="${P[0]}"><small style="color:${RAR[P[5]][1]}">${RAR[P[5]][0]}${pk(P[0]) ? ' · LV ' + (pk(P[0]) + 1) : ''}</small><span>${P[1]}</span><b>${P[2]}</b><p>${P[3]}</p></div>`).join('');
  $('cardRow').querySelectorAll('.pcard').forEach(el => el.onclick = () => pickCard(el.dataset.id));
  showOnly('cardScreen');
}
function pickCard(id) {
  if (!player || G.state !== 'cards') return; missionEvent('cards');
  const p = player; G.pk[id] = pk(id) + 1; SFX.heal(); vibrate([20, 30, 20]);
  if (id === 'dmg') p.dmgMul *= 1.15; if (id === 'hp') { p.max += 20; p.hp = Math.min(p.max, p.hp + 20); } if (id === 'speed') p.spdMul *= 1.08;
  if (id === 'charge') p.spcMul *= 1.25; if (id === 'heal') p.hp = Math.min(p.max, p.hp + p.max * 0.5); if (id === 'blood') G.bloodMul *= 1.25; if (id === 'ultfast') p.ultMax = Math.round(p.ultMax * (1 - TUNE.ult.perkCut));
  if (id === 'drone' && !G.drone) G.drone = { x: p.x, y: p.y - 40, cd: 0 };
  const P = PERKS.find(q => q[0] === id); addText(P[1] + ' ' + P[2].toUpperCase(), p.x, p.y - 80, RAR[P[5]][1], 17, 80);
  showOnly(null); if (isTouch) $('touch').classList.remove('hidden'); G.state = 'play'; G.cardQ = false; last = performance.now();
  if (G.xp >= xpNeed()) { G.xp -= xpNeed(); G.plv++; G.cardQ = true; setTimeout(openCards, 400); }
}
function perkOnHit(z, src) {
  let mul = 1; if (!src.byP || !G.pk) return mul;
  if (pk('crit') && Math.random() < 0.12 * pk('crit')) { mul = 2; addText('CRIT!', z.x, z.y - 64, '#ffdd33', 13, 30); }
  if (pk('fire') && Math.random() < 0.15 * pk('fire')) z.burn = Math.max(z.burn, 150);
  if (pk('freeze') && Math.random() < 0.15 * pk('freeze')) { z.slowT = 120; }
  if (pk('chain') && (G.chainN = (G.chainN || 0) + 1) % Math.max(2, 7 - pk('chain')) === 0) { let n = 0; for (const o of enemies) { if (o === z || o.dead || n >= 3 || Math.hypot(o.x - z.x, o.y - z.y) > 160) continue; n++; G.zaps.push({ x1: z.x, y1: z.y - 30, x2: o.x, y2: o.y - 30, t: 12 }); damageEnemy(o, 1.5 * player.dmgMul, { ang: 0, kb: 1, aoe: true }); } if (n) SFX.zap(); }
  if (pk('chloe_x') && src.knife && !src.bounced) { const o = enemies.find(q => q !== z && !q.dead && q.emerge <= 0 && Math.hypot(q.x - z.x, q.y - z.y) < 200); if (o) { const a = Math.atan2(o.y - z.y, o.x - z.x); G.pShoot = true; shoot('knife', z.x, z.y, a, { spd: 15, dmg: 1.6 * player.dmgMul, life: 20, rot: 0, bounced: true, pl: true }); G.pShoot = false; } }
  if (pk('aris_x') && src.byP && player.id === 'aris' && !src.melee && Math.random() < 0.5) fires.push({ x: z.x, y: z.y, r: 34, life: 200, owner: 'player' });
  if (pk('maya_x') && src.bolt && !src.split) { G.pShoot = true; for (const da of [-0.5, 0.5]) shoot('bolt', z.x, z.y, (src.ang || 0) + da, { spd: 13, dmg: 1.8 * player.dmgMul, pierce: 0, life: 22, split: true, pl: true }); G.pShoot = false; }
  return mul;
}
function perkOnKill(z) {
  if (!G.pk || !player) return; gainXP(z.d.xp || (z.d.hp > 9 ? 3 : 1));
  if (pk('vamp')) player.hp = Math.min(player.max, player.hp + pk('vamp'));
  if (pk('boom') && Math.random() < 0.15 * pk('boom')) { G.noFireBoom = true; explosion(z.x, z.y, 80, 4 * player.dmgMul, 6); fires.pop(); G.noFireBoom = false; }
}
function perkUpdate() {
  const p = player; if (!G.pk || !p) return;
  if (pk('regen') && G.time % Math.round(120 / pk('regen')) === 0) p.hp = Math.min(p.max, p.hp + 1);
  if (pk('shield') && !p.bubble && (G.bubT = (G.bubT || 0) + 1) > 900 / pk('shield')) { p.bubble = true; G.bubT = 0; }
  if (pk('orbit')) { const n = pk('orbit'); for (let i = 0; i < n; i++) { const a = G.time * 0.06 + i / n * Math.PI * 2, ox = p.x + Math.cos(a) * 54, oy = p.y + Math.sin(a) * 34; for (const z of enemies) if (!z.dead && z.emerge <= 0 && Math.hypot(z.x - ox, z.y - oy) < z.r + 12 && (z.orbT || 0) < G.time) { z.orbT = G.time + 30; damageEnemy(z, 2 * p.dmgMul, { ang: a + 1.57, kb: 4, aoe: true }); } } }
  if (G.drone) { const D = G.drone; D.x += (p.x - 30 - D.x) * 0.08; D.y += (p.y - 60 - D.y) * 0.08; if (--D.cd <= 0) { const t = enemies.filter(z => !z.dead && z.emerge <= 0 && Math.hypot(z.x - D.x, z.y - D.y) < 320).sort((a, b) => Math.hypot(a.x - D.x, a.y - D.y) - Math.hypot(b.x - D.x, b.y - D.y))[0]; if (t) { D.cd = Math.round(40 / pk('drone')); shoot('bullet', D.x, D.y + 30, Math.atan2(t.y - D.y - 30, t.x - D.x), { spd: 16, dmg: 1.2 * p.dmgMul, life: 30, r: 4, pl: true }); sfx('drone', () => A.tone(1200, 'square', 0.03, 0.02, 800), 80); } else D.cd = 10; } }
  if (pk('leo_x') && G.time % 180 === 0) { ringFx(p.x, p.y, '#30e0d0', 130); for (const z of enemies) if (!z.dead && dist(z, p) < 130) damageEnemy(z, 2.5 * p.dmgMul, { aoe: true, ang: Math.atan2(z.y - p.y, z.x - p.x), kb: 7 }); }
  for (let i = G.zaps.length - 1; i >= 0; i--) if (--G.zaps[i].t <= 0) G.zaps.splice(i, 1);
}
function drawPerkFx() {
  const p = player; if (!G.pk || !p) return;
  if (pk('orbit')) { const n = pk('orbit'); for (let i = 0; i < n; i++) { const a = G.time * 0.06 + i / n * Math.PI * 2, ox = p.x + Math.cos(a) * 54, oy = p.y + Math.sin(a) * 34 - 26; ctx.fillStyle = '#e8e0c8'; circle(ox, oy, 7); ctx.fillStyle = '#111'; circle(ox - 2.5, oy - 1, 1.8); circle(ox + 2.5, oy - 1, 1.8); ctx.fillRect(ox - 3, oy + 3, 6, 2); } }
  if (G.drone) { const D = G.drone, hy = D.y - 6 + Math.sin(G.time * 0.1) * 3; ctx.fillStyle = '#3a3a44'; ctx.beginPath(); ctx.ellipse(D.x, hy, 10, 5, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#888'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(D.x - 14, hy - 5); ctx.lineTo(D.x + 14, hy - 5); ctx.stroke(); ctx.fillStyle = G.time % 20 < 10 ? '#33ff77' : '#115522'; circle(D.x, hy, 2); }
  if (p.bubble) { ctx.strokeStyle = 'rgba(140,220,255,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(p.x, p.y - 22, 22, 28, 0, 0, 7); ctx.stroke(); }
  for (const zp of G.zaps) { ctx.strokeStyle = `rgba(160,220,255,${zp.t / 12})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(zp.x1, zp.y1); for (let k = 1; k < 5; k++) ctx.lineTo(zp.x1 + (zp.x2 - zp.x1) * k / 5 + rand(-8, 8), zp.y1 + (zp.y2 - zp.y1) * k / 5 + rand(-8, 8)); ctx.lineTo(zp.x2, zp.y2); ctx.stroke(); }
}
function shoot(kind, x, y, a, o) { if (G.pShoot) { o.pl = true; if (pk('pierce')) o.pierce = (o.pierce || 0) + pk('pierce'); if (kind === 'knife') o.knife = true; if (kind === 'bolt') o.bolt = true; } shots.push(Object.assign({ kind, x, y, z: 24, vx: Math.cos(a) * o.spd, vy: Math.sin(a) * o.spd, vz: 0, r: 6, pierce: 0, life: 60, hits: new Set() }, o)); if (G.pShoot && G.pMulti && !o.split && !o.bounced) for (let k = 1; k <= pk('multi'); k++) for (const sg of [-1, 1]) { if (k === 2 && sg > 0) continue; const a2 = a + sg * 0.14 * k; shots.push(Object.assign({ kind, x, y, z: 24, vx: Math.cos(a2) * o.spd, vy: Math.sin(a2) * o.spd, vz: 0, r: 6, pierce: 0, life: 60, hits: new Set() }, o, { dmg: o.dmg * 0.7 })); } }
function heroAttack(p) {
  if (G.speedrun) return; // v56: no weapons in speedruns
  let a = p.aim, dm = p.dmgMul * (p.enraged ? 1.25 : 1); const mx = p.x + Math.cos(a) * 16, my = p.y + Math.sin(a) * 10;
  p.atkAnim = 12; p.lastFire = G.time; p.atkCd = Math.max(3, Math.round(p.H.atkCd / Math.pow(1.15, pk('rate'))));
  G.pShoot = true; G.pMulti = pk('multi') > 0 && p.wpn === 'sig' && p.id !== 'ben'; try { heroAttackInner(p, a, dm, mx, my); } finally { G.pShoot = false; G.pMulti = false; }
}
function heroAttackInner(p, a, dm, mx, my) {
  if (p.wpn !== 'sig') { weaponAttack(p, p.wpn, a, dm * wMul(p.wpn), mx, my); return; }
  dm *= wMul(p.id);
  if (p.id === 'maya') { shoot('bolt', mx, my, a, { spd: 15, dmg: 3 * dm, pierce: 2, life: 55 }); SFX.bolt(); p.muzzle = 4; }
  else if (p.id === 'aris') { shoot('flare', mx, my, a, { spd: 10.5, dmg: 2.6 * dm, fire: true, life: 48 }); SFX.flare(); p.muzzle = 6; }
  else if (p.id === 'chloe') { shoot('knife', mx, my, a + rand(-0.05, 0.05), { spd: 17, dmg: 1.9 * dm, life: 32, rot: 0 }); SFX.knife(); }
  else if (p.id === 'leo') { shoot('bullet', mx, my, a + rand(-0.06, 0.06), { spd: 18, dmg: 1.55 * dm, life: 34, r: 5, nail: true }); p.muzzle = 3; sfx('nail', () => { A.noise(0.04, 0.2, 'highpass', 3000); A.tone(520, 'square', 0.03, 0.03, 200); }, 50); }
  else { meleeSwing(p, a, 6 * dm, 92 * (1 + pk('multi') * 0.2), 1.05 + pk('multi') * 0.15, 9); if (pk('ben_x') && (G.benSw = (G.benSw || 0) + 1) % 4 === 0) { ringFx(p.x + Math.cos(a) * 40, p.y + Math.sin(a) * 25, '#ffcc66', 120); addShake(6); for (const z of enemies) if (!z.dead && Math.hypot(z.x - p.x - Math.cos(a) * 40, z.y - p.y - Math.sin(a) * 25) < 120) { damageEnemy(z, 4 * dm, { aoe: true, ang: a, kb: 10 }); z.stun = Math.max(z.stun, 50); } } }
}
function weaponAttack(p, w, a, dm, mx, my) {
  p.atkCd = Math.max(2, Math.round(WEAPONS[w].cd / Math.pow(1.15, pk('rate'))));
  if (w === 'shotgun') { for (let i = 0; i < 6; i++) shoot('pellet', mx, my, a + rand(-0.28, 0.28), { spd: rand(13, 16), dmg: 1.7 * dm, life: 20, kb: 6, r: 5 }); p.muzzle = 6; addShake(4); sfx('shotgun', () => { A.noise(0.25, 0.45, 'lowpass', 1800); A.tone(90, 'sawtooth', 0.2, 0.15, 40); }); }
  else if (w === 'smg') { shoot('bullet', mx, my, a + rand(-0.08, 0.08), { spd: 18, dmg: 1.15 * dm, life: 30, r: 5 }); p.muzzle = 3; sfx('smg', () => { A.noise(0.05, 0.22, 'bandpass', 2400); A.tone(300, 'square', 0.03, 0.04, 120); }, 45); }
  else if (w === 'flamer') { for (let i = 0; i < 2; i++) shoot('flame', mx, my, a + rand(-0.22, 0.22), { spd: rand(6, 8), dmg: 0.4 * dm, life: 20, pierce: 99, fire: true, noZone: true, r: 9 }); sfx('flamer', () => A.noise(0.14, 0.12, 'lowpass', 800), 110); }
  else if (w === 'machete') meleeSwing(p, a, 4.6 * dm, 76, 1.2, 5);
}
function callBuddy() {
  const p = player; if (!p || (G.diffIdx === 0 && !G.tutCall) || !G.budStash) { SFX.buzz(); return; } G.budCallHold = G.phase === 'hold';
  if (buddy || G.budCd > 0) { SFX.buzz(); if (G.budCd === Infinity && !buddy) addText('NO MORE CALLS ON HARD', p.x, p.y - 74, '#ff6666', 13, 50); return; }
  buddy = makeBuddy(G.budStash); buddy.x = p.x - 40; buddy.y = p.y + 20; G.budT = 1200; G.budUses++; ringFx(buddy.x, buddy.y, '#55ff88', 90); SFX.heal(); addText(buddy.H.name.toUpperCase() + ': ' + pick(['On my way!', 'Here I am!', 'Who called?', 'Let\'s go!']), buddy.x, buddy.y - 74, '#88ffaa', 14, 80);
}
function swapWeapon() { const p = player; if (!p || !p.alt) { SFX.buzz(); return; } p.wpn = p.wpn === 'sig' ? p.alt : 'sig'; p.atkCd = 8; SFX.click(); addText(p.wpn === 'sig' ? p.H.atk.split(' ·')[0].split(':')[0].toUpperCase() : WEAPONS[p.wpn].name.toUpperCase(), p.x, p.y - 74, '#ffffff', 14, 40); updateSwapBtn(); }
const SIG_ICON = { maya: 'crossbow', ben: 'bat', aris: 'flare', chloe: 'knives', leo: 'nailgun' }, wIconURL = {};
function wIconSrc(k) { const S = SPR.wicons; if (!S || !S.img || !S.s[k]) return null; if (wIconURL[k]) return wIconURL[k];
  // v53: icons cropped to the weapon (thin guns filled the square badly), scaled up, with a light outline so they read on dark buttons
  const f = S.f[S.s[k][0]], t = document.createElement('canvas'); t.width = f[2]; t.height = f[3]; const tx = t.getContext('2d'); tx.drawImage(S.img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
  let x0 = f[2], y0 = f[3], x1 = -1, y1 = -1; try { const d = tx.getImageData(0, 0, f[2], f[3]).data; for (let y = 0; y < f[3]; y++) for (let x = 0; x < f[2]; x++) if (d[(y * f[2] + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } catch (e) { x0 = 0; y0 = 0; x1 = f[2] - 1; y1 = f[3] - 1; }
  if (x1 < 0) return (wIconURL[k] = t.toDataURL());
  const w = x1 - x0 + 1, h = y1 - y0 + 1, N = 128, o = 4, sc = Math.min((N - 2 * o - 6) / w, (N - 2 * o - 6) / h), dw = w * sc, dh = h * sc, dx = (N - dw) / 2, dy = (N - dh) / 2;
  const sil = document.createElement('canvas'); sil.width = N; sil.height = N; const sx = sil.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(t, x0, y0, w, h, dx, dy, dw, dh); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#ffe6a8'; sx.fillRect(0, 0, N, N);
  const c = document.createElement('canvas'); c.width = N; c.height = N; const cx = c.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.globalAlpha = 0.9;
  for (let a = 0; a < 12; a++) cx.drawImage(sil, Math.cos(a * Math.PI / 6) * 3, Math.sin(a * Math.PI / 6) * 3);
  cx.globalAlpha = 1; cx.drawImage(t, x0, y0, w, h, dx, dy, dw, dh); return (wIconURL[k] = c.toDataURL()); }
function updateSwapBtn() { const b = $('bSwap'); if (!b) return; const p = player; b.classList.toggle('hidden', !(p && p.alt)); if (!(p && p.alt)) return;
  const next = p.wpn === 'sig' ? p.alt : SIG_ICON[p.id], src = wIconSrc(next);
  if (src) { b.firstChild.textContent = ''; b.style.backgroundImage = `url(${src})`; b.style.backgroundSize = '78%'; b.style.backgroundRepeat = 'no-repeat'; b.style.backgroundPosition = 'center'; }
  else { b.style.backgroundImage = ''; b.firstChild.textContent = p.wpn === 'sig' ? WEAPONS[p.alt].icon : '🔁'; } }
function meleeSwing(p, a, dmg, range, half, kb) {
  p.swing = { a, t: 10 }; SFX.swing();
  let any = false;
  for (const z of enemies) { if (z.dead || z.emerge > 0) continue; const d = Math.hypot(z.x - p.x, z.y - p.y); if (d < range + z.r && Math.abs(angDiff(Math.atan2(z.y - p.y, z.x - p.x), a)) < half) { damageEnemy(z, dmg, { ang: a, kb, melee: true, byP: p === player }); any = true; } }
  const b = G.boss; if (b && Math.hypot(b.x - p.x, b.y - p.y) < range + b.r && Math.abs(angDiff(Math.atan2(b.y - p.y, b.x - p.x), a)) < half) { damageBoss(b, dmg, { ang: a, melee: true }); any = true; }
  for (const o of obstacles) if (o.hp > 0 && o.type !== 'barricade' && Math.hypot(o.x + o.w / 2 - p.x, o.y + o.d / 2 - p.y) < range + 10) hitObstacle(o, dmg, false);
  if (any) { G.hitStop = Math.max(G.hitStop, 3); addShake(5); }
}
function useSpecial(p) {
  if (p === player && !G.tut) G.mSpc = 1;
  if (p === player && G.diffIdx > 0 && G.tutSpc !== 1) p.spcLock = G.diffIdx === 1 ? 1800 : Infinity;
  p.spc = 0; SFX.special(); addShake(8); G.flash = 8; G.flashCol = '255,210,60';
  addText(p.H.spcName + '!', p.x, p.y - 70, '#ffcc33', 20, 60);
  const sm = spMul(p.id), dm = p.dmgMul * (p.enraged ? 1.25 : 1) * sm;
  if (p === player) { const b0 = spInfo(p.id).lv; Save.spx[p.id] = (Save.spx[p.id] || 0) + 1; if (spInfo(p.id).lv > b0) addText(`⚡ ${p.H.spcName.toUpperCase()} LV ${spInfo(p.id).lv}`, p.x, p.y - 100, '#ffcc33', 15, 90); if (G.tutSpc) G.tutSpc = 2; }
  p.spcT = G.time; if (p.id === 'maya') p.volT = G.time;
  if (p.id === 'maya') for (let i = -4; i <= 4; i++) shoot('bolt', p.x, p.y, p.aim + i * 0.13, { spd: 14, dmg: 3.5 * dm, pierce: 3, life: 60 });
  else if (p.id === 'ben') { p.shieldT = Math.round(300 * sm); ringFx(p.x, p.y, '#88ccff', 90); }
  else if (p.id === 'aris') { arisHealAllies(p, sm); const v = Math.round(p.max * 0.45 * sm); p.hp = Math.min(p.max, p.hp + v); p.regenT = 240; SFX.heal(); for (let i = 0; i < 22; i++) part({ x: p.x + rand(-18, 18), y: p.y + rand(-6, 6), z: rand(0, 40), vz: rand(1, 2), g: 0, life: 50, size: 4, color: '#55ff88', kind: 'plus' }); addText('+' + v, p.x, p.y - 80, '#55ff88', 20); }
  else if (p.id === 'leo') powerChord(p, dm);
  else { p.spinUntil = G.time + 45; p.storm = 3; p.stormT = 0; p.iframes = Math.max(p.iframes, 20); SFX.dash(); ringFx(p.x, p.y, '#a080ff', 120); }
}
