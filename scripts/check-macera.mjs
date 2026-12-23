// The quick difficulty check: the sim-macera bot plays 14 levels of the real Runner, plus all 106: the first 10 s, and no spot that kills most skilled tries (~3 min). Bars are a little below the targets the
// whole table was tuned to (node scripts/sim-macera.mjs). Usage: node scripts/check-macera.mjs
import assert from 'node:assert/strict';
import { runAll, summary, range } from './sim-macera.mjs';

// parts for a short time slot: `quick` = everything but the spot scan, `spots 1-53` = only the scan of those levels
const [part, span = '1-106'] = process.argv.slice(2);

const ids = [1, 4, 9, 11, 13, 21, 23, 33, 42, 49, 69, 73, 92, 106];
const rows = part === 'spots' ? [] : summary(await runAll({ ids, players: ['skilled', 'normal'], seeds: 3, jobs: 2 }));
const bad = [];
for (const r of rows) {
  const at = (s) => +s.split('@')[1];
  if ([...r.normal.deaths, ...r.skilled.deaths].filter((d) => d.startsWith('melt') && at(d) < 200).length) bad.push(`L${r.id}: melts away at the start`);
  const floor = r.id <= 10 ? [100, 66] : [66, 33];      // [skilled, normal] %
  if (r.skilled.win < floor[0] || r.normal.win < floor[1]) bad.push(`L${r.id}: skilled ${r.skilled.win}% normal ${r.normal.win}% (floor ${floor})`);
}
// every level and bonus route: the first 10 s must not kill the normal player more than once in three tries
const all = Array.from({ length: 106 }, (_, i) => i + 1), deaths = {};
for (const x of part === 'spots' ? [] : await runAll({ ids: all, players: ['normal'], seeds: 3, jobs: 2, maxT: 10 })) if (x.early) (deaths[x.id] ||= []).push(`${x.cause}@${x.at}`);
for (const [id, d] of Object.entries(deaths)) if (d.length > 1) bad.push(`L${id}: dies in the first 10 s (${d.join(' ')})`);
// no spot (within 12 m) takes more than half of the skilled tries: that is a trap in the road, not difficulty
for (const r of part === 'quick' ? [] : summary(await runAll({ ids: range(span), players: ['skilled'], seeds: 4, jobs: 2 }))) {
  const at = r.skilled.deaths.map((d) => +d.split('@')[1]);
  const worst = Math.max(0, ...at.map((a) => at.filter((b) => b >= a && b - a <= 12).length));
  if (worst > 2) bad.push(`L${r.id}: ${worst} of 4 skilled tries die at one spot (${r.skilled.deaths.join(' ')})`);
}
assert.deepEqual(bad, []);
console.log(`check-macera OK: ${rows.map((r) => `L${r.id} ${r.skilled.win}/${r.normal.win}`).join('  ')}`);
