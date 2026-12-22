// node scripts/check-arena-town.mjs -> KASABA İNDİ over 20 seeded solo matches on the real AgarMode, headless:
// appears exactly once, never on top of another event, every building goes, 700-800 mass dropped, >= 40 % of it outside the final ring, no NaN.
import assert from 'node:assert/strict';

console.warn = () => {}; // (the kit packs cannot be fetched in Node: the old models stay)
const { runMatch } = await import('./sim-arena.mjs');
const { TOWN_N } = await import('../src/agar/town.js');

const lines = [];
for (let seed = 1; seed <= 20; seed++) {
  let k = 0, starts = 0, prev = 0, at = 0, eaten = 0, swept = false, g0 = null;
  runMatch(seed * 7919, {
    log: (g, t) => {
      g0 = g;
      const T = g.town;
      if (T.phase === 1 && prev === 0) {
        starts++; at = t;
        assert.ok(g.boss.id < 0 && !g.av.st && !g.rain.st && !g.zn.st && !g.storm.on && !g.wo.st, 'seed ' + seed + ': the town came during another event');
      }
      // the drop bar is the town's whole load: what the balls have not taken just before the balloon leaves is knocked over here
      if (T.phase === 3 && !swept && T.t > 40) { swept = true; eaten = T.st.reduce((n, s) => n + (s !== 2), 0); for (let i = 0; i < TOWN_N; i++) T.topple(i, -1); }
      if (T.phase === 3 && !swept && T.left() === 0) { swept = true; eaten = TOWN_N; }
      prev = T.phase;
      if (k++ % 40 === 0) {
        for (const c of g.cells) if (c.on) assert.ok(Number.isFinite(c.x + c.z + c.m), 'seed ' + seed + ': NaN cell');
        for (let i = 0; i < TOWN_N; i++) assert.ok(Number.isFinite(T.bx[i] + T.bz[i]), 'seed ' + seed + ': NaN building');
      }
    },
  });
  const T = g0.town, share = T.outside / T.dropped;
  assert.equal(starts, 1, 'seed ' + seed + ': town appearances');
  assert.ok(at >= 90 && at <= 130, 'seed ' + seed + ': came at ' + at);
  assert.equal(T.phase, 5, 'seed ' + seed + ': the town never left');
  assert.ok(T.st.every((s) => s === 5 || s === 0), 'seed ' + seed + ': buildings left standing ' + T.st);
  assert.ok(T.dropped >= 700 && T.dropped <= 800, 'seed ' + seed + ': drop ' + T.dropped);
  assert.ok(share >= 0.4, 'seed ' + seed + ': only ' + Math.round(share * 100) + ' % of the drop outside the ring');
  assert.ok(Math.abs(Math.hypot(T.x, T.z) - 230) <= 70, 'seed ' + seed + ': town centre ' + Math.hypot(T.x, T.z));
  lines.push(`${seed}:${Math.round(at)}s/${eaten}of${TOWN_N}/${Math.round(share * 100)}%`);
}
console.log('check-arena-town: seed:arrived/knocked over by balls/drop outside ring  ' + lines.join(' '));
console.log('check-arena-town: ok');
