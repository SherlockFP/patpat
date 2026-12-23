// GİZLİ BÖLGE (secret zones): rare ~320 m stretches of a YETİ RUSH run where the whole look switches to another art style.
// Look only: materials (cached map original -> zone material, restored exactly), sky, fog, lights, post pass, outline pass and set dressing.
// Collision, track, obstacles and pickups are untouched. Driven from main.js (tick after runner.update, render instead of post.render).
// Dev / screenshots: ?zone=cartoon in the URL or window.__forceZone = 'neon' (id or key; 'off' ends it) starts one at once.
import * as THREE from 'three';
import { t } from '../i18n.js';
import { ZU, OUTLINE_LAYER, zoneMaterial, makeSkyMat, makeHullMat, decorKinds, DECOR_N, DECOR_GAP } from '../zonelook.js';

const C = (h) => new THREE.Color(h);
// base: material family (null = keep the materials, post pass only). sky [top, mid, horizon], kind: 0 smooth, 1 banded, 2 paper, 3 synthwave sun, 4 cartoon (flat bands, outlined puffy clouds and sun).
// fog [colour, near, far]; hemi [sky, ground, intensity] / sun [colour, intensity] (null: keep the biome's); ink: hull outline { c, w px, wob }.
export const ZONES = [
  { id: 'gercekci', key: 'real', name: 'GERÇEKÇİ', base: 'std', sky: [0x41587a, 0x9aa3ad, 0xe9c39a], kind: 0, sunC: 0xffc27a, fog: [0xcdbfae, 25, 280], hemi: [0x8aa2c4, 0x3e3c3a, 0.8], sun: [0xffcf96, 2.6], flash: 0xffffff },      // golden hour: muted steel sky, warm haze, warm sun + cool fill
  { id: 'cizgi', key: 'cartoon', name: 'ÇİZGİ FİLM', base: 'toon', sky: [0x0a7bff, 0x38b6ff, 0xbff0ff], kind: 4, sunC: 0xffe14a, fog: [0xd8f4ff, 110, 420], hemi: [0xffffff, 0xd6e4ff, 1.2], sun: [0xfff6dc, 2.2], ink: { c: 0x0b0b14, w: 3.4, wob: 0 }, flash: 0xfff27a },      // (near-flat ambient: the bands come from the sun)
  { id: 'murekkep', key: 'ink', name: 'ÇÖP ADAM', base: 'lambert', sky: [0xf5f0e1, 0xf5f0e1, 0xf5f0e1], kind: 2, sunC: 0x000000, fog: [0xf5f0e1, 70, 320], hemi: [0xffffff, 0x777777, 1.0], sun: [0xffffff, 2.2], ink: { c: 0x111118, w: 2.4, wob: 0.9 }, flash: 0xf5f0e1, stick: true },
  { id: 'orman', key: 'forest', name: 'TUHAF ORMAN', base: 'lambert', sky: [0x14062e, 0x5a1e70, 0xd77aa0], kind: 0, sunC: 0xff9ad5, fog: [0x3b1d52, 40, 250], hemi: [0xd0a8ff, 0x1c4a38, 1.4], sun: [0xffb3e6, 1.3], flash: 0xd77aff },
  { id: 'piksel', key: 'pixel', name: 'RETRO PİKSEL', base: null, post: 'pixel', pal: 5, sky: [0x1b1d6e, 0x4b6ee0, 0xffb46b], kind: 1, sunC: 0xffe08a, fog: [0xffb46b, 45, 230], flash: 0xffffff },
  { id: 'neon', key: 'neon', name: 'NEON SYNTHWAVE', base: 'basic', sky: [0x08021c, 0x34095a, 0xff3fa0], kind: 3, sunC: 0xffd040, fog: [0x220640, 25, 260], ink: { c: 0xff2bd6, w: 1.8, wob: 0 }, flash: 0xff3fd0 },
  { id: 'blok', key: 'block', name: 'BLOK DÜNYA', base: 'lambert', sky: [0x4f86ff, 0x8db8ff, 0xcfe4ff], kind: 1, sunC: 0xfff3b0, fog: [0xbcd8ff, 50, 240], hemi: [0xffffff, 0x8a9a7a, 1.35], sun: [0xfff6e0, 1.7], flash: 0xffffff },
];
for (const Z of ZONES) { Z.cSky = Z.sky.map(C); Z.cSun = C(Z.sunC); Z.cFog = C(Z.fog[0]); Z.cFlash = C(Z.flash); if (Z.hemi) { Z.cH0 = C(Z.hemi[0]); Z.cH1 = C(Z.hemi[1]); } if (Z.sun) Z.cS = C(Z.sun[0]); if (Z.ink) Z.cInk = C(Z.ink.c); }
export const zoneBy = (k) => ZONES.find((z) => z.id === k || z.key === k) || null;

export const ZONE_P = 0.1;      // chance per chapter boundary (chapter 2 on); the first hit is the run's only zone
export const ZONE_LEN = 320;    // metres
const ZONE_MAX_N = 60;
const LS = 'patpat.secretZones';

function hash01(seed, n) {      // pure (seed, n) -> [0, 1): the roll never touches Math.random, so a seed replays its zone
  let h = (seed ^ Math.imul(n + 0x9e37, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d); h = Math.imul(h ^ (h >>> 15), 0x846ca68b); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
/** The run's secret zone: { n: chapter it opens, id } or null. Never chapter 1. */
export function zoneRoll(seed) {
  seed >>>= 0;
  for (let n = 2; n <= ZONE_MAX_N; n++) if (hash01(seed, n) < ZONE_P) return { n, id: ZONES[Math.floor(hash01(seed ^ 0x5bd1e995, n) * ZONES.length)].id };
  return null;
}
/** nobody waits 7 km for the first one: whoever has never found a zone meets one at chapter 2, from the second run */
export const zoneDue = (r) => (r.depth >= 1 && !r.duel && !zonesFound().length ? { n: 2, id: ZONES[(r.seed >>> 0) % ZONES.length].id } : zoneRoll(r.seed));
/** Endless chapter runs only: no campaign level, tutorial or daily. (The weekly mutator is a normal Rush: allowed, the zone is look-only.) */
export const zoneAllowed = (r) => !!(r && r.chapters && !r.level && !r.tut && !r.daily);

export function zonesFound() { try { const a = JSON.parse(localStorage.getItem(LS) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function markFound(id) { const a = zonesFound(); if (!a.includes(id)) { a.push(id); try { localStorage.setItem(LS, JSON.stringify(a)); } catch (e) { /* private mode */ } } return a.length; }

if (typeof location !== 'undefined' && typeof window !== 'undefined') { try { const z = new URLSearchParams(location.search).get('zone'); if (z) window.__forceZone = z; } catch (e) { /* ignore */ } }

const _f = { pos: new THREE.Vector3(), tan: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() };
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _Y = new THREE.Vector3(0, 1, 0), _col = new THREE.Color();

export class SecretZones {
  constructor({ renderer = null, scene, camera = null, post = null, gov = null }) {
    Object.assign(this, { renderer, scene, camera, post, gov });
    this.Z = null; this.on = false; this.trk = null; this.roll = null; this.used = false;
    this.cache = new Map(); this.cacheF = new Map(); this.back = new Map(); this.ckey = '';      // original -> zone material (F: geometry without normals), zone -> original
    this.list = [];       // meshes we swapped (restored even if they left the scene meanwhile)
    this.scanT = 0; this.time = 0;
    this.skyMat = null; this.hull = null; this.envTex = null; this.decor = {}; this.stick = null;
    this._visit = (o) => this.swap(o);
    this._unvisit = (o) => { const b = o.isMesh && this.back.get(o.material); if (b) { o.material = b; o.layers.disable(OUTLINE_LAYER); } };      // (a clone made mid-zone copied the outline bit too)
    this._sync = (z, o) => { z.opacity = o.opacity; z.visible = o.visible; if (o.color && z.color) z.color.copy(o.color); if (o.emissive && z.emissive) z.emissive.copy(o.emissive); };
  }

  /** every runner frame (runner = null outside YETİ RUSH: restores) */
  tick(runner, dt) {
    if (!runner || !runner.track || runner.state === 'idle') { if (this.on) this.exit(false); return; }
    if (runner.track !== this.trk) {      // a new run (start / retry): its own roll; the previous run's objects are gone
      if (this.on) this.exit(true);
      this.trk = runner.track; this.used = false; this.roll = zoneAllowed(runner) ? zoneDue(runner) : null;
      this.dropCache();
    }
    const f = typeof window !== 'undefined' ? window.__forceZone : null;
    if (f) { window.__forceZone = null; if (this.on) this.exit(false); const Z = zoneBy(f); if (Z) this.enter(Z, runner, runner.b.s + ZONE_LEN, true); }
    const ch = runner.chap;
    if (!this.on && !this.used && this.roll && ch && !ch.bonus && ch.n === this.roll.n && runner.b.s >= (ch.r0 ?? ch.s0) && runner.state === 'play')      /* (never over the fork or the sprint) */ this.enter(zoneBy(this.roll.id), runner, Math.min(ch.s1 - 10, (ch.r0 ?? ch.s0 ?? runner.b.s) + ZONE_LEN), false);      // anchored to the chapter start: the end (and the x2 stretch) does not depend on frame timing
    if (!this.on) return;
    if (runner.b.s >= this.s1 || runner.state === 'over' || runner.state === 'finished') { this.exit(false); return; }
    this.frame(runner, dt);
  }

  enter(Z, runner, s1, forced) {
    this.Z = Z; this.on = true; this.used = true; this.s1 = s1; this.run = runner; this.env = runner.env;
    const lite = !!(this.post?.lite || this.gov?.lite);
    this.base = Z.base === 'std' && lite ? 'lambert' : Z.base;      // last quality rung: GERÇEKÇİ drops the physical shading (cheapest variant)
    if (this.ckey !== Z.key + this.base) this.dropCache();
    this.ckey = Z.key + this.base;
    this.mc = runner.mutCoin; if (!forced) runner.mutCoin = this.mc * 2;      // shortcut: the x2 rides the weekly-mutator coin factor (no runner.js hook); restored on exit. A forced (?zone= preview) zone pays nothing extra
    this.ball = runner.ctx?.ball?.snow || null;      // the ball keeps its own material (ghost / skins write to it mid-zone); it only gets the ink rim
    const env = this.env;
    if (env?.sky) { this.skyMat = this.skyMat || makeSkyMat(); this.sky0 = env.sky.material; env.sky.material = this.skyMat; const u = this.skyMat.uniforms; u.zTop.value.copy(Z.cSky[0]); u.zMid.value.copy(Z.cSky[1]); u.zHor.value.copy(Z.cSky[2]); u.zSunC.value.copy(Z.cSun); u.zKind.value = Z.kind; }
    if (this.post) { this.mode0 = this.post.mode; this.post.setMode(Z.post || 'normal'); if (this.post.mat?.uniforms.uPal) this.post.mat.uniforms.uPal.value = Z.pal || 9; }
    if (Z.ink) { this.hull = this.hull || makeHullMat(); ZU.zInk.value.copy(Z.cInk); ZU.zWob.value = Z.ink.wob; }
    this.env0 = this.scene.environment;
    if (Z.key === 'real' && this.renderer && !this.envTex && !lite) this.envTex = buildEnv(this.renderer, Z);      // the PMREM bake is synchronous: not on the last quality rung
    this.decorOn(Z, runner.b.s);
    if (Z.stick) this.stickOn(runner.yeti);
    this.scanT = 0; this.swapAll();
    flashDom(Z.cFlash);
    if (!forced) {
      const ui = runner.ctx?.ui;
      runner.queueBanner?.(t('GİZLİ BÖLGE') + ': ' + t(Z.name) + '! · ' + t('x2 KAR TANESİ'), 5, 1.8, true);
      const n = markFound(Z.id);
      const toast = () => ui?.toastSoft?.(t(`${n}/${ZONES.length} gizli bölge bulundu`), { icon: '🗝️', prio: 2, info: true });
      if (runner.after) runner.after(2.2, toast); else toast();
      runner.ctx?.meta?.track?.('secret_zone', { id: Z.id, n: this.roll?.n || 0, found: n });
    }
  }

  exit(newRun) {
    const Z = this.Z, env = this.env, run = this.run;
    this.on = false;
    for (const o of this.list) { const b = this.back.get(o.material); if (b) o.material = b; o.layers.disable(OUTLINE_LAYER); }
    this.list.length = 0;
    this.scene.traverse(this._unvisit);      // clones of swapped meshes made during the zone
    if (env?.sky && this.sky0) env.sky.material = this.sky0;
    this.sky0 = null;
    if (env) env._lookDirty = true;      // the biome look (fog / sky / light colours) is re-applied on its next update
    if (this.post && Z) { this.post.setMode(this.mode0); if (this.post.mat?.uniforms.uPal) this.post.mat.uniforms.uPal.value = 9; }
    if (Z) this.scene.environment = this.env0 || null;
    for (const k in this.decor) this.decor[k].forEach((d) => d.mesh.removeFromParent());
    if (this.stick) this.stickOff();
    if (!newRun && run) run.mutCoin = this.mc;
    if (Z && !newRun) flashDom(Z.cFlash);
    this.Z = null; this.run = null; this.env = null;
  }

  dropCache() {
    this.cache.forEach((z) => z.dispose()); this.cacheF.forEach((z) => z.dispose());
    this.cache.clear(); this.cacheF.clear(); this.back.clear(); this.ckey = '';
  }

  swap(o) {
    if (!o.isMesh || o === this.env?.sky) return;
    if (o === this.ball) { if (this.Z.ink && !o.layers.isEnabled(OUTLINE_LAYER)) { o.layers.enable(OUTLINE_LAYER); this.list.push(o); } return; }
    const m = o.material;
    if (!m || Array.isArray(m) || m.isShaderMaterial || m.userData.zone || (m.transparent && !m.depthWrite)) return;      // particles / glows / custom shaders keep theirs
    const flat = !o.geometry?.attributes?.normal, M = flat ? this.cacheF : this.cache;
    let z = M.get(m);
    if (!z) { z = zoneMaterial(m, this.Z.key, this.base, flat); M.set(m, z); this.back.set(z, m); }
    o.material = z; this.list.push(o);
    if (this.Z.ink && !flat && !m.transparent) o.layers.enable(OUTLINE_LAYER);
  }

  swapAll() {
    if (this.Z.base) { this.scene.traverse(this._visit); this.cache.forEach(this._sync); this.cacheF.forEach(this._sync); }
  }

  frame(runner, dt) {
    const Z = this.Z, env = this.env, lite = !!(this.post?.lite || this.gov?.lite);
    this.time += dt; ZU.zT.value = this.time;
    if ((this.scanT -= dt) <= 0) { this.scanT = 0.25; this.swapAll(); }      // new track pieces / props / pooled meshes join the look
    if (this.renderer) { ZU.zDpr.value = this.renderer.getPixelRatio(); this.renderer.getDrawingBufferSize(ZU.zRes.value); ZU.zW.value = (Z.ink ? Z.ink.w : 2) * ZU.zDpr.value; }
    this.outline = !!Z.ink;      // also on the last quality rung: the outline IS the look (lite / software GL screenshots showed none); costs one extra draw per inked mesh for ~15 s
    if (Z.key === 'real') this.scene.environment = !lite && (!this.gov || this.gov.level <= 1) ? this.envTex : null;
    if (env) {
      env.fog.color.copy(Z.cFog); env.bg?.copy?.(Z.cFog);
      env.fog.near = Z.fog[1]; env.fog.far = Math.max(Z.fog[2], 2 * (runner.b.vs || 0));
      if (Z.hemi && env.hemi) { env.hemi.color.copy(Z.cH0); env.hemi.groundColor.copy(Z.cH1); env.hemi.intensity = Z.hemi[2]; }
      if (Z.sun && env.sunL) { env.sunL.color.copy(Z.cS); env.sunL.intensity = Z.sun[1]; }
      if (env.bd) env.bd.visible = false;
      if (env.disc) env.disc.visible = false;
      if (env.stars) env.stars.visible = false;
      if (env.aurora) env.aurora.visible = false;
      if (this.skyMat) this.skyMat.uniforms.zSun.value.set(env._fx || 0, 0.07, env._fz || -1).normalize();
    }
    this.decorFrame(runner, lite);
    if (this.stick) this.stickFrame(runner.yeti);
  }

  /** draws the frame while a zone runs (false: not active, draw as usual) */
  render() {
    if (!this.on || !this.renderer) return false;
    const r = this.renderer, sc = this.scene, cam = this.camera;
    if (this.post) this.post.render(sc, cam); else r.render(sc, cam);
    if (this.outline && !(this.post && this.post.usesTarget())) {      // ink pass: only the flagged meshes, back faces pushed out, over the finished frame
      const mask = cam.layers.mask, bg = sc.background, ac = r.autoClear;
      cam.layers.set(OUTLINE_LAYER); sc.overrideMaterial = this.hull; sc.background = null; r.autoClear = false;
      r.render(sc, cam);
      cam.layers.mask = mask; sc.overrideMaterial = null; sc.background = bg; r.autoClear = ac;
    }
    return true;
  }

  // ---- set dressing: oversized mushrooms / voxel trees / neon pyramids beside the track ----
  decorOn(Z, s) {
    const kinds = decorKinds(Z.key);
    if (!kinds) return;
    let D = this.decor[Z.key];
    if (!D) {
      D = this.decor[Z.key] = kinds.map((k) => {
        const mesh = new THREE.InstancedMesh(k.geo(), zoneMaterial(new THREE.MeshLambertMaterial({ color: 0xffffff }), Z.key, Z.base === 'basic' ? 'basic' : 'lambert', false), DECOR_N);
        mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        for (let i = 0; i < DECOR_N; i++) mesh.setColorAt(i, _col.setHex(k.col[i % k.col.length]));
        return { mesh, k };
      });
      this.dS = new Float32Array(DECOR_N); this.dU = new Float32Array(DECOR_N); this.dK = new Float32Array(DECOR_N); this.dL = new Float32Array(DECOR_N); this.dY = new Float32Array(DECOR_N);
    }
    this.seed = 12345;
    for (let i = 0; i < DECOR_N; i++) this.place(i, s + 30 + i * DECOR_GAP, Z);
    for (const d of D) { this.scene.add(d.mesh); if (Z.ink) d.mesh.layers.enable(OUTLINE_LAYER); }
  }

  rnd() { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0; return this.seed / 4294967296; }

  place(i, s, Z) {
    this.dS[i] = s; this.dU[i] = (this.rnd() < 0.5 ? -1 : 1) * (15 + this.rnd() * 22);      // >= 15 m off the centre line: beside the track, never on it
    this.dK[i] = 0.6 + this.rnd() * 0.9; this.dY[i] = this.rnd() * 6.283;
    this.dL[i] = Z.key === 'forest' && this.rnd() < 0.4 ? 4 + this.rnd() * 10 : Z.key === 'neon' ? -2 : 0;      // a third of the mushrooms float
  }

  decorFrame(runner, lite) {
    const D = this.decor[this.Z.key], tr = runner.track;
    if (!D || !tr?.toWorld) return;
    const s = runner.b.s, n = lite ? 10 : DECOR_N;
    for (let i = 0; i < DECOR_N; i++) {
      if (this.dS[i] < s - 20) this.place(i, this.dS[i] + DECOR_N * DECOR_GAP, this.Z);
      tr.toWorld(this.dS[i], this.dU[i], 0, _v);
      const bob = this.dL[i] > 0 ? this.dL[i] + Math.sin(this.time * 0.9 + i) * 0.8 : this.dL[i];
      for (let j = 0; j < D.length; j++) {
        const d = D[j], k = d.k, K = this.dK[i];
        _q.setFromAxisAngle(_Y, this.dY[i] + (this.dL[i] > 0 ? this.time * 0.2 : 0));
        _v2.set(_v.x, _v.y + bob + (k.top || 0) * K, _v.z);
        _s.set(k.sc[0] * K, k.sc[1] * K, k.sc[2] * K);
        d.mesh.setMatrixAt(i, _m.compose(_v2, _q, _s));
      }
    }
    for (let j = 0; j < D.length; j++) { D[j].mesh.count = n; D[j].mesh.instanceMatrix.needsUpdate = true; }
  }

  // ---- ÇÖP ADAM: the Yeti as a stick figure (one thin black cylinder per bone, a paper head with an ink rim) ----
  stickOn(yeti) {
    const mesh = yeti?.mesh;
    if (!mesh) return;
    const bones = [];
    mesh.traverse((o) => { if (o.isBone && o.parent?.isBone) bones.push(o); });
    if (!bones.length) return;      // the capsule fallback: it is simply inked
    const lines = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 5).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0x111118 }), bones.length);
    lines.frustumCulled = false; lines.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const head = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: 0xf5f0e1 }));
    head.layers.enable(OUTLINE_LAYER); head.frustumCulled = false;
    lines.material.userData.zone = head.material.userData.zone = 'ink';      // ours: never swapped
    this.scene.add(lines, head);
    this.stick = { lines, head, bones, hb: mesh.getObjectByName('head') || bones[bones.length - 1], vis0: mesh.visible, yeti };
  }

  stickFrame(yeti) {
    const S = this.stick, on = !!yeti?.group?.visible;
    S.lines.visible = S.head.visible = on; yeti.mesh.visible = !on;
    if (!on) return;
    for (let i = 0; i < S.bones.length; i++) {
      const b = S.bones[i];
      _v.setFromMatrixPosition(b.parent.matrixWorld); _v2.setFromMatrixPosition(b.matrixWorld).sub(_v);
      const len = _v2.length() || 0.001;
      _q.setFromUnitVectors(_Y, _v2.multiplyScalar(1 / len));
      _s.set(0.07, len, 0.07);      // world metres: the bones already carry the Yeti's scale
      S.lines.setMatrixAt(i, _m.compose(_v, _q, _s));
    }
    S.lines.instanceMatrix.needsUpdate = true;
    S.head.position.setFromMatrixPosition(S.hb.matrixWorld); S.head.scale.setScalar(0.34);
  }

  stickOff() {
    const S = this.stick; this.stick = null;
    if (S.yeti.mesh) S.yeti.mesh.visible = S.vis0;
    for (const o of [S.lines, S.head]) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); }
    S.lines.dispose();
  }
}

// GERÇEKÇİ: a soft sky light probe (prefiltered once, kept for the session) so the physical materials get real ambient + sheen
function buildEnv(renderer, Z) {
  try {
    const pm = new THREE.PMREMGenerator(renderer), sc = new THREE.Scene(), m = makeSkyMat(), g = new THREE.SphereGeometry(1, 24, 12);
    const u = m.uniforms; u.zTop.value.copy(Z.cSky[0]); u.zMid.value.copy(Z.cSky[1]); u.zHor.value.copy(Z.cSky[2]); u.zSunC.value.copy(Z.cSun); u.zSun.value.set(0.4, 0.5, -0.75).normalize();
    sc.add(new THREE.Mesh(g, m));
    const tex = pm.fromScene(sc, 0.02, 0.1, 10).texture;
    pm.dispose(); g.dispose(); m.dispose();
    return tex;
  } catch (e) { return null; }
}

// the switch itself: a quick full-screen flash in the zone's colour, eased out by CSS (one DOM node, created once)
let flashEl = null;
function flashDom(c) {
  if (typeof document === 'undefined' || !document.body) return;
  if (!flashEl) { flashEl = document.createElement('div'); flashEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:50;opacity:0;'; document.body.appendChild(flashEl); }
  flashEl.style.background = '#' + c.getHexString();
  flashEl.style.transition = 'none'; flashEl.style.opacity = '0.4';      // (0.95 painted the whole screen yellow for half a second)
  void flashEl.offsetWidth;      // commit the full flash before the fade starts
  flashEl.style.transition = 'opacity 0.5s ease-out'; flashEl.style.opacity = '0';
}
