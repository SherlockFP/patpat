// yetiride.js — YETİ'YE BİN. The third close call of a YETİ DÜELLOSU drops him 14 m ahead, dizzy, in a cleared lane: run into him (or jump on him) to ride.
// offer (2.5 s) -> ride (8 s: +20 % pace, score x2, he ploughs his lane, swipe down = ground pound, green ring in the last second) -> launch (swipe up: a long
// glide and +1000 x multiplier) or a gentle set-down. Every exit goes through end() / abort(): there are no timers outside tick(), so pause needs nothing.
// The runner stays the owner of the ball and the yeti: it calls tick() / height() / pose() and reads busy / on / speedK / camK.
import * as THREE from 'three';
import { LANES, laneOf } from './track.js';

export const RODE_KEY = 'patpat.rodeYeti';

export const RIDE = { offer: 2.5, secs: 8, ahead: 14, h: 2.7, speed: 1.2, cam: 1.25, poundCd: 2, poundM: 12, glide: 1.7, launchPts: 1000, gap: 14, calm: 2 };

const _f = { pos: new THREE.Vector3(), tan: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() };
const _v = new THREE.Vector3(), _x = new THREE.Vector3(), _s = new THREE.Vector3();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const GOLD = 0xffd23a, GREEN = 0x3dff8a;

let fx3 = null;      // ring + three dizzy stars, module singletons: a retry builds and links nothing
function gear() {
  if (fx3) return fx3;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.16, 6, 36).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: GOLD, fog: false }));
  const stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: GOLD, fog: false }), 3);
  ring.name = 'ride-ring'; stars.name = 'ride-stars'; stars.frustumCulled = false; stars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return (fx3 = { ring, stars });
}

export class YetiRide {
  constructor(r) { this.r = r; this.ph = null; this.t = 0; this.cd = 0; this.off = 0; this.lane = 0; this.cool = 0; this.hop = 0; this.green = false; this.launched = false; }

  get busy() { return this.ph !== null; }
  get on() { return this.ph === 'ride'; }
  get speedK() { return this.ph === 'ride' ? RIDE.speed : 1; }
  get camK() { return this.ph === 'ride' || this.ph === 'glide' ? RIDE.cam : 1; }

  /** the third close call: he lands ahead in one lane (the ball's neighbour, so there is something to steer for) and that lane is swept */
  offer() {
    const r = this.r, b = r.b;
    if (this.ph || r.level || r.state !== 'play') return false;
    const n = LANES.length, mine = laneOf(r.lane * 2.4), l = mine > 0 ? mine - 1 : mine + 1;
    this.lane = Math.max(0, Math.min(n - 1, l));
    this.ph = 'offer'; this.t = 0; this.green = false; this.launched = false; this.cool = 0; this.hop = 0;
    this.off = RIDE.ahead;
    r.track.bossHold = true;
    r.obstacles.clearRange?.(b.s, b.s + Math.max(b.vs, 20) * (RIDE.offer + 0.4));
    r.bannerQ.length = 0; r.bannerT = 0;      // (one message: what to do now)
    r.queueBanner('ÜSTÜNE ATLA!', 5, 1.8, true);
    r.ctx.audio.milestone?.(4); r.ctx.platform.haptic('success');
    return true;
  }

  /** once a frame from updatePlay, before the physics steps */
  tick(dt) {
    const r = this.r, b = r.b;
    if (!this.ph) return;
    this.t += dt;
    if (this.cool > 0) this.cool -= dt;
    if (this.hop > 0) this.hop = Math.max(0, this.hop - dt * 3);
    r.track.bossHold = true;      // (no corners, loops or set pieces are laid while he owns the road)
    r.gap = Math.max(r.gap, RIDE.gap); r.yetiHoldT = 0; r.stumbleT = 0; r.pulseT = 0; r.lungeT = 0; r.lungeCd = Math.max(r.lungeCd, 8); r.pulseCd = Math.max(r.pulseCd, 8);
    if (((r.track.held && r.track.held.s1 - b.s < b.vs * 3) || r.chase) && (this.ph === 'offer' || this.ph === 'ride')) { this.setDown(); return; }      // (a fork or a boulder chase ahead: the ride never fights them)
    r.jnNear = true;
    if (r.jnJ && r.jnOpen) r.commitTurn(r.jnJ, true);      // (the Yeti takes the corner himself)
    if (this.ph === 'offer') {
      this.off = RIDE.ahead * Math.max(0, 1 - this.t / RIDE.offer);
      const mine = Math.abs(b.u - LANES[this.lane]) < 1.2;
      if (mine && (this.off < 1.6 || (!r.grounded && this.off < 6))) this.mount();
      else if (this.t >= RIDE.offer) this.end();      // missed: the duel's prize is paid already, nothing else changes
      return;
    }
    r.invulnT = Math.max(r.invulnT, 0.25);
    if (this.ph === 'ride') {
      this.smashAhead();
      if (!this.green && this.t >= RIDE.secs - 1) {
        this.green = true; gear().ring.material.color.setHex(GREEN);
        r.skillTag('↑ SÜZÜL!', '', 3, 10); r.ctx.audio.chime?.(); r.ctx.platform.haptic('medium');
      }
      if (this.t >= RIDE.secs) this.setDown();
    } else if (this.ph === 'glide') {
      if (this.t >= RIDE.glide) { this.landSafe(); this.end(); }
    } else if (this.ph === 'down' && this.t >= 0.45) { this.landSafe(); this.end(); }
  }

  mount() {
    try { localStorage.setItem(RODE_KEY, '1'); } catch { /* private mode */ }
    const r = this.r, b = r.b;
    this.ph = 'ride'; this.t = 0;
    r.lane = r.laneSnap(LANES[this.lane] / 2.4);
    r.grounded = false; b.vh = 0;
    r.invulnT = Math.max(r.invulnT, 0.5);
    r.queueBanner("YETİ'YE BİNDİN!", 5, 1.4, true);
    r.skillTag('↓ YER VURUŞU', 'SKOR x2', 2, 9);
    r.roar(true); r.kick += 4; r.fovPunch(6); r.mistBurst(18, 0xffffff, 5, 1.2); r.ctx.platform.haptic('heavy');
    // flakes in a weave along the whole ride
    const v = Math.max(b.vs, 20) * RIDE.speed, hi = LANES[LANES.length - 1];
    for (let d = 10, i = 0; d < v * (RIDE.secs - 0.6); d += 4.2, i++) r.obstacles._pickup('flake', b.s + d, hi * Math.sin(i * 0.36), RIDE.h + 0.9);
    r.obstacles._sortPicks?.();
  }

  /** furyTick's smash, in his lane: whatever stands within reach breaks */
  smashAhead() {
    const r = this.r, b = r.b, o = r.obstacles.snipe?.(b.s - 2, b.u, 6 + b.vs * 0.25);
    if (o) this.smashed(o);
  }

  smashed(o) {
    const r = this.r;
    r.debris({ s: o.s, u: o.u, h: 0, color: o.color }, 14);
    r.smashes++; r.addFlow(1); r.score += 40 * Math.max(1, o.tough) * r.mult;
    r.ctx.audio.crash?.(0.5); r.kick += 1; r.trauma = Math.min(1, r.trauma + 0.08);
  }

  /** swipe down: every lane for 12 m */
  pound() {
    const r = this.r, b = r.b;
    if (this.ph !== 'ride' || this.cool > 0) return false;
    this.cool = RIDE.poundCd; this.hop = 1;
    for (let i = 0; i < LANES.length; i++) for (let k = 0, o; k < 6 && (o = r.obstacles.snipe?.(b.s - 2, LANES[i], RIDE.poundM + 2)); k++) this.smashed(o);
    r.obstacles.clearRange?.(b.s, b.s + RIDE.poundM);      // (movers and floor pieces: gone too)
    r.hitStop = Math.max(r.hitStop, 0.07); r.trauma = Math.min(1, r.trauma + 0.4); r.kick += 3; r.fovPunch(4);
    for (let i = 0; i < LANES.length; i++) { r.track.toWorld(b.s + 6, LANES[i], 0.3, _v); for (let k = 0; k < 4; k++) r.ctx.fx.puff(_v.x + (k - 1.5) * 0.7, _v.y, _v.z, (k - 1.5) * 2, 2.5, 0, 0.9, 0.7, 0xffffff, 0.8); }
    r.ctx.audio.crash?.(0.8); r.ctx.audio.bump?.(1); r.ctx.platform.haptic('heavy');
    return true;
  }

  /** swipe up: only while the ring is green */
  launch() {
    const r = this.r;
    if (this.ph !== 'ride' || !this.green) return false;
    const pts = Math.round(RIDE.launchPts * r.mult);      // (read while still mounted: the ride's x2 counts)
    this.ph = 'glide'; this.t = 0; this.launched = true;
    r.score += pts;
    r.skillTag('SÜZÜLÜŞ!', '+' + pts, 3, 11);
    r.ctx.audio.whoosh?.(); r.ctx.audio.win?.(); r.fovPunch(7); r.kick += 3; r.ctx.platform.haptic('success'); r.mistBurst(16, GOLD, 5, 1.2);
    return true;
  }

  setDown() { if (this.ph === 'ride') { this.from = RIDE.h; this.ph = 'down'; this.t = 0; } else if (this.ph === 'offer') this.end(); }

  /** ball bottom above the road while he carries it (null: the ball's own physics) */
  height() {
    if (this.ph === 'ride') return RIDE.h + 0.14 * Math.abs(Math.sin(this.t * 11)) + 0.7 * Math.sin(Math.PI * this.hop);
    if (this.ph === 'glide') { const k = this.t / RIDE.glide; return RIDE.h * (1 - k * k) + 3.4 * Math.sin(Math.PI * k); }
    if (this.ph === 'down') return RIDE.h * Math.max(0, 1 - this.t / 0.45);
    return null;
  }

  /** back on the snow with a clear road and a second of grace */
  landSafe() {
    const r = this.r, b = r.b, v = Math.max(b.vs, 20);
    b.h = Math.max(0, r.track.surfaceAt(b.s, b.u)); b.vh = 0; r.grounded = true;
    r.obstacles.clearRange?.(b.s - 2, b.s + v * RIDE.calm);
    r.invulnT = Math.max(r.invulnT, 1);
    r.ctx.audio.land?.(0.5); r.mistBurst(10, 0xffffff, 3, 1);
  }

  /** the normal end: the chase resumes 14 m back */
  end() {
    const r = this.r;
    if (!this.ph) return;
    const rode = this.ph !== 'offer';
    this.abort();
    r.gap = RIDE.gap;
    if (rode) r.ctx.meta?.track?.('yeti_ride', { launch: this.launched ? 1 : 0 });
  }

  /** drop everything without a word: death, finish line, restart, dispose */
  abort() {
    if (!this.ph) return;
    this.ph = null; this.t = 0; this.hop = 0; this.green = false;
    if (this.r.track) this.r.track.bossHold = false;
    this.hide();
  }

  hide() {
    if (!fx3) return;
    fx3.ring.removeFromParent(); fx3.stars.removeFromParent(); fx3.ring.material.color.setHex(GOLD);
  }

  /** the Yeti on the road (from updateYeti, instead of the chase): dizzy and facing you while offered, running under the ball while ridden */
  pose(dt) {
    const r = this.r, y = r.yeti, b = r.b, tr = r.track, scene = r.ctx.scene;
    if (!y || !this.ph) return;
    const offer = this.ph === 'offer', leave = this.ph === 'glide' || this.ph === 'down';
    const s = offer ? b.s + this.off + 0.2 : leave ? b.s - this.t * 9 : b.s + 0.1, u = offer ? LANES[this.lane] : b.u;
    tr.frame(s, _f);
    tr.toWorld(s, u, offer ? 0 : Math.abs(Math.sin(this.t * 11)) * 0.14 + 0.7 * Math.sin(Math.PI * this.hop), _v);
    if (offer) _x.copy(_f.right); else _x.copy(_f.right).negate();
    _s.copy(_f.tan); if (offer) _s.negate();
    _m.makeBasis(_x, _f.up, _s);
    _q.setFromRotationMatrix(_m);
    _q2.setFromAxisAngle(_s.set(0, 0, 1), offer ? 0.22 * Math.sin(this.t * 7) : 0.04 * Math.sin(this.t * 11));
    y.mesh.quaternion.copy(_q).multiply(_q2);
    y.mesh.position.copy(_v);
    y.mesh.scale.setScalar(y.scale * (offer ? 0.85 : 0.8));
    y.group.visible = true;
    if (y.mixer) { y.runA.timeScale = offer ? 0.35 : 1.5; y.mixer.update(dt); }
    const g = gear();
    if (g.ring.parent !== scene) scene.add(g.ring);
    tr.toWorld(s, u, 0.12, g.ring.position);
    g.ring.scale.setScalar(this.green ? 1.05 + 0.15 * Math.sin(this.t * 18) : 1);
    g.ring.visible = !leave;
    if (offer) {
      if (g.stars.parent !== scene) scene.add(g.stars);
      for (let i = 0; i < 3; i++) {
        const a = this.t * 5 + i * 2.094;
        _s.copy(_v).addScaledVector(_f.right, Math.cos(a) * 1.1).addScaledVector(_f.tan, Math.sin(a) * 1.1).addScaledVector(_f.up, 3.3);
        g.stars.setMatrixAt(i, _m.compose(_s, _q, _x.set(1, 1, 1)));
      }
      g.stars.instanceMatrix.needsUpdate = true;
    } else g.stars.removeFromParent();
  }
}
