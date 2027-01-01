'use strict';
/* ---------- v31 GAMEPAD / JOYSTICK: any controller, remappable (Settings → Controls → Gamepad) ---------- */
const PAD_ACTS = [['roll', 'Roll · menus: select', 'b0'], ['frost', 'Frost bomb · menus: back', 'b1'], ['spc', 'Special', 'b2'], ['swap', 'Swap weapon', 'b3'], ['bud', 'Call partner', 'b4'], ['ult', 'Ultimate', 'b5'], ['fire', 'Fire (hold, no right stick)', 'b7'], ['auto', 'Auto-aim', 'b11'], ['pause', 'Pause', 'b9']];
const PAD_STD = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'SELECT', 'START', 'L3', 'R3', 'D-UP', 'D-DOWN', 'D-LEFT', 'D-RIGHT', 'HOME'];
const padDefaults = () => ({ move: { x: 0, xs: 1, y: 1, ys: 1 }, aim: { x: 2, xs: 1, y: 3, ys: 1 }, dz: 0.2, b: Object.fromEntries(PAD_ACTS.map(a => [a[0], a[2]])) });
Cfg.pad = Object.assign(padDefaults(), Cfg.pad || {}); Cfg.pad.b = Object.assign(padDefaults().b, Cfg.pad.b || {});
const Pad = { on: false, idx: -1, prev: {}, cur: { x: 300, y: 200 }, cap: null, moving: false, aiming: false, std: true, id: '' };
const padGet = () => { const gs = navigator.getGamepads ? navigator.getGamepads() : []; let g = gs[Pad.idx]; if (!g) { g = Array.from(gs).find(x => x && x.connected); if (g) Pad.idx = g.index; } if (g) { Pad.std = g.mapping === 'standard'; Pad.id = g.id; } return g || null; };
function padHas(g, b) { if (!b) return false; if (b[0] === 'b') { const x = g.buttons[+b.slice(1)]; return !!x && (x.pressed || x.value > 0.5); } const i = parseInt(b.slice(1)), s = b.endsWith('-') ? -1 : 1; return (g.axes[i] || 0) * s > 0.6; }
const padName = b => !b ? '—' : b[0] === 'b' ? (Pad.std && PAD_STD[+b.slice(1)] ? PAD_STD[+b.slice(1)] : 'Button ' + (+b.slice(1) + 1)) : 'Axis ' + (parseInt(b.slice(1)) + 1) + (b.endsWith('-') ? ' −' : ' +');
function padRumble(ms) { try { const g = Pad.on && padGet(); if (g && g.vibrationActuator) g.vibrationActuator.playEffect('dual-rumble', { duration: Math.min(400, Array.isArray(ms) ? ms.reduce((a, b) => a + b, 0) : ms), strongMagnitude: 0.6, weakMagnitude: 0.4 }); } catch (e) {} }
function padSetOn(v) { if (Pad.on === v) return; Pad.on = v; document.body.classList.toggle('padOn', v); $('padCur').classList.toggle('hidden', true); if (v && G.state === 'play') resetInput(); }
window.addEventListener('gamepadconnected', e => { Pad.idx = e.gamepad.index; setTimeout(() => banner('🎮 CONTROLLER READY', 'Change buttons in Settings → Controls → Gamepad'), 200); if ($('padScreen') && !$('padScreen').classList.contains('hidden')) openPad(); });
window.addEventListener('gamepaddisconnected', () => { padSetOn(false); if (!$('padScreen').classList.contains('hidden')) openPad(); });
window.addEventListener('touchstart', () => padSetOn(false), { passive: true });
function padClick(x, y) {
  const c = $('padCur'); c.style.visibility = 'hidden'; const el = document.elementFromPoint(x, y); c.style.visibility = ''; if (!el) return;
  const o = { clientX: x, clientY: y, bubbles: true, cancelable: true, pointerId: 77, pointerType: 'mouse' };
  try { el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new PointerEvent('pointerup', o)); } catch (e) {}
  el.dispatchEvent(new MouseEvent('click', o)); if (el.tagName === 'INPUT' && el.type !== 'checkbox') el.focus();
}
function padBack() {
  if (G.state === 'mart') { closeMart(); return; }
  if (layE) return closeLayEd(false);
  if (!$('artView').classList.contains('hidden')) return $('artClose').click();
  if (G.talkQ) return talkNext(); if (roomOpen) return closeRoom();
  const ov = Array.from(document.querySelectorAll('.overlay:not(.hidden)')).pop() || $('baseScreen'); if (!ov) return;
  const b = Array.from(ov.querySelectorAll('button')).find(x => /back|cancel|close|done|^menu$|◀/i.test(x.id + ' ' + x.textContent.trim()) && x.offsetParent);
  if (b) b.click(); else if (G.state === 'paused') resumeGame();
}
function padCapture(g) {
  const C = Pad.cap; if (!C.base) { C.base = { a: g.axes.slice(), b: g.buttons.map(x => x.pressed) }; C.t = 0; return; }
  if (++C.t > 600) { Pad.cap = null; openPad(); return; }
  g.buttons.forEach((x, i) => { if (!x.pressed) C.base.b[i] = false; });
  let best = -1, bv = 0; g.axes.forEach((v, i) => { const d = v - (C.base.a[i] || 0); if (Math.abs(d) > 0.6 && Math.abs(d) > Math.abs(bv)) { best = i; bv = d; } });
  if (C.stick) { if (best < 0) return; const S = Cfg.pad[C.stick]; if (C.step === 0) { S.x = best; S.xs = bv > 0 ? 1 : -1; C.step = 1; C.base = null; C.wait = 30; } else { if (best === S.x) return; S.y = best; S.ys = bv > 0 ? 1 : -1; Pad.cap = null; saveCfg(); SFX.heal(); openPad(); } return; }
  const bi = g.buttons.findIndex((x, i) => x.pressed && !C.base.b[i]);
  if (bi >= 0) { Cfg.pad.b[C.act] = 'b' + bi; } else if (best >= 0) Cfg.pad.b[C.act] = 'a' + best + (bv > 0 ? '+' : '-'); else return;
  Pad.cap = null; saveCfg(); SFX.heal(); openPad();
}
function padPoll() {
  const g = padGet(); if (!g) { if (Pad.on) padSetOn(false); return; }
  if (Pad.cap) { if (Pad.cap.wait > 0) { Pad.cap.wait--; return; } padCapture(g); return; }
  const C = Cfg.pad, ax = S => [(g.axes[S.x] || 0) * S.xs, (g.axes[S.y] || 0) * S.ys], bt = i => !!(g.buttons[i] && g.buttons[i].pressed);
  let [mx, my] = ax(C.move); if (bt(12) || bt(13) || bt(14) || bt(15)) { mx = (bt(15) ? 1 : 0) - (bt(14) ? 1 : 0); my = (bt(13) ? 1 : 0) - (bt(12) ? 1 : 0); }
  const dm = Math.hypot(mx, my); if (dm < C.dz) mx = my = 0; else { const k = Math.min(1, (dm - C.dz) / (1 - C.dz)) / dm; mx *= k; my *= k; }
  const [rx, ry] = ax(C.aim), rm = Math.hypot(rx, ry), P = {}; for (const [a] of PAD_ACTS) P[a] = padHas(g, C.b[a]);
  const prev = Pad.prev, edge = a => P[a] && !prev[a]; Pad.prev = P;
  if (!Pad.on) { if (dm > C.dz || rm > 0.4 || Object.values(P).some(Boolean)) padSetOn(true); else return; }
  const play = G.state === 'play' || G.state === 'dying';
  $('padCur').classList.toggle('hidden', play || G.state === 'talk' || G.state === 'comic');
  if (play) {
    if (dm > 0 || Pad.moving) { In.mx = mx; In.my = my; Pad.moving = dm > 0; }
    if (rm > 0.35) { In.ax = rx / rm; In.ay = ry / rm; In.aimOn = In.fire = true; In.mouse.seen = false; Pad.aiming = true; }
    else if (P.fire) { In.aimOn = In.fire = true; if (dm > 0) { In.ax = mx; In.ay = my; } Pad.aiming = true; }
    else if (Pad.aiming) { In.aimOn = In.fire = false; Pad.aiming = false; }
    if (edge('roll')) In.rollQ = true; if (edge('spc')) In.spcQ = true; if (edge('ult')) In.ultQ = true; if (edge('swap')) In.swapQ = true;
    if (edge('frost')) In.frostQ = true; if (edge('bud')) In.budQ = true; if (edge('auto')) toggleAuto(); if (edge('pause') && G.state === 'play') pauseGame();
    return;
  }
  if (G.state === 'talk') { if (edge('roll') || edge('frost') || edge('spc')) talkNext(); return; }
  if (G.state === 'comic') { if (edge('roll')) $('comic').click(); return; }
  if (G.state === 'paused' && edge('pause')) { resumeGame(); return; }
  const cu = Pad.cur; cu.x = clamp(cu.x + mx * 11, 4, innerWidth - 4); cu.y = clamp(cu.y + my * 11, 4, innerHeight - 4);
  $('padCur').style.transform = `translate(${cu.x}px,${cu.y}px)`;
  if (edge('roll')) padClick(cu.x, cu.y); if (edge('frost')) padBack();
  if (Math.abs(ry) > 0.3) { let el = document.elementFromPoint(cu.x, cu.y); while (el && el !== document.body && !(el.scrollHeight > el.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(el).overflowY))) el = el.parentElement; if (el && el !== document.body) el.scrollTop += ry * 14; }
}
function openPad() {
  const g = padGet(), C = Cfg.pad, cap = Pad.cap;
  $('padInfo').textContent = g ? `Connected: ${g.id.slice(0, 60)}${Pad.std ? '' : ' (non-standard: set your buttons below)'}` : 'No controller found. Plug it in or switch it on, then press any button.';
  const row = (k, name, val, isStick) => `<div class="crow"><div class="cn">${name}</div><div class="cseg"><span class="pv">${cap && (cap.act === k || cap.stick === k) ? (cap.stick ? (cap.step ? 'Push it DOWN…' : 'Push it RIGHT…') : 'Press a button…') : val}</span><button data-k="${k}" data-s="${isStick ? 1 : ''}">SET</button></div></div>`;
  $('padOpts').innerHTML = row('move', 'Move stick', `Axes ${C.move.x + 1}/${C.move.y + 1}`, true) + row('aim', 'Aim + fire stick', `Axes ${C.aim.x + 1}/${C.aim.y + 1}`, true) + PAD_ACTS.map(([k, n]) => row(k, n, padName(C.b[k]))).join('')
    + `<div class="crow"><div class="cn">Stick dead zone<small>raise it if your hero drifts</small></div><div class="cseg">${[0.1, 0.2, 0.3].map(v => `<button class="${C.dz === v ? 'on' : ''}" data-dz="${v}">${v === 0.1 ? 'LOW' : v === 0.2 ? 'MID' : 'HIGH'}</button>`).join('')}</div></div>`;
  $('padOpts').querySelectorAll('button[data-k]').forEach(b => b.onclick = () => { SFX.click(); Pad.cap = b.dataset.s ? { stick: b.dataset.k, step: 0, wait: 20 } : { act: b.dataset.k, wait: 20 }; openPad(); });
  $('padOpts').querySelectorAll('button[data-dz]').forEach(b => b.onclick = () => { SFX.click(); C.dz = +b.dataset.dz; saveCfg(); openPad(); });
  showOnly('padScreen');
}
