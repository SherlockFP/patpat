// GİZLİ BÖLGE (src/runner/secretzones.js) without a GPU: the roll is a pure function of the seed, never opens in chapter 1,
// never in campaign / tutorial / daily runs, and leaving a zone gives every swapped mesh its original material back.
// Usage: node scripts/check-zones.mjs
import * as THREE from 'three';
const store = {};
globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
const { ZONES, ZONE_P, zoneRoll, zoneAllowed, zoneBy, zonesFound, SecretZones } = await import('../src/runner/secretzones.js');
const { OUTLINE_LAYER } = await import('../src/zonelook.js');

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };

// ---- the roll ----
const N = 20000, ids = {};
let hit = 0, hitN2 = 0, same = true;
for (let i = 0; i < N; i++) {
  const seed = (Math.imul(i, 2654435761) ^ 0x1234567) >>> 0, a = zoneRoll(seed), b = zoneRoll(seed);
  if (JSON.stringify(a) !== JSON.stringify(b)) same = false;
  if (!a) continue;
  hit++; ids[a.id] = (ids[a.id] || 0) + 1;
  ok(a.n >= 2, `seed ${seed}: zone in chapter ${a.n}`);
  if (a.n === 2) hitN2++;
}
ok(same, 'zoneRoll is deterministic per seed');
const p2 = hitN2 / N;
ok(Math.abs(p2 - ZONE_P) < 0.01, `chance at the chapter 2 boundary ${p2.toFixed(3)} ~ ${ZONE_P}`);
ok(ZONES.every((z) => ids[z.id] > hit / ZONES.length * 0.7), 'every zone style comes up');
const by = (k) => { let q = 1 - ZONE_P, s = 1; for (let n = 2; n <= k; n++) s *= q; return 1 - s; };
console.log(`roll: ${(ZONE_P * 100).toFixed(0)}% per chapter boundary from chapter 2 -> run reaching ch3 ${(by(3) * 100).toFixed(0)}%, ch5 ${(by(5) * 100).toFixed(0)}%, ch8 ${(by(8) * 100).toFixed(0)}%; any zone over 60 chapters ${(hit / N * 100).toFixed(0)}%`);

// ---- where it may happen ----
const P = {};
ok(zoneAllowed({ chapters: P }), 'normal chapter run: allowed');
ok(!zoneAllowed({ chapters: P, level: { id: 1 } }), 'campaign level: never');
ok(!zoneAllowed({ chapters: P, tut: true }), 'tutorial: never');
ok(!zoneAllowed({ chapters: P, daily: { seed: 1 } }), 'daily: never');
ok(!zoneAllowed({ chapters: null }), 'no chapter plan: never');

// ---- swap / restore against a fake run ----
const scene = new THREE.Scene();
const box = new THREE.BoxGeometry(1, 1, 1), noN = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
const lam = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), basic = new THREE.MeshBasicMaterial({ color: 0xff0000 });
const glow = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }), shader = new THREE.ShaderMaterial(), arr = [lam, basic];
const meshes = [new THREE.Mesh(box, lam), new THREE.Mesh(box, lam), new THREE.Mesh(box, basic), new THREE.InstancedMesh(box, lam, 4), new THREE.Mesh(noN, lam), new THREE.Mesh(box, glow), new THREE.Mesh(box, shader), new THREE.Mesh(box, arr)];
const grp = new THREE.Group(); scene.add(grp); meshes.forEach((m) => grp.add(m));
const pts = new THREE.Points(box, new THREE.PointsMaterial()); scene.add(pts);
const orig = new Map(meshes.map((m) => [m, m.material]));
const sky = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ vertexColors: true })); scene.add(sky);
const sky0 = sky.material;
const env = { sky, fog: new THREE.Fog(0xffffff, 10, 100), bg: new THREE.Color(), hemi: new THREE.HemisphereLight(), sunL: new THREE.DirectionalLight(), _fx: 0, _fz: -1 };
const track = { toWorld: (s, u, h, out) => out.set(u, h, -s) };
const yb = new THREE.Bone(), yb2 = new THREE.Bone(); yb2.name = 'head'; yb.add(yb2); yb2.position.y = 1;
const yroot = new THREE.Bone(); yroot.add(yb);
const ymesh = new THREE.Group(); ymesh.add(yroot); const ygroup = new THREE.Group(); ygroup.add(ymesh); ygroup.visible = true; scene.add(ygroup);
const run = { track, seed: 1, chapters: P, chap: { n: 1, bonus: false, s0: 0, s1: 350 }, b: { s: 0, vs: 20 }, state: 'play', env, mutCoin: 1.5, yeti: { group: ygroup, mesh: ymesh }, ctx: { ui: { toastSoft() {} } }, queueBanner() {}, after(t, f) { f(); } };
const Zs = new SecretZones({ scene });
globalThis.window = {};
for (const Z of ZONES) {
  window.__forceZone = Z.key;
  Zs.tick(run, 0.016);
  ok(Zs.on && Zs.Z === Z, `${Z.key}: forced on`);
  ok(run.mutCoin === 1.5, `${Z.key}: a forced (preview) zone pays no x2`);
  ok(sky.material !== sky0, `${Z.key}: sky swapped`);
  if (Z.base) {
    ok(meshes[0].material.userData.zone === Z.key && meshes[0].material === meshes[1].material, `${Z.key}: shared original -> one shared zone material`);
    ok(meshes[3].material.userData.zone === Z.key, `${Z.key}: instanced mesh swapped`);
    ok(meshes[4].material.userData.zone === Z.key && meshes[4].material !== meshes[0].material, `${Z.key}: no-normal geometry gets its own (flat) variant`);
    ok(meshes[5].material === glow && meshes[6].material === shader && meshes[7].material === arr, `${Z.key}: glow / shader / multi-material meshes untouched`);
    ok(!!Z.ink === meshes[0].layers.isEnabled(OUTLINE_LAYER), `${Z.key}: outline layer only with ink`);
    ok(!meshes[4].layers.isEnabled(OUTLINE_LAYER), `${Z.key}: no hull without normals`);
    const late = new THREE.Mesh(box, lam); grp.add(late); meshes.push(late); orig.set(late, lam);
    const zm = meshes[0].material;
    for (let i = 0; i < 20; i++) { run.b.s += 2; Zs.tick(run, 0.05); }
    ok(late.material === zm, `${Z.key}: a mesh added mid-zone joins the look`);
    grp.remove(late);      // pooled away while still swapped
    if (Z.ink) { const cl = meshes[0].clone(); grp.add(cl); meshes.push(cl); orig.set(cl, lam); }      // cloned mid-zone: copies the zone material and the outline bit
  } else ok(meshes[0].material === lam, `${Z.key}: post-only zone keeps the materials`);
  if (Z.stick) ok(ymesh.visible === false && Zs.stick, `${Z.key}: the Yeti is drawn as a stick figure`);
  run.b.s += 400; Zs.tick(run, 0.016);
  ok(!Zs.on, `${Z.key}: ends after its length`);
  for (const [m, o] of orig) ok(m.material === o, `${Z.key}: material restored on ${m.type}`);
  ok(meshes.every((m) => !m.layers.isEnabled(OUTLINE_LAYER)), `${Z.key}: outline layer cleared`);
  ok(sky.material === sky0 && run.mutCoin === 1.5 && ymesh.visible, `${Z.key}: sky, coin factor and Yeti restored`);
  ok(!scene.children.some((o) => o.isInstancedMesh), `${Z.key}: set dressing removed`);
  run.b.s = 0;
}
{ // cache: a second visit of the same zone reuses its materials
  window.__forceZone = 'cartoon'; Zs.tick(run, 0.016); const a = meshes[0].material; run.b.s += 400; Zs.tick(run, 0.016); run.b.s = 0;
  window.__forceZone = 'cartoon'; Zs.tick(run, 0.016); ok(meshes[0].material === a, 'zone materials are created once and reused'); run.b.s += 400; Zs.tick(run, 0.016); run.b.s = 0;
}
{ // a rolled zone: opens at its chapter, at most once, never on a campaign run
  const seed = [...Array(5000).keys()].find((s) => zoneRoll(s)?.n === 3);
  const ballMat = new THREE.MeshLambertMaterial(), ballM = new THREE.Mesh(box, ballMat); scene.add(ballM);
  const r2 = Object.assign({}, run, { ctx: Object.assign({}, run.ctx, { ball: { snow: ballM } }), track: {}, seed, chap: { n: 2, bonus: false, s0: 0, s1: 350 }, b: { s: 10, vs: 20 }, mutCoin: 1 });
  r2.track = track; const T2 = { toWorld: track.toWorld }; r2.track = T2;
  Zs.tick(r2, 0.016); ok(!Zs.on, 'rolled zone: closed in chapter 2');
  r2.chap = { n: 3, bonus: false, s0: 350, s1: 900 }; r2.b.s = 351; Zs.tick(r2, 0.016);
  ok(Zs.on && Zs.Z.id === zoneRoll(seed).id && Zs.s1 <= 900 - 10 + 1e-9, 'rolled zone: opens with chapter 3, ends inside it');
  ok(zonesFound().includes(Zs.Z.id), 'discovery log records the zone');
  ok(r2.mutCoin === 2 && Zs.s1 === Math.min(890, 350 + 320), 'rolled zone: x2 coins, end anchored to the chapter start');
  ok(!Zs.Z.base || (meshes[0].material.userData.noPatch && r2.ctx.ball.snow.material === ballMat), 'zone materials opt out of the runner patcher; the ball keeps its own material');
  r2.b.s = 1000; Zs.tick(r2, 0.016); ok(!Zs.on, 'rolled zone: closes');
  ok(r2.mutCoin === 1 && !r2.ctx.ball.snow.layers.isEnabled(OUTLINE_LAYER), 'rolled zone: coin factor and ball outline restored');
  r2.chap = { n: 3, bonus: false, s0: 350, s1: 900 }; r2.b.s = 400; Zs.tick(r2, 0.016); ok(!Zs.on, 'at most one per run');
  const r3 = Object.assign({}, r2, { track: { toWorld: track.toWorld }, level: { id: 4 }, chap: { n: 3, bonus: false, s0: 350, s1: 900 }, b: { s: 351, vs: 20 } });
  Zs.tick(r3, 0.016); ok(!Zs.on, 'campaign run with the same seed: no zone');
}
{ // last quality rung: GERÇEKÇİ uses the cheap Lambert variant, then restores
  const Zl = new SecretZones({ scene, gov: { lite: true, level: 9 } }); run.b.s = 0;
  window.__forceZone = 'real'; Zl.tick(run, 0.016); ok(meshes[0].material.isMeshLambertMaterial && meshes[0].material.userData.zone === 'real', 'lite: realistic zone falls back to Lambert');
  run.b.s += 400; Zl.tick(run, 0.016); run.b.s = 0; ok(meshes[0].material === lam, 'lite: restored');
}
{ // the outline IS the cartoon / ink look: the hull pass runs on the last quality rung too (software GL screenshots had none), one hull per inked material
  const Zl = new SecretZones({ scene, gov: { lite: true, level: 9 } }); run.b.s = 0;
  const ballM = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshLambertMaterial()); scene.add(ballM);
  const r4 = Object.assign({}, run, { ctx: Object.assign({}, run.ctx, { ball: { snow: ballM } }) });
  for (const key of ['cartoon', 'ink']) {
    window.__forceZone = key; Zl.tick(r4, 0.016);
    const inked = meshes.filter((m) => m.layers.isEnabled(OUTLINE_LAYER)), want = meshes.filter((m) => m.material.userData?.zone && m.geometry.attributes.normal && !m.material.transparent);
    ok(Zl.outline && inked.length === want.length && inked.length >= 4, `${key} lite: hull pass on, ${inked.length} inked meshes`);
    ok(new Set(inked.map((m) => m.material)).size === 2, `${key} lite: one zone material per original (lit + basic) carries the hull`);
    ok(ballM.layers.isEnabled(OUTLINE_LAYER) && ballM.material.isMeshLambertMaterial && !ballM.material.userData.zone, `${key} lite: the ball gets the hand-drawn hull, keeps its material`);
    r4.b.s += 400; Zl.tick(r4, 0.016); r4.b.s = 0;
    ok(!ballM.layers.isEnabled(OUTLINE_LAYER) && meshes.every((m) => !m.layers.isEnabled(OUTLINE_LAYER)), `${key} lite: hull layer cleared`);
  }
  scene.remove(ballM);
}
{ // palette: GERÇEKÇİ's sky gradient + fog far from every biome it can open in (RGB distance, 0..1.73)
  const { BIOMES } = await import('../src/runner/biomes.js');
  const rgb = (h) => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255], d = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
  const far = (Z) => Math.min(...BIOMES.map((b) => ([b.sky.top, b.sky.mid, b.sky.horizon].reduce((s, c, i) => s + d(Z.sky[i], c), 0) / 3 + d(Z.fog[0], b.fog.color)) / 2));
  const snow = BIOMES.find((b) => b.id === 'snow');
  const v = far(zoneBy('real')); console.log(`palette: real sky + fog distance to the nearest biome ${v.toFixed(3)}`); ok(v > 0.2, `real: palette distance to the nearest biome ${v.toFixed(3)} > 0.2`);
  const R = zoneBy('real'), warm = (h) => rgb(h)[0] - rgb(h)[2];
  ok(warm(R.sun[0]) > warm(snow.sun.color) && warm(R.sky[2]) > 0.15 && rgb(R.hemi[0])[2] > rgb(R.hemi[0])[0], 'real: warm golden-hour sun / horizon, cool fill light');
  ok(zoneBy('cartoon').kind === 4 && zoneBy('cartoon').ink.w >= 3, 'cartoon: banded outlined-cloud sky, bold hull');
}
ok(zoneBy('neon') === zoneBy('neon') && zoneBy('nope') === null, 'zoneBy by key / id');

console.log(fails ? `${fails} check(s) failed` : `zones: all checks passed (${ZONES.length} zones)`);
process.exit(fails ? 1 : 0);
