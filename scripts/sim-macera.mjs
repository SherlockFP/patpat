// A headless bot plays the REAL Runner on MACERA levels (fake DOM, real input swipes). It reads what a player sees (obstacles,
// holes, corners, boss attacks) with a reaction delay and a slip rate, so level difficulty can be compared and tuned.
// Usage: node scripts/sim-macera.mjs [--levels 1-10,42] [--players skilled,normal,beginner] [--seeds 3] [--jobs 3] [--json out.json]
import { fork } from 'node:child_process';
import fs from 'node:fs';
import v8 from 'node:v8';
import vm from 'node:vm';

export const PLAYERS = { skilled: { delay: 0.18, slip: 0.02 }, normal: { delay: 0.30, slip: 0.08 }, beginner: { delay: 0.45, slip: 0.18 } };
const DT = 1 / 30;

// ---------- the game, headless ----------
let G = null;
async function boot() {
  if (G) return G;
  const noop2d = () => new Proxy(function () {}, { get: (t, k) => (k === 'width' || k === 'height' ? 256 : noop2d()), apply: () => noop2d(), set: () => true });
  class FakeEl {
    constructor() { this.style = { cssText: '' }; this.children = []; this.classList = { add() {}, remove() {}, toggle() {}, contains: () => false }; this.dataset = {}; this.width = this.height = 256; this.isConnected = true; this.textContent = ''; }
    set innerHTML(h) { this.children = (h.match(/<(div|small|b|i|span|em)/g) || []).map(() => new FakeEl()); }
    get firstChild() { return this.children[0] || null; } get lastChild() { return this.children[this.children.length - 1] || null; }
    appendChild(c) { this.children.push(c); return c; } append(...c) { this.children.push(...c); } after() {} remove() {} addEventListener() {} removeEventListener() {} setAttribute() {} getAttribute() { return null; }
    querySelector() { return new FakeEl(); } querySelectorAll() { return []; } getContext() { return noop2d(); } getAnimations() { return []; } animate() { return { cancel() {}, play() {} }; } get offsetWidth() { return 1; }
  }
  globalThis.window = globalThis;
  globalThis.addEventListener = () => {}; globalThis.removeEventListener = () => {};
  globalThis.document = { body: new FakeEl(), head: new FakeEl(), documentElement: new FakeEl(), createElement: () => new FakeEl(), getElementById: () => null, addEventListener() {} };
  globalThis.innerWidth = 390; globalThis.innerHeight = 844;
  const mem = {};
  globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem(k, v) { mem[k] = String(v); }, removeItem(k) { delete mem[k]; } };
  const clock = { now: 1000 };
  Object.defineProperty(globalThis, 'performance', { value: { now: () => clock.now }, configurable: true, writable: true });
  globalThis.requestAnimationFrame = () => 0;
  const ROOT = new URL('../', import.meta.url), realFetch = globalThis.fetch;
  globalThis.fetch = async (u) => (String(u).includes('models/') ? new Response(fs.readFileSync(new URL('public/models/' + String(u).replace(/^.*models\//, ''), ROOT))) : realFetch(u));
  console.warn = () => {};      // (textures and audio files are not there in node)
  const THREE = await import('three');
  const [{ Runner, RCFG }, { Ball }, { Fx }, { Input }, { buildPropLibrary }, C, { LANES }] = await Promise.all([
    import('../src/runner/runner.js'), import('../src/ball.js'), import('../src/fx.js'), import('../src/input.js'),
    import('../src/props.js'), import('../src/campaign.js'), import('../src/runner/track.js')]);
  await import('../src/runner/bosses.js');
  v8.setFlagsFromString('--expose-gc');
  G = { THREE, Runner, RCFG, Ball, Fx, Input, lib: buildPropLibrary(), C, LANES, clock, gc: vm.runInNewContext('gc'), made: 0 };
  return G;
}

function make(level) {
  const { THREE, Runner, Ball, Fx, Input, lib } = G;
  if (++G.made % 4 === 0) G.gc();
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 390 / 844, 0.05, 2000);
  camera.userData = {};
  const ball = new Ball(scene, lib, new THREE.MeshBasicMaterial());
  const fx = new Fx(scene, { groundY: () => -1e9, rampAt: () => 0 });
  const L = {}, input = new Input({ addEventListener: (t, f) => { (L[t] ||= []).push(f); }, setPointerCapture() {} });
  const fire = (type, x, y) => { for (const f of L[type] || []) f({ type, pointerId: 1, clientX: x, clientY: y }); };
  const quiet = new Proxy({}, { get: (t, k) => (k === 'then' ? undefined : () => {}) });
  const ui = new Proxy({ runnerPerkPick: null, annBusy: () => false }, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? () => {} : undefined) });
  const save = new Proxy({ runnerTutDone: () => true, runnerBestDist: () => 0, runnerBest: () => 0, perm: () => ({}), runnerTurnHints: () => 9, selected: () => null, spend: () => true, coins: 0 }, { get: (t, k) => (k in t ? t[k] : () => undefined) });
  const meta = { track() {}, stats: () => ({ runs: 9 }), multiplier: () => 1, crystals: 0, duration: () => 0, missions: () => [], reviveCost: () => 1, spendCrystals: () => true, letterHunt: () => ({}), sleds: () => 0 };
  const runner = new Runner({ scene, camera, lib, ball, fx, ui, audio: quiet, platform: { haptic() {} }, save, input, meta, menus: { confetti() {} }, noTut: true, noMut: true, noForks: true });
  localStorage.setItem('patpat.rushRuns', '9');
  runner.start(level.seed, level, {});
  const sent = [];
  const swipe = (dx, dy) => { sent.push([runner.b.s, dx, dy]); fire('pointerdown', 200, 500); G.clock.now += 1; fire('pointermove', 200 + dx, 500 + dy); fire('pointerup', 200 + dx, 500 + dy); };
  return { runner, scene, swipe, sent };
}

// ---------- the player ----------
const rand = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };

/** what stands ahead: { s, v (closing m/s beyond the ball's), lo, hi (u it covers), act: 'go' (change lane) | 'jump' | 'duck' | 'any' (jump or lane) } */
function hazards(r, out) {
  const { LANES } = G, O = r.obstacles, b = r.b, far = b.s + b.vs * 2.2;
  const add = (key, s, lo, hi, act, v = 0, len = 0) => { if (s + len > b.s - 0.3 && s < far + v * 2) out.push({ key, s, lo, hi, act, v, len }); };
  const lanesOf = (key, s, mask, act, v = 0, len = 0) => { for (let l = 0; l < LANES.length; l++) if ((mask >> l) & 1) add(key, s, LANES[l] - 1.1, LANES[l] + 1.1, act, v, len); };
  for (const o of O.obs) {
    if (!o.alive || o.s > far + 80 || o.s < b.s - 90) continue;
    const u = o.cu ?? o.u, s = o.cs ?? o.s;
    switch (o.kind) {
      case 'static': { if (!o.tough && !o.lethal) break; const hu = o.shape === 'cyl' ? o.rad : o.hu, hs = o.shape === 'cyl' ? o.rad : o.hs; add(o, o.s - hs, o.u - hu, o.u + hu, o.ht <= 1.25 ? 'any' : 'go', 0, 2 * hs); break; }
      case 'moving': add(o, s - (o.hs || 0.5), u - (o.hu || o.rad || 0.5) - 0.2, u + (o.hu || o.rad || 0.5) + 0.2, (o.ht || 2) <= 1.25 ? 'any' : 'go', 0, 1); break;
      case 'oncoming': if (o.state === 1 || s - o.L / 2 < far + 40) add(o, s - o.L / 2, o.u - 1.05, o.u + 1.05, 'go', o.vt || 12, o.L); break;
      case 'overhead': add(o, o.s, o.uMin, o.uMax, 'duck'); break;
      case 'icegate': add(o, o.s, o.u0, o.u1, 'duck'); break;
      case 'plow': add(o, o.s, o.u0 - 0.6, o.u0 + o.L * Math.abs(Math.cos(o.th || 0)) , 'jump'); break;
      case 'swing': add(o, o.s - 0.6, (o.hu || 0) - 1.3, (o.hu || 0) + 1.3, 'go', 0, 1.2); break;
      case 'slidewall': { const tc = (o.s - b.s) / Math.max(6, b.vs), c = tc < 3.2 ? LANES[o.pat[o.pat.length > 1 ? 1 : 0]] : o.gc; add(o, o.s - 0.45, -4.7, c - 1.4, 'go'); add(o, o.s - 0.45, c + 1.4, 4.7, 'go'); break; }
      case 'laser':
        if (o.variant === 'low' || o.variant === 'rotating') add(o, o.s, -4.7, 4.7, 'jump');
        else if (o.variant === 'high') add(o, o.s, -4.7, 4.7, 'duck');
        else if (o.variant === 'curtain') add(o, o.s, o.uMin, o.uMax, 'go');
        else if (o.lane) for (let l = 0; l < o.lane.length; l++) if (l !== o.nextOff) add(o, o.s, LANES[l] - 1.1, LANES[l] + 1.1, 'go');
        break;
      case 'missile': if (o.state === 1) add(o, s - 1.3, o.u - 0.6, o.u + 0.6, 'go', o.vm, 2.6); break;
      case 'turret': for (const q of o.slots) if (q.on) add(q, q.cs - 0.5, LANES[o.lane] - 0.7, LANES[o.lane] + 0.7, 'any', o.vm, 1); break;
      case 'door': lanesOf(o, o.s - 0.4, o.lanes, 'go'); break;
      case 'organ': lanesOf(o, o.s - 0.7, o.up, 'go', 0, 1.4); break;
      case 'snowball': if (o.state === 1 && !o.done) add(o, o.cS, o.u - 1.05, o.u + 1.05, 'go'); break;
      case 'melt': break;
    }
  }
  for (const q of O.dyn) add(q, (q.phase === 0 ? q.sLand : q.s) - 1, q.u - 1.1, q.u + 1.1, 'go', q.phase === 0 ? 0 : q.vr, 2);
  for (const c of O.critters.live) if (c.on && !(c.dyingT >= 0)) add(c, c.s - 0.4, (c.cu ?? c.u) - 0.8, (c.cu ?? c.u) + 0.8, 'jump', 0, 0.8);
}

/** first hole on the line u within `dist`: metres to its near edge and its length, or null */
function hole(r, u, dist) {
  const b = r.b, O = r.obstacles;
  const gone = (s) => r.groundAt(s, u) === -Infinity && !((O.platformAt?.(s, u) ?? -Infinity) > -Infinity);
  for (let d = 0.3; d < dist; d += 0.6) if (gone(b.s + d)) { let e = d; while (e < d + 30 && gone(b.s + e)) e += 0.6; return { d, len: e - d }; }
  return null;
}

/** broken ice tiles ahead on a lane */
function cracked(r, u, dist) {
  for (const o of r.obstacles.obs) {
    if (o.kind !== 'icebridge' || !o.alive) continue;
    const ice = o.piece.ice, col = u < -1.2 ? 0 : u > 1.2 ? 2 : 1;
    for (let d = 0; d < dist; d += ice.rowLen) { const row = Math.floor((r.b.s + d - ice.s0b) / ice.rowLen); if (row >= 0 && row < ice.n && ice.state[row * 3 + col]) return Math.max(0, d); }
  }
  return -1;
}

const FLAKE_W = { flake: 1, snow: 2 };
function player(p, seed) {
  const R = rand(seed), seen = new Map(), slips = new Map(), jit = new Map();
  let t = 0, nextLane = 0, lastJump = -9, lastDuck = -9, turned = null, want = 0, wantAt = -1;
  const gauss = () => (R() + R() + R() - 1.5) * 1.15;
  // one slip roll per row of things (the same 3 m of road): the player simply does not register it
  const slipped = (s) => { const k = typeof s === 'number' ? Math.round(s / 3) : s;      // (a moving thing is its own roll: one slip must not blind him to every train of a lane)
  let v = slips.get(k); if (v === undefined) slips.set(k, v = R() < p.slip); return v; };
  const timing = (s) => { const k = Math.round(s / 3); let v = jit.get(k); if (v === undefined) jit.set(k, v = gauss() * p.delay * 0.25); return v; };
  return (h, dt) => {
    const r = h.runner, b = r.b, tr = r.track;
    t += dt;
    if (r.countT > 0 || r.state !== 'play') return;
    const J = r.jnJ;
    if (J && r.jnOpen && !r.jnDone) {
      if (turned !== r.jnId) { turned = r.jnId; wantAt = t + p.delay + Math.abs(gauss()) * 0.1; want = R() < p.slip * 0.5 ? 0 : J.dir; }
      if (want && t >= wantAt) { h.swipe(want * 40, 0); want = 0; }
      return;
    }
    if (r.lb && r.lb.ready) return bossMove(h, p, slipped, timing, dt);
    const hz = [];
    hazards(r, hz);
    const vis = hz.filter((q) => {
      let at = seen.get(q.key);
      if (at === undefined) seen.set(q.key, at = t);
      return t - at >= p.delay && !slipped(q.v ? q.key : q.s);
    });
    const vs = Math.max(8, b.vs), m = r.laneMax(), W = G.RCFG.laneW;
    const cur = r.lane;
    const tta = (q) => (q.s - b.s) / (vs + q.v);
    const cost = [];
    for (let l = -m; l <= m; l++) {
      const u = l * W;
      let c = Math.abs(l - cur) * 0.6;
      if (r.level.goals[2].kind === 'stomps') for (const k of r.obstacles.critters.live) if (k.on && !(k.dyingT >= 0) && k.s > b.s + 2 && k.s < b.s + vs && Math.abs((k.cu ?? k.u) - u) < 0.9) c -= 25;      // (a player after the stomp star goes for them)
      for (const q of vis) {
        if (u < q.lo - 0.35 || u > q.hi + 0.35) continue;
        const tc = Math.max(0, tta(q));
        if (tc > 1.8 || q.s + q.len < b.s) continue;
        c += (q.act === 'go' ? 1000 : q.act === 'any' ? 25 : 8) / (0.25 + tc);
      }
      const ho = hole(r, u, vs * 1.2);
      if (l !== cur && ho && ho.d < 0.5 && r.groundAt(b.s + 0.3, cur * W) !== -Infinity) c += 9000;      // no road beside: the edge is in plain sight (narrow bridge)
      if (ho && ho.len > vs * 0.55) c += 2000 / (0.3 + ho.d / vs); else if (ho) c += 6;
      const cr = cracked(r, u, vs * 0.9);
      if (cr >= 0) c += 600 / (0.3 + cr / vs);
      for (const k of r.obstacles.picks) {
        const d = k.s - b.s;
        if (k.alive && d > 1 && d < vs * 0.9 && Math.abs(k.u - u) < 1) c -= (k.kind === 'snow' && r.tier === 0 ? 10 : FLAKE_W[k.kind] || (k.kind in r.obstacles.powerW ? 12 : 0)) * 0.35;      // ("ERİYORSUN!": a small ball goes for snow)
      }
      // getting there must not cross something that is about to be level with the ball
      if (l !== cur) for (const q of vis) if (q.act === 'go' && u * 0 === 0) { const step = (cur + Math.sign(l - cur)) * W; if (step >= q.lo - 0.35 && step <= q.hi + 0.35 && tta(q) < 0.55 && q.s + q.len > b.s - 0.5) c += 900; }      // (nobody steps across the nose of something about to arrive)
      cost[l + m] = c;
    }
    let best = cur;
    for (let l = -m; l <= m; l++) if (cost[l + m] < cost[best + m] - 0.3) best = l;
    if (best !== cur && t >= nextLane) {
      const inv = r.chaseK > 0.5 || r.mutInv ? -1 : 1;
      const over = hole(r, (cur + Math.sign(best - cur)) * W, vs * 0.3);      // a gap between him and that lane: hop across it
      if (over && over.len > 3 && r.grounded) { h.swipe(0, -40); lastJump = t; }
      h.swipe(Math.sign(best - cur) * inv * 40, 0); nextLane = t + 0.12 + p.delay * 0.3;
    }
    const u = r.lane * W;
    let jump = false, duck = false;
    for (const q of vis) {
      if (q.act === 'go' || q.s + q.len < b.s) continue;
      if (b.u < q.lo - 0.3 && u < q.lo - 0.3 || b.u > q.hi + 0.3 && u > q.hi + 0.3) continue;
      const tc = tta(q) + timing(q.s);
      if (q.act === 'duck') { if (tc < 0.32 && tc > -0.1) duck = true; } else if (tc < 0.28 && tc > -0.1) jump = true;
    }
    const ho = hole(r, b.u, vs * 0.6);
    if (ho && r.grounded && !slipped(b.s + ho.d) && ho.d / vs + timing(b.s + ho.d) < 0.14 && !(r.lastSlope > 0.08)) jump = true;
    if (jump && r.grounded && !r.zip && t - lastJump > 0.3) { h.swipe(0, -40); lastJump = t; }
    else if (duck && r.grounded && r.duckT <= 0.1 && t - lastDuck > 0.3) { h.swipe(0, 40); lastDuck = t; }
  };
}

/** a boss fight (check-bosses' answering bot, with this player's delay, slips and timing) */
const bossSeen = new WeakMap();
function bossMove(h, p, slipped, timing, dt) {
  const r = h.runner, f = r.lb, b = r.b, LANES = G.LANES;
  for (const q of f.haz) if (!bossSeen.has(q)) bossSeen.set(q, { at: f.time, slip: slipped(f.time * 97 + q.lane) });
  const near = f.haz.filter((q) => !q.hit && !bossSeen.get(q).slip && f.time - bossSeen.get(q).at >= p.delay && q.rel < q.v * 0.7 + 1 && q.rel > -1);
  const first = Math.min(...near.filter((q) => q.lane >= 0).map((q) => q.rel));
  const bad = new Set(near.filter((q) => q.lane >= 0 && q.rel < first + 8).map((q) => q.lane));
  let u = b.u, jump = near.some((q) => q.lane < 0 && q.rel < q.v * (0.25 - timing(f.time * 31))), duck = false, slam = false;
  if (bad.size) u = LANES[[0, 1, 2].filter((l) => !bad.has(l)).sort((a, c) => Math.abs(LANES[a] - b.u) - Math.abs(LANES[c] - b.u))[0] ?? 1];
  if (f.state === 'tired' && f.t > p.delay) {
    const late = timing(f.wave * 13 + f.hits + f.misses * 7 + f.hp * 101) * 8;
    if (f.def.aim) u = f.def.aim(f);
    else {
      u = f.def.hit ? f.aim ?? f.u : f.u;
      if (f.def.counter === 'duck' && f.rel < 2.8 + late) duck = true;
      if (f.def.counter === 'stomp' && f.rel < 4.5 + late) jump = true;
      if (f.def.counter === 'slam') { if (f.rel < 7 + late && f.rel > 2) jump = true; if (!r.grounded && b.vh < 2) slam = true; }
    }
  }
  const W = G.RCFG.laneW, lane = Math.round(u / W);
  h.lt = (h.lt || 0) - dt;
  if (lane !== r.lane && h.lt <= 0) { h.swipe(Math.sign(lane - r.lane) * 40, 0); h.lt = 0.14; }
  if (jump && r.grounded) h.swipe(0, -40);
  else if (slam && r.diveT <= 0) h.swipe(0, 40);
  else if (duck && r.grounded && r.duckT <= 0.1) h.swipe(0, 40);
}

/** one attempt at a level */
export { hazards, hole };
export async function play(id, who, seed, maxT = 400, probe) {
  await boot();
  const lv = G.C.levelById(id), h = make(lv), r = h.runner, act = player(PLAYERS[who], seed * 7919 + id);
  const hits = [];
  const hurt = r.hurt.bind(r);
  r.hurt = (e) => { hits.push([Math.round(r.b.s), r.obstacles.kindOf?.(e.id) ?? (e.boulder ? 'boulder' : e.color)]); return hurt(e); };
  const real = Math.random, R = rand(seed * 31 + id);
  Math.random = R;
  let t = 0;
  try {
    for (; t < maxT && (r.state === 'play'); t += DT) {
      G.clock.now += 1000 * DT;
      act(h, DT);
      r.update(DT);
      probe?.(h, t);
      if (r.lb && !r.lb.ready) for (let i = 0; i < 50 && !r.lb.ready; i++) await new Promise((res) => setImmediate(res));
      else if (r.bossLv && !r.lb) await new Promise((res) => setTimeout(res, 2));
    }
  } finally { Math.random = real; }
  const st = r.levelStats(), win = r.state === 'finished';
  const out = { id, who, seed, win, t: +t.toFixed(1), at: Math.round(r.b.s), cause: win ? '' : r.state === 'play' ? 'timeout' : r.cause, early: !win && r.state !== 'play' && t <= 10, hits: hits.length, stars: G.C.evalGoals(lv, st).map(Number) };
  r.dispose?.();
  return out;
}

// ---------- the table ----------
export async function runAll({ ids, players, seeds, jobs, maxT }) {
  const tasks = [];
  for (const id of ids) for (const who of players) for (let s = 1; s <= seeds; s++) tasks.push([id, who, s, maxT || 400]);
  const res = [];
  let next = 0;
  await Promise.all(Array.from({ length: jobs }, () => new Promise((done, fail) => {
    const w = fork(new URL(import.meta.url), ['--worker'], { stdio: ['ignore', 'ignore', 'inherit', 'ipc'] });
    const feed = () => { if (next < tasks.length) w.send(tasks[next++]); else w.disconnect(); };
    w.on('message', (m) => { if (m !== 'up') res.push(m); feed(); });
    w.on('exit', (c) => (c ? fail(new Error('worker ' + c)) : done()));
  })));
  return res;
}

export function summary(res) {
  const by = new Map();
  for (const x of res) { const k = x.id; if (!by.has(k)) by.set(k, {}); (by.get(k)[x.who] ||= []).push(x); }
  return [...by.keys()].sort((a, b) => a - b).map((id) => {
    const row = { id };
    for (const [who, a] of Object.entries(by.get(id))) {
      const n = a.length, pct = (f) => Math.round((100 * a.filter(f).length) / n), dead = a.filter((x) => !x.win);
      row[who] = { win: pct((x) => x.win), stars: [0, 1, 2].map((i) => pct((x) => x.stars[i])), deaths: dead.map((x) => x.cause + '@' + x.at), hits: +(a.reduce((q, x) => q + x.hits, 0) / n).toFixed(1), t: Math.round(a.reduce((q, x) => q + x.t, 0) / n) };
    }
    return row;
  });
}

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
export const range = (s) => s.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; });

if (process.argv.includes('--worker')) {
  process.on('message', async (m) => process.send(await play(...m)));
  process.send('up');
} else if (process.argv[1]?.endsWith('sim-macera.mjs')) {
  const t0 = Date.now();
  const res = await runAll({ ids: range(arg('levels', '1-106')), players: arg('players', 'skilled,normal,beginner').split(','), seeds: +arg('seeds', 3), jobs: +arg('jobs', 3) });
  const rows = summary(res);
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(rows));
  for (const r of rows) console.log(String(r.id).padStart(3), Object.keys(PLAYERS).filter((w) => r[w]).map((w) => `${w[0]} ${String(r[w].win).padStart(3)}% h${r[w].hits} *${r[w].stars.join('/')} ${r[w].t}s ${r[w].deaths.slice(0, 3).join(' ')}`).join(' | '));
  console.log(`${res.length} runs in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
