// village.js — YETİ KÖYÜ: the lobby backdrop. A small static diorama on a terrace below the ball: 16 building slots (8 bought with ❄️ through
// meta.village, 8 settler houses that move in as the player levels up), each with 3 looks, and a trophy plaza with the KALE / KULE of every
// conquered ÇIĞ world in its town theme. One InstancedMesh per prop type + one merged ground mesh: the draw calls are the number of types used.
//
//   const v = new Village(lib, mat); v.build(villageState(meta, save)); scene.add(v.group);   v.pick(ndcX, ndcY, camera) -> slot / trophy / null
//   villagePlan(state, has) is pure (node checks: scripts/check-village.mjs).
import * as THREE from 'three';

export const BUY_N = 8, GROW_N = 8, SLOT_N = BUY_N + GROW_N, TROPHY_N = 8;
// settler slot k moves in at player level GROW_AT[k], grows to its 2nd look 12 levels later and to its 3rd 30 levels later
export const GROW_AT = [2, 4, 7, 10, 14, 19, 25, 32];
// look per slot: [tier 1, tier 2, tier 3]; each entry lists fallbacks (the Kenney set is missing in node and when its download failed)
const T1 = [['k_tent', 'kiosk'], ['cabin']], T2 = [['k_house_a', 'house'], ['k_house_f', 'shop'], ['k_house_h', 'house']], T3 = [['k_house_c', 'house_tall'], ['house_tall']];
const LOOK = (i) => [T1[i % 2], T2[i % 3], i % 4 === 0 ? ['clocktower'] : T3[i % 2]];
const HALL = [['cabin'], ['k_house_c', 'house_tall'], ['clocktower']];   // slot 0: the village hall
// trophy per ÇIĞ world (1..8): its town theme's KALE, or its KULE where two worlds share a theme (cigplan TOWN_THEMES)
export const TROPHY = ['clocktower', 'gondola_station', 'ship', 'castle', 'stadium', 'radio_tower', 'rocket_pad', 'water_tower'];
const DECO = { pine: ['k_pine_a', 'pine'], lamp: ['k_lantern', 'snowman'], flag: ['k_flag', 'fence'], fence: ['k_fence', 'fence'], man: ['k_snowman_hat', 'snowman'] };

// look 1..3 of a bought slot from its meta level (0..5)
export const buyTier = (lv) => [0, 1, 2, 2, 3, 3][Math.max(0, Math.min(5, lv | 0))];
export const growTier = (k, L) => (L >= GROW_AT[k] + 30 ? 3 : L >= GROW_AT[k] + 12 ? 2 : L >= GROW_AT[k] ? 1 : 0);

// Layout: the ball stands on a small ledge (origin, +z = towards the camera); the village fills a bowl below it, the trophy plaza on a terrace at
// the far rim. A portrait phone sees about ±22° round straight ahead, so every slot sits inside that wedge (angle, distance): deeper rows sit
// higher on screen, the plaza fills the band right above the ball.
export function floorY(r, ahead = true) {
  if (r < 2.4) return -0.05;   // the ball's ledge
  if (!ahead) return -0.05 + (r - 2.4) * 0.4;   // behind the camera: a snow bank (never seen)
  if (r < 8) return -0.05 - (r - 2.4) * 1.15;   // the drop into the bowl
  if (r < 70) return -6.5 - Math.min(1.5, (r - 8) * 0.03);   // the village floor
  if (r < 74) return -8 + (r - 70) * 0.75;   // up the terrace wall
  return r < 92 ? -5 : -5 + (r - 92) * 0.45;   // the plaza terrace, then the far hills
}
const ARC = (a, r) => { const x = Math.sin(a * Math.PI / 180) * r, z = -Math.cos(a * Math.PI / 180) * r; return { x, z, y: floorY(r) }; };
const SLOT_POS = [
  ARC(-12, 24), ARC(12, 24), ARC(-20, 31), ARC(20, 31), ARC(-8, 38), ARC(8, 38), ARC(-17, 46), ARC(17, 46),   // bought
  ARC(-23, 22), ARC(23, 22), ARC(-13, 55), ARC(13, 55), ARC(-3.5, 47), ARC(3.5, 47), ARC(-21, 63), ARC(21, 63),   // settlers
];
const TROPHY_POS = Array.from({ length: TROPHY_N }, (_, i) => ARC((i < 4 ? -1 : 1) * (4.5 + (i % 4) * 5), 82));
const SLOT_SCALE = 0.62, TROPHY_H = 11;

/** The diorama for a village state: { levels[8], trophies {1..8:1}, level (player), open[8] }. has(name) says if the prop library holds a type. */
export function villagePlan(st, has = () => true) {
  const pickT = (alts) => alts.find(has) || null;
  const items = [], slots = [], trophies = [];
  const put = (type, x, y, z, yaw, s, tag) => { if (type) items.push({ type, x, y, z, yaw, s, tag }); };
  for (let i = 0; i < SLOT_N; i++) {
    const p = SLOT_POS[i], buy = i < BUY_N, k = i - BUY_N;
    const tier = buy ? buyTier(st.levels?.[i]) : growTier(k, st.level | 0);
    const open = buy ? !!st.open?.[i] : tier > 0;
    const yaw = Math.atan2(-p.x, -p.z);   // the door faces the ball
    const type = tier ? pickT((i === 0 ? HALL : LOOK(i))[tier - 1]) : null;
    slots.push({ id: i, buy, tier, open, type, x: p.x, y: p.y, z: p.z });
    if (type) put(type, p.x, p.y, p.z, yaw, SLOT_SCALE * (tier === 3 && type === 'clocktower' ? 0.42 : 1), 's' + i);
    else if (open) { put(pickT(DECO.flag), p.x, p.y, p.z, yaw, 1.4, 's' + i); put(pickT(DECO.fence), p.x - 2, p.y, p.z, yaw, 1.6, 's' + i); put(pickT(DECO.fence), p.x + 2, p.y, p.z, yaw, 1.6, 's' + i); }   // an empty plot: a flag between two fences
    if (tier >= 2) put(pickT(DECO.pine), p.x + (p.x < 0 ? -4.5 : 4.5), p.y, p.z + 1.5, 0, 0.55 + 0.1 * (i % 3), 's' + i);
  }
  for (let w = 1; w <= TROPHY_N; w++) {
    const p = TROPHY_POS[w - 1], got = !!st.trophies?.[w], type = got ? pickT([TROPHY[w - 1], 'castle']) : null;
    trophies.push({ w, got, type, x: p.x, y: p.y, z: p.z });
    put('pedestal', p.x, p.y, p.z, 0, 1, 't' + w);
    if (type) put(type, p.x, p.y + 1.2, p.z, Math.atan2(-p.x, -p.z), 1, 't' + w);
  }
  // the plaza and paths: lamps along the far rim, a snowman by the hall, a few pines on the slope (fixed: they are scenery, not progress)
  for (let i = 0; i < 8; i++) { const q = ARC((i - 3.5) * 5, 75); put(pickT(DECO.lamp), q.x, q.y, q.z, 0, 1.6, ''); }
  { const q = ARC(-6, 14); put(pickT(DECO.man), q.x, q.y, q.z, 0.4, 1.2, ''); }
  for (let i = 0; i < 12; i++) { const q = ARC((i < 6 ? -1 : 1) * (25 + (i % 6) * 4), 14 + (i % 6) * 11); put(pickT(DECO.pine), q.x, q.y, q.z, i, 0.6 + (i % 3) * 0.2, ''); }
  const types = [...new Set(items.map((x) => x.type))];
  return { items, slots, trophies, types, drawCalls: types.length + 1 };   // + the merged ground
}

/** What the lobby needs to know, read once per menu build. */
export function villageState(meta, levelInfo) {
  const v = meta.village();
  return { levels: v.slots.map((s) => s.level), open: v.slots.map((s) => s.open), trophies: v.trophies, level: levelInfo?.level | 0 };
}

// ground: a bowl — the ledge the ball stands on, the terraced village floor, the raised plaza rim; vertex colours, one mesh
function groundGeo() {
  const g = new THREE.PlaneGeometry(300, 300, 50, 50);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), ahead = z < 0;
    p.setY(i, floorY(r, ahead));
    const path = Math.abs(x) < 3.2 && ahead && r > 8 && r < 74;   // the high street to the plaza
    c.setHex(path ? 0xc9d4e6 : r > 73 && r < 92 && ahead ? 0xdde6f3 : 0xf4f8ff).multiplyScalar(0.92 + 0.08 * Math.sin(x * 0.7) * Math.cos(z * 0.5));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
function pedestalGeo() {
  const g = new THREE.CylinderGeometry(3.4, 3.8, 1.2, 8).translate(0, 0.6, 0).toNonIndexed();
  const n = g.attributes.position.count, col = new Float32Array(n * 3).fill(0);
  for (let i = 0; i < n; i++) { const top = g.attributes.position.getY(i) > 1.1; col[i * 3] = top ? 0.95 : 0.55; col[i * 3 + 1] = top ? 0.78 : 0.62; col[i * 3 + 2] = top ? 0.3 : 0.75; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

export class Village {
  constructor(lib, mat) {
    this.lib = lib; this.mat = mat;
    this.group = new THREE.Group();
    this.group.name = 'village';
    this.ground = new THREE.Mesh(groundGeo(), mat);
    this.ped = { geometry: pedestalGeo(), height: 1.2 };
    this.group.add(this.ground);
    this.meshes = [];
    this.plan = null;
    this.key = '';
  }
  def(type) { return type === 'pedestal' ? this.ped : this.lib[type]; }
  /** Rebuild the instanced props for a state; a no-op when nothing visible changed. Returns true when it rebuilt. */
  build(st) {
    const plan = villagePlan(st, (n) => !!this.def(n));
    const key = plan.items.map((x) => x.type + x.tag).join();
    this.plan = plan;
    if (key === this.key) return false;
    this.key = key;
    for (const m of this.meshes) { this.group.remove(m); m.dispose(); }
    this.meshes = [];
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
    for (const type of plan.types) {
      const list = plan.items.filter((x) => x.type === type), d = this.def(type);
      const mesh = new THREE.InstancedMesh(d.geometry, this.mat, list.length);
      list.forEach((x, i) => {
        // trophies are scaled to one height: a 46 m radio tower and a 13 m ship stand side by side
        const k = x.tag[0] === 't' && type !== 'pedestal' ? TROPHY_H / Math.max(1, d.height) : x.s;
        mesh.setMatrixAt(i, m4.compose(v.set(x.x, x.y, x.z), q.setFromEuler(e.set(0, x.yaw, 0)), s.setScalar(k)));
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.matrixAutoUpdate = false;
      this.group.add(mesh);
      this.meshes.push(mesh);
    }
    return true;
  }
  /** Screen pick (NDC): the nearest slot / trophy whose projected footprint holds the point, or null. */
  pick(nx, ny, camera) {
    if (!this.plan || !this.group.visible) return null;
    this.group.updateMatrixWorld();
    let best = null, bd = Infinity;
    const v = new THREE.Vector3(), u = new THREE.Vector3();
    const test = (o, h, kind) => {
      v.set(o.x, o.y + h * 0.5, o.z).applyMatrix4(this.group.matrixWorld);
      u.copy(v).project(camera);
      if (u.z > 1) return;
      const dist = v.distanceTo(camera.position), rad = Math.max(0.06, (h * 0.6) / dist);   // ~ the building's half size on screen in NDC
      const dd = Math.hypot((u.x - nx) * camera.aspect, u.y - ny);
      if (dd < rad && dd < bd) { bd = dd; best = { kind, ...o }; }
    };
    for (const s of this.plan.slots) if (s.open || s.tier) test(s, 6, 'slot');
    for (const t of this.plan.trophies) test(t, TROPHY_H, 'trophy');
    return best;
  }
  dispose() {
    for (const m of this.meshes) m.dispose();
    this.ground.geometry.dispose();
    this.ped.geometry.dispose();
    this.group.removeFromParent();
  }
}
