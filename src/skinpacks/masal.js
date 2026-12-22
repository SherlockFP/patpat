// MASAL (KÖYÜ IŞIT lanterns): six balls out of village tales and the storybook. Lazy chunk; rows in catalog.js.
import * as THREE from 'three';
import { TAU, P, ico, cyl, box, torus, lathe, warp, build, toy, core, ride, spring } from './kit.js';

const hash = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
const cell = (k, x, y, z) => hash(Math.round(x * k), Math.round(y * k), Math.round(z * k));
const bit = (geo, col, p, r, s) => P(geo, col, p, r, s);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const INK = 0x1a1410, WHITE = 0xffffff, WOOD = 0x6b3f22;
const eye = (x, y, z, r, d = 1) => [bit(ico(r, d), WHITE, [x, y, z], null, [1, 1.15, 0.6]), bit(ico(r * 0.6, 0), INK, [x, y, z + r * 0.5], null, [1, 1.15, 0.6]), ...(d ? [bit(ico(r * 0.22, 0), WHITE, [x + r * 0.25, y + r * 0.35, z + r * 0.9])] : [])];
/** a rolling ball of radius r for the upright skins to stand on */
const wheel = (r, a, b, k = 4, d = 2) => build([['body', bit(ico(r, d), (x, y, z) => (Math.sin(Math.atan2(y, z) * k) > 0 ? a : b))]]);

// ---------- Doğuran Kazan: a copper cauldron with a rattling lid; at every size step it gives birth to a little pot that hops after it ----------
function doganKazan() {
  const copper = (x, y, z) => (y < -0.42 ? 0x3a2a24 : [0xc86a2a, 0xd97e36, 0xb85a20, 0xe8904a][cell(4.5, x, y, z) * 4 | 0]);
  const pot = (seg = 14) => lathe([[0.01, -0.62], [0.5, -0.56], [0.84, -0.28], [0.92, 0.12], [0.76, 0.5], [0.82, 0.62], [0.95, 0.68], [0.8, 0.74], [0.01, 0.6]], seg);
  const ear = (s) => bit(torus(0.24, 0.065, 4, 8), 0x6a3a1a, [s * 1.0, 0.28, 0], [0, 0, 0]);
  const small = (i) => {
    const g = pot(8); g.scale(0.44, 0.44, 0.44);
    return [P(g, copper), bit(cyl(0.34, 0.36, 0.07, 8), 0xe8904a, [0, 0.33, 0]), bit(ico(0.08, 0), WOOD, [0, 0.42, 0]), ...eye(-0.13, 0.03, 0.38, 0.11, 0), ...eye(0.13, 0.03, 0.38, 0.11, 0), bit(box(0.16, 0.035, 0.02), INK, [0, -0.11, 0.41])];
  };
  const b = build([
    ['pot', null, [0, -0.3, 0]],
    ['body', [P(pot(), copper), ear(-1), ear(1), ...eye(-0.3, 0.14, 0.84, 0.21), ...eye(0.3, 0.14, 0.84, 0.21), bit(torus(0.14, 0.04, 4, 8, Math.PI), INK, [0, -0.14, 0.92], [0, 0, Math.PI]),
      ...Array.from({ length: 12 }, (_, i) => bit(new THREE.OctahedronGeometry(0.055, 0), 0xffd98a, [Math.sin((i / 12) * TAU) * 0.79, 0.49, Math.cos((i / 12) * TAU) * 0.79]))], [0, -0.3, 0], 'pot'],
    ['lid', [bit(cyl(0.62, 0.8, 0.18, 16), 0xe8904a, [0, 0.82, 0]), bit(cyl(0.3, 0.62, 0.14, 16), 0xc86a2a, [0, 0.97, 0]), bit(ico(0.17, 1), WOOD, [0, 1.14, 0])], [0, 0.74, -0.4], 'pot'],
    ...Array.from({ length: 4 }, (_, i) => [`p${i}`, small(i)]),
  ]);
  const ball = wheel(0.5, 0x8a4a1a, 0xc86a2a, 4, 1);
  const HOME = [[-1.2, 0.75], [1.2, 0.75], [-0.62, 1.45], [0.62, 1.45]], N = ['p0', 'p1', 'p2', 'p3'], pop = N.map(() => ({ s: 0 }));
  const st = { l: 0, q: 1, hide: 0 };
  let was = 0, stage = 0, shake = 0;
  return ride(b, toy({ shine: 90, spec: 0xffc890 }), (p, dt, t, rx) => {
    if (rx.stage > stage) shake = 0.6;
    stage = rx.stage; shake = Math.max(0, shake - dt);
    if (rx.hit > was) st.hide = 1.4;
    was = rx.hit; st.hide -= dt;
    const sq = spring(st, 'q', 1 - rx.land * 0.3, dt, 220, 9);
    p.pot.s.set(2 - sq, sq, 2 - sq);
    p.pot.p.y = p.pot.rest.y + Math.min(0.3, rx.air * 0.7); p.pot.r.set(0, Math.sin(t * 40) * shake * 0.3, Math.sin(t * 33) * shake * 0.4 - rx.turn * 0.14);
    const up = Math.max(0, spring(st, 'l', rx.air > 0.02 ? 0.55 : 0, dt, 120, 8));
    p.lid.p.y = p.lid.rest.y - p.pot.rest.y + up + Math.max(0, Math.sin(t * (9 + rx.speed * 8))) * 0.07 + shake * 0.3;
    p.lid.r.x = -up * 0.7; p.lid.r.z = Math.sin(t * 13) * 0.05;
    for (let i = 0; i < 4; i++) {
      const x = p[N[i]], k = Math.max(0, spring(pop[i], 's', rx.stage > i && st.hide < 0 ? 1 : 0, dt, 160, 11)), hop = Math.abs(Math.sin(t * 6 + i * 1.7)) * (0.12 + rx.speed * 0.22);
      const c = clamp01(k);   // born out of the mouth of the big pot, back into it on a hit
      x.p.set(HOME[i][0] * c, -0.72 + hop * c + (1 - c) * 1.4 + Math.sin(c * Math.PI) * 0.9, HOME[i][1] * c); x.s.setScalar(k); x.r.z = Math.sin(t * 6 + i) * 0.15; x.r.y = -HOME[i][0] * 0.2;
    }
  }, {
    trail: { color: 0xffd23a, color2: 0xc86a2a },
    rig: [{ m: 'rise', s: 'smoke', n: 7, rate: 3.5, cols: [0xffffff], size: 0.55, up: 1.4, sp: 0.4, life: 1, add: 0, grow: 1, a: 0.55, R: 0.45 }],
    snd: { stage: ['crash_glass', 0.8, 0.25], land: ['crash_wood', 1.6, 0.3] },
  }, { geometry: ball.geometry, material: toy({ shine: 60 }), face: false });
}

// ---------- Tepegöz: a mossy boulder with one friendly eye that looks into the turn, squints at speed, goes wide in the air and spins when hit ----------
function tepegoz() {
  const rock = warp(ico(0.97, 4), (x, y, z) => 1 + (cell(2.4, x, y, z) - 0.5) * 0.1);
  const crack = (x, y, z) => Math.abs(Math.sin(x * 4 + Math.sin(z * 3) * 2) + Math.sin(y * 4.5)) < 0.16;
  const tufts = Array.from({ length: 9 }, (_, i) => {
    const y = 1 - (i + 0.5) / 4.5, rr = Math.sqrt(1 - y * y), a = i * 2.39996 + 2, d = [Math.cos(a) * rr, y, Math.sin(a) * rr];
    return [-0.09, 0, 0.09].map((k) => bit(new THREE.ConeGeometry(0.07, 0.34, 4), i % 2 ? 0x4f9a2a : 0x7abf3a, [d[0] * 1.04 + k, d[1] * 1.04 + (k ? 0 : 0.05), d[2] * 1.04], [d[2] * 1.2, 0, -d[0] * 1.2 - k * 2]));
  }).flat();
  const ball = build([['body', [P(rock, (x, y, z) => (crack(x, y, z) ? 0x4a5a3a : cell(3, x, y, z) < 0.25 ? 0x6a9a4a : cell(5, x, y, z) < 0.5 ? 0x8a9a7a : 0x9aa88a)), ...tufts]]]);
  const E = [0, 0.2, 1.02];
  const lid = (up) => bit(new THREE.SphereGeometry(0.6, 16, 6, 0, TAU, 0, Math.PI / 2), 0x7d8a6a, [E[0], E[1], E[2]], up ? null : [Math.PI, 0, 0], [1, 1, 0.72]);
  const b = build([
    ['face', null, [0, 0, 0]],
    ['brow', bit(torus(0.64, 0.11, 5, 12, Math.PI), 0x4f5f42, [0, 0.4, 1.02]), [0, 0.4, 1.02], 'face'],
    ['horn', bit(new THREE.ConeGeometry(0.24, 0.62, 7), (x, y) => (y > 1.36 ? 0xfff1cf : 0xd9b26a), [0.05, 1.2, 0.3], [0.2, 0, -0.14]), [0, 0.95, 0.25], 'face'],
    ['white', bit(ico(0.55, 3), WHITE, E, null, [1, 1, 0.7]), E, 'face'],
    ['iris', [bit(ico(0.29, 2), 0xffa000, [E[0], E[1], E[2] + 0.34], null, [1, 1, 0.35]), bit(ico(0.15, 1), INK, [E[0], E[1], E[2] + 0.43], null, [1, 1, 0.3]), bit(ico(0.065, 0), WHITE, [E[0] + 0.09, E[1] + 0.1, E[2] + 0.47])], E, 'face'],
    ['lidT', lid(true), E, 'face'], ['lidB', lid(false), E, 'face'],
    ['smile', bit(torus(0.27, 0.06, 4, 12, Math.PI), INK, [E[0], E[1] - 0.08, E[2] + 0.45]), [E[0], E[1], E[2] + 0.45], 'face'],
    ['mouth', [bit(ico(0.3, 2), 0x3a2020, [0, -0.55, 0.82], null, [1.25, 0.55, 0.5]), ...[-1, 1].map((s) => bit(box(0.14, 0.17, 0.1), 0xfff1cf, [s * 0.16, -0.5, 0.97], [-0.3, 0, s * 0.1]))], [0, -0.55, 0.82], 'face'],
  ]);
  const st = { x: 0, o: 0.3, spin: 0, q: 1 };
  let was = 0, blink = 2, joy = 0, run = 0;
  return ride(b, toy({ shine: 70, spec: 0x777777 }), (p, dt, t, rx) => {
    if (rx.hit > was) st.spinV = 30;
    was = rx.hit;
    blink -= dt; if (blink < -0.13) blink = 2.5 + hash(t, 2, 3) * 3;
    if (rx.combo >= 10 && run < 10) joy = 1.3;
    run = rx.combo; joy -= dt;
    const happy = joy > 0 && rx.air < 0.02;
    // o = how open: 0 shut, 1 wide
    const o = clamp01(spring(st, 'o', happy || blink < 0 ? 0 : rx.air > 0.02 ? 1 : 0.84 - rx.speed * 0.2, dt, 260, 22));
    // each lid is a hemisphere hinged through the eye's middle: turned back = open
    p.lidT.r.x = -o * 1.75; p.lidB.r.x = o * 1.75; p.iris.s.setScalar(o > 0.2 ? 1 : 0); p.smile.s.setScalar(o > 0.2 ? 0 : 1); p.face.r.x = -0.34;
    const x = spring(st, 'x', rx.turn * 0.17 + (rx.speed < 0.2 ? Math.sin(t * 0.8) * 0.12 : 0), dt, 80, 12), spin = spring(st, 'spin', 0, dt, 20, 4);
    p.iris.p.x = p.iris.rest.x - p.white.rest.x + p.white.p.x + x + Math.sin(spin) * 0.16;
    p.iris.p.y = p.iris.rest.y + 0.07 + (Math.cos(spin) - 1) * 0.16;
    p.face.p.y = Math.sin(t * 3) * 0.02 + Math.min(0.25, rx.air * 0.6) - rx.land * 0.1;
    p.mouth.s.set(1, 1 + rx.air * 1.5 + rx.land * 0.8 + (happy ? 0.4 : 0), 1);
    p.horn.r.z = rx.hit * 0.4 * Math.sin(t * 25); p.brow.p.y = p.brow.rest.y + (o - 0.6) * 0.18;
  }, {
    trail: { color: 0x7abf3a, color2: 0x8a9a7a },
    rig: [{ m: 'out', s: 'petal', n: 6, rate: 3, cols: [0x7abf3a, 0x4f9a2a], size: 0.2, up: 0.5, sp: 1.3, life: 0.6, R: 0.95, add: 0, spin: 1 }],
    snd: { land: ['impact_soft', 0.7, 0.45] },
  }, { geometry: ball.geometry, material: toy({ shine: 10 }), face: false });
}

// ---------- Gölge Oyunu Feneri: a paper lantern; cut-out figures walk round it as you run, the yeti jumps with you, a combo makes them dance ----------
function golgeFeneri() {
  const R = 0.9, Y = 0.55;
  const paper = lathe([[0.62, -0.28], [R - 0.03, -0.08], [R - 0.03, 1.16], [0.62, 1.38]], 18);
  // flat black figures, drawn around (0,0), feet at y = -0.4
  const dot = (r, x, y) => bit(new THREE.CircleGeometry(r, 10), INK, [x, y, 0]);
  const bar = (w, h, x, y, a = 0) => bit(new THREE.PlaneGeometry(w, h), INK, [x, y, 0], [0, 0, a]);
  const tri = (r, x, y) => bit(new THREE.CircleGeometry(r, 3, Math.PI / 2), INK, [x, y, 0]);
  const figures = [
    [dot(0.2, 0, -0.1), dot(0.14, 0, 0.18), bar(0.07, 0.17, -0.12, 0.34, 0.5), bar(0.07, 0.17, 0.12, 0.34, -0.5), bar(0.11, 0.2, -0.11, -0.31), bar(0.11, 0.2, 0.11, -0.31), bar(0.09, 0.26, -0.24, -0.03, -0.9), bar(0.09, 0.26, 0.24, -0.03, 0.9)],   // yeti
    [dot(0.2, 0, -0.2), dot(0.13, 0, 0.1), bar(0.22, 0.04, -0.02, 0.23), bar(0.12, 0.12, 0, 0.3), bar(0.2, 0.035, -0.22, 0, -0.5), bar(0.2, 0.035, 0.22, 0, 0.5)],   // snowman
    [bar(0.42, 0.21, -0.03, -0.12), dot(0.12, 0.22, 0.06), bar(0.07, 0.2, 0.19, 0.24, -0.2), bar(0.07, 0.2, 0.3, 0.22, -0.6), bar(0.06, 0.22, -0.2, -0.3), bar(0.06, 0.22, -0.08, -0.3), bar(0.06, 0.22, 0.05, -0.3), bar(0.06, 0.22, 0.16, -0.3), bar(0.05, 0.18, -0.28, -0.12, -0.5)],   // donkey
    [tri(0.27, 0, -0.2), dot(0.13, 0.02, 0.1), dot(0.07, -0.11, 0.17), bar(0.035, 0.5, 0.25, -0.17, 0.12), bar(0.18, 0.05, 0.14, -0.03, -0.4)],   // grandma with a stick
    [tri(0.25, 0, -0.14), tri(0.2, 0, 0.07), tri(0.15, 0, 0.26), bar(0.08, 0.14, 0, -0.34)],   // pine
    [bit(new THREE.RingGeometry(0.12, 0.22, 12, 1, 0.9, 3.9), INK, [0, 0.06, 0]), dot(0.05, 0.19, 0.24), dot(0.035, 0.2, -0.12), dot(0.03, -0.14, -0.26)],   // moon and stars
  ];
  const frame = [bit(cyl(0.66, 0.66, 0.13, 18), WOOD, [0, -0.33, 0]), bit(cyl(0.66, 0.66, 0.13, 18), WOOD, [0, 1.42, 0]), bit(new THREE.ConeGeometry(0.62, 0.3, 6), 0xb3263a, [0, 1.62, 0]), bit(torus(0.17, 0.04, 4, 10), 0xffc400, [0, 1.86, 0]),
    bit(torus(R, 0.035, 4, 24), WOOD, [0, -0.06, 0], [Math.PI / 2, 0, 0]), bit(torus(R, 0.035, 4, 24), WOOD, [0, 1.15, 0], [Math.PI / 2, 0, 0])];
  const tassel = (s) => [bit(cyl(0.015, 0.015, 0.22, 3), 0x3a2a20, [s * 0.66, -0.48, 0]), bit(new THREE.ConeGeometry(0.11, 0.3, 6), 0xd8343a, [s * 0.66, -0.7, 0]), bit(ico(0.07, 0), 0xffc400, [s * 0.66, -0.56, 0])];
  const b = build([
    ['lamp', null, [0, -0.33, 0]],
    ['paper', P(paper, [0xffe2a8, 0.45]), [0, -0.33, 0], 'lamp'], ['frame', frame, [0, -0.33, 0], 'lamp'],
    ['tL', tassel(-1), [-0.66, -0.37, 0], 'lamp'], ['tR', tassel(1), [0.66, -0.37, 0], 'lamp'],
    ...figures.map((g, i) => [`f${i}`, g]),
  ]);
  const ball = wheel(0.5, 0x8a5a2a, 0xc98a3a);
  const material = toy({ glow: 0.75, shine: 10, spec: 0x222222 });
  const F = ['f0', 'f1', 'f2', 'f3', 'f4', 'f5'], st = { z: 0 };
  let drum = 0;
  return ride(b, material, (p, dt, t, rx) => {
    drum += dt * (0.35 + rx.speed * 2.2);
    const hop = Math.min(0.25, rx.air * 0.6) - rx.land * 0.07, lean = spring(st, 'z', -rx.turn * 0.16 + Math.sin(t * 2) * 0.02, dt, 40, 4);
    p.lamp.p.y = p.lamp.rest.y + hop; p.lamp.r.z = lean;
    p.tL.r.z = -lean * 3 - rx.air * 0.8; p.tR.r.z = -lean * 3 + rx.air * 0.8;
    material.userData.glow.value = 0.65 + 0.1 * Math.sin(t * 11) + 0.04 * Math.sin(t * 23) + Math.min(20, rx.combo) * 0.02;
    for (let i = 0; i < 6; i++) {
      const a = drum + (i / 6) * TAU, x = p[F[i]];
      const dance = rx.combo >= 10 ? Math.abs(Math.sin(t * 8 + i * 1.6)) * 0.22 : Math.abs(Math.sin(drum * 7 + i)) * 0.05 * rx.speed;
      x.p.set(Math.sin(a) * R, Y + hop + dance + (i === 0 ? Math.min(0.4, rx.air) : 0), Math.cos(a) * R); x.r.set(0, a, rx.combo >= 10 ? Math.sin(t * 8 + i) * 0.2 : 0);
    }
  }, {
    trail: { color: 0xffd98a, color2: 0x4a2a1a },
    rig: [{ m: 'surf', s: 'spark', n: 5, rate: 2, cols: [0xffd98a], size: 0.3, life: 0.7, R: 1.6, add: 1 }],
    snd: { land: ['crash_wood', 2.0, 0.2] },
  }, { geometry: ball.geometry, material: toy({ shine: 20 }), face: false });
}

// ---------- Uçan Kilim: a ball of red wool riding a flying rug that ripples; a combo turns its diamonds gold from the middle out ----------
function ucanHali() {
  const RED = 0xc1272d, NAVY = 0x1f2f66, GOLD = 0xf2c14e, CREAM = 0xfff1cf;
  const NZ = 10, NX = 14, W = 2.7, D = 2.3, dz = D / NZ, floor = -0.86;
  const col = (ix, iz) => {
    const cx = Math.abs(ix - (NX - 1) / 2), cz = Math.abs(iz - (NZ - 1) / 2);
    if (ix === 0 || ix === NX - 1 || iz === 0 || iz === NZ - 1) return (ix + iz) & 1 ? CREAM : NAVY;
    if (ix === 1 || ix === NX - 2 || iz === 1 || iz === NZ - 2) return GOLD;
    const d = cx * 0.75 + cz;
    return d < 2 ? NAVY : d < 3 ? CREAM : d < 4.6 ? RED : (cx | 0) % 2 === (cz | 0) % 2 ? NAVY : RED;
  };
  const strips = Array.from({ length: NZ }, (_, iz) => {
    const z = -D / 2 + (iz + 0.5) * dz;
    const cells = Array.from({ length: NX }, (_, ix) => bit(new THREE.PlaneGeometry(W / NX, dz * 1.04), col(ix, iz), [-W / 2 + (ix + 0.5) * (W / NX), floor, z], [-Math.PI / 2, 0, 0]));
    if (iz === 0 || iz === NZ - 1) for (let i = 0; i < 9; i++) cells.push(bit(box(0.07, 0.035, 0.3), i % 2 ? GOLD : CREAM, [-W / 2 + 0.15 + i * (W - 0.3) / 8, floor, z + (iz ? 1 : -1) * 0.24]));
    return [`s${iz}`, cells, [0, floor, z]];
  });
  // gold thread: one diamond per side strip, shown from the middle outwards with the combo
  const threads = Array.from({ length: 6 }, (_, i) => {
    const iz = 2 + i, z = -D / 2 + (iz + 0.5) * dz;
    return [`g${i}`, [-1, 1].map((s) => bit(new THREE.OctahedronGeometry(0.15, 0), [0xffd23a, 0], [s * 0.93, floor + 0.04, z], null, [1, 0.25, 1])), [0, floor, z], `s${iz}`];
  });
  const b = build([...strips, ...threads]);
  const wool = P(ico(0.74, 3), (x, y, z) => (Math.abs(Math.sin((x * 2 + y) * 7)) < 0.35 || Math.abs(Math.sin((z - y * 2) * 7)) < 0.2 ? 0x8a1a22 : 0xd8343a));
  const ball = build([['body', wool]]);
  const material = toy({ glow: 0.5, shine: 15 });
  const S = Array.from({ length: NZ }, (_, i) => `s${i}`), G = Array.from({ length: 6 }, (_, i) => `g${i}`), ys = new Float32Array(NZ);
  const st = { f: 0 };
  let phase = 0, rip = 9, was = 0;
  return ride(b, material, (p, dt, t, rx) => {
    if (rx.land > was) rip = 0;
    was = rx.land; rip += dt * 2.6;
    phase += dt * (5 + rx.speed * 8);
    const flat = clamp01(rx.air * 3), lift = spring(st, 'f', rx.speed * 0.34, dt, 40, 8);
    for (let i = 0; i < NZ; i++) {
      const u = i / (NZ - 1), mid = Math.abs(u - 0.5) * 2;   // travel is towards -z: i = 0 is the front edge
      ys[i] = Math.sin(phase - i * 0.85) * 0.12 * (1 - flat) * (0.35 + mid) + lift * Math.max(0, 0.45 - u) * 1.8 + (rip < 1.4 ? Math.max(0, 0.22 - Math.abs(mid - rip) * 0.5) : 0) + flat * mid * mid * 0.2;
    }
    for (let i = 0; i < NZ; i++) {
      const x = p[S[i]], a = Math.max(0, i - 1), c = Math.min(NZ - 1, i + 1);
      x.p.y = x.rest.y + ys[i] - rx.air * 0.05; x.r.x = -Math.atan2(ys[c] - ys[a], (c - a) * dz); x.r.z = rx.turn * -0.12;
    }
    for (let i = 0; i < 6; i++) p[G[i]].s.setScalar(rx.combo >= 4 + Math.abs(i - 2.5) * 4 ? 1 + 0.15 * Math.sin(t * 7 + i) : 0);
  }, {
    trail: { color: 0xf2c14e, color2: 0xc1272d },
    snd: { land: ['ui_toggle', 0.8, 0.3] },
  }, { geometry: ball.geometry, material: toy({ shine: 8 }), face: true });
}

// ---------- Yada Taşı: the old weather stone; the sign floating over it turns (sun, rain, wind, snow) every five smashes, and each size step wakes one ----------
function yadaTasi() {
  const GOLD = 0xffd23a;
  const stone = ico(0.94, 4); stone.scale(0.95, 1.06, 0.95);
  const spiral = (x, y, z) => { const r = Math.hypot(x, y), a = Math.atan2(y, x); return Math.abs((((r * 3.2 - a / TAU) % 1) + 1) % 1 - 0.5) < 0.16 && r < 0.8; };
  const ball = build([['body', P(stone, (x, y, z) => (Math.abs(z) > 0.45 && spiral(x, y, z) ? [GOLD, 0.2] : Math.abs(y) < 0.09 ? [GOLD, 0.45] : cell(2.6, x, y, z) < 0.3 ? 0x2a9a94 : cell(5, x, y, z) < 0.4 ? 0x146060 : 0x1f7a78))]]);
  const rays = Array.from({ length: 8 }, (_, i) => bit(new THREE.ConeGeometry(0.11, 0.34, 4), [0xff9a00, 0.4], [Math.cos((i / 8) * TAU) * 0.6, Math.sin((i / 8) * TAU) * 0.6, 0], [0, 0, (i / 8) * TAU - Math.PI / 2]));
  const cloud = (col) => [bit(ico(0.3, 1), col, [0, 0.04, 0]), bit(ico(0.23, 1), col, [-0.32, -0.04, 0]), bit(ico(0.23, 1), col, [0.32, -0.04, 0]), bit(ico(0.2, 1), col, [0.12, 0.2, 0])];
  const curl = (y, w, r) => [bit(box(w, 0.1, 0.1), 0xdff8ff, [-w / 2 + 0.15, y, 0]), bit(torus(r, 0.05, 4, 10, Math.PI * 1.4), 0xdff8ff, [0.15, y + r, 0], [0, 0, -Math.PI / 2])];
  const flake = Array.from({ length: 3 }, (_, i) => [bit(box(1.2, 0.09, 0.09), [WHITE, 0.4], [0, 0, 0], [0, 0, (i / 3) * Math.PI]), ...[-1, 1].map((s) => bit(new THREE.OctahedronGeometry(0.11, 0), 0x8fd8ff, [Math.cos((i / 3) * Math.PI) * 0.6 * s, Math.sin((i / 3) * Math.PI) * 0.6 * s, 0]))]).flat();
  const b = build([
    ['sky', null, [0, 1.75, 0]],
    ['sun', [bit(ico(0.36, 2), [0xffd23a, 0.3], [0, 1.75, 0]), ...rays.map((g) => g.translate(0, 1.75, 0))], [0, 1.75, 0], 'sky'],
    ['rain', cloud(0x7a8ac0).map((g) => g.translate(0, 1.9, 0)), [0, 1.9, 0], 'sky'],
    ...Array.from({ length: 3 }, (_, i) => [`d${i}`, bit(new THREE.OctahedronGeometry(0.1, 0), [0x3fa8ff, 0.5], [0, 0, 0], null, [0.8, 1.7, 0.8])]),
    ['wind', [...curl(0.18, 0.8, 0.14), ...curl(-0.08, 1.1, 0.19), ...curl(-0.34, 0.6, 0.11)].map((g) => g.translate(0, 1.75, 0)), [0, 1.75, 0], 'sky'],
    ['snow', flake.map((g) => g.translate(0, 1.75, 0)), [0, 1.75, 0], 'sky'],
    ...Array.from({ length: 4 }, (_, i) => [`w${i}`, bit(ico(0.11, 0), [[0xffc400, 0x3fa8ff, 0xdff8ff, 0xffffff][i], 0.3], [0, 0, 0])]),
  ]);
  const material = toy({ glow: 0.55, shine: 120, spec: 0x9fffee });
  const NAMES = ['sun', 'rain', 'wind', 'snow'], D = ['d0', 'd1', 'd2'], W = ['w0', 'w1', 'w2', 'w3'], pop = NAMES.map((_, i) => ({ s: i ? 0 : 1 }));
  return ride(b, material, (p, dt, t, rx) => {
    const now = (Math.floor(rx.combo / 5) + rx.stage) % 4;
    p.sky.p.y = p.sky.rest.y + Math.sin(t * 2.4) * 0.07 + Math.min(0.35, rx.air * 0.7) - rx.land * 0.2;
    p.sky.r.y = Math.sin(t * 1.3) * 0.25 - rx.turn * 0.4;
    for (let i = 0; i < 4; i++) p[NAMES[i]].s.setScalar(Math.max(0, spring(pop[i], 's', i === now ? 1 : 0, dt, 200, 12)));
    p.sun.r.z = t * 0.8; p.snow.r.z = -t * 1.1; p.wind.p.x = Math.sin(t * 5) * 0.08 * (0.4 + rx.speed);
    for (let i = 0; i < 3; i++) { const u = (t * 1.5 + i / 3) % 1, x = p[D[i]]; x.p.set((i - 1) * 0.3, 1.68 - u * 0.55 + p.sky.p.y - p.sky.rest.y, 0.1); x.s.setScalar(now === 1 ? 1 - u * 0.5 : 0); }
    // the woken signs circle the stone: one more per size step
    for (let i = 0; i < 4; i++) { const a = t * (1.1 + rx.speed) + (i / 4) * TAU, x = p[W[i]]; x.p.set(Math.cos(a) * 1.32, Math.sin(a * 2) * 0.12, Math.sin(a) * 1.32); x.s.setScalar(i < rx.stage ? 1.2 : 0); }
    material.userData.glow.value = 0.5 + 0.2 * Math.sin(t * 4) + rx.grow;
  }, {
    trail: { color: 0x3fe0d0, color2: 0xffd23a, glow: true },
    snd: { stage: ['ui_pick', 0.7, 0.45], combo: ['ui_pick', 1.0, 0.4] },
  }, { geometry: ball.geometry, material: toy({ glow: 0.35, shine: 140, spec: 0xaaffee }), face: false });
}

// ---------- Şenlik Ateşi (mythic): a ball of woven branches with a warm heart, flames on top and seven little lanterns strung round it ----------
function senlikAtesi() {
  const core0 = bit(ico(0.78, 2), (x, y, z) => [cell(3.5, x, y, z) < 0.5 ? 0xff5a1a : 0xffb000, 0.15], [0, 0, 0]);
  const twigs = Array.from({ length: 13 }, (_, i) => bit(torus(0.9 + (i % 3) * 0.035, 0.075, 3, 12), [0x6b3f22, 0x8a5a2a, 0x4a2a16][i % 3], [0, 0, 0], [i * 1.13, i * 2.29, i * 0.71]));
  const ball = build([['body', [core0, ...twigs]]]);
  const flame = (r, h, col, x, z) => bit(lathe([[0.01, 0], [r, h * 0.22], [r * 0.7, h * 0.55], [0.01, h]], 7), [col, 0.05], [x, 0.72, z]);
  const FL = [[0.42, 1.25, 0xff4a10, 0, 0], [0.3, 0.95, 0xff7a10, -0.45, 0.1], [0.3, 0.95, 0xff7a10, 0.45, 0.1], [0.26, 0.85, 0xffb000, -0.1, 0.34], [0.24, 0.8, 0xffb000, 0.14, -0.32]];
  const LC = [0xff4d4d, 0xffd23a, 0x35c46a, 0x4f9dff, 0xff5ca8, 0x9a5ae0, 0x20b8c8];
  const lanternAt = (i) => [bit(cyl(0.14, 0.14, 0.22, 6), [LC[i], 0.2], [0, 0, 0]), bit(cyl(0.07, 0.15, 0.07, 6, true), INK, [0, 0.14, 0]), bit(cyl(0.15, 0.07, 0.07, 6, true), INK, [0, -0.13, 0])];
  const b = build([
    ...FL.map(([r, h, col, x, z], i) => [`f${i}`, i ? flame(r, h, col, x, z) : [flame(r, h, col, x, z), flame(0.2, 0.7, 0xfff04a, 0, 0.3)], [x, 0.72, z]]),
    ['aurora', [flame(0.27, 1.75, 0x3dffb0, -0.6, 0.05), flame(0.27, 1.75, 0x35b8ff, 0.62, 0.05), flame(0.19, 1.5, 0x9a5aff, 0, 0.5)], [0, 0.72, 0]],
    ['string', bit(torus(1.3, 0.022, 3, 24), 0x3a2a20, [0, 0.16, 0], [Math.PI / 2, 0, 0])],
    ...LC.map((_, i) => [`l${i}`, lanternAt(i)]),
  ]);
  const material = toy({ glow: 0.75, shine: 20 });
  const F = ['f0', 'f1', 'f2', 'f3', 'f4'], L = ['l0', 'l1', 'l2', 'l3', 'l4', 'l5', 'l6'], st = { b: 0, h: 1 };
  let spin = 0;
  return ride(b, material, (p, dt, t, rx) => {
    const back = spring(st, 'b', rx.speed * 0.45, dt, 40, 7), tall = spring(st, 'h', 0.85 + rx.stage * 0.09 + rx.air * 0.5 + Math.min(20, rx.combo) * 0.012 - rx.land * 0.3, dt, 120, 9);
    for (let i = 0; i < 5; i++) {
      const x = p[F[i]];
      x.s.set(1 + 0.09 * Math.sin(t * 17 + i * 2), Math.max(0.3, tall + 0.14 * Math.sin(t * 13 + i * 1.9) + 0.08 * Math.sin(t * 29 + i)), 1);
      x.r.set(back + Math.sin(t * 7 + i) * 0.08, 0, rx.turn * 0.3 + Math.sin(t * 9 + i * 2.4) * 0.12);
    }
    spin += dt * (0.3 + rx.speed * 0.8);
    p.string.p.y = p.string.rest.y + Math.min(0.3, rx.air * 0.7);
    for (let i = 0; i < 7; i++) { const a = spin + (i / 7) * TAU, x = p[L[i]]; x.p.set(Math.sin(a) * 1.3, 0.02 + Math.min(0.3, rx.air * 0.7) + Math.sin(t * 4 + i) * 0.04 - rx.land * 0.15, Math.cos(a) * 1.3); x.r.z = Math.sin(t * 5 + i * 1.3) * 0.2 + rx.turn * 0.3; }
    material.userData.glow.value = 0.7 + 0.15 * Math.sin(t * 12) + 0.08 * Math.sin(t * 27);
    // at the last stage the northern lights rise out of the fire
    p.aurora.s.set(1, rx.stage >= 4 ? 1 + 0.12 * Math.sin(t * 6) : 0, 1); p.aurora.r.x = back;
  }, {
    trail: { color: 0xffb000, color2: 0xff3a10, glow: true },
    rig: [{ m: 'rise', s: 'spark', n: 14, rate: 8, cols: [0xffd25a, 0xff7a1a, 0xff3a10], size: 0.3, up: 2.2, sp: 0.8, life: 0.9, add: 0, R: 0.7 }],
    snd: { land: ['snow_crunch', 1.8, 0.4], combo: ['snow_crunch', 2.2, 0.35] },
  }, { geometry: ball.geometry, material: toy({ glow: 0.6, shine: 15 }), face: true });
}

// ---------- Masal Kitabı (showpiece): a paper snowball on an open book; pop-up scenes stand up round it, one more per size step, and pages turn ----------
function yetiMasali() {
  const paper = P(ico(0.66, 3), (x, y, z) => (Math.abs((((y * 6) % 1) + 1) % 1 - 0.5) < 0.12 && cell(7, x, y, z) < 0.7 ? 0x8a8aa8 : cell(4, x, y, z) < 0.3 ? 0xf2ead8 : 0xfffaf0));
  const ball = build([['body', paper]]);
  const PAGE = 0xfff6e0, LINE = 0xb8a888;
  const half = (s) => [bit(box(1.45, 0.07, 1.85), 0x9a2a3a, [s * 0.73, -0.95, 0]), bit(box(1.34, 0.1, 1.72), PAGE, [s * 0.69, -0.87, 0]), ...Array.from({ length: 6 }, (_, i) => bit(box(0.9, 0.012, 0.045), LINE, [s * 0.7, -0.815, -0.55 + i * 0.22]))];
  const flat = (col, shape, x, y) => bit(shape, col, [x, y, 0]);
  const tri = (r) => new THREE.CircleGeometry(r, 3, Math.PI / 2), sq = (w, h) => new THREE.PlaneGeometry(w, h), disc = (r) => new THREE.CircleGeometry(r, 12);
  // seven scenes, one per chapter; feet at y = 0
  const scenes = [
    [flat(0x7a4a22, sq(0.07, 0.16), 0, 0.08), flat(0x2e7d5b, tri(0.3), 0, 0.3), flat(0x35a46a, tri(0.23), 0, 0.53), flat(0x4fc47a, tri(0.17), 0, 0.71)],   // pine
    [flat(0xd8854a, sq(0.46, 0.34), 0, 0.17), flat(0xd8343a, tri(0.38), 0, 0.52), flat(0xffd23a, sq(0.13, 0.13), 0.1, 0.2), flat(0x6b3f22, sq(0.11, 0.19), -0.1, 0.1)],   // the bakery
    [flat(WHITE, disc(0.2), 0, 0.2), flat(WHITE, disc(0.14), 0, 0.48), flat(INK, disc(0.025), -0.05, 0.51), flat(INK, disc(0.025), 0.05, 0.51), flat(0xff8a2a, tri(0.05), 0, 0.45), flat(0xd8343a, sq(0.26, 0.06), 0, 0.37)],   // snowman
    [flat(0x3a2a5a, sq(0.07, 0.5), 0, 0.25), flat(0xffd23a, disc(0.17), 0, 0.6), flat(0xfff6d0, disc(0.09), 0, 0.6), flat(INK, tri(0.14), 0, 0.82)],   // street lamp
    [flat(0x9fc8e8, disc(0.21), 0, 0.3), flat(0xf4f0e6, disc(0.16), 0, 0.57), flat(0x9fc8e8, disc(0.1), 0, 0.54), flat(INK, disc(0.028), -0.045, 0.57), flat(INK, disc(0.028), 0.045, 0.57), flat(0xc9914e, tri(0.09), -0.14, 0.73), flat(0xc9914e, tri(0.09), 0.14, 0.73), flat(0xf4f0e6, sq(0.13, 0.16), -0.1, 0.08), flat(0xf4f0e6, sq(0.13, 0.16), 0.1, 0.08)],   // Yeti
    [flat(0xd8343a, sq(0.5, 0.36), 0, 0.3), flat(0xfff1cf, tri(0.2), 0, 0.42), flat(0xffd23a, disc(0.06), 0, 0.33), flat(0x6b3f22, sq(0.05, 0.14), 0, 0.06)],   // the letter
    [flat(0xffd23a, disc(0.24), 0, 0.55), flat(0x6f8ad0, disc(0.2), 0.11, 0.6), flat(0x6b3f22, sq(0.03, 0.34), 0, 0.17)],   // moon
  ];
  // two at the sides, two at the back corners, two at the front corners, the moon at the back
  const AT = [[-1.12, -0.1], [1.12, -0.1], [-1.05, 0.68], [0.72, -0.72], [1.05, 0.68], [-0.72, -0.72], [0, -0.86]];
  const b = build([
    ['left', half(-1), [0, -0.9, 0]], ['right', half(1), [0, -0.9, 0]],
    ['leaf', [bit(box(1.3, 0.02, 1.66), PAGE, [0.66, -0.8, 0]), ...Array.from({ length: 4 }, (_, i) => bit(box(0.86, 0.012, 0.05), LINE, [0.68, -0.785, -0.4 + i * 0.27]))], [0, -0.8, 0]],
    ...scenes.map((g, i) => [`c${i}`, g]),
  ]);
  const C = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6'], pop = C.map(() => ({ s: 0 }));
  let turn = 1, stage = 0;
  return ride(b, toy({ glow: 0.4, shine: 10, spec: 0x222222 }), (p, dt, t, rx) => {
    if (rx.stage > stage) turn = 0;
    stage = rx.stage; turn = Math.min(1, turn + dt * 2.2);
    p.leaf.r.z = turn * Math.PI; p.leaf.s.setScalar(turn < 1 ? 1 : 0);
    p.left.r.z = -0.1 - rx.air * 0.35; p.right.r.z = 0.1 + rx.air * 0.35;
    for (let i = 0; i < 7; i++) {
      const x = p[C[i]], k = spring(pop[i], 's', i < 3 + rx.stage ? 1 : 0, dt, 150, 10);
      x.s.setScalar(k > 0.02 ? 1.42 : 0);
      x.p.set(AT[i][0], -0.82 + Math.abs(AT[i][0]) * 0.08 + Math.min(0.25, rx.air * 0.5), AT[i][1]);
      x.r.set(-(1 - Math.min(1.1, k)) * 1.5 - Math.min(1, rx.land) * 1.3, -AT[i][0] * 0.2, Math.sin(t * 2 + i) * 0.04);
    }
  }, {
    trail: { color: 0xfff6e0, color2: 0xffd23a, rainbow: true, palette: [0xfff6e0, 0xd8343a, 0x35c46a, 0xffd23a, 0x4f9dff] },
    rig: [{ m: 'rise', s: 'star', n: 8, rate: 3, cols: [0xffd23a, 0xfff6d0], size: 0.24, up: 1.2, sp: 0.9, life: 1.1, add: 0, R: 0.9, spin: 1 }],
    snd: { stage: ['ui_toggle', 1.1, 0.4], land: ['ui_toggle', 0.6, 0.3] },
  }, { geometry: ball.geometry, material: toy({ shine: 8 }), face: true });
}

export const BUILD = { dogan_kazan: doganKazan, tepegoz, golge_feneri: golgeFeneri, ucan_hali: ucanHali, yada_tasi: yadaTasi, senlik_atesi: senlikAtesi, yeti_masali: yetiMasali };
