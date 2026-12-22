// MAKİNELER (KÂBUS crowns): six contraptions and the dream machine. Lazy chunk; rows in catalog.js.
import * as THREE from 'three';
import { TAU, P, ico, cyl, box, torus, lathe, warp, build, toy, core, ride, spring, loadModels } from './kit.js';
import { hash, clamp, cone, disc, fib, aim, wheel, cog, part, riser } from './packb.js';

export const load = () => loadModels(['lokomotif', 'dolmus', 'gramofon']);

const puffs = (n, col, r = 0.2) => Array.from({ length: n }, (_, i) => [`p${i}`, P(ico(r, 0), col)]);
/** n puffs rising from (x, y, z), drifting by (dx, dz); k = how much of them */
function smoke(p, n, t, x, y, z, k, rise = 1.1, dx = 0, dz = 0) {
  for (let i = 0; i < n; i++) {
    const u = (t * 1.2 + i / n) % 1, q = p[`p${i}`];
    q.p.set(x + u * dx + Math.sin(i * 2.4) * u * 0.2, y + u * rise, z + u * dz); q.s.setScalar(k * (0.45 + u * 1.3) * (u > 0.8 ? (1 - u) * 5 : 1));
  }
}
/** a vehicle's heading: three-quarter on to you while it stands, nose first down the road (a touch side-on) when it rolls */
const heading = (st, rx, dt) => spring(st, 'h', rx.speed > 0.15 ? Math.PI - 0.55 - rx.turn * 0.3 : -0.65, dt, 40, 10);

// ---------- Kurmalı Saat: an alarm clock on a brass cog; the hands race with the speed, the bells ring on landing, a cuckoo at a big combo ----------
function saat() {
  const RED = 0xd8343a, GOLD = 0xffc02a, INK = 0x1d2230, CREAM = 0xfff6dc;
  const face = [P(cyl(0.95, 0.95, 0.6, 24), RED, [0, 0, 0], [Math.PI / 2, 0, 0]), P(torus(0.84, 0.11, 6, 28), GOLD, [0, 0, 0.32]), P(disc(0.8, 28), CREAM, [0, 0, 0.33]),
    ...Array.from({ length: 12 }, (_, i) => { const a = i * TAU / 12, big = i % 3 === 0; return P(box(big ? 0.09 : 0.05, big ? 0.2 : 0.1, 0.02), INK, [Math.sin(a) * 0.65, Math.cos(a) * 0.65, 0.34], [0, 0, -a]); }),
    ...[-1, 1].map((s) => P(cone(0.16, 0.42, 7), GOLD, [s * 0.55, -0.94, 0], [0, 0, -s * 0.55 + Math.PI]))];
  const bell = (s) => [P(new THREE.SphereGeometry(0.34, 12, 6, 0, TAU, 0, Math.PI / 2), GOLD, [s * 0.66, 0.86, 0], [0, 0, -s * 0.65]), P(ico(0.09, 0), INK, [s * 0.88, 1.15, 0])];
  const Y = 0.32;   // the dial's centre
  const b = build([
    ['gear', cog(0.42, 0xb8862a, -0.58), [0, -0.58, 0]],
    ['clock', null, [0, Y, 0]],
    ['face', face.map((g) => g.translate(0, Y, 0)), [0, Y, 0], 'clock'],
    ['hh', P(box(0.11, 0.42, 0.04), INK, [0, Y + 0.17, 0.37]), [0, Y, 0.37], 'clock'],
    ['mh', P(box(0.07, 0.68, 0.04), RED, [0, Y + 0.28, 0.4]), [0, Y, 0.4], 'clock'],
    ['bl', bell(-1).map((g) => g.translate(0, Y, 0)), [-0.5, Y + 0.7, 0], 'clock'], ['br', bell(1).map((g) => g.translate(0, Y, 0)), [0.5, Y + 0.7, 0], 'clock'],
    ['hammer', [P(cyl(0.035, 0.035, 0.42, 5), INK, [0, Y + 1.08, 0]), P(ico(0.13, 0), GOLD, [0, Y + 1.32, 0])], [0, Y + 0.9, 0], 'clock'],
    ['key', [P(cyl(0.07, 0.07, 0.4, 6), GOLD, [1.14, Y, 0], [0, 0, Math.PI / 2]), P(torus(0.22, 0.08, 5, 12), GOLD, [1.5, Y, 0])], [1.14, Y, 0], 'clock'],
    ['bird', [P(ico(0.26, 1), 0xffffff, [0, 0, 0]), P(cone(0.1, 0.2, 5), 0xff9e3d, [0, -0.02, 0.3], [Math.PI / 2, 0, 0]), P(ico(0.05, 0), INK, [-0.11, 0.09, 0.22]), P(ico(0.05, 0), INK, [0.11, 0.09, 0.22]), P(box(0.62, 0.1, 0.18), 0x9fd8ff, [0, 0, -0.04])]],
    ['spring', Array.from({ length: 4 }, (_, i) => P(torus(0.13, 0.03, 3, 10), 0x8fa3b8, [0, i * 0.12, 0], [Math.PI / 2, 0, 0]))],
  ]);
  const st = { z: 0, q: 1 };
  let hand = 0, ring = 0, tick = 0, cuckoo = 0, was = 0;
  return ride(b, toy({ shine: 80, spec: 0xaaaaaa }), (p, dt, t, rx) => {
    if (rx.land > 0.9) { ring = 0.5; tick = 0.12; }
    if (rx.combo >= 10 && was < 10 || rx.combo >= 25 && was < 25 || rx.stage >= 4 && cuckoo <= -6) cuckoo = 1.6;
    was = rx.combo; ring -= dt; tick -= dt; cuckoo -= dt;
    if (tick <= 0) hand += dt * (1 + rx.speed * 3 + rx.combo * 0.25);   // (the hands stop one beat on landing)
    p.gear.r.x = (rx.dist / 0.4) % TAU;
    p.mh.r.z = -hand * 2; p.hh.r.z = -hand * 0.4 - 1;
    const loud = ring > 0 || cuckoo > 0.8 ? 1 : 0, sq = spring(st, 'q', 1 - rx.land * 0.2, dt, 240, 12);
    p.clock.s.set(2 - sq, sq, 2 - sq);
    p.clock.r.z = spring(st, 'z', rx.turn * 0.15 - rx.hit * 0.3, dt, 70, 5) + Math.sin(t * 8) * 0.02 * rx.speed;
    p.clock.p.y = p.clock.rest.y + Math.min(0.35, rx.air * 0.8);
    p.hammer.r.z = loud ? Math.sin(t * 50) * 0.6 : 0;
    p.bl.r.z = loud * Math.sin(t * 50) * 0.14; p.br.r.z = -p.bl.r.z;
    p.key.r.x = (rx.combo > 0 ? -1 : 1) * t * (2 + rx.speed * 3);
    const out = clamp(Math.min((1.6 - cuckoo) * 5, cuckoo * 3), 0, 1);
    p.bird.s.setScalar(out > 0 ? 1.25 : 0); p.spring.s.set(out > 0 ? 1 : 0, out * 1.6, out > 0 ? 1 : 0);
    const h = p.clock.p.y + 1.0;
    p.spring.p.set(0, h, 0.2); p.bird.p.set(0, h + out * 0.85, 0.2);
  }, { trail: { color: 0xffc02a, color2: 0xfff6dc }, snd: { land: ['ui_pick', 2.6, 0.45], combo: ['ui_pick', 1.9, 0.5], stage: ['ui_toggle', 1.8, 0.4] } });
}

// ---------- Kâşif Pusulası: a leather ball under an open brass compass; the needle swings to every turn and spins wild in the air ----------
function pusula() {
  const BRASS = 0xd89a1a, DARK = 0x8a5a14, CREAM = 0xfff3c8, INK = 0x1d2230;
  const ball = build([['body', [P(ico(0.9, 3), (x, y, z) => (Math.abs(x) < 0.09 || Math.abs(z) < 0.09 ? 0xd9a86a : hash(x * 7 | 0, y * 7 | 0, z * 7 | 0) < 0.3 ? 0x74421c : 0x8a5228)),
    ...fib(10).map((d) => P(ico(0.11, 0), 0xffd23a, [d.x * 0.9, d.y * 0.9, d.z * 0.9]))]]]);
  const flat = (g, y) => g.rotateX(-Math.PI / 2).translate(0, y, 0);
  const rose = [0, 1, 2, 3].map((i) => flat(cone(0.14, 0.5, 4).translate(0, 0.45, 0).rotateZ(i * Math.PI / 2), 0.17)).map((g) => P(g.scale(1, 0.12, 1), DARK));
  const dial = [P(cyl(1.05, 0.96, 0.3, 24), BRASS), P(torus(1.0, 0.09, 6, 28), 0xffd23a, [0, 0.17, 0], [Math.PI / 2, 0, 0]), P(flat(disc(0.94, 28), 0.16), CREAM), ...rose];
  const needle = (col) => [P(flat(new THREE.CircleGeometry(0.8, 3, Math.PI / 2 - 0.001, 0.001), 0), col)];
  const half = (col, dir) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.17, 0, 0, 0.17, 0, 0, 0, 0, dir * 0.82]), 3)); return P(g, col); };
  const lid = [P(cyl(0.74, 0.74, 0.14, 20), BRASS, [0, 0.74, 0], [Math.PI / 2, 0, 0]), P(disc(0.6, 20), 0x9fd8ff, [0, 0.74, 0.08]), P(torus(0.42, 0.05, 3, 18), DARK, [0, 0.74, 0.09])];
  const b = build([
    ['case', null, [0, 1.12, 0]],
    ['dial', dial.map((g) => g.translate(0, 1.12, 0)), [0, 1.12, 0], 'case'],
    ['north', half(0xe52a2a, -1).translate(0, 1.33, 0), [0, 1.33, 0], 'case'], ['south', half(INK, 1).translate(0, 1.33, 0), [0, 1.33, 0], 'case'],
    ['gold', half(0xffc400, -1).translate(0, 1.35, 0), [0, 1.35, 0], 'case'],
    ['pin', P(ico(0.11, 1), BRASS, [0, 1.36, 0]), [0, 1.36, 0], 'case'],
    ['lid', lid.map((g) => g.translate(0, 1.2, -1.0)), [0, 1.2, -1.0], 'case'],
  ]);
  const material = toy({ shine: 90, spec: 0xffe0a0 });
  const st = { a: 0, o: 0, z: 0 };
  return ride(b, material, (p, dt, t, rx) => {
    p.case.r.set(0.62, 0, spring(st, 'z', rx.turn * 0.2 - rx.hit * 0.3, dt, 70, 5));   // tipped towards the chase camera so the dial reads
    p.case.p.y = p.case.rest.y + Math.min(0.35, rx.air * 0.8) - rx.land * 0.15;
    const want = rx.air > 0.02 ? st.a + 3 : rx.turn * 1.5 + Math.sin(t * 2.2) * 0.12 + rx.hit * 3;
    const a = spring(st, 'a', want, dt, 60, 4);
    p.north.r.y = a; p.south.r.y = a; p.gold.r.y = a;
    const gold = rx.combo >= 10 || rx.stage >= 4;
    p.gold.s.setScalar(gold ? 1.03 : 0); p.north.s.setScalar(gold ? 0 : 1);
    p.lid.r.x = -(0.05 + clamp(spring(st, 'o', 0.15 + rx.stage * 0.1 + rx.grow * 0.3, dt, 90, 9), 0, 0.7));
  }, { trail: { color: 0xd89a1a, color2: 0xfff3c8 }, snd: { land: ['ui_toggle', 1.2, 0.45], stage: ['ui_toggle', 1.5, 0.45] } }, { geometry: ball.geometry, material: toy({ shine: 25 }), face: true });
}

// ---------- Gramofon: the record turns as you roll, the horn pumps to the beat and throws notes; a hit scratches it back ----------
function gramofon() {
  const S = 1.05, at = [0, -0.34, 0], M = (n, stand) => part('gramofon', n, S, at, stand);
  const bx = M('box', () => P(box(1.7, 0.95, 1.7), 0x7a4526, [0, at[1] + 0.47, 0])), dc = M('disc', () => P(cyl(0.65, 0.65, 0.09, 20), 0x1b1b22, [0, at[1] + 0.99, 0.1]));
  const arm = M('arm', () => P(box(0.6, 0.1, 0.1), 0xc9d2de, [0.45, at[1] + 1.05, -0.1])), horn = M('horn', () => P(lathe([[0.1, 0.95], [0.3, 1.5], [0.9, 2.3]], 12), 0xd9a441, at));
  const b = build([
    wheel(0.4, 0x1b1b22, 0xd9a441, 8),
    ['player', null, at],
    ['box', bx.geo, bx.pivot, 'player'], ['disc', dc.geo, dc.pivot, 'player'], ['arm', arm.geo, arm.pivot, 'player'], ['horn', horn.geo, horn.pivot, 'player'],
  ]);
  const st = { z: 0 };
  const notes = { m: 'rise', s: 'note', n: 8, rate: 2, cols: [0xff3a7a, 0xffb000, 0x35c46a, 0x2f8cff, 0x9a5ae0], size: 0.6, up: 1.5, sp: 1.4, life: 1.1, add: 0, R: 1.2 };
  let spin = 0, was = 0;
  return ride(b, toy({ shine: 70, spec: 0x999999 }), (p, dt, t, rx) => {
    p.wheel.r.x = (rx.dist / 0.4) % TAU;
    if (rx.hit > was) spin -= 0.7;   // the scratch
    was = rx.hit;
    spin += dt * (2.5 + rx.speed * 6);
    p.disc.r.y = spin;
    const beat = Math.max(0, Math.sin(t * TAU * 2)) ** 3, loud = 0.06 + Math.min(0.14, rx.combo * 0.008) + rx.stage * 0.01;
    p.horn.s.setScalar(1 + beat * loud + rx.stage * 0.03);
    p.arm.r.y = Math.sin(t * 1.3) * 0.08 + rx.hit * 0.5;
    p.player.r.z = spring(st, 'z', rx.turn * 0.14, dt, 70, 6) + Math.sin(t * TAU) * 0.035;
    p.player.p.y = p.player.rest.y + Math.min(0.35, rx.air * 0.8) - rx.land * 0.12 + beat * 0.03;
    notes.rate = 1 + Math.min(7, rx.combo * 0.35) + rx.stage * 0.5;
  }, { rig: [notes], trail: { color: 0xff3a7a, color2: 0xffb000 }, snd: { combo: ['ui_pick', 1.26, 0.5], stage: ['ui_pick', 1, 0.45], hit: ['ui_toggle', 0.5, 0.5] } });
}

// ---------- Dolmuş: the round minibus fills a seat for every three in the combo; full, it honks and everybody waves ----------
function dolmus() {
  const S = 1.12, at = [0, -1, 0], M = (n, stand) => part('dolmus', n, S, at, stand);
  const body = M('body', () => P(box(1.8, 1.3, 2.4), 0xf2c14e, [0, at[1] + 1.1, 0])), door = M('door');
  const wheels = [0, 1, 2, 3].map((i) => M(`wheel${i}`, () => P(cyl(0.3, 0.3, 0.3, 10), 0x1d2230, [i < 2 ? -0.6 : 0.6, at[1] + 0.3, i & 1 ? 0.7 : -0.7], [0, 0, Math.PI / 2])));
  const heads = [0, 1, 2, 3, 4, 5].map((i) => M(`head${i}`, () => P(ico(0.22, 1), 0xffd9b0, [i & 1 ? 0.3 : -0.3, at[1] + 1.2, ((i >> 1) - 1) * 0.66])));
  const b = build([
    ['bus', null, at],
    ['body', body.geo, body.pivot, 'bus'], ['door', door.geo, door.pivot, 'bus'],
    ...wheels.map((w, i) => [`w${i}`, w.geo, w.pivot, 'bus']), ...heads.map((h, i) => [`h${i}`, h.geo, h.pivot, 'bus']),
    ...puffs(4, 0xc4cee4, 0.17),
  ]);
  const st = { h: -0.65, z: 0, q: 1 };
  let honk = 0, was = 0;
  return ride(b, toy({ shine: 70, spec: 0x888888 }), (p, dt, t, rx, mesh) => {
    const seats = Math.min(6, (rx.combo / 3 | 0) + Math.max(1, rx.stage));
    if (seats === 6 && was < 6) honk = 0.6;
    was = seats; honk -= dt;
    const a = heading(st, rx, dt), sq = spring(st, 'q', 1 - rx.land * 0.2, dt, 240, 12);
    p.bus.r.set(0, a, spring(st, 'z', rx.turn * 0.12, dt, 60, 5) + Math.sin(t * 9) * 0.015 * rx.speed, 'YXZ');
    p.bus.s.set(2 - sq, sq * (1 + Math.max(0, honk) * 0.2), 2 - sq);
    p.bus.p.y = p.bus.rest.y + Math.min(0.45, rx.air) + Math.abs(Math.sin(t * 13)) * 0.04 * rx.speed;
    for (let i = 0; i < 4; i++) p[`w${i}`].r.x = (rx.dist / 0.33) % TAU;
    for (let i = 0; i < 6; i++) {
      const h = p[`h${i}`];
      h.s.setScalar(i < seats ? 1.3 : 0);
      h.p.x = (i & 1 ? 1 : -1) * 0.86 * S;   // leaning out of the windows, or nobody sees them
      h.p.y = h.rest.y - p.bus.rest.y + rx.hit * 0.2 * Math.abs(Math.sin(t * 18 + i)) + (honk > 0 ? 0.14 * Math.abs(Math.sin(t * 20 + i * 2)) : 0);
      h.r.z = honk > 0 ? Math.sin(t * 16 + i) * 0.35 : 0;
    }
    p.door.r.y = -clamp(rx.grow * 2, 0, 1) * 1.4;
    smoke(p, 4, t, -Math.sin(a) * 1.4, -0.65, -Math.cos(a) * 1.4, rx.speed * 0.9, 0.6, -Math.sin(a) * 0.8, -Math.cos(a) * 0.8);
  }, { trail: { color: 0xf2c14e, color2: 0xffffff }, snd: { combo: ['ui_pick', 0.6, 0.6], stage: ['ui_pick', 0.75, 0.5], land: ['impact_soft', 1.1, 0.35] } });
}

// ---------- Dalgıç Başlığı: a copper helmet with a snowman inside; the water rises as you grow and a fish looks in ----------
function dalgic() {
  const COPPER = 0xd0783a, BRASS = 0xf2b63a, INK = 0x1d2230, Y = 0.4;
  const port = (yaw, r) => {
    const g = [P(disc(r, 20), 0xbfe8ff, [0, 0, 0.95]), P(torus(r, 0.11, 4, 16), BRASS, [0, 0, 0.99]),
      ...Array.from({ length: 6 }, (_, i) => { const a = i * TAU / 6 + 0.5; return P(ico(0.05, 0), INK, [Math.cos(a) * r, Math.sin(a) * r, 1.1]); })];
    return g.map((x) => x.rotateY(yaw).translate(0, Y, 0));
  };
  const helm = [P(ico(0.98, 2), (x, y, z) => (hash(x * 5 | 0, y * 5 | 0, z * 5 | 0) < 0.25 ? 0xb8642c : COPPER), [0, Y, 0]),
    P(cyl(0.82, 0.96, 0.34, 18), BRASS, [0, Y - 0.86, 0]), P(torus(0.95, 0.08, 5, 24), COPPER, [0, Y - 1.02, 0], [Math.PI / 2, 0, 0]), P(cyl(0.2, 0.2, 0.3, 8), BRASS, [0, Y + 1.05, 0]),
    ...port(Math.PI / 2, 0.3), ...port(-Math.PI / 2, 0.3), ...port(0, 0.6)];
  const snowman = [P(ico(0.3, 1), 0xffffff, [0, Y - 0.04, 0.9], null, [1, 1, 0.45]), P(ico(0.065, 0), INK, [-0.13, Y + 0.08, 1.05]), P(ico(0.065, 0), INK, [0.13, Y + 0.08, 1.05]),
    P(cone(0.07, 0.3, 5), 0xff8a1a, [0.02, Y - 0.05, 1.16], [Math.PI / 2, 0, -0.3])];
  const thumb = [P(ico(0.12, 1), 0xffffff, [0, 0, 0]), P(cyl(0.045, 0.05, 0.2, 6), 0xffffff, [0, 0.15, 0])];
  const water = [P(disc(0.55, 20, Math.PI, Math.PI), 0x1fb5e0, [0, Y, 1.02], null, [1, 1, 1])];
  const fish = [P(ico(0.13, 1), 0xff8a1a, [0, 0, 0], null, [1.4, 0.9, 0.5]), P(cone(0.11, 0.17, 3), 0xff5a1a, [-0.24, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 0.3]), P(ico(0.03, 0), INK, [0.1, 0.03, 0.07])];
  const b = build([
    wheel(0.36, 0x596273, 0x8fa3b8),
    ['hose', Array.from({ length: 7 }, (_, i) => P(ico(0.14, 0), i % 2 ? 0x3a4150 : 0x596273, [Math.sin(i * 0.8) * 0.18 + 0.2, Y + 1.15 - i * i * 0.04 + i * 0.07, -i * 0.26])), [0.2, Y + 1.1, 0]],
    ['head', null, [0, -0.5, 0]],
    ['helm', helm, [0, -0.5, 0], 'head'], ['man', snowman, [0, Y, 0.9], 'head'],
    ['water', water, [0, Y - 0.55, 1.02], 'head'], ['fish', fish, [0, 0, 0], 'head'],
    ['thumb', thumb, [0, 0, 0], 'head'],
    ...puffs(5, 0xdff4ff, 0.11),
  ]);
  const st = { z: 0, w: 0.3 };
  return ride(b, toy({ shine: 110, spec: 0xffe0c0 }), (p, dt, t, rx) => {
    p.wheel.r.x = (rx.dist / 0.36) % TAU;
    p.head.r.z = spring(st, 'z', rx.turn * 0.18 - rx.hit * 0.3, dt, 60, 5);
    p.head.p.y = p.head.rest.y + Math.min(0.35, rx.air * 0.8) - rx.land * 0.1;
    // (the water fills the porthole from below, sloshing into the turn)
    const w = clamp(spring(st, 'w', 0.55 + rx.stage * 0.14 + rx.land * 0.3, dt, 80, 7), 0.2, 1.2);
    p.water.s.set(1, w, 1); p.water.p.y = p.water.rest.y - p.head.rest.y; p.water.r.z = -p.head.r.z * 0.8 + Math.sin(t * 5) * 0.05 * rx.speed;
    const swim = rx.stage >= 2 || rx.combo >= 10, u = t * 1.4;
    p.fish.s.setScalar(swim ? 1.15 : 0); p.fish.p.set(Math.sin(u) * 0.33, Y + 0.5 - 0.2 * Math.abs(Math.cos(u)) - 0.55, 1.12); p.fish.r.y = Math.cos(u) > 0 ? 0 : Math.PI;
    p.thumb.s.setScalar(rx.combo >= 10 ? 1.3 : 0); p.thumb.p.set(0.36, Y - 0.22 + 0.5, 1.14); p.thumb.r.z = Math.sin(t * 8) * 0.15;
    smoke(p, 5, t, 0.1, Y + 0.65, -0.2, 0.4 + rx.speed * 0.5 + rx.land * 1.2, 1.3);
  }, { trail: { color: 0x9fe0ff, color2: 0xffffff }, snd: { land: ['ui_pick', 0.6, 0.5], stage: ['ui_pick', 0.9, 0.4] } });
}

// ---------- Buharlı Loko: the chubby engine chuffs down the road, its rods turning with the distance; a wagon joins at each size step ----------
function lokomotif() {
  const S = 0.78, at = [0, -1, 0], M = (n, stand) => part('lokomotif', n, S, at, stand);
  const body = M('body', () => P(box(1.4, 1.2, 2), 0x22313f, [0, at[1] + 0.8, 0])), rod = M('rod'), wagon = M('wagon', () => P(box(1.2, 0.8, 1.3), 0xd8343a, [0, at[1] + 0.6, -1.6]));
  const wheels = [0, 1, 2, 3].map((i) => M(`wheel${i}`, () => P(cyl(0.3, 0.3, 0.2, 10), 0xd8343a, [i < 2 ? -0.5 : 0.5, at[1] + 0.3, i & 1 ? 0.3 : -0.4], [0, 0, Math.PI / 2])));
  const wagon2 = wagon.geo.clone().translate(0, 0, -1.5 * S);
  const b = build([
    ['loco', null, at],
    ['body', body.geo, body.pivot, 'loco'], ['rod', rod.geo, rod.pivot, 'loco'],
    ...wheels.map((w, i) => [`w${i}`, w.geo, w.pivot, 'loco']),
    ['c0', wagon.geo, wagon.pivot, 'loco'], ['c1', wagon2, [wagon.pivot[0], wagon.pivot[1], wagon.pivot[2] - 1.5 * S], 'loco'],
    ['lamp', P(ico(0.19, 1), [0xfff3a0, 0.02], [0, at[1] + 1.25 * S, 1.2 * S]), [0, at[1] + 1.25 * S, 1.2 * S], 'loco'],
    ...puffs(6, 0xf4f7fc, 0.2),
  ]);
  const st = { h: -0.65, z: 0, q: 1 };
  return ride(b, toy({ glow: 1, shine: 80, spec: 0x999999 }), (p, dt, t, rx) => {
    const a = heading(st, rx, dt), sq = spring(st, 'q', 1 - rx.land * 0.18, dt, 240, 12), lift = Math.min(0.45, rx.air);
    p.loco.r.set(0, a, spring(st, 'z', rx.turn * 0.1, dt, 60, 5), 'YXZ');
    p.loco.s.set((2 - sq) * 1.05, sq * 1.05, (2 - sq) * 1.05);
    p.loco.p.y = p.loco.rest.y + lift + Math.abs(Math.sin(rx.dist * 3)) * 0.05 * rx.speed;
    const roll = (rx.dist / 0.3) % TAU;
    for (let i = 0; i < 4; i++) p[`w${i}`].r.x = roll;
    p.rod.p.y = p.rod.rest.y - p.loco.rest.y + Math.sin(roll) * 0.1; p.rod.p.z = p.rod.rest.z - p.loco.rest.z + Math.cos(roll) * 0.1;
    // (wagons snake behind the engine)
    for (let i = 0; i < 2; i++) { const c = p[`c${i}`], on = rx.stage >= 1 + i * 3 || rx.combo >= 8 + i * 22; c.s.setScalar(on ? 1 : 0); c.r.y = -rx.turn * 0.2 * (i + 1); c.p.x = Math.sin(t * 7 - i * 2) * 0.04 * rx.speed + rx.turn * 0.25 * (i + 1); }
    p.lamp.s.setScalar(rx.combo >= 5 ? 1.25 : 0.7);
    const fz = Math.cos(a) * 0.6 * S, fx = Math.sin(a) * 0.6 * S;   // the chimney
    smoke(p, 6, t + rx.dist * 0.2, fx, p.loco.p.y + 1.95, fz, 0.6 + rx.speed * 0.4 + (rx.air > 0.02 ? 0.5 : 0), 1.0, 0, rx.speed * 1.1);
  }, { trail: { color: 0x8a93a8, color2: 0xffffff }, snd: { land: ['snow_crunch', 0.8, 0.45], combo: ['ui_pick', 0.55, 0.6], stage: ['snow_crunch', 0.8, 0.5] } });
}

// ---------- Rüya Makinesi (showpiece): moon cogs in a violet glass ball, a funnel that drinks dark puffs and gives stars back ----------
function kabusMakinesi() {
  const BRASS = 0xf2b63a;
  const glass = build([['body', P(ico(1, 3), (x, y, z) => [hash(x * 3 | 0, y * 3 | 0, z * 3 | 0) < 0.2 ? 0xb890ff : 0x5a2ad8, 0.46])]]);
  const moonCog = (r, col, p, tilt) => [P(torus(r, 0.07, 4, 16), col, p, tilt), ...Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8, g = box(0.13, 0.11, 0.1).translate(Math.cos(a) * (r + 0.09), Math.sin(a) * (r + 0.09), 0).rotateZ(0); return P(g, col, p, tilt); })];
  const star = () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * TAU / 10, r = i % 2 ? 0.1 : 0.25; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return [P(new THREE.ShapeGeometry(s), [0xffe23a, 0.02])]; };
  const yeti = [P(ico(0.36, 1), 0xf4f0e6, [0, -0.12, 0]), P(ico(0.24, 2), 0x9fc8e8, [0, -0.12, 0.2], null, [1, 0.85, 0.8]), P(box(0.11, 0.025, 0.03), 0x17345c, [-0.1, -0.07, 0.41]), P(box(0.11, 0.025, 0.03), 0x17345c, [0.1, -0.07, 0.41]),
    P(cone(0.24, 0.42, 8), 0x3a62d8, [0.1, 0.32, 0.02], [0, 0, -0.45]), P(ico(0.09, 0), 0xffffff, [0.25, 0.52, 0.02])];
  const funnel = [P(lathe([[0.14, 1.0], [0.18, 1.3], [0.45, 1.55], [0.82, 1.92]], 18), (x, y) => (y > 1.8 ? 0xffd86a : BRASS)), P(torus(0.82, 0.08, 4, 18), 0xffd86a, [0, 1.92, 0], [Math.PI / 2, 0, 0]), P(torus(0.2, 0.07, 4, 14), 0x8a5a14, [0, 1.05, 0], [Math.PI / 2, 0, 0])];
  const b = build([
    ['g0', moonCog(0.38, 0xe8ecff, [0, 0, 0], null), [0, 0, 0]], ['g1', moonCog(0.24, 0x9fb8ff, [0, 0, 0], null), [-0.46, 0.34, -0.25]], ['g2', moonCog(0.2, 0xffd86a, [0, 0, 0], null), [0.48, -0.34, -0.2]],
    ['yeti', yeti],
    ['funnel', funnel, [0, 1.0, 0]],
    ...[0, 1, 2, 3].map((i) => [`p${i}`, [P(ico(0.24, 0), 0x2a1a4a), P(ico(0.05, 0), [0xff5a8a, 0.02], [-0.09, 0.05, 0.21]), P(ico(0.05, 0), [0xff5a8a, 0.02], [0.09, 0.05, 0.21])]]),
    ...[0, 1, 2, 3, 4].map((i) => [`s${i}`, star()]),
  ]);
  // (the little cogs sit at their pivots)
  b.part.g1.p.set(-0.46, 0.34, -0.25); b.part.g2.p.set(0.48, -0.34, -0.2);
  const material = toy({ glow: 0.8, shine: 100, spec: 0xddddff });
  const st = { y: 0, q: 1 };
  const bang = riser();
  let burst = 0, turn = 0, was = 0;
  return ride(b, material, (p, dt, t, rx) => {
    if (bang(rx.hit) || rx.land > 0.9 || (rx.combo / 5 | 0) > (was / 5 | 0)) burst = 0.9;
    was = rx.combo; burst = Math.max(0, burst - dt);
    turn += dt * (1 + rx.speed * 4 + rx.combo * 0.1);
    const sleep = clamp(spring(st, 'y', rx.combo >= 20 || rx.stage >= 4 ? 1 : 0, dt, 80, 10), 0, 1.15);
    p.g0.r.z = turn; p.g1.r.z = -turn * 1.6; p.g2.r.z = -turn * 1.9;
    p.g0.s.setScalar(Math.max(0.001, 1 - sleep)); p.yeti.s.setScalar(sleep); p.yeti.p.y = Math.sin(t * 2) * 0.05;
    const sq = spring(st, 'q', 1 - rx.land * 0.25, dt, 240, 12);
    p.funnel.s.set(2 - sq + rx.stage * 0.03, sq, 2 - sq + rx.stage * 0.03); p.funnel.r.set(0, turn * 0.3, rx.turn * 0.2);
    p.funnel.p.y = p.funnel.rest.y + Math.min(0.35, rx.air * 0.8);
    for (let i = 0; i < 4; i++) {
      const u = (t * (0.45 + rx.speed * 0.4) + i / 4) % 1, a = i * 2.4 + u * 7, r = (1 - u) * 1.5, x = p[`p${i}`];
      x.p.set(Math.cos(a) * r, 2.0 + (1 - u) * 0.6, Math.sin(a) * r); x.s.setScalar(u > 0.9 ? (1 - u) * 8 : 0.55 + (1 - u) * 0.6);
    }
    for (let i = 0; i < 5; i++) {
      const u = 1 - burst / 0.9, a = i * TAU / 5 + t, x = p[`s${i}`];
      x.p.set(Math.cos(a) * (0.3 + u * 1.5), 2.05 + Math.sin(u * Math.PI) * 0.8, Math.sin(a) * (0.3 + u * 1.0)); x.r.z = t * 5 + i; x.s.setScalar(burst > 0 ? 1.3 * (1 - u * 0.5) : 0);
    }
  }, {
    face: false, trail: { color: 0x9a7aff, color2: 0xffe23a, glow: true },
    rig: [{ m: 'orbit', s: 'moon', n: 3, cols: [0xffe23a, 0x9a7aff, 0xffffff], size: 0.34, R: 1.4, spd: 1.2, tilt: 0.25, add: 0 }],
    snd: { stage: ['ui_pick', 0.8, 0.5], hit: ['ui_pick', 2, 0.45] },
  }, { geometry: glass.geometry, material: toy({ alpha: true, shine: 160, spec: 0xffffff }), face: false });
}

export const BUILD = { saat, pusula, gramofon, dolmus, dalgic, lokomotif, kabus_makinesi: kabusMakinesi };
