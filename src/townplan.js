// townplan.js — where every building of the ÇIĞ finale town stands. Pure: no THREE, no world, only numbers in and out (scripts/check-town.mjs prints its table).
//
//   townLayout({ d0, d1, hw, U, Rb, n, theme, rng, def, hot }) -> { items, crossD, plazaD, plazaR, sh, Wt, U }     the part the ball can roll through
//   skyline({ d0, d1, hwAt, Ut, theme, rng, def }) -> items                                                       scenery on the banks' terraces and the hill
//   bankY(ax, Ut) / BANK_K                                                                                        the terraces' profile (world.groundY, world.colX)
//   resolveTheme(theme, has) -> { houses, otel, kule, kale, hill, car, street, lamp, tree }                       type names that exist, kit first
//
// U = the radius of the ball that arrives: everything is measured in it. A house is 1.1-2 U tall (0.55-1 ball diameters), the KULE / KALE keep the radius of
// the size ladder (TOWN_LAD x smashRatio x the plan ball Rb), so "bring X m" on the HUD stays true.
// item = { type, r, x, d, rot, role } with role 'house' | 'lad' | 'kule' | 'kale' | 'car' | 'street' | 'hot' | 'plaza' (skyline: 'sky' | 'hill')
import { CFG } from './config.js';
import { TOWN_LAD } from './cigplan.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const TOWN_MIN_N = 40, TOWN_MAX_N = 90;   // buildings (houses + ladder + special) in a town
const BODY = 0.6;            // a building's walls reach about this share of its bounding radius
export const HOUSE_H = [1.12, 1.95];   // house height in U

// The banks beside a town: three terraces, each a riser and a flat to build on. BANK_K / BANK_H = the profile's knots (distance past the slope's edge, height) in Ut.
export const BANK_K = [0, 0.45, 1.05, 3.55, 4.3, 6.9, 7.8, 10.6, 12.5];
export const BANK_H = [0, 0.05, 0.7, 0.75, 1.75, 1.82, 3.1, 3.2, 5];
const FLAT = [[1.05, 3.55], [4.3, 6.9], [7.8, 10.6]];
export function bankY(ax, Ut) {
  const u = ax / Ut, n = BANK_K.length - 1;
  if (u >= BANK_K[n]) return (BANK_H[n] + (u - BANK_K[n]) * 0.8) * Ut;
  let i = 1;
  while (u > BANK_K[i]) i++;
  return (BANK_H[i - 1] + (BANK_H[i] - BANK_H[i - 1]) * (u - BANK_K[i - 1]) / (BANK_K[i] - BANK_K[i - 1])) * Ut;
}

// kit(key) types carry the prefix t_ in the library (world.regKit): they never reach the slope's food lists
export function resolveTheme(th, has) {
  const K = th.kit || {}, k = (key) => (key && has('t_' + key) ? 't_' + key : null), list = (a, b) => { const o = (a || []).map(k).filter(Boolean); return o.length ? o : b.filter(has); };
  let houses = list(K.houses, []);
  if (houses.length < 3) {
    houses = th.houses.filter((t) => !t.startsWith('k_') && has(t)).concat(th.houses.filter((t) => t.startsWith('k_') && has(t))).slice(0, 5);
    if (houses.length < 3) houses = ['house', 'house_tall', 'shop', 'cabin'].filter(has);
  }
  const kale = k(K.kale) || (has(th.kale) ? th.kale : null), kule = k(K.kule) || (has(th.kule) ? th.kule : 'clocktower');
  return {
    houses, kule, kale, otel: k(K.otel) || (has(th.otel) ? th.otel : houses[0]),
    hill: (K.hill || []).map(k).filter(Boolean),
    car: list(K.cars, th.cars).slice(0, 2), street: list(K.street, th.dress).slice(0, 2),
    lamp: k('lamppost') || (has('k_lantern') ? 'k_lantern' : null), tree: k('tree_decor') || (has('pine_small') ? 'pine_small' : null), pine: k('pine_tall') || (has('pine') ? 'pine' : null),
  };
}

// The whole town's tons on DAĞ n per plan end ball^3 (rEnd^3), for a ball that arrives at 1 / 1.5 / 2 x rEnd: what the towns weighed before the rebuild
// (oldest records, medals and coin tables were tuned on it). townTons scales every building's own share so that the sum stays there.
const TONS = [
  [30, 30, 50, 46, 42, 38, 42, 39, 41, 42, 42, 65, 42, 43, 45, 47, 38, 43, 35, 29, 24, 24, 20, 23, 25, 27, 28, 24, 13, 15, 17, 20, 18, 16, 22, 27, 16, 17, 19, 19],
  [39, 38, 49, 57, 57, 57, 46, 59, 57, 57, 58, 51, 56, 61, 54, 46, 50, 45, 48, 37, 26, 24, 20, 22, 23, 25, 26, 24, 13, 16, 20, 20, 20, 20, 24, 28, 15, 21, 26, 26],
  [55, 51, 69, 66, 61, 55, 74, 63, 62, 61, 60, 53, 53, 64, 56, 48, 50, 44, 37, 31, 24, 26, 20, 29, 28, 26, 26, 26, 15, 16, 18, 16, 18, 19, 20, 21, 14, 18, 29, 29],
];
const DENS = { house: 1, lad: 5, hot: 2.5, kule: 6, kale: 12, car: 0.4, street: 0.2, plaza: 0.2 };   // how heavy a cubic metre of each class is next to a house
export function townTons(n, rEnd, k) {
  const t = clamp(k - 1, 0, 1) * 2, i = Math.min(1, Math.floor(t)), a = TONS[i][n - 1], b = TONS[i + 1][n - 1];
  return (a + (b - a) * (t - i)) * rEnd ** 3;
}
export function massOf(items, total) {
  const m = items.map((p) => DENS[p.role] * p.r ** 3), sum = m.reduce((a, v) => a + v, 0);
  return m.map((v) => v * total / sum);
}

// a house's radius from the height it should have (natural proportions kept), its bounding radius between 0.55 and 1.25 of the scale
function houseR(def, s, rng) {
  const h = clamp((0.62 + 0.105 * Math.min(12, Math.max(5, def.height))) * rng.range(0.92, 1.1), HOUSE_H[0], HOUSE_H[1]);
  return clamp(h * def.radius / def.height, 0.55, 1.25) * s;
}

const byHeight = (a, def) => a.slice().sort((x, y) => def(y).height / def(y).radius - def(x).height / def(x).radius);   // slender ones first

export function townLayout(o) {
  const { d0, d1, hw, U, Rb, n, theme: T, rng, def, hot = [] } = o, SR = CFG.smashRatio;
  let best = null;
  const seed = [rng.int(0, 1), rng.int(3, 4), rng.int(0, 99)];   // (choices that must not move between the tries below)
  // a very big ball in a short town: the same town a little smaller (0.73 at least), never a handful of houses; a small ball in a long one: rows further apart
  for (const [q, k] of [[1, 1], [1, 1.12], [1, 1.25], [1, 1.4], [0.9, 1], [0.81, 1], [0.73, 1]]) {
    const L = tryLayout(q, k);
    if (!best || L.count <= TOWN_MAX_N) best = L;
    if (best.count >= TOWN_MIN_N && best.count <= TOWN_MAX_N) break;
  }
  return best;

  function tryLayout(q, pk) {
    const s = q * U, sh = 0.75 * U, items = [], solid = [];
    // (a landmark is at least 1.5 ball diameters tall: up to half as tall again as it was drawn, its footprint stays what the ball must smash)
    const sy = (type, r) => ({ sy: clamp(3 * U * def(type).radius / (def(type).height * r), 1, 1.55) });
    const put = (type, r, x, d, rot, role, extra) => { const it = { type, r, x, d, rot, role, ...extra }; items.push(it); if (role !== 'street' && role !== 'car') solid.push(it); return it; };
    const free = (x, d, r) => solid.every((p) => Math.hypot(p.x - x, p.d - d) >= BODY * (p.r + r));
    // the size ladder: the KULE on the plaza, the KALE closing the street; a ball far over the plan gets them at least as tall as its own street
    const rl = (k) => Math.max(k * SR * Rb, 1.56 * U), kr = rl(TOWN_LAD.kule), cr = rl(TOWN_LAD.kale);
    let dB = d1 - 2;
    if (n >= 3 && T.kale) { const k = put(T.kale, cr, 0, d1 - Math.max(6, cr * 0.62), T.kale === 't_galleon' ? 1.25 : 0, 'kale', sy(T.kale, cr)); dB = k.d - 0.62 * cr - 1.2 * U; }
    const dA = d0 + 1.5 * U, plazaR = 0.45 * kr + 1.25 * U, plazaD = dA + 0.52 * (dB - dA);
    const kule = put(T.kule, kr, 0, plazaD, 0, 'kule', sy(T.kule, kr));
    // columns: the first is clipped by a ball that rolls straight, the others are a swerve away
    const cols = [0.75 * U + 0.98 * s], lim = hw - 0.5 * s;
    while (cols.length < 3) { const c = cols[cols.length - 1] + 2.35 * s; if (c > lim) { if (lim >= cols[cols.length - 1] + 1.25 * s) cols.push(lim); break; } cols.push(c); }
    // rows of 2.6-3 s, a cross street after every 3-4 of them, no first column round the plaza
    const rows = [], crossD = [], pit = (2.3 + 0.7 * clamp((dB - dA) / U / 60 - 0.3, 0, 1)) * pk * s;
    let run = 0, block = seed[1], after = true;
    for (let d = dA; d < dB; d += pit) {
      if (run >= block && dB - d > 2.5 * pit && Math.abs(d - plazaD) > plazaR + 1.4 * pit) { crossD.push(d - 0.12 * pit); d += 0.72 * pit; run = 0; block = 7 - block; after = true; }
      const plaza = Math.abs(d - plazaD) < plazaR + 0.2 * s;
      rows.push({ d, first: after && !plaza, plaza });
      after = plaza; run++;   // (the row after a crossing or the plaza stands on a corner)
    }
    const nr = rows.length, face = (x) => (x > 0 ? -1 : 1) * 1.12;   // (doors to the street, turned a little up the slope: you see a face, not a gable)
    // special buildings: block corners beside the main street, alternating sides, spread over the town
    const spots = [];
    for (let i = 0; i < hot.length; i++) {
      const want = (i + 0.6) / (hot.length + 0.2) * (nr - 1);
      let b = -1;
      for (let j = 1; j < nr; j++) if (!rows[j].plaza && !spots.some((p) => Math.abs(p.j - j) < 2) && (b < 0 || Math.abs(j - want) < Math.abs(b - want))) b = j;
      if (b >= 0) spots.push({ j: b, side: (i + seed[0]) % 2 ? 1 : -1, h: hot[i] });
    }
    for (const p of spots) { const r = 1.18 * s * (p.h.k || 1), x = p.side * (0.75 * U + 0.72 * r); put(p.h.type, r, x, rows[p.j].d, face(x), 'hot', { hot: p.h.kind }); }
    const tall = byHeight(T.houses, def);
    // EV and OTEL stand on the corners after a crossing, in turn
    let nl = 0;
    for (let j = 0; j < nr && nl < 14; j++) if (rows[j].first && j) for (const side of [-1, 1]) {
      const otel = nl % 4 >= 2, r = Math.max((otel ? rng.range(0.8, 1) * TOWN_LAD.otel : rng.range(0.75, 1) * TOWN_LAD.ev) * SR * Rb, (otel ? 1.3 : 1) * U), x = side * Math.min(hw - 0.55 * r, 0.82 * U + 0.6 * r);
      nl++;
      if (free(x, rows[j].d, r)) put(otel ? T.otel : tall[(nl + seed[2]) % Math.min(3, tall.length)], r, x, rows[j].d, face(x), 'lad');
    }
    // the houses: never the same type (nor nearly the same height) as the neighbour before it or beside it
    const last = {}, thin = nr * 2 * cols.length > TOWN_MAX_N;
    let count = solid.length;
    for (let j = 0; j < nr && count < TOWN_MAX_N; j++) for (let c = 0; c < cols.length; c++) for (const side of [-1, 1]) {
      const row = rows[j];
      if ((row.plaza && c === 0) || (thin && c > 0 && (j + (side > 0 ? 1 : 0) + c) % 2)) continue;
      const k = side * (c + 1), a = T.houses.filter((t) => t !== last[k] && t !== last[side * c]), b = a.filter((t) => t !== last[-k]), pool = b.length ? b : a.length ? a : T.houses;
      const type = pool[rng.int(0, pool.length - 1)];
      last[k] = type;
      const r = houseR(def(type), s, rng) * (c ? 1.08 : 1);
      const x = side * Math.min(hw - 0.45 * r, cols[c] + (c ? rng.range(-0.15, 0.15) * s : 0)), d = row.d + (c ? 0.35 * pit * (c % 2 ? 1 : 0) : 0) + rng.range(-0.06, 0.06) * pit;
      if (d > dB + 0.4 * U || !free(x, d, r)) continue;
      put(type, r, x, d, row.first && c === 0 ? face(x) * 0.45 : face(x) + rng.range(-0.1, 0.1), 'house');
      count++;
    }
    // street life: lamps on the kerb in turn, parked cars, a stall / bus stop at the crossings, decorated trees round the plaza
    let ns = 0;
    const street = (type, r, x, d, rot, role = 'street') => { if (type && (role === 'car' || ns < 24) && free(x, d, 0.5 * r)) { put(type, r, x, d, rot, role); if (role !== 'car') ns++; } };
    for (let j = 0; j < nr; j++) {
      const { d, plaza } = rows[j], side = j % 2 ? 1 : -1;
      if (!plaza && T.car.length && j % 3 !== 2) street(T.car[j % T.car.length], 0.36 * s, side * 0.5 * U, d + 0.3 * pit, rng.chance(0.5) ? 0 : Math.PI, 'car');
      if (nr < 14 || j % 2 === 0) for (const sd of nr < 9 ? [-1, 1] : [-side]) street(T.lamp, 0.5 * s, sd * 0.93 * U, d + 0.5 * pit, face(sd));
    }
    for (let i = 0; i < crossD.length; i++) street(T.street[i % T.street.length], 0.42 * s, (i % 2 ? 1 : -1) * 1.15 * U, crossD[i], face(i % 2 ? 1 : -1));
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI * 2, R = 0.4 * kr + 0.85 * U; street(i % 3 === 2 && T.street.length ? T.street[0] : T.tree, 0.46 * s, Math.sin(a) * Math.min(R, hw - 0.4 * U), plazaD + Math.cos(a) * R, a, 'plaza'); }
    return { items, crossD, plazaD: kule.d, plazaR, sh, Wt: Math.min(hw - 0.2, cols[cols.length - 1] + 1.1 * s), pitch: pit, U, count };
  }
}

// What you see from far up the slope: buildings that step up the banks on both sides (taller toward the back), pines and lamps between them, and the monument
// on the hill behind the finish. Scenery only: none of it stands where the ball can roll.
export function skyline({ d0, d1, length, hwAt, Ut, theme: T, rng, def, kale }) {
  const out = [], tall = byHeight(T.houses, def);
  const end = length + 1.5 * Ut, nRow = clamp(Math.round((end - d0) / (3.1 * Ut)), 5, 24), step = (end - d0) / nRow;
  const last = {};
  for (let i = 0; i < nRow; i++) for (const side of [-1, 1]) for (let t = 0; t < 3; t++) {
    const d = d0 + (i + 0.5 + (t % 2 ? 0.4 : 0)) * step + rng.range(-0.1, 0.1) * step, c = (FLAT[t][0] + FLAT[t][1]) / 2, x = side * (hwAt(d) + c * Ut);
    if (rng.chance(t ? 0.82 : 0.9)) {
      const pool = (t === 2 ? tall.slice(0, 2).concat(T.kule === 't_ferris_wheel' ? [] : T.kule) : T.houses).filter((e) => e !== last[side * (t + 1)]), type = pool[rng.int(0, pool.length - 1)];
      last[side * (t + 1)] = type;
      const D = def(type), h = [2.5, 3.3, 4.7][t] * rng.range(0.88, 1.15) * Ut, wide = 1.2 * Ut / BODY;   // (the flat is 2.5-2.8 Ut deep: a wider building would hang over its edge)
      out.push({ type, r: Math.min(h * D.radius / D.height, wide), x, d, rot: (side > 0 ? -1 : 1) * rng.range(0.7, 1.15), role: 'sky' });
    }
    if (!t && T.pine) for (const f of [0.1, 0.45, 0.8]) if (rng.chance(0.75)) out.push({ type: T.pine, r: rng.range(0.42, 0.62) * Ut, x: side * (hwAt(d) + rng.range(0.66, 0.85) * Ut), d: d + (f - 0.4) * step, rot: f * 9, role: 'sky' });   // (the hem of the banks)
    if (t && T.pine && rng.chance(0.55)) out.push({ type: T.pine, r: rng.range(0.6, 1) * Ut, x: side * (hwAt(d) + (FLAT[t][0] + (t ? 0.2 : 0.35)) * Ut), d: d + 0.5 * step, rot: rng.range(0, 6), role: 'sky' });
    if (!t && T.lamp && i % 2 === 0) out.push({ type: T.lamp, r: 0.62 * Ut, x: side * (hwAt(d) + 1.2 * Ut), d: d - 0.5 * step, rot: 0, role: 'sky' });
  }
  const hill = T.hill.find((h) => h !== kale) || T.kale || T.kule, H = def(hill), hh = Math.max(7.5 * Ut, 26), r = hh * H.radius / H.height, D = length + 3.1 * Ut + 0.5 * r;
  out.push({ type: hill, r, x: 0, d: D, rot: 0, role: 'hill' });
  // its shoulders: two lower towers and pines, so the hill reads as part of the town and not as a statue in a field
  for (const side of [-1, 1]) {
    const e = tall[side > 0 ? 0 : 1 % tall.length], q = def(e);
    out.push({ type: e, r: 3.6 * Ut * q.radius / q.height, x: side * (0.55 * r + 2 * Ut), d: D - 0.6 * Ut, rot: -side * 0.5, role: 'sky' });
    if (T.pine) for (let i = 0; i < 4; i++) out.push({ type: T.pine, r: rng.range(0.8, 1.2) * Ut, x: side * (0.5 * r + (0.6 + i * 1.15) * Ut), d: D - (1.6 + (i % 2) * 0.7) * Ut, rot: i, role: 'sky' });
  }
  // houses up its face on both sides, the middle stays open: a ball that wins still rolls a little way past the finish
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
    const e = T.houses[(i + (side > 0 ? 2 : 0)) % T.houses.length], q = def(e), row = i % 2;
    out.push({ type: e, r: Math.min(2.6 * Ut * q.radius / q.height, 1.7 * Ut), x: side * (2.9 + i * 0.95) * Ut, d: length + (1.2 + row * 1.5) * Ut, rot: -side * 0.4, role: 'sky' });
  }
  return out;
}
