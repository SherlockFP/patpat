// YETI'YE BIN (src/runner/yetiride.js), headless on the REAL Runner: 200 duels over 5 seeds with a bot that sometimes mounts, sometimes misses,
// pounds and launches at random; then every exit (restart, death, finish, revive) in the middle of a ride. Usage: node scripts/check-yetiride.mjs  (~1 min)
import v8 from 'node:v8';
import vm from 'node:vm';
import * as THREE from 'three';

// ---------- fake DOM (just enough for runner.js) ----------
const noop2d = () => new Proxy(function () {}, { get: (t, k) => (k === 'width' || k === 'height' ? 256 : noop2d()), apply: () => noop2d(), set: () => true });
class FakeEl {
  constructor(tag) { this.tag = tag; this.style = { cssText: '' }; this.children = []; this.classList = { add() {}, remove() {}, toggle() {}, contains: () => false }; this.dataset = {}; this._text = ''; this.width = 256; this.height = 256; this.isConnected = true; this.alog = []; }
  set innerHTML(h) { this._html = h; this.children = (h.match(/<(div|small|b|i|span)/g) || []).map(() => new FakeEl('x')); }
  get innerHTML() { return this._html || ''; }
  get firstChild() { return this.children[0] || null; }
  get lastChild() { return this.children[this.children.length - 1] || null; }
  set textContent(v) { this._text = String(v); }
  get textContent() { return this._text; }
  appendChild(c) { this.children.push(c); return c; }
  append(...cs) { cs.forEach((c) => this.appendChild(c)); }
  after() {} remove() { this.isConnected = false; } addEventListener() {} removeEventListener() {} setAttribute() {} getAttribute() { return null; }
  querySelector() { return new FakeEl('q'); } querySelectorAll() { return []; } getContext() { return noop2d(); } getAnimations() { return []; }
  animate() { const el = this; return { cancel() { el.alog.push('cancel'); }, play() { el.alog.push('play'); } }; }
  get offsetWidth() { return 1; }
}
globalThis.window = globalThis;
globalThis.addEventListener = () => {}; globalThis.removeEventListener = () => {};
globalThis.document = { body: new FakeEl('body'), head: new FakeEl('head'), documentElement: new FakeEl('html'), createElement: (t) => new FakeEl(t), getElementById: () => null, addEventListener() {} };
globalThis.innerWidth = 390; globalThis.innerHeight = 844;
globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } };
let NOW = 1000;
Object.defineProperty(globalThis, 'performance', { value: { now: () => NOW }, configurable: true, writable: true });

const { Runner } = await import('../src/runner/runner.js');
const { Ball } = await import('../src/ball.js');
const { Fx } = await import('../src/fx.js');
const { Input } = await import('../src/input.js');
const { buildPropLibrary } = await import('../src/props.js');
const { levelById } = await import('../src/campaign.js');

globalThis.requestAnimationFrame = (f) => 0; globalThis.requestAnimationFrame = (f) => 0;
let fails = 0, n = 0;
const ok = (name, c) => { n++; if (!c) { fails++; console.log('FAIL ' + name); } };
const DT = 1 / 60;

v8.setFlagsFromString('--expose-gc'); const gc = vm.runInNewContext('gc'); let made = 0;   // hundreds of whole games are built here: without a nudge node keeps ~5 GB of dropped typed arrays
function make({ seed = 1, level = null, runs = 9, forks = true } = {}) {
  if (++made % 4 === 0) gc();
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 390 / 844, 0.05, 2000);
  camera.userData = {};
  const lib = buildPropLibrary();
  const ball = new Ball(scene, lib, new THREE.MeshBasicMaterial());
  const fx = new Fx(scene, { groundY: () => -1e9, rampAt: () => 0 });
  const L = {}, el = { addEventListener: (t, f) => { (L[t] ||= []).push(f); }, setPointerCapture() {} };
  const input = new Input(el);
  const fire = (type, o) => { for (const f of L[type] || []) f({ type, pointerId: 1, clientX: 0, clientY: 0, ...o }); };
  const log = { ui: [], floats: [] };
  const ui = new Proxy({ runnerPerkPick: null, float: (text, x, y, cls) => log.floats.push([text, cls]), annBusy: () => false },
    { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? (...a) => { log.ui.push([k, ...a]); } : undefined) });
  const quiet = new Proxy({}, { get: () => () => {} });
  const save = new Proxy({ runnerTutDone: () => true, runnerBestDist: () => 0, runnerBest: () => 0, perm: () => ({}), runnerTurnHints: () => 9, selected: () => null, recordRunner: () => 0, recordDailyRunner: () => false, previewRunnerRank: () => 0, spend: () => true, coins: 0 },
    { get: (t, k) => (k in t ? t[k] : () => undefined) });
  const meta = { track() {}, stats: () => ({ runs: 9 }), multiplier: () => 1, crystals: 0, duration: () => 0, missions: () => [], reviveCost: () => 1, spendCrystals: () => true, letterHunt: () => ({}), sleds: () => 0 };
  const ctx = { scene, camera, lib, ball, fx, ui, audio: quiet, platform: { haptic() {} }, save, input, meta, menus: { confetti() {} }, noTut: true, noMut: true, noForks: !forks };
  const runner = new Runner(ctx);
  localStorage.setItem('patpat.rushRuns', String(runs));      // 9 = a veteran: every system on; pass runs: 0 for a new player
  runner.start(seed, level, {});
  const tags = [], orig = runner.skillTag.bind(runner);
  runner.skillTag = (m, s, l, p) => { tags.push({ main: m, sub: s, lvl: l, prio: p }); return orig(m, s, l, p); };
  return { runner, ctx, fire, log, tags };
}
// one frame; `safe` = nothing can hurt or melt the ball (isolates the thing under test)
function step(h, k = 1, safe = true) { for (let i = 0; i < k; i++) { NOW += 1000 * DT; if (safe) { h.runner.invulnT = 1e9; h.runner.meltK = 0; } h.runner.update(DT); } }
function swipe(h, dx, dy = 0) { h.fire('pointerdown', { clientX: 200, clientY: 500 }); NOW += 15; h.fire('pointermove', { clientX: 200 + dx, clientY: 500 + dy }); h.fire('pointerup', { clientX: 200 + dx, clientY: 500 + dy }); }
const goLive = (h) => { while (h.runner.countT > 0) step(h); step(h, 5); };

{ let a = 4242; Math.random = () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296); }      // same dice every time
const { RIDE } = await import('../src/runner/yetiride.js');
const { LANES } = await import('../src/runner/track.js');

/** the third close call of a duel, as bossTick's near miss delivers it */
const duel = (r) => { r.boss = { ph: 'run', t: 0, off: 20, off0: 20, throwT: 9, n: 3, crashes0: r.crashes, yu: 0, dur: 17, stun: false }; r.duelNear = 2; r.duelNearHit(); };
const threats = (r, secs) => { const b = r.b, v = Math.max(b.vs, 20); let n = 0; for (const o of r.obstacles.obs) if (o.alive && o.kind === 'static' && o.s > b.s && o.s < b.s + v * secs) n++; return n; };

let seed0 = 0, q = 7;
const rnd = () => ((q = (q * 1664525 + 1013904223) >>> 0) / 4294967296);
let duels = 0, mounted = 0, missed = 0, launched = 0, pounds = 0, stuck = 0, unfair = 0, badPay = 0, badMiss = 0, noTrack = 0, longest = 0;
for (const seed of [3, 7, 11, 19, 23]) {
  const h = make({ seed, forks: false }), r = h.runner; goLive(h);
  const tracked = []; h.ctx.meta.track = (e, d) => { if (e === 'yeti_ride') tracked.push(d.launch); };
  for (let i = 0; i < 40; i++) {
    for (let k = 0; k < 90; k++) step(h);
    if (r.state !== 'play') { r.start(seed + 100 + i, null, {}); goLive(h); }
    const coins0 = r.coins - 0, t0 = tracked.length, want = rnd() < 0.75, fly = rnd() < 0.6;
    duel(r);
    if (!r.ride.busy) { continue; }      // (a fork / chase right ahead: no ride this time)
    duels++;
    if (r.coins - coins0 !== 200) badPay++;      // the duel's prize as before: 80 for the third close call + 120 for the boss
    let frames = 0, was = null, coinsAtOffer = r.coins, dismount = false;
    while (r.ride.busy && frames < 60 * 20) {
      frames++;
      if (r.ride.ph === 'offer') { const lane = r.ride.lane; if (want) { r.lane = r.laneSnap(LANES[lane] / 2.4); } else r.lane = r.laneSnap(LANES[(lane + 2) % LANES.length] / 2.4); }
      if (r.ride.on && rnd() < 0.01) { if (r.ride.pound()) pounds++; }
      if (r.ride.on && fly && r.ride.green) swipe(h, 0, -45);
      was = r.ride.ph; step(h, 1, false); r.meltK = 0;
    }
    longest = Math.max(longest, frames / 60);
    if (r.ride.busy) stuck++;
    if (was === 'offer') { missed++; if (tracked.length !== t0) badMiss++; }
    else { mounted++; if (tracked.length !== t0 + 1) noTrack++; if (tracked[tracked.length - 1]) launched++; if (r.state === 'play' && threats(r, RIDE.calm - 0.1)) unfair++; }
  }
}
console.log(`duels ${duels}: mounted ${mounted} (launched ${launched}), missed ${missed}, pounds ${pounds}, longest ${longest.toFixed(1)} s`);
ok('at least 180 of the 200 duels offered a ride', duels >= 180);
ok('both outcomes happen', mounted > 80 && missed > 20 && launched > 30 && pounds > 20);
ok('the ride always ends (' + stuck + ' stuck; longest ' + longest.toFixed(1) + ' s)', stuck === 0 && longest <= RIDE.offer + RIDE.secs + RIDE.glide + 1);
ok('no blocker within ' + RIDE.calm + ' s behind the dismount (' + unfair + ')', unfair === 0);
ok('the third close call pays what it always paid (' + badPay + ' off)', badPay === 0);
ok('a miss changes nothing else (no ride event)', badMiss === 0);
ok('a ride is tracked once', noTrack === 0);

// every exit while mounted leaves nothing behind
const mountNow = (h) => { const r = h.runner; goLive(h); for (let k = 0; k < 120; k++) step(h); duel(r); r.ride.lane = 1; r.ride.mount(); step(h, 30); return r; };
const clean = (r) => !r.ride.busy && r.ride.speedK === 1 && r.ride.camK === 1 && r.ride.height() === null && !r.ctx.scene.children.some((c) => c.name === 'ride-ring' || c.name === 'ride-stars');
{ const h = make({ seed: 5, forks: false }), r = mountNow(h), m2 = r.mult; ok('mounted: ball high, score x2, pace +20 %', r.ride.on && r.b.h > 2 && r.ride.speedK === RIDE.speed);
  r.ride.abort(); ok('score x2 ends with the ride', Math.abs(m2 / r.mult - 2) < 0.15); }
{ const h = make({ seed: 5, forks: false }), r = mountNow(h); r.start(6, null, {}); ok('restart mid ride: nothing left over', clean(r) && !r.track.bossHold); step(h, 60); ok('restart mid ride: the ball is on its own again', r.b.h < 1.5); }
{ const h = make({ seed: 5, forks: false }), r = mountNow(h); r.invulnT = 0; r.die('wall'); ok('death mid ride ends it', clean(r)); r.state = 'over'; r.ctx.meta.spendCrystals = () => true; r.revive(); step(h, 60); ok('revive after it: on the snow, no ride', clean(r) && r.state === 'play'); }
{ const h = make({ seed: 5, forks: false }), r = mountNow(h); r.finish(); ok('finish line mid ride ends it', clean(r)); }
{ const h = make({ seed: 5, forks: false }), r = mountNow(h); r.dispose(); ok('quit mid ride: nothing left in the scene', clean(r)); }
{ const h = make({ seed: 5, forks: false }), r = mountNow(h); r.ride.t = RIDE.secs - 0.5; step(h); const s0 = r.score, m = r.mult; ok('launch only on green', r.ride.green && r.ride.launch() && r.score - s0 >= RIDE.launchPts * m * 0.99); step(h, Math.ceil(RIDE.glide * 60) + 5); for (let k = 0; k < 90 && r.ride.busy; k++) step(h); ok('the glide lands (h ' + r.b.h.toFixed(2) + ', gap ' + r.gap.toFixed(1) + ', ' + r.ride.ph + ')', !r.ride.busy && r.ride.height() === null && r.b.h < 1.6 && r.gap <= 16 && r.gap >= RIDE.gap); }

console.log(`check-yetiride: ${n - fails}/${n} ok`);
process.exit(fails ? 1 : 0);
