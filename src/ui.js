// ui.js — HUD, result screens and the soft (non-blocking) feedback layer.
//
// Contracts other packages call (always with ?. on their side):
//   buffAdd(id, icon, name, secs) · buffTick([{id,left,total}]) · buffRemove(id)
//   turnCue(dir:-1|0|1, urgency 0..1) · hunger(frac 0..1, warn) · stompCombo(n)
//   cigHud({tons, dist, tierName, frac, best}) · cigTier(name) · toastSoft(text)
// Everything lives at the top / bottom edge of the screen: the middle strip (the reaction zone) stays empty.
import { meta } from './meta.js';
import { t as tr, getLang, keyText } from './i18n.js';
import { save } from './save.js';
import { fxOf } from './cosmetics.js';
import { isScoreRecord } from './runner/ladder.js';
import { MEDALS, TIER_AT, MAX_TIER, tierInfo, leagueIdx, PB_NAME, PB_ICON } from './runner/ladder.js';
import { platform } from './platform.js';
import { setIcon, uiImg, uiSvgHtml } from './uiicons.js';
import { LADDER } from './config.js';
import { SKINS } from './skins.js';
import { lanternLine } from './lanternui.js';

const $ = (id) => document.getElementById(id);

const EN = getLang() === 'en';   // the language is fixed per page load (setLang reloads)
const NF = new Intl.NumberFormat(EN ? 'en-US' : 'tr-TR');
const DEC = EN ? '.' : ',';
export const fmtN = (n) => NF.format(Math.max(0, Math.round(Number.isFinite(n) ? n : 0)));
export function fmtTons(t) {
  const kg = Math.round(t * 1000);
  if (kg < 1000) return `${kg} kg`;
  const t1 = Math.round(t * 10) / 10;
  if (t1 < 10) return `${t1.toFixed(1).replace('.', DEC)} ton`;
  return `${NF.format(Math.round(t))} ton`;
}
const clamp01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0);

// ---- pure helpers (checked by scripts/check-ui-math.mjs) ----
export const MILESTONE_STEP = 500;
const MS_TAGS = ['GÜZEL!', 'HARİKA!', 'SÜPER!', 'MUHTEŞEM!', 'EFSANE!'];
// highest unseen milestone index once `dist` passes it (1 = 500 m, 2 = 1000 m ...), else 0. `last` = index already celebrated.
export const milestoneIdx = (dist, last) => { const k = Math.floor(Math.max(0, Number(dist) || 0) / MILESTONE_STEP); return k > last ? k : 0; };
export const milestoneText = (k) => { const m = k * MILESTONE_STEP; return m % 1000 ? `${fmtN(m)} m` : `${fmtN(m / 1000)} km`; };
export const milestoneTag = (k) => MS_TAGS[Math.max(0, Math.min(MS_TAGS.length - 1, k - 1))];
// XP bar endpoints from the run start (`pre`) to now; a level-up restarts the bar at 0. pre/now = { level, frac }.
export function xpBar(pre, now) {
  const up = now.level > pre.level;
  const from = up ? 0 : clamp01(pre.frac);
  return { from, to: Math.max(from, clamp01(now.frac)), up };
}
// Season bar toward the next tier. needs = ascending token thresholds; pre/tok = tokens at run start / now.
export function seasonBar(pre, tok, needs) {
  pre = Math.min(pre, tok);
  let lo = 0, hi = 0, preLo = 0;
  for (const n of needs) { if (n <= tok) lo = n; else { hi = n; break; } }
  if (!hi) return { from: 1, to: 1, up: false, left: 0, hi: 0, done: true };
  for (const n of needs) if (n <= pre) preLo = n;
  const up = preLo < lo, span = hi - lo;
  const from = up ? 0 : clamp01((pre - lo) / span);
  return { from, to: Math.max(from, clamp01((tok - lo) / span)), up, left: hi - tok, hi, done: false };
}
// Which records did a run break? dist: farthest ever; score: most points ever (a first-ever score is not a "record").
export const recKind = (isDist, score, prevScore) => ({ dist: !!isDist, score: prevScore > 0 && score > prevScore });
export const recTitle = (k) => (k.dist && k.score ? '★ ÇİFT REKOR! ★' : k.dist ? 'YENİ REKOR!' : k.score ? 'YENİ SKOR REKORU!' : '');

// Rush result read-out (Turkish strings, the caller translates): ONE signed gap to the best + ONE next goal. p = the runner payload,
// prevBest = score record at the START of the run. deltaBest / nextGoal / nextGoalText / isRecord may be missing.
export function runnerResultLines(p, prevBest) {
  const score = Number(p.score) || 0, pb = prevBest > 0 ? prevBest : 0;
  const rec = p.isRecord !== undefined ? !!p.isRecord : isScoreRecord(score, pb);
  const ngt = p.nextGoalText || '', ngk = p.nextGoal && p.nextGoal.k;
  if (rec) {
    const dB = p.deltaBest > 0 ? p.deltaBest : score - pb;   // (an explicit isRecord without a deltaBest: the gap is the whole score, the line is never missing)
    return { rec, delta: dB > 0 ? '+' + fmtN(dB) : '', goal: ngk === 'next' ? ngt : '' };
  }
  if (pb > 0 && score <= pb) return { rec, delta: ngk === 'rec' && ngt ? ngt : 'EN İYİYE ' + fmtN(Math.max(1, pb - score + 1)) + ' PUAN', goal: 'EN İYİ ' + fmtN(pb) };
  return { rec, delta: '', goal: ngt };
}
const UP = (x) => String(x || '').toLocaleUpperCase(EN ? 'en-US' : 'tr-TR');   // the active language decides the dotted/dotless i
// ONE nearest-goal line (Rush result): n = prog.near { k, gap, ... }; the number part is passed so the result can count it down.
export function nearLine(n, gap = n && n.gap) {
  if (!n) return '';
  const g = fmtN(gap);
  if (n.k === 'rival') return `#${n.place} ${n.name} · ${g} puan`;
  if (n.k === 'medal') return `${MEDALS[n.medal].name[0] + MEDALS[n.medal].name.slice(1).toLocaleLowerCase('tr-TR')} madalyaya ${g}`;
  if (n.k === 'rec') return 'EN İYİYE ' + g + ' PUAN';
  const ti = tierInfo(n.tier);
  return `▲ ${ti.name} ${ti.label.slice(ti.name.length + 1)} · ${g} kaldı`;
}
// the 3 pips of a league: fill of each step toward `best`
// 'Buz II' -> the active language's league name + step
export const lgName = (ti) => tr(ti.name) + ' ' + ti.label.slice(ti.name.length + 1);
function ladPips(best, tier) {
  const b = Math.max(0, leagueIdx(Math.max(1, tier))) * 3;
  let h = '';
  for (let j = 1; j <= 3; j++) {
    const lo = b + j - 2 >= 0 ? TIER_AT[b + j - 2] : 0, hi = TIER_AT[b + j - 1];
    h += `<i style="--f:${Math.round(clamp01((best - lo) / (hi - lo)) * 100)}%"></i>`;
  }
  return h;
}

// Respect the OS "reduce motion" setting (JS-driven pops; style.css handles the CSS animations).
const _mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
export const reduceMotion = () => !!(_mq && _mq.matches);
// Small GPU-only scale pulse (transform only). Event-driven and rate-limited by the callers, never per frame.
function pop(el, k = 1.1, ms = 150) {
  if (!el || !el.animate || reduceMotion()) return;
  try { el.animate([{ transform: 'scale(1)' }, { transform: `scale(${k})`, offset: 0.35 }, { transform: 'scale(1)' }], { duration: ms, easing: 'ease-out' }); } catch { /* optional */ }
}
// Tiny sound hooks (main.js exposes the audio engine as window.__cigSfx); every one is optional and rate-limited inside audio.js.
function snd(name, a) {
  try { const s = typeof window !== 'undefined' ? window.__cigSfx : null; if (s && s[name]) s[name](a); } catch { /* audio is optional */ }
}

// The boot splash (index.html) goes away as soon as any real screen shows.
export function hideBoot() {
  const b = typeof document !== 'undefined' ? document.getElementById('boot') : null;
  if (!b) return;
  b.classList.add('out');
  setTimeout(() => b.remove(), 300);
}

// What killed you -> headline + one short tip. Used by the result screen (and exported for the runner / menus).
const DEATH = {
  wall: { icon: '🚧', title: 'DÖNEMEDİN!', tip: 'Kavşakta okun gösterdiği yöne kaydır.' },
  turn: { icon: '🚧', title: 'DÖNEMEDİN!', tip: 'Kavşakta okun gösterdiği yöne kaydır.' },
  turnFall: { icon: '🕳️', title: 'DÜŞTÜN!', tip: 'Kavşağı geç kaçırdın. Okları erken takip et.' },
  melt: { icon: '💧', title: 'ERİDİN!', tip: 'Kar yığınlarını ve kar izlerini topla, boyunu koru.' },
  yeti: { icon: '👹', title: 'YETİ YAKALADI!', tip: 'Üst üste çarpma. Yeti ensende bekliyor.' },
  explode: { icon: '💥', title: 'PATLADIN!', tip: 'Küçülünce mavi kar topla, yeniden büyü.' },
  fall: { icon: '🕳️', title: 'DÜŞTÜN!', tip: 'Boşlukları zıplayarak geç.' },
  smash: { icon: '💢', title: 'ÇARPTIN!', tip: 'Büyük engellerin yanından dolan.' },
  finish: { icon: '🏁', title: 'BİTİŞ!', tip: '' },
};
const KILL_TIP = {
  rock: 'Küçük kayaya zıpla, büyük kayanın yanından dolan.',
  boulder: 'Gölgeye dikkat: yuvarlanan kaya şeridi kapatır.',
  overhead: 'Üstten geçen barın altından eğilerek geç.',
  laser: 'Lazerin altından eğilerek geç.',
  slidewall: 'Kayan duvarın açıklığına gir.',
  oncoming: 'Karşıdan gelen araca çarpma, şerit değiştir.',
  chaseRock: 'Kaya arkandan geliyor: durma, engellere tek zıpla.',
};
export function runnerDeathText(cause, killKind) {
  const d = DEATH[cause] || { icon: '❄️', title: 'OLMADI!', tip: '' };
  return { icon: d.icon, title: d.title, tip: (killKind && KILL_TIP[killKind]) || keyText(d.tip) };
}

// buff colours (ring); unknown ids get a stable hue
const BUFF_COL = { miknatis: '#ff7a7a', kar: '#9be7ff', kabuk: '#ffd23a', akis: '#7dff9a', altin: '#ffc21a', yay: '#c79bff', donma: '#bfe9ff', yetikov: '#ffa05a', dev: '#ff8ad0' };
function buffColor(id) {
  if (BUFF_COL[id]) return BUFF_COL[id];
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360;
  return `hsl(${h} 85% 62%)`;
}
// HUD writes only when the value changed (a same-value write still costs a mutation + the i18n observer pass)
const setTxt = (el, s) => { if (el && el._t !== s) { el._t = s; el.textContent = s; } };
const setTf = (el, v) => { if (el && el._tf !== v) { el._tf = v; el.style.transform = v; } };   // bars scale instead of resizing: no layout
// Rolling digits: one column per character whose digit strip moves on a CSS transform, so a per-frame score / metre change
// costs a style recalc, never a layout. The plain text sits in a display:none span (textContent, a11y and smoke read it).
function odo(el, s) {
  let o = el._odo;
  const shape = s.replace(/[0-9]/g, '0');
  if (!o || o.shape !== shape || el.firstChild !== o.t) {   // (a length / separator change, or someone else wrote the node)
    el.textContent = '';
    o = el._odo = { shape, t: document.createElement('span'), c: [] };
    o.t.className = 'odo-t'; el.appendChild(o.t);
    for (const ch of s) { const c = document.createElement('i'); c.className = ch >= '0' && ch <= '9' ? 'odo' : 'odo odo-s'; c.dataset.c = ch; el.appendChild(c); o.c.push(c); }
  }
  if (o.t.textContent !== s) o.t.textContent = s;
  for (let i = 0; i < s.length; i++) { const d = s.charCodeAt(i) - 48; if (d >= 0 && d <= 9 && o.c[i]._d !== d) { o.c[i]._d = d; o.c[i].style.setProperty('--d', d); } }
}
const fmtClock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// one line, at most `vw` of the screen (measured after the English swap): a long text gets smaller, it never wraps or clips
function fitLine(d, vw) {
  if (!d?.style) return;
  requestAnimationFrame(() => {
    d.style.fontSize = '';
    const max = window.innerWidth * vw, w = d.scrollWidth;
    if (w > max) d.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(d).fontSize) * max / w)}px`;
  });
}

export class UI {
  constructor() {
    this.el = {
      hud: $('hud'), level: $('hud-level'), prog: $('hud-prog'), dot: $('hud-dot'), tons: $('hud-tons'), combo: $('hud-combo'),
      floats: $('floats'), banner: $('banner'), hint: $('hint'),
      menu: $('menu'), menuLevel: $('menu-level'), menuStars: $('menu-stars'), daily: $('btn-daily'),
      result: $('result'), resTitle: $('res-title'), resStars: $('res-stars'), resPct: $('res-pct'), resTons: $('res-tons'), resSub: $('res-sub'), resBadge: $('res-badge'),
      next: $('btn-next'), retry: $('btn-retry'), menuBtn: $('btn-menu'), toast: $('toast'), pause: $('pause'), debug: $('debug'),
      sound: $('btn-sound'), haptic: $('btn-haptic'),
      coins: $('hud-coins'), vitals: $('hud-vitals'), pips: $('hud-pips'), grow: $('hud-grow'), powers: $('hud-powers'),
      yeti: $('hud-yeti'), yetiFill: $('hud-yetifill'), yetiLbl: $('hud-yeti-lbl'), goal: $('hud-goal'), goalFill: $('hud-goal-fill'), goalLbl: $('hud-goal-lbl'),
      flow: $('hud-flow'), flowFill: $('hud-flow-fill'), flowLbl: $('hud-flow-lbl'), record: $('hud-record'), resExtra: $('res-extra'), resCoins: $('res-coins'), menuBest: $('menu-best'), resLabel: document.querySelector('.res-label'),
      // v2
      buffs: $('buffs'), buffFly: $('buff-fly'), hunger: $('hunger'), hgFill: $('hg-fill'), hgIco: $('hg-ico'), turn: $('turn-cue'), stomp: $('stomp'),
      cigHud: $('cig-hud'), cgTn: $('cg-tn'), cgFill: $('cg-fill'), cgDist: $('cg-dist'), cgBest: $('cg-best'), cigBanner: $('cig-banner'), cbN: $('cb-n'),
      toastSoft: $('toast-soft'), tutor: $('tutor'), revive: $('revive-panel'), rvTitle: $('rv-title'), rvDist: $('rv-dist'), btnRevive: $('btn-revive'), btnReviveEnd: $('btn-revive-end'),
    };
    this.floatCount = 0;
    if (typeof document !== 'undefined' && document.head && !$('hc-css')) {
      const st = document.createElement('style'); st.id = 'hc-css';
      st.textContent = [
        '#hud.hc-new .mut-chip,#hud.hc-new .perk-ico{display:none!important}',
        // Rush HUD: the score is the hero (thick outline), the multiplier sits right beside it, the chips form one right-hand stack that fades after 2 s
        '#hud.rush.rush.rush .hud-tons{font-size:34px;line-height:1;top:calc(var(--sat) + 13px);left:58px;right:auto;text-align:left;-webkit-text-stroke:6px var(--ink);paint-order:stroke fill;transform-origin:left center}',
        '#hud.rush.rush.rush .hud-coins{top:calc(var(--sat) + 8px);right:8px}',   // right column: flakes + metres (the top HUD layout is the block at the end of style.css; smoke asserts the boxes do not touch)
        '#hud.rush.rush.rush .buffs{top:calc(var(--sat) + 60px)}',
        '#hud.rush.rush.rush .perk-ico{top:calc(var(--sat) + 114px);right:8px}',
        '#rcol{top:calc(var(--sat) + 128px)!important}',
        '#hud.rush .hud-coins,#hud.rush .buffs,#hud.rush .perk-ico,#hud.rush .mut-chip{transition:opacity .5s}',
        '#hud.rush.chips-dim .buffs,#hud.rush.chips-dim .perk-ico,#hud.rush.chips-dim .mut-chip{opacity:.3}#hud.rush.chips-dim .hud-coins{opacity:.8}#hud.rush.rush.rush .hud-coins{font-size:17px}',
        // perk pick: opaque cards, readable text
        '.perk-pick .buff-card.perk-card{opacity:1!important;animation:none!important;background:#eef6ff;color:#10264a}',
        '.perk-pick .perk-card .bc-n{color:#10264a}.perk-pick .perk-card .bc-s{color:#2c4a78;font-weight:800}',
        // Rush result: score hero, signed gap + goal, TEKRAR first and biggest, revive smaller below it, one compact chip row
        '#result.rr #btn-retry{order:-3;font-size:34px;padding:18px 0}',
        '#result.rr #btn-next.revive{order:-2;font-size:21px;padding:9px 0;width:100%;background:linear-gradient(180deg,#7fd0ff,#2f7dff);text-shadow:0 2px 0 #1d55b8}',   // gem blue: it costs 💎 (orange is the coin colour)
        '#result.rr #btn-card{order:1;align-self:center;width:auto;font-size:14px;padding:5px 18px;border-width:2px;border-radius:14px;box-shadow:0 3px 0 var(--ink)}',
        '.res-extra .rx-up{display:block;width:100%;box-sizing:border-box;font-family:inherit;margin:0 auto 6px;padding:8px 12px;border-radius:12px;background:rgba(23,52,92,.85);border:2px solid #ffcf3a;color:#fff;font-weight:900;font-size:17px;text-align:center;cursor:pointer}',
        '.res-extra .rx-up.ok{background:linear-gradient(180deg,#ffd45a,#ff9a1a);color:#3a1c00;border-color:var(--ink)}',
        '.res-extra .rx-up .ru-b{height:9px;margin-top:6px;border-radius:4px;background:rgba(255,255,255,.25);overflow:hidden}.res-extra .rx-up .ru-b i{display:block;height:100%;background:linear-gradient(90deg,#ffe066,#ff9a3a)}',
        '.res-extra .rx-up.ok{animation:pwPulse 1s ease-in-out infinite}.res-extra .rx-up.ok .ru-b{background:rgba(58,28,0,.4)}.res-extra .rx-up.ok .ru-b i{background:#fff6c0}',
        '#result.rr .res-tons.dl,#result.rr .res-tons{font-size:22px}',
        '#result.runner.rr .res-top{margin-top:auto}#result.runner.rr .res-mid{margin:4px 0 auto}',      // score block + card are centred together (no hole between them)
        '#result.rr .res-sub{font-size:15px;color:#cfe6ff}',
        '#result.rr.rec .res-title{color:#ffe066}',
        '.res-extra .rx-row{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}',
        '.res-extra .rx-c{background:rgba(23,52,92,.7);border:2px solid var(--ink);border-radius:12px;padding:3px 9px;font-weight:900;font-size:15px;color:#fff;white-space:nowrap}',
        '.res-extra .rx-c.gold{color:var(--gold)}',
        '@media (max-height:640px){#result.rr #btn-retry{font-size:28px;padding:12px 0}#result.rr #btn-next.revive{font-size:17px;padding:6px 0}}',
      ].join('');
      document.head.appendChild(st);
    }
    try { meta.onStamp((d) => this.toastSoft(`Yeni damga: ${d.name}!`, { icon: d.icon })); } catch { /* ignore */ }
    this.lastTonsText = '';
    this.pulseT = 0;
    this.timers = [];
    this.buffMap = new Map();
    this.reviveFn = null;
    this._lastFloat = 0;
    this._banAt = 0; this._banLv = 0;
    this._tcDir = 0; this._tcU = -1; this._hgOn = false; this._hgQ = -1; this._hgHue = -1; this._hgWarn = false;
    this._stompAt = 0; this._cg = { kg: -1, tnRaw: null, fill: -1, dm: -1, bk: -1, nx: null };
    this._tsLast = ''; this._tsAt = 0;
    this._ms = 0; this._tkAt = 0; this._noTick = 0; this._pre = null; this._best = 0; this._bestD = 0; this._hc = null;
    this._tutorTap = null;
    // A revive button wired through the result payload (onRevive) must win over any generic btn-next handler.
    this.el.next?.addEventListener('click', (e) => {
      if (this.reviveFn) { e.stopImmediatePropagation(); e.stopPropagation(); const fn = this.reviveFn; snd('ui', 'confirm'); try { fn(); } catch { /* the runner decides; never break the button */ } }
    });
    this.el.tutor?.addEventListener('click', (e) => { e.stopPropagation(); const fn = this._tutorTap; this.runnerTutor(null); if (fn) fn(); });
  }

  on(id, fn) {
    $(id).addEventListener('click', (e) => { e.stopPropagation(); fn(e); });
  }

  showMenu({ level, stars, dailyNum, dailyBest, theme }) {
    hideBoot();
    this.clearTimers();
    this.el.menu.classList.remove('hidden');
    this.el.result.classList.add('hidden');
    this.el.pause.classList.add('hidden');
    this.el.hud.classList.add('hidden');
    this.resetHud();
    this.el.menuLevel.textContent = theme ? `DAĞ ${level} · ${UP(theme)}` : `DAĞ ${level}`;
    this.el.menuStars.innerHTML = [0, 1, 2].map((i) => `<span class="${i < stars ? '' : 'off'}">★</span>`).join('');
    this.el.daily.textContent = dailyBest ? `🏔️ GÜNÜN DAĞI #${dailyNum} · ${fmtTons(dailyBest)}` : `🏔️ GÜNÜN DAĞI #${dailyNum}`;
  }

  // Clears every v2 HUD widget (buffs, hunger, turn arrow, stomp text, ÇIĞ block, banners, tutor, revive).
  resetHud() {
    this._crushOn = false; this._cmBonus = '';
    this._sc = this._co = this._di = this._mu = null; this._rg = 0; // HUD number caches: the next frame rewrites everything
    this._prog = -1;
    this.lastVitals = '';
    this.el.hud.classList.remove('rush', 'hc-new', 'chips-dim');
    this.buffClear();
    this.turnCue(0);
    this.hungerHide();
    this.cigReset();
    this.runnerMom(0, false);
    this.el.stomp.classList.add('hidden');
    this.el.cigBanner.classList.remove('on'); this.el.cigBanner.classList.add('hidden');
    this.el.buffFly.innerHTML = '';
    this._annReset();
    this.el.toastSoft.innerHTML = '';
    this._pillHome();
    clearTimeout(this._mutT); this._mutChip?.classList.add('hidden');      // (the weekly chip ends its fade at .35: never let it outlive the run)
    this.runnerTutor(null);
    this.hideRunnerRevive();
    this.el.banner.innerHTML = '';
    this.el.banner.classList.remove('runner');
    this.reviveFn = null;
  }

  // ---------- endless mode (YETİ RUSH) ----------
  runnerHud(on, biomeName) {
    this.runnerCoach(null);
    hideBoot();
    this.el.menu.classList.add('hidden');
    this.el.result.classList.add('hidden');
    this.el.result.classList.toggle('runner', on);
    this.el.hud.classList.toggle('hidden', !on);
    if (on) this._chipsTouch(); else clearTimeout(this._chipT);
    this.el.hud.classList.remove('cig-endless');
    this.el.coins.classList.toggle('hidden', !on);
    this.el.vitals.classList.toggle('hidden', !on);
    this.el.yeti.classList.toggle('hidden', !on);
    this.el.flow.classList.toggle('hidden', !on);
    this.resetHud();
    this.el.hud.classList.toggle('rush', on);
    this.el.hud.classList.toggle('hc-new', on && this._firstRuns());
    if (!on) this.runnerDanger(0, 0, 0);
    this.runnerGoal(null); // the runner switches it on once it knows the next goal (endless only)
    if (this.el.chapBar) this.el.chapBar.hidden = true;
    this._chK = -1;
    this.runnerSurge(false);
    this.el.record.classList.toggle('hidden', !on);
    this.lastFlow = this.lastRec = null;
    this.lastVitals = '';
    if (!on) return;
    this.el.banner.classList.add('runner');
    this._annReset();
    this.el.level.textContent = UP(biomeName || '');
    this.el.floats.innerHTML = '';
    this.floatCount = 0;
    this._annReset();
    this.comboReset();
    this.scoreReset();
    this._ms = 0;
    this._pre = this._progSnap();   // XP / season at run start: the result screen animates its bars from here
    // the swipe hint only teaches brand-new players
    let runs = 0;
    try { runs = meta.stats().runs || 0; } catch { runs = 0; }
    this.hint(runs < 3, 'kaydır · yukarı: zıpla');
    this.lastBiome = biomeName;
  }

  // first runs of a new player: the HUD shows less (hc-new hides the weekly chip and the perk icon, the ÇIĞ record line)
  _firstRuns() {
    try { return (meta.stats().runs || 0) < 3; } catch { return false; }
  }

  // Persistent nodes (coins | metres | record gap): only the part that changed is rewritten, and a coin pickup pops the coin number.
  _coinsRender() {
    const el = this.el.coins;
    let h = this._hc;
    if (!h || h.p !== el) {
      const mk = (c) => { const s = document.createElement('span'); s.className = c; return s; };
      el.textContent = '';
      h = this._hc = { p: el, c: mk('hc-c'), cn: mk('hc-n'), d: mk('hc-d'), g: mk('rec-gap'), co: null, di: null, rg: -1, pt: 0 };
      h.c.append(uiImg('❄️') || '❄️', h.cn);
      el.append(h.c, '\n', h.d, h.g);
    }
    if (h.co !== this._co) {
      const up = h.co !== null && this._co > h.co;
      h.co = this._co; odo(h.cn, String(this._co)); this._chipsTouch();
      if (up) { const t = performance.now(); if (t - h.pt > 90) { h.pt = t; pop(h.c, 1.22, 170); } }   // a flake stream pops ~10x a second at most
    }
    if (h.di !== this._di) { h.di = this._di; odo(h.d, `${this._di} m`); }
    const rg = this._rg > 0 ? this._rg : 0;
    if (h.rg !== rg) { const flip = !h.rg !== !rg; h.rg = rg; if (flip) this._chipsTouch(); h.g.textContent = rg ? `\nREKOR −${rg} m` : ''; }
  }

  runnerStats(score, coins, mult, biomeT, dist, biomeName, info) {
    // numbers are compared first: no string building / Intl formatting on frames where nothing visible changed
    const sc = Math.round(score);
    if (sc !== this._sc) this.scoreTo(sc);
    if (coins !== this._co || dist !== this._di) { this._co = coins; this._di = dist; this._coinsRender(); }
    if (biomeName && biomeName !== this.lastBiome) { this.el.level.textContent = UP(biomeName); this.lastBiome = biomeName; }
    const mm = mult > 1 ? mult : 0;
    if (mm !== (this._mu || 0) || (!this._mSh && this.el.hud.classList.contains('rush'))) { const up = Math.floor(mm) > Math.floor(this._mu || 0); this._mu = mm; this._cmRender(); if (up) { pop(this._cmK, 1.35, 300); this._gold(1000); } }   // pop when the multiplier reaches a new whole step (x2 -> x3 ...)
    if (dist >= MILESTONE_STEP) {
      const k = milestoneIdx(dist, this._ms);
      if (k) { this._ms = k; if (!/^\d+-\d+ · /.test(this.lastBiome || '')) this.runnerMilestone(k); }   // campaign levels have their own finish line
    }
    this.setProgress(biomeT);
    if (info) { this._chapBar(info); this._mOn = !!info.mission; }
  }

  // Chapter strip: a 1.3 s name pill on entry (runnerChapter) and a 3 px progress line under the goal strip (green = clean so far, gold = bonus).
  runnerChapter(line, n, bonus) {
    let e = this.el.chapPill;
    if (!e) { e = this.el.chapPill = document.createElement('div'); e.className = 'chap-pill'; this.el.hud.appendChild(e); }
    // one transient message at a time: the name pill waits for / replaces the other announcements (RUN!, toasts) instead of stacking under them
    this._say('c', { text: 'chap' + line, prio: n > 1 || bonus ? 3 : 2, ms: 1400, show: () => {      // (chapters 2+ outrank a 500 m banner: the name must arrive with the chapter, not 2.7 s later)
      this.el.banner.innerHTML = '';   // (and a banner never sits under the chapter pill)
      e.textContent = line;
      e.classList.toggle('bonus', !!bonus);
      e.classList.remove('on'); void e.offsetWidth; e.classList.add('on');   // (event, not per frame)
      clearTimeout(this._chapT); this._chapT = setTimeout(() => e.classList.remove('on'), 1400);
      return () => { clearTimeout(this._chapT); e.classList.remove('on'); };
    } });
  }
  _chapBar(i) {
    let e = this.el.chapBar;
    if (!i.chapterId && !i.chapter) { if (e && !e.hidden) e.hidden = true; return; }
    if (!e) { e = this.el.chapBar = document.createElement('div'); e.className = 'chap-bar'; e.append(document.createElement('i'), document.createElement('b')); this.el.goal.appendChild(e); }   // the strip is the bottom edge of the goal pill: ONE goal element
    const pct = Math.round(clamp01(i.chapterFrac) * 100), near = i.chapterLeft > 0 && i.chapterLeft <= 100, k = (i.chapter * 128 + pct) * 8 + (i.chapterBonus ? 1 : 0) + (i.chapterClean ? 2 : 0) + (near ? 4 : 0);   // (the chapter number is part of the key: the CH tag must follow a chapter change at the same percent)
    if (k === this._chK && !e.hidden) return;
    this._chK = k; e.hidden = false;
    if (pct > (this._chP || 0) && !e.classList.contains('pulse')) { e.classList.add('pulse'); setTimeout(() => e.classList.remove('pulse'), 450); }
    this._chP = pct;
    e.classList.toggle('bonus', !!i.chapterBonus); e.classList.toggle('dirty', !i.chapterClean); e.classList.toggle('near', near);   // (the flag at the end pulses inside the last 100 m)
    e.firstChild.style.transform = `scaleX(${pct / 100})`;
    const lb = i.chapterBonus ? 'BONUS' : 'BÖL ' + i.chapter;      // micro-label left of the bar (en: CH n): the bar is the chapter progress
    if (lb !== this._chL) { this._chL = lb; e.lastChild.textContent = lb; this.el.goal.dataset.ch = tr(lb); }
  }

  // Every 500 m: a gold pill under the HUD (centre announcement lane, milestone priority), edge glow and chime.
  runnerMilestone(k) {
    const txt = milestoneText(k), tag = milestoneTag(k);
    this._say('c', {
      text: 'ms' + k, prio: 2, ms: 1500,
      show: () => {
        const b = document.createElement('div');
        b.className = `b ms${k % 2 ? '' : ' km'}`;
        const n = document.createElement('b'); n.textContent = txt;
        const s = document.createElement('small'); s.textContent = tag;
        b.append(n, s);
        this.el.banner.innerHTML = '';
        this.el.banner.appendChild(b);
        this.el.chapPill?.classList.remove('on');   // one centre message: the chapter pill never sits above a milestone
        this.flash('gold');
        snd('chime');
        return () => { b.getAnimations?.().forEach((an) => an.cancel()); b.style.opacity = '0'; this.el.banner.innerHTML = ''; };
      },
    });
  }

  // XP level fraction + season tokens right now (defaults when the meta layer is unavailable).
  _progSnap() {
    const s = { level: 1, frac: 0, xp: 0, tok: 0, sid: '', needs: [] };
    try { const li = meta.levelInfo(); s.level = li.level; s.frac = li.frac; s.xp = meta.xp; } catch { /* ignore */ }
    try { const se = meta.season(); s.tok = se.tokens; s.sid = se.id; s.needs = se.tiers.map((t) => t.need); } catch { /* ignore */ }
    return s;
  }

  // Size = health pips + growth, Yeti closeness, active power-ups. Understands both the old ({gap, yetiMax}) and the new
  // ({yeti: {mode: 'stumble'|'hold'|null, frac}}) shape.
  runnerVitals(v) {
    const { tier, tiers, grow, gap, yetiMax, helmet, helmetT, magnet, rocket, x2, superjump, sled, sledCd, yeti } = v;
    const ym = yeti ? yeti.mode || '' : '';
    const yf = yeti ? Math.round(clamp01(yeti.frac) * 50) : (yetiMax ? Math.round(clamp01(1 - gap / yetiMax) * 50) : 0);
    const L = this._vit || (this._vit = { tier: -2, g: -1, yf: -1, ym: '', h: 0, m: 0, r: 0, x: 0, s: 0, sl: 0, sc: 0 });
    const gq = Math.round(grow * 20);
    if (this.lastVitals !== '' && L.tier === tier && L.g === gq && L.yf === yf && L.ym === ym && L.h === (helmet ? 1 : 0) && L.m === (magnet ? 1 : 0) && L.r === (rocket ? 1 : 0)
      && L.x === (x2 ? 1 : 0) && L.s === (superjump ? 1 : 0) && L.sl === (sled ? 1 : 0) && L.sc === (sledCd ? 1 : 0)) return;
    L.tier = tier; L.g = gq; L.yf = yf; L.ym = ym; L.h = helmet ? 1 : 0; L.m = magnet ? 1 : 0; L.r = rocket ? 1 : 0; L.x = x2 ? 1 : 0; L.s = superjump ? 1 : 0; L.sl = sled ? 1 : 0; L.sc = sledCd ? 1 : 0;
    this.lastVitals = 'x';
    if (this.lastTier !== tier || !this.el.pips.children.length) {
      this.lastTier = tier;
      let html = '';
      for (let i = 0; i < tiers; i++) {
        const s = 12 + i * 3.5;
        const cls = i > tier ? 'off' : tier === 0 ? 'danger' : '';
        html += `<div class="pip ${cls}" style="width:${s}px;height:${s}px"></div>`;
      }
      this.el.pips.innerHTML = html;
    }
    setTf(this.el.grow, `scaleX(${gq / 20})`);
    if (yeti || yetiMax) {
      const close = yeti ? clamp01(yeti.frac) : clamp01(1 - gap / yetiMax);
      setTf(this.el.yetiFill, `scaleX(${Math.round(close * 50) / 50})`);
      this.el.yeti.classList.toggle('close', yeti ? ym === 'stumble' : gap < 14);
      setTxt(this.el.yetiLbl, ym === 'stumble' ? 'YETİ ARKANDA!' : ym === 'hold' ? 'YETİ ENSENDE' : '');
    }
    setTxt(this.el.powers, `${sled ? '🛷' : ''}${helmet ? '⛑️' : ''}${magnet ? '🧲' : ''}${rocket ? '🚀' : ''}${x2 ? '✖️+3' : ''}${superjump ? '👟' : ''}`);
  }

  // red tick on the size bar when smashing costs snow
  runnerSizeTick() {
    const gb = $('hud-growbar');
    if (!gb) return;
    gb.classList.remove('tick');
    void gb.offsetWidth;
    gb.classList.add('tick');
    setTimeout(() => gb.classList.remove('tick'), 520);
  }

  // the toast box lives in the result card only while the Rush result shows; everywhere else it goes back to its overlay slot
  _pillHome() {
    const box = this.el.toastSoft;
    box.classList.remove('res', 'inres');
    if (!this._tsHome) this._tsHome = box.parentNode;
    if (this._tsHome && box.parentNode !== this._tsHome) this._tsHome.appendChild(box);
  }

  // PAYLAŞ 📸 share-card button under TEKRAR (created once, re-armed per result)
  shareCardBtn(o) {
    let b = document.getElementById('btn-card');
    if (!b) { b = document.createElement('button'); b.id = 'btn-card'; b.className = 'btn big'; this.el.retry.after(b); }
    if (o.mode === 'YETİ RUSH') this.el.menuBtn.after(b); else this.el.retry.after(b);
    window.__cigUi = this;
    b.style.display = '';
    { const old = document.getElementById('btn-share'); if (old) old.style.display = 'none'; }   // the image card replaces the old text share
    b.innerHTML = uiSvgHtml('📸'); b.setAttribute('aria-label', 'PAYLAŞ'); b.title = 'PAYLAŞ';
    b.classList.toggle('rec', !!o.isRec);
    b.onclick = () => { b.disabled = true; Promise.resolve().then(() => this.hooks?.shareCard?.(o)).catch(() => {}).finally(() => { b.disabled = false; }); };
  }

  // ---------- result screen (YETİ RUSH) ----------
  // p: { title?, cause?, killKind?, tip?, distance, score, coins, best, bestDist, isBest, isBestDist, canRevive, reviveCost, crystals,
  //      rank, toRecord, missions?, onRevive? }. No box overlay, no upgrade card, no chained popups.
  /** KÖYÜ IŞIT: the shared lantern line, first under the score */
  // Read in two seconds: under the score only the nearest goal and one thing to take; the rest moves into Detaylar (nothing is removed).
  _fold(ex) {
    const goal = ex.querySelector(':scope > .rn-near, :scope > .rx-up:not(.ok), :scope > .rx-ms') || ex.querySelector(':scope > .rx-lad');
    const take = ex.querySelector(':scope > .rx-ftue, :scope > .rx-up.ok, :scope > .rx-aff');
    let qt = ex.querySelector(':scope > .rx-qtoggle'), list = ex.querySelector(':scope > .rx-qlist');
    const rest = [...ex.children].filter((c) => c !== goal && c !== take && c !== qt && c !== list);
    if (!rest.length) return;
    if (!list) {
      qt = Object.assign(document.createElement('div'), { className: 'rx-qtoggle', textContent: '▸ Detaylar' });
      list = Object.assign(document.createElement('div'), { className: 'rx-qlist hidden' });
      ex.append(qt, list);
    }
    list.prepend?.(...rest);   // (the node checks run on a stub DOM)
  }

  lanternLine() {
    const l = lanternLine();
    if (l) { this.el.resExtra.prepend?.(l); this.el.resExtra.classList.remove('hidden'); }
  }

  showRunnerResult(p) {
    const { distance = 0, score = 0, coins = 0, canRevive = false, onRevive = null } = p || {};
    this.runnerDanger(0, 0, 0);
    this.chaseVig(0);
    this.runnerGoal(null);
    this.runnerTicker(null);
    if (this.el.chapBar) this.el.chapBar.hidden = true;
    this.runnerSurge(false);
    this.clearTimers();
    // (the buff icons stay in the hidden #hud on purpose: a revive continues the same run with the same cards)
    this.turnCue(0);
    this.hideRunnerRevive();
    this.runnerTutor(null);
    this.el.hud.classList.add('hidden');
    this.el.coins.classList.add('hidden');
    this.el.flow.classList.add('hidden');
    this.el.record.classList.add('hidden');
    this.el.vitals.classList.add('hidden');
    this.el.yeti.classList.add('hidden');
    this.el.toastSoft.classList.add('res');
    this.hint(false);

    const dt = runnerDeathText(p && p.cause, p && p.killKind);
    const title = (p && p.cause && DEATH[p.cause] ? dt.title : p && p.title) || dt.title;
    const isRec = !!(p && (p.isBestDist ?? p.isBest));
    const rk = recKind(isRec, score, this._best);   // _best / _bestD = records at the START of this run
    const rl = runnerResultLines(p || {}, this._best);   // the hero is the SCORE: a score record turns the screen gold
    rk.score = rl.rec;
    // the first two runs show score, distance record, one goal, the free ball and RETRY; then one thing comes back per run
    let runs = 9; try { runs = save.runsTotal(); } catch { /* keep */ }
    const early = runs <= 2, showMs = runs >= 4, showRank = runs >= 5;
    const pg = p && p.prog, near = p && p.nearest ? null : pg && pg.near;   // pg: the goal layer of this run (ladder, medal, personal bests, weekly league, streak); absent while a revive is still possible
    const anyRec = rk.score;   // the badge and gold screen mean a SCORE record (the hero number); a distance record only tints the metres chip
    const badge = recTitle({ dist: false, score: rk.score });

    // what the soft toasts / mission rows should say (queued mid-run notices are drained here, never shown during play)
    const mrep = this.missionBlock(p && p.missions);
    if (!showMs) { mrep.html = ''; mrep.notices = mrep.notices.filter((x) => x.kind !== 'mission' && x.kind !== 'missionset'); }

    const ex = this.el.resExtra;
    const tipTxt = (p && p.tip) || dt.tip;
    // up front: score, record gap, the Next bar and ONE chip (the ❄️ earned); metres, perk, combo, season sit behind Details
    const chip = (txt, cls = '') => `<span class="rx-c${cls}">${txt}</span>`;
    const chips = [chip(`🏔 ${fmtN(distance)} m`, rk.dist ? ' gold' : '')];
    if (p?.auroraWins) chips.push(chip(`${tr('KUTUP AKIMI')} ×${p.auroraWins}`, ' cy'));
    this._coinsEarned = coins > 0;
    if (p && p.perk) chips.push(chip(`${p.perk.icon}`));
    if ((this._bestCombo || 0) >= 3) chips.push(chip(`🔥 x${this._bestCombo}`));
    let seaTok = 0;
    try { seaTok = Math.floor(Number(p && (p.seasonTokens ?? (p.stats && p.stats.seasonTokens))) || meta.stats().seasonTokens || 0); } catch { seaTok = 0; }
    if (seaTok > 0) chips.push(chip(`+${fmtN(seaTok)} 🧣`));
    const gain = coins + (pg ? pg.coins : 0), row2 = [];
    this._gainTot = gain;
    if (gain > 0) row2.push(chip(`❄️ +${fmtN(gain)}`, ' rx-coin'));
    if (showRank && pg && pg.rv && pg.rv.place) row2.push(chip(`🏁 #${pg.rv.place}${pg.rv.was > pg.rv.place ? ' ▲' + (pg.rv.was - pg.rv.place) : ''}`, ' cy'));
    let pbTop = null;
    if (pg && pg.pb && pg.pb.improved.length) { for (const x of pg.pb.improved) if (!pbTop || x.v / x.old > pbTop.v / pbTop.old) pbTop = x; row2.push(chip(`${PB_ICON[pbTop.k]} ${tr(PB_NAME[pbTop.k])} ▲`, ' cy')); }
    if (pg && pg.streak && pg.streak.n >= 2) row2.push(chip(`🔥 ${tr('REKOR SERİSİ')} ${pg.streak.n}`, ' fire'));
    let html = row2.length ? `<div class="rx-row">${row2.join('')}</div>` : "";
    if (p && p.mystery && p.mystery.length) {      // mystery boxes of this run: what was inside
      const sum = { coins: 0, score: 0, gem: 0, chest: 0 }; for (const m of p.mystery) sum[m.k] += m.v;
      const bits = [sum.coins ? `❄️ +${fmtN(sum.coins)}` : '', sum.score ? `★ +${fmtN(sum.score)}` : '', sum.gem ? `💎 +${sum.gem}` : '', sum.chest ? `🎁 +${sum.chest}` : ''].filter(Boolean).join(' · ');
      html = `<div class="rx-mb"><span>${uiSvgHtml('🎁')} ${tr('GİZEM KUTUSU')} ×${p.mystery.length}</span><b>${bits}</b></div>` + html;
    }      // the flakes only: LEVEL / SEASON bars sit behind Details (one number to sell)
    if (pg && pg.pen) html += `<div class="rx-line rx-pg2">🐧 ${tr('KURTARILAN:')} ${fmtN(pg.pen.run)} · ${tr('KÖY:')} ${fmtN(pg.pen.total)}${pg.pen.goal ? ' · ❄️ +' + pg.pen.goal : ''}${pg.pen.ms && pg.pen.ms.length ? ` · <b class="rv-you">${tr('YENİ KÖY ROZETİ!')}</b>` : ''}</div>`;      // SÜRÜ SEFERİ: this run's rescue and the village
    let nup = null;
    try { nup = this.hooks?.nextPower?.() || null; } catch { nup = null; }
    let ai = null;      // wardrobe: the priciest thing the wallet can pay right now, one tap opens it
    try { ai = this.hooks?.affordItem?.() || null; } catch { ai = null; }
    // run 1: the İLK ADIMLAR starter ball (meta.js fsCheck grants the cheapest unowned plain skin once run 1 is recorded; with a revive
    // still open it is not recorded yet, so the same pick is predicted) fills the card instead of the buy cards
    let fts = null;
    try {
      const f = meta.firstSteps();
      if (f.runs <= 1 && !(this._best > 0)) {   // (no score before this run: a returning player on a fresh meta never sees it)
        const nm = f.pending.map((x) => (/Bedava skin: ([^·]+)/.exec(x) || [])[1]).find(Boolean);
        fts = nm ? SKINS.find((s) => s.name === nm.trim()) || null : f.next === 1 ? SKINS.filter((s) => s.price > 0 && !s.unlock && !save.isOwned('skin', s.id)).sort((a, b) => a.price - b.price)[0] || null : null;
      }
    } catch { fts = null; }
    // at most ONE buy card: the Next upgrade when it is affordable (or nothing else is), else the wardrobe item
    const showUp = !fts && !!(nup && nup.name) && (nup.afford || !(ai && coins > 0)), showAi = !fts && !showUp && !!ai && coins > 0;
    this._nupAfford = !!(nup && nup.afford);
    this._nupOn = showUp;   // the Next bar opens GÜÇ itself: no second GÜÇ button then
    if (showAi) html = `<button type="button" class="rx-aff"><div>${uiSvgHtml(ai.icon)} <b>${tr(ai.name)}</b></div><small class="ru-d">${tr('ALABİLİRSİN!')} ❄️ ${fmtN(ai.price)} ▶</small></button>` + html;
    let ftsCard = '';
    if (fts) html = (ftsCard = `<button type="button" class="rx-up ok rx-ftue${early ? ' big' : ''}"><div>${uiSvgHtml('🎁')} ${tr('Bedava top açıldı:')} <b>${tr(fts.name)}</b></div><small class="ru-d">${tr(save.selected('skin') === fts.id ? 'TAKILDI ✓' : 'TAK ▶')}</small></button>`) + html;
    if (showUp) {   // ONE next target, one number: "Next: Magnet · 120 ❄️ left" + a fill bar; amber and pulsing once it is affordable
      const left = Math.max(0, nup.price - nup.have), fr = Math.round(clamp01(nup.have / Math.max(1, nup.price)) * 100);
      html = `<button type="button" class="rx-up${nup.afford ? ' ok' : ''}"><div>${uiSvgHtml(nup.icon)} ${tr('Sıradaki:')} <b>${tr(nup.name)}</b> · ${nup.afford ? tr('ALABİLİRSİN!') + ' ▶' : fmtN(left) + ' ❄️ ' + tr('kaldı')}</div>${nup.desc ? `<small class="ru-d">${tr(nup.desc)}</small>` : ""}<div class="ru-b"><i style="width:${nup.afford ? 100 : fr}%"></i></div></button>` + html;
    }
    let det = this.progressBlock() + `<div class="rx-row">${chips.join('')}</div>`;
    if (p && p.perk) det += `<div class="rx-line">${p.perk.icon} ${tr(p.perk.name)}</div>`;
    if (p && p.mutator) det += `<div class="rx-line"><span>${tr('BU HAFTA: ' + p.mutator.name)}</span> ${p.mutator.icon}${p.mutator.score > 1 ? ' · ' : ''}${p.mutator.score > 1 ? `<span>${tr('x' + p.mutator.score + ' puan')}</span>` : ''}</div>`;
    if (p && p.weeklyBest) det += `<div class="rx-line">🏆 Haftalık rekor! ${fmtN(p.weeklyRecord || score)}</div>`;
    if (pg) {
      const lines = [];
      if (pg.medal) lines.push(`${MEDALS[pg.medal].icon} ${tr(MEDALS[pg.medal].name)} +${MEDALS[pg.medal].coins} ❄️`);
      if (pg.lad && pg.lad.up) lines.push(`${pg.lad.info.icon} ${lgName(pg.lad.info)} +${fmtN(pg.lad.coins)} ❄️`);
      else if (pg.lad && pg.lad.retro && pg.lad.coins) lines.push(`${tr('Eski puanların:')} ${fmtN(pg.lad.coins)} ❄️`);
      if (pg.pb) for (const x of pg.pb.improved) lines.push(`${PB_ICON[x.k]} ${tr(PB_NAME[x.k])} ${fmtN(x.old)} → ${fmtN(x.v)}`);
      if (pg.streak && pg.streak.n >= 2) lines.push(`🔥 ${tr('REKOR SERİSİ')} ${pg.streak.n}${pg.streak.reward ? ' +' + pg.streak.reward.coins + ' ❄️' : ''}`);
      const rv = pg.rv;
      if (showRank && rv && rv.place) {
        lines.push(`${tr('Haftalık sıra')} #${rv.place}${rv.was > rv.place ? ' ▲' + (rv.was - rv.place) : ''}`);
        for (const r of rv.rows) lines.push(`<span class="${r.you ? 'rv-you' : 'rv-bot'}">#${r.place} ${r.you ? tr('Sen') : r.name} · ${fmtN(r.score)}</span>`);
        lines.push(`<small class="rv-note">${tr(rv.note || 'Bilgisayar rakipleri')}</small>`);
      }
      if (pg.dc) lines.push(`🎯 ${[0, 1, 2].map((i) => (pg.dc.claimed & (1 << i) ? '●' : '○')).join(' ')} · ${tr('Deneme')} ${Math.min(3, pg.dc.n)}/3${pg.dc.counted ? '' : ' (-)'}${pg.dc.coins ? ' +' + pg.dc.coins + ' ❄️' : ''}`);
      const st = pg.settle;
      if (st && st.place) lines.push(`${tr('Geçen hafta')} #${st.place}: +${fmtN(st.coins)} ❄️`);
      det += lines.map((x) => `<div class="rx-line rx-pg2">${x}</div>`).join('');
    }
    if (p && p.route && p.route.length > 1) det += `<div class="rn-road">${tr('ROTAN')} <span>${p.route.slice(-9).join('›')}</span></div>`;   // the places this run went through
    if (p && p.synergies) det += `<div class="rx-line">${tr('SİNERJİ:')} ${p.synergies.map((x) => tr(x)).join(' · ')}</div>`;
    const dly = p && p.daily;
    let shareTxt = '';
    if (dly) {
      const dm = Math.max(dly.best || 0, distance);
      shareTxt = `🏔 PATPAT Günün Rush'ı #${dly.num} — ${fmtN(distance)} m` + ((this._bestCombo || 0) >= 3 ? ` 🔥x${this._bestCombo}` : '');
      det += `<div class="rx-line">GÜNÜN RUSH'I #${dly.num}: ${fmtN(distance)} m${dm > distance ? ` · EN İYİ ${fmtN(dm)} m` : ''}</div>`;
    }
    // closest unfinished quest, else the next reward; the full quest list follows
    let qRows = [];
    try { const r = meta.missionsReport(); qRows = (r && r.rows) || []; } catch { qRows = []; }
    if (!qRows.length && Array.isArray(p && p.missions)) qRows = p.missions.slice(0, 3);
    qRows = showMs ? qRows.slice(0, 3) : [];
    let nq = null, nf = -1;
    for (const m of qRows) { if (m.done || !(m.goal > 0)) continue; const f = (m.value || 0) / m.goal; if (f > nf) { nf = f; nq = m; } }
    if (nq) {
      det += `<div class="rx-goal rx-next"><div class="rg-h">SIRADAKİ HEDEF</div><div class="rg-goal">${uiSvgHtml(nq.icon || '📜')} ${nq.text} <b>${fmtN(Math.floor(nq.value || 0))}/${fmtN(nq.goal)}</b></div><div class="rg-b"><i class="gain" style="width:${Math.round(clamp01(nf) * 100)}%" data-to="${Math.round(clamp01(nf) * 100)}"></i></div></div>`;
    } else det += this.goalBlock(coins, true);
    if (mrep.html) det += mrep.html;
    if (tipTxt && !rk.score) html = `<div class="rx-advice">${tr(tipTxt)}</div>` + html;
    if (early) {
      det = '';
      html = `<div class="rx-line rx-dist">🏔 ${fmtN(distance)} m · ${tr('MESAFE REKORU')} ${fmtN(Math.max(this._bestD || 0, distance))} m</div>` + ftsCard;
      this._nupOn = true; this._nupAfford = false;   // (no GÜÇ button either)
    }
    if (det) html += `<div class="rx-qtoggle">▸ Detaylar</div><div class="rx-qlist hidden">${det}</div>`;
    // the mission line lives IN the stats card (one box, one progress fill) instead of a separate chip under the score
    const mChip = !pg && !!nq && !!rl.goal && rl.goal === p.nextGoalText && p.nextGoalKind === 'mission';
    if (mChip && !early && !this._nupAfford) html = `<div class="rx-ms" style="--f:${Math.round(clamp01(nf) * 100)}%">${tr('SIRADAKİ GÖREV:')} ${tr(rl.goal)}<span class="rx-pips">${qRows.map((m) => (m.done ? '●' : '○')).join('')}</span></div>` + html;
    if (!early && pg && pg.lad && (pg.lad.info || !(pg.rv && pg.rv.place))) {      // (no 'SIRA YOK' next to a weekly rank) rank ladder: league badge, 3 step pips filled toward the next step, points to go (the nearest-goal line says it instead when the ladder is the goal)
      const li = pg.lad.info, bestNow = Math.max(this._best || 0, score), col = li ? li.col : '#d9a066';
      const toGo = pg.lad.to >= MAX_TIER ? 0 : TIER_AT[pg.lad.to] - bestNow;
      html = `<div class="rx-lad${pg.lad.up ? ' up' : ''}" style="--lc:${col}"><span class="lb">${li ? li.icon + ' ' + UP(lgName(li)) : '❄️ ' + UP(tr('SIRA YOK'))}</span><span class="lp">${ladPips(bestNow, pg.lad.to)}</span>${toGo > 0 && !(near && near.k === 'ladder') ? `<small>${tr(fmtN(toGo) + ' kaldı')}</small>` : ''}</div>` + html;
    }
    if (p && p.nearest) html = `<div class="rn-near"><b>${p.nearest.text}</b><div><i style="width:${Math.round(clamp01(p.nearest.frac) * 100)}%"></i></div></div>` + html;      // the ONE thing this run nearly reached (runner.css)
    this._pillHome(); ex.innerHTML = html;
    { const box = this.el.toastSoft, lad = ex.querySelector('.rx-lad'); box.classList.add('res', 'inres'); if (lad) lad.after(box); else ex.insertBefore(box, ex.firstChild); }   // the quest pill: one row after the league bar
    ex.classList.toggle('hidden', !html);
    this.lanternLine();
    this._fold(ex);
    const qt = ex.querySelector('.rx-qtoggle');
    const afEl = ex.querySelector('.rx-aff');
    if (afEl && ai) afEl.onclick = () => { try { this.hooks?.shopItem?.(ai.kind, ai.id); } catch { /* optional */ } };
    const ftEl = ex.querySelector('.rx-ftue');
    // shortcut: before run 1 is recorded this selects a ball fsCheck grants a moment later (same pick); app killed in between = an unowned pick until the next shop visit
    if (ftEl) ftEl.onclick = () => { try { save.select('skin', fts.id); } catch { /* optional */ } ftEl.querySelector('small').textContent = tr('TAKILDI ✓'); };
    const upEl = ex.querySelector('.rx-up:not(.rx-ftue)');
    if (upEl) upEl.onclick = () => { try { this.hooks?.power?.(nup && nup.id); } catch { /* optional */ } };      // opens GÜÇ at that upgrade's row
    if (qt) qt.onclick = () => { const l = ex.querySelector('.rx-qlist'); const open = l.classList.toggle('hidden'); qt.textContent = qt.textContent.replace(/^[▸▾]/, open ? '▸' : '▾'); const mid = ex.parentNode; if (!open && mid) mid.scrollTop = Math.max(0, qt.offsetTop - mid.offsetTop - 4); };
    this.lastShareText = shareTxt;  // bottom PAYLAŞ uses it for the daily run

    this._fxSkip = false; this.el.result.classList.remove('fast');      // a tap anywhere beside the buttons ends the count-up and the slide-ins
    if (!this._skipOn) { this._skipOn = 1; this.el.result.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) { this._fxSkip = true; this.el.result.classList.add('fast'); } }); }
    this.el.result.classList.remove('hidden');
    this.el.result.classList.add('runner', 'rr');   // rr = the Rush layout (score hero, TEKRAR first)
    this.el.result.dataset.t = performance.now();
    this.shareCardBtn({ mode: 'YETİ RUSH', big: fmtN(distance), unit: 'metre', isRec, challenge: pg && pg.lad && pg.lad.info ? `${pg.lad.info.icon} ${lgName(pg.lad.info)}${pg.rv && pg.rv.place ? ' · #' + pg.rv.place : ''} · ${tr('Beni geçebilir misin?')}` : 'Beni geçebilir misin? 🏔️' });
    this.el.resTitle.textContent = title;
    // the record badge + gap wait until the score has counted up: next to a half-counted number ("193" + "+203 vs old record") they read as impossible maths
    const hold = anyRec && !reduceMotion();
    const medalB = pg && !anyRec && pg.medal ? `${MEDALS[pg.medal].icon} ${UP(tr(MEDALS[pg.medal].name))}` : pg && !anyRec && pbTop ? UP(tr('YENİ EN İYİ')) : '';
    this.el.resBadge.classList.toggle('hidden', (!anyRec && !medalB) || hold);
    this.el.resBadge.classList.toggle('medal', !!medalB);
    this.el.resBadge.style.setProperty('--mc', pg && pg.medal ? MEDALS[pg.medal].col : '#7fe9ff');
    this.el.resBadge.textContent = medalB || badge;
    this.el.resLabel.textContent = tr('SKOR');
    // ONE number (score), the signed gap to the best, ONE next goal
    const gap = tr(rl.delta && rl.delta[0] === '+' ? rl.delta + ' ESKİ REKORDAN' : rl.delta);   // the bare +N had no label
    const nearTxt = near ? tr(nearLine(near)) : '';
    this.el.resTons.textContent = hold ? '' : pg && !rl.rec ? nearTxt : gap;
    if (pg && near && !hold && !reduceMotion()) {      // the gap counts down into place (400 ms): a near miss reads as one
      const el = !rl.rec ? this.el.resTons : this.el.resSub, t0 = performance.now();
      const f = () => { const k = Math.min(1, (performance.now() - t0) / 400); el.textContent = tr(nearLine(near, Math.round(near.gap * (1.5 - 0.5 * k)))); if (k < 1) this._nearRaf = requestAnimationFrame(f); };
      cancelAnimationFrame(this._nearRaf); f();
    }
    this._recReveal = hold ? () => { this.el.resBadge.classList.remove('hidden'); this.el.resTons.textContent = gap; } : null;
    this.el.resTons.classList.toggle('dl', pg && !rl.rec ? !!nearTxt : !!rl.delta && rl.delta[0] !== '+');
    const noMission = p.nextGoalKind === 'mission' && (!!p.nearest || (!showMs && pg && !!nearTxt));   // (one goal: the near bar or line wins over the mission line)
    const sub = mChip || (noMission && !rl.rec) ? '' : pg && rl.rec ? nearTxt : tr(rl.goal);
    this.el.resSub.textContent = sub && !(pg && rl.rec) && p.nextGoalKind === 'mission' && rl.goal === p.nextGoalText ? `${tr('SIRADAKİ GÖREV:')} ${sub}` : sub;
    this.el.resSub.classList.remove('chip');
    this.el.resSub.style.setProperty('--f', `${Math.round(clamp01(nf) * 100)}%`);
    this.el.resCoins.classList.add('hidden');
    this.el.resCoins.innerHTML = '';

    // buttons: TEKRAR is the big thumb-zone button, MENÜ small, BENİ KURTAR only when you can really pay for it
    let cost = p && p.reviveCost ? p.reviveCost : 0;
    let cr = p && Number.isFinite(p.crystals) ? p.crystals : null;
    try { if (cr === null) cr = save.crystals(); } catch { cr = 0; }
    const coinRv = (p && p.coinRevive) || 0;
    const show = canRevive && (!!coinRv || (cost > 0 ? cr >= cost : cr > 0));
    this.reviveFn = show && typeof onRevive === 'function' ? onRevive : null;
    this.el.next.classList.toggle('hidden', !show);
    this.el.next.classList.toggle('revive', show);
    this.el.next.classList.remove('next');
    this.el.next.textContent = show ? (coinRv ? `DEVAM ❄ ${coinRv}` : `BENİ KURTAR 💎${cost || 1}`) : '';
    this.el.next.classList.remove('rv-ring');
    if (show) { void this.el.next.offsetWidth; this.el.next.classList.add('rv-ring'); }   // 3 s countdown ring
    clearTimeout(this._rvTm); this._rvTm = show ? setTimeout(() => { this.el.next.classList.remove('rv-ring'); }, 3000) : 0;
    this.el.retry.classList.remove('hidden');
    this.retryLabel('');   // TEKRAR first and biggest (CSS order); the goal line lives under the score
    this.el.retry.classList.toggle('pulse', !!(pg && pg.pulse));   // the nearest goal is within 15% of your best: RETRY breathes
    this.el.menuBtn.classList.remove('hidden');

    this.powerBtn();
    if (early) { const c = document.getElementById('btn-card'), sh = document.getElementById('btn-share'); if (c) c.style.display = 'none'; if (sh) sh.style.display = 'none'; }
    this.resultEmote(anyRec);
    this.resultFx(anyRec);
    if (ftEl) ftEl.classList.remove('slidein');   // the run-1 reward is there at once: the card never shows up empty
    this.goalAnimate();
    this.el.resPct.classList.toggle('long', fmtN(score).length > 9);
    this.countUp(score, (v) => { this.el.resPct.textContent = fmtN(v); }, 600, { tick: true, done: () => this.resultScoreDone(anyRec) });
    this.flushNotices(mrep.notices);
    if (pg && pg.dc && pg.dc.hits.length) this.timers.push(setTimeout(() => { snd(pg.dc.chest ? 'milestone' : 'chime', 4); if (pg.dc.chest) { this.confetti(60); this.toastSoft(`🎁 ${tr('GÜNLÜK HEDEF')}`, { prio: 2 }); } }, 900));
    if (pg && pg.lad && (pg.lad.up || (pg.lad.retro && pg.lad.coins))) this.ladderCeremony(pg);
  }

  // promotion ceremony: the card dims 0.4 s, the badge stamps in (1.6 -> 1 in 250 ms), flakes tick up; a league also gets confetti and a banner
  ladderCeremony(pg) {
    const lad = pg.lad, big = lad.leagueUp || (lad.retro && !lad.up);
    this.timers.push(setTimeout(() => {
      const row = this.el.resExtra.querySelector('.rx-lad');
      if (!row || !this.el.result || this.el.result.classList.contains('hidden')) return;
      if (!reduceMotion()) {
        const d = document.createElement('div'); d.className = 'rx-dim-ov'; document.body.appendChild(d);
        d.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 400 }).onfinish = () => d.remove();
        setTimeout(() => d.remove(), 700);
        try { row.animate([{ transform: 'scale(1.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 250, easing: 'cubic-bezier(.2,1.6,.4,1)' }); } catch { /* optional */ }
      }
      snd('milestone', 5); try { platform.haptic('success'); } catch { /* optional */ }
      this.confetti(big ? 140 : 60);
      if (lad.leagueUp && lad.info) this.toastSoft(`${tr('TERFİ')}: ${tr(lad.info.name)}`, { prio: 2, icon: lad.info.icon });
      else if (lad.retro && lad.coins) this.toastSoft(`${tr('Eski puanların:')} ${fmtN(lad.coins)} ❄️`, { prio: 2 });
      const c = this.el.resExtra.querySelector('.rx-coin');
      if (c) { const tot = this._gainTot || 0; this.countUp(tot, (v) => { c.textContent = '❄️ +' + fmtN(v); }, 600); }
    }, 700));
  }

  // the equipped result EMOTE (wardrobe): an emoji acts out in the corner of the result card; the celebrating ones add confetti on a record
  resultEmote(rec) {
    if (this._emEl) { this._emEl.remove(); this._emEl = null; }
    let fx = null;
    try { fx = fxOf(save, 'emote'); } catch { fx = null; }
    if (!fx || !fx.e || !this.el.result) return;
    const el = document.createElement('div');
    el.className = 'rx-emote ' + fx.css;
    el.textContent = fx.e;
    this.el.result.appendChild(el);
    this._emEl = el;
    if (fx.conf && rec && !reduceMotion()) this.timers.push(setTimeout(() => this.confetti(), 600));
  }

  // GÜÇ entry on the Rush result (the permanent upgrades): a small amber button under PAYLAŞ, pulsing when the cheapest upgrade is affordable.
  // main.js sets ui.hooks = { power(), affordPower(), levelUp() }; before the second run (first runs stay one-button) it stays hidden.
  powerBtn() {
    const h = this.hooks;
    let b = document.getElementById('btn-power');
    let runs = 0; try { runs = save.runsTotal(); } catch { runs = 0; }
    let aff0 = false; try { aff0 = !!h?.affordPower?.(); } catch { aff0 = false; }
    const on = !!(h && h.power) && (aff0 || !!this._nupAfford || !!this._coinsEarned) && !this._nupOn;   // GÜÇ is a button when something is affordable or any ❄️ was earned this run; the Sıradaki bar in the card opens it too
    if (!on) {
      if (b) b.style.display = 'none';
    } else {
      if (!b) { b = document.createElement('button'); b.id = 'btn-power'; b.className = 'btn mid'; const c = document.getElementById('btn-card'); if (c) c.before(b); else this.el.retry.after(b); }
      let aff = false; try { aff = !!h.affordPower?.(); } catch { aff = false; }
      b.style.display = '';
      b.textContent = '💪 GÜÇ';
      b.classList.toggle('pulse', aff);
      b.onclick = () => h.power();
    }
    // (a pending player level no longer opens over the result: its full-screen reward covered RETRY / MENU until CLAIM; the menu schedules it when it shows)
  }

  // TEKRAR: big label + an optional small target line (no sub line = plain label, also used to reset it for other result screens)
  retryLabel(sub) {
    const b = this.el.retry;
    b.textContent = '↻ TEKRAR'; b.classList.remove('pulse');
    if (sub) { const s = document.createElement('small'); s.className = 'rt-sub'; s.textContent = sub; b.appendChild(s); }
  }

  // SEVİYE (XP) and SEZON bars of the result: they start where they stood at the run start and fill up while the numbers count.
  progressBlock() {
    const pre = this._pre;
    if (!pre) return '';
    const cur = this._progSnap();
    const row = (cls, label, b, val) => `<div class="pg-row ${cls}${b.up ? ' up' : ''}"><span class="pg-l">${label}</span><div class="pg-b"><i class="gain" style="transform:scaleX(${b.from.toFixed(3)})" data-to="${b.to.toFixed(3)}"></i></div><b class="pg-v">${val}</b></div>`;
    const xb = xpBar(pre, cur), gx = Math.max(0, Math.round(cur.xp - pre.xp));
    let h = row('lv', `SEVİYE ${cur.level}${xb.up ? ' ▲' : ''}`, xb, gx ? `+${fmtN(gx)} XP` : '');
    if (cur.needs.length && pre.sid === cur.sid) {
      const sb = seasonBar(pre.tok, cur.tok, cur.needs), gt = cur.tok - pre.tok;
      if (!sb.done) h += row('sz', 'SEZON', sb, `${fmtN(cur.tok)}/${fmtN(sb.hi)} 🧣${gt > 0 ? ` +${fmtN(gt)}` : ''}`);
    }
    return `<div class="rx-pg">${h}</div>`;
  }

  // closest unfinished mission, e.g. '3/5 kombo'
  nearQuest(fb) {
    let rows = null;
    try { const r = meta.missionsReport(); rows = r && r.rows; } catch { rows = null; }
    if (!rows || !rows.length) rows = Array.isArray(fb) ? fb : [];
    let best = null, bf = -1;
    for (const m of rows) { if (m.done || !(m.goal > 0)) continue; const f = (m.value || 0) / m.goal; if (f > bf) { bf = f; best = m; } }
    return best ? `${fmtN(Math.floor(best.value || 0))}/${fmtN(best.goal)} ${best.text}` : '';
  }

  // Chase pressure: red screen-edge vignette, intensity 0..1 (called per frame; DOM touched only when the quantised value changes)
  chaseVig(k) {
    const q = Math.round(k * 12) / 12;
    if (q === this._cvK) return;
    this._cvK = q;
    let el = this._cvEl;
    if (!el) {
      if (!q) return;
      el = this._cvEl = document.createElement('div');
      el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:opacity .25s;background:radial-gradient(ellipse at center,rgba(255,0,0,0) 68%,rgba(220,20,20,.6) 100%)';
      document.body.appendChild(el);
    }
    el.style.opacity = String(q * 0.5);
  }

  // Missions block (3 rows + multiplier) for the result screens. Drains the queued notices.
  missionBlock(fallback) {
    let rep = null;
    try { rep = meta.missionsReport(); } catch { rep = null; }
    let notices = [];
    try { notices = meta.takeNotices(); } catch { notices = []; }
    const rows = rep && rep.rows ? rep.rows : Array.isArray(fallback) ? fallback.slice(0, 3) : [];
    if (!rows.length) return { html: '', notices };
    const mult = rep ? rep.mult : 1;
    const up = !!(rep && rep.setDone);
    let html = `<div class="rx-head"><span>GÖREVLER</span><span class="rx-mult${up ? ' up' : ''}">ÇARPAN x${mult}${up ? ' ▲' : ''}</span></div>`;
    for (const m of rows.slice(0, 3)) {
      const f = clamp01((m.value || 0) / (m.goal || 1));
      html += `<div class="rx-m${m.done ? ' done' : ''}${m.justDone ? ' just' : ''}"><span>${uiSvgHtml(m.icon || '📜')}</span><span class="rx-t">${m.text}</span><span class="rx-b"><i style="width:${Math.round(f * 100)}%"></i></span><span class="rx-c">${m.done ? '✓' : ''}</span></div>`;
    }
    return { html, notices };
  }

  // The next thing coins can buy (a skin, a trail or an upgrade) as a progress bar.
  goalBlock(gained = 0, compact = false) {
    gained = Math.max(0, Number(gained) || 0);
    let g = null;
    try { g = this.hooks?.nextGoal?.() || null; } catch { g = null; }   // (main.js hook: ui.js stays free of the shop helpers)
    let li = null;
    try { li = meta.levelInfo(); } catch { li = null; }
    let dt = null;
    try {
      const ts = meta.dailyTasks().tasks.filter((t) => !t.done);
      ts.sort((x, y) => (y.value / y.goal) - (x.value / x.goal));
      dt = ts[0] || null;
    } catch { dt = null; }
    if (g && !(g.price > 0)) g = null;
    if (dt && !(dt.goal > 0)) dt = null;
    if (li && !(li.need > 0)) li = null;
    if (!g && !li && !dt) return '';
    if (compact) { if (g) { li = null; dt = null; } else if (li) dt = null; }
    let h = `<div class="rx-goal${compact ? ' rx-next' : ''}"><div class="rg-h">${compact ? 'SIRADAKİ HEDEF' : 'SONRAKİ ÖDÜL'}</div>`;
    const bar = (from, to, cls = '') => `<div class="rg-b ${cls}"><i class="gain" style="width:${Math.round(clamp01(from) * 100)}%" data-to="${Math.round(clamp01(to) * 100)}"></i></div>`;
    if (g) {
      const left = Math.max(0, g.price - g.have);
      const nm = String(g.name).replace(/\s*Sv\d+$/, '');
      const lv = (nm.match(/[aeıioöuüAEIİOÖUÜ](?=[^aeıioöuüAEIİOÖUÜ]*$)/) || ['e'])[0];
      const back = /[aıouAIOU]/.test(lv), endsV = /[aeıioöuüAEIİOÖUÜ]$/.test(nm);
      const dat = getLang() === 'en' ? tr(nm) + ':' : `${nm}'${endsV ? 'y' : ''}${back ? 'a' : 'e'}`;   // (the dative is Turkish only)
      h += left > 0 ? `<div class="rg-goal">${uiSvgHtml(g.icon)} ${dat} <b>${fmtN(left)} ❄️</b> kaldı</div>` : `<div class="rg-goal">${uiSvgHtml(g.icon)} ${tr(g.name)} <b>${tr('HAZIR!')}</b></div>`;
      h += bar(g.price > 0 ? Math.max(0, g.have - gained) / g.price : 0, g.frac);
      h += `<div class="rg-sub"><span>${fmtN(g.have)} / ${fmtN(g.price)} ❄️</span>${gained ? `<em>+${fmtN(gained)}</em>` : ''}</div>`;
    }
    if (li) h += `<div class="rg-row${li.up ? ' up' : ''}"><span>SEVİYE ${li.level}${li.up ? ' ▲' : ''}</span>${bar(li.from ?? li.frac, li.frac, 'sm')}<b>${li.gain > 0 ? `+${fmtN(li.gain)} XP` : `${fmtN(Math.max(0, li.need - li.cur))} XP`}</b></div>`;
    if (dt) h += `<div class="rg-row"><span>${dt.icon} ${String(dt.text).replace(/^[^:]+:s*/, '')}</span>${bar(dt.value / dt.goal, dt.value / dt.goal, 'sm')}<b>${fmtN(dt.value)}/${fmtN(dt.goal)}</b></div>`;
    return h + '</div>';
  }

  // Animate the NEXT REWARD bars from their pre-run fill to now.
  goalAnimate() {
    this.timers.push(setTimeout(() => {
      for (const i of this.el.resExtra.querySelectorAll('.rg-b i.gain')) i.style.width = `${i.dataset.to}%`;
      for (const i of this.el.resExtra.querySelectorAll('.pg-b i.gain')) i.style.transform = `scaleX(${i.dataset.to})`;   // transform: no layout work
    }, 900));
  }

  // One soft toast per completed mission (max 3), a multiplier toast when the set is done. Achievements are credited silently.
  flushNotices(list) {
    if (!list || !list.length) return;
    let n = 0;
    for (const x of list) {
      if (x.kind === 'mission' && n < 3) {
        const t = x; let pips = '';
        try { const rows = meta.missionsReport().rows.slice(0, 3); pips = ' · ' + rows.map((m) => (m.done ? '●' : '○')).join(''); } catch { /* no pips */ }   // the set: how many of 3 are done (the multiplier pays when all are)
        this.timers.push(setTimeout(() => this.toastSoft(`${t.icon || '🎯'} ${tr('GÖREV TAMAM:')} ${tr(t.text)}${pips}`, { long: true }), 700 + n * 900)); n++;
      }
      else if (x.kind === 'hunt') {
        const r = x.reward || {};
        this.timers.push(setTimeout(() => this.toastSoft(`🔤 ${tr('KELİME TAMAM!')}${r.coins ? ` · +❄️${fmtN(r.coins)}` : ''}${r.crystals ? ` +💎${r.crystals}` : ''}${r.boxes ? ' +🎁' : ''}`, { prio: 2 }), 700 + n * 900)); n++;
      }
      else if (x.kind === 'reward') {
        this.timers.push(setTimeout(() => this.toastSoft(`🎁 ${tr('ÖDÜL:')} ${x.names.slice(0, 3).map((t) => tr(t)).join(' · ')}${x.names.length > 3 ? ' +' + (x.names.length - 3) : ''}`, { long: true, prio: 2 }), 700 + n * 900)); n++;
      }
      else if (x.kind === 'missionset') {
        const t = x, r = x.reward || {};
        const gift = `${r.coins ? ` · +❄️${fmtN(r.coins)}` : ''}${r.crystals ? ` +💎${r.crystals}` : ''}${r.boxes ? ' +🎁' : ''}`;
        this.timers.push(setTimeout(() => this.toastSoft(`✖️ ÇARPAN x${t.multiplier}!${gift || ' Görev seti tamam'}`), 700 + n * 900));
        n++;
      }
    }
  }

  countUp(target, fn, dur = 800, opt = null) {
    const t0 = performance.now();
    let lastTick = 0;
    const tick = () => {
      const now = performance.now();
      const k = this._fxSkip ? 1 : Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      fn(target * e, e);
      if (opt && opt.tick && k < 1 && now - lastTick > 65) { lastTick = now; snd('ui'); }
      if (k < 1) this.raf = requestAnimationFrame(tick);
      else if (opt && opt.done) opt.done();
    };
    tick();
  }

  // Result-screen juice shared by both result screens: stat rows slide in, coins fly to the counter, record = confetti + glow.
  resultFx(rec) {
    const R = this.el.result;
    R.classList.remove('rec');
    this.el.resTons.classList.remove('pop');
    let i = 0;
    for (const ch of this.el.resExtra.children) { ch.classList.add('slidein'); ch.style.animationDelay = `${0.5 + i * 0.12}s`; i++; }
    if (rec) {
      R.classList.add('rec');
      if (!reduceMotion()) this.timers.push(setTimeout(() => this.confetti(), 1100));
    }
    if (!reduceMotion()) this.timers.push(setTimeout(() => this.coinFly(), 1000));
  }

  resultScoreDone(rec) {
    const t = this.el.resTons;
    if (this._recReveal) { this._recReveal(); this._recReveal = null; }
    t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
    if (rec) { pop(this.el.resPct, 1.14, 420); snd('chime'); } else snd('ui', 'confirm');
  }

  confetti(n = 34) {
    const R = this.el.result;
    const cols = ['#ffd23a', '#ff5c8a', '#4fd3ff', '#7dff6a', '#fff', '#b46bff'];
    const box = document.createElement('div');
    box.className = 'confetti';
    let h = '';
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = 90 + Math.random() * 190;
      h += `<i style="background:${cols[i % cols.length]};--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r - 60)}px;--r:${Math.round(Math.random() * 720 - 360)}deg;animation-delay:${(Math.random() * 0.15).toFixed(2)}s"></i>`;
    }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; h += `<b style="--x:${Math.round(Math.cos(a) * 130)}px;--y:${Math.round(Math.sin(a) * 130 - 60)}px">★</b>`; }
    box.innerHTML = h;
    R.appendChild(box);
    snd('chime');
    setTimeout(() => box.remove(), 2200);
  }

  coinFly() {
    const dst = this.el.resCoins, src = this.el.resPct;
    if (!dst || dst.classList.contains('hidden') || !dst.textContent) return;
    let a, b;
    try { a = src.getBoundingClientRect(); b = dst.getBoundingClientRect(); } catch { return; }
    for (let i = 0; i < 6; i++) {
      const c = document.createElement('div');
      c.className = 'coin-fly';
      c.textContent = '❄️';
      c.style.left = `${a.left + a.width / 2}px`; c.style.top = `${a.top + a.height / 2}px`;
      this.el.result.appendChild(c);
      const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
      try {
        const an = c.animate([{ transform: 'translate(-50%,-50%) scale(1.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx * 0.5 + (i - 3) * 14}px),calc(-50% + ${dy * 0.3 - 30}px)) scale(1)`, opacity: 1, offset: 0.5 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(0.5)`, opacity: 0.6 }], { duration: 650, delay: i * 70, easing: 'ease-in', fill: 'backwards' });
        an.onfinish = () => { c.remove(); if (i === 5) { dst.classList.remove('pop'); void dst.offsetWidth; dst.classList.add('pop'); snd('ui'); } };
      } catch { c.remove(); }
    }
  }

  hideResult() {
    this.el.result.classList.remove('rec');
    this.el.result.querySelectorAll('.confetti,.coin-fly').forEach((n) => n.remove());
    this.clearTimers(); // pending "GÖREV TAMAM" toasts / count-ups belong to the result screen, not to the continued run
    this._pillHome();
    this.el.toastSoft.innerHTML = '';
    this.el.result.classList.add('hidden');
    this.el.flow.classList.remove('hidden');
    this.lastFlow = null;
    this.el.record.classList.remove('hidden');
    this.el.hud.classList.remove('hidden');
    this.el.coins.classList.remove('hidden');
    this.el.vitals.classList.remove('hidden');
    this.el.yeti.classList.remove('hidden');
    this.reviveFn = null;
    this.lastVitals = '';
  }

  // Compat revive panel (thumb zone): the runner may still open it instead of putting BENİ KURTAR on the result screen.
  showRunnerRevive({ title, distance, cost, crystals }) {
    this.el.rvTitle.textContent = title || 'PATLADIN!';
    this.el.rvDist.textContent = `${fmtN(distance || 0)} m`;
    this.el.btnRevive.textContent = `BENİ KURTAR 💎${cost}`;
    this.el.btnRevive.classList.toggle('poor', Number.isFinite(crystals) && crystals < cost);
    this.el.btnReviveEnd.textContent = 'KOŞUYU BİTİR';
    this.el.revive.classList.remove('hidden');
  }

  hideRunnerRevive() { this.el.revive.classList.add('hidden'); }

  // set pieces seen from the side: the centre banner drops below the ball when the ball is in the upper half of the screen
  laneWarnClear() { this.el.floats.querySelectorAll('.lane-warn').forEach((e) => e.remove()); }
  bannerLow(on) { this.el.banner.classList.toggle('sp-low', !!on); }

  // A red "!" over the lane something is coming down/at you (boulder shadow, oncoming snowcat).
  laneWarn(lane, kind, x, y) {
    const now = performance.now();
    if (now - (this._laneAt || 0) < 500) return;
    this._laneAt = now;
    const d = document.createElement('div');
    d.className = 'lane-warn';
    d.textContent = kind === 'boulder' ? '⚠' : '❗';
    if (Number.isFinite(x)) {
      // the runner projected the threat onto the screen: put the sign right there (kept off the very top / bottom edge)
      const H = window.innerHeight || 800;
      d.style.left = `${Math.round(Math.max(24, Math.min((window.innerWidth || 390) - 24, x)))}px`;
      if (Number.isFinite(y)) d.style.top = `${Math.round(Math.max(H * 0.2, Math.min(H * 0.62, y - 36)))}px`;
    } else d.style.left = `${50 + (lane - 1) * 26}%`;
    this.el.floats.appendChild(d);
    setTimeout(() => d.remove(), 1100);
  }

  // Compat for the old pick-1-of-3 cards: nothing blocks any more. Mid-run cards are resolved immediately (random pick) and shown
  // as a soft toast; the post-run permanent-upgrade card is never shown (upgrades are bought with ❄️ in the shop).
  showPerks(cards, title, onPick) {
    if (!cards || !cards.length) return;
    if (/KALICI/i.test(String(title))) return;
    const c = cards[Math.floor(Math.random() * cards.length)];
    this.toastSoft(`${c.icon} ${c.name}`);
    try { onPick && onPick(c); } catch { /* ignore */ }
  }

  // Score bonuses are additive now (they add to the x-multiplier): danger / chain / risk are the +N each contributes.
  runnerDanger(danger, chain, risk) {
    // called every frame: nothing is built (no array / string) unless one of the three numbers changed
    if (danger === this._dgD && chain === this._dgC && risk === this._dgR) return;
    this._dgD = danger; this._dgC = chain; this._dgR = risk;
    const el = this.dangerEl || (this.dangerEl = document.getElementById('danger'));
    const parts = [];
    if (risk) parts.push(tr(`RİSK MODU: ÇARPAN +${risk}`));   // each part is translated BEFORE joining: the anchored patterns cannot match the joined string
    // (danger and chain are already in the x multiplier: its green ▲ tab shows them; the centre chip carries RISK alone, one line)
    const t = parts.join(' · ');
    if (t !== this.lastDanger) {
      this.lastDanger = t;
      el.textContent = t;
      el.classList.toggle('hidden', !t);
    }
  }

  // Goal strip under the score: mode 'cp' = next checkpoint (val = its distance), 'rec' = record in reach (val = metres
  // left), 'rage' = the Yeti's boulder barrage (fill = how much of it is behind you), 'new' = record just broken,
  // 'clean' = a clean layer, no crash yet (val = metres left in the layer, 0 = no number; fill = layer progress; always shown, unlike 'cp').
  // mode null hides it (campaign, menus). Only touches the DOM when something visible changed.
  runnerGoal(mode, val = 0, frac, text) {
    if (mode === 'fury') { if (frac === undefined) frac = val; val = 0; }
    if (frac === undefined) frac = 0;
    if (mode === 'cp' && frac < 0.8) mode = null;   // declutter: the checkpoint strip only shows in the last 20% of a layer
    const pct = Math.round(Math.max(0, Math.min(1, frac)) * 100);
    if (mode === this.gMode && val === this.gVal && pct === this.gPct && text === this.gTxt) return;
    const g = this.el.goal, mChanged = mode !== this.gMode;
    if (mChanged) {
      g.classList.toggle('hidden', !mode);
      this.el.hud.classList.toggle('has-goal', !!mode);
      g.classList.remove('cp', 'rec', 'rage', 'new', 'fury', 'cannon');
      if (mode) g.classList.add(mode === 'boss' ? 'rage' : mode === 'fury' ? 'fury' : mode === 'cannon' ? 'cannon' : mode === 'clean' ? 'cp' : mode);
    }
    if (mode && (mChanged || val !== this.gVal || text !== this.gTxt)) {
      this.el.goalLbl.textContent = text ? text : mode === 'clean' ? (val > 0 ? `TEMİZ KAT: ${val} m` : 'TEMİZ KAT') : mode === 'cp' ? `SIRADAKİ: ${val} m` : mode === 'rec' ? `REKORA ${val} m` : mode === 'new' ? 'YENİ REKOR!' : mode === 'cannon' ? `KAR KANONU ×${val}` : mode === 'boss' ? 'YETİ ÖNÜNDE!' : mode === 'fury' ? 'YETİ ÖFKESİ' : '⚠ YETİ ÖFKESİ';
    }
    if (mode && (mChanged || pct !== this.gPct)) this.el.goalFill.style.transform = `scaleX(${pct / 100})`;   // (a width transition made one layout per frame)
    if (text && !mChanged && pct > this.gPct) this.runnerGoalPop();   // mission progress moved: the pill pulses
    if (mode && (mChanged || text !== this.gTxt)) {   // a mission says what it wants and steps aside: the road is the picture, not the pills
      g.classList.remove('rest'); clearTimeout(this._gRest);
      if (text && mode !== 'fury') this._gRest = setTimeout(() => g.classList.add('rest'), 3200);
    }
    this.gMode = mode; this.gVal = val; this.gPct = pct; this.gTxt = text;
  }

  // ---- the Subway loop on the Rush HUD: x-identity + SET n/3, the daily word, a short centre card (start goal / ceremonies) ----
  _hudEl(id, html) {
    let el = this['_e' + id];
    if (!el) { el = this['_e' + id] = document.createElement('div'); el.id = id; el.innerHTML = html; (id === 'hud-ident' || id === 'hud-hunt' ? this._row2() : this.el.hud).appendChild(el); }
    return el;
  }
  // Rush row 2 under the pause + score: multiplier pill | x-identity | daily word in one flex row (display:contents in the other modes)
  _row2() {
    let r = this._r2;
    if (!r) { r = this._r2 = document.createElement('div'); r.id = 'hud-row2'; this.el.hud.appendChild(r); }
    return r;
  }
  runnerIdent(mult, done, total, pop) {      // mult = the permanent mission-set multiplier (null hides it)
    if (mult == null) { if (this._eIdent) this._eIdent.classList.add('hidden'); this._idK = ''; return; }
    const el = this._hudEl('hud-ident', '<b></b><small></small>'), k = mult + ':' + done + ':' + total;
    if (k !== this._idK) { this._idK = k; el.classList.remove('hidden'); el.firstChild.textContent = 'x' + mult; el.lastChild.textContent = tr('SET') + ' ' + done + '/' + total; }
    if (pop) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  }
  runnerIdentBig(on) { if (this._eIdent) this._eIdent.classList.toggle('big', !!on); }
  runnerHunt(h, found) {      // h = { word, found: [0|1 x5], next } or null; found = the index just collected
    if (!h) { if (this._eHunt) this._eHunt.classList.add('hidden'); this._huK = ''; return; }
    const el = this._hudEl('hud-hunt', ''), k = h.word + h.found.join('');
    if (k !== this._huK) {
      this._huK = k; el.classList.remove('hidden'); el.textContent = '';
      for (let i = 0; i < h.word.length; i++) { const c = document.createElement('i'); c.textContent = h.word[i]; c.className = h.found[i] ? 'on' : i === h.next ? 'nx' : ''; el.appendChild(c); }
    }
    if (found >= 0 && el.children[found]) { const c = el.children[found]; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
  }
  // a centre card: kind 'goal' (run start, 1.5 s: the one thing to chase) or 'cer' (a ceremony: set done, word done)
  runnerCard(label, text, kind, ms, sub) {
    const el = this._hudEl('hud-card', '<small></small><b></b><em></em>');
    el.children[0].textContent = label || ''; el.children[1].textContent = text || ''; el.children[2].textContent = sub || '';
    fitLine(el.children[1], 0.86);
    el.className = 'on ' + (kind || 'goal');
    el.style.animationDuration = (ms || 1500) + 'ms';
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    clearTimeout(this._cardTm); this._cardTm = setTimeout(() => el.classList.remove('on'), ms || 1500);
  }

  // campaign live pips p = [0|1|2 x3] (2 met / 1 still possible / 0 lost); a small row under the top bar, created once
  runnerStars(p) {
    let e = this.el.rStars;
    if (!p) { if (e) e.style.display = 'none'; return; }
    if (!e) { e = this.el.rStars = document.createElement('div'); e.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:calc(var(--sat,0px) + 58px);font-size:18px;letter-spacing:4px;pointer-events:none;text-shadow:0 1px 3px #0008'; this.el.hud.appendChild(e); }
    const k = p.join('');
    if (k === this._rsK) return;
    this._rsK = k; e.style.display = ''; e.textContent = p.map((v) => (v === 2 ? '★' : v === 1 ? '☆' : '·')).join('');
  }

  // Checkpoint passed: the strip bounces.
  runnerGoalPop() {
    const g = this.el.goal;
    g.classList.remove('pop', 'rest'); clearTimeout(this._gRest); this._gRest = setTimeout(() => g.classList.add('rest'), 1800);
    requestAnimationFrame(() => g.classList.add('pop'));   // restart the animation one frame later (no forced reflow mid-frame)
    clearTimeout(this.popT);
    this.popT = setTimeout(() => g.classList.remove('pop'), 650); // so the rage / record pulse can take over again
  }

  // the mission pill has not moved for 8 s: it pulses until it does
  runnerGoalNudge(on) { this.el.goal.classList.toggle('nudge', !!on); }

  // Yeti lunge window: the Yeti gauge shakes red.
  runnerSurge(on) {
    if (on === this.surgeOn) return;
    this.surgeOn = on;
    this.el.yeti.classList.toggle('surge', on);
  }

  // Momentum meter (Rush): a chunky bar on the left edge with a bolt badge, k 0..1 in three colour steps, blast = full and draining (white-hot, gold edge glow + streaks via body.blast). No text.
  runnerMom(k, blast) {
    const el = this.el.mom || (this.el.mom = document.getElementById('hud-mom'));
    if (!el) return;
    el.style.setProperty('--m', k.toFixed(2));
    el.classList.toggle('on', k > 0.02 || !!blast);
    el.classList.toggle('hot', k > 0.9 && !blast);
    el.classList.toggle('blast', !!blast);
    el.classList.toggle('s1', k >= 0.34 && k < 0.67); el.classList.toggle('s2', k >= 0.67);
    document.body.classList.toggle('blast', !!blast);
  }

  runnerFlow(lvl, frac) {
    const key = lvl * 100 + Math.round(frac * 50);
    if (key === this.lastFlow) return;
    this.lastFlow = key;
    this.el.flowFill.style.width = `${Math.round(frac * 100)}%`;
    this.el.flowLbl.textContent = lvl ? `AKIŞ +${lvl}` : 'AKIŞ';
    this.el.flow.className = `hud-flow l${lvl}${lvl === 0 && frac < 0.04 ? ' hidden' : ''}`;   // declutter: only while a streak is alive
  }

  // runnerRecord(bestDist, dist): distance record flag. Old callers pass only a score and get a plain label.
  runnerRecord(best, dist) {
    if (dist === undefined) {
      if (best === this.lastRec) return;
      this.lastRec = best;
      this.el.record.textContent = best ? `REKOR ${fmtN(best)}` : '';
      return;
    }
    const over = dist > best;
    const rg = !over && best >= 50 && best - dist <= 400 ? Math.max(1, Math.ceil(best - dist)) : 0;
    if (rg !== (this._rg || 0)) { this._rg = rg; if (this._co != null) this._coinsRender(); }
    const km = over ? Math.floor(dist / 1000) : -1;
    const bq = Math.round(best);
    if (bq === this._rb && km === this._rk && this.lastRec === 'd') return;
    this._rb = bq; this._rk = km; this.lastRec = 'd';
    if (!best) { this.el.record.textContent = ''; return; }
    this.el.record.textContent = over ? `HEDEF ${km + 1} km` : `REKOR ${fmtN(best)} m`;
  }

  speedLines(k) {
    const el = this.speedEl || (this.speedEl = document.getElementById('speedlines'));
    const v = Math.max(0, Math.min(1, (k - 0.6) / 0.4));   // only near top speed / under a boost, and never more than a 0.25 veil
    const q = Math.round(v * 10) / 10;
    if (q !== this.lastSpeed) { this.lastSpeed = q; el.style.opacity = String(q * 0.25); el.classList.toggle('on', q > 0); }
  }

  // No full-screen white flash: every kind is a soft edge vignette ('hit' red, 'gold' gold, the rest barely-there white).
  flash(kind = 'hit') {
    const el = this.flashEl || (this.flashEl = document.getElementById('flash'));
    const now = performance.now();
    if (now - (this._flashAt || 0) < 250) return;
    this._flashAt = now;
    el.className = '';
    void el.offsetWidth; // restart the animation
    el.className = kind;
  }

  setMenuBest(text) { this.el.menuBest.textContent = text; }

  startRun(label) {
    hideBoot();
    this.clearTimers();
    this.resetHud();
    this.el.resExtra?.classList.add('hidden');
    this.el.flow?.classList.add('hidden');
    this.el.record?.classList.add('hidden');
    this.el.vitals.classList.add('hidden');
    this.el.yeti.classList.add('hidden');
    this.el.result.classList.remove('runner', 'rr');
    this.el.resCoins.classList.add('hidden');
    this.el.resLabel.textContent = 'kasaba yıkıldı';
    this.el.coins.classList.add('hidden');
    this.runnerGoal(null);
    this.el.hud.classList.remove('cig-endless');
    this.el.menu.classList.add('hidden');
    this.el.result.classList.add('hidden');
    this.el.hud.classList.remove('hidden');
    this.el.level.textContent = label;
    this.el.floats.innerHTML = '';
    this.floatCount = 0;
    this._annReset();
    this.comboReset();
    this.scoreReset();
  }

  hint(on, text = 'sürükle', ms = 2000) {
    text = keyText(text);
    this.el.hint.classList.toggle('hidden', !on);
    if (on) this.el.hint.lastElementChild.textContent = text;
    if (on && this.el.hint.firstElementChild) this.el.hint.firstElementChild.hidden = !/KAYDIR|kaydır|sürükle|swipe|drag/i.test(text);      // (the hand only for a gesture: over a message it just muddied the words)
    clearTimeout(this._hintT);
    if (on) this._hintT = setTimeout(() => this.el.hint.classList.add('hidden'), Math.min(ms, 3500));   // no tip outstays 3.5 s
    if (on) fitLine(this.el.hint.lastElementChild, 0.7);
  }

  setTons(t) {
    const s = fmtTons(t);
    if (s !== this.lastTonsText) {
      this.el.tons.textContent = s;
      this.lastTonsText = s;
    }
  }

  pulse() {
    this.el.tons.classList.add('pulse');
    clearTimeout(this.pulseT);
    this.pulseT = setTimeout(() => this.el.tons.classList.remove('pulse'), 90);
  }

  setProgress(p) {
    const q = Math.round(Math.max(0, Math.min(1, p)) * 200) / 2; // 0.5 % steps: no DOM write when nothing visibly changed
    if (q === this._prog) return;
    this._prog = q;
    const v = `${q}%`;
    this.el.prog.style.width = v;
    this.el.dot.style.left = v;
  }

  // ÇIĞ swallow combo (external): same counter as the derived Yeti Rush one
  // ÇIĞ: a combo call-out ('KOMBO x25!' banner / toast, '🪙 +15 KOMBO ÖDÜLÜ') is not a centre message: it lands in the combo pill
  _comboMsg(t) {
    const h = this.el.hud;
    if (/^ZİNCİR/.test(t) && this._cmb?.classList.contains('on')) return true;   // the KOMBO badge is the one streak on screen
    if (!h || h.classList.contains('rush') || h.classList.contains('hidden') || !/KOMBO/.test(t)) return false;
    if (this._crushOn) return true;   // the town smash owns the screen
    const m = /KOMBO x(\d+)/.exec(t), b = /\+(\d+) KOMBO/.exec(t);
    if (b) this._cmBonus = `+${b[1]} 🪙`;
    if (m && +m[1] > this._cmN) this._comboSet(+m[1], 1600); else this._cmRender();
    clearTimeout(this._cmMsgT);
    this._cmMsgT = setTimeout(() => { this._cmBonus = ''; if (this._extCombo) this._cmRender(); else { this._cmN = 0; this._cmT = 0; if (this._cmb) this._cmb.className = 'cmb'; } }, 1800);   // (levels have no live combo feed: the pill folds away again)
    return true;
  }

  setCombo(n) {
    if (n > 0) this._extCombo = true;
    this._comboSet(n, 3200);
  }

  comboReset() {
    clearTimeout(this._dT);
    this._dN = 0; this._cmN = 0; this._mu = 0; this._bestCombo = 0; this._extCombo = false; this._cmT = 0; this._mSh = 0; this._mLb = 0; this._mFirst = false; clearTimeout(this._mLbT); clearTimeout(this._mFT);
    if (this._cmb) this._cmb.className = 'cmb';
  }

  _mkCmb() {
    const c = document.createElement('div');
    c.className = 'cmb';
    c.innerHTML = '<span class="cmb-n"></span><i class="cmb-bar"><b></b></i>';
    this._cmK = document.createElement('b'); this._cmK.className = 'ch k';
    this._cmKs = document.createElement('small'); this._cmKe = document.createElement('em'); this._cmKu = document.createElement('u');
    this._cmK.append(this._cmKs, this._cmKe, this._cmKu);
    this._cmM = document.createElement('b'); this._cmM.className = 'ch m';
    c.firstChild.appendChild(this._cmK); c.firstChild.appendChild(this._cmM);
    this._row2().appendChild(c);
    this._cmb = c; this._cmn = c.firstChild; this._cmbar = c.lastChild.firstChild;
    return c;
  }

  // one tidy row under the score: 'KOMBO x34 · x5 SKOR' (+ drain bar beneath while a combo runs)
  _cmRender() {
    const c = this._cmb || this._mkCmb();
    if (c.classList.contains('broke')) return;
    const n = this._cmN >= 3 ? this._cmN : 0, mu = this._mu || 0;
    if (this.el.hud.classList.contains('rush')) {
      // Rush: ONE number, the score multiplier (the hit count only drives the pop animation); always drawn (dim at x1),
      // a micro-label names it the first time it changes in a run, a drop pulses it (at most every 0.6 s: the multiplier decays continuously)
      const m = mu > 1 ? Math.round(mu * 10) / 10 : 1, pm = this._mSh || 0;
      this._mSh = m;
      if (!pm && m > 1) { this._mFirst = true; clearTimeout(this._mFT); this._mFT = setTimeout(() => { this._mFirst = false; this._cmRender(); }, 4000); }   // the first multiplier of a run is named for 4 s (x2 SCORE)
      if (pm && m !== pm) { /* (a slow decay tick of 0.1 stays a bare arrow) */ this._mLbV = Math.abs(m - pm) >= 0.3 ? (m > pm ? '+' : '') + (Math.round((m - pm) * 10) / 10) : ''; this._mLb = m > pm ? 1 : 2; clearTimeout(this._mLbT); this._mLbT = setTimeout(() => { this._mLb = 0; this._cmRender(); }, 1600); }   // a green up / red down arrow tab for 1.6 s: one chip, no label
      setTxt(this._cmKs, this._mLb === 1 ? '▲ ' + this._mLbV : this._mLb === 2 ? '▼ ' + this._mLbV : ''); this._cmKs.style.color = this._mLb === 1 ? '#6dff8f' : '#ff7a7a'; if (this._cmKe._t !== `x${m}`) { setTxt(this._cmKe, `x${m}`); this._cmKe.dataset.t = `x${m}`; } setTxt(this._cmKu, !this._mLb && this._mFirst ? tr('SKOR') : '');   // (the green ▲ / red ▼ number says it; the words BONUS UP / DOWN named no cause)
      this._cmK.style.display = ''; this._cmM.style.display = 'none';
      const ts = `t${Math.min(4, Math.max(1, Math.floor(m) - 1))}`;   // tinted by whole step: x2 yellow, x3 orange, x4 pink, x5+ purple
      if (!c.classList.contains('on') || !c.classList.contains(ts)) { c.classList.remove('t0', 't1', 't2', 't3', 't4'); c.classList.add('on', 'nobar', ts); }
      c.classList.add('nobar'); c.classList.toggle('dim', m <= 1);      // (the combo drain bar never shows in Rush: _comboSet rewrites className)
      if (pm && m < pm) { const now = performance.now(); if (!this._dcAt || now - this._dcAt > 600) { this._dcAt = now; c.classList.remove('decay'); void c.offsetWidth; c.classList.add('decay'); } }
      return;
    }
    if (!n) { if (c.classList.contains('on')) c.className = 'cmb'; return; }
    // ONE small chip: 'KOMBO x34 · x5' (the multiplier rides inside it, no second chip, no drain bar)
    setTxt(this._cmKs, 'KOMBO'); setTxt(this._cmKe, `x${n}`); this._cmKe.dataset.t = `x${n}`; setTxt(this._cmKu, this._cmBonus || (mu > 1 ? `x${Math.round(mu * 10) / 10} SKOR` : ''));
    this._cmK.style.display = n ? '' : 'none';
    setTxt(this._cmM, '');
    this._cmM.style.display = 'none';
    this._cmM.className = `ch m m${Math.min(4, Math.max(0, Math.floor(mu) - 1))}`;
    if (!n) { const lv = mu >= 6 ? 3 : mu >= 4 ? 2 : mu >= 3 ? 1 : 0; c.className = `cmb on t${lv} nobar`; }
  }

  _comboSet(n, drainMs) {
    const c = this._cmb || this._mkCmb();
    if (n >= (this.el.hud.classList.contains('cig-endless') ? 5 : 3)) {      // (avalanche endless: the pill waits for x5, the top 130 px is busy enough)
      if (n === this._cmN) return;
      const rose = n > this._cmN;
      this._cmN = n;
      if (n > (this._bestCombo || 0)) this._bestCombo = n;
      const t = n >= 50 ? 4 : n >= 20 ? 3 : n >= 10 ? 2 : n >= 5 ? 1 : 0;
      const tierUp = t > (this._cmT || 0);
      this._cmT = t;
      if (this.el.hud.classList.contains('rush')) { this._cmRender(); try { c.animate([{ filter: 'drop-shadow(0 0 6px #ffae00) brightness(1.35)' }, { filter: 'none' }], { duration: 380, easing: 'ease-out' }); } catch { /* optional */ } return; }   // (Rush: the multiplier chip glows; no class flip + reflow per hit)
      c.className = `cmb on t${t}`;
      this._cmRender();
      void c.offsetWidth;
      c.classList.add(tierUp ? 'tierup' : 'hit');
      if (tierUp) snd('chime');
      if (rose) {
        const b = this._cmbar;
        b.style.transition = 'none'; b.style.transform = 'scaleX(1)';
        void b.offsetWidth;
        b.style.transition = `transform ${drainMs}ms linear`; b.style.transform = 'scaleX(0)';
      }
    } else if (this._cmN >= 3) {
      this._cmN = 0; this._cmT = 0;
      if (this.el.hud.classList.contains('rush')) { this._cmRender(); return; }   // (no "combo broke" message in Rush: the multiplier chip just updates)
      setTxt(this._cmKs, ''); setTxt(this._cmKe, 'KOMBO KIRILDI'); this._cmKe.dataset.t = ''; setTxt(this._cmKu, ''); this._cmK.style.display = ''; this._cmM.style.display = 'none';
      c.className = 'cmb broke';
      clearTimeout(this._cmBk);
      this._cmBk = setTimeout(() => { if (c.classList.contains('broke')) { c.className = 'cmb'; this._cmRender(); } }, 1150);
    }
  }

  // ---------- score feel: smooth count-up, bump + flash on big chunks, milestones, popups, record ribbon ----------
  scoreReset() {
    cancelAnimationFrame(this._sraf);
    this._sraf = 0; this._disp = 0; this._tgt = 0; this._rate = 0; this._sc = -1; this._shown = -1; this._recShown = false; this._pops = 0;
    let b = 0;
    try { b = save.runnerBest(); } catch { b = 0; }
    this._best = b;
    try { this._bestD = save.runnerBestDist() || 0; } catch { this._bestD = 0; }   // before this run: the result screen shows the improvement
    this._noTick = 0;
    this.el.tons.className = 'hud-tons';
    this.el.tons.textContent = '0'; this.lastTonsText = '0'; this._tonsR = null;
  }

  scoreTo(sc) {
    const prev = this._sc < 0 ? 0 : this._tgt;
    this._sc = sc; this._tgt = sc;
    const delta = sc - prev;
    if (delta < 0) { this._disp = sc; this._shown = sc; this._scoreTxt(fmtN(sc)); return; }
    const big = delta >= 20 && delta > this._rate * 4 + 10;
    if (!big) this._rate = this._rate * 0.9 + delta * 0.1;
    const el = this.el.tons;
    const now = performance.now();
    if (big) {
      const k = delta >= 300 ? 1.5 : delta >= 100 ? 1.3 : 1.18;
      this._noTick = now + 450;
      if (!reduceMotion()) { try { el.animate([{ transform: 'scale(1)', color: '#fff' }, { transform: `scale(${k})`, color: '#ffd23a', offset: 0.3 }, { transform: 'scale(1)', color: '#fff' }], { duration: 420, easing: 'cubic-bezier(.2,1.6,.4,1)' }); } catch { /* optional */ } }
      this.scorePop(delta);
      this.comboDerive();
    } else if (delta >= 8 && now - this._tkAt > 170 && now > this._noTick) {
      this._tkAt = now;   // a small pickup-sized chunk (the steady distance drip is 1-4 a frame and stays calm): light tick, max ~6 a second
      pop(el, 1.07, 130);
    }
    const m = (v, st) => Math.floor(v / st);
    if (m(sc, 1000) > m(prev, 1000)) {
      const ms = m(sc, 10000) > m(prev, 10000) ? 3 : m(sc, 5000) > m(prev, 5000) ? 2 : 1;
      this._noTick = now + (ms === 3 ? 1900 : ms === 2 ? 1400 : 1000);   // the gold flourish owns the transform meanwhile
      this._gold(ms === 3 ? 1900 : ms === 2 ? 1400 : 1000);
      snd('chime');
    }
    if (!this._recShown && isScoreRecord(sc, this._best)) { this._recShown = true; this.recRibbon(); }
    if (!this._sraf) this._sraf = requestAnimationFrame(this._scoreTick || (this._scoreTick = () => this.scoreStep()));
  }

  _scoreTxt(s) { if (s !== this.lastTonsText) { this.lastTonsText = s; odo(this.el.tons, s); } }

  // the secondary chips (coins, power, perk, weekly) fade after 2 s unless one of them changes
  _chipsTouch() {
    const h = this.el.hud;
    h.classList.remove('chips-dim');
    clearTimeout(this._chipT);
    this._chipT = setTimeout(this._dim || (this._dim = () => h.classList.add('chips-dim')), 2000);
  }

  scoreStep() {
    this._sraf = 0;
    const d = this._tgt - this._disp;
    this._disp = Math.abs(d) < 1.5 ? this._tgt : this._disp + d * 0.2;
    const r = Math.round(this._disp);
    if (r !== this._shown) { this._shown = r; this._scoreTxt(fmtN(r)); }
    if (this._disp !== this._tgt) this._sraf = requestAnimationFrame(this._scoreTick);
  }

  // the score's gold flash (milestone / a new whole multiplier step): a WAAPI colour + glow pulse, no class flip + forced reflow
  _gold(ms) {
    if (reduceMotion()) return;
    try { this.el.tons.animate([{ color: '#fff' }, { color: '#fff3a8', filter: 'drop-shadow(0 0 10px #ffcf3a)', offset: 0.15 }, { color: '#ffd23a', filter: 'drop-shadow(0 0 6px #ffcf3a)', offset: 0.6 }, { color: '#fff', filter: 'none' }], { duration: ms, easing: 'ease-out' }); } catch { /* optional */ }
  }

  scorePop(delta) {
    const rush = this.el.hud.classList.contains('rush'), now = performance.now();
    if (this._pops >= (rush ? 1 : 3) || (rush && now - (this._popAt || 0) < 1400) || typeof document === 'undefined' || reduceMotion()) return;   // (Rush: one flying number at a time, at most every 1.4 s)
    this._pops++; this._popAt = now;
    const top = rush ? 0.18 : 0.3; // Rush: starts high, clear of the ball (loops shrink it to r9 around 34%)
    let dx = 0, dy = -90;
    const W = window.innerWidth || 390, H = window.innerHeight || 800;
    try { const r = this._tonsR || (this._tonsR = this.el.tons.getBoundingClientRect()); dx = r.left + r.width / 2 - W / 2; dy = r.top + r.height / 2 - H * top; } catch { /* default */ }   // (the score does not move during a run: measured once, not a forced layout per pop)
    const P = this._popPool || (this._popPool = []);
    let d = P.pop();   // pooled: a pop is a text + transform change, not a node insert + removal
    if (!d || d.parentNode !== this.el.hud) { d = document.createElement('div'); d.className = 'score-pop'; this.el.hud.appendChild(d); }
    d.textContent = `+${fmtN(delta)}`;
    d.style.top = top * 100 + '%'; d.style.visibility = '';
    const done = () => { d.style.visibility = 'hidden'; P.push(d); this._pops--; };
    try {
      const a = d.animate([{ transform: 'translate(-50%,0) scale(0.6)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.35)', opacity: 1, offset: 0.2 }, { transform: 'translate(-50%,0) scale(1.2)', opacity: 1, offset: 0.4 }, { transform: `translate(calc(-50% + ${dx}px),${dy}px) scale(0.45)`, opacity: 0.1 }], { duration: 750, easing: 'ease-in' });
      a.onfinish = done;
    } catch { done(); }
  }

  recRibbon() {
    snd('chime');
    this.toastSoft('★ YENİ REKOR!');
  }

  // no combo data from the runner: a big score chunk is a combo hit, 2.2 s without one breaks it
  comboDerive() {
    if (this._extCombo) return;
    this._dN = (this._dN || 0) + 1;
    this._comboSet(this._dN, 2200);
    clearTimeout(this._dT);
    this._dT = setTimeout(() => { this._comboSet(0); this._dN = 0; }, 2200);
  }

  // Floating text is rationed (plain ones at most one a second) and never piles up. Big/bad ones are announcements:
  // they go through the single centre channel (bad = danger, big = milestone) and are dropped when blocked.
  float(text, x, y, cls = '') {
    const now = performance.now();
    const prio = cls === 'big' || cls === 'bad';
    if (this.el.hud.classList.contains('rush') && y < window.innerHeight * 0.22) y = window.innerHeight * 0.22;   // a thin strip in the top third, never into the top HUD block
    const mk = () => {
      const d = document.createElement('div');
      d.className = `float ${cls}`;
      d.textContent = text;
      d.style.left = `${x}px`;
      d.style.top = `${y}px`;
      this.floatCount++;
      let gone = false;
      const rm = () => { if (gone) return; gone = true; this.floatCount--; d.getAnimations?.().forEach((an) => an.cancel()); d.style.opacity = '0'; d.remove(); };
      d.addEventListener('animationend', rm);
      this.el.floats.appendChild(d);
      setTimeout(rm, 2200);      // hard max lifetime: a float can never linger
      return rm;
    };
    if (prio) {
      this._say('c', { text, prio: cls === 'bad' ? 3 : 2, ms: 1100, drop: true, show: mk });
      return;
    }
    if (now - this._lastFloat < 1000 || this.floatCount > 2 || this.annBusy()) return;   // (a plain float never stacks on a message)
    this._lastFloat = now;
    mk();
  }

  // ms (optional): a short banner (combo milestone ~0.8 s) that is dropped, never queued, when another message is up: it can never show a stale value
  banner(text, level = 1, ms = 0) {
    const t = String(text);
    if (this._comboMsg(t)) return;
    const count = /^\d+$/.test(t);   // countdown digits replace each other instantly
    this._say('c', {
      text: t, prio: level >= 4 ? 3 : level >= 2 ? 2 : 1, ms: ms || (count ? 900 : 1400), count, drop: !!ms,
      show: () => {
        const b = document.createElement('div');
        b.className = `b l${level}${count ? ' cnt' : ''}`;
        b.textContent = t;
        if (ms) b.style.animationDuration = ms + 'ms';
        this.el.banner.innerHTML = '';
        this.el.banner.appendChild(b);
        const tm = setTimeout(() => { if (b.parentNode) b.remove(); }, (ms || 1400) + 150);   // (the fade ends at opacity 0 but the node stayed: gone for good)
        return () => { clearTimeout(tm); b.getAnimations?.().forEach((an) => an.cancel()); b.style.opacity = '0'; this.el.banner.innerHTML = ''; };
      },
    });
  }

  // ---------- v2 HUD API ----------

  // ---- buff cards: icon + radial countdown top-right, a 1 s fly-in card at the top edge on add ----
  buffAdd(id, icon, name, secs) {
    id = String(id);
    let b = this.buffMap.get(id);
    if (!b) {
      const el = document.createElement('div');
      el.className = 'buff';
      el.style.setProperty('--bc', buffColor(id));
      el.style.setProperty('--p', '1');
      el.innerHTML = '<span class="bi"></span>';
      setIcon(el.firstChild, icon || '✨');
      el.setAttribute('aria-label', name || id);
      this.el.buffs.appendChild(el);
      b = { el, q: 72, total: secs, low: false };
      this.buffMap.set(id, b);
      this._chipsTouch();
    } else {
      b.total = secs; b.q = 72; b.low = false;
      b.el.classList.remove('low', 'out');
      b.el.style.setProperty('--p', '1');
    }
    try { meta.track('buff', { id }); } catch { /* ignore */ }
    snd('chime');
    // fly-in card
    if (!this.el.hud.classList.contains('rush')) this._say('c', { text: 'buff:' + name, prio: 2, ms: 1000, drop: true, show: () => this._buffCardNow(b, icon, name, secs) });
  }

  _buffCardNow(b, icon, name, secs) {
    {
      const card = document.createElement('div');
      card.className = 'buff-card';
      const ic = document.createElement('div'); ic.className = 'bc-i'; ic.textContent = icon || '✨';
      const tx = document.createElement('div');
      const nm = document.createElement('div'); nm.className = 'bc-n'; nm.textContent = name || '';
      const sb = document.createElement('div'); sb.className = 'bc-s'; sb.textContent = `${fmtClock(secs)} SÜRESİNCE`;
      tx.appendChild(nm); tx.appendChild(sb);
      card.appendChild(ic); card.appendChild(tx);
      const r = b.el.getBoundingClientRect();
      const W = window.innerWidth || 390;
      card.style.setProperty('--dx', `${Math.round(r.left + r.width / 2 - W / 2)}px`);
      card.style.setProperty('--dy', `${Math.round(r.top + r.height / 2 - 188)}px`);
      card.addEventListener('animationend', () => card.remove());
      this.el.buffFly.appendChild(card);
    }
  }

  // list = [{id, left, total}] every ~0.25 s
  buffTick(list) {
    if (!list) return;
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      const b = this.buffMap.get(String(it.id));
      if (!b) continue;
      const total = it.total > 0 ? it.total : b.total || 1;
      const q = Math.round(clamp01(it.left / total) * 72);
      if (q !== b.q) { b.q = q; b.el.style.setProperty('--p', String(q / 72)); }
      const low = it.left > 0 && it.left <= Math.min(8, total * 0.3); // 90 s cards blink for their last 8 s, a 5 s power-up only at the very end
      if (low !== b.low) { b.low = low; b.el.classList.toggle('low', low); }
    }
  }

  buffRemove(id) {
    id = String(id);
    const b = this.buffMap.get(id);
    if (!b) return;
    this.buffMap.delete(id);
    b.el.classList.remove('low');
    b.el.classList.add('out');
    setTimeout(() => b.el.remove(), 320);
  }

  // ---- RUN-START PERK picker (Rush): 3 big cards, one tap, auto-picks a random one after `secs`; the runner waits meanwhile ----
  runnerPerkPick(perks, onPick, secs = 6) {
    if (this._perkEl) { clearTimeout(this._perkTm); clearInterval(this._perkIv); this._perkEl.remove(); this._perkEl = null; }
    if (!perks || !perks.length) return;
    secs = Math.min(secs, 3.5);   // PLAY -> run: the pick never holds the player for 6 s (the timeout is a random card anyway)
    const root = document.createElement('div');
    root.className = 'perk-pick';
    root.style.gridTemplateColumns = `repeat(${perks.length}, 1fr)`;
    const h = document.createElement('div'); h.className = 'pp-h'; h.textContent = 'YETENEK SEÇ';
    root.appendChild(h);
    let done = false;
    const pick = (id) => {
      if (done) return; done = true;
      clearTimeout(this._perkTm); clearInterval(this._perkIv);
      root.classList.add('out'); setTimeout(() => root.remove(), 220);
      this._perkEl = null;
      snd('chime');
      onPick && onPick(id);
    };
    for (const p of perks) {
      const c = document.createElement('button');
      c.className = 'buff-card perk-card';
      c.innerHTML = '<div class="bc-i"></div><div><div class="bc-n"></div><div class="bc-s"></div></div>';
      setIcon(c.children[0], p.icon);
      c.querySelector('.bc-n').textContent = p.name;
      c.querySelector('.bc-s').textContent = p.desc;
      c.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); pick(p.id); });
      root.appendChild(c);
    }
    const bar = document.createElement('div'); bar.className = 'pp-bar'; bar.innerHTML = '<i></i>';
    root.appendChild(bar);
    const fill = bar.firstChild;
    document.body.appendChild(root);
    this._perkEl = root;
    const t0 = performance.now();
    fill.style.width = '100%';
    this._perkIv = setInterval(() => { fill.style.width = Math.max(0, 100 - ((performance.now() - t0) / (secs * 10))) + '%'; }, 100);
    this._perkTm = setTimeout(() => pick(perks[Math.floor(Math.random() * perks.length)].id), secs * 1000);   // timeout = a random card, never always the same
  }

  runnerMutator(text, title) {
    let el = this._mutChip;
    if (!text) { if (el) el.classList.add('hidden'); return; }
    if (!el) { el = this._mutChip = document.createElement('div'); el.className = 'mut-chip'; this.el.hud.appendChild(el); }
    el.textContent = text; el.title = title || '';
    this._chipsTouch();
    el.classList.remove('hidden');
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    clearTimeout(this._mutT);
    this._mutT = setTimeout(() => el.classList.add('hidden'), 5000);   // the weekly-mutator chip is a hello, not a permanent HUD item
  }

  runnerCoach(key, step = 0, passed = 0) {
    if (!key) {
      this._coachKey = null;
      this._ecoach?.classList.add('hidden');
      return;
    }
    if (key === this._coachKey) return;
    this._coachKey = key;
    const el = this._hudEl('coach', '<strong></strong><div><b></b><small></small></div><i><em></em><em></em><em></em></i>');
    const [icon, label, detail] = {
      yeti: ['!', "YETİ'DEN KAÇ!", 'Üç hareket öğren'],
      left: ['←', 'SOLA KAYDIR', 'Altınları takip et'],
      right: ['→', 'SAĞA KAYDIR', 'Altınları takip et'],
      grow: ['❄', 'KAR TOPLA', 'Mavi karla büyü'],
      jump: ['↑', 'ŞİMDİ ZIPLA', 'Yukarı kaydır'],
      bar: ['↓', 'BARA HAZIRLAN', 'Altından geçeceksin'],
      duck: ['↓', 'ŞİMDİ EĞİL', 'Aşağı kaydır'],
      clear: ['✓', passed === 7 ? 'KUSURSUZ!' : 'HARİKA!', '+5 ❄'],
      miss: ['↻', 'DEVAM ET!', ['Kutunun yanından geç', 'Engele yaklaşınca zıpla', 'Bara yaklaşınca eğil'][step]],
    }[key];
    el.className = 'coach ' + key;
    el.firstChild.textContent = icon;
    el.children[1].firstChild.textContent = tr(keyText(label));
    el.children[1].lastChild.textContent = tr(keyText(detail));
    Array.from(el.lastChild.children).forEach((pip, i) => {
      pip.className = (passed & (1 << i)) ? 'done' : i === step && key !== 'miss' ? 'now' : '';
    });
  }

  // set-piece name strip ("BUZ TÜNELİ"): its own element, so combo toasts / banners never swallow it
  runnerSection(text) {
    let e = this._secEl;
    if (!e) { e = this._secEl = document.createElement('div'); e.className = 'sec-strip'; this.el.hud.appendChild(e); }
    e.textContent = text;
    e.classList.remove('on'); void e.offsetWidth; e.classList.add('on');
  }

  runnerPerkIcon(icon, name) {
    let el = this._perkIco;
    if (!icon) { if (el) el.classList.add('hidden'); return; }
    if (!el) {
      el = this._perkIco = document.createElement('div');
      el.className = 'perk-ico';
      this.el.hud.appendChild(el);
    }
    setIcon(el, icon);
    const pn = document.createElement('span'); pn.className = 'pn'; pn.textContent = name || ''; el.appendChild(pn);
    el.classList.add('say'); clearTimeout(this._perkSayT); this._perkSayT = setTimeout(() => el.classList.remove('say'), 3500);   // the name shows for 3.5 s, then only the icon stays
    this._chipsTouch();
    el.setAttribute('aria-label', name || '');
    el.classList.remove('hidden');
  }

  buffClear() {
    for (const b of this.buffMap.values()) b.el.remove();
    this.buffMap.clear();
    if (this.el.buffs) this.el.buffs.innerHTML = '';
  }

  // ---- turn cue: a big chevron on the turn side in the bottom corner; pulses faster as the corner nears ----
  turnCue(dir, urgency = 0) {
    const el = this.el.turn;
    if (!dir) {
      if (this._tcDir) { this._tcDir = 0; this._tcU = -1; el.classList.add('hidden'); }
      return;
    }
    const d = dir < 0 ? -1 : 1;
    const u = Math.round(clamp01(urgency) * 10) / 10;
    if (d !== this._tcDir) {
      this._tcDir = d;
      el.className = d < 0 ? 'tc-l' : 'tc-r';
      this._tcU = -1;
    }
    if (u !== this._tcU) {
      this._tcU = u;
      el.style.setProperty('--tcp', `${(0.8 - 0.58 * u).toFixed(2)}s`);
    }
  }
  runnerTurn(dir) { this.turnCue(dir || 0, this._tcU > 0 ? this._tcU : 0.3); }
  runnerTurnOk(dir) {
    const el = this.el.turn;
    if (!dir) return;
    snd('turn');
    this.turnCue(dir, 1);
    el.classList.add('ok');
    clearTimeout(this._tcOkT);
    this._tcOkT = setTimeout(() => { el.classList.remove('ok'); this.turnCue(0); }, 450);
  }

  // ---- hunger / size meter: blue -> red, pulses when warn ----
  hunger(frac, warn = false) {
    if (!this._hgOn) {
      this._hgOn = true;
      this._hgQ = -1; this._hgHue = -1; this._hgWarn = false; this._hgShow = true;
      this.el.hunger.classList.remove('hidden');
      this.el.hud.classList.add('has-hunger');
    }
    const f = clamp01(frac);
    const q = Math.round(f * 100);
    if (q !== this._hgQ) {
      this._hgQ = q;
      this.el.hgFill.style.setProperty('--f', String(q / 100));
      const hue = Math.round(205 * clamp01((f - 0.1) / 0.55) / 4) * 4;
      if (hue !== this._hgHue) { this._hgHue = hue; this.el.hgFill.style.setProperty('--hc', `hsl(${hue} 88% 56%)`); }
    }
    const w = !!warn;
    if (w !== this._hgWarn) { this._hgWarn = w; this.el.hunger.classList.toggle('warn', w); }
    const sh = w || f < 0.5;   // a full meter is noise: it only shows once food is actually running low
    if (sh !== this._hgShow) { this._hgShow = sh; this.el.hunger.classList.toggle('hidden', !sh); }
  }
  hungerHide() {
    if (!this._hgOn) return;
    this._hgOn = false;
    this._hgWarn = false;
    this.el.hunger.classList.add('hidden');
    this.el.hunger.classList.remove('warn');
    this.el.hud.classList.remove('has-hunger');
  }

  // ---- stomp combo: small 'EZ x3!' above the ball ----
  stompCombo(n) {
    const el = this.el.stomp;
    if (!(n > 0)) { el.classList.add('hidden'); el.classList.remove('pop'); return; }
    const now = performance.now();
    if (now - this._stompAt < 60) return;
    this._stompAt = now;
    try { meta.track('stomp', { combo: n }); } catch { /* ignore */ }
    snd('stomp', n - 1);
    el.textContent = n > 1 ? `EZ x${n}!` : 'EZ!';
    el.classList.remove('hidden', 'pop');
    void el.offsetWidth;
    el.classList.add('pop');
    clearTimeout(this._stompT);
    this._stompT = setTimeout(() => { el.classList.add('hidden'); el.classList.remove('pop'); }, 950);
  }

  // ---- ÇIĞ SONSUZ HUD ----
  // d = {tons, dist, tierName, frac (progress to the next tier), best}
  cigHud(d) {
    if (!d) return;
    const c = this._cg;
    if (this.el.cigHud.classList.contains('hidden')) {
      this.el.cigHud.classList.remove('hidden');
      this.el.hud.classList.add('cig-endless');
      this.el.level.textContent = 'ÇIĞ SONSUZ';
      this._cgFirst = (save.cigEndlessRuns?.() || 0) < 3;   // first runs: no record line (one big number, nothing to compare yet)
    }
    // numbers are compared first (no Intl formatting / string building on frames where nothing visible changed)
    const kg = Math.round((d.tons || 0) * 1000);
    if (kg !== c.kg) { c.kg = kg; const ts = fmtTons(kg / 1000); this.el.tons.textContent = ts; this.lastTonsText = ts; }
    const tnRaw = d.tierName || '';
    if (tnRaw !== c.tnRaw) { c.tnRaw = tnRaw; this.el.cgTn.textContent = UP(tnRaw); }
    const q = Math.round(clamp01(d.frac) * 100);
    if (q !== c.fill) { c.fill = q; this.el.cgFill.style.setProperty('--f', String(q / 100)); }
    const dm = Math.round(d.dist || 0);
    if (dm !== c.dm) { c.dm = dm; this.el.cgDist.textContent = `${fmtN(dm)} m`; }
    const bv = d.best && typeof d.best === 'object' ? d.best.tons : d.best;
    const bk = bv > 0 && !this._cgFirst ? Math.round(bv * 1000) : 0;
    if (bk !== c.bk) { c.bk = bk; this.el.cgBest.textContent = bk ? `REKOR ${fmtTons(bk / 1000)}` : ''; }
    // the ladder is the goal: "sıradaki: MEGA ÇIĞ · 12 t" (next tier and the snow tons still missing); nothing on the last tier
    let nx = this.el.cgNext;
    if (!nx) { nx = this.el.cgNext = document.createElement('span'); nx.className = 'cg-nx'; this.el.cgFill.parentNode.appendChild(nx); }   // (inside the tier bar: the bar says what the next tier is and how far)
    const nk = d.nextWord ? 'sıradaki: ' + UP(d.nextWord) + ' · ' + Math.round(d.nextD * 10) / 10 + ' m' : d.nextName ? 'sıradaki: ' + UP(d.nextName) + ' · ' + fmtTons(Math.ceil(d.nextTons || 0)) : '';   // the ladder is the target: "next: BUS · 6 m" (the ball size that swallows it)
    if (nk !== c.nx) { c.nx = nk; nx.textContent = nk; }
  }

  // ---- the avalanche you cannot see yet: dust at the bottom edge that thickens as the gap closes + a gap pill (gap >= 900 = no avalanche)
  cigWave(gap, max) {
    let w = this._cw2;
    const on = gap > 0 && gap < 900;
    if (!w) {
      if (!on) return;
      const root = document.createElement('div');
      root.id = 'cig-wave';
      root.innerHTML = '<div class="cw-dust"></div><div class="cw-wall"><i class="cw-a"></i><i class="cw-b"></i></div>';
      this.el.hud.appendChild(root);
      const mk = document.createElement('i'); mk.className = 'cw-mk'; mk.innerHTML = '<b></b><em></em>';   // the avalanche = a red zone creeping up behind the ball in the top bar (no third bar at the bottom)
      w = this._cw2 = { root, dust: root.firstChild, wall: root.querySelector('.cw-wall'), mk, bar: mk.firstChild, txt: mk.lastChild, g: -1, on: false };
    }
    const host = document.querySelector('#cig-gauge .gb') || this.el.cgFill?.parentNode;
    if (host && w.mk.parentNode !== host) host.appendChild(w.mk);
    if (on !== w.on) { w.on = on; w.root.classList.toggle('on', on); w.mk.classList.toggle('on', on); }
    if (!on) return;
    const g = Math.round(gap);
    if (g === w.g) return;
    w.g = g;
    w.dust.style.opacity = String(Math.round(clamp01((130 - gap) / 115) * 90) / 100);
    // the snow wall: a low rolling band from ~150 m that climbs to ~1/3 of the screen (the ball sits above it) as the gap closes
    const wk = clamp01((170 - gap) / 140);
    w.wall.style.height = (4 + 36 * Math.pow(wk, 1.1)).toFixed(1) + '%';
    w.wall.style.opacity = wk > 0 ? '1' : '0';
    setTf(w.bar, `scaleX(${Math.round(100 * clamp01(1 - gap / Math.max(60, max || 150))) / 100})`);
    setTxt(w.txt, gap < 60 ? g + ' m' : '');
    w.root.classList.toggle('near', gap < 45); w.mk.classList.toggle('near', gap < 45);
  }

  // ---- the size ladder: PENGUEN > ARABA > OTOBÜS > EV > KULE > KASABA; every rung up to your tier is lit, the newest pulses for 3 s
  cigLadder(tier, age) {
    let l = this._cl2;
    if (!l) {
      const root = document.createElement('div');
      root.id = 'cig-ladder';
      this.el.hud.appendChild(root);
      l = this._cl2 = { root, kids: root.children, t: -1, nw: false, w0: -1 };
    }
    const T = Math.min(Math.max(0, tier | 0), LADDER.length - 1), nw = age < 3;
    if (T === l.t && nw === l.nw) return;
    const w0 = Math.max(0, Math.min(T - 2, LADDER.length - 6));   // a 6-rung window that follows the tier past KASABA
    if (w0 !== l.w0) { l.w0 = w0; l.root.innerHTML = LADDER.slice(w0, w0 + 6).map((e) => '<i>' + e[0] + '</i>').join(''); }
    if (T !== l.t) {   // the ladder is a 2 s tier-up flourish, not a permanent row
      l.root.classList.add('show');
      clearTimeout(l.ht); l.ht = setTimeout(() => l.root.classList.remove('show'), 2000);
    }
    l.t = T; l.nw = nw;
    for (let i = 0; i < l.kids.length; i++) { const c = l.kids[i].classList; c.toggle('on', i + l.w0 <= T); c.toggle('new', nw && i + l.w0 === T); }
  }

  // ---- the town-crush counter: a compact ton count under the town pill while the town falls (tons < 0 hides it);
  // it pops only on a big smash, and while it runs the centre combo / milestone call-outs stay quiet (the town is the show)
  cigCrush(tons) {
    let c = this._cc2;
    if (!c) {
      if (tons < 0) return;
      const el = document.createElement('div');
      el.id = 'cig-crush';
      this.el.hud.appendChild(el);
      c = this._cc2 = { el, v: -2, pt: 0 };
    }
    const v = tons < 0 ? -1 : Math.round(tons * 10);
    if (v === c.v) return;
    const big = c.v > 0 && v - c.v >= Math.max(200, c.v * 0.25);   // a tower / castle-sized chunk (>= 20 t and a quarter of the haul so far)
    c.v = v;
    this._crushOn = v >= 0;
    document.body?.classList?.toggle('crush', v >= 0);   // the town finale: the ton counter alone (CSS hides KOMBO and the region title)
    c.el.classList.toggle('on', v >= 0);
    if (v < 0) return;
    odo(c.el, '+' + fmtTons(tons));
    const now = performance.now();
    if (big && now - c.pt > 400) { c.pt = now; c.el.classList.remove('pop'); void c.el.offsetWidth; c.el.classList.add('pop'); }
  }

  cigReset() {
    const choice = document.getElementById('cig-choice');
    if (choice) choice.hidden = true;
    this.cigWave?.(999);
    if (this._cl2) { this._cl2.t = -1; this._cl2.root.classList.remove('show'); }
    this.cigCrush?.(-1);
    this.el.cigHud.classList.add('hidden');
    this.el.hud.classList.remove('cig-endless');
    this._cg = { kg: -1, tnRaw: null, fill: -1, dm: -1, bk: -1, nx: null };
  }

  // ---- ONE announcement scheduler (single source of truth) ----
  // channels: 'c' = centre (banner / tier / big+bad floats), 't' = top toast. One visible message per channel,
  // priority danger 3 > milestone 2 > info 1, >=1.2 s between centre messages, identical text deduped for 3 s,
  // info waiting >2 s (milestones >5 s) is dropped, the previous element is fully cleared before the next shows.
  _say(ch, r) {
    if (this._crushOn && (r.prio || 0) < 3 && !r.count) return;   // town smash: only danger talks over it
    if (ch === 't' && !this.el.hud.classList.contains('hidden')) ch = 'c';   // hyper-casual: while the HUD is up there is ONE transient message at a time (banner and toast share a lane)
    const now = performance.now();
    const D = this._dd || (this._dd = new Map());
    if (r.text && !r.count) {
      const k = ch + r.text, t0 = D.get(k);
      if (t0 !== undefined && now - t0 < 3000) return;
      D.set(k, now);
      if (D.size > 40) for (const [kk, v] of D) if (now - v > 3000) D.delete(kk);
    }
    if (ch === 'c' && this._hold && r.prio < 3 && !r.count) {
      const H = this._heldQ || (this._heldQ = []);
      if (!r.drop && H.length < 3) H.push(r);
      return;
    }
    const st = (this._chs || (this._chs = {}))[ch] || (this._chs[ch] = { cur: null, q: [], t: null, last: -1e9 });
    r.at = now;
    r.gap = ch === 'c' && !r.count ? 1200 : 0;
    if (r.count) { this._annStart(st, r, now); return; }
    const busy = st.cur && now < st.cur.until;
    if (!busy && now - st.last >= r.gap) { this._annStart(st, r, now); return; }
    if (busy && ch === 'c' && r.prio >= 3 && r.prio > st.cur.prio && now - st.last >= 400) { this._annStart(st, r, now); return; }
    if (r.drop) return;
    if (st.q.length >= 4) { const i = st.q.reduce((m, x, j) => (x.prio < st.q[m].prio ? j : m), 0); st.q.splice(i, 1); }
    st.q.push(r);
    this._annSched(st, ch);
  }
  /** runner sets true while a card gate is ahead: low/mid centre messages wait (info is dropped) until released */
  holdCentre(on) {
    this._hold = !!on;
    if (on) return;
    const H = this._heldQ || [];
    this._heldQ = [];
    for (const r of H) this._say('c', r);
  }
  /** true while the centre or top announcement lane is showing something */
  annBusy() {
    const n = performance.now(), c = this._chs || {};
    return !!((c.c && c.c.cur && n < c.c.cur.until) || (c.t && c.t.cur && n < c.t.cur.until));
  }
  _annStart(st, r, now) {
    try { st.cur?.clear?.(); } catch { /* ignore */ }
    let clear = null;
    try { clear = r.show(); } catch { /* ignore */ }
    if (r.prio >= 2 && this.floatCount > 0) for (const f of this.el.floats.querySelectorAll('.float:not(.big):not(.bad)')) f.remove();   // an announcement owns the lane: plain floats (SMASHED +400) leave
    st.cur = { prio: r.prio, until: now + r.ms, clear };
    st.last = now;
  }
  _annSched(st, ch) {
    clearTimeout(st.t);
    const now = performance.now();
    const gap = ch === 'c' ? 1200 : 0;
    const wait = Math.max(st.cur ? st.cur.until : 0, st.last + gap) - now;
    st.t = setTimeout(() => this._annPump(st, ch), Math.max(30, wait + 20));
  }
  _annPump(st, ch) {
    const now = performance.now();
    st.q = st.q.filter((x) => now - x.at < (x.prio >= 3 ? 8000 : x.prio === 2 ? 5000 : 2000));
    if (!st.q.length) return;
    const gap = ch === 'c' ? 1200 : 0;
    if ((st.cur && now < st.cur.until) || now - st.last < gap) { this._annSched(st, ch); return; }
    let bi = 0;
    st.q.forEach((x, i) => { if (x.prio > st.q[bi].prio) bi = i; });
    const r = st.q.splice(bi, 1)[0];
    this._annStart(st, r, now);
    if (st.q.length) this._annSched(st, ch);
  }
  _annReset() {
    this._hold = false; this._heldQ = [];
    for (const k in (this._chs || {})) {
      const st = this._chs[k];
      clearTimeout(st.t);
      try { st.cur?.clear?.(); } catch { /* ignore */ }
      st.cur = null; st.q = []; st.last = -1e9;
    }
    this._dd = new Map();
    clearTimeout(this._cbT);
    const cb = this.el.cigBanner;
    cb.getAnimations?.().forEach((an) => an.cancel());
    cb.classList.remove('on'); cb.classList.add('hidden');
    this.el.banner.innerHTML = '';
    this.el.toastSoft.innerHTML = '';
  }

  cigTier(name) {
    const nm = UP(name || '');
    this._say('c', {
      text: nm, prio: 2, ms: 1350,
      show: () => {
        const el = this.el.cigBanner;
        this.el.cbN.textContent = nm;
        el.getAnimations?.().forEach((an) => an.cancel());
        el.classList.remove('hidden', 'on');
        void el.offsetWidth;
        el.classList.add('on');
        clearTimeout(this._cbT);
        this._cbT = setTimeout(() => { el.classList.remove('on'); el.classList.add('hidden'); }, 1300);
        this.flash('gold');
        try { meta.track('cig_tier', { name: String(name || '') }); } catch { /* ignore */ }
        return () => { clearTimeout(this._cbT); el.getAnimations?.().forEach((an) => an.cancel()); el.classList.remove('on'); el.classList.add('hidden'); };
      },
    });
  }

  // ---- small non-blocking toast (top edge, never in the middle) ----
  toastSoft(text, opts) {
    if (!text || this._comboMsg(String(text))) return;
    const prio = (opts && opts.prio) || (/REKOR|GÖREV|ÇARPAN|Yeni damga|YENİ/i.test(text) ? 2 : 1);
    const hot = this.el.hud && this._cmN > 3 && this.el.hud.classList.contains('rush');
    if (prio < 2 && hot) return;   // no info toasts while a combo runs
    if (opts && opts.info && this._mOn) return;   // one goal at a time: postcard / chapter tips wait for a moment without a mission pill
    this._say('t', { text: String(text), prio, ms: opts && opts.long ? 3000 : 2200, drop: !!(opts && opts.drop), show: () => this._toastNow(text, opts) });
  }
  _toastNow(text, opts) {
    const box = this.el.toastSoft;
    box.querySelectorAll('.ts').forEach((e) => { e.getAnimations?.().forEach((an) => an.cancel()); e.remove(); });
    const d = document.createElement('div');
    d.className = (opts && opts.long ? 'ts long' : 'ts') + (opts && opts.prio >= 3 ? ' p3' : '');
    const ico = opts && opts.icon;
    if (ico) { const i = document.createElement('span'); i.className = 'ti'; i.textContent = ico; d.appendChild(i); }
    const t = document.createElement('span');
    t.textContent = text;
    d.appendChild(t);
    d.addEventListener('animationend', () => d.remove());
    setTimeout(() => d.remove(), box.classList.contains('res') ? 6300 : opts && opts.long ? 3300 : 2200);   // (the result screen: a quest chip stays 6 s)
    box.appendChild(d);
    return () => { d.getAnimations?.().forEach((an) => an.cancel()); d.style.opacity = '0'; d.remove(); };
  }

  // Rival overtake ticker: a small chip under the score (slides in 150 ms, holds 1.2 s); gold for the podium. null hides it.
  runnerTicker(text, gold) {
    let el = this._tkEl;
    if (!text) { if (el) el.classList.remove('on'); clearTimeout(this._tkTm); return; }
    if (!el) { el = this._tkEl = document.createElement('div'); el.className = 'rk-tick'; document.body.appendChild(el); }
    el.textContent = tr(text);
    el.classList.toggle('gold', !!gold);
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(this._tkTm); this._tkTm = setTimeout(() => el.classList.remove('on'), 1350);
  }

  // ---- first-run tutor card (top edge). card = {icon, title, text} or null ----
  runnerTutor(card, onTap) {
    const el = this.el.tutor;
    if (!el) return;
    if (!card) { el.classList.add('hidden'); this._tutorTap = null; return; }
    el.querySelector('.tt-icon').textContent = card.icon || '';
    el.querySelector('.tt-title').textContent = card.title || '';
    el.querySelector('.tt-text').textContent = card.text || '';
    this._tutorTap = onTap || null;
    el.classList.remove('hidden');
  }

  // ---------- legacy ÇIĞ levels ----------
  showResult({ title, pct, stars, tons, sub, coins, hasNext, endless, dist, distance, best, isBest, newBest, cause, tip, tierName, onRevive }, sfx) {
    this.clearTimers();
    this.buffClear();
    this.hungerHide();
    this.cigReset();
    this.hideRunnerRevive();
    this.hint(false);
    const isEndless = !!(endless || dist != null || distance != null || tierName);
    this.el.toastSoft.classList.add('res');
    this.el.hud.classList.add('hidden');
    this.el.result.classList.remove('hidden');
    this.el.result.classList.toggle('runner', isEndless); // hides the star row
    this.el.result.dataset.t = performance.now();
    this.el.result.classList.remove('rr');
    this.el.next.classList.remove('revive');
    this.el.next.classList.add('next');
    this.el.retry.classList.remove('hidden');
    this.retryLabel('');
    this.el.resBadge.textContent = 'YENİ REKOR!';
    this.el.menuBtn.classList.remove('hidden');
    this.reviveFn = null;
    this.el.resCoins.classList.toggle('hidden', !coins);
    this.el.resCoins.innerHTML = coins ? `❄️ +${fmtN(coins)}` : '';
    const dt = runnerDeathText(cause);
    const rec = !!(isBest || newBest);
    let runs = 9; try { runs = save.runsTotal(); } catch { /* keep */ }
    const early = runs <= 2;   // see showRunnerResult: a first result is score, record, one goal, RETRY
    const mrep = this.missionBlock(null);
    if (runs < 4) { mrep.html = ''; mrep.notices = mrep.notices.filter((x) => x.kind !== 'mission' && x.kind !== 'missionset'); }

    if (isEndless) {
      const dd = dist != null ? dist : distance || 0;
      const bt = best && typeof best === 'object' ? best.tons : best;
      const bd = best && typeof best === 'object' ? best.dist : 0;
      this.el.resTitle.textContent = cause && DEATH[cause] ? dt.title : title || dt.title;
      this.el.resBadge.classList.toggle('hidden', !rec);
      this.el.resLabel.textContent = tierName ? 'ulaşılan kademe: ' + UP(tierName) : 'çığ boyutu';
      this.el.resSub.textContent = rec ? '' : bt > 0 ? `REKOR ${fmtTons(bt)}${bd > 0 ? ` · ${fmtN(bd)} m` : ''}` : sub || '';
      this.el.next.classList.add('hidden');
      if (early) for (const id of ['btn-card', 'btn-share']) { const b = document.getElementById(id); if (b) b.style.display = 'none'; }
      if (!early) this.shareCardBtn({ mode: 'ÇIĞ', big: fmtTons(tons), unit: tierName ? String(tierName) : 'çığ boyutu', isRec: rec, challenge: 'Beni geçebilir misin? 🏔️' });
      let html = (!rec && (tip || dt.tip)) ? `<div class="rx-dim">${tip || dt.tip}</div>` : '';
      if (!early && (this._bestCombo || 0) >= 3) html += `<div class="rx-line rx-combo">\u{1F525} EN \u0130Y\u0130 KOMBO x${this._bestCombo}</div>`;
      html += mrep.html + this.goalBlock(coins, early);
      this.el.resExtra.innerHTML = html;
      this.el.resExtra.classList.toggle('hidden', !html);
      this.lanternLine();
      this.resultFx(rec);
      this.goalAnimate();
      this.el.resPct.classList.toggle('long', fmtTons(tons).length > 7);
      this.countUp(tons, (v) => { this.el.resPct.textContent = fmtTons(v); this.el.resTons.textContent = `${fmtN(dd * (v / Math.max(tons, 0.0001)))} m`; }, 1200, { tick: true, done: () => this.resultScoreDone(rec) });
      this.flushNotices(mrep.notices);
      return;
    }

    { const cb = document.getElementById('btn-card'); if (cb) cb.style.display = 'none'; const os = document.getElementById('btn-share'); if (os) os.style.display = ''; }
    this.el.resPct.classList.remove('long');
    this.el.resBadge.classList.add('hidden');
    this.el.resTitle.textContent = title;
    this.el.resSub.textContent = sub || '';
    this.el.resLabel.textContent = 'kasaba yıkıldı';
    this.el.next.textContent = 'SONRAKİ KASABA ▶';
    this.el.next.classList.toggle('hidden', !hasNext);
    const lh = mrep.html + this.goalBlock(coins, early);
    this.el.resExtra.innerHTML = lh;
    this.el.resExtra.classList.toggle('hidden', !lh);
    this.lanternLine();
    this.goalAnimate();
    const spans = this.el.resStars.children;
    for (const s of spans) s.classList.remove('on');
    // Count the numbers up: the payoff should feel like a slot machine.
    this.countUp(1, (_, e) => {
      this.el.resPct.textContent = `%${Math.round(pct * 100 * e)}`;
      this.el.resTons.textContent = fmtTons(tons * e);
    }, 1100);
    for (let i = 0; i < stars; i++) {
      this.timers.push(setTimeout(() => { spans[i].classList.add('on'); sfx?.star(i); }, 500 + i * 380));
    }
    this.flushNotices(mrep.notices);
  }

  clearTimers() {
    for (const t of this.timers) clearTimeout(t);
    this.timers.length = 0;
    cancelAnimationFrame(this.raf);
  }

  toast(text) {
    this.el.toast.textContent = text;
    this.el.toast.classList.add('on');
    clearTimeout(this.toastT);
    this.toastT = setTimeout(() => this.el.toast.classList.remove('on'), 1600);
  }

  showPause(on) { this.el.pause.classList.toggle('hidden', !on); }

  setToggle(name, on) { this.el[name].classList.toggle('off', !on); }

  debug(text) {
    this.el.debug.classList.remove('hidden');
    this.el.debug.textContent = text;
  }
}

UI.prototype.runnerDeathText = runnerDeathText;
