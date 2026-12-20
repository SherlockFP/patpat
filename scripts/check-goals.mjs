// Node check (no browser): the Rush goal layer (ladder, medals, personal bests, nearest goal, record chase, weekly rivals, streak, one settle pass against a fake save).
// Usage: node scripts/check-goals.mjs
import assert from 'node:assert/strict';
import { TIER_AT, MAX_TIER, tierOf, tierInfo, leagueIdx, promotion, stepReward, medalFor, MEDALS, MEDAL_FIXED, comparePb, pbBeats, pbPay, pickNearest, streakStep,
  recPayout, REC_POP, recPops, dcTargets, dcStep, dcView, DC_COIN, beatHz, recMetres, RECORD_NEAR, toNextTier, LEAGUES } from '../src/runner/ladder.js';
import { rivalScores, rivalName, placeOf, nextAbove, settle, placePrize, weekKey, anchor } from '../src/runner/rivals.js';
import { rollWeek, settleRun } from '../src/runner/progress.js';
import { recordEqDist, isScoreRecord } from '../src/runner/goals.js';
import { weekInfo } from '../src/runner/runner.js';
import { HUNT_TR, HUNT_EN, HUNT_LEN, HUNT_STREAK, huntWord, letterRisk, LETTER_H, mboxRoll, pickGoal1, goal1Text, penTarget, penMilestones } from '../src/runner/hunt.js';
import { meta } from '../src/meta.js';

let n = 0;
const ok = (name, c) => { n++; assert.ok(c, name); };

// ---- ladder: monotonic, every league reachable, boundaries ----
ok('tiers ascend', TIER_AT.every((v, i) => i === 0 || v > TIER_AT[i - 1]));
ok('every league reachable (3 steps each)', LEAGUES.every((_, li) => tierOf(TIER_AT[li * 3 + 2]) === li * 3 + 3 && leagueIdx(li * 3 + 3) === li));
let prev = 0; for (let s = 0; s <= 300000; s += 50) { const t = tierOf(s); assert.ok(t >= prev); prev = t; }
n++;
assert.equal(tierOf(399), 0); assert.equal(tierOf(400), 1); assert.equal(tierOf(1000), 3); assert.equal(tierOf(1500), 4); assert.equal(tierOf(250000), 18); assert.equal(tierOf(1e9), 18);
assert.equal(tierInfo(1).label, 'Kar Tanesi I'); assert.equal(tierInfo(8).label, 'Buz II'); assert.equal(tierInfo(18).label, 'Efsane III'); n += 4;
ok('step marks line up with round scores', [5000 > 4500, TIER_AT.includes(25000), TIER_AT.includes(50000), TIER_AT.includes(100000), TIER_AT.includes(250000)].every(Boolean));
const pr = promotion(tierOf(3199), 4500);
ok('3199 -> 4500 promotes into Buz I (tier 7) paying steps 6..7 + the league entry', pr.from === 5 && pr.to === 7 && pr.leagueUp && pr.coins === stepReward(6) + stepReward(7) + 120);
ok('a run 1 under a threshold does not promote', promotion(tierOf(1499), 1499).to === 3 && promotion(3, 1499).coins === 0);
ok('promotion pays only tiers above the stored peak', promotion(7, 4500).coins === 0 && promotion(7, 4500).to === 7);
ok('step reward grows with the tier (tier^2 / 2), capped at 150', stepReward(1) === 1 && stepReward(15) === 113 && stepReward(18) === 150 && Math.max(...TIER_AT.map((_, i) => stepReward(i + 1))) <= 150);
const full = promotion(0, 1e9);
ok('whole ladder pays a bounded sum (economy)', full.to === 18 && full.coins > 1500 && full.coins < 4000 && promotion(0, 3200).coins < 120);
ok('toNextTier', toNextTier(3199) === 1 && toNextTier(1e9) === 0 && toNextTier(0) === 400);

// ---- medals ----
ok('medal thresholds ordered', MEDAL_FIXED.every((v, i) => i === 0 || v > MEDAL_FIXED[i - 1]) && MEDALS[1].coins < MEDALS[2].coins && MEDALS[3].coins < MEDALS[4].coins);
const mf = (a, b, c) => medalFor(a, b, c);
ok('medalFor relative', mf(5000, 10000) === 1 && mf(8000, 10000) === 2 && mf(10000, 10000) === 3 && mf(12500, 10000) === 4 && mf(4999, 10000) === 0);
ok('medalFor fixed scale for new players, none under 50 m', mf(700, 0) === 1 && mf(1600, 0) === 2 && mf(4500, 0) === 3 && mf(12000, 0) === 4 && mf(9999, 9999, 50) === 3 && mf(9999, 9999, 49) === 0);

// ---- personal bests ----
ok('pb baseline is silent, improvement needs +max(1,5%)', comparePb({}, { hop: 8 }).improved.length === 0 && comparePb({}, { hop: 8 }).next.hop === 8);
ok('pb: 10 -> 14 improves, 10 -> 10 does not', comparePb({ hop: 10 }, { hop: 14 }).improved[0].k === 'hop' && comparePb({ hop: 10 }, { hop: 10 }).improved.length === 0 && comparePb({ hop: 10 }, { hop: 10 }).next.hop === 10);
ok('pb: below the floor never counts', !pbBeats('hop', 2, 4) && comparePb({ stomp: 3 }, { stomp: 4 }).improved.length === 0);
ok('pb: 5 stats at most, pay capped at 40', comparePb({ hop: 6, stomp: 6, spd: 9, blast: 3, chap: 3 }, { hop: 20, stomp: 20, spd: 30, blast: 9, chap: 9 }).improved.length === 5 && pbPay(5) === 40 && pbPay(1) === 10);

// ---- nearest goal ----
const pn = (g, b) => pickNearest(g, b);
ok('nearest: smallest gap wins', pn([{ k: 'rival', gap: 840 }, { k: 'medal', gap: 1200 }, { k: 'rec', gap: 3200 }, { k: 'ladder', gap: 3200 }], 10000).goal.k === 'rival');
ok('nearest: all gaps > 35% -> the ladder step', pn([{ k: 'rival', gap: 4000 }, { k: 'rec', gap: 5000 }, { k: 'ladder', gap: 9000 }], 10000).goal.k === 'ladder');
ok('nearest: ties break rival > medal > rec > ladder', pn([{ k: 'ladder', gap: 500 }, { k: 'rec', gap: 500 }, { k: 'medal', gap: 500 }, { k: 'rival', gap: 500 }], 10000).goal.k === 'rival' && pn([{ k: 'ladder', gap: 500 }, { k: 'rec', gap: 500 }], 10000).goal.k === 'rec');
ok('retry pulses iff gap <= 15% of best', pn([{ k: 'rec', gap: 1500 }], 10000).pulse && !pn([{ k: 'rec', gap: 1501 }], 10000).pulse);

// ---- record chase ----
ok('recordEqDist', recordEqDist(1000, 2000, 5000) === 2500 || recordEqDist(1000, 2000, 5000) === 1000 + 3000 * 1000 / 2000);
ok('recordEqDist unknown early', recordEqDist(10, 100, 5000) === 0);
ok('countdown window is 300 m', RECORD_NEAR === 300 && recMetres(237) === 240 && recMetres(1) === 10 && beatHz(300) === 1.2 && Math.abs(beatHz(0) - 2.4) < 1e-9);
ok('+10% pops: 1.0999 -> 0, 1.25 -> 2, capped at 10', recPops(10999, 10000) === 0 && recPops(12500, 10000) === 2 && recPops(1e9, 10000) === 10 && recPops(9000, 10000) === 0 && recPops(10000, 0) === 0);
ok('record payout 50 + 10 per 10%, cap 150', recPayout(0) === 50 && recPayout(0.25) === 70 && recPayout(9) === 150 && 50 + REC_POP * 10 === 150 && recPayout(5) === 150);
ok('no record under 100 pts (isScoreRecord)', !isScoreRecord(50, 0) && !isScoreRecord(99, 99) && isScoreRecord(150, 120));

// ---- rivals ----
const wk = '2026-W46';
const t1 = rivalScores(wk, 5000, 3), t2 = rivalScores(wk, 5000, 3);
ok('table deterministic for (week, anchor, day)', t1.every((v, i) => v === t2[i]) && t1.length === 30);
ok('table strictly sorted (non-increasing)', t1.every((v, i) => i === 0 || v <= t1[i - 1]));
ok('table differs between weeks', rivalScores('2026-W47', 5000, 3).some((v, i) => v !== t1[i]));
let climbs = true; for (let d = 0; d < 6; d++) { const a = rivalScores(wk, 5000, d), b = rivalScores(wk, 5000, d + 1); const sa = [...a].sort((x, y) => x - y), sb = [...b].sort((x, y) => x - y); /* per-rival monotonic is checked through the sum + the top */ if (!(b[0] >= a[0] * 0.98) || sb.reduce((x, y) => x + y) < sa.reduce((x, y) => x + y)) climbs = false; }
ok('the table climbs over the week', climbs);
ok('place(0) = unranked, place(huge) = 1, A on day 3 sits mid-table', placeOf(t1, 0) === 0 && placeOf(t1, 1e9) === 1 && placeOf(rivalScores(wk, 5000, 3), 5000) >= 8 && placeOf(rivalScores(wk, 5000, 3), 5000) <= 18);
// pointer walk: sweeping a score from 0 up fires exactly count(rival <= score) overtakes, once each, in descending-rank order
{
  const sc = rivalScores(wk, 3000, 2); let ri = nextAbove(sc, 0), fired = 0, last = 31, okOrder = true;
  for (let v = 0; v <= sc[0] * 1.1; v += 7) { while (ri >= 0 && v > sc[ri]) { fired++; if (ri + 1 >= last) okOrder = false; last = ri + 1; ri--; } }
  ok('pointer walk fires each rival once in order', fired === 30 && okOrder && ri === -1);
}
ok('anchor floor 2000, no NaN', anchor(0) === 2000 && rivalScores(wk, anchor(0), 0).every((v) => Number.isFinite(v) && v > 0));
ok('names stable per week, from the list', rivalName(wk, 3) === rivalName(wk, 3) && typeof rivalName(wk, 30) === 'string' && new Set(Array.from({ length: 30 }, (_, i) => rivalName(wk, i + 1))).size === 30);
ok('week prizes', placePrize(1).coins === 1000 && placePrize(3).coins === 600 && placePrize(10).coins === 300 && placePrize(20).coins === 150 && placePrize(30).coins === 60 && placePrize(0).coins === 0);
ok('weekKey matches the runner weekInfo (menu, run and result read one key)', weekKey(new Date(2026, 10, 16)) === weekInfo(new Date(2026, 10, 16)).key && weekKey(new Date(2026, 0, 1)) === weekInfo(new Date(2026, 0, 1)).key);

// ---- streak (injected day numbers) ----
{
  let rs = { k: 0, n: 0 }; const seq = [];
  for (const d of [100, 101, 101, 103, 104, 105, 106, 107, 108, 109, 110]) { const r = streakStep(rs, d); rs = r.rs; seq.push(r.n + (r.reward ? 'r' : '')); }
  ok('streak sequence', seq[0] === '1' && seq[1] === '2' && seq[2] === '2' && seq[3] === '1');
  const day = (st, d) => streakStep(st, d);
  let s2 = { k: 10, n: 2 }; ok('streak reward at 3 / 5 / 7 once', day(s2, 11).reward.coins === 100 && day({ k: 10, n: 4 }, 11).reward.coins === 250 && day({ k: 10, n: 6 }, 11).reward.coins === 500 && day({ k: 10, n: 2 }, 10).reward === null && day({ k: 10, n: 13 }, 11).reward.coins === 100 && day({ k: 10, n: 7 }, 11).reward === null);
}

// ---- one settle pass against a fake save: pays once, old saves load, place consistent ----
const mkSave = (init = {}) => {
  const d = { coins: 0, lad: 0, pb: null, med: { b: 0, s: 0, g: 0, p: 0 }, rv: null, streak: null, pen: 0, penBest: 0, ...init };
  return {
    d, addCoins(c) { d.coins += Math.floor(c); }, runnerLadTier: () => d.lad, setRunnerLadTier(t) { d.lad = Math.max(d.lad, t); }, runnerPb: () => ({ hop: 0, stomp: 0, spd: 0, blast: 0, chap: 0, ...(d.pb || {}) }), setRunnerPb(o) { d.pb = { ...o }; },
    runnerMedals: () => d.med, addRunnerMedal(id) { d.med[id]++; }, runnerRv: () => (d.rv ? { ...d.rv } : null), setRunnerRv(o) { d.rv = { ...o }; }, lastRunnerStreak: () => d.streak,
    runnerPen: () => d.pen, addRunnerPen(x) { d.pen += x; return d.pen; }, runnerPenBest: () => d.penBest, setRunnerPenBest(x) { d.penBest = Math.max(d.penBest, x); },
  };
};
{
  const sv = mkSave(), run = { score: 4600, dist: 900, bestBefore: 3000, wk, hop: 0, stomp: 0, spd: 0, blast: 0, chap: 0 };
  const a = settleRun(sv, null, run);
  ok('settle: promotion into Buz I paid once, medal paid', a.lad.up && a.lad.to === 7 && a.medal === 4 && sv.d.coins === a.coins && a.coins === promotion(0, 4600).coins + MEDALS[4].coins);
  const c1 = sv.d.coins, b = settleRun(sv, null, { ...run, bestBefore: 4600 });
  ok('settle again: the ladder pays nothing twice', !b.lad.up && sv.d.coins - c1 === b.coins && b.coins === MEDALS[3].coins);
  ok('settle: weekly place stable between result and menu math', b.rv.place === placeOf(rivalScores(wk, b.rv.wb > 0 ? sv.d.rv.A : 2000, new Date().getDay() === 0 ? 6 : (new Date().getDay() + 6) % 7), sv.d.rv.wb));
}
{
  const sv = mkSave({ lad: 0 }), r = settleRun(sv, null, { score: 300, dist: 400, bestBefore: 20000, wk, hop: 0, stomp: 0, spd: 0, blast: 0, chap: 0 });
  ok('old save with a big best: retroactive tiers paid once, flagged', r.lad.retro && !r.lad.up && sv.d.lad === tierOf(20000) && r.lad.coins > 0 && settleRun(sv, null, { score: 300, dist: 400, bestBefore: 20000, wk }).lad.coins === 0);
}
{
  const sv = mkSave(), p0 = settleRun(sv, null, { score: 120, dist: 49, bestBefore: 0, wk });
  ok('under 50 m: no medal, no weekly score, nothing paid', p0.medal === 0 && sv.d.coins === 0 && sv.d.rv.wb === 0);
}
{
  const sv = mkSave({ rv: { wk: '2026-W40', A: 4000, wb: 9000, last: null } });
  const st = rollWeek(sv, null, wk, 9000);
  ok('week end settles once and rolls the table', st && st.place >= 1 && sv.d.coins === st.coins && sv.d.rv.wk === wk && rollWeek(sv, null, wk, 9000) === null && sv.d.coins === st.coins);
  ok('settle(null/unranked) is a no-op', settle(null) === null && settle({ wk: 'x', A: 2000, wb: 0 }) === null);
}

// ---- daily score goals ----
{
  ok('daily targets use the floors for a new player', dcTargets(0).join() === '800,1800,4000' && dcTargets(10000).join() === '6000,9000,13000');
  const a = dcStep(null, 5, 10000, 9500);
  ok('daily: reaching target 2 with 1 attempt pays 50 + 120 once', a.counted && a.hits.join() === '0,1' && a.coins === 170 && a.dc.n === 1 && !a.chest);
  const b = dcStep(a.dc, 5, 10000, 9500);
  ok('daily: the same targets never pay twice', b.hits.length === 0 && b.coins === 0 && b.dc.n === 2);
  const c = dcStep(b.dc, 5, 12000, 14000);
  ok('daily: third target pays 250 and opens a chest, A stays the day-start best', c.hits.join() === '2' && c.coins === DC_COIN[2] && c.chest && c.dc.A === 10000);
  const d = dcStep(c.dc, 5, 12000, 99999);
  ok('daily: the 4th attempt does not count', !d.counted && d.coins === 0 && d.dc.n === 3);
  ok('daily: a new day resets', dcStep(c.dc, 6, 14000, 100).dc.n === 1 && dcView(c.dc, 6, 14000).n === 0 && dcView(c.dc, 5, 14000).hit === 3);
}

{
  const sv = mkSave(), d0 = JSON.stringify(sv.d), r = settleRun(sv, null, { score: 5200, dist: 900, bestBefore: 3000, wk, daily: true, hop: 9, stomp: 9, spd: 30, blast: 4, chap: 3 }, true);
  ok('dry settle (the revive preview) writes and pays nothing, shows no medal / promotion, still names ONE goal', JSON.stringify(sv.d) === d0 && r.coins === 0 && r.medal === 0 && !r.lad.up && !!r.near);
}
// ---- SÜRÜ SEFERİ: the run's penguin target, village badges, the settle writes the village (never on a dry settle) ----
{
  ok('penTarget: 2 in the first runs, best + 1 capped at 25 later', penTarget(0, 0) === 2 && penTarget(30, 9) === 25 && penTarget(0, 5) === 3 && penTarget(6, 5) === 7);
  assert.deepEqual(penMilestones(9, 26), [10, 25]); n++;
  let boxes = 0; const mt = { addBoxes(k) { boxes += k; } };
  const sv = mkSave(), base = { score: 300, dist: 400, bestBefore: 5000, wk: '', hop: 0, stomp: 0, spd: 0, blast: 0, chap: 0 };
  const c0 = settleRun(mkSave(), mt, base).coins, r = settleRun(sv, mt, { ...base, pen: 12 });
  ok('settle pen 12 from 0: badge 10 crossed, 1 box, +100 flakes, village + best written', JSON.stringify(r.pen) === JSON.stringify({ run: 12, total: 12, best: 12, ms: [10], goal: 0 }) && boxes === 1 && r.coins === c0 + 100 && sv.d.pen === 12 && sv.d.penBest === 12);
  const s2 = mkSave(), d0 = JSON.stringify(s2.d), q = settleRun(s2, mt, { ...base, pen: 30, penT: 3 }, true);
  ok('dry settle with penguins (the revive preview) shows the rescue row, writes and pays nothing', JSON.stringify(s2.d) === d0 && q.coins === 0 && boxes === 1 && JSON.stringify(q.pen) === JSON.stringify({ run: 30, total: 30, best: 30, ms: [10, 25], goal: 150 }));
  const s3 = mkSave(), g = settleRun(s3, mt, { ...base, pen: 3, penT: 3 }), g2 = settleRun(mkSave(), mt, { ...base, pen: 2, penT: 3 });
  ok('the run target pays its 150 flakes in the settle, once, only when reached', g.coins === c0 + 150 && g.pen.goal === 150 && g2.coins === c0 && g2.pen.goal === 0);
  ok('a run without penguins has no pen line', !settleRun(mkSave(), mt, base).pen);
}


// ---- the Subway loop: daily word, letter difficulty, mystery box, the ONE named goal, mission-set multiplier, 5-day streak ----
{
  ok('hunt: 12 words per language, all ' + HUNT_LEN + ' letters, no duplicates', [HUNT_TR, HUNT_EN].every((L) => L.length === 12 && new Set(L).size === 12 && L.every((w) => [...w].length === HUNT_LEN)));
  ok('hunt: the word is deterministic per day and differs on consecutive days', huntWord('2026-11-16') === huntWord('2026-11-16') && huntWord('2026-11-16') !== huntWord('2026-11-17') && huntWord('2026-11-16', true) !== huntWord('2026-11-17', true));
  const seen = new Set(); for (let d = 0; d < 12; d++) seen.add(huntWord('2026-12-' + String(d + 1).padStart(2, '0')));
  ok('hunt: 12 days show 12 different words', seen.size === 12);
  ok('hunt: the same index in both languages (progress survives a language switch)', HUNT_TR.length === HUNT_EN.length && huntWord('2026-11-16') === HUNT_TR[(((Math.floor(Date.UTC(2026, 10, 16) / 86400000) * 5) % 12) + 12) % 12]);
  ok('letters get harder: risk never drops, heights rise with risk, the last letter is the riskiest', [0, 1, 2, 3, 4].every((i) => i === 0 || letterRisk(i) >= letterRisk(i - 1)) && letterRisk(0) === 0 && letterRisk(4) === 2 && LETTER_H[0] < LETTER_H[1] && LETTER_H[1] < LETTER_H[2]);
  const cnt = { coins: 0, score: 0, gem: 0, chest: 0 }; let bad = 0;
  for (let i = 0; i < 10000; i++) { const r = mboxRoll(i / 10000); cnt[r.k]++; if (!(r.v > 0) || (r.k === 'coins' && (r.v < 30 || r.v > 90)) || (r.k === 'score' && (r.v < 300 || r.v > 800))) bad++; }
  ok('mystery box: the same roll pays the same, small prizes only, mostly flakes, chests/gems rare (' + JSON.stringify(cnt) + ')', bad === 0 && mboxRoll(0.3).v === mboxRoll(0.3).v && cnt.coins > 5000 && cnt.gem + cnt.chest <= 1500 && cnt.chest <= 500 && cnt.coins + cnt.score + cnt.gem + cnt.chest === 10000);
  const fmt = (n) => n.toLocaleString('tr-TR');
  const rv = { place: 12, name: 'Mert', score: 4400 };
  ok('named goal: the daily letter comes first', pickGoal1({ letter: 'T', best: 4000, score: 0, rvNext: rv }).kind === 'letter');
  const g = pickGoal1({ letter: '', best: 4000, score: 0, rvNext: rv });
  ok('named goal: a rival within 35% of the best is #12 Mert, 400 points away -> "#12 Mert: 400 puan"', g.kind === 'rival' && goal1Text(g, 4000, fmt) === '#12 Mert: 400 puan');
  const g2 = pickGoal1({ letter: '', best: 4200, score: 0, rvNext: null });
  ok('named goal: else the next league step -> "BUZ I: 300 kaldı" style line', g2.kind === 'ladder' && g2.target === 4500 && goal1Text(g2, 4200, fmt) === 'BUZ I: 300 kaldı');
  ok('named goal: nothing near -> null (the mission strip speaks); reached goals are replaced', pickGoal1({ letter: '', best: 1000, score: 0, rvNext: { place: 3, name: 'X', score: 99999 } }) === null || pickGoal1({ letter: '', best: 1000, score: 0, rvNext: { place: 3, name: 'X', score: 99999 } }).kind === 'ladder');
  ok('named goal: an open mission / a record still to beat keeps the strip (only the letter outranks them)', pickGoal1({ letter: '', best: 4000, score: 0, scoreGoals: false, rvNext: rv }) === null && pickGoal1({ letter: 'T', best: 4000, score: 0, scoreGoals: false, rvNext: rv }).kind === 'letter');
  const g3 = pickGoal1({ letter: '', best: 4000, score: 4900, rvNext: { place: 11, name: 'Ece', score: 5100 } });
  ok('named goal: once the rival is passed the next one is picked from the live score', g3.kind === 'rival' && g3.place === 11 && pickGoal1({ letter: '', best: 4000, score: 5200, rvNext: { place: 11, name: 'Ece', score: 5100 } }).kind === 'ladder');
  // meta: the hunt over 6 days (the clock is faked), the 5-day streak pays more, the 5th letter ends the word
  const realNow = Date.now, t0 = new Date(2026, 10, 16, 12).getTime();
  try {
    let day = 0; Date.now = () => t0 + day * 86400000;
    const sv = mkSave(); meta.init(new Proxy(sv, { get: (o, k) => (k in o ? o[k] : () => 0) }));
    let H = meta.letterHunt();
    ok('meta hunt: the word of the day, 5 tiles, first letter next', H.word === huntWord('2026-11-16') && H.found.length === HUNT_LEN && H.nextLetter === 0 && H.letter === H.word[0] && H.letterEn === H.wordEn[0]);
    const pays = [];
    for (let d = 0; d < HUNT_STREAK + 1; d++) {
      day = d; H = meta.letterHunt();
      let last = null; for (let i = 0; i < HUNT_LEN; i++) { const r = meta.collectLetter(); ok('meta hunt: letter ' + (i + 1) + ' of day ' + (d + 1) + ' is ' + H.word[i], r && r.letter === H.word[i] && r.count === i + 1 && r.complete === (i === HUNT_LEN - 1)); last = r; }
      pays.push(last.reward); ok('meta hunt: a finished word pays flakes + a chest', last.reward.coins > 0 && last.reward.boxes >= 1);
      ok('meta hunt: nothing more to find today', meta.letterHunt().complete && meta.collectLetter() === null);
    }
    ok('meta hunt: the 5th day of the streak pays the big prize (gems + more flakes), day 6 starts over', pays[4].coins >= 2 * pays[3].coins && pays[4].crystals >= 1 && !pays[5].crystals && meta.letterHunt().streak === 6);
    const m0 = meta.multiplier(), n0 = meta.missionSetsDone();
    ok('meta: the mission-set multiplier is what the HUD identity shows (x' + m0 + ', set ' + n0 + ')', Number.isInteger(m0) && m0 >= 1 && m0 <= meta.maxMultiplier());
  } finally { Date.now = realNow; }
}

// ---- Rush TOUR REMIX + BÖLÜM N'DEN BAŞLA (goals.js ChapterPlan) ----
{
  const { ChapterPlan, TOUR, CHAPTER_BY_ID, tourRemix, chapterStartS, startChapterPrice } = await import('../src/runner/goals.js');
  const seq = (seed, runs, best = 6000) => { const p = new ChapterPlan(seed, best, () => 20, runs), o = []; for (let s = 0; o.length < 7;) { const c = p.at(s); if (!c.bonus) o.push(c.id); s = c.s1 + 0.5; } return o; };
  const before = 'yamac,orman,sakura,tunel,volkan,ray,cig';
  ok('runs <= 3: the fixed tour (' + before + ')', [1, 2, 3].every((sd) => [0, 3].every((r) => seq(sd, r).join() === before)));
  const v = [1, 2, 3].map((sd) => seq(sd, 4).slice(2).join());
  ok('runs > 3, best 6000: seeds 1-3 give 3 different chapter 3-7 orders (' + v.join(' | ') + ')', new Set(v).size === 3 && v.every((x) => x !== before.split(',').slice(2).join()));
  ok('runs > 3: chapters 1-2 stay Yamaç, Orman; same seed = same order', [1, 2, 3, 9].every((sd) => seq(sd, 9).slice(0, 2).join() === 'yamac,orman' && seq(sd, 9).join() === seq(sd, 9).join()));
  let allOk = true, adj = 0;
  for (let sd = 1; sd <= 60; sd++) for (const best of [0, 1500, 6000]) {
    const o = tourRemix(sd, best);
    if (o.length !== TOUR.length || new Set(o).size !== TOUR.length) allOk = false;
    o.forEach((id, i) => { if (i >= 2 && CHAPTER_BY_ID[id].unlock > best && o.slice(i).some((x) => CHAPTER_BY_ID[x].unlock <= best)) allOk = false; if (i && CHAPTER_BY_ID[id].biome === CHAPTER_BY_ID[o[i - 1]].biome) adj++; });
  }
  ok('remix: every tour type once, unlocked ones first (best distance), locked ones after', allOk);
  ok('remix: (almost) never the same biome twice in a row (' + adj + ' in 180 orders: only where the locked tail keeps tour order)', adj <= 12);
  const p5 = new ChapterPlan(3, 6000, () => 20, 5, 5), c0 = p5.at(0);
  ok('start chapter 5: the plan opens at chapter 5 from s = 0 with its type; it starts later in a full run', c0.n === 5 && c0.s0 === 0 && c0.id === seq(3, 5)[4] && chapterStartS(3, 6000, 5, 5) > 1000);
  ok('start chapter price grows with n', startChapterPrice(3) > 0 && startChapterPrice(6) > startChapterPrice(3));
}

console.log(`check-goals: OK (${n} checks)`);
