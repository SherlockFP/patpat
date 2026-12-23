// ONE VOICE AT A TIME (YETİ RUSH): every centre text of a run asks here first. One shows; an important one may wait a moment; the rest is skipped.
// prio 1 flavour, 2 information, 3 a moment (chapter, set, reward), 4 act now (cuts whatever shows).
const REST = [0, 2.6, 1.4, 0.35, 0];      // quiet seconds owed after the last message before one of this prio may follow

export class Voice {
  constructor(hush = () => {}, busy = () => false) { this.hush = hush; this.busy = busy; this.reset(); }
  reset() { this.t = 0; this.end = -9; this.p = 0; this.q = []; }
  /** show() now, or keep it for `ttl` s, or drop it. Returns true when shown at once. */
  say(prio, sec, show, ttl = prio >= 3 ? 5 : 0) {
    if (prio >= 4 && this.t < this.end) this.hush();
    else if (prio < 4 && (this.t < this.end + REST[prio] || this.busy())) {
      if (ttl) { this.q.push({ prio, sec, show, until: this.t + ttl }); this.q.sort((a, b) => b.prio - a.prio); this.q.length = Math.min(this.q.length, 2); }
      return false;
    }
    this.end = this.t + sec; this.p = prio; show();
    return true;
  }
  /** something else owns the screen (fork signs): silence for `sec` */
  hold(sec) { this.hush(); this.q.length = 0; this.end = this.t + sec; this.p = 4; }
  tick(dt) {
    this.t += dt;
    const q = this.q;
    while (q.length && q[0].until < this.t) q.shift();
    if (q.length && this.t >= this.end + REST[q[0].prio] && !this.busy()) { const m = q.shift(); this.end = this.t + m.sec; this.p = m.prio; m.show(); }
  }
}

/** the runner's view of ui.js: the same object, with its centre texts routed through the voice. Menus and main.js keep the real one. */
export function voiceUi(ui, voice) {
  if (!ui) return ui;
  const has = (k) => typeof ui[k] === 'function';
  const route = {
    // (+N, x2 and friends repeat the score / multiplier chips; info floats are never needed)
    float: (text, x, y, cls) => { if ((cls === 'big' || cls === 'bad') && !/^[+x×]\s?\d/.test(text)) voice.say(cls === 'bad' ? 4 : 2, 1.1, () => ui.float(text, x, y, cls), cls === 'bad' ? 1 : 0); },
    banner: (text, level, ms) => { if (/^\d+$/.test(text)) return ui.banner(text, level, ms); voice.say(3, (ms || 1400) / 1000, () => ui.banner(text, level, ms), ms ? 0 : 5); },
    toastSoft: (text, o = {}) => voice.say(o.prio >= 3 ? (o.drop ? 4 : 3) : o.drop || o.prio === 2 ? 2 : 1, o.long ? 3 : 2.2, () => ui.toastSoft(text, o), o.info ? 8 : o.drop ? 3 : o.prio >= 2 ? 6 : 0),
    // the GOAL card opens a run; later the goal pill says it. 'lm' (chapter end) is merged into the next chapter's line.
    runnerCard: (label, text, kind, ms, sub) => { if (kind === 'goal' && voice.t > 6) return; voice.say(kind === 'goal' ? 2 : 3, (ms || 1500) / 1000, () => ui.runnerCard(label, text, kind, ms, sub)); },
    runnerChapter: (line, n, bonus) => voice.say(3, 1.4, () => ui.runnerChapter(line, n, bonus)),
    runnerSection: (text) => voice.say(2, 1.6, () => ui.runnerSection(text), 2),
    runnerTicker: (text, gold) => { if (!text) return ui.runnerTicker(text, gold); voice.say(1, 1.35, () => ui.runnerTicker(text, gold)); },
    stompCombo: (n) => { if (!(n > 0)) return ui.stompCombo(n); voice.say(1, 0.95, () => ui.stompCombo(n)); },
  };
  return new Proxy(ui, {
    get: (t, k) => { if (k in route && has(k)) return route[k]; const v = t[k]; return typeof v === 'function' ? (...a) => t[k](...a) : v; },
    set: (t, k, v) => { t[k] = v; return true; },
  });
}
