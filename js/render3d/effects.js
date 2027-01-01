/* Particles and glows: camera-facing quads, one instanced draw call for the solid ones and one for the additive ones. */
import { Mesh, Group, InstancedBufferGeometry, InstancedBufferAttribute, PlaneGeometry, ShaderMaterial, AdditiveBlending, NormalBlending, DynamicDrawUsage } from '../../vendor/three/three.min.js';
import { HS } from './view.js';

const MAX = 1200, DISC = 0, SOFT = 1, CHUNK = 2, PLUS = 3;
export const effects = new Group();
function batch(blending, order) {
  const g = new InstancedBufferGeometry(), q = new PlaneGeometry(1, 1), at = new Float32Array(MAX * 4), col = new Float32Array(MAX * 4), ext = new Float32Array(MAX * 2);
  g.index = q.index; g.setAttribute('position', q.attributes.position);
  const A = { at: new InstancedBufferAttribute(at, 4), col: new InstancedBufferAttribute(col, 4), ext: new InstancedBufferAttribute(ext, 2) }; for (const k in A) { A[k].setUsage(DynamicDrawUsage); g.setAttribute(k, A[k]); }
  const m = new Mesh(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending,
    vertexShader: `attribute vec4 at; attribute vec4 col; attribute vec2 ext; varying vec4 vC; varying vec2 vP; varying float vS;
      void main() { vC = col; vP = position.xy * 2.0; vS = ext.x; float s = sin(ext.y), c = cos(ext.y); vec4 p = viewMatrix * vec4(at.xyz, 1.0); p.xy += mat2(c, s, -s, c) * position.xy * at.w; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec4 vC; varying vec2 vP; varying float vS;
      void main() { float d = length(vP), a = 1.0; if (vS < 0.5) a = 1.0 - smoothstep(0.8, 1.0, d); else if (vS < 1.5) { a = max(0.0, 1.0 - d); a *= a * (3.0 - 2.0 * a); } else if (vS < 2.5) a = step(abs(vP.y), 0.7); else a = step(min(abs(vP.x), abs(vP.y)), 0.28);
      gl_FragColor = vec4(vC.rgb, vC.a * a); if (gl_FragColor.a < 0.004) discard; }` })); // colours are written as they are, like on the 2D canvas
  m.frustumCulled = false; m.renderOrder = order; effects.add(m); let n = 0;
  return { start() { n = 0; }, put(x, y, h, size, c, alpha, shape, rot = 0) { if (n >= MAX) return; at.set([x, h * HS, y, size], n * 4); col.set([c[0], c[1], c[2], c[3] * alpha], n * 4); ext.set([shape, rot], n * 2); n++; }, end() { g.instanceCount = n; for (const k in A) A[k].needsUpdate = true; } };
}
const solid = batch(NormalBlending, 4), glowB = batch(AdditiveBlending, 5);

const probe = document.createElement('canvas').getContext('2d'), cache = new Map();
function rgba(css) { let q = cache.get(css); if (q) return q; probe.fillStyle = '#fff'; probe.fillStyle = css; const s = probe.fillStyle; // the browser turns any CSS colour into #rrggbb or rgba()
  q = s[0] === '#' ? [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255).concat(1) : s.match(/[\d.]+/g).map((v, i) => i < 3 ? v / 255 : +v); if (cache.size > 600) cache.clear(); cache.set(css, q); return q; }
const shine = (x, y, h, r, css, a = 1) => glowB.put(x, y, h, r * 2, rgba(css), a, SOFT);

export function updateEffects(x0, x1) {
  solid.start(); glowB.start(); const inX = o => o.x > x0 && o.x < x1, t = G.time, T = G.L.TOP;
  for (const q of parts) { if (!inX(q) || q.kind === 'ring') continue; const a = clamp(q.life / q.max, 0, 1), c = rgba(q.color), hot = q.kind === 'fire' || q.kind === 'spark';
    if (hot) glowB.put(q.x, q.y, q.z, (q.kind === 'fire' ? q.size * a : q.size) * 2.4, c, a, DISC);
    else if (q.kind === 'smoke') solid.put(q.x, q.y, q.z, q.size * (1.6 - a * 0.6) * 2.4, c, a, SOFT);
    else if (q.kind === 'chunk') solid.put(q.x, q.y, q.z, q.size, c, a, CHUNK, q.rot); else if (q.kind === 'plus') solid.put(q.x, q.y, q.z, 9, c, a, PLUS); else solid.put(q.x, q.y, q.z, q.size * 2, c, a, DISC); }
  // glows that the 2D renderer paints after the darkness (drawAfterLight)
  for (const z of enemies) { if (!inX(z) || z.dead || z.phased || z.emerge > 0 || z.d.dummy || z.d.robot || z.d.crawler) continue; const s = z.type === 'puker' ? 0.85 : 0.88, hu = z.d.hunch || 0; shine(z.x + z.face * (7 + hu * 6) * s, z.y + 1, (53 - hu * 4) * s, 9, z.d.armor ? 'rgba(255,200,0,0.55)' : 'rgba(255,30,30,0.55)', 0.5); }
  for (const s of shots) if (inX(s)) s.kind === 'flame' ? shine(s.x, s.y, s.z, s.r * 1.8, 'rgba(255,130,30,0.45)') : shine(s.x, s.y, s.z, s.kind === 'flare' ? 24 : 12, s.kind === 'flare' ? 'rgba(255,140,40,0.7)' : 'rgba(255,230,180,0.4)');
  for (const k of pickups) if (inX(k)) shine(k.x, k.y, k.z + 8, k.type === 'blood' ? 14 : 22, k.type === 'blood' ? 'rgba(255,0,40,0.55)' : k.type === 'heal' ? 'rgba(80,255,120,0.5)' : 'rgba(255,200,40,0.5)');
  for (const f of fires) if (inX(f)) shine(f.x, f.y, f.r * 0.5, f.r * 1.6, 'rgba(255,120,40,0.28)');
  for (const o of obstacles) { if (!inX(o)) continue; if (o.type === 'car' && o.burning) { shine(o.x + o.w / 2, o.y + o.d, 40, 90, 'rgba(255,110,30,0.32)'); } if (o.police) shine(o.x + o.w * 0.5, o.y + o.d / 2, 60, 60, t % 20 < 10 ? 'rgba(255,40,40,0.5)' : 'rgba(50,90,255,0.5)'); if (o.fuse > 0) shine(o.x + o.w / 2, o.y + o.d, o.h, 30, 'rgba(255,140,40,0.6)'); if (o.type === 'lamp' && !o.style && o.on && !G.blackout) shine(o.x + 30, o.y + 12, 132, 24, 'rgba(255,220,150,0.5)'); }
  for (const s of skybolts) if (inX(s)) shine(s.x, s.y, s.z + 14, 26, 'rgba(255,240,180,0.8)');
  if (player.muzzle > 0) { const k = player.muzzle / 6; shine(player.x + Math.cos(player.aim) * 26, player.y + 2 + Math.sin(player.aim) * 16, 22, 26 * k + 10, player.id === 'aris' ? 'rgba(255,140,40,0.9)' : 'rgba(255,240,200,0.8)'); }
  const S = G.L.plan.safe; if (S && S.door > x0 && S.door < x1) shine(S.door, T + 4, 80, 40, G.phase === 'enter' ? 'rgba(60,255,100,0.5)' : G.phase === 'hold' ? 'rgba(255,200,0,0.4)' : 'rgba(255,40,40,0.4)');
  solid.end(); glowB.end();
}
