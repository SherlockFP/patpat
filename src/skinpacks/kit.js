// The set skins' toolkit. A toy is a list of named PARTS merged into one vertex-colour mesh (one draw call); each part keeps its own transform,
// rewritten on the CPU at 30 Hz, so lids open and wheels roll without extra calls. Units: ball radius 1, ground at y = -1, +z faces the camera.
import * as THREE from 'three';

const _c = new THREE.Color(), _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3();
export const TAU = Math.PI * 2;

// ---------- geometry ----------
/** non-indexed position + RGBA copy; col = hex | [hex, alpha] | fn(x, y, z) of a face's centre */
export function paint(geo, col) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (g !== geo) geo.dispose();
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  const P = g.attributes.position, C = new Float32Array(P.count * 4);
  for (let f = 0; f < P.count; f += 3) {
    let h = col;
    if (typeof col === 'function') h = col((P.getX(f) + P.getX(f + 1) + P.getX(f + 2)) / 3, (P.getY(f) + P.getY(f + 1) + P.getY(f + 2)) / 3, (P.getZ(f) + P.getZ(f + 1) + P.getZ(f + 2)) / 3);
    const a = Array.isArray(h) ? h[1] : 1;
    _c.set(Array.isArray(h) ? h[0] : h);
    for (let i = f; i < f + 3; i++) { C[i * 4] = _c.r; C[i * 4 + 1] = _c.g; C[i * 4 + 2] = _c.b; C[i * 4 + 3] = a; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(C, 4));
  return g;
}
/** paint + place */
export function P(geo, col, p, r, s) {
  if (s) geo.scale(...(Array.isArray(s) ? s : [s, s, s]));
  if (r) geo.applyQuaternion(_q.setFromEuler(new THREE.Euler(...r)));
  if (p) geo.translate(...p);
  return paint(geo, col);
}
export const ico = (r, d = 2) => new THREE.IcosahedronGeometry(r, d);
export const cyl = (rt, rb, h, seg = 12, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export const torus = (R, t, a = 6, b = 24, arc = TAU) => new THREE.TorusGeometry(R, t, a, b, arc);
export const lathe = (pts, seg = 16) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
export const tube = (pts, r, seg = 16, side = 5) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, side, false);
/** move every vertex along its own direction by fn(unit x, y, z) */
export function warp(geo, fn) {
  const a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) { _v.fromBufferAttribute(a, i); const r = _v.length() || 1, k = fn(_v.x / r, _v.y / r, _v.z / r); a.setXYZ(i, _v.x * k, _v.y * k, _v.z * k); }
  return geo;
}

function join(list) {
  let n = 0;
  for (const g of list) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 4);
  let o = 0;
  for (const g of list) { pos.set(g.attributes.position.array, o * 3); col.set(g.attributes.color.array, o * 4); o += g.attributes.position.count; g.dispose(); }
  return { pos, col, n };
}

/**
 * spec: [[name, geometry | geometry[] | null, pivot?, parent?], ...] in draw order (see-through parts last; a parent comes before its children).
 * -> { geometry, part: { name: { p, r, s } }, flush() }. Geometry is given at rest in ball units; p starts at the pivot.
 */
export function build(spec) {
  const list = spec.map(([name, g, pivot = [0, 0, 0], parent]) => ({ name, parent, pivot, mesh: g ? join([].concat(g)) : { pos: new Float32Array(0), col: new Float32Array(0), n: 0 } }));
  const total = list.reduce((a, x) => a + x.mesh.n, 0), pos = new Float32Array(total * 3), col = new Float32Array(total * 4), part = {};
  let off = 0;
  for (const x of list) {
    const base = x.mesh.pos;
    for (let i = 0; i < x.mesh.n; i++) for (let j = 0; j < 3; j++) base[i * 3 + j] -= x.pivot[j];
    col.set(x.mesh.col, off * 4);
    const up = x.parent ? part[x.parent] : null;
    // (a child's p is relative to its parent's pivot)
    const p = new THREE.Vector3(...x.pivot); if (up) p.sub(up.rest);
    part[x.name] = { p, r: new THREE.Euler(), s: new THREE.Vector3(1, 1, 1), rest: new THREE.Vector3(...x.pivot), m: new THREE.Matrix4(), up, base, off, n: x.mesh.n };
    off += x.mesh.n;
  }
  const geometry = new THREE.BufferGeometry(), attr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', attr);
  geometry.setAttribute('color', new THREE.BufferAttribute(col, 4));
  const order = Object.values(part);
  const flush = () => {
    for (let k = 0; k < order.length; k++) {
      const x = order[k];
      x.m.compose(x.p, _q.setFromEuler(x.r), x.s);
      if (x.up) x.m.premultiply(x.up.m);
      const e = x.m.elements, b = x.base;
      for (let i = 0, w = x.off * 3; i < x.n * 3; i += 3, w += 3) {
        const X = b[i], Y = b[i + 1], Z = b[i + 2];
        pos[w] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; pos[w + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; pos[w + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14];
      }
    }
    attr.needsUpdate = true;
  };
  flush();
  geometry.computeBoundingSphere();
  geometry.boundingSphere.radius = Math.max(geometry.boundingSphere.radius, 3);   // (parts move: never culled by their rest pose)
  return { geometry, part, flush };
}

// ---------- materials ----------
export function toy({ alpha = false, glow = 0, shine = 40, spec = 0x555555, emissive = 0x000000 } = {}) {
  const m = new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: shine, specular: spec, emissive, transparent: alpha, side: alpha ? THREE.FrontSide : THREE.DoubleSide });
  if (glow) {   // alpha < 1 marks a glowing face (kestane): its own colour is added as light
    const u = { value: glow };
    m.userData.glow = u;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uGlow = u;
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform float uGlow;\nvoid main() {')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR_ALPHA\n\ttotalEmissiveRadiance += diffuseColor.rgb * ( ( 1.0 - vColor.a ) * uGlow );\n#endif');
    };
    m.customProgramCacheKey = () => 'skin-glow';
  }
  return m;
}

// ---------- the two shapes of a set skin ----------
/** true about 30 times a second */
const pace = () => { let a = 1; return (dt) => { a += dt; if (a < 1 / 31) return false; a = Math.min(a - 1 / 31, 1 / 31); return true; }; };

/** a skin whose rolling ball is the toy itself: anim(part, dt, t, mesh, rx) -> moves parts */
export function core(b, material, anim, extra = {}) {
  const tick = pace();
  let acc = 0;
  return { geometry: b.geometry, material, puff: 0xffffff, face: true, update: anim && ((dt, t, mesh, rx) => { acc += dt; if (!tick(dt)) return; anim(b.part, acc, t, mesh, rx || IDLE); acc = 0; b.flush(); }), ...extra };
}
/** an upright toy riding over the ball's place: anim(part, dt, t, rx, mesh). Without `ball` it replaces the ball, with `ball` it sits on a rolling one. */
export function ride(b, material, anim, extra = {}, ball = null) {
  const mesh = new THREE.Mesh(b.geometry, material);
  mesh.frustumCulled = false;
  const tick = pace();
  let acc = 0;
  const r = {
    mesh, hidesHat: true,
    update(dt, t, rx) { acc += dt; if (!tick(dt)) return; if (anim) anim(b.part, acc, t, rx, mesh); acc = 0; b.flush(); },
    dispose() { b.geometry.dispose(); material.dispose(); },
  };
  const base = ball || { geometry: paint(ico(0.04, 0), 0xffffff), material: toy(), face: false };
  return { puff: 0xffffff, face: false, ...base, ride: r, ...extra };
}
const IDLE = { speed: 0, turn: 0, yaw: 0, dist: 0, air: 0, land: 0, hit: 0, grow: 0, combo: 0, stage: 0 };

/** damped spring on obj[key] towards want; obj[key + 'V'] holds its speed */
export function spring(o, key, want, dt, k = 60, damp = 9) {
  const h = Math.min(dt, 0.05), vk = key + 'V';
  o[vk] = (o[vk] || 0) + ((want - (o[key] || 0)) * k - (o[vk] || 0) * damp) * h;
  return (o[key] = (o[key] || 0) + o[vk] * h);
}

/** world up in the mesh's own frame (loose things inside a rolling jar fall towards world down) */
const _up = new THREE.Vector3();
export function localUp(mesh) {
  if (!mesh || mesh.isInstancedMesh) return _up.set(0, 1, 0);
  mesh.getWorldQuaternion(_q).invert();
  return _up.set(0, 1, 0).applyQuaternion(_q);
}

// ---------- Blender models (public/models/skin_<key>.bin.gz, see scripts/build-models.mjs) ----------
const MODELS = {};
export function addModel(key, buffer) {
  const n = new DataView(buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, n))), at = 4 + n;
  MODELS[key] = Object.fromEntries(head.parts.map((p) => [p.name, { ...p, pos: new Int16Array(buffer, at + p.off, p.n * 3), col: new Uint8Array(buffer, at + p.off + p.n * 6, p.n * 3) }]));
}
/** fetch models once; a missing file leaves the procedural stand-in */
export async function loadModels(keys) {
  await Promise.all(keys.filter((k) => !MODELS[k]).map(async (key) => {
    try {
      const res = await fetch(`./models/skin_${key}.bin.gz`);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      let buf = await res.arrayBuffer();
      const b = new Uint8Array(buf, 0, 2);
      if (b[0] === 0x1f && b[1] === 0x8b) buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();   // (shortcut: needs DecompressionStream; Safari < 16.4 keeps the stand-in)
      addModel(key, buf);
    } catch (e) { console.warn(`[skins] model ${key}:`, e?.message || e); }
  }));
}
/** one node of a loaded model, placed: scale s about the model origin, then offset p. -> { geo, pivot } or null. alpha makes it see-through, tint(hex) repaints it. */
export function node(key, name, s = 1, p = [0, 0, 0], { alpha = 1 } = {}) {
  const m = MODELS[key]?.[name];
  if (!m) return null;
  const pivot = m.pivot.map((v, j) => v * s + p[j]), pos = new Float32Array(m.n * 3), col = new Float32Array(m.n * 4);
  for (let i = 0; i < m.n; i++) {
    for (let j = 0; j < 3; j++) { pos[i * 3 + j] = m.pos[i * 3 + j] * m.scale * s + pivot[j]; const c = m.col[i * 3 + j] / 255; col[i * 4 + j] = c * c; }
    col[i * 4 + 3] = alpha;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
  return { geo, pivot };
}
