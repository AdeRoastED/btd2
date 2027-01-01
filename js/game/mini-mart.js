'use strict';
/* =====================================================================
   v46 · GARY'S 24/7 MINI-MART: a chill room in the middle of some stages
   ===================================================================== */
const MART_SNACKS = [
  ['⚡', 'Energy drink', '+20% speed for this stage', p => { p.spdMul *= 1.2; }],
  ['🥛', 'Expired yogurt', '+25% damage for this stage (and some regret)', p => { p.dmgMul *= 1.25; }],
  ['🌯', 'Frozen burrito', '+2 frost bombs (it was never going to thaw anyway)', p => { G.frostN = (G.frostN || 0) + 2; try { updateFrostBtn(); } catch (e) {} }],
  ['🌶️', 'Ghost-pepper chips', 'Special fully charged. Your mouth is on fire.', p => { p.spc = p.spcMax; p.spcLock = 0; }],
  ['🍫', 'Melted chocolate', 'Ultimate fully charged', p => { p.ultC = p.ultMax; p.ultRdy = true; }],
  ['🍩', 'Day-old donut', '+30% blood from zombies for this stage', p => { G.bloodMul = (G.bloodMul || 1) * 1.3; }],
  ['🥤', 'Flat soda', '+30% max HP for this stage. *BURP*', p => { p.max = Math.round(p.max * 1.3); p.hp = p.max; }],
  ['🍪', 'Mystery cookie', '+15% damage and +10% speed. You don\'t want to know what was in it.', p => { p.dmgMul *= 1.15; p.spdMul *= 1.1; }]
];
const GARY_LINES = ['Welcome to Mini-Mart. We never close. I literally can\'t leave.', 'Paper or... brains? Sorry. Paper or plastic.', 'Do you have a loyalty card? ...Me neither.', 'Price check on aisle... aisle... I forgot.', 'No shoes, no shirt, no problem. No pulse? Also fine.', 'That\'ll be one BRAAAINS. Sorry. Blood. Blood is fine.', 'Employee of the month. Eleven years in a row.', 'The toilet paper aisle is empty. A guy in a bathrobe took it all.', 'Have a nice day! ...Is it day? I can\'t tell any more.', 'Please don\'t shoot. I\'m on my break. My break is forever.'];
const RADIO_LINES = ['📻 Radio Apocalypse: weather today is cloudy with a chance of limbs.', '📻 Traffic update: everything is stopped. Forever. Drive safe.', '📻 Lost and found: one left arm. The owner may also be lost.', '📻 Sports: the zombies won again. The zombies always win.', '📻 Cooking corner: today, soup. NO BRAINS IN THE SOUP.', '📻 Dating tip: if they groan at your jokes, run.', '📻 Breaking news: the dead are walking. More at eleven. If we\'re alive.'];
const GARY_DEALS = [['🧯', '2 frost bombs', 120, () => { G.frostN = (G.frostN || 0) + 2; try { updateFrostBtn(); } catch (e) {} }], ['❤️', '+20% max HP this stage', 150, () => { player.max = Math.round(player.max * 1.2); player.hp = player.max; }], ['🐈', 'Stray cat (this stage)', 150, () => { if (!G.cat) spawnRunCat(); }], ['🔋', 'Batteries: ultimate ready', 100, () => { player.ultC = player.ultMax; player.ultRdy = true; }], ['🎯', 'Laser pointer: free auto-aim this stage', 130, () => { G.aimActive = true; $('autoBtn').classList.remove('hidden'); try { refreshAutoBtn(); } catch (e) {} }], ['🩹', 'Bandages: +40% HP now', 60, () => { player.hp = Math.min(player.max, player.hp + player.max * 0.4); }]];
/* v47: Gary drawn from his sprite sheet in a small canvas (Mini-Mart + main SHOP) */
const garyCv = [];
function garyMake(w, h) { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; c.style.cssText = `width:${w}px;height:${h}px;cursor:pointer;display:block`; c._a = 'idle'; c._t0 = performance.now(); garyCv.push(c); if (garyCv.length === 1) requestAnimationFrame(garyLoop); return c; }
function garyPlay(c, a) { if (c) { c._a = a; c._t0 = performance.now(); } }
function garyLoop(now) {
  try { garyDraw(now); } catch (e) { logErr('gary: ' + e.message); }
  if (garyCv.length) requestAnimationFrame(garyLoop);
}
function garyDraw(now) {
  for (let i = garyCv.length - 1; i >= 0; i--) { const c = garyCv[i]; if (!c.isConnected) { garyCv.splice(i, 1); continue; } if (!c.offsetParent) continue; const S = SPR.gary, x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
    if (!sprOK('gary')) continue; // v61: wait for Gary's own sheet (it loads now if it was missing) instead of drawing a stand-in zombie
    if (!S || !S.img) { x.font = (c.height * 0.8) + 'px serif'; x.textAlign = 'center'; x.fillText('🧟', c.width / 2, c.height * 0.85); continue; }
    const q = S.s[c._a], el = Math.max(0, now - c._t0), sp = c._a === 'idle' ? 260 : 110; let n = Math.floor(el / sp); if (c._a !== 'idle' && n >= q.length) { c._a = 'idle'; c._t0 = now; n = 0; }
    const f = S.f[q[n % q.length]], k = Math.min(c.width / f[2], c.height / f[3]) * 0.98; x.drawImage(S.img, f[0], f[1], f[2], f[3], (c.width - f[2] * k) / 2, c.height - f[3] * k, f[2] * k, f[3] * k); }
}
function martRoll(mode) {
  if (mode !== 'campaign' || G.tutor || subOf() < 0) return null; const always = [2, 4, 6].includes(subOf()) || kindOf() === 4; // v60: always in stages 3, 5, 7 and the boss stage (before the boss) · other stages: TUNE.mart.chance
  if (!always && (subOf() <= 0 || Math.random() >= TUNE.mart.chance)) return null;
  return { x: Math.round(G.L.ARENA * TUNE.mart.at), used: false, t: 0 };
}
function drawMart() {
  const M = G.mart; if (!M || !G.L) return; const T = G.L.TOP, x = M.x;
  if (x > G.cam.x + VW + 120 || x < G.cam.x - 160) return;
  { const S = SPR.martdoor; if (sprOK('martdoor') && S && S.img) { const on = !M.used && (G.time % 97) > 6, f = S.f[S.s[on ? 'on' : 'off'][0]], w = 170, k = w / f[2], h = f[3] * k; ctx.drawImage(S.img, f[0], f[1], f[2], f[3], x - f[4] * k, T + 6 - h, w, h);
      if (!M.used) { ctx.fillStyle = 'rgba(255,220,150,0.16)'; ctx.fillRect(x - 60, T + 4, 120, 24); }
      if (M.t > 0 && !M.used) { const q = M.t / TUNE.mart.enterT; ctx.strokeStyle = '#ffcc33'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, T - 32, 26, -Math.PI / 2, -Math.PI / 2 + q * Math.PI * 2); ctx.stroke(); }
      return; } }
  if (M.t > 0 && !M.used) { const q = M.t / TUNE.mart.enterT; ctx.strokeStyle = '#ffcc33'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, T - 32, 26, -Math.PI / 2, -Math.PI / 2 + q * Math.PI * 2); ctx.stroke(); } // v64: no drawn stand-in shop (it had a little zombie): only Gary's real shop picture is used
  if (false) {
  ctx.fillStyle = '#2a2430'; ctx.fillRect(x - 70, T - 96, 140, 96); ctx.fillStyle = '#3a3240'; ctx.fillRect(x - 70, T - 96, 140, 6);
  ctx.fillStyle = M.used ? '#1a1820' : '#ffe8b0'; ctx.fillRect(x - 60, T - 58, 34, 40); ctx.fillRect(x + 26, T - 58, 34, 40);
  if (!M.used) { ctx.fillStyle = 'rgba(255,220,150,0.18)'; ctx.fillRect(x - 70, T, 140, 26); }
  ctx.fillStyle = M.used ? '#3a4048' : '#fff0c0'; ctx.fillRect(x - 20, T - 64, 40, 64); if (M.used) { ctx.fillStyle = '#2a2e34'; for (let y = T - 60; y < T; y += 8) ctx.fillRect(x - 20, y, 40, 2); }
  const on = !M.used && (G.time % 97) > 6; ctx.font = 'bold 15px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = on ? '#ff5ab4' : '#552244'; if (on) { ctx.shadowColor = '#ff5ab4'; ctx.shadowBlur = 12; } ctx.fillText('MINI-MART', x, T - 76); ctx.shadowBlur = 0;
  ctx.font = 'bold 9px Bebas Neue, Impact, sans-serif'; ctx.fillStyle = on ? '#6ad8ff' : '#224455'; ctx.fillText(M.used ? 'CLOSED' : '24/7 · OPEN (SORT OF)', x, T - 66); ctx.textAlign = 'left';
  if (M.t > 0 && !M.used) { const k = M.t / TUNE.mart.enterT; ctx.strokeStyle = '#ffcc33'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, T - 32, 26, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke(); }
  }
}
/* v47: first meeting with a new zombie: banner with its name and tip (once per save) */
const NEWZ = ['hoarder', 'conductor', 'splitter', 'mourner', 'mannequin', 'diver', 'balloon', 'drone'];
function metTick() {
  if (G.time % 20 || !player || G.tutor) return; Save.zMet = Save.zMet || {};
  for (const z of enemies) { if (z.dead || z.emerge > 0 || !NEWZ.includes(z.type) || Save.zMet[z.type] || dist(z, player) > 520) continue;
    Save.zMet[z.type] = 1; saveGame(); const I = ZINFO.find(q => q[0] === z.type); banner('🧟 NEW ZOMBIE: THE ' + I[1].toUpperCase(), I[3]); addText('!', z.x, z.y - 80, '#ffcc33', 26, 60); break; }
}

/* v69.2: NEW IN THIS LEVEL · before a chapter, the zombies that first appear in it (once per chapter, on the hero screen) */
function newZOf(li) { const L = LEVELS[li]; if (!L || !L.mix) return []; const before = new Set(); for (let j = 0; j < li; j++) for (const k in (LEVELS[j] && LEVELS[j].mix) || {}) before.add(k);
  return Object.keys(L.mix).filter(k => !before.has(k) && ZINFO.some(q => q[0] === k)); }
function newZShow() {
  if (pendingMode !== 'campaign' || $('heroScreen').classList.contains('hidden')) return; const li = pendingLevel; Save.nzSeen = Save.nzSeen || {};
  if (Save.nzSeen[li] || (Save.subs || {})[li]) return; const list = newZOf(li); if (!list.length) return; Save.nzSeen[li] = 1; saveGame();
  let b = $('newZ'); if (!b) { b = document.createElement('div'); b.id = 'newZ'; document.body.appendChild(b); }
  b.className = 'overlay'; b.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(6,3,6,.9);padding:6px';
  const cards = list.map(t => { const I = ZINFO.find(q => q[0] === t); return `<div class="nzc" data-t="${t}"><div class="nzf"><canvas></canvas><img class="nzfr" src="sprites/ui/nl_frame.webp" alt=""><img class="nzb" src="sprites/ui/nl_badge.webp" alt=""></div><h4>${I[1]}</h4><div class="nzp"><i>💡 ${I[3]}</i></div></div>`; }).join('');
  b.innerHTML = `<div class="nzBox"><div class="nzH"><img src="sprites/ui/nl_skull.webp" alt=""><span>NEW IN THIS LEVEL</span><img src="sprites/ui/nl_skull.webp" alt=""></div><div class="nzRow">${cards}</div><div class="btns"><button class="btn" id="newZGo">GOT IT</button></div></div>`;
  b.querySelectorAll('.nzc').forEach(c => { const cv = c.querySelector('canvas'), t = c.dataset.t; const draw = () => { try { zombiePreview(cv, t, true); } catch (e) { } }; draw(); if (typeof sprLoad === 'function' && !(SPR[t] && SPR[t].img)) { try { sprLoad(t); } catch (e) { } setTimeout(draw, 600); setTimeout(draw, 1800); } });
  $('newZGo').onclick = () => { SFX.click(); b.classList.add('hidden'); };
  b.classList.remove('hidden'); try { SFX.roar(); } catch (e) { }
}
function martTick() {
  const M = G.mart, p = player; if (!M || M.used) return; const near = Math.abs(p.x - M.x) < 46 && p.y < G.L.TOP + 70;
  if (!M.hint && Math.abs(p.x - M.x) < 420) { M.hint = true; addText('🏪 A shop is open? Walk in the door!', p.x, p.y - 90, '#ff9ad4', 15, 120); }
  M.t = near ? M.t + 1 : Math.max(0, M.t - 2); if (M.t >= TUNE.mart.enterT) openMart();
}
function openMart() {
  const M = G.mart; M.used = true; M.t = 0; M.done = {}; { const a = GARY_DEALS.slice().sort(() => Math.random() - 0.5); M.deals = a.slice(0, 2); } M.gl = 0; missionEvent('mart'); Save.st.mart = (Save.st.mart || 0) + 1; saveGame();
  G.state = 'mart'; resetInput(); $('touch').classList.add('hidden'); hideHint(); SFX.pickup();
  let b = $('mart'); if (!b) { b = document.createElement('div'); b.id = 'mart'; b.className = 'overlay'; document.body.appendChild(b); } b.classList.remove('hidden'); // v61: the 2nd shop of a session stayed hidden (closeMart hides it) and the game froze
  sprOK('gary'); sprOK('martdoor');
  b.style.cssText = 'position:fixed;inset:0;z-index:45;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:10px;background:linear-gradient(rgba(10,4,10,.35),rgba(10,4,10,.55)),url(sprites/wall/mart.webp) center/cover no-repeat,#140c14';
  const btn = (id, ic, nm, sub) => `<button class="btn sec martSpot" id="${id}" style="display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 8px;min-width:92px;max-width:118px;background:rgba(20,10,20,.82)"><span style="font-size:1.7rem">${ic}</span><b style="font-size:.75rem">${nm}</b><small style="font-size:.6rem;color:#bbb;max-width:130px;white-space:normal">${sub}</small></button>`;
  b.innerHTML = `<div style="text-align:center"><h2 style="color:#ff5ab4;text-shadow:0 0 12px #ff5ab4,2px 2px 0 #000;font-size:clamp(1.1rem,6vh,1.9rem)">GARY'S 24/7 MINI-MART</h2><div style="font-size:.7rem;color:#eee;text-shadow:0 1px 3px #000,0 0 6px #000">Open (sort of) · the zombies outside wait. Politely.</div></div>
    <div style="display:flex;gap:8px;align-items:flex-end;justify-content:center;flex-wrap:nowrap">${btn('mCouch', '🛋️', 'COUCH', 'Have a nap. Full heal.')}
      <div style="display:flex;flex-direction:column;align-items:center;max-width:240px"><div id="mSay" style="background:#fff;color:#111;border-radius:10px;padding:5px 9px;font-size:.72rem;max-width:230px;min-height:2.2em;margin-bottom:4px">${GARY_LINES[0]}</div><div id="mGary" style="filter:drop-shadow(0 4px 0 #000)"></div>
      ${M.deals.map((D, i) => `<button class="btn gold mDeal" data-i="${i}" style="font-size:.66rem;padding:4px 8px;margin-top:3px">${D[0]} ${D[1]} · ${D[2]} 🩸</button>`).join('')}</div>
      ${btn('mFridge', '🧃', 'FRIDGE', 'Grab a snack. Random buff.')}${btn('mRadio', '📻', 'RADIO', 'Any news out there?')}</div>
    <div style="display:flex;gap:8px;align-items:center"><span id="mMsg" class="muted" style="font-size:.72rem;max-width:60vw;text-align:center"></span><button class="btn" id="mExit">🚪 BACK TO THE FIGHT</button></div>`;
  const gc = garyMake(110, 120); $('mGary').appendChild(gc);
  const msg = t => { $('mMsg').textContent = t; }, used = (id, t) => { const e = $(id); e.disabled = true; e.style.opacity = 0.45; if (t) msg(t); };
  $('mCouch').onclick = () => { SFX.heal(); player.hp = player.max; used('mCouch', '😴 You nap for a bit. Gary watches you sleep. Weird, but you feel great: full health!'); };
  $('mFridge').onclick = () => { SFX.pickup(); const S2 = pick(MART_SNACKS); S2[3](player); used('mFridge', S2[0] + ' ' + S2[1] + ': ' + S2[2] + '.'); };
  $('mRadio').onclick = () => { SFX.click(); msg(pick(RADIO_LINES)); };
  $('mGary').onclick = () => { M.gl = (M.gl + 1) % GARY_LINES.length; const bonk = Math.random() < 0.18; $('mSay').textContent = bonk ? '*BONK* ...ow. Head on the counter again.' : GARY_LINES[M.gl]; garyPlay(gc, bonk ? 'bonk' : 'idle'); A.tone && A.tone(160 + Math.random() * 80, 'sawtooth', 0.12, 0.03, 120); };
  document.querySelectorAll('#mart .mDeal').forEach(btn => btn.onclick = () => { const D = M.deals[+btn.dataset.i]; if (Save.blood < D[2]) { SFX.buzz(); $('mSay').textContent = 'Not enough blood. I don\'t take cards. Or limbs.'; return; } Save.blood -= D[2]; saveGame(); D[3](); SFX.heal(); garyPlay(gc, 'scan'); $('mSay').textContent = '*BEEP* Thank you for shopping at Mini-Mart! Come again. Please. I\'m lonely.'; btn.disabled = true; btn.style.opacity = 0.45; });
  $('mExit').onclick = closeMart;
}
function closeMart() {
  const b = $('mart'); if (b) b.classList.add('hidden'); SFX.click();
  const p = player; for (const z of enemies) if (!z.dead && !z.boss) { const d = dist(z, p); if (d < TUNE.mart.push) { const a = Math.atan2(z.y - p.y, z.x - p.x); z.vx += Math.cos(a) * 14; z.vy += Math.sin(a) * 10; z.stun = Math.max(z.stun || 0, 40); } }
  p.iframes = Math.max(p.iframes || 0, 120); p.y = Math.max(p.y, G.L.TOP + 80);
  G.state = 'play'; last = performance.now(); if (isTouch) $('touch').classList.remove('hidden'); addText('BACK TO WORK!', p.x, p.y - 80, '#ffcc33', 18, 60);
}
function sideTick() {
  const p = player, L = G.L; if (!p || G.state !== 'play') return; martTick(); metTick();
  for (const q of G.supplies) if (!q.got && Math.hypot(p.x - q.x, p.y - q.y) < 60) { q.got = true; G.bloodRun += 40; p.hp = Math.min(p.max, p.hp + 20); const n = G.supplies.filter(z => z.got).length; addText(`📦 SUPPLIES ${n}/3 · +40 🩸`, q.x, q.y - 50, '#33ff77', 16, 90); SFX.pickup(); ringFx(q.x, q.y, '#33ff77', 70); if (n === 3) banner('ALL SUPPLIES', '+150 🩸 when you finish'); }
  const S = G.survivor; if (S && !S.saved) { const d = Math.hypot(p.x - S.x, p.y - S.y - 40); if (d < 110) { S.prog += 1 / 180; if (S.prog >= 1) { S.saved = true; G.bloodRun += replayNow() ? 50 : 100; Save.st.rescued = (Save.st.rescued || 0) + 1; missionEvent('rescue'); addText('🙋 THANK YOU! +' + (replayNow() ? 50 : 100) + ' 🩸', S.x, S.y - 70, '#33ff77', 17, 100); SFX.heal(); ringFx(S.x, S.y, '#33ff77', 100); } } else S.prog = Math.max(0, S.prog - 1 / 600); }
  if (G.phase === 'street' || G.phase === 'street2' || G.phase === 'lockdown') { if (--G.evT <= 0) { G.evT = randi(2400, 4200); runEvent(); } }
  if (G.flickT > 0) G.flickT--;
  if (G.time % 600 === 0) { const calm = G.time - (p.lastHurt || 0) > 1200 && p.hp > p.max * 0.75, fast = G.kills - (G.domK || 0) > 10; G.domK = G.kills; G.domLv = calm && fast ? Math.min(3, G.domLv + 1) : Math.max(0, G.domLv - 1); }
}
function runEvent() {
  const p = player, ev = pick(G.blackout ? ['drop', 'horde', 'elites'] : ['drop', 'horde', 'flicker', 'elites']);
  if (ev === 'drop') { const x = p.x + rand(120, 260), y = clamp(p.y + rand(-80, 80), G.L.TOP + 60, G.L.BOT - 60); G.drops = G.drops || []; G.drops.push({ x, y, z: 420 }); banner('SUPPLY DROP', 'Grab it!'); sfx('plane', () => A.noise(1.5, 0.08, 'lowpass', 300)); }
  else if (ev === 'horde') { banner('HORDE!', 'They smelled you'); SFX.roar(); addShake(10); for (let i = 0; i < 10 + G.levelIdx * 2; i++) { const s2 = spawnSpot(); if (s2) spawnEnemy(pickW(G.L.mix), s2.x, s2.y, { emerge: s2.emerge }); } }
  else if (ev === 'flicker') { G.flickT = 600; banner('POWER CUT', 'Lights out for a bit'); sfx('cut', () => A.tone(120, 'sawtooth', 0.5, 0.06, 40)); }
  else { banner('ELITES INCOMING', 'Watch the glowing ones'); for (let i = 0; i < 2 + G.levelIdx; i++) { const s2 = spawnSpot(); if (s2) spawnEnemy(pickW(G.L.mix), s2.x, s2.y, { emerge: s2.emerge, elite: true }); } }
}
function labTick() {
  const AR = shFx('autorepair'), EL = shFx('electric'); if (!AR && !EL) return;
  for (const o of obstacles) { if (o.type !== 'barricade' || o.gap) continue;
    if (AR && !o.broken && o.hp < o.max) o.hp = Math.min(o.max, o.hp + 0.06 * (1 + labPer('autorepair')));
    if (EL && !o.broken && G.time % 30 === 0) for (const z of enemies) { if (z.dead || z.emerge > 0) continue; if (pointInBox(z.x, z.y, { x: o.x - z.r - 8, y: o.y - z.r - 8, w: o.w + z.r * 2 + 16, d: o.d + z.r * 2 + 16 })) { damageEnemy(z, 2.2 * (1 + labPer('electric')), { aoe: true, ang: Math.atan2(z.y - o.y, z.x - o.x), kb: 5 }); z.stun = Math.max(z.stun, 20); G.zaps = G.zaps || []; G.zaps.push({ x1: o.x + o.w / 2, y1: o.y, x2: z.x, y2: z.y - 30, t: 10 }); sfx('zap2', () => A.noise(0.08, 0.12, 'highpass', 4000), 120); } } }
}
function updateDrops() {
  for (let i = (G.drops || []).length - 1; i >= 0; i--) { const D = G.drops[i]; if (D.z > 0) { D.z -= 2.4; if (D.z <= 0) { D.z = 0; SFX.hit(); dust(D.x, D.y, 6); } } else if (player && Math.hypot(player.x - D.x, player.y - D.y) < 50) { G.drops.splice(i, 1); SFX.heal(); ringFx(D.x, D.y, '#ffcc33', 80); if (Math.random() < TUNE.magnet.chance) { G.magT = TUNE.magnet.frames; ringFx(player.x, player.y, '#66ccff', 300); addText('🧲 SUPER MAGNET!', player.x, player.y - 96, '#66ccff', 20, 90); } pickups.push({ type: 'heal', x: D.x, y: D.y, z: 20, vz: 5, vx: 0, vy: 0, t: 0 }); pickups.push({ type: 'charge', x: D.x, y: D.y, z: 20, vz: 6, vx: 1, vy: 0, t: 0 }); for (let k = 0; k < 5; k++) pickups.push({ type: 'blood', x: D.x, y: D.y, z: 20, vz: rand(4, 7), vx: rand(-2, 2), vy: rand(-2, 2), val: 8, t: 0 }); } }
}
function drawSide() {
  for (const q of G.supplies || []) if (!q.got) { const b = Math.sin(G.time * 0.1) * 2; box(q.x - 14, q.y - 10, 28, 20, 22, '#4a7a3a', '#2e5222'); ctx.fillStyle = '#fff'; ctx.fillRect(q.x - 2, q.y - 30 + b, 4, 12); ctx.fillRect(q.x - 6, q.y - 26 + b, 12, 4); if (G.time % 15 === 0) part({ x: q.x + rand(-12, 12), y: q.y, z: 30, vz: 0.8, g: 0, life: 30, size: 2.4, color: '#88ff88', kind: 'spark' }); }
  for (const D of G.drops || []) { const y = D.y - D.z; if (D.z > 0) { ctx.strokeStyle = '#ddd'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(D.x - 14, y - 10); ctx.lineTo(D.x - 26, y - 46); ctx.moveTo(D.x + 14, y - 10); ctx.lineTo(D.x + 26, y - 46); ctx.stroke(); ctx.fillStyle = '#e8e0d0'; ctx.beginPath(); ctx.arc(D.x, y - 46, 28, Math.PI, 0); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(D.x, D.y, 18 * (1 - D.z / 500), 6); } box(D.x - 14, y - 10, 28, 20, 22, '#c89830', '#8a6418'); ctx.fillStyle = '#c02020'; ctx.fillRect(D.x - 3, y - 30, 6, 16); }
}
function drawSurvivor() {
  const S = G.survivor; if (S && (!S.saved || S.prog > 0)) { if (S.saved) S.prog -= 0.01; ctx.save(); ctx.globalAlpha = S.saved ? Math.max(0, S.prog) : 1; box(S.x - 34, S.y - 6, 68, 30, 46, '#3a3438', '#262024'); const wave = !S.saved && G.time % 40 < 20; if (SPR.survivor && SPR.survivor.img && !Cfg.vecArt) { const Q = SPR.survivor.s, seq = S.saved ? Q.cheer : Q.wave; drawSpr('survivor', S.x, S.y - 46, 1, player && player.x > S.x ? 1 : -1, seq[Math.floor(G.time / 7) % seq.length], { noShadow: true }); } else if (!sprWait('survivor')) drawHuman({ x: S.x, y: S.y - 46, s: 0.9, facing: player && player.x > S.x ? 1 : -1, walk: 0, moving: 0, look: S.look, pose: wave ? 'raise' : 'idle' });
    if (!S.saved) { ctx.font = 'bold 12px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(S.prog > 0 ? 'HOLD ON...' : 'HELP! UP HERE!', S.x, S.y - 112); ctx.textAlign = 'left'; if (S.prog > 0) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(S.x - 25, S.y - 106, 50, 5); ctx.fillStyle = '#33ff77'; ctx.fillRect(S.x - 25, S.y - 106, 50 * S.prog, 5); } } ctx.restore(); }
}
function setupBonus() {
  const B = G.bonus, L = G.L, p = player; G.phase = 'bonus'; G.bonusT = B.time * 60; G.bonusBlood = 0; G.bonusKills0 = 0;
  for (const z of enemies) z.dead = true; enemies = [];
  if (B.speed) { // v56: open course from the start to the finish line
    obstacles = obstacles.filter(o => !o.rb && !o.gateR); G.phase = 'speed'; G.speedT = 0; G.crowdT = 240; G.speedFin = speedFinish(L); G.arena = false; G.minX = 10; G.maxX = L.W - 10; G.camL = 0; G.camR = L.W; G.spawnMaxX = L.W - 20; G.spawnT = 90;
    p.x = 200; p.y = (L.TOP + L.BOT) / 2; buddy = null; G.budStash = null; G.cat = null; p.alt = null; updateSwapBtn();
    G.cam.x = 0; G.cam.y = p.y - VIEW_H * 0.58; G.cL = 0; G.cR = L.W;
    setTimeout(() => { banner('🏃 ' + LEVELS[G.levelIdx].name.toUpperCase(), 'Run! No weapons · roll and ❄ only'); hintMsg(B.desc); }, 50); return;
  }
  if (B.id === 'laststand') {
    const S = L.plan.safe, g = obstacles.find(o => o.gateR); if (g) obstacles.splice(obstacles.indexOf(g), 1);
    G.arena = false; G.maxX = L.W - 10; G.camR = L.W; G.spawnMaxX = L.W - 20;
    p.x = (S.fx + S.fx2) / 2; p.y = L.TOP + S.fy - 70; startHold(); G.holdT = B.time * 60; G.phase = 'hold';
  } else {
    p.x = L.ARENA + 400; p.y = (L.TOP + L.BOT) / 2; G.minX = L.ARENA; G.maxX = L.ARENA_R; G.camL = L.ARENA - 40; G.camR = L.ARENA_R + 40; G.spawnMaxX = L.ARENA_R - 30;
    traps = traps.filter(t => t.x < L.ARENA - 200 || t.x > L.ARENA_R);
  }
  if (buddy) { buddy.x = p.x - 46; buddy.y = p.y + 30; }
  if (B.id === 'onehit') { p.max = 1; p.hp = 1; buddy = null; }
  if (B.id === 'bloodrush') G.bloodMul = 3;
  if (B.id === 'rescue') { const cx = (L.ARENA + L.ARENA_R) / 2, cy = (L.TOP + L.BOT) / 2 + 40; obstacles = obstacles.filter(o => !(o.x < cx + 160 && o.x + o.w > cx - 160 && o.y < cy + 120 && o.y + o.d > cy - 140)); G.cage = { type: 'cage', x: cx - 55, y: cy - 30, w: 110, d: 50, h: 132 }; obstacles.push(G.cage); G.rescueP = 0; p.x = cx - 120; p.y = cy + 30; }
  G.cam.x = clamp(p.x - VW / 2, G.camL, Math.max(G.camL, G.camR - VW)); G.cam.y = p.y - VIEW_H * 0.58; G.cL = G.camL; G.cR = G.camR;
  setTimeout(() => { banner(B.name, B.desc); hintMsg(B.desc); }, 50);
}
/* v37 game feel: low-health heartbeat · hero banter (speech bubbles over heroes) */
const BANTER = {
  'ben|maya': [[['maya', 'Ben, you\'re swinging at shadows.'], ['ben', 'Shadows bite too, kid.']], [['ben', 'Nice shot, Maya!'], ['maya', 'I was aiming at the other one.']]],
  'aris|maya': [[['maya', 'Doc, how many bandages left?'], ['aris', 'Enough for you. Not for heroics.']], [['maya', 'Is that zombie wearing my old jacket?'], ['aris', 'Fashion never dies, apparently.']]],
  'chloe|maya': [[['maya', 'You throw knives like you\'re mad at them.'], ['chloe', 'I\'m mad at everything.']], [['chloe', 'Race you to the next corner.'], ['maya', 'Not while they\'re chasing us!']]],
  'leo|maya': [[['maya', 'Leo, stay behind me.'], ['leo', 'Behind you is where the zombies are, sis!']], [['maya', 'Did you just name your nailgun?'], ['leo', 'Her name is Sharon. Show respect.']]],
  'aris|ben': [[['ben', 'Doc, my knee makes that noise again.'], ['aris', 'That\'s not your knee, Ben. Run.']], [['aris', 'Ben, you need to stretch first.'], ['ben', 'Stretching is for people with time.']]],
  'ben|chloe': [[['ben', 'Twelve seasons, zero wins. This is easier.'], ['chloe', 'Coach, that\'s so sad.']], [['chloe', 'Can you hit them a bit quieter?'], ['ben', 'There is no quiet setting.']]],
  'ben|leo': [[['ben', 'Kid, that guitar is louder than them.'], ['leo', 'That\'s the point, Coach!']], [['leo', 'Coach, play me in!'], ['ben', 'You\'re starting. Go!']]],
  'aris|chloe': [[['aris', 'Chloe, you\'re bleeding.'], ['chloe', 'It\'s ketchup. Mostly.']], [['chloe', 'Doc, do zombies feel pain?'], ['aris', 'Not as much as my back.']]],
  'aris|leo': [[['aris', 'That nailgun is not a medical tool.'], ['leo', 'It is if you\'re brave, Doc.']], [['leo', 'Doc, rate my solo.'], ['aris', 'Loud. Very... loud.']]],
  'chloe|leo': [[['chloe', 'Bet I get more kills than you.'], ['leo', 'Bet you lose, hoodie.']], [['leo', 'New song: "Knife Girl".'], ['chloe', 'Never play that again.']]]
};
const SOLO = { maya: ['Quiet. Too quiet.', 'One bolt, one zombie.', 'Keep moving, Maya.'], ben: ['Batter up!', 'Who\'s next?', 'Home run!'], aris: ['I\'m too old for this.', 'Science will prevail.', 'Deep breaths...'], chloe: ['Keep moving.', 'Sharp and ready.', 'Too slow, deadhead.'], leo: ['This one\'s a banger!', 'Encore!', 'Sharon, sing!'] };
function feelTick() {
  const p = player; if (!p || G.state !== 'play') return;
  if (p.hp > 0 && p.hp < p.max * 0.3 && !G.tutor) { const k = p.hp / (p.max * 0.3), gap = Math.round(38 + 42 * k); if (--G.hbT <= 0) { G.hbT = gap; sfx('hb', () => { A.tone(58, 'sine', 0.12, 0.32, 40); A.tone(52, 'sine', 0.12, 0.24, 36, 0.17); }); } } else G.hbT = 0;
  G.say = G.say.filter(b => G.time < b.end);
  if (G.tutor || G.story || G.boss || G.bonus || G.mode === 'training' || G.talkQ) return;
  if (--G.banT > 0) return;
  G.banT = 1800 + Math.floor(Math.random() * 1500);
  const near = enemies.filter(z => !z.dead && Math.hypot(z.x - p.x, z.y - p.y) < 260).length; if (near > 6) { G.banT = 300; return; }
  const bd = buddy && buddy.down <= 0 && Math.hypot(buddy.x - p.x, buddy.y - p.y) < 400 ? buddy : null;
  if (bd && bd.id !== G.hero) { const key = [G.hero, bd.id].sort().join('|'), L = BANTER[key]; if (L) { const ex = pick(L); ex.forEach(([who, s], i) => G.say.push({ who: who === G.hero ? 'p' : 'b', s, start: G.time + i * 140, end: G.time + i * 140 + 150 })); return; } }
  if (SOLO[G.hero] && Math.random() < 0.5) G.say.push({ who: 'p', s: pick(SOLO[G.hero]), start: G.time, end: G.time + 150 });
}
/* v50: arrows at the screen edge pointing to a survivor to rescue and to Gary's Mini-Mart when they are off screen */
function drawPointers() {
  if (G.mode !== 'campaign' || !player || G.boss) return; const c = G.cam, m = 34, tg = [];
  const S = G.survivor; if (S && !S.saved) tg.push([S.x, S.y, '🙋', '#55ff88']);
  const M = G.mart; if (M && !M.used) tg.push([M.x, G.L.TOP + 20, '🏪', '#ff5ab4']);
  for (const [x, y, ic, col] of tg) { if (x > c.x + 20 && x < c.x + VW - 20 && y > c.y + 20 && y < c.y + VIEW_H - 20) continue; if (Math.abs(x - player.x) > 2600) continue;
    const ax = clamp(x, c.x + m, c.x + VW - m), ay = clamp(y, c.y + m + 30, c.y + VIEW_H - m), a = Math.atan2(y - ay, x - ax), pl = 0.75 + Math.sin(G.time * 0.15) * 0.25;
    ctx.save(); ctx.translate(ax, ay); ctx.globalAlpha = pl; ctx.fillStyle = 'rgba(0,0,0,0.6)'; circle(0, 0, 17); ctx.rotate(a); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(12, -8); ctx.lineTo(12, 8); ctx.closePath(); ctx.fill(); ctx.rotate(-a);
    ctx.globalAlpha = 1; ctx.font = '16px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ic, 0, 1); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.restore(); }
}
function drawBanter() { if (Cfg.clean && !G.tutor) return;
  for (const b of G.say || []) { if (G.time < b.start || G.time >= b.end) continue; const e = b.who === 'p' ? player : buddy; if (!e) continue; const a = clamp((G.time - b.start) / 10, 0, 1) * clamp((b.end - G.time) / 15, 0, 1);
    ctx.save(); ctx.globalAlpha = a; ctx.font = 'bold 11px Barlow, sans-serif'; const w = ctx.measureText(b.s).width + 14, bx = clamp(e.x - w / 2, G.cam.x + 4, G.cam.x + VW / (G.zoomV || 1) - w - 4), by = e.y - 112 - (e.z || 0);
    ctx.fillStyle = 'rgba(255,250,240,0.95)'; ctx.beginPath(); ctx.roundRect(bx, by, w, 18, 8); ctx.moveTo(e.x - 5, by + 18); ctx.lineTo(e.x, by + 25); ctx.lineTo(e.x + 5, by + 18); ctx.fill();
    ctx.fillStyle = '#2a1a1a'; ctx.textAlign = 'left'; ctx.fillText(b.s, bx + 7, by + 13); ctx.restore(); }
}
function bonusTick() {
  const B = G.bonus; if (G.endT > 0) return;
  if (G.bwT > 0) { if (--G.bwT <= 0) (B.speed ? speedWin : bonusWin)(); return; }
  if (B.speed) { G.speedT++; if (inSafeYard(G.L, player.x, player.y)) { G.bwT = 70; G.slowmo = 70; G.focus = { x: player.x, y: player.y }; player.iframes = 200; vibrate([60, 30, 90]); addShake(6); SFX.heal(); } return; }
  if (--G.bonusT % 600 === 0 && G.bonusT > 0 && !B.endless) addText(Math.round(G.bonusT / 60) + ' SECONDS', player.x, player.y - 90, '#ffcc33', 20, 60);
  if (G.phase === 'hold') G.holdT = G.bonusT;
  if (B.id === 'rescue') { const c = G.cage, cx = c.x + c.w / 2, cy = c.y + c.d / 2, near = Math.hypot(player.x - cx, player.y - cy) < 280, blocked = enemies.some(z => !z.dead && Math.hypot(z.x - clamp(z.x, c.x, c.x + c.w), z.y - clamp(z.y, c.y, c.y + c.d)) < 28);
    if (near && !blocked) G.rescueP = Math.min(1, G.rescueP + 1 / (60 * 50)); if (blocked && G.time % 90 === 0) addText('ZOMBIES AT THE CAGE!', cx, c.y - 125, '#ff5555', 15, 50); if (!near && G.time % 120 === 0) addText('STAY CLOSE TO LEO', player.x, player.y - 80, '#30e0d0', 14, 50); }
  if (B.endless) { const el = B.time * 60 - G.bonusT, m = Math.floor(el / 3600 * 60); if (el > 0 && el % 3600 === 0) { G.endWave = (G.endWave || 1) + 1; banner('WAVE ' + G.endWave, pick(['They keep coming', 'Louder now', 'Is that a brute?', 'Hold the line'])); SFX.roar(); for (let k = 0; k < Math.min(4, G.endWave - 1); k++) { const s2 = spawnSpot(); if (s2) spawnEnemy(G.endWave % 3 === 0 ? 'brute' : pick(['riot', 'bloater', 'screecher', 'armored']), s2.x, s2.y, { emerge: s2.emerge }); } } return; }
  const won = B.id === 'rescue' ? G.rescueP >= 1 : B.id === 'onehit' ? G.kills >= B.goal : B.id === 'bloodrush' ? G.bonusBlood >= B.goal : G.bonusT <= 0;
  if (won) { G.bwT = 70; G.slowmo = 70; G.focus = { x: player.x, y: player.y }; player.iframes = 120; vibrate([60, 30, 90]); addShake(8); return; }
  if (G.bonusT <= 0) { G.timeUp = true; bankBlood(); showGameOver(); }
}
function speedWin() { // v56
  const li = G.levelIdx, L = LEVELS[li], t = Math.round(G.speedT / 6) / 10, R = Save.speed[li] || (Save.speed[li] = { best: 0, medal: 0 }), lim = speedLimits(L);
  const medal = t <= lim[2] ? 3 : t <= lim[1] ? 2 : 1, newBest = !R.best || t < R.best; let reward = 0;
  for (let m = R.medal + 1; m <= medal; m++) reward += SPEED.reward[m - 1];
  if (newBest) R.best = t; R.medal = Math.max(R.medal, medal); Save.blood += reward; saveGame();
  const MI = ['', '🥉', '🥈', '🥇'], next = medal < 3 ? `<div class="statline">Next medal ${MI[medal + 1]}: <b>${fmtT(lim[medal])}</b></div>` : '';
  showResults(newBest ? 'NEW BEST TIME!' : 'FINISHED!', '#ffcc33', '🏃 ' + G.bonus.name, `<div class="statline" style="font-size:1.3em">⏱ <b>${fmtT(t)}</b> ${MI[medal]}</div><div class="statline">🐈 <b>${G.lured || 0}</b> zombies led away by the cat</div><div class="statline">Best: <b>${fmtT(R.best)}</b> ${MI[R.medal]}</div>${next}${reward ? `<div class="statline">Medal reward: 🩸 <b>${reward}</b></div>` : ''}`, `🥈 ${fmtT(lim[1])} · 🥇 ${fmtT(lim[2])}`);
  $('againBtn').textContent = 'PLAY AGAIN';
}
function bonusWin() {
  const B = G.bonus, first = B.weekly ? Save.weeklyDone !== WEEK() : !Save.bonusDone[B.id], reward = first ? B.reward : Math.round(B.reward / (B.weekly ? 10 : 3)); if (B.weekly) Save.weeklyDone = WEEK();
  for (const z of enemies) if (!z.dead) killEnemy(z);
  G.bloodRun += pickups.filter(k => k.type === 'blood').reduce((s, k) => s + k.val, 0); pickups = []; bankBlood(); Save.blood += reward; Save.bonusDone[B.id] = true; saveGame();
  let leoNote = ''; if (B.id === 'rescue' && !Save.leo) { Save.leo = true; syncLeo(); saveGame(); leoNote = '🎸 <b style="color:#30e0d0">LEO JOINED THE SURVIVORS!</b> Pick him from the survivor list.<br>'; }
  showResults(B.id === 'rescue' ? 'LEO IS FREE!' : 'CHALLENGE COMPLETE', '#ffcc33', B.icon + ' ' + B.name, `<div class="statline">Zombies slain: <b>${G.kills}</b></div><div class="statline">Blood: 🩸 <b>${G.bloodRun}</b> · Reward 🩸 <b>${reward}</b></div>`, leoNote + (first ? '★ First clear! Replays pay a third of the reward.' : ''));
  $('againBtn').textContent = 'PLAY AGAIN';
}

const on = (id, fn) => { const el = $(id); if (el) el.addEventListener('click', e => { A.init(); SFX.click(); fn(e); }); }; // v69: tolerant (QA-only buttons don't exist in the player build)
v33Wire();
/* v34: 🏠 MENU next to BACK on nested screens */
['heroBack', 'subBack', 'ctrlBack', 'padBack'].forEach(id => { const b0 = $(id); if (!b0) return; const m = document.createElement('button'); m.className = b0.className + ' toMenu'; m.textContent = '🏠 MENU'; b0.after(m);
  m.addEventListener('click', () => { A.init(); SFX.click(); if (G.setFromPause) return; if (id === 'heroBack' && pendingCat) { pendingCat = false; Save.blood += TUNE.cat.levelCost; saveGame(); } if (id === 'padBack') Pad.cap = null; if (id === 'ctrlBack' || id === 'padBack') saveCfg(); labRet = null; if (G.state === 'base') { goMenu(); return; } refreshMenu(); showOnly('startScreen'); }); });
on('playBtn', () => { if (!Save.tut2 && !(Save.subs && Save.subs[0]) && !Save.cleared[0]) { pendingMode = 'campaign'; pendingLevel = 0; pendingSub = 0; G.hero = 'maya'; Save.lastHero = 'maya'; showOnly(null); startRun('maya', 'campaign', 0); return; } openLevels(); }); // v40: first time, PLAY goes straight into stage 1-1
for (const id of ['baseBtn', 'shopBtn', 'survBtn', 'msBtn', 'dexBtn', 'kmBtn', 'appBtn']) $(id).addEventListener('click', () => { if (Save.menuNew && Save.menuNew[id]) { delete Save.menuNew[id]; saveGame(); } });
on('dblBtn', () => { if (G.dblDone || $('dblBtn').classList.contains('hidden')) return; const amt = G.bloodRun; showRewardedAd(() => { G.dblDone = true; Save.blood += amt; saveGame(); showOnly('completeScreen'); $('dblBtn').classList.add('hidden'); banner('+' + amt + ' 🩸', 'Blood doubled'); SFX.pickup(); }); });
on('dexBtn', openDex);
on('comicSkip', e => { e.stopPropagation(); endComic(); });
$('comic').addEventListener('click', () => { if (!Comic) return; if (Comic.n >= Comic.panels.length && performance.now() - (Comic.last || Comic.t0) > 500) endComic(); else comicNext(); });
on('msBtn', () => openMissions());
on('msBack', () => showOnly('startScreen'));
on('kmBtn', () => openKillMap());
on('kmBack', () => showOnly('startScreen'));
on('ctrlBtn', openControls);
on('ctrlBack', () => $('settingsBtn').click()); on('padBtn', () => openPad()); on('padBack', () => { Pad.cap = null; openControls(); }); on('padReset', () => { Cfg.pad = padDefaults(); saveCfg(); openPad(); });
on('subBack', () => openLevels());
on('dailyClaim', () => claimDaily(1));
on('dailyDbl', () => showRewardedAd(() => claimDaily(2)));
on('appBtn', openApp);
on('appBack', () => showOnly('startScreen'));
on('installBtn', async () => { if (!installEvt) return; installEvt.prompt(); try { const r = await installEvt.userChoice; if (r.outcome === 'accepted') { $('appBody').innerHTML = '<h3 style="color:#33ff77">🧟 Installing...</h3><p>Look for the zombie on your home screen. Open it for your +200 🩸 bonus.</p>'; $('installBtn').classList.add('hidden'); } } catch (e) {} installEvt = null; });
appWelcome(); refreshMenu(); setTimeout(checkDaily, 900); setTimeout(() => { if ($('foodBox').classList.contains('hidden') && $('dailyScreen').classList.contains('hidden')) whatsNew(); }, 2200);
on('survBtn', () => openSurvivors());
on('survBack', () => { $('storyBox').classList.add('hidden'); showOnly('startScreen'); });
on('dexBack', () => showOnly('startScreen'));
on('baseBtn', openBase);
on('baseBack', goMenu);
on('downBtn', () => { if (G.tourOn) return; if (!G.baseDown && !basePaid()) { const b = $('foodBox'), c = TUNE.basementCost; b.innerHTML = `<div class="fbx"><h3>⬇ THE BASEMENT</h3><p>Ben found a ladder going down. The kitchen and the Lab will be down there.</p><p>Clear the rubble for <b>${c} 🩸</b>? You have ${Save.blood} 🩸.</p><div class="bb"></div></div>`; const bb = b.querySelector('.bb');
    bb.appendChild(fBtn('⛏️ CLEAR IT · ' + c + ' 🩸', 'gold', () => { if (Save.blood < c) { SFX.buzz(); banner('🩸 NOT ENOUGH BLOOD', c + ' 🩸 to open the basement'); return; } Save.blood -= c; Save.basePaid = true; saveGame(); refreshBaseTop(); b.classList.add('hidden'); $('downBtn').click(); }));
    bb.appendChild(fBtn('✕ NOT NOW', 'sec', () => { SFX.click(); b.classList.add('hidden'); })); b.classList.remove('hidden'); return; } // v50: pay once to open the basement
  G.baseDown = !G.baseDown; closeRoom(); $('downBtn').textContent = G.baseDown ? '⬆ UPSTAIRS' : '⬇ BASEMENT'; sfx('steps', () => { for (let i = 0; i < 4; i++) A.noise(0.05, 0.12, 'lowpass', 400, i * 0.12); }); });
on('defBtn', () => openRoom('defense'));
on('roomClose', closeRoom);
on('movieSkip', endMovie); on('clipShare', clipShareNow); on('clipSave', clipSaveNow); on('clipClose', clipCloseNow);
on('shopBtn', () => { shopReturn = 'startScreen'; openShop(); });
on('settingsBtn', () => { zoomBtns(); $('cfgSlow').checked = !!Cfg.slow; $('rtRow').classList.toggle('hidden', !Save.tut2 || !!G.setFromPause); $('cfgFast').checked = !!Cfg.lite && (Cfg.dprCap || 2) <= 1; $('cfgBig').checked = !!Cfg.bigText; $('cfgCb').checked = !!Cfg.cb; { const ct = $('cfgTest'); if (ct) ct.checked = !!Cfg.test; } $('cfgSfx').checked = Cfg.sfx; $('cfgMusic').checked = Cfg.music; $('cfgShake').checked = Cfg.shake; $('cfgFlash').checked = Cfg.flashes !== false; $('cfgGore').checked = Cfg.gore; $('cfgAuto').checked = Cfg.autoAim; $('cfgVib').checked = Cfg.vib; $('cfgAim').checked = Cfg.aimLine; $('cfgHQ').checked = Cfg.hq; $('autoRow').classList.toggle('hidden', !Save.aimCharges); $('resetBtn').textContent = T().resetB; delete $('resetBtn').dataset.armed; $('resetRow').classList.toggle('hidden', !!G.setFromPause); showOnly('settingsScreen'); });
on('adPrivBtn', () => { try { window.BTDNative.showPrivacyOptions(); } catch (e) { } });
on('settingsBtn', () => { try { $('adPrivRow').classList.toggle('hidden', !(NATIVE_ADS && window.BTDNative.privacyOptionsRequired())); } catch (e) { } });
on('privBtn', () => { $('privBox').classList.remove('hidden'); });
on('privBack', () => { $('privBox').classList.add('hidden'); });
on('creditsBtn', () => { SFX.click(); rollCredits(false, () => { }); });
on('cfgBig', () => { Cfg.bigText = $('cfgBig').checked; saveCfg(); document.documentElement.classList.toggle('bigtext', !!Cfg.bigText); });
/* v42: PHOTO MODE - hide the HUD, save the picture (share on phones, download on PC) */
on('pausePhoto', () => { if (G.state !== 'paused') return; SFX.click(); document.documentElement.classList.add('photo'); $('photoBar').classList.remove('hidden'); });
on('photoBack', () => { document.documentElement.classList.remove('photo'); $('photoBar').classList.add('hidden'); showOnly('pauseScreen'); });
on('photoSnap', () => { const cv = $('game'), c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const x = c.getContext('2d'); x.drawImage(cv, 0, 0);
  const fs = Math.round(c.height * 0.045); x.font = `${fs}px 'Bebas Neue', Impact, sans-serif`; x.textAlign = 'right'; x.fillStyle = 'rgba(0,0,0,.55)'; x.fillText('BELOW THE DEAD', c.width - fs * 0.55, c.height - fs * 0.45); x.fillStyle = '#ff3355'; x.fillText('BELOW THE DEAD', c.width - fs * 0.6, c.height - fs * 0.5);
  SFX.click(); c.toBlob(b => { if (!b) return; const name = 'below-the-dead-' + Date.now() + '.png', f = new File([b], name, { type: 'image/png' });
    if (nativeFile(b, name, false, r => { if (r.indexOf('saved') === 0) banner('📸 PICTURE SAVED', 'Check your gallery'); })) return;
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: 'Below the Dead' }).catch(() => {}); return; } } catch (e) { }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); banner('📸 PICTURE SAVED', 'Check your downloads'); }, 'image/png'); });
/* v42: STORE SHOTS (test mode only): a crowd around the hero + god mode, then use photo mode */

function zoomBtns() { const z = ZOOMS.indexOf(gZoom()); $('zoomBtns').innerHTML = ['NORMAL', 'CLOSE', 'CLOSER'].map((n, i) => `<button class="btn ${i === z ? 'gold' : 'sec'}" data-z="${i}" style="font-size:.7rem;padding:4px 9px;margin-left:3px">${n}</button>`).join(''); $('zoomBtns').querySelectorAll('button').forEach(b => b.onclick = () => { SFX.click(); Cfg.zoomI = +b.dataset.z; saveCfg(); zoomBtns(); }); }
on('cfgFast', () => { const on = $('cfgFast').checked; Cfg.autoSteps = []; Cfg.lite = on; G.lite = on; Cfg.dprCap = on ? 1 : 2; saveCfg(); resize(); });
on('tutTile', () => { SFX.click(); window.replayTut = true; pendingMode = 'campaign'; pendingLevel = 0; pendingSub = 0; G.hero = 'maya'; showOnly(null); startRun('maya', 'campaign', 0); });
on('rtBtn', () => { if (G.setFromPause) return; SFX.click(); window.replayTut = true; pendingMode = 'campaign'; pendingLevel = 0; pendingSub = 0; G.hero = 'maya'; showOnly(null); startRun('maya', 'campaign', 0); });
function replayTutBase() { closeRoom(); $('baseScreen').classList.add('hidden'); window.replayTut = true; pendingMode = 'campaign'; pendingLevel = 0; pendingSub = 0; G.hero = 'maya'; showOnly(null); startRun('maya', 'campaign', 0); } // v52: from the Training Range
on('heroQ', () => { SFX.click(); heroCoach(); }); // v52: ? replays the hero-screen lessons
on('baseQ', e => { if (e) e.stopPropagation(); SFX.click(); if (roomOpen) closeRoom(); baseIntro(true); }); // v52: ? replays the Hideout lessons
on('cfgCb', () => { Cfg.cb = $('cfgCb').checked; saveCfg(); document.documentElement.classList.toggle('cb', !!Cfg.cb); });
on('settingsBack', () => { Cfg.sfx = $('cfgSfx').checked; Cfg.music = $('cfgMusic').checked; Cfg.shake = $('cfgShake').checked; Cfg.flashes = $('cfgFlash').checked; Cfg.gore = $('cfgGore').checked; Cfg.autoAim = $('cfgAuto').checked; Cfg.vib = $('cfgVib').checked; Cfg.aimLine = $('cfgAim').checked; if ($('cfgTest')) Cfg.test = $('cfgTest').checked; syncLeo(); if ($('cfgHQ').checked !== Cfg.hq) Cfg.autoSteps = []; if ($('cfgHQ').checked && !Cfg.hq) Cfg.dprCap = 2; Cfg.hq = $('cfgHQ').checked; saveCfg(); resize(); refreshMenu(); showOnly('startScreen'); });
on('resetBtn', () => { const b = $('resetBtn'); if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = TX('again'); return; } delete b.dataset.armed; /* v69.6: really reset ALL progress (was only blood, upgrades, chapters, auto-aim). Settings stay; a backup is kept so "restore previous save" can undo it. */
  saveGame(); store.set(SAVE_KEY + '_bak', { t: Date.now(), s: store.get(SAVE_KEY, Save) }); try { localStorage.removeItem(SKEY(SAVE_KEY)); localStorage.removeItem(SKEY('btd_clips')); } catch (e) { } window.__noSave = true; b.textContent = 'DONE'; setTimeout(() => location.reload(), 600); });
on('levelBack', () => showOnly('startScreen')); on('pauseSet', () => { G.setFromPause = true; document.body.classList.add('fromPause'); $('settingsBtn').click(); }); $('settingsBack').addEventListener('click', () => { if (G.setFromPause) { G.setFromPause = false; document.body.classList.remove('fromPause'); Music.stop(); showOnly('pauseScreen'); } }); $('resetBtn').closest('.setRow').id = 'resetRow';
on('heroBack', () => { if (pendingCat) { pendingCat = false; Save.blood += TUNE.cat.levelCost; saveGame(); } }); on('heroBack', () => pendingMode === 'campaign' ? openSubs(pendingLevel) : pendingMode === 'bonus' ? openLevels() : openBase());
let pendingMode = 'campaign', pendingLevel = 0, pendingBonus = null, pendingSub = LAST;
const trackFor = () => (G.mode === 'raid' || G.mode === 'training') ? 'streets' : (G.L.theme || 'streets');
/* v33: before a chapter (from chapter 2), a small reminder that the Lab makes safe houses stronger */
const labNag = {}; let labRet = null;
function labRemind() {
  if (pendingMode !== 'campaign' || pendingLevel < 1 || !labOpen() || labNag[pendingLevel] || !LAB_RES.some(r => labLv(r[0]) < r[4])) return false;
  labNag[pendingLevel] = 1; let b = $('labNag');
  if (!b) { b = document.createElement('div'); b.id = 'labNag'; b.className = 'overlay'; b.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.65)';
    b.innerHTML = '<div class="panel" style="max-width:380px;text-align:center;padding:14px 16px"><p style="margin-bottom:10px">You can make the safe house stronger in the Lab.</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn gold" id="labNagGo">🧪 GO TO THE LAB</button><button class="btn" id="labNagPlay">▶ START</button></div></div>';
    document.body.appendChild(b);
    $('labNagGo').onclick = () => { SFX.click(); b.classList.add('hidden'); labRet = { hero: G.hero, level: pendingLevel, sub: pendingSub }; openBase(); $('downBtn').click(); setTimeout(() => { if (G.state === 'base') { openRoom('dig2'); banner('🧪 LAB', 'Close the Lab to start the stage'); } }, 650); };
    $('labNagPlay').onclick = () => { SFX.click(); b.classList.add('hidden'); showOnly(null); startRun(G.hero, pendingMode, pendingLevel); }; }
  b.classList.remove('hidden'); return true;
}
on('heroGo', () => { if (labRemind()) return; showOnly(null); startRun(G.hero, pendingMode, pendingLevel); });
on('shopBack', () => { if (shopReturn === 'completeScreen') showOnly('completeScreen'); else { refreshMenu(); showOnly('startScreen'); } });
on('buyConfirm', () => { const cb = buyCb; buyCb = null;  if (cb) cb(); });
on('buyCancel', () => openShop());
on('resumeBtn', resumeGame);
on('pauseAuto', toggleAuto);
on('pauseSlow', () => { Cfg.slow = !Cfg.slow; saveCfg(); slowTxt(); });

on('pauseClean', () => { Cfg.clean = !Cfg.clean; saveCfg(); slowTxt(); if (Cfg.clean) { texts.length = 0; $('hint').classList.add('hidden'); $('combo').classList.remove('show'); } });
on('cfgSlow', () => { Cfg.slow = $('cfgSlow').checked; saveCfg(); slowTxt(); });
on('pauseAim', () => { Cfg.aimLine = !Cfg.aimLine; saveCfg(); $('pauseAim').textContent = 'AIM LINE: ' + (Cfg.aimLine ? 'ON' : 'OFF'); });
on('restartBtn', () => { bankBlood(); startRun(G.hero, G.mode, G.levelIdx); });
on('quitBtn', () => { bankBlood(); goMenu(); });
on('reviveBtn', revive);
on('retryBtn', () => startRun(G.hero, G.mode, G.levelIdx));
on('overMenuBtn', goMenu);
on('againBtn', () => { if (G.mode === 'campaign') { pendingMode = 'campaign'; if (subOf() < LAST) { pendingLevel = G.levelIdx; pendingSub = subOf() + 1; } else { pendingLevel = G.levelIdx >= LEVELS.length - 1 ? 0 : G.levelIdx + 1; if (!chapterOpen(pendingLevel)) { openLevels(); return; } pendingSub = Math.min(LAST, Save.subs[pendingLevel] || 0); } openHeroes(); } else { if (G.mode === 'bonus') pendingBonus = G.bonus.id; startRun(G.hero, G.mode, G.levelIdx); } });
on('cBaseBtn', () => openBase());
on('cMenuBtn', goMenu);
$('pauseBtn').addEventListener('click', () => { SFX.click(); pauseGame(); });
$('autoBtn').addEventListener('click', toggleAuto);
