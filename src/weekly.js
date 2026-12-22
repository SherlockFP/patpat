// weekly.js — HAFTANIN KASABASI: one strange mountain a week, the same for everyone (the ISO week is the seed). Lazy chunk.
// No server: the best score and the medals are this device's own. 3 counted tries a week; after that it is practice.
// plan.week carries the run: begin() counts a try, tick()/draw() run the week's rule (cigplus), finish() pays the medals.
import { dagPlan, TOWN_THEMES, townTheme } from './cigplan.js';
import { CFG } from './config.js';

export const TRIES = 3, KEY = 'patpat.cigweek';
export const MEDALS = [
  { pct: 60, icon: '🥉', name: 'BRONZ', coins: 100, crystals: 0 },
  { pct: 80, icon: '🥈', name: 'GÜMÜŞ', coins: 200, crystals: 2 },
  { pct: 95, icon: '🥇', name: 'ALTIN', coins: 300, crystals: 5 },
];
const WEEK = 7 * 864e5, MON0 = 4 * 864e5;   // (1970-01-05 was a Monday)
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/** 'YYYY-Www' of a date (the local calendar day, as runner/rivals.js weekKey) */
export function weekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const y = d.getUTCFullYear();
  return y + '-W' + String(Math.ceil(((d - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7)).padStart(2, '0');
}
const weekNo = (key) => {   // weeks since 1970: consecutive weeks give consecutive numbers, so 8 rules never repeat within 8 weeks
  const [y, w] = [+key.slice(0, 4), +key.slice(6)];
  const jan4 = Date.UTC(y, 0, 4), mon1 = jan4 - ((new Date(jan4).getUTCDay() || 7) - 1) * 864e5;
  return Math.round((mon1 + (w - 1) * WEEK - MON0) / WEEK);
};
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ (h >>> 13)) >>> 0; };

// ---- the eight rules: what you DO changes, not only numbers. sky = scenery theme, town = TOWN_THEMES id
const playing = (g) => g.G.state === 'play' && !g.G.finalBroken;
export const RULES = [
  { id: 'ay', icon: '🌙', name: 'AY HAFTASI', line: 'Top kendi zıplar: inişini yemeğin üstüne ayarla.', place: 'Krateri', sky: 'space', town: 'colony',
    apply: (P) => { P.gravK = 0.45; },
    tick(g, dt, S) {
      const b = g.ball;
      if (!playing(g) || b.airborne || (S.t += dt) < 2.4) return;
      S.t = 0; b.airborne = true; b.airTime = 0; b.vy = CFG.gravity * 0.45 * 0.75; g._h('sfx', 'whoosh');
    } },
  { id: 'tente', icon: '⛺', name: 'TENTE HAFTASI', line: 'Tentelerden sek: aynı hatta üç kez üst üste.', place: 'Pazarı', sky: 'dawn', town: 'ski',
    apply: (P) => { P.rule = 'awn'; } },
  { id: 'ikiz', icon: '🪞', name: 'İKİZ HAFTASI', line: 'İkizin karşı tarafta yer: çift halkadan geç.', place: 'Aynası', sky: 'ayna', town: 'castle',
    apply: (P) => { P.rule = 'twin'; P.gates = P.gates.map((g) => ({ ...g, minR: g.minR * 1.11 })); P.finale = { ...P.finale, minR: P.finale.minR * 1.11 }; } },
  { id: 'buz', icon: '🧊', name: 'BUZ HAFTASI', line: 'Yol cam gibi: top kayar, erken dön.', place: 'Geçidi', sky: 'saray', town: 'alpine',
    apply: (P) => { P.rule = 'ice'; } },
  { id: 'firtina', icon: '💨', name: 'FIRTINA HAFTASI', line: 'Rüzgâr 3 saniye iter: ona karşı tut.', place: 'Burnu', sky: 'liman', town: 'harbour',
    apply: (P) => { P.gust = true; } },
  { id: 'bowling', icon: '🎳', name: 'BOWLİNG HAFTASI', line: 'Yokuştan dev toplar geliyor: kaç, küçüğünü yut.', place: 'Yokuşu', sky: 'neon', town: 'metro', special: 2 },
  { id: 'altin', icon: '✨', name: 'ALTIN YAĞMURU', line: 'Gökten altın top düşer: işaretli yere yetiş.', place: 'Tepesi', sky: 'sunset', town: 'kaplica',
    tick(g, dt, S) {
      const b = g.ball, w = g.world;
      if (S.gold > 0) {
        S.gold -= dt;
        if (b.d >= S.d - b.r) {
          if (Math.hypot(b.x - S.x, b.d - S.d) < 1.6 * b.r + 1) {
            b.setRadius(Math.min(Math.cbrt(1.08) * b.r, g.L.rCap), true); b.punch(0.18);
            g.G.comboCoins = (g.G.comboCoins | 0) + 8;
            g._msg(3, '✨ ALTIN TOP! +8 ❄️');
            g._h('sfx', 'milestone', 3); g._h('haptic', 'success'); g._h('flash', 'gold');
            g._h('burst', S.x, w.groundY(S.x, S.d) + b.r, S.d, 24, 0xffd45a, 10 + b.r, 0.3 + b.r * 0.08, 8);
          }
          S.gold = 0;
        }
      }
      if (!playing(g) || (S.t += dt) < 6) return;
      S.t = 0; S.n++;
      S.d = b.d + Math.max(40, 2.4 * b.speed);
      S.x = ((hash(S.key + S.n) % 1000) / 1000 - 0.5) * 1.3 * w.halfWidth(S.d);
      S.gold = 3;
    },
    draw(g, So, Gl, TP, t, S) {
      if (!(S.gold > 0)) return;
      const b = g.ball, gy = g.world.groundY(S.x, S.d), R = Math.max(1, 0.75 * b.r), y = gy + R + Math.max(0, S.gold - 1.4) * 8 * R;
      So.emit(TP.sphere, S.x, y, -S.d, t * 3, R, R, R, 0, 0, 1, 0.76, 0.12, 1);
      Gl.emit(TP.ring, S.x, gy + 0.2, -S.d, 0, R * (2 + 0.2 * Math.sin(t * 9)), R, R * (2 + 0.2 * Math.sin(t * 9)), Math.PI / 2, 0, 1, 0.66, 0, 1);
      Gl.emit(TP.lane, S.x, gy + 0.15, -S.d, 0, 2.4 * R, 1, 2.4 * R, 0, 0, 1, 0.8, 0.1, 0.45);
    } },
  { id: 'barut', icon: '🎆', name: 'BARUT HAFTASI', line: 'Kasabada her üç evden biri havai fişekçi: zincir yap!', place: 'Meydanı', sky: 'nightcity', town: 'downtown',
    tick(g, dt, S) {
      const I = g.world.townInfo;
      if (!I || S.town === I) return;
      S.town = I;
      let k = 0;
      for (const p of g.world.statics) if (p.twn && !p.lad && !p.kule && !p.kale && !p.hot && k++ % 3 === 0) p.hot = 'fire';
    },
    draw(g, So, Gl, TP, t) {
      const b = g.ball, U = g.world.townInfo?.U;
      if (!U) return;
      let left = 9;   // (the nearest few: the dynamic mesh is shared)
      for (const p of g.world.statics) {
        if (!left) break;
        if (!p.alive || p.hot !== 'fire' || p.d < b.d || p.d > b.d + 40 * U) continue;
        left--;
        // a tall pink rocket with a gold head on every roof that will go off
        const k = 1 + 0.12 * Math.sin(t * 8 + p.d), y = p.y + p.h;
        So.emit(TP.sphere, p.x, y + 1.2 * U, -p.d, 0, 0.22 * U, 1.2 * U, 0.22 * U, 0, 0, 3, 0.2, 0.5, 1);   // (> 1: the night lights dim a lit colour by half)
        So.emit(TP.sphere, p.x, y + 2.7 * U, -p.d, t * 3, 0.55 * U * k, 0.55 * U * k, 0.55 * U * k, 0, 0, 3, 2.4, 0.2, 1);
      }
    } },
];
const ADJ = ['Deli', 'Uykulu', 'Şen', 'Yaman', 'Tombul', 'Şaşkın', 'Parlak', 'Gizli', 'Coşkun', 'Kıvrak', 'Sakar', 'Cingöz'];
const DIAL = [8, 9, 11, 12];   // the mountain the week is built on: the same for everyone, never a boss (x5) or a TERS (x7) one
// a town with skyscrapers only for the domino finale (no region uses this theme id)
const metroTheme = () => ({ ...TOWN_THEMES.find((t) => t.id === 'downtown'), id: 'metro', houses: ['apartment', 'skyscraper', 'house_tall', 'apartment', 'shop'] });

export function weekMeta(key) {
  const h = hash(key), idx = ((weekNo(key) % RULES.length) + RULES.length) % RULES.length, rule = RULES[idx];
  return { key, rule, name: ADJ[h % ADJ.length] + ' ' + rule.icon + ' ' + rule.place, title: ADJ[h % ADJ.length] + ' ' + rule.place, n: DIAL[(h >>> 8) % DIAL.length], week: +key.slice(6) };
}

export function weekPlan(key = weekKey()) {
  const m = weekMeta(key), R = m.rule, h = hash(key);
  const seed = (h - (h % 6) + 6 + (R.special ?? 3)) >>> 0;   // (cigplan DAILY_SPECIAL[seed % 6]: 2 = bowling, 3 = none)
  const base = dagPlan(m.n, { daily: true, seed });
  const theme = R.town === 'metro' ? metroTheme() : TOWN_THEMES.find((t) => t.id === R.town) || townTheme(m.n);
  const S = { t: 0, n: 0, gold: 0, x: 0, d: 0, key, town: null };
  const P = {
    ...base, daily: false, label: 'HAFTANIN KASABASI', name: m.title,
    town: { ...base.town, theme, name: m.title + ' Kasabası' },
    intro: { icon: R.icon, text: R.line },
    week: {
      key, id: R.id, icon: R.icon, sky: R.sky, weekNo: m.week,
      get best() { return readWeek(key).best; },
      begin: () => beginTry(key),
      tick: R.tick ? (g, dt) => R.tick(g, dt, S) : null,
      draw: R.draw ? (g, So, Gl, TP, t) => R.draw(g, So, Gl, TP, t, S) : null,
      again: () => weekPlan(key),
      finish: (result, save) => finishWeek(P, result, save),
    },
  };
  R.apply?.(P);
  return P;
}

// ---- this device's record: { 'YYYY-Www': { tries, best (0..100), medal (0..3 paid) } }
function readAll() {
  const out = {};
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    for (const k of Object.keys(raw || {})) {
      const e = raw[k];
      if (/^\d{4}-W\d{2}$/.test(k) && e && typeof e === 'object') out[k] = { tries: clamp(e.tries | 0, 0, 999), best: clamp(e.best | 0, 0, 100), medal: clamp(e.medal | 0, 0, 3) };
    }
  } catch { /* a broken key is an empty history */ }
  return out;
}
export const readWeek = (key) => readAll()[key] || { tries: 0, best: 0, medal: 0 };
function writeWeek(key, e) {
  const all = readAll();
  all[key] = e;
  const keys = Object.keys(all).sort();
  while (keys.length > 104) delete all[keys.shift()];
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* private mode */ }
}

/** a run starts: { counted, left } (the try is taken now: quitting a run does not give it back) */
export function beginTry(key) {
  const e = readWeek(key), counted = e.tries < TRIES;
  e.tries++;
  writeWeek(key, e);
  return { counted, no: Math.min(e.tries, TRIES), left: Math.max(0, TRIES - e.tries) };
}

/** a run ended: counts it (if it was one of the 3), pays each new medal once. save = { addCoins, addCrystals } */
export function finishWeek(plan, { pct }, save) {
  const key = plan.week.key, e = readWeek(key), counted = e.tries <= TRIES && e.tries > 0;
  const p = clamp(Math.floor(pct + 0.01), 0, 100), prevBest = e.best;
  let coins = 0, crystals = 0;
  const got = [];
  if (counted) {
    e.best = Math.max(e.best, p);
    for (let i = e.medal; i < MEDALS.length && e.best >= MEDALS[i].pct; i++) { coins += MEDALS[i].coins; crystals += MEDALS[i].crystals; got.push(MEDALS[i]); e.medal = i + 1; }
    writeWeek(key, e);
  }
  if (coins) save?.addCoins(coins);
  if (crystals) save?.addCrystals(crystals);
  return { counted, pct: p, best: e.best, newBest: e.best > prevBest, medal: e.medal, got, coins, crystals, left: Math.max(0, TRIES - e.tries) };
}

/** past and present weeks this device played, newest first */
export const history = () => Object.entries(readAll()).sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([key, e]) => ({ ...weekMeta(key), ...e }));

// ---- the card at the top of the ÇIĞ map
export function card(open, onPlay) {
  const key = weekKey(), m = weekMeta(key), e = readWeek(key), left = Math.max(0, TRIES - e.tries);
  const h = (tag, css, text) => { const x = document.createElement(tag); if (css) x.style.cssText = css; if (text !== undefined) x.textContent = text; return x; };
  const b = h('button', 'display:flex;align-items:center;gap:10px;width:100%;margin-top:6px;padding:8px 10px;border:2px solid #17345c;border-radius:16px;background:linear-gradient(90deg,#fff3c4,#ffd27a);color:#17345c;font-family:inherit;text-align:left;text-shadow:none;-webkit-text-stroke:0;box-shadow:0 3px 0 #a85a00' + (open ? '' : ';filter:grayscale(1);opacity:.75'));
  b.type = 'button';
  b.className = 'wk-card';
  const tx = h('span', 'flex:1;min-width:0;line-height:1.2');
  tx.append(
    h('small', 'display:block;font-size:11px;font-weight:900;color:#8a4a00;opacity:1', 'HAFTANIN KASABASI'),
    h('b', 'display:block;font-size:16px;color:#17345c', m.rule.name),
    h('small', 'display:block;font-size:12px;font-weight:800;color:#17345c;opacity:1', open ? m.rule.line : "DAĞ 3'ü bitirince açılır"),
  );
  const side = h('span', 'display:flex;flex-direction:column;align-items:center;font-weight:900;font-size:12px;white-space:nowrap');
  side.append(
    h('span', 'font-size:16px;letter-spacing:1px', MEDALS.map((x, i) => (i < e.medal ? x.icon : '▫️')).join('')),
    h('span', '', e.tries ? 'rekor %' + e.best : 'yeni!'),
    h('span', '', left ? left + '/' + TRIES + ' hak' : 'antrenman'),
  );
  b.append(h('span', 'font-size:30px', m.rule.icon), tx, side);
  b.addEventListener('click', () => { if (open) onPlay(weekPlan(key)); });
  return b;
}
