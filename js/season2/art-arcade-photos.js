'use strict';
/* ===================== ART PASS 3: 3 coin-ops, terrarium on a shelf, turtle-fan corner, turtle race, camp photos ===================== */
for (const k of ['cabs', 'shelf', 'fan', 'snail', 'photo', 'kungfu']) if (SPR[k]) CH_ONLY.add(k);
const GL = { // where things sit on the painted Garage (fractions of the picture)
  photos: [[0.34, 0.235], [0.455, 0.235], [0.57, 0.235], [0.685, 0.235]], map: [0.635, 0.565, 0.18], shelf: [0.39, 0.62, 0.21], terra: 0.18,
  posters: [[0.318, 0.43, 0.06], [0.392, 0.43, 0.06]], pizza: [0.13, 0.6, 0.06], skate: [0.28, 0.95, 0.035], cabs: [[0.785, 0.975], [0.875, 0.975], [0.965, 0.975]], cabW: 0.1, car: [0.47, 0.93], gears: [0.685, 0.97] };
function gOn3() { return gOn() && aOK('cabs') && aOK('shelf') && aOK('fan') && aOK('photo'); }
// a tiny live preview of each coin-op game on its screen
function cabPreview(id, x, y, w, h, t) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = '#05050a'; ctx.fillRect(x, y, w, h);
  if (id === 'drive') { ctx.fillStyle = '#2a0a3a'; ctx.fillRect(x, y, w, h * 0.45); ctx.fillStyle = '#ff7a2a'; ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.45, h * 0.18, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.moveTo(x + w * 0.45, y + h * 0.45); ctx.lineTo(x + w * 0.55, y + h * 0.45); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.fill(); ctx.fillStyle = '#ffd040'; for (let k = 0; k < 4; k++) { const p = ((t * 0.03 + k / 4) % 1); ctx.fillRect(x + w / 2 - 1 - p, y + h * (0.45 + p * 0.55), 2 + p * 2, 3 + p * 4); } ctx.fillStyle = '#ff3a8a'; ctx.fillRect(x + w / 2 - 6 + Math.sin(t * 0.05) * 8, y + h * 0.78, 12, 7); }
  else if (id === 'rev') { const a = Math.PI * (0.85 + 1.3 * (0.5 + 0.5 * Math.sin(t * 0.07))); ctx.strokeStyle = '#33ff99'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.75, h * 0.5, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke(); ctx.strokeStyle = '#ff3333'; ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.75, h * 0.5, Math.PI * 1.85, Math.PI * 2.15); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + w / 2, y + h * 0.75); ctx.lineTo(x + w / 2 + Math.cos(a) * h * 0.45, y + h * 0.75 + Math.sin(a) * h * 0.45); ctx.stroke(); ctx.lineWidth = 1; }
  else { const n = Math.floor(t / 30) % 6; for (let k = 0; k < n; k++) { ctx.fillStyle = k % 2 ? '#8a8aa0' : '#a8a8bc'; ctx.fillRect(x + w / 2 - 9 + ((k * 5) % 7) - 3, y + h - 8 - k * 7, 18, 6); } ctx.fillStyle = '#7aff5a'; ctx.fillRect(x + w / 2 - 9 + Math.sin(t * 0.08) * w * 0.3, y + 6, 18, 6); }
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; for (let yy = y; yy < y + h; yy += 3) ctx.fillRect(x, yy, w, 1); ctx.restore(); }
function photoImg(ch) { const P = (opState().photos || {})[ch]; if (!P) return null; A2.ph = A2.ph || {}; let I = A2.ph[ch]; if (!I || I.src !== P) { I = A2.ph[ch] = new Image(); I.src = P; } return I.complete && I.naturalWidth ? I : null; }
function drawPhoto(ch, cx, top, w, pinned, rot) { const nm = pinned ? 'pinned' : 'frame', f = aFr('photo', nm, 0), h = w * f[3] / f[2], I = photoImg(ch);
  ctx.save(); ctx.translate(cx, top); if (rot) ctx.rotate(rot);
  if (I) { const ix = pinned ? -w * 0.33 : -w * 0.4, iy = pinned ? h * 0.27 : h * 0.07, iw = pinned ? w * 0.63 : w * 0.8, ih = pinned ? h * 0.48 : h * 0.66; ctx.drawImage(I, ix, iy, iw, ih); }
  ctx.drawImage(SPR.photo.img, f[0], f[1], f[2], f[3], -w / 2, 0, w, h); ctx.restore(); return h; }
renderGarage = function () { if (!gOn3()) return _rgOld();
  ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0); const t = G.time; G.time++; const L = gLay(), P = L.P, col = (S2.paints[Save.car.paint] || S2.paints[0])[0], O = opState(); A2.gz = {};
  ctx.drawImage(aImg('sprites/garage_bg.webp'), L.ox, L.oy, L.W, L.H);
  // camp photos on a string along the top of the back wall
  const [s0x, s0y] = P(0.3, 0.225), [s1x] = P(0.73, 0.225); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(s0x, s0y); ctx.quadraticCurveTo((s0x + s1x) / 2, s0y + 10, s1x, s0y); ctx.stroke(); ctx.lineWidth = 1;
  OP_KEYS.forEach((k, i) => { const [px, py] = P(GL.photos[i][0], GL.photos[i][1]); if ((O.photos || {})[k]) { const h = drawPhoto(k, px, py - 4, L.W * 0.065, true, Math.sin(t * 0.02 + i) * 0.04); A2.gz['ph_' + k] = [px - L.W * 0.035, py, L.W * 0.07, h]; } else { ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(px - L.W * 0.022, py + 6, L.W * 0.044, L.W * 0.05); } });
  // comic posters
  GL.posters.forEach(([u, v, ww], i) => aDraw('fan', 'poster' + (i + 1), 0, P(u, v)[0], P(u, v)[1], L.W * ww));
  // the map
  const [mx, mb] = P(GL.map[0], GL.map[1]), mw = L.W * GL.map[2], mh = aDraw('gmap', 'map', 0, mx, mb, mw), pins = [[0.21, 0.25], [0.70, 0.24], [0.76, 0.58], [0.24, 0.75]];
  OP_KEYS.forEach((k, i) => { const px = mx - mw / 2 + pins[i][0] * mw, py = mb - mh + pins[i][1] * mh, ok = opOpen(k); ctx.fillStyle = ok ? `rgba(255,60,40,${0.6 + 0.4 * Math.sin(t * 0.08 + i)})` : 'rgba(60,60,60,0.75)'; ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill(); });
  A2.gz.map = [mx - mw / 2, mb - mh, mw, mh]; opLabel('🗺️ OUTPOSTS', mx, mb + 12, t, 0); if (opCheckNew() && t % 60 < 40) { ctx.fillStyle = '#ff3344'; ctx.beginPath(); ctx.arc(mx + mw / 2 - 4, mb - mh + 4, 6, 0, 7); ctx.fill(); }
  // shelf + terrarium
  const [shx, shy] = P(GL.shelf[0], GL.shelf[1]), shw = L.W * GL.shelf[2], sf = aFr('shelf', 'shelf', 0), shh = shw * sf[3] / sf[2]; ctx.drawImage(SPR.shelf.img, sf[0], sf[1], sf[2], sf[3], shx - shw / 2, shy - shh * 0.06, shw, shh);
  const tw = L.W * GL.terra, th = drawTerrarium(shx - shw * 0.02, shy + 1, tw, t, true); A2.gz.turtle = [shx - tw / 2, shy - th, tw, th + shh * 0.3];
  // workbench with the pizza box, skateboard on the floor
  const [pzx, pzy] = P(GL.pizza[0], GL.pizza[1]); aDraw('fan', 'pizzaC', 0, pzx, pzy, L.W * GL.pizza[2]); aDraw('fan', 'slice', 0, pzx + L.W * 0.045, pzy - 2, L.W * 0.03);
  const [skx, sky] = P(GL.skate[0], GL.skate[1]); aDraw('fan', 'skate', 0, skx, sky, L.W * GL.skate[2]);
  const [bx0, by0] = P(0, 0.6); A2.gz.bench = [bx0, by0 - 10, L.W * 0.26, L.H * 0.3]; opLabel('🔧 WORKBENCH', P(0.12, 0)[0], by0 + 32, t, 1);
  // the 3 coin-ops, each with its own game running on the screen
  const nmS = { drive: "NIGHT DRIVE", rev: 'REV LIMIT', tower: 'TOMBSTONE' };
  const uR = Math.min(1, (VW - L.ox) / L.W), cabX = i => uR - 0.05 - (2 - i) * 0.083; let cabTop = 1e9;
  ['drive', 'rev', 'tower'].forEach((id, i) => { const [ax, ay] = P(cabX(i), GL.cabs[i][1]), aw = L.W * 0.092, ah = aDraw('cabs', id, 0, ax, ay, aw); cabTop = Math.min(cabTop, ay - ah);
    cabPreview(id, ax - aw * 0.3, ay - ah * 0.77, aw * 0.5, ah * 0.2, t + i * 40); A2.gz['cab_' + id] = [ax - aw / 2, ay - ah, aw, ah];
  });
  opLabel('🕹️ COIN-OP · 3 GAMES', P(cabX(1), 0)[0], cabTop - 6, t, 2);
  // the truck
  const [cx, cy] = P(GL.car[0], GL.car[1]); A2.carScale = 1.3; A2.cargo = false; A2.noBeam = true; drawRoadCar(cx, cy - 14, 1, col); A2.carScale = 1; A2.noBeam = false;
  const cw = A2.carW * 1.3, ch = cw * aFr('truck', 'full', 0)[3] / aFr('truck', 'full', 0)[2]; A2.gz.car = [cx - cw / 2, cy - ch, cw, ch];
  ctx.fillStyle = '#e8e8e0'; ctx.fillRect(cx - cw * 0.47, cy - ch * 0.36, 34, 9); ctx.fillStyle = '#111'; ctx.font = 'bold 7px Barlow, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(Save.car.plate || CAR_NAME.toUpperCase(), cx - cw * 0.47 + 17, cy - ch * 0.36 + 7);
  // Gears
  const [gx, gy] = P(Math.min(GL.gears[0], cabX(0) - 0.085), GL.gears[1]), cyc0 = t % 720; if (sprOK('gears')) { const G2 = SPR.gears.s, ph = Math.floor(t / 240) % 4, an = cyc0 < 170 ? 'talk' : ph === 1 ? 'work' : ph === 3 ? 'pose' : 'idle', q = G2[an]; drawSpr('gears', gx, gy, 1.05, -1, q[Math.floor(t / 12) % q.length], {}); }
  A2.gz.gears = [gx - 30, gy - 110, 60, 110];
  if (cyc0 < 170 && !G.race) { const ln = S2.lines[Math.floor(t / 720) % S2.lines.length]; ctx.font = '9px Barlow, sans-serif'; const w = ctx.measureText(ln).width + 12, bx = clamp(gx - w / 2, 8, VW - w - 8); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.roundRect(bx, gy - 138, w, 16, 5); ctx.fill(); ctx.fillStyle = '#111'; ctx.textAlign = 'left'; ctx.fillText(ln, bx + 6, gy - 127); }
  ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(16, 52, 160, 22); ctx.fillStyle = '#ffaa22'; ctx.fillRect(20, 56, 152 * Save.fuel / S2.fuelMax, 14); ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Barlow, sans-serif'; ctx.fillText('⛽ FUEL ' + Save.fuel + ' / ' + S2.fuelMax, 26, 68);
  if (G.race) raceDraw(L, P, t);
};
{ const _gt3 = garageTap; garageTap = function (x, y) { if (!gOn3()) return _gt3(x, y); if (G.race) return raceTap(); const Z = A2.gz || {}, inR = r => r && x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3];
    for (const k of OP_KEYS) if (inR(Z['ph_' + k])) return photoView(k);
    for (const id of ['drive', 'rev', 'tower']) if (inR(Z['cab_' + id])) return openArcade(id);
    if (inR(Z.turtle)) return turtleTap(); if (inR(Z.map)) return opPicker(); if (inR(Z.gears)) { SFX.click(); return banner('🔧 ' + GEARS_NAME.toUpperCase(), pick(S2.lines)); }
    if (inR(Z.car)) return openCarScreen(); if (inR(Z.bench)) return openWorkbench(); }; }

/* --- turtle race: Sir Shellington vs the snail. Tap to cheer him on. The snail is faster but keeps stopping to show off. --- */
function raceStart() { SFX.click(); G.race = { t: 0, tx: 0, sx: 0, boost: 0, snail: 'walk', st: 0, end: 0, cd: 120 }; }
function raceTap() { const R = G.race; if (!R || R.end || R.cd > 0) return; R.boost = Math.min(1.6, R.boost + 0.22); A.tone(700 + R.boost * 200, 'square', 0.04, 0.03); }
function raceDraw(L, P, t) { const R = G.race; R.t++; const [x0, y0] = P(0.1, 0.985), [x1] = P(0.9, 0.985), len = x1 - x0;
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, y0 - 70, VW, 80); ctx.strokeStyle = '#fff'; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(x0, y0 - 34); ctx.lineTo(x1, y0 - 34); ctx.stroke(); ctx.setLineDash([]);
  for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? '#111' : '#fff'; ctx.fillRect(x1 + 2, y0 - 68 + k * 9, 8, 9); ctx.fillStyle = k % 2 ? '#fff' : '#111'; ctx.fillRect(x1 + 10, y0 - 68 + k * 9, 8, 9); }
  if (R.cd > 0) { R.cd--; const n = Math.ceil(R.cd / 40); ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 34px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(n > 0 ? String(n) : 'GO!', VW / 2, y0 - 90); if (R.cd % 40 === 0) A.tone(R.cd ? 520 : 880, 'square', 0.12, 0.05); }
  else if (!R.end) { R.boost *= 0.985; R.tx += 0.00055 + R.boost * 0.0016;
    R.st--; if (R.st <= 0) { const r = Math.random(); if (R.snail === 'walk') { R.snail = r < 0.35 ? 'dash' : r < 0.6 ? 'win' : r < 0.75 && R.sx > 0.4 ? 'sleep' : 'walk'; R.st = R.snail === 'dash' ? 60 : R.snail === 'win' ? 110 : R.snail === 'sleep' ? 200 : 80; } else { R.snail = 'walk'; R.st = 70; } }
    R.sx += R.snail === 'dash' ? 0.0042 : R.snail === 'walk' ? 0.0011 : 0;
    if (R.tx >= 1 || R.sx >= 1) { R.end = R.t; R.won = R.tx >= R.sx; raceFinish(); } }
  const tx = x0 + len * Math.min(1, R.tx), sx = x0 + len * Math.min(1, R.sx), tw = L.W * 0.075;
  aDraw('snail', R.end ? (R.won ? 'sulk' : 'win') : R.snail, Math.floor(t / 10), sx, y0 - 38, tw * 0.75);
  if (R.end && R.won && aOK('kungfu')) aDraw('kungfu', ['stance', 'kick', 'chop', 'bow'][Math.floor((R.t - R.end) / 20) % 4], 0, tx, y0 - 2, tw);
  else aDraw('turtle', 'walk', Math.floor(t / (R.boost > 0.5 ? 6 : 12)), tx, y0 - 2, tw);
  const tu = tSave(); if (tu.hat && aOK('tstuff') && !(R.end && R.won)) aDraw('tstuff', tu.hat, 0, tx - tw * 0.08, y0 - 2 - tw * 0.62, tw * 0.45);
  ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 15px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; if (!R.cd && !R.end) ctx.fillText(s2tx('🏁 TAP TAP TAP TO CHEER HIM ON!'), VW / 2, y0 - 76); ctx.textAlign = 'left';
  if (R.end && R.t - R.end > 150) G.race = null; }
function raceFinish() { const R = G.race, tu = tSave(), d = DAY(), first = tu.raceDay !== d;
  if (R.won) { tu.wins = (tu.wins || 0) + 1; if (first) { tu.raceDay = d; addFuel(8, 'race'); } A.tone(660, 'square', 0.1, 0.05, 990); banner(s2tx('🐢 SIR SHELLINGTON WINS!'), first ? s2tx('+8 ⛽ · slow and steady') : s2tx('Slow and steady. (Fuel once a day.)')); }
  else { banner(s2tx('🐌 THE SNAIL WINS'), s2tx('Cheer harder next time!')); A.tone(200, 'sawtooth', 0.3, 0.05, 120); }
  saveGame(); }
TROPHIES.push(['s2race', '🏁', 'Slow and Steady', 'Win # turtle races', () => (Save.turtle || {}).wins || 0, () => [1, 10, 50], 60]);

/* --- camp photos: tap the camera at an outpost; the photo is pinned on the Garage wall (one per outpost) --- */
{ const _oz = opZones; opZones = function () { const Z = _oz(), W = VW, F = FLOOR_Y + 40; Z.photo = [W * 0.13 - 24, F + 36, 48, 40]; return Z; };
  const _ot = opTap; opTap = function (x, y) { if (!G.opDrive && !G.braai && !G.stargaze && !A2.shot) { const r = opZones().photo; if (x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]) return photoTake(); } return _ot(x, y); };
  const _ol = opLabel; opLabel = function (...a) { if (A2.shot && A2.shot.t < 2) return; return _ol(...a); };
  const _ro3 = renderOutpost; renderOutpost = function () { const S = A2.shot; _ro3.apply(this, arguments);
    if (!G.outpost || G.opDrive || G.braai || G.stargaze) return; const W = VW, F = FLOOR_Y + 40, t = G.time;
    if (!S && aOK('photo')) { aDraw('photo', 'camera', 0, W * 0.13, F + 74, 40); opLabel('📸 PHOTO', W * 0.13, F + 30, t, 4); }
    if (S) { S.t++; if (S.t === 1) photoGrab(); const a = Math.max(0, 1 - S.t / 30); if (a > 0) { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(0, 0, W, VIEW_H); aDrawC('photo', 'flash', 0, W / 2, VIEW_H / 2, 260 * (1 + S.t / 20), 0, a); }
      if (S.t === 40) { A2.shot = null; photoView(G.outpost, true); } } }; }
function photoTake() { SFX.click(); A2.shot = { t: 0 }; A.noise(0.08, 0.12, 'highpass', 4000); A.tone(1800, 'sine', 0.05, 0.03); }
function photoGrab() { try { const src = ctx.canvas, k = src.width / VW, F = FLOOR_Y + 40, x = VW / 2 - 250, y = F - 200, w = 500, h = 290, c = document.createElement('canvas'); c.width = 240; c.height = 140;
    c.getContext('2d').drawImage(src, x * k, y * (src.height / VIEW_H), w * k, h * (src.height / VIEW_H), 0, 0, 240, 140);
    const O = opState(); O.photos = O.photos || {}; O.photos[G.outpost] = c.toDataURL('image/jpeg', 0.72); saveGame(); } catch (e) { } }
function photoView(ch, fresh) { SFX.click(); const P = (opState().photos || {})[ch]; if (!P) return;
  const n = Object.keys(opState().photos || {}).length;
  s2Box('📸 ' + s2tx(OUTPOSTS[ch].name).toUpperCase(), `<div style="background:#f2ead8;padding:8px 8px 26px;border-radius:3px;transform:rotate(-2deg);box-shadow:0 4px 12px rgba(0,0,0,.5);display:inline-block"><img src="${P}" style="width:min(300px,70vw);display:block"></div><p>${fresh ? s2tx('Pinned on the Garage wall.') + ' ' : ''}${s2t('Photos: {#} / {#}', n, OP_KEYS.length)}</p>`, [s2Close()]); }
TROPHIES.push(['s2photo', '📸', 'Road Trip Album', 'Take # camp photos', () => Object.keys((Save.op || {}).photos || {}).length, () => [1, 2, 4], 60]);

/*</S2>*/
