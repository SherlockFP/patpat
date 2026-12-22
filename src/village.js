// village.js — YETİ KÖYÜ: the lobby. The ball stands on a small ledge; below and behind it a bright bowl: the village square with the hall, a
// winding street, the settlers, the trophy plaza, pines and real peaks under the dawn sky. Every locked slot is a construction plot, the
// cheapest unbuilt one a see-through "next building" with its price. All still props are merged (one mesh per material + the ground), so a full
// village costs as few draw calls as a new one. The living part (people, smoke, fire, speech) is villagelife.js, lazy.
//
//   const v = new Village(lib, mat); v.build(villageState(meta, levelInfo)); scene.add(v.group);   v.pick(ndcX, ndcY, camera)
//   I7 (main.js): v.framing(s) -> the lobby camera; v.light(scenery); v.update(dt, camera); v.react(lastRun); v.focus(slotId | null)
//   villagePlan(state, has) is pure (node checks: scripts/check-village.mjs).
import * as THREE from 'three';
import { kit, kitMaterial } from './assets.js';
import { makeRng } from './rng.js';
import { calmMotion } from './speedcues.js';
import { t as tr } from './i18n.js';

export const BUY_N = 8, GROW_N = 8, SLOT_N = BUY_N + GROW_N, TROPHY_N = 8;
// settler slot k moves in at player level GROW_AT[k], grows to its 2nd look 12 levels later and to its 3rd 30 levels later
export const GROW_AT = [2, 4, 7, 10, 14, 19, 25, 32];
// trophy per ÇIĞ world (1..8): the KALE / KULE of its town theme (townbuild KIT), a different one for worlds that share a theme
export const TROPHY = ['castle', 'ski_jump', 'galleon', 'clocktower', 'stadium', 'tower_spire', 'sky_castle', 'observatory'];
const TROPHY_OLD = ['clocktower', 'gondola_station', 'ship', 'castle', 'stadium', 'radio_tower', 'rocket_pad', 'water_tower'];   // (no kit pack: the built-in props)

// look 1..3 of a bought slot from its meta level (0..5)
export const buyTier = (lv) => [0, 1, 2, 2, 3, 3][Math.max(0, Math.min(5, lv | 0))];
export const growTier = (k, L) => (L >= GROW_AT[k] + 30 ? 3 : L >= GROW_AT[k] + 12 ? 2 : L >= GROW_AT[k] ? 1 : 0);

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
  // --- what stands there before a single purchase ---
  put(pickT(['house_cottage', 'cabin']), -3.9, 14, { w: 3 });   // the first cabin: lit windows, smoke
  shade(-3.9, 14, 2.3);
  smoke.push({ x: -4.5, y: floorY(-3.9, 14) + 2.55, z: -14 });
  const fire = { x: 2.15, y: floorY(2.15, 4.6), z: -4.6 };
  put('campfire', fire.x, 4.6, { w: 0.9 });
  put(pickT(D.man), -2.2, 5.6, { h: 1.25, yaw: 0.5 });
  shade(-2.2, 5.6, 0.7);
  put(pickT(D.stall), -7, 15.5, { w: 2.6 });
  put(pickT(D.well), 2.2, 24, { w: 2.2 });
  for (const [i, d] of [9.5, 15, 22, 30, 38, 47, 58, 72].entries()) put(pickT(D.lamp), streetX(d) + (i % 2 ? 2.1 : -2.1), d, { h: 2.5 });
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
  return { items, slots, trophies, types, smoke, shadows, signs, ghost, fire };
}

/** What the lobby needs to know, read once per menu build. */
export function villageState(meta, levelInfo) {
  const v = meta.village();
  return { levels: v.slots.map((s) => s.level), open: v.slots.map((s) => s.open), cost: v.slots.map((s) => s.cost), unlock: v.slots.map((s) => s.unlock), trophies: v.trophies, level: levelInfo?.level | 0 };
}

// ---------- built-in geometry ----------
const _c = new THREE.Color();
/** Merge { geometry, matrix?, hex? } entries into one non-indexed position / normal / colour geometry. */
function merge(entries) {
  let n = 0;
  for (const e of entries) n += e.geometry.index ? e.geometry.index.count : e.geometry.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  let o = 0;
  for (const { geometry: g, matrix, hex } of entries) {
    const idx = g.index, P = g.attributes.position, N = g.attributes.normal, C = hex === undefined ? g.attributes.color : null;
    if (matrix) nm.getNormalMatrix(matrix);
    _c.setHex(hex ?? 0xffffff);
    const cnt = idx ? idx.count : P.count;
    for (let i = 0; i < cnt; i++, o += 3) {
      const k = idx ? idx.getX(i) : i;
      v.fromBufferAttribute(P, k); if (matrix) v.applyMatrix4(matrix); v.toArray(pos, o);
      if (N) { v.fromBufferAttribute(N, k); if (matrix) v.applyMatrix3(nm).normalize(); v.toArray(nor, o); } else nor[o + 1] = 1;
      if (C) { col[o] = C.getX(k); col[o + 1] = C.getY(k); col[o + 2] = C.getZ(k); } else { col[o] = _c.r; col[o + 1] = _c.g; col[o + 2] = _c.b; }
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
function groundGeo(shadows) {
  const g = new THREE.PlaneGeometry(2, 1, 72, 96);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  const lit = new THREE.Color(0xf6faff), deep = new THREE.Color(0xc2d6f6), path = new THREE.Color(0xbcc7e2), stone = new THREE.Color(0xd2daee), shadow = new THREE.Color(0x9ab4e2);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), t = 0.5 - p.getY(i);   // t: 0 behind the ball .. 1 far away (denser rows near)
    const x = Math.sign(u) * Math.pow(Math.abs(u), 1.7) * 190, d = -14 + Math.pow(t, 1.9) * 330;
    p.setXYZ(i, x, floorY(x, d), -d);
    _c.copy(lit).lerp(deep, Math.max(0, Math.min(1, 0.4 + 0.44 * Math.sin(x * 0.55 + Math.sin(d * 0.21) * 2) * Math.cos(d * 0.33 + x * 0.12) - (d < 2.6 ? 0.3 : 0))));
    if (d > 7 && d < 80 && Math.abs(x - streetX(d)) < 1.55) _c.copy(path).lerp(lit, 0.2 * Math.sin(d * 2.3 + x) ** 2);
    if (Math.hypot(x - 1, (d - 29) * 0.9) < 5) _c.copy(stone);
    if (d > 76 && d < 94 && Math.abs(x) < 24) _c.copy(stone);
    for (const s of shadows) { const q = Math.hypot(x - s.x, -d - s.z) / s.r; if (q < 1.3) _c.lerp(shadow, Math.min(0.75, (1.3 - q) * 0.9)); }
    col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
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

export class Village {
  constructor(lib, mat) {
    this.lib = lib; this.mat = mat;
    this.kitMat = kitMaterial({ glow: 0.8 });
    this.group = new THREE.Group();
    this.group.name = 'village';
    this.local = {};
    this.meshes = [];
    this.plan = null;
    this.key = '';
    this.life = null; this._lifeP = null; this.pendingReact = null;
    this.popId = -1; this.popT = 0; this.popGroup = null; this.ghost = null; this.ghostMat = null;
    this.focusId = null; this.focusK = 0; this.focusAt = null;
    this.ballTop = 0; this.gapTop = 0;
    this._frame = { back: 8, up: 1.5, ox: 0, aimX: 0, aimY: 1.5, aimZ: -30, dy: 0, fogNear: 70, fogFar: 520 };
    this._t = 0;
  }
  /** kit() first, the prop library's name as the fallback; the few props only the village has are built here. */
  def(type) {
    if (LOCAL[type]) return this.local[type] ||= { geometry: LOCAL[type]() };
    const k = kit(type);
    if (k && k.geometry && !k.spin) return { geometry: k.geometry, bbox: k.bbox, kit: 1 };
    return this.lib[type];
  }
  matrixOf(x, d) {
    let bb = d.bbox;
    if (!bb) { d.geometry.computeBoundingBox(); const b = d.geometry.boundingBox; bb = [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z]; }
    const k = x.h ? x.h / Math.max(0.01, bb[4]) : x.w / Math.max(0.01, bb[3] - bb[0]);
    return new THREE.Matrix4().compose(new THREE.Vector3(x.x, x.y, x.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, x.yaw, 0)), new THREE.Vector3(k, k, k));
  }
  _mesh(geometry, material, parent = this.group) {
    const m = new THREE.Mesh(geometry, material);
    m.matrixAutoUpdate = false;
    parent.add(m);
    this.meshes.push(m);
    return m;
  }
  /** Merge the listed items into `parent`: one mesh for the kit models, one for the built-in ones. */
  _bake(items, parent, ox = 0, oy = 0, oz = 0) {
    const bins = [[], []], shift = new THREE.Matrix4().makeTranslation(-ox, -oy, -oz);
    for (const x of items) {
      const d = this.def(x.type);
      if (!d?.geometry) continue;
      bins[d.kit ? 1 : 0].push({ geometry: d.geometry, matrix: this.matrixOf(x, d).premultiply(shift) });
    }
    bins.forEach((b, i) => { if (b.length) this._mesh(merge(b), i ? this.kitMat : this.mat, parent); });
  }
  _clear() {
    for (const m of this.meshes) {
      m.removeFromParent();
      m.geometry.dispose();
      if (m.material.map) { m.material.map.dispose(); m.material.dispose(); }
    }
    this.meshes = [];
    this.popGroup?.removeFromParent();
    this.popGroup = null; this.ghost = null;
  }
  /** Rebuild for a state; a no-op when nothing visible changed. Returns true when it rebuilt. */
  build(st) {
    const plan = villagePlan(st, (n) => !!this.def(n));
    const prev = this.levels;
    this.levels = [...(st.levels || [])];
    const key = plan.items.map((x) => x.type + x.tag).join() + '|' + this.levels.join() + plan.ghost + plan.signs.map((s) => s.text).join();
    this.plan = plan;
    if (key === this.key) return false;
    this.key = key;
    this._clear();
    // the slot that just gained a level is built on its own, so it can pop up
    const up = prev ? this.levels.findIndex((l, i) => l > (prev[i] | 0)) : -1;
    if (up >= 0) { this.popId = up; this.popT = 0; }
    const pop = this.popId >= 0 ? 's' + this.popId : null;
    this._mesh(groundGeo(plan.shadows), this.mat);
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
  }
  /** A warm morning for the lobby (the next world build brings its own lights back). */
  light(scenery) {
    if (!scenery?.hemi) return;
    scenery.hemi.color.set(0xcfe6ff); scenery.hemi.groundColor.set(0xe8eeff); scenery.hemi.intensity = 1.75;
    scenery.sun.color.set(0xfff0d2); scenery.sun.intensity = 1.55;
    scenery.sun.position.set(55, 60, 60);
    scenery.scene?.fog?.color.set(0xe6dcf2);   // the dawn sky's horizon
  }
  /** The lobby camera (I7): a low level look, the horizon with its peaks ~29 % down, the ball in menus' free strip at 24-32 % of the width. */
  framing(s) {
    const tan = 2 * Math.tan((s.fov * Math.PI) / 360), aspect = s.W / s.H, F = this._frame;
    const gapH = s.gapH || s.H * 0.3, gapC = s.gapTop ? s.gapTop + gapH * 0.55 : s.H * 0.46;
    const dist = Math.max(5.2, Math.min(30, Math.max((2 * s.r) / (0.28 * tan * aspect), (2 * s.r * s.H) / (0.78 * gapH * tan))));
    const k = Math.max(0.07, Math.min(0.2, gapC / s.H - 0.28));
    this.ballTop = gapC - (s.r * s.H) / (dist * tan);
    this.gapTop = s.gapTop;
    const sway = calmMotion() ? 0 : Math.sin(s.t * 0.23) * 0.3;
    // (the sheet is open: glide so that the slot sits in the top part, above it)
    const want = this.focusId !== null ? 1 : 0;
    this.focusK += (want - this.focusK) * Math.min(1, 1 - Math.exp(-s.dt * 4));
    if (!want && this.focusK < 0.002) this.focusK = 0;
    let back = dist, up = k * tan * dist, ox = sway, aimX = sway * 0.6, aimY = up, aimZ = -34, dy = s.H / 2 + k * s.H - gapC;
    const q = this.focusAt;
    if (q && this.focusK > 0) {
      const f = this.focusK, h = q.w * 0.9, far = Math.max(12, q.w * 3.6), base = -s.r * 0.92;   // (the ball's centre is 0.92 r above the group)
      back += (far + q.z - back) * f;
      up += (q.y + base + h * 0.5 + far * 0.32 - up) * f;
      ox += (q.x * 0.7 - ox) * f; aimX += (q.x - aimX) * f; aimY += (q.y + base + h * 0.4 - aimY) * f; aimZ += (q.z - aimZ) * f;
      dy += (s.H * 0.33 - dy) * f;
    }
    F.back = back; F.up = up; F.ox = ox; F.aimX = aimX; F.aimY = aimY; F.aimZ = aimZ; F.dy = dy;
    return F;
  }
  focus(id) {
    const s = id === null || id === undefined ? null : this.plan?.slots[id];
    this.focusId = s ? id : null;
    if (s) this.focusAt = s;
  }
  react(run) { this.pendingReact = run; }
  /** Once per lobby frame. The living layer arrives after the first frame; the village works without it. */
  update(dt, camera) {
    this._t += dt;
    this._lifeP ||= import('./villagelife.js').then((m) => { if (this.dead) return; this.life = new m.VillageLife(this); this.life.setPlan(this.plan); }).catch((e) => console.warn('[life]', e));
    if (this.life) {
      if (this.pendingReact) { this.life.react(this.pendingReact); this.pendingReact = null; }
      this.life.update(dt, camera);
    }
    if (this.popId >= 0 && this.popGroup) {
      this.popT += dt;
      const t = Math.min(1, this.popT / 0.6), e = 1 + Math.sin(t * Math.PI * 2.5) * (1 - t) * 0.35, grow = Math.min(1, 0.05 + t * 2.5);
      this.popGroup.scale.set(grow * (2 - e), grow * e, grow * (2 - e));
      if (t >= 1) { this.popGroup.scale.setScalar(1); this.popId = -1; }
    }
    if (this.ghost) this.ghostMat.opacity = 0.55 + 0.16 * Math.sin(this._t * 2.4);
  }
  /** Screen pick (NDC): a villager, else the nearest slot / trophy whose projected footprint holds the point, else null. */
  pick(nx, ny, camera) {
    if (!this.plan || !this.group.visible) return null;
    this.group.updateMatrixWorld();
    const who = this.life?.pick(nx, ny, camera);
    if (who) return who;
    let best = null, bd = Infinity;
    const v = new THREE.Vector3(), u = new THREE.Vector3();
    const test = (o, h, kind) => {
      v.set(o.x, o.y + h * 0.5, o.z).applyMatrix4(this.group.matrixWorld);
      u.copy(v).project(camera);
      if (u.z > 1) return;
      const rad = Math.max(0.06, (h * 0.7) / v.distanceTo(camera.position));
      const dd = Math.hypot((u.x - nx) * camera.aspect, u.y - ny);
      if (dd < rad && dd < bd) { bd = dd; best = { kind, ...o }; }
    };
    for (const s of this.plan.slots) test(s, s.w, 'slot');
    for (const t of this.plan.trophies) test(t, 7, 'trophy');
    return best;
  }
  dispose() {
    this.dead = true;
    this._clear();
    this.life?.dispose();
    for (const d of Object.values(this.local)) d.geometry.dispose();
    this.kitMat.dispose(); this.ghostMat?.dispose(); this.edgeMat?.dispose();
    this.group.removeFromParent();
  }
}
