'use strict';
const ART = [["maya", 0, "Maya", "Early idea: goggles, a huge backpack and the crossbow she still uses."], ["ben", 0, "Ben", "Early idea: a tall riot shield. He swapped it for a round one."], ["aris", 0, "Dr. Aris", "Early idea: green shirt and a belt full of tools."], ["chloe", 0, "Chloe", "Early idea: grey hoodie and a slingshot. The knives won."], ["streets", 0, "City Streets", "First sketch of the street level, oil slick traps included."], ["shambler", 0, "Shambler", "The very first zombie ever drawn for the game."], ["sprinter", 0, "Sprinter", "Fast, angry, still wearing running shorts."], ["puker", 1, "Puker", "Green, round and always about to throw up."], ["armored", 1, "Armored", "A former security guard. The helmet stayed."], ["metro", 1, "Abandoned Metro", "First look at the metro, back when it had traps on the floor."], ["matriarch", 1, "Metro Matriarch", "Mushrooms, spores and a very big walking stick."], ["metroarena", 1, "Metro Arena", "An early plan for the Matriarch boss room."], ["scrambler", 1, "Tunnel Scrambler", "Crawls on walls. Nobody likes him."], ["screecher", 1, "Screecher", "Her scream was meant to stun the whole screen."], ["matriarch2", 1, "Matriarch, take two", "A second version with an overload control point."], ["spiker", 2, "Spiker", "Bone shards out of his back. Ouch."], ["bloater", 2, "Bloater", "Gas cloud included, nose plugs not."], ["abomination", 2, "Abomination", "A boss that never made it into the game... yet."], ["labsketch", 2, "Abandoned Lab", "First sketch of the lab level."], ["labroom", 2, "Reactor Room", "A bigger lab arena idea with acid leaks and a reactor."], ["subjectzero", 2, "Subject Zero", "The vat he escaped from, first version."], ["ironhide", 2, "General Ironhide", "He had a robot dog long before Chef Rocco did."], ["riot", 2, "Heavy Riot Shield", "An armored zombie you had to hit from behind."], ["brute", 2, "Mutant Brute", "Big arms, small patience."], ["necromancer", 3, "The Necromancer", "Skulls on a stick, souls on a leash."], ["ghoul", 3, "Ghoul Screamer", "Floats, shrieks, drains souls."], ["crypt", 3, "The Crypt", "Subject Zero and the Necromancer in one early sketch."], ["ritual", 3, "Ritual Chamber", "The runic circle of the final fight."], ["sheet1", 3, "Concept Sheet I", "The first page ever made for Below the Dead."], ["sheet2", 3, "Concept Sheet II", "The undead roster and the boss guide."], ["sheet3", 3, "Concept Sheet III", "Vol. II: the deep horde. Marked PROTOTYPE for a reason."], ["hoarder", 0, "The Hoarder", "Every toilet roll in town. Bunny slippers included."], ["gary", 0, "Gary", "Employee of the month. Every month. Forever."], ["mart", 0, "The Mini-Mart", "Couch, fridge, radio. The best room in the city."], ["conductor", 1, "The Conductor", "Tickets, please. Then brains."], ["splitter", 2, "The Splitter", "Failed clone. Kill one, get two."], ["mourner", 3, "The Mourner", "Her candle keeps the horde going."], ["mall", 4, "Dead Mall", "First sketch of the mall, slimy fountain and all."], ["manager", 4, "The Manager", "Too-tight shirt, red tie, zero patience."], ["manager2", 4, "Attention, Shoppers!", "The megaphone hits harder than his fists."], ["mannequin", 4, "Mannequin", "Half zombie, half shop dummy. Don't look away."], ["mallwindow", 4, "Window Display", "The latest fashion. Last season. Forever."], ["mallcart", 4, "Abandoned Cart", "Someone never made it to the checkout."], ["harbor", 5, "Storm Harbor", "The storm never stops on the pier."], ["barnacle", 5, "Old Barnacle", "Captain of the drowned. The crab lives in his beard."], ["barnacle2", 5, "Anchors Aweigh", "He throws the anchor. Then he pulls you in."], ["diver", 5, "The Diver", "Climbs out of any puddle."], ["lighthouse", 5, "The Lighthouse", "Still blinking. Nobody knows who turns it on."], ["crab", 5, "Pinchy", "The crab from the captain's beard. Grumpy. Loyal."], ["carnival", 6, "Funland Carnival", "The rides still run. Nobody is buying tickets."], ["ringmaster", 6, "The Ringmaster", "Top hat, whip, a moustache to die for."], ["ringmaster2", 6, "Show Time", "Confetti and bats out of one hat."], ["balloon", 6, "Balloon Head", "Floats over everything. Pops into gas."], ["carousel", 6, "The Carousel", "The horses still go round. Slowly."], ["prizestall", 6, "Prize Stall", "Ring the bell, win a teddy. Or not."], ["hive", 7, "The Hive", "Where the dead are born."], ["mother", 7, "The Mother", "Where it all began."], ["mother2", 7, "The Mother, close up", "She is not asleep."], ["drone", 7, "Drone", "Small, fast, never alone."], ["eggs", 7, "Egg Pods", "Do not touch. Really."], ["hivetrain", 7, "The Last Train", "Line 4, swallowed by the hive."]];
const ART_CH = ['City Streets', 'Abandoned Metro', 'the Lab', 'the Crypt', 'Dead Mall', 'Storm Harbor', 'Funland Carnival', 'The Hive (final boss)'];
const chapEver = i => Object.values(Save.prog || {}).some(P => P && P.cleared && P.cleared[i]);
const artOpen = a => chapEver(a[1]);
let artIdx = 0;
function drawArt() {
  const g = $('artGrid'), seen = Save.artSeen || {}, n = ART.filter(artOpen).length; g.innerHTML = '';
  ART.forEach((a, i) => { const d = document.createElement('div');
    if (artOpen(a)) { d.className = 'artC' + (seen[a[0]] ? '' : ' new'); d.innerHTML = `<img src="sprites/art/${a[0]}.webp?v=2" loading="lazy" alt=""><span>${a[2]}</span>`; d.onclick = () => { SFX.click(); viewArt(i); }; }
    else { d.className = 'artC lock'; d.innerHTML = `<b>🔒</b>Clear ${ART_CH[a[1]]}`; }
    g.appendChild(d); });
  const nt = document.createElement('div'); nt.id = 'artNote'; nt.textContent = `${n}/${ART.length} unlocked · early concept art made while planning the game (AI drawings, spelling not included 😄)`; g.appendChild(nt);
}
function viewArt(i) {
  const open = ART.map((a, k) => k).filter(k => artOpen(ART[k])); if (!open.length) return; if (!open.includes(i)) i = open[0]; artIdx = i;
  const a = ART[i]; $('artImg').src = 'sprites/art/' + a[0] + '.webp?v=2'; $('artCap').innerHTML = `<b>${a[2]}</b><br>${a[3]}`; $('artView').classList.remove('hidden');
  Save.artSeen = Save.artSeen || {}; if (!Save.artSeen[a[0]]) { Save.artSeen[a[0]] = 1; saveGame(); }
}
function artStep(d) { const open = ART.map((a, k) => k).filter(k => artOpen(ART[k])), j = open.indexOf(artIdx); SFX.click(); viewArt(open[(j + d + open.length) % open.length]); }
$('artPrev').onclick = () => artStep(-1); $('artNext').onclick = () => artStep(1); $('artClose').onclick = () => { SFX.click(); $('artView').classList.add('hidden'); drawArt(); };
$('artView').onclick = e => { if (e.target.id === 'artView') { $('artView').classList.add('hidden'); drawArt(); } };
function artBannerCheck() { const n = ART.filter(artOpen).length; if (n > (Save.artN || 0)) { const was = Save.artN || 0; Save.artN = n; saveGame(); if (was || n) setTimeout(() => banner('🎨 NEW CONCEPT ART', `${n - was} new card${n - was > 1 ? 's' : ''} · Zombie guide → Art`), 900); } }
function openDex() {
  drawArt();
  setTimeout(() => dexTab(G.dexTab || 0), 0);
  const S = Save.st, tm = Math.floor(S.time / 60), fav = Object.entries(S.heroK).sort((a, b) => b[1] - a[1])[0];
  drawTrophies();
  $('dexStats').innerHTML = [['☠ ZOMBIES KILLED', S.kills], ['👑 BOSSES SLAIN', Object.values(S.bosses).reduce((a, b) => a + b, 0)], ['💀 TIMES DIED', S.deaths], ['🔥 BEST COMBO', S.combo + 'x'],
    ['🩸 BLOOD EARNED', S.blood], ['🏃 RUNS', S.runs], ['⏱ TIME SURVIVED', Math.floor(tm / 3600) + 'h ' + Math.floor(tm / 60) % 60 + 'm'], ['⭐ FAVOURITE', fav ? HEROES[fav[0]].name : '—']].map(([a, b]) => `<div class="dst">${a}<b>${b}</b></div>`).join('');
  const g = $('dexGrid'); g.innerHTML = '';
  for (const [id, nm, desc, tip] of ZINFO) { const n = Save.zk[id] || 0, el = document.createElement('div'); el.className = 'zc' + (n ? '' : ' lock'); el.innerHTML = `<canvas></canvas><div><h4>${n ? nm : '???'}</h4><p>${n ? desc : 'Not met yet. Go deeper.'}</p>${n ? `<i>💡 ${tip}</i>` : ''}<div class="k">☠ ${n} killed</div></div>`; g.appendChild(el); zombiePreview(el.querySelector('canvas'), id, n > 0); }
  const bg = $('dexBoss'); bg.innerHTML = '';
  for (const k of LEVELS.map(L => L.boss)) { const B = BOSSES[k], n = S.bosses[k] || 0, el = document.createElement('div'); el.className = 'zc boss' + (n ? '' : ' lock'); el.innerHTML = `<div style="font-size:2rem;width:46px;text-align:center;${n ? '' : 'filter:brightness(0.15)'}">${BOSS_ICON[k]}</div><div><h4>${n ? B.name.replace('THE ', '') : '???'}</h4><p>${n ? B.title : 'Waiting below…'}</p><div class="k">${n ? '👑 beaten ' + n + 'x' : '🔒 not beaten'}</div></div>`; bg.appendChild(el); }
  showOnly('dexScreen');
}
function drawDiffRow() {
  const r = $('diffRow'); const d = Save.diff || 0; r.innerHTML = DIFFS.map((D, i) => `<button class="df${i === d ? ' on' : ''}" data-i="${i}" style="--c:${D.col}">${D.name}</button>`).join('') + `<span>${TX('d' + d)}</span>`;
  r.querySelectorAll('.df').forEach(b => b.onclick = () => { SFX.click(); Save.diff = +b.dataset.i; useDiffProg(); saveGame(); openLevels(); });
}
function openSubs(li) {
  const L = LEVELS[li], done = Save.subs[li] || 0; $('subTitle').textContent = (li + 1) + '. ' + L.name; $('subSub').textContent = DIFFS[Save.diff || 0].name + ' · ' + L.sub;
  $('subRow').innerHTML = STAGES.map((S, k) => { const open = k <= done || Cfg.test || UNLOCK_ALL, st = (Save.stars[li + '_' + k] || []).filter(Boolean).length; return `<div class="subc${open ? '' : ' locked'}${S.k === 4 ? ' boss' : ''}${k === done ? ' cur' : ''}${S.k === 1 ? ' dark' : ''}" data-k="${k}"><small>${li + 1}-${k + 1}${open && stageMod(li, k) ? ' ' + MODS[stageMod(li, k)].icon : ''}</small><span>${open ? S.icon : '🔒'}</span><b>${S.name}</b><p>${S.k === 4 ? 'Boss: ' + L.bossName.replace('THE ', '') : S.desc}</p><i>${open && foodNeeded('campaign', li, k) ? '🍖 ' + foodNeeded('campaign', li, k) + ' · ' : ''}${open ? '★'.repeat(st) + '☆'.repeat(3 - st) : 'Clear ' + (li + 1) + '-' + k}</i></div>`; }).join('');
  if (Cfg.test) $('subSub').textContent += ' · 🧪 TEST MODE';
  $('subRow').querySelectorAll('.subc').forEach(el => { const k = +el.dataset.k; if (k <= done || Cfg.test || UNLOCK_ALL) el.onclick = () => { SFX.click(); pendingMode = 'campaign'; pendingLevel = li; pendingSub = k; openHeroes(); }; });
  G.subLi = li; showOnly('subScreen');
}
/* v41: chapter requirements - clear the previous chapter AND (a hero at level X OR enough stars in the previous chapter) */
const CH_REQ = [null, { lv: 8, st: 18 }, { lv: 14, st: 20 }, { lv: 20, st: 22 }, { lv: 23, st: 23 }, { lv: 25, st: 24 }, { lv: 27, st: 25 }, { lv: 29, st: 26 }];
/* v48: release dates (UTC). A chapter opens on its date for everyone, or at once with the "unlock all chapters" purchase (Save.allCh).
   v69: RELEASE SCHEDULE IS CONFIGURABLE. Set RELEASE.start to the date chapter 5 opens ('YYYY-MM-DD', UTC); chapters 6, 7, 8 follow
   every RELEASE.everyMonths months. start: null = not announced yet: chapters 5-8 show "COMING SOON" and stay closed. */
const RELEASE = { start: null, everyMonths: 1, chapters: [4, 5, 6, 7, 8, 9, 10, 11],
  open: [] };   /* v69.6: chapters opened by THIS build (e.g. [4] opens chapter 5). The Android app has no server date, so a chapter is released there by an app update that adds it here. Progress is never touched. */
const NO_SRV_DATE = location.hostname === 'appassets.androidplatform.net';   // inside the Android app
function relDate(i) { const st = (IS_QA && Cfg.qaRelStart) || RELEASE.start, k = RELEASE.chapters.indexOf(i); if (k < 0) return ''; if (!st) return null;
  const d = new Date(st + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + k * RELEASE.everyMonths); return d.toISOString().slice(0, 10); }
const CH_DATES = {}; RELEASE.chapters.forEach(i => { Object.defineProperty(CH_DATES, i, { enumerable: true, get: () => relDate(i) }); });
let srvNow = 0, srvPerf = 0;
function relNow() { return (srvNow ? srvNow + (performance.now() - srvPerf) : Math.max(Save.srvMax || 0, 0)) + (IS_QA ? (Cfg.qaDays || 0) * 864e5 : 0); } // offline: the latest server date seen (device clock is not trusted)
/* v69: unlock-all exists only in QA builds (QA panel switch, on by default there). The player build can never unlock it. */
const UNLOCK_ALL = true; /* PRIVATE TEST COPY: every stage is open */
if (!Save.tut2) { Save.tut2 = true; } /* test copy: PLAY opens the chapter list; the tutorial stays on the menu */
function relOpen(i) { const d = CH_DATES[i]; if (d === '' || d === undefined) return true; if (Cfg.test || UNLOCK_ALL || Save.allCh || RELEASE.open.indexOf(i) >= 0) return true; if (NO_SRV_DATE) return false; return !!d && relNow() >= Date.parse(d + 'T00:00:00Z'); }
function relDays(i) { const d = NO_SRV_DATE ? null : CH_DATES[i]; return d ? Math.max(1, Math.ceil((Date.parse(d + 'T00:00:00Z') - (relNow() || Date.now())) / 864e5)) : 0; }
function relSync() { if (NO_SRV_DATE) { try { relNews(); } catch (e) { } return; } try { fetch('./?t=' + Date.now(), { method: 'HEAD', cache: 'no-store' }).then(r => { const t = Date.parse(r.headers.get('Date') || ''); if (!t) return; srvNow = t; srvPerf = performance.now(); if (t > (Save.srvMax || 0)) { Save.srvMax = t; saveGame(); } try { relNews(); if (G.state === 'menu') refreshMenu(); } catch (e) { } }).catch(() => { }); } catch (e) { } }
function relNews() { Save.relSeen = Save.relSeen || {}; for (const i in CH_DATES) if (!Save.relSeen[i] && relOpen(+i) && !Cfg.test) { Save.relSeen[i] = 1; saveGame(); if (G.state === 'menu' && Save.tut2) setTimeout(() => banner('🆕 NEW CHAPTER!', (+i + 1) + '. ' + LEVELS[i].name + ' is open'), 900); break; } }
setTimeout(relSync, 1500); setInterval(relSync, 30 * 60000);
const chStars = li => STAGES.reduce((a, _, k) => a + ((Save.stars || {})[li + '_' + k] || []).filter(Boolean).length, 0);
const bestHeroLv = () => Math.max(...['maya', 'ben', 'aris', 'chloe', 'leo'].map(h => { try { return heroLv(h); } catch (e) { return 1; } }));
function chReqMet(i) { const R = CH_REQ[i]; return !R || bestHeroLv() >= R.lv || chStars(i - 1) >= R.st; }
function chapterOpen(i) { if (!relOpen(i)) return false; return Cfg.test || UNLOCK_ALL || i === 0 || !!Save.cleared[i] || (Save.subs[i] || 0) > 0 || (!!Save.cleared[i - 1] && chReqMet(i)); }
function openLevels() {
  drawDiffRow(); const g = $('levelGrid'); g.innerHTML = ''; const tab = G.lvTab || 0;
  document.querySelectorAll('#lvTabs button').forEach((b, i) => { b.classList.toggle('on', i === tab); b.onclick = () => { SFX.click(); G.lvTab = i; openLevels(); }; });
  if (tab === 0) LEVELS.forEach((L, i) => {
    const open = L.ready && chapterOpen(i), R = CH_REQ[i], needReq = !open && i > 0 && !Cfg.test && !UNLOCK_ALL && Save.cleared[i - 1] && !chReqMet(i);
    const el = document.createElement('div'); el.className = 'lcard' + (open ? '' : ' locked'); const lvImg = L.lv || ['streets', 'metro', 'lab', 'crypt'][i], rel = relOpen(i); el.style.background = lvImg ? `linear-gradient(0deg,rgba(0,0,0,.82),rgba(0,0,0,.15) 65%),url(sprites/lv/${lvImg}.webp) 70% center/cover,${L.grad}` : L.grad;
    const stD = Math.min(NST, Save.subs[i] || 0), stS = Array.from({ length: NST }, (_, k) => ((Save.stars || {})[i + '_' + k] || []).filter(Boolean).length).reduce((a, b) => a + b, 0), stT = [0, 1, 2].filter(k => (Save.tags || {})[i + '_' + k]).length;
    if (!rel && !CH_DATES[i]) { el.innerHTML = `<span class="tag">📅 COMING SOON</span><h3>${i + 1}. ${L.name}</h3><div class="linfo"><span>⏳ New chapter every month</span></div>`; // v69: no date announced yet
      el.onclick = () => { SFX.click(); banner('📅 ' + L.name.toUpperCase(), 'Coming soon. New chapter every month.'); }; g.appendChild(el); return; }
    if (!rel) { const D = new Date(CH_DATES[i] + 'T12:00:00Z'), dd = D.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }), n = relDays(i);
      el.innerHTML = `<span class="tag">📅 COMING ${dd.toUpperCase()}</span><h3>${i + 1}. ${L.name}</h3><div class="linfo"><span>⏳ in ${n} day${n === 1 ? '' : 's'}</span>${MONEY ? '<span>🔓 or unlock now in the Shop</span>' : ''}</div>`;
      el.onclick = () => { SFX.click(); banner('📅 ' + L.name.toUpperCase() + ' · ' + dd, MONEY ? 'New chapter every month. Can\'t wait? Unlock all chapters in Gary\'s Mini-Mart.' : 'New chapter every month.'); }; g.appendChild(el); return; }
    el.innerHTML = `${needReq ? `<span class="tag">🔒 NEED HERO LV ${R.lv} OR ${R.st} ★</span>` : !open ? '<span class="tag">🔒 ' + TX('lockLv').replace('#', i) + '</span>' : Save.cleared[i] ? '<span class="tag">✓ ' + TX('cleared') + '</span>' : ''}<h3>${i + 1}. ${L.name}</h3>${needReq ? `<div class="linfo"><span>⭐ Best hero Lv ${bestHeroLv()}/${R.lv}</span><span>or</span><span>★ ${chStars(i - 1)}/${R.st} in chapter ${i}</span></div>` : ''}${open ? `<div class="linfo"><span>✓ ${stD}/${NST} levels</span><span>★ ${stS}/${NST * 3}</span><span>🎸 ${stT}/3</span></div>` : ''}`;
    if (open) el.onclick = () => { SFX.click(); openSubs(i); };
    else if (needReq) el.onclick = () => { SFX.click(); banner('🔒 ALMOST THERE', `Level a hero to ${R.lv} (Training, missions, replays) or earn ${R.st} ★ in chapter ${i}`); };
    g.appendChild(el);
  });
  // v34: 4 teaser chapters (not playable)
  if (false) ['Please wait: zombie farming in progress 🌱', 'Zombies still in the oven 🔥', 'Built by zombies. Very slowly 🔨', 'The dead are still stretching 🧘'].forEach((t, k) => { // v48: teasers replaced by real chapters
    const el = document.createElement('div'); el.className = 'lcard locked soon'; el.style.background = 'repeating-linear-gradient(135deg,#1a1416 0 14px,#221a1c 14px 28px)';
    el.innerHTML = `<span class="tag">🚧 COMING SOON</span><h3>${LEVELS.length + k + 1}. ???</h3>`;
    el.onclick = () => { SFX.buzz(); banner('🚧 COMING SOON', ['The zombies are not ready yet', 'Still rotting nicely', 'Come back later, survivor', 'Brains need time'][k]); }; g.appendChild(el);
  });
  if (tab === 1 && Save.tut2) { const D = dcToday(), L = LEVELS[D.li], S = STAGES[D.sub]; const el = document.createElement('div'); el.className = 'lcard bcard dcard'; el.style.background = `linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,.78)), url(sprites/lv/${L.lv || ['streets', 'metro', 'lab', 'crypt'][D.li]}.webp) center/cover, #2a0d12`;
    el.innerHTML = `<span class="tag">${D.done ? '✓ DONE TODAY · come back tomorrow' : '📅 TODAY · 🩸 ' + DC_REW.blood + ' · 🍖 ' + DC_REW.food + ' · free'}</span><h3>Daily challenge: <span>${D.rule[2]}</span></h3><p>${D.li + 1}-${D.sub + 1} · ${D.rule[3]}</p>`;
    el.onclick = () => { SFX.click(); window.pendingDC = true; pendingMode = 'campaign'; pendingLevel = D.li; pendingSub = D.sub; openHeroes(); }; g.appendChild(el);
    const z = document.createElement('div'); z.className = 'lcard bcard zcard'; z.style.background = 'linear-gradient(rgba(10,30,4,.35),rgba(6,20,2,.82)), url(sprites/wall/mart.webp) center 30%/cover, linear-gradient(160deg,#0d1a06,#2f4a10)'; z.innerHTML = `<span class="tag">🧟 TODAY ONLY</span><h3>Zombie of the day: <span>${zodName(zodToday())}</span></h3><p>Double blood today!</p><p style="opacity:.8">👆 Tap to see where it is</p>`; z.style.cursor = 'pointer'; z.onclick = () => { SFX.click(); openZodCard(); }; /* v69.7 */ { const t = zodToday(), cv = document.createElement('canvas'); cv.width = 180; cv.height = 200; cv.style.cssText = 'position:absolute;right:4px;bottom:0;height:100%;max-height:110px;pointer-events:none;filter:drop-shadow(0 0 6px rgba(0,0,0,.8))'; z.style.position = 'relative'; z.style.overflow = 'hidden'; z.appendChild(cv); let n = 0; // v64: the zombie of the day stands in its banner
      const paint = () => { if (!cv.isConnected || n++ > 40) return; if (!sprOK(t)) { setTimeout(paint, 400); return; } const S = SPR[t], Q = S.s, fi = (Q.walk || Q.idle || Q.run || [0])[0], f = S.f[fi], x = cv.getContext('2d'), k = Math.min(170 / f[2], 196 / f[3]); x.clearRect(0, 0, 180, 200); x.save(); x.translate(180, 0); x.scale(-1, 1); x.drawImage(S.img, f[0], f[1], f[2], f[3], (180 - f[2] * k) / 2, 200 - f[3] * k, f[2] * k, f[3] * k); x.restore(); }; setTimeout(paint, 50); } g.appendChild(z); }
  if (tab === 1) BONUS.forEach(B => { if (B.weekly) return;
    const open = !!Save.cleared[B.need] || !!Cfg.test || UNLOCK_ALL, done = Save.bonusDone[B.id];
    const el = document.createElement('div'); el.className = 'lcard bcard' + (open ? '' : ' locked'); el.style.background = `linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.72)), url(sprites/wall/${B.id}.webp?v=72) center ${B.id === 'rescue' ? '30%' : '50%'}/cover, ` + (B.id === 'rescue' ? 'linear-gradient(160deg,#061a18,#107a6a)' : 'linear-gradient(160deg,#1a1206,#6a4a10)');
    el.innerHTML = `<span class="tag">${!open ? '🔒 CLEAR <span>' + LEVELS[B.need].name.toUpperCase() + '</span>' : B.endless ? '♾️ BEST ' + (() => { const t2 = (Save.endlessBest || {}).t || 0; return Math.floor(t2 / 60) + ':' + String(t2 % 60).padStart(2, '0'); })() : B.id === 'rescue' && !done ? '🎸 STORY · UNLOCKS A SURVIVOR' : done ? '✓ DONE · 🩸 ' + Math.round(B.reward / 3) : '★ BONUS · 🩸 ' + B.reward}</span><h3>${B.name}</h3><p>${BONUS_CARD[B.id] || B.desc}</p>`;
    if (open) el.onclick = () => { SFX.click(); pendingMode = 'bonus'; pendingBonus = B.id; pendingLevel = B.lvl; openHeroes(); };
    g.appendChild(el);
  });
  if (tab === 1) { let shownLock = false; SPEEDRUNS.forEach(B => { // v56: one speedrun per cleared chapter (any difficulty) + the next one locked
    const li = B.lvl, L = LEVELS[li], open = anyProg(p => !!p.cleared[li]) || !!Cfg.test || UNLOCK_ALL; if (!open && shownLock) return; if (!open) shownLock = true;
    const R = Save.speed[li], MI = ['', '🥉', '🥈', '🥇'], el = document.createElement('div'); el.className = 'lcard bcard' + (open ? '' : ' locked');
    el.style.background = `linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,.78)), url(sprites/lv/${L.lv || ['streets', 'metro', 'lab', 'crypt'][li]}.webp) center/cover, #2a0d12`;
    el.innerHTML = `<span class="tag">${!open ? '🔒 CLEAR <span>' + L.name.toUpperCase() + '</span>' : R && R.best ? '⏱ BEST ' + fmtT(R.best) + ' ' + MI[R.medal] : '🏃 NEW · 🥉🥈🥇 · free'}</span><h3>Speedrun: ${SPEED_SHORT[li] || L.name}</h3><p>No weapons. Run!</p>`;
    if (open) el.onclick = () => { SFX.click(); pendingMode = 'bonus'; pendingBonus = B.id; pendingLevel = li; openHeroes(); };
    g.appendChild(el); }); }
  showOnly('levelScreen');
}
const heroCanvases = {}, heroAct = {};
const HERO_TRAIT = { leo: 'Fast nail gun · sound attacks stun the horde', maya: 'Bolts go through 2 zombies · good at everything', ben: 'Takes 20% less damage · smash hits a wide arc', aris: 'Flares set zombies and oil on fire', chloe: 'Fastest runner · throws knives like crazy' };
function openHeroes() {
  const g = $('heroGrid'); g.innerHTML = '';
  for (const id of HERO_ORDER) {
    const H = HEROES[id], el = document.createElement('div'); el.className = 'hcard' + (G.hero === id ? ' sel' : '');
    const bar = n => `<i><b style="width:${n * 20}%"></b></i>`;
    const gl = [0, 1, 2, 3].filter(k => (Save.gear || {})[id + '_' + k]).length;
    el.innerHTML = `<canvas width="280" height="300"></canvas><h3>${H.name}</h3><div class="role">${H.role}</div>
      <div class="tr2">${[`❤ ${Math.round(H.hp * heroStat(id, 'hp') * ((Save.gear || {})[id + '_1'] ? 1.1 : 1))}`, `Lv ${heroLv(id)}`].concat(H.armor ? ['🛡' + Math.round(H.armor * 100) + '%'] : [], [`🎯Lv${wLevel(id)}`, `🎒${gl}/4`]).map(t => `<span style="white-space:nowrap">${t}</span>`).join(' · ')}</div>
      <div class="ab">⚔ ${H.atk.split(' · ')[0]}<br><em>⚡ ${H.spcName}</em><br><u>☠ ${H.ultName}</u></div><div class="tap">tap to see the move</div>`;
    el.onclick = () => { heroAct[id] = performance.now(); heroMoveSfx(id); G.hero = id; Save.lastHero = id; if (Save.companion === id) Save.companion = HERO_ORDER.find(h => h !== id); saveGame(); drawCompRow(); g.querySelectorAll('.hcard').forEach(c => c.classList.remove('sel')); el.classList.add('sel'); };
    heroCanvases[id] = el.querySelector('canvas'); g.appendChild(el);
  }
  const eq = Save.equip && Save.weapons[Save.equip] ? ` · 2nd weapon: ${WEAPONS[Save.equip].icon} ${WEAPONS[Save.equip].name}` : '';
  $('heroSub').textContent = (pendingMode === 'raid' ? `Raid ${Save.raids + 1} · defend the Hideout` : pendingMode === 'training' ? `Training Range · up to ${TUNE.daily.trainXpCap} weapon XP a day` : (pendingMode === 'bonus' ? `★ ${bonusDef(pendingBonus).name} · ${bonusDef(pendingBonus).desc}` : `${pendingLevel + 1}-${pendingSub + 1} ${STAGES[pendingSub].icon} ${STAGES[pendingSub].name} · ${LEVELS[pendingLevel].name} · ${DIFFS[Save.diff || 0].name}`)) + eq;
  drawCompRow(); drawCatRow();
  showOnly('heroScreen');
  if (pendingMode === 'campaign' && Save.tut2 && !Save.heroCoach && !Cfg.test) setTimeout(heroCoach, 450);
  else if (pendingMode === 'campaign' && !Cfg.test) setTimeout(newZShow, 350);
}
/* v43: hero screen lessons (first time after the tutorial): pick a hero, SOLO, a companion, Mittens, FIGHT */
function heroCoach() {
  if ($('heroScreen').classList.contains('hidden')) return; Save.heroCoach = 1; saveGame();
  const steps = [
    { t: LT('coach.h1', '👆 First, pick your main survivor. Everyone has a weapon… one of them has a guitar.'), el: () => $('heroGrid'), done: () => G._cPick },
    { t: LT('coach.h2', 'Brave enough to go alone? Tap SOLO. Nobody will hear you scream. 😬'), el: () => $('compRow').querySelector('.cb.solo') },
    { t: LT('coach.h3', 'Or… want your mommy? 🍼 Take BEN as your companion. Big beard, bigger shield. (Anyone else works too.)'), el: () => [...$('compRow').querySelectorAll('.cb')].find(b => b.textContent === 'Ben' && !b.disabled) || $('compRow') },
    { t: LT('coach.h4', 'Tired of picking blood off the floor? Just love cats? Hire MITTENS 🐈 — she grabs the blood you miss (this level only).'), el: () => $('compRow').querySelector('.cb.cat'), skip: () => !$('compRow').querySelector('.cb.cat') },
    { t: LT('coach.h5', 'Ready? Hit FIGHT. Try not to die. Or do. Your funeral. ⚰️'), el: () => $('heroGo'), last: true }
  ];
  let i = 0; G._cPick = false; const box = $('coach'), grid = $('heroGrid'), pick = () => { G._cPick = true; }; grid.addEventListener('click', pick, { once: true });
  const clear = () => document.querySelectorAll('.coachOn').forEach(e => e.classList.remove('coachOn'));
  const end = () => { clearInterval(iv); clear(); box.classList.add('hidden'); grid.removeEventListener('click', pick); };
  const show = () => { while (steps[i] && steps[i].skip && steps[i].skip()) i++; const S = steps[i]; if (!S) { end(); return; }
    box.innerHTML = `<div>${S.t}</div><div class="cbb">${S.done ? '' : `<button class="btn gold" id="coachNext">${S.last ? LT('coach.gotit', 'GOT IT') : LT('coach.next', 'NEXT ▶')}</button>`}<button class="btn sec" id="coachSkip">✕</button></div>`;
    box.classList.remove('hidden'); place(); const n = $('coachNext'); if (n) n.onclick = e => { e.stopPropagation(); SFX.click(); i++; if (i >= steps.length) end(); else show(); }; $('coachSkip').onclick = e => { e.stopPropagation(); SFX.click(); end(); }; SFX.pickup(); };
  const place = () => { const S = steps[i]; if (!S) return; const el = S.el(); clear(); if (!el) return; el.classList.add('coachOn'); const R = el.getBoundingClientRect(), W = box.offsetWidth, H = box.offsetHeight;
    box.style.left = Math.max(6, Math.min(innerWidth - W - 6, R.left + R.width / 2 - W / 2)) + 'px'; box.style.top = (R.top > H + 14 ? R.top - H - 10 : Math.min(innerHeight - H - 6, R.bottom + 10)) + 'px'; };
  const iv = setInterval(() => { if ($('heroScreen').classList.contains('hidden')) { end(); return; } const S = steps[i]; if (S && S.done && S.done()) { i++; show(); return; } place(); }, 300);
  show();
}
function drawCompRow() {
  const r = $('compRow'); r.innerHTML = '';
  if (pendingMode === 'training') { r.innerHTML = '<span>Training is solo.</span>'; return; }
  if (pendingMode === 'bonus' && typeof bonusDef === 'function' && (bonusDef(pendingBonus) || {}).speed) return; // v64: running missions: no companion to pick (you run alone, the decoy cat is a button)
  const lab = document.createElement('span'); lab.textContent = '🤝 Companion:'; r.appendChild(lab);
  for (const id of [null, ...HERO_ORDER]) {
    const b = document.createElement('button'); b.className = 'cb' + (Save.companion === id ? ' on' : ''); b.textContent = id ? HEROES[id].name : 'Solo'; if (!id) b.classList.add('solo'); b.disabled = id === G.hero;
    b.onclick = e => { e.stopPropagation(); SFX.click(); Save.companion = id; saveGame(); drawCompRow(); }; r.appendChild(b);
  }
  // v34: hire a cat = cat button after the last name (this level only)
  if ((pendingMode === 'campaign' || pendingMode === 'bonus' || pendingMode === 'raid') && labLv('catlab')) { const k = document.createElement('button'); k.className = 'cb cat' + (Save.catHome ? '' : ' on'); k.title = 'Lab Cat Training: a cat comes to every level (tap to leave her home)'; k.innerHTML = `<span class="catIc"></span><small>${Save.catHome ? 'home' : '✓ collect'}</small>`; k.onclick = e => { e.stopPropagation(); SFX.click(); Save.catHome = !Save.catHome; saveGame(); drawCompRow(); }; r.appendChild(k); }
  else if (pendingMode === 'campaign' || pendingMode === 'bonus') { const c = TUNE.cat.levelCost, k = document.createElement('button'); k.className = 'cb cat' + (pendingCat ? ' on' : ''); k.title = 'Hire a cat for this level: it grabs blood you miss';
    k.innerHTML = `<span class="catIc"></span><small>${pendingCat ? '✓' : c + '🩸'}</small>`;
    k.onclick = e => { e.stopPropagation(); SFX.click(); if (pendingCat) { pendingCat = false; Save.blood += c; } else if (Save.blood >= c) { pendingCat = true; Save.blood -= c; banner('🐈 CAT HIRED', 'This level only · grabs blood you miss'); } else { SFX.buzz(); banner('🐈 NOT ENOUGH BLOOD', c + ' 🩸 to hire a cat'); return; } saveGame(); drawCompRow(); }; r.appendChild(k); }
  if (Save.pinchy && (pendingMode === 'campaign' || pendingMode === 'bonus' || pendingMode === 'raid')) { const k = document.createElement('button'); k.className = 'cb cat' + (Save.crabHome ? '' : ' on'); k.title = 'Pinchy the crab pinches zombies (tap to leave him home)'; k.innerHTML = `<span style="font-size:1rem">🦀</span><small>${Save.crabHome ? 'home' : '✓'}</small>`; k.onclick = e => { e.stopPropagation(); SFX.click(); Save.crabHome = !Save.crabHome; saveGame(); drawCompRow(); }; r.appendChild(k); }
}
function drawHeroCard(c, id, e, t, ox) {
  const H = HEROES[id], act = e < 1.9;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 280, 300);
  const g = c.createRadialGradient(140, 200, 10, 140, 200, 140); g.addColorStop(0, H.color + (act ? '99' : '55')); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 280, 300);
  const SP = SPR[id], f0 = SP && SP.f && SP.s && SP.s.idle ? SP.f[SP.s.idle[0]] : null, SC = f0 ? (id === 'ben' ? 244 : 228) / (f0[3] * SP.u) : 3.3; c.setTransform(SC, 0, 0, SC, ox, 288);
  const f = Math.floor(e * 60), k = f % 24, hero = act ? fakeHero(id, { walk: 0, vx: 0, face: 1, aim: 0, forceAim: id !== 'aris' || e < 1, lastFire: G.time, atkAnim: Math.max(0, 12 - k), muzzle: k < 4 ? 4 : 0, shieldT: id === 'ben' && e > 0.15 && e < 1.6 ? Math.min(100, (1.6 - e) * 60) : 0, cardDome: true }) : fakeHero(id, { walk: t * 6, vx: 3 });
  drawHero(hero, true);
  if (!act) return; c.lineCap = 'round';
  if (id === 'maya') for (const v of [0.15, 0.95]) { const d = e - v; if (d > 0 && d < 0.7) for (const a of [-0.2, -0.1, 0, 0.1, 0.2]) { const x = 24 + d * 90, y = -45 + Math.tan(a) * d * 90; c.strokeStyle = '#e8d8b0'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 8, y - Math.tan(a) * 8); c.lineTo(x, y); c.stroke(); c.fillStyle = '#ccc'; c.beginPath(); c.arc(x, y, 1, 0, 7); c.fill(); } }
  else if (id === 'ben') { if (e > 1.0 && e < 1.4) { const q = (e - 1) / 0.4; c.strokeStyle = `rgba(255,240,200,${1 - q})`; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -20, 26, 20, 0, -1.2 + q * 0.4, 1.2 + q * 0.4); c.stroke(); } if (e > 1.15 && e < 1.6) { c.fillStyle = 'rgba(255,200,120,0.5)'; for (let i = 0; i < 6; i++) c.fillRect(12 + i * 4, -2 - (e - 1.15) * 20 * ((i % 3) + 1), 2, 2); } }
  else if (id === 'aris') { for (let i = 0; i < 10; i++) { const y = -4 - ((e * 40 + i * 7) % 50), x = Math.sin(i * 2.3) * 16; c.globalAlpha = Math.max(0, 1 - ((e * 40 + i * 7) % 50) / 50); c.fillStyle = '#55ff88'; c.fillRect(x - 0.6, y - 2.5, 1.2, 5); c.fillRect(x - 2.5, y - 0.6, 5, 1.2); } c.globalAlpha = 1; if (e > 1) { c.fillStyle = `rgba(255,140,40,${Math.max(0, 1.9 - e)})`; c.beginPath(); c.arc(14 + (e - 1) * 60, -24, 2.4, 0, 7); c.fill(); } }
  else if (id === 'chloe') { const r = Math.max(0, e - 0.15) * 55; if (r > 0 && r < 70) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + e * 2, x = Math.cos(a) * r, y = -22 + Math.sin(a) * r * 0.7; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#dde'; c.beginPath(); c.moveTo(4, 0); c.lineTo(-3, -1.3); c.lineTo(-3, 1.3); c.fill(); c.restore(); } }
  else if (id === 'leo') { for (let q = 0; q < 3; q++) { const r = ((e * 45) + q * 14) % 50; c.strokeStyle = `rgba(48,224,208,${1 - r / 50})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, -18, r, r * 0.75, 0, 0, 7); c.stroke(); } c.fillStyle = '#30e0d0'; c.font = '8px sans-serif'; for (let i = 0; i < 3; i++) c.fillText(i % 2 ? '♪' : '♫', -14 + i * 12, -44 - ((e * 20 + i * 6) % 20)); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.font = 'bold 30px Bebas Neue, Impact, sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#000'; const sc = Math.min(1, e * 6), tx = H.spcName + '!'; c.save(); c.translate(140, 40); c.scale(sc, sc); c.strokeText(tx, 0, 0); c.fillStyle = '#ffcc33'; c.fillText(tx, 0, 0); c.restore(); c.textAlign = 'left';
}
function heroMoveSfx(id) { ({ maya: () => SFX.bolt(), ben: () => SFX.swing(), aris: () => SFX.heal(), chloe: () => SFX.knife(), leo: () => sfx('chord', () => guitarRiff(true), 400) }[id] || (() => SFX.click()))(); }
function drawHeroPreviews() {
  const now = performance.now(), t = now / 1000;
  if (!$('survScreen').classList.contains('hidden') && survSel) { const c = $('survCv').getContext('2d'); withCtx(c, () => drawHeroCard(c, survSel, heroAct['s_' + survSel] ? (now - heroAct['s_' + survSel]) / 1000 : 99, t, 140)); }
  if ($('heroScreen').classList.contains('hidden')) return;
  for (const id of HERO_ORDER) { const cv = heroCanvases[id]; if (!cv) continue; const c = cv.getContext('2d'); withCtx(c, () => drawHeroCard(c, id, heroAct[id] ? (now - heroAct[id]) / 1000 : 99, t, 120)); }
}
/* v47: the main shop is Gary's Mini-Mart: Gary greets you, scans what you buy, bonks his head when tapped */
const SHOP_LINES = ['Welcome back! Same blood, same prices, same me.', 'Frost bombs are on aisle 3. There is no aisle 3.', 'Cash, card or blood? Blood. It\'s always blood.', 'Everything must go! Including me, eventually.', 'I was employee of the month. Every month. Forever.'];
let shopGc = null;
function shopGary() { const box = $('shopGaryCv'); if (!box) return; if (!shopGc || !shopGc.isConnected) { shopGc = garyMake(40, 46); box.appendChild(shopGc); box.onclick = () => { const bonk = Math.random() < 0.3; garyPlay(shopGc, bonk ? 'bonk' : 'idle'); $('shopSay').textContent = bonk ? '*BONK* ...the counter moved.' : pick(GARY_LINES); SFX.click(); }; $('shopList').addEventListener('click', e => { if (e.target.closest('button')) { garyPlay(shopGc, 'scan'); $('shopSay').textContent = '*BEEP* ' + pick(['Thank you! Come again!', 'Excellent choice. I think.', 'Bag? No bags. Nobody has bags.']); } }); }
  else if (!garyCv.includes(shopGc)) { garyCv.push(shopGc); if (garyCv.length === 1) requestAnimationFrame(garyLoop); } $('shopSay').textContent = pick(SHOP_LINES); }
function openShop() {
  try { shopGary(); } catch (e) { }
  $('shopBlood').textContent = Save.blood; $('shopDark').textContent = Save.dark || 0; const list = $('shopList'); list.innerHTML = '';
  const offer = (html, label, price, done, fn) => { const r = document.createElement('div'); r.className = 'shopRow special'; r.innerHTML = html; const b = document.createElement('button'); b.className = 'btn gold'; b.style.cssText = 'font-size:.75rem;padding:6px 10px;white-space:nowrap'; b.textContent = done ? '✓ OWNED' : label; b.disabled = !!done; b.onclick = fn; r.appendChild(b); list.appendChild(r); };
  const today = new Date().toDateString(); if (Save.freeDay !== today) { Save.freeDay = today; Save.freeN = 0; }
  if (ADS) offer(`<div><h3>📺 Free blood <span style="color:#888;font-size:.75rem">${Save.freeN}/3 today</span></h3><p>Watch a short ad, get 150 🩸. Three times a day.</p></div>`, (Save.vip ? '⭐' : '📺') + ' +150 🩸', '', Save.freeN >= 3, () => showRewardedAd(() => { Save.freeN++; Save.blood += 150; saveGame(); openShop(); banner('+150 🩸', 'Thanks for watching'); }));
  if (MONEY) offer(`<div><h3>🎁 Starter Pack <span style="color:#ff6688;font-size:.7rem">ONE TIME ONLY</span></h3><p>5,000 🩸 + 3 levels of auto-aim.</p></div>`, '€4.99', '', Save.starter, () => purchaseProduct('starter_pack', 'Starter Pack', '€4.99', () => { Save.starter = true; Save.blood += 5000; Save.aimCharges += 3; saveGame(); SFX.heal(); openShop(); }));
  if (MONEY) offer(`<div><h3>⭐ No Ads</h3><p>Skip every ad and still get all the rewards: double blood, free blood, revives, extra meals.</p></div>`, '€2.99', '', Save.vip, () => purchaseProduct('no_ads', 'No Ads', '€2.99', () => { Save.vip = true; saveGame(); SFX.heal(); openShop(); }));
  if (MONEY && (Object.keys(CH_DATES).some(k => !relOpen(+k)) || Save.allCh)) offer(`<div><h3>🔓 All chapters now</h3><p>Play every chapter today instead of waiting for the monthly release: ${Object.keys(CH_DATES).filter(k => !relOpen(+k) || Save.allCh).map(k => LEVELS[k].name).join(', ')}.</p></div>`, '€2.99', '', Save.allCh, () => purchaseProduct('all_chapters', 'All chapters', '€2.99', () => { Save.allCh = true; saveGame(); SFX.heal(); banner('🔓 ALL CHAPTERS UNLOCKED', 'Thank you! Go get them.'); openShop(); }));
  const aa = document.createElement('div'); aa.className = 'shopRow special';
  const ch = Save.aimCharges;
  aa.innerHTML = `<div><h3>🎯 Auto-Aim · ${AIM_PACK} levels ${ch ? `<span style="color:#33ff77;font-size:.8rem">${ch} LEVEL${ch > 1 ? 'S' : ''} LEFT</span>` : ''}</h3><p>Your survivor aims and fires at the nearest zombie by itself for ${AIM_PACK} levels. A level only uses a charge if you start it with auto-aim ON.</p></div>`;
  const bb = document.createElement('div'); bb.className = 'bb';
  if (ch) { const t = document.createElement('button'); t.className = 'btn ' + (Cfg.autoAim ? 'green' : 'sec'); t.style.cssText = 'font-size:.75rem;padding:6px 10px'; t.textContent = Cfg.autoAim ? 'ON' : 'OFF'; t.onclick = () => { Cfg.autoAim = !Cfg.autoAim; saveCfg(); openShop(); }; bb.appendChild(t); }
  const b1 = document.createElement('button'); b1.className = 'btn'; b1.style.cssText = 'font-size:.75rem;padding:6px 10px;white-space:nowrap'; b1.textContent = AUTO_AIM_BLOOD + ' 🩸'; b1.disabled = Save.blood < AUTO_AIM_BLOOD;
  b1.onclick = () => { if (Save.blood >= AUTO_AIM_BLOOD) { Save.blood -= AUTO_AIM_BLOOD; grantAutoAim(); } };
  const b2 = document.createElement('button'); b2.className = 'btn gold'; b2.style.cssText = 'font-size:.75rem;padding:6px 10px;white-space:nowrap'; b2.textContent = AUTO_AIM_PRICE;
  b2.onclick = () => purchaseProduct('auto_aim_pack3', `Auto-Aim · ${AIM_PACK} levels`, AUTO_AIM_PRICE, grantAutoAim);
  bb.append(b1); if (MONEY) bb.append(b2);
  aa.appendChild(bb); list.appendChild(aa);
  { const F = TUNE.frost, r = document.createElement('div'); r.className = 'shopRow'; r.innerHTML = `<div><h3>❄ Frost Bombs <span style="color:#7cf;font-size:.75rem">${Save.frost} owned</span></h3><p>Tap ❄ in a level to throw one: zombies in the blast slow down for ${F.slowSec}s. Easy gives ${TUNE.diff[0].frost} free per level, Medium ${TUNE.diff[1].frost}. Elites drop them too.</p></div>`;
    const b = document.createElement('button'); b.className = 'btn'; b.style.cssText = 'font-size:.75rem;padding:6px 10px;white-space:nowrap'; b.textContent = `${F.packCost} 🩸 · ×${F.pack}`; b.disabled = Save.blood < F.packCost || Save.frost >= F.max;
    b.onclick = () => { if (Save.blood >= F.packCost && Save.frost < F.max) { Save.blood -= F.packCost; Save.frost = Math.min(F.max, Save.frost + F.pack); saveGame(); SFX.pickup(); openShop(); } }; r.appendChild(b); list.appendChild(r); }
  { const C = TUNE.cat, n = Save.cats || 0, full = n >= C.max, dc = C.darkCost[Math.min(n, C.darkCost.length - 1)], r = document.createElement('div'); r.className = 'shopRow special';
    r.innerHTML = `<div><h3>🐈 Cat helpers <span style="color:#ffcc33;font-size:.75rem">${n}/${C.max}</span></h3><p>Each cat brings ${C.perHour} 🩸 per hour while you're away (up to ${C.capHours}h, collect in the Hideout). First cat is free. Cats in levels: bring one from the survivor screen, train them in the Lab, or find one on elites.</p></div>`;
    const bb = document.createElement('div'); bb.className = 'bb'; const add = () => { Save.cats = Math.min(C.max, (Save.cats || 0) + 1); saveGame(); SFX.heal(); banner('NEW CAT HELPER', 'Meow. 🐈'); openShop(); };
    const b1 = document.createElement('button'); b1.className = 'btn'; b1.style.cssText = 'font-size:.75rem;padding:6px 10px;white-space:nowrap'; b1.textContent = full ? 'MAX' : `☢️ ${dc}`; b1.disabled = full || (Save.dark || 0) < dc; b1.onclick = () => { if (!full && Save.dark >= dc) { Save.dark -= dc; add(); } };
    const b2 = document.createElement('button'); b2.className = 'btn gold'; b2.style.cssText = 'font-size:.75rem;padding:6px 10px;white-space:nowrap'; b2.textContent = C.iap; b2.disabled = full; b2.onclick = () => purchaseProduct('cat_helper', 'Cat helper', C.iap, add);
    bb.append(b1); if (MONEY) bb.append(b2); r.appendChild(bb); list.appendChild(r); }
  { const r = document.createElement('div'); r.className = 'shopRow'; r.innerHTML = `<div><h3>⭐ Hero levels</h3><p>Heroes, weapons and specials level up only by playing: kills, missions, training and clearing levels. Check them in Survivors.</p></div>`; list.appendChild(r); }
  showOnly('shopScreen');
}
function grantAutoAim() { Save.aimCharges += AIM_PACK; Cfg.autoAim = true; saveGame(); saveCfg(); SFX.heal(); openShop(); }
function useAimCharge(atStart) { if (G.aimActive || Save.aimCharges <= 0) return false; Save.aimCharges--; G.aimActive = true; saveGame(); if (!atStart) addText('AUTO-AIM ON · ' + Save.aimCharges + ' LEFT', player.x, player.y - 80, '#33ff77', 15, 60); return true; }
// Store hook: in the app build, replace this with the real in-app purchase (App Store / Google Play) and call onSuccess() once payment is confirmed.
let buyCb = null;
function purchaseProduct(id, title, price, onSuccess) { if (!MONEY || !$('buyScreen')) return; $('buyTitle').textContent = title; $('buyPrice').textContent = price; buyCb = onSuccess; showOnly('buyScreen'); }
let shopReturn = 'startScreen';
function refreshAutoBtn() { const b = $('autoBtn'), onNow = autoAimOn(), left = Save.aimCharges; b.classList.toggle('on', onNow); b.textContent = !hasAim() ? '🎯 AUTO · BUY' : '🎯 AUTO ' + (onNow ? 'ON' : 'OFF') + (G.aimActive ? '' : ` · ${left} left`); $('pauseAuto').textContent = '🎯 AUTO-AIM: ' + (onNow ? 'ON' : 'OFF') + (G.aimActive ? ` · ${left} more level${left === 1 ? '' : 's'} after this` : ` · ${left} left`); }
/* v50: auto-aim button with no charges: price + "are you sure?"; after a few buys Gary-style teasing */
const AIM_TEASE = ['Ohh, lazy ass. Fine, the gun aims for you.', 'Again? Your thumbs are on holiday.', 'Gary approves. Gary can\'t aim either.', 'Aiming is hard. Shopping is easy.', 'The zombies are laughing. Quietly.', 'Your crosshair misses you.'];
function aimBuyBox() { const wasPlay = G.state === 'play'; if (wasPlay) { G.state = 'aimbuy'; resetInput(); } const b = $('foodBox'), c = AUTO_AIM_BLOOD, close = () => { b.classList.add('hidden'); if (G.state === 'aimbuy') { G.state = 'play'; last = performance.now(); } };
  b.innerHTML = `<div class="fbx"><h3>🎯 AUTO-AIM</h3><p>Your survivor aims and fires at the nearest zombie by itself for <b>${AIM_PACK} levels</b> (this one included).</p><p>Buy it for <b>${c} 🩸</b>? You have ${Save.blood} 🩸. Are you sure?</p><div class="bb"></div></div>`; const bb = b.querySelector('.bb');
  const done = () => { Save.aimBuys = (Save.aimBuys || 0) + 1; Save.aimCharges += AIM_PACK; Cfg.autoAim = true; saveGame(); saveCfg(); close(); if (player) useAimCharge(false); refreshAutoBtn(); SFX.heal(); if (Save.aimBuys >= 3) banner('🎯 AUTO-AIM ON', pick(AIM_TEASE)); else banner('🎯 AUTO-AIM ON', AIM_PACK + ' levels of easy aiming'); };
  bb.appendChild(fBtn('✓ YES · ' + c + ' 🩸', 'gold', () => { if (Save.blood < c) { SFX.buzz(); banner('🩸 NOT ENOUGH BLOOD', c + ' 🩸 for auto-aim'); return; } Save.blood -= c; done(); }));
  if (MONEY) bb.appendChild(fBtn(AUTO_AIM_PRICE, 'sec', () => { close(); purchaseProduct('auto_aim_pack3', `Auto-Aim · ${AIM_PACK} levels`, AUTO_AIM_PRICE, () => { Save.aimCharges += AIM_PACK; Save.aimBuys = (Save.aimBuys || 0) + 1; Cfg.autoAim = true; saveGame(); saveCfg(); showOnly(null); refreshAutoBtn(); }); }));
  bb.appendChild(fBtn('✕ NO', 'sec', () => { SFX.click(); close(); })); b.classList.remove('hidden'); }
function toggleAuto() { if (!hasAim()) { SFX.click(); aimBuyBox(); return; } Cfg.autoAim = !Cfg.autoAim; if (Cfg.autoAim && !G.aimActive && player) useAimCharge(false); saveCfg(); refreshAutoBtn(); SFX.click(); }
/* v44: when the main menu shows, hide every in-game layer (some used to stay on screen) */
function hideGameUI() { { const hc = $('hintCard'); if (hc) hc.classList.remove('on'); }
  { const m = $('mart'); if (m) m.classList.add('hidden'); } ['hud', 'touch', 'hint', 'tut', 'talk', 'bossHud', 'sprWait', 'foodBox', 'coach', 'photoBar', 'winTip', 'comic', 'newZ', 'codeBox', 'layEd', 'privBox', 'storyBox', 'artView', 'clipDone', 'tutDim'].forEach(id => { const e = $(id); if (e) e.classList.add('hidden'); }); if (typeof roomOpen !== 'undefined' && roomOpen && !labRet) try { closeRoom(); } catch (e) { } $('combo').classList.remove('show'); $('banner').classList.remove('show'); document.documentElement.classList.remove('photo'); G.talkQ = null; G.story = null; resetInput(); }
function goMenu() { labRet = null; hideGameUI(); $('winTip').classList.add('hidden'); document.documentElement.classList.remove('photo'); $('photoBar').classList.add('hidden'); if (Movie) { Movie = null; $('movieScreen').classList.add('hidden'); } Music.boss = false; Music.stop(); Amb.stop(); if (A.ctx) Music.play('menu'); G.state = 'menu'; player = null; $('hud').classList.add('hidden'); $('touch').classList.add('hidden'); $('hint').classList.add('hidden'); $('combo').classList.remove('show'); refreshMenu(); showOnly('startScreen');  setTimeout(checkDaily, 400); setTimeout(() => { if ($('foodBox').classList.contains('hidden') && $('dailyScreen') && $('dailyScreen').classList.contains('hidden')) whatsNew(); }, 1200); setTimeout(() => { if (G.state === 'menu') installNudge(); }, 2500); }
function pauseGame() { if (G.state !== 'play') return; G.state = 'paused'; { const pc = $('pauseCrowd'); if (pc) pc.classList.toggle('hidden', !Cfg.test); } $('pauseQuip').textContent = pick(PAUSE_TIPS); Music.stop(); Amb.stop(); $('pauseSub').textContent = G.L.name + (Cfg.test || UNLOCK_ALL ? ' · ' + Math.round(G.fps || 0) + ' FPS' : ''); $('pauseAuto').classList.toggle('hidden', !hasAim()); $('pauseAim').textContent = 'AIM LINE: ' + (Cfg.aimLine ? 'ON' : 'OFF'); slowTxt(); refreshAutoBtn(); showOnly('pauseScreen'); resetInput(); }
function resumeGame() { if (G.state !== 'paused') return; document.documentElement.classList.remove('photo'); $('photoBar').classList.add('hidden'); showOnly(null); G.state = 'play'; Music.play(trackFor()); Amb.start(); last = performance.now(); }
/* v44: DEATH TIPS, PERSONAL RECORDS, WHAT'S NEW, PET MITTENS */
const DEATH_TIPS = ['Sprinters lunge: roll THROUGH them, not away.', 'Low on health? Dr. Aris heals the whole team with his special.', 'Keep moving. A standing target is a dead target.', 'Pukers leave acid on the floor. Don’t stand in it.', 'Armored zombies shrug off small hits: use the special or heavy weapons.', 'Frost bombs ❄ slow everything around you. Save one for bosses.', 'Your partner can revive you. Call them before it gets ugly.', 'The ultimate recharges faster when you keep killing.', 'Auto-aim (F / 🎯) lets you focus on dodging.', 'Upgrade the safe house in the Lab: tougher barricades, turrets, faster doors.', 'Hard mode: you only get ONE special per level. Choose the moment.', 'Ben’s shield blocks hits from the front. Face the horde.', 'Chloe is fast: hit, roll, hit again.', 'Bloaters explode. Shoot them from far away.', 'Medkits drop more on Easy. No shame in Easy.', 'Training levels up your weapon 4x faster.', 'Hire Mittens: she grabs the blood you miss while you fight.', 'Elites glow. They hit harder but drop more blood (and sometimes frost bombs).', 'Bosses have patterns. Watch one attack before you go all in.', 'Swap weapons: some zombies hate the second one more.'];
const BOSS_TIPS = ['Bosses have patterns. Watch one attack before you go all in.', 'Keep the boss in front of you and roll sideways, not backwards.', 'Save your ultimate for the boss’s second half.', 'Frost bombs ❄ chill bosses: free damage time.'];
const RAID_TIPS = ['Raids: stay near the generator, the zombies want it more than you.', 'Lab research makes raids much easier: walls, turrets, electric fence.', 'Pick EASY raids first: same fun, less pain.'];
/* v54: Relaxed speed (Cfg.slow): the game clock runs at RELAX (80%). Rewards unchanged; the fastest-clear record skips runs that used it (G.relaxUsed). */
const RELAX = 0.8;
function slowTxt() { const b = $('pauseSlow'); if (b) b.textContent = '🐢 RELAXED SPEED: ' + (Cfg.slow ? 'ON' : 'OFF'); { const k = $('pauseClean'); if (k) k.textContent = '🧹 CLEAN SCREEN: ' + (Cfg.clean ? 'ON' : 'OFF'); } { const k = $('pauseCk'); if (k) { k.textContent = '🧱 TEST · BLOCKS: ' + (CK.off ? 'OFF' : 'ON'); k.classList.toggle('hidden', !UNLOCK_ALL); } } const c = $('cfgSlow'); if (c) c.checked = !!Cfg.slow; }
/* v54: 3 losses in a row on the same campaign stage -> tip about Relaxed speed (Save.lossK / Save.lossN; reset on clear) */
function lossCount() { if (G.mode !== 'campaign' || G.tutRun || G.dc) return 0; const k = G.levelIdx + '_' + subOf(); if (Save.lossK !== k) { Save.lossK = k; Save.lossN = 0; } Save.lossN = (Save.lossN || 0) + 1; saveGame(); return Save.lossN; }
function deathTip() { if (G.speedrun) return pick(['Roll THROUGH the crowd. Stopping is dying.', 'Frost bombs freeze the crowd in front of you.', 'Cars and crates slow you down. Find the open road.']); return pick(G.mode === 'raid' ? RAID_TIPS : enemies.some(z => !z.dead && z.boss) ? BOSS_TIPS : DEATH_TIPS); }
const REC_NM = { kills: 'Most kills in one run', combo: 'Longest combo', raid: 'Highest raid survived', fast: 'Fastest stage clear' };
function recCheck(clear) { // returns html lines for new records
  Save.rec = Save.rec || {}; const R = Save.rec, out = [], t = Math.round((Date.now() - (G.runT0 || Date.now())) / 1000);
  const up = (k, v, better) => { if (v > 0 && (R[k] === undefined || better(v, R[k]))) { const had = R[k] !== undefined; R[k] = v; if (had) out.push(k); } };
  if (G.mode !== 'training' && !G.tutRun) { up('kills', G.kills, (a, b) => a > b); up('combo', G.maxCombo || 0, (a, b) => a > b); if (clear && G.mode === 'campaign' && !G.relaxUsed) up('fast', t, (a, b) => a < b); if (G.mode === 'raid' && clear) up('raid', Save.raids, (a, b) => a > b); }
  saveGame(); const fmt = (k, v) => k === 'fast' ? Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0') : v;
  return out.map(k => `<div class="statline" style="color:#ffcc33">🏆 NEW RECORD! ${REC_NM[k]}: <b>${fmt(k, R[k])}</b></div>`).join('');
}
const WHATS_NEW = { v: 'v67', lines: ['🚀 Smoother on phones: every chapter now runs at full quality.', '🏃 Running missions: barrel bombs, a decoy cat (🐈 button) and a simpler results screen.', '👑 Boss points: 1 point the first time you beat each boss, on each difficulty.', '🎨 Bolder, brighter heroes.', '🎓 Tutorial fixes: no more getting stuck.', '🏠 Every chapter now ends at a safe house (Lab, Crypt and Hive too).', '🏪 Fixed: the game could freeze when entering Gary\'s shop a second time.', '🧹 New in the pause menu: CLEAN SCREEN hides the extra writing while you play.', '🟢 Level select: the stage to play next is green.', '🐢 Slow phones: the game keeps its real speed even when the picture is choppy.', '⚡ Lighter on your phone: only the chapter and heroes you play are kept in memory.', '🏪 Gary\'s Mini-Mart now in at least 4 stages of every chapter.', '⏸ New pause menu: everything on one screen.', '⚡ Faster: pictures stay saved between updates, levels start without waiting for the boss, lighter bosses.', '🏃 Speedrun: one roll every 5 seconds, and zombies tackle you from every side.', '🌍 Every tip, quip and card now in Italiano, Español and ไทย.', '🌍 Menus, survivors, trophies, missions, shop, settings and in-game messages now in Italiano, Español and ไทย.', '🏃 SPEEDRUN: harder! Faster zombies, zombie walls across the street, and every chapter now ends at a safe house: get in through the gap.', '🎡 Chapters 5-8 use less memory: only the chapter you play is loaded.', '🆕 New app icon.', '🌍 Tutorial, Hideout tour and every Hideout room now in Italiano, Español and ไทย.', '🐢 New: Relaxed speed. The whole game runs at 80%, more time to react. Settings → GAME, or the pause menu.', '🎡 Chapters 5-8 run smoother (sea, carnival lights, hive glow).', '🥪 The sandwich message no longer covers the GATE banner.']};
function whatsNew() { if (!Save.tut2 || Save.seenNew === WHATS_NEW.v || G.state !== 'menu' || $('startScreen').classList.contains('hidden')) return; Save.seenNew = WHATS_NEW.v; saveGame();
  // v61: compact on phones · scrolls inside · ✕ in the corner and a tap outside close it
  const b = $('foodBox'), close = () => { SFX.click(); b.classList.add('hidden'); b.onclick = null; }; b.innerHTML = `<div class="fbx wnew"><button class="wnX" aria-label="Close">✕</button><h3>WHAT'S NEW</h3><div class="wnL">${WHATS_NEW.lines.map(l => `<p>${l}</p>`).join('')}</div><div class="bb"></div></div>`; b.querySelector('.bb').appendChild(fBtn('OK, LET ME PLAY', 'gold', close)); b.querySelector('.wnX').onclick = close; b.onclick = e => { if (e.target === b) close(); }; b.classList.remove('hidden'); }
const PET_GOALS = [[20, 50], [30, 80], [40, 120], [50, 200]];
function showGameOver() {
  G.state = 'over'; Music.stop(); Amb.stop(); bankBlood();
  if (window.foodPaidRun) { const paid = window.foodPaidRun; window.foodPaidRun = 0; if (paid >= 2) { foodAdd(1); setTimeout(() => banner('🍖 +1 FOOD BACK', 'Lost the level? Half the food comes back.'), 600); } }
  $('overKills').textContent = G.kills; $('overBlood').textContent = G.bloodRun; $('overSub').textContent = G.mode === 'raid' ? 'Raid ' + (Save.raids + 1) + ' · wave ' + G.wave : G.mode === 'bonus' ? G.bonus.name : G.L.name;
  $('overScreen').querySelector('h1').textContent = G.timeUp ? "TIME'S UP" : G.overrun ? 'BASE OVERRUN' : "YOU'RE DEAD";
  if (G.mode === 'bonus' && G.bonus.endless) { const el = Math.floor((G.bonus.time * 60 - G.bonusT) / 60), pb = Save.endlessBest || { t: 0, k: 0 }, nb = el > pb.t, mins = Math.floor(el / 60), extra = Math.max(0, mins - (G.endPaid || 0)) * 20; G.endPaid = Math.max(G.endPaid || 0, mins); if (nb) Save.endlessBest = { t: el, k: G.kills }; Save.blood += extra; saveGame();
    $('overScreen').querySelector('h1').textContent = nb ? 'NEW RECORD!' : 'THE HORDE WINS'; $('overSub').textContent = `Survived ${mins}:${String(el % 60).padStart(2, '0')} · wave ${G.endWave}${extra ? ` · +${extra} 🩸 survival bonus` : ''}${nb ? '' : ` · best ${Math.floor(pb.t / 60)}:${String(pb.t % 60).padStart(2, '0')}`}`; }
  $('overTip').textContent = lossCount() >= 3 && !Cfg.slow ? '💡 Too fast? Try 🐢 Relaxed speed in the pause menu.' : '💡 ' + deathTip(); $('overRec').innerHTML = recCheck(false);
  $('overQuip').textContent = G.timeUp ? pick(['The clock is the real boss.', 'So close. The zombies are celebrating.', 'Time flies when you\'re being eaten.']) : G.overrun ? 'They ate the generator. Then the couch. Then the popcorn.' : pick(DEATH_QUIPS);
  { const sp = !!G.speedrun, O = $('overScreen'); for (const el of [$('overQuip'), $('overTip'), $('overRec'), O.querySelector('.panel')]) if (el) el.style.display = sp ? 'none' : ''; // v64: running missions: only the meters
    if (sp) { const x0 = 200, m = Math.max(0, Math.round(((player ? player.x : x0) - x0) / 20)), tot = Math.max(1, Math.round(((G.speedFin || speedFinish(G.L)) - x0) / 20)); O.querySelector('h1').textContent = "YOU'RE DEAD"; $('overSub').innerHTML = `<span style="font-size:1.6em">🏃 <b>${Math.min(m, tot)} m</b></span> <span style="opacity:.7">/ ${tot} m</span><br><span style="font-size:1.15em">🐈 <b>${G.lured || 0}</b> zombies led away by the cat</span>`; } }
  $('reviveBtn').classList.toggle('hidden', !ADS || G.revived || !!G.overrun || (G.mode === 'bonus' && !G.bonus.endless)); $('touch').classList.add('hidden'); showOnly('overScreen');
}
// Rewarded-ad hook. Android app: real AdMob rewarded ad (reward only when Google reports it earned). QA build: simulated.
let adWait = null; window.__btdAd = (r) => { const cb = adWait; adWait = null; G.adLast = performance.now(); if (!cb) return;   // called by the app when the ad closes
  if (r === 'reward') { cb(); return; } SFX.buzz(); banner(r === 'noad' ? '📺 NO AD RIGHT NOW' : '📺 AD CLOSED EARLY', r === 'noad' ? 'Check your connection and try again later' : 'No reward this time'); };
function showRewardedAd(onReward) { if (!ADS) return; if (Save.vip) { onReward(); return; }
  if (NATIVE_ADS) { if (adWait) return; adWait = onReward; let ok = false; try { ok = window.BTDNative.showRewarded(); } catch (e) { } if (!ok) window.__btdAd('noad'); return; }
  if (!$('adScreen')) return;
   showOnly('adScreen'); let n = 3; $('adCount').textContent = n; const iv = setInterval(() => { n--; $('adCount').textContent = n; if (n <= 0) { clearInterval(iv); onReward(); } }, 1000); }
function revive() {
  if (G.revived) return;   // v69.6: G.revived is set only when the ad actually grants the revive (no ad / closed early = still available)
  showRewardedAd(() => {
    if (G.revived || G.state !== 'over') return; G.revived = true; $('reviveBtn').classList.add('hidden');
    const p = player; p.hp = Math.round(p.max * 0.6); p.iframes = 160; p.enraged = false;
    for (const z of enemies) if (dist(z, p) < 380) z.dead = true;
    eshots = []; rings = [];
    showOnly(null); if (isTouch) $('touch').classList.remove('hidden');
    G.state = 'play'; Music.play(trackFor()); Amb.start(); ringFx(p.x, p.y, '#55ff88', 200); addText('REVIVED!', p.x, p.y - 80, '#55ff88', 26, 80);
  });
}
function xpSummary() { const hi = heroInfo(G.hero), hl = G.hxpGain ? `⭐ ${HEROES[G.hero].name} +${Math.round(G.hxpGain)} XP · ${lvTxt(hi, TUNE.hero.maxLv)}<br>` : '';
  return hl + Object.keys(G.xpGain).map(k => { const nm = HEROES[k] ? HEROES[k].name + "'s weapon" : WEAPONS[k].name; return `${nm} +${G.xpGain[k]} XP · ${lvTxt(wInfo(k), WMAX)}`; }).join('<br>') + (G.darkRun ? `<br>☢️ Green blood +${G.darkRun}` : ''); }
function firstWin() { if (G.mode !== 'campaign' || Save.fwDay === DAY()) return ''; Save.fwDay = DAY(); Save.blood += TUNE.daily.firstWinBlood; addHeroXP(G.hero, TUNE.hero.xp.firstWin); return `<div class="statline" style="color:#ffcc33">☀ First win of the day: +${TUNE.daily.firstWinBlood} 🩸 · +${TUNE.hero.xp.firstWin} XP</div>`; }
let intN = 0, intLast = 0;
function maybeInterstitial() { if (!NATIVE_ADS || Save.vip || !Save.cleared || !Save.cleared[0]) return; if (G.mode !== 'campaign' && G.mode !== 'defense') return;
  const now = performance.now(); if (++intN < 4 || now - intLast < 6 * 60000 || (G.adLast && now - G.adLast < 3 * 60000)) return;
  setTimeout(() => { if (G.state !== 'complete') return; try { if (window.BTDNative.showInterstitial()) { intN = 0; intLast = performance.now(); } } catch (e) { } }, 700); }
/* v69.7: NEXT GOAL on the results screen - the cheapest thing still to buy (weapon, Lab research, defence), or the best one you can already afford */
function nextGoal() { try { const c = [];
  for (const w of WPN_ORDER) if (wUnl(w) && !(Save.weapons || {})[w]) c.push([WEAPONS[w].icon + ' ' + WEAPONS[w].name, WEAPONS[w].cost]);
  if (labPaid()) for (const R of LAB_RES) if (labLv(R[0]) < R[4]) c.push([R[1] + ' ' + LT('lab.' + ({ autorepair: 'repair', catlab: 'cat' }[R[0]] || R[0]), R[2]), labCost(R)]);
  for (const u of BASE_UP) if (((Save.base || {})[u.id] || 0) < u.max) c.push([u.icon + ' ' + LT('up.' + u.id, u.name), baseCost(u)]);
  if (!c.length) return ''; c.sort((a, b) => a[1] - b[1]); const can = c.filter(x => x[1] <= Save.blood);
  if (can.length) { const x = can[can.length - 1]; return `<div class="statline" style="color:#7fe08a"><span>✅ Ready to buy:</span> <b>${x[0]}</b> <span>· ${x[1]} 🩸</span></div>`; }
  const x = c[0]; return `<div class="statline" style="color:#ffcc33"><span>🎯 Next goal:</span> <b>${x[0]}</b> <span>· ${x[1] - Save.blood} 🩸 to go</span></div>`; } catch (e) { return ''; } }
function showResults(title, color, sub, lines, note) {
  try { maybeInterstitial(); } catch (e) { }   // v69.6
  if (G.mode === 'campaign' || G.mode === 'defense') lines = (lines || '') + nextGoal();   // v69.7
  if (G.mode === 'campaign' && Save.lossK === G.levelIdx + '_' + subOf()) { Save.lossK = null; Save.lossN = 0; } // v54: cleared -> loss count resets
  lines = (lines || '') + recCheck(G.mode !== 'training');
  G.dblDone = false; const db = $('dblBtn'); db.classList.toggle('hidden', !ADS || !(G.bloodRun > 0) || G.mode === 'training'); db.textContent = (Save.vip ? '⭐' : '📺') + ' DOUBLE BLOOD · +' + G.bloodRun + ' 🩸';
  $('againBtn').textContent = 'PLAY AGAIN';
  G.state = 'complete'; $('touch').classList.add('hidden'); Music.stop(); Amb.stop(); saveGame();
  const sc = $('completeScreen'); sc.querySelector('h1').textContent = title; sc.querySelector('h1').style.color = color;
  if (G.mode === 'campaign' && Save.dm && Save.dm.list) lines += `<div class="statline" style="margin-top:6px;color:#ffcc33">🎯 <b>Daily missions</b></div>` + Save.dm.list.map(m => { const done = m.prog >= m.goal; return `<div class="statline" style="color:${done ? '#55ff88' : '#bbb'}">${done ? '✓' : '·'} ${m.desc} <b>${Math.min(m.prog, m.goal)}/${m.goal}</b></div>`; }).join('');
  $('cBaseBtn').classList.toggle('hidden', !menuOn('baseBtn')); // v45: always next to NEXT / MENU once the Hideout is unlocked
  $('completeSub').textContent = sub; $('cLines').innerHTML = lines; $('cNote').innerHTML = note || '';
  if (G.movieNote) { const d = document.createElement('div'); d.textContent = G.movieNote; $('cNote').appendChild(d); G.movieNote = null; }
  goToRow();
  shortResults();
  showOnly('completeScreen'); sc.scrollTop = 0; SFX.heal();
}
/* v70.7: short results. Stars, kills, blood and the buttons show; everything else waits behind DETAILS */
function shortResults() {
  const sc = $('completeScreen'); sc.classList.remove('more');
  for (const d of $('cLines').querySelectorAll(':scope > .statline')) if (/^(Zombies slain|Blood|Score)/.test(d.textContent.trim())) d.classList.add('keep');
  let b = $('moreBtn'); if (!b) { b = document.createElement('button'); b.id = 'moreBtn'; b.className = 'btn sec'; $('cLines').parentNode.after(b); b.onclick = () => { SFX.click(); b.textContent = sc.classList.toggle('more') ? 'LESS ▲' : 'DETAILS ▼'; }; }
  b.textContent = 'DETAILS ▼';
}
/* v34: GO TO buttons on the results screen when something levelled up or can be upgraded */
function goToRow() {
  let r = $('goRow'); if (!r) { r = document.createElement('div'); r.id = 'goRow'; r.className = 'btns'; r.style.cssText = 'margin-top:4px;gap:6px;flex-wrap:wrap;justify-content:center'; $('cLines').after(r); }
  r.innerHTML = ''; const L0 = G.lv0 || { h: 99, s: 99, w: {} }, hero = G.hero;
  { const old = $('oneMore'); if (old) old.remove(); const hints = [];
    if (HEROES[hero]) { const I = heroInfo(hero); if (I.next) { const left = I.next - I.xp; hints.push(`⭐ ${left} XP to ${HEROES[hero].name} Lv ${I.lv + 1}` + (left <= 120 ? ` (about ${Math.ceil(left / TUNE.hero.xp.kill)} kills)` : '')); } }
    const ws = Object.keys(G.xpGain || {}).map(k => ({ k, I: wInfo(k) })).filter(o => o.I.next).sort((a, b) => (a.I.next - a.I.xp) - (b.I.next - b.I.xp));
    if (ws.length) { const o = ws[0], nm = HEROES[o.k] ? HEROES[o.k].name + "'s weapon" : WEAPONS[o.k].name; hints.push(`🗡️ ${o.I.next - o.I.xp} kills to ${nm} Lv ${o.I.lv + 1}`); }
    if (hints.length && G.mode !== 'training') { const d = document.createElement('div'); d.id = 'oneMore'; d.className = 'statline'; d.style.cssText = 'color:#ff9a40;margin-top:4px'; d.innerHTML = '🔥 <b>One more run?</b> ' + hints.join(' · '); $('cLines').appendChild(d); } }
  const add = (txt, fn) => { const b = document.createElement('button'); b.className = 'btn sec'; b.style.cssText = 'font-size:.7rem;padding:5px 10px'; b.textContent = txt; b.onclick = () => { SFX.click(); fn(); }; r.appendChild(b); };
  if (HEROES[hero] && (heroLv(hero) > L0.h || spInfo(hero).lv > L0.s)) add(`⭐ ${HEROES[hero].name.toUpperCase()} LEVEL UP · GO TO STATS`, () => { goMenu(); openSurvivors(hero); showOnly('survScreen'); });
  if (HEROES[hero] && bpOf(hero).pts > (L0.bp || 0)) add(`👑 +1 BOSS POINT · GO TO STATS`, () => { goMenu(); survSub = 1; openSurvivors(hero); showOnly('survScreen'); });
  if (Object.keys(G.xpGain || {}).some(k => wInfo(k).lv > (L0.w[k] || 0))) add('🗡️ WEAPON LEVEL UP · GO TO ARMORY', () => { openBase(); setTimeout(() => G.state === 'base' && openRoom('armory'), 300); });
  if (labOpen() && LAB_RES.some(q => labLv(q[0]) < q[4] && labCost(q) <= Save.blood)) add('🧪 LAB UPGRADE READY · GO TO LAB', () => { openBase(); $('downBtn').click(); setTimeout(() => G.state === 'base' && openRoom('dig2'), 650); });
}
function raidWin() {
  missionEvent('raid');
  const n = Save.raids + 1, reward = Math.round((80 + n * 40) * (G.siege ? 2 : 1) * [1, 1.5, 2][Save.defDiff || 0]); G.bloodRun += pickups.filter(k => k.type === 'blood').reduce((s, k) => s + k.val, 0); pickups = []; bankBlood(); Save.blood += reward; Save.raids = n;
  const unlocked = WPN_ORDER.find(w => WEAPONS[w].raid === n);
  showResults('BASE DEFENDED', '#33ff77', 'Raid ' + n, `<div class="statline">Zombies slain: <b>${G.kills}</b></div><div class="statline">Blood: 🩸 <b>${G.bloodRun}</b> · Raid bonus 🩸 <b>${reward}</b></div><div class="statline">Generator: <b>${Math.round(G.core.hp / G.core.max * 100)}%</b></div>`,
    (unlocked ? `🔓 <b style="color:#ffcc33">${WEAPONS[unlocked].name}</b> unlocked in the Armory!<br>` : '') + xpSummary());
}
function trainingDone() {
  missionEvent('train');
  for (const z of enemies) z.dead = true; const bonus = Math.round(G.score / 20);
  G.bloodRun += bonus; bankBlood();
  showResults('TRAINING DONE', '#55ccff', 'Training Range', `<div class="statline">Score: <b>${G.score}</b></div><div class="statline">Blood earned: 🩸 <b>${G.bloodRun}</b></div>`, xpSummary() || 'Hit the targets to earn XP for the weapon in your hands.');
}
function levelComplete() {
  if (G.state === 'complete' || G.state === 'over') return; // v69 audit: never pay a stage twice (door + auto-enter timer on the same frame, double events)
  if (G.mode === 'campaign' && !G.tutReplay) Save.sandN = (Save.sandN || 0) + 1; // v53: stages since the last sandwich
  if (G.mode === 'campaign' && subOf() !== LAST) { subComplete(); return; }
  Save.subs[G.levelIdx] = NST; missionEvent('clear', { h: G.hero, sub: 4, ult: G.mUlt, roll: G.mRoll, spc: G.mSpc }); addHeroXP(G.hero, TUNE.hero.xp.chapter); const fw = firstWin(); if (!Save.labBuilt && labOpen()) Save.labBuilt = true;
  const li = G.levelIdx, first = !Save.cleared[li], bonus = Math.round((80 + li * 40) * DF().blood * TUNE.econ.bonus); Save.clearedDiff = Save.clearedDiff || {}; Save.clearedDiff[li] = Math.max(Save.clearedDiff[li] || 0, G.diffIdx || 0); G.bloodRun += pickups.filter(k => k.type === 'blood').reduce((s, k) => s + k.val, 0); pickups = [];
  Save.gear = Save.gear || {}; const gItem = GEAR[G.hero][li], gKey = G.hero + '_' + li, newGear = !!gItem && !Save.gear[gKey]; if (gItem) Save.gear[gKey] = true; // v48: gear only for chapters 1-4
  const KG = 120 + li * 20, sk4 = li + '_' + LAST, st = Save.stars[sk4] || [false, false, false], got = [true, G.kills >= KG, !G.downs]; let newStars = 0; got.forEach((g, i) => { if (g && !st[i]) { if (!everStar(sk4, i)) newStars++; st[i] = true; } }); Save.stars[sk4] = st; const starBlood = newStars * 50;
  if (Save.fails) delete Save.fails[li + '_' + LAST];
  bankBlood(); Save.blood += bonus + starBlood; Save.cleared[li] = true; saveGame();
  const secs = Math.round((performance.now() - G.runStart) / 1000), next = WPN_ORDER.find(w => WEAPONS[w].raid === Save.raids + 1), last = li >= LEVELS.length - 1 || li === 7;
  const bns = BONUS.filter(b => b.need === li), bn = bns.length ? { name: bns.map(b => b.name).join(' & ') } : null;
  showResults(last ? (li === 7 ? 'THE CITY IS FREE' : 'GROUND ZERO IS GONE') : 'LEVEL CLEARED', '#33ff77', G.L.name, `<div class="stars">${['Clear the level', KG + '+ kills', 'Never go down'].map((n, i) => `<span class="${got[i] ? 'on' : ''}">${got[i] ? '★' : '☆'} ${n}</span>`).join('')}</div>${starBlood ? `<div class="statline" style="color:#ffcc33">New stars: 🩸 <b>+${starBlood}</b></div>` : ''}<div class="statline">Zombies slain: <b>${G.kills}</b></div><div class="statline">Blood: 🩸 <b>${G.bloodRun}</b> · Clear bonus 🩸 <b>${bonus}</b></div><div class="statline">Time: <b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b></div>${fw}`,
    (next ? `⚠ <b style="color:#ff6655">Your Hideout is under attack!</b> Defend it to unlock the <b style="color:#ffcc33">${WEAPONS[next].name}</b>.<br>` : '') + (newGear ? `${gItem[0]} New gear: <b style="color:#7cf">${gItem[1]}</b> · ${GEAR_FX[li]} for ${HEROES[G.hero].name}<br>` : '') + (first && bn ? `★ Bonus challenge unlocked: <b style="color:#ffcc33">${bn.name}</b><br>` : '') + (G.roccoNew ? '🍳 <b style="color:#ffcc33">Chef Rocco joined you!</b> The Hideout kitchen is open, free.<br>' : '') + (last ? 'The Necromancer is dust. You beat Below the Dead! 🏆' : first ? `🔓 <b style="color:#ffcc33">${LEVELS[li + 1].name}</b> unlocked` : '') + '<br>' + xpSummary());
  $('againBtn').textContent = last && li === LEVELS.length - 1 ? 'PLAY AGAIN' : 'NEXT LEVEL ▶';
  if (li === 3 && first && LEVELS.length > 4) playComic('end4', () => showOnly('completeScreen'));
  if (last && first && li === 7) { const fresh = !Save.beatGame; Save.beatGame = true; if (fresh) Save.blood += 1000; saveGame(); playComic('end', () => playComic('end2', () => rollCredits(fresh, () => showOnly('completeScreen')))); }
  if (last && first && li === 11) { const fresh = !Save.beatS2; Save.beatS2 = true; if (fresh) Save.blood += 2000; saveGame(); playComic('end12', () => rollCredits(fresh, () => showOnly('completeScreen'))); }
}
const replayNow = () => G.mode === 'campaign' && ((Save.subs[G.levelIdx] || 0) > subOf() || !!Save.cleared[G.levelIdx]);
function subComplete() {
  missionEvent('clear', { h: G.hero, sub: kindOf(), ult: G.mUlt, roll: G.mRoll, spc: G.mSpc });
  let dcB = 0; if (G.dc && Save.dcDay !== DAY()) { Save.dcDay = DAY(); Save.dcN = (Save.dcN || 0) + 1; dcB = DC_REW.blood; foodAdd(DC_REW.food); addHeroXP(G.hero, TUNE.hero.xp.mission); }
  const li = G.levelIdx, sb = subOf(), key = li + '_' + sb, SB = STAGES[sb], replay = (Save.subs[li] || 0) > sb || !!Save.cleared[li], bonus = Math.round((40 + li * 20 + sb * 10) * DF().blood * TUNE.econ.bonus * (replay && !G.twist ? 0.5 : 1)); // v44: replays give half the stage bonus · v69.7: a replay twist pays the full bonus
  G.bloodRun += pickups.filter(k => k.type === 'blood').reduce((a, k) => a + k.val, 0); pickups = [];
  const KG = 100 + li * 20, st = Save.stars[key] || [false, false, false], got = [true, G.kills >= KG, !G.downs]; let ns = 0; got.forEach((g, i) => { if (g && !st[i]) { if (!everStar(key, i)) ns++; st[i] = true; } }); Save.stars[key] = st;
  const sup = G.supplies.filter(q => q.got).length, supB = sb === 3 && sup === 3 ? (replay ? 75 : 150) : 0, svB = G.survivor && G.survivor.saved ? (replay ? 50 : 100) : 0, // v46: replays halve supply + survivor bonuses too
    starB = ns * 50;
  Save.subs[li] = Math.max(Save.subs[li] || 0, sb + 1); if (Save.fails) delete Save.fails[key];
  addHeroXP(G.hero, TUNE.hero.xp.stage); const fw = firstWin(), labNew = !Save.labBuilt && labOpen(); if (labNew) Save.labBuilt = true;
  bankBlood(); Save.blood += bonus + supB + starB + dcB; saveGame();
  showResults((dcB ? '📅 ' : '') + SB.icon + ' ' + SB.name.toUpperCase() + ' CLEARED', '#33ff77', G.L.name + ' · ' + (li + 1) + '-' + (sb + 1), `<div class="stars">${['Clear it', KG + '+ kills', 'Never go down'].map((n, i) => `<span class="${got[i] ? 'on' : ''}">${got[i] ? '★' : '☆'} ${n}</span>`).join('')}</div>${starB ? `<div class="statline" style="color:#ffcc33">New stars: 🩸 <b>+${starB}</b></div>` : ''}<div class="statline">Zombies slain: <b>${G.kills}</b> · Level ${G.plv + 1}</div><div class="statline">Blood: 🩸 <b>${G.bloodRun}</b> · Bonus 🩸 <b>${bonus}</b>${replay && !G.twist ? ' <small style="color:#999">(replay ½)</small>' : G.twist ? ' <small style="color:#ffcc33">🎲 twist: full bonus</small>' : ''}</div>${sb === 3 ? `<div class="statline">📦 Supplies: <b>${sup}/3</b>${supB ? ' · +' + supB + ' 🩸' : ''}</div>` : ''}${svB ? '<div class="statline">🙋 Survivor rescued · +' + svB + ' 🩸</div>' : ''}${fw}`,
    (labNew ? '🧪 <b style="color:#7cf">The Lab is open!</b> Research upgrades in the Hideout basement.<br>' : '') + (dcB ? `📅 <b style="color:#ffcc33">Daily challenge done!</b> +${DC_REW.blood} 🩸 · +${DC_REW.food} 🍖<br>` : '') + (sb < LAST ? `🔓 Next: <b style="color:#ffcc33">${STAGES[sb + 1].icon} ${STAGES[sb + 1].name}</b><br>` : '') + xpSummary());
  $('againBtn').textContent = 'NEXT ▶';
}
