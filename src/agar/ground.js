// KARTOPU ARENA scenery: the snowfield painted into the one ground mesh, the ice / drift decals and the cliff-and-pine wall round the map.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = 6.2832;
const soft = (g, x, y, rx, ry, rot, rgb, a) => { // a soft elliptic brush stroke
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(rx, ry);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.55, `rgba(${rgb},${a * 0.6})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore();
};
/** an irregular blob (a circle with a slow wobble) */
const blob = (g, x, y, r, wob, ph) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU, q = r * (1 + wob * Math.sin(a * 3 + ph) + wob * 0.6 * Math.sin(a * 5 + ph * 2.7)); if (i) g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };

/** the repeating snow tile: soft drifts and faint wind lines, seamless (every stroke is drawn on all wrapped copies) */
export function paintSnow(g, W, H) {
  g.fillStyle = '#e4eefc'; g.fillRect(0, 0, W, H);
  const wrap = (x, y, fn) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) fn(x + a * W, y + b * H); };
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * W, y = Math.random() * H, r = 30 + Math.random() * 80, lit = i % 2;
    wrap(x, y, (px, py) => soft(g, px, py, r * 1.7, r * 0.6, -0.45, lit ? '246,250,255' : '191,214,245', lit ? 0.7 : 0.45));
  }
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { // wind lines: a shade stroke with a lit one just above it
    const x = Math.random() * W, y = Math.random() * H, l = 40 + Math.random() * 90, bend = 6 + Math.random() * 10;
    wrap(x, y, (px, py) => {
      for (const [dy, col, lw] of [[0, 'rgba(160,190,232,0.3)', 2.2], [-3, 'rgba(255,255,255,0.6)', 2]]) {
        g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(px, py + dy); g.quadraticCurveTo(px + l * 0.5, py - l * 0.24 - bend + dy, px + l, py - l * 0.48 + dy); g.stroke();
      }
    });
  }
  for (let i = 0; i < 240; i++) { g.fillStyle = i % 3 ? 'rgba(255,255,255,0.95)' : 'rgba(150,182,228,0.45)'; g.fillRect(Math.random() * W, Math.random() * H, 1.2, 1.2); }
  let s = 91; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) { // crisp wind ripples: a thin lit crest over a thin blue lee line
    const x = rnd() * W, y = rnd() * H, l = 14 + rnd() * 34;
    wrap(x, y, (px, py) => { for (const [dy, col] of [[0, 'rgba(142,178,230,0.42)'], [-1.1, 'rgba(255,255,255,0.85)']]) { g.strokeStyle = col; g.lineWidth = 0.9; g.beginPath(); g.moveTo(px, py + dy); g.quadraticCurveTo(px + l * 0.5, py - l * 0.3 - 2 + dy, px + l, py - l * 0.45 + dy); g.stroke(); } });
  }
}

/** the arena-wide layer (world x/z = canvas x/y): broad drift shading that hides the tile, snow with a tint, trodden paths, fort plazas */
export function paintZones(g, W, R, patches, forts, fortCols, plazaR) {
  const k = W / (2 * R); g.setTransform(k, 0, 0, k, W / 2, W / 2);
  let s = 77; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (const [x, z, r, col] of patches) { // tinted snow: pale, soft-edged, irregular
    const rgb = `${(col >> 16) & 255},${(col >> 8) & 255},${col & 255}`, ph = rnd() * TAU;
    for (const [q, a] of [[1.12, 0.1], [0.9, 0.13], [0.66, 0.08]]) { g.fillStyle = `rgba(${rgb},${a})`; blob(g, x, z, r * q, 0.12, ph + q); g.fill(); }
  }
  g.lineCap = 'round';
  for (let i = 0; i < forts.length; i++) { // paths: packed snow with two sled tracks
    const A = forts[i], B = forts[(i + 1) % forts.length];
    for (const [x0, z0] of [B, [0, 0]]) {
      const dx = A[0] - x0, dz = A[1] - z0, l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l;
      const line = (off, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0 + nx * off, z0 + nz * off); g.lineTo(A[0] + nx * off, A[1] + nz * off); g.stroke(); };
      line(0, 30, 'rgba(176,200,238,0.4)'); line(0, 20, 'rgba(255,240,214,0.55)'); line(-5, 2.6, 'rgba(120,152,206,0.55)'); line(5, 2.6, 'rgba(120,152,206,0.55)');
    }
  }
  forts.forEach(([x, z], i) => {
    const c = fortCols[i % fortCols.length], rgb = `${(c >> 16) & 255},${(c >> 8) & 255},${c & 255}`;
    soft(g, x, z, plazaR * 1.25, plazaR * 1.25, 0, rgb, 0.55);
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 7; g.beginPath(); g.arc(x, z, plazaR, 0, TAU); g.stroke();
  });
  for (let i = 0; i < 420; i++) { // drifts: a blue lee side under a lit crest, all along one wind direction
    const a = rnd() * TAU, d = Math.sqrt(rnd()) * R, x = Math.cos(a) * d, z = Math.sin(a) * d, r = 14 + rnd() * 44, rot = -0.45 + (rnd() - 0.5) * 0.3;
    soft(g, x + r * 0.18, z + r * 0.34, r * 1.8, r * 0.52, rot, '150,184,232', 0.3);
    soft(g, x, z, r * 1.7, r * 0.42, rot, '255,255,255', 0.8);
  }
  const rim = g.createRadialGradient(0, 0, R - 70, 0, 0, R); rim.addColorStop(0, 'rgba(120,156,214,0)'); rim.addColorStop(1, 'rgba(120,156,214,0.75)'); // the shade under the wall
  g.fillStyle = rim; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
}

/** ice: clear blue, a frosty white rim, a few cracks and long glints */
export function paintIce(g, W, H) {
  const c = W / 2, gr = g.createRadialGradient(c * 0.8, c * 0.75, c * 0.1, c, c, c);
  gr.addColorStop(0, 'rgba(184,232,255,0.96)'); gr.addColorStop(0.7, 'rgba(112,196,244,0.95)'); gr.addColorStop(1, 'rgba(78,166,230,0.95)');
  g.fillStyle = gr; blob(g, c, c, c * 0.95, 0.025, 1.3); g.fill();
  g.strokeStyle = 'rgba(250,253,255,0.95)'; g.lineWidth = W * 0.03; g.stroke();
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) { let x = c + (Math.random() - 0.5) * W * 0.55, y = c + (Math.random() - 0.5) * H * 0.55; g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (Math.random() - 0.5) * W * 0.16; y += (Math.random() - 0.5) * H * 0.16; g.lineTo(x, y); } g.stroke(); }
  for (const [x, y, l, lw] of [[0.3, 0.34, 0.2, 0.035], [0.4, 0.42, 0.1, 0.022], [0.62, 0.66, 0.14, 0.025]]) { g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = W * lw; g.beginPath(); g.moveTo(W * x, H * (y + l * 0.5)); g.lineTo(W * (x + l), H * (y - l * 0.5)); g.stroke(); }
}

/** deep snow: a heaped drift lit from the upper left, with a shadowed lee edge and soft lumps */
export function paintDrift(g, W, H) {
  const c = W / 2;
  soft(g, c + W * 0.035, c + H * 0.05, c, c, 0, '96,132,200', 0.85);
  g.save(); blob(g, c, c, c * 0.88, 0.05, 0.4); g.clip();
  const gr = g.createLinearGradient(W * 0.15, H * 0.1, W * 0.85, H * 0.9);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#eef5ff'); gr.addColorStop(1, '#a9c4ee');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  let s = 9; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 16; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * c * 0.66, x = c + Math.cos(a) * d, y = c + Math.sin(a) * d, r = W * (0.05 + rnd() * 0.06); soft(g, x + r * 0.35, y + r * 0.45, r * 1.2, r, 0, '120,154,214', 0.75); soft(g, x - r * 0.1, y - r * 0.15, r, r * 0.8, 0, '255,255,255', 1); }
  g.restore();
}

// ------------------------------------------------------------------ the wall: cliffs with snow caps and pines, in sectors so the camera culls most of it
const SECTORS = 32;
function paintFaces(geo, rock, rock2) {
  const n = geo.attributes.normal, p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    c.setHex(n.getY(i) > 0.42 ? 0xf2f8ff : (i / 3) % 3 ? rock : rock2);
    for (let v = 0; v < 3; v++) c.toArray(col, (i + v) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}
/** a fallback pine while the kit pack is not in: three cones and a trunk */
function conePine() {
  const parts = [[0, 1.5, 2.4, 2.2, 0x2f7d6a], [0, 1.1, 2.0, 3.5, 0x37907a], [0, 0.75, 1.7, 4.7, 0xdcebfa]].map(([, r, h, y, hex]) => {
    const g = new THREE.ConeGeometry(r, h, 6).translate(0, y, 0).toNonIndexed(); g.deleteAttribute('uv'); g.computeVertexNormals();
    const col = new Float32Array(g.attributes.position.count * 3), c = new THREE.Color(hex);
    for (let i = 0; i < g.attributes.position.count; i++) c.toArray(col, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
  });
  return mergeGeometries(parts);
}
/** adds SECTORS static meshes round radius R (nothing inside it: balls stop at R - 1). pine = a lib def or null */
export function buildWall(scene, R, pine, mat) {
  let s = 4242; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const ico = new THREE.IcosahedronGeometry(1, 0); ico.deleteAttribute('uv');
  let tree = null;
  if (pine && pine.geometry) { tree = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) tree.setAttribute(k, pine.geometry.attributes[k].clone()); }
  else tree = conePine();
  tree.computeBoundingBox();
  const th = tree.boundingBox.max.y || 1;
  for (let q = 0; q < SECTORS; q++) {
    const parts = [], a0 = (q / SECTORS) * TAU, da = TAU / SECTORS;
    const at = (g, d, a, y, sc) => { g.scale(sc[0], sc[1], sc[2]); g.rotateY(rnd() * TAU); g.translate(Math.cos(a) * d, y, Math.sin(a) * d); parts.push(g); };
    for (let k = 0; k < 9; k++) { // the cliff: overlapping boulders, so there is no gap to see through
      const w = 15 + rnd() * 7, h = 9 + rnd() * 9;
      const g = ico.clone(); at(g, R + w * 1.05 + 1, a0 + da * (k + rnd() * 0.3) / 9, h * 0.25, [w, h, w]);
      g.computeVertexNormals(); paintFaces(g, 0x6d84ad, 0x8198c0);
    }
    for (let k = 0; k < 14; k++) { // pines: a few in front of the cliff, the rest on and behind it
      const front = k < 5, h = 13 + rnd() * 11, sc = h / th, g = tree.clone();
      at(g, R + (front ? 4 + rnd() * 6 : 24 + rnd() * 46), a0 + da * rnd(), front ? 0 : 6 + rnd() * 6, [sc, sc, sc]);
    }
    const geo = mergeGeometries(parts);
    for (const g of parts) g.dispose();
    geo.computeBoundingSphere();
    scene.add(new THREE.Mesh(geo, mat));
  }
  ico.dispose(); tree.dispose();
}
