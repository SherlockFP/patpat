// KARTOPU ARENA maps, headless: every map is connected, keeps forts and burrows in the open, bots move on it, the classic one comes back intact.
import assert from 'node:assert';
console.warn = () => {};
const { newGame, seedRandom } = await import('./sim-arena.mjs');
const { MAPS, CS, WALL, mapOfDay, unlockedMaps, straitX } = await import('../src/agar/maps.js');

assert.deepStrictEqual(unlockedMaps(1).map((m) => m.id), ['classic']);
assert.strictEqual(unlockedMaps(35).length, 4);
for (let d = 1; d <= 9; d++) assert.ok(unlockedMaps(20).some((m) => m.id === mapOfDay(20, new Date(2026, 0, d))));

seedRandom(5);
const g = newGame(); g.time = 0;
for (const map of [...MAPS.slice(1), MAPS[0]]) {
  assert.ok(g.setMap(map.id, 1234), map.id + ': switch');
  g.playSolo();
  const T = g.terrain, open = (x, z) => !T.solid(x, z, 1.5);
  for (const [x, z] of map.forts) if (Math.abs(x) < 1e4) assert.ok(!T.isWall(x, z), map.id + ': fort in a wall');
  for (const [x, z] of map.bur) assert.ok(!T.isWall(x, z), map.id + ': burrow in a wall');
  if (T.walls) { // one piece: a small ball can walk from the centre to (nearly) every open cell
    const n = T.n, seen = new Uint8Array(n * n), free = (i, j) => { const x = (i + 0.5) * CS - map.r, z = (j + 0.5) * CS - map.r; return x * x + z * z < (map.r - 8) ** 2 && T.grid[j * n + i] !== WALL; };
    let all = 0, got = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (free(i, j)) all++;
    const st = [[n >> 1, n >> 1]]; seen[(n >> 1) * n + (n >> 1)] = 1;
    while (st.length) { const [i, j] = st.pop(); got++; for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a < n && b < n && !seen[b * n + a] && free(a, b)) { seen[b * n + a] = 1; st.push([a, b]); } }
    assert.ok(got > all * 0.99, map.id + ': cut off cells ' + (all - got) + '/' + all);
  }
  // 40 s with the player parked: no ball ends up inside a wall or off the map, and bots do not stand still
  let at = null, moved = 0, total = 0;
  for (let k = 0; k <= 800; k++) {
    g.owners[g.me].shield = 9; g.inp.mag = 0; g.update(0.05);
    if (k % 100 === 0) {
      const now = g.owners.map((o) => (o.alive && o.bot && !o.boss && o.hideT <= 0 ? [o.lx, o.lz] : null));
      if (at) for (let i = 0; i < now.length; i++) if (at[i] && now[i]) { total++; if (Math.hypot(now[i][0] - at[i][0], now[i][1] - at[i][1]) > 8) moved++; }
      at = now;
      for (const c of g.cells) if (c.on) { assert.ok(Math.hypot(c.x, c.z) <= map.r + 1, map.id + ': ball off the map'); assert.ok(!T.isWall(c.x, c.z), map.id + ': ball inside a wall'); }
    }
  }
  // (the classic field itself sits near 85%: campers and edge turns; far below that means walls or currents trap them)
  assert.ok(total > 50 && moved > total * 0.75, `${map.id}: bots stuck (${moved}/${total} moved)`);
  if (map.id === 'bogaz') { // the ferry comes, shoves and never eats
    let k = 0;
    while (!(g.ferry.on && Math.abs(g.ferry.x - straitX(g.ferry.z)) < 40) && k++ < 3000) { g.owners[g.me].shield = 9; g.update(0.05); }
    assert.ok(g.ferry.on, 'bogaz: no ferry');
    const me = g.cells.find((c) => c.on && c.o === g.me), m = me.m; me.x = g.ferry.x; me.z = g.ferry.z + 3; g.ferryPush();
    assert.ok(Math.abs(me.z - g.ferry.z) > 8 && me.m === m, 'bogaz: ferry push');
  }
  if (map.id === 'kure') { let tilted = false; for (let k = 0; k < 1600; k++) { g.owners[g.me].shield = 9; g.update(0.05); tilted ||= g.tilt.on; } assert.ok(tilted && g.tilt.shake >= 0, 'kure: tilt and shake'); }
  assert.ok(open(0, 0));
  console.log('check-arena-maps:', map.id, 'ok', `bots moving ${moved}/${total}`);
  g.state = 'title';
}
assert.strictEqual(g.terrain.R, 1100);
assert.ok(g.town.at < 1e9, 'classic: the town comes back after another map');
// a friend joins a room: the host's start message carries the map, passes validation and builds the same field on the other side
const { vClientMsg } = await import('../src/agar/validate.js');
const host = newGame(), guest = newGame();
let start = null;
host.net = { role: 'host', nick: 'A', clients: new Map([['p', { nick: 'B', sk: 'classic', tr: 'classic' }]]), sendTo: (id, m) => { if (m.t === 'start') start = m; }, broadcast() {} };
host.setMap('bogaz', 99); host.hostStart();
assert.ok(vClientMsg(start, { started: false }), 'join: start message rejected');
guest.clientStart(JSON.parse(JSON.stringify(start)));
assert.strictEqual(guest.mapId, 'bogaz');
assert.deepStrictEqual(guest.terrain.grid, host.terrain.grid);
assert.deepStrictEqual([...guest.props.pra.slice(0, guest.props.n)], [...host.props.pra.slice(0, host.props.n)]);
console.log('check-arena-maps: ok');
process.exit(0);
