'use strict';
/* ---------- SAFE HOUSE: level 1 is fully stocked, from level 2 the Lab research decides the defences ---------- */
function kitOf() { if (G.mode !== 'campaign') return null; if (G.levelIdx === 0) return { walls: 1, turret: 1, autorepair: 1, electric: 1, mg: 1 };
  return { walls: 0, turret: Save.base.turret > 0 ? 1 : 0, autorepair: +Lab('autorepair'), electric: +Lab('electric'), mg: +Lab('mg') }; }
const inSafeLvl = () => G.mode === 'campaign' && G.L && G.L.plan && G.L.plan.safe;
const shFx = id => inSafeLvl() ? !!(kitOf() || {})[id] : Lab(id);
function applyKit() {
  const K = kitOf(), L = G.L, S = L.plan.safe; if (!K || !S) return; const hp = Math.round(wallHp() * (K.walls ? 2.2 : 1));
  for (const o of obstacles) if (o.type === 'barricade' && o.sh) { const k = o.max ? o.hp / o.max : 1; o.max = hp; o.hp = o.broken ? 0 : Math.max(1, hp * k); o.lvl = K.walls ? 4 : Math.min(4, Math.floor(labLv('steel') / 4)); }
  if (K.turret && !obstacles.some(o => o.kitT)) { obstacles.push({ type: 'turret', kitT: 1, x: S.fx + 30, y: L.TOP + S.fy - 40, w: 24, d: 22, h: 26, ang: -Math.PI / 2, cd: 0, flash: 0 }); obstacles.push({ type: 'turret', kitT: 1, x: S.fx2 - 54, y: L.TOP + S.fy - 40, w: 24, d: 22, h: 26, ang: -Math.PI / 2, cd: 6, flash: 0 }); }
  if (K.mg && !obstacles.some(o => o.kitM)) obstacles.push({ type: 'turret', kitM: 1, heavy: true, x: (S.fx + S.fx2) / 2 - 16, y: L.TOP + S.fy - 70, w: 32, d: 26, h: 30, ang: -Math.PI / 2, cd: 0, flash: 0 });
}
function toSafe() {
  const L = G.L; G.phase = 'toSafe'; G.arena = false; G.maxX = L.W - 10; G.camR = L.W; G.camL = L.plan.boss ? L.ARENA - 40 : 0; G.minX = L.plan.boss ? L.ARENA : 10; G.spawnMaxX = L.W - 20;
  const g = obstacles.find(o => o.gateR); if (g) { for (let y = L.TOP; y < L.BOT; y += 40) dust(g.x + 13, y, 3);
    SFX.explode(); for (const y of [L.TOP + 120, (L.TOP + L.BOT) / 2, L.BOT - 120]) { lightFlash(g.x + 13, y, 200, 18, 'rgba(255,170,60,0.6)'); ringFx(g.x + 13, y, '#ffaa33', 90); }
    for (let i = 0; i < 14; i++) part({ x: g.x + 13, y: rand(L.TOP, L.BOT), z: 20, vx: rand(0, 5), vy: rand(-2, 2), vz: rand(3, 7), life: 90, size: rand(4, 8), color: '#7a6a5a', kind: 'chunk', rot: rand(0, 6), vr: 0.2, g: 0.4 });
    obstacles.splice(obstacles.indexOf(g), 1); addShake(8); vibrate([40, 30, 60]); }
  banner('FIND THE SAFE HOUSE', 'Get inside the barricades'); hintMsg('Follow the green marker to the safe house'); applyKit();
}
function startHold() {
  applyKit();
  const L = G.L, S = L.plan.safe; G.phase = 'hold'; G.holdMax = holdSecs(S.hold); G.holdT = G.holdMax * 60; if (buddy) { buddy.x = player.x + 30; buddy.y = player.y + 10; buddy.down = 0; } G.minX = S.x0 - 260; G.camL = S.x0 - 320;
  for (const o of obstacles) if (o.type === 'barricade' && o.gap) { o.broken = false; o.hp = o.max; o.gap = false; dust(o.x + o.w / 2, o.y + 10, 8); }
  for (const z of enemies) if (z.x > S.fx && z.x < S.fx2 && z.y < L.TOP + S.fy) z.dead = true;
  Music.boss = true; banner('HOLD OUT', `The door opens in ${S.hold} seconds`); SFX.roar(); addShake(10); vibrate(60);
  hintMsg('Stand next to a broken barricade to repair it 🔨');
}
function openSafe() {
  G.slowmo = 50; G.focus = player ? { x: player.x, y: player.y } : null;
  G.phase = 'enter'; G.enterT = 0; G.autoIn = false; Music.boss = false; banner('GET INSIDE!', 'The door is open'); SFX.heal(); vibrate([40, 40, 40]);
  for (const z of enemies) if (!z.dead && dist(z, player) < 260) { z.stun = 120; }
}
function hintMsg(t) { if (cleanOn()) return; const h = $('hint'); h.textContent = t; h.classList.remove('hidden'); h.style.opacity = 1; G.hintT = 330; }
function damageBarricade(o, dmg) {
  if (o.broken) return; cue(o.x + o.w / 2, o.y + o.d / 2, '🚧', 'bar'); o.hp -= dmg; o.flash = 6; SFX.hit(); for (let i = 0; i < 4; i++) part({ x: o.x + rand(0, o.w), y: o.y + rand(0, o.d), z: 20, vx: rand(-2, 2), vy: rand(-2, 2), vz: rand(2, 4), life: 40, size: rand(2, 4), color: '#7a5530', kind: 'chunk', rot: rand(0, 6), vr: 0.3, g: 0.4 });
  if (o.hp <= 0) { o.hp = 0; o.broken = true; SFX.explode(); addShake(6); addText('BARRICADE DOWN!', o.x + o.w / 2, o.y - 30, '#ff6644', 16, 60); for (let i = 0; i < 10; i++) part({ x: o.x + rand(0, o.w), y: o.y + rand(0, o.d), z: 20, vx: rand(-3, 3), vy: rand(-3, 3), vz: rand(3, 6), life: 70, size: rand(3, 7), color: '#6a4a2a', kind: 'chunk', rot: rand(0, 6), vr: 0.3, g: 0.4 }); }
}
