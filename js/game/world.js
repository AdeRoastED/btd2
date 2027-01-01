'use strict';
/* ---------- 5. WORLD ---------- */
const gatesOf = L => L.plan && L.plan.roadblock ? TUNE.gates.at.map(f => Math.round(L.ARENA * f)) : [];
function buildLevel() {
  const L = G.L, R = rng(L.seed || (1337 + Math.floor(Math.random() * 3)));
  buildings = []; doors = []; obstacles = []; oils = []; traps = []; gases = []; warns = [];
  const add = o => obstacles.push(o), free = (x, y, w, d) => !obstacles.some(o => x < o.x + o.w + 40 && x + w + 40 > o.x && y < o.y + o.d + 34 && y + d + 34 > o.y);
  if (L.theme !== 'streets') buildThemed(L, R, add, free); else {
  const cols = ['#2a1e2e', '#24202c', '#2e2224', '#1e2228', '#2a2420', '#202a2a'];
  const signs = L.ch === 'highway' ? [['MOTEL', '#ff3355'], ['GAS', '#ffcc33'], ['DINER', '#ff8833'], ['TIRES', '#55ccff'], ['EXIT 12', '#33ff88'], ['OPEN 24H', '#ff55dd']] : L.ch === 'snow' ? [['SKI RENTAL', '#55ccff'], ['LODGE', '#ffcc33'], ['HOT COCOA', '#ff8833'], ['LIFT 3', '#33ff88'], ['FONDUE', '#ff3355'], ['SAUNA', '#ff55dd']] : L.ch === 'army' ? [['BARRACKS', '#88ff55'], ['MESS HALL', '#ffcc33'], ['ARMORY', '#ff3355'], ['MEDIC', '#55ccff'], ['HANGAR 2', '#88ff55'], ['NO ENTRY', '#ff3355']] : L.ch === 'harbor' ? [['FISH', '#55ccff'], ['BAIT', '#ffcc33'], ['DOCK 4', '#33ff88'], ['CANNERY', '#ff8833'], ['SEAFOOD', '#ff3355'], ['ICE', '#55ccff']] : L.ch === 'carnival' ? [['GAMES', '#ffcc33'], ['PRIZES', '#ff55dd'], ['TICKETS', '#ff3355'], ['FUN HOUSE', '#55ccff'], ['SNACKS', '#ff8833'], ['RIDES', '#33ff88']] : [['PHARMACY', '#33ff88'], ['HOTEL', '#ff3355'], ['BAR', '#ff55dd'], ['24/7', '#55ccff'], ['PAWN', '#ffcc33'], ['DINER', '#ff8833'], ['MOTEL', '#ff3355']];
  let x = -120;
  while (x < L.W + 200) {
    const w = 210 + Math.floor(R() * 170), h = 210 + R() * 150;
    const b = { x, w, h, col: cols[Math.floor(R() * cols.length)], seed: R() * 1000, door: x + 40 + R() * (w - 110), sign: R() < 0.4 ? signs[Math.floor(R() * signs.length)] : null, lit: [] };
    const nC = Math.floor((w - 30) / 52), nR = Math.floor((h - 100) / 46), ac = []; for (let i = 0; i < 3; i++) if (R() < 0.5) ac.push(Math.floor(R() * nR) * 10 + Math.floor(R() * nC));
    b.f = { brick: R() < 0.65, ac, fe: R() < 0.35 && nC > 1 ? Math.floor(R() * nC) : null, shop: R() < 0.7, shopLit: R() < 0.4, grate: R() < 0.35 ? 0.3 + R() * 0.7 : 0, awn: R() < 0.45 ? ['#9a2a2a', '#2a6a4a', '#2a4a8a', '#8a6a2a'][Math.floor(R() * 4)] : null, graf: R() < 0.45 ? [['#ff3388', '#33ccff'], ['#ffcc33', '#ff5533'], ['#66ff66', '#aa55ff']][Math.floor(R() * 3)] : null, tank: R() < 0.25 };
    for (let r = 0; r < Math.floor((h - 100) / 46); r++) for (let c = 0; c < Math.floor((w - 30) / 52); c++) if (hash(b.seed + r * 7 + c) > 0.8) b.lit.push({ x: x + 22 + c * 52, y: L.TOP - h + 26 + r * 46 });
    buildings.push(b); if (x > 300 && x < L.W - 100) doors.push({ x: b.door + 17, y: L.TOP + 12 });
    x += w + (R() < 0.25 ? 30 + R() * 30 : 0);
  }
  const add = o => obstacles.push(o);
  for (let lx = 260; lx < L.W; lx += 420) { const posters = [null, null, '#c8a040', '#a03030', '#3a6aa0']; add({ type: 'lamp', x: lx - 5, y: L.TOP + 26, w: 10, d: 10, h: 150, on: R() > 0.15, poster: posters[Math.floor(R() * 5)] }); add({ type: 'lamp', x: lx + 205, y: L.BOT - 34, w: 10, d: 10, h: 150, on: R() > 0.15, poster: posters[Math.floor(R() * 5)] }); }
  const carCols = ['#7a2a2a', '#2a4a6a', '#5a5a5a', '#c0a040', '#2a5a3a', '#8a8a90', '#4a2a5a'];
  const free = (x, y, w, d) => !obstacles.some(o => x < o.x + o.w + 40 && x + w + 40 > o.x && y < o.y + o.d + 34 && y + d + 34 > o.y);
  for (let cx = 620; cx < L.ARENA - 260; cx += 230 + R() * 240) {
    const y = L.ROAD[0] + 16 + R() * (L.ROAD[1] - L.ROAD[0] - 92);
    if (free(cx, y, 130, 58)) { const burning = R() < 0.2; add({ type: 'car', x: cx, y, w: 130, d: 58, h: 44, col: carCols[Math.floor(R() * carCols.length)], burning, hazard: !burning && R() < 0.3, crack: R() < 0.4 }); }
  }
  for (let i = 0; i < 70; i++) {
    const px = 520 + R() * (L.ARENA - 700), r = R();
    let o;
    if (r < 0.25) o = { type: 'barrier', x: px, y: L.TOP + 70 + R() * (L.BOT - L.TOP - 160), w: 90, d: 22, h: 24 };
    else if (r < 0.4) o = { type: 'dumpster', x: px, y: R() < 0.5 ? L.TOP + 40 : L.BOT - 80, w: 74, d: 40, h: 36 };
    else if (r < 0.62) o = { type: 'barrel', x: px, y: L.TOP + 50 + R() * (L.BOT - L.TOP - 110), w: 26, d: 20, h: 32, hp: 3 };
    else if (r < 0.82) o = { type: 'crate', x: px, y: L.TOP + 50 + R() * (L.BOT - L.TOP - 110), w: 34, d: 30, h: 32, hp: 4 };
    else { const oy = L.ROAD[0] + 20 + R() * (L.ROAD[1] - L.ROAD[0] - 60); if (free(px, oy - 20, 120, 40)) oils.push({ x: px + 60, y: oy, rx: 60 + R() * 30, ry: 22 + R() * 10 }); continue; }
    if (free(o.x, o.y, o.w, o.d)) add(o);
  }
  // boss plaza: cover, barrels, burning wrecks
  const A0 = L.plan.boss ? L.ARENA : -99999;
  add({ type: 'barrier', x: A0 + 300, y: 400, w: 90, d: 22, h: 24 }); add({ type: 'barrier', x: A0 + 300, y: 690, w: 90, d: 22, h: 24 });
  add({ type: 'barrier', x: A0 + 820, y: 400, w: 90, d: 22, h: 24 }); add({ type: 'barrier', x: A0 + 820, y: 690, w: 90, d: 22, h: 24 });
  add({ type: 'car', x: A0 + 1080, y: L.TOP + 40, w: 130, d: 58, h: 44, col: '#5a5a5a', burning: true }); add({ type: 'car', x: A0 + 560, y: L.BOT - 120, w: 130, d: 58, h: 44, col: '#7a2a2a', burning: true });
  add({ type: 'barrel', x: A0 + 520, y: 520, w: 26, d: 20, h: 32, hp: 3 }); add({ type: 'barrel', x: A0 + 980, y: 560, w: 26, d: 20, h: 32, hp: 3 }); add({ type: 'barrel', x: A0 + 200, y: 560, w: 26, d: 20, h: 32, hp: 3 });
  oils.push({ x: A0 + 700, y: 540, rx: 80, ry: 26 });
  }
  obstacles = obstacles.filter(o => o.x > 460 || o.type === 'lamp');
  const P = L.plan;
  for (const [gi, RB] of gatesOf(L).entries()) {
    { obstacles = obstacles.filter(o => o.type === 'lamp' || o.x + o.w < RB - 230 || o.x > RB + 80);
    oils = oils.filter(o => Math.abs(o.x - RB) > 260);
    traps = traps.filter(t => Math.abs(t.x - RB) > 260);
    for (let y = L.TOP; y < L.BOT; y += 86) add({ type: 'barrier', x: RB, y, w: 26, d: 86, h: 30, rb: gi + 1, vert: true, style: L.theme });
    if (L.theme === 'streets') { add({ type: 'car', x: RB - 190, y: L.ROAD[0] + 26, w: 130, d: 58, h: 44, col: '#1c1e2a', police: true, rb: gi + 1 }); add({ type: 'car', x: RB - 170, y: L.ROAD[1] - 96, w: 130, d: 58, h: 44, col: '#1c1e2a', police: true, rb: gi + 1 }); }
    else if (L.theme === 'metro') { add({ type: 'vending', x: RB - 160, y: L.TOP + 26, w: 44, d: 30, h: 66, seed: 0.4, rb: gi + 1 }); add({ type: 'bench', x: RB - 200, y: L.ROAD[1] - 60, w: 86, d: 20, h: 20, rb: gi + 1 }); }
    else if (L.theme === 'lab') { add({ type: 'server', x: RB - 150, y: L.ROAD[0] + 30, w: 50, d: 34, h: 74, seed: 0.2, rb: gi + 1 }); add({ type: 'server', x: RB - 150, y: L.ROAD[1] - 80, w: 50, d: 34, h: 74, seed: 0.7, rb: gi + 1 }); }
    else { add({ type: 'brazier', x: RB - 120, y: L.ROAD[0] + 20, w: 24, d: 24, h: 40, rb: gi + 1 }); add({ type: 'brazier', x: RB - 120, y: L.ROAD[1] - 40, w: 24, d: 24, h: 40, rb: gi + 1 }); }
  } }
  if (P.boss) add({ type: 'gate', x: L.ARENA_R, y: L.TOP, w: 26, d: L.BOT - L.TOP, h: 70, gateR: true });
  if (P.safe) {
    const S = P.safe; obstacles = obstacles.filter(o => o.type === 'lamp' ? !(o.x > S.fx - 30 && o.x < S.fx2 + 30 && o.y < L.TOP + S.fy + 20) : (o.x + o.w < S.x0 - 40 || o.x > L.W) || o.gateR);
    oils = oils.filter(o => o.x < S.x0 - 100);
    const bar = (x, y, w, d, gap) => add({ type: 'barricade', sh: true, x, y, w, d, h: 30, hp: 75, max: 75, lvl: 0, broken: !!gap, gap: !!gap, flash: 0 });
    for (let y = L.TOP + 4; y < L.TOP + S.fy; y += 74) { bar(S.fx, y, 22, Math.min(74, L.TOP + S.fy - y)); bar(S.fx2 - 22, y, 22, Math.min(74, L.TOP + S.fy - y)); }
    const segW = (S.fx2 - S.fx) / 4; for (let i = 0; i < 4; i++) { bar(S.fx + i * segW, L.TOP + S.fy, segW, 22, i === 1); if (i === 1) obstacles[obstacles.length - 1].gate = true; }
    if (L.theme === 'streets') add({ type: 'car', x: S.x0 - 80, y: L.ROAD[1] - 90, w: 130, d: 58, h: 44, col: '#4a4a4a', burning: true }); else traps = traps.filter(t => t.x < S.x0 - 80);
    add({ type: 'barrel', style: L.theme, x: S.x0 + 40, y: L.ROAD[0] + 60, w: 26, d: 20, h: 32, hp: 3 }); add({ type: 'barrel', style: L.theme, x: S.fx2 + 50, y: L.ROAD[1] - 30, w: 26, d: 20, h: 32, hp: 3 });
    const sb = buildings.find(b => b.x < S.door - 20 && b.x + b.w > S.door + 30);
    if (sb) { sb.safe = true; sb.door = S.door - 20; sb.sign = null; sb.f.awn = null; sb.f.shop = false; sb.f.graf = null; sb.f.fe = null; }
    doors = doors.filter(d => d.x < S.fx - 40 || d.x > S.fx2 + 40);
  }
  if (L.base) {
    const F = L.fort, T = L.TOP; obstacles = obstacles.filter(o => o.type === 'lamp' ? !(o.x > F.x1 - 30 && o.x < F.x2 + 30 && o.y < F.y2 + 20) : !(o.x + o.w > F.x1 - 60 && o.x < F.x2 + 60 && o.y < F.y2 + 60));
    oils = oils.filter(o => o.x < F.x1 - 100 || o.x > F.x2 + 100);
    const bar = (x, y, w, d) => add({ type: 'barricade', x, y, w, d, h: 30, hp: wallHp(), max: wallHp(), broken: false, flash: 0, lvl: Save.base.walls });
    for (let y = T + 4; y < F.y2; y += 78) { bar(F.x1, y, 22, Math.min(78, F.y2 - y)); bar(F.x2 - 22, y, 22, Math.min(78, F.y2 - y)); }
    const sw = (F.x2 - F.x1) / 5; for (let i = 0; i < 5; i++) { bar(F.x1 + i * sw, F.y2, sw, 22); if (i === 2) obstacles[obstacles.length - 1].gate = true; }
    add({ type: 'core', x: (F.x1 + F.x2) / 2 - 28, y: T + 60, w: 56, d: 34, h: 40, hp: 520, max: 520, flash: 0 });
    if (Lab('mg')) add({ type: 'turret', heavy: true, x: (F.x1 + F.x2) / 2 - 16, y: T + 150, w: 32, d: 26, h: 30, ang: Math.PI / 2, cd: 0, flash: 0 });
    const tp = [[F.x1 + 30, T + 30], [F.x2 - 54, T + 30], [F.x1 + 30, F.y2 - 40], [F.x2 - 54, F.y2 - 40], [(F.x1 + F.x2) / 2 - 12, F.y2 - 50]];
    for (let i = 0; i < Math.min(5, 1 + Save.base.turret); i++) add({ type: 'turret', x: tp[i][0], y: tp[i][1], w: 24, d: 22, h: 26, ang: -Math.PI / 2, cd: i * 7, flash: 0 });
    const hb = buildings.find(b => b.x < (F.x1 + F.x2) / 2 - 40 && b.x + b.w > (F.x1 + F.x2) / 2 + 40); if (hb) { hb.hide = true; hb.sign = ['HIDEOUT', '#33ff88']; hb.f.awn = '#2a6a4a'; hb.f.shop = true; hb.f.shopLit = true; hb.f.grate = 0; hb.f.graf = null; }
    doors = doors.filter(d => d.x < F.x1 - 40 || d.x > F.x2 + 40);
  }
  if (false && L.plan.safe && Lab('mg')) { const S = L.plan.safe; add({ type: 'turret', heavy: true, x: (S.fx + S.fx2) / 2 - 16, y: L.TOP + S.fy - 70, w: 32, d: 26, h: 30, ang: -Math.PI / 2, cd: 0, flash: 0 }); }
  if (false && L.plan.safe && Save.base.turret > 0) { const S = L.plan.safe; add({ type: 'turret', x: S.fx + 30, y: L.TOP + S.fy - 40, w: 24, d: 22, h: 26, ang: -Math.PI / 2, cd: 0, flash: 0 }); add({ type: 'turret', x: S.fx2 - 54, y: L.TOP + S.fy - 40, w: 24, d: 22, h: 26, ang: -Math.PI / 2, cd: 6, flash: 0 }); }
  manholes = []; if (L.theme === 'streets') for (let s2 = 0; s2 * 400 < L.W; s2++) { const h = hash(s2 * 3.1); if (h > 0.5) manholes.push({ x: s2 * 400 + h * 300, y: L.ROAD[0] + 40 + hash(s2 * 7.7) * (L.ROAD[1] - L.ROAD[0] - 80) }); }
  puddles = []; litter = [];
  for (let i = 0; i < (L.theme === 'streets' ? 46 : L.theme === 'metro' ? 26 : 0); i++) { const px = 200 + R() * (L.W - 300), py = L.TOP + 30 + R() * (L.BOT - L.TOP - 70); if (!obstacles.some(o => pointInBox(px, py, { x: o.x - 30, y: o.y - 10, w: o.w + 60, d: o.d + 20 }))) puddles.push({ x: px, y: py, rx: 22 + R() * 45, ry: 8 + R() * 12 }); }
  const lt = { streets: ['paper', 'paper', 'paper', 'can', 'leaves', 'weed', 'weed', 'skid', 'tire', 'bag'], metro: ['paper', 'paper', 'can', 'bag', 'paper', 'leaves'], lab: ['paper', 'paper', 'glass', 'glass', 'can'], crypt: ['bones', 'bones', 'skull', 'leaves', 'bones'] }[L.theme];
  for (let i = 0; i < 260; i++) { const t = lt[Math.floor(R() * lt.length)], lx = R() * L.W; let ly = t === 'skid' ? L.ROAD[0] + 30 + R() * (L.ROAD[1] - L.ROAD[0] - 80) : t === 'weed' ? (R() < 0.5 ? L.ROAD[0] - 2 : L.TOP + 4) : t === 'bag' ? L.TOP + 18 + R() * 8 : L.TOP + 20 + R() * (L.BOT - L.TOP - 40);
    litter.push({ t, x: lx, y: ly, a: R() * 6 - 3, c: ['#a03030', '#c0c0c0', '#3060a0', '#5a4a2a', '#6a5a20'][Math.floor(R() * 5)] }); }
  for (const b of buildings) b.cv = null;
}
// circle vs boxes; returns true if pushed
function pushOut(e, solidOnly) {
  let hitAny = false; e.hitObs = null;
  for (const o of obstacles) {
    if (o.broken) continue;
    if ((o.gate || o.type === 'turret') && (e === player || e === buddy)) continue; // v70.10: the gate opens for heroes only; heroes also squeeze past turrets, so no corner traps them
    if (o.gate && e.slip === o) continue; // v70.11: a few zombies slip in while the gate is open
    if (o.x > e.x + e.r + 4 || o.x + o.w < e.x - e.r - 4 || o.y > e.y + e.r + 4 || o.y + o.d < e.y - e.r - 4) continue;
    const cx = clamp(e.x, o.x, o.x + o.w), cy = clamp(e.y, o.y, o.y + o.d), dx = e.x - cx, dy = e.y - cy, d2 = dx * dx + dy * dy;
    if (d2 >= e.r * e.r) continue;
    hitAny = true; if (o.type === 'barricade') e.hitObs = o;
    if (d2 < 1e-6) { const l = e.x - o.x, r = o.x + o.w - e.x, t = e.y - o.y, b = o.y + o.d - e.y, m = Math.min(l, r, t, b); if (m === l) e.x = o.x - e.r; else if (m === r) e.x = o.x + o.w + e.r; else if (m === t) e.y = o.y - e.r; else e.y = o.y + o.d + e.r; }
    else { const d = Math.sqrt(d2); e.x = cx + dx / d * e.r; e.y = cy + dy / d * e.r; }
  }
  const L = G.L; const minX = G.minX + e.r, maxX = G.maxX - e.r;
  if (e.x < minX) { e.x = minX; hitAny = true; } if (e.x > maxX) { e.x = maxX; hitAny = true; }
  if (e.y < L.TOP + 12) { e.y = L.TOP + 12; hitAny = true; } if (e.y > L.BOT - 32) { e.y = L.BOT - 32; hitAny = true; }
  return hitAny;
}
const pointInBox = (x, y, o) => x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.d;
