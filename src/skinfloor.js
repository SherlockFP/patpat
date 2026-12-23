// skinfloor.js — the twelve weakest balls, remade in place (same id, name and price): one clear shape each and one motion of their own.
// Still one mesh = one draw call. The motion repaints the core's faces at a low rate; attached parts keep their colours.
import * as THREE from 'three';

export function floorBalls({ buildSphere, noise3, hash3, smooth, clamp01, lambert, phong, mergeGeos, tint, aim, cone, ball }) {
  const K = (h) => new THREE.Color(h), TAU = Math.PI * 2;
  const near = (x, y, z, d) => (x * d[0] + y * d[1] + z * d[2]) / Math.hypot(...d);
  const torus = (r, t, y, col, tilt = 0) => tint(new THREE.TorusGeometry(r, t, 5, 20).rotateX(Math.PI / 2 + tilt).translate(0, y, 0).toNonIndexed(), col);
  const blob = (r, p, col, s = [1, 1, 1]) => tint(new THREE.IcosahedronGeometry(r, 1).scale(...s).translate(...p), col);
  const spike = (r, h, dir, from, col, seg = 4) => tint(aim(cone(r, h, seg, false), dir, from), col);
  /** core sphere + extra parts, merged; paint(x, y, z, colour, t) colours the core's faces, again every 1 / hz s */
  function make({ detail = 6, shape, paint, extra = [], mat, lam, puff, hz = 14 }) {
    const core = buildSphere({ detail, shape, paint: (x, y, z, c) => { paint(x, y, z, c, 0); } });
    const n = core.attributes.position.count, dir = new Float32Array(n), P = core.attributes.position;
    for (let i = 0; i < n; i += 3) {
      const x = P.getX(i) + P.getX(i + 1) + P.getX(i + 2), y = P.getY(i) + P.getY(i + 1) + P.getY(i + 2), z = P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2), l = Math.hypot(x, y, z) || 1;
      dir[i] = x / l; dir[i + 1] = y / l; dir[i + 2] = z / l;
    }
    const geometry = extra.length ? mergeGeos([core, ...extra]) : core;
    const material = lam ? lambert(mat) : phong({ shininess: 50, specular: 0x555555, ...mat });
    const c = new THREE.Color(), col = geometry.attributes.color;
    let wait = 0, at = 0;
    const update = (dt, t) => {
      if ((wait -= dt) > 0 && t >= at) return;
      wait = 1 / hz; at = t;
      for (let i = 0; i < n; i += 3) { paint(dir[i], dir[i + 1], dir[i + 2], c, t); col.setXYZ(i, c.r, c.g, c.b); col.setXYZ(i + 1, c.r, c.g, c.b); col.setXYZ(i + 2, c.r, c.g, c.b); }
      col.needsUpdate = true;
    };
    return { geometry, material, puff, update };
  }

  return {
    // the sun goes down into a purple sea, comes up again; its path glitters on the water
    gunbatimi() {
      const top = K(0x7a2fd0), low = K(0xff7a3a), sun = K(0xfff07a), sea = K(0x2a1668), gl = K(0xffb347);
      return make({ detail: 10, puff: 0xff9a6a, mat: { emissive: 0x2a0e18 }, paint: (x, y, z, c, t) => {
        const sy = 0.12 + 0.22 * Math.sin(t * 0.7);
        if (y < -0.12) { c.copy(sea); if (Math.abs(x) < 0.5 + (y + 0.12) * 0.3 && Math.sin(y * 26 + t * 5) > 0.35) c.copy(gl); }
        else if (Math.hypot(x, y - sy) < 0.5) c.copy(sun).lerp(low, clamp01((sy - y) * 1.4));
        else c.copy(low).lerp(top, clamp01((y + 0.1) * 1.25));
      } });
    },
    // a soap bubble cluster: three little bubbles riding the big one, the rainbow film sliding over all of it
    sabun() {
      const bub = (p, r, h) => blob(r, p, new THREE.Color().setHSL(h, 0.9, 0.78));
      return make({ detail: 8, puff: 0xdff6ff, hz: 12, mat: { shininess: 140, specular: 0xffffff, emissive: 0x141830 },
        extra: [bub([0.72, 0.72, 0.3], 0.36, 0.86), bub([-0.78, 0.5, 0.45], 0.27, 0.5), bub([-0.2, 1.05, 0.1], 0.2, 0.14)],
        paint: (x, y, z, c, t) => { c.setHSL((0.55 + 0.32 * Math.sin(y * 3 + x * 2 + t * 1.3) + 0.14 * Math.sin(z * 5 - t)) % 1, 0.85, 0.72); if (near(x, y, z, [-0.4, 0.45, 0.8]) > 0.95) c.setRGB(1, 1, 1); } });
    },
    // a snowed-on roof: scalloped tiles and a chimney whose ember glows
    kiremit() {
      const A = K(0xd2562a), B = K(0x8a2c12), W = K(0xf6faff), H = K(0xff9a60);
      const row = (x, y, z) => { const v = (y + 1) * 3.6, k = Math.floor(v), u = (Math.atan2(z, x) / TAU) * 11 + (k % 2) * 0.5; return { f: v - k, u: u - Math.floor(u) - 0.5 }; };
      return make({ detail: 9, puff: 0xe09a70, hz: 10,
        shape: (x, y, z) => (y > 0.6 ? 0.05 : (() => { const r = row(x, y, z); return (1 - r.f) * 0.11 - Math.abs(r.u) * 0.05; })()),
        extra: [tint(new THREE.BoxGeometry(0.36, 0.55, 0.36).translate(0.45, 1.05, 0).toNonIndexed(), 0x7a3018), tint(new THREE.BoxGeometry(0.46, 0.12, 0.46).translate(0.45, 1.36, 0).toNonIndexed(), 0xf6faff), blob(0.13, [0.45, 1.46, 0], 0xffb020)],
        paint: (x, y, z, c, t) => {
          if (y > 0.62 + 0.07 * Math.sin(x * 9) * Math.sin(z * 9)) { c.copy(W); return; }
          const r = row(x, y, z);
          c.copy(Math.abs(r.u) > 0.4 || r.f < 0.2 + r.u * r.u * 1.2 ? B : A);
          if (c.r === A.r && Math.abs(((x + y + t * 0.9) % 2.4 + 2.4) % 2.4 - 1.2) < 0.13) c.copy(H);   // the sun slides along the roof
        } });
    },
    // a royal velvet ball that wears a real crown; its jewels take turns to flash
    tac_top() {
      const vel = K(0x6a1450), dk = K(0x3a0830), gold = K(0xffc823), lit = K(0xfff6b0), gem = [K(0xff3050), K(0x30e0ff), K(0x50ff80)];
      const extra = [torus(0.62, 0.12, 0.82, 0xffc823)];
      for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, x = Math.cos(a) * 0.62, z = Math.sin(a) * 0.62; extra.push(spike(0.16, 0.55, [x * 0.35, 1, z * 0.35], [x, 0.85, z], 0xffd84a), blob(0.1, [x * 1.19, 1.42, z * 1.19], 0xfff6b0)); }
      return make({ detail: 8, puff: 0xffef9a, mat: { shininess: 80, specular: 0xffd88a, emissive: 0x180818 }, extra, paint: (x, y, z, c, t) => {
        if (Math.abs(y + 0.05) < 0.14) { c.copy(gold); const a = (Math.atan2(z, x) / TAU) * 8 + 8, k = Math.floor(a); if (Math.abs(a - k - 0.5) < 0.22 && Math.abs(y + 0.05) < 0.09) c.copy((Math.floor(t * 4) + k) % 8 === 0 ? lit : gem[k % 3]); }
        else c.copy(Math.abs(Math.sin(Math.atan2(z, x) * 4)) < 0.18 ? gold : y < -0.4 ? dk : vel);
      } });
    },
    // the snow prince: night blue, big six-armed flakes that light up one after another, an ice diadem
    karprens() {
      const night = K(0x1c3a9a), ice = K(0xbfe6ff), W = K(0xffffff);
      const F = [[0, 0.15, 1], [1, 0.1, -0.2], [-1, 0.1, -0.2], [0, 0.3, -1], [0, -1, 0.3], [0.6, 0.75, 0.3], [-0.6, 0.75, 0.3]].map((d) => { const n = new THREE.Vector3(...d).normalize(), u = new THREE.Vector3(0, 1, 0).cross(n); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize(); return [n, u, n.clone().cross(u)]; });
      const p = new THREE.Vector3(), extra = [];
      for (let i = -2; i <= 2; i++) extra.push(spike(0.13, 0.62 - Math.abs(i) * 0.14, [i * 0.22, 1, 0.15], [i * 0.26, 0.95 - Math.abs(i) * 0.07, 0.1], i % 2 ? 0x8fd8ff : 0xffffff));
      return make({ detail: 9, puff: 0xe6f6ff, mat: { shininess: 90, specular: 0x99ccff, emissive: 0x0a1440 }, extra, paint: (x, y, z, c, t) => {
        c.copy(night);
        p.set(x, y, z);
        for (let k = 0; k < F.length; k++) {
          const [n, u, v] = F[k];
          if (p.dot(n) < 0.82) continue;
          const a = p.dot(u), b = p.dot(v), r = Math.hypot(a, b), th = Math.atan2(b, a), s = Math.abs((((th / (TAU / 6)) % 1) + 1) % 1 - 0.5) * r;
          if (r < 0.52 && (r < 0.12 || s > r * 0.5 - 0.05 || Math.abs(r - 0.34) < 0.045)) c.copy(Math.floor(t * 3) % F.length === k ? W : ice);
          break;
        }
      } });
    },
    // the daily snow: a week's seven day-lamps around a white ball, one lit more each moment
    gunluk_kar() {
      const W = K(0xf6faff), blue = K(0x1c4aa8), off = K(0xf6faff), on = K(0xffc21a), red = K(0xff4d5a);
      return make({ detail: 9, puff: 0xe6f6ff, hz: 8, extra: [torus(0.42, 0.09, 0.93, 0xff4d5a), blob(0.17, [0, 1.12, 0], 0xffc21a)], paint: (x, y, z, c, t) => {
        c.copy(y > 0.78 ? red : W);
        if (Math.abs(y) < 0.36) {
          c.copy(blue);
          const a = (Math.atan2(x, z) / TAU) * 7 + 3.5, k = Math.floor(a);
          if (Math.hypot((a - k - 0.5) * 0.9, y * 2.4) < 0.34) c.copy(k <= Math.floor(t * 2.5 + 3) % 8 - 1 ? on : off);
        }
      } });
    },
    // a snow globe: a pine under a blue sky on a red wooden foot, and it keeps snowing inside
    kar_kuresi() {
      const sky = K(0x2a62c8), hi = K(0x6fb0ff), W = K(0xffffff), pine = K(0x1f8a4a), trunk = K(0x6e3a1a), wood = K(0xc8342c), gold = K(0xffd23a);
      return make({ detail: 9, puff: 0xe6f6ff, mat: { shininess: 150, specular: 0xffffff, emissive: 0x0c1838 }, extra: [torus(0.8, 0.13, -0.66, 0xffd23a)], paint: (x, y, z, c, t) => {
        if (y < -0.64) { c.copy(Math.abs(y + 0.84) < 0.05 ? gold : wood); return; }
        if (y < -0.3 + 0.05 * Math.sin(x * 7 + z * 5)) { c.copy(W); return; }
        c.copy(sky).lerp(hi, clamp01(y));
        const ax = Math.abs(Math.abs(z) > 0.35 ? x : z);   // (a pine on each of the four sides)
        for (let i = 0; i < 3; i++) { const top = 0.62 - i * 0.24, base = top - 0.36; if (y < top && y > base && ax < (top - y) * (0.6 + i * 0.22)) { c.copy(y - base < 0.07 ? W : pine); return; } }
        if (ax < 0.07 && y < -0.1) { c.copy(trunk); return; }
        const gx = x * 6, gz = z * 6, col = Math.floor(gx) * 31 + Math.floor(gz), gy = y * 6 + t * (1.2 + hash3(col, 1, 2)) + hash3(col, 2, 3) * 6;
        if (hash3(col, Math.floor(gy), 5) < 0.22 && gy - Math.floor(gy) < 0.45) c.copy(W);
      } });
    },
    // a projection: a bright wire globe with a scan line running down it
    hologram() {
      const bg = K(0x062a44), line = K(0x3ae8ff), scan = K(0xffffff), mag = K(0xff5ac8);
      const m = make({ detail: 10, puff: 0x7ff4ff, hz: 16, paint: (x, y, z, c, t) => {
        const lat = (Math.asin(clamp01(Math.abs(y))) / Math.PI) * 9, lon = (Math.atan2(z, x) / TAU) * 10 + t * 0.6, sy = 1.3 - ((t * 0.9) % 2.6);
        const wire = Math.abs(lat - Math.round(lat)) < 0.1 || Math.abs(lon - Math.round(lon)) < 0.09 / Math.max(0.3, Math.hypot(x, z));
        c.copy(wire ? line : bg);
        if (Math.abs(y - sy) < 0.09) c.copy(wire ? scan : mag);
      } });
      m.material.dispose();
      m.material = new THREE.MeshBasicMaterial({ vertexColors: true });   // (a hologram is its own light)
      return m;
    },
    // a real cherry: dimple, two stalks with a leaf and a little sister hanging beside
    kiraz() {
      const red = K(0xe0102c), dk = K(0x8a0820), W = K(0xffffff);
      const extra = [spike(0.07, 1.0, [0.25, 1, 0], [0, 0.72, 0], 0x4a7a22, 6), spike(0.06, 0.75, [1, 0.55, 0.1], [0.22, 1.55, 0], 0x4a7a22, 6),
        blob(0.42, [1.02, 1.62, 0.1], 0xe0102c), blob(0.1, [0.9, 1.78, 0.4], 0xffd0d8), blob(0.36, [-0.3, 1.42, 0], 0x4fbf3a, [1.3, 0.22, 0.7])];
      return make({ detail: 8, puff: 0xff7a8a, shape: (x, y) => -0.22 * smooth(0.8, 1, y) - 0.04 * smooth(0.9, 1, Math.abs(x)), mat: { shininess: 130, specular: 0xffffff, emissive: 0x200006 }, extra,
        paint: (x, y, z, c, t) => { c.copy(red).lerp(dk, clamp01(-y * 0.8 + 0.1)); const a = -0.45 + 0.3 * Math.sin(t * 1.6); if (near(x, y, z, [a, 0.4, 0.8]) > 0.955 || near(x, y, z, [a + 0.35, 0.12, 0.9]) > 0.992) c.copy(W); } });
    },
    // Turkish delight: a soft rose cube, sugar all over, pistachios inside; the sugar twinkles
    lokum() {
      const rose = K(0xff6f9f), lite = K(0xffa8c4), sugar = K(0xffffff), nut = K(0x8ac43a);
      return make({ detail: 9, puff: 0xffd8e6, hz: 8, mat: { shininess: 90, specular: 0xffc0d0, emissive: 0x30101c },
        shape: (x, y, z) => 0.95 / Math.pow(x ** 8 + y ** 8 + z ** 8, 1 / 8) - 1,
        paint: (x, y, z, c, t) => {
          c.copy(rose).lerp(lite, clamp01(y));
          if (noise3(x * 4.5 + 2, y * 4.5 + 9, z * 4.5 + 4) > 0.7) c.copy(nut);
          const h = hash3(Math.floor(x * 11) + 20, Math.floor(y * 11) + 20, Math.floor(z * 11) + 20);
          if (h < (y > 0.55 ? 0.7 : 0.2)) c.copy((h * 97 + t * 0.8) % 1 < 0.75 ? sugar : lite);
        } });
    },
    // a real strawberry: pointed below, gold seeds in rows, a leaf crown; a gloss runs over the seeds
    cilek() {
      const red = K(0xf0223c), dk = K(0xb00c28), seed = K(0xffe27a), W = K(0xffffff);
      const extra = [spike(0.09, 0.55, [0.3, 1, 0], [0, 0.95, 0], 0x3a7a1a, 6)];
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; extra.push(spike(0.3, 0.95, [Math.cos(a), 0.1, Math.sin(a)], [0, 1.02, 0], i % 2 ? 0x3fae32 : 0x56c83e)); }
      return make({ detail: 9, puff: 0xff7a90, mat: { shininess: 90, specular: 0xffaaaa, emissive: 0x220006 }, extra,
        shape: (x, y) => (y < 0 ? -0.34 * Math.pow(Math.abs(x), 2) * -y + 0.24 * Math.pow(-y, 5) - 0.1 * -y * (1 - -y) : 0.06 * y * (1 - y) * 4),
        paint: (x, y, z, c, t) => {
          c.copy(red).lerp(dk, clamp01(-y * 0.7));
          const v = y * 4.6, k = Math.round(v), u = (Math.atan2(z, x) / TAU) * 12 + (k % 2) * 0.5;
          if (y < 0.75 && Math.hypot((u - Math.round(u)) * 1.2, v - k) < 0.27) c.copy(Math.abs(y - (1.4 - ((t * 0.8) % 2.8))) < 0.2 ? W : seed);
        } });
    },
    // a lightning globe: two copper coils and arcs that jump somewhere new
    tesla() {
      const dark = K(0x140a34), arc = K(0x9a7aff), core = K(0xffffff);
      return make({ detail: 9, puff: 0xb0a0ff, hz: 11, mat: { shininess: 140, specular: 0x8878ff, emissive: 0x20104a },
        extra: [torus(1.02, 0.09, 0, 0xe88a3a, 0.5), torus(1.02, 0.09, 0, 0xe88a3a, -0.5), spike(0.14, 0.5, [0, 1, 0], [0, 0.9, 0], 0xc8d0e0, 6), blob(0.24, [0, 1.42, 0], 0xf0f4ff)],
        paint: (x, y, z, c, t) => {
          const j = Math.floor(t * 8) * 1.7, v = 1 - Math.abs(2 * noise3(x * 2.6 + j, y * 2.6 + 5, z * 2.6 + 2 - j) - 1);
          c.copy(dark);
          if (v > 0.86) c.copy(v > 0.95 ? core : arc);
        } });
    },
  };
}
