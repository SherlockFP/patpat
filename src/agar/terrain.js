// KARTOPU ARENA - seeded terrain: ice patches (slippery), deep-snow zones (slow, slow mass gain), snow-drift ramps (launch) and speed pads (short HIZ boost).
// Both host and clients generate the same layout from one integer seed, so only the seed travels over the network.
export const NICE = 30, NDEEP = 26, NRAMP = 18;
/** HIZ PEDİ: NPAD pads of radius PAD_R; rolling over a lit one gives PAD_T s of the HIZ power-up (+45%), then it stays dark for PAD_CD s */
export const NPAD = 10, PAD_R = 5, PAD_T = 2, PAD_CD = 10;
import { CS, SNOW, WALL, WALL_R, mapById } from './maps.js';
const FAN = [0.5, 1.05, 1.6, 2.2, 2.8]; // bot steering: how far to turn when the way ahead is walled

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export class Terrain {
  constructor(R) {
    this.R = R; this.grid = null; this.walls = false; this.n = 0;
    this.nIce = NICE; this.nDeep = NDEEP; this.nRamp = NRAMP; this.nPad = NPAD;
    this.houses = []; this.stalls = []; this.awnings = []; this.ponds = [];
    this.ice = new Float32Array(NICE * 3);
    this.deep = new Float32Array(NDEEP * 3);
    this.ramp = new Float32Array(NRAMP * 3);
    this.pad = new Float32Array(NPAD * 3); // x, z, arrow angle
  }

  gen(seed, mapId = 'classic') {
    const map = mapById(mapId), rnd = mulberry(seed | 0), R = (this.R = map.r);
    this.houses.length = this.stalls.length = this.awnings.length = this.ponds.length = 0;
    this.grid = null; this.walls = false;
    if (map.gen) { // mask maps: the circle arrays are parked far outside the field
      for (const a of [this.ice, this.deep, this.ramp, this.pad]) for (let i = 0; i < a.length; i += 3) { a[i] = a[i + 1] = 1e6; a[i + 2] = 0; }
      this.nIce = this.nDeep = this.nRamp = this.nPad = 0;
      this.n = Math.ceil((2 * R) / CS); this.grid = new Uint8Array(this.n * this.n);
      map.gen(this, rnd);
      this.walls = this.houses.length > 0;
      return;
    }
    this.nIce = NICE; this.nDeep = NDEEP; this.nRamp = NRAMP; this.nPad = NPAD;
    const fill = (arr, n, rLo, rHi, edge) => {
      for (let i = 0; i < n; i++) {
        const r = rLo + rnd() * (rHi - rLo);
        const a = rnd() * 6.2832, d = Math.sqrt(rnd()) * (R - edge - r);
        arr[i * 3] = Math.cos(a) * d; arr[i * 3 + 1] = Math.sin(a) * d; arr[i * 3 + 2] = r;
      }
    };
    fill(this.ice, NICE, 35, 95, 40);
    fill(this.deep, NDEEP, 30, 75, 40);
    fill(this.ramp, NRAMP, 7, 11, 30);
    // keep the very centre (storm start) free of ramps
    for (let i = 0; i < NRAMP; i++) if (Math.hypot(this.ramp[i * 3], this.ramp[i * 3 + 1]) < 40) this.ramp[i * 3] += 80;
    // pads last (the rnd stream above is unchanged, so old layouts stay the same); re-roll until it sits on plain snow away from ramps
    for (let i = 0; i < NPAD; i++) {
      let x = 0, z = 0;
      for (let k = 0; k < 20; k++) { const a = rnd() * 6.2832, d = 60 + Math.sqrt(rnd()) * (R - 120); x = Math.cos(a) * d; z = Math.sin(a) * d; if (this.zone(x, z) === 0 && this.rampAt(x, z, PAD_R * 4) < 0) break; }
      this.pad[i * 3] = x; this.pad[i * 3 + 1] = z; this.pad[i * 3 + 2] = rnd() * 6.2832;
    }
  }

  /** write one value into the mask cells of a world rectangle (`only` = write over that value alone) */
  fill(x0, z0, x1, z1, v, only) {
    const n = this.n, R = this.R;
    for (let j = Math.max(0, Math.round((z0 + R) / CS)); j < Math.min(n, Math.round((z1 + R) / CS)); j++)
      for (let i = Math.max(0, Math.round((x0 + R) / CS)); i < Math.min(n, Math.round((x1 + R) / CS)); i++) if (only === undefined || this.grid[j * n + i] === only) this.grid[j * n + i] = v;
  }

  setPads(list) { this.nPad = Math.min(NPAD, list.length); for (let i = 0; i < this.nPad; i++) this.pad.set(list[i], i * 3); }

  isWall(x, z) {
    if (!this.grid) return false;
    const i = Math.floor((x + this.R) / CS), j = Math.floor((z + this.R) / CS);
    return i >= 0 && j >= 0 && i < this.n && j < this.n && this.grid[j * this.n + i] === WALL;
  }
  /** a wall within pad of (x, z)? (the square round it: cheap, a little strict) */
  solid(x, z, pad) {
    if (!this.walls) return false;
    const n = this.n, R = this.R;
    const i1 = Math.min(n - 1, Math.floor((x + pad + R) / CS)), j1 = Math.min(n - 1, Math.floor((z + pad + R) / CS));
    for (let j = Math.max(0, Math.floor((z - pad + R) / CS)); j <= j1; j++) for (let i = Math.max(0, Math.floor((x - pad + R) / CS)); i <= i1; i++) if (this.grid[j * n + i] === WALL) return true;
    return false;
  }
  /** move p {x, z} to the nearest spot with no wall within pad (rings of 8 m) */
  free(p, pad) {
    if (!this.solid(p.x, p.z, pad)) return p;
    for (let d = CS; d <= 160; d += CS) for (let k = 0; k < 8; k++) {
      const x = p.x + Math.cos(k * 0.7854) * d, z = p.z + Math.sin(k * 0.7854) * d;
      if (!this.solid(x, z, pad)) { p.x = x; p.z = z; return p; }
    }
    p.x = p.z = 0; // (every map keeps its centre open)
    return p;
  }
  /** push a ball {x, z, r} out of every wall cell it overlaps; true if it was pushed */
  resolve(c) {
    const n = this.n, R = this.R, r = Math.min(c.r, WALL_R), g = this.grid;
    let hit = false;
    for (let pass = 0; pass < 2; pass++) {
      const i1 = Math.min(n - 1, Math.floor((c.x + r + R) / CS)), j1 = Math.min(n - 1, Math.floor((c.z + r + R) / CS));
      let again = false;
      for (let j = Math.max(0, Math.floor((c.z - r + R) / CS)); j <= j1; j++) {
        for (let i = Math.max(0, Math.floor((c.x - r + R) / CS)); i <= i1; i++) {
          if (g[j * n + i] !== WALL) continue;
          const x0 = i * CS - R, z0 = j * CS - R, x1 = x0 + CS, z1 = z0 + CS;
          const dx = c.x - (c.x < x0 ? x0 : c.x > x1 ? x1 : c.x), dz = c.z - (c.z < z0 ? z0 : c.z > z1 ? z1 : c.z), d2 = dx * dx + dz * dz;
          if (d2 >= r * r) continue;
          if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (r - d) / d; c.x += dx * k; c.z += dz * k; } else { // the centre is inside: out through the nearest open face
            let best = 1e9, bx = c.x, bz = c.z;
            if (i > 0 && g[j * n + i - 1] !== WALL && c.x - x0 < best) { best = c.x - x0; bx = x0 - r; bz = c.z; }
            if (i < n - 1 && g[j * n + i + 1] !== WALL && x1 - c.x < best) { best = x1 - c.x; bx = x1 + r; bz = c.z; }
            if (j > 0 && g[(j - 1) * n + i] !== WALL && c.z - z0 < best) { best = c.z - z0; bx = c.x; bz = z0 - r; }
            if (j < n - 1 && g[(j + 1) * n + i] !== WALL && z1 - c.z < best) { best = z1 - c.z; bx = c.x; bz = z1 + r; }
            if (best === 1e9) { bx = c.x + (x0 < 0 ? CS : -CS); again = true; }
            c.x = bx; c.z = bz;
          }
          hit = true;
        }
      }
      if (!again) break;
    }
    return hit;
  }
  /** nothing solid on the straight line? */
  los(x0, z0, x1, z1) {
    if (!this.walls) return true;
    const dx = x1 - x0, dz = z1 - z0, k = Math.ceil(Math.sqrt(dx * dx + dz * dz) / (CS * 0.75));
    for (let s = 1; s < k; s++) if (this.isWall(x0 + (dx * s) / k, z0 + (dz * s) / k)) return false;
    return true;
  }
  clearWay(x, z, dx, dz, r, len) {
    const px = -dz * r, pz = dx * r;
    for (let s = CS * 0.5; s <= len; s += CS * 0.75) {
      const ax = x + dx * s, az = z + dz * s;
      if (this.isWall(ax, az) || this.isWall(ax + px, az + pz) || this.isWall(ax - px, az - pz)) return false;
    }
    return true;
  }
  /** bots see walls: keep the wanted direction if it is open one cell-run ahead, else turn to the freer side (out = {x, z, side}) */
  steer(x, z, dx, dz, r, side, out) {
    const w = Math.min(r, WALL_R) * 0.85, len = w + CS * 2.5;
    out.x = dx; out.z = dz; out.side = side;
    if (this.clearWay(x, z, dx, dz, w, len)) return out;
    for (let k = 0; k < FAN.length; k++) {
      for (let q = 0; q < 2; q++) {
        const sg = q ? -side : side, a = FAN[k] * sg, c = Math.cos(a), s = Math.sin(a), nx = dx * c - dz * s, nz = dx * s + dz * c;
        if (this.clearWay(x, z, nx, nz, w, len)) { out.x = nx; out.z = nz; out.side = sg; return out; }
      }
    }
    out.x = -dx; out.z = -dz; out.side = -side;
    return out;
  }

  /** 0 plain snow, 1 ice, 2 deep snow; mask maps add 3 / 4 current north / south, 5 wall, 6 under an awning */
  zone(x, z) {
    if (this.grid) {
      const i = Math.floor((x + this.R) / CS), j = Math.floor((z + this.R) / CS);
      return i >= 0 && j >= 0 && i < this.n && j < this.n ? this.grid[j * this.n + i] : SNOW;
    }
    const ice = this.ice;
    for (let i = 0; i < NICE; i++) { const dx = x - ice[i * 3], dz = z - ice[i * 3 + 1], r = ice[i * 3 + 2]; if (dx * dx + dz * dz < r * r) return 1; }
    const dp = this.deep;
    for (let i = 0; i < NDEEP; i++) { const dx = x - dp[i * 3], dz = z - dp[i * 3 + 1], r = dp[i * 3 + 2]; if (dx * dx + dz * dz < r * r) return 2; }
    return 0;
  }

  /** index of the ramp under (x,z) with a ball radius r, or -1 */
  rampAt(x, z, r) {
    const rp = this.ramp;
    for (let i = 0; i < NRAMP; i++) { const dx = x - rp[i * 3], dz = z - rp[i * 3 + 1], q = rp[i * 3 + 2] + r * 0.3; if (dx * dx + dz * dz < q * q) return i; }
    return -1;
  }

  /** index of the speed pad under (x,z) with a ball radius r, or -1 */
  padAt(x, z, r) {
    const pd = this.pad, q = PAD_R + r * 0.3;
    for (let i = 0; i < NPAD; i++) { const dx = x - pd[i * 3], dz = z - pd[i * 3 + 1]; if (dx * dx + dz * dz < q * q) return i; }
    return -1;
  }
}
