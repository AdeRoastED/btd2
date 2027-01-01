/* The floor: blocks painted once by the 2D code (ckBuild) plus two live canvases on top:
   marks (blood, oil, traps: lit by the scene) and signals (attack areas, aim line: always bright). */
import { Mesh, PlaneGeometry, MeshLambertMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, LinearFilter, Group } from '../../vendor/three/three.min.js';
import { withWindow } from './view.js';
import { quality } from './quality.js';

const flat = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
export const ground = new Group();
const blocks = new Map(); let stamp = [];

const canvasTex = cv => { const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.generateMipmaps = false; t.minFilter = LinearFilter; return t; };
const place = (m, x, y, w, d) => { m.position.set(x + w / 2, 0, y + d / 2); m.scale.set(w, 1, d); };
// The floor never writes depth: nothing is ever below it, and the soft shadows under the sprites must not be cut off.
const floorMat = o => new MeshLambertMaterial({ depthWrite: false, ...o });

const dark = new Mesh(flat, new MeshBasicMaterial({ color: 0x050407, depthWrite: false })); dark.renderOrder = -12; ground.add(dark);

function layer(order, mat) {
  const cv = document.createElement('canvas'), map = canvasTex(cv), m = new Mesh(flat, mat(map));
  m.renderOrder = order; m.receiveShadow = true; ground.add(m); return { cv, map, m, c: cv.getContext('2d') };
}
const marks = layer(-10, map => floorMat({ map, transparent: true }));
const signals = layer(-9, map => new MeshBasicMaterial({ map, transparent: true, depthWrite: false }));

function paint(l, x0, x1, y0, y1, fn) {
  const k = Math.min(DPR * SCALE, quality.layer), w = Math.ceil((x1 - x0) * k / 64) * 64, h = Math.ceil((y1 - y0) * k);
  if (l.cv.width < w || l.cv.width > w * 1.3 || l.cv.height !== h) { l.cv.width = w; l.cv.height = h; l.map.dispose(); }
  const c = l.c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, l.cv.width, h); c.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
  withCtx(c, () => { c.save(); try { withWindow(x0, x1, fn); } finally { c.restore(); } });
  place(l.m, x0, y0, l.cv.width / k, h / k); l.map.needsUpdate = true;
}

function drawMarks() {
  for (const d of decals) if (d.crack) { ctx.strokeStyle = d.c; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k < 4; k++) { const a = d.a + k * 1.6; ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + Math.cos(a) * d.r * 2, d.y + Math.sin(a) * d.r); } ctx.stroke(); } else { ctx.fillStyle = d.c; ellipse(d.x, d.y, d.r, d.r * 0.7); }
  for (const o of oils) drawOil(o);
  for (const t of traps) drawTrap(t);
  for (const a of acids) { const s = a.r * 2; ctx.globalAlpha = Math.min(0.8, a.life / 120); ctx.drawImage(softDot('rgb(170,255,60)'), a.x - a.r, a.y - a.r * 0.7, s, s * 0.7); ctx.globalAlpha = 1; }
  for (const f of fires) { ctx.fillStyle = 'rgba(15,6,0,0.6)'; ellipse(f.x, f.y, f.r, f.r * 0.7); }
  drawTags(); drawFinish();
}
function drawSignals() {
  drawWarnsAndGas(); ctx.globalCompositeOperation = 'source-over'; drawTelegraphs(); drawRescueRange();
  for (const q of parts) if (q.kind === 'ring') { const a = clamp(q.life / q.max, 0, 1), r = q.size * (1 - a) + 5; ctx.globalAlpha = a; ctx.strokeStyle = q.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(q.x, q.y, r, r * 0.8, 0, 0, Math.PI * 2); ctx.stroke(); }
  for (const s of skybolts) { ctx.strokeStyle = 'rgba(255,240,180,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(s.x, s.y, 20 + s.z * 0.05, 14, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.translate(0, 22); drawAimLine(); // the 2D line starts at chest height (-22): here it runs along the floor
}

export function resetGround() { for (const m of blocks.values()) { m.material.map.dispose(); m.material.dispose(); ground.remove(m); } blocks.clear(); }

export function updateGround(x0, x1) {
  const L = G.L, kind = L.ch && chImg(L.ch) ? 'f' : L.ch ? null : 'g', now = [L, litter, gdList, kind, L.ch && gdImg(L.ch)];
  if (now.some((q, i) => q !== stamp[i])) { resetGround(); stamp = now; }
  place(dark, x0 - 400, -900, x1 - x0 + 800, 2600);
  if (kind) {
    const i0 = Math.floor(x0 / CK.W), i1 = Math.floor(x1 / CK.W); CK.k = Math.min(2, DPR * SCALE);
    for (let i = i0; i <= i1; i++) if (!blocks.has(i)) {
      const B = ckBuild(kind, i), map = canvasTex(B.cv), m = new Mesh(flat, floorMat({ map })); map.anisotropy = 4;
      m.renderOrder = -11; m.receiveShadow = true; place(m, B.xa, B.ya, B.w, B.h); ground.add(m); blocks.set(i, m);
    }
    for (const [i, m] of blocks) if (i < i0 - 2 || i > i1 + 2) { m.material.map.dispose(); m.material.dispose(); ground.remove(m); blocks.delete(i); }
  }
  paint(marks, x0, x1, L.TOP, L.BOT + 30, drawMarks); paint(signals, x0, x1, L.TOP, L.BOT + 30, drawSignals);
}
