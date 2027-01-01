'use strict';
/* ---------- 10. LOOP ---------- */
function checkOrientation() { const portrait = isTouch && innerHeight > innerWidth; document.body.classList.toggle('portrait', portrait); if (portrait) pauseGame(); }
/* v70.6: hideout, menus, shop and comics are always drawn in high definition; Fast / Smooth mode only lowers the fighting */
let calmRes = false;
const calmNow = () => G.state === 'base' || G.state === 'mart' || G.state === 'comic';
function resize() {
  calmRes = calmNow(); const area = innerWidth * innerHeight;
  DPR = calmRes ? Math.min(window.devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(3.2e6 / area))) : Math.min(window.devicePixelRatio || 1, Cfg.dprCap || 2, Math.max(1, Math.sqrt(1.3e6 / area))); SW = innerWidth; SH = innerHeight;
  canvas.width = Math.round(SW * DPR); canvas.height = Math.round(SH * DPR); canvas.style.width = SW + 'px'; canvas.style.height = SH + 'px';
  SCALE = SH / VIEW_H; VW = SW / SCALE;
  LQ = Cfg.hq || calmRes ? 0.5 : 0.33; lightC.width = Math.ceil(VW * LQ) + 2; lightC.height = Math.ceil(VIEW_H * LQ) + 2;
  checkOrientation(); placeSticks(); try { layoutBtns(); drawCtrlPrev(); } catch (e) {} if (Movie) sizeMovie();
}
window.addEventListener('resize', resize); resize();
const STEP = 1000 / 60; let last = performance.now(), acc = 0;
const Perf = { sum: 0, n: 0, warm: 0, work: 0, slow: 0, good: 0, lastDown: 0, upNeed: 3 };
/* v69.7: automatic quality. Steps DOWN only after 2 slow checks in a row (a single hiccup no longer lowers quality for ever),
   and steps back UP one notch when the phone has plenty of room. Only the game's own automatic changes are undone; a choice the
   player makes in Settings (High-quality graphics / Fast mode) clears them and is never overridden. */
function qPush(k) { (Cfg.autoSteps = Cfg.autoSteps || []).push({ k, v: Cfg[k] }); }
function qDown(hard) { const cap = Cfg.dprCap || 2; Perf.lastDown = performance.now();
  if (window.R3D && R3D.active()) { // the 3D view has its own quality levels (render3d/quality.js); below the lowest one comes 2D
    if (R3D.lower(hard)) { Perf.warm = -60; return; }
    R3D.off(); store.set('btd_3dslow', Date.now()); hintMsg('⚡ 3D is too heavy for this device: back to the classic view'); return; }
  if (hard && cap > 1) { qPush('dprCap'); qPush('lite'); Cfg.dprCap = 1; Cfg.lite = true; G.lite = true; saveCfg(); resize(); hintMsg('⚡ Fast mode: lighter graphics for your phone (Settings to change)'); return; }
  if (cap > 1.5) { qPush('dprCap'); Cfg.dprCap = 1.5; saveCfg(); resize(); hintMsg('⚙️ Smooth mode: lowered resolution a little for your phone'); }
  else if (!G.lite) { qPush('lite'); G.lite = true; Cfg.lite = true; saveCfg(); hintMsg('⚙️ Smooth mode: fewer particles'); }
  else if (cap > 1) { qPush('dprCap'); Cfg.dprCap = 1; saveCfg(); resize(); }
  else if (Cfg.hq) { qPush('hq'); Cfg.hq = false; saveCfg(); resize(); hintMsg('⚡ Fast mode: high-quality graphics off (Settings to turn back on)'); } }
function qUp() { if (window.R3D && R3D.active()) { if (R3D.raise()) Perf.warm = -60; return; } const st = (Cfg.autoSteps || []).pop(); if (!st) return; Cfg[st.k] = st.v; if (st.k === 'lite') G.lite = !!st.v; saveCfg(); resize(); hintMsg('✨ Graphics back up: your phone has room'); }
function perfWatch(dt) {
  if ((G.state !== 'play' && G.state !== 'menu') || document.hidden) { Perf.sum = Perf.n = Perf.work = 0; Perf.warm = 0; return; }
  if (++Perf.warm < 30) return; Perf.sum += dt; Perf.n++;
  if (Perf.n >= 150 || (Perf.n >= 20 && Perf.sum > 3000)) { const avg = Perf.sum / Perf.n, work = Perf.work / Perf.n; Perf.sum = Perf.n = Perf.work = 0;
    if (avg > 21.5) { Perf.good = 0; if (++Perf.slow >= (avg > 33 ? 1 : 2)) { Perf.slow = 0; if (Perf.lastUp && performance.now() - Perf.lastUp < 30000) Perf.upNeed = Math.min(12, Perf.upNeed * 2); qDown(avg > 33); } }
    else { Perf.slow = 0; if (avg < 18 && work < 7 && (window.R3D && R3D.active() ? R3D.canRaise() : (Cfg.autoSteps || []).length) && performance.now() - Perf.lastDown > 20000) { if (++Perf.good >= Perf.upNeed) { Perf.good = 0; Perf.lastUp = performance.now(); qUp(); } } else Perf.good = 0; } }
}
let wakeLock = null;
async function keepAwake(on) { try { if (on && !wakeLock && 'wakeLock' in navigator && !document.hidden) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; } } catch (e) { wakeLock = null; } }
