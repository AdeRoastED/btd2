/* Camera and coordinate mapping.
   Game: x, y on the ground (y grows towards the viewer), z = height. Three.js: X = x, Y = height, Z = y.
   Heights are stretched by HS so that, seen from the tilted camera, one unit of height covers the same
   screen pixels as in the 2D game. Every height offset written for the 2D renderer then stays valid. */
import { PerspectiveCamera, Vector3 } from '../../vendor/three/three.min.js';

const PITCH = 47 * Math.PI / 180, FOV = 28;
export const HS = 1 / Math.cos(PITCH);
export const camera = new PerspectiveCamera(FOV, 16 / 9, 50, 4000);
export const focus = { x: 0, y: 0 };
const DIST = VIEW_H / 2 / Math.tan(FOV * Math.PI / 360);
const v = new Vector3(), dir = new Vector3();

export function updateCamera() {
  const L = G.L, zoom = gZoom() * (G.zoomV || 1), close = zoom > 1.002;
  let fx = G.cam.x + VW / 2, fy = G.cam.y + VIEW_H / 2;
  if (close) { // same idea as the 2D zoom: move in around the hero (or the point the game wants to show)
    const t = G.focus && G.zoomV > 1.002 ? G.focus : player, k = Math.min(1, (zoom - 1) * 4), mx = VW / 2 * (1 - 1 / zoom);
    fx += clamp(t.x - fx, -mx, mx) * k; fy += (t.y - 20 - fy) * k;
  }
  focus.x = fx; focus.y = clamp(fy, L.TOP + 150, L.BOT - 130);
  const sh = G.shake > 0 && Cfg.shake ? G.shake : 0, d = DIST / zoom;
  camera.aspect = SW / SH; camera.updateProjectionMatrix();
  camera.position.set(focus.x + rand(-1, 1) * sh, d * Math.sin(PITCH) + rand(-1, 1) * sh, focus.y + d * Math.cos(PITCH));
  camera.rotation.set(-PITCH, 0, 0); camera.updateMatrixWorld();
}

/* ground point + height -> CSS pixels, with the scale (CSS pixels per game unit) at that depth */
export function project(x, y, h = 0) {
  v.set(x, h * HS, y).applyMatrix4(camera.matrixWorldInverse);
  const scale = SH / 2 / Math.tan(FOV * Math.PI / 360) / -v.z;
  return { x: SW / 2 + v.x * scale, y: SH / 2 - v.y * scale, scale };
}

/* CSS pixels -> ground point, on the horizontal plane at height h */
export function unproject(px, py, h = 0) {
  dir.set(px / SW * 2 - 1, 1 - py / SH * 2, 0.5).unproject(camera).sub(camera.position);
  if (dir.y > -1e-4) return null;
  const t = (h * HS - camera.position.y) / dir.y;
  return { x: camera.position.x + dir.x * t, y: camera.position.z + dir.z * t };
}

/* part of the ground on screen (the far edge is the widest) */
export function groundRange() {
  const a = unproject(0, 0), b = unproject(SW, 0);
  return { x0: Math.max(a.x, focus.x - VW) - 40, x1: Math.min(b.x, focus.x + VW) + 40 };
}

/* The 2D draw functions skip what is outside G.cam / VW. Run fn with that window set to [x0, x1]. */
export function withWindow(x0, x1, fn) {
  const cx = G.cam.x, vw = VW; G.cam.x = x0; VW = x1 - x0;
  try { return fn(); } finally { G.cam.x = cx; VW = vw; }
}
