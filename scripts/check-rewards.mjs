// Every promised reward changes ownership, every skin can be obtained, every skin builds (no unknown kind).
// Run: node scripts/check-rewards.mjs
import { readFileSync } from 'node:fs';

const db = new Map();
globalThis.localStorage = { get length() { return db.size; }, key: (i) => [...db.keys()][i], getItem: (k) => db.get(k) ?? null, setItem: (k, v) => db.set(k, String(v)), removeItem: (k) => db.delete(k) };
const realFetch = globalThis.fetch;
globalThis.fetch = async (u) => (String(u).startsWith('./') ? new Response(readFileSync(new URL('../public/' + String(u).slice(2), import.meta.url))) : realFetch(u));

const { SKINS, TRAILS, SET_ROWS, SKIN_SETS, makeSkin, disposeSkin, loadSkin } = await import('../src/skins.js');
const { itemOf } = await import('../src/cosmetics.js');
const { meta, REWARDS, ACHIEVEMENTS, earnProgress } = await import('../src/meta.js');
const { newRx } = await import('../src/ballreact.js');

let fails = 0;
const ok = (name, cond, extra = '') => { if (!cond) fails++; console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra ? ' ' + extra : '')); };

// ---- what is promised exists
const bad = REWARDS.filter((r) => r.cos && !itemOf(...r.cos)).map((r) => r.id);
ok('every REWARDS row names a real item', !bad.length, bad.join(' '));
const badA = ACHIEVEMENTS.filter((a) => (a.reward.skin && !SKINS.some((s) => s.id === a.reward.skin)) || (a.reward.trail && !TRAILS.some((s) => s.id === a.reward.trail))).map((a) => a.id);
ok('every achievement reward names a real item', !badA.length, badA.join(' '));

// ---- every skin has a way in
const way = (s) => s.id === 'classic' || s.price > 0 || s.cr > 0 || !!s.unlock?.stars || !!s.unlock?.earn
  || (s.unlock?.challenge && ACHIEVEMENTS.some((a) => a.id === s.unlock.challenge && a.reward.skin === s.id))
  || ACHIEVEMENTS.some((a) => a.reward.skin === s.id) || REWARDS.some((r) => r.cos?.[0] === 'skin' && r.cos[1] === s.id);
// (season track and daily calendar balls are priced; anything left here can never be owned)
const orphans = SKINS.filter((s) => !way(s)).map((s) => s.id);
ok('every skin can be obtained', !orphans.length, orphans.join(' '));
const hidden = SET_ROWS.filter((r) => !SKIN_SETS.find((s) => s.id === r.set).built && SKINS.some((s) => s.id === r.id));
ok('unbuilt sets stay hidden', !hidden.length);
ok('8 sets of 6 + showpiece in the catalogue', SKIN_SETS.length === 8 && SKIN_SETS.every((s) => SET_ROWS.filter((r) => r.set === s.id).length === 7));

// ---- a save that has done everything is paid everything (also the retroactive way old saves go)
const owned = new Set();
const wallet = { isOwned: (k, id) => owned.has(k + ':' + id), own: (k, id) => owned.add(k + ':' + id), selected: () => 'classic', cigCleared: () => 40, addCoins() {}, get coins() { return 0; } };
const fill = (n, v) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, v]));
const zones = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
const rich = () => {
  db.clear(); owned.clear();
  db.set('patpat.secretZones', JSON.stringify(zones));
  db.set('patpat.agar.best', '5000');
  db.set('freemon.meta.v1', JSON.stringify({ v: 1, xp: 1e12, lp: 200, uv: 2, mastery: { kabus: fill(40, 1), acts: fill(10, 1) }, c: { stars: fill(100, 3), unlocked: 100 }, village: { levels: Array(8).fill(5) },
    a: Object.fromEntries(['ch_streak5', 'ch_arenaLead', 'ch_podium3', 'flatten', 'act_perfect', 'lg_cig'].map((id) => [id, { v: 1e9, d: 1 }])),
    sets: { cards: ['pirate', 'istanbul', 'candy', 'town', 'kapadokya', 'volcano', ...Array.from({ length: 12 }, (_, i) => 'c' + i)] }, eggs: fill(0, 1) }));
  meta.init(wallet);
  ['logo', 'konami', 'sneeze', 'goldball', 'typed', 'holiday', 'nasreddin', 'ufo', 'duck'].forEach((id) => meta.egg(id));
  meta.refresh();
};
rich();
const unpaid = REWARDS.filter((r) => r.cos && !owned.has(r.cos.join(':'))).map((r) => r.id);
ok('every level / crown reward changes ownership', !unpaid.length, unpaid.join(' '));
const unearned = SKINS.filter((s) => s.unlock?.earn && !owned.has('skin:' + s.id)).map((s) => `${s.id} ${JSON.stringify(earnProgress(s))}`);
ok('every earned skin is granted when its goal is met', !unearned.length, unearned.join(' | '));
ok('nine secrets pay the golden ball', owned.has('skin:altin'));

// ---- an empty save gets none of them, and someone wearing a formerly free ball keeps it
db.clear(); owned.clear(); meta.init({ ...wallet, cigCleared: () => 0 });
ok('a new save owns no earned skin', !SKINS.some((s) => s.unlock?.earn && owned.has('skin:' + s.id)));
db.clear(); owned.clear(); meta.init({ ...wallet, cigCleared: () => 0, selected: () => 'cam_top' });
ok('a worn formerly-free ball is kept', owned.has('skin:cam_top'));

// ---- record days need not be in a row; town destruction counts
db.clear(); owned.clear(); meta.init(wallet);
const DAY = 864e5, t0 = Date.now(), real = Date.now;
for (const d of [0, 0, 2, 5]) { Date.now = () => t0 + d * DAY; meta.track('endless_end', { recStreak: 1, score: 10, distance: 10 }); }
Date.now = real;
ok('three record days (not in a row) pay the ghost ball', owned.has('skin:fx_hayalet'));
meta.track('destroy', { n: 200 });
ok('200 destroyed buildings finish the goal', meta.progress('destroy200').done);

// ---- every skin builds; pack skins arrive and animate
const rx = Object.assign(newRx(), { speed: 0.8, combo: 12, stage: 4, air: 0.3, land: 0.5, hit: 1, turn: 0.5 });
const broken = [];
for (const s of SKINS) {
  try {
    if (s.set) await loadSkin(s.id);
    for (const flat of [false, true]) {
      const k = makeSkin(s.id, 0, flat);
      if (k.pending || k.id !== s.id) throw new Error('placeholder');
      for (let i = 0; i < 3; i++) { k.update?.(0.05, i / 20, undefined, rx); k.ride?.update(0.05, i / 20, rx); }
      const p = (k.ride?.mesh.geometry || k.geometry).attributes.position.array;
      if (p.some((v) => !Number.isFinite(v))) throw new Error('NaN vertex');
      disposeSkin(k);
    }
  } catch (e) { broken.push(`${s.id}: ${e.message}`); }
}
ok(`all ${SKINS.length} skins build (also flattened for the arena)`, !broken.length, broken.join(' | '));

console.log(fails ? `check-rewards: ${fails} FAILED` : 'check-rewards: all ok');
process.exit(fails ? 1 : 0);
