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
// lay the road out to `to` metres. YOL AYRIMI stops the generator until somebody chooses: this drives down the tour's own road (the chapter that was planned here), so the content checks see the whole tour
const far = (r, to) => { for (let i = 0; i < 400 && r.track.genEnd < to; i++) { r.track.ensure(to); const g = r.track.held && r.track.held.fork; if (g) r.chooseRoad(Math.max(0, g.fork.opts.findIndex((o) => o.oi === g.n)), true); } };
// every obstacle row of the first `to` metres; what lies behind is trimmed as in a real run (all at once the instance pools run dry and rows go missing)
const rowsTo = (r, to) => { const O = r.obstacles, out = O.rowsLog.slice(), push = O.rowsLog.push.bind(O.rowsLog); O.rowsLog.push = (x) => { out.push(x); return push(x); }; for (let e = 320; e < to; e += 200) { far(r, e); O.trim(e - 700); r.track.trim(e - 700); } delete O.rowsLog.push; return out.sort((a, b) => a.s - b.s); };
const goLive = (h) => { while (h.runner.countT > 0) step(h); step(h, 5); };

// ---------- PACE, SPRINT, YOL AYRIMI, RETRY (the feel package) ----------
{
  const { speedAt, rushSpeedAt } = await import('../src/runner/runner.js'), { pickMiss } = await import('../src/runner/goals.js');
  const near = (a, b) => Math.abs(a - b) < 0.05;
  let mono = true; for (let x = 0; x < 9000; x += 10) if (rushSpeedAt(x + 10) < rushSpeedAt(x) || rushSpeedAt(x + 100) - rushSpeedAt(x) > 1.2) mono = false;
  ok('pace: one smooth curve: 18 m/s at the start, about 22 at 500 m, 26 at 1200 m, 38 at the very most, never a step', near(rushSpeedAt(0), 18) && Math.abs(rushSpeedAt(500) - 21.8) < 0.3 && Math.abs(rushSpeedAt(1200) - 25.9) < 0.3 && rushSpeedAt(40000) <= 38 && mono);
  const first = make({ seed: 4, runs: 1 }).runner, vet = make({ seed: 4 }).runner, camp = make({ level: levelById(5) }).runner;
  ok('the first two runs and Macera keep the old pace and meet no fork', first.spd === speedAt && !first.chapters.o.fork && camp.spd === speedAt && vet.spd === rushSpeedAt);

  // fairness: seconds between two rows at the design pace, per 600 m layer, old pace vs new pace
  const gaps = (runs) => { const B = []; for (let seed = 1; seed <= 9; seed++) { localStorage.removeItem('patpat.chapSeen'); const r = make({ seed, runs }).runner, rl = rowsTo(r, 4900); for (let i = 1; i < rl.length; i++) (B[Math.floor(rl[i].s / 600)] ||= []).push((rl[i].s - rl[i - 1].s) / r.spd(rl[i].s)); } return B.slice(0, 8).map((a) => a.sort((x, y) => x - y)); };
  const o = gaps(1), f = gaps(9), p05 = (a) => a[Math.floor(0.05 * (a.length - 1))], bad = [];
  for (let i = 0; i < 8; i++) if (!(p05(f[i]) >= Math.min(0.75, 0.97 * p05(o[i]))) || f[i][0] < 0.6) bad.push(i * 600);
  console.log('reaction time, tightest 5 % of rows per 600 m layer (s): old ' + o.map((a) => p05(a).toFixed(2)).join(' ') + ' | new ' + f.map((a) => p05(a).toFixed(2)).join(' '));
  ok('reaction time per row: the fast pace is as roomy as the old one, or still 0.75 s, in every layer' + (bad.length ? ' (worse at ' + bad.join(', ') + ' m)' : ''), !bad.length);

  // forks: the same seed offers the same roads; a place never seen by 1,500 m; nothing to dodge in the first 2 s behind the corner; both roads differ
  const roads = (seed, side, seen) => { localStorage.setItem('patpat.chapSeen', JSON.stringify(seen)); const r = make({ seed }).runner, out = []; for (let e = 320; e < 5200; e += 200) { for (let i = 0; i < 40 && r.track.genEnd < e; i++) { r.track.ensure(e); const g = r.track.held && r.track.held.fork; if (g) { out.push({ s: g.s1, o: g.fork.opts.map((x) => x.id + ':' + x.pay), fresh: g.fork.opts.some((x) => x.isNew), calm: g.fork.calm, wild: g.fork.opts.map((x) => x.wild) }); r.chooseRoad(side < 0 ? g.fork.calm : side, true); } } } return { r, out }; };
  const some = ['yamac', 'orman', 'sakura', 'tunel', 'volkan', 'ray', 'cig', 'duello', 'ekspres', 'halka'];
  let late = 0, same = 0, tight = 0, nF = 0, twin = 0, calmOk = true;
  for (let seed = 1; seed <= 10; seed++) {
    const a = roads(seed, seed & 1, some), b = roads(seed, seed & 1, some);
    if (JSON.stringify(a.out) === JSON.stringify(b.out)) same++;
    if (!a.out.some((x) => x.s < 1500 && x.fresh)) late++;
    localStorage.setItem('patpat.chapSeen', JSON.stringify(some)); const r = make({ seed }).runner, rows = rowsTo(r, 5000), P = r.chapters.segs.filter((c) => c.fork && c.fork.pick >= 0);
    for (const c of P) { nF++; const v = 1.1 * r.spd(c.s1); if (rows.some((w) => w.s > c.s0 && w.s < c.s1 + 2 * v)) tight++; }
    for (const x of a.out) { if (x.o[0].split(':')[0] === x.o[1].split(':')[0]) twin++; if (x.wild[x.calm] > x.wild[1 - x.calm] || !x.o[x.calm].endsWith(':snow')) calmOk = false; }
  }
  ok('same seed, same memory, same choices = the same forks', same === 10);
  ok('a place never seen is offered within the first 1,500 m on every seed', late === 0);
  ok('no row on the approach nor within 2 s behind the corner (' + tight + ' of ' + nF + ' forks)', nF > 30 && tight === 0);
  ok('the two roads are two places, the calmer one is the one that pays snow', twin === 0 && calmOk);
  localStorage.removeItem('patpat.chapSeen');

  // playing one: a swipe takes that side, no swipe takes the calm one; the sprint behind it is +18 % and clear of rows
  for (const mode of ['left', 'right', 'none']) {
    const h = make({ seed: 12 }), r = h.runner; goLive(h);
    let k = 0; while (!r._fkOpen && k++ < 5000) step(h);
    const calm = r.track.held.fork.fork.calm, s1 = r.track.held.s1, lead = (s1 - r.b.s) / r.b.vs, seg = r.track.held.fork;
    if (mode !== 'none') { swipe(h, mode === 'left' ? -40 : 40); const l0 = r.lane; step(h); ok(`fork: a swipe ${mode} takes that road in the same frame and is no lane change`, seg.fork.pick === (mode === 'left' ? 0 : 1) && r.lane === l0); }
    k = 0; while (r.b.s < s1 + 30 && k++ < 600) step(h);
    if (mode === 'none') { ok('fork: nobody swiped = the calmer road, no barrier, no crash', seg.fork.pick === calm && r.state === 'play' && r.crashes === 0); ok('the choice stays open for ~2 s (' + lead.toFixed(1) + ' s)', lead > 1.6 && lead < 3); }
    const c = r.chapters.at(r.b.s), sp = c.sp;
    if (sp) { let top = 0; k = 0; while (r.b.s < sp[1] && k++ < 900) { r.mom = 0; r.blastT = 0; r.dashT = 0; step(h); top = Math.max(top, r.topV / (r.spd(r.b.s) * (1 + r.tier * 0.025) * r.chapSpd)); }
      const t = (sp[1] - sp[0]) / r.b.vs; k = 0; while (r.b.s < c.r0 + 30 && k++ < 300) step(h);
      ok(`sprint: +18 % pace (x${top.toFixed(2)}) for about 4 s (${t.toFixed(1)}), then it eases off`, top > 1.15 && top < 1.2 && t > 3 && t < 5 && r.sprK < 0.35); }
  }

  // the nearest miss: smallest missing share, never the same kind three times in a row
  const C = [{ kind: 'rec', missing: 5, frac: 0.97 }, { kind: 'rival', missing: 90, frac: 0.8 }, { kind: 'mission', missing: 1, frac: 0.5 }, { kind: 'x', missing: 0, frac: 1 }];
  ok('nearest miss: the smallest missing share wins, a third time in a row the next one speaks, alone it may repeat', pickMiss(C, []).kind === 'rec' && pickMiss(C, ['rec', 'x']).kind === 'rec' && pickMiss(C, ['rec', 'rec']).kind === 'rival' && pickMiss([C[0]], ['rec', 'rec']).kind === 'rec' && pickMiss([], []) === null);

  // RETRY: 20 restarts from every kind of moment leave nothing behind
  const h = make({ seed: 70 }), r = h.runner; let kids = 0, dirty = [];
  for (let i = 0; i < 20; i++) {
    r.start(70 + i, null, { retry: true });
    if (r.countT !== 0 || r.sprK || r.recK || r.recT || r.route.length > 1 || r.forkS !== -1 || r._fkOpen || r._fkEl || r.payK !== 1 || r.b.vs < r.spd(0) || r.state !== 'play' || r.hitStop || r.warpT) dirty.push(i);
    step(h); const n = h.ctx.scene.children.length; if (i === 1) kids = n; else if (i > 1 && n > kids + 1) dirty.push('scene ' + i + ': ' + n + ' > ' + kids);
    const stop = [30, 400, 1100, 1300, 1500][i % 5]; for (let q = 0; q < stop && !(i % 5 === 2 && r._fkOpen) && !(i % 5 === 3 && r.sprK > 0.5); q++) step(h);
    if (i % 2) { r.invulnT = 0; r.die('wall'); for (let q = 0; q < 40; q++) step(h, 1, false); if (r.state !== 'over') dirty.push('result ' + i); }
  }
  ok('20 restarts (mid-fork, mid-sprint, from the result) start clean' + (dirty.length ? ': ' + dirty.join(', ') : ''), !dirty.length);
  const res = h.log.ui.filter((x) => x[0] === 'showRunnerResult').pop();
  ok('the result carries the route and one nearest miss', !!res && Array.isArray(res[1].route) && res[1].route.length >= 1 && !!res[1].nearest && res[1].nearest.missing > 0 && res[1].nearest.frac >= 0 && res[1].nearest.frac < 1);
}

// ---------- road events and themed stretches ----------
{
  let early = 0, themed = 0, same = 0; const kinds = new Set();
  for (let seed = 1; seed <= 8; seed++) {
    const run = () => { localStorage.removeItem('patpat.chapSeen'); const r = make({ seed }).runner, th = [], push = r.obstacles.themes.push.bind(r.obstacles.themes); r.obstacles.themes.push = (x) => { th.push(x); return push(x); }; rowsTo(r, 5000); return [r, th.map((q) => q.name + Math.round(q.a)).join()]; };
    const [a, x] = run(), [b, y] = run();
    if (a.obstacles.roadAt?.s < 700) early++;
    if (x === y && a.obstacles.roadAt?.s === b.obstacles.roadAt?.s) same++;
    if (x.split(',').length >= 2) themed++;
    kinds.add(a.obstacles.road[0]);
  }
  ok('every run meets its road event before 700 m (' + early + '/8), 3+ kinds over 8 seeds', early === 8 && kinds.size >= 3);
  ok('2+ themed stretches by 5 km, and one seed = one road', themed === 8 && same === 8);
  localStorage.removeItem('patpat.chapSeen');
}

// ---------- one voice (voice.js) ----------
{
  const { Voice } = await import('../src/runner/voice.js');
  const got = [], v = new Voice(() => got.push('hush'));
  const say = (p, n, ttl) => v.say(p, 1, () => got.push(n), ttl);
  say(2, 'a'); say(2, 'b'); say(3, 'c'); v.tick(0.5); const one = got.join();
  v.tick(1); const two = got.join(); say(1, 'd'); v.tick(1); say(4, 'e');
  ok('voice: one at a time, an important one waits, flavour is dropped, act-now cuts in', one === 'a' && two === 'a,c' && got.join() === 'a,c,hush,e' || got.join() === 'a,c,e' && one === 'a');
}

// ---------- no dead road; reach ----------
{
  let worst = 0, run = 0;
  for (let seed = 1; seed <= 6; seed++) {
    localStorage.removeItem('patpat.chapSeen');
    const r = make({ seed }).runner, O = r.obstacles, T = r.track, S = new Set(), J = new Set();
    const grab = () => { for (const o of O.picks) if (o.alive !== false && !/letter|pen|scarf|box/.test(o.kind)) S.add(o.s); for (const o of O.obs) if (!/portal|slowmo|fog|wind|funnel/.test(o.kind)) S.add(o.s); for (const c of O.critters.live) S.add(c.s0); for (const p of T.pieces) { if (p.gapS0 !== undefined) J.add(p.gapS0); if (p.junction) S.add(p.junction.sC); } };
    grab(); for (let e = 320; e < 6000; e += 60) { far(r, e); grab(); O.trim(e - 300); T.trim(e - 300); }
    const a = [...S, ...J].filter((x) => x > 20 && x < 6000).sort((x, y) => x - y);
    for (let i = 1; i < a.length; i++) worst = Math.max(worst, (a[i] - a[i - 1]) / r.spd(a[i]));
    for (const j of J) if (j < 6000) run = Math.max(run, (j - (a.filter((x) => x < j - 0.5).pop() ?? 0)) / r.spd(j));
  }
  ok('nothing to decide or collect never lasts 4 s (' + worst.toFixed(1) + ' s), nor 1.6 s before a jump (' + run.toFixed(2) + ' s)', worst < 4 && run < 1.6);

  const drive = (seed, to) => { localStorage.removeItem('patpat.chapSeen'); const h = make({ seed }), r = h.runner; goLive(h); let k = 0; while (!r.ride.busy && r.state === 'play' && r.b.s < to && k++ < 9000) { if (r.grounded && r.gapEdgeAhead(r.b.s, r.b.vs * 0.3)) r.jumpBufT = 0.15; step(h); } return r; };
  localStorage.removeItem('patpat.rodeYeti');
  let got = null, tried = 0; for (let seed = 1; seed <= 12 && !got; seed++) { const r = drive(seed, 2600); tried = seed; if (r.ride.busy) got = r; }
  ok('reach: a player who never rode the Yeti is offered him in an ordinary run (seed ' + tried + ', ' + (got ? got.b.s | 0 : '-') + ' m)', !!got);
  localStorage.setItem('patpat.rodeYeti', '1');
  ok('reach: once ridden, the ride is the duel prize again', !drive(tried, 1800).ride.busy);
  const { zoneDue } = await import('../src/runner/secretzones.js');
  localStorage.removeItem('patpat.secretZones');
  ok('reach: the first secret zone comes at chapter 2 from the second run, never in the first nor in a duel', zoneDue({ depth: 1, seed: 5 }).n === 2 && zoneDue({ depth: 0, seed: 5 })?.n !== 2 && zoneDue({ depth: 3, seed: 5, duel: {} })?.n !== 2);
}

// ---------- a train never rolls onto a one-lane stretch ----------
{
  const { Obstacles } = await import('../src/runner/obstacles.js');
  const room = (lane) => Obstacles.prototype._trainRoom.call({ track: { speedAt: () => 20, genEnd: 500, supportAt: (s, u) => (s > 200 && s < 230 && u !== 0 ? -Infinity : 0) } }, 260, lane);
  ok('train: not down the only lane of a one-lane stretch, fine beside it', room(1) === false && room(0) === true);
}

// ---------- junction turn: timing tiers and the 120 ms buffer ----------
function junction(f, { secBefore = 0 } = {}) {
  const h = make({ seed: 778, forks: false }), r = h.runner;      // (without forks the first plain corner comes at ~700 m)
  let k = 0;
  while (!(r.jnJ && r.jnJ.s - r.b.s < 70 && r.countT <= 0) && k++ < 6000) step(h);
  const J = r.jnJ;
  if (!J) return null;
  const target = () => (secBefore ? r.jnSA - r.b.vs * secBefore : r.jnSA + f * (J.s - r.jnSA));
  while (r.b.s < target() - r.b.vs * DT * 0.5 && k++ < 9000) step(h);
  const out = { h, r, J, open: r.jnOpen, lane0: r.lane, turns0: r.turns };
  r.mom = 0; r.blastT = 0; r.flow = 0;      // (a ring earlier in the run lights BLAST and feeds the combo: that multiplier ebbing away would skew the three timing tiers)
  swipe(h, J.dir * 40);
  out.frames = -1;
  for (let i = 0; i < 20; i++) { step(h); if (r.turns > out.turns0 && out.frames < 0) out.frames = i; }
  out.turned = r.turns - out.turns0;
  out.tag = h.tags.find((t) => /DÖNÜŞ|SON ANDA/.test(t.main));
  return out;
}
{
  const e = junction(0.15), p = junction(0.7), l = junction(0.97), b = junction(0, { secBefore: 0.08 }), x = junction(0, { secBefore: 0.3 });
  ok('a junction exists on the test seed', !!(e && p && l && b && x));
  if (e && p && l && b && x) {
    ok('early swipe: turns this frame, plain callout', e.turned === 1 && e.frames === 0 && e.tag.main === 'DÖNÜŞ' && e.r.lane === e.lane0);
    ok('perfect swipe: PERFECT callout, prio 9, hit-pause, fov punch', p.turned === 1 && p.tag.main === 'MÜKEMMEL DÖNÜŞ!' && p.tag.prio === 9 && p.r.fovP > 0);
    ok('late swipe: SON ANDA', l.turned === 1 && l.tag.main === 'SON ANDA!');
    ok('perfect pays more than late, late more than early', parseInt(p.tag.sub, 10) > parseInt(l.tag.sub, 10) && parseInt(l.tag.sub, 10) > parseInt(e.tag.sub, 10));
    ok('a swipe 80 ms before the window is held, then turns (no stray lane change)', !b.open && b.turned === 1 && b.frames >= 3 && b.frames <= 8 && b.r.lane === b.lane0);
    ok('a swipe 300 ms early is still a normal lane change', !x.open && x.turned === 0 && x.r.lane === x.lane0 + x.J.dir);
  }
}

// ---------- near-miss streak: shown every time, steps announce the multiplier ----------
{
  const h = make({ seed: 5 }), r = h.runner; goLive(h);
  const m0 = r.mult;
  for (let i = 1; i <= 8; i++) { r.handle({ type: 'near', toughness: 3, side: 1, s: r.b.s, u: 0 }); step(h, 40); }
  const near = h.tags.filter((t) => /KIL PAYI/.test(t.main));
  ok('every near miss gets a callout', near.length === 8);
  ok('callouts carry the streak', near[7].main === 'KIL PAYI x8' && near[0].main === 'KIL PAYI!');
  ok('chain steps 3 / 5 / 8 announce the +0.5 multiplier', near.filter((t) => /ÇARPAN \+0,5/.test(t.sub)).length === 3);
  ok('callout heat grows with the chain', near[7].lvl > near[0].lvl);
  ok('multiplier grew', r.mult > m0);
}

// ---------- combo -> FLOW STATE ----------
{
  const h = make({ seed: 6 }), r = h.runner; goLive(h);
  for (let i = 1; i <= 12; i++) { r.addFlow(1); step(h, 48); }
  ok('combo reached 10', r.cmbN >= 10);
  ok('FLOW STATE started', r.flowSt > 0 && h.tags.some((t) => t.main === 'AKIŞ HALİ!' && t.prio === 9));
  const w = r.mult, fl = r.flowSt; r.flowSt = 0; const wo = r.mult; r.flowSt = fl;
  ok('worth +1 on the multiplier', Math.abs((w - wo) - r.mutScore) < 0.06);
  r.furyT = 3; const both = r.mult; r.flowSt = 0; const fury = r.mult; r.flowSt = fl; r.furyT = 0;
  ok('never stacks with ÖFKE', Math.abs(both - fury) < 1e-9);
  step(h, 90); const fovIn = r.fovX;   // (the flow-state share only: the speed share of fovBoost keeps growing and made this check flaky)
  r.cmbT = 0.01; step(h, 3);
  ok('a combo timeout rides the flow state out', r.cmbN === 0 && r.flowSt > 0);
  r.flow = 0; r.breakCombo();
  ok('a hit ends it', r.flowSt === 0);
  step(h, 120);
  ok('the view eases back', r.fovX < fovIn - 1);
  r.flowStateStart(2); let k = 0; while (r.flowSt > 0 && k++ < 1000) step(h);
  ok('and it expires by itself after ~6 s', k * DT > 5.5 && k * DT < 6.6 && r.flowSt === 0);
}

// ---------- input buffers ----------
{
  const h = make({ seed: 10 }), r = h.runner; goLive(h);
  r.zip = { s1: r.b.s + r.b.vs * 0.06, h: 3 };
  swipe(h, 40); step(h, 1);
  ok('lane swipe on the rope is held', r.lane === 0 && r.laneBufT > 0);
  step(h, 8);
  ok('and fires when the rope lets go', r.zip === null && r.lane === 1);
  const h2 = make({ seed: 10 }), r2 = h2.runner; goLive(h2);
  r2.zip = { s1: r2.b.s + 200, h: 3 }; swipe(h2, 40); step(h2, 30); r2.zip = null; step(h2, 5);
  ok('a long-gone rope swipe never fires later', r2.lane === 0);
  const h3 = make({ seed: 11 }), r3 = h3.runner;
  while (r3.countT > 0.1) step(h3);
  swipe(h3, 0, -45); step(h3, 15);
  ok('a jump in the last 120 ms of the countdown fires at go', r3.jumps >= 1);
  const h4 = make({ seed: 11 }), r4 = h4.runner;
  step(h4, 20); swipe(h4, 0, -45); step(h4, 130);
  ok('an earlier countdown jump is still dropped', r4.jumps === 0);
  const h5 = make({ seed: 12 }), r5 = h5.runner; goLive(h5);
  swipe(h5, 18, 1); step(h5, 2);
  ok('a short flick (swipe on release) changes lane', r5.lane === 1);
}

// ---------- gap, stomp, smash, over ----------
{
  const h = make({ seed: 9 }), r = h.runner; goLive(h);
  const s0 = r.score;
  r.grounded = false; r.holeAir = true; r.b.vh = -6; r.b.h += 0.3; step(h, 30);
  ok('clearing a real hole is called out and paid', h.tags.some((t) => t.main === 'BOŞLUĞU GEÇTİN!') && r.score > s0);
  h.tags.length = 0; r.grounded = false; r.holeAir = false; r.b.vh = -6; step(h, 30);
  ok('a plain landing is not', !h.tags.some((t) => /BOŞLUĞU/.test(t.main)));
  r.handle({ type: 'critter', stomp: true, id: 1, kind: 'x' }); r.handle({ type: 'critter', stomp: true, id: 2, kind: 'x' });
  ok('a stomp chain punches the view and never pauses the world', r.fovP >= 3 && !(r.hitStop > 0));
  r.tier = 4; r.syncRadius(); step(h, 20);
  r.handle({ type: 'hit', toughness: 2, kind: 'crate', id: -5, headOn: true, s: r.b.s, u: r.b.u, color: 0x886644 });
  ok('smashing shows what it paid', h.tags.some((t) => /^PARÇALADIN/.test(t.main) && /^\+\d+$/.test(t.sub)));
  step(h, 40); r.handle({ type: 'over', toughness: 2, s: r.b.s, u: 0 });
  ok('jumping over something is called out', h.tags.some((t) => t.main === 'ÜSTÜNDEN!'));
}

// ---------- death: what hit you, tap to skip, revive ----------
{
  const h = make({ seed: 7 }), r = h.runner; goLive(h);
  r.tier = 0; r.grow = 0.2; r.syncRadius(); r.invulnT = 0; r.stumbleT = 0;
  r.crash({ kind: 'rock', id: -1, toughness: 5, headOn: true, s: r.b.s, u: r.b.u, color: 0x888888 });
  ok('the burst names the obstacle', r.state === 'dying' && r.cause === 'explode' && r.killKind === 'rock' && /\(KAYA\)/.test(h.log.floats.at(-1)[0]));
  ok('the announcement lanes were cleared for the death card', h.log.ui.some((x) => x[0] === '_annReset'));
  h.fire('pointerdown', { clientX: 100, clientY: 500 }); h.fire('pointerup', { clientX: 100, clientY: 500 });
  for (let i = 0; i < 21; i++) { NOW += 1000 * DT; r.update(DT); }
  ok('frantic swipes at the crash do not skip the read-out', r.state === 'dying');
  NOW += 100; h.fire('pointerdown', { clientX: 100, clientY: 500 }); h.fire('pointerup', { clientX: 100, clientY: 500 });
  r.update(DT);
  ok('a later tap goes straight to the result', r.state === 'over' && h.log.ui.some((x) => x[0] === 'showRunnerResult' && x[1].killKind === 'rock'));
  r.flowSt = 5; r.turnBufT = 1; r.pTurns = 3; r.fovP = 4; r.laneBufT = 1; r.recorded = false; r.revived = false;
  ok('revive works and clears the feel state', r.revive() === true && r.flowSt === 0 && r.turnBufT === 0 && r.pTurns === 0 && r.fovP === 0 && r.laneBufT === 0);
  const h2 = make({ seed: 8 }), r2 = h2.runner; goLive(h2);
  r2.tier = 0; r2.grow = 0.1; r2.syncRadius(); r2.invulnT = 0;
  r2.crash({ kind: 'pine', id: -1, toughness: 4, headOn: true, s: r2.b.s, u: r2.b.u, color: 0x2f7d4a });
  let k = 0; while (r2.state === 'dying' && k++ < 400) { NOW += 1000 * DT; r2.update(DT); }
  ok('an untouched death shows the result by itself within 0.6 s (' + (k * DT).toFixed(2) + ' s)', r2.state === 'over' && k * DT <= 0.6 && h2.log.ui.some((x) => x[0] === 'showRunnerResult'));
  const el = r2._tagEl; r2.dispose();
  ok('dispose removes the callout element', !el || (el.isConnected === false && r2._tagEl === null));
}

// ---------- state must not leak between runs: landmark gates, retry keeps the perk ----------
{
  const h = make({ seed: 3 }), r = h.runner; goLive(h);
  r.lmNext = 3000; r._nmAt = 500; r.ringChain = 4; r.slalom = { grp: 1, n: 2 };   // what a long previous run leaves behind
  r.start(4, null, {}); goLive(h);
  ok('the 500 m landmark gate is armed again on a new run', r.lmNext === 500);
  ok('near-miss / ring / slalom memory is cleared', r._nmAt === -9 && r.ringChain === 0 && r.slalom === null);
  let picks = 0; const ui = h.ctx.ui; ui.runnerPerkPick = (offer, cb) => { if (!offer) return; picks++; cb(offer[1].id); };
  const dueLoop = () => { let q = 0; while (r.pickDue && q++ < 4000) step(h); };      // the card comes after the first obstacle (perkTick), not at the start
  r.start(5, null, {}); ok('a normal start holds the card back (no card in the first seconds)', picks === 0 && r.pickDue); dueLoop(); const first = r.perk;
  ok('a normal start offers the pick', picks === 1 && first && r.pickT === 0);
  r.start(6, null, { retry: true });
  ok('a quick retry keeps the perk and skips the 6 s pick', picks === 1 && r.perk === first && r.pickT === 0);
  r.start(7, null, {}); dueLoop();
  ok('a start from the menu offers the pick again', picks === 2);
  ui.runnerPerkPick = null;
}

// ---------- opening: something to dodge within ~4 s, a boost strip in the first 20 s, no lost row ----------
{
  const h = make({ seed: 21 }), r = h.runner; goLive(h);
  const evs = []; const orig = r.handle.bind(r);
  r.handle = (e) => { evs.push({ t: r.time, type: e.type, kind: e.kind }); return orig(e); };
  let k = 0, tFirst = 0; const s1st = r.obstacles.opening[0].s;
  while (r.time < 22 && k++ < 3000) { step(h); if (!tFirst && r.b.s >= s1st) tFirst = r.time; }
  ok('the first obstacle or critter comes within 4.5 s (' + tFirst.toFixed(1) + ' s)', tFirst > 0 && tFirst < 4.5);
  const boost = evs.find((e) => e.type === 'pad' && e.kind === 'boost');
  ok('the first BOOST strip (the speed rush) arrives inside the first 20 s', boost && boost.t < 20);
  ok('a pad jump and a duck bar are still taught in the first 22 s', evs.some((e) => e.type === 'pad' && e.kind === 'jump') && evs.some((e) => e.kind === 'overhead'));
}

// ---------- YETİ SOLUĞU: the Yeti sprints into view now and then without a stumble; TEMİZ KAT pays double ----------
{
  const h = make({ seed: 31 }), r = h.runner; goLive(h);
  let minGap = 99, k = 0, roars = 0; const roar = r.roar.bind(r); r.roar = (q) => { roars++; roar(q); };
  while (r.time < 40 && k++ < 4000) { step(h); if (r.time > 5) minGap = Math.min(minGap, r.gap); }
  ok('the Yeti closes in for a glimpse (gap < 9) with no stumble window', minGap < 9 && r.stumbleT === 0 && r.stumbles === 0);
  ok('the glimpse is announced by a roar', roars >= 1);
  let wk = 0; while (r.gap <= 9.5 && wk++ < 360) step(h);      // (the next glimpse may be in progress at the 40 s mark: give it up to 6 s to drop back)
  ok('and it drops back again', r.gap > 9.5);
  const a = make({ seed: 32 }).runner, b = make({ seed: 32 }); const rb = b.runner;
  goLive({ runner: a }); goLive(b);
  a.b.s = 601; rb.b.s = 601; rb.crashes = 1;
  const c0 = a.coins, c1 = rb.coins;
  a.progression(DT); rb.progression(DT);
  ok('a clean layer pays double (50 vs 25 at 600 m)', a.coins - c0 === 50 && rb.coins - c1 === 25);
}

// ---------- generator: the new phrases exist, vertical rows keep >= 0.6 s apart (a jump or duck needs ~0.6 s) ----------
{
  const seen = new Set(); let pairs = 0, worst = 9, newRows = 0, blocked = 0, swapTight = 0, newFirst = 99999;
  for (let seed = 1; seed <= 64; seed++) {      // (64 since the forks and sprints took their share of the rows; before that 40: the rings take a few pieces, dodgeHop is rare and did not show in the first 24 plans any more)
    const r = make({ seed }).runner, rl = rowsTo(r, 6000), speedAt = r.spd;
    for (let i = 0; i < rl.length; i++) {
      if (rl[i].ph) seen.add(rl[i].ph);
      if (rl[i].ph >= 10) {      // the round-2 phrases: every row leaves a way through (a free lane, or a jump row), and a lane swap gets its time
        newRows++; newFirst = Math.min(newFirst, rl[i].s);
        if (!(rl[i].free & (1 << rl[i].route)) && !rl[i].jump) blocked++;
        if (i && rl[i - 1].ph === rl[i].ph && rl[i - 1].route !== rl[i].route && (rl[i].s - rl[i - 1].s) / (1.1 * speedAt(rl[i].s)) < 0.25 * Math.abs(rl[i].route - rl[i - 1].route)) swapTight++;
      }
      if (i && rl[i].vert && rl[i - 1].vert) { pairs++; worst = Math.min(worst, (rl[i].s - rl[i - 1].s) / speedAt(rl[i].s)); }
    }
  }
  ok('hopscotch / dodgeHop / duckWeave all show up across 16 seeds', seen.has(7) && seen.has(8) && seen.has(9));
  ok('the 4 round-2 phrases (duckTrain / hopSwitch / duckHurdle / zigStep) all show up (' + [10, 11, 12, 13].map((i) => seen.has(i) ? 'y' : 'n').join('') + ', ' + newRows + ' rows, first at ' + Math.round(newFirst) + ' m)', [10, 11, 12, 13].every((i) => seen.has(i)));
  ok('every round-2 row leaves a free lane or a jump, and swaps get their time (' + blocked + ' blocked, ' + swapTight + ' too tight)', newRows > 20 && blocked === 0 && swapTight === 0);
  ok('no two jump / duck rows closer than 0.6 s (' + pairs + ' pairs, worst ' + worst.toFixed(2) + ' s)', pairs > 20 && worst >= 0.6);
}

// ---------- HYPER-CASUAL FIRST MINUTE: new player = instant start, nothing to pick, nothing to read; depth unlocks by run count ----------
{
  let picks = 0;
  const h = make({ seed: 41, runs: 0 }), r = h.runner, ui = h.ctx.ui;
  ui.runnerPerkPick = (offer, cb) => { if (offer) picks++; };
  ok('run 1 is depth 0, no weekly mutator', r.depth === 0 && r.mut === null && !h.log.ui.some((x) => x[0] === 'runnerMutator' && x[1]));
  ok('play within 1 s of opening (' + r.countT.toFixed(2) + ' s count-in, no numbers)', r.countT <= 1 && !h.log.ui.some((x) => x[0] === 'banner'));
  let k = 0; while (r.countT > 0 && k++ < 200) step(h);
  ok('the world is live after ' + (k * DT).toFixed(2) + ' s', k * DT <= 1.0);
  const evs = [];
  const orig = r.grantBuff.bind(r), og = r.spawnGate.bind(r);
  r.grantBuff = (...a) => { evs.push('buff'); return orig(...a); }; r.spawnGate = (...a) => { evs.push('gate'); return og(...a); };
  k = 0; while (r.time < 65 && k++ < 5000) step(h);
  ok('no card gate and no auto card in the first 65 s of run 1', evs.length === 0 && !r.gate && r.buffs.size === 0);
  r.start(42, null, {}); ok('run 2 is depth 1: still no pick, no mutator', r.depth === 1 && r.mut === null && picks === 0 && r.pickT === 0);
  k = 0; while (r.time < 65 && k++ < 5000) step(h);
  ok('run 2: no gate either', evs.length === 0);
  r.start(43, null, {}); ok('run 3 is depth 2: the perk pick and every system are back', r.depth === 2 && picks === 0 && r.pickDue);
  ui.runnerPerkPick = null;
  r.start(44, null, { retry: true }); ok('a retry is rolling at full pace in its first frame: no count-in, no front shot', r.countT === 0 && r.introK === 0 && r.b.vs >= r.spd(0) && r.countQuiet);
  const v = make({ seed: 45, runs: 0 }); v.ctx.save.runnerBestDist = () => 800; v.runner.start(46, null, {});
  ok('a new record does not skip the second guided run', v.runner.depth === 1);
  localStorage.removeItem('patpat.rushRuns');
  v.runner.start(46, null, {});
  ok('legacy saves without a counter keep full depth', v.runner.depth >= 2 && +localStorage.getItem('patpat.rushRuns') >= 3);
  // one hint at a time: a tip never shows over the first-run hint
  const t1 = make({ seed: 47, runs: 0 }); t1.ctx.noTut = false; t1.ctx.save.runnerTutDone = () => false; t1.runner.start(47, null, {}); goLive(t1);
  ok('first-run hint is up, tips wait', t1.runner.hintOn === true && t1.runner.tip('x1', 'TEST', false) === false);
  const lesson = t1.runner;
  let lim = 2000, actions = 0;
  while (lesson.lesson && lim-- > 0) {
    const i = lesson.lesson.step, ds = lesson.obstacles.opening[i].s - lesson.b.s;
    if (i === actions && i < 3 && ds < (i === 0 ? 18 : 6)) {
      swipe(t1, i ? 0 : lesson.obstacles.lessonSide * 55, i === 1 ? -70 : i === 2 ? 70 : 0);
      actions++;
    }
    step(t1, 1, false);
  }
  ok('swipes clear the three real obstacles', actions === 3 && lim > 0 && t1.log.ui.some(([method, key, , bits]) => method === 'runnerCoach' && key === 'clear' && bits === 7));
}
{
  const h = make(), r = h.runner;
  r.tier = 1; r.grow = 0.1; r.time = 10;
  r.crash({ kind: 'static', u: 0, s: r.b.s });
  r.invulnT = 0;
  for (let i = 0; i < 180; i++) r.hungerTick(DT);
  ok('last layer has a chance to recover after a crash', r.state === 'play' && r.tier === 0 && r.grow > 0);
  h.ctx.save.coins = 75;
  h.ctx.save.runsTotal = () => 0;
  let records = 0;
  h.ctx.save.recordRunner = () => ++records;
  r.finishOver();
  ok('first results pay out immediately even with enough flakes to revive', records === 1 && !r.coinRev && r.recorded);
  r.closeOut();
  ok('leaving first result cannot pay twice', records === 1);
  const patterns = new Set();
  for (let seed = 0; seed < 5; seed++) {
    r.start(seed);
    patterns.add(r.obstacles.opening.map(row => row.pat).join(','));
  }
  ok('five different opening routes', patterns.size === 5);
  far(r, 1600);
  const rings = r.obstacles.obs.filter(o => o.kind === 'aurora').slice(0, 3);
  ok('the first Aurora sweep exists and takes one lane per change', rings.length === 3 && rings[1].u === 0 && rings[0].u === -rings[2].u);
  const old = r.coins;
  for (const o of rings) {
    const events = [];
    r.obstacles.collide({ ...r.b, s: o.s, u: o.u, h: 0 }, events);
    for (const e of events) if (e.kind === 'aurora') r.handle(e);
  }
  ok('three physical gates pay once with five seconds of magnet', r.auroraWins === 1 && r.coins === old + 15 && r.magnetT === 5);
  for (const value of [1, 2, 3]) r.pickup({ kind: 'aurora', grp: -2, value, miss: value === 2 });
  ok('missing a gate never pays the completion bonus', r.auroraWins === 1 && r.coins === old + 15);
  r.start(90);
  ok('Aurora resets between runs', !r.auroraWins && !r.auroraN);
}

// ---------- SCORE: numbers grow fast, skill clearly out-scores passive play ----------
{
  const run = (skilled, pens = false, seed = 6) => {
    const rnd0 = Math.random; let q = 99991; Math.random = () => ((q = (q * 1664525 + 1013904223) >>> 0) / 4294967296);   // same dice for both runs: only the player differs
    localStorage.removeItem('patpat.chapSeen');      // (seed 6: on seed 5 the passive ball now rolls through a ring that lights a BLAST; over seeds 5-8 the ratio is 2.05 with the forks, 2.09 before) (the forks offer unseen places: every run of this comparison starts with the same memory, so they all meet the same roads)
    const h = make({ seed, forks: false }), r = h.runner; goLive(h);      // (the tour's own road: which places a fork offers follows the chapter list, the score formula must not)
    const out = { s30: 0, s60: 0, d60: 0 }; let k = 0, nextNear = 3, nextOver = 5, nextPerfect = 12, jn = null;
    while (r.time < 60 && k++ < 6000 && r.state === 'play') {
      if (k % 8 === 0) r.obstacles.clearRange(r.b.s - 3, r.b.s + 130);       // an empty road: only the score formula is measured, no smash / snow / star windfalls
      if (r.jnJ && r.jnOpen && r.jnJ !== jn) { jn = r.jnJ; swipe(h, jn.dir * 40); }      // take the corners
      if (r.grounded && r.gapEdgeAhead(r.b.s, r.b.vs * 0.3)) swipe(h, 0, -45);          // and jump the gaps
      if (r.lane === 0 && r.track.pieceAt(r.b.s + 25)?.kind === 'split') swipe(h, 40);   // and leave a forked road's hollow middle
      if (skilled) {   // a decent player: a near miss every ~4 s, a hop over a hurdle every ~6 s, one on-beat pad every ~15 s
        if (r.time >= nextNear) { r.handle({ type: 'near', toughness: 3, side: 1, s: r.b.s, u: 0 }); nextNear += 4; }
        if (r.time >= nextOver) { r.handle({ type: 'over', toughness: 2, s: r.b.s, u: 0 }); nextOver += 6; }
        if (r.time >= nextPerfect) { r.handle({ type: 'pad', kind: 'jump', onBeat: true }); nextPerfect += 15; }
        if (pens && r.chap && !r.chap.bonus && r.penN < 3 && r.b.s > r.chap.s0 + 80 * (r.penN + 1)) r.pickup({ kind: 'pen', value: 1, s: r.b.s, u: 0, h: 1 });      // SÜRÜ SEFERİ: a good player brings every chapter's 3 chicks home (the road is cleared, so they are handed over)
      }
      step(h);
      if (!out.s30 && r.time >= 30) out.s30 = r.score;
    }
    Math.random = rnd0;
    out.s60 = r.score; out.d60 = r.b.s; out.mult = r.mult; out.t = r.time; out.cause = r.cause; out.pen = r.penRun; return out;
  };
  const p = run(false), s = run(true), sp = run(true, true);
  ok('both score runs lived the full 60 s (' + p.t.toFixed(0) + ' / ' + s.t.toFixed(0) + ' s, ' + p.cause + '/' + s.cause + ' at ' + Math.round(p.d60) + ' m)', p.t >= 59.9 && s.t >= 59.9);
  const perM = (s, p) => (s.s60 / s.d60) / (p.s60 / p.d60);
  // the ratio is the mean of seeds 5-12: one seed swings 1.8-2.5 on dice alone (new geometry shifts Math.random). When RUSH landed: seed 6 alone 2.06 -> 1.99, seeds 5-12 2.06 -> 2.07
  let ratio = perM(s, p); for (const seed of [5, 7, 8, 9, 10, 11, 12]) ratio += perM(run(true, false, seed), run(false, false, seed)); ratio /= 8;
  console.log(`score sim: passive ${Math.round(p.s30)} @30 s / ${Math.round(p.s60)} @60 s (${Math.round(p.d60)} m); skilled ${Math.round(s.s30)} / ${Math.round(s.s60)} (${Math.round(s.d60)} m); skilled/passive per metre = ${ratio.toFixed(2)}x (mean of seeds 5-12)`);
  ok('a passive 30 s run already reads in the thousands (>= 1500)', p.s30 >= 1500);
  ok('a passive 60 s run reads in the several thousands (>= 4000)', p.s60 >= 4000);
  ok('skilled play out-scores passive 2x to 4x per metre', ratio >= 2 && ratio <= 4);
  const ratioP = (sp.s60 / sp.d60) / (p.s60 / p.d60), ratio6 = perM(s, p);      // the herd's share = seed 6 with chicks against seed 6 without, not against the eight-seed mean      // passive play banks no penguin (the cleared road has none to pick)
  console.log(`score sim pens: skilled + herd ${Math.round(sp.s60)} (${Math.round(sp.d60)} m, ${sp.pen} banked); skilled/passive per metre = ${ratioP.toFixed(2)}x (+${(ratioP - ratio6).toFixed(2)} on the same seed)`);
  ok('penguins: the skilled ratio rises by at most 0.5 and stays inside 2x-4x (' + ratio6.toFixed(2) + ' -> ' + ratioP.toFixed(2) + ', ' + sp.pen + ' banked)', sp.pen > 0 && ratioP - ratio6 <= 0.5 && ratioP >= 2 && ratioP <= 4);
}

// ---------- YETİ KOŞUSU: a rewarded 4 s sprint: multiplier +2, near miss x2, clean = bonus, a crash cancels it ----------
{
  const h = make({ seed: 51 }), r = h.runner; goLive(h);
  const m0 = r.mult; r.pulseT = 4; r._pulseCr = r.crashes; r.flowSt = 0; r.furyT = 0;
  ok('sprint: multiplier +2', Math.abs(r.mult - (m0 + 2 * r.mutScore)) < 0.11);
  const s0 = r.score; r.handle({ type: 'near', toughness: 3, side: 1, s: r.b.s, u: 0 }); const nearIn = r.score - s0;
  r.pulseT = 0; const s1 = r.score; r.handle({ type: 'near', toughness: 3, side: 1, s: r.b.s, u: 0 }); const nearOut = r.score - s1;
  ok('sprint: a near miss pays about double (' + nearIn + ' vs ' + nearOut + ')', nearIn > nearOut * 1.6);
  const h2 = make({ seed: 52 }), q = h2.runner; goLive(h2);
  q.pulseT = 0.01; q._pulseCr = q.crashes; const a = q.score, want = Math.round(150 * q.mult); q.pulseEnd();
  ok('a clean sprint pays 150 x mult', q.score - a === want);
  q.pulseT = 3; q._pulseCr = q.crashes; q.openStumble();
  ok('a crash ends the multiplier at once', q.pulseT === 0);
  const h3 = make({ seed: 53 }), w = h3.runner; goLive(h3);
  w.pulseT = 3; w._pulseCr = w.crashes; w.crashes++; const b0 = w.score; w.pulseEnd();
  ok('a crashed sprint pays nothing', w.score === b0);
}

// ---------- the Yeti is alive: it runs harder at a sprint, swells at a roar, glows when close ----------
{
  const h = make({ seed: 61 }), r = h.runner; goLive(h);
  const y = r.yeti; y.group.visible = true; r.gap = 9;
  step(h, 30); const calm = y.heat;
  r.pulseT = 3; step(h, 60); const sprint = y.heat, spr = y.spr;
  r.pulseT = 0; r.roar(true); const roarK = y.roar; step(h, 2);
  ok('sprint: it runs harder and glows (' + spr.toFixed(2) + ', heat ' + calm.toFixed(2) + ' -> ' + sprint.toFixed(2) + ')', spr > 0.9 && sprint > calm + 0.3);
  ok('roar: the scale pulse is armed and decays', roarK > 0.5 && y.roar < roarK);
  ok('the emissive follows the heat', y.mat.emissive.r > 0.08);
}

// ---------- fuzz: random play, real hits, deaths and retries (endless + campaign) must not throw / go NaN ----------
{
  let rs = 12345; const rnd = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
  const runs = [['endless 1', 1, null, 3000], ['endless 2', 2, null, 3000], ['campaign 1', 11, levelById(1), 2400], ['campaign 20', 12, levelById(20), 2400]];
  for (const [label, seed, level, frames] of runs) {
    const h = make({ seed, level }), r = h.runner;
    let thrown = null, bad = 0, deaths = 0;
    for (let f = 0; f < frames && !thrown; f++) {
      NOW += 1000 * DT;
      const J = r.jnJ;
      if (rnd() < 0.05) swipe(h, rnd() < 0.5 ? -40 : 40);
      if (rnd() < 0.03) swipe(h, 0, -50);
      if (rnd() < 0.015) swipe(h, 0, 50);
      if (rnd() < 0.01) swipe(h, rnd() < 0.5 ? -19 : 19, 1);
      if (J && r.state === 'play' && r.jnOpen && rnd() < 0.08) swipe(h, J.dir * 40);
      try { r.update(DT); } catch (e) { thrown = e; }
      const cam = h.ctx.camera;
      if (!Number.isFinite(cam.userData.fovBoost) || !Number.isFinite(cam.position.x) || !Number.isFinite(r.b.s) || !Number.isFinite(r.score)) bad++;
      if (r.state === 'over') { deaths++; if (level) r.start(undefined, level, { retry: true }); else r.start(seed + deaths, null, { retry: true }); }
    }
    ok(`fuzz ${label}: no exception${thrown ? ' (' + thrown.message + ')' : ''}`, !thrown);
    ok(`fuzz ${label}: no NaN`, bad === 0);
  }
}

// ---------- GOAL CHAIN (endless): run-start mission line, ONE strip goal, postcards, death-screen pick ----------
{
  const rows = () => [{ id: 'a', icon: '🎯', text: '3 yaratık ez', value: 1, goal: 3, done: false }, { id: 'b', icon: '🏃', text: '500 m koş', value: 100, goal: 500, done: false }];
  const lastGoal = (h) => { for (let i = h.log.ui.length - 1; i >= 0; i--) if (h.log.ui[i][0] === 'runnerGoal') return h.log.ui[i]; return null; };
  const h = make({ seed: 61 }), r = h.runner;
  const seenCards = new Set(), tracked = [];
  Object.assign(h.ctx.meta, { missions: rows, multiplier: () => 3, track: (e, d) => { if (e === 'biome_seen') { tracked.push(d.id); seenCards.add(d.id); } }, cardSeen: (id) => seenCards.has(id), cards: () => ({ n: seenCards.size, total: 14 }) });
  r.start(61, null, {});
  const hint = h.log.ui.filter((x) => x[0] === 'hint' && x[1] === true).pop();
  ok('run start (chapter run): frame one has ONE goal, the penguin rescue on the strip; the bottom line says where to take them (the weekly twist waits for the next 2 s)', !!hint && /(PENGUENLERİ İGLOYA GÖTÜR|BRING THE PENGUINS HOME)/.test(hint[2]) && !/(GÖREV|MISSION)/.test(hint[2]) && !!(lastGoal(h) && /^🐧 0\/\d+ · /.test(lastGoal(h)[4] || '')) && r.hintOn === true);
  r.penOn = false;      // (from here: the strip a run without SÜRÜ SEFERİ shows, e.g. the daily: closest mission, 33% beats 20%)
  goLive(h); step(h, 150);
  ok('after the 2 s mission line the weekly twist (when there is one) gets 2 s', !r._mutLine || (r.hintOn === true && /(HAFTA|WEEK)/.test(h.log.ui.filter((x) => x[0] === 'hint').pop()[2])));
  step(h, 150);
  ok('the start line goes away after 2 s (4 s with a twist)', r.hintOn === false && h.log.ui.filter((x) => x[0] === 'hint').pop()[1] === false);
  const g = lastGoal(h);
  ok('strip shows the mission: mode rec, 2 left, text with n/N', !!g && g[1] === 'rec' && g[2] === 2 && /1\/3/.test(g[4] || ''));
  ok('snow postcard was counted silently at the start (no toast in the countdown)', tracked.includes('snow') && !h.log.ui.some((x) => x[0] === 'toastSoft' && /(KARTPOSTAL|POSTCARD)/.test(x[1])));
  // no open mission: the record takes the strip, and it speaks POINTS
  h.ctx.meta.missions = () => []; step(h, 40);
  r.passedScore = false; r.bestScore = Math.ceil(r.score * (1 + 900 / Math.max(60, r.b.s))) + 20; r.recEq = 0; r._recT = 0;
  step(h, 35);      // (the named goal is picked again twice a second)
  const g2 = lastGoal(h);
  ok('record in sight (more than 300 m of equivalent distance): strip shows the gap in points', !!g2 && g2[1] === 'rec' && /(PTS TO RECORD|PUAN)/.test(g2[4] || '') && g2[2] % 10 === 0 && g2[2] >= 10);
  r.bestScore = Math.ceil(r.score * (1 + 40 / Math.max(60, r.b.s))) + 20; r.recEq = 0; r._recT = 0;
  step(h, 3);
  const g2b = lastGoal(h);
  ok('record near (last 300 m): the countdown speaks METRES, rounded to 10, and beats the mission pill', !!g2b && g2b[1] === 'rec' && /(M TO RECORD|REKOR'A \d+ m)/.test(g2b[4] || '') && g2b[2] % 10 === 0 && g2b[2] >= 10 && g2b[2] <= 300 && r._recNear === true);
  r.bestScore = Math.ceil(r.score * (1 + 40 / Math.max(60, r.b.s))) + 20; r.recEq = 0; r._recT = 0;
  // passing the personal best: ONE record moment (toast, +50 flakes, slow-mo, gold flag), then +10% pops pay once each (50 + 10 per started 10%)
  {
    const { recPops } = await import('../src/runner/ladder.js');
    const g = make({ seed: 77 }), q = g.runner; g.ctx.ui._recShown = false; goLive(g); step(g, 60);
    q.bestScore = 400; q.passedScore = false; q.score = 380; q.recEq = 0; q._recT = 0; q._rcPop = 0;
    const c0 = q.coins; step(g, 3);
    q.voice.reset(); q.score = 410; step(g, 6); q.score = 420; step(g, 6);
    const n1 = g.log.ui.filter((x) => x[0] === 'toastSoft' && /YENİ REKOR!/.test(x[1])).length;
    ok('passing the record fires the record moment exactly once (toast, flakes, flag, slow-mo)', n1 === 1 && q.passedScore && q.coins - c0 >= 50 && q.coins - c0 < 50 + 12);
    q.voice.reset(); q.score = 400 * 1.25 + 5; step(g, 80);
    ok('+10% over the old record: two pops, each paid once, none repeated', q._rcPop === 2 && q.coins - c0 >= 50 + 2 * 10);      // (both paid; the '+N' toast repeats the score, the voice shows it only if the stage is free)
    step(g, 80);
    ok('pops never run ahead of the points (max 10 a run)', q._rcPop <= recPops(q.score, q.bestScore) && q._rcPop <= 10);
    const g2 = make({ seed: 78 }), q2 = g2.runner; goLive(g2); step(g2, 30);
    q2.bestScore = 60; q2.passedScore = false; q2.score = 20; step(g2, 10); q2.score = 200; step(g2, 10);
    ok('a record under 100 points is no record (no flag, no pass)', !q2.recFlag && !g2.log.ui.some((x) => x[0] === 'toastSoft' && /YENİ REKOR!/.test(x[1])));
  }
  r.bestScore = 0; r.passedScore = true;
  // postcards: first time only, flash + one line with n/total; the count goes through meta.track('biome_seen')
  r.voice.reset(); r.postcard({ id: 'volcano', name: 'Volkan' });
  const toast = h.log.ui.filter((x) => x[0] === 'toastSoft').pop();
  ok('postcard: tracked once', tracked.filter((x) => x === 'volcano').length === 1);
  ok('postcard: flash + one line with n/total', !!toast && /(POSTCARD: Volcano|KARTPOSTAL: Volkan) 2\/14/.test(toast[1]) && h.log.ui.some((x) => x[0] === 'flash' && x[1] === 'gold'));
  const nT = h.log.ui.filter((x) => x[0] === 'toastSoft').length;
  r.postcard({ id: 'volcano', name: 'Volkan' });
  ok('postcard: a seen biome is silent and not tracked again', h.log.ui.filter((x) => x[0] === 'toastSoft').length === nT && tracked.filter((x) => x === 'volcano').length === 1);
  const old = h.ctx.meta.cardSeen; delete h.ctx.meta.cardSeen; r.postcard({ id: 'moon', name: 'Ay Yüzeyi' }); h.ctx.meta.cardSeen = old;
  ok('a meta without cardSeen still gets biome_seen, stays quiet', tracked.includes('moon') && h.log.ui.filter((x) => x[0] === 'toastSoft').length === nT);
  // a natural biome change fires it (no direct call)
  const h3 = make({ seed: 62 }), t3 = [];
  Object.assign(h3.ctx.meta, { track: (e, d) => { if (e === 'biome_seen') t3.push(d.id); }, cardSeen: () => false, cards: () => ({ n: 1, total: 14 }) });
  h3.runner.start(62, null, {}); goLive(h3); step(h3, 200); h3.runner._pcId = 'zzz'; h3.runner.voice.reset(); step(h3, 2);
  ok('entering a biome (id change) triggers the postcard', t3.length >= 1 && h3.log.ui.some((x) => x[0] === 'toastSoft' && /(POSTCARD|KARTPOSTAL)/.test(x[1])));
  // first two runs: silent (counted, no toast, no multiplier jargon) but the goal strip still shows the one mission
  const q = make({ seed: 63, runs: 0 }), tq = [];
  Object.assign(q.ctx.meta, { stats: () => ({ runs: 0 }), missions: rows, track: (e, d) => { if (e === 'biome_seen') tq.push(d.id); }, cardSeen: () => false, cards: () => ({ n: 1, total: 14 }) });
  q.runner.start(63, null, {}); goLive(q); q.runner.postcard({ id: 'volcano', name: 'Volkan' }); step(q, 150);
  ok('run 1: postcard counted but silent; the bottom line says why you run; the strip shows the mission',
    q.runner.quietRun && tq.includes('volcano') && !q.log.ui.some((x) => x[0] === 'toastSoft' && /(POSTCARD|KARTPOSTAL)/.test(x[1])) &&
    q.log.ui.some((x) => x[0] === 'hint' && /(KAÇ|RUN FROM)/.test(x[2] || '')) && !!(lastGoal(q) && /1\/3/.test(lastGoal(q)[4] || '')));
  // death screen: the closest open mission (record far away) and how many are left for the set
  const missions3 = [{ id: 'a', text: '3 yaratık ez', value: 2, goal: 3, done: false }, { id: 'b', text: 'x', value: 5, goal: 5, done: true }, { id: 'c', text: 'y', value: 5, goal: 5, done: true }];
  const dead = (seed, ms) => {
    const d = make({ seed }); if (ms) d.ctx.meta.missions = () => ms;
    d.ctx.save.runnerBest = () => 100000; d.runner.start(seed, null, {}); goLive(d); step(d, 60); d.runner.die('wall');
    let kk = 0; while (d.runner.state !== 'over' && kk++ < 200) step(d, 1, false);
    return d.log.ui.filter((x) => x[0] === 'showRunnerResult').pop();
  };
  const res = dead(64, missions3), res2 = dead(65, null);
  ok('death screen names the closest mission and how many are left', !!res && res[1].nextGoalKind === 'mission' && /\(2\/3\)/.test(res[1].nextGoalText) && /· 1 (kaldı|to go)/.test(res[1].nextGoalText));
  // the death screen reads missionsReport (a set finished this run stays all-done: no new mission line); cig-only rows are never named
  const fin = make({ seed: 66 }); fin.ctx.meta.missionsReport = () => ({ rows: missions3.map((m) => ({ ...m, done: true })), setDone: true }); fin.ctx.save.runnerBest = () => 100000; fin.runner.start(66, null, {}); goLive(fin); step(fin, 60); fin.runner.die('wall');
  { let kk = 0; while (fin.runner.state !== 'over' && kk++ < 200) step(fin, 1, false); }
  const resF = fin.log.ui.filter((x) => x[0] === 'showRunnerResult').pop();
  ok('finished set: death screen takes missionsReport rows, no mission line', !!resF && resF[1].nextGoalKind === 'rec');
  ok('ÇIĞ-only mission is never the death-screen goal', (() => { const r3 = dead(67, [{ id: 'cigtons', text: 'x', modes: 'cig', value: 0, goal: 300, done: false }]); return !!r3 && r3[1].nextGoalKind !== 'mission'; })());
  ok('no open mission: the death screen keeps the record gap', !!res2 && res2[1].nextGoalKind === 'rec' && /(BEAT YOUR BEST|EN İYİYE)/.test(res2[1].nextGoalText));
}

// ---------- CAMPAIGN: live star pips, "az kaldı" on failure ----------
{
  const C = await import('../src/campaign.js');
  const lv = C.LEVELS.find((l) => l.goals[2].kind === 'nocrash');
  const h = make({ seed: 71, level: lv }), r = h.runner;
  goLive(h); step(h, 20);
  ok('live pips exist and start possible (finish / flakes / no-crash)', Array.isArray(r.starPips) && r.starPips[0] === 1 && r.starPips[2] === 1);
  r.crashes = 1; step(h, 20);
  ok('a crash loses the no-crash pip, and the HUD hears about it', r.starPips[2] === 0 && h.log.ui.some((x) => x[0] === 'runnerStars' && x[1][2] === 0));
  r.coins = 1e6; step(h, 20);
  ok('bonus currency cannot buy the flake star', r.starPips[1] === 1 && r.levelStats().flakes < r.coins);
  r.track.ensure(lv.length + 1);
  const need = Math.ceil(lv.goals[1].pct * r.levelSupply);
  ok('the flake star uses the actual supply on the course', r.levelSupply > 0 && need > r.levelFlakes);
  const available = r.obstacles.picks.filter((p) => p.kind === 'flake' && p.alive && p.s > r.b.s);
  for (const p of available) {
    if (r.levelFlakes >= need) break;
    r.pickup({ kind: 'flake', value: p.value, s: p.s, u: p.u, h: p.h });
  }
  r.updateStars();
  ok('collecting exactly the target lights the star-2 pip', r.levelStats().flakes === need && r.starPips[1] === 2);
  r.state = 'dying';
  const st = r.levelStats();
  ok('a failed level reports progress 0..1 and "az kaldı: %n"', st.progress >= 0 && st.progress <= 1 && /(az kaldı: %\d+|so close: \d+%)/.test(st.failText));
}

// ---------- RUSH CHAPTERS (PLAN_V3 §9) + permanent upgrade hooks (§8.2 / 8.3) ----------
{
  const G = await import('../src/runner/goals.js');
  const { ChapterPlan, CHAPTERS, CHAPTER_BY_ID, CHAPTER_FIXED, TOUR, chapterReward, chapterLine, BONUS_EVERY } = G;
  const forced = (ids, len = 600) => {
    const p = new ChapterPlan(1, 0, () => 20); let s0 = 0;
    p.segs = ids.map((id, i) => { const def = CHAPTER_BY_ID[id], seg = { n: i + 1, id, def, s0, s1: s0 + len, bonus: !!def.bonus, i }; s0 += len; return seg; });
    return p;
  };
  const plan = (q) => { const o = []; for (let s = 0, k = 0; k < 40; k++) { const c = q.at(s); o.push(c); s = c.s1 + 0.5; } return o; };
  // -- the plan: first 6 fixed, a bonus after every 4th, 500-700 m, deterministic, unlocked by distance, every type shows up --
  {
    const p = new ChapterPlan(7, 0, () => 20), got = plan(p), reg = got.filter((c) => !c.bonus);
    ok('the first 8 chapters are fixed: Yamaç, Orman, Sakura, Buz Tüneli, Volkan, Ray, Çığ, Düello', CHAPTER_FIXED.every((id, i) => reg[i].id === id && reg[i].n === i + 1));
    ok('chapters 1-2 run 350 m, 3-6 500-700 m, 7+ 450-750 m, the plan is contiguous', reg.every((c, i) => (i < 2 ? c.s1 - c.s0 === 350 : i < 6 ? c.s1 - c.s0 >= 500 && c.s1 - c.s0 <= 700 : c.s1 - c.s0 >= 450 && c.s1 - c.s0 <= 750)) && got.every((c, i) => !i || c.s0 === got[i - 1].s1));
    ok('ALTIN DAMAR (10 s) follows every 4th chapter and is not numbered', got.every((c, i) => (i > 0 && !got[i - 1].bonus && got[i - 1].n % BONUS_EVERY === 0) === c.bonus) && got.filter((c) => c.bonus).every((c) => c.s1 - c.s0 === 200));
    ok('same seed = same plan; at() reuses its segments', JSON.stringify(got.map((c) => [c.id, c.s0])) === JSON.stringify(plan(new ChapterPlan(7, 0, () => 20)).map((c) => [c.id, c.s0])) && p.at(100) === p.at(100));
    const seen = new Set(), early = [];
    for (let seed = 1; seed <= 80; seed++) for (const best of [0, 9000]) {
      const q = new ChapterPlan(seed, best, () => 20);
      for (let s = 0; s < 14000;) { const c = q.at(s); s = c.s1 + 0.5; if (c.n > 6 && !c.bonus) { seen.add(c.id); if (c.def.unlock > Math.max(best, c.s0)) early.push(c.id); if (c.n <= 8 && best === 9000) seen.add('vet:' + c.id); } }
    }
    ok('no type before its unlock distance (best distance, or the distance reached)', early.length === 0);
    ok('the tour holds every type once (no repeat before the cycle ends)', new Set(TOUR).size === TOUR.length && CHAPTERS.filter((c) => !c.bonus).every((c) => TOUR.includes(c.id)));
    ok('after the tour: remixes of two rule sets, never the same id twice in a row', plan(new ChapterPlan(7, 0, () => 30)).filter((c) => !c.bonus).every((c, i, a) => (c.n <= TOUR.length ? c.id === TOUR[c.n - 1] : c.def.parts && c.def.parts.length === 2 && c.id !== a[i - 1].id)));
    // (the four region chapters joined the tour after the duel: the window moved from 17000 to 20000 m)
    // walk the real speed curve: order, every new mechanic shows up, something new at least every ~900 m
    {
      const { speedAt } = await import('../src/runner/runner.js'), NEW = ['ekspres', 'ay', 'lazer', 'kopru', 'fuze', 'hareket', 'heyelan', 'turbo', 'neon', 'uzay', 'halka', 'gp', 'gokyuzu', 'tapinak', 'magara', 'kalabalik'], THEMED = ['volkan', 'sakura', 'neon', 'uzay'];
      const all = plan(new ChapterPlan(11, 0, speedAt)), w = all.filter((c) => !c.bonus), before = new Set(), gaps = []; let last = 0;
      for (const c of all) { if (c.s1 > 20000) break; if (c.bonus || !before.has(c.id)) { gaps.push(c.s0 - last); last = c.s0; before.add(c.id); } }      // (a coin-rain bonus is something new too)
      ok('the walk 0..20000 m follows the tour order', w.filter((c) => c.n <= TOUR.length && c.s0 < 20000).every((c) => c.id === TOUR[c.n - 1]));
      ok('every new mechanic and the 6 mechanic chapters (halka, gp, gokyuzu, tapinak, magara, kalabalik) show up within 0..20000 m', NEW.every((id) => w.some((c) => c.id === id && c.s0 < 20000)));
      ok('a chapter with something new at least every 760 m, no repeat of an id before the tour ends (max gap ' + Math.round(Math.max(...gaps)) + ' m)', Math.max(...gaps) <= 760 && w.filter((c) => c.n <= TOUR.length).length === new Set(w.filter((c) => c.n <= TOUR.length).map((c) => c.id)).size);
      ok('chapters name a look (sky) and a one-word label', NEW.every((id) => CHAPTER_BY_ID[id].look && CHAPTER_BY_ID[id].word));
      // themed chapters: a biome of biomes.js, a sky backdrop that exists as a file (and as a BACKDROPS entry), a track palette; two of them inside the first 3 km
      const { BIOMES } = await import('../src/runner/biomes.js'), fs = await import('node:fs'), bsrc = fs.readFileSync(new URL('../src/runner/biomes.js', import.meta.url), 'utf8');
      ok('volkan / sakura / neon / uzay: a real biome, a sky jpg <= 200 KB listed in BACKDROPS, own track colours, a word', THEMED.every((id) => { const d = CHAPTER_BY_ID[id]; return BIOMES.some((b) => b.id === d.biome) && fs.existsSync(new URL('../public/sky/' + d.look.sky + '.jpg', import.meta.url)) && fs.statSync(new URL('../public/sky/' + d.look.sky + '.jpg', import.meta.url)).size <= 200 * 1024 && bsrc.includes(' ' + d.look.sky + ': 0x') && d.ground && d.ground.edge && d.word; }));
      ok('the four themed chapters differ underfoot (distinct track colours)', new Set(THEMED.map((id) => CHAPTER_BY_ID[id].ground.tileA)).size === 4);
      ok('two themed chapters (sakura, volkan) start inside the first 3 km on every seed', [1, 2, 3, 7, 11, 40].every((sd) => { const all = plan(new ChapterPlan(sd, 0, speedAt)); return ['sakura', 'volkan'].every((id) => all.some((c) => c.id === id && c.s0 < 3000)); }));
      ok('themed chapters carry their signature: volkan gaps + rain, sakura hops + pads, neon oncoming, uzay low gravity + gaps', CHAPTER_BY_ID.volkan.gap && CHAPTER_BY_ID.volkan.rain && CHAPTER_BY_ID.sakura.hops && CHAPTER_BY_ID.sakura.pads && CHAPTER_BY_ID.neon.sig === 'oncoming' && CHAPTER_BY_ID.uzay.lowg && CHAPTER_BY_ID.uzay.gap);
    }
    ok('a clean chapter pays 2x', chapterReward(3, true).coins === 2 * chapterReward(3, false).coins && chapterReward(3, true).xp === 2 * chapterReward(3, false).xp);
    ok('chapter pay grows, then stops at chapter 8', chapterReward(2, false).coins < chapterReward(5, false).coins && chapterReward(8, false).coins === chapterReward(30, false).coins);
    ok('the strip is not swallowed by the BÖLÜM catch-all', chapterLine(3, 'BUZ TÜNELİ', (s) => s, false) === 'BÖLÜM 3 · BUZ TÜNELİ' && /^CHAPTER 3 · /.test(chapterLine(3, 'BUZ TÜNELİ', (s) => s, true)));
  }
  // -- every type is passable (a free lane or a jump on every row), builds its signature pieces, adds no pool --
  {
    const base = Object.keys(make({ seed: 1 }).runner.obstacles.pool).sort().join(',');
    for (const c of CHAPTERS) {
      let rows = 0, bad = 0, flakes = 0, samePool = true; const kinds = new Set();
      for (const seed of [1, 2, 3]) {
        const h = make({ seed }), r = h.runner; r.start(seed, null, { chapterPlan: forced([c.id, c.id, c.id], 700) }); r.track.ensure(1900);
        for (const row of r.obstacles.rowsLog) if (row.s > 330 && row.s < 2000) { rows++; if (row.free === 0 && !row.jump) bad++; }
        for (const p of r.track.pieces) kinds.add(p.kind);
        flakes += r.obstacles.picks.filter((q) => q.kind === 'flake').length;
        if (Object.keys(r.obstacles.pool).sort().join(',') !== base) samePool = false;
      }
      ok(c.id + ': every row leaves a free lane or a jump (' + rows + ' rows)', bad === 0 && (c.bonus ? rows <= 30 : rows > 15));
      ok(c.id + ': no new instanced pool (no new draw call)', samePool);
      if (c.set) ok(c.id + ': builds its set piece (' + c.set + ')', kinds.has(c.set));
      if (c.bonus) ok('damar: a coin rain (' + flakes + ' flakes)', flakes > 150);
    }
  }
  // -- the new chapters' signature obstacle really shows up where they live (3.5-5.2 km): at least one per 350 m --
  {
    const SIG = { ekspres: 'oncoming', lazer: 'laser', fuze: 'missile', hareket: 'mover' };
    for (const id in SIG) {
      let cnt = 0;
      for (const seed of [1, 2]) {
        const h = make({ seed }), r = h.runner; r.start(seed, null, { chapterPlan: forced([id], 6000) }); for (let q = 0; q < 12 && r.track.genEnd < 5300; q++) r.track.ensure(5300);
        for (const row of r.obstacles.rowsLog) if (row.s > 3500 && row.s < 5200 && row.pat === SIG[id]) cnt++;
      }
      ok(id + ': the signature row (' + SIG[id] + ') shows up, ' + cnt + " in 2 x 1700 m", cnt >= (id === 'ekspres' ? 6 : 3));
    }
  }
  // -- a run through chapters: name strip, first-entry sentence, pay, clean x2, best chapter, HUD fields --
  {
    localStorage.removeItem('patpat.chapSeen');
    const h = make({ seed: 21 }), r = h.runner, T = [], saved = [], seenC = [];
    Object.assign(h.ctx.meta, { track: (e, d) => { T.push([e, d]); if (e === 'chapter_seen') seenC.push(d.id); } });
    h.ctx.save.setRunnerBestChapter = (n) => saved.push(n);
    r.start(21, null, { chapterPlan: forced(['yamac', 'orman', 'tunel', 'ray'], 250) });
    ok('the plan is the hand-made one', r.chapters && r.chapters.segs.length === 4 && r.track.chapterAt(10).id === 'yamac');
    goLive(h); const c0 = r.coins;
    let k = 0; while (r.b.s < 255 && k++ < 3000) step(h);
    ok('run start: a 1 s strip names chapter 1', h.log.ui.some((x) => (x[0] === 'banner' || x[0] === 'runnerChapter') && /^CHAPTER 1 · /.test(x[1])));
    ok('first entry: chapter_seen is reported once', seenC.filter((i) => i === 'yamac').length === 1);
    step(h, 80);
    ok('first entry: one sentence is shown', h.log.ui.some((x) => x[0] === 'toastSoft' && /slide|lane|jump/i.test(x[1])));
    ok('chapter 1 -> 2: the end pays 2x (no crash) and chapter_end is reported', r.chap.id === 'orman' && T.some((x) => x[0] === 'chapter_end' && x[1].n === 1 && x[1].clean === true && x[1].coins === chapterReward(1, true).coins) && r.coins - c0 >= chapterReward(1, true).coins);
    step(h, 100);
    ok('the strip names chapter 2', h.log.ui.some((x) => (x[0] === 'banner' || x[0] === 'runnerChapter') && /^✓ CHAPTER 2 · /.test(x[1])));
    r.crashes++;
    while (r.b.s < 505 && k++ < 6000) step(h);
    step(h, 60);
    const ends = T.filter((x) => x[0] === 'chapter_end');
    ok('a chapter with a crash pays only 1x', ends.length === 2 && ends[1][1].clean === false && ends[1][1].xp === chapterReward(2, false).xp && ends[1][1].coins === chapterReward(2, false).coins);
    ok('one line per border: no end card, no pay toast (the ✓ says it)', !h.log.ui.some((x) => (x[0] === 'toastSoft' || x[0] === 'banner') && /CHAPTER! x2|CHAPTER COMPLETE/.test(x[1])) && !h.log.ui.some((x) => x[0] === 'runnerCard' && x[3] === 'lm'));
    r.die('wall'); { let kk = 0; while (r.state !== 'over' && kk++ < 300) step(h, 1, false); }
    const endp = T.filter((x) => x[0] === 'endless_end').pop();
    ok('run end carries the chapter fields (chapters, cleanChapters, chapterXp, bestChapter)', !!endp && endp[1].chapters === 2 && endp[1].cleanChapters === 1 && endp[1].chapterXp === chapterReward(1, true).xp + chapterReward(2, false).xp && endp[1].bestChapter === 3);
    ok('best chapter is tracked and handed to save.setRunnerBestChapter', r.bestChapter === 3 && saved.includes(3));
    const st = h.log.ui.filter((x) => x[0] === 'runnerStats').pop(), info = st && st[7];
    ok('runnerStats carries the HUD fields', !!info && info.chapter === 3 && info.chapterId === 'tunel' && info.chapterName === 'BUZ TÜNELİ' && info.chapterFrac >= 0 && info.chapterFrac <= 1 && info.chapterLeft >= 0 && info.bestChapter === 3 && typeof info.chapterBonus === 'boolean' && 'goalKind' in info);
    const h2 = make({ seed: 22 }), r2 = h2.runner; localStorage.removeItem('patpat.chapSeen');
    r2.start(22, null, { chapterPlan: forced(['cig', 'duello', 'damar'], 700) }); goLive(h2);
    r2.gap = 14; step(h2, 5);
    ok('ÇIĞ KAÇIŞI: the Yeti is pinned right behind you and the pace is +10%', r2.gap <= 6.5 + 1e-6 && Math.abs(r2.chapSpd - 1.1) < 1e-9);
  }
  // -- YETİ DÜELLOSU: the Yeti boss belongs to it; 3 boulder near-misses stun it --
  {
    const h = make({ seed: 23 }), r = h.runner; r.start(23, null, { chapterPlan: forced(['duello', 'yamac'], 700) }); goLive(h);
    let k = 0; while (!r.boss && k++ < 4000) step(h);
    ok('the duel chapter starts the Yeti boss (17 s)', !!r.boss && r.boss.dur === 17);
    const c0 = r.coins, s0 = r.score;
    for (let i = 0; i < 2; i++) r.handle({ type: 'near', toughness: 3, side: 1, s: r.b.s, u: 0, boulder: true });
    ok('two boulder near-misses: counted, not yet stunned', r.duelNear === 2 && r.boss && !r.boss.stun);
    r.handle({ type: 'near', toughness: 3, side: 1, s: r.b.s, u: 0, boulder: true });
    ok('the third stuns the Yeti: the duel is won on the spot (same prize) and he drops ahead to be ridden', r.boss === null && r.coins - c0 === 200 && r.score > s0 && r.ride.busy);      // (YETI'YE BIN replaced the 2.4 s fall-back; check-yetiride covers the ride)
    r.handle({ type: 'near', toughness: 3, side: 1, s: r.b.s, u: 0 });
    ok('an ordinary near-miss is not a duel point', r.duelNear === 3);
    k = 0; while (r.boss && k++ < 600) step(h);
    ok('the boss ends and nothing else schedules one (the old 2.5 km schedule is off)', !r.boss && r.nextBossS === Infinity);
  }
  // -- the chapter gate: a portal arch within 120 m of most chapter starts (a biome portal at the start counts); the pay does not depend on it --
  {
    let tot = 0, gated = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const r = make({ seed }).runner; far(r, 9000);
      const gates = r.obstacles.obs.filter((o) => o.kind === 'portal').map((o) => o.s);
      for (const c of r.chapters.segs.filter((q) => q.s0 > 100 && q.s0 < 8600 && !q.fork)) { tot++; if (gates.some((x) => x >= c.s0 - 1 && x < c.s0 + 120)) gated++; }
    }
    ok('chapter gates: ' + gated + ' of ' + tot + ' chapter starts have one within 120 m (>= 60%)', gated >= 0.6 * tot);
  }
  // -- Sonic rings: round set pieces are rare and never repeat back to back. Over 0..6000 m of 12 normal plans: 3-5 round pieces (loop / corkscrew / helix / half-pipe),
  //    no two equal kinds adjacent (a double loop counts as one), a double loop only after 3 km and >= 5 km apart, the first loop before 700 m, none across a chapter border, every ring 11-16 m and completable at the plan pace (the strips' +30 % covers what the pace lacks) --
  {
    const RND = { loop: 1, corkscrew: 1, helix: 1, halfpipe: 1, tube: 1 }, TURN = { loop: 1, corkscrew: 1, helix: 1, halfpipe: 1 };
    let minRound = 99, maxRound = 0, minLoops = 99, firstMax = 0, across = 0, badR = 0, badV = 0, dbl = 0, nLoops = 0, full = 0, adj = 0, dblEarly = 0, dblNear = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const r = make({ seed }).runner; far(r, 6200);   // (ensure() builds at most 64 pieces per call)
      const P = r.track.pieces.filter((p) => p.s0 < 6000), rd = P.filter((p) => RND[p.kind]), lp = P.filter((p) => p.kind === 'loop');
      const tr = P.filter((p) => TURN[p.kind]).filter((p, i, a) => !(p.kind === 'loop' && i && a[i - 1].kind === 'loop' && Math.abs(p.s0 - a[i - 1].s1) < 1));      // (a double loop is one round piece)
      for (let i = 1; i < tr.length; i++) if (tr[i].kind === tr[i - 1].kind) adj++;
      minRound = Math.min(minRound, tr.length); maxRound = Math.max(maxRound, tr.length); minLoops = Math.min(minLoops, lp.length); if (tr.length >= 3 && tr.length <= 5) full++; firstMax = Math.max(firstMax, lp.length ? lp[0].s0 : 9999);
      across += rd.filter((p) => p.kind !== 'tube' && r.chapters.at(p.s0) !== r.chapters.at(p.s1 - 0.1)).length;
      for (const p of lp) { nLoops++; const L = p.loop; if (L.R < 11 - 1e-6 || L.R > 16 + 1e-6) badR++; if (L.minSpeed > 1.3 * L.plannedSpeed) badV++; }
      const dl = lp.filter((p, i) => i && Math.abs(p.s0 - lp[i - 1].s1) < 1);
      dbl += dl.length; dblEarly += dl.filter((p) => p.s0 < 3000).length; dblNear += dl.filter((p, i) => i && p.s0 - dl[i - 1].s0 < 5000).length;
    }
    // (the chapters with a signature hazard of their own, the coin rain and the boss stretch are skipped, so a plan with few eligible chapters falls a ring short: >= 6 incl. >= 3 loops in 9 of 12 plans, never below 5 / 1)
    ok(`round pieces in 0..6000 m: 3-5 in ${full} of 12 plans (need 9), fewest ${minRound} / most ${maxRound} (need 2..6), loops per plan >= ${minLoops} (need 1)`, full >= 9 && minRound >= 2 && maxRound <= 6 && minLoops >= 1);
    ok(`never the same round kind twice in a row (${adj} repeats)`, adj === 0);
    ok(`the first loop comes before 900 m = ~35 s, like the 700 m of the slower pace (latest ${Math.round(firstMax)} m)`, firstMax < 900);
    ok('no corkscrew / helix / half-pipe / loop across a chapter border', across === 0);
    ok(`all ${nLoops} rings are 11-16 m in radius and need at most 1.3x the planned pace (${badR} / ${badV} outside)`, badR === 0 && badV === 0);
    ok(`double loops are rare: ${dbl} in 12 plans, ${dblEarly} before 3 km, ${dblNear} less than 5 km after another`, dbl <= 6 && dblEarly === 0 && dblNear === 0);
    // a ball that enters at plan speed gets through: the real runner, no input, nothing can hurt it but a fall
    const h = make({ seed: 3 }), r = h.runner; goLive(h);
    far(r, 1100);
    const L = r.track.pieces.find((p) => p.kind === 'loop').loop;
    let minV = 1e9, k = 0, camK = 0; while (r.b.s < L.s1 + 30 && r.state === 'play' && k++ < 6000) { step(h); if (r.b.s > L.s0 && r.b.s < L.s1) minV = Math.min(minV, r.b.vs); if (r.b.s > L.s1 + 20) camK = r.camLoopK; }
    ok(`a ball at the plan pace gets through the ring (still playing at ${Math.round(r.b.s)} m, slowest inside ${minV.toFixed(1)} m/s, needs ${L.minSpeed.toFixed(1)})`, r.state === 'play' && r.b.s > L.s1 + 25 && minV >= L.minSpeed * 0.98);
    ok('the ring camera lets go again after the exit', camK < 0.15);
    // the ring camera keeps the ball in frame in every frame, through the entry blend, a single and a double loop (NDC inside 0.9; chase-camera frames are not judged)
    for (const dbl of [false, true]) {
      const g = make({ seed: 7 }), q = g.runner; goLive(g); q.track.features.junction = false; q.yetiHoldT = 99;
      const T = q.track, SEG = { def: {}, s0: 0, s1: 1e9, bonus: false };
      if (dbl) { T.chapterAt = () => SEG; T._q.unshift('loop', 'loop'); T._nextRound = 1e9; for (let i = 0; i < 12 && T.pieces.filter((p) => p.kind === 'loop' && p.s0 > q.b.s).length < 2; i++) T.ensure(T.genEnd + 30); } else far(q, 1500);
      const rings = T.pieces.filter((p) => p.kind === 'loop').map((p) => p.loop), a0 = rings[0], z1 = rings[dbl ? 1 : 0].s1, cam = q.ctx.camera, nd = new THREE.Vector3();
      let guard = 0, out = 0, seen = 0, mk = 9;
      while (q.b.s < a0.s0 - 45 && guard++ < 9000) { step(g); q.b.vs = Math.max(q.b.vs, 30); }
      guard = 0;
      while (q.b.s < z1 + 40 && guard++ < 4000) {
        step(g); q.b.vs = Math.max(q.b.vs, 30);
        if (q.camLoopK < 0.02) continue;
        seen++; cam.updateMatrixWorld(); nd.copy(q.ctx.ball.group.position).project(cam);
        if (Math.abs(nd.x) > 0.9 || Math.abs(nd.y) > 0.92 || nd.z > 1) out++;
        if (q.b.s > a0.s0 - 5 && q.b.s < z1) mk = Math.min(mk, q.camLoopK);
      }
      ok(`${dbl ? 'double' : 'single'} loop: the ball stays on screen in all ${seen} ring-camera frames (${out} outside)` + (dbl ? `, the side camera stays on both rings (it eases toward the chase rig in the gap so the ball clears the second ring's wall) (lowest blend ${mk.toFixed(2)})` : ''), seen > 60 && out === 0 && (!dbl || mk > 0.6));
    }
  }
  // -- upgrades: start size, melt resistance, magnet range, power durations; the score share is capped at 25% --
  {
    const val = { topSize: 0.75, topMelt: 0.3, topMagnet: 1.75 };      // (meta.upgradeValue of level 5)
    const fresh = make({ seed: 31 }), maxed = make({ seed: 31 });
    Object.assign(maxed.ctx.meta, { upgradeValue: (id) => val[id] || 0, duration: (kk) => ({ magnet: 20, x2: 24, superjump: 20, rocket: 9 })[kk] || 0, charLevel: () => 5 });
    maxed.ctx.save.perm = () => ({ speed: 5 });
    fresh.runner.start(31, null, {}); maxed.runner.start(31, null, {});
    const a = fresh.runner, b = maxed.runner;
    const dT = b.tier + b.grow - (a.tier + a.grow);      // (the weekly mutator may start higher: the start size is capped below the top tier)
    ok('fresh save: nothing changes (melt x1, no magnet range, no extra size)', a.meltK === 1 && a.magnetRadius() === 0 && a.upTier === 0 && a.upSize === 0);
    ok('maxed save: start size up to +0.75 tier (never past the top tier), melt x0.7', dT > 0.45 && dT <= 0.75 + 1e-9 && b.tier + b.grow < 4 && Math.abs(b.meltK - 0.7) < 1e-9);
    b.magnetT = 5; a.magnetT = 5;
    ok('magnet range +1.75 m while a magnet is on', Math.abs(b.magnetRadius() - a.magnetRadius() - 1.75) < 1e-9);
    a.magnetT = 0; b.magnetT = 0;
    goLive(fresh); goLive(maxed);
    let worst = 0;
    for (const flow of [0, 6, 20, 60]) for (const x2 of [false, true]) for (const near of [0, 5]) {
      for (const r of [a, b]) { r.flow = flow; r.nearChain = near; r.x2T = 0; r.x2Up = 0; if (x2) r.handle({ type: 'pickup', kind: 'x2', value: 1, s: r.b.s, u: 0, h: 1 }); }
      worst = Math.max(worst, b.mult / a.mult);
    }
    ok('maxed save: the multiplier is at most 1.25x a fresh save at equal play (worst ' + worst.toFixed(3) + ')', worst <= 1.25 + 1e-9 && worst > 1.1);
    for (const r of [a, b]) { r.x2T = 0; r.x2Up = 0; r.flow = 20; }
    let ma = 0, mb = 0, va = 0, vb = 0;      // the score a metre pays is vs * mult: compare the distance-weighted multiplier over 15 s of the same play (random pickups would only add noise)
    for (let i = 0; i < 900; i++) { step(fresh); step(maxed); ma += a.mult * a.b.vs; va += a.b.vs; mb += b.mult * b.b.vs; vb += b.b.vs; if (i % 100 === 50) { a.addFlow(2); b.addFlow(2); } }
    const ratio = (mb / vb) / (ma / va);
    ok('equal play: the score a metre pays is within 1.25x of a fresh save (' + ratio.toFixed(3) + ')', ratio <= 1.25 + 1e-6 && ratio >= 1);
    const sk = (id, level) => { const x = make({ seed: 33 }); x.ctx.save.selected = () => id; x.ctx.meta.charLevel = () => level; x.runner.start(33, null, {}); return x.runner; };
    ok('nazar: Yeti starts 3 m farther at level 1, 7 m at level 5', sk('nazar', 1).gapBonus === 3 && sk('nazar', 5).gapBonus === 7);
    ok('simit: a second forgiven crash from level 4', sk('simit', 1).simitMax === 1 && sk('simit', 4).simitMax === 2);
    ok('penguen: more followers with level', sk('penguen', 1).penN === 1 && sk('penguen', 5).penN === 3);
    { const x = sk('kofte', 5), y = sk('kofte', 1); x.handle({ type: 'pickup', kind: 'magnet', value: 1, s: 0, u: 0, h: 1 }); y.handle({ type: 'pickup', kind: 'magnet', value: 1, s: 0, u: 0, h: 1 }); ok('kofte: magnet lasts 1.7x at level 5, 1.3x at level 1', Math.abs(x.magnetT / y.magnetT - 1.7 / 1.3) < 1e-6); }
    { const x = make({ seed: 34 }); x.ctx.meta.charLevel = () => { throw new Error('x'); }; x.ctx.meta.upgradeValue = () => { throw new Error('x'); }; ok('a broken meta never breaks the run', (() => { try { x.runner.start(34, null, {}); step(x, 5); return true; } catch (e) { return false; } })()); }
  }
}

// ---------- SONIC LAYER: bunny hop, momentum / BLAST, dive bounce, hold + slide jump, growth, gear shift, opening shot, Yeti presence ----------
{
  const { RCFG } = await import('../src/runner/runner.js'), ago = (t) => RCFG.jumpBuf - t;      // what is left of the jump buffer t seconds after the press
  const air = (r, vh, buf) => { r.grounded = false; r.b.vh = vh; r.b.h = r.groundAt(r.b.s, r.b.u) + 0.2; r.jumpBufT = buf; };
  const spy = (r) => { const out = []; const oj = r.jump.bind(r); r.jump = (v, f, hp) => { oj(v, f, hp); out.push({ vh: r.b.vh, hop: !!hp }); }; return out; };
  // bunny hop: a press <= 0.12 s before touchdown chains, each hop springs 2% higher and adds 0.35 m/s; a late press is a plain jump; standing breaks the chain
  const h = make({ seed: 41 }), r = h.runner; goLive(h); const jv = spy(r);
  air(r, -10, ago(0.07)); step(h, 3);
  ok('hop 1: a press 80 ms before touchdown is a perfect hop (hopN 1, +2% jump)', r.hopN === 1 && jv.length === 1 && jv[0].hop && jv[0].vh >= 8.5 * 1.02 - 1e-6 && Math.abs(r.hopV - 0.35) < 1e-9);
  r.grounded = false; r.b.vh = -10; r.b.h = r.groundAt(r.b.s, r.b.u) + 0.2; r.jumpBufT = ago(0.07); step(h, 3);
  ok('hop 2: the chain grows (hopN 2, hopV 0.7, +4%)', r.hopN === 2 && Math.abs(r.hopV - 0.7) < 1e-9 && jv[1].vh >= 8.5 * 1.04 - 1e-6 && r.mom > 0.05);
  ok('a perfect hop is called out once with its one-word label', h.tags.filter((t) => t.main === 'TAVŞAN!').length === 1);
  step(h, 60); ok('standing on the snow 0.25 s breaks the chain, hopV then drains', r.hopN === 0 && r.hopV < 0.7);
  const h2 = make({ seed: 41 }), r2 = h2.runner; goLive(h2);
  air(r2, -10, ago(0.13)); step(h2, 3); ok('a press 0.12-0.15 s early is a plain buffered jump (no hop, no penalty)', r2.hopN === 0 && r2.jumps === 1 && !r2.grounded);
  const h3 = make({ seed: 41 }), r3 = h3.runner; goLive(h3);
  air(r3, -10, 0); while (!r3.grounded) step(h3); swipe(h3, 0, -45); step(h3, 2);
  ok('a press right AFTER touchdown (within 120 ms) is a perfect hop', r3.hopN === 1);
  const h3b = make({ seed: 41 }), r3b = h3b.runner; goLive(h3b);
  air(r3b, -10, 0); while (!r3b.grounded) step(h3b); step(h3b, 8); swipe(h3b, 0, -45); step(h3b, 2);
  ok('a press 133 ms after touchdown is a plain jump', r3b.hopN === 0 && r3b.jumps === 1);
  // hold jump (+2.2 m/s after 0.10 s with the finger down) and slide-jump (jump out of a duck keeps the arc, +2.5 m/s of pace)
  const hA = make({ seed: 44 }), hB = make({ seed: 44 }); goLive(hA); goLive(hB);
  hA.runner.jump(8.5, false); hB.runner.jump(8.5, false); hA.ctx.input.down = true; hB.ctx.input.down = false; step(hA, 7); step(hB, 7);
  ok('finger still down 0.10 s after take-off: +2.2 m/s of lift; a flick is unchanged', Math.abs(hA.runner.b.vh - hB.runner.b.vh - 2.2) < 0.05);
  const hS = make({ seed: 44 }); goLive(hS); hS.runner.duckT = 0.3; hS.runner.jump(8.5, false);
  ok('slide-jump: full arc, +2.5 m/s of pace', hS.runner.b.vh === 8.5 && hS.runner.hopV >= 2.5 - 1e-9 && hS.runner.mom > 0);
  // momentum / BLAST
  const m = make({ seed: 42 }), q = m.runner; goLive(m);
  for (let i = 0; i < 10; i++) q.handle({ type: 'near', toughness: 3, side: 1, s: q.b.s, u: 0 });
  step(m, 2); const tB = q.topV;
  ok('ten near misses fill the meter: BLAST 6 s, meter drains with the clock', q.blastT > 5.9 && q.blastT <= 6 && q.mom > 0.9);
  const e0 = q.evK; for (let i = 0; i < 150; i++) { q.blastT = 3; q.hopV = 0; step(m, 1); }
  ok('BLAST: the pace swells to +25 % over about a second and a half, never at once', e0 < 0.05 && Math.abs(q.evK - 0.25) < 0.01 && tB < q.topV);
  for (let i = 0; i < 200; i++) { q.blastT = 0; q.hopV = 0; q.dashT = 0; q.sprK = 0; q.mom = 0.5; step(m, 1); } ok('half a meter = +5 % pace (never below the plain pace)', Math.abs(q.evK - 0.05) < 0.03);
  q.mom = 1; q.blastT = 6; const calls = []; q.obstacles.resolve = (id, sm) => calls.push(sm); q.b.vs = 30;
  q.handle({ type: 'hit', toughness: 3, kind: 'crate', id: -5, headOn: true, s: q.b.s, u: q.b.u, color: 0x886644 });
  ok('BLAST smashes a toughness-3 blocker with no slow-down', calls[0] === true && q.b.vs === 30);
  q.invulnT = 0; q.critterHit();
  ok('a crash ends BLAST and keeps 40% of the meter', q.blastT === 0 && q.mom <= 0.4 + 1e-9 && q.hopN === 0);
  q.mom = 0.8; q.blastT = 0; q.momIdle = 0; for (let i = 0; i < 14 * 60; i++) q.sonicTick(DT);
  ok('4 s idle, then 0.03 per second', Math.abs(q.mom - 0.5) < 0.01);
  q.mom = 0.5; q.momIdle = 0; q.addMom(0.2); ok('a gain restarts the idle timer', q.momIdle === 0 && q.mom > 0.69);
  // dive: homing, bounce chain, a dive with nothing under it
  const d = make({ seed: 45 }), e = d.runner; goLive(d);
  e.obstacles.critters.spawnGroup({ species: 'penguin', s: e.b.s + 8, lane: 2, n: 1, spacing: 2, vc: 0.2, hopTo: -1, second: -1, seed: 3 });
  e.grounded = false; e.b.vh = 2; e.b.h = 1.2; e.dive();
  ok('a dive with a critter 8 m ahead steers into its lane and slams (out of reach: the plain -20)', e.lane === 1 && e.b.vh === -20 && e.diveAir);
  { const x = make({ seed: 45 }), y = x.runner; goLive(x); y.b.vs = 21; y.obstacles.critters.spawnGroup({ species: 'penguin', s: y.b.s + 3, lane: 1, n: 1, spacing: 2, vc: 0.2, hopTo: -1, second: -1, seed: 4 }); y.grounded = false; y.b.vh = 1; y.b.h = 1.2; y.dive();
    ok('a critter in reach: the slam is aimed (slower than -20, still downward)', y.b.vh < -1 && y.b.vh > -20 && y.diveAir); }
  for (const [ds, h0] of [[3.2, 1.6], [4, 2.5], [6, 3.5], [8, 4.5]]) {
    const x = make({ seed: 45 }), y = x.runner; goLive(x); y.b.vs = 21; y.obstacles.critters.spawnGroup({ species: 'penguin', s: y.b.s + ds, lane: 1, n: 1, spacing: 2, vc: 0.2, hopTo: -1, second: -1, seed: 4 });
    y.grounded = false; y.b.vh = 1; y.b.h = y.groundAt(y.b.s, y.b.u) + h0; const vh0 = y.vhDbg = 0; y.dive(); const vd = y.b.vh; let k = 0; while (y.stompTotal === 0 && !y.grounded && k++ < 90) step(x);
    ok('an aimed dive from ' + h0 + ' m at a critter ' + ds + ' m ahead stomps it (vh ' + vd.toFixed(1) + ', ' + k + ' frames)', y.stompTotal === 1 && y.diveN === 1);
  }
  e.diveAir = true; e.handle({ type: 'critter', stomp: true, id: 99, kind: 'x' });
  ok('dive-stomp: bounce 12, diveN 1, mom up', e.b.vh >= 12 && e.diveN === 1 && !e.diveAir && e.mom >= 0.12 - 1e-9 && !e.duckOnLand);
  e.diveAir = true; e.handle({ type: 'critter', stomp: true, id: 98, kind: 'x' });
  ok('the next dive-stomp bounces 0.8 higher and is labelled', e.b.vh >= 12.8 - 1e-9 && e.diveN === 2 && d.tags.some((t) => t.main === 'ÇAK x2'));
  const d2 = make({ seed: 45 }), f = d2.runner; goLive(d2);
  f.grounded = false; f.b.vh = -6; f.b.h = f.groundAt(f.b.s, f.b.u) + 0.5; f.dive(); const m0 = f.mom; let k0 = 0; while (!f.grounded && k0++ < 60) step(d2); step(d2, 1);
  ok('a dive with nothing under it keeps the slam + duck and pays a little momentum', f.duckT > 0 && f.b.vh === 0 && !f.diveAir && f.mom > m0);
  // growth payoff, gear shift
  const g = make({ seed: 46 }), t = g.runner; goLive(g);
  t.tier = 1; t.grow = 0.99; t.addSnow(0.05);
  ok('tier-up: the ball swells 25% past its new size, tag, and nothing slows or freezes', t.tier === 2 && t.rShown >= t.b.r * 1.2 && !(t.warpT > 0) && !(t.hitStop > 0) && g.tags.some((x) => x.main === 'BÜYÜDÜN!' && x.sub === 'BOY 3'));
  step(g, 30); ok('and eases back within half a second', Math.abs(t.rShown - t.b.r) < 0.02);
  t.b.s = 700; const kick0 = t.kick; t.progression(DT);
  ok('a speed step is heard (gear rush), never a jerk: no kick, no held beat', t.speedTier === 1 && t.gearT > 0 && t.kick <= kick0);
  // opening shot + Yeti presence
  const o = make({ seed: 47 }), u = o.runner; step(o, 6);
  const Y = u.yeti; u.ctx.camera.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(Y.mesh); let lo = 9, hi = -9;
  for (const x of [bb.min.x, bb.max.x]) for (const yy of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { const pr = new THREE.Vector3(x, yy, z).project(u.ctx.camera); lo = Math.min(lo, pr.y); hi = Math.max(hi, pr.y); }
    ok('opening shot: countdown, camera high and wide, the whole Yeti in frame (>= 25% of the view height)', u.introK === 1 && Y.group.visible && Y.fit >= 0.65 && (hi - lo) / 2 >= 0.25 && lo >= -1.15 && hi <= 1);      // (the sim camera has no +9 degrees of FOV boost: the Yeti fits at 0.67 here and ~0.94 in the browser, where open_0..2 show it whole)
  let kk = 0; while (u.introE < 2.4 && kk++ < 400) step(o);
  const want = (7.8 + 2.4 * u.rShown + 1.6 * u.evK) * (u.ctx.camera.aspect > 1 ? 1.18 : 1);
  ok('by ~2.4 s after go it is the normal chase rig (introK 0, back distance within 0.15 m)', u.introK === 0 && Math.abs(u.camBackS - want) < 0.15);
  const rt = make({ seed: 48 }); let roars = 0; rt.ctx.audio = new Proxy({}, { get: (_, k2) => (k2 === 'roar' ? () => { roars++; } : () => {}) });
  rt.runner.start(49, null, { retry: true }); const wr = rt.runner;
  ok('retry: no hold, no opening shot, no roar sound', wr.countT === 0 && wr.introK0 === 0 && roars === 0);
  goLive(rt); step(rt, 40); ok('and it is still the plain chase view half a second later', wr.introK === 0);
  const pr = make({ seed: 49 }), w = pr.runner; goLive(pr); w.introK0 = 0; w.introK = 0; w.gap = 16; w.time = 10; w.yetiHoldT = 99; step(pr, 4);
  ok('first 20 s: the Yeti stays in the picture even with the gap at 16 (visual only)', w.yeti.group.visible && w.gapV <= 12 && w.gap <= 9);
  const g0 = w.gap, v0 = w.gapV; w.lungeCd = 0; let vmax = 0; for (let i = 0; i < 70; i++) { step(pr); vmax = Math.max(vmax, w.gapV); }
  ok('lunge: it swells toward the camera for ~0.9 s, this.gap never changes', vmax >= v0 + 0.5 && w.gap === g0);
  { const dv = make({ seed: 52 }), q = dv.runner; goLive(dv); q.introK0 = 0; q.introK = 0; q.yetiHoldT = 99; q.tipsSeen = {}; q.obstacles.critters.reset?.();
    q.obstacles.critters.spawnGroup({ species: 'penguin', s: q.b.s + 16, lane: 1, n: 1, spacing: 2, vc: 0.2, hopTo: -1, second: -1, seed: 5 }); step(dv, 3);
    ok('dive lesson: the first critter ahead (< 26 m) gets the gold ring', !!q.cring && q.cring.visible); }
  w.mom = 0.8; w.lungeT = 0; w.lungeCd = 99; step(pr, 120); ok('while blasting it falls away (visual)', w.yFall > 2.9);
  const lv = (() => { try { return levelById(1); } catch { return null; } })();
  if (lv) { const c = make({ seed: 50, level: lv }).runner; ok('campaign levels have none of it (no meter, no shot, plain pace)', c.introK0 === 0 && (c.addMom(1), c.mom === 0)); }
}
// ---------- RUSH MECHANICS (borrowed from other games) ----------
// FLAKE BURST (Sonic ring loss): a hit that is not the end sprays min(12, 20 % of the held flakes, >= 4) of them, 3 s to pick them up again
{
  const h = make({ seed: 61 }), r = h.runner; goLive(h); r.tier = 2; r.coins = 30; r.invulnT = 0; r.yetiHoldT = 99;
  r.crash({ kind: 'static', id: -1, u: 0, headOn: true });
  const live = () => r.obstacles.picks.filter((k) => k.ttl && k.alive);
  ok(`flake burst: 20 % of 30 flakes = 6 dropped (${r.burstN}), held ${r.coins}, each with a 3 s life`, r.burstN === 6 && r.coins === 24 && live().length === 6 && live().every((k) => Math.abs(k.ttl - r.obstacles.time - 3) < 0.05));
  const ks = live().slice(); let got = 0; r.obstacles.time += 0; for (const k of ks.slice(0, 5)) { r.b.s = k.s; r.b.u = k.u; r.b.h = k.h; step(h, 1); }
  got = r.burstGot; r.invulnT = 1e9;
  ok(`flake burst: flying through them picks them up again (${got} of 6)`, got >= 5 && r.coins >= 24 + got);
  r.flow = 0; const sc0 = r.score; r.hitStop = 0; r.burstT = 0.01; step(h, 3);
  ok('flake burst: 70 % or more back = GERİ ALDIN (+1 flow, +100 x mult)', r.flow >= 0.9 && r.score - sc0 >= 100 && r.burstN === 0);
  const g = make({ seed: 62 }), q = g.runner; goLive(g); q.tier = 2; q.coins = 30; q.invulnT = 0; q.yetiHoldT = 99; q.crash({ kind: 'static', id: -1, u: 0, headOn: true });
  q.hitStop = 0; q.obstacles.time += 3.2; step(g, 3);
  ok('flake burst: an uncollected flake is gone after 3 s', q.obstacles.picks.filter((k) => k.ttl && k.alive).length === 0 && q.burstGot === 0);
  const f = make({ seed: 63 }).runner; goLive({ runner: f, ctx: f.ctx }); f.tier = 2; f.coins = 6; f.crash({ kind: 'static', id: -1, u: 0, headOn: true });
  ok('flake burst: with fewer than 10 flakes held nothing drops (no early-game sting)', f.burstN === 0 && f.coins === 6);
}
// SPRING-DASH CHAIN: panel -> spring -> panel, each link inside 3.2 s adds a dash (+18 % pace), a skipped link ends it
{
  const h = make({ seed: 64 }), r = h.runner; goLive(h); r.yetiHoldT = 99; r.hitStop = 0;
  r.addMom = () => {}; step(h, 30); const base = r.topV;
  r.handle({ type: 'pad', kind: 'boost', value: 1, power: 1, onBeat: false }); step(h, 20);
  r.handle({ type: 'pad', kind: 'spring', value: 1, power: 1.55, onBeat: false }); step(h, 20);
  r.handle({ type: 'pad', kind: 'boost', value: 1, power: 1, onBeat: false }); step(h, 20);
  r.handle({ type: 'pad', kind: 'spring', value: 1, power: 1.55, onBeat: false }); step(h, 2);
  ok(`dash chain: 4 links (panel, spring, panel, spring) = chain x${r.turboN}, dash ${r.dashT.toFixed(1)} s`, r.turboN === 4 && r.dashT >= 2.2);
  ok(`dash chain: the pace swells toward +15 % while the dash lasts (${(r.topV / base).toFixed(3)})`, r.topV / base > 1.07 && r.topV / base < 1.2);
  step(h, 320); ok(`dash chain: a skipped link (3.2 s with no panel) ends the chain (${r.turboN}, ${r.dashT.toFixed(2)})`, r.turboN === 0 && r.dashT <= 0);
  let ch = 0, alt = 0;
  for (let sd = 1; sd <= 24; sd++) { const t = make({ seed: sd }).runner; far(t, 4000); const os = t.obstacles.obs.filter((o) => o.chain); ch += os.length; if (os.some((o) => o.kind === 'spring') && os.some((o) => o.kind === 'strip')) alt++; }
  ok(`dash chain: generated chains alternate panel and spring (${alt} of 24 plans have both, ${ch} links)`, alt >= 1);
}
// HOVERBOARD: 8 s of flight at 4.5 m over everything, a lane of 28 sky flakes, a down swipe lands early, then the snow again
{
  const h = make({ seed: 65 }), r = h.runner; goLive(h); r.yetiHoldT = 99; r.hitStop = 0; r.tipsSeen = {};
  const c0 = r.crashes, sc0 = r.b.s;
  r.handle({ type: 'pickup', kind: 'board', value: 1, s: r.b.s, u: 0, h: 1 });
  const sky = r.obstacles.picks.filter((k) => k.kind === 'flake' && k.alive && k.h > 4.4 && k.h < 5.6).length;
  step(h, 48, false);
  ok(`hoverboard: up to 4 m within 0.8 s (h ${r.b.h.toFixed(1)}), ${sky} sky flakes ahead`, r.b.h >= 4 && sky >= 20 && r.boardOn && r.rocketT > 6);
  let k = 0; r.meltK = 0; while (r.rocketT > 0 && k++ < 700) step(h, 1, false);
  ok(`hoverboard: 8 s over the obstacles without one crash (${(r.b.s - sc0) | 0} m flown, crashes ${r.crashes - c0})`, r.crashes === c0 && r.state === 'play' && k * DT >= 7 && k * DT <= 8.5);
  step(h, 60, false); ok('hoverboard: it ends and the ball is back on the snow within 1.5 s', !r.boardOn && r.grounded && r.b.h < 1.5);
  const g = make({ seed: 65 }), q = g.runner; goLive(g); q.yetiHoldT = 99; q.hitStop = 0; q.handle({ type: 'pickup', kind: 'board', value: 1, s: q.b.s, u: 0, h: 1 }); step(g, 40, false);
  q.dive(); step(g, 3, false); ok('hoverboard: a down swipe ends the flight early', !q.boardOn && q.rocketT <= 0);
  let sp = 0; for (let sd = 1; sd <= 8; sd++) { const t = make({ seed: sd }).runner; far(t, 6000); sp += t.obstacles.picks.filter((x) => x.kind === 'board').length; }
  ok(`hoverboard: about one per 700 m (${sp} in 8 x 6 km)`, sp >= 20 && sp <= 90);
}
// DRIFT TURBO: hold a finger on a bend 0.25 s, charge to blue (0.9 s) / orange (1.8 s), let go for +18 % / +30 % pace, nothing below the blue stage
{
  const drive = (hold) => {
    const h = make({ seed: 66 }), r = h.runner; goLive(h); r.yetiHoldT = 99; r.hitStop = 0; far(r, 1200); r.addMom = () => {};
    let c = 0, s0 = 0; for (let s = 150; s < 1100; s += 1) if (Math.abs(r.track.curvature(s)) > 0.02 && Math.abs(r.track.curvature(s + 10)) > 0.02) { s0 = s; break; }
    r.b.s = s0; r.grounded = true; step(h, 5); const base = r.topV; r.mom = 0;
    h.fire('pointerdown', { clientX: 200, clientY: 500 }); let t = 0; while (t < hold) { r.b.s = s0; r.grounded = true; r.b.h = r.groundAt(r.b.s, r.b.u); step(h, 1); t += DT; }
    const d = r.drift; h.fire('pointerup', { clientX: 200, clientY: 500 }); step(h, 3); return { r, d, base, h };
  };
  const a = drive(1.3), b = drive(2.3), c = drive(0.3), n = drive(0);
  ok(`drift: a 1.3 s hold on a bend is blue (charge ${a.d.toFixed(2)}), release = up to +18 % for 1.2 s`, a.d >= 1 && a.d < 2 && Math.abs(a.r.driftT - 1.2) < 0.1 && Math.abs(a.r.driftK - 0.18) < 1e-9 && a.r.topV > a.base * 1.004 && a.r.topV < a.base * 1.19);
  ok(`drift: a 2.3 s hold is orange (charge ${b.d.toFixed(2)}), release = the capped push for 1.8 s`, b.d >= 2 && Math.abs(b.r.driftT - 1.8) < 0.1 && b.r.topV > b.base * 1.004 && b.r.topV < b.base * 1.23);
  ok('drift: a short hold (0.3 s) or none pays nothing, no penalty', c.r.driftT <= 0 && n.r.driftT <= 0 && c.r.state === 'play');
  a.r.drift = 1.5; a.r.driftHold = 1; a.r.crash({ kind: 'static', id: -1, u: 0, headOn: true }); ok('drift: a hit resets the charge', a.r.drift === 0);
  const a2 = drive(1.3); ok('drift: deterministic (same seed, same charge)', Math.abs(a2.d - a.d) < 1e-9 && a2.r.driftT === a.r.driftT || Math.abs(a2.d - drive(1.3).d) < 1e-9);
}
// the six mechanic chapters + BOULDER CHASE + KALABALIK TOPU (Katamari)
{
  const GG = await import('../src/runner/goals.js');
  const fp = (ids, len = 900) => { const p = new GG.ChapterPlan(1, 0, () => 20); let s0 = 0; p.segs = ids.map((id, i) => { const def = GG.CHAPTER_BY_ID[id], seg = { n: i + 1, id, def, s0, s1: s0 + len, bonus: false, i }; s0 += len; return seg; }); return p; };
  ok('the six new chapters exist with a sky file, a one-word label and own track colours', ['halka', 'gp', 'gokyuzu', 'tapinak', 'magara', 'kalabalik'].every((id) => { const d = GG.CHAPTER_BY_ID[id]; return d && d.word && d.intro && d.ground && d.look && existsSync(new URL('../public/sky/' + d.look.sky + '.jpg', import.meta.url)); }) && new Set(['halka', 'gp', 'gokyuzu', 'tapinak', 'magara', 'kalabalik'].map((id) => GG.CHAPTER_BY_ID[id].ground.tileA)).size === 6);
  // BOULDER CHASE: the rock starts 44 m behind, the camera looks back, swipes are mirrored, a clean run past 320 m pays +20 flakes and BLAST; a stalled ball is caught
  {
    const h = make({ seed: 67 }), r = h.runner; r.start(67, null, { chapterPlan: fp(['tapinak']) }); goLive(h); r.hitStop = 0;
    let k = 0; while (!r.chase && k++ < 900) step(h);
    ok(`chase: the rock starts ${r.chase ? Math.round(r.b.s - r.chase.cs) : '-'} m behind in the chapter's first 40 m`, !!r.chase && Math.abs(r.b.s - r.chase.cs - 44) < 2.5 && r.b.s < 60);
    step(h, 90); ok(`chase: fair start, 30 m or more behind for the first 2 s (${(r.b.s - r.chase.cs).toFixed(1)} m)`, r.b.s - r.chase.cs >= 30);
    step(h, 30); r.lane = 0; step(h, 10); const l0 = r.lane; swipe(h, 60); step(h, 3);
    ok(`chase: the camera looks back (chaseK ${r.chaseK.toFixed(2)}) and a swipe right moves the ball to the left of the track (lane ${l0} -> ${r.lane})`, r.chaseK > 0.5 && r.lane === l0 - 1);
    r.camera?.updateMatrixWorld?.(); const cam = r.ctx.camera, bp = r.ctx.ball.group.position;
    const to = bp.clone().sub(cam.position).normalize(), fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
    ok('chase: the camera sits ahead of the ball and looks at it (ball in the middle third of the frame)', fwd.dot(to) > 0.95 && cam.position.clone().sub(bp).dot(to.clone().negate()) > 0 && (() => { const p = bp.clone().project(cam); return Math.abs(p.x) < 0.4 && Math.abs(p.y) < 0.6; })());
    const c0 = r.coins; k = 0; while (r.chase && k++ < 3000) step(h);
    ok(`chase: a clean run to the end pays 20+ flakes and starts BLAST (flakes +${r.coins - c0}, blast ${r.blastT.toFixed(1)} s)`, !r.chase && r.state === 'play' && r.coins - c0 >= 20 && r.blastT > 0);
    step(h, 120); ok('chase: afterwards the camera and the lanes are normal again', r.chaseK < 0.05);
    const g = make({ seed: 67 }), q = g.runner; q.start(67, null, { chapterPlan: fp(['tapinak']) }); goLive(g); q.hitStop = 0; k = 0; while (!q.chase && k++ < 900) step(g);
    k = 0; while (q.state === 'play' && k++ < 900) { q.b.vs = 4; q.invulnT = 0; q.meltK = 0; q.yetiHoldT = 99; q.update(DT); NOW += 1000 * DT; }
    ok(`chase: a ball that stops is run over within ${(k * DT).toFixed(1)} s (<= 9 s)`, q.state !== 'play' && k * DT <= 9 && q.killKind === 'chaseRock');
  }
  // KALABALIK TOPU: every critter touched sticks (no stomp, no stumble), 12 of them are one size step; stomping is back outside the chapter
  {
    const h = make({ seed: 68 }), r = h.runner; r.start(68, null, { chapterPlan: fp(['kalabalik', 'yamac']) }); goLive(h); r.hitStop = 0; r.tier = 1; r.grow = 0; r.invulnT = 0;
    step(h, 10);
    ok('crowd: the chapter sets the swallow mode', r.crowd === true);
    const cr = (x) => ({ type: 'critter', kind: 'rabbit', id: x, stomp: false });
    const t0 = r.tier + r.grow, cr0 = r.crashes; for (let i = 0; i < 12; i++) r.handle(cr(1000 + i));
    ok(`crowd: 12 swallowed = +1 size step (${(r.tier + r.grow - t0).toFixed(2)}), no stumble`, Math.abs(r.tier + r.grow - t0 - 1) < 0.02 && r.crashes === cr0 && r.stumbleT <= 0 && r.swallowN === 12);
    ok('crowd: a stomp inside the chapter swallows too (no bounce, no crash)', (() => { const b0 = r.b.vh; r.handle({ type: 'critter', kind: 'rabbit', id: 1100, stomp: true }); return r.crashes === cr0; })());
    let ncr = 0; far(r, 1100); ncr = r.obstacles.critters.recs.filter((x) => x.on).length;
    ok(`crowd: the chapter fills the road with critters (${ncr} on the track)`, ncr >= 12);
    const g = make({ seed: 68 }), q = g.runner; q.start(68, null, { chapterPlan: fp(['yamac']) }); goLive(g); step(g, 5);
    ok('crowd: outside the chapter nothing is swallowed (mode off)', q.crowd === false);
  }
  // HALKA ADASI / GP: the panel -> spring -> panel chain appears in the chapters that ask for it
  {
    let both = 0;
    for (let sd = 1; sd <= 6; sd++) { const t = make({ seed: sd }).runner; t.start(sd, null, { chapterPlan: fp(['halka'], 3000) }); t.track.ensure(2800); const os = t.obstacles.obs.filter((o) => o.chain); if (os.some((o) => o.kind === 'spring') && os.some((o) => o.kind === 'strip')) both++; }
    ok(`dash chain: the HALKA ADASI chapter builds panel -> spring -> panel chains (${both} of 6 seeds)`, both >= 3);
    const cnt = (id) => { const t = make({ seed: 9 }).runner; t.start(9, null, { chapterPlan: fp([id], 4000) }); for (let q = 0; q < 10 && t.track.genEnd < 3300; q++) t.track.ensure(3300); return t.track.pieces.filter((p) => p.kind === 'curve' && p.s0 > 300).length; };
    const gpC = cnt('gp'), baseC = cnt('yamac');
    ok(`drift GP: bends everywhere (${gpC} curves in 3 km, a plain chapter has ${baseC})`, gpC >= 8 && gpC >= 2 * baseC);
  }
}
// ---------- SÜRÜ SEFERİ: chicks on the track, a crash costs one, the igloo (chapter end) banks the herd; first runs scatter as before ----------
{
  const { ChapterPlan, CHAPTER_BY_ID } = await import('../src/runner/goals.js'), { PEN_PER_CHAP, PEN_PAY } = await import('../src/runner/hunt.js');
  const two = () => { const q = new ChapterPlan(1, 0, () => 20); q.segs = [0, 1].map((i) => ({ n: i + 1, id: 'yamac', def: CHAPTER_BY_ID.yamac, s0: i * 300, s1: (i + 1) * 300, bonus: false, i })); return q; };
  const h = make({ seed: 71 }), r = h.runner; r.start(71, null, { chapterPlan: two() }); goLive(h);
  r.track.ensure(900);
  const pk = r.obstacles.picks.filter((k) => k.kind === 'pen'), per = [0, 0, 0];
  for (const k of pk) per[Math.min(2, Math.floor(k.s / 300))]++;
  ok(`pens: chicks lie on the track, at most ${PEN_PER_CHAP} a chapter (${per.join('/')})`, pk.length > 0 && per.every((c) => c <= PEN_PER_CHAP) && pk.every((k) => k.s >= 80));
  const obs = [...r.obstacles.byId.values()], inside = pk.filter((k) => obs.some((o) => o.ht > (k.h > 1 ? 1.4 : 0) && Math.abs(o.s - k.s) < (o.hs ?? o.rad ?? 1) + 1.2 && Math.abs(o.u - k.u) < (o.hu ?? o.rad ?? 1) + 0.8));
  ok('pens: no chick inside / over anything a hop cannot clear (' + inside.map((k) => Math.round(k.s) + ' m').join(', ') + ')', inside.length === 0);
  ok('pens: on in a chapter run, the target is set', r.penOn === true && r.penTarget >= 2);
  for (const q of r.obstacles.picks) if (q.kind === 'pen' && q.alive) { q.alive = false; r.obstacles._freePick(q); }      // (from here the herd is the injected one: a chick the ball rolls over would shift the counts)
  r.penN = 3;      // Penguen Top at max level: 3 starters follow from the start (never rescued, never banked)
  for (let i = 0; i < 3; i++) r.pickup({ kind: 'pen', value: 1, s: r.b.s, u: 0, h: 1 });
  r.tier = 3; r.stumbleT = 0; r.crash({ kind: 'rock', u: 0, s: r.b.s });
  ok('pens: 3 picked, a crash lets the Yeti snatch one (' + r.penWild + ' rescued + starters = ' + r.penN + ', ' + r.penLost + ' lost)', r.penWild === 2 && r.penN === 5 && r.penLost === 1);
  let pre = r.score, mm = r.mult, k = 0;
  while (r.chap && r.chap.n === 1 && k++ < 3000) { pre = r.score; mm = r.mult; step(h); }
  ok(`pens: the igloo banks the rescued chicks only, the starters keep following (+${Math.round(r.score - pre)} >= ${Math.round(2 * PEN_PAY * mm)})`, r.penRun === 2 && r.penN === 3 && r.penWild === 0 && r.score - pre >= 2 * PEN_PAY * mm * 0.98);
  step(h, 40);
  ok('pens: the strip reads the rescue (' + r._penT + ')', /^🐧 2\/\d+ · /.test(r._penT || ''));
  { const g = make({ seed: 73 }).runner; g.penN = 3; g.chapterEnd(g.chapters.at(10));
    ok('pens: starters alone bank nothing (no target / flakes from a max-level Penguen Top)', g.penRun === 0 && g.penN === 3 && g.goalRun(0, 0, 0).pen === 0); }
  for (let i = 0; i < 2; i++) r.pickup({ kind: 'pen', value: 1, s: r.b.s, u: 0, h: 1 });
  r.b.s = r.chap.s1 + 0.5; r.die('wall');      // the igloo crossed and a lethal hit in the same frame (physics runs before the HUD settles the chapter)
  ok('pens: crossing the igloo and dying the same frame still banks the herd (' + r.penRun + ')', r.penRun === 4);
  for (let i = 0; i < 3; i++) r.pickup({ kind: 'pen', value: 1, s: r.b.s, u: 0, h: 1 });
  const lost0 = r.penLost; r.quietRun = true; r.tier = 3; r.stumbleT = 0; r.crash({ kind: 'rock', u: 0, s: r.b.s });
  ok('pens: a first run (quietRun) still scatters the whole herd', r.penN === 0 && r.penWild === 0 && r.penLost === lost0);
  const lv = make({ seed: 72, level: levelById(1) }).runner;
  ok('pens: off in a Macera level (no chapters, no chicks)', !lv.penOn && !lv.obstacles.picks.some((q) => q.kind === 'pen'));
}
// ---------- SÜRÜ SEFERİ: TAM SÜRÜ (a chapter's every chick banked at once) is a skill goal: a bot that steers / hops for the chicks gets it sometimes, a passive one rarely ----------
{
  const { LANE_W } = await import('../src/runner/track.js'), D = 4200;      // (five chapters, as in 3200 m before the forks and sprints made each one longer)
  const run = (skilled) => {
    const rnd0 = Math.random; let q = 4242; Math.random = () => ((q = (q * 1664525 + 1013904223) >>> 0) / 4294967296);
    const h = make({ seed: 10 }), r = h.runner; goLive(h);
    let k = 0, jn = null, swT = 0;
    while (r.b.s < D && k++ < 12000 && r.state === 'play') {
      if (r.jnJ && r.jnOpen && r.jnJ !== jn) { jn = r.jnJ; swipe(h, jn.dir * 40); }
      if (r.grounded && r.gapEdgeAhead(r.b.s, r.b.vs * 0.3)) swipe(h, 0, -45);
      if (skilled && !(r.jnJ && r.jnOpen)) {      // the next chick within 45 m: line up with its lane, hop for a raised one
        const c = r.obstacles.picks.find((p) => p.alive && p.kind === 'pen' && p.s > r.b.s && p.s < r.b.s + 45);
        if (c) {
          const want = Math.round(c.u / LANE_W);
          if (want !== r.lane && r.time > swT) { swipe(h, want > r.lane ? 40 : -40); swT = r.time + 0.2; }
          if (c.h > 1 && r.grounded && c.s - r.b.s < r.b.vs * 0.3) swipe(h, 0, -45);
        }
      }
      step(h);
    }
    Math.random = rnd0;
    return { full: r.penFull, run: r.penRun, s: Math.round(r.b.s) };
  };
  const sk = run(true), pa = run(false);
  console.log(`TAM SÜRÜ sim (${D} m): skilled ${sk.full}x (${sk.run} banked, ${sk.s} m), passive ${pa.full}x (${pa.run} banked, ${pa.s} m)`);
  ok('pens: a skilled bot gets TAM SÜRÜ sometimes, a passive one rarely (' + sk.full + ' vs ' + pa.full + ')', sk.full >= 1 && pa.full <= 1 && pa.full < sk.full && sk.run > pa.run);
}
function clamp0(x) { return Math.max(0, Math.min(1, x)); }

// resume safety (SHELL's 3-2-1)
{ const h = make({ seed: 5 }), r = h.runner; goLive(h); const s0 = r.b.s, l0 = r.lane; r.holdFor(1); swipe(h, 40); step(h, 30); ok('holdFor: the world waits and a swipe made meanwhile is dropped', r.b.s === s0 && r.lane === l0); step(h, 40); ok('holdFor: then it rolls on, still in its lane', r.b.s > s0 && r.lane === l0); }

// ---------- RUSH WORLDS: the region chapters, the running sections, the Macera acts that borrow them, the surprise ----------
{
  const G = await import('../src/runner/goals.js'), { SECS } = await import('../src/runner/track.js');
  const only = (id, len = 900) => { const p = new G.ChapterPlan(1, 0, () => 20), def = G.CHAPTER_BY_ID[id]; p.segs = [{ n: 1, id, def, s0: 0, s1: len, bonus: false, i: 0 }, { n: 2, id, def, s0: len, s1: len * 2, bonus: false, i: 1 }]; return p; };
  const want = { tente: (e) => e.type === 'pad' && e.kind === 'awning', ikiz: null, kapi: null, org: (e) => e.kind === 'note' };
  for (const id of G.REGION_IDS) {
    const h = make({ seed: 3 }), r = h.runner; r.start(3, null, { chapterPlan: only(id) }); goLive(h);
    const ev = [], orig = r.handle.bind(r); r.handle = (e) => { ev.push({ type: e.type, kind: e.kind }); return orig(e); };
    let kinds = new Set(), twin = false;
    const log = r.obstacles.rowsLog.slice(), push = r.obstacles.rowsLog.push.bind(r.obstacles.rowsLog); r.obstacles.rowsLog.push = (x) => { log.push(x); return push(x); };
    for (let k = 0; k < 2400 && r.b.s < 650; k++) { step(h); if (k % 20 === 0) for (const o of r.obstacles.obs) kinds.add(o.kind); if (r.twin?.mesh.visible) twin = true;
      if (id === 'tente' && k % 6 === 0) { const a = r.obstacles.obs.find((o) => o.kind === 'awning' && o.s > r.b.s + 4); if (a) { const d = a.u - r.b.u; if (Math.abs(d) > 1) swipe(h, d > 0 ? 40 : -40); } } if (id === 'ikiz' && k % 90 === 0) swipe(h, k % 180 ? 60 : -60); }
    // (650 m: the first corner after it needs a turn swipe this driver does not make)
    const rows = log.filter((x) => x.s > 200 && x.s < 650).sort((a, b) => a.s - b.s), shut = rows.filter((x) => x.free === 0 && !x.jump).length, gap = rows.slice(1).map((x, i) => (x.s - rows[i].s) / r.spd(x.s)).sort((a, b) => a - b), mid = gap[gap.length >> 1];
    ok(`${id}: 650 m run, no shut row (${rows.length} rows, ${shut} shut, median gap ${mid?.toFixed(2)} s), rule seen (${[...kinds].filter((k) => ['awning', 'organ', 'door', 'burrow'].includes(k)).join() || (twin ? 'twin' : 'no packs')})`,
      r.b.s >= 650 && shut === 0 && mid < 1.6 && ({ tente: kinds.has('awning') && ev.some(want.tente), ikiz: twin, kapi: rows.some((x) => x.pat === 'world'),      // (no packs in node: a crate stands where each door is)
        org: kinds.has('organ') && ev.some(want.org) })[id]);
  }
  for (const k of ['dam', 'balon', 'dolap']) ok(`section ${k} is laid out in an endless plan`, (() => { for (let seed = 1; seed <= 12; seed++) { const h = make({ seed, forks: false }), r = h.runner; for (let e = 400; e < 7000; e += 300) { r.track.ensure(e); if (r.track.pieces.some((p) => p.secK === k)) return true; r.obstacles.trim(e - 700); r.track.trim(e - 700); } } return false; })() && !!SECS[k]);
  for (const id of [13, 28, 37, 44, 67, 84]) {      // (45 and 85 are boss levels now: a bare road)
    const L = levelById(id), h = make({ level: L }), r = h.runner; goLive(h);
    const kinds = new Set();
    for (let k = 0; k < 1200; k++) { step(h); if (k % 20 === 0) for (const o of r.obstacles.obs) kinds.add(o.kind); }
    const rl = rowsTo(r, 900), seen = L.rule?.awn ? kinds.has('awning') : L.rule?.organ ? kinds.has('organ') : L.rule?.doors ? rl.some((x) => x.pat === 'world') : true;      // (the track must carry the rule, not only the runner)
    ok(`Macera ${id} (${Object.keys(L.rule || {}).join()}) plays 20 s by its rule (${r.state} ${r.b.s | 0} m, seen ${seen}, ${r.track.ruleAt(500) === L.rule})`, L.rule && r.track.ruleAt(500) === L.rule && seen && r.b.s > 150);
  }
  { const { t } = await import('../src/i18n.js'), h = make({ seed: 9 }), r = h.runner; h.ctx.save.rushRuns = () => 3; r.worldStart(); const P = r._sur; goLive(h); for (let k = 0; k < 2400 && r._sur; k++) step(h); step(h, 400); const lines = h.log.ui.filter((x) => x[0] === 'banner' && P && x[1] === t(P[1])); ok(`surprise: a veteran's run announces its own with one line (${P?.[1]})`, !!P && lines.length === 1); }
  { const h = make({ seed: 9 }), r = h.runner; goLive(h); const n0 = r.obstacles.obs.length, sorted = () => r.obstacles.obs.every((x, i, o) => !i || o[i - 1].s <= x.s + 1e-9), was = sorted(), p0 = r.obstacles.picks.length; r.obstacles.surprise('golem', r.b.s + 60); r.obstacles.surprise(null, r.b.s + 120); const P = r.obstacles.picks; ok(`surprise: the visitor's gift and the flake shower are on the road (${P.length - p0} pickups, obstacles sorted ${was} -> ${sorted()})`, P.length - p0 > 40 && P.some((k) => k.kind === 'visit') && (!was || sorted())); }
}

console.log(`${n} checks: ${fails ? fails + ' failed' : 'ok'}`);
process.exit(fails ? 1 : 0);
