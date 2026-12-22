// lantern.js — KÖYÜ IŞIT: the 100 lanterns, the purpose of the whole game. Lanterns are not a currency: they are a pure function of progress
// that already exists (a save that played before has them at once). Only what was SHOWN is stored (patpat.fener). Node check: scripts/check-lantern.mjs.
export const TOTAL = 100, FEAST_AT = 90;
export const SOURCES = [
  { id: 'cig', max: 40, name: 'ÇIĞ KASABALARI', how: 'Her dağ kasabası 1 fener' },
  { id: 'macera', max: 20, name: 'MACERA PATRONLARI', how: 'Her Yeti patronu 1 fener' },
  { id: 'rush', max: 18, name: 'YETİ RUSH BÖLGELERİ', how: 'Gördüğün her bölge 1 fener' },
  { id: 'arena', max: 10, name: 'ARENA', how: 'İlk maç, kütle hedefleri, seri, liderlik, kürsü' },
  { id: 'koy', max: 8, name: 'KÖY BİNALARI', how: 'Kurduğun her bina 1 fener' },
  { id: 'usta', max: 4, name: 'USTA İŞİ', how: 'Her moddan bir büyük başarı' },
];
export const MASS = [50, 100, 200, 400, 700, 1000];
// at: lanterns; gift: [kind, id] granted through the save (ids of another package: a lantern-glow prize stands in while the id is unknown)
export const CHAPTERS = [
  { at: 5, name: 'İlk Işık', gift: ['trail', 'gold'] },
  { at: 15, name: 'Fırının Kokusu', gift: ['skin', 'dogan_kazan'] },
  { at: 30, name: 'Kapı Komşusu', gift: ['skin', 'tepegoz'] },
  { at: 45, name: 'Postacının Yolu', gift: ['skin', 'golge_feneri'] },
  { at: 60, name: 'Yetinin Mektubu', gift: ['skin', 'ucan_hali'] },
  { at: 75, name: 'Hazırlık', gift: ['skin', 'yada_tasi'] },
  { at: 90, name: 'KIŞ ŞENLİĞİ', gift: ['skin', 'senlik_atesi'] },
  { at: 100, name: 'Bütün Fenerler', gift: ['skin', 'yeti_masali'] },
];
export const PRIZE_GEMS = 5;   // the lantern-glow prize

const n0 = (v) => { const x = Math.floor(Number(v)); return x > 0 ? x : 0; };
const safe = (f, d) => { try { return f() ?? d; } catch { return d; } };

/** Read the progress flags out of meta + save (every read may fail on an old or broken save). get = localStorage reader. */
export function lanternFacts(meta, save, get = (k) => globalThis.localStorage?.getItem(k)) {
  const done = (id) => safe(() => meta.progress(id).done, false);
  const stars = safe(() => meta.campaign().stars, {});
  return {
    towns: n0(safe(() => save.cigCleared(), 0)),
    bosses: Array.from({ length: 20 }, (_, i) => (stars[(i + 1) * 5] ? 1 : 0)),
    cards: n0(safe(() => meta.cards().n, 0)),
    mass: n0(safe(() => get('patpat.agar.best'), 0)),
    streak: done('ch_streak5'), lead: done('ch_arenaLead'), top3: safe(() => meta.progress('ch_podium3').value > 0, false),
    levels: safe(() => meta.village().slots.map((s) => n0(s.level)), []),
    feats: [done('flatten'), done('act_perfect'), done('lg_cig'), done('ch_podium3')],
  };
}

const seq = (k, max) => Array.from({ length: max }, (_, i) => i < k);
/** { n, lit: { source id: [bool] } } */
export function lanterns(f) {
  const lit = {
    cig: seq(f.towns, 40),
    macera: Array.from({ length: 20 }, (_, i) => !!f.bosses?.[i]),
    rush: seq(f.cards, 18),
    arena: [f.mass > 0, ...MASS.map((m) => f.mass >= m), !!f.streak, !!f.lead, !!f.top3],
    koy: Array.from({ length: 8 }, (_, i) => (f.levels?.[i] | 0) > 0),
    usta: Array.from({ length: 4 }, (_, i) => !!f.feats?.[i]),
  };
  let n = 0;
  for (const s of SOURCES) for (const v of lit[s.id]) if (v) n++;
  return { n, lit };
}

const FEAT = [['cig', 'Bir kasabayı tamamen yık'], ['macera', 'Bir perdeyi kusursuz bitir'], ['rush', 'Rush’ta Çığ ligine çık'], ['arena', 'Arenada 3 kez kürsüye çık']];
/** The next unlit lantern of a source: { src, text, mode (which unlock it needs), slot? } or null when the source is done / not reachable. */
export function nextIn(f, src, slots = []) {
  const L = lanterns(f).lit[src];
  const i = L ? L.indexOf(false) : -1;
  if (i < 0) return null;
  if (src === 'cig') return { src, mode: 'cig', text: `DAĞ ${i + 1} kasabası` };
  if (src === 'macera') return { src, mode: 'map', text: `Bölüm ${(i + 1) * 5} patronu` };
  if (src === 'rush') return { src, mode: 'rush', text: 'Rush’ta yeni bir bölge' };
  if (src === 'arena') return { src, mode: 'arena', text: i === 0 ? 'ilk Arena maçı' : i <= MASS.length ? `Arenada ${MASS[i - 1]} kütle` : ['5’li yutma serisi', 'Arenada lider ol', 'Arenada ilk 3'][i - 1 - MASS.length] };
  if (src === 'koy') {   // only a plot that can be built now
    const s = slots.filter((x) => x.open && !x.level && x.cost).sort((a, b) => a.cost - b.cost)[0];
    return s ? { src, mode: 'rails', text: 'köyde yeni bina', slot: s.id, cost: s.cost } : null;
  }
  return { src, mode: FEAT[i][0] === 'macera' ? 'map' : FEAT[i][0], feat: i, text: FEAT[i][1] };
}

const ORDER = ['rush', 'cig', 'macera', 'koy', 'arena', 'usta'];
/** What the strip offers: the player's own pick, else the mode played last, every third visit another open one. open(mode) -> bool. */
export function pickNext(f, { pick, last, visit = 0, slots = [], open = () => true } = {}) {
  const all = ORDER.map((s) => nextIn(f, s, slots)).filter((x) => x && open(x.mode));
  if (!all.length) return null;
  const own = all.find((x) => x.src === pick);
  if (own) return own;
  const mine = all.find((x) => x.src === last);
  const others = all.filter((x) => x !== mine && x.src !== 'usta');
  if (mine && (visit % 3 !== 2 || !others.length)) return mine;
  return others.length ? others[visit % others.length] : all[0];
}

/** Which source a "last played" record (menus LM_KEY) means. */
export const srcOfLast = (l) => ({ rush: 'rush', cigL: 'cig', cigE: 'cig', arena: 'arena', camp: 'macera' })[l?.k] || 'rush';

// ---------- what was shown ----------
const KEY = 'patpat.fener';
export function fenerState() {
  try { const s = JSON.parse(globalThis.localStorage.getItem(KEY)); return s && typeof s === 'object' ? s : null; } catch { return null; }
}
export function setFener(patch) {
  const s = { seen: 0, paid: {}, ...fenerState(), ...patch };
  try { globalThis.localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ }
  return s;
}

/** Pay every chapter reached and not yet paid: [{ chapter, got: true (the item) | false (the glow prize) }]. exists(kind, id) -> in the catalogue. */
export function claimChapters(n, { save, meta, exists }) {
  const s = fenerState(), paid = { ...s?.paid }, out = [];
  for (const c of CHAPTERS) {
    if (n < c.at || paid[c.at]) continue;
    paid[c.at] = 1;
    const [kind, id] = c.gift;
    const item = exists(kind, id) && (kind === 'skin' || !save.isOwned(kind, id));   // (meta.js grants a lantern skin the moment it is earned: still this chapter's gift)
    save.own(kind, id);   // (an id of the skin package: owned already when it lands)
    if (!item) safe(() => meta.addCrystals(PRIZE_GEMS), 0);
    out.push({ chapter: c, got: item });
  }
  if (out.length) setFener({ paid });
  return out;
}
