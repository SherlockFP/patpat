// Links the YETİ RUSH shaders while the menu idles: the real run is built once into a hidden scene, handed to renderer.compile and thrown away
// (program keys follow the lights and fog of the scene they are drawn in, so stand-in materials would miss). Nothing of it reaches the player:
// ui / audio / save / meta are no-ops, and the few module globals a run writes are put back.
import * as THREE from 'three';
import { Ball } from './ball.js';
import { Fx } from './fx.js';
import { SU } from './shaders.js';

// swallows any call or property: fn?.() ?? fallback sees undefined
const nop = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : nop()), apply: () => undefined });

// what decides the road and its look is read from the real save, so the world built here is the one the first run will ask for
const READS = new Set(['rushRuns', 'runnerBestDist', 'runnerBest', 'runnerPb', 'runnerTutDone', 'selected', 'perm']);
const reads = (save) => new Proxy({}, { get: (_, k) => (READS.has(k) ? save[k]?.bind(save) : nop()) });

function quietly(music, fn) {
  const su = Object.values(SU).map((u) => [u, u.value?.clone ? u.value.clone() : u.value]);
  const hud = document.getElementById('hud'), cls = hud?.className, daily = window.__patpatDailyRush, ppv = window.__ppv;
  const own = Object.getOwnPropertyNames(Object.getPrototypeOf(music)).filter((k) => k !== 'constructor' && typeof Object.getOwnPropertyDescriptor(Object.getPrototypeOf(music), k).value === 'function');
  for (const k of own) music[k] = () => {};
  const S = Storage.prototype, { setItem, removeItem } = S;
  S.setItem = S.removeItem = () => {};   // (a run counts itself and remembers what it showed; this one never happened)
  try { return fn(); } catch (e) { console.warn('[warm]', e); } finally {
    S.setItem = setItem; S.removeItem = removeItem;
    for (const k of own) delete music[k];
    for (const [u, v] of su) if (u.value?.copy) u.value.copy(v); else u.value = v;
    if (hud) hud.className = cls;
    window.__patpatDailyRush = daily; window.__ppv = ppv;
  }
}

/** The warm-up as a list of small steps; run them in order, one per idle period, and call the last one (dispose) if you stop early. */
export function rushWarmSteps({ Runner, music, renderer, camera, lib, propMat, platform, pin, world, save, seed }) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffffff, 60, 330); scene.background = new THREE.Color();
  const cam = camera.clone();
  let run = null;
  const step = (fn) => () => quietly(music, fn);
  const timed = (fn) => () => { const t = performance.now(); quietly(music, fn); if (location.search.includes('debug')) console.log(`[warm] step ${(performance.now() - t).toFixed(0)} ms`); };
  // one mesh at a time under the run's own lights (targetScene), at most ~8 ms of them per step; true = come back for more
  const compile = (before) => {
    let todo = null;
    return () => quietly(music, () => {
      if (!todo) { before?.(); todo = []; scene.traverse((o) => { if (o.material) todo.push(o); }); run.env?.warmBackdrop?.(renderer, cam, scene); }
      const t = performance.now();
      while (todo.length && performance.now() - t < 8) {
        const o = todo.pop();
        renderer.compile(o, cam, scene);
        // an instanced type gets its colours when the first one is placed, which changes the program: link that one too
        if (o.isInstancedMesh && !o.instanceColor) { o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3), 3); renderer.compile(o, cam, scene); o.instanceColor = null; }
      }
      pin();
      return todo.length > 0;
    });
  };
  return {
    steps: [
      timed(() => {
        const ball = new Ball(scene, lib, propMat);
        const fx = new Fx(scene, world, cam);
        run = new Runner({ scene, camera: cam, lib, ball, fx, platform, ui: nop(), audio: nop(), save: reads(save), input: Object.assign(nop(), { consumeDx: () => 0 }), meta: nop(), menus: nop() });
        run.start(seed, null, {});
      }),
      compile(),   // as the first frame draws it, before the runner dresses the materials
      // a few frames further and further down the road: the pools of track, obstacle and scenery types fill, and get dressed with the near fade
      ...Array.from({ length: 6 }, (_, i) => timed(() => { run.countT = 0; run.b.s = 40 + i * 270; run.update(1 / 30); })),
      compile(() => { run.patchedCount = -1; run.patchScene(); }),   // and as the frames after it do
    ],
    dispose: step(() => { run?.dispose(); run = null; }),
  };
}
