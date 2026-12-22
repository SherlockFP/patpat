// Economy + meta-loop checks (PLAN_V3 8): GÜÇ price curve (>=1 purchase in session 1, >=3 by session 3, >=6 by session 5), level-gated
// unlocks and their migration, level rewards, KARAKTER shards, run-end bonuses, rewarded gate, English strings of the new UI.
// Run: node scripts/check-economy.mjs   (wired into `npm run check` through check:economy)
import { meta, GUC, UPGRADES, UNLOCK_LV, UNLOCK_LV_MAX, WELCOME, DAILY_REWARDS, levelReward } from '../src/meta.js';
import { platform } from '../src/platform.js';
import { promotion, medalFor, MEDALS, recPayout, pbPay } from '../src/runner/ladder.js';

let fails = 0;
const ok = (name, cond, extra = '') => { if (!cond) { fails++; console.log('FAIL ' + name + (extra ? ' ' + extra : '')); } else console.log('ok   ' + name + (extra ? ' ' + extra : '')); };

// ---- fake wallet + storage (meta.js touches neither document nor real localStorage)
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); } };
const mkSave = () => {
  const owned = new Set(['skin:classic', 'trail:classic']);
  const s = {
    level: 1, coins: 0, totalStars: () => 0, starsFor: () => 0,
    addCoins(n) { s.coins += n; }, spend(n) { if (s.coins < n) return false; s.coins -= n; return true; },
    isOwned: (k, id) => owned.has(k + ':' + id), own(k, id) { owned.add(k + ':' + id); }, selected: () => null, select() {},
  };
  return s;
};

// ---- GÜÇ catalog shape
const ALL = [...UPGRADES.map((u) => ({ id: u.id, costs: u.costs })), ...GUC.map((u) => ({ id: u.id, costs: u.costs }))];
ok('every GÜÇ branch has 5 priced tiers', ALL.every((u) => u.costs.length === 5 && u.costs.every((c, i) => c > 0 && (i === 0 || c > u.costs[i - 1]))));
ok('GÜÇ values are monotonic and capped', GUC.every((u) => u.values.length === 6 && u.values.every((v, i) => i === 0 || v > u.values[i - 1])) && GUC.find((u) => u.id === 'topSize').values[5] <= 0.75 && GUC.find((u) => u.id === 'chest').values[5] <= 0.25);

// ---- 5-session economy, real meta code: 5 runs per session, ~20 flakes per 300 m run, 50 for passing the record (runner RCFG.recCoins)
meta._setRandom(() => 0.5); // deterministic: no chest drop below 50% chance
const RUN = { coins: 20, distance: 300, score: 3000, maxTier: 1 };
const REC = 50, SHARE = 0.5; // only half of the wallet goes to GÜÇ (the rest to balls)
const sv = mkSave();
meta.init(sv);
const bought = [];
let runs = 0;
const lvAt = {}; // first run count at which each level-gated system was open
const checkUnlocks = () => { for (const k of Object.keys(UNLOCK_LV)) if (lvAt[k] === undefined && meta.unlocked(k)) lvAt[k] = runs; };
const buyLoop = () => {
  for (;;) {
    let pick = null;
    for (const u of ALL) { const c = meta.upgradeCost(u.id); if (c !== null && c <= sv.coins * SHARE && (!pick || c < pick.c)) pick = { id: u.id, c }; }
    if (!pick || !meta.buyUpgrade(pick.id)) return;
    bought.push(pick.id);
  }
};
// the Rush goal layer (ladder steps, medals, record margin, personal bests) pays on top of the run: score climbs ~300 a run with a bad run every third
const goalPay = { lt: 0, best: 0, total: 0, ladder: 0 };
const goalRun = (r) => {
  const score = 900 + 300 * r - (r % 3 === 0 ? 500 : 0), prev = goalPay.best;
  let c = MEDALS[medalFor(score, prev, 300)]?.coins || 0;
  const pr = promotion(goalPay.lt, Math.max(prev, score)); c += pr.coins; goalPay.lt = pr.to; goalPay.ladder += pr.coins;
  if (prev >= 100 && score > prev) c += recPayout(score / prev - 1) - 50;      // (the sim's REC already pays the flat 50)
  if (r > 3 && r % 4 === 0) c += pbPay(1);                                    // a personal best now and then
  goalPay.best = Math.max(prev, score); goalPay.total += c;
  return c;
};
const perSession = [];
for (let s = 1; s <= 5; s++) {
  if (s >= 2 && meta.unlocked('daily')) sv.addCoins(DAILY_REWARDS[s - 1].coins); // the daily reward opens at level 4
  for (let r = 0; r < 5; r++) {
    meta.track('run_start', {});
    runs++;
    sv.addCoins(RUN.coins + (runs === 1 || runs % 5 === 2 || runs % 5 === 4 ? REC : 0)); // run 1 always passes the empty record, later 2 of 5 runs do (P_REC)
    meta.track('endless_end', { ...RUN });
    sv.addCoins(goalRun(runs));
    if (runs === 1) sv.addCoins(WELCOME.ftue); // menus.js ftueFirstRun
    while (meta.claimLevelUp()) { /* level-up screens are tapped */ }
    checkUnlocks();
  }
  buyLoop();
  perSession.push(bought.length);
}
console.log(`model: purchases after session 1..5 = ${perSession.join(', ')}; level ${meta.level}; first open at run ${JSON.stringify(lvAt)}`);
ok('session 1: at least 1 GÜÇ purchase', perSession[0] >= 1, String(perSession[0]));
ok('by session 3: at least 3 purchases', perSession[2] >= 3, String(perSession[2]));
ok('by session 5: at least 6 purchases', perSession[4] >= 6, String(perSession[4]));
ok('purchases do not all come from one branch', new Set(bought).size >= 4, bought.join(','));
ok('goal layer: the whole ladder pays under 4000 flakes (a small slice of the shop) and 25 runs of it under 800 (this sim breaks the record on 2 of 3 runs, twice the real rate)', promotion(0, 1e9).coins < 4000 && goalPay.total < 800 && goalPay.total / Math.max(1, runs) < 35, `${goalPay.total} in ${runs} runs`);
ok('economy is not trivial: at most 6 purchases in session 1 and 14 by session 5', perSession[0] <= 6 && perSession[4] <= 14, perSession.join(','));

// ---- level-gated unlocks (new save): ÇIĞ 2, Bölümler 3, Günlük 4, Arena 5, Sezon 6; reachable at a sane pace
ok('unlock levels: ÇIĞ 2, MACERA 3, then 4/5/6', UNLOCK_LV.cig === 2 && UNLOCK_LV.map === 3 && UNLOCK_LV.daily === 4 && UNLOCK_LV.arena === 5 && UNLOCK_LV.season === 6 && UNLOCK_LV_MAX === 6);
ok('ÇIĞ open by run 2, MACERA by 4, Günlük by 7, Arena by 10, Sezon by 15', lvAt.cig <= 2 && lvAt.map <= 4 && lvAt.daily <= 7 && lvAt.arena <= 10 && lvAt.season <= 15, JSON.stringify(lvAt));
ok('the first mission set is bunny hop / turn / stomp (never a card mission: cards start in run 3)', (() => { store.clear(); meta.init(mkSave()); const r = meta.missions(); return r.length === 3 && r.map((x) => x.id).sort().join() === 'hop,stomp,turn'; })());
ok('a new save starts with the five systems closed', (() => { store.clear(); meta.init(mkSave()); return Object.keys(UNLOCK_LV).every((k) => !meta.unlocked(k)); })());
ok('any other id is always open', meta.unlocked('shop') === true);

// ---- migration: a save from the run-count era keeps what it had (levels only go up under the new curve)
store.clear();
store.set('freemon.meta.v1', JSON.stringify({ v: 1, xp: 120, st: { runs: 3 }, u: { magnet: 2 } }));
meta.init(mkSave());
ok('old save with 3 runs keeps Bölümler + ÇIĞ', meta.unlocked('map') && meta.unlocked('cig'));
ok('old save with 3 runs does not get Arena (not yet owned in the old table)', !meta.unlocked('arena'));
ok('old save levels never drop and are paid up (no retro reward pile)', meta.level >= 2 && meta.pendingLevelUps().length === 0);
ok('old upgrade levels survive', meta.upgradeLevel('magnet') === 2);
store.clear();
store.set('freemon.meta.v1', JSON.stringify({ v: 1, xp: 9000, st: { runs: 80 } }));
meta.init(mkSave());
ok('veteran has everything open', Object.keys(UNLOCK_LV).every((k) => meta.unlocked(k)));
store.set('freemon.meta.v1', '{not json');
meta.init(mkSave());
ok('corrupt blob falls back to a fresh state', meta.level === 1 && meta.upgradeLevel('topSize') === 0);

{
  store.clear();
  store.set('freemon.meta.v1', JSON.stringify({ v: 1, xp: 60, ug: {}, st: { runs: 1 } }));   // level 2 under the old table (MACERA was open)
  meta.init(mkSave());
  ok('an old level-2 save keeps MACERA after it moved to level 3', meta.level === 2 && meta.unlocked('map') && meta.unlocked('cig'));
}

// ---- milestones and crowns: every row changes ownership or state, once
{
  const { REWARDS, levelRoad, addKabusCrown, addActCrown } = await import('../src/meta.js');
  store.clear();
  const sv4 = mkSave();
  meta.init(sv4);
  const levels = REWARDS.filter((r) => r.at), crowns = REWARDS.filter((r) => r.kabus || r.act);
  ok('one milestone row on every 5th level up to 100, ids unique', levels.length === 20 && levels.every((r, i) => REWARDS.some((x) => x.at === 5 * (i + 1))) && new Set(REWARDS.map((r) => r.id)).size === REWARDS.length);
  const state = () => JSON.stringify([meta.crystals, meta.village().slots.map((x) => x.level), REWARDS.filter((r) => r.cos && sv4.isOwned(r.cos[0], r.cos[1])).map((r) => r.id)]);
  const dead = [];
  const xpFor = (L) => meta.xpAt(L);
  meta.flush();
  for (const r of levels.slice().sort((a, b) => a.at - b.at)) {
    const before = state();
    const blob = JSON.parse(store.get('freemon.meta.v1'));
    Object.assign(blob, { xp: xpFor(r.at), lp: r.at, uv: 2 });
    store.set('freemon.meta.v1', JSON.stringify(blob));
    meta.init(sv4);
    if (state() === before) dead.push(r.id);
  }
  ok('every level milestone changes ownership or state (retroactive on load)', dead.length === 0, dead.join());
  const s1 = state(); meta.init(sv4);
  ok('a second load grants nothing', state() === s1);
  let k = 0, a = 0;
  const deadC = [];
  for (const r of crowns) {
    const before = state();
    while (r.kabus && k < r.kabus) addKabusCrown(++k);
    while (r.act && a < r.act) addActCrown(++a);
    if (state() === before) deadC.push(r.id);
  }
  const road = meta.crownRoad();
  ok('every crown reward changes ownership or state, and crownRoad() says it was got', deadC.length === 0 && road.length === crowns.length && road.every((x) => x.got && x.at > 0 && x.id), deadC.join());
  ok('an owned milestone item pays crystals instead', (() => {
    store.clear(); const w = mkSave(); w.own('emote', 'em_selam');
    store.set('freemon.meta.v1', JSON.stringify({ v: 1, xp: xpFor(5), lp: 5 }));
    meta.init(w); return meta.crystals === REWARDS.find((r) => r.id === 'lv5').dup;
  })());
  store.clear(); store.set('freemon.meta.v1', JSON.stringify({ v: 1, xp: xpFor(130), lp: 130 })); meta.init(mkSave());
  const lr = levelRoad();
  ok('past 100: the road goes on, every 10th level is a prestige ring', lr.length === meta.level + 20 && meta.prestige() === 3 && lr[139].milestone?.type === 'prestige' && !lr[134].milestone);
}

// ---- level rewards
store.clear();
const sv2 = mkSave();
meta.init(sv2);
for (let L = 2; L <= 40; L++) { const r = levelReward(L); if (!(r.coins > 0 || r.shard || r.unlock)) ok('level ' + L + ' reward is not empty', false); }
ok('levels 2..6 each introduce their unlock', [2, 3, 4, 5, 6].every((L) => levelReward(L).unlock === Object.keys(UNLOCK_LV).find((k) => UNLOCK_LV[k] === L)));
meta.track('endless_end', { distance: 2000, score: 20000, coins: 100, maxTier: 3 });
const pend = meta.pendingLevelUps().length;
const c0 = sv2.coins;
let paid = 0; while (meta.claimLevelUp()) paid++;
ok('a big run queues level-ups and each is claimable once', pend >= 2 && paid === pend && meta.pendingLevelUps().length === 0, `${pend}/${paid}`);
ok('level-up reward pays', sv2.coins > c0 || meta.charLevel('kofte') >= 1);

// ---- characters: shards -> level 1..5
const ids = ['kofte', 'simit', 'nazar'];
ok('charLevel is 0 for a plain ball and 1 for a fresh KARAKTER', meta.charLevel('classic') === 0 && ids.every((id) => meta.charLevel(id) === 1));
meta.addShards('kofte', 3); ok('3 shards -> level 2', meta.charLevel('kofte') === 2);
meta.addShards('kofte', 5); ok('8 shards -> level 3', meta.charLevel('kofte') === 3);
meta.addShards('kofte', 100); ok('level caps at 5', meta.charLevel('kofte') === 5 && meta.shardInfo('kofte').max);
ok('addShards ignores a plain ball and bad counts', meta.addShards('classic', 5) === 0 && meta.addShards('simit', -2) === 0 && meta.charLevel('simit') === 1);

// ---- GÜÇ effects: values, XP and flake bonus, chest chance
store.clear();
const sv3 = mkSave();
meta.init(sv3);
ok('base values: topSize 0, flakes x1, xp x1, magnet 8 s', meta.upgradeValue('topSize') === 0 && meta.upgradeValue('flakes') === 1 && meta.upgradeValue('xp') === 1 && meta.upgradeValue('magnet') === 8);
sv3.coins = 100000;
for (const id of ['flakes', 'xp', 'topSize', 'topMelt', 'topMagnet', 'chest', 'magnet']) while (meta.upgradeCost(id) !== null) meta.buyUpgrade(id);
ok('maxed values', meta.upgradeValue('flakes') === 1.5 && meta.upgradeValue('topSize') === 0.75 && meta.upgradeValue('topMelt') === 0.3 && meta.upgradeValue('topMagnet') === 1.75 && meta.upgradeValue('magnet') === 20 && meta.upgradeLevel('chest') === 5);
const xp0 = meta.xp, c1 = sv3.coins;
meta._setRandom(() => 0.01);
meta.track('run_start', {});
meta.track('endless_end', { distance: 1000, score: 399, coins: 100, maxTier: 2 });      // (score under the first Rush league: its free items are no part of the run XP measured here)
const b = meta.runBonus();
ok('flake multiplier x1.5 pays +50 on a 100 flake run', b.coins === 50 && sv3.coins - c1 === 50, JSON.stringify(b));
ok('chest chance can drop a chest', b.chest === 1 && meta.boxes >= 1);
ok('XP multiplier applies to the run', meta.xp - xp0 === Math.round((10 + 1000 / 10 + 100 * 0.5 + 16) * 1.5), String(meta.xp - xp0));
ok('unknown upgrade id is harmless', meta.upgradeValue('nope') === 0 && meta.upgradeCost('nope') === null && meta.buyUpgrade('nope') === false);

// ---- rewarded gate: closed until an SDK is wired
ok('rewardedAvailable() is false without an SDK', platform.rewardedAvailable() === false);
ok('rewarded() resolves false (never rejects)', (await platform.rewarded('revive')) === false);

// ---- chapters (integrator wiring): meta.chapterSeen + chapter_seen event, chapterXp rides the run XP
{
  const sv2 = mkSave(); meta.init(sv2);
  ok('chapterSeen false before the event', meta.chapterSeen('rampa') === false);
  meta.track('chapter_seen', { id: 'rampa' });
  ok('chapterSeen true after chapter_seen', meta.chapterSeen('rampa') === true && meta.chapterSeen('yeti') === false);
  const x0 = meta.xp;
  meta.track('endless_end', { distance: 300, score: 3000, coins: 20, maxTier: 1, crashes: 0, cause: 'melt' });
  const xA = meta.xp - x0, x1 = meta.xp;
  meta.track('endless_end', { distance: 300, score: 3000, coins: 20, maxTier: 1, crashes: 0, cause: 'melt', chapterXp: 40 });
  ok('chapterXp is paid into the run XP', meta.xp - x1 > xA, `${meta.xp - x1} vs ${xA}`);
}

// ---- English strings (real t())
globalThis.localStorage = { getItem: (k) => (k === 'patpat_lang' ? 'en' : null), setItem() {} };
const { t } = await import('../src/i18n.js');
const pairs = [
  ['GÜÇ', 'POWER'], ['TOP', 'BALL'], ['GÜÇLER', 'POWERS'], ['KAZANÇLAR', 'GAINS'], ['Başlangıç Boyu', 'Start Size'], ['Erime Direnci', 'Melt Resistance'],
  ['Mıknatıs Menzili', 'Magnet Range'], ['Kar Çarpanı', 'Snowflake Multiplier'], ['XP Çarpanı', 'XP Multiplier'], ['Sandık Şansı', 'Chest Chance'],
  ['SEVİYE ATLADIN!', 'LEVEL UP!'], ['SEVİYE 7', 'LEVEL 7'], ['MACERA AÇILDI!', 'ADVENTURE UNLOCKED!'], ['SEZON AÇILDI!', 'SEASON UNLOCKED!'],
  ['HEDEF', 'GOAL'], ['Görev seti → ×3', 'Mission set → ×3'], ['MACERA Act 3', 'ADVENTURE Act 3'], ['Kasaba 7', 'Town 7'], ['GÜNÜN KOŞULARI', "TODAY'S RUNS"],
  ['Çam Topu', 'Pine Ball'], ['Balon Topu', 'Balloon Ball'], ['Kiremit', 'Roof Tile'], ['Kaktüs', 'Cactus'], ['Penguen takipçisiyle başla (x1)', 'Start with a penguin follower (x1)'],
  ['🐧 Penguen takipçisiyle başla (x1)', '🐧 Start with a penguin follower (x1)'],
  ['10 sn → 12 sn', '10 s → 12 s'], ['3,5 sn → 4,5 sn', '3.5 s → 4.5 s'], ['20 sn (en yüksek)', '20 s (max)'], ['+5% → +10%', null], ['×1.1 → ×1.2', null], ['+25% (en yüksek)', '+25% (max)'],
  ['+0.15 kademe', '+0.15 tier'], ['-6%', null], ['★ Sv 2/5 · 🧩 3/8', '★ Lv 2/5 · 🧩 3/8'], ['★ Sv 5/5 · MAKS', '★ Lv 5/5 · MAX'], ['🧩 +1 parça', '🧩 +1 shard'], ['🧩 +2 parça', '🧩 +2 shards'],
  ['❄️ 200  👕 Kaktüs', '❄️ 200  👕 Cactus'], ['Ödül: ❄️ 150  👕 Çam Topu', 'Reward: ❄️ 150  👕 Pine Ball'], ['SET ÖDÜLÜ: 💎 2  ✨ Neon Mavi', null],
  ['Ödül: ❄️ 200 · seri 3/5', 'Reward: ❄️ 200 · streak 3/5'], ['REKORA 12 m', 'TO RECORD'], ['REKOR 1.200', 'RECORD 1.200'],
  ['DAĞ 37 · Şimşek Geçidi', 'MOUNTAIN 37 · Lightning Pass'], ['👕 SIRADAKİ HEDEF: Gün Batımı', '👕 NEXT GOAL: Sunset'], ['Yeni damga: Aç Top!', 'New stamp: Hungry Ball!'], ['Bölüm 1 · ⭐ 0/300', 'Level 1 · ⭐ 0/300'],
  ['👕 Ahtapot: 65 ❄️ kaldı', '👕 Octopus: 65 ❄️ left'], ['💎 Kristal: devam etmek için (her seferinde 2 katı). Şu an: 1', '💎 Crystals: to continue (cost doubles each time). You have: 1'], ['KIZAK · 🛷 0', 'SLED · 🛷 0'], ["YETİ'DEN KAÇ!", 'RUN FROM THE YETI!'], ['🏘️ Yuvarlan, yut, büyü!', '🏘️ Roll, eat, grow!'], ['Kasabayı ezmek için 2.6 m ol', 'Grow to 2.6 m to crush the town'],
  ['+664 ESKİ REKORDAN', '+664 vs old record'], ['sende', 'you have'], ['EZME SERİSİ', 'SMASH STREAK'], ['ÇARPAN x3', 'MULTIPLIER x3'],
  ['BEDAVA SANDIK', 'FREE CHEST'], ['↔ ↑ ↓ KAYDIR', '↔ ↑ ↓ SWIPE'], ['KAR KANONU ×5', 'SNOW CANNON ×5'], ['❄ ACT TAMAM! SANDIK: ❄️ 200', '❄ ACT COMPLETE! CHEST: ❄️ 200'], ['EK ÇEVİRME', 'EXTRA SPIN'], ['Günün Dağı', "Today's Mountain"],
];
const bad = pairs.filter(([tr, en]) => { const r = t(tr); return en === null ? false : (en.length < 12 && ['TO RECORD', 'BEST'].includes(en)) ? !r.includes(en) : r !== en; }).map(([tr, en]) => tr + ' => ' + t(tr) + ' (want ' + en + ')');
ok('new UI strings have English entries and are not swallowed by catch-alls', bad.length === 0, JSON.stringify(bad));

// ---- wardrobe v2: every kind has a free default, ids are unique, prices follow rarity and the measured pace, nothing is unobtainable, no Turkish-only names
{
  const { KINDS, catalog, BUNDLES } = await import('../src/cosmetics.js');
  const { RARITY } = await import('../src/skins.js');
  const { dailyOffers, bundleInfo } = await import('../src/shop.js');
  const { ACHIEVEMENTS } = await import('../src/meta.js');
  const SESSION = 250;      // flakes per session in the model above (5 runs, ~50 each)
  const CAP = { common: 700, rare: 1300, epic: 2700, legendary: 7000, mythic: 9000 };      // highest price of a rarity (a legendary must stay within ~28 sessions of income)
  const MAX_STARS = 200;
  const seenIds = [], bad = [], unobt = [], capBad = [], names = new Set();
  let total = 0, nNew = 0;
  const cheap = [];
  const REWARD_ITEMS = new Set((await import('../src/meta.js')).REWARDS.filter((r) => r.cos).map((r) => r.cos.join(':')));
  for (const kd of KINDS) {
    const L = catalog(kd.k), ids = new Set();
    if (!(L.length >= 5 && L[0].price === 0 && !L[0].unlock)) bad.push(kd.k + ': needs >= 5 items and a free default first');
    for (const it of L) {
      if (ids.has(it.id)) bad.push('duplicate id ' + kd.k + ':' + it.id);
      ids.add(it.id); seenIds.push(kd.k + ':' + it.id);
      if (!RARITY[it.rarity] || !it.preview || !it.name) bad.push('bad item ' + kd.k + ':' + it.id);
      if (it.new) nNew++;
      const u = it.unlock || {};
      const ach = u.challenge ? ACHIEVEMENTS.find((a) => a.id === u.challenge) : null;
      const ok2 = it.price > 0 || (u.stars > 0 && u.stars <= MAX_STARS) || (u.challenge && ach && ach.reward && ach.reward[kd.k] === it.id) || u.earn ||   // (check-rewards.mjs proves each earn goal grants)
         (u.shelf && it.cr >= 30 && it.cr <= 150) || (u.crown && REWARD_ITEMS.has(kd.k + ':' + it.id)) || (it === L[0]);
      if (!ok2) unobt.push(kd.k + ':' + it.id);
      if (it.price > (CAP[it.rarity] || 0)) capBad.push(`${kd.k}:${it.id} ${it.price} > ${CAP[it.rarity]}`);
      if (it.price > 0) { total += it.price; if (!u.stars && !u.secret) cheap.push(it.price); }
    }
  }
  ok('wardrobe: unique ids, a free default per kind, valid rarity / preview', bad.length === 0, JSON.stringify(bad));
  ok('wardrobe: nothing is unobtainable (price, stars <= 200, matching challenge, earn goal, crystal shelf or crown)', unobt.length === 0, JSON.stringify(unobt));
  ok('wardrobe: price caps per rarity (no legendary priced above 7000: kristal / güneş tacı were 7500 / 9000)', capBad.length === 0, JSON.stringify(capBad));
  const kindsWithItems = KINDS.filter((kd) => catalog(kd.k).length >= 5).length;
  ok('wardrobe: 10 sellable kinds (incl. hats + yeti gear), at least 40 new sellable items', kindsWithItems === 10 && nNew >= 40, `${kindsWithItems} kinds, ${nNew} new items`);
  cheap.sort((a, b) => a - b);
  ok('wardrobe pace: the 3 cheapest items cost at most 4 sessions of income', cheap[0] + cheap[1] + cheap[2] <= 4 * SESSION, cheap.slice(0, 3).join('+'));
  console.log(`wardrobe: ${seenIds.length} items, ${nNew} new, whole shop = ${Math.round(total / SESSION)} sessions of modelled income, cheapest 5 = ${cheap.slice(0, 5).join('/')}`);
  // save is generic by kind string: an old save without the new kinds still works
  const svw = mkSave();
  ok('old save: new kinds read as not owned, own + select work without a migration', !svw.isOwned('hop', 'hop_yildiz') && (svw.own('hop', 'hop_yildiz'), svw.isOwned('hop', 'hop_yildiz')) && svw.selected('hop') === null);
  // daily offer: 3 items of different kinds, discounted, the same on a second call; bundles are cheaper than their pieces
  const d1 = dailyOffers(mkSave()), d2 = dailyOffers(mkSave());
  ok('daily offer: 3 buyable items, 20/30/40% off, stable within a day', d1.length === 3 && d1.every((o, i) => o.price < o.was && o.pct === [20, 30, 40][i]) && JSON.stringify(d1.map((o) => o.item.id)) === JSON.stringify(d2.map((o) => o.item.id)), d1.map((o) => o.kind + ':' + o.item.id + ' ' + o.price).join(' | '));
  const bi = BUNDLES.map((b) => bundleInfo(mkSave(), b));
  ok('bundles: every piece exists and the set is cheaper than its pieces', bi.every((b, i) => b.pcs.length === BUNDLES[i].pcs.length && b.price < b.was), bi.map((b) => `${b.pcs.length}pc ${b.was}->${b.price}`).join(', '));
  // English: every new item name and tab label has a dictionary entry
  const dict = new Set();
  for (const f of (await import('node:fs')).readdirSync(new URL('../src/i18n/', import.meta.url)).filter((n) => n.startsWith('en_'))) { const mod = await import(`../src/i18n/${f}`); for (const k of Object.keys(mod.words || {})) dict.add(k.trim()); }
  for (const kd of KINDS) { names.add(kd.n); for (const it of catalog(kd.k)) if (it.new) names.add(it.name); }
  const miss = [...names].filter((n) => !dict.has(n));
  ok('wardrobe: every new item name and tab label has an English entry', miss.length === 0, JSON.stringify(miss));
}

// ---- SÜRÜ SEFERİ: a full herd banked every chapter never out-pays the chapter's own flakes (chapters / km cancel out: per chapter) ----
{
  const { PEN_COIN, PEN_CAP } = await import('../src/runner/hunt.js'), { chapterReward } = await import('../src/runner/goals.js');
  const worst = Math.min(...[1, 2, 3, 4, 5, 6, 7, 8].map((c) => chapterReward(c, false).coins));
  ok('penguins: PEN_COIN x PEN_CAP per chapter <= the plainest chapter pay', PEN_COIN * PEN_CAP <= worst, `${PEN_COIN * PEN_CAP} <= ${worst}`);
}


// One five-run session per local day. Split earnings between power and the cheapest remaining permanent purchases.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { settleRun } from '../src/runner/progress.js';
import { weekKey } from '../src/runner/rivals.js';
import { penTarget, PEN_COIN } from '../src/runner/hunt.js';
import { chapterReward } from '../src/runner/goals.js';
import { makeRng } from '../src/rng.js';
import { ACHIEVEMENTS } from '../src/meta.js';
import { KINDS, catalog } from '../src/cosmetics.js';

const RealDate = Date;
let clock = new RealDate(2026, 0, 1, 12).getTime();
globalThis.Date = class extends RealDate {
  constructor(...args) { super(...(args.length ? args : [clock])); }
  static now() { return clock; }
};
store.clear();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
const { save } = await import('../src/save.js?model');
const rng = makeRng(12345);
meta._setRandom(rng.next);
meta.init(save);
const shop = KINDS.flatMap(({ k }) => catalog(k).filter((x) => x.price > 0 && (!x.unlock || x.unlock.stars)).map(({ id, price, unlock }) => ({ k, id, price, stars: unlock?.stars || 0 }))).sort((a, b) => a.price - b.price);
let budget = 0, powerDay = 0, exhausted = 0, upgrades = 0;
const purchases = [];
function spend(day, income) {
  budget += income * SHARE;
  const before = save.coins;
  for (;;) {
    const next = ALL.map(({ id }) => ({ id, cost: meta.upgradeCost(id) })).filter((x) => x.cost).sort((a, b) => a.cost - b.cost)[0];
    if (!next) { powerDay ||= day; budget = 0; break; }
    const price = save.shopPrice(next.cost);
    if (price > budget || !meta.buyUpgrade(next.id)) break;
    budget -= price;
    upgrades++;
  }
  const stars = meta.campaign().totalStars;
  for (;;) {
    const item = shop.find((x) => x.stars <= stars && !save.isOwned(x.k, x.id));
    const slot = meta.village().slots.filter((s) => s.open && s.cost).sort((a, b) => a.cost - b.cost)[0];
    const perm = Object.keys(save.perm()).map((id) => ({ id, cost: save.permCost(id) })).filter((x) => x.cost).sort((a, b) => a.cost - b.cost)[0];
    const cost = Math.min(item?.price ?? Infinity, slot?.cost ?? Infinity, perm?.cost ?? Infinity);
    if (cost === Infinity && powerDay && shop.every((x) => save.isOwned(x.k, x.id)) && meta.village().slots.every((s) => !s.cost)) exhausted ||= day;
    if (cost > save.coins - budget) break;
    if (cost === slot?.cost) meta.buyVillage(slot.id);
    else if (cost === perm?.cost) save.buyPerm(perm.id);
    else { save.spend(cost); save.own(item.k, item.id); }
  }
  purchases.push(before - save.coins);
}

function session(day) {
  const start = save.coins;
  meta.refresh();
  meta.claimHoliday();
  if (day === 1) { save.grantCoupon(WELCOME.couponPct); save.addCoins(WELCOME.ftue + WELCOME.wheel); }
  else {
    const spin = rng.int(1, 100);
    if (spin <= 8) meta.addBoxes(1);
    else if (spin <= 29) meta.addCrystals(spin <= 14 ? 2 : 1);
    else save.addCoins(spin <= 59 ? 50 : spin <= 84 ? 100 : spin <= 96 ? 250 : 500);
  }
  meta.collectVillage();
  const dist = rng.int(300, 1200), score = dist * 10, bestBefore = save.runnerBest();
  const chap = Math.floor(dist / 500), pen = chap * 2;
  let coins = Math.floor(dist / 15) + pen * PEN_COIN, chapterXp = 0;
  for (let i = 1; i <= chap; i++) {
    const r = chapterReward(i, false);
    coins += r.coins; chapterXp += r.xp;
  }
  meta.track('run_start');
  for (const ev of ['hop', 'turn', 'stomp']) for (let i = 0; i < 8; i++) meta.track(ev, { perfect: true });
  for (let i = 0; i < Math.floor(dist / 180); i++) meta.collectLetter();
  save.recordRunner(score, dist);
  save.addCoins(coins + (score > bestBefore ? bestBefore ? recPayout(score / bestBefore - 1) : REC : 0));
  settleRun(save, meta, { score, dist, bestBefore, wk: weekKey(), chap, pen, penT: penTarget(save.runnerPenBest(), day - 1), daily: true, hop: 8, stomp: 8 });
  meta.track('endless_end', { distance: dist, score, coins, chapterXp, maxTier: 2 });
  if (chap) meta.track('season_token', { n: chap * 2 }); // the runner credits scarves live
  meta.awardSeasonRun({ mode: 'rush' });

  const stars = day % 3 ? 2 : 3;
  meta.track('run_start');
  save.addCoins(20);
  meta.track('endless_end', { ...RUN, campaign: true });
  const campaign = meta.campaign();
  const levelId = day <= 100 ? day : day <= 100 + campaign.bonusOpen ? day : (day - 1) % 100 + 1;
  meta.completeLevel(levelId, stars);
  meta.awardSeasonRun({ mode: 'adventure', stars });
  for (const daily of [false, true]) {
    const level = (day - 1) % 40 + 1;
    meta.track('run_start');
    meta.track('cig_tier', { tier: 3 });
    for (let i = 0; i < 80; i++) meta.track('swallow');
    const pay = daily ? 20 + 4 * level : day <= 40 ? 25 + 4 * level + (level % 5 ? 0 : level % 10 ? 100 : 250) : 5 + 2 * stars;
    save.addCoins(pay + 10); // combo
    meta.track('cig_end', { level, daily, stars, pct: 0.8, tons: 400 });
    meta.awardSeasonRun({ mode: 'cig', stars });
  }
  const place = rng.int(1, 15), mass = rng.int(300, 1000);
  store.set('patpat.agar.xp', String(day * 800));
  store.set('patpat.agar.best', String(Math.max(mass, +store.get('patpat.agar.best') || 0)));
  save.addCoins(Math.floor(Math.sqrt(mass) * 1.2 + 6) + (place === 1 ? 100 : place <= 3 ? 50 : place <= 10 ? 25 : 0) + (day % 5 ? 0 : 30));
  meta.track('arena_end', { mass, rank: place, fin: place });
  meta.awardSeasonRun({ mode: 'arena', place });
  if (meta.unlocked('daily')) meta.claimDaily();
  for (const t of meta.dailyTasks().tasks) meta.claimDailyTask(t.i);
  for (const t of meta.season().tiers) if (t.state === 'ready') meta.seasonClaim(t.n);
  for (const a of ACHIEVEMENTS) if (meta.progress(a.id).done) meta.claimAchievement(a.id);
  while (meta.openBox()) { /* open drops */ }
  while (meta.claimLevelUp()) { /* pay road */ }
  return save.coins - start;
}

let extraTax = 0, incomeSum = 0;
console.log('90-day model | day | income | spent | wallet | level | power tiers');
for (let day = 1; day <= 365 && (day <= 91 || !exhausted); day++) {
  const v = meta.village(), was = 20 + v.slots.reduce((t, x) => t + x.level * 4, 0) + Object.keys(v.trophies).length * 5;   // the tax before this change
  const income = session(day);
  if (day <= 90) { extraTax += v.daily - was; incomeSum += income; }
  if (day === 60) {
    const { SKINS, TRAILS } = await import('../src/skins.js');
    const shelf = [...SKINS, ...TRAILS].filter((x) => x.cr).reduce((t, x) => t + x.cr, 0);
    ok('the crystal shelf takes at least 40 % of the crystals earned by day 60', shelf >= 0.4 * meta.crystals, `shelf ${shelf} vs ${meta.crystals} 💎`);
  }
  spend(day, income);
  if (day <= 90) console.log([day, income, purchases.at(-1), save.coins, meta.level, upgrades].map((n) => String(n).padStart(6)).join(' | '));
  clock = new Date(2026, 0, day + 1, 12).getTime();
}
globalThis.Date = RealDate;
for (const d of [1, 7, 30, 90]) ok('permanent purchase within two sessions from day ' + d, purchases[d - 1] + purchases[d] > 0);
ok('permanent content outlasts day 90', exhausted > 90);
ok('the village adds at most 15 % to daily income', extraTax <= 0.15 * (incomeSum - extraTax), `+${Math.round(extraTax / 90)} a day on ${Math.round((incomeSum - extraTax) / 90)}`);
// payback: only the Köy Konağı is an income building (the others pay in their perk); its levels pay back in 30 days or less
{
  store.clear(); meta.init(save);
  save.addCoins(20000);
  const days = [];
  for (let i = 0; i < 5; i++) { const x = meta.village(), c = x.slots[0].cost; meta.buyVillage(0); days.push(c / (meta.village().daily - x.daily)); }
  ok('every Köy Konağı level pays back within 30 days', days.length === 5 && days.every((d) => d > 0 && d <= 30), days.map((d) => d.toFixed(0)).join('/'));
}
ok('GÜÇ lasts at least 30 days', powerDay >= 30, 'max day ' + powerDay);
console.log('content-exhaustion day (power, permanent upgrades, village and purchasable wardrobe): ' + (exhausted || '>365'));

// package.json runs this entry point; isolate storage and module caches between suites.
for (const f of ['check-save', 'check-meta']) execFileSync(process.execPath, [fileURLToPath(new URL('./' + f + '.mjs', import.meta.url))], { stdio: 'inherit' });
if (fails) { console.log(fails + ' check(s) failed'); process.exit(1); }
console.log('all economy checks passed');
