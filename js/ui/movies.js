'use strict';
/* ---------- 10 MOVIES ---------- */
const MZ = { skin: '#9a9a9a', shirt: '#4a4a4a', pants: '#2a2a2a', boots: '#111', hair: '#1a1a1a', hairStyle: 'messy' };
const MH = { skin: '#c8c8c8', shirt: '#6a6a6a', pants: '#3a3a3a', boots: '#111', hair: '#222', hairStyle: 'short' };
// v70.4: the movie actors are the game sprites, shown in black and white
function mActor(id, x, y, s, f, lt, walking, raise) {
  if (!sprOK(id)) return; const Q = SPR[id].s, seq = (raise && (Q.atk || Q.attack || Q.aim)) || (walking && Q.walk) || Q.idle || Q.walk;
  const i = raise ? Math.min(1, seq.length - 1) : walking ? Math.floor(lt / 7) % seq.length : 0;
  y += raise ? -Math.abs(Math.sin(lt * 0.14)) * 10 * s : walking ? -Math.abs(Math.sin(lt * 0.22)) * 2 * s : Math.sin(lt * 0.06 + x) * 1.2 * s; // v70.4: a bit of life
  ctx.save(); ctx.filter = 'grayscale(1) brightness(1.15)'; drawSpr(id, x, y, s, f, seq[i], {}); ctx.restore();
}
const mz = (x, y, s, f, lt, o = {}) => mActor(o.look && o.look.hairStyle === 'long' ? 'mourner' : 'shambler', x, y, s, f, lt, o.moving !== 0 && o.pose !== 'idle', o.pose === 'raise');
const mh = (x, y, s, f, lt, o = {}) => mActor(o.pose === 'staff' ? 'aris' : 'ben', x, y, s, f, lt, !!o.moving, o.pose === 'raise');
function mCard(txt, sz = 34) { ctx.fillStyle = '#000'; ctx.font = `bold ${sz}px Special Elite, Georgia, serif`; const w = Math.max(220, ctx.measureText(txt).width + 60); ctx.fillRect(400 - w / 2, 28, w, 74); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 2; ctx.strokeRect(408 - w / 2, 36, w - 16, 58); ctx.fillStyle = '#eee'; ctx.textAlign = 'center'; ctx.fillText(txt, 400, 77); ctx.textAlign = 'left'; }
function mFloor(c1, c2, y = 330) { const g = ctx.createLinearGradient(0, 0, 0, 450); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, 800, 450); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, y, 800, 450 - y); }
function mStars(n = 60) { for (let i = 0; i < n; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + hash(i) * 0.7})`; ctx.fillRect(hash(i * 3) * 800, hash(i * 7) * 300, 2, 2); } }
const MOVIES = [
  { title: 'BRAINS AT BREAKFAST', tag: 'a family comedy', end: 'and they all ate happily ever after.', scenes: [
    lt => { mFloor('#5a5a5a', '#2a2a2a'); ctx.fillStyle = '#777'; ctx.fillRect(500, 240, 200, 90); ctx.fillStyle = '#333'; ctx.fillRect(520, 232, 60, 10); ctx.fillRect(610, 232, 60, 10); for (let i = 0; i < 3; i++) { ctx.fillStyle = `rgba(220,220,220,${0.3 - i * 0.08})`; circle(550 + Math.sin(lt * 0.05 + i) * 8, 210 - i * 26 - (lt % 40), 14); }
      const ph = (lt % 120) / 120, py = 236 - Math.sin(ph * Math.PI) * 170; mz(470, 335, 2.5, 1, lt, { moving: 0, fa: ph < 0.1 ? 0.6 : 1.6 }); ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.ellipse(550, py, 22, 6, ph * 12, 0, 7); ctx.fill();
      if (lt > 200) mCard('PANCAKES!', 30); },
    lt => { mFloor('#4a4a4a', '#222'); ctx.fillStyle = '#6a6a6a'; ctx.fillRect(200, 280, 400, 16); ctx.fillRect(220, 296, 12, 50); ctx.fillRect(568, 296, 12, 50); mz(170, 340, 2.4, 1, lt, { moving: 0 }); mz(630, 340, 2.4, -1, lt, { moving: 0, look: Object.assign({}, MZ, { hairStyle: 'long', hair: '#555' }) });
      ctx.fillStyle = '#ccc'; ctx.fillRect(370, 222, 54, 60); ctx.fillStyle = '#222'; ctx.font = 'bold 13px \"Special Elite\", Georgia'; ctx.fillText('BRAINS-O', 372, 250); ctx.font = '9px \"Special Elite\", Georgia'; ctx.fillText('part of a', 378, 264); ctx.fillText('balanced diet', 372, 274);
      const sp = Math.sin(lt * 0.08) * 0.5 + 0.5; ctx.fillStyle = '#ddd'; ctx.fillRect(250, 268 - sp * 50, 22, 4); if (lt > 150) mCard('PASS THE BRAINS, DEAR'); },
    lt => { mFloor('#4a4a4a', '#222'); mz(400, 340, 2.8, 1, lt, { moving: 0, fa: 1.3, ba: 1.3 }); const ny = 250 + Math.sin(lt * 0.02) * 2; ctx.fillStyle = '#e6e6e6'; ctx.fillRect(330, ny - 70, 150, 100); ctx.fillStyle = '#222'; ctx.font = 'bold 18px \"Special Elite\", Georgia'; ctx.textAlign = 'center'; ctx.fillText('DAILY DEAD', 405, ny - 48); ctx.font = 'bold 13px \"Special Elite\", Georgia'; ctx.fillText('THE DEAD RISE!', 405, ny - 26); ctx.font = '11px \"Special Elite\", Georgia'; ctx.fillText('stocks remain stable', 405, ny - 10); ctx.textAlign = 'left'; for (let i = 0; i < 5; i++) ctx.fillRect(340, ny + 2 + i * 6, 130, 2);
      const dx = lt > 120 ? (lt - 120) * 4 : -200; ctx.fillStyle = '#555'; ctx.beginPath(); ctx.ellipse(dx, 345, 30, 14, 0, 0, 7); ctx.fill(); circle(dx + 30, 330, 12); ctx.fillStyle = '#ccc'; ctx.fillRect(dx + 34, 332, 18, 10); }
  ]},
  { title: "THE DEAD DON'T DANCE", tag: 'a musical', end: 'they did, actually.', scenes: [
    lt => { ctx.fillStyle = '#111'; ctx.fillRect(0, 0, 800, 450); for (let i = 0; i < 7; i++) { const a = lt * 0.02 + i; ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.moveTo(400, 60); ctx.lineTo(400 + Math.cos(a) * 600, 450); ctx.lineTo(400 + Math.cos(a + 0.12) * 600, 450); ctx.fill(); }
      ctx.fillStyle = '#bbb'; circle(400, 60, 30); ctx.fillStyle = '#eee'; for (let i = 0; i < 16; i++) { const a = lt * 0.04 + i * 0.4; ctx.fillRect(400 + Math.cos(a) * 24 - 3, 60 + Math.sin(i) * 20 - 3, 6, 6); }
      for (let i = 0; i < 20; i++) { ctx.fillStyle = `rgba(255,255,255,${hash(i + Math.floor(lt / 6)) * 0.8})`; ctx.fillRect(hash(i * 5) * 800, 100 + hash(i * 9) * 300, 3, 3); } ctx.fillStyle = '#2a2a2a'; ctx.fillRect(0, 340, 800, 110); },
    lt => { ctx.fillStyle = '#1a1a1a'; ctx.fillRect(0, 0, 800, 450); ctx.fillStyle = '#333'; for (let x = 0; x < 800; x += 80) for (let y = 330; y < 450; y += 40) if ((x / 80 + y / 40) % 2) ctx.fillRect(x, y, 80, 40);
      for (let i = 0; i < 4; i++) { const sw = Math.sin(lt * 0.12 + (i % 2) * Math.PI) * 30; mz(160 + i * 160 + sw, 340, 2.2, i % 2 ? -1 : 1, lt, { moving: 0, pose: 'raise', hunch: 0.1 + Math.sin(lt * 0.24) * 0.15 }); }
      if (lt > 120) mCard('♪ DO THE SHAMBLE ♪', 30); },
    lt => { ctx.fillStyle = '#1a1a1a'; ctx.fillRect(0, 0, 800, 450); ctx.fillStyle = '#333'; ctx.fillRect(0, 340, 800, 110); const spin = lt * 0.15; mz(400, 345, 3, Math.cos(spin) > 0 ? 1 : -1, lt, { moving: 0, pose: 'raise' });
      if (lt > 90) { const ft = lt - 90, ax = 440 + ft * 3, ay = 220 - ft * 4 + ft * ft * 0.06; ctx.save(); ctx.translate(ax, ay); ctx.rotate(ft * 0.3); ctx.fillStyle = '#9a9a9a'; ctx.fillRect(-4, -26, 8, 52); circle(0, 28, 7); ctx.restore(); }
      if (lt > 170) mCard('...OOPS.', 36); }
  ]},
  { title: 'ATTACK OF THE MALL WALKERS', tag: 'a shopping horror', end: 'all sales are final.', scenes: [
    lt => { mFloor('#666', '#333'); ctx.fillStyle = '#888'; ctx.fillRect(80, 120, 260, 180); ctx.fillStyle = '#aaa'; ctx.fillRect(90, 130, 240, 160); ctx.fillStyle = '#222'; ctx.font = 'bold 40px \"Special Elite\", Georgia'; ctx.fillText('SALE', 150, 200); ctx.font = 'bold 26px \"Special Elite\", Georgia'; ctx.fillText('50% OFF', 150, 240); ctx.font = '14px \"Special Elite\", Georgia'; ctx.fillText('brains not included', 140, 270);
      for (let i = 0; i < 4; i++) mz(820 - ((lt * 1.1 + i * 90) % 1000), 340 + (i % 2) * 8, 2.2, -1, lt + i * 9); },
    lt => { mFloor('#555', '#2a2a2a'); ctx.strokeStyle = '#999'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(100, 380); ctx.lineTo(600, 100); ctx.stroke(); ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const f = ((i / 12) + lt * 0.002) % 1; ctx.strokeStyle = '#777'; ctx.beginPath(); ctx.moveTo(100 + f * 500, 380 - f * 280); ctx.lineTo(130 + f * 500, 380 - f * 280); ctx.stroke(); }
      for (let i = 0; i < 3; i++) { const f = ((i / 3) + lt * 0.002) % 1; mz(115 + f * 500, 372 - f * 280, 1.6, 1, lt, { moving: 0, pose: 'idle' }); } if (lt > 160) mCard('GOING UP?', 32); },
    lt => { mFloor('#666', '#333'); const cx = -120 + lt * 2.6; ctx.strokeStyle = '#bbb'; ctx.lineWidth = 3; ctx.strokeRect(cx, 270, 110, 50); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 22, 270); ctx.lineTo(cx + i * 22, 320); ctx.stroke(); } ctx.fillStyle = '#ccc'; circle(cx + 15, 330, 7); circle(cx + 95, 330, 7);
      ctx.fillStyle = '#ddd'; circle(cx + 40, 262, 14); ctx.fillStyle = '#999'; ctx.fillRect(cx + 62, 246, 20, 26); mz(cx - 30, 340, 2.3, 1, lt, { pose: 'idle', fa: 1.5, ba: 1.5 }); if (lt > 200) mCard('CLEAN UP ON AISLE 5', 28); }
  ]},
  { title: 'MY NEIGHBOR IS DEAD (AGAIN)', tag: 'a suburban drama', end: 'Bob still has the lawnmower.', scenes: [
    lt => { mFloor('#888', '#555', 320); ctx.fillStyle = '#ddd'; circle(680, 80, 40); ctx.fillStyle = '#ccc'; for (let x = 0; x < 800; x += 26) { ctx.fillRect(x, 240, 18, 90); ctx.beginPath(); ctx.moveTo(x, 240); ctx.lineTo(x + 9, 226); ctx.lineTo(x + 18, 240); ctx.fill(); } ctx.fillRect(0, 262, 800, 6); ctx.fillRect(0, 304, 800, 6);
      const mx = 160 + Math.sin(lt * 0.02) * 120; mh(mx, 400, 2.4, Math.cos(lt * 0.02) > 0 ? 1 : -1, lt, { moving: 1 }); ctx.fillStyle = '#555'; ctx.fillRect(mx + 30, 380, 46, 22); ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx + 30, 382); ctx.lineTo(mx + 10, 352); ctx.stroke();
      const peek = Math.min(1, Math.max(0, (lt - 90) / 40)); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 800, 240); ctx.clip(); mz(560, 300 - peek * 70, 2.4, -1, lt, { moving: 0 }); ctx.restore(); },
    lt => { mFloor('#888', '#555', 320); ctx.fillStyle = '#ccc'; for (let x = 0; x < 800; x += 26) ctx.fillRect(x, 250, 18, 80); mh(250, 380, 2.8, 1, lt, { pose: lt > 40 ? 'raise' : 'idle' }); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 800, 250); ctx.clip(); mz(560, 330, 2.8, -1, lt, { moving: 0, pose: lt > 90 ? 'raise' : 'zombie' }); ctx.restore();
      if (lt > 40 && lt < 160) mCard('HI BOB.', 38); else if (lt >= 160) mCard('HNNNGH.', 38); },
    lt => { mFloor('#888', '#555', 320); ctx.fillStyle = '#ccc'; for (let x = 0; x < 800; x += 26) ctx.fillRect(x, 250, 18, 80); const bx = 300 + lt * 1.6; mz(bx, 380, 2.6, 1, lt); ctx.fillStyle = '#555'; ctx.fillRect(bx + 34, 360, 46, 22); mh(160, 380, 2.6, 1, lt, { pose: 'raise' });
      if (lt > 120) mCard('THAT\'S MY MOWER, BOB!', 28); }
  ]},
  { title: "SURF'S UP, CORPSES!", tag: 'in surf-o-vision', end: 'surf\'s up. so are the dead.', scenes: [
    lt => { const g = ctx.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, '#bbb'); g.addColorStop(1, '#eee'); ctx.fillStyle = g; ctx.fillRect(0, 0, 800, 260); ctx.fillStyle = '#fff'; circle(640, 80, 44); ctx.fillStyle = '#777'; ctx.beginPath(); ctx.moveTo(0, 260); for (let x = 0; x <= 800; x += 20) ctx.lineTo(x, 250 + Math.sin(x * 0.03 + lt * 0.06) * 12); ctx.lineTo(800, 450); ctx.lineTo(0, 450); ctx.fill();
      const sx = (lt * 2.2) % 900 - 80, sy = 262 + Math.sin(sx * 0.03 + lt * 0.06) * 12; ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.cos(sx * 0.03 + lt * 0.06) * 0.3); ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.ellipse(0, 0, 50, 8, 0, 0, 7); ctx.fill(); ctx.restore(); mz(sx, sy - 4, 2, 1, lt, { moving: 0, pose: 'raise' }); if (lt > 170) mCard('COWABUNGAAARGH!', 30); },
    lt => { ctx.fillStyle = '#ddd'; ctx.fillRect(0, 0, 800, 450); ctx.fillStyle = '#aaa'; ctx.fillRect(0, 300, 800, 150); const ph = (lt % 100) / 100, bx = (Math.floor(lt / 100) % 2 ? 1 - ph : ph) * 360 + 220, by = 300 - Math.sin(ph * Math.PI) * 190;
      mz(200, 340, 2.4, 1, lt, { moving: 0, pose: ph < 0.15 && Math.floor(lt / 100) % 2 ? 'raise' : 'zombie' }); mz(600, 340, 2.4, -1, lt, { moving: 0, pose: ph < 0.15 && !(Math.floor(lt / 100) % 2) ? 'raise' : 'zombie' });
      ctx.fillStyle = '#fff'; circle(bx, by, 18); ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(bx, by, 18, lt * 0.2, lt * 0.2 + 1); ctx.lineTo(bx, by); ctx.fill(); ctx.beginPath(); ctx.arc(bx, by, 18, lt * 0.2 + 2.1, lt * 0.2 + 3.1); ctx.lineTo(bx, by); ctx.fill(); },
    lt => { ctx.fillStyle = '#ddd'; ctx.fillRect(0, 0, 800, 450); ctx.fillStyle = '#aaa'; ctx.fillRect(0, 280, 800, 170); ctx.fillStyle = '#999'; ctx.beginPath(); ctx.ellipse(400, 330, 120, 30, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#9a9a9a'; circle(400, 300, 26); ctx.fillStyle = '#222'; circle(392, 296, 4); circle(410, 296, 4); ctx.fillRect(394, 310, 14, 3 + Math.abs(Math.sin(lt * 0.1)) * 6);
      ctx.fillStyle = '#666'; ctx.beginPath(); ctx.moveTo(560, 330); ctx.lineTo(560, 120); ctx.stroke(); ctx.fillStyle = '#777'; ctx.beginPath(); ctx.arc(560, 130, 90, Math.PI, 0); ctx.fill(); if (lt > 100) mCard('A LITTLE HELP HERE?', 28); }
  ]},
  { title: 'NIGHT SHIFT AT THE MORGUE', tag: 'not for the faint of heart', end: 'he did not get his deposit back.', scenes: [
    lt => { ctx.fillStyle = '#2a2a2a'; ctx.fillRect(0, 0, 800, 450); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = '#555'; ctx.fillRect(120 + i * 150, 60 + j * 90, 130, 76); ctx.fillStyle = '#777'; ctx.fillRect(170 + i * 150, 92 + j * 90, 30, 8); }
      const fx = 100 + lt * 1.5; mh(fx, 420, 2.4, 1, lt, { moving: 1 }); const g = ctx.createRadialGradient(fx + 160, 200, 0, fx + 160, 200, 140); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 800, 450); if (lt > 200) mCard('*whistles nervously*', 26); },
    lt => { ctx.fillStyle = '#2a2a2a'; ctx.fillRect(0, 0, 800, 450); ctx.fillStyle = '#555'; ctx.fillRect(250, 120, 300, 110); const out = Math.min(1, lt / 120); ctx.fillStyle = '#777'; ctx.fillRect(250, 230, 300, 20 + out * 0); ctx.fillStyle = '#888'; ctx.fillRect(250 - out * 0, 230, 300, 18);
      ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.moveTo(260, 230); const rise = lt > 140 ? Math.min(1, (lt - 140) / 60) : 0; ctx.quadraticCurveTo(400, 200 - rise * 140, 540, 230); ctx.fill(); if (rise > 0.5) { ctx.fillStyle = '#111'; circle(380, 160 - rise * 40, 6); circle(420, 160 - rise * 40, 6); } if (lt > 220) mCard('BOO.', 40); },
    lt => { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, 800, 450); ctx.fillStyle = '#444'; ctx.fillRect(0, 360, 800, 90); mh(200 + lt * 4, 420, 2.4, 1, lt, { moving: 1, walk: lt * 0.3, pose: 'raise' }); ctx.fillStyle = '#ddd'; ctx.beginPath(); const gx = 60 + lt * 3; ctx.moveTo(gx - 40, 420); ctx.quadraticCurveTo(gx, 250, gx + 40, 420); ctx.fill(); ctx.fillStyle = '#111'; circle(gx - 10, 320, 5); circle(gx + 10, 320, 5);
      if (lt > 90) mCard('I QUIT!!!', 38); }
  ]},
  { title: 'INVADERS FROM THE CUL-DE-SAC', tag: 'from beyond the stars', end: 'the dead were last seen near Jupiter.', scenes: [
    lt => { ctx.fillStyle = '#0a0a0a'; ctx.fillRect(0, 0, 800, 450); mStars(); ctx.fillStyle = '#333'; ctx.fillRect(0, 360, 800, 90); const ux = 400 + Math.sin(lt * 0.03) * 160, uy = 110 + Math.sin(lt * 0.07) * 10; ctx.fillStyle = '#bbb'; ctx.beginPath(); ctx.ellipse(ux, uy, 80, 18, Math.sin(lt * 0.05) * 0.1, 0, 7); ctx.fill(); ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.arc(ux, uy - 6, 32, Math.PI, 0); ctx.fill(); for (let i = 0; i < 5; i++) { ctx.fillStyle = (lt / 8 + i) % 5 < 1 ? '#fff' : '#666'; circle(ux - 56 + i * 28, uy + 4, 4); }
      ctx.strokeStyle = '#888'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ux, 0); ctx.lineTo(ux, uy - 30); ctx.stroke(); },
    lt => { ctx.fillStyle = '#0a0a0a'; ctx.fillRect(0, 0, 800, 450); mStars(); ctx.fillStyle = '#333'; ctx.fillRect(0, 360, 800, 90); ctx.fillStyle = '#bbb'; ctx.beginPath(); ctx.ellipse(400, 80, 90, 20, 0, 0, 7); ctx.fill();
      const g = ctx.createLinearGradient(0, 100, 0, 380); g.addColorStop(0, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0.1)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(360, 96); ctx.lineTo(440, 96); ctx.lineTo(520, 370); ctx.lineTo(280, 370); ctx.fill();
      const up = Math.max(0, lt - 60) * 0.9; mz(400, 365 - up, 2.3, Math.sin(lt * 0.1) > 0 ? 1 : -1, lt, { moving: 0, pose: 'raise' }); if (lt > 200) mCard('WRONG HUMAN.', 32); },
    lt => { ctx.fillStyle = '#0a0a0a'; ctx.fillRect(0, 0, 800, 450); mStars(); ctx.fillStyle = '#777'; ctx.beginPath(); ctx.arc(400, 760, 520, 0, 7); ctx.fill(); ctx.fillStyle = '#5a5a5a'; circle(250, 290, 26); circle(560, 300, 18); ctx.fillStyle = '#ccc'; circle(130, 90, 34);
      const hop = Math.abs(Math.sin(lt * 0.04)) * 60; mz(400, 300 - hop, 2.4, 1, lt, { moving: 0, pose: 'raise' }); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(402, 300 - hop - 72, 30, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.1)'; circle(402, 300 - hop - 72, 30); if (lt > 150) mCard('ONE SMALL SHAMBLE...', 28); }
  ]},
  { title: 'THE CORN IS WATCHING', tag: 'a rural nightmare', end: 'the scarecrow quit too.', scenes: [
    lt => { mFloor('#444', '#222', 360); ctx.fillStyle = '#ccc'; circle(150, 80, 36); for (let r = 0; r < 3; r++) for (let x = -20; x < 820; x += 22) { const sw = Math.sin(lt * 0.04 + x * 0.05 + r) * 6; ctx.strokeStyle = ['#666', '#555', '#444'][r]; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + r * 7, 360 + r * 30); ctx.quadraticCurveTo(x + r * 7 + sw * 0.5, 280 + r * 30, x + r * 7 + sw, 220 + r * 30); ctx.stroke(); ctx.fillStyle = '#888'; ctx.beginPath(); ctx.ellipse(x + r * 7 + sw, 222 + r * 30, 4, 12, 0, 0, 7); ctx.fill(); }
      for (let i = 0; i < 6; i++) if (Math.sin(lt * 0.05 + i * 2) > 0.6) { ctx.fillStyle = '#fff'; circle(100 + i * 120, 290 + (i % 2) * 30, 3); circle(110 + i * 120, 290 + (i % 2) * 30, 3); } },
    lt => { mFloor('#555', '#2a2a2a', 360); ctx.strokeStyle = '#444'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(400, 380); ctx.lineTo(400, 130); ctx.moveTo(310, 190); ctx.lineTo(490, 190); ctx.stroke(); const turn = lt > 120; mz(400, 300, 2.4, turn ? -1 : 1, lt, { moving: 0, pose: 'raise', look: Object.assign({}, MZ, { shirt: '#666', hairStyle: 'bald' }) });
      ctx.fillStyle = '#333'; ctx.beginPath(); ctx.moveTo(360, 230); ctx.lineTo(440, 230); ctx.lineTo(420, 205); ctx.lineTo(380, 205); ctx.fill(); ctx.fillRect(388, 186, 24, 20); for (let i = 0; i < 3; i++) { const cx = 200 + i * 200 + Math.sin(lt * 0.1 + i) * 20, cy = 90 + Math.sin(lt * 0.15 + i) * 14; ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 14, cy - Math.abs(Math.sin(lt * 0.3 + i)) * 8); ctx.lineTo(cx, cy); ctx.lineTo(cx + 14, cy - Math.abs(Math.sin(lt * 0.3 + i)) * 8); ctx.stroke(); }
      if (turn) mCard('CAW?', 36); },
    lt => { mFloor('#555', '#2a2a2a', 340); const tx = 900 - lt * 2.4; ctx.fillStyle = '#777'; ctx.fillRect(tx, 250, 140, 70); ctx.fillRect(tx + 80, 200, 60, 50); ctx.fillStyle = '#aaa'; ctx.fillRect(tx + 88, 208, 44, 30); ctx.fillStyle = '#333'; circle(tx + 30, 330, 34); circle(tx + 120, 340, 22); ctx.fillStyle = '#555'; ctx.fillRect(tx + 20, 210, 10, 40);
      mz(tx + 110, 252, 1.6, -1, lt, { moving: 0, pose: 'raise' }); for (let i = 0; i < 3; i++) { ctx.fillStyle = `rgba(200,200,200,${0.4 - i * 0.1})`; circle(tx + 25 + i * 14, 190 - i * 24 - (lt % 30), 12 + i * 4); } if (lt > 130) mCard('HE CAN DRIVE?!', 32); }
  ]},
  { title: 'ZOMBIES ON ICE', tag: 'a winter spectacular', end: 'judges gave it a 6.0. then ate the judges.', scenes: [
    lt => { ctx.fillStyle = '#bbb'; ctx.fillRect(0, 0, 800, 260); ctx.fillStyle = '#e8e8e8'; ctx.fillRect(0, 260, 800, 190); ctx.strokeStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.ellipse(400, 360, 60 + i * 50, 18 + i * 12, 0, 0, 7); ctx.stroke(); }
      for (let i = 0; i < 3; i++) { const a = lt * 0.02 + i * 2.1; mz(400 + Math.cos(a) * 260, 350 + Math.sin(a) * 50, 2, -Math.sin(a) > 0 ? 1 : -1, lt, { moving: 0, pose: 'raise', hunch: 0.05 }); }
      for (let i = 0; i < 70; i++) { ctx.fillStyle = '#fff'; ctx.fillRect((hash(i) * 800 + Math.sin(lt * 0.02 + i) * 20) % 800, (hash(i * 3) * 450 + lt * (1 + hash(i * 5))) % 450, 3, 3); } },
    lt => { ctx.fillStyle = '#bbb'; ctx.fillRect(0, 0, 800, 260); ctx.fillStyle = '#e8e8e8'; ctx.fillRect(0, 260, 800, 190); const spin = lt > 60 && lt < 150, jy = spin ? -Math.sin((lt - 60) / 90 * Math.PI) * 120 : 0; ctx.save(); ctx.translate(400, 360 + jy); if (spin) ctx.scale(Math.cos((lt - 60) * 0.35), 1); ctx.translate(-400, -360); mz(400, 360, 2.6, 1, lt, { moving: 0, pose: 'raise' }); ctx.restore();
      if (lt >= 150) { ctx.fillStyle = '#333'; ctx.lineWidth = 3; ctx.strokeStyle = '#333'; ctx.beginPath(); ctx.moveTo(330, 380); ctx.lineTo(380, 372); ctx.lineTo(410, 390); ctx.lineTo(470, 378); ctx.stroke(); mCard('TRIPLE AXEL!', 34); } },
    lt => { ctx.fillStyle = '#bbb'; ctx.fillRect(0, 0, 800, 450); for (let i = 0; i < 3; i++) { mz(230 + i * 170, 330, 2, 1, lt, { moving: 0, look: Object.assign({}, MZ, { shirt: '#222' }) }); const up = Math.min(1, Math.max(0, (lt - 40 - i * 30) / 30)); ctx.fillStyle = '#fff'; ctx.fillRect(230 + i * 170 - 30, 200 - up * 40, 64, 46); ctx.fillStyle = '#111'; ctx.font = 'bold 30px \"Special Elite\", Georgia'; ctx.textAlign = 'center'; ctx.fillText(['6.0', '6.0', 'BRAINS'][i], 232 + i * 170, 234 - up * 40); }
      ctx.textAlign = 'left'; ctx.fillStyle = '#ccc'; ctx.fillRect(0, 330, 800, 120); }
  ]},
  { title: 'TILL DEATH DO US PART', tag: 'a love story', end: 'just undead ♥', scenes: [
    lt => { mFloor('#666', '#333'); ctx.strokeStyle = '#bbb'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(400, 330, 180, Math.PI, 0); ctx.stroke(); for (let i = 0; i < 14; i++) { const a = Math.PI + i / 13 * Math.PI; ctx.fillStyle = i % 2 ? '#eee' : '#999'; circle(400 + Math.cos(a) * 180, 330 + Math.sin(a) * 180, 9); }
      mh(400, 330, 2.3, 1, lt, { look: Object.assign({}, MH, { shirt: '#111' }), pose: 'staff' }); mz(310, 345, 2.4, 1, lt, { moving: 0, look: Object.assign({}, MZ, { shirt: '#111', pants: '#111' }) }); mz(490, 345, 2.4, -1, lt, { moving: 0, look: Object.assign({}, MZ, { shirt: '#eee', pants: '#eee', hairStyle: 'long', hair: '#444' }) });
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.moveTo(485, 262); ctx.lineTo(530, 330); ctx.lineTo(470, 330); ctx.fill(); if (lt > 100) mCard('YOU MAY NOW KISS THE BRIDE', 26); },
    lt => { mFloor('#666', '#333'); const close = Math.min(1, lt / 120); mz(320 + close * 52, 345, 2.8, 1, lt, { moving: 0, look: Object.assign({}, MZ, { shirt: '#111', pants: '#111' }), hunch: close * 0.4 }); mz(480 - close * 52, 345, 2.8, -1, lt, { moving: 0, look: Object.assign({}, MZ, { shirt: '#eee', pants: '#eee', hairStyle: 'long', hair: '#444' }), hunch: close * 0.4 });
      if (lt > 120) { for (let i = 0; i < 6; i++) { const ph = ((lt - 120) * 0.012 + i / 6) % 1; ctx.globalAlpha = 1 - ph; ctx.fillStyle = '#fff'; ctx.font = (20 + i * 4) + 'px sans-serif'; ctx.fillText('♥', 380 + Math.sin(i * 2 + lt * 0.05) * 50, 200 - ph * 160); } ctx.globalAlpha = 1; }
      for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#aaa'; ctx.fillRect((hash(i) * 800) % 800, (hash(i * 3) * 450 + lt * 2) % 450, 5, 3); } },
    lt => { mFloor('#888', '#444', 340); const cx = -220 + lt * 3.2; ctx.fillStyle = '#777'; ctx.beginPath(); ctx.roundRect(cx, 270, 200, 60, 14); ctx.fill(); ctx.fillStyle = '#999'; ctx.beginPath(); ctx.roundRect(cx + 40, 230, 110, 46, 12); ctx.fill(); ctx.fillStyle = '#ccc'; ctx.fillRect(cx + 52, 238, 38, 30); ctx.fillRect(cx + 100, 238, 38, 30); ctx.fillStyle = '#222'; circle(cx + 40, 334, 22); circle(cx + 160, 334, 22);
      ctx.fillStyle = '#ddd'; ctx.font = 'bold 16px \"Special Elite\", Georgia'; ctx.fillText('JUST UNDEAD', cx + 46, 308); ctx.strokeStyle = '#aaa'; ctx.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const ky = 300 + i * 8, kx = cx - 40 - i * 14 + Math.sin(lt * 0.4 + i) * 4; ctx.beginPath(); ctx.moveTo(cx, 300); ctx.lineTo(kx, ky + 20); ctx.stroke(); ctx.fillStyle = '#999'; ctx.fillRect(kx - 6, ky + 16, 12, 14); }
      ctx.fillStyle = '#111'; circle(cx + 70, 250, 8); circle(cx + 118, 250, 8); }
  ]}
];
const MOVIE_TINTS = [null, 'rgba(120,80,30,0.22)', null, 'rgba(60,90,140,0.18)', 'rgba(140,110,50,0.2)', 'rgba(40,90,60,0.2)', 'rgba(60,70,130,0.22)', 'rgba(110,80,40,0.22)', 'rgba(120,150,190,0.18)', 'rgba(140,60,80,0.18)'];

/* ---------- MOVIE NIGHT ---------- */
const movieC = $('movieCanvas'), mctx = movieC.getContext('2d'); let Movie = null;
function startMovie() {
  const mi = typeof arguments[0] === 'number' ? arguments[0] : randi(0, MOVIES.length - 1); Movie = { t: 0, idx: mi, m: MOVIES[mi], title: MOVIES[mi].title, paid: false }; Music.stop(); $('movieScreen').classList.remove('hidden'); $('movieMsg').textContent = ''; sizeMovie();
}
function sizeMovie() { movieC.width = Math.round(SW * DPR); movieC.height = Math.round(SH * DPR); movieC.style.width = SW + 'px'; movieC.style.height = SH + 'px'; }
function endMovie() {
  if (!Movie) return; if (Movie.clip && Movie.rec) { const R = Movie.rec; Movie = null; try { R.rec.stop(); } catch (e) { clipCloseNow(); } return; } if (Movie.clip) { Movie = null; $('movieScreen').classList.add('hidden'); Music.play('base'); if (roomOpen) openRoom(roomOpen); return; } const today = new Date().toDateString();
  if (Movie.t > 60 * 15 && Save.movieDay !== today) { Save.movieDay = today; Save.blood += 25; saveGame(); refreshBaseTop(); }
  if (Movie.t > 60 * 20) { Save.watched = Save.watched || {}; Save.watched[Movie.idx] = true; if (Object.keys(Save.watched).length === MOVIES.length && !Save.movieBuff) { Save.movieBuff = true; Save.blood += 100; setTimeout(() => banner('🎬 MOVIE BUFF', 'You watched all 10 · +100 🩸'), 300); } saveGame(); refreshBaseTop(); }
  Movie = null; $('movieScreen').classList.add('hidden'); Music.play('base'); if (roomOpen) openRoom(roomOpen);
}
function renderMovie() {
  if (!Movie) return; if (Movie.clip) { Movie.t++; renderClip(); return; } Movie.t++; const t = Movie.t, TT = 132, SD = 324, D = TT + SD * 3 + 170; // v70.4: title card 2.2 s (was 5.4)
  if (t % 18 === 0) sfx('proj', () => A.noise(0.03, 0.05, 'highpass', 3000));
  if (t % 120 === 1) sfx('organ', () => [0, 3, 7].forEach((k, i) => A.tone(110 * Math.pow(2, k / 12) * (t % 240 < 120 ? 1 : 0.94), 'triangle', 1.8, 0.03, null, i * 0.02)));
  withCtx(mctx, () => {
    const k = Math.min(SW / 800, SH / 450), ox = (SW - 800 * k) / 2, oy = (SH - 450 * k) / 2;
    mctx.setTransform(DPR, 0, 0, DPR, 0, 0); mctx.fillStyle = '#000'; mctx.fillRect(0, 0, SW, SH);
    mctx.setTransform(DPR * k, 0, 0, DPR * k, DPR * (ox + rand(-1, 1)), DPR * (oy + rand(-1, 1)));
    mctx.save(); mctx.beginPath(); mctx.rect(0, 0, 800, 450); mctx.clip();
    const sc = t < TT ? 0 : Math.min(4, 1 + Math.floor((t - TT) / SD)), lt = sc ? t - TT - (sc - 1) * SD : t;
    const gray = { skin: '#9a9a9a', shirt: '#4a4a4a', pants: '#2a2a2a', boots: '#111', hair: '#1a1a1a', hairStyle: 'messy' }, hero = { skin: '#c8c8c8', shirt: '#6a6a6a', pants: '#3a3a3a', boots: '#111', hair: '#222', hairStyle: 'short' };
    mctx.fillStyle = '#2a2a2a'; mctx.fillRect(0, 0, 800, 450);
    if (sc === 0) { mctx.fillStyle = '#0a0a0a'; mctx.fillRect(0, 0, 800, 450); mctx.strokeStyle = '#bbb'; mctx.lineWidth = 3; mctx.strokeRect(60, 60, 680, 330); mctx.strokeRect(72, 72, 656, 306); mctx.fillStyle = '#e8e8e8'; mctx.textAlign = 'center'; mctx.font = '16px Special Elite, Georgia, serif'; mctx.fillText('BELOW THE DEAD PICTURES presents', 400, 130); mctx.font = 'bold 44px Special Elite, Georgia, serif'; const words = Movie.title.split(' '); const half = Math.ceil(words.length / 2); mctx.fillText(words.slice(0, half).join(' '), 400, 210); mctx.fillText(words.slice(half).join(' '), 400, 262); mctx.font = 'italic 16px Special Elite, Georgia, serif'; mctx.fillText(Movie.m.tag, 400, 330); }
    else if (sc < 4) { ctx.save(); const z = 1 + 0.07 * Math.min(1, lt / SD); ctx.translate(400, 300); ctx.scale(z, z); ctx.translate(-400, -300); Movie.m.scenes[sc - 1](lt); ctx.restore(); }
    else { mctx.fillStyle = '#0a0a0a'; mctx.fillRect(0, 0, 800, 450); mctx.textAlign = 'center'; endCard(mctx, lt, Movie.m.end); }
    mctx.textAlign = 'left';
    const left = sc === 0 ? TT - t : sc < 4 ? SD - lt : D - t, fade = Math.max(0, 1 - Math.min(lt, left) / 14); // v70.4: fade between scenes
    if (fade > 0) { mctx.fillStyle = `rgba(0,0,0,${fade})`; mctx.fillRect(0, 0, 800, 450); }
    if (MOVIE_TINTS[Movie.idx]) { mctx.fillStyle = MOVIE_TINTS[Movie.idx]; mctx.fillRect(0, 0, 800, 450); }
    for (let i = 0; i < 260; i++) { mctx.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.12})`; mctx.fillRect(Math.random() * 800, Math.random() * 450, 2, 2); }
    if (Math.random() < 0.4) { mctx.fillStyle = 'rgba(255,255,255,0.12)'; mctx.fillRect(Math.random() * 800, 0, 1.5, 450); }
    mctx.fillStyle = `rgba(0,0,0,${0.05 + Math.random() * 0.12})`; mctx.fillRect(0, 0, 800, 450);
    const vg = mctx.createRadialGradient(400, 225, 150, 400, 225, 480); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.75)'); mctx.fillStyle = vg; mctx.fillRect(0, 0, 800, 450);
    mctx.restore();
  });
  if (t === 60 * 15 && Save.movieDay !== new Date().toDateString()) $('movieMsg').textContent = '+25 🩸 chill bonus';
  if (t > D) endMovie();
}
