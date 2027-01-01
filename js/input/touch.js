'use strict';
// ----- input: twin floating sticks + buttons (touch) -----
function resetInput() { In.mx = In.my = 0; In.fire = false; In.aimOn = false; stickL.id = stickR.id = null; $('stickL').classList.remove('on'); $('stickR').classList.remove('on'); placeSticks(); }
const stickL = { id: null, ox: 0, oy: 0 }, stickR = { id: null, ox: 0, oy: 0 };
function placeSticks() { const sl = $('stickL'), sr = $('stickR'), lx = Cfg.lefty ? 0.76 : 0.14, rx = Cfg.lefty ? 0.14 : 0.76; if (stickL.id === null) { sl.style.left = (SW * lx) + 'px'; sl.style.top = (SH * 0.72) + 'px'; } if (stickR.id === null) { sr.style.left = (SW * rx) + 'px'; sr.style.top = (SH * 0.72) + 'px'; } }
let RAD = 46;
function moveKnob(el, dx, dy) { const d = Math.hypot(dx, dy), k = d > RAD ? RAD / d : 1; el.querySelector('.knob').style.transform = `translate(${dx * k}px,${dy * k}px)`; return { x: dx * k / RAD, y: dy * k / RAD }; }
const layer = $('touchLayer');
layer.addEventListener('touchstart', e => {
  e.preventDefault(); A.init();
  for (const t of e.changedTouches) {
    const leftHalf = Cfg.lefty ? t.clientX >= SW * 0.5 : t.clientX < SW * 0.5;
    if (leftHalf && stickL.id === null) { stickL.id = t.identifier; stickL.ox = t.clientX; stickL.oy = t.clientY; const el = $('stickL'); el.style.left = t.clientX + 'px'; el.style.top = t.clientY + 'px'; el.classList.add('on'); moveKnob(el, 0, 0); }
    else if (!leftHalf && stickR.id === null) { stickR.id = t.identifier; stickR.ox = t.clientX; stickR.oy = t.clientY; const el = $('stickR'); el.style.left = t.clientX + 'px'; el.style.top = t.clientY + 'px'; el.classList.add('on'); moveKnob(el, 0, 0); }
  }
}, { passive: false });
layer.addEventListener('touchmove', e => {
  e.preventDefault();
  for (const t of e.changedTouches) {
    if (t.identifier === stickL.id) { const v = moveKnob($('stickL'), t.clientX - stickL.ox, t.clientY - stickL.oy); const m = Math.hypot(v.x, v.y), dz = [0.1, 0.13, 0.08][Cfg.sens || 1], boost = m > dz ? Math.min(1, (m - dz) / (1 - dz) * [1.05, 1.25, 1.5][Cfg.sens || 1]) / m : 0; In.mx = v.x * boost; In.my = v.y * boost; }
    if (t.identifier === stickR.id) { const v = moveKnob($('stickR'), t.clientX - stickR.ox, t.clientY - stickR.oy); const m = Math.hypot(v.x, v.y); if (m > [0.22, 0.18, 0.12][Cfg.sens || 1]) { In.ax = v.x; In.ay = v.y; In.aimOn = true; In.fire = true; } else { In.aimOn = false; In.fire = false; } }
  }
}, { passive: false });
const endTouch = e => {
  for (const t of e.changedTouches) {
    if (t.identifier === stickL.id) { stickL.id = null; In.mx = In.my = 0; $('stickL').classList.remove('on'); moveKnob($('stickL'), 0, 0); }
    if (t.identifier === stickR.id) { stickR.id = null; In.fire = false; In.aimOn = false; $('stickR').classList.remove('on'); moveKnob($('stickR'), 0, 0); }
  }
  placeSticks();
};
layer.addEventListener('touchend', endTouch); layer.addEventListener('touchcancel', endTouch);
function tapBtn(id, fn) { const el = $(id); el.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); A.init(); el.classList.add('on'); fn(); }, { passive: false }); const end = e => { e.preventDefault(); el.classList.remove('on'); }; el.addEventListener('touchend', end); el.addEventListener('touchcancel', end); el.addEventListener('mousedown', e => { e.stopPropagation(); fn(); }); }
tapBtn('bRoll', () => In.rollQ = true); tapBtn('bSwap', () => In.swapQ = true); tapBtn('bSpc', () => In.spcQ = true); tapBtn('bUlt', () => In.ultQ = true); tapBtn('bBud', () => In.budQ = true); tapBtn('bFrost', () => In.frostQ = true);
