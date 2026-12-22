// cigtown.js — ZİNCİRLEME KASABA + the town finales (lazy: cigplus loadCigExtras). One Town per run (game.tx), made on the first town hit.
// A special building (p.hot) that is smashed or swallowed runs one effect on at most MAX_T buildings; a special among them is the next link.
// The finale building (KALE, downtown the KULE) slows time and, in three themes, breaks something loose. Fixed pools: nothing allocated per frame.
import * as THREE from 'three';
import { CFG } from './config.js';
import { kit, kitMaterial } from './assets.js';
import { calmMotion } from './speedcues.js';

export const MAX_LINK = 4, MAX_T = 5, FIN_SHARE = 0.15;
const QN = 40;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const TIP = {
  fire: 'Havai fişekçiyi yık: roketler evleri patlatır!', water: 'Su deposunu yık: dalga sokağı süpürür!', toy: 'Oyuncakçıyı yık: sana bir güç verir!',
  power: 'Trafoyu yık: elektrik evden eve atlar!', mill: 'Değirmeni yık: kanatlar bir sırayı biçer!',
};
const COLS = [0xffd45a, 0xff5a4a, 0x5ad2ff, 0x7dff8a, 0xff7ad9];
const FINALE = { downtown: ['wheel', '🎡 DEV DOLAP KAÇTI! Yakala!'], harbour: ['galleon', '⛵ KALYON KAYIYOR!'], colony: ['rocket', '🚀 ROKETLE HAVAYA!'] };

let KIT_MAT = null, LOW_MAT = null;   // module singletons: no program relink on retry
const matFor = (kitModel) => (kitModel ? (KIT_MAT ||= kitMaterial()) : (LOW_MAT ||= new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));

export class Town {
  constructor(game) {
    this.game = game;
    this.q = Array.from({ length: QN }, () => ({ on: false, t: 0, q: null, link: 0, x: 0, y: 0, d: 0, sx: 0, sy: 0, sd: 0, fin: false, rocket: false }));
    this.cur = 0;                     // the link of the effect whose demolition is running right now
    this.maxLink = 0; this.maxTargets = 0; this.finales = 0; this.finGain = 0;
    this.seen = {}; this.tip = null;
    this.boost = 0; this.slow = 0; this.toyN = 0;
    this.wave = { t: 0, x: 0, d: 0, link: 0, n: 0 };
    this.arc = { t: 0, n: 0, x: new Float32Array(5), y: new Float32Array(5), d: new Float32Array(5) };
    this.mill = { t: 0, x: 0, d: 0 };
    this.wheel = { t: 0, x: 0, d: 0, vx: 0, r: 0, mesh: null };
    this.ship = { t: 0, x: 0, d: 0, vx: 0, r: 0, mesh: null };
    this.rock = { t: 0 };
    this._near = [];
    this.ringT = 0; this.ringX = 0; this.ringD = 0;
    this.hasKale = game.world.statics.some((p) => p.kale);
  }

  dispose() {
    for (const o of [this.wheel, this.ship]) if (o.mesh) { this.game.plus.group.remove(o.mesh); o.mesh = null; }
    for (const s of this.q) { s.on = false; s.q = null; }
    this.wave.t = this.arc.t = this.mill.t = this.wheel.t = this.ship.t = this.rock.t = this.slow = this.boost = 0;
    this.cur = 0;
  }

  get U() { return this.game.world.townInfo?.U || this.game.ball.r; }

  // ---- entry: CigGame._townHit (every town prop swallowed or smashed)
  hit(p) {
    const g = this.game;
    const theme = g.world.townInfo?.theme;
    if (!this.finales && (p.kale || (p.kule && (theme === 'downtown' || !this.hasKale)))) this._finale(p, theme);
    if (!p.hot) return;
    const kind = p.hot, link = this.cur + 1;
    p.hot = null;
    if (link > MAX_LINK) return;
    this.maxLink = Math.max(this.maxLink, link);
    const st = g.stats;
    if (link > st.townChain) st.townChain = link;
    if (link > 1) {
      g.G.bonusTons += link * 0.02 * g.totalTons();
      g._msg(3, 'ZİNCİR x' + link + '!');
      g._h('track', 'town_chain', { n: g.L.n, links: link });
      g._h('sfx', 'pop', 1, 8 + 4 * link);
      g._h('haptic', 'success');
    }
    if (!this.seen[kind]) {
      this.seen[kind] = 1;
      const S = g._tipSeen(), key = 'hot_' + kind;
      if (!S[key]) { S[key] = 1; try { localStorage.setItem('patpat.cig.tips', JSON.stringify(S)); } catch { /* private mode */ } this.tip = '💡 ' + TIP[kind]; }
    }
    g._h('sfx', 'milestone', 1);
    g._h('burst', p.x, p.y + p.h * 0.7, p.d, 12, 0xffc84a, 8 + p.r, 0.25 + p.r * 0.08, 7);
    this['_' + kind](p, link);
  }

  // a standing town building an effect may take: never the KULE / KALE, never one far bigger than the ball
  _ok(q) { return q.alive && q.twn && (q.kind === 'building' || q.lad) && !q.kule && !q.kale && !q.claim && q.r <= this.game.ball.r * CFG.smashRatio * 1.25; }

  // up to n targets (into this._near), nearest first, the specials before the rest (that is what makes chains)
  _pick(x, d, n, d0, d1, halfW) {
    const st = this.game.world.statics, out = this._near;
    out.length = 0;
    for (let i = 0; i < st.length; i++) {
      const q = st[i];
      if (q.d < d0) continue;
      if (q.d > d1 + 10 * this.U) break;
      if ((!q.hot && (q.d > d1 || Math.abs(q.x - x) > halfW)) || !this._ok(q)) continue;   // (a special is worth a long reach: that is the chain)
      const k = Math.hypot(q.x - x, q.d - d) - (q.hot ? 1000 : 0);
      let j = out.length;
      while (j > 0 && out[j - 1]._k > k) j--;
      if (j < n) { q._k = k; out.splice(j, 0, q); if (out.length > n) out.pop(); }
    }
    return out;
  }

  _queue(q, delay, link, sx, sy, sd, rocket = false, fin = false) {
    for (const s of this.q) {
      if (s.on) continue;
      s.on = true; s.t = -delay; s.q = q; s.link = link; s.sx = sx; s.sy = sy; s.sd = sd; s.x = q.x; s.y = q.y + q.h * 0.5; s.d = q.d; s.rocket = rocket; s.fin = fin;
      q.claim = true;
      return true;
    }
    return false;
  }

  // one building falls to an effect; false = it was already gone, or the finale has had its share of the town
  demolish(q, link, sx, sd, fin) {
    const g = this.game, w = g.world;
    q.claim = false;
    if (!q.alive) return false;
    const tw = q.tw ?? 0;
    if (fin) {
      if (this.finGain + tw > FIN_SHARE * w.townVol) return false;
      this.finGain += tw;
    }
    const dx = q.x - sx, dd = q.d - sd, l = Math.hypot(dx, dd) || 1, v = Math.max(10, g.ball.speed);
    w.topple(q, 0, 1, 0.8, (dx / l) * v, (dd / l) * v);
    g.G.destroyed++;
    this.cur = link;
    g._townHit(q);
    this.cur = 0;
    return true;
  }

  _fire(p, link) {
    const U = this.U, t = this._pick(p.x, p.d, 5, p.d - 0.5 * U, p.d + 6 * U, 6 * U);
    this.maxTargets = Math.max(this.maxTargets, t.length);
    for (let i = 0; i < t.length; i++) this._queue(t[i], 0.35 + 0.15 * i + 0.35, link, p.x, p.y + p.h, p.d, true);   // (launch at 0.35 + 0.15 i, 0.35 s of flight)
  }

  _water(p, link) {
    const W = this.wave, U = this.U;
    W.t = 1.2; W.x = clamp(p.x, -0.5 * U, 0.5 * U); W.d = p.d + 2 * this.game.ball.r; W.link = link; W.n = 0;
    this.boost = 3.2;   // the wave, then 2 s of +15 % speed
    this.game._h('sfx', 'whoosh');
  }

  _toy(p, link) {
    const kind = this.toyN++ % 2 ? 'giant' : 'magnet', plus = this.game.plus;   // (magnet first: the mushroom alone lifts a town's share by 15 points)
    plus._activate(kind, this.game.ball, null);
    plus.T[kind] = 5;
  }

  _power(p, link) {
    const A = this.arc, U = this.U;
    A.n = 1; A.x[0] = p.x; A.y[0] = p.y + p.h * 0.7; A.d[0] = p.d;
    let from = p;
    for (let i = 0; i < 4; i++) {
      const q = this._pick(from.x, from.d, 1, from.d - 1.5 * U, from.d + 6 * U, 6 * U)[0];
      if (!q) break;
      this._queue(q, 0.2 * (i + 1), link, from.x, from.y, from.d);
      A.x[A.n] = q.x; A.y[A.n] = q.y + q.h * 0.7; A.d[A.n] = q.d; A.n++;
      from = q;
    }
    this.maxTargets = Math.max(this.maxTargets, A.n - 1);
    A.t = 0.2 * A.n + 0.35;
  }

  _mill(p, link) {
    const g = this.game, b = g.ball, U = this.U, M = this.mill;
    b.setRadius(Math.min(Math.cbrt(1.06) * b.r, g.L.rCap), true); b.punch(0.12);
    const first = this._pick(p.x, p.d, 1, p.d, p.d + 8 * U, 6 * U)[0];
    M.x = first ? first.x : p.x; M.d = p.d; M.t = 1.1;
    const t = this._pick(M.x, p.d, 3, p.d, p.d + 8 * U, U);
    t.sort((a, c) => a.d - c.d);
    this.maxTargets = Math.max(this.maxTargets, t.length);
    for (let i = 0; i < t.length; i++) this._queue(t[i], 0.25 * (i + 1), link, p.x, p.y, t[i].d - U);
  }

  // ---- the finale: once a town
  _finale(p, theme) {
    const g = this.game, G = g.G, b = g.ball, F = FINALE[theme], U = this.U;
    this.finales++;
    g.stats.finale = F ? F[0] : '';
    this.slow = 1.2;
    if (G.townEnd > 0) G.townEnd = Math.max(G.townEnd, 2.6);
    g._h('photoFlash'); g._h('dust', p.x, p.y, p.d, p.r * 2.2); g._h('shake', 0.7); g._h('hitStop', 0.09);
    g._h('sfx', 'crash', 1); g._h('sfx', 'milestone', 3); g._h('haptic', 'heavy');
    for (let k = 0; k < 8; k++) g._h('burst', p.x + Math.cos(k * TAU / 8) * p.r, p.y + p.h * 0.6, p.d + Math.sin(k * TAU / 8) * p.r, 8, COLS[k % COLS.length], 10 + p.r, 0.25 + p.r * 0.06, 9);
    g._msg(3, F ? F[1] : '💥 KASABA ÇÖKÜYOR!');
    g._h('track', 'town_finale', { theme, id: F ? F[0] : 'collapse' });
    if (!F) return;
    if (F[0] === 'wheel') {
      const W = this.wheel, R = Math.min(b.r * 1.7, 2.4 * U), D = kit('ferris_wheel');
      const lw = g.world.lib.ferris_wheel || p.def, geo = D?.spin || lw.geometry;
      W.mesh = this._mesh(geo, !!(D?.spin || lw.kit || lw.town), R, !D?.spin);
      const side = b.x > 0 ? -1 : 1;   // from the far curb, across the street in front of the ball (on screen from the start)
      W.r = R; W.t = 5; W.x = side * 2.2 * b.r; W.d = b.d + 2 * b.r + R; W.vx = -side * 2.6 * b.r;
    } else if (F[0] === 'galleon') {
      const W = this.ship, D = kit('galleon'), def = D || p.def, R = Math.min(b.r * 1.8, 2.8 * U);   // (the harbour KALE is the galleon itself)
      W.mesh = this._mesh(def.geometry, !!(D || def.kit || def.town), R, false);   // (kit geometry needs the kit material)
      W.r = R; W.t = 2.4; W.x = -2.4 * b.r; W.d = b.d + 2 * b.r + R; W.vx = 2.2 * b.r;   // (it keeps the ball's pace forward and crosses the whole street in front of it)
      const st = g.world.statics;   // the last two rows go with it, from the side it comes from
      for (let i = 0; i < st.length; i++) {
        const q = st[i];
        if (q.d >= p.d - 4 * U && q.d <= p.d + 3 * U && this._ok(q)) this._queue(q, 0.25 + clamp((q.x + 4 * U) / (8 * U), 0, 1) * 1.4, 0, q.x - 3 * U, q.y, q.d, false, true);
      }
    } else {
      this.rock.t = 1.2;
      g._h('sfx', 'whoosh');
    }
  }

  // a model scaled to about radius R, its middle at the origin (the wheel already is; the others stand on their base)
  _mesh(geo, isKit, R, standing) {
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, matFor(isKit));
    m.scale.setScalar(R / geo.boundingSphere.radius);
    m.userData.lift = standing ? geo.boundingSphere.center.y * m.scale.x : 0;
    m.frustumCulled = false;
    this.game.plus.group.add(m);
    return m;
  }

  _sweep(x, d, rx, rd, fin) {
    const st = this.game.world.statics, b = this.game.ball;
    for (let i = 0; i < st.length; i++) {
      const q = st[i];
      if (q.d < d - rd - 30) continue;
      if (q.d > d + rd + 30) break;
      if (this._ok(q) && Math.abs(q.x - x) < rx + q.r * 0.5 && Math.abs(q.d - d) < rd + q.r * 0.5) this.demolish(q, this.cur || 0, x, d - b.r, fin);
    }
  }

  tick(dt) {
    const g = this.game, G = g.G, b = g.ball, w = g.world, U = this.U;
    if (this.tip && !(G.crushT > 0)) { g._msg(3, this.tip); this.tip = null; }
    if (this.boost > 0) this.boost -= dt;
    if (this.slow > 0) { this.slow -= dt / Math.max(0.3, G.timeScale); G.timeScale = Math.min(G.timeScale, 0.35); }
    for (let i = 0; i < this.q.length; i++) {
      const s = this.q[i];
      if (!s.on || (s.t += dt) < 0) continue;
      s.on = false;
      const q = s.q;
      s.q = null;
      if (this.demolish(q, s.link, s.sx, s.sd, s.fin) && s.rocket) {
        for (let k = 0; k < 3; k++) g._h('burst', s.x, s.y + k, s.d, 9, COLS[(i + k) % COLS.length], 11 + q.r, 0.2 + q.r * 0.07, 8);
      }
    }
    const W = this.wave;
    if (W.t > 0) {
      W.t -= dt;
      const d0 = W.d;
      W.d += 1.5 * Math.max(8, b.speed) * dt;
      const st = w.statics;
      for (let i = 0; i < st.length && W.n < MAX_T; i++) {
        const q = st[i];
        if (q.d < d0) continue;
        if (q.d > W.d) break;
        if (!q.lad && this._ok(q) && Math.abs(q.x - W.x) < 1.25 * U + q.r * 0.6 && this.demolish(q, W.link, W.x, q.d - U, false)) { W.n++; this.maxTargets = Math.max(this.maxTargets, W.n); }
      }
      for (let k = 0; k < 2; k++) g._h('puff', W.x + (Math.random() - 0.5) * 2.5 * U, w.groundY(W.x, W.d) + 0.3 * U, -W.d, (Math.random() - 0.5) * U, 1.5 * U, 0, 0.35 * U, 0.5, 0xbfe6ff, 0.7);
    }
    if (this.arc.t > 0) this.arc.t -= dt;
    if (this.mill.t > 0) { this.mill.t -= dt; this.mill.d += Math.max(8, b.speed) * 1.3 * dt; }
    const F = this.wheel;
    if (F.t > 0) {
      F.t -= dt;
      F.d += 0.82 * Math.max(6, b.speed) * dt;   // (the ball closes in: it can be caught)
      F.x += F.vx * dt;
      const lim = 2.4 * b.r;
      if (Math.abs(F.x) > lim) { F.x = Math.sign(F.x) * lim; F.vx = -F.vx; g._h('dust', F.x, w.groundY(F.x, F.d), F.d, F.r * 0.6); g._h('sfx', 'bump', 0.5); }
      this._sweep(F.x, F.d, F.r * 0.8, F.r * 0.3, true);
      const gy = w.groundY(F.x, F.d);
      F.mesh.position.set(F.x, gy + F.r * 0.95, -F.d);
      F.mesh.rotation.set(0, -0.35 * Math.sign(F.vx), F.mesh.rotation.z - (0.7 * b.speed * dt) / F.r);
      F.mesh.position.y -= F.mesh.userData.lift;
      if (Math.hypot(F.x - b.x, F.d - b.d) < b.r + F.r * 0.7) {
        b.setRadius(Math.min(Math.cbrt(1.08) * b.r, g.L.rCap), true); b.punch(0.2);
        g._msg(3, '🎡 DOLABI YUTTUN! +%8');
        g._h('sfx', 'milestone', 3); g._h('haptic', 'success'); g._h('flash', 'gold');
        for (let k = 0; k < 6; k++) g._h('burst', F.x, gy + F.r, F.d, 10, COLS[k % COLS.length], 9 + F.r, 0.2 + F.r * 0.08, 8);
        F.t = 0;
      }
      if (F.t <= 0 || F.d > g.L.length + 40) { F.t = 0; g.plus.group.remove(F.mesh); F.mesh = null; }
    }
    const S = this.ship;
    if (S.t > 0) {
      S.t -= dt;
      S.x += S.vx * dt; S.d += b.speed * dt;
      this._sweep(S.x, S.d, S.r, U, true);
      S.mesh.position.set(S.x, w.groundY(S.x, S.d), -S.d);
      S.mesh.rotation.set(0.05 * Math.sin(S.t * 9), Math.PI / 2, 0.12 * Math.sin(S.t * 6));
      for (let k = 0; k < 2; k++) g._h('puff', S.x - S.r, w.groundY(S.x, S.d) + 0.2 * U, -(S.d + (Math.random() - 0.5) * S.r), -U, 1.2 * U, 0, 0.4 * U, 0.6, 0xf4f8ff, 0.6);
      if (S.t <= 0) { g.plus.group.remove(S.mesh); S.mesh = null; }
    }
    const R = this.rock;
    if (R.t > 0) {
      R.t -= dt;
      const u = clamp(1 - R.t / 1.2, 0, 1), h = (calmMotion() ? 15 : 60) * Math.sin(Math.PI * u);
      b.y = w.groundY(b.x, b.d) + b.r * 0.92 + h;
      for (let k = 0; k < 2; k++) g._h('puff', b.x + (Math.random() - 0.5) * b.r, b.y - b.r * 1.3, -b.d, 0, -6, 0, 0.5 * b.r, 0.5, k ? 0xffa23a : 0xfff0b0, 0.8, 1);
      if (R.t <= 0) this._landRing();
    }
  }

  _landRing() {
    const g = this.game, b = g.ball, w = g.world, U = this.U;
    b.y = w.groundY(b.x, b.d) + b.r * 0.92;
    b.squash(0.35);
    const t = this._pick(b.x, b.d, 24, b.d - 4 * U, b.d + 4 * U, 4 * U);
    for (let i = 0; i < t.length; i++) {
      const q = t[i], dist = Math.hypot(q.x - b.x, q.d - b.d);
      if (dist <= 4 * U + q.r) this._queue(q, (0.25 * dist) / (4 * U), 0, b.x, b.y, b.d, false, true);
    }
    g._h('dust', b.x, w.groundY(b.x, b.d), b.d, 4 * U); g._h('shake', 1); g._h('hitStop', 0.1); g._h('sfx', 'crash', 1); g._h('haptic', 'heavy'); g._h('flash', 'milestone');
    this.wave.t = 0; this.ringT = 0.5; this.ringX = b.x; this.ringD = b.d;
  }

  // CigPlus._draw: S = solid mesh, Gl = glow mesh (additive-looking, unlit)
  draw(S, Gl, TP, t, dt) {
    const g = this.game, w = g.world, U = this.U;
    const gy = (x, d) => w.groundY(x, d);
    for (let i = 0; i < this.q.length; i++) {
      const s = this.q[i];
      if (!s.on || !s.rocket || s.t < -0.35) continue;
      const u = clamp(1 + s.t / 0.35, 0, 1);
      for (let k = 0; k < 5; k++) {   // the head and a tail of sparks
        const v = u - k * 0.07;
        if (v < 0) break;
        const x = s.sx + (s.x - s.sx) * v, d = s.sd + (s.d - s.sd) * v, y = s.sy + (s.y - s.sy) * v + Math.sin(Math.PI * v) * 3 * U, a = (1 - k * 0.18);
        const rr = U * (0.32 - k * 0.045);
        if (!k) S.emit(TP.shot, x, y, -d, t * 9, rr, rr, rr, 0, 0, 1, 0.35, 0.25, 1);
        Gl.emit(TP.sphere, x, y, -d, 0, rr * 1.7, rr * 1.7, rr * 1.7, 0, 0, 1, 0.75 - k * 0.1, 0.2, a);
      }
    }
    const W = this.wave;
    if (W.t > 0) {   // a wall of water across the street: solid deep blue (additive light vanishes on snow) with white foam on top
      const up = clamp((1.2 - W.t) * 6, 0.3, 1);
      for (let i = -4; i <= 4; i++) {   // taller than the ball: a low wave at street level is hidden behind it
        const x = W.x + i * 0.5 * U, h = Math.max(1.5 * U, 1.3 * g.ball.r) * (1 + 0.16 * Math.sin(t * 12 + i * 1.9)) * up, y = gy(x, W.d);
        S.emit(TP.sphere, x, y + h * 0.7, -W.d, 0, 0.46 * U, h, 0.3 * U, 0, 0, 0.08, 0.45, 0.9, 1);
        S.emit(TP.sphere, x, y + h * 1.65, -W.d, 0, 0.4 * U, 0.3 * U, 0.34 * U, 0, 0, 0.95, 0.98, 1, 1);
      }
      Gl.emit(TP.lane, W.x, gy(W.x, W.d) + 0.12, -(W.d - 1.2 * U), 0, 2.5 * U, 1, 2.4 * U, 0, 0, 0.1, 0.45, 0.9, 0.55);
    }
    const A = this.arc;
    if (A.t > 0) {
      for (let i = 1; i < A.n; i++) {
        let px = A.x[i - 1], py = A.y[i - 1], pd = A.d[i - 1];
        for (let k = 1; k <= 4; k++) {   // a jagged bolt: four straight pieces
          const f = k / 4, j = k < 4 ? Math.sin(t * 40 + k * 7 + i) * 0.35 * U : 0;
          const x = A.x[i - 1] + (A.x[i] - A.x[i - 1]) * f + j, y = A.y[i - 1] + (A.y[i] - A.y[i - 1]) * f - j * 0.6, d = A.d[i - 1] + (A.d[i] - A.d[i - 1]) * f;
          const dx = x - px, dz = -(d - pd), len = Math.hypot(dx, dz) || 0.01, rx = -Math.atan2(y - py, len), ry = Math.atan2(dx, dz);
          Gl.emit(TP.lane, (px + x) / 2, (py + y) / 2, -(pd + d) / 2, ry, 0.65 * U, 1, len, rx, 0, 1, 0.55, 0.05, 1);
          Gl.emit(TP.lane, (px + x) / 2, (py + y) / 2 + 0.04 * U, -(pd + d) / 2, ry, 0.24 * U, 1, len, rx, 0, 1, 1, 0.85, 1);
          px = x; py = y; pd = d;
        }
        Gl.emit(TP.sphere, A.x[i], A.y[i], -A.d[i], 0, 0.4 * U, 0.4 * U, 0.4 * U, 0, 0, 1, 0.9, 0.3, 1);
      }
    }
    const M = this.mill;
    if (M.t > 0) {
      const R = 0.95 * U, y = gy(M.x, M.d) + R * 1.05;
      for (let k = 0; k < 4; k++) {
        const a = t * 11 + k * TAU / 4;
        S.emit(TP.ice, M.x + Math.cos(a) * R * 0.55, y + Math.sin(a) * R * 0.55, -M.d, 0, 0.3 * U, 0.55 * R, 0.08 * U, 0, a - Math.PI / 2, 0.62, 0.36, 0.2, 1);
        Gl.emit(TP.ring, M.x, y, -M.d, 0, R, R, R, 0, a, 1, 1, 1, 0.3);
      }
    }
    if (this.ringT > 0) {
      this.ringT -= dt;
      const R = 4 * U * clamp(1 - this.ringT / 0.5, 0.05, 1);
      Gl.emit(TP.ring, this.ringX, gy(this.ringX, this.ringD) + 0.4, -this.ringD, 0, R, R, R, Math.PI / 2, 0, 1, 0.85, 0.4, clamp(this.ringT * 3, 0, 1));
    }
  }
}
