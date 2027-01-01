'use strict';
/* ---------- THE HIDEOUT (base oasis) ---------- */
const ROOM_INFO = { kitchen: { name: 'KITCHEN', icon: '🍳' }, dig1: { name: 'UNDUG', icon: '⛏️' }, dig2: { name: 'LAB', icon: '🧪' }, armory: { name: 'ARMORY', icon: '🗡️' }, lounge: { name: 'LOUNGE', icon: '📺' }, range: { name: 'TRAINING RANGE', icon: '🎯' }, toilet: { name: 'WC', icon: '🚽' } };
const WALL_T = 78, FLOOR_Y = 300, FLOOR_B = 414;
const TOILET_LINES = ['Ahhh. The apocalypse can wait five minutes.', 'Out of toilet paper. Using a page from the zombie survival guide.', 'Somebody wrote "BEN WAS HERE" on the wall. Of course he was.', 'It\'s the quietest place in the whole city.', 'Note to self: never eat Dr. Aris\'s canned beans again.', 'Flushed. Feeling 12% faster.'];
let roomOpen = null, flushT = 0, washT = 0, toiletLine = '';
/* v54: toilet / wash lines shown in the player's language (the stored line stays English) */
function trLine(t) { let i = TOILET_LINES.indexOf(t); if (i >= 0) return LT('wc.l' + (i + 1), t); i = WASH_LINES.indexOf(t); return i >= 0 ? LT('wc.w' + (i + 1), t) : t; }
const WASH_LINES = ['Twenty seconds. Sang happy birthday twice.', 'The soap smells like lavender and despair.', 'Ben never washes. We all know.', 'Clean hands, dirty zombies. Balance.', 'The water is brown. It still counts.'];
function baseRooms() { const m = 14, W = VW - 2 * m, fr = G.baseDown ? [['dig1', 0.24], ['kitchen', 0.46], ['dig2', 0.3]] : [['armory', 0.22], ['lounge', 0.36], ['range', 0.26], ['toilet', 0.16]]; let x = m; return fr.map(([id, f]) => { const r = { id, x, w: W * f }; x += W * f; return r; }); }
function roomBadge(id) {
  if (id === 'armory') return WPN_ORDER.some(w => wUnl(w) && !Save.weapons[w] && Save.blood >= WEAPONS[w].cost);
  if (id === 'lounge') return Save.movieDay !== new Date().toDateString();
  if (id === 'toilet') return !Save.relieved || !Save.washed;
  if (id === 'dig2') return labOpen() && labPaid() && LAB_RES.some(r => labLv(r[0]) < r[4] && Save.blood >= labCost(r));
  if (id === 'kitchen') return Save.kitchen ? Save.mealDay !== new Date().toDateString() && !Save.mealReady : false;
  return false;
}
/* v43: a funny tip when Hideout windows are open (until the player has tapped a window once) */
const WIN_TIPS = ['Hear the rain? Tap the window if it’s too much.', 'The wind’s getting in… tap the window to close it.']; // v44: rain line for the left window, wind line for the right; both open = alternate
function winTip() { if (G.state !== 'base' || G.baseDown || G.garage || G.outpost || Save.winTold || window._winTipN >= 2 || roomOpen) return; const oL = !Save.winL, oR = !Save.winR; if (!oL && !oR) return;
  window._winTipN = (window._winTipN || 0) + 1; const el = $('winTip'); Save.winAlt = (Save.winAlt || 0) + 1; { const wi = oL && oR ? Save.winAlt % 2 : oL ? 0 : 1; el.textContent = LT('win.' + (wi + 1), WIN_TIPS[wi]); }
  const sideL = oL && oR ? Save.winAlt % 2 === 0 : oL, r = Object.values(G.winR || {}).find(w => sideL ? w[0] < VW / 2 : w[0] >= VW / 2); const rm = r && baseRooms().find(q => r[0] >= q.x && r[0] < q.x + q.w), tw = rm ? Math.min(HA.ok ? 96 * SCALE : 220, rm.w * SCALE - 12) : 220; el.style.width = (tw - 16) + 'px'; el.style.fontSize = HA.ok ? Math.max(8, 6.2 * SCALE) + 'px' : tw < 200 ? '.62rem' : ''; el.style.lineHeight = HA.ok ? '1.2' : ''; el.style.padding = HA.ok ? Math.max(3, 2.5 * SCALE) + 'px ' + Math.max(5, 4 * SCALE) + 'px' : ''; el.style.left = r ? (rm ? Math.max(rm.x * SCALE + 6, Math.min((rm.x + rm.w) * SCALE - tw - 6, (r[0] + r[2] / 2) * SCALE - tw / 2)) : Math.max(8, Math.min(innerWidth - 230, (r[0] + r[2] / 2) * SCALE - 110))) + 'px' : '40%'; el.style.top = r ? ((r[1] + r[3]) * SCALE + 8 + (G.baseOff || 0) * SCALE) + 'px' : '30%';
  el.classList.remove('hidden'); clearTimeout(window._winTipT); window._winTipT = setTimeout(() => el.classList.add('hidden'), 5500); }
/* v50: first visit to the Hideout: the survivors explain each room (once, Save.baseIntro) */
function baseIntro(again) { // v52: again = replayed from the ? button (upstairs: the same lessons, basement: its own)
  if (G.state !== 'base' || (Save.baseIntro && !again) || (G.baseDown && !again)) return; Save.baseIntro = 1; saveGame();
  const room = id => { const r = baseRooms().find(q => q.id === id); return r ? { x: (r.x + r.w / 2) * SCALE, y: 150 * SCALE } : null; }, btn = id => { const R = $(id).getBoundingClientRect(); return { x: R.left + R.width / 2, y: R.bottom + 6 }; };
  const steps = [
    ['🧔 BEN', LT('tour.1', 'Welcome to the Hideout. Home sweet bunker. Tap any room to open it.'), () => room('lounge')],
    ['🧔 BEN', LT('tour.2', 'This is the LOUNGE. Old movies on the TV, and Mittens on the couch. Pet her every day: she pays in blood. Don\'t ask.'), () => room('lounge')],
    ['👧 MAYA', LT('tour.3', 'The ARMORY is mine. Buy weapons, equip them, check their levels. Weapons level up by killing zombies.'), () => room('armory')],
    ['🔪 CHLOE', LT('tour.4', 'TRAINING RANGE. Shoot targets for weapon XP when you don\'t feel like dying today.'), () => room('range')],
    ['🚽 WC', LT('tour.5', 'The toilet. It works. Mostly. Tap things, they make noises.'), () => room('toilet')],
    ['🌧️ BEN', LT('tour.6', 'Hear the rain? Tap a window to close it. Tap again to open it.'), () => room('lounge')],
    ['🛡 BEN', LT('tour.7', 'DEFENSES: sometimes the horde attacks the Hideout. Survive the raids and new weapons unlock.'), () => btn('defBtn')],
    ['👴 DR. ARIS', LT('tour.8', 'Down the BASEMENT: Rocco\'s kitchen for food and my Lab for upgrades. First we clear the rubble, of course.'), () => btn('downBtn')]
  ];
  if (G.baseDown) steps.splice(0, steps.length, // v52: basement lessons
    [Save.rocco ? '👨‍🍳 ROCCO' : '👴 DR. ARIS', Save.kitchen ? LT('tour.b1', 'My KITCHEN. One hot meal a day: food for you, more health for your next run. NO BRAINS IN THE SOUP. I check.') : LT('tour.b1nocook', 'The KITCHEN. No cook yet. Somebody is yelling on a roof in stage 1-' + TUNE.kitchen.unlockStage + '. Probably a chef. Possibly just hungry.', { STAGE: TUNE.kitchen.unlockStage }), () => room('kitchen')],
    ['👴 DR. ARIS', LT('tour.b2', 'My LAB. Spend blood on research: stronger walls, turrets, frost bombs, even cat training. Science! Mostly duct tape.'), () => room('dig2')],
    ['🧔 BEN', LT('tour.b3', 'That\'s rock. One day, a workshop. Today, rock. Very solid rock. I respect it.'), () => room('dig1')]);
  let i = 0; const box = $('coach'); G.tourOn = true;
  const end = () => { box.classList.add('hidden'); G.tourOn = false; if (!again && G.state === 'base' && !G.baseDown && !basePaid()) setTimeout(() => { if (G.state === 'base' && !G.tourOn && !basePaid()) $('downBtn').click(); }, 400); }; // v53: the basement box shows only after the tour is closed
  const show = () => { const S = steps[i]; if (!S || G.state !== 'base') { end(); return; }
    box.innerHTML = `<div><b style="color:#a03a10">${S[0]}:</b> ${S[1]}</div><div class="cbb"><button class="btn gold" id="coachNext">${i === steps.length - 1 ? LT('coach.gotit', 'GOT IT') : LT('coach.next', 'NEXT ▶')}</button><button class="btn sec" id="coachSkip">✕</button></div>`; box.classList.remove('hidden');
    const P = S[2]() || { x: innerWidth / 2, y: 120 }, W = box.offsetWidth, H = box.offsetHeight; box.style.left = clamp(P.x - W / 2, 6, innerWidth - W - 6) + 'px'; box.style.top = clamp(P.y, 50, innerHeight - H - 6) + 'px'; SFX.pickup();
    $('coachNext').onclick = e => { e.stopPropagation(); SFX.click(); i++; show(); }; $('coachSkip').onclick = e => { e.stopPropagation(); SFX.click(); end(); }; };
  show();
}
function waitBar(f) { const i = $('sprWait') && $('sprWait').querySelector('i'); if (!i) return; if (f == null) { i.style.animation = ''; i.style.background = ''; return; } // v69.4: the loading bar fills with real progress
  const p = Math.round(Math.max(0.04, Math.min(1, f)) * 100); i.style.animation = 'none'; i.style.background = 'linear-gradient(90deg,#ff0033 0 ' + p + '%,#3a0a12 ' + p + '%)'; }
let baseLoading = false;
function openBase(force) {
  if (force !== true && !HA.ready()) { // v69.4: stay on the current screen with the loading bar until the Hideout art is ready, then open it (max 8 s)
    if (baseLoading) return; baseLoading = true; HA.load(); const w = $('sprWait'); waitBar(HA.p || 0); w.classList.remove('hidden'); const t0 = Date.now();
    const chk = () => { waitBar(HA.p || 0); if (HA.ready() || Date.now() - t0 > 8000) { baseLoading = false; w.classList.add('hidden'); waitBar(null); openBase(true); } else setTimeout(chk, 80); }; chk(); return; }
  G.tourOn = false;
  if (Save.baseIntro) setTimeout(winTip, 1600); else setTimeout(baseIntro, 900);
  A.init(); G.baseDown = false; G.slide = 0; $('downBtn').textContent = '⬇ BASEMENT'; G.state = 'base'; G.mode = 'base'; player = null; Music.boss = false; Music.stop(); Music.play('base'); Amb.stop(); Amb.start();
  $('hud').classList.add('hidden'); $('touch').classList.add('hidden'); $('hint').classList.add('hidden'); $('combo').classList.remove('show');
  showOnly(null); $('baseScreen').classList.remove('hidden'); closeRoom(); refreshBaseTop();
  { const n = collectCats(); if (n) { refreshBaseTop(); setTimeout(() => banner(`🐈 +${n} 🩸`, Save.cats > 1 ? 'Your cats collected blood while you were away' : 'Your cat collected blood while you were away'), 300); } } }
function refreshBaseTop() { $('baseBlood').textContent = Save.blood + (Save.dark ? ' · ☢️ ' + Save.dark : ''); $('baseRaids').textContent = Save.raids; }
/* v52: ? in a room = one funny line from whoever runs that room */
const ROOM_HELP = {
  armory: ['👧 MAYA', 'Weapons live here. Kill zombies and they level up. Tap a card to see how many more zombies it needs. They never complain about overtime.'],
  lounge: ['🧔 BEN', 'Couch, TV, cat. Old movies, and your best moments end up on the TV too. Pet Mittens every day: she pays in blood. We don\'t ask where she gets it.'],
  range: ['🔪 CHLOE', 'Targets don\'t bite back. Shoot them for weapon XP, up to a daily limit. Bad day? Replay the tutorial here. Nobody\'s watching. (I\'m watching.)'],
  toilet: ['🚽 WC', 'GO = faster next mission. WASH = more special charge. Yes, washing your hands is a power-up now. The apocalypse changed people.'],
  kitchen: ['👨‍🍳 ROCCO', 'One hot meal a day: food for you, more health for your next run. NO BRAINS IN THE SOUP. I check.'],
  dig2: ['👴 DR. ARIS', 'My Lab. Spend blood on research to make the safe house stronger. Science! Mostly duct tape.'],
  dig1: ['🧔 BEN', 'That\'s rock. One day, a workshop. Today, rock. Very solid rock. I respect it.'],
  defense: ['🛡 BEN', 'Sometimes the horde knocks on our door. Protect the generator, win blood and new weapons. Costs no food. Costs nerves.']
};
function roomHelp() {
  let H = ROOM_HELP[roomOpen]; if (!H) return; H = [H[0], LT('help.' + ({ dig2: 'lab', dig1: 'rock' }[roomOpen] || roomOpen), H[1])]; if (roomOpen === 'kitchen' && !Save.kitchen) H = ['👴 DR. ARIS', LT('help.kitchenNoCook', 'No cook, no kitchen. Somebody is yelling on a roof in stage 1-' + TUNE.kitchen.unlockStage + '. Probably a chef. Possibly just hungry.', { STAGE: TUNE.kitchen.unlockStage })];
  const box = $('coach'), R = $('roomPanel').getBoundingClientRect();
  box.innerHTML = `<div><b style="color:#a03a10">${H[0]}:</b> ${H[1]}</div><div class="cbb"><button class="btn gold" id="coachNext">${LT('coach.gotit', 'GOT IT')}</button></div>`; box.classList.remove('hidden'); box.dataset.rh = '1';
  const W = box.offsetWidth, Hh = box.offsetHeight, left = R.left > innerWidth / 2 ? R.left - W - 8 : R.right + 8;
  box.style.left = clamp(left + W > innerWidth - 6 || left < 6 ? innerWidth / 2 - W / 2 : left, 6, innerWidth - W - 6) + 'px'; box.style.top = clamp(R.top + 10, 50, innerHeight - Hh - 6) + 'px'; SFX.pickup();
  $('coachNext').onclick = e => { e.stopPropagation(); SFX.click(); box.classList.add('hidden'); delete box.dataset.rh; };
}
function closeRoom() { if ($('coach').dataset.rh) { $('coach').classList.add('hidden'); delete $('coach').dataset.rh; } const was = roomOpen; roomOpen = null; $('roomPanel').classList.remove('wide', 'left'); $('roomPanel').classList.add('hidden'); $('baseHint').classList.remove('hidden');
  if (labRet && was === 'dig2' && G.state === 'base') { const r = labRet; labRet = null; pendingMode = 'campaign'; pendingLevel = r.level; pendingSub = r.sub; G.hero = r.hero; showOnly(null); startRun(r.hero, 'campaign', r.level); } }
/* v41: Armory bubble - exact kills to the next weapon level (1 XP per kill in levels, Training 4 per kill / 12 per dummy) */
function wNextTxt(k) { const I = wInfo(k); if (I.lv >= WMAX) return LT('arm.max', '⭐ Max level (' + WMAX + ')', { MAX: WMAX }); const left = Math.max(0, I.next - I.xp); return LT(left === 1 ? 'arm.next1' : 'arm.next', `Lv ${I.lv} → ${I.lv + 1}: kill ${left.toLocaleString()} more zombie${left === 1 ? '' : 's'} · Training is faster`, { N: I.lv, N2: I.lv + 1, LEFT: left.toLocaleString() }); }
function armBubble(c, txt) { document.querySelectorAll('.abub').forEach(b => b.remove()); const b = document.createElement('div'); b.className = 'abub'; b.textContent = txt; document.body.appendChild(b); const R = c.getBoundingClientRect(), W = b.offsetWidth; b.style.left = Math.max(6, Math.min(innerWidth - W - 6, R.left + R.width / 2 - W / 2)) + 'px'; b.style.top = Math.max(4, R.top - b.offsetHeight - 6) + 'px'; setTimeout(() => b.remove(), 2600); }
function openRoom(id) { if (baseLoading) { setTimeout(() => openRoom(id), 120); return; } $('winTip').classList.add('hidden');
  roomOpen = id; SFX.click(); $('baseHint').classList.add('hidden');
  const P = $('roomPanel'), T = $('roomTitle'), B = $('roomBody'); P.classList.remove('hidden'); P.classList.toggle('left', ['range', 'toilet', 'dig2'].includes(id)); B.innerHTML = ''; $('roomClose').style.display = '';
  const row = (html, cls = '') => { const d = document.createElement('div'); d.className = 'shopRow ' + cls; d.innerHTML = html; B.appendChild(d); return d; };
  const btn = (txt, cls, fn, dis) => { const b = document.createElement('button'); b.className = 'btn ' + cls; b.style.cssText = 'font-size:.74rem;padding:6px 10px;white-space:nowrap'; b.textContent = txt; b.disabled = !!dis; b.onclick = e => { e.stopPropagation(); A.init(); SFX.click(); fn(); }; return b; };
  const lvBar = k => { const I = wInfo(k); return `<span style="color:#7cf;font-size:.72rem">${lvTxt(I, WMAX)} · ${LT('ra.dmg', `+${Math.round(I.lv * TUNE.weapon.per * 100)}% damage`, { N: Math.round(I.lv * TUNE.weapon.per * 100) })}</span>`; };
  if (id === 'kitchen') {
    T.textContent = LT('room.kitchen', '🍳 KITCHEN');
    if (!Save.kitchen) {
      row(`<div><h3>${LT('k.lockT', `🔒 No cook, no kitchen`)}</h3><p>${LT('k.lockP', `Someone is shouting on a rooftop in <b>stage 1-${TUNE.kitchen.unlockStage}</b>. Rumour says he's a chef. Rescue him and the kitchen is yours, free: a hot meal once a day, <b>+25% max health</b> for your next run.`, {STAGE: TUNE.kitchen.unlockStage})}</p></div>`);
    } else {
      const today = new Date().toDateString(), can = Save.mealDay !== today && !Save.mealReady;
      const mi = Math.floor(Date.now() / 86400000) % MEALS.length, meal = LT('meal.' + (mi + 1), MEALS[mi]);
      if (!can && ADS && Save.adMealDay !== today) { const r2 = row(`<div><h3>${LT('k.secondsT', `Seconds?`)}</h3><p>${LT('k.secondsP', `Watch a short ad and cook one more meal today.`)}</p></div>`); const b2 = document.createElement('div'); b2.className = 'bb'; b2.appendChild(btn((Save.vip ? '⭐' : '📺') + ' ' + LT('k.again', 'COOK AGAIN'), 'gold', () => showRewardedAd(() => { Save.adMealDay = today; Save.mealReady = true; Save.meals = (Save.meals || 0) + 1; G.cookT = 240; foodAdd(FOOD.meal); saveGame(); $('baseScreen').classList.remove('hidden'); showOnly(null); banner(LT('k.wellFed', 'WELL FED'), LT('k.wellFedP', 'Next run: +25% max health')); openRoom('kitchen'); }))); r2.appendChild(b2); } // v53: second meal (after an ad) is offered as soon as today's first meal is cooked
      const r = row(`<div><h3>${Save.rocco ? LT('k.roccoCooks', '👨‍🍳 Rocco cooks: ' + meal, { MEAL: meal }) : LT('k.today', 'Today: ' + meal, { MEAL: meal })}</h3><p>${Save.mealReady ? LT('k.eaten', '✅ Meal eaten! Your next run starts with +25% max health.') : can ? LT('k.cookP', 'Cook a hot meal: +' + FOOD.meal + ' 🍖 food, and your next run starts with +25% max health.', { FOOD: FOOD.meal }) : LT('k.done', 'Already cooked today. Come back tomorrow, chef.')}</p></div>`, 'special'); const bb = document.createElement('div'); bb.className = 'bb'; bb.appendChild(btn(LT('k.cook', '🍲 COOK · +' + FOOD.meal + ' 🍖', { FOOD: FOOD.meal }), 'gold', () => { missionEvent('cook'); Save.mealDay = today; Save.mealReady = true; Save.meals = (Save.meals || 0) + 1; G.cookT = 240; foodAdd(FOOD.meal); saveGame(); sfx('sizzle', () => A.noise(1.4, 0.12, 'highpass', 2500)); banner(LT('k.wellFed', 'WELL FED'), LT('k.wellFedP', 'Next run: +25% max health')); openRoom('kitchen'); }, !can)); r.appendChild(bb);
    }
    if (Save.sandBag) { const r4 = row(`<div><h3>${LT('k.sandT', `🥪 Sandwiches: ${Save.sandBag}`, {N: Save.sandBag})}</h3><p>${LT('k.sandP', `Found in the streets. Slightly squashed. Eat one: +${TUNE.sandwich.food} 🍖 food.`, {FOOD: TUNE.sandwich.food})}</p></div>`); const b4 = document.createElement('div'); b4.className = 'bb'; b4.appendChild(btn(LT('k.eat', '🥪 EAT · +' + TUNE.sandwich.food + ' 🍖', { FOOD: TUNE.sandwich.food }), 'gold', () => { Save.sandBag--; foodAdd(TUNE.sandwich.food); saveGame(); SFX.heal(); refreshBaseTop(); banner(LT('k.nom', '🥪 NOM'), '+' + TUNE.sandwich.food + ' 🍖'); openRoom('kitchen'); })); r4.appendChild(b4); } // v53: found sandwiches, also before the kitchen is unlocked
  } else if (id === 'dig2') {
    T.textContent = LT('room.lab', '🧪 LAB');
    if (!labOpen()) row(`<div><h3>${LT('lab.lockT', `🔒 Lab locked`)}</h3><p>${LT('lab.lockP', `Clear <b>stage 1-${TUNE.lab.unlockStage}</b> and Dr. Aris sets up her lab down here. Then research small upgrades, tier by tier.`, {STAGE: TUNE.lab.unlockStage})}</p></div>`);
    else if (!labPaid()) { const c = TUNE.labCost, r = row(`<div><h3>${LT('lab.openT', `🧪 Open the Lab`)}</h3><p>${LT('lab.openP', `Dr. Aris needs equipment before any research can start. Pay once, research forever.`)}</p></div>`, 'special'), bb = document.createElement('div'); bb.className = 'bb'; bb.appendChild(btn(LT('lab.openB', '🔓 OPEN · ' + c + ' 🩸', { COST: c }), 'gold', () => { if (Save.blood < c) { SFX.buzz(); banner(LT('lab.noBlood', '🩸 NOT ENOUGH BLOOD'), LT('lab.noBloodP', c + ' 🩸 to open the Lab', { COST: c })); return; } Save.blood -= c; Save.labPaid = true; Save.labBuilt = true; saveGame(); SFX.heal(); refreshBaseTop(); banner(LT('lab.opened', '🧪 LAB OPEN'), LT('lab.openedP', 'Dr. Aris: "Finally. Science!"')); openRoom('dig2'); })); r.appendChild(bb); } // v50
    else { Save.labBuilt = true; for (const R of LAB_RES) { const LK = { autorepair: 'repair', catlab: 'cat' }[R[0]] || R[0], [rid, ic, nm0, ds0, tiers] = R, nm = LT('lab.' + LK, nm0), ds = LT('lab.' + LK + 'P', ds0), lv = labLv(rid), maxed = lv >= tiers, cost = labCost(R), r = row(`<div><h3>${ic} ${nm} <span style="color:#888;font-size:.72rem">${LT('lab.tier', `Tier ${lv}/${tiers}`, {N: lv, MAX: tiers})}</span></h3><p>${ds}</p><div class="pips">${Array.from({ length: tiers }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div>`, maxed ? '' : 'special'); const bb = document.createElement('div'); bb.className = 'bb'; bb.appendChild(btn(maxed ? LT('lab.max', 'MAX') : `🔬 ${cost} 🩸`, maxed ? '' : 'gold', () => { if (maxed || Save.blood < cost) { SFX.buzz(); return; } Save.blood -= cost; Save.lab = Save.lab || {}; Save.lab[rid] = lv + 1; saveGame(); refreshBaseTop(); SFX.heal(); banner(LT('lab.done', 'RESEARCH DONE'), LT('lab.doneP', `${nm} · tier ${lv + 1}`, { NAME: nm, N: lv + 1 })); openRoom('dig2'); }, maxed || Save.blood < cost)); r.appendChild(bb); } }
  } else if (id === 'dig1') {
    T.textContent = LT('room.rock', '⛏️ UNDUG ROCK');
    row(`<div><h3>${LT('rock.T', `${id === 'dig2' ? 'A small lab' : 'A workshop'}… one day`)}</h3><p>${LT('rock.P', `Still solid rock. ${id === 'dig2' ? 'Dr. Aris has big plans for a lab down here.' : 'Ben wants a workshop to build turrets.'} Coming in a future update.`)}</p></div>`);
  } else if (id === 'armory') {
    T.textContent = LT('room.armory', '🗡️ ARMORY'); P.classList.add('wide'); $('roomClose').style.display = 'none';
    const g = document.createElement('div'); g.className = 'agrid'; B.appendChild(g);
    const card = (key, icon, name, desc, how, lvl, act, xk) => { const c = document.createElement('div'); c.className = 'acard' + (act && act.eq ? ' eq' : '') + (lvl === null ? ' lock' : ''); const src = wIconSrc(key);
      c.onclick = e => { if (e.target.closest('button')) return; SFX.click(); armBubble(c, lvl === null ? '🔒 ' + how : wNextTxt(xk)); };
      c.innerHTML = `<div class="ah">${src ? `<img src="${src}" alt="">` : `<span class="ai">${icon}</span>`}<div><h4>${name}</h4>${lvl !== null ? `<span class="lv">Lv ${lvl}/${WMAX}</span>` : '<span class="lv">🔒</span>'}</div></div><div>${desc}</div><div class="how">${how}</div>`;
      if (act) c.appendChild(btn(act.t, act.cls || 'sec', act.fn, act.dis)); g.appendChild(c); };
    for (const h of ['maya', 'ben', 'aris', 'chloe', 'leo']) { const H = HEROES[h]; if (!H) continue; const [nm, ds] = LT('w.' + h, H.atk).split(' · '), own = h !== 'leo' || !!Save.leo; card(SIG_ICON[h], '⚔', nm, ds || '', h === 'leo' ? LT('arm.leo', 'Leo\'s own · rescue Leo') : LT('arm.own', `${H.name}'s own weapon`, { HERO: H.name }), own ? wLevel(h) : null, null, h); }
    for (const w of WPN_ORDER) { const W = WEAPONS[w], owned = Save.weapons[w], unlocked = wUnl(w);
      card(w, W.icon, wName(w), wDesc(w), owned ? LT('arm.second', '2nd weapon for any hero') : unlocked ? LT('arm.buy', `Buy for ${W.cost} 🩸`, { COST: W.cost }) : LT('arm.raid', `Survive raid ${W.raid}, then ${W.cost} 🩸`, { N: W.raid, COST: W.cost }), owned ? wLevel(w) : null,
        !unlocked ? null : !owned ? { t: W.cost + ' 🩸', cls: 'gold', dis: Save.blood < W.cost, fn: () => { if (Save.blood >= W.cost) { Save.blood -= W.cost; Save.weapons[w] = true; Save.equip = w; saveGame(); SFX.heal(); refreshBaseTop(); openRoom('armory'); } } }
        : { t: Save.equip === w ? LT('arm.equipped', '✓ EQUIPPED') : LT('arm.equip', 'EQUIP'), cls: Save.equip === w ? 'green' : 'sec', eq: Save.equip === w, fn: () => { Save.equip = Save.equip === w ? null : w; saveGame(); openRoom('armory'); } }, w); }
    const n = document.createElement('p'); n.className = 'muted'; n.style.cssText = 'margin-top:2px;font-size:.6rem;line-height:1'; n.textContent = LT('arm.note', 'Weapons level up by killing · tap one to see kills left.'); B.appendChild(n);
  } else if (id === 'lounge') {
    T.textContent = LT('room.lounge', '📺 LOUNGE');
    const fresh = Save.movieDay !== new Date().toDateString();
    const r = row(`<div><h3>${LT('lo.movieT', `Movie night`)}</h3><p>${fresh ? LT('lo.movieP', 'Kick back with a terrible zombie B-movie. First movie of the day: +25 🩸') : LT('lo.movieP2', 'Already had your movie bonus today. Watch again anyway?')}</p></div>`, 'special'); const bb = document.createElement('div'); bb.className = 'bb'; bb.appendChild(btn(LT('lo.random', '🎲 RANDOM'), 'gold', () => startMovie())); r.appendChild(bb);
    const wd = Save.watched || {}, ml = document.createElement('div'); ml.className = 'mlist'; MOVIES.forEach((m, mi) => { const b2 = document.createElement('button'); b2.className = 'mbtn' + (wd[mi] ? ' seen' : ''); b2.innerHTML = (wd[mi] ? '✓ ' : '🎬 ') + m.title; b2.onclick = e => { e.stopPropagation(); SFX.click(); startMovie(mi); }; ml.appendChild(b2); }); B.appendChild(ml);
    const note = document.createElement('p'); note.className = 'muted'; note.style.fontSize = '.65rem'; note.textContent = Save.movieBuff ? LT('lo.buff', '🎬 Movie Buff · you\'ve seen them all') : LT('lo.watched', `Watched ${Object.keys(wd).length}/${MOVIES.length} · see all 10 for +100 🩸`, { N: Object.keys(wd).length, MAX: MOVIES.length }); B.appendChild(note);
    const yh = document.createElement('h3'); yh.style.cssText = 'margin:10px 0 4px;font-size:.9rem;color:#ffcc33'; yh.textContent = LT('lo.yours', '🎞 YOUR MOVIES'); B.appendChild(yh);
    if (!CLIPS.length) { const e = document.createElement('p'); e.className = 'muted'; e.style.fontSize = '.7rem'; e.textContent = LT('lo.none', 'Nothing filmed yet. Your first kill, boss fights, huge combos and close escapes get turned into movies here.'); B.appendChild(e); }
    else { const cl = document.createElement('div'); cl.className = 'mlist'; CLIPS.slice().reverse().forEach(c => { const b3 = document.createElement('button'); b3.className = 'mbtn'; b3.innerHTML = '🎞 ' + c.title + ` <small style="opacity:.6">· ${c.date}</small>`; b3.onclick = e => { e.stopPropagation(); SFX.click(); startClip(c.id); }; const row3 = document.createElement('div'); row3.style.cssText = 'display:flex;gap:4px'; b3.style.flex = '1'; row3.appendChild(b3); if (canRecordClips()) { const sh = document.createElement('button'); sh.className = 'mbtn'; sh.textContent = '📤'; sh.title = LT('lo.share', 'Make a video to share'); sh.style.flex = '0 0 auto'; sh.onclick = e => { e.stopPropagation(); SFX.click(); shareClip(c.id); }; row3.appendChild(sh); } cl.appendChild(row3); }); B.appendChild(cl); }
    const q = document.createElement('p'); q.className = 'muted'; q.style.marginTop = '6px'; q.textContent = LT('lo.quiet', 'The rain outside, a warm lamp, a sleeping cat. For a moment, no zombies.'); B.appendChild(q);
  } else if (id === 'range') {
    T.textContent = LT('room.range', '🎯 TRAINING RANGE');
    const r = row(`<div><h3>${LT('ra.T', `Target practice · 45s`)}</h3><p>${LT('ra.P', `Hit pop-up targets outside the walls. Trains the weapon in your hands and your hero. Up to ${TUNE.daily.trainXpCap} weapon XP per day.`, { CAP: TUNE.daily.trainXpCap }).replace(/\.$/, '')}${Save.trDay === DAY() ? ` · ${LT('ra.left', `${Math.max(0, TUNE.daily.trainXpCap - (Save.trXp || 0))} left today`, { N: Math.max(0, TUNE.daily.trainXpCap - (Save.trXp || 0)) })}` : ''}${Cfg.lang === 'th' ? '' : '.'}</p></div>`, 'special'); const bb = document.createElement('div'); bb.className = 'bb'; bb.appendChild(btn(LT('ra.start', 'START'), 'gold', () => { pendingMode = 'training'; $('baseScreen').classList.add('hidden'); openHeroes(); })); r.appendChild(bb);
    if (Save.tut2) { const r3 = row(`<div><h3>${LT('ra.tutT', `🎓 Replay the tutorial`)}</h3><p>${LT('ra.tutP', `Stage 1-1 with Maya, fewer zombies, no reward. Forgot which thumb does what? No shame.`)}</p></div>`); const b3 = document.createElement('div'); b3.className = 'bb'; b3.appendChild(btn(LT('ra.play', '🎓 PLAY'), 'sec', replayTutBase)); r3.appendChild(b3); } // v52
    for (const id2 of HERO_ORDER) row(`<div><h3 style="color:#ddd">${HEROES[id2].name}'s ${HEROES[id2].atk.split(' ·')[0].split(':')[0]}</h3>${lvBar(id2)}</div>`);
    for (const w of WPN_ORDER) if (Save.weapons[w]) row(`<div><h3 style="color:#ddd">${WEAPONS[w].icon} ${wName(w)}</h3>${lvBar(w)}</div>`);
  } else if (id === 'toilet') {
    T.textContent = LT('room.wc', '🚽 WC');
    const r = row(`<div><h3>${LT('wc.T', `Use the toilet`)}</h3><p>${Save.relieved ? LT('wc.P2', 'You\'re already relieved. Go kill some zombies.') : LT('wc.P', 'Start your next mission relieved: +12% speed for 60 seconds.')}</p>${toiletLine ? `<p style="color:#9cf;margin-top:4px">“${trLine(toiletLine)}”</p>` : ''}</div>`, 'special'); const bb = document.createElement('div'); bb.className = 'bb';
    bb.appendChild(btn(LT('wc.go', '🚽 GO'), 'gold', () => { if (Save.relieved) { SFX.buzz(); return; } Save.relieved = true; Save.washed = false; saveGame(); flushT = 120; toiletLine = TOILET_LINES[randi(0, TOILET_LINES.length - 1)]; sfx('flush', () => { const T0 = A.ctx.currentTime; if (Math.random() < 0.8) { flushSfx(); return; } if (Math.random() < 0.3) { A.tone(95, 'sawtooth', 0.32, 0.07, 62); A.tone(80, 'square', 0.2, 0.03, 55, 0.14); } else for (let k = 0; k < 20; k++) A.noise(0.13, 0.04 + Math.random() * 0.03, 'bandpass', 2300 + Math.random() * 1300, T0 + k * 0.07); A.noise(1.6, 0.3, 'bandpass', 700, T0 + 1.6); A.tone(220, 'sine', 1.4, 0.05, 60, 1.6); }); setTimeout(() => roomOpen === 'toilet' && openRoom('toilet'), 1200); }, Save.relieved)); r.appendChild(bb);
    if (Save.relieved) { const r2 = row(`<div><h3>${LT('wc.washT', `🧼 Wash your hands`)}</h3><p>${Save.washed ? LT('wc.washP2', 'Squeaky clean. Your next mission starts with +10% special charge.') : LT('wc.washP', 'Don\'t be that survivor. Clean hands: +10% special charge next mission.')}</p></div>`, Save.washed ? '' : 'special'); const b2 = document.createElement('div'); b2.className = 'bb';
      b2.appendChild(btn(Save.washed ? LT('wc.clean', '✓ CLEAN') : LT('wc.wash', '🧼 WASH'), 'gold', () => { if (!Save.washed) Save.washes = (Save.washes || 0) + 1; Save.washed = true; saveGame(); washT = 200; toiletLine = pick(WASH_LINES); sfx('wash', () => { const T0 = A.ctx.currentTime; for (let k = 0; k < 14; k++) A.noise(0.35, 0.07 + Math.random() * 0.04, 'lowpass', 1500 + Math.random() * 900, T0 + k * 0.16); for (let k = 0; k < 5; k++) A.tone(900 + Math.random() * 700, 'sine', 0.06, 0.02, 1600 + Math.random() * 600, 0.3 + k * 0.4); }); closeRoom(); banner(LT('wc.cleanBanner', '🧼 SQUEAKY CLEAN'), trLine(toiletLine)); }, Save.washed)); r2.appendChild(b2); }
  } else if (id === 'defense') {
    T.textContent = LT('room.def', '🛡 DEFENSES');
    const next = WPN_ORDER.find(w => WEAPONS[w].raid === Save.raids + 1), nextW = WPN_ORDER.find(w => WEAPONS[w].raid > Save.raids && !wUnl(w)); // v53
    { const dr = document.createElement('div'); dr.className = 'defDiff'; dr.innerHTML = '<span>' + LT('def.diff', 'Raid difficulty:') + '</span>' + ['EASY', 'MEDIUM', 'HARD'].map((n, i) => `<button class="${(Save.defDiff || 0) === i ? 'on' : ''}" data-d="${i}">${LT('def.' + n.toLowerCase(), n)}${i ? ' · 🩸×' + [1, 1.5, 2][i] : ''}</button>`).join(''); dr.querySelectorAll('button').forEach(b => b.onclick = () => { SFX.click(); Save.defDiff = +b.dataset.d; saveGame(); openRoom('defense'); }); B.appendChild(dr); }
    const sg = (Save.raids + 1) % 5 === 0; const r0 = row(`<div><h3>${sg ? LT('def.siege', `⚔️ SIEGE Raid ${Save.raids + 1}`, { N: Save.raids + 1 }) : LT('def.raid', `Raid ${Save.raids + 1}`, { N: Save.raids + 1 })}</h3><p>${LT('def.waves', `${['Three', 'Four', 'Five', 'Six'][raidWaves() - 3]} waves attack the Hideout. Protect the generator.`, { WAVES: LT('def.w' + raidWaves(), ['Three', 'Four', 'Five', 'Six'][raidWaves() - 3]) })}${!next && nextW ? ` ${LT('def.more', `${WEAPONS[nextW].raid - Save.raids} more raids to unlock the <b>{WEAPON}</b>.`, { N: WEAPONS[nextW].raid - Save.raids }).replace('{WEAPON}', `<b style="color:#ffcc33">${wName(nextW)}</b>`).replace('<b><b', '<b').replace('</b></b>', '</b>')}` : ''}${next ? ` ${LT('def.unlock', 'Survive to unlock the <b>{WEAPON}</b>.').replace('{WEAPON}', `<b style="color:#ffcc33">${wName(next)}</b>`).replace('<b><b', '<b').replace('</b></b>', '</b>')}` : ` ${LT('def.reward', `Reward: 🩸 ${Math.round((80 + (Save.raids + 1) * 40) * (sg ? 2 : 1) * [1, 1.5, 2][Save.defDiff || 0])}.`, { N: Math.round((80 + (Save.raids + 1) * 40) * (sg ? 2 : 1) * [1, 1.5, 2][Save.defDiff || 0]) }).replace(/\.$/, '')}${sg ? ' ' + LT('def.double', '(double · brutes attack!)') : ''}${Cfg.lang === 'th' ? '' : '.'}`}${Save.raids >= 3 && Save.raids < 6 ? ' ' + LT('def.newZ', 'New zombies join from raid 5.') : ''}</p></div>`, 'special'); const b0 = document.createElement('div'); b0.className = 'bb'; b0.appendChild(btn(LT('def.defend', '🛡 DEFEND'), 'gold', () => { pendingMode = 'raid'; $('baseScreen').classList.add('hidden'); openHeroes(); })); r0.appendChild(b0);
    for (const u of BASE_UP) {
      const lv = Save.base[u.id], maxed = lv >= u.max, cost = baseCost(u), r = row(`<div><h3>${u.icon} ${LT('up.' + u.id, u.name)} <span style="color:#888;font-size:.75rem">${LT('def.lv', `Lv ${lv}/${u.max}`, { N: lv, MAX: u.max })}</span></h3><p>${LT('up.' + u.id + 'P', u.desc, { N: Math.round(TUNE.walls.per * 100) })}</p><div class="pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div>`);
      const bb = document.createElement('div'); bb.className = 'bb'; bb.appendChild(btn(maxed ? 'MAX' : cost + ' 🩸', '', () => { if (Save.blood >= cost && !maxed) { Save.blood -= cost; Save.base[u.id]++; saveGame(); SFX.heal(); refreshBaseTop(); openRoom('defense'); } }, maxed || Save.blood < cost)); r.appendChild(bb);
    }
  }
}
function drawWeaponIcon(w, x, y, s, lit) {
  { const S = SPR.wicons, k = S && S.img && S.s[w]; if (k) { const f = S.f[k[0]], sc = s * 0.62; ctx.save(); if (!lit) ctx.globalAlpha *= 0.22; ctx.drawImage(S.img, f[0], f[1], f[2], f[3], x - f[2] * sc / 2, y - f[3] * sc / 2, f[2] * sc, f[3] * sc); ctx.restore(); return; } }
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const C = c => lit ? c : '#16121a';
  if (w === 'shotgun') { ctx.fillStyle = C('#6a4428'); ctx.fillRect(-22, -3, 14, 7); ctx.fillStyle = C('#2a2a30'); ctx.fillRect(-10, -3, 34, 4); ctx.fillRect(-6, 1, 18, 3); }
  else if (w === 'smg') { ctx.fillStyle = C('#26262c'); ctx.fillRect(-14, -4, 26, 8); ctx.fillRect(-4, 3, 5, 12); ctx.fillRect(12, -2, 9, 3); ctx.fillRect(-20, -2, 7, 5); }
  else if (w === 'flamer') { ctx.fillStyle = C('#a82a20'); ctx.beginPath(); ctx.roundRect(-20, -7, 15, 14, 4); ctx.fill(); ctx.fillStyle = C('#3a3a40'); ctx.fillRect(-5, -2, 28, 4); ctx.fillStyle = C('#ff8833'); ctx.fillRect(22, -2, 3, 4); }
  else { ctx.fillStyle = C('#3a2a1a'); ctx.fillRect(-20, -2, 10, 5); ctx.fillStyle = C('#cfd3d8'); ctx.beginPath(); ctx.moveTo(-10, -3); ctx.lineTo(20, -5); ctx.lineTo(23, 0); ctx.lineTo(-10, 3); ctx.fill(); }
  ctx.restore();
}
function rainWindow(x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, G.bolt > 0 && G.bolt % 6 < 3 ? '#8a90c0' : '#141a30'); g.addColorStop(1, '#0a0c18'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.save(); if (HA.ok) { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); } ctx.fillStyle = '#05060c'; for (let i = 0; i < 4; i++) ctx.fillRect(x + i * w / 4 + hash(i + x) * 6, y + h * 0.55 + hash(i * 3 + x) * h * 0.2, w / 5, h); ctx.restore();
  ctx.strokeStyle = 'rgba(180,190,230,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 12; i++) { const rx = x + ((hash(i * 7 + x) * w + G.time * 0.3) % w), ry = y + ((hash(i * 13) * h + G.time * (3 + hash(i) * 3)) % h); ctx.moveTo(rx, ry); ctx.lineTo(rx - 1, ry + 6); } ctx.stroke();
  ctx.fillStyle = 'rgba(200,210,255,0.08)'; for (let i = 0; i < 5; i++) { const dx = x + hash(i * 9 + x) * w, dy = y + ((hash(i * 4) * h + G.time * 0.2) % h); circle(dx, dy, 1.5); }
  ctx.strokeStyle = '#3a2a24'; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, h); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  ctx.fillStyle = '#4a3a30'; ctx.fillRect(x - 6, y + h, w + 12, 6);
  if (G.state === 'base' && !G.baseDown) (G.winR = G.winR || {})[Math.round(x)] = [x, y, w, h];
  if (x < VW / 2 ? Save.winL : Save.winR) { ctx.fillStyle = 'rgba(150,170,200,0.28)'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 5, y + h - 6); ctx.lineTo(x + w * 0.4, y + 5); ctx.moveTo(x + w * 0.55, y + h - 5); ctx.lineTo(x + w - 5, y + h * 0.35); ctx.stroke(); ctx.strokeStyle = '#3a2a24'; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, w - 4, h - 4); }
}
/* v70: Hideout art. Wall + floor textures repeat to fill any room width; furniture is placed by code from the room's real width.
   Loads only when the Hideout is first opened. Settings > Classic art (Cfg.vecArt) keeps the old drawings. */
const HA = (() => {
  const M = {"up":{"f":[[0,0,369,274,184,274],[371,0,396,292,198,292],[769,0,233,160,116,160],[1004,0,239,122,119,122],[1245,0,132,188,66,188],[1379,0,169,180,84,180],[1550,0,211,193,105,193],[1763,0,216,196,108,196],[0,294,205,148,102,148],[207,294,484,188,242,188],[693,294,103,229,51,229],[798,294,148,222,74,222],[948,294,404,116,202,116],[1354,294,184,141,92,141],[1540,294,161,153,80,153],[0,525,600,114,300,114],[602,525,169,57,84,57],[773,525,564,65,282,65],[1339,525,106,112,53,112],[1447,525,428,190,214,190],[1877,525,139,133,69,133],[0,717,159,178,79,178],[161,717,338,128,169,128],[501,717,161,109,80,109],[664,717,215,88,107,88],[881,717,234,143,117,143],[1117,717,182,330,91,330],[1301,717,184,170,92,170],[1487,717,208,320,104,320],[1697,717,193,156,96,156],[1892,717,106,114,53,114],[0,1049,109,160,54,160],[111,1049,58,134,29,134],[171,1049,195,172,97,172]],"s":{"armory.peg":0,"armory.bench":1,"armory.crate":2,"armory.mat":3,"armory.lamp":4,"armory.cal":5,"lounge.win":6,"lounge.tv":7,"lounge.paper":8,"lounge.sofa":9,"lounge.flamp":10,"lounge.fridge":11,"lounge.rug":12,"lounge.books":13,"lounge.plant":14,"range.sand":15,"range.sand1":16,"range.rail":17,"range.clip":18,"range.chalk":19,"range.sticky":20,"range.lamp":21,"range.ammo":22,"range.ammo2":23,"range.shells":24,"toilet.win":25,"toilet.cist":26,"toilet.mirror":27,"toilet.loo":28,"toilet.sink":29,"toilet.tp":30,"toilet.bin":31,"toilet.bulb":32,"toilet.paper":33},"h":{"lounge.win":[0.1619,0.1343,0.6789,0.7114],"lounge.tv":[0.0916,0.2893,0.6361,0.5562],"toilet.win":[0.12,0.1885,0.7553,0.6038]}},"down":{"f":[[0,0,245,326,122,326],[247,0,165,108,82,108],[414,0,175,219,87,219],[591,0,130,274,65,274],[723,0,199,90,99,90],[924,0,103,144,51,144],[1029,0,270,208,135,208],[1301,0,111,190,55,190],[1414,0,107,190,53,190],[1523,0,238,183,119,183],[1763,0,97,529,48,529],[0,531,673,77,336,77],[675,531,160,184,80,184],[837,531,94,226,47,226],[933,531,206,289,103,289],[1141,531,111,318,55,318],[1254,531,395,216,197,216],[1651,531,285,136,142,136],[0,851,202,206,101,206],[204,851,127,322,63,322],[333,851,132,525,66,525],[467,851,211,184,105,184],[680,851,201,183,100,183],[883,851,141,150,70,150],[1026,851,144,150,72,150],[1172,851,195,125,97,125],[1369,851,105,112,52,112],[1476,851,152,126,76,126],[1630,851,133,353,66,353],[1765,851,131,353,65,353],[0,1378,155,203,77,203],[157,1378,342,209,171,209],[501,1378,178,92,89,92],[681,1378,173,336,86,336],[856,1378,355,150,177,150],[1213,1378,109,173,54,173],[1324,1378,185,170,92,170],[1511,1378,136,162,68,162]],"s":{"kitchen.shelf":0,"kitchen.hood":1,"kitchen.stove":2,"kitchen.fridge":3,"kitchen.win":4,"kitchen.lamp":5,"kitchen.table":6,"kitchen.chairG":7,"kitchen.chairR":8,"kitchen.rack":9,"dig1.post":10,"dig1.beam":11,"dig1.brace":12,"dig1.lantern":13,"dig1.pick":14,"dig1.shovel":15,"dig1.barrow":16,"dig1.rocks":17,"dig2.pipe":18,"dig2.lantern":19,"dig2.ladder":20,"dig2.crateC":21,"dig2.crate":22,"dig2.bucketG":23,"dig2.bucketR":24,"dig2.rubble":25,"dig2.b1":26,"dig2.b2":27,"lab.tank1":28,"lab.tank2":29,"lab.pc":30,"lab.desk":31,"lab.sign":32,"lab.cab":33,"lab.pipe":34,"lab.barrel":35,"lab.covered":36,"lab.web":37},"h":{"lab.tank1":[0.1653,0.2449,0.6736,0.4977],"lab.tank2":[0.1597,0.2465,0.6765,0.5008],"lab.pc":[0.242,0.0705,0.5374,0.2954]}},"wall":{"armory":[482,560,0.686],"lounge":[482,560,0.717],"range":[482,560,0.71],"toilet":[482,560,0.714],"kitchen":[482,560,0.717],"dig":[482,560,0.706],"lab":[482,560,0.706]},"deco":{"f":[[0,0,551,116,275,116],[553,0,158,181,79,181],[713,0,117,103,58,103],[832,0,117,103,58,103],[951,0,117,103,58,103],[1070,0,106,111,53,111],[1178,0,106,109,53,109],[1286,0,139,157,69,157],[1427,0,215,196,107,196],[1644,0,94,118,47,118],[1740,0,78,130,39,130],[1820,0,190,149,95,149],[0,198,138,133,69,133],[140,198,793,136,396,136],[935,198,155,127,77,127],[1092,198,85,88,42,88],[1179,198,129,154,64,154],[1310,198,122,63,61,63],[1434,198,185,122,92,122],[1621,198,40,205,20,205],[1663,198,207,125,103,125],[0,405,196,125,98,125],[198,405,164,152,82,152],[364,405,453,79,226,79],[819,405,72,490,36,490],[893,405,78,491,39,491],[973,405,68,491,34,491],[1043,405,454,68,227,68],[1499,405,232,420,116,420],[1733,405,232,420,116,420],[0,898,233,420,116,420],[235,898,93,111,46,111],[330,898,98,114,49,114],[430,898,101,105,50,105],[533,898,79,116,39,116],[614,898,104,113,52,113],[720,898,102,112,51,112],[824,898,82,109,41,109],[908,898,89,109,44,109],[999,898,88,108,44,108],[1089,898,95,115,47,115]],"s":{"x.bag":0,"x.teddy":1,"x.mugW":2,"x.mugB":3,"x.mugR":4,"x.photo0":5,"x.photo1":6,"x.popcorn":7,"x.blanket":8,"x.candle":9,"x.cactus":10,"x.books":11,"x.beacon":12,"x.bench":13,"x.ear":14,"x.duck":15,"x.brush":16,"x.soap":17,"x.mags":18,"x.saus":19,"x.stew":20,"x.plate":21,"x.bulbB":22,"x.beamS":23,"x.pillarC":24,"x.pillarB":25,"x.post":26,"x.beamW":27,"x.tgt0":28,"x.tgt1":29,"x.tgt2":30,"x.i_armory":31,"x.i_lounge":32,"x.i_range":33,"x.i_toilet":34,"x.i_dig1":35,"x.i_kitchen":36,"x.i_dig2":37,"x.i_down":38,"x.i_up":39,"x.i_def":40},"h":{}}}, I = {}; let st = 0;
  const H = { ok: false };
  H.load = () => { if (st || !M) return; st = 1; const need = ['up', 'down', 'deco'].concat(Object.keys(M.wall).map(k => 'w_' + k)); let n = need.length; H.p = 0;
    need.forEach(k => { const im = new Image(); im.onload = () => { --n; H.p = 1 - n / need.length; if (n === 0) st = 2; }; im.onerror = () => { st = 3; }; im.src = 'sprites/hide/' + k + '.webp?v=1'; I[k] = im; }); };
  H.wait = () => st === 1 && !Cfg.vecArt;
  H.ready = () => Cfg.vecArt || !M || st >= 2;   // v69.4: art loaded (or failed, or Classic art chosen)   // v69.4: new art still loading -> show a dark room, never the classic look for a moment
  H.on = () => { H.load(); H.ok = st === 2 && !Cfg.vecArt; if (H.ok) H.btnIcons(); H.K = Math.min(1, (VW - 28) / 772); return H.ok; };   // K: one scale for furniture and people, so narrow screens show the same room, smaller
  const fr = n => { const p = n.startsWith('x.') ? 'deco' : /^(kitchen|dig|lab)/.test(n) ? 'down' : 'up', i = M[p].s[n]; return i === undefined ? null : [I[p], M[p].f[i], M[p].h[n]]; };
  const SC = new Map();   // each sprite is scaled once to the size it is shown at, then copied 1:1 every frame
  const pic = (n, q, w, h) => { const S = DPR * SCALE, k = n + '|' + Math.round(w * S) + '|' + Math.round(h * S); let c = SC.get(k);
    if (!c) { if (SC.size > 400) SC.clear(); const f = q[1]; c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * S)); c.height = Math.max(1, Math.round(h * S)); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(q[0], f[0], f[1], f[2], f[3], 0, 0, c.width, c.height); SC.set(k, c); }
    return c; };
  H.d = (n, x, y, w, h) => { const q = fr(n); if (!q) return;
    if (w < 0) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(pic(n, q, -w, h), 0, 0, -w, h); ctx.restore(); }
    else ctx.drawImage(pic(n, q, w, h), x, y, w, h); };
  H.sz = (n, w, h) => { const f = fr(n)[1], K = H.K || 1; return w ? [w * K, w * K * f[3] / f[2]] : [h * K * f[2] / f[3], h * K]; };   // sizes are given for a 16:9 screen
  H.b = (n, cx, by, w, h) => { const [W, Hh] = H.sz(n, w, h); H.d(n, cx - W / 2, by - Hh, W, Hh); return [cx - W / 2, by - Hh, W, Hh]; };   // bottom-centre
  H.t = (n, cx, ty, w, h) => { const [W, Hh] = H.sz(n, w, h); H.d(n, cx - W / 2, ty, W, Hh); return [cx - W / 2, ty, W, Hh]; };            // top-centre
  H.f = (n, cx, by, w, h) => { const [W] = H.sz(n, w, h); ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.ellipse(cx, by - 2, W * 0.5, Math.max(3, W * 0.07), 0, 0, Math.PI * 2); ctx.fill(); return H.b(n, cx, by, w, h); };   // standing on the floor, with a contact shadow
  H.sh = (px, py, r) => { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.26, 0, 0, Math.PI * 2); ctx.fill(); };   // soft contact shadow under a person
  H.lean = (n, cx, by, h, ang) => { const [W, Hh] = H.sz(n, null, h); H.sh(cx + Math.sin(ang) * Hh * 0.2, by - 1, W * 0.35); ctx.save(); ctx.translate(cx, by); ctx.rotate(ang); H.d(n, -W / 2, -Hh, W, Hh); ctx.restore(); };   // a tool resting against the wall
  H.pillar = (n, x, y, w, h) => { const q = fr(n); if (!q) return; const f = q[1], cap = f[3] * 0.085, ch = w * cap / f[2];   // caps stay square, the middle repeats
    ctx.drawImage(pic(n + '#t', [q[0], [f[0], f[1], f[2], cap]], w, ch), x, y, w, ch); ctx.drawImage(pic(n + '#b', [q[0], [f[0], f[1] + f[3] - cap, f[2], cap]], w, ch), x, y + h - ch, w, ch);
    const mid = [q[0], [f[0], f[1] + cap, f[2], f[3] - 2 * cap]], mh = w * (f[3] - 2 * cap) / f[2]; ctx.save(); ctx.beginPath(); ctx.rect(x, y + ch, w, h - 2 * ch); ctx.clip(); for (let yy = y + ch; yy < y + h - ch; yy += mh - 0.5) ctx.drawImage(pic(n + '#m', mid, w, mh), x, yy, w, mh); ctx.restore(); };
  H.beam = (n, y, h) => { const q = fr(n), f = q[1], bw = h * f[2] / f[3]; for (let xx = -bw * 0.3; xx < VW; xx += bw - 1) H.d(n, xx, y, bw, h); };
  H.icon = id => { const i = 'x.i_' + id; return M.deco && M.deco.s[i] !== undefined ? i : null; };
  H.ic = (n, cx, cy, s) => { const f = fr(n)[1], k = s / Math.max(f[2], f[3]); H.d(n, cx - f[2] * k / 2, cy - f[3] * k / 2, f[2] * k, f[3] * k); };
  H.divs = down => { const R = baseRooms(), K = H.K;   // painted dividers between the rooms and at both ends
    for (let i = 1; i < R.length; i++) { const x = R[i].x, n = down ? ((R[i].id === 'kitchen' || R[i - 1].id === 'kitchen') ? 'x.pillarB' : 'x.post') : 'x.pillarC'; H.pillar(n, x - 8, WALL_T - 8, 16, FLOOR_B - WALL_T + 8); }
    const e = down ? 'x.post' : 'x.pillarC'; H.pillar(e, 0, WALL_T - 8, 15, FLOOR_B - WALL_T + 8); H.pillar(e, VW - 15, WALL_T - 8, 15, FLOOR_B - WALL_T + 8); };
  // lights: lamps, tanks and lanterns light the wall around them (drawn in the additive light pass)
  H.lightUp = (r, x, w) => { const K = H.K;
    if (r.id === 'armory' && G.haBench) glow(G.haBench[0] + G.haBench[2] / 2, G.haBench[1] + 10, 80 * K, 'rgba(255,210,140,0.16)');
    if (r.id === 'toilet') glow(x + w * 0.12, WALL_T + 30, 70, 'rgba(255,235,190,0.18)'); };
  H.light = r => { const K = H.K, x = r.x, w = r.w, t = G.time;
    if (r.id === 'dig2' && Save.labBuilt) { const p = 0.16 + Math.sin(t * 0.05) * 0.03; for (const vx of [x + 30 * K, x + w - 30 * K]) { glow(vx, FLOOR_Y - 52 * K, 72 * K, `rgba(80,255,150,${p})`); ctx.save(); ctx.translate(vx, FLOOR_Y - 6 + 46 * K); ctx.scale(1, 0.28); glow(0, 0, 80 * K, `rgba(80,255,150,${p * 1.3})`); ctx.restore(); } }
    else if (r.id === 'dig1' || r.id === 'dig2') glow(x + w / 2, WALL_T + 34 * K, 90 * K, 'rgba(255,180,90,0.2)');
    else if (r.id === 'kitchen' && Save.kitchen) glow(x + w * 0.62, WALL_T + 30, 90, 'rgba(255,220,160,0.16)'); };
  H.bulb = (bx, t) => { const on = hash(Math.floor(t / 4)) > 0.05; ctx.fillStyle = '#2a2a2a'; ctx.fillRect(bx - 0.5, WALL_T, 1, 10); ctx.save(); if (!on) ctx.globalAlpha = 0.45; H.t('toilet.bulb', bx, WALL_T + 8, 9); ctx.restore(); };
  // the top buttons get painted icons in place of the emoji
  H.btnIcons = () => { if (H._bi || Cfg.vecArt) return; H._bi = 1; const fix = b => { const t = b.textContent, m = t.match(/^[^\p{L}\p{N}]+/u); if (!m) return; const ic = b.id === 'defBtn' ? 'i_def' : /\u2b06/.test(m[0]) ? 'i_up' : 'i_down';
      b.textContent = ''; const im = document.createElement('img'); im.src = 'sprites/hide/' + ic + '.webp'; im.alt = ''; im.style.cssText = 'height:1.3em;vertical-align:-0.3em;margin-right:.35em'; b.appendChild(im); b.appendChild(document.createTextNode(t.slice(m[0].length))); };
    for (const id of ['downBtn', 'defBtn']) { const b = $(id); if (!b) continue; fix(b); new MutationObserver(() => fix(b)).observe(b, { childList: true, characterData: true, subtree: true }); } };
  H.dT = () => Math.round((1 - H.K) * 40);   // how much lower the ceiling sits on narrower screens
  H.c = (n, cx, cy, w, h) => { const [W, Hh] = H.sz(n, w, h); H.d(n, cx - W / 2, cy - Hh / 2, W, Hh); return [cx - W / 2, cy - Hh / 2, W, Hh]; };
  H.hole = (n, x, y, w, h) => { const q = fr(n); if (!q || !q[2]) return; const o = q[2], W = w / o[2], Hh = h / o[3]; H.d(n, x - o[0] * W, y - o[1] * Hh, W, Hh); };   // frame drawn around a see-through spot
  H.holeAt = (n, cx, by, w) => { const q = fr(n), o = q[2], [W, Hh] = H.sz(n, w); const x0 = cx - W / 2, y0 = by - Hh; H.d(n, x0, y0, W, Hh); return [x0 + o[0] * W, y0 + o[1] * Hh, o[2] * W, o[3] * Hh]; };
  const WC = {};   // each room's textures are drawn once into a picture of the room's size, then reused every frame
  H.wall = (k, x, w, dim) => { const S = DPR * SCALE, key = [k, x, w, dim, S, FLOOR_Y, FLOOR_B].join('|'), RH = FLOOR_B - WALL_T; let c = WC[k + (dim || '')];
    if (!c || c.key !== key) { const im = I['w_' + k], [tw, th, seam] = M.wall[k]; const wh = FLOOR_Y - WALL_T, fh = FLOOR_B - FLOOR_Y, sy = th * seam, dw = tw * wh / sy;
      c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(RH * S); c.key = key; const g = c.getContext('2d'); g.scale(S, S);
      for (let tx = Math.floor(x / dw) * dw; tx < x + w; tx += dw) { g.drawImage(im, 0, 0, tw, sy, tx - x, 0, dw + 0.6, wh); g.drawImage(im, 0, sy, tw, th - sy, tx - x, wh, dw + 0.6, fh); }
      g.fillStyle = `rgba(0,0,0,${dim || 0.12})`; g.fillRect(0, 0, w, RH);
      const fg = g.createLinearGradient(0, wh, 0, wh + 26); fg.addColorStop(0, 'rgba(0,0,0,0.4)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fg; g.fillRect(0, wh, w, 26);
      WC[k + (dim || '')] = c; }
    ctx.drawImage(c, x, WALL_T, w, RH); };
  // mine frame for the dug tunnels: two posts, a beam, two braces, a lantern
  H.mine = (x, w, lan, noRB) => { const pw = 20, ph = FLOOR_Y + 18 - WALL_T;
    H.d('dig1.post', x + 2, WALL_T, pw, ph); H.d('dig1.post', x + w - pw - 2, WALL_T, pw, ph); H.d('dig1.beam', x, WALL_T, w, 20);
    H.d('dig1.brace', x + pw, WALL_T + 14, 34, 38); if (!noRB) H.d('dig1.brace', x + w - pw, WALL_T + 14, -34, 38);
    H.t(lan, x + w / 2, WALL_T + 10, 26); };
  // lounge: TV fits between the window and the BRAINS sign; floor row fridge · lamp · sofa · bookshelf · plant never overlap
  H.lounge = (x, w) => { const K = H.K, ww = Math.min(64, w * 0.2), wR = x + 16 + ww * 1.24, sL = x + w - 70, span = sL - wR - 6, W = Math.min(104 * K, span), tw = W * 0.636, th = tw * 0.56, ty = 142;
    const tvX = wR + 3 + (span - W) / 2 + 0.41 * W, tvB = ty + th + 0.155 * th / 0.556;
    return H.L = { ww, tvX, tw, th, ty, tvB, W, fx: x + w * 0.108, bx: x + w * 0.35, lx: x + w * 0.53, px: x + w - 32 * K, sC: x + w * 0.74, sW: 148 * K}; };
  // upstairs: textures first; the rest is drawn in place by renderBase
  H.up = (r, x, w, t) => { H.wall(r.id, x, w); if (r.id === 'lounge') H.lounge(x, w);
    if (r.id === 'range') { H.d('range.rail', x + w * 0.08, 110, w * 0.84, 18);  } };
  H.upF = (r, x, w, t) => {   // in front of the furniture, behind the people
    if (r.id === 'range') { H.f('range.ammo2', x + w - 30 * H.K, FLOOR_Y + 86, 48); H.c('range.shells', x + w * 0.3, FLOOR_Y + 102, 22); }
    else if (r.id === 'toilet') { H.f('toilet.bin', x + w - 14 * H.K, FLOOR_Y + 46, null, 32); H.c('toilet.tp', x + w * 0.32 + 34 * H.K, FLOOR_Y + 24 - 44 * H.K, 19); } };
  return H;
})();
setTimeout(() => { try { HA.load(); } catch (e) { } }, 2500);   // v69.4: fetch the Hideout art in the background soon after start, so the Hideout opens with it ready

function renderBase() {
  if (!HA.on() && HA.wait()) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#050304'; ctx.fillRect(0, 0, canvas.width, canvas.height); return; }
  G.time++; if (G.bolt > 0) G.bolt--; if (G.thunderT > 0 && --G.thunderT === 0) SFX.thunder(); if (--G.nextBolt <= 0) { G.nextBolt = randi(900, 2000); G.bolt = 26; G.thunderT = randi(30, 70); }
  if (flushT > 0) flushT--; if (washT > 0) washT--;
  ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, DPR * SCALE * (G.baseOff || 0));
  ctx.fillStyle = '#060409'; ctx.fillRect(0, 0, VW, VIEW_H);
  const rooms = baseRooms(), t = G.time;
  // ceiling & beams
  ctx.fillStyle = '#1a1214'; ctx.fillRect(0, 34, VW, WALL_T - 34); ctx.fillStyle = '#2a1e1a'; for (let x = 0; x < VW; x += 70) ctx.fillRect(x, 34, 10, WALL_T - 34);
  if (HA.ok) { const dT = HA.dT(); ctx.fillStyle = '#1a1214'; ctx.fillRect(0, WALL_T - 6, VW, dT + 6); HA.beam('x.beamS', WALL_T - 13 + dT, 15); } else { ctx.fillStyle = '#3a2a22'; ctx.fillRect(0, WALL_T - 6, VW, 6); }
  for (const r of rooms) {
    const x = r.x, w = r.w, cx = x + w / 2; G.curRoom = [x, w];
    // back wall
    const wallCol = { armory: '#262a32', lounge: '#4a2a26', range: '#1e2a24', toilet: '#4a565a' }[r.id];
    ctx.fillStyle = wallCol; ctx.fillRect(x, WALL_T, w, FLOOR_Y - WALL_T);
    if (r.id === 'lounge') { ctx.fillStyle = 'rgba(0,0,0,0.14)'; for (let yy = WALL_T + 8; yy < FLOOR_Y; yy += 16) for (let xx = x + ((yy / 16) % 2) * 14; xx < x + w; xx += 28) ctx.fillRect(xx, yy, 24, 1.5); ctx.fillStyle = '#3a201c'; ctx.fillRect(x, FLOOR_Y - 34, w, 34); ctx.fillStyle = '#5a3428'; ctx.fillRect(x, FLOOR_Y - 36, w, 3); }
    if (r.id === 'toilet') { ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1; ctx.beginPath(); for (let yy = WALL_T + 120; yy < FLOOR_Y; yy += 14) { ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); } for (let xx = x; xx < x + w; xx += 14) { ctx.moveTo(xx, WALL_T + 120); ctx.lineTo(xx, FLOOR_Y); } ctx.stroke(); ctx.fillStyle = '#6a7478'; ctx.fillRect(x, WALL_T + 116, w, 4); }
    if (r.id === 'armory' || r.id === 'range') { ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let yy = WALL_T + 30; yy < FLOOR_Y; yy += 30) ctx.fillRect(x, yy, w, 1.5); for (let xx = x + 40; xx < x + w; xx += 60) ctx.fillRect(xx, WALL_T, 1.5, FLOOR_Y - WALL_T); }
    // floor
    const fc = { armory: '#2a2420', lounge: '#4a3220', range: '#2a2a2c', toilet: '#3a4044' }[r.id];
    ctx.fillStyle = fc; ctx.fillRect(x, FLOOR_Y, w, FLOOR_B - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1; ctx.beginPath();
    if (r.id === 'lounge' || r.id === 'armory') for (let yy = FLOOR_Y + 12; yy < FLOOR_B; yy += 14) { ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); for (let xx = x + ((yy / 14) % 3) * 30; xx < x + w; xx += 90) { ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 14); } }
    else if (r.id === 'toilet') for (let yy = FLOOR_Y; yy < FLOOR_B; yy += 18) { ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); for (let xx = x; xx < x + w; xx += 18) { ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 18); } }
    else for (let k = 1; k < 4; k++) { ctx.moveTo(x + w * k / 4, FLOOR_Y); ctx.lineTo(x + w * k / 4 + (k - 2) * 20, FLOOR_B); }
    ctx.stroke();
    const fg = ctx.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 30); fg.addColorStop(0, 'rgba(0,0,0,0.5)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = fg; ctx.fillRect(x, FLOOR_Y, w, 30);
    if (HA.ok) HA.up(r, x, w, t);
    // room contents
    if (r.id === 'armory') {
      const bx = x + 12, bw = w - 24; if (HA.ok) HA.d('armory.peg', bx - 4, 100, bw + 8, 128); else { ctx.fillStyle = '#5a4630'; ctx.fillRect(bx, 104, bw, 120); ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let yy = 112; yy < 222; yy += 10) for (let xx = bx + 6; xx < bx + bw; xx += 10) ctx.fillRect(xx, yy, 2, 2); }
      WPN_ORDER.forEach((wp, i) => { const ix = bx + bw * (i % 2 ? 0.72 : 0.28), iy = 128 + Math.floor(i / 2) * (WPN_ORDER.length > 4 ? 38 : 56), own = Save.weapons[wp]; drawWeaponIcon(wp, ix, iy, Math.min(1.4, bw / 110) * (WPN_ORDER.length > 4 ? 0.8 : 1), own); if (!own) { ctx.fillStyle = wUnl(wp) ? '#ffcc33' : '#666'; ctx.font = '11px Barlow, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(wUnl(wp) ? '🩸' : '🔒', ix, iy + (WPN_ORDER.length > 4 ? 16 : 22)); ctx.textAlign = 'left'; } else if (Save.equip === wp) { ctx.strokeStyle = '#33ff77'; ctx.lineWidth = 1.5; ctx.strokeRect(ix - 28, iy - 18, 56, 36); } });
      if (HA.ok) { G.haBench = HA.f('armory.bench', x + w * 0.4, FLOOR_Y + 58, null, 70); HA.f('armory.crate', x + 32, FLOOR_Y + 102, 48); } else {
      box(x + 10, FLOOR_Y + 18, w - 20, 22, 34, '#6a4a2c', '#4a3018'); ctx.fillStyle = '#8a8a90'; ctx.fillRect(x + 22, FLOOR_Y - 20, 18, 6); ctx.fillStyle = '#c03030'; ctx.fillRect(x + w - 50, FLOOR_Y - 22, 24, 8);
      box(x + 14, FLOOR_Y + 70, 40, 26, 24, '#4a5a3a', '#34422a'); ctx.fillStyle = '#ddd'; ctx.font = 'bold 6px Barlow, sans-serif'; ctx.fillText('AMMO', x + 22, FLOOR_Y + 90, 26); }
      if (HA.ok) HA.t('x.beacon', cx, WALL_T + 1, 20); else { ctx.fillStyle = '#222'; ctx.fillRect(cx - 1, WALL_T, 2, 14); ctx.fillStyle = '#c02020'; ctx.beginPath(); ctx.moveTo(cx - 10, WALL_T + 22); ctx.lineTo(cx + 10, WALL_T + 22); ctx.lineTo(cx + 5, WALL_T + 14); ctx.lineTo(cx - 5, WALL_T + 14); ctx.fill(); }
    } else if (r.id === 'lounge') {
      rainWindow(x + 16, 108, Math.min(64, w * 0.2), 84); if (HA.ok) HA.hole('lounge.win', x + 16, 108, Math.min(64, w * 0.2), 84);
      const tvx = x + w * 0.58, [tvX, tw, th, ty] = HA.ok ? [HA.L.tvX, HA.L.tw, HA.L.th, HA.L.ty] : [tvx, Math.min(170, w * 0.46), Math.min(170, w * 0.46) * 0.56, 112]; ctx.fillStyle = '#0c0c0e'; ctx.fillRect(tvX - tw / 2 - 5, ty - 5, tw + 10, th + 10);
      const fl = 0.75 + hash(Math.floor(t / 3)) * 0.25; ctx.fillStyle = `rgb(${Math.round(70 * fl)},${Math.round(80 * fl)},${Math.round(110 * fl)})`; ctx.fillRect(tvX - tw / 2, ty, tw, th);
      ctx.save(); ctx.beginPath(); ctx.rect(tvX - tw / 2, ty, tw, th); ctx.clip(); ctx.fillStyle = '#d8dce8'; circle(tvX + tw * 0.3, ty + th * 0.25, th * 0.13); ctx.fillStyle = '#1a1e2a';
      for (let i = 0; i < 4; i++) { const gx = tvX - tw / 2 + i * tw / 4 + 10; ctx.fillRect(gx, ty + th * 0.68, 8, th * 0.32); ctx.beginPath(); ctx.arc(gx + 4, ty + th * 0.68, 4, Math.PI, 0); ctx.fill(); }
      const zx = tvX - tw / 2 + ((t * 0.25) % (tw + 40)) - 20; ctx.fillRect(zx, ty + th * 0.48, 6, th * 0.4); circle(zx + 4, ty + th * 0.46, 4); ctx.fillRect(zx + 5, ty + th * 0.55, 9, 2.5);
      for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${hash(i + t) * 0.15})`; ctx.fillRect(tvX - tw / 2 + hash(i * 3 + t) * tw, ty + hash(i * 7 + t) * th, 1.5, 1.5); }
      ctx.restore(); if (HA.ok) HA.hole('lounge.tv', tvX - tw / 2, ty, tw, th); else { ctx.fillStyle = '#222'; ctx.fillRect(tvX - 20, ty + th + 5, 40, 6); }
      { const px = x + w - (HA.ok ? 62 : 50), pw = 46; if (HA.ok) HA.d('toilet.paper', px - 7, 98, pw + 14, 84); else { ctx.fillStyle = '#e8dcb8'; ctx.fillRect(px, 104, pw, 74); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(px + pw, 106, 2, 74); ctx.fillStyle = '#c03030'; circle(px + pw / 2, 107, 2.5); } ctx.fillStyle = '#9a1818'; ctx.textAlign = 'center'; ctx.font = 'bold 15px Bebas Neue, Impact, sans-serif'; ctx.fillText('BRAINS', px + pw / 2, 126, pw - 4); ctx.font = 'bold 11px Bebas Neue, Impact, sans-serif'; ctx.fillText('AT', px + pw / 2, 139, pw - 4); ctx.font = 'bold 12px Bebas Neue, Impact, sans-serif'; ctx.fillText('BREAKFAST', px + pw / 2, 153, pw - 4); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(px + pw / 2 - 8, 158, 16, 14); ctx.fillStyle = '#e8dcb8'; ctx.fillRect(px + pw / 2 - 5, 162, 3, 3); ctx.fillRect(px + pw / 2 + 2, 162, 3, 3); ctx.textAlign = 'left'; }
      ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, 92); ctx.quadraticCurveTo(x + w * 0.25, 110, x + w * 0.5, 92); ctx.quadraticCurveTo(x + w * 0.75, 110, x + w, 92); ctx.stroke();
      // rug, couch, lamp, plant, fridge, cat
      if (HA.ok) HA.c('lounge.rug', x + w * 0.6, FLOOR_Y + 80, Math.min(w * 0.8, 190 * HA.K) / HA.K); else { ctx.fillStyle = '#6a2a2a'; ctx.beginPath(); ctx.ellipse(tvx, FLOOR_Y + 70, w * 0.32, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(tvx, FLOOR_Y + 70, w * 0.27, 24, 0, 0, Math.PI * 2); ctx.stroke(); }
      const cw2 = HA.ok ? HA.L.sW - 28 : Math.min(150, w * 0.42), cy2 = HA.ok ? FLOOR_Y + 24 : FLOOR_Y + 62; if (HA.ok) { HA.f('lounge.flamp', HA.L.lx, FLOOR_Y + 26, null, 106); HA.f('lounge.fridge', HA.L.fx, FLOOR_Y + 40, null, 68); HA.f('lounge.books', HA.L.bx, FLOOR_Y + 44, null, 60); HA.f('lounge.sofa', HA.L.sC, FLOOR_Y + 50, 130); HA.L.sTop = FLOOR_Y + 50 - HA.sz('lounge.sofa', 148)[1]; } else { ctx.fillStyle = '#2a5a5a'; ctx.beginPath(); ctx.roundRect(tvx - cw2 / 2, cy2 - 36, cw2, 40, 10); ctx.fill(); ctx.fillStyle = '#1e4646'; ctx.beginPath(); ctx.roundRect(tvx - cw2 / 2 - 10, cy2 - 22, 18, 40, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(tvx + cw2 / 2 - 8, cy2 - 22, 18, 40, 7); ctx.fill(); ctx.fillStyle = '#336a6a'; ctx.fillRect(tvx - cw2 / 2, cy2, cw2, 14); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(tvx - cw2 / 2 + 6, cy2 - 32, cw2 - 12, 4); }
      { const ax = tvx + cw2 / 2 + 2, ay = cy2 - 26, nx = (HA.ok ? HA.L.sC : tvx) + cw2 * 0.22, ny = HA.ok ? HA.L.sTop - 2 : cy2 - 40; G.catPos = { x: nx, y: ny - 4, room: x };
      if (SPR.cat && SPR.cat.img && !Cfg.vecArt) { if (HA.ok) { ctx.save(); ctx.translate(nx, HA.L.sTop + 8 * HA.K); ctx.scale(0.9 * HA.K, 0.9 * HA.K); drawCatSpr(0, 0, t); ctx.restore(); } else drawCatSpr(nx, ny + 6, t); } else {
      ctx.save(); ctx.translate(nx, ny); ctx.scale(1.35, 1.35); ctx.translate(-ax, -ay);
      ctx.fillStyle = '#d88a3a'; ctx.beginPath(); ctx.ellipse(tvx + cw2 / 2 + 2, cy2 - 26, 13, 7, 0, 0, Math.PI * 2); ctx.fill(); circle(tvx + cw2 / 2 + 13, cy2 - 30, 6); ctx.beginPath(); ctx.moveTo(tvx + cw2 / 2 + 9, cy2 - 35); ctx.lineTo(tvx + cw2 / 2 + 11, cy2 - 40); ctx.lineTo(tvx + cw2 / 2 + 14, cy2 - 35); ctx.moveTo(tvx + cw2 / 2 + 14, cy2 - 35); ctx.lineTo(tvx + cw2 / 2 + 17, cy2 - 40); ctx.lineTo(tvx + cw2 / 2 + 19, cy2 - 34); ctx.fill(); ctx.strokeStyle = '#d88a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tvx + cw2 / 2 - 10, cy2 - 24); ctx.quadraticCurveTo(tvx + cw2 / 2 - 20, cy2 - 18 + Math.sin(t * 0.05) * 2, tvx + cw2 / 2 - 14, cy2 - 14); ctx.stroke(); ctx.fillStyle = '#a05a20'; for (let i = 0; i < 3; i++) ctx.fillRect(tvx + cw2 / 2 - 6 + i * 6, cy2 - 31, 2, 8);
        if (t % 200 < 60) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '9px Barlow, sans-serif'; ctx.fillText('z', tvx + cw2 / 2 + 20, cy2 - 44 - (t % 200) * 0.2); }
        ctx.restore(); }
      }
      const lx = x + w * 0.14; if (HA.ok) {} else { ctx.fillStyle = '#1a1414'; ctx.fillRect(lx - 1.5, FLOOR_Y - 60, 3, 100); ctx.fillStyle = '#2a201a'; ctx.beginPath(); ctx.ellipse(lx, FLOOR_Y + 40, 10, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e8c890'; ctx.beginPath(); ctx.moveTo(lx - 14, FLOOR_Y - 60); ctx.lineTo(lx + 14, FLOOR_Y - 60); ctx.lineTo(lx + 9, FLOOR_Y - 80); ctx.lineTo(lx - 9, FLOOR_Y - 80); ctx.fill(); }
      const px2 = x + w - 28; if (HA.ok) HA.f('lounge.plant', HA.L.px, FLOOR_Y + 104, null, 58); else { ctx.fillStyle = '#7a4a2a'; ctx.fillRect(px2 - 9, FLOOR_Y + 6, 18, 18); ctx.fillStyle = '#2a6a3a'; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.35 + Math.sin(t * 0.02 + i) * 0.05; ctx.beginPath(); ctx.ellipse(px2 + Math.cos(a) * 14, FLOOR_Y + 6 + Math.sin(a) * 18, 4, 12, a + Math.PI / 2, 0, Math.PI * 2); ctx.fill(); } }
      if (!HA.ok) { ctx.fillStyle = '#c8ccd0'; ctx.beginPath(); ctx.roundRect(x + 14, FLOOR_Y - 46, 30, 54, 4); ctx.fill(); ctx.fillStyle = '#9aa0a4'; ctx.fillRect(x + 38, FLOOR_Y - 34, 2, 14); } { ctx.save(); if (HA.ok) { ctx.translate(HA.L.fx, FLOOR_Y + 40 - 40 * HA.K); ctx.scale(0.9 * HA.K, 0.9 * HA.K); ctx.translate(-(x + 27), -(FLOOR_Y - 25)); } ctx.fillStyle = '#ff5588'; circle(x + 24, FLOOR_Y - 30, 3); ctx.fillStyle = '#ffcc33'; circle(x + 30, FLOOR_Y - 20, 2.5); ctx.restore(); }
      const hp = { id: 'ben', x: HA.ok ? x + w * 0.24 : tvx - cw2 / 2 - 34, y: FLOOR_Y + 96, vx: 0, vy: 0, face: 1, aim: 0, walk: t * 0.04, lastFire: -999, atkAnim: 0, iframes: 0, shieldT: 0, trail: [], tick: 0, H: HEROES.ben };
      ctx.save(); if (HA.ok) HA.sh(hp.x, hp.y, 17 * HA.K); ctx.translate(hp.x, hp.y); ctx.scale(HA.ok ? 1.69 * HA.K : 1.5, HA.ok ? 1.69 * HA.K : 1.5); ctx.translate(-hp.x, -hp.y); drawHero(hp, true); ctx.restore();
    } else if (r.id === 'range') {
      for (let i = 0; i < 3; i++) { const tx = x + w * (0.22 + i * 0.28), ty = 132; if (HA.ok) { HA.t('x.tgt' + i, tx, 116, 42); continue; } ctx.fillStyle = '#3a3a3a'; ctx.fillRect(tx - 1.5, ty + 60, 3, FLOOR_Y - ty - 60); ctx.fillStyle = '#e8e4d8'; ctx.fillRect(tx - 18, ty, 36, 62); ctx.fillStyle = '#2a2a2a'; circle(tx, ty + 16, 9); ctx.beginPath(); ctx.moveTo(tx - 14, ty + 62); ctx.lineTo(tx - 12, ty + 28); ctx.lineTo(tx + 12, ty + 28); ctx.lineTo(tx + 14, ty + 62); ctx.fill(); ctx.strokeStyle = '#cc2222'; ctx.lineWidth = 1.2; for (const rr of [5, 10, 15]) { ctx.beginPath(); ctx.arc(tx, ty + 40, rr, 0, Math.PI * 2); ctx.stroke(); } ctx.fillStyle = '#111'; for (let k = 0; k < 4; k++) circle(tx + (hash(i * 10 + k) - 0.5) * 24, ty + 20 + hash(i * 5 + k) * 36, 1.3); }
      if (HA.ok) { ctx.save(); ctx.beginPath(); ctx.rect(x, 0, w, VIEW_H); ctx.clip(); const sw = HA.sz('range.sand', null, 38)[0]; for (let sx2 = x - 10; sx2 < x + w; sx2 += sw - 8) HA.d('range.sand', sx2, FLOOR_Y + 24 - 38 * HA.K, sw, 38 * HA.K); ctx.restore(); }
      if (HA.ok) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x + 4, FLOOR_Y + 48, w - 8, 4); HA.d('x.bench', x + 2, FLOOR_Y + 51 - 30 * HA.K, w - 4, 30 * HA.K); } else { ctx.fillStyle = '#3a3a40'; ctx.fillRect(x, FLOOR_Y + 40, w, 6); ctx.fillStyle = '#5a5a60'; ctx.fillRect(x, FLOOR_Y + 36, w, 4); }
      ctx.fillStyle = '#c03030'; ctx.font = 'bold 14px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('RANGE', cx, WALL_T + 22); ctx.textAlign = 'left';
      ctx.save(); if (HA.ok) { HA.b('x.ear', x + w - 30 * HA.K, FLOOR_Y + 88 - HA.sz('range.ammo2', 48)[1], 24); ctx.globalAlpha = 0; } ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(x + 30, FLOOR_Y + 24, 7, Math.PI, 0); ctx.lineWidth = 3; ctx.strokeStyle = '#2a2a2a'; ctx.stroke(); ctx.fillStyle = '#e04040'; circle(x + 23, FLOOR_Y + 25, 4); circle(x + 37, FLOOR_Y + 25, 4); ctx.restore();
    } else if (r.id === 'toilet') {
      rainWindow(x + w * 0.3, 92, w * 0.4, 30); if (HA.ok) HA.hole('toilet.win', x + w * 0.3, 92, w * 0.4, 30);
      if (HA.ok) { const K = HA.K, sc2 = x + w * 0.76, st = FLOOR_Y + 20 - 64 * K; HA.t('toilet.sink', sc2, st, 40); HA.t('toilet.mirror', sc2, st - 6 * K - HA.sz('toilet.mirror', 34)[1], 34); G.haSink = [sc2, st]; } else { ctx.fillStyle = '#c8d0d4'; ctx.fillRect(x + w * 0.62, 150, w * 0.26, 34); ctx.fillStyle = '#8a9aa0'; ctx.fillRect(x + w * 0.62 + 2, 152, w * 0.26 - 4, 30); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(x + w * 0.62 + 4, 154, 4, 26);
      ctx.fillStyle = '#e8ecee'; ctx.fillRect(x + w * 0.64, 196, w * 0.22, 10); ctx.fillRect(x + w * 0.75 - 3, 206, 6, FLOOR_Y - 206); }
      const tx = x + w * 0.32; if (HA.ok) { const K = HA.K; HA.f('toilet.loo', tx, FLOOR_Y + 24, null, 74); if (flushT > 0) { ctx.fillStyle = `rgba(80,160,255,${0.5 + Math.sin(t * 0.6) * 0.3})`; ctx.beginPath(); ctx.ellipse(tx - 1, FLOOR_Y + 24 - 28 * K, 11 * K, 5 * K, 0, 0, Math.PI * 2); ctx.fill(); } } else { ctx.fillStyle = '#e8ecee'; ctx.beginPath(); ctx.roundRect(tx - 16, FLOOR_Y - 46, 32, 30, 4); ctx.fill(); ctx.fillStyle = '#cfd6d8'; ctx.fillRect(tx - 16, FLOOR_Y - 46, 32, 5); ctx.fillStyle = '#e8ecee'; ctx.beginPath(); ctx.ellipse(tx, FLOOR_Y - 6, 18, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#d0d6d8'; ctx.fillRect(tx - 10, FLOOR_Y - 6, 20, 26); ctx.fillStyle = flushT > 0 ? `rgba(80,160,255,${0.5 + Math.sin(t * 0.6) * 0.3})` : '#9ab8c8'; ctx.beginPath(); ctx.ellipse(tx, FLOOR_Y - 7, 12, 6, 0, 0, Math.PI * 2); ctx.fill(); }
      if (flushT > 0) { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(tx, HA.ok ? FLOOR_Y + 24 - 28 * HA.K : FLOOR_Y - 7, 6, t * 0.4, t * 0.4 + 4); ctx.stroke(); }
      if (!HA.ok) { ctx.fillStyle = '#f2f2f2'; circle(x + 10, FLOOR_Y - 40, 6); ctx.fillStyle = '#bbb'; circle(x + 10, FLOOR_Y - 40, 2); }
      ctx.save(); ctx.translate(x + w * 0.32, FLOOR_Y - 96); ctx.rotate(-0.03); ctx.fillStyle = '#f4ecd0'; ctx.fillRect(-21, -42, 42, 84); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-8, -45, 16, 5); ctx.fillStyle = '#c0281e'; ctx.textAlign = 'center'; ctx.font = 'bold 13px Bebas Neue, Impact, sans-serif'; ctx.fillText('STILL', 0, -24, 38); ctx.fillText('CAN\'T', 0, -10, 38); ctx.fillText('AIM?', 0, 4, 38); ctx.fillStyle = '#333'; ctx.font = 'italic 7.5px Barlow, sans-serif'; ctx.fillText('after all', 0, 19, 38); ctx.fillText('those', 0, 28, 38); ctx.fillText('zombies?', 0, 37, 38); ctx.restore();
      if (HA.ok) HA.bulb(x + w * 0.12, t); else { ctx.fillStyle = '#333'; ctx.fillRect(cx - 0.5, WALL_T, 1, 22); ctx.fillStyle = hash(Math.floor(t / 4)) > 0.05 ? '#fff6d0' : '#555'; circle(cx, WALL_T + 26, 4); }
    }
    if (HA.ok) HA.upF(r, x, w, t);
    homeTouches(r, x, w, cx, t);
    drawLeo(r, x, w, t);
    if (r.id === 'armory') drawResident('maya', HA.ok ? x + w - 38 * HA.K : x + w * 0.72, HA.ok ? FLOOR_Y + 76 : FLOOR_Y + 102, -1, ['Cleaning this again...', 'Who took my ammo?', 'One more raid and we get the good stuff.', 'Sleep? Later.'], t, 1, 1.25);
    if (r.id === 'range') drawResident('chloe', x + w * 0.5, FLOOR_Y + 104, 1, ['Bullseye. Probably.', 'Beat my score, I dare you.', 'Pew pew.', 'Did anyone see that?!'], t, 2, 1.25);
  }
  // partitions + front cutaway
  if (!HA.ok) for (let i = 1; i < rooms.length; i++) { const x = rooms[i].x; ctx.fillStyle = '#1a1216'; ctx.fillRect(x - 5, WALL_T - 6, 10, FLOOR_B - WALL_T + 6); ctx.fillStyle = '#2a1e1e'; ctx.fillRect(x - 5, WALL_T - 6, 3, FLOOR_B - WALL_T + 6); }
  ctx.fillStyle = '#1e1416'; ctx.fillRect(0, FLOOR_B, VW, VIEW_H - FLOOR_B); ctx.fillStyle = '#2e2022'; ctx.fillRect(0, FLOOR_B, VW, 4); ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (let x = 0; x < VW; x += 30) ctx.fillRect(x + ((Math.floor(x / 30)) % 2) * 15, FLOOR_B + 4, 1.5, VIEW_H - FLOOR_B);
  if (HA.ok) HA.divs(G.baseDown); else { ctx.fillStyle = '#0e0a0c'; ctx.fillRect(0, WALL_T - 4, 14, FLOOR_B); ctx.fillRect(VW - 14, WALL_T - 4, 14, FLOOR_B); }
  // warm light pass (additive)
  ctx.globalCompositeOperation = 'lighter';
  for (const r of rooms) {
    const x = r.x, w = r.w, cx = x + w / 2; G.curRoom = [x, w];
    if (r.id === 'lounge') { const tvx = HA.ok && HA.L ? HA.L.tvX : x + w * 0.58, fl = 0.7 + hash(Math.floor(t / 3)) * 0.3; glow(HA.ok && HA.L ? HA.L.lx : x + w * 0.14, HA.ok ? FLOOR_Y + 26 - 92 * HA.K : FLOOR_Y - 60, HA.ok ? 110 : 160, 'rgba(255,190,110,0.28)'); glow(tvx, 160, 150 * fl, `rgba(110,140,255,${0.18 * fl})`); glow(tvx, FLOOR_Y + 60, 110, `rgba(110,140,255,${0.08 * fl})`);
      for (let i = 0; i < 14; i++) { const fu = (i + 0.5) / 14, hu = (fu * 2) % 1, fx = x + w * fu, fy = 92 + 36 * hu * (1 - hu); const on = Math.sin(t * 0.05 + i * 1.7) > -0.3; const col = ['255,200,80', '255,90,120', '120,220,255', '140,255,140'][i % 4]; ctx.fillStyle = `rgba(${col},${on ? 0.95 : 0.35})`; circle(fx, fy, 2.2); if (on) glow(fx, fy, 12, `rgba(${col},0.35)`); } }
    if (r.id === 'armory') glow(cx, WALL_T + 30, 120, 'rgba(255,60,50,0.22)'); if (HA.ok) HA.lightUp(r, x, w);
    if (r.id === 'range') { glow(cx, WALL_T + 20, 90, 'rgba(255,40,40,0.25)'); glow(cx, 180, 160, 'rgba(255,240,210,0.12)'); }
    if (r.id === 'toilet' && !HA.ok) glow(cx, WALL_T + 26, 120, hash(Math.floor(t / 4)) > 0.05 ? 'rgba(255,240,200,0.25)' : 'rgba(0,0,0,0)');
  }
  if (G.bolt > 0 && G.bolt % 6 < 3) { ctx.fillStyle = 'rgba(160,170,255,0.06)'; ctx.fillRect(0, 0, VW, VIEW_H); }
  ctx.globalCompositeOperation = 'source-over';
  // room labels
  ctx.textAlign = 'center';
  for (const r of rooms) { const I = ROOM_INFO[r.id], lx = r.x + r.w / 2, sel = roomOpen === r.id; ctx.fillStyle = sel ? 'rgba(255,0,51,0.75)' : 'rgba(0,0,0,0.6)'; const ly = FLOOR_B + 6, lw = Math.min(170, r.w - 8); ctx.beginPath(); ctx.roundRect(lx - lw / 2, ly, lw, 30, 15); ctx.fill(); ctx.fillStyle = '#fff'; let fs = 19; ctx.font = fs + 'px Bebas Neue, Impact, sans-serif'; const ic = HA.ok && HA.icon(r.id), lbl = ic ? trS(I.name) : I.icon + ' ' + trS(I.name); while (fs > 12 && ctx.measureText(lbl).width > lw - (ic ? 36 : 10)) { fs--; ctx.font = fs + 'px Bebas Neue, Impact, sans-serif'; } if (ic) { const tw2 = ctx.measureText(lbl).width, x0 = lx - (tw2 + 26) / 2; HA.ic(ic, x0 + 11, ly + 15, 22); ctx.fillText(lbl, x0 + 26 + tw2 / 2, ly + 21); } else ctx.fillText(lbl, lx, ly + 21); if (roomBadge(r.id)) { ctx.fillStyle = '#ffcc33'; circle(lx + lw / 2 - 4, ly, 6 + Math.sin(t * 0.15)); ctx.fillStyle = '#000'; ctx.font = 'bold 9px Barlow, sans-serif'; ctx.fillText('!', lx + lw / 2 - 4, ly + 3); } }
  ctx.textAlign = 'left';
  const vg = ctx.createRadialGradient(VW / 2, VIEW_H / 2, VIEW_H * 0.4, VW / 2, VIEW_H / 2, VW * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VIEW_H);
}
function polaroid(px, py, rot, seed) {
  if (HA.ok && G.state === 'base') { ctx.save(); ctx.translate(px, py); ctx.rotate(rot); HA.c('x.photo' + (seed % 2), 0, 0, 22); ctx.restore(); return; }
  ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.fillStyle = '#eee8d8'; ctx.fillRect(-10, -12, 20, 24); ctx.fillStyle = ['#6a8aa8', '#a8885a', '#7aa070'][seed % 3]; ctx.fillRect(-8, -10, 16, 15);
  ctx.fillStyle = '#2a1e1a'; for (let k = 0; k < 2 + seed % 2; k++) { const hx = -5 + k * 5; circle(hx, -5, 2); ctx.fillRect(hx - 2, -3, 4, 7); }
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-4, -14, 8, 4); ctx.restore();
}
function kidDrawing(px, py, w2, h2, rot) {
  ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.fillStyle = '#f6f2e6'; ctx.fillRect(0, 0, w2, h2); ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  ctx.strokeStyle = '#e8a020'; ctx.beginPath(); ctx.arc(w2 - 7, 7, 4, 0, 7); ctx.stroke(); for (let k = 0; k < 6; k++) { const a = k; ctx.beginPath(); ctx.moveTo(w2 - 7 + Math.cos(a) * 6, 7 + Math.sin(a) * 6); ctx.lineTo(w2 - 7 + Math.cos(a) * 8, 7 + Math.sin(a) * 8); ctx.stroke(); }
  ctx.strokeStyle = '#c03a2a'; ctx.beginPath(); ctx.moveTo(5, h2 * 0.55); ctx.lineTo(w2 * 0.3, h2 * 0.28); ctx.lineTo(w2 * 0.55, h2 * 0.55); ctx.stroke(); ctx.strokeStyle = '#3a5ac0'; ctx.strokeRect(7, h2 * 0.55, w2 * 0.44, h2 * 0.32);
  ctx.strokeStyle = '#222'; for (const [sx, sh] of [[w2 * 0.66, 1], [w2 * 0.8, 0.75]]) { ctx.beginPath(); ctx.arc(sx, h2 * 0.5 + (1 - sh) * 6, 2.4 * sh, 0, 7); ctx.moveTo(sx, h2 * 0.58 + (1 - sh) * 6); ctx.lineTo(sx, h2 * 0.8); ctx.moveTo(sx - 3, h2 * 0.66 + (1 - sh) * 4); ctx.lineTo(sx + 3, h2 * 0.66 + (1 - sh) * 4); ctx.moveTo(sx, h2 * 0.8); ctx.lineTo(sx - 2.5, h2 * 0.92); ctx.moveTo(sx, h2 * 0.8); ctx.lineTo(sx + 2.5, h2 * 0.92); ctx.stroke(); }
  ctx.strokeStyle = '#3aa040'; ctx.beginPath(); ctx.moveTo(0, h2 - 2); ctx.lineTo(w2, h2 - 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(w2 / 2 - 5, -3, 10, 5); ctx.restore();
}
function mug(mx, my, col, steam, t) {
  if (HA.ok && G.state === 'base') HA.b(col === '#3a7ad0' ? 'x.mugB' : col === '#c03030' ? 'x.mugR' : 'x.mugW', mx, my + 1, 12); else { ctx.fillStyle = col; ctx.fillRect(mx - 4, my - 7, 8, 8); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(mx + 5, my - 3, 2.5, -1.4, 1.4); ctx.stroke(); ctx.fillStyle = '#3a2214'; ctx.fillRect(mx - 3, my - 7, 6, 2); }
  if (steam) { ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.2; for (let k = 0; k < 2; k++) { const ph = (t * 0.03 + k * 0.5) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.moveTo(mx - 1 + k * 2, my - 9 - ph * 14); ctx.quadraticCurveTo(mx + 3 + Math.sin(t * 0.05 + k) * 2, my - 14 - ph * 14, mx - 1 + k * 2, my - 19 - ph * 14); ctx.stroke(); } ctx.globalAlpha = 1; }
}
function homeTouches(r, x, w, cx, t) {
  const heroCols = ['#e0663a', '#3a7ad0', '#40a060', '#c040a0'];
  if (r.id === 'armory') {
    // calendar with crossed days
    const kx = x + 14, ky = 236; ctx.fillStyle = '#efe8d8'; ctx.fillRect(kx, ky, 38, 44); ctx.fillStyle = '#b02a20'; ctx.fillRect(kx, ky, 38, 9); ctx.fillStyle = '#fff'; ctx.font = 'bold 6px Barlow, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('DAY ' + (100 + (Save.raids || 0) * 3 + Object.keys(Save.cleared || {}).length * 7), kx + 19, ky + 7, 35); ctx.textAlign = 'left';
    ctx.strokeStyle = '#a02020'; ctx.lineWidth = 1; for (let i = 0; i < 20; i++) { const gx = kx + 3 + (i % 5) * 7, gy = ky + 13 + Math.floor(i / 5) * 7; if (i < 16) { ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 5, gy + 5); ctx.moveTo(gx + 5, gy); ctx.lineTo(gx, gy + 5); ctx.stroke(); } else { ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(gx, gy, 5, 5); } }
    polaroid(x + 70, 252, 0.12, 0); polaroid(x + 92, 256, -0.1, 1);
    if (HA.ok && G.haBench) mug(G.haBench[0] + G.haBench[2] * 0.3, G.haBench[1] + G.haBench[3] * 0.24, '#e8e0d0', true, t); else mug(cx + 8, FLOOR_Y - 16, '#e8e0d0', true, t);
    // sleeping bag + pillow
    const sx = x + 64, sy = FLOOR_Y + 76; if (HA.ok) { HA.f('x.bag', x + w * 0.5, FLOOR_Y + 108, 100); HA.b('x.teddy', x + w * 0.5 - 30 * HA.K, FLOOR_Y + 98, 20); } else { ctx.fillStyle = '#2e4a6a'; ctx.beginPath(); ctx.roundRect(sx, sy, Math.min(120, w - 80), 22, 9); ctx.fill(); ctx.fillStyle = '#3a5a80'; ctx.beginPath(); ctx.roundRect(sx + 24, sy + 2, Math.min(94, w - 106), 18, 8); ctx.fill(); ctx.fillStyle = '#d8d0c0'; ctx.beginPath(); ctx.ellipse(sx + 12, sy + 10, 11, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c84a3a'; ctx.beginPath(); ctx.ellipse(sx + 60, sy + 4, 7, 4, 0.3, 0, 7); ctx.fill(); // a teddy
    ctx.fillStyle = '#a0703a'; circle(sx + 52, sy + 3, 5); circle(sx + 49, sy - 1, 2); circle(sx + 55, sy - 1, 2); ctx.fillStyle = '#1a1010'; circle(sx + 51, sy + 3, 0.9); circle(sx + 54, sy + 3, 0.9); }
  } else if (r.id === 'lounge') {
    const tw = Math.min(170, w * 0.46), tvx = x + w * 0.58;
    // family photos between window and TV
    const fx0 = x + 16 + Math.min(64, w * 0.2) + (tvx - tw / 2 - (x + 16 + Math.min(64, w * 0.2))) / 2, wc = x + 16 + Math.min(64, w * 0.2) / 2, gap = Math.max(13, Math.min(64, w * 0.2) / 4);
    for (const [dy, s2, rot, dx] of (HA.ok ? [[216, 0, -0.04, -gap], [216, 2, 0.05, gap]] : [[118, 0, -0.04, 0], [158, 2, 0.05, 0]])) { const fx = HA.ok ? wc + dx : fx0; ctx.save(); ctx.translate(fx, dy); ctx.rotate(rot); if (!HA.ok) { ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-12, -14, 24, 30); } ctx.restore(); polaroid(fx, dy + 1, rot, s2); }
    // height marks on the left edge
    ctx.strokeStyle = 'rgba(240,230,210,0.5)'; ctx.lineWidth = 1; ctx.font = '5px Barlow, sans-serif'; ctx.fillStyle = 'rgba(240,230,210,0.55)';
    [['MAYA', 214], ['BEN', 204], ['LILY', 236], ['CHLOE', 220]].forEach(([n, yy]) => { ctx.beginPath(); ctx.moveTo(x + 2, yy); ctx.lineTo(x + 10, yy); ctx.stroke(); });
    // shelf under TV: books, photo, candle
    const shx = HA.ok ? HA.L.tvX - 62 : tvx - 62, shy = HA.ok ? HA.L.tvB + 24 : 262, shk = HA.ok ? Math.min(1, HA.L.W / 132) : 1; ctx.save(); ctx.translate(shx + 62, shy); ctx.scale(shk, shk); ctx.translate(-shx - 62, -shy); ctx.fillStyle = '#5a3a22'; ctx.fillRect(shx, shy, 124, 5); ctx.fillStyle = '#3a2414'; ctx.fillRect(shx, shy + 5, 124, 2);
    ['#8a2a2a', '#2a4a7a', '#c8a040', '#3a6a3a', '#6a3a6a'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(shx + 4 + i * 6, shy - 18 + (i % 2) * 2, 5, 18 - (i % 2) * 2); });
    ctx.save(); ctx.translate(shx + 44, shy - 9); ctx.rotate(0.3); ctx.fillStyle = '#7a2a2a'; ctx.fillRect(-3, -9, 6, 18); ctx.restore();
    polaroid(shx + 66, shy - 12, 0, 1);
    ctx.fillStyle = '#e8e0c8'; ctx.fillRect(shx + 98, shy - 12, 6, 12); ctx.fillStyle = '#ffcc55'; ctx.beginPath(); ctx.ellipse(shx + 101, shy - 16 + Math.sin(t * 0.3) * 0.6, 2, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a7a3a'; ctx.fillRect(shx + 112, shy - 8, 8, 8); ctx.fillStyle = '#4a9a4a'; circle(shx + 114, shy - 11, 3); circle(shx + 118, shy - 12, 3); circle(shx + 116, shy - 15, 3); ctx.restore();
    // blanket + popcorn on the couch
    const sC = HA.ok ? HA.L.sC : tvx, cw2 = HA.ok ? 150 : Math.min(150, w * 0.42), cy2 = FLOOR_Y + 62, bx = sC - cw2 / 2 + 6; ctx.save();
    if (HA.ok) { const L = HA.L, st = L.sTop, sh = HA.sz('lounge.sofa', 148)[1]; HA.b('x.blanket', L.sC - L.sW / 2 + 16 * HA.K, st + sh * 0.92, 34); HA.b('x.popcorn', L.sC + 10 * HA.K, st + sh * 0.66, 19); } else {
    ctx.save(); ctx.beginPath(); ctx.moveTo(bx, cy2 - 34); ctx.lineTo(bx + 34, cy2 - 34); ctx.lineTo(bx + 40, cy2 + 16); ctx.lineTo(bx - 4, cy2 + 18); ctx.closePath(); ctx.clip(); ctx.fillStyle = '#b84a3a'; ctx.fillRect(bx - 6, cy2 - 36, 50, 56); ctx.fillStyle = 'rgba(240,220,180,0.35)'; for (let k = 0; k < 6; k++) { ctx.fillRect(bx - 6 + k * 9, cy2 - 36, 3, 56); ctx.fillRect(bx - 6, cy2 - 34 + k * 9, 50, 3); } ctx.restore();
    const pbx = sC + 6, pby = cy2 + 2; ctx.fillStyle = '#d83030'; ctx.beginPath(); ctx.moveTo(pbx - 11, pby - 8); ctx.lineTo(pbx + 11, pby - 8); ctx.lineTo(pbx + 8, pby + 4); ctx.lineTo(pbx - 8, pby + 4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(pbx - 6, pby - 8, 3, 12); ctx.fillRect(pbx + 3, pby - 8, 3, 12);
    ctx.fillStyle = '#fff4d0'; for (let k = 0; k < 9; k++) circle(pbx - 9 + (k % 5) * 4.5, pby - 10 - Math.floor(k / 5) * 3 + (k % 2), 2.6); }
    if (HA.ok) mug(HA.L.sC + HA.L.sW * 0.43, HA.L.sTop + HA.sz('lounge.sofa', 148)[1] * 0.42, '#3a7ad0', true, t); else mug(sC - 26, cy2 + 4, '#3a7ad0', true, t); ctx.restore();
    // companion hanging out
    if (false) {
      const hp = { id: Save.companion, x: x + w * 0.9, y: FLOOR_Y + 100, vx: 0, vy: 0, face: -1, aim: Math.PI, walk: t * 0.04 + 1, lastFire: -999, atkAnim: 0, iframes: 0, shieldT: 0, trail: [], tick: 0, H: HEROES[Save.companion] };
      ctx.save(); ctx.translate(hp.x, hp.y); ctx.scale(HA.ok ? 1.69 * HA.K : 1.4, HA.ok ? 1.69 * HA.K : 1.4); ctx.translate(-hp.x, -hp.y); drawHero(hp, true); ctx.restore();
      if (t % 600 < 150) { const lines = ['Popcorn\'s burnt again.', 'Who left the seat up?', 'Same movie AGAIN?', 'Feels like home.', 'Mittens likes you.']; const ln = lines[Math.floor(t / 600) % lines.length]; ctx.font = '9px Barlow, sans-serif'; const lw = ctx.measureText(ln).width + 12, bxx = Math.min(x + w - lw - 4, hp.x - lw / 2), byy = hp.y - 112; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.roundRect(bxx, byy, lw, 16, 8); ctx.fill(); ctx.fillStyle = '#222'; ctx.fillText(ln, bxx + 6, byy + 11); }
    }
    if (G.petT > 0 && G.catPos) { const nx = G.catPos.x, ny = G.catPos.y + 4; G.petT--; for (let k = 0; k < 3; k++) { const ph = ((120 - G.petT) * 0.012 + k * 0.33) % 1; ctx.globalAlpha = 1 - ph; ctx.fillStyle = '#ff5588'; ctx.font = (10 + k * 2) + 'px sans-serif'; ctx.fillText('♥', nx - 10 + k * 9, ny - 18 - ph * 30); } ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.font = '9px Barlow, sans-serif'; const pm = G.petMsg || 'purrrr'; const lw = ctx.measureText(pm).width + 12; ctx.beginPath(); ctx.roundRect(nx - lw / 2, ny - 66, lw, 15, 7); ctx.fill(); ctx.fillStyle = '#222'; ctx.fillText(pm, nx - lw / 2 + 6, ny - 55); }
  } else if (r.id === 'range') {
    // chalkboard scoreboard
    const rk = HA.ok ? Math.min(1, (w - 10) / 182) : 1; ctx.save(); if (HA.ok) { ctx.translate(x, 232); ctx.scale(rk, rk); ctx.translate(-x, -232); }
    const bx = x + 12, by = 232; if (HA.ok) HA.d('range.chalk', bx - 8, by - 7, 96, 66); else { ctx.fillStyle = '#5a3a22'; ctx.fillRect(bx - 3, by - 3, 86, 54); ctx.fillStyle = '#23302a'; ctx.fillRect(bx, by, 80, 48); }
    ctx.fillStyle = 'rgba(240,240,230,0.8)'; ctx.font = '7px Barlow, sans-serif'; ctx.fillText('BEST SCORES', bx + 6, by + 10, 68);
    [['MAYA', 7], ['BEN', 3], ['ARIS', 5], ['CHLOE', 8]].forEach(([n, k], i) => { ctx.fillText(n, bx + 6, by + 20 + i * 8, 28); ctx.strokeStyle = 'rgba(240,240,230,0.75)'; ctx.lineWidth = 0.9; ctx.beginPath(); for (let j = 0; j < k; j++) { const tx2 = bx + 36 + j * 4 + Math.floor(j / 5) * 3; if (j % 5 === 4) { ctx.moveTo(tx2 - 17, by + 18 + i * 8); ctx.lineTo(tx2, by + 13 + i * 8); } else { ctx.moveTo(tx2, by + 13 + i * 8); ctx.lineTo(tx2, by + 19 + i * 8); } } ctx.stroke(); });
    ctx.save(); ctx.translate(HA.ok ? x + 142 : x + w - 54, 236); ctx.rotate(0.06); if (HA.ok) HA.d('range.sticky', -35, -34, 70, 66); else { ctx.fillStyle = '#ffe46a'; ctx.fillRect(-32, -24, 64, 52); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-32, -24, 64, 6); } ctx.fillStyle = '#222'; ctx.font = 'bold 11px Barlow, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('BEN: STOP', 0, -4, 60); ctx.fillText('SHOOTING', 0, 9, 60); ctx.fillText('THE LIGHTS!', 0, 22, 60); ctx.textAlign = 'left'; ctx.restore(); ctx.restore();
    mug(x + w - 22, HA.ok ? FLOOR_Y + 53 - 30 * HA.K : FLOOR_Y + 34, '#c03030', false, t);
  } else if (r.id === 'toilet') {
    // toothbrush cup - one for each survivor
    ctx.save(); if (HA.ok && G.haSink) ctx.translate(G.haSink[0] - (x + w * 0.75), G.haSink[1] + 14 * HA.K - 196);
    const sx = x + w * 0.83, sy = 196; if (HA.ok) HA.b('x.brush', sx, sy + 1, 13); else { ctx.fillStyle = 'rgba(200,230,240,0.7)'; ctx.fillRect(sx - 5, sy - 12, 10, 12);
    heroCols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - 3 + i * 2, sy - 4); ctx.lineTo(sx - 6 + i * 4, sy - 20); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(sx - 7 + i * 4, sy - 23, 3, 3); }); }
    // soap + running water
    const sk = x + w * 0.75; if (HA.ok) HA.b('x.soap', x + w * 0.66, 197, 13); else { ctx.fillStyle = '#ff88aa'; ctx.beginPath(); ctx.roundRect(x + w * 0.66, 184, 8, 12, 2); ctx.fill(); ctx.fillStyle = '#ddd'; ctx.fillRect(x + w * 0.66 + 3, 180, 2, 4); }
    if (!HA.ok) { ctx.fillStyle = '#b8c0c4'; ctx.fillRect(sk - 2, 184, 4, 8); ctx.fillRect(sk - 2, 184, 9, 3); }
    if (washT > 0) { ctx.fillStyle = 'rgba(120,190,255,0.75)'; ctx.fillRect(sk + 5, 187, 2, 10); for (let k = 0; k < 6; k++) { const ph = ((t * 0.02) + k / 6) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - ph)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(sk - 10 + k * 5 + Math.sin(t * 0.1 + k) * 3, 194 - ph * 30, 2 + (k % 3), 0, 7); ctx.stroke(); } }
    if (Save.washed) { ctx.fillStyle = '#ffffff'; ctx.font = '8px sans-serif'; ctx.fillText(t % 60 < 30 ? '✨' : '', sk + 10, 178); }
    ctx.restore();
    // rubber duck on the tank
    const tx = x + w * 0.32, dx0 = tx + 8, dy0 = HA.ok ? FLOOR_Y + 22 - 74 * HA.K : FLOOR_Y - 50 + Math.sin(t * 0.04) * 0.5; let dx = dx0, dy = dy0; G.duckPos = { x: dx0, y: dy0 };
    /* v69.14: tap the rubber duck -> it hops to the sink, bounces once, then hops back to its place on the toilet */
    { const D = G.duckA; if (D) { let k = D.t++; const S = G.haSink, bx = S ? S[0] : x + w * 0.76, by = (S ? S[1] : 152) - 3, T1 = 30, T2 = 18, T3 = 30;
      if (k < T1) { const f = k / T1; dx = dx0 + (bx - dx0) * f; dy = dy0 + (by - dy0) * f - Math.sin(f * Math.PI) * 38; }
      else if ((k -= T1) < T2) { dx = bx; dy = by - Math.sin(k / T2 * Math.PI) * 18; if (k === 0) A.tone(1250, 'square', 0.08, 0.045, 1900); }
      else if ((k -= T2) < T3) { const f = k / T3; dx = bx + (dx0 - bx) * f; dy = by + (dy0 - by) * f - Math.sin(f * Math.PI) * 38; if (k === 0) A.tone(1500, 'square', 0.06, 0.04, 2100); }
      else G.duckA = null; } }
    if (HA.ok) HA.b('x.duck', dx, dy + 4, 15); else { ctx.fillStyle = '#ffd030'; ctx.beginPath(); ctx.ellipse(dx, dy, 6, 4, 0, 0, 7); ctx.fill(); circle(dx + 4, dy - 5, 3.2); ctx.fillStyle = '#ff8a20'; ctx.fillRect(dx + 7, dy - 5.5, 3, 1.8); ctx.fillStyle = '#111'; circle(dx + 5, dy - 6, 0.8); }
    // magazines + plant
    if (HA.ok) HA.f('x.mags', tx + 36 * HA.K, FLOOR_Y + 20, 22); else { ctx.fillStyle = '#c84040'; ctx.fillRect(tx + 24, FLOOR_Y + 8, 18, 4); ctx.fillStyle = '#3a6ac0'; ctx.fillRect(tx + 25, FLOOR_Y + 5, 17, 3); ctx.fillStyle = '#eee'; ctx.font = 'bold 4px Barlow, sans-serif'; ctx.fillText('ZOMBIE', tx + 26, FLOOR_Y + 11, 15); }
  }
}
function drawCatSpr(x, y, t) {
  const Q = SPR.cat.s; let fi;
  if (G.petT > 0) { const k = 1 - G.petT / 120; fi = Q.pet[Math.min(Q.pet.length - 1, Math.floor(k * Q.pet.length))]; }
  else { const c = t % 900; fi = c < 640 ? Q.sleep[Math.floor(c / 22) % Q.sleep.length] : Q.sit[Math.floor((c - 640) / 12) % Q.sit.length]; }
  drawSpr('cat', x, y, 1.3, -1, fi, { noShadow: true });
  if (G.petT <= 0 && t % 900 < 640 && t % 200 < 60) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '9px Barlow, sans-serif'; ctx.fillText('z', x + 14, y - 22 - (t % 200) * 0.2); }
}
function petCat() {
  G.petT = 120; G.petMsg = pick(['purrrr…', 'Mittens loves you ♥', 'mrrp?', '*slow blink*', '*headbutts your hand*', 'feed me. then the zombies.']);
  sfx('purr', () => { A.noise(0.9, 0.18, 'lowpass', 140); A.tone(55, 'sine', 0.9, 0.05, 50); }); vibrate([10, 30, 10, 30, 10]);
  Save.pets = (Save.pets || 0) + 1; if (Save.pets === 10) { Save.blood += 25; G.petMsg = 'Best friends! 🩸 +25'; }
  const today = DAY(); if (Save.petDay !== today) { Save.petDay = today; Save.petN = 0; } Save.petN++; if (Save.petN <= 50) Save.petsTr = (Save.petsTr === undefined ? Math.min(Save.pets - 1, 50) : Save.petsTr) + 1; /* v53: Cat Person counts max 50 pets a day */ const goal = PET_GOALS.find(g => g[0] === Save.petN), next = PET_GOALS.find(g => g[0] > Save.petN);
  if (goal) { Save.blood += goal[1]; G.petMsg = `${Save.petN} pets today! 🩸 +${goal[1]}`; refreshBaseTop(); SFX.heal(); } else if (next && Save.petN % 5 === 0) G.petMsg = `${Save.petN}/${next[0]} pets today`; else if (!next && Save.petN === 51) G.petMsg = 'Mittens is fully loved today ♥'; saveGame();
}
const KITCHEN_COST = 10000, MEALS = ['Canned Beans Deluxe 🫘', 'Mystery Stew 🍲', 'Spaghetti alla Apocalisse 🍝', 'Grilled Rat Kebab 🍢', 'Grandma\'s Survival Soup 🥣', 'Expired Pizza (still good) 🍕', 'Pancakes, no brains 🥞'];
/* v49: Pinchy scuttles along the Hideout floor; tap him and he pinches you */
const CRAB_LINES = ['*snip snip*', 'OUCH! He pinched you.', 'Pinchy misses the captain. A little.', 'He wants fish. You have no fish.', '*angry bubbles*', 'Pinchy: 1 · Your finger: 0'];
function baseCrab() { const S = SPR.pinchy; if (!S || !S.img) { sprLoad('pinchy'); return; } const B = G.bCrab || (G.bCrab = { x: VW * 0.3, tx: VW * 0.3, wait: 60, face: 1, walk: 0, pT: 0, msg: '' }), y = FLOOR_B - 10;
  if (B.pT > 0) B.pT--; else if (B.wait > 0) B.wait--; else { const d = B.tx - B.x; if (Math.abs(d) < 2) { B.wait = randi(90, 260); B.tx = rand(60, VW - 60); } else { B.x += Math.sign(d) * 1.1; B.walk += 0.35; B.face = d > 0 ? 1 : -1; } }
  const Q = S.s, fi = B.pT > 0 ? (B.pT > 30 ? Q.pinch[Math.min(3, Math.floor((60 - B.pT) / 8))] : Q.happy[Math.floor(B.pT / 8) % Q.happy.length]) : B.wait > 0 ? Q.idle[Math.floor(G.time / 14) % Q.idle.length] : Q.walk[Math.floor(B.walk) % Q.walk.length];
  ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0); drawSpr('pinchy', B.x, y, 1.1, B.face, fi, {}); G.crabPos = { x: B.x, y: y - 14 };
  if (B.pT > 0 && B.msg) { ctx.font = 'bold 10px Barlow, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0,0,0,0.7)'; const w = ctx.measureText(B.msg).width + 12; ctx.fillRect(B.x - w / 2, y - 62, w, 16); ctx.fillStyle = '#ffd0b0'; ctx.fillText(B.msg, B.x, y - 50); ctx.textAlign = 'left'; } }
function pinchMe() { const B = G.bCrab; if (!B) return; B.pT = 60; B.wait = 40; B.msg = pick(CRAB_LINES); SFX.click(); sfx('pinch', () => A.tone(1400, 'square', 0.05, 0.04, 700), 100); vibrate(20); }
function renderHideout() {
  if (G.outpost) { renderOutpost(); return; }
  if (G.garage) { renderGarage(); return; }
  const target = G.baseDown ? 1 : 0; G.slide = G.slide === undefined ? target : G.slide; const d = target - G.slide;
  G.slide = Math.abs(d) < 0.004 ? target : G.slide + d * 0.11; const e = G.slide, want = G.baseDown;
  ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0); ctx.fillStyle = '#050304'; ctx.fillRect(0, 0, VW, VIEW_H);
  if (e < 0.999) { G.baseDown = false; G.baseOff = -e * VIEW_H; renderBase(); }
  if (e > 0.001) { G.baseDown = true; G.baseOff = (1 - e) * VIEW_H; if (e < 0.999) G.time--; renderBasement(); }
  G.baseDown = want; G.baseOff = 0;
  if (e < 0.001 && Save.pinchy) try { baseCrab(); } catch (er) { }
  if (e > 0.001 && e < 0.999) { ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0); ctx.fillStyle = '#1a1210'; const sy = (1 - e) * VIEW_H; ctx.fillRect(0, sy - 6, VW, 10); }
}
function drawResident(id, px, py, face, lines, t, seed, sc = 1.35) {
  if (!id || !HEROES[id]) return; const hp = { id, x: px, y: py, vx: 0, vy: 0, face, aim: face > 0 ? 0 : Math.PI, walk: t * 0.04 + seed, lastFire: -999, atkAnim: 0, iframes: 0, shieldT: 0, trail: [], tick: 0, H: HEROES[id] };
  if (HA.ok && G.state === 'base') { sc *= 1.25 * HA.K; HA.sh(px, py, 13 * sc); } ctx.save(); ctx.translate(px, py); ctx.scale(sc, sc); ctx.translate(-px, -py); drawHero(hp, true); ctx.restore();
  const cyc = (t + seed * 211) % 720; if (cyc < 160) { const ln = lines[Math.floor((t + seed * 211) / 720) % lines.length]; ctx.font = '9px Barlow, sans-serif'; let fs = 9; const R = G.curRoom || [16, VW - 32]; while (fs > 6.5 && ctx.measureText(ln).width + 12 > R[1] - 8) { fs -= 0.5; ctx.font = fs + 'px Barlow, sans-serif'; } const lw = ctx.measureText(ln).width + 12, bx = clamp(px - lw / 2, Math.max(16, R[0] + 8), Math.min(VW - 16, R[0] + R[1] - 8) - lw), by = py - 72 * sc - 14; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.roundRect(bx, by, lw, 16, 8); ctx.fill(); ctx.fillStyle = '#222'; ctx.fillText(ln, bx + 6, by + 11); }
}
function leoRoom() { const rs = ['lounge', 'armory', 'range', 'toilet', 'dig2'].concat(Save.kitchen ? ['kitchen'] : []); return rs[Math.floor(Date.now() / 25000) % rs.length]; }
function drawLeo(r, x, w, t) { if (!Save.leo || !HEROES.leo || r.id !== leoRoom()) return; const P = { lounge: [0.86, 100, -1], armory: [0.3, 104, 1], range: [0.82, 104, -1], toilet: [0.3, 100, 1], dig2: [0.28, 92, 1], kitchen: [0.25, 60, 1] }[r.id]; if (HA.ok && P) { if (r.id === 'kitchen') { P[0] = 0.86; P[1] = 104; P[2] = -1; } if (r.id === 'dig2') { P[0] = 0.42; P[1] = 104; } } if (P) drawResident('leo', x + w * P[0], FLOOR_Y + P[1], P[2], ['Anyone seen my pick?', 'This room needs more volume.', 'Just passing through.', 'Rock never dies. Unlike us.'], t, 4, 1.35); }
function residents() { return HERO_ORDER.filter(h => h !== G.hero && h !== Save.companion); }
function renderBasement() {
  if (!HA.on() && HA.wait()) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#050304'; ctx.fillRect(0, 0, canvas.width, canvas.height); return; } { const wt = $('winTip'); if (wt && !wt.classList.contains('hidden')) wt.classList.add('hidden'); }
  G.time++; if (G.cookT > 0) G.cookT--;
  ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, DPR * SCALE * (G.baseOff || 0)); ctx.fillStyle = '#050304'; ctx.fillRect(0, 0, VW, VIEW_H);
  const rooms = baseRooms(), t = G.time;
  // earth above
  ctx.fillStyle = '#2a1e16'; ctx.fillRect(0, 34, VW, WALL_T - 34); for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(${hash(i) > 0.5 ? '90,70,50' : '20,14,10'},0.6)`; circle(hash(i * 3) * VW, 40 + hash(i * 7) * (WALL_T - 46), 1.5 + hash(i * 11) * 3); }
  ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const rx = hash(i * 13) * VW; ctx.beginPath(); ctx.moveTo(rx, 34); ctx.quadraticCurveTo(rx + 20, 52, rx + 8 + hash(i) * 30, WALL_T - 4); ctx.stroke(); }
  ctx.fillStyle = '#3a3a3e'; ctx.fillRect(0, WALL_T - 8, VW, 8); ctx.fillStyle = '#5a5a60'; ctx.fillRect(0, WALL_T - 14, VW, 4); // pipe
  for (const r of rooms) {
    const x = r.x, w = r.w, cx = x + w / 2; G.curRoom = [x, w];
    if (r.id === 'kitchen') {
      const built = Save.kitchen;
      if (HA.ok) HA.wall('kitchen', x, w, built ? 0.08 : 0.42); else {
      ctx.fillStyle = built ? '#c8b896' : '#4a4a4a'; ctx.fillRect(x, WALL_T, w, FLOOR_Y - WALL_T);
      if (built) { ctx.fillStyle = '#e8e0d0'; ctx.fillRect(x, 170, w, FLOOR_Y - 170); ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1; ctx.beginPath(); for (let yy = 170; yy < FLOOR_Y; yy += 14) { ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); } for (let xx = x; xx < x + w; xx += 14) { ctx.moveTo(xx, 170); ctx.lineTo(xx, FLOOR_Y); } ctx.stroke(); }
      else { ctx.fillStyle = 'rgba(0,0,0,0.2)'; for (let i = 0; i < 30; i++) ctx.fillRect(x + hash(i) * w, WALL_T + hash(i * 3) * (FLOOR_Y - WALL_T), 2 + hash(i * 5) * 8, 1.5); }
      ctx.fillStyle = built ? '#6a4a30' : '#3a3a3a'; ctx.fillRect(x, FLOOR_Y, w, FLOOR_B - FLOOR_Y); if (built) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let yy = FLOOR_Y; yy < FLOOR_B; yy += 22) for (let xx = x + ((yy / 22) % 2) * 22; xx < x + w; xx += 44) ctx.fillRect(xx, yy, 22, 22); }
      const fg = ctx.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 30); fg.addColorStop(0, 'rgba(0,0,0,0.5)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = fg; ctx.fillRect(x, FLOOR_Y, w, 30); }
      if (built) {
        // counter + cabinets
        if (HA.ok) { HA.f('kitchen.shelf', x + w * 0.18, FLOOR_Y + 24, null, 146); HA.f('kitchen.fridge', x + w - 35 * HA.K, FLOOR_Y + 24, null, 128); HA.t('kitchen.win', x + w * 0.8, 96 + (1 - HA.K) * 60, 76); } else {
        ctx.fillStyle = '#7a5434'; ctx.fillRect(x + 8, FLOOR_Y - 46, w - 16, 46); ctx.fillStyle = '#5a3a20'; for (let xx = x + 12; xx < x + w - 40; xx += 40) { ctx.fillRect(xx, FLOOR_Y - 40, 36, 36); ctx.fillStyle = '#c8a050'; circle(xx + 30, FLOOR_Y - 22, 2); ctx.fillStyle = '#5a3a20'; }
        ctx.fillStyle = '#d8d0c0'; ctx.fillRect(x + 6, FLOOR_Y - 50, w - 12, 6); }
        // stove + pots
        const sx = x + w * (HA.ok ? 0.6 : 0.62); if (HA.ok) { HA.b('kitchen.hood', sx, FLOOR_Y + 24 - 106 * HA.K, 78); HA.f('kitchen.stove', sx, FLOOR_Y + 24, null, 92); } else { ctx.fillStyle = '#2a2a2e'; ctx.fillRect(sx - 34, FLOOR_Y - 50, 68, 50); ctx.fillStyle = '#111'; ctx.fillRect(sx - 26, FLOOR_Y - 36, 52, 28); ctx.fillStyle = `rgba(255,120,30,${0.4 + Math.sin(t * 0.2) * 0.15})`; ctx.fillRect(sx - 24, FLOOR_Y - 20, 48, 10); }
        const cook = G.cookT > 0 || Save.mealReady;
        if (!HA.ok) { ctx.fillStyle = '#8a8a90'; ctx.fillRect(sx - 30, FLOOR_Y - 66, 26, 16); ctx.fillStyle = '#6a6a70'; ctx.fillRect(sx - 32, FLOOR_Y - 68, 30, 4); ctx.fillStyle = '#3a3a40'; ctx.fillRect(sx + 4, FLOOR_Y - 56, 28, 6); ctx.fillRect(sx + 30, FLOOR_Y - 55, 18, 3); }
        for (let k = 0; k < (cook ? 4 : 2); k++) { const ph = ((t * 0.012) + k / 4) % 1; ctx.fillStyle = `rgba(255,255,255,${0.25 * (1 - ph)})`; circle(sx - (HA.ok ? 14 : 17) + Math.sin(t * 0.04 + k) * (HA.ok ? 4 : 6), HA.ok ? FLOOR_Y + 26 - 92 * HA.K - ph * 34 : FLOOR_Y - 72 - ph * 60, HA.ok ? 4 + ph * 7 : 6 + ph * 10); }
        if (G.cookT > 0 && t % 10 < 5) { ctx.fillStyle = '#ffcc33'; circle(sx + (HA.ok ? 14 : 18) + rand(-4, 4), HA.ok ? FLOOR_Y + 24 - 86 * HA.K : FLOOR_Y - 60, 1.5); }
        if (Save.rocco && sprOK('rocco')) { const S = SPR.rocco.s.cook; ctx.save(); if (HA.ok) HA.sh(sx + 50 * HA.K, FLOOR_Y + 54, 18 * HA.K); ctx.translate(HA.ok ? sx + 50 * HA.K : sx - 58, HA.ok ? FLOOR_Y + 54 : FLOOR_Y + 66); ctx.scale(HA.ok ? 1.46 * HA.K : 1.35, HA.ok ? 1.46 * HA.K : 1.35); drawSpr('rocco', 0, 0, 1, 1, S[Math.floor(t / (cook ? 6 : 12)) % S.length], {}); ctx.restore(); }
        // hanging rack: pans, garlic, sausages
        if (HA.ok) HA.t('kitchen.rack', x + w * 0.4, 114 + (1 - HA.K) * 80, 92); else { ctx.fillStyle = '#3a3a3e'; ctx.fillRect(x + 20, 112, w * 0.5, 3); for (let i = 0; i < 4; i++) { const hx = x + 30 + i * w * 0.12, sw = Math.sin(t * 0.03 + i) * 0.06; ctx.save(); ctx.translate(hx, 115); ctx.rotate(sw); ctx.strokeStyle = '#555'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 10); ctx.stroke();
          if (i % 2) { ctx.fillStyle = '#3a3a3e'; ctx.fillRect(-2, 10, 4, 14); ctx.beginPath(); ctx.arc(0, 32, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(0, 32, 7, 0, 7); ctx.fill(); } else { ctx.fillStyle = '#efe6cc'; for (let g2 = 0; g2 < 3; g2++) circle(g2 * 4 - 4, 14 + g2 * 7, 4.5); } ctx.restore(); } }
        ctx.save(); if (HA.ok) { HA.t('x.saus', x + w * 0.4 - 62 * HA.K, 112 + (1 - HA.K) * 80, null, 44); ctx.globalAlpha = 0; } ctx.strokeStyle = '#8a3a2a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + w * 0.6 + i * 9, 116); ctx.quadraticCurveTo(x + w * 0.6 + i * 9 + 3, 130, x + w * 0.6 + i * 9 - 1, 140 + i * 3); ctx.stroke(); } ctx.restore();
        // shelf with jars + cans
        if (!HA.ok) { const shx = x + w * 0.72; ctx.fillStyle = '#5a3a22'; ctx.fillRect(shx, 150, w * 0.24, 4); ['#c84a2a', '#e8c040', '#5a8a3a', '#a0a0a8', '#c84a2a'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(shx + 4 + i * (w * 0.045), 136, w * 0.035, 14); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(shx + 4 + i * (w * 0.045), 139, w * 0.035, 3); });
        ctx.fillStyle = '#5a3a22'; ctx.fillRect(shx, 108, w * 0.24, 4); for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(200,230,240,0.55)'; ctx.fillRect(shx + 6 + i * w * 0.055, 92, w * 0.04, 16); ctx.fillStyle = ['#e8a030', '#8a3a2a', '#e8e0b0', '#5a3a2a'][i]; ctx.fillRect(shx + 7 + i * w * 0.055, 98, w * 0.04 - 2, 9); } }
        // recipe note
        ctx.save(); if (HA.ok) { ctx.translate(x + w - 35 * HA.K, FLOOR_Y + 24 - 128 * HA.K - 28); ctx.scale(0.62 * HA.K, 0.62 * HA.K); } else ctx.translate(x + w * 0.3, 196); ctx.rotate(-0.05); if (HA.ok) HA.d('lounge.paper', -38, -30, 78, 58); else { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-31, -21, 66, 46); ctx.fillStyle = '#f4ecd0'; ctx.fillRect(-33, -23, 66, 46); ctx.fillStyle = '#b8b098'; ctx.beginPath(); ctx.arc(0, -20, 2.5, 0, 6.29); ctx.fill(); } ctx.fillStyle = HA.ok ? '#1a1a1a' : '#c0281e'; ctx.font = 'bold 10px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('NO BRAINS', 0, -7, 60); ctx.fillText('IN THE SOUP!', 0, 5, 60); ctx.fillStyle = '#444'; ctx.font = 'italic bold 6.5px Barlow, sans-serif'; ctx.fillText('— the management', 0, 16, 60); ctx.textAlign = 'left'; ctx.restore();
        // table + chairs + plates
        let tx = HA.ok ? x + w * 0.3 : cx - w * 0.08, ty = FLOOR_Y + 66, tt = ty - 8; if (HA.ok) { for (const [px, n] of [[-72, 'kitchen.chairG'], [72, 'kitchen.chairR']]) HA.f(n, tx + px * HA.K, ty + 42, null, 78); const tb = HA.f('kitchen.table', tx, ty + 46, 118); tt = tb[1] + tb[3] * 0.44; } else { ctx.fillStyle = '#4a2e1a'; ctx.fillRect(tx - 62, ty, 6, 30); ctx.fillRect(tx + 56, ty, 6, 30); ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.roundRect(tx - 70, ty - 16, 140, 20, 4); ctx.fill(); ctx.fillStyle = '#c8b090'; ctx.fillRect(tx - 64, ty - 4, 128, 6); }
        for (const px of (HA.ok ? [-32 * HA.K, 32 * HA.K] : [-40, 0, 40])) { if (HA.ok) { HA.c(Save.mealReady || G.cookT > 0 ? 'x.stew' : 'x.plate', tx + px, tt, 24); continue; } const q = 1; ctx.fillStyle = '#eee'; ctx.beginPath(); ctx.ellipse(tx + px, tt, 11 * q, 4 * q, 0, 0, 7); ctx.fill(); if (Save.mealReady || G.cookT > 0) { ctx.fillStyle = '#c86a2a'; ctx.beginPath(); ctx.ellipse(tx + px, tt - 1, 7 * q, 2.5 * q, 0, 0, 7); ctx.fill(); } }
        if (!HA.ok) for (const px of [-86, 76]) { ctx.fillStyle = '#5a3a20'; ctx.fillRect(tx + px, ty - 30, 10, 40); ctx.fillRect(tx + px - 4, ty + 6, 18, 5); ctx.fillRect(tx + px - 2, ty + 10, 3, 22); ctx.fillRect(tx + px + 10, ty + 10, 3, 22); }
        if (HA.ok) mug(tx + 4 * HA.K, tt - 2, '#3a7ad0', true, t); else mug(tx + 22, ty - 6, '#3a7ad0', true, t);
        drawLeo(r, x, w, t);
      } else {
        // dusty, unbuilt
        if (HA.ok) { HA.f('dig2.crate', x + 38 * HA.K, FLOOR_Y + 34, 58); HA.f('dig2.crate', x + w * 0.26, FLOOR_Y + 30, 38); HA.f('dig2.crateC', x + w - 46 * HA.K, FLOOR_Y + 38, 68); HA.f('lab.covered', cx, FLOOR_Y + 36, 76); HA.d('lab.web', x + 2 + 52, WALL_T, -52, 52); HA.d('lab.web', x + w - 54, WALL_T, 52, 52); } else for (const [bx2, bw2, bh2] of [[x + 20, 50, 40], [x + 76, 36, 30], [x + w - 80, 60, 50]]) { ctx.fillStyle = '#6a4a2c'; ctx.fillRect(bx2, FLOOR_Y + 30 - bh2, bw2, bh2); ctx.strokeStyle = '#4a3018'; ctx.lineWidth = 2; ctx.strokeRect(bx2 + 2, FLOOR_Y + 32 - bh2, bw2 - 4, bh2 - 4); ctx.beginPath(); ctx.moveTo(bx2, FLOOR_Y + 30 - bh2); ctx.lineTo(bx2 + bw2, FLOOR_Y + 30); ctx.stroke(); }
        if (!HA.ok) { ctx.fillStyle = '#ddd8cc'; ctx.beginPath(); ctx.moveTo(cx - 50, FLOOR_Y + 40); ctx.quadraticCurveTo(cx - 40, FLOOR_Y - 40, cx, FLOOR_Y - 44); ctx.quadraticCurveTo(cx + 40, FLOOR_Y - 40, cx + 50, FLOOR_Y + 40); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(cx - 4, FLOOR_Y - 40, 3, 80);
        ctx.strokeStyle = 'rgba(220,220,220,0.4)'; ctx.lineWidth = 0.8; ctx.beginPath(); for (let k = 0; k < 5; k++) { ctx.moveTo(x + 2, WALL_T + 2); ctx.lineTo(x + 2 + Math.cos(k * 0.35) * 40, WALL_T + 2 + Math.sin(k * 0.35) * 40); } for (let rr = 10; rr < 40; rr += 9) { ctx.moveTo(x + 2 + rr, WALL_T + 2); ctx.arc(x + 2, WALL_T + 2, rr, 0, 1.4); } ctx.stroke(); }
        ctx.save(); ctx.translate(cx, 150); ctx.rotate(0.03); if (HA.ok) HA.d('lab.sign', -62, -26, 124, 52); else { ctx.fillStyle = '#b8935a'; ctx.fillRect(-56, -20, 112, 40); } ctx.fillStyle = '#2a1a10'; ctx.font = 'bold 13px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('FUTURE KITCHEN', 0, -2, 106); ctx.font = '8px Barlow, sans-serif'; ctx.fillText(`rescue the chef · stage 1-${TUNE.kitchen.unlockStage}`, 0, 12, 106); ctx.textAlign = 'left'; ctx.restore();
      }
      // bulb
      if (HA.ok) { ctx.fillStyle = '#2a2a2a'; ctx.fillRect(x + w * 0.62 - 0.5, WALL_T, 1, (1 - HA.K) * 60); ctx.save(); ctx.translate(0, (1 - HA.K) * 60); HA.bulb(x + w * 0.62, 1); ctx.restore(); } else { ctx.fillStyle = '#333'; ctx.fillRect(cx - 0.5, WALL_T, 1, 18); ctx.fillStyle = '#fff2c8'; circle(cx, WALL_T + 22, 4); }
    } else if (r.id === 'dig2' && Save.labBuilt) {
      if (HA.ok) { HA.wall('lab', x, w); HA.d('lab.pipe', x + 8, 86, w - 16, 34); HA.f('lab.barrel', x + w * 0.91, FLOOR_Y + 102, null, 56); } else { ctx.fillStyle = '#1e2a26'; ctx.fillRect(x, WALL_T, w, FLOOR_Y - WALL_T); ctx.fillStyle = '#2a3632'; ctx.fillRect(x, FLOOR_Y, w, FLOOR_B - FLOOR_Y); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1; ctx.beginPath(); for (let yy = FLOOR_Y; yy < FLOOR_B; yy += 20) { ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); } ctx.stroke(); }
      for (let k = 0; k < 2; k++) { const vx = HA.ok ? (k ? x + w - 30 * HA.K : x + 30 * HA.K) : x + w * (0.25 + k * 0.45), vy = FLOOR_Y - 10; ctx.save(); if (HA.ok) { ctx.translate(vx, vy); ctx.scale(HA.K, HA.K); ctx.translate(-vx, -vy); ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.ellipse(vx, vy + 44, 26, 4, 0, 0, 7); ctx.fill(); } if (!HA.ok) { ctx.fillStyle = '#3a4448'; ctx.fillRect(vx - 22, vy, 44, 14); } ctx.fillStyle = `rgba(80,255,140,${0.35 + Math.sin(t * 0.05 + k) * 0.08})`; ctx.fillRect(vx - 18, vy - 90, 36, 90); if (!HA.ok) { ctx.strokeStyle = '#8aa'; ctx.lineWidth = 2; ctx.strokeRect(vx - 18, vy - 90, 36, 90); } for (let q = 0; q < 4; q++) { const by2 = vy - ((t * 0.6 + q * 22 + k * 9) % 88); ctx.strokeStyle = 'rgba(220,255,230,0.6)'; ctx.beginPath(); ctx.arc(vx - 8 + q * 5, by2, 2.5, 0, 7); ctx.stroke(); } if (HA.ok) HA.hole(k ? 'lab.tank2' : 'lab.tank1', vx - 18, vy - 90, 36, 90); else { ctx.fillStyle = '#3a4448'; ctx.fillRect(vx - 22, vy - 98, 44, 10); } ctx.restore(); }
      if (HA.ok) { HA.f('lab.cab', x + w * 0.635, FLOOR_Y + 24, null, 100); const S = HA.holeAt('lab.pc', x + w * 0.37, FLOOR_Y + 24, 56); ctx.fillStyle = '#0a140e'; ctx.fillRect(S[0], S[1], S[2], S[3]); ctx.save(); ctx.beginPath(); ctx.rect(S[0], S[1], S[2], S[3]); ctx.clip(); ctx.fillStyle = '#33ff88'; ctx.font = (S[2] > 34 ? 6 : 4.5) + 'px monospace'; for (let k = 0; k < 3; k++) ctx.fillText(hash(Math.floor(t / 20) + k) > 0.5 ? '1010 OK' : 'SCAN...', S[0] + 2, S[1] + 7 + k * (S[2] > 34 ? 7 : 5.5)); ctx.restore(); }
      else { ctx.fillStyle = '#111'; ctx.fillRect(x + w * 0.42, 110, w * 0.18, 50); ctx.fillStyle = '#33ff88'; ctx.font = '7px monospace'; for (let k = 0; k < 5; k++) ctx.fillText(hash(Math.floor(t / 20) + k) > 0.5 ? '1010 OK' : 'SCAN...', x + w * 0.43, 122 + k * 8); }
      if (HA.ok) HA.f('lab.desk', x + w * 0.26, FLOOR_Y + 96, 112); else { ctx.fillStyle = '#5a4630'; ctx.fillRect(x + 10, FLOOR_Y + 40, w - 20, 8); } if (!HA.ok) for (let k = 0; k < 4; k++) { ctx.fillStyle = ['#4f4', '#f44', '#44f', '#ff4'][k]; ctx.globalAlpha = 0.6; ctx.fillRect(x + 20 + k * 18, FLOOR_Y + 28, 8, 12); ctx.globalAlpha = 1; }
      ctx.save(); ctx.translate(x + w / 2, FLOOR_Y - 120); if (HA.ok) HA.d('lab.sign', -44, -15, 88, 30); else { ctx.fillStyle = '#c8a050'; ctx.fillRect(-36, -10, 72, 20); } ctx.fillStyle = '#1a1a1a'; ctx.font = 'bold 11px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`RESEARCH ${LAB_RES.filter(q => Lab(q[0])).length}/${LAB_RES.length}`, 0, 4, 68); ctx.textAlign = 'left'; ctx.restore();
      drawLeo(r, x, w, t); if (HEROES.aris) drawResident('aris', x + w * (HA.ok ? 0.68 : 0.62), FLOOR_Y + (HA.ok ? 100 : 90), -1, ['Fascinating...', 'Don\'t touch the green one.', 'Steel walls. Science!', 'I can explain. Later.'], t, 5, 1.2);
      ctx.globalCompositeOperation = 'lighter'; glow(x + w / 2, FLOOR_Y - 60, 140, 'rgba(60,255,140,0.12)'); ctx.globalCompositeOperation = 'source-over';
    } else {
      // undug rock + dirt
      if (HA.ok) HA.wall('dig', x, w, 0.18); else { ctx.fillStyle = '#3a2a1e'; ctx.fillRect(x, WALL_T, w, FLOOR_B - WALL_T);
      for (let i = 0; i < 40; i++) { const h1 = hash(i + x), h2 = hash(i * 3 + x); ctx.fillStyle = ['#4a3a2a', '#2a1e14', '#5a4a3a', '#3e3e40'][i % 4]; ctx.beginPath(); ctx.ellipse(x + h1 * w, WALL_T + h2 * (FLOOR_B - WALL_T), 6 + hash(i * 7) * 14, 4 + hash(i * 9) * 9, h1 * 3, 0, 7); ctx.fill(); } }
      if (!HA.ok) { ctx.fillStyle = '#1a120c'; ctx.beginPath(); ctx.moveTo(x + w * 0.15, FLOOR_B); ctx.quadraticCurveTo(x + w * 0.2, FLOOR_Y - 40, x + w * 0.5, FLOOR_Y - 60); ctx.quadraticCurveTo(x + w * 0.8, FLOOR_Y - 40, x + w * 0.85, FLOOR_B); ctx.fill(); }
      if (HA.ok) { HA.mine(x, w, r.id === 'dig2' ? 'dig2.lantern' : 'dig1.lantern', r.id === 'dig1'); if (r.id === 'dig1') { HA.lean('dig1.pick', x + w * 0.16, FLOOR_Y + 14, 67, 0.16); HA.lean('dig1.shovel', x + w * 0.3, FLOOR_Y + 14, 61, 0.1); { const bw = HA.sz('dig1.barrow', 100)[0]; ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.beginPath(); ctx.ellipse(x + w * 0.62 + bw * 0.06, FLOOR_Y + 98, bw * 0.46, 7 * HA.K, 0, 0, 7); ctx.fill(); HA.b('dig1.barrow', x + w * 0.62, FLOOR_Y + 100, 100); } HA.f('dig1.rocks', x + w * 0.16, FLOOR_Y + 104, Math.min(58, w * 0.3)); }
        else { HA.d('dig2.pipe', x + 24, 160, 58 * HA.K, 58 * HA.K); HA.f('dig2.crateC', x + w * 0.24, FLOOR_Y + 34, 49); HA.f('dig2.bucketG', x + w * 0.62, FLOOR_Y + 38, 25); HA.f('dig2.bucketR', x + w * 0.8, FLOOR_Y + 40, 25); HA.f('dig2.rubble', x + w * 0.3, FLOOR_Y + 104, 67); HA.f('dig2.b2', x + w - 32, FLOOR_Y + 100, 41); } } else {
      ctx.save(); ctx.translate(x + w * 0.3, FLOOR_Y + 60); ctx.rotate(-0.4); ctx.fillStyle = '#7a5a34'; ctx.fillRect(-2, -50, 4, 60); ctx.fillStyle = '#9a9aa0'; ctx.beginPath(); ctx.moveTo(-18, -50); ctx.quadraticCurveTo(0, -60, 18, -50); ctx.lineTo(0, -54); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(x + w * 0.66, FLOOR_Y + 66); ctx.rotate(0.25); ctx.fillStyle = '#7a5a34'; ctx.fillRect(-2, -60, 4, 54); ctx.fillStyle = '#8a8a90'; ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(9, -8); ctx.lineTo(6, 12); ctx.lineTo(-6, 12); ctx.fill(); ctx.restore(); }
      ctx.save(); if (HA.ok) { const d1 = r.id === 'dig1', sk = d1 ? Math.min(1, (w - 70) / 92) : 1; ctx.translate(d1 ? x + (w - 60) / 2 : x + w / 2, FLOOR_Y - 76); ctx.scale(sk, sk); } else ctx.translate(x + w / 2, FLOOR_Y - 10); ctx.rotate(-0.04); if (HA.ok) HA.d('lab.sign', -46, -17, 92, 34); else { ctx.fillStyle = '#a07a48'; ctx.fillRect(-40, -12, 80, 24); } ctx.fillStyle = '#2a1a10'; ctx.font = 'bold 10px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(r.id === 'dig2' ? 'LAB' : 'WORKSHOP', 0, 0, 76); ctx.font = '7px Barlow, sans-serif'; ctx.fillText(r.id === 'dig2' ? (labOpen() ? 'tap to open' : `clear stage 1-${TUNE.lab.unlockStage}`) : 'coming soon', 0, 9, 76); ctx.textAlign = 'left'; ctx.restore();
      if (r.id === 'dig1' && HA.ok) HA.d('dig2.ladder', x + w - 58, 36, 30, FLOOR_Y - 16); else if (r.id === 'dig1') { ctx.strokeStyle = '#6a5a40'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + w - 18, 40); ctx.lineTo(x + w - 18, FLOOR_Y + 20); ctx.moveTo(x + w - 38, 40); ctx.lineTo(x + w - 38, FLOOR_Y + 20); for (let yy = 50; yy < FLOOR_Y + 20; yy += 18) { ctx.moveTo(x + w - 38, yy); ctx.lineTo(x + w - 18, yy); } ctx.stroke(); }
    }
  }
  if (!HA.ok) for (let i = 1; i < rooms.length; i++) { const x = rooms[i].x; ctx.fillStyle = '#1a1210'; ctx.fillRect(x - 5, WALL_T - 6, 10, FLOOR_B - WALL_T + 6); }
  ctx.fillStyle = '#1a1210'; ctx.fillRect(0, FLOOR_B, VW, VIEW_H - FLOOR_B); if (HA.ok) HA.divs(G.baseDown); else { ctx.fillStyle = '#0e0a0c'; ctx.fillRect(0, WALL_T - 4, 14, FLOOR_B); ctx.fillRect(VW - 14, WALL_T - 4, 14, FLOOR_B); }
  ctx.globalCompositeOperation = 'lighter';
  for (const r of rooms) { const cx = r.x + r.w / 2; if (r.id === 'kitchen') { glow(HA.ok ? r.x + r.w * 0.62 : cx, WALL_T + 30, Save.kitchen ? 220 : 120, Save.kitchen ? 'rgba(255,200,120,0.3)' : 'rgba(255,230,180,0.15)'); if (Save.kitchen) glow(r.x + r.w * 0.62, FLOOR_Y - 20, 70, `rgba(255,120,40,${0.2 + Math.sin(G.time * 0.2) * 0.05})`); } else glow(cx, FLOOR_Y - 40, 90, 'rgba(255,160,80,0.06)'); if (HA.ok) HA.light(r); }
  ctx.globalCompositeOperation = 'source-over';
  ctx.textAlign = 'center';
  for (const r of rooms) { const I = ROOM_INFO[r.id], lx = r.x + r.w / 2, sel = roomOpen === r.id; ctx.fillStyle = sel ? 'rgba(255,0,51,0.75)' : 'rgba(0,0,0,0.6)'; const ly = FLOOR_B + 6, lw = Math.min(170, r.w - 8); ctx.beginPath(); ctx.roundRect(lx - lw / 2, ly, lw, 30, 15); ctx.fill(); ctx.fillStyle = '#fff'; let fs = 19; ctx.font = fs + 'px Bebas Neue, Impact, sans-serif'; const ic = HA.ok && HA.icon(r.id), lbl = ic ? trS(I.name) : I.icon + ' ' + trS(I.name); while (fs > 12 && ctx.measureText(lbl).width > lw - (ic ? 36 : 10)) { fs--; ctx.font = fs + 'px Bebas Neue, Impact, sans-serif'; } if (ic) { const tw2 = ctx.measureText(lbl).width, x0 = lx - (tw2 + 26) / 2; HA.ic(ic, x0 + 11, ly + 15, 22); ctx.fillText(lbl, x0 + 26 + tw2 / 2, ly + 21); } else ctx.fillText(lbl, lx, ly + 21); if (roomBadge(r.id)) { ctx.fillStyle = '#ffcc33'; circle(lx + lw / 2 - 4, ly, 6 + Math.sin(G.time * 0.15)); ctx.fillStyle = '#000'; ctx.font = 'bold 9px Barlow, sans-serif'; ctx.fillText('!', lx + lw / 2 - 4, ly + 3); } }
  ctx.textAlign = 'left';
  const vg = ctx.createRadialGradient(VW / 2, VIEW_H / 2, VIEW_H * 0.35, VW / 2, VIEW_H / 2, VW * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.7)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VIEW_H);
}
function flushSfx() {
  const c = A.ctx; if (!c || !Cfg.sfx) return; const T0 = c.currentTime, nz = (t0, dur) => { const s = c.createBufferSource(); s.buffer = A.nbuf; s.loop = true; s.start(t0, Math.random()); s.stop(t0 + dur); return s; };
  A.tone(1700, 'square', 0.025, 0.05, 900); A.noise(0.05, 0.2, 'highpass', 3000); A.tone(260, 'triangle', 0.06, 0.05, 180, 0.06);
  { const s = nz(T0 + 0.12, 3.4), bp = c.createBiquadFilter(), g = c.createGain(); bp.type = 'bandpass'; bp.Q.value = 0.9; bp.frequency.setValueAtTime(450, T0 + 0.12); bp.frequency.linearRampToValueAtTime(1500, T0 + 0.7); bp.frequency.linearRampToValueAtTime(950, T0 + 2.2); bp.frequency.linearRampToValueAtTime(380, T0 + 3.3);
    g.gain.setValueAtTime(0.0001, T0 + 0.12); g.gain.exponentialRampToValueAtTime(0.55, T0 + 0.5); g.gain.setValueAtTime(0.55, T0 + 1.5); g.gain.exponentialRampToValueAtTime(0.0001, T0 + 3.5); s.connect(bp); bp.connect(g); g.connect(A.master); }
  for (let k = 0; k < 16; k++) { const f = 280 + Math.random() * 520; A.tone(f, 'sine', 0.07 + Math.random() * 0.05, 0.045, f * 0.4, 0.8 + k * 0.12 + Math.random() * 0.06); }
  A.tone(190, 'sine', 0.25, 0.09, 70, 2.55); A.tone(150, 'sine', 0.3, 0.08, 55, 2.85); A.tone(120, 'sine', 0.22, 0.06, 50, 3.1);
  { const s = nz(T0 + 3.0, 2.6), bp = c.createBiquadFilter(), g = c.createGain(); bp.type = 'bandpass'; bp.Q.value = 3; bp.frequency.setValueAtTime(1800, T0 + 3.0); bp.frequency.linearRampToValueAtTime(3600, T0 + 5.4);
    g.gain.setValueAtTime(0.0001, T0 + 3.0); g.gain.exponentialRampToValueAtTime(0.07, T0 + 3.4); g.gain.exponentialRampToValueAtTime(0.0001, T0 + 5.6); s.connect(bp); bp.connect(g); g.connect(A.master); }
}
function baseTap(cx, cy) {
  if (G.state !== 'base' || !$('heroScreen').classList.contains('hidden')) return;
  if (G.slide > 0.01 && G.slide < 0.99) return;
  { const rp = $('roomPanel'); if (!rp.classList.contains('hidden')) { const R = rp.getBoundingClientRect(); if (cx < R.left || cx > R.right || cy < R.top || cy > R.bottom) { const was = roomOpen, x2 = cx / SCALE, y2 = cy / SCALE; SFX.click(); closeRoom(); if (G.state !== 'base') return; if (y2 > WALL_T - 10 && y2 < VIEW_H) for (const r of baseRooms()) if (x2 > r.x && x2 < r.x + r.w && r.id !== was) { openRoom(r.id); break; } } return; } } // v40: tap outside closes the window; tapping another room opens it right away
  const x = cx / SCALE, y = cy / SCALE; if (G.outpost) { opTap(x, y); return; } if (G.garage) { garageTap(x, y); return; } if (y < WALL_T - 10 || y > VIEW_H) return;
  if (!G.baseDown && Save.pinchy && G.crabPos && Math.hypot(x - G.crabPos.x, y - G.crabPos.y) < 30) { pinchMe(); return; }
  if (!G.baseDown && G.catPos && Math.hypot(x - G.catPos.x, y - G.catPos.y) < 34) { petCat(); return; }
  if (!G.baseDown && G.duckPos && !G.duckA && Math.hypot(x - G.duckPos.x, y - G.duckPos.y) < 22) { G.duckA = { t: 0 }; A.tone(1100, 'square', 0.07, 0.04, 1700); return; }   // v69.7: rubber duck
  if (!G.baseDown) for (const [wx, wy, ww, wh] of Object.values(G.winR || {})) if (x > wx - 8 && x < wx + ww + 8 && y > wy - 8 && y < wy + wh + 8) { const k = wx < VW / 2 ? 'winL' : 'winR'; Save[k] = !Save[k]; Save.winTold = true; $('winTip').classList.add('hidden'); saveGame(); Amb.win(); sfx('win', () => { A.noise(0.12, 0.25, 'lowpass', 400); A.tone(140, 'sine', 0.1, 0.06, 80); }); return; }
  for (const r of baseRooms()) if (x > r.x && x < r.x + r.w) { openRoom(r.id); return; }
}
canvas.addEventListener('click', e => baseTap(e.clientX, e.clientY));
let swY = null; canvas.addEventListener('touchstart', e => { if (G.state === 'base') swY = e.touches[0].clientY; }, { passive: true });
canvas.addEventListener('touchend', e => { if (G.state !== 'base' || swY === null) return; const dy = e.changedTouches[0].clientY - swY; swY = null; if (Math.abs(dy) > 60 && (dy < 0) !== !!G.baseDown) $('downBtn').click(); }, { passive: true });
