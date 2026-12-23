// village.js — YETİ KÖYÜ: the lobby. The ball stands on a small ledge; below and behind it a bright bowl: the village square with the hall, a
// winding street, the settlers, the trophy plaza, pines and real peaks under the dawn sky. Every locked slot is a construction plot, the
// cheapest unbuilt one a see-through "next building" with its price. All still props are merged (one mesh per material + the ground), so a full
// village costs as few draw calls as a new one. The living part (people, smoke, fire, speech) is villagelife.js, lazy.
//
//   const v = new Village(lib, mat); v.build(villageState(meta, levelInfo)); scene.add(v.group);   v.pick(ndcX, ndcY, camera)
//   I7 (main.js): v.framing(s) -> the lobby camera; v.light(scenery); v.update(dt, camera); v.react(lastRun); v.focus(slotId | null)
//   The plan and the meshes are villagebuild.js, lazy (loaded at start-up).
import * as THREE from 'three';
import { kitMaterial } from './assets.js';
import { calmMotion } from './speedcues.js';
import { FEAST_AT } from './lantern.js';

const _c = new THREE.Color();

export const BUY_N = 8, GROW_N = 8, SLOT_N = BUY_N + GROW_N, TROPHY_N = 8;
// settler slot k moves in at player level GROW_AT[k], grows to its 2nd look 12 levels later and to its 3rd 30 levels later
export const GROW_AT = [2, 4, 7, 10, 14, 19, 25, 32];
// trophy per ÇIĞ world (1..8): the KALE / KULE of its town theme (townbuild KIT), a different one for worlds that share a theme
export const TROPHY = ['castle', 'ski_jump', 'galleon', 'clocktower', 'stadium', 'tower_spire', 'sky_castle', 'observatory'];

// look 1..3 of a bought slot from its meta level (0..5)
export const buyTier = (lv) => [0, 1, 2, 2, 3, 3][Math.max(0, Math.min(5, lv | 0))];
export const growTier = (k, L) => (L >= GROW_AT[k] + 30 ? 3 : L >= GROW_AT[k] + 12 ? 2 : L >= GROW_AT[k] ? 1 : 0);

/** What the lobby needs to know, read once per menu build. */
export function villageState(meta, levelInfo) {
  const v = meta.village();
  return { levels: v.slots.map((s) => s.level), open: v.slots.map((s) => s.open), cost: v.slots.map((s) => s.cost), unlock: v.slots.map((s) => s.unlock), trophies: v.trophies, level: levelInfo?.level | 0, joys: v.joys, wishes: meta.dailyTasks?.().tasks, wishNo: v.wish, peek: () => meta.villageGoal().n, fresh: () => villageState(meta, levelInfo) };
}

let B = null;
export const villageReady = import('./villagebuild.js').then((m) => { B = m; Object.assign(Village.prototype, m.builder); }).catch((e) => console.warn('[village]', e));

export class Village {
  constructor(lib, mat) {
    this.lib = lib; this.mat = mat;
    this.kitMat = kitMaterial({ glow: 0.8 });
    this.group = new THREE.Group();
    this.group.name = 'village';
    this.local = {};
    this.meshes = [];
    this.plan = null;
    this.key = ''; this.want = null;
    this.life = null; this._lifeP = null; this.pendingReact = null;
    this.popId = -1; this.popT = 0; this.popGroup = null; this.ghost = null; this.ghostMat = null;
    this.focusId = null; this.focusK = 0; this.focusAt = null;
    this.ballTop = 0; this.gapTop = 0;
    this._frame = { back: 8, up: 1.5, ox: 0, aimX: 0, aimY: 1.5, aimZ: -30, dy: 0, fogNear: 70, fogFar: 520, dx: 0, zoom: 1 };
    this._t = 0;
    this.litN = 0; this.queue = 0; this.aurora = 0; this.lamps = null; this.show = null; this.sky = null; this.scenery = null;
  }
  /** Rebuild for a state; true when it rebuilt now (before villagebuild.js has landed it builds by itself, later). */
  build(st) {
    this.wishes = st.wishes;
    if (B) return this.rebuild(st);
    if (!this.want) villageReady.then(() => { if (B && !this.dead) this.rebuild(this.want); });
    this.want = st;
    return false;
  }
  /** An evening that warms with the lanterns: clear blue with one lamp, golden at the feast. Never murky: the snow stays bright.
   *  (The next world build brings its own lights back.) */
  light(scenery) {
    this.scenery = scenery;
    const k = Math.min(1, this.litN / FEAST_AT);
    this._sky?.(k);
    if (!scenery?.hemi) return;
    const mix = (c, a, b) => c.set(a).lerp(_c.set(b), k);
    mix(scenery.hemi.color, 0x86a2ff, 0xffe6d8); mix(scenery.hemi.groundColor, 0x5d74d8, 0xffd2a8); scenery.hemi.intensity = 1.4 + 0.4 * k;
    mix(scenery.sun.color, 0x94acff, 0xffc282); scenery.sun.intensity = 0.7 + 0.7 * k;
    scenery.sun.position.set(55, 60, 60);
    if (scenery.scene?.fog) mix(scenery.scene.fog.color, 0x5060cc, 0xb878b0);   // the night sky's horizon
  }
  /** KÖYÜ IŞIT: show `from` lit lanterns now and bring the village up to `n` (one flight each; many at once = a wave). onStep(lit, done). */
  lanterns({ n, from = n, aurora = 0 }, onStep) {
    this.aurora = aurora;
    this.onStep = onStep || null;
    this.queue = n;
    this.flight = null;
    this.flyer?.remove();
    this.wave = n - from > 6 ? (n - from) / 5 : 0;
    this.waveK = from;
    const changed = from !== this.litN;
    this.litN = from;
    this.light(this.scenery);
    if (!this.lamps) return;
    this.paint();
    if (changed && this.st) this.rebuild(this.st);
  }
  /** A flight is on screen (main.js keeps the lobby at full frame rate meanwhile). */
  get busy() { return this.queue > this.litN || !!this.show; }
  /** THE WINTER FEAST (feast.js, lazy): runs until .stop(); resolves to it. */
  feast() {
    return import('./feast.js').then((m) => { if (this.dead) return null; this.show?.stop(); return (this.show = new m.Feast(this)); });
  }
  /** The lobby camera (I7): a low level look, the horizon with its peaks ~29 % down, the ball in menus' free strip at 24-32 % of the width.
   *  A wide screen (menus.css: two columns) zooms in, looks down from higher and stands a smaller ball in front of the village. */
  framing(s) {
    const wide = s.W >= s.H * 1.25 && s.H >= 600, zoom = wide ? Math.max(1, Math.min(1.4, s.W / s.H * 0.7)) : 1;   // (the same test as the @media in menus.css)
    const tan = (2 * Math.tan((s.fov * Math.PI) / 360)) / zoom, aspect = s.W / s.H, F = this._frame;
    const gapH = s.gapH || s.H * 0.3, gapC = wide ? s.H * 0.75 : s.gapTop ? s.gapTop + gapH * 0.55 : s.H * 0.46;
    const dist = wide ? Math.max(4, Math.min(30, (2 * s.r) / (0.22 * tan)))   // (the ball is about a fifth of the height)
      : Math.max(5.2, Math.min(30, Math.max((2 * s.r) / (0.28 * tan * aspect), (2 * s.r * s.H) / (0.86 * gapH * tan))));
    const k = wide ? 0.32 : Math.max(0.07, Math.min(0.2, gapC / s.H - 0.28));
    this.ballTop = gapC - (s.r * s.H) / (dist * tan);
    this.gapTop = s.gapTop;
    const sway = calmMotion() ? 0 : Math.sin(s.t * 0.23) * 0.3;
    // (the sheet is open: glide so that the slot sits in the top part, above it)
    const want = this.focusId !== null ? 1 : 0;
    this.focusK += (want - this.focusK) * Math.min(1, 1 - Math.exp(-s.dt * 4));
    if (!want && this.focusK < 0.002) this.focusK = 0;
    let back = dist, up = k * tan * dist, ox = sway, aimX = sway * 0.6, aimY = up, aimZ = -34, dy = s.H / 2 + k * s.H - gapC, dx = wide && s.gapX ? s.W / 2 - s.gapX : 0;
    const q = this.focusAt;
    if (q && this.focusK > 0) {
      const f = this.focusK, h = q.w * 0.9, far = Math.max(12, q.w * 3.6), base = -s.r * 0.92;   // (the ball's centre is 0.92 r above the group)
      back += (far + q.z - back) * f;
      up += (q.y + base + h * 0.5 + far * 0.45 - up) * f;
      ox += (q.x * 0.7 - ox) * f; aimX += (q.x - aimX) * f; aimY += (q.y + base + h * 0.4 - aimY) * f; aimZ += (q.z - aimZ) * f;
      dy += (s.H * (wide ? 0.06 : 0.33) - dy) * f;   // (wide: the sheet stands at the side, the slot stays left of it)
    }
    if (this.show) { up += this.show.up; back += this.show.back; ox += this.show.ox; dy -= Math.max(0, s.H * 0.64 - gapC) * this.show.k; dx *= 1 - this.show.k; }   // (no menu under the village now: it takes the middle)
    F.back = back; F.up = up; F.ox = ox; F.aimX = aimX; F.aimY = aimY; F.aimZ = aimZ; F.dy = dy; F.dx = dx; F.zoom = zoom + (1 - zoom) * this.focusK;
    return F;
  }
  focus(id) {
    const s = id === null || id === undefined ? null : this.plan?.slots[id];
    this.focusId = s ? id : null;
    if (s) this.focusAt = s;
  }
  react(run) { this.pendingReact = run; }
  /** Once per lobby frame. The living layer arrives after the first frame; the village works without it. */
  update(dt, camera) {
    this._t += dt;
    // a wish claimed anywhere (sheet, BUGÜN, a tap) shows at once: the diamonds and the new decoration, without waiting for a menu rebuild
    const st = this.st;
    if (st?.fresh && (this._poll = (this._poll || 0) - dt) <= 0) { this._poll = 0.5; if (st.wishes?.length && st.wishNo !== st.peek()) this.build(st.fresh()); }
    if (B) this._lifeP ||= import('./villagelife.js').then((m) => { if (this.dead) return; this.life = new m.VillageLife(this); this.life.setPlan(this.plan); }).catch((e) => console.warn('[life]', e));
    if (this.life) {
      if (this.pendingReact) { this.life.react(this.pendingReact); this.pendingReact = null; }
      this.life.update(dt, camera);
    }
    this._lampStep?.(dt, camera);
    this.show?.update(dt);
    if (B && !this.sky) this.light(this.scenery);
    if (this.popId >= 0 && this.popGroup) {
      this.popT += dt;
      const t = Math.max(0, Math.min(1, this.popT / 0.6)), e = 1 + Math.sin(t * Math.PI * 2.5) * (1 - t) * 0.35, grow = Math.min(1, 0.05 + t * 2.5);
      this.popGroup.scale.set(grow * (2 - e), grow * e, grow * (2 - e));
      if (t >= 1) { this.popGroup.scale.setScalar(1); this.popId = -1; }
    }
    if (this.ghost) this.ghostMat.opacity = 0.55 + 0.16 * Math.sin(this._t * 2.4);
  }
  /** Screen pick (NDC): a villager, else the nearest slot / trophy whose projected footprint holds the point, else null. */
  pick(nx, ny, camera) {
    if (!this.plan || !this.group.visible) return null;
    this.group.updateMatrixWorld();
    const who = this.life?.pick(nx, ny, camera);
    if (who) return who;
    let best = null, bd = Infinity;
    const v = new THREE.Vector3(), u = new THREE.Vector3();
    const test = (o, h, kind) => {
      v.set(o.x, o.y + h * 0.5, o.z).applyMatrix4(this.group.matrixWorld);
      u.copy(v).project(camera);
      if (u.z > 1) return;
      const rad = Math.max(0.06, (h * 0.7) / v.distanceTo(camera.position));
      const dd = Math.hypot((u.x - nx) * camera.aspect, u.y - ny);
      if (dd < rad && dd < bd) { bd = dd; best = { kind, ...o }; }
    };
    for (const s of this.plan.slots) test(s, s.w, 'slot');
    for (const t of this.plan.trophies) test(t, 7, 'trophy');
    return best;
  }
  dispose() {
    this.dead = true;
    this._clear?.();
    this.life?.dispose();
    for (const d of Object.values(this.local)) d.geometry.dispose();
    this.show?.stop();
    this.flyer?.remove();
    for (const o of [this.lamps?.posts, this.lamps?.glow, this.lamps?.home, this.sky?.dome, this.sky?.stars]) if (o) { o.material.dispose(); o.geometry.dispose(); o.dispose?.(); }
    this.kitMat.dispose(); this.ghostMat?.dispose(); this.edgeMat?.dispose();
    this.group.removeFromParent();
  }
}
