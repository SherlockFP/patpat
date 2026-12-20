// Node check (no browser): YETİ KÖYÜ (src/village.js) built from a day-1, a day-30 and an all-conquered save through the real save + meta
// modules. Asserts the slot counts, that later saves show more, and the draw-call budget (unique instanced types + the merged ground <= 25).
// Run: node scripts/check-village.mjs
const db = new Map();
globalThis.localStorage = {
  get length() { return db.size; }, key: (i) => [...db.keys()][i],
  getItem: (k) => db.get(k) ?? null, setItem: (k, v) => db.set(k, String(v)), removeItem: (k) => db.delete(k), clear: () => db.clear(),
};
const { buildPropLibrary } = await import('../src/props.js');
const { Village, villageState, villagePlan, SLOT_N, BUY_N, TROPHY_N, buyTier, growTier } = await import('../src/village.js');
const { MeshLambertMaterial } = await import('three');

let fails = 0;
const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };

// the saves: progress the way the game stores it (cig.save.v1 + freemon.meta.v1), read back by a fresh save/meta pair per stage
const SAVES = {
  d1: { cl: 2, xp: 420, vl: [0, 0, 0, 0, 0, 0, 0, 0] },
  d30: { cl: 22, xp: 16000, vl: [3, 2, 1, 0, 0, 0, 0, 0] },
  all: { cl: 40, xp: 400000, vl: [5, 5, 5, 5, 5, 5, 5, 5] },
};
const lib = buildPropLibrary();
const mat = new MeshLambertMaterial({ vertexColors: true });
const out = {};
for (const [k, p] of Object.entries(SAVES)) {
  db.clear();
  const stars = {}; for (let i = 1; i <= p.cl; i++) stars[i] = 3;
  db.set('cig.save.v1', JSON.stringify({ v: 1, coins: 0, cig: { lv: { stars, best: {}, pct: {}, cleared: p.cl } } }));
  db.set('freemon.meta.v1', JSON.stringify({ v: 1, xp: p.xp, lp: 999, village: { levels: p.vl, trophies: {}, last: '' } }));
  const q = '?' + k;   // (a fresh module instance per save: save.js / meta.js keep their state at module level)
  const { save } = await import('../src/save.js' + q);
  const { meta } = await import('../src/meta.js' + q);
  meta.init(save);
  const st = villageState(meta, meta.levelInfo());
  const v = new Village(lib, mat);
  v.build(st);
  const P = v.plan;
  const built = P.slots.filter((s) => s.tier > 0).length, trophies = P.trophies.filter((t) => t.got).length;
  out[k] = { built, trophies, calls: P.drawCalls, meshes: v.meshes.length + 1, level: st.level };
  console.log(`     ${k}: player level ${st.level}, buildings ${built}/${SLOT_N}, trophies ${trophies}/${TROPHY_N}, draw calls ${P.drawCalls} (meshes ${v.meshes.length + 1})`);
  ok(P.slots.length === SLOT_N && P.slots.length >= 12 && P.slots.length <= 20, `${k}: ${SLOT_N} slots (12-20)`);
  ok(P.trophies.length === TROPHY_N, `${k}: one trophy pedestal per ÇIĞ world`);
  ok(P.drawCalls <= 25 && v.meshes.length + 1 === P.drawCalls, `${k}: draw calls ${P.drawCalls} <= 25 (one InstancedMesh per type + the ground)`);
  ok(P.slots.every((s) => s.tier >= 0 && s.tier <= 3), `${k}: every slot has one of 3 looks (or is empty)`);
  ok(!v.build(st), `${k}: an unchanged state does not rebuild`);
  v.dispose();
}
ok(out.d1.built < out.d30.built && out.d30.built < out.all.built, `buildings grow: d1 ${out.d1.built} < d30 ${out.d30.built} < all ${out.all.built}`);
ok(out.d1.trophies === 0 && out.d30.trophies === 4 && out.all.trophies === 8, `trophies follow conquered worlds: ${out.d1.trophies} / ${out.d30.trophies} / ${out.all.trophies}`);
ok(out.all.built === SLOT_N, 'the all-conquered save fills every slot');
// worst case for the budget: every slot at every look, every trophy (and the procedural fallbacks: the Kenney set is missing in node)
let worst = 0;
for (let L = 0; L <= 100; L += 5) for (let lv = 0; lv <= 5; lv++) {
  const P = villagePlan({ levels: Array(BUY_N).fill(lv), open: Array(BUY_N).fill(true), trophies: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((w) => [w, 1])), level: L });
  worst = Math.max(worst, P.drawCalls);
}
ok(worst <= 25, `worst-case draw calls with every Kenney type present ${worst} <= 25`);
ok([0, 1, 2, 3, 4, 5].map(buyTier).join() === '0,1,2,2,3,3' && growTier(0, 1) === 0 && growTier(0, 2) === 1 && growTier(0, 14) === 2 && growTier(0, 32) === 3, 'look tiers from building level / player level');
console.log(fails ? `check-village: ${fails} failed` : 'check-village: all ok');
process.exit(fails ? 1 : 0);
