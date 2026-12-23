import * as THREE from 'three';

// World cues that make speed readable (2 draw calls): gate posts with flags beside the course passing close to the lens at a steady
// rhythm, and ground streaks that scroll with the real speed. Both are world-anchored slots (slot = index mod N) filled once when a
// slot's index enters the window, so a frame costs a few compares. place(s, u, o): u in half-widths (1 = the edge) -> o.p, o.t, o.u
// (point, forward, up) or false where there is no ground. `sc` scales size and spacing with the ball (a giant ball still rushes past things).
const _rm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
export const calmMotion = () => !!(_rm && _rm.matches);   // OS reduce-motion: no roll, rumble, FOV pumping or camera surges
const NP = 8, NS = 36;   // posts per side, streaks
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const _bx = new THREE.Vector3(), _by = new THREE.Vector3(), _bz = new THREE.Vector3();
const PAL = [0xe8503f, 0x2f86dc];   // (like a ski course: red on the left, blue on the right)
const hash = (k) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const O = { p: new THREE.Vector3(), t: new THREE.Vector3(), u: new THREE.Vector3() };

function postGeo(flagged) {   // a pole (white-ish), with a pennant unless the mode asks for bare poles: vertex colour 1 on the flag so the instance colour tints it
  const pole = new THREE.BoxGeometry(0.16, 1.7, 0.16).translate(0, 0.85, 0);
  const flag = new THREE.BufferGeometry();
  flag.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.7, 0, 0, 1.2, 0, 0.7, 1.45, 0, 0, 1.7, 0, 0.7, 1.45, 0, 0, 1.2, 0], 3));
  flag.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(18).fill(0).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  const col = (g, v) => { const n = g.attributes.position.count, a = new Float32Array(n * 3).fill(v); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); };
  col(pole, 0.85); col(flag, 1);
  const out = new THREE.BufferGeometry(), gs = flagged ? [pole.toNonIndexed(), flag] : [pole.toNonIndexed()];
  for (const k of ['position', 'normal', 'color']) { const a = gs.map((g) => g.attributes[k].array), L = a.reduce((n, x) => n + x.length, 0), f = new Float32Array(L); let o = 0; for (const x of a) { f.set(x, o); o += x.length; } out.setAttribute(k, new THREE.BufferAttribute(f, 3)); }
  return out;
}

export class SpeedCues {
  constructor(scene, flag = true) {
    this.scene = scene;
    const pm = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    this.posts = new THREE.InstancedMesh(postGeo(flag), pm, NP * 2);
    const gm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.bare = flag === null;      // no posts at all (Rush: the trees rush past)
    this.streaks = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), gm, NS);
    for (const m of [this.posts, this.streaks]) { m.frustumCulled = false; m.renderOrder = 1; scene.add(m); m.count = 0; }
    this.pk = new Int32Array(NP * 2).fill(-1e9); this.sk = new Int32Array(NS).fill(-1e9); this.px = new Float64Array(NP * 2).fill(1e9);
    this.sc = 1; this.k = 0; this._pc = 0; this.onPass = null; this.dirty = false;
  }
  reset() { this.pk.fill(-1e9); this.sk.fill(-1e9); this._pc = 1e9; }
  dispose() { for (const m of [this.posts, this.streaks]) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); m.dispose?.(); } }
  _put(mesh, i, p, tan, up, sx, sy, sz) {   // orient: x across, y up, z along
    _bz.copy(tan).normalize(); _by.copy(up); _bx.crossVectors(_by, _bz).normalize(); _by.crossVectors(_bz, _bx);
    _m.makeBasis(_bx.multiplyScalar(sx), _by.multiplyScalar(sy), _bz.multiplyScalar(sz)).setPosition(p);
    mesh.setMatrixAt(i, _m); mesh.instanceMatrix.needsUpdate = true;
  }
  _hide(mesh, i) { _m.makeScale(0, 0, 0); mesh.setMatrixAt(i, _m); mesh.instanceMatrix.needsUpdate = true; }
  /** s: the ball's position along the course, v: speed m/s, k: 0..1 speed strength, sc: size scale, on: show at all */
  update(s, v, k, sc, on, place, size = 1, bx = 0, keep = 0) {   // size: post scale; keep > 0: posts closer than that to the ball's line (bx, z = -s) step aside, so none ever stands in front of it
    const P = this.posts, S = this.streaks;
    P.visible = on && !this.bare; S.visible = on && k > 0.02;
    if (!on) return;
    if (Math.abs(sc - this.sc) > 0.25 * this.sc) { this.sc = sc; this.reset(); }
    sc = this.sc;
    P.count = NP * 2; S.count = NS;
    const pc = Math.floor(s / (8 * sc));      // a post passes the ball every half spacing: a flick of air on the side it passes
    if (this.onPass && k > 0.3 && pc - this._pc > 0 && pc - this._pc < 3) this.onPass(k, pc & 1 ? 1 : -1);
    this._pc = pc;
    const sp = 16 * sc, k0 = Math.floor((s - 8 * sc) / sp);
    for (let j = 0; j < NP; j++) for (let sd = 0; sd < 2; sd++) {   // k0..k0+NP-1: a window from just behind the lens to ~120 m ahead
      const kk = k0 + j, i = (((kk % NP) + NP) % NP) * 2 + sd;
      if (this.pk[i] === kk) { if (keep > 0 && this.px[i] < 1e8 && Math.abs(this.px[i] - bx) < keep && kk * sp - s < 14 * sc) { this.px[i] = 1e9; this._hide(P, i); } continue; }
      this.pk[i] = kk; this.px[i] = 1e9;
      if (!place(kk * sp + sd * sp * 0.5, sd ? 1.14 : -1.14, O)) { this._hide(P, i); continue; }
      this.px[i] = O.p.x;
      this._put(P, i, O.p, O.t, O.u, sc * 1.25 * size, sc * 1.25 * size * (0.9 + 0.5 * hash(kk * 2 + sd)), sc * 1.25 * size);
      P.setColorAt(i, _c.setHex(PAL[sd]));
      P.instanceColor.needsUpdate = true;
    }
    const gs = 2.0 * sc, g0 = Math.floor((s - 6 * sc) / gs);
    for (let j = 0; j < NS; j++) {
      const kk = g0 + j, i = ((kk % NS) + NS) % NS;
      if (this.sk[i] === kk) continue;
      this.sk[i] = kk;
      const r = hash(kk * 3 + 1), r2 = hash(kk * 7 + 5);
      if (!place(kk * gs, (r * 2 - 1) * 0.85, O)) { this._hide(S, i); continue; }
      _p.copy(O.p).addScaledVector(O.u, 0.05 * sc);
      this._put(S, i, _p, O.t, O.u, 0.12 * sc * (0.6 + r2), 1, (1.2 + 2.6 * r2) * sc);
    }
    S.material.opacity += (0.28 * Math.min(1, k * 1.6) - S.material.opacity) * 0.1;
  }
}
