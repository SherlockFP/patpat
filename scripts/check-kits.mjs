// Node check (no WebGL): every model of the Blender kits (assets-src/<kit>) reaches the game intact through the real loader (src/assets.js loadKit):
// all keys there, the packs match their sources (position, colour, triangle count), sane bounds, flat normals that agree with the faces, the wheel /
// blades and the yeti's rig kept; a missing file gives {} and a retry, never an exception.
// Usage: node scripts/check-kits.mjs      (packs are made by: node scripts/build-models.mjs --kit)
import fs from 'node:fs';
import * as THREE from 'three';
import { bakeGlb } from './build-models.mjs';
import { MODE_KITS, kit, loadKit, loadKitsFor } from '../src/assets.js';

const ROOT = new URL('../', import.meta.url), KITS = fs.readdirSync(new URL('assets-src/', ROOT));
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
let offline = true;
globalThis.fetch = async (u) => (offline ? new Response('', { status: 404 }) : new Response(fs.readFileSync(new URL('public/models/' + u, ROOT))));

// offline: nothing throws, kit() stays null and the next call tries again
const warn = console.warn;
console.warn = () => {};
ok(Object.keys(await loadKit('town', '')).length === 0 && kit('house_chalet') === null, 'a failed pack must give {} and leave kit() null');
console.warn = (...a) => { ok(false, a.join(' ')); };
offline = false;
await Promise.all(KITS.map((k) => loadKit(k, '')));
console.warn = warn;

ok(KITS.every((k) => Object.values(MODE_KITS).flat().includes(k)) && Object.values(MODE_KITS).flat().every((k) => KITS.includes(k)), 'MODE_KITS and assets-src name the same kits');
await Promise.all(Object.keys(MODE_KITS).map(loadKitsFor));   // (all cached by now)

const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), n = V(), seen = new Set();
for (const k of KITS) {
  const list = JSON.parse(fs.readFileSync(new URL(`assets-src/${k}/kit.json`, ROOT), 'utf8'));
  let tris = 0;
  for (const src of list) {
    const def = kit(src.key), at = `${k}/${src.key}: `;
    ok(!seen.has(src.key), at + 'key used twice'); seen.add(src.key);
    if (!def) { ok(false, at + 'missing'); continue; }
    ok(Math.abs(def.height - src.height_m) <= 0.02 && Math.abs(def.bbox[1]) < 0.02, `${at}height ${def.height} (kit.json ${src.height_m}), base at ${def.bbox[1]}`);
    ok(def.radius > def.height / 2 - 0.01 && def.radius < 45 && def.kind === src.kind && def.theme === src.theme && def.tier >= 0 && def.tier <= 4, `${at}radius ${def.radius} kind ${def.kind} theme ${def.theme} tier ${def.tier}`);
    tris += src.tris;

    if (def.scene) {   // the yeti: same rig, and a sane size in every pose of its clips
      let sk = null;
      def.scene.traverse((o) => { if (o.isSkinnedMesh) sk = o; });
      ok(sk && sk.geometry.attributes.color && sk.geometry.index.count === src.tris * 3, at + 'skinned mesh, colours, triangles');
      ok(def.clips.map((x) => x.name).sort().join() === 'roar,run', at + 'clips ' + def.clips.map((x) => x.name));
      const mx = new THREE.AnimationMixer(def.scene), box = new THREE.Box3(), s = V();
      for (const cl of def.clips) {
        mx.stopAllAction(); mx.clipAction(cl).play();
        for (let i = 0; i < 4; i++) {
          mx.setTime(cl.duration * i / 4); def.scene.updateMatrixWorld(true); sk.computeBoundingBox();
          box.copy(sk.boundingBox).applyMatrix4(sk.matrixWorld).getSize(s);
          ok(s.y > 2.5 && s.y < 5.5 && s.x < 6 && s.z < 6 && box.min.y > -0.6, `${at}${cl.name} pose ${i}: ${s.toArray().map((v) => v.toFixed(2))} base ${box.min.y.toFixed(2)}`);
        }
      }
      continue;
    }

    const raw = bakeGlb(new URL(`assets-src/${k}/${src.key}.glb`, ROOT).pathname);
    if (def.spin) {
      ok((def.geometry.index.count + def.spin.index.count) / 3 === src.tris && def.geometry.attributes.color && def.spin.attributes.color, at + 'triangles / colours of body + spin');
      ok(def.hub[1] > 0.3 * def.height && def.hub[1] < def.height, `${at}hub ${def.hub}`);
      def.spin.computeBoundingBox(); def.spin.boundingBox.getCenter(a);
      ok(Math.hypot(a.x, a.y) < 0.12 * def.height, `${at}the spin mesh is not centred on its hub (${a.x.toFixed(2)}, ${a.y.toFixed(2)})`);
      const box = def.spin.boundingBox.clone().translate(a.fromArray(def.hub));
      def.geometry.computeBoundingBox(); box.union(def.geometry.boundingBox);
      ok([...box.min, ...box.max].every((v, i) => Math.abs(v - def.bbox[i]) < 0.05), `${at}body + spin do not add up to bbox`);
      continue;
    }

    const P = def.geometry.attributes.position.array, C = def.geometry.attributes.color.array, N = def.geometry.attributes.normal.array;
    if (P.length !== src.tris * 9 || raw.pos.length !== P.length) { ok(false, `${at}${P.length / 9} triangles (kit.json ${src.tris}, source ${raw.tris})`); continue; }
    let dp = 0, dc = 0, badN = 0, lo = 1, hi = 0;
    for (let i = 0; i < P.length; i++) {
      dp = Math.max(dp, Math.abs(P[i] - raw.pos[i])); dc = Math.max(dc, Math.abs(C[i] - Math.min(1, Math.max(0, raw.col[i]))));   // (a NaN fails the tests below)
      lo = Math.min(lo, C[i]); hi = Math.max(hi, C[i]);
    }
    for (let i = 0; i < P.length; i += 9) {
      a.fromArray(P, i); b.fromArray(P, i + 3).sub(a); c.fromArray(P, i + 6).sub(a);
      const area = b.cross(c).length();
      if (!(n.fromArray(N, i).length() > 0.97) || (area > 1e-3 && n.dot(b) < 0.97 * area)) badN++;
    }
    ok(dp < 0.002, `${at}positions differ from the source by ${dp} m (rebuild: node scripts/build-models.mjs --kit ${k})`);
    ok(dc < 0.006 && lo >= 0 && hi <= 1 && hi - lo > 0.2, `${at}colours differ from the source by ${dc}, range ${lo.toFixed(2)}..${hi.toFixed(2)}`);
    ok(badN === 0, `${at}${badN} normals disagree with their faces`);
  }
  console.log(`     ${k}: ${list.length} models, ${tris} tris`);
}
console.log(fails ? `check-kits: ${fails} failed` : 'check-kits: all ok');
process.exit(fails ? 1 : 0);
