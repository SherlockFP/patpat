import * as THREE from 'three';

// BALLFACE: expressive snowball faces. Every feature is a flat camera-facing quad on the sphere, drawn by ONE InstancedMesh whose fragment shader
// is an SDF per shape (ellipse, arc, X, spiral, heart, star, mouth with tongue + teeth, drop, Z, brow, chevron). A pose is a dense array of
// per-feature parameters; changing pose blends from -> to in ~110 ms and ends exactly on the target. Nothing allocates per frame.
// Used by ball.js (1 face, full detail) and agar.js (a few faces, same mesh class: still one extra draw call).

export const K = 9;                          // per feature: x y sx sy rot p0 p1 p2 p3 (x,y on the unit sphere face plane, sx/sy half sizes, rot radians)
const INK = 0x10264c, PINK = 0xff859b, WHITE = 0xffffff, DROPC = 0x7fd4ff, HEART = 0xff3d6e, GOLD = 0xffd23a;
// key, side (-1 left, +1 right: the left copy mirrors x and rot), SDF shape, colour. Order = draw order (later is on top).
const SL = [
  ['EB', -1, 11, INK], ['EB', 1, 11, INK], ['CK', -1, 0, PINK], ['CK', 1, 0, PINK], ['E', -1, 0, INK], ['E', 1, 0, INK],
  ['AR', -1, 1, INK], ['AR', 1, 1, INK], ['XX', -1, 2, INK], ['XX', 1, 2, INK], ['SP', -1, 3, INK], ['SP', 1, 3, INK],
  ['HT', -1, 4, HEART], ['HT', 1, 4, HEART], ['ST', -1, 5, GOLD], ['ST', 1, 5, GOLD], ['CH', -1, 12, INK], ['CH', 1, 13, INK],
  ['GL', 1, 0, WHITE], ['GL', 1, 0, WHITE], ['BR', -1, 10, INK], ['BR', 1, 10, INK], ['TR', -1, 8, DROPC], ['TR', 1, 8, DROPC],
  ['M', 0, 6, INK], ['W', 0, 7, INK], ['SW', 0, 8, DROPC], ['ZZ', 0, 9, INK],
];
export const S = SL.length;
const FB = S * K;                            // face-level extras after the features: dx dy scale rot shake bounce chew sway blink wander
export const LEN = FB + 10;
const iE = 4, iGL = 18, iW = 25, iM = 24, iTR = 22, iSP = 10, iHT = 12, iST = 14, iZZ = 27, iCK = 2, iSW = 26;

// --- poses: right-eye values (the left copy mirrors); a number 0 hides the feature; `KEY_L` / `KEY_R` override one side raw (no mirror)
const SPEC = {
  idle: { E: [0.3, 0.04, 0.12, 0.165], GL: [0, 0, 0.32, 0.32], CK: [0.46, -0.15, 0.13, 0.075, 0, 0, 1], M: [0, -0.17, 0.15, 0.11, 0, -0.5, -0.5], F: [0, 0, 1, 0, 0, 0, 0, 0, 1, 1] },
  happy: { E: 0, GL: 0, AR: [0.3, 0.06, 0.14, 0.11, 0, 1], CK: [0.47, -0.14, 0.15, 0.085, 0, 0, 1], M: [0, -0.15, 0.2, 0.13, 0, -0.1, -1, 0, 0.6], F: [0, 0, 1, 0, 0, 0.02, 0, 0, 0, 0] },
  laugh: { E: 0, GL: 0, AR: [0.3, 0.07, 0.15, 0.12, 0, 1], BR: [0.31, 0.3, 0.15, 0.09, 0.2, 0.4], CK: [0.49, -0.1, 0.17, 0.095, 0, 0, 1], TR: [0.42, -0.05, 0.05, 0.075], M: [0, -0.12, 0.25, 0.2, 0, 0.1, -1.1, 0.9, 1], F: [0, 0, 1, 0, 0.006, 0.05, 0, 0, 0, 0] },
  determined: { E: [0.3, 0.02, 0.13, 0.1], BR: [0.29, 0.16, 0.18, 0.08, 0.5, -0.2], M: [0, -0.18, 0.17, 0.11, 0, 0, -0.5, 0, 1.2], F: [0, 0, 1, 0, 0, 0, 0, 0, 0, 0] },
  scared: { EB: [0.29, 0.06, 0.17, 0.22], E: [0.29, 0.05, 0.07, 0.09], GL: [0, 0, 0.32, 0.32], BR: [0.3, 0.3, 0.18, 0.09, -0.5, 0.4], CK: [0.46, -0.15, 0.12, 0.07, 0, 0.7, 1], SW: [0.6, 0.18, 0.08, 0.115], M: [0, -0.22, 0.14, 0.14, 0, 0.45, -0.85, 0, 0.5], F: [0, 0, 1, 0, 0.013, 0, 0, 0, 0, 0] },
  wow: { EB: [0.3, 0.08, 0.17, 0.21], E: [0.3, 0.08, 0.07, 0.085], GL: [0, 0, 0.35, 0.35], BR: [0.31, 0.34, 0.18, 0.09, 0, 0.5], M: [0, -0.22, 0.09, 0.12, 0, 0.9, -0.9], CK: [0.47, -0.14, 0.13, 0.075, 0, 0, 1], F: [0, 0.01, 1.03, 0, 0, 0, 0, 0, 0, 0] },
  effort: { E: [0.3, 0.04, 0.15, 0.05], GL: 0, BR: [0.3, 0.14, 0.19, 0.08, 0.55, -0.3], CK: [0.47, -0.14, 0.14, 0.08, 0, -0.6, 1], SW: [0.62, 0.22, 0.075, 0.105], M: [0, -0.19, 0.2, 0.13, 0, 0, -0.55, 0, 1.6], F: [0, 0, 1, 0, 0.009, 0, 0, 0, 0, 0] },
  chew: { E: 0, GL: 0, AR: [0.3, 0.05, 0.13, 0.1, 0, 1], CK: [0.47, -0.12, 0.17, 0.11, 0, 0, 1], M: [0, -0.16, 0.13, 0.09, 0, -0.3, -0.7], F: [0, 0, 1, 0, 0, 0, 0.9, 0, 0, 0] },
  yum: { E: 0, GL: 0, AR: [0.3, 0.07, 0.14, 0.11, 0, 1], CK: [0.48, -0.1, 0.16, 0.09, 0, 0, 1], M: [0, -0.14, 0.21, 0.17, 0, -0.05, -1, 1, 0], F: [0, 0, 1, 0, 0, 0.025, 0, 0, 0, 0] },
  dizzy: { E: 0, GL: 0, SP: [0.3, 0.04, 0.2, 0.2, 0], CK: [0.46, -0.15, 0.12, 0.07, 0, 0, 1], M: 0, W: [0, -0.19, 0.17, 0.12, 0, 7, 0.5, 0], F: [0, 0, 1, 0, 0, 0, 0, 0.16, 0, 0] },
  hurt: { E: 0, GL: 0, CH: [0.3, 0.04, 0.15, 0.15], BR: [0.3, 0.28, 0.17, 0.09, -0.4, 0.2], TR: [0.46, -0.03, 0.05, 0.078], CK: [0.47, -0.15, 0.15, 0.085, 0, -1, 1], M: [0, -0.2, 0.16, 0.14, 0, 0.45, -0.9, 0, 0.8], F: [0, 0, 1, 0, 0.016, 0, 0, 0, 0, 0] },
  sleepy: { E: 0, GL: 0, AR: [0.3, 0.04, 0.13, 0.085, 0, -1], CK: [0.46, -0.14, 0.13, 0.075, 0, 0, 1], M: [0, -0.18, 0.06, 0.07, 0, 0.9, -0.9], ZZ: [0.5, 0.4, 0.15, 0.15, 0.1], F: [0, -0.02, 1, 0, 0, 0, 0, 0.07, 0, 0] },
  smug: { E: [0.3, 0.01, 0.125, 0.085], GL: [0, 0, 0.3, 0.3], BR: [0.3, 0.15, 0.17, 0.08, -0.12, 0.3], BR_L: [-0.3, 0.1, 0.17, 0.08, -0.3, 0], CK: [0.46, -0.15, 0.13, 0.075, 0, 0, 1], M: [0.03, -0.17, 0.15, 0.11, 0.22, -0.15, -0.6], F: [0.03, 0, 1, 0, 0, 0, 0, 0, 0, 0] },
  love: { E: 0, GL: 0, HT: [0.3, 0.05, 0.18, 0.18, 0], CK: [0.48, -0.13, 0.16, 0.09, 0, 0, 1], M: [0, -0.17, 0.14, 0.11, 0, -0.2, -0.9], F: [0, 0, 1, 0, 0, 0.02, 0, 0, 0, 0] },
  cold: { E: [0.3, 0.04, 0.1, 0.075], GL: 0, BR: [0.3, 0.2, 0.17, 0.08, -0.35, 0.2], CK: [0.46, -0.14, 0.18, 0.1, 0, 1, 1], M: 0, W: [0, -0.2, 0.18, 0.14, 0, 0, 0.6, 1], F: [0, 0, 1, 0, 0.02, 0, 0, 0, 0, 0] },
  victory: { E: 0, GL: 0, ST: [0.3, 0.07, 0.19, 0.19, 0], BR: [0.32, 0.31, 0.16, 0.08, 0, 0.5], CK: [0.5, -0.1, 0.17, 0.095, 0, 0, 1], M: [0, -0.12, 0.25, 0.2, 0, 0.1, -1.1, 0.9, 1], F: [0, 0, 1.02, 0, 0, 0.05, 0, 0, 0, 0] },
  defeated: { E: [0.3, -0.03, 0.115, 0.15], GL: [0, 0, 0.36, 0.36], BR: [0.3, 0.22, 0.17, 0.08, -0.55, 0.2], TR: [0.45, -0.08, 0.055, 0.085], CK: [0.46, -0.16, 0.12, 0.07, 0, 0.6, 1], M: [0, -0.23, 0.15, 0.1, 0, 0.6, 0.6], F: [0, -0.05, 1, 0, 0, 0, 0, 0, 0, 0] },
  ko: { E: 0, GL: 0, XX: [0.3, 0.04, 0.15, 0.15, 0], CK: [0.46, -0.15, 0.13, 0.075, 0, 0, 1], M: [0, -0.2, 0.14, 0.14, 0, -0.1, -0.95, 1, 0], F: [0, 0, 1, 0, 0, 0, 0, 0.06, 0, 0] },
  hungry: { E: [0.3, 0.03, 0.14, 0.19], GL: [0, 0, 0.36, 0.36], BR: [0.29, 0.19, 0.18, 0.08, 0.3, -0.1], M: [0, -0.17, 0.21, 0.16, 0, 0, -0.9, 1, 0.5], F: [0, 0, 1, 0, 0, 0.03, 0, 0, 0, 0] },
};
export const NAMES = Object.keys(SPEC);
export const ID = {}; NAMES.forEach((n, i) => { ID[n] = i; });
const PRIO0 = 0;

function put(a, spec) {
  a.fill(0); a[FB + 2] = 1;
  for (const k in spec) {
    const v = spec[k];
    if (k === 'F') { for (let j = 0; j < v.length; j++) a[FB + j] = v[j]; continue; }
    const raw = k.endsWith('_L') ? -1 : k.endsWith('_R') ? 1 : 0, key = raw ? k.slice(0, -2) : k;
    for (let i = 0; i < S; i++) {
      if (SL[i][0] !== key || (raw && SL[i][1] !== raw)) continue;
      for (let j = 0; j < K; j++) a[i * K + j] = typeof v === 'number' ? 0 : (v[j] || 0);
      if (!raw && SL[i][1] < 0 && typeof v !== 'number') { a[i * K] = -a[i * K]; a[i * K + 4] = -a[i * K + 4]; }
    }
  }
}
export const POSES = NAMES.map((n) => { const a = new Float32Array(LEN); put(a, { ...SPEC.idle, ...(n === 'idle' ? {} : { GL: 0, CK: 0, M: 0 }), ...SPEC[n] }); return a; });

const reduce = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
let _s = 20240601; const rnd = () => (_s = (Math.imul(_s, 1664525) + 1013904223) >>> 0) / 4294967296;   // private rng: the Arena sim seeds Math.random and must not see the faces
const DUR = 0.11;                            // pose blend time (s)
const DEPTH = 0.03;                          // radial lift: the quads float just above the lumpy snow

// --- the SDF material (MeshBasic + onBeforeCompile: instance attributes aP (4 params) and aS (shape id); instanceColor = ink)
const VERT_ADD = 'attribute vec4 aP; attribute float aS; varying vec4 vP; varying float vS; varying vec2 vQ;\n';
const FRAG = /* glsl */`
varying vec4 vP; varying float vS; varying vec2 vQ;
float dot2(vec2 v){ return dot(v, v); }
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
float sdHeart(vec2 p){ p.x = abs(p.x); if (p.y + p.x > 1.0) return sqrt(dot2(p - vec2(0.25, 0.75))) - sqrt(2.0) / 4.0; return sqrt(min(dot2(p - vec2(0.0, 1.0)), dot2(p - 0.5 * max(p.x + p.y, 0.0)))) * sign(p.x - p.y); }
float sdStar(vec2 p, float r, float rf){ const vec2 k1 = vec2(0.809016994375, -0.587785252292); const vec2 k2 = vec2(-k1.x, k1.y); p.x = abs(p.x); p -= 2.0 * max(dot(k1, p), 0.0) * k1; p -= 2.0 * max(dot(k2, p), 0.0) * k2; p.x = abs(p.x); p.y -= r; vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0.0, 1.0); float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r); return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y); }
`;
const FRAG_BODY = /* glsl */`
{
  vec2 p = vQ; float d = 1.0; vec3 col = diffuseColor.rgb; float am = 1.0; float w = max(length(fwidth(p)), 1e-4); int s = int(vS + 0.5);
  if (s == 0) { d = length(p) - 1.0; if (vP.x != 0.0) col = mix(col, vP.x > 0.0 ? vec3(0.3, 0.6, 1.0) : vec3(1.0, 0.12, 0.1), abs(vP.x)); if (vP.y > 0.5) am = 1.0 - smoothstep(0.25, 1.0, length(p)); }
  else if (s == 1) { float yc = vP.x * (0.55 * (1.0 - p.x * p.x) - 0.3); d = length(vec2(max(abs(p.x) - 0.7, 0.0), p.y - yc)) - 0.36; }
  else if (s == 2) { d = min(abs(p.x - p.y), abs(p.x + p.y)) * 0.7071 - 0.2; d = max(d, max(abs(p.x), abs(p.y)) - 0.95); }
  else if (s == 3) { float r = length(p); float t = r * 2.3 - atan(p.y, p.x) / 6.2832; d = max((abs(fract(t) - 0.5) - 0.2) * 0.45, r - 1.0); }
  else if (s == 4) { d = sdHeart(vec2(p.x * 0.78, p.y * 0.74 + 0.5)) * 1.3; }
  else if (s == 5) { d = sdStar(p * 1.08 + vec2(0.0, 0.05), 0.98, 0.5) * 0.93; }
  else if (s == 6) {
    float xx = 1.0 - p.x * p.x, tp = vP.x * xx, bt = vP.y * xx, th = 0.3;
    float ds = max(max(p.y - tp, bt - p.y), abs(p.x) - 1.0 + 0.0);
    d = ds - th; if (abs(p.x) > 1.0) d = 1.0;
    if (ds < -th) {
      float h = max(tp - bt, 0.001);
      col = vec3(0.09, 0.005, 0.02);
      vec2 tc = vec2(0.0, vP.y + 0.28 * (vP.x - vP.y));
      if (vP.z > 0.0 && dot2((p - tc) / vec2(0.62 * vP.z, 0.5 * (vP.x - vP.y) * vP.z + 0.001)) < 1.0) col = vec3(1.0, 0.3, 0.42);
      if (vP.w > 0.0 && tp - p.y < min(vP.w, 1.0) * 0.42 * h) col = vec3(1.0);
    }
  }
  else if (s == 7) { float y = mix(sin(p.x * 7.0 + vP.x) * vP.y, (abs(fract(p.x * 1.7 + 0.5) - 0.5) * 4.0 - 1.0) * vP.y, vP.z); d = max(abs(p.y - y) - 0.28, abs(p.x) - 1.0); }
  else if (s == 8) { vec2 q = p; if (q.y > -0.35) d = abs(q.x) - 0.6 * pow(clamp(1.0 - (q.y + 0.35) / 1.35, 0.0, 1.0), 1.3); else d = length(q - vec2(0.0, -0.35)) - 0.6; d = max(d, q.y - 1.0); if (length((p - vec2(-0.2, -0.3)) * vec2(1.0, 0.6)) < 0.17) col = vec3(1.0); }
  else if (s == 9) { d = min(min(max(abs(p.y - 0.72) - 0.2, abs(p.x) - 0.8), max(abs(p.y + 0.72) - 0.2, abs(p.x) - 0.8)), sdSeg(p, vec2(0.7, 0.66), vec2(-0.7, -0.66)) - 0.2); }
  else if (s == 10) { float y = p.y - vP.x * 0.5 * (1.0 - p.x * p.x); d = length(vec2(max(abs(p.x) - 0.6, 0.0), y)) - 0.46; }
  else if (s == 11) { d = length(p) - 1.0; col = mix(vec3(0.96), col, smoothstep(-0.34, -0.26, d)); }
  else if (s == 12) { d = min(sdSeg(p, vec2(-0.6, 0.8), vec2(0.55, 0.0)), sdSeg(p, vec2(0.55, 0.0), vec2(-0.6, -0.8))) - 0.24; }
  else { vec2 q = vec2(-p.x, p.y); d = min(sdSeg(q, vec2(-0.6, 0.8), vec2(0.55, 0.0)), sdSeg(q, vec2(0.55, 0.0), vec2(-0.6, -0.8))) - 0.24; }
  diffuseColor = vec4(col, am * clamp(0.5 - d / w, 0.0, 1.0));
}
`;

let _geo = null;
function makeMaterial() {
  const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = VERT_ADD + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position.xy; vP = aP; vS = aS;');
    sh.fragmentShader = FRAG + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAG_BODY);
  };
  m.customProgramCacheKey = () => 'ballface';
  return m;
}

export class BallFace {
  /** n faces share one InstancedMesh of n * S quads */
  constructor(n = 1) {
    this.n = n;
    if (!_geo) _geo = new THREE.PlaneGeometry(2, 2);
    const g = _geo.clone();
    const ap = new THREE.InstancedBufferAttribute(new Float32Array(n * S * 4), 4), as = new THREE.InstancedBufferAttribute(new Float32Array(n * S), 1);
    ap.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', ap); g.setAttribute('aS', as);
    this.mat = makeMaterial();
    const mesh = this.mesh = new THREE.InstancedMesh(g, this.mat, n * S);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.visible = false;
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) for (let j = 0; j < S; j++) { mesh.setColorAt(i * S + j, c.setHex(SL[j][3])); as.setX(i * S + j, SL[j][2]); }
    mesh.instanceColor.needsUpdate = true;
    this.ap = ap;
    this.f = [];
    for (let i = 0; i < n; i++) this.f.push({
      cur: new Float32Array(LEN), from: new Float32Array(LEN), out: new Float32Array(LEN), to: POSES[0], pi: 0, bt: 1, time: rnd() * 20,
      ePi: 0, eUntil: 0, ePrio: PRIO0, lx: 0, ly: 0, wx: 0, wy: 0, wT: 1, bk: 1 + rnd() * 2, bp: 0, wph: 0, sp: 0, shown: false,
      v: new Float64Array(9),
    });
    for (let i = 0; i < n; i++) { this.f[i].cur.set(POSES[0]); this.f[i].from.set(POSES[0]); this.f[i].out.set(POSES[0]); }
  }

  /** ask for a pose for `secs`; a lower priority never overrides a running higher one; the same priority replaces */
  emote(i, id, secs = 1, prio = 1) {
    const f = this.f[i];
    if (f.eUntil > f.time && prio < f.ePrio) return;
    f.ePi = id; f.eUntil = f.time + secs; f.ePrio = prio;
  }
  /** the pose that is wanted right now (running emote, else the automatic one) */
  want(i, base) { const f = this.f[i]; return f.eUntil > f.time ? f.ePi : base; }

  /** advance one face: pick/blend the pose, add the procedural layers (blink, gaze, shake, chew ...) into f.out */
  step(i, dt, base, gx = 0, gy = 0) {
    const f = this.f[i], cur = f.cur, out = f.out;
    dt = Math.min(dt, 0.05); f.time += dt;
    const w = f.eUntil > f.time ? f.ePi : base, tgt = POSES[w];
    if (tgt !== f.to) { f.from.set(cur); f.to = tgt; f.bt = 0; }
    if (f.bt < 1) {
      f.bt += dt / DUR;
      if (f.bt >= 1) { f.bt = 1; cur.set(tgt); } else { const e = f.bt * f.bt * (3 - 2 * f.bt), fr = f.from; for (let j = 0; j < LEN; j++) cur[j] = fr[j] + (tgt[j] - fr[j]) * e; }
    }
    out.set(cur);
    const t = f.time, calm = !!(reduce && reduce.matches), F = FB;
    // gaze: steering + idle wandering; the face itself turns a little, the pupils more
    if ((f.wT -= dt) < 0) { f.wT = 1.1 + rnd() * 2.4; f.wx = rnd() < 0.3 ? 0 : (rnd() - 0.5) * 1.6; f.wy = (rnd() - 0.5) * 0.7; }
    const wa = cur[F + 9], tx = Math.max(-1, Math.min(1, gx + f.wx * wa)), ty = Math.max(-1, Math.min(1, gy + f.wy * wa)), k = Math.min(1, dt * 14);
    f.lx += (tx - f.lx) * k; f.ly += (ty - f.ly) * k;
    const lx = f.lx, ly = f.ly;
    for (let j = 0; j < S; j++) {
      const o = j * K; if (out[o + 2] === 0) continue;
      out[o] += lx * 0.045; out[o + 1] += ly * 0.03;
      if (j === iE || j === iE + 1) { out[o] += lx * 0.045; out[o + 1] += ly * 0.035; }   // the pupils glance further than the face turns
    }
    // blink (eyes only, and only where the pose allows it)
    if ((f.bk -= dt) < 0) { f.bk = 2.2 + rnd() * 3.2; f.bp = 1e-4; }
    if (f.bp > 0) { f.bp += dt / 0.15; if (f.bp >= 1) f.bp = 0; }
    const bl = f.bp > 0 ? Math.sin(f.bp * Math.PI) * cur[F + 8] : 0;
    if (bl > 0) { out[iE * K + 3] *= 1 - 0.92 * bl; out[(iE + 1) * K + 3] *= 1 - 0.92 * bl; out[iGL * K + 3] *= 1 - bl; out[(iGL + 1) * K + 3] *= 1 - bl; }
    // glints ride on the pupils
    for (let s = 0; s < 2; s++) {
      const e = (iE + s) * K, g = (iGL + s) * K, rel = cur[g + 2], sx = out[e + 2], sy = out[e + 3];
      if (out[e + 2] === 0 || rel === 0) { out[g + 2] = 0; out[g + 3] = 0; continue; }
      out[g] = out[e] - 0.33 * sx; out[g + 1] = out[e + 1] + 0.38 * sy; out[g + 2] = rel * sx; out[g + 3] = Math.max(rel * sx * 0.85 * (sy / (sx + 1e-6)), 0.004) * (bl > 0 ? 1 - bl : 1);
    }
    // face-level motion: shake and bounce are skipped under prefers-reduced-motion
    const mv = calm ? 0 : 1, shk = cur[F + 4] * mv, bnc = cur[F + 5] * mv, sw = cur[F + 7] * mv, chew = cur[F + 6] * mv;
    const dx = cur[F] + shk * Math.sin(t * 71), dy = cur[F + 1] + shk * Math.cos(t * 83) + bnc * Math.abs(Math.sin(t * 9)), sc = cur[F + 2] * 1.12, rot = cur[F + 3] + sw * Math.sin(t * 4.6);
    // chew: the mouth works up and down, the cheeks bulge
    if (chew > 0) { const c = Math.sin(t * 17); out[iM * K + 6] += chew * 0.45 * c; out[iM * K + 3] *= 1 + 0.2 * chew * c; out[iCK * K + 2] *= 1 + 0.18 * chew * c; out[(iCK + 1) * K + 2] *= 1 + 0.18 * chew * c; out[iCK * K + 3] *= 1 + 0.25 * chew * c; out[(iCK + 1) * K + 3] *= 1 + 0.25 * chew * c; }
    // living details
    f.wph += dt * out[iW * K + 5]; out[iW * K + 5] = f.wph;
    f.sp += dt * 9; out[iSP * K + 4] = f.sp; out[(iSP + 1) * K + 4] = -f.sp;
    const pu = 1 + 0.1 * Math.sin(t * 9) * (calm ? 0.3 : 1);
    for (let s = 0; s < 2; s++) { out[(iHT + s) * K + 2] *= pu; out[(iHT + s) * K + 3] *= pu; out[(iST + s) * K + 2] *= pu; out[(iST + s) * K + 3] *= pu; }
    { const fr = (t * 1.1) % 1; for (let s = 0; s < 2; s++) { const o = (iTR + s) * K; out[o + 1] -= fr * 0.14; out[o + 2] *= 1 - 0.5 * fr; out[o + 3] *= 1 - 0.5 * fr; } }
    { const o = iSW * K, fr = (t * 0.8) % 1; out[o + 1] -= fr * 0.1; out[o + 2] *= 1 - 0.25 * fr; }
    { const o = iZZ * K, fr = (t * 0.45) % 1; out[o + 1] += fr * 0.18; out[o] += fr * 0.05; out[o + 2] *= 0.6 + 0.4 * Math.sin(fr * Math.PI); out[o + 3] *= 0.6 + 0.4 * Math.sin(fr * Math.PI); }
    // sleepy 'o' mouth breathes
    if (cur[iZZ * K + 2] > 0) out[iM * K + 2] *= 1 + 0.3 * Math.sin(t * 2.2);
    // face placement transform (offset, scale, roll) applied on top
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (let j = 0; j < S; j++) {
      const o = j * K; if (out[o + 2] === 0) continue;
      const x = out[o] * sc, y = out[o + 1] * sc;
      out[o] = x * cs - y * sn + dx; out[o + 1] = x * sn + y * cs + dy;
      out[o + 2] *= sc; out[o + 3] *= sc; out[o + 4] += rot;
    }
    return out;
  }

  /** write one face's instances for a camera-facing billboard at (px,py,pz) with scale (sx,sy,sz), looking at `cam` */
  place(i, px, py, pz, sx, sy, sz, cam) {
    const f = this.f[i], out = f.out, M = f.v, e = cam ? cam.matrixWorld.elements : null;
    // basis: z toward the camera position, x = camUp x z, y = z x x (what Object3D.lookAt did); M = basis * diag(scale). No camera: the face stays in its own space
    let zx = 0, zy = 0, zz = 1, ax = 1, ay = 0, az = 0, bx = 0, by = 1, bz = 0;
    if (cam) {
      zx = e[12] - px; zy = e[13] - py; zz = e[14] - pz; let l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
      ax = e[5] * zz - e[6] * zy; ay = e[6] * zx - e[4] * zz; az = e[4] * zy - e[5] * zx; l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l;
      bx = zy * az - zz * ay; by = zz * ax - zx * az; bz = zx * ay - zy * ax;
    } else { sx = sy = sz = 1; px = py = pz = 0; }
    M[0] = ax * sx; M[1] = ay * sx; M[2] = az * sx; M[3] = bx * sy; M[4] = by * sy; M[5] = bz * sy; M[6] = zx * sz; M[7] = zy * sz; M[8] = zz * sz;
    f.shown = true;
    const arr = this.mesh.instanceMatrix.array, ap = this.ap.array, base = i * S;
    for (let j = 0; j < S; j++) {
      const m = (base + j) * 16, o = j * K, a = (base + j) * 4, hx = out[o + 2], hy = out[o + 3];
      if (hx <= 0.0004 || hy <= 0.0004) { for (let q = 0; q < 16; q++) arr[m + q] = 0; arr[m + 15] = 1; continue; }
      let X = out[o], Y = out[o + 1];
      const r2 = X * X + Y * Y; if (r2 > 0.8) { const q = Math.sqrt(0.8 / r2); X *= q; Y *= q; }   // stays on the visible sphere
      const nz = Math.sqrt(1 - X * X - Y * Y), hh = Math.hypot(nz, X) || 1, ux = nz / hh, uz = -X / hh;   // local x = up x n
      const vx = Y * uz, vy = nz * ux - X * uz, vz = -Y * ux;                                              // local y = n x x
      const rc = Math.cos(out[o + 4]), rs = Math.sin(out[o + 4]);
      xf(arr, m, M, (rc * ux + rs * vx) * hx, rs * vy * hx, (rc * uz + rs * vz) * hx, 0, 0, 0);
      xf(arr, m + 4, M, (-rs * ux + rc * vx) * hy, rc * vy * hy, (-rs * uz + rc * vz) * hy, 0, 0, 0);
      xf(arr, m + 8, M, X * 0.01, Y * 0.01, nz * 0.01, 0, 0, 0);
      xf(arr, m + 12, M, X * (1 + DEPTH), Y * (1 + DEPTH), nz * (1 + DEPTH), px, py, pz);
      arr[m + 3] = arr[m + 7] = arr[m + 11] = 0; arr[m + 15] = 1;
      ap[a] = out[o + 5]; ap[a + 1] = out[o + 6]; ap[a + 2] = out[o + 7]; ap[a + 3] = out[o + 8];
    }
    this.mesh.instanceMatrix.needsUpdate = true; this.ap.needsUpdate = true;
  }

  /** zero one face's instances (not shown) */
  hide(i) {
    const arr = this.mesh.instanceMatrix.array, f = this.f[i];
    if (!f.shown) return;
    f.shown = false;
    for (let j = i * S * 16, n = (i + 1) * S * 16; j < n; j++) arr[j] = 0;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mat.dispose(); this.mesh.dispose(); }
}

// out[o..o+2] = M * (u,v,w) + (ax,ay,az)
function xf(arr, o, M, u, v, w, ax, ay, az) {
  arr[o] = M[0] * u + M[3] * v + M[6] * w + ax; arr[o + 1] = M[1] * u + M[4] * v + M[7] * w + ay; arr[o + 2] = M[2] * u + M[5] * v + M[8] * w + az;
}
