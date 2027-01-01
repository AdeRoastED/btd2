'use strict';
const VERSION = 'v70.15-s2'; // bump together with sw.js
/* BUILDS (v69): ONE source for every build. tools/build_dist.py writes BUILD = 'qa' or 'player' and, for the player build,
   physically deletes every block between the QA markers (JS: /*<QA>*\/ … /*<\/QA>*\/, HTML: ).
   'dev' (this source file) behaves like QA but keeps the normal player save, so a dev copy can open existing saves. */
const BUILD = 'player';
const IS_QA = BUILD !== 'player';           // QA panel, unlock-all, FPS, test switches
const MONEY = IS_QA;
const NATIVE_ADS = (() => { try { return !!(window.BTDNative && window.BTDNative.showRewarded); } catch (e) { return false; } })();   // v69.6: Google AdMob in the Android app
const ADS = MONEY || NATIVE_ADS;   // rewarded-ad offers (food, meal, daily double, free blood, revive, double blood). Paid items stay MONEY (QA only).                        // simulated ads + purchases: QA only; the player build has none (no fake ads, no fake payments)
const SKEY = k => BUILD === 'qa' ? k.replace(/^btd_/, 'btdqa_') : k; // QA saves never touch player saves
const ERRLOG = []; const logErr = m => { ERRLOG.push(new Date().toISOString().slice(11, 19) + ' ' + String(m).slice(0, 240)); if (ERRLOG.length > 12) ERRLOG.shift(); };
window.addEventListener('error', e => logErr((e.message || 'error') + (e.filename ? ' @' + e.filename.split('/').pop() + ':' + e.lineno + ':' + e.colno : '')));
window.addEventListener('unhandledrejection', e => logErr('promise: ' + ((e.reason && (e.reason.message || e.reason)) || '?')));
/* =====================================================================
   BELOW THE DEAD · stage 1 (top-down, mobile landscape, twin-stick)
   1 Utils & save · 2 Audio · 3 Data · 4 State & input · 5 World
   6 Simulation · 7 Bosses · 8 Rendering · 9 UI · 10 Loop
   ===================================================================== */

/* ---------- 1. UTILS & SAVE ---------- */
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const pickW = obj => { let t = 0; for (const k in obj) t += obj[k]; let r = Math.random() * t; for (const k in obj) { r -= obj[k]; if (r <= 0) return k; } return Object.keys(obj)[0]; };
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* v50: volume levels 0-10 */
function volApply() { try { if (!A.ctx || !A.sfxBus) return; const t = A.ctx.currentTime; A.sfxBus.gain.setTargetAtTime((Cfg.vSfx ?? 10) / 10, t, 0.03); A.music.gain.setTargetAtTime(0.38 * (Cfg.vMusic ?? 10) / 10, t, 0.03); A.rainBus.gain.setTargetAtTime((Cfg.vRain ?? 8) / 10, t, 0.03); } catch (e) { } }
const store = {
  get(k, d) { try { const v = localStorage.getItem(SKEY(k)); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  // v45: a failed save (storage full / blocked / private tab) is logged and the player is warned (max once every 2 min)
  set(k, v) { try { localStorage.setItem(SKEY(k), JSON.stringify(v)); store.bad = false; return true; } catch (e) { store.bad = true; logErr('save failed (' + k + '): ' + ((e && (e.name || e.message)) || e)); const t = Date.now(); if (!store.warnT || t - store.warnT > 120000) { store.warnT = t; setTimeout(() => { try { banner('⚠️ PROGRESS NOT SAVED', 'This browser won’t let the game save (storage full, blocked or private tab). Settings → 💾 EXPORT keeps a copy.'); } catch (_) {} }, 0); } return false; } }
};
const shadeCache = new Map();
function shade(hex, amt) {
  const key = hex + amt; if (shadeCache.has(key)) return shadeCache.get(key);
  let h = hex.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16), f = v => clamp(v + amt, 0, 255);
  const r = '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
  shadeCache.set(key, r); return r;
}
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = Math.min(typeof r === 'number' ? r : 0, Math.abs(w) / 2, Math.abs(h) / 2);
    this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
  };
}
const SAVE_KEY = 'btd_save';
const AUTO_AIM_BLOOD = 2000, AUTO_AIM_PRICE = '€1.99', AIM_PACK = 3, AIM_PACK_SIZE_OLD = 3;
const Save = Object.assign({ blood: 0, up: {}, cleared: {}, lastHero: 'maya', aimCharges: 0 }, store.get(SAVE_KEY, {}));
Save.up = Object.assign({ hp: 0, dmg: 0, spd: 0, spc: 0 }, Save.up);
/* v69 audit: a damaged or hand-edited save can never give negative / NaN / text currencies or break the menus */
(() => { const num = (v, max) => { v = Math.floor(+v); return isFinite(v) && v > 0 ? Math.min(v, max) : 0; };
  for (const [k, mx] of [['blood', 1e9], ['dark', 1e6], ['aimCharges', 1e4], ['frost', 99], ['cats', 99]]) if (k in Save) Save[k] = num(Save[k], mx);
  if ('food' in Save && Save.food !== undefined) Save.food = num(Save.food, 999);
  for (const k of ['up', 'cleared', 'base', 'lab', 'weapons', 'hxp', 'prog']) if (k in Save && (typeof Save[k] !== 'object' || Save[k] === null || Array.isArray(Save[k]))) { if (k === 'prog') delete Save.prog; else Save[k] = {}; }
  if (Save.prog) for (const d in Save.prog) { const P = Save.prog[d]; if (!P || typeof P !== 'object') delete Save.prog[d]; else { if (!P.subs || typeof P.subs !== 'object') P.subs = {}; if (!P.cleared || typeof P.cleared !== 'object') P.cleared = {}; } }
  if (![0, 1, 2].includes(Save.diff)) Save.diff = 0;
  for (const k in Save.up) Save.up[k] = num(Save.up[k], 99);
  if (Save.hxp) for (const k in Save.hxp) Save.hxp[k] = num(Save.hxp[k], 1e8);
  if (typeof Save.lastHero !== 'string') Save.lastHero = 'maya'; })();
(() => { if (!store.get('btd_migrated', false)) { const a = store.get('splatter2_save', null), b = store.get('splatter_save', null); Save.blood += a ? (a.blood || 0) : b ? (b.souls || 0) : 0; store.set('btd_migrated', true); store.set(SAVE_KEY, Save); } })();
const saveGame = () => window.__noSave ? true : store.set(SAVE_KEY, Save);   // v69.6: nothing is written between a reset and the restart
const Cfg = Object.assign({ vSfx: 10, vMusic: 10, vRain: 8, sfx: true, music: true, shake: true, flashes: true, gore: true, autoAim: false, vib: true, hq: true, aimLine: true, bigText: true }, store.get('btd_cfg', {}));
if (!IS_QA) { Cfg.test = false; delete Cfg.qaAll; delete Cfg.qaDays; delete Cfg.qaRelStart; } // v69: a player build never keeps test switches (e.g. from an old test save)
const vibrate = ms => { if (!Cfg.vib) return; const now = performance.now(); if (!Array.isArray(ms) && now - (vibrate.t || 0) < 140) return; vibrate.t = now; if (typeof padRumble === 'function') padRumble(ms); // v69.12: the Android app vibrates through the native bridge (WebView ignores navigator.vibrate)
  if (window.BTDNative && BTDNative.vibrate) { try { BTDNative.vibrate(String(ms)); return; } catch (e) {} } if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };
const saveCfg = () => store.set('btd_cfg', Cfg);
Save.aimCharges = Save.aimCharges || (Save.autoAim ? AIM_PACK_SIZE_OLD : 0); delete Save.autoAim;
// Auto-aim is a consumable pack: each level started with auto-aim switched on uses one charge.
const autoAimOn = () => G.aimActive && Cfg.autoAim;
const hasAim = () => G.aimActive || Save.aimCharges > 0;
