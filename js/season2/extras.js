'use strict';
/* =====================================================================
   v70 · SEASON 2 EXTRAS: Lab research, missions, trophies, CONVOY
   ===================================================================== */
/* --- two new Lab research lines, once the Garage is open --- */
const S2_LAB = [['fuel', '⛽', 'Fuel Injector', '+5% fuel from bosses, sub-bosses and the arcade per tier', 20, 800, 1.18, 0.05], ['rivets', '🔩', 'Hot Rivets', 'Rivet Gun and Harpoon hit +3% harder per tier', 20, 700, 1.18, 0.03]];
function s2LabAdd() { if (!gearsHere()) return; for (const r of S2_LAB) if (!LAB_RES.some(q => q[0] === r[0])) LAB_RES.push(r); }
s2LabAdd();
const _s2openBase3 = openBase; openBase = function (...a) { try { s2LabAdd(); } catch (e) { } return _s2openBase3(...a); };
const _s2addFuel = addFuel; addFuel = function (n, why) { return _s2addFuel(n * (1 + labPer('fuel')), why); };
const _s2wAtk2 = weaponAttack; weaponAttack = function (p, w, a, dm, mx, my) { if (w === 'rivetgun' || w === 'harpoon') dm *= 1 + labPer('rivets'); return _s2wAtk2(p, w, a, dm, mx, my); };

/* --- counters for missions and trophies --- */
const s2Count = (k, n = 1) => { Save[k] = (Save[k] || 0) + n; };
const _s2kill3 = killEnemy; killEnemy = function (z) { const was = z.dead; _s2kill3(z); if (!was && z.dead && z.subBoss && G.mode !== 'training') { s2Count('s2subK'); missionEvent('subboss'); } };
const _s2rk = roadkillRun; roadkillRun = function () { const was = G.carRun; _s2rk(); if (!was && G.carRun) { s2Count('s2rk'); missionEvent('roadkill'); saveGame(); } };
const _s2arc = openArcade; openArcade = function (id) { const r = _s2arc(id); if (ARC.g) { s2Count('arcN'); missionEvent('arcade'); saveGame(); } return r; };
const _s2updShots2 = updateShots; updateShots = function () { const hs = shots.filter(s => s.harpoon).map(s => [s, s.hits.size]); _s2updShots2(); for (const [s, n] of hs) if (s.hits.size > n) s2Count('harpN', s.hits.size - n); };

/* --- missions: new daily templates once Season 2 is open --- */
const S2Z = ['hitchhiker', 'biker', 'towhook', 'frozen', 'skier', 'bouncer', 'soldier', 'gasmask', 'paratrooper', 'hazmat', 'scientist', 'testsubject'];
MTPL.push(
  ['ktype', d => { const seen = S2Z.filter(t => (Save.zk || {})[t]), t = seen[d % Math.max(1, seen.length)] || 'hitchhiker'; return { desc: `Kill 25 ${(ZINFO.find(q => q[0] === t) || [0, t])[1]}s`, goal: 25, t, need: () => S2Z.some(k => (Save.zk || {})[k]) }; }],
  ['subboss', () => ({ desc: 'Defeat a sub-boss (chapters 9-12)', goal: 1, go: 'levels', need: () => gearsHere() })],
  ['roadkill', () => ({ desc: 'Use the 🚗 ROADKILL RUN', goal: 1, go: 'levels', need: () => gearsHere() })],
  ['arcade', () => ({ desc: 'Play a game in the Garage arcade', goal: 1, go: 'garage', need: () => gearsHere() })]
);
const _s2mEv = missionEvent;
missionEvent = function (type, data = {}) {
  if (type !== 'subboss' && type !== 'roadkill' && type !== 'arcade') return _s2mEv(type, data);
  if (!Save.dm || Save.dm.day !== DAY()) dailyMissions(); let changed = false;
  for (const m of Save.dm.list) { if (m.claimed || m.prog >= m.goal || m.type !== type) continue; m.prog = Math.min(m.goal, m.prog + 1); changed = true; if (m.prog >= m.goal && player && G.state === 'play') addText('🎯 MISSION DONE!', player.x, player.y - 96, '#ffcc33', 16, 90); }
  if (changed) saveGame(); return changed;
};
const _s2mGo = missionGo; missionGo = function (m) { if (m.go === 'garage') { openBase(); setTimeout(() => { try { if (!G.garage) $('garageBtn').click(); } catch (e) { } }, 250); return; } return _s2mGo(m); };

/* --- trophies --- */
TROPHIES.push(
  ['s2zk', '🧊', 'Road Trip', 'Kill # Season 2 zombies', () => S2Z.reduce((s, k) => s + ((Save.zk || {})[k] || 0), 0), () => [25, 100, 250, 500, 1000, 2500, 5000, 10000], 40],
  ['s2sub', '👹', 'Sub-Boss Slayer', 'Defeat # sub-bosses', () => Save.s2subK || 0, () => [1, 4, 10, 25, 50, 100], 80],
  ['s2rk', '🚗', 'Road Rage', 'Use the Roadkill Run # times', () => Save.s2rk || 0, () => [1, 5, 15, 30, 60, 100], 60],
  ['s2arc', '🕹️', 'Arcade Rat', 'Play # Garage arcade games', () => Save.arcN || 0, () => [1, 10, 25, 50, 100], 40],
  ['s2harp', '🔱', 'Catch of the Day', 'Hit # zombies with the Harpoon', () => Save.harpN || 0, () => [10, 50, 150, 400, 1000, 2500], 50],
  ['s2conv', '🚚', 'Convoy Captain', 'Finish the CONVOY challenge', () => (Save.bonusDone || {}).convoy ? 1 : 0, () => [1], 300]
);

/* --- CONVOY: drive Gears' car down the highway and keep it alive --- */
BONUS.push({ id: 'convoy', name: 'CONVOY', icon: '🚚', desc: 'Escort Gears’ car to the end of the highway · clear the road, keep it alive', lvl: 8, need: 8, reward: 500, time: 240 });
BONUS_CARD.convoy = 'Keep the car alive!';
const CONVOY = { hp: 160, spd: 1.15, look: 95, dmg: 0.25 };
const _s2setupB = setupBonus;
setupBonus = function () {
  _s2setupB(); const B = G.bonus; if (!B || B.id !== 'convoy') { G.convoy = null; return; }
  const L = G.L, p = player, cy = (L.ROAD[0] + L.ROAD[1]) / 2;
  obstacles = obstacles.filter(o => !o.rb && !o.gateR && !(o.y < cy + 60 && o.y + o.d > cy - 60 && o.type !== 'lamp'));
  G.arena = false; G.minX = 10; G.maxX = L.W - 10; G.camL = 0; G.camR = L.W; G.spawnMaxX = L.W - 20; G.phase = 'bonus';
  G.convoy = { x: 320, y: cy, hp: CONVOY.hp, max: CONVOY.hp, fin: L.ARENA_R - 150, stop: 0, flash: 0, t: 0 };
  p.x = 420; p.y = cy - 70; if (buddy) { buddy.x = p.x - 40; buddy.y = p.y + 40; }
  G.cam.x = 0; G.cam.y = p.y - VIEW_H * 0.58; G.cL = 0; G.cR = L.W;
};
const _s2bonusTick = bonusTick;
bonusTick = function () {
  const C = G.convoy, B = G.bonus; if (!C || !B || B.id !== 'convoy' || G.endT > 0 || G.bwT > 0) return _s2bonusTick();
  C.t++; if (C.flash > 0) C.flash--;
  const block = enemies.some(z => !z.dead && z.emerge <= 0 && z.x > C.x + 20 && z.x < C.x + CONVOY.look + 40 && Math.abs(z.y - C.y) < 55);
  if (!block) { C.x += CONVOY.spd; C.stop = 0; if (C.t % 3 === 0) part({ x: C.x - 70, y: C.y, z: 8, vx: -1, vy: rand(-0.3, 0.3), vz: 0.6, g: 0, life: 24, size: rand(3, 5), color: 'rgba(60,55,55,0.5)', kind: 'smoke' }); }
  else if (++C.stop % 120 === 1) { addText('ROAD BLOCKED! CLEAR IT!', C.x, C.y - 110, '#ffcc33', 15, 60); s2Horn(); }
  G.focus = null;
  if (G.time % 600 === 0) { const left = Math.max(0, Math.round((C.fin - C.x) / (C.fin - 320) * 100)); addText(left + '% TO GO', C.x, C.y - 90, '#55ccff', 15, 60); }
  if (C.x >= C.fin) { G.bwT = 70; G.slowmo = 70; G.focus = { x: C.x, y: C.y }; player.iframes = 120; vibrate([60, 30, 90]); addShake(8); s2Horn(); G.convoyWon = true; return; }
  G.bonusT--; if (G.bonusT <= 0) { G.timeUp = true; bankBlood(); showGameOver(); }
};
const _s2choose = chooseTarget;
chooseTarget = function (z) { const C = G.convoy; if (C && C.hp > 0 && G.bonus && G.bonus.id === 'convoy') { const dc = Math.hypot(z.x - C.x, z.y - C.y), dp = player ? Math.hypot(z.x - player.x, z.y - player.y) : 1e9; if (dc < dp + 60 && dc < 520) return { x: C.x, y: C.y, r: 42, isCore: true }; } return _s2choose(z); };
const _s2dmgCore = damageCore;
damageCore = function (dmg) {
  const C = G.convoy; if (!C || !G.bonus || G.bonus.id !== 'convoy') return _s2dmgCore(dmg);
  if (C.hp <= 0 || G.state !== 'play') return; C.hp -= dmg * CONVOY.dmg; C.flash = 6; sparks(C.x, C.y - 20, 5, '#ffdd55', 30);
  if (G.time - (C.warn || -999) > 150) { C.warn = G.time; addText('THEY’RE ON THE CAR!', C.x, C.y - 100, '#ff5555', 16, 60); vibrate(30); }
  if (C.hp <= 0) { C.hp = 0; explosion(C.x, C.y, 120, 0, 0); G.overrun = true; playerDie(); }
};
const _s2list2 = s2List; s2List = function (list) { _s2list2(list); const C = G.convoy; if (C && G.bonus && G.bonus.id === 'convoy') list.push({ k: C.y + 6, f: () => { ctx.save(); if (C.flash > 0 && C.flash % 2) ctx.globalAlpha = 0.6; drawRoadCar(C.x, C.y, 1, (S2.paints[(Save.car || {}).paint] || S2.paints[0])[0]); ctx.restore(); const w = 90, y = C.y - 92; ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(C.x - w / 2, y, w, 8); ctx.fillStyle = C.hp > C.max * 0.35 ? '#55dd55' : '#ff4444'; ctx.fillRect(C.x - w / 2, y, w * C.hp / C.max, 8); ctx.fillStyle = '#fff'; ctx.font = 'bold 9px Barlow, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🚚 ' + CAR_NAME.toUpperCase(), C.x, y - 3); ctx.textAlign = 'left'; } }); };
const _s2start3 = startRun; startRun = function (...a) { G.convoy = null; G.convoyWon = false; return _s2start3(...a); };
