/* 3D quality levels. The first one is a guess from the device; after that the game's own frame timer (perfWatch in
   core/loop.js) asks for less when the picture is slow and for more when it runs smoothly. Below 'low' comes the 2D renderer.
   ?q=low|medium|high fixes a level and turns the automatic changes off. */
export const LEVELS = [
  { name: 'low', dpr: 1, layer: 0.75, sprite: 1.1, lights: 4, moon: 0, torch: 0 },
  { name: 'medium', dpr: 1.5, layer: 1, sprite: 1.5, lights: 8, moon: 1024, torch: 0 },
  { name: 'high', dpr: 2, layer: 1.25, sprite: 2, lights: 14, moon: 2048, torch: 1024 }
]; // dpr: screen resolution, layer: blood and signals on the floor, sprite: cut-outs, moon / torch: shadow map size (0 = no shadows)

const TOP = LEVELS.length - 1, KEEP = 7 * 864e5, TRIAL = 30000;
const fixed = LEVELS.findIndex(l => l.name === new URLSearchParams(location.search).get('q'));
function guess() {
  const mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 4;
  return mem <= 4 || cores <= 4 ? 0 : isTouch ? 1 : TOP;
}
const old = store.get('btd_3dq', null), known = old && Date.now() - old.t < KEEP && LEVELS[old.level];
let level = fixed >= 0 ? fixed : known ? old.level : guess(), cap = known ? old.cap : TOP, raisedAt = -1e9;
export const quality = { ...LEVELS[level] };

function change(to) { level = to; Object.assign(quality, LEVELS[to]); store.set('btd_3dq', { level, cap, t: Date.now() }); }
/* false = already at the lowest level */
export function lower(hard) {
  if (fixed >= 0) return true; if (level === 0) return false;
  if (performance.now() - raisedAt < TRIAL) cap = level - 1; // the step up was too much: do not try it again
  change(hard ? 0 : level - 1); return true;
}
export const canRaise = () => fixed < 0 && level < Math.min(cap, TOP);
export function raise() { if (!canRaise()) return false; raisedAt = performance.now(); change(level + 1); return true; }
