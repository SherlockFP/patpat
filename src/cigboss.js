// cigboss.js — PATRON KAVGASI (lazy: cigplus loadCigExtras). From dF - 230 the boss runs ahead of the ball and attacks, stops at its own spot
// (enemy.homeD) and the size rule decides as always. It fills plus.bossFx (drawn by CigPlus._drawBoss). Every attack shows for >= WARN s;
// a hit takes HIT of the ball, at most MAX_HITS a fight, none in the last 1.2 s before contact.
import * as THREE from 'three';
import { keyText } from './i18n.js';

export const WARN = 1.15, HIT = 0.08, MAX_HITS = 3;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const DUR = { balls: 3.3, flop: 2.9, laser: 5.7, crates: 1.8, shield: 6, boulders: 2.8 };
const KIND = { yeti: ['balls', 'flop'], robot: ['laser', 'crates'], golem: ['shield', 'boulders'] };
let POP_MAT = null;

// how long a fight with these phases takes (game seconds)
const span = (L) => {
  const all = L.n === 40 || L.n === 50 || L.n === 60 ? ['balls', 'laser', 'shield'] : KIND[L.bossId] || KIND.yeti;
  return L.n <= 5 ? all.slice(0, 1) : all;
};
// the distance before the finish line at which the fight must start to have its time: 230 m for a small ball, more for a fast giant
export function fightAt(game) {
  const L = game.L, T = span(L).reduce((a, k) => a + DUR[k], 1.8), r = game.ball.r;
  return Math.min(620, Math.max(230, 20 + T * 0.4 * game.targetSpeed() + 2 * r));
}

export class Fight {
  constructor(game, p) {
    const L = game.L, b = game.ball;
    this.game = game; this.p = p;
    this.phases = span(L);
    this.k = L.n >= 20 ? 1.15 : 1;   // attacks come faster
    this.i = -1; this.t = 0; this.next = 0.6; this.n = 0; this.hits = 0; this.fought = 0; this.minWarn = 1e9;
    this.lost = 0; this.gained = 0;   // shares of the ball's volume, for the check
    this.active = true; this.done = false; this.bossD = p.d;
    this.gap0 = game.wave.on ? b.d - game.wave.d : -1;   // the avalanche waits while you fight
    const T = this.phases.reduce((a, k) => a + DUR[k] / this.k, 0.6) + 1.2;
    const way = p.enemy.homeD - p.r * 0.6 - b.r - b.d;
    this.pace = clamp(way / T / Math.max(1, game.targetSpeed()), 0.3, 1);
    this.pool = Array.from({ length: 8 }, () => ({ x: 0, d: 0, r: 0, t: 0, dur: 1, s: 0, boulder: false, food: false }));
    this.ringPool = Array.from({ length: 2 }, () => ({ cx: 0, cd: 0, R: 0, a0: 0, gapA: 0, gapH: 0, gx: 0, gw: 0, t: 0, hit: false }));
    this.laser = { d: 0, g0: 0, g1: 0, on: false, gc: 0, gw: 0, vx: 0 };
    this.fx = { marks: [], rings: [], laser: null, lane: null, traps: [], shield: 0, pos: { x: 0, d: 0, r: p.r, h: p.h }, dead: false };
    game.plus.bossFx = this.fx;
    this.pop = null;
    for (const e of game.world.enemies) if (e !== p && e.alive && e.enemy.rival && e.d > b.d) game.world.kill(e);   // the stage is cleared: you fight one thing at a time
    game._msg(3, '👹 PATRON KAVGASI!');
    game._h('sfx', 'rumble'); game._h('haptic', 'warning');
  }

  // attacks over (the size check is near, or the ball lost): nothing of the fight stays on the slope
  stop() {
    const F = this.fx;
    F.marks.length = F.rings.length = 0; F.laser = null; F.shield = 0; F.dead = true;
    if (this.game.plus.bossFx === F) this.game.plus.bossFx = null;
    this.active = false; this.done = true;
  }

  dispose() {
    this.stop();
    if (this.pop) { this.game.plus.group.remove(this.pop.mesh); this.pop = null; }
  }

  _hit() {
    if (this.hits >= MAX_HITS) return;
    const b = this.game.ball, r0 = b.r;
    if (this.game._obstHit(HIT, 'boss')) { this.hits++; this.lost += 1 - (b.r / r0) ** 3; }
  }

  // snow won by reading an attack: share k of the ball's volume
  _grow(k) {
    const g = this.game, b = g.ball, r0 = b.r;
    b.setRadius(Math.min(Math.cbrt(1 + k) * r0, g.L.rCap), true); b.punch(0.08);
    this.gained += (b.r / r0) ** 3 - 1;
    g._h('sfx', 'pop', 0.6, 8); g._h('haptic', 'light');
    g._h('burst', b.x, b.y + b.r, b.d, 8, 0xffffff, 4 + b.r, 0.15 + b.r * 0.05, 5);
  }

  _mark(x, d, r, dur, boulder, food) {
    const F = this.fx;
    const m = this.pool.find((q) => !F.marks.includes(q));
    if (!m) return;
    const lim = Math.max(1, this.game.world.halfWidth(d) - r);
    m.x = clamp(x, -lim, lim); m.d = d; m.r = r; m.t = 0; m.dur = dur; m.s = r * 0.6; m.boulder = boulder; m.food = food;
    F.marks.push(m);
    this.minWarn = Math.min(this.minWarn, dur);
  }

  _attack(kind, dt) {
    const g = this.game, b = g.ball, F = this.fx, w = g.world, v = Math.max(8, b.speed), warn = WARN * 1.15 / this.k + 0.05;
    const R = Math.max(2.2, b.r * 1.15), side = b.x > 0 ? -1 : 1;
    if (kind === 'balls') {   // five snowballs: red ones fall where you are, the white ones are food
      while (this.n < 5 && this.t >= this.n * 0.45 / this.k) {
        const i = this.n++, food = i === 1 || i === 3, off = food ? side * (i === 1 ? 1 : -1) * 2.8 * R : 0;
        this._mark(b.x + off, b.d + v * warn, R, warn, false, food);
      }
    } else if (kind === 'flop') {   // two belly flops: a ring with one gap
      while (this.n < 2 && this.t >= this.n * 1.1 / this.k) {
        const r = this.ringPool[this.n], hw = w.halfWidth(b.d) - b.r;
        r.gw = Math.max(2.4 * b.r, 5); r.gx = clamp(b.x + (this.n ? -side : side) * (r.gw + 1.5 * b.r), -hw, hw);
        r.cx = this.p.x; r.t = 0; r.hit = false; r.a0 = 0;
        this.n++; F.rings.push(r); this.minWarn = Math.min(this.minWarn, warn * 1.1);
        g._h('sfx', 'rumble'); g._h('shake', 0.5);
      }
    } else if (kind === 'laser') {   // three lines, one after the other, each with a moving gap
      if (!F.laser && this.n < 3) {
        const L = this.laser, hw = w.halfWidth(b.d);
        L.d = b.d + v * warn * 1.25; L.gw = Math.max(4 * b.r, 0.4 * hw);
        L.gc = clamp(b.x + side * (L.gw / 2 + 1.2 * b.r), -hw + L.gw / 2, hw - L.gw / 2);   // (never where you already are)
        L.vx = (this.n % 2 ? 1 : -1) * hw * 0.12; L.on = false;
        F.laser = L; this.n++;
        this.minWarn = Math.min(this.minWarn, warn * 1.25);
        g._h('sfx', 'whoosh');
      }
    } else if (kind === 'crates') {   // it overheats: four crates
      if (!this.n) {
        g._msg(3, '🔥 ROBOT AŞIRI ISINDI!');
        const ct = Math.min(3.4, 0.55 * b.r) * 1.15;
        for (; this.n < 4; this.n++) {
          const d = b.d + v * (1 + 0.3 * this.n), hw = w.halfWidth(d) - ct;
          w.crateAt(clamp(b.x + (this.n % 2 ? 1 : -1) * 1.2 * b.r, -hw, hw), d, ct, 'wood', b.r);
        }
      }
    } else {   // golem: boulders that break into food; behind a shield first
      if (kind === 'shield' && !this.n) {
        F.shield = DUR.shield;
        g.chargePulse(100);
        g._msg(3, keyText('🛡 KALKAN! ↑ Kaydır: KAR DARBESİ kırar'));
      }
      const gapT = kind === 'shield' ? 1.6 : 0.7, max = kind === 'shield' ? 4 : 3;
      while (this.n < max && this.t >= this.n * gapT / this.k) {
        this._mark(b.x + (this.n % 2 ? side * 1.6 * R : 0), b.d + v * warn * 1.1, R, warn * 1.1, true, false);
        this.n++;
      }
      if (kind === 'shield' && F.shield > 0) {
        F.shield -= dt;
        if (g.pulseT > 0) {
          F.shield = 0; F.marks.length = 0; this.t = DUR.shield;
          this._grow(0.08);
          g.G.bonusTons += 0.15 * g.snowTons();
          g._msg(3, '💥 GOLEMİN KALKANI ÇATLADI!');
          g._h('sfx', 'crash', 1); g._h('hitStop', 0.1); g._h('shake', 0.8); g._h('flash', 'milestone');
          for (let k = 0; k < 10; k++) g._h('burst', this.p.x + Math.cos(k * TAU / 10) * this.p.r, this.p.y + this.p.h * 0.5, this.p.d + Math.sin(k * TAU / 10) * this.p.r, 8, 0x9fe8ff, 12, 0.3 + b.r * 0.1, 8);
        }
      }
    }
  }

  _resolve(dt) {
    const g = this.game, b = g.ball, F = this.fx, w = g.world;
    for (let i = F.marks.length - 1; i >= 0; i--) {
      const m = F.marks[i];
      if ((m.t += dt) < m.dur) continue;
      F.marks.splice(i, 1);
      const on = Math.abs(b.x - m.x) < m.r + 0.5 * b.r && Math.abs(b.d - m.d) < m.r + b.r + 0.2 * b.speed;
      const gy = w.groundY(m.x, m.d);
      g._h('burst', m.x, gy + m.s, m.d, 10, m.boulder ? 0x8fd8ff : m.food ? 0xffffff : 0xff6b4a, 8 + b.r, 0.2 + b.r * 0.08, 6);
      g._h('puff', m.x, gy + 0.3 * m.r, -m.d, 0, 2, 0, m.r * 1.2, 0.7, 0xf4f8ff, 0.6);
      if (m.food) {
        if (on) { this._grow(0.07); g.stats.eats++; }
      } else if (on) this._hit();
      else {
        g._h('sfx', 'bump', 0.3); g._h('shake', 0.2);
        if (m.boulder) for (let k = 0; k < 2; k++) w.spawnChunk(m.x + (k - 0.5) * m.r, b.d + b.speed * 0.7 + k * m.r, Math.max(0.2, 0.3 * b.r));
      }
    }
    for (let i = F.rings.length - 1; i >= 0; i--) {
      const r = F.rings[i], warn = (WARN * 1.15 / this.k + 0.05) * 1.1;
      r.t += dt;
      r.cd = this.p.d;
      const way = Math.max(1, r.cd - b.d);
      r.R = way * r.t / warn;   // its front reaches the ball after exactly `warn`, whether the boss still runs or stands
      r.gapA = Math.atan2(r.gx - r.cx, way); r.gapH = Math.atan2(r.gw / 2, way);
      if (!r.hit && r.t >= warn) { r.hit = true; if (Math.abs(b.x - r.gx) > r.gw / 2 - 0.3 * b.r) this._hit(); else this._grow(0.08); }
      if (r.t > warn + 0.25) F.rings.splice(i, 1);
    }
    const L = F.laser;
    if (L) {
      const hw = w.halfWidth(L.d);
      L.gc += L.vx * dt;
      if (Math.abs(L.gc) > hw - L.gw / 2) { L.gc = Math.sign(L.gc) * (hw - L.gw / 2); L.vx = -L.vx; }
      L.g0 = L.gc - L.gw / 2; L.g1 = L.gc + L.gw / 2;
      L.on = L.d - b.d < b.speed * 0.3;
      if (b.d >= L.d) {
        if (b.x - 0.5 * b.r < L.g0 || b.x + 0.5 * b.r > L.g1) this._hit(); else this._grow(0.06);
        F.laser = null;
      }
    }
  }

  tick(dt) {
    if (this.pop) this._popTick(dt);
    if (!this.active) return;
    const g = this.game, G = g.G, b = g.ball, p = this.p;
    if (G.state !== 'play' || p.enemy.done) { this.stop(); return; }
    const home = p.enemy.homeD, want = Math.min(home, b.d + Math.max(20 + 2.2 * b.r, 1.3 * b.speed));   // (close enough to be read on a phone, past where its shots land)
    this.bossD += (want - this.bossD) * Math.min(1, dt * 3);
    if (this.gap0 >= 0 && g.wave.on) g.wave.d = Math.min(g.wave.d, b.d - this.gap0);
    this.fx.pos.x = p.x; this.fx.pos.d = p.d;
    if (this.bossD > home - 1 && (home - p.r * 0.6 - b.d - b.r) / Math.max(1, b.speed) < 1.2) { this.stop(); return; }
    this.fought += dt;
    if (this.i < 0) {
      if ((this.next -= dt) <= 0) { this.i = 0; this.t = 0; this.n = 0; }
      return;
    }
    const kind = this.phases[this.i];
    if (kind) {
      this.t += dt;
      this._attack(kind, dt);
      if (this.t >= DUR[kind] / (kind === 'shield' ? 1 : this.k)) { this.i++; this.t = 0; this.n = 0; this.fx.shield = 0; }
    }
    this._resolve(dt);
  }

  // the bot's score for lane x (CigGame._botPlan): stay out of the red, inside the gaps, take the white ones
  lane(x) {
    if (!this.active) return 0;
    const b = this.game.ball, F = this.fx;
    let s = 0;
    for (let i = 0; i < F.marks.length; i++) {
      const m = F.marks[i];
      if (m.d < b.d - b.r) continue;
      if (Math.abs(x - m.x) < m.r + 0.9 * b.r) s += m.food ? 8 : -300;
    }
    for (let i = 0; i < F.rings.length; i++) { const r = F.rings[i]; if (!r.hit && Math.abs(x - r.gx) > 0.25 * r.gw) s -= 200 + Math.abs(x - r.gx); }
    const L = F.laser;
    if (L) {
      const gc = L.gc + L.vx * Math.max(0, L.d - b.d) / Math.max(8, b.speed), e = Math.abs(x - gc);
      if (e > L.gw / 2 - 1.2 * b.r) s -= 300 + e;
    }
    return s;
  }

  // the size check is over. won: the boss pops out of the ball again, dizzy; nobody is hurt
  result(won) {
    const g = this.game, L = g.L;
    this.stop();
    g._h('track', 'boss_fight', { n: L.n, hits: this.hits });
    if (!won) return;
    if (!this.hits && this.fought > 1) { g._msg(3, '✨ KUSURSUZ KAVGA!'); g._h('sfx', 'milestone', 3); }
    const p = this.p, D = p.def;
    if (!D.geometry) return;
    const mesh = new THREE.Mesh(D.geometry, (POP_MAT ||= new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));
    mesh.frustumCulled = false;
    mesh.visible = false;
    g.plus.group.add(mesh);
    this.pop = { mesh, t: -0.7, x: 0, d: 0, side: g.ball.x > 0 ? -1 : 1 };
  }

  _popTick(dt) {
    const g = this.game, b = g.ball, w = g.world, P = this.pop;
    if ((P.t += dt) < 0) return;
    const u = clamp(P.t / 0.9, 0, 1), size = 1.3 * b.r;   // (small beside the ball that swallowed it)
    if (!P.mesh.visible) {
      P.mesh.visible = true; P.x = b.x; P.d = b.d;
      g._msg(3, '💫 ' + this.p.enemy.name + ' SERSEMLEDİ!');
      g._h('burst', b.x, b.y + b.r, b.d, 20, 0xffd45a, 10, 0.3 + b.r * 0.05, 8); g._h('sfx', 'pop', 1, 20);
    }
    const hw = w.halfWidth(b.d) - size, x = clamp(P.x + P.side * 2.6 * b.r * u, -hw, hw), d = b.d + (2.5 * b.r) * u;
    P.mesh.position.set(x, w.groundY(x, d) + 4 * b.r * u * (1 - u), -d);
    P.mesh.rotation.set(0, u * TAU * 2, u < 1 ? 0 : 0.18 * Math.sin(P.t * 5));
    P.mesh.scale.setScalar(size / this.p.def.radius);
    this.stars = u >= 1;
  }

  // three stars circling the dizzy boss (CigPlus._draw)
  draw(S, TP, t) {
    const P = this.pop;
    if (!P || !P.mesh.visible || !this.stars) return;
    const r = P.mesh.scale.x * this.p.def.radius, y = P.mesh.position.y + P.mesh.scale.x * this.p.def.height * 1.1;
    for (let k = 0; k < 3; k++) {
      const a = t * 4 + k * TAU / 3;
      S.emit(TP.golden, P.mesh.position.x + Math.cos(a) * r * 0.8, y, P.mesh.position.z + Math.sin(a) * r * 0.8, t * 3, 0.22 * r, 0.22 * r, 0.22 * r, 0, 0, 1, 1, 1, 1);
    }
  }
}
