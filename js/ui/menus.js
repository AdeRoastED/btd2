'use strict';
const LANGS = [['en', 'EN'], ['it', 'IT'], ['es', 'ES'], ['th', 'ไทย']];
const FLAG = { en: '<rect width="60" height="30" fill="#012169"/><path d="M0 0L60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0L60 30M60 0L0 30" stroke="#C8102E" stroke-width="2.4"/><path d="M30 0V30M0 15H60" stroke="#fff" stroke-width="10"/><path d="M30 0V30M0 15H60" stroke="#C8102E" stroke-width="6"/>', it: '<rect width="20" height="30" fill="#009246"/><rect x="20" width="20" height="30" fill="#fff"/><rect x="40" width="20" height="30" fill="#CE2B37"/>', es: '<rect width="60" height="30" fill="#AA151B"/><rect y="7.5" width="60" height="15" fill="#F1BF00"/>', th: '<rect width="60" height="30" fill="#A51931"/><rect y="5" width="60" height="20" fill="#F4F5F8"/><rect y="10" width="60" height="10" fill="#2D2A4A"/>' };
function T() { return I18N[Cfg.lang] || I18N.en; }
function applyLang() {
  const L = T(), set = (id, v) => { const e = $(id); if (e) e.textContent = v; }, lab = (id, a, n) => { const e = document.querySelector(`label[for="${id}"]`); if (e) e.innerHTML = a + (n ? ` <span style="font-size:.7rem;color:#999">${n}</span>` : ''); };
  document.documentElement.lang = Cfg.lang || 'en';
  set('menuSub', L.sub); set('lgBlood', L.blood); set('playLbl', L.play); const tl = (id, v) => { const e = $(id); if (e && e.querySelector('.tl')) e.querySelector('.tl').textContent = v; }; tl('baseBtn', L.hideout); tl('shopBtn', L.shop); tl('survBtn', L.surv); tl('msBtn', L.ms); tl('appBtn', L.app); tl('dexBtn', L.dex); tl('kmBtn', L.km);
  set('lgSetTitle', L.setT); lab('cfgSfx', L.sfx); lab('cfgMusic', L.music); lab('cfgShake', L.shake); lab('cfgGore', L.gore); lab('cfgAim', L.aim); lab('cfgVib', L.vib); lab('cfgTest', L.test, L.testN); lab('cfgHQ', L.hq, L.hqN); lab('cfgAuto', L.auto); lab('cfgBig', L.big);
  set('lgLabel', L.lang); set('lgReset', L.reset); set('resetBtn', L.resetB); set('ctrlBtn', L.ctrl); set('creditsBtn', L.credits); set('settingsBack', L.back);
  try { trAll(); } catch (e) { }
  set('lgRaids', TX('raids'));
  const lb = $('langBtns'); if (lb) { lb.innerHTML = ''; LANGS.forEach(([k, n]) => { const b = document.createElement('button'); b.innerHTML = `<svg viewBox="0 0 60 30" width="40" height="20" style="display:block;border-radius:2px">${FLAG[k]}</svg>`; b.title = n; b.setAttribute('aria-label', n); b.className = (Cfg.lang || 'en') === k ? 'on' : ''; b.onclick = () => { Cfg.lang = k; saveCfg(); applyLang(); refreshMenu(); try { SFX.click(); } catch (e) { } }; lb.appendChild(b); }); }
}
const MENU_LINES = ['Get your thumbs ready to kill. 👍💀', 'Two thumbs. Zero mercy.', 'Thumbs warmed up? The dead are waiting.', 'Left thumb runs. Right thumb kills. Easy.', 'Wash your thumbs after. Seriously.'];
function drawAvatars() {
  const r = $('avRow'); if (!r) return; r.innerHTML = '';
  for (const id of HERO_ORDER) { const b = document.createElement('div'); b.className = 'av' + (G.hero === id ? ' on' : ''); b.innerHTML = `<canvas width="70" height="70"></canvas><span>${HEROES[id].name}</span>`; r.appendChild(b);
    const c = b.querySelector('canvas').getContext('2d'); withCtx(c, () => { c.fillStyle = HEROES[id].color + '44'; c.fillRect(0, 0, 70, 70); if (!(sprOK(id) && drawSprFace(c, id, 70))) { c.setTransform(2.6, 0, 0, 2.6, 31, 182); drawHero(fakeHero(id, { face: 1 }), true); } });
    b.onclick = () => { A.init(); SFX.click(); G.hero = id; Save.lastHero = id; if (Save.companion === id) Save.companion = HERO_ORDER.find(h => h !== id); saveGame(); drawAvatars(); heroAct[id] = performance.now(); }; }
  const pa = $('playAs'); if (pa) pa.textContent = T().playAs + ' ' + HEROES[G.hero].name;
}
function tileBadge(id, n, pre) { const e = $(id); if (!e) return; const b = e.querySelector('.badge'); if (!b) return; const nw = (Save.menuNew || {})[id]; b.textContent = n ? (pre || '') + n : nw ? T().newTag : ''; b.classList.toggle('on', !!(n || nw)); e.classList.toggle('hot', !!n); }
/* v45: new players unlock one menu button per stage (any difficulty). Buttons a player already has stay. */
const stagesDone = n => anyProg(p => !!p.cleared[0] || (p.subs[0] || 0) >= n);
const MENU_UNLOCK = { msBtn: () => stagesDone(1), survBtn: () => stagesDone(2), baseBtn: () => stagesDone(3), shopBtn: () => stagesDone(4), dexBtn: () => Save.st.kills >= 100, kmBtn: () => anyProg(p => !!p.cleared[0]), appBtn: () => !isApp() };
const UNLOCK_LINES = { msBtn: ['MISSIONS', 'Daily jobs = free blood and food.'], survBtn: ['SURVIVORS', 'Your heroes level up. Check them here.'], baseBtn: ['HIDEOUT', 'Home sweet bunker. The Lab is open downstairs.'], shopBtn: ['SHOP', 'Spend your blood. Frost bombs, weapons…'], dexBtn: ['ZOMBIES', 'Know your enemy.'], kmBtn: ['KILL MAP', 'Every street you cleared, every zombie you dropped.'] };
let menuQ = [];
const menuOn = id => (UNLOCK_ALL && id !== 'appBtn') || !!(Cfg.test && id !== 'appBtn') || (Save.menuSeen && Save.menuSeen[id] && id !== 'appBtn') || MENU_UNLOCK[id]();
function menuUnlocks() {
  const firstTime = !Save.menuSeen; Save.menuSeen = Save.menuSeen || {}; Save.menuNew = Save.menuNew || {}; let changed = false;
  if (firstTime) { for (const id in MENU_UNLOCK) if (MENU_UNLOCK[id]()) Save.menuSeen[id] = true; changed = true; }
  for (const id in MENU_UNLOCK) { const on = menuOn(id); $(id).classList.toggle('locked', !on);
    if (on && !Save.menuSeen[id]) { Save.menuSeen[id] = true; changed = true; if (Save.st.runs >= 1 && id !== 'appBtn') { Save.menuNew[id] = true; if (UNLOCK_LINES[id]) menuQ.push(id); } } }
  if (changed) saveGame();
  // v45: one line for each newly unlocked button, shown once the main menu is on screen
  if (menuQ.length && G.state === 'menu' && !$('startScreen').classList.contains('hidden')) { const q = menuQ.slice(); menuQ = []; q.forEach((id, i) => setTimeout(() => { const L = UNLOCK_LINES[id]; banner('🔓 NEW: ' + L[0], L[1]); }, 500 + i * 2600)); }
  for (const id of ['baseBtn', 'shopBtn', 'survBtn', 'appBtn']) tileBadge(id, 0);
  for (const id in UNLOCK_LINES) { const e = $(id); if (e) e.title = UNLOCK_LINES[id][1]; }
  { const tt = $('tutTile'); if (tt) tt.classList.toggle('locked', !(Save.tut2 && !anyProg(p => !!p.cleared[0]))); } // v50: tutorial on the menu until chapter 1 is cleared
  const vis = Object.keys(MENU_UNLOCK).filter(id => !$(id).classList.contains('locked')).length + ($('tutTile') && !$('tutTile').classList.contains('locked') ? 1 : 0);
  $('menuTiles').style.display = vis ? '' : 'none'; $('menuTiles').style.gridTemplateColumns = `repeat(${vis <= 4 ? 2 : vis <= 6 ? 3 : 4},minmax(0,1fr))`; $('menuTiles').style.maxWidth = vis >= 7 ? '560px' : '470px';
  const pa = $('playAs'); if (pa) pa.textContent = T().playAs + ' ' + HEROES[G.hero].name;
}
function refreshMenu() {
  try { artBannerCheck(); } catch (e) {}
  try { drawAvatars(); } catch (e) {}
  try { tileBadge('msBtn', missionsReady()); } catch (e) {}
  try { const n = LEVELS.reduce((a, q, i) => { const c2 = kmClaimed(i), m = KM_MS[c2]; return a + (m && ((Save.lk || {})[i] || 0) >= m[0] ? 1 : 0); }, 0); tileBadge('kmBtn', n, '🎁'); } catch (e) {}
  try { tileBadge('dexBtn', trophyReady(), '🏆'); } catch (e) {}
  try { menuUnlocks(); } catch (e) { console.error(e); }
  $('menuBlood').textContent = Save.blood;
  const TL = T(); $('menuNote').textContent = (Save.raids < 1 && Save.cleared[0] ? TL.attack + ' · ' : '') + (isTouch ? TL.lines[Math.floor(Date.now() / 1000) % TL.lines.length] : TL.pc);
}
const ZINFO = [
  ['shambler', 'Shambler', 'Slow, hungry and everywhere. The classic.', 'Keep moving and they never catch you.'],
  ['sprinter', 'Sprinter', 'Was a marathon runner. Still is.', 'Back away while you shoot.'],
  ['puker', 'Puker', 'Spits acid that burns the floor.', 'Never stand in the green puddles.'],
  ['armored', 'Armored', 'Riot gear, takes half damage.', 'Fire and explosions cook it fast.'],
  ['dog', 'Rabid Dog', 'Fast, low and very bitey.', 'Ben\'s smash hits them before they jump.'],
  ['scrambler', 'Crawler', 'Lost its legs. Not its teeth.', 'Hard to see in the dark. Listen.'],
  ['bloater', 'Bloater', 'Pops into a toxic gas cloud.', 'Kill it from far away.'],
  ['screecher', 'Screecher', 'Its scream makes the horde faster.', 'Always kill it first.'],
  ['riot', 'Riot Cop', 'Its shield blocks shots from the front.', 'Melee breaks the guard. Or flank it.'],
  ['spiker', 'Spiker', 'Fires bone shards from range.', 'Zig-zag and close the gap.'],
  ['brute', 'Brute', 'Huge. Charges like a truck.', 'Roll sideways when it winds up.'],
  ['ghoul', 'Ghoul', 'Turns see-through. Bullets pass through.', 'Wait for it to come back. Explosions still hit.'],
  ['hoarder', 'Hoarder', 'Stole every toilet roll in town. Runs away.', 'Catch him before he escapes: big blood jackpot.'],
  ['conductor', 'Conductor', 'Blows his whistle, crawlers come running.', 'Kill him before he gets close.'],
  ['splitter', 'Splitter', 'Failed clone. Kill it and you get two.', 'Save an area attack for the halves.'],
  ['mourner', 'Mourner', 'Her candle heals the zombies around her.', 'She hides at the back. Go get her first.'],
  ['mannequin', 'Mannequin', 'Freezes when you look at it. Moves when you don\'t.', 'Keep your aim on it while you back away.'],
  ['diver', 'Diver', 'Climbs out of puddles. Lunges from close.', 'Stay away from the water.'],
  ['balloon', 'Balloon Head', 'Floats over barricades. Pops into gas.', 'Shoot it far away, never up close.'],
  ['drone', 'Drone', 'Small, fast, never alone.', 'An area attack clears the whole swarm.']
];
const BOSS_ICON = { ironhide: '🛡️', matriarch: '🕷️', subjectzero: '🧪', necromancer: '💀', manager: '📢', barnacle: '⚓', ringmaster: '🎩', mother: '🫀' };
function zombiePreview(cv, type, known) {
  const c2 = cv.getContext('2d'); cv.width = 108; cv.height = 124; const d = ZT[type];
  const z = { type, d, x: 54, y: 108, r: d.r, vx: 0.8, vy: 0, hp: 1, max: 1, spd: 1, face: 1, flash: 0, stun: 0, burn: 0, walk: 1.3, t: 30, atkT: 99, state: 'walk', st: 0, emerge: 0, dead: false, buffT: 0, phased: false, fa: 0, moved: 1, look: d.look };
  const gt = G.time; try { withCtx(c2, () => { c2.setTransform(1.5, 0, 0, 1.5, -27, -52); drawEnemy(z); }); } catch (e) {} G.time = gt;
  if (!known) { c2.setTransform(1, 0, 0, 1, 0, 0); c2.globalCompositeOperation = 'source-in'; c2.fillStyle = '#1a0a0e'; c2.fillRect(0, 0, 108, 124); c2.globalCompositeOperation = 'source-over'; c2.fillStyle = '#663'; c2.font = 'bold 30px Bebas Neue, Impact'; c2.textAlign = 'center'; c2.fillText('?', 54, 74); }
}
const HERO_STORY = {
  leo: { title: 'Leo · The Last Encore', bio: 'Maya\'s little brother. Guitarist. Very loud.', text: ['Leo played guitar in a band called The Rotten Apples. The night the dead rose, they had their first real gig downtown. Forty people came. It was the best night of his life for about eleven minutes.', 'He hid in the Metro with the band\'s gear for weeks, living on vending-machine snacks. He scratched "LEO WAS HERE" on every wall he passed, hoping his sister would see it.', 'He builds things with his dad\'s old nail gun and the band\'s speakers. He says the dead hate bass. He might be right.'] },
  maya: { title: 'Maya · The Hardware Store', bio: 'Grew up hunting with her dad. Never misses twice.', text: ['Before the dead walked, Maya sold nails and paint at her dad\'s hardware store on 5th Street. On weekends they went hunting in the hills, and she was always the better shot.', 'The night it started, her little brother Leo went downtown to see a concert. He never came home. Maya grabbed the crossbow off the wall, filled a backpack with everything useful in the store, and walked toward the screams.', 'She is still looking for Leo. Every safe house, every basement, she checks the walls for his name.'] },
  ben: { title: 'Ben · Coach', bio: 'High school baseball coach. Laughs too loud. Hits harder.', text: ['Ben coached the Eastside Tigers for twelve years. They never won a single game, but he loved every kid on that team.', 'When the dead came, the team was at practice. Ben locked the gate, gave a speech nobody remembers, and walked all twelve kids to the stadium with nothing but his bat. Every single one made it.', 'The bat is signed by the whole team. He talks to it sometimes. Also, yes, he wrote "BEN WAS HERE" on the toilet wall.'] },
  aris: { title: 'Dr. Aris · Night Shift', bio: 'ER doctor. Knows more about the Lab than he says.', text: ['Dr. Aris was working the night shift at St. Jude when an ambulance arrived from the city lab. The patient had no pulse. Then he sat up.', 'Aris has seen the paperwork. He knows the words "Subject Zero". He hasn\'t told the others yet, because he isn\'t sure they would forgive him for what he signed.', 'The flare gun came from his sailboat. He hasn\'t sailed in years. He plans to, when this is over.'] },
  chloe: { title: 'Chloe · Rooftop Express', bio: 'Parkour runner and pizza courier. Fastest girl in the city.', text: ['Chloe delivered pizzas across the rooftops faster than any scooter. Thirty minutes or less, or it\'s free. It was never free.', 'When the streets filled with the dead, she just stayed up high. She knows every ledge, every fire escape, every gap she can jump. The knives belonged to her grandmother, who taught her to throw them at a cork board in the kitchen.', 'She never stops talking. The others pretend to hate it. They don\'t.'] }
};
let survSel = null;
function hintToast(t) { banner('???', t); }
let survSub = 0;
function openSurvivors(id) {
  survSel = id || survSel || G.hero || 'maya'; const tabs = $('survTabs'); tabs.innerHTML = '';
  for (const h of HERO_ORDER) { const b = document.createElement('button'); b.textContent = HEROES[h].name; if (h === survSel) b.className = 'on'; b.onclick = () => { SFX.click(); openSurvivors(h); }; tabs.appendChild(b); }
  if (!Save.leo) { const b = document.createElement('button'); b.textContent = '???'; b.style.opacity = 0.6; b.onclick = () => { SFX.click(); hintToast('Someone is still out there... Clear the Abandoned Metro, then play RESCUE LEO.'); }; tabs.appendChild(b); }
  const H = HEROES[survSel], S = HERO_STORY[survSel], lv = wLevel(survSel), read = (Save.storyRead || {})[survSel];
  const gq = k => (Save.gear || {})[survSel + '_' + k], hp = Math.round(H.hp * heroStat(survSel, 'hp') * (gq(1) ? 1.1 : 1)), dmg = Math.round((heroStat(survSel, 'dmg') * wMul(survSel) * (gq(0) ? 1.1 : 1) - 1) * 100);
  $('survInfo').className = 'sv' + (survSub || 0); $('survInfo').innerHTML = `<div class="svSub"><button data-s="0" class="${survSub ? '' : 'on'}">📊 STATS & SKILLS</button><button data-s="1" class="${survSub ? 'on' : ''}">🎒 GEAR · 👑 POINTS</button></div><div class="svM"><h2>${H.name} <small>${H.role} · ⭐ ${lvTxt(heroInfo(survSel), TUNE.hero.maxLv)}</small></h2><div class="bio">${S.bio}</div>
    <div class="sgrid"><div>❤ HEALTH<b>${hp}</b></div><div>👟 SPEED<b>${(H.speed * heroStat(survSel, 'spd')).toFixed(1)}</b></div><div>🛡 ARMOR<b>${Math.round(H.armor * 100)}%</b></div><div>⚔ ATK/SEC<b>${(60 / H.atkCd).toFixed(1)}</b></div>
    <div>🔪 DAMAGE<b>+${dmg}%</b></div><div>⭐ LEVEL<b>${heroLv(survSel)}/${TUNE.hero.maxLv}</b></div><div>☠ KILLS<b>${Save.st.heroK[survSel] || 0}</b></div><div>⚡ CHARGE<b>+${Math.round((heroStat(survSel, 'spc') * (gq(2) ? 1.15 : 1) - 1) * 100)}%</b></div></div>
    <div class="skl a"><b>⚔ ${H.atk}</b> · ${HERO_TRAIT[survSel]} · <span style="color:#7cf">${lvTxt(wInfo(survSel), WMAX)}</span></div>
    <div class="skl"><b>⚡ ${H.spcName}</b> · ${H.spc} · <span style="color:#7cf">${lvTxt(spInfo(survSel), TUNE.special.maxLv)}</span> ${btrRow('spB', survSel)}</div>
    <div class="skl u"><b>☠ ${H.ultName}</b> · ${H.ult} (recharges in ${Math.round(DIFFS[Save.diff || 0].ult * (gq(3) ? 1 - TUNE.ult.gearCut : 1) * (1 - btrLv('ulB', survSel) * BTR.ult))}s) ${btrRow('ulB', survSel)}</div></div>
    <div class="svR"><div class="svH">🎒 GEAR</div><div class="gear2">${GEAR[survSel].map((g, i) => { const own = (Save.gear || {})[survSel + '_' + i]; return `<div class="${own ? 'on' : ''}" data-g="${i}"><span>${own ? g[0] : '🔒'}</span><i>${['+10% DMG', '+10% HP', '+15% ⚡', 'ULT -12%'][i]}</i></div>`; }).join('')}</div><div class="gnote" id="gNote">${(() => { const o = [0, 1, 2, 3].filter(i => (Save.gear || {})[survSel + '_' + i]); return o.length ? o.map(i => GEAR[survSel][i][1]).join(' · ') : 'Clear levels with ' + H.name + ' to earn gear'; })()}</div>
    ${(() => { const B = bpOf(survSel), lv = heroLv(survSel), pc = v => (v >= 0 ? '+' : '') + Math.round(v * 100) + '%'; return `<div class="svH">👑 BOSS POINTS <span style="color:${B.pts ? '#ffcc33' : '#888'}">${B.pts} to spend</span></div><div class="bpT">${[['hp', '❤ Health'], ['dmg', '🔪 Damage'], ['spd', '👟 Speed'], ['spc', '⚡ Special charge']].map(([k, n]) => `<div><span>${n}</span><i>Lv ${pc((lv - 1) * TUNE.hero.per[k])}</i><i>👑 ${B[k]} · ${pc(B[k] * TUNE.hero.pt[k])}</i><b>${pc(heroStat(survSel, k) - 1)}</b><button class="bpPlus" data-k="${k}" ${B.pts ? '' : 'disabled'}>+</button></div>`).join('')}</div><div class="gnote bpN"><b>${H.name}</b>: first win against each boss, on each difficulty = +1 point · ❤ +${Math.round(TUNE.hero.pt.hp * 100)}% · 🔪 +${Math.round(TUNE.hero.pt.dmg * 100)}% · 👟 +${Math.round(TUNE.hero.pt.spd * 100)}% · ⚡ +${Math.round(TUNE.hero.pt.spc * 100)}%</div>`; })()}
    <button class="btn ${read ? 'sec' : 'gold'}" id="storyBtn">📜 ${read ? 'STORY' : 'STORY · +20 🩸'}</button></div>`;
  $('storyBtn').onclick = () => { SFX.click(); openStory(survSel); };
  $('survInfo').querySelectorAll('.bpPlus').forEach(b => b.onclick = () => { const B = bpOf(survSel); if (!B.pts) return; B.pts--; B[b.dataset.k]++; SFX.heal(); saveGame(); openSurvivors(survSel); });
  $('survInfo').querySelectorAll('.svSub button').forEach(b => b.onclick = () => { SFX.click(); survSub = +b.dataset.s; openSurvivors(survSel); });
  $('survInfo').querySelectorAll('[data-btr]').forEach(b => b.onclick = e => { e.stopPropagation(); btrBuy(b.dataset.btr, survSel); openSurvivors(survSel); });
  $('survCv').onclick = () => { heroAct['s_' + survSel] = performance.now(); heroMoveSfx(survSel); };
  showOnly('survScreen');
}
function openStory(id) {
  const S = HERO_STORY[id]; $('storyTitle').textContent = S.title; $('storyText').innerHTML = S.text.map(t => `<p>${t}</p>`).join(''); $('storyBox').classList.remove('hidden');
  $('storyClose').onclick = () => { SFX.click(); $('storyBox').classList.add('hidden'); Save.storyRead = Save.storyRead || {}; if (!Save.storyRead[id]) { Save.storyRead[id] = true; Save.blood += 20; saveGame(); refreshMenu(); banner('+20 🩸', 'Thanks for reading ' + HEROES[id].name + '\'s story'); } openSurvivors(id); };
}
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
window.addEventListener('appinstalled', () => { installEvt = null; Save.appInstalled = true; saveGame(); });
const isApp = () => { try { return matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || /[?&]app=1/.test(location.search); } catch (e) { return false; } };
const inFrame = () => { try { return window.self !== window.top; } catch (e) { return true; } };
/* v33: scrambled save code (export/import) · hidden Test mode (tap SETTINGS title 7 times) · one-time install nudge for iPhone/Brave */
const SC_KEY = 'BelowTheDead·horde';
function scCode(obj) { const u = new TextEncoder().encode(JSON.stringify(obj)); let h = 7; const o = new Uint8Array(u.length);
  for (let i = 0; i < u.length; i++) { h = (h * 31 + u[i]) >>> 0; o[i] = u[i] ^ SC_KEY.charCodeAt(i % SC_KEY.length) ^ ((i * 73) & 255); }
  let b = ''; for (let i = 0; i < o.length; i += 8192) b += String.fromCharCode.apply(null, o.subarray(i, i + 8192)); return 'BTD1-' + h.toString(36) + '-' + btoa(b); }
function scRead(code) { const m = /^BTD1-([0-9a-z]+)-([A-Za-z0-9+/=]+)$/.exec(String(code).replace(/\s+/g, '')); if (!m) return null;
  try { const b = atob(m[2]), u = new Uint8Array(b.length); let h = 7; for (let i = 0; i < b.length; i++) { u[i] = b.charCodeAt(i) ^ SC_KEY.charCodeAt(i % SC_KEY.length) ^ ((i * 73) & 255); h = (h * 31 + u[i]) >>> 0; }
    if (h.toString(36) !== m[1]) return null; const o = JSON.parse(new TextDecoder().decode(u)); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
function codeBox(title, text, ro, okTxt, ok, msg) { let b = $('codeBox'); if (!b) { b = document.createElement('div'); b.id = 'codeBox'; b.className = 'overlay'; b.style.cssText = 'position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.75)'; document.body.appendChild(b); }
  b.innerHTML = `<div class="panel" style="width:min(92vw,520px);padding:12px"><h3 style="margin-bottom:6px">${title}</h3><p class="muted" id="cbMsg" style="font-size:.72rem;margin-bottom:6px">${msg || (ro ? 'Copy this code and keep it somewhere safe. Paste it with IMPORT on the other phone.' : 'Paste your save code. This REPLACES the progress on this phone.')}</p><textarea id="cbTxt" style="width:100%;height:84px;font-size:.62rem;background:#111;color:#ddd;border:1px solid #555;border-radius:6px;user-select:text;-webkit-user-select:text" ${ro ? 'readonly' : ''}>${text}</textarea><div class="btns" style="margin-top:6px"><button class="btn gold" id="cbOk">${okTxt}</button><button class="btn sec" id="cbBack">BACK</button></div></div>`;
  b.classList.remove('hidden'); $('cbBack').onclick = () => { SFX.click(); b.classList.add('hidden'); }; $('cbOk').onclick = () => { SFX.click(); ok($('cbTxt').value, b); }; }
function v33Wire() {
$('verTxt').textContent = VERSION + ' · © 2026 Adeba Studio';
{ const h = $('hint'); if (h && window.MutationObserver) new MutationObserver(() => h.classList.toggle('long', (h.textContent || '').length > 70)).observe(h, { childList: true, characterData: true, subtree: true }); } // v69.1
/* v50: Settings in tabs (Visuals / Sounds / Controls / Game) + volume sliders */
{ const TAB = { cfgSfx: 'snd', cfgMusic: 'snd', cfgShake: 'vis', cfgFlash: 'vis', cfgGore: 'vis', cfgHQ: 'vis', cfgFast: 'vis', cfgBig: 'vis', zoomBtns: 'vis', cfgCb: 'vis', cfgAim: 'ctl', cfgVib: 'ctl', cfgAuto: 'ctl' };
  document.querySelectorAll('#setPanel > .setRow').forEach(r => { if (r.dataset.st) return; let st = 'game'; for (const id in TAB) if (r.querySelector('#' + id)) st = TAB[id]; r.dataset.st = st; });
  window.setTab = st => { G.setTab = st; document.querySelectorAll('#setTabs button').forEach(b => b.classList.toggle('on', b.dataset.st === st)); document.querySelectorAll('#setPanel > .setRow').forEach(r => r.classList.toggle('stOff', r.dataset.st !== st)); };
  document.querySelectorAll('#setTabs button').forEach(b => b.onclick = () => { SFX.click(); setTab(b.dataset.st); }); setTab('vis');
  const V = [['volSfx', 'vSfx', 10], ['volMusic', 'vMusic', 10], ['volRain', 'vRain', 8]];
  for (const [id, k, d] of V) { const el = $(id), n = el.parentNode.querySelector('.volN'); el.value = Cfg[k] ?? d; n.textContent = el.value; el.oninput = () => { Cfg[k] = +el.value; n.textContent = el.value; saveCfg(); volApply(); if (k === 'vSfx') SFX.click(); }; }
  $('ctrlBtn2').onclick = () => $('ctrlBtn').click(); }
/* v45: FOLLOW buttons open the profile; coming back to the game gives the reward once per network (can't be checked, given on trust) */
{ const NET = { tt: ['folTT', '🎵', 'TIKTOK'], ig: ['folIG', '📸', 'INSTAGRAM'] }; let away = null;
  const lbl = () => { Save.follow = Save.follow || {}; for (const k in NET) { const [id, ic, nm] = NET[k], e = $(id); if (e) { const got = !!Save.follow[k]; e.textContent = got ? ic + ' ✓' : `${ic} +${TUNE.followBlood}`; e.title = 'Follow us on ' + nm.charAt(0) + nm.slice(1).toLowerCase(); e.classList.toggle('gold', !got); e.classList.toggle('sec', got); } } };
  const back = () => { if (!away || document.hidden) return; const k = away.k, ok = Date.now() - away.t > 2500; away = null; Save.follow = Save.follow || {}; if (!ok || Save.follow[k]) return; Save.follow[k] = Date.now(); Save.blood += TUNE.followBlood; saveGame(); lbl(); try { refreshMenu(); } catch (e) {} SFX.heal(); banner('THANKS FOR FOLLOWING!', '+' + TUNE.followBlood + ' 🩸 · see you on ' + NET[k][2].charAt(0) + NET[k][2].slice(1).toLowerCase()); };
  for (const k in NET) { const e = $(NET[k][0]); if (e) e.addEventListener('click', () => { SFX.click(); if (!(Save.follow || {})[k]) away = { k, t: Date.now() }; }); }
  document.addEventListener('visibilitychange', back); window.addEventListener('focus', back); lbl(); }
function bugCode() { // v69: everything a tester needs, nothing personal (no name, no account, no full browser fingerprint, no save contents)
  const n = navigator, sc = screen, d = Save.diff || 0, pad = (() => { try { const g = [...(n.getGamepads ? n.getGamepads() : [])].find(x => x); return g ? g.id.replace(/\(.*?\)/g, '').slice(0, 40) : 'none'; } catch (e) { return '?'; } })();
  const ua = n.userAgent || '', os = (ua.match(/Android [\d.]+|iPhone OS [\d_]+|iPad|Windows NT [\d.]+|Mac OS X [\d_.]+|CrOS|Linux/) || ['?'])[0].replace(/_/g, '.'), br = (ua.match(/(Edg|OPR|SamsungBrowser|Firefox|CriOS|Chrome|Version)\/(\d+)/) || [, '?', ''])
  const mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) + ' MB JS' : 'n/a', L0 = G.L, li = L0 ? LEVELS.indexOf(L0) : -1;
  const cl = [0, 1, 2].map(k => { const P = Save.prog && Save.prog[k]; return P ? Object.keys(P.cleared || {}).filter(x => P.cleared[x]).length : 0; }).join('/');
  let swc = 'no'; try { swc = n.serviceWorker && n.serviceWorker.controller ? 'yes' : 'no'; } catch (e) { }
  const L = ['BTD BUG REPORT · ' + VERSION + ' · ' + BUILD + ' build · ' + new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
    'Device: ' + os + ' · ' + (br[1] === 'Version' ? 'Safari' : br[1]) + ' ' + br[2] + ' · ' + (n.hardwareConcurrency || '?') + ' cores · ' + (n.deviceMemory ? n.deviceMemory + ' GB' : '? GB') + ' · memory ' + mem,
    'Screen: ' + innerWidth + 'x' + innerHeight + ' (screen ' + sc.width + 'x' + sc.height + ', dpr ' + (window.devicePixelRatio || 1) + ', touch ' + (isTouch ? 'yes' : 'no') + ', installed ' + (matchMedia('(display-mode: standalone)').matches || n.standalone ? 'yes' : 'no') + ', ' + (innerWidth > innerHeight ? 'landscape' : 'portrait') + ')',
    'Online ' + (n.onLine ? 'yes' : 'no') + ' · offline worker ' + swc + ' · lang ' + (Cfg.lang || 'en') + ' · pad ' + pad + ' · fps ' + Math.round(G.fps || 0),
    'Game: state ' + G.state + ' · mode ' + (G.mode || '-') + (G.speedrun ? ' (speedrun)' : '') + (G.bonus ? ' · extra ' + (G.bonus.id || '?') : '') + ' · chapter ' + (li + 1) + (L0 ? ' ' + L0.name : '') + ' · stage ' + ((li < 0 ? 0 : li) + 1) + '-' + ((G.sub || 0) + 1) + ' · phase ' + (G.phase || '-') + ' · gate ' + (G.gate || 0),
    'Hero: ' + (G.hero || Save.lastHero || '-') + ' Lv ' + (() => { try { return heroLv(G.hero || Save.lastHero || 'maya'); } catch (e) { return '?'; } })() + (player ? ' · hp ' + Math.round(player.hp) + '/' + Math.round(player.max) : '') + ' · companion ' + (Save.companion || 'none') + ' · difficulty ' + ((DIFFS[d] || {}).name || d),
    'Progress: chapters cleared E/M/H ' + cl + ' · blood ' + Save.blood + ' · dark ' + (Save.dark || 0) + ' · food ' + (() => { try { return foodNow(); } catch (e) { return '?'; } })() + ' · tutorial ' + (Save.tut2 ? 'done' : 'not done') + ' · save ' + Math.round((JSON.stringify(Save).length) / 1024) + ' KB' + (store.bad ? ' · SAVE FAILED' : ''),
    'Settings: hq ' + !!Cfg.hq + ' · fast ' + !!Cfg.lite + ' · layout ' + (Cfg.lay || 0) + (Cfg.lefty ? ' left' : '') + ' · size ' + (Cfg.bsc || 1) + ' · auto ' + !!Cfg.autoAim + ' · relaxed ' + !!Cfg.slow + ' · clean ' + !!Cfg.clean + (IS_QA ? ' · test ' + !!Cfg.test : ''),
    'Errors (' + ERRLOG.length + '):'].concat(ERRLOG.length ? ERRLOG : ['none']);
  return L.join('\n');
}
function openBugReport() { const c = (bugCode() + '\n\nWhat happened? (write here)\n').replace(/&/g, '&amp;').replace(/</g, '&lt;'); codeBox('🐞 BUG REPORT', c, false, '📋 COPY', (v) => { const done = () => { $('cbMsg').textContent = '✅ Copied! Paste it in your message to us.'; }; try { copyText(v).then(done, () => { $('cbTxt').select(); document.execCommand('copy'); done(); }); } catch (e) { $('cbTxt').select(); try { document.execCommand('copy'); done(); } catch (e2) {} } }, 'Write what happened, then COPY (or SAVE AS FILE) and send it to us. No personal data is included.');
  const ok = $('cbOk'); if (ok && !$('cbFile')) { const f = document.createElement('button'); f.className = 'btn sec'; f.id = 'cbFile'; f.textContent = '💾 SAVE AS FILE'; f.onclick = () => { SFX.click(); try { if (nativeFile(new Blob([$('cbTxt').value], { type: 'text/plain' }), 'btd-bug-' + VERSION + '-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.txt', false, r => { $('cbMsg').textContent = r.indexOf('saved') === 0 ? '✅ Saved in Downloads / Below the Dead' : '⚠️ Could not save. Use COPY instead.'; })) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([$('cbTxt').value], { type: 'text/plain' })); a.download = 'btd-bug-' + VERSION + '-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.txt'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); $('cbMsg').textContent = '✅ Saved as a file.'; } catch (e) { $('cbMsg').textContent = '❌ Could not save a file here. Use COPY.'; } }; ok.after(f); } }
window.bugCode = bugCode; window.openBugReport = openBugReport; // used by the QA panel and the test suite
on('bugBtn', openBugReport);
on('expBtn', () => { saveGame(); const c = scCode(Save); codeBox('💾 YOUR SAVE CODE', c, true, '📋 COPY', (v, b) => { const done = () => { $('cbMsg').textContent = '✅ Copied! Keep it safe.'; }; try { copyText(v).then(done, () => { $('cbTxt').select(); document.execCommand('copy'); done(); }); } catch (e) { $('cbTxt').select(); try { document.execCommand('copy'); done(); } catch (e2) {} } }); });
/* v45: undo an import: swap the backup and the current save */
{ const bk = store.get(SAVE_KEY + '_bak', null), r = $('rstBtn'); if (r) { r.classList.toggle('hidden', !(bk && bk.s)); r.onclick = () => { const b = store.get(SAVE_KEY + '_bak', null); if (!b || !b.s) return; SFX.click(); const d = new Date(b.t), when = d.toLocaleDateString() + ' ' + d.toTimeString().slice(0, 5);
  codeBox('↩️ RESTORE PREVIOUS SAVE', '', true, '↩️ RESTORE', () => { saveGame(); const cur = store.get(SAVE_KEY, Save); if (store.set(SAVE_KEY, b.s) && store.set(SAVE_KEY + '_bak', { t: Date.now(), s: cur })) { $('cbMsg').textContent = '✅ Restored! Restarting...'; setTimeout(() => location.reload(), 700); } else { SFX.buzz(); $('cbMsg').textContent = '❌ Could not restore (storage full or blocked).'; } }, `Go back to your progress from before the last import (${when}). The progress you have now becomes the backup, so you can switch back.`); $('cbTxt').style.display = 'none'; }; } }
on('impBtn', () => codeBox('💾 IMPORT SAVE', '', false, '✅ LOAD', v => { const o = scRead(v); if (!o) { SFX.buzz(); $('cbMsg').textContent = '❌ That code is not valid. Check you copied all of it.'; return; } saveGame(); if (!store.set(SAVE_KEY + '_bak', { t: Date.now(), s: store.get(SAVE_KEY, Save) })) { SFX.buzz(); $('cbMsg').textContent = '❌ Could not keep a backup of your current progress, so nothing was replaced. Free some space and try again.'; return; } if (!store.set(SAVE_KEY, o)) { SFX.buzz(); $('cbMsg').textContent = '❌ Could not save. Your progress was not changed.'; return; } $('cbMsg').textContent = '✅ Loaded! Restarting...'; setTimeout(() => location.reload(), 700); }));

}
function installNudge() {
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (Save.instAsk || isApp() || inFrame() || installEvt || !(ios || navigator.brave) || !(Save.st && Save.st.runs >= 1)) return;
  if (document.querySelector('.overlay:not(.hidden):not(#startScreen)')) return;
  Save.instAsk = true; saveGame(); let b = document.createElement('div'); b.className = 'overlay'; b.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6)';
  b.innerHTML = '<div class="panel" style="max-width:360px;text-align:center;padding:14px"><p style="margin-bottom:10px">📲 Play full screen and offline: add the game to your home screen.</p><div class="btns"><button class="btn gold" id="nudgeHow">SHOW ME HOW</button><button class="btn sec" id="nudgeNo">LATER</button></div></div>';
  document.body.appendChild(b); $('nudgeNo').onclick = () => { SFX.click(); b.remove(); }; $('nudgeHow').onclick = () => { SFX.click(); b.remove(); openApp(); };
}
function openApp() {
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), B = $('appBody'), ib = $('installBtn');
  ib.classList.add('hidden');
  const perks = '<p style="color:#bbb;margin-bottom:8px">Full screen, its own zombie icon, and it even works offline. First time you open the app: <b style="color:#ffcc33">+200 🩸 welcome-home bonus</b>.</p>';
  if (isApp()) B.innerHTML = '<h3 style="color:#33ff77">✅ You\'re already in the app!</h3><p>The dead have moved in. Please don\'t feed them after midnight.</p>';
  else if (inFrame()) B.innerHTML = perks + '<p>📎 Apps can\'t be installed from inside this preview.</p><p style="margin-top:6px">Open the game from your <b>GitHub Pages link</b> in <b>Chrome</b> (Android) or <b>Safari</b> (iPhone), then tap <b>📲 GET THE APP</b> again.</p>';
  else if (installEvt) { B.innerHTML = perks + '<p>One tap and the zombies are on your home screen.</p>'; ib.classList.remove('hidden'); }
  else if (ios && /CriOS|FxiOS|EdgiOS|OPiOS|Brave/i.test(navigator.userAgent)) B.innerHTML = perks + '<ol style="margin-left:18px;line-height:1.7"><li>Tap the <b>Share</b> button <b>⬆️</b> (top right in Chrome, in the <b>☰</b> menu in Firefox)</li><li>Tap <b>Add to Home Screen ➕</b></li><li>Not there? Open this page in <b>Safari</b> and do the same.</li></ol>';
  else if (ios) B.innerHTML = perks + '<ol style="margin-left:18px;line-height:1.7"><li>Tap the <b>Share</b> button <b>⬆️</b> at the bottom of Safari</li><li>Scroll down and tap <b>Add to Home Screen ➕</b></li><li>Tap <b>Add</b>. Done. Run.</li></ol>';
  else if (navigator.brave) B.innerHTML = perks + '<ol style="margin-left:18px;line-height:1.7"><li>Tap the <b>⋮</b> menu in Brave (bottom right or top right)</li><li>Tap <b>Add to Home screen</b> (or <b>Install app</b>)</li><li>Tap <b>Install</b> / <b>Add</b>. Shields can stay on: the game needs no internet.</li></ol>';
  else if (/SamsungBrowser/i.test(navigator.userAgent)) B.innerHTML = perks + '<ol style="margin-left:18px;line-height:1.7"><li>Tap the <b>☰</b> menu</li><li>Tap <b>Add page to</b> → <b>Home screen</b></li><li>Tap <b>Add</b>.</li></ol>';
  else if (/Firefox/i.test(navigator.userAgent)) B.innerHTML = perks + '<ol style="margin-left:18px;line-height:1.7"><li>Tap the <b>⋮</b> menu in Firefox</li><li>Tap <b>Install</b> (or <b>Add to Home screen</b>)</li><li>Tap <b>Add</b>.</li></ol>';
  else if (!isTouch) B.innerHTML = perks + '<ol style="margin-left:18px;line-height:1.7"><li>Click the <b>install icon ⊕</b> at the right of the address bar</li><li>Or open the browser menu and choose <b>Install Below the Dead</b></li></ol>';
  else B.innerHTML = perks + '<ol style="margin-left:18px;line-height:1.7"><li>Tap the <b>⋮</b> menu in Chrome</li><li>Tap <b>Install app</b> (or <b>Add to Home screen</b>)</li><li>Tap <b>Install</b>. The horde is ready when you are.</li></ol>';
  showOnly('appScreen');
}
function appWelcome() {
  if (isApp() && !Save.appBonus) { Save.appBonus = true; Save.blood += 200; saveGame(); refreshMenu(); setTimeout(() => banner('WELCOME HOME', '+200 🩸 · the zombies missed you'), 600); }
  if (isApp()) $('appBtn').classList.add('locked');
  try { if ('serviceWorker' in navigator && location.protocol === 'https:' && !inFrame() && !inNativeApp() && location.hostname !== 'appassets.androidplatform.net') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
}
const DAILY = [[50, '🥫', 'Beans'], [75, '🍞', 'Bread'], [100, '🩸', 'Blood bag'], [150, '🍫', 'Chocolate'], [200, '💊', 'Meds'], [250, '🔋', 'Batteries'], [500, '🎁', 'Supply crate']];
function checkDaily() {
  const today = new Date().toDateString(), yest = new Date(Date.now() - 86400000).toDateString(); Save.daily = Save.daily || { last: '', streak: 0 };
  const D = Save.daily; if (D.last === today || G.state !== 'menu' || $('startScreen').classList.contains('hidden') || !(Save.st && Save.st.runs >= 1)) return false;
  const day = D.last === yest ? (D.streak % 7) + 1 : 1; G.dailyDay = day; G.dailyClaimed = false;
  $('dailyRow').innerHTML = DAILY.map((r, i) => `<div class="dd${i + 1 < day ? ' got' : ''}${i + 1 === day ? ' now' : ''}${i === 6 ? ' big' : ''}"><small>DAY ${i + 1}</small><span>${r[1]}</span><b>${r[0]} 🩸</b>${i === 6 ? '<small>+1 auto-aim</small>' : ''}</div>`).join('');
  $('dailySub').textContent = day === 1 && D.streak > 0 && D.last !== yest ? 'You missed a day. The zombies ate your streak. Starting over!' : day === 7 ? 'DAY 7! The big supply crate is yours.' : `Day ${day} of 7 · come back tomorrow for something better`;
  $('dailyDbl').textContent = (Save.vip ? '⭐' : '📺') + ' DOUBLE IT · ' + DAILY[day - 1][0] * 2 + ' 🩸'; $('dailyDbl').classList.toggle('hidden', !ADS);
  showOnly('dailyScreen'); return true;
}
function claimDaily(mult) {
  if (G.dailyClaimed) return; G.dailyClaimed = true; const day = G.dailyDay, r = DAILY[day - 1];
  Save.daily = { last: new Date().toDateString(), streak: day }; Save.blood += r[0] * mult; if (day === 7) Save.aimCharges += 1; saveGame(); refreshMenu();
  showOnly('startScreen'); SFX.heal(); banner(`+${r[0] * mult} 🩸`, `${r[2]}${day === 7 ? ' + 1 auto-aim level' : ''} · see you tomorrow`);
}
/* Trophies: up to 15 tiers each. Claim a tier and the next, harder one appears. */
const TR_STD = [1, 2, 3, 5, 7, 10, 13, 16, 20, 25, 30, 40, 50, 75, 100];
const upTo = (lad, cap) => { const l = lad.filter(v => v <= cap); return l.length ? l : [cap]; };
const TROPHIES = [
  ['firstblood', '🩸', 'Zombie Slayer', 'Kill # zombies', () => Save.st.kills, () => [500, 1000, 2000, 3500, 5000, 7500, 10000, 15000, 20000, 30000, 50000, 75000, 100000, 150000, 200000], 25], // v50: starts at 500
  ['bosses', '👑', 'Boss Hunter', 'Defeat # bosses', () => Object.values(Save.st.bosses || {}).reduce((a, b) => a + b, 0), () => [1, 2, 3, 4, 6, 8, 10, 15, 20, 25, 30, 40, 50, 75, 100], 120],
  ['leo', '🎸', 'Full Band', 'Rescue Leo', () => Save.leo ? 1 : 0, () => [1], 200],
  ['stars', '⭐', 'Star Collector', 'Earn # stars', () => starCount(), () => [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60], 60],
  ['hero', '🙋', 'Hero of the City', 'Rescue # survivors', () => Save.st.rescued || 0, () => [1, 3, 5, 10, 15, 20, 30, 40, 50, 65, 80, 100, 125, 150, 200], 60],
  ['tp', '🧻', 'Toilet Paper Tycoon', 'Catch # Hoarders', () => Save.zk.hoarder || 0, () => [1, 3, 5, 10, 20, 35, 50, 75, 100], 60],
  ['ticket', '🚂', 'Ticket Inspector', 'Stop # Conductors before they whistle', () => Save.st.ticket || 0, () => [1, 5, 10, 25, 50, 100, 200, 350, 500], 40],
  ['split', '🧪', 'Split Decision', 'Kill # Splitter halves', () => Save.st.halves || 0, () => [2, 10, 25, 50, 100, 200, 400, 700, 1000], 40],
  ['funeral', '🕯️', 'Funeral Crasher', 'Kill # Mourners', () => Save.zk.mourner || 0, () => [1, 5, 10, 25, 50, 100, 200, 350, 500], 40],
  ['tags', '🎨', 'Graffiti Hunter', 'Find # Leo tags', () => tagCount(), () => upTo([1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 24, 36, 54, 72], LEVELS.length * 9), 40],
  ['bonus', '🏅', 'Challenge Accepted', 'Finish # bonus challenges', () => Object.keys(Save.bonusDone || {}).filter(k => k !== 'weekly').length, () => upTo(TR_STD, BONUS.filter(b => !b.endless && !b.weekly).length), 100],
  ['endless', '♾️', 'Unkillable', 'Survive # in Endless Horde', () => (Save.endlessBest || {}).t || 0, () => [60, 120, 180, 240, 300, 360, 420, 480, 600, 720, 840, 960, 1080, 1200, 1500], 80, v => Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0')],
  ['gear', '🎒', 'Geared Up', 'Collect # gear items', () => Object.keys(HEROES).reduce((n, h) => n + [0, 1, 2, 3].filter(i => (Save.gear || {})[h + '_' + i]).length, 0), () => upTo([1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20], Object.keys(HEROES).length * 4), 60],
  ['combo', '🔥', 'Combo King', 'Reach a #x combo', () => Save.st.combo, () => [10, 15, 20, 25, 30, 40, 50, 60, 75, 90, 100, 125, 150, 175, 200], 50],
  ['runs', '🏃', 'Seasoned Survivor', 'Play # runs', () => Save.st.runs, () => [5, 10, 20, 30, 50, 75, 100, 150, 200, 300, 400, 500, 750, 1000, 1500], 40],
  ['movies', '🎬', 'Movie Buff', 'Watch # lounge movies', () => Object.keys(Save.watched || {}).length, () => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 20],
  ['cat', '🐈', 'Cat Person', 'Pet Mittens # times', () => Save.petsTr === undefined ? Math.min(Save.pets || 0, 50) : Save.petsTr, () => [5, 10, 25, 50, 75, 100, 150, 200, 300, 400, 500, 750, 1000, 1500, 2000], 30],
  ['wash', '🧼', 'Clean Freak', 'Wash your hands # times', () => Save.washes || 0, () => [3, 10, 20, 30, 50, 75, 100, 150, 200, 250, 300, 400, 500, 750, 1000], 30],
  ['chef', '🍳', 'Master Chef', 'Cook # meals', () => Save.meals || 0, () => [1, 3, 7, 14, 21, 30, 45, 60, 90, 120, 150, 200, 250, 300, 365], 50]
];
(() => { const T = Save.trophies = Save.trophies || {}; if (!T._v32) { const k3 = ['firstblood', 'exterm', 'apoc'].filter(k => T[k]).length; delete T.exterm; delete T.apoc; for (const k of Object.keys(T)) if (T[k] === true) T[k] = 1; if (k3) T.firstblood = k3; T._v32 = true; } })();
const trTier = T => Math.max(0, +(Save.trophies || {})[T[0]] || 0);
const trReward = (T, t) => Math.round(T[6] * (1 + t * 0.6) / 5) * 5;
const trophyReady = () => TROPHIES.filter(T => { const L = T[5](), t = trTier(T); return t < L.length && T[4]() >= L[t]; }).length;
function drawTrophies() {
  const g = $('trophyGrid'); g.innerHTML = ''; Save.trophies = Save.trophies || {};
  for (const T of TROPHIES) { const L = T[5](), t = trTier(T), all = t >= L.length, n = L[Math.min(t, L.length - 1)], v = T[4](), ready = !all && v >= n, fmt = T[7] || (x => x.toLocaleString()), rw = trReward(T, t), el = document.createElement('div');
    el.className = 'tro' + (all ? ' done' : ready ? ' ready' : '');
    el.innerHTML = `<span>${T[1]}</span><div style="flex:1"><h4>${T[2]} <small style="color:#888;font-size:.7em">${all ? 'ALL ' + L.length + ' TIERS' : 'TIER ' + (t + 1) + '/' + L.length}</small></h4><p>${T[3].replace('#', fmt(n))}</p>${all ? '<div class="rw">★ COMPLETE</div>' : ready ? `<div class="rw">TAP TO CLAIM · ${rw} 🩸</div>` : `<i><b style="width:${Math.min(100, v / n * 100)}%"></b></i><div class="rw" style="color:#888">${fmt(Math.min(v, n))}/${fmt(n)} · ${rw} 🩸</div>`}</div>`;
    if (ready) el.onclick = () => { Save.trophies[T[0]] = t + 1; Save.blood += rw; saveGame(); SFX.heal(); banner('🏆 ' + T[2] + ' · TIER ' + (t + 1), '+' + rw + ' 🩸'); refreshMenu(); drawTrophies(); };
    g.appendChild(el); }
}
const CTRL_OPTS = [
  ['lefty', '✋ Hand', ['Right-handed', 'Left-handed'], 'Swap which side moves and which side aims'],
  ['lay', '🧩 Button layout', ['Top corner', 'Side column', 'Thumb arc', 'Custom'], 'Where the action buttons sit'],
  ['bsc', '🔘 Button size', null, '', 0.7, 1.5, 0.05],
  ['bopv', '👻 See-through', null, 'Lower = more see-through', 0.25, 1, 0.05],
  ['bth', '🎨 Button style', ['Blood', 'Neon', 'Gold', 'Ghost', 'Toxic'], ''],
  ['sens', '🕹️ Stick sensitivity', ['Precise', 'Normal', 'Fast'], 'Fast = less thumb movement for full speed'],
  ['assist', '🎯 Aim help (free)', ['Off', 'Light'], 'Gently nudges your aim onto nearby zombies'],
  ['cb', '👁️ Elite labels', ['Icons', 'Icons + words'], 'Helpful for colour-blind players']
];
// old 4-step size / 3-step opacity -> slider values (one-time)
if (Cfg.bsc === undefined) Cfg.bsc = [0.8, 1, 1.2, 1.4][Cfg.bsz === undefined ? 1 : Cfg.bsz] || 1;
if (Cfg.bopv === undefined) Cfg.bopv = [0.45, 0.72, 1][Cfg.bop === undefined ? 2 : Cfg.bop] || 1;
const ctrlVal = k => k === 'lefty' || k === 'cb' ? (Cfg[k] ? 1 : 0) : k === 'assist' ? (Cfg.assist === false ? 0 : 1) : Cfg[k] === undefined ? { bth: 0, sens: 1, lay: 0 }[k] : Cfg[k];
