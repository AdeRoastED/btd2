'use strict';
/* ---------- YOUR MOVIES: highlight recorder ---------- */
let REC = { fr: [], ev: [] }, CLIPS = []; try { CLIPS = JSON.parse(localStorage.getItem(SKEY('btd_clips')) || '[]'); } catch (e) { CLIPS = []; }
function saveClips() { for (let n = 0; n < 6; n++) { try { localStorage.setItem(SKEY('btd_clips'), JSON.stringify(CLIPS)); return true; } catch (e) { const i = CLIPS.findIndex(c => c.kind !== 'first'); if (i < 0) return false; CLIPS.splice(i, 1); } } return false; }
function recReset() { REC = { fr: [], ev: [], pend: null, done: {}, lowT: 0 }; }
function recEv(k, x, y, r) { if (REC.fr) REC.ev.push({ t: G.time, k, x: Math.round(x), y: Math.round(y), r: Math.round(r || 0) }); }
function recOn() { return G.mode !== 'training' && G.state === 'play' && player && SPR[player.id]; }
function recTick() {
  if (!recOn()) return;
  if (REC.pend && G.time >= REC.pend.at) { saveClip(REC.pend); REC.pend = null; }
  const p = player;
  if (p.hp < p.max * 0.12 && p.hp > 0) REC.lowT = REC.lowT || G.time; else if (REC.lowT && p.hp >= p.max * 0.12) REC.lowT = 0;
  if (REC.lowT && G.time - REC.lowT > 150 && !REC.done.close) { REC.done.close = 1; REC.lowT = 0; clipQueue('close', 40); }
  if (G.combo >= 25 && !REC.done.combo) { REC.done.combo = 1; clipQueue('combo', 40, { n: G.combo }); }
  if (G.boomT === G.time - 1 && G.kills - G.boomK0 >= 4 && !REC.done.boom) { REC.done.boom = 1; clipQueue('boom', 45, { n: G.kills - G.boomK0 }); }
  if (G.time % 5) return;
  const cx = G.cam.x, cy = G.cam.y, inV = o => o.x > cx - 60 && o.x < cx + VW + 60 && o.y > cy - 40 && o.y < cy + VIEW_H + 120, R = Math.round;
  const types = REC.types || (REC.types = []), ti = t => { let i = types.indexOf(t); if (i < 0) { types.push(t); i = types.length - 1; } return i; };
  const f = { c: [R(cx), R(cy), R(VW), R(VIEW_H)], h: [], z: [], d: [] };
  for (const h of [p, buddy]) if (h && h._fi !== undefined && SPR[h._sid || h.id] && !(h.down > 0)) f.h.push([ti(h._sid || h.id), R(h.x), R(h.y - (h.z || 0)), h._fx || 1, h._fi, h.tick > 0 && h.tick % 3 === 0 ? 1 : 0]);
  const zs = enemies.filter(z => !z.dead && z._fi !== undefined && SPR[z.type] && inV(z)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 22);
  for (const z of zs) f.z.push([ti(z.type), R(z.x), R(z.y), z.face || 1, z._fi, z.flash > 0 ? 1 : 0, Math.round(((z.d.s ? z.d.s * 0.88 : 0.88) * (z.sc || 1)) * 100)]);
  if (G.boss && G.boss._fi !== undefined && SPR[G.boss.type]) f.z.push([ti(G.boss.type), R(G.boss.x), R(G.boss.y - (G.boss.z || 0)), G.boss.face || 1, G.boss._fi, G.boss.flash > 0 ? 1 : 0, 100]);
  for (const c of corpses) if (c._fi !== undefined && SPR[c.type] && inV(c) && f.d.length < 14) f.d.push([ti(c.type), R(c.x), R(c.y - (c.fly ? c.fly.h : 0)), c.face || 1, c._fi, c.fly ? Math.round(c.fly.r * 100) : 0, Math.round((c.d.s ? c.d.s * 0.88 : 0.88) * 100)]);
  f.t = G.time; REC.fr.push(f); if (REC.fr.length > 72) REC.fr.shift();
  const t0 = REC.fr[0].t; while (REC.ev.length && REC.ev[0].t < t0) REC.ev.shift();
}
function clipOnKill(z) {
  if (!recOn() || z.d.dummy) return; recEv('kill', z.x, z.y);
  if (!REC.done.first && (Save.st.kills === 0 || !CLIPS.some(c => c.kind === 'first'))) { REC.done.first = 1; z.nick = z.nick || pick(ZNICKS); clipQueue('first', 40, { victim: z.nick, vtype: z.type, ever: Save.st.kills === 0 }); }
  else if (z.elite && z.nick && !REC.done.elite) { REC.done.elite = 1; clipQueue('elite', 40, { victim: z.nick }); }
}
function clipQueue(kind, delay, info) { if (!recOn() && kind !== 'boss') return; if (REC.pend && REC.pend.kind === 'boss') return; if (REC.pend) saveClip(REC.pend); REC.pend = { kind, at: G.time + delay, info: info || {} }; }
const CLIP_TXT = {
  first: i => [i.ever ? 'THE FIRST KILL' : 'THE FIRST KILL (THAT WE FILMED)', 'Everybody remembers their first.', `${i.victim} did not see it coming.`],
  boss: i => [`${HN()} VS. ${(i.boss || 'THE BOSS').replace('THE ', '')}`, 'Only one of them walks out.', 'Spoiler: it was not the boss.'],
  combo: i => [`${i.n} ANGRY ZOMBIES`, 'And not one of them got a hug.', 'Cardio was not enough.'],
  boom: i => ['KABOOM!', `${i.n} zombies. One bad idea.`, 'Nobody saw the barrel.'],
  close: () => ['TOO CLOSE FOR COMFORT', `${HN()} with no health and zero plan.`, 'Somehow, it worked.'],
  elite: i => [`THE FALL OF ${i.victim.toUpperCase()}`, 'A legend among zombies.', `Rest in pieces, ${i.victim}.`]
};
function HN() { return (HEROES[player ? player.id : 'maya'] || HEROES.maya).name.toUpperCase(); }
function captureBg(fr) {
  try {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const f of fr) { x0 = Math.min(x0, f.c[0]); y0 = Math.min(y0, f.c[1]); x1 = Math.max(x1, f.c[0] + f.c[2]); y1 = Math.max(y1, f.c[1] + f.c[3]); }
    x0 -= 40; y0 -= 30; x1 += 40; y1 += 30; const s = Math.min(0.6, 900 / (x1 - x0)), W = Math.round((x1 - x0) * s), H = Math.round((y1 - y0) * s);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c2 = cv.getContext('2d');
    const sv = { ctx, cx: G.cam.x, cy: G.cam.y, VW, OL, corpses, decals }; ctx = c2; G.cam.x = x0; G.cam.y = y0; VW = x1 - x0; OL = '#0b0609'; corpses = []; decals = [];
    try { ctx.setTransform(s, 0, 0, s, -x0 * s, -y0 * s); drawGround(); drawTags(); drawSide(); for (const b of buildings) if (b.x + b.w > x0 - 10 && b.x < x1 + 10) drawBuilding(b); drawSafeDoor();
      obstacles.filter(o => o.x + o.w > x0 - 60 && o.x < x1 + 60).sort((a, b) => (a.y + a.d) - (b.y + b.d)).forEach(o => drawObstacle(o)); }
    finally { ctx = sv.ctx; G.cam.x = sv.cx; G.cam.y = sv.cy; VW = sv.VW; OL = sv.OL; corpses = sv.corpses; decals = sv.decals; }
    return { u: cv.toDataURL('image/jpeg', 0.62), x: x0, y: y0, s };
  } catch (e) { console.warn('bg capture', e); return null; }
}
function saveClip(P) {
  if (!REC.fr.length || REC.fr.length < 20) return;
  const [title, tag, end] = CLIP_TXT[P.kind](P.info), fr = REC.fr.slice(), t0 = fr[0].t;
  const clip = { id: Date.now(), kind: P.kind, title, tag, end, hero: player ? player.id : 'maya', buddy: buddy ? buddy.id : null, place: G.L ? G.L.name : '', theme: G.L ? G.L.theme : 'streets', date: new Date().toLocaleDateString(), types: (REC.types || []).slice(), victim: P.info.victim || null,
    fr: fr.map(f => ({ c: f.c, h: f.h, z: f.z, d: f.d, t: f.t - t0 })), ev: REC.ev.filter(e => e.t >= t0).map(e => ({ t: e.t - t0, k: e.k, x: e.x, y: e.y, r: e.r })), bg: captureBg(fr) };
  if (P.kind === 'first') CLIPS = CLIPS.filter(c => c.kind !== 'first');
  CLIPS.push(clip); const others = CLIPS.filter(c => c.kind !== 'first'); if (others.length > 9) CLIPS.splice(CLIPS.indexOf(others[0]), 1);
  if (saveClips()) { const m = `🎬 New movie on your Hideout TV: "${title}"`; if (G.state === 'play') G.movieNote = m; else hintMsg(m); Save.newClip = true; } /* v70.13: not over the fight; told on the results screen */
}
const CLIP_FLOOR = { streets: ['#5a5a5a', '#3a3a3a'], metro: ['#4a4a4a', '#2e2e2e'], lab: ['#6a6a6a', '#444'], crypt: ['#3e3e3e', '#222'] };
function endCard(m, lt, line) {
  const a = (t0, t1, f = 18) => clamp(Math.min((lt - t0) / f, (t1 - lt) / f), 0, 1);
  if (lt < 150) { m.globalAlpha = a(0, 150, 22); m.fillStyle = '#e8e8e8'; m.font = 'italic 24px Special Elite, Georgia, serif'; m.fillText(line, 400, 225, 680); }
  else { m.globalAlpha = clamp((lt - 160) / 25, 0, 1); m.fillStyle = '#e8e8e8'; m.font = 'bold 56px Special Elite, Georgia, serif'; m.fillText('THE END...', 400, 210); m.globalAlpha = clamp((lt - 225) / 25, 0, 1); m.fillStyle = '#ff3344'; m.font = 'bold 32px Special Elite, Georgia, serif'; m.fillText('...or is it?', 400, 275); }
  m.globalAlpha = 1;
}
function renderClip() {
  const M = Movie, C = M.clip, t = M.t, FR = C.fr, last = FR[FR.length - 1].t, play = Math.round(last / 0.75), TT = 150, ET = 210, D = TT + play + 60 + ET;
  withCtx(mctx, () => {
    const k = Math.min(SW / 800, SH / 450), ox = (SW - 800 * k) / 2, oy = (SH - 450 * k) / 2;
    mctx.setTransform(DPR, 0, 0, DPR, 0, 0); mctx.fillStyle = '#000'; mctx.fillRect(0, 0, SW, SH);
    mctx.setTransform(DPR * k, 0, 0, DPR * k, DPR * (ox + rand(-1, 1)), DPR * (oy + rand(-1, 1)));
    mctx.save(); mctx.beginPath(); mctx.rect(0, 0, 800, 450); mctx.clip(); mctx.fillStyle = '#0a0a0a'; mctx.fillRect(0, 0, 800, 450); mctx.textAlign = 'center'; mctx.fillStyle = '#e8e8e8';
    if (t < TT) {
      mctx.strokeStyle = '#bbb'; mctx.lineWidth = 3; mctx.strokeRect(60, 60, 680, 330); mctx.strokeRect(72, 72, 656, 306);
      mctx.font = '16px Special Elite, Georgia, serif'; mctx.fillText('BELOW THE DEAD PICTURES presents', 400, 130);
      mctx.font = `bold ${C.title.length > 22 ? 34 : 44}px Special Elite, Georgia, serif`; mctx.fillText(C.title, 400, 205, 620);
      mctx.font = 'italic 19px Special Elite, Georgia, serif'; mctx.fillText(C.tag, 400, 250, 620);
      mctx.font = '15px Special Elite, Georgia, serif'; mctx.fillText(`starring ${HEROES[C.hero] ? HEROES[C.hero].name : 'You'}${C.buddy && HEROES[C.buddy] ? ' & ' + HEROES[C.buddy].name : ''}${C.victim ? ' · and ' + C.victim + ' as the zombie' : ''}`, 400, 300, 620);
      mctx.font = '13px Special Elite, Georgia, serif'; mctx.fillText(`Filmed on location: ${C.place} · ${C.date}`, 400, 340, 620);
    } else if (t < TT + play + 60) {
      const ft = Math.min(last, (t - TT) * 0.75); let i = 0; while (i < FR.length - 2 && FR[i + 1].t <= ft) i++;
      const A = FR[i], B = FR[Math.min(i + 1, FR.length - 1)], u = B.t > A.t ? clamp((ft - A.t) / (B.t - A.t), 0, 1) : 0, L = (a, b) => a + (b - a) * u;
      const cx = L(A.c[0], B.c[0]), cy = L(A.c[1], B.c[1]), vw = A.c[2], vh = A.c[3], sc = Math.max(800 / vw, 450 / vh);
      const fl = CLIP_FLOOR[C.theme] || CLIP_FLOOR.streets, g = mctx.createLinearGradient(0, 0, 0, 450); g.addColorStop(0, fl[1]); g.addColorStop(1, fl[0]); mctx.fillStyle = g; mctx.fillRect(0, 0, 800, 450);
      mctx.save(); mctx.translate(400 - (cx + vw / 2) * sc, 225 - (cy + vh / 2) * sc); mctx.scale(sc, sc);
      if (C.bg && !C._img) { C._img = new Image(); C._img.src = C.bg.u; }
      if (C._img && C._img.complete && C._img.naturalWidth) mctx.drawImage(C._img, C.bg.x, C.bg.y, C._img.naturalWidth / C.bg.s, C._img.naturalHeight / C.bg.s); else {
      mctx.strokeStyle = 'rgba(0,0,0,0.25)'; mctx.lineWidth = 2; const gx0 = Math.floor(cx / 80) * 80, gy0 = Math.floor(cy / 80) * 80; mctx.beginPath(); for (let x = gx0; x < cx + vw + 80; x += 80) { mctx.moveTo(x, cy - 40); mctx.lineTo(x, cy + vh + 40); } for (let y = gy0; y < cy + vh + 80; y += 80) { mctx.moveTo(cx - 40, y); mctx.lineTo(cx + vw + 40, y); } mctx.stroke(); }
      const ents = [];
      for (const d of A.d) ents.push({ y: d[2] - 1000, f: () => drawSpr(C.types[d[0]], d[1], d[2], d[6] / 100, d[3], d[4], { rot: d[5] / 100, noShadow: true }) });
      const match = (arr, brr, e) => brr.find(o => o[0] === e[0] && Math.abs(o[1] - e[1]) < 40 && Math.abs(o[2] - e[2]) < 40);
      for (const z of A.z) { const m2 = match(A.z, B.z, z) || z; ents.push({ y: L(z[2], m2[2]), f: () => drawSpr(C.types[z[0]], L(z[1], m2[1]), L(z[2], m2[2]), z[6] / 100, z[3], u < 0.5 ? z[4] : m2[4], { flash: !!z[5] }) }); }
      for (const h of A.h) { const m2 = match(A.h, B.h, h) || h; ents.push({ y: L(h[2], m2[2]), f: () => drawSpr(C.types[h[0]], L(h[1], m2[1]), L(h[2], m2[2]), 0.9, h[3], u < 0.5 ? h[4] : m2[4], { flash: !!h[5] }) }); }
      ents.sort((a, b) => a.y - b.y).forEach(e => e.f());
      for (const e of C.ev) { const age = ft - e.t; if (age < 0 || age > 24) continue; const a = 1 - age / 24;
        if (e.k === 'boom') { mctx.fillStyle = `rgba(255,255,255,${a * 0.8})`; mctx.beginPath(); mctx.arc(e.x, e.y - 20, (e.r || 90) * (0.4 + age / 30), 0, 7); mctx.fill(); }
        else if (age < 12) { mctx.fillStyle = `rgba(20,20,20,${a})`; for (let q = 0; q < 6; q++) { mctx.beginPath(); mctx.arc(e.x + Math.cos(q) * age * 2.2, e.y - 24 + Math.sin(q * 1.7) * age * 1.6, 3, 0, 7); mctx.fill(); } } }
      mctx.restore();
      mctx.globalCompositeOperation = 'saturation'; mctx.fillStyle = '#808080'; mctx.fillRect(0, 0, 800, 450); mctx.globalCompositeOperation = 'source-over';
      mctx.fillStyle = 'rgba(70,50,20,0.12)'; mctx.fillRect(0, 0, 800, 450);
      if (t >= TT + play) { mctx.fillStyle = '#f2ead8'; mctx.font = 'bold 30px Special Elite, Georgia, serif'; mctx.fillText('* freeze frame *', 400, 418); }
    } else {
      const et = t - (TT + play + 60); mctx.textAlign = 'center'; endCard(mctx, et * 1.5, C.end); if (et > 150) { mctx.fillStyle = '#e8e8e8'; mctx.font = '14px Special Elite, Georgia, serif'; mctx.fillText('No zombies were harmed in the making of this film. Well, most of them were.', 400, 400, 660); }
    }
    mctx.textAlign = 'left';
    for (let i = 0; i < 220; i++) { mctx.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.12})`; mctx.fillRect(Math.random() * 800, Math.random() * 450, 2, 2); }
    if (Math.random() < 0.4) { mctx.fillStyle = 'rgba(255,255,255,0.12)'; mctx.fillRect(Math.random() * 800, 0, 1.5, 450); }
    const vg = mctx.createRadialGradient(400, 225, 150, 400, 225, 480); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.75)'); mctx.fillStyle = vg; mctx.fillRect(0, 0, 800, 450);
    mctx.restore();
  });
  recFrame(); if (t % 18 === 0) sfx('proj', () => A.noise(0.03, 0.05, 'highpass', 3000));
  if (t % 120 === 1) sfx('organ', () => [0, 3, 7].forEach((k, i) => A.tone(110 * Math.pow(2, k / 12) * (t % 240 < 120 ? 1 : 0.94), 'triangle', 1.8, 0.03, null, i * 0.02)));
  if (M.lastFt !== undefined) { const ft2 = Math.min(last, (t - TT) * 0.75); for (const e of C.ev) if (e.t > M.lastFt && e.t <= ft2) { if (e.k === 'boom') { A.noise(0.6, 0.35, 'lowpass', 500); A.tone(70, 'sine', 0.5, 0.3, 30); } else { A.noise(0.08, 0.16, 'bandpass', 900); A.tone(140, 'square', 0.06, 0.05, 70); } } }
  if (t >= TT && t < TT + play) M.lastFt = Math.min(last, (t - TT) * 0.75); else if (t < TT) M.lastFt = -1;
  if (t > D) endMovie();
}
function pickVideoType() { const T2 = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']; try { return T2.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || null; } catch (e) { return null; } }
function canRecordClips() { return !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && pickVideoType()); }
function shareClip(id) {
  if (!canRecordClips()) { banner('🎬 Not on this phone', 'Your browser cannot record videos. Try Chrome.'); return; }
  startClip(id); if (!Movie) return;
  const rc = document.createElement('canvas'); rc.width = 960; rc.height = 540; const type = pickVideoType();
  let rec, aDest = null; try { const vs = rc.captureStream(30); let st = vs; try { if (A.ctx && A.master) { aDest = A.ctx.createMediaStreamDestination(); A.master.connect(aDest); st = new MediaStream([...vs.getVideoTracks(), ...aDest.stream.getAudioTracks()]); } } catch (e) { } rec = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 2500000 }); } catch (e) { banner('🎬 Recording failed', 'Your browser could not record this movie.'); return; }
  const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  rec.onstop = () => { try { if (aDest) A.master.disconnect(aDest); } catch (e) { } const blob = new Blob(chunks, { type: type.split(';')[0] }), ext = type.includes('mp4') ? 'mp4' : 'webm', name = 'below-the-dead-' + Movie2.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.' + ext; window.ClipVideo = { file: new File([blob], name, { type: blob.type }), url: URL.createObjectURL(blob), title: Movie2.title }; $('recDot').classList.add('hidden'); $('clipDoneP').textContent = `"${Movie2.title}" · ${(blob.size / 1048576).toFixed(1)} MB · send it to your friends!`; $('clipDone').classList.remove('hidden'); };
  const Movie2 = Movie; Movie.rec = { rc, rx: rc.getContext('2d'), rec }; rec.start(250); $('recDot').classList.remove('hidden');
}
function recFrame() {
  const R = Movie && Movie.rec; if (!R) return; const k = Math.min(SW / 800, SH / 450), ox = (SW - 800 * k) / 2, oy = (SH - 450 * k) / 2;
  R.rx.drawImage(movieC, ox * DPR, oy * DPR, 800 * k * DPR, 450 * k * DPR, 0, 0, 960, 540);
  R.rx.font = 'bold 22px Bebas Neue, Impact, sans-serif'; R.rx.textAlign = 'right'; R.rx.fillStyle = 'rgba(0,0,0,0.5)'; R.rx.fillText('BELOW THE DEAD', 942, 522); R.rx.fillStyle = 'rgba(255,60,80,0.85)'; R.rx.fillText('BELOW THE DEAD', 940, 520);
}
/* v69.5: inside the Android app a WebView cannot download files, use the share sheet or (reliably) the clipboard, so these go through the app */
function inNativeApp() { return !!(window.BTDNative && window.BTDNative.fileBegin); }
if (location.hostname === 'appassets.androidplatform.net') try { navigator.serviceWorker && navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => { }); caches && caches.keys().then(ks => ks.forEach(k => caches.delete(k))).catch(() => { }); } catch (e) { }   // v69.6
function copyText(v) { try { if (window.BTDNative && window.BTDNative.copy) { window.BTDNative.copy(String(v)); return Promise.resolve(); } } catch (e) { } return navigator.clipboard.writeText(v); }
function nativeFile(blob, name, share, cb) { const N = window.BTDNative; if (!inNativeApp() || !blob) return false; const CH = 393216; let off = 0;
  try { N.fileBegin(String(name), blob.type || 'application/octet-stream'); } catch (e) { return false; }
  const step = () => { if (off >= blob.size) { let r = 'error'; try { r = N.fileEnd(!!share); } catch (e) { } if (cb) cb(r); return; }
    const fr = new FileReader(); fr.onload = () => { const d = String(fr.result); try { N.fileChunk(d.slice(d.indexOf(',') + 1)); } catch (e) { if (cb) cb('error'); return; } off += CH; step(); };
    fr.onerror = () => { if (cb) cb('error'); }; fr.readAsDataURL(blob.slice(off, off + CH)); };
  step(); return true; }
function clipShareNow() { const V = window.ClipVideo; if (!V) return; if (nativeFile(V.file, V.file.name, true)) return; const data = { files: [V.file], title: V.title, text: 'My zombie movie from Below the Dead 🧟🎬' }; if (navigator.canShare && navigator.canShare({ files: [V.file] })) navigator.share(data).catch(() => { }); else clipSaveNow(); }
function clipSaveNow() { const V = window.ClipVideo; if (!V) return; if (nativeFile(V.file, V.file.name, false)) return; const a = document.createElement('a'); a.href = V.url; a.download = V.file.name; document.body.appendChild(a); a.click(); a.remove(); }
function clipCloseNow() { $('clipDone').classList.add('hidden'); if (window.ClipVideo) { setTimeout(() => { try { URL.revokeObjectURL(window.ClipVideo.url); } catch (e) { } window.ClipVideo = null; }, 60000); } $('movieScreen').classList.add('hidden'); Music.play('base'); if (roomOpen) openRoom(roomOpen); }
function startClip(id) { const c = CLIPS.find(x => x.id === id); if (!c) return; Movie = { t: 0, clip: c, idx: -1, title: c.title }; Save.newClip = false; Music.stop(); $('movieScreen').classList.remove('hidden'); $('movieMsg').textContent = ''; sizeMovie(); }
function sandMsg() { G.sandMsg = false; if (player) addText('🥪 SANDWICH! Eat it in the kitchen', player.x, player.y - 70, '#ffdd88', 16, 90); }
function step() {
  if (G.sandMsg && performance.now() - (window._banT || 0) > 3000) sandMsg();
  if (G.state === 'play') Save.st.time++;
  if (G.hitStop > 0) { G.hitStop--; return; }
  G.time++;
  if (G.state === 'dying') { updateParticles(); if (--G.dieT <= 0) showGameOver(); return; }
  updatePlayer(); if (G.state !== 'play') return;
  funTick(); recTick();
  if (G.time % 30 === 0 && player) { let n = 0; for (const z of enemies) if (!z.dead && Math.abs(z.x - player.x) < 420 && Math.abs(z.y - player.y) < 300) n++; Music.int += (Math.min(1, n / 12) - Music.int) * 0.5; }
  feelTick();
  if (G.speedrun) decoyTick(); updateAllies(); updateBuddy(); gateTick(); updateEnemies(); updateBoss(); updateObstacles(); updateShots(); updateEShots(); updateZones(); updateTraps(); updatePickups(); checkTags(); tutTick(); perkUpdate(); updateDrops(); labTick(); v30Tick(); budInside(); updateParticles(); updateWeather(); modTick(); hintTick(); eliteCues(); updateCamera(); updateSpawns(); checkProgress();
  if (G.time % 3 === 0) updateHUD();
}
