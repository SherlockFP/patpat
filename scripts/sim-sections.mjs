// YETI RUSH set-piece census: a seeded Rush track (chapters on, biomes pinned per chapter as runner.js does), every set piece / section met, per chapter.
// Usage: node scripts/sim-sections.mjs [seed] [km]   (with no args: the census of seed 7 plus the asserts over 12 km x 3 seeds)
import { Track, SECS } from '../src/runner/track.js';
import { ChapterPlan, chapterBiome } from '../src/runner/goals.js';
const sp = (s) => Math.min(26, 9 + s * 0.0045), SETK = new Set(['waves', 'helix', 'skiJump', 'iceBridge', 'halfpipe', 'chasm', 'tube', 'zipline', 'corkscrew', 'loop', 'junction', 'stairs', 'gapJump', 'narrow']);
const BIX = new Map(), bix = (id) => { if (!id) return -1; if (!BIX.has(id)) BIX.set(id, BIX.size); return BIX.get(id); };

function census(seed, km, print) {
  const S = 1000 * km, plan = new ChapterPlan(seed, 0, sp);
  const T = new Track(null, { seed, chapterAt: (s) => plan.at(s), speedAt: sp, biomeIndexAt: (s) => bix(chapterBiome(plan, s)), junctionOk: (s) => chapterBiome(plan, s) !== 'icecave' });      // (biomes.js: no junction in the ice cave)
  for (let i = 0; i < 60 && T.genEnd < S; i++) T.ensure(S);
  const rows = new Map(), tot = {}, kinds = {}, sig = new Set(), all = new Set(), own = new Map(), r = { secM: 0, trackM: 0, portalOff: 0, cold: [], tot };
  let last = null;
  for (const p of T.pieces) {
    if (p.s0 >= S) break;
    const c = plan.at(p.s0), key = c.bonus ? 'bonus' : c.n + ' ' + c.id;
    r.trackM += p.s1 - p.s0; if (p.secK) r.secM += p.s1 - p.s0;
    if (p.kind === 'portal' && Math.min(Math.abs(p.s0 - c.s0), Math.abs(p.s0 - c.s1)) > 70) r.portalOff++;      // a portal away from a chapter border
    if (!c.bonus && c.def.set) { const o = own.get(c) || { n: 0, c }; if (p.kind === c.def.set) o.n++; own.set(c, o); }
    if (p.secK && (p.secK === 'firtina' || p.secK === 'gol') && !['snow', 'icecave', 'glacier', 'aurora'].includes(c.def.biome)) r.cold.push(key + ' ' + p.secK);
    if (!rows.has(key)) rows.set(key, []);
    const k = p.secName ? 'SEC:' + p.secName : SETK.has(p.kind) ? p.kind : null;
    if (p.secK) all.add(T.secAt(p.s0));
    if (p.secK && (p.kind === SECS[p.secK].seq?.[0] || p.secK === 'firtina' && p.kind !== 'portal')) sig.add(T.secAt(p.s0));      // the section really played its rule at least once
    if (p.secK) { const q = (kinds[p.secK] ||= {}); q[p.kind] = (q[p.kind] || 0) + 1; }      // the section's piece mix
    if (SETK.has(p.kind)) tot['#' + p.kind] = (tot['#' + p.kind] || 0) + 1;
    if (!k || (k === last && !p.secName)) continue;      // (a section names only its first piece: two in a row are two sections)
    last = k; rows.get(key).push(k); tot[k] = (tot[k] || 0) + 1;
  }
  // a set chapter that is cut short by the census end does not count
  r.own = [...own.values()].filter((o) => o.c.s1 <= S).map((o) => ({ id: o.c.id, n: o.n, len: o.c.s1 - o.c.s0 }));
  if (print) {
    for (const [k, v] of rows) console.log(k.padEnd(28), v.join(', '));
    console.log('TOTAL', JSON.stringify(tot), 'kinds', Object.keys(tot).length);
    console.log('PIECES', JSON.stringify(kinds));
    console.log('SECTIONS', all.size, 'with their signature piece', sig.size, '| section share', (100 * r.secM / r.trackM).toFixed(1) + '%', '| own set pieces', JSON.stringify(r.own));
  }
  return r;
}

if (process.argv[2]) { census(+process.argv[2], +(process.argv[3] || 5), true); process.exit(0); }
census(7, 6, true);
const fails = [], seen = {}; let secM = 0, trackM = 0;
for (const seed of [3, 7, 11]) {
  const r = census(seed, 12, false);
  secM += r.secM; trackM += r.trackM;
  for (const k in r.tot) if (k[0] === '#') seen[k.slice(1)] = (seen[k.slice(1)] || 0) + r.tot[k];
  const own = census(seed, 16, false).own;      // (16 km: KAYAK RAMPALARI is tour chapter 25)
  for (const o of own) if (o.n < 3) fails.push(`seed ${seed}: set chapter ${o.id} (${o.len} m) has only ${o.n} own set pieces`);
  if (r.cold.length) fails.push(`seed ${seed}: cold-only sections outside cold biomes: ${r.cold.join(', ')}`);
  if (r.portalOff) fails.push(`seed ${seed}: ${r.portalOff} portal(s) away from a chapter border`);
  console.log(`seed ${seed}: own set pieces ${own.map((o) => o.id + ' ' + o.n).join(', ')} | section share ${(100 * r.secM / r.trackM).toFixed(1)}%`);
}
for (const k of ['zipline', 'chasm', 'skiJump', 'stairs', 'gapJump']) if (!(seen[k] >= 1)) fails.push(`${k} never appears in 12 km x 3 seeds`);
if (secM / trackM > 0.2) fails.push(`section share ${(100 * secM / trackM).toFixed(1)}% > 20%`);
console.log('12 km x 3 seeds pieces', JSON.stringify(seen));
for (const f of fails) console.log('FAIL', f);
console.log(fails.length ? `${fails.length} failed` : 'sim-sections OK', `(${Object.keys(SECS).length} section types)`);
process.exit(fails.length ? 1 : 0);
