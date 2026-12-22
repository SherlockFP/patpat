// EV HALİ (village houses): six things from home and the warm little house. Lazy chunk; rows in catalog.js.
import * as THREE from 'three';
import { TAU, P, ico, cyl, box, torus, lathe, build, toy, core, ride, spring, loadModels } from './kit.js';
import { hash, clamp, cone, disc, fib, aim, wheel, part, riser } from './packb.js';

export const load = () => loadModels(['caydanlik', 'terlik']);

// the loose end: side to side by distance behind the ball, curling at the tip
const wave = (k, phase, curl) => Math.sin(k * 2.6 - phase) * 0.34 * Math.min(1, k) + curl * k * k * 0.16 + (k > 2.4 ? Math.sin((k - 2.4) * 5) * 0.3 : 0);

// ---------- Kaçak Yumak: a ball of wool with two needles that knit a scarf from the combo; its loose end snakes along the snow ----------
function yumak() {
  const strands = fib(9).map((d, i) => P(aim(torus(0.91, 0.085, 4, 20).rotateX(Math.PI / 2), d), i % 3 === 1 ? 0xffb3c4 : i % 3 ? 0xff6b8a : 0xd92a5a));
  const ball = build([['body', [P(ico(0.88, 2), 0xe8486a), ...strands]]]);
  const needle = (s) => [P(cyl(0.065, 0.065, 2.5, 5), 0xf2c46a, [0, 0, 0], [0, 0, s * 0.86]), P(ico(0.19, 1), 0x2f9ae8, [-s * 0.95, 0.82, 0])];
  const stripes = [0x2f9ae8, 0xfff1cf, 0xffc400, 0x35c46a, 0x9a5ae0];
  const N = 12;
  const b = build([
    ['n0', needle(1), [0, 1.5, 0.3]], ['n1', needle(-1), [0, 1.5, 0.15]],
    ['scarf', null, [0, 1.5, 0.3]],
    ...stripes.map((c, i) => [`s${i}`, P(box(0.62, 0.17, 0.09), c, [0, 1.36 - i * 0.175, 0.82 + i * 0.06]), [0, 1.36 - i * 0.175, 0.82 + i * 0.06], 'scarf']),
    ...Array.from({ length: N }, (_, i) => [`t${i}`, P(box(0.15, 0.13, 0.34), i % 4 < 2 ? 0xe8486a : 0xff8aa4)]),
  ]);
  let phase = 0;
  const st = { q: 0 };
  return ride(b, toy({ shine: 10 }), (p, dt, t, rx) => {
    phase += dt * (2 + rx.speed * 9);
    const knit = Math.sin(t * (6 + rx.combo * 0.4)) * (0.04 + Math.min(0.14, rx.combo * 0.008)), lift = Math.min(0.5, rx.air * 0.9);
    p.n0.r.z = knit; p.n1.r.z = -knit;
    p.n0.p.y = p.n0.rest.y + lift; p.n1.p.y = p.n1.rest.y + lift;
    const n = Math.min(5, 1 + (rx.combo / 4 | 0) + (rx.stage > 1 ? rx.stage - 1 : 0));
    for (let i = 0; i < 5; i++) { p[`s${i}`].s.setScalar(i < n ? 1 : 0); p[`s${i}`].p.x = p[`s${i}`].rest.x - p.scarf.rest.x + Math.sin(t * 5 - i * 0.7) * 0.03 * i; }
    p.scarf.p.y = p.scarf.rest.y + lift;
    const curl = spring(st, 'q', rx.turn, dt, 30, 6);
    for (let i = 0; i < N; i++) {
      const u = i * 0.27, x = p[`t${i}`];
      x.p.set(wave(u, phase, curl), -0.91 + Math.max(0, 0.35 - u * 0.5), 0.75 + u); x.r.y = Math.atan2(wave(u + 0.15, phase, curl) - wave(u - 0.15, phase, curl), 0.3);
    }
  }, { trail: { color: 0xff8aa4, color2: 0xfff1cf }, snd: { land: ['impact_soft', 1.8, 0.35], stage: ['ui_toggle', 1.3, 0.4] } }, { geometry: ball.geometry, material: toy({ shine: 10 }), face: true });
}

// ---------- Çifte Demlik: stacked enamel pots on a glowing stove ring; the lid rattles, steam puffs, a full combo whistles rings ----------
function caydanlik() {
  const S = 1.04, at = [0, -0.42, 0], M = (n, stand) => part('caydanlik', n, S, at, stand);
  const base = M('base', () => P(lathe([[0.01, 0], [0.9, 0.05], [1, 0.5], [0.7, 1.15], [0.01, 1.3]], 16), 0x2f6fd6, at));
  const top = M('top', () => P(lathe([[0.5, 1.15], [0.6, 1.5], [0.4, 1.97]], 14), 0x2f6fd6, at));
  const lid = M('lid', () => P(cone(0.5, 0.45, 12), 0xfff1cf, [0, at[1] + 2.2, 0]));
  const ring = [P(torus(0.56, 0.2, 5, 14), 0x30343c, [0, -0.72, 0], [Math.PI / 2, 0, 0]), P(torus(0.56, 0.08, 4, 18), [0xff5a2a, 0.02], [0, -0.53, 0], [Math.PI / 2, 0, 0]), P(torus(0.3, 0.07, 4, 14), [0xff9a2a, 0.02], [0, -0.55, 0], [Math.PI / 2, 0, 0]),
    P(cyl(0.3, 0.36, 0.3, 10), 0x30343c, [0, -0.84, 0])];
  const puff = () => [P(ico(0.2, 0), 0xffffff)];
  const TURN = -1.1;   // the spout in profile, not end-on
  const b = build([
    ['ring', ring], ['pot', null, at],
    ['base', base.geo, base.pivot, 'pot'], ['top', top.geo, top.pivot, 'pot'], ['lid', lid.geo, lid.pivot, 'top'],
    ...[0, 1, 2, 3, 4].map((i) => [`p${i}`, puff()]),
    ['w', P(torus(0.6, 0.075, 4, 24), 0xffffff, null, [Math.PI / 2, 0, 0]), [0, 0, 0]],
  ]);
  const material = toy({ glow: 0.7, shine: 100, spec: 0x99aacc });
  const st = { h: 0, l: 0 };
  let wasLand = 0;
  return ride(b, material, (p, dt, t, rx) => {
    const boil = Math.min(1, 0.25 + rx.speed + rx.combo * 0.03);
    material.userData.glow.value = 0.4 + boil * 0.9;
    if (rx.land > wasLand) st.hV = 4;
    wasLand = rx.land;
    const lift = Math.min(0.3, rx.air * 0.7);
    p.pot.p.y = p.pot.rest.y + lift + Math.max(0, Math.sin(t * 31)) * 0.02 * boil;
    p.pot.r.y = TURN;
    p.pot.r.z = spring(st, 'l', rx.turn * 0.16 + rx.hit * 0.3 * Math.sin(t * 18), dt, 80, 7);
    p.top.p.y = p.top.rest.y - p.pot.rest.y + Math.abs(spring(st, 'h', 0, dt, 180, 8));
    p.lid.p.y = p.lid.rest.y - p.top.rest.y + Math.abs(Math.sin(t * 26)) * 0.1 * boil + lift * 0.6; p.lid.r.z = Math.sin(t * 22) * 0.12 * boil;
    for (let i = 0; i < 5; i++) {
      const u = (t * (0.8 + boil) + i / 5) % 1, x = p[`p${i}`];
      const out = 1.6 + u * 0.3;
      x.p.set(Math.sin(TURN) * out + Math.sin(i * 3 + t) * 0.16 * u, at[1] + 1.05 + u * 1.5 + lift, Math.cos(TURN) * out); x.s.setScalar((0.35 + u * 1.1) * boil * (u > 0.85 ? (1 - u) * 6 : 1));
    }
    const u = (t * 1.6) % 1, full = rx.combo >= 10 || rx.stage >= 4;
    p.w.p.set(0, at[1] + 2.6 + u * 0.7 + lift, 0); p.w.s.setScalar(full ? (0.3 + u) * (u > 0.8 ? (1 - u) * 5 : 1) : 0);
  }, { trail: { color: 0xffffff, color2: 0x8fb8ff }, snd: { land: ['crash_glass', 2.1, 0.18], combo: ['ui_pick', 2.6, 0.45] } });
}

// ---------- Çamaşır Günü: a washing machine on a roller, clothes tumbling behind the porthole; folded laundry piles up on top ----------
function camasir() {
  const WHITE = 0xffffff, DARK = 0x24406e, COLS = [0xff5a5a, 0xffc400, 0x2fb8f0, 0x4fd06a, 0x9a5ae0];
  const body = new THREE.BoxGeometry(1.8, 1.62, 1.3).toNonIndexed();
  const shell = [P(body, (x, y, z) => (y > 0.7 ? 0x8fe0d8 : Math.abs(z) > 0.6 ? 0x4cc8c0 : 0x2f9aa0), [0, 0.2, 0]), P(box(1.86, 0.36, 1.36), 0x2a62c8, [0, 0.86, 0]),
    P(disc(0.14, 12), 0xffc400, [-0.55, 0.86, 0.695]), P(disc(0.09, 10), 0xff5a5a, [0.35, 0.86, 0.695]), P(disc(0.09, 10), 0x4fd06a, [0.62, 0.86, 0.695]),
    P(disc(0.6, 24), DARK, [0, 0.08, 0.66]), P(torus(0.6, 0.11, 6, 24), 0x8fa3b8, [0, 0.08, 0.68])];
  const cloth = (i) => [P(ico(0.17, 1), COLS[i], null, null, [1.25, 0.85, 0.5]), P(box(0.12, 0.26, 0.08), COLS[i], [0.12, -0.08, 0], [0, 0, 0.5])];
  const stack = (i) => [P(box(1.1 - i * 0.14, 0.2, 0.8), COLS[(i + 2) % 5], [0, 1.15 + i * 0.21, 0]), P(box(1.12 - i * 0.14, 0.04, 0.82), WHITE, [0, 1.15 + i * 0.21, 0])];
  const b = build([
    wheel(0.36, 0x2f6fd6, 0xffffff),
    ['tub', null, [0, -0.3, 0]],
    ['shell', shell, [0, -0.3, 0], 'tub'],
    ...COLS.map((_, i) => [`c${i}`, cloth(i), [0, 0, 0], 'tub']),
    ['gloss', P(torus(0.42, 0.035, 3, 10, 1.3), 0xffffff, [0, 0.08, 0.86], [0, 0, 1.3]), [0, 0.08, 0.86], 'tub'],
    ...[0, 1, 2, 3].map((i) => [`s${i}`, stack(i), [0, 1.05 + i * 0.21, 0], 'tub']),
    ['sock', [P(box(0.18, 0.36, 0.1), 0xff5a5a), P(box(0.3, 0.16, 0.1), 0xff5a5a, [0.07, -0.2, 0]), P(box(0.19, 0.08, 0.11), WHITE, [0, 0.19, 0])]],
  ]);
  const st = { z: 0, q: 1 };
  let drum = 0, spin = 0;
  return ride(b, toy({ shine: 60 }), (p, dt, t, rx) => {
    p.wheel.r.x = (rx.dist / 0.36) % TAU;
    spin = Math.max(spin - dt * 4, rx.speed * 9 + 1.2 + rx.combo * 0.12);   // (keeps turning a moment after a stop)
    drum += dt * spin;
    const sq = spring(st, 'q', 1 - rx.land * 0.22, dt, 240, 12);
    p.tub.s.set(2 - sq, sq, 2 - sq);
    p.tub.r.z = spring(st, 'z', rx.turn * 0.14, dt, 70, 6) + Math.sin(t * 34) * 0.012 * (rx.speed + rx.combo * 0.03);
    p.tub.p.y = p.tub.rest.y + Math.min(0.35, rx.air * 0.8);
    for (let i = 0; i < 5; i++) { const a = drum + (i / 5) * TAU, x = p[`c${i}`]; x.p.set(Math.cos(a) * 0.32, 0.38 + Math.sin(a) * 0.32, 0.74 + 0.01 * i); x.r.z = a * 1.7; }
    for (let i = 0; i < 4; i++) p[`s${i}`].s.setScalar(i < rx.stage ? 1 : 0);
    const out = Math.sin(clamp(rx.hit, 0, 1) * Math.PI);
    p.sock.s.setScalar(out > 0.05 ? 1.3 : 0); p.sock.p.set(0.3 + out * 1.1, 0.2 + out * 0.9, 0.9); p.sock.r.z = t * 9;
  }, {
    trail: { color: 0xffffff, color2: 0x8fd8ff },
    rig: [{ m: 'rise', s: 'bubble', n: 10, rate: 6, cols: [0xffffff, 0x3fa8ff], size: 0.36, up: 1.1, sp: 1.1, life: 1, add: 0, R: 1 }],
    snd: { land: ['impact_soft', 0.8, 0.45] },
  });
}

// ---------- Uçan Terlik: a slipper circles a knitted sock ball, dives round to the front to slap at combo steps and flaps in jumps ----------
function terlik() {
  const sock = build([['body', P(ico(0.92, 3), (x, y) => (Math.abs(Math.abs(y) - 0.48) < 0.1 || Math.abs(y) < 0.08 ? 0xfff1cf : hash(x * 8 | 0, y * 8 | 0, 3) < 0.4 ? 0x6a3f9a : 0x8a5ac0))]]);
  const S = 0.9, at = [0, -0.55, 0];
  const sole = part('terlik', 'sole', S, at, () => P(box(0.8, 0.22, 1.45), 0xc98a5a, at)), strap = part('terlik', 'strap', S, at, () => P(torus(0.36, 0.14, 6, 12, Math.PI), 0xd8485e, [0, at[1] + 0.3, 0.2]));
  const star = [0, 1, 2].map((i) => P(box(0.62, 0.13, 0.08), 0xffd21a, [0, 0, 0], [0, 0, i * TAU / 6]));
  const b = build([['slip', [sole.geo, strap.geo], [0, 0, 0]], ['star', star]]);
  const st = { q: 1 };
  const bang = riser();
  let slap = 0, spin = 0.8, level = 0;
  return ride(b, toy({ shine: 25 }), (p, dt, t, rx) => {
    const lv = (rx.combo / 5 | 0) + rx.stage;
    if (bang(rx.hit) || lv > level) slap = 0.6;
    level = lv; slap = Math.max(0, slap - dt);
    spin += dt * (1.8 + rx.speed * 1.6);
    const x = p.slip, k = slap > 0 ? Math.sin(clamp((0.6 - slap) / 0.6, 0, 1) * Math.PI) : 0, fly = clamp(rx.air * 4, 0, 1);
    const a = (spin % TAU) * (1 - k) * (1 - fly);
    x.p.set(Math.sin(a) * 1.55 * (1 - k), 0.35 + Math.sin(spin * 2) * 0.2 + fly * 0.9 - k * 0.2, Math.cos(a) * 1.5 * (1 - k) + k * 1.45);
    // (stood on its heel, sole facing out; flat and flapping in the air)
    x.r.set(-1.15 * (1 - fly) + k * -0.4 + fly * Math.sin(t * 24) * 0.5, a * (1 - fly), fly * Math.sin(t * 24) * 0.25, 'YXZ');
    const sq = spring(st, 'q', k > 0.9 ? 1.35 : 1, dt, 300, 13);
    x.s.set(1.1 * sq, 1.1 * (2 - sq), 1.1 * sq);
    p.star.p.set(0.75, 0.9, 1.5); p.star.s.setScalar(k > 0.75 ? 1.3 : 0); p.star.r.z = t * 3;
  }, { trail: { color: 0xd8485e, color2: 0xfff1cf }, snd: { combo: ['impact_soft', 1.9, 0.5], hit: ['impact_soft', 1.6, 0.5], stage: ['impact_soft', 2, 0.4] } }, { geometry: sock.geometry, material: toy({ shine: 8 }), face: true });
}

// ---------- Düdüklü: a pressure cooker that swells and rattles with the combo, then lets its red valve pop ----------
function duduklu() {
  const STEEL = 0xaebbcd, BLACK = 0x252a36;
  const pot = [P(lathe([[0.01, -0.66], [0.82, -0.62], [1.0, -0.4], [1.01, -0.29], [1.02, -0.01], [1.04, 0.35], [1.0, 0.5]], 20), (x, y) => (Math.abs(y + 0.15) < 0.14 ? 0xd8343a : STEEL)),
    P(lathe([[1.08, 0.5], [1.08, 0.64], [0.8, 0.86], [0.35, 0.99], [0.01, 1.02]], 20), (x, y) => (y < 0.65 ? 0x5a6678 : 0xd5deea)),
    ...[-1, 1].flatMap((s) => [P(box(0.62, 0.2, 0.34), BLACK, [s * 1.3, 0.42, 0]), P(box(0.62, 0.11, 0.36), BLACK, [s * 1.3, 0.62, 0])]),
    ...Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8; return P(ico(0.07, 0), 0xd08a4a, [Math.sin(a) * 1.08, 0.57, Math.cos(a) * 1.08]); })];
  const valve = [P(cyl(0.09, 0.11, 0.24, 8), 0x8fa3b8, [0, 1.12, 0]), P(cyl(0.24, 0.3, 0.3, 10), 0xe52a2a, [0, 1.36, 0]), P(cyl(0.12, 0.24, 0.14, 10), 0xe52a2a, [0, 1.57, 0]), P(box(0.62, 0.1, 0.12), BLACK, [0, 1.36, 0])];
  const b = build([
    wheel(0.4, 0xd8343a, 0xfff1cf),
    ['pot', null, [0, -0.28, 0]],
    ['body', pot.map((g) => g.translate(0, 0.38, 0)), [0, -0.28, 0], 'pot'],
    ['valve', valve.map((g) => g.translate(0, 0.38, 0)), [0, 1.4, 0], 'pot'],
    ...[0, 1, 2, 3, 4, 5].map((i) => [`p${i}`, P(ico(0.22, 1), 0xffffff)]),
  ]);
  const st = { z: 0, v: 0, q: 1 };
  let spin = 0, pop = 0, was = 0;
  return ride(b, toy({ shine: 110, spec: 0xffffff }), (p, dt, t, rx) => {
    p.wheel.r.x = (rx.dist / 0.4) % TAU;
    const pr = Math.min(1, rx.combo / 15 + rx.stage * 0.18);
    if (was - rx.combo >= 5) { pop = 0.8; st.vV = 9; }
    was = rx.combo; pop = Math.max(0, pop - dt);
    spin += dt * (1 + pr * 22);
    const shake = pr > 0.3 ? Math.sin(t * 46) * 0.03 * pr : 0, sq = spring(st, 'q', 1 - rx.land * 0.2, dt, 240, 12);
    p.pot.s.set((2 - sq) * (1 + pr * 0.1 + shake), sq, (2 - sq) * (1 + pr * 0.1 - shake));
    p.pot.r.z = spring(st, 'z', rx.turn * 0.14 - rx.hit * 0.25, dt, 70, 6);
    p.pot.p.y = p.pot.rest.y + Math.min(0.35, rx.air * 0.8);
    p.valve.r.y = spin; p.valve.p.y = p.valve.rest.y - p.pot.rest.y + Math.max(0, spring(st, 'v', 0, dt, 60, 5)) + Math.min(0.3, rx.air * 0.5);
    const jet = pop > 0 ? 1 : pr > 0.55 ? 0.7 : rx.speed * 0.45;
    for (let i = 0; i < 6; i++) {
      const u = (t * (1.3 + pr) + i / 6) % 1, x = p[`p${i}`];
      x.p.set(Math.sin(i * 2.1) * u * (pop > 0 ? 1 : 0.25), 1.55 + u * 1.1, Math.cos(i * 2.1) * u * (pop > 0 ? 0.7 : 0.2));
      x.s.setScalar(jet * (0.3 + u * 1.2) * (u > 0.8 ? (1 - u) * 5 : 1));
    }
  }, { trail: { color: 0xffffff, color2: 0xe52a2a }, snd: { land: ['crash_wood', 2.4, 0.25], combo: ['ui_pick', 2.4, 0.4] } });
}

// ---------- Kayıp Mektuplar: a ball of letters that flap open in a wave on landing and stand further out as it grows ----------
function posta() {
  const dirs = fib(22), Z = new THREE.Vector3(0, 0, 1);
  const STAMP = [0x2f9ae8, 0x35c46a, 0xffc400, 0x9a5ae0];
  const envelope = (d, i) => {
    const air = i % 2 ? 0xe52a2a : 0x2a62d8;
    const g = [P(box(0.62, 0.42, 0.04), 0xfff4dc), P(box(0.62, 0.065, 0.05), air, [0, 0.18, 0]), P(box(0.62, 0.065, 0.05), air, [0, -0.18, 0]),
      P(cone(0.21, 0.2, 3), 0xe6c690, [0, 0.07, 0.03], [Math.PI, 0, 0], [1.4, 1, 0.12]),
      i % 3 ? P(ico(0.075, 0), 0xc2203a, [0, -0.04, 0.06]) : P(box(0.15, 0.17, 0.02), STAMP[i % 4], [0.2, 0.06, 0.04])];
    const q = new THREE.Quaternion().setFromUnitVectors(Z, d), roll = new THREE.Quaternion().setFromAxisAngle(d, i * 1.7);
    return g.map((x) => x.scale(1.3, 1.3, 1).applyQuaternion(q).applyQuaternion(roll).translate(d.x * 0.93, d.y * 0.93, d.z * 0.93));
  };
  const b = build([['body', P(ico(0.9, 2), 0xd9a860)], ...dirs.map((d, i) => [`e${i}`, envelope(d, i)])]);
  const st = { s: 0 };
  let wave = 1;
  return core(b, toy({ shine: 15 }), (p, dt, t, mesh, rx) => {
    if (rx.land > 0.9) wave = 0;
    wave = Math.min(1, wave + dt * 1.6);
    const grow = spring(st, 's', rx.stage * 0.045 + rx.grow * 0.12, dt, 120, 9);
    for (let i = 0; i < 22; i++) {
      const d = dirs[i], front = Math.max(0, 1 - Math.abs((1 - d.y) / 2 - wave) * 4) * (wave < 1 ? 1 : 0);
      const lift = front * 0.32 + grow * (0.5 + hash(i, 1, 1)) + (rx.air > 0.05 ? 0.1 + 0.06 * Math.sin(t * 16 + i) : 0) + rx.hit * 0.3 * hash(i, 2, 2);
      p[`e${i}`].p.set(d.x * lift, d.y * lift, d.z * lift);
    }
  }, {
    trail: { color: 0xfff4dc, color2: 0xe52a2a },
    rig: [{ m: 'out', s: 'petal', n: 7, rate: 3, cols: [0xfff4dc, 0xffffff, 0xffd8a0], size: 0.34, up: 0.6, sp: 1.3, life: 0.8, add: 0, spin: 1, R: 1.1 }],
    snd: { land: ['ui_toggle', 1.4, 0.35], stage: ['ui_toggle', 1.7, 0.4] },
  });
}

// ---------- Sıcak Yuva (showpiece): a little village house on a patchwork ball: lit windows, chimney smoke, a cat at the door, a floor per size step ----------
function sicakYuva() {
  const patch = [0xe8505a, 0x3a9ad8, 0xffc83a, 0x5ac878, 0xfff1cf];
  const quilt = build([['body', P(ico(0.9, 3), (x, y, z) => patch[hash(Math.round(x * 2.2), Math.round(y * 2.2), Math.round(z * 2.2)) * 5 | 0])]]);
  const floor = (w, y, col, front = false) => [P(box(w, 0.6, w * 0.82), col, [0, y, 0]), P(box(w + 0.08, 0.08, w * 0.82 + 0.08), 0x7a4a22, [0, y + 0.31, 0]),
    ...(front ? [-1, 1] : [-1, 0, 1]).map((s) => P(box(0.22, 0.26, 0.04), 0x24406e, [s * w * 0.3, y + 0.02, w * 0.41 + 0.01]))];
  const light = (w, y, front = false) => (front ? [-1, 1] : [-1, 0, 1]).map((s) => [P(box(0.19, 0.22, 0.03), [0xffd23a, 0.02], [s * w * 0.3, y + 0.02, w * 0.41 + 0.035]), P(box(0.03, 0.22, 0.02), 0x7a4a22, [s * w * 0.3, y + 0.02, w * 0.41 + 0.06])]).flat();
  const roof = new THREE.CylinderGeometry(0.82, 0.82, 1.62, 3, 1).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2);
  const cat = [P(ico(0.19, 1), 0x3a3240, [0, 0.98, 0.52]), P(cone(0.07, 0.14, 4), 0x3a3240, [-0.11, 1.17, 0.52]), P(cone(0.07, 0.14, 4), 0x3a3240, [0.11, 1.17, 0.52]),
    P(ico(0.04, 0), 0x9dff5a, [-0.07, 1.01, 0.7]), P(ico(0.04, 0), 0x9dff5a, [0.07, 1.01, 0.7])];
  const b = build([
    ['house', null, [0, 0.75, 0]],
    ['f0', [...floor(1.34, 1.08, 0xe8a060, true), P(box(0.34, 0.46, 0.03), 0x1d1420, [0, 1.01, 0.56])], [0, 0.78, 0], 'house'],
    ['l0', light(1.34, 1.08, true), [0, 1.1, 0.56], 'house'],
    ['cat', cat, [0, 0.98, 0.52], 'house'],
    ['door', [P(box(0.34, 0.46, 0.06), 0x9a3a2a, [0, 1.01, 0.6]), P(ico(0.035, 0), 0xffd23a, [0.1, 1.0, 0.65])], [-0.17, 1.01, 0.6], 'house'],
    ['f1', floor(1.22, 1.72, 0x8fc8e8), [0, 1.42, 0], 'house'], ['l1', light(1.22, 1.72), [0, 1.74, 0.51], 'house'],
    ['f2', floor(1.1, 2.36, 0xf2d27a), [0, 2.06, 0], 'house'], ['l2', light(1.1, 2.36), [0, 2.38, 0.46], 'house'],
    ['roof', [P(roof, 0xc2303a, [0, 1.8, 0], null, [1, 0.8, 1]), P(box(1.64, 0.1, 0.16), 0xffffff, [0, 2.46, 0]), P(box(0.24, 0.55, 0.24), 0x8a5a4a, [0.42, 2.3, 0]), P(box(0.3, 0.09, 0.3), 0xffffff, [0.42, 2.6, 0])], [0, 1.4, 0], 'house'],
    ...[0, 1, 2, 3].map((i) => [`p${i}`, P(ico(0.17, 1), 0xf0f2f8)]),
  ]);
  const material = toy({ glow: 0.8, shine: 25 });
  const st = { a: 0, b: 0, d: 0, z: 0, q: 1 };
  return ride(b, material, (p, dt, t, rx) => {
    const one = clamp(spring(st, 'a', rx.stage >= 1 ? 1 : 0, dt, 160, 13), 0, 1.15), two = clamp(spring(st, 'b', rx.stage >= 3 ? 1 : 0, dt, 160, 13), 0, 1.15);
    const sq = spring(st, 'q', 1 - rx.land * 0.2, dt, 240, 12);
    p.house.s.set((2 - sq) * 0.95, sq * 0.95, (2 - sq) * 0.95);
    p.house.r.z = spring(st, 'z', rx.turn * 0.15 - rx.hit * 0.2, dt, 60, 5);
    p.house.p.y = p.house.rest.y + Math.min(0.35, rx.air * 0.8);
    p.f1.s.setScalar(one); p.f2.s.setScalar(two); p.l1.s.setScalar(rx.combo >= 8 ? one : 0); p.l2.s.setScalar(rx.combo >= 14 ? two : 0);
    p.l0.s.setScalar(rx.combo >= 3 || rx.stage > 0 ? 1 : 0);
    p.roof.p.y = p.roof.rest.y - p.house.rest.y + (one + two) * 0.64;
    const open = clamp(spring(st, 'd', rx.air > 0.05 || rx.combo >= 20 ? 1 : 0, dt, 90, 10), 0, 1.1);
    p.door.r.y = -open * 2; p.cat.s.setScalar(open > 0.15 ? 1 : 0); p.cat.p.x = p.cat.rest.x - p.house.rest.x + Math.sin(t * 3) * 0.05;
    for (let i = 0; i < 4; i++) {
      const u = (t * (0.5 + rx.speed) + i / 4) % 1, x = p[`p${i}`];
      x.p.set(0.42 + u * 0.3, 2.62 + (one + two) * 0.6 + u * 0.9 + Math.min(0.35, rx.air * 0.8), u * 0.5 * rx.speed);
      x.s.setScalar((0.4 + u) * (u > 0.8 ? (1 - u) * 5 : 1));
    }
  }, { trail: { color: 0xffd23a, color2: 0xe8505a, rainbow: true, palette: patch }, snd: { stage: ['ui_pick', 0.8, 0.5], land: ['impact_soft', 1.4, 0.4] } }, { geometry: quilt.geometry, material: toy({ shine: 10 }), face: true });
}

export const BUILD = { yumak, caydanlik, camasir, terlik, duduklu, posta, sicak_yuva: sicakYuva };
