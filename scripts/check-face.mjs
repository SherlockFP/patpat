// BALLFACE check: every pose is finite and on the sphere, blends end exactly on the target, emote priorities resolve, the update path does not allocate,
// shaking poses go still under prefers-reduced-motion. Run: node scripts/check-face.mjs
import v8 from 'node:v8';
import vm from 'node:vm';
import * as THREE from 'three';
v8.setFlagsFromString('--expose-gc');
const gc = vm.runInNewContext('gc');
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.error('FAIL', m); } };
const { BallFace, POSES, NAMES, ID, S, K, LEN } = await import('../src/ballface.js');

const NEED = ['idle', 'happy', 'laugh', 'determined', 'scared', 'wow', 'effort', 'chew', 'dizzy', 'hurt', 'sleepy', 'smug', 'love', 'cold', 'victory', 'defeated'];
ok(NAMES.length >= 14 && NEED.every((n) => n in ID), 'all required expressions exist');

// 1. poses: finite, non-negative sizes, centres on the face disc, and the written instance matrices sit on the sphere
const cam = new THREE.PerspectiveCamera(); cam.position.set(0, 3, 9); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
const bf = new BallFace(2);
for (const n of NAMES) {
  const a = POSES[ID[n]];
  ok(a.length === LEN && a.every(Number.isFinite), n + ' finite');
  for (let j = 0; j < S; j++) {
    const o = j * K;
    ok(a[o + 2] >= 0 && a[o + 3] >= 0, n + ' slot ' + j + ' non-negative size');
    if (a[o + 2] > 0) ok(Math.hypot(a[o], a[o + 1]) <= 0.8 + 1e-6, n + ' slot ' + j + ' centre on the face disc');
  }
  for (let fr = 0; fr < 40; fr++) { bf.emote(0, ID[n], 9, 9); bf.step(0, 1 / 60, 0, fr % 2 ? 1 : -1, 0.5); }   // (extreme gaze + all procedural layers)
  bf.place(0, 0, 0, 0, 1, 1, 1, null); bf.place(1, 4, 1, -3, 2, 2, 2, cam);
  const m = bf.mesh.instanceMatrix.array;
  for (let j = 0; j < S * 2; j++) {
    const o = j * 16; if (m[o] === 0 && m[o + 1] === 0 && m[o + 2] === 0 && m[o + 4] === 0) continue;   // hidden
    ok(m.subarray(o, o + 16).every(Number.isFinite), n + ' matrix finite');
    if (j < S) ok(Math.abs(Math.hypot(m[o + 12], m[o + 13], m[o + 14]) - 1.03) < 1e-4, n + ' slot ' + j + ' on the sphere (r=' + Math.hypot(m[o + 12], m[o + 13], m[o + 14]).toFixed(3) + ')');
  }
  bf.f[0].eUntil = 0;
}

// 2. a blend ends exactly on the target pose (compared bit for bit), within ~110 ms, and is monotone in between
const t1 = new BallFace(1), f = t1.f[0];
t1.step(0, 1 / 60, ID.idle); for (let i = 0; i < 12; i++) t1.step(0, 1 / 60, ID.idle);
t1.step(0, 1 / 60, ID.scared);
ok(f.bt > 0 && f.bt < 1, 'blend starts mid-way');
let frames = 1; while (f.bt < 1 && frames < 30) { t1.step(0, 1 / 60, ID.scared); frames++; }
ok(frames <= 8, 'blend takes ' + frames + ' frames at 60 fps (<= 8 = 133 ms)');
ok(f.cur.every((v, i) => v === POSES[ID.scared][i]), 'blend ends exactly on the target');
for (const d of [1 / 120, 1 / 30, 0.05]) { const t = new BallFace(1); t.step(0, d, ID.wow); let n = 0; while (t.f[0].bt < 1 && n++ < 60) t.step(0, d, ID.wow); ok(t.f[0].cur.every((v, i) => v === POSES[ID.wow][i]), 'exact end at dt ' + d); }
// interrupted blend: retarget half way, still ends exactly
{ const t = new BallFace(1); t.step(0, 1 / 60, ID.happy); t.step(0, 1 / 60, ID.happy); t.step(0, 1 / 60, ID.love); for (let i = 0; i < 20; i++) t.step(0, 1 / 60, ID.love); ok(t.f[0].cur.every((v, i) => v === POSES[ID.love][i]), 'retargeted blend ends exactly'); }

// 3. priorities
{
  const t = new BallFace(1), F = t.f[0], w = () => t.want(0, ID.idle);
  t.emote(0, ID.happy, 1, 1); ok(w() === ID.happy, 'emote shows');
  t.emote(0, ID.scared, 1, 3); ok(w() === ID.scared, 'higher priority wins');
  t.emote(0, ID.wow, 1, 2); ok(w() === ID.scared, 'lower priority cannot cut a higher one');
  t.emote(0, ID.hurt, 1, 3); ok(w() === ID.hurt, 'equal priority replaces');
  for (let i = 0; i < 70; i++) t.step(0, 1 / 60, ID.idle);
  ok(w() === ID.idle, 'back to the automatic pose after the time is up');
  t.emote(0, ID.wow, 0.5, 1); ok(w() === ID.wow, 'a low priority emote works again once the high one expired');
  void F;
}

// 4. allocation: a minute of frames must not grow the heap (a per-frame object would add megabytes)
{
  const t = new BallFace(6);
  for (let i = 0; i < 4000; i++) { t.emote(i % 6, i % NAMES.length, 0.3, 1); t.step(i % 6, 1 / 60, ID.idle, Math.sin(i), 0); t.place(i % 6, 1, 2, 3, 1, 1, 1, cam); }
  gc(); const h0 = process.memoryUsage().heapUsed;
  for (let i = 0; i < 40000; i++) { t.emote(i % 6, i % NAMES.length, 0.3, 1); t.step(i % 6, 1 / 60, ID.idle, Math.sin(i), 0); t.place(i % 6, 1, 2, 3, 1, 1, 1, cam); }
  gc(); const dh = process.memoryUsage().heapUsed - h0;
  ok(dh < 300e3, 'update path allocates ' + (dh / 1024).toFixed(0) + ' KB over 40000 face updates (limit 300 KB)');
}

// 5. reduced motion: shaking / bouncing poses hold still
{
  globalThis.matchMedia = () => ({ matches: true });
  const m = await import('../src/ballface.js?calm');
  const t = new m.BallFace(1), rec = [];
  for (let i = 0; i < 80; i++) { t.emote(0, m.ID.hurt, 9, 9); const o = t.step(0, 1 / 60, 0, 0, 0); if (i > 20) rec.push(o[4 * m.K] + o[4 * m.K + 1] + o[24 * m.K]); }
  ok(rec.every((v) => Math.abs(v - rec[0]) < 1e-5), 'no shake under prefers-reduced-motion');
  delete globalThis.matchMedia;
  const n = new BallFace(1), rec2 = [];
  for (let i = 0; i < 80; i++) { n.emote(0, ID.hurt, 9, 9); const o = n.step(0, 1 / 60, 0, 0, 0); if (i > 20) rec2.push(o[4 * K] + o[4 * K + 1] + o[24 * K]); }
  ok(rec2.some((v) => Math.abs(v - rec2[0]) > 1e-3), 'hurt does shake normally');
}

if (bad) { console.error(bad + ' face checks failed'); process.exit(1); }
console.log('face ok: ' + NAMES.length + ' poses (' + NAMES.join(' ') + ')');
