'use strict';
// ---- generic boss framework + new bosses ----
function lobAt(b, tx, ty, kind, dmg, T, extra) { const g = 0.32, z0 = 60; eshots.push(Object.assign({ kind, x: b.x, y: b.y, z: z0, vx: (tx - b.x) / T, vy: (ty - b.y) / T, vz: (0.5 * g * T * T - z0) / T, g, r: 10, dmg, life: T + 40 }, extra || {})); }
function arenaPoint(nearX, nearY, spread) { const L = G.L; return { x: clamp(nearX + rand(-spread, spread), G.minX + 40, G.maxX - 40), y: clamp(nearY + rand(-spread, spread) * 0.7, L.TOP + 40, L.BOT - 50) }; }
/* v48: generic boss for chapters 5-8: walk, then a cycle of moves (each move = <name>Wind, then recover) */
function lineHit(b, len, w) { const p = player, ax = Math.cos(b.ang), ay = Math.sin(b.ang), rx = p.x - b.x, ry = p.y - b.y, t = rx * ax + ry * ay; return t > 0 && t < len && Math.abs(rx * ay - ry * ax) < w; }
const GB_MOVES = {
  ring(b, m, C, txt) { b.vx = b.vy = 0; if (b.t === 1 && txt) addText(txt, b.x, b.y - 140, '#ffcc66', 18, 60); if (b.t === 30) { rings.push({ x: b.x, y: b.y, r: 30, speed: 6 * m, max: 640, thick: 18, dmg: C.dmg }); if (b.phase2) rings.push({ x: b.x, y: b.y, r: 30, speed: 6 * m, max: 640, thick: 18, dmg: C.dmg, delay: 26 }); addShake(14); SFX.explode(); } if (b.t > 54) bossSet(b, 'recover'); },
  rocks(b, m, C, txt) { b.vx = b.vy = 0; if (b.t === 10) { addText(txt, b.x, b.y - 140, '#ffbb66', 18, 60); const n = b.phase2 ? 9 : 6; for (let i = 0; i < n; i++) { const q = arenaPoint(player.x, player.y, 260); warns.push({ kind: 'rock', x: q.x, y: q.y, r: 40, life: 60 + i * 6, max: 60 + i * 6, dmg: C.dmg }); } } if (b.t > 40) bossSet(b, 'walk'); },
  summon(b, m, C, txt) { b.vx = b.vy = 0; if (b.t === 24) { addText(txt, b.x, b.y - 140, '#aaff66', 18, 60); const n = b.phase2 ? 5 : 3; for (let i = 0; i < n; i++) { const side = i % 2 ? G.maxX - 40 : G.minX + 40; spawnEnemy(pick(C.minions), side, rand(G.L.TOP + 60, G.L.BOT - 60), { emerge: 20 }); } } if (b.t > 50) bossSet(b, 'walk'); },
  spores(b, m, C, txt) { b.vx = b.vy = 0; if (b.t === 1 && txt) addText(txt, b.x, b.y - 140, '#aaff66', 18, 60); if (b.t > 34) { const n = b.phase2 ? 6 : 4; for (let i = 0; i < n; i++) { const q = arenaPoint(player.x, player.y, 170); lobAt(b, q.x, q.y, 'spore', 8, randi(38, 52), { spore: true }); } sfx('spit', () => A.noise(0.25, 0.2, 'bandpass', 600)); bossSet(b, 'recover'); } },
  charge(b, m, C, txt) { b.vx = b.vy = 0; if (b.t < 26) b.ang = Math.atan2(player.y - b.y, player.x - b.x); if (b.t === 1) { if (txt) addText(txt, b.x, b.y - 140, '#ff8866', 18, 60); teles.push({ kind: 'line', x: b.x, y: b.y, a: b.ang, len: 760, w: 54, life: 34, follow: b }); } if (b.t > 34) { bossSet(b, 'charge'); SFX.dash && SFX.dash(); } },
  line(b, m, C, txt, len, pull) { b.vx = b.vy = 0; if (b.t < 18) b.ang = Math.atan2(player.y - b.y, player.x - b.x); if (b.t === 1) { if (txt) addText(txt, b.x, b.y - 140, '#ffcc66', 18, 60); teles.push({ kind: 'line', x: b.x, y: b.y, a: b.ang, len, w: 40, life: 30, follow: b }); }
    if (b.t === 32) { for (let k = 0; k < 10; k++) sparks(b.x + Math.cos(b.ang) * len * k / 10, b.y + Math.sin(b.ang) * len * k / 10, 2, '#ffdd88', 30); SFX.hit(); if (lineHit(b, len, 36)) { hurtPlayer(C.dmg, b.x, b.y, pull ? 0 : 10); if (pull) { const p = player; p.vx -= Math.cos(b.ang) * 15; p.vy -= Math.sin(b.ang) * 11; addText('HOOKED!', p.x, p.y - 80, '#ff8844', 18, 50); } } } if (b.t > 48) bossSet(b, 'recover'); }
};
function genBoss(C) { return { name: C.name, title: C.title, hp: C.hp, r: C.r, hint: C.hint, skin: C.skin, contact: b => b.state === 'charge' ? 24 : 14,
  draw(b) { ctx.fillStyle = b.flash > 0 ? '#fff' : C.skin; ctx.beginPath(); ctx.ellipse(b.x, b.y - 50, C.r, 50, 0, 0, 7); ctx.fill(); },
  update(b, dx, dy, d, m) { const st = b.state;
    if (C.aura && G.time % 6 === 0) part({ x: b.x + rand(-30, 30), y: b.y, z: rand(40, 110), vx: rand(-0.4, 0.4), vy: 0, vz: rand(-0.3, 0.3), g: -0.005, life: 60, size: rand(2, 4), color: C.aura, kind: 'smoke' });
    if (st === 'intro') { b.vx = -0.8; b.vy = 0; if (b.t > 80) bossSet(b, 'walk'); return; }
    if (st === 'walk') { b.ang = Math.atan2(dy, dx); if (d > C.keep) { b.vx = Math.cos(b.ang) * C.spd * m; b.vy = Math.sin(b.ang) * C.spd * m; } else { b.vx *= 0.8; b.vy *= 0.8; } if (b.t > (b.phase2 ? C.cd * 0.65 : C.cd)) bossSet(b, C.moves[b.atk++ % C.moves.length] + 'Wind'); return; }
    if (st === 'recover') { b.vx *= 0.85; b.vy *= 0.85; if (b.t > (b.phase2 ? 24 : 38)) bossSet(b, 'walk'); return; }
    if (st === 'charge') { b.vx = Math.cos(b.ang) * 10 * m; b.vy = Math.sin(b.ang) * 10 * m; if (b.t % 2 === 0) dust(b.x, b.y, 1); if (b.t > 26 || (b.t > 4 && b.hitWall)) { if (b.hitWall) { addShake(12); b.stunT = 50; addText('BONK!', b.x, b.y - 120, '#ffdd33', 18, 40); } bossSet(b, 'recover'); } return; }
    if (st.endsWith('Wind')) { const mv = st.slice(0, -4), D = C.act[mv]; if (!D) { bossSet(b, 'walk'); return; } GB_MOVES[D[0]](b, m, C, pick(D[1]), D[2], D[3]); } } }; }
const BOSSES = {
  manager: genBoss({ name: 'THE MANAGER', title: 'Employee of the Decade', hp: 300, r: 30, skin: '#8a9a6a', spd: 1.05, keep: 160, cd: 80, dmg: 15, hint: 'Tip: ROLL 🌀 through his megaphone shockwaves · when he charges with the cart, step aside and he crashes into the wall',
    moves: ['shout', 'charge', 'carts', 'shout', 'summon', 'charge'], minions: ['mannequin', 'shambler', 'sprinter'],
    act: { shout: ['ring', ['ATTENTION SHOPPERS!', 'NO REFUNDS!', 'CLEAN-UP ON AISLE YOU!']], charge: ['charge', ['CUSTOMER SERVICE!', 'OUT OF MY STORE!']], carts: ['rocks', ['CARTS FROM ABOVE!', 'SALE! EVERYTHING MUST FALL!']], summon: ['summon', ['STAFF TO THE FLOOR!']] } }),
  barnacle: genBoss({ name: 'OLD BARNACLE', title: 'Captain of the Drowned', hp: 330, r: 30, skin: '#8a9a5a', spd: 0.85, keep: 150, cd: 85, dmg: 16, aura: 'rgba(120,200,220,0.6)', hint: 'Tip: the anchor slam sends a wave · get out of the line when he swings the chain, or he pulls you in',
    moves: ['slam', 'hook', 'summon', 'slam', 'hook'], minions: ['diver', 'diver', 'shambler'],
    act: { slam: ['ring', ['ANCHORS AWEIGH!', 'MAN OVERBOARD!']], hook: ['line', ['COME ABOARD!', 'ARR!'], 560, true], summon: ['summon', ['ALL HANDS ON DECK!']] } }),
  ringmaster: genBoss({ name: 'THE RINGMASTER', title: 'The Show Must Go On', hp: 330, r: 26, skin: '#a03030', spd: 1.5, keep: 200, cd: 70, dmg: 15, hint: 'Tip: his whip has a long reach, keep moving sideways · watch for falling confetti bombs',
    moves: ['whip', 'show', 'whip', 'dash', 'carts'], minions: ['balloon', 'balloon', 'sprinter'],
    act: { whip: ['line', ['TA-DAA!', 'SIT! STAY!'], 330, false], show: ['summon', ['LADIES AND GENTLE-ZOMBIES!']], dash: ['charge', ['THE GRAND FINALE!']], carts: ['rocks', ['CONFETTI!', 'APPLAUSE!']] } }),
  mother: genBoss({ name: 'THE MOTHER', title: 'Where It All Began', hp: 420, r: 38, skin: '#9aa05a', spd: 0.6, keep: 220, cd: 75, dmg: 17, aura: 'rgba(190,240,80,0.6)', hint: 'Tip: kill the drones fast · stay out of the spore clouds · the arm slams come in waves',
    moves: ['arms', 'spawn', 'spores', 'arms', 'rocks'], minions: ['drone', 'drone', 'splitter'],
    act: { arms: ['ring', ['MY CHILDREN...', 'COME HOME...']], spawn: ['summon', ['RISE, MY BABIES!']], spores: ['spores', ['BREATHE IN...']], rocks: ['rocks', ['THE HIVE TREMBLES!']] } }),
  ironhide: { name: 'GENERAL STOMPWELL', title: 'The Fortified', hp: 190, r: 26, hint: 'Tip: his metal arm blocks shots from the front · ROLL 🌀 through shockwaves · hit him when he crashes',
    shield: b => b.state !== 'stagger' && b.state !== 'slamWind' && b.stunT <= 0, contact: b => b.state === 'charge' ? 26 : 14, update: (b, dx, dy, d, m) => ironhideUpdate(b, dx, dy, d, m), draw: b => drawIronhide(b), skin: '#7f9a6a' },
  matriarch: { name: 'THE METRO MATRIARCH', title: 'Queen of the Tunnels', hp: 250, r: 36, hint: 'Tip: stay out of the green spore clouds · watch the ceiling · ROLL through her shockwaves', contact: () => 16, skin: '#6f8a4a',
    update(b, dx, dy, d, m) {
      if (G.time % 6 === 0) part({ x: b.x + rand(-30, 30), y: b.y, z: rand(40, 110), vx: rand(-0.4, 0.4), vy: 0, vz: rand(-0.3, 0.3), g: -0.005, life: 70, size: rand(2, 4), color: 'rgba(170,220,90,0.7)', kind: 'smoke' });
      switch (b.state) {
        case 'intro': b.vx = -0.8; if (b.t > 80) bossSet(b, 'walk'); break;
        case 'walk': b.ang = Math.atan2(dy, dx); if (d > 170) { b.vx = Math.cos(b.ang) * 0.95 * m; b.vy = Math.sin(b.ang) * 0.95 * m; } else { b.vx *= 0.8; b.vy *= 0.8; } if (b.t > (b.phase2 ? 55 : 85)) bossSet(b, ['spores', 'slam', 'summon', 'spores', 'rocks'][b.atk++ % 5] + 'Wind'); break;
        case 'sporesWind': b.vx = b.vy = 0; if (b.t > 34) { const n = b.phase2 ? 6 : 4; for (let i = 0; i < n; i++) { const q = arenaPoint(player.x, player.y, 170); lobAt(b, q.x, q.y, 'spore', 8, randi(38, 52), { spore: true }); } sfx('spit', () => A.noise(0.25, 0.2, 'bandpass', 600)); bossSet(b, 'recover'); } break;
        case 'slamWind': b.vx = b.vy = 0; if (b.t > 36) { rings.push({ x: b.x, y: b.y, r: 30, speed: 5.5 * m, max: 600, thick: 18, dmg: 16 }); if (b.phase2) rings.push({ x: b.x, y: b.y, r: 30, speed: 5.5 * m, max: 600, thick: 18, dmg: 16, delay: 30 }); addShake(16); SFX.explode(); dust(b.x, b.y, 14); bossSet(b, 'recover'); } break;
        case 'summonWind': b.vx = b.vy = 0; if (b.t === 24) { addText('FROM THE TUNNELS!', b.x, b.y - 130, '#aaff66', 18); const n = b.phase2 ? 5 : 3; for (let i = 0; i < n; i++) { const side = i % 2 ? G.maxX - 40 : G.minX + 40; spawnEnemy(Math.random() < 0.6 ? 'scrambler' : 'sprinter', side, rand(G.L.TOP + 60, G.L.BOT - 60), { emerge: 20 }); } } if (b.t > 50) bossSet(b, 'walk'); break;
        case 'rocksWind': b.vx = b.vy = 0; if (b.t === 10) { addText('THE CEILING!', b.x, b.y - 130, '#ffbb66', 18); const n = b.phase2 ? 9 : 6; for (let i = 0; i < n; i++) { const q = arenaPoint(player.x, player.y, 260); warns.push({ kind: 'rock', x: q.x, y: q.y, r: 40, life: 60 + i * 6, max: 60 + i * 6, dmg: 14 }); } } if (b.t > 40) bossSet(b, 'walk'); break;
        case 'recover': b.vx *= 0.85; b.vy *= 0.85; if (b.t > 42) bossSet(b, 'walk'); break;
      }
    },
    draw(b, C, moving, wind) { drawHuman({ x: b.x, y: b.y, s: 2.3, facing: b.face, walk: b.walk, moving, look: { skin: '#6f8a4a', shirt: '#4a3a26', pants: '#3a2e20', boots: '#3a2e20', hair: '#3a4a20', hairStyle: 'long' }, zombie: true, hunch: 0.2, fat: 1.7, coat: true, pose: wind ? 'raise' : 'staff', flash: b.flash > 0,
      head: (C, hx, hy) => { for (const [x, y, r, c] of [[hx - 6, hy - 9, 7, '#c06a2a'], [hx + 4, hy - 11, 6, '#d88a3a'], [hx - 12, hy - 2, 5, '#a85a20']]) { ctx.fillStyle = C(c); ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.fill(); ctx.fillStyle = C('#f0d8a0'); circle(x - r * 0.3, y - r * 0.4, r * 0.18); } },
      body: C => { for (const [x, y, r] of [[-12, -18, 5], [10, -20, 4], [-6, 2, 4]]) { ctx.fillStyle = C('#b0602a'); ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.fill(); } },
      front: (C, h) => { ctx.strokeStyle = C('#5a4028'); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(h.x, h.y + 25); ctx.lineTo(h.x, h.y - 30); ctx.arc(h.x + 5, h.y - 30, 5, Math.PI, 0); ctx.stroke(); } }); } },
  subjectzero: { name: 'SUBJECT ZERO', title: 'Escaped Experiment', hp: 270, r: 26, hint: 'Tip: when the red circle appears he is about to land there · stay out of the acid', contact: b => b.state === 'dash' ? 18 : 13, skin: '#d8a090',
    onPhase2(b) { bossSet(b, 'enrage'); },
    update(b, dx, dy, d, m) {
      switch (b.state) {
        case 'intro': b.inVat = true; b.vx = b.vy = 0; if (b.t === 50) { addText('*CRACK*', b.x, b.y - 110, '#aaffaa', 20); sfx('glass', () => { for (let i = 0; i < 5; i++) A.tone(rand(2000, 4000), 'triangle', 0.15, 0.04, null, i * 0.03); }); }
          if (b.t > 100) { b.inVat = false; SFX.roar(); addShake(20); for (let i = 0; i < 30; i++) part({ x: b.x + rand(-30, 30), y: b.y + rand(-10, 10), z: rand(10, 100), vx: rand(-5, 5), vy: rand(-4, 4), vz: rand(1, 6), life: 60, size: rand(2, 5), color: Math.random() < 0.5 ? 'rgba(180,255,220,.8)' : '#55ff77', kind: 'chunk', rot: rand(0, 6), vr: 0.2, g: 0.4 }); acids.push({ x: b.x, y: b.y, r: 70, life: 380 }); bossSet(b, 'walk'); } break;
        case 'walk': b.ang = Math.atan2(dy, dx); if (d > 120) { b.vx = Math.cos(b.ang) * 1.9 * m; b.vy = Math.sin(b.ang) * 1.9 * m; } else { b.vx *= 0.8; b.vy *= 0.8; } if (b.t > (b.phase2 ? 42 : 70)) bossSet(b, ['toxin', 'leap', 'dash', 'toxin', 'leap'][b.atk++ % 5] + 'Wind'); break;
        case 'toxinWind': b.vx = b.vy = 0; b.ang = Math.atan2(dy, dx); if (b.t > 24) { const n = b.phase2 ? 5 : 3, px = -Math.sin(b.ang), py = Math.cos(b.ang); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 60; lobAt(b, player.x + px * o, player.y + py * o, 'toxin', 11, 42, { acid: true }); } sfx('spit', () => A.noise(0.25, 0.2, 'bandpass', 600)); bossSet(b, 'recover'); } break;
        case 'leapWind': b.vx = b.vy = 0; if (b.t === 1) { b.lt = { x: player.x, y: player.y }; warns.push({ kind: 'mark', x: player.x, y: player.y, r: 70, life: 56, max: 56, dmg: 0 }); } if (b.t > 20) { b.jvz = 12; b.z = 0.1; b.vx = (b.lt.x - b.x) / 35; b.vy = (b.lt.y - b.y) / 35; bossSet(b, 'leap'); } break;
        case 'leap': b.z += b.jvz; b.jvz -= 0.7; if (b.z <= 0 && b.t > 4) { b.z = 0; b.vx = b.vy = 0; rings.push({ x: b.x, y: b.y, r: 20, speed: 6.5 * m, max: 440, thick: 18, dmg: 13 }); acids.push({ x: b.x, y: b.y, r: 60, life: 300 }); addShake(18); SFX.explode(); dust(b.x, b.y, 14); bossSet(b, 'recover'); } break;
        case 'dashWind': b.vx = b.vy = 0; if (b.t < 24) b.ang = Math.atan2(dy, dx); if (b.t === 1 || b.t === 24) teles.push({ kind: 'line', x: b.x, y: b.y, a: b.ang, len: 700, w: 46, life: 32 - b.t, follow: b }); if (b.t > 32) { bossSet(b, 'dash'); SFX.dash(); } break;
        case 'dash': b.vx = Math.cos(b.ang) * 11 * m; b.vy = Math.sin(b.ang) * 11 * m; if (b.t % 2 === 0) dust(b.x, b.y, 1); if (b.t > 24 || (b.t > 4 && b.hitWall)) { if (b.hitWall) { addShake(10); sparks(b.x, b.y, 10, '#ffdd66', 40); } bossSet(b, 'recover'); } break;
        case 'enrage': b.vx = b.vy = 0; if (b.t === 1) { addText('VAT ESCAPE: ENRAGED', b.x, b.y - 130, '#ff3333', 22, 80); SFX.roar(); addShake(18); } if (b.t > 60) bossSet(b, 'walk'); break;
        case 'recover': b.vx *= 0.8; b.vy *= 0.8; if (b.t > (b.phase2 ? 24 : 40)) bossSet(b, 'walk'); break;
      }
    },
    draw(b, C, moving, wind) {
      const zo = b.z || 0;
      if (b.inVat) { const g = ctx.createLinearGradient(b.x - 40, 0, b.x + 40, 0); g.addColorStop(0, 'rgba(20,90,40,0.6)'); g.addColorStop(0.5, 'rgba(80,255,130,0.45)'); g.addColorStop(1, 'rgba(20,90,40,0.6)'); ctx.fillStyle = g; ctx.fillRect(b.x - 40, b.y - 140, 80, 140); ctx.fillStyle = '#3a4448'; ctx.fillRect(b.x - 46, b.y - 152, 92, 14); ctx.fillRect(b.x - 46, b.y - 6, 92, 12); }
      drawHuman({ x: b.x, y: b.y - zo, s: 1.9, facing: b.face, walk: b.walk, moving, look: { skin: b.phase2 ? '#e07a6a' : '#d8a090', shirt: b.phase2 ? '#e07a6a' : '#d8a090', pants: '#3a3a44', boots: '#d8a090', hair: '#000', hairStyle: 'bald' }, zombie: true, hunch: b.state === 'leapWind' ? 0.7 : 0.25, fat: 1.2, pose: b.inVat ? 'idle' : (wind ? 'raise' : 'zombie'), flash: b.flash > 0, alpha: b.inVat ? 0.8 : 1,
        body: C => { ctx.strokeStyle = C('#7a2a3a'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-6, -18); ctx.lineTo(-2, -10); ctx.lineTo(-6, -2); ctx.moveTo(4, -16); ctx.lineTo(7, -6); ctx.stroke(); ctx.fillStyle = C('#333'); ctx.fillRect(-11, -16, 3, 3); ctx.fillRect(-11, -9, 3, 3); },
        back: C => { ctx.strokeStyle = C('#557766'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-9, -14); ctx.quadraticCurveTo(-20, -8, -16, 6); ctx.stroke(); } });
      if (b.inVat) { ctx.strokeStyle = 'rgba(200,255,230,0.7)'; ctx.lineWidth = 3; ctx.strokeRect(b.x - 40, b.y - 140, 80, 134); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(b.x - 34, b.y - 136, 6, 126); if (b.t > 50) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(b.x, b.y - 120); ctx.lineTo(b.x + 12, b.y - 96); ctx.lineTo(b.x - 6, b.y - 70); ctx.lineTo(b.x + 10, b.y - 40); ctx.stroke(); } }
    } },
  necromancer: { name: 'THE NECROMANCER', title: 'Lord of the Crypt', hp: 290, r: 24, fly: true, hint: 'Tip: kill his minions to break the soul link · shoot his orbs · leave the purple circles', contact: () => 12, skin: '#d8d0b8',
    update(b, dx, dy, d, m) {
      b.linked = enemies.some(e => e.minion && !e.dead);
      b.z = 18 + Math.sin(G.time * 0.05) * 8;
      switch (b.state) {
        case 'intro': b.fade = Math.max(0, 1 - b.t / 60); if (b.t > 80) bossSet(b, 'idle'); break;
        case 'idle': { if (!b.tx || b.t === 1) { const q = arenaPoint(player.x + (Math.random() < 0.5 ? -1 : 1) * 260, player.y, 80); b.tx = q.x; b.ty = q.y; } b.ang = Math.atan2(dy, dx); b.vx = clamp((b.tx - b.x) * 0.03, -2.2, 2.2); b.vy = clamp((b.ty - b.y) * 0.03, -2.2, 2.2); if (b.t > (b.phase2 ? 42 : 66)) bossSet(b, ['orbs', 'summon', 'blast', 'teleport', 'orbs', 'blast'][b.atk++ % 6] + 'Wind'); break; }
        case 'orbsWind': b.vx = b.vy = 0; if (b.t > 28) { const n = b.phase2 ? 5 : 3, a0 = Math.atan2(dy, dx); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.7; eshots.push({ kind: 'orb', x: b.x, y: b.y, z: 40, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, vz: 0, g: 0, r: 9, dmg: 12, life: 270 }); } SFX.zap(); bossSet(b, 'idle'); } break;
        case 'summonWind': b.vx = b.vy = 0; if (b.t === 26) { const n = b.phase2 ? 5 : 3, types = ['shambler', 'ghoul', 'scrambler']; for (let i = 0; i < n; i++) { const q = arenaPoint((G.minX + G.maxX) / 2, (G.L.TOP + G.L.BOT) / 2, 420); spawnEnemy(types[i % 3], q.x, q.y, { emerge: 50, minion: true }); } addText('RISE, MY CHILDREN', b.x, b.y - 130, '#cc77ff', 20); SFX.roar(); } if (b.t > 55) bossSet(b, 'idle'); break;
        case 'blastWind': b.vx = b.vy = 0; if (b.t === 12) { const n = b.phase2 ? 4 : 2; warns.push({ kind: 'blast', x: player.x, y: player.y, r: 80, life: 70, max: 70, dmg: 22 }); for (let i = 1; i < n; i++) { const q = arenaPoint(player.x, player.y, 240); warns.push({ kind: 'blast', x: q.x, y: q.y, r: 80, life: 70 + i * 8, max: 70 + i * 8, dmg: 22 }); } } if (b.t > 45) bossSet(b, 'idle'); break;
        case 'teleportWind': b.vx = b.vy = 0; b.fade = Math.min(1, b.t / 20); if (b.t === 20) { const q = arenaPoint((G.minX + G.maxX) / 2, (G.L.TOP + G.L.BOT) / 2, 450); b.x = q.x; b.y = q.y; ringFx(b.x, b.y, '#bb55ff', 120); SFX.zap(); } if (b.t > 20) b.fade = Math.max(0, 1 - (b.t - 20) / 20); if (b.t > 40) { b.fade = 0; bossSet(b, 'idle'); } break;
      }
    },
    draw(b, C, moving, wind) {
      ctx.save(); ctx.globalAlpha = 1 - (b.fade || 0); const zo = b.z || 0;
      if (b.linked) for (const e of enemies) if (e.minion && !e.dead && e.emerge <= 0) { ctx.strokeStyle = `rgba(200,100,255,${0.45 + Math.sin(G.time * 0.2) * 0.2})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.x, b.y - zo - 60); ctx.quadraticCurveTo((b.x + e.x) / 2, Math.min(b.y, e.y) - 120, e.x, e.y - 30); ctx.stroke(); }
      drawHuman({ x: b.x, y: b.y - zo, s: 2.0, facing: b.face, walk: 0, moving: 0, look: { skin: '#d8d0b8', shirt: '#3a1a50', pants: '#3a1a50', boots: '#3a1a50', hair: '#2a1040', hairStyle: 'bald' }, zombie: true, robe: true, pose: wind ? 'raise' : 'staff', flash: b.flash > 0, mouth: 4,
        head: (C, hx, hy, hr) => { ctx.fillStyle = C('#4a2266'); ctx.beginPath(); ctx.arc(hx - 1, hy - 1, hr + 3, Math.PI * 0.7, Math.PI * 2.15); ctx.lineTo(hx - 6, hy + 10); ctx.closePath(); ctx.fill(); ctx.fillStyle = C('#222'); ctx.fillRect(hx + 2, hy - 3, 6, 4); },
        front: (C, h) => { ctx.strokeStyle = C('#4a3020'); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(h.x, h.y + 30); ctx.lineTo(h.x, h.y - 30); ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.fillStyle = C('#e8e0c8'); circle(h.x + (i % 2 ? 3 : -2), h.y - 32 - i * 7, 4); ctx.fillStyle = '#222'; ctx.fillRect(h.x + (i % 2 ? 3 : -2), h.y - 33 - i * 7, 2, 2); } ctx.fillStyle = wind ? '#cc77ff' : 'rgba(180,90,255,0.6)'; circle(h.x, h.y - 54, 3); } });
      ctx.restore();
    } }
};
