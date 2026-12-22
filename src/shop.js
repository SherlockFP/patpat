// Customization shop: full-screen DOM overlay ("DOLAP") for ball skins, snow trails and the other cosmetics (power upgrades live on the GÜÇ screen, menus.js openPower).
//
//   const close = openShop({ save, onClose, onSelect });
//
// Styles live in shop.css (imported by main.js). Portrait-phone first.
// Buying: save.spend(price) -> save.own(kind,id) -> save.select(kind,id) -> onSelect(kind,id).
// Items are sorted by rarity (SIRADAN -> NADİR -> EPİK -> EFSANE), then price. Items with unlock.secret stay
// hidden ("GİZLİ", name and look concealed) until save.isOwned(kind, id) becomes true.
import { getLang, t as tr } from './i18n.js';
import { SKINS, SKIN_SETS, ABILITIES, TRAILS, RARITY, sortCatalog } from './skins.js';
import { KINDS, BUNDLES as SETS, catalog, itemOf } from './cosmetics.js';
import { stageOf } from './effectballs.js';
import { meta, ACHIEVEMENTS, UPGRADES as POWER_UPGRADES, earnProgress } from './meta.js';
import { seededPick, seenSet, SEEN_KEY, nextGoal, vitrinInfo } from './menus.js';   // (the lobby's shop helpers live in menus.js: the wardrobe itself is a lazy chunk)

// Star-gated items unlock with ÇIĞ level stars + MACERA stars (the finite ÇIĞ levels are no longer the only way to earn them).
function starsOf(sv) {
  let n = 0;
  try { n += sv.totalStars(); } catch { /* ignore */ }
  try { n += meta.campaign().totalStars || 0; } catch { /* ignore */ }
  return n;
}


// ---- skins earned by playing (unlock.earn): the sentence on the card and where GİT takes you ----
const CARD_NAME = { pirate: 'Korsan Koyu', istanbul: 'İstanbul Boğazı', candy: 'Şeker Diyarı', town: 'Kasaba', kapadokya: 'Kapadokya', volcano: 'Volkan' };
const HOUSE = ['Konak', 'Fırın', 'Kızak Atölyesi', 'Çikolata Evi', 'Kayak Okulu', 'Hamam', 'Postane', 'Gözlemevi'];
export const earnText = (e, need) => ({
  card: () => `${CARD_NAME[e.k] || e.k} posta kartını bul`, level: () => `Seviye ${e.n} ol`, village: () => `Yeti Köyü: ${HOUSE[e.k]} Sv ${e.n}`,
  cig: () => `${e.n} dağı bitir`, arena: () => `Arenada ${e.n} kütleye ulaş`, act: () => `Macerada ${e.n}. perdeyi bitir`, kabus: () => `${e.n} KÂBUS tacı kazan`,
  zones: () => `Rush'ta ${e.n} gizli geçit bul`, eggs: () => `${e.n} sır keşfet`, set: () => `Setin diğer ${need} parçasını topla`,
  lantern: () => `${e.n} fener yak`,
}[e.t])();
const GO = { card: 'rush', level: 'rush', village: 'village', cig: 'cig', arena: 'arena', act: 'camp', kabus: 'camp', zones: 'rush', lantern: 'village' };

// ---- YETI PAZARI: 3 weekly offers seeded by the ISO week (same for everyone, refreshes Monday 00:00 local) ----
function isoWeekInfo(d = new Date()) {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = (t.getDay() + 6) % 7; // Mon=0
  t.setDate(t.getDate() - day + 3); // Thursday of this week
  const year = t.getFullYear();
  const jan4 = new Date(year, 0, 4);
  const week = 1 + Math.round(((t - jan4) / 86400000 - 3 + ((jan4.getDay() + 6) % 7)) / 7);
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day + 7);
  return { key: year + '-W' + week, seed: year * 100 + week, msLeft: Math.max(0, next - d) };
}
const BUNDLES = [{ cr: 3, coins: 1500 }, { cr: 5, coins: 2800 }, { cr: 4, coins: 2100 }];
function weeklyOffers(sv, wk) {
  const gate = (it) => it.price > 0 && !(it.unlock && (it.unlock.stars || it.unlock.secret));
  const sPick = seededPick(SKINS.filter(gate), wk.seed);
  const tPick = seededPick(TRAILS.filter(gate), wk.seed + 7);
  const b = BUNDLES[wk.seed % BUNDLES.length];
  const out = [];
  if (sPick) out.push({ id: 'w-skin', kind: 'skin', item: sPick, icon: '👕', name: sPick.name, price: Math.round(sPick.price * 0.6), was: sPick.price, cur: 'coins', tag: offTxt(40) });
  out.push({ id: 'w-bundle', kind: 'bundle', icon: '❄️', name: tr(fmt(b.coins) + ' ❄️ Paketi'), price: b.cr, cur: 'crystals', coins: b.coins, tag: tr('HAFTALIK PAKET') });
  if (tPick) out.push({ id: 'w-trail', kind: 'trail', item: tPick, icon: '✨', name: tPick.name, price: Math.round(tPick.price * 0.6), was: tPick.price, cur: 'coins', tag: offTxt(40) });
  return out;
}
// pazar row labels: the fixed text goes through tr() with the number outside the dictionary key (en_shop.js patterns flip the word order)
const offTxt = (p) => tr(`%${p} İNDİRİM`), wasTxt = (n) => tr('eski fiyat ❄️ ' + fmt(n));
const pzKey = (wk) => 'patpat.pazar.' + wk.key;
function pzBought(wk) { try { return JSON.parse(localStorage.getItem(pzKey(wk)) || '[]'); } catch { return []; } }
function pzMark(wk, id) { try { const a = pzBought(wk); if (!a.includes(id)) a.push(id); localStorage.setItem(pzKey(wk), JSON.stringify(a)); } catch { /* ignore */ } }
const fmtLeft = (ms) => { const m = Math.floor(ms / 60000), d = Math.floor(m / 1440), hh = Math.floor((m % 1440) / 60), mm = m % 60, en = getLang() === 'en'; return d > 0 ? d + (en ? 'd ' : 'g ') + hh + (en ? 'h' : 'sa') : hh + (en ? 'h ' : 'sa ') + String(mm).padStart(2, '0') + (en ? 'm' : 'dk'); };


const fmt = (n) => String(Math.max(0, Math.floor(n))).replace(/\B(?=(\d{3})+(?!\d))/g, getLang() === 'en' ? ',' : '.');

function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function sfx() {
  try { if (typeof window !== 'undefined') window.__cigSfx?.ui?.(); } catch { /* audio is optional */ }
}


function setVars(el, pv) {
  el.style.setProperty('--a', pv.a);
  el.style.setProperty('--b', pv.b);
  if (pv.c) el.style.setProperty('--c', pv.c);
}

// ---- preview decorations: small absolutely positioned parts, driven by CSS custom properties ----
//   behind : children of the ball wrapper, drawn under the disc (they poke out of its edge)
//   inside : children of the clipped disc
const P = (cls, vars) => ({ cls, vars });
const ringOf = (n, cls, make) => Array.from({ length: n }, (_, i) => P(cls, make(i)));
const wobRing = (n, hMin, hRange, from = 0, span = 360) => ringOf(n, 'td', (i) => ({
  '--r': `${Math.round(from + (span / n) * i + (i % 2) * 7)}deg`,
  '--h': `${hMin + ((i * 7) % hRange)}px`,
  '--d': `-${((i * 0.43) % 1.7).toFixed(2)}s`,
}));
const PARTS = {
  shard: { behind: ringOf(14, 'qu', (i) => ({ '--r': `${Math.round((360 / 14) * i)}deg`, '--h': `${14 + ((i * 5) % 9)}px` })) },
  crown: { behind: [-32, -16, 0, 16, 32].map((r, i) => P('dgs crn', { '--x': `${18 + i * 16}%`, '--r': `${r}deg` })) },
  tendrils: { behind: wobRing(11, 14, 9) },
  flame: {
    behind: ringOf(9, 'fl', (i) => ({
      '--r': `${Math.round((360 / 9) * i + (i % 2) * 9)}deg`, '--h': `${20 + ((i * 5) % 9)}px`, '--d': `-${((i * 0.29) % 0.55).toFixed(2)}s`,
    })),
  },
  goo: {
    behind: [
      P('gb', { '--x': '66%', '--y': '-7px', '--w': '15px', '--d': '0s' }),
      P('gb', { '--x': '-7px', '--y': '52%', '--w': '12px', '--d': '-0.7s' }),
      P('gb', { '--x': '78%', '--y': '66%', '--w': '10px', '--d': '-1.3s' }),
    ],
  },
  plasma: { inside: [P('bolt', { '--r': '-12deg', '--d': '0s' }), P('bolt', { '--r': '34deg', '--d': '-0.4s' }), P('bolt', { '--r': '-58deg', '--d': '-0.8s' })] },
  scales: {
    behind: [-30, -15, 0, 15, 30].map((r, i) => P('dgs', { '--x': `${24 + i * 13}%`, '--r': `${r}deg` })),
    inside: [P('dge')],
  },
  panels: { behind: [P('ran')], inside: [P('rv')] },
  quills: {
    behind: [
      ...ringOf(16, 'qu', (i) => ({ '--r': `${Math.round((360 / 16) * i + (i % 2) * 6)}deg`, '--h': `${13 + ((i * 5) % 7)}px` })),
      P('kear', { left: '8px' }), P('kear', { right: '8px' }),
    ],
    inside: [P('kf'), P('ke', { left: '34%' }), P('ke', { left: '58%' }), P('kn')],
  },
  octo: {
    behind: ringOf(7, 'oc', (i) => ({ '--r': `${100 + i * 26}deg`, '--h': `${15 + ((i * 5) % 7)}px`, '--d': `-${((i * 0.37) % 2.1).toFixed(2)}s` })),
    inside: [P('oe', { left: '16%' }), P('oe', { left: '55%' })],
  },
  pumpkin: {
    behind: [P('pst')],
    inside: [P('pe', { left: '22%', top: '28%' }), P('pe', { left: '58%', top: '28%' }), P('pn'), P('pm')],
  },
  zombie: { inside: [P('ze1'), P('ze2'), P('zs'), P('zm')] },
  pentagon: {
    inside: [P('pg'), ...ringOf(5, 'pg o', (i) => ({ '--r': `${i * 72}deg` }))],
  },
  bowl: { inside: [P('bh', { '--x': '36%', '--y': '24%' }), P('bh', { '--x': '56%', '--y': '24%' }), P('bh', { '--x': '46%', '--y': '44%' })] },
  donut: {
    inside: [
      P('dfr'), P('dho'),
      ...[['16%', '30%', '30deg', '#4cd6ff'], ['38%', '14%', '-20deg', '#ffe14a'], ['66%', '20%', '60deg', '#7be07b'], ['76%', '46%', '-35deg', '#fff'],
        ['66%', '74%', '20deg', '#b06cff'], ['40%', '80%', '-50deg', '#ff5c5c'], ['16%', '60%', '75deg', '#ffe14a'], ['28%', '70%', '-10deg', '#fff']]
        .map(([x, y, r, k]) => P('dsp', { '--x': x, '--y': y, '--r': r, '--k': k })),
    ],
  },
  cookie: {
    inside: [['22%', '26%', '10px', '20deg'], ['58%', '18%', '9px', '-30deg'], ['68%', '52%', '10px', '55deg'], ['30%', '56%', '9px', '-10deg'],
      ['52%', '74%', '10px', '35deg'], ['14%', '46%', '7px', '70deg'], ['44%', '40%', '8px', '-60deg']]
      .map(([x, y, w, r]) => P('ck', { '--x': x, '--y': y, '--w': w, '--r': r })),
  },
  fluff: {
    behind: [P('pear', { left: '9px' }), P('pear', { right: '9px' })],
    inside: [P('fe', { left: '28%' }), P('fe', { left: '62%' }), P('fc', { left: '14%' }), P('fc', { left: '68%' }), P('fn')],
  },
  penguin: {
    behind: [P('pfl', { left: '-6px', transform: 'rotate(16deg)' }), P('pfl', { right: '-6px', transform: 'rotate(-16deg)' }), P('pft', { left: '16px' }), P('pft', { right: '16px' })],
    inside: [P('pbe'), P('pey', { left: '34%' }), P('pey', { left: '56%' }), P('pbk')],
  },
};

function makePart(spec) {
  const e = h('i', `pt ${spec.cls}`);
  if (spec.vars) {
    for (const k of Object.keys(spec.vars)) {
      if (k.startsWith('--')) e.style.setProperty(k, spec.vars[k]);
      else e.style[k] = spec.vars[k];
    }
  }
  return e;
}

// the three blotch skins (cow / mushroom / leopard) draw with the 'blotch' preview pattern
const BLOTCH = new Set(['inek', 'mantar', 'leopar']);
// NEW badge = data: an item flagged `new: true` that is not owned and whose id was never shown in the shop yet ('patpat.shopSeen')
const markSeen = (k) => { try { const z = seenSet(); for (const it of catalog(k)) z.add(k + ':' + it.id); localStorage.setItem(SEEN_KEY, JSON.stringify([...z])); } catch { /* ignore */ } };
const HIDDEN = { a: '#3f4f72', b: '#141c30', pattern: 'solid' };

function buildPreview(kind, pv, secret) {
  if (kind === 'trail') {
    const wrap = h('div', `cs-prev trail${pv.glow ? ' glow' : ''}${pv.pattern === 'swirl' ? ' swirl' : ''}${pv.pattern === 'bands' ? ' bands' : ''}`);
    setVars(wrap, pv);
    wrap.appendChild(h('i', 'rib'));
    wrap.appendChild(h('i', 'head'));
    if (secret) wrap.appendChild(h('i', 'cs-q', '?'));
    return wrap;
  }
  const parts = PARTS[pv.pattern] || {};
  const wrap = h('div', `cs-prev ball${pv.glow ? ' glow' : ''}${parts.behind ? ' over' : ''}`);
  setVars(wrap, pv);
  if (parts.behind) for (const p of parts.behind) wrap.appendChild(makePart(p));
  const fill = h('i', `cs-fill p-${pv.pattern || 'solid'}`);
  setVars(fill, pv);
  if (pv.pattern === 'face') {
    fill.appendChild(h('i', 'eye e1'));
    fill.appendChild(h('i', 'eye e2'));
    fill.appendChild(h('i', 'nose'));
    fill.appendChild(h('i', 'mouth'));
  }
  if (parts.inside) for (const p of parts.inside) fill.appendChild(makePart(p));
  wrap.appendChild(fill);
  if (secret) wrap.appendChild(h('i', 'cs-q', '?'));
  return wrap;
}

// flat card icon for the effect kinds (a rotating 3D preview of the selected one sits on top of the list)
const HOP_GLYPH = { star: '★', heart: '♥', diamond: '◆', flower: '✿', dash: '◌', double: '◎', ring: '○' };
const KIND_GLYPH = { stomp: '💥', blast: '🔥', yeti: '👹', death: '💀', hat: '🎩', yacc: '🧣' };
// hats / yeti gear: one icon per shape (fx.m), so the cards are told apart at a glance ('' = none)
const ACC_ICO = { '': '🚫', beanie: '🧢', shades: '🕶️', scarf: '🧣', tophat: '🎩', pirate: '🏴‍☠️', horns: '😈', crown: '👑', halo: '😇' };
const TINTED = { yeti: 1, death: 1, stomp: 1, blast: 1 };
// hue (deg) of '#rrggbb', null for greys (the plain 'std' items keep the untinted glyph)
const hueOf = (hex) => { const n = parseInt(String(hex).slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); if (!(d > 0.15)) return null; return Math.round((mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60); };
function buildFxPreview(kind, it, secret) {
  const pv = secret ? HIDDEN : it.preview;
  const wrap = h('div', `cs-prev fxp${pv.glow ? ' glow' : ''}`);
  setVars(wrap, pv);
  const g = h('i', 'fg', secret ? '?' : kind === 'hop' ? HOP_GLYPH[it.fx.shape] || '○' : kind === 'emote' ? it.fx.e || '😶' : kind === 'hat' || kind === 'yacc' ? it.ico || ACC_ICO[it.fx.m] || KIND_GLYPH[kind] : KIND_GLYPH[kind] || '✨');
  const hu = !secret && TINTED[kind] ? hueOf(pv.b) ?? hueOf(pv.a) : null;
  if (hu !== null) g.style.filter = `sepia(1) saturate(4) hue-rotate(${hu - 40}deg)`;   // sepia lands near 40deg: rotate the glyph onto the item's own colour
  wrap.appendChild(g);
  return wrap;
}
const withFxb = (el, it, secret) => {      // effect balls: animated motes over the thumbnail
  if (!it.fxb || secret) return el;
  el.classList.add('over');
  const f = h('span', `cs-fxb f-${it.fxb.k}`); f.style.setProperty('--fc', it.fxb.c);
  for (let i = 0; i < 4; i++) { const d = h('i'); d.style.setProperty('--x', 20 + i * 20); d.style.setProperty('--d', i * 0.33 + 's'); f.appendChild(d); }
  el.appendChild(f);
  return el;
};
const previewFor = (kind, it, secret) => (kind === 'skin' || kind === 'trail'
  ? withFxb(buildPreview(kind, secret ? HIDDEN : kind === 'skin' && BLOTCH.has(it.id) ? { ...it.preview, pattern: 'blotch' } : it.preview, secret), it, secret)
  : buildFxPreview(kind, it, secret));

// ---- DAILY OFFER (3 items, 20/30/40% off, same for everyone, new at local midnight) and THEME BUNDLES ----
const dayKey = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
const dayLeft = () => { const d = new Date(); return Math.max(0, new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d); };
const buyable = (kd, it) => it.price > 0 && !(it.unlock && (it.unlock.stars || it.unlock.secret || it.unlock.challenge || it.unlock.earn));
export function dailyOffers(sv) {
  let seed = dayKey();
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const all = [];
  for (const kd of KINDS) for (const it of catalog(kd.k)) if (buyable(kd, it)) all.push({ kind: kd.k, it });
  const fresh = all.filter((x) => !sv.isOwned(x.kind, x.it.id));
  const src = fresh.length >= 6 ? fresh : all;
  const out = [], kinds = new Set();
  for (let i = 0; out.length < 3 && i < 60; i++) {
    const p = src[Math.floor(rnd() * src.length)];
    if (out.includes(p) || (kinds.has(p.kind) && i < 40)) continue;
    kinds.add(p.kind); out.push(p);
  }
  const pcts = [20, 30, 40];
  return out.map((p, i) => ({ id: 'd' + i, kind: p.kind, item: p.it, pct: pcts[i], was: p.it.price, price: Math.max(1, Math.round((p.it.price * (100 - pcts[i])) / 100)) }));
}
const dailyKey = () => 'patpat.daily.' + dayKey();
function dailyBought() { try { return JSON.parse(localStorage.getItem(dailyKey()) || '[]'); } catch { return []; } }
function dailyMark(id) { try { const a = dailyBought(); if (!a.includes(id)) a.push(id); localStorage.setItem(dailyKey(), JSON.stringify(a)); } catch { /* ignore */ } }
const BUNDLE_OFF = 25;
export function bundleInfo(sv, b) {
  const pcs = b.pcs.map(([k, id]) => ({ kind: k, it: itemOf(k, id) })).filter((p) => p.it);
  const miss = pcs.filter((p) => !sv.isOwned(p.kind, p.it.id));
  const sum = miss.reduce((a, p) => a + p.it.price, 0);
  return { pcs, miss, have: pcs.length - miss.length, was: sum, price: Math.max(10, Math.round((sum * (100 - BUNDLE_OFF)) / 1000) * 10) };
}

let activeClose = null;
const DENE_SEC = 5;
const MODE_NOTE = { hop: 'YETİ RUSH', stomp: 'YETİ RUSH', blast: 'YETİ RUSH', death: 'YETİ RUSH', yeti: 'YETİ RUSH', yacc: 'YETİ RUSH' };
// set skins that are an upright toy of their own: the hat is put away while they are worn
const SKIN_HIDES = new Set(['midye', 'kumpir', 'dondurma', 'cay_bardagi', 'tezgah', 'topac', 'yayli_kutu', 'ordek', 'ic_ice', 'uctu_uctu', 'oyuncakci',
  'halkali', 'kesif_araci', 'kuyruklu_yildiz', 'tutulma', 'goktasi', 'ay_evresi', 'minik_evren',
  'kaplumbaga', 'salyangoz', 'balon_baligi', 'atesbocegi', 'baykus', 'tirtil', 'dost_konvoyu',
  'dogan_kazan', 'tepegoz', 'golge_feneri', 'ucan_hali', 'yada_tasi', 'senlik_atesi', 'yeti_masali',
  'firtina_bulutu', 'gokkusagi_yagmuru', 'sis_feneri', 'kutup_isigi', 'hortum', 'dort_mevsim', 'yumak', 'caydanlik', 'camasir', 'terlik', 'duduklu', 'sicak_yuva',
  'saat', 'pusula', 'gramofon', 'dolmus', 'dalgic', 'lokomotif', 'kabus_makinesi']);

export function openShop({ save, onClose, onSelect, onGo } = {}) {
  if (activeClose) activeClose();

  const host = document.getElementById('app') || document.body;
  let kind = 'skin';
  let filt = 'all';
  let closed = false;
  let shownCoins = save.coins;
  let raf = 0;
  let pv = null;          // the item shown in the 3D preview
  let pvKey = '';
  let view = null;
  let deneTm = 0;
  const seen0 = seenSet();   // items that were NEW when the shop opened keep their badge until it is closed

  // ---- skeleton ----
  const root = h('div', 'cs-root');
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Dolap');

  const head = h('div', 'cs-head');
  const titles = h('div', 'cs-titles');
  titles.appendChild(h('div', 'cs-title', 'DOLAP'));
  titles.appendChild(h('div', 'cs-sub', 'TOP, İZ, EFEKT VE ŞAPKA'));
  const coins = h('div', 'cs-coins');
  coins.appendChild(h('span', 'ico', '❄️'));
  const coinsNum = h('span', 'num', fmt(shownCoins));
  coins.appendChild(coinsNum);
  const pazarBtn = h('button', 'cs-plus', '+');   // YETİ PAZARI: offers + bundles, behind the coin pill
  pazarBtn.setAttribute('type', 'button');
  pazarBtn.setAttribute('aria-label', 'Pazar');
  pazarBtn.addEventListener('click', () => setTab('pazar'));
  coins.appendChild(pazarBtn);
  const closeBtn = h('button', 'cs-close', '✕');
  closeBtn.setAttribute('type', 'button');
  closeBtn.setAttribute('aria-label', 'Kapat');
  head.appendChild(titles);
  head.appendChild(coins);
  head.appendChild(closeBtn);

  // 4 group tabs that fit a 360 px screen (no sideways scroll); a group with several kinds gets a sub-chip row. PAZAR lives on the coin '+'.
  const tabs = h('div', 'cs-tabs');
  tabs.setAttribute('role', 'tablist');
  const GROUPS = [{ g: 'ball', n: 'TOP', ic: '⚪', ks: ['skin', 'hop', 'blast'] }, { g: 'trail', n: 'İZ', ic: '✨', ks: ['trail', 'stomp', 'death'] }, { g: 'yeti', n: 'YETİ', ic: '👹', ks: ['yeti', 'yacc', 'hat'] }, { g: 'emote', n: 'KUTLAMA', ic: '🎉', ks: ['emote'] }]
    .map((G) => ({ ...G, ks: G.ks.filter((k) => KINDS.some((x) => x.k === k)) })).filter((G) => G.ks.length);
  for (const kd of KINDS) if (!GROUPS.some((G) => G.ks.includes(kd.k))) GROUPS[GROUPS.length - 1].ks.push(kd.k);   // (a new kind is never orphaned)
  const groupOf = (k) => GROUPS.find((G) => G.ks.includes(k)) || null;
  const KEYS = [...KINDS.map((x) => x.k), 'pazar'];
  const tabEl = {}, subEl = {};
  for (const G of GROUPS) {
    const b = h('button', 'cs-tab');
    b.setAttribute('type', 'button');
    b.setAttribute('role', 'tab');
    b.appendChild(h('span', 'ti', G.ic));
    b.appendChild(h('span', 'tn', G.n));
    b.appendChild(h('i', 'cs-dot'));
    b.addEventListener('click', () => setTab(G.last && G.ks.includes(G.last) ? G.last : G.ks[0]));
    tabEl[G.g] = b;
    tabs.appendChild(b);
  }
  const subBar = h('div', 'cs-subs');
  for (const kd of KINDS) {
    const b = h('button', 'cs-chip', kd.n);
    b.setAttribute('type', 'button');
    b.appendChild(h('i', 'cs-dot'));
    b.addEventListener('click', () => setTab(kd.k));
    subEl[kd.k] = b;
  }

  const goalBox = h('div', 'cs-goal');
  // 3D stage: canvas + name / rarity + DENE (try 5 s) + the buy/equip button
  const stage = h('div', 'cs-view');
  const stageCv = h('div', 'cs-stagecv');
  const stageInfo = h('div', 'cs-vinfo');
  const stName = h('div', 'cs-vname');
  const stRar = h('span', 'cs-vrar');
  const stAbil = h('div', 'cs-vabil');
  const stBtns = h('div', 'cs-vbtns');
  const deneBtn = h('button', 'cs-vb dene', 'DENE');
  deneBtn.setAttribute('type', 'button');
  const stBuy = h('button', 'cs-vb buy');
  stBuy.setAttribute('type', 'button');
  stBtns.appendChild(deneBtn);
  stBtns.appendChild(stBuy);
  const stTop = h('div', 'cs-vtop');
  stTop.appendChild(stAbil);
  stTop.appendChild(stName);
  stTop.appendChild(stRar);
  const stHow = h('div', 'cs-vhow');
  stTop.appendChild(stHow);
  stageInfo.appendChild(stTop);
  stageInfo.appendChild(stBtns);
  stage.appendChild(stageCv);
  stage.appendChild(stageInfo);
  const coll = h('div', 'cs-coll');
  const collT = h('div', 'cs-collt');
  const collB = h('div', 'cs-collb');
  const collI = h('i');
  collB.appendChild(collI);
  const gemT = h('span', 'cs-gems');   // the 💎 purse: the header only shows ❄️
  coll.appendChild(gemT);
  coll.appendChild(collT);
  coll.appendChild(collB);
  const filtBar = h('div', 'cs-filt');
  const FILTS = [['all', 'HEPSİ'], ['own', 'SENDE'], ['buy', 'ALINABİLİR'], ['new', 'YENİ']];
  const filtEl = {};
  for (const [k, n] of FILTS) {
    const b = h('button', 'cs-chip' + (k === 'all' ? ' on' : ''), n);
    b.setAttribute('type', 'button');
    b.addEventListener('click', () => { filt = k; for (const f of FILTS) filtEl[f[0]].classList.toggle('on', f[0] === k); scroll.scrollTop = 0; sfx(); render(); });
    filtEl[k] = b;
    filtBar.appendChild(b);
  }
  const scroll = h('div', 'cs-scroll');
  const grid = h('div', 'cs-grid');
  const plist = h('div', 'cs-list');
  const cpBox = h('div', 'cs-coupon hidden');
  scroll.appendChild(cpBox);
  scroll.appendChild(grid);

  root.appendChild(head);
  root.appendChild(tabs);
  root.appendChild(subBar);
  root.appendChild(goalBox);
  root.appendChild(stage);
  if (window.matchMedia?.('(max-width: 359px)').matches) { stAbil.classList.add('below'); root.appendChild(stAbil); }   // (beside the ball it was a 7-line column on 320 px)
  root.appendChild(coll);
  root.appendChild(filtBar);
  root.appendChild(scroll);

  // The game blocks document-level touchmove with preventDefault (to kill iOS rubber-band / zoom);
  // keep it from ever seeing drags that start inside the scroller so native scrolling survives.
  scroll.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });
  tabs.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });

  // ---- coins ----
  function renderGoal() {
    goalBox.innerHTML = '';
    let g = null;
    try { g = nextGoal(save); } catch { g = null; }
    goalBox.classList.toggle('hidden', !g);
    if (!g) return;
    goalBox.classList.toggle('ready', g.ready);
    const gi = h('div', 'gi');
    const gt = h('div', 'gt');
    gt.appendChild(h('span', '', `🎯 ${g.name}`));
    gt.appendChild(h('b', '', g.ready ? 'HAZIR!' : `${fmt(g.have)} / ${fmt(g.price)} ❄️`));
    const gb = h('div', 'gb');
    const bi = h('i');
    bi.style.width = `${Math.round(g.frac * 100)}%`;
    gb.appendChild(bi);
    gi.appendChild(gt);
    gi.appendChild(gb);
    goalBox.appendChild(gi);
  }

  function showCoins(target, animate) {
    const from = shownCoins;
    shownCoins = target;
    renderGoal();
    if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
    if (!animate || from === target || typeof requestAnimationFrame !== 'function') {
      coinsNum.textContent = fmt(target);
      return;
    }
    coins.classList.remove('bump');
    void coins.offsetWidth; // restart the CSS animation
    coins.classList.add('bump');
    const t0 = performance.now();
    const step = (now) => {
      if (closed) return;
      const k = Math.min(1, (now - t0) / 450);
      const e = 1 - Math.pow(1 - k, 3);
      coinsNum.textContent = fmt(Math.round(from + (target - from) * e));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  // ---- item state ----
  const list0 = () => catalog(kind);
  const curId = () => save.selected(kind) || (list0()[0] && list0()[0].id);
  function vitOf(it) { if (kind !== 'skin') return null; const v = vitrinInfo(save); return v && v.id === it.id ? v : null; }
  function basePriceOf(it) { const v = vitOf(it); return v ? v.price : it.price; }
  function priceOf(it) { return save.shopPrice ? save.shopPrice(basePriceOf(it)) : basePriceOf(it); }  // ŞANS ÇARKI coupon applied
  function stateOf(it) {
    const stars = starsOf(save);
    const need = (it.unlock && it.unlock.stars) || 0;
    const secretGate = !!(it.unlock && it.unlock.secret);
    const ch = it.unlock && it.unlock.challenge ? challengeOf(it.unlock.challenge) : null; // GÖREVLER gate (özel ödül)
    const selected = curId() === it.id;
    const owned = selected || save.isOwned(kind, it.id);
    const secret = !owned && secretGate; // hidden until the meta module grants it
    const crown = !!(it.unlock && it.unlock.crown);   // meta.js REWARDS hands it out
    const earn = it.unlock && it.unlock.earn ? { ...earnProgress(it), e: it.unlock.earn } : null;   // earned by playing
    const locked = !owned && (secret || !!ch || crown || !!earn || need > stars);
    const needsBuy = !owned && !locked && (it.price > 0 || it.cr > 0);
    const canAfford = it.cr ? save.crystals() >= it.cr : save.coins >= priceOf(it);
    return { stars, need, selected, owned, locked, secret, needsBuy, canAfford, ch, crown, earn };
  }

  // The challenge behind a locked item: its title, text and progress (value/goal), from the achievements engine.
  function challengeOf(id) {
    const d = ACHIEVEMENTS.find((x) => x.id === id);
    const pr = meta.progress(id);
    return { id, name: d ? d.name : id, desc: d ? d.desc.replace(/\s*\[özel\]/, '') : '', value: pr.value, goal: pr.goal, done: pr.done };
  }

  function flakes(card) {
    for (let i = 0; i < 9; i++) {
      const f = h('span', 'cs-flake', '❄️');
      const a = (i / 9) * Math.PI * 2 + Math.random() * 0.5;
      const d = 56 + Math.random() * 38;
      f.style.setProperty('--dx', `${Math.round(Math.cos(a) * d)}px`);
      f.style.setProperty('--dy', `${Math.round(Math.sin(a) * d * 0.9)}px`);
      card.appendChild(f);
      setTimeout(() => f.remove(), 950);
    }
  }

  function anim(card, cls, ms) {
    card.classList.remove('shake', 'pop', 'ping');
    void card.offsetWidth;
    card.classList.add(cls);
    setTimeout(() => card.classList.remove(cls), ms);
  }

  function act(it, card) {
    const st = stateOf(it);
    if (st.selected) return;
    if (st.locked && st.earn && onGo && GO[st.earn.e.t]) { sfx(); close(); onGo(GO[st.earn.e.t]); return; }
    if (st.locked || (st.needsBuy && !st.canAfford)) {
      sfx();
      anim(card, 'shake', 340);
      return;
    }
    let bought = false;
    if (st.needsBuy) {
      if (!(it.cr ? save.spendCrystals(it.cr) : save.shopCharge ? save.shopCharge(basePriceOf(it)) : save.spend(priceOf(it)))) { anim(card, 'shake', 340); return; }
      save.own(kind, it.id);
      bought = true;
    } else if (!st.owned) {
      save.own(kind, it.id); // free once its star requirement is met
    }
    save.select(kind, it.id);
    sfx();
    pv = it;
    render(it.id, bought);
    showCoins(save.coins, bought);
    gemT.textContent = '💎 ' + save.crystals();
    if (onSelect) onSelect(kind, it.id);
  }

  // label + style of the buy / equip button of an item (cards and the 3D stage share it)
  function btnSpec(it, st) {
    if (st.selected) return { label: 'SEÇİLİ ✓', cls: 'on' };
    if (st.owned) return { label: 'SEÇ', cls: 'pick' };
    if (st.secret) return { label: 'GİZLİ', cls: 'lock' };
    if (st.locked && st.earn) return onGo && GO[st.earn.e.t] ? { label: 'GİT ▶', cls: 'go' } : { label: 'KİLİTLİ', cls: 'lock' };
    if (st.ch) return { label: st.ch.done ? '🏆 Ödülü Başarımlardan al' : '🏆 Görev gerekli', cls: 'lock' };
    if (st.crown) return { label: '👑 Taç ödülü', cls: 'lock' };
    if (st.locked) return { label: `⭐ ${st.need} gerekli`, cls: 'lock' };
    if (st.needsBuy && it.cr) return { label: `💎 ${it.cr}`, cls: st.canAfford ? '' : 'poor' };
    if (st.needsBuy) return { label: `❄️ ${fmt(priceOf(it))}`, was: priceOf(it) < basePriceOf(it) ? basePriceOf(it) : 0, cls: st.canAfford ? '' : 'poor' };
    return { label: 'SEÇ', cls: 'pick' };
  }

  const isNew = (it, st) => !!it.new && !st.owned && !seen0.has(kind + ':' + it.id);

  function makeCard(it, pop, bought) {
    const st = stateOf(it);
    const rar = RARITY[it.rarity] ? it.rarity : 'common';
    const card = h('div', `cs-card r-${rar}${st.selected ? ' sel' : ''}${st.locked ? ' locked' : ''}${st.secret ? ' secret' : ''}${pv && pv.id === it.id ? ' pv' : ''}`);
    card.dataset.id = it.id;
    card.appendChild(previewFor(kind, it, st.secret));
    if (isNew(it, st)) card.appendChild(h('span', 'cs-newtag', 'YENİ'));
    if (MODE_NOTE[kind]) card.appendChild(h('span', 'cs-mode', MODE_NOTE[kind]));
    card.appendChild(h('span', 'cs-rar', RARITY[rar].label));
    card.appendChild(h('div', 'cs-name', st.secret ? '???' : it.name));
    if (kind === 'skin' && ABILITIES[it.id]) card.appendChild(h('span', 'cs-abil-star', '★'));      // the ability text + level live in the 3D stage (equal card heights)
    if (st.locked) {
      const nd = h('div', 'cs-note');
      if (st.ch) { // short: the quest name and its counter (the long sentence lives in the title); one node each so the English translator reads them alone
        nd.appendChild(h('b', '', st.ch.name)); nd.appendChild(document.createTextNode(' 🏆 '));
        nd.appendChild(document.createTextNode(`${fmt(Math.min(st.ch.value, st.ch.goal))}/${fmt(st.ch.goal)}`));
        nd.title = st.ch.desc;
      } else if (st.earn) {
        nd.appendChild(h('span', '', earnText(st.earn.e, st.earn.need)));
        if (st.earn.need > 1) {
          const bar = h('div', 'cs-ebar'), fill = h('i'); fill.style.width = `${Math.round((100 * st.earn.have) / st.earn.need)}%`; bar.appendChild(fill);
          nd.appendChild(bar); nd.appendChild(h('b', '', `${fmt(st.earn.have)}/${fmt(st.earn.need)}`));
        }
      } else if (st.secret) nd.appendChild(h('span', '', 'Gizli ödül'));
      else if (st.crown) nd.appendChild(h('span', '', it.unlock.crown === 'KABUS' ? '40 KABUS tacı' : '10 perde tacı'));
      else nd.textContent = `⭐ ${Math.min(st.stars, st.need)}/${st.need}`;
      card.appendChild(nd);
      card.appendChild(h('span', 'cs-lockbadge', '🔒'));
      if (st.earn) card.classList.add('earn');
    }

    const vt = !st.owned && !st.locked ? vitOf(it) : null;
    if (vt) card.appendChild(h('div', 'cs-note cs-vit', `⭐ VİTRİN -%15 · ⏳ ${fmtLeft(vt.msLeft)}`));
    const sp = btnSpec(it, st);
    const btn = h('button', `cs-btn ${sp.cls}`.trim(), sp.label);
    if (sp.was) btn.prepend(h('s', 'cs-was', fmt(sp.was)));   // the coupon shows as the old price struck through (the banner above the grid explains it)
    btn.setAttribute('type', 'button');
    if (st.selected || (st.locked && sp.cls !== 'go') || sp.cls === 'poor') btn.setAttribute('aria-disabled', 'true');
    btn.addEventListener('click', () => act(it, card));
    card.appendChild(btn);
    card.addEventListener('click', (e) => { if (!e.target.closest('.cs-btn')) selectPv(it); });

    if (pop) {
      card.classList.add(bought ? 'pop' : 'ping');
      if (bought) flakes(card);
    }
    return card;
  }

  // ---- 3D stage ----
  let viewP = null;   // the 3D preview chunk (shopview.js) loads when the wardrobe first shows an item, not with the lobby
  function ensureView() {
    if (view || closed || viewP) return;
    viewP = import('./shopview.js').then((m) => {
      if (closed) return;
      try { view = m.createView(stageCv, save.selected('skin') || 'classic'); } catch { view = null; }
      stage.classList.toggle('nogl', !view);
      pvKey = '';
      if (view) { showPv(); thumbs(); }
    }, () => stage.classList.add('nogl'));
  }
  // set cards show the real 3D toy, one per frame (their packs load as they are needed)
  let thumbRun = 0;
  async function thumbs() {
    const run = ++thumbRun;
    for (const card of [...grid.querySelectorAll('.cs-card[data-set]')]) {
      if (run !== thumbRun || closed || !view) return;
      const url = await view.thumb(card.dataset.id);
      const old = card.querySelector('.cs-prev');
      if (url && old) { const img = h('img', 'cs-prev cs-thumb'); img.src = url; img.alt = ''; old.replaceWith(img); }
      await new Promise((r) => requestAnimationFrame(r));
    }
  }
  let emoteEl = null;
  function emoteDemo() {
    if (emoteEl) emoteEl.remove();
    emoteEl = null;
    if (!pv || kind !== 'emote' || !pv.fx.e) return;
    emoteEl = h('div', `rx-emote ${pv.fx.css}`, pv.fx.e);
    stageCv.appendChild(emoteEl);
  }
  function showPv() {
    ensureView();
    const st = pv ? stateOf(pv) : null;
    const key = kind + ':' + (pv ? pv.id : '') + (st && st.secret ? 's' : '');
    if (view && key !== pvKey) { pvKey = key; view.show(!pv || st.secret ? 'none' : kind, pv); stopDene(); }
    emoteDemo();
    updateStage();
  }
  function updateStage() {
    if (!pv) return;
    const st = stateOf(pv);
    stName.textContent = st.secret ? '???' : pv.name;
    const rar = RARITY[pv.rarity] ? pv.rarity : 'common';
    stRar.textContent = RARITY[rar].label;
    stRar.className = 'cs-vrar r-' + rar;
    stAbil.textContent = '';
    const ab = kind === 'skin' && !st.secret ? ABILITIES[pv.id] : null;
    if (ab) {
      stAbil.appendChild(h('span', 'cs-abil-b', '★ ABİLİTE'));
      stAbil.appendChild(document.createTextNode(' '));
      stAbil.appendChild(h('span', '', ab.icon));
      stAbil.appendChild(document.createTextNode(' '));
      stAbil.appendChild(h('span', '', ab.text));
      try { const si = meta.shardInfo(pv.id); if (si) { if (ab.myth) { stAbil.appendChild(document.createTextNode(' · ')); stAbil.appendChild(h('span', '', 'EVRİM ' + (stageOf(si.level) + 1) + '/3')); } stAbil.appendChild(document.createTextNode(' · ')); stAbil.appendChild(h('span', '', si.max ? `★ Sv ${si.level}/5 · MAKS` : `★ Sv ${si.level}/5 · 🧩 ${si.shards}/${si.next}`)); } } catch { /* ignore */ }
    }
    const sp = btnSpec(pv, st);
    stBuy.textContent = sp.label;
    if (sp.was) stBuy.prepend(h('s', 'cs-was', fmt(sp.was)));
    stBuy.className = `cs-vb buy ${sp.cls}`.trim();
    stBuy.setAttribute('aria-disabled', st.selected || (st.locked && sp.cls !== 'go') || sp.cls === 'poor' ? 'true' : 'false');
    stHow.textContent = st.locked && st.earn ? earnText(st.earn.e, st.earn.need) : kind === 'skin' && pv.set && SKIN_HIDES.has(pv.id) ? 'Bu topta şapka görünmez' : '';
  }
  function selectPv(it) {
    if (pv && pv.id === it.id) return;
    pv = it;
    for (const c of grid.children) c.classList.toggle('pv', c.dataset.id === it.id);
    sfx();
    showPv();
  }
  function stopDene() { clearInterval(deneTm); deneBtn.textContent = 'DENE'; deneBtn.classList.remove('busy'); }
  deneBtn.addEventListener('click', () => {
    if (!pv || deneBtn.classList.contains('busy')) return;
    sfx();
    let n = DENE_SEC;
    deneBtn.classList.add('busy');
    deneBtn.textContent = '⏱ ' + n;
    if (view) view.dene(true);
    emoteDemo();
    deneTm = setInterval(() => { n--; if (n <= 0 || closed) stopDene(); else deneBtn.textContent = '⏱ ' + n; }, 1000);
  });
  stBuy.addEventListener('click', () => { if (pv) act(pv, stage); });

  function render(popId, bought) {
    renderGoal();
    const G0 = groupOf(kind);
    if (G0) G0.last = kind;
    for (const G of GROUPS) tabEl[G.g].classList.toggle('on', G === G0);
    pazarBtn.classList.toggle('on', kind === 'pazar');
    subBar.textContent = '';
    if (G0 && G0.ks.length > 1) for (const k of G0.ks) { subEl[k].classList.toggle('on', k === kind); subBar.appendChild(subEl[k]); }
    subBar.classList.toggle('hidden', !G0 || G0.ks.length < 2);
    const itemTab = kind !== 'pazar';
    stage.classList.toggle('hidden', !itemTab);
    coll.classList.toggle('hidden', !itemTab);
    filtBar.classList.toggle('hidden', !itemTab);
    refreshDots();
    if (kind === 'pazar') { cpBox.classList.add('hidden'); renderPazar(); return; }
    if (plist.parentNode) { plist.remove(); scroll.appendChild(grid); }
    const all = sortCatalog(catalog(kind));
    const own = (it) => { const st = stateOf(it); return st.owned; };
    const n0 = all.filter(own).length;
    gemT.textContent = '💎 ' + save.crystals();
    collT.textContent = `KOLEKSİYON ${n0}/${all.length} · %${Math.round((n0 / Math.max(1, all.length)) * 100)}`;
    collI.style.width = `${Math.round((n0 / Math.max(1, all.length)) * 100)}%`;
    const list = all.filter((it) => {
      if (filt === 'all') return true;
      const st = stateOf(it);
      return filt === 'own' ? st.owned : filt === 'buy' ? st.needsBuy && st.canAfford : isNew(it, st);
    });
    if (!pv || !all.includes(pv)) pv = all.find((it) => it.id === curId()) || all[0];
    grid.innerHTML = '';
    const cp = save.coupon ? save.coupon() : null;
    cpBox.textContent = cp ? tr(`🎟️ İLK EŞYAN -%${cp.pct}!`) : '';   // ONE line for the welcome coupon instead of a tag on every price
    cpBox.classList.toggle('hidden', !cp);
    // set shelves first: each says how far you are
    const sets = kind === 'skin' ? SKIN_SETS.filter((s) => s.built) : [];
    for (const s of sets) {
      const mine = list.filter((it) => it.set === s.id);
      if (!mine.length) continue;
      const rows = all.filter((it) => it.set === s.id), got = rows.filter(own).length;
      const head = h('div', 'cs-shelf');
      head.appendChild(h('b', '', s.name)); head.appendChild(h('span', 'md', s.mode)); head.appendChild(h('em', '', `${got}/${rows.length}`));
      const bar = h('div', 'cs-ebar'), fill = h('i'); fill.style.width = `${Math.round((100 * got) / rows.length)}%`; bar.appendChild(fill); head.appendChild(bar);
      grid.appendChild(head);
      for (const it of SKINS) if (mine.includes(it)) { const c = makeCard(it, it.id === popId, bought); c.dataset.set = s.id; grid.appendChild(c); }
    }
    const rest = list.filter((it) => !sets.some((s) => s.id === it.set));
    if (sets.length && rest.length) grid.appendChild(h('div', 'cs-shelf', 'DİĞER TOPLAR'));
    for (const it of rest) grid.appendChild(makeCard(it, it.id === popId, bought));
    if (!list.length) grid.appendChild(h('div', 'cs-empty', 'Burada henüz bir şey yok.'));
    showPv();
    thumbs();
  }

  // red dot on a tab while it still holds items that are new to the player (data: item.new, not owned, not seen)
  function refreshDots() {
    const live = seenSet();
    const fresh = (k) => k !== kind && catalog(k).some((it) => it.new && !save.isOwned(k, it.id) && !live.has(k + ':' + it.id));
    for (const kd of KINDS) subEl[kd.k].classList.toggle('dot', fresh(kd.k));
    for (const G of GROUPS) tabEl[G.g].classList.toggle('dot', G.ks.some(fresh));
  }

  // ---- PAZAR: daily offer, theme bundles, weekly offers ----
  let pzTimer = 0;
  const miniOf = (k, it) => { const w = h('div', 'ui mini'); w.appendChild(previewFor(k, it, false)); return w; };
  function offerRow(prev, name, desc, price, cur, done, doneLabel, onBuy) {
    const gem = cur === 'gem';   // the crystal shelf: no coupon
    const op = !gem && save.shopPrice ? save.shopPrice(price) : price;
    const afford = gem || cur === 'crystals' ? save.crystals() >= op : save.coins >= op;
    const row = h('div', 'cs-up');
    row.appendChild(prev);
    const mid = h('div', 'um');
    mid.appendChild(h('div', 'un', name));
    { const ud = h('div', 'ud'); String(desc).split(' · ').forEach((p, i) => { if (i) ud.appendChild(document.createTextNode(' · ')); ud.appendChild(h('span', '', p)); }); mid.appendChild(ud); }
    row.appendChild(mid);
    const btn = h('button', done ? 'cs-btn on' : 'cs-btn' + (afford ? '' : ' poor'), done ? doneLabel : (gem || cur === 'crystals' ? '💎 ' + op : '❄️ ' + fmt(op)));
    if (!done && op < price) btn.prepend(h('s', 'cs-was', fmt(price)));
    btn.setAttribute('type', 'button');
    if (!done) btn.addEventListener('click', () => {
      let ok = false;
      try { ok = afford && (gem ? save.spendCrystals(price) : save.shopCharge ? save.shopCharge(price, cur === 'crystals' ? 'crystals' : 'coins') : (cur === 'crystals' ? save.spendCrystals(price) : save.spend(price))); if (ok) onBuy(); } catch { ok = false; }
      if (!ok) { anim(row, 'shake', 340); sfx(); return; }
      sfx();
      showCoins(save.coins, true);
      renderPazar();
    });
    row.appendChild(btn);
    return row;
  }
  function renderPazar() {
    if (grid.parentNode) { grid.remove(); scroll.appendChild(plist); }
    const keep = scroll.scrollTop;
    plist.innerHTML = '';
    const wk = isoWeekInfo();
    const bought = pzBought(wk);
    clearInterval(pzTimer);
    // crystal shelf: the only place 💎 buy something that stays
    const gh = h('div', 'cs-sec', 'KRİSTAL RAFI');
    gh.appendChild(h('span', 'cs-left', '💎 ' + save.crystals()));
    plist.appendChild(gh);
    for (const [k, list] of [['skin', SKINS], ['trail', TRAILS]]) for (const it of list) if (it.cr) plist.appendChild(offerRow(miniOf(k, it), it.name, RARITY[it.rarity].label, it.cr, 'gem', save.isOwned(k, it.id), 'SENDE ✓', () => save.own(k, it.id)));
    // daily offer
    const dh = h('div', 'cs-sec', 'GÜNÜN FIRSATI');
    const dl = h('span', 'cs-left', '⏳ ' + fmtLeft(dayLeft()));
    dh.appendChild(dl);
    plist.appendChild(dh);
    const db = dailyBought();
    for (const o of dailyOffers(save)) {
      const done = db.includes(o.id) || save.isOwned(o.kind, o.item.id);
      plist.appendChild(offerRow(miniOf(o.kind, o.item), o.item.name, offTxt(o.pct) + ' · ' + wasTxt(o.was), o.price, 'coins', done, 'SENDE ✓', () => { save.own(o.kind, o.item.id); dailyMark(o.id); }));
    }
    // theme bundles
    plist.appendChild(h('div', 'cs-sec', 'SETLER'));
    for (const b of SETS) {
      const bi = bundleInfo(save, b);
      const prev = h('div', 'ui set');
      for (const p of bi.pcs) prev.appendChild(miniOf(p.kind, p.it));
      const done = bi.miss.length === 0;
      plist.appendChild(offerRow(prev, b.name, tr(`${bi.have}/${bi.pcs.length} parça`) + ' · ' + tr(`%${BUNDLE_OFF} SET İNDİRİMİ`), bi.price, 'coins', done, 'TAMAM ✓', () => { for (const p of bi.miss) save.own(p.kind, p.it.id); }));
    }
    // weekly offers
    const hd = h('div', 'cs-sec', 'YETİ PAZARI');
    const left = h('span', 'cs-left', '⏳ ' + fmtLeft(wk.msLeft));
    hd.appendChild(left);
    plist.appendChild(hd);
    pzTimer = setInterval(() => { if (closed || kind !== 'pazar') { clearInterval(pzTimer); return; } const w = isoWeekInfo(); left.textContent = '⏳ ' + fmtLeft(w.msLeft); dl.textContent = '⏳ ' + fmtLeft(dayLeft()); if (w.key !== wk.key) renderPazar(); }, 30000);
    for (const o of weeklyOffers(save, wk)) {
      const done = bought.includes(o.id) || (o.kind !== 'bundle' && save.isOwned(o.kind, o.item.id));
      const desc = o.tag + ' · ' + (o.kind === 'bundle' ? tr('💎 ' + o.price + ' karşılığı') : wasTxt(o.was));
      plist.appendChild(offerRow(o.kind === 'bundle' ? h('div', 'ui', o.icon) : miniOf(o.kind, o.item), o.name, desc, o.price, o.cur, done, o.kind === 'bundle' ? 'ALINDI ✓' : 'SENDE ✓',
        () => { if (o.kind === 'bundle') save.addCoins(o.coins); else save.own(o.kind, o.item.id); pzMark(wk, o.id); }));
    }
    plist.appendChild(h('div', 'cs-sec', 'Her pazartesi yeni teklifler gelir.'));
    scroll.scrollTop = keep;
  }

  function setTab(k) {
    if (k === kind) return;
    stopDene();
    markSeen(kind);
    kind = k;
    filt = 'all';
    for (const f of FILTS) filtEl[f[0]].classList.toggle('on', f[0] === 'all');
    pv = null; pvKey = '';
    scroll.scrollTop = 0;
    sfx();
    render();
  }

  // ---- close ----
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  function close() {
    if (closed) return;
    closed = true;
    if (activeClose === close) activeClose = null;
    document.removeEventListener('keydown', onKey);
    if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
    clearInterval(pzTimer);
    clearInterval(deneTm);
    if (kind !== 'pazar') markSeen(kind);
    if (view) { view.dispose(); view = null; }
    root.remove();
    if (onClose) onClose();
  }
  closeBtn.addEventListener('click', () => { sfx(); close(); });
  document.addEventListener('keydown', onKey);

  host.appendChild(root);
  render();
  activeClose = close;
  try {
    const want = localStorage.getItem('patpat.shopTab'); // menu chips: 'pazar' | 'skin' | ... ; the result screen sends 'kind:id' through patpat.shopItem
    if (want) { localStorage.removeItem('patpat.shopTab'); if (KEYS.includes(want)) setTab(want); }
    const wi = localStorage.getItem('patpat.shopItem');
    if (wi) {
      localStorage.removeItem('patpat.shopItem');
      const [wk2, wid] = wi.split(':');
      const it = itemOf(wk2, wid);
      if (it && KEYS.includes(wk2)) {
        if (wk2 !== kind) setTab(wk2);
        pv = it; pvKey = '';
        render(wid);
        const c = grid.querySelector(`[data-id="${wid}"]`);
        if (c && c.scrollIntoView) c.scrollIntoView({ block: 'center' });
      }
    }
  } catch { /* ignore */ }
  return close;
}
