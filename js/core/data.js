'use strict';
/* ---------- 3. DATA ---------- */
const VIEW_H = 450, ULT_KILLS = 30;
/* =====================================================================
   TUNE · ALL BALANCING NUMBERS IN ONE PLACE (v30)
   The game runs at 60 frames per second. Change numbers here only.
   ===================================================================== */
const TUNE = {
  // EASY / MEDIUM / HARD. hp+dmg = zombie toughness/hits, blood = reward multiplier, spawn = spawn speed,
  // elite = elite chance multiplier, zspd = zombie speed, heal = medkit drop multiplier, dark = dark-blood chance per elite,
  // gate = kill-gate quota multiplier, ult = ultimate recharge (seconds), frost = free frost bombs per level
  diff: [
    { hp: 1,    dmg: 1,    blood: 1,   spawn: 0.85, elite: 0.6, zspd: 0.95, heal: 1.4, dark: 0.06, gate: 0.75, ult: 45, frost: 2 },
    { hp: 1.35, dmg: 1.25, blood: 1.5, spawn: 1.0,  elite: 1.0, zspd: 1.05, heal: 1.0, dark: 0.10, gate: 1.0,  ult: 60, frost: 1 },
    { hp: 1.8,  dmg: 1.55, blood: 2,   spawn: 1.2,  elite: 1.6, zspd: 1.12, heal: 0.6, dark: 0.14, gate: 1.3,  ult: 75, frost: 0 }
  ],
  // Heroes level up ONLY by playing. need(lv) = XP to go from lv to lv+1. per = bonus per level above 1.
  hero: { maxLv: 30, need: lv => 100 + 60 * lv, per: { hp: 0.025, dmg: 0.025, spd: 0.005, spc: 0.02 }, pt: { hp: 0.03, dmg: 0.03, spd: 0.01, spc: 0.03 }, /* pt = per boss point spent */
    xp: { kill: 1, elite: 5, boss: 60, stage: 40, chapter: 120, mission: 60, trainKill: 2, firstWin: 100 } },
  weapon: { maxLv: 50, need: lv => 120 + 40 * lv, per: 0.012 },   // v50 slower again (was 80 + 25 * lv); v40 slower: Lv 10 ~1,900 kills, Lv 50 ~34,600 kills. Every weapon, signature ones included. 1 XP per kill · +60% at Lv 50 (zombies: chapter 4 = x1.8 HP)
  special: { maxLv: 10, need: lv => 3 + 2 * lv, per: 0.06 },      // 1 XP per special used · +6% special power per level
  ult: { killSec: 0.35, start: 0.25, gearCut: 0.12, perkCut: 0.15 }, // kills shave seconds · start = charge at level start
  aris: { allyHeal: 0.35, radius: 260 },                          // Aris's medic flare also heals allies nearby
  gates: { at: [0.34, 0.68], kills: [14, 20], perChapter: 4, tutorial: 0.5 }, // kill-quota gates split a level in 3 parts
  walls: { base: 90, per: 0.15, max: 12, cost: 250, grow: 1.28 },  // Hideout + safe-house barricades
  turret: { max: 4, cost: 500, grow: 1.7 },
  med: { per: 0.004, max: 10, cost: 220, grow: 1.3 },
  lab: { unlockStage: 3, res: [ // id, icon, name, per-tier effect text, tiers, first cost, cost growth, effect per tier · all lines 20 tiers, small steps
    ['steel', '🧱', 'Steel Barricades', '+3% barricade health per tier', 20, 400, 1.18, 0.03],
    ['autorepair', '🔧', 'Nano-Repair', 'Barricades fix themselves · +4% repair speed per tier', 20, 500, 1.18, 0.04],
    ['electric', '⚡', 'Electric Fence', 'Barricades shock zombies · +5% shock damage per tier', 20, 600, 1.18, 0.05],
    ['mg', '🔫', 'Machine Gun Nest', 'Heavy gun in safe houses and the Hideout · +4% gun damage per extra tier', 20, 900, 1.18, 0.04],
    ['door', '🚪', 'Safe-House Door', 'The safe-house door opens sooner: 45 s down to 5 s at tier 20', 20, 450, 1.18, 0],
    ['cryo', '❄️', 'Cryo Lab', 'Frost bombs: +3% radius and +0.25 s slow per tier', 20, 450, 1.18, 0.03],
    ['serum', '💉', 'Field Serum', 'Medkits heal +2% more per tier', 20, 350, 1.18, 0.02],
    ['catlab', '🐈', 'Cat Training', 'Tier 1: a cat helper joins every level · +5% cat speed and reach per tier', 20, 500, 1.18, 0.05] ] },
  sandFind: 5,                                                        // v53: one sandwich to find every 5 stages (eat it in the kitchen: TUNE.sandwich.food)
  autoEnter: 5,                                                       // v52: seconds after the safe-house door opens before the hero walks in by themselves
  easyFloor: 0.2,                                                     // v45: stage 1-1 + Training, hero HP never drops below this share
  econ: { zBlood: 0.6, bonus: 0.7 },                                  // v50: less blood (zombie drops x0.6, stage/chapter bonus x0.7)
  sandwich: { perDay: 2, food: 2 },
  magnet: { chance: 0.6, frames: 420 },                               // v50: supply crates may hold a super magnet (pulls every drop on screen for 7 s)                                   // v50: free sandwiches before the kitchen is unlocked
  labCost: 600, basementCost: 300,                                    // v50: pay once to open the Lab and the basement
  followBlood: 300,
  crab: { every: 75, stun: 55, dmg: 2.5, range: 260 },                // v49: Pinchy in levels: frames between pinches, stun frames, damage, how far from the hero he goes
  mart: { chance: 0.33, at: 0.51, enterT: 30, push: 320 },            // v46: Gary's Mini-Mart chill room: chance per normal stage, position (share of the arena), frames to enter, push radius on exit
                                                    // v45: one-time reward per social network (Settings → Follow us)
  kitchen: { unlockStage: 10 },                                      // free: rescue Chef Rocco in stage 1-10 (chapter 1 boss stage)
  frost: { radius: 140, slowSec: 6, max: 9, pack: 3, packCost: 300, drop: 0.08, throwDist: 190 },
  dark: { boss: [3, 4, 6], robodog: 3 },                             // GREEN radioactive blood ☢️ (Save.dark): bosses + elites (rare zombies)
  def: { hold: 0.72, holdCap: 40, holdDouble: 0.65, raid: 0.62, raidCap: 46, raidWave: 1.55 }, // defences: spawn interval x, max zombies, double-spawn chance, raid wave size x
  door: { min: 5 },                                                   // safe-house wait at Lab 'door' tier 20 (seconds)
  cat: { perHour: 30, capHours: 8, max: 3, darkCost: [0, 15, 30], // v50: max 3 (was 4)
    iap: '€0.99', radius: 320, levelCost: 150, drop: 0.04 }, // levelCost = red blood for a cat in one level · drop = chance per elite
  daily: { firstWinBlood: 150, trainXpCap: 400 }                     // first win of the day · Training XP per day
};
const HEROES = {
  maya: { name: 'Maya', role: 'The Scavenger', hp: 100, speed: 3.4, armor: 0, atkCd: 17, color: '#e0a040',
    look: { skin: '#e8b48a', shirt: '#b98a36', shirt2: '#6e5a2a', pants: '#5b6b3a', hair: '#6b3a1e', hairStyle: 'bun', boots: '#4a3020' },
    stats: [3, 3, 3], atk: 'Crossbow · bolts pierce 2', spcName: 'BOLT VOLLEY', spc: 'fan of 9 bolts', ultName: 'RAIN OF BOLTS', ult: 'bolts fall on every zombie in sight' },
  ben: { name: 'Ben', role: 'The Heavy', hp: 170, speed: 2.9, armor: 0.2, atkCd: 24, color: '#d0b040',
    look: { skin: '#e0a080', shirt: '#a88228', shirt2: '#e6e640', pants: '#2e3a5a', hair: '#6a4020', hairStyle: 'short', boots: '#2a2a2a' },
    stats: [5, 1, 5], atk: 'Spiked bat · wide smash', spcName: 'SHIELD WALL', spc: '5s of 90% block', ultName: 'EARTHQUAKE', ult: 'stuns and smashes everything nearby' },
  aris: { name: 'Dr. Aris', role: 'The Medic', hp: 95, speed: 3.2, armor: 0, atkCd: 25, color: '#ff5533',
    look: { skin: '#f0c8a8', shirt: '#eeeeee', pants: '#4a4a3a', hair: '#dddddd', hairStyle: 'bald', boots: '#3a2a1a' },
    stats: [2, 2, 4], atk: 'Flare gun · burns, ignites oil', spcName: 'FIELD MEDKIT', spc: 'heal 45% + regen, also heals allies nearby', ultName: 'NAPALM', ult: 'sets the whole area on fire' },
  chloe: { name: 'Chloe', role: 'The Scout', hp: 85, speed: 3.9, armor: 0, atkCd: 8, color: '#a080ff',
    look: { skin: '#f2c49a', shirt: '#9aa0c8', pants: '#2a2a33', hair: '#a0602a', hairStyle: 'short', boots: '#c060a0' },
    stats: [1, 5, 2], atk: 'Throwing knives · very fast', spcName: 'KNIFE STORM', spc: 'knives fly out in every direction', ultName: 'DECOYS', ult: '3 clones distract & fight' },
  leo: { name: 'Leo', role: 'The Rocker', hp: 105, speed: 3.5, armor: 0.05, atkCd: 11, color: '#30d0c0',
    look: { skin: '#e8b48a', shirt: '#26262c', shirt2: '#3a3a44', pants: '#3a4a6a', hair: '#5a2e18', hairStyle: 'messy', boots: '#1a1a1a' },
    stats: [3, 4, 2], atk: 'Nail gun · rapid nails', spcName: 'POWER CHORD', spc: 'a sonic blast knocks back and stuns everything around you', ultName: 'ENCORE', ult: 'drops a giant speaker that pulls zombies in and blasts them' }
};
const HERO_ORDER = ['maya', 'ben', 'aris', 'chloe'];
const DIFFS = [
  Object.assign({ id: 'easy', name: 'EASY', col: '#33ff77', desc: 'Companion always with you · special charges up · ultimate every 45s · 2 free frost bombs' }, TUNE.diff[0]),
  Object.assign({ id: 'medium', name: 'MEDIUM', col: '#ffcc33', desc: 'Tougher, faster zombies · call your companion for 20s · special every 30s · ultimate every 60s · +50% 🩸' }, TUNE.diff[1]),
  Object.assign({ id: 'hard', name: 'HARD', col: '#ff3344', desc: 'Brutal zombies, more elites, fewer medkits · ONE companion call · ONE special · ultimate every 75s · double 🩸' }, TUNE.diff[2])
];
const SUBS = [
  { id: 'outbreak', icon: '🧟', name: 'Outbreak', desc: 'The streets are crawling. Push through.' },
  { id: 'blackout', icon: '🔦', name: 'Blackout', desc: 'Power is out. Only your flashlight.' },
  { id: 'elite', icon: '💀', name: 'Elite Night', desc: 'Mutated elite zombies everywhere.' },
  { id: 'supply', icon: '📦', name: 'Supply Run', desc: 'Grab 3 supply crates. Save the survivor.' },
  { id: 'boss', icon: '👑', name: 'Showdown', desc: 'The boss is waiting. Then the safe house.' }
];
const ELITES = { fast: ['⚡', '#ffee33', 'FAST'], explode: ['💥', '#ff6622', 'VOLATILE'], shield: ['🛡', '#66ccff', 'SHIELDED'], split: ['✂', '#bb77ff', 'SPLITTER'], regen: ['✚', '#55ff88', 'REGENERATING'], giant: ['▲', '#ff3344', 'GIANT'] };
/* v35: 10 stages per chapter. k = stage type (0 outbreak, 1 blackout, 2 elite, 3 supply, 4 boss); hp/sp = zombie HP and spawn-speed factor */
const STAGES = [
  { k: 0, icon: '🧟', name: 'Outbreak', desc: 'The streets are crawling. Push through.', hp: 1, sp: 1 },
  { k: 1, icon: '🔦', name: 'Blackout', desc: 'Power is out. Only your flashlight.', hp: 1.03, sp: 1 },
  { k: 2, icon: '💀', name: 'Elite Night', desc: 'Mutated elite zombies everywhere.', hp: 1.05, sp: 1 },
  { k: 3, icon: '📦', name: 'Supply Run', desc: 'Grab 3 supply crates. Save the survivor.', hp: 1.06, sp: 1.05 },
  { k: 0, icon: '🌊', name: 'Horde Night', desc: 'They come in waves. Keep moving.', hp: 1.08, sp: 1.2 },
  { k: 1, icon: '🕯️', name: 'Dead Silence', desc: 'Dark again. And they got hungrier.', hp: 1.1, sp: 1.1 },
  { k: 2, icon: '☣️', name: 'Mutation', desc: 'The elites are getting stronger.', hp: 1.12, sp: 1.1 },
  { k: 3, icon: '🎒', name: 'Last Supplies', desc: 'Find the crates before they do.', hp: 1.14, sp: 1.15 },
  { k: 0, icon: '🔥', name: 'The Gauntlet', desc: 'Everything at once. No breaks.', hp: 1.17, sp: 1.3 },
  { k: 4, icon: '👑', name: 'Showdown', desc: 'The boss is waiting. Then the safe house.', hp: 1.2, sp: 1 }
];
const LAST = STAGES.length - 1, NST = STAGES.length;
const subOf = () => G.mode === 'campaign' ? (G.sub === undefined ? LAST : G.sub) : -1;
const kindOf = () => { const s = subOf(); return s < 0 ? -1 : STAGES[s].k; };
const stg = () => G.mode === 'campaign' ? STAGES[subOf()] : null;
const diffOn = () => G.mode === 'campaign' || G.mode === 'bonus' || G.mode === 'raid'; // v41: raids have their own difficulty (Save.defDiff)
const DF = () => DIFFS[G.mode === 'raid' ? (Save.defDiff || 0) : diffOn() ? (Save.diff || 0) : 0];
const raidWaves = () => Math.min(6, 3 + Math.floor((Save.raids || 0) / 5)); // v41: more waves as raids go on (3 → 6)
/* v34: hero skins removed (Andrea may draw clothes later) */
delete Save.skins; delete Save.skin;
const GEAR = {
  maya: [['🔭', 'Hunter\'s Scope'], ['🦺', 'Leather Vest'], ['🏹', 'Quick Quiver'], ['🍀', 'Dad\'s Lucky Arrow']],
  ben: [['🩹', 'Taped Grip'], ['🧤', 'Catcher\'s Pads'], ['📣', 'Coach\'s Whistle'], ['📸', 'Team Photo']],
  aris: [['🔬', 'Steady Hands'], ['🥼', 'Kevlar Lab Coat'], ['💉', 'Adrenaline Shot'], ['📁', 'Subject Zero File']],
  chloe: [['🪨', 'Grandma\'s Whetstone'], ['🧥', 'Rooftop Hoodie'], ['🥤', 'Energy Drink'], ['🍕', 'Lucky Pizza Box']],
  leo: [['🎛️', 'Overdrive Pedal'], ['🧥', 'Studded Jacket'], ['🎸', 'Fresh Strings'], ['📝', 'Last Setlist']]
};
const GEAR_FX = ['+10% damage', '+10% max health', '+15% special charge', 'ultimate recharges 12% faster'];
function heroLook(id) { return HEROES[id].look; }
function syncLeo() { const want = Save.leo || (typeof Cfg !== 'undefined' && Cfg.test); if (want && !HERO_ORDER.includes('leo')) HERO_ORDER.push('leo'); else if (!want && HERO_ORDER.includes('leo')) { HERO_ORDER.splice(HERO_ORDER.indexOf('leo'), 1); if (G.hero === 'leo') G.hero = 'maya'; if (Save.companion === 'leo') Save.companion = null; } }
const ZT = {
  shambler: { hp: 4, spd: 1.15, r: 12, dmg: 12, reach: 20, wind: 18, blood: 2, look: { skin: '#7d9a5c', shirt: '#5a4632', pants: '#3a3a4a', hair: '#3a3020', hairStyle: 'messy', boots: '#2a2018' }, hunch: 0.35 },
  sprinter: { hp: 2.5, spd: 2.9, r: 11, dmg: 9, reach: 16, wind: 10, blood: 2, look: { skin: '#8aa060', shirt: '#a02a2a', pants: '#44444c', hair: '#2a2010', hairStyle: 'short', boots: '#c0c0c0' }, hunch: 0.55, runner: true },
  puker: { hp: 7, spd: 0.9, r: 16, dmg: 12, reach: 20, wind: 20, blood: 3, look: { skin: '#7c9a52', shirt: '#4e5a3a', pants: '#3a4432', hair: '#222', hairStyle: 'bald', boots: '#222' }, fat: 1.55, ranged: true },
  armored: { hp: 10, spd: 1.05, r: 13, dmg: 15, reach: 22, wind: 20, blood: 4, armor: 0.5, look: { skin: '#7d9a5c', shirt: '#1f2a3a', pants: '#22304a', hair: '#222', hairStyle: 'bald', boots: '#111' }, hunch: 0.15, helmet: true },
  dog: { hp: 4, spd: 3.5, r: 12, dmg: 9, reach: 16, wind: 8, blood: 3, robot: true },
  dummy: { hp: 3, spd: 0, r: 13, dmg: 0, reach: 0, wind: 999, blood: 0, look: { skin: '#b89a6a', shirt: '#a88a5a', pants: '#8a6a40', hair: '#000', hairStyle: 'bald', boots: '#5a4020' }, dummy: true }
};
const LEVELS = [
  { theme: 'streets', ch: 'streets', diff: 1, bossName: 'STOMPWELL', name: 'City Streets', sub: 'Chapter 1 · Downtown, after dark', W: 6800, TOP: 210, BOT: 890, ROAD: [330, 770], ARENA: 4300, ARENA_R: 5600,
    plan: { roadblock: 2300, lockKills: 25, boss: true, safe: { x0: 6150, fx: 6340, fx2: 6660, fy: 300, door: 6490, hold: 45 } }, dark: 0.6, rate: [78, 34], boss: 'ironhide',
    mix: { shambler: 6, sprinter: 3, puker: 2, armored: 1.5, hoarder: 0.35 }, grad: 'linear-gradient(160deg,#2a1030,#c0503a)', ready: true },
  { theme: 'metro', ch: 'metro', name: 'Abandoned Metro', sub: 'Chapter 2 · Line 4, after the last train', W: 6400, TOP: 230, BOT: 880, ROAD: [360, 760], ARENA: 4100, ARENA_R: 5400, diff: 1.25, boss: 'matriarch', bossName: 'THE MATRIARCH',
    plan: { roadblock: 2200, lockKills: 30, boss: true, safe: { x0: 5750, fx: 5900, fx2: 6220, fy: 300, door: 6060, hold: 50, label: 'SERVICE ROOM' } }, dark: 0.72, rate: [72, 34],
    mix: { shambler: 3, sprinter: 3, scrambler: 3, bloater: 2, screecher: 1.2, riot: 1.5, conductor: 0.9, hoarder: 0.2 }, grad: 'linear-gradient(160deg,#0d1416,#2f5a5e)', ready: true },
  { theme: 'lab', ch: 'lab', name: 'The Abandoned Lab', sub: 'Chapter 3 · Where it all began', W: 5800, TOP: 230, BOT: 880, ROAD: [360, 760], ARENA: 4300, ARENA_R: 5600, diff: 1.5, boss: 'subjectzero', bossName: 'SUBJECT ZERO',
    plan: { roadblock: 2100, lockKills: 32, boss: true }, dark: 0.68, rate: [68, 32],
    mix: { puker: 2, spiker: 3, armored: 2, bloater: 1.5, brute: 1, scrambler: 2, shambler: 2, splitter: 1.6, hoarder: 0.2 }, grad: 'linear-gradient(160deg,#0e1a14,#2e7a40)', ready: true },
  { theme: 'crypt', ch: 'crypt', name: "The Necromancer's Crypt", sub: 'Chapter 4 · Beneath the city', W: 5800, TOP: 230, BOT: 880, ROAD: [360, 760], ARENA: 4300, ARENA_R: 5600, diff: 1.8, boss: 'necromancer', bossName: 'THE NECROMANCER',
    plan: { roadblock: 2200, lockKills: 35, boss: true }, dark: 0.8, rate: [64, 30],
    mix: { ghoul: 3, shambler: 3, scrambler: 2, brute: 1.2, screecher: 1, spiker: 1.5, mourner: 1, hoarder: 0.2 }, grad: 'linear-gradient(160deg,#0a0612,#4a1f6a)', ready: true },
  // v48: chapters 5-8 reuse a base layout (theme) with their own look (ch: props, colours, signs)
  { theme: 'metro', ch: 'mall', lv: 'mall', name: 'Dead Mall', sub: 'Chapter 5 · Everything must go', W: 6400, TOP: 230, BOT: 880, ROAD: [360, 760], ARENA: 4100, ARENA_R: 5400, diff: 2.05, boss: 'manager', bossName: 'THE MANAGER',
    plan: { roadblock: 2200, lockKills: 36, boss: true, safe: { x0: 5750, fx: 5900, fx2: 6220, fy: 300, door: 6060, hold: 55, label: 'STOCK ROOM' } }, dark: 0.66, rate: [62, 30],
    mix: { shambler: 3, sprinter: 3, mannequin: 2.4, puker: 1.5, riot: 1.2, screecher: 1, hoarder: 0.35 }, grad: 'linear-gradient(160deg,#2a0a2a,#a03a7a)', ready: true },
  { theme: 'streets', ch: 'harbor', lv: 'harbor', name: 'Storm Harbor', sub: 'Chapter 6 · Last boat out', W: 6800, TOP: 210, BOT: 890, ROAD: [330, 770], ARENA: 4300, ARENA_R: 5600, diff: 2.3, boss: 'barnacle', bossName: 'OLD BARNACLE',
    plan: { roadblock: 2300, lockKills: 38, boss: true, safe: { x0: 6150, fx: 6340, fx2: 6660, fy: 300, door: 6490, hold: 55 } }, dark: 0.72, rate: [60, 28],
    mix: { shambler: 3, diver: 2.4, sprinter: 2, bloater: 1.5, brute: 1, spiker: 1.2, hoarder: 0.2 }, grad: 'linear-gradient(160deg,#04141a,#1f6a6a)', ready: true },
  { theme: 'streets', ch: 'carnival', lv: 'carnival', name: 'Funland Carnival', sub: 'Chapter 7 · The show must go on', W: 6800, TOP: 210, BOT: 890, ROAD: [330, 770], ARENA: 4300, ARENA_R: 5600, diff: 2.55, boss: 'ringmaster', bossName: 'THE RINGMASTER',
    plan: { roadblock: 2300, lockKills: 40, boss: true, safe: { x0: 6150, fx: 6340, fx2: 6660, fy: 300, door: 6490, hold: 60 } }, dark: 0.7, rate: [58, 27],
    mix: { shambler: 2.5, sprinter: 3, balloon: 2.4, screecher: 1.2, ghoul: 1, brute: 1, mannequin: 0.6, hoarder: 0.3 }, grad: 'linear-gradient(160deg,#1a0a2a,#c06a2a)', ready: true },
  { theme: 'crypt', ch: 'hive', lv: 'hive', name: 'The Hive', sub: 'Chapter 8 · Where the dead are born', W: 5800, TOP: 230, BOT: 880, ROAD: [360, 760], ARENA: 4300, ARENA_R: 5600, diff: 2.85, boss: 'mother', bossName: 'THE MOTHER',
    plan: { roadblock: 2200, lockKills: 42, boss: true }, dark: 0.82, rate: [56, 26],
    mix: { drone: 2.4, scrambler: 2, brute: 1.3, ghoul: 1.5, splitter: 1.2, mourner: 0.8, spiker: 1.2, shambler: 2 }, grad: 'linear-gradient(160deg,#1a0404,#6a7a1a)', ready: true },
  // Season 2 (chapters 9-12): same base layouts with their own look; art arrives as sprite sheets
  { theme: 'streets', ch: 'highway', name: 'Dead End Highway', sub: 'Chapter 9 · The road out', W: 6800, TOP: 210, BOT: 890, ROAD: [330, 770], ARENA: 4300, ARENA_R: 5600, diff: 3.0, boss: 'trucker', bossName: 'THE TRUCKER',
    plan: { roadblock: 2300, lockKills: 44, boss: true, safe: { x0: 6150, fx: 6340, fx2: 6660, fy: 300, door: 6490, hold: 60, label: 'GAS STATION' } }, dark: 0.45, rate: [55, 26],
    mix: { shambler: 3, sprinter: 2, hitchhiker: 2.4, biker: 1.6, towhook: 1, bloater: 1, hoarder: 0.3 }, grad: 'linear-gradient(160deg,#3a1040,#ff7a3a)', ready: true, s2: true, dry: true },
  { theme: 'streets', ch: 'snow', name: 'Whiteout Peak', sub: 'Chapter 10 · Zombies on ice', W: 6800, TOP: 210, BOT: 890, ROAD: [330, 770], ARENA: 4300, ARENA_R: 5600, diff: 3.1, boss: 'avalanche', bossName: 'THE AVALANCHE',
    plan: { roadblock: 2300, lockKills: 46, boss: true, safe: { x0: 6150, fx: 6340, fx2: 6660, fy: 300, door: 6490, hold: 60, label: 'SKI LODGE' } }, dark: 0.5, rate: [54, 25],
    mix: { shambler: 2.5, frozen: 2.4, skier: 2, bouncer: 1, sprinter: 1.5, ghoul: 1, hoarder: 0.2 }, grad: 'linear-gradient(160deg,#0a1a3a,#9ac8ff)', ready: true, s2: true, dry: true },
  { theme: 'streets', ch: 'army', name: 'Fort Last Hope', sub: 'Chapter 11 · The army knew', W: 6800, TOP: 210, BOT: 890, ROAD: [330, 770], ARENA: 4300, ARENA_R: 5600, diff: 3.2, boss: 'general', bossName: 'GENERAL ROT',
    plan: { roadblock: 2300, lockKills: 48, boss: true, safe: { x0: 6150, fx: 6340, fx2: 6660, fy: 300, door: 6490, hold: 65, label: 'BUNKER' } }, dark: 0.74, rate: [52, 24],
    mix: { soldier: 2.1, paratrooper: 1.8, gasmask: 1.7, sprinter: 2.4, riot: 0.4, brute: 0.35, hoarder: 0.2 }, grad: 'linear-gradient(160deg,#0a0c08,#5a6a3a)', ready: true, s2: true },
  { theme: 'lab', ch: 'zero', name: 'Ground Zero', sub: 'Chapter 12 · Where it all started', W: 5800, TOP: 230, BOT: 880, ROAD: [360, 760], ARENA: 4300, ARENA_R: 5600, diff: 3.35, boss: 'founder', bossName: 'THE FOUNDER',
    plan: { roadblock: 2100, lockKills: 50, boss: true }, dark: 0.78, rate: [50, 23],
    mix: { hazmat: 2, testsubject: 1.6, scientist: 1.4, scrambler: 2, spiker: 1.5, splitter: 1.5, brute: 1, hoarder: 0.2 }, grad: 'linear-gradient(160deg,#100404,#b02020)', ready: true, s2: true }
];
const BONUS = [
  { id: 'laststand', name: 'LAST STAND', icon: '🏠', desc: 'Hold the safe house for 90 seconds', lvl: 0, need: 0, reward: 150, time: 90 },
  { id: 'rescue', name: 'RESCUE LEO', icon: '🎸', desc: 'Guard the cage while Leo picks the lock', lvl: 1, need: 1, reward: 300, time: 100, story: true },
  { id: 'onehit', name: 'ONE HIT WONDER', icon: '💀', desc: 'Kill 50 zombies · one hit and you\'re dead', lvl: 1, need: 1, reward: 200, time: 120, goal: 50 },
  { id: 'bloodrush', name: 'BLOOD RUSH', icon: '🩸', desc: 'Collect 200 blood in 75 seconds', lvl: 2, need: 2, reward: 250, time: 75, goal: 200 },
  { id: 'weekly', name: 'WEEKLY CHALLENGE', icon: '📅', desc: 'A new twisted rule every week', lvl: 0, need: 0, reward: 600, time: 150, weekly: true },
  { id: 'endless', name: 'ENDLESS HORDE', icon: '♾️', desc: 'No timer. No mercy. How long can you last?', lvl: 0, need: 3, reward: 0, time: 3600, endless: true },
  { id: 'hordenight', name: 'HORDE NIGHT', icon: '🌙', desc: 'Survive 2 minutes of endless horde', lvl: 3, need: 3, reward: 350, time: 120 }
];
/* v61: every chapter ends at a safe house (Lab, Crypt and Hive had none): the level gets 1000 px after the boss arena for the yard */
for (const L of LEVELS) if (!L.plan.safe) { const R = L.ARENA_R; L.W = R + 1000; L.plan.safe = { x0: R + 350, fx: R + 500, fx2: R + 820, fy: 300, door: R + 660, hold: 50 + Math.round(L.diff * 3) }; }
/* v56: SPEEDRUN · one per cleared chapter (Extra missions). No weapons, special, ultimate, swap or partner: run, roll and frost-bomb to the finish
   (the safe-house yard, or past the boss arena when the chapter has no safe house). Timer counts game time. Best time + medal per chapter in Save.speed[li]. */
const SPEED = { dmg: 1, zspd: 1.15, sprint: 4, cap: 45, rate: [23, 10], crowd: [470, 300], cull: 450, roll: 330, side: 0.52, tackle: 1.2, cat: { cd: 600, life: 180, pull: 560, spd: 5.5 }, /* v65: halfway back (v64 was too easy: zspd 1.1, sprint 3, cap 40, rate [26,12], crowd [520,340], side 0.45, tackle 1.15; v63: 1.2, 4, 50, [20,8], [420,260], 0.6, 1.25), cat every 10 s */ medal: [0, 1.25, 1.0], reward: [150, 250, 400], heroSpd: 3.4 }; // v57: harder · zspd = zombie speed x · sprint = extra sprinter weight · crowd = frames between zombie walls ahead (start → end) · v59: roll = frames between rolls (5.5 s) · side = share of zombies that come from the top/bottom of the street (rugby tacklers, tackle = their extra speed) · cull = zombies this far behind you are removed // medal = time limit x (straight run time) for 🥉 any finish / 🥈 / 🥇 · reward = blood the first time each medal is won
/* v57: chapters without a safe house (Lab, Crypt, Hive) get one at the end in speedruns: the level is 600 px longer */
const speedLevel = L => L.plan.safe ? L : Object.assign({}, L, { W: L.W + 600, plan: Object.assign({}, L.plan, { safe: { x0: L.ARENA_R + 350, fx: L.ARENA_R + 500, fx2: L.ARENA_R + 820, fy: 300, door: L.ARENA_R + 660, hold: 45 } }) });
const SPEED_SHORT = ['Streets', 'Metro', 'Lab', 'Crypt', 'Mall', 'Harbor', 'Carnival', 'Hive'], BONUS_CARD = { laststand: 'Defend the house!', rescue: "Guard Leo's cage!", onehit: "One hit and you're dead.", bloodrush: 'Grab the blood, fast!', endless: 'No timer. No mercy.', hordenight: 'Survive the night!' }; // v59: short texts for the Extra mission cards
const SPEEDRUNS = LEVELS.map((L, i) => ({ id: 'speed' + i, speed: true, lvl: i, need: i, time: 9999, reward: 0, icon: '🏃', name: 'SPEEDRUN · ' + L.name.toUpperCase(), desc: 'No weapons. Run, roll and dodge to the safe house.' }));
const bonusDef = id => BONUS.find(b => b.id === id) || SPEEDRUNS.find(b => b.id === id);
const speedFinish = L => speedLevel(L).plan.safe.fx; // v57: the run ends inside the safe-house yard (through the gap in its front barricade)
const inSafeYard = (L, x, y) => { const S = L.plan.safe; return x > S.fx + 22 && x < S.fx2 - 22 && y < L.TOP + S.fy; };
const speedPar = L => (speedFinish(L) - 200) / SPEED.heroSpd / 60; // seconds for a perfect straight run with an average hero
const speedLimits = L => SPEED.medal.map(m => m ? Math.round(speedPar(L) * m) : Infinity);
const fmtT = t => Math.floor(t / 60) + ':' + (t % 60).toFixed(1).padStart(4, '0');
Save.speed = Save.speed || {};
Save.bonusDone = Save.bonusDone || {}; syncLeo();
Save.subs = Save.subs || {}; Save.stars = Save.stars || {}; for (const k of Object.keys(Save.cleared || {})) if (Save.cleared[k]) Save.subs[k] = NST; for (const k of Object.keys(Save.stars)) if (Array.isArray(Save.stars[k]) && !String(k).includes('_')) { Save.stars[k + '_4'] = Save.stars[k]; delete Save.stars[k]; }
// v35 migration: 5 -> 10 stages (old boss stage 5 = new stage 10; cleared chapters stay cleared)
if (!Save.st10) { Save.st10 = true; for (const k of Object.keys(Save.stars)) if (/^\d+_4$/.test(k)) { Save.stars[k.replace('_4', '_' + LAST)] = Save.stars[k]; delete Save.stars[k]; }
  for (const P of [Save.prog ? Object.values(Save.prog) : [], [{ subs: Save.subs, cleared: Save.cleared || {} }]].flat()) if (P && P.subs) for (const k of Object.keys(P.cleared || {})) if (P.cleared[k]) P.subs[k] = NST; }
// ---- v33: separate progress record per difficulty (old saves: progress counts for the difficulty it was played on) ----
if (!Save.prog) { Save.prog = {}; Save.prog[Save.diff || 0] = { subs: Save.subs, cleared: Save.cleared || {} }; }
function useDiffProg() { const d = Save.diff || 0; Save.prog[d] = Save.prog[d] || { subs: {}, cleared: {} }; Save.subs = Save.prog[d].subs; Save.cleared = Save.prog[d].cleared; Save.stars = Save.prog[d].stars = Save.prog[d].stars || {}; Save.tags = Save.prog[d].tags = Save.prog[d].tags || {}; }
// v69.14: stars are kept per difficulty. Old shared stars go to the difficulties where that stage was really finished.
if (!Save.dstars) { const old = Save.stars || {}; for (const P of Object.values(Save.prog)) { if (!P) continue; P.stars = P.stars || {}; for (const [k, v] of Object.entries(old)) { const [li, sb] = k.split('_').map(Number); if (Array.isArray(v) && (((P.subs || {})[li] || 0) > sb || (P.cleared || {})[li])) P.stars[k] = v.slice(); } } Save.dstars = 1; }
// v70.12: Leo tags are kept per difficulty. Old shared tags go to the easiest difficulty that chapter was played on
if (!Save.dtags) { for (const [k, v] of Object.entries(Save.tags || {})) { const li = +k.replace('all_', '').split('_')[0]; const d = [0, 1, 2].find(n => { const P = Save.prog[n]; return P && (((P.subs || {})[li] || 0) > 0 || (P.cleared || {})[li]); }); const P = Save.prog[d === undefined ? 0 : d] = Save.prog[d === undefined ? 0 : d] || { subs: {}, cleared: {} }; (P.tags = P.tags || {})[k] = v; } Save.dtags = 1; }
const tagCount = () => Object.values(Save.prog).reduce((a, P) => a + Object.keys((P && P.tags) || {}).filter(k => !k.startsWith('all')).length, 0);
const everStar = (k, i) => Object.values(Save.prog).some(P => P && P.stars && P.stars[k] && P.stars[k][i]);
const starCount = () => new Set(Object.values(Save.prog).flatMap(P => Object.entries((P && P.stars) || {}).flatMap(([k, v]) => v.map((on, i) => on ? k + ':' + i : '').filter(Boolean)))).size;
useDiffProg();
const anyProg = f => Object.values(Save.prog).some(p => p && f(p));
const everStarted = () => anyProg(p => !!p.cleared[0] || (p.subs[0] || 0) >= 1);
Save.zk = Save.zk || {}; Save.st = Object.assign({ kills: 0, deaths: 0, runs: 0, blood: 0, time: 0, combo: 0, bosses: {}, heroK: {} }, Save.st || {});
const UPGRADES = [
  { id: 'hp', name: 'Toughness', icon: '❤️', desc: '+8% max health', base: 200, max: 10 },
  { id: 'dmg', name: 'Violence', icon: '🔪', desc: '+10% damage', base: 260, max: 10 },
  { id: 'spd', name: 'Adrenaline', icon: '👟', desc: '+3% move speed', base: 200, max: 8 },
  { id: 'spc', name: 'Focus', icon: '⚡', desc: '+12% special charge rate', base: 230, max: 8 }
];
// ---- the Hideout (base) ----
Save.base = Object.assign({ walls: 0, turret: 0, med: 0 }, Save.base || {}); Save.raids = Save.raids || 0; Save.weapons = Save.weapons || {}; Save.equip = Save.equip || null; Save.wxp = Save.wxp || {}; Save.movieDay = Save.movieDay || ''; Save.relieved = !!Save.relieved;
const WEAPONS = {
  shotgun: { name: 'Shotgun', icon: '💥', raid: 5, cost: 1200, desc: '6 pellets, big knockback', cd: 34 },
  machete: { name: 'Machete', icon: '🗡️', raid: 10, cost: 900, desc: 'fast, wide slashes', cd: 14 },
  smg: { name: 'SMG', icon: '🔫', raid: 15, cost: 2200, desc: 'sprays bullets very fast', cd: 5 },
  flamer: { name: 'Flamethrower', icon: '🔥', raid: 20, cost: 3800, desc: 'burns everything in front of you', cd: 3 }
};
const WPN_ORDER = ['shotgun', 'machete', 'smg', 'flamer'];
// v53: one raid weapon every 5 raids (5/10/15/20, was 1/2/3/4). Weapons already unlocked under the old rule stay unlocked.
const wUnl = w => Save.raids >= WEAPONS[w].raid || !!(Save.wOld || {})[w];
if (!Save.v53w) { Save.v53w = 1; Save.wOld = {}; for (const [w, r] of Object.entries({ shotgun: 1, machete: 2, smg: 3, flamer: 4 })) if ((Save.raids || 0) >= r) Save.wOld[w] = true; }
const BASE_UP = [
  { id: 'walls', name: 'Walls', icon: '🧱', desc: `+${Math.round(TUNE.walls.per * 100)}% barricade health per level · Hideout and every safe house`, base: TUNE.walls.cost, max: TUNE.walls.max, grow: TUNE.walls.grow },
  { id: 'turret', name: 'Turrets', icon: '🛰️', desc: '+1 auto-turret at the base each level · from Lv 1 also in safe houses', base: TUNE.turret.cost, max: TUNE.turret.max, grow: TUNE.turret.grow },
  { id: 'med', name: 'Med Bay', icon: '🩹', desc: 'Slowly heal when out of combat, in every level · a little more per level', base: TUNE.med.cost, max: TUNE.med.max, grow: TUNE.med.grow }
];
const baseCost = u => Math.round(u.base * Math.pow(u.grow || 1.7, Save.base[u.id]) / 10) * 10;
function lvCalc(xp, need, max, base) { let l = base; xp = xp || 0; while (l < max && xp >= need(l)) { xp -= need(l); l++; } return { lv: l, xp: Math.floor(xp), next: l < max ? need(l) : 0 }; }
const WMAX = TUNE.weapon.maxLv;
const wInfo = k => lvCalc(Save.wxp[k], TUNE.weapon.need, WMAX, 0);
function wLevel(k) { return wInfo(k).lv; }
const wMul = k => 1 + wLevel(k) * TUNE.weapon.per;
const heroInfo = id => lvCalc((Save.hxp || {})[id], TUNE.hero.need, TUNE.hero.maxLv, 1);
const heroLv = id => heroInfo(id).lv;
Save.bp = Save.bp || {}; // v35 boss points: +1 to the hero who kills a boss, spent on that hero's stats
const bpOf = id => (Save.bp[id] = Save.bp[id] || { pts: 0, hp: 0, dmg: 0, spd: 0, spc: 0 });
const heroStat = (id, k) => (1 + (heroLv(id) - 1) * TUNE.hero.per[k]) * (1 + ((Save.bp[id] || {})[k] || 0) * TUNE.hero.pt[k]);
const spInfo = id => lvCalc((Save.spx || {})[id], TUNE.special.need, TUNE.special.maxLv, 0);
/* v41: Special and Ultimate can also be trained with blood, but each level needs a hero level first (Lv 10, 12, 14 … 28) */
const BTR = { max: 10, lv0: 8, lvStep: 2, cost: n => Math.round(400 * Math.pow(1.35, n) / 10) * 10, spc: 0.04, ult: 0.03 };
const btrLv = (k, id) => ((Save[k] || {})[id] || 0);
const btrNeedLv = n => BTR.lv0 + BTR.lvStep * (n + 1);
function btrBuy(k, id) { const n = btrLv(k, id); if (n >= BTR.max || heroLv(id) < btrNeedLv(n) || Save.blood < BTR.cost(n)) { SFX.buzz(); return; } Save.blood -= BTR.cost(n); Save[k] = Save[k] || {}; Save[k][id] = n + 1; saveGame(); SFX.heal(); banner(k === 'spB' ? '⚡ SPECIAL TRAINED' : '☠ ULTIMATE TRAINED', (k === 'spB' ? '+4% special power' : '3% faster ultimate') + ' · Lv ' + (n + 1) + '/' + BTR.max); refreshMenu(); }
function btrRow(k, id) { const n = btrLv(k, id), need = btrNeedLv(n); if (n >= BTR.max) return `<span class="btr max">🩸 ${n}/${BTR.max} MAX</span>`; const ok = heroLv(id) >= need; return `<button class="btr${ok && Save.blood >= BTR.cost(n) ? ' ok' : ''}" data-btr="${k}" ${ok ? '' : 'disabled'}>🩸 ${n}/${BTR.max} · ${ok ? '+1 for ' + BTR.cost(n) + ' 🩸' : '🔒 hero Lv ' + need}</button>`; }
const spMul = id => 1 + spInfo(id).lv * TUNE.special.per + btrLv('spB', id) * BTR.spc;
const lvTxt = (I, max) => `Lv ${I.lv}/${max}` + (I.next ? ` · ${I.xp}/${I.next} XP` : ' · MAX');
const LAB_RES = TUNE.lab.res;
const labLv = id => { const v = Save.lab && Save.lab[id]; return v === true ? 1 : (v || 0); };
const Lab = id => labLv(id) > 0;
const labPer = id => labLv(id) * (LAB_RES.find(r => r[0] === id) || [0, 0, 0, 0, 0, 0, 0, 0])[7];
const holdSecs = h => Math.round(TUNE.door.min + (h - TUNE.door.min) * (1 - Math.min(20, labLv('door')) / 20));
const labCost = r => Math.round(r[5] * Math.pow(r[6], labLv(r[0])) / 10) * 10;
const stageReached = n => anyProg(p => !!p.cleared[0] || (p.subs[0] || 0) >= n || Object.keys(p.subs).some(k => +k > 0 && p.subs[k] > 0));
const labOpen = () => !!Save.labBuilt || stageReached(TUNE.lab.unlockStage);
const labPaid = () => !!Save.labPaid || LAB_RES.some(r => labLv(r[0]) > 0); // v50: the Lab costs blood once (players who already researched keep it)
const basePaid = () => !!Save.basePaid || labPaid();
if (!Save.v50) { Save.v50 = 1; if (Save.kitchen || Save.labBuilt) Save.basePaid = true; if (Save.labBuilt && LAB_RES.some(r => labLv(r[0]) > 0)) Save.labPaid = true; } // v50: players who already use the basement keep it
const wallHp = () => Math.round(TUNE.walls.base * (1 + TUNE.walls.per * Save.base.walls) * (1 + labPer('steel')));
const BASE_LEVEL = { theme: 'streets', name: 'The Hideout', sub: 'Defend your base', W: 2000, TOP: 210, BOT: 890, ROAD: [330, 770], ARENA: 1700, dark: 0.6, rate: [60, 40], mix: { shambler: 6, sprinter: 3 }, plan: {}, base: true, fort: { x1: 720, x2: 1280, y2: 600 }, seed: 4242 };
const upCost = u => Math.round(u.base * Math.pow(1.6, Save.up[u.id]) / 5) * 5;
// ---- v30 save migration: blood upgrades become play-earned hero levels (spent blood refunded) ----
Save.hxp = Save.hxp || {}; Save.spx = Save.spx || {}; Save.dark = Save.dark || 0; Save.frost = Save.frost || 0; if (Save.cats === undefined) Save.cats = 1; Save.catT = Save.catT || Date.now();
let V30_REFUND = 0;
if (Save.winShut !== undefined) { Save.winL = Save.winR = !!Save.winShut; delete Save.winShut; }
if (!Save.v30) {
  for (const u of UPGRADES) for (let l = 0; l < (Save.up[u.id] || 0); l++) V30_REFUND += Math.round(u.base * Math.pow(1.6, l) / 5) * 5;
  Save.blood += V30_REFUND; Save.up = { hp: 0, dmg: 0, spd: 0, spc: 0 };
  if (Save.lab) for (const k of Object.keys(Save.lab)) if (Save.lab[k] === true) Save.lab[k] = k === 'steel' ? 5 : 1;
  Save.base.walls = Math.min(TUNE.walls.max, (Save.base.walls || 0) * 2); Save.base.med = Math.min(TUNE.med.max, (Save.base.med || 0) * 2);
  if (Save.labBuilt === undefined && stageReached(TUNE.lab.unlockStage)) Save.labBuilt = true;
  Save.v30 = true; saveGame();
}
