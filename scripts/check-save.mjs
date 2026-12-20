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
await new Promise((resolve) => setTimeout(resolve, 350));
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
save.addCoins(1);
const before = [...store];
assert.equal(backup.importCode('!' + code.slice(1)).ok, false);
assert.equal(backup.restore(JSON.stringify({ [key]: '[]' })), false);
assert.deepEqual([...store], before);
for (const [i, blob] of ['garbage', '[]', 'null', '{"owned":null,"perm":"bad"}', '{"perm":[3]}', '{"perm":{"size":"bad","coin":-2,"flow":1e999,"speed":2.7,"smash":99}}'].entries()) {
  store.set(key, blob);
  const { save: s } = await import('../src/save.js?fuzz=' + i);
  assert.ok(s.isOwned('skin', 'classic') && Number.isFinite(s.coins));
  for (const [k, v] of Object.entries(s.perm())) {
    assert.equal(v, i === 5 ? ({ speed: 2, smash: 5 }[k] || 0) : 0);
    assert.ok(v === 5 ? s.permCost(k) === null : Number.isFinite(s.permCost(k)));
  }
}
console.log('check-save: all ok');
