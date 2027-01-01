'use strict';
/* ---------- v30 STORY ENGINE: popups, hints, tutorial (stage 1-1), Chef Rocco (stage 1-5) ---------- */
const TALK_FACE = { maya: '🏹', ben: '🛡️', aris: '⚕️', chloe: '🔪', leo: '🎸', leoradio: '📻', rocco: '👨‍🍳' };
const TUT_HINT = { move: ['LEFT thumb: drag to walk', 'W A S D'], aim: ['RIGHT thumb: drag to aim and fire', 'mouse'], hold: ['RIGHT thumb: push toward a zombie and KEEP HOLDING', 'hold the left mouse button'], roll: ['Tap to dodge-roll', 'SPACE'], spc: ['Use your hero’s skill', 'Q'], ult: ['Charged? Unleash it!', 'E'], swap: ['Switch your weapon', 'R'], bud: ['Call a friend in', 'C'], auto: ['Let your hero aim', 'F'] };
function talk(lines) { $('talkSkip').textContent = LT('tut.skip', 'SKIP TUTORIAL'); { const sm = $('talkBox').querySelector('small'); if (sm) sm.textContent = LT('tut.tap', 'TAP ▶'); } G.talkQ = lines; $('hint').style.opacity = 0; G.state = 'talk'; resetInput(); $('touch').classList.add('hidden'); $('talkSkip').classList.toggle('hidden', !(G.story && G.story.tut)); $('talk').classList.remove('hidden'); showTalkLine(); }
function showTalkLine() {
  const [who, txt] = G.talkQ[0], n = who === 'n', H = HEROES[who];
  $('talkWho').textContent = n ? '' : who === 'rocco' ? 'CHEF ROCCO' : who === 'leoradio' ? 'LEO (on the radio)' : who === 'gears' ? GEARS_NAME.toUpperCase() : H ? H.name.toUpperCase() : who.toUpperCase();
  $('talkWho').style.color = who === 'rocco' ? '#ffffff' : H ? H.color : who === 'leoradio' ? HEROES.leo.color : '#ccc';
  if (who === 'rocco') $('talkFace').innerHTML = `<img src="sprites/ui/rocco_${G.roccoArm || Save.rocco ? 'happy' : 'sad'}.webp" alt="">`; else $('talkFace').textContent = n ? '🎬' : TALK_FACE[who] || '💬'; $('talkTxt').textContent = txt; $('talkBox').classList.toggle('narr', n); SFX.click();
}
function talkNext() { if (!G.talkQ) return; G.talkQ.shift(); if (G.talkQ.length) { showTalkLine(); return; } G.talkQ = null; $('talk').classList.add('hidden'); if (G.state === 'talk') { G.state = 'play'; last = performance.now(); } if (isTouch && player) $('touch').classList.remove('hidden'); }
function showHint(k) {
  const T = TUT_HINT[k], T0 = LT('hint.' + k, T[0]), enL = !Cfg.lang || Cfg.lang === 'en'; $('tut').classList.remove('hidden'); $('tutStep').textContent = LT('tut.tryit', 'TRY IT'); $('tutTxt').textContent = Pad.on ? `${enL ? T[0].replace(/^(Drag|Tap) to /, '').replace(/^./, c => c.toUpperCase()) : k === 'roll' ? LT('hint.pad.roll', 'Dodge-roll') : T0} · ${k === 'move' ? LT('hint.leftStick', 'left stick') : k === 'aim' || k === 'hold' ? LT('hint.rightStickHold', 'right stick (hold)') : padName(Cfg.pad.b[k === 'bud' ? 'bud' : k])}` : isTouch ? T0 : `${T0} · ${k === 'move' ? [Cfg.keys.up, Cfg.keys.left, Cfg.keys.down, Cfg.keys.right].map(keyName).join(' ') : k === 'aim' ? LT('hint.mouse', 'mouse') : k === 'hold' ? LT('hint.holdLeftMouse', 'hold the left mouse button') : keyName(Cfg.keys[k])}`;
  const r = $('tutRing'), el = { roll: 'bRoll', spc: 'bSpc', ult: 'bUlt', swap: 'bSwap', bud: 'bBud', auto: 'autoBtn' }[k];
  r.style.display = Pad.on ? 'none' : 'block'; r.style.right = 'auto';
  if (k === 'move') { if (!isTouch) r.style.display = 'none'; r.style.left = '12%'; r.style.top = '55%'; }
  else if (k === 'aim' || k === 'hold') { if (!isTouch) r.style.display = 'none'; r.style.left = '68%'; r.style.top = '50%'; }
  else { const b = $(el).getBoundingClientRect(); if (!b.width || (!isTouch && k !== 'auto')) r.style.display = 'none'; r.style.left = (b.left + b.width / 2 - 60) + 'px'; r.style.top = (b.top + b.height / 2 - 60) + 'px'; }
  SFX.pickup();
}
const hideHint = () => { $('tut').classList.add('hidden'); tutUnfocus(); };
/* v51: tutorial focus: at each lesson the game freezes, everything turns grey and dark, only the button to press stays in colour and pulses.
   Pressing it (or the matching key / any pad button) unfreezes the game and the move happens. Sticks: the lit half of the screen waits for a touch. */
const TF_EL = { roll: 'bRoll', spc: 'bSpc', ult: 'bUlt', swap: 'bSwap', bud: 'bBud', auto: 'autoBtn' };
function tutFocus(k) {
  if (G.state !== 'play') return; const d = $('tutDim'); G.tutWait = { k, t: performance.now() }; G.state = 'tutwait'; resetInput(); document.body.classList.add('tutOn');
  const id = TF_EL[k], el = id && $(id); let mask = '';
  if (el && el.classList.contains('hidden')) el.classList.remove('hidden'); // v69 fix: the 'call a friend' button was still hidden when its lesson froze the game, so nothing could be pressed
  if (el && isTouch) { $('touch').classList.remove('hidden'); mask = tutHole(el); el.classList.add('tutPulse'); G.tutWait.el = el; G.tutWait.hole = 1; } // v65: the buttons are shown first and the lit hole follows the button (it could end up in the wrong place: everything grey, ultimate included)
  else if (el) { el.classList.add('tutPulse'); G.tutWait.el = el; } // v64: with a mouse, clicking the lit button works too (only its key did)
  else if ((k === 'move' || k === 'aim' || k === 'hold') && isTouch) { const leftSide = (k === 'move') !== !!Cfg.lefty; G.tutWait.side = leftSide ? 'L' : 'R'; mask = `linear-gradient(to ${leftSide ? 'right' : 'left'}, transparent 48%, #000 52%)`; }
  tutMask(d, mask); d.classList.remove('hidden');
}
/* v70.5: a second clear spot over the hero, so he or she stays in colour while the lesson waits */
function tutMask(d, mask) { let hero = ''; try { const cv = ctx.canvas, b = cv.getBoundingClientRect(), t = G.heroT; if (t && b.width) { const sx = b.width / cv.width, sy = b.height / cv.height, x = b.left + t.x * sx, y = b.top + (t.y - 36 * t.k) * sy, r = 52 * t.k * sy; hero = `radial-gradient(circle at ${x}px ${y}px, transparent ${r}px, #000 ${r + 6}px)`; } } catch (e) { }
  const all = [mask, hero].filter(Boolean); d.style.webkitMaskComposite = all.length > 1 ? 'source-in' : ''; d.style.maskComposite = all.length > 1 ? 'intersect' : ''; d.style.webkitMaskImage = d.style.maskImage = all.join(', ') || 'none'; }
function tutHole(el) { const b = el.getBoundingClientRect(); if (!b.width) return ''; const r = Math.max(b.width, b.height) * 0.7 + 8; return `radial-gradient(circle at ${b.left + b.width / 2}px ${b.top + b.height / 2}px, transparent ${r}px, #000 ${r + 2}px)`; }
function tutHoleTick() { const W = G.tutWait; if (!W || !W.hole || !W.el) return; if (!W.el.getBoundingClientRect().width && performance.now() - W.t > 3000) { tutUnfocus(); return; } /* v69 safety: a lesson button that can't be shown never freezes the game */ const m = tutHole(W.el) || 'none', d = $('tutDim'); if (m !== W.m) { W.m = m; tutMask(d, m === 'none' ? '' : m); } }
function tutUnfocus() { if (!G.tutWait) return; const W = G.tutWait; G.tutWait = null; if (W.el) W.el.classList.remove('tutPulse'); $('tutDim').classList.add('hidden'); document.body.classList.remove('tutOn'); if (G.state === 'tutwait') { G.state = 'play'; last = performance.now(); } }
function tutGate(e) { // capture phase: lets through only what the lesson asks for
  const W = G.tutWait; if (!W || G.state !== 'tutwait') return; const t = e.target, x = (e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX);
  if (t && t.closest && t.closest('#talk,#tut,#pauseScreen')) return;
  if (W.el && t && t.closest && t.closest('#' + W.el.id)) { tutUnfocus(); return; }
  if (W.side && x !== undefined && ((W.side === 'L') === (x < innerWidth / 2))) { tutUnfocus(); return; }
  if (!isTouch && e.type === 'pointerdown' && (W.k === 'aim' || W.k === 'hold')) { tutUnfocus(); return; }
  e.stopPropagation(); if (e.cancelable) e.preventDefault(); }
for (const ev of ['pointerdown', 'touchstart', 'mousedown']) window.addEventListener(ev, tutGate, { capture: true, passive: false });
window.addEventListener('keydown', e => { const W = G.tutWait; if (!W || G.state !== 'tutwait') return; const k = e.key.toLowerCase(), a = keyAct(k);
  if (k === 'escape') return; if (W.k === 'move' ? (['up', 'down', 'left', 'right'].includes(a) || k.startsWith('arrow')) : a === W.k) { tutUnfocus(); return; } e.stopPropagation(); e.preventDefault(); }, true);
function tutPadPoll() { const W = G.tutWait; if (!W || !Pad.on || performance.now() - W.t < 400) return; try { for (const g of navigator.getGamepads()) { if (!g) continue; if (g.buttons.some(b => b.pressed) || g.axes.some(v => Math.abs(v) > 0.5)) { tutUnfocus(); return; } } } catch (e) { } }
function makeActor(id, ox, oy) { const p = player, a = makeBuddy(id); Object.assign(a, { isActor: true, ox, oy, x: p.x + ox + 260, y: p.y + oy, hp: a.max }); G.actors.push(a); ringFx(a.x, a.y, '#ffcc33', 50); return a; }
function actorOf(id, ox = -60, oy = 30) { if (player.id === id) return player; if (buddy && buddy.id === id) return buddy; return G.actors.find(a => a.id === id && !a.gone) || makeActor(id, ox, oy); }
function actorTag(a) { const y = a.y - 66; ctx.textAlign = 'center'; ctx.font = '11px Bebas Neue, Impact, sans-serif'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(a.H.name.toUpperCase(), a.x, y); ctx.fillStyle = '#ffdd88'; ctx.fillText(a.H.name.toUpperCase(), a.x, y); ctx.textAlign = 'left'; }
function actorsTick() {
  const p = player; if (!p) return;
  for (const a of G.actors) { if (a.gone) continue; for (const k of ['atkAnim', 'iframes', 'tick', 'muzzle', 'rollT', 'atkCd']) if (a[k] > 0) a[k]--;
    if (a.swing && --a.swing.t <= 0) a.swing = null;
    let gx = p.x + a.ox, gy = p.y + a.oy;
    // v45: a teacher with .fight keeps fighting (buddy-style) until he leaves
    const ft = a.fight && !a.exit ? nearestTarget(a.x, a.y, 400) : null;
    if (ft && a.id === 'ben' && dist(ft, p) < 300) { const ang = Math.atan2(ft.y - a.y, ft.x - a.x); gx = ft.x - Math.cos(ang) * 40; gy = ft.y - Math.sin(ang) * 30; } if (a.exit) { gx = a.x + 400; gy = a.y; if (++a.exitT > 110) { a.gone = true; continue; } }
    if (a.rollT > 0) { a.vx = Math.cos(a.rollA) * 7; a.vy = Math.sin(a.rollA) * 7; }
    else { const dx = gx - a.x, dy = gy - a.y, d = Math.hypot(dx, dy) || 1, sp = a.exit ? 6 : d > 30 ? Math.min(4, d * 0.06) : 0; a.vx += ((sp ? dx / d * sp : 0) - a.vx) * 0.25; a.vy += ((sp ? dy / d * sp : 0) - a.vy) * 0.25; }
    a.x += a.vx; a.y = clamp(a.y + a.vy, G.L.TOP + 20, G.L.BOT - 20); a.walk += Math.hypot(a.vx, a.vy) * 0.13;
    const t = nearestTarget(a.x, a.y, 300); a.aim = t ? Math.atan2(t.y - a.y, t.x - a.x) : Math.atan2(a.vy, a.vx || 0.01);
    if (ft && (a.atkCd || 0) <= 0 && dist(ft, a) < (a.id === 'ben' ? 95 + (ft.r || 12) : 390)) buddyAttack(a, ft); if (Math.abs(Math.cos(a.aim)) > 0.15) a.face = Math.cos(a.aim) > 0 ? 1 : -1; }
  G.actors = G.actors.filter(a => !a.gone);
}
function tz(type, dx, dy, k = 0.5) { const p = player, gx = G.gate < G.gates.length ? G.gates[G.gate] - 70 : Infinity; if (p.x + dx > gx) dx = -Math.abs(dx); // v64: never behind a closed roadblock (the player couldn't reach them: lesson stuck at 7/10)
  const z = spawnEnemy(type, p.x + dx, clamp(p.y + dy, G.L.TOP + 40, G.L.BOT - 40), { emerge: 24, minion: true }); z.hp = z.max = Math.max(1, z.max * k); z.tut = true; G.tutZ.push(z); return z; }
const tzDead = () => G.tutZ.every(z => z.dead);
const tutComp = h => Save.companion && Save.companion !== h && HEROES[Save.companion] && Save.companion !== 'leo' ? Save.companion : ['chloe', 'maya', 'ben', 'aris'].find(x => x !== h);
function benSlam(b) {
  addShake(26); ringFx(b.x, b.y, '#ffcc66', 340, 40); ringFx(b.x, b.y, '#ff8844', 240, 30); lightFlash(b.x, b.y, 380, 20, 'rgba(255,200,120,0.5)'); SFX.ult(); vibrate([60, 40, 90]);
  for (let i = 0; i < 30; i++) dust(b.x + rand(-260, 260), b.y + rand(-160, 160), 1);
  for (let i = 0; i < 5; i++) decals.push({ x: b.x + rand(-110, 110), y: b.y + rand(-70, 70), r: rand(20, 36), c: 'rgba(0,0,0,0.45)', crack: true, a: rand(0, 6) });
  for (const z of enemies) if (!z.dead && dist(z, b) < 320) { damageEnemy(z, 999, { ang: Math.atan2(z.y - b.y, z.x - b.x), kb: 14 }); }
  addText('EARTHQUAKE!', b.x, b.y - 90, '#ffcc66', 26, 80);
}
function tutScript() {
  // Lessons are spread from the start to the safe house: one teacher at a time, each leaves after teaching.
  const P = () => player, med = G.diffIdx > 0, say = (w, t) => ['say', w, t], hint = (k, f) => ['hint', k, f], A = () => G.L.ARENA;
  // v45: skill lessons wait until the zombies are close (respawns them if the player kills them on the way)
  const near = (o, r, n = 1) => G.tutZ.filter(z => !z.dead && z.emerge <= 0 && dist(z, o) < r).length >= n;
  const closeIn = (o, r, n, more) => ['until', () => { if (!G.tutZ.some(z => !z.dead)) more(); const T = o(); if (T !== player) { const dx = player.x - T.x, dy = player.y - T.y, d = Math.hypot(dx, dy); if (d > 90) { T.x += dx / d * Math.min(4, d - 90); T.y += dy / d * Math.min(4, d - 90); } } return near(T, r, n); }]; // v69.19: a helper stays with the player, so walking off can't stall the lesson
  const at = f => ['until', () => P().x > A() * f && G.phase !== 'lockdown'], begin = () => ['do', () => { G.tut = 1; G.tutHold = true; for (const z of enemies) if (!z.dead && !z.tut && dist(z, P()) > 500) z.dead = true; }], done = id => ['do', () => { G.tut = 4; G.tutHold = false; const a = G.actors.find(x => x.id === id); if (a) { a.exit = true; a.exitT = 0; } }];
  const callPart = med ? [['until', () => G.gate >= 1 || G.phase === 'lockdown'], ['do', () => { if (buddy) G.budT = 1; }], ['until', () => !buddy], ['do', () => { G.budCd = 1200; }],
      say('maya', LT('tut.maya6', 'Out of breath? You don’t have to fight alone.')), ['until', () => !G.budCd], hint('bud', () => !!buddy)]
    : [say('maya', LT('tut.maya6', 'Out of breath? You don’t have to fight alone.')), ['do', () => { G.tutCall = true; G.budStash = G.budStash || tutComp(P().id); }],
      hint('bud', () => { if (!buddy) return false; G.tutCall = false; return true; })];
  return [
    // 1 · MAYA: move + aim (start)
    ['wait', 50], begin(), ['do', () => actorOf('maya', -60, 34)],
    say('maya', LT('tut.maya1', 'Stay close and keep moving. A standing target is a dead target.')),
    ['do', () => { G.tutX = P().x; G.tutY = P().y; }], hint('move', () => Math.hypot(P().x - G.tutX, P().y - G.tutY) > 140),
    say('maya', LT('tut.maya2', 'One shambling this way. Point, breathe, shoot.')),
    ['do', () => tz('shambler', 340, 0, 0.6)], hint('aim', tzDead),
    // v43: hold the fire thumb for 5 seconds, so the twin-stick idea sticks
    say('maya', LT('tut.maya3', 'Left thumb walks. Right thumb aims AND shoots.')), say('maya', LT('tut.maya4', 'Push toward them and keep holding. Take down ten!')),
    ['do', () => { G.holdK = 0; G.holdZ = []; G.holdS = 0; }],
    hint('hold', () => { // v44: stays on until 10 zombies are down, always 2-3 weak ones coming
      G.holdZ = G.holdZ.filter(z => z.dead || (enemies.includes(z) && dist(z, P()) < 750 && !(G.gate < G.gates.length && z.x > G.gates[G.gate] - 40))); // v64: a zombie left far behind (or removed) no longer blocks the lesson at 8/10 or 9/10
      G.holdK = G.holdZ.filter(z => z.dead).length; const alive = G.holdZ.filter(z => !z.dead).length;
      if (G.holdK + alive < 10 && alive < 3 && --G.holdS <= 0) { G.holdS = 40; const z = tz(['shambler', 'sprinter', 'shambler'][G.holdZ.length % 3], 300 + rand(0, 80), rand(-90, 90), 0.45); G.holdZ.push(z); }
      $('tutTxt').textContent = (isTouch ? LT('hint.holdTouch', 'RIGHT thumb: push toward them and keep holding') : Pad.on ? LT('hint.holdPad', 'Right stick: keep it pushed') : LT('hint.holdMouse', 'Keep the left mouse button down')) + ' · ' + Math.min(10, G.holdK) + '/10';
      return G.holdK >= 10; }),
    say('maya', LT('tut.maya5', 'That’s it. Walk with the left, shoot with the right. Everything else is buttons.')), done('maya'),
    // 2 · CHLOE: roll
    at(0.09), begin(), ['do', () => { const c = actorOf('chloe', 50, -56); if (c !== P()) { c.x = P().x + 260; c.y = P().y - 56; } }], ['wait', 30],
    say('chloe', LT('tut.chloe1', 'Too slow, Maya! Watch this.')), say('n', LT('tut.n1', '(A zombie lunges, Chloe tumbles past it.)')),
    ['do', () => { const c = actorOf('chloe', 50, -56), z = tz('sprinter', 230, -56, 0.4); if (c !== P()) { c.rollT = 22; c.rollA = Math.atan2(z.y - c.y, z.x - c.x); c.iframes = 30; SFX.roll(); } }], ['wait', 50],
    say('chloe', LT('tut.chloe2', 'They grab, you roll. Easy.')),
    ['do', () => tz('sprinter', 260, 20, 0.4)], hint('roll', () => P().rollT > 0), ['until', tzDead], done('chloe'),
    // 3 · ARIS: special (before gate 1)
    at(0.17), begin(), ['do', () => { const a = actorOf('aris', -90, -40); if (a !== P()) { a.x = P().x + 300; a.y = P().y - 40; } }], ['wait', 40],
    say('n', LT('tut.n2', '(A zombie bursts out of a vent and bites Aris’s arm.)')),
    ['do', () => { const a = actorOf('aris', -90, -40); tz('shambler', a.x - P().x + 30, a.y - P().y, 0.5); if (a !== P()) { a.hp = Math.max(1, a.hp - 25); addText('-25', a.x, a.y - 80, '#ff4444', 18); for (let i = 0; i < 10; i++) part({ x: a.x, y: a.y, z: 30, vx: rand(-2, 2), vy: rand(-1, 1), vz: rand(1, 3), g: 0.2, life: 30, size: 3, color: '#aa0000', kind: 'spark' }); } SFX.roar(); }], ['wait', 30],
    say('aris', LT('tut.aris1', 'Argh! Seventy-two years and I still forget to check vents.')), say('aris', LT('tut.aris2', 'No panic, children. Medic flare. Doctor’s orders.')), say('n', LT('tut.n3', '(Green flare, everyone heals.)')),
    ['do', () => { const a = actorOf('aris', -90, -40); arisHealAllies(a); P().hp = P().max; a.hp = a.max; SFX.heal(); }], ['wait', 40],
    say('aris', LT('tut.aris3', 'More coming. Let them get close, then hit them with your special.')),
    ['do', () => { for (let i = 0; i < 3; i++) tz('shambler', rand(380, 460), rand(-110, 110), 0.5); }],
    closeIn(P, 190, 1, () => { for (let i = 0; i < 2; i++) tz('shambler', rand(300, 360), rand(-90, 90), 0.5); }),
    ['do', () => { P().spc = P().spcMax; P().spcLock = 0; G.tutSpc = 1; }], hint('spc', () => G.tutSpc === 2), ['until', tzDead], done('aris'),
    // Medium/Hard: the partner leaves at the first gate (a third of the level) for 20 s
    ...(med ? callPart : []),
    // 4 · BEN: swap (after gate 1)
    at(0.42), begin(), ['do', () => { const b = actorOf('ben', 70, 0); if (b !== P()) { b.x = P().x + 320; b.y = P().y; } }], ['wait', 40],
    say('ben', LT('tut.ben1', 'Shield’s for blocking. Bat’s for... conversations.')), say('n', LT('tut.n4', '(He swaps weapons and smashes a zombie.)')),
    ['do', () => { const b = actorOf('ben', 70, 0), z = tz('shambler', b.x - P().x + 50, b.y - P().y, 0.5); z.emerge = 0; setTimeout(() => { if (!player || z.dead) return; b.atkAnim = 14; damageEnemy(z, 999, { ang: 0, kb: 12 }); SFX.hit && SFX.hit(); addShake(6); }, 450); }], ['wait', 70],
    say('ben', LT('tut.ben2', 'Always carry a backup plan.')),
    ['do', () => { const p = P(); if (!p.alt) { p.alt = Save.weapons.machete ? 'machete' : WPN_ORDER.find(w => Save.weapons[w]) || 'machete'; G.tutLoan = true; addText(LT('tut.lend', 'BEN LENDS YOU A ' + WEAPONS[p.alt].name.toUpperCase(), { WEAPON: wName(p.alt).toUpperCase() }), p.x, p.y - 96, '#88ccff', 14, 120); } updateSwapBtn(); G.tutW = p.wpn; }],
    hint('swap', () => P().wpn !== G.tutW), ['do', () => { G.tut = 4; G.tutHold = false; }],
    // 5 · BEN: ultimate (before gate 2)
    at(0.52), begin(), say('n', LT('tut.n5', '(The ground shakes, a horde pours out of the tunnel.)')),
    ['do', () => { const b = actorOf('ben', 70, 0); if (b !== P()) { b.x = P().x + 120; b.y = P().y; } addShake(16); SFX.roar(); for (let i = 0; i < 9; i++) tz(pick(['shambler', 'shambler', 'sprinter']), rand(380, 520), rand(-150, 150), 0.35); }], ['wait', 40],
    say('ben', LT('tut.ben3', 'Get behind me. All of you.')),
    closeIn(() => actorOf('ben', 70, 0), 170, 3, () => { for (let i = 0; i < 5; i++) tz(pick(['shambler', 'sprinter']), rand(320, 420), rand(-130, 130), 0.35); }),
    ['do', () => { const b = actorOf('ben', 70, 0); benSlam(b); b.fight = true; }], ['wait', 100], say('n', LT('tut.n6', '(Ben slams the floor: EARTHQUAKE!)')),
    say('ben', LT('tut.ben4', 'Now THAT’s a ground-breaking idea.')),
    ['do', () => { for (let i = 0; i < 9; i++) tz(pick(['shambler', 'sprinter']), rand(360, 480) * (i % 3 ? 1 : -1), rand(-140, 140), 0.4); }],
    closeIn(P, 230, 3, () => { for (let i = 0; i < 6; i++) tz(pick(['shambler', 'sprinter']), rand(300, 380) * (i % 2 ? 1 : -1), rand(-130, 130), 0.4); }),
    ['do', () => { const p = P(); p.ultC = p.ultMax; p.ultRdy = true; G.tutUlt = 1; }], hint('ult', () => G.tutUlt === 2), ['until', tzDead], done('ben'),
    // 6 · wrap-up near the safe house
    at(0.76), ...(med ? [] : callPart),
    say('chloe', LT('tut.chloe3', 'And if your thumbs get tired, my knives know where to go.')),
    ['do', () => { G.aimActive = true; $('autoBtn').classList.remove('hidden'); refreshAutoBtn(); }], hint('auto', () => autoAimOn()),
    say('aris', LT('tut.aris4', 'Good. Now let’s go up. I hear someone shouting on the roof.'))
  ];
}
function endTutorial(skipped) {
  const wasTut = G.tutRun; G.tutRun = false; G.story = null; hideHint(); G.tut = 0; G.tutHold = false; G.tutCall = false; if (!wasTut) return;
  for (const a of G.actors) { a.exit = true; a.exitT = 0; }
  if (G.diffIdx === 0 && !buddy && G.budStash) { buddy = makeBuddy(G.budStash); }
  if (!Save.tut2) { Save.tut2 = true; Save.tutDone = true; Save.blood += 50; saveGame(); if (!skipped && player) addText(LT('tut.done', '+50 🩸 · TRAINING COMPLETE'), player.x, player.y - 80, '#ffcc33', 16, 100); }
}
function roccoComic(key) { if (G.state !== 'play') return; G.state = 'comic'; resetInput(); playComic(key, () => { if (G.state === 'comic') { G.state = 'play'; last = performance.now(); Music.play(trackFor()); } }); }
function roccoScript() {
  const P = () => player, say = (w, t) => ['say', w, t];
  return [
    ['wait', 60], ['do', () => { G.rocco = { x: P().x + 300, y: G.L.TOP + 150 }; }], ['wait', 40],
    say('rocco', 'Survivors! Finally! Name’s Rocco, head chef. Ex-head chef. Ex-two-armed chef.'),
    say('rocco', 'First I lost my real arm in a kitchen accident. So I got a robot arm. Beautiful thing. Twelve speeds.'),
    say('rocco', 'Then a zombie robot dog ran off with it. Yes, a dog. A robot one. Don’t laugh.'),
    say(Save.leo ? 'leo' : 'leoradio', '(laughing)'),
    ['until', () => P().x > G.L.ARENA * 0.2],
    ['do', () => { const z = spawnEnemy('dog', P().x + 360, P().y - 40, {}); z.robo = 1; z.hp = z.max = 9999; G.robo = z; }], ['wait', 40],
    say('rocco', 'THERE! Metal dog, red eyes, waving my arm like a stick!'), say('ben', 'It’s... waving at us.'), say('rocco', 'It’s waving at ME. It’s mocking me. Get it!'),
    ['do', () => roccoComic('rocco1')], ['until', () => G.state === 'play' && !Comic],
    ['do', () => { if (G.robo) G.robo.flee = true; }],
    ['until', () => G.gate >= 1], ['do', () => pickups.push({ type: 'arm', fake: true, x: P().x + 260, y: clamp(P().y + 40, G.L.TOP + 60, G.L.BOT - 60), z: 0, vz: 0, vx: 0, vy: 0, t: 0, keep: true })],
    ['until', () => G.roccoFake],
    say('chloe', 'Found an arm!'), say('rocco', 'That’s a mannequin arm.'), say('chloe', 'Still an arm.'), say('rocco', 'It has a watch painted on it, Chloe.'), say('aris', 'In fairness, it’s in better condition than mine.'),
    ['until', () => G.gate >= 2 && P().x > G.gates[1] + 150],
    ['do', () => { const z = spawnEnemy('dog', P().x + 420, P().y, { emerge: 20 }); z.robo = 2; z.hp = z.max = z.max * 12; z.spd *= 1.15; G.robo = z; banner('THE ROBOT DOG', 'Get Rocco’s arm back'); SFX.roar(); }],
    ['until', () => G.roccoArm],
    say('rocco', 'My arm! My beautiful arm! Slightly chewed. Smells of dog. Still perfect.'), say('n', '(He clicks it on. It immediately switches to whisk mode.)'),
    say('rocco', '...It’s stuck on whisk.'), say('maya', 'Can you fight with that?'), say('rocco', 'Lady, I can make a zombie meringue.'),
    ['do', () => roccoComic('rocco2')], ['until', () => G.state === 'play' && !Comic],
    ['do', () => { const fresh = !Save.kitchen; Save.rocco = true; Save.kitchen = true; G.roccoNew = fresh; saveGame(); banner(fresh ? 'KITCHEN UNLOCKED' : 'CHEF ROCCO JOINS', 'Rocco moves into the Hideout'); SFX.heal(); }]
  ];
}
function storyStart(mode, heroId) {
  G.story = null; G.tut = 0; G.tutZ = []; G.rocco = null; G.robo = null; G.roccoFake = G.roccoArm = G.roccoNew = false; $('talk').classList.add('hidden'); hideHint();
  if (mode !== 'campaign' || G.levelIdx !== 0) return;
  if (subOf() === 0 && (!Save.tut2 || G.tutReplay)) { G.tutor = true; G.tutRun = true; G.tut = 1; G.tutHold = true; G.story = { i: 0, wait: 0, hint: null, list: tutScript(), tut: true, end: () => endTutorial(false) }; }
  else if (subOf() === TUNE.kitchen.unlockStage - 1 && !Save.rocco) G.story = { i: 0, wait: 0, hint: null, list: roccoScript(), end: null };
}
function storyTick() {
  actorsTick(); const S = G.story; if (!S || G.state !== 'play') return;
  if (S.wait > 0) { S.wait--; return; }
  if (S.hint) { if (S.hint.done()) { hideHint(); player && addText('✓', player.x, player.y - 70, '#33ff77', 26, 40); SFX.pickup(); S.hint = null; S.i++; } return; }
  const e = S.list[S.i]; if (!e) { G.story = null; S.end && S.end(); return; }
  if (e[0] === 'say') { const lines = []; while (S.list[S.i] && S.list[S.i][0] === 'say') { lines.push([S.list[S.i][1], S.list[S.i][2]]); S.i++; } talk(lines); }
  else if (e[0] === 'do') { S.i++; e[1](); }
  else if (e[0] === 'wait') { S.i++; S.wait = e[1]; }
  else if (e[0] === 'until') { if (e[1]()) S.i++; }
  else if (e[0] === 'hint') { showHint(e[1]); S.hint = { done: e[2] }; if (S.tut) tutFocus(e[1]); }
}
function tutTick() { tutClean(); storyTick(); roboTick(); }
function tutClean() { // v64: lesson zombies the player can't reach (far away, gone, or behind a closed roadblock) are removed, so no lesson waits for them forever
  if (!G.tutRun || !player || !G.tutZ || G.time % 30) return; const gx = G.gate < G.gates.length ? G.gates[G.gate] - 40 : Infinity;
  for (const z of G.tutZ) if (!z.dead && (!enemies.includes(z) || dist(z, player) > 900 || z.x > gx)) z.dead = true;
}
function roboTick() {
  const z = G.robo; if (!z || z.dead || !player) return;
  if (z.robo === 1) { z.hp = z.max; z.atkT = 60; if (z.flee) { z.x += 5.5; z.vx = 5.5; z.face = 1; if (z.x > player.x + 900) { z.dead = true; G.robo = null; } } else { z.vx = 0; z.vy = 0; z.face = player.x > z.x ? 1 : -1; } }
}
function roccoFrame(t) {
  const S = SPR.rocco.s, cyc = (a, sp) => a[Math.floor(t / sp) % a.length];
  if (G.roccoArm) return cyc(S.cook, 7);
  if (G.robo && !G.robo.dead) return cyc(S.angry, 9);
  return (t % 300) < 130 ? cyc(S.shout, 10) : cyc(S.worried, 16);
}
function drawRocco() {
  const R = G.rocco; if (!R) return; const x = R.x, y = R.y; box(x - 40, y - 6, 80, 30, 46, '#3a3438', '#262024');
  if (sprOK('rocco')) { drawSpr('rocco', x, y - 44, 1, player && player.x > x ? -1 : 1, roccoFrame(G.time), {}); if (!G.roccoArm) { ctx.font = 'bold 12px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('MY ARM!', x, y - 128); ctx.textAlign = 'left'; } return; }
  if (sprWait('rocco')) return;
  const look = { skin: '#d9a77a', shirt: '#f4f4f0', pants: '#2a2a33', boots: '#1a1a1a', hair: '#4a3020', hairStyle: 'short' };
  drawHuman({ x, y: y - 46, s: 0.95, facing: player && player.x > x ? 1 : -1, walk: 0, moving: 0, look, pose: G.time % 50 < 25 ? 'raise' : 'idle' });
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 7, y - 104, 14, 10); ctx.beginPath(); ctx.arc(x - 5, y - 105, 6, 0, 6.29); ctx.arc(x + 5, y - 105, 6, 0, 6.29); ctx.arc(x, y - 109, 6, 0, 6.29); ctx.fill();
  if (!G.roccoArm) { ctx.font = 'bold 12px Bebas Neue, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('MY ARM!', x, y - 120); ctx.textAlign = 'left'; }
}
function drawRoboDog(z) {
  const S = SPR.robodog.s, t = G.time, mv = Math.hypot(z.vx || 0, z.vy || 0) > 0.3 || z.flee, cyc = (a, sp) => a[Math.floor(t / sp) % a.length];
  const fi = z.flash > 0 ? cyc(S.hit, 4) : (z.robo === 1 && !z.flee) ? cyc(S.taunt, 10) : (z.state && z.state !== 'walk') ? cyc(S.lunge, 6) : mv ? cyc(S.run, 4) : S.stand[0];
  drawSpr('robodog', z.x, z.y - (z.z || 0), 1, z.face || 1, fi, { flash: z.flash > 0 && z.flash % 4 < 2 }); z._fi = fi;
}
function drawRoboExtras(z) {
  const f = z.face || 1, y = z.y - 20 - (z.z || 0); ctx.save(); glow(z.x + f * 12, y - 4, 14, 'rgba(255,30,30,0.6)'); ctx.fillStyle = '#ff2222'; ctx.fillRect(z.x + f * 10, y - 6, 3, 3); ctx.fillRect(z.x + f * 15, y - 6, 3, 3);
  if (z.robo) { const w = Math.sin(G.time * 0.35) * 0.6; ctx.translate(z.x + f * 18, y + 2); ctx.rotate(f * (-0.6 + w)); ctx.fillStyle = '#9aa3ad'; ctx.fillRect(0, -3, 26, 6); ctx.fillStyle = '#6a737d'; ctx.fillRect(22, -5, 8, 10); ctx.fillStyle = '#c8d0d8'; ctx.fillRect(4, -2, 4, 4); }
  ctx.restore();
}
function makePlayer(id) {
  const H = HEROES[id], gr = k => !!(Save.gear || {})[id + '_' + k], max = Math.round(H.hp * heroStat(id, 'hp') * (gr(1) ? 1.1 : 1)), ultMax = Math.round(DF().ult * 60 * (gr(3) ? 1 - TUNE.ult.gearCut : 1) * (1 - btrLv('ulB', id) * BTR.ult));
  return { id, H, x: 150, y: (G.L.ROAD[0] + G.L.ROAD[1]) / 2, r: 12, z: 0, vx: 0, vy: 0, face: 1, aim: 0, hp: max, max, iframes: 0, rollT: 0, rollCd: 0, rollA: 0,
    atkCd: 0, atkAnim: 0, spc: 40, spcMax: 100, ultC: Math.round(ultMax * TUNE.ult.start), ultMax, ultRdy: false, shieldT: 0, dashT: 0, dashHits: null, regenT: 0, walk: 0, lastFire: 0, tick: 0, swing: null, muzzle: 0,
    wpn: 'sig', alt: Save.equip && Save.weapons[Save.equip] ? Save.equip : null, lastHurt: -999,
    dmgMul: heroStat(id, 'dmg') * (gr(0) ? 1.1 : 1), spdMul: heroStat(id, 'spd'), spcMul: heroStat(id, 'spc') * (gr(2) ? 1.15 : 1), enraged: false, trail: [] };
}
