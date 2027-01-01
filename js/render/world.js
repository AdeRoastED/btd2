'use strict';
// ---- textures (built once) ----
const TEX = {};
function makeTextures() {
  const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const R = rng(99);
  TEX.asphalt = mk(256, 256, (c, w, h) => {
    c.fillStyle = '#1d1b1f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) { const g = c.createRadialGradient(R() * w, R() * h, 0, R() * w, R() * h, 30 + R() * 50); g.addColorStop(0, R() < 0.5 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.03)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    for (let i = 0; i < 2600; i++) { c.fillStyle = R() < 0.55 ? `rgba(255,255,255,${0.03 + R() * 0.07})` : `rgba(0,0,0,${0.2 + R() * 0.3})`; const s = R() < 0.85 ? 1 : 2; c.fillRect(Math.floor(R() * w), Math.floor(R() * h), s, s); }
    c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 1; for (let i = 0; i < 3; i++) { let x = R() * w, y = R() * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R() - 0.5) * 30; y += (R() - 0.3) * 20; c.lineTo(x, y); } c.stroke(); }
  });
  TEX.sidewalk = mk(120, 60, (c, w, h) => {
    for (let i = 0; i < 2; i++) { const v = Math.floor(R() * 10) - 5; c.fillStyle = shade('#302b2e', v); c.fillRect(i * 60, 0, 60, 60);
      for (let k = 0; k < 220; k++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.18)'; c.fillRect(i * 60 + R() * 60, R() * 60, 1, 1); }
      if (R() < 0.6) { const g = c.createRadialGradient(i * 60 + 30, 30, 0, i * 60 + 30, 30, 20 + R() * 10); g.addColorStop(0, 'rgba(0,0,0,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(i * 60, 0, 60, 60); }
      c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(i * 60 + 2, 2, 56, 1.5); c.fillRect(i * 60 + 2, 2, 1.5, 56);
      c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(i * 60, 0, 2, 60); c.fillRect(i * 60, 0, 60, 2); }
  });
  TEX.brick = mk(48, 24, (c) => {
    for (let r = 0; r < 2; r++) for (let k = -1; k < 3; k++) { const x = k * 24 + (r % 2) * 12, y = r * 12; c.fillStyle = R() < 0.35 ? 'rgba(255,255,255,0.06)' : R() < 0.5 ? 'rgba(0,0,0,0.14)' : 'rgba(120,50,40,0.08)'; c.fillRect(x + 1, y + 1, 22, 10); }
    c.fillStyle = 'rgba(0,0,0,0.38)'; c.fillRect(0, 11, 48, 1.5); c.fillRect(0, 23, 48, 1.5);
    for (const [x, y] of [[0, 0], [24, 0], [12, 12], [36, 12]]) c.fillRect(x, y, 1.5, 12);
  });
  TEX.pAsphalt = mainCtx.createPattern(TEX.asphalt, 'repeat'); TEX.pSidewalk = mainCtx.createPattern(TEX.sidewalk, 'repeat');
}

// ---- buildings (detailed, cached to offscreen canvases) ----
const BS = 1.5;
function buildingSprite(b) {
  if (b.cv) return b.cv;
  const T = G.L.TOP, c = document.createElement('canvas'); c.width = Math.ceil((b.w + 16) * BS); c.height = Math.ceil((b.h + 24) * BS);
  const cc = c.getContext('2d');
  withCtx(cc, () => { cc.setTransform(BS, 0, 0, BS, (-b.x + 8) * BS, (-(T - b.h) + 20) * BS); drawBuildingDetail(b, cc.createPattern(TEX.brick, 'repeat')); });
  b.cv = c; return c;
}
function drawBuildingDetail(b, brick) {
  if (b.wall) { drawThemeWall(b); return; }
  const T = G.L.TOP, top = T - b.h, x = b.x, w = b.w, F = b.f;
  ctx.fillStyle = b.col; ctx.fillRect(x, top, w, b.h);
  if (F.brick) { ctx.fillStyle = brick; ctx.globalAlpha = 0.9; ctx.fillRect(x, top, w, b.h - 72); ctx.globalAlpha = 1; }
  else { ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let yy = top + 46; yy < T - 72; yy += 46) ctx.fillRect(x, yy - 2, w, 2); }
  const g = ctx.createLinearGradient(0, top, 0, T); g.addColorStop(0, 'rgba(255,255,255,0.05)'); g.addColorStop(0.6, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.38)'); ctx.fillStyle = g; ctx.fillRect(x, top, w, b.h);
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x, top, 7, b.h); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + w - 7, top, 7, b.h);
  // cornice
  ctx.fillStyle = shade(b.col, 28); ctx.fillRect(x - 6, top - 14, w + 12, 8); ctx.fillStyle = shade(b.col, 10); ctx.fillRect(x - 4, top - 6, w + 8, 7);
  ctx.fillStyle = shade(b.col, -20); for (let dx = x; dx < x + w; dx += 10) ctx.fillRect(dx, top + 1, 5, 4);
  if (F.tank) { ctx.fillStyle = '#2a1e1a'; ctx.fillRect(x + w * 0.6, top - 50, 34, 36); ctx.fillStyle = '#3a2a22'; ctx.beginPath(); ctx.moveTo(x + w * 0.6 - 4, top - 50); ctx.lineTo(x + w * 0.6 + 17, top - 64); ctx.lineTo(x + w * 0.6 + 38, top - 50); ctx.fill(); ctx.fillStyle = '#1a1210'; ctx.fillRect(x + w * 0.6 + 4, top - 14, 3, 10); ctx.fillRect(x + w * 0.6 + 27, top - 14, 3, 10); }
  // windows
  const rows = Math.floor((b.h - 100) / 46), cols = Math.floor((w - 30) / 52);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = hash(b.seed + r * 7 + c), wx = x + 22 + c * 52, wy = top + 26 + r * 46;
    ctx.fillStyle = shade(b.col, -24); ctx.fillRect(wx - 3, wy - 3, 28, 34);
    ctx.fillStyle = shade(b.col, 30); ctx.fillRect(wx - 5, wy + 28, 32, 4); ctx.fillStyle = shade(b.col, 14); ctx.fillRect(wx - 4, wy - 7, 30, 4);
    if (k > 0.8) { const lg = ctx.createLinearGradient(0, wy, 0, wy + 28); lg.addColorStop(0, '#f0c070'); lg.addColorStop(1, '#a86a30'); ctx.fillStyle = lg; ctx.fillRect(wx, wy, 22, 28); ctx.fillStyle = 'rgba(80,30,20,0.55)'; ctx.fillRect(wx, wy, 6, 28); ctx.fillRect(wx + 16, wy, 6, 28); if (hash(b.seed + r + c * 3) > 0.6) { ctx.fillStyle = 'rgba(20,10,10,0.75)'; circle(wx + 11, wy + 13, 4); ctx.fillRect(wx + 6, wy + 17, 10, 11); } }
    else if (k > 0.74) { ctx.fillStyle = '#5a3a20'; ctx.fillRect(wx, wy, 22, 28); ctx.fillStyle = '#7a5530'; ctx.save(); ctx.translate(wx + 11, wy + 14); ctx.rotate(0.5); ctx.fillRect(-15, -3, 30, 6); ctx.rotate(-1); ctx.fillRect(-15, -3, 30, 6); ctx.restore(); }
    else { const lg = ctx.createLinearGradient(wx, wy, wx + 22, wy + 28); lg.addColorStop(0, '#1a1824'); lg.addColorStop(1, '#08060c'); ctx.fillStyle = lg; ctx.fillRect(wx, wy, 22, 28); ctx.fillStyle = 'rgba(160,170,210,0.1)'; ctx.beginPath(); ctx.moveTo(wx + 2, wy + 14); ctx.lineTo(wx + 12, wy + 2); ctx.lineTo(wx + 17, wy + 2); ctx.lineTo(wx + 2, wy + 20); ctx.fill();
      if (k < 0.12) { ctx.strokeStyle = 'rgba(220,220,230,0.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(wx + 11, wy + 12); ctx.lineTo(wx + 2, wy + 4); ctx.moveTo(wx + 11, wy + 12); ctx.lineTo(wx + 20, wy + 6); ctx.moveTo(wx + 11, wy + 12); ctx.lineTo(wx + 8, wy + 27); ctx.stroke(); } }
    ctx.fillStyle = shade(b.col, -30); ctx.fillRect(wx + 10, wy, 2, 28); ctx.fillRect(wx, wy + 13, 22, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fillRect(wx + 3, wy + 32, 3, 14);
    if (F.ac.includes(r * 10 + c)) { ctx.fillStyle = '#6a6a70'; ctx.fillRect(wx + 2, wy + 22, 18, 11); ctx.fillStyle = '#4a4a50'; for (let i = 0; i < 4; i++) ctx.fillRect(wx + 4, wy + 24 + i * 2.2, 14, 1); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(wx + 8, wy + 33, 2, 10); }
  }
  // fire escape
  if (F.fe !== null && rows > 1) {
    const fx = x + 22 + F.fe * 52 - 20; ctx.strokeStyle = '#120c10'; ctx.fillStyle = '#16100f';
    for (let r = 0; r < rows; r++) { const py = top + 26 + r * 46 + 31; ctx.fillRect(fx, py, 64, 4); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(fx, py - 12); ctx.lineTo(fx + 64, py - 12); for (let k = 0; k <= 64; k += 8) { ctx.moveTo(fx + k, py); ctx.lineTo(fx + k, py - 12); } ctx.stroke();
      if (r < rows - 1) { ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx + 6, py + 46); ctx.lineTo(fx + 56, py + 4); ctx.stroke(); ctx.lineWidth = 1; for (let k = 1; k < 6; k++) { const sx = fx + 6 + k * 8.3, sy = py + 46 - k * 7; ctx.beginPath(); ctx.moveTo(sx - 3, sy); ctx.lineTo(sx + 4, sy); ctx.stroke(); } } }
  }
  // street level
  ctx.fillStyle = shade(b.col, -30); ctx.fillRect(x, T - 72, w, 72);
  ctx.fillStyle = shade(b.col, 18); ctx.fillRect(x, T - 74, w, 4);
  if (F.shop) {
    const sx = x + 12, sw = Math.min(w - 24, Math.max(60, b.door - x - 22)); if (sw > 40) {
      const lg = ctx.createLinearGradient(0, T - 62, 0, T - 8); lg.addColorStop(0, F.shopLit ? 'rgba(255,200,120,0.55)' : 'rgba(40,50,70,0.8)'); lg.addColorStop(1, F.shopLit ? 'rgba(160,90,40,0.6)' : 'rgba(10,10,20,0.9)'); ctx.fillStyle = lg; ctx.fillRect(sx, T - 62, sw, 52);
      ctx.fillStyle = shade(b.col, -40); for (let mx = sx; mx <= sx + sw; mx += sw / 3) ctx.fillRect(mx - 1, T - 62, 3, 52); ctx.fillRect(sx, T - 12, sw, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.moveTo(sx + 6, T - 14); ctx.lineTo(sx + 30, T - 60); ctx.lineTo(sx + 40, T - 60); ctx.lineTo(sx + 16, T - 14); ctx.fill();
      if (F.grate) { ctx.fillStyle = 'rgba(70,70,80,0.85)'; ctx.fillRect(sx, T - 62, sw, 52 * F.grate); ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let gy = T - 62; gy < T - 62 + 52 * F.grate; gy += 4) ctx.fillRect(sx, gy, sw, 1.2); }
    }
  }
  if (F.awn) {
    const ax = x + 6, aw = w - 12, ay = T - 92;
    for (let i = 0; i * 14 < aw; i++) { ctx.fillStyle = i % 2 ? '#e8e0d0' : F.awn; ctx.fillRect(ax + i * 14, ay, Math.min(14, aw - i * 14), 16); }
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(ax, ay + 10, aw, 6);
    for (let i = 0; i * 14 < aw; i++) { ctx.fillStyle = i % 2 ? '#c8c0b0' : shade(F.awn, -30); ctx.beginPath(); ctx.arc(ax + i * 14 + 7, ay + 16, 7, 0, Math.PI); ctx.fill(); }
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(ax, ay + 23, aw, 8);
  }
  ctx.fillStyle = '#060406'; ctx.fillRect(b.door, T - 60, 34, 60); ctx.fillStyle = '#1a1214'; ctx.fillRect(b.door + 3, T - 57, 13, 57); ctx.fillStyle = shade(b.col, 30); ctx.fillRect(b.door - 4, T - 64, 42, 5); ctx.fillRect(b.door - 4, T - 4, 42, 4);
  if (F.graf) { ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.globalAlpha = 0.75; const R = rng(Math.floor(b.seed * 1000)); for (let i = 0; i < 3; i++) { ctx.strokeStyle = F.graf[i % F.graf.length]; let gx = x + 14 + R() * Math.max(10, w - 90), gy = T - 40 + R() * 20; ctx.beginPath(); ctx.moveTo(gx, gy); for (let k = 0; k < 4; k++) { ctx.quadraticCurveTo(gx + 8 + R() * 10, gy - 14 - R() * 10, gx + 14 + R() * 8, gy + R() * 4 - 2); gx += 16; } ctx.stroke(); } ctx.globalAlpha = 1; }
  if (b.sign) { ctx.fillStyle = '#0c080a'; ctx.fillRect(b.x + 20, T - 100, Math.min(b.w - 40, b.sign[0].length * 15 + 20), 28); ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.strokeRect(b.x + 20, T - 100, Math.min(b.w - 40, b.sign[0].length * 15 + 20), 28); }
  for (let i = 0; i < 4; i++) { const sx = x + hash(b.seed + i) * w; ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(sx, top + 10, 2 + hash(i) * 3, b.h * 0.5 * hash(b.seed * i)); }
}
function drawBuilding(b) { if (G.L.ch && chWall(b)) return; const T = G.L.TOP; ctx.drawImage(buildingSprite(b), b.x - 8, T - b.h - 20, b.w + 16, b.h + 24); }

// ---- ground ----
/* v49: chapters 5-8 have their own floor and back wall (sprites/ground/) */
const CHIMG = {};
function chImg(k) { let im = CHIMG[k]; if (!im) { im = CHIMG[k] = new Image(); im.src = 'sprites/ground/' + k + '.webp?v=2'; } return im.complete && im.naturalWidth ? im : null; }
function chLoad(k) { chImg(k); const im = CHIMG[k]; return im.complete ? Promise.resolve() : new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }); } // v69.4: a level waits for its ground/wall art, so the old floor never shows for a moment
let chPat = null, chPatK = '';
/* v54: soft round sprites drawn once and reused (gradients made every frame were slow in chapters 5-8) */
const softSpr = {}; function softDot(c0) { let cv = softSpr[c0]; if (cv) return cv; cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, c0); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return softSpr[c0] = cv; }
const liteNow = () => !!(G.lite || Cfg.lite || !Cfg.hq);
function chFloorDark(x0, x1) { const L = G.L; ctx.fillStyle = '#050407'; ctx.fillRect(x0, -400, x1 - x0, L.TOP + 400); ctx.fillStyle = '#060508'; ctx.fillRect(x0, L.BOT + 20, x1 - x0, 300); }
function chFloorStatic(x0, x1, pat, block) { // the parts of a chapter 5-8 floor that never change
  const L = G.L; if (!block) chFloorDark(x0, x1);
  ctx.fillStyle = pat; ctx.fillRect(x0, L.TOP, x1 - x0, L.BOT - L.TOP + 30);
  { const T = L.TOP, B = L.BOT + 30, S = 256, dk = softDot('rgba(0,0,0,0.55)'), lt = softDot('rgba(255,236,210,0.16)'); ctx.save(); ctx.beginPath(); ctx.rect(x0, T, x1 - x0, B - T); ctx.clip(); // v69.10: breaks up the repeating floor tile
    for (let i = Math.floor(x0 / S) - 1; i <= Math.ceil(x1 / S); i++) for (let j = Math.floor(T / S); j <= Math.ceil(B / S); j++) for (let n = 0; n < 3; n++) { const h = hash(i * 12.99 + j * 78.23 + n * 37.7), h2 = hash(i * 3.71 + j * 9.13 + n * 5.31), h3 = hash(i * 1.37 + j * 2.93 + n * 11.1);
      const x = i * S + h * S, y = j * S + h2 * S, rx = 60 + h3 * 120, ry = rx * (0.4 + h * 0.3); ctx.globalAlpha = n === 2 ? 0.5 + h2 * 0.4 : 0.3 + h2 * 0.35; ctx.drawImage(n === 2 ? lt : dk, x - rx, y - ry, rx * 2, ry * 2); }
    ctx.restore(); }
  gdDraw(x0, x1);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x0, L.TOP, x1 - x0, 16); if (!block) { ctx.fillStyle = '#060508'; ctx.fillRect(x0, L.BOT + 20, x1 - x0, 300); }
  for (const l of litter) { if (l.x < x0 - 80 || l.x > x1 + 80 || l.t === 'skid' || l.t === 'tire' || l.t === 'weed') continue; drawLitter(l); }
  { const pd = softDot(pudLook()[0]); for (const p of puddles) { if (p.gd || p.x < x0 - 100 || p.x > x1 + 100) continue; ctx.drawImage(pd, p.x - p.rx, p.y - p.ry, p.rx * 2, p.ry * 2); } } // v54: cached puddle
}
/* v62: the floor (and in chapters 5-8 the back wall) is painted once into blocks CK.W wide just before they come on screen,
   then only slid. Moving things (blood, oil, bodies, traps, fire, the moon, rain, light) are still drawn live on top.
   1 new block is prepared per frame ahead of the camera, blocks more than 1 away are thrown away: loading is the same, memory stays small. */
const CHUNK_ON = { streets: 1, metro: 1, lab: 1, crypt: 1, mall: 1, harbor: 1, carnival: 1, hive: 1 };
const CK = { W: 480, map: new Map(), L: null, lit: null, k: 0, off: false, used: {} };
const ckOn = () => !!(G.L && !CK.off && CHUNK_ON[G.L.ch || G.L.theme] && G.state !== 'menu' && ctx === mainCtx);
function ckBuild(kind, i) {
  const L = G.L, W = CK.W, k = CK.k, pad = 2, xa = i * W - pad, xb = (i + 1) * W + pad;
  const ya = kind === 'w' ? L.TOP + 8 - 300 : L.TOP - 1, yb = kind === 'w' ? L.TOP + 8 : kind === 'f' ? L.BOT + 21 : L.BOT + 90;
  const cv = document.createElement('canvas'); cv.width = Math.ceil((xb - xa) * k); cv.height = Math.ceil((yb - ya) * k);
  const c2 = cv.getContext('2d'), sv = ctx; ctx = c2;
  try { ctx.setTransform(k, 0, 0, k, -xa * k, -ya * k);
    if (kind === 'f') chFloorStatic(xa - 60, xb + 60, ctx.createPattern(chImg(L.ch), 'repeat'), true);
    else if (kind === 'g') { if (L.theme === 'streets') streetsStatic(xa - 60, xb + 60); else themedStatic(xa - 60, xb + 60); }
    else for (const b of buildings) if (ckWallB(b) && b.x + b.w > xa && b.x < xb) chWall(b);
  } finally { ctx = sv; }
  return { cv, xa, ya, w: xb - xa, h: yb - ya };
}
const ckWallB = b => !b.safe && !b.hide && !!chImg(G.L.ch + '_wall');
function ckDraw(kind) {
  const k = Math.min(2, DPR * SCALE), wl = !!(G.L.ch && chImg(G.L.ch + '_wall'));
  if (CK.L !== G.L || CK.lit !== litter || CK.k !== k || CK.wl !== wl) { CK.map.clear(); CK.L = G.L; CK.lit = litter; CK.k = k; CK.wl = wl; }
  const W = CK.W, i0 = Math.floor((G.cam.x - 20) / W), i1 = Math.floor((G.cam.x + VW + 20) / W); CK.used[kind] = [i0, i1];
  for (let i = i0; i <= i1; i++) { const key = kind + i; let B = CK.map.get(key); if (!B) { B = ckBuild(kind, i); CK.map.set(key, B); } ctx.drawImage(B.cv, B.xa, B.ya, B.w, B.h); }
}
function ckIdle() { // once a frame: prepare 1 block ahead, drop far ones
  const U = CK.used; CK.used = {}; const kinds = Object.keys(U); if (!kinds.length) return;
  for (const kd of kinds) { const [i0, i1] = U[kd]; for (const j of [i1 + 1, i0 - 1]) if (j >= 0 && !CK.map.has(kd + j)) { CK.map.set(kd + j, ckBuild(kd, j)); return; } }
  for (const key of [...CK.map.keys()]) { const R = U[key[0]], j = +key.slice(1); if (!R || j < R[0] - 1 || j > R[1] + 1) CK.map.delete(key); }
}
/* v69.10: puddles look different per chapter (slush on snow, mud at the fort, scorch at the carnival...) */
const PUD_LOOK = { snow: ['rgba(175,190,215,0.5)', null], army: ['rgba(62,42,22,0.62)', 'rgba(120,90,50,0.12)'], harbor: ['rgba(14,10,8,0.42)', 'rgba(80,100,130,0.1)'], carnival: ['rgba(26,14,10,0.5)', null], highway: ['rgba(22,18,16,0.5)', 'rgba(110,90,160,0.1)'], hive: ['rgba(60,70,10,0.45)', 'rgba(160,190,40,0.1)'] };
const pudLook = () => PUD_LOOK[G.L && G.L.ch] || ['rgba(30,40,50,0.5)', 'rgba(90,110,170,0.14)'];
/* v69.10: GROUND DETAILS - one sheet of 12 painted floor details per chapter (sprites/gd/<ch>.webp).
   Row 1 (0-3) everyday, everywhere · row 2 (4-7) battle damage, more in later sublevels · row 3 (8-11) rare, more in special stages.
   Painted into the cached floor blocks (no cost per frame). Oil sheets dress the burnable oil spills; harbor water patches are where Divers climb out. */
const GD_META = {"streets":[[0,0,150,132],[152,0,150,146],[304,0,150,125],[456,0,150,137],[0,148,150,118],[152,148,140,150],[294,148,150,110],[446,148,150,122],[0,300,150,133],[152,300,150,133],[304,300,150,110],[456,300,150,118]],"metro":[[0,0,150,141],[152,0,150,111],[304,0,150,104],[456,0,150,136],[0,143,150,107],[152,143,150,100],[304,143,150,115],[456,143,150,120],[0,265,150,120],[152,265,150,150],[304,265,150,105],[456,265,150,146]],"lab":[[0,0,150,100],[152,0,150,125],[304,0,150,112],[456,0,150,123],[0,127,150,128],[152,127,150,128],[304,127,150,115],[456,127,150,133],[0,262,150,121],[152,262,150,135],[304,262,150,118],[456,262,150,130]],"crypt":[[0,0,150,119],[152,0,150,125],[304,0,150,121],[456,0,150,117],[0,127,150,111],[152,127,150,134],[304,127,150,99],[456,127,150,107],[0,263,150,136],[152,263,150,113],[304,263,150,128],[456,263,150,125]],"mall":[[0,0,150,116],[152,0,150,114],[304,0,150,116],[456,0,150,101],[0,118,150,118],[152,118,150,113],[304,118,150,128],[456,118,150,114],[0,248,150,122],[152,248,150,111],[304,248,150,120],[456,248,150,111]],"harbor":[[0,0,150,111],[152,0,150,126],[304,0,150,114],[456,0,150,116],[0,128,150,110],[152,128,150,116],[304,128,150,102],[456,128,150,112],[0,246,150,121],[152,246,142,150],[296,246,150,127],[448,246,150,115]],"carnival":[[0,0,150,116],[152,0,150,119],[304,0,150,115],[456,0,150,126],[0,128,150,110],[152,128,150,102],[304,128,150,122],[456,128,150,126],[0,256,150,105],[152,256,150,113],[304,256,150,138],[456,256,150,112]],"hive":[[0,0,150,112],[152,0,150,115],[304,0,150,125],[456,0,150,121],[0,127,150,117],[152,127,150,115],[304,127,150,112],[456,127,150,114],[0,246,150,132],[152,246,150,136],[304,246,150,124],[456,246,150,120]],"highway":[[0,0,150,102],[152,0,150,109],[304,0,150,117],[456,0,150,117],[0,119,150,116],[152,119,150,115],[304,119,150,113],[456,119,150,99],[0,237,150,87],[152,237,150,112],[304,237,150,126],[456,237,150,116]],"snow":[[0,0,150,112],[152,0,150,115],[304,0,150,132],[456,0,150,123],[0,134,150,112],[152,134,150,116],[304,134,150,110],[456,134,150,106],[0,252,150,125],[152,252,150,128],[304,252,150,147],[456,252,150,124]],"army":[[0,0,150,105],[152,0,150,115],[304,0,150,92],[456,0,150,116],[0,118,150,115],[152,118,150,115],[304,118,150,111],[456,118,150,108],[0,235,147,150],[149,235,150,113],[301,235,150,118],[453,235,150,115]],"zero":[[0,0,150,120],[152,0,150,115],[304,0,150,121],[456,0,150,143],[0,145,150,118],[152,145,150,120],[304,145,150,125],[456,145,150,122],[0,272,150,125],[152,272,150,129],[304,272,150,131],[456,272,150,122]]};
const GD_OIL = { metro: 10, highway: 0, harbor: 6 }, GD_WATER = { harbor: [4, 11] }, GD_FLAT = { mall: [0], metro: [7, 9], highway: [9, 10], streets: [9] };
const GDIMG = {}; let gdList = [];
function gdImg(ch) { let im = GDIMG[ch]; if (!im) { if (!GD_META[ch]) return null; im = GDIMG[ch] = new Image(); im.onload = () => { CK.map.clear(); }; im.src = 'sprites/gd/' + ch + '.webp'; } return im.complete && im.naturalWidth ? im : null; }
function gdBuild() {
  gdList = []; const L = G.L, ch = L && L.ch; if (!ch || !GD_META[ch] || G.mode === 'raid' || G.mode === 'training') return; gdImg(ch);
  const sub = G.mode === 'campaign' ? Math.max(0, subOf()) : 3, kd = G.mode === 'campaign' ? kindOf() : 0, special = kd === 1 || kd === 3 || kd === 4 || (G.mode === 'campaign' && !!stageMod(G.levelIdx, sub));
  const R = rng((G.levelIdx || 0) * 977 + sub * 131 + 17), W = L.W, top = L.TOP + 34, bot = L.BOT - 22, oil = GD_OIL[ch], water = GD_WATER[ch] || [];
  const pool = (a, b) => { const o = []; for (let i = a; i <= b; i++) if (i !== oil) o.push(i); return o; };
  const want = [[pool(0, 3), Math.round(W / 210), 54, 76], [pool(4, 7), Math.round(W / 1100 * (1 + sub * 0.45)), 60, 88], [pool(8, 11), 3 + (special ? 5 : 0), 50, 70]];
  const seed = (G.levelIdx || 0) * 977 + sub * 131 + 17;
  want.forEach(([ids, n, s0, s1], row) => { for (let k = 0; k < n; k++) { const Q = rng(seed + row * 7919 + k * 104729); for (let t = 0; t < 14; t++) { // each slot has its own dice, so one blocked spot never reshuffles the rest
    const id = ids[Math.floor(Q() * ids.length)], x = 160 + Q() * (W - 320), y = top + Q() * (bot - top), f = GD_META[ch][id], sz = s0 + Q() * (s1 - s0), sc = sz / Math.max(f[2], f[3]), w = f[2] * sc, h = f[3] * sc * ((GD_FLAT[ch] || []).includes(id) ? 0.72 : 0.86);
    if (obstacles.some(o => x + w * 0.45 > o.x && x - w * 0.45 < o.x + o.w && y + h * 0.45 > o.y - (o.h || 40) && y - h * 0.45 < o.y + o.d + 6)) continue; // also keep clear of the part of the prop drawn above its footprint
    if (gdList.some(d => Math.abs(d.x - x) < (d.w + w) * 0.42 && Math.abs(d.y - y) < (d.h + h) * 0.42)) continue;
    const d = { id, x, y, w, h, fl: Q() < 0.5 ? -1 : 1 }; gdList.push(d);
    if (water.includes(id)) puddles.push({ x, y, rx: w * 0.4, ry: h * 0.4, gd: true }); break; } } });
  if (oil !== undefined && !oils.length) for (let k = 0; k < 2; k++) for (let t = 0; t < 20; t++) { // a painted oil spill that burns (only where the chapter has none)
    const x = 600 + R() * (L.ARENA - 1100), y = top + 40 + R() * (bot - top - 80), rx = 46 + R() * 14, ry = rx * 0.42;
    if (obstacles.some(o => x + rx > o.x - 20 && x - rx < o.x + o.w + 20 && y + ry > o.y - 20 && y - ry < o.y + o.d + 20) || oils.some(o => Math.abs(o.x - x) < 500)) continue; oils.push({ x, y, rx, ry }); break; }
  gdList.sort((a, b) => a.y - b.y);
}
function gdDraw(x0, x1) { const ch = G.L && G.L.ch, im = ch && gdImg(ch); if (!im || !gdList.length) return; const F = GD_META[ch]; ctx.globalAlpha = 0.9;
  for (const d of gdList) { if (d.x + d.w < x0 || d.x - d.w > x1) continue; const f = F[d.id]; if (d.fl < 0) { ctx.save(); ctx.translate(d.x, d.y); ctx.scale(-1, 1); ctx.drawImage(im, f[0], f[1], f[2], f[3], -d.w / 2, -d.h / 2, d.w, d.h); ctx.restore(); } else ctx.drawImage(im, f[0], f[1], f[2], f[3], d.x - d.w / 2, d.y - d.h / 2, d.w, d.h); } ctx.globalAlpha = 1; }
function drawOil(o) { // v69.10: soft spill whose look fits the chapter (oil on roads, mud at the fort, slush on snow, tar at the docks)
  { const ch0 = G.L && G.L.ch, oi = GD_OIL[ch0], im = oi !== undefined && gdImg(ch0); if (im) { const f = GD_META[ch0][oi]; ctx.save(); if (o.burn) ctx.filter = 'brightness(0.35) saturate(0.4)'; ctx.drawImage(im, f[0], f[1], f[2], f[3], o.x - o.rx * 1.08, o.y - o.ry * 1.25, o.rx * 2.16, o.ry * 2.5); ctx.restore(); return; } }
  const ch = G.L && G.L.ch, oc = { army: '58,40,22', harbor: '22,15,10', carnival: '34,18,10', snow: '60,70,88', hive: '48,56,12' }[ch] || '14,14,18', a0 = ch === 'snow' ? 0.42 : 0.6, g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.rx);
  if (o.burn) { g.addColorStop(0, 'rgba(20,10,8,0.7)'); g.addColorStop(0.7, 'rgba(30,14,8,0.4)'); g.addColorStop(1, 'rgba(30,14,8,0)'); ctx.fillStyle = g; ellipse(o.x, o.y, o.rx, o.ry); return; }
  g.addColorStop(0, `rgba(${oc},${a0})`); g.addColorStop(0.6, `rgba(${oc},${a0 * 0.6})`); g.addColorStop(1, `rgba(${oc},0)`); ctx.fillStyle = g; ellipse(o.x, o.y, o.rx, o.ry);
  ctx.fillStyle = `rgba(${oc},${a0 * 0.35})`; ellipse(o.x + o.rx * 0.35, o.y + o.ry * 0.25, o.rx * 0.42, o.ry * 0.45); ellipse(o.x - o.rx * 0.4, o.y - o.ry * 0.15, o.rx * 0.34, o.ry * 0.4);
  if (!oc.startsWith('14,')) return; // only real oil gets the rainbow sheen
  const gg = ctx.createLinearGradient(o.x - o.rx, 0, o.x + o.rx, 0); gg.addColorStop(0, 'rgba(140,60,220,0.14)'); gg.addColorStop(0.5, 'rgba(40,180,200,0.12)'); gg.addColorStop(1, 'rgba(220,190,60,0.12)'); ctx.fillStyle = gg; ellipse(o.x - o.rx * 0.15, o.y - o.ry * 0.15, o.rx * 0.45, o.ry * 0.3); }
function drawGroundCh() {
  const L = G.L, im = chImg(L.ch); if (!im) return false; if (chPatK !== L.ch) { chPat = ctx.createPattern(im, 'repeat'); chPatK = L.ch; }
  const x0 = Math.floor(G.cam.x / 60) * 60 - 60, x1 = G.cam.x + VW + 60;
  if (ckOn()) { chFloorDark(x0, x1); ckDraw('f'); } else chFloorStatic(x0, x1, chPat);
  for (const d of decals) { if (d.x < x0 - 50 || d.x > x1 + 50) continue; if (d.crack) { ctx.strokeStyle = d.c; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k < 4; k++) { const a = d.a + k * 1.6; ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + Math.cos(a) * d.r * 2, d.y + Math.sin(a) * d.r); } ctx.stroke(); } else { ctx.fillStyle = d.c; ellipse(d.x, d.y, d.r, d.r * 0.55); } }
  for (const o of oils) drawOil(o);
  for (const t of traps) { if (t.x < x0 - 80 || t.x > x1 + 80) continue; drawTrap(t); }
  for (const a of acids) { const g = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, a.r); g.addColorStop(0, `rgba(170,255,60,${Math.min(0.8, a.life / 120)})`); g.addColorStop(1, 'rgba(90,180,20,0)'); ctx.fillStyle = g; ellipse(a.x, a.y, a.r, a.r * 0.55); }
  for (const f of fires) { ctx.fillStyle = 'rgba(15,6,0,0.6)'; ellipse(f.x, f.y, f.r, f.r * 0.6); }
  for (const c of corpses) if (c.x > x0 - 60 && c.x < x1 + 60) drawCorpse(c);
  return true;
}
function chWall(b) { const im = G.L.ch && chImg(G.L.ch + '_wall'); if (!im || b.safe || b.hide) return false; const T = G.L.TOP, H = 300, s = H / im.naturalHeight, tw = im.naturalWidth * s; let x = b.x; const x1 = b.x + b.w;
  if (!(tw > 1)) return false; let n = 0; // v53: FREEZE FIX. A rounding error could make the next strip 0 px wide and the loop never ended (chapters 5-8 froze mid-level)
  while (x < x1 - 0.5 && n++ < 64) { let off = ((x % tw) + tw) % tw; if (tw - off < 0.5) off = 0; const w = Math.max(0.5, Math.min(x1 - x, tw - off)); ctx.drawImage(im, off / s, 0, Math.max(1, w / s), im.naturalHeight, x, T + 8 - H, w, H); x += w; } return true; }
function streetsStatic(x0, x1) { // v62: the parts of a street floor that never change
  const L = G.L;
  ctx.fillStyle = TEX.pSidewalk; ctx.fillRect(x0, L.TOP, x1 - x0, L.ROAD[0] - L.TOP); ctx.fillRect(x0, L.ROAD[1], x1 - x0, L.BOT - L.ROAD[1] + 30);
  ctx.fillStyle = TEX.pAsphalt; ctx.fillRect(x0, L.ROAD[0], x1 - x0, L.ROAD[1] - L.ROAD[0]);
  const ag = ctx.createLinearGradient(0, L.ROAD[0], 0, L.ROAD[1]); ag.addColorStop(0, 'rgba(0,0,0,0.35)'); ag.addColorStop(0.15, 'rgba(0,0,0,0)'); ag.addColorStop(0.85, 'rgba(0,0,0,0)'); ag.addColorStop(1, 'rgba(0,0,0,0.25)'); ctx.fillStyle = ag; ctx.fillRect(x0, L.ROAD[0], x1 - x0, L.ROAD[1] - L.ROAD[0]);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x0, L.TOP, x1 - x0, 14);
  ctx.fillStyle = '#121014'; ctx.fillRect(x0, L.BOT + 20, x1 - x0, 300);
  // curbs with a real lip
  ctx.fillStyle = '#5a5458'; ctx.fillRect(x0, L.ROAD[0] - 8, x1 - x0, 4); ctx.fillStyle = '#3a3438'; ctx.fillRect(x0, L.ROAD[0] - 4, x1 - x0, 7); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x0, L.ROAD[0] + 3, x1 - x0, 5);
  ctx.fillStyle = '#5e585c'; ctx.fillRect(x0, L.ROAD[1], x1 - x0, 5); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x0, L.ROAD[1] - 3, x1 - x0, 3);
  ctx.fillStyle = '#4a4448'; for (let x = Math.floor(x0 / 600) * 600 + 200; x < x1; x += 600) { ctx.fillStyle = '#0c0a0c'; ctx.fillRect(x, L.ROAD[0] - 6, 40, 10); ctx.fillStyle = '#2a262a'; for (let k = 0; k < 5; k++) ctx.fillRect(x + 4 + k * 7, L.ROAD[0] - 5, 3, 8); }
  // lane markings, worn
  ctx.fillStyle = 'rgba(225,225,225,0.16)'; ctx.fillRect(x0, L.ROAD[0] + 18, x1 - x0, 3); ctx.fillRect(x0, L.ROAD[1] - 21, x1 - x0, 3);
  const mid = (L.ROAD[0] + L.ROAD[1]) / 2; for (let x = Math.floor(x0 / 140) * 140; x < x1; x += 140) { ctx.fillStyle = 'rgba(210,170,60,0.55)'; ctx.fillRect(x, mid - 2, 70, 4); ctx.fillStyle = 'rgba(30,25,25,0.6)'; ctx.fillRect(x + 20 + hash(x) * 30, mid - 2, 8 + hash(x + 1) * 10, 4); }
  for (const m of manholes) { if (m.x < x0 - 30 || m.x > x1 + 30) continue; const sx = m.x, sy = m.y;
    { ctx.fillStyle = '#121014'; ellipse(sx, sy, 20, 12); ctx.strokeStyle = '#38343a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(sx, sy, 16, 9, 0, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#2a262c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx - 12, sy); ctx.lineTo(sx + 12, sy); ctx.moveTo(sx, sy - 7); ctx.lineTo(sx, sy + 7); ctx.stroke(); } }
  const zx = L.ARENA + 60; if (zx > x0 - 200 && zx < x1) { ctx.fillStyle = 'rgba(225,225,225,0.22)'; for (let y = L.ROAD[0] + 10; y < L.ROAD[1] - 10; y += 34) ctx.fillRect(zx, y, 90, 18); }
  for (const l of litter) { if (l.x < x0 - 80 || l.x > x1 + 80) continue; drawLitter(l); }
  for (const p of puddles) { if (p.gd || p.x < x0 - 100 || p.x > x1 + 100) continue; const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.rx); g.addColorStop(0, 'rgba(34,40,66,0.5)'); g.addColorStop(0.8, 'rgba(22,26,44,0.35)'); g.addColorStop(1, 'rgba(10,10,20,0)'); ctx.fillStyle = g; ellipse(p.x, p.y, p.rx, p.ry); }
}
function drawGround() {
  if (G.L.ch && drawGroundCh()) return;
  if (G.L.theme !== 'streets') { drawGroundThemed(); return; }
  const L = G.L, x0 = Math.floor(G.cam.x / 60) * 60 - 60, x1 = G.cam.x + VW + 60;
  const sky = ctx.createLinearGradient(0, -400, 0, L.TOP); sky.addColorStop(0, '#07040f'); sky.addColorStop(0.7, '#1e0c24'); sky.addColorStop(1, '#3a1430'); ctx.fillStyle = sky; ctx.fillRect(x0, -400, x1 - x0, L.TOP + 400);
  const mx = G.cam.x * 0.9 + VW * 0.8; ctx.globalCompositeOperation = 'lighter'; glow(mx, -150, 120, 'rgba(255,80,100,0.25)'); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#e05a6a'; circle(mx, -150, 40); ctx.fillStyle = 'rgba(120,20,40,0.5)'; circle(mx - 12, -158, 8); circle(mx + 14, -140, 11);
  if (ckOn()) ckDraw('g'); else streetsStatic(x0, x1);
  for (const d of decals) { if (d.x < x0 - 50 || d.x > x1 + 50) continue; if (d.crack) { ctx.strokeStyle = d.c; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k < 4; k++) { const a = d.a + k * 1.6; ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + Math.cos(a) * d.r * 2, d.y + Math.sin(a) * d.r); } ctx.stroke(); } else { ctx.fillStyle = d.c; ellipse(d.x, d.y, d.r, d.r * 0.55); } }
  for (const o of oils) drawOil(o);
  for (const a of acids) { const g = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, a.r); g.addColorStop(0, `rgba(170,255,60,${Math.min(0.8, a.life / 120)})`); g.addColorStop(1, 'rgba(90,180,20,0)'); ctx.fillStyle = g; ellipse(a.x, a.y, a.r, a.r * 0.55); }
  for (const f of fires) { ctx.fillStyle = 'rgba(15,6,0,0.6)'; ellipse(f.x, f.y, f.r, f.r * 0.6); }
  for (const c of corpses) if (c.x > x0 - 60 && c.x < x1 + 60) drawCorpse(c);
}
function drawLitter(l) {
  switch (l.t) {
    case 'glass': ctx.fillStyle = 'rgba(200,240,230,0.5)'; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(l.x + hash(l.x + i) * 14 - 7, l.y + hash(l.y + i) * 8 - 4); ctx.rotate(hash(i + l.x) * 6); ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(3, 2); ctx.lineTo(-2, 2); ctx.fill(); ctx.restore(); } break;
    case 'bones': ctx.fillStyle = '#d8d0b8'; ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.a); ctx.fillRect(-8, -1.5, 16, 3); circle(-8, -1.5, 2); circle(-8, 1.5, 2); circle(8, -1.5, 2); circle(8, 1.5, 2); ctx.restore(); break;
    case 'skull': ctx.fillStyle = '#d8d0b8'; circle(l.x, l.y - 4, 6); ctx.fillRect(l.x - 3, l.y, 6, 4); ctx.fillStyle = '#111'; circle(l.x - 2, l.y - 4, 1.5); circle(l.x + 2, l.y - 4, 1.5); break;
    case 'paper': ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.a); ctx.fillStyle = 'rgba(200,195,180,0.45)'; ctx.fillRect(-6, -4, 12, 8); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-4, -1, 8, 1); ctx.restore(); break;
    case 'can': ctx.fillStyle = l.c; ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.a); ctx.fillRect(-4, -2, 8, 4); ctx.fillStyle = '#ccc'; ctx.fillRect(3, -2, 1.5, 4); ctx.restore(); break;
    case 'skid': ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.quadraticCurveTo(l.x + 60, l.y + l.a * 30, l.x + 140, l.y + l.a * 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(l.x, l.y + 22); ctx.quadraticCurveTo(l.x + 60, l.y + 22 + l.a * 30, l.x + 140, l.y + 22 + l.a * 10); ctx.stroke(); break;
    case 'leaves': ctx.fillStyle = l.c; for (let i = 0; i < 5; i++) ellipse(l.x + hash(l.x + i) * 20 - 10, l.y + hash(l.y + i) * 10 - 5, 2.5, 1.5); break;
    case 'weed': ctx.strokeStyle = 'rgba(70,90,40,0.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(l.x, l.y); ctx.lineTo(l.x + i * 2.5, l.y - 6 - Math.abs(i)); } ctx.stroke(); break;
    case 'tire': ctx.fillStyle = '#0c0c0c'; ellipse(l.x, l.y, 12, 7); ctx.fillStyle = '#222'; ellipse(l.x, l.y, 5, 3); break;
    case 'bag': ctx.fillStyle = '#121214'; ellipse(l.x, l.y - 6, 12, 10); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ellipse(l.x - 4, l.y - 10, 4, 2); ctx.fillStyle = '#121214'; ctx.fillRect(l.x - 2, l.y - 18, 4, 4); break;
  }
}
function drawCorpse(c) {
  const k = Math.min(1, c.t / 12), a = c.life < 60 ? c.life / 60 : 1;
  if (!(SPR[c.type] && SPR[c.type].img && !Cfg.vecArt) && (!c.look || sprWait(c.type))) return;
  if (SPR[c.type] && SPR[c.type].img && !Cfg.vecArt) { const D = SPR[c.type].s.die, F = c.fly; if (F) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(c.x, c.y - 2, 14, 4, 0, 0, 7); ctx.fill(); } c._fi = F ? (SPR[c.type].s.hit || D)[0] : D[Math.min(D.length - 1, Math.floor(c.t / 7))]; drawSpr(c.type, c.x, c.y - (F ? F.h : 0), (c.d.s ? c.d.s * 0.88 : 0.88), c.face || 1, c._fi, { alpha: a, noShadow: !!F || c.t > 20, rot: F ? F.r : 0 }); return; }
  ctx.save(); ctx.globalAlpha = a; ctx.translate(c.x, c.y); ctx.scale(1, 0.62); ctx.rotate(-c.face * k * Math.PI / 2 * 0.92);
  drawHuman({ x: 0, y: 0, s: c.type === 'puker' ? 0.85 : 0.88, facing: c.face, walk: 0, moving: 0, look: c.look, zombie: true, fat: c.d.fat, pose: 'idle', mouthH: 3 });
  ctx.restore();
}
function drawCar(o) {
  const col = o.burning ? '#2a2220' : o.col, bh = 24, x = o.x, y = o.y, w = o.w, d = o.d;
  ctx.fillStyle = shade(col, -40); ctx.beginPath(); ctx.roundRect(x, y + d - bh - 2, w, bh + 2, 7); ctx.fill();
  const tg = ctx.createLinearGradient(0, y - bh, 0, y + d - bh); tg.addColorStop(0, shade(col, 30)); tg.addColorStop(1, shade(col, -5)); ctx.fillStyle = tg; ctx.beginPath(); ctx.roundRect(x, y - bh, w, d, 11); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + w * 0.2, y - bh + 4); ctx.lineTo(x + w * 0.2, y + d - bh - 4); ctx.moveTo(x + w * 0.8, y - bh + 4); ctx.lineTo(x + w * 0.8, y + d - bh - 4); ctx.stroke();
  // cabin
  const cx = x + w * 0.27, cw = w * 0.46, cy = y + 6 - bh - 16, cd = d - 12;
  ctx.fillStyle = shade(col, -18); ctx.beginPath(); ctx.roundRect(cx - 4, cy + cd - 2, cw + 8, 18, 5); ctx.fill();
  ctx.fillStyle = o.burning ? '#0e0a08' : '#0f1822'; ctx.beginPath(); ctx.roundRect(cx - 2, cy + cd, cw + 4, 14, 4); ctx.fill();
  ctx.fillStyle = shade(col, -18); ctx.fillRect(cx + cw / 2 - 2, cy + cd, 4, 14);
  ctx.fillStyle = shade(col, 12); ctx.beginPath(); ctx.roundRect(cx, cy, cw, cd, 7); ctx.fill();
  if (!o.burning) { ctx.fillStyle = '#16222e'; ctx.fillRect(cx - 9, cy + 2, 10, cd - 4); ctx.fillRect(cx + cw - 1, cy + 2, 8, cd - 4); ctx.fillStyle = 'rgba(190,220,255,0.18)'; ctx.fillRect(cx - 7, cy + 4, 3, cd - 8); ctx.beginPath(); ctx.moveTo(cx + 6, cy + cd + 12); ctx.lineTo(cx + 18, cy + cd + 2); ctx.lineTo(cx + 24, cy + cd + 2); ctx.lineTo(cx + 12, cy + cd + 12); ctx.fill();
    if (o.crack) { ctx.strokeStyle = 'rgba(230,230,240,0.5)'; ctx.lineWidth = 0.8; ctx.beginPath(); const qx = cx + cw * 0.7, qy = cy + cd + 6; for (let i = 0; i < 5; i++) { ctx.moveTo(qx, qy); ctx.lineTo(qx + Math.cos(i * 1.3) * 10, qy + Math.sin(i * 1.3) * 6); } ctx.stroke(); } }
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + w * 0.5, y + d - bh + 2); ctx.lineTo(x + w * 0.5, y + d - 5); ctx.moveTo(x + w * 0.27, y + d - bh + 2); ctx.lineTo(x + w * 0.27, y + d - 5); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x + w * 0.36, y + d - bh + 8, 8, 2); ctx.fillRect(x + w * 0.6, y + d - bh + 8, 8, 2);
  ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(x + 6, y + d - bh + 3, w - 12, 2);
  ctx.fillStyle = '#2a2a2e'; ctx.fillRect(x - 2, y + d - 9, 8, 6); ctx.fillRect(x + w - 6, y + d - 9, 8, 6);
  for (const wx of [x + 26, x + w - 26]) { ctx.fillStyle = '#060606'; ctx.beginPath(); ctx.arc(wx, y + d - 3, 13, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#111'; circle(wx, y + d - 1, 10); ctx.fillStyle = o.burning ? '#2a2a2a' : '#6a6a70'; circle(wx, y + d - 1, 4.5); ctx.fillStyle = '#333'; circle(wx, y + d - 1, 1.5); }
  ctx.fillStyle = o.burning ? '#222' : '#fff2c0'; ctx.beginPath(); ctx.roundRect(x + 1, y + d - bh + 3, 6, 6, 2); ctx.fill(); ctx.fillStyle = o.burning ? '#222' : '#b02020'; ctx.beginPath(); ctx.roundRect(x + w - 7, y + d - bh + 3, 6, 6, 2); ctx.fill();
  if (o.police) { ctx.fillStyle = '#e8e8ec'; ctx.fillRect(x + w * 0.27, y + d - bh + 2, w * 0.46, bh - 6); ctx.fillStyle = '#1c1e2a'; ctx.font = 'bold 8px Bebas Neue, Impact, sans-serif'; ctx.fillText('POLICE', x + w * 0.33, y + d - 10); const on = G.time % 20 < 10; ctx.fillStyle = on ? '#ff2a2a' : '#5a1010'; ctx.fillRect(cx + cw * 0.2, cy + cd / 2 - 3, cw * 0.3, 6); ctx.fillStyle = on ? '#10205a' : '#2a5aff'; ctx.fillRect(cx + cw * 0.5, cy + cd / 2 - 3, cw * 0.3, 6); }
  if (!o.burning && !o.police) { ctx.fillStyle = 'rgba(100,45,20,0.45)'; ctx.fillRect(x + w * hash(o.x), y + d - 14, 14, 6); ctx.fillRect(x + w * hash(o.x + 2) * 0.8, y - bh + d * 0.6, 10, 5); }
  else { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 10, y - bh + 6, w - 20, d - 12); }
}
/* v70.11: wall and gate pictures, three looks by wall level (wood 0-3, steel 4-7, fortress 8-12). The gate opens for heroes; a few nearby zombies can slip through with them */
const wallTier = o => (o.lvl || 0) >= 8 ? 2 : (o.lvl || 0) >= 4 ? 1 : 0;
function wallImg(k, x, y, w, h, flash) { if (!sprOK('walls')) return false; const S = SPR.walls, f = S.f[S.s[k][0]]; ctx.drawImage(flash && sprWhite(S) ? S.white : S.img, f[0], f[1], f[2], f[3], x, y, w, h); return true; }
function gateTick() {
  for (const o of obstacles) { if (!o.gate) continue; if (o.broken || o.gap) { o.open = 0; for (const z of enemies) if (z.slip === o) z.slip = null; continue; }
    const cx = o.x + o.w / 2, cy = o.y + o.d / 2, near = [player, buddy].some(e => e && Math.hypot(e.x - cx, e.y - cy) < o.w / 2 + 34);
    if (near && !(o.open > 0)) enemies.filter(z => !z.dead && !(z.emerge > 0) && z.r < 22 && Math.hypot(z.x - cx, z.y - cy) < 130).sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy)).slice(0, 3).forEach(z => { z.slip = o; z.slipDir = z.y > cy ? -1 : 1; });
    o.open = Math.max(0, Math.min(1, (o.open || 0) + (near ? 0.12 : -0.05)));
    for (const z of enemies) { if (z.slip !== o) continue; if (z.dead || o.open <= 0 || (z.y - cy) * z.slipDir > o.d / 2 + z.r + 4) { z.slip = null; continue; }
      z.x += clamp(cx - z.x, -1.1, 1.1); if (Math.abs(cx - z.x) < o.w / 2 - z.r) z.y += z.slipDir * 0.9; } }
}
function drawGate(o) {
  const open = o.open > 0.45, k = o.hp / o.max, hurt = open || k >= 0.6 ? '' : k >= 0.3 ? 'd' : 'x', gh = wallTier(o) === 2 ? 90 : 84;
  if (!wallImg('g' + wallTier(o) + (open ? 'o' : hurt), o.x - 6, o.y + o.d + 2 - gh, o.w + 12, gh, o.flash > 0)) box(o.x, o.y, o.w, o.d, o.h, '#8a929c', '#50575f');
  if (o.flash > 0) o.flash--;
}
function drawWall(o) {
  if (!sprOK('walls')) return false;
  const t = wallTier(o), dmg = o.hp / o.max < 0.6 ? 'd' : '', fl = o.flash > 0;
  if (o.w <= o.d) wallImg('s' + t + dmg, o.x + o.w / 2 - 17, o.y - o.h, 34, o.d + o.h, fl);
  else { const fh = t === 2 ? 72 : 62, n = Math.max(1, Math.round(o.w / (t === 2 ? 128 : 90))), w2 = o.w / n; for (let i = 0; i < n; i++) wallImg('f' + t + dmg, o.x + w2 * i - 2, o.y + o.d + 2 - fh, w2 + 4, fh, fl); }
  if (o.flash > 0) o.flash--;
  return true;
}
function drawWallFx(o) { // the Lab upgrades show on the wall: electric arcs and repair sparks
  const front = o.w > o.d, seed = Math.floor(G.time / 5) + o.x * 0.13 + o.y * 0.07;
  if (shFx('electric') && hash(seed) > 0.72) { let x = front ? o.x + 8 + hash(seed + 1) * (o.w - 40) : o.x + o.w / 2, y = front ? o.y + o.d - 46 : o.y - 20 + hash(seed + 1) * (o.d - 10); ctx.strokeStyle = '#7fe8ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y);
    for (let i = 1; i <= 4; i++) { if (front) { x += 7; y += (hash(seed + i * 3) - 0.5) * 14; } else { y += 7; x += (hash(seed + i * 3) - 0.5) * 14; } ctx.lineTo(x, y); } ctx.stroke(); }
  if (shFx('autorepair') && o.hp < o.max) { const k = (G.time % 60) / 60, x = o.x + o.w / 2, y = o.y + o.d / 2 - 30 - k * 16; ctx.fillStyle = 'rgba(80,255,130,' + (1 - k) + ')'; ctx.fillRect(x - 2, y - 7, 4, 14); ctx.fillRect(x - 7, y - 2, 14, 4); }
}
function drawBarricade(o) {
  if (o.gate && !o.broken && !o.gap) { drawGate(o); drawWallFx(o); return; }
  if (o.broken) { ctx.save(); for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#5a3c20' : '#6a4a2a'; ctx.translate(0, 0); ctx.save(); ctx.translate(o.x + o.w * (0.2 + i * 0.2), o.y + o.d * (0.3 + hash(o.x + i) * 0.5)); ctx.rotate(hash(o.y + i) * 3); ctx.fillRect(-12, -2.5, 24, 5); ctx.restore(); } ctx.restore();
    if (o.gap) return; const k = o.hp / o.max; if (k > 0) { ctx.globalAlpha = 0.35 + k * 0.5; } else return; }
  const h = o.h, fl = o.flash > 0, k = o.hp / o.max;
  const lv = o.lvl || 0, tb = lv >= 4 ? '#6a7078' : lv >= 2 ? '#7a6040' : '#6e4e2c', fb = lv >= 4 ? '#454a52' : lv >= 2 ? '#523a20' : '#4a321a';
  const top = fl ? '#ffffff' : shade(tb, -Math.round((1 - k) * 25)), front = fl ? '#dddddd' : shade(fb, -Math.round((1 - k) * 20));
  box(o.x, o.y, o.w, o.d, h, top, front);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  if (o.w > o.d) { for (let x = o.x + 6; x < o.x + o.w; x += 14) ctx.fillRect(x, o.y - h, 1.5, o.d); ctx.fillRect(o.x, o.y + o.d - h + 9, o.w, 1.5); ctx.fillRect(o.x, o.y + o.d - h + 19, o.w, 1.5); ctx.fillStyle = '#8a8a90'; for (let x = o.x + 10; x < o.x + o.w; x += 28) { ctx.fillRect(x, o.y + o.d - h + 4, 2, 2); ctx.fillRect(x, o.y + o.d - h + 14, 2, 2); } if (k > 0.5) { ctx.fillStyle = '#5a6068'; ctx.fillRect(o.x + o.w * 0.35, o.y + o.d - h + 3, o.w * 0.3, h - 8); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(o.x + o.w * 0.35, o.y + o.d - h + 3, o.w * 0.3, 2); } }
  else { for (let y = o.y + 10; y < o.y + o.d; y += 12) ctx.fillRect(o.x, y - h, o.w, 1.5); ctx.fillStyle = '#8a8a90'; ctx.fillRect(o.x + 4, o.y + o.d - h + 6, 2, 2); ctx.fillRect(o.x + o.w - 6, o.y + o.d - h + 6, 2, 2); }
  if (k < 0.55 && !fl) { ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); const cx = o.x + o.w / 2, cy = o.y + o.d / 2 - h; ctx.moveTo(cx - 8, cy - 4); ctx.lineTo(cx, cy + 2); ctx.lineTo(cx + 6, cy - 3); ctx.lineTo(cx + 12, cy + 4); ctx.stroke(); }
  if ((o.lvl || 0) >= 3 && o.w > o.d) { ctx.fillStyle = '#9aa0a8'; for (let x = o.x + 6; x < o.x + o.w - 4; x += 12) { ctx.beginPath(); ctx.moveTo(x, o.y - h); ctx.lineTo(x + 3, o.y - h - 8); ctx.lineTo(x + 6, o.y - h); ctx.fill(); } }
  ctx.globalAlpha = 1; if (o.flash > 0) o.flash--;
}
/* v48: chapter look on top of the base layout: colour wash + harbor sea + carnival bulbs + hive glow */
const CH_TINT = { mall: ['#d050b0', 0.26], harbor: ['#2a9aaa', 0.34], carnival: ['#e08a30', 0.24], hive: ['#b02818', 0.36] };
const WAVE_P = 2 * Math.PI / 0.03, DEC = { wave: null, bulb: {} };
function waveTile(y0) { // 8 wave lengths of the 6 harbor waves, as in the live drawing (x step 20)
  const k = Math.min(2, DPR * SCALE), P = WAVE_P, n = 8, W = P * n, ya = y0 + 2, h = 6 * 22 + 16;
  if (VW + 300 > W - P) return null; const D = DEC.wave; if (D && D.k === k && D.y0 === y0) return D;
  const cv = document.createElement('canvas'); cv.width = Math.ceil(W * k); cv.height = Math.ceil(h * k); const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, -ya * k); x.lineWidth = 2;
  for (let q = 0; q < 6; q++) { const y = y0 + 10 + q * 22; x.strokeStyle = `rgba(140,220,230,${0.35 - q * 0.04})`; x.beginPath(); for (let u = 0; u <= W + 0.01; u += P / Math.round(P / 20)) { const yy = y + Math.sin(u * 0.03 + q) * 4; u === 0 ? x.moveTo(u, yy) : x.lineTo(u, yy); } x.stroke(); }
  return (DEC.wave = { cv, k, y0, ya, w: W, h });
}
function bulbTile(y, ph) { // 12 rope sections (1920 wide = the colour pattern repeats), one per blink state
  const k = Math.min(2, DPR * SCALE), key = ph + '|' + y; let D = DEC.bulb[key]; if (D && D.k === k) return D;
  const W = 1920, xa = -2, ya = y - 6, h = 40, cv = document.createElement('canvas'); cv.width = Math.ceil((W + 4) * k); cv.height = Math.ceil(h * k);
  const sv = ctx; ctx = cv.getContext('2d');
  try { ctx.setTransform(k, 0, 0, k, -xa * k, -ya * k); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.5; const BC = ['#ffdd55', '#ff5555', '#55ddff', '#77ff77', '#3a3020'], bp = BC.map(() => new Path2D()); ctx.beginPath();
    for (let x = 0; x < W; x += 160) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 80, y + 26, x + 160, y); const xi = x / 160; for (let q = 1; q < 8; q++) { const t = q / 8, bx = x + 160 * t, by2 = y + 26 * 4 * t * (1 - t) * 0.5 + 2; const on = (ph + q + xi) % 3 !== 0, ci = on ? (q + xi) % 4 : 4; bp[ci].moveTo(bx + 3, by2); bp[ci].arc(bx, by2, 3, 0, Math.PI * 2); } }
    ctx.stroke(); BC.forEach((col, i) => { ctx.fillStyle = col; ctx.fill(bp[i]); }); } finally { ctx = sv; }
  return (DEC.bulb[key] = { cv, k, xa, ya, w: W + 4, h });
}
function chDecor() {
  const ch = G.L && G.L.ch; if (!ch) return; const c = G.cam, L = G.L, T = CH_TINT[ch];
  if (T && !chImg(ch)) { ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = T[1]; ctx.fillStyle = T[0]; ctx.fillRect(c.x - 200, L.TOP - 600, VW + 400, L.BOT - L.TOP + 1000); ctx.restore(); }
  if (ch === 'harbor') { const y0 = L.BOT + 22; ctx.fillStyle = '#0a2a34'; ctx.fillRect(c.x - 100, y0, VW + 200, 400); const lt = liteNow(), nW = lt ? 3 : 6, st = lt ? 40 : 20; ctx.lineWidth = 2;
    const WT = !lt && ckOn() && waveTile(y0); if (WT) { const P = WAVE_P, sh = ((G.time * 0.05 / 0.03) % P + P) % P, X0 = Math.floor((c.x - 100) / P) * P - sh; ctx.drawImage(WT.cv, X0, WT.ya, WT.w, WT.h); } // v62: the 6 sea waves are drawn once and slid (same shape and speed)
    else for (let k = 0; k < nW; k++) { const y = y0 + 10 + k * 22 * (6 / nW); ctx.strokeStyle = `rgba(140,220,230,${0.35 - k * 0.04 * (6 / nW)})`; ctx.beginPath(); const xs = Math.floor((c.x - 100) / st) * st; for (let x = xs; x < c.x + VW + 100; x += st) { const yy = y + Math.sin(x * 0.03 + G.time * 0.05 + k) * 4; x === xs ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); } // v54: 3 lines in Fast mode
    if (!lt && G.time % 9 === 0) part({ x: c.x + rand(0, VW), y: y0 + 4, z: 4, vx: rand(-0.5, 0.5), vy: -0.2, vz: rand(2, 4), g: 0.15, life: 30, size: rand(2, 4), color: 'rgba(200,240,255,0.8)', kind: 'spark' }); }
  if (ch === 'carnival' && ckOn() && c.x >= 80) { const y = L.TOP - 70, ph = Math.floor(G.time / 20) % 3, T = bulbTile(y, ph), P = 1920, X0 = Math.floor((c.x - 80) / P) * P; // v62: the light bulbs are drawn once per blink state and slid
    for (let x = X0; x < c.x + VW + 160; x += P) ctx.drawImage(T.cv, x + T.xa, T.ya, T.w, T.h); }
  else if (ch === 'carnival') { const y = L.TOP - 70; ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.5; const x0 = Math.floor((c.x - 80) / 160) * 160; const BC = ['#ffdd55', '#ff5555', '#55ddff', '#77ff77', '#3a3020'], bp = BC.map(() => new Path2D()); ctx.beginPath(); for (let x = x0; x < c.x + VW + 160; x += 160) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 80, y + 26, x + 160, y); const xi = x / 160; for (let k = 1; k < 8; k++) { const t = k / 8, bx = x + 160 * t, by2 = y + 26 * 4 * t * (1 - t) * 0.5 + 2; const on = (Math.floor(G.time / 20) + k + xi) % 3 !== 0, ci = on ? (k + xi) % 4 : 4, P = bp[ci >= 0 ? ci : 4]; P.moveTo(bx + 3, by2); P.arc(bx, by2, 3, 0, Math.PI * 2); } } ctx.stroke(); BC.forEach((col, i) => { ctx.fillStyle = col; ctx.fill(bp[i]); }); } // v54: one fill per colour
  if (ch === 'hive') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = Math.floor(c.x / 240) - 1; i < (c.x + VW) / 240 + 1; i++) { const h = hash(i * 7.3), x = i * 240 + h * 200, y = L.TOP + 60 + hash(i * 3.1) * (L.BOT - L.TOP - 120), pl = 0.5 + Math.sin(G.time * 0.05 + i) * 0.3, r = 50 + h * 40; ctx.globalAlpha = 0.16 * pl; ctx.drawImage(softDot('rgb(170,230,60)'), x - r, y - r, r * 2, r * 2); } ctx.restore(); } // v54: cached glow
}
function drawFinish() { // v56: speedrun finish line (checkered strip across the street)
  if (!G.speedrun || !G.L.plan.safe) return; const L = G.L, S = L.plan.safe, c = G.cam.x; if (S.fx2 < c - 60 || S.fx > c + VW + 60) return; const sq = 11, segW = (S.fx2 - S.fx) / 4, gx = S.fx + segW, gy = L.TOP + S.fy; // v57: checkered finish across the gap in the safe-house barricade
  for (let x = gx, r = 0; x < gx + segW - 1; x += sq, r++) for (let k = 0; k < 2; k++) { ctx.fillStyle = (r + k) % 2 ? '#111' : '#f4f4f4'; ctx.fillRect(x, gy + k * sq, Math.min(sq, gx + segW - x), sq); }
  ctx.save(); ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 30px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; const b = Math.sin(G.time * 0.12) * 4; ctx.fillText('FINISH ▲', gx + segW / 2, gy + 62 + b); ctx.restore(); }
function drawSafeDoor() {
  drawMart();
  const P = G.L.plan; if (!P.safe) return; const S = P.safe, T = G.L.TOP, x = S.door - 20;
  if (x > G.cam.x + VW + 50 || x < G.cam.x - 100) return;
  ctx.fillStyle = '#ffd890'; ctx.fillRect(x, T - 64, 40, 64);
  const lg = ctx.createLinearGradient(0, T - 64, 0, T); lg.addColorStop(0, '#fff0c0'); lg.addColorStop(1, '#c88040'); ctx.fillStyle = lg; ctx.fillRect(x + 2, T - 62, 36, 62);
  const oh = 64 * (1 - G.doorOpen); ctx.fillStyle = '#3a4048'; ctx.fillRect(x, T - 64, 40, oh); ctx.fillStyle = '#2a2e34'; for (let y = T - 64 + 6; y < T - 64 + oh; y += 8) ctx.fillRect(x, y, 40, 2);
  ctx.fillStyle = '#5a6068'; ctx.fillRect(x - 6, T - 70, 52, 6); ctx.fillRect(x - 6, T - 64, 6, 64); ctx.fillRect(x + 40, T - 64, 6, 64);
  const ph = G.phase, col = ph === 'enter' ? '#33ff66' : ph === 'hold' ? (G.time % 30 < 15 ? '#ffcc00' : '#553300') : '#ff2222'; ctx.fillStyle = col; circle(x + 20, T - 80, 5);
  ctx.save(); ctx.fillStyle = 'rgba(80,220,110,0.75)'; ctx.font = 'bold 20px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SAFE HOUSE', x + 20, T - 104); ctx.font = 'bold 12px Bebas Neue, Impact, sans-serif'; ctx.fillText('NO DEAD INSIDE', x + 20, T - 88); ctx.restore();
  drawSafeLife(x, T);
  drawDoorCount(x + 20, T + 30); // v52: bulb countdown in the ground right under the door
  // window boxes with flowers
  for (const wx of [x - 84, x + 84]) { ctx.fillStyle = '#5a3a22'; ctx.fillRect(wx - 4, T - 34, 48, 6); for (let k = 0; k < 6; k++) { ctx.fillStyle = '#3a7a3a'; circle(wx + 2 + k * 7.5, T - 36, 3.5); ctx.fillStyle = ['#ff6a8a', '#ffd040', '#ffffff'][k % 3]; circle(wx + 2 + k * 7.5 + 1, T - 38 + (k % 2), 2); } }
  // welcome mat
  ctx.fillStyle = '#7a5a34'; ctx.fillRect(x - 2, T + 2, 44, 12); ctx.fillStyle = '#3a2a16'; ctx.font = 'bold 6px Barlow, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('WELCOME', x + 20, T + 10); ctx.textAlign = 'left';
  // bike leaning on the wall
  { const bx = x + 150, by = T - 6; ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, 9, 0, 7); ctx.moveTo(bx + 37, by); ctx.arc(bx + 28, by, 9, 0, 7); ctx.stroke(); ctx.strokeStyle = '#c03a3a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 12, by - 12); ctx.lineTo(bx + 26, by - 12); ctx.lineTo(bx + 28, by); ctx.moveTo(bx + 12, by - 12); ctx.lineTo(bx + 14, by); ctx.lineTo(bx, by); ctx.moveTo(bx + 26, by - 12); ctx.lineTo(bx + 24, by - 18); ctx.lineTo(bx + 30, by - 19); ctx.moveTo(bx + 10, by - 15); ctx.lineTo(bx + 16, by - 15); ctx.stroke(); }
  // hand-painted cardboard sign
  { ctx.save(); ctx.translate(x - 150, T - 18); ctx.rotate(-0.08); ctx.fillStyle = '#b8935a'; ctx.fillRect(-26, -16, 52, 30); ctx.fillStyle = '#2a1a10'; ctx.font = 'bold 9px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SOUP 6PM', 0, -3); ctx.font = '7px Barlow, sans-serif'; ctx.fillText('all survivors ♥', 0, 8); ctx.restore(); ctx.textAlign = 'left'; }
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#6a6248' : '#7a7256'; ctx.beginPath(); ctx.roundRect(x - 64 + (i % 3) * 18 + (i > 2 ? 9 : 0), T - 12 - (i > 2 ? 10 : 0), 20, 12, 5); ctx.fill(); ctx.beginPath(); ctx.roundRect(x + 52 + (i % 3) * 18 + (i > 2 ? 9 : 0), T - 12 - (i > 2 ? 10 : 0), 20, 12, 5); ctx.fill(); }
}
/* v52: countdown under the safe-house door, old bulb sign set into the ground (3x5 bulbs per digit), bulbs flicker and drop out */
const BULB_DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];
function drawDoorCount(cx, cy) {
  const ph = G.phase; if (ph !== 'hold' && ph !== 'enter') return;
  const sec = ph === 'enter' ? 0 : Math.max(0, Math.ceil(G.holdT / 60)), t = G.time, sp = 5, r = 1.7;
  const go = ph === 'enter', low = !go && sec <= 5, blinkOff = low && t % 30 >= 22;
  const on = go ? '#66ff88' : low ? '#ff5533' : '#ffcc33', off = '#2e2418', brown = hash(Math.floor(t / 23) * 1.7) > 0.94;
  ctx.save();
  // rusty metal plate with rivets
  ctx.fillStyle = '#1c1714'; ctx.beginPath(); ctx.roundRect(cx - 23, cy - 16, 46, 33, 4); ctx.fill();
  ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#6a5a48'; for (const [a, b] of [[-19, -12], [19, -12], [-19, 13], [19, 13]]) circle(cx + a, cy + b, 1.3);
  const txt = String(Math.min(99, sec)).padStart(2, '0');
  for (let d = 0; d < 2; d++) { const pat = BULB_DIG[+txt[d]], x0 = cx + (d ? 3 : -13) + 0.5, y0 = cy - 10;
    for (let i = 0; i < 15; i++) { const bx = x0 + (i % 3) * sp, by = y0 + Math.floor(i / 3) * sp;
      let lit = pat[i] === '1' && !blinkOff; if (lit && hash(d * 31 + i * 7 + Math.floor(t / 4) * 13) > 0.965) lit = false; // a bulb drops out now and then
      ctx.fillStyle = lit ? on : off; ctx.globalAlpha = lit && brown ? 0.55 : 1; circle(bx, by, r); ctx.globalAlpha = 1;
      if (lit && Cfg.hq) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = brown ? 0.12 : 0.22; ctx.fillStyle = on; circle(bx, by, r * 2.4); ctx.restore(); } } }
  ctx.restore();
}
function drawSafeLife(x, T) {
  const t = G.time, ph = G.phase, cheer = ph === 'hold' || ph === 'enter';
  // warm windows with curtains, people and a cat
  for (const [wx, who] of [[x - 84, 0], [x + 84, 1]]) {
    ctx.fillStyle = '#2a2026'; ctx.fillRect(wx - 3, T - 76, 46, 42);
    const fl = 0.85 + Math.sin(t * 0.13 + who) * 0.06 + (hash(Math.floor(t / 5) + who) > 0.93 ? -0.15 : 0);
    const g = ctx.createLinearGradient(0, T - 73, 0, T - 37); g.addColorStop(0, `rgba(255,200,120,${fl})`); g.addColorStop(1, `rgba(220,120,50,${fl})`); ctx.fillStyle = g; ctx.fillRect(wx, T - 73, 40, 36);
    if (who === 0) { // person: silhouette, waves when you're close
      const bob = Math.sin(t * 0.05) * 1.5, px = wx + 22 + Math.sin(t * 0.012) * 6; ctx.fillStyle = '#1a1014';
      circle(px, T - 57 + bob, 6); ctx.beginPath(); ctx.roundRect(px - 9, T - 50 + bob, 18, 14, 6); ctx.fill();
      if (cheer || Math.abs(player.x - G.L.plan.safe.door) < 500) { const a = -1.9 + Math.sin(t * 0.3) * 0.5; ctx.strokeStyle = '#1a1014'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px + 7, T - 47 + bob); ctx.lineTo(px + 7 + Math.cos(a) * 13, T - 47 + bob + Math.sin(a) * 13); ctx.stroke(); }
      // kid peeking at the bottom corner
      ctx.fillStyle = '#1a1014'; circle(wx + 8, T - 41 + Math.max(0, Math.sin(t * 0.02)) * -5, 4.5);
    } else { // cat on the sill + candle
      ctx.fillStyle = '#1a1014'; ctx.beginPath(); ctx.ellipse(wx + 14, T - 42, 9, 6, 0, 0, Math.PI * 2); ctx.fill(); circle(wx + 22, T - 49, 5);
      ctx.beginPath(); ctx.moveTo(wx + 18, T - 52); ctx.lineTo(wx + 19, T - 58); ctx.lineTo(wx + 22, T - 53); ctx.moveTo(wx + 22, T - 53); ctx.lineTo(wx + 26, T - 58); ctx.lineTo(wx + 26, T - 51); ctx.fill();
      ctx.strokeStyle = '#1a1014'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(wx + 6, T - 40); ctx.quadraticCurveTo(wx + 1, T - 48 + Math.sin(t * 0.06) * 4, wx + 5, T - 54); ctx.stroke();
      ctx.fillStyle = '#eee'; ctx.fillRect(wx + 31, T - 47, 4, 9); ctx.fillStyle = t % 8 < 4 ? '#ffee88' : '#ffcc44'; circle(wx + 33, T - 50, 2);
    }
    ctx.fillStyle = '#8a2a3a'; ctx.beginPath(); ctx.moveTo(wx, T - 73); ctx.lineTo(wx + 11, T - 73); ctx.quadraticCurveTo(wx + 4, T - 58, wx + 7, T - 37); ctx.lineTo(wx, T - 37); ctx.fill();
    ctx.beginPath(); ctx.moveTo(wx + 40, T - 73); ctx.lineTo(wx + 29, T - 73); ctx.quadraticCurveTo(wx + 36, T - 58, wx + 33, T - 37); ctx.lineTo(wx + 40, T - 37); ctx.fill();
    ctx.fillStyle = '#4a3a30'; ctx.fillRect(wx - 5, T - 36, 50, 4); ctx.fillRect(wx + 19, T - 73, 2, 36);
    if (Cfg.hq) { ctx.globalCompositeOperation = 'lighter'; glow(wx + 20, T - 50, 46, 'rgba(255,170,80,0.22)'); ctx.globalCompositeOperation = 'source-over'; }
  }
  // fairy lights over the door
  for (let i = 0; i < 9; i++) { const u = i / 8, lx = x - 34 + u * 108, ly = T - 74 + Math.sin(u * Math.PI) * 9; const on = (Math.floor(t / 20) + i) % 3 !== 0; ctx.fillStyle = on ? ['#ff7a7a', '#ffd86a', '#8affa0', '#8ac8ff'][i % 4] : '#444'; circle(lx, ly, 2.2); if (on && Cfg.hq) { ctx.globalCompositeOperation = 'lighter'; glow(lx, ly, 8, 'rgba(255,220,150,0.35)'); ctx.globalCompositeOperation = 'source-over'; } }
  // cardboard sign + kid drawing taped next to the door
  ctx.save(); ctx.translate(x - 30, T - 52); ctx.rotate(-0.08); ctx.fillStyle = '#b08a5a'; ctx.fillRect(-22, -12, 40, 24); ctx.fillStyle = '#1a1a1a'; ctx.font = 'bold 7px Barlow, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('KNOCK', -2, -3); ctx.fillText('3 TIMES', -2, 6); ctx.restore();
  ctx.save(); ctx.translate(x + 60, T - 54); ctx.rotate(0.07); ctx.fillStyle = '#f6f2e6'; ctx.fillRect(-11, -12, 22, 22); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-4, -14, 8, 4);
  ctx.fillStyle = '#ffcc22'; circle(6, -7, 3); ctx.strokeStyle = '#2255cc'; ctx.lineWidth = 1; for (const [hx, hh] of [[-6, 7], [-1, 6], [4, 4]]) { ctx.beginPath(); ctx.arc(hx, 6 - hh, 1.6, 0, 7); ctx.moveTo(hx, 7.6 - hh); ctx.lineTo(hx, 8); ctx.moveTo(hx - 2, 5 - hh / 2); ctx.lineTo(hx + 2, 5 - hh / 2); ctx.stroke(); } ctx.fillStyle = '#e02a4a'; ctx.font = '6px Barlow, sans-serif'; ctx.fillText('♥', -9, -4); ctx.restore();
  // welcome mat + potted plant + boots by the door
  ctx.fillStyle = '#6a4a3a'; ctx.beginPath(); ctx.roundRect(x - 4, T + 2, 48, 12, 2); ctx.fill(); ctx.fillStyle = '#c8a070'; ctx.font = 'bold 7px Barlow, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('HOME', x + 20, T + 11); ctx.textAlign = 'left';
  ctx.fillStyle = '#8a4a2a'; ctx.beginPath(); ctx.moveTo(x - 20, T - 2); ctx.lineTo(x - 8, T - 2); ctx.lineTo(x - 10, T + 12); ctx.lineTo(x - 18, T + 12); ctx.fill();
  ctx.fillStyle = '#3a8a3a'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(x - 14 + (k - 2) * 3, T - 8 - (k % 2) * 4, 3, 8, (k - 2) * 0.35, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.roundRect(x + 48, T + 2, 7, 10, 2); ctx.roundRect(x + 57, T + 3, 7, 9, 2); ctx.fill();
  // speech bubble from inside
  if (G.safeTalk && G.safeTalk.t > 0) { const b = G.safeTalk, a = clamp(b.t / 20, 0, 1); ctx.globalAlpha = a; ctx.font = 'bold 11px Barlow, sans-serif'; const w = ctx.measureText(b.s).width + 14, bx = x - 84 + 20 - w / 2, by = T - 100;
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.roundRect(bx, by, w, 18, 8); ctx.moveTo(x - 64, by + 18); ctx.lineTo(x - 58, by + 26); ctx.lineTo(x - 54, by + 18); ctx.fill(); ctx.fillStyle = '#2a1a1a'; ctx.fillText(b.s, bx + 7, by + 13); ctx.globalAlpha = 1; }
}
const SAFE_TALK = { toSafe: ['Over here!', 'This way! Hurry!', 'We see you!', 'Door\'s this side!'], hold: ['Hold them off!', 'Almost there!', 'You got this!', 'Mom says hurry!', 'Don\'t let them in!', 'Watch the left wall!'], enter: ['Get in, quick!', 'Come in, come in!', 'Soup\'s hot!', 'Wipe your boots!'] };
function updateSafeTalk() {
  const P = G.L.plan; if (!P.safe || !SAFE_TALK[G.phase]) return; if (G.safeTalk) G.safeTalk.t--;
  if (Math.abs(player.x - P.safe.door) > 700) return;
  if (!G.safeTalk || G.safeTalk.t < -110) { const L2 = SAFE_TALK[G.phase]; G.safeTalk = { s: L2[randi(0, L2.length - 1)], t: 130 }; }
}
function drawLamp(o) {
  const bx = o.x + 5, by = o.y + 8, fl = o.on;
  ctx.fillStyle = '#100c12'; ctx.beginPath(); ctx.roundRect(bx - 6, by - 10, 12, 12, 2); ctx.fill();
  const pg = ctx.createLinearGradient(bx - 3, 0, bx + 3, 0); pg.addColorStop(0, '#2a2630'); pg.addColorStop(1, '#0e0a10'); ctx.fillStyle = pg; ctx.fillRect(bx - 2.5, by - 160, 5, 152);
  ctx.strokeStyle = '#1a161c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, by - 156); ctx.quadraticCurveTo(bx + 4, by - 170, bx + 22, by - 166); ctx.stroke();
  ctx.fillStyle = '#1e1a20'; ctx.beginPath(); ctx.moveTo(bx + 12, by - 168); ctx.lineTo(bx + 34, by - 168); ctx.lineTo(bx + 30, by - 160); ctx.lineTo(bx + 16, by - 160); ctx.fill();
  ctx.fillStyle = fl ? '#fff4d0' : '#3a3a3a'; ctx.fillRect(bx + 17, by - 161, 12, 3);
  if (o.poster) { ctx.fillStyle = o.poster; ctx.fillRect(bx - 5, by - 70, 10, 14); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(bx - 4, by - 66, 8, 2); }
}
/* v69.9: STAGE MODIFIERS - from chapter 3 on, sublevels 4, 8 and 9 get a modifier in two parts of the street (not the whole level).
   Fixed per chapter, never on chapters 1-2, the tutorial, bosses, replay twists or bonus modes. +10% blood on these stages. Lighter on slow phones. */
const MODS = {
  fog: { icon: '🌫️', name: 'FOG', desc: 'Fog banks ahead. They come out of nowhere.' },
  rain: { icon: '🌧️', name: 'HEAVY RAIN', desc: 'A storm is coming. Thunder covers their steps.' },
  red: { icon: '🚨', name: 'EMERGENCY LIGHTS', desc: 'Power failure ahead. Red lights only.' },
  gas: { icon: '☣️', name: 'TOXIC GAS', desc: 'Gas leaks ahead. Lure them into the gas.' },
  fire: { icon: '🔥', name: 'FIRE', desc: 'Fires break out ahead. Zombies burn too.' },
  sparks: { icon: '⚡', name: 'SPARKS', desc: 'Broken cables ahead. Zap them, not yourself.' },
  ambush: { icon: '👥', name: 'AMBUSH', desc: 'Some of them wait behind you. Watch your back.' },
  storm: { icon: '🌨️', name: 'SNOWSTORM', desc: 'A blizzard blows through. You can barely see.' }
};
const MOD_CH = { lab: ['gas', 'red', 'sparks'], crypt: ['fog', 'ambush', 'gas'], mall: ['red', 'ambush', 'fire'], harbor: ['rain', 'fog', 'ambush'], carnival: ['fog', 'ambush', 'fire'], hive: ['gas', 'fog', 'ambush'],
  highway: ['fog', 'ambush', 'fire'], snow: ['storm', 'ambush', 'fire'], army: ['rain', 'ambush', 'fire'], zero: ['gas', 'ambush', 'sparks'] };
const MOD_SUBS = [3, 7, 8];
/* v69.12: FIRST-TIME HINTS - a small card at the top, once per player, never during the tutorial stage, one at a time, after any big banner. */
const HINTS = {
  blood: ['🩸 BLOOD', 'Zombies drop it. Spend it in the Hideout on weapons and upgrades.'],
  dark: ['☢️ GREEN BLOOD', 'Rare. Bosses and special zombies drop it. It buys the best upgrades.'],
  elite: ['💀 ELITE ZOMBIE', 'Tougher than the others, but it drops more blood.'],
  lowhp: ['❤️ LOW HEALTH', 'Roll away from the crowd and grab a medkit.'],
  frost: ['❄ FROST BOMB', 'Tap the ❄ button to freeze the zombies around you.'],
  food: ['🍖 FOOD', 'Every stage costs food. It refills by itself over time, and meals in the Kitchen add more.'],
  mod: ['⚠️ SPECIAL STAGE', 'Some stages have fog, gas, fire or ambushes in parts of the street. They pay 10% more blood.']
};
function hint(k) { if (!HINTS[k] || (Save.hints && Save.hints[k]) || G.tutor || G.tutReplay) return; G.hintQ = G.hintQ || []; if (!G.hintQ.includes(k) && G.hintNow !== k) G.hintQ.push(k); } // v69.13: saved as seen only when it is actually shown
function hintTick() {
  textQueueTick();
  const p = player; if (!p || G.state !== 'play') return;
  if (G.time % 30 === 0) {
    if (G.bloodRun > 0) hint('blood'); if (G.darkRun > 0) hint('dark'); if (p.hp < p.max * 0.3 && p.hp > 0) hint('lowhp');
    if (G.mod && G.time > 300) hint('mod'); if (window.foodPaidRun && G.time > 200) hint('food');
    if (enemies.some(z => z.elite && !z.dead && Math.abs(z.x - p.x) < VW * 0.55)) hint('elite');
  }
  const el = $('hintCard'); if (!el) return;
  if (G.hintT > 0) { if (--G.hintT === 0) { el.classList.remove('on'); G.hintNow = null; } return; }
  if (G.hintGap > 0) { G.hintGap--; return; }
  if (G.hintQ && G.hintQ.length && !G.tutor && (G.hintWait || 0) < 900 && enemies.filter(z => !z.dead && Math.abs(z.x - p.x) < VW * 0.55).length > 6) { G.hintWait = (G.hintWait || 0) + 1; return; } /* v70.14: tips wait for a calmer moment, about 15-30 s at most */
  if (G.hintQ && G.hintQ.length && !texts.some(q => q.head) && !(window._banT && performance.now() - window._banT < 3200)) { stripTop(); const k = G.hintQ.shift(); G.hintNow = k; G.hintWait = 0; Save.hints = Save.hints || {}; Save.hints[k] = 1; saveGame(); el.querySelector('b').textContent = HINTS[k][0]; el.querySelector('span').textContent = HINTS[k][1]; el.classList.add('on'); G.hintT = 330; G.hintGap = 60; }
}
/* v69.12: SOUND CUES ON SCREEN - when something important happens off screen (a barricade under attack, an explosion, an elite, an ambush), a small icon at the screen edge points to it. Helps players who play muted. */
function cue(x, y, icon, key) { if (G.state !== 'play' || !player) return; const c = G.cam, sx = x - c.x, sy = y - 30 - c.y; if (sx > 0 && sx < VW && sy > 0 && sy < VIEW_H) return; if (Math.hypot(x - player.x, y - player.y) > 1100) return;
  G.cueT = G.cueT || {}; if (G.time - (G.cueT[key] || -999) < 90) return; G.cueT[key] = G.time; (G.cues = G.cues || []).push({ x, y, icon, t: 0 }); if (G.cues.length > 4) G.cues.shift(); }
function drawCues() { if (!G.cues || !G.cues.length || G.state !== 'play') { if (G.cues) G.cues.length = 0; return; } const c = G.cam, m = 52;
  for (let i = G.cues.length - 1; i >= 0; i--) { const q = G.cues[i]; if (++q.t > 100) { G.cues.splice(i, 1); continue; }
    const sx = q.x - c.x, sy = q.y - 30 - c.y, dx = sx - VW / 2, dy = sy - VIEW_H / 2, k = Math.min((VW / 2 - m) / Math.abs(dx || 1e-3), (VIEW_H / 2 - m) / Math.abs(dy || 1e-3)), ax = clamp(VW / 2 + dx * k, m, VW - m), ay = clamp(VIEW_H / 2 + dy * k, 78, VIEW_H - 64), a = Math.atan2(dy, dx);
    const al = q.t < 10 ? q.t / 10 : q.t > 80 ? (100 - q.t) / 20 : 1, pul = 1 + 0.08 * Math.sin(q.t * 0.4);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(ax, ay); ctx.fillStyle = 'rgba(10,8,14,0.72)'; ctx.strokeStyle = 'rgba(255,220,120,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 17 * pul, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.rotate(a); ctx.fillStyle = 'rgba(255,220,120,0.95)'; ctx.beginPath(); ctx.moveTo(25 * pul, 0); ctx.lineTo(18 * pul, -6); ctx.lineTo(18 * pul, 6); ctx.closePath(); ctx.fill(); ctx.rotate(-a);
    ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(q.icon, 0, 1); ctx.restore(); } ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; }
function stageMod(li, k) { const L = LEVELS[li]; if (!L || li < 2) return null; const j = MOD_SUBS.indexOf(k); if (j < 0) return null;
  const set = MOD_CH[L.ch] || (L.theme === 'streets' ? ['rain', 'ambush', 'fire'] : ['fog', 'ambush', 'gas']); return set[j]; }
const modSegs = () => { const A2 = G.L.ARENA; return [[A2 * 0.2, A2 * 0.42], [A2 * 0.58, A2 * 0.82]]; };
function modK(x) { if (!G.mod) return 0; let k = 0; for (const [a, b] of modSegs()) k = Math.max(k, clamp(Math.min(x - a, b - x) / 260 + 0.5, 0, 1)); return k; }
const modStreet = () => G.phase === 'street' || G.phase === 'street2' || G.phase === 'lockdown';
function modInit() {
  G.mod = null; G.hz = []; G.modK = 0; G.pour = 0; G.ambT = 0; G.hintQ = []; G.hintT = 0; G.hintGap = 0; G.hintNow = null; G.cues = []; G.cueT = {}; { const hc = $('hintCard'); if (hc) hc.classList.remove('on'); } G.ambN = 0; G.hzT = 200; G.pourT = 0; G.modBan = false;
  if (G.mode !== 'campaign' || G.wRule || G.tutor || G.tutReplay || G.speedrun || G.bonus || G.dc) return;
  const m = stageMod(G.levelIdx, subOf()); if (!m) return;
  if (m === 'rain' && !outdoor()) return;
  G.mod = m; G.modBan = true; G.bloodMul = (G.bloodMul || 1) * 1.1;
}
function modTick() {
  if (!G.mod || !player) return; const p = player, L = G.L, M = MODS[G.mod];
  if (G.modBan && G.time > 140 && !G.comicPending && !(window._banT && performance.now() - window._banT < 3200)) { G.modBan = false; banner(M.icon + ' ' + M.name, M.desc); }
  const tk = modStreet() ? modK(p.x) : 0; G.modK += (tk - G.modK) * 0.03;
  if (G.mod === 'rain') { // downpours come and go: about 35 s of storm, then 35 s calmer
    G.pourT = (G.pourT + 1) % 4200; const on = G.pourT > 2100 && modStreet(); G.pour = (G.pour || 0) + ((on ? 1 : 0) - (G.pour || 0)) * 0.01;
    if (on && G.pourT === 2101) addText('🌧️', p.x, p.y - 90, '#aabbff', 22, 60);
    if (G.pour > 0.5 && G.nextBolt > 700) G.nextBolt = randi(300, 700);
  }
  if (G.mod === 'ambush') {
    const segs = modSegs(); if (G.ambN < 2 && modStreet() && p.x > segs[G.ambN][0] + 120 && !G.ambT) { G.ambT = 50; banner('👥 AMBUSH!', 'Behind you!'); SFX.roar(); }
    if (G.ambT && --G.ambT === 0) { G.ambN++; const mix = Object.assign({}, L.mix); delete mix.brute; delete mix.hoarder;
      const n = 3 + (G.diffIdx || 0) + (enemies.length < 18 ? 1 : 0);
      for (let k = 0; k < n; k++) for (let t = 0; t < 10; t++) { const x = clamp(p.x - rand(260, 430), (G.minX || 10) + 20, L.W - 30), y = rand(L.TOP + 50, L.BOT - 50);
        if (obstacles.some(o => !o.broken && pointInBox(x, y, { x: o.x - 14, y: o.y - 14, w: o.w + 28, d: o.d + 28 }))) continue; const za = spawnEnemy(pickW(mix), x, y, { emerge: 30 }); if (za) cue(za.x, za.y, '👥', 'amb'); break; } }
  }
  if (G.mod === 'gas' || G.mod === 'fire' || G.mod === 'sparks') {
    if (--G.hzT <= 0) { G.hzT = randi(260, 420);
      if (modStreet() && modK(p.x) > 0.5 && G.hz.length < 2) for (let t = 0; t < 12; t++) {
        const a = rand(-1.2, 1.2) + (Math.random() < 0.25 ? Math.PI : 0), d = rand(150, 300), x = p.x + Math.cos(a) * d, y = clamp(p.y + Math.sin(a) * d * 0.6, L.TOP + 60, L.BOT - 50);
        if (x < (G.minX || 10) + 60 || x > Math.min(G.maxX || L.W, G.spawnMaxX || L.W) - 60) continue;
        if (obstacles.some(o => !o.broken && pointInBox(x, y, { x: o.x - 30, y: o.y - 30, w: o.w + 60, d: o.d + 60 }))) continue;
        G.hz.push({ x, y, r: G.mod === 'sparks' ? 62 : 72, t: 0 }); break; }
      if (modStreet() && modK(p.x) > 0.5 && !G.hz.length) G.hzT = Math.min(G.hzT, 45); } // nothing fitted this time: try again soon
    const W = 90, D = G.mod === 'sparks' ? 420 : 330, soft = (G.diffIdx || 0) === 0 ? 0.6 : 1;
    for (let i = G.hz.length - 1; i >= 0; i--) { const h = G.hz[i]; h.t++;
      if (h.t === W) { if (G.mod === 'fire') sfx('hzf', () => A.noise(0.35, 0.12, 'lowpass', 500)); else if (G.mod === 'gas') sfx('hzg', () => A.noise(0.5, 0.08, 'bandpass', 900)); }
      if (h.t < W) continue; if (h.t >= W + D) { G.hz.splice(i, 1); continue; }
      const live = G.mod !== 'sparks' || (h.t % 50) < 20, fade = Math.min(1, (W + D - h.t) / 40);
      if (G.mod === 'fire' && G.time % 3 === 0) flame(h.x + rand(-h.r, h.r) * 0.7, h.y + rand(-h.r, h.r) * 0.35, 2, 1);
      if (G.mod === 'sparks' && live && G.time % 4 === 0) sparks(h.x + rand(-h.r, h.r) * 0.6, h.y + rand(-h.r, h.r) * 0.3, 2, '#88ddff', 4);
      if (G.mod === 'sparks' && h.t % 50 === 0) sfx('hzs', () => A.noise(0.08, 0.1, 'highpass', 3000));
      if (!live || fade < 0.5) continue;
      if (Math.hypot(p.x - h.x, (p.y - h.y) * 1.6) < h.r) { hurtTick((G.mod === 'gas' ? 0.08 : 0.11) * soft); if (G.mod === 'gas') p.slowT = Math.max(p.slowT || 0, 10); }
      for (const z of enemies) { if (z.dead || Math.hypot(z.x - h.x, (z.y - h.y) * 1.6) > h.r + z.r) continue;
        if (G.mod === 'fire') z.burn = Math.max(z.burn || 0, 70);
        else if (G.time % 30 === 0) { damageEnemy(z, G.mod === 'sparks' ? 0.9 : 0.7, { aoe: true, ang: 0, kb: 0 }); if (G.mod === 'sparks') z.stun = Math.max(z.stun || 0, 20); } }
    }
  }
}
function modDrawWorld() {
  if (!G.mod || !player) return; const c = G.cam, p = player, lite = liteNow(), t = G.time;
  const fogC = G.mod === 'storm' ? '235,242,255' : '150,160,170';
  if (G.mod === 'fog' || G.mod === 'storm') { // the fog banks are visible from outside, so you see them coming
    for (const [a, b] of modSegs()) { if (b < c.x - 200 || a > c.x + VW + 200) continue;
      for (let k = 0; k < (lite ? 3 : 6); k++) { const fx = a + ((k * 173 + t * (0.25 + k * 0.05)) % (b - a)), fy = c.y + 140 + (k % 3) * 150; const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 300);
        g.addColorStop(0, `rgba(${fogC},0.16)`); g.addColorStop(1, `rgba(${fogC},0)`); ctx.fillStyle = g; ctx.fillRect(fx - 300, fy - 300, 600, 600); } }
  }
  if ((G.mod === 'fog' || G.mod === 'storm') && G.modK > 0.02) { const k = G.modK * (G.mod === 'storm' ? 0.85 : 1), g = ctx.createRadialGradient(p.x, p.y - 20, 110, p.x, p.y - 20, 400);
    g.addColorStop(0, `rgba(${fogC},0)`); g.addColorStop(0.5, `rgba(${fogC},${0.38 * k})`); g.addColorStop(1, `rgba(${fogC},${(lite ? 0.62 : 0.75) * k})`); ctx.fillStyle = g; ctx.fillRect(c.x - 60, c.y - 60, VW + 120, VIEW_H + 120);
    if (G.mod === 'storm') { const n = lite ? 25 : 55; ctx.strokeStyle = `rgba(245,250,255,${0.55 * k})`; ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i < n; i++) { const x = c.x + ((hash(i * 3.1) * 1600 + t * (9 + hash(i) * 6)) % (VW + 200)) - 100, y = c.y + hash(i * 7.7) * VIEW_H + Math.sin(t * 0.05 + i) * 6; ctx.moveTo(x, y); ctx.lineTo(x - 22, y + 4); } ctx.stroke(); } }
  if (G.hz && G.hz.length) { const W = 90;
    for (const h of G.hz) { if (h.x < c.x - 120 || h.x > c.x + VW + 120) continue;
      if (h.t < W) { const k = h.t / W, pul = 0.5 + 0.5 * Math.sin(h.t * 0.35), col = G.mod === 'gas' ? '150,230,70' : G.mod === 'fire' ? '255,140,40' : '120,200,255';
        ctx.save(); ctx.setLineDash([8, 6]); ctx.lineDashOffset = -t; ctx.strokeStyle = `rgba(${col},${0.45 + pul * 0.45})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r, h.r * 0.6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        ctx.fillStyle = `rgba(${col},${k * 0.25})`; ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r * k, h.r * 0.6 * k, 0, 0, Math.PI * 2); ctx.fill();
        ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⚠️', h.x, h.y - h.r * 0.6 - 6); ctx.textAlign = 'left'; continue; }
      const D = G.mod === 'sparks' ? 420 : 330, fade = Math.min(1, (W + D - h.t) / 40, (h.t - W) / 15);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      if (G.mod === 'gas') { ctx.fillStyle = `rgba(140,220,60,${0.17 * fade})`; for (let k = 0; k < (lite ? 3 : 5); k++) circle(h.x + Math.cos(t * 0.02 + k * 1.3) * h.r * 0.45, h.y + Math.sin(t * 0.025 + k) * h.r * 0.25 - 8, h.r * 0.6); }
      else if (G.mod === 'fire') { const g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, h.r); g.addColorStop(0, `rgba(255,150,40,${0.45 * fade})`); g.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r, h.r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
        if (sprOK('fx')) { ctx.globalCompositeOperation = 'source-over'; for (let k = 0; k < 3; k++) fxDraw('fire', Math.floor(t / 5 + k * 3), h.x + (k - 1) * h.r * 0.5, h.y + (k % 2) * 8, h.r * 1.1, 0, fade); } }
      else { const live = (h.t % 50) < 20; ctx.strokeStyle = `rgba(120,200,255,${(live ? 0.6 : 0.22) * fade})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r, h.r * 0.6, 0, 0, Math.PI * 2); ctx.stroke();
        if (live) { ctx.strokeStyle = `rgba(200,240,255,${0.85 * fade})`; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { let x = h.x + rand(-h.r, h.r) * 0.7, y = h.y + rand(-h.r, h.r) * 0.35; ctx.beginPath(); ctx.moveTo(x, y); for (let s = 0; s < 4; s++) { x += rand(-14, 14); y += rand(-9, 9); ctx.lineTo(x, y); } ctx.stroke(); } } }
      ctx.restore(); }
  }
}
function modDrawScreen() {
  if (!G.mod) return;
  if (G.mod === 'red' && G.modK > 0.02) { const pul = Cfg.flashes === false ? 0.5 : 0.5 + 0.5 * Math.sin(G.time * 0.08), a = (0.07 + 0.1 * pul) * G.modK;
    ctx.fillStyle = `rgba(160,0,10,${0.18 * G.modK})`; ctx.fillRect(0, 0, VW, VIEW_H); ctx.fillStyle = `rgba(255,30,30,${a})`; ctx.fillRect(0, 0, VW, VIEW_H);
    const g = ctx.createLinearGradient(0, 0, 0, 60); g.addColorStop(0, `rgba(255,40,40,${a * 2})`); g.addColorStop(1, 'rgba(255,40,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, 60); }
  if (G.mod === 'rain' && G.pour > 0.02) { ctx.fillStyle = `rgba(110,120,150,${0.12 * G.pour})`; ctx.fillRect(0, 0, VW, VIEW_H); }
}
function updateWeather() {
  if (!outdoor()) { if (Cfg.hq && G.time % 7 === 0) part({ x: G.cam.x + rand(0, VW), y: G.cam.y + rand(60, VIEW_H), z: rand(20, 120), vx: rand(-0.2, 0.2), vy: rand(-0.1, 0.1), vz: rand(-0.1, 0.1), g: 0, life: 160, size: 1.3, color: G.L.theme === 'lab' ? 'rgba(160,255,190,0.5)' : G.L.theme === 'crypt' ? 'rgba(200,170,255,0.45)' : 'rgba(220,220,200,0.45)', kind: 'spark' });
    if (G.L.theme === 'metro' && G.time % 40 === 0) { const x = G.cam.x + rand(0, VW), y = rand(G.L.TOP + 20, G.L.BOT - 60); part({ x, y, z: 160, vz: -4, g: 0.25, life: 60, size: 1.8, color: 'rgba(170,200,230,0.8)', kind: 'blood' }); }
    G.bolt = 0; return; }
  if (G.bolt > 0) G.bolt--;
  if (G.thunderT > 0 && --G.thunderT === 0) { SFX.thunder(); addShake(4); vibrate(30); }
  if (--G.nextBolt <= 0) { G.nextBolt = randi(1300, 2600); G.bolt = 26; G.thunderT = randi(25, 70); }
  if (!Cfg.hq) { rain.length = 0; return; }
  if (G.time % 5 === 0) for (const m of manholes) if (m.x > G.cam.x - 40 && m.x < G.cam.x + VW + 40) part({ x: m.x + rand(-8, 8), y: m.y, z: 2, vx: rand(0.1, 0.5), vy: rand(-0.2, 0.2), vz: rand(0.5, 0.9), g: -0.004, life: 100, size: rand(5, 8), color: 'rgba(190,190,205,0.09)', kind: 'smoke' });
  const p = player; if (p && G.time % 9 === 0 && Math.hypot(p.vx, p.vy) > 1.2) for (const q of puddles) if (((p.x - q.x) / q.rx) ** 2 + ((p.y - q.y) / q.ry) ** 2 < 1) { parts.push({ x: p.x, y: p.y, z: 0, vx: 0, vy: 0, vz: 0, g: 0, life: 16, max: 16, size: 16, color: 'rgba(180,200,240,0.6)', kind: 'ring' }); for (let i = 0; i < 4; i++) part({ x: p.x, y: p.y, z: 2, vx: rand(-1.5, 1.5), vy: rand(-1, 1), vz: rand(1.5, 3), g: 0.3, life: 20, size: 1.6, color: 'rgba(190,210,250,0.7)', kind: 'spark' }); break; }
  { const rn = G.mod === 'rain' ? 110 + Math.round(140 * (G.pour || 0)) : 110; if (rain.length > rn) rain.length = rn; } while (rain.length < (G.mod === 'rain' ? 110 + Math.round(140 * (G.pour || 0)) : 110)) rain.push({ x: rand(0, VW), y: rand(-40, VIEW_H), s: rand(9, 14), l: rand(10, 18) });
  for (const r of rain) { r.y += r.s; r.x -= r.s * 0.22; if (r.y > VIEW_H + 20) { r.y = rand(-40, -10); r.x = rand(0, VW + 60); } if (r.x < -20) r.x += VW + 40; }
  if (G.state === 'play' && G.time % 2 === 0) { const x = G.cam.x + rand(0, VW), y = G.cam.y + rand(G.L.TOP - G.cam.y > 0 ? G.L.TOP - G.cam.y : 0, VIEW_H); if (y > G.L.TOP && y < G.L.BOT) parts.push({ x, y, z: 0, vx: 0, vy: 0, vz: 0, g: 0, life: 12, max: 12, size: 7, color: 'rgba(170,185,220,0.45)', kind: 'ring' }); }
}
function drawWeather() {
  if (!Cfg.hq) return;
  const c = G.cam, t = G.time;
  if (!outdoor()) { const fc = G.L.theme === 'lab' ? '90,160,110' : G.L.theme === 'crypt' ? '120,90,160' : '110,120,130'; for (let k = 0; k < 4; k++) { const fx = c.x + ((t * (0.2 + k * 0.08) + k * 400) % (VW + 600)) - 300, fy = c.y + 160 + k * 80; const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 280); g.addColorStop(0, `rgba(${fc},0.08)`); g.addColorStop(1, `rgba(${fc},0)`); ctx.fillStyle = g; ctx.fillRect(fx - 280, fy - 280, 560, 560); } return; }
  { const PL = pudLook(); if (PL[1]) for (const p of puddles) { if (p.gd || p.x < c.x - 100 || p.x > c.x + VW + 100) continue; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(softDot(PL[1]), p.x - p.rx, p.y - p.ry, p.rx * 2, p.ry * 2); ctx.strokeStyle = 'rgba(180,200,255,0.1)'; ctx.lineWidth = 1; const rr = (t * 0.6 + p.x) % 20; ctx.beginPath(); ctx.ellipse(p.x + p.rx * 0.2, p.y, rr, rr * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; } }
  for (let k = 0; k < 4; k++) { const fx = c.x + ((t * (0.25 + k * 0.1) + k * 400) % (VW + 600)) - 300, fy = c.y + 120 + k * 90; const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 260); g.addColorStop(0, 'rgba(120,110,150,0.07)'); g.addColorStop(1, 'rgba(120,110,150,0)'); ctx.fillStyle = g; ctx.fillRect(fx - 260, fy - 260, 520, 520); }
  ctx.strokeStyle = `rgba(175,185,215,${G.mod === 'rain' ? 0.26 + 0.1 * (G.pour || 0) : 0.26})`; ctx.lineWidth = 1.1; ctx.beginPath();
  for (const r of rain) { ctx.moveTo(c.x + r.x, c.y + r.y); ctx.lineTo(c.x + r.x - r.l * 0.22, c.y + r.y + r.l); } ctx.stroke();
}
