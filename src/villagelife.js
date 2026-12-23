// villagelife.js — what moves in YETİ KÖYÜ (lazy: imported by village.js after the first lobby frame): people and critters on short loops,
// chimney smoke, the campfire's flames, the cheer and dust of a new building, and one speech bubble. No per-frame allocation.
import * as THREE from 'three';
import { floorY, streetX } from './villagebuild.js';
import { calmMotion } from './speedcues.js';
import { t as tr } from './i18n.js';

const TYPES = [   // kit model, built-in fallback, height in metres
  ['villager_baker', 'person', 1.15], ['villager_grandma', 'person', 1.05], ['villager_child', 'person', 0.85],
  ['villager_mail', 'skier', 1.1], ['critter_penguin', 'penguin', 0.7], ['critter_arcticfox', 'rabbit', 0.55],
];
// [type, x, d, loop radius x, loop radius d, radians / s]; the first four are always there, two more per four buildings
export const WALK = [
  [2, 2.0, 6.4, 0.45, 0.7, 0.8], [1, 3.1, 4.3, 0.12, 0.25, 0.5], [4, -2.3, 8, 0.6, 1.1, 0.6], [0, -3.2, 15, 0.9, 2.4, 0.42],
  [3, 1.2, 19, 0.8, 3.5, 0.36], [5, -3.4, 6.6, 0.4, 0.9, 1.1], [1, 2.6, 25, 1.6, 2, 0.3], [2, -1.4, 31, 2.4, 1.6, 0.55],
  [0, 1.6, 36, 1.8, 2.6, 0.33], [4, 2.8, 15.5, 0.5, 1.4, 0.7], [3, -2.2, 44, 2.4, 3, 0.28], [5, 3.4, 34, 1.2, 1.2, 0.9],
];
export const LINES = {
  town: ['Kasabayı dümdüz ettin! Bizimkine dokunma, olur mu?', 'O ne yıkımdı öyle! Camlar hâlâ sallanıyor.', 'Dağın aşağısı seni konuşuyor.'],
  record: ['Yeni rekor! Sobayı yakın, kutluyoruz!', 'Yeti bile arkandan el salladı.', 'Bu hızı köyde ilk kez gördük!'],
  lost: ['Çığ bu, herkesi yakalar. Bir daha!', 'Sıcak çikolata iç, sonra intikam!', 'Az kalmıştı! Ben gördüm.'],
  tap: ['Günaydın, kartopu!', 'Bugün kar tam kıvamında.', 'Köy sana emanet!', 'Ateşin başı sıcacık.', 'Yuvarlan da gel!'],
};
const HOSTS = [3, 1, 0];   // who has the day's three wishes (the first four villagers are always out)
const lastLine = {};
/** A line of one mood, never the same twice running. */
export function line(mood, rnd = Math.random) {
  const list = LINES[mood];
  let i = (rnd() * list.length) | 0;
  if (i === lastLine[mood]) i = (i + 1) % list.length;
  lastLine[mood] = i;
  return list[i];
}

const PUFFS = 5, MAX_SMOKE = 8, DUST = 18;
const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _u = new THREE.Vector3();

export class VillageLife {
  constructor(village) {
    this.v = village;
    this.group = new THREE.Group();
    village.group.add(this.group);
    this.t = 0; this.cheerT = 0; this.dustAt = null; this.sayT = 0; this.speaker = -1; this.greet = 0;
    this.people = [];
    this.meshes = [];
    // own copies: sharing the village's materials between its Meshes and these InstancedMeshes rebuilds the program key every draw
    const own = (m) => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c; };
    const mat = own(village.mat), kitMat = own(village.kitMat);
    this.mats = [mat, kitMat];
    TYPES.forEach(([kitName, fallback, h], type) => {
      const def = village.def(kitName) || village.def(fallback);
      const n = WALK.filter((w) => w[0] === type).length;
      if (!def?.geometry || !n) return;
      if (!def.geometry.boundingBox) def.geometry.computeBoundingBox();
      const mesh = new THREE.InstancedMesh(def.geometry, def.kit ? kitMat : mat, n);
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.meshes.push(mesh);
      const k = h / Math.max(0.01, def.geometry.boundingBox.max.y);
      let at = 0;
      WALK.forEach((w, i) => { if (w[0] === type) this.people[i] = { mesh, at: at++, k, h, x: 0, y: 0, z: 0, wave: 0, w, phase: i * 1.9 }; });
    });
    this.smoke = this._pool(new THREE.IcosahedronGeometry(0.22, 0), 0xffffff, 0.8, PUFFS * MAX_SMOKE);
    this.dust = this._pool(new THREE.IcosahedronGeometry(0.4, 0), 0xf4f8ff, 0.9, DUST);
    this.fire = this._pool(new THREE.ConeGeometry(0.17, 0.6, 5).translate(0, 0.3, 0), 0xffffff, 1, 3);
    [0xff6b4a, 0xffa63a, 0xffe27a].forEach((c, i) => this.fire.setColorAt(i, new THREE.Color(c)));
    this.marks = this._pool(new THREE.OctahedronGeometry(0.17, 0).scale(1, 1.5, 1), 0xffffff, 1, HOSTS.length);
    for (let i = 0; i < HOSTS.length; i++) this.marks.setColorAt(i, new THREE.Color(0xffffff));
    this.plan = null;
    this.bubble = null;
  }
  _pool(geometry, color, opacity, n) {
    const m = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }), n);
    m.frustumCulled = false; m.userData.own = true;
    _m.makeScale(0, 0, 0);
    for (let i = 0; i < n; i++) m.setMatrixAt(i, _m);
    this.group.add(m);
    this.meshes.push(m);
    return m;
  }
  setPlan(plan) {
    this.plan = plan;
    if (!plan) return;
    const built = plan.slots.filter((s) => s.tier).length;
    this.count = Math.min(WALK.length, 4 + Math.ceil(built / 2));
    this.smoke.count = Math.min(MAX_SMOKE, plan.smoke.length) * PUFFS;
  }
  cheer(slot) { this.cheerT = 1.6; this.dustAt = slot; }
  react(run) {
    const mood = run.record ? 'record' : run.lost ? 'lost' : run.town70 ? 'town' : null;
    if (mood) this.say(line(mood), 1);
  }
  say(text, who) {
    if (!this.people[who] || typeof document === 'undefined') return;
    if (!this.bubble) { this.bubble = document.createElement('div'); this.bubble.className = 'fm-bubble'; this.bubble.setAttribute('role', 'status'); (document.querySelector('.fm-main') || document.body).appendChild(this.bubble); }
    this.bubble.textContent = text;
    this.speaker = who; this.sayT = 4;
    this.people[who].wave = 1.2;
  }
  /** A tap on a villager: a wave and today's wish (or a line). A granted one comes back as `claim` (the task index) for the menu to pay. */
  pick(nx, ny, camera) {
    for (let i = 0; i < this.count; i++) {
      const p = this.people[i];
      if (!p) continue;
      _u.set(p.x, p.y + p.h * 0.5, p.z).applyMatrix4(this.v.group.matrixWorld);
      const dist = _u.distanceTo(camera.position);
      _u.project(camera);
      if (_u.z < 1 && Math.hypot((_u.x - nx) * camera.aspect, _u.y - ny) < Math.max(0.05, p.h / dist)) {
        const t = this.wish(i);
        this.say(!t ? line('tap') : t.done ? tr('Dileğim oldu, sağ ol! Hediyen hazır.') : `${tr('Bir dileğim var.')} ${tr(t.text)} (${t.value}/${t.goal})`, i);
        return { kind: 'villager', i, claim: t?.done ? t.i : undefined };
      }
    }
    return null;
  }
  wish(person) { const t = this.v.wishes?.[HOSTS.indexOf(person)]; return t && !t.claimed ? t : null; }
  update(dt, camera) {
    if (!this.plan) return;
    const calm = calmMotion();
    this.t += dt;
    const t = this.t;
    this.cheerT = Math.max(0, this.cheerT - dt);
    for (let i = 0; i < this.people.length; i++) {
      const p = this.people[i];
      if (!p) continue;
      const w = p.w, cx = w[1], cd = w[2], rx = w[3], rd = w[4], speed = w[5];   // (no destructuring: no iterator per frame)
      const stop = p.wave > 0 || i === 1;   // (grandma sits by the fire; a speaker stands still)
      if (!stop && !calm) p.phase += dt * speed;
      p.wave = Math.max(0, p.wave - dt);
      const d = cd + Math.sin(p.phase) * rd, x = cx + Math.cos(p.phase) * rx + (cd > 9 ? streetX(d) * 0.3 : 0);
      const bob = calm ? 0 : p.wave > 0 ? Math.abs(Math.sin(t * 9)) * 0.18 : this.cheerT > 0 ? Math.abs(Math.sin(t * 8 + i)) * 0.45 : stop ? 0 : Math.abs(Math.sin(t * 7 + i)) * 0.07;
      p.x = x; p.z = -d; p.y = floorY(x, d);
      const yaw = p.wave > 0 ? Math.atan2(-x, d + 8) : i === 1 ? Math.atan2(this.plan.fire.x - x, this.plan.fire.z + d) : Math.atan2(-Math.sin(p.phase) * rx, -Math.cos(p.phase) * rd);
      const lean = calm || stop ? (p.wave > 0 ? Math.sin(t * 12) * 0.16 : 0) : Math.sin(t * 7 + i) * 0.08;
      const s = i < this.count ? p.k : 0;
      p.mesh.setMatrixAt(p.at, _m.compose(_p.set(x, p.y + bob, -d), _q.setFromEuler(_e.set(0, yaw, lean)), _s.set(s, s, s)));
      p.mesh.instanceMatrix.needsUpdate = true;
    }
    // a diamond over whoever still wishes for something: gold when it has come true
    HOSTS.forEach((i, k) => {
      const p = this.people[i], w = p && this.wish(i), s = w ? (w.done ? 1.25 : 0.8) : 0;
      this.marks.setMatrixAt(k, _m.compose(_p.set(p?.x || 0, (p ? p.y + p.h : 0) + 0.45 + (calm ? 0 : Math.sin(t * 3 + k) * 0.08), p?.z || 0), _q.setFromEuler(_e.set(0, calm ? 0 : t * 2, 0)), _s.set(s, s, s)));
      if (w) this.marks.setColorAt(k, _c.setHex(w.done ? 0xffc21a : 0x8fdcff));
    });
    this.marks.instanceMatrix.needsUpdate = true;
    this.marks.instanceColor.needsUpdate = true;
    // chimney smoke: puffs rise, drift and shrink
    for (let c = 0, i = 0; c < this.smoke.count / PUFFS; c++) {
      const o = this.plan.smoke[c];
      for (let j = 0; j < PUFFS; j++, i++) {
        const k = ((calm ? 0 : t * 0.28) + j / PUFFS + c * 0.37) % 1, s = (0.5 + k * 1.3) * Math.min(1, (1 - k) * 2.5);
        this.smoke.setMatrixAt(i, _m.compose(_p.set(o.x + k * 0.7 + Math.sin(k * 7 + c) * 0.12, o.y + k * 2.1, o.z), _q.identity(), _s.set(s, s, s)));
      }
    }
    this.smoke.instanceMatrix.needsUpdate = true;
    const f = this.plan.fire;
    for (let i = 0; i < 3; i++) {
      const h = (1 - i * 0.26) * (calm ? 1 : 0.85 + 0.25 * Math.sin(t * (11 + i * 4) + i * 2));
      this.fire.setMatrixAt(i, _m.compose(_p.set(f.x + (i - 1) * 0.1, f.y + 0.1, f.z + i * 0.05), _q.identity(), _s.set(1 - i * 0.2, h, 1 - i * 0.2)));
    }
    this.fire.instanceMatrix.needsUpdate = true;
    if (this.dustAt) {
      const a = 1 - this.cheerT / 1.6, o = this.dustAt;
      for (let i = 0; i < DUST; i++) {
        const ang = (i / DUST) * Math.PI * 2, rad = o.w * (0.45 + a * 0.9), s = this.cheerT > 0 ? Math.max(0, 1 - a * 1.7) * (1 + (i % 3) * 0.4) : 0;
        this.dust.setMatrixAt(i, _m.compose(_p.set(o.x + Math.cos(ang) * rad, o.y + 0.3 + a * (1 + (i % 4) * 0.5), o.z + Math.sin(ang) * rad * 0.7), _q.identity(), _s.set(s, s, s)));
      }
      this.dust.instanceMatrix.needsUpdate = true;
      if (this.cheerT <= 0) this.dustAt = null;
    }
    this._place(dt, camera);
  }
  // the bubble follows its speaker, but stays in the free strip above the ball: never over a card or the ball's face
  _place(dt, camera) {
    if (this.sayT <= 0 || !this.bubble) return;
    this.sayT -= dt;
    const p = this.people[this.speaker], W = window.innerWidth, H = window.innerHeight;
    _u.set(p.x, p.y + p.h * 1.15, p.z).applyMatrix4(this.v.group.matrixWorld).project(camera);
    const bw = this.bubble.offsetWidth || 160, bh = this.bubble.offsetHeight || 40;
    const x = Math.max(8, Math.min(W - bw - 8, (_u.x + 1) / 2 * W - bw / 2));
    const y = Math.max(this.v.gapTop + 2, Math.min((1 - _u.y) / 2 * H - bh - 4, this.v.ballTop - bh - 6));
    this.bubble.style.transform = `translate(${x | 0}px, ${y | 0}px)`;
    this.bubble.classList.toggle('on', this.sayT > 0 && this.v.focusId === null && this.v.group.visible);
  }
  /** The lobby is left or covered: the bubble goes with it. */
  hush() { this.sayT = 0; this.bubble?.classList.remove('on'); }
  dispose() {
    for (const m of this.mats) m.dispose();
    this.hush();
    this.bubble?.remove();
    for (const m of this.meshes) { if (m.userData.own) { m.geometry.dispose(); m.material.dispose(); } m.dispose(); }
    this.group.removeFromParent();
  }
}
