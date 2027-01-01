'use strict';
/* ---------- 6. SIMULATION ---------- */
function addShake(v) { if (Cfg.shake) G.shake = Math.max(G.shake, v); if (v >= 14 && G.state === 'play') vibrate(Math.min(90, v * 3)); } // big hits (boss slams, blasts) also buzz the phone
const cleanOn = () => !!Cfg.clean && G.state === 'play' && !G.tutor; // v61: CLEAN SCREEN hides floating texts, quips, hints, combo and banners while you play
/* v70.7: a big crowd in Fast mode drops some of the extra effects (never a zombie, never a hit) */
const crowded = () => !Cfg.hq && enemies.length > 24;
function addText(txt, x, y, color = '#fff', size = 16, life = 45) { if (cleanOn()) return; if (crowded() && /^\d+$/.test(txt)) return; const t = { txt, x, y, color, size, life, max: life, vy: -1.2 };
  if (size >= 16 && String(txt).length > 3 && !/^[+-]\d/.test(txt)) { t.head = true; /* v70.14: one big message at a time, the next ones wait their turn */
    if (texts.some(q => q.head) || stripBusy()) { const Q = G.textQ || (G.textQ = []); if (!Q.some(q => q.txt === txt)) { t.dx = player ? x - player.x : 0; t.dy = player ? y - player.y : 0; Q.push(t); if (Q.length > 3) Q.shift(); } return; } }
  texts.push(t); }
/* v70.15: big messages and tips live in one strip under the objective, never over the action */
function stripTop() { const o = $('objTxt'), r = o && o.getBoundingClientRect(), y = Math.round(r && r.height ? r.bottom + 3 : innerHeight * 0.24); document.documentElement.style.setProperty('--strip', y + 'px'); return y; }
function stripBusy() { const h = $('hintCard'); return (window._banT && performance.now() - window._banT < 3000) || !!(h && h.classList.contains('on')); }
function textQueueTick() {
  if (stripBusy()) return; const Q = G.textQ; if (!Q || !Q.length || texts.some(q => q.head)) return; const t = Q.shift(); if (player && Math.abs(t.dx) < 300 && Math.abs(t.dy) < 200) { t.x = player.x + t.dx; t.y = player.y + t.dy; } t.life = t.max = Math.min(t.max, 50); texts.push(t); }
function part(o) { if (parts.length < (Cfg.hq && !G.lite && !Cfg.lite ? 650 : 280) * (crowded() ? 0.4 : enemies.length > 34 ? 0.55 : 1)) parts.push(Object.assign({ vx: 0, vy: 0, z: 0, vz: 0, g: 0.35, life: 40, size: 3, color: '#800', kind: 'blood', rot: 0, vr: 0 }, o, { max: o.life || 40 })); }
function lightFlash(x, y, r, life, col) { flashes.push({ x, y, r, life, max: life, col }); }
function bloodBurst(x, y, ang, n, z = 22) {
  for (let i = 0; i < n; i++) { const a = ang + rand(-0.8, 0.8), s = rand(1, 4.5); part({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.8, vz: rand(1, 5), life: 60, size: rand(1.6, 3.4), color: Cfg.gore ? (Math.random() < 0.22 ? '#4d6e36' : '#9a0000') : '#888' }); }
}
function gibs(x, y, n, skin) {
  if (!Cfg.gore) { for (let i = 0; i < n; i++) part({ x, y, z: 15, vx: rand(-2, 2), vy: rand(-2, 2), vz: rand(0, 2), g: -0.02, life: 30, size: 5, color: 'rgba(160,160,160,.5)', kind: 'smoke' }); return; }
  for (let i = 0; i < n; i++) part({ x, y, z: 20, vx: rand(-4, 4), vy: rand(-3, 3), vz: rand(3, 8), life: 90, size: rand(2.5, 6), color: Math.random() < 0.5 ? '#6a0000' : (skin || '#5a7a40'), kind: 'chunk', rot: rand(0, 6), vr: rand(-0.3, 0.3), g: 0.4 });
  bloodBurst(x, y, 0, n * 2); bloodBurst(x, y, Math.PI, n);
}
function sparks(x, y, n, col = '#ffdd66', z = 20) { for (let i = 0; i < n; i++) part({ x, y, z, vx: rand(-4, 4), vy: rand(-3, 3), vz: rand(0, 4), g: 0.25, life: randi(10, 20), size: 1.8, color: col, kind: 'spark' }); }
function dust(x, y, n) { for (let i = 0; i < n; i++) part({ x: x + rand(-8, 8), y: y + rand(-4, 4), z: 2, vx: rand(-1.5, 1.5), vy: rand(-1, 1), vz: rand(0.2, 1), g: -0.01, life: randi(20, 35), size: rand(3, 6), color: 'rgba(150,130,120,0.45)', kind: 'smoke' }); }
function flame(x, y, z, big = 1) { part({ x: x + rand(-6, 6) * big, y: y + rand(-3, 3), z, vx: rand(-0.3, 0.3), vy: 0, vz: rand(1, 2.4) * big, g: -0.02, life: randi(18, 30), size: rand(3, 6) * big, color: Math.random() < 0.5 ? '#ff6a00' : '#ffcc22', kind: 'fire' }); }
function ringFx(x, y, col, max = 200, life = 30) { parts.push({ x, y, z: 0, vx: 0, vy: 0, vz: 0, g: 0, life, max: life, size: max, color: col, kind: 'ring' }); }
function explosion(x, y, r, dmgE, dmgP) {
  cue(x, y, '💥', 'boom');
  recEv('boom', x, y, r); G.boomK0 = G.kills; G.boomT = G.time;
  SFX.explode(); addShake(16); lightFlash(x, y, r * 3, 18, 'rgba(255,170,60,0.6)'); if (player && dist(player, { x, y }) < 400) vibrate(45);
  for (let i = 0; i < 26; i++) { const a = rand(0, Math.PI * 2), s = rand(1, 5); part({ x, y, z: 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.8, vz: rand(1, 6), g: 0.05, life: randi(18, 36), size: rand(5, 10), color: ['#ffdd55', '#ff8800', '#ff3300'][randi(0, 2)], kind: 'fire' }); }
  for (let i = 0; i < 8; i++) part({ x, y, z: 15, vx: rand(-2, 2), vy: rand(-2, 2), vz: rand(1, 3), g: -0.02, life: 60, size: 10, color: 'rgba(40,30,30,0.5)', kind: 'smoke' });
  ringFx(x, y, '#ffaa33', r * 1.4);
  for (const z of enemies) if (!z.dead && dist(z, { x, y }) < r + z.r) damageEnemy(z, dmgE, { aoe: true, ang: Math.atan2(z.y - y, z.x - x), kb: 9, fire: !G.noFireBoom });
  if (G.boss && dist(G.boss, { x, y }) < r + G.boss.r) damageBoss(G.boss, dmgE, { ang: 0, fire: true, aoe: true });
  if (player && dist(player, { x, y }) < r * 0.8) hurtPlayer(dmgP, x, y, 10);
  if (buddy && dist(buddy, { x, y }) < r * 0.8) hurtBuddy(dmgP * 0.6, x, y);
  for (const o of obstacles) if (o.type === 'barrel' && o.hp > 0 && Math.hypot(o.x + o.w / 2 - x, o.y + o.d / 2 - y) < r) o.fuse = o.fuse || 8;
  for (const o of obstacles) if (o.type === 'barricade' && !o.broken && Math.hypot(clamp(x, o.x, o.x + o.w) - x, clamp(y, o.y, o.y + o.d) - y) < r) damageBarricade(o, 25);
  fires.push({ x, y, r: r * 0.55, life: 260, owner: 'env' });
  decals.push({ x, y, r: r * 0.6, c: 'rgba(20,10,10,0.6)' });
}

// ----- run setup -----
/* v41: 🍖 FOOD BAR - new story stages cost food; replays, defence, training, extra missions and endless are free */
const FOOD = { max: 10, cost: 1, replay: 1, regenMs: 20 * 60000, extraMax: 15, meal: 3, ad: 3, adPerDay: 2 }; // v44: slower (20 min, ad +3 twice a day) · v69.3: new levels cost 1 (was 2), so a full bar = 10 new stages
function foodNow() { const now = Date.now(); if (Save.food === undefined) { Save.food = FOOD.max; Save.foodT = now; }
  if (Save.food >= FOOD.max) { Save.foodT = now; return Save.food; }
  const n = Math.floor((now - (Save.foodT || now)) / FOOD.regenMs); if (n > 0) { Save.food = Math.min(FOOD.max, Save.food + n); Save.foodT = Save.food >= FOOD.max ? now : Save.foodT + n * FOOD.regenMs; } return Save.food; }
function foodAdd(n) { foodNow(); const was = Save.food; Save.food = Math.min(FOOD.extraMax, Save.food + n); if (was < FOOD.max && Save.food >= FOOD.max) Save.foodT = Date.now(); saveGame(); foodUI(); }
function foodNextTxt() { foodNow(); if (Save.food >= FOOD.max) return 'full'; const ms = FOOD.regenMs - (Date.now() - Save.foodT), m = Math.max(0, Math.floor(ms / 60000)), sec = Math.max(0, Math.floor(ms / 1000) % 60); return '+1 in ' + m + ':' + String(sec).padStart(2, '0'); }
function foodNeeded(mode, li, sub) { if (UNLOCK_ALL) return 0; if (mode !== 'campaign' || window.pendingDC || window.replayTut || Cfg.test || !Save.tut2) return 0; return !Save.cleared[li] && sub >= (Save.subs[li] || 0) ? FOOD.cost : FOOD.replay; } // v52: replays of cleared stages cost 1
function foodUI() { try { foodNow(); document.querySelectorAll('.foodTxt').forEach(e => e.textContent = Save.food + '/' + FOOD.max); document.querySelectorAll('.foodNext').forEach(e => e.textContent = Save.food >= FOOD.max ? '' : '(' + foodNextTxt() + ')'); } catch (e) { } }
setInterval(foodUI, 1000);
function fBtn(txt, cls, fn) { const b = document.createElement('button'); b.className = 'btn ' + cls; b.style.cssText = 'font-size:.78rem;padding:7px 12px'; b.textContent = txt; b.onclick = e => { e.stopPropagation(); fn(); }; return b; }
/* v69.7: ZOMBIE OF THE DAY card - which chapters it appears in, with a button straight to your next stage there */
function openZodCard() { const b = $('foodBox'), t = zodToday(), nm = zodName(t);
  const ch = LEVELS.map((L, i) => i).filter(i => LEVELS[i].mix && LEVELS[i].mix[t] > 0), op = ch.filter(i => LEVELS[i].ready && chapterOpen(i));
  b.innerHTML = `<div class="fbx"><h3>🧟 ZOMBIE OF THE DAY</h3><p><b>${nm}</b> · <span>Double blood today!</span></p><p class="muted">${op.length ? 'Where to find it:' : ch.length ? 'It first shows up in chapter ' + (ch[0] + 1) + '. Keep going!' : 'Keep your eyes open today.'}</p><div class="bb"></div></div>`;
  const bb = b.querySelector('.bb');
  for (const i of op.slice(0, 4)) { const sub = Math.min(Save.subs[i] || 0, LAST); bb.appendChild(fBtn('▶ ' + (i + 1) + '-' + (sub + 1) + ' · ' + LEVELS[i].name, 'gold', () => { b.classList.add('hidden'); pendingMode = 'campaign'; pendingLevel = i; pendingSub = sub; openHeroes(); })); }
  bb.appendChild(fBtn('✕ CLOSE', 'sec', () => { SFX.click(); b.classList.add('hidden'); })); b.classList.remove('hidden'); }
function openFoodBox(after) {
  const b = $('foodBox'), today = new Date().toDateString(); if (Save.adFoodDay !== today) { Save.adFoodDay = today; Save.adFoodN = 0; }
  const adLeft = FOOD.adPerDay - (Save.adFoodN || 0), canCook = Save.kitchen && Save.mealDay !== today && !Save.mealReady;
  b.innerHTML = `<div class="fbx"><h3>🍖 NOT ENOUGH FOOD</h3><p>New levels cost <b>${FOOD.cost} 🍖</b>, replays <b>${FOOD.replay} 🍖</b>. You have <b class="foodTxt">${Save.food}/${FOOD.max}</b> <span class="foodNext"></span></p><p class="muted">Free without food: defence, training, extra missions, endless. Food comes back by itself (1 every 20 min), from Rocco's meals and from daily missions.</p><div class="bb"></div></div>`;
  const bb = b.querySelector('.bb');
  if (adLeft > 0 && ADS) bb.appendChild(fBtn('📺 +' + FOOD.ad + ' 🍖 (' + adLeft + ' left today)', 'gold', () => { b.classList.add('hidden'); showRewardedAd(() => { Save.adFoodN = (Save.adFoodN || 0) + 1; foodAdd(FOOD.ad); showOnly(null); banner('🍖 +' + FOOD.ad + ' FOOD', 'Time to eat… and fight'); if (after) after(); }); }));
  if (!Save.kitchen) { if (Save.sandDay !== today) { Save.sandDay = today; Save.sandN = 0; } const sl = TUNE.sandwich.perDay - (Save.sandN || 0); if (sl > 0) bb.appendChild(fBtn('🥪 SANDWICH +' + TUNE.sandwich.food + ' 🍖 (' + sl + ' left today)', 'gold', () => { SFX.heal(); Save.sandN = (Save.sandN || 0) + 1; foodAdd(TUNE.sandwich.food); saveGame(); b.classList.add('hidden'); banner('🥪 +' + TUNE.sandwich.food + ' FOOD', pick(['Cold, squashed, still delicious.', 'Ham and… let\'s not ask.', 'Found in Ben\'s backpack. Don\'t tell him.'])); if (after) after(); })); } // v50
  if (canCook) bb.appendChild(fBtn('🍲 COOK A MEAL (+' + FOOD.meal + ')', 'sec', () => { b.classList.add('hidden'); openBase(); setTimeout(() => openRoom('kitchen'), 250); }));
  bb.appendChild(fBtn('✕ CLOSE', 'sec', () => { SFX.click(); b.classList.add('hidden'); }));
  b.classList.remove('hidden'); foodUI();
}
function startRun(heroId, mode = 'campaign', levelIdx) { // v40: wait (max 10 s) for the sprites this run needs, then start
  // v52: food is checked first but only taken when the level really starts (after loading), and only once
  if (window.runLaunching) return;
  const fc0 = foodNeeded(mode, levelIdx, pendingSub);
  if (fc0 && foodNow() < fc0) { openFoodBox(() => startRun(heroId, mode, levelIdx)); return; }
  window.runLaunching = true;
  const launch = () => { window.runLaunching = false; const fc = foodNeeded(mode, levelIdx, pendingSub); window.foodPaidRun = 0;
    if (fc) { if (foodNow() < fc) { openFoodBox(() => startRun(heroId, mode, levelIdx)); return; } Save.food -= fc; if (Save.food < FOOD.max && Save.foodT + FOOD.regenMs < Date.now()) Save.foodT = Date.now(); window.foodPaidRun = fc; saveGame(); }
    startRunNow(heroId, mode, levelIdx); };
  const li0 = mode === 'bonus' ? (bonusDef(pendingBonus) || {}).lvl : mode === 'campaign' ? levelIdx : -1; if (typeof sprTrim === 'function') sprTrim(li0, heroId); for (const k in SPR) { const S = SPR[k]; if (S) { S.white = null; S.tint = null; } } // v61: hit-flash copies are rebuilt when needed, so old ones never pile up in phone memory
  const need = typeof runNeeds === 'function' && !Cfg.vecArt ? runNeeds(heroId, li0).concat(bossSheets(li0), ['martdoor', 'gary']).filter(k => SPR[k] && !SPR[k].img && sprSt[k] !== 'fail') : []; // v64: Gary's shop door and Gary are ready before the stage starts
  const bossLater = () => { if (!Cfg.vecArt) setTimeout(() => bossSheets(li0).forEach(k => sprLoad(k)), 1500); };
  const chL = LEVELS[li0] && LEVELS[li0].ch && !Cfg.vecArt ? LEVELS[li0].ch : null, gk = chL ? [chL, chL + '_wall'].filter(k => !chImg(k)) : []; // v69.4
  /* v69.17: every picture of the level is loaded AND drawn once (sent to the graphics chip) before play starts, so nothing loads in the middle of a fight */
  const warm = () => { return; if (Cfg.vecArt || typeof runNeeds !== 'function') return; for (const k of runNeeds(heroId, li0).concat(bossSheets(li0))) { const S = SPR[k]; if (S && S.img) try { ctx.drawImage(S.img, 0, 0, S.img.width, S.img.height, 0, 0, 2, 2); } catch (e) { } } };
  if (!need.length && !gk.length) { warm(); return launch(); }
  const w = $('sprWait'); waitBar(0); w.classList.remove('hidden'); sprBackground(); let done = false;
  const go = () => { if (done) return; done = true; w.classList.add('hidden'); waitBar(null); warm(); launch(); bossLater(); };
  const ps = need.map(k => sprLoad(k)).concat(gk.map(chLoad)); let got = 0; ps.forEach(q => q.then(() => { got++; if (!done) waitBar(got / ps.length); }, () => { }));
  Promise.all(ps).then(go, go); setTimeout(go, 45000);
}
function startRunNow(heroId, mode = 'campaign', levelIdx) {
  G.uiMenu = false;
  $('winTip').classList.add('hidden');
  if (mode !== 'training' && Save.zodSeen !== DAY()) { const zodSay = () => { if (G.state !== 'play' || Save.zodSeen === DAY()) return; if (enemies.length > 6) { setTimeout(zodSay, 3000); return; } Save.zodSeen = DAY(); saveGame(); banner('🧟 ZOMBIE OF THE DAY', zodName(zodToday()) + 's drop double blood today'); }; setTimeout(zodSay, 4000); } // v70.14: waits for a calm moment
  recReset();
  G.lv0 = { bp: HEROES[heroId] ? bpOf(heroId).pts : 0, h: heroLv(heroId), s: spInfo(heroId).lv, w: Object.fromEntries(Object.keys(WEAPONS).concat(Object.keys(HEROES)).map(k => [k, wInfo(k).lv])) };
  A.init(); Save.st.runs++;
  G.hero = heroId; G.mode = mode; G.levelIdx = levelIdx !== undefined ? levelIdx : (G.levelIdx || 0); G.bonus = mode === 'bonus' ? bonusDef(pendingBonus) : null; G.speedrun = !!(G.bonus && G.bonus.speed); document.documentElement.classList.toggle('speedrun', G.speedrun); if (G.bonus) G.levelIdx = G.bonus.endless ? randi(0, 3) : G.bonus.weekly ? WEEK() % 4 : G.bonus.lvl; G.L = mode === 'campaign' || mode === 'bonus' ? (G.speedrun ? speedLevel(LEVELS[G.levelIdx]) : LEVELS[G.levelIdx]) : BASE_LEVEL;
  const L0 = G.L;
  Object.assign(G, { decoy: null, catCd: 0, lured: 0, magT: 0, maxCombo: 0, runT0: Date.now(), relaxUsed: !!Cfg.slow, sandMsg: false, tutReplay: mode === 'campaign' && !!window.replayTut, god: IS_QA && !!G.qaGod, dc: mode === 'campaign' && !!window.pendingDC, fxA: [], mUlt: 0, mRoll: 0, mSpc: 0, bwT: 0, banT: 1500, say: [], hbT: 0, cL: undefined, cR: undefined, slowmo: 0, zoomV: 1, focus: null, drops: [], pk: {}, xp: 0, plv: 0, cardQ: false, drone: null, zaps: [], bubT: 0, chainN: 0, benSw: 0, endPaid: 0, endWave: 1, safeTalk: null, speaker: null, cage: null, rescueP: 0, bloodMul: 1, timeUp: false, bonusT: 0, overrun: false, wave: 0, breakT: 300, waveTotal: 0, waveSpawned: 0, trainT: 45 * 60, score: 0, xpGain: {}, hxpGain: 0, darkRun: 0, actors: [], frostN: 0, frostB: [], cat: null, tutor: false, tutHold: false, tutSpc: 0, tutUlt: 0, core: null, relievedT: 0, time: 0, kills: 0, bloodRun: 0, banked: 0, combo: 0, comboT: 0, shake: 0, hitStop: 0, flash: 0, revived: false, arena: false, phase: mode === 'campaign' ? 'street' : mode === 'raid' ? 'raidBreak' : 'train', lockKills: 0, holdT: 0, doorOpen: 0, minX: 10, maxX: L0.W - 10, camL: 0, camR: L0.W, spawnMaxX: mode === 'campaign' && gatesOf(L0).length ? gatesOf(L0)[0] - 60 : 1e9, bolt: 0, nextBolt: 900, thunderT: 0, boss: null, bossDone: false, endT: 0, spawnT: 120, hordes: 0, rain: null, runStart: performance.now(), hintT: 420 });
  enemies = []; allies = []; shots = []; eshots = []; parts = []; texts = []; pickups = []; fires = []; acids = []; rings = []; teles = []; decals = []; flashes = []; skybolts = []; corpses = [];
  buildLevel(); G.gates = mode === 'campaign' ? gatesOf(L0) : []; G.gate = 0; G.lockNeed = 0;
  G.sub = mode === 'campaign' ? (pendingSub === undefined ? LAST : pendingSub) : undefined; G.blackout = kindOf() === 1; G.evT = randi(1800, 3000); G.flickT = 0; G.domLv = 0; G.domT = 0; G.supplies = []; G.survivor = null;
  { const fk = G.levelIdx + '_' + subOf(); Save.fails = Save.fails || {}; G.assist = mode === 'campaign' ? Math.min(3, Save.fails[fk] || 0) : 0; }
  G.downs = 0; G.tags = []; Save.tags = Save.tags || {}; Save.stars = Save.stars || {};
  if (mode === 'campaign') { const L = G.L, li = G.levelIdx;
    [0.2, 0.52, 0.86].forEach((f, k) => { const x = 500 + f * (L.ARENA - 800) + hash(li * 7 + k) * 120; G.tags.push({ k: li + '_' + k, x, y: L.TOP + 22, got: !!Save.tags[li + '_' + k] }); });
    if (G.blackout) for (const o of obstacles) if (o.type === 'lamp') o.on = false;
    if (kindOf() === 3) [0.25, 0.55, 0.85].forEach(f => { for (let t2 = 0; t2 < 30; t2++) { const x = 500 + f * (L.ARENA - 700) + rand(-150, 150), y = rand(L.TOP + 70, L.BOT - 70); if (!obstacles.some(o => x > o.x - 30 && x < o.x + o.w + 30 && y > o.y - 30 && y < o.y + o.d + 30)) { G.supplies.push({ x, y, got: false }); break; } } });
    if (kindOf() === 3 || (kindOf() !== 4 && Math.random() < 0.35)) { const x = L.ARENA * rand(0.45, 0.7); G.survivor = { x, y: L.TOP + 150, prog: 0, saved: false, look: pick([{ skin: '#e0b090', shirt: '#4a7ab0', pants: '#333', boots: '#222', hair: '#3a2a1a', hairStyle: 'long' }, { skin: '#c89070', shirt: '#b04a4a', pants: '#2a2a3a', boots: '#222', hair: '#111', hairStyle: 'short' }]) }; }
    if (Math.random() < 0.4) for (let tries = 0; tries < 30; tries++) { const x = rand(700, G.L.ARENA - 300), y = rand(L.TOP + 60, L.BOT - 80); if (!obstacles.some(o => x < o.x + o.w + 30 && x + 64 > o.x && y < o.y + o.d + 30 && y + 56 > o.y)) { obstacles.push({ type: 'crate', gold: true, x, y, w: 34, d: 26, h: 30, hp: 7 }); break; } } }
  player = makePlayer(heroId);
  G.core = obstacles.find(o => o.type === 'core') || null;
  buddy = null;
  if (L0.base) { player.x = (L0.fort.x1 + L0.fort.x2) / 2; player.y = L0.TOP + 200; }
  G.washedRun = Save.relieved && Save.washed; G.dirtyRun = Save.relieved && !Save.washed;
  if (Save.relieved) { Save.relieved = false; Save.washed = false; saveGame(); G.relievedT = 3600; }
  if (Save.companion && Save.companion !== heroId && mode !== 'training' && !G.speedrun) buddy = makeBuddy(Save.companion); // v64: no companion in running missions
  if (mode === 'campaign' && Save.tut2 && !G.tutReplay && (Save.sandN || 0) >= TUNE.sandFind - 1) pickups.push({ type: 'sand', x: G.L.W * rand(0.3, 0.55), y: (G.L.TOP + G.L.BOT) / 2 + rand(-40, 40), z: 0, vz: 0, vx: 0, vy: 0, t: 0, keep: true }); // v53: a sandwich lies somewhere in every 5th stage
  if (Save.mealReady && mode !== 'training') { Save.mealReady = false; player.max = Math.round(player.max * 1.25); player.hp = player.max; saveGame(); setTimeout(() => player && addText('WELL FED +25% HP', player.x, player.y - 80, '#ffcc66', 18, 90), 400); }
  G.diffIdx = mode === 'raid' ? (Save.defDiff || 0) : diffOn() ? (Save.diff || 0) : 0; G.frostN = diffOn() ? DF().frost : 0; if (mode !== 'training' && ((labLv('catlab') > 0 && !Save.catHome) || (pendingCat && mode !== 'raid'))) spawnRunCat(); G.crab = Save.pinchy && !Save.crabHome && (mode === 'campaign' || mode === 'bonus' || mode === 'raid') && !G.tutor ? { x: player.x + 30, y: player.y + 30, t: 0, face: 1, walk: 0, cd: 60, st: 'walk', stT: 0 } : null; pendingCat = false; drawCatRow(); G.bloodMul = (G.bloodMul || 1) * DF().blood;
  if (mode === 'campaign' || mode === 'bonus') { const li = G.levelIdx; if (kmPerk(li, 'blood')) G.bloodMul *= 1.05; if (kmPerk(li, 'dmg')) player.dmgMul *= 1.1; if (kmPerk(li, 'card') && mode === 'campaign') setTimeout(() => { if (G.state === 'play' && !G.cardQ) { G.cardQ = true; openCards(); } }, 2500); }
  if (G.diffIdx > 0) { G.budStash = buddy ? Save.companion : null; buddy = null; G.budT = 0; G.budCd = 0; G.budUses = 0; player.spc = player.spcMax; player.spcLock = 0; }
  if (mode === 'campaign' && G.levelIdx === 0 && subOf() === 0 && (!Save.tut2 || G.tutReplay)) { const comp = tutComp(heroId); G.budStash = comp; G.budT = 0; G.budCd = 0; if (G.diffIdx > 0) { buddy = makeBuddy(comp); G.budT = 1e9; } else buddy = null; }
  G.mart = martRoll(mode);
  G.wRule = mode === 'bonus' && G.bonus && G.bonus.weekly ? wRule()[0] : G.dc ? dcToday().rule[0] : null; G.twist = null;
  /* v69.7: REPLAY TWIST - replaying an already cleared stage (not a boss, not the tutorial) gets one of the weekly rules half the time; clearing it pays the FULL stage bonus instead of the replay half */
  if (mode === 'campaign' && !G.wRule && !G.tutor && !G.tutReplay && subOf() >= 0 && subOf() < LAST && ((Save.subs[G.levelIdx] || 0) > subOf() || Save.cleared[G.levelIdx]) && Math.random() < 0.5) {
    const R = pick(W_RULES); G.wRule = R[0]; G.twist = R; setTimeout(() => { if (G.state === 'play' && G.twist) banner('🎲 REPLAY TWIST · FULL BONUS', R[3]); }, 2200); }
  window.pendingDC = false; window.replayTut = false; if (G.wRule === 'dark') G.blackout = true; if (G.wRule === 'speed') player.spdMul *= 1.15; if (G.wRule === 'glass') player.dmgMul *= 2; modInit(); gdBuild();
  if (mode === 'bonus') setupBonus();
  Save.comics = Save.comics || {}; if (mode === 'campaign' && !Save.comics[G.levelIdx]) { Save.comics[G.levelIdx] = true; saveGame(); G.comicPending = true; setTimeout(() => { G.comicPending = false; if (G.state !== 'play') return; G.state = 'comic'; resetInput(); playComic(G.levelIdx, () => { if (G.state === 'comic') { G.state = 'play'; last = performance.now(); Music.play(trackFor()); } }); }, 30); }
  G.cam.x = clamp(player.x - VW / 2, 0, L0.W - VW); G.cam.y = player.y - VIEW_H * 0.58;
  showOnly(null); $('hud').classList.remove('hidden'); $('bossHud').classList.add('hidden'); $('progBar').classList.remove('hidden');
  G.aimActive = false; if (Cfg.autoAim && Save.aimCharges > 0 && mode !== 'training') useAimCharge(true);
  updateSwapBtn(); updateFrostBtn();
  $('autoBtn').classList.toggle('hidden', mode === 'training' || (mode === 'campaign' && G.tutor && !G.aimActive)); refreshAutoBtn(); // v50: always there; with no charges it offers to buy
  if (isTouch) $('touch').classList.remove('hidden');
  drawPortrait();
  G.state = 'play'; Music.boss = false; Music.stop(); Music.play(trackFor()); Amb.stop(); Amb.start();
  G.siege = mode === 'raid' && (Save.raids + 1) % 5 === 0; G.siegeBrutes = false;
  if (mode === 'raid') { banner(G.siege ? 'SIEGE RAID ' + (Save.raids + 1) : 'RAID ' + (Save.raids + 1), G.siege ? 'Brutes incoming · double reward' : 'Protect the generator · 3 waves'); $('bossHud').classList.remove('hidden'); $('bossName').textContent = 'GENERATOR'; }
  else if (mode === 'training') banner('TRAINING RANGE', 'Hit as many targets as you can');
  else banner(G.L.name, G.L.sub);
  if (G.washedRun) player.spcMul *= 1.1;
  if (G.relievedT) setTimeout(() => { if (!player) return; addText('RELIEVED! +SPEED', player.x, player.y - 80, '#88ddff', 18, 90); if (G.washedRun) addText('CLEAN HANDS +10% CHARGE', player.x, player.y - 104, '#aaffcc', 14, 90); if (G.dirtyRun) { addText('...DIDN\'T WASH HANDS 🤢', player.x, player.y - 104, '#aacc66', 14, 100); if (buddy) setTimeout(() => buddy && addText('Ew. Don\'t touch me.', buddy.x, buddy.y - 70, '#ffffff', 13, 90), 1500); } }, 400);
  storyStart(mode, heroId);
  const h = $('hint'); h.classList.remove('hidden'); h.style.opacity = G.tut ? 0 : 1;
  h.textContent = isTouch ? 'Left thumb: move · Right thumb: aim & shoot · 🌀 roll · ⚡ special · ☠ ultimate' : `${[Cfg.keys.up, Cfg.keys.left, Cfg.keys.down, Cfg.keys.right].map(keyName).join('')} move · Mouse aim · Hold left click to shoot · keys are listed below`;
  if (isTouch) { try { const el = document.documentElement; const r = (el.requestFullscreen || el.webkitRequestFullscreen); if (r) { const pr = r.call(el); if (pr && pr.catch) pr.catch(() => {}); } if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }
}
