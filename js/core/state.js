'use strict';
/* ---------- 4. STATE & INPUT ---------- */
const canvas = $('game'), mainCtx = canvas.getContext('2d'); let ctx = mainCtx;
const lightC = document.createElement('canvas'), lctx = lightC.getContext('2d'); let LQ = 0.5;
let SW, SH, DPR, SCALE, VW;
const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
const G = { bolt: 0, nextBolt: 600, thunderT: 0, mode: 'campaign', state: 'menu', hero: Save.lastHero || 'maya', L: LEVELS[0], time: 0, cam: { x: 0, y: 0 }, kills: 0, bloodRun: 0, banked: 0, combo: 0, comboT: 0,
  shake: 0, hitStop: 0, flash: 0, flashCol: '255,0,0', revived: false, arena: false, boss: null, bossDone: false, endT: 0, spawnT: 90, hordes: 0, runStart: 0, rain: null, menuT: 0 };
let corpses = [], puddles = [], litter = [], rain = [], manholes = [];
let player = null, enemies = [], allies = [], shots = [], eshots = [], parts = [], texts = [], pickups = [], obstacles = [], buildings = [], doors = [], fires = [], acids = [], oils = [], rings = [], teles = [], decals = [], flashes = [], skybolts = [];
const In = { swapQ: false, mx: 0, my: 0, ax: 1, ay: 0, aimOn: false, fire: false, rollQ: false, spcQ: false, ultQ: false, keys: {}, mouse: { x: 0, y: 0, down: false, seen: false } };
