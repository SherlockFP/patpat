// YETI RUSH set-piece census: a seeded Rush track (chapters on), every set piece / section met, per chapter. Usage: node scripts/sim-sections.mjs [seed] [km]
import { Track } from '../src/runner/track.js';
import { ChapterPlan } from '../src/runner/goals.js';
const seed = +(process.argv[2] || 7), S = 1000 * +(process.argv[3] || 5), sp = (s) => Math.min(26, 9 + s * 0.0045);
const plan = new ChapterPlan(seed, 0, sp), T = new Track(null, { seed, chapterAt: (s) => plan.at(s), speedAt: sp });
for (let i = 0; i < 40 && T.genEnd < S; i++) T.ensure(S);
const SETK = new Set(['waves', 'helix', 'skiJump', 'iceBridge', 'halfpipe', 'chasm', 'tube', 'zipline', 'corkscrew', 'loop', 'junction', 'stairs']);
const rows = new Map(), tot = {}, kinds = {}, sig = new Set(), all = new Set(), SIG = { kanyon: 'split', rampa: 'gapRamp', cam: 'slalom', gol: 'straight' };
let last = null;
for (const p of T.pieces) {
  if (p.s0 >= S) break;
  const c = plan.at(p.s0), key = c.bonus ? 'bonus' : c.n + ' ' + c.id;
  if (!rows.has(key)) rows.set(key, []);
  const k = p.secName ? 'SEC:' + p.secName : SETK.has(p.kind) ? p.kind : null;
  if (p.secK) all.add(T.secAt(p.s0));
  if (p.secK && (p.kind === SIG[p.secK] || p.secK === 'firtina' && p.kind !== 'portal')) sig.add(T.secAt(p.s0));      // the section really played its rule at least once
  if (p.secK) { const q = (kinds[p.secK] ||= {}); q[p.kind] = (q[p.kind] || 0) + 1; }      // the section's piece mix (kanyon: split, rampa: gapRamp, göl: long straights)
  if (!k || (k === last && !p.secName)) continue;      // (a section names only its first piece: two in a row are two sections)
  last = k; rows.get(key).push(k); tot[k] = (tot[k] || 0) + 1;
}
for (const [k, v] of rows) console.log(k.padEnd(28), v.join(', '));
console.log('TOTAL', JSON.stringify(tot), 'kinds', Object.keys(tot).length);
console.log('PIECES', JSON.stringify(kinds));
console.log('SECTIONS', all.size, 'with their signature piece', sig.size);
