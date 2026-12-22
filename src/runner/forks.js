import * as THREE from 'three';
import { CHAPTER_BY_ID, REMIX_POOL } from './goals.js';
import { nearCut } from './nearfade.js';

// YOL AYRIMI: the route choice in front of a chapter (goals.js ChapterPlan asks makeFork; track.js builds the corner with both roads; runner.js reads the swipe).
// makeFork is pure: the same (seed, best, runs, seen places, choices so far) always gives the same two roads, so a daily offers everybody the same ones.

/** icon and wildness (0 calm .. 1 wild) of every place */
export const PLACE = {
  yamac: ['🏔️', 0.1], sakura: ['🌸', 0.15], kalabalik: ['🐾', 0.2], ay: ['🌙', 0.25], uzay: ['🪐', 0.3], gokyuzu: ['☁️', 0.3], yay: ['🌀', 0.3], halka: ['🏝️', 0.35], gp: ['🏁', 0.4], tunel: ['🧊', 0.4],
  rampa: ['🎿', 0.42], orman: ['🌲', 0.45], magara: ['🔦', 0.46], ruzgar: ['💨', 0.5], sis: ['🌫️', 0.52], kaydirak: ['⛸️', 0.52], kopru: ['🌉', 0.6], cig: ['🌨️', 0.62], ray: ['🛤️', 0.65], volkan: ['🌋', 0.7], turbo: ['⚡', 0.7],
  hareket: ['🎪', 0.75], tapinak: ['🗿', 0.8], ekspres: ['🚂', 0.8], duello: ['👹', 0.85], heyelan: ['🪨', 0.85], lazer: ['🔺', 0.9], neon: ['🌃', 0.9], fuze: ['🚀', 0.95],
  tente: ['⛺', 0.4], ikiz: ['🪞', 0.5], kapi: ['🚪', 0.68], org: ['🎹', 0.72],
};
const info = (id) => { const k = String(id).split('+'); let w = 0; for (const x of k) w += (PLACE[x] || PLACE.yamac)[1]; return { icon: (PLACE[k[0]] || PLACE.yamac)[0], wild: w / k.length }; };
export const placeIcon = (id) => info(id).icon;

/** what a road pays: calm = snow to grow on; wild = one of the rest */
export const PAYS = { snow: ['☃️', 'BOL KAR'], x2: ['❄️', 'KAR x2'], magnet: ['🧲', 'MIKNATIS'], helmet: ['⛑️', 'KASK'], letter: ['🔤', 'HARF'] };
const h01 = (a, b) => { const x = Math.sin(a * 91.7 + b * 233.1 + 5.3) * 43758.5453; return x - Math.floor(x); };

/** { opts: [left, right] of { def, id, icon, wild, pay, oi, isNew }, calm: index of the calmer road, pick: -1 }. oi = the place's index in plan.order (the tour swaps it in when taken), -1 = a remix. */
export function makeFork(plan, n, prev, s0) {
  const { seen, letter } = plan.o, O = plan.order, reach = Math.max(plan.best, s0), r = (k) => h01(plan.seed % 6007, n * 7 + k);
  const isNew = (id) => !!seen && seen(id) === false;
  const A = { def: plan._def(n, prev.id), oi: n <= O.length ? n - 1 : -1 };
  const ok = (id) => id !== prev.id && id !== A.def.id && CHAPTER_BY_ID[id].unlock <= reach && CHAPTER_BY_ID[id].biome !== prev.def.biome && CHAPTER_BY_ID[id].biome !== A.def.biome && !(A.def.parts && A.def.id.split('+').includes(id));
  let pool = O.slice(n).filter(ok), oi = true;
  if (!pool.length) { pool = REMIX_POOL.filter(ok); oi = false; }
  const fresh = isNew(A.def.id) ? [] : pool.filter(isNew);      // a place never visited is always on one of the two signs while there is one
  if (fresh.length) pool = fresh;
  else { const wa = info(A.def.id).wild, far = pool.filter((id) => Math.abs(info(id).wild - wa) >= 0.2); if (far.length) pool = far; }      // else a clear difference in temper
  const id = pool[Math.floor(r(1) * pool.length) % pool.length], B = { def: CHAPTER_BY_ID[id], oi: oi ? O.indexOf(id) : -1 };
  const opts = r(2) < 0.5 ? [A, B] : [B, A];
  for (const o of opts) { const f = info(o.def.id); o.id = o.def.id; o.icon = f.icon; o.wild = f.wild; o.isNew = isNew(o.id); }
  const calm = opts[0].wild <= opts[1].wild ? 0 : 1, W = letter ? ['x2', 'letter', 'magnet', 'x2', 'helmet'] : ['x2', 'magnet', 'helmet'];
  opts[calm].pay = 'snow'; opts[1 - calm].pay = W[Math.floor(r(3) * W.length) % W.length];
  return { opts, calm, pick: -1 };
}

// ---------- the two big signs in the crook of the fork: one mesh, one canvas atlas (left half / right half), kept for the whole session (a retry links nothing new) ----------
let sg = null;
const W = 512, H = 384;
function signs() {
  if (sg) return sg;
  const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H;
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.BufferGeometry(), P = [], U = [], I = [];
  const quad = (x0, x1, y0, y1, z, u0, u1, v0, v1) => { const k = P.length / 3; P.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z); U.push(u0, v0, u1, v0, u1, v1, u0, v1); I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  for (const sd of [-1, 1]) {
    const c = sd * 5.1, u0 = sd < 0 ? 0 : 0.5, ink = [u0 + 0.004, u0 + 0.008, 0.01, 0.02];      // (a corner texel of the frame paints the posts)
    quad(c - 3.4, c - 3.0, -9, 2.2, -0.05, ...ink); quad(c + 3.0, c + 3.4, -9, 2.2, -0.05, ...ink);
    quad(c - 4.3, c + 4.3, 1.8, 8.25, 0, u0, u0 + 0.5, 0, 1);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const mesh = new THREE.Mesh(g, nearCut(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }), 4, 8));
  mesh.matrixAutoUpdate = false; mesh.visible = false; mesh.name = 'fork-signs';
  return (sg = { cv, tex, mesh });
}

/** paint both signs. txt = [{ icon, name, pay, tag, isNew }, ...] already in the player's language */
export function paintSigns(txt, wild) {
  const { cv, tex, mesh } = signs(), c = cv.getContext('2d');
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const fit = (s, y, px, col) => { let f = px; c.font = `900 ${f}px system-ui, sans-serif`; const w = c.measureText(s).width; if (w > W - 56) { f = Math.floor(f * (W - 56) / w); c.font = `900 ${f}px system-ui, sans-serif`; } c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = '#10233f'; c.strokeText(s, W / 2, y); c.fillStyle = col; c.fillText(s, W / 2, y); };
  for (let i = 0; i < 2; i++) {
    const o = txt[i];
    c.save(); c.translate(i * W, 0);
    c.fillStyle = '#10233f'; c.fillRect(0, 0, W, H);
    c.fillStyle = i === wild ? '#d8431c' : '#1c7fc4'; c.fillRect(12, 12, W - 24, H - 24);
    c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(12, 12, W - 24, 120);
    c.font = '92px system-ui, sans-serif'; c.fillStyle = '#fff'; c.fillText(o.icon, W / 2, 76);
    c.font = '900 110px system-ui, sans-serif'; c.fillStyle = '#ffd23a'; c.fillText(i ? '➡' : '⬅', i ? W - 78 : 78, 80);
    fit(o.name, 176, 66, '#ffffff');
    c.fillStyle = '#10233f'; c.fillRect(34, 226, W - 68, 66); fit(o.pay, 260, 46, '#ffd23a');
    fit(o.isNew || o.tag, 334, 46, o.isNew ? '#8dffb0' : '#ffffff');
    c.restore();
  }
  tex.needsUpdate = true;
  return mesh;
}
export const signMesh = () => (sg ? sg.mesh : null);
