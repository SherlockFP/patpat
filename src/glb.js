// glb.js — PATPAT's own Blender models (public/models/*.glb: baked COLOR_0, no textures, +Y up, front +Z, origin = base centre, metres).
// loadGlbs() never throws; a missing file leaves GLB.<name> unset and every caller keeps its procedural fallback.
//   GLB.critter_bunny / GLB.prop_pine ... = BufferGeometry (position, normal, color)     GLB.yeti = { scene, clips } -> cloneYeti() gives a private skinned copy
import * as THREE from 'three';

export const GLB = {};
const STATIC = ['critter_arcticfox', 'critter_bunny', 'critter_clownbot', 'critter_jelly', 'critter_lavabug', 'critter_miniyeti', 'critter_panda', 'critter_penguin',
  'critter_polarcub', 'critter_robot', 'critter_scorpion', 'critter_snowmini', 'critter_squirrel', 'prop_crate', 'prop_logpile', 'prop_pine', 'prop_rock_big',
  'prop_rock_small', 'prop_sign', 'prop_sled', 'prop_snowman', 'prop_coin', 'prop_barrier', 'prop_cabin', 'train_loco', 'train_car_cyan',
  'train_car_yellow', 'train_car_orange', 'train_car_ice', 'train_ride', 'train_ride_ice', 'prop_fence', 'prop_log_fallen', 'critter_skier', 'prop_snowchunk'];
let _clone = null;

async function gltfLoader() {
  const [{ GLTFLoader }, su] = await Promise.all([import('three/examples/jsm/loaders/GLTFLoader.js'), import('three/examples/jsm/utils/SkeletonUtils.js')]);
  _clone = su.clone;
  return new GLTFLoader();
}

async function fetchGltf(loader, url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return loader.parseAsync(await r.arrayBuffer(), '');
}

/** A kit model that keeps its nodes (see the top of assets.js): skinned -> { scene, clips }; with a "spin" node -> { geometry, spin, hub } */
export async function loadKitGlb(url) {
  const { scene, animations } = await fetchGltf(await gltfLoader(), url);
  if (animations.length) return { scene, clips: animations };
  scene.updateMatrixWorld(true);
  const out = {};
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = toFloat(o.geometry).applyMatrix4(o.matrixWorld);
    let p = o;
    while (p && p.name !== 'spin') p = p.parent;
    if (p) { out.hub = p.getWorldPosition(new THREE.Vector3()).toArray(); out.spin = g.translate(-out.hub[0], -out.hub[1], -out.hub[2]); } else out.geometry = g;
  });
  if (!out.geometry || !out.spin) throw new Error('body or spin mesh missing');
  return out;
}

/** names: a subset to load first (a new player's first run: the yeti + coin); a later full call skips what is already in */
export async function loadGlbs(base = './models/', names = ['yeti'].concat(STATIC)) {
  try {
    const loader = await gltfLoader();
    await Promise.all(names.filter((n) => !GLB[n]).map(async (name) => {
      try {
        const gltf = await fetchGltf(loader, `${base}${name}.glb`);
        if (name === 'yeti') {
          if (!gltf.animations.length) throw new Error('no clips');
          GLB.yeti = { scene: gltf.scene, clips: gltf.animations };
          return;
        }
        let g = null;
        gltf.scene.updateMatrixWorld(true);
        gltf.scene.traverse((o) => { if (!g && o.isMesh) { g = toFloat(o.geometry); g.applyMatrix4(o.matrixWorld); } });
        if (!g || !g.attributes.color) throw new Error('no coloured mesh');
        g.computeBoundingBox();
        GLB[name] = g;
        if (name === 'train_loco') GLB.train_loco_ice = frosted(g);      // (the ice line's loco is the same model, frosted: one file less)
      } catch (e) { console.warn(`[glb] ${name}:`, e && e.message ? e.message : e); }
    }));
  } catch (e) { console.warn('[glb] unavailable, procedural models stay:', e && e.message ? e.message : e); }
}

// pull every baked colour toward ice blue, keeping its own light and dark
function frosted(src) {
  const g = src.clone(), c = g.attributes.color;
  for (let i = 0; i < c.count; i++) {
    const r = c.getX(i), gr = c.getY(i), b = c.getZ(i), l = 0.3 * r + 0.6 * gr + 0.1 * b;
    c.setXYZ(i, r * 0.3 + 0.7 * (0.12 + 0.55 * l), gr * 0.3 + 0.7 * (0.35 + 0.6 * l), b * 0.3 + 0.7 * (0.62 + 0.5 * l));
  }
  return g;
}

// The GLBs are KHR_mesh_quantization (normalized int16 / int8 / uint8): applyMatrix4 would clamp metres back into [-1, 1], and callers
// expect float attributes, so the extracted geometry is rebuilt as float32 (the old unquantized layout).
function toFloat(src) {
  const g = new THREE.BufferGeometry();
  if (src.index) g.setIndex(src.index.clone());
  for (const k in src.attributes) {
    const a = src.attributes[k], n = a.itemSize, f = new Float32Array(a.count * n);
    for (let i = 0; i < a.count; i++) for (let j = 0; j < n; j++) f[i * n + j] = a.getComponent(i, j);
    g.setAttribute(k, new THREE.BufferAttribute(f, n));
  }
  return g;
}

/** a private skinned copy of the yeti (Object3D) + its clips, or null */
export function cloneYeti() {
  return GLB.yeti && _clone ? { model: _clone(GLB.yeti.scene), clips: GLB.yeti.clips } : null;
}
