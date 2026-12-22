// Headless ÇIĞ DAĞLAR run (no browser): the REAL World + CigPlus + CigGame + bot on a fake DOM, one mountain at a time.
// Used by check-levels.mjs (par-time attainability of the ŞİMŞEK mountains, BOWLİNG fairness) and runnable by hand:
//   node scripts/sim-cig.mjs 19 23 29 37        (one line per mountain: result, time, par, gates, hits)
import * as THREE from 'three';

const noop2d = () => new Proxy(function () {}, { get: (t, k) => (k === 'width' || k === 'height' ? 256 : noop2d()), apply: () => noop2d(), set: () => true });
class FakeEl {
  constructor(tag) { this.tag = tag; this.style = { cssText: '' }; this.children = []; this.classList = { add() {}, remove() {}, toggle() {}, contains: () => false }; this.dataset = {}; this.width = 256; this.height = 256; }
  appendChild(c) { this.children.push(c); return c; } addEventListener() {} removeEventListener() {} setAttribute() {} remove() {}
  getContext() { return noop2d(); } getBoundingClientRect() { return { left: 0, top: 0, width: 10, height: 10 }; }
}
let simNow = 1000;
if (!globalThis.document) {
  globalThis.window = globalThis;
  globalThis.addEventListener = () => {}; globalThis.removeEventListener = () => {};
  globalThis.document = { body: new FakeEl('body'), head: new FakeEl('head'), documentElement: new FakeEl('html'), createElement: (t) => new FakeEl(t), getElementById: () => null, addEventListener() {} };
  globalThis.innerWidth = 390; globalThis.innerHeight = 844;
  globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } };
  Object.defineProperty(globalThis, 'performance', { value: { now: () => simNow }, configurable: true, writable: true });
}
const { CFG } = await import('../src/config.js');
const { buildPropLibrary } = await import('../src/props.js');
const { World } = await import('../src/world.js');
const { Ball } = await import('../src/ball.js');
const { CigPlus, CigGame, loadCigExtras } = await import('../src/cigplus.js');
const { dagPlan } = await import('../src/cigplan.js');
const { resetObsSeen } = await import('../src/cigobs.js');

await loadCigExtras();
const lib = buildPropLibrary();
const noUi = new Proxy({}, { get: () => () => {} });

// plays one mountain with the greedy bot; opts: { noise, latency, maxT, daily: {seed, dailyNo} }. Nothing is saved.
export function simMountain(n, opts = {}) {
  // every run starts from the same state as an isolated process (the hazard labels seen, the tips, the clock): no leak between runs
  simNow = 1000; resetObsSeen();
  if (globalThis.localStorage && globalThis.localStorage._d) globalThis.localStorage._d = {};
  else try { for (const k of ['cig.obsSeen', 'patpat.cig.tips']) globalThis.localStorage?.removeItem?.(k); } catch { /* ignore */ }
  const plan = opts.plan || dagPlan(n, opts.daily ? { daily: true, ...opts.daily } : opts.kabus ? { kabus: true } : {});
  const scene = new THREE.Scene();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const ball = new Ball(scene, lib, mat);
  const world = new World(scene, lib, { seed: plan.seed, level: plan });
  const plus = new CigPlus(scene, world, { seed: plan.seed, lib, ui: noUi, hud: false, level: plan });
  const G = { mode: 'cig', state: 'menu', paused: false, level: 1, daily: false, hinted: true, lv: plan, runNo: 1, comboCoins: 0, cmTier: 0, tier: 0, peakR: CFG.startR, fovKick: 0, peakD: 0 };
  let firstHud = null;   // the very first level-HUD payload (stage counter / next gate size)
  let rolled = 0;   // balls rolled onto the slope (cannons + BOWLİNG)
  const spawnRoller = world.spawnRoller.bind(world);
  world.spawnRoller = (...a) => { rolled++; return spawnRoller(...a); };
  const host = new Proxy({
    labelBudget: () => 0,
    hitStop(s) { if (G.hitStopCd <= 0) { G.hitStop = Math.max(G.hitStop, s); G.hitStopCd = 0.15; } },
    shake(v) { G.shake += v; },
    tier(name, i) { G.tier = i; },
    hud(info) { if (!firstHud && info.lv) firstHud = { gateI: info.lv.gateI, S: info.lv.S, need: info.lv.need, gatesInWorld: world.gates.length }; },
  }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  const game = new CigGame({ world, ball, plus, G, host, level: plan, ctx: opts.ctx });
  game.auto = true;
  const hitLog = [], obstHit = game._obstHit.bind(game);   // every hazard hit: [what, d, ball r, hurt before] (why a run crashed)
  game._obstHit = (f, what, ...a) => { hitLog.push([what, Math.round(ball.d), +ball.r.toFixed(2), +(G.hurt || 0).toFixed(2), +ball.x.toFixed(1), +ball.speed.toFixed(0)]); return obstHit(f, what, ...a); };
  game.bot.mode = opts.mode || 'greedy'; game.bot.noise = opts.noise ?? 0; game.bot.latency = opts.latency ?? 0.1;
  // growth trace: every _grow is booked to the source that caused it (food / chunk kind / crate / smash / gate ...), split by the stage it happened in
  const src = {}, gateLog = [];   // src[stage][source] = r^3 gained; stage = gates broken so far (S = the town)
  let tag = null, rCapD = 0, gapFinal = -1;
  const wrap = (o, k, t) => { const f = o[k]; o[k] = function (...a) { const p = tag; tag = typeof t === 'function' ? t(...a) : t; try { return f.apply(this, a); } finally { tag = p; } }; };
  for (const [k, t] of [['_breakCrate', 'crate'], ['_gateAid', 'rain'], ['_gateSupply', 'bounceAid'], ['_loseSnow', 'regrab'], ['_smash', (p) => (p.twn ? 'town' : 'smash')], ['_gateBreak', 'gate'], ['_golden', 'golden'], ['_rivalContact', 'rival'], ['_dominoFell', 'domino'], ['_dominoDone', 'domino'], ['_throneFell', 'throne'], ['_statueBroken', 'statue'], ['_killEnemy', 'enemy']]) if (game[k]) wrap(game, k, t);
  const sc = world.spawnChunk; world.spawnChunk = function (...a) { const p = sc.apply(this, a); if (p) p._src = tag || 'chunk'; return p; };
  wrap(game, '_arrive', (q) => (q.kind === 'chunk' ? 'c:' + (q._src || 'chunk') : q.twn ? 'town' : 'food'));
  const gr = game._grow; game._grow = function (r3) { const v0 = ball.r ** 3, out = gr.call(this, r3), st = G.finalBroken ? 'town' : 's' + (G.gateIdx | 0), m = src[st] || (src[st] = {}), k = tag || 'other'; m[k] = (m[k] || 0) + ball.r ** 3 - v0; if (!rCapD && ball.r >= plan.rCap - 1e-6) rCapD = ball.d; return out; };
  const gb = game._gateBreak; game._gateBreak = function (g) { const r0 = ball.r, out = gb.call(this, g); if (g.kind !== 'mini') { gateLog.push({ i: g.i, d: g.d, r: +(r0 / plan.rEnd).toFixed(2), m: +(r0 / g.minR).toFixed(2), gap: game.wave.on ? Math.round(ball.d - game.wave.d) : -1 }); if (G.finalBroken && gapFinal < 0) gapFinal = game.wave.on ? Math.round(ball.d - game.wave.d) : -1; } return out; };
  game.reset();
  G.state = 'play'; G.paused = false; G.comboCoins = 0; G.cmTier = 0;
  plus.planTo(Math.min(world.genD, world.planEnd || Infinity) - 30);
  const dt = 1 / 60, maxT = opts.maxT || Math.max(120, plan.par * 3);
  let minGap = 1e9, near2 = 0, maxVis = 0, tNear = 0, near6 = 1e9;
  const nearBuf = [];
  for (let k = 0; k < Math.round(maxT / dt) && G.state === 'play'; k++) {
    simNow += 1000 * dt;
    let gdt = dt * G.timeScale;
    if (G.timeScale < 1) G.timeScale = Math.min(1, G.timeScale + dt * 0.5);
    G.hitStopCd -= dt;
    if (G.hitStop > 0) { G.hitStop -= dt; gdt *= 0.05; }
    opts.onFrame?.(game, k);
    game.update(gdt, 0);
    if (ball.d > G.peakD) G.peakD = ball.d;
    plus.update(gdt, ball, G);
    plus.planTo(Math.min(world.genD, world.planEnd || Infinity) - 30);
    ball.tick(dt);
    ball.sync();
    world.update(gdt, ball.d, Math.min(1500, 320 + 9 * ball.r), CFG.viewBehind + 15, ball);   // (main.js cigAhead(): the fog distance grows with the ball, so does what the world builds ahead)
    if (game.wave.on) { minGap = Math.min(minGap, ball.d - game.wave.d); maxVis = Math.max(maxVis, game.wave.vis || 0); }
    if (G.t <= 2 && G.t >= tNear) {   // the opening: something edible within 6 m of the ball, sampled every 0.1 s over the first 2 s
      tNear = G.t + 0.1;
      world.query(ball.x, ball.d, ball.r + 10, nearBuf);   // (6 m from the ball's SURFACE: a house-sized ball is 20 m wide)
      let c = world.pulls.length;   // (props already flying into the ball were edible and in reach: the suction takes them the moment they are)
      for (let i = 0; i < nearBuf.length; i++) { const p = nearBuf[i]; if (p.alive && game._edible(p) && Math.hypot(p.x - ball.x, p.d - ball.d) - ball.r < 6) c++; }
      near2 = Math.max(near2, c); near6 = Math.min(near6, c);
    }
  }
  for (let k = 0; k < 60 * (opts.tail || 0); k++) { game.updateEnd(dt); plus.update(dt, ball, G); world.update(dt, ball.d, 320, CFG.viewBehind + 15, ball); opts.onFrame?.(game, k); }   // (the end animation: a finale runs on into it)
  const end = G.state === 'play' ? 'timeout' : G.cause;
  const out = { n: plan.n, end, win: G.cause === 'win' || !!G.win, t: +game.stats.time.toFixed(1), par: plan.par, d: Math.round(ball.d), length: plan.length, hits: game.stats.hits, bounces: game.stats.bounces, gates: game.stats.gatesBroken, firstHud, rolled, eaten: game.stats.rolls, need: plan.stars[2].kind === 'rolls' ? plan.stars[2].count : 0, minGap: +minGap.toFixed(0), r: +ball.r.toFixed(2), near2, near6, maxVis: +maxVis.toFixed(2), townPct: game.stats.townPct || 0, finalR: G.finalR || ball.r, obs: plus.obs.list.length, obsHits: game.stats.obsHits, hk: game.stats.hk, near: game.stats.nearN, revived: !!G.revived, hitLog, src, gateLog, gapFinal, rCapAt: rCapD ? +(rCapD / plan.length).toFixed(2) : 0, rEnd: plan.rEnd, rCap: plan.rCap, finalBroken: !!G.finalBroken };
  game.dispose?.(); plus.dispose(); world.dispose();
  return out;
}

// warm-up: the first run builds the shared caches (materials, geometries: three's uuids draw Math.random), which shifted the first
// run's dice against every later one in the same process. One throw-away second here makes run 1 = run N = an isolated process.
{ const r = Math.random; let a = 1; Math.random = () => ((a = (a * 16807) % 2147483647) / 2147483647); simMountain(8, { maxT: 1 }); Math.random = r; }

if (process.argv[1] && process.argv[1].endsWith('sim-cig.mjs')) {
  const ns = process.argv.slice(2).map(Number).filter(Boolean);
  for (const n of ns.length ? ns : [19]) {
    const t0 = Date.now();
    console.log(JSON.stringify(simMountain(n, {})), (Date.now() - t0) + 'ms');
  }
}
