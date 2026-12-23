// Node check (no browser): YETİ KÖYÜ (src/village.js) built from a day-1, a day-30 and an all-conquered save through the real save + meta
// modules. Asserts the slot counts, that every locked slot is a plot (or the see-through next building), what a level-0 village already shows,
// that later saves show more, and the mesh budget: still props are merged, so a village is at most ground + 2 merged + ghost + outline
// (was: one InstancedMesh per type, <= 25 draw calls; now <= 5 meshes, signs add one more in a browser).
// Run: node scripts/check-village.mjs
const db = new Map();
globalThis.localStorage = {
  get length() { return db.size; }, key: (i) => [...db.keys()][i],
  getItem: (k) => db.get(k) ?? null, setItem: (k, v) => db.set(k, String(v)), removeItem: (k) => db.delete(k), clear: () => db.clear(),
};
const { buildPropLibrary } = await import('../src/props.js');
const { Village, villageState, villageReady, SLOT_N, BUY_N, TROPHY_N, buyTier, growTier } = await import('../src/village.js');
const { villagePlan } = await import('../src/villagebuild.js');
await villageReady;
const { MeshLambertMaterial } = await import('three');

let fails = 0;
const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };

// the saves: progress the way the game stores it (cig.save.v1 + freemon.meta.v1), read back by a fresh save/meta pair per stage
const SAVES = {
  d0: { cl: 0, xp: 0, vl: [0, 0, 0, 0, 0, 0, 0, 0] },
  d20: { cl: 14, xp: 6000, vl: [2, 1, 0, 0, 0, 0, 0, 0] },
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
  const built = P.slots.filter((x) => x.tier > 0).length, trophies = P.trophies.filter((t) => t.got).length;
  const tris = v.meshes.reduce((n, m) => n + (m.isMesh ? (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 : 0), 0);
  const count = (re) => P.items.filter((x) => re.test(x.type)).length;
  out[k] = { built, trophies, level: st.level, plots: count(/^plot$/) };
  console.log(`     ${k}: player level ${st.level}, buildings ${built}/${SLOT_N}, trophies ${trophies}/${TROPHY_N}, ${P.types.length} types, ${v.meshes.length} meshes, ${Math.round(tris / 1000)}k triangles`);
  ok(P.slots.length === SLOT_N, `${k}: ${SLOT_N} slots`);
  ok(P.slots.every((x) => x.tier || x.id === P.ghost || P.items.some((i) => i.type === 'plot' && i.tag === 's' + x.id)), `${k}: every locked slot has a plot (or is the next building)`);
  ok(P.ghost === null || (st.open[P.ghost] && !st.levels[P.ghost]), `${k}: the see-through building is an open, unbuilt one`);
  ok(P.trophies.length === TROPHY_N, `${k}: one trophy pedestal per ÇIĞ world`);
  ok(v.meshes.length <= 5, `${k}: ${v.meshes.length} meshes <= 5`);
  ok(tris <= 110000, `${k}: ${Math.round(tris)} triangles <= 110000`);
  ok(P.smoke.length >= 1 && count(/^campfire$/) === 1 && count(/pine/) >= 10, `${k}: smoke, a campfire and ${count(/pine/)} pines`);
  ok(!v.build(st), `${k}: an unchanged state does not rebuild`);
  v.dispose();
}
ok(out.d0.built === 0 && out.d0.plots >= SLOT_N - 1, `level 0: ${out.d0.plots} plots around the first cabin`);
ok(out.d1.built < out.d30.built && out.d30.built < out.all.built, `buildings grow: d1 ${out.d1.built} < d30 ${out.d30.built} < all ${out.all.built}`);
ok(out.d1.trophies === 0 && out.d30.trophies === 4 && out.all.trophies === 8, `trophies follow conquered worlds: ${out.d1.trophies} / ${out.d30.trophies} / ${out.all.trophies}`);
ok(out.all.built === SLOT_N, 'the all-conquered save fills every slot');
// every level and tier builds a plan whose types are few enough to stay merged
let worst = 0;
for (let L = 0; L <= 100; L += 5) for (let lv = 0; lv <= 5; lv++) {
  const P = villagePlan({ levels: Array(BUY_N).fill(lv), open: Array(BUY_N).fill(true), cost: Array(BUY_N).fill(150), unlock: Array(BUY_N).fill(1), trophies: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((w) => [w, 1])), level: L });
  worst = Math.max(worst, P.types.length);
}
ok(worst <= 48, `worst-case distinct types with every kit model present ${worst} <= 48`);
{ // a bought level pops that slot up in its own group
  const v = new Village(lib, mat), st = { levels: [1, 0, 0, 0, 0, 0, 0, 0], open: [true, true, false, false, false, false, false, false], cost: Array(8).fill(150), unlock: [1, 3, 6, 10, 16, 24, 34, 46], trophies: {}, level: 3 };
  v.build(st);
  ok(v.popId === -1, 'the first build pops nothing');
  v.build({ ...st, levels: [1, 1, 0, 0, 0, 0, 0, 0] });
  ok(v.popId === 1 && v.popGroup?.children.length >= 1, 'a purchase pops the bought slot');
  v.dispose();
}
ok([0, 1, 2, 3, 4, 5].map(buyTier).join() === '0,1,2,2,3,3' && growTier(0, 1) === 0 && growTier(0, 2) === 1 && growTier(0, 14) === 2 && growTier(0, 32) === 3, 'look tiers from building level / player level');
{ // speech: never the same line twice running
  const { line, LINES } = await import('../src/villagelife.js');
  let again = 0, prev = '';
  for (let i = 0; i < 300; i++) { const t = line('record'); if (t === prev) again++; prev = t; }
  ok(!again && ['town', 'record', 'lost'].every((m) => LINES[m].length === 3), 'three lines per mood, never the same twice running');
}
// ---- KÖY DİLEKLERİ + DÜELLO pay: three wishes from three modes, a granted one counts once, every joy adds props and survives a reload
{
  const { VILLAGE_JOYS, DUEL_PAY, DUEL_WIN, DUEL_CAP } = await import('../src/meta.js');
  let prev = villagePlan({ levels: [0, 0, 0, 0, 0, 0, 0, 0] }).items.length, grows = true;
  for (let k = 1; k <= VILLAGE_JOYS.length; k++) { const n = villagePlan({ levels: [0, 0, 0, 0, 0, 0, 0, 0], joys: k }).items.length; grows &&= n > prev; prev = n; }
  ok(grows, 'each of the ' + VILLAGE_JOYS.length + ' joys adds something to the village');
  db.clear();
  db.set('freemon.meta.v1', JSON.stringify({ v: 1, xp: 100000, village: { wish: 2 } }));
  const fresh = async (q) => { const { save } = await import('../src/save.js?' + q); const { meta } = await import('../src/meta.js?' + q); meta.init(save); return { save, meta }; };
  const a = await fresh('wishA'), tasks = a.meta.dailyTasks().tasks;
  ok(new Set(tasks.map((t) => t.mode)).size === 3, 'three wishes, three modes: ' + tasks.map((t) => t.id).join());
  const k = JSON.parse(db.get('patpat.dtask.v1')); k.t[0].v = 1e9; db.set('patpat.dtask.v1', JSON.stringify(k));
  const { meta: m, save } = await fresh('wishB'), cr = m.crystals;
  ok(m.claimDailyTask(0) && !m.claimDailyTask(0) && m.villageGoal().n === 3 && m.village().joys === 1 && m.crystals >= cr + 2, 'the third wish pays once and adds the first joy');
  const w0 = save.coins, st0 = JSON.stringify(JSON.parse(db.get('freemon.meta.v1')).st);
  for (let i = 0; i < DUEL_CAP + 2; i++) m.track('duel_end', { win: i === 0 });
  m.flush();
  ok(save.coins - w0 === DUEL_CAP * DUEL_PAY + DUEL_WIN && JSON.stringify(JSON.parse(db.get('freemon.meta.v1')).st) === st0, `duels pay ${save.coins - w0} with the daily cap and move no run stat`);
  ok((await fresh('wishC')).meta.villageGoal().n === 3, 'the count survives a reload');
  {   // a claim made anywhere reaches the village on its next frames
    db.clear(); db.set('freemon.meta.v1', JSON.stringify({ v: 1, xp: 1e5, village: { wish: 2 } }));
    const x = await fresh('wishD'); x.meta.dailyTasks();
    const d = JSON.parse(db.get('patpat.dtask.v1')); d.t[0].v = 1e9; db.set('patpat.dtask.v1', JSON.stringify(d));
    const y = await fresh('wishE'), v = new Village(lib, mat);
    v.build(villageState(y.meta, y.meta.levelInfo()));
    const n = v.plan.items.length;
    y.meta.claimDailyTask(0);
    v.life = { update() {}, setPlan() {}, pick() {}, dispose() {}, cheer() {} };
    v.update(0.6, null);
    ok(v.plan.items.length > n && v.wishes[0].claimed, 'a claim redraws the wishes and the new decoration without a reload');
    v.dispose();
  }
}

// ---- the wishes' decorations, measured with the browser's models: sensible sizes, on the ground, clear of the buildings and the villagers' walks
{
  const K = await import('./node-kits.mjs');
  await K.loadTownKits();
  const THREE = await import('three');
  const { streetX } = await import('../src/villagebuild.js');
  const { WALK } = await import('../src/villagelife.js');
  const v = new Village(await K.browserLib(), mat);
  const P = villagePlan({ levels: Array(BUY_N).fill(5), open: Array(BUY_N).fill(true), cost: [], unlock: [], trophies: {}, level: 100, joys: 10 }, (n) => !!v.def(n));
  const box = (it) => { const g = v.def(it.type).geometry; if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox.clone().applyMatrix4(v.matrixOf(it, v.def(it.type))); };
  const meet = (a, b) => a.min.x < b.max.x && a.max.x > b.min.x && a.min.z < b.max.z && a.max.z > b.min.z;
  const decor = P.items.filter((i) => /^j/.test(i.tag)), houses = P.items.filter((i) => /^s\d/.test(i.tag) && i.type !== 'plot').map(box);
  const lots = P.slots.map((s) => new THREE.Box3(new THREE.Vector3(s.x - s.w / 2, 0, s.z - s.w / 2), new THREE.Vector3(s.x + s.w / 2, 1, s.z + s.w / 2)));
  const bad = [];
  for (const it of decor) {
    const b = box(it), size = b.getSize(new THREE.Vector3()), far = -it.z >= 60, name = it.tag + ':' + it.type;
    if (Math.max(size.x, size.z) > (far ? 17 : 3) || size.y > (far ? 17 : 2.8)) bad.push(name + ' too big ' + size.toArray().map((n) => n.toFixed(1)));
    if (Math.abs(b.min.y - it.y) > 0.15) bad.push(name + ' floats');
    if ([...houses, ...lots].some((h) => meet(b, h))) bad.push(name + ' covers a building or its lot ' + it.x + ',' + (-it.z) + ' ' + [...houses, ...lots].filter((h) => meet(b, h)).map((h) => [h.min.x, h.max.x, -h.max.z, -h.min.z].map((n) => n.toFixed(1))).join(' '));
    if (!far && b.min.x < streetX(-it.z) && b.max.x > streetX(-it.z)) bad.push(name + ' stands in the middle of the street');
    for (const [, x, d, rx, rd] of WALK) for (let a = 0; a < 6.3; a += 0.2) {   // (the same loop as villagelife.update)
      const pd = d + Math.sin(a) * rd, px = x + Math.cos(a) * rx + (d > 9 ? streetX(pd) * 0.3 : 0);
      if (px > b.min.x && px < b.max.x && -pd > b.min.z && -pd < b.max.z) { bad.push(name + ' in a walk ' + x + ',' + d); a = 7; }
    }
  }
  ok(decor.length >= 18 && !bad.length, `${decor.length} decorations fit: ${bad.join('; ') || 'ok'}`);
  v.dispose();
}

console.log(fails ? `check-village: ${fails} failed` : 'check-village: all ok');
process.exit(fails ? 1 : 0);
