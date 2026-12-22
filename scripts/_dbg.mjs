// Headless run of the REAL Runner (track, obstacles, ball, fx, input) in node with a fake DOM / UI / audio / save: no browser.
// Drives scripted play and asserts the Rush "feel" layer: junction turn timing tiers + the 120 ms swipe buffer, near-miss streak
// callouts, combo -> FLOW STATE, rope / countdown input buffers, gap clearance, stomp / smash feedback, the death card naming what
// hit you, tap-to-skip, revive, and a short fuzz run (random swipes, deaths, retries) that must not throw or produce NaN.
// Usage: node scripts/check-feel-sim.mjs        (a few seconds per scenario)
import v8 from 'node:v8';
import vm from 'node:vm';
import * as THREE from 'three';
import { existsSync } from 'node:fs';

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

const { Runner } = await import('/home/user/wt8-rushworld/src/runner/runner.js');
const { Ball } = await import('/home/user/wt8-rushworld/src/ball.js');
const { Fx } = await import('/home/user/wt8-rushworld/src/fx.js');
const { Input } = await import('/home/user/wt8-rushworld/src/input.js');
const { buildPropLibrary } = await import('/home/user/wt8-rushworld/src/props.js');
const { levelById } = await import('/home/user/wt8-rushworld/src/campaign.js');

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
// lay the road out to `to` metres. YOL AYRIMI stops the generator until somebody chooses: this drives down the tour's own road (the chapter that was planned here), so the content checks see the whole tour
const far = (r, to) => { for (let i = 0; i < 400 && r.track.genEnd < to; i++) { r.track.ensure(to); const g = r.track.held && r.track.held.fork; if (g) r.chooseRoad(Math.max(0, g.fork.opts.findIndex((o) => o.oi === g.n)), true); } };
// every obstacle row of the first `to` metres; what lies behind is trimmed as in a real run (all at once the instance pools run dry and rows go missing)
const rowsTo = (r, to) => { const O = r.obstacles, out = O.rowsLog.slice(), push = O.rowsLog.push.bind(O.rowsLog); O.rowsLog.push = (x) => { out.push(x); return push(x); }; for (let e = 320; e < to; e += 200) { far(r, e); O.trim(e - 700); r.track.trim(e - 700); } delete O.rowsLog.push; return out.sort((a, b) => a.s - b.s); };
const goLive = (h) => { while (h.runner.countT > 0) step(h); step(h, 5); };


for (const id of [37,43,47,67]) { const L = levelById(id), r = make({ level: L, seed: 7 }).runner; const rl = rowsTo(r, 900); const c={}; for (const x of rl) c[x.pat]=(c[x.pat]||0)+1; console.log(id, JSON.stringify(c), !!r.track.level, JSON.stringify(r.track.level?.rule), r.obstacles.obs.map(o=>o.kind).filter(k=>['awning','door','organ'].includes(k)).length); }
process.exit(0);
