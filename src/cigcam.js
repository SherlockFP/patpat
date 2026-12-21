// cigcam.js — the ÇIĞ camera's framing, on top of main.js updateCamera (which owns smoothing of the position, shake and roll). Pure: numbers in, numbers out,
// no THREE, no allocation. cigFraming(S) is called once a frame with { r, rc, d, dt, state, crushT, finalBroken, plan, town, boss, fx } and returns factors for
// the chase camera's back / up / side offsets, an aim relative to the ball and a fog floor.
//
// Everything here is thought of in ball radii: how far behind (B) and above (H) the ball the camera sits and how far down the screen the ball stands (Y).
//   slope   the chase camera as main.js has it, the ball a little under two thirds down the screen
//   town    low behind the ball, looking down the street: walls and roofs, not a map; the hill with the monument against the sky
//   boss    further out by the boss's own size, so that all of it and all of the ball fit
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const F = { backK: 1, upK: 1, oxK: 1, aheadK: 0, leadK: 1, clearK: 1, aimX: 0, aimUp: 0, aimD: 0, fogNear: 0, fogFar: 0 };
export const TOWN_CAM = { B: 7.9, H: 3.9, Y: 0.67 };
const FAR = 12.5;   // the slope camera's greatest distance, in ball radii
const HALF = Math.tan(40.5 * Math.PI / 180);   // half the usual field of view in play (62 degrees + the speed and size kicks = 78-84)

// main.js updateCamera's own back / up for a ball of radius r, before its speed term: the factors divide by it.
// shortcut: a copy of that formula, make main.js call this one when it is next touched
export function chaseBack(r, r0, n, o) {
  const g = Math.min(3, Math.log2(Math.max(1, r / Math.max(0.3, r0))));
  const z = (1 + 0.4 * clamp((r - 1) / 8, 0, 1) + 0.045 * clamp(r - 9, 0, 14)) * (1 + 0.5 * g) * (1 + 0.15 * Math.min(3, Math.max(0, Math.log2(r0 / 2)))) * (n && n <= 5 ? 0.72 : 0.82) * (1 - 0.2 * clamp((2.2 - r) / 1.4, 0, 1));
  o.b = (6.8 + r * 2.5) * z; o.u = (6.4 + r * 3.5) * z;
  return o;
}

const base = { b: 1, u: 1 }, cur = { B: 7, H: 8, Y: 0.6, t: 0 };
let plan = null, was = '', lastD = 0;

export function cigFraming(S) {
  const P = S.plan, r = S.r, rc = S.rc || r;
  if (S.state !== 'play') { was = S.state; F.backK = F.upK = F.oxK = F.leadK = F.clearK = F.aheadK = 1; F.aimX = F.aimUp = F.aimD = 0; F.fogNear = F.fogFar = 0; return F; }
  chaseBack(rc, P ? P.r0 : 0.8, P ? P.n : 0, base);
  let B = base.b / rc, H = base.u / rc, Y = 0.63, t = 0, push = 1;
  const D = Math.hypot(B, H), near = Math.min(1, FAR / D);   // a giant ball's camera may not run away from it (19 radii out on the last mountains: a dot on an empty sheet)
  B *= near; H *= near;
  F.fogNear = F.fogFar = 0;
  if (P && P.town) {
    t = ease((S.d - (P.dF - 420)) / 220);
    const k = ease((S.d - (P.dF - 430)) / 100);
    if (k > 0) {   // the haze lets go of the town: its far end is never washed out
      const far = (S.town ? S.town.far : P.length + 8 * P.town.Ut) - S.d + 6 * r;
      F.fogNear = k * Math.max(0.8 * far, 60); F.fogFar = k * (far * 1.5 + 260);
    }
    B += (TOWN_CAM.B - B) * t; H += (TOWN_CAM.H - H) * t; Y += (TOWN_CAM.Y - Y) * t;
    if (S.crushT > 0) push = 1 - 0.12 * clamp(S.crushT / 0.5, 0, 1);   // houses are falling: a small push in
  }
  const boss = S.boss;
  if (boss && boss.alive !== false && boss.d > S.d - boss.r) {
    const far = Math.max(250, 9 * r), k = ease((far - (boss.d - S.d)) / (0.64 * far)), q = boss.r / r;
    B += (Math.max(7.6, 5.4 + 2.2 * q) - B) * k; H += (Math.max(6.6, 4.6 + 2 * q) - H) * k; Y += (0.74 - Y) * k;   // (high enough to see it over the ball)
    F.fogNear = Math.max(F.fogNear, k * (boss.d - S.d + 6 * boss.r));
    F.fogFar = Math.max(F.fogFar, F.fogNear * 2);
  } else if (S.fx && !S.fx.dead) { B *= 1.1; H *= 1.28; }   // (a boss of the endless slope: higher, to keep the traps readable)
  // 0.6 s to settle; a new run, a warp or the first frame of play starts in place
  const a = P !== plan || was !== 'play' || Math.abs(S.d - lastD) > 60 + 4 * r ? 1 : 1 - Math.exp(-S.dt / 0.22);
  plan = P; was = 'play'; lastD = S.d;
  cur.B += (B * push - cur.B) * a; cur.H += (H * push - cur.H) * a; cur.Y += (Y - cur.Y) * a; cur.t += (t - cur.t) * a;
  F.backK = cur.B * rc / base.b; F.upK = cur.H * rc / base.u;
  F.oxK = 1 - 0.3 * cur.t; F.clearK = 1 - 0.55 * cur.t; F.leadK = 1 - 0.5 * cur.t;
  // the aim: straight ahead of the ball at the pitch that puts the ball at Y of the screen's height (aheadK 0: relative to the ball itself)
  const L = 6 * r, pitch = Math.atan2(cur.H, cur.B) - Math.atan((2 * cur.Y - 1) * HALF);
  F.aheadK = 0; F.aimD = L; F.aimUp = cur.H * rc - Math.tan(pitch) * (cur.B * rc + L);
  return F;
}
