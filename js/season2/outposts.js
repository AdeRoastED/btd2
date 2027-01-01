'use strict';
/* =====================================================================
   v70 · THE OUTPOSTS: a night camp far from home after every Season 2 boss
   (backgrounds are drawn in code until the O9-O12 paintings arrive: sprites/outpost/<ch>.webp)
   ===================================================================== */
const OUTPOSTS = {
  highway: { name: 'Gas Station Roof', after: 8 },
  snow: { name: 'Frozen Lake', after: 9 },
  army: { name: 'Radio Hill', after: 10 },
  zero: { name: 'Crater Rim', after: 11 }
};
const OP_KEYS = Object.keys(OUTPOSTS);
const OP_STORIES = {
  highway: {
    maya: 'Dad drove this road every summer. We stopped at a gas station just like this one and he bought me the worst hot dog in the state. I ate two.',
    ben: 'The Tigers took a bus down this highway to an away game once. The bus broke down. We lost the game by forfeit. Best day of the season, honestly.',
    aris: 'I used to drive this road at night after long shifts. Empty, quiet, just me and the radio. Now it is still empty and quiet. The radio is worse.',
    chloe: 'I once delivered a pizza to a truck stop forty miles out. Ran most of the way. The trucker tipped me a keychain shaped like a cow.',
    leo: 'The Rotten Apples were supposed to tour this road. Six towns. We had a van, a map and one song. Mostly one song.'
  },
  snow: {
    maya: 'Leo fell through the ice on a lake like this when he was nine. I pulled him out by the hood. He still says he "was fine".',
    ben: 'I tried skiing once. Once. They named a slope after what happened. Not in a nice way.',
    aris: 'Cold slows everything down. Even them. In the hospital we kept the bad cases cold for a reason. I wish I had asked what reason.',
    chloe: 'Snow is the worst for parkour. You jump, you land, you keep sliding. Into a snowman. Who was a zombie. True story.',
    leo: 'I wrote a song about winter. It has three chords and the word "cold" fourteen times. Maya says it is my best one.'
  },
  army: {
    maya: 'Dad said the army bought a lot of fences from our store, the year before. Big orders. Nobody told us what for.',
    ben: 'My brother wanted to join up. Drill sergeant like the one we just met would have eaten him alive. Then again, so would that one.',
    aris: 'The paperwork from the Lab had a military stamp on it. I thought it was funding. It was a delivery address.',
    chloe: 'I delivered to this base once. They made me wait at the gate for an hour and then said "no pizza allowed". They took the pizza anyway.',
    leo: 'If that radio mast still works, we could play a song to the whole country. One song. I know which one.'
  },
  zero: {
    maya: 'So this is where it started. I thought it would feel bigger. It just feels like a hole.',
    ben: 'The kids on my team would have loved this. A crater! They would have tried to slide down it on a tray. I would have let them.',
    aris: 'I signed one of the forms. Years ago. "Consent to observe." I did not know what we were observing. I am trying to fix that now.',
    chloe: 'From the top of the tower you can see the whole city. All the roofs I used to run. One day I will run them again.',
    leo: 'When this is over I am playing a gig right here. On the edge. The crowd can be zombies. They have never booed me.'
  }
};
const OP_LINES = ['Engine sounds happy tonight.', 'Nobody sits on the bonnet. NOBODY.', 'Best part of the trip: the drive.', 'I could fix the stars if they broke.', 'Pass the boerewors.'];
let OP_BG = {};
function opBg(ch) { if (OP_BG[ch] !== undefined) return OP_BG[ch] || null; OP_BG[ch] = false; const im = new Image(); im.onload = () => OP_BG[ch] = im; im.onerror = () => OP_BG[ch] = false; im.src = 'sprites/outpost/' + ch + '.webp'; return null; }
function opOpen(ch) { return OUTPOSTS[ch] && chapEver(OUTPOSTS[ch].after); }
function opHeroes() { const l = HERO_ORDER.slice(); if (Save.leo && HEROES.leo && !l.includes('leo')) l.push('leo'); return l; }
function opState() { Save.op = Save.op && typeof Save.op === 'object' ? Save.op : {}; const O = Save.op; O.seen = O.seen || {}; O.heard = O.heard || {}; O.braaiDay = O.braaiDay || {}; O.starDay = O.starDay || {}; return O; }
function opCheckNew() { const O = opState(); for (const k of OP_KEYS) if (opOpen(k) && !O.seen[k]) return k; return null; }

/* --- the scene --- */
function opDrawSky(ch, W, F, t) {
  const bg = opBg(ch); if (bg) { const s = Math.max(W / bg.width, (VIEW_H + 14) / bg.height), h = bg.height * s; ctx.drawImage(bg, (W - bg.width * s) / 2, VIEW_H - h + 8, bg.width * s, h); return; } // painted outpost: its own floor lines up with the camp floor
  const P = { highway: ['#1a1030', '#6a2a50', '#e0703a'], snow: ['#060a20', '#14244a', '#2a4a7a'], army: ['#05080e', '#0e1a22', '#20343a'], zero: ['#0a0612', '#1e1030', '#2a1a2a'] }[ch];
  const g = ctx.createLinearGradient(0, 0, 0, F); g.addColorStop(0, P[0]); g.addColorStop(0.65, P[1]); g.addColorStop(1, P[2]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, F + 2);
  for (let i = 0; i < 70; i++) { const x = (i * 137.5) % W, y = (i * 61.7) % (F * 0.7), tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.02 + i)); ctx.fillStyle = `rgba(255,255,240,${(ch === 'highway' ? 0.35 : 0.8) * tw})`; ctx.fillRect(x, y, i % 9 === 0 ? 2 : 1, i % 9 === 0 ? 2 : 1); }
  if (ch === 'highway') { ctx.fillStyle = '#f0a050'; ctx.beginPath(); ctx.arc(W * 0.7, F - 18, 46, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#2a1424'; ctx.fillRect(0, F - 22, W, 22); ctx.strokeStyle = 'rgba(255,200,120,0.5)'; ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.moveTo(0, F - 10); ctx.lineTo(W, F - 10); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#1a1018'; ctx.fillRect(W * 0.08, F - 150, 8, 150); ctx.fillRect(W * 0.08 - 40, F - 200, 90, 50); const on = Math.sin(t * 0.3) > -0.8; ctx.strokeStyle = on ? '#ff3a6a' : '#4a1a2a'; ctx.lineWidth = 3; ctx.strokeRect(W * 0.08 - 34, F - 194, 78, 38); ctx.lineWidth = 1; }
  if (ch === 'snow') { ctx.fillStyle = '#e8f0ff'; ctx.beginPath(); ctx.arc(W * 0.18, 60, 22, 0, 7); ctx.fill(); ctx.fillStyle = '#1a2a48'; ctx.beginPath(); ctx.moveTo(0, F); for (let x = 0; x <= W; x += 60) ctx.lineTo(x, F - 70 - 60 * Math.abs(Math.sin(x * 0.011))); ctx.lineTo(W, F); ctx.fill(); 
    ctx.strokeStyle = '#0c1424'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(W * 0.55, F - 120); ctx.lineTo(W, F - 160); ctx.stroke(); for (const k of [0.62, 0.8, 0.96]) { ctx.fillStyle = '#0c1424'; ctx.fillRect(W * k, F - 140 + (k - 0.62) * -60, 4, 140); } ctx.lineWidth = 1; }
  if (ch === 'army') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 2; k++) { const a = -Math.PI / 2 + Math.sin(t * 0.008 + k * 2.4) * 0.5, x = W * (0.3 + k * 0.4); ctx.fillStyle = 'rgba(255,255,210,0.05)'; ctx.beginPath(); ctx.moveTo(x, F); ctx.lineTo(x + Math.cos(a - 0.07) * 600, F + Math.sin(a - 0.07) * 600); ctx.lineTo(x + Math.cos(a + 0.07) * 600, F + Math.sin(a + 0.07) * 600); ctx.fill(); } ctx.restore();
    ctx.fillStyle = '#0a1210'; ctx.beginPath(); ctx.moveTo(0, F); ctx.quadraticCurveTo(W * 0.5, F - 90, W, F); ctx.fill(); const mx = W * 0.83; ctx.strokeStyle = '#1a2420'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx - 22, F - 40); ctx.lineTo(mx, F - 230); ctx.lineTo(mx + 22, F - 40); for (let y = F - 60; y > F - 220; y -= 22) { const w = (y - (F - 230)) / 190 * 22; ctx.moveTo(mx - w, y); ctx.lineTo(mx + w, y - 22); } ctx.stroke(); ctx.lineWidth = 1; if (t % 80 < 40) { ctx.fillStyle = '#ff2a2a'; ctx.beginPath(); ctx.arc(mx, F - 232, 4, 0, 7); ctx.fill(); } }
  if (ch === 'zero') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g2 = ctx.createRadialGradient(W * 0.5, F + 10, 10, W * 0.5, F + 10, W * 0.5); g2.addColorStop(0, 'rgba(120,255,90,0.35)'); g2.addColorStop(1, 'rgba(120,255,90,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, F); ctx.restore(); for (let k = 0; k < 6; k++) { const x = W * (0.25 + k * 0.1) + Math.sin(t * 0.01 + k) * 20, y = F - 40 - ((t * 0.3 + k * 50) % 220); ctx.fillStyle = 'rgba(90,110,90,0.18)'; ctx.beginPath(); ctx.arc(x, y, 30 + ((t * 0.3 + k * 50) % 220) * 0.2, 0, 7); ctx.fill(); } }
}
function opGround(ch, W, F) {
  if (opBg(ch)) return; // the painting has its own ground
  const c = { highway: ['#4a4448', '#3a3438'], snow: ['#b8d0e8', '#9ab4d0'], army: ['#26321e', '#1c2616'], zero: ['#2a2224', '#1e1818'] }[ch]; const g = ctx.createLinearGradient(0, F, 0, VIEW_H); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); ctx.fillStyle = g; ctx.fillRect(0, F, W, VIEW_H - F);
  if (ch === 'snow') { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo((k * 173) % W, F + 20 + (k * 37) % 80); ctx.lineTo((k * 173) % W + 40, F + 30 + (k * 53) % 80); ctx.stroke(); } }
  if (ch === 'zero') { ctx.fillStyle = '#120c0e'; ctx.beginPath(); ctx.moveTo(0, F + 6); ctx.quadraticCurveTo(W * 0.5, F - 12, W, F + 6); ctx.lineTo(W, F); ctx.lineTo(0, F); ctx.fill(); }
}
function opZones() { const W = VW, F = FLOOR_Y + 40; return { fire: [W * 0.5 - 40, F - 40, 80, 80], braai: [W * 0.19 - 40, F - 70, 80, 84], scope: [W * 0.07 - 30, F - 100, 60, 110], car: [W * 0.78 - 80, F - 70, 160, 80], gears: [W * 0.66 - 25, F - 100, 50, 100], turtle: [W * 0.56 - 18, F + 2, 36, 26] }; }
function drawFire(x, y, t, big) {
  ctx.fillStyle = '#3a2416'; for (let k = 0; k < 4; k++) { ctx.save(); ctx.translate(x, y + 4); ctx.rotate(-0.6 + k * 0.4); ctx.fillRect(-26, -4, 52, 8); ctx.restore(); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - 10, 4, x, y - 10, big ? 220 : 150); g.addColorStop(0, 'rgba(255,170,60,0.45)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(x - 230, y - 240, 460, 340);
  for (let k = 0; k < 9; k++) { const ph = (t * 0.09 + k * 0.7) % 1, fx = x + Math.sin(k * 2.3 + t * 0.05) * 12 * (1 - ph), fy = y - ph * 55, r = (1 - ph) * 16 + 3; ctx.fillStyle = `rgba(255,${120 + ph * 100 | 0},40,${0.55 * (1 - ph)})`; ctx.beginPath(); ctx.arc(fx, fy, r, 0, 7); ctx.fill(); }
  ctx.restore(); if (t % 6 === 0) part && 0;
}
function drawBraai(x, y) { ctx.fillStyle = '#222'; ctx.fillRect(x - 3, y - 4, 3, 30); ctx.fillRect(x + 20, y - 4, 3, 30); ctx.fillRect(x - 24, y - 4, 3, 30); ctx.fillStyle = '#2a2a2e'; ctx.beginPath(); ctx.ellipse(x, y - 8, 34, 12, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ff6a20'; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.ellipse(x, y - 9, 28, 8, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = '#999'; for (let k = -24; k <= 24; k += 6) { ctx.beginPath(); ctx.moveTo(x + k, y - 15); ctx.lineTo(x + k, y - 2); ctx.stroke(); } ctx.fillStyle = '#8a3a20'; ctx.beginPath(); ctx.ellipse(x - 8, y - 11, 9, 3, 0.2, 0, 7); ctx.fill(); ctx.fillStyle = '#c89a30'; ctx.beginPath(); ctx.ellipse(x + 10, y - 10, 7, 3, -0.1, 0, 7); ctx.fill(); }
function drawScope(x, y) { ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 50); ctx.lineTo(x - 16, y); ctx.moveTo(x, y - 50); ctx.lineTo(x + 16, y); ctx.moveTo(x, y - 50); ctx.lineTo(x, y); ctx.stroke(); ctx.lineWidth = 1; ctx.fillStyle = '#3a3a40'; ctx.save(); ctx.translate(x, y - 56); ctx.rotate(-0.4); ctx.fillRect(-14, -5, 28, 10); ctx.fillStyle = '#88aacc'; ctx.fillRect(12, -4, 3, 8); ctx.restore(); }
function opLabel(txt, x, y, t, k) { const a = 0.65 + 0.35 * Math.sin(t * 0.06 + k); ctx.font = 'bold 10px Barlow, sans-serif'; const w = ctx.measureText(txt).width + 12; ctx.fillStyle = `rgba(0,0,0,${0.55 * a})`; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 12, w, 16, 6); ctx.fill(); ctx.fillStyle = `rgba(255,220,140,${a})`; ctx.textAlign = 'center'; ctx.fillText(txt, x, y); ctx.textAlign = 'left'; }
function renderOutpost() {
  ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0); const W = VW, F = FLOOR_Y + 40, t = G.time, ch = G.outpost; G.time++;
  if (G.opDrive) return opDriveScene(W, t);
  opDrawSky(ch, W, F, t); opGround(ch, W, F); const Z = opZones(), cx = W * 0.5;
  // car with headlights towards the fire
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,240,190,0.08)'; ctx.beginPath(); ctx.moveTo(W * 0.78 - 60, F - 22); ctx.lineTo(W * 0.5, F - 70); ctx.lineTo(W * 0.5, F + 40); ctx.fill(); ctx.restore();
  drawRoadCar(W * 0.78, F - 22, -1, (S2.paints[(Save.car || {}).paint] || S2.paints[0])[0]);
  drawScope(W * 0.07, F); drawBraai(W * 0.19, F);
  // the team around the fire
  const hs = opHeroes(), list = [];
  hs.forEach((id, i) => { const a = Math.PI * (0.12 + 0.76 * (i + 0.5) / hs.length), x = cx - Math.cos(a) * 185, y = F - 10 + Math.sin(a) * 30 - 28; list.push({ y, f: () => { if (SPR[id] && sprOK(id)) { const q = SPR[id].s.idle; drawSpr(id, x, y, 0.78, x < cx ? 1 : -1, q[Math.floor((t + i * 13) / 10) % q.length], {}); } else drawHuman({ x, y, s: 1, facing: x < cx ? 1 : -1, look: HEROES[id].look }); } }); });
  if (gearsHere()) list.push({ y: F - 4, f: () => { if (sprOK('gears')) { const q = SPR.gears.s[t % 600 < 200 ? 'work' : 'idle']; drawSpr('gears', W * 0.66, F - 4, 0.8, -1, q[Math.floor(t / 12) % q.length], {}); } } });
  list.push({ y: F + 26, f: () => drawFire(cx, F + 26, t, false) });
  list.push({ y: F + 24, f: () => { if (sprOK('turtle')) { const q = SPR.turtle.s.sleep; drawSpr('turtle', W * 0.56, F + 24, 0.4, -1, q[Math.floor(t / 30) % q.length], { noShadow: true }); } } });
  list.sort((a, b) => a.y - b.y).forEach(o => o.f());
  // sparks
  for (let k = 0; k < 5; k++) { const ph = (t * 0.012 + k * 0.21) % 1; ctx.fillStyle = `rgba(255,190,80,${1 - ph})`; ctx.fillRect(cx + Math.sin(k * 3 + t * 0.03) * 20 * ph, F - 30 - ph * 160, 2, 2); }
  ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 20px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🏕️ ' + OUTPOSTS[ch].name.toUpperCase(), W / 2, 104); ctx.textAlign = 'left';
  if (!G.braai && !G.stargaze) { opLabel('🔥 STORIES', cx, F - 70, t, 0); opLabel('🍖 BRAAI', W * 0.19, F - 66, t, 1); opLabel('🔭 STARS', W * 0.07, F - 112, t, 2); }
  if (G.braai) braaiDraw(W, t); if (G.stargaze) starDraw(W, t);
}
function opDriveScene(W, t) {
  const D = G.opDrive; D.t++; const F = FLOOR_Y + 40, sp = D.t * 6;
  const g = ctx.createLinearGradient(0, 0, 0, F); g.addColorStop(0, '#0a0a20'); g.addColorStop(1, '#3a2a4a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, F);
  for (let i = 0; i < 50; i++) { ctx.fillStyle = 'rgba(255,255,240,0.7)'; ctx.fillRect((i * 137 - sp * 0.05 + W * 10) % W, (i * 53) % (F * 0.6), 1, 1); }
  ctx.fillStyle = '#1a1428'; ctx.beginPath(); ctx.moveTo(0, F); for (let x = 0; x <= W + 40; x += 40) ctx.lineTo(x, F - 50 - 40 * Math.abs(Math.sin((x + sp * 0.2) * 0.008))); ctx.lineTo(W, F); ctx.fill();
  ctx.fillStyle = '#222'; ctx.fillRect(0, F, W, VIEW_H - F); ctx.fillStyle = '#ddd'; for (let x = -(sp % 60); x < W; x += 60) ctx.fillRect(x, F + 34, 30, 4);
  for (let k = 0; k < 3; k++) { const x = (W + 200 - ((sp * 0.9 + k * 400) % (W + 300))); ctx.fillStyle = '#2a2a2a'; ctx.fillRect(x, F - 70, 6, 70); ctx.fillStyle = '#ffcc66'; ctx.fillRect(x - 6, F - 74, 18, 5); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,240,190,0.12)'; ctx.beginPath(); ctx.moveTo(W * 0.45 + 60, F + 20); ctx.lineTo(W, F - 20); ctx.lineTo(W, F + 80); ctx.fill(); ctx.restore();
  drawRoadCar(W * 0.45, F + 22 + Math.sin(D.t * 0.5) * 1.2, 1, (S2.paints[(Save.car || {}).paint] || S2.paints[0])[0]);
  ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 18px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(D.home ? '🏠 DRIVING HOME…' : s2t('🚗 DRIVING TO {NAME}…', s2tx(OUTPOSTS[D.to].name).toUpperCase()), W / 2, 70); ctx.font = '10px Barlow, sans-serif'; ctx.fillStyle = '#aaa'; ctx.fillText('tap to skip', W / 2, 88); ctx.textAlign = 'left';
  if (D.t % 40 === 1) A.tone(70 + (D.t % 80 ? 0 : 6), 'sawtooth', 0.4, 0.03, 60);
  if (D.t > 170) opDriveEnd();
}
function opDriveEnd() { const D = G.opDrive; if (!D) return; G.opDrive = null; if (D.home) { opClose(); return; } G.outpost = D.to; const O = opState(); if (!O.seen[D.to]) { O.seen[D.to] = 1; saveGame(); setTimeout(() => banner('🏕️ ' + OUTPOSTS[D.to].name.toUpperCase(), 'Tap the fire, the braai or the binoculars'), 300); } s2Horn(); }
function opGo(ch) { if (!opOpen(ch)) return; $('foodBox').classList.add('hidden'); { const w = $('winTip'); if (w) w.classList.add('hidden'); } closeRoom && closeRoom(); G.garage = false; G.outpost = ch; G.opDrive = { t: 0, to: ch }; G.braai = null; G.stargaze = null; opBtns(); }
function opClose() { G.outpost = null; G.opDrive = null; G.braai = null; G.stargaze = null; G.garage = true; opBtns(); }
function opBtns() { const g = $('garageBtn'), d = $('downBtn'); if (!g) return; if (G.outpost) { g.textContent = '🚗 DRIVE HOME'; if (d) d.style.display = 'none'; } else { g.textContent = G.garage ? '🏠 HIDEOUT' : '🚗 GARAGE'; if (d) d.style.display = G.garage ? 'none' : ''; } }
(() => { const g = $('garageBtn'); if (!g) return; g.addEventListener('click', e => { if (!G.outpost) return; e.stopImmediatePropagation(); SFX.click(); if (G.opDrive) return; G.braai = null; G.stargaze = null; G.opDrive = { t: 0, to: G.outpost, home: true }; }, true); })();
function opPicker() {
  SFX.click(); const O = opState();
  const rows = OP_KEYS.map(k => { const ok = opOpen(k), L = LEVELS[OUTPOSTS[k].after]; return `<p style="margin:6px 0"><b>${ok ? '🏕️' : '🔒'} ${OUTPOSTS[k].name}</b>${ok && !O.seen[k] ? ' <span style="color:#ffcc33">NEW</span>' : ''}<br><small>${ok ? s2t('Chapter {#}', OUTPOSTS[k].after + 1) + ' · ' + (L ? L.name : '') : s2t('Beat chapter {#} to unlock', OUTPOSTS[k].after + 1)}</small>${ok ? `<br><button class="btn gold s2op" data-k="${k}" style="font-size:.75rem;padding:5px 10px">🚗 DRIVE THERE</button>` : ''}</p>`; }).join('');
  const b = s2Box('🗺️ OUTPOSTS', `<p style="opacity:.8">Quiet camps far from home. No zombies. Braai, stories, stars.</p>${rows}`, [s2Close()]);
  b.querySelectorAll('.s2op').forEach(el => el.onclick = e => { e.stopPropagation(); SFX.click(); opGo(el.dataset.k); });
}
function opTap(x, y) {
  if (G.opDrive) { opDriveEnd(); return; } if (G.braai) return braaiTap(x, y); if (G.stargaze) return starTap(x, y);
  const Z = opZones(), inR = r => x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3], ch = G.outpost;
  if (inR(Z.fire)) return opStory(); if (inR(Z.braai)) return braaiStart(); if (inR(Z.scope)) return starStart();
  if (inR(Z.car)) { s2Horn(); return; } if (inR(Z.gears) && gearsHere()) { SFX.click(); banner('🔧 ' + GEARS_NAME.toUpperCase(), pick(OP_LINES)); return; }
  if (inR(Z.turtle)) { SFX.click(); banner('🐢 SIR SHELLINGTON', pick(['Asleep. Warm. Happy.', 'He dreams of lettuce by the fire.', 'He is closer to the fire than anyone. Smart turtle.'])); return; }
  const hs = opHeroes(), cx = VW * 0.5, F = FLOOR_Y + 40;
  hs.forEach((id, i) => { const a = Math.PI * (0.12 + 0.76 * (i + 0.5) / hs.length), hx = cx - Math.cos(a) * 185, hy = F - 10 + Math.sin(a) * 30 - 28; if (Math.abs(x - hx) < 22 && y > hy - 90 && y < hy + 6) { if (id === 'leo') return opSong(); SFX.click(); banner(HEROES[id].name.toUpperCase(), pick(['Nice and warm.', 'Is the boerewors ready yet?', 'Quiet night. Finally.', 'Pass the marshmallows.'])); } });
}
function opSong() { SFX.click(); banner('🎸 LEO', 'One song. Just one. Okay, two.'); [392, 392, 440, 392, 523, 494, 392, 392, 440, 392, 587, 523].forEach((f, i) => { A.tone(f, 'triangle', 0.32, 0.05, null, i * 0.34); A.tone(f / 2, 'sine', 0.32, 0.03, null, i * 0.34); }); }
function opStory() {
  const O = opState(), ch = G.outpost, S = OP_STORIES[ch]; O.heard[ch] = O.heard[ch] || {}; const hs = opHeroes().filter(h => S[h]);
  const next = hs.find(h => !O.heard[ch][h]) || hs[(Math.random() * hs.length) | 0]; const fresh = !O.heard[ch][next];
  O.heard[ch][next] = 1; if (fresh) { Save.blood += 40; refreshBaseTop && refreshBaseTop(); } saveGame(); SFX.click();
  s2Box(s2t('🔥 {NAME} BY THE FIRE', HEROES[next].name.toUpperCase()), `<p style="font-style:italic;line-height:1.4">“${S[next]}”</p>${fresh ? '<p style="color:#ffcc33">+40 🩸 · a new story</p>' : ''}<p style="opacity:.7;font-size:.8em">${s2t('Stories heard here: {#}/{#}', Object.keys(O.heard[ch]).length, hs.length)}</p>`, [s2Close()]);
}

/* --- BRAAI: flip each piece when it's golden, serve it when both sides are done --- */
const BRAAI_K = [['wors', '#a84a2a', 'Boerewors'], ['steak', '#9a3a2a', 'Steak'], ['corn', '#e8c040', 'Corn'], ['wors', '#a84a2a', 'Boerewors'], ['chop', '#b05a3a', 'Lamb chop']];
function braaiStart() { SFX.click(); G.braai = { t: 0, items: BRAAI_K.map((k, i) => ({ k: k[0], col: k[1], name: k[2], on: 30 + i * 70, side: 0, cook: [0, 0], st: 'wait', r: 0.0042 + Math.random() * 0.0016 })), score: 0, msg: null, end: 0 }; }
function braaiRect(i, W) { const gx = W / 2 - 230, gy = 150; return [gx + 20 + i * 88, gy + 70, 70, 46]; }
function cookCol(base, c) { if (c < 0.5) return base; if (c < 0.9) return '#c8822a'; if (c < 1.05) return '#6a3a1a'; return '#1a1414'; }
function braaiDraw(W, t) {
  const B = G.braai; B.t++; const gx = W / 2 - 230, gy = 150;
  ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, 0, W, VIEW_H); ctx.fillStyle = '#1a1a1e'; ctx.beginPath(); ctx.roundRect(gx, gy, 460, 244, 16); ctx.fill(); const g = ctx.createRadialGradient(W / 2, gy + 95, 20, W / 2, gy + 95, 240); g.addColorStop(0, 'rgba(255,110,30,0.65)'); g.addColorStop(1, 'rgba(120,30,10,0.4)'); ctx.fillStyle = g; ctx.fillRect(gx + 10, gy + 40, 440, 110);
  ctx.strokeStyle = '#888'; ctx.lineWidth = 2; for (let x = gx + 14; x < gx + 450; x += 12) { ctx.beginPath(); ctx.moveTo(x, gy + 40); ctx.lineTo(x, gy + 150); ctx.stroke(); } ctx.lineWidth = 1;
  ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 18px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🍖 BRAAI · tap a piece when it turns GOLDEN', W / 2, gy + 26);
  let left = 0;
  B.items.forEach((it, i) => { const [x, y, w, h] = braaiRect(i, W);
    if (it.st === 'wait') { if (B.t >= it.on) { it.st = 'grill'; A.noise(0.25, 0.08, 'highpass', 2500); } else { left++; return; } }
    if (it.st === 'grill') { left++; it.cook[it.side] += it.r; if (it.cook[it.side] > 1.05) { it.st = 'burnt'; B.msg = ['BURNT! 🔥', B.t]; A.noise(0.3, 0.12, 'lowpass', 300); } if (B.t % 9 === i) part && 0; }
    const c = it.cook[it.side], col = it.st === 'burnt' ? '#151010' : cookCol(it.col, c), y2 = y + (it.st === 'served' ? 98 : 0); // served plates sit under the grill, never over the title
    if (it.st === 'served') { ctx.fillStyle = '#eee'; ctx.beginPath(); ctx.ellipse(x + w / 2, y2 + h / 2 + 6, 38, 14, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = col; ctx.beginPath(); if (it.k === 'wors') { ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.arc(x + w / 2, y2 + h / 2, 15, 0.3, Math.PI * 2.6); ctx.stroke(); ctx.lineWidth = 1; } else if (it.k === 'corn') { ctx.ellipse(x + w / 2, y2 + h / 2, 30, 11, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.15)'; for (let k = -24; k < 26; k += 6) ctx.fillRect(x + w / 2 + k, y2 + h / 2 - 8, 2, 16); } else { ctx.ellipse(x + w / 2, y2 + h / 2, 28, 17, 0.2, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; for (let k = -12; k <= 12; k += 8) { ctx.beginPath(); ctx.moveTo(x + w / 2 + k - 8, y2 + h / 2 - 10); ctx.lineTo(x + w / 2 + k + 8, y2 + h / 2 + 10); ctx.stroke(); } }
    if (it.st === 'grill') { const bw = 56; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x + 7, y + h + 8, bw, 6); ctx.fillStyle = '#e8b040'; ctx.fillRect(x + 7 + bw * 0.55, y + h + 8, bw * 0.35, 6); ctx.fillStyle = c > 0.9 ? '#ff4433' : '#fff'; ctx.fillRect(x + 7 + Math.min(1, c) * bw - 1, y + h + 6, 2, 10); ctx.fillStyle = '#ccc'; ctx.font = '9px Barlow, sans-serif'; ctx.fillText(it.side ? 'side 2' : 'side 1', x + w / 2, y + h + 26);
      if (c > 0.45) for (let k = 0; k < 2; k++) { const ph = ((t * 0.03 + k * 0.5 + i) % 1); ctx.fillStyle = `rgba(200,200,200,${0.3 * (1 - ph)})`; ctx.beginPath(); ctx.arc(x + w / 2 + Math.sin(t * 0.05 + k + i) * 8, y - ph * 40, 6 + ph * 8, 0, 7); ctx.fill(); } }
    if (it.st === 'burnt') { ctx.fillStyle = 'rgba(80,80,80,0.5)'; ctx.beginPath(); ctx.arc(x + w / 2, y - 10 - (t % 40), 10, 0, 7); ctx.fill(); } });
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Barlow, sans-serif'; ctx.fillText(s2t('Served: {#} / {#}', B.score, B.items.length), W / 2, gy + 236);
  if (B.msg && B.t - B.msg[1] < 50) { ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 22px Bebas Neue, Impact, sans-serif'; ctx.fillText(B.msg[0], W / 2, gy - 12); }
  ctx.textAlign = 'left';
  if (!left && !B.end) { B.end = B.t; braaiFinish(); }
}
function braaiTap(x, y) {
  const B = G.braai, W = VW; if (B.end) { G.braai = null; return; }
  B.items.forEach((it, i) => { const [rx, ry, w, h] = braaiRect(i, W); if (it.st !== 'grill' || x < rx - 8 || x > rx + w + 8 || y < ry - 10 || y > ry + h + 30) return; const c = it.cook[it.side];
    if (c < 0.55) { B.msg = ['NOT YET!', B.t]; SFX.buzz && SFX.buzz(); return; }
    A.noise(0.3, 0.12, 'highpass', 2000); if (it.side === 0) { it.side = 1; B.msg = [c < 0.9 ? 'PERFECT FLIP!' : 'A BIT DARK…', B.t]; it.q = (c < 0.9 ? 1 : 0.5); }
    else { it.st = 'served'; const q = (it.q || 1) * (c < 0.9 ? 1 : 0.5); B.score += q; B.msg = [q >= 1 ? 'LEKKER! 🍖' : 'SERVED', B.t]; SFX.heal && SFX.heal(); } });
}
function braaiFinish() {
  const B = G.braai, O = opState(), ch = G.outpost, today = DAY(), first = O.braaiDay[ch] !== today; let rew = '';
  if (first) { O.braaiDay[ch] = today; const food = Math.min(3, Math.floor(B.score / 1.5)); if (food) { foodAdd(food); rew += '+' + food + ' 🍖 '; } if (B.score >= 4) { Save.opBuff = { hp: 0.1 }; rew += s2tx('· next run: +10% health'); } saveGame(); }
  s2Box('🍖 BRAAI DONE', `<p>${s2tb('Served {#} of {#}.', B.score, B.items.length)}</p><p>${first ? (rew || 'Everything burnt. The cat ate it anyway.') : 'Rewards once a day per outpost. Still delicious.'}</p>`, [fBtn('🍖 AGAIN', 'gold', () => { $('foodBox').classList.add('hidden'); braaiStart(); }), fBtn('✕ CLOSE', 'sec', () => { $('foodBox').classList.add('hidden'); G.braai = null; })]);
}

/* --- STARS: binoculars, tap the shooting stars (and the odd zombie on the horizon) --- */
function starStart() { SFX.click(); G.stargaze = { t: 0, len: 900, stars: [], caught: 0, zomb: 0, z: null, end: 0 }; }
function starDraw(W, t) {
  const S = G.stargaze; S.t++; const cx = W / 2, cy = 190, r = 120;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, VIEW_H);
  ctx.save(); ctx.beginPath(); ctx.arc(cx - 70, cy, r, 0, 7); ctx.arc(cx + 70, cy, r, 0, 7); ctx.clip();
  ctx.fillStyle = '#060a1e'; ctx.fillRect(0, 0, W, VIEW_H); for (let i = 0; i < 120; i++) { ctx.fillStyle = `rgba(255,255,240,${0.3 + 0.7 * Math.abs(Math.sin(i + t * 0.01))})`; ctx.fillRect((i * 97) % W, (i * 41) % 320, 1.5, 1.5); }
  ctx.fillStyle = '#0a0a12'; ctx.beginPath(); ctx.moveTo(0, cy + 90); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, cy + 80 + 12 * Math.sin(x * 0.03)); ctx.lineTo(W, 400); ctx.lineTo(0, 400); ctx.fill();
  if (!S.end) { if (Math.random() < 0.025 && S.stars.length < 3) S.stars.push({ x: cx - 180 + Math.random() * 360, y: cy - 100 + Math.random() * 60, vx: (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 2), vy: 1.5 + Math.random(), life: 55 });
    if (!S.z && Math.random() < 0.004) S.z = { x: cx - 160 + Math.random() * 320, life: 120 }; }
  S.stars = S.stars.filter(s => { s.x += s.vx; s.y += s.vy; s.life--; const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 8, s.y - s.vy * 8); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 8, s.y - s.vy * 8); ctx.stroke(); ctx.lineWidth = 1; return s.life > 0; });
  if (S.z) { S.z.life--; const zx = S.z.x, zy = cy + 80; ctx.fillStyle = '#16161e'; ctx.fillRect(zx - 3, zy - 18, 6, 14); ctx.beginPath(); ctx.arc(zx, zy - 21, 4, 0, 7); ctx.fill(); ctx.fillRect(zx + 2, zy - 16, 8, 2); if (S.z.life <= 0) S.z = null; }
  ctx.restore(); ctx.strokeStyle = '#222'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx - 70, cy, r, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + 70, cy, r, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 16px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(s2tx('🔭 TAP THE SHOOTING STARS') + ' · ' + S.caught + (S.zomb ? ' · 🧟 ' + S.zomb : '') + ' · ' + Math.max(0, Math.ceil((S.len - S.t) / 60)) + 's', cx, 66); ctx.textAlign = 'left';
  if (S.t >= S.len && !S.end) { S.end = 1; starFinish(); }
}
function starTap(x, y) {
  const S = G.stargaze; if (S.end) { G.stargaze = null; return; }
  for (const s of S.stars) if (Math.hypot(s.x - x, s.y - y) < 28) { s.life = 0; S.caught++; A.tone(1500 + S.caught * 60, 'sine', 0.2, 0.05, 2400); return; }
  if (S.z && Math.abs(S.z.x - x) < 20 && y > 230 && y < 290) { S.z = null; S.zomb++; A.tone(220, 'square', 0.15, 0.05, 110); banner('🧟 ZOMBIE SPOTTED', 'Far away. Not our problem tonight.'); }
}
function starFinish() {
  const S = G.stargaze, O = opState(), ch = G.outpost, today = DAY(), first = O.starDay[ch] !== today, blood = Math.min(120, S.caught * 6 + S.zomb * 15);
  if (first && blood) { O.starDay[ch] = today; Save.blood += blood; refreshBaseTop && refreshBaseTop(); saveGame(); }
  s2Box('🔭 STARGAZING', `<p>${s2tb('Shooting stars: {#}', S.caught)}${S.zomb ? ' · ' + s2tb('zombies spotted: {#}', S.zomb) : ''}</p><p>${first && blood ? s2t('+{#} 🩸 (make a wish)', blood) : 'Rewards once a day per outpost. The stars are still free.'}</p>`, [fBtn('✕ CLOSE', 'sec', () => { $('foodBox').classList.add('hidden'); G.stargaze = null; })]);
}

/* --- hooks: Garage map, new-outpost prompt, braai buff, trophy --- */
const _s2gZones = garageZones; garageZones = function () { const Z = _s2gZones(); Z.map = [188, 96, 52, 40]; return Z; };
const _s2gTap = garageTap; garageTap = function (x, y) { const r = garageZones().map; if (x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]) return opPicker(); return _s2gTap(x, y); };
const _s2rGarage = renderGarage;
renderGarage = function () { _s2rGarage(); const t = G.time; ctx.fillStyle = '#d8c8a0'; ctx.fillRect(188, 96, 52, 40); ctx.strokeStyle = '#6a5a3a'; ctx.strokeRect(188, 96, 52, 40); ctx.strokeStyle = '#a04030'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(194, 128); ctx.lineTo(206, 112); ctx.lineTo(220, 118); ctx.lineTo(234, 102); ctx.stroke(); ctx.lineWidth = 1; OP_KEYS.forEach((k, i) => { ctx.fillStyle = opOpen(k) ? '#e03a2a' : '#7a7a7a'; ctx.beginPath(); ctx.arc([194, 206, 220, 234][i], [128, 112, 118, 102][i], 3, 0, 7); ctx.fill(); });
  ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 9px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🗺️ OUTPOSTS', 214, 40); if (opCheckNew() && t % 60 < 40) { ctx.fillStyle = '#ff3344'; ctx.beginPath(); ctx.arc(240, 44, 5, 0, 7); ctx.fill(); } ctx.textAlign = 'left'; };
const _s2openBase4 = openBase;
openBase = function (...a) { G.outpost = null; G.opDrive = null; G.braai = null; G.stargaze = null; const r = _s2openBase4(...a); try { const k = opCheckNew(); if (k && !Save.op.asked?.[k]) { Save.op.asked = Save.op.asked || {}; Save.op.asked[k] = 1; saveGame(); setTimeout(() => { if (G.state !== 'base') return; s2Box('🏕️ NEW OUTPOST', `<p>${s2t('{NAME} is open. A quiet night far from home: braai, stories, stars.', s2tx(OUTPOSTS[k].name))}</p>`, [fBtn('🚗 DRIVE THERE', 'gold', () => opGo(k)), fBtn('LATER', 'sec', () => $('foodBox').classList.add('hidden'))]); }, 900); } } catch (e) { } return r; };
const _s2tut3 = tutTick; tutTick = function () { _s2tut3(); const B = Save.opBuff; if (B && player && G.state === 'play' && !G.opBuffDone && G.mode !== 'training') { G.opBuffDone = true; if (B.hp) { player.max = Math.round(player.max * (1 + B.hp)); player.hp = player.max; } Save.opBuff = null; saveGame(); addText('🍖 BRAAI POWER +10% ❤', player.x, player.y - 100, '#ffcc33', 15, 90); } };
const _s2start4 = startRun; startRun = function (...a) { G.opBuffDone = false; return _s2start4(...a); };
TROPHIES.push(['s2camp', '🔥', 'Campfire Tales', 'Hear # campfire stories', () => Object.values((Save.op || {}).heard || {}).reduce((s, o) => s + Object.keys(o || {}).length, 0), () => [1, 5, 10, 20], 60]);
