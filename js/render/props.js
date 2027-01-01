'use strict';
function drawDrum(o, t) {
  const st = o.style === 'lab' ? 'lab' : o.style === 'crypt' ? 'crypt' : 'oil', fl = o.fuse > 0 && t % 6 < 3;
  const P = { oil: ['#d22a22', '#7a1010', '#ff6a50', '#5a0c0c'], lab: ['#3a9a2e', '#1a4a14', '#8aff6a', '#123a0e'], crypt: ['#7a5232', '#3a2414', '#b08050', '#2a1a0e'] }[st];
  const cx = o.x + o.w / 2, rx = o.w / 2 + 1, ry = Math.min(o.d / 2, rx * 0.42), top = o.y + o.d - o.h + ry, bot = o.y + o.d - ry;
  // body with cylinder shading
  const g = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
  if (fl) { g.addColorStop(0, '#fff'); g.addColorStop(1, '#ffd0c0'); } else { g.addColorStop(0, P[1]); g.addColorStop(0.28, P[2]); g.addColorStop(0.45, P[0]); g.addColorStop(1, P[3]); }
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - rx, top); ctx.lineTo(cx - rx, bot); ctx.ellipse(cx, bot, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(cx + rx, top); ctx.closePath(); ctx.fill();
  if (OL) { ctx.strokeStyle = OL; ctx.lineWidth = 1.6; ctx.stroke(); }
  // raised ribs
  const H = bot - top;
  for (const f of [0.3, 0.7]) { const yy = top + H * f; ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(cx, yy + 1, rx, ry, 0, 0, Math.PI); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(cx, yy - 0.5, rx, ry, 0, 0.3, Math.PI - 0.3); ctx.stroke(); }
  // label
  const ly = top + H * 0.5;
  if (st === 'oil') { ctx.fillStyle = '#ffcc22'; ctx.beginPath(); ctx.moveTo(cx - 2, ly - 6); ctx.lineTo(cx + 4, ly); ctx.lineTo(cx - 2, ly + 6); ctx.lineTo(cx - 8, ly); ctx.fill(); ctx.fillStyle = '#c02020'; ctx.beginPath(); ctx.moveTo(cx - 2, ly - 3.5); ctx.quadraticCurveTo(cx + 1.5, ly + 1, cx - 2, ly + 3); ctx.quadraticCurveTo(cx - 5.5, ly + 1, cx - 2, ly - 3.5); ctx.fill(); }
  else if (st === 'lab') { ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 10px Barlow, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('☣', cx - 2, ly + 4); ctx.textAlign = 'left'; }
  else { ctx.fillStyle = '#2a2a2a'; ctx.fillRect(cx - rx, top + H * 0.3 - 1.5, rx * 2, 3); ctx.fillRect(cx - rx, top + H * 0.7 - 1.5, rx * 2, 3); ctx.fillStyle = '#ddd'; ctx.font = 'bold 7px Barlow, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('XXX', cx - 2, ly + 3); ctx.textAlign = 'left'; }
  // dent + rust/drip
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(cx + rx * 0.45, top + H * 0.82, 3, 2, 0.4, 0, 7); ctx.fill();
  if (st !== 'crypt') { ctx.fillStyle = st === 'lab' ? 'rgba(160,255,90,0.8)' : 'rgba(30,20,10,0.6)'; ctx.fillRect(cx - rx * 0.55, top - 1, 2, 7 + Math.sin(t * 0.02 + o.x) * 1.5); }
  // lid
  ctx.fillStyle = fl ? '#fff' : P[2]; ctx.beginPath(); ctx.ellipse(cx, top, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); if (OL) { ctx.strokeStyle = OL; ctx.lineWidth = 1.4; ctx.stroke(); }
  ctx.fillStyle = fl ? '#fff' : P[0]; ctx.beginPath(); ctx.ellipse(cx, top + 0.6, rx - 2.5, ry - 1.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(cx, top + 1.4, rx - 4, ry - 2.6, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = st === 'crypt' ? '#222' : '#c8c8c8'; ctx.beginPath(); ctx.ellipse(cx + rx * 0.45, top, 2.6, 1.6, 0, 0, 7); ctx.fill();
  if (st === 'lab') { ctx.fillStyle = 'rgba(160,255,90,0.6)'; ctx.beginPath(); ctx.ellipse(cx - 3, top + 1, 4, 1.6, 0, 0, 7); ctx.fill(); }
  // fuse: sparks + warning
  if (o.fuse > 0) { ctx.globalCompositeOperation = 'lighter'; glow(cx, top - 4, 22, 'rgba(255,140,40,0.5)'); ctx.globalCompositeOperation = 'source-over'; if (t % 4 === 0) sparks(cx + rand(-4, 4), o.y + o.d / 2, 1, '#ffcc33', o.h + 4); }
}
/* v48: chapters 5-8 swap the base props for their own sheet (a list = pick one per spot) */
const PROP_SKIN = {
  mall: { _: 'p_mall', _sc: { escalator: 0.75, fountain: 0.85 }, lamp_metro: 'lamp', lamp: 'lamp', bench: 'bench', vending: ['claw', 'mannequin', 'claw'], train: ['escalator', 'fountain'], turnstile: 'shutter', crate_metro: 'cart', pillar_tile: ['fountain', 'mannequin', 'claw'] },
  harbor: { _: 'p_harbor', _sc: { boat: 0.72, post: 0.7, buoy: 0.75 }, lamp: 'lamp', car_wreck: ['container', 'boat', 'container'], car_police: 'container', car_burn: 'boat', dumpster: ['traps', 'post'], barrier: 'sandbag', crate: ['crates', 'buoy', 'crates'] },
  carnival: { _: 'p_carn', _sc: { booth: 0.62, horse: 0.72, bell: 0.55, stall: 0.85 }, lamp: 'lamp', car_wreck: ['coaster', 'horse', 'booth', 'bell'], car_police: 'booth', car_burn: 'popcorn', dumpster: ['stall', 'bell', 'popcorn'], barrier: 'fence' },
  hive: { _: 'p_hive', candelabra: 'shroom', brazier: 'shroom', pillar_skull: ['tank', 'sign', 'cocoon'], tomb1: 'eggs', tomb2: 'cocoon', tomb3: 'eggs', sarc: ['mound', 'heart', 'mound'], crypt_gate: 'wall', crate_metro: 'eggs', keg: 'eggs' }
};
function propImg(k, cx, by, tw, th, flip, opt) {
  { const ch = G.L && G.L.ch, M = ch && PROP_SKIN[ch]; if (M && M[k] !== undefined) { const v = M[k], kk = Array.isArray(v) ? v[Math.floor(hash(Math.round(cx) * 0.131 + Math.round(by) * 0.071) * v.length) % v.length] : v, S2 = SPR[M._];
    if (S2 && S2.img && S2.s[kk]) { const f = S2.f[S2.s[kk][0]], sc = (tw ? tw / f[2] : th / f[3]) * ((M._sc && M._sc[kk]) || 1), w = f[2] * sc, h = f[3] * sc; opt = opt || {}; if (opt.shadow !== false) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(cx, by - 3, w * 0.46, Math.max(5, w * 0.09), 0, 0, 7); ctx.fill(); }
      ctx.save(); ctx.translate(cx, by); if (flip < 0) ctx.scale(-1, 1); if (opt.alpha !== undefined) ctx.globalAlpha *= opt.alpha; ctx.drawImage(opt.flash && sprWhite(S2) ? S2.white : S2.img, f[0], f[1], f[2], f[3], -w / 2, -h, w, h); ctx.restore(); return { w, h }; } } }
  let S = SPR.props, fi = S.s[k]; if (!fi) { S = SPR.props2; fi = S && S.img && S.s[k]; } if (!fi) return false; const f = S.f[fi[0]], sc = tw ? tw / f[2] : th / f[3], w = f[2] * sc, h = f[3] * sc; opt = opt || {};
  if (opt.shadow !== false) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(cx, by - 3, w * 0.46, Math.max(5, w * 0.09), 0, 0, 7); ctx.fill(); }
  ctx.save(); ctx.translate(cx, by); if (flip < 0) ctx.scale(-1, 1); if (opt.alpha !== undefined) ctx.globalAlpha *= opt.alpha;
  ctx.drawImage(opt.flash && sprWhite(S) ? S.white : S.img, f[0], f[1], f[2], f[3], -w / 2, -h, w, h); ctx.restore(); return { w, h };
}
function drawPropSpr(o) {
  if (!SPR.props || !SPR.props.img || Cfg.vecArt) return false; const cx = o.x + o.w / 2, by = o.y + o.d, fl = hash(o.x * 0.37 + o.y) > 0.5 ? -1 : 1, th = G.L && G.L.theme;
  switch (o.type) {
    case 'car': if (o.burning) return !!propImg('car_burn', cx, by + 6, o.w * 1.2, 0, fl); return !!propImg(o.police ? 'car_police' : 'car_wreck', cx, by + 6, o.w * 1.14, 0, fl);
    case 'barrel': if (o.style === 'lab' || o.style === 'crypt') return !!propImg(o.style === 'lab' ? 'barrel_toxic' : 'keg', cx, by + 2, o.w + (o.style === 'lab' ? 10 : 6), 0, 1, { flash: o.fuse > 0 && G.time % 6 < 3 }); return !!propImg('barrel', cx, by + 2, o.w + 4, 0, 1, { flash: o.fuse > 0 && G.time % 6 < 3 });
    case 'crate': if (o.gold) return !!propImg('crate_gold', cx, by + 3, o.w * 1.3, 0, fl); return !!propImg(th === 'metro' || th === 'crypt' ? 'crate_metro' : 'crate', cx, by + 3, o.w * 1.25, 0, fl);
    case 'dumpster': return !!propImg('dumpster', cx, by + 4, o.w * 1.2, 0, fl);
    case 'barrier': { const st = o.style || 'streets'; return !!propImg(st === 'streets' ? 'barrier' : st === 'metro' ? 'turnstile' : st === 'lab' ? 'hazard' : 'crypt_gate', cx, by + 4, o.w * (st === 'metro' ? 1.12 : 1.05), 0, 1); }
    case 'lamp': if (o.style) { const k = { metro: 'lamp_metro', lab: 'lamp_lab', crypt: 'candelabra' }[o.style]; return !!k && !!propImg(k, cx, by + 2, 0, o.style === 'crypt' ? 110 : o.h + (o.style === 'lab' ? 30 : 20), 1, { shadow: o.style === 'crypt' }); } return !!propImg('lamp', cx, by + 2, 0, o.h + 14, 1, { shadow: false });
    case 'cage': return o !== G.cage && !!propImg('cage', cx, by + 4, o.w * 1.15, 0, 1); // v70.2: Leo's cage is drawn below, with Leo in it
    case 'train': return !!propImg('train', cx, by + 4, o.w * 1.04, 0, 1);
    case 'pillar': if (o.style !== 'metro' && o.style !== 'crypt') return false; return !!propImg(o.style === 'metro' ? 'pillar_tile' : 'pillar_skull', cx, by + 4, 0, o.h + o.d * 0.5, 1);
    case 'bench': return !!propImg('bench', cx, by + 4, o.w * 1.15, 0, fl);
    case 'vending': return !!propImg('vending', cx, by + 4, 0, (o.h + o.d) * 1.05, 1);
    case 'vat': return !!propImg('vat', cx, by + 4, 0, (o.h + o.d) * 0.95, 1);
    case 'labtable': return !!propImg('labtable', cx, by + 4, o.w * 1.1, 0, fl);
    case 'server': return !!propImg('server', cx, by + 4, 0, o.h + o.d, 1);
    case 'tomb': return !!propImg(o.seed > 0.5 ? 'sarc' : ['tomb1', 'tomb2', 'tomb3'][Math.floor(o.seed * 6) % 3], cx, by + 4, o.seed > 0.5 ? o.w * 1.15 : 0, o.seed > 0.5 ? 0 : o.h + o.d + 26, fl);
    case 'brazier': return !!propImg('brazier', cx, by + 4, 0, (o.h + o.d) * 1.3, 1);
    case 'core': { const fl2 = o.flash > 0; if (fl2) o.flash--; const r = propImg('core', cx, by + 4, o.w * 1.6, 0, 1, { flash: fl2 }); if (!r) return false;
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(cx - 30, by - r.h - 10, 60, 6); ctx.fillStyle = Cfg.cb ? '#3fa9ff' : '#50ff78'; ctx.fillRect(cx - 29, by - r.h - 9, 58 * o.hp / o.max, 4); return true; }
    case 'turret': { const dir = Math.cos(o.ang) >= 0 ? 1 : -1, r = propImg(o.heavy ? 'mgnest' : 'sentry', o.heavy ? o.x + 16 : o.x + 12, by + 2, o.heavy ? 84 : 46, 0, dir); if (!r) return false;
      if (o.flash > 0) { ctx.fillStyle = 'rgba(255,220,90,0.9)'; circle((o.heavy ? o.x + 16 : o.x + 12) + dir * r.w * 0.48, by - r.h * (o.heavy ? 0.78 : 0.62), 5); } return true; }
    case 'speaker': { const f = o.life % 36 < 6 ? 1.06 : 1; return !!propImg('speaker', cx, by + 3, 0, (o.h + o.d) * 1.15 * f, 1); }
    case 'barricade': { if (o.broken || (o.gate && !o.gap) || !drawWall(o)) return false; drawWallFx(o); return true; }
  }
  return false;
}
/* v70.5: Rescue Leo's cage is a glass cell: it cracks as the lock is picked and shatters when he is free */
const CRACKS = [[0.18,0.30,9],[0.82,0.62,8],[0.30,0.78,7],[0.70,0.22,9],[0.55,0.55,11],[0.12,0.60,7],[0.88,0.34,8]];
function drawGlassCage(o) {
  const x = o.x, w = o.w, cx = x + w / 2, floor = o.y + o.d - 4, h = 112, top = floor - h, dp = 18, pr = G.rescueP || 0, free = pr >= 1;
  sprOK('leo');
  const rect = (a, b, c, d, col) => { ctx.fillStyle = col; ctx.fillRect(a, b, c, d); };
  ctx.save();
  rect(x - 6, floor - 4, w + 12, 14, '#23242b'); rect(x - 6, floor - 4, w + 12, 4, '#565a66'); // metal base
  for (let i = 0; i < 7; i++) rect(x - 4 + i * (w + 4) / 7, floor + 3, 8, 4, '#d8a820');
  if (!free) { rect(x + 8, top - dp, w - 16, h, 'rgba(90,190,220,0.16)'); rect(x + 8, top - dp, 3, h, '#5a606c'); rect(x + w - 11, top - dp, 3, h, '#5a606c'); }
  drawHero(fakeHero('leo', { x: cx, y: floor - 3, face: Math.sin(G.time * 0.02) > 0 ? 1 : -1, walk: G.time * 0.05 }), true);
  if (!free) {
    rect(x + 3, top, w - 6, h - 4, 'rgba(150,225,255,0.10)');
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.moveTo(x + 12, top + 8); ctx.lineTo(x + 30, top + 8); ctx.lineTo(x + 8, top + 64); ctx.lineTo(x + 8, top + 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.09)'; ctx.beginPath(); ctx.moveTo(x + w - 14, top + 46); ctx.lineTo(x + w - 8, top + 46); ctx.lineTo(x + w - 34, top + h - 12); ctx.lineTo(x + w - 46, top + h - 12); ctx.closePath(); ctx.fill();
    const n = Math.min(CRACKS.length, Math.floor(pr * (CRACKS.length + 1)));
    ctx.strokeStyle = 'rgba(235,250,255,0.85)'; ctx.lineWidth = 1;
    for (let i = 0; i < n; i++) { const [u, v, m] = CRACKS[i], px = x + 4 + u * (w - 8), py = top + v * (h - 8), L = 10 + pr * 14; ctx.beginPath();
      for (let k = 0; k < m; k++) { const an = k / m * 6.283 + i, l = L * (0.45 + ((k * 37 + i * 11) % 10) / 14); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(an) * l * 0.55, py + Math.sin(an + 0.3) * l * 0.55); ctx.lineTo(px + Math.cos(an) * l, py + Math.sin(an) * l); } ctx.stroke(); }
  } else { ctx.fillStyle = 'rgba(200,240,255,0.85)'; for (let i = 0; i < 34; i++) { const px = x - 24 + (i * 47) % (w + 48), py = floor + 4 - ((i * 29) % 14); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 7, py + 2); ctx.lineTo(px + 2, py - 6 - i % 4); ctx.closePath(); ctx.fill(); } }
  for (const px of [x - 2, x + w - 5]) { rect(px, top - 2, 7, h, '#383b45'); rect(px + 1, top - 2, 2, h, '#8a90a0'); }
  rect(x - 6, top - 10, w + 12, 11, '#383b45'); rect(x - 6, top - 10, w + 12, 3, '#8a90a0'); rect(x + 4, top - 6, w - 8, 2, free ? '#55ff88' : '#30e0d0');
  rect(x + w - 8, floor - 56, 13, 18, '#1c1d22'); rect(x + w - 5, floor - 53, 7, 5, free ? '#55ff88' : '#ff4444'); for (let i = 0; i < 6; i++) rect(x + w - 5 + (i % 3) * 3, floor - 45 + (i / 3 | 0) * 3, 2, 2, '#c8a040'); // lock keypad
  ctx.restore();
  rect(x - 6, top - 24, w + 12, 7, 'rgba(0,0,0,0.6)'); rect(x - 5, top - 23, (w + 10) * pr, 5, '#30e0d0');
  const ln = G.hero === 'maya' ? ['MAYA?! IS THAT YOU?', 'I knew you\'d come!', 'Almost got the lock...', 'Behind you, sis!'] : ['Get me out of here!', 'Almost got the lock...', 'Watch out!', 'Are you a friend of Maya?'];
      const tx3 = ln[Math.floor(G.time / 200) % ln.length]; ctx.font = 'bold 10px Barlow, sans-serif'; const lw3 = ctx.measureText(tx3).width + 12; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.roundRect(cx - lw3 / 2, top - 42, lw3, 16, 8); ctx.fill(); ctx.fillStyle = '#222'; ctx.textAlign = 'center'; ctx.fillText(tx3, cx, top - 30); ctx.textAlign = 'left';
}
function drawRescueRange() { const c = G.cage; if (!c || !G.bonus || G.bonus.id !== 'rescue' || !obstacles.includes(c) || G.rescueP >= 1) return; const cx = c.x + c.w / 2, cy = c.y + c.d / 2, near = Math.hypot(player.x - cx, player.y - cy) < 280;
  ctx.save(); ctx.strokeStyle = near ? 'rgba(48,224,208,0.55)' : 'rgba(255,110,90,0.75)'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -(G.time % 24); ctx.beginPath(); ctx.arc(cx, cy, 280, 0, 6.2832); ctx.stroke(); ctx.restore(); }
function drawObstacle(o) {
  if (drawPropSpr(o)) return;
  const t = G.time;
  switch (o.type) {
    case 'car': drawCar(o); break;
    case 'train': case 'pillar': case 'bench': case 'vending': case 'vat': case 'labtable': case 'server': case 'tomb': case 'brazier': drawThemeProp(o); break;
    case 'barrier': if (o.style && o.style !== 'streets') { const st = o.style;
      if (st === 'metro') { box(o.x, o.y, o.w, o.d, o.h + 8, '#6a6e70', '#4a4e50'); ctx.fillStyle = '#c8ccd0'; for (let yy = o.y + 10; yy < o.y + o.d; yy += 20) { ctx.fillRect(o.x - 14, yy - o.h, 14, 3); } ctx.fillStyle = '#33ff66'; ctx.fillRect(o.x + 8, o.y - o.h - 4, 8, 4); }
      else if (st === 'lab') { box(o.x, o.y, o.w, o.d, o.h + 30, '#5a6468', '#3a4448'); ctx.fillStyle = '#ffcc00'; for (let yy = o.y - o.h - 26; yy < o.y + o.d - o.h - 30; yy += 14) ctx.fillRect(o.x, yy, o.w, 6); ctx.fillStyle = G.time % 30 < 15 ? '#ff2222' : '#551111'; circle(o.x + 13, o.y - o.h - 32, 3); }
      else { ctx.strokeStyle = '#3a3238'; ctx.lineWidth = 4; for (let yy = o.y + 6; yy < o.y + o.d; yy += 14) { ctx.beginPath(); ctx.moveTo(o.x + 13, yy); ctx.lineTo(o.x + 13, yy - o.h - 40); ctx.stroke(); } ctx.fillStyle = '#4a4048'; ctx.fillRect(o.x, o.y - o.h - 44, o.w, 6); ctx.fillRect(o.x, o.y + o.d - 22, o.w, 5); ctx.fillStyle = '#8a7a50'; for (let yy = o.y + 6; yy < o.y + o.d; yy += 14) { ctx.beginPath(); ctx.moveTo(o.x + 10, yy - o.h - 40); ctx.lineTo(o.x + 13, yy - o.h - 50); ctx.lineTo(o.x + 16, yy - o.h - 40); ctx.fill(); } }
      break; }
      box(o.x, o.y, o.w, o.d, o.h, '#8a8a90', '#5e5e66'); ctx.fillStyle = '#c03030'; for (let i = 0; i < 4; i++) ctx.fillRect(o.x + 6 + i * 22, o.y + o.d - o.h + 6, 11, 6); break;
    case 'dumpster': box(o.x, o.y, o.w, o.d, o.h, '#2a5a3a', '#1e4229'); ctx.fillStyle = '#163020'; ctx.fillRect(o.x - 2, o.y - o.h - 3, o.w + 4, 6); ctx.fillStyle = '#ddd'; ctx.font = 'bold 7px Barlow, sans-serif'; ctx.fillText('WASTE', o.x + 22, o.y + o.d - 12); break;
    case 'crate': if (o.gold) { box(o.x, o.y, o.w, o.d, o.h, '#f0c040', '#b08418'); ctx.strokeStyle = '#7a5a10'; ctx.lineWidth = 2; ctx.strokeRect(o.x + 3, o.y + o.d - o.h + 3, o.w - 6, o.h - 6); ctx.fillStyle = '#fff6c0'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('★', o.x + o.w / 2 - 5, o.y + o.d - o.h / 2 + 4); if (G.time % 12 === 0) part({ x: o.x + rand(0, o.w), y: o.y + o.d / 2, z: rand(10, o.h + 10), vz: 0.8, g: 0, life: 30, size: 2.4, color: '#ffe680', kind: 'spark' }); break; } box(o.x, o.y, o.w, o.d, o.h, '#9a6c38', '#6e4a22'); ctx.strokeStyle = '#4a3014'; ctx.lineWidth = 2; ctx.beginPath(); const fy = o.y + o.d - o.h; ctx.moveTo(o.x + 3, fy + 3); ctx.lineTo(o.x + o.w - 3, o.y + o.d - 3); ctx.moveTo(o.x + o.w - 3, fy + 3); ctx.lineTo(o.x + 3, o.y + o.d - 3); ctx.stroke(); ctx.strokeRect(o.x + 1, fy + 1, o.w - 2, o.h - 2); break;
    case 'barrel': drawDrum(o, t); break;
    case 'lamp': if (o.style) drawThemeLamp(o); else drawLamp(o); break;
    case 'barricade': drawBarricade(o); break;
    case 'turret': if (o.heavy) { const cx = o.x + 16, by = o.y + o.d; for (let k = 0; k < 5; k++) { ctx.fillStyle = k % 2 ? '#7a6a48' : '#8a7a56'; ctx.beginPath(); ctx.roundRect(cx - 26 + k * 10, by - 10 - (k % 2) * 3, 14, 10, 4); ctx.fill(); }
      ctx.fillStyle = '#3a3a40'; ctx.fillRect(cx - 3, by - 26, 6, 14); ctx.save(); ctx.translate(cx, by - 28); ctx.scale(1, 0.75); ctx.rotate(o.ang); ctx.fillStyle = '#2a2e34'; ctx.fillRect(-10, -7, 20, 14); ctx.fillStyle = '#1a1e24'; ctx.fillRect(8, -5, 26, 3); ctx.fillRect(8, 2, 26, 3); ctx.fillStyle = '#c8a030'; ctx.fillRect(-6, 6, 10, 4); if (o.flash > 0) { ctx.fillStyle = '#ffdd66'; ctx.beginPath(); ctx.arc(36, 0, 6, 0, 7); ctx.fill(); } ctx.restore(); break; }
    {
      const cx = o.x + 12, by = o.y + o.d; ctx.fillStyle = '#2a2e34'; ctx.beginPath(); ctx.moveTo(cx - 12, by); ctx.lineTo(cx - 4, by - 18); ctx.lineTo(cx + 4, by - 18); ctx.lineTo(cx + 12, by); ctx.fill();
      ctx.fillStyle = '#4a525c'; ctx.beginPath(); ctx.ellipse(cx, by - 22, 11, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.save(); ctx.translate(cx, by - 24); ctx.scale(1, 0.75); ctx.rotate(o.ang);
      ctx.fillStyle = '#1a1e24'; ctx.fillRect(2, -3, 18, 6); ctx.fillStyle = '#6a7480'; ctx.fillRect(-8, -6, 12, 12); ctx.restore(); ctx.fillStyle = G.time % 40 < 20 ? '#33ff66' : '#115522'; circle(cx - 6, by - 26, 1.6); break; }
    case 'core': {
      const fl = o.flash > 0; if (fl) o.flash--; box(o.x, o.y, o.w, o.d, o.h, fl ? '#fff' : '#5a5e66', fl ? '#ddd' : '#3a3e46');
      ctx.fillStyle = '#ffcc33'; for (let i = 0; i < 5; i++) ctx.fillRect(o.x + 4 + i * 11, o.y + o.d - 12, 6, 4);
      ctx.fillStyle = '#222'; ctx.fillRect(o.x + 8, o.y - o.h + 6, o.w - 16, o.d - 12); ctx.fillStyle = `rgba(80,255,120,${0.5 + Math.sin(G.time * 0.2) * 0.3})`; ctx.fillRect(o.x + 10, o.y - o.h + 8, (o.w - 20) * o.hp / o.max, 4);
      ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(o.x + o.w / 2, o.y - o.h); ctx.quadraticCurveTo(o.x + o.w / 2 + 20, o.y - o.h - 60, o.x + o.w / 2 + 6, G.L.TOP - 60); ctx.stroke(); break; }
    case 'speaker': { const f = o.life % 36 < 6 ? 1.08 : 1; box(o.x, o.y, o.w, o.d, o.h, '#2a2a30', '#1a1a1e'); const fx = o.x + o.w / 2, fy = o.y + o.d - o.h * 0.55; ctx.fillStyle = '#111'; circle(fx, fy, 14 * f); ctx.fillStyle = '#3a3a40'; circle(fx, fy, 9 * f); ctx.fillStyle = '#30e0d0'; circle(fx, fy, 3); ctx.fillStyle = '#111'; circle(fx, fy - 21, 5); ctx.fillStyle = '#30e0d0'; ctx.font = 'bold 6px Barlow, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('ENCORE', fx, o.y + o.d - 5); ctx.textAlign = 'left'; break; }
    case 'cage': if (o === G.cage) { drawGlassCage(o); break; } { const cx3 = o.x + o.w / 2, top = o.y + o.d - o.h; if (o !== G.cage || Cfg.vecArt) { ctx.fillStyle = '#2a2a2e'; ctx.fillRect(o.x - 4, o.y + o.d - 8, o.w + 8, 10); }
      if (o === G.cage && SPR.props && SPR.props.img && !Cfg.vecArt) propImg('cage', cx3, o.y + o.d + 6, 0, o.h + 16, 1);
      if (o === G.cage) sprOK('leo'); // fetch his picture even before he is unlocked
      drawHero(fakeHero('leo', { x: cx3 + (o === G.cage ? 34 : 0), y: o.y + o.d - 10, face: Math.sin(G.time * 0.02) > 0 ? 1 : -1, walk: G.time * 0.05 }), true);
      const art = o === G.cage && SPR.props && SPR.props.img && !Cfg.vecArt; ctx.strokeStyle = '#6a6a72'; ctx.lineWidth = art ? 2 : 3; for (let bx = art ? o.x + 6 : o.x; bx <= o.x + o.w; bx += art ? 16 : 9) { ctx.beginPath(); ctx.moveTo(bx, o.y + o.d - 8); ctx.lineTo(bx, top + (art ? 12 : 0)); ctx.stroke(); } // v70.2: fewer bars in front, so he is easy to see
      if (!art) { ctx.fillStyle = '#4a4a52'; ctx.fillRect(o.x - 4, top - 6, o.w + 8, 8); } if (!art) { ctx.fillStyle = '#c8a040'; ctx.fillRect(cx3 - 5, o.y + o.d - o.h * 0.5, 10, 12); }
      const pr = G.rescueP || 0; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(o.x - 6, top - 20, o.w + 12, 7); ctx.fillStyle = '#30e0d0'; ctx.fillRect(o.x - 5, top - 19, (o.w + 10) * pr, 5);
      const ln = G.hero === 'maya' ? ['MAYA?! IS THAT YOU?', 'I knew you\'d come!', 'Almost got the lock...', 'Behind you, sis!'] : ['Get me out of here!', 'Almost got the lock...', 'Watch out!', 'Are you a friend of Maya?'];
      const tx3 = ln[Math.floor(G.time / 200) % ln.length]; ctx.font = 'bold 10px Barlow, sans-serif'; const lw3 = ctx.measureText(tx3).width + 12; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.roundRect(cx3 - lw3 / 2, top - 42, lw3, 16, 8); ctx.fill(); ctx.fillStyle = '#222'; ctx.textAlign = 'center'; ctx.fillText(tx3, cx3, top - 30); ctx.textAlign = 'left'; break; }
    case 'gate': {
      ctx.fillStyle = 'rgba(160,160,170,0.18)'; ctx.fillRect(o.x, o.y - o.h, o.w, o.d + o.h);
      ctx.strokeStyle = '#777'; ctx.lineWidth = 3; for (let y = o.y; y < o.y + o.d; y += 90) { ctx.beginPath(); ctx.moveTo(o.x + 13, y + 6); ctx.lineTo(o.x + 13, y - o.h); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(180,180,190,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); for (let y = o.y - o.h; y < o.y + o.d; y += 12) { ctx.moveTo(o.x, y); ctx.lineTo(o.x + o.w, y + 12); ctx.moveTo(o.x + o.w, y); ctx.lineTo(o.x, y + 12); } ctx.stroke(); break;
    }
  }
}
function drawShadows() {
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  const vis = e => e.x > G.cam.x - 80 && e.x < G.cam.x + VW + 80;
  for (const z of enemies) if (vis(z)) ellipse(z.x, z.y + 1, z.r * 1.2, z.r * 0.45);
  for (const a of allies) ellipse(a.x, a.y + 1, 13, 5);
  if (buddy && buddy.down <= 0) ellipse(buddy.x, buddy.y + 1, 14, 5);
  if (player && G.state !== 'over') ellipse(player.x, player.y + 1, 14, 5);
  if (G.boss) { const k = clamp(1 - (G.boss.z || 0) / 200, 0.4, 1); ellipse(G.boss.x, G.boss.y + 2, (G.boss.r + 8) * k, 11 * k); }
  for (const o of obstacles) if (vis(o) && o.type !== 'lamp' && o.type !== 'gate') { ctx.fillRect(o.x + 4, o.y + o.d - 2, o.w, 8); }
  for (const s of eshots) { const k = clamp(1 - s.z / 200, 0.3, 1); ellipse(s.x, s.y, 7 * k, 3 * k); }
  for (const k of pickups) ellipse(k.x, k.y, 6, 2.5);
}
function drawParts(filter) {
  for (const q of parts) {
    if (filter !== (q.kind === 'fire' || q.kind === 'spark')) continue;
    const a = clamp(q.life / q.max, 0, 1); ctx.globalAlpha = a; const y = q.y - q.z;
    if (q.kind === 'ring') { ctx.strokeStyle = q.color; ctx.lineWidth = 3; ctx.beginPath(); const r = q.size * (1 - a) + 5; ctx.ellipse(q.x, q.y, r, r * 0.7, 0, 0, Math.PI * 2); ctx.stroke(); }
    else if (q.kind === 'chunk') { ctx.save(); ctx.translate(q.x, y); ctx.rotate(q.rot); ctx.fillStyle = q.color; ctx.fillRect(-q.size / 2, -q.size / 2, q.size, q.size * 0.7); ctx.restore(); }
    else if (q.kind === 'note') { ctx.fillStyle = q.color; ctx.font = 'bold ' + q.size + 'px sans-serif'; ctx.fillText(q.size > 9 ? '♪' : '♫', q.x - 3, y); }
    else if (q.kind === 'plus') { ctx.fillStyle = q.color; ctx.fillRect(q.x - 1, y - 4, 2, 8); ctx.fillRect(q.x - 4, y - 1, 8, 2); }
    else if (q.kind === 'smoke') { ctx.fillStyle = q.color; circle(q.x, y, q.size * (1.6 - a * 0.6)); }
    else { ctx.fillStyle = q.color; circle(q.x, y, q.kind === 'fire' ? q.size * a : q.size); }
  }
  ctx.globalAlpha = 1;
}
/* v39: special-move poses, effects atlas (projectiles, flames, ground fire, ice burst) */
function spcPose(p, moving, aiming) {
  if (p.id === 'maya') return SPR.maya_volley && SPR.maya_volley.img && p.volT !== undefined && G.time - p.volT < 26 ? ['maya_volley', SPR.maya_volley.s.volley[Math.min(4, Math.floor((G.time - p.volT) / 5))]] : null;
  const S = SPR['spc_' + p.id]; if (!S || !S.img || p.spcT === undefined) return null;
  const t = G.time - p.spcT, q = S.s.spc; if (t < 0) return null;
  if (p.id === 'leo') return t < 48 ? ['spc_leo', q[Math.min(11, t >> 2)]] : null;
  if (p.id === 'aris') return t < 36 ? ['spc_aris', q[Math.min(5, Math.floor(t / 6))]] : null;
  if (p.id === 'chloe') return t < 45 ? ['spc_chloe', q[Math.min(5, Math.floor(t / 7.5))]] : null;
  if (p.id === 'ben') { if (t < 12) return ['spc_ben', q[Math.floor(t / 4)]]; if (p.shieldT > 0 && moving < 0.1 && !aiming) return ['spc_ben', q[3 + (Math.floor(G.time / 8) % 2)]]; if (p.shieldT > 0 && p.shieldT < 8) return ['spc_ben', q[5]]; }
  return null;
}
function shieldDome(p) {
  ctx.save(); ctx.globalAlpha *= 0.55 * Math.min(1, p.shieldT / 20) * (0.85 + 0.15 * Math.sin(G.time * 0.25));
  const cy = p.y - 30, g = ctx.createRadialGradient(p.x, cy, 8, p.x, cy, 58); g.addColorStop(0, 'rgba(160,225,255,0.05)'); g.addColorStop(1, 'rgba(110,200,255,0.4)');
  ctx.beginPath(); ctx.ellipse(p.x, cy, 46, 56, 0, Math.PI, Math.PI * 2); ctx.ellipse(p.x, cy, 46, 13, 0, 0, Math.PI); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#a8e6ff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
}
function fxDraw(n, i, x, y, w, rot, alpha) {
  const S = SPR.fx, q = S.s[n], f = S.f[q[((i % q.length) + q.length) % q.length]], k = w / f[2];
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (alpha !== undefined) ctx.globalAlpha *= alpha;
  ctx.drawImage(S.img, f[0], f[1], f[2], f[3], -f[4] * k, -f[5] * k, f[2] * k, f[3] * k); ctx.restore();
}
function drawShotSpr(s) {
  const y = s.y - s.z, a = Math.atan2(s.vy, s.vx);
  if (s.kind === 'bolt') fxDraw('bolt', 0, s.x, y, 30, a);
  else if (s.kind === 'knife') fxDraw('knife', 0, s.x, y, 22, s.rot || a);
  else if (s.kind === 'flare') fxDraw('flare', 0, s.x, y, 26, a);
  else if (s.kind === 'bullet' && s.nail) fxDraw('nail', 0, s.x, y, 18, a);
  else if (s.kind === 'bullet' || s.kind === 'pellet') fxDraw('pellet', 0, s.x, y, s.kind === 'pellet' ? 15 : 13, a);
  else if (s.kind === 'flame') fxDraw('flame', Math.min(5, Math.floor((1 - s.life / 20) * 6)), s.x, y, s.r * 2.3, a, 0.92);
  else return false;
  return true;
}
function drawShot(s) {
  if (sprOK('fx') && drawShotSpr(s)) return;
  const y = s.y - s.z;
  if (s.kind === 'bolt') { ctx.save(); ctx.translate(s.x, y); ctx.rotate(Math.atan2(s.vy, s.vx)); ctx.fillStyle = '#7a5a3a'; ctx.fillRect(-11, -1.2, 20, 2.4); ctx.fillStyle = '#eee'; ctx.beginPath(); ctx.moveTo(9, -3); ctx.lineTo(14, 0); ctx.lineTo(9, 3); ctx.fill(); ctx.fillStyle = '#cc3333'; ctx.fillRect(-11, -3, 4, 6); ctx.restore(); }
  else if (s.kind === 'knife') { ctx.save(); ctx.translate(s.x, y); ctx.rotate(s.rot); ctx.fillStyle = '#e8e8f0'; ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(10, 0); ctx.lineTo(-2, 2); ctx.fill(); ctx.fillStyle = '#333'; ctx.fillRect(-7, -1.5, 5, 3); ctx.restore(); }
  else if (s.kind === 'flare') { ctx.fillStyle = '#ffdd66'; circle(s.x, y, 4.5); }
  else if (s.kind === 'bullet' || s.kind === 'pellet') { ctx.strokeStyle = '#fff2b0'; ctx.lineWidth = s.kind === 'pellet' ? 2.2 : 1.8; ctx.beginPath(); ctx.moveTo(s.x, y); ctx.lineTo(s.x - s.vx * 0.6, y - s.vy * 0.6); ctx.stroke(); }
  else if (s.kind === 'flame') { const k = s.life / 20; ctx.fillStyle = `rgba(255,${Math.round(120 + k * 120)},40,${0.35 + k * 0.4})`; circle(s.x, y, s.r * 0.8); }
}
function drawEShot(e) { const y = e.y - e.z;
  if (e.kind === 'shard') { ctx.save(); ctx.translate(e.x, y); ctx.rotate(Math.atan2(e.vy, e.vx)); ctx.fillStyle = '#eee4cc'; ctx.beginPath(); ctx.moveTo(-8, -3); ctx.lineTo(9, 0); ctx.lineTo(-8, 3); ctx.fill(); ctx.restore(); return; }
  if (e.kind === 'orb') { ctx.fillStyle = '#e8c0ff'; circle(e.x, y, 6); ctx.globalCompositeOperation = 'lighter'; glow(e.x, y, 24, 'rgba(190,80,255,0.6)'); ctx.globalCompositeOperation = 'source-over'; return; }
  if (e.kind === 'spore') { ctx.fillStyle = '#b8d860'; circle(e.x, y, 8); ctx.fillStyle = 'rgba(200,240,120,0.3)'; circle(e.x, y, 14); return; }
  if (e.kind === 'toxin') { ctx.fillStyle = '#88cc22'; circle(e.x, y, 7); ctx.fillStyle = '#ccff66'; circle(e.x - 2, y - 2, 2.5); return; }
  if (e.kind === 'vomit') { ctx.fillStyle = '#88cc22'; circle(e.x, y, 7); ctx.fillStyle = '#ccff66'; circle(e.x - 2, y - 2, 2.5); } }
function drawPickup(k) {
  const y = k.y - k.z - 8 - Math.sin(G.time * 0.12 + k.x) * 2;
  if (k.type === 'blood') { ctx.fillStyle = '#ff1a3a'; ctx.beginPath(); ctx.moveTo(k.x, y - 6); ctx.quadraticCurveTo(k.x + 6, y + 2, k.x, y + 5); ctx.quadraticCurveTo(k.x - 6, y + 2, k.x, y - 6); ctx.fill(); }
  else if (k.type === 'cat') { glow(k.x, y, 20, 'rgba(255,220,120,0.4)'); ctx.fillStyle = '#2b2b33'; ctx.beginPath(); ctx.arc(k.x, y, 7, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.moveTo(k.x - 7, y - 2); ctx.lineTo(k.x - 5, y - 11); ctx.lineTo(k.x - 1, y - 6); ctx.moveTo(k.x + 1, y - 6); ctx.lineTo(k.x + 5, y - 11); ctx.lineTo(k.x + 7, y - 2); ctx.fill(); ctx.fillStyle = '#ffdd44'; ctx.fillRect(k.x - 4, y - 2, 2, 2); ctx.fillRect(k.x + 2, y - 2, 2, 2); }
  else if (k.type === 'arm' && sprOK('arms')) { glow(k.x, y, 24, 'rgba(255,220,120,0.4)'); drawSpr('arms', k.x, y + 10, 1, 1, SPR.arms.s[k.fake ? 'fake' : 'robot'][0], { noShadow: true, rot: Math.sin(G.time * 0.08) * 0.12 }); }
  else if (k.type === 'arm') { glow(k.x, y, 22, 'rgba(255,220,120,0.35)'); ctx.save(); ctx.translate(k.x, y); ctx.rotate(-0.4); ctx.fillStyle = k.fake ? '#e8c9a8' : '#9aa3ad'; ctx.fillRect(-12, -3, 22, 6); ctx.fillStyle = k.fake ? '#e8c9a8' : '#6a737d'; ctx.beginPath(); ctx.arc(12, 0, 5, 0, 6.29); ctx.fill(); if (k.fake) { ctx.fillStyle = '#334'; ctx.fillRect(-2, -3.5, 4, 7); } ctx.restore(); }
  else if (k.type === 'dark') { glow(k.x, y, 24, 'rgba(90,255,80,0.45)'); ctx.fillStyle = '#2f9a1a'; ctx.strokeStyle = '#aaff66'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(k.x, y - 8); ctx.quadraticCurveTo(k.x + 8, y + 3, k.x, y + 7); ctx.quadraticCurveTo(k.x - 8, y + 3, k.x, y - 8); ctx.fill(); ctx.stroke(); }
  else if (k.type === 'sand') { glow(k.x, y, 26, 'rgba(255,220,120,0.45)'); ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🥪', k.x, y - 4 + Math.sin(G.time * 0.08) * 3); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; }
  else if (k.type === 'frost') { glow(k.x, y, 20, 'rgba(150,230,255,0.35)'); ctx.fillStyle = '#bff0ff'; ctx.beginPath(); ctx.arc(k.x, y, 7, 0, 6.29); ctx.fill(); ctx.strokeStyle = '#3a8acc'; ctx.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const a = i * 1.047; ctx.beginPath(); ctx.moveTo(k.x - Math.cos(a) * 5, y - Math.sin(a) * 5); ctx.lineTo(k.x + Math.cos(a) * 5, y + Math.sin(a) * 5); ctx.stroke(); } }
  else if (k.type === 'heal') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(k.x - 9, y - 7, 18, 14, 3); ctx.fill(); ctx.fillStyle = '#dd2222'; ctx.fillRect(k.x - 1.8, y - 5, 3.6, 10); ctx.fillRect(k.x - 5, y - 1.8, 10, 3.6); }
  else { ctx.fillStyle = '#ffcc33'; ctx.beginPath(); ctx.moveTo(k.x + 2, y - 9); ctx.lineTo(k.x - 5, y + 1); ctx.lineTo(k.x, y + 1); ctx.lineTo(k.x - 2, y + 9); ctx.lineTo(k.x + 5, y - 1); ctx.lineTo(k.x, y - 1); ctx.fill(); }
}
function drawTexts() {
  drawSays();
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  let hx = 0, hy = 0; if (texts.some(q => q.head)) { hx = G.cam.x + VW / 2; hy = G.cam.y + stripTop() / SCALE; }
  for (let t of texts) { if (t.head) t = Object.assign({}, t, { x: hx, y: hy + t.size }); ctx.globalAlpha = clamp(t.life / t.max * 2, 0, 1); ctx.font = `${t.size}px Impact, 'Arial Black', sans-serif`; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(t.txt, t.x, t.y); ctx.fillStyle = t.color; ctx.fillText(t.txt, t.x, t.y); }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}
