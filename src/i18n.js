// Tiny runtime i18n: Turkish source strings -> English via dictionaries + a DOM translator.
// The dictionaries are every src/i18n/en_*.js (a new file is picked up by itself). The browser loads them lazily, and only for English
// (installI18n() resolves once they are in); node checks read them synchronously at import.
let LAZY = null;
try { LAZY = import.meta.glob('./i18n/en_*.js'); } catch { /* node: no vite transform */ }

const KEY = 'patpat_lang';
const sysLang = () => (String((typeof navigator !== 'undefined' && navigator.language) || '').toLowerCase().startsWith('tr') ? 'tr' : 'en');
let lang = sysLang();
try {
  const s = localStorage.getItem(KEY);
  if (s === 'tr' || s === 'en') lang = s;
} catch { /* ignore */ }
try { document.documentElement.lang = lang; } catch { /* ignore */ }

export function getLang() { return lang; }
export function setLang(l) {
  try { localStorage.setItem(KEY, l === 'en' ? 'en' : 'tr'); } catch { /* ignore */ }
  location.reload();
}

const WORDS = new Map();
const PATTERNS = [];
let ready = false;   // dictionaries merged (until then t() passes text through, unmemoised)
function merge(mods) {
  for (const m of mods) {
    if (m.words) for (const k in m.words) WORDS.set(k.trim(), m.words[k]);
    if (m.patterns) for (const p of m.patterns) PATTERNS.push(p);
  }
  ready = true;
  MEMO.clear();
}
// first match wins for patterns: the original six keep their order, files added later follow alphabetically
const ORDER = ['lantern', 'menus', 'ui', 'runner', 'agar', 'shop', 'goals'];
const rank = (f) => { const k = f.replace(/^.*en_|\.js$/g, ''), i = ORDER.indexOf(k); return (i < 0 ? 'z' : i) + k; };
const byRank = (a, b) => (rank(a) < rank(b) ? -1 : 1);
let loading = null;
function loadDicts() {
  if (!loading) loading = Promise.all(Object.keys(LAZY).sort(byRank).map((k) => LAZY[k]())).then(merge);
  return loading;
}

const HAS_LETTER = /\p{L}/u;
const EDGE = /^([^\p{L}\p{N}]*)([\s\S]*?)([^\p{L}\p{N}]*)$/u;
const MEMO = new Map();
if (!LAZY && lang === 'en' && typeof process !== 'undefined' && process.getBuiltinModule) {   // node (check scripts): require(esm) is synchronous
  const req = process.getBuiltinModule('module').createRequire(import.meta.url), fs = process.getBuiltinModule('fs');
  const dir = req.resolve('./i18n/en_menus.js').replace(/en_menus\.js$/, '');
  merge(fs.readdirSync(dir).filter((f) => /^en_.*\.js$/.test(f)).sort(byRank).map((f) => req(dir + f)));
}

function core(s) {
  const w = WORDS.get(s);
  if (w !== undefined) return w;
  for (let i = 0; i < PATTERNS.length; i++) {
    const p = PATTERNS[i];
    if (!p[0].test(s)) continue;
    const r = typeof p[1] === 'function' ? s.replace(p[0], p[1]) : s.replace(p[0], (...m) => p[1].replace(/\$(\d)/g, (_, i) => {
      const g = m[+i];     // a captured name (mountain, ball, quest) is translated on its own: "DAĞ 37 · Şimşek Geçidi" -> "MOUNTAIN 37 · Lightning Pass"
      if (typeof g !== 'string') return '';
      if (g.length >= s.length || !HAS_LETTER.test(g)) return g;
      const w = core(g);
      return w === null ? g : w;
    }));
    if (r !== s) return r;   // a catch-all that leaves the text alone ("(.+): (.+)") must not hide the later patterns
  }
  return null;
}

function translate(s) {
  const lead = s.match(/^\s*/)[0];
  const trail = s.length > lead.length ? s.match(/\s*$/)[0] : '';
  const c = s.slice(lead.length, s.length - trail.length);
  let r = core(c);
  if (r === null) {
    const m = c.match(EDGE);
    if (m && (m[1] || m[3]) && m[2]) {
      const r2 = core(m[2]);
      if (r2 !== null) r = m[1] + r2 + m[3];
    }
  }
  return r === null ? s : lead + r + trail;
}

// Mouse and keyboard: the swipe lessons name the keys instead (Turkish source -> Turkish source, translated like any other text).
export const KEYS = typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches;
export const KEY_TEXT = {
  'Sağa ya da sola kaydır: şerit değiştir!': '← → ya da A D: şerit değiştir!',
  'Yukarı kaydır: zıpla!': 'Boşluk ya da ↑: zıpla!',
  'Havadayken aşağı kaydır: yere çak!': 'Havadayken ↓: yere çak!',
  'Aşağı kaydır: eğil! Alçak engellerin altından geç.': '↓ ile eğil! Alçak engellerin altından geç.',
  'Kavşak! Sarı oklar yönü gösterir: o yöne kaydır ve dön. Kaçırırsan bariyere çarparsın.': 'Kavşak! Sarı oklar yönü gösterir: o yönün tuşuna bas ve dön. Kaçırırsan bariyere çarparsın.',
  'Rampaya hızla gir. Uçurumu geçene kadar aşağı kaydırma!': 'Rampaya hızla gir. Uçurumu geçene kadar ↓ basma!',
  'Rüzgâr seni yana iter. Direnme, kaydır!': 'Rüzgâr seni yana iter. Direnme, şerit değiştir!',
  'Havadayken aşağı kaydırırsan yere çakılırsın.': 'Havadayken ↓ basarsan yere çakılırsın.',
  'Kavşakta okun gösterdiği yöne kaydır.': 'Kavşakta okun gösterdiği yönün tuşuna bas.',
  'kaydır · yukarı: zıpla': '← → şerit · Boşluk: zıpla · ↓ eğil',
  'sürükle · küçükleri ye, büyüklerden kaç': 'fareyi sürükle ya da ← → · küçükleri ye, büyüklerden kaç',
  'sürükle · küçükleri ye, kapıyı kır': 'fareyi sürükle ya da ← → · küçükleri ye, kapıyı kır',
  'Kızak: çift dokun, bir çarpışmayı affeder.': 'Kızak: çift tıkla, bir çarpışmayı affeder.',
  'SOLA KAYDIR': 'SOLA GEÇ', 'SAĞA KAYDIR': 'SAĞA GEÇ', 'Yukarı kaydır': 'Boşluk ya da ↑', 'Aşağı kaydır': '↓ tuşu',
  'KAR DARBESİ HAZIR! ↑ Kaydır': 'KAR DARBESİ HAZIR! Boşluk', '🛡 KALKAN! ↑ Kaydır: KAR DARBESİ kırar': '🛡 KALKAN! Boşluk: KAR DARBESİ kırar',
};
export const keyText = (s) => (KEYS && KEY_TEXT[s]) || s;

export function t(s) {
  if (lang !== 'en' || !ready || typeof s !== 'string' || !s || !HAS_LETTER.test(s)) return s;
  let r = MEMO.get(s);
  if (r === undefined) {
    r = translate(s);
    if (MEMO.size > 2000) MEMO.clear();
    MEMO.set(s, r);
  }
  return r;
}

const SKIP = { SCRIPT: 1, STYLE: 1, CANVAS: 1 };
const ATTRS = ['placeholder', 'title', 'aria-label'];

function doText(n) {
  const d = n.data;
  if (/^[\d\s.,:+x×%-]*$/.test(d)) return;   // numbers (odometer, timers) never need translating
  if (d === n._i18n) return;
  const r = t(d);
  if (r !== d) { n._i18n = r; n.data = r; }
}
function doEl(e) {
  for (let i = 0; i < 3; i++) {
    const a = ATTRS[i];
    const v = e.getAttribute(a);
    if (v) { const r = t(v); if (r !== v) e.setAttribute(a, r); }
  }
}
function walk(root) {
  if (root.nodeType === 3) { if (!SKIP[root.parentNode && root.parentNode.nodeName]) doText(root); return; }
  if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
  doEl(root);
  const tw = document.createTreeWalker(root, 1 | 4);
  let n;
  while ((n = tw.nextNode())) {
    if (n.nodeType === 3) { if (!SKIP[n.parentNode.nodeName]) doText(n); }
    else if (!SKIP[n.nodeName]) doEl(n);
  }
}

let installed = null;
/** Turkish: nothing to load. English: resolves once the dictionaries are in and the page is translated (boot awaits it before the menu). */
export function installI18n() {
  if (installed) return installed;
  if (lang !== 'en') return (installed = Promise.resolve());
  installed = (LAZY ? loadDicts() : Promise.resolve()).catch((e) => console.warn('[i18n]', e)).then(() => {
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start, { once: true });
  });
  return installed;
}
function start() {
  try { document.title = t(document.title); } catch { /* ignore */ }
  walk(document.documentElement);
  new MutationObserver((recs) => {
    for (let i = 0; i < recs.length; i++) {
      const r = recs[i];
      if (r.type === 'characterData') { if (!SKIP[r.target.parentNode && r.target.parentNode.nodeName]) doText(r.target); }
      else if (r.type === 'attributes') { if (r.target.nodeType === 1) doEl(r.target); }
      else for (let j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
    }
  }).observe(document.body || document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
