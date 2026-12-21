// YUTTUKLARIM: a corrupted map, a full map, an old save opening with content; the album data is in step with the save whitelist.

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { meta, EAT_TYPES } = await import('../src/meta.js');
const { albumPages } = await import('../src/album.js');
const { words } = await import('../src/i18n/en_w5_meta.js');
let fails = 0;
const ok = (name, cond, detail = '') => { console.log((cond ? 'ok   ' : 'FAIL ') + name + (detail && !cond ? '  ' + detail : '')); if (!cond) fails++; };
const owned = new Set();
const wallet = (cleared = 0) => ({ isOwned: (k, i) => owned.has(k + i), own: (k, i) => owned.add(k + i), addCoins() {}, spend: () => true, runsTotal: () => 0, cigCleared: () => cleared });
const load = (blob, cleared) => { store.clear(); owned.clear(); if (blob) store.set('freemon.meta.v1', JSON.stringify(blob)); meta.init(wallet(cleared)); };

load({ v: 1, eat: { pebble: 'x', car: -3, __proto__x: 9, nope: 5, house: 7.9 }, town: { alpine: { chain: 1e9, fin: 'y' }, zzz: { chain: 1 }, ski: 5 } });
let a = meta.album();
ok('a corrupted map keeps only whitelisted counts and known towns', JSON.stringify(a.eat) === '{"house":7}' && a.towns.alpine.chain === 999 && !a.towns.zzz && !a.towns.ski, JSON.stringify(a));
load({ v: 1, eat: 'garbage', town: 3, paid: [1] });
ok('garbage types load as an empty album', Object.keys(meta.album().eat).length === 0 && albumPages(meta)[0].have === 0);
store.set('patpat.secretZones', '{oops');
ok('a broken zones key is an empty zone list', albumPages(meta)[1].items.filter((x) => x.secret && x.got).length === 0);

load(null);
for (const t of EAT_TYPES) meta.track('swallow', { type: t });
meta.track('smash', { type: 'k_house_c' });
meta.track('swallow', { type: 'not_a_thing' });
meta.track('town_chain', { n: 4, links: 4 });
meta.track('cig_end', { level: 7, stars: 1, pct: 0.8 });
meta.track('town_finale', { theme: 'castle', id: 'x' });
a = meta.album();
ok('a full map: every type counted, at most 200 keys, kit houses fold into house', Object.keys(a.eat).length === EAT_TYPES.length && EAT_TYPES.length <= 200 && a.eat.house === 2);
ok('town chain goes to the theme of the mountain, the finale to its theme', a.towns.ski?.chain === 4 && a.towns.castle?.fin === 1, JSON.stringify(a.towns));
const c0 = meta.crystals;
ok('page 1 full pays 25/50/75/100 once', meta.claimAlbum(1, 1).length === 4 && meta.crystals === c0 + 8 && meta.claimAlbum(1, 1).length === 0);

store.clear(); store.set('patpat.secretZones', JSON.stringify(['neon', 'blok']));
store.set('freemon.meta.v1', JSON.stringify({ v: 1, xp: 5000, sets: { cards: ['snow', 'forest', 'moon'] }, village: { levels: [0, 0, 0, 0, 0, 0, 0, 0], trophies: { 1: 1, 2: 1 } } }));
meta.init(wallet(16));
const [, places, towns] = albumPages(meta);
ok('an old save opens with its postcards, zones and towns filled', places.have === 5 && towns.have === 4, `${places.have} places, ${towns.have} towns`);

const [things] = albumPages(meta);
ok('one name, line and place per whitelisted type', things.items.length === EAT_TYPES.length && things.items.every((x) => x.name && x.line && x.where));
const all = albumPages(meta).flatMap((p) => [p.title, ...p.items.flatMap((x) => [x.name, x.line, p.page === 3 ? null : x.where])]).filter((s) => s && /[çğıöşüÇĞİÖŞÜ]/.test(s));
const { readdirSync } = await import('node:fs');
const dict = new Set();
for (const f of readdirSync(new URL('../src/i18n/', import.meta.url))) if (/^en_.*\.js$/.test(f)) Object.keys((await import('../src/i18n/' + f)).words || {}).forEach((k) => dict.add(k));
const miss = all.filter((s) => !dict.has(s));
ok('every Turkish album string has an English entry', miss.length === 0 && Object.keys(words).length > 0, JSON.stringify(miss));

if (fails) { console.log(fails + ' check(s) failed'); process.exit(1); }
console.log('check-album: all ok');
