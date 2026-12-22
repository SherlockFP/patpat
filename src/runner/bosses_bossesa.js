// bosses_bossesa.js — the act bosses of acts 4-7 (part of the lazy boss chunk, models in kit_bossesa). Each takes its act's rule as his idea
// and has a counter move of his own. bosses.js runs the fight; a def may add attack() (returns the extra seconds before the next wave, undefined = not mine) / tired() / hit() / clear() / build() / pose() / move() / dress().
// counters: 'return' (run into the jar: it flies back), 'bounce' (ride the awning, land on him), 'weave' (three rings in a row), 'duck' (slide under him).
import * as THREE from 'three';
import { kit } from '../assets.js';
import { LANES } from './track.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const _q = new THREE.Quaternion(), _X = new THREE.Vector3(1, 0, 0), _p = new THREE.Vector3();

/** road frame at s, like the boss's own: model +Z looks back at the ball */
function put(f, obj, s, u, h) {
  const tr = f.r.track;
  tr.toWorld(s, u, h, obj.position);
  tr.toWorld(s - 1, u, h, _p);
  obj.lookAt(_p);
}
const prop = (f, key) => { const m = new THREE.Mesh(kit(key).geometry, f.mats.thing); m.frustumCulled = false; m.visible = false; f.group.add(m); return m; };
const haptic = (f) => f.r.ctx.platform.haptic('light');

/** n hazards, each in its own lane, the rest free; returns the lanes */
function lanes(f, mine, n) {
  const a = f.rand(3) ? mine : f.rand(LANES.length), out = [a];
  if (n > 1) out.push((a + 1 + f.rand(LANES.length - 1)) % LANES.length);
  f.u = LANES[a];
  return out;
}
const freeLane = (used) => LANES.findIndex((_, i) => !used.includes(i));

/** the lane to run at the counter move: ball distance in seconds, whatever the level's speed */
const ahead = (f, secs) => f.r.b.s + Math.max(f.r.b.vs, 14) * secs;

// ---------- 4) BALON AGA: it rains rocks; his own jar goes back up to him ----------
const balon = {
  pack: 'bossesa', counter: 'return', ball: 'balon_door', low: 'balon_pots', hint: 'ALÇALDI: TESTİYE ÇARP!', starH: 8.2,
  phases: [['F', 'F', 'B', 'F', 'BB', 'F'], ['F', 'W', 'FF', 'BB', 'W', 'FF'], ['FF', 'W', 'FF', 'BB', 'W', 'F', 'FF']],
  still: ['balon_pots'],
  attack(f, code, mine, T) {
    if (code !== 'F' && code !== 'FF') return;
    const ls = lanes(f, mine, code.length), dist = Math.max(f.r.b.vs, 18) * T;
    for (const l of ls) f.spawn('balon_rock', l, dist, dist / T, { abs: f.r.b.s + dist, fall: true });
    f.flakes(freeLane(ls), dist - 8);
    f.r.ctx.audio.whoosh?.(); haptic(f);
    return 0;
  },
  dress(f, m) {      // the red circle of the act's rule: where the rock will land
    const g = f.mats, d = new THREE.Mesh(g.discGeo, g.markMat);
    d.position.y = 0.09; m.add(d); m.userData.disc = d;
  },
  move(f, h) {
    const inner = h.mesh.userData.inner, p = clamp(h.t / (f.warn * 0.85), 0, 1), k = 1 - p;
    inner.position.y = inner.userData.cy + 8 * (1 - p * p);      // (it hangs a moment, then drops)
    inner.rotation.set(k * 5, k * 3, 0);
    h.mesh.userData.disc.scale.setScalar(1 + 0.14 * Math.sin(h.t * 16) - 0.3 * k);
    if (!k && !h.down) { h.down = true; f.burstAt(h.rel, LANES[h.lane], 0.3, 6); f.r.ctx.audio.bump?.(0.7); f.r.trauma = Math.min(1, f.r.trauma + 0.25); }
  },
  build(f) { this.jar = prop(f, 'balon_jar'); this.ring = f.floorRing(0.55); },
  tired(f) { this.abs = ahead(f, 1.05); this.fly = 0; },
  clear() { if (this.jar) this.jar.visible = this.ring.visible = false; },
  hit(f, du, dt) {
    const b = f.r.b, u = LANES[f.lane], rel = this.abs - b.s;
    if (!this.fly) {
      f.aim = u;
      this.jar.visible = this.ring.visible = rel > -3;
      put(f, this.jar, this.abs, u, 0); put(f, this.ring, this.abs, u, 0.15);
      this.ring.scale.setScalar(0.55 + 0.08 * Math.sin(f.time * 12));
      if (rel > 0.7 || rel < -1 || Math.abs(b.u - u) > 1.6 || b.h > 1.6) return false;
      this.fly = 0.001; this.ring.visible = false;
      f.r.ctx.audio.whoosh?.(); haptic(f); f.burstAt(0.5, u, 1, 8);
    }
    this.fly += dt / 0.35;
    const k = Math.min(1, this.fly);
    put(f, this.jar, b.s + f.rel * k, b.u + (f.u - b.u) * k, 1 + 4.5 * k + 3 * Math.sin(Math.PI * k));
    this.jar.rotateZ(k * 9);
    return k === 1;
  },
  pose(f, tired) {      // a balloon floats; a tired one sags onto its basket
    f.body.position.y = tired ? 0 : 0.2 + Math.sin(f.time * 2.4) * 0.2;      // (low: the face stays under the HUD)
    if (tired) f.body.rotation.set(0.12, 0, Math.sin(f.time * 3) * 0.18);
  },
};

// ---------- 5) PAZARCI DAYI: a walking market stall; his own awning throws you onto him ----------
const pazar = {
  pack: 'bossesa', counter: 'bounce', ball: 'pazar_melon', low: 'pazar_crates', hint: 'YORULDU: TENTEYE BAS!', starH: 7.6,
  phases: [['B', 'B', 'Z', 'W', 'BB', 'Z'], ['BB', 'C', 'W', 'Z', 'C', 'BB'], ['C', 'Z', 'W', 'C', 'BB', 'W', 'C']],
  still: ['pazar_crates'],
  attack(f, code, mine, T) {
    if (code !== 'Z') return;      // two melons one after the other: step out, then step again
    const [a, c] = lanes(f, mine, 2);
    f.spawn('pazar_melon', a, 15, 15 / T); f.spawn('pazar_melon', c, 24, 15 / T);
    f.flakes(freeLane([a, c]));
    f.r.ctx.audio.whoosh?.(); haptic(f);
    return 0;
  },
  build(f) { this.pad = prop(f, 'pazar_pad'); this.ring = f.floorRing(0.65); },
  tired(f) { this.abs = ahead(f, 1.0); this.up = false; },
  clear() { if (this.pad) this.pad.visible = this.ring.visible = false; },
  hit(f, du, dt) {
    const r = f.r, b = r.b, u = LANES[f.lane], rel = this.abs - b.s;
    f.aim = u;
    this.pad.visible = rel > -6;
    this.ring.visible = !this.up && rel > 0;
    put(f, this.pad, this.abs, u, 0); put(f, this.ring, this.abs, u, 0.15);
    this.pad.scale.y = this.up ? 0.6 : 1 + 0.1 * Math.sin(f.time * 10);
    if (!this.up && rel <= 0.9 && rel > -1.2 && Math.abs(b.u - u) < 1.7 && b.h < 1.4) {
      this.up = true; b.vh = 13; r.grounded = false; r.kick += 3; r.fovPunch(6);
      r.ctx.audio.boing ? r.ctx.audio.boing() : r.ctx.audio.whoosh?.(); r.ctx.platform.haptic('medium');
    }
    if (!this.up) return false;
    f.t += dt * 1.4;      // he stumbles into the arc: the landing is on him
    return !r.grounded && f.rel < 4.5 && du < 2.4;
  },
  pose(f, tired) { f.body.position.y = 0; if (!tired && !f.shake) f.body.rotation.z = Math.sin(f.time * 7) * 0.07; },      // a waddle under the tent
};

// ---------- 6) BOCEK PEHLIVAN: the chasing boulder is his; lasso him with three rings ----------
const bocek = {
  pack: 'bossesa', counter: 'weave', ball: 'bocek_ball', low: 'bocek_weed', spikes: 'bocek_cactus', hint: 'DÜŞTÜ: 3 HALKADAN GEÇ!', starH: 6,
  phases: [['B', 'R', 'B', 'C', 'BB', 'R'], ['BB', 'C', 'W', 'R', 'C', 'BB'], ['C', 'R', 'BB', 'C', 'W', 'C', 'R']],
  dress(f, m) { if (m.userData.kind === 'bocek_ball') m.scale.setScalar(0.45); },
  build(f) {
    this.rock = new THREE.Mesh(kit('bocek_ball').geometry, f.mats.mat); this.rock.frustumCulled = false;
    const h = kit('bocek_ball').height / 2;
    this.rock.geometry.boundingBox || this.rock.geometry.computeBoundingBox();
    this.spin = new THREE.Group(); this.spin.position.y = h; this.rock.position.y = -h; this.spin.add(this.rock); f.root.add(this.spin);
    this.h = h;
    this.rings = [0, 1, 2].map(() => { const g = new THREE.Group(), m = new THREE.Mesh(f.mats.ringGeo, f.mats.ringMat); m.rotation.x = Math.PI / 2; g.add(m); g.scale.setScalar(0.55); g.visible = false; f.group.add(g); return g; });
  },
  tired(f) {
    const n = LANES.length, step = (l) => (l === 0 ? 1 : l === n - 1 ? n - 2 : l + (f.rand(2) ? 1 : -1));
    const mid = step(f.lane), first = step(mid);
    this.at = [first, mid, f.lane].map((lane, i) => ({ lane, abs: ahead(f, 0.75 + 0.55 * i), got: false }));
    this.got = 0;
  },
  clear() { this.at = null; if (this.rings) for (const g of this.rings) g.visible = false; },
  hit(f) {
    const b = f.r.b;
    let next = -1;
    for (let i = 0; i < 3; i++) {
      const g = this.rings[i], q = this.at[i], rel = q.abs - b.s;
      if (!q.got && next < 0 && rel > -0.6) next = i;
      g.visible = !q.got && rel > -2;
      if (!g.visible) continue;
      put(f, g, q.abs, LANES[q.lane], 1.3);
      g.scale.setScalar(0.55 + (i === next ? 0.07 * Math.sin(f.time * 14) : 0));
      if (rel <= 0.7 && rel > -1.5 && Math.abs(b.u - LANES[q.lane]) < 1.5 && b.h < 2.4) {
        q.got = true; this.got++; g.visible = false;
        f.r.ctx.audio.star?.(this.got); haptic(f); f.burstAt(0.5, LANES[q.lane], 1.2, 7);
        if (this.got < 3) f.say(`HALKA ${this.got}/3`, 0.8);
      }
    }
    f.aim = LANES[this.at[next < 0 ? 2 : next].lane];
    return this.got === 3 && f.rel < 5;
  },
  pose(f, tired, dt) {      // he rides the boulder; tired, it rolls off to the side and he sits in the road
    const down = tired || f.state === 'die';
    this.k = (this.k || 0) + ((down ? 1 : 0) - (this.k || 0)) * Math.min(1, dt * 6);
    f.body.position.y = 2 * this.h * 0.76 * (1 - this.k);      // (his legs straddle the rock)
    this.spin.position.x = 4.6 * this.k;
    this.spin.position.y = this.h;
    if (!down) this.spin.quaternion.premultiply(_q.setFromAxisAngle(_X, dt * (f.shake ? 14 : 5)));
    if (!down && !f.shake) f.body.rotation.z = Math.sin(f.time * 6) * 0.09;      // balancing
  },
};

// ---------- 7) MORS KAPTAN: ice organ pipes in rhythm, sliding blocks; he rears up, you slide under ----------
const mors = {
  pack: 'bossesa', counter: 'duck', ball: 'mors_cube', low: 'snowwave', spikes: 'mors_pipe', hint: 'ŞAHLANDI: AŞAĞI KAYDIR!', starH: 7.2,
  phases: [['B', 'R', 'B', 'BB', 'R', 'BB'], ['R', 'W', 'P', 'BB', 'W', 'P'], ['P', 'W', 'BB', 'P', 'W', 'P', 'BB']],
  still: ['mors_cube'],
  attack(f, code, mine, T) {
    if (code !== 'P') return;      // two rows of pipes a beat apart: the free lane steps one over
    const n = LANES.length, a = mine, c = a === 0 ? 1 : a === n - 1 ? n - 2 : a + (f.rand(2) ? 1 : -1);
    const v = Math.max(f.r.b.vs, 18), dist = v * T;
    for (let row = 0; row < 2; row++) {
      const free = row ? c : a, d = dist + row * 18;
      for (let l = 0; l < n; l++) if (l !== free) f.spawn('mors_pipe', l, d, v, { abs: f.r.b.s + d, up: T * 0.4 + row * 0.55 });
      f.flakes(free, d - 8);
    }
    f.r.ctx.audio.chime?.(); haptic(f);
    return 0.8;      // (the pipes close fast: no slow block may be laid on top of the second row)
  },
  build(f) { this.k = 0; },
  hit(f, du) { f.aim = LANES[f.lane]; return f.r.grounded && f.r.duckT > 0 && du < 1.9 && f.rel < 3; },
  pose(f, tired, dt) {      // reared up on his flippers: there is room under him
    this.k += ((tired ? 1 : 0) - this.k) * Math.min(1, dt * 5);
    const k = this.k;
    f.body.position.y = 1.9 * k;
    if (!tired) { f.body.rotation.z = Math.sin(f.time * 6) * 0.08; return; }
    f.body.rotation.set(-0.3 * k, 0, Math.sin(f.time * 4) * 0.05);
    for (let i = 0; i < 2; i++) { const l = f.limbs[i]; l.rotation.x = 0; l.position.set((i ? 1 : -1) * (1.75 - 0.2 * k), 1.7 - 0.7 * k, 0.1); l.scale.y = 1 + 0.8 * k; }      // (stretched: they still reach the road)
    f.head.rotation.x = -0.2 * k;
  },
};

export const FIGHTS = { balon, pazar, bocek, mors };
export const LOOK = {
  balon: {},
  pazar: { arm: 'pazar_arm', sx: 2.15, y: 2.7, pivot: 1.65, scale: 1.22 },
  bocek: { scale: 1.15 },
  mors: { arm: 'mors_arm', sx: 1.75, y: 1.7, pivot: 1.6, head: 'mors_head', y2: 2.55, z: 0.9, chin: 1.75, scale: 1.25 },
};
