/* Back wall buildings as boxes: the painted facade goes on the front, sides and roof are plain. Plus the low wall in front. */
import { Mesh, BoxGeometry, PlaneGeometry, MeshLambertMaterial, CanvasTexture, SRGBColorSpace, Group } from '../../vendor/three/three.min.js';
import { HS } from './view.js';

export const walls = new Group();
const DEPTH = 220, box1 = new BoxGeometry(1, 1, 1), front1 = new PlaneGeometry(1, 1), made = new Map();
const mat = c => new MeshLambertMaterial({ color: c });
const M = { side: mat('#2a2430'), low: mat('#4a444a'), post: mat('#5c565a') };
const curb = new Mesh(box1, M.low); curb.receiveShadow = curb.castShadow = true; walls.add(curb);
const posts = Array.from({ length: 24 }, () => { const m = new Mesh(box1, M.post); m.castShadow = true; walls.add(m); return m; });

function facade(b) { // same pictures as the 2D game: the chapter wall art, or the building drawn in code
  const T = G.L.TOP, art = !!(G.L.ch && ckWallB(b)), h = art ? 300 : b.h + 24, x = art ? b.x : b.x - 8, w = art ? b.w : b.w + 16, k = 1.5;
  let cv; if (art) { cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, -x * k, -(T + 8 - h) * k); withCtx(c, () => chWall(b)); } else { cv = buildingSprite(b); b.cv = null; }
  const map = new CanvasTexture(cv); map.colorSpace = SRGBColorSpace; map.anisotropy = 4;
  return { map, x, w, h, low: art ? 8 : 4, art };
}
function build(b) {
  const F = facade(b), g = new Group(), T = G.L.TOP, H = F.h * HS, y = (F.h / 2 - F.low) * HS;
  const f = new Mesh(front1, new MeshLambertMaterial({ map: F.map, transparent: !F.art, alphaTest: 0.05 })); f.position.set(F.x + F.w / 2, y, T); f.scale.set(F.w, H, 1); f.receiveShadow = true;
  const bodyH = (F.art ? F.h - 12 : b.h) * HS, s = new Mesh(box1, M.side); s.position.set(b.x + b.w / 2, bodyH / 2, T - DEPTH / 2 - 1); s.scale.set(b.w, bodyH, DEPTH); s.castShadow = true;
  g.add(f, s); g.userData = { art: F.art, free() { F.map.dispose(); f.material.dispose(); } }; walls.add(g); return g;
}

export function updateBuildings(x0, x1) {
  const L = G.L;
  for (const [b, g] of made) if (b.x + b.w < x0 - 300 || b.x > x1 + 300 || !buildings.includes(b) || g.userData.art !== !!(L.ch && ckWallB(b))) { g.userData.free(); walls.remove(g); made.delete(b); }
  for (const b of buildings) if (!made.has(b) && b.x + b.w > x0 - 60 && b.x < x1 + 60) made.set(b, build(b));
  const w = x1 - x0, h = 26 * HS; curb.position.set(x0 + w / 2, h / 2, L.BOT + 14); curb.scale.set(w, h, 22);
  posts.forEach((p, i) => { const x = Math.floor(x0 / 80) * 80 + i * 80; p.position.set(x, h / 2 + 3, L.BOT + 14); p.scale.set(9, h + 6, 26); });
}
