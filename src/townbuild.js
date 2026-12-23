// townbuild.js — builds the finale town, its skyline, its street and the boss's village into a World. A lazy chunk: no town stands in the first minute of a run,
// so the first download does not carry it. world.js loads it at start and calls install(); until then (or if it never comes) World.plainTown is the town.
import * as THREE from 'three';
import { TOWN_THEMES } from './cigplan.js';
import { LABEL } from './config.js';
import { makeRng } from './rng.js';
import { townLayout, skyline, resolveTheme, townTons, massOf } from './townplan.js';

// KIT = theme id -> the town from the Blender kits (keys of assets.js kit()): used as soon as its houses are loaded, the lists of cigplan TOWN_THEMES are the fallback.
// hill = the monument on the hill that closes the valley behind the finish (the first one that is not already the town's own KALE): seen from far up the slope
const KIT = {
  alpine: { houses: ['house_chalet', 'house_townhouse', 'house_cottage', 'house_bakery', 'house_inn'], otel: 'townhall', kule: 'clocktower', kale: 'castle', hill: ['castle', 'galata_tower'], street: ['stall', 'busstop'], cars: ['car'] },
  ski: { houses: ['house_chalet', 'house_inn', 'house_cottage', 'house_townhouse'], otel: 'station', kule: 'clocktower', kale: 'ski_jump', hill: ['yeti_statue'], street: ['stall', 'busstop'], cars: ['car', 'bus'] },
  harbour: { houses: ['house_townhouse', 'house_cottage', 'house_bakery', 'house_inn'], otel: 'markethall', kule: 'lighthouse', kale: 'galleon', hill: ['galata_tower'], street: ['stall'], cars: ['car'] },
  castle: { houses: ['house_townhouse', 'house_inn', 'house_chalet'], otel: 'church', kule: 'clocktower', kale: 'castle', hill: ['ice_palace'], street: ['stall'], cars: ['car'] },
  downtown: { houses: ['apt_balcony', 'apt_step', 'theatre', 'house_townhouse'], otel: 'apt_step', kule: 'ferris_wheel', kale: 'stadium', hill: ['tower_spire'], street: ['busstop'], cars: ['car'] },
  colony: { houses: ['moondome', 'robotfactory', 'arcade', 'apt_round'], otel: 'apt_round', kule: 'observatory', kale: null, hill: ['ringed_planet'], street: ['fountain'], cars: ['bus'] },
  kristal: { houses: ['apt_round', 'apt_step', 'house_chalet', 'house_townhouse'], otel: 'apt_round', kule: 'tower_spire', kale: 'ice_palace', hill: ['sky_castle'], street: ['lamppost'], cars: ['bus'] },
  pazar: { houses: ['house_bakery', 'house_toyshop', 'house_townhouse', 'house_inn', 'arcade'], otel: 'markethall', kule: 'clocktower', kale: 'castle', hill: ['galata_tower'], street: ['awning_stall', 'food_cart'], cars: ['car'] },
  tuz: { houses: ['house_cottage', 'house_chalet', 'house_bakery', 'house_townhouse'], otel: 'station', kule: 'windmill', kale: 'galleon', hill: ['galata_tower'], street: ['salt_cone', 'wood_pier'], cars: ['car'] },
  yayla: { houses: ['yayla_house', 'house_cottage', 'house_chalet', 'yayla_house'], otel: 'house_inn', kule: 'windmill', kale: 'castle', hill: ['stone_bridge'], street: ['serender'], cars: ['car'] },
  iskele: { houses: ['house_townhouse', 'house_cottage', 'house_bakery', 'apt_balcony'], otel: 'apt_round', kule: 'lighthouse', kale: 'galleon', hill: ['galata_tower'], street: ['mooring_bollard', 'stall'], cars: ['car', 'bus'] },
  istasyon: { houses: ['house_townhouse', 'house_inn', 'house_bakery', 'house_chalet'], otel: 'house_inn', kule: 'clocktower', kale: 'station', hill: ['volcano_crater'], street: ['signal_post', 'fountain'], cars: ['car', 'bus'] },
  kaplica: { houses: ['bath_house', 'house_townhouse', 'house_cottage', 'house_bakery'], otel: 'house_inn', kule: 'tower_spire', kale: 'theatre', hill: ['ice_palace'], street: ['fountain'], cars: ['bus'] },
};
for (const t of TOWN_THEMES) t.kit = KIT[t.id];
Object.assign(LABEL, {
  t_house_chalet: 'DAĞ EVİ', t_house_townhouse: 'KONAK', t_house_cottage: 'EV', t_house_bakery: 'FIRIN', t_house_inn: 'HAN', t_house_toyshop: 'OYUNCAKÇI',
  t_clocktower: 'SAAT KULESİ', t_townhall: 'BELEDİYE', t_castle: 'KALE', t_station: 'TREN GARI', t_ski_jump: 'ATLAMA KULESİ', t_markethall: 'ÇARŞI', t_lighthouse: 'DENİZ FENERİ',
  t_galleon: 'KALYON', t_church: 'KİLİSE', t_apt_balcony: 'APARTMAN', t_apt_step: 'APARTMAN', t_apt_round: 'APARTMAN', t_theatre: 'TİYATRO', t_ferris_wheel: 'DEV DOLAP',
  t_stadium: 'STADYUM', t_moondome: 'AY KUBBESİ', t_robotfactory: 'ROBOT FABRİKASI', t_arcade: 'OYUN SALONU', t_observatory: 'GÖZLEMEVİ', t_tower_spire: 'GÖKDELEN',
  t_windmill: 'YEL DEĞİRMENİ', t_car: 'ARABA', t_bus: 'OTOBÜS',
});

// special buildings of a town (cigtown.js plays their effect): kind -> [first mountain, icon, kit key, old prop, size]
const HOT = { fire: [1, '🎆', 'markethall', 'kiosk', 1.05], water: [4, '💧', null, 'water_tower', 1], toy: [6, '🎁', 'house_toyshop', 'shop', 1], power: [8, '⚡', 'robotfactory', 'barn', 1.05], mill: [13, '💨', 'windmill', 'wind_turbine', 1.35] };

const RUBBLE_N = 24;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);

// a mound of radius 1 and height ~0.7: tilted beams and blocks, a snow cap on top
let RUBBLE_GEO = null;
function rubbleGeo() {
  if (RUBBLE_GEO) return RUBBLE_GEO;
  const R = makeRng(77), pos = [], col = [], c = new THREE.Color(), e = new THREE.Euler();
  const put = (g, hex) => { const n = g.toNonIndexed().attributes.position; c.setHex(hex); for (let i = 0; i < n.count; i++) { pos.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); } g.dispose(); };
  put(new THREE.ConeGeometry(1, 0.5, 9, 1, true).translate(0, 0.2, 0), 0xd9e6f8);
  put(new THREE.ConeGeometry(0.62, 0.34, 8, 1, true).rotateY(0.4).translate(0.05, 0.5, 0), 0xf6faff);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.28 + R.range(-0.2, 0.2), k = R.range(0.45, 0.92), beam = i % 3 === 0;
    const g = beam ? new THREE.BoxGeometry(0.1, 0.9, 0.1) : new THREE.BoxGeometry(R.range(0.2, 0.36), R.range(0.14, 0.3), R.range(0.2, 0.36));
    const m = new THREE.Matrix4().makeRotationFromEuler(e.set(R.range(-0.9, 0.9), R.range(0, 6), R.range(-0.9, 0.9)));
    put(g.applyMatrix4(m).translate(Math.cos(a) * k, 0.42 * (1 - k) + 0.12, Math.sin(a) * k), beam ? 0x8a5a34 : [0xc9785a, 0xe0b98a, 0x9aa6bd][i % 3]);
  }
  RUBBLE_GEO = new THREE.BufferGeometry();
  RUBBLE_GEO.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  RUBBLE_GEO.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  RUBBLE_GEO.computeVertexNormals();
  return RUBBLE_GEO;
}

// (world.js hands over its own constants: importing them back would be a cycle)
export function install(World, { kit, clamp, lerp, ROW, LAD_W, ROAD_MAT, MOVE_WANDER }) {
  class Town {
  // The kits' town models join the library as t_<key>: 'building' or street 'static', town = 1 (the slope's catalogue skips them). Asked again whenever a town is
  // built: a pack that lands late still makes it, one that never does leaves the old models (resolveTheme).
  regKit(th) {
    const lib = this.lib, K = th.kit || {}, reg = (keys, kind) => {
      for (const key of keys) {
        const D = key && !lib['t_' + key] && kit(key);
        if (!D || !D.geometry) continue;
        lib['t_' + key] = { ...D, name: 't_' + key, kind, town: 1 };
        if (D.spin) lib['t_' + key + '_spin'] = { ...D, geometry: D.spin, spin: null, name: 't_' + key + '_spin', kind: 'static', town: 1 };
      }
    };
    reg([...(K.houses || []), K.otel, K.kule, K.kale, ...(K.hill || []), ...Object.values(HOT).map((h) => h[2])], 'building');
    reg([...(K.street || []), 'lamppost', 'tree_decor', 'pine_tall'], 'static');
    reg(K.cars || [], 'car');
    return resolveTheme(th, (n) => !!(lib[n] && lib[n].geometry));
  }

  // KASABA, first half: what you see from far up the slope (townplan.js skyline). Built once, just before it comes out of the haze; the playable part follows
  // at the final gate, sized by the ball that arrives.
  placeSkyline() {
    const P = this.lvl, T = P.town, lib = this.lib, U = this.tz.U, th = this.townTypes = this.regKit(T.theme || TOWN_THEMES[0]), r0 = this.rng;
    this.skyDone = true;
    this.rng = makeRng((this.seed ^ 0x51c7e1) >>> 0);
    const night = this.townLook && this.townLook.night;
    let hill = null;
    // (DAĞ 13+: the slope itself still shows many types here, so the banks use the first three houses only)
    const theme = P.n > 12 ? { ...th, houses: th.houses.slice(0, 3) } : th;
    for (const q of skyline({ d0: T.d0 - 0.5 * U, length: P.length, hwAt: (d) => this.halfWidth(d), Ut: U, theme, rng: this.rng, def: (t) => lib[t], kale: th.kale })) {
      const D = lib[q.type], p = this.add(q.type, q.x, q.d, { s: q.r / D.radius, sMin: 0.02, rot: q.rot, decor: true, phase: 0 });
      if (!p) continue;
      p.sky = 1;
      if (q.role === 'hill') hill = p;
      if (q.role === 'sky' && night && !D.town) p.tint = [this.pt0 * 1.3, this.pt1 * 1.1, this.pt2 * 0.78];
    }
    this.rng = r0;
    const l = this.makeLabel('🏘️ ' + T.name, '#ffb347', 560);
    if (l) {
      l.material.depthTest = false;   // (no cloud in front of the name)
      this.townSign = l;   // the name floats over the monument on the hill, like a pin on a map
      l.userData.y = hill.y + hill.h;
      l.position.set(0, l.userData.y, -hill.d);
      this.group.add(l);
    }
  }

  // KASABA: a real street in the valley. townplan.js decides what stands where; this only builds it. Built lazily (update: just before the final gate) and
  // sized from the ball that arrives, Ra = clamp(ball.r, rEnd, 2 rEnd). BÜYÜK GEL, ÇOK YIK: the ladder (EV / OTEL corners, KULE, KALE) keeps the PLAN ball's
  // sizes (TOWN_LAD), so the HUD ladder is a goal you can bring. Each prop gets p.twn = 1 and a share p.tw of this.townVol: ladder LAD_W, the houses the rest.
  placeFinaleTown(it, Ra) {
    const P = this.lvl, T = P.town, Rb = T.Rb || T.R, lib = this.lib, U = Ra || Rb, d0 = it.start, d1 = Math.min(it.start + it.len, T.d1);
    if (!this.skyDone) this.placeSkyline();   // (a warp, a very short mountain)
    const th = this.townTypes = this.regKit(T.theme || TOWN_THEMES[0]), has = (n) => !!(lib[n] && lib[n].geometry);
    const r0 = this.rng, Rg = this.rng = makeRng((this.seed ^ 0x70a4c3) >>> 0);   // own stream: the town is built late, the rest of the slope must not depend on when
    let hw = 1e9; for (let d = d0 + 0.2 * (d1 - d0); d <= d1; d += 8) hw = Math.min(hw, this.halfWidth(d));   // (DAĞ 30+: the valley is still opening at the town gate, cigplan)
    // special buildings: 1 on DAĞ 1, 2 to DAĞ 9, 3 to DAĞ 24, 4 after; which kinds, by mountain (the newest one always)
    const kinds = Object.keys(HOT).filter((k) => P.n >= HOT[k][0]), nHot = P.n < 2 ? 1 : P.n < 10 ? 2 : P.n < 25 ? 3 : 4, hot = [];
    const news = kinds.pop(), order = [news, ...kinds.map((_, i) => kinds[(i + P.n) % kinds.length])];
    for (let i = 0; i < nHot; i++) {
      const kind = order[i % order.length], [, , key, old, k] = HOT[kind], type = key && has('t_' + key) ? 't_' + key : has(old) ? old : th.houses[0];
      hot.push({ kind, type, k: k * 0.7 });
    }
    const Ly = this.townPlan = townLayout({ d0, d1, hw, U, Rb, n: P.n, theme: th, rng: Rg, def: (t) => lib[t], hot }), { items, sh, Wt } = Ly;
    this.zones.push({ d0: d0 - 6, d1: d1 + 6, kind: 'town' });
    const night = this.townLook && this.townLook.night, mass = massOf(items, townTons(P.e || P.n, P.rEnd, U / P.rEnd)), hots = [];
    let vf = 0, vl = 0;
    const tw = [];
    items.forEach((q, i) => {
      const D = lib[q.type], hl = Math.min(hw, this.halfWidth(q.d)) - 0.5, p = D && this.add(q.type, clamp(q.x, -hl, hl), q.d, { s: q.r / D.radius, sMin: 0.02, sy: q.sy, rot: q.rot, tonK: 1.5, phase: Rg.range(0, 6.28) });   // (no Math.random: the late build must not shift the run's random stream)
      if (!p) return;
      const lad = q.role === 'lad' || q.role === 'kule' || q.role === 'kale';
      p.twn = 1; p.lad = lad ? 1 : 0; p.mass = mass[i];
      if (q.role === 'kule') p.kule = 1; else if (q.role === 'kale') p.kale = 1;
      if (q.hot) {
        p.hot = q.hot; p.phase ||= 0; hots.push(p);
        const l = this.makeLabel(HOT[q.hot][1], '#ffc84a', 116);
        if (l) { const w = 1.05 * U; l.scale.set(w, w * 96 / 116, 1); l.position.set(p.x, p.y + p.h + 0.55 * w, -p.d); this.group.add(l); p.tag = l; (this.labels ||= []).push(p); }
      } else if (night && p.kind === 'building' && !D.town) p.tint = [this.pt0 * 1.3, this.pt1 * 1.1, this.pt2 * 0.78];   // dusk / night: warm lit windows
      p.tw = p.r * p.r;
      if (lad) vl += p.tw; else vf += p.tw;
      tw.push(p);
    });
    // townVol: the ladder layer weighs LAD_W, the houses the rest (a ball that only rolls the street must not reach TOWN_NEED on the crunch alone)
    const lw = !vl || !vf ? 1 : P.n <= 2 ? 0.5 : P.n <= 5 ? 0.45 : LAD_W;   // (DAĞ 1-2: no KALE, a first town should be won by rolling it; 3-5 still lean on the crunch)
    for (const p of tw) { p.tw *= (p.lad ? lw / vl : (vl ? 1 - lw : 1) / vf); this.townVol += p.tw; }
    // life: people / penguins wander the street and run from the ball (updateMovers: p.flee)
    const walk = ['person', 'penguin', 'skier'].filter(has).slice(0, P.n > 12 ? 1 : 2), nw = walk.length ? 14 : 0;
    for (let k = 0; k < nw; k++) { const e = walk[k % walk.length], p = this.add(e, Rg.range(-sh, sh) * 0.9, Rg.range(d0, d1 - U), { s: clamp(Rg.range(0.13, 0.18) * U / lib[e].radius, 0.08, 20), sMin: 0.08, move: MOVE_WANDER, phase: Rg.range(0, 6.28) }); if (p) p.flee = 1; }
    this.townInfo = { d0, d1, sh, Wt, U, theme: (T.theme || TOWN_THEMES[0]).id, n: tw.length, houses: Ly.count, hot: hots, far: P.length + 8 * this.tz.U };
    this.buildRoad(Ly, d0, d1, hw, T.theme || TOWN_THEMES[0]);
    this.rng = r0;
    return it.len;
  }

  // The town's street: ONE vertex-coloured mesh (main street, cross streets, plaza, ploughed snow at the corners) on the valley floor, its rim in the snow's own
  // colour, so it lies in the snow instead of on it. The floor under it is level from side to side (townW = 1): rows on the terrain's grid lines are enough.
  buildRoad({ sh = 0, crossD = [], plazaD, plazaR, pitch = 0, U }, d0, d1, hw, th, up = 0) {   // (up: a little higher over an uneven slope, sh 0: a plaza alone)
    const pos = [], col = [], c = new THREE.Color(), lt = this.townLook && this.townLook.tint;
    const hue = (hex, k = 1) => { c.setHex(hex); if (lt) { c.r *= lt[0]; c.g *= lt[1]; c.b *= lt[2]; } return [c.r * k, c.g * k, c.b * k]; };
    const G = hue(th.ground), R0 = hue(th.road), RUT = hue(th.road, 0.88), MID = hue(th.road, 1.07), CURB = hue(0xffffff), LINE = hue(0xfff3d0);
    const y = (d) => { const j = Math.floor(d / ROW) * ROW; return lerp(this.baseY(j), this.baseY(j + ROW), (d - j) / ROW); }, lift = 0.03 + 0.003 * U + up;
    const v = (x, d, k, h = 0) => { pos.push(x, y(d) + lift + h, -d); col.push(k[0], k[1], k[2]); };
    const rows = (a, b) => { const o = [a]; for (let d = (Math.floor(a / ROW) + 1) * ROW; d < b - 0.05; d += ROW) o.push(d); o.push(b); return o; };
    // a strip along d: xs = its lines across, ks = their colours
    const strip = (xs, ks, a, b, h, fade = 0) => {
      const ds = rows(a, b), f = (d, k) => { const u = clamp(Math.min(d - a, b - d) / fade, 0, 1); return fade ? [lerp(G[0], k[0], u), lerp(G[1], k[1], u), lerp(G[2], k[2], u)] : k; };   // (its ends run out in the snow)
      for (let j = 0; j < ds.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
        const A = ds[j], B = ds[j + 1], p = xs[i], q = xs[i + 1], m = f(A, ks[i]), n = f(A, ks[i + 1]), M = f(B, ks[i]), N = f(B, ks[i + 1]);
        v(p, A, m, h); v(q, A, n, h); v(p, B, M, h); v(q, A, n, h); v(q, B, N, h); v(p, B, M, h);
      }
    };
    const mound = (x, d, r) => { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = (i + 1) / 10 * Math.PI * 2, p = (t, k) => [x + Math.cos(t) * r * k, d + Math.sin(t) * r * k]; const [ax, ad] = p(a, 1), [bx, bd] = p(b, 1), [cx, cd] = p(a, 0.5), [ex, ed] = p(b, 0.5); v(ax, ad, CURB); v(bx, bd, CURB); v(cx, cd, CURB, 0.17 * r); v(bx, bd, CURB); v(ex, ed, CURB, 0.17 * r); v(cx, cd, CURB, 0.17 * r); v(cx, cd, CURB, 0.17 * r); v(ex, ed, CURB, 0.17 * r); v(x, d, CURB, 0.22 * r); } };
    const cr = 0.42 * pitch, X = [1.16, 1, 0.98, 0.62, 0.42, 0.22, 0], K = [G, CURB, R0, RUT, R0, MID, MID];
    for (const d of crossD) { const ds = [d - cr, d - 0.8 * cr, d + 0.8 * cr, d + cr], ks = [G, R0, R0, G]; for (let i = 0; i < 3; i++) for (let k = 0; k < 8; k++) { const p = -hw + k * hw / 4, q = p + hw / 4, A = ds[i], B = ds[i + 1]; v(p, A, ks[i]); v(q, A, ks[i]); v(p, B, ks[i + 1]); v(q, A, ks[i]); v(q, B, ks[i + 1]); v(p, B, ks[i + 1]); } }
    // the plaza: rings of paving round the KULE
    const RG = [0, 0.5, 0.52, 0.86, 0.88, 1], RK = [MID, MID, RUT, R0, CURB, G], pr = Math.min(plazaR, hw);
    for (let i = 0; i < 5; i++) for (let k = 0; k < 28; k++) {
      const a = k / 28 * Math.PI * 2, b = (k + 1) / 28 * Math.PI * 2, p = (t, f, kk) => v(Math.sin(t) * pr * f, plazaD + Math.cos(t) * pr * f, kk, 0.02 + 0.002 * U);
      p(a, RG[i], RK[i]); p(b, RG[i], RK[i]); p(b, RG[i + 1], RK[i + 1]); p(a, RG[i], RK[i]); p(b, RG[i + 1], RK[i + 1]); p(a, RG[i + 1], RK[i + 1]);
    }
    if (sh) strip(X.map((k) => -k * sh).concat(X.slice(0, -1).reverse().map((k) => k * sh)), K.concat(K.slice(0, -1).reverse()), d0 - 3 * U, d1 + 2.5 * U, 0.01 + 0.001 * U, Math.max(2.5 * U, ROW + 1));
    if (sh && /downtown|metro|colony/.test(th.id)) for (let d = d0; d < d1; d += 1.3 * U) if (Math.abs(d - plazaD) > pr) strip([-0.045 * U, 0.045 * U], [LINE, LINE], d, d + 0.6 * U, 0.04 + 0.004 * U);
    for (const d of crossD) for (const s of [-1, 1]) for (const e of [-1, 1]) mound(s * (sh + 0.32 * U), d + e * (cr + 0.1 * U), 0.36 * U);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    const m = this.townRoad = new THREE.Mesh(g, ROAD_MAT);
    m.frustumCulled = false; m.renderOrder = -1;
    this.group.add(m);
  }

  // PATRON köyü: a small village the boss is guarding (DAĞ 5, 10, ...): two curved rows of houses along its run-up, two tall pylons at the mouth of the arena and
  // lit lamps, all to be seen from 250 m. Not part of any town %.
  placeBossVillage() {
    const P = this.lvl, V = P.village, Rg = makeRng((this.seed ^ 0x5b0a7) >>> 0), lib = this.lib, th = this.regKit(V.theme), rE = P.rEnd, d0 = P.dF - 170, d1 = P.dF - 45;
    const night = this.townLook && this.townLook.night, houses = th.houses.slice(0, 4);
    const put = (e, x, d, tr, rot) => { const D = lib[e]; if (!D) return null; const p = this.add(e, x, d, { phase: Rg.range(0, 6.28), s: tr / D.radius, sMin: 0.02, rot, tonK: 1.5 }); if (p && night && !D.town) p.tint = [this.pt0 * 1.25, this.pt1 * 1.08, this.pt2 * 0.8]; return p; };
    const step = Math.max(9, 2.1 * rE), n = Math.max(4, Math.round((d1 - d0) / step));
    for (let k = 0, last = -1; k < n; k++) for (const side of [-1, 1]) for (let row = 0; row < 2; row++) {
      const u = (k + 0.5 * row) / n, d = lerp(d0, d1, u) + Rg.range(-0.15, 0.15) * step, hw = this.halfWidth(d);
      let e = Rg.int(0, houses.length - 1); if (e === last) e = (e + 1) % houses.length; last = e;
      const D = lib[houses[e]], tr = Rg.range(1.3, 1.7) * (row ? 1.35 : 1) * rE * D.radius / D.height;   // (by height: 0.65-1.15 balls)
      const bow = Math.sin(u * Math.PI) * 0.12, x = side * clamp(hw * ((row ? 0.9 : 0.64) + bow), 1.9 * rE, hw - 0.45 * tr);
      put(houses[e], x, d, tr, (side > 0 ? -1 : 1) * Rg.range(0.95, 1.25));
      if (!row && th.lamp && k % 2) put(th.lamp, side * Math.max(1.5 * rE, hw * 0.45), d + 0.5 * step, 0.55 * rE, 0);
    }
    if (th.kule) for (const side of [-1, 1]) put(th.kule, side * (this.halfWidth(d1) - 0.6 * rE), d1 + 12, 2.2 * rE, 0);   // the pylons: four balls tall
    this.buildRoad({ plazaD: P.dF - 20, plazaR: Math.min(0.85 * this.halfWidth(P.dF - 20), Math.max(2.6 * (P.bossR || rE), 3 * rE)), U: rE }, 0, 0, 1e9, V.theme, 0.22);   // the plaza it stands on
    const l = this.makeLabel('🏚️ ' + V.name, '#ff8a5a');
    if (l) { const lw = clamp(rE * 3, 12, 40); l.scale.set(lw, lw * 0.3, 1); l.position.set(0, this.groundY(0, d0) + 2.4 * rE + lw * 0.3, -d0); this.group.add(l); this.villageSign = l; }
  }

  // what a fallen building leaves: broken beams and stones under a cap of its roof's snow. One instanced mesh, the oldest mound makes room for the newest.
  rubbleAt(q, k) {
    let m = this.rubbleMesh;
    if (!m) {
      m = this.rubbleMesh = new THREE.InstancedMesh(rubbleGeo(), this.mat, RUBBLE_N);
      m.frustumCulled = false; m.count = 0;
      m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(RUBBLE_N * 3).fill(1), 3);   // same program as the other instanced props on this material
      this.group.add(m);
    }
    if (q.rb < 0) { q.rb = this.rubbleI++ % RUBBLE_N; m.count = Math.min(RUBBLE_N, this.rubbleI); }
    const w = 0.62 * q.r * (0.5 + 0.5 * k);
    _p.set(q.x, q.y, -q.d); _q.setFromAxisAngle(_up, q.rot); _s.set(w, w * (0.2 + 0.8 * k), w);
    m.setMatrixAt(q.rb, _m.compose(_p, _q, _s));
    m.instanceMatrix.needsUpdate = true;
  }
  }
  for (const k of Object.getOwnPropertyNames(Town.prototype)) if (k !== 'constructor') World.prototype[k] = Town.prototype[k];
}
