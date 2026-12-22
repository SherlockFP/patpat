// bosses_bossesb.js — the MACERA bosses of acts 8 (SAKIZ AĞA), 9 (BAS BABA) and 10 (BÜYÜK YETİ): their waves, looks and counter moves.
// bosses.js runs the fight; an entry here adds hooks (`f` = the BossFight): build(f, mesh, gear) / start(f) / tired(f, dt) -> 'hit' | 'miss' /
// end(f) / anim(f, hazard) / pose(f, dt) / finale(f, dt) -> true when over / dispose(f). aim(f) = where the ball has to be (check-bosses' bot).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LANES } from './track.js';
import { kit } from '../assets.js';
import { cloneYeti } from '../glb.js';

const _f = { pos: new THREE.Vector3(), tan: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() };
const _v = new THREE.Vector3(), _x = new THREE.Vector3(), _z = new THREE.Vector3(), _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion();
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** road frame at s, model +Z looks back at the ball */
function place(tr, obj, s, u, h) {
  tr.frame(s, _f); tr.toWorld(s, u, h, obj.position);
  obj.quaternion.setFromRotationMatrix(_m.makeBasis(_x.copy(_f.right), _f.up, _z.copy(_f.tan).negate()));
}
const flat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, fog: false });
const model = (key, mat) => { const m = new THREE.Mesh(kit(key).geometry, mat); m.frustumCulled = false; return m; };
let G = null;      // built once: a retry links nothing
function gear() {
  return G ||= {
    ghost: flat(0x7ff6ff, 0.85), eye: new THREE.MeshBasicMaterial({ color: 0x14264d, fog: false }),
    ball: new THREE.IcosahedronGeometry(1, 2), dot: new THREE.SphereGeometry(0.14, 8, 6),
    pad: new THREE.TorusGeometry(1.15, 0.16, 6, 32).rotateX(Math.PI / 2), padMat: new THREE.MeshBasicMaterial({ color: 0x22e6ff, fog: false }),
    arrow: new THREE.CircleGeometry(0.8, 3).rotateX(-Math.PI / 2).rotateY(Math.PI / 2),      // points up the road
    printMat: flat(0x8ff0ff, 0.9),
    print: mergeGeometries([[0, 0.12, 0.36], [-0.34, -0.36, 0.13], [0, -0.48, 0.14], [0.34, -0.36, 0.13]].map(([x, z, r]) => new THREE.CircleGeometry(r, 8).rotateX(-Math.PI / 2).translate(x, 0, z))),      // a paw: pad + three toes (toes up the road)
  };
}

// ---------- 8) SAKIZ AĞA: the act gathers creatures and grows. He spills three jellies: weave through all of them, grow, bowl him over ----------
const sweets = {
  start(f) {
    const n = LANES.length;
    let l = f.rand(n);
    f.sw = [0, 1, 2].map((i) => { if (i) l = l === 1 ? (f.rand(2) ? 0 : 2) : 1; return { lane: l, at: 0.55 + i * 0.75, rel: 99, got: false }; });
    f.got = 0;
  },
  tired(f, dt) {
    const b = f.r.b;
    if (f.got === 3) {      // grown: he cannot get out of the way
      f.rel -= 16 * dt;
      f.u += (b.u - f.u) * Math.min(1, dt * 8);
      return f.rel < 1.6 ? 'hit' : undefined;
    }
    f.rel += (12 - f.rel) * Math.min(1, dt * 4);
    f.u += (0 - f.u) * Math.min(1, dt * 4);
    for (let i = 0; i < 3; i++) {
      const w = f.sw[i], m = f.sweet[i];
      if (w.got || f.t < w.at) continue;
      if (w.rel === 99) { w.rel = 14; f.arm = 1; f.r.ctx.audio.bump?.(0.5); }
      w.rel -= 11 * dt;
      m.visible = true; m.scale.setScalar(1.3);
      place(f.r.track, m, b.s + w.rel, LANES[w.lane], Math.abs(Math.sin(w.rel * 0.8)) * 0.7);
      if (w.rel < 0.9 && w.rel > -0.6 && Math.abs(b.u - LANES[w.lane]) < 1.35 && b.h < 1.8) {
        const r = f.r;
        w.got = true; f.got++;
        r.ctx.ball.group.add(m);                                    // it sticks to the ball
        const a = [-1, 1, 0][i], R = r.rShown || 1;
        m.position.set(a * R * 0.95, a ? R * 0.15 : R * 0.8, 0); m.quaternion.identity(); m.scale.setScalar(0.42);
        r.squash = Math.max(r.squash, 0.4); r.ctx.audio.star?.(f.got); r.ctx.platform.haptic('light');
        r.burst(8, 0x5fd46a, 4);
        if (f.got === 3) { r.tier = Math.min(4, r.tier + 1); r.syncRadius(); r.invulnT = Math.max(r.invulnT, 1.5); f.say('BÜYÜDÜN: DEVİR ONU!', 1.6); }
        else f.say(`${f.got} / 3`, 0.8);
      } else if (w.rel < -0.6) return 'miss';
    }
  },
  end(f) { for (const m of f.sweet) { m.visible = false; m.scale.setScalar(1); f.group.add(m); } f.got = 0; },
  aim(f) {
    const w = f.got < 3 && f.sw.find((q) => !q.got);
    return w ? LANES[w.lane] : f.r.b.u;
  },
};

// ---------- 9) BAS BABA: the act's neon mirror. Your twin comes back: steer so that the TWIN runs into him ----------
const TW = 13;     // the twin rolls this far ahead: only that far do both side lanes fit a phone screen
const IN = 0.65;   // ... and he and the twin stand a little inside the outer lanes, or the camera cuts them off
const mirror = {
  start(f) { f.lane = f.rand(2) ? 0 : 2; },
  tired(f, dt) {
    const b = f.r.b, k = Math.min(1, f.t / 3);
    f.rel = f.t < 3 ? 22 * (1 - k) + (TW + 2) * k : TW + 2 - (f.t - 3) * 5;
    f.u += (LANES[f.lane] * IN - f.u) * Math.min(1, dt * 6);
    if (Math.abs(-b.u * IN - f.u) < 0.8 && f.rel < TW + 1.2 && f.rel > TW - 2) return 'hit';
    return f.rel < TW - 3 ? 'miss' : undefined;
  },
  pose(f) {
    const on = f.state === 'tired', r = f.r, b = r.b, tr = r.track;
    f.twin.visible = f.pad.visible = f.arrows.visible = on;
    if (!on) return;
    const R = r.rShown || 1, u = -LANES[f.lane], pulse = 1 + 0.12 * Math.sin(f.time * 12);
    place(tr, f.twin, b.s + TW, -b.u * IN, R + b.h);
    f.twin.scale.setScalar(R * 1.7);
    place(tr, f.pad, b.s + 3.2, u, 0.14);      // where YOU have to be
    f.pad.scale.setScalar(pulse);
    for (let i = 0; i < 3; i++) {
      tr.frame(b.s + 5.4 + i * 1.7, _f); tr.toWorld(b.s + 5.4 + i * 1.7, u, 0.1, _v);
      f.arrows.setMatrixAt(i, _m.compose(_v, _q.setFromRotationMatrix(_m.makeBasis(_x.copy(_f.right), _f.up, _z.copy(_f.tan).negate())), _s.setScalar(1 + 0.25 * Math.sin(f.time * 10 - i))));
    }
    f.arrows.instanceMatrix.needsUpdate = true;
  },
  aim(f) { return -LANES[f.lane]; },
};

// ---------- 10) BÜYÜK YETİ: out of breath, something in his bag. Stay in his footprints until you catch him up ----------
const NEED = 2.4, PRINTS = 12;
const follow = {
  start(f) { f.lane = f.r.b.u > 0 ? 0 : 2; f.p = 0; f.hop = 1.3; f.half = false; f.trail.length = 0; },
  tired(f, dt) {
    const b = f.r.b;
    if ((f.hop -= dt) <= 0) { f.lane = f.lane ? 0 : 2; f.hop = 1.1; f.r.ctx.audio.bump?.(0.4); }
    f.u += (LANES[f.lane] - f.u) * Math.min(1, dt * 7);
    const inPrints = Math.abs(b.u - f.u) < 1.25;
    f.p = clamp(f.p + (inPrints ? dt : -dt), 0, NEED);
    f.rel += (9 - 5.8 * (f.p / NEED) - f.rel) * Math.min(1, dt * 6);
    if (f.p > NEED / 2 && !f.half) { f.half = true; f.say('YAKLAŞIYORSUN!', 1); }
    if (f.p >= NEED) return 'hit';
    return f.t > 8 ? 'miss' : undefined;
  },
  aim(f) { return f.u; },
};

/** the Yeti's own body: the game's skinned model (the one that chased you all along), a satchel on his hip */
function buildYeti(f, mesh) {
  // shortcut: with yeti.glb missing only his satchel shows (the file ships with the app and loads before the menu); add a stand-in if it ever becomes lazy
  const gl = cloneYeti(), g = gear(), r = f.r;
  r.rainT = Infinity;      // (the act's kor rain is the Yeti's own attack here: the road rule stays quiet)
  const mat = f.ymat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0x0a1630 });
  mat.color.copy(r.yeti?.tint || mat.color.setRGB(2, 1.95, 2)).multiply(new THREE.Color(1.35, 1.75, 2.1));      // (icy: the lava light turned his cream fur pink)
  if (gl) {
    gl.model.traverse((o) => { if (o.isMesh) { o.material = mat; o.frustumCulled = false; } });
    gl.model.scale.setScalar(5.4 / 3.34);
    f.body.add(gl.model);
    f.skin = gl.model;
    f.mixer = new THREE.AnimationMixer(gl.model);
    f.run = f.mixer.clipAction(THREE.AnimationClip.findByName(gl.clips, 'run') || gl.clips[0]).play();
  }
  const bag = mesh('b10_satchel'); bag.position.set(1.55, 1.5, 1.05); bag.rotation.set(0, 0.25, -0.12); f.body.add(bag);
  f.letter = mesh('b10_letter'); f.letter.visible = false; f.group.add(f.letter);
  f.prints = new THREE.InstancedMesh(g.print, g.printMat, PRINTS); f.prints.count = 0; f.prints.frustumCulled = false; f.prints.renderOrder = 2;
  f.group.add(f.prints);
  f.trail = [];
}

function yetiPose(f, _tired, dt = 0) {
  const sit = f.state === 'die', tired = f.state === 'tired';
  if (f.run) f.run.timeScale = sit ? 0 : tired ? 0.55 : f.shake ? 2.4 : 1.2;
  f.mixer?.update(dt);
  f.ymat.emissive.setRGB(0.02 + f.flash * 0.6, 0.03 + f.flash * 0.5, 0.06 + f.flash * 0.4);      // (icy fill: under lava light he went mauve)
  // footprints: the trail he leaves while you chase it
  const b = f.r.b, tr = f.r.track;
  let n = 0;
  if (tired) {
    const s = b.s + f.rel, last = f.trail[f.trail.length - 1];
    if (!last || s - last[0] > 1.5) { f.trail.push([s, f.u]); if (f.trail.length > PRINTS) f.trail.shift(); }
    for (let d = 1.4; d < f.rel - 1 && n < PRINTS; d += 1.5) {
      let u = f.u;
      for (const p of f.trail) if (p[0] >= b.s + d) { u = p[1]; break; }
      tr.frame(b.s + d, _f); tr.toWorld(b.s + d, u + (n & 1 ? 0.35 : -0.35), 0.1, _v);
      f.prints.setMatrixAt(n++, _m.compose(_v, _q.identity(), _s.setScalar(1.35)));
    }
    f.prints.instanceMatrix.needsUpdate = true;
  }
  f.prints.count = n;
}

/** no fall, no defeat: he stops, puffs, and (level 100) holds out the invitation */
function yetiFinale(f, dt) {
  const r = f.r, b = r.b, tr = r.track, last = !f.hard, t = f.t, k = Math.min(1, dt * 3);
  f.rel += (7.5 - f.rel) * k; f.u += (b.u - f.u) * k; f.y += (0 - f.y) * k;
  const say = (at, text, secs) => { if (t >= at && t - dt < at) f.say(text, secs); };
  say(0.3, 'UF... PUF... DUR BİR!', 1.5);
  if (last) {
    say(1.9, 'PATPAT, BU SANA!', 1.5);
    say(3.5, "KIŞ ŞENLİĞİ'NE GELİR MİSİN?", 3);
    if (t > 1.9) {
      const q = Math.min(1, (t - 1.9) / 0.8), e = 1 - (1 - q) * (1 - q);
      f.letter.visible = true;
      place(tr, f.letter, b.s + f.rel - 3.6 * e, b.u + 1.4 * (1 - e), 1.6 - 0.2 * e + 0.12 * Math.sin(f.time * 3));      // (held out below his face, over the ball)
      f.letter.scale.setScalar(0.3 + 0.6 * e);
    }
    if (t >= 3.5 && t - dt < 3.5) {
      r.ctx.menus?.confetti?.(160); r.ctx.audio.win?.(); r.ctx.platform.haptic('success'); f.burstAt(f.rel - 3, 0, 3, 30);
      for (let i = 0; i < 36; i++) r.obstacles._pickup('flake', b.s + 16 + i * 1.6, LANES[((i / 6) | 0) % LANES.length], 1);
      r.levelSupply += 36; r.obstacles._sortPicks?.();
    }
  } else {
    say(1.9, 'ZİRVEDE GÖRÜŞÜRÜZ!', 2);
    if (t > 2.4) { const q = Math.min(1, (t - 2.4) / 1.4); f.rel = 7.5 + 40 * q * q; f.y = Math.abs(Math.sin(q * 9)) * 1.5; }
  }
  return t > (last ? 6.6 : 4);
}

export const FIGHTS_B = {
  sakizaga: {
    phases: [['B', 'B', 'BB', 'W', 'B', 'BB'], ['BB', 'R', 'W', 'BB', 'R', 'B'], ['R', 'BB', 'W', 'R', 'BB', 'W', 'BB']],
    counter: 'gather', ball: 'b8_ball', low: 'b8_low', spikes: 'b8_spike', hint: 'ŞEKERLERİN ÜÇÜNÜ DE TOPLA!',
    kit: 'bossesb', probe: 'b8_body', look: { body: 'b8_body', arm: 'b8_arm', sx: 1.3, y: 2.2, pivot: 1.7 },
    build: (f, mesh, g) => { f.sweet = [0, 1, 2].map(() => { const m = mesh('b8_sweet', g.thing); m.visible = false; f.group.add(m); return m; }); },
    dispose: (f) => { for (const m of f.sweet) m.removeFromParent(); },      // (some may sit on the ball)
    ...sweets,
  },
  basbaba: {
    phases: [['W', 'B', 'W', 'BB', 'W', 'BB'], ['R', 'W', 'R', 'BB', 'W', 'R'], ['BB', 'W', 'R', 'BB', 'W', 'R', 'W']],
    counter: 'mirror', ball: 'b9_ball', low: 'b9_low', spikes: 'b9_spike', still: ['b9_low'], hint: 'AYNA: İKİZİN ONA ÇARPSIN!',
    kit: 'bossesb', probe: 'b9_body', look: { body: 'b9_body', arm: 'b9_arm', sx: 2.55, y: 3.0, pivot: 1.7 },
    build: (f) => {
      const g = gear();
      f.twin = new THREE.Mesh(g.ball, g.ghost); f.twin.frustumCulled = false;
      for (const x of [-0.3, 0.3]) { const e = new THREE.Mesh(g.dot, g.eye); e.position.set(x, 0.15, 0.95); f.twin.add(e); }
      f.pad = new THREE.Mesh(g.pad, g.padMat);
      f.arrows = new THREE.InstancedMesh(g.arrow, g.padMat, 3); f.arrows.frustumCulled = false;
      f.twin.visible = f.pad.visible = f.arrows.visible = false;
      f.group.add(f.twin, f.pad, f.arrows);
    },
    dispose: (f) => f.arrows.dispose(),
    ...mirror,
  },
  buyukyeti: {
    phases: [['B', 'BB', 'W', 'B', 'R', 'BB'], ['R', 'W', 'C', 'BB', 'R', 'C'], ['C', 'R', 'W', 'BB', 'C', 'R', 'BB']],
    counter: 'follow', ball: 'snowball', low: 'b10_crack', spikes: 'b10_ember', still: ['b10_crack', 'b10_ember'], hint: 'YORULDU: İZİNDEN AYRILMA!',
    kit: 'bossesb', probe: 'b10_letter', look: {},
    build: buildYeti, pose: yetiPose, finale: yetiFinale,
    anim: (f, h) => {      // kor yağmuru: the embers drop out of the sky onto their marks
      if (h.kind !== 'b10_ember') return;
      const q = Math.min(1, h.t / (f.warn * 0.75)), inner = h.mesh.userData.inner;
      inner.scale.setScalar(1.15); inner.position.y = 14 * (1 - q * q);
    },
    dispose: (f) => { f.prints.dispose(); f.ymat.dispose(); f.mixer?.stopAllAction(); f.skin?.traverse((o) => o.isSkinnedMesh && o.skeleton.dispose()); },
    ...follow,
  },
};
