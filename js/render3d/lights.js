/* The 2D light list (collectLights) turned into real lights: a fixed pool of point lights, the torch as a spotlight, the moon. */
import { AmbientLight, DirectionalLight, PointLight, SpotLight, Group, Color } from '../../vendor/three/three.min.js';
import { HS, focus, withWindow } from './view.js';
import { quality } from './quality.js';

const POOL = 14; // how many are used depends on the quality level only: a different number makes Three.js rebuild every shader
export const lights = new Group();
const ambient = new AmbientLight('#aab0d8', 1), moon = new DirectionalLight('#9fb0ff', 1), torch = new SpotLight('#fff0d0', 0, 620, 0.5, 0.55, 0);
const pool = Array.from({ length: POOL }, () => new PointLight('#fff', 0, 200, 0)); lights.add(ambient, moon, moon.target, torch, torch.target, ...pool);
moon.shadow.bias = -0.0008; moon.shadow.normalBias = 1.5; moon.shadow.radius = 2;
Object.assign(moon.shadow.camera, { left: -900, right: 900, top: 800, bottom: -800, near: 10, far: 2600 });
torch.shadow.camera.near = 12; torch.shadow.bias = -0.002; torch.shadow.normalBias = 1;

const colours = new Map(), white = [1, 0.94, 0.84, 0];
function tint(css) { // 'rgba(255,110,30,0.28)' or '#rrggbbaa' -> [r, g, b, strength]
  if (!css) return white; let q = colours.get(css); if (q) return q;
  const m = css.match(/[\d.]+/g); if (css[0] === '#') { const n = new Color(css.slice(0, 7)); q = [n.r, n.g, n.b, parseInt(css.slice(7, 9) || 'ff', 16) / 255]; } else q = [m[0] / 255, m[1] / 255, m[2] / 255, +(m[3] ?? 1)];
  if (colours.size > 300) colours.clear(); colours.set(css, q); return q;
}

let level = '';
function shadows(l, size) { l.castShadow = size > 0; l.shadow.map?.dispose(); l.shadow.map = null; if (size) l.shadow.mapSize.set(size, size); }
function applyQuality() { level = quality.name; pool.forEach((p, i) => { p.visible = i < quality.lights; }); shadows(moon, quality.moon); shadows(torch, quality.torch); }

export function updateLights(x0, x1) {
  if (level !== quality.name) applyQuality();
  const L = G.L, all = withWindow(x0, x1, collectLights), cone = all.find(l => l.cone);
  const bolt = G.bolt > 0 && Cfg.flashes !== false ? G.bolt / 26 : 0, dark = G.blackout ? 0.96 : G.flickT > 0 ? Math.max(L.dark, 0.9) : L.dark;
  // the 2D mask is black at this opacity: the same darkness as light (PI = texture colours unchanged)
  const open = Math.pow(1 - dark * (G.blackout || G.flickT > 0 ? 1 : 0.62), 2.2) * Math.PI;
  ambient.intensity = open * 0.5 + bolt * 2; moon.intensity = open * (outdoor() ? 0.7 : 0.35) + bolt * 3;
  const sx = Math.round(focus.x / 8) * 8, sy = Math.round(focus.y / 8) * 8; // whole steps: the shadow edges do not swim while the camera moves
  moon.position.set(sx - 420, 1000, sy + 520); moon.target.position.set(sx, 0, sy);
  const pts = all.filter(l => !l.cone && l.r > 0 && l.i > 0).map(l => ({ l, w: l.i * l.r / (200 + Math.hypot(l.x - focus.x, l.y - focus.y)) })).sort((a, b) => b.w - a.w);
  pool.forEach((p, i) => { const q = pts[i]; if (!q) { p.intensity = 0; return; } const l = q.l, c = tint(l.col);
    const m = Math.min(0.8, c[3] * 2.4), n = [1, 0.93, 0.82].map((v, j) => v + (c[j] - v) * m);
    p.color.setRGB(n[0], n[1], n[2], 'srgb'); p.intensity = l.i * 2.3; p.distance = l.r * 1.25;
    p.position.set(l.x, clamp(l.r * 0.42, 30, 95) * HS, Math.max(l.y + 16, L.TOP + 36)); });
  if (cone) { const a = cone.a, h = 115; // held high, or the light would only graze the floor
     torch.intensity = cone.i * 15; torch.distance = cone.len * 1.35; torch.angle = cone.spread;
    torch.position.set(cone.x + Math.cos(a) * 16, h, cone.y + 12 + Math.sin(a) * 16); torch.target.position.set(cone.x + Math.cos(a) * 300, 0, cone.y + 12 + Math.sin(a) * 300); } else torch.intensity = 0;
}
