'use strict';
/*<S2>*/
/* =====================================================================
   SEASON 2 (chapters 9-12, Gears, the Garage, arcade, Mega Ultimate)
   Everything new lives in this block; the core game only has small hooks that call it.
   Placeholder art is drawn in code until the sprite sheets arrive (same as chapters 5-8 were).
   ===================================================================== */
const GEARS_NAME = 'Gears';            // <- the friend's nickname goes here
const CAR_NAME = 'Betsy';               // <- the car's nickname (also editable by the player on the plate)
const S2 = {
  fuelMax: 100,
  paints: [['#e8e8e8', 'Ghost White', 0], ['#1d3f8a', 'Midnight Blue', 600], ['#e8b020', 'Taxi Yellow', 600], ['#1f6a3a', 'Racing Green', 900], ['#b8202a', 'Cherry Red', 900], ['#151515', 'Shadow Black', 1200], ['#e05a1a', 'Sunset Orange', 1500], ['#7a2a9a', 'Synthwave Purple', 1800]],
  horns: [['Classic', [440, 554]], ['Trucker', [196, 247]], ['Tune', [523, 659, 784, 1046]], ['Clown', [880, 660, 880]]],
  wb: [ // workbench upgrades for the Mega Ultimate
    { id: 'dmg', name: 'Bull Bar', desc: 'More damage to bosses: 15% → 25%', max: 4, cost: n => [1500, 3000, 6000, 12000][n] },
    { id: 'wide', name: 'Wide Tyres', desc: 'Hits a wider strip of the road', max: 3, cost: n => [2000, 5000, 10000][n] },
    { id: 'lap', name: 'Second Lap', desc: 'The car comes back the other way', max: 1, cost: () => 20000, dark: 25 }
  ],
  lines: ['Ben, put the car down.', "She's not old, she's classic.", "High score or it didn't happen.", 'I can fix anything. Except the chef’s arm. Twice.', 'Paws off the bonnet, cat.', 'Who touched the radio?', 'One more game. Then I fix the door. Probably.', 'Fuel is life.']
};
const s2Save = () => { Save.car = Object.assign({ paint: 0, owned: [0], horn: 0, plate: CAR_NAME.toUpperCase().slice(0, 8) }, Save.car || {}); Save.wb = Object.assign({ dmg: 0, wide: 0, lap: 0 }, Save.wb || {}); Save.arc = Object.assign({ hs: {}, day: '', paid: {} }, Save.arc || {}); if (typeof Save.fuel !== 'number' || !isFinite(Save.fuel)) Save.fuel = 0; Save.fuel = clamp(Math.floor(Save.fuel), 0, S2.fuelMax); };
s2Save();
const gearsHere = () => !!Save.gears || UNLOCK_ALL || !!Cfg.test;
function addFuel(n, why) { s2Save(); const was = Save.fuel; Save.fuel = Math.min(S2.fuelMax, Save.fuel + Math.max(0, Math.round(n))); saveGame(); if (Save.fuel > was && player && G.state === 'play') addText('⛽ +' + (Save.fuel - was), player.x, player.y - 90, '#ffcc33', 14, 60); if (was < S2.fuelMax && Save.fuel >= S2.fuelMax && why !== 'quiet') banner('⛽ FUEL TANK FULL', 'The car is ready: ROADKILL RUN'); }

/* ---------- new zombies (drawn in code until their sheets arrive) ---------- */
Object.assign(ZT, {
  hitchhiker: { hp: 4, spd: 1.0, r: 12, dmg: 11, reach: 18, wind: 12, blood: 3, look: { skin: '#8aa060', shirt: '#3a5a8a', pants: '#2a3a5a', hair: '#5a3a1a', hairStyle: 'short', boots: '#5a3a1a' }, hunch: 0.3, coat: true },
  biker: { hp: 9, spd: 1.8, r: 13, dmg: 14, reach: 20, wind: 14, blood: 4, armor: 0.4, look: { skin: '#7d9a5c', shirt: '#141414', pants: '#1e1e24', hair: '#111', hairStyle: 'bald', boots: '#111' }, hunch: 0.25, helmet: true, coat: true },
  towhook: { hp: 16, spd: 0.85, r: 16, dmg: 16, reach: 22, wind: 22, blood: 6, s: 1.15, look: { skin: '#8a9a5a', shirt: '#e8c020', pants: '#3a3a40', hair: '#3a2a1a', hairStyle: 'short', boots: '#2a2018' }, fat: 1.35, heavy: true },
  frozen: { hp: 9, spd: 1.05, r: 13, dmg: 13, reach: 20, wind: 18, blood: 4, look: { skin: '#a8c0d0', shirt: '#4a6a8a', pants: '#2a3a4a', hair: '#d0e0f0', hairStyle: 'messy', boots: '#2a2a30' }, hunch: 0.3, fireWeak: true },
  skier: { hp: 4, spd: 3.3, r: 12, dmg: 12, reach: 16, wind: 8, blood: 3, look: { skin: '#9ab070', shirt: '#e03a8a', pants: '#2a2a8a', hair: '#e8d040', hairStyle: 'messy', boots: '#222' }, hunch: 0.5, runner: true },
  bouncer: { hp: 22, spd: 0.9, r: 20, dmg: 20, reach: 26, wind: 24, blood: 8, s: 1.3, look: { skin: '#9aa880', shirt: '#7a5a3a', pants: '#2a2a30', hair: '#b02030', hairStyle: 'bald', boots: '#222' }, fat: 1.5, heavy: true, ranged: true, coat: true },
  soldier: { hp: 8, spd: 1.15, r: 13, dmg: 13, reach: 22, wind: 18, blood: 4, armor: 0.3, look: { skin: '#7d9a5c', shirt: '#4a5a30', pants: '#4a5a30', hair: '#222', hairStyle: 'bald', boots: '#1a1a14' }, hunch: 0.1, helmet: true },
  gasmask: { hp: 5, spd: 1.0, r: 13, dmg: 12, reach: 20, wind: 18, blood: 4, look: { skin: '#6a7a5a', shirt: '#5a6a4a', pants: '#3a4030', hair: '#222', hairStyle: 'bald', boots: '#222' }, hunch: 0.25, coat: true },
  paratrooper: { hp: 5, spd: 1.4, r: 12, dmg: 13, reach: 20, wind: 14, blood: 4, look: { skin: '#7d9a5c', shirt: '#5a6a3a', pants: '#4a5030', hair: '#222', hairStyle: 'short', boots: '#1a1a14' }, hunch: 0.2, helmet: true },
  hazmat: { hp: 8, spd: 0.95, r: 15, dmg: 13, reach: 20, wind: 20, blood: 4, look: { skin: '#7c9a52', shirt: '#e8c818', pants: '#e8c818', hair: '#e8c818', hairStyle: 'bald', boots: '#2a2a2a' }, fat: 1.3, coat: true },
  scientist: { hp: 4, spd: 2.1, r: 12, dmg: 0, reach: 0, wind: 999, blood: 3, look: { skin: '#b8c0a0', shirt: '#f0f0ea', pants: '#3a3a48', hair: '#8a8a8a', hairStyle: 'messy', boots: '#222' }, coat: true, flee: true },
  testsubject: { hp: 16, spd: 1.3, r: 16, dmg: 17, reach: 24, wind: 18, blood: 6, s: 1.15, look: { skin: '#c8d0c0', shirt: '#a8c8d8', pants: '#a8c8d8', hair: '#c8d0c0', hairStyle: 'bald', boots: '#c8d0c0' }, hunch: 0.45, heavy: true }
});
for (const k of ['hitchhiker', 'biker', 'towhook', 'frozen', 'skier', 'bouncer', 'soldier', 'gasmask', 'paratrooper', 'hazmat', 'scientist', 'testsubject']) if (typeof ZINFO === 'object' && !ZINFO[k]) ZINFO[k] = ZINFO.shambler;

const _s2zs = zombieSpecial;
zombieSpecial = function (z, t, d, ux, uy) {
  const p = player;
  if (z.type === 'hitchhiker' && !z.go) { if (d < 260 || z.flash > 0) { z.go = true; z.spd = (z.spd || z.d.spd) * 3.1; addText('!', z.x, z.y - 50, '#ffcc33', 18, 30); } else { z.vx *= 0.7; z.vy *= 0.7; z.face = p.x < z.x ? -1 : 1; return true; } }
  if (z.type === 'frozen') { if (z.ice === undefined) z.ice = true; if (z.ice) { if (d < 110 || z.flash > 0 || z.burn > 0) { z.ice = false; SFX.zap && SFX.zap(); for (let k = 0; k < 10; k++) part({ x: z.x + rand(-14, 14), y: z.y, z: rand(5, 40), vx: rand(-2, 2), vy: rand(-1, 1), vz: rand(1, 3), life: 30, size: rand(2, 4), color: '#cfefff', kind: 'spark' }); } else { z.vx = 0; z.vy = 0; return true; } } }
  if (z.type === 'skier') { if (!z.sk || z.sk.t-- <= 0) z.sk = { ax: ux, ay: uy, t: 110 }; z.vx = z.sk.ax * z.spd; z.vy = z.sk.ay * z.spd; z.face = z.vx < 0 ? -1 : 1; if (G.time % 4 === 0) part({ x: z.x, y: z.y, z: 1, vx: 0, vy: 0, vz: 0.3, g: 0, life: 24, size: 3, color: 'rgba(230,240,255,0.7)', kind: 'smoke' }); return true; }
  if (z.type === 'towhook') { z.hookCd = (z.hookCd || 150) - 1; if (z.hookT > 0) { z.hookT--; z.vx *= 0.6; z.vy *= 0.6; if (!G.god && p && !p.rolling) { p.x += (z.x - p.x) * 0.035; p.y += (z.y - p.y) * 0.035; } return true; } if (z.hookCd <= 0 && d < 320 && d > 70) { z.hookCd = 240; z.hookT = 34; addText('HOOKED!', p.x, p.y - 70, '#ffaa33', 14, 40); } }
  if (z.type === 'paratrooper') { if (z.drop === undefined) z.drop = 55; if (z.drop > 0) { z.drop--; z.vx = 0; z.vy = 0; if (z.drop === 0) { dust && dust(z.x, z.y, 6); } return true; } }
  return _s2zs(z, t, d, ux, uy);
};
const _s2kill = killEnemy;
killEnemy = function (z) {
  const was = z.dead; _s2kill(z); if (was || !z.dead) return;
  if (z.type === 'gasmask') acids.push({ x: z.x, y: z.y, r: 46, life: 260 });
  if (z.type === 'hazmat') { acids.push({ x: z.x, y: z.y, r: 58, life: 360 }); ringFx(z.x, z.y, '#aaff33', 80); }
  if (z.type === 'scientist' && Math.random() < 0.35) pickups.push({ type: 'blood', x: z.x, y: z.y, z: 20, vz: 4, vx: 0, vy: 0, val: 12, t: 0 });
};
const _s2drawE = drawEnemy;
drawEnemy = function (z) {
  if (z.type === 'paratrooper' && z.drop > 0 && !zSprOK(z)) { const h = z.drop * 5; ctx.save(); ctx.translate(0, -h); _s2drawE(z); ctx.restore(); ctx.fillStyle = 'rgba(200,210,190,0.9)'; ctx.beginPath(); ctx.ellipse(z.x, z.y - h - 70, 30, 14, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = 'rgba(60,60,60,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(z.x - 28, z.y - h - 70); ctx.lineTo(z.x - 4, z.y - h - 34); ctx.moveTo(z.x + 28, z.y - h - 70); ctx.lineTo(z.x + 4, z.y - h - 34); ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(z.x, z.y + 2, 14 + (55 - z.drop) * 0.2, 5, 0, 0, 7); ctx.fill(); return; }
  _s2drawE(z);
  if (z.type === 'frozen' && z.ice && !z.dead && !zSprOK(z)) { ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#bfe6ff'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(z.x - 17, z.y - 62, 34, 64, 4); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.moveTo(z.x - 10, z.y - 55); ctx.lineTo(z.x - 4, z.y - 40); ctx.moveTo(z.x + 8, z.y - 50); ctx.lineTo(z.x + 3, z.y - 30); ctx.stroke(); ctx.restore(); }
  if (z.type === 'towhook' && z.hookT > 0 && player) { ctx.strokeStyle = '#8a8a90'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 3]); ctx.beginPath(); ctx.moveTo(z.x, z.y - 36); ctx.lineTo(player.x, player.y - 30); ctx.stroke(); ctx.setLineDash([]); }
  if (z.type === 'gasmask' && !z.dead && G.time % 10 === 0) part({ x: z.x + 6 * (z.face || 1), y: z.y, z: 42, vx: rand(-0.3, 0.3), vy: 0, vz: 0.4, g: -0.01, life: 40, size: rand(3, 5), color: 'rgba(150,220,90,0.45)', kind: 'smoke' });
};

/* ---------- Season 2 bosses (genBoss behaviour; code-drawn body until the sheets arrive) ---------- */
function s2BossDraw(look, sc, extra) { return (b, C) => { const mv = clamp(Math.hypot(b.vx || 0, b.vy || 0) / 1.5, 0, 1); b.walkPh = (b.walkPh || 0) + mv * 0.18; drawHuman({ x: b.x, y: b.y, s: sc, facing: (player && player.x < b.x) ? -1 : 1, walk: b.walkPh, moving: mv, look, flash: b.flash > 0, fat: look.fat || 1.4, hunch: 0.2, coat: true, head: extra ? (C2, hx, hy, hr) => extra(b, C2, hx, hy, hr) : null }); }; }
Object.assign(BOSSES, {
  trucker: genBoss({ name: 'THE TRUCKER', title: 'Eighteen Wheels of Hate', hp: 360, r: 32, skin: '#8a9a5a', spd: 1.05, keep: 170, cd: 76, dmg: 17, aura: 'rgba(255,150,40,0.5)', hint: 'Tip: when he lowers his head he charges in a straight line: ROLL sideways · shoot the fuel tank on his back when he turns',
    moves: ['charge', 'rocks', 'charge', 'summon', 'ring'], minions: ['biker', 'hitchhiker', 'shambler'],
    act: { charge: ['charge', ['BREAKER BREAKER!', 'OUTTA MY LANE!', 'HONK HONK!']], rocks: ['rocks', ['TYRE SALE!', 'CATCH!']], summon: ['summon', ['CONVOY!']], ring: ['ring', ['TEN-FOUR!']] } }),
  avalanche: genBoss({ name: 'THE AVALANCHE', title: 'It Came Down the Mountain', hp: 390, r: 36, skin: '#c8dce8', spd: 0.9, keep: 150, cd: 82, dmg: 18, aura: 'rgba(200,230,255,0.6)', hint: 'Tip: fire hurts it most · the ground slam sends a ring of ice, ROLL through it · stay out of its rolling path',
    moves: ['charge', 'ring', 'rocks', 'summon', 'charge'], minions: ['frozen', 'skier', 'shambler'],
    act: { charge: ['charge', ['ROLLING DOWN!', 'SNOWBALL!']], ring: ['ring', ['FREEZE!', 'COLD SNAP!']], rocks: ['rocks', ['ICE FROM ABOVE!']], summon: ['summon', ['MORE SNOW... MORE BODIES...']] } }),
  general: genBoss({ name: 'GENERAL ROT', title: 'Retired. Not Dead Enough.', hp: 420, r: 30, skin: '#7d9a5c', spd: 1.0, keep: 200, cd: 70, dmg: 18, aura: 'rgba(255,90,40,0.45)', hint: 'Tip: shells land where the red marks appear: keep moving · he calls paratroopers, clear them before they land',
    moves: ['rocks', 'charge', 'summon', 'rocks', 'ring'], minions: ['soldier', 'paratrooper', 'gasmask'],
    act: { rocks: ['rocks', ['ARTILLERY!', 'INCOMING!']], charge: ['charge', ['CHAAARGE!', 'FORWARD MARCH!']], summon: ['summon', ['REINFORCEMENTS!', 'DROP ZONE!']], ring: ['ring', ['ATTENTION!']] } }),
  founder: genBoss({ name: 'THE FOUNDER', title: 'Patient Zero’s Father', hp: 480, r: 34, skin: '#b8c0a8', spd: 1.1, keep: 180, cd: 66, dmg: 19, aura: 'rgba(170,255,80,0.5)', hint: 'Tip: he summons failed experiments, keep them away from him · his roots come out of the floor where it glows: step off',
    moves: ['summon', 'ring', 'charge', 'rocks', 'summon', 'ring'], minions: ['testsubject', 'hazmat', 'scientist', 'splitter'],
    act: { summon: ['summon', ['MY CHILDREN!', 'SUBJECTS, WAKE UP!']], ring: ['ring', ['EVOLVE!', 'THIS IS PROGRESS!']], charge: ['charge', ['I MADE THIS WORLD!']], rocks: ['rocks', ['THE LAB IS FALLING!']] } })
});
BOSSES.trucker.draw = s2BossDraw({ skin: '#8a9a5a', shirt: '#a0302a', shirt2: '#3a1a14', pants: '#2a3a5a', hair: '#3a2a1a', hairStyle: 'short', boots: '#2a2018', fat: 1.9 }, 2.3, (b, C, hx, hy, hr) => { ctx.fillStyle = C('#e8e8e8'); ctx.fillRect(hx - 10, hy - 12, 20, 6); ctx.fillStyle = C('#a0302a'); ctx.fillRect(hx - 4, hy - 13, 18, 4); });
BOSSES.avalanche.draw = (b, C) => { const r = 58, x = b.x, y = b.y - r; ctx.fillStyle = b.flash > 0 ? '#fff' : '#dbe8f2'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(120,150,180,0.35)'; ctx.beginPath(); ctx.arc(x + 12, y + 14, r * 0.8, 0, 7); ctx.fill(); for (let k = 0; k < 7; k++) { const a = k * 0.9 + (b.walkPh || 0) * 0.05, rx = x + Math.cos(a) * r * 0.75, ry = y + Math.sin(a) * r * 0.75; ctx.fillStyle = '#8aa060'; ctx.beginPath(); ctx.arc(rx, ry, 7, 0, 7); ctx.fill(); } ctx.fillStyle = '#55ccff'; ctx.fillRect(x - 20, y - 14, 10, 5); ctx.fillRect(x + 10, y - 14, 10, 5); b.walkPh = (b.walkPh || 0) + 1; };
BOSSES.general.draw = s2BossDraw({ skin: '#7d9a5c', shirt: '#3a4a2a', shirt2: '#d8b020', pants: '#3a4a2a', hair: '#ddd', hairStyle: 'short', boots: '#111', fat: 1.3 }, 2.15, (b, C, hx, hy, hr) => { ctx.fillStyle = C('#2a3a1a'); ctx.fillRect(hx - 11, hy - 12, 22, 6); ctx.fillStyle = C('#111'); ctx.fillRect(hx - 2, hy - 8, 16, 3); });
BOSSES.founder.draw = s2BossDraw({ skin: '#b8c0a8', shirt: '#f0f0ea', shirt2: '#202028', pants: '#202028', hair: '#ccc', hairStyle: 'short', boots: '#111', fat: 1.2 }, 2.25, (b, C, hx, hy, hr) => { ctx.strokeStyle = C('#202020'); ctx.lineWidth = 1.4; ctx.strokeRect(hx + 1, hy - 4, 6, 4); if (b.phase2) { ctx.fillStyle = 'rgba(170,255,80,0.5)'; ctx.beginPath(); ctx.arc(hx, hy, hr + 6, 0, 7); ctx.fill(); } });
Object.assign(BOSS_ICON, { trucker: '🚚', avalanche: '🏔️', general: '🎖️', founder: '🧬' });

/* ---------- story comics ---------- */
const s2Car = (c, x, y, s, col, lights) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#111'; c.beginPath(); c.arc(-28, 0, 9, 0, 7); c.arc(28, 0, 9, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(-46, -22, 92, 20, 6); c.fill(); c.beginPath(); c.roundRect(-26, -36, 46, 18, 7); c.fill(); c.fillStyle = '#9ad0e8'; c.fillRect(-21, -32, 17, 11); c.fillRect(-1, -32, 16, 11); c.fillStyle = '#ffe08a'; c.fillRect(40, -18, 6, 5); if (lights) { c.fillStyle = 'rgba(255,230,140,0.35)'; c.beginPath(); c.moveTo(46, -16); c.lineTo(140, -40); c.lineTo(140, 10); c.fill(); } c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-40, -20, 70, 3); c.restore(); };
const GEARS_LOOK = { skin: '#d8a880', shirt: '#1a1a1e', sleeve: '#1a1a1e', pants: '#24407a', hair: '#3a2614', hairStyle: 'short', boots: '#2a2018', shirt2: '#24407a' };
const s2Bandana = (C, hx, hy, hr) => { ctx.fillStyle = C('#c0202a'); ctx.beginPath(); ctx.arc(hx, hy - 2, hr + 0.6, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); ctx.fillRect(hx - hr - 4, hy - 4, 5, 3); };
function cGears(c, x, y, s, face) { if (SPR.gears && SPR.gears.img) { cSpr(c, 'gears', SPR.gears.s.idle[0], x, y, s * 0.33, -(face || 1)); return; } withCtx(c, () => drawHuman({ x, y, s, facing: face || 1, walk: 0, moving: 0, look: GEARS_LOOK, pose: 'idle', head: s2Bandana })); }
Object.assign(COMICS, {
  8: [['Chapter 9. A few weeks later.', null, c => { cSky(c, '#ff8a4a', '#5a1a4a'); c.fillStyle = '#ffd08a'; c.beginPath(); c.arc(200, 190, 40, 0, 7); c.fill(); c.fillStyle = '#2a1424'; c.fillRect(0, 200, 400, 60); for (let i = 0; i < 6; i++) s2Car(c, 40 + i * 66, 232 - (i % 2) * 8, 0.55, ['#4a3a3a', '#3a3a4a', '#4a4a3a'][i % 3]); }],
      ['', ['They are not coming from the city any more. They are coming FROM OUTSIDE.', 0.5], c => { cSky(c, '#5a1a2a', '#2a0a14'); c.fillStyle = '#1a0a10'; c.fillRect(0, 220, 400, 40); HERO_ORDER.slice(0, 3).forEach((h, i) => cHuman(c, h, 70 + i * 60, 236, 1.5, 1)); cEyes(c, 12, 77, 190); }],
      ['', ['Every car in this town is dead. We need wheels.', 0.5], c => { cSky(c, '#3a1a2a', '#1a0a14'); c.fillStyle = '#2a1a20'; c.fillRect(0, 222, 400, 40); cHuman(c, 'ben', 120, 236, 1.7, 1); s2Car(c, 280, 236, 0.9, '#3a3a3a'); c.fillStyle = '#ffcc33'; c.font = 'bold 20px Bebas Neue, Impact, sans-serif'; c.fillText('♪ ♫', 330, 120); }]],
  gears1: [['A gas station. Music. A horn playing a tune.', null, c => { cSky(c, '#2a1030', '#ff7a3a'); c.fillStyle = '#3a2a2a'; c.fillRect(40, 120, 320, 100); c.fillStyle = '#ffd040'; c.fillRect(150, 150, 100, 70); c.fillStyle = '#1a1010'; c.fillRect(0, 220, 400, 40); s2Car(c, 200, 220, 1.0, '#' + 'b8202a', true); c.fillStyle = '#ffcc33'; c.font = 'bold 22px Bebas Neue, Impact, sans-serif'; c.fillText('♪ ♫ ♪', 250, 110); }],
           ['', ['Back off! Nobody touches the car!', 0.45], c => { cSky(c, '#2a1030', '#7a3a3a'); c.fillStyle = '#1a1010'; c.fillRect(0, 222, 400, 40); s2Car(c, 200, 236, 1.1, '#b8202a'); cGears(c, 200, 196, 1.7, -1); cEyes(c, 10, 31, 200); }]],
  gears2: [['', ['You guys need a ride? Don’t touch the paint.', 0.5], c => { cSky(c, '#ffb070', '#ffdcaa'); c.fillStyle = '#3a2028'; c.fillRect(0, 220, 400, 40); s2Car(c, 230, 236, 1.2, '#b8202a', true); cGears(c, 120, 236, 1.6, 1); }],
           ['GEARS JOINS THE HIDEOUT. The Garage is open.', null, c => { cSky(c, '#1a1210', '#3a2a20'); c.fillStyle = '#2a2018'; c.fillRect(0, 210, 400, 50); c.fillStyle = '#3a3a40'; c.fillRect(110, 200, 180, 8); s2Car(c, 200, 198, 1.0, '#b8202a'); c.fillStyle = '#e8902a'; c.beginPath(); c.ellipse(205, 160, 16, 8, 0, 0, 7); c.fill(); }]],
  9: [['Chapter 10. Whiteout Peak.', null, c => { cSky(c, '#0a1428', '#3a5a8a'); c.fillStyle = '#e8f0f8'; c.beginPath(); c.moveTo(0, 220); c.lineTo(120, 90); c.lineTo(220, 200); c.lineTo(300, 120); c.lineTo(400, 220); c.lineTo(400, 260); c.lineTo(0, 260); c.fill(); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(hash(i) * 400, hash(i * 3) * 260, 2, 2); } }],
      ['', ['The radio signal comes from up there. A ski resort.', 0.5], c => { cSky(c, '#0a1428', '#2a4a6a'); c.fillStyle = '#dde8f2'; c.fillRect(0, 222, 400, 40); s2Car(c, 120, 236, 0.9, '#b8202a', true); cGears(c, 250, 236, 1.6, -1); }],
      ['', ['Why is that snowman... breathing?', 0.5], c => { cSky(c, '#0a1428', '#1a2a3a'); c.fillStyle = '#dde8f2'; c.fillRect(0, 222, 400, 40); c.fillStyle = '#f0f6fa'; c.beginPath(); c.arc(260, 210, 26, 0, 7); c.arc(260, 170, 18, 0, 7); c.fill(); cEyes(c, 1, 4, 166, '#55ccff'); cHuman(c, 'chloe', 120, 236, 1.6, 1); }]],
  10: [['Chapter 11. Fort Last Hope.', null, c => { cSky(c, '#0a0c08', '#2a3220'); c.fillStyle = '#1a1e14'; c.fillRect(0, 200, 400, 60); c.fillStyle = 'rgba(255,255,200,0.15)'; c.beginPath(); c.moveTo(80, 200); c.lineTo(200, 0); c.lineTo(260, 0); c.fill(); c.fillStyle = '#2a2e20'; c.fillRect(300, 110, 20, 90); c.fillRect(285, 100, 50, 14); }],
       ['', ['The army knew. They knew from the start.', 0.5], c => { cSky(c, '#0a0c08', '#1a2014'); c.fillStyle = '#2a2a20'; c.fillRect(0, 222, 400, 40); cHuman(c, 'aris', 140, 236, 1.6, 1); c.fillStyle = '#d8d0b0'; c.fillRect(220, 170, 60, 44); c.fillStyle = '#b02020'; c.fillRect(226, 176, 48, 8); }],
       ['', ['ATTENTION! Fresh recruits!', 0.55], c => { cSky(c, '#100a08', '#3a1a10'); c.fillStyle = '#2a2a20'; c.fillRect(0, 222, 400, 40); for (let i = 0; i < 5; i++) cHuman(c, null, 90 + i * 55, 236, 1.5, -1, 'zombie'); }]],
  11: [['Chapter 12. Ground Zero.', null, c => { cSky(c, '#100404', '#3a0a0a'); c.fillStyle = '#e8e8e8'; c.fillRect(60, 80, 280, 140); c.fillStyle = '#b01818'; for (let i = 0; i < 5; i++) c.fillRect(70 + i * 56, 90, 30, 8); c.strokeStyle = '#6a1010'; c.lineWidth = 6; c.beginPath(); c.moveTo(60, 220); c.quadraticCurveTo(160, 150, 220, 220); c.stroke(); }],
       ['', ['I worked here once. Before. I am so sorry.', 0.5], c => { cSky(c, '#100404', '#2a0a0a'); c.fillStyle = '#c8c8c8'; c.fillRect(0, 222, 400, 40); cHuman(c, 'aris', 200, 236, 1.8, 1); }],
       ['', ['Welcome home, Doctor.', 0.6], c => { cSky(c, '#0a1004', '#1a3a0a'); c.fillStyle = 'rgba(170,255,80,0.3)'; c.beginPath(); c.arc(200, 140, 70, 0, 7); c.fill(); c.fillStyle = '#c8c8c8'; c.fillRect(0, 222, 400, 40); }]],
  end12: [['The mountain falls. Ground Zero is gone.', null, c => { cSky(c, '#ff8a4a', '#ffd0a0'); c.fillStyle = '#5a3a3a'; c.beginPath(); c.moveTo(0, 220); c.lineTo(160, 80); c.lineTo(260, 200); c.lineTo(400, 120); c.lineTo(400, 260); c.lineTo(0, 260); c.fill(); for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(60,40,40,${0.5 - i * 0.05})`; c.beginPath(); c.arc(170 + i * 10, 90 - i * 10, 14 + i * 5, 0, 7); c.fill(); } }],
          ['', ['Everybody in. Nobody touches the radio.', 0.5], c => { cSky(c, '#ffb070', '#ffe0b0'); c.fillStyle = '#3a2028'; c.fillRect(0, 222, 400, 40); s2Car(c, 200, 236, 1.4, '#b8202a', true); }],
          ['Meanwhile, in the boot of the car:', null, c => { cSky(c, '#1a1210', '#2a1a14'); c.fillStyle = '#3a2a20'; c.fillRect(60, 120, 280, 110); c.strokeStyle = '#9a9aa8'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(130, 190); c.lineTo(200, 170); c.lineTo(250, 150); c.stroke(); c.fillStyle = '#9a9aa8'; c.beginPath(); c.arc(260, 146, 10, 0, 7); c.fill(); }],
          ['', ['MY ARM!!!', 0.6], c => { cSky(c, '#ffb070', '#ffdcaa'); c.fillStyle = '#3a2028'; c.fillRect(0, 220, 400, 40); cSpr(c, 'rocco', SPR.rocco && SPR.rocco.s.shout ? SPR.rocco.s.shout[0] : 0, 200, 236, 0.6, 1); }],
          ['SEASON 3?', null, c => { cSky(c, '#100408', '#2a0a12'); c.fillStyle = '#ff2244'; c.font = 'bold 40px Creepster, Impact, sans-serif'; c.textAlign = 'center'; c.fillText('SEASON 3?', 200, 150); c.textAlign = 'left'; cEyes(c, 6, 45, 200); }]]
});
TALK_FACE.gears = '🔧';

/* ---------- chapter 9 rescue: Gears and his car (stage 9-5) ---------- */
function gearsScript() {
  const P = () => player, say = (w, t) => ['say', w, t];
  return [
    ['wait', 50], ['do', () => { const g0 = G.gates && G.gates.length ? G.gates[0] - 170 : 1e9; G.gearsA = { x: Math.max(P().x + 260, Math.min(P().x + 460, g0)), y: clamp(P().y, G.L.TOP + 120, G.L.BOT - 120), hp: 1, t: 0 }; }],
    say('n', '(Synthwave music. A car horn playing a tune. Somewhere close.)'),
    say('ben', 'Somebody is having a party.'), say('chloe', 'In the apocalypse?'), say('leo', 'Respect.'),
    ['until', () => P().x > G.gearsA.x - 300],
    ['do', () => roccoComic('gears1')], ['until', () => G.state === 'play' && !Comic],
    say('gears', 'You! With the weapons! Keep them off the car for one minute, I almost have her running!'),
    say('maya', 'Her?'), say('gears', '`' + CAR_NAME + '`. Show some respect.'),
    ['do', () => { G.gearsHold = 60 * 60; banner('PROTECT THE CAR', 'Hold them back for 60 seconds'); SFX.roar(); }],
    ['until', () => { if (G.gearsHold > 0) { G.gearsHold--; if (G.gearsHold % 70 === 0) { const a = G.gearsA; for (let k = 0; k < 3; k++) spawnEnemy(pick(['shambler', 'sprinter', 'hitchhiker', 'biker']), a.x + rand(-380, 380), clamp(a.y + rand(-200, 200), G.L.TOP + 40, G.L.BOT - 40), { emerge: 20 }); } } return G.gearsHold <= 0; }],
    ['do', () => { SFX.heal(); s2Horn(); addShake(4); }],
    say('gears', 'SHE’S ALIVE!'), say('aris', 'Wonderful. Can she drive us out of here?'),
    ['do', () => roccoComic('gears2')], ['until', () => G.state === 'play' && !Comic],
    ['do', () => { const fresh = !Save.gears; Save.gears = true; if (fresh) Save.fuel = S2.fuelMax; saveGame(); G.gearsNew = fresh; banner(fresh ? 'THE GARAGE IS OPEN' : GEARS_NAME.toUpperCase() + ' JOINS', 'Fuel tank full: try the ROADKILL RUN 🚗'); }]
  ];
}
const _s2story = storyStart;
storyStart = function (mode, heroId) {
  _s2story(mode, heroId); G.gearsA = null; G.gearsHold = 0; G.gearsNew = false;
  if (mode === 'campaign' && G.levelIdx === 8 && subOf() === 4 && !Save.gears && !G.story) G.story = { i: 0, wait: 0, hint: null, list: gearsScript(), end: null };
};

/* ---------- MEGA ULTIMATE: ROADKILL RUN ---------- */
function s2Horn() { const H = S2.horns[Save.car.horn] || S2.horns[0]; H[1].forEach((f, i) => A.tone(f, 'square', 0.16, 0.05, null, i * 0.17)); }
function s2CarReady() { return gearsHere() && Save.fuel >= S2.fuelMax && !G.carUsed && G.state === 'play' && player && !G.speedrun && !G.tutRun && G.mode !== 'training'; }
function roadkillRun() {
  if (!s2CarReady()) { if (G.state === 'play' && gearsHere() && !G.carUsed && Save.fuel < S2.fuelMax) { SFX.buzz(); banner('⛽ FUEL ' + Save.fuel + '/' + S2.fuelMax, 'Fill the tank in the Garage arcade or by beating bosses'); } return; }
  Save.fuel = 0; G.carUsed = true; saveGame(); s2Horn(); vibrate(60);
  const lap = Save.wb.lap > 0, w = 70 + Save.wb.wide * 22;
  G.carRun = { x: G.cam.x - 260, y: clamp(player.y, G.L.TOP + 40, G.L.BOT - 20), dir: 1, w, lap, t: 0, hit: new Set(), bossHit: false };
  banner('🚗 ROADKILL RUN', GEARS_NAME + ' is coming through!');
  for (let k = 0; k < 6; k++) A.noise(0.25, 0.08, 'lowpass', 220 + k * 40, k * 0.18);
}
function carTick() {
  const R = G.carRun; if (!R) return; R.t++;
  R.x += R.dir * 16;
  if (G.time % 2 === 0) part({ x: R.x - R.dir * 50, y: R.y, z: 8, vx: -R.dir * rand(1, 3), vy: rand(-0.5, 0.5), vz: rand(0.5, 1.5), g: 0, life: 26, size: rand(4, 7), color: 'rgba(60,55,55,0.55)', kind: 'smoke' });
  for (const z of enemies) { if (z.dead || R.hit.has(z)) continue; if (Math.abs(z.x - R.x) < 60 && Math.abs(z.y - R.y) < R.w) { R.hit.add(z); const big = z.elite || z.d.heavy || z.max > 30; if (big) damageEnemy(z, z.max * 0.55, 'car'); else killEnemy(z); bloodBurst(z.x, z.y, R.dir > 0 ? 0 : Math.PI, 10); addShake(3); } }
  const b = G.boss; if (b && !R.bossHit && Math.abs(b.x - R.x) < 80 && Math.abs(b.y - R.y) < R.w + 40) { R.bossHit = true; const pct = 0.15 + Save.wb.dmg * 0.025; damageBoss(b, b.max * pct, 'car'); b.stun = Math.max(b.stun || 0, 120); b.vx = R.dir * 6; addShake(10); SFX.explode(); }
  if ((R.dir > 0 && R.x > G.cam.x + VW + 300) || (R.dir < 0 && R.x < G.cam.x - 300)) { if (R.lap) { R.lap = false; R.dir = -R.dir; R.hit.clear(); R.bossHit = false; R.y = clamp(player ? player.y : R.y, G.L.TOP + 40, G.L.BOT - 20); s2Horn(); } else { if (player) addText(pick(['HONK IF YOU’RE UNDEAD!', 'NOBODY TOUCHES THE PAINT!', 'BEEP BEEP, BRAINS!', 'FULL SEND!']), player.x, player.y - 90, '#ffcc33', 15, 80); G.carRun = null; } }
}
function drawRoadCar(x, y, dir, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * 1.6, 1.6);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 4, 52, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-28, 0, 9, 0, 7); ctx.arc(30, 0, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#888'; ctx.beginPath(); ctx.arc(-28, 0, 4, 0, 7); ctx.arc(30, 0, 4, 0, 7); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-48, -24, 96, 20, 6); ctx.fill(); ctx.beginPath(); ctx.roundRect(-26, -40, 48, 19, 8); ctx.fill();
  ctx.fillStyle = shade(col, -35); ctx.fillRect(-48, -10, 96, 4);
  ctx.fillStyle = '#8ac8e0'; ctx.fillRect(-21, -36, 18, 12); ctx.fillRect(1, -36, 17, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-42, -22, 74, 3);
  ctx.fillStyle = '#ffe890'; ctx.fillRect(42, -20, 7, 6); ctx.fillStyle = '#ff3030'; ctx.fillRect(-49, -20, 4, 5);
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,230,150,0.22)'; ctx.beginPath(); ctx.moveTo(48, -18); ctx.lineTo(170, -46); ctx.lineTo(170, 14); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  ctx.restore();
}
function s2List(list) {
  const R = G.carRun; if (R) list.push({ k: R.y + 5, x: R.x, w: 320, h: 160, b: 40, f: () => drawRoadCar(R.x, R.y, R.dir, (S2.paints[Save.car.paint] || S2.paints[0])[0]) });
  const a = G.gearsA; if (a) list.push({ k: a.y + 6, x: a.x, w: 360, h: 160, b: 40, f: () => { drawRoadCar(a.x, a.y, -1, (S2.paints[Save.car.paint] || S2.paints[0])[0]); if (sprOK('gears')) { const q = SPR.gears.s[G.gearsHold > 0 ? 'work' : 'talk']; drawSpr('gears', a.x - 70, a.y - 2, 0.8, player && player.x < a.x ? -1 : 1, q[Math.floor(G.time / 12) % q.length], {}); } else drawHuman({ x: a.x - 70, y: a.y - 2, s: 1.0, facing: player && player.x < a.x ? -1 : 1, walk: G.time * 0.05, moving: G.gearsHold > 0 ? 0.3 : 0, look: GEARS_LOOK, head: s2Bandana }); if (G.gearsHold > 0) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(a.x - 40, a.y - 110, 80, 8); ctx.fillStyle = '#ffcc33'; ctx.fillRect(a.x - 40, a.y - 110, 80 * (1 - G.gearsHold / 3600), 8); } } });
}
const _s2tut = tutTick;
tutTick = function () { _s2tut(); try { carTick(); } catch (e) { G.carRun = null; console.error(e); } };
addEventListener('keydown', e => { if ((e.key === 'v' || e.key === 'V') && G.state === 'play') roadkillRun(); });
(() => { const b = document.createElement('div'); b.id = 'bCar'; b.innerHTML = '<div class="fill"></div>🚗<small id="bCarTxt"></small>'; document.body.appendChild(b);
  const st = document.createElement('style'); st.textContent = '#bCar{position:fixed;left:50%;bottom:max(74px,calc(env(safe-area-inset-bottom) + 64px));transform:translateX(-50%);width:54px;height:54px;border-radius:50%;background:rgba(20,14,10,.78);border:2px solid #6a5030;color:#fff;font-size:24px;display:none;align-items:center;justify-content:center;flex-direction:column;z-index:12;overflow:hidden;touch-action:none;user-select:none}#bCar .fill{position:absolute;left:0;right:0;bottom:0;background:rgba(255,180,40,.35);pointer-events:none}#bCar small{font:700 9px Barlow,sans-serif;position:relative;margin-top:-2px}#bCar.ready{border-color:#ffcc33;box-shadow:0 0 14px #ffaa22;animation:carPulse 1s infinite}@keyframes carPulse{50%{transform:translateX(-50%) scale(1.08)}}html.speedrun #bCar{display:none!important}';
  document.head.appendChild(st);
  const go = e => { e.preventDefault(); e.stopPropagation(); roadkillRun(); }; b.addEventListener('touchstart', go, { passive: false }); b.addEventListener('mousedown', go);
  setInterval(() => { const show = gearsHere() && G.state === 'play' && player && !G.speedrun && !G.tutRun && !G.carUsed && G.mode !== 'training'; b.style.display = show ? 'flex' : 'none'; if (!show) return; const r = Save.fuel / S2.fuelMax; b.querySelector('.fill').style.height = r * 100 + '%'; b.classList.toggle('ready', r >= 1); $('bCarTxt').textContent = r >= 1 ? 'GO!' : Save.fuel + '%'; }, 250); })();
const _s2start = startRun;
startRun = function (...a) { G.carRun = null; G.carUsed = false; return _s2start(...a); };
const _s2bossDie = bossDie;
bossDie = function (b) { const li = G.levelIdx; _s2bossDie(b); if (G.mode === 'campaign' && li >= 8 && gearsHere()) addFuel(25); };

/* ---------- chapter look: tints, signs, weather ---------- */
Object.assign(CH_TINT, { highway: ['#ff8a3a', 0.22], snow: ['#9ac8ff', 0.3], army: ['#8a9a5a', 0.28], zero: ['#ff3030', 0.18] });
CHUNK_ON.highway = CHUNK_ON.snow = CHUNK_ON.army = CHUNK_ON.zero = 1;
const _s2decor = chDecor;
chDecor = function () {
  _s2decor(); const ch = G.L && G.L.ch, c = G.cam; if (!ch) return;
  if (ch === 'snow') { ctx.fillStyle = 'rgba(240,248,255,0.85)'; const n = liteNow() ? 40 : 90; for (let i = 0; i < n; i++) { const x = c.x + ((hash(i) * 1400 + G.time * (0.6 + hash(i * 5))) % (VW + 100)) - 50, y = c.y + ((hash(i * 3) * 900 + G.time * (1.2 + hash(i * 7) * 1.4)) % (VIEW_H + 60)) - 30; ctx.fillRect(x, y, 2.2, 2.2); } }
  if (ch === 'army') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 2; k++) { const a = Math.sin(G.time * 0.01 + k * 2) * 0.6 - Math.PI / 2, x = c.x + VW * (0.25 + k * 0.5), y = G.L.TOP - 60; ctx.fillStyle = 'rgba(255,255,210,0.06)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - 0.12) * 900, y + Math.sin(a - 0.12) * 900 + 900); ctx.lineTo(x + Math.cos(a + 0.12) * 900, y + Math.sin(a + 0.12) * 900 + 900); ctx.fill(); } ctx.restore(); }
  if (ch === 'zero' && Math.floor(G.time / 40) % 2 === 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,0,0,0.07)'; ctx.fillRect(c.x - 50, c.y - 50, VW + 100, VIEW_H + 100); ctx.restore(); }
};

/* ---------- THE GARAGE (Hideout, ground floor) ---------- */
const GARAGE = { cab: [['drive', "NIGHT DRIVE '88", '#ff3a8a'], ['rev', 'REV LIMIT', '#33ff99'], ['tower', 'TOMBSTONE TOWER', '#55aaff']] };
function garageZones() { const F = FLOOR_Y; return { bench: [20, F - 110, 150, 130], car: [215, F - 95, 300, 110], cab0: [560, F - 140, 66, 150], cab1: [632, F - 140, 66, 150], cab2: [704, F - 140, 66, 150], turtle: [175, F - 30, 40, 30], gears: [440, F - 100, 60, 110] }; }
function renderGarage() {
  ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0); const F = FLOOR_Y, t = G.time; G.time++;
  // walls: bricks + roller door
  ctx.fillStyle = '#2a1e1a'; ctx.fillRect(0, 0, VW, VIEW_H); ctx.fillStyle = '#3a2a22'; for (let y = 20; y < F - 10; y += 16) for (let x = ((y / 16) % 2) * 18; x < VW; x += 36) ctx.fillRect(x, y, 34, 14);
  ctx.fillStyle = '#4a4a50'; ctx.fillRect(250, 40, 240, F - 150); ctx.fillStyle = '#3a3a40'; for (let y = 48; y < F - 110; y += 12) ctx.fillRect(254, y, 232, 6);
  ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 20px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(GEARS_NAME.toUpperCase() + (/S$/i.test(GEARS_NAME) ? "' GARAGE" : "'S GARAGE"), 370, 70);
  // floor
  ctx.fillStyle = '#3a3a3e'; ctx.fillRect(0, F, VW, VIEW_H - F); ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = 0; x < VW; x += 60) ctx.fillRect(x, F, 2, VIEW_H - F); ctx.fillStyle = 'rgba(20,20,20,0.5)'; ctx.beginPath(); ctx.ellipse(380, F + 30, 90, 10, 0, 0, 7); ctx.fill();
  // work light
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,230,160,0.10)'; ctx.beginPath(); ctx.moveTo(360, 60); ctx.lineTo(220, F + 20); ctx.lineTo(520, F + 20); ctx.fill(); ctx.restore(); ctx.fillStyle = '#222'; ctx.fillRect(350, 52, 20, 8);
  // lift + car
  ctx.fillStyle = '#c8a020'; ctx.fillRect(250, F - 4, 250, 8); ctx.fillRect(268, F - 30, 10, 30); ctx.fillRect(472, F - 30, 10, 30);
  drawRoadCar(375, F - 30, 1, (S2.paints[Save.car.paint] || S2.paints[0])[0]);
  ctx.fillStyle = '#e8e8e0'; ctx.fillRect(330, F - 18, 40, 9); ctx.fillStyle = '#111'; ctx.font = 'bold 7px Barlow, sans-serif'; ctx.fillText(Save.car.plate || CAR_NAME.toUpperCase(), 350, F - 11);
  if (Save.cats && t % 900 < 500) { ctx.fillStyle = '#e8902a'; ctx.beginPath(); ctx.ellipse(370, F - 92, 13, 6, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(383, F - 96, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = 'bold 9px Barlow'; ctx.fillText('z', 392, F - 106 - (t % 60) / 6); }
  // workbench
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(20, F - 50, 150, 12); ctx.fillRect(28, F - 38, 8, 38); ctx.fillRect(154, F - 38, 8, 38); ctx.fillStyle = '#3a3a40'; ctx.fillRect(20, F - 130, 150, 70); ctx.fillStyle = '#8a8a90'; for (let k = 0; k < 6; k++) { ctx.fillRect(30 + k * 22, F - 120, 4, 30); ctx.fillRect(26 + k * 22, F - 122, 12, 4); }
  ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 11px Bebas Neue, Impact, sans-serif'; ctx.fillText('WORKBENCH', 95, F - 136);
  // turtle tank
  ctx.fillStyle = 'rgba(140,200,220,0.35)'; ctx.fillRect(175, F - 32, 40, 30); ctx.strokeStyle = '#bde'; ctx.strokeRect(175, F - 32, 40, 30); const tx = 185 + Math.sin(t * 0.01) * 8; if (sprOK('turtle')) { const ph = Math.floor(t / 400) % 3, an = ph === 0 ? 'walk' : ph === 1 ? 'eat' : 'sleep', q = SPR.turtle.s[an]; drawSpr('turtle', tx + 8, F - 4, 0.42, Math.cos(t * 0.01) > 0 ? 1 : -1, q[Math.floor(t / 14) % q.length], { noShadow: true }); } else { ctx.fillStyle = '#4a7a2a'; ctx.beginPath(); ctx.ellipse(tx + 6, F - 8, 8, 5, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#7aa050'; ctx.beginPath(); ctx.arc(tx + 15, F - 9, 3, 0, 7); ctx.fill(); }
  // arcade cabinets
  GARAGE.cab.forEach(([id, name, col], i) => { const x = 560 + i * 72, y = F - 140; ctx.fillStyle = '#1a1420'; ctx.fillRect(x, y, 62, 150); ctx.fillStyle = col; ctx.fillRect(x, y, 62, 14); ctx.fillStyle = '#05050a'; ctx.fillRect(x + 6, y + 22, 50, 40); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 0.08 + i); ctx.fillRect(x + 8, y + 24, 46, 36); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#fff'; for (let k = 0; k < 6; k++) if ((t / 6 + k * 7 + i * 3) % 13 < 7) ctx.fillRect(x + 12 + (k * 9) % 40, y + 30 + (k * 11) % 26, 3, 3); ctx.fillStyle = '#2a2430'; ctx.fillRect(x + 4, y + 70, 54, 20); ctx.fillStyle = '#ff3333'; ctx.beginPath(); ctx.arc(x + 40, y + 80, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.fillRect(x + 16, y + 74, 3, 10); ctx.fillStyle = '#ffcc33'; ctx.font = 'bold 7.5px Barlow, sans-serif'; ctx.fillText(name, x + 31, y + 10); const hs = (Save.arc.hs || {})[id]; ctx.fillStyle = '#ccc'; ctx.font = '7px Barlow'; ctx.fillText(hs ? 'BEST ' + hs : 'PLAY', x + 31, y + 104); });
  // Gears
  const cyc0 = t % 720, bob = Math.sin(t * 0.05) * 0.5; if (sprOK('gears')) { const G2 = SPR.gears.s, ph = Math.floor(t / 240) % 4, an = cyc0 < 170 ? 'talk' : ph === 1 ? 'work' : ph === 3 ? 'pose' : 'idle', q = G2[an]; drawSpr('gears', 470, F + 2, 1.05, -1, q[Math.floor(t / 12) % q.length], {}); } else drawHuman({ x: 470, y: F + 2, s: 1.35, facing: -1, walk: t * 0.02, moving: bob > 0.45 ? 0.2 : 0, look: GEARS_LOOK, head: s2Bandana });
  const cyc = t % 720; if (cyc < 170) { const ln = S2.lines[Math.floor(t / 720) % S2.lines.length]; ctx.font = '9px Barlow, sans-serif'; const w = ctx.measureText(ln).width + 12; const bx = clamp(470 - w / 2, 8, VW - w - 8); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.roundRect(bx, F - 128, w, 16, 5); ctx.fill(); ctx.fillStyle = '#111'; ctx.textAlign = 'left'; ctx.fillText(ln, bx + 6, F - 117); }
  // fuel gauge
  ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(16, 52, 160, 22); ctx.fillStyle = '#ffaa22'; ctx.fillRect(20, 56, 152 * Save.fuel / S2.fuelMax, 14); ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Barlow, sans-serif'; ctx.fillText('⛽ FUEL ' + Save.fuel + ' / ' + S2.fuelMax, 26, 68);
  ctx.textAlign = 'left';
}
function garageTap(x, y) {
  const Z = garageZones(), inR = (r) => x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3];
  if (inR(Z.cab0)) return openArcade('drive'); if (inR(Z.cab1)) return openArcade('rev'); if (inR(Z.cab2)) return openArcade('tower');
  if (inR(Z.bench)) return openWorkbench(); if (inR(Z.car)) return openCarScreen();
  if (inR(Z.turtle)) { SFX.click(); banner('🐢 SIR SHELLINGTON', pick(['He is thinking about lettuce.', 'Top speed: one tile a minute.', 'He has never touched the car. Good turtle.'])); return; }
  if (inR(Z.gears)) { SFX.click(); banner('🔧 ' + GEARS_NAME.toUpperCase(), pick(S2.lines)); }
}
function s2Box(title, html, btns) { const b = $('foodBox'); b.innerHTML = `<div class="fbx"><h3>${title}</h3>${html}<div class="bb"></div></div>`; const bb = b.querySelector('.bb'); for (const x of btns) bb.appendChild(x); b.classList.remove('hidden'); return b; }
const s2Close = () => fBtn('✕ CLOSE', 'sec', () => { SFX.click(); $('foodBox').classList.add('hidden'); });
function openWorkbench() {
  SFX.click(); const rows = S2.wb.map(u => { const lv = Save.wb[u.id] || 0, mx = lv >= u.max; return `<p><b>${u.name}</b> · level ${lv}/${u.max}<br><small>${u.desc}</small><br>${mx ? '✅ MAX' : `<button class="btn gold s2wb" data-id="${u.id}" style="font-size:.75rem;padding:5px 10px">UPGRADE · ${u.cost(lv)} 🩸${u.dark ? ' + ' + u.dark + ' ☢️' : ''}</button>`}</p>`; }).join('');
  const b = s2Box('🔧 WORKBENCH · ROADKILL RUN', `<p style="opacity:.8">You have ${Save.blood} 🩸 · ${Save.dark || 0} ☢️</p>${rows}`, [s2Close()]);
  b.querySelectorAll('.s2wb').forEach(el => el.onclick = e => { e.stopPropagation(); const u = S2.wb.find(q => q.id === el.dataset.id), lv = Save.wb[u.id] || 0; if (lv >= u.max) return; const c = u.cost(lv), dk = u.dark || 0; if (Save.blood < c || (Save.dark || 0) < dk) { SFX.buzz(); banner('🩸 NOT ENOUGH', c + ' 🩸' + (dk ? ' + ' + dk + ' ☢️' : '')); return; } Save.blood -= c; Save.dark = (Save.dark || 0) - dk; Save.wb[u.id] = lv + 1; saveGame(); refreshBaseTop(); SFX.heal(); openWorkbench(); });
}
function openCarScreen() {
  SFX.click(); s2Save(); const C = Save.car;
  const paints = S2.paints.map((p, i) => `<button class="btn ${i === C.paint ? 'gold' : 'sec'} s2pt" data-i="${i}" style="font-size:.72rem;padding:5px 8px;margin:2px"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${p[0]};vertical-align:-2px"></span> ${p[1]}${C.owned.includes(i) ? '' : ' · ' + p[2] + ' 🩸'}</button>`).join('');
  const horns = S2.horns.map((h, i) => `<button class="btn ${i === C.horn ? 'gold' : 'sec'} s2hn" data-i="${i}" style="font-size:.72rem;padding:5px 8px;margin:2px">📯 ${h[0]}</button>`).join('');
  const b = s2Box('🚗 ' + CAR_NAME.toUpperCase(), `<p>Paint</p><div>${paints}</div><p>Horn</p><div>${horns}</div><p>Plate <input id="s2plate" maxlength="8" value="${(C.plate || '').replace(/[^A-Z0-9 ]/gi, '')}" style="width:110px;text-transform:uppercase;font:700 14px Barlow;padding:3px 6px"></p>`, [fBtn('✓ SAVE PLATE', 'gold', () => { C.plate = ($('s2plate').value || '').toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 8) || CAR_NAME.toUpperCase(); saveGame(); SFX.heal(); }), s2Close()]);
  b.querySelectorAll('.s2pt').forEach(el => el.onclick = e => { e.stopPropagation(); const i = +el.dataset.i, p = S2.paints[i]; if (!C.owned.includes(i)) { if (Save.blood < p[2]) { SFX.buzz(); banner('🩸 NOT ENOUGH BLOOD', p[2] + ' 🩸 for ' + p[1]); return; } Save.blood -= p[2]; C.owned.push(i); refreshBaseTop(); } C.paint = i; saveGame(); SFX.heal(); openCarScreen(); });
  b.querySelectorAll('.s2hn').forEach(el => el.onclick = e => { e.stopPropagation(); C.horn = +el.dataset.i; saveGame(); s2Horn(); openCarScreen(); });
}
// Garage button in the Hideout top bar
(() => { const d = $('downBtn'); if (!d) return; const g = document.createElement('button'); g.className = d.className; g.id = 'garageBtn'; g.textContent = '🚗 GARAGE'; d.after(g);
  g.onclick = () => { if (G.tourOn) return; SFX.click(); if (!gearsHere()) { banner('🔒 THE GARAGE', 'Find the mechanic in chapter 9'); return; } G.garage = !G.garage; if (G.garage) G.baseDown = false; closeRoom(); g.textContent = G.garage ? '🏠 HIDEOUT' : '🚗 GARAGE'; d.style.display = G.garage ? 'none' : ''; if (G.garage && !Save.garageIntro) { Save.garageIntro = 1; saveGame(); setTimeout(() => banner('🔧 ' + GEARS_NAME.toUpperCase() + "'S GARAGE", 'Arcade = fuel · Workbench = upgrades · Tap the car to paint it'), 400); } };
  setInterval(() => { g.style.opacity = gearsHere() ? 1 : 0.55; const h = $('baseHint'); if (h && (G.garage || G.outpost)) h.style.visibility = 'hidden'; else if (h) h.style.visibility = ''; }, 300); })();
const _s2openBase = openBase;
openBase = function () { G.garage = false; const g = $('garageBtn'); if (g) g.textContent = '🚗 GARAGE'; const d = $('downBtn'); if (d) d.style.display = ''; return _s2openBase(); };
