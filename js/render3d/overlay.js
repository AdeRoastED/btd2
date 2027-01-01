/* Text, health bars, speech bubbles and screen effects stay on the 2D canvas (#game), now transparent above the 3D view. */
import { project } from './view.js';

/* Draw in world coordinates around one ground point: (x, y) lands on its place in the 3D view, offsets keep the 2D meaning. */
function at(x, y, fn, z = 0) {
  const p = project(x, y, z), s = p.scale * DPR; if (p.x < -300 || p.x > SW + 300) return;
  ctx.save(); ctx.setTransform(s, 0, 0, s, p.x * DPR - x * s, p.y * DPR - y * s); try { fn(); } finally { ctx.restore(); }
}
function only(list, set, e, fn) { set([e]); try { fn(); } finally { set(list); } }

export function drawOverlay() {
  ctx = mainCtx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const o of obstacles) if (o.type === 'barrel' || o.type === 'barricade') at(o.x + o.w / 2, o.y + o.d / 2, () => { drawObstacleMarks(o); drawBarricadeBar(o); });
  for (const z of enemies) at(z.x, z.y, () => drawHpBar(z));
  if (buddy) at(buddy.x, buddy.y, drawBuddyTag); if (player) at(player.x, player.y, drawRepairIcon);
  const S = G.L.plan.safe; if (S) at(G.phase === 'enter' ? S.door : (S.fx + S.fx2) / 2 - 40, G.phase === 'enter' ? G.L.TOP : G.L.TOP + S.fy + 12, drawSafeMarker);
  { const c = ctx, s = DPR * SCALE; c.save(); c.setTransform(s, 0, 0, s, -G.cam.x * s, -G.cam.y * s); // fixed to the camera, not to the ground: rain, fog, off-screen pointers
    const p = puddles; puddles = []; try { drawWeather(); } finally { puddles = p; } modDrawWorld(); try { drawPointers(); } catch (e) { } c.restore(); }
  const say = enemies.find(z => z.say && !z.dead); if (say) at(say.x, say.y, drawSays);
  for (const b of G.say || []) { const e = b.who === 'p' ? player : buddy, all = G.say; if (e) at(e.x, e.y, () => only(all, v => { G.say = v; }, b, drawBanter)); }
  const every = texts, says = enemies; enemies = []; // the bubbles are done: drawTexts would draw them again
  try { for (const t of every) { const d = () => only(every, v => { texts = v; }, t, drawTexts); // floating texts start about 60 above somebody's feet
    if (t.head) { const s = DPR * SCALE; ctx.save(); ctx.setTransform(s, 0, 0, s, -G.cam.x * s, -G.cam.y * s); d(); ctx.restore(); } else at(t.x, t.y + 60, d); } } finally { enemies = says; }
  drawScreenFx();
}
