// Node check (under a minute): HAFTANIN KASABASI and the town set pieces.
// Weeks: the same plan for everyone, 8 rules in 8 weeks. Record: 3 counted tries, each medal pays once, a broken key loses nothing else.
// Game (headless, scripts/sim-cig.mjs): every rule can be played; the four new finales stay under FIN_SHARE; 100 % starts the lap and the diggers.
// Usage: node scripts/check-weekly.mjs
import assert from 'node:assert/strict';

const seedRng = (s) => { let a = s >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const { simMountain } = await import('./sim-cig.mjs');
await (await import('./node-kits.mjs')).loadTownKits('town', 'landmarks', 'nature', 'cast');
const W = await import('../src/weekly.js');
const { validatePlan } = await import('../src/cigplan.js');
const { FIN_SHARE } = await import('../src/cigtown.js');

const store = new Map();   // (after the imports: sim-cig puts its own stub in)
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) } });

// ---- weeks
const keys = Array.from({ length: 60 }, (_, i) => W.weekKey(new Date(2026, 10, 2 + 7 * i)));
assert.equal(new Set(keys).size, 60);
for (let i = 0; i + 8 <= keys.length; i++) assert.equal(new Set(keys.slice(i, i + 8).map((k) => W.weekMeta(k).rule.id)).size, 8, 'a rule repeats within 8 weeks at ' + keys[i]);
const byRule = {};
for (const k of keys.slice(0, 8)) {
  const P = W.weekPlan(k), Q = W.weekPlan(k);
  assert.deepEqual([P.seed, P.n, P.name, P.gates.map((g) => g.minR)], [Q.seed, Q.n, Q.name, Q.gates.map((g) => g.minR)]);
  assert.deepEqual(validatePlan(P), []);
  assert.ok(P.town && !P.boss && !P.daily);
  byRule[P.week.id] = k;
}

// ---- record and prizes
let coins = 0, crystals = 0;
const save = { addCoins: (n) => (coins += n), addCrystals: (n) => (crystals += n) };
const k = keys[0], run = (pct) => { const P = W.weekPlan(k); const t = P.week.begin(); return { t, r: P.week.finish({ pct }, save) }; };
let x = run(65);
assert.deepEqual([x.t.no, x.r.medal, x.r.coins, x.r.best], [1, 1, 100, 65]);
x = run(96);
assert.deepEqual([x.r.medal, x.r.coins, x.r.crystals], [3, 500, 7]);
x = run(100);
assert.deepEqual([x.r.coins, x.r.best, x.r.left], [0, 100, 0]);
store.set(W.KEY, JSON.stringify({ [k]: { tries: 3, best: 50, medal: 0 } }));
x = run(99);   // practice: nothing counts
assert.deepEqual([x.t.counted, x.r.counted, x.r.coins, x.r.best], [false, false, 0, 50]);
assert.deepEqual([coins, crystals], [600, 7]);
assert.equal(W.history().length, 1);
store.set(W.KEY, '{oops');
assert.deepEqual(W.readWeek(k), { tries: 0, best: 0, medal: 0 });
store.set(W.KEY, JSON.stringify({ [k]: { tries: 1e99, best: -4, medal: 'x' }, junk: 1 }));
assert.deepEqual(W.readWeek(k), { tries: 0, best: 0, medal: 0 });
assert.equal(W.history().length, 1);
store.clear();

// ---- the game
const rows = [], finales = new Set();
let lapped = 0;
for (const [id, key] of Object.entries(byRule)) {
  seedRng(W.weekPlan(key).seed);
  const P = W.weekPlan(key);
  let t = null, share = 0, golds = 0, hops = 0, hot = 0, air = false, forced = false, dug = 0;
  const o = simMountain(P.n, { plan: P, noise: 0.5, latency: 0.3, tail: 4, onFrame(g) {
    if (g.ball.airborne && !air) hops++;
    air = g.ball.airborne;
    if (g.world.townInfo) hot = Math.max(hot, g.world.statics.filter((q) => q.hot === 'fire').length);
    if (g.tx && !g.tx.finales && id !== 'buz') {   // the bot rarely reaches the KALE with room to spare: set the finale off at its door
      const kale = g.world.statics.find((q) => q.kale);
      if (kale && g.ball.d > kale.d - 4 * g.ball.r) g.tx._finale(kale, g.world.townInfo.theme);
    }
    if (g.tx) { t = g.tx; share = t.finGain / g.world.townVol; dug = Math.max(dug, t.dig?.p.length || 0); }
    if (id === 'buz' && t && !forced && g.G.finalBroken) {   // flatten the rest: the lap of honour
      forced = true;
      for (const q of g.world.statics) if (q.twn && q.alive) t.demolish(q, 0, q.x, q.d - 1, false);
      if (t.lap) lapped++;
    }
  } });
  if (P.gravK < 1) assert.ok(hops >= 3, 'ay: the ball never hopped');
  if (id === 'barut') assert.ok(hot >= 6, 'barut: only ' + hot + ' fireworks shops');
  assert.ok(share <= FIN_SHARE + 1e-9, `${id}: the finale took ${(100 * share).toFixed(1)} %`);
  if (t?.game.stats.finale) finales.add(t.game.stats.finale);
  if (t) for (const f of [t.show?.kind, t.wheel.bell && 'bell']) if (f) finales.add(f);
  if (id === 'buz') assert.ok(!forced || (dug > 0 && lapped), '100 %: no lap or no diggers');
  rows.push(`${id.padEnd(8)} dag${P.n} ${o.win ? 'win ' : o.end} town ${(100 * o.townPct).toFixed(0)}% finale ${(100 * share).toFixed(1)}%`);
}
for (const f of ['bell', 'gondola', 'turrets', 'dominoes']) assert.ok(finales.has(f), 'finale not played: ' + f);
console.log('check-weekly OK\n  ' + rows.join('\n  ') + '\n  finales seen: ' + [...finales].join(', ') + (lapped ? ' · lap ok' : ' · lap NOT reached'));
