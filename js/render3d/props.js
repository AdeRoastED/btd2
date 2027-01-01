/* Street props as real geometry. Anything without a model here is drawn as a cut-out sprite (sprites.js). */
import { Mesh, Group, BoxGeometry, CylinderGeometry, ConeGeometry, ExtrudeGeometry, Shape, MeshLambertMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, AdditiveBlending, DoubleSide } from '../../vendor/three/three.min.js';
import { HS } from './view.js';

export const props = new Group();
const made = new Map(), mats = new Map();
const mat = (c, o) => { const k = c + JSON.stringify(o || ''); let m = mats.get(k); if (!m) mats.set(k, m = new MeshLambertMaterial({ color: c, ...o })); return m; };
const box1 = new BoxGeometry(1, 1, 1), cyl = new CylinderGeometry(1, 1, 1, 20), cone = new ConeGeometry(1, 1, 24, 1, true);
const add = (g, geo, m, x, y, z, w, h, d, shadow = true) => { const q = new Mesh(geo, m); q.position.set(x, y, z); q.scale.set(w, h, d); q.castShadow = shadow; q.receiveShadow = true; g.add(q); return q; };
const texture = (w, h, fn) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; fn(cv.getContext('2d'), w, h); const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; return t; };
function profile(points, depth, bevel = 1.5) { // side outline [x, height] pushed along the depth axis, centred
  const s = new Shape(); points.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath();
  return new ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }).translate(0, 0, -depth / 2 + bevel);
}

// local space: x = -w/2..w/2, y = height, z = -d/2..d/2
const CAR = { // a 130 x 58 saloon, front to the left
  body: profile([[-63, 9], [-64, 24], [-58, 30], [-30, 34], [38, 34], [60, 31], [64, 24], [63, 9], [50, 7], [-50, 7]], 54, 3),
  glass: profile([[-31, 33], [-15, 51], [22, 51], [38, 33]], 47, 1),
  roof: profile([[-17, 49.5], [-14, 53], [21, 53], [24, 49.5]], 49, 1)
};
function car(o) {
  const g = new Group(), col = o.burning ? '#26201e' : o.police ? '#d8dae0' : o.col, paint = mat(col), trim = mat('#17161a'), glass = mat(o.burning ? '#0c0908' : '#1b2a38', { emissive: o.burning ? '#200800' : '#05090d' });
  add(g, CAR.body, paint, 0, 0, 0, 1, 1, 1); add(g, CAR.glass, glass, 0, 0, 0, 1, 1, 1); add(g, CAR.roof, paint, 0, 0, 0, 1, 1, 1);
  for (const x of [-16, 3, 23]) for (const z of [-23.6, 23.6]) add(g, box1, paint, x, 42, z, 3, 17, 1.6, false); // window posts
  for (const x of [-40, 40]) for (const z of [-24, 24]) { add(g, cyl, trim, x, 11, z, 11, 9, 11).rotation.x = Math.PI / 2; add(g, cyl, mat('#77777e'), x, 11, z + Math.sign(z) * 1, 5, 9, 5, false).rotation.x = Math.PI / 2; }
  for (const s of [-1, 1]) { add(g, box1, trim, s * 65, 13, 0, 5, 7, 52); for (const z of [-19, 19]) add(g, box1, mat(o.burning ? '#222' : s < 0 ? '#fff2c0' : '#b02020', o.burning ? {} : { emissive: s < 0 ? '#4a4530' : '#3a0808' }), s * 65, 23, z, 2.5, 6, 9, false); }
  for (const x of [-10, 14]) add(g, box1, mat('#8a8a90'), x, 29, 27.4, 7, 1.6, 1, false); // door handles
  if (o.police) { add(g, box1, mat('#1b1e2a'), -47, 33.6, 0, 30, 3, 48, false).rotation.z = 0.13; add(g, box1, mat('#1b1e2a'), 51, 33.4, 0, 20, 3, 48, false).rotation.z = -0.13; add(g, box1, mat('#1b1e2a'), 3, 21, 27.2, 50, 5, 1, false); const r = add(g, box1, new MeshBasicMaterial(), 2, 56, -9, 9, 5, 15, false), b = add(g, box1, new MeshBasicMaterial(), 2, 56, 9, 9, 5, 15, false); g.userData.tick = () => { const on = G.time % 20 < 10; r.material.color.set(on ? '#ff2a2a' : '#4a0c0c'); b.material.color.set(on ? '#101c50' : '#3a6aff'); }; }
  else if (!o.burning) { add(g, box1, mat('#6a3a22'), -30 + hash(o.x) * 60, 17, 27.3, 16, 7, 0.8, false); if (hash(o.x + 2) > 0.5) g.rotation.y = Math.PI; }
  if (o.hazard) { const q = [-62, 62].map(x => add(g, box1, new MeshBasicMaterial({ color: '#ff9a20' }), x, 22, 27, 5, 4, 2, false)); g.userData.tick = () => q.forEach(m => m.visible = (G.time + o.x) % 50 < 25); }
  g.scale.set(o.w / 130, 0.8, o.d / 58); return g;
}
const JERSEY = (() => { const g = profile([[-10, 0], [-10, 6], [-5, 14], [-3.5, 31], [3.5, 31], [5, 14], [10, 6], [10, 0]], 90, 0.8); return g.rotateY(Math.PI / 2); })();
function barrier(o) { // a row of concrete blocks along the longer side
  const g = new Group(), deep = o.d > o.w, len = deep ? o.d : o.w, wide = deep ? o.w : o.d, n = Math.max(1, Math.round(len / 90)), k = len / n / 90;
  for (let s = 0; s < n; s++) { const b = new Group(); add(b, JERSEY, mat('#8d8b90'), 0, 0, 0, 0.96, 1, Math.min(1, wide / 22)); for (let i = 0; i < 4; i++) for (const z of [-1, 1]) add(b, box1, mat(i % 2 ? '#c8c4bc' : '#a82c2c'), -31.5 + i * 21, 22, z * 4.6, 21, 6, 1, false).rotation.x = z * -0.09;
    b.position.x = (s - (n - 1) / 2) * len / n; b.scale.x = k; g.add(b); }
  if (deep) g.rotation.y = Math.PI / 2; return g;
}
function dumpster(o) {
  const g = new Group(), c = mat('#2c6040'), d = mat('#1b3d29'); add(g, box1, c, 0, 20, 0, o.w, 30, o.d); add(g, box1, d, 0, 5, 0, o.w - 8, 6, o.d - 6);
  for (const s of [-1, 1]) { const l = add(g, box1, d, s * o.w / 4, 38, 0, o.w / 2 - 1, 3, o.d + 4); l.rotation.x = s > 0 ? 0.05 : 0.12; } // lids
  for (let i = -3; i <= 3; i++) add(g, box1, d, i * o.w / 7.5, 20, o.d / 2 + 0.6, 2, 28, 2, false); add(g, box1, mat('#c8c8c0'), 0, 27, o.d / 2 + 1.8, 26, 7, 0.6, false); return g;
}
function barrel(o) {
  const g = new Group(), st = o.style === 'lab' ? ['#3a9a2e', '#1f5a18'] : o.style === 'crypt' ? ['#7a5232', '#3a2414'] : ['#c62a22', '#7a1414'], r = o.w / 2, h = 34;
  const body = new MeshLambertMaterial({ color: st[0], emissive: '#000' }); add(g, cyl, body, 0, h / 2, 0, r, h, r);
  for (const y of [1, 11, 23, h - 1]) add(g, cyl, mat(st[1]), 0, y, 0, r + 0.9, 2, r + 0.9, false); add(g, cyl, mat('#c8c8c8'), r * 0.45, h + 0.6, 0, 2.6, 1.4, 2.6, false);
  const s = add(g, box1, mat('#ffcc22'), 0, 17, r - 0.6, 8, 8, 1.6, false); s.rotation.z = Math.PI / 4;
  g.userData = { tick() { body.emissive.set(o.fuse > 0 && G.time % 6 < 3 ? '#ffb090' : '#000'); }, free() { body.dispose(); } }; return g;
}
let crateMat;
function crate(o) {
  crateMat ||= ['#9a6c38', '#e0b038'].map(col => new MeshLambertMaterial({ map: texture(64, 64, c => { c.fillStyle = col; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(0,0,0,${0.05 + hash(i * 3.3) * 0.16})`; c.fillRect(0, i * 16, 64, 15); c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, i * 16 + 15, 64, 1.5); } c.strokeStyle = 'rgba(60,36,12,0.85)'; c.lineWidth = 8; c.strokeRect(4, 4, 56, 56); c.beginPath(); c.moveTo(8, 8); c.lineTo(56, 56); c.stroke(); }) }));
  const g = new Group(); add(g, box1, crateMat[o.gold ? 1 : 0], 0, o.h / 2, 0, o.w, o.h, o.d); g.rotation.y = (hash(o.x) - 0.5) * 0.25; return g;
}
const beamTex = () => texture(4, 64, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#fff'); q.addColorStop(1, '#000'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
let beamMat;
function lamp(o) { // the arm leans over the street, the glow is real light (lights.js)
  beamMat ||= new MeshBasicMaterial({ color: '#4a3c20', map: beamTex(), transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  const g = new Group(), m = mat('#25212a'), H = 132; add(g, cyl, m, 0, 5, 0, 6, 10, 6); add(g, cyl, m, 0, H / 2, 0, 2.4, H, 2.4); const a = add(g, cyl, m, 11, H + 3, 0, 2, 26, 2); a.rotation.z = -1.25; add(g, box1, m, 25, H + 5, 0, 22, 4, 11);
  const bulb = add(g, box1, new MeshBasicMaterial({ color: '#fff4d0' }), 25, H + 2, 0, 15, 2, 8, false), beam = add(g, cone, beamMat, 25, H / 2, 0, 56, H, 56, false); beam.receiveShadow = false; beam.renderOrder = 6;
  if (o.poster) add(g, box1, mat(o.poster), 0, 62, 3, 11, 15, 1, false);
  g.userData = { tick() { const on = o.on && !G.blackout && hash(Math.floor(G.time / 5) + o.x) > 0.04; bulb.material.color.set(on ? '#fff4d0' : '#2a2828'); beam.visible = on; }, free() { bulb.material.dispose(); } }; return g;
}
function gate(o) { // road block fence across the street, along the depth axis
  const g = new Group(), h = o.h, net = texture(32, 32, c => { c.strokeStyle = '#a8a8b4'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(32, 32); c.moveTo(32, 0); c.lineTo(0, 32); c.stroke(); }); net.wrapS = net.wrapT = 1000; net.repeat.set(o.d / 14, h / 14);
  const nm = new MeshLambertMaterial({ map: net, alphaTest: 0.4, side: DoubleSide }), n = add(g, box1, nm, 0, h / 2, 0, 1, h, o.d); n.castShadow = false;
  for (let z = -o.d / 2; z <= o.d / 2; z += 90) add(g, cyl, mat('#77777e'), 0, h / 2, z, 3, h + 6, 3); add(g, box1, mat('#77777e'), 0, h, 0, 3, 3, o.d); g.userData.free = () => { net.dispose(); nm.dispose(); }; return g;
}
function sideWall(o) { // barricade seen from its short side; the long ones keep their painted front
  const g = new Group(), lv = wallTier(o), m = new MeshLambertMaterial({ color: ['#7a5632', '#6a7078', '#4e545e'][lv], emissive: '#000' }), h = o.h; add(g, box1, m, 0, h / 2, 0, o.w, h, o.d);
  for (let z = -o.d / 2 + 6; z < o.d / 2; z += 24) add(g, box1, mat(['#4a321a', '#454a52', '#30343c'][lv]), 0, h / 2 + 2, z, o.w + 3, h + 4, 4);
  g.userData = { tick() { g.visible = !o.gap && !o.broken; m.emissive.set(o.flash > 0 ? '#806050' : '#000'); if (o.flash > 0) o.flash--; }, free() { m.dispose(); } }; return g;
}

const MODEL = { car, barrier, dumpster, barrel, crate, lamp, gate, barricade: sideWall };
const plain = o => !o.style || o.style === 'streets';
/* true = there is a model for it, so no sprite is needed. Chapters with their own prop art keep that art. */
export function hasModel(o) {
  if (o.type === 'gate') return true;
  if (o.type === 'barricade') return o.w <= o.d && !o.gate && !o.broken && !o.gap;
  if (PROP_SKIN[G.L.ch]) return false;
  return o.type in MODEL && (o.type === 'barrel' || plain(o)) && !(o.type === 'barrel' && o.hp <= 0);
}

export function updateProps(x0, x1) {
  const live = new Set();
  for (const o of obstacles) { if (o.x + o.w < x0 - 120 || o.x > x1 + 120 || !hasModel(o)) continue; live.add(o);
    let g = made.get(o); if (!g) { g = MODEL[o.type](o); g.scale.y *= HS; props.add(g); made.set(o, g); }
    g.position.set(o.x + o.w / 2, 0, o.y + o.d / 2); g.userData.tick && g.userData.tick(); }
  for (const [o, g] of made) if (!live.has(o)) { g.userData.free && g.userData.free(); props.remove(g); made.delete(o); }
}
