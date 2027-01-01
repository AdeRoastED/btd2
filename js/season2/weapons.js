'use strict';
/* =====================================================================
   v70 · SEASON 2 WEAPONS: Gears' Rivet Gun and the Harpoon
   ===================================================================== */
Object.assign(WEAPONS, {
  rivetgun: { name: 'Rivet Gun', icon: '🔩', raid: 999, cost: 2600, desc: 'bursts of 3 hot rivets · pins zombies in place', cd: 15, s2: 'gears' },
  harpoon: { name: 'Harpoon', icon: '🔱', raid: 999, cost: 4200, desc: 'goes through a whole line · drags them back to you', cd: 44, s2: 'ch10' }
});
WPN_ORDER.push('rivetgun', 'harpoon');
const S2W_HOW = { rivetgun: 'Rescue the mechanic in chapter 9, then 2600 🩸', harpoon: 'Beat chapter 10, then 4200 🩸' };
function s2WeaponUnlocks() { // Season 2 weapons unlock by story progress, not by raids
  Save.wOld = Save.wOld || {}; const got = [];
  if (Save.gears && !Save.wOld.rivetgun) { Save.wOld.rivetgun = true; got.push(s2Nm('Gears’ Rivet Gun')); }
  if (chapEver(9) && !Save.wOld.harpoon) { Save.wOld.harpoon = true; got.push('The Harpoon'); }
  if (got.length) { saveGame(); setTimeout(() => banner('🔧 NEW WEAPON IN THE ARMORY', got.join(' · ')), 1200); }
}
const _s2openBase2 = openBase; openBase = function (...a) { try { s2WeaponUnlocks(); } catch (e) { } return _s2openBase2(...a); };
const _s2openRoom = openRoom;
openRoom = function (id, ...rest) { const r = _s2openRoom(id, ...rest); if (id === 'armory') { try { document.querySelectorAll('.acard').forEach(c => { const h = c.querySelector('h4'); if (!h) return; for (const w of ['rivetgun', 'harpoon']) if (h.textContent === wName(w) && !wUnl(w)) { const how = c.querySelector('.how'); if (how) how.textContent = S2W_HOW[w]; } }); } catch (e) { } } return r; };
const _s2wpnShape = wpnShape;
wpnShape = function (w, col) {
  const F = c => col || c;
  if (w === 'rivetgun') { ctx.fillStyle = F('#e8b020'); ctx.beginPath(); ctx.roundRect(-6, -5, 20, 9, 2); ctx.fill(); ctx.fillStyle = F('#222'); ctx.fillRect(-2, 3, 6, 9); ctx.fillRect(14, -2, 10, 4); ctx.fillStyle = F('#666'); ctx.fillRect(4, 4, 9, 3); return; }
  if (w === 'harpoon') { ctx.fillStyle = F('#e06a1a'); ctx.fillRect(-8, -3, 18, 6); ctx.fillStyle = F('#333'); ctx.fillRect(-3, 2, 5, 8); ctx.fillStyle = F('#9a9aa2'); ctx.fillRect(8, -1.2, 26, 2.4); ctx.beginPath(); ctx.moveTo(34, -4); ctx.lineTo(41, 0); ctx.lineTo(34, 4); ctx.fill(); ctx.strokeStyle = F('#8a6a3a'); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-2, 6, 4, 0, 7); ctx.stroke(); return; }
  return _s2wpnShape(w, col);
};
const s2wIcon = {};
const _s2wIconSrc = wIconSrc;
wIconSrc = function (k) { if (k !== 'rivetgun' && k !== 'harpoon') return _s2wIconSrc(k); const S = SPR.wicons_s2; if (!S || !sprOK('wicons_s2')) return null; if (s2wIcon[k]) return s2wIcon[k]; try { const f = S.f[S.s[k][0]], c = document.createElement('canvas'); c.width = f[2]; c.height = f[3]; c.getContext('2d').drawImage(S.img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); return (s2wIcon[k] = c.toDataURL()); } catch (e) { return null; } };
const _s2drawWI = drawWeaponIcon;
drawWeaponIcon = function (w, x, y, s, lit) { if (w !== 'rivetgun' && w !== 'harpoon') return _s2drawWI(w, x, y, s, lit); const S = SPR.wicons_s2; if (S && sprOK('wicons_s2')) { const f = S.f[S.s[w][0]], sc = s * 0.24; ctx.save(); if (!lit) ctx.globalAlpha *= 0.22; ctx.drawImage(S.img, f[0], f[1], f[2], f[3], x - f[2] * sc / 2, y - f[3] * sc / 2, f[2] * sc, f[3] * sc); ctx.restore(); return; } ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (!lit) ctx.globalAlpha *= 0.3; wpnShape(w); ctx.restore(); };
const _s2wAtk = weaponAttack;
weaponAttack = function (p, w, a, dm, mx, my) {
  if (w === 'rivetgun') { p.atkCd = Math.max(2, Math.round(WEAPONS[w].cd / Math.pow(1.15, pk('rate')))); for (let i = 0; i < 3; i++) { const ai = a + (i - 1) * 0.07 + rand(-0.03, 0.03); shoot('bullet', mx + Math.cos(ai) * i * 6, my + Math.sin(ai) * i * 6, ai, { spd: 19, dmg: 1.25 * dm, life: 30, r: 5, rivet: true, pin: true }); } p.muzzle = 4; sfx('rivetgun', () => { for (let i = 0; i < 3; i++) { A.noise(0.04, 0.22, 'highpass', 3200, i * 0.05); A.tone(640, 'square', 0.03, 0.04, 260, i * 0.05); } }, 60); return; }
  if (w === 'harpoon') { p.atkCd = Math.max(8, Math.round(WEAPONS[w].cd / Math.pow(1.15, pk('rate')))); shoot('harpoon', mx, my, a, { spd: 20, dmg: 6.5 * dm, life: 42, r: 8, pierce: 5, kb: 1, harpoon: true }); p.muzzle = 6; addShake(3); sfx('harpoon', () => { A.noise(0.18, 0.3, 'lowpass', 900); A.tone(180, 'sawtooth', 0.18, 0.1, 60); A.tone(1400, 'triangle', 0.08, 0.05, 900, 0.05); }); return; }
  return _s2wAtk(p, w, a, dm, mx, my);
};
const _s2updShots = updateShots;
updateShots = function () {
  const watch = shots.filter(s => s.pin || s.harpoon); _s2updShots();
  for (const s of watch) { s.done = s.done || new Set(); for (const z of s.hits) { if (s.done.has(z) || z === G.boss || !z || z.dead) continue; s.done.add(z);
    if (s.pin) { z.slowT = Math.max(z.slowT || 0, 50); if (!z.d.heavy) z.stun = Math.max(z.stun || 0, 10); }
    if (s.harpoon && player) { const dx = player.x - z.x, dy = player.y - z.y, d = Math.hypot(dx, dy) || 1, pull = Math.min(14, d / 9) * (z.d.heavy || z.subBoss ? 0.45 : 1); z.stun = Math.max(z.stun || 0, 26); z.vx = dx / d * pull; z.vy = dy / d * pull; sparks(z.x, z.y - 30, 4, '#ffcc66', 30); } } }
};
function s2DrawHarpoon(s) { const y = s.y - s.z, a = Math.atan2(s.vy, s.vx); if (player) { ctx.strokeStyle = 'rgba(150,150,160,0.85)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(player.x, player.y - 30); ctx.lineTo(s.x, y); ctx.stroke(); ctx.setLineDash([]); } ctx.save(); ctx.translate(s.x, y); ctx.rotate(a); ctx.fillStyle = '#9a9aa2'; ctx.fillRect(-22, -1.5, 24, 3); ctx.fillStyle = '#d8dade'; ctx.beginPath(); ctx.moveTo(2, -5); ctx.lineTo(12, 0); ctx.lineTo(2, 5); ctx.fill(); ctx.fillStyle = '#e06a1a'; ctx.fillRect(-24, -2.5, 4, 5); ctx.restore(); }
function s2DrawRivet(s) { const y = s.y - s.z, a = Math.atan2(s.vy, s.vx); ctx.save(); ctx.translate(s.x, y); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,140,40,0.45)'; ctx.fillRect(-14, -2, 14, 4); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#ffd070'; ctx.fillRect(-4, -2, 7, 4); ctx.fillStyle = '#fff4c0'; ctx.fillRect(2, -1, 3, 2); ctx.restore(); }
const _s2dShot = drawShot; drawShot = function (s) { if (s.kind === 'harpoon') return s2DrawHarpoon(s); if (s.rivet) return s2DrawRivet(s); return _s2dShot(s); };
const _s2dShotS = drawShotSpr; drawShotSpr = function (s) { if (s.kind === 'harpoon') return s2DrawHarpoon(s); if (s.rivet) { s2DrawRivet(s); return true; } return _s2dShotS(s); };
