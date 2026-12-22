// check-lantern.mjs — the 100 lanterns (src/lantern.js) and their places in the village. Plain Node, no DOM.
import assert from 'node:assert';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const L = await import('../src/lantern.js');
const { lanternSpots } = await import('../src/villagebuild.js');

const save = (cig = 0) => ({ cigCleared: () => cig });
const meta = ({ biomes = 0, built = 0, bosses = 0, done = false, value = 0 } = {}) => ({
  campaign: () => ({ stars: Object.fromEntries(Array.from({ length: bosses * 5 }, (_, i) => [i + 1, 1])) }),
  cards: () => ({ n: biomes }),
  village: () => ({ slots: Array.from({ length: 16 }, (_, i) => ({ id: i, level: i < built ? 1 : 0, open: true, cost: 100 + i })) }),
  progress: () => ({ done, value }),
});
const none = () => null;

// a new player has none; everything done is exactly 100, never more
const zero = L.lanternFacts(meta(), save(), none);
assert.equal(L.lanterns(zero).n, 0, 'new player');
const full = L.lanternFacts(meta({ biomes: 30, built: 16, bosses: 20, done: true, value: 9 }), save(99), () => '5000');
assert.equal(L.lanterns(full).n, L.TOTAL, 'everything');
const max = Object.fromEntries(L.SOURCES.map((s) => [s.id, s.max]));
for (const [id, arr] of Object.entries(L.lanterns(full).lit)) assert.equal(arr.filter(Boolean).length, max[id], `${id} maximum`);
assert.equal(Object.values(max).reduce((a, b) => a + b), L.TOTAL);

// partial progress counts one by one; only boss levels count in MACERA
const part = L.lanternFacts(meta({ biomes: 2, built: 3, bosses: 2 }), save(5), (k) => (k === 'patpat.agar.best' ? '120' : null));
assert.equal(L.lanterns(part).n, 5 + 2 + 2 + 3 + 3, 'partial: cig 5, macera 2, rush 2, arena 3 (first match, 50, 100), village 3');

// the "next" text: every source with something left names it; a full village has no next
for (const s of L.SOURCES) assert.ok(L.nextIn(zero, s.id, meta().village().slots)?.text, `next in ${s.id}`);
const opts = { slots: meta().village().slots, open: () => true };
assert.equal(L.pickNext(full, opts), null, 'nothing left');
assert.equal(L.pickNext(zero, { ...opts, pick: 'macera' }).src, 'macera', 'the picked source wins');
assert.ok(L.pickNext(zero, { ...opts, open: (m) => m === 'rush' }).mode === 'rush', 'a locked mode is never offered');

// chapter rewards: once each, by id through the save; an unknown or owned id gives gems instead; old items stay
const owned = new Set(['skin:kept']);
let gems = 0;
const sv = { own: (k, id) => { const key = `${k}:${id}`, had = owned.has(key); owned.add(key); return !had; }, isOwned: (k, id) => owned.has(`${k}:${id}`) };
const mt = { addCrystals: (n) => { gems += n; } };
const got = L.claimChapters(45, { save: sv, meta: mt, exists: (kind) => kind === 'trail' });
assert.equal(got.length, 4, 'chapters 5, 15, 30, 45');
assert.equal(gems, 3 * L.PRIZE_GEMS, 'three skins not in the catalogue');
assert.ok(owned.has('skin:dogan_kazan') && owned.has('skin:kept'), 'granted by id, nothing lost');
assert.equal(L.claimChapters(45, { save: sv, meta: mt, exists: () => true }).length, 0, 'never twice');
assert.equal(gems, 3 * L.PRIZE_GEMS);
assert.equal(L.claimChapters(100, { save: sv, meta: mt, exists: () => true }).length, L.CHAPTERS.length - 4);
assert.equal(L.fenerState().paid[100], 1);

// 100 posts, no two on one spot, the same every time
const spots = lanternSpots();
assert.equal(spots.length, L.TOTAL);
assert.equal(new Set(spots.map((p) => `${p[0].toFixed(1)},${p[2].toFixed(1)}`)).size, L.TOTAL, 'posts apart');
assert.deepEqual(lanternSpots(), spots);
console.log('check-lantern: OK');
