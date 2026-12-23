// skinfloor.js — the twelve weakest balls, remade in place (same id, name and price): one clear shape each and one motion of their own.
// The ball rolls; whatever sticks out of it stays upright on top (skinpacks/kit.js ride: one more draw call for the player's own ball,
// merged into one mesh in the Arena). Two shapes that cannot roll (lokum, kar_kuresi) ride upright as a whole. Colours move at a low rate.
import * as THREE from 'three';
import { P, build, ride, toy, spring, ico, lathe } from './skinpacks/kit.js';

export function floorBalls({ buildSphere, noise3, hash3, clamp01, lambert, phong, aim, cone }) {
  const K = (h) => new THREE.Color(h), TAU = Math.PI * 2;
  const near = (x, y, z, d) => (x * d[0] + y * d[1] + z * d[2]) / Math.hypot(...d);
  const torus = (r, t, y, col, tilt = 0) => P(new THREE.TorusGeometry(r, t, 5, 20), col, [0, y, 0], [Math.PI / 2 + tilt, 0, 0]);
  const blob = (r, p, col, sc) => P(ico(r, 1), col, p, null, sc);
  const spike = (r, h, dir, from, col, seg = 4) => P(aim(cone(r, h, seg, false), dir, from), col);
  const cap = (r, angle, col) => P(new THREE.SphereGeometry(r, 18, 4, 0, TAU, 0, angle), col);
  /** a sphere whose faces paint(x, y, z, colour, t, rx) colours; repaint() does it again */
  function skinBall({ detail = 6, shape, paint }) {
    const geometry = buildSphere({ detail, shape, paint: (x, y, z, c) => { paint(x, y, z, c, 0); }, alpha: true });
    geometry.computeVertexNormals();
    const n = geometry.attributes.position.count, dir = new Float32Array(n), A = geometry.attributes.position, c = new THREE.Color(), col = geometry.attributes.color;
    for (let i = 0; i < n; i += 3) {
      const x = A.getX(i) + A.getX(i + 1) + A.getX(i + 2), y = A.getY(i) + A.getY(i + 1) + A.getY(i + 2), z = A.getZ(i) + A.getZ(i + 1) + A.getZ(i + 2), l = Math.hypot(x, y, z) || 1;
      dir[i] = x / l; dir[i + 1] = y / l; dir[i + 2] = z / l;
    }
    const repaint = (t) => {
      for (let i = 0; i < n; i += 3) { paint(dir[i], dir[i + 1], dir[i + 2], c, t); for (let k = i; k < i + 3; k++) col.setXYZ(k, c.r, c.g, c.b); }
      col.needsUpdate = true;
    };
    return { geometry, repaint };
  }
  /** the rolling ball: paint again every 1 / hz s */
  function make({ mat, lam, puff, hz = 14, ...o }) {
    const { geometry, repaint } = skinBall(o);
    let wait = 0, last = 0;
    const update = (dt, t) => { if ((wait -= dt) > 0 && t >= last) return; wait = 1 / hz; last = t; repaint(t); };
    return { geometry, material: lam ? lambert(mat) : phong({ shininess: 50, specular: 0x555555, ...mat }), puff, update };
  }
  /** upright parts over the ball (`base`), or instead of it */
  function riding(spec, anim, base, look = { shine: 60 }) {
    const b = build(spec);
    b.geometry.userData.at = b.part.ball?.off;
    b.geometry.computeVertexNormals();   // (flat shaded: unused, but the Arena merge wants the same attributes as the ball's)
    const s = ride(b, toy(look), anim, {}, base);
    if (!base) { s.geometry.computeVertexNormals(); s.puff = 0xffffff; }
    return s;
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
    // a soap bubble with three little ones bobbing over it, the rainbow film sliding over the big one
    sabun() {
      const bub = (r, h) => blob(r, [0, 0, 0], new THREE.Color().setHSL(h, 0.9, 0.78));
      const at = [[0.62, 1.0, 0.2], [-0.72, 0.86, 0.3], [-0.1, 1.38, 0]];
      return riding([['a', bub(0.3, 0.86), [0, 0, 0]], ['b', bub(0.23, 0.5), [0, 0, 0]], ['c', bub(0.17, 0.14), [0, 0, 0]]], (p, dt, t, rx) => {
        ['a', 'b', 'c'].forEach((k, i) => { const w = t * (1.6 + i * 0.5) + i * 2; p[k].p.set(at[i][0] + Math.sin(w) * 0.1 - rx.turn * 0.15, at[i][1] + Math.cos(w * 1.3) * 0.12, at[i][2]); p[k].s.setScalar(1 + 0.08 * Math.sin(w * 2)); });
      }, make({ detail: 8, puff: 0xdff6ff, hz: 12, mat: { shininess: 140, specular: 0xffffff, emissive: 0x141830 },
        paint: (x, y, z, c, t) => { c.setHSL((0.55 + 0.32 * Math.sin(y * 3 + x * 2 + t * 1.3) + 0.14 * Math.sin(z * 5 - t)) % 1, 0.85, 0.72); if (near(x, y, z, [-0.4, 0.45, 0.8]) > 0.95) c.setRGB(1, 1, 1); } }));
    },
    // tiles roll under a snowy lid; its chimney stays up and the ember puffs
    kiremit() {
      const A = K(0xd2562a), B = K(0x8a2c12), H = K(0xff9a60);
      const row = (x, y, z) => { const v = (y + 1) * 3.6, k = Math.floor(v), u = (Math.atan2(z, x) / TAU) * 11 + (k % 2) * 0.5; return { f: v - k, u: u - Math.floor(u) - 0.5 }; };
      const lid = [cap(1.1, 0.72, 0xf6faff), P(new THREE.BoxGeometry(0.36, 0.55, 0.36), 0x7a3018, [0.42, 1.12, 0]), P(new THREE.BoxGeometry(0.46, 0.12, 0.46), 0xf6faff, [0.42, 1.43, 0])];
      return riding([['lid', lid, [0, 1, 0]], ['p1', blob(0.13, [0, 0, 0], 0xffb020), [0, 0, 0]], ['p2', blob(0.11, [0, 0, 0], 0xff7a20), [0, 0, 0]], ['p3', blob(0.09, [0, 0, 0], 0xd8dde8), [0, 0, 0]]], (p, dt, t, rx) => {
        p.lid.r.set(0, 0, -rx.turn * 0.1);
        ['p1', 'p2', 'p3'].forEach((k, i) => { const f = (t * (0.7 + rx.speed) + i / 3) % 1; p[k].p.set(0.42 + Math.sin(f * 6 + i) * 0.08, 1.52 + f * 0.75, 0); p[k].s.setScalar(Math.sin(f * Math.PI) * 1.2 + 0.05); });
      }, make({ detail: 9, puff: 0xe09a70, hz: 10,
        shape: (x, y, z) => { const r = row(x, y, z); return (1 - r.f) * 0.11 - Math.abs(r.u) * 0.05; },
        paint: (x, y, z, c, t) => {
          const r = row(x, y, z);
          c.copy(Math.abs(r.u) > 0.4 || r.f < 0.2 + r.u * r.u * 1.2 ? B : A);
          if (c.r === A.r && Math.abs(((x + y + t * 0.9) % 2.4 + 2.4) % 2.4 - 1.2) < 0.13) c.copy(H);   // the sun slides along the roof
        } }));
    },
    // a royal velvet ball rolls under a crown that stays on its head, bobbing and tipping; its jewels take turns to flash
    tac_top() {
      const vel = K(0x6a1450), dk = K(0x3a0830), gold = K(0xffc823), lit = K(0xfff6b0), gem = [K(0xff3050), K(0x30e0ff), K(0x50ff80)];
      const crown = [torus(0.62, 0.12, 0.86, 0xffc823)];
      for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, x = Math.cos(a) * 0.62, z = Math.sin(a) * 0.62; crown.push(spike(0.16, 0.55, [x * 0.35, 1, z * 0.35], [x, 0.89, z], 0xffd84a), blob(0.1, [x * 1.19, 1.46, z * 1.19], gem[i % 3].getHex())); }
      return riding([['crown', crown, [0, 0.9, 0]]], (p, dt, t, rx) => {
        const c = p.crown;
        c.p.y = 0.96 + 0.05 * Math.sin(t * 3) + rx.land * 0.25 + rx.air * 0.12;
        c.r.set(0.12 * Math.cos(t * 1.3), t * 0.4, 0.14 * Math.sin(t * 1.7) - rx.turn * 0.2);
      }, make({ detail: 8, puff: 0xffef9a, mat: { shininess: 80, specular: 0xffd88a, emissive: 0x180818 }, paint: (x, y, z, c, t) => {
        if (Math.abs(y + 0.05) < 0.14) { c.copy(gold); const a = (Math.atan2(z, x) / TAU) * 8 + 8, k = Math.floor(a); if (Math.abs(a - k - 0.5) < 0.22 && Math.abs(y + 0.05) < 0.09) c.copy((Math.floor(t * 4) + k) % 8 === 0 ? lit : gem[k % 3]); }
        else c.copy(Math.abs(Math.sin(Math.atan2(z, x) * 4)) < 0.18 ? gold : y < -0.4 ? dk : vel);
      } }), { shine: 90, spec: 0xffd88a, emissive: 0x201400 });
    },
    // the snow prince: night blue with big flakes that light up one after another; his ice diadem stays on top and sways
    karprens() {
      const night = K(0x1c3a9a), ice = K(0xbfe6ff), W = K(0xffffff);
      const F = [[0, 0.15, 1], [1, 0.1, -0.2], [-1, 0.1, -0.2], [0, 0.3, -1], [0, -1, 0.3], [0.6, 0.75, 0.3], [-0.6, 0.75, 0.3]].map((d) => { const n = new THREE.Vector3(...d).normalize(), u = new THREE.Vector3(0, 1, 0).cross(n); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize(); return [n, u, n.clone().cross(u)]; });
      const p = new THREE.Vector3(), tiara = [torus(0.5, 0.08, 0.9, 0xbfe6ff)];
      for (let i = -2; i <= 2; i++) tiara.push(spike(0.13, 0.66 - Math.abs(i) * 0.15, [i * 0.2, 1, 0.1], [i * 0.21, 0.92, 0.45 - Math.abs(i) * 0.05], i % 2 ? 0x8fd8ff : 0xffffff));
      tiara.push(blob(0.11, [0, 1.62, 0.52], 0xffffff));
      return riding([['tiara', tiara, [0, 0.9, 0]]], (q, dt, t, rx) => {
        q.tiara.p.y = 0.94 + 0.03 * Math.sin(t * 2.4) + rx.land * 0.2;
        q.tiara.r.set(0.06 * Math.sin(t * 1.9), 0, 0.12 * Math.sin(t * 1.4) - rx.turn * 0.2);
      }, make({ detail: 9, puff: 0xe6f6ff, mat: { shininess: 90, specular: 0x99ccff, emissive: 0x0a1440 }, paint: (x, y, z, c, t) => {
        c.copy(night);
        p.set(x, y, z);
        for (let k = 0; k < F.length; k++) {
          const [n, u, v] = F[k];
          if (p.dot(n) < 0.82) continue;
          const a = p.dot(u), b = p.dot(v), r = Math.hypot(a, b), th = Math.atan2(b, a), s = Math.abs((((th / (TAU / 6)) % 1) + 1) % 1 - 0.5) * r;
          if (r < 0.52 && (r < 0.12 || s > r * 0.5 - 0.05 || Math.abs(r - 0.34) < 0.045)) c.copy(Math.floor(t * 3) % F.length === k ? W : ice);
          break;
        }
      } }), { shine: 90, spec: 0x99ccff, emissive: 0x102040 });
    },
    // the daily snow: a week's seven day-lamps roll by under a calendar clip whose gold knob hops with each new day
    gunluk_kar() {
      const W = K(0xf6faff), blue = K(0x1c4aa8), off = K(0xf6faff), on = K(0xffc21a);
      return riding([['clip', [cap(1.07, 0.66, 0xff4d5a), torus(0.42, 0.09, 1.0, 0xff4d5a)], [0, 1, 0]], ['knob', blob(0.19, [0, 1.28, 0], 0xffc21a), [0, 1.28, 0]]], (p, dt, t, rx) => {
        const f = (t * 2.5) % 1;
        p.knob.p.y = 1.28 + Math.sin(f * Math.PI) * 0.2 + rx.land * 0.2;
        p.clip.r.set(0, 0, 0.07 * Math.sin(t * 2) - rx.turn * 0.12);
      }, make({ detail: 9, puff: 0xe6f6ff, hz: 8, paint: (x, y, z, c, t) => {
        c.copy(W);
        if (Math.abs(y) < 0.36) {
          c.copy(blue);
          const a = (Math.atan2(x, z) / TAU) * 7 + 3.5, k = Math.floor(a);
          if (Math.hypot((a - k - 0.5) * 0.9, y * 2.4) < 0.34) c.copy(k <= Math.floor(t * 2.5 + 3) % 8 - 1 ? on : off);
        }
      } }));
    },
    // a snow globe that does not roll: it rocks on its red foot, and the snow inside swirls harder the faster you go
    kar_kuresi() {
      const sky = K(0x2a62c8), hi = K(0x6fb0ff), W = K(0xffffff), pine = K(0x1f8a4a), trunk = K(0x6e3a1a);
      let swirl = 0, fall = 0, last = 0;
      const globe = skinBall({ detail: 9, paint: (x, y, z, c) => {
        if (y < -0.36 + 0.05 * Math.sin(x * 7 + z * 5)) { c.copy(W); return; }
        c.copy(sky).lerp(hi, clamp01(y));
        const ax = Math.abs(Math.abs(z) > 0.35 ? x : z);   // (a pine on each of the four sides)
        for (let i = 0; i < 3; i++) { const top = 0.62 - i * 0.24, base = top - 0.36; if (y < top && y > base && ax < (top - y) * (0.6 + i * 0.22)) { c.copy(y - base < 0.07 ? W : pine); return; } }
        if (ax < 0.07 && y < -0.1) { c.copy(trunk); return; }
        const a = Math.atan2(z, x) + swirl * (0.6 + y), k = Math.floor((a / TAU) * 14 + 28) % 14, gy = y * 6 + fall * (1 + hash3(k, 1, 2)) + hash3(k, 2, 3) * 6;
        if (hash3(k, Math.floor(gy), 5) < 0.24 && gy - Math.floor(gy) < 0.45) c.copy(W);
      } });
      const g = globe.geometry.clone().scale(0.92, 0.92, 0.92).translate(0, 0.08, 0);
      const foot = [P(lathe([[0.01, -1], [0.86, -1], [0.88, -0.86], [0.66, -0.66], [0.01, -0.66]], 18), 0xc8342c), torus(0.67, 0.1, -0.64, 0xffd23a)];
      const colors = g.attributes.color;
      g.deleteAttribute('normal');
      return riding([['all', null, [0, -1, 0]], ['foot', foot, [0, -1, 0], 'all'], ['ball', g, [0, 0, 0], 'all']], (p, dt, t, rx, mesh) => {
        const h = Math.min(0.1, Math.max(0, t - last));
        last = t;
        swirl += h * (0.4 + 4 * rx.speed); fall += h * (1.2 + 3 * rx.speed);
        p.all.r.set(rx.land * 0.12, 0, 0.09 * Math.sin(t * 2.2) * (0.4 + rx.speed) - rx.turn * 0.25);
        globe.repaint(t);
        const out = mesh.geometry.attributes.color;
        out.array.set(colors.array, mesh.geometry.userData.at * 4);
        out.needsUpdate = true;
      }, null, { shine: 150, spec: 0xffffff, emissive: 0x0c1838 });
    },
    // a projection: a bright wire globe with a scan line running down it
    hologram() {
      const bg = K(0x062a44), line = K(0x3ae8ff), scan = K(0xffffff), mag = K(0xff5ac8);
      return make({ detail: 10, puff: 0x7ff4ff, hz: 16, mat: { shininess: 10, specular: 0x000000, emissive: 0x0c4a5a }, paint: (x, y, z, c, t) => {
        const lat = (Math.asin(clamp01(Math.abs(y))) / Math.PI) * 9, lon = (Math.atan2(z, x) / TAU) * 10 + t * 0.6, sy = 1.3 - ((t * 0.9) % 2.6);
        const wire = Math.abs(lat - Math.round(lat)) < 0.1 || Math.abs(lon - Math.round(lon)) < 0.09 / Math.max(0.3, Math.hypot(x, z));
        c.copy(wire ? line : bg);
        if (Math.abs(y - sy) < 0.09) c.copy(wire ? scan : mag);
      } });
    },
    // a cherry that rolls while its stalk stays up: the little sister swings from it
    kiraz() {
      const red = K(0xe0102c), dk = K(0x8a0820), W = K(0xffffff);
      const stalk = [spike(0.07, 0.95, [0.25, 1, 0], [0, 0.92, 0], 0x4a7a22, 6), blob(0.36, [-0.3, 1.5, 0], 0x4fbf3a, [1.3, 0.22, 0.7])];
      const sis = [spike(0.055, 0.6, [1, -0.25, 0], [0.22, 1.8, 0], 0x4a7a22, 6), blob(0.4, [0.92, 1.42, 0], 0xe0102c), blob(0.1, [0.8, 1.6, 0.34], 0xffd0d8)];
      return riding([['stalk', stalk, [0, 0.95, 0]], ['sis', sis, [0.22, 1.8, 0], 'stalk']], (p, dt, t, rx) => {
        p.stalk.r.set(-rx.speed * 0.18, 0, 0.06 * Math.sin(t * 2.6) - rx.turn * 0.15);
        spring(p.sis.r, 'z', 0.3 * Math.sin(t * 4.2) * (0.4 + rx.speed) - rx.turn * 0.6 + rx.land * 0.8, dt, 70, 6);
      }, make({ detail: 8, puff: 0xff7a8a, mat: { shininess: 130, specular: 0xffffff, emissive: 0x200006 },
        paint: (x, y, z, c, t) => { c.copy(red).lerp(dk, clamp01(-y * 0.8 + 0.1)); const a = -0.45 + 0.3 * Math.sin(t * 1.6); if (near(x, y, z, [a, 0.4, 0.8]) > 0.955 || near(x, y, z, [a + 0.35, 0.12, 0.9]) > 0.992) c.copy(W); } }), { shine: 120, spec: 0xffffff, emissive: 0x200006 });
    },
    // Turkish delight does not roll: a sugared rose cube that wobbles like jelly, pistachios inside, its sugar twinkling
    lokum() {
      const rose = K(0xff6f9f), lite = K(0xffa8c4), sugar = K(0xffffff), nut = K(0x8ac43a);
      let last = 0, wait = 0;
      const cube = skinBall({ detail: 9, shape: (x, y, z) => 0.9 / Math.pow(x ** 8 + y ** 8 + z ** 8, 1 / 8) - 1, paint: (x, y, z, c, t) => {
        c.copy(rose).lerp(lite, clamp01(y));
        if (noise3(x * 4.5 + 2, y * 4.5 + 9, z * 4.5 + 4) > 0.7) c.copy(nut);
        const h = hash3(Math.floor(x * 11) + 20, Math.floor(y * 11) + 20, Math.floor(z * 11) + 20);
        if (h < (y > 0.55 ? 0.7 : 0.2)) c.copy((h * 97 + t * 0.8) % 1 < 0.75 ? sugar : lite);
      } });
      const g = cube.geometry.clone(), colors = g.attributes.color;
      g.deleteAttribute('normal');
      return riding([['cube', g.translate(0, -0.05, 0), [0, -1, 0]]], (p, dt, t, rx, mesh) => {
        const wob = Math.sin(t * (7 + 6 * rx.speed)) * (0.03 + 0.05 * rx.speed) - rx.land * 0.22 + rx.air * 0.08;
        p.cube.s.set(1 - wob * 0.6, 1 + wob, 1 - wob * 0.6);
        p.cube.r.set(0.3 + rx.speed * 0.06, 0.45, -rx.turn * 0.22);
        if ((wait -= t - last) <= 0) { wait = 0.12; cube.repaint(t); mesh.geometry.attributes.color.array.set(colors.array); mesh.geometry.attributes.color.needsUpdate = true; }
        last = t;
      }, null, { shine: 90, spec: 0xffc0d0, emissive: 0x30101c });
    },
    // a strawberry: gold seeds roll by in rows under a leaf crown that stays up and flutters
    cilek() {
      const red = K(0xf0223c), dk = K(0xb00c28), seed = K(0xffe27a), W = K(0xffffff);
      const leaves = [];
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; leaves.push(spike(0.3, 0.98, [Math.cos(a), 0.06, Math.sin(a)], [0, 1.03, 0], i % 2 ? 0x3fae32 : 0x56c83e)); }
      return riding([['leaves', leaves, [0, 1.03, 0]], ['stem', spike(0.09, 0.55, [0.3, 1, 0], [0, 1, 0], 0x3a7a1a, 6), [0, 1, 0]]], (p, dt, t, rx) => {
        const f = Math.sin(t * (5 + 8 * rx.speed));
        p.leaves.r.set(0.08 * f * rx.speed, 0.14 * Math.sin(t * 2), -rx.turn * 0.15);
        p.leaves.s.set(1, 1 + 0.6 * f, 1);
        p.stem.r.set(-0.35 * rx.speed, 0, 0.12 * Math.sin(t * 3) - rx.turn * 0.25);
      }, make({ detail: 9, puff: 0xff7a90, mat: { shininess: 90, specular: 0xffaaaa, emissive: 0x220006 },
        paint: (x, y, z, c, t) => {
          c.copy(red).lerp(dk, clamp01(-y * 0.7));
          const v = y * 4.6, k = Math.round(v), u = (Math.atan2(z, x) / TAU) * 12 + (k % 2) * 0.5;
          if (y < 0.75 && Math.hypot((u - Math.round(u)) * 1.2, v - k) < 0.27) c.copy(Math.abs(y - (1.4 - ((t * 0.8) % 2.8))) < 0.2 ? W : seed);
        } }), { shine: 50 });
    },
    // a lightning globe: the arcs jump on the rolling ball, two copper coils turn against each other around it
    tesla() {
      const dark = K(0x140a34), arc = K(0x9a7aff), core = K(0xffffff);
      return riding([['a', torus(1.1, 0.085, 0, 0xe88a3a, 0.42), [0, 0, 0]], ['b', torus(1.14, 0.085, 0, 0xe88a3a, -0.42), [0, 0, 0]],
        ['mast', spike(0.14, 0.5, [0, 1, 0], [0, 0.95, 0], 0xc8d0e0, 6), [0, 0.95, 0]], ['orb', blob(0.24, [0, 1.48, 0], 0xf0f4ff), [0, 1.48, 0], 'mast']], (p, dt, t, rx) => {
        const w = t * (1.5 + 4 * rx.speed);
        p.a.r.y = w; p.b.r.y = -w;
        p.orb.s.setScalar(1 + 0.3 * Math.max(0, Math.sin(t * 19) * Math.sin(t * 4.3)));
      }, make({ detail: 9, puff: 0xb0a0ff, hz: 11, mat: { shininess: 140, specular: 0x8878ff, emissive: 0x20104a },
        paint: (x, y, z, c, t) => {
          const j = Math.floor(t * 8) * 1.7, v = 1 - Math.abs(2 * noise3(x * 2.6 + j, y * 2.6 + 5, z * 2.6 + 2 - j) - 1);
          c.copy(dark);
          if (v > 0.86) c.copy(v > 0.95 ? core : arc);
        } }), { shine: 100, emissive: 0x20104a });
    },
  };
}
