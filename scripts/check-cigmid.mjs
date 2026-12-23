// the mid-mountain event: it has a slot on most of DAĞ 6-60 with both kinds, stays between two gates, and the collapse ease drops in three beats
import assert from 'node:assert';
const { dagPlan } = await import('../src/cigplan.js');
const { midSlot } = await import('../src/cigmid.js');
let k = { rings: 0, runaway: 0 }, tail = 0;
for (let n = 1; n <= 60; n++) {
  const P = dagPlan(n), S = midSlot(P);
  if (!S) { if (n >= 20 && !P.boss && !P.ters && P.mod?.id !== 'blitz' && P.rule !== 'train') tail++; continue; }
  k[S.kind]++;
  assert(S.d0 + S.len < P.dF && !P.gates.some((g) => g.d > S.d0 && g.d < S.d0 + S.len), 'slot crosses a gate on ' + n);
}
assert(!tail, tail + ' plain mountains past 20 without an event');
assert(k.rings > 10 && k.runaway > 10 && !midSlot(dagPlan(56)));
const src = (await import('node:fs')).readFileSync(new URL('../src/world.js', import.meta.url), 'utf8');
const stepped = eval(src.match(/export const stepped = (.*);/)[1]);
assert(stepped(0) === 0 && stepped(1) === 1 && Math.abs(stepped(0.3) - 1 / 3) < 0.02 && Math.abs(stepped(0.64) - 2 / 3) < 0.02);
console.log('ok', JSON.stringify(k));
