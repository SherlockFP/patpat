// Node check (no browser): ON PATRON. Every act boss is fought by a bot through the real BossFight against a stub runner:
// every attack warns >= 1.1 s, a lane is always free, a fight lasts 40-70 s (level 5: 30-70 s), a bot that answers wins unhurt
// and takes exactly three hearts off him, a bot that does nothing loses.
// Usage: node scripts/check-bosses.mjs
import fs from 'node:fs';
import * as THREE from 'three';
import { BossFight, FIGHTS } from '../src/runner/bosses.js';
import { BOSSES, LEVELS, bossOf } from '../src/campaign.js';
import { LANES, Track } from '../src/runner/track.js';

const ROOT = new URL('../', import.meta.url);
globalThis.fetch = async (u) => new Response(fs.readFileSync(new URL('public/models/' + u.replace('./models/', ''), ROOT)));
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
const noop = () => {};

function stub() {
  const track = {
    frame: (s, f) => { f.pos.set(0, 0, -s); f.tan.set(0, 0, -1); f.right.set(1, 0, 0); f.up.set(0, 1, 0); return f; },
    toWorld: (s, u, h, v) => v.set(u, h, -s),
  };
  const r = {
    b: { s: 0, u: 0, h: 0, vs: 28, vh: 0 }, grounded: true, diveT: 0, duckT: 0, state: 'play', countT: 0, tier: 2, crashes: 0, layersLost: 0, invulnT: 0, ghostT: 0, levelSupply: 0,
    score: 0, mult: 1, trauma: 0, kick: 0, squash: 0, hitStop: 0, track, finished: false,
    obstacles: { _pickup: noop, _sortPicks: noop, nextBoulder: 0 }, ctx: { scene: new THREE.Scene(), audio: {}, platform: { haptic: noop }, ui: {}, menus: null, ball: { emote: noop, group: new THREE.Group() }, fx: { puff: noop } },
    absorbShield: () => false, breakCombo: noop, syncRadius: noop, burst: noop, mistBurst: noop, debris: noop, roar: noop, fovPunch: noop,
    finish() { this.finished = true; this.state = 'finished'; }, die() { this.state = 'dying'; },
  };
  return r;
}

// the bot: dodges to the nearest safe lane, jumps the low bars, and does the counter move
function bot(r, f) {
  const b = r.b, near = f.haz.filter((h) => !h.hit && h.rel < h.v * 0.7 + 1 && h.rel > -1);
  const first = Math.min(...near.filter((h) => h.lane >= 0).map((h) => h.rel));      // (one row at a time: a second row a beat behind is the next step)
  const bad = new Set(near.filter((h) => h.lane >= 0 && h.rel < first + 8).map((h) => h.lane));
  let u = b.u;
  if (bad.size) u = LANES[[0, 1, 2].filter((l) => !bad.has(l)).sort((a, c) => Math.abs(LANES[a] - b.u) - Math.abs(LANES[c] - b.u))[0]];
  let jump = near.some((h) => h.lane < 0 && h.rel < h.v * 0.25);
  if (f.state === 'tired' && f.def.aim) u = f.def.aim(f);
  else if (f.state === 'tired') {
    u = f.def.hit ? f.aim ?? f.u : f.u;
    if (f.def.counter === 'duck' && f.rel < 2.8) r.duckT = 0.6;
    if (f.def.counter === 'stomp' && f.rel < 6) jump = true;
    if (f.def.counter === 'slam') { if (f.rel < 7 && f.rel > 2) jump = true; if (!r.grounded && b.vh < 2) { r.diveT = 0.5; b.vh = -20; } }
  }
  return { u, jump };
}

async function fight(lv, play) {
  const r = stub(), f = new BossFight(r, bossOf(lv), lv), dt = 1 / 60;
  for (let i = 0; i < 100 && !f.ready; i++) await new Promise((res) => setTimeout(res, 10));
  let free = true, t = 0;
  for (; t < 200 && r.state === 'play'; t += dt) {
    const b = r.b;
    if (play) {
      const a = bot(r, f);
      b.u += Math.max(-14 * dt, Math.min(14 * dt, a.u - b.u));
      if (a.jump && r.grounded) { r.grounded = false; b.vh = 8.5; }
    }
    if (!r.grounded) { b.vh -= 28 * dt; b.h += b.vh * dt; if (b.h <= 0) { b.h = 0; b.vh = 0; r.grounded = true; } }
    r.diveT = Math.max(0, r.diveT - dt); r.duckT = Math.max(0, r.duckT - dt); r.invulnT = Math.max(0, r.invulnT - dt);
    b.s += b.vs * dt;
    f.tick(dt);
    // no set of hazards arriving together may close every lane
    for (const h of f.haz) if (h.lane >= 0 && new Set(f.haz.filter((q) => q.lane >= 0 && Math.abs(q.rel - h.rel) < 4).map((q) => q.lane)).size >= LANES.length) free = false;
  }
  const out = { t, free, f, r, hp: f.hp, hearts: f.hearts, warn: f.minWarn };
  f.dispose();
  return out;
}

ok(Object.keys(BOSSES).length > 0 && Object.values(BOSSES).every((b) => FIGHTS[b.id]), 'every boss in campaign.js has a fight');
for (const lv of LEVELS.filter((l) => bossOf(l))) {
  const w = await fight(lv, true), l = await fight(lv, false), at = `L${lv.id} ${bossOf(lv).id}: `, lo = lv.idx === 5 ? 30 : 40;
  ok(w.r.finished && w.hp === 0 && w.hearts === 3, `${at}the answering bot wins (hp ${w.hp}, hearts ${w.hearts}, misses ${w.f.misses})`);
  ok(w.t >= lo && w.t <= 70, `${at}${w.t.toFixed(1)} s (${lo}..70)`);
  ok(Math.min(w.warn, l.warn) >= 1.1, `${at}shortest warning ${Math.min(w.warn, l.warn).toFixed(2)} s`);
  ok(w.free && l.free, `${at}a lane is always free`);
  ok(!l.r.finished && l.hearts <= 0, `${at}a bot that does nothing loses after ${l.t.toFixed(0)} s`);
}
// the road under a fight is only road
const tk = new Track(new THREE.Scene(), { seed: 1 }), kinds = new Set();
tk.onPiece = (p) => kinds.add(p.kind);
for (const lv of LEVELS.filter((l) => bossOf(l))) {
  tk.setLevel({ length: 9000, features: [], seed: lv.seed, plain: true });
  for (let s = 0; s < 3000; s += 100) { tk.ensure(s + 320); tk.trim?.(s - 100); }
}
ok([...kinds].every((k) => k === 'straight' || k === 'curve'), `road kinds under a fight: ${[...kinds]}`);
console.log(fails ? `check-bosses: ${fails} failed` : 'check-bosses: all ok');
process.exit(fails ? 1 : 0);
