// KASABA İNDİ (solo matches only): once per match a balloon sets a little town down on the field. Balls big enough knock the
// buildings over for their pellets, the others bounce; the balloon takes what is left 45 s later. Fixed arrays, 4 draw calls.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { kit, loadKit, kitMaterial } from '../assets.js';
import { MATCH_T, RING_K } from './chase.js';
import { LIM } from './validate.js';

export const TOWN_N = 14;
const WARN = 10, LOWER_STEP = 0.36, STAY = 45, LIFT_STEP = 0.18, FALL = 0.4, FLY = 0.45, SPREAD = 60, FN = 128, BOTS = 6, DROP_Y = 20;
//            house                 shop                   fireworks               clock tower
const NEED = [80, 250, 150, 800], DROP = [20, 60, 100, 200], PIECE = [5, 6, 5, 8], RAD = [4.6, 5.8, 5.4, 7.2], SIZE = [1.15, 1.4, 1.3, 1.6];
const MODEL = ['house_chalet', 'house_bakery', 'house_townhouse', 'clocktower'];
const TINT = [0xffffff, 0xffffff, 0xff9a82, 0xffffff];
const PAL = [0xffc400, 0xff6b4a, 0x12a594, 0xf2b632];
// layout round the town centre in (across, outward) units; the valuable ones sit on the outer half
const LAY = [[3, -20, -34], [0, -44, -20], [0, 0, -44], [0, 26, -36], [0, 46, -12], [0, -48, 8], [1, -24, -6], [1, 22, -8],
  [2, 0, 4], [0, -30, 30], [1, -10, 40], [1, 28, 26], [0, 46, 20], [0, 8, 54]];
const ORDER = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 8, 0]; // lowering order: the clock tower comes last
const R = LIM.R;

export class Town {
  constructor(am) {
    this.am = am;
    this.type = new Uint8Array(TOWN_N); this.st = new Uint8Array(TOWN_N); // 0 not there, 1 coming down, 2 standing, 3 falling, 4 going up, 5 gone
    this.bx = new Float32Array(TOWN_N); this.bz = new Float32Array(TOWN_N); this.bt = new Float32Array(TOWN_N); this.fuse = new Float32Array(TOWN_N); this.by = new Int16Array(TOWN_N);
    for (let i = 0; i < TOWN_N; i++) this.type[i] = LAY[i][0];
    this.f = new Float32Array(FN * 5); this.fc = new Int32Array(FN); this.fv = new Uint8Array(FN); // flying pellets: x0, z0, x1, z1, age
    this.squad = new Int16Array(BOTS);
    this.meshes = null; this.arrow = null; this.arrowDeg = 999;
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.p = new THREE.Vector3(); this.s = new THREE.Vector3(); this.c = new THREE.Color();
    this.reset();
  }

  /** a new match: the town is planned, not yet there */
  reset() {
    this.phase = 0; this.t = 0; this.at = 95 + Math.random() * 30; this.x = 0; this.z = 0; this.ux = 1; this.uz = 0;
    this.ring = false; this.ringX = 0; this.ringZ = 0; this.glowT = 0; this.mine = 0; this.fired = 0; this.dropped = 0; this.outside = 0; this.reported = false;
    this.st.fill(0); this.fuse.fill(0); this.squad.fill(-1); this.f.fill(FLY + 1);
    if (this.meshes) for (const o of this.meshes.all) o.visible = false;
    if (this.arrow) this.arrow.style.display = 'none';
  }

  /** 1 warning, 2 coming down, 3 standing, 4 leaving: the town is the running event */
  busy() { return this.phase >= 1 && this.phase <= 4; }
  /** other director events wait from 40 s before its time, so it never lands on top of one */
  hold() { const M = this.am.match; return !!M && !this.am.mp && this.phase === 0 && MATCH_T - M.t > this.at - 40; }

  plan() {
    const am = this.am, me = am.owners[am.me];
    // 160-300 from the centre, on the player's side of the map so it can be reached in time
    const base = Math.atan2(me.cz || 0, me.cx || 1), a = base + (Math.random() - 0.5) * 1.6, d = 180 + Math.random() * 100;
    this.ux = Math.cos(a); this.uz = Math.sin(a); this.x = this.ux * d; this.z = this.uz * d;
    // the final ring is centred one ring radius behind the town, so its edge runs through the middle of it
    this.ring = true; this.ringX = this.x - this.ux * R * RING_K; this.ringZ = this.z - this.uz * R * RING_K;
    for (let i = 0; i < TOWN_N; i++) { const [, u, v] = LAY[i]; this.bx[i] = this.x - this.uz * u + this.ux * v; this.bz[i] = this.z + this.ux * u + this.uz * v; }
    for (let k = 0; k < BOTS; k++) { // the six nearest bots join in
      let best = -1, bd = 1e12;
      for (let j = 1; j < am.owners.length; j++) {
        const o = am.owners[j];
        if (!o.bot || !o.alive || o.boss || o.mass < NEED[0] || this.squad.indexOf(j) >= 0) continue;
        const q = (o.cx - this.x) ** 2 + (o.cz - this.z) ** 2;
        if (q < bd) { bd = q; best = j; }
      }
      this.squad[k] = best;
    }
    if (typeof document !== 'undefined' && am.scene) { loadKit('town'); loadKit('landmarks'); }
  }

  tick(dt) {
    const am = this.am, M = am.match;
    if (!M || am.mp || am.matchDone || am.state === 'title') return;
    if (this.glowT > 0) this.glowT -= dt;
    if (this.phase === 0) {
      if (MATCH_T - M.t >= this.at && !am.evBusy()) {
        this.phase = 1; this.t = 0; this.fired++; this.plan();
        am.toast('KASABA İNDİ!', 2600, 2, 'Binaları yık, peletleri kap'); am.pushFeed('Balon kasaba getiriyor! Oku takip et'); am.audio?.milestone?.(5);
      }
      return;
    }
    if (this.phase === 5) return;
    this.t += dt;
    if (this.phase === 1 && this.t >= WARN) { this.phase = 2; this.t = 0; }
    else if (this.phase === 2) {
      let down = 0;
      for (let k = 0; k < TOWN_N; k++) {
        const i = ORDER[k], u = this.t / LOWER_STEP - k;
        if (u <= 0) continue;
        if (this.st[i] === 0) this.st[i] = 1;
        if (this.st[i] === 1) { this.bt[i] = Math.min(1, u); if (u >= 1) { this.st[i] = 2; am.snd?.('bump', this.bx[i], this.bz[i], 0.6); } }
        if (this.st[i] >= 2) down++;
      }
      if (down === TOWN_N) { this.phase = 3; this.t = 0; }
    } else if (this.phase === 3) {
      if (this.t >= STAY || this.left() === 0) { this.phase = 4; this.t = 0; if (this.left()) am.pushFeed('Balon kasabayı topluyor'); }
    } else if (this.phase === 4) {
      let n = 0;
      for (let k = 0; k < TOWN_N; k++) {
        const i = ORDER[k];
        if (this.st[i] === 2 && this.t >= k * LIFT_STEP) { this.st[i] = 4; this.bt[i] = 0; }
        else if (this.st[i] === 4) { this.bt[i] += dt / 1.2; if (this.bt[i] >= 1) this.st[i] = 5; }
        if (this.st[i] === 2 || this.st[i] === 3 || this.st[i] === 4) n++;
      }
      if (!n) this.phase = 5;
    }
    for (let i = 0; i < TOWN_N; i++) {
      if (this.st[i] === 3) { this.bt[i] += dt / FALL; if (this.bt[i] >= 1) this.st[i] = 5; }
      if (this.fuse[i] > 0 && (this.fuse[i] -= dt) <= 0) this.topple(i, this.by[i]);
    }
    for (let k = 0; k < FN; k++) {
      const j = k * 5, f = this.f;
      if (f[j + 4] > FLY) continue;
      f[j + 4] += dt;
      if (f[j + 4] > FLY && this.fv[k]) am.spawnPellet(f[j + 2], f[j + 3], this.fv[k], this.fc[k]);
    }
  }

  left() { let n = 0; for (let i = 0; i < TOWN_N; i++) if (this.st[i] === 1 || this.st[i] === 2) n++; return n; }

  fly(x0, z0, x1, z1, v, col, delay) {
    const f = this.f;
    for (let k = 0; k < FN; k++) {
      const j = k * 5;
      if (f[j + 4] <= FLY) continue;
      f[j] = x0; f[j + 1] = z0; f[j + 2] = x1; f[j + 3] = z1; f[j + 4] = -delay; this.fc[k] = col; this.fv[k] = v;
      return;
    }
    if (v) this.am.spawnPellet(x1, z1, v, col); // the pool is full: land it at once
  }

  /** building i falls to owner `by`: its pellets fly 25-40 units out; the fireworks shop takes the 5 nearest with it */
  topple(i, by) {
    if (this.st[i] !== 2) return;
    const am = this.am, t = this.type[i], x = this.bx[i], z = this.bz[i];
    this.st[i] = 3; this.bt[i] = 0; this.fuse[i] = 0;
    if (by === am.me) { this.mine++; am.camKick = Math.max(am.camKick, t === 3 ? 0.3 : 0.12); am.platform?.haptic?.(t === 3 ? 'heavy' : 'medium'); am.snd?.('crash'); } else am.snd?.('crash', x, z);
    for (let rest = DROP[t], k = 0; rest > 0; k++) {
      const v = Math.min(PIECE[t], rest), a = k * 2.4 + i, d = 25 + Math.random() * 15;
      let px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      const e = Math.sqrt(px * px + pz * pz); if (e > R - 4) { px *= (R - 4) / e; pz *= (R - 4) / e; }
      rest -= v; this.dropped += v;
      if ((px - this.ringX) ** 2 + (pz - this.ringZ) ** 2 > (R * RING_K) ** 2) this.outside += v;
      this.fly(x, z, px, pz, v, PAL[k & 3], 0);
    }
    if (t === 2) { // five rockets
      for (let n = 0; n < 5; n++) {
        let best = -1, bd = 1e12;
        for (let j = 0; j < TOWN_N; j++) { if (this.st[j] !== 2 || this.fuse[j] > 0) continue; const q = (this.bx[j] - x) ** 2 + (this.bz[j] - z) ** 2; if (q < bd) { bd = q; best = j; } }
        if (best < 0) break;
        this.fuse[best] = FLY + n * 0.12; this.by[best] = by; this.fly(x, z, this.bx[best], this.bz[best], 0, 0xff6b4a, n * 0.12);
      }
      if (by === am.me) am.toast('HAVAİ FİŞEK!', 1800, 1);
    }
    if (t === 3 && by === am.me) { this.glowT = 10; am.toast('SAAT KULESİ DEVRİLDİ!', 2200, 1); am.audio?.milestone?.(6); }
  }

  /** ball against the standing buildings (called per cell after the props) */
  hit(c, o) {
    if (this.phase < 2 || this.phase > 4 || Math.abs(c.x - this.x) > SPREAD + 12 + c.r || Math.abs(c.z - this.z) > SPREAD + 12 + c.r) return;
    for (let i = 0; i < TOWN_N; i++) {
      if (this.st[i] !== 2) continue;
      const t = this.type[i], dx = c.x - this.bx[i], dz = c.z - this.bz[i], big = c.m >= NEED[t], min = big ? RAD[t] + c.r * 0.35 : RAD[t] + c.r * 0.8, d2 = dx * dx + dz * dz;
      if (d2 >= min * min) continue;
      if (big) { this.topple(i, o.id); continue; }
      const d = Math.sqrt(d2) || 0.01;
      this.am.bounceOff(c, o, dx / d, dz / d, min - d, 0);
    }
  }

  /** where a squad bot should roll: the nearest building it can knock over */
  goal(o, out) {
    if (this.phase < 2 || this.phase > 3 || this.squad.indexOf(o.id) < 0) return false;
    const m = (o.maxR / 0.3) ** 2;
    let bd = 1e12;
    for (let i = 0; i < TOWN_N; i++) {
      if (this.st[i] !== 2 || m < NEED[this.type[i]]) continue;
      const q = (this.bx[i] - o.cx) ** 2 + (this.bz[i] - o.cz) ** 2;
      if (q < bd) { bd = q; out.x = this.bx[i]; out.z = this.bz[i]; }
    }
    return bd < 1e12;
  }

  /** match end: one analytics event, if the town came */
  report() { if (this.fired && !this.reported) { this.reported = true; this.am._track?.('arena_town', { n: this.mine }); } }

  // ------------------------------------------------------------------ drawing
  build() {
    const am = this.am, mat = kitMaterial({ glow: 0.35 });
    const geos = MODEL.map((k) => kit(k)?.geometry || boxHouse());
    let verts = 0; for (const g of geos) verts += g.attributes.position.count;
    const town = new THREE.BatchedMesh(TOWN_N, verts, 0, mat);
    const ids = geos.map((g) => town.addGeometry(plain(g)));
    for (let i = 0; i < TOWN_N; i++) { town.addInstance(ids[this.type[i]]); town.setColorAt(i, this.c.setHex(TINT[this.type[i]])); }
    town.perObjectFrustumCulled = false; town.sortObjects = false; town.frustumCulled = false;
    const bal = kit('balloon_coral'), balloon = new THREE.Mesh(bal ? bal.geometry : new THREE.IcosahedronGeometry(8, 1).translate(0, 10, 0), bal ? mat : new THREE.MeshLambertMaterial({ color: 0xff6b4a, flatShading: true }));
    const fly = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1.1, 0), new THREE.MeshBasicMaterial({ fog: false }), FN);
    fly.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let k = 0; k < FN; k++) fly.setColorAt(k, this.c.setHex(0xffc400));
    const shade = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3a5a94, transparent: true, opacity: 0.3, depthWrite: false }), TOWN_N);
    shade.renderOrder = 1;
    const all = [town, balloon, fly, shade];
    for (const o of all) { o.frustumCulled = false; am.scene.add(o); }
    this.meshes = { town, balloon, fly, shade, all };
  }

  put(x, y, z, s, tilt) { this.e.set(tilt, 0, tilt * 0.6); this.q.setFromEuler(this.e); return this.m.compose(this.p.set(x, y, z), this.q, this.s.set(s, s, s)); }

  render(dt) {
    const am = this.am;
    this.pointer(dt);
    if (this.phase < 1 || (this.phase === 5)) { if (this.meshes) for (const o of this.meshes.all) o.visible = false; return; }
    if (!this.meshes) { if (this.phase === 1 && this.t < WARN - 0.5 && !(kit('clocktower') && kit('balloon_coral'))) return; this.build(); }
    const { town, balloon, fly, shade, all } = this.meshes;
    for (const o of all) o.visible = true;
    let ns = 0, bx = this.x, bz = this.z, by = DROP_Y + 9;
    for (let i = 0; i < TOWN_N; i++) {
      const st = this.st[i], t = this.type[i], u = this.bt[i];
      const there = st >= 1 && st <= 4;
      town.setVisibleAt(i, there);
      if (!there) continue;
      let y = 0, s = SIZE[t], tilt = 0;
      if (st === 1) { y = DROP_Y * (1 - u) * (1 - u); bx = this.bx[i]; bz = this.bz[i]; by = y + 9; }
      else if (st === 3) { tilt = u * u * 1.3; s *= 1 - u * u; y = u * 3; }
      else if (st === 4) { y = DROP_Y * u * u; s *= 1 - u * 0.6; bx = this.bx[i]; bz = this.bz[i]; by = y + 9; }
      town.setMatrixAt(i, this.put(this.bx[i], y, this.bz[i], s, tilt));
      shade.setMatrixAt(ns++, this.put(this.bx[i] + 1.5, 0.12, this.bz[i] + 2, RAD[t] * 1.25 * Math.max(0.2, 1 - y / DROP_Y), 0));
    }
    shade.count = ns; shade.instanceMatrix.needsUpdate = true;
    const hover = this.phase === 1 ? (WARN - this.t) * 6 : this.phase === 3 ? this.t * 9 : 0; // arrives during the warning, drifts off while the town stands
    balloon.visible = this.phase !== 3 || this.t < 6;
    balloon.position.set(bx, by + hover, bz); balloon.scale.setScalar(0.7);
    let n = 0;
    for (let k = 0; k < FN; k++) {
      const j = k * 5, f = this.f, age = f[j + 4];
      if (age < 0 || age > FLY) continue;
      const u = age / FLY;
      fly.setColorAt(n, this.c.setHex(this.fc[k]));
      fly.setMatrixAt(n++, this.put(f[j] + (f[j + 2] - f[j]) * u, 3 + Math.sin(u * 3.1416) * 14, f[j + 1] + (f[j + 3] - f[j + 1]) * u, this.fv[k] ? 1.3 : 2, u * 6));
    }
    fly.count = n; if (n) { fly.instanceMatrix.needsUpdate = true; fly.instanceColor.needsUpdate = true; }
  }

  /** an arrow at the edge of the screen while the town is out of view */
  pointer() {
    const am = this.am, root = am.hud?.root;
    if (!root) return;
    const dx = this.x - am.camX, dz = this.z - am.camZ, show = this.busy() && am.state === 'play' && (Math.abs(dx) > am.camH * 0.3 || Math.abs(dz) > am.camH * 0.5);
    if (!show) { if (this.arrow && this.arrowDeg !== 999) { this.arrow.style.display = 'none'; this.arrowDeg = 999; } return; }
    if (!this.arrow) { this.arrow = document.createElement('div'); this.arrow.className = 'ag-town'; this.arrow.innerHTML = '<i>▲</i><b>🏠</b>'; root.appendChild(this.arrow); }
    const a = Math.atan2(dx, -dz), deg = Math.round(a * 19.1) * 3; // 3 degree steps: no new style string every frame
    if (deg === this.arrowDeg) return;
    this.arrowDeg = deg;
    const s = this.arrow.style;
    s.display = 'block';
    s.left = (50 + Math.sin(a) * 36).toFixed(1) + '%'; s.top = (50 - Math.cos(a) * 27).toFixed(1) + '%';
    this.arrow.firstChild.style.transform = 'rotate(' + deg + 'deg)';
  }
}

/** BatchedMesh wants every geometry with the same attributes */
function plain(g) {
  const out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) out.setAttribute(k, g.attributes[k]);
  return out;
}
/** stand-in while the kit pack is not in: a box with a pitched snow roof */
function boxHouse() {
  const paint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const c = new THREE.Color(hex), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) c.toArray(a, i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  return mergeGeometries([paint(new THREE.BoxGeometry(6, 4, 5).translate(0, 2, 0), 0xe0a060), paint(new THREE.ConeGeometry(5, 3, 4).rotateY(0.785).translate(0, 5.5, 0), 0xf2f8ff)]);
}
