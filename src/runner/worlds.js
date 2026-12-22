// RUSH WORLDS: what the region chapters (TENTE, AYNA GÖLÜ, TAŞ KAPI, BUZ ORGU), the new running sections (DAM KOŞUSU, BALON KERVANI,
// DÖNME DOLAP) and the Macera act rules add to the road: their obstacle kinds, their row layouts and their roadside dressing.
// obstacles.js calls install() once. A rule is a flag on the chapter def / level.rule: awn, organ, doors, dolap (rows), dress (scenery).
import { kit } from '../assets.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };
const h01 = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };

/** which rows a rule lays instead of the usual patterns, or null */
export const rowKind = (cd) => (!cd ? null : cd.awn ? 'awn' : cd.organ ? 'organ' : cd.doors ? 'doors' : cd.dolap ? 'dolap' : null);
/** seconds between two rows at the design speed: never two seconds without a decision */
export const ROW_SECS = { awn: 0.85, organ: 1.0, doors: 1.15, dolap: 1.2 };
export const AWN_H = 0.9, AWN_CHAIN = 3;

// ---------- roadside dressing: m = kit model, every = metres between places, x = [near, far] metres beyond the road edge, sc = [min, max] scale,
// y = height (null: sunk so the top stands y0 over the road), yaw: 'in' faces the road, 'along' runs with it; both = a model on both sides
const DRESS = {
  tente: [
    { m: 'awning_stall', every: 9, x: [2.2, 3.6], sc: [1.1, 1.3], y: -0.2, yaw: 'in' },
    { m: 'lantern_string', every: 16, x: [1.0, 1.4], sc: [1, 1], y: 0.4, yaw: 'along', both: true },
  ],
  ikiz: [
    { m: 'flamingo', cap: 64, every: 7, x: [0.8, 5], sc: [1.4, 2], y: -0.1, both: true },
    { m: 'salt_cone', every: 15, x: [3, 9], sc: [1.6, 2.8], y: -0.2 },
    { m: 'wood_pier', every: 34, x: [2.6, 3], sc: [1, 1], y: -0.3 },
  ],
  kapi: [
    { m: 'carved_arch', every: 30, x: [4.5, 6], sc: [0.9, 1.2], y: -0.4, yaw: 'in' },
    { m: 'clay_jar', every: 8, x: [0.7, 2], sc: [1.1, 1.7], y: 0 },
    { m: 'torch_niche', every: 12, x: [0.5, 0.7], sc: [1.6, 1.6], y: 0.2, yaw: 'in', both: true },
  ],
  org: [
    { m: 'organ_pipe', cap: 96, every: 5, x: [1.4, 6], sc: [1.1, 1.9], y: -0.3, both: true, tall: 1.4 },
  ],
  dam: [
    { m: 'house_cottage', every: 14, x: [3.4, 4.4], sc: [0.75, 0.85], y: null, y0: 1.6, yaw: 'in', both: true },
    { m: 'house_bakery', every: 17, x: [9, 11], sc: [0.75, 0.85], y: null, y0: 2.4, yaw: 'in', both: true },
  ],
  balon: [
    { m: 'balloon_coral', every: 34, x: [6, 11], sc: [0.62, 0.85], y: -8, bob: 1, cap: 8 },
    { m: 'balloon_teal', every: 47, x: [7, 13], sc: [0.62, 0.85], y: -7, bob: 1, cap: 8 },
  ],
  dolap: [
    { m: 'ferris_wheel', every: 85, x: [11, 13], sc: [0.8, 0.9], y: -5, cap: 3 },
    { m: 'gondola_cabin', every: 13, x: [1.8, 2.8], sc: [0.8, 0.95], y: 0, bob: 0.25, both: true },
  ],
};
/** every kit model a dressing or a kind below asks for */
export const WORLD_MODELS = [...new Set(Object.values(DRESS).flatMap((a) => a.map((d) => d.m)).concat('stone_door', 'gondola_cabin', 'organ_pipe', 'carved_arch'))];

export function install(Obstacles, KIND, { ev, lanes }) {
  // ---------- obstacle kinds ----------
  // a kit model standing beside the road (no collision)
  KIND.prop = {
    build(ob) {
      ob.hc = 0; ob.tough = 0; ob.color = 0xffffff;
      ob.p0 = this._part(ob, ob.pool, 0xffffff, ob.u, ob.h0, ob.yaw, 0, ob.sc, ob.sc * ob.tall, ob.sc);
      if (ob.spinPool) ob.p1 = this._part(ob, ob.spinPool, 0xffffff, ob.u + ob.hub[0] * ob.sc, ob.h0 + ob.hub[1] * ob.sc, ob.yaw, 0, ob.sc, ob.sc, ob.sc, 0, 0, ob.hub[2] * ob.sc);
    },
    anim(ob) {
      if (ob.spinPool) this._repart(ob.p1, ob.p1.u, ob.p1.h, ob.yaw, this.time * 0.35, ob.sc, ob.sc, ob.sc, 0, 0, ob.p1.oz);
      else if (ob.bob) this._repart(ob.p0, ob.u, ob.h0 + ob.bob * Math.sin(this.time * 0.9 + ob.s), ob.yaw, 0.03 * Math.sin(this.time * 0.7 + ob.s), ob.sc, ob.sc * ob.tall, ob.sc);
    },
    hit() {},
  };

  // TENTE: a low striped canopy that throws the ball to the next one (runner.js awningBounce aims the flight at ob.next)
  KIND.awning = {
    build(ob) {
      ob.hc = AWN_H; ob.tough = 0; ob.color = 0xff6a4a; ob.sq = 0;
      ob.slats = [-2, -1, 0, 1, 2].map((i) => this._part(ob, 'box', i & 1 ? 0xfff2dd : ob.gold ? 0xffc22e : 0xf0533c, ob.u + i * 0.42, AWN_H - 0.08 - Math.abs(i) * 0.02, 0, 0, 0.42, 0.16, 4.2));
      for (const sg of [-1, 1]) {
        this._part(ob, 'box', 0x7a5236, ob.u + sg * 1.0, AWN_H * 0.45, 0, 0, 0.12, AWN_H * 0.9, 0.12, 0, 0, 1.9);
        this._part(ob, 'box', 0x7a5236, ob.u + sg * 1.0, AWN_H * 0.45, 0, 0, 0.12, AWN_H * 0.9, 0.12, 0, 0, -1.9);
      }
      this._part(ob, 'chev', 0xffd23a, ob.u, AWN_H + 0.04, 0, 0, 1.3, 1, 1.4);
      this._part(ob, 'shadow', 0xffffff, ob.u, 0.03, 0, 0, 2.4, 1, 5);
    },
    anim(ob) {
      if (ob.sq <= 0) return;
      ob.sq = Math.max(0, ob.sq - 0.06);
      const k = Math.sin(ob.sq * Math.PI * 3) * ob.sq * 0.45;
      ob.slats.forEach((p, j) => this._repart(p, p.u, AWN_H - 0.08 - Math.abs(j - 2) * 0.02 - k, 0, 0, 0.42, 0.16, 4.2));
    },
    hit(ob, ball, events, t) {
      if (t < ob.cdUntil || ball.vh > 1.5 || ball.h - ball.r > 2.1 || Math.abs(ball.s - ob.s) > 3.4 || Math.abs(ball.u - ob.u) > 1.2 + ball.r * 0.25) return;
      ob.cdUntil = t + 1; ob.sq = 1;
      const e = ev(events, 'pad');
      e.kind = 'awning'; e.value = ob.step; e.x = ob.next; e.power = AWN_H;
    },
  };

  // ORG: one row of ice pipes. ob.up = the lanes that rise. tau = seconds to contact: quiet stubs, then the rims light, then they stand.
  // The row is locked more than a second before contact, so it reads with the sound off.
  KIND.organ = {
    build(ob) {
      ob.hc = 1.1; ob.tough = 4; ob.color = 0x8fe8ff; ob.k = 0; ob.lit = 0; ob.passed = false;
      const L = lanes();
      ob.pipes = []; ob.rims = [];
      for (let l = 0; l < L.length; l++) {
        const up = (ob.up >> l) & 1;
        ob.pipes.push(this._part(ob, ob.pool, up ? 0xffffff : 0x9ccfee, L[l], -0.05, 0, 0, 1.35, up ? 0.12 : 0.05, 1.35));
        ob.rims.push(this._part(ob, 'ring', up ? 0x2a7ac8 : 0x6fd8ff, L[l], 0.07, 0, 0, up ? 0.9 : 0.7, 0.5, up ? 0.9 : 0.7));
      }
    },
    anim(ob) {
      const tau = (ob.s - this.lastS) / Math.max(8, this.ballVs);
      const lit = tau < 1.7 ? 1 : 0;
      if (lit !== ob.lit) { ob.lit = lit; ob.rims.forEach((p, l) => { if ((ob.up >> l) & 1) this._col(p.key, p.idx, lit ? 0xff6a2e : 0x2a7ac8, lit ? 1.5 : 1); }); }
      const k = smooth((1.15 - tau) / 0.16);
      if (k !== ob.k) {
        ob.k = k;
        ob.pipes.forEach((p, l) => { if ((ob.up >> l) & 1) this._repart(p, p.u, -0.05, 0, 0, 1.35, 0.12 + 0.62 * k, 1.35); });
      }
      // (a rim behind the ball would sweep past the lens and fill the screen: gone)
      if (lit) ob.rims.forEach((p, l) => { if (!((ob.up >> l) & 1)) return; const q = tau < 0 ? 0 : 0.9 + 0.22 * this.pulse; this._repart(p, p.u, 0.07 + 2.25 * ob.k, 0, 0, q, 0.6 * Math.sign(q), q); });
    },
    hit(ob, ball, events, t) {
      const L = lanes();
      if (ob.k > 0.5) for (let l = 0; l < L.length; l++) {
        if (!((ob.up >> l) & 1)) continue;
        const H = this._cyl(ball, ob.s, L[l], 0.72, 2.2);
        if (H) this._hit(ob, ball, events, H.ds, H.du);
      }
      if (!ob.passed && ball.s > ob.s + 1) {
        ob.passed = true;
        if (!ob.hitDone) { const e = ev(events, 'pickup'); e.kind = 'note'; e.value = 1; e.s = ob.s; }
      }
    },
  };

  // TAŞ KAPI / DÖNME DOLAP: a round stone door rolls (a cabin swings) in from the side and stops over one or two lanes. Locked 0.7 s before contact.
  KIND.door = {
    build(ob) {
      ob.hc = 1.2; ob.tough = 5; ob.color = ob.cabin ? 0xff8a5a : 0xb89a7a; ob.started = false;
      const L = lanes();
      ob.wheels = [];
      for (let l = 0; l < L.length; l++) {
        if (!((ob.lanes >> l) & 1)) continue;
        const q = { l, u: L[l] + ob.dir * 9 };
        q.p = this._part(ob, ob.pool, 0xffffff, q.u, ob.cabin ? 0 : 1.2, 0, 0, ob.sc, ob.sc, ob.sc, 0, -ob.hh, 0);
        q.sh = this._part(ob, 'shadow', 0xffffff, L[l], 0.03, 0, 0, 2.3, 1, 1.5);
        q.warn = this._part(ob, 'chev', 0xff5a2a, L[l], 0.08, 0, 0, 1.3, 1, 1.4, 0, 0, 5);
        ob.wheels.push(q);
      }
    },
    anim(ob) {
      const tau = (ob.s - this.lastS) / Math.max(8, this.ballVs);
      if (!ob.started && tau < 1.8 && tau > 0) { ob.started = true; this.warnQ.push('rumble', 1, tau); }
      const x = smooth((1.8 - tau) / 1.1), L = lanes();
      for (const q of ob.wheels) {
        const off = ob.dir * 9 * (1 - x);
        q.u = L[q.l] + off;
        if (ob.cabin) this._repart(q.p, q.u, 0, 0, 0.12 * Math.sin(this.time * 4 + q.l), ob.sc, ob.sc, ob.sc);
        else this._repart(q.p, q.u, 1.2, 0, off / 1.2, ob.sc, ob.sc, ob.sc, 0, -ob.hh, 0);
      }
    },
    hit(ob, ball, events) {
      for (const q of ob.wheels) {
        const H = this._aabb(ball, ob.s - 0.4, ob.s + 0.4, q.u - 0.95, q.u + 0.95, 0, 2.4);
        if (H && (H.ds !== 0 || H.du !== 0)) this._hit(ob, ball, events, H.ds, H.du);
      }
    },
  };

  // TAŞ KAPI: a low arch over one lane. A small ball (size 2 or less) squeezes through and is paid for the short cut.
  // shortcut: a bigger ball rolls through it unpaid; a real side tunnel would need a second road in track.js.
  KIND.burrow = {
    build(ob) {
      ob.hc = 1; ob.tough = 0; ob.color = 0xffc878; ob.done = false;
      this._part(ob, ob.pool, 0xffffff, ob.u, -0.1, 0, 0, 0.34, 0.42, 0.6);
      for (let i = 0; i < 3; i++) this._part(ob, 'chev', 0xffd23a, ob.u, 0.09, 0, 0, 1.2, 1, 1.2, 0, 0, 3 + i * 2.2);
      this._part(ob, 'lamp', 0xffd27a, ob.u, 2.35, 0, 0, 0.45, 0.45, 0.45);
    },
    hit(ob, ball, events) {
      if (ob.done || ball.s < ob.s) return;
      ob.done = true;
      if (Math.abs(ball.u - ob.u) < 1.1 && ball.size <= 2.01) { const e = ev(events, 'pickup'); e.kind = 'burrow'; e.value = 1; e.s = ob.s; e.u = ob.u; }
    },
  };

  Object.assign(Obstacles.prototype, {
    /** the instance pool of a kit model (made on first use), or null while its pack is not in */
    _kitPool(name, cap = 40, part = 'geometry', tag = '') {      // (tag: the roadside keeps its own pool, it must never take the rows' instances)
      const key = 'k_' + tag + name + (part === 'spin' ? '_spin' : '');
      if (this.pool[key]) return key;
      const K = kit(name), g = K && K[part];
      if (!g) return null;
      this.G[key] = g.clone();      // (dispose() frees every G entry: the kit's own geometry stays)
      this._mkPool(key, [key, 'lit', cap]);
      return key;
    },

    /** scenery beside the road of one piece; deterministic in (seed, place along the track) */
    _dress(plan, p, name) {
      const list = DRESS[name];
      if (!list || p.kind === 'portal' || p.kind === 'finish' || p.kind === 'junction') return;
      const hw = p.hw || 3.5, seed = this.seed % 977;
      for (let j = 0; j < list.length; j++) {
        const d = list[j], pool = this._kitPool(d.m, d.cap);
        if (!pool) continue;
        const K = kit(d.m), spin = K.spin ? this._kitPool(d.m, d.cap, 'spin') : null;
        for (let k = Math.ceil(p.s0 / d.every); k * d.every < p.s1; k++) {
          for (const sg of d.both ? [-1, 1] : [h01(k, j + seed) < 0.5 ? -1 : 1]) {
            const r = (i) => h01(k * 7 + sg, j * 13 + i + seed);
            const sc = d.sc[0] + (d.sc[1] - d.sc[0]) * r(1), s = k * d.every + (d.both && sg > 0 ? d.every * 0.5 : 0);
            if (s >= p.s1) continue;
            const bx = K.bbox, half = bx ? Math.max(bx[3], -bx[0], bx[5], -bx[2]) * sc : K.radius * sc * 0.6;      // (the near face stays off the road)
            const u = sg * (hw + d.x[0] + (d.x[1] - d.x[0]) * r(2) + (d.yaw === 'along' ? 0 : half * 0.7));
            const yaw = d.yaw === 'in' ? -sg * Math.PI / 2 : d.yaw === 'along' ? Math.PI / 2 : d.m === 'ferris_wheel' ? -sg * 0.35 : r(3) * TAU;
            const tall = d.tall ? 0.7 + r(4) * d.tall : 1;
            const h0 = d.y === null ? d.y0 - K.height * sc : d.y;
            this._mk(plan, { kind: 'prop', s, u, ext: 3, pool, sc, yaw, h0, tall, bob: d.bob || 0, spinPool: spin, hub: K.hub });
          }
        }
      }
    },

    _worldRow(plan, s, free, ext, jump, route) {
      const row = { s, ext, free, jump, route, pat: 'world', tm: 0, ph: 0, pi: 0, lethal: false, hard: false, hardN: 0, vert: false };
      plan.rows.push(row); this.rowsLog.push(row);
      this._carry = { s, ext, route, free, jump, pat: 'world', lethal: false, hardN: 0, persist: [], ph: null };
    },

    /** the rows of a rule on one plain piece, on a clock that runs across pieces (ROW_SECS apart at the design speed) */
    _worldRows(plan, kind, sA, sB) {
      const T = this.track, L = lanes(), NL = L.length, rng = plan.rng;
      const vd = (s) => (T.vGen ? T.vGen(s) : 1.1 * T.speedAt(s));
      let W = this._wr;
      if (!W || W.kind !== kind || sA - W.s > 60) W = this._wr = { kind, s: sA + 4, lane: NL >> 1, n: 0, step: 0 };      // (first piece, or a gap piece in between)
      let s = Math.max(W.s, sA, this._clock || 0);      // (never tighter than the rows before it)
      const step = () => { const a = W.lane + (rng.chance(0.5) ? 1 : -1); W.lane = a < 0 || a >= NL ? 2 * W.lane - a : a; return W.lane; };      // (always one lane over: a decision every row)
      const flakes = (a, b, uA, uB, h = 0.95) => { for (let x = a; x < b; x += 3) this._pickup('flake', x, uA + (uB - uA) * smooth((x - a) / ((b - a) * 0.6)), h); };
      while (s < sB) {
        const D = vd(s) * ROW_SECS[kind], prev = W.lane;
        if (kind === 'awn') {
          W.step = W.step >= AWN_CHAIN ? 1 : W.step + 1;
          const lane = W.step === 1 ? W.lane : step(), last = W.step === AWN_CHAIN;
          this._mk(plan, { kind: 'awning', s, u: L[lane], ext: 4, step: W.step, next: last ? 0 : s + D, gold: last });
          this._worldRow(plan, s, (1 << NL) - 1, 4, false, lane);
          if (!last) {      // the flake arc to the next canopy, and a cart in the street under the flight
            for (let i = 2; i < 8; i++) { const k = i / 9; this._pickup('flake', s + D * k, L[lane], AWN_H + 1 + 8.4 * k * (1 - k)); }
            const other = (lane + 1 + rng.int(0, NL - 2)) % NL;
            this._static(plan, rng.chance(0.5) ? 'crate' : 'sled', s + D * 0.5, L[other], { sc: 1 });
            s += D;
          } else {
            this._pickup('gem', s + D * 0.45, L[lane], 2.6);
            flakes(s + D * 0.7, s + D * 1.2, L[lane], L[lane]);
            s += D * 1.35;
          }
          continue;
        }
        const open = step();
        if (kind === 'organ') {
          W.n++;
          let up = ((1 << NL) - 1) & ~(1 << open);
          if (!(W.n & 1)) up &= ~(1 << ((open + 1 + (W.n >> 1) % (NL - 1)) % NL));      // the beat: two pipes, then one, ...
          this._mk(plan, { kind: 'organ', s, u: 0, ext: 2, up, pool: this._kitPool('organ_pipe', 48) || 'cyl' });
          this._worldRow(plan, s, ((1 << NL) - 1) & ~up, 1.5, false, open);
        } else {
          W.n++;
          const cabin = kind === 'dolap', two = !cabin && !(W.n % 3 === 0);
          const dir = open === 0 ? 1 : open === NL - 1 ? -1 : rng.chance(0.5) ? 1 : -1;
          let shut = 0;
          for (let l = dir > 0 ? NL - 1 : 0, n = 0; n < (two ? 2 : 1) && l >= 0 && l < NL; l -= dir) if (l !== open) { shut |= 1 << l; n++; }
          const pool = this._kitPool(cabin ? 'gondola_cabin' : 'stone_door', 24), K = pool && kit(cabin ? 'gondola_cabin' : 'stone_door');
          const sc = K ? (cabin ? 2.4 : 2.35) / K.height : 1;
          if (pool) {
            this._mk(plan, { kind: 'door', s, u: 0, ext: 2, lanes: shut, dir, cabin, pool, sc, hh: cabin ? 0 : K.height * sc / 2 });
            this._worldRow(plan, s, ((1 << NL) - 1) & ~shut, 1.5, false, open);
          } else {      // (the pack is not in yet: a crate stands where the door would)
            const l = dir > 0 ? NL - 1 : 0;
            this._static(plan, 'crate', s, L[l], { sc: 1 });
            this._worldRow(plan, s, ((1 << NL) - 1) & ~(1 << l), 1.5, false, open);
          }
          if (!cabin && W.n % 4 === 2 && s + D * 0.55 < sB) {      // the burrow: a short cut with a double line of flakes behind it
            const arch = this._kitPool('carved_arch', 6);
            if (arch) {
              const u = L[open];
              this._mk(plan, { kind: 'burrow', s: s + D * 0.42, u, ext: 3, pool: arch });
              for (let x = s + D * 0.5; x < s + D * 0.9; x += 1.6) this._pickup('flake', x, u, 0.8, { value: 2 });
            }
          }
        }
        flakes(s - D * 0.75, s - 2, L[prev], L[open]);
        s += D;
      }
      W.s = s;
      this._clock = Math.max(this._clock || 0, s);
    },

    /** AYNA GÖLÜ: a flake line in one outer lane and the same line mirrored in the other: stand off centre and both balls eat */
    _mirrorLines(plan, p) {
      const L = lanes(), k = Math.floor(p.s0 / 26);
      for (let s = k * 26; s < p.s1; s += 26) {
        if (s < p.s0 + 4) continue;
        const sg = h01(s, this.seed % 977) < 0.5 ? 0 : L.length - 1;
        for (let x = s; x < s + 9 && x < p.s1; x += 2.4) for (const u of [L[sg], -L[sg]]) if (!this._rowConflict(plan, x, u)) this._pickup('flake', x, u, 0.95);
      }
    },

    /** the run's rare visitor (a friend by the road with a present) or its flake shower, ~s metres along the track */
    surprise(model, s) {
      const L = lanes(), plan = { batch: [] };
      const lane = L[(this.seed & 1) ? 0 : L.length - 1];
      if (!model) {      // ALTIN YAĞMURU: a wide snake of flakes across all lanes
        for (let i = 0; i < 46; i++) this._pickup('flake', s + i * 1.7, Math.sin(i * 0.33) * L[L.length - 1], 0.95 + 0.5 * Math.abs(Math.sin(i * 0.5)));
      } else {
        const pool = this._kitPool(model, 4);
        if (pool) {
          const air = model.startsWith('balloon'), K = kit(model), sc = (air ? 6 : 3.6) / K.height, sg = Math.sign(lane) || 1;
          // right at the road's edge and up on the bank: further out a phone's narrow view loses it before you arrive
          this.obs.push(this._mk(plan, { kind: 'prop', s: s + 3, u: sg * (L[L.length - 1] + (air ? 2.4 : 1.8)), ext: 4, pool, sc, yaw: -sg * 0.5, h0: air ? 1.6 : 0.9, tall: 1, bob: air ? 0.5 : 0.1, spinPool: null }));
          this.obs.sort((a, b) => a.s - b.s);
        }
        for (let x = s - 16; x < s - 3; x += 2.6) this._pickup('flake', x, lane, 0.95);
        const k = this._pickup('gem', s, lane, 1.3, { sc: 2.6, rad: 1.2 });
        if (k) k.kind = 'visit';
      }
      this._sortPicks();
    },
  });
}
