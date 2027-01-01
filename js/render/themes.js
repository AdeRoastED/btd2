'use strict';
// ================= STAGE 2: THEMED LEVELS (Metro, Lab, Crypt) =================
let traps = [], gases = [], warns = [];
const outdoor = () => !G.L || (G.L.theme === 'streets' && !G.L.dry);
function makeThemeTextures() {
  const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const R = rng(777);
  TEX.metroFloor = mk(80, 80, (c) => { for (let i = 0; i < 4; i++) { const x = (i % 2) * 40, y = Math.floor(i / 2) * 40; c.fillStyle = shade('#3a3a36', Math.floor(R() * 12) - 6); c.fillRect(x, y, 40, 40); for (let k = 0; k < 90; k++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.2)'; c.fillRect(x + R() * 40, y + R() * 40, 1, 1); } if (R() < 0.4) { const g = c.createRadialGradient(x + 20, y + 20, 0, x + 20, y + 20, 22); g.addColorStop(0, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x, y, 40, 40); } c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(x, y, 40, 1.5); c.fillRect(x, y, 1.5, 40); c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(x + 2, y + 2, 36, 1); } });
  TEX.labFloor = mk(64, 64, (c) => { c.fillStyle = '#262e30'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#2e383a'; c.fillRect(2, 2, 60, 60); c.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 0; i < 8; i++) c.fillRect(8 + i * 6.5, 10, 3, 44); c.fillStyle = '#4a5658'; for (const [x, y] of [[5, 5], [59, 5], [5, 59], [59, 59]]) { c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); } for (let k = 0; k < 120; k++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.2)'; c.fillRect(R() * 64, R() * 64, 1, 1); } c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(0, 0, 64, 2); c.fillRect(0, 0, 2, 64); });
  TEX.cryptFloor = mk(120, 90, (c) => { c.fillStyle = '#1c1820'; c.fillRect(0, 0, 120, 90); const st = [[0, 0, 50, 40], [50, 0, 70, 30], [0, 40, 36, 50], [36, 40, 44, 50], [80, 30, 40, 60], [50, 30, 30, 10]]; for (const [x, y, w, h] of st) { c.fillStyle = shade('#2e2834', Math.floor(R() * 14) - 7); c.fillRect(x + 1.5, y + 1.5, w - 3, h - 3); for (let k = 0; k < 40; k++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.25)'; c.fillRect(x + R() * w, y + R() * h, 1.5, 1.5); } c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(x + 2, y + 2, w - 4, 1); } c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(60, 50); c.lineTo(68, 62); c.lineTo(64, 78); c.stroke(); });
  TEX.tiles = mk(32, 16, (c) => { c.fillStyle = 'rgba(255,255,255,0.0)'; c.fillRect(0, 0, 32, 16); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 15, 32, 1); c.fillRect(15, 0, 1, 8); c.fillRect(31, 8, 1, 8); c.fillRect(0, 7, 32, 1); for (let k = 0; k < 30; k++) { c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(R() * 32, R() * 16, 1, 1); } });
  TEX.stone = mk(64, 32, (c) => { c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 15, 64, 2); c.fillRect(0, 31, 64, 1); c.fillRect(20, 0, 2, 16); c.fillRect(52, 0, 2, 16); c.fillRect(6, 16, 2, 16); c.fillRect(38, 16, 2, 16); for (let k = 0; k < 6; k++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.15)'; c.fillRect(R() * 56, R() * 26, 10 + R() * 10, 6); } });
  TEX.pMetro = mainCtx.createPattern(TEX.metroFloor, 'repeat'); TEX.pLab = mainCtx.createPattern(TEX.labFloor, 'repeat'); TEX.pCrypt = mainCtx.createPattern(TEX.cryptFloor, 'repeat');
}
function buildThemed(L, R, add, free) {
  const th = L.theme, end = L.plan.boss ? L.ARENA : L.W;
  let x = -120;
  const cols = { metro: ['#5a6660', '#52605c', '#606a60'], lab: ['#283034', '#2c3438', '#263036'], crypt: ['#2a2430', '#2e2834', '#28222e'] }[th];
  while (x < L.W + 200) {
    const w = 250 + Math.floor(R() * 170), h = th === 'metro' ? 200 : th === 'lab' ? 220 : 240;
    const b = { wall: th, x, w, h, col: cols[Math.floor(R() * cols.length)], seed: R() * 1000, door: x + 50 + R() * (w - 130), sign: null, lit: [], f: { a: R(), b: R(), c: R(), d: R() } };
    buildings.push(b); if (x > 300 && x < L.W - 100) doors.push({ x: b.door + 17, y: L.TOP + 12 });
    x += w;
  }
  for (let lx = 240; lx < L.W; lx += 360) add({ type: 'lamp', style: th, x: lx - 5, y: L.TOP + 18, w: 10, d: 8, h: 120, on: R() > 0.12 });
  for (let cx = 620; cx < end - 260; cx += 250 + R() * 260) {
    const y = L.ROAD[0] + 10 + R() * (L.ROAD[1] - L.ROAD[0] - 90), r = R(); let o;
    if (th === 'metro') o = r < 0.4 ? { type: 'train', x: cx, y, w: 250, d: 64, h: 62, seed: R() } : { type: 'pillar', style: th, x: cx, y, w: 44, d: 40, h: 170 };
    else if (th === 'lab') o = r < 0.45 ? { type: 'vat', x: cx, y, w: 58, d: 46, h: 100, seed: R() } : { type: 'labtable', x: cx, y, w: 112, d: 42, h: 30, seed: R() };
    else o = r < 0.5 ? { type: 'tomb', x: cx, y, w: 98, d: 44, h: 28, seed: R() } : { type: 'pillar', style: th, x: cx, y, w: 48, d: 44, h: 180 };
    if (free(o.x, o.y, o.w, o.d)) add(o);
  }
  for (let i = 0; i < 70; i++) {
    const px = 520 + R() * (end - 700), r = R(), py = L.TOP + 50 + R() * (L.BOT - L.TOP - 110); let o = null;
    if (r < 0.22) o = th === 'metro' ? { type: 'bench', x: px, y: py, w: 86, d: 20, h: 20 } : th === 'lab' ? { type: 'server', x: px, y: py, w: 50, d: 34, h: 74, seed: R() } : { type: 'brazier', x: px, y: py, w: 24, d: 24, h: 40 };
    else if (r < 0.36) o = th === 'metro' ? { type: 'vending', x: px, y: L.TOP + 26, w: 44, d: 30, h: 66, seed: R() } : th === 'lab' ? { type: 'labtable', x: px, y: py, w: 112, d: 42, h: 30, seed: R() } : { type: 'tomb', x: px, y: py, w: 98, d: 44, h: 28, seed: R() };
    else if (r < 0.56) o = { type: 'barrel', style: th, x: px, y: py, w: 26, d: 20, h: 32, hp: 3 };
    else if (r < 0.76) o = th === 'crypt' ? { type: 'crate', style: th, x: px, y: py, w: 28, d: 54, h: 20, hp: 4 } : { type: 'crate', style: th, x: px, y: py, w: 34, d: 30, h: 32, hp: 4 };
    else { if (th === 'lab') traps.push({ type: 'wire', x: px, y: py, w: 64, d: 18, off: Math.floor(R() * 200) }); else if (th === 'crypt') traps.push({ type: 'spikes', x: px, y: py, w: 66, d: 40, off: Math.floor(R() * 160) }); continue; }
    if (o && free(o.x, o.y, o.w, o.d)) add(o);
  }
  if (L.plan.boss) {
    const A0 = L.ARENA, mid = (L.TOP + L.BOT) / 2;
    for (const [dx, dy] of [[300, -150], [300, 140], [840, -150], [840, 140]]) add({ type: 'pillar', style: th, x: A0 + dx, y: mid + dy, w: 46, d: 42, h: 170 });
    add({ type: 'barrel', style: th, x: A0 + 560, y: mid - 10, w: 26, d: 20, h: 32, hp: 3 }); add({ type: 'barrel', style: th, x: A0 + 200, y: mid + 40, w: 26, d: 20, h: 32, hp: 3 }); add({ type: 'barrel', style: th, x: A0 + 1000, y: mid + 60, w: 26, d: 20, h: 32, hp: 3 });
    if (th === 'crypt') { add({ type: 'brazier', x: A0 + 120, y: L.TOP + 60, w: 24, d: 24, h: 40 }); add({ type: 'brazier', x: A0 + 1150, y: L.TOP + 60, w: 24, d: 24, h: 40 }); add({ type: 'brazier', x: A0 + 120, y: L.BOT - 70, w: 24, d: 24, h: 40 }); add({ type: 'brazier', x: A0 + 1150, y: L.BOT - 70, w: 24, d: 24, h: 40 }); }
    if (th === 'lab') add({ type: 'vat', x: A0 + 1000, y: L.TOP + 40, w: 58, d: 46, h: 100, seed: 0.3 });
  }
}
// --- theme walls (drawn into cached sprites) ---
function drawThemeWall(b) {
  const T = G.L.TOP, top = T - b.h, x = b.x, w = b.w, f = b.f;
  if (b.wall === 'metro') {
    ctx.fillStyle = b.col; ctx.fillRect(x, top, w, b.h);
    ctx.fillStyle = ctx.createPattern(TEX.tiles, 'repeat'); ctx.fillRect(x, top + 20, w, b.h - 20);
    const g = ctx.createLinearGradient(0, top, 0, T); g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(0.4, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); ctx.fillStyle = g; ctx.fillRect(x, top, w, b.h);
    ctx.fillStyle = '#1a2a34'; ctx.fillRect(x, top, w, 20); ctx.fillStyle = '#2a3a44'; ctx.fillRect(x, top + 18, w, 3);
    ctx.fillStyle = '#2a7a5a'; ctx.fillRect(x, T - 100, w, 10); ctx.fillStyle = '#e0b030'; ctx.fillRect(x, T - 90, w, 3);
    if (f.a < 0.55) { const sx = x + 30 + f.b * (w - 220); ctx.fillStyle = '#0c2a6a'; ctx.fillRect(sx, top + 40, 170, 34); ctx.fillStyle = '#fff'; ctx.font = 'bold 16px Barlow, sans-serif'; ctx.fillText(['CENTRAL', 'NORTH GATE', 'MUSEUM', 'HARBOR'][Math.floor(f.c * 4)], sx + 12, top + 63); ctx.fillStyle = '#ffcc00'; circle(sx + 150, top + 57, 10); ctx.fillStyle = '#000'; ctx.font = 'bold 12px Barlow, sans-serif'; ctx.fillText('4', sx + 146, top + 61); }
    for (let k = 0; k < 2; k++) { const px = x + 20 + (k * 0.5 + f.d * 0.3) * (w - 120); if (Math.abs(px - b.door) < 110) continue; ctx.fillStyle = '#1a1a1a'; ctx.fillRect(px, top + 96, 84, 60); ctx.fillStyle = ['#7a3a2a', '#2a5a7a', '#6a5a2a', '#4a2a5a'][Math.floor((f.a + k) * 3) % 4]; ctx.fillRect(px + 4, top + 100, 76, 52); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.moveTo(px + 4 + f.b * 40, top + 100); ctx.lineTo(px + 60, top + 152); ctx.lineTo(px + 80, top + 152); ctx.lineTo(px + 80, top + 110); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.font = 'bold 9px Barlow, sans-serif'; ctx.fillText(['VISIT THE COAST', 'BE SAFE', 'COLA', 'NEW!'][Math.floor((f.c + k) * 3) % 4], px + 10, top + 120); }
    ctx.fillStyle = '#0a0a0c'; ctx.fillRect(b.door - 6, T - 70, 46, 70); ctx.fillStyle = '#1a1a1e'; for (let s = 0; s < 6; s++) ctx.fillRect(b.door - 6, T - 70 + s * 12, 46, 3); ctx.fillStyle = '#3a4a4a'; ctx.fillRect(b.door - 10, T - 74, 54, 5);
    ctx.fillStyle = '#0a3a1a'; ctx.fillRect(b.door + 2, T - 92, 30, 13); ctx.fillStyle = '#33ff77'; ctx.font = 'bold 10px Barlow, sans-serif'; ctx.fillText('EXIT', b.door + 5, T - 82);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 5; i++) ctx.fillRect(x + hash(b.seed + i) * w, top + 30, 2, b.h * 0.4 * hash(i + b.seed));
    if (f.d < 0.5) { ctx.strokeStyle = '#ff3388'; ctx.lineWidth = 3; ctx.globalAlpha = 0.6; ctx.beginPath(); const gx = x + 20 + f.c * (w - 120); ctx.moveTo(gx, T - 40); ctx.bezierCurveTo(gx + 20, T - 70, gx + 40, T - 20, gx + 60, T - 50); ctx.bezierCurveTo(gx + 70, T - 70, gx + 90, T - 30, gx + 100, T - 45); ctx.stroke(); ctx.globalAlpha = 1; }
  } else if (b.wall === 'lab') {
    ctx.fillStyle = b.col; ctx.fillRect(x, top, w, b.h);
    for (let px = x; px < x + w; px += 64) { ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(px + 2, top + 22, 60, b.h - 24); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(px, top, 2, b.h); ctx.fillStyle = '#4a5658'; for (const yy of [top + 28, T - 8]) { circle(px + 6, yy, 1.4); circle(px + 58, yy, 1.4); } }
    ctx.fillStyle = '#1e2628'; ctx.fillRect(x, top, w, 22); ctx.fillStyle = '#3e4a4e'; ctx.fillRect(x, top + 30, w, 10); ctx.fillRect(x, top + 46, w, 6); ctx.fillStyle = '#5a6a6e'; for (let px = x + 30; px < x + w; px += 140) ctx.fillRect(px, top + 26, 10, 18);
    if (f.a < 0.6) { const wx = x + 30 + f.b * Math.max(10, w - 230), wy = top + 70, ww = 180, wh = 90; ctx.fillStyle = '#0a1a12'; ctx.fillRect(wx, wy, ww, wh); for (let i = 0; i < 3; i++) { const vx = wx + 20 + i * 55; const g2 = ctx.createLinearGradient(vx, 0, vx + 34, 0); g2.addColorStop(0, '#0e3a1e'); g2.addColorStop(0.5, '#2a9a4a'); g2.addColorStop(1, '#0e3a1e'); ctx.fillStyle = g2; ctx.fillRect(vx, wy + 14, 34, wh - 20); ctx.fillStyle = 'rgba(0,20,10,0.7)'; circle(vx + 17, wy + 34, 6); ctx.fillRect(vx + 12, wy + 40, 10, 30); } ctx.strokeStyle = '#5a6a6e'; ctx.lineWidth = 4; ctx.strokeRect(wx, wy, ww, wh); ctx.fillStyle = 'rgba(200,255,220,0.08)'; ctx.beginPath(); ctx.moveTo(wx + 10, wy + wh); ctx.lineTo(wx + 60, wy); ctx.lineTo(wx + 80, wy); ctx.lineTo(wx + 30, wy + wh); ctx.fill(); if (f.c < 0.4) { ctx.strokeStyle = 'rgba(220,240,230,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); const cx2 = wx + ww * 0.7, cy2 = wy + 40; for (let i = 0; i < 6; i++) { ctx.moveTo(cx2, cy2); ctx.lineTo(cx2 + Math.cos(i) * 30, cy2 + Math.sin(i) * 24); } ctx.stroke(); } }
    ctx.fillStyle = '#ffcc00'; ctx.fillRect(x, T - 22, w, 10); ctx.fillStyle = '#111'; for (let px = x; px < x + w; px += 24) { ctx.beginPath(); ctx.moveTo(px, T - 12); ctx.lineTo(px + 10, T - 22); ctx.lineTo(px + 18, T - 22); ctx.lineTo(px + 8, T - 12); ctx.fill(); }
    ctx.fillStyle = '#141a1c'; ctx.fillRect(b.door - 4, T - 54, 42, 40); ctx.fillStyle = '#3a4448'; for (let s = 0; s < 6; s++) ctx.fillRect(b.door - 4, T - 52 + s * 7, 42, 2.5); ctx.strokeStyle = '#5a6a6e'; ctx.lineWidth = 2; ctx.strokeRect(b.door - 4, T - 54, 42, 40);
    if (f.d < 0.6) { const sx = x + w - 90; ctx.fillStyle = '#ffcc00'; ctx.beginPath(); ctx.moveTo(sx, top + 170); ctx.lineTo(sx + 22, top + 132); ctx.lineTo(sx + 44, top + 170); ctx.fill(); ctx.fillStyle = '#111'; ctx.font = 'bold 22px Barlow, sans-serif'; ctx.fillText('☣', sx + 10, top + 166); }
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (let i = 0; i < 4; i++) { const dx = x + hash(b.seed + i) * w; ctx.fillRect(dx, top + 52, 3, 30 + hash(i) * 40); }
    ctx.fillStyle = 'rgba(120,255,80,0.5)'; for (let i = 0; i < 2; i++) { const dx = x + hash(b.seed * 3 + i) * w; ctx.fillRect(dx, top + 52, 2, 18 + hash(i * 7) * 30); }
  } else {
    ctx.fillStyle = b.col; ctx.fillRect(x, top, w, b.h);
    ctx.fillStyle = ctx.createPattern(TEX.stone, 'repeat'); ctx.fillRect(x, top, w, b.h);
    const g = ctx.createLinearGradient(0, top, 0, T); g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); ctx.fillStyle = g; ctx.fillRect(x, top, w, b.h);
    const n = Math.max(1, Math.floor(w / 130));
    for (let i = 0; i < n; i++) { const ax = x + (i + 0.5) * w / n; if (Math.abs(ax - b.door - 17) < 60) continue; ctx.fillStyle = '#100c14'; ctx.beginPath(); ctx.moveTo(ax - 34, T - 70); ctx.lineTo(ax - 34, top + 90); ctx.arc(ax, top + 90, 34, Math.PI, 0); ctx.lineTo(ax + 34, T - 70); ctx.fill(); ctx.strokeStyle = '#3a3240'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ax - 36, T - 70); ctx.lineTo(ax - 36, top + 90); ctx.arc(ax, top + 90, 36, Math.PI, 0); ctx.lineTo(ax + 36, T - 70); ctx.stroke();
      const k = hash(b.seed + i); if (k < 0.4) { ctx.fillStyle = '#d8d0b8'; for (let s = 0; s < 3; s++) { circle(ax - 14 + s * 14, T - 82, 6); ctx.fillStyle = '#111'; ctx.fillRect(ax - 17 + s * 14, T - 85, 2, 2); ctx.fillRect(ax - 12 + s * 14, T - 85, 2, 2); ctx.fillStyle = '#d8d0b8'; } } else if (k < 0.75) { ctx.fillStyle = '#3a2a1e'; ctx.beginPath(); ctx.moveTo(ax - 14, T - 72); ctx.lineTo(ax - 18, top + 110); ctx.lineTo(ax, top + 96); ctx.lineTo(ax + 18, top + 110); ctx.lineTo(ax + 14, T - 72); ctx.fill(); ctx.strokeStyle = '#6a5030'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ax, top + 112); ctx.lineTo(ax, top + 150); ctx.moveTo(ax - 8, top + 124); ctx.lineTo(ax + 8, top + 124); ctx.stroke(); }
      ctx.fillStyle = '#e8dcc0'; ctx.fillRect(ax - 2, top + 44, 4, 10); }
    ctx.fillStyle = '#4a1e5a'; if (b.f.a < 0.5) { const bx = x + 20 + b.f.b * (w - 70); ctx.fillRect(bx, top + 14, 34, 70); ctx.beginPath(); ctx.moveTo(bx, top + 84); ctx.lineTo(bx + 17, top + 72); ctx.lineTo(bx + 34, top + 84); ctx.fillStyle = b.col; ctx.fill(); ctx.fillStyle = '#c8a040'; ctx.font = 'bold 18px serif'; ctx.fillText('☠', bx + 8, top + 50); }
    ctx.fillStyle = '#16101a'; ctx.fillRect(b.door - 6, T - 66, 46, 66); ctx.strokeStyle = '#4a4050'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b.door - 8, T); ctx.lineTo(b.door - 8, T - 60); ctx.arc(b.door + 17, T - 60, 25, Math.PI, 0); ctx.lineTo(b.door + 42, T); ctx.stroke(); ctx.strokeStyle = '#2a2430'; ctx.lineWidth = 2; for (let s = 0; s < 4; s++) { ctx.beginPath(); ctx.moveTo(b.door - 2 + s * 12, T - 64); ctx.lineTo(b.door - 2 + s * 12, T); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(200,200,220,0.18)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x, top); for (let i = 0; i < 6; i++) { ctx.moveTo(x, top); ctx.lineTo(x + 30 * Math.cos(i * 0.3), top + 30 * Math.sin(i * 0.3)); } ctx.stroke();
    ctx.fillStyle = 'rgba(60,90,50,0.35)'; for (let i = 0; i < 6; i++) ctx.fillRect(x + hash(b.seed * 2 + i) * w, T - 10 - hash(i) * 30, 8 + hash(i * 3) * 14, 4);
  }
}
function themedStatic(x0, x1) { // v62: the parts of a Metro / Lab / Crypt floor that never change
  const L = G.L, th = L.theme;
  ctx.fillStyle = th === 'metro' ? TEX.pMetro : th === 'lab' ? TEX.pLab : TEX.pCrypt; ctx.fillRect(x0, L.TOP, x1 - x0, L.BOT - L.TOP + 30);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x0, L.TOP, x1 - x0, 16);
  if (th === 'metro') { ctx.fillStyle = '#d8b030'; ctx.fillRect(x0, L.BOT - 44, x1 - x0, 12); ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let x = Math.floor(x0 / 8) * 8; x < x1; x += 8) for (let y = L.BOT - 42; y < L.BOT - 34; y += 4) ctx.fillRect(x + 2, y, 2, 2); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x0, L.BOT - 60, x1 - x0, 3);
    ctx.fillStyle = '#060508'; ctx.fillRect(x0, L.BOT - 20, x1 - x0, 400); ctx.fillStyle = '#2a2622'; for (let x = Math.floor(x0 / 40) * 40; x < x1; x += 40) ctx.fillRect(x, L.BOT + 20, 26, 70); ctx.fillStyle = '#6a6460'; ctx.fillRect(x0, L.BOT + 34, x1 - x0, 5); ctx.fillRect(x0, L.BOT + 70, x1 - x0, 5); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x0, L.BOT + 34, x1 - x0, 1.5); ctx.fillRect(x0, L.BOT + 70, x1 - x0, 1.5); }
  else if (th === 'lab') { for (let y = L.TOP + 120; y < L.BOT; y += 240) { ctx.fillStyle = 'rgba(255,204,0,0.35)'; ctx.fillRect(x0, y, x1 - x0, 4); } ctx.fillStyle = '#0c1012'; ctx.fillRect(x0, L.BOT + 20, x1 - x0, 300); for (let x = Math.floor(x0 / 300) * 300 + 140; x < x1; x += 300) { ctx.fillStyle = '#121618'; ctx.fillRect(x, L.TOP + 300, 40, 40); ctx.fillStyle = '#2a3236'; for (let k = 0; k < 5; k++) ctx.fillRect(x + 4, L.TOP + 304 + k * 7.5, 32, 3); } }
  else { ctx.fillStyle = '#0a080c'; ctx.fillRect(x0, L.BOT + 20, x1 - x0, 300); ctx.strokeStyle = 'rgba(150,60,200,0.12)'; ctx.lineWidth = 2; for (let x = Math.floor(x0 / 700) * 700 + 350; x < x1; x += 700) { ctx.beginPath(); ctx.ellipse(x, (L.TOP + L.BOT) / 2, 90, 50, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 4 / 5; const px = x + Math.cos(a) * 80, py = (L.TOP + L.BOT) / 2 + Math.sin(a) * 44; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.stroke(); } }
  for (const l of litter) { if (l.x < x0 - 80 || l.x > x1 + 80) continue; drawLitter(l); }
  { const pd = softDot(pudLook()[0]); for (const p of puddles) { if (p.gd || p.x < x0 - 100 || p.x > x1 + 100) continue; ctx.drawImage(pd, p.x - p.rx, p.y - p.ry, p.rx * 2, p.ry * 2); } } // v54: cached puddle
}
function drawGroundThemed() {
  const L = G.L, th = L.theme, x0 = Math.floor(G.cam.x / 60) * 60 - 60, x1 = G.cam.x + VW + 60;
  ctx.fillStyle = '#050407'; ctx.fillRect(x0, -400, x1 - x0, L.TOP + 400);
  if (ckOn()) ckDraw('g'); else themedStatic(x0, x1);
  for (const d of decals) { if (d.x < x0 - 50 || d.x > x1 + 50) continue; if (d.crack) { ctx.strokeStyle = d.c; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k < 4; k++) { const a = d.a + k * 1.6; ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + Math.cos(a) * d.r * 2, d.y + Math.sin(a) * d.r); } ctx.stroke(); } else { ctx.fillStyle = d.c; ellipse(d.x, d.y, d.r, d.r * 0.55); } }
  for (const t of traps) { if (t.x < x0 - 80 || t.x > x1 + 80) continue; drawTrap(t); }
  for (const a of acids) { const g = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, a.r); g.addColorStop(0, `rgba(170,255,60,${Math.min(0.8, a.life / 120)})`); g.addColorStop(1, 'rgba(90,180,20,0)'); ctx.fillStyle = g; ellipse(a.x, a.y, a.r, a.r * 0.55); }
  for (const f of fires) { ctx.fillStyle = 'rgba(15,6,0,0.6)'; ellipse(f.x, f.y, f.r, f.r * 0.6); }
  for (const c of corpses) if (c.x > x0 - 60 && c.x < x1 + 60) drawCorpse(c);
}
function drawTrap(t) { // v69.10: illustrated spike plate and live cable (same behaviour)
  if (t.type === 'spikes') { const up = t.on ? 14 : t.warn ? 4 : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(t.x - 2, t.y + 2, t.w + 4, t.d + 3, 5); ctx.fill();
    const g = ctx.createLinearGradient(0, t.y, 0, t.y + t.d); g.addColorStop(0, '#5a5560'); g.addColorStop(1, '#34303a'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(t.x, t.y, t.w, t.d, 5); ctx.fill();
    ctx.strokeStyle = '#1a171e'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(t.x + 4, t.y + 2); ctx.lineTo(t.x + t.w - 4, t.y + 2); ctx.stroke();
    ctx.fillStyle = '#6a5a4a'; for (const [cx, cy] of [[t.x + 4, t.y + 4], [t.x + t.w - 4, t.y + 4], [t.x + 4, t.y + t.d - 4], [t.x + t.w - 4, t.y + t.d - 4]]) circle(cx, cy, 1.8);
    for (let x = t.x + 8; x < t.x + t.w - 3; x += 12) for (let y = t.y + 8; y < t.y + t.d - 3; y += 12) { ctx.fillStyle = '#121016'; ctx.beginPath(); ctx.ellipse(x, y, 3, 2.2, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(x - 2, y + 1.6, 4, 0.8); }
    if (t.warn && !t.on) { ctx.fillStyle = `rgba(255,60,40,${0.18 + 0.12 * Math.sin(G.time * 0.6)})`; ctx.beginPath(); ctx.roundRect(t.x, t.y, t.w, t.d, 5); ctx.fill(); }
    if (up) for (let x = t.x + 8; x < t.x + t.w - 3; x += 12) for (let y = t.y + 8; y < t.y + t.d - 3; y += 12) { const sg = ctx.createLinearGradient(x - 3, 0, x + 3, 0); sg.addColorStop(0, '#8a8a94'); sg.addColorStop(0.5, '#f0f0f6'); sg.addColorStop(1, '#6a6a74'); ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x, y - up); ctx.lineTo(x + 3, y); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2a2830'; ctx.lineWidth = 0.8; ctx.stroke(); if (t.on && hash(x * 0.3 + y) > 0.7) { ctx.fillStyle = '#8a1010'; ctx.fillRect(x - 1, y - up, 2, 4); } }
    return; }
  const y0 = t.y + t.d / 2, path = () => { ctx.beginPath(); ctx.moveTo(t.x, y0); ctx.bezierCurveTo(t.x + t.w * 0.3, t.y - 6, t.x + t.w * 0.6, t.y + t.d + 6, t.x + t.w, y0); };
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 7; ctx.save(); ctx.translate(1, 3); path(); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = '#141414'; ctx.lineWidth = 6; path(); ctx.stroke(); ctx.strokeStyle = '#2e2e30'; ctx.lineWidth = 4; path(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.2; ctx.save(); ctx.translate(0, -1.2); path(); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = '#d8a020'; ctx.lineWidth = 6; ctx.setLineDash([3, 9]); path(); ctx.stroke(); ctx.setLineDash([]);
  if (t.on) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(120,210,255,${0.35 + 0.3 * Math.random()})`; ctx.lineWidth = 9; path(); ctx.stroke(); ctx.restore(); }
  const ex = t.x + t.w, sp = t.on || t.warn; ctx.fillStyle = '#b0a080'; ctx.fillRect(ex - 2, y0 - 2, 6, 4); ctx.strokeStyle = sp ? '#ffe9a0' : '#8a7a5a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ex + 4, y0 - 1); ctx.lineTo(ex + 8, y0 - 4); ctx.moveTo(ex + 4, y0 + 1); ctx.lineTo(ex + 8, y0 + 4); ctx.stroke();
  const bx = t.x - 9, by = t.y - 2; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(bx + 1, by + 3, 16, t.d + 2);
  const bg = ctx.createLinearGradient(bx, 0, bx + 16, 0); bg.addColorStop(0, '#6a7478'); bg.addColorStop(1, '#3a4246'); ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(bx, by, 16, t.d + 2, 3); ctx.fill(); ctx.strokeStyle = '#1e2428'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#e8b820'; ctx.beginPath(); ctx.moveTo(bx + 8, by + 3); ctx.lineTo(bx + 13, by + 11); ctx.lineTo(bx + 3, by + 11); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#1a1a1a'; ctx.fillRect(bx + 7.4, by + 5.5, 1.2, 3.2);
  ctx.fillStyle = t.on ? '#88ddff' : t.warn ? (G.time % 6 < 3 ? '#ffcc00' : '#553300') : '#2a3236'; circle(bx + 8, by + t.d - 3, 2.6);
}
function updateTraps() {
  const p = player;
  for (const t of traps) {
    if (t.type === 'spikes') { const c = (G.time + t.off) % 180; t.on = c < 50; t.warn = c > 140; if (c === 0 && Math.abs(t.x - p.x) < 500) sfx('spk', () => A.tone(900, 'square', 0.05, 0.03, 300), 200); if (t.on) { if (pointInBox(p.x, p.y, t)) hurtPlayer(13, t.x + t.w / 2, t.y + t.d / 2, 6); for (const z of enemies) if (!z.dead && pointInBox(z.x, z.y, t)) { z.hp -= 0.08; if (z.hp <= 0) killEnemy(z); } } }
    else { const c = (G.time + t.off) % 220; t.on = c < 70; t.warn = c > 175; if (t.on) { if (G.time % 4 === 0 && Math.abs(t.x - G.cam.x - VW / 2) < VW) sparks(t.x + rand(0, t.w), t.y + rand(0, t.d), 2, '#88ddff', rand(0, 20)); if (pointInBox(p.x, p.y, { x: t.x - 6, y: t.y - 8, w: t.w + 12, d: t.d + 16 })) { if (hurtPlayer(13, t.x + t.w / 2, t.y, 8)) SFX.zap(); } for (const z of enemies) if (!z.dead && pointInBox(z.x, z.y, t)) { z.hp -= 0.12; if (z.hp <= 0) killEnemy(z); } } }
  }
  for (let i = gases.length - 1; i >= 0; i--) { const g = gases[i]; g.life--; if (Math.hypot(p.x - g.x, (p.y - g.y) * 1.3) < g.r) { hurtTick(0.11); p.slowT = Math.max(p.slowT || 0, 12); } if (g.life <= 0) gases.splice(i, 1); }
  for (let i = warns.length - 1; i >= 0; i--) {
    const w = warns[i]; if (--w.life > 0) continue; warns.splice(i, 1);
    if (w.kind === 'blast') { SFX.explode(); addShake(10); lightFlash(w.x, w.y, 200, 16, 'rgba(190,80,255,0.6)'); ringFx(w.x, w.y, '#cc66ff', w.r * 1.4); for (let k = 0; k < 16; k++) part({ x: w.x + rand(-w.r, w.r) * 0.6, y: w.y + rand(-w.r, w.r) * 0.4, z: 4, vz: rand(2, 5), g: 0.05, life: 30, size: rand(4, 8), color: '#bb55ff', kind: 'fire' }); if (Math.hypot(p.x - w.x, p.y - w.y) < w.r) hurtPlayer(w.dmg, w.x, w.y, 10); if (buddy && Math.hypot(buddy.x - w.x, buddy.y - w.y) < w.r) hurtBuddy(w.dmg, w.x, w.y); }
    else if (w.kind === 'rock') { SFX.explode(); addShake(7); dust(w.x, w.y, 10); for (let k = 0; k < 8; k++) part({ x: w.x, y: w.y, z: 10, vx: rand(-3, 3), vy: rand(-2, 2), vz: rand(2, 5), life: 60, size: rand(3, 6), color: '#6a6058', kind: 'chunk', rot: rand(0, 6), vr: 0.2, g: 0.4 }); decals.push({ x: w.x, y: w.y, r: 22, c: 'rgba(0,0,0,0.4)', crack: true, a: rand(0, 6) }); if (Math.hypot(p.x - w.x, p.y - w.y) < w.r) hurtPlayer(w.dmg, w.x, w.y, 8); if (buddy && Math.hypot(buddy.x - w.x, buddy.y - w.y) < w.r) hurtBuddy(w.dmg, w.x, w.y); }
  }
}
function drawWarnsAndGas() {
  ctx.globalCompositeOperation = 'lighter';
  for (const g of gases) { const a = Math.min(1, g.life / 60) * 0.16; ctx.fillStyle = `rgba(150,220,70,${a})`; for (let k = 0; k < 4; k++) circle(g.x + Math.cos(G.time * 0.02 + k * 1.7) * g.r * 0.4, g.y + Math.sin(G.time * 0.025 + k) * g.r * 0.25 - 10, g.r * 0.55); }
  ctx.globalCompositeOperation = 'source-over';
  for (const w of warns) { const k = 1 - w.life / w.max; const col = w.kind === 'rock' ? '255,180,80' : w.kind === 'mark' ? '255,60,60' : '200,80,255'; ctx.strokeStyle = `rgba(${col},${0.5 + k * 0.5})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(w.x, w.y, w.r, w.r * 0.6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = `rgba(${col},${k * 0.35})`; ctx.beginPath(); ctx.ellipse(w.x, w.y, w.r * k, w.r * 0.6 * k, 0, 0, Math.PI * 2); ctx.fill();
    if (w.kind === 'rock') { const z = (w.life / w.max) * 320; ctx.fillStyle = '#5a5048'; ctx.beginPath(); ctx.roundRect(w.x - 12, w.y - z - 24, 24, 22, 6); ctx.fill(); } }
}
// --- theme props ---
function drawThemeProp(o) {
  const t = G.time;
  switch (o.type) {
    case 'train': { const x = o.x, y = o.y, w = o.w, d = o.d, h = o.h; box(x, y, w, d, h, '#8a9096', '#5a6066'); ctx.fillStyle = '#6a7076'; ctx.fillRect(x, y - h, w, 6);
      const lit = hash(Math.floor(t / 6) + o.seed * 100) > 0.15; for (let i = 0; i < 5; i++) { const wx = x + 14 + i * (w - 28) / 5; ctx.fillStyle = lit ? 'rgba(200,230,210,0.55)' : '#141a1e'; ctx.fillRect(wx, y + d - h + 10, (w - 28) / 5 - 10, 22); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(wx + 6, y + d - h + 18, 6, 14); }
      ctx.fillStyle = '#3a4046'; ctx.fillRect(x + w * 0.45, y + d - h + 6, 26, h - 6); ctx.fillStyle = '#c03030'; ctx.fillRect(x, y + d - h + 36, w, 4); ctx.strokeStyle = '#ff3388'; ctx.lineWidth = 3; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(x + 20, y + d - 12); ctx.bezierCurveTo(x + 50, y + d - 30, x + 80, y + d, x + 120, y + d - 20); ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = '#111'; ctx.fillRect(x + 10, y + d - 6, w - 20, 6); break; }
    case 'pillar': { const st = o.style; const top = st === 'crypt' ? '#4a4252' : st === 'lab' ? '#4a5458' : '#7a8478', fr = st === 'crypt' ? '#2e2834' : st === 'lab' ? '#2e383c' : '#5a6458'; box(o.x, o.y, o.w, o.d, o.h, top, fr);
      if (st === 'metro') { ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let yy = o.y + o.d - o.h + 8; yy < o.y + o.d; yy += 10) ctx.fillRect(o.x, yy, o.w, 1); ctx.fillStyle = '#2a7a5a'; ctx.fillRect(o.x, o.y + o.d - 70, o.w, 8); ctx.fillStyle = '#ffcc00'; ctx.fillRect(o.x, o.y + o.d - 16, o.w, 16); ctx.fillStyle = '#111'; for (let k = 0; k < 4; k++) ctx.fillRect(o.x + k * 12, o.y + o.d - 16, 6, 16); }
      else if (st === 'crypt') { ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let yy = o.y + o.d - o.h + 22; yy < o.y + o.d; yy += 22) ctx.fillRect(o.x, yy, o.w, 2); ctx.fillStyle = '#5a5262'; ctx.fillRect(o.x - 4, o.y + o.d - o.h, o.w + 8, 10); ctx.fillRect(o.x - 4, o.y + o.d - 10, o.w + 8, 10); ctx.fillStyle = 'rgba(70,100,60,0.4)'; ctx.fillRect(o.x + 6, o.y + o.d - 40, 10, 30); }
      else { ctx.fillStyle = '#ffcc00'; ctx.fillRect(o.x, o.y + o.d - 30, o.w, 6); ctx.fillStyle = '#5a6a6e'; ctx.fillRect(o.x + 8, o.y + o.d - o.h + 10, 4, o.h - 20); } break; }
    case 'bench': box(o.x, o.y, o.w, o.d, o.h, '#7a5a3a', '#5a3e24'); ctx.fillStyle = '#333'; ctx.fillRect(o.x + 6, o.y + o.d - 6, 4, 6); ctx.fillRect(o.x + o.w - 10, o.y + o.d - 6, 4, 6); ctx.fillStyle = '#6a4a2e'; ctx.fillRect(o.x, o.y - o.h - 14, o.w, 6); break;
    case 'vending': { box(o.x, o.y, o.w, o.d, o.h, '#8a2a2a', '#6a1a1a'); const on = hash(Math.floor(t / 8) + o.seed * 50) > 0.08; ctx.fillStyle = on ? 'rgba(220,240,255,0.7)' : '#222'; ctx.fillRect(o.x + 4, o.y + o.d - o.h + 6, o.w - 16, o.h - 24); ctx.fillStyle = '#c33'; for (let r2 = 0; r2 < 4; r2++) for (let c2 = 0; c2 < 3; c2++) ctx.fillRect(o.x + 7 + c2 * 9, o.y + o.d - o.h + 10 + r2 * 10, 5, 7); ctx.fillStyle = '#ddd'; ctx.font = 'bold 6px Barlow, sans-serif'; ctx.fillText('COLA', o.x + 10, o.y + o.d - 6); break; }
    case 'vat': { const x = o.x, y = o.y, w = o.w, d = o.d, h = o.h; ctx.fillStyle = '#3a4448'; ctx.fillRect(x - 4, y + d - 12, w + 8, 12); ctx.fillRect(x - 4, y + d - h - 10, w + 8, 12);
      const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(20,90,40,0.75)'); g.addColorStop(0.5, 'rgba(80,255,130,0.6)'); g.addColorStop(1, 'rgba(20,90,40,0.75)'); ctx.fillStyle = g; ctx.fillRect(x, y + d - h, w, h - 12);
      ctx.fillStyle = 'rgba(5,30,15,0.75)'; circle(x + w / 2, y + d - h + 26, 8); ctx.fillRect(x + w / 2 - 7, y + d - h + 34, 14, 40); ctx.strokeStyle = 'rgba(5,30,15,0.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + w / 2 - 6, y + d - h + 40); ctx.lineTo(x + w / 2 - 16, y + d - h + 60 + Math.sin(t * 0.03) * 3); ctx.moveTo(x + w / 2 + 6, y + d - h + 40); ctx.lineTo(x + w / 2 + 15, y + d - h + 58); ctx.stroke();
      ctx.fillStyle = 'rgba(210,255,220,0.6)'; for (let k = 0; k < 4; k++) circle(x + 8 + hash(k + o.seed) * (w - 16), y + d - 14 - ((t * 0.8 + k * 25) % (h - 30)), 2.2); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x + 6, y + d - h + 4, 5, h - 20); break; }
    case 'labtable': { box(o.x, o.y, o.w, o.d, o.h, '#c8ccd0', '#6a7074'); ctx.fillStyle = '#4a5054'; ctx.fillRect(o.x + 6, o.y + o.d - o.h + 4, 4, o.h - 4); ctx.fillRect(o.x + o.w - 10, o.y + o.d - o.h + 4, 4, o.h - 4); const k = o.seed || 0.5; for (let i = 0; i < 3; i++) { const bx = o.x + 16 + i * 30 + k * 10, by = o.y - o.h + 14 + (i % 2) * 8; ctx.fillStyle = ['rgba(80,255,120,0.75)', 'rgba(255,80,160,0.7)', 'rgba(80,180,255,0.7)'][(i + Math.floor(k * 3)) % 3]; ctx.beginPath(); ctx.moveTo(bx - 5, by); ctx.lineTo(bx + 5, by); ctx.lineTo(bx + 2, by - 12); ctx.lineTo(bx - 2, by - 12); ctx.fill(); } ctx.fillStyle = '#333'; ctx.fillRect(o.x + o.w - 34, o.y - o.h + 6, 20, 14); ctx.fillStyle = 'rgba(80,255,120,0.6)'; ctx.fillRect(o.x + o.w - 32, o.y - o.h + 8, 16, 7); break; }
    case 'server': { box(o.x, o.y, o.w, o.d, o.h, '#2a2e34', '#16181c'); for (let r2 = 0; r2 < 8; r2++) { const yy = o.y + o.d - o.h + 6 + r2 * 8.5; ctx.fillStyle = '#22262a'; ctx.fillRect(o.x + 4, yy, o.w - 8, 6); for (let k = 0; k < 3; k++) { ctx.fillStyle = hash(r2 * 9 + k + Math.floor(t / (6 + k * 3)) + o.seed * 33) > 0.45 ? ['#33ff66', '#ffcc33', '#ff3344'][k] : '#0a0a0a'; ctx.fillRect(o.x + o.w - 16 + k * 4, yy + 2, 2, 2); } } break; }
    case 'tomb': { box(o.x, o.y, o.w, o.d, o.h, '#5a5262', '#3a3442'); ctx.fillStyle = '#4a4252'; ctx.fillRect(o.x - 4, o.y - o.h - 4, o.w + 8, o.d + 2); ctx.fillStyle = '#3a3442'; ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.y - o.h + o.d / 2 - 4, o.w * 0.32, o.d * 0.28, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#6a6272'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(o.x + o.w / 2, o.y - o.h + 6); ctx.lineTo(o.x + o.w / 2, o.y - o.h + o.d - 10); ctx.moveTo(o.x + o.w / 2 - 8, o.y - o.h + 14); ctx.lineTo(o.x + o.w / 2 + 8, o.y - o.h + 14); ctx.stroke(); ctx.fillStyle = 'rgba(60,90,50,0.35)'; ctx.fillRect(o.x, o.y + o.d - 8, 30, 6); break; }
    case 'brazier': { ctx.fillStyle = '#2a2224'; ctx.beginPath(); ctx.moveTo(o.x + 4, o.y + o.d); ctx.lineTo(o.x + 10, o.y + o.d - o.h + 14); ctx.lineTo(o.x + 14, o.y + o.d - o.h + 14); ctx.lineTo(o.x + 20, o.y + o.d); ctx.fill(); ctx.fillStyle = '#3a3034'; ctx.beginPath(); ctx.ellipse(o.x + 12, o.y + o.d - o.h + 12, 14, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ff9a30'; ctx.beginPath(); ctx.ellipse(o.x + 12, o.y + o.d - o.h + 10, 10, 4, 0, 0, Math.PI * 2); ctx.fill(); break; }
  }
}
function drawThemeLamp(o) {
  const bx = o.x + 5, st = o.style, T = G.L.TOP;
  if (st === 'crypt') { const fl = Math.sin(G.time * 0.3 + o.x) * 1.5; ctx.fillStyle = '#3a2a20'; ctx.fillRect(bx - 2, T - 70, 4, 14); ctx.fillStyle = '#5a4030'; ctx.fillRect(bx - 5, T - 74, 10, 5); ctx.fillStyle = '#ffaa33'; ctx.beginPath(); ctx.ellipse(bx, T - 80 - fl * 0.4, 4, 8 + fl, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.ellipse(bx, T - 78, 2, 4, 0, 0, Math.PI * 2); ctx.fill(); return; }
  const on = o.on && hash(Math.floor(G.time / 5) + o.x) > (st === 'metro' ? 0.06 : 0.03);
  ctx.fillStyle = '#16181a'; ctx.fillRect(bx - 1, T - o.h - 60, 2, 40); ctx.fillStyle = '#2a2e30'; ctx.fillRect(bx - 22, T - o.h - 22, 44, 8); ctx.fillStyle = on ? (st === 'lab' ? '#d8ffe8' : '#f0fff8') : '#444'; ctx.fillRect(bx - 19, T - o.h - 15, 38, 3);
}
function themeLights(L, inView) {
  for (const o of obstacles) {
    if (!inView(o.x, o.y, 260)) continue;
    if (o.type === 'lamp' && o.style) { if (o.style === 'crypt') L.push({ x: o.x + 5, y: G.L.TOP + 10, r: 170 + Math.sin(G.time * 0.3 + o.x) * 10, i: 0.85, col: 'rgba(255,150,60,0.2)' }); else if (o.on && hash(Math.floor(G.time / 5) + o.x) > (o.style === 'metro' ? 0.06 : 0.03)) L.push({ x: o.x + 5, y: G.L.TOP + 70, r: 250, i: 0.85, col: o.style === 'lab' ? 'rgba(160,255,200,0.12)' : 'rgba(200,240,255,0.12)' }); }
    else if (o.type === 'vending' && hash(Math.floor(G.time / 8) + o.seed * 50) > 0.08) L.push({ x: o.x + o.w / 2, y: o.y + 40, r: 110, i: 0.7, col: 'rgba(160,200,255,0.2)' });
    else if (o.type === 'vat') L.push({ x: o.x + o.w / 2, y: o.y, r: 170, i: 0.8, col: 'rgba(60,255,120,0.22)' });
    else if (o.type === 'brazier') L.push({ x: o.x + 12, y: o.y - 10, r: 190 + Math.sin(G.time * 0.35 + o.x) * 14, i: 0.9, col: 'rgba(255,130,40,0.28)' });
    else if (o.type === 'train' && hash(Math.floor(G.time / 6) + o.seed * 100) > 0.15) L.push({ x: o.x + o.w / 2, y: o.y + 30, r: 160, i: 0.55, col: 'rgba(200,240,220,0.1)' });
    else if (o.type === 'labtable') L.push({ x: o.x + o.w / 2, y: o.y - 10, r: 70, i: 0.5, col: 'rgba(120,255,160,0.12)' });
  }
  for (const t of traps) if (t.type === 'wire' && t.on && inView(t.x, t.y, 100)) L.push({ x: t.x + t.w / 2, y: t.y, r: 110, i: 0.7, col: 'rgba(120,200,255,0.35)' });
  for (const b of buildings) if (b.wall === 'metro' && inView(b.door, G.L.TOP, 120)) L.push({ x: b.door + 17, y: G.L.TOP - 70, r: 70, i: 0.5, col: 'rgba(50,255,120,0.18)' });
}
