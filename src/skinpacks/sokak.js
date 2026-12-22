// SOKAK LEZZETİ (Rush postcards): six street foods and the roaming stall. Lazy chunk; rows in catalog.js.
import * as THREE from 'three';
import { TAU, P, ico, cyl, box, torus, lathe, warp, build, toy, core, ride, spring, localUp, loadModels, node } from './kit.js';

export const load = () => loadModels(['cay_bardagi']);

const hash = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
const speckle = (a, b, k = 9, p = 0.2) => (x, y, z) => (hash(Math.round(x * k), Math.round(y * k), Math.round(z * k)) < p ? b : a);
const bit = (geo, col, p, r, s) => P(geo, col, p, r, s);

// ---------- Midye Dolma: a stuffed mussel on a lemon-slice wheel; the shell gapes in the air and claps shut on landing ----------
function midye() {
  // a mussel half: broad rounded back (-z), pointed front (+z), radial ribs
  const shell = (up) => {
    const g = new THREE.SphereGeometry(1, 28, 10, 0, TAU, up ? 0 : Math.PI / 2, Math.PI / 2);
    warp(g, (x, y, z) => 1 + 0.035 * Math.cos(Math.atan2(x, z + 1.2) * 34));
    const a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const z = a.getZ(i), k = 1 - 0.38 * Math.max(0, z) ** 2; a.setXYZ(i, a.getX(i) * k, a.getY(i) * 0.56 * (1 - 0.2 * Math.max(0, z)) + 0.02, z * 1.22); }
    return P(g, (x, y) => (Math.abs(y - 0.02) < 0.1 ? 0xf2eefc : Math.abs(Math.sin(Math.atan2(x, 1.4) * 17)) > 0.8 ? 0x6a7ab0 : 0x26305a));
  };
  const rice = [bit(warp(ico(0.88, 3), (x, y, z) => 1 + (hash(x * 9 | 0, y * 9 | 0, z * 9 | 0) - 0.5) * 0.14), speckle(0xfff3d0, 0x9a6a2a, 8, 0.14), [0, 0.05, -0.05], null, [1, 0.5, 1.18]),
    bit(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 10, 1, false, 0, Math.PI), 0xffdc2a, [0.1, 0.52, 0.45], [0, 0.5, -0.25]),
    bit(ico(0.11, 0), 0x3f9a3a, [-0.35, 0.46, 0.35]), bit(ico(0.09, 0), 0x3f9a3a, [-0.12, 0.47, 0.66])];
  // a whole lemon is the wheel
  const lemon = [bit(ico(0.44, 2), (x, y, z) => (Math.sin(Math.atan2(y + 0.54, z) * 5) > 0.55 ? 0xfff29a : 0xffd21a), [0, -0.54, 0], null, [1.3, 1, 1]), bit(ico(0.1, 0), 0xd8a800, [0.58, -0.54, 0]), bit(ico(0.1, 0), 0xd8a800, [-0.58, -0.54, 0])];
  const hinge = [0, 0.14, -1.2];
  const b = build([['wheel', lemon, [0, -0.54, 0]], ['body', null, [0, 0.14, 0]], ['low', shell(false), [0, 0, 0], 'body'], ['rice', rice, [0, 0, 0], 'body'], ['top', shell(true), hinge, 'body']]);
  const st = { o: 0.5 };
  return ride(b, toy({ shine: 90, spec: 0x8090c0 }), (p, dt, t, rx) => {
    const open = rx.air > 0.02 ? 0.95 : rx.combo >= 10 ? 0.55 + 0.16 * Math.sin(t * 26) : 0.5 + 0.04 * Math.sin(t * 2);
    spring(st, 'o', open, dt, 180, 13);
    p.top.r.x = -Math.max(0, st.o - rx.land * 0.8 * Math.abs(Math.cos(rx.land * 5)));
    p.wheel.r.x = (rx.dist / 0.46) % TAU;
    p.body.r.set(Math.sin(t * 11) * 0.05 * rx.speed, 0, rx.turn * 0.18);
    p.body.p.y = p.body.rest.y + Math.min(0.3, rx.air * 0.7) - rx.land * 0.08;
  }, {
    trail: { color: 0xf6e2b0, color2: 0xffffff },
    rig: [{ m: 'out', s: 'dot', n: 6, rate: 5, cols: [0xfff0c8, 0xffffff], size: 0.07, up: 0.6, sp: 1.2, life: 0.5, R: 0.95 }],
    snd: { land: ['crash_wood', 1.9, 0.35] },
  });
}

// ---------- Kumpir: the potato rolls in its foil; butter and toppings pile up on top, one kind per size stage ----------
function kumpir() {
  const potato = warp(ico(1, 4), (x, y, z) => 1 + (hash(x * 4 | 0, y * 4 | 0, z * 4 | 0) - 0.5) * 0.05);
  potato.scale(1, 0.92, 1.08);
  const b = build([['body', P(potato, (x, y, z) => (Math.abs(x) > 0.66 + 0.07 * Math.sin(Math.atan2(z, y) * 7) ? [0xc9d2de, 0xf2f6fc, 0x9aa8bc, 0xe2e9f4][hash(x * 7 | 0, y * 7 | 0, z * 7 | 0) * 4 | 0] : speckle(0x9a6434, 0x6a421f, 7, 0.18)(x, y, z)))]]);
  const heap = (col, n, a0, rad, y, shape) => Array.from({ length: n }, (_, i) => {
    const a = a0 + (i / n) * 2.4, r = rad * (0.6 + 0.4 * hash(i, a0, 1));
    return bit(shape(), Array.isArray(col) ? col[i % col.length] : col, [Math.cos(a) * r, y + 0.1 * hash(i, 2, a0), Math.sin(a) * r], [hash(i, 1, 1) * 3, hash(i, 2, 2) * 3, 0]);
  });
  const top = build([
    ['butter', [bit(ico(0.6, 2), 0xfff0c0, [0, 0.88, 0], null, [1.15, 0.34, 1.15]), bit(box(0.3, 0.2, 0.3), 0xffd23a, [0, 1.13, 0], [0, 0.6, 0.15])], [0, 0.85, 0]],
    ['corn', heap(0xffc400, 7, 0.2, 0.55, 1.08, () => ico(0.13, 0)), [0, 1, 0]],
    ['cabbage', heap(0x9a2fb0, 6, 2.6, 0.55, 1.08, () => box(0.3, 0.09, 0.11)), [0, 1, 0]],
    ['peas', heap(0x3fb53a, 6, 4.4, 0.52, 1.1, () => ico(0.13, 1)), [0, 1, 0]],
    ['sausage', heap([0xe0462c], 4, 1.4, 0.34, 1.28, () => cyl(0.14, 0.14, 0.1, 8)), [0, 1.15, 0]],
    ['olive', [...heap(0x26221f, 3, 5.6, 0.28, 1.36, () => torus(0.11, 0.055, 5, 9)), bit(cyl(0.02, 0.02, 0.62, 5), 0xc9a36a, [0.28, 1.6, -0.1], [0, 0, -0.35]), bit(box(0.3, 0.19, 0.02), 0xd8343a, [0.45, 1.84, -0.1])], [0, 1.2, 0]],
  ]);
  const names = ['corn', 'cabbage', 'peas', 'sausage', 'olive'], st = names.map(() => ({ s: 0 }));
  return ride(top, toy({ shine: 60 }), (p, dt, t, rx) => {
    for (let i = 0; i < names.length; i++) {
      const x = p[names[i]], k = Math.max(0, spring(st[i], 's', rx.stage >= i ? 1 : 0, dt, 220, 14));
      x.s.setScalar(k); x.p.y = x.rest.y + rx.hit * 0.3 * Math.abs(Math.sin(t * 17 + i * 2)) + rx.land * 0.12;
    }
    p.butter.s.set(1 + rx.land * 0.2, 1 - rx.land * 0.3, 1 + rx.land * 0.2);
  }, { hidesHat: true, trail: { color: 0xffd766, color2: 0xfff0b0 }, snd: { stage: ['ui_pick', 0.8, 0.5] } }, { geometry: b.geometry, material: toy({ shine: 70, spec: 0x777788 }), face: true });
}

// ---------- Üç Top Dondurma: a waffle ball carrying one to four scoops that lean against the turn ----------
function dondurma() {
  const waffle = P(ico(1, 4), (x, y, z) => (Math.abs(((x + y) * 3.2 % 1 + 1) % 1 - 0.5) < 0.1 || Math.abs(((z - y) * 3.2 % 1 + 1) % 1 - 0.5) < 0.1 ? 0xa8682a : 0xe8b060));
  const scoop = (col, r, x, y, z, chip) => [
    bit(warp(ico(r, 2), (a, b, c) => 1 + (hash(a * 5 | 0, b * 5 | 0, c * 5 | 0) - 0.5) * 0.12), speckle(col, chip, 9, 0.1), [x, y, z]),
    bit(torus(r * 0.82, r * 0.2, 5, 14), col, [x, y - r * 0.55, z], [Math.PI / 2, 0, 0]),
  ];
  const b = build([
    ['stack', bit(box(0.16, 0.06, 0.9), 0xff5a8a, [0, 1.05, -0.75], [0.5, 0, 0]), [0, 0.8, 0]],
    ['s0', scoop(0x93d46a, 0.58, 0, 1.1, 0, 0x4f8a3a), [0, 0.95, 0], 'stack'],
    ['s1', scoop(0xe0305e, 0.48, 0.52, 1.18, 0.05, 0x8a1030), [0.4, 1, 0], 'stack'],
    ['s2', scoop(0xfff1cf, 0.5, 0.06, 1.72, -0.02, 0x6a4420), [0, 1.5, 0], 'stack'],
    ['top', [bit(box(0.26, 0.75, 0.07), 0xc98a3a, [-0.34, 2.15, -0.1], [0, 0, 0.5]), bit(ico(0.2, 2), 0xd8102a, [0.1, 2.25, 0]), bit(cyl(0.015, 0.015, 0.3, 4), 0x3f7a2a, [0.17, 2.48, 0], [0, 0, -0.5]),
      ...[0xffe14a, 0x4fc3f7, 0xff5ca8, 0x7dff4a, 0xffffff, 0xb07aff].map((c, i) => bit(box(0.14, 0.05, 0.05), c, [Math.cos(i * 1.1) * 0.34, 2.0 + 0.1 * Math.sin(i * 2), Math.sin(i * 1.1) * 0.34], [i, i * 2, i]))], [0, 1.9, 0], 'stack'],
  ]);
  const st = { x: 0 }, pop = [{ s: 1 }, { s: 0 }, { s: 0 }, { s: 0 }];
  return ride(b, toy({ shine: 30 }), (p, dt, t, rx) => {
    p.stack.r.z = Math.max(-0.25, Math.min(0.25, spring(st, 'x', rx.turn * 0.25, dt, 60, 9)));
    p.stack.s.y = 1 + Math.min(0.18, rx.air * 0.5) - rx.land * 0.18;
    for (let i = 1; i < 4; i++) p[['s0', 's1', 's2', 'top'][i]].s.setScalar(Math.max(0, spring(pop[i], 's', rx.stage >= i ? 1 : 0, dt, 200, 13)));
    p.s0.p.x = p.s0.rest.x - p.stack.p.x - 0.22 * Math.max(0, Math.min(1, pop[1].s));
  }, {
    trail: { color: 0x93d46a, color2: 0xfff1cf },
    rig: [{ m: 'out', s: 'dot', n: 8, rate: 5, cols: [0x93d46a, 0xe0305e, 0xfff1cf], size: 0.2, up: 0.2, sp: 0.8, life: 0.7, R: 1 }],
    snd: { land: ['impact_soft', 1.5, 0.4], stage: ['ui_pick', 0.9, 0.4] },
  }, { geometry: waffle, material: toy({ shine: 20 }), face: true });
}

// ---------- İnce Belli Çay: the glass stays upright on its saucer, the saucer rides a little wheel; the tea sloshes and fills as you grow ----------
function cayBardagi() {
  const S = 1.12, at = [0, -0.34, 0], M = (name, o) => node('cay_bardagi', name, S, at, o);
  const have = M('glass', { alpha: 0.42 });
  if (have) have.geo.dispose();
  const saucer = M('saucer') || { geo: P(lathe([[0.01, 0], [0.9, 0.05], [1.15, 0.2], [1.0, 0.2], [0.01, 0.1]], 20), (x, y, z) => (Math.sin(Math.atan2(z, x) * 10) > 0 ? 0xd8343a : 0xffffff), at), pivot: at };
  const glass = M('glass', { alpha: 0.42 }) || { geo: P(lathe([[0.4, 0.2], [0.55, 0.45], [0.42, 1], [0.6, 1.75]], 14), [0xe8f6ff, 0.35], at), pivot: at };
  const tea = M('tea') || { geo: P(lathe([[0.01, 0.25], [0.45, 0.45], [0.36, 1], [0.48, 1.5], [0.01, 1.52]], 14), 0xc2451c, at), pivot: at };
  const face = M('face'), spoon = M('spoon') || { geo: P(box(0.08, 1.3, 0.05), 0xc9d2de, [0.45, at[1] + 1.6, -0.3], [0, 0, -0.3]), pivot: [0.45, at[1] + 1.6, -0.3] };
  tea.geo.computeBoundingBox();
  const teaBase = [0, tea.geo.boundingBox.min.y, 0];
  const wheel = P(ico(0.44, 2), (x, y, z) => (Math.sin(Math.atan2(y, z) * 6) > 0 ? 0xd8343a : 0xffffff), [0, -0.56, 0]);
  const rim = torus(0.6 * S, 0.035, 5, 20);
  const b = build([
    ['wheel', wheel, [0, -0.56, 0]],
    ['cup', null, at],
    ['saucer', saucer.geo, saucer.pivot, 'cup'], ['tea', tea.geo, teaBase, 'cup'], ['spoon', spoon.geo, spoon.pivot, 'cup'],
    ['face', face?.geo || null, face?.pivot || at, 'cup'],
    ['glass', [glass.geo, P(rim, 0xffffff, [0, at[1] + 1.88 * S, 0], [Math.PI / 2, 0, 0])], glass.pivot, 'cup'],
  ]);
  const st = { x: 0, z: 0, f: 0.55, ring: 0 };
  let wasLand = 0;
  return ride(b, toy({ alpha: true, shine: 120, spec: 0xffffff }), (p, dt, t, rx) => {
    p.wheel.r.x = (rx.dist / 0.44) % TAU;
    spring(st, 'z', rx.turn * 0.3 + rx.hit * 0.35 * Math.sin(t * 20), dt, 70, 5);
    spring(st, 'x', rx.land * 0.25, dt, 70, 5);
    if (rx.land > wasLand) st.ringV = 14;
    wasLand = rx.land;
    spring(st, 'ring', 0, dt, 300, 6);
    spring(st, 'f', 0.55 + rx.stage * 0.115, dt, 40, 9);
    p.tea.r.set(st.x, 0, st.z); p.tea.s.y = Math.max(0.35, Math.min(1.04, st.f));
    p.spoon.r.z = st.ring * 0.25;
    p.cup.r.z = rx.turn * 0.07; p.cup.p.y = p.cup.rest.y + Math.min(0.2, rx.air * 0.6);
  }, {
    trail: { color: 0xffffff, color2: 0xe2662a },
    rig: [{ m: 'rise', s: 'smoke', n: 7, rate: 4, cols: [0xffffff], size: 0.55, up: 1.3, sp: 0.35, life: 1.1, add: 0, grow: 1, a: 0.5, R: 0.4 }],
    snd: { land: ['crash_glass', 2.4, 0.25], combo: ['crash_glass', 2.8, 0.25] },
  });
}

// ---------- Turşu Kavanozu: loose vegetables tumble inside a rolling jar and rush forward on a hit; one more per size stage ----------
function tursu() {
  const veg = [
    () => [bit(ico(0.22, 1), 0x4f8a22, [0, 0, 0], null, [1, 2, 1])], () => [bit(ico(0.26, 1), 0xe03018, [0, 0, 0], null, [1, 1.4, 1])],
    () => [bit(cyl(0.02, 0.2, 0.75, 7), 0xff7a10, [0, 0, 0])], () => [bit(ico(0.26, 1), 0xfff0d8, [0, 0, 0], null, [1, 0.85, 1])],
    () => [bit(ico(0.22, 1), 0x6fa83a, [0, 0, 0], null, [1, 2, 1])], () => [bit(ico(0.24, 1), 0xf2b020, [0, 0, 0], null, [1, 1.3, 1])],
    () => [bit(ico(0.22, 1), 0x3f7a1a, [0, 0, 0], null, [1, 2.1, 1])],
  ];
  const jar = lathe([[0.01, -1.0], [0.62, -0.97], [0.92, -0.72], [1.0, -0.2], [0.98, 0.4], [0.82, 0.68], [0.6, 0.8], [0.6, 0.9]], 18);
  const cloth = (x, y, z) => ((Math.floor(x * 5) + Math.floor(z * 5)) & 1 ? 0xd8343a : 0xffffff);
  const b = build([
    ...veg.map((g, i) => [`v${i}`, g()]),
    ['cap', [bit(cyl(0.68, 0.72, 0.2, 16), 0xd8343a, [0, 0.96, 0]), bit(new THREE.PlaneGeometry(0.92, 0.92, 5, 5), cloth, [0, 1.065, 0], [-Math.PI / 2, 0, 0]), bit(torus(0.7, 0.05, 4, 20), 0xc9a36a, [0, 0.9, 0], [Math.PI / 2, 0, 0])]],
    ['jar', P(jar, [0xbfe8b4, 0.32])],
  ]);
  const N = veg.length, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = i * 2.4; pos.set([Math.cos(a) * 0.45, -0.3 + 0.1 * i, Math.sin(a) * 0.45], i * 3); b.part[`v${i}`].r.set(i, i * 2, i * 0.7); }
  let wasHit = 0;
  return core(b, toy({ alpha: true, shine: 140, spec: 0xffffff }), (p, dt, t, mesh, rx) => {
    const up = localUp(mesh), n = Math.min(N, 5 + rx.stage), h = Math.min(dt, 0.04), kick = rx.hit > wasHit ? 1 : 0;
    wasHit = rx.hit;
    for (let i = 0; i < N; i++) {
      const x = p[`v${i}`], j = i * 3;
      x.s.setScalar(i < n ? 1 : 0);
      vel[j] += (-up.x * 9 + Math.sin(i * 7 + t * 3) * rx.speed * 3) * h; vel[j + 1] += -up.y * 9 * h; vel[j + 2] += (-up.z * 9 + kick * 40 + Math.cos(i * 5 + t * 3) * rx.speed * 3) * h;
      for (let k = 0; k < 3; k++) { vel[j + k] *= 0.9; pos[j + k] += vel[j + k] * h; }
      // push the others away, stay inside the glass
      for (let o = 0; o < n; o++) {
        if (o === i) continue;
        const dx = pos[j] - pos[o * 3], dy = pos[j + 1] - pos[o * 3 + 1], dz = pos[j + 2] - pos[o * 3 + 2], d = Math.hypot(dx, dy, dz) || 1e-3;
        if (d < 0.48) { const f = (0.48 - d) / d * 0.3; pos[j] += dx * f; pos[j + 1] += dy * f; pos[j + 2] += dz * f; }
      }
      const d = Math.hypot(pos[j], pos[j + 1], pos[j + 2]);
      if (d > 0.6) { const f = 0.6 / d; pos[j] *= f; pos[j + 1] *= f; pos[j + 2] *= f; const vn = (vel[j] * pos[j] + vel[j + 1] * pos[j + 1] + vel[j + 2] * pos[j + 2]) / 0.36; if (vn > 0) { vel[j] -= 1.4 * vn * pos[j]; vel[j + 1] -= 1.4 * vn * pos[j + 1]; vel[j + 2] -= 1.4 * vn * pos[j + 2]; } }
      x.p.set(pos[j], pos[j + 1], pos[j + 2]);
      x.r.x += vel[j + 2] * h; x.r.z -= vel[j] * h;
    }
  }, {
    face: false, trail: { color: 0xd8f5b0, color2: 0x8fd36a },
    rig: [{ m: 'rise', s: 'bubble', n: 8, rate: 4, cols: [0xd8f5b0, 0xffffff], size: 0.3, up: 1.6, sp: 0.6, life: 1, add: 0 }],
    snd: { hit: ['impact_soft', 1.7, 0.45] },
  });
}

// ---------- Kızgın Kestane: speed and combo heat it up: the cross cuts glow and the shell curls open ----------
function kestane() {
  const body = warp(ico(1, 4), (x, y, z) => 1 + 0.2 * Math.max(0, y) ** 8 - 0.1 * Math.max(0, -y) ** 3);
  const skin = (x, y, z) => (y < -0.55 ? 0xd9b38a : hash(x * 6 | 0, y * 2 | 0, z * 6 | 0) < 0.3 ? 0x8c4a22 : 0x5a2a14);
  const cuts = [], flaps = [];
  for (const [i, d] of [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]].entries()) {
    const yaw = Math.atan2(d[0], d[2]);
    // a glowing wound and the flap of shell that lifts off it, on four sides so one always faces you
    cuts.push(bit(ico(0.58, 2), [0xffc040, 0.02], [d[0] * 0.62, 0.34, d[2] * 0.62], [0, yaw, 0], [0.9, 0.95, 0.82]));
    const flap = bit(new THREE.SphereGeometry(1.04, 10, 6, -0.5 + Math.PI / 2, 1.0, 0.55, 0.9), skin, [0, 0, 0], [0, yaw, 0]);
    flaps.push([`f${i}`, flap, [d[0] * 1.03, 0.12, d[2] * 1.03]]);   // hinged at the lower edge: the tip curls out
  }
  const b = build([['body', [P(body, skin), ...cuts]], ...flaps]);
  const material = toy({ glow: 0.4, shine: 110, spec: 0xc8906a });
  const st = { h: 0 };
  const rig = [{ m: 'rise', s: 'spark', n: 14, rate: 0, cols: [0xffd25a, 0xff7a1a, 0xff3a10], size: 0.26, up: 2.2, sp: 0.8, life: 0.8, add: 1 }];
  return core(b, material, (p, dt, t, mesh, rx) => {
    const heat = spring(st, 'h', Math.min(1, Math.max(rx.speed * 0.7, rx.combo / 12, rx.stage / 4)), dt, 12, 7);
    material.userData.glow.value = 0.35 + heat * 1.3 + 0.12 * Math.sin(t * 9) * heat;
    for (let i = 0; i < 4; i++) {
      const a = Math.max(0, heat) * 0.55 + 0.04, x = p[`f${i}`];
      x.r.set(i === 0 ? a : i === 2 ? -a : 0, 0, i === 1 ? -a : i === 3 ? a : 0);
    }
    rig[0].rate = heat > 0.5 ? heat * 14 : 0;
  }, { rig, trail: { color: 0xff7a1a, color2: 0xffd25a, glow: true }, snd: { combo: ['snow_crunch', 2.2, 0.5], stage: ['snow_crunch', 2.0, 0.35] } });
}

// ---------- Gezen Tezgâh (showpiece): a copper tray ball under a striped awning; the six foods circle on the counter ----------
function tezgah() {
  const tray = P(ico(0.95, 3), (x, y, z) => (Math.abs(y) < 0.1 || Math.abs(y - 0.55) < 0.07 || Math.abs(y + 0.55) < 0.07 ? 0xffe0a0 : hash(x * 5 | 0, y * 5 | 0, z * 5 | 0) < 0.4 ? 0xd9782a : 0xc0601c));
  const awn = [];
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.34, col = i % 2 ? 0xffffff : 0xe8303a;
    awn.push(bit(box(0.34, 0.09, 0.9), col, [x, 2.22 - 0.02 * (i - 3) ** 2, -0.45], [0.28, 0, 0]));
    awn.push(bit(new THREE.ConeGeometry(0.17, 0.26, 3), col, [x, 1.98 - 0.02 * (i - 3) ** 2, 0.02], [Math.PI, 0, 0], [1, 1, 0.25]));
  }
  const poles = [-1, 1].map((s) => bit(cyl(0.06, 0.06, 1.5, 6), 0x7a4a22, [s * 1.0, 1.4, -0.55]));
  const bulbs = Array.from({ length: 6 }, (_, i) => bit(ico(0.09, 1), 0xffe680, [(i - 2.5) * 0.36, 1.78 - 0.06 * Math.sin((i / 5) * Math.PI) * 2, 0.05]));
  const food = [
    () => [bit(ico(0.22, 1), 0x25304f, [0, 0, 0], null, [0.8, 0.6, 1.2]), bit(ico(0.13, 1), 0xfff0c8, [0, 0.1, 0])],
    () => [bit(ico(0.24, 1), 0xc9d2de, [0, -0.04, 0], null, [1, 0.7, 1]), bit(ico(0.16, 1), 0xffc400, [0, 0.14, 0])],
    () => [bit(new THREE.ConeGeometry(0.16, 0.34, 7), 0xd99a4e, [0, -0.08, 0], [Math.PI, 0, 0]), bit(ico(0.18, 1), 0xff6a9a, [0, 0.15, 0])],
    () => [bit(cyl(0.17, 0.11, 0.36, 8), 0xd2501c, [0, 0.02, 0]), bit(torus(0.17, 0.02, 4, 10), 0xffffff, [0, 0.2, 0], [Math.PI / 2, 0, 0]), bit(torus(0.2, 0.03, 4, 12), 0xd8343a, [0, -0.17, 0], [Math.PI / 2, 0, 0])],
    () => [bit(cyl(0.17, 0.17, 0.36, 9), 0x8fc85a, [0, 0, 0]), bit(cyl(0.19, 0.19, 0.09, 9), 0xd8343a, [0, 0.22, 0])],
    () => [bit(ico(0.22, 1), 0x6a3418, [0, 0, 0], null, [1, 0.85, 1]), bit(new THREE.ConeGeometry(0.09, 0.14, 5), 0x6a3418, [0, 0.22, 0]), bit(ico(0.1, 0), 0xffd98a, [0, 0, 0.16])],
  ];
  const ring = bit(torus(1.12, 0.07, 5, 30), 0x8a5a2a, [0, 0.34, 0], [Math.PI / 2, 0, 0]);
  const b = build([['counter', ring], ['roof', [...awn, ...poles, ...bulbs], [0, 0.5, -0.55]], ...food.map((g, i) => [`d${i}`, g()])]);
  let spin = 0;
  return ride(b, toy({ shine: 50 }), (p, dt, t, rx) => {
    spin += dt * (0.4 + Math.min(20, rx.combo) * 0.2);
    p.roof.r.z = rx.turn * 0.1; p.roof.s.set(0.8 + rx.stage * 0.07, 1, 1);
    for (let i = 0; i < 6; i++) {
      const a = spin + (i / 6) * TAU, x = p[`d${i}`];
      x.p.set(Math.sin(a) * 1.12, 0.56 + rx.land * 0.45 * Math.abs(Math.sin(i + rx.land * 9)) + Math.min(0.3, rx.air * 0.7), Math.cos(a) * 1.12);
      x.r.y = a; x.s.setScalar(1.15);
    }
  }, { trail: { color: 0xe8303a, color2: 0xffc400, palette: [0x25304f, 0xffc400, 0xff6a9a, 0xd2501c, 0x8fc85a, 0x6a3418], rainbow: true }, snd: { stage: ['ui_pick', 0.8, 0.5], land: ['impact_soft', 1.4, 0.4] } },
  { geometry: tray, material: toy({ shine: 100, spec: 0xffd0a0 }), face: true });
}

export const BUILD = { midye, kumpir, dondurma, cay_bardagi: cayBardagi, tursu, kestane, tezgah };
