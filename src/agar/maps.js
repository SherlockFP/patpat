// KARTOPU ARENA maps: one data row per map and the pure generators that write a map's cell mask (no THREE / DOM: runs under node).
// Host and clients build the same map from (mapId, seed), so only those two travel over the network.
import { MAP_IDS } from './proto.js';

export const CS = 8; // mask cell (m)
export const SNOW = 0, ICE = 1, DEEP = 2, CUR_N = 3, CUR_S = 4, WALL = 5, AWNING = 6;
/** wall collisions never use a radius above this: a giant ball still fits the wide alleys (48 m) */
export const WALL_R = 22;

// ---- classic: the layout the arena always had (forts, snow burrows)
const FORT_POS = [[0, -520], [450, 260], [-450, 260]];
const hyp = (x, z) => Math.sqrt(x * x + z * z);
const BUR = (() => { const a = []; for (let k = 0; k < 8; k++) { const an = 0.35 + k * 0.7854 + (k % 2) * 0.12; let d = 330 + ((k * 3) % 4) * 140; for (let t = 0; t < 4; t++) { const x = Math.cos(an) * d, z = Math.sin(an) * d; if (FORT_POS.some(([fx, fz]) => hyp(x - fx, z - fz) < 90)) d += 110; } a.push([Math.cos(an) * d, Math.sin(an) * d]); } return a; })();

// ---- GECE ÇARŞISI: alleys on a grid (line centre, width), houses fill the blocks, five squares
// widths: narrow 8 (ball mass < ~170), middle 16 (< ~700), wide 48 (everybody, see WALL_R)
const LINES = (() => { const half = [[140, 8], [264, 16], [416, 48], [556, 8], [680, 16], [804, 8]]; return half.map(([x, w]) => [-x, w]).reverse().concat([[0, 48]], half); })();
export const SQUARES = [[0, 0, 108], [416, 0, 92], [-416, 0, 92], [0, 416, 92], [0, -416, 92]]; // x, z, radius
const HOUSE_R = 904; // houses end here: the open rim outside keeps the map edge free of traps
const rectDist = (x0, z0, x1, z1, x, z) => hyp(x - Math.max(x0, Math.min(x1, x)), z - Math.max(z0, Math.min(z1, z)));
const snap = (v) => Math.round(v / CS) * CS;

function genCarsi(T, rnd) {
  const houses = T.houses;
  for (let i = 0; i + 1 < LINES.length; i++) for (let j = 0; j + 1 < LINES.length; j++) {
    const bx0 = LINES[i][0] + LINES[i][1] / 2, bx1 = LINES[i + 1][0] - LINES[i + 1][1] / 2;
    const bz0 = LINES[j][0] + LINES[j][1] / 2, bz1 = LINES[j + 1][0] - LINES[j + 1][1] / 2;
    const nx = Math.max(1, Math.round((bx1 - bx0) / 38)), nz = Math.max(1, Math.round((bz1 - bz0) / 38));
    for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
      const x0 = snap(bx0 + ((bx1 - bx0) * a) / nx), x1 = snap(bx0 + ((bx1 - bx0) * (a + 1)) / nx);
      const z0 = snap(bz0 + ((bz1 - bz0) * b) / nz), z1 = snap(bz0 + ((bz1 - bz0) * (b + 1)) / nz);
      const h = rnd(); // (always drawn: the stream does not depend on which houses survive)
      if (hyp(Math.max(Math.abs(x0), Math.abs(x1)), Math.max(Math.abs(z0), Math.abs(z1))) > HOUSE_R) continue;
      if (SQUARES.some(([sx, sz, r]) => rectDist(x0, z0, x1, z1, sx, sz) < r)) continue;
      houses.push({ x0, z0, x1, z1, h });
      T.fill(x0, z0, x1, z1, WALL);
    }
  }
  // market stalls and food carts round each square: solid, one mask cell each, never in the mouth of an alley
  for (const [sx, sz, r] of SQUARES) for (let k = 0; k < 8; k++) {
    const a = (k + 0.5) * 0.7854, x = Math.floor((sx + Math.cos(a) * r * 0.66) / CS) * CS, z = Math.floor((sz + Math.sin(a) * r * 0.66) / CS) * CS;
    T.fill(x, z, x + CS, z + CS, WALL);
    T.stalls.push({ x: x + CS / 2, z: z + CS / 2, a: Math.atan2(sx - x, sz - z), cart: k % 3 === 2 });
  }
  // awnings over stretches of the narrow alleys (between two crossings): whoever is inside is hidden from afar
  for (const [at, w] of LINES) {
    if (w !== 8) continue;
    for (let j = 0; j + 1 < LINES.length; j++) {
      const a = LINES[j][0] + LINES[j][1] / 2, b = LINES[j + 1][0] - LINES[j + 1][1] / 2;
      for (const vert of [true, false]) {
        const take = rnd() < 0.55, mid = (a + b) / 2;
        if (!take || Math.abs(mid) > 700 || Math.abs(at) > 700) continue;
        const r = vert ? [at - w / 2, mid - 28, at + w / 2, mid + 28] : [mid - 28, at - w / 2, mid + 28, at + w / 2];
        T.awnings.push({ x0: r[0], z0: r[1], x1: r[2], z1: r[3], vert, c: (rnd() * 3) | 0 });
        T.fill(r[0], r[1], r[2], r[3], AWNING, SNOW);
      }
    }
  }
  // speed pads at the wide crossroads between the squares
  T.setPads([[208, 0, 1], [-208, 0, -1], [0, 208, 0], [0, -208, 2], [624, 0, 1], [-624, 0, -1], [0, 624, 0], [0, -624, 2]].map(([x, z, q]) => [x, z, q * 1.5708]));
}

// ---- BOĞAZ: two shores and a strait of ice in an S, three bridges, the current goes north on the west half and south on the east half
export const STRAIT_W = 190, BRIDGE_W = 30, BRIDGES = [-540, 0, 540], FERRY_LANES = [-270, -790, 790];
export const straitX = (z) => 170 * Math.sin(z / 420);
/** unit vector of the current at z on the north-going side (south-going: negated) */
export function flowAt(z, zone, out) {
  const t = (170 / 420) * Math.cos(z / 420), l = hyp(t, 1), s = zone === CUR_N ? -1 : 1;
  out.x = (s * t) / l; out.z = s / l; return out;
}
function genBogaz(T) {
  const n = T.n, R = T.R;
  for (let j = 0; j < n; j++) {
    const z = -R + (j + 0.5) * CS;
    if (BRIDGES.some((b) => Math.abs(z - b) < BRIDGE_W)) continue;
    const cx = straitX(z);
    for (let i = 0; i < n; i++) { const x = -R + (i + 0.5) * CS; if (Math.abs(x - cx) < STRAIT_W) T.grid[j * n + i] = x < cx ? CUR_N : CUR_S; }
  }
  const pads = [];
  for (const b of BRIDGES) { const cx = straitX(b); pads.push([cx - STRAIT_W - 24, b, 1.5708], [cx + STRAIT_W + 24, b, -1.5708]); }
  T.setPads(pads);
}

// ---- KAR KÜRESİ: a small round bowl under glass with one toy village; the ground tilts, and every so often it is shaken
export const TILT_EVERY = 26, TILT_T = 6, TILT_WARN = 2, SHAKE_EVERY = 75, SHAKE_T = 3;
function genKure(T, rnd) {
  const n = T.n, R = T.R;
  for (let k = 0; k < 9; k++) { // frozen ponds round the village
    const a = (k / 9) * 6.2832 + rnd() * 0.3, d = 230 + rnd() * 300, x = Math.cos(a) * d, z = Math.sin(a) * d, r = 34 + rnd() * 40;
    T.ponds.push([x, z, r]);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const dx = -R + (i + 0.5) * CS - x, dz = -R + (j + 0.5) * CS - z; if (dx * dx + dz * dz < r * r) T.grid[j * n + i] = ICE; }
  }
  T.setPads([0, 1, 2, 3, 4, 5].map((k) => [Math.cos(k * 1.0472) * 420, Math.sin(k * 1.0472) * 420, k * 1.0472]));
}

// rows: r = playable radius, forts, burrows, ring = possible BUZ ÇEMBERİ centres (null = anywhere near the middle), food = live pellets (share of the pool),
// pop = balls on the field, unlock = player level, ev = which arena events run here, hud = the colour of its chip on the title card
export const MAPS = [
  { id: 'classic', name: 'KLASİK', unlock: 0, r: 1100, forts: FORT_POS, bur: BUR, ring: null, food: 1, pop: null, ev: { town: true, av: true, boss: true, storm: true, rain: true }, hud: '#cfe4ff', gen: null },
  { id: 'carsi', hint: 'Dar sokakta büyükler sıkışır, tentenin altında saklanırsın!', name: 'GECE ÇARŞISI', unlock: 5, r: 1000, forts: [[0, 0], [0, -416], [0, 416]], bur: [[416, -50], [416, 50], [-416, -50], [-416, 50], [50, 416], [-50, 416], [50, -416], [-50, -416]], ring: SQUARES.map(([x, z]) => [x, z]), food: 0.75, pop: 40, ev: { rain: true }, hud: '#4a4f9e', gen: genCarsi },
  { id: 'bogaz', hint: 'Akıntı taşır, köprüden geç, vapura dikkat!', name: 'BOĞAZ', unlock: 20, r: 1100, forts: [[-640, -270], [640, 270], [straitX(270), 270]], bur: [[-560, 180], [-500, -640], [-760, 420], [-430, 700], [560, -180], [500, 640], [760, -420], [430, -700]], ring: [[-520, 0], [520, 0], [-500, -500], [500, 500]], food: 1, pop: null, ev: { rain: true, storm: true, boss: true }, hud: '#2f9fc4', gen: genBogaz },
  { id: 'kure', hint: 'Küre eğilir ve sallanır: sıkı tutun!', name: 'KAR KÜRESİ', unlock: 35, r: 700, forts: [[0, 0], [9e4, 9e4], [-9e4, 9e4]], bur: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [Math.cos(k * 0.7854 + 0.4) * 300, Math.sin(k * 0.7854 + 0.4) * 300]), ring: [[0, 0]], food: 0.4, pop: 22, ev: { rain: true, boss: true }, hud: '#b48ae0', gen: genKure },
];
export const mapById = (id) => MAPS[Math.max(0, MAP_IDS.indexOf(id))];
export const unlockedMaps = (level) => MAPS.filter((m) => level >= m.unlock);
/** GÜNÜN HARİTASI: the same for a player all day, walks through the unlocked maps */
export function mapOfDay(level, date = new Date()) {
  const open = unlockedMaps(level), day = Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
  return open[day % open.length].id;
}
