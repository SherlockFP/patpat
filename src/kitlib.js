// kitlib.js — swaps Blender-kit geometry into the prop library (one swap table for every world). A type keeps its name, tier, kind and
// def.radius and def.height (so placement, mass and balance do not change: a DAĞ simulates identically); it gets the kit's shape, def.kit = 1
// and its bbox (bbox[4] is the drawn height).
//   applyKits(lib) -> number of types replaced by this call. Idempotent; call it again after every pack that lands.
import * as THREE from 'three';
import { kit } from './assets.js';
import { GLB } from './glb.js';

export const SWAP = {
  pine: 'pine_classic', pine_small: 'pine_young', k_pine_small: 'pine_young', pine_big: 'pine_old_wide',
  k_pine_a: 'pine_tall', k_pine_a_big: 'pine_tall', k_pine_b: 'pine_classic', k_pine_b_big: 'pine_classic', k_pine_c: 'pine_crooked', k_pine_c_big: 'pine_crooked',
  k_tree_small: 'birch_single', bush_small: 'bush_frozen', pebble: 'rock_small', boulder: 'rock_large', rock_big: 'rock_huge',
  k_rock_small: 'rock_small', k_rock_a: 'rock_medium', k_rock_b: 'rock_medium', k_rock_c: 'rock_medium', k_rock_d: 'rock_medium',
  snowman: 'prop_snowman', k_snowman: 'prop_snowman', penguin: 'critter_penguin', person: 'villager_mail', skier: 'villager_skier',
  cabin: 'house_cottage', house: 'house_chalet', house_tall: 'house_townhouse', shop: 'house_bakery', apartment: 'apt_step', hotel: 'house_inn',
  clocktower: 'clocktower', castle: 'castle', stadium: 'stadium', car: 'car', bus: 'bus', ferris_wheel: 'ferris_wheel',
  robot: 'critter_robot', yeti: 'yeti', golem: 'golem',
  k_house_a: 'house_chalet', k_house_b: 'house_townhouse', k_house_c: 'house_cottage', k_house_d: 'house_bakery', k_house_e: 'house_toyshop', k_house_f: 'house_inn',
  k_house_g: 'house_cottage', k_house_h: 'house_chalet', k_house_i: 'house_toyshop', k_house_j: 'house_townhouse', k_house_k: 'house_bakery', k_house_l: 'house_inn',
};
export const MAX_STRETCH = 1.6;            // a swap that would change the height by more than this is skipped
export const YETI_TINT = [2, 1.95, 2];     // the yeti's baked colours expect the skin tint (cosmetics.js default)

/** The wheel as one still mesh (body + the spinning part at its hub). */
function joined(def) {
  const out = new THREE.BufferGeometry();
  const parts = [def.geometry, def.spin.clone().translate(...def.hub)].map((g) => (g.index ? g.toNonIndexed() : g));
  for (const k of ['position', 'normal', 'color']) {
    const a = new Float32Array((parts[0].attributes[k].count + parts[1].attributes[k].count) * 3);
    let o = 0;
    for (const { attributes: { [k]: p } } of parts) for (let i = 0; i < p.count; i++) for (let j = 0; j < 3; j++) a[o++] = p.getComponent(i, j);
    out.setAttribute(k, new THREE.BufferAttribute(a, 3));
  }
  return out;
}

/** A still pose of the skinned yeti (first moment of its run clip), tinted, flat shaded, standing on y = 0. */
function posedYeti({ scene, clips }) {
  let sk = null;
  scene.traverse((o) => { if (o.isSkinnedMesh && !sk) sk = o; });
  if (!sk) return null;
  const rest = sk.skeleton.bones.map((b) => [b.position.clone(), b.quaternion.clone(), b.scale.clone()]);
  const mixer = new THREE.AnimationMixer(scene);
  mixer.clipAction(THREE.AnimationClip.findByName(clips, 'run') || clips[0]).play(); mixer.setTime(0);
  scene.updateMatrixWorld(true); sk.skeleton.update();
  const src = sk.geometry, idx = src.index, n = idx ? idx.count : src.attributes.position.count;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), v = new THREE.Vector3(), C = src.attributes.color;
  for (let i = 0; i < n; i++) {
    const k = idx ? idx.getX(i) : i;
    sk.getVertexPosition(k, v).applyMatrix4(sk.matrixWorld).toArray(pos, i * 3);
    for (let j = 0; j < 3; j++) col[i * 3 + j] = (C ? C.getComponent(k, j) : 0.8) * YETI_TINT[j];
  }
  mixer.stopAllAction(); mixer.uncacheRoot(scene);
  sk.skeleton.bones.forEach((b, i) => { b.position.copy(rest[i][0]); b.quaternion.copy(rest[i][1]); b.scale.copy(rest[i][2]); });   // (GLB.yeti is the template every Rush clone is made from)
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();   // (non-indexed: flat)
  g.computeBoundingBox();
  g.translate(0, -g.boundingBox.min.y, 0);
  return g;
}

/** A fresh copy of the kit geometry at its natural size, or null while its pack (or the yeti) is not in. */
function source(key) {
  if (key === 'yeti') return GLB.yeti ? posedYeti(GLB.yeti) : null;
  const def = kit(key);
  if (!def || !def.geometry) return null;
  return def.spin ? joined(def) : def.geometry.clone();
}

export function applyKits(lib) {
  let n = 0;
  for (const type in SWAP) {
    const old = lib[type];
    if (!old || old.kit || old.kitSkip || !old.geometry) continue;
    const g = source(SWAP[type]);
    if (!g) continue;
    g.computeBoundingSphere();
    const s = old.radius / g.boundingSphere.radius;
    g.scale(s, s, s);
    g.computeBoundingBox(); g.computeBoundingSphere();
    const bb = g.boundingBox, stretch = bb.max.y / old.height;
    if (stretch > MAX_STRETCH || stretch < 1 / MAX_STRETCH) { old.kitSkip = 1; g.dispose(); continue; }
    lib[type] = { ...old, geometry: g, radius: old.radius, bbox: [bb.min.x, bb.min.y, bb.min.z, bb.max.x, bb.max.y, bb.max.z], kit: 1 };
    n++;
  }
  return n;
}
