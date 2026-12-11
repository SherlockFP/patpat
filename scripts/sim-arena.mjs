// KARTOPU ARENA headless sim: the real AgarMode (src/agar/agar.js) on a stub DOM. Used by check-arena.mjs; run alone to tune:
// node scripts/sim-arena.mjs [lastSeed=12] [firstSeed=1] -> per seed: when a scripted "decent player" first reaches #1, share of the match at #1, deaths.
const stub = () => { const f = function () {}; return new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive) return () => 0; if (k === 'then') return undefined; if (k in t) return t[k]; return (t[k] = stub()); }, set(t, k, v) { t[k] = v; return true; }, apply() { return stub(); }, construct() { return stub(); } }); };
if (!globalThis.document) { globalThis.window = globalThis; globalThis.document = stub(); globalThis.requestAnimationFrame = () => 0; globalThis.addEventListener = () => {}; globalThis.removeEventListener = () => {}; }
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { AgarMode } = await import('../src/agar/agar.js');
const { EAT_K, KR } = await import('../src/agar/chase.js');

/** seeded Math.random so a seed replays the same match */
export function seedRandom(seed) { let s = seed >>> 0; Math.random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// wall clock out: frame time and hour of day would make a seed non-repeatable. popCenter on the prototype, the constructor already reads it (an
// instance stub came too late: the bot count, so the random stream, followed the hour the check ran at). Date frozen for any other wall-clock read.
const T0 = Date.UTC(2026, 0, 5, 12), RD = Date;
globalThis.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(T0); } static now() { return T0; } };
AgarMode.prototype.popCenter = () => 45;
export function newGame() { const g = new AgarMode({ renderer: stub(), ui: stub(), audio: null, save: stub(), platform: null, onExit() {} }); g.adaptQuality = () => {}; return g; }
newGame(); // fills the module caches (props.js prop library) so the first seeded match draws the same randoms as the rest

/** decent player: flee the nearest ball that can eat it, else chase the best edible ball, else the nearest pellet; boosts to catch or escape */
function steer(g, me) {
  const mx = me.lx, mz = me.lz, mm = me.maxM, mr = me.maxR;
  let fx = 0, fz = 0, thrD = 1e9, prey = null, ps = 0, pd = 0;
  for (const c of g.cells) {
    if (!c.on || c.o === g.me || g.owners[c.o].hideT > 0) continue;
    const dx = c.x - mx, dz = c.z - mz, d = Math.hypot(dx, dz) + 0.01;
    if (c.m > mm * EAT_K) { const e = d - c.r - mr; if (e < 20 + c.r * 2) { fx -= dx / d / Math.max(1, e); fz -= dz / d / Math.max(1, e); if (e < thrD) thrD = e; } }
    else if (c.m * EAT_K < mm && d < 40 + mr * 5) { const s = c.m / (d + 6); if (s > ps) { ps = s; prey = c; pd = d; } }
  }
  const i = g.inp; i.mag = 1;
  if (thrD < 1e9) { const l = Math.hypot(fx, fz) + 1e-6; i.dx = fx / l; i.dz = fz / l; if (thrD < 6 && me.boostCd <= 0) g.boost(me); return; }
  if (prey) { i.dx = (prey.x - mx) / pd; i.dz = (prey.z - mz) / pd; if (pd < mr * 3 + prey.r && me.boostCd <= 0 && prey.m > mm * 0.15) g.boost(me); return; }
  let bd = 1e9, bx = -mx, bz = -mz;
  for (let k = 0; k < g.fx.length; k++) { if (g.fv[k] <= 0) continue; const dx = g.fx[k] - mx, dz = g.fz[k] - mz; if (dx > 60 || dx < -60 || dz > 60 || dz < -60) continue; const d = Math.hypot(dx, dz) / (g.fv[k] >= 5 ? 3 : 1); if (d < bd) { bd = d; bx = dx; bz = dz; } }
  const l = Math.hypot(bx, bz) + 1e-6; i.dx = bx / l; i.dz = bz / l;
}

/** one solo match (ghost respawns and the 3rd-death elimination as in the game); returns { first: s to first #1 or null, share: of the match at #1, deaths, dt: death times, top: [my mass, #1 mass] } */
export function runMatch(seed, { T = 240, stopAtFirst = false, log = null } = {}) {
  seedRandom(seed);
  const g = newGame(); g.time = 0;
  for (let k = 0; k < 40; k++) g.update(0.05); // title screen: bots warm up like a real menu wait
  g.playSolo(); const t0 = g.time;
  let first = null, at1 = 0, deaths = 0, dt = [], n = 0, aiT = 0, was = true;
  while (g.time - t0 < T && !g.matchDone && !g.resultEl) {
    const me = g.owners[g.me];
    if (!me.alive) { if (was) { deaths++; dt.push(Math.round(g.time - t0)); } g.inp.mag = 0; } // GÖLGE AV ghost idles, the game respawns it
    else if ((aiT -= 0.05) <= 0) { aiT = 0.1; steer(g, me); }
    was = me.alive;
    g.update(0.05); n++;
    if (log) log(g, g.time - t0, n);
    if (g.kingId === g.me) { at1++; if (first === null) { first = g.time - t0; if (stopAtFirst) break; } }
  }
  const lb = g.owners.filter((o) => o.alive && !o.boss).sort((a, b) => b.mass - a.mass);
  return { first, share: at1 * 0.05 / T, deaths, dt, top: [Math.round(g.owners[g.me].mass), Math.round(lb[0]?.mass || 0)] };
}

/** a lone bot (mass k x the player's, personality pers) starts 6 player radii away from a still player; no ice crystals.
 *  Returns { caught: s or null, turn: summed heading change (deg), gap: mean edge gap over the last half (m) } */
export function duel(pm, k, pers, bid, T = 8) {
  seedRandom(1000 + bid * 7 + pers); const g = newGame(); g.playSolo(); g.match = null;
  for (const c of g.cells) c.on = false;
  for (const o of g.owners) { o.alive = o.wasAlive = false; o.away = true; }
  g.von.fill(0); g.vt.fill(1e9);
  const me = g.owners[g.me], b = g.owners[bid], rr = KR * Math.sqrt(pm);
  const mc = g.newCell(me, 0, 0, pm), bc = g.newCell(b, rr * 6, 0, pm * k);
  Object.assign(me, { away: false, alive: true, wasAlive: true, shield: 0, prot: false, cellN: 1 });
  Object.assign(b, { away: false, alive: true, wasAlive: true, pers, shield: 0, cellN: 1, boostCd: 0, splitCd: 9, aiT: 0, dumbT: 0, preyT: 0 });
  g.rival = -1; g.inp.mag = 0; g.accumulate();
  let t = 0, turn = 0, hx = 0, hz = 0, px = bc.x, pz = bc.z, gs = 0, gn = 0;
  while (t < T) {
    g.update(0.05); t += 0.05;
    if (!mc.on) return { caught: t, turn: turn * 57.3, gap: 0 };
    const vx = bc.x - px, vz = bc.z - pz, l = Math.hypot(vx, vz); px = bc.x; pz = bc.z;
    if (l > 1e-3) { if (hx || hz) turn += Math.acos(Math.max(-1, Math.min(1, (vx * hx + vz * hz) / l))); hx = vx / l; hz = vz / l; }
    if (t > T / 2) { gs += Math.hypot(bc.x - mc.x, bc.z - mc.z) - bc.r - mc.r; gn++; }
  }
  return { caught: null, turn: turn * 57.3, gap: gs / gn };
}

if (process.argv[1] && process.argv[1].endsWith('sim-arena.mjs')) {
  const N = +process.argv[2] || 12, out = [];
  for (let s = +process.argv[3] || 1; s <= N; s++) { const r = runMatch(s * 7919); out.push(r); console.log('seed', s, JSON.stringify(r)); }
  const f = out.map((r) => (r.first === null ? 999 : r.first)).sort((a, b) => a - b), M = out.length;
  console.log('first #1 sorted:', f.map((x) => Math.round(x)).join(' '));
  console.log('median first #1:', f[M >> 1].toFixed(1), 's  mean share at #1:', (out.reduce((a, r) => a + r.share, 0) / M).toFixed(2), ' deaths:', out.reduce((a, r) => a + r.deaths, 0), ' median #1 mass at the bell:', out.map((r) => r.top[1]).sort((a, b) => a - b)[M >> 1]);
}
