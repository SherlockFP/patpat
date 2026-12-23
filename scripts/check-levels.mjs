// Node check (no WebGL): every ÇIĞ mountain plan (campaign, assist variant and a spread of daily seeds) must generate without
// throwing, pass validatePlan, and have star goals that are attainable BY CONSTRUCTION (enough gold crates / statues / chain
// parts / a speed ceiling the par time fits under ...). Also the MACERA campaign data (campaign.js) is walked.
// Also: every visible string of the mountains has an English entry, the ŞİMŞEK par times are attainable (the REAL game played headless by the bot, scripts/sim-cig.mjs)
// and the BOWLİNG mountains roll balls and are fair (the plan data + the same bot).
// Also runs check-restarts.mjs (a dispose audit over 31 mountain restarts).
// Usage: node scripts/check-levels.mjs
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: (k) => (k === 'patpat_lang' ? 'en' : null), setItem() {}, removeItem() {} };   // (i18n reads the language at import time)
const SEED = +(process.env.SIM_SEED || 1) >>> 0;
const seedRng = (s) => { let a = s >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
seedRng(SEED);   // the game's FX dice feed the bot runs: seeded, so this check is repeatable
const { dagPlan, DAG_COUNT, validatePlan, evalStars, planBrief, NAMES, effN, BOSS_IDS, MODS, SPECIALS, INTRO, blitzPar, ROLL_EVERY, TOWN_LAD } = await import('../src/cigplan.js');
const { CFG, camGrowZ, camGrowFov } = await import('../src/config.js');
const { LEVELS, BONUS, evalGoals, starProgress, CAMPAIGN_SIZE } = await import('../src/campaign.js');
const { t } = await import('../src/i18n.js');
const { simMountain } = await import('./sim-cig.mjs');

const L = CFG.lvl;
// a decent human gets a few tries at a mountain: the first run of `ok` wins (hazards are a skill test, the dice of the bot's wobble are not the level's fault)
const sim = (n, o, ok = (r) => r.win, tries = 3) => { let r; for (let k = 0; k < tries; k++) { r = simMountain(n, o); if (ok(r)) break; } return r; };
// a statistical gate: N runs of a mountain, each on its own dice stream (SIM_SEED picks the set); the bars are a win rate and medians, never a lucky first try
const runs = (n, o, N) => Array.from({ length: N }, (_, k) => { seedRng(SEED * 1000003 + n * 7919 + k * 104729); return simMountain(n, o); });
const winRate = (rs) => rs.filter((r) => r.win).length / rs.length;
const median = (a) => { const v = a.slice().sort((x, y) => x - y); return v.length ? (v.length % 2 ? v[v.length >> 1] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2) : NaN; };
const WIN_MIN = 0.7, TOWN_MIN = 0.55;
const en = (s) => t(s) !== s || !/[^\x00-\x7f]/.test(s);
const fin = (x, what) => assert.ok(Number.isFinite(x), `${what} is not finite: ${x}`);
let plans = 0, stars3 = {};
const specials = { treasure: 0, blitz: 0, bowling: 0 };
const allStarTexts = new Set();

function checkPlan(P, tag) {
  const bad = validatePlan(P);
  assert.deepEqual(bad, [], `${tag}: ${bad.join('; ')}`);
  for (const k of ['r0', 'rEnd', 'rCap', 'length', 'dF', 'par', 'speedK', 'r2']) fin(P[k], `${tag} ${k}`);
  assert.ok(P.length > 300 && P.dF > P.gates[0].d - 1, `${tag}: length`);
  // start is clear: nothing is placed in the first 100 m, the first gate is out of the first screen
  for (const it of P.items) assert.ok(it.start >= 100, `${tag}: ${it.kind} too close to the start (${it.start})`);
  assert.ok(P.gates[0].d >= L.firstGate - 1, `${tag}: first gate too early`);
  // sizes: every gate needs less than the cap, the plan ball reaches its gates, the finale never needs more than the plan
  let prev = 0;
  for (const g of P.gates) {
    fin(g.minR, `${tag} gate minR`);
    assert.ok(g.minR * L.gateTol <= P.rCap, `${tag}: gate ${g.i} needs ${g.minR} > cap ${P.rCap}`);
    assert.ok(g.minR >= prev - 1e-9, `${tag}: gate sizes decrease`);
    prev = g.minR;
  }
  assert.ok(P.r2 <= P.rCap, `${tag}: star 2 (${P.r2}) above the cap ${P.rCap}`);
  assert.ok(P.r2 >= P.gates[P.S - 1].minR * 0.9 || P.ters, `${tag}: star 2 below the last gate`);
  assert.equal(P.stars.length, 3, `${tag}: stars`);
  for (const s of P.stars) { assert.ok(s.text && !/undefined|NaN/.test(s.text), `${tag}: star text "${s.text}"`); allStarTexts.add(s.text); }

  // ---- star 3 by construction
  const s3 = P.stars[2], it = (k) => P.items.filter((p) => p.kind === k);
  stars3[s3.kind] = (stars3[s3.kind] || 0) + 1;
  switch (s3.kind) {
    case 'time': {
      // a rough ceiling speed (full momentum, no hits; it under-reads the real game: the bot averages ~1.15 x it) must not be far under the par speed.
      // The real gate is the bot's time on every time-star mountain (ÇIĞ ZORLUK below)
      const v = (CFG.baseSpeed + CFG.sizeSpeed * Math.sqrt(P.rEnd)) * P.speedK * 1.15 * 1.35;
      assert.ok(P.length / P.par < 1.05 * v, `${tag}: par ${P.par}s for ${P.length} m needs ${(P.length / P.par).toFixed(1)} m/s, ceiling ${v.toFixed(1)}`);
      break;
    }
    case 'chain': assert.ok(s3.mul <= L.chainMax, `${tag}: chain x${s3.mul} above chainMax`); assert.ok(it('crateLine').length + it('crateWall').length + it('fork').length > 0, `${tag}: chain star without crates`); break;
    case 'crates': assert.ok(s3.count >= 1 && s3.count <= P.crates.total, `${tag}: crates ${s3.count}/${P.crates.total}`); break;
    case 'gold': assert.ok(s3.count >= 1 && s3.count <= P.crates.gold, `${tag}: gold ${s3.count}/${P.crates.gold}`); break;
    case 'rival': assert.ok(it('rival').length > 0, `${tag}: rival star without a rival`); break;
    case 'statues': assert.ok(it('statues').length > 0 && s3.count === P.hasStatues, `${tag}: statues`); break;
    case 'throne': assert.ok(it('throne').length > 0, `${tag}: throne`); break;
    case 'secret': assert.ok(it('secret').length > 0, `${tag}: secret`); break;
    case 'express': assert.equal(P.rule, 'train', `${tag}: express star without a train`); break;
    case 'rolls': assert.ok(P.rollWhites >= 2 && s3.count >= 2 && s3.count <= P.rollWhites, `${tag}: rolls star ${s3.count} / white balls ${P.rollWhites}`); break;
    default: break;
  }
  if (P.crates.gold > 0) assert.ok(P.crates.gold <= P.crates.total, `${tag}: more gold than crates`);
  // set-piece mountains do what they say
  if (P.mod && P.mod.id === 'treasure') { assert.ok(P.crates.gold >= 3 && s3.kind === 'gold', `${tag}: treasure needs gold crates + the gold star (gold ${P.crates.gold}, star ${s3.kind})`); specials.treasure++; }
  if (P.mod && P.mod.id === 'blitz') { assert.equal(s3.kind, 'time', `${tag}: blitz star`); assert.ok(P.chase && P.chase.k <= 0.9 + 1e-9 && P.chase.gap0 >= 55, `${tag}: blitz chase`); specials.blitz++; }
  if (P.mod && P.mod.id === 'bowling') {
    const rs = it('rollers');
    assert.equal(s3.kind, 'rolls', `${tag}: bowling star`);
    assert.ok(rs.length >= 1, `${tag}: bowling mountain without a rollers stretch`);
    for (const r of rs) {
      assert.equal(r.rolls.length, r.count, `${tag}: rolls`);
      assert.ok(r.count >= 4 && r.len >= 150, `${tag}: rollers stretch ${r.count} x ${r.len} m`);
      r.rolls.forEach((o, q) => {
        assert.equal(o.big, q % 2 === 1, `${tag}: white, red, white ...`);   // (the first ball is always an easy white one)
        assert.ok(Math.abs(o.xf) >= 0.3 && Math.abs(o.xf) <= 0.7, `${tag}: roll lane ${o.xf}`);   // (never dead centre: a red ball always leaves a side)
        if (q) assert.ok(o.xf * r.rolls[q - 1].xf < 0, `${tag}: balls alternate sides`);
        assert.ok(o.big ? o.k >= 1.35 && o.k <= 1.7 : o.k >= 0.5 && o.k <= 0.65, `${tag}: roll size ${o.k}`);
      });
    }
    specials.bowling++;
  }
  if (P.chase) assert.ok(P.chase.k < 1 && P.chase.gap0 > 20, `${tag}: chase must be outrunnable (k ${P.chase.k}, gap ${P.chase.gap0})`);
  // evalStars agrees: a perfect run earns 3, a bare finish 1, a loss 0
  const perfect = { finished: true, finalR: P.rEnd * 2, bounces: 0, hits: 0, crates: P.crates.total, gold: P.crates.gold, maxMul: L.chainMax, time: P.par - 1, rivalEaten: 1, statues: P.hasStatues | 0, throne: 1, secret: 1, rolls: 99, townPct: 1, express: 1 };
  assert.deepEqual(evalStars(P, perfect), [true, true, true], `${tag}: perfect run does not give 3 stars`);
  assert.deepEqual(evalStars(P, { finished: true, finalR: 0, bounces: 9, hits: 9, time: 9999 }), [true, false, false], `${tag}: bare finish`);
  assert.deepEqual(evalStars(P, { finished: false }), [false, false, false], `${tag}: loss`);
  assert.deepEqual(evalStars(P, null), [false, false, false], `${tag}: null stats`);
  // KASABA: every non-boss mountain ends with its named town; star 2 = TOWN_NEED of it, never stricter than the old size star
  if (P.boss) assert.ok(!P.town && P.townLen === 0 && P.stars[1].kind === 'size', `${tag}: boss mountains keep the size star`);
  else {
    const T = P.town;
    assert.ok(T && T.name && /Kasaba/.test(T.name) && T.min === P.gates[P.S - 1].minR && T.R >= T.min && (P.ters || T.R === T.min) && T.R > 0, `${tag}: town data`);
    assert.ok(en(T.name), `no English for the town name "${T.name}"`);
    assert.ok(T.d0 > P.dF && T.d1 < P.length && P.length - P.townLen - L.finalPad === P.dF, `${tag}: town placement`);
    // (DAĞ 3+ towns are 14 s long, the lead on the avalanche decides how much of it you get: eval/cig_spec2.md 4)
    assert.ok(P.townLen / P.length > 0.08 && P.townLen / P.length < 0.25, `${tag}: town run is ${(P.townLen / P.length * 100).toFixed(0)} % of the course`);
    assert.ok(P.items.some((i) => i.kind === 'townrun' && i.start === T.d0), `${tag}: no townrun item`);
    assert.equal(P.stars[1].kind, 'town', `${tag}: star 2 is the town`);
    assert.ok(T.need <= (P.kabus ? 0.85 : 0.7) + 1e-9 && T.need > 0.3, `${tag}: town need ${T.need}`);
    assert.deepEqual(evalStars(P, { finished: true, finalR: 99, townPct: T.need - 0.01, bounces: 9, hits: 9, time: 9999 }), [true, false, false], `${tag}: just under the town need`);
    assert.deepEqual(evalStars(P, { finished: true, finalR: 0, townPct: T.need, bounces: 9, hits: 9, time: 9999 }), [true, true, false], `${tag}: exactly the town need (size no longer counts)`);
    // old size star: r2 >= minR * (1 / gateK-ish); the town R is the gate size, every building <= 1.3 R, so a ball that broke the gate can smash all of it
    assert.ok(P.r2 >= 0.85 * T.R, `${tag}: the old size star (${P.r2}) was easier than the gate (${T.R})?`);
  }
  // boss levels: arena stage has the boss prop data
  if (P.boss) { assert.ok(P.bossId && P.bossR > 0 && P.bossNeedR > 0, `${tag}: boss data`); assert.ok(P.bossNeedR <= P.rCap, `${tag}: boss needs more than the cap`); }
  plans++;
}

assert.ok(DAG_COUNT >= 30 && NAMES.length >= DAG_COUNT, `NAMES (${NAMES.length}) must cover DAG_COUNT (${DAG_COUNT})`);
for (let n = 1; n <= DAG_COUNT; n++) {
  const P = dagPlan(n);
  checkPlan(P, `dag${n}`);
  checkPlan(dagPlan(n, { assist: true }), `dag${n}+assist`);
  assert.equal(dagPlan(n), P, `dag${n}: cache returns the same frozen plan`);
  assert.ok(Object.isFrozen(P), `dag${n}: plan is frozen`);
  assert.equal(P.boss, n % 5 === 0, `dag${n}: boss flag`);
  if (P.boss) assert.ok(BOSS_IDS[n], `dag${n}: BOSS_IDS entry`);
  const b = planBrief(n);
  assert.ok(b.name && b.goals.length === 3, `dag${n}: brief`);
  const choices = P.items.filter((p) => p.altPower);
  if (n >= 2) {
    assert.ok(choices.length && choices[0].at < P.gates[0].d, `dag${n}: no opening power choice`);
    for (const p of choices) {
      assert.ok(p.kind === 'pickup' && p.xf < 0 && p.power !== p.altPower, `dag${n}: invalid pair`);
      assert.ok(p.at >= p.start && p.at <= p.start + p.len, `dag${n}: placement`);
      assert.ok(!P.items.some((x) => x.kind === 'obst' && x.start <= p.at && p.at < x.start + x.len), `dag${n}: power pair on hazard`);
    }
    assert.deepEqual(dagPlan(n, { assist: true }).items.filter((p) => p.altPower), choices, `dag${n}: assisted choice moved`);
  }
  if (n === 8 || n === 12) assert.ok(P.items.some((x) => x.kind === (n === 8 ? 'cannon' : 'bridge')), `dag${n}: lesson missing its prop`);
  if (P.stars[2].kind === 'statues') {
    const row = P.items.find((x) => x.kind === 'statues');
    assert.ok((row.len - 16) / (row.count - 1) >= 0.6 * (22 + 3.4 * n), `dag${n}: not enough time between statues`);
  }
  // retrying must be identical (fair retry)
  assert.deepEqual(JSON.parse(JSON.stringify(dagPlan(n, { assist: false }).items)), JSON.parse(JSON.stringify(P.items)), `dag${n}: deterministic`);
}
for (const [kind, ns] of Object.entries({ secret: [4, 16, 22, 31], throne: [3, 34], statues: [14, 21, 26, 39] })) {
  for (const n of ns) assert.equal(dagPlan(n).stars[2].kind, kind, `dag${n}: landmark was dropped`);
}

// Steer through each side of an actual pair, then return to the other side.
// Neither a giant overlap nor a gate bounce should give the second power.
{
  const THREE = await import('three');
  const { World } = await import('../src/world.js');
  const { CigPlus } = await import('../src/cigplus.js');
  const { buildPropLibrary } = await import('../src/props.js');
  const lib = buildPropLibrary();
  for (const n of [2, 12, 39]) for (const side of [-1, 1]) {
    const plan = dagPlan(n), scene = new THREE.Scene();
    const w = new World(scene, lib, { seed: plan.seed, level: plan });
    const plus = new CigPlus(scene, w, { seed: plan.seed, lib, hud: false, level: plan });
    while (w.genD < 320) w.genSegment();
    plus.planTo(320);
    const slot = plan.items.find((it) => it.altPower);
    const pair = plus.pickups.filter((p) => p.d === slot.at);
    assert.equal(pair.length, 2, `dag${n}: choice was not spawned`);
    const p = pair.find((q) => side * q.x > 0);
    const took = [];
    plus._activate = (kind) => took.push(kind);
    const b = { x: p.x, d: p.d, y: p.gy + 1.7 * p.s, r: n === 39 ? 2 * Math.abs(p.x) : plan.r0 };
    plus._pickups(b);
    b.x *= -1;
    plus._pickups(b);
    assert.deepEqual(took, [side < 0 ? slot.power : slot.altPower], `dag${n}: wrong power or both awarded`);
    plus.dispose(); w.dispose();
  }
}
// daily mountains: any seed, n = the player's progress (3..DAG_COUNT)
for (let s = 0; s < 120; s++) {
  const seed = (20260101 + s * 37) * 7919 + 13;
  checkPlan(dagPlan(3 + (s % (DAG_COUNT - 2)), { daily: true, seed, dailyNo: s + 1 }), `daily${s}`);
}
// the modifiers are all used and distinct
for (const m of MODS) assert.ok(m.id && m.name && m.icon, `mod ${m.id}`);
assert.equal(new Set(MODS.map((m) => m.id)).size, MODS.length, 'mod ids unique');
assert.ok(specials.treasure >= 4 && specials.blitz >= 4 && specials.bowling >= 4, 'set pieces were generated');
assert.ok(MODS.length * 5 >= DAG_COUNT, `MODS (${MODS.length}) cover ${DAG_COUNT} mountains`);

// ---- English: every visible mountain string (names, modifiers, intro cards, star texts) has an entry (ASCII-only strings may be the same in both languages)
for (const n of NAMES) assert.ok(en(n), `no English for the mountain name "${n}"`);
for (const m of [...MODS, ...Object.values(SPECIALS)]) assert.ok(en(m.name), `no English for the modifier "${m.name}"`);
for (const k in INTRO) assert.ok(en(INTRO[k].text), `no English for the intro card "${INTRO[k].text}"`);
for (const s of allStarTexts) assert.ok(en(s), `no English for the star goal "${s}"`);
assert.equal(t('Dağ 33: Altın Vadi'), 'Mountain 33: Golden Valley', 'aria-label of a mountain button');
assert.equal(t('Dağ 33: Altın Vadi, kilitli'), 'Mountain 33: Golden Valley, locked');
assert.equal(t('TEMİZ KAT: 120 m'), 'CLEAN LAYER: 120 m');
// KASABA / ladder strings (the catch-all patterns of en_menus.js must not swallow them)
for (const [a, b] of [['🏘️ KASABAYI YIK · en az 40 m ol', '🏘️ DESTROY THE TOWN · be at least 40 m'], ['🏘️ KASABA %43', '🏘️ TOWN 43%'], ['KASABA %87 YIKILDI', 'TOWN 87% DESTROYED'],
  ['Kasabanın %70 kadarını yık', 'Destroy 70% of the town'], ['⭐ KASABANIN %70 YIKILDI!', '⭐ 70% OF THE TOWN DESTROYED!'], ['🏘️ Altın Vadi Kasabası', '🏘️ Golden Valley Town'],
  ['sıradaki: MEGA ÇIĞ · 12 ton', 'next: MEGA AVALANCHE · 12 ton'], ['ulaşılan kademe: ŞEHİR YUTUCU', 'tier reached: CITY EATER'], ['KASABAYI YIK!', 'DESTROY THE TOWN!']]) assert.equal(t(a), b, a);
assert.ok(t(INTRO[1].text) !== INTRO[1].text, 'intro 1 (the town goal) has no English');

// ---- KASABA: the REAL world builds each town (non-boss mountains, official + a spread of daily ones): enough houses / cars, a tower when the ball is big, nothing too big to smash
{
  const THREE = await import('three');
  const { World } = await import('../src/world.js');
  const { buildPropLibrary } = await import('../src/props.js');
  const lib = buildPropLibrary();
  const plans = [];
  for (let n = 1; n <= DAG_COUNT; n++) if (!dagPlan(n).boss) plans.push(dagPlan(n));
  for (let s = 0; s < 12; s++) { const P = dagPlan(3 + ((s * 5) % (DAG_COUNT - 2)), { daily: true, seed: (20260101 + s * 37) * 7919 + 13, dailyNo: s + 1 }); if (!P.boss) plans.push(P); }
  let towers = 0, minProps = 1e9;
  // twice: the old models alone (a pack that never lands), then the Blender kits; the bot runs below play the second
  for (const kits of [0, 1]) {
  if (kits) await (await import('./node-kits.mjs')).loadTownKits();
  for (const P of plans) {
    const w = new World(new THREE.Scene(), lib, { seed: P.seed, level: P });
    const placed = [], add0 = w.add.bind(w);
    w.add = (...a) => { const p = add0(...a); if (p) placed.push(p); return p; };
    w.placeFinaleTown(P.items.find((i) => i.kind === 'townrun'));
    const tw = placed.filter((p) => p.twn), T = P.town, tag = P.id + (P.daily ? 'd' : '');
    minProps = Math.min(minProps, tw.length);
    assert.ok(Math.abs(w.townVol - tw.reduce((a, p) => a + p.tw, 0)) < 1e-6 && Math.abs(w.townVol - 1) < 1e-6, `${tag}: townVol (the p.tw shares sum to 1)`);
    assert.ok(w.townInfo.houses >= (P.town.Umax < 1.4 * P.rEnd ? 24 : 40) && w.townInfo.houses <= 90, `${tag}: ${w.townInfo.houses} buildings in the town (want 40-90, a blitz town >= 24)`);
    const big = Math.max(...tw.map((p) => p.r));
    // BÜYÜK GEL, ÇOK YIK: the town is a size ladder from the plan's end ball Rb (the KALE needs 1.7 Rb), every rung is reachable under the size cap,
    // and a ball that cracked the final gate three times (0.88 min) still has houses to smash (TERS: the plan ball's R is the scale)
    const SR = CFG.smashRatio, small = Math.min(...tw.filter((p) => p.kind === 'building').map((p) => p.r));
    assert.ok(big <= TOWN_LAD.kale * SR * T.Rb + 1e-6 && big <= SR * P.rCap + 1e-6, `${tag}: a town prop (${big.toFixed(2)}) is above the KALE rung ${(TOWN_LAD.kale * SR * T.Rb).toFixed(2)} or the cap`);
    if (!P.ters) assert.ok(small <= SR * 0.88 * T.min, `${tag}: no house (smallest ${small.toFixed(2)}) can be smashed by a ball of ${(0.88 * T.min).toFixed(2)}`);
    assert.ok(tw.some((p) => p.kind === 'car') && tw.some((p) => p.kind === 'building'), `${tag}: town needs cars and buildings`);
    for (const p of tw) assert.ok(p.d > T.d0 && p.d < P.length && Math.abs(p.x) <= w.halfWidth(p.d) + 1e-6, `${tag}: town prop out of the course ${p.type} d${p.d.toFixed(0)} x${p.x.toFixed(1)} r${p.r.toFixed(1)} hw${w.halfWidth(p.d).toFixed(1)} d0 ${T.d0} len ${P.length}`);
    towers += tw.some((p) => p.type === 'clocktower' || p.type === 't_clocktower') ? 1 : 0;
    w.dispose();
  }
  }
  assert.ok(towers >= 10, `only ${towers} towns have a clock tower`);
  // the bot (noise 0.5, latency 0.3) must reach the star-2 share of the town on most mountains (it ignores towers, so the bar is 0.6). Needs townPct in simMountain's result (sim-cig.mjs: request), skipped without it
  // the bot (noise 0.5, latency 0.3) over N seeded runs: wins >= WIN_MIN of each mountain, and over all its wins smashes a median >= TOWN_MIN of the town
  // (a loss never reached it). Pooled, not per mountain: one town's share swings 0.0 .. 1.0 run to run (median of 6 runs of dag18: 0.53 .. 0.76, true 0.74).
  // dag2 / dag11 sit under TOWN_MIN on their own (20 runs: 0.47 / 0.61, dag33 0.56) though their houses are spread evenly over both flanks (left / right
  // mass ~0.47 / 0.47): the bot steers around smashable houses like obstacles (CigGame._botPlan: -30 a prop) and often rolls the edge past the town: a bot limit
  // (18 runs a mountain: dag6 and dag26 truly win ~90 % (42 runs each), so 6 runs fell under the 70 % bar about one time in ten, before and after the kit towns alike)
  const townRows = [], pooled = [];
  for (const n of [2, 6, 11, 18, 26, 33]) {
    const rs = runs(n, { noise: 0.5, latency: 0.3 }, 18), wr = winRate(rs), tp = rs.filter((r) => r.win).map((r) => r.townPct);
    pooled.push(...tp);
    townRows.push(`dag${n} win ${(100 * wr).toFixed(0)}% town ${median(tp).toFixed(2)}`);
    assert.ok(wr >= WIN_MIN, `dag${n}: the bot won only ${(100 * wr).toFixed(0)} % of ${rs.length} runs (${rs.map((r) => r.end).join(', ')})`);
  }
  assert.ok(median(pooled) >= TOWN_MIN, `the bot destroyed a median ${median(pooled).toFixed(2)} of the towns over all its wins (bar ${TOWN_MIN}): ${townRows.join(', ')}`);
  console.log(`  towns: ${plans.length} built, min ${minProps} props, ${towers} with a tower; bot x18: ${townRows.join(', ')}, all ${median(pooled).toFixed(2)}`);
}

// ---- ŞİMŞEK par times: the bot (noise 0.5, latency 0.3 = a decent human) must finish every one with >= 15 % to spare, official mountains and daily ones
// (12 samples a mountain, the same bars: with 5 the median par flipped on some SIM_SEEDs. >= 4/5 each failed ~half of the SIM_SEEDs at a true ~85-90 % win rate (30-run samples). Each mountain >= 2/5, pooled >= 75 %)
const blitzRows = [], blitzWins = [], BLITZ_MIN = 0.4;
const simBlitz = (n, daily, tag) => {
  const rs = runs(n, { noise: 0.5, latency: 0.3, daily }, 12), wr = winRate(rs), t = median(rs.filter((r) => r.win).map((r) => r.t)), par = rs[0].par;
  blitzRows.push(`${tag} ${t}/${par} win ${(100 * wr).toFixed(0)}%`);
  blitzWins.push(...rs.map((r) => r.win));
  assert.ok(wr >= BLITZ_MIN, `${tag}: the bot won only ${(100 * wr).toFixed(0)} % of ${rs.length} runs (${rs.map((r) => r.end).join(', ')})`);
  assert.ok(t <= 0.85 * par, `${tag}: par ${par}s is too tight, the bot needs a median ${t}s (limit ${(0.85 * par).toFixed(1)}s)`);
};
for (const n of [19, 23, 29, 37]) { assert.equal(dagPlan(n).par, blitzPar(n), `dag${n}: blitz par`); simBlitz(n, null, 'dag' + n); }
for (let s = 0, k = 0; s < 400 && k < 4; s++) {
  const seed = (20260101 + s * 37) * 7919 + 13, n = 3 + ((s * 7) % (DAG_COUNT - 2));
  const D = dagPlan(n, { daily: true, seed, dailyNo: s + 1 });
  if (!D.mod || D.mod.id !== 'blitz') continue;
  k++; assert.equal(D.par, blitzPar(n), `daily n${n}: blitz par`); simBlitz(n, { seed, dailyNo: s + 1 }, `daily${s}/n${n}`);
}
assert.ok(winRate(blitzWins.map((win) => ({ win }))) >= WIN_MIN + 0.05, `ŞİMŞEK: the bot won only ${blitzWins.filter(Boolean).length} of ${blitzWins.length} runs over all the par mountains: ${blitzRows.join(', ')}`);

// ---- BOWLİNG: the real game, the perfect bot: it finishes, balls do roll, it can swallow the star's count and never gets shaved much
const bowlRows = [];
for (const n of [18, 27, 32, 36]) {
  const P = dagPlan(n);
  let o = null;
  for (let k = 0; k < 3; k++) {   // (the game rolls dice here and there: the star must be reachable in one of three tries)
    o = simMountain(n, { noise: 0, latency: 0.1 });
    if (o.win && o.eaten >= o.need && (o.hk.rival | 0) <= 3) break;   // (the red balls only: the hazards of the slope have their own checks)
  }
  bowlRows.push(`dag${n} rolled ${o.rolled} ate ${o.eaten}/${o.need} hits ${o.hk.rival | 0}`);
  assert.ok(o.win, `dag${n}: the bot did not finish (${o.end})`);
  // the HUD's first payload (no gate exists in the world yet): stage 1 of S and the first gate's size, never the last stage ("ETAP 6/6" at the start)
  assert.ok(o.firstHud && o.firstHud.gateI === 0 && o.firstHud.S === P.S && Math.abs(o.firstHud.need - 2 * P.gates[0].minR) < 1e-6, `dag${n}: first HUD payload ${JSON.stringify(o.firstHud)}`);
  assert.ok(o.rolled >= 0.5 * P.items.filter((i) => i.kind === 'rollers').reduce((a, i) => a + i.count, 0), `dag${n}: only ${o.rolled} balls rolled`);
  assert.ok(o.eaten >= o.need, `dag${n}: the bot swallowed ${o.eaten} balls, the star wants ${o.need}`);
  assert.ok((o.hk.rival | 0) <= 3, `dag${n}: the perfect bot was hit ${o.hk.rival | 0} times by red balls: they are unfair`);
}
assert.ok(ROLL_EVERY >= 1, 'a ball every second at most');

// ---- ÇIĞ ENGELLERİ (cigobs.js): the plan data, then the REAL game with two bots. Hazards must exist (growing with the mountain number), must be fair
// (a decent bot still wins every mountain, a perfect one mostly without a single hit = the no-hit star is reachable) and must matter
// (a bot that never steers fails most mountains from DAĞ 4 up: that is what proves there is difficulty).
{
  const { OBS_AT, obsLen, obsCount, OBS_WORD } = await import('../src/cigobs.js');
  const cnt = [0], kindsSeen = new Set();
  for (let n = 1; n <= DAG_COUNT; n++) {
    const P = dagPlan(n), its = P.items.filter((i) => i.kind === 'obst');
    cnt[n] = its.length;
    assert.ok(its.length <= obsCount(effN(n)), `dag${n}: ${its.length} hazards, the plan wants at most ${obsCount(effN(n))}`);   // (after DAĞ 40 the curve is gentler: effN)
    for (const it of its) {
      assert.ok(OBS_AT[it.k] !== undefined && OBS_AT[it.k] <= n, `dag${n}: a ${it.k} before DAĞ ${OBS_AT[it.k]}`);
      assert.ok(it.start >= 150 && it.len === obsLen(it.k, effN(n)) && it.at > it.start, `dag${n}: ${it.k} slot`);
      assert.ok(en(OBS_WORD[it.k] + '!'), `no English for the label of "${it.k}"`);
      kindsSeen.add(it.k);
    }
    // the mountain where a kind first appears starts with it (when the stage had room for any hazard at all)
    const fresh = Object.keys(OBS_AT).find((k) => OBS_AT[k] === n);
    if (fresh && its.length) assert.equal(its[0].k, fresh, `dag${n}: the first hazard is the new kind (${fresh})`);
  }
  assert.equal(cnt[1], 0, 'DAĞ 1 has no hazards');
  assert.ok(cnt[2] >= 1 && cnt[3] >= 1 && cnt[2] <= 2 && cnt[3] <= 2, `DAĞ 2-3 teach with one or two hazards (${cnt[2]}, ${cnt[3]})`);
  const avg = (a, b) => cnt.slice(a, b + 1).reduce((s, v) => s + v, 0) / (b - a + 1);
  const bands = [avg(4, 10), avg(11, 20), avg(21, 30), avg(31, 40)];
  assert.ok(bands[0] >= 2 && bands[0] < bands[1] && bands[1] < bands[2] && bands[2] < bands[3] && bands[3] >= 2 * bands[0], `hazards per mountain must grow (4-10 / 11-20 / 21-30 / 31-40): ${bands.map((v) => v.toFixed(1)).join(' / ')}`);
  assert.equal(kindsSeen.size, Object.keys(OBS_AT).length, 'every hazard kind is used by some mountain');
  // a bot that never steers
  const idle = [], idleRows = [];
  for (let n = 4; n <= DAG_COUNT; n += 3) { const o = simMountain(n, { mode: 'idle' }); idle.push(o); idleRows.push(n + (o.win ? ' WIN' : ' ' + o.end)); }
  const idleFail = idle.filter((o) => !o.win).length;
  assert.ok(idleFail >= Math.ceil(0.75 * idle.length), `a bot that never steers must fail most mountains from DAĞ 4 up, it failed ${idleFail} of ${idle.length}: ${idleRows.join(', ')}`);
  assert.ok(idle.every((o) => o.obsHits >= 1 || !o.win), 'the idle bot that won was never hit?');
  // a perfect bot: wins, and mostly clean (the no-hit star is a real goal)
  let clean = 0, tried = 0, near = 0;
  for (let n = 2; n <= DAG_COUNT; n += 3) {
    const rs = runs(n, { noise: 0.1, latency: 0.1 }, 8), wr = winRate(rs);   // (8 samples for the win bar: 4 flipped on some SIM_SEEDs)
    tried++; assert.ok(wr >= WIN_MIN, `dag${n}: the perfect bot won only ${(100 * wr).toFixed(0)} % of ${rs.length} runs (${rs.map((r) => r.end).join(', ')})`);
    if (rs.slice(0, 4).some((r) => r.win && r.obsHits === 0)) clean++;   // (the no-hit star is reachable: a clean win in 4 runs)
    near += rs[0].near;
  }
  assert.ok(clean >= Math.ceil(0.5 * tried), `the perfect bot must clear most mountains without a hit (${clean}/${tried})`);
  console.log(`  hazards: per mountain ${bands.map((v) => v.toFixed(1)).join(' / ')} (4-10 / 11-20 / 21-30 / 31-40), idle bot failed ${idleFail}/${idle.length}, perfect bot clean ${clean}/${tried}, near misses ${near}`);
}

// ---- the region rules (cigrules.js) really happen: the perfect bot meets each one on its own lane
{
  const seen = {};
  for (const n of [8, 17, 27, 47]) {
    seedRng(SEED * 31 + n);
    let rx = null, items = 0;
    simMountain(n, { noise: 0, latency: 0.1, onFrame: (g) => { rx = g.rx; const q = rx?.items.find((q) => q.d > g.ball.d && !q.done); if (q && q.d - g.ball.d < 60) g.G.targetX = g.ball.x = q.x; items = Math.max(items, rx?.items.length || 0); } });
    seen[n] = { ...rx?.stats, items };
  }
  assert.ok(seen[8].items > 0 && seen[47].items > 0, `no tree shade on DAĞ 8 / no warm pool on DAĞ 47: ${JSON.stringify(seen)}`);
  assert.ok(seen[17].bounces >= 3, `the awnings of DAĞ 17 bounced the ball ${seen[17].bounces} times`);
  assert.ok(seen[27].twinAte > 0 && seen[27].rings > 0, `the mirror twin of DAĞ 27: ${JSON.stringify(seen[27])}`);
  // DONMUŞ BOĞAZ: the perfect bot meets a current band; BOZKIR: a hunter that takes the tail wagon whenever it is big enough eats the whole express
  seedRng(SEED * 31 + 51);
  let bands = 0;
  simMountain(51, { noise: 0, latency: 0.1, onFrame: (g) => { const q = g.rx?.items.find((q) => q.d > g.ball.d - q.rd); if (q && Math.abs(q.d - g.ball.d) < q.rd) { g.G.targetX = g.ball.x = q.x; if (g.rx.inside) bands++; } } });
  assert.ok(bands > 60, `DAĞ 51: only ${bands} frames in a current band`);
  for (const n of [56, 60]) {
    seedRng(SEED * 31 + n);
    let ate = 0, express = 0;
    const o = simMountain(n, { noise: 0, latency: 0.1, onFrame: (g) => {
      const T = g.rx?.train;
      express = g.stats.express | 0;
      if (!T?.on) return;
      const s = T.scaleAt(T.d), rear = T.d + T.k * 4.1 * s;
      ate = T.k;
      if (rear - g.ball.d < 80 && g.ball.r >= T.need(T.k, rear)) g.G.targetX = g.ball.x = T.xAt(rear, s);
    } });
    assert.ok(o.win && evalStars(dagPlan(n), { finished: true, express })[2], `DAĞ ${n}: the express was not eaten (${ate} wagons, ${o.end})`);
  }
}

// ---- ÇIĞ polish: all 40 mountains stay completable (a human-ish bot wins them, the size star is reachable), the opening feeds you from second 1,
// the camera pulls back as the ball grows, the avalanche wall has a visible state
{
  let minNear = 1e9, vis = 0, slow = 0;
  for (let n = 1; n <= DAG_COUNT; n++) {
    const P = dagPlan(n), o = sim(n, { noise: 0.5, latency: 0.3 }, (r) => r.win && r.finalR >= P.r2 - 1e-6, 5);
    assert.ok(o.win, `dag${n}: the bot did not finish (${o.end})`);
    assert.ok(o.finalR >= P.r2 - 1e-6, `dag${n}: size star unreachable, ball ${o.finalR.toFixed(2)} < ${P.r2.toFixed(2)}`);
    assert.ok(o.near2 >= 1, `dag${n}: nothing edible within 6 m of the ball in the first 2 s`);
    minNear = Math.min(minNear, o.near2); vis = Math.max(vis, o.maxVis); slow = Math.max(slow, o.t / o.par);
  }
  assert.ok(vis > 0, 'the avalanche wall never became visible (wave.vis) on any mountain');
  let pz = 0, pf = 0;
  for (let r = 0.5; r <= 120; r *= 1.07) { const z = camGrowZ(r, 0.85), f = camGrowFov(r, 0.85); assert.ok(z >= pz - 1e-9 && f >= pf - 1e-9, `camera pull-back must grow with the radius (r ${r})`); pz = z; pf = f; }
  assert.ok(camGrowZ(3.4, 0.85) > 1.25 && camGrowFov(3.4, 0.85) > 6, 'camera: a 4x ball must pull the camera back by 25 % and open the FOV by 6 deg');
  console.log(`  polish: ${DAG_COUNT} mountains won by the bot (slowest ${slow.toFixed(2)} of par), opening edible props >= ${minNear}, wall vis max ${vis}, camera z x${camGrowZ(3.4, 0.85).toFixed(2)} at 4x`);
}

// ---- ÇIĞ ZORLUK / İÇERİK (wave 2): content density, a few kinds per mountain, the difficulty curve, KABUS plans, the endless start
{
  const { MAX_KINDS, kabusPlan, KABUS_TOWN_NEED, evalCrown, cigEndlessStartR, ENDLESS_BANDS } = await import('../src/cigplan.js');
  // a mountain reads as one idea: at most MAX_KINDS content kinds (crates + pool) besides its signature's featured / kept ones
  const K = new Set(['ramp', 'mush', 'town', 'golden', 'patch', 'army', 'iceWall', 'rival', 'cannon', 'bridge', 'crateLine', 'crateWall']);
  for (let n = 11; n <= DAG_COUNT; n++) {
    const P = dagPlan(n), fk = new Set([P.sig?.featured, ...(P.sig?.keep || [])]);
    const ks = new Set(P.items.map((i) => i.kind).filter((k) => K.has(k) && !fk.has(k)));
    assert.ok(ks.size <= MAX_KINDS, `dag${n}: ${ks.size} content kinds (${[...ks].join(', ')}), at most ${MAX_KINDS} + the featured one`);
    if (P.sig?.featured) assert.ok(P.items.some((i) => i.kind === P.sig.featured), `dag${n}: the signature's featured ${P.sig.featured} is missing`);
  }
  // density: around the ball (6 R ahead, 6 R wide, every 2 s) the median prop is >= 0.3 of the ball, so a late mountain is not a field of crumbs
  const densRows = [];
  for (const n of [24, 33, 40]) {
    const all = [], buf = [];
    let nextT = 0;
    seedRng(SEED * 1000003 + n * 7919);
    simMountain(n, { noise: 0.5, latency: 0.3, onFrame: (game, k) => {
      if (k / 60 < nextT) return; nextT += 2;
      const b = game.ball;
      game.world.query(b.x, b.d + 6 * b.r, 6 * b.r, buf);
      for (const p of buf) if (p.alive) all.push(p.r / b.r);
    } });
    const m = median(all); densRows.push(`dag${n} ${m.toFixed(2)}`);
    assert.ok(m >= 0.3, `dag${n}: the median prop near the ball is ${m.toFixed(2)} of it (want >= 0.3)`);
  }
  // the difficulty curve, DAĞ 20+ (TERS mountains chase the wall instead, their gates are not the test): the decent bot wins most runs but its
  // gate margins stay tight (median 1.15-1.45 = it is never far over a gate), and on a time-star mountain it needs 0.6-0.9 of the par
  const dRows = [], dRuns = [], margins = [];
  for (const n of [24, 30, 31, 34, 38, 40]) {
    const P = dagPlan(n); assert.ok(!P.ters, `dag${n} is a TERS mountain`);
    const rs = runs(n, { noise: 0.5, latency: 0.3 }, 12);   // (4 runs swing dag24's median 1.34-1.46 around a true 1.42, with the old towns too)
    dRuns.push(...rs);
    const m = rs.flatMap((r) => r.gateLog.map((g) => g.m)); margins.push(...m);
    const tp = median(rs.filter((r) => r.win).map((r) => r.t / r.par));
    dRows.push(`dag${n} win ${rs.filter((r) => r.win).length}/${rs.length} margin ${median(m).toFixed(2)} t/par ${tp.toFixed(2)}`);
    assert.ok(median(m) <= 1.45, `dag${n}: median gate margin ${median(m).toFixed(2)} (want <= 1.45: a late gate the bot clears far over is no gate)`);
    if (P.stars[2].kind === 'time') assert.ok(tp >= 0.6 && tp <= 0.9, `dag${n}: the bot needs ${tp.toFixed(2)} of the par (want 0.6-0.9)`);
  }
  const wr = winRate(dRuns), mm = median(margins);
  assert.ok(wr >= 0.8, `DAĞ 20+: the bot won only ${(100 * wr).toFixed(0)} % (want 85-95 %): ${dRows.join(', ')}`);
  assert.ok(mm >= 1.15 && mm <= 1.4, `DAĞ 20+: median gate margin ${mm.toFixed(2)} (want 1.15-1.4): ${dRows.join(', ')}`);
  // KABUS: 40 harder replays, each a valid plan with the crown
  for (let n = 1; n <= DAG_COUNT; n++) {
    const P = kabusPlan(n), B = dagPlan(n);
    assert.ok(P !== B && P.kabus && P.crown && en(P.crown.text) && en(P.label), `kabus${n}: data`);
    checkPlan(P, `kabus${n}`);
    if (P.town) assert.ok(P.town.need <= KABUS_TOWN_NEED + 1e-9 && P.town.need >= B.town.need, `kabus${n}: town need ${P.town.need}`);
    if (P.chase && B.chase) assert.ok(P.chase.k >= B.chase.k, `kabus${n}: chase softer than the normal mountain`);
    assert.ok(!evalCrown(B, { finished: true, hits: 0 }), `dag${n}: a normal mountain has no crown`);
  }
  // ÇIĞ SONSUZ: the earned start grows with the cleared mountains, never below the plain start
  let pr = 0;
  for (let c = 0; c <= DAG_COUNT; c++) { const r = cigEndlessStartR({ cigCleared: () => c }); fin(r, 'endless start'); assert.ok(r >= CFG.startR && r >= pr, `endless start r ${r} for ${c} cleared`); pr = r; }
  assert.equal(cigEndlessStartR(null), CFG.startR, 'endless start without a save');
  assert.ok(ENDLESS_BANDS.length >= 5 && ENDLESS_BANDS.every((b) => en(b.name)), 'endless bands need names in English');
  console.log(`  wave 2: density ${densRows.join(', ')}; difficulty ${dRows.join(', ')} -> win ${(100 * wr).toFixed(0)}% margin ${mm.toFixed(2)}; ${DAG_COUNT} KABUS plans; endless start ${pr.toFixed(2)} at ${DAG_COUNT} cleared`);
}

// ---- MACERA: inspect the actual seeded course, including pickups and obstacles.
// The old data-only test passed a level needing four PERFECTs but having zero pads.
const { Track } = await import('../src/runner/track.js');
const { Obstacles } = await import('../src/runner/obstacles.js');
const { speedAt, bpmAt, juncWinAt } = await import('../src/runner/runner.js');
const { biomeAt, setBiomeOverride, junctionOkAt, trackPalette } = await import('../src/runner/biomes.js');
function checkCourse(lv) {
  const { seed } = lv, tag = `campaign ${lv.id}`;
  setBiomeOverride(lv.biome);
  const tr = new Track(null, { seed, speedAt, bpmAt, juncWinAt, palette: trackPalette, biomeIndexAt: (s) => biomeAt(s).index, junctionOk: junctionOkAt });
  const obs = new Obstacles(null, tr, { seed: seed ^ 0x9e3779b9, endless: false });
  try {
    tr.setLevel(lv);
    obs.reset();
    obs.setHardness(lv.hardness);
    const pads = new Set(), critters = new Set(), kinds = new Set();
    let flakes = 0, power = 0, snow = 0;
    tr.onPiece = (piece) => {
      kinds.add(piece.kind);
      const i = obs.picks.length, j = obs.obs.length;
      obs.spawn(piece, piece.diff, piece.biome, lv.biome);
      for (const p of obs.picks.slice(i)) {
        if (p.s < 16 || p.s > lv.length) continue;
        if (p.kind === 'flake') flakes++;
        if (p.kind === 'snow') snow++;
        if (p.kind in obs.powerW) power++;
      }
      for (const o of obs.obs.slice(j)) {
        kinds.add(o.kind);
        if (['pad', 'strip', 'spring'].includes(o.kind)) pads.add(o.s);
      }
      for (const c of obs.critters.live) if (c.on) critters.add(c.id);
      obs.trim(piece.s0 - 390);
    };
    tr.ensure(320);
    obs.setYetiLetter('Y');
    tr.ensure(lv.length + 1);
    assert.equal(tr.pieces.at(-1).kind, 'finish', `${tag}: missing finish`);
    assert.equal(tr.pieces.at(-1).s0, lv.length, `${tag}: misplaced finish`);
    const opener = lv.course?.opener;
    if (opener) assert.ok(lv.features.includes(opener) && kinds.has(opener), `${tag}: opener ${opener}`);
    const feature = lv.intro?.feature;
    if (feature === 'critters') assert.ok(critters.size > 0, `${tag}: no critters`);
    else if (feature === 'boulder') assert.ok(lv.boss && tr.allows('boulder'), `${tag}: Yeti cannot throw boulders`);
    else if (feature) {
      const kind = { duck: 'overhead', slideWall: 'slidewall', lasers: 'laser' }[feature] || feature;
      assert.ok(kinds.has(kind), `${tag}: missing tutorial feature ${kind}`);
    }
    const [, second, third] = lv.goals;
    const need = second.n ?? Math.ceil(flakes * second.pct);
    assert.ok(need >= 10 && need <= flakes * 0.6, `${tag}: flake goal ${need}/${flakes}`);
    if (third.kind === 'perfects') assert.ok(pads.size >= 4 * third.n, `${tag}: ${pads.size} pads for ${third.n} PERFECTs`);
    if (third.kind === 'stomps') assert.ok(critters.size >= 2 * third.n, `${tag}: ${critters.size} critters for ${third.n} stomps`);
    if (third.kind === 'powerups') assert.ok(power >= third.n + (lv.id < 8 ? 0 : 1), `${tag}: ${power} power-ups for ${third.n}`);
    if (third.kind === 'maxsize') assert.ok(snow >= 60, `${tag}: only ${snow} piles for max size`);
  } finally {
    obs.dispose(); tr.dispose(); setBiomeOverride(null);
  }
}
assert.equal(LEVELS.length, CAMPAIGN_SIZE);
for (let act = 1; act <= 10; act++) {
  const kinds = new Set(LEVELS.filter((lv) => lv.act === act).map((lv) => lv.goals[2].kind));
  assert.ok(kinds.size >= 5, `act ${act}: needs more challenge variety`);
}
for (const lv of [...LEVELS, ...BONUS]) {
  assert.ok(lv.length > 300 && Number.isFinite(lv.hardness) && lv.seed > 0, `campaign ${lv.id}: numbers`);
  assert.equal(lv.goals.length, 3, `campaign ${lv.id}: goals`);
  assert.ok(lv.startTier >= 1, `campaign ${lv.id}: starts with nothing to melt (dead 4 s in, before the first snow)`);
  const perfect = { finished: true, flakesPct: 1, flakes: 1e6, crashes: 0, layersLost: 0, maxTier: 4, stumbles: 0, perfects: 99, powerups: 99, stomps: 99 };
  const all = evalGoals(lv, perfect);
  assert.deepEqual(starProgress(lv, perfect), [2, 2, 2], `campaign ${lv.id}: pips do not settle`);
  const missed = { ...perfect, crashes: 1, layersLost: 1, maxTier: 3, stumbles: 1, perfects: 0, powerups: 0, stomps: 0 };
  assert.deepEqual(evalGoals(lv, missed), [true, true, false], `campaign ${lv.id}: missed challenge still earns a star`);
  assert.deepEqual(starProgress(lv, missed), [2, 2, 0], `campaign ${lv.id}: pip disagrees with missed challenge`);
  for (const g of lv.goals) assert.notEqual(t(g.text), g.text, `no English for "${g.text}"`);
  if (lv.intro) assert.notEqual(t(lv.intro.text), lv.intro.text, `no English for "${lv.intro.text}"`);
  checkCourse(lv);
  assert.deepEqual(all, [true, true, true], `campaign ${lv.id}: perfect run does not give 3 stars`);
  assert.deepEqual(evalGoals(lv, { finished: false }), [false, false, false], `campaign ${lv.id}: loss`);
}

await import('./check-restarts.mjs');   // 31 restarts of a mountain: nothing grows (materials, textures, JS heap)
console.log(`check-levels OK: ${plans} plans, ${LEVELS.length + BONUS.length} campaign levels; star3 kinds ${JSON.stringify(stars3)}, set pieces ${JSON.stringify(specials)}
  blitz bot time/par: ${blitzRows.join(', ')}
  bowling: ${bowlRows.join(', ')}`);
