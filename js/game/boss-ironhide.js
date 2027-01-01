'use strict';
/* ---------- 7. BOSS: GENERAL IRONHIDE ---------- */
function startBoss() {
  const L = G.L; G.arena = true; G.phase = 'boss'; G.minX = L.ARENA; G.maxX = L.ARENA_R; G.camL = L.ARENA - 40; G.camR = L.ARENA_R + 40;
  obstacles.push({ type: 'gate', x: L.ARENA - 26, y: L.TOP, w: 26, d: L.BOT - L.TOP, h: 70 });
  for (const z of enemies) if (z.x < L.ARENA) z.dead = true;
  const key = L.boss || 'ironhide', def = BOSSES[key], hp = def.hp * (1 + (heroLv(G.hero) - 1) * 0.015) * DF().hp;
  G.boss = { type: key, def, name: def.name, x: L.ARENA_R - 160, y: (L.TOP + L.BOT) / 2, r: def.r, vx: 0, vy: 0, z: 0, hp, max: hp, ang: Math.PI, face: -1,
    state: 'intro', t: 0, flash: 0, phase2: false, atk: 0, walk: 0, burn: 0, stunT: 0, lastBlock: 0, fade: key === 'necromancer' ? 1 : 0, inVat: key === 'subjectzero', linked: false };
  Music.boss = true; SFX.roar(); addShake(22); G.slowmo = 70; G.focus = { x: G.boss.x, y: G.boss.y };
  $('bossHud').classList.remove('hidden'); $('progBar').classList.add('hidden'); $('bossName').textContent = def.name;
  banner(def.name, def.title); hintMsg(def.hint);
}
function bossSet(b, s) { b.state = s; b.t = 0; }
function ironhideUpdate(b, dx, dy, d, m) {
  const p = player, L = G.L;
  switch (b.state) {
    case 'intro': b.vx = -1.4; if (b.t > 70) bossSet(b, 'walk'); break;
    case 'walk': b.ang = Math.atan2(dy, dx); if (d > 150) { b.vx = Math.cos(b.ang) * 1.6 * m; b.vy = Math.sin(b.ang) * 1.6 * m; } else { b.vx *= 0.8; b.vy *= 0.8; }
      if (b.t > (b.phase2 ? 55 : 85)) bossSet(b, ['charge', 'slam', 'call', 'charge', 'slam'][b.atk++ % 5] + 'Wind'); break;
    case 'chargeWind': b.vx = b.vy = 0; if (b.t < 32) b.ang = Math.atan2(dy, dx); if (b.t === 1 || b.t === 32) teles.push({ kind: 'line', x: b.x, y: b.y, a: b.ang, len: 900, w: 54, life: 46 - b.t, follow: b });
      if (b.t > 45) { bossSet(b, 'charge'); SFX.dash(); } break;
    case 'charge': b.vx = Math.cos(b.ang) * 12.5 * m; b.vy = Math.sin(b.ang) * 12.5 * m; if (b.t % 3 === 0) dust(b.x, b.y, 2);
      if (b.t > 4 && b.hitWall) { b.vx = b.vy = 0; addShake(18); SFX.block(); SFX.explode(); sparks(b.x + Math.cos(b.ang) * 26, b.y + Math.sin(b.ang) * 20, 16, '#ffdd66', 40); bossSet(b, 'stagger'); addText('STAGGERED! HIT HIM!', b.x, b.y - 110, '#ffcc33', 20, 70); }
      else if (b.t > 75) bossSet(b, 'recover'); break;
    case 'stagger': b.vx *= 0.8; b.vy *= 0.8; if (b.t > (b.phase2 ? 55 : 80)) bossSet(b, 'walk'); break;
    case 'slamWind': b.vx = b.vy = 0; if (b.t > 34) { rings.push({ x: b.x, y: b.y, r: 20, speed: 6 * m, max: 620, thick: 18, dmg: 18 }); if (b.phase2) rings.push({ x: b.x, y: b.y, r: 20, speed: 6 * m, max: 620, thick: 18, dmg: 18, delay: 28 }); addShake(16); SFX.explode(); dust(b.x, b.y, 14); bossSet(b, 'recover'); } break;
    case 'callWind': b.vx = b.vy = 0;
      if (b.t === 20) { addText('REINFORCEMENTS!', b.x, b.y - 110, '#ff8800', 20); for (const s of [-1, 1]) { spawnEnemy('armored', L.ARENA + 40, s < 0 ? L.TOP + 40 : L.BOT - 30, { emerge: 20 }); } spawnEnemy('dog', L.ARENA_R - 40, rand(L.TOP + 60, L.BOT - 60)); if (b.phase2) spawnEnemy('dog', L.ARENA + 60, rand(L.TOP + 60, L.BOT - 60)); }
      if (b.t > 55) bossSet(b, 'walk'); break;
    case 'recover': b.vx *= 0.85; b.vy *= 0.85; if (b.t > 40) bossSet(b, 'walk'); break;
  }
}
function updateBoss() {
  const b = G.boss; if (!b) return;
  const p = player, L = G.L; b.t++; if (b.flash > 0) b.flash--;
  if (b.burn > 0) { b.burn--; b.hp -= 0.03; if (G.time % 4 === 0) flame(b.x, b.y, rand(20, 80)); if (b.hp <= 0) { bossDie(b); return; } }
  const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy), m = b.phase2 ? 1.35 : 1;
  if (b.stunT > 0) { b.stunT--; b.vx *= 0.8; b.vy *= 0.8; }
  else b.def.update(b, dx, dy, d, m);
  b.x += b.vx; b.y += b.vy;
  const px = b.x, py = b.y; b.hitWall = pushOut(b) && (Math.abs(b.x - px) + Math.abs(b.y - py) > 0.5 || b.x <= G.minX + b.r + 1 || b.x >= G.maxX - b.r - 1 || b.y <= L.TOP + 13 || b.y >= L.BOT - 33);
  if (b.state === 'charge') for (const o of obstacles) if ((o.type === 'barrel' || o.type === 'crate') && o.hp > 0 && Math.hypot(o.x + o.w / 2 - b.x, o.y + o.d / 2 - b.y) < b.r + 20) hitObstacle(o, 99, o.type === 'barrel');
  if (Math.abs(Math.cos(b.ang)) > 0.1) b.face = Math.cos(b.ang) > 0 ? 1 : -1;
  b.walk += Math.hypot(b.vx, b.vy) * 0.09;
  if (buddy && b.state !== 'intro' && !b.inVat && (b.z || 0) < 30 && dist(b, buddy) < b.r + buddy.r + 4) hurtBuddy(b.state === 'charge' ? 22 : 12, b.x, b.y);
  const canTouch = b.state !== 'intro' && !b.inVat && (b.fade || 0) < 0.5 && (b.z || 0) < 30;
  if (canTouch && d < b.r + p.r + 4) { if (p.shieldT > 0 && G.time % 20 === 0) damageBoss(b, 3 * p.dmgMul, { ang: 0, melee: true }); hurtPlayer(b.def.contact(b), b.x, b.y, 11); }
  $('bossFill').style.width = Math.max(0, b.hp / b.max * 100) + '%';
}
function damageBoss(b, dmg, src) {
  if (!b || b.hp <= 0) return;
  if (b.state === 'intro' || b.inVat || (b.fade || 0) > 0.5) { sparks(b.x, b.y - 40, 3, '#aaa', 40); return; }
  let d = dmg;
  const shieldUp = b.def.shield ? b.def.shield(b) : false;
  if (b.linked) { d *= 0.3; if (G.time - b.lastBlock > 60) { addText('SOUL LINKED · KILL THE MINIONS', b.x, b.y - 130, '#cc77ff', 14, 60); b.lastBlock = G.time; } }
  if (shieldUp && !src.melee && !src.aoe && src.dir) { const n = Math.hypot(src.dir[0], src.dir[1]) || 1, dot = (src.dir[0] / n) * Math.cos(b.ang) + (src.dir[1] / n) * Math.sin(b.ang); if (dot < -0.35) { d *= 0.15; SFX.block(); sparks(b.x + Math.cos(b.ang) * 24, b.y + Math.sin(b.ang) * 18, 5, '#ffffff', 40); if (G.time - b.lastBlock > 50) { addText('BLOCKED', b.x, b.y - 100, '#cccccc', 15, 40); b.lastBlock = G.time; } } }
  if (b.state === 'stagger') d *= 1.7;
  b.hp -= d; b.flash = 5; if (src.fire) b.burn = 120;
  addText(String(Math.max(1, Math.round(d))), b.x + rand(-20, 20), b.y - 96, '#ffdddd', 15, 32); SFX.hit(); bloodBurst(b.x, b.y, src.ang || 0, 4, 50);
  if (src.melee) G.hitStop = Math.max(G.hitStop, 3);
  if (!b.phase2 && b.hp < b.max * 0.5) { b.phase2 = true; addShake(18); SFX.roar(); if (b.def.onPhase2) b.def.onPhase2(b); else addText('ENRAGED!', b.x, b.y - 120, '#ff3333', 24, 70); }
  if (b.hp <= 0) bossDie(b);
}
function bossDie(b) {
  G.slowmo = 150; G.focus = { x: b.x, y: b.y }; vibrate([80, 40, 120, 40, 200]);
  missionEvent('boss');
  if (HEROES[G.hero]) { // v65: NO FARMING: each hero gets 1 point the first time they beat each boss on each difficulty (8 bosses x 3 difficulties = 24 max per hero)
    const key = (G.L.boss || 'ironhide') + '|' + (Save.diff || 0), Wn = (Save.bpWon = Save.bpWon || {})[G.hero] = Save.bpWon[G.hero] || {};
    if (!Wn[key]) { Wn[key] = 1; bpOf(G.hero).pts++; const cl = Cfg.clean; Cfg.clean = false; addText('👑 +1 BOSS POINT FOR ' + HEROES[G.hero].name.toUpperCase(), b.x, b.y - 120, '#ffcc33', 18, 150); Cfg.clean = cl; } }
  Save.st.bosses[b.type] = (Save.st.bosses[b.type] || 0) + 1;
  if (b.type === 'barnacle' && !Save.pinchy) { Save.pinchy = 1; setTimeout(() => banner('🦀 PINCHY JOINS YOU!', 'The crab from the captain\'s beard. He lives in the Hideout now and pinches zombies in your levels.'), 2600); }
  clipQueue('boss', 70, { boss: b.name }); if (SPR[b.type]) corpses.push({ x: b.x, y: b.y, face: b.face || 1, d: { s: 1 / 0.88 }, type: b.type, t: 0, life: 99999 });
  b.hp = 0; G.boss = null; G.bossDone = true; G.endT = 180; G.hitStop = 18;
  G.noFireBoom = true; gibs(b.x, b.y, 34, b.def.skin); explosion(b.x, b.y, 130, 0, 0); fires.pop(); G.noFireBoom = false; vibrate([80, 50, 160]); SFX.roar(); addShake(30); G.flash = 14; G.flashCol = '255,255,255';
  addText(b.name.replace('THE ', '') + ' SLAIN!', b.x, b.y - 120, '#ffcc33', 28, 120);
  for (let i = 0; i < 12; i++) pickups.push({ type: 'blood', x: b.x, y: b.y, z: 30, vz: rand(4, 9), vx: rand(-5, 5), vy: rand(-4, 4), val: 5 + G.levelIdx * 2, t: 0 });
  if (diffOn()) for (let i = 0; i < TUNE.dark.boss[G.diffIdx || 0]; i++) pickups.push({ type: 'dark', x: b.x, y: b.y, z: 30, vz: rand(5, 9), vx: rand(-4, 4), vy: rand(-3, 3), val: 1, t: 0 });
  addHeroXP(G.hero, TUNE.hero.xp.boss);
  for (const z of enemies) if (!z.dead) killEnemy(z);
  warns = []; gases = [];
  eshots = []; rings = []; teles = [];
  $('bossHud').classList.add('hidden'); Music.boss = false; G.kills++;
}

function bankBlood() { Save.st.blood += Math.max(0, G.bloodRun - G.banked); Save.blood += G.bloodRun - G.banked; G.banked = G.bloodRun; saveGame(); }
const ZNICKS = ['Gary', 'Karen', 'Big Steve', 'Doug', 'Brenda', 'Chad', 'Kevin', 'Linda', 'Todd', 'Sir Bitesalot', 'Mr. Wiggles', 'Dave from Accounting', 'Big Marge', 'Tiny', 'The Intern', 'Barry', 'Pam', 'Uncle Rick', 'Cousin Earl', 'Gerald'];
const ZSAYS = { _: ['brainsss…', '…is this the queue?', 'I just wanted a hug', 'my back hurts', 'who turned off the sun', 'is it Monday again?', 'smells like snacks', 'nom?', 'wait for meee', 'did I leave the oven on?', 'I used to be a dentist', 'huuungry', 'not the face!', '5 more minutes…', 'have you tried the beans?', 'I have a meeting at 3', 'so… cold…', 'nice shoes. edible?'],
  sprinter: ['CARDIO!!', 'can\'t stop, won\'t stop', 'personal best!'], bloater: ['I ate the whole buffet', 'excuse me…', 'don\'t poke me'], brute: ['SMASH. then nap.', 'me big. you snack.'], screecher: ['*clears throat*', 'mi-mi-mi-miiii'], riot: ['please disperse', 'move along, citizen'], armored: ['this vest is too tight', 'I was off duty!'], puker: ['I don\'t feel so good…', 'it was the sushi'], ghoul: ['boo?', 'did I scare you?'], spiker: ['don\'t hug me', 'I\'m sharp, not mean'], scrambler: ['legs are overrated', 'wait up!'], shambler: ['brains… or pizza', 'I\'m not slow, I\'m pacing myself'] };
const ZSILLY = [['*trips*', 70], ['📸 selfie!', 90], ['💃 dance break', 110], ['🤧 achoo!', 60], ['🦶 stepped on a toy brick', 80]];
function funTick() {
  if (G.mode === 'training' || G.mode === 'raid' || G.boss || G.state !== 'play') return;
  const vis = enemies.filter(z => !z.dead && !z.emerge && !z.d.dummy && !z.d.robot && z.state === 'walk' && z.x > G.cam.x + 30 && z.x < G.cam.x + VW - 30);
  if (!vis.length) return;
  if (G.time % 60 === 0 && !enemies.some(z => z.say) && Math.random() < 0.13) { const z = pick(vis), L = (ZSAYS[z.type] && Math.random() < 0.6) ? ZSAYS[z.type] : ZSAYS._; z.say = { t: pick(L), life: 170 }; }
  if (G.time % 60 === 30 && Math.random() < 0.03) { const z = pick(vis), [t, d] = pick(ZSILLY); z.stun = Math.max(z.stun || 0, d); addText(t, z.x, z.y - 70 * (z.sc || 1), '#ffe08a', 15, 70); if (t.startsWith('📸')) { G.flash = 4; G.flashCol = '255,255,255'; } }
  for (const z of enemies) if (z.say && (--z.say.life <= 0 || z.dead)) z.say = null;
}
function drawSays() { if (Cfg.clean && !G.tutor) return;
  ctx.textAlign = 'center'; ctx.font = 'bold 11px Barlow, sans-serif';
  let shown = 0; for (const z of enemies) { const S = z.say; if (!S || z.dead || shown++) continue; const a = clamp(Math.min(S.life, 170 - S.life) / 12, 0, 1), w = ctx.measureText(S.t).width + 14, x = z.x, y = z.y - (z.elite ? 112 : 80) * (z.sc || 1) * (z.d.s || 1);
    ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 22, w, 18, 8); ctx.moveTo(x - 4, y - 4); ctx.lineTo(x, y + 3); ctx.lineTo(x + 4, y - 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(x - 3, y - 6, 6, 3); ctx.fillStyle = '#1a1010'; ctx.fillText(S.t, x, y - 9); }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}
