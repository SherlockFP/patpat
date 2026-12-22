// Node check (about a minute): ZİNCİRLEME KASABA, the town finales and the PATRON KAVGASI, the real game played headless (scripts/sim-cig.mjs).
// Caps: a chain is at most 4 links, an effect at most MAX_T targets, one finale a town that takes at most 15 % of it, never an effect on the KULE / KALE.
// Fights: every attack warns >= 1.1 s, at most 3 hits, the dodging bot takes fewer than the careless one, and 10 restarts in mid-fight leave nothing behind.
// Usage: node scripts/check-cigplay.mjs
import assert from 'node:assert/strict';

const seedRng = (s) => { let a = s >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const { simMountain } = await import('./sim-cig.mjs');
await (await import('./node-kits.mjs')).loadTownKits();
const { Town, MAX_LINK, MAX_T, FIN_SHARE } = await import('../src/cigtown.js');
const { WARN, MAX_HITS } = await import('../src/cigboss.js');
const { CFG } = await import('../src/config.js');

// ---- towns ----
let bad = [];
const demolish = Town.prototype.demolish;
Town.prototype.demolish = function (q, ...a) {
  if (q.kule || q.kale) bad.push('an effect took the ' + (q.kule ? 'KULE' : 'KALE'));
  if (q.alive && q.r > this.game.ball.r * CFG.smashRatio * 1.3) bad.push(`an effect took a building ${(q.r / this.game.ball.r).toFixed(2)}x the ball`);
  return demolish.call(this, q, ...a);
};
const townRows = [], kinds = new Set();
let chains = 0, shares = 0;
for (const n of [1, 6, 12, 23, 24, 39]) {
  seedRng(7919 * n);
  let t = null, hots = 0, finales = 0, share = 0, marked = false;
  const o = simMountain(n, { noise: 0.5, latency: 0.3, tail: 3, onFrame(g) {
    const I = g.world.townInfo;
    if (I && !marked && g.G.finalBroken) {   // a town without specials: mark the nearest houses, so that the effects are still played
      marked = true;
      if (!I.hot.length) for (const p of g.world.statics.filter((q) => q.twn && !q.lad && q.alive && q.d > g.ball.d).slice(0, 3)) p.hot = 'fire';
      hots = g.world.statics.filter((q) => q.hot).length;
    }
    if (g.tx) { t = g.tx; finales = t.finales; share = t.finGain / g.world.townVol; }
  } });
  assert.ok(o.win, `dag${n}: the bot lost (${o.end})`);
  assert.ok(t, `dag${n}: no town effect ran`);
  assert.ok(t.maxLink <= MAX_LINK, `dag${n}: chain of ${t.maxLink}`);
  assert.ok(t.maxTargets <= MAX_T, `dag${n}: an effect took ${t.maxTargets}`);
  assert.ok(finales <= 1, `dag${n}: ${finales} finales`);   // (none = the ball never broke the KALE)
  if (finales) kinds.add(n);
  assert.ok(share <= FIN_SHARE + 1e-9, `dag${n}: the finale took ${(100 * share).toFixed(1)} % of the town`);
  chains = Math.max(chains, t.maxLink); shares += share;
  townRows.push(`dag${n} town ${(100 * o.townPct).toFixed(0)}% hot ${hots} link ${t.maxLink} finale ${(100 * share).toFixed(1)}%`);
}
assert.deepEqual(bad, [], bad[0]);
assert.ok(shares > 0, 'no finale ever took a building down');
assert.ok(chains >= 2, 'no special ever set off another one');
assert.ok(kinds.size >= 3, `only ${kinds.size} towns had their finale`);

// ---- fights ----
const fightRows = [];
const hitSum = { dodge: 0, careless: 0 };
for (const n of [5, 10, 15, 20, 25, 40]) {
  for (const careless of [false, true]) {
    seedRng(104729 * n);
    let f = null;
    simMountain(n, { noise: 0.5, latency: 0.3, onFrame(g) { g.bot.careless = careless; if (g.bx) f = g.bx; } });
    assert.ok(f, `dag${n}: no fight`);
    assert.ok(f.minWarn >= WARN - 0.05 && f.minWarn >= 1.1, `dag${n}: an attack warned for ${f.minWarn.toFixed(2)} s`);
    assert.ok(f.hits <= MAX_HITS, `dag${n}: ${f.hits} hits`);
    hitSum[careless ? 'careless' : 'dodge'] += f.hits;
    fightRows.push(`dag${n}${careless ? ' careless' : ''} ${f.fought.toFixed(1)}s hits ${f.hits} lost ${(100 * f.lost).toFixed(0)}% won ${(100 * f.gained).toFixed(0)}%`);
  }
}
assert.ok(hitSum.dodge < hitSum.careless, `dodging must pay: ${hitSum.dodge} hits against ${hitSum.careless}`);

// ---- ten restarts in the middle of a fight ----
{
  seedRng(31);
  let n = 0, kids = -1, wait = 0;
  simMountain(10, { noise: 0.5, latency: 0.3, maxT: 400, onFrame(g) {
    const bp = g.world.bossProp;
    if (n >= 10 || !bp) return;
    if (!g.bx) { if (g.G.t > 0.5 && g.ball.d < g.L.dF - 240) { g.ball.setRadius(g.L.rEnd); g.ball.d = g.L.dF - 225; } return; }
    if (!g.bx.active || ++wait < 90) return;
    wait = 0; n++;
    assert.ok(g.plus.bossFx === g.bx.fx, 'the fight is not on screen');
    g.reset(); g.G.state = 'play';
    assert.equal(g.bx, null, 'the fight outlived the restart');
    assert.equal(g.tx, null);
    assert.equal(g.plus.bossFx, null, 'attack marks outlived the restart');
    const k = g.plus.group.children.length;
    if (kids < 0) kids = k;
    assert.equal(k, kids, 'meshes pile up in the scene');
  } });
  assert.equal(n, 10, `only ${n} restarts in mid-fight`);
}
console.log('check-cigplay OK\n  ' + townRows.join('\n  ') + '\n  ' + fightRows.join('\n  '));
