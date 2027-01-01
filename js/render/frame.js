'use strict';
// lighting: darkness mask with holes cut by each light, then additive colour
function collectLights() {
  const L = [], c = G.cam, inView = (x, y, r) => x + r > c.x && x - r < c.x + VW && y + r > c.y && y - r < c.y + VIEW_H;
  const p = player;
  if (p && G.state !== 'over' && G.state !== 'dying') { L.push({ x: p.x, y: p.y - 20, r: G.blackout ? 90 : 210, i: G.blackout ? 0.8 : 0.9 }); L.push({ cone: true, x: p.x, y: p.y - 12, a: p.aim, len: G.blackout ? 560 : 470, spread: 0.48, i: G.blackout ? 1 : 0.95 }); if (p.muzzle > 0) L.push({ x: p.x + Math.cos(p.aim) * 20, y: p.y - 20, r: 120, i: 0.9, col: p.id === 'aris' ? 'rgba(255,120,40,0.35)' : 'rgba(255,230,180,0.25)' }); }
  if (G.cage && obstacles.includes(G.cage)) L.push({ x: G.cage.x + G.cage.w / 2, y: G.cage.y - 10, r: 125, i: 1 }); // v70.2: Leo stays visible in his cage
  for (const o of obstacles) {
    if (o.type === 'lamp' && !o.style && o.on && inView(o.x, o.y, 260)) { const fl = hash(Math.floor(G.time / 5) + o.x) > 0.04 ? 1 : 0.4; L.push({ x: o.x + 22, y: o.y + 40, r: 230, i: 0.9 * fl, col: `rgba(255,200,130,${0.16 * fl})` }); }
    if (o.type === 'car' && o.burning && inView(o.x, o.y, 260)) L.push({ x: o.x + o.w / 2, y: o.y, r: 210 + Math.sin(G.time * 0.3 + o.x) * 15, i: 0.85, col: 'rgba(255,110,30,0.28)' });
    if (o.fuse > 0) L.push({ x: o.x, y: o.y, r: 90, i: 0.8, col: 'rgba(255,140,40,0.3)' });
    if (o.type === 'turret' && o.flash > 0) L.push({ x: o.x + 12, y: o.y - 10, r: 90, i: 0.8, col: 'rgba(255,230,160,0.3)' });
    if (o.type === 'core' && inView(o.x, o.y, 200)) L.push({ x: o.x + o.w / 2, y: o.y, r: 150, i: 0.7, col: 'rgba(80,255,120,0.2)' });
    if (o.police && inView(o.x, o.y, 300)) { const on = G.time % 20 < 10; L.push({ x: o.x + o.w * 0.4, y: o.y - 20, r: 200, i: 0.75, col: on ? 'rgba(255,30,30,0.35)' : 'rgba(40,80,255,0.35)' }); }
    if (o.hazard && (G.time + o.x) % 50 < 25 && inView(o.x, o.y, 120)) { L.push({ x: o.x + 4, y: o.y + o.d - 18, r: 60, i: 0.6, col: 'rgba(255,150,30,0.3)' }); L.push({ x: o.x + o.w - 4, y: o.y + o.d - 18, r: 60, i: 0.6, col: 'rgba(255,150,30,0.3)' }); }
  }
  for (const f of fires) if (inView(f.x, f.y, 200)) L.push({ x: f.x, y: f.y - 10, r: f.r * 2.6 + Math.sin(G.time * 0.4 + f.x) * 8, i: 0.85, col: 'rgba(255,120,30,0.25)' });
  for (const s of shots) if (s.kind === 'flame' && G.time % 2 === 0) L.push({ x: s.x, y: s.y - 20, r: 70, i: 0.6, col: 'rgba(255,120,30,0.12)' });
  for (const s of shots) if (s.kind === 'flare') L.push({ x: s.x, y: s.y - s.z, r: 100, i: 0.8, col: 'rgba(255,140,50,0.3)' });
  for (const a of acids) if (inView(a.x, a.y, 80)) L.push({ x: a.x, y: a.y, r: 60, i: 0.5, col: 'rgba(130,255,50,0.15)' });
  for (const f of flashes) { const k = f.life / f.max; L.push({ x: f.x, y: f.y, r: f.r * (0.6 + k * 0.4), i: k, col: f.col }); }
  for (const b of buildings) if (b.sign && inView(b.x + 60, G.L.TOP - 85, 200)) L.push({ x: b.x + 60, y: G.L.TOP - 60, r: 150, i: 0.55, col: b.sign[1] + '33' });
  if (G.boss) L.push({ x: G.boss.x, y: G.boss.y - 50, r: 110, i: 0.5 });
  if (G.L.theme !== 'streets' && !G.blackout && !(G.flickT > 0)) themeLights(L, inView);
  if (G.L.ch === 'carnival' && !G.blackout) { const cols = ['rgba(255,70,60,0.36)', 'rgba(255,210,50,0.32)', 'rgba(70,150,255,0.36)', 'rgba(80,230,120,0.3)'], per = Cfg.flashes === false ? 150 : 55; // v69.10: fairground lights, on and off
    for (let i = Math.floor((G.cam.x - 300) / 420); i <= (G.cam.x + VW + 300) / 420; i++) { const ph = Math.floor((G.time + hash(i * 1.7) * 400) / per) % 5; if (ph === 4) continue; const x = i * 420 + hash(i * 2.3) * 200, y = i % 2 ? G.L.TOP + 120 : G.L.BOT - 120; if (inView(x, y, 220)) L.push({ x, y, r: 175, i: 0.55, col: cols[(ph + i) % 4] }); } }
  if (G.blackout && G.time % 90 < 45) for (const o of obstacles) if (o.type === 'lamp' && inView(o.x, o.y, 200) && hash(o.x) > 0.6) L.push({ x: o.x + 22, y: o.y + 40, r: 70, i: 0.5, col: 'rgba(255,40,40,0.12)' });
  for (const e of eshots) if (e.kind === 'orb') L.push({ x: e.x, y: e.y - e.z, r: 70, i: 0.6, col: 'rgba(190,80,255,0.3)' });
  const S = G.L.plan.safe; if (S && inView(S.door, G.L.TOP, 300)) { const ph = G.phase; L.push({ x: S.door, y: G.L.TOP - 70, r: 120, i: 0.6, col: ph === 'enter' ? 'rgba(60,255,100,0.35)' : ph === 'hold' ? 'rgba(255,200,0,0.25)' : 'rgba(255,40,40,0.25)' }); if (G.doorOpen > 0) L.push({ x: S.door, y: G.L.TOP + 30, r: 260 * G.doorOpen, i: 0.9, col: 'rgba(255,210,140,0.35)' }); L.push({ x: (S.fx + S.fx2) / 2, y: G.L.TOP + S.fy / 2, r: 200, i: 0.35 }); }
  for (const a of allies) L.push({ x: a.x, y: a.y - 20, r: 90, i: 0.5, col: 'rgba(160,120,255,0.2)' });
  if (buddy && G.state !== 'over') L.push({ x: buddy.x, y: buddy.y - 20, r: G.blackout ? 60 : 130, i: 0.7 });
  for (const h of [p && G.state !== 'over' ? p : null, G.state !== 'over' ? buddy : null, ...(G.actors || []).filter(x => !x.gone)]) if (h) L.push({ x: h.x, y: h.y - 30, r: 74, i: 1 }); // v70: the survivors stay in clear light, with their true colours
  return L;
}
/* v43: ZOOM (Settings: Normal / Close / Closer) - the camera moves in around the hero so everything looks bigger on small phones */
const ZOOMS = [1, 1.2, 1.4];
function gZoom() { return ZOOMS[Cfg.zoomI === undefined ? (isTouch && innerHeight <= 430 ? 1 : 0) : Cfg.zoomI] || 1; }
function zoomCalc() { const Z = gZoom(), cw = VW / Z, ch = VIEW_H / Z; if (Z <= 1 || !player) { G.zf = null; return; }
  const tx = clamp(player.x, G.cam.x + cw / 2, G.cam.x + VW - cw / 2), ty = clamp(player.y - 30, G.cam.y + ch / 2, G.cam.y + VIEW_H - ch / 2);
  if (!G.zf || Math.abs(G.zf.x - tx) > 400) G.zf = { x: tx, y: ty }; else { G.zf.x += (tx - G.zf.x) * 0.2; G.zf.y += (ty - G.zf.y) * 0.2; } G.zf.z = Z; }
function zoomApply() { zoomCalc(); const f = G.zf; if (!f) return; ctx.translate(G.cam.x + VW / 2, G.cam.y + VIEW_H / 2); ctx.scale(f.z, f.z); ctx.translate(-f.x, -f.y); }
function renderLighting(lights) {
  const lw = lightC.width, lh = lightC.height;
  lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.globalCompositeOperation = 'source-over';
  const bk = G.bolt > 0 && Cfg.hq && Cfg.flashes !== false ? ([1, 1, 0.2, 0, 0.9, 0.7, 0.4][Math.floor((26 - G.bolt) / 2)] || 0.15 * G.bolt / 12) : 0;
  lctx.fillStyle = `rgba(${({ streets: '6,8,24', highway: '20,11,3', army: '10,11,4' })[G.L.ch] || '4,2,12'},${Math.min(0.97, (G.blackout ? 0.96 : G.flickT > 0 ? Math.max(G.L.dark, 0.9) : G.L.dark * (G.L.ch === 'metro' ? 1 : 0.62)) * (1 - bk * 0.75))})`; lctx.fillRect(0, 0, lw, lh);
  lctx.globalCompositeOperation = 'destination-out';
  lctx.setTransform(LQ, 0, 0, LQ, -G.cam.x * LQ, -G.cam.y * LQ);
  for (const l of lights) {
    if (l.cone) { const g = lctx.createRadialGradient(l.x, l.y, 10, l.x, l.y, l.len); g.addColorStop(0, `rgba(0,0,0,${l.i})`); g.addColorStop(0.6, `rgba(0,0,0,${l.i * 0.6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); lctx.fillStyle = g; lctx.beginPath(); lctx.moveTo(l.x, l.y); lctx.arc(l.x, l.y, l.len, l.a - l.spread, l.a + l.spread); lctx.closePath(); lctx.fill(); }
    else if (l.r > 0) { if (!lightPic) lightPic = radialPic([[0, 'rgba(0,0,0,1)'], [0.5, 'rgba(0,0,0,0.7)'], [1, 'rgba(0,0,0,0)']], 256); lctx.globalAlpha = clamp(l.i, 0, 1); lctx.drawImage(lightPic, l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); lctx.globalAlpha = 1; }
  }
  lctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(lightC, G.cam.x, G.cam.y, lw / LQ, lh / LQ);
  ctx.globalCompositeOperation = 'lighter';
  for (const l of lights) if (l.col) glow(l.x, l.y, (l.r || 100) * 0.8, l.col);
  ctx.globalCompositeOperation = 'source-over';
}
/* v70.14: when the crowd covers your hero, a see-through copy is drawn on top so you never lose yourself */
function drawHeroThrough() { const p = player; if (!p || !p._sid || G.state !== 'play' || p.rollT > 0 || !sprOK(p.id)) return; let n = 0; for (const z of enemies) if (!z.dead && z.y > p.y && z.y - p.y < 70 && Math.abs(z.x - p.x) < 34) n++; if (n) drawSpr(p._sid, p.x, p.y, p._sc, p._fx, p._fi, { ring: true, alpha: 0.55, noShadow: true }); }
function drawAfterLight() {
  drawHeroThrough();
  // lit windows, neon, eyes, lamp beams, fire glow (all additive)
  const c = G.cam, T = G.L.TOP;
  ctx.globalCompositeOperation = 'lighter';
  for (const b of buildings) { if (G.blackout || G.flickT > 0 || b.x > c.x + VW || b.x + b.w < c.x) continue; for (const w of b.lit) { ctx.fillStyle = 'rgba(255,190,90,0.35)'; ctx.fillRect(w.x, w.y, 22, 28); } if (b.sign) { const on = hash(Math.floor(G.time / 8) + b.x) > 0.06; if (on) { ctx.font = 'bold 18px Bebas Neue, Impact, sans-serif'; ctx.fillStyle = b.sign[1]; ctx.fillText(b.sign[0], b.x + 30, T - 78); glow(b.x + 60, T - 85, 70, b.sign[1] + '40'); } } }
  for (const o of obstacles) if (o.type === 'lamp' && !o.style && o.on && o.x > c.x - 100 && o.x < c.x + VW + 100) { const bx = o.x + 27, by = o.y - 148; const g = ctx.createLinearGradient(0, by, 0, o.y + 30); g.addColorStop(0, 'rgba(255,220,150,0.18)'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - 6, by); ctx.lineTo(bx + 6, by); ctx.lineTo(bx + 60, o.y + 30); ctx.lineTo(bx - 60, o.y + 30); ctx.fill(); }
  if (Cfg.hq) {
    const refl = (x, y, rx, ry, col) => { const g = ctx.createRadialGradient(x, y, 0, x, y, ry); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.translate(x, y); ctx.scale(rx / ry, 1); ctx.translate(-x, -y); ctx.fillStyle = g; ctx.fillRect(x - ry, y - ry, ry * 2, ry * 2); ctx.restore(); };
    for (const o of obstacles) { if (o.x < c.x - 150 || o.x > c.x + VW + 150) continue;
      if (o.type === 'lamp' && !o.style && o.on) refl(o.x + 27, o.y + 60, 16, 70, 'rgba(255,215,150,0.14)');
      else if (o.type === 'car' && o.burning) refl(o.x + o.w / 2, o.y + o.d + 40, 30, 60, 'rgba(255,120,40,0.12)');
      else if (o.police) refl(o.x + o.w * 0.4, o.y + o.d + 40, 26, 70, G.time % 20 < 10 ? 'rgba(255,40,40,0.16)' : 'rgba(50,90,255,0.16)'); }
    for (const b of buildings) if (b.sign && b.x + 60 > c.x - 100 && b.x < c.x + VW + 100 && hash(Math.floor(G.time / 8) + b.x) > 0.06) refl(b.x + 70, T + 45, 34, 60, b.sign[1] + '26');
    for (const f of fires) if (f.x > c.x - 100 && f.x < c.x + VW + 100) refl(f.x, f.y + 20, f.r * 0.6, f.r * 1.2, 'rgba(255,120,40,0.1)');
  }
  const pl = player; if (pl && pl.muzzle > 0) { const mx = pl.x + Math.cos(pl.aim) * 26, my = pl.y - 22 + Math.sin(pl.aim) * 16, k = pl.muzzle / 6; glow(mx, my, 26 * k + 8, pl.id === 'aris' ? 'rgba(255,140,40,0.9)' : 'rgba(255,240,200,0.7)'); ctx.strokeStyle = `rgba(255,240,200,${k})`; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = pl.aim + i * Math.PI / 2 + 0.4; ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a) * 9 * k, my + Math.sin(a) * 9 * k); } ctx.stroke(); }
  for (const z of enemies) { if (z.d.dummy) continue; if (z.d.crawler) { if (z.emerge <= 0) { ctx.fillStyle = '#ffcc00'; circle(z.x + z.face * 22, z.y - 17, 1.8); glow(z.x + z.face * 22, z.y - 17, 8, 'rgba(255,200,0,0.6)'); } continue; } if (z.phased) continue; if (z.x < c.x - 30 || z.x > c.x + VW + 30 || z.d.robot) { if (z.d.robot) { ctx.fillStyle = '#ff2222'; circle(z.x + z.face * 22, z.y - 27, 2.2); glow(z.x + z.face * 22, z.y - 27, 10, 'rgba(255,0,0,0.6)'); } continue; } const s = z.type === 'puker' ? 0.85 : 0.88, hu = z.d.hunch || 0; const ex = z.x + z.face * (7 + hu * 6) * s, ey = z.y - (53 - hu * 4) * s; ctx.fillStyle = z.d.armor ? '#ffcc00' : '#ff3030'; circle(ex, ey, 1.8); glow(ex, ey, 9, z.d.armor ? 'rgba(255,200,0,0.55)' : 'rgba(255,30,30,0.55)'); }
  if (G.boss) { const b = G.boss, ey = { ironhide: 92, matriarch: 126, subjectzero: 100, necromancer: 108 }[b.type] || 92, ec = { ironhide: 'rgba(255,200,0,0.7)', matriarch: 'rgba(255,170,0,0.7)', subjectzero: 'rgba(60,255,100,0.7)', necromancer: 'rgba(100,255,140,0.8)' }[b.type]; if (ec && !b.inVat && (b.fade || 0) < 0.6) glow(b.x + b.face * 9, b.y - (b.z || 0) - ey, 14, ec); }
  drawWarnsAndGas();
  for (const s of shots) { const y = s.y - s.z; if (s.kind === 'flame') { glow(s.x, y, s.r * 1.8, 'rgba(255,130,30,0.45)'); continue; } if (s.kind === 'flare') glow(s.x, y, 24, 'rgba(255,140,40,0.7)'); else glow(s.x, y, 12, s.kind === 'bolt' ? 'rgba(255,230,180,0.35)' : 'rgba(200,180,255,0.4)'); }
  for (const s of skybolts) if (sprOK('fx')) { fxDraw('bolt', 0, s.x, s.y - s.z - 14, 34, Math.PI / 2); ctx.strokeStyle = 'rgba(255,240,180,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(s.x, s.y, 20 + s.z * 0.05, 9, 0, 0, Math.PI * 2); ctx.stroke(); } else { ctx.strokeStyle = 'rgba(255,240,180,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s.x, s.y - s.z - 40); ctx.lineTo(s.x, s.y - s.z); ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,180,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(s.x, s.y, 20 + s.z * 0.05, 9, 0, 0, Math.PI * 2); ctx.stroke(); }
  for (const k of pickups) { const y = k.y - k.z - 8; glow(k.x, y, k.type === 'blood' ? 14 : 22, k.type === 'blood' ? 'rgba(255,0,40,0.55)' : k.type === 'heal' ? 'rgba(80,255,120,0.5)' : 'rgba(255,200,40,0.5)'); }
  drawParts(true);
  ctx.globalCompositeOperation = 'source-over';
  drawTelegraphs();
  for (const o of obstacles) drawObstacleMarks(o);
  drawSafeMarker();
  for (const o of obstacles) drawBarricadeBar(o);
  drawBuddyTag();
  drawRepairIcon();
  for (const z of enemies) drawHpBar(z);
}
/* telegraphs & shockwaves (always readable) */
function drawTelegraphs() {
  for (const t of teles) if (t.kind === 'line') { const b = t.follow; const x = b ? b.x : t.x, y = b ? b.y : t.y, a = b ? b.ang : t.a; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = `rgba(255,30,30,${0.18 + (G.time % 10 < 5 ? 0.1 : 0)})`; ctx.fillRect(0, -t.w / 2, t.len, t.w); ctx.strokeStyle = 'rgba(255,60,60,0.7)'; ctx.lineWidth = 2; ctx.strokeRect(0, -t.w / 2, t.len, t.w); ctx.restore(); }
  for (const r of rings) { if (r.delay > 0) continue; ctx.strokeStyle = 'rgba(255,170,50,0.85)'; ctx.lineWidth = r.thick; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.7, 0, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,180,0.9)'; ctx.lineWidth = 3; ctx.stroke(); }
}
/* barrel warning and bomb countdown */
function drawObstacleMarks(o) {
  if (o.type === 'barrel' && o.hp > 0 && player && dist(player, { x: o.x, y: o.y }) < 300) { ctx.fillStyle = 'rgba(255,200,40,0.8)'; ctx.font = 'bold 9px Barlow, sans-serif'; ctx.fillText('⚠', o.x + 8, o.y - o.h - 4); }
  if (o.type === 'barrel' && o.tf > 0 && o.hp > 0 && !(o.fuse > 0)) { const n = Math.ceil(o.tf / 60), k = (o.tf % 60) / 60, cx = o.x + o.w / 2, cy = o.y - o.h - 18; ctx.save(); ctx.textAlign = 'center'; ctx.font = `900 ${22 + k * 8}px Barlow, sans-serif`; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText(n, cx, cy); ctx.fillStyle = n === 1 ? '#ff3344' : '#ffcc33'; ctx.fillText(n, cx, cy); ctx.restore(); } // v64: bomb countdown
}
/* arrow to the safe house and to its door */
function drawSafeMarker() {
  const Sf = G.L.plan.safe;
  if (Sf && G.phase === 'toSafe' && G.endT <= 0) { const mx = (Sf.fx + Sf.fx2) / 2 - 40, my = G.L.TOP + Sf.fy + 12, b = Math.sin(G.time * 0.12) * 5; ctx.fillStyle = 'rgba(60,255,110,0.85)'; ctx.beginPath(); ctx.moveTo(mx, my - 26 + b); ctx.lineTo(mx - 14, my - 46 + b); ctx.lineTo(mx + 14, my - 46 + b); ctx.fill(); ctx.strokeStyle = 'rgba(60,255,110,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(mx, my - 8, 30, 12, 0, 0, Math.PI * 2); ctx.stroke();
    if (player && (player.x < G.cam.x + 40 || Math.hypot(mx - player.x, my - player.y) > 500)) { const a = Math.atan2(my - player.y, mx - player.x); ctx.save(); ctx.translate(player.x + Math.cos(a) * 60, player.y - 30 + Math.sin(a) * 40); ctx.rotate(a); ctx.fillStyle = 'rgba(60,255,110,0.8)'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-6, -8); ctx.lineTo(-2, 0); ctx.lineTo(-6, 8); ctx.fill(); ctx.restore(); } }
  if (G.phase === 'enter' && Sf) { const b = Math.sin(G.time * 0.15) * 5; ctx.fillStyle = '#33ff66'; ctx.beginPath(); ctx.moveTo(Sf.door, G.L.TOP + 4 + b); ctx.lineTo(Sf.door - 12, G.L.TOP + 22 + b); ctx.lineTo(Sf.door + 12, G.L.TOP + 22 + b); ctx.fill(); }
}
function drawBarricadeBar(o) {
  if (o.type === 'barricade' && !o.gap && o.hp < o.max && o.x > G.cam.x - 50 && o.x < G.cam.x + VW + 50) { const bx = o.x + o.w / 2 - 16, by = o.y - o.h - 10; ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(bx, by, 32, 4); ctx.fillStyle = o.broken ? '#ff4444' : '#ffaa33'; ctx.fillRect(bx, by, 32 * o.hp / o.max, 4); if (o.broken) { ctx.fillStyle = '#ffcc66'; ctx.font = 'bold 10px Barlow, sans-serif'; ctx.fillText('🔨', bx + 10, by - 3); } }
}
function drawRepairIcon() {
  if (player && player.repairing > 0) { ctx.font = 'bold 14px Barlow, sans-serif'; ctx.fillText('🔨', player.x + 10, player.y - 62 + Math.sin(G.time * 0.6) * 3); }
}
function drawHpBar(z) {
  if (z.flash > 0) z.barT = G.time + 100; // v70.14: fewer health bars
  if (z.hp < z.max && z.max > 3 && z.emerge <= 0 && (z.elite || z.d.hp >= 12 || G.time < z.barT)) { ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(z.x - 14, z.y - 62, 28, 4); ctx.fillStyle = Cfg.cb ? '#ff9900' : '#ff2222'; ctx.fillRect(z.x - 14, z.y - 62, 28 * Math.max(0, z.hp / z.max), 4); }
}
/* every standing thing on screen. k = ground y (also the drawing order), f = draw call in world coordinates.
   x, w, h, b = centre, width, height above and depth below the ground line: the 3D renderer uses them to cut each sprite out.
   lit: 0 = glows by itself, o = the obstacle it belongs to */
function collectSprites() {
  const list = [], c = G.cam;
  for (const o of obstacles) if (o.x + o.w > c.x - 60 && o.x < c.x + VW + 60) list.push({ k: o.y + o.d, x: o.x + o.w / 2, w: o.w + 90, h: (o.h || 40) + o.d + 80, o, f: () => drawObstacle(o) });
  for (const z of enemies) if (z.x > c.x - 60 && z.x < c.x + VW + 60) list.push({ k: z.y, x: z.x, w: 150 * Math.max(1, (z.sc || 1) * (z.d.s || 1)), h: 130 * Math.max(1, (z.sc || 1) * (z.d.s || 1)), f: z.robo !== undefined && sprOK('robodog') ? () => drawRoboDog(z) : z.robo !== undefined ? () => { ctx.save(); try { ctx.filter = 'grayscale(1) brightness(1.35) contrast(1.15)'; } catch (e) {} drawEnemy(z); ctx.restore(); drawRoboExtras(z); } : () => drawEnemy(z) });
  if (G.rocco) list.push({ k: G.rocco.y + 30, x: G.rocco.x, w: 320, h: 230, f: drawRocco });
  for (const a of allies) list.push({ k: a.y, x: a.x, f: () => drawAlly(a) });
  if (buddy) list.push({ k: buddy.y, x: buddy.x, w: 180, f: () => drawBuddy(buddy) });
  if (G.crab && G.state !== 'menu') list.push({ k: G.crab.y, x: G.crab.x, f: () => drawCrab(G.crab) });
  if (G.cat && G.state !== 'menu') list.push({ k: G.cat.y, x: G.cat.x, f: () => drawRunCat(G.cat) });
  if (G.decoy && G.state !== 'menu') { const D = G.decoy; D.face = D.vx >= 0 ? 1 : -1; list.push({ k: D.y, x: D.x, f: () => drawRunCat(D) }); }
  for (const a of (G.actors || [])) if (!a.gone) list.push({ k: a.y, x: a.x, w: 200, h: 170, f: () => { drawHero(a); actorTag(a); } });
  for (const k of pickups) list.push({ k: k.y, x: k.x, w: 60, h: 60 + k.z, f: () => drawPickup(k) });
  if (G.boss) list.push({ k: G.boss.y, x: G.boss.x, w: 380, h: 300 + (G.boss.z || 0), f: () => drawBoss(G.boss) });
  if (G.state !== 'dying' && G.state !== 'over') list.push({ k: player.y, x: player.x, w: 200, h: 150, f: () => drawHero(player) });
  else if (player && sprOK(player.id)) { const D = SPR[player.id].s.die, k = clamp(1 - (G.dieT || 0) / 55, 0, 0.999); list.push({ k: player.y, x: player.x, w: 200, h: 150, f: () => drawSpr(player.id, player.x, player.y, 1.03, player.face || 1, D[Math.floor(k * D.length)]) }); }
  for (const e of eshots) list.push({ k: e.y, x: e.x, w: 60, h: 40 + e.z, b: 30, f: () => drawEShot(e) });
  for (const s of shots) list.push({ k: s.y, x: s.x, w: s.kind === 'flame' ? 110 : 50, h: 60 + s.z, b: 30, f: () => drawShot(s) });
  if (sprOK('fx')) {
    for (const f of fires) if (f.x > c.x - 120 && f.x < c.x + VW + 120) list.push({ k: f.y, x: f.x, w: f.r * 3, h: f.r * 3, b: f.r * 0.5, lit: 0, f: () => fxDraw('fire', Math.floor(G.time / 5 + f.x * 0.13), f.x, f.y + f.r * 0.25, f.r * 2.4, 0, Math.min(1, f.life / 30)) });
    for (const b of G.frostB || []) { const k = b.t / b.T, x = lerp(b.x0, b.x1, k), y = lerp(b.y0, b.y1, k); list.push({ k: y, x, w: 50, f: () => fxDraw('frost', 0, x, y - 30 - Math.sin(k * Math.PI) * 60, 20, b.t * 0.35) }); }
    for (const e of G.fxA || []) list.push({ k: e.y, x: e.x, w: e.w * 1.3, h: e.w * 1.3, b: e.w * 0.3, f: () => fxDraw('ice', Math.floor(e.t / 5), e.x, e.y + e.w * 0.12, e.w, 0, e.t > 24 ? (30 - e.t) / 6 : 1) });
  }
  if (G.pk) list.push({ k: player.y + 1, x: player.x, w: 320, h: 200, b: 60, lit: 0, f: drawPerkFx });
  if (G.survivor) list.push({ k: G.survivor.y + 30, x: G.survivor.x, w: 180, h: 170, f: drawSurvivor });
  s2List(list);
  if (G.state !== 'dying' && G.state !== 'over') list.push({ k: player.y - 0.5, x: player.x, w: 50, h: 12, lit: 0, f: () => { ctx.strokeStyle = 'rgba(255,236,170,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(player.x, player.y + 1, 19, 7, 0, 0, Math.PI * 2); ctx.stroke(); } }); // v70: a ring under your hero
  return list;
}
function render() {
  ctx = mainCtx;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#050002'; ctx.fillRect(0, 0, SW, SH);
  OL = Cfg.hq ? '#0b0609' : null;
  const menuUp = !$('startScreen').classList.contains('hidden');
  if (G.state === 'base' && !menuUp) { window.TR2_OFF = true; const q = [Cfg.hq, Cfg.lite, G.lite]; Cfg.hq = true; Cfg.lite = G.lite = false; OL = '#0b0609'; try { renderHideout(); } finally { window.TR2_OFF = false; [Cfg.hq, Cfg.lite, G.lite] = q; } return; } // v62: posters and signs in the Hideout stay in English
  if (menuUp && !G.uiMenu) { G.uiMenu = true; hideGameUI(); }
  if (menuUp && G.state === 'base') { G.state = 'menu'; Amb.stop(); if (Music.on) { Music.stop(); Music.play('menu'); } }
  if (!player || G.state === 'menu' || !$('startScreen').classList.contains('hidden')) { if (player && G.state !== 'menu' && G.state !== 'play') { G.state = 'menu'; player = null; buddy = null; } renderMenuBg(); return; }
  if (window.R3D && R3D.active()) { R3D.render(); return; } // Three.js renderer (js/render3d), on with ?r=3d
  for (const b of buildings) if (b.cv && (b.x + b.w < G.cam.x - 900 || b.x > G.cam.x + VW + 900)) b.cv = null;
  const sx = G.shake > 0 && Cfg.shake ? rand(-1, 1) * G.shake : 0, sy = G.shake > 0 && Cfg.shake ? rand(-1, 1) * G.shake : 0;
  ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, (-G.cam.x + sx) * DPR * SCALE, (-G.cam.y + sy) * DPR * SCALE);
  zoomApply();
  if (G.zoomV > 1.002) { const fx = clamp(G.focus ? G.focus.x : G.cam.x + VW / 2, G.cam.x + VW * 0.3, G.cam.x + VW * 0.7), fy = clamp(G.focus ? G.focus.y - 40 : G.cam.y + VIEW_H / 2, G.cam.y + VIEW_H * 0.3, G.cam.y + VIEW_H * 0.7); ctx.translate(fx, fy); ctx.scale(G.zoomV, G.zoomV); ctx.translate(-fx, -fy); }
  drawGround(); drawShadows(); drawTags(); drawSide();
  { const ck = ckOn() && !!G.L.ch && !!chImg(G.L.ch); if (ck) ckDraw('w'); for (const b of buildings) if (b.x + b.w > G.cam.x - 10 && b.x < G.cam.x + VW + 10 && !(ck && ckWallB(b))) drawBuilding(b); ckIdle(); }
  drawSafeDoor(); chDecor(); drawFinish();
  const c = G.cam, list = collectSprites();
  list.sort((a, b) => a.k - b.k); for (const it of list) it.f();
  // bottom wall (front-most)
  const th = G.L.theme; if (th === 'streets') {
  box(c.x - 60, G.L.BOT, VW + 120, 24, 30, '#3a3438', '#262024'); ctx.fillStyle = '#4a4448'; for (let x = Math.floor((c.x - 60) / 80) * 80; x < c.x + VW + 60; x += 80) ctx.fillRect(x, G.L.BOT - 30, 6, 24); } else if (th === 'lab') { box(c.x - 60, G.L.BOT, VW + 120, 20, 8, '#5a6a6e', '#3a4448'); ctx.strokeStyle = '#6a7a7e'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(c.x - 60, G.L.BOT - 34); ctx.lineTo(c.x + VW + 60, G.L.BOT - 34); for (let x = Math.floor((c.x - 60) / 60) * 60; x < c.x + VW + 60; x += 60) { ctx.moveTo(x, G.L.BOT - 8); ctx.lineTo(x, G.L.BOT - 34); } ctx.stroke(); } else if (th === 'crypt') { box(c.x - 60, G.L.BOT, VW + 120, 24, 30, '#4a4252', '#2e2834'); ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let x = Math.floor((c.x - 60) / 40) * 40; x < c.x + VW + 60; x += 40) ctx.fillRect(x, G.L.BOT - 6, 2, 30); }
  drawParts(false);
  renderLighting(collectLights());
  drawAfterLight();
  drawWeather(); modDrawWorld();
  drawAimLine();
  drawRescueRange(); drawBanter(); drawTexts(); try { drawPointers(); } catch (e) { }
  drawScreenFx();
}
/* vignette, hit flash, slow motion bars and edge arrows, in screen space */
function drawScreenFx() {
  ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0);
  const vg = ctx.createRadialGradient(VW / 2, VIEW_H / 2, VIEW_H * 0.4, VW / 2, VIEW_H / 2, VW * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.38)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VIEW_H);
  if (player.hp < player.max * 0.3 && G.state === 'play') { const a = 0.22 + Math.sin(G.time * 0.15) * 0.12, rg = ctx.createRadialGradient(VW / 2, VIEW_H / 2, VIEW_H * 0.3, VW / 2, VIEW_H / 2, VW * 0.7); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, `rgba(200,0,0,${a})`); ctx.fillStyle = rg; ctx.fillRect(0, 0, VW, VIEW_H); }
  if (G.flash > 0) { ctx.fillStyle = `rgba(${G.flashCol},${Math.min(Cfg.flashes === false ? 0.06 : 1, G.flash / 30 * (G.slowmo > 0 ? 0.35 : 1))})`; ctx.fillRect(0, 0, VW, VIEW_H); }   // v69.7: Settings > Screen flashes off = only a faint tint
  if (G.slowmo > 0) { const k = Math.min(1, G.slowmo / 20); ctx.fillStyle = `rgba(0,0,0,${0.18 * k})`; ctx.fillRect(0, 0, VW, 36 * k); ctx.fillRect(0, VIEW_H - 36 * k, VW, 36 * k); }
  modDrawScreen();
  if (G.bolt > 0 && Cfg.hq) { const k = [1, 1, 0.2, 0, 0.9, 0.7, 0.4][Math.floor((26 - G.bolt) / 2)] || 0; if (k) { ctx.fillStyle = `rgba(200,210,255,${k * 0.22})`; ctx.fillRect(0, 0, VW, VIEW_H); } }
  drawEdgeArrows(); drawCues();
}
function drawAimLine() {
  const p = player; if (!p || G.state !== 'play' || !Cfg.aimLine) return;
  if (!(G.time - p.lastFire < 10 || (In.aimOn && In.fire))) return;
  const len = p.id === 'ben' ? 90 : 170, sx = p.x + Math.cos(p.aim) * 18, sy = p.y - 22 + Math.sin(p.aim) * 14;
  ctx.save(); ctx.setLineDash([5, 7]); ctx.lineDashOffset = -G.time * 0.8; ctx.strokeStyle = 'rgba(255,50,60,0.45)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(p.aim) * len, sy + Math.sin(p.aim) * len); ctx.stroke(); ctx.restore();
}
function eliteCues() { if (G.time % 20) return; for (const z of enemies) if (z.elite && !z.dead && !z.cued && z.emerge <= 0) { z.cued = 1; cue(z.x, z.y, '💀', 'elite' + (z.id || z.x)); } }
function drawEdgeArrows() {
  if (G.state !== 'play') return; const c = G.cam, m = 26; let n = 0;
  for (const z of enemies) {
    if (z.dead || z.emerge > 0 || n > 5) continue;
    const sx = z.x - c.x, sy = z.y - 30 - c.y; if (sx > 0 && sx < VW && sy > 0 && sy < VIEW_H) continue;
    const dx = sx - VW / 2, dy = sy - VIEW_H / 2, d = Math.hypot(z.x - player.x, z.y - player.y); if (d > 480) continue;
    const k = Math.min((VW / 2 - m) / Math.abs(dx || 1e-3), (VIEW_H / 2 - m) / Math.abs(dy || 1e-3)), ax = VW / 2 + dx * k, ay = VIEW_H / 2 + dy * k, a = Math.atan2(dy, dx);
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(a); ctx.globalAlpha = clamp(1.3 - d / 480, 0.2, 0.85); ctx.scale(0.8, 0.8); ctx.fillStyle = z.d.armor ? '#ffcc33' : '#ff2a3a'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -8); ctx.lineTo(-2, 0); ctx.lineTo(-6, 8); ctx.fill(); ctx.restore(); n++;
  }
  ctx.globalAlpha = 1;
}
const menuZ = [], menuH = [];
function menuFight(t, GY, H2) {
  // v50: Ben stands in front and smashes whatever reaches the group (the runners); the others stay behind him and shoot only now and then
  if (menuH.length !== HERO_ORDER.length) { menuH.length = 0; const back = HERO_ORDER.filter(id => id !== 'ben'); back.forEach((id, k) => menuH.push(fakeHero(id, { x: 40 + k * 50, y: GY + (k % 2 ? 114 : 76), face: 1, forceAim: true, shotT: -999, cd: 40 + k * 37 }))); if (HERO_ORDER.includes('ben')) menuH.push(fakeHero('ben', { x: 40 + back.length * 50 + 46, y: GY + 96, face: 1, forceAim: true, shotT: -999, cd: 20 })); }
  menuZ.forEach(z => { if (z.hp === undefined) { z.hp = z.type === 'armored' ? 5 : 3; } });
  for (const h of menuH) {
    h.atkAnim = Math.max(0, h.atkAnim - 1); h.lastFire = G.time - (t - h.shotT); if (--h.cd > 0) continue;
    const melee = h.id === 'ben'; let tg = null, bd = melee ? 70 : 520;
    for (const z of menuZ) { const d = z.x - h.x; if (z.hp > 0 && d > -20 && d < bd && (melee ? Math.abs(z.y - h.y) < 90 : Math.abs(z.y - h.y) < 70 && z.type !== 'sprinter')) { bd = d; tg = z; } }
    if (!tg) { h.cd = 6; continue; }
    h.aim = Math.atan2(tg.y - h.y, tg.x - h.x); h.shotT = t; h.cd = melee ? 24 : 80 + randi(0, 110);
    if (melee) { h.atkAnim = 12; tg.hp--; tg.flash = 5; tg.x += 14; }
    else { const sx = h.x + 28, sy = h.y - 36, a2 = Math.atan2(tg.y - 34 - sy, tg.x - sx), sp = h.id === 'maya' ? 13 : h.id === 'chloe' ? 10 : 11; (G.mPr = G.mPr || []).push({ x: sx, y: sy, z: 0, vx: Math.cos(a2) * sp, vy: Math.sin(a2) * sp, kind: { maya: 'bolt', aris: 'flare', chloe: 'knife', leo: 'bullet' }[h.id] || 'bullet', rot: 0, tg, l: 60 }); }
  }
  const bn = menuH.find(h => h.id === 'ben'), front = bn ? bn.x - 30 : Math.min(...menuH.map(h => h.x)) + 30;
  for (let i = menuZ.length - 1; i >= 0; i--) { const z = menuZ[i]; if (z.hp > 0 && z.x < front) z.hp = 0; if (z.hp <= 0) { (G.mBl = G.mBl || []).push({ x: z.x, y: z.y, l: 160 }); menuZ.splice(i, 1); continue; } z.x += z.vx; z.walk += Math.abs(z.vx) * 0.16 + 0.05; if (z.flash > 0) z.flash--; if (z.x < -60) menuZ.splice(i, 1); }
  for (const q of G.mPr || []) { q.x += q.vx; q.y += q.vy; q.rot += 0.5; q.l--; const z = q.tg; if (z && z.hp > 0 && Math.abs(q.x - z.x) < 14 && Math.abs(q.y - (z.y - 34)) < 34) { z.hp--; z.flash = 5; z.x += 4; q.l = 0; } }
  if (G.mPr) G.mPr = G.mPr.filter(q => q.l > 0);
  for (const b of G.mBl || []) { b.l--; ctx.fillStyle = `rgba(110,0,10,${Math.min(0.7, b.l / 120)})`; ellipse(b.x, b.y + 2, 18, 6); circle(b.x + 12, b.y - 1, 4); }
  if (G.mBl) G.mBl = G.mBl.filter(b => b.l > 0);
  const all = [...menuZ.map(z => ({ y: z.y, z })), ...menuH.map(h => ({ y: h.y, h }))].sort((a, b) => a.y - b.y);
  for (const o of all) {
    const m = o.z || o.h; ctx.save(); ctx.translate(m.x, m.y); ctx.scale(1.3, 1.3); ctx.translate(-m.x, -m.y); // v70.3: bigger fighters on the menu
    if (o.z) { const z = o.z; ctx.fillStyle = 'rgba(0,0,0,0.4)'; ellipse(z.x, z.y + 1, 14, 5); const bob = -Math.abs(Math.sin(z.walk * 1.5)) * 0.8; z.y += bob; drawEnemy(z); z.y -= bob; }
    else { const h = o.h; ctx.fillStyle = 'rgba(0,0,0,0.45)'; ellipse(h.x, h.y + 1, 14, 5); drawHero(h, true); }
    ctx.restore();
  }
  for (const q of G.mPr || []) { if (q.kind === 'flare') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,120,40,0.35)'; circle(q.x - q.vx * 0.6, q.y - q.vy * 0.6, 7); circle(q.x, q.y, 9); ctx.restore(); } drawShot(q); }
}
function renderMenuBg() {
  G.menuT++; ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0);
  const t = G.menuT, H2 = VIEW_H, GY = H2 - 130;
  if (!G.mBolt) G.mBolt = 0; if (G.mBolt > 0) G.mBolt--; else if (Math.random() < 0.002) G.mBolt = 18;
  const g = ctx.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#05030c'); g.addColorStop(0.55, '#1a0818'); g.addColorStop(1, '#4a1418'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, H2);
  for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(255,255,255,${0.15 + hash(i) * 0.5 * (0.6 + 0.4 * Math.sin(t * 0.03 + i))})`; ctx.fillRect(hash(i * 3) * VW, hash(i * 7) * GY * 0.55, 1.4, 1.4); }
  // moon + clouds
  const mx = VW * 0.7, my = 74; ctx.globalCompositeOperation = 'lighter'; glow(mx, my, 190, 'rgba(255,200,170,0.2)'); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#f0e2d0'; circle(mx, my, 48); ctx.fillStyle = 'rgba(180,160,150,0.35)'; circle(mx - 13, my - 10, 10); circle(mx + 15, my + 13, 6); circle(mx + 8, my - 19, 5); circle(mx - 4, my + 18, 4);
  for (let k = 0; k < 5; k++) { const cx = ((k * 260 + t * (0.15 + k * 0.04)) % (VW + 400)) - 200, cy = 40 + k * 22; ctx.fillStyle = `rgba(40,20,40,${0.55 - k * 0.06})`; ctx.beginPath(); ctx.ellipse(cx, cy, 110, 14, 0, 0, 7); ctx.ellipse(cx + 50, cy - 8, 60, 12, 0, 0, 7); ctx.fill(); }
  // searchlights
  for (let k = 0; k < 2; k++) { const bx = VW * (0.2 + k * 0.55), a = -Math.PI / 2 + Math.sin(t * 0.008 + k * 2) * 0.6; const gr = ctx.createLinearGradient(bx, GY, bx + Math.cos(a) * 500, GY + Math.sin(a) * 500); gr.addColorStop(0, 'rgba(255,240,200,0.12)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(bx, GY - 60); ctx.lineTo(bx + Math.cos(a - 0.07) * 600, GY - 60 + Math.sin(a - 0.07) * 600); ctx.lineTo(bx + Math.cos(a + 0.07) * 600, GY - 60 + Math.sin(a + 0.07) * 600); ctx.fill(); }
  // far skyline
  for (let i = 0; i < 18; i++) { const bw = 60 + hash(i + 40) * 70, bh = 90 + hash(i + 50) * 160, bx = ((i * 95 - t * 0.08) % (VW + 200) + VW + 200) % (VW + 200) - 100; ctx.fillStyle = '#1c0c1a'; ctx.fillRect(bx, GY - bh, bw, bh + 10); if (hash(i + 3) > 0.6) { ctx.fillRect(bx + bw * 0.45, GY - bh - 24, 3, 24); ctx.fillStyle = t % 80 < 40 ? '#ff2a2a' : '#4a0a0a'; circle(bx + bw * 0.45 + 1.5, GY - bh - 25, 2); } }
  // fire glow on horizon
  ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const fx = VW * (0.15 + k * 0.38), fl = 0.8 + Math.sin(t * 0.07 + k * 3) * 0.15; glow(fx, GY, 170 * fl, `rgba(255,90,30,${0.16 * fl})`); } ctx.globalCompositeOperation = 'source-over';
  for (let k = 0; k < 3; k++) { const fx = VW * (0.15 + k * 0.38); for (let q = 0; q < 3; q++) { const ph = ((t * 0.004 + q / 3 + k * 0.2) % 1); ctx.fillStyle = `rgba(30,20,30,${0.5 * (1 - ph)})`; circle(fx + Math.sin(ph * 6 + k) * 30 + ph * 60, GY - 40 - ph * 200, 20 + ph * 50); } }
  // near skyline with windows
  for (let i = 0; i < 12; i++) { const bw = 90 + hash(i) * 80, bh = 120 + hash(i + 9) * 150, bx = ((i * 140 - t * 0.2) % (VW + 240) + VW + 240) % (VW + 240) - 120; ctx.fillStyle = '#100810'; ctx.fillRect(bx, GY - bh, bw, bh + 10); ctx.fillStyle = '#1e101c'; ctx.fillRect(bx, GY - bh, bw, 4);
    for (let r = 0; r < bh / 26 - 1; r++) for (let c = 0; c < Math.floor(bw / 22); c++) { const hv = hash(i * 100 + r * 10 + c); if (hv > 0.78) { const fl = hv > 0.97 && hash(Math.floor(t / 6) + i + r) > 0.5; ctx.fillStyle = fl ? '#2a1a10' : hv > 0.9 ? '#ffcf7a' : '#c88a40'; ctx.fillRect(bx + 8 + c * 22, GY - bh + 14 + r * 26, 9, 12); } } }
  // street
  const sg = ctx.createLinearGradient(0, GY, 0, H2); sg.addColorStop(0, '#221a1e'); sg.addColorStop(1, '#0e0a0c'); ctx.fillStyle = sg; ctx.fillRect(0, GY, VW, H2 - GY); ctx.fillStyle = '#3a3034'; ctx.fillRect(0, GY, VW, 4);
  ctx.fillStyle = 'rgba(255,200,80,0.25)'; for (let x = (-(t * 0.6) % 80); x < VW; x += 80) ctx.fillRect(x, GY + 62, 40, 3);
  // rooftop with survivors and a campfire (left)
  const rx = 26, ry = GY - 70; ctx.fillStyle = '#0a060a'; ctx.fillRect(0, ry, rx + 150, GY - ry + 4); ctx.fillStyle = '#1e141a'; ctx.fillRect(0, ry - 4, rx + 154, 6);
  const fx = rx + 70, fl = 0.85 + Math.sin(t * 0.3) * 0.1 + hash(t) * 0.08; ctx.globalCompositeOperation = 'lighter'; glow(fx, ry - 10, 90 * fl, 'rgba(255,140,50,0.35)'); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#3a2214'; ctx.fillRect(fx - 12, ry - 6, 24, 5); for (let k = 0; k < 3; k++) { ctx.fillStyle = ['#ff5a1a', '#ffaa30', '#fff0a0'][k]; ctx.beginPath(); ctx.moveTo(fx - 9 + k * 3, ry - 5); ctx.quadraticCurveTo(fx + Math.sin(t * 0.25 + k) * 4, ry - 26 * fl + k * 6, fx + 9 - k * 3, ry - 5); ctx.fill(); }
  if (t % 6 === 0) { G.mEmb = G.mEmb || []; G.mEmb.push({ x: fx + rand(-6, 6), y: ry - 14, vx: rand(-0.3, 0.5), vy: rand(-1.2, -0.6), l: 70 }); } for (const e of G.mEmb || []) { e.x += e.vx; e.y += e.vy; e.l--; ctx.fillStyle = `rgba(255,${150 + e.l},60,${e.l / 70})`; ctx.fillRect(e.x, e.y, 2, 2); } if (G.mEmb) G.mEmb = G.mEmb.filter(e => e.l > 0);
  if (menuZ.length < 7 && Math.random() < 0.02) { const types = ['shambler', 'shambler', 'sprinter', 'puker', 'armored']; const type = types[randi(0, 4)], d = ZT[type]; menuZ.push({ type, d, x: VW + 40, y: VIEW_H - rand(12, 56), r: d.r, vx: -d.spd * 0.5, vy: 0, face: -1, walk: 0, flash: 0, emerge: 0, state: 'walk', stun: 0, burn: 0, t: 0 }); }
  // rain + lightning
  ctx.strokeStyle = 'rgba(170,180,220,0.22)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 90; i++) { const x = (hash(i) * (VW + 100) + t * 3) % (VW + 100) - 50, y = (hash(i * 3) * H2 + t * (9 + hash(i) * 4)) % H2; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 11); } ctx.stroke();
  if (G.mBolt > 0) { ctx.fillStyle = `rgba(200,200,255,${G.mBolt % 6 < 3 ? 0.18 : 0.06})`; ctx.fillRect(0, 0, VW, H2); if (G.mBolt === 17) SFX.thunder && A.ctx && SFX.thunder(); }
  const vg = ctx.createRadialGradient(VW / 2, H2 / 2, 80, VW / 2, H2 / 2, VW * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0.25)'); vg.addColorStop(1, 'rgba(0,0,0,0.75)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, H2);
  menuFight(t, GY, H2); // v70: drawn after the darkening, so the characters keep their colours
}
