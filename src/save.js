import { queueBackup, guard } from './backup.js';
import { platform } from './platform.js';
import { streakStep, dayNum } from './runner/ladder.js';

const KEY = 'cig.save.v1';
// first level 120 (60 with the welcome 50% coupon): the 60 welcome + 100 wheel ❄️ of session 1 always buy one permanent upgrade
export const PERM_COSTS = [120, 350, 800, 1500, 2500];
const RUNNER_DEF = () => ({ best: 0, bestDist: 0, runs: 0, tut: false, turnHints: 0, lipHints: 0, seen: { boulder: false, slidewall: false, train: false } });
const CIG_DEF = () => ({ ch: {}, tut: 0, dailyCh: {}, endless: { tons: 0, dist: 0, runs: 0 }, lv: { stars: {}, best: {}, intro: {}, fails: {}, pct: {}, cleared: 0 } });
export const CIG_LEVELS = 40;
const SCHEMA = 1;   // bump + add a step in migrate() when the saved shape changes

const fresh = () => ({
  v: SCHEMA,
  level: 1, stars: {}, best: {}, daily: {},
  coins: 0,                                   // ❄️ kar tanesi — shop currency
  owned: { skin: ['classic'], trail: ['classic'] },
  selected: { skin: 'classic', trail: 'classic' },
  totalTons: 0, runs: 0,
  runner: RUNNER_DEF(),
  cig: CIG_DEF(),
});

let lastBeat = false, lastStreak = null;
const localDay = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const COIN_CAP = 999999999;   // keeps the wallet a safe integer, ASCII-sortable and far below any float precision issue
// Old saves have no `v`: they are schema 0 and already match the shape below (the loader fills every missing field). Future steps go here.
function migrate(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return p;
  if (!Number.isFinite(p.v)) p.v = 0;
  // if (p.v < 2) { ...reshape...; p.v = 2; }
  return p;
}

let data = fresh();
try {
  const raw = localStorage.getItem(KEY);
  if (raw) {
    const parsed = migrate(JSON.parse(raw));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('bad save');
    const base = fresh();
    data = { ...base, ...parsed, owned: { ...base.owned, ...parsed.owned }, selected: { ...base.selected, ...parsed.selected } };
    // Corrupted storage must never turn into NaN seeds or crashes.
    data.v = SCHEMA;
    if (!Number.isFinite(data.level) || data.level < 1) data.level = 1;
    data.coins = Number.isFinite(data.coins) ? Math.min(COIN_CAP, Math.max(0, Math.floor(data.coins))) : 0;
    for (const k of ['stars', 'best', 'daily']) if (!data[k] || typeof data[k] !== 'object') data[k] = {};
    for (const k of ['skin', 'trail']) {
      if (!Array.isArray(data.owned[k])) data.owned[k] = base.owned[k].slice();
      data.owned[k] = data.owned[k].filter((x) => typeof x === 'string');
      if (!data.owned[k].includes('classic')) data.owned[k].push('classic');
      if (typeof data.selected[k] !== 'string') data.selected[k] = 'classic';
    }
    if (!Number.isFinite(data.totalTons) || data.totalTons < 0) data.totalTons = 0;
    if (!Number.isFinite(data.runs) || data.runs < 0) data.runs = 0;
    if (!data.runner || typeof data.runner !== 'object') data.runner = base.runner;
    {
      const d = RUNNER_DEF(), r = data.runner;
      r.best = r.best ?? d.best; r.bestDist = r.bestDist ?? d.bestDist; r.runs = r.runs ?? d.runs;
      r.tut = r.tut ?? d.tut; r.turnHints = r.turnHints ?? d.turnHints; r.lipHints = r.lipHints ?? d.lipHints;
      if (!r.seen || typeof r.seen !== 'object') r.seen = d.seen;
      for (const k in d.seen) r.seen[k] = r.seen[k] ?? false;
      if (Array.isArray(r.top)) { r.top = r.top.filter((e) => e && Number.isFinite(e.dist)).slice(0, 10); r.top.sort((a, b) => b.dist - a.dist); } else if (r.top !== undefined) delete r.top;
    }
    if (!data.cig || typeof data.cig !== 'object') data.cig = CIG_DEF();
    for (const k of ['ch', 'dailyCh']) if (!data.cig[k] || typeof data.cig[k] !== 'object') data.cig[k] = {};
    if (!Number.isFinite(data.cig.tut)) data.cig.tut = 0;
    {
      const e = data.cig.endless, d = CIG_DEF().endless;
      if (!e || typeof e !== 'object') data.cig.endless = d;
      else for (const k in d) e[k] = Number.isFinite(e[k]) && e[k] > 0 ? e[k] : 0;
    }
    {
      // ÇIĞ DAĞLAR progress: stars / best / seen intros / fail counters per mountain, and how many mountains are cleared
      const d = CIG_DEF().lv, l = data.cig.lv;
      if (!l || typeof l !== 'object') data.cig.lv = d;
      else {
        for (const k of ['stars', 'best', 'intro', 'fails', 'pct']) if (!l[k] || typeof l[k] !== 'object' || Array.isArray(l[k])) l[k] = {};
        for (const k in l.stars) { const v = l.stars[k]; if (!(Number.isFinite(v) && v >= 0)) delete l.stars[k]; else l.stars[k] = Math.min(3, Math.floor(v)); }
        for (const k in l.pct) { const v = l.pct[k]; if (!(Number.isFinite(v) && v > 0)) delete l.pct[k]; else l.pct[k] = Math.min(100, Math.round(v)); }
        for (const k in l.fails) { const v = l.fails[k]; if (!(Number.isFinite(v) && v > 0)) delete l.fails[k]; }
        for (const k in l.best) {
          const b = l.best[k];
          if (!b || typeof b !== 'object') { delete l.best[k]; continue; }
          for (const f of ['tons', 'size', 'time']) b[f] = Number.isFinite(b[f]) && b[f] >= 0 ? b[f] : 0;
        }
        l.cleared = Number.isFinite(l.cleared) ? Math.max(0, Math.min(CIG_LEVELS, Math.floor(l.cleared))) : 0;
      }
    }
    if (!Number.isFinite(data.crystals) || data.crystals < 0) data.crystals = 0;
    if (!data.perm || typeof data.perm !== 'object' || Array.isArray(data.perm)) data.perm = {};
    for (const [k, v] of Object.entries(data.perm)) data.perm[k] = Number.isFinite(v) ? Math.max(0, Math.min(5, Math.floor(v))) : 0;
    // ŞANS ÇARKI coupon / wheel flags (older saves simply have none: the wheel shows once, no coupon yet)
    if (data.coupon && (typeof data.coupon !== 'object' || !Number.isFinite(data.coupon.pct))) data.coupon = { pct: 50, used: true };
    if (data.wheel && typeof data.wheel !== 'object') data.wheel = {};
  }
} catch {
  // Corrupted / unreadable blob: keep a copy of the raw text (never lose it silently), then boot on defaults. Never throws.
  try { const raw = localStorage.getItem(KEY); if (raw && !localStorage.getItem(KEY + '.corrupt')) localStorage.setItem(KEY + '.corrupt', raw); } catch { /* ignore */ }
  data = fresh();
}

// Crystals 💎 live in meta.js (one source of truth); meta.init() binds them here. Until then a local counter is used.
let crystalStore = null;
// Optional listeners (meta.js registers them) so recording a result can feed missions without save.js importing meta.
const hooks = { cigEnd: null };

// Rate-the-game prompt: once, after the player's 3rd personal record, a few seconds later so it never covers the result screen.
// platform.requestReview() is a no-op on web (and a stub until a review plugin is added there, see platform.js).
function askReview() {
  try {
    if (localStorage.getItem('patpat.rated')) return;
    localStorage.setItem('patpat.rated', '1');
  } catch { return; }
  setTimeout(() => { try { platform.requestReview().catch(() => { /* ignore */ }); } catch { /* ignore */ } }, 4000);
}

function persist() {
  if (guard.restored) return;
  try { localStorage.setItem(KEY, JSON.stringify(data)); queueBackup(); } catch { /* ignore */ }
}

export const save = {
  get level() { return data.level; },
  starsFor: (lvl) => data.stars[lvl] || 0,
  bestFor: (lvl) => data.best[lvl] || 0,
  dailyFor: (seed) => data.daily[seed] || null,
  totalStars() {
    let n = 0;
    for (const k in data.stars) n += data.stars[k];
    return n + save.cigLvTotalStars();   // (the old campaign stars and the ÇIĞ DAĞLAR stars both count: wardrobe star locks)
  },
  recordLevel(lvl, stars, tons) {
    data.stars[lvl] = Math.max(data.stars[lvl] || 0, stars);
    data.best[lvl] = Math.max(data.best[lvl] || 0, tons);
    if (stars > 0 && lvl >= data.level) data.level = lvl + 1;
    persist();
  },
  recordDaily(seed, result) {
    const prev = data.daily[seed];
    if (!prev || result.tons > prev.tons) data.daily[seed] = { ...result, pct: Math.max(result.pct || 0, prev ? prev.pct || 0 : 0) };   // (pct never drops: it gates the once-a-day full reward)
    else if ((result.pct || 0) > (prev.pct || 0)) prev.pct = result.pct;
    persist();
  },
  recordRun(tons) {
    data.totalTons += tons;
    data.runs++;
    persist();
  },

  // ---- endless mode ----
  // all modes: Macera/Arena/ÇIĞ levels (data.runs), Rush, ÇIĞ endless; cleared mountains / level >1 act as a floor for old saves
  runsTotal: () => Math.max((data.runs || 0) + (data.runner?.runs || 0) + (data.cig?.endless?.runs || 0), (data.cig?.lv?.cleared | 0), (data.level || 1) > 1 ? 4 : 0),
  rushRuns: () => data.runner?.runs | 0,
  runnerBest: () => data.runner?.best || 0,
  runnerBestDist: () => data.runner?.bestDist || 0,
  runnerBestChapter: () => data.runner?.bestCh | 0,
  setRunnerBestChapter(n) { n = Math.max(0, Math.min(9999, n | 0)); if (n > (data.runner.bestCh | 0)) { data.runner.bestCh = n; persist(); } },
  // SÜRÜ SEFERİ: penguins rescued in all Rush runs (the village) and the best single run
  runnerPen: () => data.runner?.pen | 0,
  addRunnerPen(n) { n = n | 0; if (n > 0) { data.runner.pen = Math.max(0, Math.min(99999, (data.runner.pen | 0) + n)); persist(); } return data.runner.pen | 0; },
  runnerPenBest: () => data.runner?.penBest | 0,
  setRunnerPenBest(n) { n = Math.max(0, Math.min(99999, n | 0)); if (n > (data.runner.penBest | 0)) { data.runner.penBest = n; persist(); } },
  // best Rush distance of today's local date (0 when none yet): the menu's "beat your best" hook
  runnerTodayBestScore: () => { const d = data.runner?.day; return d && d.k === localDay() && Number.isFinite(d.s) ? d.s : 0; },
  runnerTodayBest: () => { const d = data.runner?.day; return d && d.k === localDay() && Number.isFinite(d.d) ? d.d : 0; },
  // Returns this run's rank among the player's top-10 runs (1-based), or 0 if it didn't make the list.
  recordRunner(score, dist) {
    score = Number.isFinite(score) ? Math.max(0, score) : 0;
    dist = Number.isFinite(dist) ? Math.max(0, dist) : 0;
    if (!data.runner) data.runner = RUNNER_DEF();
    const r = data.runner;
    const beat = r.bestDist > 0 && (dist > r.bestDist || score > r.best);   // a real record (the very first run is not one)
    r.best = Math.max(r.best, score);
    r.bestDist = Math.max(r.bestDist, dist);
    r.runs++;
    if (!r.day || r.day.k !== localDay()) r.day = { k: localDay(), d: 0, s: 0 };
    r.day.d = Math.max(r.day.d, dist);
    r.day.s = Math.max(r.day.s | 0, score);
    lastBeat = beat;
    lastStreak = null;
    if (beat) { r.recs = (r.recs | 0) + 1; if (r.recs === 3) askReview(); lastStreak = streakStep(r.rs, dayNum()); r.rs = lastStreak.rs; }
    if (!Array.isArray(r.top)) r.top = [];
    r.topS = [...(Array.isArray(r.topS) ? r.topS : r.top.map((e) => e.score)), score].filter((x) => x > 0).sort((a, b) => b - a).slice(0, 3);
    const entry = { score, dist, t: Date.now() };
    r.top.push(entry);
    r.top.sort((a, b) => b.dist - a.dist);
    r.top.length = Math.min(r.top.length, 10);
    persist();
    return r.top.indexOf(entry) + 1;
  },
  // Rush goals (ladder / rivals / personal bests / medals): lazily created, old saves have none.
  lastRunnerBeat: () => lastBeat,              // the run recorded last was a real record (not the first run)
  lastRunnerStreak: () => lastStreak,          // { rs: {k, n}, reward, n } of that record, or null
  runnerTopScores: () => (Array.isArray(data.runner?.topS) ? data.runner.topS.slice() : (data.runner?.top || []).map((e) => e.score).filter((x) => x > 0).sort((a, b) => b - a).slice(0, 3)),
  runnerLadTier: () => data.runner?.lad?.t | 0,
  setRunnerLadTier(t) { data.runner.lad = { t: Math.max(data.runner.lad?.t | 0, t | 0) }; persist(); },
  runnerPb: () => ({ hop: 0, stomp: 0, spd: 0, blast: 0, chap: 0, ...(data.runner?.pb || {}) }),
  setRunnerPb(o) { data.runner.pb = { ...(data.runner.pb || {}), ...o }; persist(); },
  runnerMedals: () => ({ b: 0, s: 0, g: 0, p: 0, ...(data.runner?.med || {}) }),
  addRunnerMedal(id) { const m = data.runner.med = { b: 0, s: 0, g: 0, p: 0, ...(data.runner.med || {}) }; m[id] = (m[id] | 0) + 1; persist(); },
  runnerRv: () => (data.runner?.rv ? { ...data.runner.rv } : null),
  setRunnerRv(o) { data.runner.rv = { ...o }; persist(); },
  runnerDc: () => (data.runner?.dc ? { ...data.runner.dc } : null),
  setRunnerDc(o) { data.runner.dc = { ...o }; persist(); },
  runnerRecStreak: () => ({ k: 0, n: 0, ...(data.runner?.rs || {}) }),
  // Rank this distance would take in the top list (1-based), 0 if it would not make the top 10.
  previewRunnerRank(dist) {
    const top = Array.isArray(data.runner?.top) ? data.runner.top : [];
    let rank = 1;
    for (const e of top) if (e.dist >= dist) rank++;
    return rank <= 10 ? rank : 0;
  },
  runnerTutDone: () => !!data.runner?.tut || (data.runner?.runs || 0) > 0 || data.level >= 11,
  setRunnerTutDone() { data.runner.tut = true; persist(); },
  runnerTurnHints: () => data.runner?.turnHints || 0,
  addRunnerTurnHint() { data.runner.turnHints = (data.runner.turnHints || 0) + 1; persist(); },
  lipHints: () => data.runner?.lipHints || 0,
  addLipHint() { data.runner.lipHints = (data.runner.lipHints || 0) + 1; persist(); },
  threatSeen: (kind) => !!data.runner?.seen?.[kind],
  markThreatSeen(kind) {
    if (!data.runner.seen) data.runner.seen = {};
    if (!data.runner.seen[kind]) { data.runner.seen[kind] = true; persist(); }
  },
  perm() {
    const o = { size: 0, speed: 0, smash: 0, coin: 0, yeti: 0, flow: 0, ...(data.perm || {}) };
    for (const k in o) o[k] = Math.min(5, o[k] || 0);
    return o;
  },
  permCost(id) {
    const lv = Math.min(5, (data.perm && data.perm[id]) || 0);
    return lv >= 5 ? null : PERM_COSTS[lv];
  },
  buyPerm(id, cost = save.permCost(id)) {
    if (cost == null) return false;
    if (!data.perm) data.perm = {};
    if (Math.min(5, data.perm[id] || 0) >= 5) return false;
    if (!save.shopCharge(cost)) return false;
    data.perm[id] = Math.min(5, Math.min(5, data.perm[id] || 0) + 1);
    persist();
    return data.perm[id];
  },
  addPerm(id) {
    if (!data.perm) data.perm = {};
    data.perm[id] = Math.min(5, Math.min(5, data.perm[id] || 0) + 1);
    persist();
    return data.perm[id];
  },

  // ---- ÇIĞ extras ----
  cigChallengeDone: (l) => !!data.cig.ch[l],
  markCigChallenge(l) { data.cig.ch[l] = true; persist(); },
  cigDailyChDone: (seed) => !!data.cig.dailyCh[seed],
  markCigDailyCh(seed) { data.cig.dailyCh[seed] = true; persist(); },
  cigTut: () => data.cig.tut || 0,
  bumpCigTut() { data.cig.tut = (data.cig.tut || 0) + 1; persist(); },
  // Today's best endless score; returns true when this run set it.
  recordDailyRunner(score) {
    const d = new Date();
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    if (!data.dailyRunner || data.dailyRunner.key !== key) data.dailyRunner = { key, best: 0 };
    const isBest = score > data.dailyRunner.best;
    if (isBest) data.dailyRunner.best = score;
    persist();
    return isBest;
  },
  dailyRunnerBest() {
    const d = new Date();
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    return data.dailyRunner && data.dailyRunner.key === key ? data.dailyRunner.best : 0;
  },
  // Weekly mutator best (keyed by ISO week); returns true when this run set it.
  recordWeeklyRunner(key, score) {
    if (!data.weeklyRunner || data.weeklyRunner.key !== key) data.weeklyRunner = { key, best: 0 };
    const isBest = score > data.weeklyRunner.best;
    if (isBest) { data.weeklyRunner.best = score; persist(); }
    return isBest;
  },
  weeklyRunnerBest: (key) => (data.weeklyRunner && data.weeklyRunner.key === key ? data.weeklyRunner.best : 0),
  runnerTop: () => (Array.isArray(data.runner?.top) ? data.runner.top.slice() : []),

  // ---- ÇIĞ SONSUZ (endless avalanche) ----
  // recordCigEndless({tons, dist, tier?, tierName?}) -> true when this run set a new best (tons is the ranking key).
  // Never throws, ignores garbage.
  cigEndlessBest() {
    const e = data.cig.endless || {};
    return { tons: e.tons || 0, dist: e.dist || 0 };
  },
  cigEndlessRuns: () => (data.cig.endless && data.cig.endless.runs) || 0,
  recordCigEndless(r) {
    const tons = Number.isFinite(r && r.tons) ? Math.max(0, r.tons) : 0;
    const dist = Number.isFinite(r && r.dist) ? Math.max(0, r.dist) : (Number.isFinite(r && r.distance) ? Math.max(0, r.distance) : 0);
    if (!data.cig.endless || typeof data.cig.endless !== 'object') data.cig.endless = CIG_DEF().endless;
    const e = data.cig.endless;
    const isBest = tons > e.tons || (e.tons === 0 && tons === 0 && dist > e.dist);
    e.runs = (e.runs || 0) + 1;
    if (tons > e.tons) e.tons = tons;
    if (dist > e.dist) e.dist = dist;
    persist();
    try { if (hooks.cigEnd) hooks.cigEnd({ ...r, tons, dist, isBest }); } catch { /* telemetry must never break the result */ }
    return isBest;
  },

  // ---- ÇIĞ DAĞLAR (30 finite mountains): data.cig.lv = { stars:{n:0-3}, best:{n:{tons,size,time}}, intro:{n:1}, fails:{n:k}, cleared } ----
  cigCleared: () => data.cig.lv.cleared | 0,
  cigUnlocked: () => Math.min(CIG_LEVELS, (data.cig.lv.cleared | 0) + 1),
  cigNext() { return Math.min(CIG_LEVELS, (data.cig.lv.cleared | 0) + 1); },
  cigLvStars: (n) => data.cig.lv.stars[n] || 0,
  cigLvBest: (n) => data.cig.lv.best[n] || null,
  // best destruction percent of town n (0-100; the town below mountain n). Keeps the best, ignores garbage.
  cigTownPct: (n) => data.cig.lv.pct[n] | 0,
  cigSetTownPct(n, pct) {
    n = n | 0;
    if (n < 1 || n > CIG_LEVELS || !Number.isFinite(pct)) return save.cigTownPct(n);
    const v = Math.max(0, Math.min(100, Math.round(pct)));
    if (v > (data.cig.lv.pct[n] | 0)) { data.cig.lv.pct[n] = v; persist(); }
    return data.cig.lv.pct[n] | 0;
  },
  cigLvTotalStars() {
    let t = 0;
    const s = data.cig.lv.stars;
    for (const k in s) t += s[k];
    return t;
  },
  // Result of a won mountain -> { firstClear, newStars (stars gained over the old best), stars (best now), isBest }.
  recordCigLevel(n, r) {
    const lv = data.cig.lv;
    n = Math.max(1, Math.min(CIG_LEVELS, n | 0));
    const stars = Math.max(0, Math.min(3, (r && r.stars) | 0));
    const prev = lv.stars[n] || 0;
    const firstClear = n > (lv.cleared | 0);
    const num = (v) => (Number.isFinite(v) && v > 0 ? v : 0);
    const old = lv.best[n];
    const tons = num(r && r.tons), size = num(r && r.size), time = num(r && r.time);
    const isBest = !old || tons > old.tons;
    const b = old || { tons: 0, size: 0, time: 0 };
    b.tons = Math.max(b.tons, tons);
    b.size = Math.max(b.size, size);
    b.time = b.time > 0 ? (time > 0 ? Math.min(b.time, time) : b.time) : time;
    lv.best[n] = b;
    lv.stars[n] = Math.max(prev, stars);
    if (r && Number.isFinite(r.pct)) { const v = Math.max(0, Math.min(100, Math.round(r.pct))); if (v > (lv.pct[n] | 0)) lv.pct[n] = v; }
    if (firstClear) lv.cleared = n;
    persist();
    return { firstClear, newStars: Math.max(0, stars - prev), prevStars: prev, stars: lv.stars[n], isBest };
  },
  cigLvFail(n) { const f = data.cig.lv.fails; f[n] = (f[n] || 0) + 1; persist(); return f[n]; },
  cigLvFails: (n) => data.cig.lv.fails[n] || 0,
  cigLvFailReset(n) { if (data.cig.lv.fails[n]) { delete data.cig.lv.fails[n]; persist(); } },
  cigIntroSeen: (n) => !!data.cig.lv.intro[n],
  markCigIntro(n) { if (!data.cig.lv.intro[n]) { data.cig.lv.intro[n] = 1; persist(); } },
  cigEndlessOpen: () => (data.cig.lv.cleared | 0) >= 10,
  cigDailyOpen: () => (data.cig.lv.cleared | 0) >= 3,
  cigSetCleared(n) { data.cig.lv.cleared = Math.max(0, Math.min(CIG_LEVELS, n | 0)); persist(); },   // debug (menu tests)

  // ---- crystals 💎 (revive currency) ----
  crystals: () => (crystalStore ? crystalStore.get() : data.crystals || 0),
  addCrystals(n) {
    n = Math.floor(Number.isFinite(n) ? n : 0);
    if (n <= 0) return save.crystals();
    if (crystalStore) crystalStore.add(n); else { data.crystals = (data.crystals || 0) + n; persist(); }
    return save.crystals();
  },
  spendCrystals(n) {
    n = Math.floor(Number.isFinite(n) ? n : 0);
    if (n < 0 || save.crystals() < n) return false;
    if (n === 0) return true;
    if (crystalStore) return !!crystalStore.spend(n);
    data.crystals -= n;
    persist();
    return true;
  },
  // meta.js calls these in init(): { get, add, spend } and a cig-endless listener.
  bindCrystals(store) { crystalStore = store && typeof store.get === 'function' ? store : null; },
  onCigEndless(fn) { hooks.cigEnd = typeof fn === 'function' ? fn : null; },

  // ---- economy / customization ----
  get coins() { return data.coins; },
  // (garbage in -> nothing happens: a NaN must never reach the wallet, the loader would reset the whole balance to 0)
  addCoins(n) { n = Math.floor(Number.isFinite(n) ? n : 0); if (n <= 0) return; data.coins = Math.min(COIN_CAP, data.coins + n); persist(); },
  spend(n) {
    if (!Number.isFinite(n) || n < 0 || data.coins < n) return false;
    data.coins = Math.max(0, data.coins - Math.floor(n));
    persist();
    return true;
  },
  // ---- shop pricing: EVERY shop purchase goes through shopPrice (display) + shopCharge (payment) ----
  // A one-time coupon {pct, used} from the ŞANS ÇARKI halves the first purchase; shopCharge consumes it, so it can never apply twice.
  coupon: () => (data.coupon && !data.coupon.used && data.coupon.pct > 0 ? { pct: data.coupon.pct, used: false } : null),
  grantCoupon(pct = 50) {
    if (data.coupon) return false;
    data.coupon = { pct: Math.max(1, Math.min(90, Math.floor(pct) || 50)), used: false };
    persist();
    return true;
  },
  shopPrice(base) {
    base = Number.isFinite(base) ? Math.max(0, Math.floor(base)) : 0;
    const c = save.coupon();
    return c && base > 0 ? Math.max(1, Math.round((base * (100 - c.pct)) / 100)) : base;
  },
  // base = the item's own (list / offer) price; cur 'coins' | 'crystals'. Returns true when paid.
  shopCharge(base, cur = 'coins') {
    const p = save.shopPrice(base);
    const disc = !!save.coupon() && p < (Number.isFinite(base) ? Math.floor(base) : 0);
    const ok = cur === 'crystals' ? save.spendCrystals(p) : save.spend(p);
    if (ok && disc) { data.coupon.used = true; data.coupon.at = Date.now(); persist(); }
    return ok;
  },
  wheelSeen: () => !!(data.wheel && data.wheel.seen),
  markWheelSeen() { if (!data.wheel) data.wheel = {}; data.wheel.seen = true; persist(); },
  wheelDay: () => (data.wheel && data.wheel.day) || '',
  setWheelDay(k) { if (!data.wheel) data.wheel = {}; data.wheel.day = String(k); persist(); },

  isOwned: (kind, id) => (data.owned[kind] || []).includes(id),
  own(kind, id) {
    if (!data.owned[kind]) data.owned[kind] = [];
    if (!data.owned[kind].includes(id)) data.owned[kind].push(id);
    persist();
  },
  selected: (kind) => data.selected[kind],
  select(kind, id) { data.selected[kind] = id; persist(); },
};
