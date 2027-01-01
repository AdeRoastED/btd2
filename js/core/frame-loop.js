'use strict';
/* v45: an error inside the game logic is caught and logged (🐞 bug report); the loop keeps going */
let stepErrN = 0, stepErrMsg = '';
function safeStep() { try { step(); } catch (e) { const m = (e && e.message) || String(e); if (m !== stepErrMsg || stepErrN % 300 === 0) logErr('step: ' + m + ' · ' + ((e && e.stack) || '').split('\n').slice(1, 3).map(x => x.trim()).join(' < ')); stepErrMsg = m; stepErrN++; if (stepErrN === 1) console.error(e); } }
function frame(now) {
  const t0 = performance.now();
  try { frameBody(now); } catch (e) { logErr('frame: ' + ((e && e.message) || e)); }
  if (Perf.n) Perf.work += performance.now() - t0;   // v69.7: time the phone needs per frame (headroom for raising quality again)
  requestAnimationFrame(frame);
}
function frameBody(now) {
  let dt = now - last; last = now; if (dt > 200) dt = 200; G.fps = (G.fps || 60) * 0.95 + (1000 / Math.max(1, dt)) * 0.05;
  perfWatch(dt); { const tv = !!(G.story && G.story.hint && (G.state === 'play' || G.state === 'tutwait')); if (tv !== G.tutVis) { G.tutVis = tv; $('tut').classList.toggle('hidden', !tv); } } if (G.state === 'play' && !wakeLock && G.time % 300 === 1) keepAwake(true); else if (G.state !== 'play' && G.state !== 'dying' && wakeLock && G.state !== 'paused') keepAwake(false);
  if (G.tutWait && G.state === 'play') tutUnfocus(); if (G.tutWait && !player) tutUnfocus();
  if (G.tutWait && ((G.tutWait.n = (G.tutWait.n || 0) + 1) % 8 === 0 || !G.tutWait.m)) tutHoleTick(); // v65
  mouseAim(); tutPadPoll(); padPoll(); keyHudTick();
  if (G.slowmo > 0) G.slowmo--; G.zoomV = (G.zoomV || 1) + (((G.slowmo > 0 ? 1.14 : 1)) - (G.zoomV || 1)) * 0.08;
  if (G.state === 'play' || G.state === 'dying') { acc += dt * (G.slowmo > 0 ? 0.32 : 1) * (Cfg.slow ? RELAX : 1); if (Cfg.slow && G.state === 'play') G.relaxUsed = true; let n = 0; while (acc >= STEP && n < 12) { safeStep(); acc -= STEP; n++; } if (n === 12) acc = 0; } else acc = 0;
  if (calmNow() !== calmRes) resize();
  try { render(); drawHeroPreviews(); renderMovie(); } catch (e) { if (G.time % 300 === 0) logErr('render: ' + ((e && e.message) || e)); console.error(e); }
}
document.addEventListener('pointerdown', () => { A.init(); if (G.state === 'menu' && !Music.on) Music.play('menu'); }, { once: true });
makeTextures(); makeThemeTextures();
refreshMenu();
try { for (const f of ['20px Bebas Neue', '20px Creepster', '20px Barlow', 'bold 20px Barlow', '20px Special Elite']) document.fonts.load(f); } catch (e) {}
applyControls();
// v69.17: modest phones start with a slightly lower drawing resolution (the automatic quality control still adjusts from there)
if (!Cfg.perfInit) { Cfg.perfInit = 1; if ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4) Cfg.dprCap = Math.min(Cfg.dprCap || 2, 1.5); saveCfg(); resize(); }
if (!Cfg.lang) { const n = (navigator.language || 'en').slice(0, 2).toLowerCase(); Cfg.lang = I18N[n] ? n : 'en'; }
document.documentElement.classList.toggle('bigtext', !!Cfg.bigText); document.documentElement.classList.toggle('cb', !!Cfg.cb);
// v44: a menu icon that fails to load (bad connection) tries again
document.querySelectorAll('#startScreen img').forEach(im => { let n = 0; im.addEventListener('error', () => { if (n++ < 4) setTimeout(() => { im.src = im.src.split('?')[0] + '?r=' + Date.now(); }, 1500 * n); }); if (im.complete && !im.naturalWidth && im.src) im.src = im.src.split('?')[0] + '?r=' + Date.now(); });
try { applyLang(); refreshMenu(); } catch (e) { console.error(e); }
try { trObs.observe(document.body, { subtree: true, childList: true, characterData: true }); } catch (e) { }
