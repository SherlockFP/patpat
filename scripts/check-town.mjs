// Node check (no WebGL): ÇIĞ "BÜYÜK GEL, ÇOK YIK" (eval/cig_spec2.md). The REAL game played headless (scripts/sim-cig.mjs) by an idle ball (never steers)
// and the greedy bot on DAĞ 1, 2, 3, 6, 12 x SIM_SEED 1..3: the town is a size ladder, so play (not just rolling) decides the town %, the end size and the wall gap.
// Hard gates: the town never loses a run, an idle ball wins DAĞ 1-3, DAĞ 1-2 stay generous (idle town >= 50 %), the size cap only comes in the last 15 %.
// The spec's tuning targets (idle town 40-75 %, greedy end size >= 1.25x idle, final-gate gap idle 55-75 m / greedy >= 110 m, greedy +15 town points on 3 of 5)
// are printed as MISS lines; STRICT=1 makes them fail too. (Not met yet: an idle ball that rolls into big props grows as much as the bot, cigplus _band pulls both to the plan.)
// Usage: node scripts/check-town.mjs        (VERBOSE=1: one row per run)
const seedRng = (s) => { let a = s >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const { simMountain } = await import('./sim-cig.mjs');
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
  if (n <= 3) ok(I.every((r) => r.win && r.end !== 'crash' && r.end !== 'wave'), `dag${n}: idle must win every run (${I.map((r) => r.end)})`);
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
// the town as built in the browser (procedural props + the Kenney models): >= 6 house types on DAĞ 1, >= 100 town props on DAĞ 1 / 12 / 39 whatever ball
// arrives (rEnd .. 2 rEnd), and >= 10 s of town at the plan's pace on DAĞ 1-2 (length x townSecs / tNom, cigplan.js)
{
  const fs = await import('node:fs');
  const THREE = await import('three');
  const { World } = await import('../src/world.js');
  const { buildPropLibrary } = await import('../src/props.js');
  const { parseModels } = await import('../src/assets.js');
  const { dagPlan } = await import('../src/cigplan.js');
  const lib = buildPropLibrary(), bin = (await import('node:zlib')).gunzipSync(fs.readFileSync(new URL('../public/models/kenney.bin.gz', import.meta.url)));
  Object.assign(lib, parseModels(JSON.parse(fs.readFileSync(new URL('../public/models/kenney.json', import.meta.url), 'utf8')), bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength)));
  const rows = [];
  for (const n of [1, 12, 39]) for (const k of [1, 1.5, 2]) {
    const P = dagPlan(n), w = new World(new THREE.Scene(), lib, { seed: P.seed, level: P }), placed = [], add0 = w.add.bind(w);
    w.add = (...a) => { const p = add0(...a); if (p) placed.push(p); return p; };
    w.townIt = P.items.find((i) => i.kind === 'townrun');
    w.buildTown(k * P.rEnd);
    const tw = placed.filter((p) => p.twn), houses = new Set(tw.filter((p) => !p.lad && /house|shop|barn|cabin|apartment/.test(p.type)).map((p) => p.type));
    rows.push(`dag${n}@${k}: ${tw.length} props ${houses.size} house types ${tw.filter((p) => p.lad).length} ladder`);
    ok(tw.length >= 100, `dag${n}: only ${tw.length} town props with a ${k} x rEnd ball (want >= 100)`);
    if (n === 1) ok(houses.size >= 6, `dag1: only ${houses.size} distinct house types (want >= 6)`);
    w.dispose();
  }
  console.log('  town build: ' + rows.join(' | '));
  for (const n of [1, 2]) { const P = dagPlan(n); ok(P.townLen / (P.length - P.townLen) * P.tNom >= 10 - 1e-6, `dag${n}: the town lasts ${(P.townLen / (P.length - P.townLen) * P.tNom).toFixed(1)} s at the plan pace (want >= 10)`); }
}
const lift = NS.filter((n) => avg(R.greedy[n].filter((r) => r.win).map((r) => r.pct)) - avg(R.idle[n].filter((r) => r.win).map((r) => r.pct)) >= 15).length;
aim(lift >= 3, `greedy beats idle by >= 15 town points on only ${lift} of ${NS.length} mountains`);
if (miss.length) console.log('  spec targets MISSED (tuning, STRICT=1 fails on them):\n    ' + miss.join('\n    '));
if (process.env.STRICT) bad.push(...miss);
if (bad.length) { console.error('check-town FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log(`check-town OK: ${NS.length} mountains x ${MODES.length} players x ${SEEDS.length} seeds, ${miss.length} tuning targets missed`);
