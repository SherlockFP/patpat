// villagebuild.js — the lobby village's plan and meshes (lazy: village.js imports it at start-up, the menu works before it lands).
// villagePlan(state, has) is pure (node checks: scripts/check-village.mjs).
import * as THREE from 'three';
import { kit } from './assets.js';
import { makeRng } from './rng.js';
import { t as tr } from './i18n.js';
import { BUY_N, SLOT_N, TROPHY_N, GROW_AT, TROPHY, buyTier, growTier } from './village.js';
import { TOTAL, FEAST_AT } from './lantern.js';

const TROPHY_OLD = ['clocktower', 'gondola_station', 'ship', 'castle', 'stadium', 'radio_tower', 'rocket_pad', 'water_tower'];   // (no kit pack: the built-in props)
// each entry lists fallbacks: the kit model first, the built-in prop when its pack is missing (node, a failed download)
const HALL = [['village_house_1', 'cabin'], ['townhall', 'village_house_2', 'house'], ['village_house_3', 'clocktower']];
const HOME1 = ['village_house_1', 'cabin'];
const SIGNATURE = [null, ['house_bakery', 'shop'], ['house_toyshop', 'kiosk'], ['house_inn', 'house'], ['markethall', 'shop'], ['igloo', 'kiosk'], ['station', 'barn'], ['observatory', 'house_tall']];
const SETTLER = [['house_chalet', 'house'], ['house_cottage', 'cabin'], ['house_townhouse', 'house_tall']];
const D = {
  pine: ['pine_classic', 'pine'], tall: ['pine_tall', 'pine'], young: ['pine_young', 'pine_small'], old: ['pine_old_wide', 'pine_big'],
  lamp: ['lamppost', 'k_lantern', 'snowman'], man: ['prop_snowman', 'snowman'], bush: ['bush_frozen', 'bush_small', 'pebble'],
  bank: ['snow_bank', 'pebble'], rock: ['rock_medium', 'boulder'], stall: ['stall', 'kiosk'], well: ['fountain', 'kiosk'],
  range: ['peak_range', 'mountain_peak'], horn: ['peak_horn', 'mountain_peak'], twin: ['peak_twin', 'mountain_peak'],
};

/** Ground height, group space: x sideways, d = metres ahead of the ball. A ledge, the square 2 m below it, terraces up to the plaza, walls at the sides. */
export function floorY(x, d) {
  const sm = (a) => { const k = Math.max(0, Math.min(1, a)); return k * k * (3 - 2 * k); };
  let y = d < 2.6 ? 0 : d < 30 ? -2.2 * sm((d - 2.6) / 8.4) : -2.2 + 3.4 * sm((d - 30) / 55);
  if (d > 120) y += Math.min(9, (d - 120) * 0.09);
  return y + Math.min(9, Math.max(0, Math.abs(x) - (7 + Math.max(0, d) * 0.3)) * 0.34) * sm((d - 6) / 20);
}
export const streetX = (d) => 1.7 * Math.sin(d * 0.12);   // the winding street

// [x, d, width m] per slot: rows that widen with distance (a phone sees about ±0.27 × (d + 7) metres)
const SLOT_POS = [
  [-5, 25, 6], [4.6, 17.5, 3.4], [6.6, 25, 3.8], [-0.2, 41, 4.6], [-8.2, 35, 4.2], [5, 34, 4.2], [-5.5, 43, 4.6], [9.8, 42, 5.2],   // bought (0 = the hall)
  [-11.5, 51, 4.6], [11, 49, 4.6], [-6.5, 55, 4.2], [7, 57, 4.4], [-14.5, 63, 5], [14, 61, 5], [-8, 67, 4.4], [8.5, 69, 4.6],   // settlers
];
const TROPHY_POS = Array.from({ length: TROPHY_N }, (_, i) => [(i < 4 ? -1 : 1) * (3.6 + (i % 4) * 4.6), 82 + (i % 2) * 7]);
const PLAZA_BASE = [2.4, 30];   // the statue base: the plaza's centrepiece waits there

// what the villagers' granted wishes add, one group per meta VILLAGE_JOYS row: [alternatives, x, d, put options] (inside a phone's view: |x| <= 0.27 (d + 7))
const DECOR = [
  [[['bench', 'sled'], 3.3, 5.6, { w: 1.3 }]],
  [[D.man, -3, 9.6, { h: 1.3 }], [D.man, -3.9, 10.4, { h: 1.0 }], [D.man, -2.3, 10.6, { h: 0.7 }]],
  [[['sled'], 2.9, 11.6, { w: 1.3, yaw: 0.6 }], [['sled'], 4.2, 12.6, { w: 1.3, yaw: -0.4 }]],
  [[['gift'], -1.9, 12.4, { h: 0.9 }], [['gift'], -2.7, 12.9, { h: 0.6 }], [['gift'], -1.5, 13.3, { h: 0.6 }]],
  [[['penguin'], 1.7, 8.2, { h: 0.9 }], [['penguin'], 2.5, 8.8, { h: 0.7 }], [['penguin'], 3.2, 8.3, { h: 0.55 }]],
  [[['snowmobile', 'sled'], -5.6, 19, { w: 2.2, yaw: 0.9 }], [['snowmobile', 'sled'], -5.2, 22, { w: 2.2, yaw: 0.7 }]],
  [[D.stall, 3.6, 31, { w: 2.8 }], [D.stall, -3.6, 27, { w: 2.8 }], [['gift'], 2.2, 29, { h: 1 }]],
  [[['ferris_wheel', 'radio_tower'], -13, 74, { h: 17, yaw: 0 }]],
  [[['wind_turbine', 'radio_tower'], 17, 72, { h: 16, yaw: 0 }]],
  [[D.man, -0.4, 66, { h: 11, yaw: 0 }]],
];

/** The diorama for a village state: { levels[8], trophies {1..8:1}, level (player), open[8], cost[8], unlock[8] }. has(name) says if a type exists. */
export function villagePlan(st, has = () => true) {
  const pickT = (alts) => alts.find(has) || null;
  const items = [], slots = [], trophies = [], smoke = [], shadows = [], signs = [];
  // one prop: w = footprint width in metres (or h = height), standing on the ground at (x, d), its front towards the ball
  const put = (type, x, d, o = {}) => { if (type) items.push({ type, x, y: floorY(x, d) + (o.dy || 0), z: -d, yaw: o.yaw ?? Math.atan2(-x, d + 8), w: o.w || 0, h: o.h || 0, tag: o.tag || '' }); };
  const shade = (x, d, r) => shadows.push({ x, z: -d, r });
  let ghost = null;
  for (let i = 0; i < BUY_N; i++) if (st.open?.[i] && !st.levels?.[i] && (ghost === null || (st.cost?.[i] ?? 0) < (st.cost?.[ghost] ?? 0))) ghost = i;
  for (let i = 0; i < SLOT_N; i++) {
    const [x, d, w] = SLOT_POS[i], buy = i < BUY_N, k = i - BUY_N, tag = 's' + i;
    const tier = buy ? buyTier(st.levels?.[i]) : growTier(k, st.level | 0);
    const open = buy ? !!st.open?.[i] : tier > 0;
    const alts = !buy ? SETTLER[k % 3] : i === 0 ? HALL[Math.max(0, tier - 1)] : tier >= 2 ? SIGNATURE[i] : HOME1;
    const slot = { id: i, buy, tier, open, type: tier ? pickT(alts) : null, x, y: floorY(x, d), z: -d, w };
    slots.push(slot);
    if (tier) {
      put(slot.type, x, d, { w: w * [0.9, 1, buy && i ? 1.18 : 1.12][tier - 1], tag });
      shade(x, d, w * 0.72);
      if (tier === 3 && i > 0) put(pickT(['village_house_2', 'house']), x + Math.sign(x) * w * 0.95, d + 2.5, { w: w * 0.7, tag });
      if (tier >= 2) put(pickT(D.young), x + Math.sign(x || 1) * w * 0.62, d - 1.6, { h: 1.7, tag });
      if (i % 3 !== 2) smoke.push({ x: x - w * 0.18, y: slot.y + w * (i ? 0.92 : 0.85), z: -d });
    } else if (i === ghost) {
      shade(x, d, w * 0.6);
      signs.push({ x, y: slot.y + w * 0.42, z: -d + w * 0.6, text: st.cost?.[i] ? String(st.cost[i]) : '', price: true, scale: w * 0.34 });
    } else {   // a construction plot: planks, stakes and a sign with the level it opens at
      const lv = buy ? st.unlock?.[i] : GROW_AT[k];
      put('plot', x, d, { w: w * (buy ? 0.95 : 0.7), yaw: 0, tag });
      shade(x, d, w * 0.45);
      if (!(buy && open) && lv) signs.push({ x, y: slot.y + w * (buy ? 0.95 : 0.7) * 0.49, z: -d + 0.1, text: String(lv), scale: w * (buy ? 0.22 : 0.17) });
    }
  }
  for (let w = 1; w <= TROPHY_N; w++) {
    const [x, d] = TROPHY_POS[w - 1], got = !!st.trophies?.[w], type = got ? pickT([TROPHY[w - 1], TROPHY_OLD[w - 1], 'castle']) : null;
    trophies.push({ w, got, type, x, y: floorY(x, d), z: -d });
    put('pedestal', x, d, { w: 3.6, tag: 't' + w });
    if (type) put(type, x, d, { dy: 0.9, h: 7.5, tag: 't' + w });
  }
  put('pedestal', PLAZA_BASE[0], PLAZA_BASE[1], { w: 2.6 });
  shade(PLAZA_BASE[0], PLAZA_BASE[1], 1.9);
  for (const [k, group] of DECOR.slice(0, st.joys | 0).entries()) for (const [alts, x, d, o] of group) { put(pickT(alts), x, d, { ...o, tag: 'j' + k }); shade(x, d, (o.w || o.h * 0.6) * 0.6); }
  // --- what stands there before a single purchase ---
  put(pickT(['house_cottage', 'cabin']), -3.9, 14, { w: 3 });   // the first cabin: lit windows, smoke
  shade(-3.9, 14, 2.3);
  smoke.push({ x: -4.5, y: floorY(-3.9, 14) + 2.55, z: -14 });
  const fire = { x: 2.15, y: floorY(2.15, 4.6), z: -4.6 };
  put('campfire', fire.x, 4.6, { w: 0.9 });
  for (const it of items) if (it.z === -14 && it.x === -3.9) it.tag = 'home';
  put(pickT(D.man), -2.2, 5.6, { h: 1.25, yaw: 0.5 });
  shade(-2.2, 5.6, 0.7);
  put(pickT(D.stall), -7, 15.5, { w: 2.6 });
  put(pickT(D.well), 2.2, 24, { w: 2.2 });
  for (const [i, d] of [9.5, 15, 22, 30, 38, 47, 58, 72].entries()) put(pickT(D.lamp), streetX(d) + (i % 2 ? 2.1 : -2.1), d, { h: 2.5, tag: 'lp' + i });
  for (let d = 10; d < 17; d += 1.5) if (has('fence')) put('fence', streetX(d) - 2.7, d, { w: 1.5, yaw: Math.PI / 2 + Math.atan(0.2 * Math.cos(d * 0.12)) });
  // pines: the near corners, then the two walls of the bowl (seeded: scenery, not progress)
  const R = makeRng(4242), rnd = R.next;
  const pine = (x, d, h) => { put(pickT([D.pine, D.tall, D.young, D.old][(rnd() * 4) | 0]), x, d, { h, yaw: rnd() * 6 }); shade(x, d, h * 0.3); };
  const clear = (x, d) => !slots.some((o) => Math.hypot(o.x - x, o.z + d) < o.w * 0.8);
  pine(-3.4, 8.6, 2.6); pine(3.7, 9.4, 2.2); pine(-5.4, 11.5, 2.2); pine(5.6, 13.5, 3.2); pine(-8, 20, 3.6); pine(8.4, 21, 3.4);
  for (let i = 0; i < 70; i++) {
    const s = i % 2 ? 1 : -1, d = 16 + rnd() * 92, x = s * (8 + d * 0.17 + rnd() * (4 + d * 0.2));
    if (clear(x, d)) pine(x, d, 2.6 + rnd() * 2.6);
  }
  for (let i = 0; i < 28; i++) pine((i % 2 ? 1 : -1) * (16 + rnd() * 34), 14 + rnd() * 62, 3 + rnd() * 3);   // (the sides a wide screen sees)
  for (let i = 0; i < 9; i++) pine((i - 4) * 5.5 + rnd() * 3, 96 + rnd() * 14, 4 + rnd() * 3);
  // small things so no patch of snow is bare
  for (let i = 0; i < 34; i++) {
    const d = 6 + rnd() * 62, x = (rnd() - 0.5) * (5 + d * 0.5);
    if (Math.abs(x - streetX(d)) >= 2 && clear(x, d)) put(pickT([D.bush, D.bank, D.rock][i % 3]), x, d, { h: 0.35 + rnd() * 0.45, yaw: rnd() * 6 });
  }
  for (const s of [-1, 1]) { put(pickT(D.bank), s * 3.1, 2.2, { h: 0.45, yaw: s }); put(pickT(D.bush), s * 2.7, 3.6, { h: 0.4 }); }
  // the peaks behind everything
  for (const [alts, x, d, h] of [[D.range, -46, 180, 40], [D.horn, 12, 215, 58], [D.twin, 58, 190, 46], [D.horn, -22, 265, 62], [D.range, 30, 250, 46], [D.twin, -92, 230, 54], [D.range, 100, 240, 48]]) {
    put(pickT(alts), x, d, { h, dy: -5, yaw: 0, tag: 'peak' });
  }
  const types = [...new Set(items.map((x) => x.type))];
  // the houses and street lamps whose windows wake up with the lanterns, near ones first
  const groups = new Map();
  for (const it of items) if (/^(s|t|lp)\d/.test(it.tag) && !/pine|pedestal|^plot$/.test(it.type) && !groups.has(it.tag)) groups.set(it.tag, { tag: it.tag, x: it.x, y: it.y, z: it.z, w: it.w || 2 });
  const houses = [...groups.values()].sort((a, b) => b.z - a.z);
  houses.forEach((h, k) => { h.at = k < 6 ? k + 1 : 6 + Math.round(((k - 5) * (FEAST_AT - 8)) / Math.max(1, houses.length - 6)); });
  return { items, slots, trophies, types, smoke, shadows, signs, ghost, fire, houses };
}

/** Where the 100 lantern posts stand ([x, y, z]), in lighting order: near ones first, both sides of the street in turn. Never on the ball. */
export function lanternSpots() {
  const all = [];
  const at = (x, d) => { if (d >= 5 && Math.hypot(x - 2.75, d - 8) > 1.6 && Math.abs(x) <= 0.27 * (d + 7) && !all.some((p) => Math.hypot(p[0] - x, p[1] - d) < 1.25)) all.push([x, d]); };
  for (let d = 6; d < 44; d += 1.9) { at(streetX(d) - 2.4, d); at(streetX(d) + 2.4, d + 0.9); }
  for (const [x, d, w] of SLOT_POS) { at(x - w * 0.62, d - 2); at(x + w * 0.62, d - 2.4); }
  for (let d = 8; d < 90 && all.length < TOTAL + 8; d += 2.3) { at(-0.235 * (d + 7), d); at(0.235 * (d + 7), d + 1.1); }
  for (let d = 45; all.length < TOTAL && d < 120; d += 1.6) { at(streetX(d) - 3.5, d); at(streetX(d) + 3.5, d + 0.8); at(((d * 7) % 23) - 11, d + 0.4); }
  return all.sort((a, b) => a[1] - b[1]).slice(0, TOTAL).map(([x, d]) => [x, floorY(x, d), -d]);
}

// ---------- built-in geometry ----------
const _c = new THREE.Color(), _to = new THREE.Vector3();
/** Merge { geometry, matrix?, hex? } entries into one non-indexed position / normal / colour geometry. */
function merge(entries) {
  let n = 0;
  for (const e of entries) n += e.geometry.index ? e.geometry.index.count : e.geometry.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  let o = 0;
  for (const { geometry: g, matrix, hex, dark } of entries) {
    const idx = g.index, P = g.attributes.position, N = g.attributes.normal, C = hex === undefined ? g.attributes.color : null;
    if (matrix) nm.getNormalMatrix(matrix);
    _c.setHex(hex ?? 0xffffff);
    const cnt = idx ? idx.count : P.count;
    for (let i = 0; i < cnt; i++, o += 3) {
      const k = idx ? idx.getX(i) : i;
      v.fromBufferAttribute(P, k); if (matrix) v.applyMatrix4(matrix); v.toArray(pos, o);
      if (N) { v.fromBufferAttribute(N, k); if (matrix) v.applyMatrix3(nm).normalize(); v.toArray(nor, o); } else nor[o + 1] = 1;
      if (C) { col[o] = C.getX(k); col[o + 1] = C.getY(k); col[o + 2] = C.getZ(k); } else { col[o] = _c.r; col[o + 1] = _c.g; col[o + 2] = _c.b; }
      // (not yet lit: the lamp-yellow panes of shaders.js CIG_KIT become dark glass)
      if (dark && col[o] >= 0.55 && col[o + 1] >= 0.56 * col[o] && col[o + 1] <= 0.73 * col[o] && col[o + 2] >= 0.052 * col[o] && col[o + 2] <= 0.18 * col[o]) { col[o] = 0.035; col[o + 1] = 0.07; col[o + 2] = 0.17; }
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.computeBoundingSphere();
  return out;
}
const glue = (parts) => merge(parts.map(([g, hex]) => ({ geometry: g.index ? g.toNonIndexed() : g, hex })));
const box = (w, h, d, x, y, z, ry = 0) => new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y, z);
const LOCAL = {
  pedestal: () => glue([[new THREE.CylinderGeometry(0.92, 1, 0.3, 8).translate(0, 0.15, 0), 0x8fa6cc], [new THREE.CylinderGeometry(0.7, 0.8, 0.22, 8).translate(0, 0.4, 0), 0xf2b632], [new THREE.CylinderGeometry(0.62, 0.66, 0.06, 8).translate(0, 0.53, 0), 0xf6faff]]),
  // a plot 2 units wide: trodden earth, stacked planks, four stakes with coral tips, the sign's post and board
  plot: () => glue([
    [box(1.9, 0.05, 1.5, 0, 0.02, 0), 0xb4c4e2],
    [box(1.1, 0.09, 0.22, -0.2, 0.1, 0.25, 0.12), 0xc48a4e], [box(1.1, 0.09, 0.22, -0.15, 0.2, 0.28, -0.08), 0xd9a066], [box(1.0, 0.09, 0.22, -0.2, 0.1, 0.52, 0.05), 0xa9703c],
    [box(0.3, 0.26, 0.3, 0.55, 0.15, 0.35, 0.4), 0x9aa6c4],
    ...[[-0.92, -0.72], [0.92, -0.72], [-0.92, 0.72], [0.92, 0.72]].flatMap(([x, z]) => [[box(0.09, 0.42, 0.09, x, 0.21, z), 0x8a5a34], [box(0.11, 0.12, 0.11, x, 0.47, z), 0xff6b4a]]),
    [box(0.1, 0.8, 0.1, 0, 0.4, -0.2), 0x8a5a34], [box(0.8, 0.5, 0.08, 0, 0.98, -0.2), 0x9a6636],
  ]),
  campfire: () => glue([
    ...Array.from({ length: 7 }, (_, i) => [box(0.18, 0.12, 0.18, Math.cos(i * 0.9) * 0.42, 0.06, Math.sin(i * 0.9) * 0.42, i), 0x8d99b8]),
    [box(0.72, 0.11, 0.13, 0, 0.1, 0, 0.6), 0x7a4a2a], [box(0.72, 0.11, 0.13, 0, 0.14, 0, -0.7), 0x8a5a34],
  ]),
};

// the ground: snow in two cool tones, the street and the square paved blue-grey, soft shadows under everything: no part is one flat colour
function groundGeo(shadows, lamps) {
  const g = new THREE.PlaneGeometry(2, 1, 72, 96);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  const lit = new THREE.Color(0xf6faff), deep = new THREE.Color(0xc2d6f6), path = new THREE.Color(0xbcc7e2), stone = new THREE.Color(0xd2daee), shadow = new THREE.Color(0x9ab4e2), warm = new THREE.Color(0xffc27a);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), t = 0.5 - p.getY(i);   // t: 0 behind the ball .. 1 far away (denser rows near)
    const x = Math.sign(u) * Math.pow(Math.abs(u), 1.7) * 190, d = -14 + Math.pow(t, 1.9) * 330;
    p.setXYZ(i, x, floorY(x, d), -d);
    _c.copy(lit).lerp(deep, Math.max(0, Math.min(1, 0.4 + 0.44 * Math.sin(x * 0.55 + Math.sin(d * 0.21) * 2) * Math.cos(d * 0.33 + x * 0.12) - (d < 2.6 ? 0.3 : 0))));
    if (d > 7 && d < 80 && Math.abs(x - streetX(d)) < 1.55) _c.copy(path).lerp(lit, 0.2 * Math.sin(d * 2.3 + x) ** 2);
    if (Math.hypot(x - 1, (d - 29) * 0.9) < 5) _c.copy(stone);
    if (d > 76 && d < 94 && Math.abs(x) < 24) _c.copy(stone);
    for (const s of lamps) { const q = (x - s[0]) ** 2 + (-d - s[2]) ** 2; if (q < 5) _c.lerp(warm, 0.5 * (1 - q / 5)); }
    for (const s of shadows) { const q = Math.hypot(x - s.x, -d - s.z) / s.r; if (q < 1.3) _c.lerp(shadow, Math.min(0.75, (1.3 - q) * 0.9)); }
    col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.index.array.reverse();   // (y -> z mirrors the plane: without this the ground faces down and is never drawn)
  g.computeVertexNormals();
  return g;
}

// signs: one canvas atlas (8 cells a row) + one mesh of camera-facing quads; null outside a browser
function signMesh(signs) {
  if (typeof document === 'undefined' || !signs.length) return null;
  const W = 128, H = 80, cv = document.createElement('canvas');
  cv.width = 1024; cv.height = H * Math.ceil(signs.length / 8);
  const c = cv.getContext?.('2d');
  if (!c) return null;
  const pos = [], uv = [], idx = [];
  signs.forEach((s, i) => {
    const px = (i % 8) * W, py = ((i / 8) | 0) * H;
    c.fillStyle = s.price ? '#17345c' : '#fff3d8';
    c.beginPath(); if (c.roundRect) c.roundRect(px + 4, py + 4, W - 8, H - 8, 16); else c.rect(px + 4, py + 4, W - 8, H - 8); c.fill();
    c.lineWidth = 5; c.strokeStyle = s.price ? '#ffc84a' : '#17345c'; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = s.price ? '#ffd84a' : '#17345c';
    c.font = '900 40px system-ui, sans-serif';
    c.fillText(s.price ? `${s.text} ❄️` : `${tr('Sv')} ${s.text}`, px + W / 2, py + H / 2 + 2, W - 16);
    const hw = 0.52 * s.scale, hh = 0.325 * s.scale, b = i * 4;
    pos.push(s.x - hw, s.y - hh, s.z, s.x + hw, s.y - hh, s.z, s.x + hw, s.y + hh, s.z, s.x - hw, s.y + hh, s.z);
    const u0 = px / cv.width, u1 = (px + W) / cv.width, v1 = 1 - py / cv.height, v0 = 1 - (py + H) / cv.height;
    uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.1 }));
}

// the Village methods that need the geometry (mixed into its prototype)
export const builder = {
  /** kit() first, the prop library's name as the fallback; the few props only the village has are built here. */
  def(type) {
    if (LOCAL[type]) return this.local[type] ||= { geometry: LOCAL[type]() };
    const k = kit(type);
    if (k && k.geometry && !k.spin) return { geometry: k.geometry, bbox: k.bbox, kit: 1 };
    return this.lib[type];
  },
  matrixOf(x, d) {
    let bb = d.bbox;
    if (!bb) { d.geometry.computeBoundingBox(); const b = d.geometry.boundingBox; bb = [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z]; }
    const k = x.h ? x.h / Math.max(0.01, bb[4]) : x.w / Math.max(0.01, bb[3] - bb[0]);
    return new THREE.Matrix4().compose(new THREE.Vector3(x.x, x.y, x.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, x.yaw, 0)), new THREE.Vector3(k, k, k));
  },
  _mesh(geometry, material, parent = this.group) {
    const m = new THREE.Mesh(geometry, material);
    m.matrixAutoUpdate = false;
    parent.add(m);
    this.meshes.push(m);
    return m;
  },
  /** Merge the listed items into `parent`: one mesh for the kit models, one for the built-in ones. */
  _bake(items, parent, ox = 0, oy = 0, oz = 0) {
    const bins = [[], []], shift = new THREE.Matrix4().makeTranslation(-ox, -oy, -oz);
    for (const x of items) {
      const d = this.def(x.type);
      if (!d?.geometry) continue;
      bins[d.kit ? 1 : 0].push({ geometry: d.geometry, matrix: this.matrixOf(x, d).premultiply(shift), dark: this.dark?.has(x.tag) });
    }
    bins.forEach((b, i) => { if (b.length) this._mesh(merge(b), i ? this.kitMat : this.mat, parent); });
  },
  _clear() {
    for (const m of this.meshes) {
      m.removeFromParent();
      m.geometry.dispose();
      if (m.material.map) { m.material.map.dispose(); m.material.dispose(); }
    }
    this.meshes = [];
    this.popGroup?.removeFromParent();
    this.popGroup = null; this.ghost = null;
  },
  /** Rebuild for a state; a no-op when nothing visible changed. Returns true when it rebuilt. */
  rebuild(st) {
    const plan = villagePlan(st, (n) => !!this.def(n));
    const prev = this.levels;
    this.levels = [...(st.levels || [])];
    this.dark = new Set(plan.houses.filter((h) => h.at > this.litN).map((h) => h.tag));
    const key = plan.items.map((x) => x.type + x.tag).join() + '|' + this.levels.join() + plan.ghost + plan.signs.map((s) => s.text).join() + '|' + this.dark.size;
    this.plan = plan;
    this.st = st;
    if (key === this.key) return false;
    this.key = key;
    this._clear();
    // the slot that just gained a level is built on its own, so it can pop up
    const up = prev ? this.levels.findIndex((l, i) => l > (prev[i] | 0)) : -1;
    if (up >= 0) { this.popId = up; this.popT = -0.35; }
    const pop = this.popId >= 0 ? 's' + this.popId : null;
    this._lamps();
    this._mesh(groundGeo(plan.shadows, [HOME_LAMP, ...this.spots.slice(0, this.litN)]), this.mat);
    this._bake(pop ? plan.items.filter((x) => x.tag !== pop) : plan.items, this.group);
    if (pop) {
      const s = plan.slots[this.popId];
      this.popGroup = new THREE.Group();
      this.popGroup.position.set(s.x, s.y, s.z);
      this.group.add(this.popGroup);
      this._bake(plan.items.filter((x) => x.tag === pop), this.popGroup, s.x, s.y, s.z);
      if (up >= 0) { this.popGroup.scale.setScalar(0.01); this.life?.cheer(s); }
    }
    if (plan.ghost !== null) {   // the next building, see-through
      const s = plan.slots[plan.ghost], type = (plan.ghost ? HOME1 : HALL[0]).find((n) => this.def(n)), d = type && this.def(type);
      if (d) {
        const at = this.matrixOf({ x: s.x, y: s.y, z: s.z, w: s.w * 0.9, yaw: Math.atan2(-s.x, -s.z + 8) }, d);
        this.ghostMat ||= new THREE.MeshBasicMaterial({ color: 0xaeeaff, transparent: true, opacity: 0.6 });
        this.ghost = this._mesh(d.geometry.clone().applyMatrix4(at), this.ghostMat);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(this.ghost.geometry, 25), this.edgeMat ||= new THREE.LineBasicMaterial({ color: 0x1f5fb8 }));
        edges.matrixAutoUpdate = false; this.group.add(edges); this.meshes.push(edges);
      }
    }
    const signs = signMesh(plan.signs);
    if (signs) { signs.matrixAutoUpdate = false; this.group.add(signs); this.meshes.push(signs); }
    this.life?.setPlan(plan);
    return true;
  },
  // ---------- KÖYÜ IŞIT: 100 posts = 1 InstancedMesh + 1 additive Points glow (2 draw calls), plus a flying one while it is on its way ----------
  _lamps() {
    if (this.lamps) return;
    this.spots = lanternSpots();
    const all = [...this.spots, HOME_LAMP], N = all.length;
    // (vertex colours are shading only; the instance colour is the lantern: warm when lit, night blue when not)
    const geo = glue([
      [box(0.08, 0.95, 0.08, 0, 0.475, 0), 0x777777], [box(0.26, 0.06, 0.26, 0, 0.96, 0), 0x888888],
      [box(0.3, 0.38, 0.3, 0, 1.18, 0), 0xffffff], [new THREE.ConeGeometry(0.3, 0.2, 4).rotateY(Math.PI / 4).translate(0, 1.47, 0), 0x999999],
      // the frame: it is a lantern, not a yellow box
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => [box(0.05, 0.4, 0.05, x * 0.15, 1.18, z * 0.15), 0x3a2418]), [box(0.04, 0.4, 0.02, 0, 1.18, 0.155), 0x6a4020],
    ]);
    const posts = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true }), N);
    const m = new THREE.Matrix4(), gp = new Float32Array(N * 3);
    all.forEach(([x, y, z], i) => {
      const k = i === TOTAL ? 2 : 1;   // (your own house's lantern is the big one)
      posts.setMatrixAt(i, m.makeScale(k, k, k).setPosition(x, y, z));
      gp.set([x, y + 1.18 * k, z + 0.25], i * 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(gp, 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    g.computeBoundingSphere();
    const glow = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTexture(), size: 1.5, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    // your own house's lantern: lit from the first minute, with a halo of its own
    const home = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0xc87a28, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    home.position.set(HOME_LAMP[0], HOME_LAMP[1] + 2.36, HOME_LAMP[2] + 0.4);
    home.scale.setScalar(3.4);
    this.lamps = { posts, glow, home };
    this.group.add(posts, glow, home);
    this.paint();
  },
  /** Colour the posts for this.litN lit ones; the first this.aurora of them burn in aurora colours (KABUS crowns). */
  paint() {
    const { posts, glow } = this.lamps, col = glow.geometry.attributes.color;
    for (let i = 0; i <= TOTAL; i++) {
      const lit = i === TOTAL || i < this.litN, a = i < this.aurora;
      posts.setColorAt(i, _c.setHex(!lit ? 0x6a80b8 : a ? (i % 2 ? 0x7dffc0 : 0xc9a2ff) : 0xffcf6a));
      _c.setHex(!lit || i === TOTAL ? 0x000000 : a ? (i % 2 ? 0x14704a : 0x4a2c8a) : 0x80480f);
      col.setXYZ(i, _c.r, _c.g, _c.b);
    }
    posts.instanceColor.needsUpdate = true;
    col.needsUpdate = true;
  },
  /** One lantern sails from the middle of the screen (where the result line was) into the village, down to its post. A DOM sprite: it
   *  passes over the menu's cards, so it is never hidden behind one, and reads at any distance. */
  _fly(camera, dt) {
    let f = this.flight;
    if (!f) {
      if (typeof document === 'undefined') return this._lit(this.queue, false);
      if (!this.flyer) {
        this.flyer = document.createElement('div');
        this.flyer.className = 'fm-flyer';
        this.flyer.setAttribute('aria-hidden', 'true');
      }
      (document.querySelector('.fm-main') || document.body).appendChild(this.flyer);
      f = this.flight = { t: 0, to: new THREE.Vector3(...this.spots[this.litN]) };
    }
    f.t += Math.min(dt, 0.1) / 1.25;
    const t = Math.min(1, f.t), e = t * t * (3 - 2 * t), W = window.innerWidth, H = window.innerHeight;
    this.group.updateMatrixWorld();
    _to.copy(f.to).setY(f.to.y + 1.2).applyMatrix4(this.group.matrixWorld).project(camera);
    const tx = ((_to.x + 1) / 2) * W, ty = ((1 - _to.y) / 2) * H, q = (a, m, b) => a * (1 - e) ** 2 + m * 2 * e * (1 - e) + b * e * e;
    this.flyer.style.transform = `translate(${q(W * 0.5, W * 0.95, tx) | 0}px, ${q(H * 0.72, H * 0.4, ty) | 0}px) rotate(${(Math.sin(t * 9) * 10) | 0}deg) scale(${(2 - 1.5 * e).toFixed(2)})`;
    if (t < 1) return;
    this.flight = null;
    this.flyer.remove();
    this._lit(this.litN + 1, true);
  },
  /** The evening sky (only in the lobby: it lives in the village group): deep blue with stars for one lamp, a rosy gold glow at the feast. */
  _sky(k) {
    if (!this.sky) {
      const g = new THREE.SphereGeometry(430, 24, 24);
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
      const dome = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, depthTest: false }));
      dome.renderOrder = -998; dome.frustumCulled = false;
      const rnd = makeRng(99).next, p = new Float32Array(70 * 3);
      for (let i = 0; i < p.length; i += 3) p.set([(rnd() - 0.5) * 300, 40 + rnd() * 150, -330], i);
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.BufferAttribute(p, 3));
      const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xfff6d8, size: 2.2, sizeAttenuation: false, fog: false, depthWrite: false, depthTest: false, transparent: true }));
      stars.renderOrder = -997; stars.frustumCulled = false;
      this.sky = { dome, stars };
      this.group.add(dome, stars);
    }
    const { dome, stars } = this.sky, P = dome.geometry.attributes.position, C = dome.geometry.attributes.color;
    const top = new THREE.Color(0x101a5e).lerp(new THREE.Color(0x2c1c66), k), mid = new THREE.Color(0x2c3fa8).lerp(new THREE.Color(0x7a4aa8), k);
    const low = new THREE.Color(0x6a7ae8).lerp(new THREE.Color(0xffa070), k), snow = new THREE.Color(0x9fb8f4).lerp(new THREE.Color(0xf6dcd8), k);
    for (let i = 0; i < P.count; i++) {
      const u = Math.max(0, P.getY(i) / 430);
      _c.copy(low).lerp(mid, Math.min(1, u / 0.16)).lerp(top, Math.max(0, Math.min(1, (u - 0.16) / 0.34)));
      _c.lerp(snow, Math.max(0, Math.min(1, -P.getY(i) / 60)));   // (under the ledge it is snow field, not sky)
      C.setXYZ(i, _c.r, _c.g, _c.b);
    }
    C.needsUpdate = true;
    stars.material.opacity = 1 - 0.6 * k;
  },
  /** The new count is on screen: windows wake, the sky warms, the strip hears it. */
  _lit(n, single) {
    const before = this.litN;
    this.litN = n;
    this.paint();
    const woke = this.plan?.houses.filter((h) => h.at > before && h.at <= n).pop();
    if (woke && single) this.life?.cheer(woke);
    // a single lantern lights its house at once; the old-save wave only repaints and rebuilds once at its end (a re-merge per lamp stuttered)
    if (this.st && (single ? woke : n >= this.queue)) this.rebuild(this.st);
    this.light(this.scenery);
    this.onStep?.(n, n >= this.queue);
  },
  _lampStep(dt, camera) {
    if (this.hold || !this.lamps || !this.queue || this.litN >= this.queue) return;
    if (!this.wave) return this._fly(camera, dt);
    this.waveK += Math.min(dt, 0.1) * this.wave;   // (an old save: the whole village lights in ~5 s)
    const n = Math.min(this.queue, Math.floor(this.waveK));
    if (n > this.litN) this._lit(n, false);
  },
};

export const HOME_LAMP = [2.75, floorY(2.75, 8), -8];
let _glow = null;
function glowTexture() {
  if (_glow || typeof document === 'undefined') return _glow;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  _glow = new THREE.CanvasTexture(cv);
  return _glow;
}
