// How the ball is being played, as one reused object that every skin reads (4th argument of skin.update, 3rd of ride.update). Looks only: nothing here touches speed or collision.
//   speed 0-1, turn -1..1, yaw (rad, so an upright toy keeps facing back along its path), dist (metres rolled)
//   air (seconds off the ground), land / hit / grow (pulses, 1 -> 0), combo, stage 0-4 (size step or combo step)
import { calmMotion } from './speedcues.js';

const SIZE_AT = [1.3, 1.8, 2.6, 4], COMBO_AT = [5, 10, 20, 40];
export const stageFor = (k, combo) => { let a = 0, b = 0; for (let i = 0; i < 4; i++) { if (k >= SIZE_AT[i]) a = i + 1; if (combo >= COMBO_AT[i]) b = i + 1; } return Math.max(a, b); };
export const newRx = () => ({ r: 1, speed: 0, turn: 0, yaw: 0, dist: 0, air: 0, land: 0, hit: 0, grow: 0, combo: 0, stage: 0 });

export function createReact() {
  const rx = newRx();
  let px = 0, pz = 0, wasAir = false, hits = 0, lastR = 0;
  return {
    rx,
    read(dt, ball, combo = 0) {
      if (!(dt > 0)) return rx;
      const p = ball.group.position, dx = p.x - px, dz = p.z - pz, d = Math.hypot(dx, dz);
      px = p.x; pz = p.z;
      const moving = d > 1e-4 && d < 6;   // (a teleport or a new run is not motion)
      const k = Math.min(1, dt * 8);
      rx.speed += ((moving ? Math.min(1, Math.max(0, (d / dt - 3) / 30)) : 0) - rx.speed) * k;
      let want = rx.yaw, turn = 0;
      if (moving && d / dt > 3) { want = Math.atan2(-dx, -dz); turn = Math.atan2(Math.sin(want - rx.yaw), Math.cos(want - rx.yaw)); }
      else want = 0;
      const dy = Math.atan2(Math.sin(want - rx.yaw), Math.cos(want - rx.yaw));
      rx.yaw += dy * Math.min(1, dt * 10);
      rx.turn += (Math.max(-1, Math.min(1, turn * 4)) - rx.turn) * k;
      if (moving) rx.dist += d;
      const air = !!(ball.airborne || ball.hopping);
      rx.land = Math.max(0, rx.land - dt * 3); rx.hit = Math.max(0, rx.hit - dt * 2); rx.grow = Math.max(0, rx.grow - dt * 3);
      if (wasAir && !air) rx.land = 1;
      wasAir = air; rx.air = air ? rx.air + dt : 0;
      if ((ball.hits | 0) !== hits) { if ((ball.hits | 0) > hits) rx.hit = 1; hits = ball.hits | 0; }
      const r = ball.r || 0.5;
      if (r > lastR * 1.02) { if (lastR) rx.grow = 1; lastR = r; } else if (r < lastR * 0.9) lastR = r;
      rx.r = r; rx.combo = combo | 0; rx.stage = stageFor(r / (ball.r0 || r), rx.combo);
      if (calmMotion()) rx.speed = rx.turn = rx.air = rx.land = rx.hit = rx.grow = 0;   // reduced motion: idle pose, stage changes only
      return rx;
    },
  };
}
