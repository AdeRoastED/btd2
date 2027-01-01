/* Three.js renderer, switched on with ?r=3d. The simulation is untouched: this only reads the game state and draws it.
   Game variables (G, player, enemies, Cfg...) are the globals of the classic scripts. */
import { WebGLRenderer, Scene, Color, NoToneMapping, PCFShadowMap } from '../../vendor/three/three.min.js';
import { HS, camera, updateCamera, unproject, groundRange } from './view.js';
import { ground, updateGround } from './ground.js';
import { walls, updateBuildings } from './buildings.js';
import { props, updateProps } from './props.js';
import { sprites, updateSprites, stats } from './sprites.js';
import { lights, updateLights } from './lights.js';
import { effects, updateEffects } from './effects.js';
import { quality, lower, raise, canRaise } from './quality.js';
import { drawOverlay } from './overlay.js';

const CHAPTERS = new Set(['streets']); // chapters ready for 3D; the others, the menus and the Hideout use the 2D renderer
const cv = document.createElement('canvas'); cv.id = 'game3d'; cv.hidden = true; canvas.before(cv);
const gl = new WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
gl.toneMapping = NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap;
const scene = new Scene(); scene.background = new Color('#0a0610'); scene.add(ground, walls, props, sprites, effects, lights);
let size = '', failed = false, seen = -1;
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); failed = true; }); cv.addEventListener('webglcontextrestored', () => { failed = !cv.isConnected; });

const active = () => { // also asked by the mouse code, between two frames
  const on = !failed && !!player && !!G.L && CHAPTERS.has(G.L.ch) && G.state !== 'menu' && G.state !== 'base' && $('startScreen').classList.contains('hidden');
  if (cv.hidden === on) cv.hidden = !on; return on;
};
function render() {
  try {
    const d = Math.min(DPR, quality.dpr), s = [SW, SH, d].join(); if (s !== size) { size = s; gl.setPixelRatio(d); gl.setSize(SW, SH); }
    updateCamera(); const { x0, x1 } = groundRange();
    updateGround(x0, x1); updateBuildings(x0, x1); updateProps(x0, x1); updateSprites(x0, x1); updateLights(x0, x1); updateEffects(x0, x1);
    gl.render(scene, camera); drawOverlay();
  } catch (e) { failed = true; cv.hidden = true; logErr('3D renderer off: ' + e.message); console.error(e); } // the next frame is 2D
}
/* mouse position -> aim direction from the hero, on the plane at chest height */
function aim(px, py) { const p = unproject(px, py, 20); return p && { x: p.x - player.x, y: p.y - player.y }; }

/* for good, until the page is loaded again: also gives the graphics memory back */
function off() { failed = true; cv.remove(); gl.dispose(); gl.forceContextLoss(); }

window.R3D = { active, render, aim, off, lower, raise, canRaise, HS, stats: () => ({ q: quality.name, ...stats, calls: gl.info.render.calls, tris: gl.info.render.triangles, tex: gl.info.memory.textures, failed }) };
