// cigrules.js — the one rule of a ÇIĞ region (regions.js, plan P.rule / P.gust / P.ribbon): what it does to the ball and what it looks like.
// Owned by CigGame (game.rx), drawn through CigPlus' two dynamic meshes, so a rule costs no draw call of its own (the twin ball is the one extra).
// Everything is laid ahead of the ball from the plan's seed, and every rule stops before the final gate (or the PATRON): the town is untouched.
//   shade  ŞAFAK KÖYÜ: the sun melts harder, tree shadows do not melt     gust  BUZ LİMANI: 3 s side push, 2 s calm, streamers
//   awn    GECE PAZARI: rows of awnings that bounce you higher            twin  AYNA GÖLÜ: a ball at -x eats for you; double rings
//   cloud  YAYLA: a cloud tide covers one side: food x1.6, no melt        pool  TERASLAR: warm pools shrink you, speed you up and score
//   lowg   YILDIZ TEPESİ: long flights (the gravity itself is P.gravK)    ribbon (DAĞ 36): inside the aurora no melt, score x2
//   current DONMUŞ BOĞAZ: bands carry you and the food sideways; one frozen ferry     train  BOZKIR: cigtrain.js
import * as THREE from 'three';
import { CFG } from './config.js';
import { makeRng } from './rng.js';
import { planAt } from './cigplan.js';
import { CigTrain } from './cigtrain.js';
import { kit, kitMaterial } from './assets.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const HINT = {
  shade: '☀️ GÖLGEDE KAL: güneş seni eritir!', gust: '💨 RÜZGÂR: 3 saniye iter, karşı koy!', awn: '⛺ TENTEYE GEL: sıçra, hatta kal!',
  twin: '🪞 İKİZİN SENİN İÇİN YER: çift halkadan geç!', cloud: '☁️ BULUTUN İÇİ BEREKETLİ!', pool: '♨️ SICAK HAVUZ: küçül, hızlan, puan al!',
  lowg: '🌙 YERÇEKİMİ AZ: uzun uç!', current: '🌊 AKINTI: oklar seni ve yemeği sürükler!',
  ice: '⛸️ BUZ YOL: top kayar, erken dön!', mist: '🌫️ SİS: kapı etiketine bak!',
};
const NEAR_HINT = { shade: 1, pool: 1, awn: 1, twin: 1, current: 1 };   // (their line waits until the first one is in view)
let FERRY_MAT = null;
export const GUST_CALM = 2, GUST_PUSH = 3;
export const CLOUD = { low: 5, rise: 1.5, high: 4, fall: 1.5 };
const CLOUD_T = CLOUD.low + CLOUD.rise + CLOUD.high + CLOUD.fall;

let TWIN_GEO = null, TWIN_MAT = null;   // (module singletons: a retry links no program)
function twinMesh() {
  if (!TWIN_GEO) {
    TWIN_GEO = new THREE.IcosahedronGeometry(1, 2);
    const p = TWIN_GEO.attributes.position, col = new Float32Array(p.count * 3), R = makeRng(5);
    for (let i = 0; i < p.count; i += 3) {
      const k = R.next() < 0.2 ? 0.62 : R.range(0.9, 1);   // (darker clods: the roll is visible)
      for (let v = i; v < i + 3; v++) col.set([k, k * 0.82, k], v * 3);
    }
    TWIN_GEO.setAttribute('color', new THREE.BufferAttribute(col, 3));
    TWIN_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, opacity: 0.86, emissive: 0x8a2a78 });
  }
  return new THREE.Mesh(TWIN_GEO, TWIN_MAT);
}

export class CigRules {
  constructor(game) {
    const L = game.L;
    this.g = game;
    this.rule = L.rule || null;
    this.endD = L.dF - (L.boss ? 200 : 45);
    this.rng = makeRng((L.seed ^ 0x9e11a) >>> 0);
    this.items = [];   // shade patches / pools / awning stalls / double rings, in course order
    this.nextD = 170;
    this.n = 0;
    this.t = 0;
    this.pd = 0;
    this.inside = false;   // shade / cloud / ribbon / pool, for the entry cue
    this.boostT = 0;
    this.gainK = 1;
    this.combo = 0;
    this.wind = 0;   // -1 .. 1, the gust right now
    this.cloud = 0;   // 0 .. 1 height of the tide
    this.cloudSide = 1;
    this.twin = null;
    this.twinOut = 0;
    this.twinSide = 1;
    this.air = false;
    this.hinted = false;
    this.stats = { bounces: 0, twinAte: 0, rings: 0 };
    if (this.rule === 'twin') { this.twin = twinMesh(); game.plus.group.add(this.twin); }
    this.train = this.rule === 'train' ? new CigTrain(game) : null;
    // the hero of the strait: a ferry stuck in the ice beside the slope, one a mountain
    const gi = L.gates.length >> 1;   // (mid-stage: never behind a gate's wall)
    this.ferry = this.rule === 'current' ? { d: Math.round((L.gates[gi - 1].d + L.gates[gi].d) / 2), side: L.seed & 1 ? -1 : 1, state: 0, t: 0, mesh: null } : null;
    this._near2 = [];
  }

  dispose() {
    if (this.twin) { this.g.plus.group.remove(this.twin); this.twin = null; }
    if (this.ferry?.mesh) { this.g.plus.group.remove(this.ferry.mesh); this.ferry.mesh = null; }   // (kit geometry and material are shared)
    this.train?.dispose();
    this.items.length = 0;
  }

  get off() { const b = this.g.ball; return b.d > this.endD || this.g.G.state !== 'play'; }
  get speedK() { return this.boostT > 0 ? 1.25 : this.flow ? 1.08 : 1; }

  ribbonX(d) { return 0.55 * this.g.world.halfWidth(d) * Math.sin(d * 0.017 + this.t * 0.6); }
  ribbonW() { const b = this.g.ball; return clamp(1.8 * b.r, 2.5, 0.3 * this.g.world.halfWidth(b.d)); }

  // the melt rate after the rule
  melt(rate) {
    if (this.off) return rate;
    if (this.inside && (this.rule === 'shade' || this.rule === 'cloud' || this.g.L.ribbon)) return 0;
    return this.rule === 'shade' ? rate * 1.3 : rate;
  }

  // the gust moves the finger target: you hold against it
  steer(dt) {
    if (!this.g.L.gust || this.off || this.g.ball.d < 120) { this.wind = 0; return; }
    const cyc = GUST_CALM + GUST_PUSH, k = Math.floor(this.g.G.t / cyc), u = this.g.G.t - k * cyc;
    const dir = ((k + this.g.L.seed) & 1) ? 1 : -1, was = this.wind;
    this.wind = u < GUST_CALM ? 0 : dir * Math.min(1, (u - GUST_CALM) / 0.4, (cyc - u) / 0.4);
    this._warn = u > GUST_CALM - 0.7 && u < GUST_CALM ? dir : 0;
    if (!was && this.wind) { this.g._text(dir > 0 ? '💨 RÜZGÂR ➡' : '⬅ RÜZGÂR 💨', this.g.ball, '', true); this.g._h('sfx', 'whoosh'); }
    this.g.G.targetX += this.wind * clamp(0.3 * this.g.world.halfWidth(this.g.ball.d), 5, 18) * dt;
  }

  _enter(on, text) {
    if (on && !this.inside) { this.g._text(text, this.g.ball, '', true); this.g._h('haptic', 'light'); }
    this.inside = on;
  }

  _bonus(k, text, x, y, d) {
    const g = this.g;
    g.G.bonusTons += k * g.totalTons();
    g._grow(g.ball.r ** 3 * (1 + k));
    g._text(text, g.ball, 'big', true);
    g._h('sfx', 'milestone', 1);
    g._h('haptic', 'success');
    g._h('burst', x, y, d, 24, 0xffd45a, 9 + g.ball.r, 0.3 + g.ball.r * 0.06, 7);
  }

  _ground(x, d) { return this.g.world.groundY(x, d); }

  // room for a set of this length: not on a gate, nor (awnings) over a hazard that a bounce does not clear
  _free(d0, d1, hazards) {
    const L = this.g.L;
    if (L.gates.some((q) => d0 < q.d + 30 && q.d - 75 < d1)) return false;
    return !hazards || !L.items.some((p) => ((p.kind === 'obst' && (p.k === 'wall' || p.k === 'rock' || p.k === 'icicle')) || p.kind === 'fork' || p.kind === 'bridge') && d0 < p.at + 25 && p.at - 25 < d1);
  }

  _lay() {
    const g = this.g, b = g.ball, w = g.world, R = this.rng;
    while (this.nextD < Math.min(b.d + 230, this.endD - 20)) {
      const d = this.nextD, hw = w.halfWidth(d), pr = Math.max(b.r, planAt(g.L, d)), side = this.n & 1 ? 1 : -1;
      if (this.rule === 'shade') {
        const rd = 10 + 3 * pr, x = side * hw * 0.45;
        if (this._free(d - rd, d + rd)) {
          this.items.push({ d, x, rx: hw * 0.42, rd, side });
          // the trees that cast it stand at the edge
          for (let i = -1; i <= 1; i++) {
            const def = w.lib.pine;
            if (def) w.add('pine', side * (hw + 0.6 * pr), d + i * rd * 0.6, { s: clamp((1.5 + 1.1 * pr) / def.radius, 0.4, 12), decor: true });
          }
          this.n++;
        }
        this.nextD = d + rd * 2 + 24 + 3 * pr;
      } else if (this.rule === 'pool') {
        const rd = 14 + 2.5 * pr, x = side * hw * 0.48;
        if (this._free(d - rd, d + rd)) { this.items.push({ d, x, rx: hw * 0.4, rd, side }); this.n++; }
        this.nextD = d + rd * 2 + 40 + 4 * pr;
      } else if (this.rule === 'twin') {
        if (this._free(d - 10, d + 10)) { this.items.push({ d, x: hw * 0.5, ring: Math.max(2.6, 1.7 * pr), done: false }); this.n++; }
        this.nextD = d + 190;
      } else if (this.rule === 'current') {
        const v = Math.max(g.targetSpeed(), 30), rd = 1.1 * v;   // (~2 s in the water at any size)
        const x = side * hw * 0.3;
        if (this._free(d - rd * 0.4, d + rd * 0.4)) { this.items.push({ d, x, rx: hw * 0.34, rd, dir: -side }); this.n++; }
        this.nextD = d + rd * 2 + 1.3 * v;
      } else if (this.rule === 'awn') {
        if (!this._row(d, hw, pr, side)) this.nextD = d + 25;
      } else this.nextD = 1e9;
    }
  }

  // four stalls in one lane, spaced by the flight of each bounce at the speed you are rolling; the fourth breaks into a prize
  _row(d, hw, pr, side) {
    const g = this.g, v = Math.max(g.ball.speed, g.targetSpeed(), 24), grav = CFG.gravity * (g.L.gravK || 1);
    const rise = Math.max(1.7, 0.8 * pr), list = [];
    let at = d;
    for (let i = 0; i < 4; i++) {
      const vy = Math.sqrt(2 * grav * rise * [1, 1.35, 1.75, 1][i]);
      list.push({ d: at, vy, i });
      at += v * (2 * vy) / grav;
    }
    if (!this._free(d - 12, list[3].d + 8, true)) return false;
    const x = side * hw * 0.34, wid = clamp(2.6 * pr + 4, 6, hw * 0.62), h = Math.max(1.3, 0.85 * pr);
    for (const s of list) this.items.push({ ...s, x, wid, h, sq: 0, done: false, r0: pr, stall: true });
    this.n++;
    this.nextD = list[3].d + 110 + 2 * v;
    return true;
  }

  tick(dt) {
    const g = this.g, b = g.ball, G = g.G, L = g.L;
    this.t += dt;
    const pd = this.pd;
    this.pd = b.d;
    if (this.boostT > 0) this.boostT -= dt;
    this.gainK = 1;
    for (const q of this.items) if (q.sq > 0) q.sq = Math.max(0, q.sq - dt * 2.5);
    while (this.items.length && this.items[0].d < b.d - 60) this.items.shift();
    // one short line a run, when the thing it speaks of is in view (the train says its own as it arrives)
    const near = !NEAR_HINT[this.rule] || this.items.some((q) => q.d > b.d && q.d - (q.rd || 0) - b.d < 90);
    if (!this.hinted && G.t > 2.5 && near && G.state === 'play') { this.hinted = true; const h = HINT[this.rule] || (L.gust ? HINT.gust : L.ribbon ? '🌌 IŞIK ŞERİDİNDE KAL: x2!' : null); if (h) g._msg(2, h); }
    const off = this.off;
    if (!off) this._lay();
    const M = g.plus.mods;

    if (L.ribbon && !off) {
      const on = Math.abs(b.x - this.ribbonX(b.d)) < this.ribbonW() + 0.3 * b.r;
      this._enter(on, '🌌 KUTUP IŞIĞI x2');
      if (on) M.tonMul *= 2;
    }
    if (this.rule === 'shade') {
      let on = false;
      for (const q of this.items) if (((b.x - q.x) / q.rx) ** 2 + ((b.d - q.d) / q.rd) ** 2 < 1) on = true;
      this._enter(on && !off, '❄ GÖLGE: erimiyorsun');
    } else if (this.rule === 'cloud') {
      const k = Math.floor(G.t / CLOUD_T), u = G.t - k * CLOUD_T;
      this.cloudSide = ((k + L.seed) & 1) ? 1 : -1;
      const was = this._cu || 0;
      this._cu = u;
      this.cloud = off ? 0 : u < CLOUD.low ? 0 : u < CLOUD.low + CLOUD.rise ? (u - CLOUD.low) / CLOUD.rise : u < CLOUD_T - CLOUD.fall ? 1 : (CLOUD_T - u) / CLOUD.fall;
      if (!off && was < CLOUD.low && u >= CLOUD.low) { g._msg(2, this.cloudSide > 0 ? '☁️ BULUT SAĞDAN GELİYOR ➡' : '⬅ BULUT SOLDAN GELİYOR ☁️'); g._h('sfx', 'rumble'); }
      const on = this.cloud > 0.5 && b.x * this.cloudSide > 0;
      this._enter(on, '☁️ BEREKET x1,6');
      if (on) this.gainK = 1.6;
    } else if (this.rule === 'pool' && !off) {
      let on = false;
      for (const q of this.items) if (!b.airborne && ((b.x - q.x) / q.rx) ** 2 + ((b.d - q.d) / q.rd) ** 2 < 1) on = true;
      this._enter(on, '♨️ HIZ + PUAN');
      if (on) {
        this.boostT = 2.5;
        const floor = (g._next?.minR || 0) * 1.08;   // (never so small that the next gate cannot be broken)
        if (b.r > floor) b.setRadius(Math.max(floor, b.r * (1 - 0.035 * dt)));
        G.bonusTons += g.totalTons() * 0.07 * dt;
        this._steam = (this._steam || 0) - dt;
        if (this._steam <= 0) { this._steam = 0.1; g._h('burst', b.x, b.y, b.d, 3, 0xe8ffff, 3 + b.r, 0.3 + b.r * 0.08, 6); }
      }
    } else if (this.rule === 'current') { this._current(dt, off); this._ferry(dt, pd, off); }
    else if (this.train) this.train.tick(dt, off);
    else if (this.rule === 'awn') this._awnings(pd);
    else if (this.rule === 'twin') this._twin(dt, pd, off);
    else if (this.rule === 'lowg') {
      if (b.airborne) this._air = b.airTime;
      else if (this.air && this._air > 1 && !off) this._bonus(0.02, 'UZUN UÇUŞ!', b.x, b.y, b.d);
      this.air = b.airborne;
    }
  }

  _current(dt, off) {
    const g = this.g, b = g.ball, G = g.G, w = g.world;
    let on = null;
    for (const q of this.items) {
      if (!on && !off && Math.abs(b.d - q.d) < q.rd && Math.abs(b.x - q.x) < q.rx) on = q;
      if (off || q.d + q.rd < b.d || q.d - q.rd > b.d + 200) continue;
      // loose food drifts with it and piles at the downstream edge: wait for your meal
      const step = q.dir * clamp(0.3 * w.halfWidth(q.d), 5, 18) * dt;
      w.query(q.x, clamp(b.d + 90, q.d - q.rd, q.d + q.rd), 100, this._near2);
      for (const p of this._near2) {
        if (!p.m || p.decor || p.statue || p.throne || p.domino || p.twn || p.enemy || p.r > 1.5 * b.r) continue;   // shortcut: still props only (not the rolling hazards); add movers when a mountain needs them
        if (Math.abs(p.d - q.d) > q.rd || Math.abs(p.x - q.x) > q.rx) continue;
        p.x = clamp(p.x + step, q.x - q.rx, q.x + q.rx);
        p.m[12] = p.x;
        p.m[13] = p.y = w.footY(p) - 0.05;
      }
    }
    this._enter(!!on, '🌊 AKINTIDASIN');
    if (on) {
      G.targetX += on.dir * clamp(0.3 * w.halfWidth(b.d), 5, 18) * dt;
      this.flow = on.dir * b.vx > 0;   // steering with the flow: a little faster
    } else this.flow = false;
  }

  // break the ice around it while big: it floats and sails beside you; small: a salute as you pass
  _ferry(dt, pd, off) {
    const g = this.g, b = g.ball, w = g.world, F = this.ferry;
    if (F.state === 2) { F.t -= dt; F.d += b.speed * 0.92 * dt; if (F.t <= 0 || off) F.state = 3; return; }
    if (F.state || off) return;
    if (F.d - b.d < 160 && !F.warned) { F.warned = true; g._msg(2, '⛴️ VAPUR BUZA SIKIŞMIŞ: halkadan geç!'); }
    if (!(pd < F.d && b.d >= F.d)) return;
    const { x, R } = this._hole();
    if (Math.abs(b.x - x) > R + 0.6 * b.r) { F.state = 1; return; }
    g._h('sfx', 'rumble');
    if (b.r >= 1.1 * planAt(g.L, F.d)) {
      F.state = 2; F.t = 7;
      this._bonus(0.05, 'BUZ KIRILDI! VAPUR YÜZÜYOR', x, this._ground(x, F.d) + 1, F.d);
      g._h('flash', 'gold');
    } else {
      F.state = 1;
      this._bonus(0.015, 'VAPUR SELAMI!', x, this._ground(x, F.d) + 1, F.d);
    }
  }

  // the crack ring beside the stuck ferry: inside the narrow portrait view, whatever the slope's width
  _hole() {
    const F = this.ferry, pr = planAt(this.g.L, F.d), hw = this.g.world.halfWidth(F.d);
    return { x: F.side * Math.min(0.55 * hw, 0.9 * pr), R: Math.min(0.4 * hw, pr) };
  }

  _drawFerry(Gl, TP) {
    const g = this.g, b = g.ball, w = g.world, F = this.ferry, t = this.t;
    if (!F.mesh) {
      const def = kit('ferry_ice');
      if (!def?.geometry) return;
      F.mesh = new THREE.Mesh(def.geometry, FERRY_MAT ||= kitMaterial({ glow: 0.5 }));
      g.plus.group.add(F.mesh);
    }
    const s = clamp(0.2 * planAt(g.L, F.d), 0.8, 8), hole = this._hole(), x = F.side * Math.min(w.halfWidth(F.d) + 3.2 * s, Math.abs(hole.x) + 0.5 * hole.R + 4.6 * s);
    const afloat = F.state === 2 || F.state === 3, gone = F.d < b.d - 40 - 20 * s || F.d > b.d + 500 || (F.state === 3 && F.t > -1 && F.d < b.d + 10);
    F.mesh.visible = !gone;
    if (gone) return;
    F.mesh.position.set(x, this._ground(x, F.d) - (afloat ? 0.5 : 0.1) * s + (afloat ? 0.3 * s * Math.sin(t * 2.5) : 0), -F.d);
    F.mesh.rotation.set(0, Math.PI - F.side * 0.35, F.side * (afloat ? 0.03 * Math.sin(t * 2) : 0.16));   // (stuck: it leans in the ice)
    F.mesh.scale.setScalar(s);
    if (!F.state) {   // the crack ring on the track: the place to roll through
      const { x: rx, R } = hole, pu = 1 + 0.08 * Math.sin(t * 6), big = b.r >= 1.1 * planAt(g.L, F.d);
      for (const k of [1, 0.8, 0.62]) Gl.emit(TP.ring, rx, this._ground(rx, F.d) + 0.3, -F.d, 0, R * k * pu, R * k * pu, R * k, Math.PI / 2, 0, big ? 0.2 : 1, big ? 1 : 0.62, big ? 0.45 : 0.12, 1);
    }
  }

  _awnings(pd) {
    const g = this.g, b = g.ball;
    for (const s of this.items) {
      if (!s.stall || s.done || !(pd < s.d && b.d >= s.d)) continue;
      if (Math.abs(b.x - s.x) > s.wid / 2 + 0.3 * b.r) { if (this.combo) g._text('TENTE KAÇTI', b, 'bad', true); this.combo = 0; continue; }
      s.done = true;
      s.sq = 1;
      const y = this._ground(s.x, s.d) + s.h;
      if (b.r > 1.6 * s.r0) {   // a giant does not bounce: it eats the stall
        this.combo = 0;
        s.gone = true;
        this._bonus(0.012, 'TEZGÂH YUTULDU!', s.x, y, s.d);
        continue;
      }
      this.combo = s.i === 0 ? 1 : this.combo + 1;
      this.stats.bounces++;
      b.airborne = true; b.airTime = 0; b.vy = s.vy;
      b.squash(0.25);
      g._h('sfx', 'pop', 1, 6 + 5 * this.combo);
      g._h('haptic', 'medium');
      g._h('burst', s.x, y, s.d, 14, 0xffd45a, 6 + b.r, 0.2 + b.r * 0.05, 6);
      if (s.i === 3) { s.gone = true; this._bonus(this.combo >= 4 ? 0.06 : 0.02, this.combo >= 4 ? 'DÖRTLÜ SIÇRAMA!' : 'ÖDÜL TEZGÂHI!', s.x, y, s.d); this.combo = 0; }
      else g._text('ZIP x' + this.combo, b, '', true);
    }
  }

  _twin(dt, pd, off) {
    const g = this.g, b = g.ball, w = g.world, tw = this.twin;
    this.twinOut = Math.max(0, this.twinOut - dt);
    // the mirror of you, never closer to the middle than 1.5 balls: there is always a second ball to watch
    if (b.x > 0.3 * b.r) this.twinSide = -1; else if (b.x < -0.3 * b.r) this.twinSide = 1;
    const want = this.twinSide * Math.max(Math.abs(b.x), 1.5 * b.r);
    this.tx = this.tx === undefined ? want : this.tx + (want - this.tx) * Math.min(1, 7 * dt);
    const x = this.tx;
    const show = !off && this.twinOut <= 0;
    tw.visible = show;
    for (const q of this.items) {
      if (q.done || !(pd < q.d && b.d >= q.d)) continue;
      q.done = true;
      if (this.twinOut <= 0 && Math.abs(Math.abs(b.x) - q.x) < q.ring) { this.stats.rings++; this._bonus(0.04, 'ÇİFT KAPI!', b.x, b.y, b.d); }
    }
    if (!show) return;
    const y = b.y - w.groundY(b.x, b.d) + w.groundY(x, b.d);
    tw.position.set(this.twinSide * Math.max(Math.abs(b.x), 2.4 * b.r - Math.abs(b.x)), y, -b.d);   // (drawn at least 2.4 radii from you, so it never covers you; it eats where it did)
    tw.scale.setScalar(b.r * (b.visK || 1));
    tw.rotation.x -= (b.speed * dt) / Math.max(0.5, b.r);
    // a wall, a rock or a thing too big for you bursts only the twin
    let hit = null;
    for (const o of g.plus.obs.list) {
      if (o.gone || !o.sh || Math.abs(o.d - b.d) > (o.th || o.rd || o.pr) + b.r + 2) continue;
      for (const s of o.sh) if (Math.abs(x - s.x) < s.rx + 0.5 * b.r && Math.abs(b.d - s.d) < s.rd + 0.5 * b.r) hit = o;
    }
    const near = this._near || (this._near = []);
    w.query(x, b.d, b.r * 1.5 + 2, near);
    let took = 0;
    for (const p of near) {
      if (!p.alive || p.enemy || p.decor || p.statue || p.domino || p.throne) continue;
      const dx = p.x - x, dd = p.d - b.d, dist = Math.hypot(dx, dd);
      if (dist > b.r * 1.25 + p.r * CFG.contactK) continue;
      if (p.crate) { g._breakCrate(p, dx, dd, dist); continue; }
      if (g._edible(p)) {
        if (took >= 2 || g.pullBudget <= 0) continue;
        g._startPull(p, dist, b.r * 1.5);   // (it streams across the lake to you)
        took++;
        this.stats.twinAte++;
      } else if (p.r > b.r * 1.4 && dist < b.r * 0.7 + p.r * CFG.contactK) hit = p;
    }
    if (hit) {
      this.twinOut = 5;
      tw.visible = false;
      g._text('İKİZ DAĞILDI!', b, 'bad', true);
      g._h('sfx', 'pop', 1, 1);
      g._h('burst', x, y, b.d, 30, 0xffc8ee, 9 + b.r, 0.3 + b.r * 0.1, 8);
    }
  }

  // ---------------------------------------------------------------- drawing (into CigPlus' meshes: S solid, Gl translucent)
  draw(S, Gl, TP) {
    const g = this.g, b = g.ball, w = g.world, t = this.t, L = g.L;
    if (this.train?.group) this.train.group.visible = g.G.state === 'play';
    if (g.G.state !== 'play') { if (this.twin) this.twin.visible = false; return; }
    const lo = b.d - 30, hi = b.d + 230, tilt = (x, d) => g.plus._tilt(x, d);
    const flat = (M, x, d, up, sx, sz, r, gr, bl, a) => M.emit(TP.disc, x, this._ground(x, d) + up, -d, 0, sx, 1, sz, tilt(x, d), 0, r, gr, bl, a);
    const box = (x, y, d, sx, sy, sz, r, gr, bl) => S.emit(TP.cube, x, y, -d, 0, sx, sy, sz, 0, 0, r, gr, bl, 1);
    this.train?.draw(S, Gl, TP, t);
    if (this.ferry) this._drawFerry(Gl, TP);
    for (const q of this.items) {
      if (q.d + (q.rd || 0) < lo || q.d - (q.rd || 0) > hi) continue;
      if (this.rule === 'current') {
        const step = clamp(5 + 2.2 * b.r, 9, 42), arm = 0.28 * step, hwq = q.rx;
        for (let d = Math.max(q.d - q.rd, Math.floor(lo / step) * step); d < Math.min(q.d + q.rd, hi); d += step) {
          Gl.emit(TP.lane, q.x, this._ground(q.x, d + step / 2) + 0.12, -(d + step / 2), 0, hwq * 2, 1, step, tilt(q.x, d), 0, 0.04, 0.3, 0.62, 0.34);   // dark open water under thin ice
          for (let i = 0; i < 3; i++) {   // chevrons that run the way it pushes
            const u = (((i / 3 + q.dir * t * 0.35) % 1) + 1) % 1, x = q.x + (u - 0.5) * 2 * hwq * 0.85, a = 0.95 * Math.sin(Math.PI * u);
            for (const s of [-1, 1]) Gl.emit(TP.lane, x - q.dir * arm * 0.32, this._ground(x, d) + 0.22, -(d + s * arm * 0.34), s * q.dir * 0.75, arm, 1, arm * 0.26, 0, 0, 0.75, 0.97, 1, a);
          }
        }
        for (const s of [-1, 1]) for (let d = Math.max(q.d - q.rd, Math.floor(lo / step) * step); d < Math.min(q.d + q.rd, hi); d += step) {   // broken-ice edges
          Gl.emit(TP.lane, q.x + s * hwq, this._ground(q.x + s * hwq, d + step / 2) + 0.2, -(d + step / 2), 0, 0.25 + 0.12 * b.r, 1, step * 0.8, tilt(q.x + s * hwq, d), 0, 1, 1, 1, 0.85);
        }
      } else if (this.rule === 'shade') {
        flat(Gl, q.x, q.d, 0.14, q.rx, q.rd, 0.13, 0.2, 0.55, 0.5);
        flat(Gl, q.x + q.side * q.rx * 0.5, q.d, 0.17, q.rx * 0.7, q.rd * 0.7, 0.12, 0.18, 0.52, 0.3);
      } else if (this.rule === 'pool') {
        flat(Gl, q.x, q.d, 0.12, q.rx * 1.14, q.rd * 1.1, 1, 0.9, 0.72, 0.95);   // travertine lip
        flat(Gl, q.x, q.d, 0.2, q.rx, q.rd, 0.02, 0.62, 0.72, 0.92);
        const ring = (t * 0.4 + q.d * 0.01) % 1;
        flat(Gl, q.x, q.d, 0.24, q.rx * ring, q.rd * ring, 0.6, 1, 0.98, 0.4 * (1 - ring));
        for (let i = 0; i < 5; i++) {
          const f = (t * 0.35 + i * 0.21 + q.d * 0.013) % 1, sx = q.x + Math.sin(i * 2.4 + q.d) * q.rx * 0.6, sd = q.d + Math.cos(i * 1.7 + q.d) * q.rd * 0.6;
          const s = q.rx * 0.08 * (0.5 + f);
          Gl.emit(TP.sphere, sx, this._ground(sx, sd) + 0.5 + f * (1 + b.r), -sd, 0, s, s, s, 0, 0, 1, 1, 1, 3 * (1 - f));
        }
      } else if (this.rule === 'twin') {
        for (const s of [-1, 1]) {
          const x = s * q.x, y = this._ground(x, q.d) + q.ring * 0.75, a = q.done ? 0.25 : 1;
          S.emit(TP.ringS, x, y, -q.d, 0, q.ring, q.ring, q.ring * 2.4, 0, 0, 1, 0.42, 0.8, 1);
          Gl.emit(TP.ring, x, y, -q.d, 0, q.ring * 1.08, q.ring * 1.08, q.ring, 0, t * 2 * s, 1, 0.75, 0.95, a);
          flat(Gl, x, q.d, 0.2, q.ring, q.ring * 0.4, 1, 0.45, 0.8, 0.45 * a);
        }
      } else if (q.stall && !q.gone) {
        const y0 = this._ground(q.x, q.d), sq = 1 - 0.45 * Math.sin(Math.PI * q.sq), H = q.h * sq, W = q.wid, D = W * 0.55;
        for (let i = 0; i < 6; i++) {   // striped canopy: red / cream, sagging when you land
          const x = q.x - W / 2 + (i + 0.5) * W / 6, c = i & 1 ? [1, 0.93, 0.76] : q.i === 3 ? [1, 0.72, 0.1] : [0.9, 0.12, 0.2];
          box(x, y0 + H, q.d, W / 6 * 1.01, 0.12 * q.h + 0.1, D, c[0], c[1], c[2]);
          box(x, y0 + H - 0.16 * q.h, q.d - D / 2, W / 6 * 0.8, 0.22 * q.h, 0.15, c[0], c[1], c[2]);
        }
        for (const s of [-1, 1]) {
          box(q.x + s * W * 0.48, y0 + H / 2, q.d - D * 0.44, 0.06 * W, H, 0.06 * W, 0.45, 0.27, 0.16);
          const ly = y0 + H + 0.5 * q.h + 0.12 * Math.sin(t * 3 + q.d + s);
          box(q.x + s * W * 0.52, (y0 + ly) / 2 + H / 2, q.d, 0.03 * W, Math.max(0.1, ly - y0 - H), 0.03 * W, 0.3, 0.2, 0.2);
          S.emit(TP.shot, q.x + s * W * 0.52, ly, -q.d, 0, 0.07 * W, 0.09 * W, 0.07 * W, 0, 0, 1.6, 0.8, 0.2, 1);
          Gl.emit(TP.sphere, q.x + s * W * 0.52, ly, -q.d, 0, 0.13 * W, 0.13 * W, 0.13 * W, 0, 0, 1, 0.66, 0.2, 2.2);
        }
        flat(Gl, q.x, q.d, 0.12, W * 0.62, D * 0.75, 1, 0.62, 0.2, 0.38);   // warm light pool
        if (q.i === 0) for (let i = 1; i <= 4; i++) {   // arrows lead into the first one
          const d = q.d - D / 2 - i * (3 + b.r);
          Gl.emit(TP.strip, q.x, this._ground(q.x, d) + 0.2, -d, 0, W * 0.4, 1, 2 + b.r * 0.6, tilt(q.x, d), 0, 1, 0.55, 0.15, 0.5 + 0.4 * Math.sin(t * 8 + i));
        }
      }
    }
    if (this.rule === 'twin' && b.d < this.endD) {   // the mirror line
      for (let d = Math.floor(lo / 14) * 14; d < hi; d += 14) flat(Gl, 0, d, 0.1, 0.25 + b.r * 0.04, 4, 0.75, 0.3, 0.7, 0.55);
    }
    if (this.rule === 'pool') for (const q of L.terrain) {   // the lip of each terrace: a cream rim with drips
      if (!q.lip || q.d0 < lo || q.d0 > hi) continue;
      const hw = w.halfWidth(q.d0), y = this._ground(0, q.d0);
      box(0, y, q.d0, hw * 2, 0.5 + q.h * 0.06, 1.2 + q.h * 0.1, 1.05, 0.96, 0.82);
      flat(Gl, 0, q.d0 + 0.9 + q.h * 0.2, 0.1, hw, 0.6 + q.h * 0.12, 0.55, 0.45, 0.36, 0.45);
      for (let i = 0; i < 14; i++) { const x = -hw + (i + 0.5 + 0.3 * Math.sin(i * 7 + q.d0)) * hw / 7; box(x, y - q.h * 0.25, q.d0 + 0.7, hw / 30, q.h * (0.3 + 0.25 * ((i * 5) % 3) / 2), 0.3, 1, 0.82, 0.66); }
    }
    if (this.cloud > 0.01) {   // the tide: a lilac sheet over one half with a ridge of puffs on its edge (translucent: hazards stay readable)
      const s = this.cloudSide, k = this.cloud, h = (0.4 * b.r + 0.5) * k, pr = Math.max(1, 0.6 * b.r);
      for (let d = Math.floor(lo / 11) * 11; d < Math.min(hi - 70, this.endD); d += 11) {
        const hw = w.halfWidth(d), bob = Math.sin(d * 0.3 + t * 1.6);
        flat(Gl, s * hw * 0.52, d, h * 0.5, hw * 0.52, 8.5, 0.46, 0.5, 0.92, 0.42 * k);
        for (const [x, q, a] of [[s * (0.8 * pr + 0.4 * bob), 1, 0.8], [s * hw * (0.6 + 0.2 * bob), 1.5, 0.55]]) {
          const r = pr * q * (1.3 + 0.35 * Math.sin(d * 0.7 + q)) * k;
          Gl.emit(TP.sphere, x, this._ground(x, d) + 0.5 * r, -d, 0, r * 1.3, r * 0.75, r * 1.5, 0, 0, 0.82, 0.8, 1, a * 3.4);   // (the sphere template is 0.22 alpha)
        }
      }
    }
    if (L.ribbon) {
      const wd = this.ribbonW();
      for (let d = Math.floor(lo / 5) * 5; d < Math.min(hi, this.endD); d += 5) {
        const x = this.ribbonX(d), k = 0.5 + 0.5 * Math.sin(d * 0.09 - t * 4), yaw = Math.atan((this.ribbonX(d + 2.5) - this.ribbonX(d - 2.5)) / 5);
        for (const [sc, a] of [[1, 0.34], [0.45, 0.5]]) Gl.emit(TP.lane, x, this._ground(x, d) + 0.16, -d, -yaw, wd * 2 * sc, 1, 5.4, tilt(x, d), 0, 0.1 + 0.5 * k * (1 - sc), 0.95 - 0.35 * k, 0.55 + 0.4 * k, a);
      }
    }
    if (this.wind || this._warn) {   // streamers run across the slope the way the wind pushes (faint just before)
      const dir = Math.sign(this.wind) || this._warn, a = this.wind ? 0.85 * Math.abs(this.wind) : 0.35, sc = Math.max(1, 0.45 * b.r), hw = w.halfWidth(b.d);
      for (let i = 0; i < 22; i++) {
        const d = b.d + 2 + ((i * 17.3) % 70) * sc * 0.6, u = ((i * 0.381 + dir * t * (0.55 + (i % 3) * 0.1)) % 1 + 1) % 1, x = (u * 2 - 1) * hw;
        Gl.emit(TP.lane, x, this._ground(x, d) + (0.5 + (i % 4) * 0.55) * sc, -d, 0, (6 + (i % 5)) * sc, 1, 0.5 * sc, 0, 0.08 * dir, 0.22, 0.45, 0.95, a * Math.sin(Math.PI * u));
      }
    }
  }
}
