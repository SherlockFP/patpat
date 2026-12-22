// OYUNCAK KUTUSU (player levels): six toys and the toymaker Yeti. Lazy chunk; rows in catalog.js.
import * as THREE from 'three';
import { TAU, P, ico, cyl, box, torus, lathe, tube, warp, build, toy, core, ride, spring, loadModels, node } from './kit.js';

export const load = () => loadModels(['ic_ice', 'ordek']);

const hash = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
const bit = (geo, col, p, r, s) => P(geo, col, p, r, s);
const full = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** a beach-ball wheel of radius r resting on the snow: the part of an upright toy that rolls */
const wheel = (r, a, b, k = 6) => bit(ico(r, 2), (x, y, z) => (Math.sin(Math.atan2(y, z) * k / 2) > 0 ? a : b), [0, r - 1, 0]);

// ---------- Topaç: spins with speed, leans and precesses when slow ----------
function topac() {
  const RED = 0xe53935, CREAM = 0xfff1cf, BLUE = 0x2f6fd6;
  const prof = [[0.01, -0.86], [0.2, -0.72], [0.55, -0.42], [0.96, -0.02], [1.1, 0.28], [1.02, 0.5], [0.7, 0.66], [0.24, 0.74], [0.16, 0.82]];
  const body = lathe(prof, 20);
  const stripe = (x, y, z) => {
    const a = Math.atan2(z, x);
    if (y > 0.46) return Math.sin(a * 3 + Math.hypot(x, z) * 9) > 0 ? RED : CREAM;   // the spiral on top shows the spin
    return y > 0.2 ? BLUE : y > -0.02 ? CREAM : y > -0.42 ? RED : y > -0.6 ? CREAM : Math.floor((a / TAU + 1) * 8) & 1 ? BLUE : RED;
  };
  const b = build([['body', [P(body, stripe), bit(cyl(0.02, 0.09, 0.2, 8), 0xaab6c8, [0, -0.93, 0]),
    bit(cyl(0.13, 0.13, 0.42, 10), 0xc9914e, [0, 1.0, 0]), bit(ico(0.19, 1), 0xc9914e, [0, 1.26, 0])]]]);
  return ride(b, toy({ shine: 90, spec: 0x999999 }), null, {
    trail: { color: 0xe53935, color2: 0x2f6fd6 },
    rig: [{ m: 'orbit', s: 'spark', n: 8, cols: [0xffffff, 0xffd23a], size: 0.24, R: 1.35, spd: 6, tilt: 0.05, add: 1, a: 0.9 }],
  });
}
// (the top moves as one piece: the mesh itself spins and leans, no vertices to rewrite)
function topacSkin() {
  const s = topac(), r = s.ride;
  let spin = 0, wob = 0, was = 0;
  const st = { l: 0.1 }, orbit = s.rig[0];
  r.update = (dt, t, rx) => {
    spin += dt * TAU * (1.2 + rx.speed * 3 + rx.combo * 0.05);
    wob += dt * (2.4 + rx.speed * 3);
    const lean = spring(st, 'l', 0.26 * (1 - Math.min(1, rx.speed * 2)) + rx.hit * 0.45 + rx.land * 0.15, dt, 30, 5);
    r.mesh.rotation.set(Math.cos(wob) * lean, spin % TAU, Math.sin(wob) * lean, 'XZY');
    r.mesh.position.y = Math.min(0.35, rx.air * 0.8);
    orbit.a = rx.speed > 0.25 || rx.combo >= 5 ? 0.9 : 0;
  };
  return s;
}

// ---------- Yaylı Kutu: a toy block rolls; the penguin on its spring peeks over the top and shoots up on every jump ----------
function yayliKutu() {
  const cube = new THREE.BoxGeometry(1.64, 1.64, 1.64, 6, 6, 6).toNonIndexed();
  const a = cube.attributes.position;
  for (let i = 0; i < a.count; i++) {   // round the edges
    const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 0.55, cx = Math.max(-k, Math.min(k, x)), cy = Math.max(-k, Math.min(k, y)), cz = Math.max(-k, Math.min(k, z));
    const dx = x - cx, dy = y - cy, dz = z - cz, l = Math.hypot(dx, dy, dz) || 1, r = 0.27;
    a.setXYZ(i, cx + dx / l * r, cy + dy / l * r, cz + dz / l * r);
  }
  const face = [0xff5c8a, 0x3a8cff, 0x35c46a, 0xffb020, 0x9a5ae0, 0x20b8c8];
  const panel = (x, y, z) => {
    const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), m = Math.max(ax, ay, az), f = m === ax ? (x > 0 ? 0 : 1) : m === ay ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5;
    const u = m === ax ? z : x, v = m === ay ? z : y;
    return Math.max(Math.abs(u), Math.abs(v)) > 0.62 ? 0xffe27a : face[f];
  };
  // a flat drawing on every side: a star
  const star = (dir, rot) => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const an = Math.PI / 2 + (i / 10) * TAU, r = i % 2 ? 0.2 : 0.46; s[i ? 'lineTo' : 'moveTo'](Math.cos(an) * r, Math.sin(an) * r); }
    return bit(new THREE.ShapeGeometry(s), 0xffffff, dir.map((v) => v * 0.83), rot);
  };
  const b = build([['body', [P(cube, panel), star([0, 0, 1]), star([0, 0, -1], [0, Math.PI, 0]), star([1, 0, 0], [0, Math.PI / 2, 0]), star([-1, 0, 0], [0, -Math.PI / 2, 0]), star([0, -1, 0], [Math.PI / 2, 0, 0])]]]);
  const coil = Array.from({ length: 49 }, (_, i) => { const u = i / 48; return [Math.cos(u * 6 * TAU) * 0.3, 0.55 + u * 0.75, Math.sin(u * 6 * TAU) * 0.3]; });
  const pop = build([
    ['spring', bit(tube(coil, 0.045, 96, 4), 0xd8e0ea, [0, 0, 0]), [0, 0.55, 0]],
    ['head', [bit(ico(0.5, 2), 0x263238, [0, 1.62, 0]), bit(ico(0.37, 2), 0xffffff, [0, 1.55, 0.2], null, [1, 0.92, 0.85]),
      bit(ico(0.075, 1), 0x10151c, [-0.16, 1.68, 0.53]), bit(ico(0.075, 1), 0x10151c, [0.16, 1.68, 0.53]), bit(new THREE.ConeGeometry(0.13, 0.28, 6), 0xff9e3d, [0, 1.52, 0.6], [Math.PI / 2, 0, 0]),
      bit(cyl(0.25, 0.37, 0.24, 10), 0xe8303a, [0, 2.04, 0]), bit(ico(0.13, 1), 0xffffff, [0, 2.24, 0])], [0, 1.3, 0]],
    ['lid', [bit(box(1.2, 0.16, 1.2), 0xffe27a, [0, 1.0, -0.05]), bit(box(0.8, 0.1, 0.8), 0xff5c8a, [0, 1.11, -0.05])], [0, 0.95, -0.65]],
  ]);
  const st = { u: 0, n: 0 };
  let wasAir = 0;
  return ride(pop, toy({ shine: 60 }), (p, dt, t, rx) => {
    const up = spring(st, 'u', rx.air > 0.02 ? 0.55 : rx.grow > 0.5 || rx.hit > 0.4 ? 0.25 : -0.28, dt, 130, 8);
    if (rx.land > wasAir) st.nV = 7;
    wasAir = rx.land;
    spring(st, 'n', rx.turn * 0.25, dt, 90, 4);
    p.head.p.y = p.head.rest.y + up; p.head.r.z = st.n * 0.3; p.head.r.x = Math.sin(t * 9) * 0.04 * rx.speed;
    p.spring.s.y = Math.max(0.35, 1 + up / 0.75);
    p.lid.r.x = -Math.max(0.18, Math.min(1.3, 0.75 + up * 1.2)); p.lid.p.y = p.lid.rest.y;
  }, {
    face: false, trail: { color: 0x3a8cff, color2: 0xffd23a },
    snd: { land: ['ui_pick', 1.6, 0.45] },
  }, { geometry: b.geometry, material: toy({ shine: 60 }), face: false });
}

// ---------- Banyo Ördeği: bobs on a beach-ball wheel, looks into the turn, puts its sunglasses on at combo 10 ----------
function ordek() {
  const S = 1.2, at = [0, -0.12, 0];
  const body = node('ordek', 'body', S, at) || { geo: P(ico(0.75, 2), 0xffd23f, [0, 0.45, 0], null, [1, 0.75, 1.1]), pivot: at };
  const head = node('ordek', 'head', S, at) || { geo: P(ico(0.45, 2), 0xffd23f, [0, 1.2, 0.25]), pivot: [0, 0.75, 0.2] };
  const glasses = node('ordek', 'glasses', S, at) || { geo: P(box(0.8, 0.18, 0.06), 0x14141c, [0, 1.3, 0.72]), pivot: [0, 1.3, 0.72] };
  const b = build([
    ['wheel', wheel(0.44, 0x4fc3f7, 0xffffff), [0, -0.56, 0]],
    ['duck', null, at],
    ['body', [body.geo], body.pivot, 'duck'], ['head', head.geo, head.pivot, 'duck'], ['glasses', glasses.geo, glasses.pivot, 'head'],
    ['foam', Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU; return bit(ico(0.17 + 0.07 * hash(i, 1, 2), 1), 0xeaf8ff, [Math.cos(a) * 0.72, -0.16, Math.sin(a) * 0.82]); }), [0, -0.16, 0]],
  ]);
  const st = { y: 0, q: 1, g: 0 };
  return ride(b, toy({ shine: 90, spec: 0x888888 }), (p, dt, t, rx) => {
    p.wheel.r.x = (rx.dist / 0.44) % TAU;
    p.duck.p.y = p.duck.rest.y + 0.06 * Math.sin(t * 5) + Math.min(0.3, rx.air * 0.7);
    p.duck.r.z = 0.07 * Math.sin(t * 3.3) * (0.4 + rx.speed) + rx.turn * 0.15;
    const sq = spring(st, 'q', 1 - rx.land * 0.3 - rx.hit * 0.2, dt, 260, 12);
    p.duck.s.set(2 - sq, sq, 2 - sq);
    p.head.r.y = spring(st, 'y', -rx.turn * 0.75, dt, 80, 11);
    p.glasses.s.setScalar(Math.max(0, spring(st, 'g', rx.combo >= 10 ? 1 : 0, dt, 200, 14)));
    p.foam.s.setScalar(1 + 0.08 * Math.sin(t * 8) + rx.land * 0.3);
  }, {
    trail: { color: 0x9fe0ff, color2: 0xffffff },
    rig: [{ m: 'rise', s: 'bubble', n: 8, rate: 4, cols: [0xffffff, 0x9fe0ff], size: 0.34, up: 0.9, sp: 1.2, life: 0.9, add: 0 }],
    snd: { land: ['ui_pick', 2.2, 0.5] },
  });
}

// ---------- Dev Misket: clear glass with three ribbons that lag behind the rolling and wind up with speed ----------
function misket() {
  const ribbon = (col, ph) => {
    const pts = Array.from({ length: 17 }, (_, i) => { const u = i / 16, a = u * TAU * 1.1 + ph, r = 0.48 * Math.sin(u * Math.PI) + 0.06; return [Math.cos(a) * r, (u - 0.5) * 1.6, Math.sin(a) * r]; });
    return bit(tube(pts, 0.11, 32, 5), col, [0, 0, 0]);
  };
  const b = build([
    ['r0', ribbon(0x00a8c4, 0)], ['r1', ribbon(0xff3a7a, TAU / 3)], ['r2', ribbon(0xffc400, (TAU * 2) / 3)],
    ['air', Array.from({ length: 6 }, (_, i) => bit(ico(0.05 + 0.03 * hash(i, 4, 4), 0), 0xffffff, [hash(i, 1, 1) - 0.5, hash(i, 2, 2) * 1.3 - 0.65, hash(i, 3, 3) - 0.5]))],
    ['ring', bit(torus(0.9, 0.05, 4, 28), 0xffffff, [0, 0, 0], [Math.PI / 2, 0, 0])],
    ['shell', bit(ico(1, 3), (x, y, z) => [0xbfefff, hash(x * 3 | 0, y * 3 | 0, z * 3 | 0) < 0.14 ? 0.55 : 0.2], [0, 0, 0])],
  ]);
  b.part.ring.s.setScalar(0);
  const st = { w: 0, ring: 1 };
  const orbit = { m: 'orbit', s: 'bubble', n: 3, cols: [0x00bcd4, 0xff5a8a, 0xffd23f], size: 0.55, R: 1.55, spd: 4, tilt: 0.4, a: 0 };
  let was = 0, show = 0, grown = 0, travel = 0;
  return core(b, toy({ alpha: true, shine: 160, spec: 0xffffff }), (p, dt, t, mesh, rx) => {
    travel += rx.speed * dt * 9;
    const wind = spring(st, 'w', rx.speed * 2.4, dt, 14, 3);
    for (let i = 0; i < 3; i++) { const x = p[`r${i}`]; x.r.y = wind * (1 + i * 0.3) - travel * 0.3; x.r.x = Math.sin(t * 1.4 + i * 2) * 0.12; x.s.set(1 - Math.abs(wind) * 0.06, 1, 1 - Math.abs(wind) * 0.06); }
    if (rx.grow > grown) st.ring = 0;
    grown = rx.grow;
    st.ring = Math.min(1, st.ring + dt * 1.8);
    p.ring.s.setScalar(st.ring >= 1 ? 0 : 0.25 + st.ring * 0.9); p.ring.r.z = st.ring;
    if (rx.hit > was) show = 2;
    was = rx.hit; show -= dt;
    orbit.a = show > 0 ? 1 : 0;
  }, { rig: [orbit, { m: 'surf', s: 'spark', n: 6, rate: 3, cols: [0xffffff], size: 0.32, life: 0.45, R: 1.05, add: 1 }], trail: { color: 0x9fe8ff, color2: 0xff5a8a, glow: true }, snd: { hit: ['crash_glass', 1.9, 0.22] } });
}

// ---------- İç İçe Bebek: a bigger doll closes round you at every size stage; a hit knocks the top off and the next doll peeks out ----------
function icIce() {
  const S = 1.08, at = [0, -0.45, 0];
  const bottom = node('ic_ice', 'bottom', S, at) || { geo: P(lathe([[0.01, 0], [0.7, 0.05], [0.82, 0.5], [0.68, 0.97]], 14), 0x2e7d5b, at), pivot: at };
  const top = node('ic_ice', 'top', S, at) || { geo: P(lathe([[0.68, 0.97], [0.45, 1.35], [0.5, 1.65], [0.01, 2.0]], 14), 0xd8343a, at), pivot: [0, at[1] + 0.97, 0] };
  const inB = node('ic_ice', 'bottom', S * 0.7, [0, -0.3, 0]) || { geo: P(ico(0.4, 1), 0x3a8cff, [0, 0.1, 0]), pivot: [0, -0.3, 0] };
  const inT = node('ic_ice', 'top', S * 0.7, [0, -0.3, 0]) || { geo: P(ico(0.3, 1), 0xffd23a, [0, 0.6, 0]), pivot: [0, 0.3, 0] };
  const b = build([
    ['wheel', wheel(0.42, 0xc98a3a, 0xf2d8a0, 8), [0, -0.58, 0]],
    ['doll', null, at],
    ['ib', inB.geo, inB.pivot, 'doll'], ['it', inT.geo, inT.pivot, 'doll'],
    ['bottom', bottom.geo, bottom.pivot, 'doll'], ['top', top.geo, top.pivot, 'doll'],
  ]);
  const st = { s: 0.8, open: 0, w: 0 };
  let stage = 0, was = 0;
  return ride(b, toy({ shine: 80, spec: 0x777777 }), (p, dt, t, rx) => {
    p.wheel.r.x = (rx.dist / 0.42) % TAU;
    if (rx.stage > stage) { st.open = 0.9; st.openV = 0; }   // the halves of the bigger doll drop shut round the old one
    stage = rx.stage;
    if (rx.hit > was) st.openV = 9;
    if (rx.land > 0.9) st.wV = 5;
    was = rx.hit;
    const open = Math.max(0, spring(st, 'open', 0, dt, 70, 7));
    const size = spring(st, 's', 0.84 + rx.stage * 0.065, dt, 90, 10);
    p.doll.s.setScalar(size);
    p.doll.r.z = spring(st, 'w', rx.turn * 0.18, dt, 45, 2.6) * 0.5;   // weeble wobble
    p.top.p.y = p.top.rest.y - p.doll.rest.y + open + Math.min(0.25, rx.air * 0.6);
    p.top.r.z = open * 0.35;
    const peek = Math.min(1, open * 4 + rx.air * 4);
    p.ib.s.setScalar(peek > 0 ? 1 : 0); p.it.s.setScalar(peek > 0 ? 1 : 0);
  }, { trail: { color: 0xff8fb8, color2: 0xffffff }, rig: [{ m: 'fall', s: 'petal', n: 8, rate: 4, cols: [0xff8fb8, 0xffffff, 0xd8343a], size: 0.34, up: -0.8, sp: 1, life: 1.4, add: 0, spin: 1 }], snd: { stage: ['crash_wood', 1.8, 0.3], land: ['crash_wood', 2.2, 0.2] } });
}

// ---------- Uçurtma: a paper ball, and a kite on its string flying up and to the side (never over the road ahead) ----------
function uctuUctu() {
  const gores = [0xff6b4a, 0xffd23a, 0x35c46a, 0x4f9dff, 0xff5c8a, 0xfff1cf, 0x9a5ae0, 0x20b8c8];
  const paper = P(ico(0.97, 3), (x, y, z) => { const u = (Math.atan2(z, x) / TAU + 1) * 8; return Math.abs(u - Math.round(u)) < 0.07 ? 0xc9914e : gores[Math.floor(u) % 8]; });
  const ball = build([['body', paper]]);
  const tri = (a, b, c, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c]), 3)); return P(g, col); };
  const T = [0, 0.72, 0], B = [0, -0.72, 0], L = [-0.55, 0.14, 0], R = [0.55, 0.14, 0], C = [0, 0.14, 0.05];
  const sun = [bit(new THREE.CircleGeometry(0.2, 14), 0xffd23a, [0, 0.16, 0.09]),
    ...[-1, 1].map((s) => bit(box(0.09, 0.025, 0.01), 0x2a1a0a, [s * 0.08, 0.2, 0.1], [0, 0, s * 0.25])), bit(torus(0.07, 0.014, 4, 10, Math.PI), 0x2a1a0a, [0, 0.12, 0.1], [0, 0, Math.PI])];
  const kite = [tri(T, L, C, 0xff6b4a), tri(T, C, R, 0x4f9dff), tri(C, L, B, 0x4f9dff), tri(C, B, R, 0xff6b4a), ...sun];
  const bow = (col) => [-1, 1].map((s) => bit(new THREE.ConeGeometry(0.09, 0.19, 4), col, [s * 0.1, 0, 0], [0, 0, s * Math.PI / 2]));
  const b = build([
    ['string', bit(cyl(0.015, 0.015, 1, 3), 0x5a4a3a, [0, 0.5, 0])],
    ['kite', kite, [0, 0, 0]],
    ...Array.from({ length: 5 }, (_, i) => [`b${i}`, bow(gores[i])]),
  ]);
  const st = { x: 0.9, y: 1.4 };
  const Y = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), q = new THREE.Quaternion();
  let loop = 0, was = 0;
  return ride(b, toy({ shine: 20 }), (p, dt, t, rx) => {
    if (rx.combo >= 15 && was < 15) loop = 1;
    was = rx.combo; loop = Math.max(0, loop - dt * 1.2);
    const a = (1 - loop) * TAU, lx = loop > 0 ? Math.sin(a) * 0.7 : 0, ly = loop > 0 ? (1 - Math.cos(a)) * 0.4 : 0;
    const x = spring(st, 'x', 1.0 - rx.turn * 0.7 + 0.12 * Math.sin(t * 2.3), dt, 20, 6) + lx;
    const y = spring(st, 'y', 1.25 + rx.speed * 0.45 + Math.min(0.5, rx.air) + 0.1 * Math.sin(t * 3.1), dt, 20, 6) + ly;
    const k = p.kite;
    k.p.set(x, y, -0.2); k.r.set(-0.2, 0, -0.3 - rx.turn * 0.3 - loop * TAU);
    d.set(x, y - 0.3, -0.2).sub(Y.set(0, 0.5, 0)); Y.set(0, 1, 0);
    const len = d.length();
    p.string.p.set(0, 0.5, 0); p.string.r.setFromQuaternion(q.setFromUnitVectors(Y, d.normalize())); p.string.s.y = len;
    for (let i = 0; i < 5; i++) {
      const n = i + 1, bw = p[`b${i}`];
      bw.p.set(x + 0.16 * n * (0.5 - rx.turn) + Math.sin(t * 8 - n * 1.2) * 0.04 * n, y - 0.66 - 0.17 * n * (1 - rx.speed * 0.45) + Math.sin(t * 7 - n) * 0.05, -0.2);
      bw.r.z = Math.sin(t * 8 - n * 1.2) * 0.6;
    }
  }, { trail: { color: 0xff6b4a, color2: 0x4f9dff, rainbow: true, palette: gores }, snd: { land: ['ui_toggle', 0.7, 0.3] } }, { geometry: ball.geometry, material: toy({ shine: 15 }), face: true });
}

// ---------- Oyuncakçı Yeti (showpiece): a knitted Yeti runs on top of a patchwork ball and juggles a toy more for every combo step ----------
function oyuncakci() {
  const patch = [0xe8505a, 0x3a9ad8, 0xffc83a, 0x5ac878, 0xa878e0];
  const ball = build([['body', [
    P(ico(0.9, 3), (x, y, z) => { const c = [Math.round(x * 2.2), Math.round(y * 2.2), Math.round(z * 2.2)]; return patch[hash(...c) * 5 | 0]; }),
    ...[[1, 0.3, 0.2], [-0.4, 0.9, 0.3], [0.2, -0.2, 1], [-1, -0.1, -0.2], [0.3, -0.9, -0.4], [0.1, 0.4, -1]].flatMap((v) => {
      const d = new THREE.Vector3(...v).normalize(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d));
      return [bit(cyl(0.17, 0.17, 0.08, 10), 0xfff1cf, [d.x * 0.9, d.y * 0.9, d.z * 0.9], [e.x, e.y, e.z])];
    })]]]);
  const FUR = 0xf4f0e6, INK = 0x17345c, SKIN = 0x9fc8e8;
  const limb = (x, y) => bit(new THREE.CapsuleGeometry(0.13, 0.3, 3, 8), FUR, [x, y, 0]);
  const toys = [() => [bit(box(0.24, 0.24, 0.24), 0xe8303a, [0, 0, 0])], () => [bit(ico(0.15, 1), 0x3a9ad8, [0, 0, 0])], () => [bit(new THREE.ConeGeometry(0.14, 0.3, 8), 0xffc83a, [0, 0, 0], [Math.PI, 0, 0])],
    () => [bit(torus(0.13, 0.05, 5, 12), 0x5ac878, [0, 0, 0])], () => [bit(new THREE.OctahedronGeometry(0.17, 0), 0xa878e0, [0, 0, 0])]];
  const b = build([
    ['yeti', null, [0, 0.9, 0]],
    ['lleg', limb(-0.2, 0.95), [-0.2, 1.15, 0], 'yeti'], ['rleg', limb(0.2, 0.95), [0.2, 1.15, 0], 'yeti'],
    ['torso', [bit(ico(0.45, 2), FUR, [0, 1.42, 0], null, [1, 1.08, 0.9]), bit(torus(0.3, 0.09, 6, 16), 0xe8303a, [0, 1.72, 0], [Math.PI / 2, 0, 0]),
      bit(ico(0.36, 2), FUR, [0, 2.0, 0]), bit(ico(0.25, 2), SKIN, [0, 1.96, 0.2], null, [1, 0.85, 0.75]), bit(ico(0.05, 1), INK, [-0.1, 2.02, 0.41]), bit(ico(0.05, 1), INK, [0.1, 2.02, 0.41]),
      bit(torus(0.08, 0.02, 4, 10, Math.PI), INK, [0, 1.93, 0.4], [0, 0, Math.PI]), ...[-1, 1].map((s) => bit(new THREE.ConeGeometry(0.09, 0.24, 6), 0xc9914e, [s * 0.26, 2.3, 0], [0, 0, -s * 0.5]))], [0, 1.2, 0], 'yeti'],
    ['larm', limb(-0.52, 1.5), [-0.4, 1.68, 0], 'yeti'], ['rarm', limb(0.52, 1.5), [0.4, 1.68, 0], 'yeti'],
    ...toys.map((g, i) => [`t${i}`, g()]),
  ]);
  const st = { trip: 0 };
  let was = 0, jug = 0;
  return ride(b, toy({ shine: 15 }), (p, dt, t, rx) => {
    if (rx.hit > was) st.tripV = 11;
    was = rx.hit;
    const trip = spring(st, 'trip', 0, dt, 35, 6), run = (rx.dist * 2.2) % TAU || t * 2, a = 0.35 + rx.speed * 0.7;
    p.yeti.r.x = trip * 0.8; p.yeti.p.y = p.yeti.rest.y + Math.abs(Math.sin(run)) * 0.1 * rx.speed + Math.min(0.3, rx.air * 0.7) - 0.05;
    p.lleg.r.x = Math.sin(run) * a; p.rleg.r.x = -Math.sin(run) * a;
    p.larm.r.set(Math.sin(run) * a * 0.6, 0, -1.1 - 0.3 * Math.sin(t * 5)); p.rarm.r.set(-Math.sin(run) * a * 0.6, 0, 1.1 + 0.3 * Math.sin(t * 5 + Math.PI));
    const n = 1 + Math.min(4, rx.stage);
    jug += dt * (2.6 + rx.combo * 0.06);
    for (let i = 0; i < 5; i++) {
      const u = jug + (i / n) * TAU, x = p[`t${i}`];
      x.s.setScalar(i < n ? 1.15 : 0);
      x.p.set(Math.cos(u) * 0.85, 2.05 + Math.sin(u) * 0.55, 0.15); x.r.set(u, u * 2, 0);
    }
  }, { trail: { color: 0xe8505a, color2: 0x3a9ad8, rainbow: true, palette: patch }, snd: { stage: ['ui_pick', 0.8, 0.5], land: ['impact_soft', 1.4, 0.4] } }, { geometry: ball.geometry, material: toy({ shine: 15 }), face: true });
}

export const BUILD = { topac: topacSkin, yayli_kutu: yayliKutu, ordek, misket, ic_ice: icIce, uctu_uctu: uctuUctu, oyuncakci };
