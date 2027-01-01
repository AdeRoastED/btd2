'use strict';
/* Boot: loaded last, when every other script is ready. Anything that runs right away (and not from an event)
   and needs code from several files belongs here. */
gameReady = true; if (sprLeft <= 0) sprDone();
try { s2WeaponUnlocks(); } catch (e) { }
if (new URLSearchParams(location.search).get('r') === '3d') import('./render3d/index.js').catch(e => logErr('3D renderer: ' + e.message)); // without it the 2D renderer stays on
requestAnimationFrame(frame);
