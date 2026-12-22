// cigtrain.js — BOZKIR EKSPRESİ (DAĞ 56-60): a train runs beside you and you eat it wagon by wagon, from the tail to the engine.
// Owned by CigRules (rule 'train'). One state object; one InstancedMesh a model (kit_regions / kit_cast, shared geometry and material).
import * as THREE from 'three';
import { kit, kitMaterial } from './assets.js';
import { planAt } from './cigplan.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// wagons from the tail to the engine; the finale (DAĞ 60) is two longer
const CARS = ['coal', 'passenger', 'gifts', 'wood', 'passenger', 'tank', 'coal', 'gifts'];
const CARS_END = ['coal', 'passenger', 'gifts', 'wood', 'tank', 'passenger', 'coal', 'wood', 'passenger', 'gifts'];
const MODEL = { coal: 'wagon_coal', passenger: 'wagon_passenger', gifts: 'wagon_gifts', wood: 'wagon_wood', tank: 'wagon_tank', loco: 'train_loco', rail: 'rail_section' };
const BOX = { coal: [0.16, 0.16, 0.2], passenger: [0.75, 0.12, 0.14], gifts: [0.9, 0.35, 0.55], wood: [0.5, 0.3, 0.14], tank: [0.4, 0.5, 0.62], loco: [0.12, 0.3, 0.42] };   // (stand-ins until the kits land)
const CARGO = { coal: 'KÖMÜR: HIZ!', passenger: 'YATAKLI VAGON: KALKAN!', gifts: 'HEDİYE VAGONU: BOL KAR!', wood: 'ODUN: KOMBO!', tank: 'SARNIÇ: eridin ama DEV PUAN!' };
const PITCH = 4.1;   // metres of track a wagon takes at scale 1
const RAILS = 14;

let MAT = null;
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _c = new THREE.Color();

export class CigTrain {
  constructor(game) {
    const L = game.L;
    this.g = game;
    this.finale = L.n === 60;
    this.cars = (this.finale ? CARS_END : CARS).concat('loco');
    this.side = L.seed & 1 ? 1 : -1;
    this.from = (this.finale ? 0.22 : 0.3) * L.dF;
    this.d = 0;      // rear end of wagon 0 (wagon i stands at d + i * pitch)
    this.k = 0;      // the next wagon to eat
    this.on = false;
    this.done = false;
    this.bumpT = 0;
    this.fold = 0;   // 1 .. 0 while the last bite folds into the ball
    this.foldX = 0; this.foldI = 0; this.foldS = 1;
    this.catchUp = false;
    this.meshes = null;
    this.group = null;
  }

  get n() { return this.cars.length; }
  scaleAt(d) { return clamp(1.05 * planAt(this.g.L, d), 1.2, 42); }
  // beside you, never out of the narrow portrait view: the slope can be many balls wide
  xAt(d, s) { return this.side * Math.max(0, Math.min(this.g.world.halfWidth(d) - 1.3 * s, 0.6 * planAt(this.g.L, d) + 1.1 * s)); }
  need(k, d) { return planAt(this.g.L, d) * (0.85 + 0.03 * Math.min(k, 8)); }

  dispose() {
    if (this.group) { this.g.plus.group.remove(this.group); for (const m of Object.values(this.meshes)) m.dispose(); }   // (the geometry and the material are shared)
    this.group = this.meshes = null;
  }

  tick(dt, off) {
    const g = this.g, b = g.ball, G = g.G;
    this.bumpT -= dt;
    if (this.fold > 0) this.fold = Math.max(0, this.fold - dt * 3);
    if (off || this.done) { this.on = false; return; }   // shortcut: past the last gate the train is just gone, give it a siding if players miss it
    if (!this.on) {
      if (b.d < this.from) return;
      this.on = true;
      this.d = b.d + 40 + 4 * b.r;
      g._msg(3, '🚂 EKSPRES! SON VAGONDAN BAŞLA, LOKOMOTİFE KADAR YE!');
      g._h('sfx', 'rumble');
      g._h('haptic', 'warning');
    }
    const s = this.scaleAt(this.d), pitch = PITCH * s;
    let rear = this.d + this.k * pitch;
    // it never stops, but it is always there to be hunted: slower when you are far behind, it pulls ahead again when you have passed its tail
    const gap = rear - b.d;
    if (gap < -pitch - b.r) this.catchUp = true; else if (gap > 6 + b.r) this.catchUp = false;
    let v = 0.97 * g.targetSpeed(planAt(g.L, b.d), true);
    if (this.catchUp) v = Math.max(v, 1.3 * b.speed);
    else if (gap > 10 + 2 * b.r) v = Math.min(v, 0.55 * b.speed);   // (a wagon every 2-3 s for a hunter)
    this.d += v * dt;
    rear = this.d + this.k * pitch;

    const x = this.xAt(rear, s), half = 1.1 * s;
    const dx = b.x - x;
    if (Math.abs(dx) > half + 0.6 * b.r || G.state !== 'play') return;
    const front = this.d + this.n * pitch;
    if (b.d + b.r >= rear && b.d < rear + 0.6 * pitch) this._bite(rear, s, x);
    else if (b.d > rear + 0.6 * pitch && b.d < front) {   // the side of the other wagons: solid, no harm
      const edge = x - this.side * (half + 0.6 * b.r);
      if ((b.x - edge) * this.side > 0) { b.x = edge; G.targetX = this.side > 0 ? Math.min(G.targetX, edge) : Math.max(G.targetX, edge); }
    }
  }

  _bite(rear, s, x) {
    const g = this.g, b = g.ball, G = g.G, k = this.k, car = this.cars[k], need = this.need(k, rear);
    const y = g.world.groundY(x, rear) + 1.6 * s;
    if (b.r < need) {   // too early: a bump, half a second slower, no snow lost
      if (this.bumpT > 0) return;
      this.bumpT = 1.6;
      b.speed *= 0.6; G.gateSlow = 0.5; b.squash(0.2);
      G.targetX = x - this.side * (1.1 * s + 2 * b.r);
      g._msg(2, '🚂 BÜYÜ! Bu vagon için ⚪ ' + Math.round(2 * need) + ' m gerek');
      g._h('sfx', 'crash', 0.5); g._h('haptic', 'medium');
      return;
    }
    this.k++;
    this.fold = 1; this.foldI = k; this.foldX = x; this.foldS = s;
    const tons = g.totalTons(), loco = car === 'loco';
    g._grow(b.r ** 3 * 1.04);
    G.bonusTons += tons * (car === 'gifts' ? 0.08 : car === 'tank' ? 0.2 : 0.03);
    b.punch(0.16);
    g._h('hitStop', loco ? 0.2 : 0.05);
    g._h('sfx', 'milestone', 1);
    g._h('haptic', loco ? 'success' : 'heavy');
    g._h('burst', x, y, rear, loco ? 60 : 24, car === 'coal' ? 0x555a66 : car === 'gifts' ? 0xff6f9a : car === 'wood' ? 0xc98a4a : 0xffd45a, 9 + b.r, 0.3 + b.r * 0.07, loco ? 10 : 7);
    if (loco) {
      this.done = true;
      g.stats.express = 1;
      G.bonusTons += tons * 0.3;
      G.shake += 1;
      g._h('flash', 'gold');
      g._h('burst', b.x, b.y + 2 * b.r, b.d + 2 * b.r, 60, 0x5ee0ff, 12 + b.r, 0.4 + b.r * 0.08, 10);
      g._h('burst', b.x, b.y + 2 * b.r, b.d + 4 * b.r, 60, 0xff5ea8, 12 + b.r, 0.4 + b.r * 0.08, 10);
      g._msg(4, this.finale ? '🏆 EKSPRES KIRILDI! SIRADAĞLAR SENİN!' : '🏆 EKSPRES KIRILDI!');
      return;
    }
    if (car === 'coal') g.rx.boostT = 3;
    else if (car === 'passenger') g.plus._activate('shield');
    else if (car === 'wood') { G.combo += 10; G.comboT = 3; g._comboUi(G.combo); }
    else if (car === 'tank') b.setRadius(Math.max((g._next?.minR || 0) * 1.08, b.r * 0.98));
    g._msg(2, k + 1 + '/' + this.n + ' · ' + CARGO[car]);
  }

  _build() {
    const keys = [...new Set(this.cars), 'rail'];
    if (keys.some((k) => !kit(MODEL[k])?.geometry)) return false;   // (a pack may land after the mountain is built: boxes until then)
    MAT ||= kitMaterial({ glow: 0.45 });
    this.group = new THREE.Group();
    this.meshes = {};
    for (const k of keys) {
      const m = new THREE.InstancedMesh(kit(MODEL[k]).geometry, MAT, k === 'rail' ? RAILS : this.n);
      m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count * 3).fill(1), 3);
      m.frustumCulled = false; m.count = 0;
      this.meshes[k] = m;
      this.group.add(m);
    }
    this.g.plus.group.add(this.group);
    return true;
  }

  _put(key, x, y, d, pitch, sx, sy, sz, r = 1, gr = 1, bl = 1) {
    const m = this.meshes[key], i = m.count++;
    m.setMatrixAt(i, _m.compose(_p.set(x, y, -d), _q.setFromEuler(_e.set(-pitch, Math.PI, 0)), _s.set(sx, sy, sz)));
    m.setColorAt(i, _c.setRGB(r, gr, bl));
  }

  draw(S, Gl, TP, t) {
    const g = this.g, b = g.ball, w = g.world;
    const have = this.meshes || this._build();
    if (have) for (const k in this.meshes) this.meshes[k].count = 0;
    const gold = this.finale ? [1.7, 1.25, 0.35] : [1, 1, 1];
    const slope = (x, d, len) => Math.atan((w.groundY(x, d + len / 2) - w.groundY(x, d - len / 2)) / len);
    if (this.done) {   // the trophy: the engine rides on your ball until the finish
      const s = 0.55 * b.r, y = b.y + 0.9 * b.r;
      if (have) this._put('loco', b.x, y, b.d, 0.1 * Math.sin(t * 9), s, s, s, ...gold);
    }
    if (this.on) {
      const s = this.scaleAt(this.d), pitch = PITCH * s;
      for (let i = this.k; i < this.n; i++) {
        const car = this.cars[i], d = this.d + (i + 0.5) * pitch;
        if (d < b.d - 60 - 4 * pitch || d > b.d + 700) continue;
        const x = this.xAt(d, s), y = w.groundY(x, d) + 0.25 * s, hop = 0.03 * s * Math.abs(Math.sin(t * 11 + i * 1.7));
        if (have) this._put(car, x, y + hop, d, slope(x, d, pitch), s, s, s, ...(car === 'loco' ? gold : [1, 1, 1]));
        else S.emit(TP.cube, x, y + 1.4 * s, -d, 0, 2.2 * s, 2.4 * s, 3.7 * s, 0, 0, ...BOX[car], 1);
        if (car === 'loco') for (let j = 0; j < 7; j++) {   // the smoke scarf
          const f = (t * 0.8 + j / 7) % 1, rr = s * (0.18 + 0.65 * f);
          Gl.emit(TP.sphere, x, y + s * (3 + 2.5 * f), -(d + s - f * pitch * 1.8), 0, rr, rr, rr, 0, 0, 0.9, 0.92, 1, 3.6 * (1 - f));
        }
      }
      // the wagon to eat: a ring on the ground and an arrow above it, green when you are big enough, red when not
      const d = this.d + this.k * pitch, x = this.xAt(d, s), y = w.groundY(x, d), ok = b.r >= this.need(this.k, d);
      const col = ok ? [0.2, 1, 0.45] : [1, 0.28, 0.2], pu = 1 + 0.12 * Math.sin(t * 9);
      Gl.emit(TP.ring, x, y + 0.3, -(d + pitch * 0.2), 0, 1.6 * s * pu, 1.6 * s * pu, 1.6 * s, Math.PI / 2, 0, col[0], col[1], col[2], 1);
      S.emit(TP.cube, x, y + s * (4.6 + 0.3 * Math.sin(t * 7)), -(d + pitch * 0.4), t * 3, 0.55 * s, 0.55 * s, 0.55 * s, 0.6, 0.6, col[0], col[1], col[2], 1);
      // the rail bed under it
      const rs = s, len = 6 * rs, i0 = Math.floor((b.d - 30) / len);
      for (let i = i0; have && i < i0 + RAILS; i++) {
        const rd = (i + 0.5) * len, rx = this.xAt(rd, s);
        this._put('rail', rx, w.groundY(rx, rd) + 0.02, rd, slope(rx, rd, len), 1.15 * rs, 0.7 * rs, rs * 1.02);
      }
    }
    if (this.fold > 0) {   // the eaten wagon folds into the ball
      const u = this.fold, car = this.cars[this.foldI], s = this.foldS * u;
      if (have) this._put(car, b.x + (this.foldX - b.x) * u, b.y - b.r * (1 - u), b.d + 2 * this.foldS * u, 0.8 * (1 - u), s, s * u, s);
    }
    if (have) for (const k in this.meshes) { const m = this.meshes[k]; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  }
}
