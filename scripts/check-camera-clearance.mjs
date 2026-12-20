// Regression check (node, no browser): nothing the track builds may hang into the chase camera's view of the ball.
// Bug it guards: the chevron sign boards of a Temple Run junction hung over the outer lane at 2.8-4.8 m, right where the
// chase camera rides (runner.js updateCamera: camera on the path ~8-12 m behind the ball, 4-8 m up, over the ball's side),
// so before some corners a big yellow "wall" covered the ball and the camera flew through it.
// For several seeds x lane counts, at every junction from 45 m before the corner to the end of the arc, rays from a grid
// of camera stations (distance behind, height, ball lane) to the ball and to the look-ahead point must not hit track meshes.
// Usage: node scripts/check-camera-clearance.mjs [seeds=6] [km=6]
import * as THREE from 'three';
const { Track, setLanes, LANE_W } = await import(process.env.TRACK_MODULE || '../src/runner/track.js');   // TRACK_MODULE: check another build (e.g. the pre-fix file)

const SEEDS = +(process.argv[2] || 6), KM = +(process.argv[3] || 6);
const rc = new THREE.Raycaster(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3();
const f = { pos: new THREE.Vector3(), tan: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() };
const W = (tr, s, u, h, out) => { tr.toWorld(s, u, 0, out); tr.frame(s, f); return out.addScaledVector(f.up, h); };

let fails = 0, juncs = 0, rays = 0;
for (const lanes of [3, 5]) {
  for (let seed = 1; seed <= SEEDS; seed++) {
    setLanes(lanes);
    const tr = new Track(null, { seed: seed * 7919 });
    tr.setLanes?.(lanes);
    tr.ensure(KM * 1000 + 300);
    const meshes = []; tr.group.traverse((o) => { if (o.isMesh) meshes.push(o); });
    tr.group.updateMatrixWorld(true);
    for (const J of tr._juncs) {
      juncs++;
      const n = tr.pieceAt(J.s)?.n || 3, L = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * LANE_W);   // the junction piece's own lanes
      for (let s = J.s - 45; s <= J.sEnd + 4; s += 0.5) {
        for (const lu of L) for (const r of [0.45, 1.05]) for (const back of [8, 11]) for (const up of [4, 5.5, 7.5]) {
          const camS = s - back - r * 2.9, camU = lu * 0.45;
          W(tr, camS, camU, up + r * 1.5, A);                        // camera
          W(tr, s, lu, r, B);                                         // ball centre
          W(tr, s + 13, lu * 0.5, 3.2, C);                            // look-ahead point
          for (const [to, cut] of [[B, r + 0.05], [C, 0.05]]) {
            D.subVectors(to, A); const len = D.length(); D.normalize();
            rc.set(A, D); rc.near = 0; rc.far = Math.max(0.01, len - cut); rays++;
            const h = rc.intersectObjects(meshes, false);
            if (h.length) {
              const ps = tr.pieceAt(s);
              if (ps && ps.kind !== 'junction') continue;           // only the junction's own dressing is checked here
              if (fails < 12) console.log(`FAIL seed ${seed * 7919} lanes ${lanes} corner ${J.s.toFixed(0)} dir ${J.dir} ball s ${s.toFixed(1)} u ${lu} r ${r} cam back ${back} up ${up} -> ${to === B ? 'ball' : 'look'} blocked by ${h[0].object.name} at ${h[0].distance.toFixed(2)} m`);
              fails++;
            }
          }
        }
      }
    }
    tr.dispose();
  }
}
setLanes(3);
console.log(`${juncs} junctions, ${rays} rays: ${fails ? fails + ' blocked' : 'clear'}`);
if (!juncs) { console.log('no junctions generated: check is not testing anything'); process.exit(1); }

// Set-piece frames (Rush chapters on): EKSPRES, HALKA, GÖKYÜZÜ, NEON stretches and every ring approach / exit. From the chase rig
// (runner.js updateCamera: ~10.5 m behind, ~5.4 m up, looking 13 m ahead), a 12 x 26 ray grid over a 390x844 frame: the share of the
// frame covered by track geometry closer than 6 m must stay <= 20% (nearfade.js nearCut dissolves steep faces there: they count by what is left).
const { ChapterPlan, chapterBiome } = await import('../src/runner/goals.js');
const { nearCut } = await import('../src/runner/nearfade.js');
const cam = new THREE.PerspectiveCamera(60, 390 / 844, 0.5, 400), nm = new THREE.Vector3(), cy = new THREE.Vector3(), nd = new THREE.Vector2();
const NC = nearCut(new THREE.MeshLambertMaterial()).__nc, sp = (s) => Math.min(26, 9 + s * 0.0045), BIX = new Map();
let frames = 0, worst = 0, setFails = 0, worstAt = '';
const WANT = ['ekspres', 'halka', 'gokyuzu', 'neon'];
for (let seed = 1; seed <= Math.min(SEEDS, 3); seed++) {
  const plan = new ChapterPlan(seed, 0, sp);
  const tr = new Track(null, { seed, chapterAt: (s) => plan.at(s), speedAt: sp, biomeIndexAt: (s) => { const b = chapterBiome(plan, s); if (!BIX.has(b)) BIX.set(b, BIX.size); return BIX.get(b); }, junctionOk: (s) => chapterBiome(plan, s) !== 'icecave' });
  for (let i = 0; i < 60 && tr.genEnd < 10000; i++) tr.ensure(10000);
  tr.group.updateMatrixWorld(true);
  const spans = [];
  for (const id of WANT) for (const c of plan.segs) if (c.id === id && !c.bonus) spans.push([c.s0 + 20, Math.min(c.s1, c.s0 + 260), id]);
  for (const p of tr.pieces) if (p.loop) { spans.push([p.loop.s0 - 40, p.loop.s0 - 26, 'loop in'], [p.loop.s1 + 12, p.loop.s1 + 40, 'loop out']); }
  for (const p of tr.pieces) if (p.kind === 'halfpipe' || p.kind === 'corkscrew') spans.push([p.s0 - 10, p.s1, p.kind]);
  for (const [a, b, what] of spans) for (let s = Math.max(30, a); s < Math.min(b, tr.genEnd - 40); s += 3) {
    if (tr.pieceAt(s)?.kind === 'tube') continue;      // (nearCut is off inside the tube: its walls are the view)
    const meshes = []; for (const p of tr.pieces) if (p.mesh && p.s1 > s - 30 && p.s0 < s + 30) meshes.push(p.mesh);
    W(tr, s - 10.5, 0, 5.4, A); W(tr, s + 13, 0, 3.2, C);
    cam.position.copy(A); cam.up.set(0, 1, 0); cam.lookAt(C); cam.updateMatrixWorld(); cy.setFromMatrixColumn(cam.matrixWorld, 1);
    let cover = 0, n = 0;
    for (let iy = 0; iy < 26; iy++) for (let ix = 0; ix < 12; ix++, n++) {
      nd.set(-1 + (ix + 0.5) / 6, -1 + (iy + 0.5) / 13); rc.setFromCamera(nd, cam); rc.near = 0; rc.far = NC.far; rays++;
      const h = rc.intersectObjects(meshes, false)[0];
      if (!h) continue;
      const dv = h.distance * rc.ray.direction.dot(cam.getWorldDirection(D));      // view depth
      nm.copy(h.face.normal).transformDirection(h.object.matrixWorld);
      const steep = Math.abs(nm.dot(cy)) < NC.steep;
      cover += steep ? Math.min(1, Math.max(0, (dv - NC.near) / (NC.far - NC.near))) : 1;
    }
    const k = cover / n; frames++;
    if (k > worst) { worst = k; worstAt = `seed ${seed} ${what} s ${s.toFixed(0)} (${tr.pieceAt(s)?.kind})`; }
    if (k > 0.2) { if (setFails < 8) console.log(`FAIL seed ${seed} ${what} s ${s.toFixed(0)} (${tr.pieceAt(s)?.kind}): ${(100 * k).toFixed(0)}% of the frame is track < ${NC.far} m from the lens`); setFails++; }
  }
  tr.dispose();
}
console.log(`set-piece frames ${frames}: worst near cover ${(100 * worst).toFixed(1)}% at ${worstAt}${setFails ? ', ' + setFails + ' over 20%' : ''}`);
if (frames < 50) { console.log('too few set-piece frames: check is not testing anything'); process.exit(1); }
process.exit(fails || setFails ? 1 : 0);
