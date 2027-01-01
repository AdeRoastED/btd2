'use strict';
// ---- stage 2 zombies ----
Object.assign(ZT, {
  scrambler: { hp: 2.5, spd: 3.0, r: 13, dmg: 9, reach: 14, wind: 6, blood: 2, crawler: true, fireWeak: true },
  bloater: { hp: 10, spd: 0.75, r: 20, dmg: 16, reach: 22, wind: 22, blood: 5, s: 1.0, look: { skin: '#89a85a', shirt: '#5a6640', pants: '#3a4a32', hair: '#222', hairStyle: 'bald', boots: '#2a2a20' }, fat: 2.0 },
  screecher: { hp: 4, spd: 1.4, r: 12, dmg: 10, reach: 18, wind: 16, blood: 4, look: { skin: '#a0a890', shirt: '#6e6250', pants: '#6e6250', hair: '#5a4a3a', hairStyle: 'long', boots: '#a0a890' }, hunch: 0.2, coat: true },
  riot: { hp: 12, spd: 0.95, r: 15, dmg: 15, reach: 22, wind: 20, blood: 5, look: { skin: '#7d9a5c', shirt: '#2a3020', pants: '#2a3020', hair: '#222', hairStyle: 'bald', boots: '#111' }, shield: true, helmet: true },
  spiker: { hp: 4, spd: 1.3, r: 12, dmg: 10, reach: 18, wind: 18, blood: 3, look: { skin: '#9aa088', shirt: '#9aa088', pants: '#3a3a48', hair: '#555', hairStyle: 'messy', boots: '#9aa088' }, hunch: 0.3, shooter: true, fireWeak: true },
  brute: { hp: 22, spd: 0.95, r: 20, dmg: 20, reach: 26, wind: 24, blood: 8, s: 1.25, look: { skin: '#a07a6a', shirt: '#a07a6a', pants: '#4a5030', hair: '#222', hairStyle: 'bald', boots: '#a07a6a' }, fat: 1.5, heavy: true },
  ghoul: { hp: 5, spd: 1.4, r: 12, dmg: 14, reach: 18, wind: 14, blood: 4, look: { skin: '#c8d8e0', shirt: '#a8b8c8', pants: '#a8b8c8', hair: '#e0e8f0', hairStyle: 'long', boots: '#c8d8e0' }, coat: true, phase: true },
  // v46: one new zombie per chapter (drawn in code until the sprites arrive)
  hoarder: { hp: 6, spd: 2.25, r: 13, dmg: 0, reach: 0, wind: 999, blood: 2, look: { skin: '#8a9a6a', shirt: '#8a6a8a', pants: '#8a6a8a', hair: '#6a5a4a', hairStyle: 'messy', boots: '#c8b8a0' }, hunch: 0.45, coat: true, flee: true },
  conductor: { hp: 7, spd: 1.1, r: 13, dmg: 12, reach: 20, wind: 18, blood: 4, look: { skin: '#7d9a5c', shirt: '#1e2a4a', pants: '#1e2a4a', hair: '#222', hairStyle: 'short', boots: '#111' }, hunch: 0.2, coat: true },
  splitter: { hp: 6, spd: 1.35, r: 13, dmg: 12, reach: 20, wind: 16, blood: 3, look: { skin: '#b8d0a8', shirt: '#e8e8e0', pants: '#e8e8e0', hair: '#b8d0a8', hairStyle: 'bald', boots: '#b8d0a8' }, hunch: 0.3, coat: true },
  mourner: { hp: 6, spd: 1.0, r: 12, dmg: 9, reach: 18, wind: 18, blood: 5, look: { skin: '#9a9aa0', shirt: '#141018', pants: '#141018', hair: '#141018', hairStyle: 'long', boots: '#141018' }, coat: true, fireWeak: true },
  // v48: chapters 5-8
  mannequin: { hp: 7, spd: 2.0, r: 12, dmg: 13, reach: 20, wind: 14, blood: 4, look: { skin: '#e8e0d0', shirt: '#8a2a2a', pants: '#3a3a3a', hair: '#8a7a50', hairStyle: 'bald', boots: '#a02030' }, hunch: 0.2 },
  diver: { hp: 6, spd: 1.3, r: 13, dmg: 12, reach: 18, wind: 14, blood: 4, look: { skin: '#8a9a6a', shirt: '#1a1a1e', pants: '#1a1a1e', hair: '#1a1a1e', hairStyle: 'bald', boots: '#d8a020' }, hunch: 0.4 },
  balloon: { hp: 4, spd: 1.25, r: 12, dmg: 10, reach: 18, wind: 16, blood: 4, look: { skin: '#9aa070', shirt: '#c03030', pants: '#3a3030', hair: '#5a4030', hairStyle: 'short', boots: '#5a3a20' }, fly: true },
  drone: { hp: 1.8, spd: 3.1, r: 9, dmg: 7, reach: 14, wind: 8, blood: 1, crawler: true }
});
// special behaviours; returns true if it handled movement this frame
function zombieSpecial(z, t, d, ux, uy) {
  const p = player, D = z.d;
  // v46 · Hoarder: runs away with his toilet paper, never attacks; escapes if he gets far enough
  if (D.flee) { const ax = z.x - p.x, ay = z.y - p.y, ad = Math.hypot(ax, ay) || 1, L = G.L; z.ht = (z.ht || 0) + 1; let mx = ax / ad, my = ay / ad; if (z.y < L.TOP + 70) my = Math.abs(my) + 0.3; if (z.y > L.BOT - 70) my = -Math.abs(my) - 0.3; if (z.x < G.minX + 60 || z.x > G.maxX - 60) { my += my >= 0 ? 0.8 : -0.8; mx *= 0.3; }
    const sp = z.spd * (z.slowT > 0 ? 0.5 : 1) * (ad < 560 ? 1 : 0.35); if (z.slowT > 0) z.slowT--; z.vx += (mx * sp - z.vx) * 0.12; z.vy += (my * sp * 0.8 - z.vy) * 0.12;
    if (ad < 520 && z.ht % 55 === 0 && Math.random() < 0.45) addText(pick(['MINE!', 'NO TOUCHY!', 'ALL MINE!', 'GET YOUR OWN!']), z.x, z.y - 62, '#ffffff', 12, 50);
    if (ad > 1150 && z.ht > 360) { z.dead = true; addText('🧻 THE HOARDER GOT AWAY!', p.x, p.y - 84, '#ffcc66', 15, 80); } return true; }
  // v48 · Mannequin: freezes while the hero looks at it, moves fast when he looks away
  if (z.type === 'mannequin' && z.state !== 'lunge') { const a = Math.atan2(z.y - p.y, z.x - p.x), watched = Math.abs(angDiff(a, p.aim)) < 0.65 && Math.hypot(z.x - p.x, z.y - p.y) < 720;
    if (watched) { if (z.state !== 'freeze') { z.state = 'freeze'; z.st = 0; } z.vx *= 0.5; z.vy *= 0.5; z.st++; return true; } if (z.state === 'freeze') { z.state = 'walk'; z.atkT = Math.min(z.atkT, 6); } }
  // v48 · Diver / Drone: leap at the hero like a crawler
  if ((z.type === 'diver' || z.type === 'drone') && z.state === 'walk' && z.atkT <= 0 && d < (z.type === 'drone' ? 150 : 200) && d > 40) { z.state = 'leap'; z.st = 0; z.lx = ux; z.ly = uy; z.hitDone = false; z.atkT = 90; return true; }
  // v46 · Conductor: whistle, calls crawlers from the tracks
  if (z.state === 'whistle') { z.vx *= 0.7; z.vy *= 0.7; z.st++; if (z.st === 16) { z.whistled = true; sfx('whistle', () => { A.tone(2400, 'square', 0.35, 0.05, 2600); A.tone(2900, 'sine', 0.35, 0.04, 3000); }, 300); ringFx(z.x, z.y - 40, 'rgba(255,230,120,0.8)', 160); addText('🚂 ALL ABOARD!', z.x, z.y - 70, '#ffdd66', 13, 60); if (enemies.length < 55) for (let k = 0; k < 3; k++) spawnEnemy('scrambler', z.x + rand(-80, 80), clamp(z.y + rand(-70, 70), G.L.TOP + 30, G.L.BOT - 30), { emerge: 22, minion: true }); } if (z.st > 36) { z.state = 'walk'; } return true; }
  // v46 · Mourner: raises her candle and heals the zombies around her
  if (z.state === 'heal') { z.vx *= 0.7; z.vy *= 0.7; z.st++; if (z.st === 18) { ringFx(z.x, z.y - 20, 'rgba(190,120,255,0.85)', 260); sfx('mourn', () => A.tone(420, 'sine', 0.6, 0.05, 300), 300); for (const o of enemies) if (o !== z && !o.dead && !o.boss && dist(o, z) < 260 && o.hp < o.max) { o.hp = Math.min(o.max, o.hp + o.max * 0.35); o.flash = 6; sparks(o.x, o.y - 20, 4, '#c088ff', 20); } } if (z.st > 34) z.state = 'walk'; return true; }
  if (z.state === 'leap') { z.st++; z.vx = z.lx * 7.5; z.vy = z.ly * 7.5; if (!z.hitDone && d < z.r + (t.r || 12) + 6) { z.hitDone = true; if (t === player) hurtPlayer(D.dmg, z.x, z.y, 6); else if (t.isBuddy) hurtBuddy(D.dmg, z.x, z.y); else if (t.isCore) damageCore(D.dmg); } if (z.st > 14) { z.state = 'walk'; z.atkT = 70; } return true; }
  if (z.state === 'scream') { z.vx *= 0.7; z.vy *= 0.7; z.st++; if (z.st === 10) { sfx('scream', () => { A.tone(1200, 'sawtooth', 0.6, 0.05, 1900); A.tone(1250, 'square', 0.6, 0.03, 900); }, 300); ringFx(z.x, z.y - 20, 'rgba(220,220,255,0.8)', 320); for (const o of enemies) if (o !== z && dist(o, z) < 340) o.buffT = 220; if (d < 270 && t === player) { p.slowT = 80; addText('STUNNED!', p.x, p.y - 70, '#ccccff', 15, 40); } } if (z.st > 50) z.state = 'walk'; return true; }
  if (z.state === 'cwind') { z.vx *= 0.8; z.vy *= 0.8; z.st++; if (z.st === 1) { z.cx = ux; z.cy = uy; teles.push({ kind: 'line', x: z.x, y: z.y, a: Math.atan2(uy, ux), len: 420, w: 40, life: 42 }); } if (z.st % 6 === 0) dust(z.x, z.y, 2); if (z.st > 42) { z.state = 'charge'; z.st = 0; z.hitDone = false; sfx('brute', () => A.tone(70, 'sawtooth', 0.6, 0.2, 30), 300); } return true; }
  if (z.state === 'charge') { z.st++; z.vx = z.cx * 8; z.vy = z.cy * 8; if (z.st % 3 === 0) dust(z.x, z.y, 1); if (!z.hitDone && d < z.r + (t.r || 12) + 8) { z.hitDone = true; if (t === player) hurtPlayer(D.dmg * 1.3, z.x, z.y, 14); else if (t.isBuddy) hurtBuddy(D.dmg, z.x, z.y); } if (z.st > 55 || (z.st > 4 && z.moved < 2)) { if (z.moved < 2) { z.stun = 60; addShake(5); } z.state = 'walk'; z.atkT = 220; } return true; }
  if (z.state === 'walk' && z.atkT <= 0) {
    if (z.type === 'scrambler' && d < 170) { z.state = 'leap'; z.st = 0; z.lx = ux; z.ly = uy; z.hitDone = false; sfx('scr', () => A.noise(0.12, 0.15, 'bandpass', 1500), 200); return true; }
    if (z.type === 'screecher' && d < 300) { z.state = 'scream'; z.st = 0; z.atkT = 380; return true; }
    if (z.type === 'brute' && d < 380 && d > 60) { z.state = 'cwind'; z.st = 0; return true; }
    if (z.type === 'conductor' && d < 420 && d > 70) { z.state = 'whistle'; z.st = 0; z.atkT = 520; return true; }
    if (z.type === 'mourner' && enemies.some(o => o !== z && !o.dead && dist(o, z) < 260 && o.hp < o.max * 0.8)) { z.state = 'heal'; z.st = 0; z.atkT = 300; return true; }
    if (D.shooter && d < 460 && d > 90) { z.atkT = 140; const a = Math.atan2(t.y - z.y, t.x - z.x); eshots.push({ kind: 'shard', x: z.x, y: z.y, z: 26, vx: Math.cos(a) * 8.5, vy: Math.sin(a) * 8.5, vz: 0, g: 0, r: 7, dmg: 9, life: 80 }); sfx('shard', () => A.noise(0.06, 0.12, 'highpass', 4000), 80); }
  }
  if (z.type === 'mourner' && d < 200 && z.state === 'walk') { z.vx += (-ux * z.spd - z.vx) * 0.1; z.vy += (-uy * z.spd - z.vy) * 0.1; return true; }
  if (D.shooter && d < 190 && z.state === 'walk') { z.vx += (-ux * z.spd - z.vx) * 0.12; z.vy += (-uy * z.spd - z.vy) * 0.12; return true; }
  return false;
}
function drawCrawlerTD(z, C) {
  const ph = z.walk * 2.2; ctx.save(); ctx.translate(z.x, z.y); ctx.scale(z.face, 1); ctx.lineCap = 'round';
  if (OL) { ctx.strokeStyle = OL; ctx.lineWidth = 6; for (const [sx, o] of [[-10, 0], [10, Math.PI], [-6, Math.PI / 2], [12, -Math.PI / 2]]) { const s = Math.sin(ph + o) * 5; ctx.beginPath(); ctx.moveTo(sx, -16); ctx.lineTo(sx + 6 + s, -26); ctx.lineTo(sx + 10 + s * 1.5, 0); ctx.stroke(); } }
  ctx.strokeStyle = C('#7a7a64'); ctx.lineWidth = 3.5;
  for (const [sx, o] of [[-10, 0], [10, Math.PI], [-6, Math.PI / 2], [12, -Math.PI / 2]]) { const s = Math.sin(ph + o) * 5; ctx.beginPath(); ctx.moveTo(sx, -16); ctx.lineTo(sx + 6 + s, -26); ctx.lineTo(sx + 10 + s * 1.5, 0); ctx.stroke(); }
  if (OL) { ctx.fillStyle = OL; ctx.beginPath(); ctx.ellipse(0, -15, 18.5, 9.5, -0.08, 0, Math.PI * 2); ctx.fill(); circle(18, -15, 9); }
  ctx.fillStyle = C('#8f9078'); ctx.beginPath(); ctx.ellipse(0, -15, 17, 8, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C('#6a6a56'); for (let i = -2; i <= 2; i++) circle(i * 5, -21, 2);
  ctx.fillStyle = C('#9a9a80'); circle(18, -15, 7.5); ctx.fillStyle = C('#300'); ctx.fillRect(19, -12, 6, 2);
  ctx.restore();
}
function zombieLookExtras(z, o, C) {
  const t = z.type;
  if (t === 'bloater') o.body = C => { ctx.fillStyle = C('#a8c860'); for (const [x, y, r] of [[-8, -12, 4], [6, -6, 5], [10, -16, 3], [-2, -2, 3]]) circle(x, y, r); };
  if (t === 'screecher' && z.state === 'scream') { o.pose = 'raise'; o.mouth = 6; o.mouthH = 6; }
  if (t === 'riot') { o.pose = 'shield'; o.head = (C, hx, hy, hr) => { ctx.fillStyle = C('#1a2232'); ctx.beginPath(); ctx.arc(hx, hy - 1, hr + 2, Math.PI * 0.9, Math.PI * 2.1); ctx.fill(); ctx.fillStyle = C('rgba(150,180,200,0.5)'); ctx.fillRect(hx + 1, hy - 6, 9, 9); };
    o.front = C => { const down = z.stun > 0; ctx.save(); if (down) { ctx.translate(8, 14); ctx.rotate(0.9); ctx.translate(-8, -14); } if (OL) { ctx.fillStyle = OL; ctx.beginPath(); ctx.roundRect(8.5, -35.5, 15, 61, 4); ctx.fill(); } ctx.fillStyle = C('#3a4048'); ctx.beginPath(); ctx.roundRect(10, -34, 12, 58, 3); ctx.fill(); ctx.fillStyle = C('rgba(160,190,210,0.55)'); ctx.fillRect(12, -28, 8, 12); ctx.fillStyle = C('#ddd'); ctx.font = 'bold 5px Barlow, sans-serif'; ctx.fillText('EOD', 11.5, 0); ctx.restore(); }; }
  if (t === 'spiker') o.back = C => { ctx.fillStyle = C('#e8e0c8'); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-8, -18 + i * 6); ctx.lineTo(-18 - (i % 2) * 3, -24 + i * 6); ctx.lineTo(-8, -14 + i * 6); ctx.fill(); } };
  if (t === 'brute') { o.body = C => { ctx.strokeStyle = C('#7a4a40'); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(10, -4); ctx.moveTo(-6, -4); ctx.lineTo(6, -16); ctx.stroke(); }; if (z.state === 'cwind') o.pose = 'raise'; }
  if (t === 'ghoul') { o.alpha = z.phased ? 0.25 : 0.82; o.mouthH = 4; }
  // v46 placeholders (until sprites arrive)
  if (t === 'hoarder') { o.mouth = 5; o.back = C => { for (let r = 0; r < 4; r++) for (let c = 0; c < 2 - (r === 3 ? 1 : 0); c++) { const x = -26 + c * 10 + (r === 3 ? 5 : 0) + Math.sin(z.walk + r) * 1.2, y = -22 - r * 9; ctx.fillStyle = C('#f2f0e8'); ctx.beginPath(); ctx.roundRect(x, y, 10, 9, 2); ctx.fill(); ctx.fillStyle = C('#c8c4b8'); circle(x + 5, y + 4.5, 1.6); } }; }
  if (t === 'conductor') { if (z.state === 'whistle') { o.pose = 'raise'; o.mouth = 4; o.mouthH = 4; } o.head = (C, hx, hy, hr) => { ctx.fillStyle = C('#1a2440'); ctx.fillRect(hx - hr - 1, hy - hr - 4, hr * 2 + 2, 6); ctx.fillRect(hx - 2, hy - hr - 1, hr + 6, 2.5); ctx.fillStyle = C('#d8b040'); ctx.fillRect(hx - 2, hy - hr - 3, 4, 3); }; o.body = C => { ctx.fillStyle = C('#d8b040'); for (let i = 0; i < 3; i++) circle(3, -18 + i * 6, 1.5); }; }
  if (t === 'splitter') { if (z.mini) o.mouthH = 3; o.body = C => { ctx.strokeStyle = C('#5a7050'); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 4); ctx.stroke(); for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-2.5, -27 + i * 5.5); ctx.lineTo(2.5, -27 + i * 5.5); ctx.stroke(); } }; o.head = (C, hx, hy, hr) => { ctx.fillStyle = C('#203020'); for (let i = 0; i < 4; i++) ctx.fillRect(hx - 4 + i * 2.2, hy - hr + 2, 1.2, 4); }; }
  if (t === 'mourner') { if (z.state === 'heal') o.pose = 'raise'; o.head = (C, hx, hy, hr) => { ctx.fillStyle = C('rgba(20,14,26,0.82)'); ctx.beginPath(); ctx.arc(hx, hy, hr + 2.5, Math.PI, Math.PI * 2); ctx.lineTo(hx + hr + 4, hy + hr + 6); ctx.lineTo(hx - hr - 4, hy + hr + 6); ctx.fill(); };
    o.front = C => { const up = z.state === 'heal'; const cx = 12, cy = up ? -44 : -18; ctx.fillStyle = C('#e8e0c8'); ctx.fillRect(cx - 2, cy, 4, 9); ctx.fillStyle = 'rgba(190,120,255,' + (0.6 + Math.sin(G.time * 0.3) * 0.3) + ')'; circle(cx, cy - 3, 3 + (up ? 1.5 : 0)); }; }
}
