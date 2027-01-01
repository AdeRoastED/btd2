'use strict';
/* Boot: loaded last, when every other script is ready. Anything that runs right away (and not from an event)
   and needs code from several files belongs here. */
gameReady = true; if (sprLeft <= 0) sprDone();
try { s2WeaponUnlocks(); } catch (e) { }
/* Optional 3D renderer: ?r=3d. Weak phones keep the 2D one: little memory, or 3D was too slow here in the last 7 days (see qDown).
   &force=1 skips these checks. Without WebGL 2 the import fails and the game simply stays in 2D. */
{ const q = new URLSearchParams(location.search), weak = (navigator.deviceMemory || 8) < 4 || Date.now() - store.get('btd_3dslow', 0) < 7 * 864e5;
  if (q.get('r') === '3d' && (!weak || q.get('force') === '1')) import('./render3d/index.js').catch(e => logErr('3D renderer: ' + e.message)); }
requestAnimationFrame(frame);
