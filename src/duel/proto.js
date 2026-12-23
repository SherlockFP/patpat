// DÜELLO wire format and rules (pure: runs under node). A peer is never trusted: every message is rebuilt here or dropped.
import { cleanName, CODE_RE } from '../agar/validate.js';

// shortcut: a number, not a build hash; raise it whenever a change to the runner / track / obstacles alters what one seed builds
export const DUEL_V = 3;
export const RATE = 30; // messages a second from one peer (an honest one sends ~10)

const isN = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
const isI = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

export function vMsg(d) {
  if (!d || typeof d !== 'object') return null;
  switch (d.t) {
    case 'hi': return isI(d.v, 0, 1000) ? { t: 'hi', v: d.v, nick: cleanName(d.nick) } : null;
    case 'go': return isI(d.r, 1, 1e6) && isI(d.seed, 0, 1e9) ? { t: 'go', r: d.r, seed: d.seed } : null;
    case 'p': return isI(d.r, 1, 1e6) && isN(d.d, 0, 1e6) && isN(d.u, -12, 12) && isN(d.h, -100, 100) && isN(d.v, 0, 120) && (d.a === 0 || d.a === 1)
      ? { t: 'p', r: d.r, d: d.d, u: d.u, h: d.h, v: d.v, a: d.a } : null;
    case 'again': return isI(d.r, 1, 1e6) ? { t: 'again', r: d.r } : null;
    case 'bye': case 'full': case 'ver': return { t: d.t };
    default: return null;
  }
}

/** "somebody is waiting": { code, v } of a search beacon, or null */
export const vWait = (d) => (d && d.t === 'wait' && typeof d.code === 'string' && CODE_RE.test(d.code) && isI(d.v, 0, 1000) ? { code: d.code, v: d.v } : null);

/** how the duel stands once my run is over. rival: { d, alive, gone } */
export function outcome(mine, rival) {
  const a = Math.round(mine), b = Math.round(rival.d);
  if (rival.alive) return b > a ? 'lose' : rival.gone ? 'left' : 'running';
  return a > b ? 'win' : a < b ? 'lose' : 'tie';
}
