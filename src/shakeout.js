// SİLKELEN! After a ÇIĞ result the camera drops low in front of the ball, it shakes, and what it swallowed bursts out into a heap around it
// (game.stats.eaten = { type: count }). Own InstancedMeshes over lib geometry: dispose() frees the instance buffers only, geometry and materials are shared.
import * as THREE from 'three';
import { kitMaterial } from './assets.js';
import { LABEL } from './config.js';
import { t as tr, getLang } from './i18n.js';

// rarest first: the first three of these that were swallowed always make the heap, and the rarest one lands on the head
const RARE = ['planet', 'cloud_island', 'mountain_peak', 'rocket_pad', 'cruise_ship', 'ship', 'ferris_wheel', 'castle', 'stadium', 'airplane',
  'skyscraper', 'dam', 'iceberg', 'hotel', 'radio_tower', 'clocktower', 'k_police', 'k_firetruck', 'k_ambulance', 'robot', 'yeti', 'water_tower', 'gondola_station', 'bus'];
// names config.js LABEL (the smash callouts) does not have
const EXTRA = {
  pebble: 'ÇAKIL', bush_small: 'ÇALI', rabbit: 'TAVŞAN', gift: 'HEDİYE', traffic_cone: 'KONİ', sled: 'KIZAK', bench: 'BANK', fence: 'ÇİT',
  pine_small: 'FİDAN', robot: 'ROBOT', crate: 'SANDIK', crate_gold: 'ALTIN SANDIK', rival_ball: 'RAKİP TOP',
};
export const MAX_ITEMS = 40, MAX_TYPES = 8;
const SHAKE = 0.5, END = 2.3, FLIGHT = 0.55;

/** The heap's cast: up to 3 rare types (RARE order), then the most numerous, 8 in all; `k` = how many of each are drawn (40 at most). */
export function pickHeap(eaten, has) {
  const all = Object.keys(eaten || {}).filter((type) => eaten[type] > 0 && has(type));
  const rare = RARE.filter((type) => all.includes(type)).slice(0, 3);
  const many = all.filter((type) => !rare.includes(type)).sort((a, b) => eaten[b] - eaten[a]).slice(0, MAX_TYPES - rare.length);
  const list = rare.concat(many).map((type) => ({ type, n: Math.round(eaten[type]), rare: rare.includes(type), k: Math.min(eaten[type], rare.includes(type) ? 2 : 1) }));
  let left = MAX_ITEMS - list.reduce((a, e) => a + e.k, 0);
  while (left > 0) {   // the rest of the room goes round the types that still have more to show, the numerous ones first
    let gave = false;
    for (const e of list) if (!e.rare && e.k < e.n && left > 0) { e.k++; left--; gave = true; }
    if (!gave) break;
  }
  return list;
}

/** 'TOPTAN ÇIKANLAR: 41 penguen · 3 polis arabası · 1 otel' (most numerous first; the 4 biggest counts, then the rarest if it missed them). */
export function heapLine(list) {
  const en = getLang() === 'en';
  const byName = new Map();   // (several house models are all 'EV': one entry)
  for (const e of list) {
    const label = LABEL[e.type] || EXTRA[e.type], o = byName.get(label);
    if (label) byName.set(label, { label, n: e.n + (o?.n || 0), rare: e.rare || !!o?.rare });
  }
  const named = [...byName.values()];
  const top = [...named].sort((a, b) => b.n - a.n).slice(0, 4);
  const best = named.find((e) => e.rare);
  if (best && !top.includes(best)) top[top.length - 1] = best;
  const name = (e) => tr(e.label).toLocaleLowerCase(en ? 'en-US' : 'tr-TR');
  return top.length ? tr('TOPTAN ÇIKANLAR') + ': ' + top.map((e) => e.n + (en ? '× ' : ' ') + name(e)).join(' · ') : '';
}

let kitMat = null;
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _v = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const smooth = (u) => u * u * (3 - 2 * u);

export class Shakeout {
  /** Returns null when there is nothing to shake out. */
  static make(o) {
    const list = pickHeap(o.eaten, (type) => !!o.lib[type]?.geometry);
    return list.length ? new Shakeout(o, list) : null;
  }

  constructor({ scene, ball, world, lib, material, eaten, camera, reduced, sfx }, list) {
    Object.assign(this, { scene, ball, world, lib, material, sfx: sfx || (() => {}), reduced });
    this.list = list;
    this.line = heapLine(list);
    this.done = false;
    this.again3 = 0;
    this.t = 0;
    this.r = ball.r * (ball.visK || 1);
    this.x = ball.x; this.d = ball.d;
    this.y = world.groundY(ball.x, ball.d) + this.r * 0.92;
    ball.y = this.y; ball.speed = 0; ball.airborne = false; ball.sync();
    for (const k of Object.keys(ball.stuck)) ball.dropSlot(k);   // shaken off the ball: they are about to fly out of it
    this.from = camera.position.clone();
    this.look0 = new THREE.Vector3(ball.x, this.y, -ball.d);
    this.meshes = [];
    this.items = [];
    for (const e of list) {
      const def = lib[e.type];
      const mesh = this.mesh(def, e.k);
      for (let i = 0; i < e.k; i++) this.items.push({ mesh, i, def, rare: e.rare, n: e.n });
    }
    this.layout();
    this.tap = (ev) => { ev.stopPropagation(); this.skip(); };
    window.addEventListener('pointerdown', this.tap, true);
    this.lineEl = null;
    if (reduced) this.t = END;
    this.write();
    ball.emote('dizzy', 2, 7);
    this.sfx('rumble');
  }

  mesh(def, n) {
    const mesh = new THREE.InstancedMesh(def.geometry, def.kit ? (kitMat || (kitMat = kitMaterial())) : this.material, n);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    this.meshes.push(mesh);
    return mesh;
  }

  // Where everything lands: the rarest on the head, the rest in two banks beside the ball and a low row in front, stacked where they overlap.
  layout() {
    const r = this.r, items = this.items;
    const head = items.find((it) => it.rare) || items.reduce((a, b) => (b.n < a.n ? b : a));
    const order = items.filter((it) => it !== head).sort((a, b) => b.rare - a.rare || a.n - b.n);
    const placed = [];
    let side = 1;
    const size = (it, k) => (k * r) / Math.max(0.05, it.def.radius, it.def.height * 0.5);   // tall things (towers) are measured by height
    head.s = size(head, 0.4);
    head.to = new THREE.Vector3(this.x, this.y + r * 0.9, -this.d);
    head.rot = -0.25;
    order.forEach((it, j) => {
      const k = it.rare ? 0.38 : 0.25 + 0.1 * Math.random();
      it.s = size(it, k);
      const front = !it.rare && j % 4 === 3;
      side = -side;
      const x = this.x + (front ? (Math.random() - 0.5) * 2 * r : side * r * (0.95 + 0.9 * Math.random()));
      const toward = front ? r * (1.05 + 0.6 * Math.random()) : r * (-0.3 + 1.2 * Math.random());   // towards the camera (downhill)
      const d = this.d + toward;
      let y = this.world.groundY(x, d);
      for (const q of placed) if (Math.hypot(q.x - x, q.d - d) < (q.w + k * r) * 0.8) y = Math.max(y, q.top);
      y = Math.min(y, this.world.groundY(x, d) + r * 1.1);
      placed.push({ x, d, w: k * r, top: y + it.def.height * it.s * 0.6 });
      it.to = new THREE.Vector3(x, y, -d);
      it.rot = (Math.random() - 0.5) * 1.6;
    });
    this.order = order.concat(head);   // the rarest flies last and lands on top
    this.order.forEach((it, j) => { it.delay = SHAKE + (j / this.order.length) * (END - SHAKE - FLIGHT - 0.05); });
  }

  write() {
    const { r, x, y, d, t } = this;
    for (const it of this.items) {
      const u = Math.min(1, Math.max(0, (t - it.delay) / FLIGHT));
      _p.set(x, y, -d).lerp(it.to, u);
      _p.y += Math.sin(Math.PI * u) * r * 1.6;
      const land = (t - it.delay - FLIGHT) / 0.18;
      const bounce = land > 0 && land < 1 ? Math.sin(Math.PI * land) * 0.22 : 0;
      _q.setFromAxisAngle(_up, it.rot * 2 + (1 - u) * 5);
      const s = u > 0 ? it.s : 0;
      _s.set(s * (1 + bounce), s * (1 - bounce), s * (1 + bounce));
      it.mesh.setMatrixAt(it.i, _m.compose(_p, _q, _s));
      it.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  /** Called where the game camera would be placed: it moves the camera, shakes the ball and advances the heap. */
  step(dt, camera) {
    const was = this.t;
    this.t = Math.min(END + 0.3, this.t + dt);
    const { r, x, y, d, t, ball } = this;
    if (was < END + 0.2) this.write();
    if (was < SHAKE && t >= SHAKE) { this.sfx('pop'); ball.emote('laugh', 2.5, 7); }
    if (t < SHAKE) {
      const k = Math.sin((t / SHAKE) * Math.PI);
      ball.group.position.x = x + Math.sin(t * 55) * r * 0.16 * k;
      ball.group.scale.set(1 + Math.sin(t * 40) * 0.08 * k, 1 - Math.sin(t * 40) * 0.08 * k, 1 + Math.sin(t * 40) * 0.08 * k);
    } else if (was < SHAKE) { ball.group.scale.set(1, 1, 1); ball.sync(); }
    // half width to fit: the ball and both banks
    const dist = (r * 2.35) / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
    const cz = -(d + dist), e = this.reduced ? 1 : smooth(Math.min(1, t / SHAKE));
    _v.set(x, Math.max(y + r * 2.7, this.world.groundY(x, d + dist) + r * 1.2), cz);
    camera.position.lerpVectors(this.from, _v, e);
    _v.set(x, y - r * 0.15, -d);
    camera.lookAt(_p.lerpVectors(this.look0, _v, e));
    if (camera.view) camera.clearViewOffset();
    if (t >= 1.2 && !this.lineEl && !this.done) this.banner();
    if (t >= END && !this.done) this.finish();
  }

  banner() {
    if (!this.line) return;
    const el = this.lineEl = document.createElement('div');
    el.className = 'shake-line';
    el.textContent = this.line;
    el.style.cssText = 'position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 20px);z-index:30;pointer-events:none;text-align:center;'
      + 'font:900 17px/1.35 system-ui,sans-serif;color:#fff;background:rgba(23,52,92,.86);border-radius:16px;padding:10px 14px';
    document.body.appendChild(el);
  }

  skip() { if (!this.done) { this.t = END + 0.3; this.write(); this.ball.group.scale.set(1, 1, 1); this.finish(); } }

  finish() {
    this.done = true;
    window.removeEventListener('pointerdown', this.tap, true);
    this.lineEl?.remove(); this.lineEl = null;
  }

  /** Burst again (3 times at most; the third drops a golden crate). Returns how many times so far, 0 when used up. */
  again() {
    if (!this.done || this.again3 >= 3 || this.t < END) return 0;
    this.again3++;
    this.t = 0;
    this.layout();
    if (this.again3 === 3 && this.lib.crate_gold) {
      const def = this.lib.crate_gold, mesh = this.mesh(def, 1);
      const s = (0.42 * this.r) / def.radius, d = this.d + this.r * 1.5;
      this.items.push({ mesh, i: 0, def, s, rot: 0.3, delay: END - FLIGHT, to: new THREE.Vector3(this.x, this.world.groundY(this.x, d), -d) });
    }
    this.ball.emote('laugh', 2.5, 7);
    this.sfx('pop');
    return this.again3;
  }

  /** The result card: the line, a lighter backdrop so the heap shows behind it, and a tap beside the buttons shakes again. */
  dress(card, { onAgain, onShare } = {}) {
    if (!card) return;
    this.card = card;
    card.style.background = 'linear-gradient(rgba(10,28,60,.72), rgba(10,28,60,.42) 40%, rgba(10,28,60,.6))';
    const add = (tag, css, text) => { const el = document.createElement(tag); el.style.cssText = css; el.textContent = text; return el; };
    const row = add('div', 'display:flex;gap:8px;align-items:center;justify-content:center;width:min(calc(100% - 24px),380px);margin:2px auto;flex:none;z-index:1', '');
    row.className = 'shake-row';
    if (this.line) row.appendChild(add('div', 'font:800 13px/1.3 system-ui,sans-serif;color:#fff;text-align:center;flex:1', this.line));
    if (onShare) {
      const b = add('button', 'flex:none;border:0;border-radius:14px;padding:9px 14px;font-size:20px;background:#fff', '📸');
      b.setAttribute('aria-label', 'PAYLAŞ');
      b.onclick = onShare;
      row.appendChild(b);
    }
    const at = card.querySelector('.fm-rbtns, #res-extra');
    if (at) at.parentNode.insertBefore(row, at); else card.appendChild(row);
    this.row = row;
    this.cardTap = (e) => { if (!e.target.closest('button, a') && this.again()) onAgain?.(this.again3); };
    card.addEventListener('pointerdown', this.cardTap);
  }

  dispose() {
    this.finish();
    if (this.card) { this.card.removeEventListener('pointerdown', this.cardTap); this.card.style.background = ''; this.row.remove(); this.card = null; }
    for (const m of this.meshes) { this.scene.remove(m); m.dispose(); }
    this.meshes.length = 0;
    this.items.length = 0;
    this.ball.group.scale.set(1, 1, 1);
  }
}
