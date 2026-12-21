// Pure-logic checks for the hyper-casual lobby: progressive unlocks + the session 1-3 economy model + i18n of the new strings.
// Run: node scripts/check-meta.mjs   (hooked into `npm run check` by package.json, which another lane owns)
import { UNLOCKS, UNLOCK_END, isUnlocked, WELCOME, welcomeGift, DAILY_REWARDS } from '../src/meta.js';
import { SKINS } from '../src/skins.js';

let fails = 0;
const ok = (name, cond, extra = '') => { if (!cond) { fails++; console.log('FAIL ' + name + (extra ? ' ' + extra : '')); } else console.log('ok   ' + name + (extra ? ' ' + extra : '')); };

// ---- unlocks
ok('nothing but OYNA at 0 runs', Object.keys(UNLOCKS).every((k) => !isUnlocked(k, 0)));
ok('every system unlocked once the gate ends', Object.keys(UNLOCKS).every((k) => isUnlocked(k, UNLOCK_END)));
ok('gate ends after the last unlock', UNLOCK_END > Math.max(...Object.values(UNLOCKS)));
ok('shop is the first unlock (the first purchase comes in session 1)', UNLOCKS.shop === 1 && UNLOCKS.daily === 1);
ok('unlocks never un-unlock', Object.keys(UNLOCKS).every((k) => { let was = false; for (let r = 0; r <= 8; r++) { const u = isUnlocked(k, r); if (was && !u) return false; was = u; } return true; }));
ok('unknown id is open', isUnlocked('nope', 0));

// ---- economy model (sessions: 1 = first 5 runs, 2 = day 2, 3 = day 3; ~5 runs each)
const price = (it) => it.price;
const buyable = SKINS.filter((x) => x.price > 0 && !(x.unlock && (x.unlock.stars || x.unlock.secret) || x.unlock && x.unlock.challenge)).sort((a, b) => price(a) - price(b));
const cheapest = buyable[0].price;
const RUN = 20, REC = 50, P_REC = 0.4; // flakes of a ~300 m run; one-off record payout (runner.js RCFG.recCoins); chance a later run is a record
const run1 = RUN + REC;                // the very first run always passes the (empty) record
const later = RUN + REC * P_REC;       // runs 2..5
const gift = welcomeGift(cheapest, run1);
const couponPrice = Math.ceil(cheapest * (1 - WELCOME.couponPct / 100));
let wallet = run1 + gift + WELCOME.ftue;
ok('welcome gift covers the coupon price even from an empty wallet', welcomeGift(cheapest, 0) >= couponPrice, `gift ${welcomeGift(cheapest, 0)} >= ${couponPrice}`);
ok('session 1 first purchase (coupon price) affordable after run 1', wallet >= couponPrice, `wallet ${wallet} vs ${couponPrice}`);
wallet -= couponPrice;
const s1 = wallet + 4 * later;
const second = buyable.find((x) => x.price > cheapest);
ok('session 1 second purchase affordable by run 5 (no daily claimed)', s1 >= second.price, `${Math.round(s1)} vs ${second.price} ${second.id}`);
const s3 = s1 - second.price + 5 * later + DAILY_REWARDS[1].coins + 5 * later + DAILY_REWARDS[2].coins + DAILY_REWARDS[0].coins; // day 1 daily claimed late
const rare = buyable.find((x) => x.rarity === 'rare');
ok('by session 3 a rare ball is affordable', s3 >= rare.price, `${Math.round(s3)} vs ${rare.price} ${rare.id}`);
console.log(`model: run1 ${run1}, later runs ${later}/run, welcome +${WELCOME.ftue} +${gift}, coupon ball ${cheapest} -> ${couponPrice}, wallet after buy 1: ${Math.round(wallet)}, end S1 ${Math.round(s1)}, S3 ${Math.round(s3)}`);

// ---- English entries for the new strings (i18n.js reads navigator.language / localStorage at import)
globalThis.localStorage = { getItem: (k) => (k === 'patpat_lang' ? 'en' : null), setItem() {} };
const { t } = await import('../src/i18n.js');
for (const s of ['Al', '❄️ Al', 'SONRA', 'DOLABA GİT!', 'YENİ AÇILDI!', 'SONRAKİ ▶', 'BUGÜN REKOR! 1.234 m', 'Bugün 640 m · rekora 594 m', '+100 ❄️ hediye!', 'YENİ!', 'İLK KOŞUN!']) {
  ok('en: ' + s, t(s) !== s, '-> ' + t(s));
}

import assert from 'node:assert/strict';
import { meta, levelRoad, awardSeasonRun } from '../src/meta.js';
import { snapshot, restore } from '../src/backup.js';
const db = new Map();
globalThis.localStorage = {
  get length() { return db.size; }, key: (i) => [...db.keys()][i],
  getItem: (k) => db.get(k) ?? null, setItem: (k, v) => db.set(k, String(v)), removeItem: (k) => db.delete(k),
};
const { save } = await import('../src/save.js');
const time = Date.now;
let ms = time();
Date.now = () => ms;
for (const owned of ['none', 'all', 'late']) {
  db.clear();
  ms = time();
  const items = new Set();
  const w = { ...save, isOwned: (k, id) => owned === 'all' || items.has(k + id), own: (k, id) => items.add(k + id) };
  meta.init(w);
  for (const name of ['Kış', 'Bahar']) {
    const season = meta.season();
    assert.equal(season.name, name);
    assert.equal(season.tiers.length, 15);
    assert.equal(season.tiers.filter((t) => t.skin || t.trail).length, owned === 'all' ? 0 : 2);
    for (const t of season.tiers) for (const k of ['skin', 'trail']) if (t[k]) {
      assert.ok(!w.isOwned(k, t[k]));
      if (owned === 'late') w.own(k, t[k]);
    }
    meta.init(w);
    assert.deepEqual(meta.season().tiers, season.tiers);
    meta.track('season_token', { n: 490 });
    awardSeasonRun({ mode: 'rush' });
    for (const t of season.tiers) {
      const before = save.coins + meta.crystals + meta.boxes + items.size;
      const out = meta.seasonClaim(t.n);
      assert.ok(out && save.coins + meta.crystals + meta.boxes + items.size > before);
      if (owned === 'late' && (t.skin || t.trail)) assert.ok(out.coins > 0);
      assert.equal(meta.seasonClaim(t.n), null);
    }
    ms += 28 * 86400000;
  }
}
Date.now = time;
db.clear();
db.set('patpat.season', JSON.stringify({ id: 'kis-1', end: time() + 86400000, tok: 42, claimed: [1] }));
db.set('freemon.meta.v1', JSON.stringify({ shT: { 5: 1 }, c: { perfect: [1] } }));
meta.init(save);
assert.equal(meta.season().claimed, 1);
meta.track('season_token', { n: 2 });
awardSeasonRun({ mode: 'rush', scarves: 2 });
for (const mode of ['cig', 'adventure', 'arena']) assert.ok(awardSeasonRun({ mode, stars: 3, place: 2 }) > 0);
assert.equal(meta.season().tokens, 60);
meta.track('season_token', { n: 3 });
meta.track('season_run_end', { n: 3 });
assert.equal(awardSeasonRun({ mode: 'rush', scarves: 3 }), 0); // no double pay after the runner closed the run
assert.equal(meta.season().tokens, 63);
save.own('skin', 'kofte');
const road = levelRoad();
assert.equal(road.length, 100);
for (const r of road) {
  assert.equal(!!r.milestone?.name, r.level % 5 === 0);
  if (r.reward.shard) assert.equal(r.reward.shard.id, 'kofte');
}
meta.track('cig_end', { level: 1, reached: true });
assert.equal(meta.shardInfo('kofte').shards, 1);
assert.equal(meta.mastery().acts[1], 1);
assert.equal(meta.village().trophies[1], 1);
save.addCoins(500);
assert.ok(meta.buyVillage(0) && !meta.buyVillage(1));
assert.ok(meta.addTrophy(2) && !meta.addTrophy(2));
assert.ok(meta.addKabusCrown(40) && meta.addActCrown(10));
assert.ok(meta.collectVillage()?.coins && !meta.collectVillage());
assert.deepEqual(meta.todayCard().map((r) => r.type), ['login', 'task', 'task', 'task', 'challenge', 'village']);
const data = snapshot(), v = meta.village(), m = meta.mastery();
db.clear();
meta.init(save);
assert.ok(restore(data));
meta.init(save);
assert.deepEqual(meta.village(), v);
assert.deepEqual(meta.mastery(), m);
assert.ok(meta.collectVillage(time() + 86400000));
// ---- three stored profiles (new, day 7, day 90): nothing lost, milestones paid once, a second load pays nothing
(await import('../src/backup.js')).guard.restored = false;   // (the restore test above stops all writes)
for (const [name, lvl, coins, cr, items] of [['new', 1, 0, 0, []], ['day 7', 23, 1100, 14, [['skin', 'seker'], ['emote', 'em_selam']]], ['day 90', 129, 1464, 210, [['skin', 'seker'], ['trail', 'ay_tozu'], ['hat', 'hat_tac']]]]) {
  db.clear();
  if (lvl > 1) {
    db.set('cig.save.v1', JSON.stringify({ v: 1, coins, owned: items.reduce((o, [k, id]) => ((o[k] ||= []).push(id), o), {}) }));
    db.set('freemon.meta.v1', JSON.stringify({ v: 1, xp: meta.xpAt(lvl), lp: lvl, cr }));
  }
  const q = '?p' + lvl, sv = (await import('../src/save.js' + q)).save, m = (await import('../src/meta.js' + q)).meta;
  m.init(sv);
  const own = items.every(([k, id]) => sv.isOwned(k, id));
  const after = [sv.coins, m.crystals];
  ok(`profile ${name}: no coins, crystals or items lost`, sv.coins >= coins && m.crystals >= cr && own, JSON.stringify(after));
  m.init(sv); m.init(sv);
  ok(`profile ${name}: a second load grants nothing`, sv.coins === after[0] && m.crystals === after[1], `${sv.coins}/${m.crystals}`);
}
if (fails) { console.log(fails + ' failed'); process.exit(1); }
console.log('check-meta: all ok');
