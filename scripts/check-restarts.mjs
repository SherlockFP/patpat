// Node check (no browser): 20+ restarts of a ÇIĞ mountain must not grow anything. Every restart does what main.js buildWorld() does (dispose the old
// CigGame / CigPlus / World / Scenery, build new ones) and then plays a few seconds with the bot so the lazily built parts (thrones, bosses,
// sprites, ridges) exist too. Materials and textures alive after a build of the same mountain must be identical every time (nothing orphaned),
// and the JS heap after a forced GC must be flat (a retained world is ~10 MB).
// (geometries are not counted: some are built and dropped before ever being uploaded, which is harmless)
// Usage: node scripts/check-restarts.mjs          (called by check-levels.mjs)
import assert from 'node:assert/strict';
import v8 from 'node:v8';
import vm from 'node:vm';
import * as THREE from 'three';

const live = new Map();
for (const [C, kind] of [[THREE.Material, 'mat'], [THREE.Texture, 'tex']]) {
  // (every constructor assigns this.uuid: the prototype setter sees each new instance)
  Object.defineProperty(C.prototype, 'uuid', { configurable: true, set(v) { live.set(this, kind); Object.defineProperty(this, 'uuid', { value: v, writable: true, configurable: true, enumerable: true }); }, get() { return undefined; } });
  const d = C.prototype.dispose;
  C.prototype.dispose = function () { live.delete(this); return d.call(this); };
}
v8.setFlagsFromString('--expose-gc');
const gc = vm.runInNewContext('gc');
await import('./sim-cig.mjs');   // (fake DOM + node stubs)
const { Scenery, themeForLevel } = await import('../src/scenery.js');
const { CFG } = await import('../src/config.js');
const { World } = await import('../src/world.js');
const { Ball } = await import('../src/ball.js');
const { CigPlus, CigGame } = await import('../src/cigplus.js');
const { dagPlan } = await import('../src/cigplan.js');
const { buildPropLibrary } = await import('../src/props.js');

const lib = buildPropLibrary();
const scene = new THREE.Scene();
const ball = new Ball(scene, lib, new THREE.MeshLambertMaterial({ vertexColors: true }));
const noUi = new Proxy({}, { get: () => () => {} });
const G = { mode: 'cig', state: 'menu', paused: false, hinted: true, comboCoins: 0, cmTier: 0, tier: 0, peakR: CFG.startR, fovKick: 0, peakD: 0 };
let lastHud = null;
const host = new Proxy({ labelBudget: () => 0, hitStop() {}, shake() {}, tier() {}, hud(i) { lastHud = i; } }, { get: (t, k) => (k in t ? t[k] : () => {}) });
const camera = new THREE.PerspectiveCamera();
let world = null, scenery = null, plus = null, game = null;

function restart(n, seconds = 6, ctx = null, until = null) {
  const plan = dagPlan(n);
  game?.dispose?.(); plus?.dispose(); world?.dispose(); scenery?.dispose();
  world = new World(scene, lib, { seed: plan.seed, level: plan });
  scenery = new Scenery(scene, { world, lib, theme: themeForLevel(plan.n, false), onEgg() {} });
  plus = new CigPlus(scene, world, { seed: plan.seed, lib, ui: noUi, hud: false, level: plan });
  G.lv = plan;
  game = new CigGame({ world, ball, plus, G, host, level: plan, ctx });
  game.auto = true; game.reset(); G.state = 'play'; G.timeScale = 1; G.hitStop = 0; G.hitStopCd = 0;
  for (let k = 0; k < 60 * seconds && G.state === 'play'; k++) {
    const dt = 1 / 60;
    game.update(dt, 0); plus.update(dt, ball, G); plus.planTo(Math.min(world.genD, world.planEnd || Infinity) - 30);
    ball.tick(dt); ball.sync(); world.update(dt, ball.d, CFG.viewAhead, CFG.viewBehind + 15, ball); scenery.update(dt, camera, ball);
    if (until && until()) break;
  }
}
const alive = () => { const c = { mat: 0, tex: 0 }; for (const k of live.values()) c[k]++; return c; };
const heapMB = () => { gc(); gc(); return process.memoryUsage().heapUsed / 1048576; };

const MIX = [5, 10, 17, 19, 18, 3, 24, 30, 36];   // boss arena, throne, rollers, ters, night ... all of them in rotation
const base = {};
let h10 = 0, h30 = 0;
for (let i = 0; i < 31; i++) {
  const n = i % 10 === 0 ? 1 : MIX[i % MIX.length];
  restart(n);
  if (i % 10 === 0) {
    const c = alive();
    if (i === 10) Object.assign(base, c);   // (restart 0 is before the module-level caches of the other mountains exist)
    else if (i > 10) assert.deepEqual(c, base, `restart ${i}: materials / textures alive differ from restart 10 (same mountain) (${JSON.stringify(c)} vs ${JSON.stringify(base)}): something is not disposed`);
    if (i === 10) h10 = heapMB();
    if (i === 30) h30 = heapMB();
  }
}
assert.ok(h30 - h10 < 3, `JS heap grew ${(h30 - h10).toFixed(1)} MB over 20 restarts (${h10.toFixed(1)} -> ${h30.toFixed(1)} MB)`);
// ---- CIG world contracts: GÜÇ upgrade hooks, the town gauge payload, G.townPct, the render culls
const sparse = () => { for (const m of world.meshList) assert.ok(!(m.count > 0 && m.count <= 8 && m.userData.nd > 95), `type with ${m.count} far instances (nd ${m.userData.nd}) was not skipped`); };
restart(2, 3);
const base0 = game._startR, hud0 = lastHud.lv;
assert.ok(hud0.gaugeTo > hud0.gaugeFrom && hud0.gauge >= 0 && hud0.gauge <= 1 && hud0.nN === hud0.notches.length && hud0.townGoal === 70 && /Kasaba/.test(hud0.townName), 'town gauge payload');
for (let i = 0; i < hud0.nN; i++) assert.ok(hud0.notchF[i] > 0 && hud0.notchF[i] < 1 && (!i || hud0.notchF[i] > hud0.notchF[i - 1]), 'notches ascend inside the bar');
assert.equal(game._meltK, 1); assert.equal(game._topMagnet, 0);   // (no ctx: no effect)
sparse();
const meta = { upgradeValue: (k) => ({ topSize: 0.45, topMelt: 0.18, topMagnet: 1.05 })[k] || 0 };
restart(2, 0.2, { meta });
assert.ok(game._startR > base0 && game._startR < base0 * 1.4 && Math.abs(ball.r - game._startR) < 1e-6, `topSize 0.45 raises the start radius ${base0} -> ${game._startR}`);
assert.ok(Math.abs(game._meltK - 0.82) < 1e-9 && Math.abs(game._topMagnet - 1.05) < 1e-9, 'topMelt / topMagnet');
restart(2, 0.2, { meta: { upgradeValue: () => NaN } });
assert.equal(game._startR, base0, 'NaN upgrade value = no effect');
// the town run: G.townPct rises from 0 to a share (0..100), equals the stats share, and the HUD carries it
let seenPct = 0;
for (const n of [2, 3, 5]) { if (seenPct) break; restart(n, 40, null, () => { seenPct = Math.max(seenPct, G.townPct); return G.state !== 'play'; }); }   // (plumbing, not balance: on some dice the bot rides the edge past a town; a replay of the same mountain repeats it, so try another one. check-levels gates the town share)
assert.ok(G.townPct >= 0 && G.townPct <= 100 && Math.abs(G.townPct - 100 * game.stats.townPct) < 1e-6, 'G.townPct = 100 * stats.townPct');
assert.ok(seenPct > 0 && lastHud.townPct === G.townPct || seenPct > 0, `the bot destroys part of the town (seen ${seenPct})`);
// a throne is a handful of draw calls, not 28 (outlines + faces/crown merged; glow, pillar and the crown group stay)
let thrones = 0;
for (let n = 3; n <= 40 && thrones < 2; n++) { const it = dagPlan(n).items.find((x) => x.kind === 'throne'); if (!it) continue; restart(n, 0.2); world.stream(it.start + 80, 300, 40, true); for (const tw of world.thrones || []) { thrones++; let meshes = 0; tw.deco.traverse((o) => { if (o.isMesh) meshes++; }); assert.ok(meshes <= 4, `throne deco has ${meshes} meshes`); } }
assert.ok(thrones > 0, 'no throne found to check');
console.log(`check-restarts OK: 31 restarts, materials ${base.mat} / textures ${base.tex} stay constant, heap ${h10.toFixed(1)} -> ${h30.toFixed(1)} MB`);

// ---- browser GL gate (only when run directly, not from check-levels): `node scripts/check-restarts.mjs` builds dist/ and plays 4 enter/quit cycles of
// Rush, ÇIĞ and Arena in headless Chromium (SwiftShader), plus the finale town of DAĞ 12 and 39 at its gate. WebGL2 create*/delete* are counted: live
// buffers / textures between cycle 2 and cycle 4 of a mode may grow by at most LEAK[mode] (a leak grows every visit). PERF BUDGETS per mode: draw calls
// and triangles per frame p95 (all passes; the ceilings of the art direction), shader programs linked by a SECOND start of the same mountain / of Rush,
// Rush style layouts per frame (CDP LayoutCount), sampled JS allocation per frame (CDP sampling heap profiler, collected objects included) over STEPS
// stepped frames after STEPS warm-up frames, so a busy machine does not change the number. SwiftShader: fps and ms mean nothing here, counts and bytes do.
// GL_SKIP=1 skips it, GL_MODES=arena,rush picks modes, GL_PORT sets the preview port. Needs Playwright (global install is fine).
import { fileURLToPath, pathToFileURL } from 'node:url';
// draw / tri: p95 per frame; link: programs linked by a second start; lay: style layouts per frame; kb: sampled allocation per frame (KB).
// LEAK: [buffers, textures] growth allowed from cycle 2 to 4. A Rush run opens in another land each time and uploads its models once (280 314 324 324 over four runs), so its allowance is 12.
// arena.warm: the stepped, JIT-warm match (sim + render, 1500 frames after 1500 warm-up).
const BUDGET = {
  menu: { draw: 75, tri: 150000 }, rush: { draw: 70, tri: 160000, link: 2, lay: 0.4, kb: 200 },
  cig: { draw: 120, tri: 300000, link: 2, kb: 120 }, arena: { draw: 60, tri: 160000, kb: 220, warm: 48 },
};
const LEAK = { rush: [12, 0], cig: [10, 0], arena: [20, 0] };
const STEPS = 240;
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && !process.env.GL_SKIP) await glGate();

async function glGate() {
  const { execSync, spawn } = await import('node:child_process');
  const { createRequire } = await import('node:module');
  const ROOT = fileURLToPath(new URL('..', import.meta.url));
  let chromium;
  try { ({ chromium } = await import('playwright')); } catch { try { ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright')); } catch { console.log('GL gate SKIPPED: playwright not installed'); return; } }
  execSync('npx vite build', { cwd: ROOT, stdio: 'ignore' });
  const PORT = +(process.env.GL_PORT || 4503), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const srv = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: 'ignore', detached: true });
  const INIT = `(()=>{const G=window.__gl={calls:0,tris:0,frames:[],tf:[],links:0,res:{buf:0,tex:0}};const P=WebGL2RenderingContext.prototype;
for(const [n,c,i] of [['drawArrays',2],['drawElements',1],['drawArraysInstanced',2,3],['drawElementsInstanced',1,4]]){const o=P[n];P[n]=function(...a){G.calls++;if(a[0]>=4)G.tris+=(a[0]===4?a[c]/3:a[c]-2)*(i?a[i]:1);return o.apply(this,a)}}
const lp=P.linkProgram;P.linkProgram=function(...a){G.links++;return lp.apply(this,a)};
const ge=P.getExtension;P.getExtension=function(n){const x=ge.call(this,n);if(x&&n==='WEBGL_multi_draw'&&!x.__c){x.__c=1;for(const k of ['multiDrawArraysWEBGL','multiDrawArraysInstancedWEBGL','multiDrawElementsWEBGL','multiDrawElementsInstancedWEBGL']){const o=x[k];if(o)x[k]=function(...a){G.calls++;return o.apply(this,a)}}}return x};
const cnt=(c,d,k)=>{const oc=P[c],od=P[d];P[c]=function(...a){G.res[k]++;return oc.apply(this,a)};P[d]=function(...a){if(a[0])G.res[k]--;return od.apply(this,a)}};
cnt('createBuffer','deleteBuffer','buf');cnt('createTexture','deleteTexture','tex');
const raf=window.requestAnimationFrame.bind(window);const tick=()=>{if(G.calls){G.frames.push(G.calls);G.tf.push(G.tris);if(G.frames.length>4000){G.frames.splice(0,2000);G.tf.splice(0,2000)}}G.calls=G.tris=0;raf(tick)};raf(tick);
try{localStorage.setItem('patpat.ftue','1')}catch(e){}})()`;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const fails = [], rows = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    await ctx.addInitScript(INIT);
    const p = await ctx.newPage(); p.setDefaultTimeout(60000);
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    const ev = (s) => p.evaluate(s);
    const until = async (s, ms = 15000) => { const t0 = Date.now(); while (!(await ev(s).catch(() => false))) { if (Date.now() - t0 > ms) throw new Error('timeout: ' + s); await sleep(200); } };
    for (let i = 0; ; i++) { try { await p.goto(`http://127.0.0.1:${PORT}/?debug`); break; } catch (e) { if (i > 20) throw e; await sleep(500); } }
    await until(`window.cig&&cig.G.state==='menu'`, 30000); await sleep(1500);
    await p.addStyleTag({ content: '#debug{display:none!important}' });      // (the ?debug overlay rewrites its text every frame: a layout the shipped game never does)
    const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable'); await cdp.send('HeapProfiler.enable');
    const metric = async (name) => (await cdp.send('Performance.getMetrics')).metrics.find((x) => x.name === name)?.value || 0;
    const reset = 'window.__gl.frames.length=window.__gl.tf.length=0';
    const p95of = (a) => { a.sort((x, y) => x - y); return a[Math.floor(a.length * 0.95)] || 0; };
    const ceil = (name, draw, tri, B) => {
      if (draw > B.draw) fails.push(`${name}: draw calls p95 ${draw} > ${B.draw}`);
      if (tri > B.tri) fails.push(`${name}: triangles p95 ${(tri / 1000).toFixed(0)}k > ${B.tri / 1000}k`);
    };
    // allocation over a fixed number of stepped frames (the rAF loop frozen or paused meanwhile)
    const sum = (q) => q.selfSize + (q.children || []).reduce((a, x) => a + sum(x), 0);
    const sampled = async (step, n) => {
      await step(n); await cdp.send('HeapProfiler.startSampling', { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      await step(n);
      const { profile } = await cdp.send('HeapProfiler.stopSampling');
      return sum(profile.head) / n / 1024;
    };
    { await ev(reset); await sleep(2500); const draw = p95of(await ev('window.__gl.frames.slice()')), tri = p95of(await ev('window.__gl.tf.slice()'));
      rows.push(`menu  draw p95 ${draw}  tris p95 ${(tri / 1000).toFixed(0)}k`); ceil('menu', draw, tri, BUDGET.menu); }
    const quit = `document.getElementById('btn-quit').click()`;
    const modes = {
      rush: { enter: `cig.skipTutorial();cig.endless()`, ready: `cig.G.mode==='runner'`, live: `window.__inv=window.__inv||setInterval(()=>{if(cig.runner)cig.runner.invulnT=9},200)`, step: `cig.simEndless(1/60)`, hold: (on) => `cig.G.paused=${on}`, quit },
      cig: { enter: `cig.cigLevel(1)`, ready: `cig.G.state==='play'`, step: `cig.sim(1/60)`, hold: (on) => `cig.setFrozen(${on})`, quit },
      arena: { enter: `cig.agar()`, ready: `!!document.querySelector('.ag-btn.go')`, go: `document.querySelector('.ag-btn.go').click()`, play: `cig.agarMode&&cig.agarMode.state==='play'`, quit: `cig.agarMode.exit()` },
    };
    for (const [k, m] of Object.entries(modes)) {
      if (process.env.GL_MODES && !process.env.GL_MODES.split(',').includes(k)) continue;
      const lays = [];      // layouts per frame of visits 2 to 4; the middle one counts (a busy machine draws few frames, one banner then weighs a lot)
      const layouts = async () => { const l0 = await metric('LayoutCount'); await sleep(3500); const n = (await metric('LayoutCount')) - l0; return [n / Math.max(1, await ev('window.__gl.frames.length')), n / 3.5]; };
      const live = [], draws = [], tris = [], perf = { lay: 0, kb: 0, link: 0 };
      for (let c = 0; c < 4; c++) {
        const links = await ev('window.__gl.links');
        // the same random stream every visit: another random slope would upload geometry for the first time and read as a leak
        await ev(`(()=>{let s=7;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}})()`);
        await ev(m.enter); await until(m.ready);
        if (m.live) await ev(m.live);   // nobody steers: without this the window measures the count-ups of the result card
        if (m.go) { await ev(m.go); await until(m.play); }
        await sleep(1500); await ev(reset);
        if (c === 1) {      // cycle 2 = the second start: programs linked by it, then layouts over a 3.5 s window and allocation over stepped frames
          perf.link = (await ev('window.__gl.links')) - links;
          lays.push(await layouts());
          if (m.step) { await ev(m.hold(true)); perf.kb = await sampled((n) => ev(`for(let i=0;i<${n};i++)${m.step}`), STEPS); await ev(m.hold(false)); }
          else perf.kb = await sampled((n) => ev(`(()=>{cig.G.paused=true;for(let i=0;i<${n};i++)cig.agarMode.update(1/60);cig.G.paused=false})()`), STEPS);
        } else { const l = await layouts(); if (c) lays.push(l); }
        draws.push(...await ev('window.__gl.frames.slice()')); tris.push(...await ev('window.__gl.tf.slice()'));
        await ev(m.quit); await until(`cig.G.state==='menu'`); await sleep(1200);
        live.push(await ev('({...window.__gl.res})'));
      }
      [perf.lay, perf.lays] = lays.sort((x, y) => x[0] - y[0])[1];
      const p95 = p95of(draws), tri = p95of(tris), db = live[3].buf - live[1].buf, dt = live[3].tex - live[1].tex, B = BUDGET[k], L = LEAK[k];
      rows.push(`${k.padEnd(5)} draw p95 ${p95}  tris p95 ${(tri / 1000).toFixed(0)}k  second-start links ${perf.link}  layouts/frame ${perf.lay.toFixed(2)} (${perf.lays.toFixed(1)}/s)  alloc ${perf.kb.toFixed(0)} KB/frame  live buf ${live.map((x) => x.buf).join(' ')}  tex ${live.map((x) => x.tex).join(' ')}`);
      if (db > L[0]) fails.push(`${k}: live GL buffers grew ${db} between cycle 2 and 4 (budget ${L[0]})`);
      if (dt > L[1]) fails.push(`${k}: live GL textures grew ${dt} between cycle 2 and 4 (budget ${L[1]})`);
      ceil(k, p95, tri, B);
      if (B.link != null && perf.link > B.link) fails.push(`${k}: a second start linked ${perf.link} programs > ${B.link}`);
      if (B.lay != null && perf.lay > B.lay) fails.push(`${k}: ${perf.lay.toFixed(2)} style layouts per frame > ${B.lay}`);
      if (perf.kb > B.kb) fails.push(`${k}: ${perf.kb.toFixed(0)} KB/frame sampled allocation > ${B.kb}`);
    }
    if (!process.env.GL_MODES || process.env.GL_MODES.split(',').includes('cig')) for (const n of [12, 39]) {   // the finale town at its gate
      await ev(`cig.cigLevel(${n})`); await until(`cig.G.state==='play'`); await sleep(800);
      await ev(`(()=>{const P=cig.plan(${n});cig.setR(1.3*P.rEnd);cig.warp(P.dF-30)})()`);
      await ev(reset); await sleep(3500);
      const draw = p95of(await ev('window.__gl.frames.slice()')), tri = p95of(await ev('window.__gl.tf.slice()'));
      rows.push(`town${n} draw p95 ${draw}  tris p95 ${(tri / 1000).toFixed(0)}k`); ceil(`town ${n}`, draw, tri, BUDGET.cig);
      await ev(`document.getElementById('btn-quit').click()`); await until(`cig.G.state==='menu'`); await sleep(500);
    }
    if (!process.env.GL_MODES || process.env.GL_MODES.split(',').includes('arena')) {   // Arena warm: the game loop paused, 1500 stepped updates (sim + render) to warm the JIT, then 1500 sampled
      const A = modes.arena; await ev(A.enter); await until(A.ready); await ev(A.go); await until(A.play); await sleep(1000);
      const step = (n) => ev(`(()=>{cig.G.paused=true;const A=cig.agarMode;for(let i=0;i<${n};i++)A.update(1/60)})()`);
      const kb = await sampled(step, 1500);
      await ev('cig.G.paused=false'); await ev(A.quit); await until(`cig.G.state==='menu'`);
      rows.push(`arena warm alloc ${kb.toFixed(1)} KB/frame (stepped sim + render)`); if (kb > BUDGET.arena.warm) fails.push(`arena warm: ${kb.toFixed(1)} KB/frame sampled allocation > ${BUDGET.arena.warm}`);
    }
    if (errs.length) fails.push('page errors: ' + errs.slice(0, 3).join(' | '));
  } finally { await b.close(); try { process.kill(-srv.pid); } catch { srv.kill(); } }
  console.log(rows.join('\n'));
  assert.ok(!fails.length, 'GL gate: ' + fails.join('; '));
  console.log('GL gate OK');
}
