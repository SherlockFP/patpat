// gallery.js: ?debug&hq&gallery=town : every model of a kit (assets.js) in the game's own renderer, material and lights, one tile each.
//   &light=<n>          the ÇIĞ sky of DAĞ n; or a theme id from scenery.js THEMES (day, sunset, night ...; default day)
//   &light=rush:<biome> a YETİ RUSH biome from runner/biomes.js (rush:snow ...), with that mode's colour grade
//   &only=key,key       a few models, larger
import * as THREE from 'three';
import { kitMaterial, loadKit } from './assets.js';
import { THEMES, themeForLevel } from './scenery.js';
import { patchMaterial, setLookActive } from './shaders.js';

export async function showGallery(params, renderer) {
  const defs = Object.values(await loadKit(params.get('gallery'))), only = params.get('only')?.split(','), light = params.get('light') || 'day';
  const list = only ? defs.filter((d) => only.includes(d.name)) : defs;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 2000);
  let hemi, sun, dir, sky, snow;
  if (light.startsWith('rush:')) {
    const b = (await import('./runner/biomes.js')).BIOMES.find((x) => x.id === light.slice(5));
    const c = Math.cos(b.sun.el);
    hemi = [b.hemi.sky, b.hemi.ground, b.hemi.intensity]; sun = [b.sun.color, b.sun.intensity]; dir = [Math.sin(b.sun.az) * c, Math.sin(b.sun.el), -Math.cos(b.sun.az) * c]; sky = b.fog.color; snow = b.ground[0];
    setLookActive(true);
  } else {
    const t = +light ? themeForLevel(+light) : THEMES.find((x) => x.id === light);
    hemi = [t.hemiSky, t.hemiGround, t.hemiIntensity]; sun = [t.sunColor, t.sunIntensity]; dir = t.sunDir; sky = t.fog; snow = 0xe2ecf8;   // (world.js cBank)
    setLookActive(false);
  }
  const L = new THREE.DirectionalLight(...sun);
  L.position.set(...dir);
  scene.add(new THREE.HemisphereLight(...hemi), L);
  scene.background = new THREE.Color(sky);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), patchMaterial(new THREE.MeshLambertMaterial({ color: snow }), { snow: true }));
  scene.add(ground);
  const mat = kitMaterial();
  const yetiMat = patchMaterial(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: new THREE.Color(2, 1.95, 2) }));   // (the skin tint, cosmetics.js)

  for (const e of document.body.children) if (!e.contains(renderer.domElement)) e.style.display = 'none';
  for (const e of renderer.domElement.parentElement.children) if (e !== renderer.domElement) e.style.display = 'none';
  const labels = document.body.appendChild(document.createElement('div')), W = innerWidth, H = innerHeight;
  const cols = Math.ceil(Math.sqrt(list.length * W / H)), w = W / cols, h = H / Math.ceil(list.length / cols);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  renderer.setScissorTest(true);
  const dirV = new THREE.Vector3(-0.55, 0.5, 1).normalize(), c = new THREE.Vector3();
  let tris = 0;
  list.forEach((d, i) => {
    const o = new THREE.Group();
    if (d.scene) { o.add(d.scene); d.scene.traverse((m) => { if (m.isMesh) m.material = yetiMat; }); }
    else {
      o.add(new THREE.Mesh(d.geometry, mat));
      if (d.spin) { const s = new THREE.Mesh(d.spin, mat); s.position.set(...d.hub); s.rotation.z = 0.3; o.add(s); }
    }
    scene.add(o);
    const b = d.bbox, x = (i % cols) * w, y = H - ((i / cols | 0) + 1) * h;
    c.set((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2);
    ground.scale.setScalar(d.radius * 6);
    cam.position.copy(c).addScaledVector(dirV, d.radius * 1.02 / Math.sin(cam.fov * Math.PI / 360) / Math.min(1, cam.aspect));
    cam.lookAt(c);
    renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h);
    renderer.render(scene, cam);
    tris += renderer.info.render.triangles;
    scene.remove(o);
    const t = labels.appendChild(document.createElement('div'));
    t.style.cssText = `position:fixed;left:${x}px;top:${(i / cols | 0) * h}px;width:${w}px;text-align:center;font:600 11px sans-serif;color:#17345c`;
    t.textContent = `${d.name} ${d.height.toFixed(1)}m`;
  });
  window.gallery = { models: list.length, tris };
}
