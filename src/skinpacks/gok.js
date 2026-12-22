// GÖKYÜZÜ (ÇIĞ mountains cleared): six worlds and the tiny universe. Lazy chunk; rows in catalog.js.
import * as THREE from 'three';
import { TAU, P, ico, cyl, box, torus, warp, build, toy, core, ride, spring, loadModels, node } from './kit.js';

export const load = () => loadModels(['kesif_araci']);

const hash = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
const bit = (geo, col, p, r, s) => P(geo, col, p, r, s);
const cell = (k, x, y, z) => hash(Math.round(x * k), Math.round(y * k), Math.round(z * k));
const UP = new THREE.Vector3(0, 1, 0);
/** place a flat-bottomed thing on the unit ball along dir, at radius r */
function on(geo, col, dir, r = 1) {
  const d = new THREE.Vector3(...dir).normalize(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d));
  return bit(geo, col, [d.x * r, d.y * r, d.z * r], [e.x, e.y, e.z]);
}
const star5 = (r, col, p) => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i / 10) * TAU, k = i % 2 ? r * 0.45 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); }
  return bit(new THREE.ShapeGeometry(s), col, p);
};

// ---------- Halkalı Dev: a banded gas giant; its ring leans into turns, gains a band per size step and throws its stones on a hit ----------
function halkali() {
  const bands = [0xf7e3b8, 0xc98f5a, 0xe9c08a, 0xa86a42, 0xf7e3b8, 0xd9a86c];
  const planet = P(ico(1, 6), (x, y, z) => (Math.hypot((x - 0.1) * 0.6, y + 0.28) < 0.17 && z > 0.5 ? 0xd9603c : bands[((Math.floor((y + Math.sin(x * 5 + z * 3) * 0.05 + 1) * 4.6) % 6) + 6) % 6]));
  const ball = build([['body', planet]]);
  const band = (a, b, col) => bit(new THREE.RingGeometry(a, b, 36), col, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  const b = build([
    ['ring', null],
    ['b0', band(1.2, 1.4, 0xf2b632), [0, 0, 0], 'ring'], ['b1', band(1.45, 1.55, 0xfff1cf), [0, 0, 0], 'ring'],
    ['b2', band(1.63, 1.76, 0x8a5a2a), [0, 0, 0], 'ring'], ['b3', band(1.8, 1.9, 0xe9c08a), [0, 0, 0], 'ring'],
    ...Array.from({ length: 6 }, (_, i) => [`s${i}`, bit(ico(0.11, 0), i % 2 ? 0x8a5a2a : 0xfff1cf, [0, 0, 0]), [0, 0, 0], 'ring']),
  ]);
  const st = { z: 0.3, b2: 0, b3: 0, jump: 0 };
  let was = 0;
  return ride(b, toy({ shine: 40 }), (p, dt, t, rx) => {
    if (rx.hit > was) st.jumpV = 9;
    was = rx.hit;
    const jump = Math.max(0, spring(st, 'jump', 0, dt, 60, 5));
    p.ring.r.set(0.3 + rx.land * 0.3 * Math.sin(t * 22), 0, spring(st, 'z', 0.3 - rx.turn * 0.4, dt, 50, 6) + rx.land * 0.2 * Math.cos(t * 22));
    p.b2.s.setScalar(Math.max(0, spring(st, 'b2', rx.stage >= 1 ? 1 : 0, dt, 200, 14)));
    p.b3.s.setScalar(Math.max(0, spring(st, 'b3', rx.stage >= 3 ? 1 : 0, dt, 200, 14)));
    for (let i = 0; i < 6; i++) {
      const a = t * (1.2 + rx.speed * 2) + i * 1.05, x = p[`s${i}`], R = 1.5 + 0.12 * (i % 3) + jump * 0.35;
      x.p.set(Math.cos(a) * R, 0.06 + jump * (0.5 + 0.2 * (i % 3)), Math.sin(a) * R); x.r.set(a * 2, a, 0);
    }
  }, { trail: { color: 0xf2b632, color2: 0xfff1cf }, snd: { stage: ['ui_pick', 0.6, 0.4] } }, { geometry: ball.geometry, material: toy({ shine: 25 }), face: true });
}

// ---------- Kızıl Gezgin: a rusty planet with a six-wheel rover that stays on top; one flag planted per size step ----------
function kesifAraci() {
  const craters = [[0.9, 0.2, 0.4], [-0.8, 0.3, 0.5], [0.2, -0.3, 0.95], [-0.3, -0.8, 0.5], [0.6, -0.6, -0.5], [-0.7, -0.1, -0.7], [0.1, 0.5, -0.85], [0.75, 0.55, -0.35], [-0.5, 0.75, -0.4]].map((v) => new THREE.Vector3(...v).normalize());
  const near = new THREE.Vector3();
  const dent = (x, y, z) => { let d = 9; for (const c of craters) d = Math.min(d, near.set(x, y, z).normalize().distanceTo(c)); return d; };
  const planet = warp(ico(0.96, 6), (x, y, z) => { const d = dent(x, y, z); return 1 - (d < 0.24 ? 0.07 : d < 0.32 ? -0.035 : 0); });
  const ball = build([['body', P(planet, (x, y, z) => {
    if (Math.abs(y) > 0.82) return 0xfff1e6;
    const d = dent(x, y, z);
    return d < 0.23 ? 0x8a2f1a : d < 0.32 ? 0xf08a50 : Math.abs(y - 0.16 * Math.sin(Math.atan2(z, x) * 3)) < 0.09 ? 0x7a2a1a : cell(5, x, y, z) < 0.3 ? 0xb84a28 : 0xd8603a;
  })]]);
  const S = 2.1, at = [0, 0.86, 0];
  const body = node('kesif_araci', 'body', S, at) || { geo: P(box(0.9, 0.35, 1), 0xfff1e6, [0, 1.3, 0]), pivot: at };
  const neck = node('kesif_araci', 'neck', S, at) || { geo: P(box(0.6, 0.45, 0.45), 0xffc02e, [0, 1.95, 0.2]), pivot: [0, 1.17, 0.16] };
  const flagCols = [0xffd23a, 0x4fc3f7, 0x7dff4a, 0xffffff];
  const flags = [[-0.95, 0.55, 0.1], [0.95, 0.55, 0.1], [-0.7, 0.62, -0.6], [0.7, 0.62, -0.6]].map((q, i) => [`f${i}`, [bit(cyl(0.03, 0.03, 0.75, 5), 0xfff1e6, [q[0], q[1] + 0.37, q[2]]), bit(box(0.38, 0.25, 0.04), flagCols[i], [q[0] + Math.sign(q[0]) * 0.2, q[1] + 0.62, q[2]])], q]);
  const heart = new THREE.Shape();
  heart.moveTo(0, -0.17); heart.bezierCurveTo(-0.3, 0.02, -0.16, 0.25, 0, 0.08); heart.bezierCurveTo(0.16, 0.25, 0.3, 0.02, 0, -0.17);
  const hp = [0, at[1] + 1.155 * S, 0.78 * S];
  const b = build([
    ['rover', null, at],
    ['body', body.geo, body.pivot, 'rover'], ['neck', neck.geo, neck.pivot, 'rover'],
    ['heart', bit(new THREE.ShapeGeometry(heart), 0xff3a6a, hp), hp, 'neck'],
    ...flags,
  ]);
  const st = { q: 1, y: 0, h: 0 }, pop = [{ s: 0 }, { s: 0 }, { s: 0 }, { s: 0 }], F = ['f0', 'f1', 'f2', 'f3'];
  return ride(b, toy({ shine: 50 }), (p, dt, t, rx) => {
    const sq = spring(st, 'q', 1 - rx.land * 0.3, dt, 220, 10);
    p.rover.s.set(2 - sq, sq, 2 - sq);
    p.rover.p.y = p.rover.rest.y + Math.abs(Math.sin(rx.dist * 2.5)) * 0.06 * rx.speed + Math.min(0.45, rx.air * 0.9);
    p.rover.r.set(-Math.min(0.4, rx.air * 0.8) + Math.sin(t * 23) * 0.025 * rx.speed, spring(st, 'y', -rx.turn * 0.55, dt, 60, 9), rx.hit * 0.35 * Math.sin(t * 24));
    p.neck.r.y = Math.sin(t * 0.9) * 0.35 * (1 - rx.speed) - rx.turn * 0.4;
    p.neck.r.x = rx.air > 0.02 ? 0.3 : 0;
    p.heart.s.setScalar(Math.max(0, spring(st, 'h', rx.combo >= 10 ? 1 : 0, dt, 200, 12)) * 1.3);
    for (let i = 0; i < 4; i++) { p[F[i]].s.setScalar(Math.max(0, spring(pop[i], 's', rx.stage > i ? 1 : 0, dt, 200, 11))); p[F[i]].r.x = Math.sin(t * 9 + i) * 0.12 * rx.speed; }
  }, {
    trail: { color: 0xd8603a, color2: 0xf0a070 },
    snd: { stage: ['ui_toggle', 1.9, 0.4], land: ['impact_soft', 1.6, 0.35] },
  }, { geometry: ball.geometry, material: toy({ shine: 12 }), face: false });
}

// ---------- Kuyruklu Yıldız: a lumpy ice core with glowing cracks and a tail that grows with speed, out to one side so the road stays clear ----------
function kuyrukluYildiz() {
  const lump = warp(ico(0.92, 4), (x, y, z) => 1 + (cell(2.6, x, y, z) - 0.45) * 0.2);
  const crack = (x, y, z) => Math.abs(Math.sin(x * 5 + Math.sin(y * 4) * 2) + Math.sin(z * 4 + y * 3)) < 0.28;
  const ball = build([['body', P(lump, (x, y, z) => (crack(x, y, z) ? [0xbff4ff, 0.6] : [0x8fd0ff, 0x6fa8e8, 0x33475f, 0xc8ecff][cell(3.2, x, y, z) * 4 | 0]))]]);
  // a cone from the ball to the tail's tip, apex along +y; the part turns +y into the tail direction
  const cone = (r, h, col, a, dx = 0) => bit(new THREE.ConeGeometry(r, h, 9, 1, true), [col, a], [dx, h / 2 + 0.25, 0]);
  const b = build([
    ['tail', null],
    ['dust', cone(0.64, 2.2, 0xffc84a, 0.75, 0.3), [0, 0, 0], 'tail'],
    ['blue', cone(0.86, 2.5, 0x1f62e8, 0.68), [0, 0, 0], 'tail'],
    ['white', cone(0.5, 1.8, 0xeaffff, 0.92), [0, 0, 0], 'tail'],
    ...Array.from({ length: 6 }, (_, i) => [`c${i}`, bit(new THREE.OctahedronGeometry(0.11, 0), i % 2 ? 0xffffff : 0x8fd0ff, [0, 0, 0]), [0, 0, 0], 'tail']),
  ]);
  const st = { len: 0.75, side: 0.75 }, dir = new THREE.Vector3(), q = new THREE.Quaternion();
  const C = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5'];
  return ride(b, toy({ alpha: true, emissive: 0x335577 }), (p, dt, t, rx) => {
    const len = spring(st, 'len', 0.62 + rx.speed * 0.55 + rx.stage * 0.07 + rx.air * 0.2, dt, 30, 7);
    dir.set(spring(st, 'side', 0.75 + rx.turn * 0.6, dt, 30, 7), 0.62, 0.5).normalize();
    p.tail.r.setFromQuaternion(q.setFromUnitVectors(UP, dir));
    p.tail.s.set(1, len, 1);
    p.white.s.set(1, 1 + 0.1 * Math.sin(t * 17), 1); p.blue.s.set(1, 1 + 0.07 * Math.sin(t * 13 + 1), 1); p.dust.s.set(1, 1 + 0.12 * Math.sin(t * 11 + 2), 1);
    for (let i = 0; i < 6; i++) {
      const u = (t * (0.9 + rx.speed) + i / 6) % 1, x = p[C[i]], w = 0.65 * (1 - u) + rx.hit * 0.6;
      x.p.set(Math.sin(i * 2.4) * w, 0.6 + u * 2.3, Math.cos(i * 2.4) * w); x.s.set(1 - u * 0.6, (1 - u * 0.6) / Math.max(0.4, len), 1 - u * 0.6); x.r.set(t * 4 + i, i, 0);
    }
  }, {
    trail: { color: 0x8fd0ff, color2: 0xffffff, glow: true },
    rig: [{ m: 'out', s: 'spark', n: 10, rate: 7, cols: [0xbff4ff, 0xffffff, 0xffe0a0], size: 0.3, up: 0.3, sp: 1.6, life: 0.6, R: 0.9, add: 0 }],
    snd: { hit: ['crash_glass', 2.2, 0.25] },
  }, { geometry: ball.geometry, material: toy({ glow: 1.8, shine: 90, spec: 0xaaddff }), face: true });   // (0.6: see-through once flattened for the arena, never a hole)
}

// ---------- Tutulma: a black moon inside a gold corona; the combo grows a diamond on its rim, at 12 the corona flares ----------
function tutulma() {
  const moon = P(ico(1, 3), (x, y, z) => (cell(2.4, x, y, z) < 0.22 ? 0x232746 : 0x0b0d18));
  const ball = build([['body', moon]]);
  const ring = (a, b, col, z) => bit(new THREE.RingGeometry(a, b, 36), [col, 0], [0, 0, z]);
  const rays = Array.from({ length: 11 }, (_, i) => {
    const a = (i / 11) * TAU + hash(i, 2, 2) * 0.3, L = 1.62 + hash(i, 5, 1) * 0.5, w = 0.09 + 0.07 * hash(i, 1, 7);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([Math.cos(a - w) * 1.3, Math.sin(a - w) * 1.3, -0.04, Math.cos(a) * L, Math.sin(a) * L, -0.04, Math.cos(a + w) * 1.3, Math.sin(a + w) * 1.3, -0.04]), 3));
    return P(g, [0xff9a00, 0]);
  });
  const bead = [0.74, 0.86], R = 1.1;
  const at = [bead[0] * R, bead[1] * R, 0.12];
  const b = build([
    ['tilt', null],
    ['corona', [ring(1.0, 1.13, 0xfff6d0, 0), ring(1.13, 1.27, 0xffc400, -0.01), ring(1.27, 1.36, 0xff8a00, -0.02)], [0, 0, 0], 'tilt'],
    ['rays', rays, [0, 0, 0], 'tilt'],
    ['diamond', [bit(new THREE.OctahedronGeometry(0.2, 0), [0xffffff, 0], at), bit(new THREE.OctahedronGeometry(0.1, 0), [0xfff6d0, 0], at, null, [5, 0.5, 0.5]), bit(new THREE.OctahedronGeometry(0.1, 0), [0xfff6d0, 0], at, null, [0.5, 5, 0.5])], at, 'tilt'],
  ]);
  const material = toy({ glow: 0.55 });
  const st = { d: 0.45, f: 0, r: 1 };
  let was = 0;
  return ride(b, material, (p, dt, t, rx) => {
    if (rx.combo >= 12 && was < 12) st.fV = 7;
    was = rx.combo;
    const flare = Math.max(0, spring(st, 'f', 0, dt, 25, 5));
    p.tilt.r.x = -0.36;
    p.corona.s.setScalar(1 + 0.025 * Math.sin(t * 3) + flare * 0.18);
    const len = spring(st, 'r', 1 + Math.min(0.35, rx.air * 1.2) + rx.stage * 0.04, dt, 90, 9);
    p.rays.s.set(len + flare * 0.3, len + flare * 0.3, 1); p.rays.r.z = t * 0.12 - rx.turn * 0.2;
    p.diamond.s.setScalar(Math.max(0, spring(st, 'd', 0.45 + Math.min(12, rx.combo) * 0.07 + rx.land * 0.4, dt, 120, 9)) * (1 + 0.08 * Math.sin(t * 8)));
    material.userData.glow.value = 0.55 + flare;
  }, {
    trail: { color: 0x14182e, color2: 0xffb000 },
    snd: { combo: ['jingle_star', 0.6, 0.25] },
  }, { geometry: ball.geometry, material: toy({ shine: 8, spec: 0x222244 }), face: false });
}

// ---------- Göktaşı Sürüsü: a potato rock with gold veins; every combo step catches another moonlet, a hit flings them wide ----------
function goktasi() {
  const rock = warp(ico(0.95, 4), (x, y, z) => 1 + (cell(2.2, x, y, z) - 0.5) * 0.16);
  rock.scale(1.06, 0.9, 0.98);
  const vein = (x, y, z) => Math.abs(Math.sin(x * 4 + y * 6) + Math.sin(z * 5 - y * 2) * 0.7) < 0.2;
  const ball = build([['body', P(rock, (x, y, z) => (vein(x, y, z) ? 0xffc56b : cell(4, x, y, z) < 0.3 ? 0x544a44 : 0x7d6e62))]]);
  const b = build(Array.from({ length: 8 }, (_, i) => [`r${i}`, bit(warp(ico(0.27, 1), (x, y, z) => 1 + (cell(3, x + i, y, z) - 0.5) * 0.5), (x, y, z) => (cell(9, x, y, z) < 0.2 ? 0xffc56b : [0x8a7a6a, 0x6a5a58, 0xa08870][i % 3]), [0, 0, 0])]));
  const R = Array.from({ length: 8 }, (_, i) => `r${i}`), pop = R.map(() => ({ s: 0 }));
  const st = { w: 0 };
  let was = 0, spin = 0;
  return ride(b, toy({ shine: 20 }), (p, dt, t, rx) => {
    if (rx.hit > was) st.wV = 8;
    was = rx.hit;
    const wide = Math.max(0, spring(st, 'w', 0, dt, 30, 4)), n = Math.min(8, 3 + Math.floor(rx.combo / 3) + rx.stage);
    spin += dt * (1.3 + rx.speed * 2.5);
    for (let i = 0; i < 8; i++) {
      const x = p[R[i]], ring = i % 3, a = spin * (1 + ring * 0.12) + i * 2.4, r = 1.4 + ring * 0.08 + wide * 0.6, tilt = ring === 0 ? 0.12 : ring === 1 ? 0.5 : -0.45;
      const c = Math.cos(a) * r, s = Math.sin(a) * r;
      x.p.set(c, c * Math.sin(tilt) + s * 0.12 + Math.min(0.3, rx.air * 0.6) - rx.land * 0.2, s); x.r.set(a * 1.7, a, i);
      x.s.setScalar(Math.max(0, spring(pop[i], 's', i < n ? 1 : 0, dt, 220, 12)));
    }
  }, {
    trail: { color: 0x8a7a6a, color2: 0xffc56b },
    rig: [{ m: 'out', s: 'pixel', n: 6, rate: 4, cols: [0x8a7a6a, 0x544a44, 0xffc56b], size: 0.16, up: 0.4, sp: 1.4, life: 0.5, R: 0.9 }],
    snd: { stage: ['crash_wood', 0.7, 0.3], land: ['impact_soft', 0.9, 0.4] },
  }, { geometry: ball.geometry, material: toy({ shine: 15 }), face: true });
}

// ---------- Ayın Halleri: a thin crescent that fills to a full moon over the size steps, on a brass dial; paper stars at full ----------
function ayEvresi() {
  const seas = [[0.5, 0.45, 0.75], [-0.55, 0.1, 0.8], [0.1, -0.55, 0.85], [-0.2, 0.85, 0.4], [0.9, -0.2, -0.3], [-0.7, -0.4, -0.6], [0.15, 0.2, -0.95]].map((v) => new THREE.Vector3(...v).normalize());
  const q = new THREE.Vector3();
  const moon = P(ico(1, 6), (x, y, z) => { q.set(x, y, z).normalize(); let d = 9; for (let i = 0; i < seas.length; i++) d = Math.min(d, q.distanceTo(seas[i]) - (i % 3) * 0.07); return d < 0.28 ? 0x9aa6d0 : cell(6, x, y, z) < 0.18 ? 0xcfd6ee : 0xf2f4ff; });
  const ball = build([['body', moon]]);
  // the night side is painted by a light fixed in the world, so the ball rolls under a still phase (flattened for the arena it shows full)
  const material = toy({ shine: 10, spec: 0x222233, emissive: 0x23263a }), light = { value: new THREE.Vector3(1, 0, -0.5).normalize() };
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uSun = light;
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vSphere;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvSphere = normalize( mat3( modelMatrix ) * position );');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec3 uSun;\nvarying vec3 vSphere;\nvoid main() {')
      .replace('#include <opaque_fragment>', 'outgoingLight = mix( outgoingLight * vec3( 0.1, 0.13, 0.3 ), outgoingLight, smoothstep( -0.04, 0.04, dot( vSphere, uSun ) ) );\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey = () => 'skin-phase';
  const night = new Date().getHours(), gold = night >= 21 || night < 5;
  const marks = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU, full = 0.5 - 0.5 * Math.cos(a); return bit(ico(0.07 + 0.08 * full, 1), [i ? 0xfff1cf : 0x3a3a5a, i ? 0.4 : 1], [Math.cos(a) * 1.36, 0, Math.sin(a) * 1.36]); });
  const b = build([
    ['dial', [bit(torus(1.36, 0.045, 5, 36), 0xd9a441, [0, 0, 0], [Math.PI / 2, 0, 0]), ...marks]],
    ...Array.from({ length: 3 }, (_, i) => [`s${i}`, star5(0.3, [gold ? 0xffc400 : 0xfff6d0, 0], [0, 0, 0])]),
  ]);
  const st = { a: 2.35, s: 0, z: 0 };
  let spin = 0;
  const dialMat = toy({ glow: 0.3, shine: 80, spec: 0xffd98a });
  return ride(b, dialMat, (p, dt, t, rx) => {
    const a = spring(st, 'a', 2.35 * (1 - rx.stage / 4), dt, 25, 8);   // 0 = the light comes from the camera: full
    light.value.set(Math.sin(a), 0.12, Math.cos(a)).normalize();
    spin += dt * (0.3 + rx.speed * 1.2);
    p.dial.r.set(0.3 + rx.land * 0.25 * Math.sin(t * 20), spin, spring(st, 'z', -rx.turn * 0.3, dt, 50, 7));
    dialMat.userData.glow.value = rx.stage >= 4 ? 1.1 : 0.3;
    const full = Math.max(0, spring(st, 's', rx.stage >= 4 ? 1 : 0, dt, 180, 11));
    for (let i = 0; i < 3; i++) { const u = t * 1.6 + (i / 3) * TAU, x = p[i ? (i > 1 ? 's2' : 's1') : 's0']; x.p.set(Math.cos(u) * 1.15, 1.25 + Math.sin(u * 2) * 0.18, Math.sin(u) * 0.8); x.s.setScalar(full); x.r.z = u; }
  }, {
    trail: { color: 0xc8d0ee, color2: 0xffffff },
    snd: { stage: ['jingle_star', 0.8, 0.2] },
  }, { geometry: ball.geometry, material, face: true });
}

// ---------- Minik Evren (showpiece): the forty mountains as a constellation on a night ball, a ring and planets that join one by one ----------
function minikEvren() {
  const route = Array.from({ length: 40 }, (_, i) => { const u = (i + 0.5) / 40, y = -0.93 + 1.86 * u, r = Math.sqrt(1 - y * y), a = u * TAU * 3.2 + Math.sin(i * 1.7) * 0.25; return new THREE.Vector3(Math.cos(a) * r, y + Math.sin(i * 2.9) * 0.05, Math.sin(a) * r).normalize(); });
  const q = new THREE.Quaternion(), m = new THREE.Vector3(), d = new THREE.Vector3();
  const lines = route.slice(1).map((b, i) => {
    const a = route[i];
    d.subVectors(b, a); m.addVectors(a, b).normalize().multiplyScalar(1.02);
    const g = box(0.03, d.length(), 0.03);
    g.applyQuaternion(q.setFromUnitVectors(UP, d.normalize()));
    return bit(g, [0x8fd8ff, 0.25], [m.x, m.y, m.z]);
  });
  const stars = route.map((v, i) => bit(new THREE.OctahedronGeometry(i % 5 === 4 ? 0.13 : 0.065, 0), [i % 5 === 4 ? 0xffd23a : 0xffffff, 0], [v.x * 1.03, v.y * 1.03, v.z * 1.03]));
  const ball = build([['body', [P(ico(1, 3), (x, y, z) => (Math.sin(x * 2.2 + y * 3) + Math.sin(z * 2.7) > 0.5 ? 0x3a2a78 : 0x151c4e)), ...lines, ...stars]]]);
  const PL = [[0.2, 0xff7a4a], [0.16, 0x4fc3f7], [0.25, 0xf2c14e], [0.14, 0x7dff8a], [0.18, 0xff8fd0]];
  const b = build([
    ['ring', bit(torus(1.48, 0.035, 4, 44), [0xffd98a, 0], [0, 0, 0], [Math.PI / 2, 0, 0])],
    ...PL.map(([r, col], i) => [`p${i}`, [bit(ico(r, 1), col, [0, 0, 0]), ...(i === 2 ? [bit(new THREE.RingGeometry(r * 1.35, r * 1.8, 14), 0xfff1cf, [0, 0, 0], [-1.2, 0.3, 0])] : [])]]),
  ]);
  const material = toy({ glow: 0.8, shine: 40 });
  const P5 = ['p0', 'p1', 'p2', 'p3', 'p4'], pop = P5.map(() => ({ s: 0 }));
  const st = { line: 0 };
  let spin = 0;
  return ride(b, toy({ glow: 0.5, shine: 60 }), (p, dt, t, rx) => {
    const align = spring(st, 'line', rx.combo >= 20 ? 1 : 0, dt, 30, 8), n = 1 + rx.stage;
    spin += dt * (0.8 + rx.speed * 1.6);
    material.userData.glow.value = 0.7 + (rx.air > 0.02 ? 0.9 : 0) + rx.land * 0.9;
    p.ring.r.set(0.34, 0, 0.18 - rx.turn * 0.25);
    for (let i = 0; i < 5; i++) {
      const free = spin * (1 + i * 0.07) + i * 2.51, lined = -0.9 + i * 0.45, a = free + Math.atan2(Math.sin(lined - free), Math.cos(lined - free)) * Math.max(0, Math.min(1, align));
      const r = 1.48 + 0.12 * align, x = p[P5[i]];
      x.p.set(Math.sin(a) * r, Math.sin(a) * r * 0.18 - Math.cos(a) * r * 0.33 + Math.min(0.3, rx.air * 0.6), Math.cos(a) * r);
      x.s.setScalar(Math.max(0, spring(pop[i], 's', i < n ? 1.15 : 0, dt, 200, 12))); x.r.y = t * 2 + i;
    }
  }, {
    trail: { color: 0x8fd8ff, color2: 0xffd23a, rainbow: true, palette: [0xff7a4a, 0x4fc3f7, 0xf2c14e, 0x7dff8a, 0xff8fd0, 0xffffff] },
    rig: [{ m: 'surf', s: 'spark', n: 7, rate: 4, cols: [0xffffff, 0x8fd8ff, 0xffd23a], size: 0.3, life: 0.6, R: 1.08, add: 0 }],
    snd: { stage: ['jingle_star', 1.1, 0.2] },
  }, { geometry: ball.geometry, material, face: true });
}

export const BUILD = { halkali, kesif_araci: kesifAraci, kuyruklu_yildiz: kuyrukluYildiz, tutulma, goktasi, ay_evresi: ayEvresi, minik_evren: minikEvren };
