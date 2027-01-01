'use strict';
/* ===== S2 MUSIC: each Season 2 chapter and the Outposts get their own theme (same music engine, new patterns written for this game) ===== */
Object.assign(TRACKS, {
  s2_highway: { prog: [0, 5, 3, -2], tempo: 112, kick: 'x...x.x.x...x.x.', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx', bass: 'E.E.G.E.A.A.G.E.', lead: 'E...G...A.....G.', bw: 'square' },
  s2_snow: { prog: [0, -4, -2, -7], tempo: 84, kick: 'x.........x.....', snare: '........x.......', hat: '..x...x...x...x.', bass: 'A.......E.......', lead: 'E...A...B...c...', bw: 'sine', pad: true, lv: 0.04, ld: 1.2, sv: 0.18 },
  s2_army: { prog: [0, 0, -2, -5], tempo: 100, kick: 'x...x...x...x...', snare: 'x.xx..x.x.xx..xx', hat: '................', bass: 'D...D...D.F.G...', lead: 'D.......A...F...', sv: 0.2 },
  s2_zero: { prog: [0, 1, 0, -1], tempo: 122, kick: 'x..x..x.x..x..x.', snare: '....x.......x..x', hat: 'xxxxxxxxxxxxxxxx', bass: 'C.C.c.C.b.b.C.b.', lead: 'c.......B.......' },
  s2_camp: { prog: [0, 5, 7, 5], tempo: 66, kick: 'x...............', snare: '................', hat: '........x.......', bass: 'G.......C.......', lead: 'G.B.D...c...B...', bw: 'sine', pad: true, kv: 0.3, sv: 0.08, lv: 0.035, ld: 1 }
});
{ const _mp = Music.play; Music.play = function (name) {
    try { if (G.outpost && name === 'base') name = 's2_camp';
      else if (G.L && G.L.s2 && (G.mode === 'campaign' || G.mode === 'bonus') && player && name === G.L.theme && TRACKS['s2_' + G.L.ch]) name = 's2_' + G.L.ch; } catch (e) { }
    return _mp.call(this, name); };
  const _og = opGo; opGo = function (...a) { const v = _og.apply(this, a); try { if (G.outpost && Music.on) Music.play('base'); } catch (e) { } return v; };
  const _oc = opClose; opClose = function (...a) { const v = _oc.apply(this, a); try { if (!G.outpost && Music.on && G.state === 'base') Music.play('base'); } catch (e) { } return v; };
}

/* ===== S2 POLISH: long boss tips wrap on small screens instead of running off the edges ===== */
{ const st = document.createElement('style'); st.textContent = '#hint{width:max-content;max-width:92vw;white-space:normal;text-align:center;line-height:1.3}#hint.s2long{font-size:.7rem}'; document.head.appendChild(st); }

/* ===== S2 POLISH: "SEASON 1" / "SEASON 2" headers in the chapter list ===== */
{ const _ol = openLevels; openLevels = function (...a) { const v = _ol.apply(this, a);
    try { if ((G.lvTab || 0) === 0 && LEVELS.length > 8) { const g = $('levelGrid'), cards = [...g.children]; const hd = (t, s) => { const d = document.createElement('div'); d.className = 's2season'; d.innerHTML = `<b>${t}</b><span>${s}</span>`; return d; };
      if (cards[8]) g.insertBefore(hd(s2tx('SEASON 2'), s2t('Chapters 9–12 · on the road with {NAME}', typeof GEARS_NAME === 'string' ? GEARS_NAME : 'Gears')), cards[8]); if (cards[0]) g.insertBefore(hd(s2tx('SEASON 1'), s2tx('Chapters 1–8')), cards[0]); } } catch (e) { }
    return v; };
  const st = document.createElement('style'); st.textContent = '.s2season{grid-column:1/-1;display:flex;align-items:baseline;gap:10px;padding:10px 4px 2px;border-bottom:1px solid rgba(255,51,68,.35);margin-bottom:2px}.s2season b{font-family:Bebas Neue,Impact,sans-serif;font-size:1.35rem;letter-spacing:3px;color:#ff3344}.s2season span{font-size:.75rem;opacity:.7}'; document.head.appendChild(st); }

/* ===== S2 POLISH: a little buzz on phones when a boss shows up, and each Outpost sounds like its place ===== */
{ const _st = S2S.sting; S2S.sting = function (kind, key) { _st.call(this, kind, key); try { vibrate(kind === 'sub' ? 40 : 90); } catch (e) { } };
  const _cr = S2S.crackle; S2S.crackle = function () { _cr.call(this); if (!A.ctx || !Cfg.sfx || document.hidden) return; const ch = G.outpost, r = Math.random();
    if (ch === 'highway' || ch === 'army') { if (r < 0.012) for (let i = 0; i < 3; i++) A.tone(4200 + Math.random() * 300, 'sine', 0.04, 0.012, null, i * 0.07); } // crickets
    else if (ch === 'snow') { if (r < 0.01) A.noise(1.4, 0.03, 'bandpass', 500 + Math.random() * 400); } // wind
    else if (ch === 'zero') { if (r < 0.006) A.tone(60, 'sine', 1.2, 0.03, 58); } // the crater hums
  }; }

/* ===== BOSS RUSH (extra mission): the Season 2 bosses ONE AT A TIME, a short breather between them.
   The list grows with your story: only the bosses of the Season 2 chapters you have cleared. Everything counts as usual
   (boss points, hero XP, blood, missions, trophies); your best result is saved. ===== */
const RUSH = { order: [[8, 'trucker'], [9, 'avalanche'], [10, 'general'], [11, 'founder']], wait: 240, heal: 0.4 };
BONUS.push({ id: 'bossrush', name: 'BOSS RUSH', icon: '👑', desc: 'The Season 2 bosses, one after the other · a short breather between them', lvl: 8, need: 8, reward: 800, time: 3600 });
BONUS_CARD.bossrush = 'One boss at a time!';
const rushList = () => RUSH.order.filter(([li]) => Save.cleared[li] || Cfg.test).map(x => x[1]);
function rushNext() { const R = G.rush; if (!R || !player) return; const k = R.list[R.i]; G.L.boss = k; G.L.bossName = BOSSES[k].name;
  for (const s of [k, ...(BOSS_EXTRA[k] || [])]) if (SPR[s] && !SPR[s].img) sprLoad(s);
  player.x = Math.min(player.x, G.L.ARENA_R - 420); startBoss(); R.bossT = 0;
  banner(s2t('BOSS {#} / {#}', R.i + 1, R.list.length), BOSSES[k].name); }
{ const _sb = setupBonus; setupBonus = function () { _sb(); const B = G.bonus; G.rush = null; if (!B || B.id !== 'bossrush') return;
    G.L = Object.assign({}, G.L); const L = G.L, p = player, cy = (L.TOP + L.BOT) / 2; G.subDone = true;
    obstacles = obstacles.filter(o => !o.rb && !o.gateR && !(o.x > L.ARENA - 40 && o.x < L.ARENA_R && o.type !== 'lamp'));
    G.gate = G.gates.length; p.x = L.ARENA + 180; p.y = cy; if (buddy) { buddy.x = p.x - 40; buddy.y = p.y + 40; }
    G.cam.x = p.x - VW / 2; G.cam.y = p.y - VIEW_H * 0.58;
    G.rush = { list: rushList(), i: 0, wait: 0, t: 0, beaten: 0 }; if (!G.rush.list.length) G.rush.list = ['trucker'];
    for (const k of G.rush.list) for (const s of [k, ...(BOSS_EXTRA[k] || [])]) if (SPR[s] && !SPR[s].img) sprLoad(s); // the bosses' sheets load now
    rushNext(); };
  const _bt = bonusTick; bonusTick = function () { const R = G.rush, B = G.bonus; if (!R || !B || B.id !== 'bossrush') return _bt();
    if (G.bwT > 0) { if (--G.bwT <= 0) bonusWin(); return; } R.t++;
    if (R.wait > 0) { R.wait--; if (R.wait === RUSH.wait - 60) { const p = player, h = Math.round(p.max * RUSH.heal); p.hp = Math.min(p.max, p.hp + h); addText('+' + h + ' ❤', p.x, p.y - 80, '#55ff88', 18, 60); SFX.heal(); }
      if (R.wait === 0) rushNext(); return; }
    if (G.boss) R.bossT++; };
  const _bd = bossDie; bossDie = function (b) { const R = G.rush; _bd(b); if (!R || !G.bonus || G.bonus.id !== 'bossrush') return;
    G.endT = 0; G.bossDone = false; R.beaten++; R.i++; G.phase = 'boss';
    const S = Save.rush = Object.assign({ best: 0, bestT: 0, runs: 0 }, Save.rush || {}); if (R.beaten > S.best) S.best = R.beaten;
    if (R.i >= R.list.length) { const secs = Math.round(R.t / 60); if (R.list.length === RUSH.order.length && (!S.bestT || secs < S.bestT)) { S.bestT = secs; R.newBest = true; } saveGame();
      setTimeout(() => { if (G.rush === R && G.state === 'play') { G.bwT = 150; G.slowmo = 70; player.iframes = 200; } }, 1200); return; }
    saveGame(); R.wait = RUSH.wait; const nx = BOSSES[R.list[R.i]];
    setTimeout(() => { if (G.rush === R && G.state === 'play') banner(s2tx('NEXT BOSS'), nx.name); }, 1500); };
  const _bw = bonusWin; bonusWin = function (...a) { const R = G.rush, mine = R && G.bonus && G.bonus.id === 'bossrush', part = mine && R.list.length < RUSH.order.length, was = Save.bonusDone.bossrush;
    if (part) G.bonus = Object.assign({}, G.bonus, { reward: 0 }); // the challenge reward is for the full list (all 4 Season 2 bosses); the bosses still drop their blood and XP
    const v = _bw.apply(this, a); if (part) { Save.bonusDone.bossrush = was; saveGame(); }
    if (mine) { try { const el = $('cLines'); if (el) el.insertAdjacentHTML('afterbegin', `<div class="statline">👑 ${s2tb('Bosses beaten: {#}', R.beaten)} · ⏱ <b>${fmtT(Math.round(R.t / 6) / 10)}</b>${R.newBest ? ' · ' + s2tx('NEW BEST TIME!') : ''}</div>` + (part ? `<div class="statline">${s2tx('Clear all 4 Season 2 chapters to fight the full Boss Rush (and win its reward).')}</div>` : '')); } catch (e) { } } return v; };
  const _go = showGameOver; showGameOver = function (...a) { const R = G.rush; if (R && G.bonus && G.bonus.id === 'bossrush') { const S = Save.rush = Object.assign({ best: 0, bestT: 0, runs: 0 }, Save.rush || {}); S.runs++; saveGame(); } return _go.apply(this, a); };
  const _sr = startRun; startRun = function (...a) { G.rush = null; return _sr(...a); };
  const _ol2 = openLevels; openLevels = function (...a) { const v = _ol2.apply(this, a); try { if ((G.lvTab || 0) === 1) for (const c of document.querySelectorAll('#levelGrid .bcard')) { const h = c.querySelector('h3'); if (!h || !/BOSS RUSH/.test(h.textContent) || c.classList.contains('locked')) continue; const S = Save.rush || {}, t = c.querySelector('.tag'), n = rushList().length;
      if (t) t.textContent = '👑 ' + (S.bestT ? s2t('BEST {NAME}', fmtT(S.bestT)) : S.best ? s2t('BEST: {#} BOSSES', S.best) : s2t('{#} BOSSES', n)); } } catch (e) { } return v; };
}
TROPHIES.push(['s2rush', '👑', 'Rush Hour', 'Beat # Season 2 bosses in one BOSS RUSH', () => (Save.rush || {}).best || 0, () => [1, 2, 3, 4], 120]);

{ const _hm2 = hintMsg; hintMsg = function (t, ...a) { const v = _hm2.call(this, t, ...a); try { $('hint').classList.toggle('s2long', String($('hint').textContent || '').length > 70); } catch (e) { } return v; }; }

/* ===== S2 POLISH: when the mechanic gets his real nickname (GEARS_NAME in s2.js), the few texts that say "Gears" follow it ===== */
function s2Nm(t) { if (typeof t !== 'string' || typeof GEARS_NAME !== 'string' || GEARS_NAME === 'Gears') return t; const pos = GEARS_NAME + (/s$/i.test(GEARS_NAME) ? '’' : '’s'); return t.replace(/\bGears’/g, pos).replace(/\bGears\b/g, GEARS_NAME); }
{ const B = bonusDef('convoy'); if (B) B.desc = s2Nm(B.desc);
  const _tx = s2tx; s2tx = function (t) { const r = _tx(t); if (r !== t || typeof GEARS_NAME !== 'string' || GEARS_NAME === 'Gears' || typeof t !== 'string' || t.indexOf(GEARS_NAME) < 0) return r;
    const back = t.split(GEARS_NAME + (/s$/i.test(GEARS_NAME) ? '’' : '’s')).join('Gears’').split(GEARS_NAME).join('Gears'), r2 = _tx(back); return r2 === back ? r : s2Nm(r2); }; }

/* ===== S2 POLISH: the "?" button explains the Garage and the Outposts when you are there ===== */
{ const q = $('baseQ'); if (q) q.addEventListener('click', e => { if (!(G.outpost || G.garage) || G.state !== 'base') return; e.stopImmediatePropagation(); e.preventDefault(); SFX.click();
    if (G.outpost) s2Box(s2tx('🏕️ THE OUTPOSTS'), `<p>${s2tx('A quiet night far from home after a Season 2 boss. No zombies here.')}</p><p>🔥 ${s2tx('Fire: a hero tells a story (+40 🩸 for each new one).')}</p><p>🍖 ${s2tx('Braai: flip each piece when it turns golden, then serve it. Food once a day, and +10% health in your next run if you cook well.')}</p><p>🔭 ${s2tx('Binoculars: tap the shooting stars. Blood once a day.')}</p><p>🗺️ ${s2tx('The map on the Garage wall takes you to any outpost you have opened.')}</p>`, [s2Close()]);
    else s2Box(s2tx('🔧 THE GARAGE'), `<p>🕹️ ${s2tx('Coin-op: 3 games, up to 5 minutes each. The first game of each one every day gives ⛽ fuel and 🩸 blood.')}</p><p>🔧 ${s2tx('Workbench: upgrade the car for the 🚗 ROADKILL RUN.')}</p><p>🚗 ${s2tx('Tap the car to paint it or change the plate.')}</p><p>🗺️ ${s2tx('Wall map: drive to the Outposts.')}</p>`, [s2Close()]);
  }, true); }

/* ===== BRAAI with real art (food sheet + grill). Same rules and timing as before; the drawn-by-code braai stays as a backup while the pictures load. ===== */
const BR = { gy: 112, ph: 330, grill: null };
braaiRect = function (i, W) { const gx = W / 2 - 230; return [gx + 14 + i * 88, BR.gy + 86, 80, 70]; };
function brOK() { const S = SPR.braai; if (S && !S.img && !S.loading) { S.loading = 1; sprLoad('braai'); } if (!BR.grill) { BR.grill = new Image(); BR.grill.src = 'sprites/braai_grill.webp?v=4'; } return S && S.img && S.img.complete && BR.grill.complete && BR.grill.naturalWidth; }
function brF(name, cx, cy, w, alpha) { const S = SPR.braai, f = S.f[S.s[name][0]], h = w * f[3] / f[2]; if (alpha !== undefined) ctx.globalAlpha = alpha; ctx.drawImage(S.img, f[0], f[1], f[2], f[3], cx - w / 2, cy - h / 2, w, h); ctx.globalAlpha = 1; }
const brStage = (it, c) => it.st === 'burnt' ? 4 : c < 0.3 ? 0 : c < 0.55 ? 1 : c < 0.9 ? 2 : 3;
{ const _bs = braaiStart; braaiStart = function () { _bs(); brOK(); }; }
const braaiDrawOld = braaiDraw;
braaiDraw = function (W, t) {
  if (!brOK()) return braaiDrawOld(W, t);
  const B = G.braai; B.t++; const gx = W / 2 - 230, gy = BR.gy;
  ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, 0, W, VIEW_H);
  ctx.fillStyle = '#1a1416'; ctx.beginPath(); ctx.roundRect(gx, gy, 460, BR.ph, 16); ctx.fill(); ctx.strokeStyle = '#5a2a1a'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
  const im = BR.grill, sh = im.naturalWidth / 2.42; ctx.drawImage(im, 0, (im.naturalHeight - sh) / 2, im.naturalWidth, sh, gx + 10, gy + 36, 440, 182);
  ctx.textAlign = 'center';
  const msg = B.msg && B.t - B.msg[1] < 50; // a message takes the title line for a moment (never covers the food)
  ctx.fillStyle = msg ? '#ffdd55' : '#ffcc33'; ctx.font = (msg ? 'bold 22px' : 'bold 17px') + ' Bebas Neue, Impact, sans-serif';
  ctx.fillText(msg ? B.msg[0] : s2tx('🍖 BRAAI · tap a piece when it turns GOLDEN'), W / 2, gy + 26);
  let left = 0;
  B.items.forEach((it, i) => { const [x, y, w, h] = braaiRect(i, W), cx = x + w / 2, cy = y + h / 2;
    if (it.st === 'wait') { if (B.t >= it.on) { it.st = 'grill'; A.noise(0.25, 0.08, 'highpass', 2500); } else { left++; return; } }
    if (it.st === 'grill') { left++; it.cook[it.side] += it.r; if (it.cook[it.side] > 1.05) { it.st = 'burnt'; B.msg = ['BURNT! 🔥', B.t]; A.noise(0.3, 0.12, 'lowpass', 300); } }
    const c = it.cook[it.side], k = it.k + brStage(it, c);
    if (it.st === 'served') { const px = cx, py = gy + 262; brF('plateN', px, py, 70); brF(it.k + ((it.q || 1) >= 1 && (it.q2 || 1) >= 1 ? 2 : 3), px, py - 2, it.k === 'corn' ? 56 : 50); return; }
    if (it.st === 'grill' && c > 0.4 && (t + i * 13) % 50 < 9) brF('flame', cx + ((i * 37) % 20) - 10, cy + 22, 22, 0.85); // fat drips and flares
    const jump = it.flipT && B.t - it.flipT < 14 ? Math.sin((B.t - it.flipT) / 14 * Math.PI) * 18 : 0;
    brF(k, cx, cy - jump, it.k === 'corn' ? 76 : 68);
    if (jump) brF('tongs', cx + 18, cy - jump - 6, 66);
    if (it.st === 'grill') { const bw = 58, by = y + h + 2; ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(cx - bw / 2 - 2, by - 2, bw + 4, 22); ctx.fillStyle = '#333'; ctx.fillRect(cx - bw / 2, by, bw, 6); ctx.fillStyle = '#e8b040'; ctx.fillRect(cx - bw / 2 + bw * 0.55, by, bw * 0.35, 6); ctx.fillStyle = c > 0.9 ? '#ff4433' : '#fff'; ctx.fillRect(cx - bw / 2 + Math.min(1, c) * bw - 1, by - 2, 2, 10);
      ctx.fillStyle = '#ddd'; ctx.font = '9px Barlow, sans-serif'; ctx.fillText(s2tx(it.side ? 'side 2' : 'side 1'), cx, by + 17);
      if (c > 0.6) { const ph = ((t * 0.02 + i * 0.3) % 1); brF('smoke', cx + Math.sin(t * 0.04 + i) * 6, cy - 30 - ph * 26, 26 + ph * 14, 0.5 * (1 - ph)); } }
    if (it.st === 'burnt') { const ph = (t * 0.02 + i * 0.3) % 1; brF('smoke', cx, cy - 34 - ph * 30, 30 + ph * 16, 0.8 * (1 - ph)); } });
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Barlow, sans-serif'; ctx.fillText(s2t('Served: {#} / {#}', B.score, B.items.length), W / 2, gy + BR.ph - 10);
  ctx.textAlign = 'left';
  if (!left && !B.end) { B.end = B.t; braaiFinish(); }
};
{ const _bt = braaiTap; braaiTap = function (x, y) { const B = G.braai; const before = B ? B.items.map(it => it.side + it.st) : []; _bt(x, y); if (!B) return; B.items.forEach((it, i) => { if (before[i] !== it.side + it.st) { it.flipT = B.t; if (it.st === 'served') { const c = it.cook[1]; it.q2 = c < 0.9 ? 1 : 0.5; } } }); }; }
