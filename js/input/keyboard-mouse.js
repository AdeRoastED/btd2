'use strict';
// ----- v37: keyboard + mouse (remappable keys in Settings → Controls → Keyboard) -----
const KEY_ACTS = [['up', 'Move up', 'w'], ['down', 'Move down', 's'], ['left', 'Move left', 'a'], ['right', 'Move right', 'd'], ['roll', 'Dodge roll', ' '], ['spc', 'Special', 'q'], ['ult', 'Ultimate', 'e'], ['swap', 'Swap weapon', 'r'], ['bud', 'Call partner', 'c'], ['frost', 'Frost bomb', 'g'], ['auto', 'Auto-aim', 'f'], ['pause', 'Pause', 'p']];
const keyDefaults = () => Object.fromEntries(KEY_ACTS.map(a => [a[0], a[2]]));
Cfg.keys = Object.assign(keyDefaults(), Cfg.keys || {});
const keyName = k => ({ ' ': 'SPACE', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→', escape: 'ESC', control: 'CTRL', enter: 'ENTER', backspace: '⌫', tab: 'TAB' })[k] || String(k || '?').toUpperCase();
const keyAct = k => { for (const [a] of KEY_ACTS) if (Cfg.keys[a] === k) return a; return k === 'shift' ? 'roll' : null; };
let keyCap = null;
function keyMove() { const k = In.keys, K = Cfg.keys; if (stickL.id !== null) return; In.mx = (k[K.right] || k.arrowright ? 1 : 0) - (k[K.left] || k.arrowleft ? 1 : 0); In.my = (k[K.down] || k.arrowdown ? 1 : 0) - (k[K.up] || k.arrowup ? 1 : 0); }
function openKeys() {
  $('keyOpts').innerHTML = KEY_ACTS.map(([a, n]) => `<div class="crow"><div class="cn">${n}</div><div class="cseg"><span class="kcap ${keyCap === a ? 'wait' : ''}">${keyCap === a ? 'Press a key…' : keyName(Cfg.keys[a])}</span><button data-a="${a}">SET</button></div></div>`).join('');
  $('keyOpts').querySelectorAll('button[data-a]').forEach(b => b.onclick = () => { SFX.click(); keyCap = b.dataset.a; openKeys(); });
  showOnly('keyScreen'); keyHudSync();
}
on('keyBtn', () => { keyCap = null; openKeys(); }); on('keyBack', () => { keyCap = null; openControls(); }); on('keyReset', () => { Cfg.keys = keyDefaults(); keyCap = null; saveCfg(); openKeys(); });
function keyHudSync() {
  const h = $('keyHud'), K = Cfg.keys; if (!h) return;
  h.innerHTML = [['roll', 'roll'], ['spc', 'special'], ['ult', 'ultimate'], ['swap', 'swap'], ['frost', 'frost'], ['bud', 'partner'], ['auto', 'auto-aim']].map(([a, n]) => `<span data-a="${a}"><b>${keyName(K[a])}</b>${n}</span>`).join('') + '<span><b>RMB</b>special</span><span><b>WHEEL</b>swap</span>';
}
keyHudSync();
function keyHudTick() {
  const h = $('keyHud'), show = !isTouch && !Pad.on && G.state === 'play' && !!player; if (h.classList.contains('hidden') === show) { h.classList.toggle('hidden', !show); $('hint').style.bottom = show ? '40px' : ''; }
  canvas.style.cursor = !isTouch && G.state === 'play' ? 'crosshair' : '';
  if (!show || G.time % 10) return; const rd = { spc: $('bSpc').classList.contains('ready'), ult: !!(player && player.ultRdy) };
  h.querySelectorAll('span[data-a]').forEach(e => e.classList.toggle('rdy', !!rd[e.dataset.a]));
}
// menus: arrows / Tab move a yellow focus, Enter or Space clicks, Esc goes back
function kbTargets() {
  const sel = 'button:not([disabled]), .tile, .lcard, .acard, [data-g], input[type=range], #comic';
  return Array.from(document.querySelectorAll(sel)).filter(el => { if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return false; const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false; const t = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))); return t && (t === el || el.contains(t) || t.contains(el)); });
}
let kbCur = null;
function kbFocus(el) { if (kbCur) kbCur.classList.remove('kbf'); kbCur = el; if (!el) return; if (!/^(BUTTON|INPUT)$/.test(el.tagName)) el.tabIndex = -1; el.classList.add('kbf'); try { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {} }
function kbMove(dx, dy) {
  const T = kbTargets(); if (!T.length) return; if (!kbCur || !T.includes(kbCur)) { kbFocus(T.sort((a, b) => { const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(); return (A.top - B.top) * 3 + (A.left - B.left); })[0]); return; }
  const c = kbCur.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2; let best = null, bs = 1e9;
  for (const el of T) { if (el === kbCur) continue; const r = el.getBoundingClientRect(), ex = r.left + r.width / 2 - cx, ey = r.top + r.height / 2 - cy, prim = ex * dx + ey * dy; if (prim <= 4) continue; const sec = Math.abs(ex * dy) + Math.abs(ey * dx), sc = prim + sec * 2.2; if (sc < bs) { bs = sc; best = el; } }
  if (best) { kbFocus(best); SFX.click(); }
}
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (keyCap) { e.preventDefault(); if (k !== 'escape') { for (const [a] of KEY_ACTS) if (Cfg.keys[a] === k) Cfg.keys[a] = Cfg.keys[keyCap]; Cfg.keys[keyCap] = k; saveCfg(); SFX.heal(); } keyCap = null; openKeys(); return; }
  const act = keyAct(k), play = G.state === 'play';
  if (G.state === 'mart' && k === 'escape') { e.preventDefault(); closeMart(); return; }
  if (k === 'escape' || (act === 'pause' && (play || G.state === 'paused'))) { if (play) { pauseGame(); return; } if (G.state === 'paused' && !$('pauseScreen').classList.contains('hidden')) { resumeGame(); return; } if (k === 'escape') { e.preventDefault(); padBack(); } return; }
  if (play && [' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(k)) e.preventDefault();
  if (!play && G.state !== 'dying') {
    if (G.state === 'talk' && (k === 'enter' || k === ' ')) { e.preventDefault(); talkNext(); return; }
    if (G.state === 'comic' && (k === 'enter' || k === ' ')) { e.preventDefault(); $('comic').click(); return; }
    const dir = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] }[k];
    if (dir && !(document.activeElement && document.activeElement.type === 'range' && dir[1] === 0)) { e.preventDefault(); kbMove(dir[0], dir[1]); return; }
    if ((k === 'enter' || k === ' ') && kbCur && document.contains(kbCur) && kbCur.offsetParent !== null) { e.preventDefault(); A.init(); kbCur.click(); return; }
    return;
  }
  In.keys[k] = true; keyMove();
  if (e.repeat) return;
  if (act === 'roll') In.rollQ = true; else if (act === 'spc') In.spcQ = true; else if (act === 'ult') In.ultQ = true; else if (act === 'auto') toggleAuto(); else if (act === 'swap') In.swapQ = true; else if (act === 'bud') In.budQ = true; else if (act === 'frost') In.frostQ = true;
});
window.addEventListener('keyup', e => { In.keys[e.key.toLowerCase()] = false; keyMove(); });
window.addEventListener('mousedown', () => { if (kbCur) { kbCur.classList.remove('kbf'); kbCur = null; } }, true);
/* v70.9: a real mouse works on touch-screen computers too (mouse events that a finger produces are ignored) */
let lastFinger = -1e9;
for (const ev of ['touchstart', 'touchend', 'touchcancel']) window.addEventListener(ev, () => { lastFinger = performance.now(); In.mouse.seen = In.mouse.down = false; }, { capture: true, passive: true });
const realMouse = e => performance.now() - lastFinger > 800 && (e.target === canvas || e.target.id === 'touchLayer');
window.addEventListener('mousemove', e => { if (!realMouse(e)) return; In.mouse.x = e.clientX; In.mouse.y = e.clientY; In.mouse.seen = true; });
window.addEventListener('mousedown', e => { if (!realMouse(e)) return; A.init(); if (e.button === 2) { if (G.state === 'play') In.spcQ = true; return; } if (e.button === 0) { In.mouse.x = e.clientX; In.mouse.y = e.clientY; In.mouse.seen = In.mouse.down = true; } });
window.addEventListener('contextmenu', e => { if (G.state === 'play' || G.state === 'paused') e.preventDefault(); });
let wheelT = 0; canvas.addEventListener('wheel', e => { if (G.state !== 'play') return; e.preventDefault(); const n = performance.now(); if (n - wheelT > 250 && Math.abs(e.deltaY) > 2) { wheelT = n; In.swapQ = true; } }, { passive: false });
window.addEventListener('mouseup', () => { In.mouse.down = false; });
function mouseAim() {
  if (!In.mouse.seen || !player) return;
  if (window.R3D && R3D.active()) { const a = R3D.aim(In.mouse.x, In.mouse.y); if (a) { In.ax = a.x; In.ay = a.y; In.aimOn = true; In.fire = In.mouse.down; } return; }
  let wx = G.cam.x + In.mouse.x / SCALE, wy = G.cam.y + In.mouse.y / SCALE; const f = G.zf; if (f) { wx = f.x + (wx - G.cam.x - VW / 2) / f.z; wy = f.y + (wy - G.cam.y - VIEW_H / 2) / f.z; }
  In.ax = wx - player.x; In.ay = wy - (player.y - 20); In.aimOn = true; In.fire = In.mouse.down;
}
window.addEventListener('blur', () => { In.keys = {}; keyMove(); In.mouse.down = false; pauseGame(); });
let sleepTrack = null;
function goSleep() {
  if (G.sleeping) return; G.sleeping = true; pauseGame(); In.keys = {}; In.mouse.down = false;
  sleepTrack = Music.on ? (G.state === 'base' ? 'base' : G.state === 'menu' ? 'menu' : null) : null;
  try { Music.stop(); Amb.stop(); } catch (e) {} try { if (A.ctx && A.ctx.state === 'running') A.ctx.suspend(); } catch (e) {} keepAwake(false);
}
function wakeUp() {
  if (!G.sleeping || document.hidden) return; G.sleeping = false;
  try { if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); } catch (e) {}
  if (sleepTrack && (G.state === 'menu' || G.state === 'base') && !Movie) { Music.play(sleepTrack); if (G.state === 'base') Amb.start(); } sleepTrack = null; last = performance.now();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) goSleep(); else wakeUp(); });
window.addEventListener('pagehide', goSleep); window.addEventListener('pageshow', () => setTimeout(wakeUp, 50));
document.addEventListener('freeze', goSleep); document.addEventListener('resume', () => setTimeout(wakeUp, 50));
