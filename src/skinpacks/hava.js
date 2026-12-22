// HAVA DURUMU (act bosses): six kinds of weather and the four seasons. Lazy chunk; rows in catalog.js.
import * as THREE from 'three';
import { TAU, P, ico, cyl, box, torus, warp, build, toy, core, ride, spring } from './kit.js';
import { hash, clamp, cone, fib, aim, riser } from './packb.js';

// ---------- Huysuz Bulut: a sulking cloud that darkens with the combo, spits lightning on a hit and rains on landing ----------
function firtinaBulutu() {
  const INK = 0x1d2545;
  const lobes = [[0, 0.3, 0, 0.82], [-0.82, 0.05, 0.05, 0.55], [0.82, 0.05, 0.05, 0.55], [-0.45, 0.78, -0.1, 0.52], [0.4, 0.88, -0.15, 0.58], [-1.2, -0.1, -0.1, 0.34], [1.2, -0.1, -0.1, 0.34], [0.1, 0.0, 0.42, 0.56]];
  const puff = lobes.map(([x, y, z, r]) => P(ico(r, r > 0.5 ? 2 : 1), (a, b) => (b < y - r * 0.35 ? 0x5a6890 : b > y + r * 0.45 ? 0xc4d0ea : 0x93a2c8), [x, y, z]));
  const eye = (s) => [P(ico(0.17, 1), 0xffffff, [s * 0.33, 0.32, 0.95], null, [1, 1, 0.6]), P(ico(0.085, 1), INK, [s * 0.31, 0.29, 1.07])];
  const bolt = (s) => [P(box(0.14, 0.52, 0.08), [0xffe23a, 0.02], [s * 0.1, -0.5, 0.2], [0, 0, 0.55]), P(box(0.34, 0.1, 0.08), [0xffe23a, 0.02], [s * 0.04, -0.66, 0.2]), P(cone(0.11, 0.46, 4), [0xffe23a, 0.02], [-s * 0.04, -0.9, 0.2], [Math.PI, 0, 0.5])];
  const drop = () => [P(ico(0.11, 0), 0x2f8cff, null, null, [0.8, 2, 0.8])];
  const b = build([
    ['cloud', null, [0, 0, 0]],
    ['puff', puff, [0, 0.3, 0], 'cloud'],
    ['eyes', [...eye(-1), ...eye(1), P(torus(0.17, 0.035, 4, 10, Math.PI), INK, [0, -0.06, 1.0])], [0, 0.3, 1], 'cloud'],
    ['bl', P(box(0.42, 0.09, 0.08), INK, [-0.34, 0.54, 1.02]), [-0.34, 0.54, 1.02], 'cloud'],
    ['br', P(box(0.42, 0.09, 0.08), INK, [0.34, 0.54, 1.02]), [0.34, 0.54, 1.02], 'cloud'],
    ['z0', bolt(1), [-0.75, -0.2, 0.2], 'cloud'], ['z1', bolt(-1), [0.75, -0.2, 0.2], 'cloud'],
    ...Array.from({ length: 7 }, (_, i) => [`r${i}`, drop()]),
  ]);
  const material = toy({ glow: 0.9, shine: 20 });
  const st = { m: 0, q: 1 }, hit = riser();
  let flash = 0;
  return ride(b, material, (p, dt, t, rx) => {
    const mood = spring(st, 'm', Math.min(1, rx.combo / 12 + rx.stage * 0.12), dt, 40, 10);
    material.color.setScalar(1 - 0.32 * Math.max(0, mood));
    if (hit(rx.hit) || (rx.combo >= 10 && Math.sin(t * 2.3) > 0.985)) flash = 0.45;
    flash -= dt;
    const on = flash > 0 && Math.sin(flash * 50) > -0.4;
    p.z0.s.setScalar(on ? 1.15 : 0); p.z1.s.setScalar(on && rx.combo >= 10 ? 1.15 : 0);
    const sq = spring(st, 'q', 1 - rx.land * 0.25, dt, 200, 11);
    p.cloud.s.set(2 - sq, sq, 2 - sq);
    p.cloud.p.y = 0.05 * Math.sin(t * 3) + Math.min(0.35, rx.air * 0.7);
    p.cloud.r.z = rx.turn * 0.2;
    p.bl.r.z = 0.22 - mood * 0.7; p.br.r.z = -p.bl.r.z;
    p.bl.p.y = p.bl.rest.y - p.cloud.rest.y - mood * 0.06; p.br.p.y = p.bl.p.y;
    const pour = rx.land > 0.1 || rx.air > 0.1 ? 1 : 0;
    for (let i = 0; i < 7; i++) {
      const u = (t * (1.5 + pour) + i * 0.37) % 1, d = p[`r${i}`];
      d.p.set((hash(i, 1, 1) - 0.5) * 2, -0.3 - u * 0.65 + p.cloud.p.y, (hash(i, 2, 2) - 0.3) * 0.9);
      d.s.setScalar(i < 4 + pour * 3 ? 1 - u * 0.3 : 0);
    }
  }, { trail: { color: 0x2f8cff, color2: 0x8a93b8 }, snd: { land: ['impact_soft', 0.7, 0.45], hit: ['crash_wood', 0.55, 0.3], combo: ['crash_wood', 0.5, 0.35] } });
}

// ---------- Güneşli Yağmur: a sun ball under a rainbow that gains a band for every three in the combo ----------
function gokkusagiYagmuru() {
  const sun = [P(ico(0.9, 3), (x, y, z) => (hash(x * 4 | 0, y * 4 | 0, z * 4 | 0) < 0.3 ? 0xffc21a : 0xffd93a)),
    ...fib(12).map((d) => P(aim(cone(0.17, 0.36, 4), d), 0xff9a1a, [d.x * 0.98, d.y * 0.98, d.z * 0.98]))];
  const ball = build([['body', sun]]);
  const bands = [0xff3b4e, 0xff8a1a, 0xffd21a, 0x2fc45a, 0x2f8cff, 0x8a4ae0];
  const cloud = (s) => [[0, 0, 0.36], [0.3, -0.08, 0.26], [-0.3, -0.08, 0.26], [0.02, 0.22, 0.24]].map(([x, y, r]) => P(ico(r, 1), y < 0 ? 0xdbe6fa : 0xffffff, [s * 1.62 + x, -0.3 + y, -0.3]));
  const b = build([
    ...bands.map((c, i) => [`a${i}`, P(torus(1.86 - i * 0.14, 0.072, 4, 20, Math.PI), c, [0, -0.25, -0.35])]),
    ['cl', cloud(-1), [-1.62, -0.3, -0.3]], ['cr', cloud(1), [1.62, -0.3, -0.3]],
    ...Array.from({ length: 6 }, (_, i) => [`r${i}`, P(ico(0.1, 0), 0x2f8cff, null, null, [0.8, 1.9, 0.8])]),
  ]);
  const st = bands.map(() => ({ s: 0 }));
  let hold = 0, n = 2;
  return ride(b, toy({ shine: 50 }), (p, dt, t, rx) => {
    const want = Math.min(6, 2 + (rx.combo / 3 | 0) + rx.stage);
    if (want >= n) { n = want; hold = 2; } else if ((hold -= dt) < 0) n = want;
    for (let i = 0; i < 6; i++) {
      const x = p[`a${i}`], k = Math.max(0, spring(st[i], 's', i < n ? 1 : 0, dt, 160, 13));
      x.s.set(k, k, k ? 1 : 0); x.r.z = rx.turn * 0.12;
    }
    const jump = rx.air > 0.05 ? 1 : 0;
    p.cl.s.setScalar(1 + rx.land * 0.35 + 0.05 * Math.sin(t * 4)); p.cr.s.setScalar(1 + rx.land * 0.35 + 0.05 * Math.cos(t * 4));
    for (let i = 0; i < 6; i++) {
      const u = (t * 1.8 + i * 0.31) % 1;
      p[`r${i}`].p.set((i < 3 ? -1.62 : 1.62) + ((i % 3) - 1) * 0.2, -0.45 - u * 0.5, -0.25);
      p[`r${i}`].s.setScalar(jump || rx.land > 0.2 ? 1 : 0);
    }
  }, { trail: { color: 0xffd21a, color2: 0x2f8cff, rainbow: true, palette: bands }, snd: { combo: ['ui_pick', 1.4, 0.4], stage: ['ui_pick', 1, 0.35] } }, { geometry: ball.geometry, material: toy({ shine: 30, emissive: 0x2a1a00 }), face: true });
}

// ---------- Sarkıt Topu: ice grows out of the ball while you roll clean and shatters off on a hit ----------
function buzSarkiti() {
  const dirs = fib(30);
  const spikes = (g) => dirs.filter((_, i) => i % 3 === g).map((d, i) => {
    const L = 0.3 + 0.22 * hash(g, i, 1);
    return P(aim(cone(0.13, L, 5), d), (x, y, z) => (Math.hypot(x, y, z) > 0.14 ? 0xffffff : 0x8fd8ff), [d.x * (0.86 + L / 2), d.y * (0.86 + L / 2), d.z * (0.86 + L / 2)]);
  });
  const leaf = [P(ico(0.34, 1), 0xff8a2a, [0, 0, 0], [0.3, 0.4, 0.6], [1, 1.35, 0.35]), P(box(0.05, 0.95, 0.05), 0x8a4a1a, [0, -0.1, 0], [0.3, 0.4, 0.6])];
  const b = build([['leaf', leaf], ['g0', spikes(0)], ['g1', spikes(1)], ['g2', spikes(2)], ['ice', P(ico(0.95, 2), (x, y, z) => [[0x5ac8ff, 0x8fdcff, 0xc4ecff][hash(x * 3 | 0, y * 3 | 0, z * 3 | 0) * 3 | 0], 0.62])]]);
  const burst = { m: 'out', s: 'spark', n: 18, rate: 0, cols: [0xffffff, 0x8fd8ff, 0x3aa8ff], size: 0.5, up: 0.8, sp: 3.6, life: 0.6, R: 1.1, add: 0 };
  const hit = riser();
  let clean = 0.6, shot = 0;
  return core(b, toy({ alpha: true, shine: 150, spec: 0xffffff }), (p, dt, t, mesh, rx) => {
    if (hit(rx.hit)) { clean = 0; shot = 0.2; }
    shot -= dt; burst.rate = shot > 0 ? 90 : 0;
    clean = Math.min(1, clean + dt * (0.04 + rx.speed * 0.09 + rx.stage * 0.02));
    for (let g = 0; g < 3; g++) p[`g${g}`].s.setScalar(0.66 + 0.46 * clamp(clean * 2.2 - g * 0.55, 0, 1) + (rx.air > 0.05 ? 0.07 * Math.abs(Math.sin(t * 18 + g * 2)) : 0));
  }, { rig: [burst], trail: { color: 0x8fdcff, color2: 0xffffff }, snd: { hit: ['crash_glass', 1.6, 0.35], land: ['crash_glass', 2.6, 0.15] } });
}

// ---------- Sis Feneri: a ship's lamp riding a ball of fog; its two beams swing into the turn and lengthen with the combo ----------
function sisFeneri() {
  const BRASS = 0xc9912a, DARK = 0x8a5a14;
  const fog = build([['body', [P(ico(0.8, 3), (x, y, z) => (Math.sin(y * 9 + Math.sin(x * 5) * 1.6) > 0.2 ? 0xf4f7fc : 0xaebbd4)),
    ...fib(9).map((d, i) => P(ico(0.26 + 0.08 * hash(i, 1, 1), 1), i % 2 ? 0xdfe6f4 : 0xc4cee4, [d.x * 0.68, d.y * 0.68, d.z * 0.68]))]]]);
  const lamp = [
    P(cyl(0.5, 0.66, 0.26, 12), BRASS, [0, 0.82, 0]), P(cyl(0.56, 0.5, 0.1, 12), DARK, [0, 1.0, 0]),
    ...[0, 1, 2, 3].map((i) => { const a = Math.PI / 4 + i * Math.PI / 2; return P(cyl(0.04, 0.04, 0.82, 5), DARK, [Math.sin(a) * 0.46, 1.46, Math.cos(a) * 0.46]); }),
    P(cyl(0.54, 0.54, 0.1, 12), DARK, [0, 1.9, 0]), P(cone(0.6, 0.42, 12), BRASS, [0, 2.16, 0]), P(ico(0.1, 1), DARK, [0, 2.42, 0]),
    P(torus(0.3, 0.045, 5, 16, Math.PI), DARK, [0, 2.36, 0]),
  ];
  const beam = (s) => [P(new THREE.CylinderGeometry(0.34, 0.08, 1.15, 8, 1, true), [0xffd96a, 0.02], [s * 0.98, 1.45, 0], [0, 0, -s * Math.PI / 2])];
  const b = build([['lamp', lamp, [0, 0.8, 0]], ['flame', [P(ico(0.3, 1), [0xffb020, 0.02], [0, 1.4, 0], null, [1, 1.4, 1]), P(ico(0.16, 1), [0xfff3b0, 0.02], [0, 1.5, 0.2])], [0, 1.4, 0], 'lamp'],
    ['beams', null, [0, 1.45, 0], 'lamp'], ['bl', beam(-1), [-0.4, 1.45, 0], 'beams'], ['br', beam(1), [0.4, 1.45, 0], 'beams']]);
  const material = toy({ glow: 0.7, shine: 90, spec: 0xffe0a0 });
  const st = { y: 0, z: 0 };
  return ride(b, material, (p, dt, t, rx) => {
    material.userData.glow.value = 0.5 + Math.min(1, rx.combo / 15) * 1.1 + 0.08 * Math.sin(t * 13);
    p.lamp.r.z = spring(st, 'z', rx.turn * 0.22 - rx.hit * 0.3, dt, 60, 5); p.lamp.p.y = p.lamp.rest.y + Math.min(0.3, rx.air * 0.6) - rx.land * 0.1;
    p.flame.s.set(1, 1 + 0.18 * Math.sin(t * 17) + rx.land * 0.3, 1);
    p.beams.r.y = spring(st, 'y', rx.turn * 0.8 + Math.sin(t * 0.9) * 0.25, dt, 40, 8);
    const len = 0.55 + Math.min(1, rx.combo / 15 + rx.stage * 0.15) * 0.55;
    p.bl.s.set(len, 1, 1); p.br.s.set(len, 1, 1);
  }, {
    rig: [{ m: 'rise', s: 'smoke', n: 7, rate: 4, cols: [0xc4cee4, 0xe8eef8], size: 1.1, up: 0.25, sp: 0.6, life: 1.3, add: 0, grow: 1, a: 0.6, R: 0.9 }],
    trail: { color: 0xc4cee4, color2: 0xffd96a }, snd: { stage: ['ui_toggle', 0.5, 0.45], land: ['impact_soft', 0.8, 0.35] },
  }, { geometry: fog.geometry, material: toy({ shine: 5 }), face: true });
}

// ---------- Kutup Işığı: a night globe ringed with peaks, two curtains of northern light that grow with the combo and crown it in the air ----------
function kutupIsigi() {
  const globe = build([['body', [P(ico(0.92, 3), (x, y, z) => (hash(x * 9 | 0, y * 9 | 0, z * 9 | 0) < 0.07 ? 0xfff3a0 : 0x14235a)),
    ...fib(14).map((d, i) => P(aim(cone(0.3, 0.34, 5), d), (x, y, z) => (x * d.x + y * d.y + z * d.z > 0.04 ? 0xffffff : 0x6a8ad8), [d.x, d.y, d.z]))]]]);
  const N = 16, green = [0x12e88a, 0x20d8c0, 0x3a9aff, 0x9a5aff];
  const slat = (i) => {
    const g = new THREE.PlaneGeometry(0.36, 1.25, 1, 4); g.translate(0, 0.625, 0);
    return P(g, (x, y) => (y < 0.31 ? [green[0], 0.95] : y < 0.62 ? [green[i % 3 ? 1 : 0], 0.75] : y < 0.94 ? [green[2], 0.5] : [green[3], 0.28]));
  };
  const b = build(Array.from({ length: N }, (_, i) => [`s${i}`, slat(i)]));
  const material = toy({ alpha: true, shine: 5, emissive: 0x103828 });
  material.side = THREE.DoubleSide;
  const st = { h: 0.55, c: 0 };
  let phase = 0;
  return ride(b, material, (p, dt, t, rx) => {
    const h = spring(st, 'h', 0.6 + Math.min(1, rx.combo / 16 + rx.stage * 0.14) * 0.75, dt, 50, 9);
    const crown = clamp(spring(st, 'c', rx.air > 0.02 ? 1 : 0, dt, 90, 11), 0, 1);
    phase += dt * (2 + rx.speed * 5 + rx.grow * 8);
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1) - 0.5, th = u * (3.9 + crown * (TAU - 3.9 - TAU / N)) + rx.turn * 0.25;
      const R = 1.45 - crown * 0.75 + Math.sin(phase + i * 0.9) * 0.1, x = p[`s${i}`];
      x.p.set(Math.sin(th) * R, -0.55 + crown * 1.15, -Math.cos(th) * R);
      x.r.y = -th; x.s.set(1 - crown * 0.3, Math.max(0.1, h * (1 + 0.28 * Math.sin(phase * 1.3 + i * 0.7)) * (1 - crown * 0.3)), 1);
    }
  }, { trail: { color: 0x12e88a, color2: 0x9a5aff, glow: true }, snd: { combo: ['ui_pick', 2, 0.3], stage: ['ui_pick', 1.7, 0.25] } }, { geometry: globe.geometry, material: toy({ shine: 80, spec: 0x6a8ad8 }), face: true });
}

// ---------- Cep Hortumu: a spinning funnel that carries off six things, one more at every size step ----------
function hortum() {
  const rings = Array.from({ length: 8 }, (_, i) => {
    const r = 0.26 + i * 0.135, y = -0.88 + i * 0.3;
    return [`o${i}`, [P(torus(r, 0.11, 4, 14, TAU * 0.8), i % 2 ? 0x8fa6d0 : 0x566c9e, [0, y, 0], [Math.PI / 2, 0, 0]), P(torus(r * 0.82, 0.05, 3, 10, TAU * 0.45), 0xe6eefc, [0, y + 0.13, 0], [Math.PI / 2, 0, 0], 1)], [0, y, 0]];
  });
  const things = [
    [P(cone(0.24, 0.3, 6), 0x2f9a4a, [0, 0.12, 0]), P(cone(0.3, 0.3, 6), 0x237a3a, [0, -0.06, 0]), P(cyl(0.06, 0.06, 0.16, 5), 0x7a4a22, [0, -0.28, 0])],
    [P(cyl(0.22, 0.22, 0.32, 8), 0x1d2230, [0, 0.08, 0]), P(cyl(0.36, 0.36, 0.06, 10), 0x1d2230, [0, -0.1, 0]), P(cyl(0.23, 0.23, 0.08, 8), 0xe8303a, [0, -0.02, 0])],
    [P(box(0.56, 0.36, 0.06), 0xfff1d6), P(cone(0.2, 0.2, 3), 0xd9b98a, [0, 0.07, 0.04], [Math.PI, 0, 0], [1.45, 1, 0.2]), P(ico(0.07, 1), 0xd8343a, [0, -0.02, 0.08])],
    [P(box(0.32, 0.4, 0.32), 0xc2503a), P(box(0.42, 0.1, 0.42), 0x5a6478, [0, 0.24, 0])],
    [...[[0, 0, 0.26], [-0.2, 0.03, 0.18], [0.2, 0.03, 0.18], [0, 0.18, 0.18]].map(([x, y, r]) => P(ico(r, 0), 0xffffff, [x, y, 0])), P(ico(0.13, 0), 0x2a2230, [0.3, -0.04, 0.08]), P(box(0.3, 0.16, 0.06), 0x2a2230, [0, -0.28, 0])],
    [P(box(0.6, 0.12, 0.3), 0xc98a5a, [0, -0.08, 0]), P(torus(0.16, 0.08, 5, 10, Math.PI), 0xd8485e, [0.12, 0, 0], [0, Math.PI / 2, 0]), P(ico(0.1, 1), 0xfff1cf, [0.12, 0.2, 0])],
  ];
  const b = build([...rings, ...things.map((g, i) => [`t${i}`, g])]);
  let spin = 0;
  const st = { b: 0 };
  return ride(b, toy({ shine: 30 }), (p, dt, t, rx) => {
    spin += dt * (4 + rx.speed * 9 + rx.combo * 0.2);
    const bend = spring(st, 'b', -rx.turn, dt, 30, 5), thin = 1 - Math.min(0.3, rx.air * 0.6), tall = 1 + Math.min(0.22, rx.air * 0.5) - rx.land * 0.22 + rx.stage * 0.035;
    for (let i = 0; i < 8; i++) {
      const x = p[`o${i}`], u = i / 7, y = x.rest.y;
      x.r.y = spin * (1.3 - u * 0.5) + i;
      x.p.set(bend * u * u * 0.75 + Math.sin(t * 5 + i * 0.8) * 0.07 * u, -1 + (y + 1) * tall, Math.cos(t * 4 + i) * 0.05 * u);
      x.s.set(thin, 1, thin);
    }
    const line = rx.combo >= 15;
    for (let i = 0; i < 6; i++) {
      const x = p[`t${i}`], a = spin * 0.45 + (line ? i * 0.55 : i * 2.4), u = line ? 0.62 : 0.2 + ((i * 0.37) % 0.8), r = (0.55 + u * 1.0) * thin;
      x.p.set(Math.sin(a) * r + bend * u * u * 0.75, -0.75 + u * 2.3 * tall, Math.cos(a) * r);
      x.r.set(Math.sin(t * 2 + i) * 0.4, a, Math.cos(t * 3 + i) * 0.3);
      x.s.setScalar(i < 3 + Math.min(3, rx.stage) ? 1.45 : 0);
    }
  }, {
    trail: { color: 0x8fa6d0, color2: 0xffffff },
    rig: [{ m: 'sink', s: 'dot', n: 16, rate: 12, cols: [0x8fa6d0, 0xc4d0ea, 0xffffff], size: 0.24, R: 2, tilt: 0.12, spd: 4, life: 0.8, add: 0 }],
    snd: { stage: ['snow_crunch', 1.8, 0.4], land: ['impact_soft', 1.2, 0.35] },
  });
}

// ---------- Dört Mevsim (showpiece): a ball of four seasons with a tree for each on top; a big combo grows them into one ----------
function dortMevsim() {
  const SEASON = [[0xff9fc4, 0xffd4e4], [0x4cc24a, 0x8fe06a], [0xf07a18, 0xc8401a], [0xf6fbff, 0xbfe0ff]];
  const ball = build([['body', P(ico(0.95, 3), (x, y, z) => SEASON[((Math.atan2(z, y) / TAU + 1) * 4 | 0) % 4][hash(x * 6 | 0, y * 6 | 0, z * 6 | 0) < 0.25 ? 1 : 0])]]);
  const trunk = (h) => P(cyl(0.06, 0.1, h, 5), 0x7a4a22, [0, h / 2, 0]);
  const tree = (s) => {
    const [a, c] = SEASON[s];
    if (s === 3) return [trunk(0.25), ...[0, 1, 2].map((i) => P(cone(0.38 - i * 0.09, 0.34, 7), 0x2f8a6a, [0, 0.36 + i * 0.22, 0])), P(cone(0.14, 0.18, 7), 0xffffff, [0, 0.92, 0])];
    return [trunk(0.5), ...[[0, 0.68, 0, 0.3], [-0.2, 0.55, 0.05, 0.2], [0.2, 0.56, -0.05, 0.2], [0, 0.92, 0, 0.18]].map(([x, y, z, r], i) => P(ico(r, 1), i % 2 ? c : a, [x, y, z])),
      ...(s === 1 ? [0, 1, 2].map((i) => P(ico(0.075, 0), 0xe8303a, [Math.sin(i * 2.2) * 0.27, 0.66 + 0.1 * (i - 1), Math.cos(i * 2.2) * 0.27])) : [])];
  };
  const big = [P(cyl(0.14, 0.22, 0.8, 7), 0x7a4a22, [0, 0.4, 0]), ...SEASON.map(([a], i) => { const th = i * Math.PI / 2 + Math.PI / 4; return P(ico(0.52, 1), a, [Math.sin(th) * 0.38, 1.1, Math.cos(th) * 0.38]); }), P(ico(0.4, 1), 0xff9fc4, [0, 1.56, 0])];
  const b = build([...[0, 1, 2, 3].map((s) => [`t${s}`, tree(s)]), ['big', big, [0, 0, 0]]]);
  const st = { g: 0 };
  return ride(b, toy({ shine: 15 }), (p, dt, t, rx) => {
    const g = clamp(spring(st, 'g', rx.combo >= 10 || rx.stage >= 4 ? 1 : 0, dt, 70, 10), 0, 1.1);
    const turn = rx.dist * 0.45 + t * 0.35;
    for (let s = 0; s < 4; s++) {
      const a = turn + s * Math.PI / 2, x = p[`t${s}`], r = 0.6 * (1 - g);
      x.p.set(Math.sin(a) * r, 0.78 + Math.min(0.35, rx.air * 0.7) * (1 + 0.3 * s), Math.cos(a) * r);
      x.r.set(Math.cos(a) * 0.4 * (1 - g), 0, -Math.sin(a) * 0.4 * (1 - g) + rx.turn * 0.15);
      x.s.setScalar(Math.max(0, 1.05 - g) * (1 + rx.land * 0.2));
    }
    p.big.p.set(0, 0.72 + Math.min(0.3, rx.air * 0.6), 0); p.big.r.set(0, turn * 0.5, rx.turn * 0.12); p.big.s.set(g, g * (1 - rx.land * 0.18), g);
  }, {
    trail: { color: 0xff9fc4, color2: 0xf07a18, rainbow: true, palette: SEASON.map((s) => s[0]) },
    rig: [{ m: 'fall', s: 'petal', n: 10, rate: 6, cols: [0xff9fc4, 0x4cc24a, 0xf07a18, 0x8fc8ff], size: 0.34, up: -0.8, sp: 1.1, life: 1.4, add: 0, spin: 1 }],
    snd: { stage: ['ui_pick', 0.8, 0.5], land: ['impact_soft', 1.4, 0.4] },
  }, { geometry: ball.geometry, material: toy({ shine: 20 }), face: true });
}

export const BUILD = { firtina_bulutu: firtinaBulutu, gokkusagi_yagmuru: gokkusagiYagmuru, buz_sarkiti: buzSarkiti, sis_feneri: sisFeneri, kutup_isigi: kutupIsigi, hortum, dort_mevsim: dortMevsim };
