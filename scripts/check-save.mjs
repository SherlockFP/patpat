import assert from 'node:assert/strict';
const store = new Map();
globalThis.localStorage = {
  get length() { return store.size; }, key: (i) => [...store.keys()][i],
  getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k),
};
const key = 'cig.save.v1', mirror = 'patpat.backup.v1';
const { backup } = await import('../src/backup.js');
const { save } = await import('../src/save.js');
store.set('patpat.town', 'Çığ ❄️');
store.set('patpat_lang', 'tr');
store.set('patpat.q', '1');
save.addCoins(123);
await new Promise((resolve) => setTimeout(resolve, 2100));
const copy = store.get(mirror), code = backup.exportCode();
assert.deepEqual(Object.keys(JSON.parse(copy)).sort(), [key, 'patpat.town']);
store.clear();
store.set(mirror, copy);
await import('../src/backup.js?boot');
assert.equal(JSON.parse(store.get(key)).coins, 123);
store.clear();
store.set('patpat_lang', 'en');
assert.ok(backup.importCode(code).ok);
assert.equal(store.get('patpat_lang'), 'en');
assert.equal(store.get('patpat.town'), 'Çığ ❄️');
assert.equal(backup.exportCode(), code);
save.addCoins(1); // stale in-memory wallet: must not overwrite the import before the reload
assert.equal(JSON.parse(store.get(key)).coins, 123);
backup.guard.restored = false; // simulated reload
save.addCoins(1);
const before = [...store];
assert.equal(backup.importCode('!' + code.slice(1)).ok, false);
assert.equal(backup.restore(JSON.stringify({ [key]: '[]' })), false);
assert.deepEqual([...store], before);
const { meta } = await import('../src/meta.js');
meta.init(save);
save.recordLevel(3, 2, 400);
save.recordCigLevel(5, { stars: 3, pct: 82 });
meta.track('cig_end', { level: 5, stars: 3, reached: true });
meta.completeLevel(1, 3);
meta.track('endless_end', { distance: 1000, coins: 20 });
meta.season();
meta.dailyTasks();
const state = (s) => [s.coins, s.level, s.starsFor(3), s.cigCleared(), s.cigTownPct(5), meta.level, meta.levelStars(1)];
const expected = state(save), full = backup.exportCode();
store.clear();
assert.ok(backup.importCode(full).ok);
for (const k of [key, 'freemon.meta.v1', 'freemon.meta.hw', 'patpat.season', 'patpat.dtask.v1']) assert.ok(store.has(k));
const { save: loaded } = await import('../src/save.js?reload');
meta.init(loaded);
assert.deepEqual(state(loaded), expected);
for (const [i, blob] of ['garbage', '[]', 'null', '{"owned":null,"perm":"bad"}', '{"perm":[3]}', '{"perm":{"size":"bad","coin":-2,"flow":1e999,"speed":2.7,"smash":99}}'].entries()) {
  store.set(key, blob);
  const { save: s } = await import('../src/save.js?fuzz=' + i);
  assert.ok(s.isOwned('skin', 'classic') && Number.isFinite(s.coins));
  for (const [k, v] of Object.entries(s.perm())) {
    assert.equal(v, i === 5 ? ({ speed: 2, smash: 5 }[k] || 0) : 0);
    assert.ok(v === 5 ? s.permCost(k) === null : Number.isFinite(s.permCost(k)));
  }
}
// a truncated main save: aside as .corrupt and back from the mirror; with no usable mirror a fresh start, the bytes still kept
store.clear();
save.addCoins(0);
const good = JSON.stringify({ [key]: JSON.stringify({ v: 1, coins: 777 }) }), cut = '{"v":1,"coins":7';
for (const [i, [mir, coins]] of [[good, 777], [null, 0], [good.slice(0, 20), 0]].entries()) {
  store.clear();
  store.set(key, cut);
  if (mir) store.set(mirror, mir);
  await import('../src/backup.js?cut=' + i);   // (recover() runs on import, before save.js reads)
  assert.equal(store.get(key + '.corrupt'), cut);
  const { save: s } = await import('../src/save.js?cut=' + i);
  assert.equal(s.coins, coins, 'case ' + i);
  if (mir === good) assert.equal(store.get(mirror), good, 'the good mirror survives');
}
console.log('check-save: all ok');
