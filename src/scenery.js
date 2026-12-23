// scenery.js — themes, sky, lighting, mountains and bank decoration around the valley.
//
// API (main.js):
//   import { Scenery, themeForLevel, THEMES } from './scenery.js';
//   const theme = themeForLevel(level, daily);
//   const scenery = new Scenery(scene, { world, lib, theme });   // after `new World(...)`
//   scenery.update(dt, camera, ball);                            // every frame, after the camera moved
//   scenery.dispose();                                           // before building the next world
//
// Theme object fields: id, name (Turkish), skyTop/skyMid/horizon/fog (hex), hemiSky/hemiGround/hemiIntensity,
// sunColor/sunIntensity/sunDir (light direction, from the scene towards the light), disc ('sun'|'moon'|null) with
// discDir/discSize/discColor/discGlow/glow (visual disc, placed where a portrait camera can see it), snowfall (0..1),
// windX/snowSpeed (m/s), stars, aurora, clouds (0..1), cloudColor, rock/snow (mountain tints), birds, and the hint
// `fogScale` (main.js may multiply its fog near/far by it; the blizzard is 0.55), ufo (night only).
//
// Budget: a handful of draw calls, ~25-38k triangles built / ~16-19k drawn, no shadow maps, no per-frame allocations.
// World z = -d (downhill distance d), like world.js. The ridges are built in chunks that stream in ahead of the ball and
// recycle behind it (every world: a DAĞ, ÇIĞ SONSUZ, the lobby). The old finite-valley set (gate banners, lake, ski lift,
// scenery easter eggs) was unreachable and is gone; git history has it if a later round brings the eggs back.

import * as THREE from 'three';
import { makeRng } from './rng.js';
import { t } from './i18n.js';
import { ENDLESS_BAND, ENDLESS_BANDS } from './cigplan.js';
import { REGIONS, regionOf } from './regions.js';
import { kit as kitDef, kitMaterial } from './assets.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------------------------------------------------------
// Themes
// ---------------------------------------------------------------------------------------------------------------

export const THEMES = [
  {
    id: 'day', name: 'Güneşli',
    skyTop: 0x5fa8ff, skyMid: 0xa9d4ff, horizon: 0xdcefff, fog: 0xdcefff,
    hemiSky: 0xffffff, hemiGround: 0xaec3e3, hemiIntensity: 1.55,
    sunColor: 0xfff1dc, sunIntensity: 1.9, sunDir: [0.25, 1, 0.6],
    disc: 'sun', discDir: [-0.3, 0.36, -1], discSize: 150, discColor: 0xfff4c8, discGlow: 0xfff0b0, glow: 0.22,
    snowfall: 0.14, windX: 1.5, snowSpeed: 2.0, stars: false, aurora: false,
    clouds: 0.55, cloudColor: 0xffffff, rock: 0x8fa3bf, snow: 0xffffff, birds: true, fogScale: 1,
  },
  {
    id: 'sunset', name: 'Gün Batımı',
    skyTop: 0x2f2d7a, skyMid: 0xc4558f, horizon: 0xffc08a, fog: 0xffc08a,
    hemiSky: 0xf4ecff, hemiGround: 0x8f9ad0, hemiIntensity: 1.95,
    sunColor: 0xffc290, sunIntensity: 2.1, sunDir: [0.75, 0.42, 0.5],
    disc: 'sun', discDir: [-0.1, 0.1, -1], discSize: 330, discColor: 0xffc27a, discGlow: 0xffa050, glow: 0.95,
    snowfall: 0.1, windX: 1.0, snowSpeed: 1.8, stars: false, aurora: false,
    clouds: 0.6, cloudColor: 0xffb3a0, rock: 0x7d6fa3, snow: 0xffe9e2, birds: true, fogScale: 1,
  },
  {
    id: 'night', name: 'Gece',
    skyTop: 0x050c2a, skyMid: 0x142a6a, horizon: 0x3d62a8, fog: 0x3d62a8,
    hemiSky: 0xa9c0ff, hemiGround: 0x44588f, hemiIntensity: 1.6,
    sunColor: 0xbfd0ff, sunIntensity: 1.15, sunDir: [-0.3, 0.85, 0.5],
    disc: 'moon', discDir: [0.24, 0.22, -1], discSize: 190, discColor: 0xf2f6ff, discGlow: 0x9db8ff, glow: 0.2,
    snowfall: 0.22, windX: 1.2, snowSpeed: 1.8, stars: true, aurora: true,
    clouds: 0.28, cloudColor: 0xa8bce6, rock: 0x4a5f92, snow: 0xdbe6ff, birds: false, ufo: true, fogScale: 1,
  },
  {
    id: 'blizzard', name: 'Tipi',
    skyTop: 0x8e9bb0, skyMid: 0xb9c3d1, horizon: 0xdfe5ec, fog: 0xdfe5ec,
    hemiSky: 0xf2f6fb, hemiGround: 0xb7c2d2, hemiIntensity: 1.7,
    sunColor: 0xffffff, sunIntensity: 0.75, sunDir: [0.2, 1, 0.4],
    disc: null, discDir: [0, 0.3, -1], discSize: 0, discColor: 0xffffff, discGlow: 0xffffff, glow: 0,
    snowfall: 1, windX: 17, snowSpeed: 7.5, stars: false, aurora: false,
    clouds: 0.9, cloudColor: 0xd5dce6, rock: 0x8c97a8, snow: 0xf2f6fb, birds: false, fogScale: 0.55,
  },
  {
    id: 'pink', name: 'Pembe Şafak',
    skyTop: 0x5b6fd0, skyMid: 0xf2a2cf, horizon: 0xffe0e6, fog: 0xffe0e6,
    hemiSky: 0xf2eeff, hemiGround: 0xb7a4e2, hemiIntensity: 1.85,
    sunColor: 0xffd8b8, sunIntensity: 1.8, sunDir: [0.45, 0.75, 0.5],
    disc: 'sun', discDir: [0.14, 0.1, -1], discSize: 250, discColor: 0xffe2b0, discGlow: 0xffb8c8, glow: 0.7,
    snowfall: 0.16, windX: 1.0, snowSpeed: 1.8, stars: false, aurora: false,
    clouds: 0.7, cloudColor: 0xffd0e6, rock: 0x8a7db0, snow: 0xfff0f6, birds: true, fogScale: 1,
  },
  {
    id: 'crystal', name: 'Kristal Gün',
    skyTop: 0x2d86ff, skyMid: 0x6fc1ff, horizon: 0xcff3ff, fog: 0xcff3ff,
    hemiSky: 0xeaffff, hemiGround: 0x9fd0f0, hemiIntensity: 1.6,
    sunColor: 0xffffff, sunIntensity: 2.0, sunDir: [-0.2, 1, 0.55],
    disc: 'sun', discDir: [0.32, 0.4, -1], discSize: 140, discColor: 0xffffff, discGlow: 0xcfeaff, glow: 0.18,
    snowfall: 0.3, windX: 0.6, snowSpeed: 1.4, stars: false, aurora: false,
    clouds: 0.35, cloudColor: 0xf2fbff, rock: 0x6f98c9, snow: 0xffffff, birds: true, fogScale: 1,
  },
];

// public/sky/<id>.jpg panoramas for the matching themes (same files and mapping idea as the Rush chapter backdrops in runner/biomes.js)
const SKY_OF = { dawn: 'dawn', canyon: 'canyon', nightcity: 'night', volcano: 'volcano', sakura: 'sakura', neon: 'neon', space: 'space' };
export const SKY_CYCLE = ['dawn', 'canyon', 'night', 'volcano', 'sakura', 'neon', 'space'];   // endless: tier 2, 3, ... (tier 1 keeps the colour sky)
export const skyOfTheme = (th) => SKY_OF[th && th.id] || null;

const THEME_BY_ID = {};
for (const t of THEMES) THEME_BY_ID[t.id] = t;

// Every 5 mountains a new place (regions.js names the sky: palette, snow colour, a tint on every prop); canyon, night city, sakura and neon still serve ÇIĞ SONSUZ.
// (Mountains 1-5 keep the old cycle below. `pt` = prop tint [r,g,b] multiplied into every prop; not part of THEMES, so the daily pick does not change.)
const D = THEMES[0];
const SKIES = [
  { ...D, id: 'dawn', name: 'Şafak Köyü', hemiIntensity: 1.95, skyTop: 0x5a86e0, skyMid: 0xf0b0c0, horizon: 0xffe4d0, fog: 0xffe4d0, hemiSky: 0xf4f2ff, hemiGround: 0xa8b4e0, sunColor: 0xffdcb4, sunDir: [0.55, 0.6, 0.5], discColor: 0xffe0b0, discGlow: 0xffb78a, glow: 0.7, cloudColor: 0xffd4c4, rock: 0x8a8ab8, snow: 0xf8faff, pt: [1.04, 1, 0.97] },
  { ...D, id: 'canyon', name: 'Kanyon', hemiIntensity: 1.95, skyTop: 0x3e7fd0, skyMid: 0xa8d0f0, horizon: 0xffe6cc, fog: 0xffe6cc, hemiSky: 0xfdf6f0, hemiGround: 0xb8a8c0, sunColor: 0xffe4c0, sunDir: [0.6, 0.55, 0.4], discColor: 0xffd9a0, discGlow: 0xff9a50, glow: 0.6, cloudColor: 0xffe8d8, rock: 0xb4623e, snow: 0xfffaf4, pt: [1.02, 0.96, 0.9] },
  { ...THEMES[2], id: 'nightcity', name: 'Gece Şehri', skyTop: 0x0a0a30, skyMid: 0x2c2a78, horizon: 0x5654a8, fog: 0x5654a8, hemiSky: 0xb4c4f4, hemiGround: 0x4a4a80, hemiIntensity: 1.55, rock: 0x3c3a70, snow: 0xe0e8ff, pt: [1.04, 1, 0.98] },
  { ...D, id: 'volcano', name: 'Yanardağ Külü', skyTop: 0x241a34, skyMid: 0x7a3448, horizon: 0xb87478, fog: 0xb87478, hemiSky: 0xc4d0ee, hemiGround: 0x684850, hemiIntensity: 1.5, sunColor: 0xffb494, sunIntensity: 1.1, sunDir: [0.5, 0.45, 0.5], discColor: 0xffb070, discGlow: 0xff5a30, glow: 0.8, snowfall: 0.35, clouds: 0.8, cloudColor: 0x7a5a66, rock: 0x4a3840, snow: 0xe4e8f4, birds: false, fogScale: 1, pt: [1.04, 0.96, 0.92] },
  { ...THEMES[4], id: 'sakura', name: 'Sakura', skyTop: 0x6a92e0, skyMid: 0xf8b8d8, horizon: 0xffe6f0, fog: 0xffe6f0, hemiSky: 0xf6f4ff, hemiGround: 0xaab0e0, hemiIntensity: 1.85, rock: 0x9a84b4, snow: 0xfbf8ff, pt: [1.04, 0.97, 1] },
  { ...D, id: 'neon', name: 'Neon', skyTop: 0x140a44, skyMid: 0x6a2aa0, horizon: 0x3a62b8, fog: 0x3a62b8, hemiSky: 0xc4ccff, hemiGround: 0x3a3a86, hemiIntensity: 1.5, sunColor: 0xc8d8ff, sunIntensity: 1.2, sunDir: [-0.4, 0.8, 0.5], disc: 'moon', discColor: 0xff9aeb, discGlow: 0x30e8ff, glow: 0.6, stars: true, aurora: true, snowfall: 0.2, birds: false, clouds: 0.3, cloudColor: 0xb89aff, rock: 0x45308c, snow: 0xe4ecff, pt: [1.02, 0.98, 1.04] },
  { ...THEMES[2], id: 'space', name: 'Uzay', skyTop: 0x02030c, skyMid: 0x101a48, horizon: 0x34508c, fog: 0x34508c, hemiSky: 0xbac8f4, hemiGround: 0x32406c, hemiIntensity: 1.55, sunColor: 0xd8e2ff, disc: 'moon', discSize: 260, rock: 0x4a5c92, snow: 0xe4ecff, snowfall: 0.12, clouds: 0.1, ufo: false, pt: [1.06, 1, 0.96] },
  { ...D, id: 'liman', name: 'Buz Limanı', skyTop: 0x3a6ea8, skyMid: 0x9cc8e0, horizon: 0xdcecf4, fog: 0xdcecf4, hemiSky: 0xeef8ff, hemiGround: 0x86a8c4, hemiIntensity: 1.8, sunColor: 0xfff0e0, sunDir: [0.7, 0.45, 0.4], discColor: 0xfff0d8, discGlow: 0xffd8b0, glow: 0.45, snowfall: 0.28, windX: 7, clouds: 0.7, cloudColor: 0xe0eef6, rock: 0x5a7890, snow: 0xeaf8ff, pt: [0.95, 1, 1.05] },
  { ...THEMES[2], id: 'pazar', name: 'Gece Pazarı', skyTop: 0x070620, skyMid: 0x241a54, horizon: 0x3e2c68, fog: 0x3e2c68, hemiSky: 0xd8c8ff, hemiGround: 0x584478, hemiIntensity: 1.55, sunColor: 0xffc48a, sunIntensity: 1.2, discColor: 0xfff0d0, discGlow: 0xffb060, glow: 0.3, snowfall: 0.14, aurora: false, ufo: false, rock: 0x3c3060, snow: 0xe2daff, pt: [1.02, 0.9, 0.86] },
  { ...D, id: 'ayna', name: 'Ayna Gölü', skyTop: 0x6f7fd0, skyMid: 0xf0a9c4, horizon: 0xf6d4da, fog: 0xf6d4da, hemiSky: 0xfff0f4, hemiGround: 0xc890b0, hemiIntensity: 1.75, sunColor: 0xffd6c0, sunDir: [0.1, 0.35, -0.9], discDir: [0, 0.07, -1], discSize: 420, discColor: 0xffe4cc, discGlow: 0xff9ab4, glow: 0.8, snowfall: 0.06, bare: true, birds: false, clouds: 0.3, cloudColor: 0xffc8dc, rock: 0xb48aa8, snow: 0xffeef4, pt: [1.05, 0.96, 1.02] },
  { ...D, id: 'saray', name: 'Buz Sarayı', skyTop: 0x123a86, skyMid: 0x4a9ad8, horizon: 0xaee0fa, fog: 0xaee0fa, hemiSky: 0xd8f6ff, hemiGround: 0x5a80c0, hemiIntensity: 1.75, sunColor: 0xe0f4ff, sunDir: [-0.4, 0.6, 0.5], discColor: 0xffffff, discGlow: 0x8ae0ff, glow: 0.4, aurora: true, stars: true, snowfall: 0.3, clouds: 0.25, cloudColor: 0xd0f0ff, rock: 0x4a80c0, snow: 0xdcf4ff, birds: false, pt: [0.9, 1.02, 1.1] },
  { ...D, id: 'yayla', name: 'Bulut Denizi', skyTop: 0x3f86cf, skyMid: 0xa9d6ee, horizon: 0xeaf2f0, fog: 0xeaf2f0, hemiSky: 0xf2fbff, hemiGround: 0x7fa07a, hemiIntensity: 1.75, sunColor: 0xfff0cc, sunDir: [0.7, 0.62, 0.3], discColor: 0xfffbe8, discGlow: 0xffe8b0, glow: 0.35, snowfall: 0.04, clouds: 1, cloudColor: 0xffffff, rock: 0x5f8a5a, snow: 0xe2f4dc, pt: [0.96, 1.06, 0.94] },
  { ...D, id: 'teras', name: 'Pamuk Teraslar', skyTop: 0x2a86c8, skyMid: 0x8ed8e4, horizon: 0xf4f4ec, fog: 0xf4f4ec, hemiSky: 0xffffff, hemiGround: 0x8ec4c8, hemiIntensity: 1.7, sunColor: 0xfff0d2, sunDir: [0.85, 0.55, 0.3], discColor: 0xfff6dc, discGlow: 0xffd8a0, glow: 0.45, snowfall: 0.02, clouds: 0.4, cloudColor: 0xfff6ea, rock: 0xd9cdb8, snow: 0xfff6e6, pt: [1.05, 1.02, 0.96] },
  { ...D, id: 'bogaz', name: 'Donmuş Boğaz', skyTop: 0x5f8fc0, skyMid: 0xb5cfe2, horizon: 0xf1ece4, fog: 0xf1ece4, hemiSky: 0xeaf4ff, hemiGround: 0x7f9cb8, hemiIntensity: 1.7, sunColor: 0xffeccf, sunDir: [-0.6, 0.4, 0.5], discColor: 0xfff2dc, discGlow: 0xffd8b0, glow: 0.45, snowfall: 0.18, clouds: 0.6, cloudColor: 0xe6eef6, rock: 0x6d8396, snow: 0xeaf4fc, pt: [0.96, 1, 1.06], far: { key: 'bridge_span', x: -0.02, y: -285, z: -600, w: 520, sy: 0.45, yaw: Math.PI / 2 } },
  { ...D, id: 'bozkir', name: 'Bozkır Ekspresi', skyTop: 0x3c78b8, skyMid: 0xd8dcd2, horizon: 0xffdca8, fog: 0xffdca8, hemiSky: 0xfff6e4, hemiGround: 0xb09a78, hemiIntensity: 1.7, sunColor: 0xffd59a, sunDir: [0.8, 0.35, -0.3], discColor: 0xffe2a8, discGlow: 0xffb060, glow: 0.6, snowfall: 0.04, clouds: 0.3, cloudColor: 0xfff0d8, rock: 0x9c8a6e, snow: 0xfff4de, pt: [1.05, 1, 0.92], bare: true, far: { x: 0.14, y: -150, z: -610, w: 210 } },
  // DAĞ 60: the last station, at sunset under the first stars
  { ...D, id: 'zirve', name: 'Son İstasyon', skyTop: 0x1c1850, skyMid: 0x9a4a7a, horizon: 0xffb268, fog: 0xe8ac8c, hemiSky: 0xffe8dc, hemiGround: 0x8a6890, hemiIntensity: 1.7, sunColor: 0xffc080, sunDir: [0.3, 0.25, -0.8], discDir: [0.2, 0.08, -1], discSize: 340, discColor: 0xffd090, discGlow: 0xff7a40, glow: 0.85, snowfall: 0.1, stars: true, aurora: true, clouds: 0.3, cloudColor: 0xffb0a0, rock: 0x7a5670, snow: 0xfff0e4, pt: [1.06, 0.98, 0.94], bare: true, far: { x: -0.16, y: -150, z: -610, w: 230 } },
];
const SKY_ID = Object.fromEntries(SKIES.map((t) => [t.id, t]));
export const BAND_THEMES = REGIONS.filter((r) => r.open !== false).map((r) => SKY_ID[r.sky] || null);
// KABUS (the harder remix): a red-black night over any mountain. Ember snow, a low red light from behind as a rim, lit windows.
export const KABUS_THEME = { ...THEMES[2], id: 'kabus', name: 'Kabus', skyTop: 0x0c0308, skyMid: 0x3a0814, horizon: 0x6e2030, fog: 0x6e2030, hemiSky: 0xaab4e4, hemiGround: 0x60242c, hemiIntensity: 1.45, sunColor: 0xff4a38, sunIntensity: 1.5, sunDir: [0.85, 0.3, -0.45], discColor: 0xff6a50, discGlow: 0xff2a20, glow: 0.5, snowfall: 0.45, flake: 0xff9a48, aurora: false, stars: true, ufo: false, birds: false, clouds: 0.4, cloudColor: 0x4a1a24, rock: 0x3a1c28, snow: 0xdfe4f6, pt: [1.02, 0.94, 0.96] };
for (const t of SKIES) THEME_BY_ID[t.id] = t;

// Level 1 day, 2 crystal day, 3 sunset, 4 day, 5 night, 6 blizzard, 7 pink dawn, 8 sunset, 9 night, ... then repeats.
const LEVEL_CYCLE = ['day', 'crystal', 'sunset', 'day', 'night', 'blizzard', 'pink', 'sunset', 'night', 'crystal', 'pink', 'blizzard', 'sunset', 'day', 'night'];

function dayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date - start) / 86400000);
}

export const themeById = (id) => THEME_BY_ID[id] || null;
export function themeForLevel(level, daily, date = new Date()) {
  if (level === 60 && !daily) return SKY_ID.zirve;
  if (daily) return THEMES[dayOfYear(date) % THEMES.length];
  const n = Math.max(1, level | 0), band = Math.min(BAND_THEMES.length - 1, Math.floor((n - 1) / 5));
  if (BAND_THEMES[band]) return BAND_THEMES[band];
  const i = (n - 1) % LEVEL_CYCLE.length;
  return THEME_BY_ID[LEVEL_CYCLE[i]];
}

// ---------------------------------------------------------------------------------------------------------------
// Noise / helpers
// ---------------------------------------------------------------------------------------------------------------

function hash2(ix, iy, s) {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function noise2(x, y, s) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, s), b = hash2(ix + 1, iy, s), c = hash2(ix, iy + 1, s), d = hash2(ix + 1, iy + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

const fbm1 = (x, s) => noise2(x, 0.5, s) * 0.55 + noise2(x * 2.07, 1.5, s + 7) * 0.3 + noise2(x * 4.3, 2.5, s + 13) * 0.15;
const ridged = (n) => 1 - Math.abs(2 * n - 1);

const _m4 = new THREE.Matrix4();
const _q4 = new THREE.Quaternion();
const _p3 = new THREE.Vector3();
const _s3 = new THREE.Vector3();
const _e3 = new THREE.Euler();
const _c1 = new THREE.Color(), _c2 = new THREE.Color(), _c3 = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0);

// ---------------------------------------------------------------------------------------------------------------
// Geometry accumulator: non-indexed triangles with per-vertex colour (grows as needed). Build-time only.
// ---------------------------------------------------------------------------------------------------------------

class Accum {
  constructor(cap = 4096) {
    this.cap = cap;
    this.pos = new Float32Array(cap * 3);
    this.col = new Float32Array(cap * 3);
    this.n = 0;
  }

  grow(extra) {
    if (this.n + extra <= this.cap) return;
    let c = this.cap;
    while (c < this.n + extra) c *= 2;
    const p = new Float32Array(c * 3), q = new Float32Array(c * 3);
    p.set(this.pos.subarray(0, this.n * 3));
    q.set(this.col.subarray(0, this.n * 3));
    this.pos = p; this.col = q; this.cap = c;
  }

  vert(x, y, z, c) {
    const i = this.n * 3;
    this.pos[i] = x; this.pos[i + 1] = y; this.pos[i + 2] = z;
    this.col[i] = c.r; this.col[i + 1] = c.g; this.col[i + 2] = c.b;
    this.n++;
  }

  tri(ax, ay, az, bx, by, bz, cx, cy, cz, c1, c2 = c1, c3 = c1) {
    this.grow(3);
    this.vert(ax, ay, az, c1); this.vert(bx, by, bz, c2); this.vert(cx, cy, cz, c3);
  }

  // Wound so the face normal points away from the reference point (rx, ry, rz).
  triOut(ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, c1, c2 = c1, c3 = c1) {
    const nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay);
    const ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    const nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    const mx = (ax + bx + cx) / 3 - rx, my = (ay + by + cy) / 3 - ry, mz = (az + bz + cz) / 3 - rz;
    if (nx * mx + ny * my + nz * mz >= 0) this.tri(ax, ay, az, bx, by, bz, cx, cy, cz, c1, c2, c3);
    else this.tri(ax, ay, az, cx, cy, cz, bx, by, bz, c1, c3, c2);
  }

  // Quad p0..p3 given counter-clockwise as seen from outside.
  quad(p0, p1, p2, p3, c) {
    this.tri(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], c);
    this.tri(p0[0], p0[1], p0[2], p2[0], p2[1], p2[2], p3[0], p3[1], p3[2], c);
  }

  // Box from half-vectors U, V, W (right handed: U x V ~ +W), centred at (cx, cy, cz).
  boxFrame(cx, cy, cz, ux, uy, uz, vx, vy, vz, wx, wy, wz, c) {
    this.grow(36);
    const P = (a, b, e) => [cx + a * ux + b * vx + e * wx, cy + a * uy + b * vy + e * wy, cz + a * uz + b * vz + e * wz];
    // +W / -W
    this.quad(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), c);
    this.quad(P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), P(1, -1, -1), c);
    // +U / -U  (axes V, W)
    this.quad(P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), P(1, -1, 1), c);
    this.quad(P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), c);
    // +V / -V  (axes W, U)
    this.quad(P(-1, 1, -1), P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), c);
    this.quad(P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), c);
  }

  // Axis-aligned (then yawed about Y through its centre) box with half sizes hx, hy, hz.
  box(cx, cy, cz, hx, hy, hz, yaw, c) {
    const co = Math.cos(yaw), si = Math.sin(yaw);
    this.boxFrame(cx, cy, cz, co * hx, 0, -si * hx, 0, hy, 0, si * hz, 0, co * hz, c);
  }

  // Square-section beam between two points.
  beam(ax, ay, az, bx, by, bz, t, c) {
    let wx = bx - ax, wy = by - ay, wz = bz - az;
    const len = Math.hypot(wx, wy, wz) || 1e-6;
    wx /= len; wy /= len; wz /= len;
    let rx = 0, ry = 1, rz = 0;
    if (Math.abs(wy) > 0.95) { rx = 1; ry = 0; }
    let ux = ry * wz - rz * wy, uy = rz * wx - rx * wz, uz = rx * wy - ry * wx;
    const ul = Math.hypot(ux, uy, uz) || 1e-6;
    ux /= ul; uy /= ul; uz /= ul;
    const vx = wy * uz - wz * uy, vy = wz * ux - wx * uz, vz = wx * uy - wy * ux;
    const h = t / 2;
    this.boxFrame((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, ux * h, uy * h, uz * h, vx * h, vy * h, vz * h, wx * len / 2, wy * len / 2, wz * len / 2, c);
  }

  // Open cone (side faces only), apex up.
  cone(cx, cy, cz, r, h, seg, rot, cBase, cTip) {
    this.grow(seg * 3);
    const rx = cx, ry = cy + h * 0.3, rz = cz;
    for (let k = 0; k < seg; k++) {
      const a0 = rot + (k / seg) * TAU, a1 = rot + ((k + 1) / seg) * TAU;
      this.triOut(cx, cy + h, cz, cx + r * Math.cos(a0), cy, cz + r * Math.sin(a0), cx + r * Math.cos(a1), cy, cz + r * Math.sin(a1), rx, ry, rz, cTip, cBase, cBase);
    }
  }

  // Ellipsoid (icosphere, detail 0 = 20 tris, 1 = 80 tris), flat colour.
  blob(cx, cy, cz, rx, ry, rz, c, detail = 1) {
    const src = icoVerts(detail);
    this.grow(src.length / 3);
    for (let i = 0; i < src.length; i += 9) {
      this.triOut(
        cx + src[i] * rx, cy + src[i + 1] * ry, cz + src[i + 2] * rz,
        cx + src[i + 3] * rx, cy + src[i + 4] * ry, cz + src[i + 5] * rz,
        cx + src[i + 6] * rx, cy + src[i + 7] * ry, cz + src[i + 8] * rz,
        cx, cy, cz, c);
    }
  }

  // Copy a non-indexed geometry (position + colour) transformed by matrix m, colours multiplied by tint.
  geo(g, m, tint) {
    const P = g.attributes.position.array, C = g.attributes.color ? g.attributes.color.array : null;
    const n = g.attributes.position.count;
    this.grow(n);
    const e = m.elements, o = this.n * 3;
    const tr = tint ? tint[0] : 1, tg = tint ? tint[1] : 1, tb = tint ? tint[2] : 1;
    for (let i = 0; i < n; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
      this.pos[o + i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12];
      this.pos[o + i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
      this.pos[o + i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      this.col[o + i * 3] = (C ? C[i * 3] : 0.8) * tr;
      this.col[o + i * 3 + 1] = (C ? C[i * 3 + 1] : 0.8) * tg;
      this.col[o + i * 3 + 2] = (C ? C[i * 3 + 2] : 0.8) * tb;
    }
    this.n += n;
  }

  build(normals = true) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.slice(0, this.n * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col.slice(0, this.n * 3), 3));
    if (normals) g.computeVertexNormals();
    return g;
  }
}

const _icoCache = [];
function icoVerts(detail) {
  if (!_icoCache[detail]) {
    const g = new THREE.IcosahedronGeometry(1, detail);
    _icoCache[detail] = g.attributes.position.array.slice();
    g.dispose();
  }
  return _icoCache[detail];
}

const _mA = new THREE.Matrix4(), _mB = new THREE.Matrix4(), _mC = new THREE.Matrix4(), _mD = new THREE.Matrix4();

const col = (h) => new THREE.Color(h);

// Ridge shape per theme: h = crest height, jag = sharpness of the rock, open = one side falls away behind the bank, forest = trees on the
// slope, strata = terrace height of canyon rock (3 tones), shelf = terrace height of ice.
const RIDGE = {
  day: { h: 1, jag: 0.35, forest: 1 }, crystal: { h: 0.85, jag: 0.15, shelf: 26 }, sunset: { h: 0.8, jag: 0.3, open: 1 }, night: { h: 1.15, jag: 0.6, forest: 1 },
  blizzard: { h: 0.6, jag: 0.15 }, pink: { h: 0.7, jag: 0.2, open: 1 }, dawn: { h: 0.65, jag: 0.12, forest: 1 }, canyon: { h: 0.95, jag: 0.1, strata: 22 },
  nightcity: { h: 0.75, jag: 0.35, open: 1 }, liman: { h: 0.55, jag: 0.1, shelf: 18, open: 1 }, pazar: { h: 0.7, jag: 0.3, open: 1 }, ayna: { h: 0.16, jag: 0.02 }, saray: { h: 1.05, jag: 0.2, shelf: 30 },
  yayla: { h: 0.8, jag: 0.05, forest: 1 }, teras: { h: 0.5, jag: 0.05, strata: 9, open: 1 }, volcano: { h: 1.25, jag: 0.8 }, sakura: { h: 0.5, jag: 0.1, forest: 1 }, neon: { h: 0.95, jag: 0.15, shelf: 34 },
  space: { h: 0.25, jag: 0.6 }, kabus: { h: 1.1, jag: 0.9 },
  bogaz: { h: 0.6, jag: 0.15, shelf: 18, open: 1 }, bozkir: { h: 0.14, jag: 0.02 }, zirve: { h: 0.3, jag: 0.1 },
};
function lowerBound(a, v) {
  let lo = 0, hi = a.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (a[mid] < v) lo = mid + 1; else hi = mid; }
  return lo;
}
const terrace = (v, s) => { const k = v / s, f = Math.floor(k); return (f + smooth(0.55, 1, k - f)) * s; };

// Scenery materials live as long as the page: a retry or the next mountain links no new program. (Textures of sprites and points too.)
const MATS = {}, TEXS = {};
function keep(key, make) {
  let m = MATS[key];
  if (!m) { m = MATS[key] = make(); m.userData.keep = true; }
  return m;
}
const lambert = () => keep('lambert', () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
const keptTex = (kind) => (TEXS[kind] ||= Object.assign(glowTexture(kind), { userData: { keep: true } }));
const BD_U = { value: 0 };   // the sky photo dissolve (the compiled program holds this object)

// Bank decoration from the kits, drawn instanced through a window along the course.
const BANK_SEG = 1500;
const BANK_KITS = ['pine_tall', 'pine_classic', 'birch_single', 'cliff_wall_a', 'cliff_wall_b', 'rock_large', 'snow_bank'];
const WALL_KITS = ['cliff_wall_a', 'cliff_wall_b', 'rock_large', 'snow_bank'];
// One landmark on a bank per stage from DAĞ 11: the ones that suit each sky.
const SET_PIECES = {
  canyon: ['balloon_coral', 'windmill', 'galata_tower'], nightcity: ['galata_tower', 'observatory', 'balloon_teal'], volcano: ['volcano_crater', 'yeti_statue', 'windmill'],
  sakura: ['balloon_coral', 'galata_tower', 'windmill'], neon: ['observatory', 'ice_palace', 'balloon_teal'], space: ['observatory', 'ice_palace', 'yeti_statue'], liman: ['ferry_ice', 'galata_tower', 'ferry_ice'], pazar: ['balloon_coral', 'galata_tower', 'balloon_teal'], ayna: ['balloon_coral', 'balloon_teal'],
  saray: ['ice_palace', 'observatory', 'ice_palace'], yayla: ['stone_bridge', 'balloon_teal', 'windmill'], bogaz: ['ferry_ice', 'galata_tower', 'iceberg'], bozkir: ['windmill', 'balloon_coral'], zirve: ['windmill', 'balloon_coral', 'balloon_teal'], teras: ['balloon_coral', 'ice_palace', 'balloon_teal'], kabus: ['yeti_statue', 'volcano_crater', 'ice_palace'],
};

// Small modelling kit: all sizes are given in "unit" space and baked at scale S.
function kit(AB, S) {
  return {
    bx: (cx, cy, cz, hx, hy, hz, c) => AB.box(cx * S, cy * S, cz * S, hx * S, hy * S, hz * S, 0, c),
    bm: (a, b, t, c) => AB.beam(a[0] * S, a[1] * S, a[2] * S, b[0] * S, b[1] * S, b[2] * S, t * S, c),
    bl: (cx, cy, cz, rx, ry, rz, c, d = 1) => AB.blob(cx * S, cy * S, cz * S, rx * S, ry * S, rz * S, c, d),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Textures (DataTexture works without a DOM; the text banner needs a canvas and is skipped in Node)
// ---------------------------------------------------------------------------------------------------------------

function glowTexture(kind) {
  const S = kind === 'flake' ? 32 : 128;
  const data = new Uint8Array(S * S * 4);
  const craters = [[-0.09, 0.07, 0.07], [0.1, -0.08, 0.09], [-0.06, -0.13, 0.05], [0.12, 0.1, 0.04], [0.0, 0.02, 0.05]];
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const nx = (x + 0.5) / S * 2 - 1, ny = (y + 0.5) / S * 2 - 1;
      const r = Math.hypot(nx, ny);
      let R = 255, G = 255, B = 255, A = 0;
      if (kind === 'flake') {
        A = 1 - smooth(0.25, 1, r);
      } else if (kind === 'sun') {
        const core = 1 - smooth(0.16, 0.21, r);
        const halo = Math.exp(-r * r * 7) * 0.55 + Math.exp(-r * r * 38) * 0.4;
        A = clamp(core + halo, 0, 1) * (1 - smooth(0.8, 1, r));
        G = 252; B = 235 + 20 * (1 - core);
      } else { // moon
        const disc = 1 - smooth(0.26, 0.285, r);
        const halo = Math.exp(-(r - 0.27) * 9) * 0.35 * (1 - disc) * (r > 0.27 ? 1 : 0) * (1 - smooth(0.7, 1, r));
        A = clamp(disc + halo, 0, 1);
        let sh = 1;
        for (const c of craters) {
          const d = Math.hypot(nx - c[0], ny - c[1]);
          sh -= 0.16 * (1 - smooth(c[2] * 0.7, c[2], d));
        }
        R = 238 * sh; G = 242 * sh; B = 255 * sh;
        if (disc < 0.5) { R = 200; G = 215; B = 255; }
      }
      const i = (y * S + x) * 4;
      data[i] = R; data[i + 1] = G; data[i + 2] = B; data[i + 3] = Math.round(clamp(A, 0, 1) * 255);
    }
  }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

// ---------------------------------------------------------------------------------------------------------------
// Scenery
// ---------------------------------------------------------------------------------------------------------------

export class Scenery {
  // kabus: the red-black night of a KABUS run, over any mountain (also one whose signature brings its own sky)
  constructor(scene, { world, lib, theme, seed, kabus = false } = {}) {
    if (kabus) theme = KABUS_THEME;
    this.scene = scene;
    this.world = world;
    this.lib = lib || {};
    this.theme = theme || THEMES[0];
    this.group = new THREE.Group();
    this.group.name = 'scenery';
    scene.add(this.group);
    this.t = 0;
    this.disposed = false;
    this.ballState = { x: 0, d: 0, y: 0, r: 1 };

    const W = world;
    this.endless = !!(W && (W.endless || W.lvl));
    this.seed = (seed ?? Math.imul(W?.seed || 1, 2654435761)) >>> 0;
    this.sd = this.seed % 9973;
    this.rng = makeRng(this.seed);

    this.applyAtmosphere();
    this.rp = RIDGE[this.theme.id] || RIDGE.day;
    this.openSide = this.rp.open ? (this.seed & 1) : -1;
    if (W) {   // KASABA look for world.placeFinaleTown: the town floor takes this sky's snow hue x the prop tint; dusk / night skies light the windows
      const th = this.theme, sc = new THREE.Color(th.snow || 0xffffff), pt = th.pt || [1, 1, 1], m = Math.max(sc.r, sc.g, sc.b) || 1;
      W.townLook = { night: /^(night|nightcity|neon|space|sunset|volcano|kabus)$/.test(th.id), tint: [sc.r / m * pt[0], sc.g / m * pt[1], sc.b / m * pt[2]] };
    }
    this.buildLights();
    this.buildSky();
    this.buildSnow();
    this.buildClouds();
    // every world streams its ridges (ÇIĞ, a DAĞ, the lobby): World.endless is !level, and a level has lvl
    this.initEndlessRidges();
    this.buildBirds();
    // a DAĞ has a known length: it gets the bank groves, rock walls and landmarks.
    // ÇIĞ SONSUZ (no length) streams the same dressing in segments (updateEndlessBank)
    if (W && W.lvl && this.planBank(W.lvl.length)) this.planSetPieces();
    if (W && W.lvl) this.dressTodo = !this.planDress(W.lvl);
    this.computeInfo();
  }

  // ---------------------------------------------------------------- atmosphere / lights

  applyAtmosphere() {
    const th = this.theme, scene = this.scene;
    if (scene.fog) scene.fog.color.set(th.fog);
    if (scene.background && scene.background.isColor) scene.background.set(th.fog);
    else scene.background = new THREE.Color(th.fog);
  }

  buildLights() {
    const th = this.theme;
    this.hemi = new THREE.HemisphereLight(th.hemiSky, th.hemiGround, th.hemiIntensity);
    this.sun = new THREE.DirectionalLight(th.sunColor, th.sunIntensity);
    this.sun.position.set(th.sunDir[0], th.sunDir[1], th.sunDir[2]).normalize().multiplyScalar(100);
    this.group.add(this.hemi, this.sun);
  }

  // Sky photo backdrop (public/sky/<id>.jpg): ONE extra textured dome (+1 draw call while shown), lazy-loaded, dither-faded; the colour dome stays the fallback.
  buildBackdrop() {
    const ROWS = [-90, -55, -34, -22, -15, -8, 0, 5, 10, 15, 20, 28, 38, 50, 90], SEG = 36, REP = 4, D2R = Math.PI / 180, pos = [], uv = [], idx = [];
    for (let j = 0; j < ROWS.length; j++) {
      const e = ROWS[j] * D2R, ce = Math.cos(e), v = clamp(0.46 + ROWS[j] / 56, 0, 1);
      for (let i = 0; i <= SEG; i++) { const a = (i / SEG) * TAU; pos.push(Math.sin(a) * ce * 990, Math.sin(e) * 990, Math.cos(a) * ce * 990); uv.push((i * REP) / SEG + 0.5, v); }
    }
    for (let j = 0; j < ROWS.length - 1; j++) for (let i = 0; i < SEG; i++) { const a = j * (SEG + 1) + i, b = a + SEG + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    this._bdU = BD_U;
    BD_U.value = 0;
    const m = keep('backdrop', () => new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, depthTest: false }));
    m.map = null;
    m.onBeforeCompile = (sh) => {      // screen-door dissolve: uBd = share of pixels drawn
      sh.uniforms.uBd = this._bdU;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBd;')
        .replace('void main() {', 'void main() {\n  if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > uBd) discard;');
    };
    m.customProgramCacheKey = () => 'scn-bd';
    m.needsUpdate = true;   // (no map again: cached program, nothing links)
    this.bd = new THREE.Mesh(geo, m);
    this.bd.renderOrder = -999; this.bd.frustumCulled = false; this.bd.visible = false;
    this.sky.add(this.bd);
    this._bdTex = {}; this._bdWant = null; this._bdCur = null; this._bdK = 0;
  }

  /** id: 'dawn' | 'canyon' | 'night' | 'volcano' | 'sakura' | 'neon' | 'space' | null (the colour sky). Safe to call every frame. */
  setBackdrop(id) {
    id = id || null;
    if (id === this._bdWant) return;
    this._bdWant = id;
    if (id && !this._bdTex[id]) {
      const rec = this._bdTex[id] = { tex: null };
      try {
        new THREE.TextureLoader().load(`./sky/${id}.jpg`, (tx) => {
          if (this.disposed) { tx.dispose(); return; }
          tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.MirroredRepeatWrapping; tx.wrapT = THREE.ClampToEdgeWrapping; tx.anisotropy = 1;      // (the pictures do not tile: mirrored, even count, a picture's middle straight ahead: no seam)
          rec.tex = tx;
        }, undefined, () => { rec.failed = true; });
      } catch (e) { rec.failed = true; }
    }
  }

  updateBackdrop(dt) {
    const w = this._bdWant, rec = w ? this._bdTex[w] : null;
    if (this._bdCur !== w && (this._bdK <= 0 || !this._bdCur)) {      // faded out: swap (only to a ready texture)
      if (!w) this._bdCur = null;
      else if (rec && rec.tex) { this._bdCur = w; this.bd.material.map = rec.tex; this.bd.material.needsUpdate = true; }
    }
    this._bdK = clamp(this._bdK + (this._bdCur && this._bdCur === w ? dt : -dt) * 2.2, 0, 1);
    this._bdU.value = this._bdK;
    this.bd.visible = this._bdK > 0.004 && !!this._bdCur;
  }

  // ---------------------------------------------------------------- sky, sun/moon, stars, aurora

  buildSky() {
    const th = this.theme;
    const R = 1000;
    this.sky = new THREE.Group();
    this.sky.name = 'sky';
    this.group.add(this.sky);

    const top = new THREE.Color(th.skyTop), mid = new THREE.Color(th.skyMid), hor = new THREE.Color(th.horizon);
    const glowC = new THREE.Color(th.discGlow);
    const dd = new THREE.Vector3(th.discDir[0], th.discDir[1], th.discDir[2]).normalize();
    const acc = new Accum(4096);

    // Dome: vertex-colour gradient + baked glow around the sun/moon.
    const nLon = 36, nLat = 18;
    const vcol = [], vpos = [];
    for (let j = 0; j <= nLat; j++) {
      const phi = (j / nLat) * Math.PI;
      for (let i = 0; i <= nLon; i++) {
        const th2 = (i / nLon) * TAU;
        const ux = Math.sin(phi) * Math.cos(th2), uy = Math.cos(phi), uz = Math.sin(phi) * Math.sin(th2);
        const c = new THREE.Color();
        if (uy > 0.3) c.copy(mid).lerp(top, clamp((uy - 0.3) / 0.65, 0, 1));
        else c.copy(hor).lerp(mid, smooth(0, 0.3, uy));
        const g = Math.max(0, ux * dd.x + uy * dd.y + uz * dd.z);
        const gl = th.glow * (Math.pow(g, 5) * 0.35 + Math.pow(g, 36) * 0.5);
        c.r = Math.min(1, c.r + glowC.r * gl); c.g = Math.min(1, c.g + glowC.g * gl); c.b = Math.min(1, c.b + glowC.b * gl);
        vcol.push(c);
        vpos.push(ux * R, uy * R, uz * R);
      }
    }
    for (let j = 0; j < nLat; j++) {
      for (let i = 0; i < nLon; i++) {
        const a = j * (nLon + 1) + i, b = a + 1, c = a + nLon + 1, d = c + 1;
        const P = (k) => [vpos[k * 3], vpos[k * 3 + 1], vpos[k * 3 + 2]];
        const pa = P(a), pb = P(b), pc = P(c), pd = P(d);
        if (j > 0) acc.triOut(pa[0], pa[1], pa[2], pb[0], pb[1], pb[2], pc[0], pc[1], pc[2], 0, 0, 0, vcol[a], vcol[b], vcol[c]);
        if (j < nLat - 1) acc.triOut(pb[0], pb[1], pb[2], pd[0], pd[1], pd[2], pc[0], pc[1], pc[2], 0, 0, 0, vcol[b], vcol[d], vcol[c]);
      }
    }

    this.buildSkyline(acc, hor, dd);

    const geo = acc.build(false);
    const mat = keep('dome', () => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, depthTest: false }));
    const dome = new THREE.Mesh(geo, mat);
    dome.frustumCulled = false;
    dome.renderOrder = -1000;
    this.sky.add(dome);
    this.farTodo = !!th.far && !this.buildFar();
    this.buildBackdrop();

    // Sun / moon sprite.
    if (th.disc) {
      const tex = keptTex(th.disc);
      const sm = keep('disc-' + th.disc, () => new THREE.SpriteMaterial({
        map: tex, transparent: true, depthWrite: false, fog: false,
        blending: th.disc === 'sun' ? THREE.AdditiveBlending : THREE.NormalBlending,
      }));
      sm.color.set(th.discColor);
      const spr = new THREE.Sprite(sm);
      spr.position.copy(dd).multiplyScalar(900);
      spr.scale.setScalar(th.discSize * 1.8);
      spr.renderOrder = -900;
      spr.frustumCulled = false;
      this.sky.add(spr);
    }

    // Stars.
    if (th.stars) {
      const n = 520;
      const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
      this.starBase = new Float32Array(n * 3);
      this.starPh = new Float32Array(n);
      const r = makeRng(this.seed ^ 0x51577);
      for (let i = 0; i < n; i++) {
        let x, y, z, l;
        if (i % 5 < 3) {
          // low band (3..24 deg above the horizon) - what a portrait camera looking down the slope sees
          const el = r.range(0.05, 0.42), az = r.next() * TAU;
          x = Math.cos(el) * Math.sin(az); y = Math.sin(el); z = -Math.cos(el) * Math.cos(az); l = 1;
        } else {
          do {
            x = r.next() * 2 - 1; y = r.next() * 2 - 1; z = r.next() * 2 - 1;
            l = Math.hypot(x, y, z);
          } while (l > 1 || l < 0.2 || y / l < 0.06);
        }
        pos[i * 3] = (x / l) * 960; pos[i * 3 + 1] = (y / l) * 960; pos[i * 3 + 2] = (z / l) * 960;
        const b = 0.5 + 0.5 * Math.pow(r.next(), 2);
        const warm = r.next();
        this.starBase[i * 3] = b * (0.82 + 0.18 * warm); this.starBase[i * 3 + 1] = b * (0.88 + 0.08 * warm); this.starBase[i * 3 + 2] = b;
        col[i * 3] = this.starBase[i * 3]; col[i * 3 + 1] = this.starBase[i * 3 + 1]; col[i * 3 + 2] = this.starBase[i * 3 + 2];
        this.starPh[i] = r.next() * TAU;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.starColor = new THREE.BufferAttribute(col, 3);
      g.setAttribute('color', this.starColor);
      const m = keep('stars', () => new THREE.PointsMaterial({
        size: 2.8, sizeAttenuation: false, vertexColors: true, map: keptTex('flake'), transparent: true,
        depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
      }));
      this.stars = new THREE.Points(g, m);
      this.stars.frustumCulled = false;
      this.stars.renderOrder = -800;
      this.sky.add(this.stars);
      this.starCursor = 0;
    }

    // Aurora: two additive curtains, waved in place every frame.
    if (th.aurora) {
      const cols = 44, rows = 3;
      this.auroraDefs = [
        { R: 720, az: -0.4, span: 1.2, y0: 60, h: 200, ph: 0 },
        { R: 830, az: 0.42, span: 1.0, y0: 85, h: 170, ph: 2.3 },
      ];
      const nv = this.auroraDefs.length * cols * rows;
      const pos = new Float32Array(nv * 3), col = new Float32Array(nv * 4);
      const idx = [];
      for (let k = 0; k < this.auroraDefs.length; k++) {
        for (let c = 0; c < cols - 1; c++) {
          for (let r = 0; r < rows - 1; r++) {
            const a = (k * cols + c) * rows + r, b = ((k * cols + c + 1) * rows) + r;
            idx.push(a, b, b + 1, a, b + 1, a + 1);
          }
        }
      }
      const g = new THREE.BufferGeometry();
      this.auroraPos = new THREE.BufferAttribute(pos, 3);
      this.auroraCol = new THREE.BufferAttribute(col, 4);
      g.setAttribute('position', this.auroraPos);
      g.setAttribute('color', this.auroraCol);
      g.setIndex(idx);
      const m = keep('aurora', () => new THREE.MeshBasicMaterial({
        vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false, blending: THREE.AdditiveBlending,
      }));
      this.aurora = new THREE.Mesh(g, m);
      this.aurora.frustumCulled = false;
      this.aurora.renderOrder = -850;
      this.aurora.userData.cols = cols;
      this.aurora.userData.rows = rows;
      this.sky.add(this.aurora);
      this.updateAurora(0);
    }
  }

  // one great silhouette in front of the ranges (theme.far: place, width in metres, a kit key or else the lone white cone)
  buildFar() {
    const F = this.theme.far;
    let geo, sc = 1;
    if (F.key) {
      const def = kitDef(F.key);
      if (!def?.geometry) return false;
      geo = def.geometry.clone();
      sc = F.w / Math.max(1, def.bbox[3] - def.bbox[0], def.bbox[5] - def.bbox[2]);
    } else {   // a snow cone with a flat tip and blue flanks; its foot fades out in the haze (a cut-off foot hung in the sky)
      const H = 0.42 * F.w;
      geo = new THREE.CylinderGeometry(0.07 * F.w, 0.5 * F.w, H, 11, 6).toNonIndexed();
      const p = geo.attributes.position, N = geo.attributes.normal, col = new Float32Array(p.count * 4), c = new THREE.Color();
      for (let i = 0; i < p.count; i += 3) {
        const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / (3 * H) + 0.5;
        c.set(y > 0.55 - 0.08 * (i % 9 === 0) ? 0xffffff : y > 0.25 ? 0xdbe4f4 : 0xb4c2e0).multiplyScalar(0.86 + 0.14 * N.getX(i));
        for (let k = i; k < i + 3; k++) col.set([c.r, c.g, c.b, Math.max(0, Math.min(1, (p.getY(k) / H + 0.5) * 2.2))], k * 4);
      }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
    }
    const m = new THREE.Mesh(geo, F.key ? keep('far', () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false, emissive: 0x303648 })) : keep('cone', () => new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, depthWrite: false })));
    m.scale.set(sc, sc * (F.sy || 1), sc);
    m.rotation.y = F.yaw || 0;
    m.position.set(F.x * -F.z, F.y, F.z);
    m.frustumCulled = false;
    m.renderOrder = -700;
    this.sky.add(m);
    return true;
  }

  // Distant mountains just inside the dome (no fog, no lights: the shading is baked): a low-poly range that steps down toward the viewer in six rings,
  // painted far to near (the dome has no depth test), snow on what faces up, every ring's foot in the horizon's haze.
  buildSkyline(acc, hor, sunDir) {
    const th = this.theme, rock = new THREE.Color(th.rock), snow = new THREE.Color(th.snow), sd = this.sd, tall = 0.55 + 0.45 * this.rp.h;
    const N = 84, R = [985, 930, 865, 795, 715, 625], FOOT = [-110, -135, -170, -210, -255, -320], AMP = [205, 175, 150, 125, 95, 50];
    const V = R.map((r, k) => {
      const row = [];
      for (let i = 0; i <= N; i++) {
        const j = i % N, a = ((j + (k & 1) * 0.5 + (hash2(j, k, sd) - 0.5) * 0.5) / N) * TAU;
        const crag = ridged(noise2(j * 0.21 + k * 0.7, k * 0.55, sd)), big = noise2(j * 0.1, k * 0.35 + 9, sd + 5);
        row.push(new THREE.Vector3(r * Math.sin(a), FOOT[k] + AMP[k] * tall * (0.25 + 1.0 * crag * (0.35 + 0.9 * big) + 0.22 * (hash2(j, k + 40, sd) - 0.5)), -r * Math.cos(a)));
      }
      return row;
    });
    const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), n = new THREE.Vector3(), c = [_c1, _c2, _c3], base = new THREE.Color();
    const face = (p, q, r, k) => {
      n.crossVectors(e1.subVectors(q, p), e2.subVectors(r, p)).normalize();
      if (n.y < 0) n.negate();
      const sun = 0.6 + 0.62 * Math.max(0, n.dot(sunDir)), y = (p.y + q.y + r.y) / 3;
      const white = n.y > 0.5 || y > FOOT[k] + AMP[k] * 0.62 * tall;
      base.copy(white ? snow : rock).multiplyScalar(white ? Math.min(1, sun * 1.05) : sun);
      if (white && sun < 0.75) base.lerp(rock, 0.3);
      [p, q, r].forEach((v, i) => c[i].copy(base).lerp(hor, lerp(1, 0.46 - 0.05 * k, smooth(FOOT[k] - 5, FOOT[k] + AMP[k] * 0.45, v.y))));
      acc.triOut(p.x, p.y, p.z, q.x, q.y, q.z, r.x, r.y, r.z, 0, 0, 0, c[0], c[1], c[2]);
    };
    for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < N; i++) {
      const A = V[k][i], B = V[k][i + 1], C = V[k + 1][i], D = V[k + 1][i + 1];
      if (k & 1) { face(A, B, C, k); face(B, D, C, k); } else { face(A, B, D, k); face(A, D, C, k); }
    }
  }

  updateAurora(t) {
    const ud = this.aurora.userData, cols = ud.cols, rows = ud.rows;
    const pos = this.auroraPos.array, col = this.auroraCol.array;
    let vi = 0;
    for (let k = 0; k < this.auroraDefs.length; k++) {
      const d = this.auroraDefs[k];
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const wave = Math.sin(t * 0.45 + u * 6 + d.ph) * 0.5 + Math.sin(t * 0.8 + u * 13 + d.ph * 2) * 0.25;
        const R = d.R + wave * 70;
        const az = d.az + (u - 0.5) * d.span + Math.sin(t * 0.2 + d.ph) * 0.05;
        const x = R * Math.sin(az), z = -R * Math.cos(az);
        const y0 = d.y0 + 18 * Math.sin(t * 0.55 + u * 4 + d.ph);
        const h = d.h * (0.72 + 0.28 * Math.sin(t * 0.38 + u * 7 + d.ph));
        const bright = 0.55 + 0.45 * Math.sin(t * 0.7 + u * 9 + d.ph * 1.7);
        const edge = Math.min(1, u * 6, (1 - u) * 6);
        for (let r = 0; r < rows; r++) {
          const f = r / (rows - 1);
          const o = vi * 3, oc = vi * 4;
          pos[o] = x + wave * 30 * f; pos[o + 1] = y0 + h * f; pos[o + 2] = z;
          // green at the base, teal in the middle, violet fading out at the top
          col[oc] = lerp(0.15, 0.55, f); col[oc + 1] = lerp(1.0, 0.45, f * f); col[oc + 2] = lerp(0.45, 1.0, f);
          col[oc + 3] = (r === 0 ? 0.5 : r === 1 ? 0.3 : 0) * bright * edge;
          vi++;
        }
      }
    }
    this.auroraPos.needsUpdate = true;
    this.auroraCol.needsUpdate = true;
  }

  // ---------------------------------------------------------------- snowfall

  buildSnow() {
    const th = this.theme;
    if (th.snowfall <= 0.01) return;
    const N = 800;
    this.snowN = Math.floor(lerp(240, N, clamp(th.snowfall, 0, 1)));
    const r = makeRng(this.seed ^ 0x5a0f1);
    const pos = new Float32Array(N * 3);
    this.snowPh = new Float32Array(N);
    this.snowSp = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = r.range(-36, 36); pos[i * 3 + 1] = r.range(-24, 24); pos[i * 3 + 2] = r.range(-105, 15);
      this.snowPh[i] = r.next() * TAU;
      this.snowSp[i] = 0.7 + 0.6 * r.next();
    }
    const g = new THREE.BufferGeometry();
    this.snowPos = new THREE.BufferAttribute(pos, 3);
    this.snowPos.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.snowPos);
    g.setDrawRange(0, this.snowN);
    const m = keep('snow', () => new THREE.PointsMaterial({
      size: 0.6, sizeAttenuation: true, map: glowTexture('flake'),
      transparent: true, depthWrite: false, fog: false,
    }));
    m.color.set(this.theme.flake || (th.id === 'night' ? 0xdce8ff : 0xffffff)); m.opacity = 0.55 + 0.4 * th.snowfall;   // (the material outlives this sky)
    this.snow = new THREE.Points(g, m);
    this.snow.frustumCulled = false;
    this.snow.renderOrder = 10;
    this.group.add(this.snow);
    this.snowK = 1;
    this.snowInit = false;
    this.lcx = 0; this.lcy = 0; this.lcz = 0;
  }

  updateSnow(dt, camera, ball) {
    const th = this.theme;
    const cp = camera.position;
    if (!this.snowInit) { this.lcx = cp.x; this.lcy = cp.y; this.lcz = cp.z; this.snowInit = true; }
    const dx = cp.x - this.lcx, dy = cp.y - this.lcy, dz = cp.z - this.lcz;
    this.lcx = cp.x; this.lcy = cp.y; this.lcz = cp.z;
    this.snow.position.copy(cp);
    this.snowK += (clamp(1 + ball.r * 0.17, 1, 3.4) - this.snowK) * Math.min(1, dt * 2);
    const k = this.snowK;
    this.snow.material.size = 0.6 * k;
    const hx = 36 * k, hy = 24 * k, hz = 60 * k, zc = 45 * k;
    const px = this.snowPos.array, ph = this.snowPh, sp = this.snowSp;
    const fall = th.snowSpeed * k, wind = th.windX * k, t = this.t;
    const n = this.snowN;
    const w2x = 2 * hx, w2y = 2 * hy, w2z = 2 * hz;
    for (let i = 0; i < n; i++) {
      const o = i * 3, p = ph[i];
      let x = px[o] - dx + (wind + Math.sin(t * 0.9 + p) * 0.9 * k) * dt;
      let y = px[o + 1] - dy - fall * sp[i] * dt;
      let z = px[o + 2] - dz + Math.cos(t * 0.7 + p) * 0.6 * k * dt + zc;
      if (x < -hx || x > hx) x = ((x + hx) % w2x + w2x) % w2x - hx;
      if (y < -hy || y > hy) y = ((y + hy) % w2y + w2y) % w2y - hy;
      if (z < -hz || z > hz) z = ((z + hz) % w2z + w2z) % w2z - hz;
      px[o] = x; px[o + 1] = y; px[o + 2] = z - zc;
    }
    this.snowPos.needsUpdate = true;
  }

  // ---------------------------------------------------------------- clouds

  buildClouds() {
    const th = this.theme;
    if (th.clouds < 0.05) return;
    // One puffy template: a few flattened icosahedra, shaded white on top, blue-grey underneath.
    const acc = new Accum(512);
    const ico = new THREE.IcosahedronGeometry(1, 0);
    const ip = ico.attributes.position.array;
    const blobs = [[0, 0, 0, 1.0], [0.95, -0.12, 0.1, 0.75], [-0.95, -0.1, -0.1, 0.72], [1.7, -0.28, 0, 0.5], [-1.65, -0.3, 0.1, 0.48], [0.35, 0.5, 0, 0.7], [-0.45, 0.32, 0.25, 0.55]];
    const top = new THREE.Color(1, 1, 1), side = new THREE.Color(0.9, 0.93, 1), bot = new THREE.Color(0.74, 0.8, 0.93);
    for (const [bx, by, bz, s] of blobs) {
      for (let i = 0; i < ip.length; i += 9) {
        const a = [ip[i] * s + bx, ip[i + 1] * s * 0.62 + by, ip[i + 2] * s * 0.85 + bz];
        const b = [ip[i + 3] * s + bx, ip[i + 4] * s * 0.62 + by, ip[i + 5] * s * 0.85 + bz];
        const c = [ip[i + 6] * s + bx, ip[i + 7] * s * 0.62 + by, ip[i + 8] * s * 0.85 + bz];
        const cy = (a[1] + b[1] + c[1]) / 3 - by;
        const col = cy > 0.22 * s ? top : cy > -0.2 * s ? side : bot;
        acc.triOut(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], bx, by, bz, col);
      }
    }
    ico.dispose();
    const geo = acc.build(false);
    // Unlit: shading is baked into the vertex colours, the theme tints it through the instance colour.
    const mat = keep('cloud', () => new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
    const n = Math.round(6 + 18 * th.clouds);
    this.cloudN = n;
    this.clouds = new THREE.InstancedMesh(geo, mat, n);
    this.clouds.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.clouds.frustumCulled = false;
    const tint = new THREE.Color(th.cloudColor);
    this.cloudD = new Float32Array(n);
    this.cloudX = new Float32Array(n);
    this.cloudH = new Float32Array(n);
    this.cloudS = new Float32Array(n);
    this.cloudYaw = new Float32Array(n);
    this.cloudV = new Float32Array(n);
    const r = makeRng(this.seed ^ 0xc10d);
    for (let i = 0; i < n; i++) {
      this.respawnCloud(i, r, 0, true);
      this.clouds.setColorAt(i, tint);
    }
    this.cloudRng = r;
    this.group.add(this.clouds);
  }

  respawnCloud(i, r, ballD, initial) {
    const x = r.range(-520, 520);
    this.cloudX[i] = x;
    this.cloudD[i] = ballD + (initial ? r.range(160, 1100) : r.range(800, 1250));
    this.cloudH[i] = Math.abs(x) < 190 ? r.range(200, 310) : r.range(90, 270);
    this.cloudS[i] = r.range(15, 36);
    this.cloudYaw[i] = r.range(0, TAU);
    this.cloudV[i] = r.range(1.5, 4.5);
  }

  updateClouds(dt, ball) {
    const W = this.world;
    const n = this.cloudN;
    for (let i = 0; i < n; i++) {
      this.cloudX[i] += this.cloudV[i] * dt;
      if (this.cloudX[i] > 560) this.cloudX[i] = -560;
      if (this.cloudD[i] < ball.d - 90) this.respawnCloud(i, this.cloudRng, ball.d, false);
      const d = this.cloudD[i];
      const s = this.cloudS[i];
      _p3.set(this.cloudX[i], W.baseY(d) + this.cloudH[i], -d);
      _q4.setFromAxisAngle(UP, this.cloudYaw[i]);
      _s3.set(s * 1.3, s, s * 1.0);
      _m4.compose(_p3, _q4, _s3);
      this.clouds.setMatrixAt(i, _m4);
    }
    this.clouds.instanceMatrix.needsUpdate = true;
  }

  // ---------------------------------------------------------------- mountains

  // Absolute height of the "outer" surface (heightfield beyond the terrain mesh) at (x, d).
  ridgeH(x, d, central = false) {
    const W = this.world, sd = this.sd;
    const dEnd = this.endless ? Infinity : W.dEnd;
    const dMin = this.endless ? -64 : -70;
    const dc = d < dMin ? dMin : d > dEnd ? dEnd : d;
    const q = d < dMin ? dMin - d : d > dEnd ? d - dEnd : 0;
    const X0 = Math.max(100, W.ridgeX ? W.ridgeX(dc) : W.halfWidth(dc)), X = Math.abs(x) - (X0 - 100);   // the ridges start at the slope's edge: a late 200-300 m slope was buried under them (two rock walls round the town)
    let y;
    if (X <= 100) y = W.groundY(x, dc);
    else {
      const side = x < 0 ? 0 : 1;
      const base = W.baseY(dc);
      const b100 = W.groundY(side ? X0 : -X0, dc) - base;
      const P = this.rp;
      const cr = b100 + (55 + 120 * fbm1(dc * 0.0052 + side * 31.7, sd + side * 5)) * P.h * (0.65 + 0.7 * noise2(dc * 0.0013, side * 3.7, sd + 77));
      const xc = 200 + 70 * fbm1(dc * 0.0041 + 9.3 + side * 17.1, sd + 3);
      let rel;
      if (X <= xc) { const u = (X - 100) / (xc - 100); rel = b100 + (cr - b100) * u * (1.7 - 0.7 * u); }
      else { const u = clamp((X - xc) / (440 - xc), 0, 1); rel = cr * (1 - 0.74 * u * u * (3 - 2 * u)); }
      const w = smooth(100, 175, X);
      rel += w * P.jag * (62 * ridged(noise2(X * 0.03 + side * 50, dc * 0.022, sd + 9)) + 20 * ridged(noise2(X * 0.065 + 3, dc * 0.05, sd + 21)) - 41);
      if (side === this.openSide) rel = lerp(b100, 14, smooth(100, 200, X)) + Math.max(0, rel - 30) * smooth(240, 380, X);   // the drop: sky over the bank, a far range beyond
      else {
        if (P.strata || P.shelf) rel = lerp(rel, terrace(rel, P.strata || P.shelf), w);
        const floor = b100 * 0.85 + (X - 100) * 0.15;
        if (rel < floor) rel = floor;
      }
      y = base + rel;
    }
    if (q > 0) {
      const which = d < 0 ? 0 : 1;
      const env = smooth(110, 330, q) * (1 - 0.65 * smooth(330, 480, q));
      const nz = noise2(x * 0.011 + which * 7.1, q * 0.011, sd + 31);
      const lat = 1 - 0.35 * smooth(250, 430, X);
      const jag = (ridged(noise2(x * 0.026 + 5, q * 0.026 + which * 11, sd + 41)) - 0.5) * 90 * this.rp.jag;
      y += Math.max(0, env * ((105 + 160 * nz) * lat * (0.35 + 0.65 * this.rp.h) + jag));
    }
    // Hide the seam under the terrain mesh edge.
    if (X <= (this.endless ? 100.01 : 80.01)) {
      if (central && d > dMin + 0.01 && d < dEnd - 0.01) y -= 3;
      else y -= X < 99 ? 0.04 * X0 : 0.5 * (1 - smooth(0, 32, q));
    }
    return y;
  }

  // Height of whatever is drawn at (x, d): terrain mesh inside |x| <= 80, my heightfield outside.
  surfaceY(x, d) {
    const W = this.world;
    if (Math.abs(x) <= 100 && d >= (this.endless ? -64 : -70) && d <= (this.endless ? Infinity : W.dEnd)) return W.groundY(x, d);
    return this.ridgeH(x, d, false);
  }

  // ---------------------------------------------------------------- endless ridges (chunks) + summit

  initEndlessRidges() {
    this.ridgeMat = lambert();
    this.ridgeChunks = new Map();
    this.ridgeCol = this.makeRidgeCol();
    this.ridgeTransN = 0;
    this.ridgeNear = [-80, -60, -40, -20, 0, 20, 40, 60, 80];
    this.ridgeOuterR = [96, 100, 112, 126, 142, 160, 182, 206, 236, 276, 322, 374, 430];
    this.ridgeOuterL = this.ridgeOuterR.map((v) => -v).reverse();
    this.updateEndlessRidges({ d: 0 }, true);
    // the summit behind the start
    const acc = new Accum(1 << 14);
    const Q = [];
    for (let q = 16; q <= 480; q += 16) Q.push(q);
    const sumRows = [...Q.map((q) => -64 - q).reverse(), -64];
    this.ridgeGrid(acc, this.ridgeNear, [...sumRows, -58], true);
    this.ridgeGrid(acc, this.ridgeOuterL, sumRows, false);
    this.ridgeGrid(acc, this.ridgeOuterR, sumRows, false);
    this.summit = new THREE.Mesh(acc.build(true), this.ridgeMat);
    this.summit.frustumCulled = false;
    this.group.add(this.summit);
  }

  makeRidgeCol() {
    const th = this.theme, rock = new THREE.Color(th.rock), snow = new THREE.Color(th.snow);
    return {
      rock, rockDark: rock.clone().multiplyScalar(0.7), rockLight: rock.clone().lerp(new THREE.Color(0xffffff), 0.22),
      strata: [rock.clone().multiplyScalar(0.72), rock.clone(), rock.clone().lerp(new THREE.Color(0xffd9a0), 0.55)],
      ice: [new THREE.Color(0x6fa8e0), new THREE.Color(0x9fd4f4)].map((c) => (/^(night|neon)/.test(th.id) ? c.multiplyScalar(0.6) : c)),
      wood: new THREE.Color(0x1f6e56).lerp(new THREE.Color(th.horizon), 0.3), woodTip: snow.clone().lerp(new THREE.Color(th.horizon), 0.25),
      snow, snowShade: snow.clone().lerp(new THREE.Color(th.horizon), 0.28), hor: new THREE.Color(th.horizon), tmp: new THREE.Color(),
    };
  }

  ridgeFaceColor(ny, cx, cy, cd, hz) {
    const W = this.world, K = this.ridgeCol;
    const X = Math.abs(cx);
    const rel = cy - W.baseY(Math.max(-64, cd));
    const edge = 1.3 * (1 - smooth(80, 160, X));
    const score = (ny - 0.45) * 2.4 + (rel - 150) / 130 + edge + (hz - 0.5) * 0.6;
    const tmp = K.tmp;
    const P = this.rp;
    if (P.strata && ny < 0.93) tmp.copy(K.strata[((Math.floor(rel / P.strata * 2) % 3) + 3) % 3]).multiplyScalar(0.9 + hz * 0.2);
    else if (P.shelf && ny < 0.62) tmp.copy(K.ice[hz < 0.5 ? 0 : 1]);
    else if (score > 0) tmp.copy(K.snow).lerp(K.snowShade, hz * 0.5);
    else tmp.copy(K.rockDark).lerp(K.rockLight, clamp(0.2 + ny * 0.7 + hz * 0.4, 0, 1));
    tmp.lerp(K.hor, Math.max(smooth(180, 440, X) * 0.4, this.endless ? 0 : smooth(0, 60, cd - W.dEnd) * 0.45));   // (the wall behind the town recedes into the haze)
    return tmp;
  }

  ridgeGrid(acc, xs, ds, central) {
    const nx = xs.length, nd = ds.length;
    const Y = new Float32Array(nx * nd);
    for (let i = 0; i < nd; i++) for (let j = 0; j < nx; j++) Y[i * nx + j] = this.ridgeH(xs[j], ds[i], central);
    const sd = this.sd;
    const cache = new THREE.Color();
    const emit = (ax, ay, ad, bx, by, bd, cx, cy, cd) => {
      const az = -ad, bz = -bd, cz = -cd;
      const nxv = (by - ay) * (cz - az) - (bz - az) * (cy - ay);
      const nyv = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
      const nzv = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      const l = Math.hypot(nxv, nyv, nzv) || 1;
      const hz = hash2(Math.round((ax + bx + cx) * 3), Math.round((ad + bd + cd) * 3), sd);
      cache.copy(this.ridgeFaceColor(nyv / l, (ax + bx + cx) / 3, (ay + by + cy) / 3, (ad + bd + cd) / 3, hz));
      acc.tri(ax, ay, az, bx, by, bz, cx, cy, cz, cache);
    };
    for (let i = 0; i < nd - 1; i++) {
      for (let j = 0; j < nx - 1; j++) {
        const x0 = xs[j], x1 = xs[j + 1], d0 = ds[i], d1 = ds[i + 1];
        const ya = Y[i * nx + j], yb = Y[i * nx + j + 1], yc = Y[(i + 1) * nx + j], yd = Y[(i + 1) * nx + j + 1];
        if ((i + j) & 1) {
          emit(x0, ya, d0, x1, yb, d0, x1, yd, d1);
          emit(x0, ya, d0, x1, yd, d1, x0, yc, d1);
        } else {
          emit(x0, ya, d0, x1, yb, d0, x0, yc, d1);
          emit(x1, yb, d0, x1, yd, d1, x0, yc, d1);
        }
      }
    }
  }

  // Trees on a forested ridge (far enough that two cones read as a pine).
  ridgeForest(acc, d0, d1) {
    if (!this.rp.forest) return;
    const K = this.ridgeCol || this.makeRidgeCol();
    for (let d = d0; d < d1; d += 9) {
      for (let k = 0; k < 4; k++) {
        const side = k & 1 ? 1 : -1, h = hash2(Math.round(d * 7), k, this.sd), h2 = hash2(k, Math.round(d * 3), this.sd + 5);
        const x = side * (Math.max(100, this.world.halfWidth(d)) + 4 + h * 70), s = 3 + h2 * 3.5, dd = d + h2 * 8;
        const y = this.ridgeH(x, dd, false) - 1;
        acc.cone(x, y, -dd, s * 0.62, s * 1.5, 5, h * 3, K.wood, K.wood);
        acc.cone(x, y + s * 0.8, -dd, s * 0.45, s * 1.25, 5, h * 3 + 0.5, K.wood, K.woodTip);
      }
    }
  }

  buildRidgeChunk(k) {
    const CHK = 112;
    const d0 = k * CHK;
    const rows = [];
    for (let d = d0; d < d0 + CHK; d += 14) rows.push(d);
    rows.push(d0 + CHK);
    const acc = new Accum(1 << 12);
    this.ridgeGrid(acc, this.ridgeOuterL, rows, false);
    this.ridgeGrid(acc, this.ridgeOuterR, rows, false);
    this.ridgeForest(acc, d0, d0 + CHK);
    const mesh = new THREE.Mesh(acc.build(true), this.ridgeMat);   // (frustum culled: the chunks behind the camera cost no draw call)
    this.group.add(mesh);
    return mesh;
  }

  updateEndlessRidges(ball, all = false) {
    const CHK = 112;
    // The slope widened (tier-up): the terrain behind the new width changed shape, so every ridge chunk that reaches past the
    // start of the widening is rebuilt (one per frame, nearest first) instead of standing as a wall beside the new bank.
    const W = this.world, tn = W.trans ? W.trans.length : 0;
    if (tn !== this.ridgeTransN) {
      this.ridgeTransN = tn;
      const last = tn ? W.trans[tn - 1] : null;
      if (last) {
        const stale = last.d0 - 80;
        for (const [k, mesh] of this.ridgeChunks) {
          if ((k + 1) * CHK > stale) { this.group.remove(mesh); mesh.geometry.dispose(); this.ridgeChunks.delete(k); }
        }
      }
    }
    const fog = this.scene.fog, reach = fog ? Math.min(520, fog.far + 60) : 520;   // (a ridge past the fog's far plane is the horizon colour: no chunk there)
    const kMin = Math.max(-1, Math.floor((ball.d - 160) / CHK)), kMax = Math.floor((ball.d + reach) / CHK);
    for (const [k, mesh] of this.ridgeChunks) {
      if (k < kMin - 1 || k > kMax + 1) {
        this.group.remove(mesh);
        mesh.geometry.dispose();
        this.ridgeChunks.delete(k);
      }
    }
    let budget = all ? 99 : 1;
    for (let k = kMin; k <= kMax && budget > 0; k++) {
      if (this.ridgeChunks.has(k)) continue;
      this.ridgeChunks.set(k, this.buildRidgeChunk(k));
      budget--;
    }
  }

  // ---------------------------------------------------------------- bank decoration (one merged mesh, windowed)

  // endless: two segments of bank alive at a time, each dressed for the journey band it starts in
  updateEndlessBank(ball) {
    const W = this.world, segs = this.segs || (this.segs = []);
    const i = Math.floor(Math.max(0, ball.d) / BANK_SEG);
    while (segs.length && segs[0].i < i - 1) for (const B of segs.shift().banks) { this.group.remove(B.mesh); B.mesh.geometry.dispose(); B.mesh.dispose(); this.bank.splice(this.bank.indexOf(B), 1); }
    for (let k = segs.length ? segs[segs.length - 1].i + 1 : i; k <= i + 1; k++) {
      const bi = Math.floor((k * BANK_SEG + (W.dOff || 0)) / ENDLESS_BAND);
      const th = bi > 0 ? THEME_BY_ID[ENDLESS_BANDS[(bi - 1) % ENDLESS_BANDS.length].id] || this.theme : this.theme;
      const n0 = this.bank?.length | 0;
      if (!this.planBank((k + 1) * BANK_SEG - (k ? 45 : 0), k ? k * BANK_SEG : -45, th, makeRng((this.seed ^ (k * 977 + 13)) >>> 0))) return;
      segs.push({ i: k, banks: this.bank.slice(n0) });
    }
  }

  planBank(dEnd, from = -45, th = this.theme, rng = this.rng) {
    const defs = BANK_KITS.map(kitDef);
    if (defs.some((d) => !d || !d.geometry)) return false;
    const W = this.world, L = W.lvl ? dEnd : 8000;
    const lists = BANK_KITS.map(() => []);
    const lowest = (x, dd, rx, rd) => Math.min(this.surfaceY(x - rx, dd), this.surfaceY(x + rx, dd), this.surfaceY(x, dd - rd), this.surfaceY(x, dd + rd), this.surfaceY(x, dd));
    const add = (type, x, dd, s, yaw, sink, tint, rx = 1.5 * s, rd = rx) => lists[BANK_KITS.indexOf(type)].push({ d: dd, x, y: lowest(x, dd, rx, rd) - sink, s, yaw, tint });
    const grow = (dd) => 1 + 0.5 * clamp(dd / L, 0, 1);
    const tree = (x, dd) => {
      const t = rng.range(0, 1), type = t < 0.45 ? 'pine_tall' : t < 0.8 || th.id === 'volcano' ? 'pine_classic' : 'birch_single';
      const s = rng.range(0.85, 1.7) * grow(dd) * (type === 'pine_tall' ? 1 : 1.35), k = rng.range(0.9, 1.08);
      add(type, x, dd, s, rng.range(0, TAU), 0.3 * s, [k, k, k]);
    };
    const step = Math.max(1, (dEnd - from) / 2200), end = W.lvl ? dEnd + 40 : dEnd;   // (very long mountains: the same number of trees, spread a little wider)
    for (const side of th.bare ? [] : [-1, 1]) {   // (bare: a salt flat has no groves or rock walls)
      for (let d = from; d < end; d += rng.range(9, 16) * step) {
        for (let c = rng.int(1, 2); c > 0; c--) {
          const dd = d + rng.range(-5, 5);
          tree(side * Math.min(W.halfWidth(dd) + rng.range(30, 76), 99), dd);
        }
      }
      // rock walls that break the smooth bank: a row of tiles (never the same twice in a row), closed by a tree
      const tint = th.id === 'canyon' ? [1.3, 0.82, 0.6] : th.id === 'volcano' || th.id === 'kabus' ? [0.72, 0.62, 0.66] : [1, 1, 1];
      for (let d = Math.max(0, from) + rng.range(30, 70); d < dEnd; d += rng.range(75, 130) * step) {
        const off = rng.range(19, 34), n = rng.int(2, 4);
        let dd = d, last = -1;
        for (let i = 0; i < n; i++) {
          let k = rng.int(0, WALL_KITS.length - 2);
          if (k >= last && last >= 0) k++;
          last = k;
          const type = WALL_KITS[k], s = rng.range(1.5, 2.3) * grow(dd) * (type === 'rock_large' ? 1.5 : type === 'snow_bank' ? 1.8 : 1);
          const x = side * Math.min(W.halfWidth(dd) + off + rng.range(-3, 3), 96);
          const half = (type === 'rock_large' ? 2 : type === 'snow_bank' ? 2.6 : 4) * s;
          add(type, x, dd, s, -side * Math.PI / 2 + rng.range(-0.25, 0.25), 0.9 * s, type === 'snow_bank' ? [1, 1, 1] : tint, s * 1.2, half * 0.5);
          dd += half * 1.7;
        }
        tree(side * Math.min(W.halfWidth(dd) + off, 98), dd + 3);
      }
    }
    const mat = keep('bank-kit', () => kitMaterial({ glow: 0.35 }));
    (this.bank ||= []).push(...lists.map((list, k) => {
      if (!list.length) return null;
      list.sort((a, b) => a.d - b.d);
      const n = list.length, d = new Float32Array(n), m = new Float32Array(n * 16), c = new Float32Array(n * 3);
      list.forEach((p, i) => {
        d[i] = p.d;
        _m4.compose(_p3.set(p.x, p.y, -p.d), _q4.setFromAxisAngle(UP, p.yaw), _s3.set(p.s, p.s, p.s)).toArray(m, i * 16);
        c.set(p.tint, i * 3);
      });
      const geo = defs[k].geometry.clone();   // (dispose() frees what the group holds: the kit's own geometry stays)
      const mesh = new THREE.InstancedMesh(geo, mat, n);
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
      mesh.frustumCulled = false; mesh.count = 0;
      this.group.add(mesh);
      return { mesh, d, m, c, i0: -1, i1: -1 };
    }).filter(Boolean));
    return true;
  }

  // the region's own things along both banks (regions.js dress: [kit key, every metres, size]), one instanced draw a kind, sized up with the slope.
  // Nothing hangs over the track. A pack that is not in yet: the mountain goes without them.
  planDress(P) {
    const W = this.world, mat = keep('bank-kit', () => kitMaterial({ glow: 0.35 })), dress = (!P.daily && regionOf(P.n).dress) || [];
    if (dress.some(([key]) => !kitDef(key)?.geometry)) return false;
    dress.forEach(([key, gap, size], k) => {
      const def = kitDef(key);
      const list = [], rng = makeRng((this.seed ^ (0x51ed + k * 977)) >>> 0);
      for (let d = 30 + k * 13, i = 0; d < P.length - 20; d += gap * rng.range(0.8, 1.2), i++) {
        const side = (i + k) & 1 ? 1 : -1, s = size * clamp(W.halfWidth(d) / 13, 1, 4) * rng.range(0.85, 1.15), half = def.radius * s;
        const x = side * (W.halfWidth(d) + 1.5 + 0.9 * half);
        list.push({ d, x, y: Math.min(this.surfaceY(x, d), this.surfaceY(x - side * half * 0.5, d)) - 0.05 * s, s, yaw: -side * Math.PI / 2 + rng.range(-0.3, 0.3) });
      }
      const n = list.length, d = new Float32Array(n), m = new Float32Array(n * 16), c = new Float32Array(n * 3).fill(1);
      list.forEach((p, i) => { d[i] = p.d; _m4.compose(_p3.set(p.x, p.y, -p.d), _q4.setFromAxisAngle(UP, p.yaw), _s3.set(p.s, p.s, p.s)).toArray(m, i * 16); });
      const mesh = new THREE.InstancedMesh(def.geometry.clone(), mat, n);
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
      mesh.frustumCulled = false; mesh.count = 0;
      this.group.add(mesh);
      (this.bank ||= []).push({ mesh, d, m, c, i0: -1, i1: -1 });
    });
    return true;
  }

  // Copy the instances inside the window to the front of each mesh (only when the window moves past one).
  updateBank(d0, d1) {
    for (let b = 0; this.bank && b < this.bank.length; b++) {
      const B = this.bank[b], d = B.d, i0 = lowerBound(d, d0), i1 = lowerBound(d, d1);
      if (i0 === B.i0 && i1 === B.i1) continue;
      B.i0 = i0; B.i1 = i1;
      const M = B.mesh.instanceMatrix.array, C = B.mesh.instanceColor.array;
      for (let k = i0 * 16, j = 0; k < i1 * 16; k++, j++) M[j] = B.m[k];
      for (let k = i0 * 3, j = 0; k < i1 * 3; k++, j++) C[j] = B.c[k];
      B.mesh.count = i1 - i0;
      B.mesh.instanceMatrix.needsUpdate = true; B.mesh.instanceColor.needsUpdate = true;
    }
    // only the next landmark or two: each is its own draw call
    for (let i = 0; this.setPieces && i < this.setPieces.length; i++) { const P = this.setPieces[i]; P.mesh.visible = P.d > d0 && P.d < d1; }
  }

  // From DAĞ 11 one landmark stands on a bank before each gate (never on the track, nothing to hit). Own mesh each: only those in view draw.
  planSetPieces() {
    const W = this.world, L = W.lvl;
    if (!(L.n >= 11) || !L.gates) return;
    const list = SET_PIECES[this.theme.id] || SET_PIECES.canyon;
    L.gates.forEach((g, i) => {
      const def = kitDef(list[(this.seed + i) % list.length]);
      if (!def || !def.geometry) return;
      const d = g.d - 40, side = (this.seed + i) & 1 ? 1 : -1, s = clamp(0.75 + g.minR * 0.09, 0.8, 2.6);
      const rad = Math.max(-def.bbox[0], def.bbox[3]) * s;
      const x = side * Math.min(W.halfWidth(d) + 14 + rad, 110);
      const a = new Accum(4096), flat = (geo) => (geo.index ? geo.toNonIndexed() : geo);
      _m4.makeScale(1, 1, 1);
      a.geo(flat(def.geometry), _m4);
      if (def.spin) a.geo(flat(def.spin), _mA.makeTranslation(def.hub[0], def.hub[1], def.hub[2]));
      const mesh = new THREE.Mesh(a.build(true), lambert());
      mesh.position.set(x, this.surfaceY(x, d) - 0.12 * def.height * s, -d);
      mesh.rotation.y = -side * Math.PI / 2 * 0.7;
      mesh.scale.setScalar(s);
      this.group.add(mesh);
      (this.setPieces ||= []).push({ d, x, mesh });
    });
  }

  // ---------------------------------------------------------------- birds

  buildBirds() {
    const th = this.theme;
    if (!th.birds) return;
    const a = new Accum(16);
    const c = new THREE.Color(0x2c3a52);
    const nose = [0, 0, 0.8], tail = [0, 0, -0.55], wl = [-2.4, 0.5, -0.2], wr = [2.4, 0.5, -0.2];
    a.tri(nose[0], nose[1], nose[2], wl[0], wl[1], wl[2], tail[0], tail[1], tail[2], c);
    a.tri(nose[0], nose[1], nose[2], tail[0], tail[1], tail[2], wr[0], wr[1], wr[2], c);
    const geo = a.build(true);
    const mat = keep('birds', () => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }));
    this.birdN = 9;
    this.birds = new THREE.InstancedMesh(geo, mat, this.birdN);
    this.birds.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.birds.frustumCulled = false;
    this.birdC = { x: 0, d: 0, y: 0, ok: false };
    this.birdRng = makeRng(this.seed ^ 0xb12d);
    this.group.add(this.birds);
  }

  updateBirds(t, ball) {
    if (!this.birds) return;
    const W = this.world, B = this.birdC, r = this.birdRng;
    const k = 1 + ball.r * 0.17;
    if (!B.ok || B.d < ball.d - 90 * k) {
      B.ok = true;
      B.d = ball.d + (250 + r.next() * 170) * k;
      B.x = (r.next() - 0.5) * 120 * k;
      B.y = W.baseY(clamp(B.d, -70, Number.isFinite(W.dEnd) ? W.dEnd + 300 : 1e9)) + (45 + r.next() * 40) * k;
    }
    const R = 48 * k, w = 0.24;
    for (let i = 0; i < this.birdN; i++) {
      const a = w * t + i * 0.33;
      const x = B.x + R * Math.cos(a) * (1 + 0.06 * i), dd = B.d + R * Math.sin(a) * (1 + 0.06 * i);
      const y = B.y + Math.sin(t * 0.7 + i) * 3 * k;
      // heading = tangent, in world (x, z = -d)
      const hx = -Math.sin(a), hz = -Math.cos(a);
      _p3.set(x, y, -dd);
      _e3.set(0, Math.atan2(hx, hz), 0, 'YXZ');
      _q4.setFromEuler(_e3);
      const flap = 0.25 + 0.75 * Math.abs(Math.sin(t * 5.5 + i * 1.9));
      _s3.set(1.1 * k, 1.1 * k * flap, 1.1 * k); // ~5 m wingspan; bigger read as dark shards
      _m4.compose(_p3, _q4, _s3);
      this.birds.setMatrixAt(i, _m4);
    }
    this.birds.instanceMatrix.needsUpdate = true;
  }

  // ---------------------------------------------------------------- per-frame

  // Optional quality knob (0..1), e.g. from main.js's adaptive resolution: scales the snowflake count.
  setDetail(f) {
    if (!this.snow) return;
    const th = this.theme;
    this.snowN = Math.floor(lerp(120, 800, clamp(th.snowfall, 0, 1)) * lerp(0.4, 1, clamp(f, 0, 1)));
    this.snow.geometry.setDrawRange(0, this.snowN);
  }

  update(dt, camera, ball) {
    if (this.disposed) return;
    if (this.farTodo) this.farTodo = !this.buildFar();
    if (this.dressTodo) this.dressTodo = !this.planDress(this.world.lvl);   // (the regions pack may land after the mountain is built)
    if (!(dt > 0)) dt = 0;
    if (dt > 0.1) dt = 0.1;
    const b = this.ballState;
    b.x = ball.x || 0; b.d = ball.d || 0; b.y = ball.y || 0; b.r = ball.r > 0 ? ball.r : 1;
    ball = b;
    this.t += dt;
    const t = this.t;
    this.sky.position.copy(camera.position);
    if (this.world && this.world.endless) this.updateBand(dt, ball);
    this.updateBackdrop(dt);
    if (this.stars) {
      const col = this.starColor.array, base = this.starBase, ph = this.starPh;
      const n = ph.length;
      for (let q = 0; q < 48; q++) {
        const i = (this.starCursor + q) % n;
        const f = 0.65 + 0.35 * Math.sin(t * 2.2 + ph[i] * 3);
        col[i * 3] = base[i * 3] * f; col[i * 3 + 1] = base[i * 3 + 1] * f; col[i * 3 + 2] = base[i * 3 + 2] * f;
      }
      this.starCursor = (this.starCursor + 48) % n;
      this.starColor.needsUpdate = true;
    }
    if (this.aurora) this.updateAurora(t);
    if (this.snow) this.updateSnow(dt, camera, ball);
    if (this.clouds) this.updateClouds(dt, ball);
    if (this.world && !this.world.lvl && this.world.endless) this.updateEndlessBank(ball);
    this.updateBank(ball.d - 110 - 7 * ball.r, ball.d + 340 + 14 * ball.r);
    this.updateEndlessRidges(ball);
    this.updateBirds(t, ball);
  }

  // ÇIĞ SONSUZ journey: every ENDLESS_BAND m the sky turns into the next band theme (photo backdrop, fog, lights, prop tint fade over ~2.5 s).
  // Overrides the page's per-tier backdrop pick (main.js calls setBackdrop before update).
  updateBand(dt, ball) {
    const W = this.world, bi = Math.floor((ball.d + (W.dOff || 0)) / ENDLESS_BAND);
    const th = bi > 0 ? THEME_BY_ID[ENDLESS_BANDS[(bi - 1) % ENDLESS_BANDS.length].id] || this.theme : this.theme;
    this.setBackdrop(skyOfTheme(th));
    if (th !== this._bandTh) {
      const f = this.scene.fog;
      this._bandTh = th; this._bandK = this._bandTh0 ? 0 : 1;   // (the first band is the run's own theme: nothing to fade)
      this._bandTh0 = 1;
      this._bf = { fog: f ? f.color.clone() : null, hs: this.hemi.color.clone(), hg: this.hemi.groundColor.clone(), hi: this.hemi.intensity, sc: this.sun.color.clone(), si: this.sun.intensity, pt: [W.pt0, W.pt1, W.pt2] };
    }
    if (this._bandK >= 1) return;
    this._bandK = Math.min(1, this._bandK + dt / 2.5);
    const k = this._bandK, F = this._bf, f = this.scene.fog, pt = th.pt || [1, 1, 1];
    if (f && F.fog) { f.color.copy(F.fog).lerp(_c1.set(th.fog), k); if (this.scene.background && this.scene.background.isColor) this.scene.background.copy(f.color); }
    this.hemi.color.copy(F.hs).lerp(_c1.set(th.hemiSky), k); this.hemi.groundColor.copy(F.hg).lerp(_c1.set(th.hemiGround), k); this.hemi.intensity = F.hi + (th.hemiIntensity - F.hi) * k;
    this.sun.color.copy(F.sc).lerp(_c1.set(th.sunColor), k); this.sun.intensity = F.si + (th.sunIntensity - F.si) * k;
    W.pt0 = F.pt[0] + (pt[0] - F.pt[0]) * k; W.pt1 = F.pt[1] + (pt[1] - F.pt[1]) * k; W.pt2 = F.pt[2] + (pt[2] - F.pt[2]) * k;
  }

  // ---------------------------------------------------------------- stats / cleanup

  computeInfo() {
    let calls = 0, tris = 0;
    this.group.traverse((o) => {
      if (o.isMesh || o.isPoints || o.isSprite || o.isLine) {
        calls++;
        if (o.isMesh) {
          const g = o.geometry;
          const per = (g.index ? g.index.count : g.attributes.position.count) / 3;
          tris += per * (o.isInstancedMesh ? o.count : 1);
        }
      }
    });
    this.info = { drawCalls: calls, triangles: Math.round(tris) };
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.scene.remove(this.group);
    this.group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) {
          if (m.userData.keep) continue;
          m.map?.dispose();
          m.dispose();
        }
      }
      if (o.isInstancedMesh) o.dispose();
    });
    for (const k in this._bdTex) this._bdTex[k].tex?.dispose();
    this.hemi.dispose?.();
    this.sun.dispose?.();
    this.group.clear();
  }
}
