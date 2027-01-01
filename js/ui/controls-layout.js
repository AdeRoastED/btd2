'use strict';
// ----- action-button layouts: 0 corner · 1 side column · 2 thumb arc · 3 custom (Cfg.cpos = {id:[fx,fy]} centres as screen fractions) -----
const BTN_IDS = ['bUlt', 'bSpc', 'bRoll', 'bFrost', 'bBud', 'bSwap'], BTN_BIG = { bUlt: 1, bSpc: 1, bRoll: 1 }, BTN_ICO = { bUlt: '☠', bSpc: '⚡', bRoll: '🌀', bFrost: '❄', bBud: '🤝', bSwap: '🔁' };
const btnSize = (id, s) => (BTN_BIG[id] ? 58 : 48) * s;
function safeIns() { const c = getComputedStyle($('saProbe')); return { t: parseFloat(c.paddingTop) || 0, r: parseFloat(c.paddingRight) || 0, b: parseFloat(c.paddingBottom) || 0, l: parseFloat(c.paddingLeft) || 0 }; }
function presetPos(mode, W, H, s, lefty, ins) {
  ins = ins || { t: 0, r: 0, b: 0, l: 0 }; const B = 58 * s, S = 48 * s, g = 8, P = {};
  if (mode === 0) { // top-right corner (left-handed: same block flipped to the bottom-left)
    const R = Math.max(10, ins.r), T = Math.max(8, ins.t), c3 = W - R - B / 2, c2 = c3 - B - g, c1 = c2 - B / 2 - g - S / 2, y1 = T + B / 2, y2 = y1 + B + g, y3 = y2 + B / 2 + g + S / 2;
    Object.assign(P, { bBud: [c1, y1], bSpc: [c2, y1], bUlt: [c3, y1], bFrost: [c2, y2], bRoll: [c3, y2], bSwap: [c3, y3] });
    if (lefty) for (const k in P) P[k] = [W - P[k][0] + (Math.max(12, ins.l) - R), H - P[k][1] - (Math.max(14, ins.b) - T)];
    return P;
  }
  if (mode === 1) { // side column on the edge, centred below the top bar
    const R = Math.max(10, ins.r), xo = W - R - B / 2, xi = xo - B / 2 - g - S / 2, h = 3 * B + 2 * g, top = Math.max(64, Math.min(H - h - 10, (64 + H) / 2 - h / 2));
    Object.assign(P, { bSpc: [xo, top + B / 2], bUlt: [xo, top + B * 1.5 + g], bRoll: [xo, top + B * 2.5 + g * 2], bBud: [xi, top + B / 2], bFrost: [xi, top + B * 1.5 + g], bSwap: [xi, top + B * 2.5 + g * 2] });
  } else { // thumb arc: ULT in the bottom corner, the rest on two rings around it (where the aim thumb rests)
    const cx = W - Math.max(10, ins.r) - B / 2 - 6, cy = H - Math.max(12, ins.b) - B / 2 - 6, R1 = B * 1.55, R2 = R1 + (B + S) / 2 + g, at = (r, d) => [cx + r * Math.cos(d * Math.PI / 180), Math.max(S / 2 + 4, cy + r * Math.sin(d * Math.PI / 180))];
    Object.assign(P, { bUlt: [cx, cy], bRoll: at(R1, 188), bSpc: at(R1, 250), bFrost: at(R2, 186), bBud: at(R2, 223), bSwap: at(R2, 260) });
  }
  if (lefty) for (const k in P) P[k] = [W - P[k][0], P[k][1]];
  return P;
}
function clampPos(P, W, H, s) { for (const k in P) { const h = btnSize(k, s) / 2 + 2; P[k] = [Math.max(h, Math.min(W - h, P[k][0])), Math.max(h, Math.min(H - h, P[k][1]))]; } return P; }
function layoutPos(W, H, s, ins) {
  const m = ctrlVal('lay');
  if (m === 3 && Cfg.cpos) { const P = presetPos(0, W, H, s, !!Cfg.lefty, ins); for (const k of BTN_IDS) if (Cfg.cpos[k]) P[k] = [Cfg.cpos[k][0] * W, Cfg.cpos[k][1] * H]; return clampPos(P, W, H, s); }
  return presetPos(m === 3 ? 0 : m, W, H, s, !!Cfg.lefty, ins);
}
function layoutBtns() {
  document.body.classList.add('lyAbs'); const s = Cfg.bsc || 1, P = layoutPos(innerWidth, innerHeight, s, safeIns());
  for (const id of BTN_IDS) { const el = $(id), z = btnSize(id, s); if (!el || !P[id]) continue; el.style.left = (P[id][0] - z / 2) + 'px'; el.style.top = (P[id][1] - z / 2) + 'px'; }
}
function drawCtrlPrev() {
  const box = $('pvIn'), pr = $('ctrlPrev'); if (!box || !pr) return; const pw = pr.clientWidth || 200, W = innerWidth || 740, H = innerHeight || 360, k = pw / W, ph = H * k, s = Cfg.bsc || 1, P = layoutPos(W, H, s);
  box.style.cssText = `position:absolute;left:0;top:50%;width:${pw}px;height:${ph}px;transform:translateY(-50%);border-top:1px solid #332;border-bottom:1px solid #332`;
  const L = Cfg.lefty ? 'AIM' : 'MOVE', R = Cfg.lefty ? 'MOVE' : 'AIM';
  box.innerHTML = `<div class="pvZone" style="left:0">${L}</div><div class="pvZone" style="right:0">${R}</div>` + BTN_IDS.map(id => { const z = btnSize(id, s) * k; return `<div class="pvB${id === 'bUlt' ? ' ult' : ''}" style="left:${P[id][0] * k - z / 2}px;top:${P[id][1] * k - z / 2}px;width:${z}px;height:${z}px;font-size:${z * 0.45}px">${BTN_ICO[id]}</div>`; }).join('');
}
function applyControls() {
  const b = document.body; b.classList.toggle('lefty', !!Cfg.lefty); b.style.setProperty('--bs', Cfg.bsc || 1); b.style.setProperty('--bop', Cfg.bopv || 1);
  for (let i = 0; i < 5; i++) b.classList.toggle('bth' + i, ctrlVal('bth') === i); RAD = [60, 46, 34][ctrlVal('sens')]; try { placeSticks(); layoutBtns(); drawCtrlPrev(); } catch (e) {}
}
const sliderTxt = (k, v) => Math.round(v * 100) + '%';
function openControls() {
  $('ctrlOpts').innerHTML = CTRL_OPTS.map(([k, n, opts, ds, mn, mx, st]) => `<div class="crow"><div class="cn">${n}${ds ? `<small>${ds}</small>` : ''}</div>` + (opts ? `<div class="cseg">${opts.map((o, i) => `<button class="${ctrlVal(k) === i ? 'on' : ''}" data-k="${k}" data-i="${i}">${o}</button>`).join('')}${k === 'lay' && ctrlVal('lay') === 3 ? '<button class="on" id="layEdit" style="border-color:#ffcc33;background:#3a2a00">✏ EDIT</button>' : ''}</div>`
    : `<div class="csl"><button data-sk="${k}" data-d="-1">−</button><input type="range" min="${mn}" max="${mx}" step="${st}" value="${Cfg[k]}" data-sk="${k}"><button data-sk="${k}" data-d="1">+</button><b id="sv_${k}">${sliderTxt(k, Cfg[k])}</b></div>`) + '</div>').join('');
  $('ctrlOpts').querySelectorAll('.cseg button[data-k]').forEach(b => b.onclick = () => { SFX.click(); const k = b.dataset.k, i = +b.dataset.i;
    if (k === 'lay' && i === 3) { if (ctrlVal('lay') !== 3) Cfg.layPrev = ctrlVal('lay'); Cfg.lay = 3; saveCfg(); applyControls(); openControls(); if (!Cfg.cpos) openLayEd(); return; }
    Cfg[k] = k === 'lefty' || k === 'cb' ? i === 1 : k === 'assist' ? i === 1 : i; saveCfg(); applyControls(); openControls(); });
  const ed = $('layEdit'); if (ed) ed.onclick = () => { SFX.click(); openLayEd(); };
  const setSl = (k, v) => { const o = CTRL_OPTS.find(x => x[0] === k); v = Math.round(Math.max(o[4], Math.min(o[5], v)) / o[6]) * o[6]; Cfg[k] = +v.toFixed(2); const r = $('ctrlOpts').querySelector(`input[data-sk="${k}"]`); if (r) r.value = Cfg[k]; $('sv_' + k).textContent = sliderTxt(k, Cfg[k]); applyControls(); };
  $('ctrlOpts').querySelectorAll('input[data-sk]').forEach(r => { r.oninput = () => setSl(r.dataset.sk, +r.value); r.onchange = () => saveCfg(); });
  $('ctrlOpts').querySelectorAll('.csl button').forEach(b => b.onclick = () => { SFX.click(); const k = b.dataset.sk, o = CTRL_OPTS.find(x => x[0] === k); setSl(k, Cfg[k] + o[6] * 2 * +b.dataset.d); saveCfg(); });
  showOnly('ctrlScreen'); drawCtrlPrev();
}
// ----- custom layout editor: drag each button, saved as screen fractions -----
let layE = null;
function openLayEd() {
  const W = innerWidth, H = innerHeight, s = Cfg.bsc || 1, ed = $('layEd'), P = layoutPos(W, H, s, safeIns());
  ed.querySelectorAll('.abtn').forEach(x => x.remove()); layE = { P };
  $('layZL').textContent = Cfg.lefty ? 'AIM' : 'MOVE'; $('layZR').textContent = Cfg.lefty ? 'MOVE' : 'AIM';
  const place = id => { const el = layE.el[id], z = btnSize(id, s); el.style.left = (layE.P[id][0] - z / 2) + 'px'; el.style.top = (layE.P[id][1] - z / 2) + 'px'; };
  layE.el = {}; layE.place = place;
  for (const id of BTN_IDS) { const el = document.createElement('div'), z = btnSize(id, s); el.className = 'abtn' + (id === 'bUlt' ? ' ult' : ''); el.style.cssText = `width:${z}px!important;height:${z}px!important;font-size:${z * 0.42}px`; el.innerHTML = BTN_ICO[id]; el.style.setProperty('width', z + 'px', 'important'); el.style.setProperty('height', z + 'px', 'important'); el.style.setProperty('font-size', (z * 0.42) + 'px', 'important');
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (_) {} layE.drag = { id, dx: layE.P[id][0] - e.clientX, dy: layE.P[id][1] - e.clientY }; el.classList.add('drag'); SFX.click(); });
    el.addEventListener('pointermove', e => { const d = layE && layE.drag; if (!d || d.id !== id) return; layE.P[id] = [e.clientX + d.dx, e.clientY + d.dy]; clampPos(layE.P, innerWidth, innerHeight, s); place(id); });
    const up = () => { if (layE && layE.drag && layE.drag.id === id) { layE.drag = null; el.classList.remove('drag'); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    layE.el[id] = el; ed.appendChild(el); place(id); }
  ed.classList.remove('hidden');
}
function closeLayEd(save) {
  if (!layE) return; const W = innerWidth, H = innerHeight;
  if (save) { Cfg.cpos = {}; for (const id of BTN_IDS) Cfg.cpos[id] = [+(layE.P[id][0] / W).toFixed(4), +(layE.P[id][1] / H).toFixed(4)]; Cfg.lay = 3; SFX.heal(); }
  else if (!Cfg.cpos) Cfg.lay = Cfg.layPrev || 0;
  saveCfg(); layE = null; $('layEd').classList.add('hidden'); applyControls(); if (!$('ctrlScreen').classList.contains('hidden')) openControls();
}
$('laySave').onclick = () => { A.init(); closeLayEd(true); }; $('layCancel').onclick = () => { SFX.click(); closeLayEd(false); };
$('layReset').onclick = () => { SFX.click(); if (!layE) return; const s = Cfg.bsc || 1; layE.P = presetPos(0, innerWidth, innerHeight, s, !!Cfg.lefty, safeIns()); for (const id of BTN_IDS) layE.place(id); };
const KM_W = 48, KM_H = 6;
const KM_MS = [
  [100, '🩸', '150 blood', 150, ''], [500, '💰', '+5% blood on this map', 300, 'blood'], [1500, '🃏', 'Start runs here with a free upgrade card', 800, 'card'],
  [5000, '🔪', '+10% damage on this map', 2000, 'dmg'], [15000, '🏆', 'Golden map · Legend of the area', 6000, 'gold']
];
const kmClaimed = li => ((Save.kms || {})[li]) || 0;
const kmPerk = (li, id) => KM_MS.findIndex(m => m[4] === id) < kmClaimed(li);
let kmSel = 0;
function openKillMap(li) {
  if (li !== undefined) kmSel = li; const L = LEVELS[kmSel], tot = (Save.lk || {})[kmSel] || 0, cl = kmClaimed(kmSel);
  $('kmTabs').innerHTML = LEVELS.map((q, i) => `<button class="${i === kmSel ? 'on' : ''}" data-i="${i}">${i + 1}. ${q.name.replace('The ', '').replace("Necromancer's ", '')}<small>☠ ${((Save.lk || {})[i] || 0).toLocaleString()}</small></button>`).join('');
  $('kmTabs').querySelectorAll('button').forEach(b => b.onclick = () => { SFX.click(); openKillMap(+b.dataset.i); });
  $('kmInfo').innerHTML = `<b>☠ ${tot.toLocaleString()}</b> zombies killed in ${L.name}`;
  $('kmMiles').innerHTML = KM_MS.map((m, i) => { const done = i < cl, ready = !done && tot >= m[0] && i === cl; return `<div class="kmm${done ? ' done' : ready ? ' ready' : ''}" data-i="${i}"><span>${m[1]}</span><b>${m[0].toLocaleString()}</b><p>${m[2]}${m[3] && m[4] ? ' + ' + m[3] + ' 🩸' : ''}</p><i>${done ? '✓ CLAIMED' : ready ? 'TAP TO CLAIM' : Math.min(tot, m[0]).toLocaleString() + '/' + m[0].toLocaleString()}</i></div>`; }).join('');
  $('kmMiles').querySelectorAll('.kmm.ready').forEach(el => el.onclick = () => { const m = KM_MS[+el.dataset.i]; Save.kms = Save.kms || {}; Save.kms[kmSel] = cl + 1; Save.blood += m[3]; saveGame(); refreshMenu(); SFX.heal(); banner(m[1] + ' ' + LEVELS[kmSel].name.toUpperCase(), '+' + m[3] + ' 🩸 · ' + m[2]); openKillMap(); });
  showOnly('kmScreen'); drawKillMap();
}
function drawKillMap() {
  const cv = $('kmCv'), r = cv.getBoundingClientRect(), W = Math.round(r.width * DPR), H = Math.round(r.height * DPR); if (!W || !H) return; cv.width = W; cv.height = H;
  const c = cv.getContext('2d'), L = LEVELS[kmSel], th = L.theme, km = (Save.kmap || {})[kmSel] || [], gold = kmPerk(kmSel, 'gold');
  const bg = { streets: ['#1c1820', '#2a2428'], metro: ['#141c1e', '#22302e'], lab: ['#141e18', '#1e2e24'], crypt: ['#18121e', '#261c2e'] }[th] || ['#1c1820', '#2a2428'];
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const top = H * 0.18, bot = H * 0.94, sx = W / L.W;
  for (let i = 0; i < 60; i++) { const bw = (60 + hash(i + kmSel * 9) * 140) * sx, bx = hash(i * 7 + kmSel) * W, bh = top * (0.4 + hash(i * 3) * 0.6); c.fillStyle = gold ? '#4a3a10' : 'rgba(0,0,0,0.45)'; c.fillRect(bx, top - bh, bw, bh); }
  c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(0, top, W, bot - top); c.strokeStyle = 'rgba(255,220,120,0.25)'; c.setLineDash([10 * DPR, 10 * DPR]); c.lineWidth = 2 * DPR; c.beginPath(); c.moveTo(0, (top + bot) / 2); c.lineTo(W, (top + bot) / 2); c.stroke(); c.setLineDash([]);
  const mark = (x, col, label) => { const X = x * sx; c.strokeStyle = col; c.lineWidth = 2 * DPR; c.beginPath(); c.moveTo(X, top); c.lineTo(X, bot); c.stroke(); c.fillStyle = col; c.font = `bold ${10 * DPR}px Barlow, sans-serif`; c.fillText(label, X + 4 * DPR, top + 12 * DPR); };
  if (L.plan.roadblock) mark(L.plan.roadblock, 'rgba(255,200,60,0.7)', '🚧 ROADBLOCK'); mark(L.ARENA, 'rgba(255,60,60,0.7)', '👑 BOSS'); if (L.plan.safe) mark(L.plan.safe.door, 'rgba(80,255,120,0.8)', '🏠 SAFE');
  c.fillStyle = 'rgba(255,255,255,0.7)'; c.font = `bold ${10 * DPR}px Barlow, sans-serif`; c.fillText('▶ START', 6 * DPR, bot - 6 * DPR);
  const mx = Math.max(1, ...km), bw = W / KM_W, bh = (bot - top) / KM_H;
  c.globalCompositeOperation = 'lighter';
  for (let y = 0; y < KM_H; y++) for (let x = 0; x < KM_W; x++) { const n = km[y * KM_W + x] || 0; if (!n) continue; const k = Math.log(1 + n) / Math.log(1 + mx), cx = (x + 0.5) * bw, cy = top + (y + 0.5) * bh, rr = Math.max(bw, bh) * (0.5 + k * 0.9);
    const gg = c.createRadialGradient(cx, cy, 0, cx, cy, rr); gg.addColorStop(0, `rgba(${gold ? '255,200,60' : '220,20,30'},${0.25 + k * 0.6})`); gg.addColorStop(1, 'rgba(120,0,0,0)'); c.fillStyle = gg; c.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
  c.globalCompositeOperation = 'source-over';
  for (let y = 0; y < KM_H; y++) for (let x = 0; x < KM_W; x++) { const n = km[y * KM_W + x] || 0; if (n < mx * 0.6 || n < 20) continue; c.font = `${12 * DPR}px sans-serif`; c.fillText('💀', (x + 0.2) * bw, top + (y + 0.7) * bh); }
  if (!km.length) { c.fillStyle = 'rgba(255,255,255,0.5)'; c.font = `bold ${14 * DPR}px Barlow, sans-serif`; c.textAlign = 'center'; c.fillText('No kills here yet. Go paint this map red.', W / 2, (top + bot) / 2); c.textAlign = 'left'; }
}
const DAY = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000), WEEK = () => Math.floor((DAY() + 3) / 7);
const W_RULES = [
  ['elite', '💀', 'All Elite', 'Every single zombie is an elite.'], ['speed', '⚡', 'Fast Forward', 'Zombies are 50% faster. So are you, a bit.'], ['dark', '🔦', 'Lights Out', 'Total blackout. Trust your flashlight.'],
  ['glass', '🗡️', 'Glass Cannon', 'You deal double damage. You take double damage.'], ['horde', '🧟', 'Twice the Horde', 'Twice as many zombies.'], ['swarm', '🐜', 'The Swarm', 'Tiny, weak, fast zombies. Thousands of them.']
];
const wRule = () => W_RULES[WEEK() % W_RULES.length];
/* v42: DAILY CHALLENGE - one cleared stage per day with a twist (W_RULES), free (no food), reward once a day */
const DC_REW = { blood: 300, food: 2 };
function dcToday() { const d = DAY(), open = LEVELS.map((L, i) => i).filter(i => LEVELS[i].ready && chapterOpen(i) && (Save.subs[i] || 0) > 0);
  const li = open.length ? open[d % open.length] : 0, done = Math.min(LAST, Math.max(1, Save.subs[li] || 0)), sub = Math.min(LAST - 1, Math.floor(hash(d * 31 + 5) * done)), rule = W_RULES[(d * 5 + 2) % W_RULES.length];
  return { li, sub, rule, done: Save.dcDay === d }; }
/* v42: ZOMBIE OF THE DAY - one zombie type drops double blood today */
const ZOD_TYPES = ['shambler', 'sprinter', 'puker', 'armored', 'bloater', 'scrambler', 'spiker', 'ghoul', 'riot', 'brute', 'conductor', 'splitter', 'mourner'];
const zodToday = () => ZOD_TYPES[(DAY() * 7 + 3) % ZOD_TYPES.length];
const zodName = t => ({ shambler: 'Shambler', sprinter: 'Sprinter', puker: 'Puker', armored: 'Armored', bloater: 'Bloater', scrambler: 'Scrambler', spiker: 'Spiker', ghoul: 'Ghoul', riot: 'Riot', brute: 'Brute', conductor: 'Conductor', splitter: 'Splitter', mourner: 'Mourner' })[t] || t;
/* v41: 10 daily missions. 'hero' (today's hero) and 'raid' are always in; 8 more from the pool. Some give food. Bonus for all 10. */
const SUB_NM = k => STAGES.filter(S => S.k === k).map(S => S.icon + ' ' + S.name).join(' / ');
const MTPL = [
  ['kill', d => { const n = [120, 200, 300][d % 3]; return { desc: `Kill ${n} zombies`, goal: n }; }],
  ['ktype', d => { const t = ['sprinter', 'shambler', 'puker', 'armored'][d % 4], n = { sprinter: 40, shambler: 80, puker: 15, armored: 15 }[t]; return { desc: `Kill ${n} ${t}s`, goal: n, t }; }],
  ['elite', d => ({ desc: `Kill ${5 + d % 6} elite zombies`, goal: 5 + d % 6 })],
  ['sub', d => { const k = d % 4; return { desc: `Clear a ${SUB_NM(k)} stage`, goal: 1, k, go: 'levels' }; }],
  ['blood', d => ({ desc: `Collect ${[300, 450, 600][d % 3]} blood`, goal: [300, 450, 600][d % 3] })],
  ['rescue', () => ({ desc: 'Rescue a survivor (📦 Supply stages)', goal: 1, go: 'levels' })],
  ['boss', () => ({ desc: 'Defeat any boss', goal: 1, go: 'levels' })],
  ['cards', () => ({ desc: 'Pick 6 upgrade cards', goal: 6 })],
  ['noult', () => ({ desc: 'Clear a level without the ULTIMATE', goal: 1, food: 1, go: 'levels' })],
  ['noroll', () => ({ desc: 'Clear a level without rolling', goal: 1, food: 1, go: 'levels' })],
  ['nospc', () => ({ desc: 'Clear a level without the SPECIAL', goal: 1, go: 'levels' })],
  ['combo', () => ({ desc: 'Reach a x20 combo', goal: 1 })],
  ['frost', () => ({ desc: 'Throw 3 frost bombs ❄', goal: 3 })],
  ['train', () => ({ desc: 'Finish a Training session', goal: 1, go: 'train' })],
  ['cook', () => ({ desc: 'Cook a meal in the kitchen', goal: 1, go: 'cook', need: () => !!Save.kitchen })],
  ['tag', () => ({ desc: 'Find a hidden 🎸 Leo tag', goal: 1, need: () => Object.keys(Save.tags || {}).filter(k => !k.startsWith('all')).length < LEVELS.length * 3 })],
  ['mart', () => ({ desc: 'Visit Gary\'s 🏪 Mini-Mart in a level', goal: 1, go: 'levels', need: () => stagesDone(3) })]
];
const M_FIXED = {
  hero: d => { const hs = [...HERO_ORDER, ...(Save.leo ? ['leo'] : [])], h = hs[d % hs.length]; return { type: 'clear', desc: `Today's hero: clear a level with ${HEROES[h].name}`, goal: 1, h, food: 1, go: 'hero' }; },
  raid: () => ({ type: 'raid', desc: 'Survive a defence raid in the Hideout', goal: 1, food: 1, go: 'raid' })
};
const DM_N = 10, DM_ALL = { blood: 500, food: 2 };
function dailyMissions() {
  const d = DAY(); if (Save.dm && Save.dm.day === d && Save.dm.v === 2) return Save.dm.list;
  const list = [Object.assign({ prog: 0, claimed: false }, M_FIXED.hero(d)), Object.assign({ prog: 0, claimed: false }, M_FIXED.raid(d))];
  const used = new Set(); let k = 0;
  while (list.length < DM_N && k < 200) { const idx = Math.floor(hash(d * 13 + k * 7) * MTPL.length); k++; if (used.has(idx)) continue; used.add(idx); const T = MTPL[idx], m = T[1](Math.floor(hash(d + k) * 1000)); if (m.need && !m.need()) continue; delete m.need; list.push(Object.assign({ type: T[0], prog: 0, claimed: false }, m)); }
  list.forEach((m, i) => m.rew = 40 + i * 8);
  Save.dm = { day: d, v: 2, list, all: false }; saveGame(); return list;
}
function missionGo(m) {
  if (m.go === 'raid') { openBase(); setTimeout(() => { try { $('defBtn').click(); } catch (e) { } }, 250); return; }
  if (m.go === 'train') { openBase(); setTimeout(() => { try { openRoom('range'); } catch (e) { } }, 250); return; }
  if (m.go === 'cook') { openBase(); setTimeout(() => { try { openRoom('kitchen'); } catch (e) { } }, 250); return; }
  if (m.go === 'hero') { Save.lastHero = m.h; G.hero = m.h; saveGame(); }
  G.lvTab = 0; openLevels();
}
function missionEvent(type, data = {}) {
  if (!Save.dm || Save.dm.day !== DAY()) dailyMissions(); let changed = false;
  for (const m of Save.dm.list) { if (m.claimed || m.prog >= m.goal) continue; let inc = 0;
    if (type === 'kill') { if (m.type === 'kill') inc = 1; if (m.type === 'ktype' && data.t === m.t) inc = 1; if (m.type === 'elite' && data.elite) inc = 1; }
    if (type === 'clear') { if (m.type === 'clear' && data.h === m.h) inc = 1; if (m.type === 'sub' && data.sub === m.k) inc = 1; if (m.type === 'noult' && !data.ult) inc = 1; if (m.type === 'noroll' && !data.roll) inc = 1; if (m.type === 'nospc' && !data.spc) inc = 1; }
    if (type === m.type && ['blood', 'rescue', 'boss', 'cards', 'combo', 'frost', 'train', 'cook', 'tag', 'raid', 'mart'].includes(type)) inc = data.n || 1;
    if (inc) { m.prog = Math.min(m.goal, m.prog + inc); changed = true; if (m.prog >= m.goal && player) addText('🎯 MISSION DONE!', player.x, player.y - 96, '#ffcc33', 16, 90); } }
  if (type === 'kill' || type === 'clear') { Save.sxp = (Save.sxp || 0) + (type === 'kill' ? 1 : 50); }
  return changed;
}
const PASS_TIERS = 30, PASS_XP = 250;
const passTier = () => Math.min(PASS_TIERS, Math.floor((Save.sxp || 0) / PASS_XP));
const passFree = t => t % 10 === 0 ? ['🎁', 600, t === 30 ? 'aim' : null] : t % 5 === 0 ? ['💰', 300] : ['🩸', 80];
const passPrem = t => t === 10 ? ['💀', 1500] : t % 5 === 0 ? ['💎', 800, t >= 20 ? 'aim' : null] : ['🩸', 200];
let msTab = 0;
function openMissions(tab) {
  if (tab !== undefined) msTab = tab; dailyMissions();
  $('msTabs').innerHTML = ['🎯 DAILY', '📅 WEEKLY', '🎟 SEASON'].map((n, i) => `<button class="${i === msTab ? 'on' : ''}" data-i="${i}">${n}</button>`).join('');
  $('msTabs').querySelectorAll('button').forEach(b => b.onclick = () => { SFX.click(); openMissions(+b.dataset.i); });
  const B = $('msBody'); const online = navigator.onLine;
  if (msTab === 0) {
    const nDone = Save.dm.list.filter(m => m.claimed).length;
    B.innerHTML = `<div class="msr${Save.dm.all ? ' cl' : nDone >= DM_N ? ' ready' : ''}" id="msBonus"><div><b>🏆 All ${DM_N} missions today</b><i><u style="width:${nDone / DM_N * 100}%"></u></i><small>${nDone}/${DM_N} claimed</small></div><span>${Save.dm.all ? '✓' : nDone >= DM_N ? 'CLAIM' : ''} 🩸${DM_ALL.blood} · 🍖${DM_ALL.food}</span></div>` + Save.dm.list.map((m, i) => { const done = m.prog >= m.goal; return `<div class="msr${m.claimed ? ' cl' : done ? ' ready' : ''}" data-i="${i}"><div><b>${m.desc}</b><i><u style="width:${m.prog / m.goal * 100}%"></u></i><small>${m.prog}/${m.goal}</small></div>${!done && !m.claimed && m.go ? `<button class="btn sec msGo" data-go="${i}">GO ▶</button>` : ''}<span>${m.claimed ? '✓' : done ? 'CLAIM' : ''} 🩸${m.rew * (online ? 2 : 1)}${m.food ? ' · 🍖' + m.food : ''}</span></div>`; }).join('') +
      `<div class="msr ${online && Save.onDay !== DAY() ? 'ready on2' : 'cl'}" id="onCrate"><div><b>📶 Online supply crate</b><small>${online ? 'You\'re online: daily crate + double mission rewards!' : 'Go online for a free daily crate and double mission rewards.'}</small></div><span>${Save.onDay === DAY() ? '✓' : online ? 'OPEN' : 'OFFLINE'} 🩸250</span></div>`;
    { const rd = Save.dm.list.filter(m => !m.claimed && m.prog >= m.goal), cr = online && Save.onDay !== DAY(); if (rd.length + (cr ? 1 : 0) > 1) { const tot = rd.reduce((a, m) => a + m.rew * (online ? 2 : 1), 0) + (cr ? 250 : 0); B.insertAdjacentHTML('afterbegin', `<button class="btn gold" id="msAll" style="width:100%;margin-bottom:6px;font-size:.9rem">🎁 COLLECT ALL · +${tot} 🩸</button>`); $('msAll').onclick = () => { let fd = 0; rd.forEach(m => { m.claimed = true; fd += m.food || 0; Save.sxp = (Save.sxp || 0) + 100; addHeroXP(Save.lastHero || 'maya', TUNE.hero.xp.mission); }); if (fd) foodAdd(fd); if (cr) { Save.onDay = DAY(); Save.sxp = (Save.sxp || 0) + 50; } Save.blood += tot; saveGame(); refreshMenu(); SFX.heal(); banner('ALL COLLECTED', `+${tot} 🩸`); openMissions(); }; } }
    B.querySelectorAll('.msr.ready[data-i]').forEach(el => el.onclick = () => { const m = Save.dm.list[+el.dataset.i]; m.claimed = true; addHeroXP(Save.lastHero || 'maya', TUNE.hero.xp.mission); const r = m.rew * (navigator.onLine ? 2 : 1); Save.blood += r; if (m.food) foodAdd(m.food); Save.sxp = (Save.sxp || 0) + 100; saveGame(); refreshMenu(); SFX.heal(); banner('MISSION COMPLETE', `+${r} 🩸${m.food ? ' · +' + m.food + ' 🍖' : ''} · +100 season XP`); openMissions(); });
    const mb = $('msBonus'); if (!Save.dm.all && Save.dm.list.every(m => m.claimed)) mb.onclick = () => { Save.dm.all = true; Save.blood += DM_ALL.blood; foodAdd(DM_ALL.food); saveGame(); refreshMenu(); SFX.heal(); banner('🏆 ALL MISSIONS DONE', `+${DM_ALL.blood} 🩸 · +${DM_ALL.food} 🍖`); openMissions(); };
    B.querySelectorAll('.msGo').forEach(b => b.onclick = e => { e.stopPropagation(); SFX.click(); missionGo(Save.dm.list[+b.dataset.go]); });
    const oc = $('onCrate'); if (online && Save.onDay !== DAY()) oc.onclick = () => { Save.onDay = DAY(); Save.blood += 250; Save.sxp = (Save.sxp || 0) + 50; saveGame(); refreshMenu(); SFX.heal(); banner('📶 ONLINE CRATE', '+250 🩸'); openMissions(); };
  } else if (msTab === 1) {
    const R2 = wRule(), done = Save.weeklyDone === WEEK(), left = 7 - ((DAY() + 3) % 7);
    B.innerHTML = `<div class="wk" style="background:linear-gradient(90deg,rgba(0,0,0,.82),rgba(0,0,0,.45)),url(sprites/wall/weekly.webp) center/cover"><span>${R2[1]}</span><div><b>THIS WEEK: ${R2[2].toUpperCase()}</b><p>${R2[3]}</p><p>Survive 2½ minutes · ${done ? '✓ done this week (replays pay 60 🩸)' : 'reward 🩸 600'} · new rule in ${left} day${left > 1 ? 's' : ''}</p></div><button class="btn gold" id="wkGo">▶ PLAY</button></div>`;
    $('wkGo').onclick = () => { SFX.click(); pendingMode = 'bonus'; pendingBonus = 'weekly'; pendingLevel = WEEK() % 4; openHeroes(); };
  } else {
    const t = passTier(), xp = Save.sxp || 0; Save.passCl = Save.passCl || {};
    B.innerHTML = `<div class="ps"><b>SEASON 1 · RISE OF THE DEAD</b><span>TIER ${t}/${PASS_TIERS} · ${xp % PASS_XP}/${PASS_XP} XP</span>${Save.pass ? '<em>⭐ PREMIUM</em>' : MONEY ? `<button class="btn gold" id="passBuy">⭐ PREMIUM €4.99</button>` : '<em style="opacity:.6">⭐ PREMIUM · COMING LATER</em>'}</div><div class="pt">${Array.from({ length: PASS_TIERS }, (_, i) => { const n = i + 1, f = passFree(n), pr = passPrem(n), got = n <= t; return `<div class="pc${got ? ' got' : ''}"><small>${n}</small><button class="pf${Save.passCl['f' + n] ? ' cl' : got ? ' ready' : ''}" data-k="f${n}">${f[0]}<i>${f[1]}</i></button><button class="pp${Save.passCl['p' + n] ? ' cl' : got && Save.pass ? ' ready' : ''}${Save.pass ? '' : ' lock'}" data-k="p${n}">${pr[0]}<i>${pr[1]}</i></button></div>`; }).join('')}</div><p class="psn">Earn season XP from kills, cleared levels and missions. Bottom row = premium.</p>`;
    B.querySelectorAll('.ready').forEach(el => el.onclick = () => { const k = el.dataset.k, n = +k.slice(1), rw = k[0] === 'f' ? passFree(n) : passPrem(n); Save.passCl[k] = true; Save.blood += rw[1]; if (rw[2] === 'aim') Save.aimCharges += 1; saveGame(); refreshMenu(); SFX.heal(); banner('TIER ' + n, '+' + rw[1] + ' 🩸' + (rw[2] === 'aim' ? ' · +1 auto-aim' : '')); openMissions(); const pt = B.querySelector('.pt'); if (pt) pt.scrollLeft = Math.max(0, (n - 3) * 54); });
    const pb = $('passBuy'); if (pb) pb.onclick = () => purchaseProduct('season_pass_1', 'Season Pass · Premium', '€4.99', () => { Save.pass = true; saveGame(); showOnly('msScreen'); openMissions(2); });
    const pt = B.querySelector('.pt'); if (pt) pt.scrollLeft = Math.max(0, (t - 3) * 54);
  }
  showOnly('msScreen');
}
