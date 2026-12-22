// YOL ARKADAŞLARI (best arena mass): six animals and the friends' parade. Lazy chunk; rows in catalog.js.
import * as THREE from 'three';
import { TAU, P, ico, cyl, box, torus, lathe, tube, warp, build, toy, core, ride, spring, localUp, loadModels, node } from './kit.js';

export const load = () => loadModels(['kaplumbaga', 'baykus']);

const hash = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
const cell = (k, x, y, z) => hash(Math.round(x * k), Math.round(y * k), Math.round(z * k));
const bit = (geo, col, p, r, s) => P(geo, col, p, r, s);
const full = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const INK = 0x14141c, WHITE = 0xffffff;
/** a cartoon eye looking down +z */
const eye = (x, y, z, r, d = 1) => [bit(ico(r, d), WHITE, [x, y, z], null, [1, 1.15, 0.6]), bit(ico(r * 0.62, 0), INK, [x, y, z + r * 0.5], null, [1, 1.15, 0.6]), ...(d ? [bit(ico(r * 0.22, 0), WHITE, [x + r * 0.25, y + r * 0.35, z + r * 0.85])] : [])];

// ---------- Takla Kaplumbağa: the plated shell rolls; head, feet and tail stay upright, paddle as it runs and tuck in on a hit or at full speed ----------
function kaplumbaga() {
  const at = [0, -1, 0], M = (n) => node('kaplumbaga', n, 1, at);
  const shell = M('shell') || { geo: P(ico(1, 2), (x, y, z) => (cell(2.5, x, y, z) < 0.5 ? 0x4fa84e : 0x2c6e45)) };
  const ball = build([['body', shell.geo]]);
  const feet = ['footFL', 'footFR', 'footBL', 'footBR'];
  const fb = feet.map((n, i) => M(n) || { geo: P(ico(0.28, 1), 0xa6d86b, [i % 2 ? -0.75 : 0.75, -0.75, i < 2 ? 0.75 : -0.75]), pivot: [i % 2 ? -0.55 : 0.55, -0.3, i < 2 ? 0.55 : -0.55] });
  const head = M('head') || { geo: P(ico(0.43, 2), 0xa6d86b, [0, 0.14, 1.5]), pivot: [0, 0, 0.85] };
  const rim = M('rim'), tail = M('tail') || { geo: P(new THREE.ConeGeometry(0.17, 0.5, 5), 0xa6d86b, [0, -0.3, -1.15], [-Math.PI / 2, 0, 0]), pivot: [0, -0.15, -0.9] };
  const b = build([['rim', rim?.geo || null], ...feet.map((n, i) => [n, fb[i].geo, fb[i].pivot]), ['tail', tail.geo, tail.pivot], ['head', head.geo, head.pivot]]);
  const st = { t: 0 };
  let was = 0, hide = 0;
  return ride(b, toy({ shine: 40 }), (p, dt, t, rx) => {
    if (rx.hit > was) hide = 1.2;
    was = rx.hit; hide -= dt;
    const k = clamp01(spring(st, 't', hide > 0 || rx.speed > 0.93 ? 1 : 0, dt, 200, 17)), air = Math.min(1, rx.air * 3);
    const h = p.head;
    h.p.z = h.rest.z - k * 0.95 + Math.min(1, rx.land) * 0.1; h.p.y = h.rest.y - k * 0.1 + air * 0.15; h.s.setScalar(1 - k * 0.45);
    h.r.set(rx.air > 0.02 ? -0.3 : Math.sin(t * 2.2) * 0.06, Math.sin(t * 0.9) * 0.45 * (1 - rx.speed) - rx.turn * 0.55, 0);
    for (let i = 0; i < 4; i++) {
      const x = p[feet[i]], step = Math.sin(rx.dist * 3 + (i === 0 || i === 3 ? 0 : Math.PI));
      x.s.setScalar(1 - k * 0.8);
      x.p.set(x.rest.x * (1 - k * 0.45 + air * 0.25), x.rest.y + Math.max(0, step) * 0.14 * rx.speed + air * 0.35, x.rest.z * (1 - k * 0.45));
      x.r.set(step * 0.45 * rx.speed, 0, (i % 2 ? -1 : 1) * air * 0.9);
    }
    p.tail.r.y = Math.sin(t * 7) * 0.5; p.tail.s.setScalar(1 - k * 0.7);
  }, {
    trail: { color: 0x8fd36a, color2: 0xe8cb78 },
    snd: { hit: ['impact_soft', 1.4, 0.45], land: ['crash_wood', 2.0, 0.2] },
  }, { geometry: ball.geometry, material: toy({ shine: 30 }), face: false });
}

// ---------- Salyangoz Ekspres: a spiral shell on a soft snail; its eye stalks bend with speed and lean into turns, combo raises a racing flag ----------
function salyangoz() {
  // the whorl: a log spiral seen from both sides (the y-z plane), with a groove along it
  const spiral = (x, y, z) => { const r = Math.hypot(y, z) + 1e-3, a = Math.atan2(y, z); return (((Math.log(r) * 2.6 - a / TAU + x * 0.15) % 1) + 1) % 1; };
  const shellGeo = warp(ico(0.94, 6), (x, y, z) => (spiral(x, y, z) < 0.17 ? 0.9 : 1));
  shellGeo.scale(0.66, 1, 1);
  const coat = P(shellGeo, (x, y, z) => { const k = spiral(x / 0.62, y / 0.94, z / 0.94); return k < 0.2 ? 0x7a1f34 : k < 0.55 ? 0xffc27a : k < 0.8 ? 0xf08a55 : 0xd8485e; });
  coat.translate(0, 0.12, -0.2);
  const BODY = 0xf5e0b0, DARK = 0xe0c488;
  const foot = ico(1, 2); foot.scale(0.66, 0.24, 1.3);
  const stalk = (s) => [bit(cyl(0.07, 0.11, 0.9, 7), BODY, [s * 0.34, 0.1, 1.45], [0.1, 0, -s * 0.18]), ...eye(s * 0.43, 0.62, 1.52, 0.23)];
  const b = build([
    ['turn', null, [0, -1, 0]],
    ['body', null, [0, -1, 0], 'turn'],
    ['shell', coat, [0, 0.12, -0.2], 'body'],
    ['foot', [bit(foot, BODY, [0, -0.8, 0.1]), bit(ico(0.4, 1), DARK, [0, -0.82, -1.0], null, [0.8, 0.45, 1])], [0, -1, 0], 'body'],
    ['neck', [bit(ico(0.46, 1), BODY, [0, -0.42, 1.25], null, [1.05, 1.05, 0.85]), bit(torus(0.14, 0.035, 5, 12, Math.PI), 0x8a3a3a, [0, -0.38, 1.66], [0, 0, Math.PI]),
      ...[-1, 1].map((s) => bit(ico(0.09, 1), 0xff9aa8, [s * 0.27, -0.42, 1.6], null, [1, 0.7, 0.4]))], [0, -0.7, 1.1], 'body'],
    ['eyeL', stalk(-1), [-0.28, -0.3, 1.4], 'neck'], ['eyeR', stalk(1), [0.28, -0.3, 1.4], 'neck'],
    ['flag', [bit(cyl(0.035, 0.035, 1.0, 5), 0x7a4a22, [0.62, 0.95, -0.2]), ...Array.from({ length: 6 }, (_, i) => bit(box(0.2, 0.17, 0.04), (i % 2) ^ (i > 2 ? 1 : 0) ? WHITE : INK, [0.73 + (i % 3) * 0.2, 1.36 - (i > 2 ? 0.17 : 0), -0.2]))], [0.62, 0.45, -0.2]],
  ]);
  const st = { q: 1, b: 0, x: 0, f: 0 };
  b.part.turn.r.y = 1.05;   // side on: the spiral and both eyes show from behind the ball
  return ride(b, toy({ shine: 70, spec: 0x999988 }), (p, dt, t, rx) => {
    p.turn.r.y = 1.05 + rx.turn * 0.45;
    p.shell.r.x = (rx.dist / 0.94) % TAU;
    const sq = spring(st, 'q', 1 - rx.land * 0.4 - rx.hit * 0.15, dt, 220, 10);
    p.body.s.set(2 - sq, sq, 1 + Math.sin(rx.dist * 3) * 0.07 * rx.speed);
    const back = spring(st, 'b', rx.speed * 0.6 - rx.land * 0.5, dt, 60, 6), lean = spring(st, 'x', rx.turn * 0.4, dt, 60, 7);
    p.eyeL.r.set(back + Math.sin(t * 2.3) * 0.1, 0, -lean + Math.sin(t * 1.7) * 0.08); p.eyeR.r.set(back + Math.sin(t * 2.9) * 0.1, 0, -lean - Math.sin(t * 2.1) * 0.08);
    p.eyeL.s.setScalar(1 - rx.hit * 0.4); p.eyeR.s.setScalar(1 - rx.hit * 0.4);
    p.flag.s.setScalar(Math.max(0, spring(st, 'f', rx.combo >= 5 ? Math.min(1.25, 0.8 + rx.combo * 0.015) : 0, dt, 180, 12)));
    p.flag.r.x = Math.sin(t * 9) * 0.1 + rx.speed * 0.2;
  }, {
    trail: { color: 0xbfe8ff, color2: 0xffffff },
    snd: { land: ['impact_soft', 1.9, 0.45] },
  });
}

// ---------- Balon Balığı: it floats over a bubble, fins paddling; a hit or growth puffs it up with its spikes out ----------
function balonBaligi() {
  const C0 = 0.72, R = 0.84, at = [0, C0, 0];
  const body = P(ico(R, 4), (x, y, z) => (y < C0 - 0.2 ? 0xfff8e1 : cell(3.4, x, y, z) < 0.18 ? 0xb0702a : 0xffc93c), at);
  const spikes = [];
  for (let i = 0; i < 44; i++) {   // evenly over the sphere, none across the face
    const y = 1 - (i + 0.5) / 22, rr = Math.sqrt(1 - y * y), a = i * 2.39996, d = new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr);
    if (d.z > 0.62 && Math.abs(y - 0.05) < 0.5) continue;
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d));
    spikes.push(bit(new THREE.ConeGeometry(0.085, 0.3, 4), y < -0.2 ? 0xd9b86a : 0xe8862a, [d.x * (R + 0.08), C0 + d.y * (R + 0.08), d.z * (R + 0.08)], [e.x, e.y, e.z]));
  }
  const fin = (s) => bit(new THREE.ConeGeometry(0.34, 0.55, 3), 0xff8a2a, [s * (R + 0.24), C0, 0], [0, 0, s * Math.PI / 2], [1, 1, 0.22]);
  const b = build([
    ['fish', null, at],
    ['body', body, at, 'fish'], ['spikes', spikes, at, 'fish'],
    ['face', [...eye(-0.34, C0 + 0.24, 0.76, 0.22), ...eye(0.34, C0 + 0.24, 0.76, 0.22), bit(torus(0.13, 0.065, 6, 12), 0xff5a5a, [0, C0 - 0.2, 0.86]), ...[-1, 1].map((s) => bit(ico(0.1, 1), 0xff9aa8, [s * 0.55, C0 - 0.06, 0.68], null, [1, 0.7, 0.4]))], at, 'fish'],
    ['finL', fin(-1), [-R, C0, 0], 'fish'], ['finR', fin(1), [R, C0, 0], 'fish'],
    ['tail', bit(new THREE.ConeGeometry(0.42, 0.55, 3), 0xff8a2a, [0, C0, -R - 0.2], [Math.PI / 2, 0, 0], [0.2, 1, 1]), [0, C0, -R], 'fish'],
  ]);
  const st = { p: 1 };
  let was = 0, grew = 0, puff = 0;
  // under the fish: a little rolling bubble (the ball turns about its centre, so it cannot rest lower than the fish's belly)
  const bubble = build([['body', P(ico(0.66, 2), (x, y, z) => (cell(5, x, y, z) < 0.25 ? WHITE : 0x3fb8f0))]]);
  return ride(b, toy({ shine: 70, spec: 0x777755 }), (p, dt, t, rx) => {
    if (rx.hit > was || rx.grow > grew) puff = 1;
    was = rx.hit; grew = rx.grow; puff = Math.max(0, puff - dt / 1.4);
    const want = 1 + Math.max(Math.min(1, puff * 2.5), rx.air > 0.02 ? 0.6 : 0, clamp01((rx.combo - 8) / 20)) * 0.26;
    const k = spring(st, 'p', want, dt, 120, 9);
    p.fish.p.y = C0 + Math.sin(t * 4) * 0.07 + Math.min(0.3, rx.air * 0.7) - rx.land * 0.15;
    p.fish.r.set(Math.sin(t * 2) * 0.05, -rx.turn * 0.4 + Math.sin(t * 1.3) * 0.18 * (1 - rx.speed), rx.turn * 0.2);
    p.body.s.setScalar(k); p.face.s.setScalar(1 + (k - 1) * 0.9);
    p.spikes.s.setScalar(0.87 + clamp01((k - 1) / 0.26) * 0.36);
    const flap = Math.sin(t * (7 + rx.speed * 9)) * 0.45;
    p.finL.r.y = flap; p.finR.r.y = -flap; p.finL.p.x = -R * k; p.finR.p.x = R * k; p.tail.r.y = Math.sin(t * 8) * 0.5;
  }, {
    trail: { color: 0x9fe0ff, color2: 0xffffff },
    rig: [{ m: 'rise', s: 'bubble', n: 8, rate: 4, cols: [0xffffff, 0x9fe0ff], size: 0.32, up: 1.2, sp: 0.9, life: 0.9, add: 0 }],
    snd: { hit: ['ui_pick', 0.55, 0.5], stage: ['ui_pick', 0.7, 0.4] },
  }, { geometry: bubble.geometry, material: toy({ shine: 140, spec: WHITE }), face: false });
}

// ---------- Ateşböceği Kavanozu: a lidded jar on a moss ball; fireflies blink together, faster with combo, and draw a heart at 15 ----------
function atesbocegi() {
  const moss = warp(ico(0.56, 3), (x, y, z) => 1 + (cell(6, x, y, z) - 0.5) * 0.14);
  const ball = build([['body', P(moss, (x, y, z) => (cell(9, x, y, z) < 0.12 ? 0xffd23a : cell(5, x, y, z) < 0.5 ? 0x3d7a3a : 0x5fa84a))]]);
  const at = [0, 0.3, 0];
  const jar = lathe([[0.01, 0], [0.7, 0.04], [0.9, 0.24], [0.92, 1.1], [0.68, 1.4], [0.6, 1.52]], 16);
  const N = 18;
  // a night jar: a dark back half for the fireflies to shine against, a faint front half drawn after them
  const half = (from, col) => P(new THREE.LatheGeometry(jar.parameters.points, 9, from, Math.PI), col, at);
  const back = half(Math.PI / 2, [0x14345c, 0.92]), front = half(-Math.PI / 2, [0xbfe8ff, 0.2]);
  jar.dispose();
  const b = build([
    ['jar', null, at],
    ['back', back, at, 'jar'],
    ...Array.from({ length: N }, (_, i) => [`f${i}`, [bit(ico(0.16, 0), 0xfff200, [0, 0, 0]), ...[-1, 1].map((s) => bit(ico(0.08, 0), 0xffffff, [s * 0.14, 0.08, 0], null, [1.4, 0.4, 1]))], [0, 0, 0], 'jar']),
    ['lid', [bit(cyl(0.68, 0.7, 0.26, 16), 0xc1542f, [0, 1.91, 0]), bit(torus(0.66, 0.055, 4, 20), 0xf2d8a0, [0, 1.77, 0], [Math.PI / 2, 0, 0]), bit(torus(0.48, 0.045, 5, 16, Math.PI), 0xc9d2de, [0, 2.03, 0]),
      ...[-1, 1].map((s) => bit(box(0.13, 0.36, 0.05), 0xf2d8a0, [s * 0.16, 1.61, 0.7], [0, 0, s * 0.4]))], [0, 1.89, 0], 'jar'],
    ['glass', [front, bit(box(0.11, 0.8, 0.02), [WHITE, 0.6], [-0.55, 1.05, 0.78], [0, -0.6, 0])], at, 'jar'],
  ]);
  const heart = Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU; return [0.64 * Math.sin(a) ** 3, 0.3 + 0.043 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; });
  const F = Array.from({ length: N }, (_, i) => `f${i}`);
  const material = toy({ alpha: true, shine: 140, spec: 0xffffff, emissive: 0x161200 });
  material.side = THREE.DoubleSide; material.forceSinglePass = true;
  const st = { h: 0, w: 0 };
  let was = 0, phase = 0, beat = 0, hold = 0;
  return ride(b, material, (p, dt, t, rx) => {
    if (rx.combo >= 15 && was < 15) hold = 2.5;
    was = rx.combo; hold -= dt;
    const h = clamp01(spring(st, 'h', hold > 0 ? 1 : 0, dt, 60, 12)), n = Math.min(N, 6 + rx.stage * 3);
    const wild = Math.max(0, spring(st, 'w', rx.hit > 0.5 ? 1 : 0, dt, 40, 6));
    phase += dt * (3 + Math.min(20, rx.combo) * 0.45); beat += dt * (0.8 + rx.speed);
    const blink = 0.75 + 0.55 * Math.max(0, Math.sin(phase)) + h * 0.3;   // they light up together
    p.jar.r.z = -rx.turn * 0.14 + Math.sin(t * 2.1) * 0.03; p.jar.p.y = p.jar.rest.y + Math.min(0.3, rx.air * 0.7) - rx.land * 0.06;
    p.lid.p.y = p.lid.rest.y - p.jar.rest.y + rx.land * 0.3 + rx.hit * 0.25; p.lid.r.z = rx.hit * 0.3 * Math.sin(t * 20);
    for (let i = 0; i < N; i++) {
      const x = p[F[i]], u = beat * (0.6 + (i % 5) * 0.13) + i * 2.4;
      const fx = Math.sin(u) * (0.6 + wild * 0.7), fy = 0.65 + Math.sin(u * 1.7 + i) * 0.45, fz = Math.cos(u * 0.8 + i * 0.7) * (0.55 + wild * 0.7);
      x.p.set(fx + (heart[i][0] - fx) * h, fy + (heart[i][1] + 0.4 - fy) * h, fz + (0.3 - fz) * h);
      x.r.y = u; x.s.setScalar(i < n || h > 0.3 ? blink : 0);
    }
  }, {
    trail: { color: 0xf4ff5a, color2: 0xd4ff7a, glow: true },
    snd: { stage: ['ui_pick', 1.6, 0.25] },
  }, { geometry: ball.geometry, material: toy({ shine: 10 }), face: false });
}

// ---------- Gece Bekçisi: a feathered ball with the owl's face, wings that spread in the air and a lantern that brightens with the combo ----------
function baykus() {
  const feathers = P(ico(0.97, 5), (x, y, z) => { const row = Math.floor((y + 1) * 5), u = Math.atan2(z, x) * 3.2 + (row % 2) * 0.5, f = (y + 1) * 5 - row; return Math.abs(u - Math.round(u)) * 1.6 > 1 - f ? 0xc9a37c : row % 2 ? 0x7b5b45 : 0x8a6146; });
  const ball = build([['body', feathers]]);
  const at = [0, -1, 0], M = (n, o) => node('baykus', n, 1, at, o);
  const face = M('face') || { geo: [...eye(-0.36, 0.18, 1.0, 0.3), ...eye(0.36, 0.18, 1.0, 0.3)], pivot: at };
  const tufts = M('tufts') || { geo: P(new THREE.ConeGeometry(0.2, 0.6, 5), 0x8a6146, [0.6, 0.9, 0.7]), pivot: at };
  const wingL = M('wingL') || { geo: P(ico(0.5, 1), 0x8a6146, [0.98, 0.1, 0.2], null, [0.3, 1, 1]), pivot: [0.95, 0.5, 0.25] };
  const wingR = M('wingR') || { geo: P(ico(0.5, 1), 0x8a6146, [-0.98, 0.1, 0.2], null, [0.3, 1, 1]), pivot: [-0.95, 0.5, 0.25] };
  const lamp = M('lantern', { alpha: 0.45 }) || { geo: P(ico(0.2, 1), [0xffd25a, 0], [-0.4, -0.45, 1.36]), pivot: [0.4, -0.34, 0.98] };
  const lid = (s) => bit(new THREE.CircleGeometry(0.3, 14, 0, Math.PI), 0x8a6146, [s * 0.36, 0.18, 1.245]);
  const b = build([
    ['wingL', wingL.geo, wingL.pivot], ['wingR', wingR.geo, wingR.pivot],
    ['head', [].concat(face.geo), [0, 0.1, 0]], ['tufts', tufts.geo, [0, 0.6, 0], 'head'],
    ['lidL', lid(-1), [-0.36, 0.48, 1.245], 'head'], ['lidR', lid(1), [0.36, 0.48, 1.245], 'head'],
    ['lamp', lamp.geo, lamp.pivot],
  ]);
  const material = toy({ glow: 0.5, shine: 20 });
  const st = { y: 0, w: 0 };
  let blink = 2;
  return ride(b, material, (p, dt, t, rx) => {
    blink -= dt; if (blink < -0.14) blink = 3 + hash(t, 1, 2) * 3;
    const shut = blink < 0 || rx.hit > 0.4 ? 1 : 0.02;
    p.lidL.s.y = p.lidR.s.y = shut; p.lidL.r.z = p.lidR.r.z = Math.PI;   // the lid hangs from the top of the eye
    p.head.r.set(0, spring(st, 'y', -rx.turn * 0.5 + Math.sin(t * 0.7) * 0.2 * (1 - rx.speed), dt, 50, 9), rx.hit * 0.35 * Math.sin(t * 18) + Math.sin(t * 1.1) * 0.05);
    const open = spring(st, 'w', rx.air > 0.02 ? 1.9 + Math.sin(t * 17) * 0.4 : rx.land > 0.3 ? 0.9 : 0.12 + 0.12 * Math.sin(t * (3 + rx.speed * 9)) * rx.speed, dt, 160, 13);
    p.wingL.r.z = open; p.wingR.r.z = -open;
    p.lamp.r.z = Math.sin(t * 5) * 0.2 - rx.turn * 0.3;
    material.userData.glow.value = 0.4 + Math.min(20, rx.combo) * 0.1;
  }, {
    trail: { color: 0xc9a37c, color2: 0xfff1cf },
    rig: [{ m: 'fall', s: 'petal', n: 6, rate: 2.5, cols: [0xc9a37c, 0x8a6146, 0xfff1cf], size: 0.3, up: -0.7, sp: 0.8, life: 1.3, add: 0, spin: 1 }],
    snd: { stage: ['ui_pick', 0.45, 0.35], land: ['impact_soft', 1.2, 0.3] },
  }, { geometry: ball.geometry, material: toy({ shine: 15 }), face: false });
}

// ---------- Tırtıldan Kelebeğe: a leaf ball; on top a caterpillar, then a shaking cocoon, then a butterfly, as you grow ----------
function tirtil() {
  const leaf = P(ico(0.95, 3), (x, y, z) => (Math.abs(x) < 0.07 || Math.abs((((y * 2.6 - Math.abs(x) * 2.2) % 1) + 1) % 1 - 0.5) < 0.09 ? 0xc8f08a : Math.hypot(x - 0.75, y - 0.35, z - 0.55) < 0.32 || Math.hypot(x + 0.5, y + 0.6, z - 0.6) < 0.26 ? 0x2f6a24 : 0x6cc04a));
  const ball = build([['body', leaf]]);
  const G = [0x8ae03a, 0x5cb82a];
  const seg = (i) => [bit(ico(0.33, 1), G[i % 2], [0, 0, 0]), bit(ico(0.08, 0), 0xffd23a, [0, 0.29, 0]), ...[-1, 1].map((s) => bit(ico(0.08, 0), INK, [s * 0.2, -0.24, 0]))];
  const headGeo = [bit(ico(0.4, 1), 0xa4ee4a, [0, 0, 0]), ...eye(-0.17, 0.08, 0.34, 0.15, 0), ...eye(0.17, 0.08, 0.34, 0.15, 0), bit(torus(0.1, 0.025, 4, 10, Math.PI), 0x8a3a3a, [0, -0.13, 0.38], [0, 0, Math.PI]),
    ...[-1, 1].flatMap((s) => [bit(cyl(0.025, 0.025, 0.36, 4), 0x3a7a20, [s * 0.18, 0.48, 0], [0, 0, -s * 0.35]), bit(ico(0.09, 0), 0xff5ca8, [s * 0.25, 0.68, 0])])];
  const wing = (s) => {
    const lobe = (cx, cy, rx, ry, col, z) => bit(new THREE.CircleGeometry(1, 11), col, [s * cx, cy, z], null, [rx, ry, 1]);
    return [lobe(0.74, 0.34, 0.68, 0.55, 0x5e35b1, -0.012), lobe(0.74, 0.34, 0.54, 0.42, 0xff7a59, 0), lobe(0.56, -0.32, 0.48, 0.4, 0x5e35b1, -0.012), lobe(0.56, -0.32, 0.34, 0.28, 0xff5ca8, 0), lobe(0.9, 0.4, 0.14, 0.14, 0xffe14a, 0.012), lobe(0.55, -0.32, 0.09, 0.09, WHITE, 0.012)];
  };
  const cocoon = warp(ico(0.62, 2), (x, y, z) => 1 + 0.06 * Math.sin(y * 17 + x * 4));
  cocoon.scale(0.85, 1.35, 0.85);
  const b = build([
    ...Array.from({ length: 6 }, (_, i) => [`s${i}`, seg(i)]), ['head', headGeo],
    ['cocoon', [bit(cocoon, (x, y) => (Math.sin((y + x * 0.3) * 17) > 0.3 ? 0xb89a5a : 0xe8d28a), [0, 0, 0]), bit(cyl(0.03, 0.03, 0.4, 4), 0x7a5a2a, [0, 0.85, 0])], [0, 0, 0]],
    ['fly', null],
    ['bodyB', [bit(new THREE.CapsuleGeometry(0.15, 0.75, 2, 6), 0x3a2a5a, [0, 0, 0]), bit(ico(0.27, 1), 0x6a4ab0, [0, 0.62, 0.02]), ...eye(-0.11, 0.66, 0.22, 0.09, 0), ...eye(0.11, 0.66, 0.22, 0.09, 0),
      ...[-1, 1].flatMap((s) => [bit(cyl(0.022, 0.022, 0.42, 4), 0x3a2a5a, [s * 0.16, 1.02, 0], [0, 0, -s * 0.4]), bit(ico(0.08, 0), 0xffd23a, [s * 0.25, 1.22, 0])])], [0, 0, 0], 'fly'],
    ['wL', wing(-1), [0, 0, 0], 'fly'], ['wR', wing(1), [0, 0, 0], 'fly'],
  ]);
  // head at the front, the body over the top and down the left side
  const PATH = [[0.3, 0.72, 0.62], [-0.12, 0.99, 0.3], [-0.55, 0.83, 0.12], [-0.86, 0.5, 0.18], [-0.95, 0.08, 0.34], [-0.82, -0.3, 0.52], [-0.55, -0.55, 0.66]].map((v) => new THREE.Vector3(...v).normalize());
  const S = ['s0', 's1', 's2', 's3', 's4', 's5'], st = { c: 0, b: 0, a: 1 };
  return ride(b, toy({ shine: 45 }), (p, dt, t, rx) => {
    const a = Math.max(0, spring(st, 'a', rx.stage < 2 ? 1 : 0, dt, 180, 13)), c = Math.max(0, spring(st, 'c', rx.stage === 2 ? 1 : 0, dt, 180, 11)), f = Math.max(0, spring(st, 'b', rx.stage >= 3 ? 1 : 0, dt, 140, 10));
    for (let i = 0; i < 7; i++) {
      const x = p[i ? S[i - 1] : 'head'], v = PATH[i], wave = Math.max(0, Math.sin(rx.dist * 4 + t * 5 - i * 1.2)) * 0.14, r = (i ? 1.14 : 1.22) + wave + Math.min(0.3, rx.air * 0.6) * (1 - i / 9) - rx.land * 0.12;
      x.p.set(v.x * r + Math.sin(t * 2 - i * 0.8) * 0.05, v.y * r, v.z * r);
      x.r.set(0, i ? 0 : -rx.turn * 0.4, i ? -v.x * 0.9 : 0); x.s.setScalar(a * (i ? 1 - i * 0.05 : 1));
    }
    p.cocoon.p.set(0, 1.55, 0); p.cocoon.s.setScalar(c); p.cocoon.r.z = Math.sin(t * 19) * 0.16 * (0.4 + rx.combo * 0.05);
    p.fly.p.set(0, 1.5 + Math.sin(t * 5) * 0.08 + Math.min(0.45, rx.air), 0); p.fly.s.setScalar(f); p.fly.r.set(-0.3, 0, -rx.turn * 0.35);
    const flap = Math.sin(t * (rx.air > 0.02 ? 24 : 11)) * 0.65;
    p.wL.r.y = flap; p.wR.r.y = -flap;
  }, {
    trail: { color: 0x8ae03a, color2: 0xff7a59, rainbow: true, palette: [0x8ae03a, 0xffd23a, 0xff7a59, 0xff5ca8, 0x5e35b1, 0x6cc04a] },
    snd: { stage: ['ui_toggle', 1.5, 0.35] },
  }, { geometry: ball.geometry, material: toy({ shine: 15 }), face: false });
}

// ---------- Dost Konvoyu (showpiece): the six friends walk a ring on top of a flowering meadow ball; one more joins per size step ----------
function dostKonvoyu() {
  const flowers = Array.from({ length: 20 }, (_, i) => {
    const y = 1 - (i + 0.5) / 10, rr = Math.sqrt(1 - y * y), a = i * 2.39996, d = new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr);
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d));
    const col = [0xffffff, 0xffd23a, 0xff5ca8, 0x9a7aff, 0xff7a3a][i % 5];
    return [bit(new THREE.ConeGeometry(0.14, 0.05, 6, 1, true), col, [d.x * 0.93, d.y * 0.93, d.z * 0.93], [e.x, e.y, e.z]), bit(new THREE.OctahedronGeometry(0.06, 0), i % 5 === 1 ? 0xc9641a : 0xffd23a, [d.x * 0.97, d.y * 0.97, d.z * 0.97])];
  }).flat();
  const ball = build([['body', [P(ico(0.92, 1), (x, y, z) => (cell(3, x, y, z) < 0.5 ? 0x5fb84a : 0x46993a)), ...flowers]]]);
  // little friends, all facing +z, feet at y = 0
  const two = (y, z, r = 0.07, dx = 0.09) => [...eye(-dx, y, z, r, 0), ...eye(dx, y, z, r, 0)];
  const friends = [
    [bit(ico(0.3, 1), (x, y, z) => (cell(6, x, y, z) < 0.5 ? 0x4fa84e : 0x2c6e45), [0, 0.22, -0.04], null, [1, 0.72, 1.05]), bit(torus(0.27, 0.05, 3, 10), 0xe8cb78, [0, 0.17, -0.04], [Math.PI / 2, 0, 0]), bit(ico(0.18, 1), 0xa6d86b, [0, 0.32, 0.3]), ...two(0.37, 0.45)],
    [bit(torus(0.14, 0.12, 5, 10), 0xf08a55, [0, 0.38, -0.08], [0, Math.PI / 2, 0]), bit(ico(0.11, 1), 0xd8485e, [0, 0.38, -0.08]), bit(ico(0.2, 1), 0xf5e0b0, [0, 0.1, 0.1], null, [0.9, 0.5, 1.7]), bit(cyl(0.025, 0.03, 0.35, 4), 0xf5e0b0, [-0.08, 0.36, 0.34], [0, 0, 0.2]), bit(cyl(0.025, 0.03, 0.35, 4), 0xf5e0b0, [0.08, 0.36, 0.34], [0, 0, -0.2]), ...two(0.55, 0.34, 0.075, 0.12)],
    [bit(ico(0.3, 1), (x, y) => (y < 0.24 ? 0xfff8e1 : 0xffc93c), [0, 0.32, 0]), ...[-1, 0, 1].map((s) => bit(new THREE.ConeGeometry(0.06, 0.18, 4), 0xe8862a, [s * 0.2, 0.62 - Math.abs(s) * 0.07, 0], [0, 0, -s * 0.6])), ...[-1, 1].map((s) => bit(new THREE.ConeGeometry(0.11, 0.2, 3), 0xff8a2a, [s * 0.37, 0.3, 0], [0, 0, s * Math.PI / 2])), ...two(0.4, 0.27, 0.085, 0.12)],
    [bit(ico(0.22, 0), [0xf4ff5a, 0], [0, 0.3, -0.12]), bit(ico(0.17, 0), 0x3a2a5a, [0, 0.38, 0.12]), ...[-1, 1].map((s) => bit(ico(0.17, 1), 0xdff4ff, [s * 0.24, 0.56, -0.05], [0, 0, s * 0.5], [1.3, 0.35, 0.8])), ...two(0.44, 0.25, 0.075, 0.08)],
    [bit(ico(0.3, 1), 0x8a6146, [0, 0.33, 0], null, [1, 1.12, 0.9]), bit(ico(0.2, 1), 0xe0bc90, [0, 0.23, 0.17], null, [1, 1, 0.7]), ...two(0.45, 0.28, 0.11, 0.13), bit(new THREE.ConeGeometry(0.05, 0.11, 4), 0xff8a2a, [0, 0.34, 0.34], [Math.PI, 0, 0]), ...[-1, 1].map((s) => bit(new THREE.ConeGeometry(0.09, 0.22, 4), 0x8a6146, [s * 0.2, 0.68, 0], [0, 0, -s * 0.4]))],
    [...[0, 1, 2].map((i) => bit(ico(0.17, 1), i % 2 ? 0x5cb82a : 0x8ae03a, [0, 0.16 + (i === 1 ? 0.04 : 0), -0.34 + i * 0.22])), bit(ico(0.21, 1), 0xa4ee4a, [0, 0.33, 0.28]), ...two(0.37, 0.46), ...[-1, 1].map((s) => bit(ico(0.06, 0), 0xff5ca8, [s * 0.13, 0.62, 0.28]))],
  ];
  const b = build(friends.map((g, i) => [`a${i}`, g]));
  const A = ['a0', 'a1', 'a2', 'a3', 'a4', 'a5'], pop = A.map(() => ({ s: 0 }));
  let spin = 0;
  return ride(b, toy({ glow: 0.6, shine: 30 }), (p, dt, t, rx) => {
    spin += dt * (0.35 + rx.speed * 0.9);
    const n = Math.min(6, 2 + rx.stage);
    for (let i = 0; i < 6; i++) {
      const u = spin + (i / n) * TAU, x = p[A[i]], s = Math.max(0, spring(pop[i], 's', i < n ? 1 : 0, dt, 200, 12)), tuck = 1 - rx.hit * 0.45;
      const hop = Math.abs(Math.sin(t * 7 + i * 1.3)) * 0.09 * (0.3 + rx.speed) + Math.min(0.55, rx.air * 1.1);
      x.p.set(Math.sin(u) * 0.92, 0.58 + hop + (1 - Math.cos(u)) * 0.1, Math.cos(u) * 0.92);
      x.r.set(Math.cos(u) * 0.35, rx.turn * -0.4 + Math.sin(u) * 0.5, -Math.sin(u) * 0.35); x.s.set(s * 1.4, s * 1.4 * tuck, s * 1.4);
    }
  }, {
    trail: { color: 0x8fd36a, color2: 0xffd23a, rainbow: true, palette: [0xffffff, 0xffd23a, 0xff5ca8, 0x9a7aff, 0xff7a3a, 0x8fd36a] },
    rig: [{ m: 'out', s: 'petal', n: 8, rate: 3, cols: [0xffffff, 0xff5ca8, 0xffd23a], size: 0.24, up: 0.6, sp: 1.2, life: 0.8, R: 0.95, add: 0, spin: 1 }],
    snd: { stage: ['ui_pick', 0.8, 0.5], land: ['impact_soft', 1.4, 0.4] },
  }, { geometry: ball.geometry, material: toy({ shine: 15 }), face: false });
}

export const BUILD = { kaplumbaga, salyangoz, balon_baligi: balonBaligi, atesbocegi, baykus, tirtil, dost_konvoyu: dostKonvoyu };
