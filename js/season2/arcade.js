'use strict';
/* ---------- RETRO ARCADE (3 original mini-games, pixel style) ---------- */
const ARC = { W: 160, H: 120 };
function arcToday() { s2Save(); const d = new Date().toDateString(); if (Save.arc.day !== d) { Save.arc.day = d; Save.arc.paid = {}; } }
function openArcade(id) {
  SFX.click(); arcToday();
  let ov = $('arcade'); if (!ov) { ov = document.createElement('div'); ov.id = 'arcade'; ov.innerHTML = '<div id="arcFrame"><canvas id="arcCv" width="160" height="120"></canvas><div id="arcBar"><span id="arcInfo"></span><button class="btn sec" id="arcX">✕ EXIT</button></div></div>'; document.body.appendChild(ov);
    const st = document.createElement('style'); st.textContent = '#arcade{position:fixed;inset:0;z-index:80;background:#000;display:flex;align-items:center;justify-content:center}#arcade.hidden{display:none}#arcFrame{display:flex;flex-direction:column;align-items:center;gap:6px}#arcCv{image-rendering:pixelated;image-rendering:crisp-edges;height:min(78vh,calc(92vw*0.75));aspect-ratio:4/3;border:6px solid #2a2430;border-radius:10px;box-shadow:0 0 40px rgba(120,60,255,.35);touch-action:none}#arcBar{display:flex;gap:12px;align-items:center;color:#ffcc33;font:700 13px Barlow,sans-serif}';
    document.head.appendChild(st); $('arcX').onclick = () => closeArcade(); }
  ov.classList.remove('hidden'); const cv = $('arcCv'), c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
  const g = ARC.g = { id, c, t: 0, over: false, score: 0, keys: {}, tap: null, start: performance.now(), ...ARC_GAMES[id].init() };
  $('arcInfo').textContent = GARAGE.cab.find(q => q[0] === id)[1] + ' · BEST ' + ((Save.arc.hs || {})[id] || 0);
  const kd = e => { g.keys[e.key] = true; if ([' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault(); if (e.key === 'Escape') closeArcade(); }, ku = e => { g.keys[e.key] = false; };
  const pd = e => { e.preventDefault(); const r = cv.getBoundingClientRect(), pt = e.touches ? e.touches[0] : e; g.tap = { x: (pt.clientX - r.left) / r.width * ARC.W, y: (pt.clientY - r.top) / r.height * ARC.H, down: true }; if (g.over && performance.now() - g.overAt > 700) openArcade(id); }, pu = e => { if (g.tap) g.tap.down = false; };
  ARC.off && ARC.off(); addEventListener('keydown', kd); addEventListener('keyup', ku); cv.addEventListener('touchstart', pd, { passive: false }); cv.addEventListener('mousedown', pd); addEventListener('touchend', pu); addEventListener('mouseup', pu);
  ARC.off = () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); cv.removeEventListener('touchstart', pd); cv.removeEventListener('mousedown', pd); removeEventListener('touchend', pu); removeEventListener('mouseup', pu); };
  cancelAnimationFrame(ARC.raf); let lastT = performance.now(), acc = 0;
  const loop = now => { if (ARC.g !== g) return; acc += Math.min(100, now - lastT); lastT = now; while (acc >= 1000 / 60) { acc -= 1000 / 60; if (!g.over) { g.t++; ARC_GAMES[id].step(g); if (g.over) arcOver(g); } } ARC_GAMES[id].draw(g, c); if (g.over) arcDrawOver(g, c); ARC.raf = requestAnimationFrame(loop); };
  ARC.raf = requestAnimationFrame(loop);
}
function closeArcade() { cancelAnimationFrame(ARC.raf); ARC.g = null; ARC.off && ARC.off(); ARC.off = null; const ov = $('arcade'); if (ov) ov.classList.add('hidden'); refreshBaseTop(); }
function arcOver(g) {
  g.overAt = performance.now(); arcToday(); const best = (Save.arc.hs[g.id] || 0); g.newBest = g.score > best; if (g.newBest) Save.arc.hs[g.id] = g.score;
  let fuel = 0, blood = 0; if (!Save.arc.paid[g.id]) { fuel = clamp(Math.round(g.score / ARC_GAMES[g.id].perFuel), 3, 25); blood = clamp(Math.round(g.score / ARC_GAMES[g.id].perFuel * 4), 10, 80); Save.arc.paid[g.id] = 1; Save.blood += blood; addFuel(fuel, 'quiet'); }
  g.reward = fuel ? `+${fuel} ⛽  +${blood} 🩸` : 'Daily reward already collected'; saveGame(); A.tone(220, 'square', 0.2, 0.06, 110);
  $('arcInfo').textContent = GARAGE.cab.find(q => q[0] === g.id)[1] + ' · BEST ' + Save.arc.hs[g.id];
}
const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
function arcText(c, t, x, y, col = '#fff', s = 1) { c.fillStyle = col; c.font = `bold ${8 * s}px monospace`; c.textAlign = 'center'; c.fillText(t, x, y); c.textAlign = 'left'; }
function arcDrawOver(g, c) { px(c, 14, 30, 132, 62, 'rgba(0,0,0,0.85)'); arcText(c, 'GAME OVER', 80, 46, '#ff3a6a', 1.3); arcText(c, 'SCORE ' + g.score, 80, 60, '#fff'); arcText(c, g.newBest ? 'NEW HIGH SCORE!' : 'BEST ' + Save.arc.hs[g.id], 80, 70, '#ffcc33'); arcText(c, g.reward, 80, 80, '#33ff99'); arcText(c, 'TAP TO PLAY AGAIN', 80, 89, (g.t >> 4) % 2 ? '#aaa' : '#666', 0.8); }
const arcDir = g => { let d = 0; if (g.keys.ArrowLeft || g.keys.a) d -= 1; if (g.keys.ArrowRight || g.keys.d) d += 1; if (g.tap && g.tap.down) d += g.tap.x < ARC.W / 2 ? -1 : 1; return d; };
const ARC_MAX = 5 * 60 * 60; // a coin-op game lasts up to 5 minutes
const ARC_GAMES = {
  drive: { perFuel: 60,
    init: () => ({ lane: 1, x: 80, speed: 1.4, objs: [], dist: 0, cool: 0, lastTap: 0, lives: 3, inv: 0 }),
    step(g) { g.dist += g.speed; g.speed = Math.min(4.2, 1.4 + g.t / 4200); if (g.inv > 0) g.inv--; if (g.t >= ARC_MAX) { g.score += 100; g.over = true; return; } const lanes = [52, 80, 108];
      const d = arcDir(g); if (d && g.cool <= 0) { g.lane = clamp(g.lane + d, 0, 2); g.cool = 12; if (g.tap) g.tap.down = false; } g.cool--; g.x += (lanes[g.lane] - g.x) * 0.3;
      if (g.t % Math.max(16, 44 - Math.floor(g.t / 900)) === 0) { const L = randi(0, 2), r = Math.random(); g.objs.push({ x: lanes[L], y: -12, k: r < 0.5 ? 'wreck' : r < 0.85 ? 'zombie' : 'fuel' }); }
      for (const o of g.objs) { o.y += g.speed * (o.k === 'zombie' ? 0.8 : 1); if (!o.hit && Math.abs(o.x - g.x) < 10 && Math.abs(o.y - 100) < 10) { o.hit = true; if (o.k === 'wreck') { if (g.inv > 0) { o.hit = false; continue; } g.lives--; g.inv = 90; A.noise(0.3, 0.12, 'lowpass', 300); if (g.lives <= 0) g.over = true; } else if (o.k === 'zombie') { g.score += 10; A.tone(160, 'square', 0.06, 0.05, 60); } else { g.score += 25; A.tone(880, 'square', 0.08, 0.05, 1320); } } }
      g.objs = g.objs.filter(o => o.y < 140 && !(o.hit && o.k !== 'wreck')); if (g.t % 10 === 0) g.score += 1; },
    draw(g, c) { px(c, 0, 0, 160, 120, '#120818'); px(c, 34, 0, 92, 120, '#26222c'); for (let i = 0; i < 9; i++) { const y = ((i * 16 + g.dist * 2) % 144) - 16; px(c, 64, y, 2, 8, '#ccc'); px(c, 94, y, 2, 8, '#ccc'); } px(c, 32, 0, 2, 120, '#ff3a8a'); px(c, 126, 0, 2, 120, '#ff3a8a');
      for (let i = 0; i < 6; i++) { const y = ((i * 24 + g.dist) % 140) - 20; px(c, 10, y, 6, 14, '#1a3a2a'); px(c, 144, y + 10, 6, 14, '#1a3a2a'); }
      for (const o of g.objs) { if (o.k === 'wreck') { px(c, o.x - 6, o.y - 8, 12, 16, '#5a5a66'); px(c, o.x - 5, o.y - 5, 10, 4, '#2a2a30'); px(c, o.x - 4, o.y + 6, 3, 2, '#ff4040'); } else if (o.k === 'zombie') { px(c, o.x - 3, o.y - 6, 6, 6, '#8aa060'); px(c, o.x - 3, o.y, 6, 6, '#5a4632'); px(c, o.x - 2, o.y - 4, 1, 1, '#f00'); px(c, o.x + 1, o.y - 4, 1, 1, '#f00'); } else { px(c, o.x - 4, o.y - 5, 8, 10, '#ff3030'); px(c, o.x - 2, o.y - 7, 4, 2, '#222'); } }
      const col = (S2.paints[Save.car.paint] || S2.paints[0])[0]; if (!(g.inv > 0 && g.inv % 8 < 4)) px(c, g.x - 6, 92, 12, 18, col); px(c, g.x - 5, 96, 10, 4, '#9ad0e8'); px(c, g.x - 7, 94, 2, 4, '#111'); px(c, g.x + 5, 94, 2, 4, '#111'); px(c, g.x - 7, 104, 2, 4, '#111'); px(c, g.x + 5, 104, 2, 4, '#111'); px(c, g.x - 5, 91, 3, 1, '#ffe890'); px(c, g.x + 2, 91, 3, 1, '#ffe890');
      arcText(c, 'SCORE ' + g.score, 70, 9, '#ffcc33'); arcText(c, '♥'.repeat(Math.max(0, g.lives)), 146, 9, '#ff3a6a'); if (g.t < 150) arcText(c, '◀ TAP / ARROWS ▶', 80, 60, '#fff', 0.8); } },
  rev: { perFuel: 45,
    init: () => ({ gear: 1, rpm: 0, combo: 0, time: 120 * 60, msg: '', msgT: 0, rate: 0.9 }),
    step(g) { g.time--; if (g.time <= 0) { g.over = true; return; } g.rate = 0.9 + g.t / 12000; g.rpm += g.rate * (1 + g.gear * 0.12); const pressed = (g.keys[' '] || g.keys.ArrowUp || (g.tap && g.tap.down)); if (pressed && !g.held) { g.held = true; if (g.tap) g.tap.down = false; const r = g.rpm; let pts = 0; if (r >= 70 && r <= 85) { pts = r >= 75 && r <= 80 ? 30 : 15; g.combo++; g.msg = pts === 30 ? 'PERFECT!' : 'GOOD'; A.tone(660 + g.gear * 60, 'square', 0.07, 0.05); } else { g.combo = 0; g.msg = r < 70 ? 'TOO EARLY' : 'TOO LATE'; A.tone(140, 'square', 0.12, 0.05); } g.score += pts * (1 + Math.min(5, g.combo) * 0.5) | 0; g.gear = g.gear >= 6 ? 1 : g.gear + 1; g.rpm = 25; g.msgT = 40; } if (!pressed) g.held = false; if (g.rpm > 100) { g.combo = 0; g.msg = 'BLOWN!'; g.msgT = 40; g.rpm = 20; g.gear = 1; A.noise(0.2, 0.1, 'lowpass', 400); } g.msgT--; },
    draw(g, c) { px(c, 0, 0, 160, 120, '#06120c'); const cx = 80, cy = 74, R = 46; c.strokeStyle = '#1a3a2a'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, R, Math.PI, 0); c.stroke(); const a = v => Math.PI + v / 100 * Math.PI; c.strokeStyle = '#33ff99'; c.beginPath(); c.arc(cx, cy, R, a(70), a(85)); c.stroke(); c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(cx, cy, R, a(75), a(80)); c.stroke(); c.strokeStyle = '#ff3a3a'; c.beginPath(); c.arc(cx, cy, R, a(92), a(100)); c.stroke();
      c.strokeStyle = '#ffcc33'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a(g.rpm)) * (R - 4), cy + Math.sin(a(g.rpm)) * (R - 4)); c.stroke(); px(c, cx - 3, cy - 3, 6, 6, '#ffcc33');
      arcText(c, 'GEAR ' + g.gear, 80, 92, '#33ff99', 1.2); arcText(c, 'SCORE ' + g.score + (g.combo > 1 ? '  x' + g.combo : ''), 80, 10, '#ffcc33'); arcText(c, Math.ceil(g.time / 60) + 's', 150, 10, '#fff', 0.8); if (g.msgT > 0) arcText(c, g.msg, 80, 108, g.msg === 'PERFECT!' ? '#ffffff' : g.msg === 'GOOD' ? '#33ff99' : '#ff5a5a', 1.1); if (g.t < 150) arcText(c, 'TAP IN THE GREEN!', 80, 22, '#fff', 0.8); } },
  tower: { perFuel: 50,
    init: () => ({ x: 80, heads: [], shots: [], lives: 3, cd: 0 }),
    step(g) { const d = arcDir(g); g.x = clamp(g.x + d * 1.8, 10, 150); g.cd--; if (g.cd <= 0) { g.shots.push({ x: g.x, y: 104 }); g.cd = 14; A.tone(1200, 'square', 0.02, 0.02, 800); }
      if (g.t >= ARC_MAX) { g.score += 100; g.over = true; return; } const every = Math.max(14, 50 - Math.floor(g.t / 720)); if (g.t % every === 0) g.heads.push({ x: randi(12, 148), y: -6, v: 0.35 + Math.min(0.9, g.t / 18000) + Math.random() * 0.2, hp: Math.random() < 0.15 ? 3 : 1 });
      for (const s of g.shots) s.y -= 3.5; for (const h of g.heads) { h.y += h.v; for (const s of g.shots) if (!s.dead && Math.abs(s.x - h.x) < 6 && Math.abs(s.y - h.y) < 6) { s.dead = true; h.hp--; if (h.hp <= 0) { h.dead = true; const s0 = g.score; g.score += h.v > 0.8 ? 15 : 10; A.tone(300, 'square', 0.05, 0.04, 90); if (Math.floor(g.score / 500) > Math.floor(s0 / 500) && g.lives < 5) { g.lives++; A.tone(990, 'square', 0.12, 0.05, 1480); } } } if (!h.dead && h.y > 106) { h.dead = true; g.lives--; A.noise(0.15, 0.1, 'lowpass', 300); if (g.lives <= 0) g.over = true; } }
      g.shots = g.shots.filter(s => !s.dead && s.y > -5); g.heads = g.heads.filter(h => !h.dead); },
    draw(g, c) { px(c, 0, 0, 160, 120, '#0a0a18'); for (let i = 0; i < 20; i++) px(c, (i * 37) % 160, (i * 23) % 80, 1, 1, '#556'); px(c, 0, 108, 160, 12, '#2a2a3a'); for (let i = 0; i < 8; i++) { px(c, 6 + i * 20, 100, 8, 8, '#5a5a6a'); px(c, 8 + i * 20, 98, 4, 2, '#5a5a6a'); }
      for (const h of g.heads) { px(c, h.x - 4, h.y - 4, 8, 8, h.hp > 1 ? '#c0c8d0' : '#8aa060'); px(c, h.x - 2, h.y - 2, 1, 1, '#f00'); px(c, h.x + 1, h.y - 2, 1, 1, '#f00'); px(c, h.x - 2, h.y + 1, 4, 1, '#300'); }
      for (const s of g.shots) px(c, s.x - 1, s.y - 3, 2, 4, '#ffcc33'); px(c, g.x - 6, 104, 12, 4, '#55aaff'); px(c, g.x - 1, 99, 2, 6, '#55aaff');
      arcText(c, 'SCORE ' + g.score, 60, 9, '#ffcc33'); arcText(c, '♥'.repeat(Math.max(0, g.lives)), 140, 9, '#ff3a6a'); if (g.t < 150) arcText(c, '◀ TAP / ARROWS ▶', 80, 60, '#fff', 0.8); } }
};
