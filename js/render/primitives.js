'use strict';
/* ---------- 8. RENDERING ---------- */
function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function ellipse(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
/* v70.13: glows and lamp light are drawn from ready-made pictures instead of building a new gradient every frame (much lighter in crowded fights) */
const glowSpr = new Map();
function radialPic(stops, size) { const cv = document.createElement('canvas'); cv.width = cv.height = size; const x = cv.getContext('2d'), h = size / 2, g = x.createRadialGradient(h, h, 0, h, h, h); for (const [k, c] of stops) g.addColorStop(k, c); x.fillStyle = g; x.fillRect(0, 0, size, size); return cv; }
let lightPic = null;
function glow(x, y, r, col) { let cv = glowSpr.get(col); if (!cv) { if (glowSpr.size > 150) glowSpr.clear(); cv = radialPic([[0, col], [1, 'rgba(0,0,0,0)']], 128); glowSpr.set(col, cv); } if (r > 0) ctx.drawImage(cv, x - r, y - r, r * 2, r * 2); }
function box(x, y, w, d, h, top, front) { ctx.fillStyle = front; ctx.fillRect(x, y + d - h, w, h); ctx.fillStyle = top; ctx.fillRect(x, y - h, w, d); }

// humanoid rig
function armAngles(o, sw) {
  if (o.fa !== undefined) return { fa: o.fa, fb: o.fb || 0.05, ba: o.ba !== undefined ? o.ba : 0.9, bb: 0.5 };
  const t = G.time * 0.05;
  switch (o.pose) {
    case 'zombie': return { fa: 1.4 + Math.sin(t * 2 + o.walk) * 0.12, fb: 0.15, ba: 1.2 + Math.cos(t * 2 + o.walk) * 0.1, bb: 0.2 };
    case 'raise': return { fa: 2.75, fb: 0.15, ba: 2.5, bb: 0.2 };
    case 'shield': return { fa: 1.25, fb: -0.7, ba: 0.4, bb: 0.4 };
    case 'staff': return { fa: 0.9, fb: -0.4, ba: 0.3, bb: 0.4 };
    case 'idle': return { fa: 0.15 + Math.sin(t) * 0.05, fb: 0.35, ba: -0.1, bb: 0.35 };
    default: return { fa: -sw * 0.9, fb: 0.5, ba: sw * 0.9, bb: 0.5 };
  }
}
function capsule(x1, y1, x2, y2, r1, r2) { const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a), ny = Math.cos(a); ctx.beginPath(); ctx.moveTo(x1 + nx * r1, y1 + ny * r1); ctx.lineTo(x2 + nx * r2, y2 + ny * r2); ctx.arc(x2, y2, r2, a + Math.PI / 2, a - Math.PI / 2, true); ctx.lineTo(x1 - nx * r1, y1 - ny * r1); ctx.arc(x1, y1, r1, a - Math.PI / 2, a + Math.PI / 2, true); ctx.closePath(); }
function limb(x1, y1, x2, y2, r1, r2, col, hi) { if (OL) { ctx.fillStyle = OL; capsule(x1, y1, x2, y2, r1 + 1.3, r2 + 1.3); ctx.fill(); } ctx.fillStyle = col; capsule(x1, y1, x2, y2, r1, r2); ctx.fill(); if (hi && Cfg.hq) { ctx.fillStyle = hi; capsule(x1 + 0.9, y1 - 0.4, x2 + 0.9, y2 - 0.4, r1 * 0.35, r2 * 0.35); ctx.fill(); } }
function drawLeg(a, pc, bc, phase, mv, thick) {
  const kx = Math.sin(a) * 11, ky = -24 + Math.cos(a) * 11, lift = Math.max(0, Math.sin(phase)) * 5 * mv, fx = kx + Math.sin(a * 0.5) * 10, fy = -3 - lift, r = thick / 2, flat = pc === '#ffffff';
  limb(0, -24, kx, ky, r * 1.12, r * 0.92, pc, flat ? null : 'rgba(255,255,255,0.13)');
  limb(kx, ky, fx, fy - 2, r * 0.92, r * 0.78, pc, flat ? null : 'rgba(255,255,255,0.1)');
  // boot: heel, toe cap, sole
  ctx.beginPath(); ctx.moveTo(fx - 4.2, fy - 5.5); ctx.lineTo(fx + 2.5, fy - 5.5); ctx.quadraticCurveTo(fx + 9.5, fy - 3.5, fx + 9.5, fy + 0.5); ctx.lineTo(fx - 4.6, fy + 0.5); ctx.closePath();
  if (OL) { ctx.strokeStyle = OL; ctx.lineWidth = 2.6; ctx.stroke(); } ctx.fillStyle = bc; ctx.fill();
  if (!flat) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(fx - 4.6, fy - 1, 14, 1.8); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(fx - 2, fy - 5, 5, 1.2); ctx.beginPath(); ctx.arc(fx + 6, fy - 2.5, 1.6, Math.PI, Math.PI * 1.6); ctx.fill(); }
}
function drawArm(sx, sy, a, bend, skin, sleeve, thick) {
  const ex = sx + Math.sin(a) * 9, ey = sy + Math.cos(a) * 9, hx = ex + Math.sin(a + bend) * 9, hy = ey + Math.cos(a + bend) * 9, flat = skin === '#ffffff';
  limb(sx, sy, ex, ey, 3.5 * thick, 3.0 * thick, sleeve, flat ? null : 'rgba(255,255,255,0.12)');
  if (!flat) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; capsule(ex - Math.sin(a) * 1.2, ey - Math.cos(a) * 1.2, ex, ey, 3.05 * thick, 3.05 * thick); ctx.fill(); }
  limb(ex, ey, hx, hy, 2.55 * thick, 2.15 * thick, skin, flat ? null : 'rgba(255,255,255,0.14)');
  // hand: fist + thumb
  const ha = a + bend, tx = hx + Math.cos(ha) * 2.2, ty = hy - Math.sin(ha) * 2.2;
  if (OL) { ctx.fillStyle = OL; circle(hx, hy, 3.5 * thick + 1.2); } ctx.fillStyle = skin; circle(hx, hy, 3.5 * thick);
  if (!flat) { ctx.fillStyle = 'rgba(0,0,0,0.18)'; circle(tx, ty, 1.5 * thick); ctx.fillStyle = 'rgba(255,255,255,0.2)'; circle(hx - 0.8, hy - 1, 1.2 * thick); }
  return { x: hx, y: hy, a: a + bend };
}
function drawTorso(o, L, C, fat) {
  const top = -21, bot = o.coat ? 12 : 2, w1 = 9.6 * fat, w2 = 8.2 * fat, flat = !!o.flash, sd = (o.seed || 0.37);
  const path = () => { ctx.beginPath(); ctx.moveTo(-w1 + 3, top); ctx.lineTo(w1 - 3, top); ctx.quadraticCurveTo(w1 + 0.5, top, w1, top + 5); ctx.lineTo(w2 + (o.coat ? 2 : 0), bot - 2);
    if (o.zombie && !flat) { const n = 6; for (let k = 0; k <= n; k++) ctx.lineTo(w2 - (2 * w2) * k / n, bot + ((k + Math.floor(sd * 7)) % 2 ? 3 : -1)); } else { ctx.quadraticCurveTo(w2, bot + 1, w2 - 3, bot + 1); ctx.lineTo(-w2 + 3, bot + 1); ctx.quadraticCurveTo(-w2, bot + 1, -w2 - (o.coat ? 2 : 0), bot - 2); }
    ctx.lineTo(-w1, top + 5); ctx.quadraticCurveTo(-w1 - 0.5, top, -w1 + 3, top); ctx.closePath(); };
  path(); if (OL) { ctx.strokeStyle = OL; ctx.lineWidth = 2.6; ctx.stroke(); } ctx.fillStyle = C(L.shirt); ctx.fill();
  if (flat) return;
  if (Cfg.hq) { const g = ctx.createLinearGradient(-w1, 0, w1, 0); g.addColorStop(0, 'rgba(0,0,0,0.32)'); g.addColorStop(0.45, 'rgba(0,0,0,0.04)'); g.addColorStop(0.8, 'rgba(255,255,255,0.1)'); g.addColorStop(1, 'rgba(0,0,0,0.15)'); ctx.fillStyle = g; ctx.fill(); }
  else { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.moveTo(-w1 + 3, top); ctx.lineTo(-w1 * 0.25, top); ctx.lineTo(-w2 * 0.25, bot); ctx.lineTo(-w2, bot - 2); ctx.lineTo(-w1, top + 5); ctx.fill(); }
  // collar + seams
  ctx.fillStyle = shade(L.shirt, -35); ctx.beginPath(); ctx.moveTo(-1, top); ctx.lineTo(4.5, top); ctx.lineTo(2, top + 5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(2, top + 5); ctx.lineTo(1.5, bot - 1); ctx.moveTo(w1 - 4, top + 2); ctx.quadraticCurveTo(w1 - 6, top + 8, w1 - 4, top + 13); ctx.stroke();
  if (!o.coat && !L.shirt2) { ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(3.5, top + 8, 4, 3.5); }
  if (!o.coat && !o.robe) { ctx.fillStyle = 'rgba(20,12,8,0.75)'; ctx.fillRect(-w2, bot - 3.2, w2 * 2, 2.6); if (!o.zombie) { ctx.fillStyle = '#c8a040'; ctx.fillRect(1.5, bot - 3.4, 2.6, 3); } }
  if (o.coat) { ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(3, top + 4); ctx.lineTo(4, bot); ctx.stroke(); }
  if (o.zombie) {
    ctx.fillStyle = 'rgba(110,0,10,0.55)'; for (let k = 0, kn = Cfg.hq ? 3 : 2; k < kn; k++) { const bx = -w1 + 3 + hash(sd * 31 + k) * (w1 * 2 - 6), by = top + 4 + hash(sd * 17 + k * 3) * (bot - top - 6); ctx.beginPath(); ctx.ellipse(bx, by, 2.2 + hash(k + sd) * 2, 1.6 + hash(k * 2 + sd) * 1.6, hash(k) * 3, 0, 7); ctx.fill(); ctx.fillRect(bx - 0.5, by, 1, 3 + hash(k * 5 + sd) * 4); }
    if (sd > 0.55) { ctx.fillStyle = C(shade(L.skin, -40)); ctx.beginPath(); ctx.ellipse(-1, top + 9, 4.2, 3.6, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(240,230,210,0.85)'; ctx.lineWidth = 1; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-1, top + 7 + k * 2.2, 3, 0.4, Math.PI - 0.4); ctx.stroke(); } }
    else { ctx.strokeStyle = 'rgba(40,0,0,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); for (let k = 0; k < 3; k++) { ctx.moveTo(-5 + k * 2.6, top + 5); ctx.lineTo(-2 + k * 2.6, top + 12); } ctx.stroke(); }
  }
}
function drawHeadPro(o, L, C, hx, hy, hr) {
  const flat = !!o.flash, sd = o.seed || 0.37, sk = C(L.skin);
  // neck
  ctx.fillStyle = flat ? '#fff' : shade(L.skin, -25); ctx.fillRect(hx - 3.2, hy + 5, 6, 6);
  if (OL) { ctx.fillStyle = OL; circle(hx, hy, hr + 1.3); }
  ctx.fillStyle = sk; circle(hx, hy, hr);
  // jaw
  ctx.beginPath(); ctx.moveTo(hx + 1, hy + 4); ctx.quadraticCurveTo(hx + 8.6, hy + 9.6, hx + 7.6, hy + 2); ctx.lineTo(hx + 2, hy); ctx.fill();
  if (flat) return;
  if (Cfg.hq) { const g = ctx.createRadialGradient(hx + 2, hy - 3, 1, hx, hy, hr + 1); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); ctx.fillStyle = g; circle(hx, hy, hr); }
  else { ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.arc(hx, hy, hr, -0.6, Math.PI * 0.6); ctx.fill(); }
  // ear
  ctx.fillStyle = shade(L.skin, -18); ctx.beginPath(); ctx.ellipse(hx - 2, hy + 1, 2, 2.8, 0.2, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; circle(hx - 1.8, hy + 1.2, 0.9);
  // nose
  ctx.fillStyle = shade(L.skin, -14); ctx.beginPath(); ctx.moveTo(hx + 8.2, hy - 1); ctx.lineTo(hx + 10.6, hy + 2.6); ctx.lineTo(hx + 8.2, hy + 3); ctx.fill();
  if (o.noFace) return;
  if (o.zombie) {
    ctx.fillStyle = 'rgba(60,0,10,0.55)'; ctx.beginPath(); ctx.ellipse(hx + 5, hy - 1, 2.8, 2.3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe9a0'; circle(hx + 5.6, hy - 1, 1.3); if (Cfg.hq) { ctx.fillStyle = 'rgba(255,240,170,0.35)'; circle(hx + 5.6, hy - 1, 2.6); }
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx + 2.5, hy - 4.2); ctx.lineTo(hx + 7.5, hy - 3); ctx.stroke();
    const mh = o.mouthH || 2.4; ctx.fillStyle = '#2a0006'; ctx.beginPath(); ctx.moveTo(hx + 3, hy + 4); ctx.lineTo(hx + 8.6, hy + 3.4); ctx.lineTo(hx + 8.2, hy + 4 + mh); ctx.lineTo(hx + 3.4, hy + 4.6 + mh * 0.6); ctx.fill();
    ctx.fillStyle = '#e8dcc0'; for (let k = 0; k < 3; k++) { ctx.fillRect(hx + 3.8 + k * 1.6, hy + 3.7, 1, 1.3); ctx.fillRect(hx + 4.4 + k * 1.5, hy + 3.4 + mh, 1, -1.1); }
    ctx.fillStyle = 'rgba(40,60,20,0.35)'; for (let k = 0; k < 3; k++) circle(hx - 4 + hash(sd * 9 + k) * 7, hy - 4 + hash(sd * 5 + k) * 8, 0.9 + hash(k + sd) * 1.3);
    if (sd < 0.35) { ctx.strokeStyle = 'rgba(30,0,0,0.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(hx - 5, hy - 6); ctx.lineTo(hx + 1, hy - 8); for (let k = 0; k < 4; k++) { ctx.moveTo(hx - 4.4 + k * 1.6, hy - 7.6); ctx.lineTo(hx - 4 + k * 1.6, hy - 5.6); } ctx.stroke(); }
  } else {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(hx + 5.2, hy - 1, 2.4, 2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1a12'; circle(hx + 6.1, hy - 0.8, 1.25); ctx.fillStyle = '#fff'; circle(hx + 6.5, hy - 1.4, 0.45);
    ctx.strokeStyle = shade(L.hair || '#333', -10); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(hx + 2.8, hy - 4); ctx.lineTo(hx + 7.4, hy - 4.6); ctx.stroke();
    ctx.strokeStyle = 'rgba(80,20,20,0.6)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(hx + 5.2, hy + 5); ctx.quadraticCurveTo(hx + 6.6, hy + 5.6, hx + 7.6, hy + 4.8); ctx.stroke();
    ctx.fillStyle = 'rgba(255,90,90,0.12)'; circle(hx + 4.5, hy + 2.6, 1.8);
  }
}
function drawHairPro(L, C, hx, hy, hr) {
  if (!L.hairStyle || L.hairStyle === 'bald') return; const hc = C(L.hair);
  ctx.fillStyle = hc; ctx.beginPath(); ctx.arc(hx - 0.5, hy - 1, hr + 0.9, Math.PI * 0.92, Math.PI * 2.02); ctx.quadraticCurveTo(hx + 6, hy - 4, hx + 2, hy - 3.5); ctx.quadraticCurveTo(hx - 3, hy - 2, hx - hr + 1, hy + 2); ctx.fill();
  if (L.hairStyle === 'bun') circle(hx - 9, hy - 6, 5);
  if (L.hairStyle === 'messy') { ctx.beginPath(); ctx.moveTo(hx - 8, hy - 7); ctx.lineTo(hx - 5, hy - 13.5); ctx.lineTo(hx - 1, hy - 8.5); ctx.lineTo(hx + 3, hy - 13.5); ctx.lineTo(hx + 7, hy - 7); ctx.fill(); }
  if (L.hairStyle === 'long') { ctx.beginPath(); ctx.moveTo(hx - 9, hy - 3); ctx.quadraticCurveTo(hx - 13, hy + 10, hx - 8, hy + 18); ctx.lineTo(hx - 3, hy + 6); ctx.fill(); }
  if (!C('#000').startsWith('#fff') && Cfg.hq) { ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(hx - 0.5, hy - 1, hr - 1.5, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.moveTo(hx - 2, hy - 9); ctx.lineTo(hx - 4, hy - 4); ctx.moveTo(hx + 2, hy - 9.5); ctx.lineTo(hx + 1, hy - 5); ctx.stroke(); }
}
function drawHuman(o) {
  const L = o.look, C = o.flash ? () => '#ffffff' : c => c;
  const mv = o.moving || 0, ph = o.walk || 0, sw = Math.sin(ph) * 0.75 * mv, bob = Math.abs(Math.cos(ph)) * 1.6 * mv, fat = o.fat || 1, th = Math.min(fat, 1.4);
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.facing * o.s, o.s); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.translate(0, -bob);
  if (!o.robe) { drawLeg(-sw, C(shade(L.pants, -28)), C(shade(L.boots, -20)), ph + Math.PI, mv, 8 * th); drawLeg(sw, C(L.pants), C(L.boots), ph, mv, 8 * th); }
  ctx.save(); ctx.translate(0, -24); ctx.rotate((o.hunch || 0) * 0.4);
  const A2 = armAngles(o, sw);
  const stump = (sx2, sy2, a, sk, sl) => { const ex = sx2 + Math.sin(a) * 4, ey = sy2 + Math.cos(a) * 4; limb(sx2, sy2, ex, ey, 3.5 * th, 3.2 * th, sl); ctx.fillStyle = C('#8a0a14'); circle(ex, ey, 3 * th); ctx.fillStyle = C('#e8dcc0'); circle(ex, ey, 1.2 * th); return { x: ex, y: ey, a }; };
  const back = o.lostB ? stump(-2, -17, A2.ba, 0, C(shade(L.sleeve || L.shirt, -30))) : drawArm(-2, -17, A2.ba, A2.bb, C(shade(L.skin, -30)), C(shade(L.sleeve || L.shirt, -30)), th);
  if (o.back) o.back(C, back);
  if (o.robe) { ctx.fillStyle = C(L.shirt); ctx.beginPath(); ctx.moveTo(-9 * fat, -21); ctx.lineTo(9 * fat, -21); ctx.lineTo(15 * fat, 24); for (let i = 0; i <= 5; i++) ctx.lineTo(15 * fat - i * 6 * fat, 24 - (i % 2) * 6 + Math.sin(G.time * 0.1 + i) * 2); ctx.lineTo(-15 * fat, 24); ctx.closePath(); if (OL) { ctx.strokeStyle = OL; ctx.lineWidth = 2.6; ctx.stroke(); } ctx.fill(); if (!o.flash) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.moveTo(-9 * fat, -21); ctx.lineTo(-15 * fat, 24); ctx.lineTo(-4 * fat, 24); ctx.lineTo(-3 * fat, -21); ctx.fill(); } }
  if (!o.robe) drawTorso(o, L, C, fat);
  if (L.shirt2) { ctx.fillStyle = C(L.shirt2); ctx.fillRect(-9 * fat, -9, 18 * fat, 3); ctx.fillRect(-9 * fat, -2, 18 * fat, 2); }
  if (o.body) o.body(C, fat);
  const hx = 2 + (o.hunch || 0) * 3, hy = -29, hr = 9;
  if (L.hairStyle === 'long') { ctx.fillStyle = C(L.hair); ctx.beginPath(); ctx.roundRect(hx - 11, hy - 6, 10, 26, 4); ctx.fill(); }
  drawHeadPro(o, L, C, hx, hy, hr);
  drawHairPro(L, C, hx, hy, hr);
  if (o.head) o.head(C, hx, hy, hr);
  const front = o.lostF ? stump(1, -17, A2.fa, 0, C(L.sleeve || L.shirt)) : drawArm(1, -17, A2.fa, A2.fb, C(L.skin), C(L.sleeve || L.shirt), th);
  if (o.front && !o.lostF) o.front(C, front, back);
  ctx.restore(); ctx.restore();
}
let OL = '#0b0609';
function inHand(h, fn) { ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(Math.atan2(Math.cos(h.a), Math.sin(h.a))); fn(); ctx.restore(); }
const aimArm = a => Math.atan2(Math.abs(Math.cos(a)), Math.sin(a));
