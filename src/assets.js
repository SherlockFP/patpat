// assets.js — runtime loader for the baked models: PATPAT's own Blender KITS and the older Kenney (CC0) set.
//
// KITS (scripts/blender/<kit>.py -> assets-src/<kit> -> `node scripts/build-models.mjs --kit` -> public/models/kit_*)
//
//   kit('house_chalet')      -> def, or null while its pack is not in (or failed): the old model stays the fallback,
//                                 const def = kit('pine_tall') || lib.k_pine_a;
//   loadKit('town')          -> Promise<{ key: def }> of one kit; cached, never rejects ({} on failure, the next call tries again)
//   loadKitsFor('cig')       -> the kits of one mode (MODE_KITS). main.js calls it: 'menu' after the lobby's first models, 'cig' + 'rush' on the
//                                 first touch, and each mode again when it starts. Nothing waits for it: ask kit() whenever a world / run is built.
//
//   def = { name, geometry, radius, height, tier, kind, bbox: [minx, miny, minz, maxx, maxy, maxz], theme }     same shape as a lib / Kenney def
//     geometry   non-indexed, flat normals, linear vertex colours that already hold the baked occlusion and top light. Shared: never dispose it.
//     kind / theme   as in assets-src/<kit>/kit.json ('house', 'landmark', 'villager' ... / 'village', 'istanbul' ...)
//   ferris_wheel, windmill: + spin (the wheel's geometry, centred on its hub) and hub [x, y, z]: a second mesh at hub, turned about +Z.
//   kitMaterial({ glow, floor }) -> a new material that shows a kit as on its Blender sheet (flat Lambert, blue snow shade, a small gain): one per mode is enough for
//                                 any number of InstancedMesh / BatchedMesh. glow lights the window-yellow vertex colours, floor = the least share of its own
//                                 colour a model keeps in dark or tinted light. One program for all values. Keep it FrontSide (DoubleSide turns snow_globe into a solid ball), add no AO / gradient.
//   Look at a kit in the game's own renderer: ?debug&hq&gallery=town
//
// KENNEY SET
//
// public/models/kenney.json + kenney.bin.gz are produced by scripts/build-models.mjs. Every model is a single
// non-indexed triangle soup with baked vertex colours and NO textures, so it plugs straight into the
// one-InstancedMesh-per-prop-type pipeline (same shape as the procedural props in props.js):
//
//   const models = await loadModels();            // {} if the files are missing -> keep procedural props
//   const def = models.k_sedan;                   // { name, geometry, radius, height, tier, kind }
//   new THREE.InstancedMesh(def.geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), n)
//
// Conventions (identical to props.js): metres, Y up, origin at bottom-centre (min y = 0), front faces +Z.
//
// Binary layout (see the header of scripts/build-models.mjs for the authoritative description):
//   per model:  position Int16 x3 per vertex (metres = value * model.scale)   -> posOffset
//               colour   Uint8 x3 per vertex, sRGB encoded -> decoded here to LINEAR floats -> colOffset
//               normal   Int8 x3 per TRIANGLE (flat, value / 127)                   -> norOffset
//   radius / height come baked in the manifest (no bounds pass on the main thread).

import * as THREE from 'three';
import { loadKitGlb } from './glb.js';
import { patchMaterial } from './shaders.js';

export const CREDITS = '3D modeller: Kenney (kenney.nl) — CC0';

/** 8-bit sRGB -> linear float (three.js treats vertex colours as linear). */
const SRGB_TO_LINEAR = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  SRGB_TO_LINEAR[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/**
 * Decode the manifest + binary into prop definitions. Pure (no fetch), so it can be unit-tested in Node.
 * @param {object} json         parsed kenney.json
 * @param {ArrayBuffer} buffer  kenney.bin (decompressed)
 * @returns {Object<string, {name:string, geometry:THREE.BufferGeometry, radius:number, height:number, tier:number, kind:string}>}
 */
export function parseModels(json, buffer) {
  const out = {};
  if (!json || json.version !== 2 || !json.models) throw new Error('unsupported kenney.json');
  for (const key of Object.keys(json.models)) {
    const m = json.models[key];
    try {
      const nv = m.verts;
      if (m.posOffset + nv * 6 > buffer.byteLength || m.colOffset + nv * 3 > buffer.byteLength || m.norOffset + nv > buffer.byteLength) {
        throw new Error('data out of range');
      }
      const P = new Int16Array(buffer, m.posOffset, nv * 3);
      const C = new Uint8Array(buffer, m.colOffset, nv * 3);
      const N = new Int8Array(buffer, m.norOffset, nv);
      const pos = new Float32Array(nv * 3);
      const col = new Float32Array(nv * 3);
      const nor = new Float32Array(nv * 3);
      const q = m.scale;
      for (let i = 0; i < nv * 3; i++) {
        pos[i] = P[i] * q;
        col[i] = SRGB_TO_LINEAR[C[i]];
        const f = ((i / 9) | 0) * 3 + (i % 3);   // the triangle's normal, repeated on its 3 vertices
        nor[i] = N[f] / 127;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geometry.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
      out[key] = {
        name: key,
        geometry,
        radius: m.radius,
        height: m.height,
        tier: m.tier,
        kind: m.kind,
        bbox: m.bbox,
        theme: m.theme,
      };
    } catch (e) {
      console.warn(`[assets] skipped model "${key}":`, e && e.message ? e.message : e);
    }
  }
  return out;
}

/**
 * Fetch and decode the baked models. Never throws: on any failure it warns and returns {} so the game keeps
 * running on its procedural props.
 * @param {string} [base='./models/']  folder holding kenney.json + kenney.bin.gz (relative to the page)
 */
export async function loadModels(base = './models/') {
  try {
    const { json, buffer } = await fetchPack(base, 'kenney');
    return parseModels(json, buffer);
  } catch (e) {
    console.warn('[assets] baked models unavailable, falling back to procedural props:', e && e.message ? e.message : e);
    return {};
  }
}

async function fetchPack(base, name) {
  // gzip-in-file: 1.1 MB -> 0.27 MB on the wire whatever the host compresses. No DecompressionStream (Safari < 16.4): a raw .bin if one is
  // deployed (it is not shipped), else the fallback models.
  const gz = typeof DecompressionStream === 'function';
  const [jr, br] = await Promise.all([fetch(`${base}${name}.json`), fetch(`${base}${name}${gz ? '.bin.gz' : '.bin'}`)]);
  if (!jr.ok || !br.ok) throw new Error(`HTTP ${jr.status}/${br.status}`);
  const json = await jr.json(); // dev servers answer unknown paths with index.html -> JSON parse throws -> caught
  let buffer = await br.arrayBuffer();
  const b = new Uint8Array(buffer, 0, 2);
  if (gz && b[0] === 0x1f && b[1] === 0x8b) buffer = await new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();   // (a host that sends .gz with Content-Encoding: gzip already inflated it)
  return { json, buffer };
}

// ---------- kits (see the top of the file) ----------
export const MODE_KITS = {
  menu: ['nature', 'cast', 'town', 'landmarks'],
  cig: ['town', 'nature', 'cast', 'landmarks', 'regions', 'rushkit'],
  rush: ['cast', 'nature', 'landmarks', 'town', 'rushkit'],
  arena: ['nature', 'town', 'arenamaps'],
  boss: ['bosses'],      // (MACERA boss levels only: src/runner/bosses.js loads it)
  bossB: ['bossesb'],    // (the bosses of acts 8-10 only)
};
const KIT = {}, kitP = {};

// The gain undoes what the game's lights take off compared with the Blender sheets (facades about a quarter darker, snow a warm grey).
export const kitMaterial = ({ glow = 0.35, floor = 0.35 } = {}) => patchMaterial(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: new THREE.Color(1.18, 1.2, 1.24) }), { snow: true, kit: { glow, floor } });

export const kit = (key) => KIT[key] || null;

export function loadKit(name, base = './models/') {
  return kitP[name] ||= (async () => {
    const { json, buffer } = await fetchPack(base, 'kit_' + name);
    const out = {};
    let t = performance.now();
    for (const key in json.models) {   // (a pack may land in the middle of a run: at most ~3 ms of decoding per frame, not 40+ on a phone)
      Object.assign(out, parseModels({ version: json.version, models: { [key]: json.models[key] } }, buffer));
      if (performance.now() - t > 3) { await new Promise((r) => setTimeout(r)); t = performance.now(); }
    }
    await Promise.all(Object.entries(json.glb || {}).map(async ([key, { radius, height, tier, kind, bbox, theme }]) => {
      try { out[key] = { name: key, radius, height, tier, kind, bbox, theme, ...await loadKitGlb(`${base}kit_${key}.glb`) }; } catch (e) { console.warn(`[assets] skipped model "${key}":`, e?.message || e); }
    }));
    return Object.assign(KIT, out) && out;
  })().catch((e) => {
    console.warn(`[assets] kit "${name}" unavailable, the old models stay:`, e?.message || e);
    delete kitP[name];
    return {};
  });
}

export const loadKitsFor = (mode) => Promise.all(MODE_KITS[mode].map((k) => loadKit(k)));
