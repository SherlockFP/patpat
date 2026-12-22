// KARTOPU ARENA scenery of one map: ground paint, edge, set pieces and everything that moves with the map clock (ferry, floes, current arrows).
// Everything static is unlit vertex colour (the shading is baked per face), merged per 320 m square so the camera culls almost all of it.
import * as THREE from 'three';
import { paintZones, buildWall } from './ground.js';
import { CS, WALL, straitX, flowAt, CUR_N, CUR_S, STRAIT_W, BRIDGE_W, BRIDGES, SQUARES } from './maps.js';
import { kit, loadKit, kitMaterial } from '../assets.js';

const TAU = 6.2832, CHUNK = 320;
const lcg = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
const hex = (c) => '#' + ('000000' + c.toString(16)).slice(-6);

// ------------------------------------------------------------------ baked parts
const flatGeo = (g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position') n.deleteAttribute(k); n.computeVertexNormals(); return n; };
/** a gable roof with a 1 x 1 foot, ridge along x */
function gable() {
  const a = [-0.5, 0, 0.5], b = [0.5, 0, 0.5], c = [0.5, 0, -0.5], d = [-0.5, 0, -0.5], e = [0.5, 1, 0], f = [-0.5, 1, 0];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, e, a, e, f, c, d, f, c, f, e, b, c, e, d, a, f].flat(), 3));
  g.computeVertexNormals();
  return g;
}
let _P = null;
const parts = () => _P || (_P = {
  box: flatGeo(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)),
  roof: flatGeo(new THREE.ConeGeometry(0.7071, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0)), // a hip roof with a 1 x 1 foot
  cone: flatGeo(new THREE.ConeGeometry(1, 1, 5).translate(0, 0.5, 0)),
  blade: flatGeo(new THREE.ConeGeometry(1, 1, 3, 1, true).translate(0, 0.5, 0)),
  gem: flatGeo(new THREE.OctahedronGeometry(1, 0)),
  cyl: flatGeo(new THREE.CylinderGeometry(1, 1, 1, 10).translate(0, 0.5, 0)),
  disc: flatGeo(new THREE.CircleGeometry(1, 8).rotateX(-Math.PI / 2)),
  gable: gable(),
});
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _c = new THREE.Color();
/** collects transformed, shaded copies of the parts and turns each square of the map into one mesh */
class Chunks {
  constructor() { this.map = new Map(); }
  add(geo, x, y, z, sx, sy, sz, col, ry = 0, rz = 0, glow = false) {
    const key = Math.floor(x / CHUNK) * 1000 + Math.floor(z / CHUNK);
    let b = this.map.get(key);
    if (!b) this.map.set(key, (b = { p: [], c: [] }));
    const P = geo.attributes.position, N = geo.attributes.normal, c = Math.cos(ry), s = Math.sin(ry), cz = Math.cos(rz), sn = Math.sin(rz);
    _c.setHex(col);
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i); _v.x *= sx; _v.y *= sy; _v.z *= sz;
      _n.fromBufferAttribute(N, i);
      if (rz) { const a = _v.x, q = _v.y; _v.x = a * cz - q * sn; _v.y = a * sn + q * cz; }
      b.p.push(x + _v.x * c + _v.z * s, y + _v.y, z - _v.x * s + _v.z * c);
      const nx = _n.x * c + _n.z * s, nz = _n.z * c - _n.x * s, k = glow || _n.y > 0.99 ? 1 : 0.6 + 0.44 * Math.max(0, -0.5 * nx + 0.76 * _n.y + 0.42 * nz); // the light comes from the upper left
      b.c.push(_c.r * k, _c.g * k, _c.b * k);
    }
  }
  into(group, mat) {
    for (const b of this.map.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
      g.computeBoundingSphere();
      group.add(new THREE.Mesh(g, mat));
    }
    this.map.clear();
  }
}

// ------------------------------------------------------------------ looks
export const LOOKS = {
  classic: { sky: 0x6fb0e6, ground: 0xffffff, sea: 0xa9c4ea, amb: 0xffffff, ambK: 1.05 },
  carsi: { sky: 0x1b2352, ground: 0x7d86c8, sea: 0x3a4580, amb: 0xb6c2ff, ambK: 1.0 },
  bogaz: { sky: 0x58a8e0, ground: 0xf6f4f2, sea: 0x7fbcdc, amb: 0xfff4e4, ambK: 1.05 },
  kure: { sky: 0x3a2440, ground: 0xe6ddff, sea: 0x7a4a30, amb: 0xf0e6ff, ambK: 1.05 },
};

/** paint of the arena-wide layer (world x/z = canvas x/y) */
function paint(g, W, map, T, patches, plazaR) {
  const R = map.r, k = W / (2 * R);
  if (map.id === 'classic') {
    paintZones(g, W, R, patches, map.forts, [0xff9cc0, 0x8ccfff, 0x96e6a8], plazaR);
    const rnd = lcg(4111);
    for (let i = 0; i < 90; i++) { // frozen puddles between the props: a clear blue shape with a white lip
      const a = rnd() * TAU, d = 90 + Math.sqrt(rnd()) * (R - 200), x = Math.cos(a) * d, z = Math.sin(a) * d, r = 4 + rnd() * 6;
      g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(x, z, r * 1.12, r * 0.78, i, 0, TAU); g.fill();
      g.fillStyle = 'rgba(120,192,240,0.85)'; g.beginPath(); g.ellipse(x, z, r, r * 0.66, i, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = r * 0.14; g.beginPath(); g.moveTo(x - r * 0.5, z + r * 0.1); g.lineTo(x - r * 0.05, z - r * 0.3); g.stroke();
    }
    return;
  }
  g.setTransform(k, 0, 0, k, W / 2, W / 2);
  const rnd = lcg(911);
  const spot = (x, z, r, rgb, a) => { const gr = g.createRadialGradient(x, z, 0, x, z, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, z - r, r * 2, r * 2); };
  if (map.id === 'carsi') {
    for (const [x, z, r] of SQUARES) { // the squares: violet paving, lantern light in the middle
      g.fillStyle = 'rgba(66,60,126,0.72)'; g.beginPath(); g.arc(x, z, r, 0, TAU); g.fill();
      for (let q = r - 8; q > 16; q -= 16) { g.strokeStyle = 'rgba(160,150,230,0.3)'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, z, q, 0, TAU); g.stroke(); }
      spot(x, z, r * 0.62, '255,176,82', 0.55);
      for (let k = 0; k < 12; k++) spot(x + Math.cos((k / 12) * TAU) * r * 0.9, z + Math.sin((k / 12) * TAU) * r * 0.9, 17, '255,170,80', 0.7);
    }
    for (let i = 0; i < 2600; i++) { const x = (rnd() - 0.5) * 2 * R, z = (rnd() - 0.5) * 2 * R; g.fillStyle = i % 3 ? 'rgba(170,165,235,0.2)' : 'rgba(20,22,66,0.24)'; g.fillRect(x, z, 5 + rnd() * 5, 4); } // cobbles
    for (const h of T.houses) for (let q = h.x0 + 8; q < h.x1 - 4; q += 16) if (!T.isWall(q, h.z1 + CS / 2)) spot(q, h.z1 + 3, 13, '255,178,86', 0.62); // window light on the snow
  } else if (map.id === 'bogaz') {
    const bank = (z, side, off) => straitX(z) + side * (STRAIT_W + off);
    const band = (off, col) => { g.fillStyle = col; g.beginPath(); for (let z = -R; z <= R; z += 20) g.lineTo(bank(z, -1, off), z); for (let z = R; z >= -R; z -= 20) g.lineTo(bank(z, 1, off), z); g.closePath(); g.fill(); };
    band(22, 'rgba(214,178,140,0.9)'); band(9, 'rgba(244,251,255,1)'); band(0, 'rgba(150,206,234,0.97)'); band(-60, 'rgba(118,186,224,0.8)');
    for (let i = 0; i < 260; i++) { const z = (rnd() - 0.5) * 2 * R, x = straitX(z) + (rnd() - 0.5) * 2 * (STRAIT_W - 40); spot(x, z, 14 + rnd() * 34, i % 3 ? '244,251,255' : '70,150,200', i % 3 ? 0.55 : 0.3); }   // snow drifts and deep patches: ice, not paint
    g.setLineDash([26, 30]); g.strokeStyle = 'rgba(235,250,255,0.75)'; g.lineWidth = 7; g.beginPath(); for (let z = -R; z <= R; z += 20) g.lineTo(straitX(z), z); g.stroke(); g.setLineDash([]); // where the two currents meet
    g.lineWidth = 2.4; g.strokeStyle = 'rgba(220,245,255,0.55)';
    for (let i = 0; i < 420; i++) { const z = (rnd() - 0.5) * 2 * R, x = straitX(z) + (rnd() - 0.5) * 2 * (STRAIT_W - 16); g.beginPath(); g.moveTo(x, z); g.lineTo(x + (rnd() - 0.5) * 30, z + (rnd() - 0.5) * 30); g.lineTo(x + (rnd() - 0.5) * 36, z + (rnd() - 0.5) * 36); g.stroke(); }
    for (const [x, z] of map.forts.slice(0, 2)) spot(x, z, 130, '255,170,120', 0.45);
  } else {
    spot(0, 0, 230, '255,196,120', 0.6);
    for (let q = 90; q < R; q += 120) { g.strokeStyle = 'rgba(150,120,220,0.22)'; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); }
    for (let i = 0; i < 6; i++) { const a = i * 1.0472; g.strokeStyle = 'rgba(214,178,150,0.65)'; g.lineWidth = 26; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 420, Math.sin(a) * 420); g.stroke(); }
    for (const [x, z, r] of T.ponds) { g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(x, z, r + 6, 0, TAU); g.fill(); g.fillStyle = 'rgba(122,196,240,0.92)'; g.beginPath(); g.arc(x, z, r, 0, TAU); g.fill(); }
    const rim = g.createRadialGradient(0, 0, R - 90, 0, 0, R); rim.addColorStop(0, 'rgba(150,130,230,0)'); rim.addColorStop(1, 'rgba(150,130,230,0.8)'); g.fillStyle = rim; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
  }
}

/** low things between the props: dry grass, snow-capped stones, saplings, footprint trails. Nothing here collides. */
function scatter(ch, map, T) {
  const P = parts(), rnd = lcg(31337), R = map.r, area = (R / 1100) ** 2;
  const free = (x, z) => !T.grid || T.zone(x, z) === 0;
  const at = (lo) => { const a = rnd() * TAU, d = lo + Math.sqrt(rnd()) * (R - lo - 30); return [Math.cos(a) * d, Math.sin(a) * d]; };
  const globe = map.id === 'kure';
  for (let i = 0; i < (globe ? 900 : 2800 * area); i++) { // grass clumps; in the globe, candy posts and wrapped gifts instead
    const [x, z] = at(12);
    if (!free(x, z)) continue;
    if (globe) {
      if (i % 2) { for (let k = 0; k < 5; k++) ch.add(P.box, x, k * 0.9, z, 0.7, 0.9, 0.7, k % 2 ? 0xfff6ee : 0xe0404a); ch.add(P.gem, x, 5, z, 0.8, 0.9, 0.8, 0xffd35a, 0, 0, true); }
      else { const e = 1.3 + rnd() * 1.2, a = rnd() * TAU, col = [0xe0404a, 0x23a08f, 0xf2b632, 0x8a5ae0][(i >> 1) % 4]; ch.add(P.box, x, 0, z, e, e * 0.8, e, col, a); ch.add(P.box, x, e * 0.8, z, e * 1.04, 0.14, e * 0.22, 0xfff2c0, a); ch.add(P.box, x, e * 0.8, z, e * 0.22, 0.15, e * 1.04, 0xfff2c0, a); }
      continue;
    }
    const col = [0xb98a4a, 0x8f9a55, 0xc9a25c][i % 3];
    for (let k = 0; k < 5; k++) { const a = k * 1.26 + rnd(), dx = Math.cos(a) * 0.55, dz = Math.sin(a) * 0.55; ch.add(P.blade, x + dx, 0, z + dz, 0.38, 1.4 + rnd() * 1.2, 0.38, col, a, (rnd() - 0.5) * 0.7); }
  }
  for (let i = 0; i < 2000 * area; i++) { // stones under a snow cap
    const [x, z] = at(20);
    if (!free(x, z)) continue;
    for (let k = 0, n = 1 + ((rnd() * 3) | 0); k < n; k++) { const dx = k * (1.3 + rnd()), r = 0.6 + rnd() * 0.8, a = rnd() * TAU; ch.add(P.gem, x + dx, r * 0.3, z + dx * 0.4, r * 1.2, r * 0.75, r, 0x7486ac, a); ch.add(P.gem, x + dx, r * 0.72, z + dx * 0.4, r * 0.85, r * 0.42, r * 0.7, 0xf6faff, a); }
  }
  for (let i = 0; i < 1900 * area; i++) { // saplings
    const [x, z] = at(40);
    if (!free(x, z)) continue;
    const h = 3.6 + rnd() * 2.4;
    ch.add(P.cone, x, 0.3, z, h * 0.34, h * 0.62, h * 0.34, 0x2f8a74, rnd() * TAU); ch.add(P.cone, x, 0.3 + h * 0.36, z, h * 0.26, h * 0.55, h * 0.26, 0x3da085, rnd() * TAU); ch.add(P.cone, x, 0.3 + h * 0.7, z, h * 0.12, h * 0.25, h * 0.12, 0xf2f8ff, 0);
  }
  for (let i = 0; i < 520 * area; i++) { // somebody walked here
    let [x, z] = at(10), a = rnd() * TAU;
    for (let k = 0; k < 12; k++) {
      x += Math.cos(a) * 2.1; z += Math.sin(a) * 2.1; a += (rnd() - 0.5) * 0.35;
      const s = k % 2 ? 0.65 : -0.65;
      if (free(x, z) && x * x + z * z < (R - 30) ** 2) ch.add(P.disc, x - Math.sin(a) * s, 0.09, z + Math.cos(a) * s, 0.62, 1, 0.4, 0xa9c2ec, -a, 0, true);
    }
  }
}

// ------------------------------------------------------------------ GECE ÇARŞISI
const PLASTER = [0x6e5874, 0x5c5484, 0x7a5f66, 0x4c527e];
const ROOF = [0x23887f, 0xb4503f, 0xb8822c, 0x4a54a4, 0x86447a];
const LAMP = [0xffd35a, 0xff8a4a, 0xffe9a0, 0xff6a5a];
function bazaar(ch, T) {
  const P = parts(), rnd = lcg(5150);
  for (const h of T.houses) {
    const w = h.x1 - h.x0, d = h.z1 - h.z0, x = h.x0 + w / 2, z = h.z0 + d / 2, k = (h.h * 1000) | 0;
    const H = 3.4 + (k % 3) * 0.5;
    ch.add(P.box, x, 0, z, w, H, d, PLASTER[k % PLASTER.length]);
    // one block is a huddle of small gabled houses (small roofs keep their slopes visible from above)
    const nx = Math.max(1, Math.round(w / 20)), nz = Math.max(1, Math.round(d / 17)), sx = w / nx, sz = d / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const hx = h.x0 + (i + 0.5) * sx, hz = h.z0 + (j + 0.5) * sz, m = (k >> ((i + j * 3) % 8)) + i + j * 2, rh = 5 + (m % 4) * 0.9;
      const turn = (m >> 2) % 3 === 0, ry = turn ? Math.PI / 2 : 0, rl = (turn ? sz : sx) - 1.2, rd = (turn ? sx : sz) - 0.8;
      ch.add(P.gable, hx, H + 0.2, hz, rl, rh, rd, ROOF[(m + k) % ROOF.length], ry);
      ch.add(P.box, hx, H + rh - 0.1, hz, rl + 0.4, 0.55, 1.5, 0xdfe8ff, ry); // snow along the ridge
      if (m % 2) ch.add(P.box, hx + sx * 0.22, H, hz - sz * 0.16, 1.7, rh * 0.95, 1.7, 0x4a3f62);
    }
    // lit windows and a door, only on the sides that face an alley
    for (const [fx, fz, len] of [[0, 1, w], [0, -1, w], [1, 0, d], [-1, 0, d]]) {
      if (T.isWall(x + fx * (w / 2 + CS / 2), z + fz * (d / 2 + CS / 2))) continue;
      for (let q = -len / 2 + 6; q < len / 2 - 3; q += 11) {
        if (rnd() < 0.2) continue;
        const px = x + fx * (w / 2 + 0.12) + (fz ? q : 0), pz = z + fz * (d / 2 + 0.12) + (fx ? q : 0);
        ch.add(P.box, px, 0.9, pz, fz ? 3.4 : 0.2, 2, fz ? 0.2 : 3.4, 0xffcf5c, 0, 0, true);
      }
    }
  }
  for (const [x, z, r] of SQUARES) for (let i = 0; i < 46; i++) { // crates and sacks left around the squares (low: balls roll over them)
    const a = rnd() * TAU, q = 18 + Math.sqrt(rnd()) * (r - 26), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q;
    if (T.isWall(px, pz)) continue;
    if (i % 3) { const e = 1.6 + rnd(); ch.add(P.box, px, 0, pz, e, e * 0.8, e, 0xa8713f, a); ch.add(P.box, px, e * 0.8, pz, e * 1.06, 0.18, e * 1.06, 0xd9a15f, a); if (i % 2) ch.add(P.box, px + 1.7, 0, pz + 0.9, 1.2, 1, 1.2, 0x8c5a36, a + 0.7); }
    else { ch.add(P.gem, px, 0.7, pz, 1.2, 1.1, 1.2, 0xc9b08c, a); ch.add(P.gem, px + 1.4, 0.5, pz + 0.6, 0.9, 0.8, 0.9, [0xd8603f, 0xf2b632, 0x23a08f][i % 9 / 3 | 0], a); }
  }
  // strings of paper lanterns across the wide and middle alleys
  const string = (x, z, span, alongX) => {
    const n = Math.max(3, Math.round(span / 9));
    ch.add(P.box, x, 6.2, z, alongX ? span : 0.18, 0.18, alongX ? 0.18 : span, 0x22203a, 0, 0, true);
    for (let i = 0; i < n; i++) { const q = ((i + 0.5) / n - 0.5) * span, sag = 0.9 - ((q / span) * 2) ** 2 * 0.9; ch.add(P.gem, x + (alongX ? q : 0), 5.5 - sag, z + (alongX ? 0 : q), 1.1, 1.35, 1.1, LAMP[(i + ((x + z) & 3)) & 3], 0.6, 0, true); }
  };
  for (const [at, w] of [[0, 48], [416, 48], [-416, 48], [264, 16], [-264, 16], [680, 16], [-680, 16]]) for (let q = -780; q <= 780; q += 78) {
    if (SQUARES.some(([x, z, r]) => Math.hypot(at - x, q - z) < r + 8)) continue;
    string(at, q, w + 2, true);
  }
  for (const [at, w] of [[0, 48], [416, 48], [-416, 48]]) for (let q = -741; q <= 780; q += 156) {
    if (SQUARES.some(([x, z, r]) => Math.hypot(q - x, at - z) < r + 8)) continue;
    string(q, at, w + 2, false);
  }
  for (const [x, z, r] of SQUARES) { // poles with a ring of lanterns round every square
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU, px = x + Math.cos(a) * r * 0.9, pz = z + Math.sin(a) * r * 0.9; if (T.isWall(px, pz)) continue; ch.add(P.box, px, 0, pz, 0.5, 6, 0.5, 0x2c2846); ch.add(P.gem, px, 6.6, pz, 1.3, 1.6, 1.3, LAMP[k & 3], 0, 0, true); }
  }
  // the fountain in the middle: a low basin (balls roll over it) with a frozen jet
  ch.add(P.cyl, 0, 0, 0, 12, 0.5, 12, 0xd8c6e8); ch.add(P.cyl, 0, 0.3, 0, 9.5, 0.3, 9.5, 0x56d8f0, 0, 0, true);
  ch.add(P.cyl, 0, 0.3, 0, 2.2, 3, 2.2, 0xd8c6e8); ch.add(P.cone, 0, 3.2, 0, 1.6, 5, 1.6, 0xbff4ff, 0, 0, true);
}
/** stalls and food carts: the kit models, or a striped box until the pack is in */
function stalls(group, T) {
  const made = [];
  for (const [key, cart, sc] of [['ag_awning_stall', false, 2.5], ['ag_food_cart', true, 3.2]]) {
    const list = T.stalls.filter((s) => s.cart === cart), def = kit(key);
    if (!def || !list.length) continue;
    const m = new THREE.InstancedMesh(def.geometry, kitMaterial({ glow: 0.6, floor: 0.6 }), list.length);
    const o = new THREE.Object3D();
    list.forEach((s, i) => { o.position.set(s.x, 0, s.z); o.rotation.y = s.a; o.scale.setScalar(sc); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.computeBoundingSphere(); m.userData.keepGeo = true; group.add(m); made.push(m);
  }
  return made;
}
function awningMesh(T) {
  const P = parts(), ch = new Chunks(), cols = [0xff6b4a, 0x12a594, 0xf2b632];
  for (const a of T.awnings) {
    const w = a.x1 - a.x0, d = a.z1 - a.z0, len = a.vert ? d : w, n = Math.round(len / 4);
    for (let i = 0; i < n; i++) {
      const q = ((i + 0.5) / n) * len, col = i % 2 ? 0xfff0d8 : cols[a.c];
      ch.add(P.box, a.vert ? a.x0 + w / 2 : a.x0 + q, 4.6, a.vert ? a.z0 + q : a.z0 + d / 2, a.vert ? w + 2.4 : len / n + 0.02, 0.35, a.vert ? len / n + 0.02 : d + 2.4, col);
    }
  }
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.94 });
  ch.into(g, mat);
  g.userData.mat = mat;
  return g;
}

// ------------------------------------------------------------------ BOĞAZ
function harbour(ch, map) {
  const P = parts(), R = map.r;
  for (const b of BRIDGES) { // stone bridges: a paved deck, parapets (solid: the mask holds the same cells), piers with lamps
    const cx = straitX(b), L = 2 * STRAIT_W;
    ch.add(P.box, cx, 0, b, L + 26, 0.45, BRIDGE_W * 2, 0xd9b58c);
    for (let q = -L / 2; q <= L / 2; q += 26) ch.add(P.box, cx + q, 0.46, b, 2, 0.04, BRIDGE_W * 2 - 4, 0xb98f6c);
    for (const s of [-1, 1]) {
      const z = b + s * (BRIDGE_W + CS / 2);
      ch.add(P.box, cx, 0, z, L, 2.2, CS * 0.8, 0xc49a74); ch.add(P.box, cx, 2.2, z, L, 0.5, CS, 0xf4f9ff);
      for (let q = -L / 2; q <= L / 2; q += L / 4) { ch.add(P.cyl, cx + q, 0, z, 6, 4.5, 6, 0xa98468); ch.add(P.roof, cx + q, 4.5, z, 9, 3.5, 9, 0xc2503a); ch.add(P.gem, cx + q, 9, z, 1.6, 2, 1.6, 0xffd35a, 0, 0, true); }
    }
  }
  for (let z = -R + 20; z < R - 20; z += 11) for (const s of [-1, 1]) { // the quay: a stone lip with a bollard every so often
    const x = straitX(z) + s * (STRAIT_W + 8), t = Math.atan((170 / 420) * Math.cos(z / 420));
    if (x * x + z * z > (R - 14) ** 2 || BRIDGES.some((b) => Math.abs(z - b) < BRIDGE_W + 14)) continue;
    ch.add(P.box, x, 0, z, 6, 0.9, 11.6, 0xc7a684, t);
    if (((z + R) / 11) % 5 < 1) { ch.add(P.cyl, x + s * 2, 0.9, z, 1.3, 2, 1.3, 0x3a4466); ch.add(P.cyl, x + s * 2, 2.9, z, 1.8, 0.7, 1.8, 0x3a4466); }
  }
}
function floeGeo() {
  const g = flatGeo(new THREE.CylinderGeometry(1, 1.12, 1, 7)), n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { _c.setHex(g.attributes.normal.getY(i) > 0.5 ? 0xf2fbff : 0x9fd2ee); _c.toArray(col, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
function chevronGeo() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 1, -1, 0, -0.1, -0.55, 0, -0.55, 0, 0, 1, -0.55, 0, -0.55, 0, 0, 0.3, 0, 0, 1, 0, 0, 0.3, 0.55, 0, -0.55, 0, 0, 1, 0.55, 0, -0.55, 1, 0, -0.1], 3));
  return g;
}

export const FERRY_EVERY = 60, FERRY_FIRST = 25, FERRY_WARN = 4, FERRY_SPEED = 26, FERRY_HALF = 30, FERRY_W = 11;

export class MapScene {
  constructor(scene, { map, terrain, lib, groundTex, plazaR, makeTex }) {
    this.map = map; this.T = terrain;
    const R = map.r, L = LOOKS[map.id], g = (this.group = new THREE.Group());
    scene.add(g);
    scene.background = new THREE.Color(L.sky);
    groundTex.repeat.set((26 * R) / 1100, (26 * R) / 1100);
    const gm = new THREE.Mesh(new THREE.CircleGeometry(R, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: groundTex, color: L.ground }));
    g.add(gm);
    const sea = new THREE.Mesh(new THREE.CircleGeometry(6000, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: L.sea })); // beyond the edge
    sea.position.y = -0.6;
    g.add(sea);
    const ch = new Chunks(), solid = new THREE.MeshBasicMaterial({ vertexColors: true });
    // zone patches (ice blue / deep snow / pale violet) + crystal landmarks, visible from afar
    const patches = [];
    if (map.id === 'classic') {
      const pr = lcg(20241), cols = [0x8cc8ff, 0xffa8c8, 0x9fe8ba, 0xffdc80, 0xc4a8ff, 0xffbe94, 0x94e4ee, 0xc8ea94];
      for (let i = 0; i < 90; i++) { const a = pr() * TAU, d = Math.sqrt(pr()) * (R - 120), r = 40 + pr() * 90; patches.push([Math.cos(a) * d, Math.sin(a) * d, r, cols[i % cols.length]]); }
      const NC = 70, cm = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 5), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), NC);
      const cones = [], mt = new THREE.Matrix4(), q = new THREE.Quaternion(), pv = new THREE.Vector3(), sv = new THREE.Vector3(), cc = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
      for (let i = 0; i < NC; i++) {
        const a = pr() * TAU, d = Math.sqrt(pr()) * (R - 60), h = 8 + pr() * 22, w = 2 + pr() * 3;
        pv.set(Math.cos(a) * d, h / 2, Math.sin(a) * d); sv.set(w, h, w); q.setFromAxisAngle(up, pr() * 6);
        cm.setMatrixAt(i, mt.compose(pv, q, sv)); cm.setColorAt(i, cc.setHSL(0.54 + pr() * 0.08, 0.55, 0.66 + pr() * 0.14));
        cones.push([pv.x, pv.z, h, w, q.clone()]);
      }
      this._m4 = mt; this._pv = pv; this._sv = sv;
      cm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.coneMesh = cm; this.cones = cones;
      cm.frustumCulled = false; g.add(cm);
    }
    this.patches = patches;
    // tints, paths and plazas are painted into one arena-wide texture blended over the snow in the ground shader
    const zt = makeTex((c, W) => paint(c, W, map, terrain, patches, plazaR));
    zt.colorSpace = THREE.NoColorSpace; zt.premultiplyAlpha = true; // raw sRGB, premultiplied: "over" blend with no dark fringe
    this.zoneTex = zt;
    gm.material.onBeforeCompile = (sh) => {
      sh.uniforms.zoneMap = { value: zt };
      sh.vertexShader = 'varying vec2 vZoneUv;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvZoneUv = uv;');
      sh.fragmentShader = 'uniform sampler2D zoneMap;\nvarying vec2 vZoneUv;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ vec4 zt = texture2D(zoneMap, vZoneUv); diffuseColor.rgb = pow(pow(diffuseColor.rgb, vec3(0.4545)) * (1.0 - zt.a) + zt.rgb, vec3(2.2)); }'); // blend in sRGB like the old transparent layers
    };

    // the edge of the map
    if (map.id === 'kure') { // a snow globe: brass collar, glass glints, the table below
      const P = parts();
      for (let k = 0, len = (TAU * R) / 160; k < 160; k++) { const a = (k / 160) * TAU, c = Math.cos(a), q = Math.sin(a), ry = Math.PI / 2 - a; ch.add(P.box, c * (R + 5), 0, q * (R + 5), len + 1, 7, 8, k % 2 ? 0xc99a44 : 0xb98a3c, ry); ch.add(P.box, c * (R + 5), 7, q * (R + 5), len + 1.4, 2.5, 10, 0xffd878, ry); ch.add(P.box, c * (R + 24), -0.5, q * (R + 24), len + 6, 1, 30, k % 2 ? 0x96623a : 0x87552f, ry); }
      for (let k = 0; k < 90; k++) { const a = (k / 90) * TAU; ch.add(P.gem, Math.cos(a) * (R + 3), 15, Math.sin(a) * (R + 3), 3.5, 3.5, 3.5, k % 2 ? 0xfff2c0 : 0xd8a84a); }
      const glint = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      for (const [a0, len, w] of [[3.6, 1.1, 40], [4.9, 0.25, 40], [0.5, 0.5, 26], [2.0, 0.18, 26]]) { const m = new THREE.Mesh(new THREE.RingGeometry(R - w, R - 6, 40, 1, a0, len).rotateX(-Math.PI / 2), glint); m.position.y = 1; m.renderOrder = 5; g.add(m); }
    } else buildWall(g, R, lib.pine, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: map.id === 'carsi' ? 0x8f98d8 : 0xffffff }));

    if (map.id === 'carsi') { bazaar(ch, terrain); this.awnings = awningMesh(terrain); g.add(this.awnings); }
    else {
      if (map.id === 'bogaz') harbour(ch, map);
      scatter(ch, map, terrain);
    }
    if (map.id === 'bogaz') this.buildStrait();
    ch.into(g, solid);
    this.dead = false;
    // the map's kit models come in lazily; until then the boxes above (or the ferry's stand-in) carry the look
    if (map.id === 'carsi' || map.id === 'bogaz') {
      loadKit('arenamaps').then(() => {
        if (this.dead) return;
        if (map.id === 'carsi') stalls(g, terrain);
        else if (kit('ag_ferry_ice')) {
          const m = new THREE.Mesh(kit('ag_ferry_ice').geometry, kitMaterial({ glow: 0.6, floor: 0.6 }));
          m.userData.keepGeo = true; m.rotation.y = Math.PI / 2; m.scale.setScalar((FERRY_HALF * 2) / 30);
          this.ferry.clear(); this.ferry.add(m);
        }
        if (map.id === 'bogaz') {
          const def = kit('ag_mooring_bollard');
          if (def) { const list = []; for (const b of BRIDGES) for (const s of [-1, 1]) for (const q of [-1, 1]) list.push([straitX(b) + s * (STRAIT_W + 16), b + q * (BRIDGE_W + 14)]); const m = new THREE.InstancedMesh(def.geometry, kitMaterial(), list.length), o = new THREE.Object3D(); list.forEach(([x, z], i) => { o.position.set(x, 0, z); o.scale.setScalar(5); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.computeBoundingSphere(); m.userData.keepGeo = true; g.add(m); }
        }
      });
    }
  }

  buildStrait() {
    const g = this.group, R = this.map.r;
    // drifting floes
    const rnd = lcg(777), N = 34;
    this.floes = [];
    for (let i = 0; i < N; i++) { const side = i % 2 ? CUR_S : CUR_N, z = (rnd() - 0.5) * 2 * R, off = (side === CUR_N ? -1 : 1) * (30 + rnd() * (STRAIT_W - 55)); this.floes.push({ side, z, off, r: 7 + rnd() * 9, a: rnd() * TAU }); }
    this.floeMesh = new THREE.InstancedMesh(floeGeo(), new THREE.MeshBasicMaterial({ vertexColors: true }), N);
    // arrows that run with the current: the two halves can be told apart at a glance
    this.arrowMesh = new THREE.InstancedMesh(chevronGeo(), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }), 72);
    for (const m of [this.floeMesh, this.arrowMesh]) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(m); }
    this.arrowMesh.renderOrder = 2;
    // the ferry (a stand-in hull until the kit is in) and its marked lane
    this.ferry = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(FERRY_HALF * 2, 9, FERRY_W * 2), new THREE.MeshBasicMaterial({ color: 0xc8503c }));
    hull.position.y = 4.5; this.ferry.add(hull); this.ferry.visible = false; g.add(this.ferry);
    this.lane = new THREE.Mesh(new THREE.PlaneGeometry(STRAIT_W * 2, FERRY_W * 2.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff4a32, transparent: true, opacity: 0.35, depthWrite: false }));
    this.lane.visible = false; this.lane.renderOrder = 3; g.add(this.lane);
    this.o = new THREE.Object3D(); this.f = { x: 0, z: 0 };
  }

  /** per frame: f = the ferry state from the map clock ({ on, warn, x, z, dir }), mt = the map clock, me = the player's owner */
  tick(mt, f, under) {
    if (this.awnings) { const m = this.awnings.userData.mat; m.opacity += ((under ? 0.38 : 0.94) - m.opacity) * 0.2; }
    if (!this.floeMesh) return;
    const R = this.map.r, o = this.o, v = this.f, wrap = (z) => ((((z + R) % (2 * R)) + 2 * R) % (2 * R)) - R;
    let n = 0;
    for (const q of this.floes) {
      const z = wrap(q.z + (q.side === CUR_N ? -1 : 1) * mt * 5), x = straitX(z) + q.off;
      if (BRIDGES.some((b) => Math.abs(z - b) < BRIDGE_W + q.r + 6)) continue;
      o.position.set(x, 0.3, z); o.rotation.set(0, q.a + mt * 0.05, 0); o.scale.set(q.r, 0.7, q.r * 0.7); o.updateMatrix(); this.floeMesh.setMatrixAt(n++, o.matrix);
    }
    this.floeMesh.count = n; this.floeMesh.instanceMatrix.needsUpdate = true;
    n = 0;
    for (let i = 0; i < 72; i++) {
      const side = i % 2 ? CUR_S : CUR_N, z = wrap(((i >> 1) / 36) * 2 * R + (side === CUR_N ? -1 : 1) * mt * 22);
      if (BRIDGES.some((b) => Math.abs(z - b) < BRIDGE_W + 20)) continue;
      flowAt(z, side, v);
      o.position.set(straitX(z) + (side === CUR_N ? -1 : 1) * (i % 8 < 4 ? 55 : 130), 0.25, z); o.rotation.set(0, Math.atan2(v.x, v.z), 0); o.scale.set(5, 1, 7); o.updateMatrix(); this.arrowMesh.setMatrixAt(n++, o.matrix);
    }
    this.arrowMesh.count = n; this.arrowMesh.instanceMatrix.needsUpdate = true;
    this.ferry.visible = f.on; this.lane.visible = f.on || f.warn;
    if (f.on || f.warn) { this.lane.position.set(straitX(f.z), 0.35, f.z); this.lane.material.opacity = f.warn ? 0.3 + 0.25 * Math.sin(mt * 12) : 0.22; }
    if (f.on) this.ferry.position.set(f.x, 0.3 + Math.sin(mt * 3) * 0.4, f.z);
  }

  /** the minimap's static layer (g is in minimap pixels: c0 = centre, sc = px per metre) */
  paintMap(g, c0, sc) {
    const T = this.T, R = this.map.r;
    if (!T.grid) return;
    const s = Math.max(1, CS * sc * 2);
    g.fillStyle = this.map.id === 'carsi' ? 'rgba(255,190,110,0.5)' : 'rgba(80,190,235,0.85)';
    for (let j = 0; j < T.n; j += 2) for (let i = 0; i < T.n; i += 2) {
      const v = T.grid[j * T.n + i];
      if (this.map.id === 'carsi' ? v === WALL : v === CUR_N || v === CUR_S) g.fillRect(c0 + (i * CS - R) * sc, c0 + (j * CS - R) * sc, s, s);
    }
    if (this.map.id === 'bogaz') { g.strokeStyle = '#ffdcae'; g.lineWidth = 2.5; for (const b of BRIDGES) { const x = straitX(b); g.beginPath(); g.moveTo(c0 + (x - STRAIT_W) * sc, c0 + b * sc); g.lineTo(c0 + (x + STRAIT_W) * sc, c0 + b * sc); g.stroke(); } }
  }

  dispose(scene) {
    this.dead = true;
    scene.remove(this.group);
    this.group.traverse((n) => {
      if (n.isInstancedMesh) n.dispose();
      if (n.geometry && !n.userData.keepGeo) n.geometry.dispose();
      if (n.material) for (const m of [].concat(n.material)) { if (m.map && m.map !== this.zoneTex && !m.map.userData.keep) m.map.dispose(); m.dispose(); }
    });
    this.zoneTex.dispose();
  }
}
