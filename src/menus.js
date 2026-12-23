// menus.js — PATPAT lobby (mobile-game style main menu) + panels (campaign map, daily reward, achievements, missions, upgrades,
// letter hunt, settings, mystery boxes, level complete/failed, toasts, easter eggs). DOM built here, styles in menus.css (imported by main.js).
//
// Lobby flow: OYNA starts YETİ RUSH directly (callbacks.onEndless), no mode screen and no modal on boot. The daily reward is a
// badge on a button (claim inside). Mid-run meta events (achievements, missions, letters) are never toasted here: they are
// queued in meta.js and shown on the result screen only.
//
//   const menus = createMenus({ save, meta, root: document.getElementById('app'), callbacks });
//   menus.showMain(info); menus.hideMain(); menus.toastAchievement(a); menus.showDailyIfAvailable();
//   menus.openBoxes(n, onDone); menus.refresh(); menus.isOpen();
//   menus.back();  // Esc / Android Back: closes the top overlay (planet screen, panel, card), true if it closed one
//
// Importing this module never touches `document`; everything happens inside createMenus().
import { SKINS, TRAILS, setGoldBall } from './skins.js';
import { POSTCARDS, ACHIEVEMENTS, EGGS, DAILY_REWARDS, UPGRADES, GUC, POWER_BRANCHES, SLED_PACK, UNLOCK_END, UNLOCK_LV, UNLOCK_LV_MAX, WELCOME, isUnlocked, welcomeGift, meta as metaApi } from './meta.js';
import { ACTS, LEVELS, levelById, BONUS, bossOf } from './campaign.js';
import { dagPlan, kabusPlan, DAG_COUNT, KABUS_COUNT, planBrief } from './cigplan.js';
import { REGIONS, REGION_N } from './regions.js';
import { KINDS, catalog } from './cosmetics.js';
import { hideBoot, runnerDeathText } from './ui.js';
import { PUBLIC_URL } from './sharecard.js';
import { platform } from './platform.js';
import { tierOf, tierInfo, dcView, dayNum } from './runner/ladder.js';
import { rivalScores, placeOf, weekDay, weekKey, nextAbove, rivalName, weekInfo } from './runner/rivals.js';
import { BUY_N, GROW_AT, TROPHY, growTier, buyTier } from './village.js';
import { TOTAL, FEAST_AT, CHAPTERS, lanternFacts, lanterns, pickNext, srcOfLast, fenerState, setFener, claimChapters } from './lantern.js';
import { lanternLine } from './lanternui.js';
import { exportCode, importCode } from './backup.js';
import { setIcon, uiImg } from './uiicons.js';
import { getLang, setLang, keyText, t as tr } from './i18n.js';
import { hasArenaInvite } from './agar/invite.js';
import { UPGRADES as PERKS } from './runner/perks.js';

const VERSION = '1.0.0'; // keep in step with package.json and android/app/build.gradle versionName
const PRIVACY_URL = PUBLIC_URL + 'privacy.html';
const LEVELS_PER_ACT = 10;
// YETİ KÖYÜ: the 8 buildings bought with ❄️ (meta.village slots) and the 8 ÇIĞ worlds whose trophy stands on the plaza
const VB_NAME = ['Köy Konağı', 'Fırın', 'Kızak Atölyesi', 'Sıcak Çikolata', 'Kayak Dükkanı', 'Buz Hamamı', 'Postane', 'Gözlemevi'];
const VB_ICON = ['🏛️', '🥐', '🛷', '☕', '🎿', '♨️', '📮', '🔭'];
const TROPHY_ICON = { castle: '🏰', ski_jump: '🎿', galleon: '🚢', clocktower: '🕰️', stadium: '🏟️', tower_spire: '🏙️', sky_castle: '✨', observatory: '🔭' };
const WORD = 'PATPAT';
const ACT_SUF = ['i', 'yi', 'ü', 'ü', 'i', 'yı', 'yi', 'i', 'u', 'u']; // Turkish accusative: Act 1'i, 2'yi, 3'ü ...
// open-source notices shown in Settings (MIT needs the notice to ship with the app; the CC0 credits are courtesy)
const LICENSES = [
  ['three.js', 'MIT License, Copyright (c) 2010-2026 three.js authors'],
  ['PeerJS', 'MIT License, Copyright (c) 2015 Michelle Bu and Eric Zhang'],
  ['Trystero', 'MIT License, Copyright (c) 2021 Dan Motzenbecker'],
  ['Capacitor (@capacitor/core, app, haptics, local-notifications)', 'MIT License, Copyright (c) Drifty Co. / Ionic'],
  ['Kenney asset packs (kenney.nl)', 'CC0 1.0: 3D models and sound effects'],
  ['rubberduck (OpenGameArt)', 'CC0 1.0: sound effects'],
  ['PATPAT logo and UI icons (public/ui)', 'AI image generation for PATPAT; source sheets in store/src (lp_logo, lp_modes, lp_powers_alpha)'],
  ['Lilita One (Juan Montoreano)', 'SIL Open Font License 1.1 · fonts/Lilita-One-OFL.txt'],
];
const MIT_TEXT = 'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.';
const KONAMI = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a'];

// ================================================================================================================ CSS


// ================================================================================================================ helpers

const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const GRP = getLang() === 'en' ? ',' : '.';   // one thousands separator per language (the record card used to say 4.000 while the result said 2,627)
const fmt = (n) => String(Math.max(0, Math.floor(Number.isFinite(n) ? n : 0))).replace(/\B(?=(\d{3})+(?!\d))/g, GRP);
function fmtDist(m) {
  m = Math.max(0, Math.round(m || 0));
  return m >= 1000 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${m} m`;
}
function fmtTons(t) {
  const kg = Math.round((t || 0) * 1000);
  if (kg < 1000) return `${kg} kg`;
  const t1 = Math.round(t * 10) / 10;
  return t1 < 10 ? `${t1.toFixed(1).replace('.', ',')} ton` : `${fmt(Math.round(t))} ton`;
}
function fmtClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const p = (n) => (n < 10 ? '0' : '') + n;
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}
function add(parent, ...kids) {
  for (const k of kids) if (k) parent.appendChild(k);
  return parent;
}
function clear(e) {
  while (e.firstChild) e.removeChild(e.firstChild);
}
function button(cls, text, fn, label) {
  const b = el('button', cls, text);
  b.setAttribute('type', 'button');
  if (label) b.setAttribute('aria-label', label);
  if (fn) b.addEventListener('click', (e) => { if (e && e.stopPropagation) e.stopPropagation(); fn(e); });
  return b;
}
function setCss(e, k, v) {
  e.style.setProperty(k, v);
}
const nameOf = (list, id) => (list.find((x) => x.id === id) || { name: id }).name;

// reward spec / given-reward -> ['❄️ 100', '💎 1', ...]

const DIARY = [
  { a: '⛰️⛄', t: 'Dağın Eteği', x: 'Yeti ilk kez minik bir kar topunun dağdan yuvarlandığını gördü. "Bu da kim?" diye homurdandı. Kar topu cevap yerine neşeyle zıpladı. Yarış başlamıştı bile!', u: 'a1' },
  { a: '🌲❄️', t: 'Çam Ormanı', x: 'Kar topu büyüdükçe ağaçların arasından kıkırdayarak geçti. Yeti peşinden koştu ama kocaman ayakları çamlara takıldı. "Bir dakika bekle!" diye seslendi.', u: 'a2' },
  { a: '🧊🐧', t: 'Buz Gölü', x: 'Penguenler gölde kayanları izledi. Kar topu kaydı, Yeti de kaydı. İkisi aynı anda poposunun üstüne düştü. Birlikte güldüler, ilk kez!', u: 'a3' },
  { a: '🔥🏕️', t: 'Kamp Ateşi', x: 'Gece Yeti küçük bir ateş yaktı. Kar topu uzaktan baktı, erimekten korktu. Yeti ona sıcak kakao yerine bir kar bardağı uzattı. Dostluk böyle başladı.', u: 'a5' },
  { a: '🌨️🎿', t: 'Fırtına Gecesi', x: 'Dev bir fırtına dağı sardı. Kar topu rüzgarda savrulurken Yeti onu iki eliyle yakaladı. "Seni kaybetmem," dedi. Sabaha kadar sarılıp beklediler.', u: 'a7' },
  { a: '🏔️👑', t: 'Zirvenin Sırrı', x: 'Zirveye varınca Yeti anladı: her şey yarış değildi. Kar topu en büyük kış armağanıydı. Birlikte gün doğumunu izlediler, ikisi de çok mutluydu.', u: 'a10' },
  { a: '🗻😤', t: 'Dev Çığ', x: 'Dağın tepesinden kocaman bir çığ koptu! Kar topu telaşla yuvarlandı. Yeti: "Hızlı ol, benim sırtıma atla!" Çığ onları bir an bile yakalayamadı.', u: 'c8' },
  { a: '🪨💨', t: 'Kaya Tarlası', x: 'Kayaların arasında zıplayan kar topu tek başına kaldı. Yeti yolu temizlemek için koca bir kayayı itti. "Hep birlikte," dedi gülümseyerek.', u: 'c16' },
  { a: '🌌✨', t: 'Yıldızlı Yamaç', x: 'Gökyüzü yıldızlarla doldu. Kar topu bir dilek tuttu: "Hiç küçülmeyeyim." Yeti de gizlice dilekte bulundu: "Hep yanımda olsun."', u: 'c24' },
  { a: '🎉⛄', t: 'Kış Şenliği', x: 'Son dağ da aşıldı! Tüm dağ halkı şenlik yaptı. Yeti ve kar topu el ele, yani el ve top, dans etti. Artık rakip değil, en iyi arkadaştılar. SON', u: 'c30' },
];
function diaryOpen(i) {
  try {
    const u = DIARY[i].u, n = +u.slice(1);
    if (u[0] === 'a') return !!meta.campaign().actDone(n);
    return (save.cigCleared() | 0) >= n;
  } catch { return false; }
}
function rewardChips(r) {
  const out = [];
  if (!r) return out;
  if (r.coins) out.push(`❄️ ${fmt(r.coins)}`);
  if (r.crystals) out.push(`💎 ${r.crystals}`);
  if (r.boxes) out.push(`🎁 ${r.boxes}`);
  if (r.sleds) out.push(`🛷 ${r.sleds}`);
  if (r.skin) out.push(`👕 ${nameOf(SKINS, r.skin)}`);
  if (r.trail) out.push(`✨ ${nameOf(TRAILS, r.trail)}`);
  return out;
}
const rewardLine = (r) => rewardChips(r).join('  ');

function previewEl(kind, id) {
  const list = kind === 'skin' ? SKINS : TRAILS;
  const it = list.find((x) => x.id === id);
  const pv = (it && it.preview) || { a: '#fff', b: '#cfe2f7' };
  const d = el('div', `fm-prev ${kind === 'trail' ? 'trail' : 'ball'}`);
  d.style.background = kind === 'trail' ? `linear-gradient(270deg, ${pv.a}, ${pv.b})` : `radial-gradient(circle at 34% 30%, ${pv.a}, ${pv.b} 92%)`;
  return d;
}


// ================================================================================================================ factory

export function createMenus({ save, meta, root, callbacks = {} } = {}) {
  const host = root || document.getElementById('app') || document.body;
  const LM_KEY = 'patpat.lastMode';
  const lastSet = (o) => { try { localStorage.setItem(LM_KEY, JSON.stringify(o)); } catch { /* ignore */ } };
  const lastGet = () => { try { return JSON.parse(localStorage.getItem(LM_KEY) || 'null'); } catch { return null; } };
  const LM_WRAP = { onEndless: () => ({ k: 'rush' }), onCigEndless: () => ({ k: 'cigE' }), onAgar: () => ({ k: 'arena' }), onCigLevel: (a) => ({ k: 'cigL', n: a[0] }), onPlayLevel: (a) => ({ k: 'camp', n: a[0] }) };
  const cb = new Proxy(callbacks || {}, { get(t, k) { const f = t[k]; if (typeof f === 'function' && LM_WRAP[k]) return (...a) => { try { lastSet(LM_WRAP[k](a)); } catch { /* ignore */ } return f.apply(t, a); }; return f; } });
  const sfx = (k) => { try { if (cb.sfx) cb.sfx(k); } catch { /* audio is optional */ } };
  const toggles = () => {
    try { return { sound: true, music: true, haptics: true, visualName: 'NORMAL', ...(cb.getToggles ? cb.getToggles() : {}) }; } catch { return { sound: true, music: true, haptics: true, visualName: 'NORMAL' }; }
  };
  const hasRAF = typeof requestAnimationFrame === 'function';

  let refs = null;          // main screen elements
  let mainOpen = false;
  let info = { level: 1, levelStars: 0, theme: '', endlessBest: 0, endlessBestDist: 0, dailyNum: 1, dailyBest: 0, coins: 0 };
  let activePanel = null;
  let modalEl = null;
  let boxEl = null;
  let mainTimer = 0;
  let tick = 0;
  const offs = [];

  // ---- persistent layers ----
  const toastLayer = el('div', 'fm-toasts');
  toastLayer.setAttribute('aria-live', 'polite');
  const fxLayer = el('div', 'fm-fx');
  host.appendChild(toastLayer);
  host.appendChild(fxLayer);

  const coins = () => (save && Number.isFinite(save.coins) ? save.coins : info.coins || 0);
  // shop prices always come from save.shopPrice (one-time ŞANS ÇARKI coupon aware); charging goes through save.shopCharge
  const shopPrice = (base) => { try { return save.shopPrice ? save.shopPrice(base) : base; } catch { return base; } };

  // ============================================================================================ fx helpers

  // Menu / result celebrations get the full shower; during a run (the runner calls this for a new record) it is only a light, quick
  // sprinkle so the track stays readable.
  function confetti(n = 60) {
    const colors = ['#ff5d73', '#ffb02e', '#ffe14a', '#5fe08a', '#3fc1ff', '#b07bff', '#ffffff'];
    const inRun = !mainOpen && !activePanel && !modalEl && !boxEl && !resultEl;
    if (inRun) n = Math.min(n, 16);
    let L = fxLayer;
    if (resultEl) { L = resultEl.querySelector(':scope > .fm-cfl'); if (!L) { L = el('div', 'fm-cfl'); resultEl.insertBefore(L, resultEl.lastElementChild); } }
    if (L.childElementCount > 140) return;
    for (let i = 0; i < n; i++) {
      const c = el('i', 'fm-cf');
      setCss(c, '--x', `${Math.random() * 100}%`);
      setCss(c, '--dx', `${Math.round((Math.random() - 0.5) * 160)}px`);
      setCss(c, '--r', `${Math.round(360 + Math.random() * 900)}deg`);
      setCss(c, '--d', `${(inRun ? 1.0 + Math.random() * 0.7 : 1.8 + Math.random() * 1.6).toFixed(2)}s`);
      setCss(c, '--c', colors[i % colors.length]);
      c.style.animationDelay = `${(Math.random() * 0.4).toFixed(2)}s`;
      L.appendChild(c);
      setTimeout(() => c.remove(), inRun ? 2400 : 3800);
    }
  }

  function burst(parent, emoji, n = 14, dist = 90) {
    for (let i = 0; i < n; i++) {
      const f = el('span', 'fm-burst', emoji);
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const d = dist * (0.55 + Math.random() * 0.6);
      setCss(f, '--dx', `${Math.round(Math.cos(a) * d)}px`);
      setCss(f, '--dy', `${Math.round(Math.sin(a) * d * 0.85 - 10)}px`);
      parent.appendChild(f);
      setTimeout(() => f.remove(), 1200);
    }
  }

  const center = (e) => {
    const r = e && e.getBoundingClientRect ? e.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
    const o = fxLayer.getBoundingClientRect ? fxLayer.getBoundingClientRect() : { left: 0, top: 0 };
    return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 };
  };

  // emoji particles flying from one element to another (coins into the counter), then done()
  function fly(from, to, emoji, n, done) {
    if (!from || !to) { if (done) done(); return; }
    const a = center(from), b = center(to);
    for (let i = 0; i < n; i++) {
      const f = el('span', 'fm-fly', emoji);
      f.style.left = `${Math.round(a.x + (Math.random() - 0.5) * 30)}px`;
      f.style.top = `${Math.round(a.y + (Math.random() - 0.5) * 20)}px`;
      setCss(f, '--dx', `${Math.round(b.x - a.x)}px`);
      setCss(f, '--dy', `${Math.round(b.y - a.y)}px`);
      f.style.animationDelay = `${i * 55}ms`;
      fxLayer.appendChild(f);
      setTimeout(() => f.remove(), 900 + i * 55 + 80);
    }
    setTimeout(() => { if (done) done(); }, 780 + n * 55);
  }

  // numeric pill (❄️ / 💎) with count-up
  function makePill(icon, cls, onPlus, base) {
    const box = el('div', `${base || 'fm-pill'} ${cls || ''}`.trim());
    const ico = setIcon(el('span', 'ico'), icon);
    const num = el('span', 'num', '0');
    add(box, ico, num);
    if (onPlus) box.appendChild(button('fm-plus', '+', onPlus, 'Ekle'));
    let shown = 0;
    let raf = 0;
    return {
      el: box,
      num,
      set(target, animate) {
        const from = shown;
        shown = target;
        if (hasRAF && raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
        if (!animate || from === target || !hasRAF) { num.textContent = fmt(target); return; }
        box.classList.remove('bump');
        void box.offsetWidth;
        box.classList.add('bump');
        const t0 = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - t0) / 450);
          num.textContent = fmt(Math.round(from + (target - from) * (1 - Math.pow(1 - k, 3))));
          if (k < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
    };
  }

  // ============================================================================================ toasts

  const toastQ = [];
  let popped = false;   // what already asked for attention on this visit to the menu: false | 'level' | true | 'other'
  let toastBusy = false;
  const toastSeen = new Map();
  const toastOnce = new Set(); // each stamp toast at most once per session

  function pumpToast() {
    if (toastBusy || !toastQ.length) return;
    toastBusy = true;
    const t = toastQ.shift();
    const box = el('div', `fm-toast ${t.kind || ''}`.trim());
    if (t.menuOnly) box.setAttribute('data-menu', '1');
    const body = el('div', 'tb');
    add(body, el('div', 'tt', t.title), t.sub ? el('div', 'ts', t.sub) : null);
    add(box, el('div', 'ti', t.icon || '🏆'), body);
    toastLayer.appendChild(box);
    void box.offsetWidth;
    if (t.onTap) { box.classList.add('tap'); box.addEventListener('click', () => { try { t.onTap(); } catch { /* ignore */ } box.remove(); toastBusy = false; pumpToast(); }); }
    box.classList.add('on');
    setTimeout(() => {
      box.classList.remove('on');
      setTimeout(() => { if (!box.isConnected) return; box.remove(); toastBusy = false; pumpToast(); }, 380);
    }, t.ms || 2700);
  }
  function toast(t) {
    if (!t || !t.title) return;
    if (/^Yeni damga/.test(t.title)) { const tk = `${t.title}|${t.sub || ''}`; if (toastOnce.has(tk)) return; toastOnce.add(tk); }
    if (toastQ.length >= 4) toastQ.splice(1, 1);
    toastQ.push(t);
    pumpToast();
  }

  function toastAchievement(a, extra) {
    if (!a) return;
    const nowT = Date.now();
    if (toastSeen.has(a.id) && nowT - toastSeen.get(a.id) < 4000) return;
    toastSeen.set(a.id, nowT);
    const reward = extra && extra.reward ? extra.reward : a.reward;
    const line = rewardLine(reward);
    toast({
      icon: a.icon || '🏆',
      title: `🏆 ${a.name}`,
      sub: extra && extra.auto ? `${line ? `${line} · ` : ''}SIR BULUNDU!` : (line ? `${line} · ÖDÜL BAŞARIMLAR'DA` : ''),
      kind: a.secret ? 'egg' : '',
    });
    if (mainOpen) updateMain();
  }

  // ============================================================================================ panels

  function closePanel(silent) {
    const p = activePanel;
    if (!p) return;
    activePanel = null;
    for (const t of p.timers) { clearInterval(t); clearTimeout(t); }
    p.el.remove(); p.scrim?.remove();
    cb.onFrozen?.(false);
    if (p.onClose) p.onClose();
    if (!silent && mainOpen) updateMain();
  }

  function openPanel({ id, title, sub = '', pills = ['coins'], tabs = null, onTab = null, raw = false }) {
    sfx('open'); closePanel(true);
    const ov = el('div', `fm-ov fm-p-${id}`);
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', title);

    const p = { id, el: ov, timers: [], pills: {}, onClose: null, list: null, body: null, setSub: null, refreshPills: null, tab: 0 };

    const head = el('div', 'fm-head');
    const titles = el('div', 'fm-titles');
    const subEl = el('div', 'fm-sub', sub);
    add(titles, el('div', title.length > 11 ? 'fm-title long' : 'fm-title', title), subEl);
    p.setSub = (s) => { subEl.textContent = s; };
    const pillBox = el('div', 'fm-pills');
    if (pills.includes('coins')) { p.pills.coins = makePill('❄️'); add(pillBox, p.pills.coins.el); }
    if (pills.includes('crystals')) { p.pills.crystals = makePill('💎', 'cr'); add(pillBox, p.pills.crystals.el); }
    p.refreshPills = (animate) => {
      if (p.pills.coins) p.pills.coins.set(coins(), animate);
      if (p.pills.crystals) p.pills.crystals.set(meta.crystals, animate);
    };
    p.refreshPills(false);
    const x = button('fm-x', '✕', () => { sfx('close'); closePanel(); }, 'Kapat');
    add(head, titles, x);
    if (pillBox.firstChild) head.appendChild(pillBox);
    add(ov, head);

    if (tabs) {
      const tb = el('div', 'fm-tabs');
      const els = tabs.map((name, i) => {
        const t = button(`fm-tab${i === 0 ? ' on' : ''}`, name, () => {
          if (p.tab === i) return;
          p.tab = i;
          els.forEach((e2, j) => e2.classList.toggle('on', j === i));
          sfx('click');
          if (p.body) p.body.scrollTop = 0;
          if (onTab) onTab(i);
        });
        return t;
      });
      add(tb, ...els);
      add(ov, tb);
    }

    const body = el('div', 'fm-body');
    const list = el('div', 'fm-list');
    if (!raw) body.appendChild(list);
    // The game blocks document-level touchmove (iOS rubber band); keep drags inside the scroller from ever reaching it.
    body.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });
    add(ov, body);
    p.body = body;
    p.list = list;
    if (id !== 'village') {   // (seen only on a desktop: the dimmed village around the card, a click there closes it)
      p.scrim = el('div', 'fm-scrim');
      p.scrim.addEventListener('click', () => { sfx('close'); closePanel(); });
      host.appendChild(p.scrim);
    }
    host.appendChild(ov);
    activePanel = p;
    cb.onFrozen?.(id !== 'village');   // an opaque panel hides the 3D lobby: it stops drawing (the village sheet leaves it in view)
    return p;
  }

  // ---------------------------------------------------------------------------------------------- daily reward

  function openDaily() {
    sfx('click');
    const p = openPanel({ id: 'daily', title: 'GÜNLÜK ÖDÜL', pills: ['coins', 'crystals'] });
    let claiming = false;
    let todayEl = null;
    let claimBtn = null;

    function card(day, d) {
      const r = meta.dailyReward(day);
      const claimedUntil = d.available ? d.day - 1 : d.day;
      const state = day <= claimedUntil ? 'claimed' : d.available && day === d.day ? 'today' : 'locked';
      const c = el('div', `fm-dcard ${state}${day === 7 ? ' big' : ''}`);
      const info1 = el('div', day === 7 ? 'fm-dinfo' : '');
      const label = el('div', 'dl', day === 7 ? 'GÜN 7 · BÜYÜK ÖDÜL' : `GÜN ${day}`);
      let icon;
      let val;
      if (r.skin || r.trail) {
        icon = el('div', 'di');
        icon.appendChild(previewEl(r.skin ? 'skin' : 'trail', r.skin || r.trail));
        val = el('div', 'dn', r.skin ? nameOf(SKINS, r.skin) : nameOf(TRAILS, r.trail));
      } else {
        icon = el('div', 'di', day >= 6 ? '❄️❄️' : '❄️');
        val = el('div', 'dv', `+${fmt(r.coins)}`);
      }
      const extra = r.crystals ? el('div', 'dx', `+💎 ${r.crystals}`) : null;
      const st = el('div', 'dst', state === 'claimed' ? '✓' : state === 'today' ? 'AL!' : '🔒');
      if (day === 7) {
        add(info1, label, val, extra);
        add(c, icon, info1, st);
      } else {
        add(c, label, icon, val, extra, st);
      }
      if (state === 'today') todayEl = c;
      return c;
    }

    function render() {
      const d = meta.daily();
      clear(p.list);
      todayEl = null;
      claimBtn = null;
      p.setSub(d.streak > 0 ? `🔥 SERİ ${d.streak} GÜN` : 'HER GÜN GEL, KAZAN');

      let hol = null;
      try { hol = meta.holiday(); } catch { hol = null; }
      if (hol && !hol.claimed) {
        const hb = button('fm-btn big green', `${hol.emoji} ${hol.name}: AL ${rewardLine({ coins: hol.coins })}`, () => {
          const rr = meta.claimHoliday();
          if (!rr) { render(); return; }
          sfx('reward');
          if (cb.onReward) { try { cb.onReward('holiday', rr); } catch { /* ignore */ } }
          confetti(40);
          fly(hb, p.pills.coins && p.pills.coins.el, '❄️', 8, () => p.refreshPills(true));
          setTimeout(() => { if (activePanel === p) render(); if (mainOpen) updateMain(); }, 900);
        });
        p.list.appendChild(hb);
        p.list.appendChild(el('div', 'fm-note', hol.msg));
      }
      const sb = el('div', 'fm-streak');
      const flame = el('div', 'fl', d.streak > 0 ? '🔥' : '🌱');
      const txt = el('div', '');
      add(txt, el('div', 'st', d.streak > 0 ? `${d.streak} günlük seri!` : 'Serini başlat!'));
      const sd = d.grace
        ? 'Bir günü kaçırdın ama seri bozulmadı. Bu hoşgörü günü!'
        : 'Bir gün atlarsan seri bozulmaz. İki gün atlarsan sıfırlanır.';
      add(txt, el('div', 'sd', sd));
      add(sb, flame, txt);
      p.list.appendChild(sb);

      const grid = el('div', 'fm-dgrid');
      for (let day = 1; day <= 7; day++) grid.appendChild(card(day, d));
      p.list.appendChild(grid);

      if (d.available) {
        claimBtn = button('fm-btn big glow', 'ÖDÜLÜ AL!', claim);
        p.list.appendChild(claimBtn);
      } else {
        const cd = el('div', 'fm-cd');
        const label = el('span', '', 'SONRAKİ ÖDÜL');
        const clock = el('b', '', fmtClock(d.nextInMs));
        add(cd, label, clock);
        p.list.appendChild(cd);
        const iv = setInterval(() => {
          const nd = meta.daily();
          if (nd.available) { clearInterval(iv); if (activePanel === p && !claiming) render(); return; }
          clock.textContent = fmtClock(nd.nextInMs);
        }, 1000);
        p.timers.push(iv);
      }
    }

    function claim() {
      if (claiming) return;
      const r = meta.claimDaily();
      if (!r) { render(); return; }
      claiming = true;
      sfx('reward');
      if (cb.onReward) { try { cb.onReward('daily', r); } catch { /* ignore */ } }
      const src = todayEl || claimBtn;
      if (r.coins) fly(src, p.pills.coins && p.pills.coins.el, '❄️', 9, () => p.refreshPills(true));
      if (r.crystals) fly(src, p.pills.crystals && p.pills.crystals.el, '💎', Math.min(6, 2 + r.crystals), () => p.refreshPills(true));
      if (r.skin || r.trail) {
        toast({ icon: '👕', title: 'YENİ EŞYA!', sub: r.skin ? nameOf(SKINS, r.skin) : nameOf(TRAILS, r.trail), kind: 'gold' });
      }
      confetti(r.skin || r.trail ? 70 : 36);
      if (todayEl) todayEl.classList.add('fm-popc');
      const t = setTimeout(() => {
        claiming = false;
        if (activePanel === p) { render(); p.refreshPills(true); }
        if (mainOpen) updateMain();
      }, 1150);
      p.timers.push(t);
    }

    render();
    return p;
  }

  // ---------------------------------------------------------------------------------------------- achievements

  function seasonRewardTxt(t) {
    if (t.coins) return ['❄️', '+' + t.coins];
    if (t.crystals) return ['💎', '+' + t.crystals];
    if (t.boxes) return ['🎁', 'Kutu x' + t.boxes];
    if (t.trail) return ['✨', nameOf(TRAILS, t.trail)];
    return ['👕', nameOf(SKINS, t.skin)];
  }
  function openSeason() {
    sfx('click');
    const p = openPanel({ id: 'season', title: 'SEZON: ' + tr(meta.season().name || 'Kış').toLocaleUpperCase(getLang() === 'en' ? 'en' : 'tr-TR'), pills: ['coins', 'crystals'] });
    const draw = () => {
      const s = meta.season();
      p.setSub(`🧣 ${s.tokens} · Ödül ${s.claimed}/${s.total} · ${s.daysLeft} gün kaldı`);
      clear(p.list);
      const nx = s.tiers.find((t) => t.state === 'locked');
      const prev = nx ? (s.tiers[nx.n - 2] ? s.tiers[nx.n - 2].need : 0) : 0;
      const frac = nx ? Math.min(1, (s.tokens - prev) / Math.max(1, nx.need - prev)) : 1;
      const bar = el('div', 'fm-seabar'); const f = el('i'); f.style.width = Math.round(frac * 100) + '%'; bar.appendChild(f);
      const w = weekCache; // this week's Rush mutator rides on the same screen (PLAN_V3 8.5)
      if (w && w.mut) {
        p.list.appendChild(el('div', 'fm-sec', "BU HAFTANIN RUSH'I"));
        const mr = el('div', 'fm-row fm-td-row');
        add(mr, el('div', 'fm-aico', w.mut.icon), add(el('div', 'fm-amid'), el('div', 'fm-an', w.mut.name), el('div', 'fm-ad', w.mut.desc)), button('fm-btn sm', 'OYNA', () => { closePanel(true); sfx('confirm'); playMode('endless'); }));
        p.list.appendChild(mr);
      }
      p.list.appendChild(el('div', 'fm-sec', nx ? `SONRAKİ ÖDÜL: ${s.tokens}/${nx.need} 🧣` : 'TÜM ÖDÜLLER TAMAM!'));
      p.list.appendChild(bar);
      p.list.appendChild(el('div', 'fm-sec', 'Her mod sezonu doldurur: Rush eşarpları, ÇIĞ ve MACERA yıldızları, ARENA sıralaması. Sezon bitince yeni tema gelir.'));
      const tr = el('div', 'fm-seatrack');
      for (const t of s.tiers) {
        const [ic, tx] = seasonRewardTxt(t);
        const c = el('div', `fm-seacard ${t.state === 'ready' ? 'ready' : t.state === 'claimed' ? 'claimed' : 'lk'}`);
        add(c, el('div', 'sn', '#' + t.n), el('div', 'si', ic), el('div', 'sn', tx), el('div', 'sn', t.state === 'claimed' ? '✓' : `🧣 ${t.need}`));
        if (t.state === 'ready') c.appendChild(button('sb', 'AL!', () => {
          const g = meta.seasonClaim(t.n);
          if (g) { sfx('confirm'); confetti(30); toast({ icon: ic, title: 'SEZON ÖDÜLÜ', sub: tx, kind: 'gold', ms: 1800 }); p.refreshPills(true); draw(); updateMain(); }
        }));
        tr.appendChild(c);
      }
      p.list.appendChild(tr);
    };
    draw();
    if (!weekCache) { try { weekCache = weekInfo(); draw(); } catch { /* ignore */ } }
  }
  function openPassport() {
    sfx('click');
    const p = openPanel({ id: 'pass', title: 'KIŞ PASAPORTU', pills: ['coins'] });
    const list = meta.stamps();
    p.setSub(`${list.filter((x) => x.got).length}/${list.length} DAMGA`);
    const grid = el('div', 'fm-stamps');
    for (const x of list) grid.appendChild(add(el('div', `fm-stamp${x.got ? ' got' : ''}`), el('div', 'si', x.got ? x.icon : '❔'), el('div', 'sn', x.name), el('div', 'sd', x.desc)));
    const ach = ACHIEVEMENTS.map((d) => ({ d, pr: meta.progress(d.id) }));
    const shelf = (title, items, cls, locked) => {
      const s = el('div', 'fm-shelf');
      const bd = el('div', 'fm-board');
      const cap = el('div', 'fm-shcap', '');
      for (const it of items) { const t = el('div', `fm-troph ${cls}`, it.icon); t.title = it.name; t.addEventListener('click', () => { cap.textContent = it.name; }); bd.appendChild(t); }
      const lk = (locked || []).slice(0, Math.max(3, Math.min(5, 6 - items.length)));
      const hint = (it) => `🔒 ${tr(it.name)}${it.desc ? ': ' + tr(it.desc).replace(/^(?:YETİ RUSH|YETI RUSH|ÇIĞ|AVALANCHE|MACERA|ADVENTURE|ARENA)\s*[:·]\s*/i, '') : ''}`;   // (each piece translated on its own: the joined line has no dictionary entry)
      for (const it of lk) { const t = el('div', `fm-troph lock ${cls}`, it.icon); t.title = `${it.name} (kilitli)`; t.appendChild(el('span', 'lk', '🔒')); t.addEventListener('click', () => { cap.textContent = hint(it); }); bd.appendChild(t); }
      if (!items.length && lk.length) cap.textContent = hint(lk[0]);   // an empty shelf still says what its first badge wants
      if (!items.length && !lk.length) bd.appendChild(el('div', 'fm-empty', 'Henüz yok...'));
      add(s, el('div', 'hd', title), bd, el('div', 'fm-plank'), cap);
      return s;
    };
    p.list.appendChild(el('div', 'fm-note', 'ROZET RAFI'));
    const modeOf = (x) => (/^ARENA/.test(x.desc) ? 'ARENA' : /^(ÇIĞ|Gece|Günün)/.test(x.desc) ? 'ÇIĞ' : /^MACERA/.test(x.desc) ? 'MACERA' : 'YETİ RUSH');
    const groups = {};
    const lockedG = {};
    for (const x of list) { const g = x.got ? groups : lockedG; (g[modeOf(x)] = g[modeOf(x)] || []).push(x); }
    for (const k of ['YETİ RUSH', 'ÇIĞ', 'MACERA', 'ARENA']) p.list.appendChild(shelf(`${k} · ${(groups[k] || []).length} damga`, groups[k] || [], 'st', lockedG[k] || []));
    const doneA = ach.filter((x) => x.pr.done).map((x) => x.d);
    p.list.appendChild(shelf(`BAŞARIMLAR · ${doneA.length}/${ach.length}`, doneA.slice(0, 40), 'ach', ach.filter((x) => !x.pr.done && !x.d.secret).map((x) => x.d)));
    const next = ach.filter((x) => !x.pr.done && !x.d.secret && x.pr.goal > 1).sort((a, b) => b.pr.value / b.pr.goal - a.pr.value / a.pr.goal).slice(0, 3);
    if (next.length) {
      p.list.appendChild(el('div', 'fm-note', 'AÇILMAYA EN YAKIN 3'));
      for (const x of next) {
        const rr = el('div', 'fm-row');
        const bar = el('div', 'fm-abar'); const b = el('div', 'fm-bar'); const fill = el('i');
        setCss(fill, '--p', `${Math.round((x.pr.value / x.pr.goal) * 100)}%`);
        b.appendChild(fill);
        add(bar, b, el('div', 'fm-bn', `${fmt(x.pr.value)}/${fmt(x.pr.goal)}`));
        add(rr, el('div', 'fm-aico', x.d.icon), add(el('div', 'fm-amid'), el('div', 'fm-an', x.d.name), el('div', 'fm-ad', x.d.desc), bar));
        p.list.appendChild(rr);
      }
    }
    return p;
  }

  function coinFly(from) {
    try {
      const r0 = from.getBoundingClientRect(); const h = host.getBoundingClientRect();
      for (let i = 0; i < 8; i++) {
        const c = el('div', 'fm-cfly', '❄️');
        c.style.left = `${r0.left - h.left + r0.width / 2 + (i - 4) * 8}px`; c.style.top = `${r0.top - h.top + r0.height / 2}px`; c.style.animationDelay = `${i * 60}ms`;
        host.appendChild(c); setTimeout(() => c.remove(), 1300 + i * 60);
      }
    } catch { /* ignore */ }
  }


  // ---------------------------------------------------------------------------------------------- BUGÜN hub
  // One scrollable panel that gathers every daily surface (reward, missions, season, wheel, letter hunt, achievement, weekly mutator).
  // It only calls the existing claim functions (meta.claimDaily / claimHoliday / claimDailyTask / seasonClaim / claimAchievement / openPostcard).
  function todayItems() {
    const o = { daily: false, holiday: false, tasks: [], season: [], ach: [], village: false, wheel: false };
    try { o.daily = !!meta.daily().available; } catch { /* ignore */ }
    try { const h = meta.holiday(); o.holiday = !!(h && !h.claimed); } catch { /* ignore */ }
    try { o.tasks = meta.dailyTasks().tasks.filter((t) => t.done && !t.claimed).map((t) => t.i); } catch { /* ignore */ }
    try { o.season = meta.season().tiers.filter((t) => t.state === 'ready').map((t) => t.n); } catch { /* ignore */ }
    try { o.ach = ACHIEVEMENTS.filter((a) => { const pr = meta.progress(a.id); return pr.done && !pr.claimed; }).map((a) => a.id); } catch { /* ignore */ }
    try { o.village = !!meta.village().available; } catch { /* ignore */ }
    try { o.wheel = !!(!WHEEL_BLOCK && save.wheelSeen && save.wheelSeen() && save.wheelDay() !== meta.today()); } catch { /* ignore */ }
    o.count = (o.daily ? 1 : 0) + (o.holiday ? 1 : 0) + o.tasks.length + o.season.length + o.ach.length + (o.village ? 1 : 0) + (o.wheel ? 1 : 0);
    o.collectable = o.count - (o.wheel ? 1 : 0);
    return o;
  }

  function claimAllToday(src, p) {
    const it = todayItems();
    const sum = { coins: 0, crystals: 0, boxes: 0, items: 0, n: 0 };
    const take = (g, kind) => {
      if (!g) return;
      sum.n++;
      sum.coins += g.coins | 0; sum.crystals += g.crystals | 0; sum.boxes += g.boxes | 0;
      if (g.skin || g.trail) sum.items++;
      if (kind && cb.onReward) { try { cb.onReward(kind, g); } catch { /* ignore */ } }
    };
    try { if (it.daily) take(meta.claimDaily(), 'daily'); } catch { /* ignore */ }
    try { if (it.holiday) take(meta.claimHoliday(), 'holiday'); } catch { /* ignore */ }
    for (const i of it.tasks) { try { take(meta.claimDailyTask(i), 'daily'); } catch { /* ignore */ } }
    for (const n of it.season) { try { take(meta.seasonClaim(n)); } catch { /* ignore */ } }
    for (const id of it.ach) { try { take(meta.claimAchievement(id), 'achievement'); } catch { /* ignore */ } }
    try { if (it.village) { take(meta.collectVillage()); cb.onVillage?.(); } } catch { /* ignore */ }
    if (!sum.n) { sfx('error'); return; }
    sfx('reward'); confetti(80);
    for (let k = 0; k < 3; k++) setTimeout(() => coinFly(src), k * 220);
    if (p && p.pills.coins) fly(src, p.pills.coins.el, '❄️', 12, () => p.refreshPills(true));
    if (p && p.pills.crystals && sum.crystals) fly(src, p.pills.crystals.el, '💎', Math.min(8, 2 + sum.crystals), () => p.refreshPills(true));
    const parts = [];
    if (sum.coins) parts.push(`+${fmt(sum.coins)} ❄️`);
    if (sum.crystals) parts.push(`+${sum.crystals} 💎`);
    if (sum.boxes) parts.push(`+${sum.boxes} 🧩`);
    if (sum.items) parts.push(`${sum.items} yeni eşya`);
    toast({ icon: '🎁', title: 'HEPSİ TOPLANDI!', sub: parts.join(' · ') || `${sum.n} ödül`, kind: 'gold', ms: 3000 });
  }

  let weekCache = null; // weekInfo() is read lazily so the runner chunk is not pulled into the lobby
  function openToday() {
    sfx('click');
    const p = openPanel({ id: 'today', title: 'BUGÜN', pills: ['coins', 'crystals'] });
    const sec = (t) => p.list.appendChild(el('div', 'fm-sec', t));
    const barOf = (v, g) => { const b = el('div', 'fm-bar'); const f = el('i'); setCss(f, '--p', `${Math.round(Math.max(0, Math.min(1, v / Math.max(1, g))) * 100)}%`); b.appendChild(f); return b; };
    const after = (fn) => () => { fn(); setTimeout(() => { if (activePanel === p) { const k = p.body.scrollTop; render(); p.body.scrollTop = k; } if (mainOpen) updateMain(); }, 650); };
    const rowOf = (ico, name, desc, right, extra) => {
      const r = el('div', 'fm-row fm-td-row');
      const mid = add(el('div', 'fm-amid'), el('div', 'fm-an', name));
      if (desc) mid.appendChild(el('div', 'fm-ad', desc));
      if (extra) mid.appendChild(extra);
      add(r, el('div', 'fm-aico', ico), mid, right);
      return r;
    };
    const rew = (cbk) => () => { const g = cbk(); if (g) { sfx('reward'); confetti(30); coinFly(p.list); p.refreshPills(true); } return g; };
    function render() {
      clear(p.list);
      const it = todayItems();
      const all = button(`fm-btn big${it.collectable ? ' glow' : ''}`, it.collectable ? `HEPSİNİ TOPLA (${it.collectable})` : 'HEPSİ TOPLANDI ✓', () => {
        if (!todayItems().collectable) { sfx('error'); return; }
        claimAllToday(all, p); setTimeout(() => { if (activePanel === p) render(); if (mainOpen) updateMain(); }, 900);
      });
      if (!it.collectable) all.disabled = true;
      p.list.appendChild(all);
      p.setSub(it.count ? `${it.count} HAZIR` : 'BUGÜN TAMAM');

      // 0. today's runs: the daily Rush + the mountain of the day (PLAN_V3 8.5: one BUGÜN card)
      sec('GÜNÜN KOŞULARI');
      try {
        let dr = null; try { dr = JSON.parse(localStorage.getItem('patpat.dailyRush') || 'null'); } catch { /* ignore */ }
        const bst = dr && dr.dist > 0 && dr.key === dayKey() ? dr.dist : 0;
        let dcv = null; try { const b0 = save.runnerBest ? save.runnerBest() : 0; if (b0 >= 100) dcv = dcView(save.runnerDc ? save.runnerDc() : null, dayNum(), b0); } catch { /* ignore */ }
        p.list.appendChild(rowOf('🏃', "Günün Rush'ı", dcv ? `Hedef ${dcv.hit}/3 · Deneme ${dcv.n}/3` : bst ? `${Math.round(bst)} m` : 'Herkese aynı pist: bugün dene', button(`fm-btn sm${bst ? '' : ' glow'}`, 'OYNA', () => { closePanel(true); sfx('confirm'); if (cb.onDailyRush) cb.onDailyRush(); })));
        if (cb.onDaily && save.cigDailyOpen && save.cigDailyOpen()) {
          p.list.appendChild(rowOf('🏔', 'Günün Dağı', info.dailyBest > 0 ? `Rekor: ${fmtTons(info.dailyBest)}` : 'Her gün yeni bir dağ', button(`fm-btn sm${info.dailyBest > 0 ? '' : ' glow'}`, 'OYNA', () => { closePanel(true); sfx('confirm'); try { meta.setMode('daily'); } catch { /* ignore */ } cb.onDaily(); })));
        }
      } catch { /* ignore */ }

      // 1. daily reward + streak
      sec('GÜNLÜK ÖDÜL');
      try {
        const d = meta.daily();
        const right = d.available
          ? button('fm-btn sm glow', 'AL', after(rew(() => { const g = meta.claimDaily(); if (g && cb.onReward) { try { cb.onReward('daily', g); } catch { /* ignore */ } } return g; })))
          : button('fm-btn sm', 'AÇ', () => openDaily());
        p.list.appendChild(rowOf(d.streak > 0 ? '🔥' : '🌱', d.streak > 0 ? `${d.streak} günlük seri` : 'Serini başlat', d.available ? `Gün ${d.day}: ${rewardLine(d.reward)}` : `Sonraki ödül ${fmtLeft(d.nextInMs)} sonra`, right));
        const h = meta.holiday();
        if (h && !h.claimed) p.list.appendChild(rowOf(h.emoji || '🎉', h.name, rewardLine({ coins: h.coins }), button('fm-btn sm glow', 'AL', after(rew(() => meta.claimHoliday())))));
      } catch { /* ignore */ }

      // 2. today's 3 missions
      sec('GÜNLÜK GÖREVLER');
      try {
        for (const t of meta.dailyTasks().tasks) {
          const right = t.claimed ? el('div', 'fm-ok', '✓') : t.done ? button('fm-btn sm glow', 'AL', after(rew(() => { const g = meta.claimDailyTask(t.i); if (g && cb.onReward) { try { cb.onReward('daily', g); } catch { /* ignore */ } } return g; }))) : null;
          p.list.appendChild(rowOf(t.icon, t.text, 'Ödül: ' + rewardLine(t.reward), right, add(el('div', 'fm-abar'), barOf(t.value, t.goal), el('div', 'fm-bn', t.goal > 1 ? `${fmt(t.value)}/${fmt(t.goal)}` : (t.done ? '1/1' : '0/1')))));
        }
      } catch { /* ignore */ }

      // 3. season (opens at player level 6 for a new player)
      try {
        if (!keyOpen('season')) throw new Error('locked');
        const s = meta.season();
        sec('SEZON AVI');
        const nx = s.tiers.find((t) => t.state === 'locked');
        const rdy = s.tiers.filter((t) => t.state === 'ready');
        const right = rdy.length ? button('fm-btn sm glow', 'AL', after(rew(() => { let any = null; for (const t of rdy) { const g = meta.seasonClaim(t.n); if (g) any = g; } return any; }))) : button('fm-btn sm', 'AÇ', () => openSeason());
        p.list.appendChild(rowOf('🧣', `Sezon ${s.claimed}/${s.total}`, nx ? `Sıradaki ödül: ${s.tokens}/${nx.need} 🧣 · ${s.daysLeft}g kaldı` : 'Tüm ödüller tamam!', right, nx ? add(el('div', 'fm-abar'), barOf(s.tokens, nx.need)) : null));
      } catch { /* ignore */ }

      // 4. wheel / globe / postcard
      sec('ŞANS · KÖY');
      try {
        const spun = !(save.wheelSeen && save.wheelSeen() && save.wheelDay() !== meta.today());
        p.list.appendChild(rowOf('🎡', 'ŞANS ÇARKI', spun ? 'Yarın yeniden çevir!' : 'Günlük bedava çevirme hazır!', spun ? null : button('fm-btn sm glow', 'ÇEVİR', () => { closePanel(true); openWheel(false); })));
      } catch { /* ignore */ }
      try {
        const v = meta.village();
        p.list.appendChild(rowOf('📖', 'ALBÜM', 'Yuttukların burada birikir', button('fm-btn sm', 'AÇ', () => { closePanel(true); cb.onAlbum?.(); })));
        p.list.appendChild(rowOf('🏡', 'YETİ KÖYÜ', v.available ? `Köy vergisi: +${v.coins} ❄️` : 'Bugün toplandı · yarın yine gel', v.available ? button('fm-btn sm glow', 'TOPLA', after(rew(() => { const g = meta.collectVillage(); cb.onVillage?.(); return g; }))) : button('fm-btn sm', 'AÇ', () => openVillage())));
      } catch { /* ignore */ }

      // 5. letter hunt
      try {
        const h = meta.letterHunt(), WORD = getLang() === 'en' ? h.wordEn : h.word;
        sec('GÜNÜN KELİMESİ');
        const word = el('div', 'fm-word fm-td-word');
        h.found.forEach((got, i) => word.appendChild(el('div', `fm-chip${got ? ' got' : i === h.nextLetter ? ' next' : ''}`, got || i === h.nextLetter ? WORD[i] : '?')));
        p.list.appendChild(rowOf('🔤', h.complete ? 'Bugün tamam!' : `${h.count}/${WORD.length} harf`, `Ödül: ${rewardLine(h.reward)} · seri ${h.streakDay}/5`, button('fm-btn sm', 'AÇ', () => openHunt()), word));
      } catch { /* ignore */ }

      // 6. next achievement
      try {
        const a = meta.nextAchievement();
        if (a) { sec('YAKIN BAŞARIM'); p.list.appendChild(rowOf(a.icon, a.name, a.desc, button('fm-btn sm', 'AÇ', () => openAchievements()), add(el('div', 'fm-abar'), barOf(a.value, a.goal), el('div', 'fm-bn', `${fmt(a.value)}/${fmt(a.goal)}`)))); }
      } catch { /* ignore */ }

      // secondary entry points (the old screens stay reachable)
      sec('DİĞER');
      const more = el('div', 'fm-td-more');
      add(more, button('fm-btn sm', '🏆 Başarımlar', () => openAchievements()), button('fm-btn sm', '📜 Görevler', () => openMissions()), keyOpen('season') ? button('fm-btn sm', '🧣 Sezon', () => openSeason()) : null, button('fm-btn sm', '🎁 Günlük', () => openDaily()), button('fm-btn sm', '🛂 Pasaport', () => openPassport()), button('fm-btn sm', '💪 GÜÇ', () => openPower()));
      p.list.appendChild(more);
    }
    render();
    return p;
  }

  function openPostcard() {
    sfx('click');
    const p = openPanel({ id: 'post', title: 'YETİ POSTASI', pills: ['coins'] });
    let c = null;
    try { c = meta.postcard(); } catch { /* ignore */ }
    if (!c) return p;
    p.setSub(c.available ? 'BUGÜNKÜ KART' : 'BUGÜNÜN KARTI');
    const card = add(el('div', 'fm-card'), el('div', 'st', 'YETİ POSTASI'), el('div', 'yt', '🦣'), el('div', 'tx', c.msg), el('div', 'cp', `🎟️ KUPON: +${c.coins} ❄️`));
    p.list.appendChild(card);
    if (c.available) {
      const bt = button('fm-btn glow', 'KUPONU AL', () => {
        let g = null;
        try { g = meta.openPostcard(); } catch { /* ignore */ }
        if (g) { sfx('confirm'); confetti(40); coinFly(bt); toast({ icon: '✉️', title: `+${g.coins} ❄️`, sub: 'Yeti Postası kuponu', kind: 'gold', ms: 2200 }); }
        bt.remove(); updateMain();
      });
      p.list.appendChild(bt);
    } else p.list.appendChild(el('div', 'fm-note', 'Kupon alındı. Yarın yeni kart gelecek!'));
    return p;
  }

  function openAchievements() {
    sfx('click');
    const p = openPanel({ id: 'ach', title: 'BAŞARIMLAR', tabs: ['TÜMÜ', 'AÇIK', 'GİZLİ'], onTab: () => render(), pills: ['coins', 'crystals'] });
    const secretHint = (def) => def.hint || 'Gizli bir şey var...';

    function row(def) {
      const pr = meta.progress(def.id);
      const hidden = def.secret && !pr.done;
      const r = el('div', `fm-row${pr.done ? ' done' : ''}${pr.claimed ? ' claimed' : ''}${hidden ? ' secret' : ''}`);
      const ico = el('div', 'fm-aico', hidden ? '❓' : def.icon);
      const mid = el('div', 'fm-amid');
      add(mid, el('div', 'fm-an', hidden ? '???' : def.name), el('div', 'fm-ad', hidden ? `İpucu: ${secretHint(def)}` : def.desc));
      if (!hidden && def.goal > 1) {
        const bar = el('div', 'fm-abar');
        const b = el('div', 'fm-bar');
        const fill = el('i');
        setCss(fill, '--p', `${Math.round((pr.value / pr.goal) * 100)}%`);
        b.appendChild(fill);
        add(bar, b, el('div', 'fm-bn', `${fmt(pr.value)}/${fmt(pr.goal)}`));
        mid.appendChild(bar);
      }
      mid.appendChild(el('div', 'fm-ar', hidden ? '🎁 ???' : rewardLine(def.reward)));
      add(r, ico, mid);
      if (pr.done && !pr.claimed) {
        const claimBtn = button('fm-btn sm glow', 'AL', () => claimOne(def, r, claimBtn));
        r.appendChild(claimBtn);
      } else if (pr.claimed) {
        r.appendChild(el('div', 'fm-ok', '✓'));
      }
      return r;
    }

    function claimOne(def, rowEl, btn) {
      const given = meta.claimAchievement(def.id);
      if (!given) { render(); return; }
      sfx('reward');
      if (cb.onReward) { try { cb.onReward('achievement', given); } catch { /* ignore */ } }
      if (given.coins) fly(btn, p.pills.coins.el, '❄️', 6, () => p.refreshPills(true));
      if (given.crystals) fly(btn, p.pills.crystals.el, '💎', 3, () => p.refreshPills(true));
      if (given.skin || given.trail) toast({ icon: '🎁', title: 'YENİ EŞYA!', sub: given.skin ? nameOf(SKINS, given.skin) : nameOf(TRAILS, given.trail), kind: 'gold' });
      rowEl.classList.add('fm-popc');
      const keep = p.body.scrollTop;
      const t = setTimeout(() => { if (activePanel === p) { render(); p.body.scrollTop = keep; } }, 700);
      p.timers.push(t);
    }

    function render() {
      clear(p.list);
      let unclaimed = meta.unclaimedCount();
    try { unclaimed += meta.season().ready | 0; } catch { /* ignore */ }
    try { unclaimed += Math.max(0, meta.stamps().filter((x) => x.got).length - (parseInt(localStorage.getItem('patpat.stampsSeen') || '0', 10) || 0)); } catch { /* ignore */ }
      p.setSub(`${meta.doneCount()}/${ACHIEVEMENTS.length} AÇIK${unclaimed ? ` · ${unclaimed} ÖDÜL BEKLİYOR` : ''}`);
      let items = ACHIEVEMENTS.slice();
      const state = (d) => meta.progress(d.id);
      if (p.tab === 1) items = items.filter((d) => state(d).done);
      else if (p.tab === 2) items = items.filter((d) => d.secret);
      const rank = (d) => {
        const s = state(d);
        if (s.done && !s.claimed) return 0;
        if (d.secret && !s.done) return 3;
        if (s.claimed) return 2;
        return 1;
      };
      items.sort((a, b) => {
        const ra = rank(a), rb = rank(b);
        if (ra !== rb) return ra - rb;
        if (ra === 1) return state(b).value / state(b).goal - state(a).value / state(a).goal;
        return 0;
      });
      if (p.tab === 0 && unclaimed > 1) {
        p.list.appendChild(button('fm-btn big green', `HEPSİNİ AL (${unclaimed})`, () => {
          sfx('reward');
          let coinsSum = 0;
          let crystalsSum = 0;
          for (const d of ACHIEVEMENTS) {
            const s = meta.progress(d.id);
            if (s.done && !s.claimed) {
              const g = meta.claimAchievement(d.id);
              if (g) { coinsSum += g.coins || 0; crystalsSum += g.crystals || 0; if (cb.onReward) { try { cb.onReward('achievement', g); } catch { /* ignore */ } } }
            }
          }
          confetti(40);
          if (coinsSum) fly(p.body, p.pills.coins.el, '❄️', 10, () => p.refreshPills(true));
          if (crystalsSum) fly(p.body, p.pills.crystals.el, '💎', 4, () => p.refreshPills(true));
          const t = setTimeout(() => { if (activePanel === p) render(); }, 700);
          p.timers.push(t);
        }));
      }
      if (!items.length) p.list.appendChild(el('div', 'fm-note', p.tab === 1 ? 'Henüz açık başarım yok. Oyna, kazan!' : 'Burada bir şey yok.'));
      for (const d of items) p.list.appendChild(row(d));
      if (p.tab === 2) p.list.appendChild(el('div', 'fm-note', `🐇 ${meta.stats().eggs}/${EGGS.length} sır bulundu. Menüde, oyunda, her yerde bir şeyler saklı...`));
    }

    render();
    return p;
  }

  // ---------------------------------------------------------------------------------------------- settings

  function openSettings() {
    sfx('click');
    const p = openPanel({ id: 'settings', title: 'AYARLAR', sub: `PATPAT v${VERSION}`, pills: [] });

    function toggleRow(icon, label, key, fn) {
      const r = el('div', 'fm-row');
      const sw = button(`fm-sw${toggles()[key] ? ' on' : ''}`, '', () => {
        const next = !toggles()[key];
        try { if (fn) fn(next); } catch { /* ignore */ }
        sfx('toggle');
        sw.classList.toggle('on', !!toggles()[key]);
      }, label);
      sw.setAttribute('role', 'switch');
      sw.setAttribute('aria-checked', String(!!toggles()[key]));
      add(r, el('div', 'fm-aico', icon), el('div', 'fm-tgl', label), sw);
      return r;
    }

    add(p.list, toggleRow('🔊', 'SES', 'sound', cb.onSound), toggleRow('🎵', 'MÜZİK', 'music', cb.onMusic), toggleRow('📳', 'TİTREŞİM', 'haptics', cb.onHaptics));

    const lr = el('div', 'fm-row');
    const lbtn = button('fm-btn blue', getLang() === 'en' ? '🇬🇧 English' : '🇹🇷 Türkçe', () => { sfx('toggle'); setLang(getLang() === 'en' ? 'tr' : 'en'); });
    add(lr, el('div', 'fm-aico', getLang() === 'en' ? '🇬🇧' : '🇹🇷'), el('div', 'fm-tgl', 'DİL'), lbtn);
    p.list.appendChild(lr);

    const vr = el('div', 'fm-row');
    const vlabel = el('div', 'fm-tgl', 'GÖRÜNÜM');
    const vbtn = button('fm-btn blue', `Görünüm: ${toggles().visualName}`, () => {
      let name;
      try { name = cb.onVisualCycle ? cb.onVisualCycle() : null; } catch { name = null; }
      sfx('toggle');
      vbtn.textContent = `Görünüm: ${name || toggles().visualName}`;
    });
    add(vr, el('div', 'fm-aico', '🖼️'), vlabel, vbtn);
    p.list.appendChild(vr);

    // local error report: copies the error log (window.onerror ring buffer in localStorage) to the clipboard; nothing is sent anywhere
    const er = el('div', 'fm-row');
    const ebtn = button('fm-btn blue', 'KOPYALA', async () => {
      sfx('click');
      let ok = false;
      try { ok = await platform.copyText(platform.errorLogText(VERSION)); } catch { ok = false; }
      toast({ icon: ok ? '📋' : '⚠️', title: ok ? 'Hata kaydı kopyalandı' : 'Kopyalanamadı', sub: ok ? 'Geliştiriciye gönderebilirsin' : '', ms: 2200 });
    });
    add(er, el('div', 'fm-aico', '🐞'), el('div', 'fm-tgl', 'Hata bildir'), ebtn);
    p.list.appendChild(er);

    // KAYDI AKTAR / YÜKLE: the whole save as one code (backup.js); it is shown and copied here, never sent anywhere
    p.list.appendChild(el('div', 'fm-sec', 'KAYIT'));
    const box = el('textarea', 'fm-code');
    box.setAttribute('aria-label', 'Kayıt kodu');
    box.spellcheck = false;
    box.style.display = 'none';
    box.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });
    const xr = el('div', 'fm-row');
    add(xr, el('div', 'fm-aico', '📤'), el('div', 'fm-tgl', 'KAYDI AKTAR'), button('fm-btn blue', 'KOPYALA', async () => {
      sfx('click');
      let code = '';
      try { code = exportCode(); } catch { code = ''; }
      box.value = code; box.readOnly = true; box.style.display = ''; box.select?.();
      let ok = false;
      try { ok = !!code && await platform.copyText(code); } catch { ok = false; }
      toast({ icon: ok ? '📋' : '📤', title: ok ? 'Kayıt kodu kopyalandı' : 'Kodu seç ve kopyala', sub: 'Yeni telefonda AYARLAR > KAYDI YÜKLE', ms: 2600 });
    }));
    const ir = el('div', 'fm-row');
    add(ir, el('div', 'fm-aico', '📥'), el('div', 'fm-tgl', 'KAYDI YÜKLE'), button('fm-btn blue', 'YAPIŞTIR', async () => {
      sfx('click');
      if (box.style.display === 'none' || box.readOnly) {
        box.readOnly = false; box.value = ''; box.style.display = '';
        try { box.value = (await navigator.clipboard?.readText?.()) || ''; } catch { /* the player pastes by hand */ }
        box.placeholder = tr('Kayıt kodunu buraya yapıştır');
        box.focus();
        if (!box.value) return;
      }
      const code = box.value.trim();
      if (!code) { sfx('error'); return; }
      confirmBox('KAYDI YÜKLE', 'Bu telefondaki ilerleme silinip koddaki kayıt yüklenecek. Emin misin?', 'YÜKLE', () => {
        const r = importCode(code);   // (reloads the page on success)
        if (!r.ok) { sfx('error'); toast({ icon: '⚠️', title: 'Kod geçersiz', sub: r.error === 'checksum' ? 'Kod eksik ya da bozuk kopyalanmış' : 'Bu bir PATPAT kayıt kodu değil', ms: 2600 }); }
      });
    }));
    add(p.list, xr, ir, box, el('div', 'fm-note', 'Kod sadece sende kalır: hiçbir yere gönderilmez.'));

    p.list.appendChild(el('div', 'fm-sec', 'İSTATİSTİKLER'));
    const s = meta.stats();
    const tiles = [
      ['SEVİYE', s.level], ['TOPLAM KOŞU', fmt(s.runs)], ['EN UZUN KOŞU', fmtDist(s.bestDistance)], ['TOPLAM MESAFE', fmtDist(s.totalDistance)],
      ['YUTULAN', fmt(s.swallowed)], ['SONSUZ REKORU', fmtTons(save && save.cigEndlessBest ? save.cigEndlessBest().tons : 0)], ['KIRILAN ENGEL', fmt(s.smashed)], ['KIL PAYI', fmt(s.closeCalls)],
      ['TOPLANAN TON', fmtTons(s.totalTons)], ['YILDIZ', `⭐ ${s.stars}`], ['BAŞARIM', `${s.achievements}/${s.achievementsTotal}`], ['SIRLAR', `${s.eggs}/${s.eggsTotal}`],
      ['ÇARPAN', `x${s.multiplier}`], ['GÖREV SETİ', fmt(s.missionSets)], ['MACERA', `⭐ ${s.campaignStars}/300`], ['BÖLÜM', `${s.campaignCleared}/100`],
      ['KASABA', `${save && save.cigCleared ? save.cigCleared() : 0}/${DAG_COUNT}`],
      ['KOSTÜM', `${SKINS.filter((x) => save.isOwned('skin', x.id)).length}/${SKINS.length}`], ['KARTPOSTAL', (() => { try { const k = meta.cards(); return `${k.n}/${k.total}`; } catch { return '0/' + POSTCARDS; } })()], ['ÇIĞ ⭐', `⭐ ${save && save.cigLvTotalStars ? save.cigLvTotalStars() : 0}/${DAG_COUNT * 3}`],
    ];
    const grid = el('div', 'fm-stats');
    for (const [k, v] of tiles) add(grid, add(el('div', 'fm-stat'), el('b', '', String(v)), el('span', '', k)));
    p.list.appendChild(grid);

    const cr = el('div', 'fm-credits');
    cr.appendChild(el('div', '', '3D modeller: Kenney (kenney.nl) — CC0 · Ses efektleri: Kenney, rubberduck (OpenGameArt) — CC0 · Müzik ve kod: PATPAT ekibi'));
    cr.appendChild(el('div', '', 'Görseller PATPAT için yapay zekâ ile üretildi · Modeller PATPAT için Blender’da yapıldı'));
    cr.appendChild(el('em', '', `PATPAT v${VERSION}`));
    // privacy policy (also bundled as privacy.html): opens in the system browser, so the game itself is never navigated away
    const pv = el('a', 'fm-priv', 'Gizlilik Politikası');
    pv.href = PRIVACY_URL; pv.target = '_blank'; pv.rel = 'noopener noreferrer';
    pv.addEventListener('click', () => sfx('click'));
    cr.appendChild(pv);
    const lic = el('div', 'fm-lic');
    lic.style.display = 'none';
    for (const [n, l] of LICENSES) add(lic, el('b', '', n), el('span', '', l));
    add(lic, el('b', '', 'MIT'), el('span', '', MIT_TEXT));
    const lbt = button('fm-priv fm-licbtn', 'Açık kaynak lisansları', () => {
      sfx('click');
      lic.style.display = lic.style.display === 'none' ? '' : 'none';
      lbt.setAttribute('aria-expanded', String(lic.style.display !== 'none'));
      if (lic.style.display !== 'none') { try { lic.scrollIntoView({ block: 'nearest' }); } catch { /* ignore */ } }
    });
    lbt.setAttribute('aria-expanded', 'false');
    cr.appendChild(lbt);
    cr.appendChild(lic);
    p.list.appendChild(cr);
    return p;
  }

  // ---------------------------------------------------------------------------------------------- missions

  // ---------------------------------------------------------------------------------------------- daily tasks + records

  const fmtLeft = (ms) => { const m = Math.max(0, Math.ceil(ms / 60000)); return `${Math.floor(m / 60)} sa ${m % 60} dk`; };
  function claimTask(i) {
    const g = meta.claimDailyTask(i);
    if (!g) return false;
    sfx('reward');
    try { cb.onReward?.('daily', g); } catch { /* ignore */ }
    cb.onVillage?.();
    if (mainOpen) updateMain();
    return true;
  }
  function openDailyTasks() {
    const p = openPanel({ id: 'dtasks', title: 'GÜNLÜK GÖREVLER', pills: ['coins', 'crystals'] });
    function render() {
      clear(p.list);
      const dt = meta.dailyTasks();
      p.setSub(dt.allClaimed ? 'HEPSİ TAMAM!' : 'HER GÜN 3 YENİ GÖREV');
      for (const t of dt.tasks) {
        const r = el('div', `fm-row fm-dt-row${t.done && !t.claimed ? ' done' : ''}`);
        const mid = el('div', 'fm-amid');
        add(mid, el('div', 'fm-an', t.text));
        const b = el('div', 'fm-bar'); const fill = el('i');
        setCss(fill, '--p', `${Math.round((t.value / t.goal) * 100)}%`);
        b.appendChild(fill);
        add(mid, add(el('div', 'fm-abar'), b, el('div', 'fm-bn', t.goal > 1 ? `${fmt(t.value)}/${fmt(t.goal)}` : (t.done ? '1/1' : '0/1'))));
        add(mid, el('div', 'fm-ad', 'Ödül: ' + rewardLine(t.reward)));
        add(r, el('div', 'fm-aico', t.icon), mid);
        if (t.claimed) r.appendChild(el('div', 'fm-ok', '✓'));
        else if (t.done) {
          r.appendChild(button('fm-btn sm glow', 'AL', () => {
            if (!claimTask(t.i)) { sfx('error'); return; }
            p.refreshPills(true); render();
          }));
        }
        p.list.appendChild(r);
      }
      p.list.appendChild(el('div', 'fm-dt-t', `Yenilenmesine ${fmtLeft(dt.nextInMs)} (gece yarısı)`));
      const d = meta.daily();
      const sr = el('div', 'fm-row');
      add(sr, el('div', 'fm-aico', d.streak > 0 ? '🔥' : '🌱'), add(el('div', 'fm-amid'), el('div', 'fm-an', d.streak > 0 ? `${d.streak} günlük seri` : 'Günlük seri'), el('div', 'fm-ad', d.available ? 'Bugünün ödülü hazır!' : 'Bugünün ödülünü aldın')),
        button(`fm-btn sm${d.available ? ' glow' : ''}`, d.available ? 'AL' : 'AÇ', () => openDaily()));
      p.list.appendChild(sr);
      const rc = meta.records();
      p.list.appendChild(el('div', 'fm-sec', 'REKORLAR'));
      const card = (title, rows) => { const c = el('div', 'fm-rec'); c.appendChild(el('h4', '', title)); for (const [k, v] of rows) add(c, add(el('div', '', k), el('b', '', v))); p.list.appendChild(c); };
      card('❄️ YETİ RUSH', [['EN UZUN MESAFE', rc.yeti.dist > 0 ? fmtDist(rc.yeti.dist) : '-'], ['EN YÜKSEK SKOR', rc.yeti.score > 0 ? fmt(rc.yeti.score) : '-']]);
      card('⛰️ ÇIĞ DAĞLAR', [['TAMAMLANAN DAĞ', `${save && save.cigCleared ? save.cigCleared() : 0}/${DAG_COUNT}`], ['TOPLAM YILDIZ', `⭐ ${save && save.cigLvTotalStars ? save.cigLvTotalStars() : 0}/${DAG_COUNT * 3}`]]);
      card('∞ ÇIĞ SONSUZ', [['EN ÇOK KAR', rc.cig.tons > 0 ? fmtTons(rc.cig.tons) : '-'], ['EN YÜKSEK BOYUT', rc.cig.tier >= 1 ? ['', 'Kartopu', 'Çığ', 'Mega Çığ', 'Felaket', 'Kıyamet'][Math.min(5, rc.cig.tier)] : '-']]);
      card('⚔️ KARTOPU ARENA', [['EN BÜYÜK KÜTLE', rc.arena.mass > 0 ? fmt(rc.arena.mass) : '-'], ['TOPLAM KÜTLE', rc.arena.xp > 0 ? fmt(rc.arena.xp) : '-']]);
      p.list.appendChild(el('div', 'fm-note', "Kar tanelerini Dolap'ta yeni toplara ve izlere harca."));
      const dr = el('div', 'fm-row');
      add(dr, el('div', 'fm-aico', '📜'), add(el('div', 'fm-amid'), el('div', 'fm-an', 'Çarpan görevleri'), el('div', 'fm-ad', 'Skor çarpanını büyüten görev seti')), button('fm-btn sm', 'AÇ', () => openMissions()));
      p.list.appendChild(dr);
    }
    sfx('open');
    render();
    return p;
  }

  function openMissions() {
    sfx('click');
    const p = openPanel({ id: 'missions', title: 'GÖREVLER', pills: ['coins', 'crystals'] });

    function render() {
      clear(p.list);
      const mult = meta.multiplier();
      const max = meta.maxMultiplier();
      p.setSub(`SET #${meta.missionSetsDone() + 1}`);

      const mb = el('div', 'fm-multbig');
      const badge = el('div', 'fm-mult', `x${mult}`);
      const txt = el('div', '');
      add(txt, el('div', 'mt', 'KALICI SKOR ÇARPANI'));
      add(txt, el('div', 'ms', mult >= max ? 'Maksimum çarpana ulaştın!' : `3 görevi bitir, çarpan x${mult + 1} olsun. En fazla x${max}. Skorun her zaman bu çarpanla çarpılır.`));
      add(mb, badge, txt);
      p.list.appendChild(mb);

      const ms = meta.missions();
      ms.forEach((m, i) => {
        const r = el('div', `fm-row fm-mrow${m.done ? ' done' : ''}`);
        const mid = el('div', 'fm-amid');
        add(mid, el('div', 'fm-an', m.text));
        const bar = el('div', 'fm-abar');
        const b = el('div', 'fm-bar');
        const fill = el('i');
        setCss(fill, '--p', `${Math.round((m.value / m.goal) * 100)}%`);
        b.appendChild(fill);
        add(bar, b, el('div', 'fm-bn', `${fmt(m.value)}/${fmt(m.goal)}`));
        mid.appendChild(bar);
        add(r, el('div', 'fm-aico', m.icon), mid);
        if (m.done) r.appendChild(el('div', 'fm-ok', '✓'));
        else {
          const cost = meta.skipCost();
          const sk = button('fm-skip', '', () => {
            if (!meta.skipMission(i)) { sk.classList.add('fm-shake'); sfx('error'); setTimeout(() => sk.classList.remove('fm-shake'), 340); return; }
            sfx('confirm');
            p.refreshPills(true);
            render();
          }, 'Görevi değiştir');
          add(sk, el('b', '', '↻'), document.createTextNode('💎 1'));   // (no free daily swap: one less daily chore)
          void cost;
          r.appendChild(sk);
        }
        p.list.appendChild(r);
      });

      const rw = meta.missionSetReward();
      p.list.appendChild(el('div', 'fm-note', `SET ÖDÜLÜ: ${rewardLine(rw)}`));

      // shortcuts (the lobby only has room for five buttons)
      const unclaimed = meta.unclaimedCount();
      const link = (icon, name, desc, label, glow, fn) => {
        const rr = el('div', 'fm-row');
        add(rr, el('div', 'fm-aico', icon), add(el('div', 'fm-amid'), el('div', 'fm-an', name), el('div', 'fm-ad', desc)), button(`fm-btn sm${glow ? ' glow' : ''}`, label, fn));
        p.list.appendChild(rr);
      };
      link('🏆', 'Başarımlar', `${meta.doneCount()}/${ACHIEVEMENTS.length} açık${unclaimed ? ` · ${unclaimed} ödül seni bekliyor` : ''}`, unclaimed ? 'AL' : 'AÇ', unclaimed > 0, () => openAchievements());
      { const ss = meta.stamps(); link('🛂', 'Kış Pasaportu', `${ss.filter((x) => x.got).length}/${ss.length} damga`, 'AÇ', false, () => openPassport()); }
      const hh = meta.letterHunt();
      link('🔤', 'Günün kelimesi', hh.complete ? 'Bugün tamam!' : `${hh.count}/${hh.word.length} harf · koşarken harfleri topla`, 'AÇ', false, () => openHunt());
      link('⚡', 'Güçlendirmeler', 'Kar tanesiyle kalıcı güçlen', 'GÜÇ', false, () => openPower());
      if (cb.onDaily) link('🏔️', `Günün Dağı #${info.dailyNum}`, save.cigDailyOpen() ? (info.dailyBest > 0 ? `Rekorun: ${fmtTons(info.dailyBest)}` : 'Bugünün özel dağı') : "DAĞ 3'ü bitirince açılır", save.cigDailyOpen() ? 'OYNA' : '🔒', false, () => { if (!save.cigDailyOpen()) { toast({ icon: '🔒', title: "Günün Dağı için DAĞ 3'ü bitir", ms: 1800 }); return; } closePanel(true); try { meta.setMode('daily'); } catch { /* ignore */ } cb.onDaily(); });
    }

    render();
    return p;
  }

  // ---------------------------------------------------------------------------------------------- upgrades

  function openPower(focusId) {      // focusId: scroll to and mark that upgrade row (the result screen's YOU CAN BUY IT button)
    sfx('click');
    // 4th branch = the permanent Rush perks (save.perm; save keys unchanged): they used to be a second upgrade screen inside the wardrobe
    const BR = [...POWER_BRANCHES, { id: 'perm', name: 'KALICI', icon: '🏔️', ids: [] }];
    const p = openPanel({ id: 'up', title: 'GÜÇ', sub: 'KALICI GÜÇLENME', pills: ['coins', 'crystals'], tabs: BR.map((b) => `${b.icon} ${b.name}`), onTab: () => render() });
    // GÜÇ screen (PLAN_V3 8.2): three branches (TOP / GÜÇLER / KAZANÇ), 5 tiers each; the game lanes read meta.upgradeValue(id)
    const fmtUp = (u, v) => (u.durations ? `${String(v).replace('.', ',')} sn` : u.id === 'flakes' || u.id === 'xp' ? `×${v}` : u.id === 'topSize' ? `+${v.toFixed(2)} kademe` : u.id === 'topMagnet' ? `+${v.toFixed(2)} m` : u.id === 'topMelt' ? `-${Math.round(v * 100)}%` : `+${Math.round(v * 100)}%`);
    const buzz = (b) => { b.classList.add('fm-shake'); sfx('error'); setTimeout(() => b.classList.remove('fm-shake'), 340); };

    let bestBuy = null;
    function powerRow(u) {
      const lv = meta.upgradeLevel(u.id);
      const cost = meta.upgradeCost(u.id);
      const vals = u.durations || u.values;
      const r = el('div', 'fm-row fm-up');
      r.dataset.up = u.id;
      const mid = el('div', 'fm-amid');
      add(mid, el('div', 'fm-an', u.name), el('div', 'fm-ad', u.desc), el('div', 'fm-ar', lv < 5 ? `${fmtUp(u, vals[lv])} → ${fmtUp(u, vals[lv + 1])}` : `${fmtUp(u, vals[lv])} (en yüksek)`));
      const pips = el('div', 'fm-pips');
      for (let i = 0; i < 5; i++) pips.appendChild(el('i', i < lv ? 'on' : ''));
      pips.appendChild(el('b', 'fm-pn', `${lv}/5`));   // (how many levels there are: the price alone says nothing)
      mid.appendChild(pips);
      if (bestBuy && bestBuy.id === u.id) mid.firstChild.appendChild(el('span', 'fm-bb', 'EN İYİ ALIM'));   // (the cheapest upgrade you can pay for now)
      add(r, setIcon(el('div', 'fm-aico'), u.icon), mid);
      if (cost === null) r.appendChild(button('fm-btn sm on', 'MAKS ✓'));
      else {
        const pc = shopPrice(cost);
        const afford = coins() >= pc;
        const b = button(`fm-btn${afford ? '' : ' poor'}`, `❄️ ${fmt(pc < cost ? pc : cost)}`, () => {
          if (!afford || !meta.buyUpgrade(u.id)) { buzz(b); return; }
          sfx('confirm');
          if (cb.onReward) { try { cb.onReward('upgrade', { upgrade: u.id }); } catch { /* ignore */ } }
          p.refreshPills(true);
          render();
          confetti(14);
        });
        if (pc < cost) b.prepend(el('s', 'fm-was', fmt(cost)));   // the coupon: old price struck through, no '%50' tag
        r.appendChild(b);
      }
      return r;
    }

    function permRow(u, lv) {      // same row as powerRow, bought through save.buyPerm (coupon aware via save.shopCharge)
      const cost = save.permCost ? save.permCost(u.id) : null;
      const r = el('div', 'fm-row fm-up');
      const mid = el('div', 'fm-amid');
      const pips = el('div', 'fm-pips');
      for (let i = 0; i < 5; i++) pips.appendChild(el('i', i < lv ? 'on' : ''));
      pips.appendChild(el('b', 'fm-pn', `${lv}/5`));
      add(mid, el('div', 'fm-an', u.name), el('div', 'fm-ad', u.desc), pips);
      add(r, setIcon(el('div', 'fm-aico'), u.icon), mid);
      if (cost == null) r.appendChild(button('fm-btn sm on', 'MAKS ✓'));
      else {
        const pc = shopPrice(cost), afford = coins() >= pc;
        const b = button(`fm-btn${afford ? '' : ' poor'}`, `❄️ ${fmt(pc < cost ? pc : cost)}`, () => {
          if (!afford || !save.buyPerm(u.id, cost)) { buzz(b); return; }
          sfx('confirm'); p.refreshPills(true); render(); confetti(14);
        });
        if (pc < cost) b.prepend(el('s', 'fm-was', fmt(cost)));   // the coupon: old price struck through, no '%50' tag
        r.appendChild(b);
      }
      return r;
    }

    function render() {
      clear(p.list);
      const br = BR[p.tab] || BR[0];
      if (br.id === 'perm') { const lv = save.perm ? save.perm() : {}; for (const u of PERKS) p.list.appendChild(permRow(u, Math.min(5, lv[u.id] || 0))); return; }
      bestBuy = null; try { const c = cheapestPower(); if (c && c.afford) bestBuy = c; } catch { /* ignore */ }
      for (const id of br.ids) { const u = UPGRADES.find((x) => x.id === id) || GUC.find((x) => x.id === id); if (u) p.list.appendChild(powerRow(u)); }
      if (br.id === 'power') {
        const sr = el('div', 'fm-row fm-up sled');
        const smid = el('div', 'fm-amid');
        add(smid, el('div', 'fm-an', `KIZAK · 🛷 ${meta.sleds()}`), el('div', 'fm-ad', 'Bir çarpışmayı affeder. Koşuda çift dokunarak kullan.'));
        add(sr, el('div', 'fm-aico', '🛷'), smid);
        const spc = shopPrice(SLED_PACK.price);
        const afford = coins() >= spc;
        const sb = button(`fm-btn blue${afford ? '' : ' poor'}`, `${SLED_PACK.count}'LÜ ❄️ ${fmt(spc)}`, () => {
          if (!afford || !meta.buySled(1)) { buzz(sb); return; }
          sfx('confirm');
          p.refreshPills(true);
          render();
        });
        sr.appendChild(sb);
        p.list.appendChild(sr);
        p.list.appendChild(el('div', 'fm-note', `💎 Kristal: devam etmek için (her seferinde 2 katı). Şu an: ${meta.crystals}`));
      }
      // rewarded gate: this row exists only once an ad SDK is wired (platform.rewardedAvailable())
      if (br.id === 'gain' && platform.rewardedAvailable()) {
        const rr = el('div', 'fm-row fm-up');
        add(rr, el('div', 'fm-aico', '🎁'), add(el('div', 'fm-amid'), el('div', 'fm-an', 'BEDAVA SANDIK'), el('div', 'fm-ad', 'Kısa bir reklam izle, bir sandık kazan.')));
        rr.appendChild(button('fm-btn blue', '📺 İZLE', () => {
          platform.rewarded('chest').then((ok) => { if (ok) { meta.addBoxes(1); sfx('reward'); confetti(30); if (mainOpen) updateMain(); render(); } }).catch(() => { /* ignore */ });
        }));
        p.list.appendChild(rr);
      }
    }

    // open on the branch of the cheapest upgrade that can be bought now (else TOP)
    let first = 0;
    try { const c = cheapestPower(); if (c && c.afford) first = c.tab; } catch { /* ignore */ }
    if (focusId) first = Math.max(0, POWER_BRANCHES.findIndex((b) => b.ids.includes(focusId)));
    render();
    if (first > 0) { const tabs = p.el.querySelectorAll('.fm-tab'); if (tabs[first]) tabs[first].click(); }
    if (focusId) { const row = p.list.querySelector(`[data-up="${focusId}"]`); if (row) { row.classList.add('fm-hl'); row.scrollIntoView({ block: 'center' }); } }
    return p;
  }
  // cheapest unfinished GÜÇ upgrade: { id, tab, price, afford } (null when everything is maxed)
  function cheapestPower() {
    let best = null;
    POWER_BRANCHES.forEach((b, tab) => {
      for (const id of b.ids) {
        const c = meta.upgradeCost(id);
        if (c !== null && (!best || c < best.cost)) best = { id, tab, cost: c };
      }
    });
    if (!best) return null;
    best.price = shopPrice(best.cost);
    best.have = coins();
    best.afford = best.have >= best.price;
    const d = GUC.find((x) => x.id === best.id) || UPGRADES.find((x) => x.id === best.id);
    best.name = d ? d.name : ''; best.icon = d ? d.icon : '⚡'; best.desc = d && d.desc ? d.desc : '';
    return best;
  }
  const openUpgrades = openPower; // old name kept for callers

  // ---------------------------------------------------------------------------------------------- level-up reward screen (PLAN_V3 8.4)
  const UNLOCK_INFO = {
    map: ['🗺️', 'MACERA AÇILDI!', 'Bölüm bölüm haritada ilerle, yıldız topla.'],
    cig: ['⛰️', 'ÇIĞ AÇILDI!', 'Büyü ve dağın dibindeki kasabayı yık.'],
    daily: ['🎁', 'GÜNLÜK ÖDÜL AÇILDI!', 'Her gün gir, seri yaptıkça ödül büyür.'],
    arena: ['⚔️', 'ARENA AÇILDI!', 'Botlara karşı dev haritada büyü.'],
    season: ['🧣', 'SEZON AÇILDI!', 'Haftalık Rush ve sezon ödülleri burada.'],
  };
  // One screen per pending level (meta.pendingLevelUps); the reward is paid when the player taps AL. No-op when nothing is pending.
  function openLevelUp(onDone) {
    closeBoxes();
    let pend = [];
    try { pend = meta.pendingLevelUps(); } catch { pend = []; }
    if (!pend.length) { if (onDone) { try { onDone(); } catch { /* ignore */ } } return null; }
    sfx('open');
    const ov = el('div', 'fm-boxov fm-lvup');
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Seviye atladın');
    host.appendChild(ov);
    boxEl = ov;
    let done = false;
    const finish = () => { if (done) return; done = true; closeBoxes(); if (mainOpen) updateMain(); if (onDone) { try { onDone(); } catch { /* ignore */ } } };
    // every pending level in ONE card: 'SEVİYE 30 → 33' with the rewards summed; AL claims them all
    function stage() {
      let q = [];
      try { q = meta.pendingLevelUps(); } catch { q = []; }
      if (!q.length) { finish(); return; }
      const sum = { coins: 0, crystals: 0 }, shards = {}, unl = [], mls = [];
      for (const { reward: rw } of q) {
        sum.coins += rw.coins | 0; sum.crystals += rw.crystals | 0;
        if (rw.shard) shards[rw.shard.id] = (shards[rw.shard.id] || 0) + rw.shard.n;
        if (rw.unlock && UNLOCK_INFO[rw.unlock]) unl.push(UNLOCK_INFO[rw.unlock]);
        if (rw.milestone) mls.push(rw.milestone);
      }
      const a = q[0].level - 1, b = q[q.length - 1].level;
      clear(ov);
      add(ov, el('div', 'fm-boxt fm-ol', 'SEVİYE ATLADIN!'), el('div', 'fm-lvbig fm-ol', q.length > 1 ? `SEVİYE ${a} → ${b}` : `SEVİYE ${b}`));
      for (const [ic, ttl, line] of unl.slice(0, 2)) ov.appendChild(add(el('div', 'fm-rcard rare'), el('div', 'ri', ic), el('div', 'rt', ttl), el('div', 'rs', line)));
      for (const m of mls.slice(0, 2)) ov.appendChild(add(el('div', 'fm-rcard rare'), el('div', 'ri', m.type === 'village' ? '🏡' : m.type === 'arena' ? '🗺️' : '✨'), el('div', 'rt', m.name), el('div', 'rs', 'YENİ!')));
      const ids = Object.keys(shards);
      if (ids.length) {
        const c = el('div', 'fm-rcard'), ri = el('div', 'ri');
        ri.appendChild(previewEl('skin', ids[0]));
        add(c, ri, el('div', 'rt', ids.map((id) => nameOf(SKINS, id)).slice(0, 3).join(', ')), el('div', 'rs', `🧩 +${ids.reduce((t, id) => t + shards[id], 0)} parça`));
        ov.appendChild(c);
      }
      const bits = rewardLine(sum);
      if (bits) ov.appendChild(add(el('div', 'fm-sumlist'), el('span', '', bits)));
      ov.appendChild(button('fm-btn big green', 'AL', () => {
        sfx('reward');
        for (let i = 0; i < q.length; i++) {
          let got = null;
          try { got = meta.claimLevelUp(); } catch { got = null; }
          if (!got) break;
          if (cb.onReward) { try { cb.onReward('level', got); } catch { /* ignore */ } }
        }
        cb.onVillage?.();   // (a village plot milestone opens a slot)
        confetti(60);
        stage();
      }));
    }
    stage();
    return { close: finish };
  }
  let lvTimer = 0;
  function scheduleLevelUp(delay = 900) {
    clearTimeout(lvTimer);
    lvTimer = setTimeout(() => {
      if (!mainOpen) return;
      if (boxEl || modalEl || activePanel || chCard || feastUi || resultEl || wheelEl || wheelPending()) { scheduleLevelUp(1500); return; }
      try { if ((popped === false || popped === 'level') && meta.pendingLevelUps().length) openLevelUp(); } catch { /* ignore */ }
    }, delay);
  }

  // ---------------------------------------------------------------------------------------------- level road
  // SEVİYE YOLU: the 100 player levels as a strip (meta.levelRoad): what each level pays, milestones marked, the current one centred
  function openLevelRoad() {
    const li = meta.levelInfo();
    const p = openPanel({ id: 'road', title: 'SEVİYE YOLU', sub: `SEVİYE ${li.level} · ${fmt(li.cur)}/${fmt(li.need)} XP`, pills: ['coins', 'crystals'] });
    const strip = el('div', 'fm-road');
    let cur = null;
    for (const x of meta.levelRoad()) {
      const rw = x.reward || {}, m = x.milestone;
      const ic = m ? (m.type === 'village' ? '🏡' : m.type === 'arena' ? '🗺️' : '✨') : rw.unlock ? '🔓' : rw.shard ? '🧩' : rw.crystals ? '💎' : rw.coins ? '❄️' : '⛄';
      const n = add(el('div', `fm-rn${x.unlocked ? ' on' : ''}${m ? ' ms' : ''}${x.level === li.level ? ' cur' : ''}`), el('b', '', String(x.level)), el('i', '', ic), el('small', '', m ? m.name : rw.unlock ? tr(UNLOCK_NAMES[rw.unlock] || rw.unlock) : rw.coins ? '+' + rw.coins : rw.shard ? '+' + rw.shard.n : ''));
      if (m && m.type === 'prestige') n.classList.add('ring');   // past level 100: a gold ring every 10th
      if (x.level === li.level) cur = n;
      strip.appendChild(n);
    }
    strip.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });
    p.list.appendChild(strip);
    try { const c = meta.crownRoad(), rings = meta.prestige(); p.list.appendChild(el('div', 'fm-note', `👑 Taç yolu: ${c.filter((x) => x.got).length}/${c.length}${rings ? ` · 🟡 Altın Halka ×${rings}` : ''}`)); } catch { /* ignore */ }
    const nx = meta.levelRoad().find((x) => x.milestone && !x.unlocked);
    p.list.appendChild(el('div', 'fm-note', nx ? `Sıradaki büyük ödül: SEVİYE ${nx.level} · ${nx.milestone.name}` : 'Tüm yol tamam!'));
    p.list.appendChild(el('div', 'fm-note', 'Her koşu XP verir. Her 5 seviyede 💎, her 15 seviyede yeni bir köy arsası.'));
    if (meta.pendingLevelUps().length) p.list.appendChild(button('fm-btn big green', 'ÖDÜLLERİ AL', () => { closePanel(true); openLevelUp(); }));
    requestAnimationFrame(() => { try { cur?.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch { /* ignore */ } });
    return p;
  }

  // ---------------------------------------------------------------------------------------------- YETİ KÖYÜ
  // A bottom sheet over the 3D village (it stays visible): the daily tax, the 8 buildings (level, cost, effect), the settlers and the trophies.
  function openVillage(focus) {
    const p = openPanel({ id: 'village', title: 'YETİ KÖYÜ', pills: ['coins'] });
    // the sheet covers the bottom: the lobby's own cards go, the camera glides to the chosen slot
    const show = (id) => { focus = id; for (const r of p.list.querySelectorAll?.('.fm-vrow') || []) r.classList.toggle('focus', +r.dataset.slot === id); cb.onVillageFocus?.(id); };
    refs?.root.classList.add('fm-under');
    p.onClose = () => { refs?.root.classList.remove('fm-under'); cb.onVillageFocus?.(null); };
    cb.onVillageFocus?.(focus ?? null);
    const draw = () => {
      const v = meta.village(), L = meta.levelInfo().level;
      const k = p.body.scrollTop;
      clear(p.list);
      p.setSub(`${tr('Günlük vergi')}: +${v.coins} ❄️ · ${Object.keys(v.trophies).length}/8 🏆`);
      const col = button(`fm-btn big${v.available ? ' glow green' : ''}`, v.available ? `TOPLA +${v.coins} ❄️` : 'YARIN YİNE TOPLA', () => {
        const g = meta.collectVillage();
        if (!g) { sfx('error'); return; }
        sfx('reward'); confetti(30); coinFly(col); p.refreshPills(true); cb.onVillage?.(); draw(); if (mainOpen) updateMain();
      });
      if (!v.available) col.disabled = true;
      p.list.appendChild(col);
      const vg = meta.villageGoal?.();   // the village's wishes: today's tasks, spoken by the villagers
      if (vg) {
        p.list.appendChild(el('div', 'fm-sec', 'KÖY DİLEKLERİ'));
        const bar = el('div', 'fm-bar'), fill = el('i');
        setCss(fill, '--p', `${vg.next ? Math.round((vg.n / vg.next.at) * 100) : 100}%`);
        bar.appendChild(fill);
        add(p.list, el('div', 'fm-note', vg.next ? `${vg.n}/${vg.next.at} ${tr('dilek')} → ${tr(vg.next.name)}` : 'Köy tamam!'), bar);
        for (const t of meta.dailyTasks().tasks) {
          const right = t.claimed ? el('div', 'fm-ok', '✓') : t.done ? button('fm-btn sm glow', 'AL', () => { if (claimTask(t.i)) { p.refreshPills(true); draw(); } else sfx('error'); }) : null;
          add(p.list, add(el('div', 'fm-row'), el('div', 'fm-aico', t.icon), add(el('div', 'fm-amid'), el('div', 'fm-an', t.text), el('div', 'fm-ad', t.goal > 1 ? `${fmt(t.value)}/${fmt(t.goal)}` : (t.done ? '1/1' : '0/1'))), right));
        }
      }
      p.list.appendChild(button('fm-btn blue', '📖 ALBÜM', () => { sfx('open'); closePanel(true); cb.onAlbum?.(); }));
      p.list.appendChild(el('div', 'fm-sec', 'BİNALAR'));
      for (const x of v.slots) {
        const r = el('div', `fm-row fm-vrow${x.id === focus ? ' focus' : ''}`);
        const lvl = el('div', 'fm-vlv');
        for (let i = 1; i <= 5; i++) lvl.appendChild(el('i', i <= x.level ? 'on' : ''));
        const pk = x.perk;   // what the building gives: now -> next (meta); the plain tax line if it is missing
        const desc = !x.open ? `🔒 Açılış: SEVİYE ${x.unlock}` : pk ? '' : x.cost ? `+4 ❄️/gün · ${buyTier(x.level + 1) > buyTier(x.level) ? 'yeni görünüm' : 'daha büyük'}` : 'EN ÜST SEVİYE';
        const dEl = el('div', 'fm-ad', desc);
        if (x.open && pk) add(dEl, el('span', '', pk.now), pk.next ? el('span', 'nx', ' → ') : null, pk.next ? el('b', 'nx', pk.next) : null);
        const right = !x.open || !x.cost ? null : button(`fm-btn sm${x.cost <= coins() ? ' glow' : ''}`, `${fmt(x.cost)} ❄️`, () => {
          if (!meta.buyVillage(x.id)) { sfx('error'); toast({ icon: '❄️', title: 'Kar tanesi yetmiyor', sub: `${fmt(x.cost)} ❄️`, ms: 1600 }); return; }
          sfx('confirm'); platform.haptic('success'); p.refreshPills(true); show(x.id); cb.onVillage?.(); draw(); if (mainOpen) updateMain();
        });
        add(r, el('div', 'fm-aico', VB_ICON[x.id]), add(el('div', 'fm-amid'), el('div', 'fm-an', VB_NAME[x.id]), dEl, lvl), right);
        r.dataset && (r.dataset.slot = x.id);
        r.addEventListener('click', (e) => { if (e.target?.closest?.('button')) return; sfx('click'); show(x.id); });
        p.list.appendChild(r);
        if (x.id === focus) requestAnimationFrame(() => { try { r.scrollIntoView({ block: 'center' }); } catch { /* ignore */ } });
      }
      const g = GROW_AT.filter((_, i) => growTier(i, L) > 0).length, nx = GROW_AT.find((at) => at > L);
      p.list.appendChild(el('div', 'fm-sec', `YERLEŞENLER ${g}/${GROW_AT.length}`));
      p.list.appendChild(el('div', 'fm-note', nx ? `Seviye atladıkça yeni aileler taşınır. Sıradaki: SEVİYE ${nx}` : 'Bütün aileler taşındı: evleri seviyenle büyür.'));
      p.list.appendChild(el('div', 'fm-sec', 'KUPA MEYDANI'));
      const grid = el('div', 'fm-trophies');
      for (let w = 1; w <= 8; w++) {
        const got = !!v.trophies[w], pc = save.cigTownPct ? save.cigTownPct(w * 5) : 0;
        const t = button(`fm-tro${got ? ' got' : ''}`, '', () => { sfx('click'); trophyToast(w); });
        add(t, el('i', '', got ? TROPHY_ICON[TROPHY[w - 1]] || '🏆' : '🔒'), el('b', '', `DAĞ ${w * 5}`), el('small', '', got ? `%${pc}` : `${tr('Dünya')} ${w}`));
        grid.appendChild(t);
      }
      p.list.appendChild(grid);
      p.body.scrollTop = k;
    };
    draw();
    return p;
  }
  function trophyToast(w) {
    let got = false; try { got = !!meta.village().trophies[w]; } catch { /* ignore */ }
    const pc = save.cigTownPct ? save.cigTownPct(w * 5) : 0;
    toast({ icon: got ? TROPHY_ICON[TROPHY[w - 1]] || '🏆' : '🔒', title: `DAĞ ${w * 5} KUPASI`, sub: got ? `En iyi yıkım: %${pc}` : `DAĞ ${w * 5} fethedilince kupası meydana gelir`, ms: 2200 });
  }
  // a tap on the 3D village (main.js picks it): a building opens its sheet row, a trophy says its mountain and best %
  function villageTap(hit) {
    if (!hit) return false;
    sfx('click');
    if (hit.kind === 'villager' && hit.claim != null) claimTask(hit.claim);
    if (hit.kind === 'villager') return true;   // (the village answers with a wave and a line)
    if (hit.kind === 'trophy') { trophyToast(hit.w); return true; }
    if (hit.buy) openVillage(hit.id);
    else { const k = hit.id - BUY_N; toast({ icon: '🏠', title: 'YERLEŞEN AİLE', sub: `${hit.tier ? 'Taşındı' : 'Taşınacak'}: SEVİYE ${GROW_AT[k]}`, ms: 1800 }); }
    return true;
  }

  // ---------------------------------------------------------------------------------------------- letter hunt

  function openHunt() {
    sfx('click');
    const p = openPanel({ id: 'hunt', title: 'GÜNÜN KELİMESİ', pills: ['coins'] });
    const h = meta.letterHunt(), WORD = getLang() === 'en' ? h.wordEn : h.word;
    p.setSub(h.complete ? 'BUGÜN TAMAM!' : `${h.count}/${WORD.length} HARF`);
    const word = el('div', 'fm-word');
    h.found.forEach((got, i) => word.appendChild(el('div', `fm-chip${got ? ' got' : i === h.nextLetter ? ' next' : ''}`, got || i === h.nextLetter ? WORD[i] : '?')));
    p.list.appendChild(word);
    p.list.appendChild(el('div', 'fm-note', h.complete
      ? 'Bugünkü kelimeyi tamamladın! Yarın yeni bir av seni bekliyor.'
      : `Koşu sırasında ${WORD.split('').join('-')} harfleri sırayla belirir. Bir günde hepsini topla! Sıradaki harf: ${h.letter}`));
    const r = el('div', 'fm-row');
    add(r, el('div', 'fm-aico', '🔤'), add(el('div', 'fm-amid'), el('div', 'fm-an', h.complete ? 'KAZANDIN' : 'ÖDÜL'), el('div', 'fm-ar', rewardLine(h.reward))));
    p.list.appendChild(r);
    const sb = el('div', 'fm-streak');
    add(sb, el('div', 'fl', h.streak > 0 ? '🔥' : '🌱'),
      add(el('div', ''), el('div', 'st', h.streak > 0 ? `${h.streak} günlük seri` : 'Seri yok'), el('div', 'sd', `Her gün tamamla, ödül büyüsün. Seri günü: ${h.streakDay}/5`)));
    p.list.appendChild(sb);
    return p;
  }

  // ---------------------------------------------------------------------------------------------- modal (holiday)

  function closeModal() {
    if (modalEl) { modalEl.remove(); modalEl = null; }
  }
  function confirmBox(title, text, yes, onYes) {
    closeModal();
    const ov = el('div', 'fm-boxov fm-confirm');
    ov.setAttribute('role', 'alertdialog');
    ov.setAttribute('aria-modal', 'true');
    add(ov, el('div', 'fm-boxt fm-ol', title), el('div', 'fm-note', text), add(el('div', 'fm-cbtns'), button('fm-btn', 'VAZGEÇ', () => { sfx('close'); closeModal(); }), button('fm-btn green', yes, () => { closeModal(); onYes(); })));
    host.appendChild(ov);
    modalEl = ov;
  }
  // a mode is starting: nothing of the lobby may stay on top of it (boxes, the level-up card, a modal, a panel, a card)
  function closeAll() {
    clearTimeout(lvTimer);
    closeBoxes(); closeModal(); closePanel(true);
    if (cardRef) closeCard();
    if (worldEl) closeWorlds();
  }
  // ---------------------------------------------------------------------------------------------- mystery boxes

  function closeBoxes() {
    if (boxEl) { boxEl.remove(); boxEl = null; }
  }

  function rewardCard(r) {
    const rare = !!r.rare;
    const c = el('div', `fm-rcard${rare ? ' rare' : ''}`);
    let icon = '❄️';
    let title = r.coins ? `+${fmt(r.coins)} ❄️` : '';
    let subt = rare ? 'NADİR!' : 'Kar tanesi';
    if (r.skin) { icon = '👕'; title = nameOf(SKINS, r.skin); subt = 'YENİ TOP!'; }
    else if (r.trail) { icon = '✨'; title = nameOf(TRAILS, r.trail); subt = 'YENİ İZ!'; }
    else if (r.crystals) { icon = '💎'; title = `+${r.crystals} KRİSTAL`; subt = 'Devam etmek için'; }
    else if (r.sleds) { icon = '🛷'; title = `+${r.sleds} KIZAK`; subt = 'Bir çarpışmayı affeder'; }
    else if (r.converted) { subt = 'Zaten sahiptin: kar tanesine döndü'; }
    if (r.skin || r.trail) {
      const ri = el('div', 'ri');
      ri.appendChild(previewEl(r.skin ? 'skin' : 'trail', r.skin || r.trail));
      c.appendChild(ri);
    } else c.appendChild(el('div', 'ri', icon));
    add(c, el('div', 'rt', title), el('div', 'rs', subt));
    if (r.shard) add(c, el('div', 'rs', nameOf(SKINS, r.shard.id)), el('div', 'rs', `🧩 +${r.shard.n} parça`)); // KARAKTER shard drop
    return c;
  }

  function openBoxes(n, onDone) {
    closeBoxes();
    const have = Math.max(0, Math.floor(meta.boxes));
    const total = Math.min(have, Math.max(1, Math.floor(n || have)));
    if (total <= 0) { if (onDone) onDone(); return null; }
    sfx('click');
    const ov = el('div', 'fm-boxov');
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Sürpriz Kutu');
    host.appendChild(ov);
    boxEl = ov;
    let idx = 0;
    let busy = false;
    let finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      closeBoxes();
      if (mainOpen) updateMain();
      if (onDone) { try { onDone(); } catch { /* ignore */ } }
    }

    function stage() {
      clear(ov);
      busy = false;
      add(ov, el('div', 'fm-boxt fm-ol', 'SÜRPRİZ KUTU'), el('div', 'fm-boxs', total > 1 ? `${idx + 1} / ${total}` : ''));
      const gift = button('fm-gift', '', () => openOne(gift), 'Kutuyu aç'); setIcon(gift, '🎁');
      ov.appendChild(gift);
      ov.appendChild(el('div', 'fm-boxs', 'DOKUN VE AÇ!'));
      if (total - idx > 1) {
        ov.appendChild(button('fm-btn blue', `HEPSİNİ AÇ (${total - idx})`, openAll));
      }
    }

    function giveCb(r) {
      if (cb.onReward) { try { cb.onReward('box', r); } catch { /* ignore */ } }
    }

    function openOne(gift) {
      if (busy) return;
      busy = true;
      gift.classList.add('open');
      sfx('click');
      setTimeout(() => {
        if (finished) return;
        const r = meta.openBox();
        if (!r) { finish(); return; }
        giveCb(r);
        sfx('confirm');
        clear(ov);
        add(ov, el('div', 'fm-boxt fm-ol', r.rare ? 'NADİR ÖDÜL!' : 'ÖDÜLÜN'), rewardCard(r));
        confetti(r.rare ? 90 : 36);
        idx++;
        const last = idx >= total;
        ov.appendChild(button('fm-btn big green', last ? 'TAMAM' : 'SIRADAKİ', () => { sfx('confirm'); if (last) finish(); else stage(); }));
        busy = false;
      }, 650);
    }

    function openAll() {
      if (busy) return;
      busy = true;
      sfx('confirm');
      const got = [];
      while (idx < total) {
        const r = meta.openBox();
        if (!r) break;
        giveCb(r);
        got.push(r);
        idx++;
      }
      clear(ov);
      add(ov, el('div', 'fm-boxt fm-ol', 'ÖDÜLLERİN'));
      const lst = el('div', 'fm-sumlist');
      for (const r of got) lst.appendChild(el('span', r.rare ? 'rare' : '', rewardLine(r) || '❄️'));
      ov.appendChild(lst);
      confetti(70);
      ov.appendChild(button('fm-btn big green', 'TAMAM', () => { sfx('confirm'); finish(); }));
      busy = false;
    }

    stage();
    return { close: finish };
  }

  // ============================================================================================ campaign helpers

  const EMPTY_CAMP = { unlocked: 1, current: 1, stars: {}, totalStars: 0, maxStars: 300, cleared: 0, done: false, actDone: () => false, actStars: () => 0 };
  const campInfo = () => { try { return meta.campaign(); } catch { return EMPTY_CAMP; } };
  const levelOf = (l) => (l && typeof l === 'object' ? l : levelById(l));
  const actTr = (n) => `Act ${n}'${ACT_SUF[Math.max(0, Math.min(9, n - 1))]}`;

  let worldEl = null;   // the MOD SEÇ planet screen
  let worldTimer = 0;   // pending "zoom finished, start the mode" timeout; non-zero also means a pick is in flight (taps are ignored)
  let resultEl = null;
  let cardRef = null;

  const MODE_STYLE = {
    camp: { icon: '🗺️', title: 'MACERA', cls: 'camp' },
    endless: { icon: '∞', title: 'YETİ RUSH', cls: 'endless' },
    cig: { icon: '⛰️', title: 'ÇIĞ', cls: 'cig' },
    daily: { icon: '🏔️', title: 'GÜNÜN DAĞI', cls: 'daily' },
  };
  const WORLDS = ['endless', 'camp', 'cig']; // the three planets; GÜNÜN DAĞI is the small moon under them
  const SPARKS = [[8, 14, 12, 0], [88, 9, 16, 1.1], [20, 40, 9, 0.6], [92, 46, 11, 1.7], [6, 66, 14, 2.1], [84, 80, 10, 0.3], [48, 5, 9, 1.4]]; // sky sparkles: x%, y%, px, delay s

  // the mode played last (saved in meta): its planet gets the focus when the planet screen opens
  function selectedMode() {
    let m = 'camp';
    try { m = meta.mode ? meta.mode() : 'camp'; } catch { m = 'camp'; }
    return MODE_STYLE[m] ? m : 'camp';
  }

  function modeSubText(m) {
    if (m === 'camp') {
      const c = campInfo();
      return `Bölüm ${c.current} · ⭐ ${c.totalStars}`;
    }
    if (m === 'endless') return info.endlessBest > 0 ? `REKOR ${fmt(info.endlessBest)} PUAN` : 'Yeti seni kovalıyor!';
    if (m === 'cig') {
      const c = info.cig || {};
      const st = Math.max(0, Math.min(3, c.stars | 0));
      return `Dağ ${c.next || 1} · ${'⭐'.repeat(st)}${'☆'.repeat(3 - st)}`;
    }
    return info.dailyBest > 0 ? `${fmtTons(info.dailyBest)} rekor` : 'Bugünün dağı';
  }

  // ---- start a campaign level (shows the tutorial card first if the level introduces something new) ----
  function startLevel(id) {
    const lv = levelOf(id);
    if (!lv) return;
    const go = () => {
      closePanel(true);
      if (cb.onPlayLevel) cb.onPlayLevel(lv.id);
      else if (cb.onLevels) cb.onLevels();
    };
    if (!showLevelIntro(lv, go)) go();
  }

  // remember the mode, then enter it
  function playMode(m) {
    try { meta.setMode(m); } catch { /* ignore */ }
    // the runner chunk may still be loading: no double taps, a pressed look until the lobby hides
    if (refs && (m === 'endless' || m === 'cig')) {
      refs.root.classList.add('fm-starting');
      setTimeout(() => { if (refs) refs.root.classList.remove('fm-starting'); }, 2500);
    }
    if (m === 'camp') startLevel(campInfo().current);
    else if (m === 'endless') { if (cb.onEndless) cb.onEndless(); }
    else if (m === 'cig') openCigLevels();
    else if (cb.onDaily) {
      if (save && save.cigDailyOpen && !save.cigDailyOpen()) toast({ icon: '🔒', title: "Günün Dağı için DAĞ 3'ü bitir", ms: 1800 });
      else cb.onDaily();
    }
  }

  // ---------------------------------------------------------------------------------------------- mode select (planets)

  const reducedMotion = () => { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch { return false; } };

  function closeWorlds() {
    if (worldTimer) { clearTimeout(worldTimer); worldTimer = 0; }
    if (worldEl) { worldEl.remove(); worldEl = null; }
    if (refs) refs.root.classList.remove('fm-under');
  }
  function leaveWorlds() {
    sfx('back');
    closeWorlds();
    if (refs) { try { refs.play.focus({ preventScroll: true }); } catch { /* ignore */ } }
  }

  // one pure-CSS planet: glow, sphere (scrolling surface + shade + highlight + emblem), optional ring, label pill
  function planetEl(id, delay, onPick) {
    const ms = MODE_STYLE[id];
    const sub = modeSubText(id);
    const b = button(`fm-pl ${ms.cls}`, '', () => onPick(id, b), `${ms.title} modunu oyna. ${sub}`);
    setCss(b, '--dl', `${delay}s`);
    const orb = el('span', 'orb');
    add(orb, el('i', 'surf'), id === 'cig' ? el('i', 'cap') : null, el('i', 'shd'), el('i', 'hl'), el('b', 'gl', ms.icon), id === 'endless' ? el('b', 'fp', '👣') : null);
    const body = el('span', 'pbody');
    add(body, id === 'endless' ? el('i', 'ring bk') : null, orb, id === 'endless' ? el('i', 'ring fr') : null);
    add(b, add(el('span', 'pwrap'), body), add(el('span', 'plab'), el('b', '', ms.title), el('i', '', sub)));
    return b;
  }

  function openWorlds() {
    closeWorlds();
    const ov = el('div', 'fm-plov');
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Mod seç');
    add(ov, el('div', 'fm-stars'), el('div', 'fm-stars tw'), el('div', 'fm-stars tw b'));
    for (const [x, y, s, d] of SPARKS) {
      const sp = el('i', 'fm-spark');
      setCss(sp, '--x', `${x}%`);
      setCss(sp, '--y', `${y}%`);
      setCss(sp, '--s', `${s}px`);
      setCss(sp, '--dl', `${d}s`);
      ov.appendChild(sp);
    }
    add(ov, add(el('div', 'fm-plhead'), button('fm-plback', '←', () => leaveWorlds(), 'Geri'),
      add(el('div', 'fm-pltitles'), el('div', 'fm-pltitle', 'MOD SEÇ'), el('div', 'fm-plsub', 'BİR DÜNYA SEÇ')), el('span')));

    // tap: squish (CSS :active), then the pick flies to the middle and grows over the screen while the rest fades, then the mode starts
    const t0 = Date.now();
    const pick = (id, b) => {
      if (worldTimer || Date.now() - t0 < 380) return; // a pick is already on its way, or a double-tap on OYNA landed on the moon: ignore
      sfx('confirm');
      b.classList.add('pick');
      let wait = 90;
      if (!reducedMotion()) {
        const t = b.querySelector('.pwrap, .mn').getBoundingClientRect();
        const o = ov.getBoundingClientRect();
        setCss(b, '--tx', `${Math.round(o.left + o.width / 2 - (t.left + t.width / 2))}px`);
        setCss(b, '--ty', `${Math.round(o.top + o.height / 2 - (t.top + t.height / 2))}px`);
        setCss(b, '--k', ((Math.hypot(o.width, o.height) / Math.max(1, t.width)) * 1.1).toFixed(2));
        ov.classList.add('go');
        wait = 430;
      }
      worldTimer = setTimeout(() => { worldTimer = 0; closeWorlds(); playMode(id); }, wait);
    };

    const stage = el('div', 'fm-plstage');
    add(stage, el('div', 'fm-orbit'), el('div', 'fm-orbit o2'));
    WORLDS.forEach((id, i) => stage.appendChild(planetEl(id, 0.04 + i * 0.08, pick)));
    ov.appendChild(stage);

    const dm = MODE_STYLE.daily;
    const dsub = modeSubText('daily');
    const moon = button('fm-moon', '', () => pick('daily', moon), `${dm.title} #${info.dailyNum}. ${dsub}`);
    add(moon, el('span', 'mn', dm.icon), add(el('span', 'mt'), el('b', '', `${dm.title} #${info.dailyNum}`), el('i', '', dsub)));
    ov.appendChild(moon);

    host.appendChild(ov);
    worldEl = ov;
    if (refs) refs.root.classList.add('fm-under'); // the lobby UI stays hidden behind the sky
    const last = selectedMode();
    try { (last === 'daily' ? moon : stage.querySelector(`.fm-pl.${MODE_STYLE[last].cls}`)).focus({ preventScroll: true }); } catch { /* ignore */ }
  }

  // Esc / Android Back: close the topmost overlay. Returns false when there is nothing to close (boxes and results are not cancellable).
  function back() {
    if (resultEl) return false;
    if (boxEl) return true; // a box opening is not cancellable, but Back must not exit the app
    if (wheelEl) { const x = wheelEl.querySelector('.wx'); if (x) x.click(); return true; } // first (welcome) spin: Back is swallowed until it is done
    if (modalEl) { closeModal(); return true; }
    if (chCard) { chCard.querySelector('.ch-ok')?.click(); return true; }
    if (feastUi) { feastUi.close(); return true; }
    if (cardRef) { closeCard(); return true; }
    if (activePanel) { sfx('close'); closePanel(); return true; }
    if (worldEl) { leaveWorlds(); return true; }
    return false;
  }

  // ---------------------------------------------------------------------------------------------- campaign map

  const PTS = [[20, 90], [52, 84], [82, 72], [60, 60], [28, 54], [16, 41], [40, 31], [66, 28], [84, 17], [46, 8]];
  function curvePath(pts) {
    if (pts.length < 2) return '';
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      const a = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const b = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C ${a[0].toFixed(2)} ${a[1].toFixed(2)}, ${b[0].toFixed(2)} ${b[1].toFixed(2)}, ${p2[0]} ${p2[1]}`;
    }
    return d;
  }

  function closeCard() {
    if (cardRef) { cardRef.back.remove(); cardRef.card.remove(); cardRef = null; }
  }

  const actUp = (n) => (getLang() === 'en' ? tr(n).toUpperCase() : n.toLocaleUpperCase('tr-TR'));   // (an upper-cased Turkish act name has no dictionary entry)
  function openLevelCard(p, lv) {
    closeCard();
    sfx('open');
    const camp = campInfo();
    const A = ACTS[lv.act - 1];
    const locked = lv.bonus ? lv.bonusN > camp.bonusOpen : lv.id > camp.unlocked;
    const best = meta.levelBest ? meta.levelBest(lv.id) : null;
    const back = el('div', 'fm-lback');
    back.addEventListener('click', () => { sfx('close'); closeCard(); });
    const card = el('div', 'fm-lcard');
    setCss(card, '--ca', A.colors.a);
    setCss(card, '--cb', A.colors.b);
    const lbig = el('div', 'lbig', lv.boss ? '👹' : A.icon);
    setCss(lbig, '--ca', A.colors.a);
    setCss(lbig, '--cb', A.colors.b);
    const head = el('div', 'fm-lhead');
    add(head, lbig, add(el('div', ''), el('div', 'l1', lv.bonus ? `✨ GİZLİ ROTA ${lv.bonusN} · ${actUp(A.name)}` : `BÖLÜM ${lv.id}${lv.boss ? ' · BOSS' : ''} · ${actUp(A.name)}`), el('div', 'l2', lv.name)),
      button('fm-x', '✕', () => { sfx('close'); closeCard(); }, 'Kapat'));
    card.appendChild(head);
    const goals = el('div', 'fm-lgoals');
    lv.goals.forEach((g, i) => {
      const got = !!(best && (best.goals ? best.goals[i] : best.stars > i));
      goals.appendChild(add(el('div', `fm-lgoal${got ? ' got' : ''}`), el('span', 'gs', '★'), el('span', '', g.text)));
    });
    card.appendChild(goals);
    if (lv.intro) card.appendChild(add(el('div', 'fm-lintro'), el('span', 'ii', lv.intro.icon), el('span', '', keyText(lv.intro.text))));
    if (best) card.appendChild(el('div', 'fm-lbest', `REKOR ${'⭐'.repeat(best.stars)}${'☆'.repeat(3 - best.stars)} · %${best.flakesPct} kar tanesi${best.time ? ` · ${Math.floor(best.time / 60)}:${String(best.time % 60).padStart(2, '0')}` : ''}`));
    if (locked) {
      card.appendChild(el('div', 'fm-llock', lv.bonus ? `🔒 ${lv.bonusN * camp.bonusStep} ⭐ topla (${camp.unlockStars == null ? camp.totalStars : camp.unlockStars}/${lv.bonusN * camp.bonusStep})` : `🔒 Önce ${camp.unlocked}. bölümü bitir`));
      const b = button('fm-btn big lock', 'KİLİTLİ', () => { b.classList.add('fm-shake'); sfx('error'); setTimeout(() => b.classList.remove('fm-shake'), 340); });
      card.appendChild(b);
    } else {
      card.appendChild(button('fm-btn big green', 'OYNA ▶', () => { sfx('confirm'); closeCard(); startLevel(lv.id); }));
    }
    p.el.appendChild(back);
    p.el.appendChild(card);
    cardRef = { back, card };
  }

  function buildPage(act, camp, p) {
    const A = ACTS[act - 1];
    const page = el('div', 'fm-page');
    page.setAttribute('data-act', String(act));
    const inner = el('div', 'fm-pagein');
    setCss(inner, '--ca', A.colors.a);
    setCss(inner, '--cb', A.colors.b);
    setCss(inner, '--cc', A.colors.c);
    add(inner, add(el('div', 'fm-acthero'), el('div', 'big', A.icon),
      add(el('div', ''), el('div', 't1', `ACT ${act}`), el('div', 't2', A.name)),
      el('div', 'st', `⭐ ${camp.actStars(act)}/30`)));
    const firstId = (act - 1) * LEVELS_PER_ACT + 1;
    if (firstId > camp.unlocked) inner.appendChild(el('div', 'fm-lockedbar', `🔒 Önce ${actTr(act - 1)} bitir`));

    const path = el('div', 'fm-path');
    if (typeof document.createElementNS === 'function') {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      const base = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      base.setAttribute('class', 'base');
      base.setAttribute('d', curvePath(PTS));
      svg.appendChild(base);
      let cleared = 0;
      for (let i = 0; i < LEVELS_PER_ACT; i++) { if ((camp.stars[firstId + i] || 0) > 0) cleared = i + 1; else break; }
      const upto = Math.min(LEVELS_PER_ACT, cleared + 1);
      const pd = curvePath(PTS.slice(0, upto));
      if (pd) {
        const prog = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        prog.setAttribute('class', 'prog');
        prog.setAttribute('d', pd);
        svg.appendChild(prog);
      }
      path.appendChild(svg);
    }
    const sm = stormOf();
    for (let i = 0; i < LEVELS_PER_ACT; i++) {
      const lv = LEVELS[firstId - 1 + i];
      const st = camp.stars[lv.id] || 0;
      const locked = lv.id > camp.unlocked;
      const state = locked ? 'lk' : st ? 'done' : 'cur';
      const n = el('button', `fm-node ${state}${lv.boss ? ' boss' : ''}`);
      n.setAttribute('type', 'button');
      n.setAttribute('aria-label', `Bölüm ${lv.id}: ${lv.name}${st ? `, ${st} yıldız` : locked ? ', kilitli' : ''}`);
      n.style.left = `${PTS[i][0]}%`;
      n.style.top = `${PTS[i][1]}%`;
      const ahead = lv.id - camp.unlocked;
      const near = locked && ahead >= 1 && ahead <= 3;
      if (near) n.classList.add('near'); else if (locked) n.classList.add('far');
      add(n, el('span', 'n', near ? (lv.boss ? '👹' : ((ACTS[lv.act - 1] || {}).icon || '🔒')) : locked ? (lv.boss ? '👹' : '🔒') : lv.boss ? '👹' : String(lv.id)));
      if (near) n.appendChild(el('span', 'nm', lv.name)); else if (locked) n.appendChild(el('span', 'nm gr', lv.name));
      if (lv.id === camp.unlocked && state === 'cur') n.appendChild(el('span', 'yav', '🧊'));
      if (lv.boss && !locked) n.appendChild(el('span', 'bn', String(lv.id)));
      if (!locked && sm.ids.includes(lv.id) && !sm.got[lv.id]) { n.classList.add('storm'); n.appendChild(el('span', 'sx', '⭐x2')); }
      if (!locked) {
        const stars = el('span', 'stars');
        for (let k = 1; k <= 3; k++) stars.appendChild(el('b', k <= st ? 'on' : '', '★'));
        n.appendChild(stars);
      }
      n.addEventListener('click', (e) => { e.stopPropagation(); if (p.dragged) return; openLevelCard(p, lv); });
      path.appendChild(n);
    }
    // GİZLİ ROTA branch(es) hanging off this act's base level
    for (const bl of BONUS) {
      if (bl.act !== act) continue;
      const bi = bl.idx - 1, bx = PTS[bi][0], by = PTS[bi][1];
      const nx = bx > 50 ? bx - 27 : bx + 27, ny = Math.min(94, by + 9);
      const open = bl.bonusN <= camp.bonusOpen;
      const st = camp.stars[bl.id] || 0;
      const svg = path.querySelector && path.querySelector('svg');
      if (svg && typeof document.createElementNS === 'function') {
        const br = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        br.setAttribute('class', 'bbr');
        br.setAttribute('d', `M ${bx} ${by} L ${nx} ${ny}`);
        svg.appendChild(br);
      }
      const n = el('button', `fm-node bonus ${open ? (st ? 'done' : 'cur') : 'lk'}`);
      n.setAttribute('type', 'button');
      n.setAttribute('aria-label', `${bl.name}${st ? `, ${st} yıldız` : open ? '' : `, kilitli: ${bl.bonusN * camp.bonusStep} yıldız gerek`}`);
      n.style.left = `${nx}%`; n.style.top = `${ny}%`;
      add(n, el('span', 'n', open ? '✨' : '🔒'), el('span', 'bn', 'GİZLİ ROTA'));
      if (open) { const stars = el('span', 'stars'); for (let k = 1; k <= 3; k++) stars.appendChild(el('b', k <= st ? 'on' : '', '★')); n.appendChild(stars); }
      n.addEventListener('click', (e) => { e.stopPropagation(); if (p.dragged) return; openLevelCard(p, bl); });
      path.appendChild(n);
    }
    inner.appendChild(path);
    page.appendChild(inner);
    return page;
  }

  function stormOf() { try { return meta.storm(); } catch { return { ids: [], got: {}, msLeft: 0 }; } }
  function fmtLeft3(ms) { const m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440); return d > 0 ? `${d}g ${Math.floor((m % 1440) / 60)}s` : `${Math.floor(m / 60)}s ${String(m % 60).padStart(2, '0')}dk`; }
  function fmtLeftHM(ms) { const m = Math.max(0, Math.floor(ms / 60000)); return `${Math.floor(m / 60)}s ${String(m % 60).padStart(2, '0')}dk`; }

  function openDiary() {
    sfx('click');
    const p = openPanel({ id: 'diary', title: 'YETİ GÜNLÜĞÜ' });
    let cur = 0;
    for (let i = 0; i < DIARY.length; i++) if (diaryOpen(i)) cur = i;
    const book = el('div', 'fm-book');
    const prev = button('fm-arrow', '‹', () => { sfx('click'); show(cur - 1); }, 'Önceki sayfa');
    const next = button('fm-arrow', '›', () => { sfx('click'); show(cur + 1); }, 'Sonraki sayfa');
    const pgl = el('span', '', '');
    const nav = el('div', 'fm-dnav'); add(nav, prev, pgl, next);
    function show(n) {
      cur = Math.max(0, Math.min(DIARY.length - 1, n));
      const d = DIARY[cur], ok = diaryOpen(cur);
      book.className = 'fm-book' + (ok ? '' : ' lk');
      clear(book);
      const hint = d.u[0] === 'a' ? `🔒 MACERA ${d.u.slice(1)}. Dağı'nı bitirince açılır.` : `🔒 ÇIĞ DAĞ ${d.u.slice(1)}'i geçince açılır.`;
      add(book, el('div', ok ? 'art' : 'art sil', d.a), el('div', 'pt', d.t), ok ? el('div', 'tx', d.x) : el('div', 'hint', hint), el('div', 'pg', `Sayfa ${cur + 1}/${DIARY.length}`));
      pgl.textContent = `${cur + 1}/${DIARY.length}`;
      prev.classList.toggle('off', cur <= 0); next.classList.toggle('off', cur >= DIARY.length - 1);
    }
    let got = 0; for (let i = 0; i < DIARY.length; i++) if (diaryOpen(i)) got++;
    p.setSub(`${got}/${DIARY.length} SAYFA`);
    add(p.list, book, nav);
    show(cur);
  }

  function openMap(focusId) {
    sfx('click');
    const camp0 = campInfo();
    const startLv = levelOf(focusId) || levelById(camp0.current) || LEVELS[0];
    const p = openPanel({ id: 'map', title: 'MACERA', pills: ['coins', 'crystals'], raw: true });
    p.dragged = false;
    p.act = startLv.act - 1;
    const body = p.body;
    body.className = 'fm-body fm-mapbody';

    const nav = el('div', 'fm-actnav');
    const prev = button('fm-arrow', '‹', () => { sfx('click'); goAct(p.act - 1); }, 'Önceki act');
    const next = button('fm-arrow', '›', () => { sfx('click'); goAct(p.act + 1); }, 'Sonraki act');
    const dots = el('div', 'fm-dots');
    const dotEls = ACTS.map((a, i) => {
      const d = el('i');
      d.setAttribute('aria-hidden', 'true');
      dots.appendChild(d);
      return d;
    });
    add(nav, prev, dots, next);
    const vp = el('div', 'fm-viewport');
    const track = el('div', 'fm-track');
    vp.appendChild(track);
    const bhd = el('div', 'fm-bonushd');
    const shd = el('div', 'fm-stormhd');
    const dbtn = button('fm-diarybtn', '', () => openDiary(), 'Yeti Günlüğü');
    add(dbtn, el('span', '', '📖'), el('span', '', 'GÜNLÜK'));
    add(body, shd, bhd, nav, vp);
    try { p.el.querySelector('.fm-titles').appendChild(dbtn); } catch { body.insertBefore(dbtn, body.firstChild); }   // (normal flow: beside the star count, under the title)

    function updStorm() {
      const sm = stormOf();
      const left = sm.ids.filter((i) => !sm.got[i]).length;
      shd.style.display = sm.ids.length ? '' : 'none';
      shd.textContent = left ? `⭐ BUGÜN: YILDIZ FIRTINASI · ${left} bölüm ×2 · ⏳ ${fmtLeftHM(sm.msLeft)}` : `⭐ YILDIZ FIRTINASI tamam! · ⏳ ${fmtLeftHM(sm.msLeft)}`;
    }
    const stormT = setInterval(() => { if (!shd.isConnected) { clearInterval(stormT); return; } updStorm(); }, 30000);
    function render() {
      const camp = campInfo();
      clear(track);
      for (let a = 1; a <= ACTS.length; a++) track.appendChild(buildPage(a, camp, p));
      applyAct(false);
      dotEls.forEach((d, i) => { d.className = `${i === p.act ? 'on' : ''}${i * LEVELS_PER_ACT + 1 > camp.unlocked ? ' lk' : ''}`.trim(); });
      p.setSub(`⭐ ${camp.totalStars}/${camp.maxStars}`);
      const step = camp.bonusStep || 15, cnt = camp.bonusCount || BONUS.length, open = camp.bonusOpen || 0;
      bhd.classList.toggle('full', open >= cnt);
      const us = camp.unlockStars == null ? camp.totalStars : camp.unlockStars;
      updStorm();
      bhd.textContent = open >= cnt ? `✨ Tüm Gizli Rotalar açık (${cnt}/${cnt})` : `${us}/${(open + 1) * step} ★ → Gizli Rota ${open + 1}`;
    }
    function applyAct(animate) {
      track.classList.toggle('drag', !animate);
      track.style.setProperty('transform', `translateX(-${p.act * 10}%)`);
      prev.classList.toggle('off', p.act <= 0);
      next.classList.toggle('off', p.act >= ACTS.length - 1);
      const camp = campInfo();
      dotEls.forEach((d, i) => { d.className = `${i === p.act ? 'on' : ''}${i * LEVELS_PER_ACT + 1 > camp.unlocked ? ' lk' : ''}`.trim(); });
      if (animate) { void track.offsetWidth; track.classList.remove('drag'); }
    }
    function goAct(n) {
      n = Math.max(0, Math.min(ACTS.length - 1, n));
      if (n === p.act) { applyAct(true); return; }
      p.act = n;
      closeCard();
      applyAct(true);
    }
    p.goAct = goAct;

    // swipe between acts (JS; vertical panning inside a page stays native)
    let sx = 0, sy = 0, st = 0, down = false, drag = false, vw = 1;
    vp.addEventListener('pointerdown', (e) => {
      down = true; drag = false; p.dragged = false; sx = e.clientX; sy = e.clientY; st = Date.now();
      vw = (vp.getBoundingClientRect && vp.getBoundingClientRect().width) || vp.clientWidth || 360;
    });
    vp.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!drag) {
        if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          drag = true;
          p.dragged = true;
          track.classList.add('drag');
          try { vp.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        } else return;
      }
      let off = dx;
      if ((p.act === 0 && dx > 0) || (p.act === ACTS.length - 1 && dx < 0)) off = dx * 0.3;
      track.style.setProperty('transform', `translateX(${-p.act * vw + off}px)`);
    });
    const end = (e) => {
      if (!down) return;
      down = false;
      if (!drag) return;
      const dx = e.clientX - sx;
      const v = Math.abs(dx) / Math.max(1, Date.now() - st);
      let n = p.act;
      if (dx < -vw * 0.18 || (dx < -30 && v > 0.45)) n = p.act + 1;
      else if (dx > vw * 0.18 || (dx > 30 && v > 0.45)) n = p.act - 1;
      drag = false;
      sfx('click');
      goAct(n);
      setTimeout(() => { p.dragged = false; }, 60);
    };
    vp.addEventListener('pointerup', end);
    vp.addEventListener('pointercancel', (e) => { end(e); });
    vp.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });

    render();
    p.onClose = () => closeCard();
    // scroll the focused page so the current node is in view
    try {
      const pg = track.children[p.act];
      if (pg && pg.scrollTo) {
        const idx = Math.max(0, Math.min(9, startLv.idx - 1));
        const y = (PTS[idx][1] / 100) * 480 * (+getComputedStyle(pg.firstElementChild).zoom || 1);   // (a desktop map is drawn larger)
        setTimeout(() => { try { pg.scrollTop = Math.max(0, y - Math.min(220, pg.clientHeight * 0.6)); } catch { /* ignore */ } }, 30);
      }
    } catch { /* ignore */ }
    return p;
  }

  // ---------------------------------------------------------------------------------------------- level intro / complete / failed

  function closeResult() {
    if (resultEl) { resultEl.remove(); resultEl = null; }
  }

  // Tutorial card for a level that introduces something. Returns true if shown (onDone fires on ANLADIM).
  // Marks the intro seen so it only shows once; pass force=true to show it again. Returns false (and does NOT call onDone)
  // when there is nothing to show, so callers can just `if (!menus.showLevelIntro(lv, go)) go();`.
  function showLevelIntro(level, onDone, force) {
    const lv = levelOf(level);
    if (!lv || !lv.intro) return false;
    let seen = false;
    try { seen = meta.introSeen(lv.id); } catch { seen = false; }
    if (seen && !force) return false;
    closeModal();
    const m = el('div', 'fm-modal');
    const card = el('div', 'fm-mcard');
    const ok = button('fm-btn big green', 'ANLADIM!', () => {
      sfx('confirm');
      try { meta.markIntroSeen(lv.id); } catch { /* ignore */ }
      closeModal();
      if (onDone) { try { onDone(); } catch { /* ignore */ } }
    });
    add(card, el('div', 'big', lv.intro.icon), el('div', 'mt', lv.boss ? 'BOSS!' : 'YENİ!'), el('div', 'mm', keyText(lv.intro.text)), lv.note ? el('div', 'fm-note', keyText(lv.note)) : null, ok);   // (note: the level's own rule, under the teaching card)
    m.appendChild(card);
    host.appendChild(m);
    modalEl = m;
    sfx('click');
    return true;
  }

  const TIPS = [
    'Kar yığınları seni büyütür. Büyük top daha çok dayanır.',
    'Yeti yaklaşırsa çarpmamaya bak, hızını koru.',
    keyText('Havadayken aşağı kaydırırsan yere çakılırsın.'),
    'Mıknatıs kar tanelerini sana çeker.',
    'Kızak bir çarpışmayı affeder. Çift dokun!',
    'Ritmi dinle: PERFECT bonus verir.',
  ];

  // data: { level (object or id), stars, goalsMet:[bool,bool,bool], rewards (meta.completeLevel result), hasNext }
  // handlers: { onNext, onRetry, onMap }. Rewards are assumed already granted by meta.completeLevel().
  // SONRAKİ ÖDÜL: next shop goal (+ level XP) as a compact progress block
  // the rest of a mountain / level result, one tap away: under the score only how it went, the next goal and a reward
  function foldRes(ov, nodes) {
    nodes = nodes.filter(Boolean);
    if (!nodes.length) return;
    const box = add(el('div', 'fm-more hidden'), ...nodes);
    const t = button('fm-qt', '▸ Detaylar', () => { sfx('click'); const shut = box.classList.toggle('hidden'); t.textContent = tr(shut ? '▸ Detaylar' : '▾ Detaylar'); });
    add(ov, t, box);
  }
  function goalBlockEl(gained, compact) {
    gained = Math.max(0, Number(gained) || 0);
    let g = null, li = null;
    try { g = nextGoal(save); } catch { g = null; }
    try { li = meta.levelInfo(); } catch { li = null; }
    if (!g && !li) return null;
    const box = el('div', 'fm-goal');
    box.appendChild(el('div', 'gh', 'SONRAKİ ÖDÜL'));
    const bar = (from, to) => { const b = el('div', 'gb'); const i = el('i'); i.style.width = Math.round(Math.max(0, Math.min(1, from)) * 100) + '%'; b.appendChild(i); setTimeout(() => { i.style.width = Math.round(Math.max(0, Math.min(1, to)) * 100) + '%'; }, 900); return b; };
    if (g) {
      const left = Math.max(0, g.price - g.have);
      box.appendChild(el('div', 'gt', left > 0 ? `${g.icon} ${String(g.name).replace(/s*Svd+$/, '')}: ${fmt(left)} ❄️ kaldı` : `${g.icon} ${g.name}: HAZIR!`));
      box.appendChild(bar(g.price > 0 ? Math.max(0, g.have - gained) / g.price : 0, g.frac));
      box.appendChild(add(el('div', 'gs'), el('span', '', `${fmt(g.have)} / ${fmt(g.price)} ❄️`), gained ? el('em', '', `+${fmt(gained)}`) : el('span')));
    }
    if (li) {
      box.appendChild(add(el('div', 'gs'), el('span', '', `SEVİYE ${li.level}${li.up ? ' ▲' : ''}`), li.gain > 0 ? el('em', '', `+${fmt(li.gain)} XP`) : el('span', '', `${fmt(Math.max(0, li.need - li.cur))} XP`)));
      box.appendChild(bar(li.from ?? li.frac, li.frac));
    }
    return box;
  }

  function showLevelComplete(data, handlers) {
    const d = data || {};
    const h = handlers || {};
    const lv = levelOf(d.level);
    closeResult();
    closeModal();
    const met = Array.isArray(d.goalsMet) ? d.goalsMet : [true, false, false];
    const stars = Math.max(0, Math.min(3, d.stars !== undefined ? d.stars : met.filter(Boolean).length));
    const rw = d.rewards || {};
    const boss = !!(lv && lv.boss);
    const ov = el('div', 'fm-resov' + (d.simple ? ' simple' : ''));      // simple (the first mountain wins): stars, lantern, next reward, NEXT
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Bölüm tamam');
    const LB = d.labels || {};
    add(ov, el('div', `fm-banner${boss ? ' boss' : ''}`, boss ? (LB.bossBanner || (bossOf(lv) ? (lv.idx === 10 && bossOf(lv).banner) || 'PATRON YENİLDİ!' : 'YETİ YENİLDİ!')) : (LB.banner || 'BÖLÜM TAMAM!')));
    if (lv) add(ov, el('div', 'fm-rname', `${lv.id}. ${tr(lv.name)}`));

    const bs = el('div', 'fm-bigstars');
    const starEls = [0, 1, 2].map(() => el('span', 'fm-bigstar', '★'));
    for (const s of starEls) bs.appendChild(s);
    ov.appendChild(bs);
    if (lv && stars < 3 && !d.simple) {      // the missing star as a subline of the star row (not a purple button-like card that pushes RETRY off screen)
      const mi = lv.goals.findIndex((g, i) => !met[i]);
      if (mi >= 0 && lv.goals[mi].text) ov.appendChild(el('div', 'fm-rhint', `⭐ ${mi + 1}. yıldız: ${lv.goals[mi].text}`));
    }
    for (let i = 0; i < stars; i++) {
      setTimeout(() => {
        if (resultEl !== ov) return;
        starEls[i].classList.add('on');
        sfx('confirm');
        platform.haptic(i === stars - 1 ? 'success' : 'light');
        if (i === stars - 1) confetti(stars >= 3 ? 90 : 40);
      }, 250 + i * 200);   // (each star lights together with its ticked row, all within ~650 ms)
    }
    if (stars === 0) confetti(20);

    const more = [];
    if (lv && !d.simple) {
      const gl = el('div', 'fm-rgoals');
      lv.goals.forEach((g, i) => {
        const row = el('div', `fm-rgoal ${met[i] ? 'got' : 'miss'}`);
        row.style.animationDelay = `${300 + i * 150}ms`;
        add(row, el('span', 'gs', '★'), el('span', '', g.text), el('span', 'ck', met[i] ? '✓' : '✗'));
        gl.appendChild(row);
      });
      more.push(gl);
    }

    const chips = [...new Set((Array.isArray(d.chips) ? d.chips.slice() : []).concat(rewardChips(rw)))].filter((c) => keyOpen('season') || !c.startsWith('🧣'));   // (one flake tile, even when the caller also passes one)
    if (chips.length && !d.simple) {
      const rc = el('div', 'fm-rchips');
      // the hero (size / town) and the reward sentences (loot, trophy, boss prize) own a full row: in a third of a 390 px card they were cut off
      const long = chips.filter((c) => /^(✨|🏆|👑|🎯)/.test(c)), list = chips.filter((c) => !long.includes(c)), hero = /^(⚪|🏘️)/.test(list[0] || '') ? 1 : 0;
      const nh = list.length - hero, cols = nh <= 3 ? Math.max(1, nh) : (nh % 2 === 0 && nh !== 6 ? 2 : 3);
      rc.style.cssText = `display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:6px;justify-items:stretch;width:min(calc(100% - 24px),380px);margin-left:auto;margin-right:auto`;
      list.concat(long).forEach((c, i) => {
        const ch = el('div', `fm-rchip${/^(👕|✨|🏆)/.test(c) ? ' gold' : ''}${i === 0 && hero ? ' hero' : ''}${i >= list.length ? ' wide' : ''}`, c);
        ch.style.animationDelay = `${450 + i * 90}ms`;   // (the stat chips fill the gap under the stars within ~1 s)
        rc.appendChild(ch);
      });
      if (nh > cols && nh % cols) rc.children[list.length - 1].style.gridColumn = `span ${cols - (nh - 1) % cols}`;   // (a ragged last row: the last tile takes the free cells)
      more.push(rc);
    }
    const sp = [];      // ONE banner for the chest / perfect / unlock lines (one box instead of three stacked bars)
    if (rw.chest) { const line = rewardLine(rw.chest); sp.push(`${lv ? ACTS[lv.act - 1].icon : '🎁'} ACT TAMAM! SANDIK${line ? `: ${line}` : ''}`); }
    if (rw.perfect) sp.push('💎 KUSURSUZ ACT! +💎 2 · 🎁 1');
    if (rw.justUnlockedEndless) sp.push('∞ YETİ RUSH AÇILDI!');
    if (sp.length) { const sb = el('div', 'fm-rspecial multi'); sp.forEach((x) => sb.appendChild(el('div', '', x))); ov.appendChild(sb); }
    if (d.special) ov.appendChild(el('div', 'fm-rspecial', d.special));

    more.push(lanternLine());
    { const gb = goalBlockEl(rw.coins || d.coins, true); if (gb) ov.appendChild(gb); }
    foldRes(ov, more);
    const done = (fn) => () => { sfx('confirm'); closeResult(); if (fn) { try { fn(); } catch { /* ignore */ } } };
    const btns = el('div', 'fm-rbtns');
    // score chase: under 3 stars the fastest path is RETRY (big); a perfect clear leads on
    const retryFirst = !!lv && stars < 3 && !!d.hasNext && !d.simple;
    if (d.hasNext && !retryFirst) btns.appendChild(button('fm-btn big green', LB.next || 'SONRAKİ BÖLÜM ▶', done(h.onNext)));
    if (retryFirst) btns.appendChild(button('fm-btn big green', LB.retry || '↻ TEKRAR', done(h.onRetry)));
    const second = retryFirst ? button('fm-btn blue', LB.next || 'SONRAKİ ▶', done(h.onNext)) : button('fm-btn blue', LB.retry || '↻ TEKRAR', done(h.onRetry));
    if (retryFirst) second.style.flex = '1.2 1 0';   // the main path (next mountain) keeps most of the row next to RETRY
    if (!d.simple || !d.hasNext) btns.appendChild(add(el('div', 'row'), second, button('fm-btn', LB.map ? '⛰️ ' + LB.map : '🗺️ HARİTA', done(h.onMap))));
    ov.appendChild(btns);
    ov.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });
    host.appendChild(ov);
    if (ov.scrollHeight > ov.clientHeight + 1) ov.classList.add('tight');   // the tallest cards (3 stars + chest + perfect + unlock lines) shrink to one screen instead of clipping RETRY
    resultEl = ov;
    ov.dataset.t = performance.now();
    if (stars === 0) sfx('back');
    return { close: closeResult };
  }

  // data: { level, cause: 'yeti'|'fall'|'explode'|... }, handlers: { onRetry, onMap }
  function showLevelFailed(data, handlers) {
    const d = data || {};
    const h = handlers || {};
    const lv = levelOf(d.level);
    closeResult();
    closeModal();
    const LB = d.labels || {};
    const dt = d.title ? { icon: d.icon || '💥', title: d.title, tip: d.tip || '' } : runnerDeathText(d.cause === 'crash' ? 'smash' : d.cause, d.killKind);
    const t = [dt.icon, dt.title];
    const ov = el('div', 'fm-resov fail');
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Bölüm başarısız');
    add(ov, el('div', 'fm-ficon', t[0]), el('div', 'fm-banner red', t[1]));
    if (lv) add(ov, el('div', 'fm-rname', `${lv.id}. ${tr(lv.name)}`));
    const dist = d.stats && Number.isFinite(d.stats.distance) ? d.stats.distance : d.distance;
    if (lv && Number.isFinite(dist) && lv.length > 0) {
      const pct = Math.max(0, Math.min(99, Math.floor((dist / lv.length) * 100)));
      const bar = el('div', 'fm-abar');
      bar.style.width = '260px';
      const bb = el('div', 'fm-bar');
      const fill = el('i');
      setCss(fill, '--p', `${pct}%`);
      bb.appendChild(fill);
      bar.appendChild(bb);
      add(ov, bar, el('div', 'fm-ftip', `%${pct} tamamlandı · bitişe ${fmt(Math.max(0, lv.length - dist))} m kaldı!`));
    }
    // the advice shows where the run gave nothing else to read (an early death, a named death); otherwise it waits in Detaylar
    const tip = el('div', 'fm-ftip', (dt.tip || TIPS[Math.floor(Math.random() * TIPS.length)]));
    const early = !(lv && Number.isFinite(dist) && lv.length > 0) || dist / lv.length < 0.3 || !!d.title;
    if (early) ov.appendChild(tip);
    { const gb = goalBlockEl(0); if (gb) ov.appendChild(gb); }
    foldRes(ov, [early ? null : tip, lanternLine()]);
    const done = (fn) => () => { sfx('confirm'); closeResult(); if (fn) { try { fn(); } catch { /* ignore */ } } };
    const btns = el('div', 'fm-rbtns');
    btns.appendChild(button('fm-btn big green', LB.retry || '↻ TEKRAR DENE', done(h.onRetry)));
    btns.appendChild(button('fm-btn blue', LB.map ? '⛰️ ' + LB.map : '🗺️ HARİTA', done(h.onMap)));
    ov.appendChild(btns);
    host.appendChild(ov);
    resultEl = ov;
    ov.dataset.t = performance.now();
    sfx('back');
    return { close: closeResult };
  }

  // ============================================================================================ main screen (lobby)

  // ---------------------------------------------------------------------------------------------- ÇIĞ DAĞLAR (30 mountains)

  const fmtM = (d) => (d >= 10 ? String(Math.round(d)) : (Math.round(d * 10) / 10).toFixed(1).replace('.', ',').replace(/,0$/, ''));
  const fmtSec = (t) => { const s = Math.max(0, Math.round(t || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  // one-time intro card of a mountain that brings something new (BAŞLA! starts it). Returns false when there is nothing to show.
  function showCigIntro(plan, onDone) {
    if (!plan || !plan.intro) return false;
    let seen = false;
    try { seen = save.cigIntroSeen(plan.n); } catch { seen = false; }
    if (seen) return false;
    closeModal();
    const m = el('div', 'fm-modal');
    const card = el('div', 'fm-mcard');
    const ok = button('fm-btn big green', 'BAŞLA!', () => {
      sfx('confirm');
      try { save.markCigIntro(plan.n); } catch { /* ignore */ }
      closeModal();
      if (onDone) { try { onDone(); } catch { /* ignore */ } }
    });
    add(card, el('div', 'big', plan.intro.icon), el('div', 'mt', plan.boss ? 'PATRON!' : 'YENİ!'), el('div', 'mm', plan.intro.text), ok);
    m.appendChild(card);
    host.appendChild(m);
    modalEl = m;
    sfx('click');
    return true;
  }

  // (intro card first when the mountain is new to you) -> the game
  function cigStart(n) {
    const go = () => {
      closePanel(true);
      if (cb.onCigLevel) cb.onCigLevel(n, kabusMode ? { kabus: true } : {});
      else if (cb.onLevels) cb.onLevels();
    };
    if (!kabusMode && showCigIntro(dagPlan(n), go)) return;
    go();
  }

  // KABUS: the harder remix of the 40 mountains, a toggle on the ÇIĞ panel once all are cleared. Records live under plan.id (main.js kabusRec).
  let kabusMode = false;
  const kabusOpen = () => (save.cigCleared() | 0) >= KABUS_COUNT;
  const kRec = (n) => { try { return cb.kabusRec?.(n) || { stars: 0, best: null }; } catch { return { stars: 0, best: null }; } };
  const kCrown = (n) => { try { return !!meta.mastery().kabus[n]; } catch { return false; } };
  const lvStars = (n) => (kabusMode ? kRec(n).stars : save.cigLvStars(n));

  // new content: mountains 31-40 carry a one-time "new" tag (and a pulse on the ÇIĞ button) until their card was opened
  const seenMtn = () => (lsGet('patpat.seenMtn') || '').split(',');
  const isNewMtn = (n) => {
    if (n <= 30 || seenMtn().includes(String(n))) return false;
    if (save.cigLvStars(n)) { lsSet('patpat.seenMtn', [...seenMtn(), String(n)].filter(Boolean).join(',')); return false; }      // played / cleared by any route: seen for good
    return true;
  };
  const newMtns = () => { const o = []; try { const u = save.cigUnlocked(); for (let n = 31; n <= DAG_COUNT; n++) if (n <= u && isNewMtn(n)) o.push(n); } catch { /* ignore */ } return o; };
  function openCigCard(p, n) {
    if (n > 30) lsSet('patpat.seenMtn', [...new Set([...seenMtn(), String(n)])].filter(Boolean).join(','));
    closeCard();
    sfx('open');
    const plan = kabusMode ? kabusPlan(n) : dagPlan(n), brief = planBrief(n);
    const stars = lvStars(n), best = kabusMode ? kRec(n).best : save.cigLvBest(n);
    const back = el('div', 'fm-lback');
    back.addEventListener('click', () => { sfx('close'); closeCard(); });
    const card = el('div', 'fm-lcard');
    const ca = plan.boss ? '#ff8a7a' : '#8fd3ff', cbb = plan.boss ? '#e0392b' : '#4a8cff';
    setCss(card, '--ca', ca); setCss(card, '--cb', cbb);
    const lbig = el('div', 'lbig', plan.boss ? '👹' : '⛰️');
    setCss(lbig, '--ca', ca); setCss(lbig, '--cb', cbb);
    const head = el('div', 'fm-lhead');
    add(head, lbig, add(el('div', ''), el('div', 'l1', (kabusMode ? 'KABUS ' : 'DAĞ ') + n + (plan.boss ? ' · PATRON' : '') + ' · ' + brief.S + ' ETAP'), el('div', 'l2', plan.name)),
      button('fm-x', '✕', () => { sfx('close'); closeCard(); }, 'Kapat'));
    card.appendChild(head);
    card.appendChild(el('div', 'fm-lbest', tr(brief.tierFrom) + ' → ' + tr(brief.tierTo)));
    const goals = el('div', 'fm-lgoals');
    plan.stars.forEach((g, i) => goals.appendChild(add(el('div', 'fm-lgoal' + (i < stars ? ' got' : '')), el('span', 'gs', '★'), el('span', '', g.text))));
    if (plan.crown) goals.appendChild(add(el('div', 'fm-lgoal crown' + (kCrown(n) ? ' got' : '')), el('span', 'gs', '👑'), el('span', '', plan.crown.text)));
    card.appendChild(goals);
    if (plan.town) card.appendChild(el('div', 'fm-lbest', `Kasabada: ${specialIcons(n)}${plan.boss ? ' · Patron 👹' : ''}`));
    if (plan.intro) card.appendChild(add(el('div', 'fm-lintro'), el('span', 'ii', plan.intro.icon), el('span', '', plan.intro.text)));
    if (best && stars > 0) card.appendChild(el('div', 'fm-lbest', 'REKOR ' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + ' · ' + fmtM(best.size) + ' m · ' + fmtTons(best.tons) + (best.time ? ' · ' + fmtSec(best.time) : '')));
    card.appendChild(button('fm-btn big green', 'OYNA ▶', () => { sfx('confirm'); closeCard(); cigStart(n); }));
    p.el.appendChild(back);
    p.el.appendChild(card);
    cardRef = { back, card };
  }

  // the special buildings of a mountain's town (mirrors townbuild.js HOT / nHot: that module is lazy)
  const HOT_AT = [[1, '🎆'], [4, '💧'], [6, '🎁'], [8, '⚡'], [13, '💨']];
  const specialIcons = (n) => {
    const kinds = HOT_AT.filter((h) => n >= h[0]).map((h) => h[1]), news = kinds.pop(), order = [news, ...kinds.map((_, i) => kinds[(i + n) % kinds.length])];
    return [...new Set(Array.from({ length: n < 2 ? 1 : n < 10 ? 2 : n < 25 ? 3 : 4 }, (_, i) => order[i % order.length]))].join(' ');
  };

  function shake(b) { b.classList.add('fm-shake'); sfx('error'); setTimeout(() => b.classList.remove('fm-shake'), 340); }

  // the ÇIĞ panel: next mountain button, the 30-mountain grid, endless (opens with DAĞ 10) and the daily mountain (opens with DAĞ 3)
  function openCigLevels(focus) {
    sfx('click');
    if (!kabusOpen()) kabusMode = false;
    let next = save.cigNext();
    if (kabusMode) { next = 1; while (next < KABUS_COUNT && kCrown(next)) next++; }   // the first mountain without its crown
    const count = kabusMode ? KABUS_COUNT : DAG_COUNT;
    const cleared = save.cigCleared();
    const p = openPanel({ id: 'cig', title: 'ÇIĞ', sub: '⭐ ' + save.cigLvTotalStars() + '/' + DAG_COUNT * 3, pills: ['coins', 'crystals'] });
    const list = p.list;
    const np = dagPlan(next);
    const q = button('fm-btn big green fm-cgq' + (kabusMode ? ' kabus' : ''), '', () => { sfx('confirm'); cigStart(next); });
    add(q, el('b', '', kabusMode ? 'KABUS ▶' : cleared >= DAG_COUNT ? 'SON KASABA ▶' : 'SONRAKİ KASABA ▶'), el('small', '', (kabusMode ? 'KABUS ' : 'DAĞ ') + next + ' · ' + np.name));
    const top = el('div', 'fm-cghead');   // stays put while the map scrolls under it
    top.appendChild(q);
    if (!kabusMode) {   // HAFTANIN KASABASI (lazy)
      const slot = el('div');
      top.appendChild(slot);
      import('./weekly.js').then((w) => slot.appendChild(w.card(save.cigDailyOpen(), (plan) => { sfx('confirm'); closePanel(true); cb.onWeekly?.(plan); }))).catch(() => {});
    }
    p.el.insertBefore(top, p.body);
    if (kabusOpen()) {
      const kr = button('fm-cgrow kabus' + (kabusMode ? ' on' : ''), '', () => { kabusMode = !kabusMode; openCigLevels(); });
      let kn = 0; try { kn = Object.keys(meta.mastery().kabus).length; } catch { /* ignore */ }
      add(kr, el('span', 'ic', kabusMode ? '⛰️' : '👑'), add(el('span', 'tx'), el('b', '', kabusMode ? 'DAĞLARA DÖN' : 'KABUS MODU'), el('small', '', kabusMode ? 'Normal dağlar' : '👑 ' + kn + '/' + KABUS_COUNT + ' · daha zor, 2x ❄️')));
      top.appendChild(kr);
    }

    // the mountain range: one winding road through the regions (regions.js), REGION_N mountains each, a town beside every boss node;
    // the regions that are not playable yet stand at the end as grey silhouettes
    const ROW = 78, HEAD = 58, BAND = HEAD + REGION_N * ROW, SOON = 150;
    const nOpen = count / REGION_N, soon = kabusMode ? [] : REGIONS.slice(nOpen), H = nOpen * BAND + soon.length * SOON;
    const map = el('div', 'fm-cmap');
    setCss(map, 'height', H + 'px');
    const pts = [];
    for (let n = 1; n <= count; n++) { const i = n - 1; pts.push([+(50 + 30 * Math.sin((i + 0.5) / 10 * Math.PI * 2)).toFixed(1), Math.floor(i / REGION_N) * BAND + HEAD + (i % REGION_N) * ROW + ROW / 2]); }
    const svgEl = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
    const svgOk = typeof document.createElementNS === 'function';
    let unlocked = 1; try { unlocked = kabusMode ? KABUS_COUNT : save.cigUnlocked(); } catch { /* ignore */ }
    for (let bi = 0; bi < nOpen + soon.length; bi++) {
      const G = REGIONS[bi], isSoon = bi >= nOpen, from = bi * REGION_N + 1, lk = isSoon || from > unlocked;
      const band = el('div', 'fm-cband' + (lk ? ' lk' : ''));
      setCss(band, 'top', (isSoon ? nOpen * BAND + (bi - nOpen) * SOON : bi * BAND) + 'px'); setCss(band, 'height', (isSoon ? SOON : BAND) + 'px');
      setCss(band, '--b1', G.c[0]); setCss(band, '--b2', G.c[1]);
      if (svgOk) {
        const sv = svgEl('svg', { class: 'sil', viewBox: '0 0 100 32', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
        sv.appendChild(svgEl('path', { d: G.path }));
        band.appendChild(sv);
      }
      const bt = button('bt', '', () => { sfx('click'); openRegionCard(p, bi); });
      add(bt, el('b', '', G.name), el('small', '', isSoon ? 'YAKINDA' : from + '-' + (from + REGION_N - 1)), el('small', 'w', G.word));
      band.appendChild(bt);
      if (lk) band.appendChild(el('span', 'q', '?'));
      map.appendChild(band);
    }
    if (svgOk) {
      const svg = svgEl('svg', { class: 'road-svg', viewBox: '0 0 100 ' + H, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
      for (const [cls, upto] of [['road', count], ['base', count], ['prog', Math.min(count, cleared + 1)]]) {
        const d = curvePath(pts.slice(0, upto));
        if (d) svg.appendChild(svgEl('path', { class: cls, d }));
      }
      map.appendChild(svg);
    }
    let focusEl = null;
    for (let n = 1; n <= count; n++) {
      const st = lvStars(n);
      const locked = !kabusMode && n > save.cigUnlocked();
      const boss = n % 5 === 0;
      const state = locked ? 'lk' : n === (kabusMode ? next : cleared + 1) ? 'cur' : 'done';
      const b = el('button', 'fm-cgn ' + state + (boss ? ' boss' : ''));
      b.setAttribute('type', 'button');
      b.setAttribute('aria-label', 'Dağ ' + n + ': ' + dagPlan(n).name + (st ? ', ' + st + ' yıldız' : locked ? ', kilitli' : ''));
      setCss(b, 'left', pts[n - 1][0] + '%'); setCss(b, 'top', pts[n - 1][1] + 'px');
      add(b, el('span', 'n', locked ? '🔒' : boss ? '👹' : String(n)));
      if (!kabusMode && !locked && isNewMtn(n)) { b.classList.add('fm-new'); b.setAttribute('data-new', tr('YENİ!')); }
      if (boss && !locked) b.appendChild(el('span', 'bn', String(n)));
      if (!locked) {
        const stars = el('span', 'stars');
        for (let k = 1; k <= 3; k++) stars.appendChild(el('b', k <= st ? 'on' : '', '★'));
        b.appendChild(stars);
      }
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (locked) { shake(b); toast({ icon: '🔒', title: 'Önce DAĞ ' + (cleared + 1) + "'i bitir", ms: 1500 }); return; }
        sfx('click');
        openCigCard(p, n);
      });
      if (n === focus || (!focus && n === next)) focusEl = b;
      map.appendChild(b);
      if (boss) {   // the town this boss guards sits beside the trail, on the outer side of the bend
        const tw = el('span', 'fm-ctown' + (locked ? ' lk' : st ? ' done' : ''), st ? '🏚️' : n % 10 ? '🏘️' : '🏰');
        const x = pts[n - 1][0];
        setCss(tw, 'left', (x < 50 ? x + 17 : x - 17) + '%'); setCss(tw, 'top', pts[n - 1][1] + 'px');
        map.appendChild(tw);
      }
    }
    list.appendChild(map);

    const endOpen = save.cigEndlessOpen();
    const eb = save.cigEndlessBest ? save.cigEndlessBest() : { tons: 0 };
    const er = button('fm-cgrow' + (endOpen ? '' : ' lock'), '', () => {
      if (!endOpen) { shake(er); toast({ icon: '🔒', title: "ÇIĞ SONSUZ için DAĞ 10'u bitir", ms: 1600 }); return; }
      sfx('confirm'); closePanel(true);
      try { meta.setMode('cig'); } catch { /* ignore */ }
      if (cb.onCigEndless) cb.onCigEndless();
    });
    add(er, el('span', 'ic', '∞'), add(el('span', 'tx'), el('b', '', 'ÇIĞ SONSUZ'), el('small', '', endOpen ? (eb.tons > 0 ? 'REKOR ' + fmtTons(eb.tons) : 'Bitmeyen iniş') : "DAĞ 10'u bitir")));
    list.appendChild(er);

    const dayOpen = save.cigDailyOpen();
    const dr = button('fm-cgrow' + (dayOpen ? '' : ' lock'), '', () => {
      if (!dayOpen) { shake(dr); toast({ icon: '🔒', title: "Günün Dağı için DAĞ 3'ü bitir", ms: 1600 }); return; }
      sfx('confirm'); closePanel(true);
      try { meta.setMode('daily'); } catch { /* ignore */ }
      if (cb.onDaily) cb.onDaily();
    });
    add(dr, el('span', 'ic', '🏔️'), add(el('span', 'tx'), el('b', '', 'GÜNÜN DAĞI #' + info.dailyNum), el('small', '', dayOpen ? (info.dailyBest > 0 ? 'Rekorun: ' + fmtTons(info.dailyBest) : 'Bugünün özel dağı') : "DAĞ 3'ü bitir")));
    list.appendChild(dr);

    if (focusEl) { try { setTimeout(() => focusEl.scrollIntoView({ block: 'center' }), 30); } catch { /* ignore */ } }
    return p;
  }

  // a region's card: its story, its one rule in a sentence, and the way in
  function openRegionCard(p, bi) {
    closeCard();
    sfx('open');
    const G = REGIONS[bi], from = bi * REGION_N + 1, soon = G.open === false;
    let unlocked = 1; try { unlocked = save.cigUnlocked(); } catch { /* ignore */ }
    const back = el('div', 'fm-lback');
    back.addEventListener('click', () => { sfx('close'); closeCard(); });
    const card = el('div', 'fm-lcard');
    setCss(card, '--ca', G.c[0]); setCss(card, '--cb', G.c[1]);
    const lbig = el('div', 'lbig', '🗺️');
    setCss(lbig, '--ca', G.c[0]); setCss(lbig, '--cb', G.c[1]);
    add(card, add(el('div', 'fm-lhead'), lbig, add(el('div', ''), el('div', 'l1', soon ? 'YAKINDA' : 'DAĞ ' + from + '-' + (from + REGION_N - 1)), el('div', 'l2', G.name)),
      button('fm-x', '✕', () => { sfx('close'); closeCard(); }, 'Kapat')));
    if (!soon) {
      card.appendChild(el('div', 'fm-lbest', G.line));
      card.appendChild(add(el('div', 'fm-lintro'), el('span', 'ii', '⭐'), el('span', '', G.how)));
      if (from <= unlocked) card.appendChild(button('fm-btn big green', 'OYNA ▶', () => { sfx('confirm'); closeCard(); openCigCard(p, Math.max(from, Math.min(from + REGION_N - 1, unlocked))); }));
      else card.appendChild(el('div', 'fm-lbest', 'Önce DAĞ ' + (from - 1) + "'i bitir"));
    } else card.appendChild(el('div', 'fm-lbest', 'Bu bölge yolda. Dağın devamı var!'));
    p.el.appendChild(back);
    p.el.appendChild(card);
    cardRef = { back, card };
  }

  function secBtn(cls, emoji, label, fn) {
    const b = button(`fm-sb ${cls}`, '', () => { sfx('click'); fn(); }, label);
    const ic = setIcon(el('span', 'ic'), emoji);
    const bdg = el('span', 'fm-bdg off', '');
    ic.appendChild(bdg);
    add(b, ic, el('span', 'lb', label));
    return { b, bdg, ic };
  }

  const bestOf = () => {
    let bd = info.endlessBest | 0;   // PLAN_V3: score is the one number of the endless mode
    try { bd = Math.max(bd, (save && save.runnerBest ? save.runnerBest() : 0) | 0); } catch { /* ignore */ }
    return bd;
  };

  // MACERA: one tap = the map on the current act, the next level pulsing (its sheet opens on tap)
  function goMacera() {
    try { meta.setMode('camp'); } catch { /* ignore */ }
    openMap(campInfo().current);   // (the map stays visible: the next node pulses, a tap opens its sheet)
  }

  function startCig() {
    if (!keyOpen('cig')) { if (refs) shake(refs.sCig); toast({ icon: '🔒', title: `Sv ${UNLOCK_LV.cig}'de açılır`, sub: 'Bir koşu daha!', ms: 1600 }); return; }
    try { meta.setMode('cig'); } catch { /* ignore */ }
    openCigLevels();
  }

  function buildMain() {
    const root0 = el('div', 'fm-main fm-hide');
    const r = {};
    r.root = root0;

    // ---- top bar: avatar (level) · daily reward badge · currencies ----
    const top = el('div', 'fm-top');
    r.av = button('fm-av', '', () => { sfx('click'); openLevelRoad(); }, 'Seviye yolu');
    const avc = el('div', 'fm-avc', '⛄');
    r.lvNum = el('span', 'fm-lv', '1');
    avc.appendChild(r.lvNum);
    r.avName = el('span', 'fm-nm', 'Oyuncu');
    r.avXp = el('span', 'fm-xp');
    r.avXpFill = el('i');
    r.avXpTxt = el('b');
    r.avXp.append(r.avXpFill, r.avXpTxt);
    add(r.av, avc, add(el('span', 'fm-avt fm-prof'), r.avName, r.avXp));
    r.coinsPill = makePill('❄️', '', () => { sfx('click'); if (cb.onShop) cb.onShop(); }, 'fm-cur');
    r.crPill = makePill('💎', 'cr', () => { sfx('click'); if (meta.boxes > 0) openBoxes(meta.boxes); else openMissions(); }, 'fm-cur');
    r.boxBdg = el('span', 'fm-bdg dot gold off', '🎁');
    r.crPill.el.appendChild(r.boxBdg);
    for (const [bx, tx] of [[r.coinsPill.el, '❄️ Al'], [r.crPill.el, '💎 Al']]) { bx.style.position = 'relative'; bx.title = tx; }
    add(top, r.av, r.coinsPill.el, r.crPill.el);   // (the daily gift and the ready-rewards chip live on the BUGÜN card now)
    {
      const mo = new Date().getMonth();
      const season = mo >= 2 && mo <= 4 ? 'spring' : mo >= 5 && mo <= 7 ? 'summer' : mo >= 8 && mo <= 10 ? 'autumn' : 'winter';
      root0.setAttribute('data-season', season);
      const em = { spring: '🌸', summer: '☀️', autumn: '🍂', winter: '' }[season];
      if (em) {
        const sl = el('div', 'fm-season');
        for (let k = 0; k < 7; k++) { const q = el('i', '', em); q.style.left = `${6 + k * 14}%`; q.style.animationDuration = `${9 + (k * 37 % 7)}s`; q.style.animationDelay = `-${(k * 53 % 9)}s`; q.style.fontSize = `${13 + (k % 3) * 4}px`; sl.appendChild(q); }
        root0.appendChild(sl);
      }
    }
    root0.appendChild(top);

    // ---- logo (7 taps = rainbow secret); the snowball mascot rides along ----
    const logo = el('div', 'fm-logo');
    logo.setAttribute('role', 'img');
    logo.setAttribute('aria-label', 'PATPAT');
    logo.appendChild(uiImg('logo', 'fm-wm', 'PATPAT'));   // the wordmark image (plain text if it fails to load)
    const ball = el('span', 'fm-ball');
    setCss(ball, '--i', String(WORD.length));
    add(ball, el('i', 'e l'), el('i', 'e r'), el('i', 'n'));
    logo.appendChild(ball);
    r.logo = logo;
    r.logoBall = ball;
    root0.appendChild(add(el('div', 'fm-logorow'), logo));

    // ---- middle: the 3D snowball shows through; tap it ----
    const mid = el('div', 'fm-mid');
    const hero = el('div', 'fm-hero');
    r.hero = hero;
    r.achoo = el('div', 'fm-achoo', 'HAPŞUU!');
    r.bestV = el('span', 'bv', '');
    r.bestS = el('span', 'bs', 'Yeti seni bekliyor!');
    r.lg = el('span', 'lg', '');
    r.best = add(el('div', 'fm-best'), add(el('span', 'bk', 'YETİ RUSH REKORU'), r.lg), r.bestV, r.bestS);
    r.aura = el('div', 'fm-aura');
    add(hero, r.achoo);
    // side rails (Brawl Stars style): Kar Küresi + Yeti Postası + BUGÜN shortcuts, at mid-height beside the ball
    r.mid = mid;
    r.railL = el('div', 'fm-rail l');
    r.railR = el('div', 'fm-rail r');
    r.rails = add(el('div', 'fm-rails'), r.railL, r.railR);
    add(mid, hero, r.rails);
    root0.appendChild(r.best); // the record badge sits under the logo, never over the 3D ball
    root0.appendChild(mid);
    root0.appendChild(r.aura);

    // ---- info card: missions + multiplier + streak, next unlock goal ----
    const infoCard = el('div', 'fm-info');
    infoCard.setAttribute('role', 'button');
    infoCard.setAttribute('aria-label', 'Bugün');
    infoCard.tabIndex = 0;
    r.multChip = el('span', 'fm-ichip mult', '✖️ ×1 ÇARPAN');
    r.streakChip = el('span', 'fm-ichip', '🔥 0');
    add(infoCard, add(el('div', 'fm-ihead'), r.ihTitle = el('span', '', '📅 GÜNLÜK GÖREVLER'), add(el('div', 'fm-chips'), r.streakChip, r.multChip)));
    r.mrows = el('div', 'fm-mrows');
    infoCard.appendChild(r.mrows);
    r.goalBtn = button('fm-hgoal', '', () => { sfx('click'); if (cb.onShop) cb.onShop(); }, 'Sıradaki hedef');
    infoCard.appendChild(r.goalBtn);
    infoCard.addEventListener('click', () => { sfx('open'); openToday(); });   // BUGÜN: one card, one tap, one hub
    infoCard.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openToday(); } });
    r.streakChip.addEventListener('click', (e) => { e.stopPropagation(); sfx('click'); openDaily(); });
    r.info = infoCard;
    root0.appendChild(infoCard);
    r.sum = el('div', 'fm-sum', '');

    infoCard.insertBefore(r.sum, infoCard.firstChild);
    // SIRADAKİ HEDEF: a slim line inside the GÜNLÜK card (one compact block instead of two)
    // KÖYÜ IŞIT: the strip (the book) with its GİT button (the mode)
    r.lstrip = el('div', 'fm-lstrip');
    r.lsN = el('b', 'ln', `0/${TOTAL}`); r.lsFill = el('i'); r.lsText = el('span', 'lt', '');
    const lsOpen = button('lbk', '', () => openLanterns(), 'Fener Defteri');
    add(lsOpen, el('span', 'lic'), add(el('span', 'lcol'), add(el('span', 'lhd'), el('span', 'lname', 'KÖYÜ IŞIT'), r.lsN, add(el('span', 'lbar'), r.lsFill)), r.lsText));
    r.lsGo = button('lgo', 'GİT', () => { sfx('confirm'); if (r._sgFn) r._sgFn(); }, 'Sıradaki fenere git');
    add(r.lstrip, lsOpen, r.lsGo);
    r.twrap = r.rails; // the FTUE gate locks the BUGÜN shortcuts (now the rails) for the first runs

    // ---- bottom: OYNA (straight into YETİ RUSH) + ÇIĞ SONSUZ · MACERA · Dolap · Görevler · Ayarlar ----
    const bot = el('div', 'fm-bot');
    r.lastChip = button('fm-lastc', '', () => { const l = lastGet(); sfx('confirm'); if (!l) return; if (l.k === 'cigL' && cb.onCigLevel) cb.onCigLevel(l.n, {}); else if (l.k === 'cigE' && cb.onCigEndless) cb.onCigEndless(); else if (l.k === 'arena' && cb.onAgar) cb.onAgar(); else if (l.k === 'camp' && cb.onPlayLevel) cb.onPlayLevel(l.n); else playMode('endless'); }, 'Son oynanan');
    r.lastChip.style.display = 'none';
    bot.appendChild(r.lastChip);
    r.play = button('fm-play', 'OYNA', () => { sfx('confirm'); playMode('endless'); }, 'Oyna: Yeti Rush');
    r.play.appendChild(el('small', '', 'YETİ RUSH'));
    add(bot, add(el('div', 'fm-playw'), r.play));
    // BÖLÜM N'DEN BAŞLA: a paid late start under PLAY (cb.chapterOpts = Runner.startChapterOptions, null until the runner chunk loaded)
    r.chap = button('fm-chap', '', () => { const o = cb.chapterOpts?.(); if (!o || !o.ok) { shake(r.chap); return; } sfx('confirm'); if (cb.onEndless) cb.onEndless({ startChapter: o.n }); }, 'Bölümden başla');
    r.chap.style.display = 'none';
    bot.appendChild(r.chap);
    bot.appendChild(r.lstrip);   // the ONE goal sits right under PLAY
    // MACERA + ÇIĞ: the two big entries under OYNA (the new-player gate shows each by run count, see applyFtue)
    const modeBtn = (cls, ic, name, fn, aria) => {
      const b = button('fm-sb fm-mode ' + cls, '', () => { sfx('click'); fn(); }, aria);
      const sub = el('small', '', ''), bdg = el('span', 'fm-bdg dot off', '');
      add(b, setIcon(el('span', 'mic'), ic), add(el('span', 'mtx'), el('b', '', name), sub), bdg);
      return { b, sub, bdg };
    };
    const mMap = modeBtn('camp c-map', 'macera', 'MACERA', () => goMacera(), 'Macera');
    const mCig = modeBtn('cig c-cig', 'cig', 'ÇIĞ', () => startCig(), 'Çığ');
    r.modes = add(el('div', 'fm-modes'), mMap.b, mCig.b);
    r.cigName = mCig.b.querySelector?.('.mtx b'); r.mapSub = mMap.sub; r.cigSub = mCig.sub; r.sMap = mMap.b; r.sCig = mCig.b; r.bCig = mCig.bdg;
    bot.appendChild(r.modes);
    r.today = button('fm-today', '', () => { sfx('open'); openToday(); }, 'Bugün: ödüller ve görevler');
    r.todayBdg = el('span', 'fm-tbdg off', '');
    // streak flame + a slim bar = progress to the next SEZON AVI reward: the whole daily hub at a glance, one tap opens it
    r.tstat = el('span', 'tstat', '');
    r.tbarFill = el('i');
    add(r.today, el('span', 'tic', '📅'), el('span', 'ttx', 'BUGÜN'), r.tstat, r.todayBdg, add(el('span', 'tbar'), r.tbarFill));
    infoCard.appendChild(add(el('div', 'fm-todaywrap'), r.today)); // hidden state holder (badge, streak, season bar): the daily bar is the one BUGÜN entry
    r.arena = button('fm-arena', '', () => { sfx('confirm'); if (cb.onAgar) cb.onAgar(); }, 'Kartopu Arena');
    add(r.arena, setIcon(el('span', 'ico'), 'arena'), add(el('span', 'tx'), el('b', '', 'KARTOPU ARENA'), el('small', '', 'Dev harita · botlar')));
    // DÜELLO shares the Arena's line: two ways to play with people, no extra height
    r.duel = button('fm-arena', '', () => { sfx('confirm'); if (cb.onDuel) cb.onDuel(); }, 'Düello: arkadaşınla yarış');
    add(r.duel, el('span', 'ico', '⚔️'), add(el('span', 'tx'), el('b', '', 'DÜELLO')));
    r.duel.style.justifyContent = 'center';
    const pvp = el('div', 'fm-pvp');
    pvp.style.cssText = 'display:flex;gap:8px;width:min(100%,340px)';
    bot.appendChild(add(pvp, r.arena, r.duel));
    const sPow = secBtn('c-pow', '💪', 'GÜÇ', () => openPower());
    r.sPow = sPow.b; r.bPow = sPow.bdg;
    const sShop = secBtn('c-shop', '👕', 'Dolap', () => { if (cb.onShop) cb.onShop(); });
    const sMis = secBtn('c-mis', '📜', 'Görevler', () => openMissions());
    r.sShop = sShop.b; r.sMis = sMis.b;
    r.vil = button('fm-rc fm-vil', '', () => { sfx('click'); openVillage(); }, 'Yeti Köyü');
    r.vilBdg = el('span', 'fm-bdg dot gold off', '!');
    add(r.vil, setIcon(el('span', 'ri'), '🏡'), el('span', 'rl', 'KÖY'), r.vilBdg);
    r.railL.appendChild(r.vil);
    const sSet = secBtn('c-set', '⚙️', 'Ayarlar', () => openSettings());
    r.xchip = el('span', 'fm-xchip', ''); r.xchip.style.display = 'none';
    sMis.ic.appendChild(r.xchip);
    r.bMis = sMis.bdg; r.bShop = sShop.bdg;
    bot.appendChild(add(el('div', 'fm-secrow'), sPow.b, sShop.b, sMis.b, sSet.b));
    root0.appendChild(bot);

    host.appendChild(root0);
    { let rt = 0; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (mainOpen && refs) { try { updateMain(); } catch { /* ignore */ } } }, 250); }); }
    wireEggs(r);
    refs = r;
    return r;
  }

  // progress toward the next SEZON AVI reward (1 once every tier has been reached)
  function seasonProgress(se) {
    const nxt = se.tiers.find((t) => t.state === 'locked');
    if (!nxt) return 1;
    const prev = [...se.tiers].reverse().find((t) => t.need <= se.tokens);
    const lo = prev ? prev.need : 0;
    return Math.max(0, Math.min(1, (se.tokens - lo) / Math.max(1, nxt.need - lo)));
  }

  // ---------------------------------------------------------------------------------------------- KÖYÜ IŞIT (lantern.js): the one goal
  // litShown = what the village shows now (-1 = tell it again), flying = lanterns are on their way; lazy: the book, the cards, the feast
  let litShown = -1, flying = 0, fenerT = 0, chCard = null, feastUi = null;
  const bookMod = () => import('./lanternbook.js');
  const ctx = () => ({ el, add, button, sfx, host, openPanel, closePanel, confetti });
  const auroraN = () => { try { return Object.keys(meta.mastery().kabus).length; } catch { return 0; } };
  const slotsNow = () => { try { return meta.village().slots; } catch { return []; } };
  const openFor = (mode) => (mode === 'rush' ? true : keyOpen(mode));
  const inCatalog = (kind, id) => (kind === 'trail' ? TRAILS : SKINS).some((x) => x.id === id);
  function lanternGo(nx) {
    const m = nx.mode;
    if (nx.src === 'koy') openVillage(nx.slot);
    else if (m === 'cig') startCig();
    else if (m === 'map') goMacera();
    else if (m === 'arena') { if (cb.onAgar) cb.onAgar(); }
    else playMode('endless');
  }
  function openLanterns(tab = 0) {
    sfx('open');
    bookMod().then((b) => { if (mainOpen) b.openBook(ctx(), { f: { facts: lanternFacts(meta, save), slots: slotsNow(), aurora: auroraN(), open: openFor }, go: lanternGo, feast: startFeast, passport: openPassport }, tab); }).catch((e) => console.warn(e));
  }
  function drawStrip(n) {
    const r = refs;
    if (!r) return;
    const f = lanternFacts(meta, save), s = fenerState();
    const nx = pickNext(f, { pick: s?.pick, last: srcOfLast(lastGet()), visit: s?.visits | 0, slots: slotsNow(), open: openFor });
    r.lsN.textContent = `${n}/${TOTAL}`;
    r.lsFill.style.width = `${Math.min(100, n)}%`;
    r.lsText.textContent = n <= 2 ? 'Koş, fener kazan: her fener köyünü aydınlatır' : nx ? `Sıradaki: ${nx.text}` : 'Bütün fenerler yanıyor!';
    r.lsText.classList.toggle('story', n <= 2);
    r._sgFn = nx ? () => lanternGo(nx) : () => openLanterns();
    r.lsGo.textContent = nx ? 'GİT' : '📖';
    r.lsGo.style.display = n <= 2 ? 'none' : '';   // (a new player has nowhere to be sent yet: PLAY is the answer)
  }
  const calmMenu = () => mainOpen && !activePanel && !modalEl && !boxEl && !worldEl && !resultEl && !wheelEl && !chCard && !feastUi && !(refs && refs.root.classList.contains('fm-starting'));
  function lanternSync() {
    const f = lanternFacts(meta, save), n = lanterns(f).n;
    const s = fenerState() || setFener({ seen: 0, old: ftueRuns() >= 5 || n >= 10 ? 1 : 0 });
    if (flying) return;
    const seen = Math.min(s.seen | 0, n);
    if (litShown !== seen) { litShown = seen; cb.onLanterns?.({ n: seen, aurora: auroraN() }); }
    drawStrip(seen);
    const due = n > seen || CHAPTERS.some((c) => n >= c.at && !s.paid?.[c.at]);
    if (due) { clearTimeout(fenerT); fenerT = setTimeout(lanternShow, 700); }
  }
  // the new lanterns fly in (only on a quiet lobby: never under a sheet or a card), then the chapter card
  function lanternShow() {
    if (!mainOpen || flying) return;
    let lvUp = false; try { lvUp = meta.pendingLevelUps().length > 0 && ftueRuns() > 1; } catch { /* ignore */ }
    if (!calmMenu() || lvUp) { clearTimeout(fenerT); fenerT = setTimeout(lanternShow, 1200); return; }
    const n = lanterns(lanternFacts(meta, save)).n, s = fenerState(), from = Math.min(s?.seen | 0, n);
    const summary = !!s?.old;
    const reward = () => {   // (only on a quiet lobby: a sheet opened mid-flight keeps the card waiting)
      if (!mainOpen) return;
      if (!calmMenu()) { clearTimeout(fenerT); fenerT = setTimeout(reward, 1200); return; }
      setFener({ old: 0 });
      const got = claimChapters(n, { save, meta, exists: inCatalog });
      if (got.length || (summary && n > 0)) bookMod().then((b) => {
        chCard = b.chapterCard(ctx(), got, { summary, n }, () => { chCard = null; if (n >= FEAST_AT && !fenerState()?.feast) startFeast(); else lanternSync(); });
      }).catch((e) => console.warn(e));
      else if (n >= FEAST_AT && !fenerState()?.feast) startFeast();
    };
    const landed = () => {
      clearTimeout(flying); flying = 0;
      if (!mainOpen) return;
      litShown = n; drawStrip(n);
      setFener({ seen: n });
      reward();
    };
    if (n <= from || !cb.onLanterns) return landed();
    flying = setTimeout(landed, 14000);   // (a village that cannot animate still counts)
    refs.lstrip.classList.add('lit');
    cb.onLanterns({ n, from, aurora: auroraN() }, (k, done) => {
      if (!flying) return;
      drawStrip(k); sfx('confirm'); platform.haptic(done ? 'success' : 'light');
      if (done) { confetti(24); refs?.lstrip.classList.remove('lit'); landed(); }
    });
  }
  function startFeast() {
    if (feastUi || !mainOpen) return;
    const show = cb.onFeast?.();
    feastUi = { close() {} };
    let shown = null;
    Promise.all([bookMod(), Promise.resolve(show).catch(() => null)]).then(([b, f]) => {
      shown = f;
      if (!mainOpen) { f?.stop(); feastUi = null; return; }
      const f0 = lanternFacts(meta, save);
      refs.root.classList.add('fm-feast');
      const ui = b.feastCaptions(ctx(), { towns: f0.towns, mass: f0.mass, score: bestOf() }, () => { shown?.stop(); feastUi = null; refs?.root.classList.remove('fm-feast'); setFener({ feast: 1 }); if (mainOpen) updateMain(); });
      feastUi = ui;
    }).catch((e) => { console.warn(e); feastUi = null; });
  }

  function updateMain() {
    const r = refs;
    if (!r) return;
    const li = meta.levelInfo();
    r.lvNum.textContent = String(li.level);
    let nick = '';
    try { nick = localStorage.getItem('patpat.agar.nick') || ''; } catch { /* ignore */ }
    r.avName.textContent = nick || 'Oyuncu';
    r.avXpTxt.textContent = `${fmt(li.cur)}/${fmt(li.need)}`;   // the bar says how far: 0/100
    r.avXpFill.style.width = `${Math.round(Math.max(0, Math.min(1, li.cur / Math.max(1, li.need))) * 100)}%`;
    r.coinsPill.set(coins(), false);
    r.crPill.set(meta.crystals, false);
    try { const tc = todayItems().count; r.todayBdg.textContent = tc > 9 ? '9+' : String(tc); r.todayBdg.classList.toggle('off', !tc); r.today.classList.toggle('hot', tc > 0); } catch { /* ignore */ }
    try {
      const se = meta.season(), sk = meta.daily().streak;
      r.tstat.textContent = sk > 0 ? `🔥 ${sk}` : '';
      setCss(r.tbarFill, '--f', String(seasonProgress(se)));
      r.today.classList.toggle('sea', se.ready > 0);
    } catch { /* ignore */ }

    try {
      const c = campInfo();
      r.mapSub.textContent = `Bölüm ${c.current} · ⭐ ${c.totalStars}/${c.maxStars}`;   // always where you are + the star total
      r.cigSub.textContent = `Kasabayı yık · ${save.cigCleared() | 0}/${DAG_COUNT}`;
      // after the first Rush result the second button says what to do there
      const first = !(save.cigCleared() | 0) && ftueRuns() >= 1 && keyOpen('cig');
      if (r.cigName) r.cigName.textContent = first ? 'KASABAYI EZ!' : 'ÇIĞ';
      if (first) r.cigSub.textContent = 'DAĞ 1';
      if (!keyOpen('cig')) r.cigSub.textContent = `🔒 Sv ${UNLOCK_LV.cig} · kasabayı ez`;
      r.sCig.classList.toggle('locked', !keyOpen('cig'));
      r.sCig.classList.toggle('first', first);
    } catch { /* ignore */ }

    try {
      const o = cb.chapterOpts?.();
      r.chap.style.display = o ? '' : 'none';
      if (o) { r.chap.textContent = o.label + ' · ❄️ ' + o.price; r.chap.disabled = !o.ok; }
    } catch { /* ignore */ }

    const mult = meta.multiplier();
    r.multChip.textContent = `✖️ ×${mult} ÇARPAN`;

    const bd = bestOf();
    const cigB = (() => { try { return save.cigEndlessBest ? save.cigEndlessBest() : null; } catch { return null; } })();
    const ccB = (() => { try { return save.cigCleared() | 0; } catch { return 0; } })();
    r.bestV.textContent = bd > 0 ? `${fmt(bd)} puan` : 'İLK KOŞU?';
    let cig = { tons: 0, dist: 0 };
    try { cig = save && save.cigEndlessBest ? save.cigEndlessBest() : cig; } catch { /* ignore */ }
    let cc = 0, cs = 0;
    try { cc = save.cigCleared(); cs = save.cigLvTotalStars(); } catch { /* ignore */ }
    let tb = 0; try { tb = save.runnerTodayBestScore ? save.runnerTodayBestScore() | 0 : 0; } catch { /* ignore */ }
    // rank league (+ the weekly place while this week's table exists): the badge and the number the result screen shows
    try {
      const ti = tierInfo(tierOf(bd)), rv = save.runnerRv ? save.runnerRv() : null, wk = weekKey();
      const pl = rv && rv.wk === wk && rv.wb > 0 ? placeOf(rivalScores(wk, rv.A, weekDay()), rv.wb) : 0;
      r.lg.textContent = ti ? ` ${ti.icon} ${(tr(ti.name) + ' ' + ti.label.slice(ti.name.length + 1)).toUpperCase()}${pl ? ' · #' + pl : ''}` : '';
      r.lg.style.color = ti ? '#23538d' : '';
    } catch { r.lg.textContent = ''; }
    // score chase: today's best vs the record, and what is left to beat it; no run today: the next weekly ghost rival, else the active mission SET
    let nx = '';
    try {
      const rv = save.runnerRv ? save.runnerRv() : null, wk = weekKey();
      if (rv && rv.wk === wk && rv.wb > 0) { const sc = rivalScores(wk, rv.A, weekDay()), i = nextAbove(sc, rv.wb); if (i >= 0) nx = `Bu hafta: #${placeOf(sc, rv.wb)} · sıradaki ${rivalName(wk, i + 1)} ${fmt(sc[i])} (senin haftan ${fmt(rv.wb)})`; }
      if (!nx) { const mr = meta.missionsReport(); if (mr && mr.rows && mr.rows.length) nx = `Sıradaki: SET ${mr.rows.filter((m) => m.done).length}/${mr.rows.length} · ×${mr.mult}`; }
    } catch { nx = ''; }
    r.bestS.textContent = bd > 0 ? (tb >= bd ? `BUGÜN REKOR! ${fmt(tb)} puan` : tb > 0 ? `Bugün ${fmt(tb)} puan · rekora ${fmt(bd - tb)}` : nx || `Sıradaki: ${fmt(bd + 1)} puan`)
      : cc > 0 ? `ÇIĞ: DAĞ ${cc} · ⭐ ${cs}` : (cig.tons > 0 ? `ÇIĞ: ${fmtTons(cig.tons)}` : 'Yeti seni kovalıyor!');

    // missions (3 compact rows)
    clear(r.mrows);
    let dtl = { tasks: [], claimable: 0 };
    try { dtl = meta.dailyTasks(); } catch { /* ignore */ }
    r.ihTitle.textContent = '📅 GÜNLÜK GÖREVLER';
    r.xchip.textContent = dtl.claimable ? String(dtl.claimable) : '';
    r.xchip.style.display = dtl.claimable ? '' : 'none';
    for (const m of dtl.tasks) {
      const row = el('div', `fm-mr${m.claimed ? ' got done' : m.done ? ' done claim' : ''}`);
      const bar = el('span', 'mb');
      const fill = el('i');
      fill.style.width = `${Math.round(Math.max(0, Math.min(1, m.value / Math.max(1, m.goal))) * 100)}%`;
      bar.appendChild(fill);
      add(row, el('span', 'mi', m.icon), el('span', 'mt', m.text.replace(/^[^:]+: /, '')), bar, el('span', 'mn', m.claimed ? '✓' : m.done ? 'AL!' : (m.goal > 1 ? `${fmt(m.value)}/${fmt(m.goal)}` : '0/1')));
      r.mrows.appendChild(row);
    }

    // daily reward = badge on the 🎁 button + the streak
    let db = { available: false, streak: 0 };
    try { db = meta.dailyBadge(); } catch { /* ignore */ }
    r.streakChip.textContent = db.reward ? `🔥 ${db.streak} gün · AL` : `🔥 ${db.streak} gün`;
    r.streakChip.classList.toggle('hot', !!db.reward);

    // single attention marker: claimable reward > İLK KOŞU
    const att = (db.available || dtl.claimable) ? 'reward' : bd <= 0 ? 'first' : '';
    r.root.setAttribute('data-att', att);
    if (bd <= 0 && att !== 'first') r.bestV.textContent = (ccB > 0 || (cigB && cigB.tons > 0)) ? 'RUSH\'I DENE!' : 'İLK KOŞU?';
    // BUGÜN: the ONE daily card (meta.todayCard: login, 3 tasks, daily challenge, village tax); claims are its badge, a tap opens the hub
    {
      let items = [];
      try { items = meta.todayCard(); } catch { /* ignore */ }
      const ti = (() => { try { return todayItems(); } catch { return { count: 0 }; } })();
      const done = items.filter((x) => x.done || x.claimed).length;
      const ICON = { login: '🎁', challenge: '🏃', village: '🏡' };
      r.info.classList.add('cmp');
      r.info.classList.toggle('hot', ti.count > 0);
      clear(r.sum);
      const pips = el('span', 'sp tdc');
      for (const x of items) pips.appendChild(el('i', x.done || x.claimed ? 'on' : x.type === 'task' && x.done ? 'rdy' : '', x.done || x.claimed ? '✓' : (ICON[x.type] || x.icon || '•')));
      add(r.sum, el('span', 'sl', `BUGÜN ${done}/${items.length}`), pips, db.streak > 0 ? el('span', 'ss', `🔥${db.streak}`) : null, ti.count ? el('span', 'sr rdy', `AL ${ti.count}`) : el('span', 'sr', '›'));
      r._dailyBonus = false;
    }
    // BUGÜN: live events as round shortcuts in the side rails (right rail first, then left under the globe / post)
    try {
      const chips = [];
      try {
        if (!meta.unlocked('season')) throw new Error('locked');   // (hidden until the season unlock level, gate or not)
        const se = meta.season();
        const frac = seasonProgress(se);
        const gf = Math.max(0, Math.min(1, se.claimed / Math.max(1, se.total)));
        if (se.daysLeft <= 3 && se.msLeft > 0) chips.push({ ic: "⏳", lb: `Sezon ${se.msLeft < 86400000 ? Math.max(1, Math.ceil(se.msLeft / 3600000)) + "s" : se.daysLeft + "g"}`, red: true, rank: -1, fn: () => openSeason(), aria: "Sezon bitiyor" });
        chips.push({ sez: true, hot: se.ready > 0, frac, gf, lb: `Sezon ${se.claimed}/${se.total}`, rank: -2, fn: () => openSeason(), aria: "Sezon Avı" });
      } catch { /* ignore */ }
      // (wheel, Günün Rush'ı, Günün Dağı, Pazar and Vitrin used to sit here: they are rows of BUGÜN / the wardrobe now)
      const ordered = chips.map((c, i) => ({ c, i })).sort((x, y) => (x.c.rank - (x.c.hot ? 0.5 : 0)) - (y.c.rank - (y.c.hot ? 0.5 : 0)) || x.i - y.i).map((o) => o.c);
      // how many fit beside the ball: ~72 px per shortcut; the left rail also carries the Kar Küresi (+ Yeti Postası)
      let H = 0; try { H = r.mid.clientHeight; } catch { /* ignore */ }
      if (!(H > 0)) H = 300;
      // side buttons: the globe + post + the BUGÜN chips; at most 3 visible for a new player (4 later)
      const newbie = lsGet('patpat.ftueGate') === 'on' || (meta.level | 0) < UNLOCK_LV_MAX;
      const capR = Math.max(1, Math.min(newbie ? 2 : 3, Math.floor((H + 9) / 72)));
      const capL = 0; // three side icons at most: Kar Küresi (+ Yeti Postası when mail waits) + the hottest BUGÜN chips; the rest lives in BUGÜN / Dolap
      for (const n of [...r.railR.children]) n.remove();
      for (const n of [...r.railL.querySelectorAll(".fm-rc:not(.fm-vil)")]) n.remove();
      const mk = (c) => {
        const b = button(`fm-rc${c.red ? " red" : c.hot ? " hot" : ""}`, "", () => { sfx("click"); c.fn(); }, c.aria || c.lb);
        const ri = el("span", "ri");
        if (c.sez) {
          const NS = "http://www.w3.org/2000/svg", C = 2 * Math.PI * 9;
          const svg = document.createElementNS(NS, "svg");
          svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("class", "fm-sring");
          const mkS = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); svg.appendChild(n); return n; };
          mkS("circle", { class: "bg", cx: 12, cy: 12, r: 9 });
          mkS("circle", { class: "fg", cx: 12, cy: 12, r: 9, "stroke-dasharray": `${(C * c.frac).toFixed(1)} ${C.toFixed(1)}` });
          const tx = mkS("text", { x: 12, y: 12.5 }); tx.textContent = "🧣";
          tx.setAttribute("style", `filter:grayscale(${40 - Math.round(c.gf * 40)}%)`);
          ri.appendChild(svg);
        } else setIcon(ri, c.ic);
        add(b, ri, el("span", "rl", c.lb));
        return b;
      };
      ordered.slice(0, capR).forEach((c) => r.railR.appendChild(mk(c)));
      ordered.slice(capR, capR + capL).forEach((c) => r.railL.appendChild(mk(c)));
    } catch { /* ignore */ }

    try { lanternSync(); } catch (e) { console.warn('[lantern]', e); }
    // YILDIZ FIRTINASI: a small tag on MACERA (it is not the goal any more)
    try { const sm = stormOf(); r.sMap.classList.toggle('storm', meta.level >= 8 && sm.ids.some((i) => !sm.got[i])); } catch { /* ignore */ }
    // İLK ADIMLAR celebration card (one combined toast on the next menu visit)
    try {
      const fsx = meta.firstSteps();
      if (fsx.pending.length && !popped && !wheelPending() && lsGet('patpat.ftue') === '1') { popped = true; meta.firstStepsSeen(); toast({ icon: '🎁', title: 'İLK ADIMLAR ÖDÜLÜ!', sub: fsx.pending.map((x) => x.split(' · ').map((y) => y.replace(/^(Bedava skin:) (.*)$/, (m, a, b) => tr(a) + ' ' + tr(b))).map(tr).join(' · ')).join(' | '), kind: 'gold', ms: 3600, menuOnly: true }); }
    } catch { /* ignore */ }

    // next unlock goal
    let g = null;
    try { g = nextGoal(save); } catch { g = null; }
    const showG = false; // replaced by the SIRADAKİ HEDEF chip
    r.goalBtn.style.display = showG ? '' : 'none';
    if (showG) {
      r.goalBtn.classList.toggle('ready', g.ready);
      clear(r.goalBtn);
      const bar = el('span', 'gb');
      const fill = el('i');
      fill.style.width = `${Math.round(g.frac * 100)}%`;
      bar.appendChild(fill);
      add(r.goalBtn, el('span', 'gi', g.icon), el('span', 'gn', g.id === 'pink' ? 'Pembe İz kilidi' : g.name.replace(/ izi$/i, '') + ' İz kilidi'), bar, el('span', 'gc', g.ready ? 'HAZIR!' : `${fmt(g.have)}/${fmt(g.price)} ❄️`));
      r.bShop.className = `fm-bdg dot gold${g.ready ? ' pulse' : ' off'}`;
      r.bShop.textContent = '!';
    }
    { const nn = shopNewCount(save); r.bShop.className = 'fm-bdg dot gold' + ((g && g.ready) || nn ? ' pulse' : ' off'); r.bShop.textContent = '!'; }

    try {
      const v = meta.village(), buy = v.slots.some((x) => x.open && x.cost && x.cost <= coins());
      r.vilBdg.className = 'fm-bdg dot gold' + (v.available || buy ? ' pulse' : ' off');
      r.vil.classList.toggle('hot', v.available);
    } catch { /* ignore */ }
    const nb = meta.boxes | 0;
    r.boxBdg.textContent = nb > 1 ? String(nb) : '🎁';
    r.boxBdg.className = `fm-bdg dot gold${nb > 0 ? ' pulse' : ' off'}`;

    try { const cp = cheapestPower(); r.bPow.textContent = '!'; r.bPow.className = `fm-bdg dot gold${cp && cp.afford ? ' pulse' : ' off'}`; } catch { /* ignore */ }
    { const nm = newMtns().length; r.bCig.textContent = nm ? '!' : ''; r.bCig.className = `fm-bdg dot${nm ? ' pulse' : ' off'}`; }
    const unclaimed = meta.unclaimedCount();
    r.bMis.textContent = String(unclaimed);
    r.bMis.className = `fm-bdg${unclaimed <= 0 ? ' off' : ''}`;
    // only ONE attention badge on the whole screen, by priority
    let shown = false;
    for (const b of [r.bMis, r.boxBdg, r.vilBdg, r.bPow, r.bShop, r.bCig]) {
      if (!b) continue;
      if (b.classList.contains('off')) continue;
      if (!shown) { shown = true; continue; }
      b.classList.add('off');
    }
    try { applyFtue(r); } catch { /* ignore */ }
    r.modes.style.display = r.sMap.style.display === 'none' && r.sCig.style.display === 'none' ? 'none' : '';
    try {
      const l = lastGet();
      const nm = !l || l.k === 'rush' ? '' :   // (PLAY right below already is YETİ RUSH)
        l.k === 'cigE' ? 'ÇIĞ SONSUZ' : l.k === 'cigL' ? 'ÇIĞ Sv ' + l.n : l.k === 'arena' ? 'KARTOPU ARENA' : 'MACERA ' + l.n;
      r.lastChip.textContent = nm ? '↻ Tekrar oyna: ' + nm : '';
      r.lastChip.style.display = nm ? '' : 'none';
    } catch { /* ignore */ }
  }

  // ============================================================================================ first-time user experience
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };
  function ftueRuns() { try { return save.runsTotal ? save.runsTotal() : 99; } catch { return 99; } }
  // Is a lobby system visible? Everything is for players past the new-player gate; inside it map/cig/daily/arena/season follow the PLAYER LEVEL (meta.unlocked), the rest the run count.
  function keyOpen(k) {
    if (lsGet('patpat.ftueGate') !== 'on') return true;
    return UNLOCK_LV[k] ? !!meta.unlocked(k) : isUnlocked(k, ftueRuns());
  }
  // Progressive lobby (meta.UNLOCKS): a brand-new save sees OYNA + settings, then one system per few runs, each with a one-time
  // "new" tag. Veterans (no gate flag) see everything. Runs through updateMain, so items appear without a reload.
  const UNLOCK_NAMES = { shop: 'Dolap', daily: 'Günlük ödül', tasks: 'Görevler', cig: 'ÇIĞ', map: 'MACERA', gems: '💎', rails: 'BUGÜN', globe: 'Kar Küresi', post: 'Yeti Postası', pass: 'Pasaport', arena: 'KARTOPU ARENA' };
  function applyFtue(r) {
    if (mainOpen && !WHEEL_FORCE && ftueRuns() >= 1 && (lsGet('patpat.ftue') !== '1' || wheelPending())) ftueFirstRun();
    const gate = lsGet('patpat.ftueGate') === 'on';
    if (!gate) return;
    const runs = ftueRuns();
    const lvl = (() => { try { return meta.level; } catch { return UNLOCK_LV_MAX; } })();
    if (runs >= UNLOCK_END && lvl >= UNLOCK_LV_MAX) lsSet('patpat.ftueGate', 'off'); // the gate ends once the last level unlock (SEZON) is reached
    const on = runs < UNLOCK_END || lvl < UNLOCK_LV_MAX;
    const fresh = [];
    const sh = (node, key) => {
      if (!node) return;
      const ok = UNLOCK_LV[key] ? !!meta.unlocked(key) : isUnlocked(key, runs);
      node.style.display = on && !ok ? 'none' : ''; // locked extras stay hidden (no grey locked icons): the first screens show one clear CTA
      if (ok && on && lsGet('patpat.new.' + key) !== '1') {
        node.classList.add('fm-new');
        node.setAttribute('data-new', tr('YENİ!'));
        if (!node._newWired) { node._newWired = true; node.addEventListener('click', () => { lsSet('patpat.new.' + key, '1'); node.classList.remove('fm-new'); }, true); }
        if (lsGet('patpat.newt.' + key) !== '1') { lsSet('patpat.newt.' + key, '1'); fresh.push(key); }
      }
    };
    sh(r.crPill.el, 'gems'); sh(r.info, 'tasks'); sh(r.today, 'rails'); sh(r.railR, 'rails');
    sh(r.vil, 'rails'); sh(r.arena, meta.unlocked('arena') ? 'arena' : 'rails'); sh(r.duel, 'rails');   // (playing with a friend must not wait for player level 5)
    sh(r.sCig, 'cig'); sh(r.sMap, 'map'); sh(r.sShop, 'shop'); sh(r.sPow, 'shop'); sh(r.sMis, 'tasks');
    [...(r.root.querySelectorAll?.('.fm-new') || [])].slice(1).forEach((n) => n.classList.remove('fm-new'));   // (one NEW at a time: the next one shows once this is tapped)
    r.sCig.style.display = '';   // (ÇIĞ shows from the first menu, locked: a town to want)
    // one combined toast per unlock moment (run 1: the welcome card does the talking)
    if (fresh.length && runs >= 2 && !popped) {
      popped = true;
      const names = [...new Set(fresh.map((k) => tr(UNLOCK_NAMES[k])))].slice(0, 3).join(' · ');
      toast({ icon: '✨', title: 'YENİ AÇILDI!', sub: names, kind: 'gold', ms: 2800, menuOnly: true });
    }
  }
  // The welcome after the first run: the gift is paid silently and told by one toast, AFTER the first lantern has flown in (no card over
  // the menu). The free ball is not repeated: the result screen offered it with its own TAK.
  function ftueFirstRun() {
    const gift = wheelPending();   // the welcome spin's gift is paid here, without the wheel
    if (lsGet('patpat.ftueCeleb') === '1' && !gift) { lsSet('patpat.ftue', '1'); return; }   // already paid once: never pay twice
    popped = true;
    let bonus = 0;
    try { if (gift) { wheelForced = false; save.grantCoupon(WELCOME.couponPct); save.markWheelSeen(); save.setWheelDay(meta.today()); const g = wheelGift(); save.addCoins(g); bonus += g; } } catch { /* ignore */ }
    if (lsGet('patpat.ftueCeleb') !== '1') { lsSet('patpat.ftueCeleb', '1'); try { save.addCoins(WELCOME.ftue); bonus += WELCOME.ftue; } catch { /* ignore */ } }
    try { if (meta.firstSteps().pending.length) meta.firstStepsSeen(); } catch { /* ignore */ }
    lsSet('patpat.ftue', '1');
    const sub = [bonus ? tr(`❄️ Kar tanesi hediyesi: +${bonus}`) : '', gift ? tr(`🎟️ İlk alışverişte %${WELCOME.couponPct} indirim`) : ''].filter(Boolean).join(' · ');
    if (sub) setTimeout(() => { if (mainOpen) toast({ icon: '🎉', title: 'HOŞ GELDİN!', sub, kind: 'gold', ms: 3600, menuOnly: true }); }, 3200);
  }

  // ============================================================================================ ŞANS ÇARKI (lucky wheel)
  // First menu visit: a full-screen wheel whose FIRST spin is rigged to land on İNDİRİM %50 -> a one-time shop coupon
  // (save.grantCoupon; save.shopPrice / save.shopCharge apply and consume it). Afterwards a free daily spin with normal
  // rewards lives in the side rail (it can never land on the discount). It shows before the FTUE card / İLK ADIMLAR toast,
  // never over a run started from the URL (?play / ?cig / ?endless) or in ?debug / ?auto automation unless ?wheel forces it.
  const WQ = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(''); } })();
  const WHEEL_FORCE = WQ.has('wheel');
  const WHEEL_BLOCK = !WHEEL_FORCE && ['debug', 'auto', 'play', 'cig', 'endless'].some((k) => WQ.has(k));
  const WSEG = [
    { t: tr('İNDİRİM'), t2: getLang() === 'en' ? '50%' : '%50', c: 'url(#fmwD)', disc: true, w: 0 },
    { t: '❄ 100', coins: 100, c: '#3fc1ff', w: 25 },
    { t: '💎 2', cr: 2, c: '#b07bff', w: 6 },
    { t: '❄ 250', coins: 250, c: '#35c46a', w: 12 },
    { t: '🎁', t2: 'SANDIK', box: 1, c: '#ffae00', w: 8 },
    { t: '❄ 50', coins: 50, c: '#2f7dff', w: 30 },
    { t: '💎 1', cr: 1, c: '#ff6fb5', w: 15 },
    { t: '❄ 500', coins: 500, c: '#ffe14a', dk: true, w: 4 },
  ];
  let wheelEl = null, wheelT = 0, wheelForced = WHEEL_FORCE;
  function wheelPending() {
    if (WHEEL_BLOCK) return false;
    if (wheelForced) return true;
    try { return !!save.wheelSeen && !save.wheelSeen(); } catch { return false; }
  }
  function scheduleWheel(delay = 650) {
    clearTimeout(wheelT);
    if (wheelEl || !wheelPending()) return;
    if (lsGet('patpat.ftueGate') === 'on' && ftueRuns() < 1) return; // brand-new player: straight to OYNA, the welcome wheel waits for the first run
    wheelT = setTimeout(() => {
      if (!mainOpen || wheelEl || !wheelPending() || !WHEEL_FORCE) return;
      // wait until nothing else is on screen (FTUE splash, a panel, the shop, a result) -- then the wheel is the only popup
      if (activePanel || chCard || feastUi || modalEl || boxEl || resultEl || worldEl || document.querySelector('.ftue-splash, .cs-root')) { scheduleWheel(1500); return; }
      openWheel(true);
    }, delay);
  }
  // The 50% coupon is worthless with an empty wallet: the welcome spin also pays enough ❄️ for the cheapest ball at the coupon price.
  function wheelGift() {
    let cheap = 0;
    try { cheap = Math.min(...SKINS.filter((x) => x.price > 0 && !(x.unlock && (x.unlock.stars || x.unlock.secret)) && !save.isOwned('skin', x.id)).map((x) => x.price)); } catch { /* ignore */ }
    return welcomeGift(cheap, save.coins);
  }
  function openWheel(first, extra) {
    if (wheelEl) return;
    if (!first && !extra) {
      try {
        if (save.wheelDay() === meta.today()) {
          // extra spin: the offer exists only when a rewarded ad can really be shown (platform.rewardedAvailable())
          if (platform.rewardedAvailable()) toast({ icon: '🎡', title: 'EK ÇEVİRME', sub: 'Reklam izle, bir kez daha çevir', kind: 'gold', ms: 3500, onTap: () => { platform.rewarded('wheel').then((ok) => { if (ok) openWheel(false, true); }).catch(() => { /* ignore */ }); } });
          else toast({ icon: '🎡', title: 'ŞANS ÇARKI', sub: 'Yarın yeniden çevir!', ms: 1800 });
          return;
        }
      } catch { return; }
    }
    sfx('open');
    const NS = 'http://www.w3.org/2000/svg';
    const ov = el('div', 'fm-wheel');
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Şans Çarkı');
    const box = el('div', 'wbox');
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '-112 -112 224 224');
    svg.setAttribute('class', 'wh');
    const mk = (p, t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); p.appendChild(n); return n; };
    const defs = mk(svg, 'defs', {});
    const lg = mk(defs, 'linearGradient', { id: 'fmwD', x1: 0, y1: 0, x2: 0, y2: 1 });
    mk(lg, 'stop', { offset: '0', 'stop-color': '#ff3d6e' });
    mk(lg, 'stop', { offset: '1', 'stop-color': '#ff8a1f' });
    mk(svg, 'circle', { r: 108, fill: '#17345c' });
    const rot = mk(svg, 'g', { class: 'wrot' });
    const R = 100, P = (deg, r) => { const a = (deg * Math.PI) / 180; return `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`; };
    WSEG.forEach((s, i) => {
      const a0 = i * 45 - 22.5, a1 = i * 45 + 22.5;
      mk(rot, 'path', { d: `M0 0 L${P(a0, R)} A${R} ${R} 0 0 1 ${P(a1, R)} Z`, fill: s.c, stroke: s.disc ? '#ffe14a' : '#17345c', 'stroke-width': s.disc ? 4 : 2.5 });
      const g = mk(rot, 'g', { transform: `rotate(${i * 45})` });
      const t1 = mk(g, 'text', { x: 0, y: s.t2 ? -72 : -64, 'font-size': s.disc ? 14 : s.t === '🎁' ? 24 : 16 });
      t1.textContent = s.t;
      if (s.dk) t1.setAttribute('class', 'dk');
      if (s.t2) { const t2 = mk(g, 'text', { x: 0, y: s.disc ? -52 : -50, 'font-size': s.disc ? 22 : 12 }); t2.textContent = s.t2; }
    });
    for (let i = 0; i < 8; i++) mk(svg, 'circle', { cx: P(i * 45 + 22.5, 104).split(' ')[0], cy: P(i * 45 + 22.5, 104).split(' ')[1], r: 3.2, fill: '#fff3b0' });
    mk(svg, 'circle', { r: 19, fill: '#fff', stroke: '#17345c', 'stroke-width': 4 });
    const hubT = mk(svg, 'text', { x: 0, y: 1, 'font-size': 18, class: 'dk' }); hubT.textContent = '★';
    const ptr = document.createElementNS(NS, 'svg');
    ptr.setAttribute('viewBox', '0 0 38 46');
    ptr.setAttribute('class', 'wptr');
    mk(ptr, 'path', { d: 'M4 6 Q19 -2 34 6 L19 44 Z', fill: '#ff3d3d', stroke: '#17345c', 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
    mk(ptr, 'circle', { cx: 19, cy: 10, r: 4, fill: '#fff' });
    add(box, svg, ptr);
    const go = button('wgo', 'ÇEVİR!', () => spin(), 'Çarkı çevir');
    add(ov, el('div', 'wt', 'ŞANS ÇARKI'), el('div', 'ws', first ? 'Hoş geldin hediyesi: bir kez çevir!' : 'Günlük bedava çevirme'), box, go);
    if (!first) ov.appendChild(button('wx', '✕', () => { if (!spun) close(); }, 'Kapat'));
    (host || document.body).appendChild(ov);
    wheelEl = ov;

    let spun = false, cur = 0, gift = 0;
    function close() {
      ov.remove();
      if (wheelEl === ov) wheelEl = null;
      if (mainOpen) { try { updateMain(); } catch { /* ignore */ } } // queued FTUE card / İLK ADIMLAR toast follow now
    }
    function pick() {
      const pool = WSEG.map((s, i) => ({ s, i })).filter((o) => o.s.w > 0);
      let r = Math.random() * pool.reduce((n, o) => n + o.s.w, 0);
      for (const o of pool) { r -= o.s.w; if (r <= 0) return o.i; }
      return pool[0].i;
    }
    function spin() {
      if (spun) return;
      spun = true;
      go.disabled = true;
      const idx = first ? 0 : pick();
      const seg = WSEG[idx];
      // pay out up front (closing the app mid-spin must not lose / repeat the prize); the reveal follows the animation
      try {
        if (first) { wheelForced = false; save.grantCoupon(WELCOME.couponPct); save.markWheelSeen(); save.setWheelDay(meta.today()); gift = wheelGift(); save.addCoins(gift); } // daily spins start tomorrow
        else {
          save.setWheelDay(meta.today());
          if (seg.coins) save.addCoins(seg.coins);
          if (seg.cr) meta.addCrystals(seg.cr);
          if (seg.box) meta.addBoxes(seg.box);
        }
      } catch { /* ignore */ }
      // the chosen segment's centre (+ a small random offset inside it) ends under the top pointer: wheel angle -R ≡ target
      const target = idx * 45 + (Math.random() * 2 - 1) * 12;
      const fin = cur + 360 * 6 + ((((-target - cur) % 360) + 360) % 360);
      const OV = 6, D = 4200, S = 450; // overshoot (deg) stays inside the segment; main ease-out, then settle back
      const t0 = performance.now();
      let lastSeg = Math.floor((cur + 22.5) / 45), lastTick = 0;
      const ease = (k) => 1 - Math.pow(1 - k, 4); // quartic ease-out: fast start, long glide
      const step = (now) => {
        if (!ov.isConnected) return;
        const t = now - t0;
        let a;
        if (t < D) a = cur + (fin + OV - cur) * ease(t / D);
        else if (t < D + S) { const k = (t - D) / S; a = fin + OV - OV * (0.5 - 0.5 * Math.cos(Math.PI * k)); }
        else a = fin;
        rot.setAttribute('transform', `rotate(${a.toFixed(2)})`);
        const sg = Math.floor((a + 22.5) / 45);
        if (sg !== lastSeg) {
          lastSeg = sg;
          if (now - lastTick > 45) { lastTick = now; sfx('click'); ptr.classList.remove('tk'); void ptr.getBoundingClientRect(); ptr.classList.add('tk'); setTimeout(() => ptr.classList.remove('tk'), 110); }
        }
        if (t < D + S) { if (hasRAF) requestAnimationFrame(step); else setTimeout(() => step(performance.now()), 16); return; }
        cur = fin % 360;
        reveal(seg);
      };
      if (hasRAF) requestAnimationFrame(step); else setTimeout(() => step(performance.now()), 16);
    }
    function reveal(seg) {
      ov.classList.add('done');
      go.remove();
      const x = ov.querySelector('.wx'); if (x) x.remove();
      const card = el('div', 'wres');
      if (seg.disc) {
        const d = el('div', 'rd');
        add(d, document.createTextNode('Marketteki ilk alımında '), el('b', '', '%50 İNDİRİM!'));
        add(card, el('div', 'ri', '🎟'), el('div', 'rt', 'TEBRİKLER!'), d, el('div', 'rd', '🎟 Kuponun Dolap\'ta seni bekliyor.'), el('div', 'rd', tr(`+${fmt(gift)} ❄️ hediye!`)));
      } else {
        const what = seg.coins ? `+${fmt(seg.coins)} ❄️` : seg.cr ? `+${seg.cr} 💎` : '🎁 Kostüm sandığı (+1 kutu)';
        add(card, el('div', 'ri', seg.coins ? '❄️' : seg.cr ? '💎' : '🎁'), el('div', 'rt', 'TEBRİKLER!'), el('div', 'rd', what), el('div', 'rd', 'Yarın yine çevir!'));
      }
      card.appendChild(button('wok', 'TAMAM', () => { sfx('click'); close(); }));
      ov.appendChild(card);
      sfx('confirm');
      confetti(90);
      burst(card, seg.disc ? '🎉' : seg.coins ? '❄️' : seg.cr ? '💎' : '🎁', 16, 120);
    }
  }

  // ============================================================================================ easter eggs (UI side)

  let logoTaps = 0;
  let logoTapT = 0;
  let swiped = false;
  let heroHeld = false;
  const kbuf = [];
  let typed = '';

  function eggToast(icon, title, sub) {
    toast({ icon, title, sub, kind: 'egg', ms: 2600 });
  }

  function logoSpin() {
    if (!refs) return;
    refs.logo.classList.remove('spin', 'squish');
    void refs.logo.offsetWidth;
    refs.logo.classList.add('spin');
    setTimeout(() => refs && refs.logo.classList.remove('spin'), 1250);
    confetti(70);
    sfx('confirm');
  }

  function tapLogo() {
    if (!refs) return;
    const t = Date.now();
    if (t - logoTapT > 1500) logoTaps = 0;
    logoTapT = t;
    logoTaps++;
    if (logoTaps >= 7) {
      logoTaps = 0;
      logoSpin();
      meta.egg('logo'); // first time: secret achievement + rainbow trail (toast comes from the unlock callback)
      return;
    }
    refs.logo.classList.remove('squish', 'spin');
    void refs.logo.offsetWidth;
    refs.logo.classList.add('squish');
    sfx('click');
  }

  function konamiPush(tok) {
    kbuf.push(tok);
    if (kbuf.length > KONAMI.length) kbuf.shift();
    if (kbuf.length < KONAMI.length) return;
    for (let i = 0; i < KONAMI.length; i++) {
      const want = KONAMI[i];
      const got = kbuf[i];
      if (got === want) continue;
      if (got === 'tap' && (want === 'a' || want === 'b')) continue; // swipe version: two taps = B A
      return;
    }
    kbuf.length = 0;
    meta.egg('konami');
    eggToast('🎮', 'HİLE YOK!', 'Konami kodunu buldun... ama hile yok :)');
    confetti(50);
    sfx('confirm');
  }

  // Long-press the hero ball (the 3D snowball behind the overlay) for 3 s: it "sneezes" into snow.
  function sneeze() {
    if (!refs) return;
    refs.achoo.classList.remove('on');
    void refs.achoo.offsetWidth;
    refs.achoo.classList.add('on');
    setTimeout(() => { if (refs) { burst(refs.hero, '❄️', 18, 130); sfx('confirm'); } }, 650);
    setTimeout(() => { if (refs) refs.achoo.classList.remove('on'); }, 1700);
    try { if (cb.onSneeze) cb.onSneeze(); } catch { /* ignore */ }
    meta.egg('sneeze');
  }

  // ---- the hero snowball: every tap = squash & hop + powder puff + a soft 'pof'. 10 quick taps = golden ball (this session). ----
  let tapN = 0;
  let tapT = 0;
  let goldOn = false;
  try { goldOn = !!(typeof window !== 'undefined' && window.__patpatGold); } catch { goldOn = false; }

  function puff(x, y) {
    if (!refs || refs.hero.querySelectorAll('.fm-puff').length > 16) return;
    const ring = el('i', 'fm-ring');
    ring.style.left = `${Math.round(x)}px`;
    ring.style.top = `${Math.round(y)}px`;
    refs.hero.appendChild(ring);
    setTimeout(() => ring.remove(), 560);
    const n = 6;
    for (let i = 0; i < n; i++) {
      const p = el('i', 'fm-puff');
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.8;
      const d = 34 + Math.random() * 30;
      setCss(p, '--dx', `${Math.round(Math.cos(a) * d)}px`);
      setCss(p, '--dy', `${Math.round(Math.sin(a) * d * 0.8 - 8)}px`);
      setCss(p, '--s', `${Math.round(9 + Math.random() * 9)}px`);
      p.style.left = `${Math.round(x)}px`;
      p.style.top = `${Math.round(y)}px`;
      refs.hero.appendChild(p);
      setTimeout(() => p.remove(), 620);
    }
  }

  function canvasHop() {
    const c = typeof document !== 'undefined' ? document.getElementById('c') : null;
    if (!c) return;
    c.classList.remove('fm-hop');
    void c.offsetWidth;
    c.classList.add('fm-hop');
    setTimeout(() => c.classList.remove('fm-hop'), 380);
  }

  function goldBall() {
    goldOn = true;
    let real = setGoldBall(true); // the real 3D classic ball turns gold; otherwise the DOM aura fakes it
    // the host tints whatever skin is on screen itself: then the DOM glow is not needed at all
    try { if (cb.onBallGold) { cb.onBallGold(); real = true; } } catch { /* ignore */ }
    if (refs) { refs.root.classList.add('fm-gold'); if (real) refs.root.classList.add('fm-real'); }
    meta.egg('goldball');
    confetti(46);
    sfx('confirm');
    toast({ icon: '🥇', title: 'ALTIN TOP!', sub: 'Kartopun bu oturumluk altına döndü', kind: 'gold', ms: 2200 });
  }

  function ballTap(e) {
    if (!refs) return;
    try { if (e && cb.villagePick && villageTap(cb.villagePick(e.clientX, e.clientY))) return; } catch { /* ignore */ }
    const t = performance.now();
    tapN = t - tapT < 1000 ? tapN + 1 : 1;
    tapT = t;
    sfx('pof');
    let handled = false;
    try { if (cb.onBallTap) { cb.onBallTap(tapN); handled = true; } } catch { /* ignore */ }
    if (!handled) canvasHop();
    const hr = refs.hero.getBoundingClientRect();
    const x = e && Number.isFinite(e.clientX) ? e.clientX - hr.left : hr.width / 2;
    const y = e && Number.isFinite(e.clientY) ? e.clientY - hr.top : hr.height / 2;
    puff(x, y);
    refs.logoBall.classList.remove('hop');
    void refs.logoBall.offsetWidth;
    refs.logoBall.classList.add('hop');
    if (tapN >= 10) { tapN = 0; if (!goldOn) goldBall(); else { confetti(18); sfx('confirm'); } }
  }

  function wireEggs(r) {
    if (goldOn) r.root.classList.add('fm-gold');
    r.logo.addEventListener('click', (e) => { e.stopPropagation(); if (swiped) { swiped = false; return; } tapLogo(); });

    // hero zone: swipes + taps feed the Konami buffer, a 3 s hold sneezes
    let sx = 0, sy = 0, down = false, lp = 0;
    const stopLp = () => { if (lp) { clearTimeout(lp); lp = 0; } };
    const up = (e) => {
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancelSwipe);
      stopLp();
      if (!down) return;
      down = false;
      if (heroHeld) { heroHeld = false; return; }
      const dx = e.clientX - sx, dy = e.clientY - sy;
      const ax = Math.abs(dx), ay = Math.abs(dy);
      if (Math.max(ax, ay) < 36) { konamiPush('tap'); return; }
      swiped = true;
      konamiPush(ax > ay ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    };
    const cancelSwipe = () => {
      down = false;
      stopLp();
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancelSwipe);
    };
    r.hero.addEventListener('pointerdown', (e) => {
      ballTap(e);
      down = true; swiped = false; heroHeld = false; sx = e.clientX; sy = e.clientY;
      stopLp();
      lp = setTimeout(() => { lp = 0; heroHeld = true; sneeze(); }, 3000);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', cancelSwipe);
    });
    r.hero.addEventListener('pointermove', (e) => {
      if (down && lp && Math.hypot(e.clientX - sx, e.clientY - sy) > 30) stopLp();
    });
    r.hero.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  const onKey = (e) => {
    if (!e || e.repeat) return;
    if (e.key === 'Escape') { back(); return; }
    if (activePanel && activePanel.id === 'map' && activePanel.goAct && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      activePanel.goAct(activePanel.act + (e.key === 'ArrowRight' ? 1 : -1));
      return;
    }
    if (!mainOpen || activePanel || modalEl || boxEl || worldEl || resultEl) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = String(e.key || '');
    const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (map[k]) konamiPush(map[k]);
    else if (k.length === 1) {
      const lc = k.toLowerCase();
      if (lc === 'b' || lc === 'a') konamiPush(lc);
      typed = (typed + lc).slice(-WORD.length);
      if (typed === WORD.toLowerCase()) {
        typed = '';
        confetti(110);
        sfx('confirm');
        eggToast('⌨️', 'SİHİRLİ KELİME!', 'PATPAT! Konfeti yağsın.');
        meta.egg('typed');
      }
    }
  };
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('keydown', onKey);

  // ============================================================================================ main timers

  function startMainTimers() {
    stopMainTimers();
    mainTimer = setInterval(() => {
      tick++;
      if (refs && tick % 4 === 0 && !activePanel) updateMain();
    }, 5000);
    if (mainTimer && typeof mainTimer.unref === 'function') mainTimer.unref();
  }
  function stopMainTimers() {
    if (mainTimer) { clearInterval(mainTimer); mainTimer = 0; }
  }

  // ============================================================================================ events from meta

  // Nothing is toasted during a run: meta.js queues mission / achievement / letter notices and the result screen shows them.
  // Only while the lobby is on screen (secrets found in the menu, items bought in the shop) a small toast is fine.
  offs.push(meta.onUnlock((a, extra) => { if (mainOpen && !activePanel) toastAchievement(a, extra); else if (mainOpen) updateMain(); }));
  offs.push(meta.on('stamp', (d) => { if (mainOpen) { toast({ icon: d.icon, title: `Yeni damga: ${d.name}!`, sub: 'Pasaportu görmek için dokun', kind: 'gold', ms: 3200, onTap: () => openPassport() }); updateMain(); } }));
  offs.push(meta.on('levelup', () => { if (mainOpen) updateMain(); }));
  offs.push(meta.on('mission', () => { if (mainOpen) updateMain(); }));
  offs.push(meta.on('missionset', (s) => {
    if (cb.onReward) { try { cb.onReward('missions', s.reward); } catch { /* ignore */ } }
    if (mainOpen) updateMain();
  }));
  offs.push(meta.on('letter', () => { if (mainOpen) updateMain(); }));
  offs.push(meta.on('hunt', (res) => {
    if (cb.onReward) { try { cb.onReward('hunt', res.reward); } catch { /* ignore */ } }
  }));

  // ============================================================================================ public API

  function showMain(i) {
    info = { ...info, ...(i || {}) };
    try { if (meta.refresh) meta.refresh(); } catch { /* ignore */ }
    if (!refs) buildMain();
    hideBoot();
    closePanel(true);
    closeModal();
    closeWorlds();
    closeResult();
    refs.root.classList.remove('fm-hide', 'fm-starting');
    mainOpen = true;
    // anything the last run queued (and the result screen did not drain) is dropped silently, except a finished mission set
    let notes = [];
    try { notes = meta.takeNotices(); } catch { notes = []; }
    const set = notes.find((n) => n.kind === 'missionset');
    // one thing per visit: the welcome card, else the level-up screen, else one toast
    popped = false;
    litShown = -1;
    try { setFener({ visits: (fenerState()?.visits | 0) + 1 }); } catch { /* ignore */ }
    let lvUp = false; try { lvUp = meta.pendingLevelUps().length > 0 && ftueRuns() > 1; } catch { /* ignore */ }
    if (lvUp) popped = 'level';
    updateMain();
    if (set && !popped) toast({ icon: '✖️', title: `ÇARPAN x${set.multiplier}!`, sub: 'Görev seti tamam', kind: 'gold', ms: 2200 });
    refs.root.classList.remove('enter');
    void refs.root.offsetWidth;
    refs.root.classList.add('enter');
    setTimeout(() => { if (refs) refs.root.classList.remove('enter'); }, 1000);
    startMainTimers();
    scheduleWheel();
    scheduleLevelUp();
    if (hasArenaInvite() && callbacks.onAgar) setTimeout(() => { if (hasArenaInvite()) { try { callbacks.onAgar(); } catch { /* ignore */ } } }, 350);
  }

  function hideMain() {
    mainOpen = false;
    clearTimeout(fenerT); clearTimeout(flying); flying = 0;
    chCard?.remove(); chCard = null; feastUi?.close();
    for (let i = toastQ.length - 1; i >= 0; i--) if (toastQ[i].menuOnly) toastQ.splice(i, 1); // menu-only banners never ride into a run
    try { for (const b of toastLayer.querySelectorAll('[data-menu]')) b.style.display = 'none'; } catch { /* ignore */ }
    clearTimeout(wheelT);
    clearTimeout(lvTimer);
    stopMainTimers();
    closePanel(true);
    closeResult();
    closeModal();
    closeWorlds();
    if (refs) refs.root.classList.add('fm-hide');
  }

  // The daily reward never opens by itself any more: it is a badge on the 🎁 button. Kept so old callers do not break.
  function showDailyIfAvailable() { return false; }

  function refresh() {
    if (refs && mainOpen) updateMain();
    if (activePanel && activePanel.refreshPills) activePanel.refreshPills(false);
  }

  function isOpen() {
    return !!(mainOpen || activePanel || modalEl || boxEl || worldEl || resultEl);
  }

  function destroy() {
    hideMain();
    closeBoxes();
    closeResult();
    for (const o of offs) { try { o(); } catch { /* ignore */ } }
    offs.length = 0;
    if (typeof window !== 'undefined' && window.removeEventListener) window.removeEventListener('keydown', onKey);
    toastLayer.remove();
    fxLayer.remove();
    if (refs) { refs.root.remove(); refs = null; }
  }

  return {
    /** The free strip between the record card and the bottom block (px): the lobby camera puts the ball there. */
    ballGap() { const b = refs && refs.mid.getBoundingClientRect(); return b && b.height > 0 ? b : null; },
    showMain, hideMain, toastAchievement, showDailyIfAvailable, refresh, isOpen, back, setHold() { /* toasts are menu-only now; kept for old callers */ },
    // campaign
    showLevelComplete, showLevelFailed, showLevelIntro, openMap, openCigLevels, showCigIntro,
    // extras
    toast, confetti,
    // Mystery boxes never pop up by themselves any more: a bare openBoxes(n) call (the old post-run auto-open) is ignored, boxes stay
    // banked and open from the lobby (💎 pill). Pass { user: true } as the 3rd argument for an explicit open.
    openBoxes: (n, onDone, opts) => { if (opts && opts.user) return openBoxes(n, onDone); if (onDone) { try { onDone(); } catch { /* ignore */ } } return null; },
    closeAll, openVillage, openLevelRoad,
    openToday, openDaily, openAchievements, openPassport, openPostcard, openMissions, openUpgrades, openPower, openLevelUp, cheapestPower, openHunt, openSettings, closePanel, destroy,
  };
}

// ---- shop helpers the lobby / result screens read without loading the wardrobe chunk (shop.js imports seededPick / seenSet back) ----
// Permanent run upgrades (runner/perks.js owns the list; this is only the fallback).
const PERM_FALLBACK = [
  { id: 'size', icon: '🧊', name: 'Kartopu', desc: 'Kar yığınları daha çok büyütür' },
  { id: 'speed', icon: '🦬', name: 'Yeti Kaçağı', desc: 'Skor çarpanı artar' },
  { id: 'smash', icon: '🏔️', name: 'Çığ', desc: 'Yıkım puanı ve tonu artar' },
  { id: 'coin', icon: '💰', name: 'Altın', desc: 'Kar taneleri daha değerli' },
  { id: 'yeti', icon: '🧤', name: 'Kalın Eldiven', desc: 'Tökezleme süresi kısalır' },
  { id: 'flow', icon: '🌊', name: 'Akış', desc: 'Akış kombosu daha yavaş söner' },
];
const permList = () => (Array.isArray(PERKS) && PERKS.length ? PERKS : PERM_FALLBACK);
// The next thing coins can buy: the cheapest unowned skin / trail / upgrade that costs more than you have ("1.250 ❄️ → Kızıl Kaos").
// Items gated by stars or secrets are never coin goals. Returns { kind, id, name, icon, price, have, frac, ready } or null.
// every sellable, unowned, ungated item of every wardrobe kind: [[kind, item], ...]
function buyables(sv) {
  const out = [];
  for (const kd of KINDS) for (const it of catalog(kd.k)) if (it.price > 0 && !(it.unlock && (it.unlock.stars || it.unlock.secret || it.unlock.challenge)) && !sv.isOwned(kd.k, it.id)) out.push([kd, it]);
  return out;
}
const priceOf = (sv, base) => (sv && sv.shopPrice ? sv.shopPrice(base) : base);
/** the priciest wardrobe item the wallet can pay right now (Rush result 'you can buy it' pill): { kind, id, name, icon, price } or null */
export function affordItem(sv) {
  try {
    const have = sv && Number.isFinite(sv.coins) ? sv.coins : 0;
    let best = null;
    for (const [kd, it] of buyables(sv)) { const price = priceOf(sv, it.price); if (price <= have && (!best || price > best.price)) best = { kind: kd.k, id: it.id, name: it.name, icon: kd.k === 'skin' ? '👕' : kd.ic, price }; }
    return best;
  } catch { return null; }
}
export function nextGoal(sv) {
  const have = sv && Number.isFinite(sv.coins) ? sv.coins : 0;
  const c = [];
  try {
    for (const [kd, it] of buyables(sv)) c.push({ kind: kd.k, id: it.id, name: kd.k === 'trail' && !it.name.toLocaleLowerCase('tr-TR').includes('izi') ? it.name + ' izi' : it.name, icon: kd.k === 'skin' ? '👕' : kd.ic, price: it.price });
    const perm = sv.perm ? sv.perm() : {};
    for (const u of permList()) {
      const cost = sv.permCost ? sv.permCost(u.id) : null;
      if (cost != null) c.push({ kind: 'perm', id: u.id, name: `${u.name} Sv${(perm[u.id] || 0) + 1}`, icon: u.icon, price: cost });
    }
    for (const u of UPGRADES) {
      const cost = metaApi.upgradeCost(u.id);
      if (cost != null) c.push({ kind: 'power', id: u.id, name: `${u.name} Sv${metaApi.upgradeLevel(u.id) + 1}`, icon: u.icon, price: cost });
    }
  } catch { /* a bad catalog entry must never break the result screen */ }
  if (!c.length) return null;
  for (const x of c) x.price = priceOf(sv, x.price);
  const above = c.filter((x) => x.price > have).sort((a, b) => a.price - b.price);
  const pick = above.length ? above[0] : c.sort((a, b) => b.price - a.price)[0];
  return { ...pick, have, frac: Math.max(0, Math.min(1, have / pick.price)), ready: have >= pick.price };
}
export function seededPick(arr, seed) { return arr.length ? arr[(Math.imul(seed, 2654435761) >>> 0) % arr.length] : null; }
// DÖNEN VİTRİN: one skin per 3 days (local midnight), 15% off; same for everyone
export function vitrinInfo(sv) {
  try {
    const d = new Date(), t0 = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dn = Math.floor((t0.getTime() - t0.getTimezoneOffset() * 60000) / 86400000), per = Math.floor(dn / 3);
    const pool = SKINS.filter((it) => it.price > 0 && !(it.unlock && (it.unlock.stars || it.unlock.secret)));
    const it = seededPick(pool, per * 31 + 5);
    if (!it) return null;
    const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (3 - (dn % 3)));
    return { id: it.id, name: it.name, was: it.price, price: Math.max(1, Math.round(it.price * 0.85)), msLeft: Math.max(0, end - d), owned: !!(sv && sv.isOwned && sv.isOwned('skin', it.id)) };
  } catch { return null; }
}
export const SEEN_KEY = 'patpat.shopSeen';
export const seenSet = () => { try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch { return new Set(); } };
export function shopNewCount(save) {
  try { const z = seenSet(); let n = 0; for (const kd of KINDS) for (const it of catalog(kd.k)) if (it.new && !save.isOwned(kd.k, it.id) && !z.has(kd.k + ':' + it.id)) n++; return n; } catch { return 0; }
}
