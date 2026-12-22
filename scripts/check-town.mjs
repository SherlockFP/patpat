// Node check (no WebGL): ÇIĞ "BÜYÜK GEL, ÇOK YIK" (eval/cig_spec2.md). The REAL game played headless (scripts/sim-cig.mjs) by an idle ball (never steers)
// and the greedy bot on DAĞ 1, 2, 3, 6, 12 x SIM_SEED 1..3: the town is a size ladder, so play (not just rolling) decides the town %, the end size and the wall gap.
// Hard gates: the town never loses a run, an idle ball wins DAĞ 1-3, DAĞ 1-2 stay generous (idle town >= 50 %), the size cap only comes in the last 15 %.
// The spec's tuning targets (idle town 40-75 %, greedy end size >= 1.25x idle, final-gate gap idle 55-75 m / greedy >= 110 m, greedy +15 town points on 3 of 5)
// are printed as MISS lines; STRICT=1 makes them fail too. (Not met yet: an idle ball that rolls into big props grows as much as the bot, cigplus _band pulls both to the plan.)
// Usage: node scripts/check-town.mjs        (VERBOSE=1: one row per run)
const seedRng = (s) => { let a = s >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const { simMountain } = await import('./sim-cig.mjs');
await (await import('./node-kits.mjs')).loadTownKits();   // (the sims play the town the browser builds)
const NS = [1, 2, 3, 6, 12], SEEDS = [1, 2, 3], MODES = ['idle', 'greedy'];
const avg = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : NaN);
const fmt = (v, d = 0) => (Number.isFinite(v) ? v.toFixed(d) : 'no wins');   // (a set with no winning runs prints that, never NaN)
const w0 = (v, u = '%') => (Number.isFinite(v) ? u : '');
const R = {};   // R[mode][n] = runs
for (const mode of MODES) for (const n of NS) for (const sd of SEEDS) {
  seedRng(sd * 1000003 + n * 7919);
  const o = simMountain(n, { mode }), row = { end: o.end, win: o.win, pct: Math.round(100 * o.townPct), fin: o.finalR / o.rEnd, gap: o.gapFinal, capAt: o.rCapAt, gates: o.gateLog };
  ((R[mode] ||= {})[n] ||= []).push(row);
  if (process.env.VERBOSE) console.log(`  ${mode.padEnd(6)} dag${String(n).padEnd(2)} s${sd} ${o.end.padEnd(5)} town ${String(row.pct).padStart(3)}% fin ${row.fin.toFixed(2)}xrEnd gapF ${String(row.gap).padStart(4)} capAt ${row.capAt} margins ${o.gateLog.map((g) => g.m).join('/')}`);
}
for (const n of NS) console.log(`  dag${n}: ` + MODES.map((m) => { const rs = R[m][n], w = rs.filter((r) => r.win); return `${m} win ${w.length}/${rs.length} town ${w.length ? fmt(avg(w.map((r) => r.pct))) + '%' : 'no wins'} fin ${fmt(avg(rs.map((r) => r.fin)), 2)} gap ${n <= 2 ? '-' : fmt(avg(rs.filter((r) => r.gap >= 0).map((r) => r.gap)))}`; }).join(' | '));
const bad = [], miss = [];
const ok = (c, m) => { if (!c) bad.push(m); }, aim = (c, m) => { if (!c) miss.push(m); };
for (const n of NS) {
  const I = R.idle[n], Gr = R.greedy[n];
  if (n <= 2) ok(I.every((r) => r.win && r.end !== 'crash' && r.end !== 'wave'), `dag${n}: idle must win every run (${I.map((r) => r.end)})`);
  if (n === 3) ok(Gr.every((r) => r.win) && I.some((r) => !r.win), `dag3: from here on steering decides: the steering ball wins (${Gr.map((r) => r.end)}), a hands-off ball does not always (${I.map((r) => r.end)})`);   // (was: idle wins dag3 too; the playtest found that nobody learned to steer)
  const ip = avg(I.filter((r) => r.win).map((r) => r.pct));
  for (const r of I.concat(Gr)) ok(r.win || !r.fb, `dag${n}: a run was lost in the town (${r.end})`);
  if (n >= 3) aim(ip >= 40 && ip <= 75, `dag${n}: idle town ${fmt(ip)}${w0(ip)} (want 40-75)`);
  else ok(ip >= 50, `dag${n}: idle town ${fmt(ip)}${w0(ip)} (want >= 50)`);
  aim(avg(Gr.map((r) => r.fin)) >= 1.25 * avg(I.map((r) => r.fin)), `dag${n}: greedy finalR ${fmt(avg(Gr.map((r) => r.fin)), 2)} < 1.25 x idle ${fmt(avg(I.map((r) => r.fin)), 2)}`);
  if (n >= 3) {   // (no avalanche on DAĞ 1-2)
    const ig = avg(I.filter((r) => r.gap >= 0).map((r) => r.gap)), gg = avg(Gr.filter((r) => r.gap >= 0).map((r) => r.gap));
    aim(ig >= 55 && ig <= 75, `dag${n}: idle gap at the final gate ${fmt(ig)}${w0(ig, ' m')} (want 55-75)`);
    aim(gg >= 110, `dag${n}: greedy gap at the final gate ${fmt(gg)} m (want >= 110)`);
  }
  for (const r of I.concat(Gr)) ok(!r.capAt || r.capAt >= 0.85, `dag${n}: rCap reached at ${r.capAt} of the course (want >= 0.85 or never)`);
}
// The town as built in the browser (the packed Blender kits), for a ball that arrives at 1 / 1.5 / 2 x rEnd (1.5 at most past DAĞ 5): a table of its proportions in ball diameters of the
// town's own scale U (P.town.Umax caps it: a ball far over the plan finds a town smaller than itself). Bars: median house 0.55-1.0, KULE / KALE 1.35-3.5 (a
// stadium is broad, not tall: 0.8), 40-90 buildings (a blitz town 24), tons within 20 % of the town before the rebuild, special buildings >= 2 s apart.
{
  const THREE = await import('three');
  const { World } = await import('../src/world.js');
  const { dagPlan } = await import('../src/cigplan.js');
  const { townTons } = await import('../src/townplan.js');
  const { browserLib } = await import('./node-kits.mjs');
  const lib = await browserLib(), ms = () => Number(process.hrtime.bigint()) / 1e6;   // (sim-cig stubs performance.now)
  // the town without its lazy builder (townbuild.js did not load): rows of old houses, all of the town's volume, nothing outside the slope
  const oldLib = Object.fromEntries(Object.entries(lib).filter(([k]) => !/^[kt]_/.test(k)));
  for (const n of [1, 6, 12, 18, 24, 34, 39]) {
    const P = dagPlan(n), w = new World(new THREE.Scene(), oldLib, { seed: P.seed, level: P });
    w.placeSkyline = w.placeFinaleTown = undefined; w.townIt = P.items.find((i) => i.kind === 'townrun'); w.buildTown(P.town.Ut); w.clearTown(); w.buildTown(P.rEnd);
    const tw = w.statics.filter((p) => p.twn);
    ok(tw.length === 40 && Math.abs(w.townVol - 1) < 1e-6 && tw.every((p) => Math.abs(p.x) <= w.halfWidth(p.d) && p.d < P.length), `dag${n}: the plain town has ${tw.length} houses, volume ${w.townVol.toFixed(2)}`);
    w.dispose();
  }
  for (const n of [1, 12, 24, 29, 39]) for (const k of n <= 5 ? [1, 1.5, 2] : [1, 1.25, 1.5]) {   // (past DAĞ 5 the size cap CFG.lvl.capK is 1.5 x rEnd: 2 x never arrives)
    const P = dagPlan(n), it = P.items.find((i) => i.kind === 'townrun'), blitz = n === 29;
    let w, best = 1e9;
    for (let i = 0; i < 4; i++) {
      w?.dispose();
      w = new World(new THREE.Scene(), lib, { seed: P.seed, level: P });
      w.placeSkyline(); w.townIt = it;
      const t0 = ms(); w.buildTown(k * P.rEnd); best = Math.min(best, ms() - t0);
    }
    const tw = w.statics.filter((p) => p.twn), U = w.townInfo.U, tag = `dag${n}@${k}`, h = (p) => (p ? p.h / (2 * U) : NaN);
    const hs = tw.filter((p) => p.kind === 'building' && !p.lad).map(h).sort((a, b) => a - b), med = hs[hs.length >> 1], kule = h(tw.find((p) => p.kule)), kale = h(tw.find((p) => p.kale));
    const tons = tw.reduce((s, p) => s + p.mass, 0), old = townTons(n, P.rEnd, k), types = new Set(tw.filter((p) => p.kind === 'building' && !p.lad).map((p) => p.type)), all = new Set(tw.map((p) => p.type));
    console.log(`  town ${tag.padEnd(9)} U ${U.toFixed(1).padStart(4)} m  ${String(w.townInfo.houses).padStart(2)} buildings, ${types.size} house types of ${all.size}  house ${med.toFixed(2)}  KULE ${kule.toFixed(2)}  KALE ${n < 3 ? '-' : kale.toFixed(2)} balls  ${Math.round(tons)} t (old ${Math.round(old)})  build ${best.toFixed(1)} ms`);
    ok(w.townInfo.houses >= (blitz ? 24 : 40) && w.townInfo.houses <= 90, `${tag}: ${w.townInfo.houses} buildings (want 40-90, a blitz town >= 24)`);
    ok(med >= 0.55 && med <= 1, `${tag}: median house height ${med.toFixed(2)} ball diameters (want 0.55-1)`);
    ok(kule >= 1.35 && kule <= 3.5, `${tag}: KULE ${kule.toFixed(2)} ball diameters tall (want 1.35-3.5)`);
    if (n >= 3) ok(kale >= (/stadium/.test(tw.find((p) => p.kale).type) ? 0.8 : 1.35) && kale <= 3.5, `${tag}: KALE ${kale.toFixed(2)} ball diameters tall`);
    ok(Math.abs(tons / old - 1) <= 0.2, `${tag}: ${Math.round(tons)} t, the old town had ${Math.round(old)} (want within 20 %)`);
    ok(types.size >= 3 && [...types].every((t) => t.startsWith('t_')), `${tag}: house types ${[...types]} (want >= 3, all from the kit)`);
    ok(all.size <= 15, `${tag}: ${all.size} types in the town, one draw call each (want <= 15)`);
    const hot = w.townInfo.hot.map((p) => p.d).sort((a, b) => a - b), v = (P.length - P.townLen) / P.tNom * P.town.pace;
    ok(hot.length >= (n < 2 || k > 1 || blitz ? 1 : 3), `${tag}: ${hot.length} special buildings`);
    for (let i = 1; i < hot.length; i++) ok((hot[i] - hot[i - 1]) / v >= 1.9, `${tag}: special buildings only ${((hot[i] - hot[i - 1]) / v).toFixed(1)} s apart (want 2)`);
    ok(w.decor.filter((p) => p.sky && p.kind === 'building').every((p) => Math.abs(p.x) > w.halfWidth(p.d) || p.d > P.length), `${tag}: a skyline building stands where the ball can roll`);
    aim(best < 25, `${tag}: building the town takes ${best.toFixed(0)} ms (want < 25)`);
    w.dispose();
  }
  for (const n of [1, 2]) { const P = dagPlan(n), s = P.townLen / (P.length - P.townLen) * P.tNom / P.town.pace; ok(s >= 10, `dag${n}: the town lasts ${s.toFixed(1)} s at the plan pace (want >= 10)`); }
}
const lift = NS.filter((n) => avg(R.greedy[n].filter((r) => r.win).map((r) => r.pct)) - avg(R.idle[n].filter((r) => r.win).map((r) => r.pct)) >= 15).length;
aim(lift >= 3, `greedy beats idle by >= 15 town points on only ${lift} of ${NS.length} mountains`);
if (miss.length) console.log('  spec targets MISSED (tuning, STRICT=1 fails on them):\n    ' + miss.join('\n    '));
if (process.env.STRICT) bad.push(...miss);
if (bad.length) { console.error('check-town FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log(`check-town OK: ${NS.length} mountains x ${MODES.length} players x ${SEEDS.length} seeds, ${miss.length} tuning targets missed`);
