'use strict';
/* ===================== ART PASS 2: truck, Garage, terrarium + tortoise, camp props, drive, stargazing =====================
   Every piece falls back to the old drawn-by-code version until its picture has loaded. */
for (const k of ['truck', 'campfire', 'camp', 'stars', 'tstuff', 'turtle2', 'gprops', 'terra', 'gmap']) if (SPR[k]) CH_ONLY.add(k);
const A2 = { img: {}, tint: {} };
function aOK(id) { const S = SPR[id]; if (!S) return false; if (!S.img && !S.loading) { S.loading = 1; sprLoad(id); } return !!(S.img && S.img.complete && S.img.naturalWidth); }
function aImg(path) { let I = A2.img[path]; if (!I) { I = A2.img[path] = new Image(); I.src = path; } return I.complete && I.naturalWidth ? I : null; }
function aFr(id, name, i) { const S = SPR[id], q = S.s[name]; return S.f[q[((i % q.length) + q.length) % q.length]]; }
// draws a frame with its bottom-centre at x,y and the given width
function aDraw(id, name, i, x, y, w, flip, alpha) { const S = SPR[id], f = aFr(id, name, i), h = w * f[3] / f[2]; ctx.save(); if (alpha !== undefined) ctx.globalAlpha = alpha; ctx.translate(x, y); if (flip) ctx.scale(-1, 1); ctx.drawImage(S.img, f[0], f[1], f[2], f[3], -w / 2, -h, w, h); ctx.restore(); return h; }
function aDrawC(id, name, i, x, y, w, rot, alpha) { const S = SPR[id], f = aFr(id, name, i), h = w * f[3] / f[2]; ctx.save(); if (alpha !== undefined) ctx.globalAlpha = alpha; ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.drawImage(S.img, f[0], f[1], f[2], f[3], -w / 2, -h / 2, w, h); ctx.restore(); return h; }

/* --- the truck (white = as painted; other paints tint only the white panels, so lights, glass and rust stay) --- */
A2.carW = 172;
function truckBody(col) { const T = SPR.truck, f = aFr('truck', 'body', 0); if (!col || /^#e8e8e8$/i.test(col)) return null; let c = A2.tint[col]; if (c) return c;
  c = document.createElement('canvas'); c.width = f[2]; c.height = f[3]; const g = c.getContext('2d'); g.drawImage(T.img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
  try { const d = g.getImageData(0, 0, f[2], f[3]), p = d.data, cr = parseInt(col.slice(1, 3), 16), cg = parseInt(col.slice(3, 5), 16), cb = parseInt(col.slice(5, 7), 16);
    for (let i = 0; i < p.length; i += 4) { const r = p[i], gg = p[i + 1], b = p[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); if (p[i + 3] < 10 || mx < 150 || (mx - mn) > 60) continue; const l = (r + gg + b) / 3 / 225; p[i] = Math.min(255, cr * l); p[i + 1] = Math.min(255, cg * l); p[i + 2] = Math.min(255, cb * l); }
    g.putImageData(d, 0, 0); } catch (e) { return null; }
  return A2.tint[col] = c; }
{ const _drc = drawRoadCar; drawRoadCar = function (x, y, dir, col) { if (!aOK('truck')) return _drc(x, y, dir, col);
    const T = SPR.truck, f = aFr('truck', 'full', 0), s = (A2.carW * (A2.carScale || 1)) / f[2], gy = y + 14, bf = aFr('truck', 'body', 0);
    ctx.save(); ctx.translate(x, gy); ctx.scale(dir, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 0, f[2] * s * 0.48, 9, 0, 0, 7); ctx.fill();
    const run = (G.opDrive ? G.opDrive.t * 6 : 0) + x * dir, wf = aFr('truck', 'wheel', 0), wd = T.wr * 2 * s;
    for (const [wx, wy] of T.wh) { ctx.save(); ctx.translate(wx * s, wy * s); ctx.rotate(run / (T.wr * s)); ctx.drawImage(T.img, wf[0], wf[1], wf[2], wf[3], -wd / 2, -wd / 2, wd, wd); ctx.restore(); }
    const tb = truckBody(col), bx = -f[2] / 2 * s, by = -f[3] * s;
    if (tb) ctx.drawImage(tb, bx, by, bf[2] * s, bf[3] * s); else ctx.drawImage(T.img, bf[0], bf[1], bf[2], bf[3], bx, by, bf[2] * s, bf[3] * s);
    if (G.opDrive || A2.cargo) { const cf = aFr('truck', 'bed', 0), top = 0.5, w = f[2] * s * 0.4, h = w * cf[3] * top / cf[2]; ctx.drawImage(T.img, cf[0], cf[1], cf[2], cf[3] * top, bx + f[2] * s * 0.04, by + f[3] * s * 0.34 - h, w, h); }
    if (!A2.noBeam) { const hx = f[2] * s * 0.47, hy = by + f[3] * s * 0.5, lg = ctx.createLinearGradient(hx, 0, hx + 130, 0); lg.addColorStop(0, 'rgba(255,230,150,0.22)'); lg.addColorStop(1, 'rgba(255,230,150,0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(hx, hy - 3); ctx.lineTo(hx + 130, hy - 24); ctx.lineTo(hx + 130, hy + 26); ctx.lineTo(hx, hy + 4); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore(); }; }

/* --- the tortoise --- */
function tSave() { return Save.turtle = Object.assign({ fed: '', streak: 0, hats: [], hat: '', pets: 0 }, Save.turtle || {}); }
const T_HATS = [['cap', '🧢 Red Cap', 300], ['beanie', '🧶 Beanie', 500], ['glasses', '😎 Sunglasses', 600], ['party', '🎉 Party Hat', 400], ['strawhat', '👒 Straw Hat', 800], ['crown', '👑 Crown', 2500]];
A2.tt = { x: 0.5, to: 0.5, act: 'walk', t: 0, look: 0, hearts: [], food: null, taps: 0 };
function tAnim(name) { return { walk: ['turtle', 'walk'], eat: ['turtle', 'eat'], sleep: ['turtle', 'sleep'], hide: ['turtle', 'hide'], climb: ['turtle2', 'climb'], bask: ['turtle2', 'bask'], dig: ['turtle2', 'dig'], drink: ['turtle2', 'drink'], look: ['turtle2', 'look'], hop: ['turtle2', 'hop'], stretch: ['turtle2', 'stretch'] }[name]; }
function tTick() { const S = A2.tt; S.t++;
  if (S.look > 0) { S.look--; return; }
  if (S.act === 'walk') { const d = S.to - S.x; if (Math.abs(d) < 0.01) { const r = Math.random(); S.act = S.to > 0.7 ? 'bask' : S.to > 0.32 && S.to < 0.45 ? 'drink' : r < 0.25 ? 'dig' : r < 0.45 ? 'stretch' : r < 0.6 ? 'sleep' : 'walk'; S.t = 0; if (S.act === 'walk') S.to = 0.12 + Math.random() * 0.76; } else S.x += Math.sign(d) * 0.0012; return; }
  const len = { kungfu: 140, bask: 520, sleep: 600, drink: 160, dig: 150, stretch: 110, eat: 150, hop: 50, hide: 140, climb: 60 }[S.act] || 120;
  if (S.t > len) { S.act = 'walk'; S.t = 0; const r = Math.random(); S.to = r < 0.3 ? 0.78 : r < 0.5 ? 0.38 : 0.12 + Math.random() * 0.76; if (S.food) { S.to = S.food.x; } }
  if (S.food && S.act === 'walk' && Math.abs(S.to - S.x) < 0.02) { S.act = 'eat'; S.t = 0; }
  if (S.food && S.act === 'eat' && S.t === 140) { S.food = null; S.act = 'kungfu'; S.t = 0; tHearts(); }
}
function tHearts() { for (let k = 0; k < 4; k++) A2.tt.hearts.push({ dx: (Math.random() - 0.5) * 20, life: 60 + k * 8, d: k * 6 }); }
function drawTerrarium(cx, by, w, t, shelf) { // cx, by: bottom-centre of the terrarium (on a shelf: bottom of the glass, legs left out)
  const tf = aFr('terra', 'terra', 0), hF = w * tf[3] / tf[2], cut = shelf ? 0.775 : 1; ctx.drawImage(SPR.terra.img, tf[0], tf[1], tf[2], tf[3] * cut, cx - w / 2, by - hF * cut, w, hF * cut);
  const h = hF * cut, L = cx - w * 0.43, R = cx + w * 0.43, fl = by - hF * (cut - 0.73), S = A2.tt, tu = tSave();
  if (aOK('fan')) aDraw('fan', 'pipe', 0, cx + w * 0.12, fl + 3, w * 0.17);
  if (!aOK('turtle') || !aOK('turtle2')) return h; tTick();
  let an = S.look > 0 ? 'look' : S.act; if (an === 'kungfu' && !aOK('kungfu')) an = 'hop'; const tw = w * 0.27, x = L + (R - L) * S.x, dir = S.act === 'walk' && S.to < S.x ? -1 : 1;
  const [id, nm] = an === 'kungfu' ? ['kungfu', ['stance', 'kick', 'stance', 'chop', 'stance', 'bow'][Math.min(5, Math.floor(S.t / 22))]] : tAnim(an); const sp = { walk: 14, eat: 16, sleep: 40, hide: 20, climb: 30, bask: 60, dig: 10, drink: 24, look: 60, hop: 10, stretch: 40 }[an] || 20, q = SPR[id].s[nm];
  const fi = an === 'hide' ? Math.min(q.length - 1, Math.floor(S.t / 12)) : Math.floor(t / sp), y = an === 'bask' || an === 'climb' ? fl - h * 0.07 : an === 'hop' ? fl - Math.abs(Math.sin(S.t * 0.2)) * 6 : fl;
  const th = aDraw(id, nm, an === 'kungfu' ? 0 : fi, x, y, an === 'kungfu' ? tw * 0.95 : tw, dir < 0); if (an === 'kungfu' && S.t % 22 === 1 && Math.floor(S.t / 22) % 2 === 1) A.tone(520, 'square', 0.06, 0.04, 260);
  if (tu.hat && aOK('tstuff') && !['hide', 'sleep', 'dig'].includes(an)) { const g = tu.hat === 'glasses'; aDraw('tstuff', tu.hat, 0, x + dir * tw * (g ? 0.3 : -0.08), y - th * (g ? 0.56 : 0.84), tw * (g ? 0.32 : 0.45), dir < 0); }
  if (S.food && aOK('tstuff')) aDraw('tstuff', S.food.k, 0, L + (R - L) * S.food.x + tw * 0.4, fl + 2, tw * 0.32);
  if (an === 'sleep' && aOK('tstuff')) aDraw('tstuff', 'zzz', 0, x + 14, y - th - 4 - (t % 60) / 10, tw * 0.5, false, 0.8);
  S.hearts = S.hearts.filter(hh => { hh.life--; if (hh.d > 0) { hh.d--; return true; } const p = 1 - hh.life / 60; if (aOK('tstuff')) aDraw('tstuff', 'heartS', 0, x + hh.dx, y - th - p * 30, 9, false, Math.min(1, hh.life / 20)); return hh.life > 0; });
  return h;
}
function turtleTap() { const S = A2.tt, tu = tSave(); SFX.click(); S.taps++; tu.pets++; tHearts(); if (Math.random() < 0.35 && S.taps < 5) { S.act = 'kungfu'; S.t = 0; S.look = 0; } else S.look = 90; A.tone(880, 'sine', 0.12, 0.04, 1320);
  if (S.taps >= 5) { S.taps = 0; S.look = 0; S.act = 'hide'; S.t = 0; banner('🐢 SIR SHELLINGTON', 'Too much love. He needs a minute.'); return; }
  const fed = tu.fed === DAY(), hatRows = T_HATS.map(([k, n, c]) => { const own = tu.hats.includes(k), on = tu.hat === k; return `<button class="btn ${on ? 'gold' : 'sec'} s2hat" data-k="${k}" style="font-size:.72rem;padding:5px 8px;margin:2px">${n}${own ? (on ? ' ✓' : '') : ' · ' + c + ' 🩸'}</button>`; }).join('');
  const b = s2Box('🐢 SIR SHELLINGTON', `<p>${fed ? 'Fed today. Turtle luck is on: +5% blood in your runs today.' : 'Hungry. Feed him once a day for turtle luck: +5% blood in your runs that day.'}</p><p style="opacity:.8">Days in a row: <b>${tu.streak}</b></p><p>Hats</p><div>${hatRows} <button class="btn sec s2hat" data-k="" style="font-size:.72rem;padding:5px 8px;margin:2px">No hat</button></div>`,
    [...(fed ? [] : [fBtn('🥬 FEED HIM', 'gold', () => { $('foodBox').classList.add('hidden'); turtleFeed(); })]), ...(aOK('snail') ? [fBtn('🏁 RACE THE SNAIL', 'gold', () => { $('foodBox').classList.add('hidden'); raceStart(); })] : []), s2Close()]);
  b.querySelectorAll('.s2hat').forEach(el => el.onclick = e => { e.stopPropagation(); const k = el.dataset.k, row = T_HATS.find(h => h[0] === k);
    if (k && !tu.hats.includes(k)) { if (Save.blood < row[2]) { SFX.buzz(); banner('🩸 NOT ENOUGH', row[2] + ' 🩸'); return; } Save.blood -= row[2]; tu.hats.push(k); }
    tu.hat = k; saveGame(); SFX.click(); $('foodBox').classList.add('hidden'); turtleTap(); A2.tt.taps = 0; A2.tt.look = 60; }); }
function turtleFeed() { const tu = tSave(), d = DAY(); if (tu.fed === d) return;
  tu.streak = tu.fed === d - 1 ? tu.streak + 1 : 1; tu.fed = d; saveGame();
  A2.tt.food = { k: pick(['lettuce', 'straw', 'cuke']), x: 0.2 + Math.random() * 0.6 }; A2.tt.to = A2.tt.food.x; A2.tt.act = 'walk'; A2.tt.look = 0; A2.tt.t = 0;
  banner('🐢 TURTLE LUCK', '+5% blood in your runs today'); A.tone(660, 'sine', 0.15, 0.05, 990); }
// turtle luck: +5% of the blood picked up in runs on a day he was fed
{ const _tt5 = tutTick; tutTick = function () { _tt5(); const tu = Save.turtle; if (!tu || tu.fed !== DAY() || !player || G.state !== 'play') return; const b = G.bloodRun || 0;
    if (G.tlB === undefined) { G.tlB = b; G.tlA = 0; } if (b > G.tlB) { G.tlA += (b - G.tlB) * 0.05; G.tlB = b; if (G.tlA >= 1) { const n = Math.floor(G.tlA); G.tlA -= n; G.bloodRun += n; G.tlB += n; } } };
  const _sr5 = startRun; startRun = function (...a) { G.tlB = undefined; return _sr5(...a); }; }
TROPHIES.push(['s2turtle', '🐢', 'Best Friends', 'Feed Sir Shellington # days in a row', () => (Save.turtle || {}).streak || 0, () => [3, 10, 30], 80]);

/* --- the Garage --- */
function gLay() { const s = Math.max(VW / 1600, VIEW_H / 900), ox = (VW - 1600 * s) / 2, oy = (VIEW_H - 900 * s) * 0.85; return { s, ox, oy, W: 1600 * s, H: 900 * s, P: (u, v) => [ox + u * 1600 * s, oy + v * 900 * s] }; }
function gOn() { return !!(aImg('sprites/garage_bg.webp') && aOK('gprops') && aOK('terra') && aOK('gmap') && aOK('truck')); }
const _rgOld = renderGarage;
renderGarage = function () { if (!gOn()) return _rgOld();
  ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0); const t = G.time; G.time++; const L = gLay(), P = L.P, col = (S2.paints[Save.car.paint] || S2.paints[0])[0];
  ctx.drawImage(aImg('sprites/garage_bg.webp'), L.ox, L.oy, L.W, L.H);
  ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 20px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6; const [nx, ny] = P(0.52, 0.17); ctx.fillText(GEARS_NAME.toUpperCase() + (/S$/i.test(GEARS_NAME) ? "' GARAGE" : "'S GARAGE"), nx, Math.max(ny + 44, 60)); ctx.shadowBlur = 0;
  // the map on the back wall
  const [mx, mb] = P(0.53, 0.6), mw = L.W * 0.21, mh = aDraw('gmap', 'map', 0, mx, mb, mw), pins = [[0.21, 0.25], [0.70, 0.24], [0.76, 0.58], [0.24, 0.75]];
  OP_KEYS.forEach((k, i) => { const px = mx - mw / 2 + pins[i][0] * mw, py = mb - mh + pins[i][1] * mh, ok = opOpen(k); ctx.fillStyle = ok ? `rgba(255,60,40,${0.6 + 0.4 * Math.sin(t * 0.08 + i)})` : 'rgba(60,60,60,0.75)'; ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill(); if (!ok) { ctx.font = '8px sans-serif'; ctx.fillText('🔒', px, py + 3); } });
  A2.gz = { map: [mx - mw / 2, mb - mh, mw, mh] };
  opLabel('🗺️ OUTPOSTS', mx, mb + 10, t, 0); if (opCheckNew() && t % 60 < 40) { ctx.fillStyle = '#ff3344'; ctx.beginPath(); ctx.arc(mx + mw / 2 - 4, mb - mh + 4, 6, 0, 7); ctx.fill(); }
  // terrarium with the tortoise on the workbench
  const [tx, ty] = P(0.16, 0.605), tw = L.W * 0.25, th = drawTerrarium(tx, ty, tw, t); A2.gz.turtle = [tx - tw / 2, ty - th, tw, th];
  A2.gz.bench = [L.ox, ty, L.W * 0.27, L.H * 0.3]; opLabel('🔧 WORKBENCH', tx, ty + 30, t, 1);
  // the coin-op in front of the shelves
  const [ax, ay] = P(0.87, 0.95), aw = L.W * 0.115, ah = aDraw('gprops', 'arcade', 0, ax, ay, aw); const af = aFr('gprops', 'arcade', 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `hsla(${(t * 2) % 360},90%,60%,${0.18 + 0.08 * Math.sin(t * 0.1)})`; ctx.fillRect(ax - aw * 0.33, ay - ah * 0.83, aw * 0.42, ah * 0.2); ctx.restore();
  ctx.fillStyle = '#fff'; for (let k = 0; k < 5; k++) if ((t / 6 + k * 7) % 13 < 7) ctx.fillRect(ax - aw * 0.3 + (k * 11) % (aw * 0.36), ay - ah * 0.8 + (k * 7) % (ah * 0.15), 2, 2);
  A2.gz.arc = [ax - aw / 2, ay - ah, aw, ah]; opLabel('🕹️ COIN-OP', ax, ay - ah - 10, t, 2);
  // the truck in the middle (a bit bigger in here)
  const [cx, cy] = P(0.47, 0.93); A2.carScale = 1.3; A2.cargo = false; A2.noBeam = true; drawRoadCar(cx, cy - 14, 1, col); A2.carScale = 1; A2.noBeam = false;
  const cw = A2.carW * 1.3, ch = cw * aFr('truck', 'full', 0)[3] / aFr('truck', 'full', 0)[2]; A2.gz.car = [cx - cw / 2, cy - ch, cw, ch];
  ctx.fillStyle = '#e8e8e0'; ctx.fillRect(cx - cw * 0.47, cy - ch * 0.36, 34, 9); ctx.fillStyle = '#111'; ctx.font = 'bold 7px Barlow, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(Save.car.plate || CAR_NAME.toUpperCase(), cx - cw * 0.47 + 17, cy - ch * 0.36 + 7);
  if (Save.cats && t % 900 < 500) { ctx.fillStyle = '#e8902a'; ctx.beginPath(); ctx.ellipse(cx - 10, cy - ch - 2, 13, 6, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(cx + 3, cy - ch - 6, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = 'bold 9px Barlow'; ctx.fillText('z', cx + 12, cy - ch - 16 - (t % 60) / 6); }
  // Gears
  const [gx, gy] = P(0.69, 0.97), cyc0 = t % 720; if (sprOK('gears')) { const G2 = SPR.gears.s, ph = Math.floor(t / 240) % 4, an = cyc0 < 170 ? 'talk' : ph === 1 ? 'work' : ph === 3 ? 'pose' : 'idle', q = G2[an]; drawSpr('gears', gx, gy, 1.05, -1, q[Math.floor(t / 12) % q.length], {}); }
  A2.gz.gears = [gx - 30, gy - 110, 60, 110];
  if (cyc0 < 170) { const ln = S2.lines[Math.floor(t / 720) % S2.lines.length]; ctx.font = '9px Barlow, sans-serif'; const w = ctx.measureText(ln).width + 12, bx = clamp(gx - w / 2, 8, VW - w - 8); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.roundRect(bx, gy - 138, w, 16, 5); ctx.fill(); ctx.fillStyle = '#111'; ctx.textAlign = 'left'; ctx.fillText(ln, bx + 6, gy - 127); }
  ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(16, 52, 160, 22); ctx.fillStyle = '#ffaa22'; ctx.fillRect(20, 56, 152 * Save.fuel / S2.fuelMax, 14); ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Barlow, sans-serif'; ctx.fillText('⛽ FUEL ' + Save.fuel + ' / ' + S2.fuelMax, 26, 68);
};
function arcPick() { SFX.click(); const rows = GARAGE.cab.map(([id, name]) => { const hs = (Save.arc.hs || {})[id]; return `<button class="btn gold s2arc" data-id="${id}" style="display:block;width:100%;margin:5px 0">${name}${hs ? ' · BEST ' + hs : ''}</button>`; }).join('');
  const b = s2Box('🕹️ COIN-OP', `<p style="opacity:.8">3 games, up to 5 minutes each. The first game of each one every day gives ⛽ and 🩸.</p>${rows}`, [s2Close()]);
  b.querySelectorAll('.s2arc').forEach(el => el.onclick = e => { e.stopPropagation(); $('foodBox').classList.add('hidden'); openArcade(el.dataset.id); }); }
{ const _gtOld = garageTap; garageTap = function (x, y) { if (!gOn() || !A2.gz) return _gtOld(x, y); const Z = A2.gz, inR = r => r && x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3];
    if (inR(Z.turtle)) return turtleTap(); if (inR(Z.map)) return opPicker(); if (inR(Z.arc)) return arcPick(); if (inR(Z.gears)) { SFX.click(); return banner('🔧 ' + GEARS_NAME.toUpperCase(), pick(S2.lines)); }
    if (inR(Z.car)) return openCarScreen(); if (inR(Z.bench)) return openWorkbench(); }; }

/* --- the camp --- */
{ const _df = drawFire; drawFire = function (x, y, t, big) { if (!aOK('campfire') || !aOK('camp')) return _df(x, y, t, big);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - 14, 4, x, y - 14, big ? 230 : 170); g.addColorStop(0, `rgba(255,170,60,${0.42 + 0.05 * Math.sin(t * 0.3)})`); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(x - 240, y - 250, 480, 360); ctx.restore();
    aDraw('campfire', 'fire', Math.floor(t / 5), x, y + 16, big ? 120 : 96);
    for (let k = 0; k < 6; k++) { const ph = (t * 0.011 + k * 0.17) % 1; aDrawC('camp', 'spark', k, x + Math.sin(k * 3 + t * 0.03) * 22 * ph, y - 40 - ph * 150, 7 - ph * 3, 0, 1 - ph); }
    const sp = (t * 0.004) % 1; aDrawC('camp', 'smoke', Math.floor(t / 250), x + sp * 30, y - 90 - sp * 120, 30 + sp * 40, 0, 0.35 * (1 - sp));
    // front props around the fire (drawn with the fire, so they sit in front of the heroes)
    const F = y - 26; aDraw('camp', 'log', 0, x - 118, F + 58, 66); aDraw('camp', 'mug2', 0, x - 128, F + 37, 12); aDraw('camp', 'mug1', 0, x - 102, F + 37, 12);
    const st = (t * 0.02) % 1; aDraw('camp', 'guitar', 0, x - 160, F + 58, 22); aDraw('camp', 'cooler', 0, x + 112, F + 58, 44); aDraw('camp', 'lantern', 0, x + 112, F + 30, 16);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,220,120,${0.12 + 0.04 * Math.sin(t * 0.2)})`; ctx.beginPath(); ctx.arc(x + 112, F + 18, 26, 0, 7); ctx.fill(); ctx.restore();
    aDraw('camp', 'wood', 0, x + 168, F + 60, 40); aDraw('camp', 'mstick', 0, x - 52, F + 44, 46); }; }
{ const _db = drawBraai; drawBraai = function (x, y) { if (!aOK('camp')) return _db(x, y); aDraw('camp', 'kettle', 0, x, y + 6, 64); };
  const _ds = drawScope; drawScope = function (x, y) { if (!aOK('camp')) return _ds(x, y); aDraw('camp', 'binoc', 0, x, y + 4, 44); }; }
{ const _og = opGround; opGround = function (ch, W, F) { _og(ch, W, F); if (!aOK('camp')) return; const t = G.time;
    // back props: tent, chairs, sleeping bag, and the fairy lights strung between two poles
    aDraw('camp', 'tent', 0, W * 0.31, F - 26, 92); aDraw('camp', 'sleepbag', 0, W * 0.39, F - 20, 34); aDraw('camp', 'chairR', 0, W * 0.93, F - 14, 40); aDraw('camp', 'chairG', 0, W * 0.6, F - 30, 34);
    const x0 = W * 0.24, x1 = W * 0.67, yp = F - 112; ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, F - 30); ctx.lineTo(x0, yp); ctx.moveTo(x1, F - 30); ctx.lineTo(x1, yp); ctx.stroke(); ctx.lineWidth = 1;
    const lf = aFr('camp', 'lights', 0), lw = x1 - x0, lh = lw * lf[3] / lf[2]; ctx.drawImage(SPR.camp.img, lf[0], lf[1], lf[2], lf[3], x0, yp - lh * 0.1, lw, lh);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 12; k++) { const bx = x0 + lw * (0.06 + k * 0.08), by = yp + lh * (0.55 + 0.25 * Math.sin(Math.PI * (k + 0.5) / 12)); ctx.fillStyle = `rgba(255,220,120,${0.1 + 0.08 * Math.sin(t * 0.05 + k * 1.7)})`; ctx.beginPath(); ctx.arc(bx, by, 9, 0, 7); ctx.fill(); } ctx.restore(); }; }

/* --- the drive between home and the outposts --- */
{ const _dv = opDriveScene; opDriveScene = function (W, t) { const road = aImg('sprites/outpost/road.webp'); if (!road || !aOK('truck')) return _dv(W, t);
    const D = G.opDrive; D.t++; const F = FLOOR_Y + 40, sp = D.t * 6, s = VIEW_H / road.height, tw = road.width * s;
    for (let x = -((sp * 0.9) % tw); x < W; x += tw) ctx.drawImage(road, x, 0, tw + 1, VIEW_H);
    A2.cargo = true; drawRoadCar(W * 0.45, VIEW_H * 0.86 - 14 + Math.sin(D.t * 0.5) * 1.2, 1, (S2.paints[(Save.car || {}).paint] || S2.paints[0])[0]); A2.cargo = false;
    ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 18px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6; ctx.fillText(D.home ? '🏠 DRIVING HOME…' : s2t('🚗 DRIVING TO {NAME}…', s2tx(OUTPOSTS[D.to].name).toUpperCase()), W / 2, 70); ctx.shadowBlur = 0; ctx.font = '10px Barlow, sans-serif'; ctx.fillStyle = '#ddd'; ctx.fillText('tap to skip', W / 2, 86); ctx.textAlign = 'left';
    if (D.t % 40 === 1) A.tone(70 + (D.t % 80 ? 0 : 6), 'sawtooth', 0.4, 0.03, 60);
    if (D.t > 170) opDriveEnd(); }; }

/* --- stargazing --- */
{ const _sd = starDraw; starDraw = function (W, t) { const sky = aImg('sprites/outpost/sky.webp'); if (!sky || !aOK('stars')) return _sd(W, t);
    const S = G.stargaze; S.t++; const cx = W / 2, cy = 190, r = 120;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, VIEW_H);
    ctx.save(); ctx.beginPath(); ctx.arc(cx - 70, cy, r, 0, 7); ctx.arc(cx + 70, cy, r, 0, 7); ctx.clip();
    const sc = Math.max(W / sky.width, VIEW_H / sky.height); ctx.drawImage(sky, (W - sky.width * sc) / 2 - Math.sin(t * 0.002) * 10, (VIEW_H - sky.height * sc) / 2 - 40, sky.width * sc, sky.height * sc);
    aDrawC('stars', 'moonC', 0, cx + 150, cy - 70, 34);
    if (!S.end) { if (Math.random() < 0.025 && S.stars.length < 3) S.stars.push({ x: cx - 180 + Math.random() * 360, y: cy - 100 + Math.random() * 60, vx: (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 2), vy: 1.5 + Math.random(), life: 55, k: Math.floor(Math.random() * 3) });
      if (!S.z && Math.random() < 0.004) S.z = { x: cx - 160 + Math.random() * 320, life: 120, k: Math.floor(Math.random() * 3) };
      if (!S.sat && Math.random() < 0.002) S.sat = { x: cx - 200, y: cy - 90 + Math.random() * 40 }; }
    if (S.sat) { S.sat.x += 0.6; aDrawC('stars', 'sat', 0, S.sat.x, S.sat.y, 26, 0, 0.9); if (S.sat.x > cx + 200) S.sat = null; }
    S.stars = S.stars.filter(s => { s.x += s.vx; s.y += s.vy; s.life--; ctx.save(); ctx.translate(s.x, s.y); if (s.vx < 0) ctx.scale(-1, 1); const f = aFr('stars', 'star', s.k || 0), w = 46 - (s.k || 0) * 8, h = w * f[3] / f[2]; ctx.globalAlpha = Math.min(1, s.life / 15); ctx.drawImage(SPR.stars.img, f[0], f[1], f[2], f[3], -w * 0.8, -h * 0.8, w, h); ctx.restore(); return s.life > 0; });
    if (S.z) { S.z.life--; aDraw('stars', 'zomb', S.z.k, S.z.x, cy + 92, 36, false, Math.min(1, S.z.life / 20)); if (S.z.life <= 0) S.z = null; }
    ctx.restore(); ctx.strokeStyle = '#222'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx - 70, cy, r, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + 70, cy, r, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 16px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(s2tx('🔭 TAP THE SHOOTING STARS') + ' · ' + S.caught + (S.zomb ? ' · 🧟 ' + S.zomb : '') + ' · ' + Math.max(0, Math.ceil((S.len - S.t) / 60)) + 's', cx, 66); ctx.textAlign = 'left';
    if (S.t >= S.len && !S.end) { S.end = 1; starFinish(); } }; }
