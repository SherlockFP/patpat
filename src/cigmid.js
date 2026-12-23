// cigmid.js — the mid-mountain event, between two gates (lazy, with the town chunk): HALKA (weave through gold rings) or KAÇAK KARTOPU (run down a
// fleeing golden ball). Winning it buys MID_TOWN_SECS more seconds of town. Nothing to hit, nothing lost by ignoring it.
export const MID_TOWN_SECS = 3, MID_RINGS = 5;
export const RUN_T = 3.6, DODGE_T = 0.9, DODGE_X = 0.42;

// pure: where on the mountain the event runs, or null (bosses, the daily, TERS, ŞİMŞEK and the train mountains keep their own shape)
export function midSlot(L) {
  if (!L || L.n < 6 || L.boss || L.daily || L.ters || (L.mod && L.mod.id === 'blitz') || L.rule === 'train' || !L.town || L.gates.length < 2) return null;
  const i = Math.max(1, Math.floor((L.gates.length - 1) / 2)), d0 = L.gates[i - 1].d + 40, len = L.gates[i].d - d0 - 40;
  return len < 120 ? null : { d0, len, kind: L.n % 2 ? 'rings' : 'runaway' };
}
export const midFor = (game) => { const S = midSlot(game.L); return S && new Mid(game, S); };

export class Mid {
  constructor(game, S) {
    this.game = game;
    Object.assign(this, S);
    this.on = false; this.done = false; this.got = 0; this.t = 0;
    this.rings = null; this.x = 0; this.d = 0; this.R = 0;
  }

  _x(k) { const g = this.game; return 0.4 * g.world.halfWidth(this.d0) * Math.sin(k * 2.1 + g.L.n); }

  _start() {
    const g = this.game, b = g.ball;
    this.on = true; this.t = 0;
    this.R = 1.4 * b.r + 1.5;
    const step = Math.min(0.8 * b.speed, this.len / (MID_RINGS + 0.5));   // (about 0.8 s from ring to ring where the stage is long enough)
    if (this.kind === 'rings') this.rings = Array.from({ length: MID_RINGS }, (_, i) => ({ d: b.d + (i + 1) * step, x: this._x(i), got: false, passed: false }));
    else {
      this.R = 0.7 * b.r + 0.4; this.gap0 = this.gap = 14 + 6 * b.r; this.d = b.d + this.gap; this.dodged = false; this.near = 0;
      this.x = this.to = (b.x > 0 ? -1 : 1) * 0.4 * g.world.halfWidth(b.d);   // it waits on the other side
    }
    g._msg(3, this.kind === 'rings' ? '⭕ HALKALAR: hepsinden geç, kasabada +3 SN!' : '🌟 KAÇAK KARTOPU! Yakala, kasabada +3 SN!');
    g._h('sfx', 'milestone', 1);
  }

  _end(won) {
    const g = this.game, G = g.G;
    this.on = false; this.done = true;
    if (!won) { if (this.kind === 'runaway') g._msg(2, 'Kaçtı!'); return; }
    G.midBonus = MID_TOWN_SECS;
    G.comboCoins = (G.comboCoins | 0) + 20;
    G.bonusTons += 0.05 * g.totalTons();
    g._msg(3, this.kind === 'rings' ? '⭕ HEPSİ TAMAM! +20 ❄️' : '🌟 YAKALADIN! +20 ❄️');
    g._h('sfx', 'milestone', 3); g._h('flash', 'gold'); g._h('haptic', 'success');
  }

  tick(dt) {
    const g = this.game, G = g.G, b = g.ball;
    if (this.done || G.state !== 'play' || G.finalBroken) return;
    if (!this.on) { if (b.d >= this.d0 && b.d < this.d0 + 60) this._start(); return; }
    this.t += dt;
    if (this.kind === 'rings') {
      let left = 0;
      for (const o of this.rings) {
        if (o.passed) continue;
        if (b.d < o.d) { left++; continue; }
        o.passed = true;
        if (Math.abs(b.x - o.x) < Math.max(this.R, b.r)) {
          o.got = true; this.got++;
          G.comboCoins = (G.comboCoins | 0) + 2;
          g._h('sfx', 'pop', 1, 6 + 3 * this.got); g._h('haptic', 'light');
          g._h('burst', o.x, b.y + b.r, o.d, 8, 0xffd45a, 6 + b.r, 0.2 + 0.1 * b.r, 6);
        }
      }
      if (!left) this._end(this.got === MID_RINGS);
      return;
    }
    // the runaway: it closes in for RUN_T s; DODGE_T s before you touch it jumps away from your side, and you get that one chance
    const hw = g.world.halfWidth(b.d);
    if (this.gap > 0) {
      this.gap = Math.max(0, this.gap0 * (1 - this.t / RUN_T));
      if (!this.dodged && this.t >= RUN_T - DODGE_T) {
        this.dodged = true;
        let side = this.x >= b.x ? 1 : -1;
        if (Math.abs(this.x + side * DODGE_X * hw) > 0.7 * hw) side = -side;
        this.to = this.x + side * DODGE_X * hw;
        g._h('sfx', 'whoosh');
      }
      this.x += (this.to - this.x) * Math.min(1, 7 * dt);
      this.d = b.d + this.gap;
      if (Math.abs(b.x - this.x) < 1.3 * b.r + this.R) this.near += dt;   // (you have to have chased it, not only be crossed by it)
      if (this.gap > 0) return;
      const won = Math.abs(b.x - this.x) < 0.55 * b.r + 0.3 * this.R && this.near > 0.4 * RUN_T;
      if (won) g._h('burst', this.x, b.y + b.r, this.d, 20, 0xffd45a, 8 + b.r, 0.2 * b.r + 0.2, 8);
      this.won = won;
      this._end(won);
    }
  }

  draw(S, Gl, TP, t) {
    if (!this.on) return;
    const g = this.game, w = g.world, b = g.ball, R = this.R;
    if (this.kind === 'rings') {
      for (const o of this.rings) if (!o.passed) Gl.emit(TP.ring, o.x, w.groundY(o.x, o.d) + R, -o.d, 0, R, R, R, 0, 0, 1, 0.8, 0.15, 1);
      return;
    }
    const y = w.groundY(this.x, this.d) + R;
    S.emit(TP.sphere, this.x, y, -this.d, 0, R, R, R, 0, 0, 1, 0.72, 0.05, 1);   // (solid: a glow sphere vanishes into the snow)
    Gl.emit(TP.ring, this.x, y, -this.d, 0, 1.5 * R, 1.5 * R, 1.5 * R, 0, t * 3, 1, 0.9, 0.5, 0.9);
    Gl.emit(TP.beam, this.x, y, -this.d, 0, 0.4 * R, 8 * R + 3 * b.r, 0.4 * R, 0, 0, 1, 0.8, 0.2, 0.7);
  }
}
