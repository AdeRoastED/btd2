'use strict';
/* ---------- AI COMPANION ---------- */
let buddy = null;
Save.companion = Save.companion === undefined ? 'aris' : Save.companion;
function makeBuddy(id) {
  const H = HEROES[id], max = Math.round(H.hp * heroStat(id, 'hp') * 0.85);
  return { isBuddy: true, id, H, x: player.x - 46, y: player.y + 30, r: 12, z: 0, vx: 0, vy: 0, face: 1, aim: 0, walk: 0, hp: max, max, atkCd: 30, atkAnim: 0, lastFire: -999, iframes: 0, tick: 0, trail: [], shieldT: 0,
    down: 0, spc: 30, revUsed: false, swing: null, muzzle: 0, storm: 0, stormT: 0, regenT: 0, rollT: 0, dashT: 0, wpn: 'sig', enraged: false, dmgMul: 0.75 * heroStat(id, 'dmg') };
}
function hurtBuddy(dmg, sx, sy) {
  const b = buddy; if (!b || b.down > 0 || b.iframes > 0) return false;
  let d = dmg * (1 - b.H.armor) * (b.shieldT > 0 ? 0.1 : 1); b.hp -= d; b.iframes = 40; b.tick = 6;
  const a = Math.atan2(b.y - sy, b.x - sx); b.vx += Math.cos(a) * 5; b.vy += Math.sin(a) * 5; bloodBurst(b.x, b.y, a, 5);
  if (b.hp <= 0) { b.hp = 0; b.down = 480; SFX.hurt(); addText(b.H.name.toUpperCase() + ' IS DOWN!', b.x, b.y - 70, '#ff5555', 17, 80); hintMsg(`Stand next to ${b.H.name} to help them up faster`); vibrate(40); }
  return true;
}
function buddyAttack(b, t) {
  const a = Math.atan2(t.y - b.y, t.x - b.x), dm = b.dmgMul * wMul(b.id), mx = b.x + Math.cos(a) * 16, my = b.y + Math.sin(a) * 10;
  b.aim = a; b.atkAnim = 12; b.lastFire = G.time; b.atkCd = Math.round(b.H.atkCd * 1.15);
  if (b.id === 'maya') { shoot('bolt', mx, my, a, { spd: 15, dmg: 3 * dm, pierce: 2, life: 55 }); b.muzzle = 4; }
  else if (b.id === 'aris') { shoot('flare', mx, my, a, { spd: 10.5, dmg: 2.6 * dm, fire: true, life: 48 }); b.muzzle = 6; }
  else if (b.id === 'chloe') shoot('knife', mx, my, a + rand(-0.05, 0.05), { spd: 17, dmg: 1.9 * dm, life: 32, rot: 0 });
  else if (b.id === 'leo') { shoot('bullet', mx, my, a + rand(-0.06, 0.06), { spd: 18, dmg: 1.55 * dm, life: 34, r: 5, nail: true }); b.muzzle = 3; }
  else meleeSwing(b, a, 6 * dm, 92, 1.05, 9);
  if (G.time % 3 === 0) sfx('bud', () => A.tone(b.id === 'ben' ? 300 : 900, 'triangle', 0.06, 0.03, 400), 60);
}
function buddySpecial(b) {
  b.spc = 0; SFX.special(); addText(b.H.name.toUpperCase() + ': ' + b.H.spcName + '!', b.x, b.y - 74, '#ffcc33', 15, 60);
  const dm = b.dmgMul * wMul(b.id) * spMul(b.id);
  if (b.id === 'maya') for (let i = -4; i <= 4; i++) shoot('bolt', b.x, b.y, b.aim + i * 0.13, { spd: 14, dmg: 3.5 * dm, pierce: 3, life: 60 });
  else if (b.id === 'ben') { b.shieldT = 300; ringFx(b.x, b.y, '#88ccff', 90); }
  else if (b.id === 'aris') { for (const q of [player, b]) { const v = Math.round(q.max * 0.35); q.hp = Math.min(q.max, q.hp + v); q.regenT = 200; addText('+' + v, q.x, q.y - 80, '#55ff88', 18); for (let i = 0; i < 12; i++) part({ x: q.x + rand(-16, 16), y: q.y, z: rand(0, 40), vz: 1.5, g: 0, life: 40, size: 4, color: '#55ff88', kind: 'plus' }); } SFX.heal(); }
  else if (b.id === 'leo') powerChord(b, dm);
  else { b.spinUntil = G.time + 45; b.storm = 3; b.stormT = 0; }
}
const CHAT = {
  maya: ['Leo would love this.', 'Left side! LEFT!', 'Dad taught me this one.', 'Stay close, I\'ve got you.', 'Bolts are free. Use them.'],
  ben: ['Batter up!', 'Coach says: hydrate!', 'That one\'s mine!', 'I need a bigger bat.', 'Team on three!'],
  aris: ['Don\'t make me patch you up again.', 'Fascinating. Disgusting, but fascinating.', 'I\'ve seen worse. Not much worse.', 'Wash your hands after this.', 'That smell is... medically concerning.'],
  chloe: ['Too slow!', 'Race you to the next one!', 'Did you see that? Tell me you saw that.', 'Rooftops were easier.', 'Pizza after this. My treat.'],
  leo: ['This one\'s called RUN.', 'Turn it UP!', 'Sis would\'ve hit that.', 'Encore? ENCORE!', 'Worst. Gig. Ever.']
};
function updateBuddy() {
  const b = buddy, p = player; if (!b) return;
  if (b.down <= 0 && G.state === 'play') { G.chatT = (G.chatT || 900) - 1; G.lowT = Math.max(0, (G.lowT || 0) - 1);
    if (p.hp < p.max * 0.25 && !G.lowT) { G.lowT = 900; addText(pick(['You\'re bleeding! Fall back!', 'Grab a medkit, quick!', 'Hang in there!']), b.x, b.y - 74, '#ffaaaa', 13, 110); }
    else if (G.chatT <= 0) { G.chatT = randi(1500, 2700); addText(pick(CHAT[b.id] || CHAT.maya), b.x, b.y - 74, '#ffffff', 13, 110); } }
  for (const k of ['atkCd', 'atkAnim', 'iframes', 'tick', 'shieldT', 'muzzle']) if (b[k] > 0) b[k]--;
  if (b.swing && --b.swing.t <= 0) b.swing = null;
  if (b.down > 0) {
    const near = dist(b, p) < 46; b.down -= near ? 4 : 1; if (near && G.time % 10 === 0) sparks(b.x, b.y, 2, '#55ff88', 10);
    if (b.down <= 0) { b.down = 0; b.hp = Math.round(b.max * 0.45); b.iframes = 90; addText(b.H.name.toUpperCase() + ' IS BACK!', b.x, b.y - 70, '#55ff88', 16, 60); SFX.heal(); }
    return;
  }
  if (b.regenT > 0) { b.regenT--; b.hp = Math.min(b.max, b.hp + 0.12); }
  if (Save.base.med > 0 && b.iframes <= 0 && b.hp < b.max) b.hp = Math.min(b.max, b.hp + TUNE.med.per * Save.base.med);
  const t = nearestTarget(b.x, b.y, 400);
  // formation slot behind the player, a bit to the side
  const pa = p.aim; let gx = p.x - Math.cos(pa) * 52 - Math.sin(pa) * 34, gy = p.y - Math.sin(pa) * 40 + Math.cos(pa) * 26;
  if (b.id === 'ben' && t && dist(t, p) < 240) { gx = t.x - Math.cos(Math.atan2(t.y - b.y, t.x - b.x)) * 40; gy = t.y - Math.sin(Math.atan2(t.y - b.y, t.x - b.x)) * 30; }
  // v70.10: if the partner is on the other side of the wall, it walks round to the gate
  const gt = obstacles.find(o => o.gate && !o.broken); if (gt) { const gy0 = gt.y + gt.d / 2, x1 = G.L.base ? G.L.fort.x1 : G.L.plan.safe.fx, x2 = G.L.base ? G.L.fort.x2 : G.L.plan.safe.fx2, inY = (x, y) => x > x1 && x < x2 && y < gy0, bi = inY(b.x, b.y);
    if (bi !== inY(gx, gy)) { const cx = gt.x + gt.w / 2, lined = Math.abs(b.x - cx) < gt.w / 2 - 20;
      if (!bi && b.y < gy0 + 30 && (b.x < x1 + 20 || b.x > x2 - 20)) { gx = b.x < cx ? x1 - 30 : x2 + 30; gy = gy0 + 50; } else { gx = cx; gy = lined ? gy0 + (bi ? 50 : -50) : gy0 + (bi ? -40 : 40); } } }
  let mx = gx - b.x, my = gy - b.y; const md = Math.hypot(mx, my);
  if (md > 18) { mx /= md; my /= md; } else { mx = 0; my = 0; }
  if (b.id !== 'ben') for (const z of enemies) { if (z.dead || z.emerge > 0) continue; const dz = dist(z, b); if (dz < 55) { mx += (b.x - z.x) / dz * 1.2; my += (b.y - z.y) / dz * 1.2; } }
  if (dist(b, p) > 520) { b.x = p.x - 40; b.y = p.y + 20; for (let i = 0; i < 8; i++) part({ x: b.x, y: b.y, z: rand(0, 40), vz: 1, g: 0, life: 20, size: 3, color: '#55ff88', kind: 'spark' }); }
  const mm = Math.hypot(mx, my) || 1, sp = b.H.speed * p.spdMul * (md > 120 ? 1.15 : 0.95);
  b.vx += (mx / Math.max(1, mm) * sp - b.vx) * 0.25; b.vy += (my / Math.max(1, mm) * sp - b.vy) * 0.25;
  b.x += b.vx; b.y += b.vy; pushOut(b); b.walk += Math.hypot(b.vx, b.vy) * 0.13;
  if (t) { b.aim = Math.atan2(t.y - b.y, t.x - b.x); const range = b.id === 'ben' ? 95 + (t.r || 12) : 390; if (b.atkCd <= 0 && dist(t, b) < range) buddyAttack(b, t); }
  else if (Math.hypot(b.vx, b.vy) > 0.5) b.aim = Math.atan2(b.vy, b.vx);
  if (Math.abs(Math.cos(b.aim)) > 0.15) b.face = Math.cos(b.aim) > 0 ? 1 : -1;
  b.spc = Math.min(100, b.spc + 0.07);
  if (b.spc >= 100) { const crowd = enemies.filter(z => !z.dead && z.emerge <= 0 && dist(z, b) < 220).length; if (crowd >= 4 || (b.id === 'aris' && (p.hp < p.max * 0.45 || b.hp < b.max * 0.45))) buddySpecial(b); }
  if (b.storm > 0 && --b.stormT <= 0) { const n = 14, off = (3 - b.storm) * (Math.PI / n), dm = b.dmgMul * wMul('chloe'); for (let i = 0; i < n; i++) shoot('knife', b.x, b.y, off + i * Math.PI * 2 / n, { spd: 15, dmg: 2.4 * dm, life: 34, pierce: 1, rot: 0 }); b.storm--; b.stormT = 7; b.atkAnim = 12; }
}
function drawBuddy(b) {
  if (b.down > 0) {
    ctx.save(); ctx.translate(b.x, b.y); ctx.scale(1, 0.62); ctx.rotate(-b.face * Math.PI / 2 * 0.92); drawHero(Object.assign({}, b, { x: 0, y: 0, vx: 0, vy: 0, iframes: 0, lastFire: -999 }), true); ctx.restore();
    const k = 1 - b.down / 480; ctx.strokeStyle = 'rgba(80,255,120,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(b.x, b.y, 26, 12, 0, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke();
    return;
  }
  ctx.strokeStyle = 'rgba(80,255,120,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(b.x, b.y + 1, 16, 6, 0, 0, Math.PI * 2); ctx.stroke();
  drawHero(b);
}
function drawBuddyTag() {
  const b = buddy; if (!b) return; const y = b.y - (b.down > 0 ? 40 : 66);
  ctx.textAlign = 'center'; ctx.font = '11px Bebas Neue, Impact, sans-serif'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; const label = b.down > 0 ? '🆘 ' + b.H.name.toUpperCase() : b.H.name.toUpperCase(); ctx.strokeText(label, b.x, y); ctx.fillStyle = b.down > 0 ? '#ff6666' : '#88ffaa'; ctx.fillText(label, b.x, y); ctx.textAlign = 'left';
  if (b.down <= 0) { ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(b.x - 16, y + 3, 32, 4); ctx.fillStyle = Cfg.cb ? '#3fa9ff' : '#55ff88'; ctx.fillRect(b.x - 16, y + 3, 32 * b.hp / b.max, 4); }
}
