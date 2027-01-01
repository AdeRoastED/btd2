'use strict';
/* ---------- 9. UI ---------- */
const SCREENS = ['msScreen', 'kmScreen', 'ctrlScreen', 'padScreen', 'keyScreen', 'subScreen', 'cardScreen', 'dailyScreen', 'appScreen', 'survScreen', 'dexScreen', 'baseScreen', 'startScreen', 'levelScreen', 'heroScreen', 'shopScreen', 'buyScreen', 'settingsScreen', 'pauseScreen', 'overScreen', 'adScreen', 'completeScreen'];
function showOnly(id) { for (const s of SCREENS) { const e = $(s); if (e) e.classList.toggle('hidden', s !== id); } } // v69: QA-only screens are absent in the player build
function banner(title, sub) { if (cleanOn()) return; if (G.state === 'play') { const h = $('hintCard'); if (h && h.classList.contains('on')) { setTimeout(() => { if (G.state === 'play') banner(title, sub); }, 1000); return; } stripTop(); texts.forEach(q => { if (q.head) q.life = 0; }); } window._banT = performance.now(); const b = $('banner'); b.style.zIndex = document.querySelector('.overlay:not(.hidden)') ? 60 : ''; b.classList.toggle('mini', G.state === 'play' && !document.querySelector('.overlay:not(.hidden)')); /* v70.13: smaller and higher during fights */ /* v61: above menus (trophy claim text was hidden behind them) */ b.querySelector('h2').textContent = title; b.querySelector('p').textContent = sub || ''; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
let comboShown = 0;
function updateHUD() {
  const p = player;
  $('budBar').classList.toggle('hidden', !buddy); if (buddy) { $('budFill').style.width = (buddy.down > 0 ? (1 - buddy.down / 480) * 100 : buddy.hp / buddy.max * 100) + '%'; $('budFill').style.background = buddy.down > 0 ? '#aa3333' : ''; $('budTxt').textContent = buddy.down > 0 ? buddy.H.name.toUpperCase() + ' DOWN · HELP THEM UP' : buddy.H.name.toUpperCase() + (buddy.revUsed ? '' : ' · ❤ 1 REVIVE'); }
  $('hpFill').style.width = (p.hp / p.max * 100) + '%'; $('hpTxt').textContent = Math.ceil(p.hp) + ' / ' + p.max;
  { const bb = $('bBud'); const show = (G.diffIdx > 0 || G.tutCall) && !!G.budStash; bb.classList.toggle('hidden', !show); if (show) { const act = !!buddy, rdy = !buddy && !G.budCd; bb.classList.toggle('ready', rdy); bb.classList.toggle('used', G.budCd === Infinity && !buddy); bb.querySelector('.fill').style.height = (act ? G.budT / 1200 : G.budCd === Infinity ? 0 : G.budCd ? 1 - G.budCd / 1800 : 1) * 100 + '%'; $('bBudTxt').textContent = act ? Math.ceil(G.budT / 60) + 's' : G.budCd === Infinity ? '' : G.budCd ? Math.ceil(G.budCd / 60) + 's' : 'CALL'; } }
  $('xpBar').classList.toggle('hidden', !perksOn()); if (perksOn()) { $('xpFill').style.width = Math.min(100, G.xp / xpNeed() * 100) + '%'; $('xpTxt').textContent = 'LEVEL ' + (G.plv + 1) + (G.plv ? ' · ' + Object.values(G.pk || {}).reduce((a, b) => a + b, 0) + ' upgrades' : ''); }
  const spR = p.spc / p.spcMax; $('spFill').style.width = spR * 100 + '%'; $('spTxt').textContent = p.H.spcName + (G.diffIdx === 2 && p.spcLock > 0 ? ' USED' : G.diffIdx === 1 && p.spcLock > 0 ? ' · ' + Math.ceil(p.spcLock / 60) + 's' : spR >= 1 ? ' READY' : '');
  const ultR = p.ultC / p.ultMax, ultS = Math.ceil((p.ultMax - p.ultC) / 60); $('ultFill').style.width = ultR * 100 + '%';
  $('ultTxt').textContent = ultR >= 1 ? p.H.ultName + ' READY' : `${p.H.ultName} ${ultS}s`;
  $('bSpc').classList.toggle('ready', spR >= 1); $('bSpc').querySelector('.fill').style.height = spR * 100 + '%';
  if (G.speedrun) { const B = $('bSpc'), cd = G.catCd > 0, tn = B.lastChild, tx = cd ? String(Math.ceil(G.catCd / 60)) : '🐈'; B.classList.toggle('ready', !cd); B.querySelector('.fill').style.height = cd ? (100 - G.catCd / SPEED.cat.cd * 100) + '%' : '100%'; B.style.opacity = cd ? 0.55 : 1; if (tn && tn.nodeType === 3 && tn.textContent !== tx) tn.textContent = tx; }
  else if ($('bSpc').lastChild && $('bSpc').lastChild.nodeType === 3 && $('bSpc').lastChild.textContent !== '⚡' && /^(\d+|🐈)$/.test($('bSpc').lastChild.textContent)) { $('bSpc').lastChild.textContent = '⚡'; $('bSpc').style.opacity = 1; }
  const bu = $('bUlt'); bu.classList.toggle('ready', ultR >= 1); bu.classList.toggle('used', false); bu.querySelector('.fill').style.height = ultR * 100 + '%'; $('bUltTxt').textContent = ultR >= 1 ? 'GO' : ultS + 's';
  $('bRoll').style.opacity = p.rollCd > 0 ? 0.5 : 1; { const rt = G.speedrun && p.rollCd > 0 ? String(Math.ceil(p.rollCd / 60)) : '🌀'; if ($('bRoll').textContent !== rt) $('bRoll').textContent = rt; } // v59: speedrun roll countdown $('darkHud').classList.toggle('hidden', !G.darkRun); $('darkTxt').textContent = G.darkRun; if (G.time % 30 === 0) updateFrostBtn();
  $('bloodTxt').textContent = Math.floor(G.bloodRun); $('killTxt').textContent = G.kills;
  $('lvlName').textContent = G.L.name.toUpperCase();
  const P = G.L.plan, ph = G.phase; let obj = '', prog = p.x / G.L.W;
  if (G.mode === 'raid') { obj = ph === 'wave' ? `🛡 WAVE ${G.wave}/${raidWaves()} · ${G.waveTotal - G.waveSpawned + enemies.filter(z => !z.dead).length} LEFT` : G.wave === 0 ? `🛡 GET READY · ${Math.ceil(G.breakT / 60)}` : `🔨 REPAIR · NEXT WAVE ${Math.ceil(G.breakT / 60)}`; prog = ph === 'wave' ? G.waveSpawned / Math.max(1, G.waveTotal) : 1 - G.breakT / 480; }
  else if (G.mode === 'training') { obj = `🎯 SCORE ${G.score} · ${Math.ceil(G.trainT / 60)}s`; prog = 1 - G.trainT / 2700; }
  else if (ph === 'street') obj = P.roadblock ? '▶ PUSH THROUGH ' + ({ mall: 'THE MALL', harbor: 'THE DOCKS', carnival: 'THE PARK', hive: 'THE HIVE', highway: 'THE TRAFFIC', snow: 'THE SNOW', army: 'THE GATE', zero: 'THE LAB' }[G.L.ch] || { streets: 'DOWNTOWN', metro: 'THE TUNNELS', lab: 'THE LAB', crypt: 'THE CRYPT' }[G.L.theme] || 'DOWNTOWN') : '▶ REACH THE PLAZA';
  else if (ph === 'lockdown') { obj = `🚧 GATE ${G.gate + 1}/${G.gates.length} · KILL ${Math.min(G.lockKills, G.lockNeed)}/${G.lockNeed}`; prog = G.lockKills / G.lockNeed; }
  else if (ph === 'street2') obj = '▶ REACH THE PLAZA';
  else if (ph === 'toSafe') obj = G.endT > 0 ? '' : '🏠 REACH THE SAFE HOUSE';
  else if (G.mode === 'bonus' && G.bonus.speed) { const R = Save.speed[G.levelIdx]; obj = `🏃 ${fmtT(Math.round(G.speedT / 6) / 10)}${R && R.best ? ' · BEST ' + fmtT(R.best) : ''}`; prog = clamp((player.x - 200) / (G.speedFin - 200), 0, 1); }
  else if (G.mode === 'bonus') { const B = G.bonus, s2 = Math.max(0, Math.ceil(G.bonusT / 60)); obj = B.endless ? (() => { const el = Math.floor((B.time * 60 - G.bonusT) / 60), bs = (Save.endlessBest || {}).t || 0; return `♾️ ${Math.floor(el / 60)}:${String(el % 60).padStart(2, '0')} · WAVE ${G.endWave || 1} · BEST ${Math.floor(bs / 60)}:${String(bs % 60).padStart(2, '0')}`; })() : B.id === 'rescue' ? `🔓 FREEING LEO ${Math.floor(G.rescueP * 100)}% · ${s2}s` : B.id === 'onehit' ? `💀 KILLS ${G.kills}/${B.goal} · ${s2}s` : B.id === 'bloodrush' ? `🩸 BLOOD ${G.bonusBlood}/${B.goal} · ${s2}s` : B.id === 'bossrush' && G.rush ? `👑 ${s2t('BOSS {#} / {#}', Math.min(G.rush.i + 1, G.rush.list.length), G.rush.list.length)} · ⏱ ${fmtT(Math.round(G.rush.t / 6) / 10)}` : B.id === 'convoy' && G.convoy ? `🚚 ESCORT THE CAR ${Math.floor(clamp((G.convoy.x - 320) / (G.convoy.fin - 320), 0, 1) * 100)}% · ${s2}s` : `${B.icon} SURVIVE · ${s2}s`; prog = B.endless ? ((B.time * 60 - G.bonusT) % 3600) / 3600 : B.id === 'rescue' ? G.rescueP : B.id === 'onehit' ? G.kills / B.goal : B.id === 'bloodrush' ? G.bonusBlood / B.goal : B.id === 'bossrush' && G.rush ? G.rush.i / G.rush.list.length : B.id === 'convoy' && G.convoy ? clamp((G.convoy.x - 320) / (G.convoy.fin - 320), 0, 1) : 1 - G.bonusT / (B.time * 60); }
  else if (ph === 'hold') { obj = `🏠 HOLD OUT · ${Math.ceil(G.holdT / 60)}s`; prog = 1 - G.holdT / ((G.holdMax || P.safe.hold) * 60); }
  else if (ph === 'enter') obj = '🚪 GET INSIDE!';
  if (G.mode === 'campaign' && kindOf() === 3 && obj) obj += ` · 📦 ${G.supplies.filter(q => q.got).length}/3`;
  if (G.mode === 'campaign' && G.sub !== undefined) $('lvlName').textContent = G.L.name.toUpperCase() + ' · ' + (G.levelIdx + 1) + '-' + (G.sub + 1) + ' ' + STAGES[G.sub].name.toUpperCase();
  $('objTxt').textContent = obj; $('progFill').style.width = clamp(prog * 100, 0, 100) + '%';
  $('progBar').classList.toggle('hidden', ph === 'boss');
  if (G.mode === 'bonus') $('lvlName').textContent = '★ ' + G.bonus.name;
  else if (G.mode !== 'campaign') $('lvlName').textContent = G.mode === 'raid' ? 'THE HIDEOUT · RAID ' + (Save.raids + 1) : 'TRAINING RANGE';
  const c = $('combo');
  if (G.combo >= 5 && !(Cfg.clean && !G.tutor)) { c.textContent = G.combo >= 10 ? `${G.combo}x · BLOOD FRENZY ×2` : `${G.combo}x COMBO`; c.classList.add('show'); if (G.combo !== comboShown) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); comboShown = G.combo; } }
  else c.classList.remove('show');
}
function withCtx(c, fn) { const o = ctx; ctx = c; try { fn(); } finally { ctx = o; } }
function fakeHero(id, extra) { return Object.assign({ id, H: HEROES[id], x: 0, y: 0, vx: 0, vy: 0, face: 1, aim: 0, walk: 0, lastFire: -999, atkAnim: 0, iframes: 0, shieldT: 0, trail: [], tick: 0 }, extra); }
function wpnShape(w, col) {
  const F = c => col || c;
  if (w === 'shotgun') { ctx.fillStyle = F('#6a4424'); ctx.fillRect(-9, -3, 13, 6); ctx.fillStyle = F('#26262a'); ctx.fillRect(2, -2.5, 28, 3.2); ctx.fillRect(4, 1, 16, 2.6); ctx.fillStyle = F('#55555c'); ctx.fillRect(10, -3, 4, 1.2); }
  else if (w === 'smg') { ctx.fillStyle = F('#1e1e22'); ctx.fillRect(-5, -3.5, 22, 7); ctx.fillRect(4, 2, 4.5, 9); ctx.fillRect(16, -1.8, 8, 3.6); ctx.fillStyle = F('#44444c'); ctx.fillRect(-1, -3.5, 12, 1.5); }
  else if (w === 'flamer') { ctx.fillStyle = F('#aa2a20'); ctx.beginPath(); ctx.roundRect(-12, -6, 13, 12, 4); ctx.fill(); ctx.fillStyle = F('#333'); ctx.fillRect(0, -2.2, 26, 4.4); ctx.fillStyle = F('#ff8833'); ctx.beginPath(); ctx.arc(27, 0, 2, 0, 7); ctx.fill(); }
  else { ctx.fillStyle = F('#333'); ctx.fillRect(-5, -2.2, 8, 4.4); ctx.fillStyle = F('#d8dade'); ctx.beginPath(); ctx.moveTo(3, -3); ctx.lineTo(32, -5); ctx.lineTo(34, 0); ctx.lineTo(3, 3); ctx.fill(); }
}
function drawSprWeapon(p, x, y, s, fx, aiming) {
  const w = p.wpn; if (!w || w === 'sig') return; const a = aiming ? p.aim : (fx > 0 ? 0.35 : Math.PI - 0.35), sw = w === 'machete' && p.atkAnim > 0 ? lerp(1.1, -1.3, p.atkAnim / 12) * (Math.cos(a) >= 0 ? 1 : -1) : 0;
  ctx.save(); ctx.translate(x + fx * 13 * s, y - 37 * s); ctx.rotate(a + sw); if (Math.cos(a) < 0) ctx.scale(1, -1); ctx.scale(s * 0.78, s * 0.78);
  ctx.save(); ctx.scale(1.1, 1.3); wpnShape(w, '#0b0609'); ctx.restore(); wpnShape(w);
  ctx.globalAlpha = 0.28; ctx.fillStyle = '#fff'; ctx.fillRect(-4, -2.4, 26, 1); ctx.globalAlpha = 1;
  ctx.restore();
}
function drawSprFace(c, id, size) {
  const S = SPR[id]; if (!S || !S.img || !S.face) return false; const f = S.f[S.s.idle[0]], [dx, dy, H0] = S.face, k = size / (0.6 * H0) * (id === 'ben' ? 1.22 : 1), sk = heroSkinId(id);
  const fx = f[0] + f[4] + dx, fy = f[1] + f[5] + dy, img = sk ? sprTint(id, sk) : S.img;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(img, f[0], f[1], f[2], f[3], size / 2 + (f[0] - fx) * k, size * 0.44 + (f[1] - fy) * k, f[2] * k, f[3] * k); c.restore(); return true;
}
function drawPortrait() {
  const pc = $('portrait').getContext('2d');
  withCtx(pc, () => { pc.setTransform(1, 0, 0, 1, 0, 0); pc.fillStyle = '#1a0408'; pc.fillRect(0, 0, 88, 88); if (!(sprOK(G.hero) && drawSprFace(pc, G.hero, 88))) { pc.setTransform(3, 0, 0, 3, 40, 196); drawHero(fakeHero(G.hero), true); } });
  $('heroName').textContent = HEROES[G.hero].name.toUpperCase();
}
const DEATH_QUIPS = ['The zombies send their regards. And their appetite.', 'You were delicious. 5 stars. — the horde', 'Pro tip: the pointy end goes towards the zombies.', 'Ben says he would have survived. Ben is lying.', 'Mittens the cat is disappointed in you.', 'Respawning is free. Dignity is not.', 'Even the shamblers are laughing. Slowly.', 'Somewhere, a zombie is telling its friends about you.', 'Leo wrote a sad song about this.', 'Dr. Aris says: that\'s not a wound, that\'s a buffet.', 'Chloe made it look easy. Just saying.', 'The cat would have survived. Cats always survive.', 'You were the snack all along.', 'Pro tip: zombies are bad at dodging. You were worse.'];
const PAUSE_TIPS = ['Tip: zombies can\'t climb. They also can\'t read this. You\'re welcome.', 'Tip: barrels go boom. Zombies near barrels go boom-er.', 'Tip: the toilet buff is real. Science.', 'Tip: hit armoured zombies from behind. They hate that.', 'Tip: Riot zombies block bullets from the front. Melee breaks their guard.', 'Tip: Ghouls go see-through. Wait for them to come back, then unload.', 'Tip: the Hideout cat accepts head scratches and fish.', 'Tip: if you\'re reading this, a zombie is waiting. Patiently.'];
const KILL_QUIPS = ['BONK!', 'NOT TODAY!', 'STAY DOWN!', 'NEXT!', 'TOO SLOW!', 'BYE BYE!', 'GROSS!', 'SPLAT!'];
const pick = a => a[Math.floor(Math.random() * a.length)];
