// cigcam.js — the ÇIĞ camera's framing. Pure: numbers in, numbers out, no THREE, no allocation. cigFraming(S) is called once a frame of play with
// { r, rc, d, dt, state, crushT, plan, town, boss, fx, fov (degrees), aspect } and returns where the lens sits behind (back) and above (up) the ball in metres,
// how far down the screen the ball rests (Y) and a fog floor. main.js cigPlayCamera carries the lens WITH the ball (no lag at speed) and pitches it so the ball stays at Y.
//
// One idea: the ball is always the same size on the screen and in the same place; the world shrinks around it as it grows.
//   slope   DIAM of the screen's height, seen from ELEV above, two thirds down the screen
//   town    lower behind the ball, looking down the street: walls and roofs, not a map
//   boss    a little further out by the boss's own size
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const F = { back: 0, up: 0, Y: 0.66, townK: 0, fogNear: 0, fogFar: 0 };
const DIAM = 0.11, WIDE = 0.125, ELEV = 34 * Math.PI / 180, SMALL = 1.25;   // (a ball under 1.25 m is framed as if it had that size: more road for the smallest, fastest-feeling ball)
export const TOWN_CAM = { elev: 25 * Math.PI / 180, Y: 0.68, D: 0.92 };
const cur = { D: 10, E: ELEV, Y: 0.66, t: 0, th: 0.8 };
let plan = null, was = '', lastD = 0;

export function cigFraming(S) {
  const P = S.plan, r = S.r, rc = Math.max(SMALL, S.rc || r), th = Math.tan(S.fov * Math.PI / 360);
  let D = 1 / ((S.aspect > 1 ? WIDE : DIAM) * th), E = ELEV, Y = 0.66, t = 0;
  F.fogNear = F.fogFar = 0;
  if (P && P.town) {
    t = ease((S.d - (P.dF - 420)) / 220);
    const k = ease((S.d - (P.dF - 430)) / 100);
    if (k > 0) {   // the haze lets go of the town: its far end is never washed out
      const far = (S.town ? S.town.far : P.length + 8 * P.town.Ut) - S.d + 6 * r;
      F.fogNear = k * Math.max(0.8 * far, 60); F.fogFar = k * (far * 1.5 + 260);
    }
    D *= 1 + (TOWN_CAM.D - 1) * t; E += (TOWN_CAM.elev - E) * t; Y += (TOWN_CAM.Y - Y) * t;
  }
  const boss = S.boss;
  if (boss && boss.alive !== false && boss.d > S.d - boss.r) {
    const far = Math.max(250, 9 * r), k = ease((far - (boss.d - S.d)) / (0.64 * far)), q = boss.r / r;
    D *= 1 + 0.12 * Math.min(2, q) * k; E += (0.62 - E) * k; Y += (0.7 - Y) * k;   // (high enough to see it over the ball)
    F.fogNear = Math.max(F.fogNear, k * (boss.d - S.d + 6 * boss.r));
    F.fogFar = Math.max(F.fogFar, F.fogNear * 2);
  } else if (S.fx && !S.fx.dead) D *= 1.12;   // (a boss of the endless slope)
  // about a second to settle; a new run, a warp or the first frame of play starts in place
  const a = P !== plan || was !== S.state || Math.abs(S.d - lastD) > 60 + 4 * r ? 1 : 1 - Math.exp(-S.dt / 0.35);
  plan = P; was = S.state; lastD = S.d;
  cur.D += (D * rc - cur.D) * a; cur.E += (E - cur.E) * a; cur.Y += (Y - cur.Y) * a; cur.t += (t - cur.t) * a;
  F.back = cur.D * Math.cos(cur.E); F.up = cur.D * Math.sin(cur.E); F.Y = cur.Y; F.townK = cur.t;
  return F;
}
