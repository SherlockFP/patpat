// feast.js — THE WINTER FEAST in the lobby village (lazy): fireworks over the roofs, sky lanterns rising, the Yeti walking in with his
// letter, everyone jumping. Built from the village scene, one InstancedMesh + one Points; removed by stop().
import * as THREE from 'three';
import { floorY, streetX } from './villagebuild.js';
import { calmMotion } from './speedcues.js';

const SKY = 36, SPARKS = 40, BURSTS = 5;
const COLORS = [0xffd23a, 0xff5ca8, 0x3ad0ff, 0x7dff9a, 0xff8a3a];
const _m = new THREE.Matrix4(), _c = new THREE.Color();

export class Feast {
  constructor(village) {
    this.v = village;
    this.t = 0; this.k = 0; this.up = 0; this.back = 0; this.ox = 0;
    this.group = new THREE.Group();
    village.group.add(this.group);
    this.sky = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.36, 0.26, 0.66, 8), new THREE.MeshBasicMaterial({ color: 0xffb84a, fog: false }), SKY);
    this.sky.frustumCulled = false;
    const n = SPARKS * BURSTS;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.sparks = new THREE.Points(g, new THREE.PointsMaterial({ map: village.lamps?.glow.material.map || null, size: 1.7, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    this.sparks.frustumCulled = false;
    this.group.add(this.sky, this.sparks);
    const def = village.def('yeti');
    if (def?.geometry) {
      if (!def.geometry.boundingBox) def.geometry.computeBoundingBox();
      this.yeti = new THREE.Mesh(def.geometry, def.kit ? village.kitMat : village.mat);
      this.yetiK = 3.4 / Math.max(0.01, def.geometry.boundingBox.max.y);
      this.group.add(this.yeti);
    }
  }
  update(dt) {
    this.t += Math.min(dt, 0.1);
    const t = this.t, calm = calmMotion(), k = Math.min(1, t / 6);
    this.k = calm ? 1 : Math.min(1, t / 2);
    this.up = 1.6 * k; this.back = 2.5 * k; this.ox = calm ? 0 : Math.sin(t * 0.25) * 1.2 * k;
    if (this.v.life) this.v.life.cheerT = 1.2;   // (everyone jumps)
    for (let i = 0; i < SKY; i++) {
      const born = 2 + i * 0.35, a = Math.max(0, t - born) % 16, on = t > born ? 1 : 0;
      const x = ((i * 37) % 29) - 14 + Math.sin(t * 0.7 + i) * 0.6, d = 14 + ((i * 53) % 41);
      this.sky.setMatrixAt(i, _m.makeScale(on, on, on).setPosition(x, floorY(x, d) + 1 + a * 1.1, -d));
    }
    this.sky.instanceMatrix.needsUpdate = true;
    const p = this.sparks.geometry.attributes.position, col = this.sparks.geometry.attributes.color;
    for (let b = 0; b < BURSTS; b++) {
      const clock = t + b * 0.47, cyc = Math.floor(clock / 2.2), a = (clock % 2.2) / 2.2, seed = cyc * 7 + b * 13;
      const cx = ((seed * 31) % 25) - 12, cd = 34 + ((seed * 17) % 30), cy = 8 + ((seed * 11) % 6), r = (1 - (1 - a) ** 3) * 5, fade = t < 1 ? 0 : Math.max(0, 1 - a * 1.1);
      _c.setHex(COLORS[seed % COLORS.length]).multiplyScalar(fade);
      for (let i = 0; i < SPARKS; i++) {
        const j = b * SPARKS + i, th = i * 2.4, y = 1 - (2 * (i + 0.5)) / SPARKS, q = Math.sqrt(1 - y * y);
        p.setXYZ(j, cx + Math.cos(th) * q * r, cy + y * r - a * a * 2.5, -cd + Math.sin(th) * q * r);
        col.setXYZ(j, _c.r, _c.g, _c.b);
      }
    }
    p.needsUpdate = true; col.needsUpdate = true;
    if (this.yeti) {   // out of breath, down the street to the square
      const w = Math.min(1, t / 7), d = 40 - 25 * w, x = streetX(d) + 1.6 * w, s = this.yetiK;
      const hop = calm ? 0 : Math.abs(Math.sin(t * (w < 1 ? 7 : 3))) * (w < 1 ? 0.35 : 0.15);
      this.yeti.position.set(x, floorY(x, d) + hop, -d);
      this.yeti.rotation.set(0, Math.atan2(-x, d + 8), w < 1 ? Math.sin(t * 7) * 0.09 : 0);
      this.yeti.scale.set(s, s * (w < 1 ? 1 : 1 + Math.sin(t * 5) * 0.025), s);
    }
  }
  stop() {
    this.group.removeFromParent();
    this.sky.geometry.dispose(); this.sky.material.dispose(); this.sky.dispose();
    this.sparks.geometry.dispose(); this.sparks.material.dispose();
    if (this.v.show === this) this.v.show = null;
  }
}
