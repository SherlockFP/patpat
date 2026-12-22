// RUSH WORLDS, the runner's half (worlds.js builds the road): the awning bounce, the mirror twin, the pipe notes, the burrow and the visitor's
// payouts, and the one surprise every run brings. install() is called once by runner.js.
import * as THREE from 'three';
import { t } from '../i18n.js';

/** one per run, in turn (the run counter walks it, so two runs in a row never bring the same): [kit model | null = a flake shower, its line] */
export const SURPRISES = [
  ['moose', 'NADİR ZİYARETÇİ: GEYİK!'], [null, 'ALTIN YAĞMURU!'], ['golem', 'NADİR ZİYARETÇİ: KAR DEVİ!'], ['balloon_teal', 'HEDİYE BALONU!'], ['villager_grandma', 'NİNEDEN HEDİYE!'],
  [null, 'KAR TANESİ FIRTINASI!'], ['snowplough', 'KAR KÜREME ARACI!'], ['villager_mail', 'POSTACI PAKET GETİRDİ!'], ['critter_arcticfox', 'NADİR ZİYARETÇİ: KUTUP TİLKİSİ!'],
];
const SEC_KEY = 'patpat.secSeen';
const secList = () => { try { return JSON.parse(localStorage.getItem(SEC_KEY) || '[]') || []; } catch (e) { return []; } };
const _v = new THREE.Vector3();
// the twin leads: abreast of the ball it would be off a phone screen (half width there is ~2 m, the twin 3.5 m to the side)
const TWIN_LEAD = 11;

export function install(Runner, { RCFG }) {
  Object.assign(Runner.prototype, {
    worldStart() {
      const level = this.level, mine = !level && !this.daily && !this.tut;
      this._noteN = 0; this._noteT = -9; this._chimeT = -9;
      if (this.twin) { this.twin.off = 0; this.twin.mesh.visible = false; }
      if (mine) { const seen = secList(); this.track.freshSec = (k) => !seen.includes(k); }
      let n = 0; try { n = this.ctx.save.rushRuns?.() | 0; } catch (e) { n = 0; }
      // (not the first run: it has enough to teach. A daily brings everyone the same one)
      this._sur = !level && !this.tut && (this.daily || n > 0) ? SURPRISES[(this.daily ? this.seed >>> 3 : n) % SURPRISES.length] : null;
      this._surS = 170 + (this.seed % 120);
    },

    markSection(k) {
      const a = secList();
      if (!k || a.includes(k)) return;
      a.push(k);
      try { localStorage.setItem(SEC_KEY, JSON.stringify(a)); } catch (e) { /* storage may be blocked */ }
    },

    worldTick() {
      const P = this._sur, b = this.b;
      if (!P || b.s < this._surS || this.state !== 'play' || this.boss || this.jnOpen || this.countT > 0 || this.bannerT > 0 || this.time < (this._slotT || 0) || this.chap?.fork) return;      // (waits its turn: a second centre call-out would be dropped or overlap)
      this._sur = null;
      this.obstacles.surprise(P[0], b.s + Math.max(30, b.vs * 2.2));
      this.queueBanner(t(P[1]), 4, 1.2);
      this.ctx.audio.star?.(1); this.ctx.platform.haptic('light');
    },

    // TENTE: aim the flight at the next canopy (e.x = its s), whatever the speed or the height of the touch
    awningBounce(e) {
      const b = this.b, G = RCFG.gravity, n = e.value;
      let vy = 10.5;
      if (e.x > b.s + 6) { const T = (e.x - 1.5 - b.s) / Math.max(8, b.vs); vy = Math.min(17, Math.max(8, (e.power - b.h + 0.5 * G * T * T) / T)); }
      this.jump(vy, true);
      this._awnN = n === 1 ? 1 : (this._awnN || 0) + 1;
      this.kick += 1 + n; this.score += 60 * n * this.mult; this.addFlow(1.5);
      this.ctx.audio.star?.(n - 1); this.ctx.platform.haptic(n > 2 ? 'success' : 'light');      // the sound moment: each bounce of a row sings a step higher
      if (n === 3 && this._awnN === 3) {
        this.coins += 10; this.score += 500 * this.mult; this.ctx.audio.milestone?.(3);
        this.float('ÜÇLÜ SEKME!', 'big'); this.burst(18, 0xffc22e, 5);
      }
    },

    worldPickup(e) {
      const { audio, platform } = this.ctx;
      if (e.kind === 'note') {      // BUZ ORGU: every row passed sounds the next note of the scale; three in a row make a chord
        this._noteN = this.time - this._noteT < 2.2 ? this._noteN + 1 : 1; this._noteT = this.time;
        audio.pickupStreak?.(this._noteN);
        this.score += 40 * this.mult;
        if (this._noteN % 3 === 0) { this.coins += 8; this.score += 400 * this.mult; audio.star?.(2); this.float('AKOR!', 'big'); this.burst(16, 0x7ff4ff, 5); }
      } else if (e.kind === 'burrow') {
        this.coins += 25; this.score += 800 * this.mult; this.addFlow(5); audio.milestone?.(3); platform.haptic('success');
        this.float('KESTİRME!', 'big'); this.burst(20, 0xffc878, 6); this.fovPunch(4);
      } else if (e.kind === 'visit') {
        this.coins += 60; this.score += 500 * this.mult; audio.star?.(2); platform.haptic('success');
        this.float('HEDİYE! +60 ❄️', 'big'); this.burst(24, 0xffd23a, 6);
      }
    },

    // AYNA GÖLÜ: the reflection rolls at -u and eats for you; a hazard bursts only the twin, for 5 s
    twinTick(dt) {
      const b = this.b, c = this.chap;
      const on = this.state === 'play' && (c ? !!c.def.mirror && !c.bonus && b.s > c.s0 + 15 : !!this.level?.rule?.mirror && b.s > 60);
      let W = this.twin;
      if (!on) { if (W) W.mesh.visible = false; return; }
      if (!W) {
        const mesh = new THREE.Mesh(this.ctx.ball.snow.geometry, new THREE.MeshLambertMaterial({ color: 0x58b8ff, emissive: 0x1c5aa8 }));
        // two eyes: at 13 m a plain blue ball read as a pickup, not as you
        const eg = new THREE.SphereGeometry(0.16, 8, 6), em = new THREE.MeshBasicMaterial({ color: 0x102040 });
        for (const sx of [-0.34, 0.34]) { const eye = new THREE.Mesh(eg, em); eye.position.set(sx, 0.2, 0.92); mesh.add(eye); }
        mesh.frustumCulled = false; mesh.name = 'twin';
        this.ctx.scene.add(mesh);
        W = this.twin = { mesh, off: 0, events: [], ball: { id: 'twin', s: 0, u: 0, h: 0, r: 0, vs: 0, size: 1 } };
      }
      if (W.off > 0) { W.off -= dt; W.mesh.visible = false; return; }
      const cb = W.ball;
      cb.s = b.s + TWIN_LEAD; cb.u = -b.u; cb.h = b.h; cb.r = b.r; cb.vs = b.vs; cb.size = b.size; cb.duck = b.duck;
      W.events.length = 0;
      if (Math.abs(b.u) > 0.8) this.obstacles.collide(cb, W.events);      // (in the middle lane there is no twin: it must not eat your own line ahead of you)
      for (const e of W.events) {
        if (e.type === 'hit' && !(this.sizeNow() >= (e.toughness ?? 5) + RCFG.smashMargin)) {
          const p = W.mesh.position;
          this.ctx.fx.burst(p.x, p.y, -p.z, 24, 0xbfe4ff, 6, 0.2, 5);
          W.off = 2.5; this.float('İKİZ PATLADI!', 'bad'); this.ctx.audio.crash(0.3);
          return;
        }
        if (e.type === 'pickup' && (e.kind === 'flake' || e.kind === 'snow')) {
          if (this.time - this._chimeT > 0.5 && Math.abs(b.u) > 0.8) { this._chimeT = this.time; this.ctx.audio.chime?.(); }      // the sound moment: the other side answers
          this.handle(e);
        }
      }
      this.track.toWorld(cb.s, -b.u, b.h + b.r * 0.96, _v);
      W.mesh.position.copy(_v);
      W.mesh.lookAt(this.ctx.camera.position);
      W.mesh.scale.setScalar(this.rShown * 1.3);
      W.mesh.visible = Math.abs(b.u) > 0.8;
    },

    disposeTwin() {
      const W = this.twin;
      if (!W) return;
      this.ctx.scene.remove(W.mesh); W.mesh.material.dispose(); const e = W.mesh.children[0]; e?.geometry.dispose(); e?.material.dispose(); this.twin = null;
    },
  });
}
