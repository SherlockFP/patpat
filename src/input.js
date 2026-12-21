// One-thumb relative drag steering (ÇIĞ) + swipe gestures (YETİ RUSH) + keyboard fallback for desktop testing.
//
// Swipe rules (runner):
//  * lane: one lane per gesture. 12 px of clearly horizontal travel (22 px on a diagonal) from the anchor fires it; the anchor then moves to the
//    finger. A second lane in the SAME direction needs another 150 px; reversing the finger by 18 px fires the opposite lane.
//  * jump / duck: a vertical flick measured over the last 120 ms of finger travel (so "touch, hesitate, flick" works and
//    "lane swipe, then up" works inside one touch). After every action the gesture re-anchors.
//  * endGesture(): the game says "this touch already did its job" (e.g. it was a junction turn): the rest of the touch is ignored.
//  * swipe on release: a quick short flick (REL_PX in under REL_MS) that never reached the live thresholds above still fires
//    once when the finger lifts. Longer drags can commit on release even after a pause.
const LANE_PX = 12;        // clearly sideways travel that fires a lane change (the ball answers in the same frame)
const LANE_DIAG_PX = 22;   // ... when the finger also moves up or down, or creeps (longer than LANE_MS: a resting thumb is no swipe)
const LANE_MS = 220;
const CLEAR = 1.7;         // 'clearly': this many times more along one axis than along the other
const SLOW_REL_PX = 28;    // a slow touch that sent no move events needs this much on release
const REL_PX = 16;         // a flick this long (> the 14 px tap slop) fires on release
const REL_MS = 200;        // ... when the whole touch lasted less than this
const TAP_PX = 14;         // leaving the tap area spends the tap, even if the finger returns
const LANE_MORE_PX = 150;  // extra travel for a second lane in the same direction
const LANE_BACK_PX = 18;   // reversing by this much fires the opposite lane
const FLICK_PX = 28;       // vertical travel inside FLICK_MS that fires jump / duck
const FLICK_CLEAR_PX = 16; // ... when it is clearly vertical
const FLICK_MS = 120;
const SLOW_V_PX = 52;      // a slow, mostly-vertical drag from the anchor still counts (no dead zone between lane and flick)
const RING = 10;

export class Input {
  constructor(el) {
    this.dx = 0;
    this.down = false;
    this.pointerId = null;
    this.lastX = 0;
    this.keys = { left: false, right: false };
    this.tapHandlers = [];
    this.jumpQueued = false;
    this.swipe = { x: 0, y: 0, t: 0 };   // touch-down point (tap / double-tap detection)
    this.laneQueued = 0;   // endless mode: discrete lane changes (Subway Surfers style)
    this.diveQueued = false;
    this.doubleTapQueued = false; // endless mode: activate the sled shield
    this.lastTapT = -Infinity;
    // gesture state (runner)
    this.ax = 0; this.ay = 0; this.at = 0;   // anchor: where the last action fired (or the touch-down point)
    this.hDir = 0;                   // direction of the last horizontal action in this touch (0 = none yet)
    this.extX = 0;                   // furthest finger x along hDir since the last action
    this.swallow = false;            // endGesture(): ignore the rest of this touch
    this.fired = false;              // this touch already fired a lane / jump / duck (no release-flick on top)
    this.ring = new Float64Array(RING * 3);   // last pointer samples: t, x, y
    this.ringN = 0; this.ringI = 0;

    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      // A second finger (two-thumb players overlap by a few ms) takes over: the newest touch is the one that steers.
      if (this.down) this.lastTapT = -Infinity;
      this.pointerId = e.pointerId;
      this.down = true;
      this.lastX = e.clientX;
      const now = performance.now();
      this.swipe.x = e.clientX; this.swipe.y = e.clientY; this.swipe.t = now;
      this.swallow = false;
      this.fired = false;
      this.tapPossible = true;
      this.vDir = 0;
      this.hDir = 0;
      this.anchor(e.clientX, e.clientY, now);
      try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.pointerId) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      const last = evs && evs.length ? evs[evs.length - 1] : e;
      const x = last.clientX, y = last.clientY;
      if (Math.abs(x - this.swipe.x) >= TAP_PX || Math.abs(y - this.swipe.y) >= TAP_PX) this.tapPossible = false;
      this.dx += x - this.lastX;
      this.lastX = x;
      if (this.swallow) return;
      const now = performance.now();
      this.pushSample(now, x, y);
      this.gesture(now, x, y);
    });
    const up = (e) => {
      if (e.pointerId !== this.pointerId) return;
      const spent = this.swallow || this.fired;      // this touch already did its job (a live swipe, or the game used it)
      this.pointerId = null;
      this.down = false;
      this.swallow = false;
      if (e.type !== 'pointerup') { this.lastTapT = -Infinity; return; }
      this.dx += e.clientX - this.lastX;     // ÇIĞ: on fast drags the last movement may arrive only on lift
      const sw = this.swipe, now = performance.now();
      const dx = e.clientX - sw.x, dy = e.clientY - sw.y, ax = Math.abs(dx), ay = Math.abs(dy);
      if (!spent) {
        // Tiny flicks need a clear direction. At 24 px use the dominant axis, as for live lane changes.
        const min = now - sw.t < REL_MS ? REL_PX : SLOW_REL_PX;
        const bias = Math.max(ax, ay) >= 24 ? 1 : 1.2;
        if (ax >= min && ax > ay * bias) this.fireLane(Math.sign(dx), e.clientX, e.clientY);
        else if (ay >= min && ay > ax * bias) this.fireVertical(dy < 0, e.clientX, e.clientY);
      }
      // A tap = short press with little travel; two taps within 300 ms = double-tap.
      const tap = !spent && this.tapPossible && now - sw.t < 220 && ax < TAP_PX && ay < TAP_PX;
      if (tap && now - this.lastTapT < 300) { this.doubleTapQueued = true; this.lastTapT = -Infinity; }
      else this.lastTapT = tap ? now : -Infinity;
      for (const h of this.tapHandlers) h(e);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
    el.addEventListener('contextmenu', (e) => e.preventDefault());

    // Keep iOS pinch and rubber-banding off the game surface. Panels above it need native scrolling.
    for (const t of ['gesturestart', 'gesturechange', 'gestureend', 'touchmove']) {
      el.addEventListener(t, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    }

    window.addEventListener('keydown', (e) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.keys.left = true;
        this.laneQueued = Math.max(-2, this.laneQueued - 1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = true;
        this.laneQueued = Math.min(2, this.laneQueued + 1);
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') this.jumpQueued = true;
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') this.diveQueued = true;
    });
    // Losing focus mid-press must not leave a key "held".
    window.addEventListener('blur', () => this.clear());
    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.keys.right = false;
    });
  }

  onRelease(fn) { this.tapHandlers.push(fn); }

  anchor(x, y, now = performance.now()) {
    this.ax = x; this.ay = y; this.extX = x; this.at = now;
    // Include the anchor so a lane-to-jump flick works even if the browser sends only one more move.
    this.ringN = 0; this.ringI = 0;
    this.pushSample(now, x, y);
  }

  pushSample(t, x, y) {
    const i = this.ringI, r = this.ring;
    r[i * 3] = t; r[i * 3 + 1] = x; r[i * 3 + 2] = y;
    this.ringI = (i + 1) % RING;
    if (this.ringN < RING) this.ringN++;
  }

  fireLane(d, x, y) {
    this.laneQueued = Math.max(-2, Math.min(2, this.laneQueued + d));
    this.vDir = 0;
    this.hDir = d;
    this.fired = true;
    this.anchor(x, y);
  }

  fireVertical(up, x, y) {
    // A long swipe must not spend an air jump or drop bait as a second down swipe.
    const dir = up ? -1 : 1;
    if (dir !== this.vDir) {
      if (up) this.jumpQueued = true; else this.diveQueued = true;
      this.vDir = dir;
    }
    this.fired = true;
    this.anchor(x, y);
  }

  // Classify the finger's travel: lanes by distance from the anchor, jump/duck by speed over the last 120 ms.
  gesture(now, x, y) {
    // ---- vertical flick over the last FLICK_MS ----
    const r = this.ring, n = this.ringN;
    if (n >= 2) {
      let k = (this.ringI - 1 + RING) % RING;       // newest sample
      const t1 = r[k * 3], x1 = r[k * 3 + 1], y1 = r[k * 3 + 2];
      let x0 = x1, y0 = y1;
      for (let j = 1; j < n; j++) {
        k = (k - 1 + RING) % RING;
        if (t1 - r[k * 3] > FLICK_MS) break;
        x0 = r[k * 3 + 1]; y0 = r[k * 3 + 2];
      }
      const dy = y1 - y0, dxs = x1 - x0;
      if (Math.abs(dy) > (Math.abs(dy) > Math.abs(dxs) * CLEAR ? FLICK_CLEAR_PX : FLICK_PX) && Math.abs(dy) > Math.abs(dxs) * 1.1) {
        this.fireVertical(dy < 0, x, y);
        return;
      }
    }
    // ---- lanes ----
    const lx = x - this.ax, ly = y - this.ay;
    const d = this.hDir;
    // a slow vertical drag from the anchor still jumps / ducks (a diagonal swipe never falls into a dead zone)
    if (Math.abs(ly) >= SLOW_V_PX && Math.abs(ly) > Math.abs(lx) * 1.25) { this.fireVertical(ly < 0, x, y); return; }
    if (d === 0) {
      if (Math.abs(lx) >= (Math.abs(lx) >= Math.abs(ly) * CLEAR && now - this.at < LANE_MS ? LANE_PX : LANE_DIAG_PX) && Math.abs(lx) >= Math.abs(ly)) this.fireLane(Math.sign(lx), x, y);
      return;
    }
    if ((x - this.extX) * d > 0) this.extX = x;                   // track the furthest point in the current direction
    if ((this.extX - x) * d >= LANE_BACK_PX) { this.fireLane(-d, x, y); return; }           // reversed: opposite lane
    if (lx * d >= LANE_MORE_PX && Math.abs(lx) >= Math.abs(ly)) this.fireLane(d, x, y);    // a long drag: one more lane
  }

  /** The game consumed this touch (e.g. as a junction turn): ignore the rest of it and drop pending lane steps. */
  endGesture() {
    this.swallow = true;
    this.laneQueued = 0;
    this.hDir = 0;
  }

  /** Forget every queued action (start / revive / countdown). */
  clear() {
    this.pointerId = null; this.down = false; this.swallow = false;
    this.keys.left = this.keys.right = false; this.lastTapT = -Infinity;
    this.dx = 0; this.laneQueued = 0; this.jumpQueued = false; this.diveQueued = false; this.doubleTapQueued = false;
  }

  consumeDx() {
    const v = this.dx;
    this.dx = 0;
    return v;
  }

  consumeJump() {
    const j = this.jumpQueued;
    this.jumpQueued = false;
    return j;
  }

  consumeLane() {
    const l = this.laneQueued;
    this.laneQueued = 0;
    return l;
  }

  consumeDoubleTap() {
    const d = this.doubleTapQueued;
    this.doubleTapQueued = false;
    return d;
  }

  consumeDive() {
    const d = this.diveQueued;
    this.diveQueued = false;
    return d;
  }

  keyAxis() {
    return (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
  }
}
