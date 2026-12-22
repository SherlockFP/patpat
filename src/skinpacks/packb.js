// Small shared bits of the weather, home and machine packs (kit.js is the toolkit).
import * as THREE from 'three';
import { TAU, P, ico, cyl, box, node } from './kit.js';

export const hash = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const cone = (r, h, seg = 6) => new THREE.ConeGeometry(r, h, seg);
export const disc = (r, seg = 20, a0 = 0, len = TAU) => new THREE.CircleGeometry(r, seg, a0, len);
/** n points spread evenly over the unit sphere */
export const fib = (n) => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); });
/** turn a geometry's +Y to the direction d */
export const aim = (g, d) => g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d));
/** the rolling part of an upright toy: a striped ball of radius r resting on the snow; spin with p.wheel.r.x = rx.dist / r */
export const wheel = (r, a, b, k = 6) => ['wheel', P(ico(r, 2), (x, y, z) => (Math.sin(Math.atan2(y - r + 1, z) * k / 2) > 0 ? a : b), [0, r - 1, 0]), [0, r - 1, 0]];
/** a spoked cog of radius r in the y-z plane (axle along x), resting at [0, y, 0] */
export const cog = (r, col, y, teeth = 10) => [P(cyl(r * 0.82, r * 0.82, 0.3, 14), col, [0, y, 0], [0, 0, Math.PI / 2]), P(cyl(r * 0.3, r * 0.3, 0.38, 8), 0xfff1cf, [0, y, 0], [0, 0, Math.PI / 2]),
  ...Array.from({ length: teeth }, (_, i) => { const a = (i / teeth) * TAU; return P(box(0.26, r * 0.3, r * 0.3), col, [0, y + Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86], [a, 0, 0]); })];
/** a model node with a plain stand-in when the file cannot be read */
export const part = (key, name, s, at, stand) => node(key, name, s, at) || { geo: stand ? stand() : P(box(0.3, 0.3, 0.3), 0x8fa3b8, at), pivot: at };
/** true once when a 1 -> 0 pulse (or a rising number) goes up */
export const riser = () => { let was = 0; return (v) => { const up = v > was; was = v; return up; }; };
