// bosses.js — ON PATRON (lazy chunk): the MACERA act bosses, met at level 5 (shorter, faster) and level 10 of their act.
// The boss runs ahead of the ball and attacks in waves, then tires and comes back to you: the act's counter move takes one of
// his three hearts (act 1: ram him, act 2: stomp him, act 3: ground pound). Three hits on the ball end the run.
// The runner stays the owner of the ball: it calls tick() / stats() / dispose(). Positions are relative to the ball (rel = metres ahead).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LANES } from './track.js';
import { kit, kitMaterial, loadKit } from '../assets.js';
import { t } from '../i18n.js';
import { FIGHTS as FIGHTS_A, LOOK as LOOK_A } from './bosses_bossesa.js';
import { FIGHTS_B } from './bosses_bossesb.js';   // acts 8-10

export const WARN = 1.35;                 // no attack reaches the ball sooner than this after it shows
const AHEAD = 15;
// the moment to strike, said once as he closes in: [metres ahead, words] (early enough to react, see the hit windows in tick)
const CUE = { stomp: [5, 'ŞİMDİ ZIPLA!'], slam: [8.5, 'ZIPLA VE ÇAK!'], duck: [4.5, 'ŞİMDİ EĞİL!'] };

// waves: B = rolling thing in one lane, BB = in two (one lane always free), W = low bar over every lane (jump), R = spikes in two lanes, C = the boss charges a lane
export const FIGHTS = {
  kartopcu: { phases: [['B', 'B', 'BB', 'B', 'BB', 'BB'], ['B', 'W', 'BB', 'B', 'W', 'BB'], ['BB', 'W', 'BB', 'BB', 'W', 'B', 'BB']], counter: 'ram', ball: 'snowball', low: 'snowwave', hint: 'SERSEMLEDİ: ÇARP!' },
  bekci: { phases: [['W', 'W', 'R', 'R', 'W', 'R'], ['R', 'R', 'R', 'W', 'R', 'W'], ['W', 'R', 'W', 'R', 'R', 'W', 'R']], counter: 'stomp', low: 'boss_log', spikes: 'boss_root', hint: 'EĞİLDİ: ÜSTÜNE ZIPLA!' },
  kral: { phases: [['B', 'BB', 'C', 'B', 'BB', 'C'], ['BB', 'W', 'C', 'BB', 'W', 'C'], ['C', 'BB', 'C', 'W', 'BB', 'C', 'C']], counter: 'slam', ball: 'boss_bale', low: 'boss_log', hint: 'ZIPLA, SONRA AŞAĞI KAYDIR!' },
};
Object.assign(FIGHTS, FIGHTS_B);        // (an entry may bring its own kit, look and hooks: see bosses_bossesb.js)
const LOOK = {
  kartopcu: { arm: 'kartopcu_arm', sx: 1.75, y: 3.1, pivot: 2.0 },
  bekci: { arm: 'bekci_arm', sx: 1.4, y: 3.3, pivot: 2.5 },
  kral: { head: 'kral_head', y: 2.85, z: 0.6 },
};

Object.assign(FIGHTS, FIGHTS_A); Object.assign(LOOK, LOOK_A);      // acts 4-7

const _f = { pos: new THREE.Vector3(), tan: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() };
const _v = new THREE.Vector3(), _x = new THREE.Vector3(), _z = new THREE.Vector3(), _s = new THREE.Vector3();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion();
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/** road frame at s: model +Z looks back at the ball */
function place(tr, obj, s, u, h) {
  tr.frame(s, _f);
  tr.toWorld(s, u, h, obj.position);
  obj.quaternion.setFromRotationMatrix(_m.makeBasis(_x.copy(_f.right), _f.up, _z.copy(_f.tan).negate()));
}

let G = null;      // shared geometry and materials: built once, a retry links nothing
function gear() {
  if (G) return G;
  const flat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, fog: false });
  G = {
    mat: kitMaterial({ glow: 0.5, floor: 0.55 }), thing: kitMaterial({ glow: 0.3, floor: 0.45 }),
    snow: new THREE.MeshLambertMaterial({ color: 0xd8ecff, emissive: 0x1d3a63, flatShading: true }),
    ballGeo: new THREE.IcosahedronGeometry(0.98, 1), // the low "wave" is a row of snowballs shoulder to shoulder: it reads as things to jump, not as a step in the road
    waveGeo: mergeGeometries([-3, -2, -1, 0, 1, 2, 3].map((i) => new THREE.IcosahedronGeometry(0.56, 0).rotateX(i).translate(i * 1.08, 0, 0))),
    markGeo: new THREE.CircleGeometry(0.9, 3).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), markMat: flat(0xff2f3d, 0.85),
    shadowGeo: new THREE.CircleGeometry(2.6, 24).rotateX(-Math.PI / 2), shadowMat: flat(0x1b2a4a, 0.3),
    discGeo: new THREE.CircleGeometry(1.35, 24).rotateX(-Math.PI / 2),
    ringGeo: new THREE.TorusGeometry(2.7, 0.2, 6, 40).rotateX(Math.PI / 2), ringMat: new THREE.MeshBasicMaterial({ color: 0x2bea7a, fog: false }),
    goGeo: new THREE.CircleGeometry(0.75, 3).rotateX(-Math.PI / 2).rotateY(Math.PI / 2),      // points up the road
    starGeo: new THREE.OctahedronGeometry(0.3, 0), starMat: new THREE.MeshBasicMaterial({ color: 0xffd23a, fog: false }),
  };
  return G;
}

const CSS = `.rn-boss{position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 74px);z-index:4;display:flex;flex-direction:column;align-items:center;gap:3px;pointer-events:none;font-weight:900;color:#fff;text-shadow:0 2px 0 #14264d}
.rn-boss[hidden]{display:none}
.rn-boss b{font-size:14px;letter-spacing:.04em;padding:2px 12px;border-radius:12px;background:rgba(13,31,60,.82);text-shadow:none}
.rn-boss .hp{display:flex;gap:4px;width:min(50vw,240px)}.rn-boss .hp i{flex:1;height:11px;border-radius:6px;background:#ff5a4d;box-shadow:0 0 0 2px #14264d}.rn-boss .hp i.off{background:#3b4a72}
.rn-boss .me{position:absolute;right:10px;top:26px;font-size:15px;letter-spacing:1px}
.rn-boss em{position:fixed;left:0;right:0;top:80%;font-style:normal;font-size:23px;color:#ffe45c;min-height:28px;text-align:center;padding:0 10px}`;
function panel(name, hp) {
  if (typeof document === 'undefined') return null;
  if (!document.getElementById('rn-boss-css')) { const s = document.createElement('style'); s.id = 'rn-boss-css'; s.textContent = CSS; document.head.appendChild(s); }
  const el = document.createElement('div');
  el.className = 'rn-boss';
  el.innerHTML = `<b></b><div class="hp">${'<i></i>'.repeat(hp)}</div><div class="me"></div><em></em>`;
  el.firstChild.textContent = t(name);
  document.body.appendChild(el);
  return el;
}

export class BossFight {
  /** boss = campaign.js BOSSES entry; lv = the level */
  constructor(r, boss, lv) {
    this.r = r; this.id = boss.id; this.def = FIGHTS[boss.id];
    this.hard = lv.idx === 5;                 // the level-5 form: fewer waves, closer together, faster
    this.warn = (this.hard ? WARN : WARN + 0.2) + (lv.act === 1 ? 0.25 : 0);
    this.cut = lv.act === 1 ? (this.hard ? 3 : 2) : this.hard ? 2 : 0;      // waves left out of each phase (the first act's boss is short)
    this.gapT = (this.hard ? 1.55 : 1.9) + (lv.act === 1 ? 0.6 : 0);
    this.hp = 3; this.hearts = 3; this.phase = 0; this.wave = 0; this.state = 'wait'; this.t = 0; this.time = 0;
    this.rel = AHEAD; this.u = 0; this.y = 0; this.lane = 1; this.air = false; this.slam = false; this.flash = 0; this.arm = 0; this.shake = 0;
    this.rng = lv.seed >>> 0; this.minWarn = Infinity; this.misses = 0; this.hits = 0; this.counters = 0;
    this.haz = []; this.pool = {}; this.group = null; this.el = null; this.msg = ''; this.msgT = 0; this.gone = false;
    this.name = boss.name; this.length = lv.length;
    this.ready = false;
    loadKit(this.def.kit || 'bosses').then(() => { if (!this.gone && kit(this.def.probe || this.id)) this.build(); else if (!this.gone) this.fail(); });
  }

  rand(n) { this.rng = (Math.imul(this.rng, 1664525) + 1013904223) >>> 0; return (this.rng >>> 16) % n; }

  /** the models did not arrive (offline, broken pack): the level is a plain run to the flag */
  fail() { this.state = 'done'; this.r.finishAt = this.r.b.s + 200; }

  build() {
    const g = gear(), r = this.r, L = this.def.look || LOOK[this.id] || {};
    this.mats = g;
    this.group = new THREE.Group(); this.group.name = 'boss';
    const body = new THREE.Group(); this.body = body;
    const mesh = (key, mat = g.mat) => { const m = new THREE.Mesh(kit(key).geometry, mat); m.frustumCulled = false; return m; };
    if (!this.def.look) body.add(mesh(this.id));
    else if (L.body) body.add(mesh(L.body));
    this.limbs = [];
    if (L.arm) for (const sx of [-1, 1]) {
      const pivot = new THREE.Group(), m = mesh(L.arm);
      pivot.position.set(sx * L.sx, L.y, 0.1); m.position.y = -L.pivot; m.scale.x = sx;
      pivot.add(m); body.add(pivot); this.limbs.push(pivot);
    }
    if (L.head) { const h = new THREE.Group(), m = mesh(L.head); m.position.y = -(L.chin || 0); h.add(m); h.position.set(0, L.y2 ?? L.y, L.z); body.add(h); this.head = h; }
    this.root = new THREE.Group(); this.root.add(body); this.root.scale.setScalar(L.scale || 1.12);
    this.shadow = new THREE.Mesh(g.shadowGeo, g.shadowMat);
    this.ring = new THREE.Mesh(g.ringGeo, g.ringMat); this.ring.visible = false;
    this.stars = new THREE.InstancedMesh(g.starGeo, g.starMat, 3); this.stars.visible = false; this.stars.frustumCulled = false;
    this.marks = new THREE.InstancedMesh(g.markGeo, g.markMat, 64); this.marks.count = 0; this.marks.frustumCulled = false; this.marks.renderOrder = 3;
    this.guide = new THREE.InstancedMesh(g.goGeo, g.ringMat, 5); this.guide.visible = false; this.guide.frustumCulled = false;
    this.group.add(this.root, this.shadow, this.ring, this.stars, this.marks, this.guide);
    this.root.visible = false;
    r.ctx.scene.add(this.group);
    this.def.build?.(this, mesh, g);
    this.el = panel(this.name, this.hp);
    this.hud();
    this.ready = true;
    r.obstacles.nextBoulder = Infinity;      // (no stray Yeti boulders on a long fight)
  }

  /** a green ring on the road: "go here" */
  floorRing(k) { const g = gear(), m = new THREE.Mesh(g.ringGeo, g.ringMat); m.scale.setScalar(k); m.visible = false; this.group.add(m); return m; }

  say(text, secs = 1.6) { this.msg = text; this.msgT = secs; if (this.el) this.el.lastChild.textContent = text ? t(text) : ''; }

  hud() {
    if (!this.el) return;
    const bars = this.el.children[1].children;
    for (let i = 0; i < bars.length; i++) bars[i].className = i < this.hp ? '' : 'off';
    this.el.children[2].textContent = '❤️'.repeat(this.hearts) + '🤍'.repeat(3 - this.hearts);
  }

  hide(on) { if (this.el) this.el.hidden = on; }

  go(state) { this.state = state; this.t = 0; this.cued = false; if (state !== 'tired') { this.aim = undefined; this.def.clear?.(this); } }

  dispose() {
    this.gone = true;
    this.group?.removeFromParent();
    this.marks?.dispose(); this.stars?.dispose(); this.guide?.dispose();
    this.el?.remove(); this.el = null;
    this.haz.length = 0;
    if (this.ready) this.def.dispose?.(this);
  }

  /** the result screen's progress line: hearts taken off the boss */
  stats() {
    const k = (3 - this.hp) / 3;
    return { progress: k, distance: Math.round(this.length * k), failText: this.hp > 0 ? t('az kaldı: %' + Math.round(k * 100)) : '' };
  }

  // ---------- hazards ----------
  spawn(kind, lane, rel, v, extra) {
    const g = gear();
    let pool = this.pool[kind];
    if (!pool) pool = this.pool[kind] = [];
    let m = pool.pop();
    if (!m) {
      m = new THREE.Group();
      const inner = new THREE.Group(); m.add(inner); m.userData.inner = inner;
      let mesh = null, cy = 0;
      if (kind === 'snowball') { mesh = new THREE.Mesh(g.ballGeo, g.snow); cy = 0.98; }
      else if (kind === 'snowwave') { mesh = new THREE.Mesh(g.waveGeo, g.snow); cy = 0.5; }
      else if (kind !== 'charge') {
        const def = kit(kind); mesh = new THREE.Mesh(def.geometry, g.thing);
        if (kind !== 'boss_root' && kind !== this.def.spikes) { cy = def.height / 2; mesh.position.y = -cy; }
      }
      if (mesh) { mesh.frustumCulled = false; inner.add(mesh); }
      inner.position.y = inner.userData.cy = cy;
      m.userData.kind = kind;
      this.def.dress?.(this, m);
    }
    m.visible = kind !== 'charge';
    this.group.add(m);
    const h = { kind, lane, rel, v, mesh: m, hit: false, t: 0, abs: 0, ...extra };
    this.haz.push(h);
    this.minWarn = Math.min(this.minWarn, rel / Math.max(0.1, v));
    return h;
  }

  drop(i) {
    const h = this.haz[i];
    h.mesh.removeFromParent();
    (this.pool[h.kind] ||= []).push(h.mesh);
    this.haz.splice(i, 1);
  }

  attack(code) {
    const r = this.r, b = r.b, D = this.def, T = this.warn, n = LANES.length;
    const mine = clamp(Math.round(b.u / 2.4) + 1, 0, n - 1);
    this.arm = 1;
    const own = this.def.attack?.(this, code, mine, T);
    if (own !== undefined) return own;
    if (code === 'B' || code === 'BB') {
      const a = this.rand(3) ? mine : this.rand(n), lanes = [a];
      if (code === 'BB') lanes.push((a + 1 + this.rand(n - 1)) % n);
      for (const l of lanes) this.spawn(D.ball, l, AHEAD, AHEAD / T);
      this.u = LANES[a];
      this.flakes([0, 1, 2].find((l) => !lanes.includes(l)));
      r.ctx.audio.whoosh?.();
    } else if (code === 'W') {
      this.spawn(D.low, -1, AHEAD, AHEAD / T);
      this.say('ZIPLA!', T);
      this.flakes(mine);
      r.ctx.audio.bump?.(0.8);
    } else if (code === 'R') {
      // slalom: the free lane steps one over each time
      this.free = this.free === undefined ? mine : clamp(this.free + (this.free === 0 ? 1 : this.free === n - 1 ? -1 : this.rand(2) ? 1 : -1), 0, n - 1);
      const dist = Math.max(b.vs, 18) * T;
      for (let l = 0; l < n; l++) if (l !== this.free) this.spawn(D.spikes, l, dist, dist / T, { abs: b.s + dist });
      this.flakes(this.free, dist - 8);
      r.ctx.audio.bump?.(0.6);
    } else if (code === 'C') {
      this.lane = mine; this.u = LANES[mine];
      this.spawn('charge', mine, AHEAD, AHEAD / T);
      this.say('HÜCUM!', T);
      r.roar?.(false);
    }
    r.ctx.platform.haptic('light');
  }

  /** a line of flakes in the safe lane: the reward for reading the attack */
  flakes(lane, from = 24) {
    const r = this.r, b = r.b;
    for (let i = 0; i < 4; i++) r.obstacles._pickup('flake', b.s + from + i * 2.6, LANES[lane], 1.1);
    r.levelSupply += 4;
    r.obstacles._sortPicks?.();
  }

  hurt(h) {
    const r = this.r;
    if (r.invulnT > 0 || r.ghostT > 0) return;
    this._e || (this._e = { s: 0, u: 0, h: 0.4, color: 0xffffff, toughness: 1 });
    this._e.s = r.b.s; this._e.u = r.b.u;
    if (r.absorbShield(this._e)) return;
    this.hearts--; this.hits++; r.crashes++; r.layersLost++;
    r.breakCombo(); r.flow = 0;
    if (r.tier > 0) { r.tier--; r.syncRadius(); }
    r.invulnT = 1.3;
    r.ctx.ball.emote('hurt', 1.2, 5); r.squash = Math.max(r.squash, 0.5);
    r.hitStop = 0.1; r.trauma = Math.min(1, r.trauma + 0.7); r.kick += 2;
    r.burst(18, 0xffffff, 6); r.mistBurst(10, 0xffffff, 4, 1.4);
    r.ctx.ui.flash?.('hit'); r.ctx.audio.crash?.(0.6); r.ctx.platform.haptic('heavy');
    this.hud();
    if (this.hearts <= 0) { this.say(''); r.killKind = null; r.die('smash'); }
  }

  /** the counter move landed */
  strike() {
    const r = this.r, b = r.b;
    this.hp--; this.counters++; this.hud(); this.flash = 1;
    r.hitStop = 0.14; r.trauma = Math.min(1, r.trauma + 0.6); r.kick += 4; r.fovPunch(8);
    r.score += 500 * r.mult; r.invulnT = Math.max(r.invulnT, 1);
    if (this.def.counter !== 'slam' && this.def.counter !== 'duck' && this.def.counter !== 'bounce') { b.vh = 9; r.grounded = false; }
    r.ctx.audio.crash?.(0.9); r.ctx.audio.star?.(3 - this.hp); r.ctx.platform.haptic('success');
    this.burstAt(this.rel, this.u, 2.5, 26);
    this.ring.visible = false; this.stars.visible = false;
    this.def.end?.(this);
    if (this.hp <= 0) { this.say('YENDİN!', 3); this.go('die'); r.slowUntil = b.s + 14; r.slowScale = 0.45; r.ctx.audio.win?.(); }
    else { this.say(this.hp === 1 ? 'SON BİR VURUŞ!' : 'TAM İSABET!', 1.3); this.from = this.rel; this.go('stagger'); }
  }

  /** the counter was missed: a shorter wave, then he tires again */
  miss() {
    const n = this.def.phases[this.phase].length;
    this.misses++; this.say('KAÇIRDIN!', 1.2); this.from = this.rel; this.go('stagger');
    this.wave = Math.max(0, n - this.cut - 2);
    this.def.end?.(this);
  }

  burstAt(rel, u, h, n) {
    const r = this.r;
    r.debris({ s: r.b.s + rel, u, h, color: 0xffffff }, n);
    r.track.toWorld(r.b.s + rel, u, h, _v);
    for (let i = 0; i < 10; i++) { const a = i * 0.63; r.ctx.fx.puff(_v.x, _v.y, _v.z, Math.cos(a) * 6, Math.sin(a) * 6, 0, 0.6, 1.1, i & 1 ? 0xffd23a : 0xffffff, 0.9); }
  }

  // ---------- frame ----------
  tick(dt) {
    const r = this.r, b = r.b, D = this.def;
    if (!this.ready || this.gone || r.state !== 'play' || r.countT > 0) return;
    if (this.hearts <= 0) { this.hearts = 1; this.hud(); }
    if (this.el?.hidden) this.hide(false);      // (a revive)
    this.t += dt; this.time += dt;
    if (this.msgT > 0 && (this.msgT -= dt) <= 0) this.say('');
    if (this.arm > 0) this.arm = Math.max(0, this.arm - dt * 2.2);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 3);
    if (!r.grounded) { this.air = true; if (r.diveT > 0) this.slam = true; }
    const landedSlam = r.grounded && this.air && this.slam;
    if (r.grounded) this.air = this.slam = false;

    if (this.state === 'wait') {
      if (this.t > 1.2) { this.go('enter'); this.root.visible = true; this.say(this.name, 2.2); r.ctx.audio.milestone?.(5); }
    } else if (this.state === 'enter') {
      const k = Math.min(1, this.t / 1.1);
      this.y = 22 * (1 - k * k);
      if (k === 1 && !this.landed) { this.landed = true; r.trauma = 1; r.ctx.audio.crash?.(0.8); r.ctx.platform.haptic('heavy'); this.burstAt(this.rel, this.u, 0.3, 20); r.roar?.(false); }
      if (this.t > 2.4) { this.go('attack'); this.next = 0.2; }
    } else if (this.state === 'attack') {
      const waves = D.phases[this.phase], count = waves.length - this.cut;
      const charging = this.haz.some((h) => h.kind === 'charge');
      if ((this.next -= dt) <= 0 && !charging) {
        if (this.wave < count) { this.next = this.gapT + (this.attack(waves[this.wave++]) || 0); }
        else if (!this.haz.length) { this.go('tired'); this.lane = this.rand(LANES.length); D.start?.(this); this.say(D.hint, 3.2); r.ctx.audio.chime?.(); }
      }
      if (!charging) this.rel += (AHEAD - this.rel) * Math.min(1, dt * 4);
    } else if (this.state === 'tired' && D.tired) {
      const out = D.tired(this, dt);      // (the act's own counter move)
      if (out === 'hit') this.strike(); else if (out === 'miss') this.miss();
    } else if (this.state === 'tired') {
      // he sags back into reach, in one lane, ringed green
      const k = Math.min(1, this.t / 2.6);
      this.rel = this.t < 2.6 ? AHEAD * (1 - k) + 1.2 * k : 1.2 - (this.t - 2.6) * 5;
      this.u += (LANES[this.lane] - this.u) * Math.min(1, dt * 6);
      const du = Math.abs(b.u - this.u);
      const hit = D.hit ? D.hit(this, du, dt) : D.counter === 'ram' ? du < 1.7 && this.rel < 2.2
        : D.counter === 'stomp' ? !r.grounded && b.h > 0.45 && du < 1.8 && this.rel < 3
          : landedSlam && du < 2.7 && this.rel < 7;
      if (hit && this.rel > -2) this.strike();
      else if (this.rel < -2.5) this.miss();
    } else if (this.state === 'stagger') {
      // leaps back up the road
      const k = Math.min(1, this.t / 1.1);
      this.rel = this.from + (AHEAD - this.from) * k;
      this.y = 6 * Math.sin(Math.PI * k);
      if (k === 1) {
        this.y = 0; r.trauma = Math.min(1, r.trauma + 0.35); r.ctx.audio.bump?.(1);
        if (D.phases.length - this.hp > this.phase) { this.phase++; this.wave = 0; }
        this.go('attack'); this.next = 0.25;
      }
    } else if (this.state === 'die' && D.finale) {
      if (D.finale(this, dt)) { this.go('done'); this.el?.remove(); this.el = null; r.finish(); return; }
    } else if (this.state === 'die') {
      const k = Math.min(1, this.t / 1.6);
      this.rel = AHEAD * 0.7 * k + (1 - k) * this.rel;
      this.y = 16 * k * k;
      if (this.t > 1.5 && this.root.visible) {
        this.root.visible = false;
        this.burstAt(this.rel, this.u, this.y, 40);
        const clean = this.hearts === 3;      // (the fight's third star, said out loud as he bursts)
        if (clean) this.say('KUSURSUZ ZAFER!', 2.6);
        r.ctx.audio.milestone?.(5); r.ctx.menus?.confetti?.(clean ? 200 : 120); r.trauma = 1;
        // the flake shower he was sitting on
        for (let i = 0; i < 36; i++) r.obstacles._pickup('flake', b.s + 16 + i * 1.6, LANES[((i / 6) | 0) % LANES.length], 1);
        r.levelSupply += 36; r.obstacles._sortPicks?.();
      }
      if (this.t > 4.2) { this.go('done'); this.el?.remove(); this.el = null; r.finish(); return; }
    }

    const cue = this.state === 'tired' && CUE[D.counter];
    if (cue && !this.cued && this.t > 0.5 && this.rel < cue[0]) { this.cued = true; this.say(cue[1], 1.4); r.ctx.audio.chime?.(); r.ctx.platform.haptic('light'); }

    this.hazards(dt);
    this.pose(dt);
  }

  hazards(dt) {
    const r = this.r, b = r.b, tr = r.track, D = this.def;
    let n = 0;
    const mark = (s, u, k = 1) => {
      if (n >= 64) return;
      tr.frame(s, _f); tr.toWorld(s, u, 0.09, _v);
      this.marks.setMatrixAt(n++, _m.compose(_v, _q.setFromRotationMatrix(_m.makeBasis(_x.copy(_f.right), _f.up, _z.copy(_f.tan).negate())), _s.setScalar(k)));
    };
    for (let i = this.haz.length - 1; i >= 0; i--) {
      const h = this.haz[i];
      h.t += dt;
      const was = h.rel;
      // a charge paws the ground first, then covers the whole distance in the last 0.4 s of the warning
      if (h.kind === 'charge') {
        h.rel = h.t < this.warn - 0.4 ? AHEAD : AHEAD * (1 - (h.t - (this.warn - 0.4)) / 0.4);
        this.rel = Math.max(-2, h.rel);
        this.shake = h.t < this.warn - 0.4 ? 1 : 0;
      } else h.rel = h.abs ? h.abs - b.s : h.rel - h.v * dt;
      const u = h.lane < 0 ? 0 : LANES[h.lane];
      const root = h.kind === 'boss_root' || h.kind === D.spikes;
      if (h.kind !== 'charge') {
        place(tr, h.mesh, b.s + h.rel, u, 0);
        const inner = h.mesh.userData.inner;
        if (h.fall) D.move(this, h);
        else if (root) inner.scale.set(1, clamp((h.t - (h.up ?? this.warn * 0.45)) * 4, 0.04, 1), 1);
        else if (!D.still?.includes(h.kind)) inner.rotation.x += (h.v * dt) / Math.max(0.5, inner.position.y);
        D.anim?.(this, h);
      }
      if (h.rel > 0.5) {
        if (h.fall) { /* its own red circle */ }
        else if (root) { for (let k = 0; k < 3; k++) mark(b.s + h.rel - 1.2 - k * 1.3, u, 1 + 0.2 * Math.sin(h.t * 14 - k)); }
        else if (h.lane < 0) for (let l = 0; l < LANES.length; l++) mark(b.s + Math.max(1.5, h.rel - 2), LANES[l], 1.1);
        else for (let d = 2 + ((h.t * 9) % 2.4); d < h.rel; d += 2.4) mark(b.s + d, u);
      }
      // the hit: the thing crosses the ball
      if (!h.hit && was > -0.4 && h.rel <= 0.7) {
        const inLane = h.lane < 0 || Math.abs(b.u - u) < (h.kind === 'charge' ? 1.7 : 1.35);
        const height = h.kind === 'charge' ? 2.6 : h.lane < 0 ? 0.55 : root ? 1.5 : 1.3;
        if (inLane && b.h < height) { h.hit = true; this.hurt(h); if (this.gone || r.state !== 'play') return; }
      }
      if (h.rel < -5) { if (h.kind === 'charge') { this.from = h.rel; this.shake = 0; this.drop(i); this.go('stagger'); } else this.drop(i); }
    }
    this.marks.count = n;
    this.marks.instanceMatrix.needsUpdate = true;
  }

  pose(dt) {
    const r = this.r, b = r.b, tr = r.track, s = b.s + this.rel, tired = this.state === 'tired';
    if (this.state === 'attack' && !this.haz.some((h) => h.kind === 'charge')) this.u += (0 - this.u) * 0.03;
    const bob = Math.abs(Math.sin(this.time * (tired ? 3 : 7))) * (tired ? 0.08 : 0.3);
    place(tr, this.root, s, this.u + (this.shake ? Math.sin(this.time * 40) * 0.2 : 0), this.y + (this.state === 'die' ? 0 : bob));
    const body = this.body;
    body.rotation.set(tired ? 0.22 : this.shake ? 0.3 : 0, this.state === 'die' ? this.t * 14 : 0, tired ? Math.sin(this.time * 5) * 0.14 : Math.sin(this.time * 3.5) * 0.04);
    const sq = 1 + 0.18 * this.flash * Math.sin(this.time * 40);
    body.scale.set(sq, 2 - sq, sq);
    gear().mat.emissive.setScalar(this.flash * 0.7);
    for (let i = 0; i < this.limbs.length; i++) this.limbs[i].rotation.x = tired ? 0.5 : -2.4 * this.arm * (i ? 1 : 0.8) + Math.sin(this.time * 7 + i * Math.PI) * 0.18;
    if (this.head) this.head.rotation.x = tired ? 0.45 : this.shake ? 0.6 : -0.3 * this.arm + Math.sin(this.time * 4) * 0.05;
    this.def.pose?.(this, tired, dt);
    place(tr, this.shadow, s, this.u, 0.05);
    this.shadow.visible = this.root.visible;
    this.ring.visible = tired;
    this.stars.visible = tired;
    // green arrows from the ball to where it has to be (the mirror has its own, the Yeti leaves footprints)
    const D = this.def;
    this.guide.visible = tired && D.counter !== 'mirror' && D.counter !== 'follow';
    if (this.guide.visible) {
      const u = D.aim ? D.aim(this) : this.aim ?? this.u;
      let n = 0;
      for (let d = 1.6 + (this.time * 5) % 1.5; n < 5 && d < this.rel - 1; d += 1.5) {
        tr.frame(b.s + d, _f); tr.toWorld(b.s + d, u, 0.11, _v);
        this.guide.setMatrixAt(n++, _m.compose(_v, _q.setFromRotationMatrix(_m.makeBasis(_x.copy(_f.right), _f.up, _z.copy(_f.tan).negate())), _s.set(1, 1, 1)));
      }
      this.guide.count = n;
      this.guide.instanceMatrix.needsUpdate = true;
    }
    if (!tired) return;
    place(tr, this.ring, s, this.u, 0.15);
    this.ring.scale.setScalar(1 + 0.12 * Math.sin(this.time * 12));
    for (let i = 0; i < 3; i++) {
      const a = this.time * 5 + i * 2.094;
      tr.toWorld(s + Math.sin(a) * 2, this.u + Math.cos(a) * 2, (this.def.starH || 5) + 0.3 * Math.sin(a * 2), _v);
      this.stars.setMatrixAt(i, _m.compose(_v, _q.identity(), _s.set(1, 1, 1)));
    }
    this.stars.instanceMatrix.needsUpdate = true;
  }
}
