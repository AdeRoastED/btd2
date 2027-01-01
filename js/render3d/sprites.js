/* Characters, shots, pickups and painted props: each one is drawn by the existing 2D code into one shared canvas (atlas)
   and shown on an upright card at its place in the world. So every animation, hit flash and skin works unchanged. */
import { Mesh, MeshDepthMaterial, BufferGeometry, BufferAttribute, MeshLambertMaterial, CanvasTexture, SRGBColorSpace, LinearFilter, DynamicDrawUsage } from '../../vendor/three/three.min.js';
import { HS, withWindow } from './view.js';
import { hasModel } from './props.js';
import { quality } from './quality.js';

const MAX = 600, W = 2048, GAP = 2;
const cv = document.createElement('canvas'); cv.width = W; cv.height = 1024; const c = cv.getContext('2d');
const map = new CanvasTexture(cv); map.colorSpace = SRGBColorSpace; map.generateMipmaps = false; map.minFilter = LinearFilter; map.flipY = false;
const pos = new Float32Array(MAX * 12), uv = new Float32Array(MAX * 8), lit = new Float32Array(MAX * 4), nor = new Float32Array(MAX * 12), idx = new Uint16Array(MAX * 6);
for (let i = 0; i < MAX; i++) { idx.set([0, 1, 2, 2, 1, 3].map(q => q + i * 4), i * 6); for (let q = 0; q < 4; q++) nor.set([0, 0.75, 0.66], i * 12 + q * 3); } // lit from above and from the front, so nobody goes black
const geo = new BufferGeometry(), dyn = (a, n) => { const b = new BufferAttribute(a, n); b.setUsage(DynamicDrawUsage); return b; };
geo.setIndex(new BufferAttribute(idx, 1)); geo.setAttribute('position', dyn(pos, 3)); geo.setAttribute('uv', dyn(uv, 2)); geo.setAttribute('normal', new BufferAttribute(nor, 3)); geo.setAttribute('lit', dyn(lit, 1));
const mat = new MeshLambertMaterial({ map, transparent: true, depthWrite: false, side: 2 });
mat.onBeforeCompile = s => { // lit = 0: keeps its own colours (fire, glowing things)
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float lit; varying float vLit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = lit;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLit;').replace('#include <opaque_fragment>', 'outgoingLight = mix(diffuseColor.rgb, min(outgoingLight, diffuseColor.rgb * 1.15), vLit); // many lights together never burn out the art\n#include <opaque_fragment>');
};
export const sprites = new Mesh(geo, mat); sprites.frustumCulled = false; sprites.renderOrder = 2;
sprites.castShadow = true; sprites.customDepthMaterial = new MeshDepthMaterial({ map, alphaTest: 0.6, side: 2 }); // real shadows with the outline of the drawing
export const stats = { n: 0, k: 0 };

/* things the 2D renderer draws together with the back wall or the floor */
function extras(list) {
  const L = G.L, S = L.plan.safe, T = L.TOP;
  if (S) list.push({ k: T + 1, x: S.door, w: 420, h: 150, b: 46, f: drawSafeDoor });
  if (G.mart) list.push({ k: T + 1, x: G.mart.x, w: 300, h: 220, b: 10, f: drawMart });
  for (const q of G.supplies || []) if (!q.got) list.push({ k: q.y + 10, x: q.x, w: 60, h: 60, f: drawSide });
  for (const D of G.drops || []) list.push({ k: D.y + 10, x: D.x, w: 100, h: 110 + D.z, f: drawSide });
  for (const q of corpses) list.push({ k: q.y - 2, x: q.x, w: 190, h: 120 + (q.fly ? q.fly.h : 0), b: 30, f: () => drawCorpse(q) });
}

export function updateSprites(x0, x1) {
  const list = withWindow(x0, x1, () => { const l = collectSprites(); extras(l); return l; }).filter(s => !(s.o && hasModel(s.o)) && s.x + (s.w || 130) / 2 > x0 && s.x - (s.w || 130) / 2 < x1);
  list.sort((a, b) => a.k - b.k); if (list.length > MAX) list.length = MAX;
  // resolution: as sharp as the screen, lower only when a big crowd would not fit
  let k = Math.min(quality.sprite, DPR * SCALE), H = 0;
  const pack = () => { let x = 0, y = 0, row = 0; for (const s of list) { const w = Math.min(W - GAP, Math.ceil((s.w || 130) * k)), h = Math.ceil(((s.h || 130) + (s.b || 16)) * k); if (x + w + GAP > W) { x = 0; y += row + GAP; row = 0; } s.px = x; s.py = y; s.pw = w; s.ph = h; x += w + GAP; row = Math.max(row, h); } return y + row; };
  while ((H = pack()) > 2048 && k > 0.3) k *= 0.85;
  if (H > cv.height) { cv.height = 2048; map.dispose(); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, Math.min(cv.height, Math.max(H, stats.H || 0) + 2)); stats.H = H;
  withCtx(c, () => withWindow(x0, x1, () => list.forEach((s, i) => {
    const w = s.w || 130, h = s.h || 130, b = s.b || 16;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(s.px, s.py, s.pw, s.ph); c.clip();
    c.setTransform(k, 0, 0, k, s.px - (s.x - w / 2) * k, s.py - (s.k - h) * k); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.textAlign = 'left';
    try { s.f(); } finally { c.restore(); }
    const l = s.x - w / 2, r = l + s.pw / k, t = h * HS, d = (h - s.ph / k) * HS, u0 = s.px / W, u1 = (s.px + s.pw) / W, v0 = s.py / cv.height, v1 = (s.py + s.ph) / cv.height;
    pos.set([l, t, s.k, l, d, s.k, r, t, s.k, r, d, s.k], i * 12); uv.set([u0, v0, u0, v1, u1, v0, u1, v1], i * 8); lit.fill(s.lit === 0 ? 0 : 1, i * 4, i * 4 + 4);
  })));
  for (const a of ['position', 'uv', 'lit']) geo.attributes[a].needsUpdate = true;
  geo.setDrawRange(0, list.length * 6); map.needsUpdate = true; stats.n = list.length; stats.k = k;
}
