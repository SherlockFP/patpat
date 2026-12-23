// meta.js — PATPAT progression brain.
//
//   import { meta, ACHIEVEMENTS, DAILY_REWARDS, EGGS, UPGRADES } from './meta.js';
//   meta.init(save);                       // once, after save.js is ready
//   meta.track('swallow', { type });       // feed gameplay events (cheap; safe to call every frame-ish)
//
// Notices (achievements, missions, mission sets, level-ups, letters) are NEVER toasted while a run is on: they are queued
// (meta.takeNotices()) and shown only on the result screen / menu. Rewards are credited silently.
// Everything lives in its own localStorage key (`freemon.meta.v1`); every storage access is wrapped in try/catch and a
// corrupted blob falls back to a fresh state. The backup mirror is recovered before either wallet loads.
// Rewards that touch the shop economy (❄️, skins, trails) go through the `save` object handed to init().
import { lanterns, lanternFacts } from './lantern.js';
import { getLang } from './i18n.js';
import { bindBackup, queueBackup, guard } from './backup.js';
import { makeRng, dailySeed } from './rng.js';
import { tierOf } from './runner/ladder.js';
import { HUNT_LEN, HUNT_STREAK, huntWord } from './runner/hunt.js';
import { SKINS, TRAILS, ABILITIES } from './skins.js';
import { ACTS, CAMPAIGN_SIZE, LEVELS_PER_ACT, levelById, evalGoals, BONUS_COUNT, BONUS_STARS, bonusReward } from './campaign.js';

const KEY = 'freemon.meta.v1';
const MAX_MULT = 30;
const MAX_UP = 5;
// Level curve retuned (was 260 / 1.8) so the level-gated unlocks (UNLOCK_LV) come at about run 1 / 3 / 5 / 8 / 10; old saves only ever gain levels.
const XP_K = 50;
const XP_P = 1.5;

// =================================================================================================== small helpers

const num = (x, d = 0) => (typeof x === 'number' && Number.isFinite(x) ? x : d);
const nz = (x) => Math.max(0, num(x));
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const pad2 = (n) => (n < 10 ? '0' : '') + n;
const now = () => Date.now();
const EMPTY = Object.freeze({});
const NONE = Object.freeze([]);

// Local calendar day key + day arithmetic (DST safe: goes through UTC day numbers).
function rawKey(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
// "Today" with a clock-change guard: the latest real day seen is remembered, and a clock moved BACK up to a week keeps
// returning that day (daily / globe / postcard / task rewards cannot be re-armed by changing the phone date). A bigger step back
// is trusted (a wrong date that gets fixed must not lock the player out). dateKey(ms) with an explicit time is plain.
const HW_KEY = 'freemon.meta.hw';
let hw = null;
function dateKey(ms) {
  if (ms !== undefined) return rawKey(ms);
  const k = rawKey(now());
  if (hw === null) {
    try { hw = globalThis.localStorage ? globalThis.localStorage.getItem(HW_KEY) || '' : ''; } catch { hw = ''; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(hw)) hw = '';
  }
  const back = hw ? dayNum(hw) - dayNum(k) : 0;
  if (back > 0 && back <= 7) return hw;
  if (k !== hw) { hw = k; try { if (globalThis.localStorage) globalThis.localStorage.setItem(HW_KEY, k); } catch { /* ignore */ } }
  return k;
}
function dayNum(key) {
  const p = String(key).split('-');
  return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
}
const dayDiff = (a, b) => dayNum(b) - dayNum(a);
function msToMidnight(ms = now()) {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - ms;
}

let rand = Math.random;

// Same cycle as scenery.js LEVEL_CYCLE — used to guess "night" levels when cig_end carries no theme id.
const LEVEL_CYCLE = ['day', 'crystal', 'sunset', 'day', 'night', 'blizzard', 'pink', 'sunset', 'night', 'crystal', 'pink', 'blizzard', 'sunset', 'day', 'night'];

// =================================================================================================== catalogs

// ---- daily rewards: 7-day cycle (day 7 resolves to an unowned skin/trail at claim time) ----
export const DAILY_REWARDS = [
  { day: 1, coins: 200 },
  { day: 2, coins: 250 },
  { day: 3, coins: 100, crystals: 1 },
  { day: 4, coins: 150 },
  { day: 5, coins: 200, crystals: 1 },
  { day: 6, coins: 300 },
  { day: 7, coins: 500, crystals: 2, special: true }, // coins = fallback when every skin/trail is already owned
];

// ---- progressive lobby: runs played -> what a BRAND-NEW save sees (veterans see everything; menus.js applies this) ----
// 0 runs: OYNA + settings only. Each id gets a one-time "new" tag + toast on its first visible menu.
export const UNLOCKS = { shop: 1, daily: 1, tasks: 2, cig: 2, map: 2, gems: 3, rails: 3, globe: 3, post: 3, pass: 4, arena: 4 };
export const UNLOCK_END = 5; // the gate switches off here: everything is visible
// PLAN_V3 8.4: these five open by PLAYER LEVEL (new saves; anyone who already had the system by run count keeps it: S.ug, see sanitize).
export const UNLOCK_LV = { cig: 2, map: 3, daily: 4, arena: 5, season: 6 };
export const UNLOCK_LV_MAX = 6;
export const isUnlocked = (id, runs) => (runs | 0) >= (UNLOCKS[id] || 0);
// Welcome economy (session 1): first-run bonus + wheel gift, so the 50% wheel coupon is never held with an empty wallet.
export const WELCOME = { ftue: 60, wheel: 100, couponPct: 50 };
// ❄️ the welcome spin pays: at least WELCOME.wheel, and enough that the cheapest ball is affordable at the coupon price.
export const welcomeGift = (cheapest, coins) => Math.max(WELCOME.wheel, (Number.isFinite(cheapest) ? Math.ceil(cheapest * (1 - WELCOME.couponPct / 100)) : 0) - (coins | 0));

// ---- power-up upgrades (index = level 0..5; costs[i] = price of level i -> i+1) ----
export const UPGRADES = [
  { id: 'magnet', name: 'Mıknatıs', icon: '🧲', desc: 'Kar tanelerini çeker', durations: [8, 10, 12, 14, 17, 20], costs: [100, 400, 900, 1800, 3500] },
  { id: 'x2', name: '2x Skor', icon: '✖️', desc: 'Skor iki katı', durations: [10, 12, 14, 17, 20, 24], costs: [200, 500, 1100, 2200, 4200] },
  { id: 'jump', name: 'Süper Zıplama', icon: '🦘', desc: 'Dev zıplamalar', durations: [8, 10, 12, 14, 17, 20], costs: [100, 350, 800, 1600, 3200] },
  { id: 'rocket', name: 'Roket', icon: '🚀', desc: 'Hız + her şeyi kır', durations: [3.5, 4.5, 5.5, 6.5, 7.5, 9], costs: [250, 600, 1300, 2600, 5000] },
];
const UP_BY_ID = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
// GÜÇ screen branches (PLAN_V3 8.2). These tiered upgrades share S.u / upgradeLevel / upgradeCost / buyUpgrade with UPGRADES.
// Games read meta.upgradeLevel(id) (0..5) or meta.upgradeValue(id) = values[level]: topSize = tiers added at the start, topMelt = fraction of the melt
// rate removed, topMagnet = metres added to an active magnet (same tables as runner/goals.js upStartSize / upMeltMul / upMagnet),
// flakes = multiplier on run flakes, xp = multiplier on run XP (both applied here at run end), chest = chance per run of +1 chest (rolled here).
export const GUC = [
  { id: 'topSize', icon: '🌱', name: 'Başlangıç Boyu', desc: 'Daha büyük başla', values: [0, 0.15, 0.3, 0.45, 0.6, 0.75], costs: [120, 400, 900, 1800, 3500] },
  { id: 'topMelt', icon: '🧊', name: 'Erime Direnci', desc: 'Kar daha yavaş erir', values: [0, 0.06, 0.12, 0.18, 0.24, 0.3], costs: [160, 500, 1100, 2200, 4200] },
  { id: 'topMagnet', icon: '🧲', name: 'Mıknatıs Menzili', desc: 'Mıknatıs daha uzaktan çeker', values: [0, 0.35, 0.7, 1.05, 1.4, 1.75], costs: [160, 500, 1100, 2200, 4200] },
  { id: 'flakes', icon: '❄️', name: 'Kar Çarpanı', desc: 'Koşu sonu daha çok kar tanesi', values: [1, 1.1, 1.2, 1.3, 1.4, 1.5], costs: [200, 600, 1300, 2600, 5000] },
  { id: 'xp', icon: '⭐', name: 'XP Çarpanı', desc: 'Koşular daha çok XP verir', values: [1, 1.1, 1.2, 1.3, 1.4, 1.5], costs: [200, 600, 1300, 2600, 5000] },
  { id: 'chest', icon: '🎁', name: 'Sandık Şansı', desc: 'Koşu sonunda sandık düşme şansı', values: [0, 0.05, 0.1, 0.15, 0.2, 0.25], costs: [240, 700, 1500, 3000, 5500] },
];
const GUC_BY_ID = Object.fromEntries(GUC.map((u) => [u.id, u]));
export const POWER_BRANCHES = [
  { id: 'ball', name: 'TOP', icon: '⚪', ids: ['topSize', 'topMelt', 'topMagnet'] },
  { id: 'power', name: 'GÜÇLER', icon: '⚡', ids: UPGRADES.map((u) => u.id) },
  { id: 'gain', name: 'KAZANÇLAR', icon: '💰', ids: ['flakes', 'xp', 'chest'] },
];
const UP_ALIAS = { superjump: 'jump', super_jump: 'jump', double: 'x2', '2x': 'x2', mult: 'x2', jetpack: 'rocket' };
const upId = (k) => (UP_BY_ID[k] || GUC_BY_ID[k] ? k : UP_ALIAS[k] || null);
const UPX = (k) => UP_BY_ID[k] || GUC_BY_ID[k];

// Sled (kızak) = Subway "hoverboard": consumable one-hit shield, activated by double-tap during a run.
export const SLED_PACK = { count: 3, price: 270 };

// ---- act chests: given once, on the first clear of an act's boss level (already-owned items convert to coins) ----
export const ACT_CHEST = [
  { coins: 300, crystals: 1, boxes: 1 }, { coins: 200, trail: 'neon' }, { coins: 200, skin: 'karpuz' }, { coins: 250, skin: 'nazar' },
  { coins: 250, trail: 'gold' }, { coins: 300, skin: 'kofte' }, { coins: 300, skin: 'ice', crystals: 1 }, { coins: 350, skin: 'pamuk' },
  { coins: 400, skin: 'disko', crystals: 1 }, { coins: 600, skin: 'lav', crystals: 3, boxes: 2 },
];

// ---- REWARDS: every milestone, crown and album reward in ONE table, each paid once per id (S.paid), also retroactively (sweep).
// Trigger: at (player level) | kabus / act (crowns held) | album + pct. Pays: crystals | cos [kind, item] (`dup` 💎 if already owned) | build (a free building level).
// To re-point a level to something new AND pay the saves that are already past it, give the row a new id.
const cosRow = (id, when, name, kind, item, dup) => ({ id, ...when, name, cos: [kind, item], dup });
export const REWARDS = [
  ...[[5, 'Selam', 'emote', 'em_selam', 1], [15, 'Çift Halka', 'hop', 'hop_cift', 1], [20, 'Kar Tanesi İzi', 'trail', 'kar_tanesi_izi', 2], [30, 'Konfeti Patlaması', 'stomp', 'ezme_konfeti', 4],
    [35, 'Konfeti Çöküşü', 'death', 'olum_konfeti', 3], [45, 'Mavi Alev', 'blast', 'aura_mavi', 5], [50, 'Şimşek Zinciri', 'trail', 'simsek_zincir', 9], [60, 'Buz Yeti', 'yeti', 'yeti_buz', 5],
    [65, 'Roket', 'emote', 'em_roket', 5], [75, 'Yıldız Uçuşu', 'death', 'olum_yildiz', 7], [80, 'Altın Yağmuru', 'death', 'olum_altin', 8], [90, 'Zafer Zıplaması', 'emote', 'em_zafer', 4],
    [95, 'Elmas Tozu', 'trail', 'elmas_tozu', 19]].map(([at, ...x]) => cosRow('lv' + at, { at }, ...x)),
  ...[10, 25, 40, 55, 70, 85, 100].map((at) => ({ id: 'lv' + at, at, name: 'Bedava Köy Binası', build: 1 })),
  { id: 'k5', kabus: 5, name: 'Kristal', crystals: 8 },
  cosRow('k10', { kabus: 10 }, 'Taç', 'hat', 'hat_tac', 9),
  cosRow('k20', { kabus: 20 }, 'Ay Tozu', 'trail', 'ay_tozu', 8),
  { id: 'k30', kabus: 30, name: 'Kristal', crystals: 25 },
  cosRow('k40', { kabus: 40 }, 'Kâbus Tacı', 'skin', 'tac_kabus', 20),
  { id: 'a3', act: 3, name: 'Kristal', crystals: 10 },
  { id: 'a6', act: 6, name: 'Kristal', crystals: 20 },
  cosRow('a10', { act: 10 }, 'Perde Ustası', 'skin', 'tac_perde', 20),
  ...[1, 2, 3].flatMap((album) => [25, 50, 75, 100].map((pct) => ({ id: `al${album}_${pct}`, album, pct, crystals: 2 }))),
];
// past level 100 every 10th level is a prestige step: 3 💎 and one gold ring
const prestigeRow = (L) => ({ id: 'pr' + L, at: L, name: `Altın Halka ${(L - 100) / 10} · +3 💎`, crystals: 3 });
const rowAt = (L) => (L > 100 ? (L % 10 === 0 ? prestigeRow(L) : null) : REWARDS.find((r) => r.at === L) || null);

// ---- YETİ KÖYÜ: slot order = menus.js VB_NAME (Konak, Fırın, Kızak, Çikolata, Kayak, Hamam, Postane, Gözlemevi). Each building feeds ONE thing.
const SLOT_LV = [1, 3, 6, 10, 16, 24, 34, 46];
const BUILD_COSTS = [150, 400, 900, 1800, 3500];
const HALL_TAX = [5, 14, 30, 60, 117];   // ❄️/day added by each Köy Konağı level (cost / 30); every other level adds 4
const PERK = [null, ['topSize', 0.03], null, ['topMelt', 0.02], ['topMagnet', 0.15], ['flakes', 0.02], ['chest', 0.01], ['xp', 0.02]];
const PERK_ICON = ['🏛️', '🌱', '🛷', '🧊', '🧲', '❄️', '🎁', '⭐'];
const pc = (v) => Math.round(v * 100);
const hallTax = (l) => HALL_TAX.slice(0, l).reduce((a, b) => a + b, 0);
const perkText = (i, l) => [
  `Vergi +${hallTax(l)} ❄️/gün`, `Başlangıç boyu +%${pc(l * 0.03)}`, `Günde 1 bedava kızak (en çok ${Math.min(3, l)})`, `Erime -%${pc(l * 0.02)}`,
  `Mıknatıs +${(l * 0.15).toFixed(2).replace('.', ',')} m`, `Koşu sonu kar tanesi +%${pc(l * 0.02)}`, `Sandık şansı +%${pc(l * 0.01)}`, `XP +%${pc(l * 0.02)}`,
][i];
const perkOf = (i, l) => ({ icon: PERK_ICON[i], now: l ? perkText(i, l) : 'Henüz yok', next: l < 5 ? perkText(i, l + 1) : null });

// ---- YUTTUKLARIM (album.js): the prop types that are counted; the list is also the save whitelist
export const EAT_TYPES = ('pebble bush_small penguin rabbit gift traffic_cone person skier snowman sled bench fence pine_small car car_blue snowmobile deer kiosk pine yeti boulder cabin bus lift_pylon truck pine_big hotel gondola_station water_tower rock_big '
  + 'house house_tall shop apartment clocktower barn skyscraper stadium castle ship airplane wind_turbine radio_tower ferris_wheel rocket_pad cruise_ship iceberg dam mountain_peak planet robot crate crate_gold k_police k_taxi k_firetruck k_ambulance k_tractor k_lantern k_barrel').split(' ');
const EAT = new Set(EAT_TYPES);
const eatType = (t) => (EAT.has(t) ? t : typeof t !== 'string' || !t.startsWith('k_') ? null : /^k_house/.test(t) ? 'house' : /sedan|suv|van|pickup/.test(t) ? 'car' : /delivery|truck/.test(t) ? 'truck' : /tree/.test(t) ? 'pine_small' : /snowman/.test(t) ? 'snowman' : null);
// town theme of a ÇIĞ mountain (copy of cigplan.js THEME_OF_WORLD: meta must not import the lazy plan chunk)
export const WORLD_TOWN = ['alpine', 'ski', 'harbour', 'castle', 'downtown', 'downtown', 'metro', 'colony'];
const townOf = (n) => WORLD_TOWN[Math.min(7, Math.floor((n - 1) / 5))];

// ---- KÖY DİLEKLERİ: the daily tasks are the villagers' wishes; every `at` wishes granted add one thing to the village (villagebuild DECOR, same order)
export const VILLAGE_JOYS = [[3, 'Ateş başı bankı'], [8, 'Kardan adam ailesi'], [15, 'Yarış kızakları'], [24, 'Hediye yığını'], [35, 'Penguen ailesi'],
  [48, 'Kar motoru garajı'], [64, 'Kış pazarı'], [82, 'Dönme dolap'], [105, 'Rüzgâr gülü'], [135, 'Dev Kardan Adam']].map(([at, name], i, a) => ({ at, name, crystals: i === a.length - 1 ? 5 : 2 }));

// ---- holidays (fixed-date only; moving religious holidays are intentionally not here) ----
export const HOLIDAYS = [
  { id: 'yilbasi', m: 1, d: 1, name: 'YENİ YIL', emoji: '🎆', msg: 'Mutlu yıllar! Kar dolu bir yıl olsun.', coins: 50 },
  { id: 'nisan23', m: 4, d: 23, name: '23 NİSAN', emoji: '🎈', msg: 'Ulusal Egemenlik ve Çocuk Bayramı kutlu olsun!', coins: 50 },
  { id: 'ekim29', m: 10, d: 29, name: '29 EKİM', emoji: '🎉', msg: 'Cumhuriyet Bayramı kutlu olsun!', coins: 50 },
];

// ---- easter eggs. where:'ui' ones live in menus.js; where:'world' ones must be triggered by the game via meta.egg(id) ----
export const EGGS = [
  { id: 'logo', where: 'ui', name: 'Gökkuşağı Avcısı', hint: 'PATPAT yazısı sevilmeye bayılır. Yedi kez.', how: 'Logoya 7 kez dokun' },
  { id: 'konami', where: 'ui', name: 'Hile Yok!', hint: 'Eski kafa oyuncular bilir: yukarı yukarı aşağı aşağı...', how: '↑ ↑ ↓ ↓ ← → ← → B A' },
  { id: 'sneeze', where: 'ui', name: 'Hapşuu!', hint: 'Menüdeki kartopu burnunu çok seviyor. Gıdıkla.', how: 'Menüdeki kartopuna 3 sn basılı tut' },
  { id: 'goldball', where: 'ui', name: 'Altın Dokunuş', hint: 'Kartopu hızlı hızlı dokunulmayı sever. On kez.', how: 'Menüdeki kartopuna art arda 10 kez dokun' },
  { id: 'typed', where: 'ui', name: 'Sihirli Kelime', hint: 'Klavyen varsa oyunun adını yaz.', how: 'Menüde "patpat" yaz' },
  { id: 'holiday', where: 'ui', name: 'Bayram Ruhu', hint: 'Takvimde kırmızı bir gün.', how: '1 Ocak / 23 Nisan / 29 Ekim günü oyunu aç' },
  { id: 'nasreddin', where: 'world', name: "Hoca'ya Selam", hint: 'Bir hoca eşeğine yanlış binmiş olabilir.', how: 'Nasreddin Hoca, eşeğine ters binmiş halde nadir bir yamaçta' },
  { id: 'ufo', where: 'world', name: 'Yakın Karşılaşma', hint: 'Gece gökyüzüne dikkat.', how: 'Gece temasında gökyüzünde UFO' },
  { id: 'duck', where: 'world', name: 'Vak Vak!', hint: 'Donmuş göldeki bir şey fazla sarı.', how: 'Donmuş gölde dev lastik ördek' },
  { id: 'yeti3am', where: 'world', name: 'Yeti Disko', hint: 'Gece yarısından sonra menü bile uyanık.', how: 'Saat 03:00-03:59 arası menüde Yeti dans eder' },
  { id: 'snowman', where: 'world', name: 'Kardan Adam Kankası', hint: 'Yol kenarındaki sessiz izleyiciler.', how: 'Yol kenarındaki kardan adama yaklaşınca el sallar' },
];
const EGG_BY_ID = Object.fromEntries(EGGS.map((e) => [e.id, e]));

// =================================================================================================== achievements

const DEFS = [];
const RULES = {}; // id -> { on: [events], val: (S, d, cur) => number, auto }

// ach(id, name, desc, icon, goal, reward, events, valueFn, opts)
//  valueFn(S, d, cur) -> new progress value (progress only ever moves up). Events starting with '@' are pseudo events
//  ('@derive' = recomputed from save.js / meta state on init, refresh() and a few events).
function ach(id, name, desc, icon, goal, reward, on, val, opts = {}) {
  const def = { id, name, desc, icon, goal, reward };
  if (opts.secret) { def.secret = true; def.hint = opts.hint || ''; }
  DEFS.push(def);
  RULES[id] = { on, val, auto: !!opts.auto };
}

const END = ['endless_end', 'cig_end', 'cig_endless_end'];
let sv = null; // save.js object (set by init)

// ---------------- endless ----------------
ach('first_run', 'İlk Adım', 'Herhangi bir koşuyu bitir.', '👣', 1, { coins: 25 }, END, (S) => S.st.runs);
ach('km1', 'Isınma Turu', 'Tek koşuda 1 km git.', '🏃', 1000, { coins: 50 }, ['endless_end'], (S) => S.st.bestDist);
ach('km5', 'Dağ Keçisi', 'Tek koşuda 5 km git.', '🐐', 5000, { coins: 150 }, ['endless_end'], (S) => S.st.bestDist);
ach('km10', 'Yeti Bile Yoruldu', 'Tek koşuda 10 km git.', '🏔️', 10000, { skin: 'pamuk' }, ['endless_end'], (S) => S.st.bestDist);
ach('close5', 'Nefes Nefese', "Yeti'den 5 kez kıl payı kurtul.", '😅', 5, { coins: 40 }, ['close_call'], (S) => S.st.closeCalls);
ach('close50', 'Yeti Kaçkını', "Yeti'den 50 kez kıl payı kurtul.", '👹', 50, { coins: 200, crystals: 1 }, ['close_call'], (S) => S.st.closeCalls);
ach('maxsize', 'Dev Gibi', 'Maksimum boyuta ulaş.', '🌕', 1, { coins: 100 }, ['tier_up', 'endless_end'], (S) => (S.st.maxTier >= 4 ? 1 : 0));
ach('smash100', 'Kırıp Geçiren', '100 engel parçala.', '🔨', 100, { coins: 120 }, ['smash'], (S) => S.st.smashed);
ach('explode10', 'Patlamaya Doymayan', '10 kez patla.', '💥', 10, { trail: 'pink' }, ['endless_end'], (S) => S.st.explosions);
ach('perfect25', 'Ritim Kralı', '25 kez PERFECT yap.', '🥁', 25, { coins: 100 }, ['perfect'], (S) => S.st.perfects);
ach('biomes5', 'Dünya Turu', '5 farklı dünyayı gez.', '🗺️', 5, { coins: 150 }, ['portal'], (S) => S.sets.biomes.length);
ach('powers3', 'Çeşit Çeşit', '3 farklı güçlendirme topla.', '⚡', 3, { coins: 80 }, ['powerup'], (S) => S.sets.powers.length);

// ---------------- ÇIĞ ----------------
ach('swallow1000', 'Obur', 'Toplam 1.000 şey yut.', '🍽️', 1000, { coins: 150 }, ['swallow'], (S) => S.st.swallowed);
ach('police', 'Polisi Yuttun!', 'Bir polis arabasını yut.', '🚓', 1, { coins: 100 }, ['swallow'], (S) => S.st.police);
ach('stars3x10', 'Yıldız Avcısı', '10 dağı 3 yıldızla bitir.', '⭐', 10, { trail: 'neon' }, ['@derive'], (S) => countThreeStar());
ach('flatten', 'Kasaba Yok Oldu', 'Bir kasabayı tamamen yerle bir et.', '🏘️', 1, { coins: 150, crystals: 1 }, ['cig_end'], (S) => S.st.flattened);
ach('destroy200', 'Kentsel Dönüşüm', 'Toplam 200 bina yık.', '🏢', 200, { coins: 120 }, ['destroy'], (S) => S.st.destroyed);
ach('level10', 'Dağcı', '10. dağa ulaş.', '⛰️', 10, { coins: 100 }, ['@derive'], () => (sv ? num(sv.level) : 0));
ach('milestone5', 'KIYAMET!', 'En büyük çığ eşiğine ulaş.', '🌋', 1, { coins: 100 }, ['milestone'], (S) => (S.st.maxMilestone >= 5 ? 1 : 0));
ach('tons', 'Ton Ton', 'Toplam 250.000 ton kar topla.', '⚖️', 250000, { coins: 150 }, ['cig_end', 'cig_endless_end'], (S) => Math.floor(S.st.totalTons));
ach('daily_first', 'Günün Adamı', "Günün Dağı'nı bitir.", '📅', 1, { coins: 50 }, ['cig_end'], (S) => S.st.dailyRuns);
ach('night', 'Gece Kuşu', 'Gece temalı bir dağı bitir.', '🌙', 1, { coins: 50 }, ['cig_end'], (S) => S.st.nightRuns);

// ---------------- meta / economy ----------------
ach('streak7', 'Sadık Dost', '7 gün üst üste günlük ödülü al.', '🔥', 7, { trail: 'fire' }, ['@derive', 'daily_claim'], (S, d, cur) => Math.max(cur, S.d.streak));
ach('buy5', 'Dolap Meraklısı', '5 farklı topa sahip ol.', '👕', 5, { coins: 200 }, ['@derive'], () => ownedSkinCount());
ach('kofte', 'Köfteci', 'Köfte topuna sahip ol.', '🍖', 1, { coins: 50 }, ['@derive'], () => (sv && sv.isOwned('skin', 'kofte') ? 1 : 0));
ach('visual4', 'Gözlük Takan', 'Tüm görünüm modlarını dene.', '🎨', 4, { coins: 80 }, ['visual_mode'], (S) => S.sets.visual.length);
ach('fashion3', 'Moda Tutkunu', '3 farklı top seç.', '💃', 3, { coins: 40 }, ['skin_select'], (S) => S.sets.skins.length);
ach('trailx', 'İz Bırakan', 'Klasik dışı bir kar izi seç.', '✨', 1, { coins: 40 }, ['trail_select'], (S) => S.sets.trails.length);
ach('hoard', 'Kış Hazırlığı', 'Aynı anda 5.000 ❄️ biriktir.', '🐿️', 5000, { coins: 200, crystals: 1 }, ['@derive'], (S, d, cur) => Math.max(cur, sv ? num(sv.coins) : 0));
ach('share', 'Sesini Duyur', 'Sonucunu paylaş.', '📣', 1, { coins: 50 }, ['share'], (S) => S.st.shares);
ach('missions3', 'Görev Adamı', '3 görev seti tamamla.', '🎯', 3, { coins: 150, crystals: 1 }, ['@derive'], (S) => S.m.n);
ach('mult10', 'Çarpan Ustası', 'Kalıcı skor çarpanını x10 yap.', '✖️', 10, { coins: 300, crystals: 2 }, ['@derive'], (S) => S.m.mult);
ach('hunt1', 'Kelime Avcısı', 'Günün kelimesinin harflerini bir günde topla.', '🔤', 1, { coins: 150 }, ['@derive'], (S) => S.st.huntsDone);

// ---------------- GÖREVLER (challenges): mode-spread goals. The 8 marked "özel" unlock an exclusive skin/trail that is never
// sold or rolled; the others pay ❄️ / 💎. The skins.js items point at these ids with unlock: { challenge: id }.
ach('ch_rush3k', 'Uzun Koşu', "Yeti Rush'ta 3.000 m koş.", '🏃', 3000, { coins: 150 }, ['endless_end'], (S) => S.st.bestDist);
ach('ch_kombo8', 'Kombo Ustası', 'Art arda 8 yaratık ez (KOMBO x8). [özel]', '🔥', 8, { skin: 'kombo_top' }, ['stomp'], (S, d, cur) => Math.max(cur, num(d.combo)));
// RUSH LİGLERİ (src/runner/ladder.js tiers by best score) and the record streak: the item is granted when the run's score / streak reaches it (flakes per step are paid by progress.js)
ach('lg_kp', 'Kartopu Ligi', 'Yeti Rush: Kartopu ligine çık (1.500 puan). [özel]', '⚪', 1, { trail: 'lg_kp' }, ['endless_end'], (S, d, cur) => Math.max(cur, tierOf(num(d.score)) >= 4 ? 1 : 0), { auto: true });
ach('lg_buz', 'Buz Ligi', 'Yeti Rush: Buz ligine çık (4.500 puan). [özel]', '🧊', 1, { skin: 'lg_buz' }, ['endless_end'], (S, d, cur) => Math.max(cur, tierOf(num(d.score)) >= 7 ? 1 : 0), { auto: true });
ach('lg_cig', 'Çığ Ligi', 'Yeti Rush: Çığ ligine çık (13.000 puan). [özel]', '🌨️', 1, { skin: 'lg_cig' }, ['endless_end'], (S, d, cur) => Math.max(cur, tierOf(num(d.score)) >= 10 ? 1 : 0), { auto: true });
ach('lg_avci', 'Yeti Avcısı Ligi', 'Yeti Rush: Yeti Avcısı ligine çık (35.000 puan). [özel]', '🦣', 1, { skin: 'lg_avci' }, ['endless_end'], (S, d, cur) => Math.max(cur, tierOf(num(d.score)) >= 13 ? 1 : 0), { auto: true });
ach('lg_efsane', 'Efsane Lig', 'Yeti Rush: Efsane ligine çık (100.000 puan). [özel]', '👑', 1, { skin: 'lg_efsane' }, ['endless_end'], (S, d, cur) => Math.max(cur, tierOf(num(d.score)) >= 16 ? 1 : 0), { auto: true });
ach('lg_anka', 'Anka Ligi', 'Yeti Rush: Efsane liginin zirvesine çık (250.000 puan). [özel]', '🔥', 1, { skin: 'myth_anka' }, ['endless_end'], (S, d, cur) => Math.max(cur, tierOf(num(d.score)) >= 18 ? 1 : 0), { auto: true });
ach('rs_3', 'Rekor Serisi 3', 'Yeti Rush: 3 ayrı günde rekor kır. [özel]', '👻', 3, { skin: 'fx_hayalet' }, ['endless_end'], (S, d, cur) => Math.max(cur, S.st.recDays), { auto: true });
ach('rs_14', 'Rekor Serisi 14', 'Yeti Rush: 14 ayrı günde rekor kır. [özel]', '👑', 14, { skin: 'myth_kral' }, ['endless_end'], (S, d, cur) => Math.max(cur, S.st.recDays), { auto: true });
ach('rs_5', 'Rekor Serisi 5', 'Yeti Rush: 5 ayrı günde rekor kır. [özel]', '🔥', 5, { trail: 'rs_iz' }, ['endless_end'], (S, d, cur) => Math.max(cur, S.st.recDays), { auto: true });
ach('rs_7', 'Rekor Serisi 7', 'Yeti Rush: 7 ayrı günde rekor kır. [özel]', '☄️', 7, { skin: 'rs_ates' }, ['endless_end'], (S, d, cur) => Math.max(cur, S.st.recDays), { auto: true });
ach('ch_stomp100', 'Yaratık Avcısı', 'Toplam 100 yaratık ez.', '🦶', 100, { crystals: 1 }, ['stomp'], (S) => S.st.stomps);
ach('ch_buff25', 'Kart Koleksiyoneri', '25 buff kartı topla. [özel]', '🃏', 25, { trail: 'kart_izi' }, ['buff'], (S) => S.st.buffCards);
ach('ch_power30', 'Güçlendirici', '30 güçlendirme topla.', '⚡', 30, { coins: 250 }, ['powerup'], (S) => S.st.powerups);
ach('ch_destroy1000', 'Yıkım Uzmanı', 'Toplam 1.000 bina yık.', '🏗️', 1000, { crystals: 2 }, ['destroy'], (S) => S.st.destroyed);
ach('ch_level25', 'Zirve Tırmanıcısı', '25. dağa ulaş.', '🧗', 25, { coins: 300, crystals: 1 }, ['@derive'], () => (sv ? num(sv.level) : 0));
ach('ch_daily10', 'Günün Yolcusu', "Günün Dağı'nı 10 kez bitir. [özel]", '🗓️', 10, { skin: 'gunluk_kar' }, ['cig_end'], (S) => S.st.dailyRuns);
ach('ch_night5', 'Gece Yolcusu', '5 gece temalı dağı bitir. [özel]', '🌃', 5, { skin: 'gece_topu' }, ['cig_end'], (S) => S.st.nightRuns);
ach('ch_fever10', 'Çılgın Kar', 'Toplam 10 ÇIĞ ÇILGINLIĞI yaşa. [özel]', '🌪️', 10, { trail: 'firtina_izi' }, ['fever'], (S) => S.st.fevers);
ach('ch_play7', 'Her Gün Kar', '7 gün üst üste oyna. [özel]', '📆', 7, { trail: 'seri_izi' }, ['session'], (S) => S.ps.streak);
ach('ch_arena1000', 'Dev Kartopu', 'Arenada 1.000 kütleye ulaş. [özel]', '⚪', 1000, { skin: 'arena_kral' }, ['arena_end'], (S, d, cur) => Math.max(cur, Math.floor(num(d.mass))));
ach('ch_arenaLead', 'Zirvedeki Top', 'Arenada liderliği ele geçir. [özel]', '👑', 1, { skin: 'tac_top' }, ['arena_end'], (S, d, cur) => Math.max(cur, d.rank === 1 ? 1 : 0));
ach('ch_podium3', 'Kürsü Kralı', "Arena maçında 3 kez ilk 3'e gir. [özel]", '🥇', 3, { skin: 'fx_karadelik' }, ['arena_end', 'arena_bounty'], (S, d, cur) => (d.bounty || (d.fin >= 1 && d.fin <= 3) ? cur + 1 : cur), { auto: true }); // arena_bounty: a finished KRAL AVI is one tick too
ach('ch_streak5', 'Yutuş Fırtınası', "Arenada 5'li yutma serisi yap.", '🌀', 5, { coins: 200 }, ['arena_end'], (S, d, cur) => Math.max(cur, num(d.streak)));
ach('ch_feed20', 'Diken Besleyici', '20 buz dikeni besle.', '🧊', 20, { crystals: 1 }, ['arena_feed'], (S) => S.st.arenaFeeds);

// ---------------- campaign (state lives in S.c; all derived) ----------------
const ACT_NAMES = ['Buzları Kırdın', 'Orman Kurdu', 'Çimen Kralı', 'Peri Bacası Ustası', 'Kasaba Fatihi', 'Çöl Yolcusu', 'Buz Kralı', 'Şeker Krizi', 'Neon Işığı', 'Yanardağ Fatihi'];
const TR_SUFFIX = ['i', 'yi', 'ü', 'ü', 'i', 'yı', 'yi', 'i', 'u', 'u'];
for (let a = 1; a <= 10; a++) {
  ach('act_' + a, ACT_NAMES[a - 1], "Act " + a + "'" + TR_SUFFIX[a - 1] + ' bitir: ' + ACTS[a - 1].name + '.', ACTS[a - 1].icon, 1, { coins: 50 + 25 * a }, ['@derive'], (S) => (S.c.stars[a * LEVELS_PER_ACT] > 0 ? 1 : 0));
}
ach('stars30', 'Yıldız Tozu', 'Macerada toplam 30 yıldız topla.', '🌟', 30, { coins: 100 }, ['@derive'], (S) => campStars(S));
ach('stars100', 'Yıldız Yağmuru', 'Macerada toplam 100 yıldız topla.', '💫', 100, { coins: 250, crystals: 1 }, ['@derive'], (S) => campStars(S));
ach('stars300', 'Takımyıldız', 'Macerada 300 yıldızın hepsini topla.', '🌌', 300, { coins: 1000, crystals: 5 }, ['@derive'], (S) => campStars(S));
ach('camp_all', 'Efsane', 'Macerada 100 bölümü de bitir.', '👑', CAMPAIGN_SIZE, { coins: 500, crystals: 3 }, ['@derive'], (S) => campCleared(S));
ach('act_perfect', 'Kusursuz Act', "Bir act'in 10 bölümünü de 3 yıldızla bitir.", '💎', 1, { coins: 300, crystals: 1 }, ['@derive'], (S) => (S.c.perfect.some(Boolean) ? 1 : 0));

// ---------------- secrets (easter eggs; unlocked through meta.egg(id), auto-claimed) ----------------
function eggAch(id, name, desc, icon, reward) {
  const e = EGG_BY_ID[id];
  ach(`egg_${id}`, name, desc, icon, 1, reward, ['@egg'], (S) => (S.eggs[id] ? 1 : 0), { secret: true, hint: e.hint, auto: true });
}
eggAch('logo', 'Gökkuşağı Avcısı', 'PATPAT logosuna 7 kez dokundun!', '🌈', { trail: 'rainbow' });
eggAch('konami', 'Hile Yok!', 'Efsanevi kodu girdin. Ama hile yok!', '🎮', { coins: 100 });
eggAch('sneeze', 'Hapşuu!', 'Kartopunu 3 saniye gıdıkladın.', '🤧', { coins: 60 });
eggAch('goldball', 'Altın Dokunuş', 'Kartopuna on kez dokundun, altına döndü!', '🥇', { coins: 80 });
eggAch('typed', 'Sihirli Kelime', "Klavyede 'patpat' yazdın.", '⌨️', { coins: 60 });
eggAch('holiday', 'Bayram Ruhu', 'Milli bir bayramda oyunu açtın.', '🎊', { coins: 100 });
eggAch('nasreddin', "Hoca'ya Selam", "Nasreddin Hoca'yı eşeğine ters binerken gördün.", '🐴', { coins: 150 });
eggAch('ufo', 'Yakın Karşılaşma', 'Gece gökyüzünde bir UFO gördün.', '🛸', { coins: 150, crystals: 1 });
eggAch('duck', 'Vak Vak!', 'Donmuş gölde dev lastik ördek buldun.', '🦆', { coins: 150 });
eggAch('yeti3am', 'Yeti Disko', "Gece 3'te Yeti'nin dans ettiğini yakaladın.", '🕺', { coins: 150, crystals: 1 });
eggAch('snowman', 'Kardan Adam Kankası', 'Yol kenarındaki kardan adam sana el salladı.', '⛄', { coins: 100 });
ach('egg_all', 'Tavşan Deliği', 'En az 9 sır buldun!', '🐇', 9, { skin: 'altin' }, ['@egg'], (S) => Object.keys(S.eggs).length, { secret: true, hint: '9 sır bul.', auto: true });

export const ACHIEVEMENTS = DEFS;
const DEF_BY_ID = Object.fromEntries(DEFS.map((d) => [d.id, d]));
const ACH_IDS = DEFS.map((d) => d.id);

const BY_EVENT = {};
for (const id of ACH_IDS) for (const ev of RULES[id].on) (BY_EVENT[ev] || (BY_EVENT[ev] = [])).push(id);

function campStars(S) {
  let n = 0;
  for (const k in S.c.stars) if (+k <= CAMPAIGN_SIZE) n += S.c.stars[k];
  return n;
}
// YILDIZ FIRTINASI: stars toward Gizli Rota = real campaign stars + storm bonus stars (kept apart so totalStars stays true)
const unlockStars = (S) => campStars(S) + (S.ss ? S.ss.extra : 0);
function stormRoll() {
  const k = dateKey();
  if (S.ss.day === k) return;
  S.ss.day = k; S.ss.got = {}; S.ss.ids = [];
  const top = Math.min(CAMPAIGN_SIZE, S.c.unlocked);
  const c = [];
  for (let i = 1; i <= top; i++) c.push(i);
  c.sort((a, b) => ((S.c.stars[a] || 0) - (S.c.stars[b] || 0)) || a - b);
  const pool = c.slice(0, Math.max(3, Math.min(c.length, 9)));
  let x = (dayNum(k) * 2654435761) >>> 0;
  const rnd = () => { x = (Math.imul(x ^ (x >>> 15), 2246822519) + 374761393) >>> 0; return x / 4294967296; };
  while (S.ss.ids.length < 3 && pool.length) S.ss.ids.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  S.ss.ids.sort((a, b) => a - b);
  markDirty();
}
function campCleared(S) {
  let n = 0;
  for (const k in S.c.stars) if (+k <= CAMPAIGN_SIZE && S.c.stars[k] > 0) n++;
  return n;
}

function countThreeStar() {
  if (!sv || typeof sv.starsFor !== 'function') return 0;
  let n = 0;
  const top = Math.min(500, Math.max(1, num(sv.level, 1)));
  for (let i = 1; i <= top; i++) if (sv.starsFor(i) >= 3) n++;
  return n;
}
function ownedSkinCount() {
  if (!sv) return 0;
  let n = 0;
  for (const s of SKINS) if (s.id !== 'classic' && sv.isOwned('skin', s.id)) n++;
  return n;
}

// =================================================================================================== missions

const fmtN = (n) => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, getLang() === 'en' ? ',' : '.');
const inc = (d, v) => v + 1;
const best = (f) => (d, v) => Math.max(v, num(f(d)));

// modes: 'endless' | 'cig' | 'any'. scope 'run' = value resets at run_start, 'sum' = accumulates until the set is replaced.
// `on` maps event -> (data, value) => newValue. Missions also look at the *_end event so they work even when the
// game sends no live events (run_progress is optional).
// `legacy: true` = still understood (saved missions keep working) but never offered again.
// Live counters (RT) are reconciled with the *_end payload, so a mission works whether the game sends live events or only totals.
const TIER_NAMES = ['', 'Kartopu', 'Çığ', 'Mega Çığ', 'Felaket', 'Kıyamet'];
const tierFromName = (n) => {
  const t = String(n || '').toLocaleLowerCase('tr-TR');
  if (t.includes('kıyamet') || t.includes('kiyamet')) return 5;
  if (t.includes('felaket')) return 4;
  if (t.includes('mega')) return 3;
  if (t.includes('çığ') || t.includes('cig')) return 2;
  return t ? 1 : 0;
};
export const MISSION_TPL = [
  { id: 'coins', group: 'coin', modes: 'endless', scope: 'run', icon: '❄️', goals: [100, 200, 350, 500, 800, 1200], text: (g) => `Bir koşuda ${fmtN(g)} kar tanesi topla`,
    on: { run_progress: best((d) => d.coins), endless_end: best((d) => d.coins) } },
  { id: 'dist', group: 'dist', modes: 'endless', scope: 'run', icon: '📏', goals: [500, 1000, 1500, 2500, 4000, 6000], text: (g) => `Bir koşuda ${fmtN(g)} m koş`,
    on: { run_progress: best((d) => d.distance), endless_end: best((d) => d.distance) } },
  { id: 'stomp', group: 'stomp', modes: 'endless', scope: 'run', icon: '🦶', goals: [3, 5, 8, 12, 18, 25], text: (g) => `Bir koşuda ${g} yaratık ez`,
    on: { stomp: inc, endless_end: best((d) => d.stomps) } },
  { id: 'turn', group: 'turn', modes: 'endless', scope: 'sum', icon: '↪️', goals: [3, 5, 8, 12, 20, 30], text: (g) => `${g} kavşakta dön`,
    on: { turn: inc, endless_end: (d, v) => v + Math.max(0, nz(d.turns) - RT.turns) } },
  { id: 'buffs', group: 'buffs', modes: 'endless', scope: 'sum', icon: '🃏', goals: [2, 3, 5, 8, 12, 18], text: (g) => `${g} buff kartı topla`,
    on: { buff: inc, endless_end: (d, v) => v + Math.max(0, nz(d.buffs) - RT.buffs) } },
  { id: 'jump', group: 'jump', modes: 'endless', scope: 'sum', icon: '🦘', goals: [5, 15, 30, 50, 80, 120], text: (g) => `${g} kez zıpla`, on: { jump: inc } },
  // the first run's mission 1 (no later set offers it: legacy): perfect bunny hops, counted by the runner ('hop' event)
  { id: 'hop', legacy: true, group: 'jump', modes: 'endless', scope: 'sum', icon: '🐇', goals: [3, 5, 8, 12, 18, 25], text: (g) => `${g} tavşan zıplaması yap`, on: { hop: inc } },
  { id: 'close', group: 'close', modes: 'endless', scope: 'sum', icon: '😅', goals: [1, 2, 3, 5, 8, 12], text: (g) => `Yeti'den ${g} kez kıl payı kaç`, on: { close_call: inc } },
  { id: 'smash', group: 'smash', modes: 'endless', scope: 'sum', icon: '🔨', goals: [10, 20, 35, 60, 100, 150], text: (g) => `${g} engel kır`, on: { smash: inc } },
  { id: 'power', group: 'power', modes: 'endless', scope: 'sum', icon: '⚡', goals: [1, 3, 4, 6, 8, 10], text: (g) => `${g} güçlendirme topla`, on: { powerup: inc } },
  { id: 'maxsize', group: 'size', modes: 'endless', scope: 'sum', icon: '🌕', goals: [1, 1, 2, 3, 4, 5], text: (g) => (g === 1 ? 'Maksimum boyuta ulaş' : `Maksimum boyuta ${g} kez ulaş`),
    on: { tier_up: (d, v) => (num(d.tier) >= 4 ? v + 1 : v) } },
  { id: 'runs', group: 'runs', modes: 'any', scope: 'sum', icon: '🔁', goals: [1, 2, 3, 3, 4, 5], text: (g) => (g === 1 ? 'Bir koşu tamamla' : `${g} koşu tamamla`), on: { endless_end: inc, cig_end: inc, cig_endless_end: inc } },
  // ---- ÇIĞ SONSUZ ----
  { id: 'cigtier', group: 'cigtier', modes: 'cig', scope: 'run', icon: '🌋', goals: [2, 3, 3, 4, 4, 5], text: (g) => `ÇIĞ'da ${TIER_NAMES[Math.max(2, Math.min(5, g))]} bölgesine ulaş`,
    on: { cig_tier: best((d) => (Number.isFinite(d.tier) ? d.tier : tierFromName(d.name))), cig_endless_end: best((d) => (Number.isFinite(d.tier) ? d.tier : tierFromName(d.tierName))) } },
  { id: 'cigtons', group: 'cigtons', modes: 'cig', scope: 'run', icon: '⚖️', goals: [300, 1000, 3000, 8000, 20000, 50000], text: (g) => `ÇIĞ'da bir koşuda ${fmtN(g)} ton topla`,
    on: { cig_endless_end: best((d) => d.tons), cig_progress: best((d) => d.tons) } },
  { id: 'cigdist', group: 'cigdist', modes: 'cig', scope: 'run', icon: '⛰️', goals: [400, 700, 1000, 1500, 2200, 3000], text: (g) => `ÇIĞ'da bir koşuda ${fmtN(g)} m kay`,
    on: { cig_endless_end: best((d) => d.dist), cig_progress: best((d) => d.dist) } },
  { id: 'swallow', group: 'swallow', modes: 'cig', scope: 'sum', icon: '🍽️', goals: [100, 200, 400, 700, 1000, 1500], text: (g) => `Çığ modunda ${fmtN(g)} şey yut`, on: { swallow: inc } },
  // ---- legacy (finite ÇIĞ levels, rhythm, portals): old saves keep them, no new set offers them ----
  { id: 'perfect', legacy: true, group: 'perfect', modes: 'endless', scope: 'sum', icon: '🥁', goals: [3, 6, 10, 15, 25, 40], text: (g) => `${g} kez PERFECT yap`, on: { perfect: inc } },
  { id: 'portal', legacy: true, group: 'portal', modes: 'endless', scope: 'sum', icon: '🌀', goals: [1, 1, 2, 2, 3, 4], text: (g) => (g === 1 ? 'Bir portaldan geç' : `${g} portaldan geç`), on: { portal: inc } },
  { id: 'stars', legacy: true, group: 'stars', modes: 'cig', scope: 'sum', icon: '⭐', goals: [1, 2, 2, 3, 3, 3], text: (g) => `Çığ modunda bir dağı ${g} yıldızla bitir`,
    on: { cig_end: best((d) => d.stars) } },
  { id: 'destroy', legacy: true, group: 'destroy', modes: 'cig', scope: 'sum', icon: '🏢', goals: [5, 10, 20, 40, 70, 100], text: (g) => `Kasabada ${g} bina yık`, on: { destroy: (d, v) => v + (num(d.n) || 1) } },
];
const TPL_BY_ID = Object.fromEntries(MISSION_TPL.map((t) => [t.id, t]));
// Runtime-only live counters for the current run (reconciled with the *_end payloads) + the notice queue (never saved).
const RT = { turns: 0, stomps: 0, buffs: 0, doneRun: [], finished: null, notices: [], lastCigEnd: -1e9, lastStomp: -1e9, bonus: { coins: 0, chest: 0, xp: 0 }, gx: 0, chain: 0 };
const MISSION_EVENTS = new Set();
for (const t of MISSION_TPL) for (const ev of Object.keys(t.on)) MISSION_EVENTS.add(ev);

// =================================================================================================== state

const STAT_KEYS = [
  'runs', 'endlessRuns', 'cigRuns', 'bestDist', 'totalDist', 'bestScore', 'swallowed', 'police', 'destroyed', 'smashed', 'crashes', 'explosions',
  'closeCalls', 'perfects', 'portals', 'powerups', 'tierUps', 'maxTier', 'maxMilestone', 'totalTons', 'shares', 'sessions', 'jumps', 'nightRuns',
  'dailyRuns', 'flattened', 'boxesOpened', 'lettersFound', 'huntsDone', 'sledsUsed', 'upgrades', 'crystalsEarned', 'stomps',
  'buffCards', 'fevers', 'arenaRuns', 'arenaFeeds', 'recDays', 'recLast',
];
const SET_KEYS = ['biomes', 'visual', 'skins', 'powers', 'trails', 'cards', 'chaps'];
export const POSTCARDS = 18;   // one per Rush biome: meta.track('biome_seen', { id }) -> meta.cards()

function fresh() {
  const st = {};
  for (const k of STAT_KEYS) st[k] = 0;
  const sets = {};
  for (const k of SET_KEYS) sets[k] = [];
  return {
    v: 1, born: 0, xp: 0, cr: 0, boxes: 0, sleds: 0,
    village: { levels: [0, 0, 0, 0, 0, 0, 0, 0], trophies: {}, last: '', sled: '', wish: 0 },
    paid: {}, eat: {}, town: {}, uv: 2,
    mastery: { kabus: {}, acts: {} },
    st, sets, a: {}, eggs: {}, hol: {}, sp: {}, po: { day: '', open: 0 }, du: { day: '', n: 0 },
    d: { last: '', streak: 0, pos: 0, total: 0 },
    u: { magnet: 0, x2: 0, jump: 0, rocket: 0, topSize: 0, topMelt: 0, topMagnet: 0, flakes: 0, xp: 0, chest: 0 },
    lp: 1, sh: {}, shT: {}, ug: {}, // lp = highest player level whose level-up reward was claimed; sh = shards per KARAKTER; shT = towns that paid a shard; ug = unlocks kept from the run-count era
    m: { n: 0, mult: 1, cur: [], awarded: false, skipDay: '' },
    h: { day: '', found: new Array(HUNT_LEN).fill(0), done: false, last: '', streak: 0 },
    g: { day: '', n: 0 },
    ss: { day: '', ids: [], got: {}, extra: 0 },
    ps: { last: '', streak: 0 }, // consecutive local days with at least one session (GÖREVLER: "7 gün üst üste oyna")
    recent: [],
    c: { stars: {}, b: {}, g: {}, unlocked: 1, seen: {}, chest: new Array(10).fill(0), perfect: new Array(10).fill(0) },
    fs: { d: {}, p: [] },
    mode: 'camp',
  };
}

// ---- ILK ADIMLAR: one-time onboarding rewards on the 1st/2nd/3rd/5th completed run (any mode) ----
const FS_RUNS = [1, 2, 3, 5];
const FS_REWARDS = { 1: { starter: true }, 2: { coins: 150 }, 3: { crystals: 1, coins: 100 }, 5: { coins: 300 } };

function sanitize(p) {
  const s = fresh();
  if (!isObj(p)) return s;
  s.born = nz(p.born);
  s.xp = Math.min(Number.MAX_SAFE_INTEGER, Math.floor(nz(p.xp)));
  s.cr = Math.floor(nz(p.cr));
  s.boxes = Math.floor(nz(p.boxes));
  s.sleds = Math.min(99, Math.floor(nz(p.sleds)));
  if (isObj(p.st)) for (const k of STAT_KEYS) s.st[k] = nz(p.st[k]);
  if (isObj(p.sets)) for (const k of SET_KEYS) if (Array.isArray(p.sets[k])) s.sets[k] = p.sets[k].filter((x) => typeof x === 'string' && x.length < 40).slice(0, 64);
  if (isObj(p.a)) {
    for (const id of ACH_IDS) {
      const e = p.a[id];
      if (isObj(e)) s.a[id] = { v: Math.min(nz(e.v), DEF_BY_ID[id].goal), d: nz(e.d), c: e.c ? 1 : 0 };
    }
  }
  if (isObj(p.sp)) for (const k of Object.keys(p.sp)) if (k.length < 24 && p.sp[k]) s.sp[k] = nz(p.sp[k]) || 1;
  if (isObj(p.po)) { s.po.day = typeof p.po.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.po.day) ? p.po.day : ''; s.po.open = p.po.open ? 1 : 0; }
  if (isObj(p.eggs)) for (const e of EGGS) if (p.eggs[e.id]) s.eggs[e.id] = num(p.eggs[e.id], 1) || 1;
  if (isObj(p.hol)) for (const k of Object.keys(p.hol)) if (p.hol[k] && /^\d{4}-[a-z0-9]+$/.test(k)) s.hol[k] = 1;
  if (isObj(p.d)) {
    s.d.last = typeof p.d.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.d.last) ? p.d.last : '';
    s.d.streak = Math.floor(nz(p.d.streak));
    s.d.pos = Math.min(7, Math.floor(nz(p.d.pos)));
    s.d.total = Math.floor(nz(p.d.total));
  }
  if (isObj(p.u)) for (const k of Object.keys(s.u)) s.u[k] = Math.min(MAX_UP, Math.floor(nz(p.u[k])));
  // level rewards: a save from before them starts "paid up" (no retro handout); shards / unlock migration
  s.lp = Number.isFinite(p.lp) ? Math.max(1, Math.floor(p.lp)) : levelFor(s.xp);
  if (isObj(p.sh)) for (const id of Object.keys(ABILITIES)) { const n = Math.min(999, Math.floor(nz(p.sh[id]))); if (n) s.sh[id] = n; }
  if (isObj(p.shT)) for (const k of Object.keys(p.shT)) if (/^\d{1,3}$/.test(k) && p.shT[k]) s.shT[k] = 1;
  if (isObj(p.ug)) { for (const k of Object.keys(UNLOCK_LV)) if (p.ug[k]) s.ug[k] = 1; }
  else if (isObj(p.st)) for (const k of Object.keys(UNLOCK_LV)) if (isUnlocked(k === 'season' ? 'rails' : k, nz(p.st.runs))) s.ug[k] = 1; // run-count era: whatever the player already had stays open
  if (!(p.uv >= 2) && levelFor(s.xp) >= 2) s.ug.map = 1;   // MACERA moved from level 2 to 3: who had it keeps it
  if (isObj(p.paid)) for (const k of Object.keys(p.paid).slice(0, 500)) if (p.paid[k] && /^[a-z0-9_]{1,12}$/.test(k)) s.paid[k] = 1;
  if (isObj(p.eat)) for (const k of EAT_TYPES) { const n = Math.floor(nz(p.eat[k])); if (n) s.eat[k] = n; }
  if (isObj(p.town)) for (const k of WORLD_TOWN) { const e = p.town[k]; if (isObj(e)) s.town[k] = { chain: Math.min(999, Math.floor(nz(e.chain))), fin: e.fin ? 1 : 0 }; }
  if (isObj(p.m)) {
    s.m.n = Math.floor(nz(p.m.n));
    s.m.mult = Math.min(MAX_MULT, Math.max(1, Math.floor(num(p.m.mult, 1))));
    s.m.awarded = !!p.m.awarded;
    s.m.skipDay = typeof p.m.skipDay === 'string' ? p.m.skipDay : '';
    if (Array.isArray(p.m.cur)) {
      for (const m of p.m.cur.slice(0, 3)) {
        if (isObj(m) && TPL_BY_ID[m.id] && num(m.g) > 0) s.m.cur.push({ id: m.id, g: Math.floor(num(m.g)), v: nz(m.v), d: m.d ? 1 : 0 });
      }
      if (s.m.cur.length !== 3) s.m.cur = [];
    }
  }
  if (isObj(p.g)) {
    s.g.day = typeof p.g.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.g.day) ? p.g.day : '';
    s.g.n = Math.floor(nz(p.g.n));
  }
  if (isObj(p.fs)) {
    if (isObj(p.fs.d)) for (const k of Object.keys(p.fs.d)) if (/^\d{1,2}$/.test(k) && p.fs.d[k]) s.fs.d[k] = 1;
    if (Array.isArray(p.fs.p)) s.fs.p = p.fs.p.filter((x) => typeof x === 'string' && x.length < 80).slice(0, 8);
  } else if (s.st.runs >= 5) {
    for (const n of FS_RUNS) s.fs.d[n] = 1; // veteran save from before ILK ADIMLAR: no retro handout
  }
  if (isObj(p.ss)) {
    s.ss.day = typeof p.ss.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.ss.day) ? p.ss.day : '';
    if (Array.isArray(p.ss.ids)) s.ss.ids = p.ss.ids.map((x) => Math.floor(num(x))).filter((x) => x >= 1 && x <= CAMPAIGN_SIZE).slice(0, 3);
    if (isObj(p.ss.got)) for (const k in p.ss.got) if (p.ss.got[k]) s.ss.got[k] = 1;
    s.ss.extra = Math.max(0, Math.min(999, Math.floor(nz(p.ss.extra))));
  }
  if (isObj(p.ps)) {
    s.ps.last = typeof p.ps.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.ps.last) ? p.ps.last : '';
    s.ps.streak = Math.floor(nz(p.ps.streak));
  }
  if (isObj(p.h)) {
    s.h.day = typeof p.h.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.h.day) ? p.h.day : '';
    s.h.last = typeof p.h.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.h.last) ? p.h.last : '';
    s.h.streak = Math.floor(nz(p.h.streak));
    s.h.done = !!p.h.done;
    if (Array.isArray(p.h.found)) for (let i = 0; i < HUNT_LEN; i++) s.h.found[i] = p.h.found[i] ? 1 : 0;
  }
  if (isObj(p.c)) {
    const C = s.c;
    if (isObj(p.c.stars)) for (let id = 1; id <= CAMPAIGN_SIZE + BONUS_COUNT; id++) { const v = Math.min(3, Math.floor(nz(p.c.stars[id]))); if (v > 0) C.stars[id] = v; }
    if (isObj(p.c.b)) {
      for (let id = 1; id <= CAMPAIGN_SIZE + BONUS_COUNT; id++) {
        const e = p.c.b[id];
        if (Array.isArray(e)) C.b[id] = [Math.min(100, Math.floor(nz(e[0]))), Math.floor(nz(e[1]))];
      }
    }
    if (isObj(p.c.g)) for (let id = 1; id <= CAMPAIGN_SIZE + BONUS_COUNT; id++) { const v = Math.floor(nz(p.c.g[id])) & 7; if (v) C.g[id] = v; }
    if (isObj(p.c.seen)) for (let id = 1; id <= CAMPAIGN_SIZE + BONUS_COUNT; id++) if (p.c.seen[id]) C.seen[id] = 1;
    for (const k of ['chest', 'perfect']) if (Array.isArray(p.c[k])) for (let i = 0; i < 10; i++) C[k][i] = p.c[k][i] ? 1 : 0;
    let hi = 0;
    for (const k in C.stars) if (+k <= CAMPAIGN_SIZE) hi = Math.max(hi, +k);
    C.unlocked = Math.max(1, Math.min(CAMPAIGN_SIZE, Math.max(Math.floor(nz(p.c.unlocked)), hi + 1)));
  }
  const V = s.village, v = p.village;
  if (Array.isArray(v?.levels)) V.levels = V.levels.map((_, i) => Math.min(5, Math.floor(nz(v.levels[i]))));
  if (/^\d{4}-\d{2}-\d{2}$/.test(v?.last)) V.last = v.last;
  V.wish = Math.floor(nz(v?.wish));
  if (/^\d{4}-\d{2}-\d{2}$/.test(p.du?.day)) s.du = { day: p.du.day, n: Math.floor(nz(p.du.n)) };
  if (/^\d{4}-\d{2}-\d{2}$/.test(v?.sled)) V.sled = v.sled;
  for (let i = 1; i <= 40; i++) {
    if (p.mastery?.kabus?.[i]) s.mastery.kabus[i] = 1;
    if (i <= 10 && (p.mastery?.acts?.[i] || s.c.perfect[i - 1])) s.mastery.acts[i] = 1;
    if (i <= 8 && (v?.trophies?.[i] || s.shT[i * 5] || wallet().cigCleared?.() >= i * 5)) V.trophies[i] = 1;
  }
  if (p.mode === 'camp' || p.mode === 'endless' || p.mode === 'cig' || p.mode === 'daily') s.mode = p.mode;
  if (Array.isArray(p.recent)) s.recent = p.recent.filter((x) => x === 'e' || x === 'c').slice(-6);
  return s;
}

let S = fresh();
let dirty = false;
let timer = null;
let quiet = false;
let listenersAdded = false;
const cbs = { unlock: [], levelup: [], mission: [], missionset: [], letter: [], hunt: [], stamp: [] };

function lsGet() {
  try { return globalThis.localStorage ? globalThis.localStorage.getItem(KEY) : null; } catch { return null; }
}
function lsSet(str) {
  if (guard.restored) return;
  try { if (globalThis.localStorage) globalThis.localStorage.setItem(KEY, str); queueBackup(); } catch { /* private mode / quota: play without saving */ }
}
function persistNow() {
  dirty = false;
  if (timer) { clearTimeout(timer); timer = null; }
  try { lsSet(JSON.stringify(S)); } catch { /* ignore */ }
}
function markDirty() {
  dirty = true;
  if (timer) return;
  timer = setTimeout(() => { timer = null; if (dirty) persistNow(); }, 900);
  if (timer && typeof timer.unref === 'function') timer.unref();
}
function pushNotice(n) {
  RT.notices.push(n);
  if (RT.notices.length > 24) RT.notices.shift();
}
function missionRow(m) {
  const t = TPL_BY_ID[m.id];
  return { id: m.id, icon: t.icon, text: t.text(m.g), value: Math.min(m.v, m.g), goal: m.g, done: !!m.d, justDone: RT.doneRun.includes(m.id) };
}
function fire(name, a, b) {
  const list = cbs[name];
  for (let i = 0; i < list.length; i++) {
    try { list[i](a, b); } catch { /* a bad listener must never break the game */ }
  }
}

// =================================================================================================== economy plumbing

const NOOP_SAVE = {
  level: 1, coins: 0, totalStars: () => 0, starsFor: () => 0, addCoins() {}, spend: () => false, isOwned: () => false, own() {}, selected: () => null, select() {},
};
const wallet = () => sv || NOOP_SAVE;
// Shop purchases pay through save.shopCharge (one-time coupon aware); plain spend only as a fallback for old/no-op saves.
const shopPay = (n) => { const w = wallet(); return typeof w.shopCharge === 'function' ? w.shopCharge(n) : w.spend(n); };

function giveItem(kind, id, out) {
  const list = kind === 'skin' ? SKINS : TRAILS;
  const it = list.find((x) => x.id === id);
  if (!it) return;
  if (wallet().isOwned(kind, id)) {
    // Already owned: pay out half its shop price instead so no reward is ever wasted.
    const c = Math.max(50, Math.round(((it.price || 300) * 0.5) / 10) * 10);
    wallet().addCoins(c);
    out.coins = (out.coins || 0) + c;
    out.converted = { kind, id };
  } else {
    wallet().own(kind, id);
    out[kind] = id;
  }
}

// Reward spec -> actually grants it. Returns what was really given: { coins, crystals, boxes, sleds, skin, trail, converted }.
function grant(r) {
  const out = {};
  if (!r) return out;
  if (r.coins) { out.coins = Math.floor(r.coins); wallet().addCoins(out.coins); }
  if (r.crystals) { S.cr += r.crystals; S.st.crystalsEarned += r.crystals; out.crystals = r.crystals; }
  if (r.boxes) { S.boxes += r.boxes; out.boxes = r.boxes; }
  if (r.sleds) { S.sleds = Math.min(99, S.sleds + r.sleds); out.sleds = r.sleds; }
  if (r.skin) giveItem('skin', r.skin, out);
  if (r.trail) giveItem('trail', r.trail, out);
  return out;
}

// =================================================================================================== XP / level

const xpAt = (L) => Math.round(XP_K * Math.pow(Math.max(0, L - 1), XP_P)); // cumulative XP needed to REACH level L
function levelFor(xp) {
  let L = Math.floor(Math.pow(Math.max(0, xp) / XP_K, 1 / XP_P)) + 1;
  while (xpAt(L + 1) <= xp) L++;
  while (L > 1 && xpAt(L) > xp) L--;
  return L;
}
function addXp(n) {
  n = Math.round(n);
  if (!(n > 0)) return;
  const before = levelFor(S.xp);
  S.xp += n; RT.gx += n;
  const after = levelFor(S.xp);
  if (after > before && !quiet) { pushNotice({ kind: 'level', level: after }); fire('levelup', after, before); }
}

// ---- GÜÇ values, run-end bonuses, level rewards, KARAKTER shards ----
// GÜÇ value + what the village adds to the same id
const upVal = (id) => {
  const u = GUC_BY_ID[id];
  if (!u) return 0;
  let v = u.values[Math.min(MAX_UP, S.u[id] | 0)];
  for (let i = 1; i < PERK.length; i++) if (PERK[i]?.[0] === id) v += PERK[i][1] * S.village.levels[i];
  return Math.round(v * 1000) / 1000;
};
// pays one REWARDS row if it was never paid; returns what it gave or null
function pay(r) {
  if (S.paid[r.id]) return null;
  S.paid[r.id] = 1;
  const out = grant({ crystals: r.crystals });
  if (r.cos) {
    const [kind, id] = r.cos;
    if (wallet().isOwned(kind, id)) Object.assign(out, grant({ crystals: r.dup }), { converted: { kind, id } });
    else { wallet().own(kind, id); out.cos = r.cos; }
  }
  if (r.build) {   // the cheapest open plot gets a level for free
    const V = S.village, L = levelFor(S.xp);
    let at = -1;
    for (let i = 0; i < 8; i++) if (L >= SLOT_LV[i] && V.levels[i] < MAX_UP && (at < 0 || V.levels[i] < V.levels[at])) at = i;
    if (at < 0) Object.assign(out, grant({ crystals: 5 }));
    else { V.levels[at]++; out.built = at; }
  }
  return out;
}
// ---- skins that are earned by playing: their catalogue rows say how (unlock.earn); paid here, once, also to old saves ----
const lsJson = (k, d) => { try { const v = JSON.parse(globalThis.localStorage?.getItem(k)); return v ?? d; } catch { return d; } };
const EARNED = SKINS.filter((s) => s.unlock?.earn);
/** how far the player is towards an earned skin: { have, need } */
export function earnProgress(item) {
  const e = item.unlock.earn;
  let have = 0, need = e.n || 1;
  if (e.t === 'card') have = S.sets.cards.includes(e.k) ? 1 : 0;
  else if (e.t === 'level') have = levelFor(S.xp);
  else if (e.t === 'village') have = S.village.levels[e.k] | 0;
  else if (e.t === 'cig') have = Math.floor(nz(wallet().cigCleared?.()));
  else if (e.t === 'arena') have = Math.floor(nz(lsJson('patpat.agar.best', 0)));
  else if (e.t === 'act') { need = e.n * LEVELS_PER_ACT; have = campCleared(S); if (S.c.stars[need] > 0) have = need; else have = Math.min(have, need - 1); }
  else if (e.t === 'kabus') have = Object.keys(S.mastery.kabus).length;
  else if (e.t === 'lantern') have = lanterns(lanternFacts(meta, wallet())).n;
  else if (e.t === 'zones') have = lsJson('patpat.secretZones', []).length | 0;
  else if (e.t === 'eggs') have = Object.keys(S.eggs).length;
  else if (e.t === 'set') {
    const others = EARNED.filter((s) => s.set === item.set && s.id !== item.id);
    need = others.length || 1; have = others.filter((s) => wallet().isOwned('skin', s.id)).length;
  }
  return { have: Math.max(0, Math.min(have, need)), need };
}
function earnSweep(names) {
  for (const s of EARNED) {   // (a set's showpiece is the last row of its set: one pass is enough)
    if (wallet().isOwned('skin', s.id)) continue;
    // these two groups used to be open in the shop: whoever wears one keeps it
    const worn = !s.set && (wallet().selected?.('skin') === s.id || S.sets.skins.includes(s.id));
    const p = earnProgress(s);
    if (!worn && p.have < p.need) continue;
    wallet().own('skin', s.id);
    names.push(s.name);
  }
}
// every reward that is due and unpaid (claimed levels, crowns held, skins earned): the retroactive payout and the normal one are the same code
function sweep() {
  const kn = Object.keys(S.mastery.kabus).length, an = Object.keys(S.mastery.acts).length, names = [];
  const lp = Math.min(S.lp, levelFor(S.xp));   // (claimed AND really reached)
  for (const r of REWARDS) if ((r.at <= lp || r.kabus <= kn || r.act <= an) && pay(r)) names.push(r.name);
  for (let L = 110; L <= lp; L += 10) { const r = prestigeRow(L); if (pay(r)) names.push(r.name); }
  earnSweep(names);
  if (names.length) pushNotice({ kind: 'reward', names });
  return names.length;
}
// Kızak Atölyesi: one free sled a day while you hold fewer than its level (at most 3)
function freeSled() {
  const max = Math.min(3, S.village.levels[2]), day = dateKey();
  if (!max || S.village.sled === day || S.sleds >= max) return;
  S.village.sled = day;
  S.sleds++;
  markDirty();
}
const CHARS = Object.keys(ABILITIES).filter((id) => !ABILITIES[id].myth); // never award unowned mythics
const SHARD_AT = [0, 3, 8, 15, 25]; // shards needed for KARAKTER level 1..5
const charLv = (n) => { let l = 1; for (let i = 1; i < SHARD_AT.length; i++) if (n >= SHARD_AT[i]) l = i + 1; return l; };
function giveShards(id, n) {
  if (!ABILITIES[id] || !(n > 0)) return 0;
  const before = charLv(S.sh[id] | 0);
  S.sh[id] = Math.min(999, (S.sh[id] | 0) + Math.floor(n));
  pushNotice({ kind: 'shard', id, n: Math.floor(n), level: charLv(S.sh[id]), up: charLv(S.sh[id]) > before });
  return charLv(S.sh[id]);
}
const shardPick = (seed) => { // prefer a character the player owns; else any
  const own = Object.keys(ABILITIES).filter((id) => wallet().isOwned('skin', id) && charLv(S.sh[id]) < 5);
  const pool = own.length ? own : CHARS;
  return pool[seed == null ? Math.floor(rand() * pool.length) : seed % pool.length];
};
// Level-up reward for reaching level L: the five gated systems open at UNLOCK_LV (the reward screen introduces them), other levels alternate
// a character shard and ❄️; every 5th level adds a 💎.
export function levelReward(L) {
  const r = {};
  const un = Object.keys(UNLOCK_LV).find((k) => UNLOCK_LV[k] === L);
  if (un) { r.unlock = un; r.coins = 50; }
  else if (L % 2 === 1) r.shard = { id: shardPick(L), n: L > 20 ? 2 : 1 };
  else r.coins = Math.min(400, 40 + L * 8);
  if (L % 5 === 0) {
    r.crystals = 1;
    const m = rowAt(L);
    if (m) r.milestone = { type: m.build ? 'village' : L > 100 ? 'prestige' : 'wardrobe', id: m.id, name: m.name };
    if (L > 100 && m) delete r.crystals;   // (the prestige row pays its own 3)
  }
  return r;
}
// Run XP goes through the XP multiplier (GÜÇ > KAZANÇ); every run end also rolls the flake bonus and the chest chance (RT.bonus, shown by the result screen).
function runEnd(xp, d, isEndless) {
  addXp(xp * upVal('xp'));
  const b = { coins: 0, chest: 0, xp: Math.round(xp * upVal('xp')) };
  const fm = upVal('flakes');
  if (isEndless && fm > 1) { b.coins = Math.floor(nz(d.coins) * (fm - 1)); if (b.coins > 0) wallet().addCoins(b.coins); }
  const ch = upVal('chest');
  if (ch > 0 && rand() < ch) { S.boxes++; b.chest = 1; }
  RT.bonus = b;
}

// =================================================================================================== achievements engine

function ent(id) {
  return S.a[id] || (S.a[id] = { v: 0, d: 0, c: 0 });
}

function unlock(id, newly) {
  const def = DEF_BY_ID[id];
  const e = ent(id);
  e.d = now();
  e.v = def.goal;
  let info = { auto: false };
  if (RULES[id].auto) {
    const reward = claim(id);
    info = { auto: true, reward };
  }
  if (newly) newly.push(def);
  if (!quiet) { pushNotice({ kind: 'achievement', id, name: def.name, icon: def.icon, reward: info.reward || def.reward }); fire('unlock', def, info); }
}

function claim(id) {
  const def = DEF_BY_ID[id];
  const e = S.a[id];
  if (!def || !e || !e.d || e.c) return null;
  e.c = 1;
  const given = grant(def.reward);
  given.id = id;
  addXp(def.secret ? 40 : 15 + (def.reward.skin || def.reward.trail ? 20 : 0) + (def.reward.crystals ? 10 : 0));
  persistNow();
  return given;
}

function runRules(ev, d, newly) {
  const list = BY_EVENT[ev];
  if (!list) return;
  for (let i = 0; i < list.length; i++) {
    const id = list[i];
    const e = S.a[id];
    if (e && e.d) continue; // done: frozen
    const def = DEF_BY_ID[id];
    const cur = e ? e.v : 0;
    let v = RULES[id].val(S, d, cur);
    if (!(v > cur)) continue;
    if (v > def.goal) v = def.goal;
    ent(id).v = v;
    if (v >= def.goal) unlock(id, newly);
  }
}
const derive = (newly) => runRules('@derive', undefined, newly);
const DERIVE_ON = new Set(['session', 'cig_end', 'cig_endless_end', 'endless_end', 'skin_select', 'trail_select', 'daily_claim', 'visual_mode', 'share']);
const END_EVENTS = new Set(['endless_end', 'cig_end', 'cig_endless_end']);
const EARN_ON = new Set([...END_EVENTS, 'biome_seen', 'arena_end', 'secret_zone', 'levelup']);

function addSet(name, val) {
  if (typeof val !== 'string' || !val || val.length > 39) return;
  const arr = S.sets[name];
  if (arr.length < 64 && !arr.includes(val)) arr.push(val);
}

// =================================================================================================== missions engine

function pushRecent(m) {
  S.recent.push(m);
  if (S.recent.length > 6) S.recent.shift();
}

function eligible(t) {
  if (t.legacy) return false;
  if (t.modes === 'any') return true;
  const hasE = S.recent.includes('e');
  const hasC = S.recent.includes('c');
  if (t.modes === 'endless') return hasE || !hasC; // new players + endless players
  return hasC;                                      // ÇIĞ missions only once the player actually plays ÇIĞ
}

function pickMission(exclude) {
  const tier0 = Math.min(5, Math.floor(S.m.n / 3));
  let pool = MISSION_TPL.filter((t) => eligible(t) && !exclude.groups.has(t.group));
  const fresher = pool.filter((t) => !exclude.ids.has(t.id));
  if (fresher.length) pool = fresher;
  if (!pool.length) pool = MISSION_TPL.filter((t) => !t.legacy && !exclude.groups.has(t.group));
  if (!pool.length) pool = MISSION_TPL.filter((t) => !t.legacy);
  const t = pool[Math.floor(rand() * pool.length)];
  let tier = tier0 + (rand() < 0.3 ? 1 : 0) - (rand() < 0.15 ? 1 : 0);
  tier = Math.max(0, Math.min(5, tier));
  return { id: t.id, g: t.goals[tier], v: 0, d: 0 };
}

function genMissions() {
  // first set ever: things a new player already does in run 1 (cards only appear from run 3, so never a card mission here)
  if (S.m.n === 0 && !S.m.cur.length) return [{ id: 'hop', g: 3, v: 0, d: 0 }, { id: 'turn', g: 3, v: 0, d: 0 }, { id: 'stomp', g: 3, v: 0, d: 0 }];
  const prevIds = new Set(S.m.cur.map((m) => m.id));
  const groups = new Set();
  const out = [];
  for (let i = 0; i < 3; i++) {
    const m = pickMission({ ids: prevIds, groups });
    groups.add(TPL_BY_ID[m.id].group);
    out.push(m);
  }
  return out;
}

function missionsOn(ev, d) {
  if (!MISSION_EVENTS.has(ev)) return;
  const cur = S.m.cur;
  let any = false;
  for (let i = 0; i < cur.length; i++) {
    const m = cur[i];
    if (m.d) continue;
    const fn = TPL_BY_ID[m.id].on[ev];
    if (!fn) continue;
    const nv = fn(d, m.v);
    if (nv !== m.v) {
      m.v = nv;
      any = true;
      if (m.v >= m.g) {
        m.d = 1;
        if (!RT.doneRun.includes(m.id)) RT.doneRun.push(m.id);
        if (!quiet) {
          const info = { id: m.id, text: TPL_BY_ID[m.id].text(m.g), icon: TPL_BY_ID[m.id].icon, goal: m.g };
          pushNotice({ kind: 'mission', ...info });
          fire('mission', info);
        }
      }
    }
  }
  if (any) checkSet();
}

function setReward(n) {
  const r = { coins: Math.min(600, 100 + 40 * n) };
  if (n % 3 === 0) r.crystals = 1;
  if (n % 4 === 0) r.boxes = 1;
  return r;
}

// All three done -> permanent multiplier +1 + reward. The finished set stays on screen until the run ends.
function checkSet() {
  const m = S.m;
  if (m.awarded || m.cur.length !== 3 || !m.cur.every((x) => x.d)) return;
  m.awarded = true;
  m.n += 1;
  m.mult = Math.min(MAX_MULT, m.mult + 1);
  const reward = grant(setReward(m.n));
  addXp(60);
  derive(null);
  persistNow();
  if (!quiet) {
    pushNotice({ kind: 'missionset', multiplier: m.mult, reward, n: m.n });
    fire('missionset', { multiplier: m.mult, reward, n: m.n });
  }
}

function rollMissions() {
  const m = S.m;
  if (m.cur.length !== 3 || (m.awarded && m.cur.every((x) => x.d))) {
    if (m.cur.length === 3 && m.awarded) RT.finished = { rows: m.cur.map((x) => missionRow(x)), mult: m.mult, n: m.n };
    m.cur = genMissions();
    m.awarded = false;
    return;
  }
  // The player's habits changed (e.g. started with endless, now only plays ÇIĞ): swap untouched missions that no
  // longer fit for fresh ones, so nobody is stuck with a mission for a mode they don't play.
  for (let i = 0; i < 3; i++) {
    const x = m.cur[i];
    if (!x.d && x.v === 0 && !eligible(TPL_BY_ID[x.id])) {
      const groups = new Set(m.cur.filter((_, j) => j !== i).map((y) => TPL_BY_ID[y.id].group));
      m.cur[i] = pickMission({ ids: new Set(m.cur.map((y) => y.id)), groups });
    }
  }
}

function resetRunMissions() {
  for (const m of S.m.cur) if (!m.d && TPL_BY_ID[m.id].scope === 'run') m.v = 0;
}

// =================================================================================================== letter hunt

// every finished word pays flakes + a chest; the 5th day of the streak pays a lot more (gems, a bigger sum)
function huntReward(k) {
  const r = { coins: 100 + 50 * k, boxes: 1 };
  if (k === HUNT_STREAK) { r.coins = 600; r.crystals = 2; }
  return r;
}

function rollHunt(t = now()) {
  const H = S.h;
  const today = dateKey();
  // An old save (6-letter word): re-arm today's hunt with the right number of tiles.
  if (!Array.isArray(H.found) || H.found.length !== HUNT_LEN) { H.found = new Array(HUNT_LEN).fill(0); H.done = false; }
  if (H.day === today) return;
  if (H.day && dayDiff(H.day, today) < 0) return; // clock moved backwards: don't re-arm the hunt
  if (!H.last || dayDiff(H.last, today) > 1) H.streak = 0;
  H.day = today;
  H.found = new Array(HUNT_LEN).fill(0);
  H.done = false;
}

// =================================================================================================== daily rewards

function pickSpecial() {
  const w = wallet();
  const pool = (list, kind) => list.filter((s) => s.price > 0 && !s.unlock && !w.isOwned(kind, s.id)).sort((a, b) => a.price - b.price);
  const skins = pool(SKINS, 'skin');
  if (skins.length) return { skin: skins[0].id };
  const trails = pool(TRAILS, 'trail');
  if (trails.length) return { trail: trails[0].id };
  return null;
}

function fsCheck() {
  if (!S.fs) S.fs = { d: {}, p: [] };
  let any = false;
  for (const n of FS_RUNS) {
    if (S.fs.d[n] || S.st.runs < n) continue;
    S.fs.d[n] = 1;
    const spec = FS_REWARDS[n];
    let r = spec;
    if (spec.starter) { const sp = pickSpecial(); r = sp && sp.skin ? sp : { coins: 120 }; }
    const g = grant(r);
    const bits = [];
    if (g.skin) { const it = SKINS.find((x) => x.id === g.skin); bits.push('Bedava skin: ' + (it ? it.name : g.skin)); }
    if (g.coins) bits.push('+' + g.coins + ' ❄️');
    if (g.crystals) bits.push('+' + g.crystals + ' 💎');
    S.fs.p.push(n + '. koşu · ' + bits.join(' · '));
    any = true;
  }
  if (any) persistNow();
}

function dailyReward(day) {
  const base = DAILY_REWARDS[Math.max(1, Math.min(7, day | 0)) - 1];
  if (!base.special) return { ...base };
  const sp = pickSpecial();
  const r = { day: base.day, special: true, crystals: base.crystals };
  if (sp) Object.assign(r, sp);
  else r.coins = base.coins;
  return r;
}

// =================================================================================================== boxes

const BOX_TABLE = [
  { w: 30, r: { coins: 50 } }, { w: 25, r: { coins: 100 } }, { w: 14, r: { coins: 150 } }, { w: 8, r: { coins: 250 } },
  { w: 3, r: { coins: 500 }, rare: true }, { w: 10, r: { crystals: 1 } }, { w: 2, r: { crystals: 2 }, rare: true },
  { w: 6, r: { sleds: 1 } }, { w: 2, r: 'item', rare: true },
];

function rollBox() {
  let total = 0;
  for (const b of BOX_TABLE) total += b.w;
  let x = rand() * total;
  let pick = BOX_TABLE[0];
  for (const b of BOX_TABLE) { x -= b.w; if (x < 0) { pick = b; break; } }
  if (pick.r !== 'item') return { spec: pick.r, rare: !!pick.rare };
  const w = wallet();
  const pool = [
    ...SKINS.filter((s) => s.price >= 500 && !s.unlock && !w.isOwned('skin', s.id)).map((s) => ({ skin: s.id })),
    ...TRAILS.filter((s) => s.price >= 500 && !s.unlock && !w.isOwned('trail', s.id)).map((s) => ({ trail: s.id })),
  ];
  if (!pool.length) return { spec: { coins: 500 }, rare: true };
  return { spec: pool[Math.floor(rand() * pool.length)], rare: true };
}

// =================================================================================================== event handlers

function onRunStart(d) {
  RT.turns = 0; RT.stomps = 0; RT.buffs = 0; RT.doneRun.length = 0; RT.chain = 0;
  RT.bonus = { coins: 0, chest: 0, xp: 0 }; RT.gx = 0;
  resetRunMissions();
  rollMissions();
  // (after the roll: a set that was finished in an earlier run and only rolled now must not show up again on THIS run's result screen)
  RT.finished = null;
}

// ÇIĞ SONSUZ run ended: { tons, dist, tier?, tierName?, endless? }
function onCigEndlessEnd(d) {
  const st = S.st;
  st.runs++;
  st.cigRuns++;
  const tons = nz(d.tons);
  st.totalTons += tons;
  pushRecent('c');
  runEnd(15 + nz(d.dist) / 25 + Math.sqrt(tons) * 0.9, d, false);
}

function onEndlessEnd(d) {
  const st = S.st;
  st.runs++;
  st.endlessRuns++;
  const dist = nz(d.distance);
  st.bestDist = Math.max(st.bestDist, dist);
  st.totalDist += dist;
  st.bestScore = Math.max(st.bestScore, nz(d.score));
  st.maxTier = Math.max(st.maxTier, nz(d.maxTier));
  if (d.cause === 'explode') st.explosions++;
  pushRecent('e');
  runEnd(10 + dist / 10 + nz(d.coins) * 0.5 + nz(d.maxTier) * 8 + nz(d.chapterXp), d, true);
}

function onCigEnd(d) {
  const st = S.st;
  st.runs++;
  st.cigRuns++;
  const tons = nz(d.tons);
  st.totalTons += tons;
  const reached = d.reached !== false;
  if (d.daily && reached) st.dailyRuns++;
  if (reached && num(d.pct) >= 0.99) st.flattened++;
  const theme = typeof d.theme === 'string' ? d.theme : (!d.daily ? LEVEL_CYCLE[(Math.max(1, num(d.level, 1) | 0) - 1) % LEVEL_CYCLE.length] : '');
  if (theme === 'night' && reached) st.nightRuns++;
  pushRecent('c');
  runEnd(20 + nz(d.stars) * 30 + nz(d.pct) * 40 + Math.sqrt(tons) * 0.8, d, false);
  // town conquest: the first conquest of each town pays one KARAKTER shard
  const tl = Math.max(1, Math.floor(num(d.level, 1)));
  if (reached && !d.daily && d.endless !== true && !S.shT[tl]) {
    S.shT[tl] = 1;
    giveShards(shardPick(tl), 1);
    if (tl % 5 === 0) addTrophy(tl / 5);
  }
}

// ---- SEZON AVI: season tokens + 15-tier reward track (own localStorage key; a season lasts 28 days from its first launch) ----
const SEASON_KEY = 'patpat.season';
const SEASON_MS = 28 * 86400000;
const THEMES = ['Kış', 'Bahar', 'Çöl', 'Neon'];
const NEED = [6, 14, 28, 46, 67, 91, 119, 151, 186, 224, 270, 319, 371, 427, 490];
function seasonTiers(o, n) {
  const rng = makeRng(n);
  const pick = (kind, list, i) => {
    const fallback = kind === 'skin' ? 750 : 350;
    if (o.tiers?.[i]?.coins === fallback) return { coins: fallback };
    const id = o.tiers?.[i]?.[kind];
    if (id && list.some((x) => x.id === id)) return { [kind]: id };
    const pool = list.filter((x) => x.price > 0 && !x.unlock && !wallet().isOwned(kind, x.id));
    return pool.length ? { [kind]: rng.pick(pool).id } : { coins: fallback };
  };
  return [
    { coins: 60 }, { coins: 80 }, { crystals: 3 }, { boxes: 1 }, { coins: 150 },
    { crystals: 5 }, { coins: 200 }, { boxes: 1 }, { crystals: 8 }, pick('trail', TRAILS, 9),
    { coins: 300 }, { boxes: 2 }, { crystals: 12 }, { coins: 500 }, pick('skin', SKINS, 14),
  ].map((r, i) => ({ n: i + 1, need: NEED[i], ...r }));
}
let SS = null;
function seasonSave() { if (guard.restored) return; try { globalThis.localStorage.setItem(SEASON_KEY, JSON.stringify(SS)); queueBackup(); } catch { /* ignore */ } }
function seasonCur() {
  const t = now();
  if (SS && t < SS.end) return SS;
  let o = SS;
  if (!o) try { o = JSON.parse(globalThis.localStorage.getItem(SEASON_KEY)); } catch { /* fresh season */ }
  let n = Number(/^\w+-(\d{1,8})$/.exec(o?.id)?.[1]) || 1;
  if (!isObj(o) || typeof o.id !== 'string' || !o.id || t >= num(o.end)) {
    if (o?.id) n++;
    o = { id: ['kis', 'bahar', 'col', 'neon'][(n - 1) % 4] + '-' + n, start: t, end: t + SEASON_MS };
  }
  for (const k of ['tok', 'last', 'run']) o[k] = Math.floor(nz(o[k]));
  o.claimed = Array.isArray(o.claimed) ? [...new Set(o.claimed.filter((x) => NEED[x - 1] && Number.isInteger(x)))] : [];
  o.name = THEMES[(n - 1) % 4];
  o.tiers = seasonTiers(o, n);
  SS = o;
  seasonSave();
  return o;
}

export function awardSeasonRun({ mode, stars, place } = {}) {
  const o = seasonCur();
  let n = 0;
  if (['cig', 'adventure', 'camp'].includes(mode)) n = Math.min(3, Math.floor(nz(stars))) * 2;
  else if (mode === 'arena' && Number.isInteger(place) && place > 0) n = place === 1 ? 6 : place <= 3 ? 4 : 1;
  else if (mode === 'rush' || mode === 'endless') {
    // Rush scarves are credited live by 'season_token'; paying `scarves` here would double them after 'season_run_end'.
    n = o.run;
    o.run = 0;
    o.tok -= n;
  } else return 0;
  o.tok += n;
  o.last = n;
  seasonSave();
  return n;
}

function seasonTrack(ev, d) {
  const o = seasonCur();
  const n = Math.max(0, Math.floor(num(d.n)));
  if (ev === 'season_token') { o.tok += n || 1; o.run = (o.run || 0) + (n || 1); } else { o.last = n || o.run || 0; o.run = 0; }
  seasonSave();
}

// Counts a local calendar day with at least one session; a gap of more than one day starts the streak over.
function playDay() {
  const P = S.ps, k = dateKey();
  if (P.last === k) return;
  P.streak = P.last && dayDiff(P.last, k) === 1 ? P.streak + 1 : 1;
  P.last = k;
  markDirty();
}

function countEaten(type) { const k = eatType(type); if (k) S.eat[k] = (S.eat[k] || 0) + 1; }

// DÜELLO: flakes for taking part, a little more for winning, at most DUEL_CAP duels a day (two friends cannot farm it)
export const DUEL_PAY = 40, DUEL_WIN = 20, DUEL_CAP = 3;
function duelPay(d) {
  const day = dateKey();
  if (S.du.day !== day) S.du = { day, n: 0 };
  if (S.du.n >= DUEL_CAP) return;
  S.du.n++;
  const coins = DUEL_PAY + (d.win ? DUEL_WIN : 0);
  wallet().addCoins(coins);
  pushNotice({ kind: 'reward', names: [`Düello +${coins} ❄️`] });
  persistNow();
}

function handle(ev, d, newly) {
  const st = S.st;
  // The same ÇIĞ SONSUZ run may be reported twice (save.recordCigEndless hook + a direct 'cig_end'): count it once.
  if (ev === 'cig_endless_end' || (ev === 'cig_end' && d.endless)) {
    const t = now();
    if (t - RT.lastCigEnd < 2500) return;
    RT.lastCigEnd = t;
    ev = 'cig_endless_end';
  }
  switch (ev) {
    case 'session': st.sessions++; rollHunt(); rollMissions(); playDay(); freeSled(); break;
    case 'run_start': onRunStart(d); break;
    case 'run_progress': break;
    case 'cig_progress': break;
    case 'cig_tier': break;
    case 'cig_endless_end': onCigEndlessEnd(d); break;
    case 'turn': RT.turns++; break;
    case 'stomp': {
      // Both the runner and ui.stompCombo report a stomp: two reports within 120 ms are one stomp (a real bounce takes longer).
      const t = now();
      if (t - RT.lastStomp < 120) return;
      RT.lastStomp = t;
      RT.stomps++; st.stomps++;
      break;
    }
    case 'buff': RT.buffs++; st.buffCards++; break;
    case 'fever': st.fevers++; break;
    case 'arena_end': st.arenaRuns++; break;
    case 'arena_feed': st.arenaFeeds++; break;
    case 'arena_bounty': break; // KRAL AVI done: only the ch_podium3 rule counts it
    case 'duel_end': duelPay(d); return;   // (no rules, no missions: a duel counts for no Rush record)
    case 'cig_end': {
      onCigEnd(d);
      const lv = Math.floor(num(d.level));
      if (lv >= 1 && (d.reached !== false || RT.chain)) { const t = S.town[townOf(lv)] ||= { chain: 0, fin: 0 }; t.chain = Math.max(t.chain, Math.min(999, RT.chain)); }
      RT.chain = 0;
      break;
    }
    case 'town_chain': RT.chain = Math.max(RT.chain, Math.floor(num(d.links, num(d.n)))); break;
    case 'town_finale': if (WORLD_TOWN.includes(d.theme)) (S.town[d.theme] ||= { chain: 0, fin: 0 }).fin = 1; break;
    case 'endless_end':
      onEndlessEnd(d);
      // record days: any day with a new record counts once; they need not be in a row
      if (num(d.recStreak) > 0 && st.recLast !== dayNum(dateKey())) { st.recLast = dayNum(dateKey()); st.recDays++; }
      break;
    case 'swallow': st.swallowed++; if (d.type === 'k_police') st.police++; countEaten(d.type); break;
    case 'destroy': st.destroyed += Math.floor(num(d.n)) || 1; break;
    case 'milestone': if (d.r === undefined || num(d.r) >= 9.5 || num(d.level) < 5) st.maxMilestone = Math.max(st.maxMilestone, num(d.level)); break;
    case 'tier_up': st.tierUps++; st.maxTier = Math.max(st.maxTier, num(d.tier)); break;
    case 'crash': st.crashes++; break;
    case 'smash': st.smashed++; countEaten(d.type); break;
    case 'powerup': st.powerups++; addSet('powers', d.kind); break;
    case 'close_call': st.closeCalls++; break;
    case 'perfect': st.perfects++; break;
    case 'biome_seen': addSet('cards', d.id); break;
    case 'chapter_seen': addSet('chaps', d.id); break;
    case 'portal': st.portals++; addSet('biomes', d.biome); break;
    case 'jump': st.jumps++; break;
    case 'skin_select': addSet('skins', d.id); break;
    case 'trail_select': if (d.id && d.id !== 'classic') addSet('trails', d.id); break;
    case 'visual_mode': addSet('visual', d.id); break;
    case 'share': st.shares++; break;
    case 'daily_claim': break;
    default: return;
  }
  runRules(ev, d, newly);
  missionsOn(ev, d);
  if (DERIVE_ON.has(ev)) derive(newly);
  if (EARN_ON.has(ev)) sweep();
  if (END_EVENTS.has(ev)) { rollMissions(); persistNow(); } else markDirty();
}


// =================================================================================================== KIŞ PASAPORTU (stamps)
export const STAMPS = [
  { id: 'km1', icon: '📏', name: 'İlk 1 km', desc: 'Yeti Rush: tek koşuda 1000 m koş.' },
  { id: 'yeti', icon: '🦣', name: "Yeti'yi atlattın", desc: 'Yeti Rush: tek koşuda 2500 m koş.' },
  { id: 'stomp10', icon: '🦶', name: '10 yaratık ezdin', desc: 'Toplam 10 yaratığı ez.' },
  { id: 'combo5', icon: '🔥', name: 'Kombo ustası', desc: 'Art arda 5 yaratık ez (KOMBO x5).' },
  { id: 'close10', icon: '😮', name: 'Kıl payı', desc: 'Toplam 10 kez kıl payı kurtul.' },
  { id: 'eat100', icon: '🍡', name: 'Aç Top', desc: 'ÇIĞ: toplam 100 şey yut.' },
  { id: 'dag5', icon: '🏔️', name: 'Dağ 5 bitti', desc: 'ÇIĞ DAĞLAR: 5. dağı bitir.' },
  { id: 'dagstar', icon: '⭐', name: 'Yıldız avcısı', desc: 'ÇIĞ DAĞLAR: toplam 30 yıldız topla.' },
  { id: 'night', icon: '🌙', name: 'Gece Kuşu', desc: 'Gece temalı bir dağı bitir.' },
  { id: 'daily', icon: '📅', name: 'Günün Dağı', desc: "Günün Dağı'nı bitir." },
  { id: 'tons', icon: '⚖️', name: 'Kar Devi', desc: 'ÇIĞ: toplam 10.000 ton kar topla.' },
  { id: 'camp1', icon: '🗺️', name: 'Maceraya Merhaba', desc: 'MACERA: ilk bölümü bitir.' },
  { id: 'camp10', icon: '🧭', name: 'Macera 10', desc: 'MACERA: 10 bölüm bitir.' },
  { id: 'arena100', icon: '⚔️', name: 'Arena çaylağı', desc: 'ARENA: 100 kütleye ulaş.' },
  { id: 'arena500', icon: '👑', name: 'Arena ilk 10', desc: 'ARENA: 500 kütleye ulaş.' },
  { id: 'med_b', icon: '🥉', name: '10 Bronz', desc: 'Yeti Rush: 10 bronz madalya kazan.' },
  { id: 'med_s', icon: '🥈', name: '10 Gümüş', desc: 'Yeti Rush: 10 gümüş madalya kazan.' },
  { id: 'med_g', icon: '🥇', name: '5 Altın', desc: 'Yeti Rush: 5 altın madalya kazan.' },
  { id: 'med_p', icon: '💎', name: 'Platin', desc: 'Yeti Rush: bir platin madalya kazan.' },
  { id: 'avalanche', icon: '🌨️', name: 'Çığ olayından kurtuldun', desc: 'ARENA: Çığ Olayı sırasında hayatta kal.' },
];
const STAMP_BY_ID = Object.fromEntries(STAMPS.map((x) => [x.id, x]));

function stampEarn(id) {
  const def = STAMP_BY_ID[id];
  if (!def || S.sp[id]) return false;
  S.sp[id] = now() || 1;
  markDirty();
  if (!quiet) { pushNotice({ kind: 'stamp', id, name: def.name, icon: def.icon }); fire('stamp', def); }
  return true;
}
function stampCheck(ev, d) {
  const st = S.st;
  const lsn = (k) => { try { const v = globalThis.localStorage && globalThis.localStorage.getItem(k); return v ? parseFloat(v) || 0 : 0; } catch { return 0; } };
  if (st.bestDist >= 1000) stampEarn('km1');
  if (st.bestDist >= 2500) stampEarn('yeti');
  if (st.stomps >= 10) stampEarn('stomp10');
  if (ev === 'stomp' && num(d.combo) >= 5) stampEarn('combo5');
  if (st.closeCalls >= 10) stampEarn('close10');
  if (st.swallowed >= 100) stampEarn('eat100');
  if (st.nightRuns >= 1) stampEarn('night');
  if (st.dailyRuns >= 1) stampEarn('daily');
  if (st.totalTons >= 10000) stampEarn('tons');
  let cl = 0, ts = 0;
  try { cl = sv && sv.cigNext ? sv.cigNext() - 1 : 0; ts = sv && sv.cigLvTotalStars ? sv.cigLvTotalStars() : 0; } catch { /* ignore */ }
  if (cl >= 5) stampEarn('dag5');
  if (ts >= 30) stampEarn('dagstar');
  let md = null;
  try { md = sv && sv.runnerMedals ? sv.runnerMedals() : null; } catch { /* ignore */ }
  if (md) { if (md.b >= 10) stampEarn('med_b'); if (md.s >= 10) stampEarn('med_s'); if (md.g >= 5) stampEarn('med_g'); if (md.p >= 1) stampEarn('med_p'); }
  const cc = campCleared(S);
  if (cc >= 1) stampEarn('camp1');
  if (cc >= 10) stampEarn('camp10');
  const am = lsn('patpat.agar.best');
  if (am >= 100) stampEarn('arena100');
  if (am >= 500) stampEarn('arena500');
}

const POST_LINES = [
  'Dün seni kovalarken kaydım, yarın intikam! 🦶', 'Mağaram soğudu, kalbim değil. Gel de ısıt! 🔥', 'Sana bir kartopu hazırladım. Boyu 3 metre. ⛄',
  'Bugün diyetteyim: sadece sen. Şaka şaka, ormanı da yerim! 🌲', 'Ayak izlerini takip ediyorum. Hep sağa dönüyorsun, biliyor musun? 👣',
  'Yeni tüylerim çok güzel oldu, sormadın ama söyleyeyim. ✨', 'Dün pusuya yattım, uyuyakalmışım. Hâlâ burada mısın? 😴',
  'Seni yakalarsam sadece selam vereceğim. Belki. 🙃', 'Kış Pasaportunu merak ediyorum. Damgam var mı? 🛂', 'Burnum buz tuttu. Kış tam bana göre! 🥶',
  'Bir dahaki sefere daha hızlı koş, ben spor ayakkabı aldım. 👟', 'Mağarama WiFi çektirdim, hâlâ çekmiyor. 📶', 'Dün çığ yaptım, kimse görmedi. Üzüldüm. 🌨️',
  'Postacı penguen beni kovaladı. Rolleri karıştırdık galiba. 🐧', 'Sana kartpostal yazıyorum çünkü çığlık atınca sesim çıkmıyor. 📮',
  'Küçük bir ipucu: kıl payı kurtulmak havalı görünür. Devam! 😎', 'Bugün hava kar, yarın hava Yeti. Hazırlıklı ol! ❄️', 'Çorbanı içtin mi? Ben yedi kazan içtim. 🍲',
  'Seni seviyorum ama yine de peşindeyim. Böyle işte. 💙', 'Bu kartı ayaklarımla yazdım, kusura bakma. 🦶✍️'];

// =================================================================================================== public API

export const deprecated = Object.freeze({ globe: true, post: true, freeMissionSwap: true });
export function levelRoad() {
  const current = levelFor(S.xp);
  return Array.from({ length: Math.max(100, current + 20) }, (_, i) => {
    const level = i + 1, reward = i ? levelReward(level) : {};
    return { level, xp: xpAt(level), reward, milestone: reward.milestone, unlocked: level <= current, claimed: level <= S.lp };
  });
}

export function village(ms) {
  const V = S.village, current = levelFor(S.xp);
  const slots = V.levels.map((level, id) => ({ id, level, unlock: SLOT_LV[id], open: current >= SLOT_LV[id] || level > 0, cost: BUILD_COSTS[level] ?? null, perk: perkOf(id, level) }));
  const daily = V.levels.reduce((sum, l, i) => sum + (i ? l * 4 : hallTax(l)), 20) + Object.keys(V.trophies).length * 5;
  const today = dateKey(ms), days = V.last ? Math.max(0, Math.min(3, dayDiff(V.last, today))) : 1;   // up to 3 days wait to be collected
  return { slots, trophies: { ...V.trophies }, joys: VILLAGE_JOYS.filter((j) => V.wish >= j.at).length, wish: V.wish, daily, coins: daily * Math.max(1, days), last: V.last, available: days > 0 };
}
export function buyVillage(slot) {
  const s = village().slots[slot];
  if (!s?.open || !s.cost || !wallet().spend(s.cost)) return false;
  S.village.levels[slot]++;
  freeSled();
  persistNow();
  return true;
}
export function collectVillage(ms) {
  const v = village(ms);
  if (!v.available) return null;
  S.village.last = dateKey(ms);
  const out = grant({ coins: v.coins });
  persistNow();
  return out;
}
function recordWin(map, id, max) {
  if (!Number.isInteger(id) || id < 1 || id > max || map[id]) return false;
  map[id] = 1;
  persistNow();
  return true;
}
export const addTrophy = (world) => recordWin(S.village.trophies, world, 8);
const crowned = (ok) => { if (ok && sweep()) persistNow(); return ok; };
export const addKabusCrown = (mountain) => crowned(recordWin(S.mastery.kabus, mountain, 40));
export const addActCrown = (act) => crowned(recordWin(S.mastery.acts, act, 10));
export const crownRoad = () => REWARDS.filter((r) => r.kabus || r.act).map((r) => ({ at: r.kabus || r.act, kind: r.kabus ? 'kabus' : 'act', id: r.id, name: r.name, got: !!S.paid[r.id] }));
/** album.js: what was swallowed and which towns were seen (an old save already has the towns of its cleared mountains). */
export function album() {
  const towns = {};
  const c = Math.max(Math.floor(nz(wallet().cigCleared?.())), ...Object.keys(S.village.trophies).map((w) => w * 5));
  for (let w = 0; w < Math.min(8, Math.ceil(c / 5)); w++) towns[WORLD_TOWN[w]] = { chain: 0, fin: 0 };
  return { eat: { ...S.eat }, towns: Object.assign(towns, S.town), paid: { ...S.paid } };
}
/** pays the 25 / 50 / 75 / 100 % rows of an album page reached by `frac`; returns the percentages paid now */
export function claimAlbum(page, frac) {
  const got = REWARDS.filter((r) => r.album === page && r.pct <= frac * 100 && pay(r)).map((r) => r.pct);
  if (got.length) persistNow();
  return got;
}
export const mastery = () => ({ kabus: { ...S.mastery.kabus }, acts: { ...S.mastery.acts } });

export function todayCard() {
  const login = meta.daily(), v = village(), seed = dailySeed(new Date(now()));
  return [
    { type: 'login', ...login, done: login.claimedToday },
    ...meta.dailyTasks().tasks.map((task) => ({ type: 'task', ...task })),
    { type: 'challenge', seed, done: wallet().dailyFor?.(seed)?.pct >= 1 },
    { type: 'village', coins: v.coins, done: !v.available },
  ];
}

export const meta = {
  album, claimAlbum, crownRoad, prestige: () => Math.max(0, Math.floor((S.lp - 100) / 10)),
  deprecated, levelRoad, village, buyVillage, collectVillage, addTrophy, mastery, addKabusCrown, addActCrown, todayCard,
  awardSeasonRun,
  // ---- lifecycle ----
  today() { return dateKey(); }, // local day with the clock-change guard (wheel / any once-a-day reward)
  init(save) {
    sv = save || null;
    SS = DT = hw = null;
    bindBackup(() => meta.flush(), () => { clearTimeout(timer); timer = null; dirty = false; });
    let parsed = null;
    try { const raw = lsGet(); parsed = raw ? JSON.parse(raw) : null; } catch { parsed = null; try { const raw = lsGet(); if (raw && globalThis.localStorage) globalThis.localStorage.setItem(KEY + '.corrupt', raw); } catch { /* keep a copy of the unreadable blob, never lose it silently */ } }
    S = sanitize(parsed);
    if (!S.born) S.born = now();
    quiet = true; // retro-unlocks from an existing save must not spam toasts
    try {
      rollHunt();
      rollMissions();
      derive(null);
      stampCheck('init', EMPTY);
      sweep();   // what an older save was promised and never got
      freeSled();
    } finally { quiet = false; }
    persistNow();
    try {
      if (sv && typeof sv.bindCrystals === 'function') sv.bindCrystals({ get: () => S.cr, add: (n) => meta.addCrystals(n), spend: (n) => meta.spendCrystals(n) });
      if (sv && typeof sv.onCigEndless === 'function') sv.onCigEndless((r) => meta.track('cig_endless_end', { ...r, endless: true }));
    } catch { /* ignore */ }
    if (!listenersAdded && typeof document !== 'undefined' && document.addEventListener) {
      listenersAdded = true;
      try {
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') meta.flush(); });
        if (typeof window !== 'undefined') window.addEventListener('pagehide', () => meta.flush());
      } catch { /* ignore */ }
    }
  },
  flush() { if (dirty) persistNow(); },
  // Re-derive things that depend on save.js (coins, owned skins, levels) and re-arm daily things. Call when the menu opens.
  refresh() {
    try { freeSled(); rollHunt(); rollMissions(); derive([]); stampCheck('refresh', EMPTY); sweep(); markDirty(); } catch { /* ignore */ }
  },

  // ---- events ----
  track(event, data) {
    const d = data && typeof data === 'object' ? data : EMPTY;
    const newly = [];
    try { handle(event, d, newly); } catch { /* telemetry must never break gameplay */ }
    try { if (event === 'season_token' || event === 'season_run_end') seasonTrack(event, d); } catch { /* ignore */ }
    try { fsCheck(); } catch { /* ignore */ }
    try { stampCheck(event, d); } catch { /* ignore */ }
    try { dtOn(event, d); } catch { /* ignore */ }
    return newly.length ? newly : NONE;
  },
  on(name, cb) {
    const list = cbs[name];
    if (!list || typeof cb !== 'function') return () => {};
    list.push(cb);
    return () => { const i = list.indexOf(cb); if (i >= 0) list.splice(i, 1); };
  },
  onUnlock(cb) { return meta.on('unlock', cb); },
  onStamp(cb) { return meta.on('stamp', cb); },
  // KIŞ PASAPORTU: [{id, icon, name, desc, got}]; stamp(id) lets other modules award one directly (e.g. 'avalanche' after surviving the Çığ Olayı)
  stamps() { try { stampCheck('refresh', EMPTY); } catch { /* ignore */ } return STAMPS.map((x) => ({ ...x, got: !!S.sp[x.id] })); },
  stamp(id) { try { return stampEarn(id); } catch { return false; } },

  // ---- player level rewards + level-gated unlocks (PLAN_V3 8.4) ----
  // unlocked('map'|'cig'|'daily'|'arena'|'season'): player level >= UNLOCK_LV[id], or already owned from the run-count era. Any other id -> true.
  unlocked(id) { return !UNLOCK_LV[id] || levelFor(S.xp) >= UNLOCK_LV[id] || !!S.ug[id]; },
  // level-ups not yet claimed on the reward screen: [{ level, reward }]; claimLevelUp() pays the first one and returns { level, coins?, crystals?, shard?, unlock? } (null if none)
  pendingLevelUps() { const out = []; for (let L = S.lp + 1; L <= levelFor(S.xp) && out.length < 12; L++) out.push({ level: L, reward: levelReward(L) }); return out; },
  claimLevelUp() {
    const L = S.lp + 1;
    if (L > levelFor(S.xp)) return null;
    S.lp = L;
    const rw = levelReward(L);
    const out = grant({ coins: rw.coins, crystals: rw.crystals });
    if (rw.shard) { giveShards(rw.shard.id, rw.shard.n); out.shard = rw.shard; }
    if (rw.unlock) out.unlock = rw.unlock;
    if (rw.milestone) out.milestone = rw.milestone;
    out.level = L;
    sweep();
    persistNow();
    return out;
  },
  // KARAKTER ball level 1..5 from shards (0 for a ball without a passive); the game scales the passive with it
  charLevel(id) { return ABILITIES[id] ? charLv(S.sh[id] | 0) : 0; },
  addShards(id, n) { const l = giveShards(id, num(n)); if (l) persistNow(); return l; },
  shardInfo(id) {
    if (!ABILITIES[id]) return null;
    const n = S.sh[id] | 0, l = charLv(n), max = l >= SHARD_AT.length;
    return { level: l, shards: n, from: SHARD_AT[l - 1], next: max ? SHARD_AT[l - 1] : SHARD_AT[l], max };
  },
  // last run's end bonuses { coins, chest, xp } (flake multiplier, chest drop, XP gained) for the result screen
  runBonus() { return { ...RT.bonus }; },

  // ---- achievements ----
  progress(id) {
    const def = DEF_BY_ID[id];
    if (!def) return { value: 0, goal: 1, done: false, claimed: false };
    const e = S.a[id];
    return { value: e ? Math.min(e.v, def.goal) : 0, goal: def.goal, done: !!(e && e.d), claimed: !!(e && e.c) };
  },
  claimAchievement(id) {
    try { return claim(id); } catch { return null; }
  },
  unclaimedCount() {
    let n = 0;
    for (const id of ACH_IDS) { const e = S.a[id]; if (e && e.d && !e.c) n++; }
    return n;
  },
  doneCount() {
    let n = 0;
    for (const id of ACH_IDS) if (S.a[id] && S.a[id].d) n++;
    return n;
  },

  // ---- daily reward ----
  // day: cycle day (1..7) on offer (when available) or last claimed (when not). reward: what that day pays.
  daily() {
    const t = now();
    const today = dateKey();
    const D = S.d;
    let gap = D.last ? dayDiff(D.last, today) : null;
    if (gap !== null && gap < 0) { D.last = today; gap = 0; markDirty(); } // last claim "in the future" (clock was set forward, then fixed): count it as today, never lock the player out
    const claimedToday = gap === 0;
    const available = gap === null || gap > 0;
    let streak = D.streak;
    let pos = D.pos;
    if (gap === null || gap > 2) { streak = 0; pos = 0; } // missed more than the 1 grace day: start over
    const day = available ? (pos % 7) + 1 : Math.max(1, pos);
    return {
      day, streak, available, claimedToday, grace: gap === 2,
      reward: dailyReward(day), nextInMs: available ? 0 : msToMidnight(t),
    };
  },
  dailyReward(day) { return dailyReward(day); },
  claimDaily() {
    const info = meta.daily();
    if (!info.available) return null;
    const D = S.d;
    const given = grant(info.reward);
    given.day = info.day;
    given.streak = info.streak + 1;
    D.streak = info.streak + 1;
    D.pos = info.day;
    D.last = dateKey();
    D.total++;
    addXp(20);
    const newly = [];
    runRules('daily_claim', { day: info.day }, newly);
    derive(newly);
    persistNow();
    return given;
  },

  // ---- holidays ----
  holiday(ms = now()) {
    const d = new Date(ms);
    const h = HOLIDAYS.find((x) => x.m === d.getMonth() + 1 && x.d === d.getDate());
    if (!h) return null;
    const key = `${d.getFullYear()}-${h.id}`;
    return { ...h, key, claimed: !!S.hol[key] };
  },
  claimHoliday(ms = now()) {
    const h = meta.holiday(ms);
    if (!h || h.claimed) return null;
    S.hol[h.key] = 1;
    const given = grant({ coins: h.coins });
    meta.egg('holiday');
    persistNow();
    return given;
  },

  // ---- ILK ADIMLAR ----
  firstSteps() {
    const nxt = FS_RUNS.find((n) => !S.fs.d[n]) || 0;
    return { runs: S.st.runs, next: nxt, left: nxt ? Math.max(0, nxt - S.st.runs) : 0, done: !nxt, pending: S.fs.p.slice() };
  },
  firstStepsSeen() { if (S.fs.p.length) { S.fs.p.length = 0; markDirty(); } },

  // ---- SEZON AVI ----
  season() {
    const o = seasonCur();
    const tiers = o.tiers.map((t) => ({ ...t, state: o.claimed.includes(t.n) ? 'claimed' : o.tok >= t.need ? 'ready' : 'locked' }));
    const msLeft = Math.max(0, o.end - Date.now());
    return { id: o.id, name: o.name, tokens: o.tok, tiers, claimed: o.claimed.length, ready: tiers.filter((t) => t.state === 'ready').length, total: tiers.length, msLeft, daysLeft: Math.ceil(msLeft / 86400000), lastRun: o.last || 0 };
  },
  seasonClaim(n) {
    const o = seasonCur();
    const t = o.tiers.find((x) => x.n === n);
    if (!t || o.claimed.includes(n) || o.tok < t.need) return null;
    o.claimed.push(n);
    seasonSave();
    const out = { n, ...grant(t) };
    persistNow();
    return out;
  },

  // ---- stats / xp ----
  stats() {
    const st = S.st;
    let sea = null; try { sea = seasonCur(); } catch { /* ignore */ }
    return {
      seasonTokens: sea ? sea.last || 0 : 0, seasonTotal: sea ? sea.tok : 0,
      level: levelFor(S.xp), xp: S.xp,
      runs: st.runs, endlessRuns: st.endlessRuns, cigRuns: st.cigRuns,
      bestDistance: Math.round(st.bestDist), totalDistance: Math.round(st.totalDist), bestScore: Math.round(st.bestScore),
      swallowed: st.swallowed, destroyed: st.destroyed, smashed: st.smashed, crashes: st.crashes, explosions: st.explosions,
      closeCalls: st.closeCalls, perfects: st.perfects, portals: st.portals, powerups: st.powerups, jumps: st.jumps,
      totalTons: Math.round(st.totalTons), sessions: st.sessions,
      stars: sv && typeof sv.totalStars === 'function' ? sv.totalStars() : 0,
      daysClaimed: S.d.total, dailyStreak: meta.daily().streak,
      achievements: meta.doneCount(), achievementsTotal: ACH_IDS.length,
      eggs: Object.keys(S.eggs).length, eggsTotal: EGGS.length,
      campaignStars: campStars(S), campaignCleared: campCleared(S), campaignUnlocked: S.c.unlocked,
      multiplier: S.m.mult, missionSets: S.m.n, boxesOpened: st.boxesOpened, lettersFound: st.lettersFound, huntsDone: st.huntsDone,
      crystals: S.cr, sleds: S.sleds, since: S.born,
    };
  },
  get xp() { return S.xp; },
  get level() { return levelFor(S.xp); },
  get xpForNext() { return xpAt(levelFor(S.xp) + 1) - S.xp; }, // XP still missing to reach the next level
  levelInfo() {
    const L = levelFor(S.xp);
    const lo = xpAt(L), hi = xpAt(L + 1);
    const frac = Math.max(0, Math.min(1, (S.xp - lo) / (hi - lo)));
    const p0 = S.xp - RT.gx;   // XP this run (since run_start): the result bars fill from the pre-run point; a level-up restarts at 0
    return { level: L, xp: S.xp, cur: S.xp - lo, need: hi - lo, frac, gain: RT.gx, from: p0 < lo ? 0 : Math.min(frac, (p0 - lo) / (hi - lo)), up: p0 < lo };
  },
  xpAt,

  // ---- easter eggs ----
  egg(id) {
    if (!EGG_BY_ID[id] || S.eggs[id]) return false;
    S.eggs[id] = now();
    const newly = [];
    runRules('@egg', undefined, newly);
    persistNow();
    return true;
  },
  eggFound(id) { return !!S.eggs[id]; },

  // ---- missions + permanent multiplier ----
  missions() {
    return S.m.cur.map((m) => {
      const t = TPL_BY_ID[m.id];
      return { id: m.id, icon: t.icon, text: t.text(m.g), value: Math.min(m.v, m.g), goal: m.g, done: !!m.d, justDone: RT.doneRun.includes(m.id) };
    });
  },
  // For the result screen: the 3 missions as they stood at the end of the run (a set that was finished during the run is
  // still returned with all rows done, even though the next set was already rolled). { rows, setDone, mult, n }
  missionsReport() {
    if (RT.finished) return { rows: RT.finished.rows.map((r) => ({ ...r })), setDone: true, mult: RT.finished.mult, n: RT.finished.n };
    const rows = S.m.cur.map((m) => missionRow(m));
    return { rows, setDone: false, mult: S.m.mult, n: S.m.n };
  },
  // Queued notices (never toasted mid-run): [{kind:'achievement'|'mission'|'missionset'|'level'|'letter'|'hunt', ...}]. Clears the queue.
  takeNotices() {
    const out = RT.notices.slice();
    RT.notices.length = 0;
    return out;
  },
  // GÜNLÜK KAR KÜRESİ: one shake per day for a small random reward.
  // ---- YETİ POSTASI: one postcard per day with a small coin coupon ----
  postcard() {
    const day = dateKey();
    const n = dayNum(day);
    const opened = S.po.day === day && !!S.po.open;
    return { available: !opened, opened, msg: POST_LINES[((n % POST_LINES.length) + POST_LINES.length) % POST_LINES.length], coins: 30 + (((n * 7) % 6) + 6) % 6 * 10, day };
  },
  openPostcard() {
    const p = meta.postcard();
    if (!p.available) return null;
    S.po.day = p.day; S.po.open = 1;
    try { wallet().addCoins(p.coins); } catch { /* ignore */ }
    markDirty();
    return p;
  },
  // Daily reward as a badge (never a popup).
  dailyBadge() {
    const d = meta.daily();
    let hol = false;
    try { const h = meta.holiday(); hol = !!(h && !h.claimed); } catch { hol = false; }
    return { available: d.available || hol, reward: d.available, holiday: hol, streak: d.streak, day: d.day, grace: d.grace };
  },
  multiplier() { return S.m.mult; },
  maxMultiplier() { return MAX_MULT; },
  missionSetReward() { return setReward(S.m.n + 1); },
  missionSetsDone() { return S.m.n; },
  skipCost() { return 1; }, // the free daily swap was retired with the BUGÜN card
  skipMission(i) {
    const m = S.m.cur[i];
    if (!m || m.d) return false;
    const cost = meta.skipCost();
    if (cost && S.cr < cost) return false;
    S.cr -= cost;
    S.m.skipDay = dateKey();
    const groups = new Set(S.m.cur.filter((_, j) => j !== i).map((x) => TPL_BY_ID[x.id].group));
    S.m.cur[i] = pickMission({ ids: new Set(S.m.cur.map((x) => x.id)), groups });
    persistNow();
    return true;
  },

  // ---- postcards: biomes the player has reached in a Rush run ----
  cards() { const n = S.sets.cards.length; return { n, total: Math.max(POSTCARDS, n) }; },
  cardSeen(id) { return S.sets.cards.includes(id); },
  chapterSeen(id) { return S.sets.chaps.includes(id); },

  // ---- upgrades + sleds ----
  upgrades: UPGRADES,
  guc: GUC,
  branches: POWER_BRANCHES,
  upgradeLevel(kind) { const k = upId(kind); return k ? S.u[k] : 0; },
  duration(kind) { const k = upId(kind); return k && UP_BY_ID[k] ? UP_BY_ID[k].durations[S.u[k]] : 0; },
  // what the game reads: UPGRADES id -> power-up duration in s; GUC id -> values[level] (start/melt/reach/chest fractions, flakes/xp multipliers). Unknown id -> 0
  upgradeValue(kind) { const k = upId(kind); return !k ? 0 : UP_BY_ID[k] ? UP_BY_ID[k].durations[S.u[k]] : upVal(k); },
  upgradeCost(kind) { const k = upId(kind); return k && S.u[k] < MAX_UP ? UPX(k).costs[S.u[k]] : null; },
  buyUpgrade(kind) {
    const k = upId(kind);
    const cost = meta.upgradeCost(kind);
    if (!k || cost === null || !shopPay(cost)) return false;
    S.u[k]++;
    S.st.upgrades++;
    persistNow();
    return true;
  },
  sleds() { return S.sleds; },
  useSled() {
    if (S.sleds <= 0) return false;
    S.sleds--;
    S.st.sledsUsed++;
    markDirty();
    return true;
  },
  buySled(packs = 1) {
    packs = Math.max(1, Math.floor(num(packs, 1)));
    if (S.sleds + packs * SLED_PACK.count > 99) return false;
    if (!shopPay(packs * SLED_PACK.price)) return false;
    S.sleds += packs * SLED_PACK.count;
    persistNow();
    return true;
  },

  // ---- crystals 💎 ----
  get crystals() { return S.cr; },
  addCrystals(n) {
    n = Math.floor(num(n));
    if (n <= 0) return S.cr;
    S.cr += n;
    S.st.crystalsEarned += n;
    markDirty();
    return S.cr;
  },
  spendCrystals(n) {
    n = Math.floor(num(n));
    if (n < 0 || S.cr < n) return false;
    S.cr -= n;
    persistNow();
    return true;
  },
  // nthRevive = revives already used in this run (0-based): 1, 2, 4, 8, ... (capped at 64)
  reviveCost(nthRevive) { return Math.min(64, Math.pow(2, Math.max(0, Math.floor(num(nthRevive))))); },

  // ---- mystery boxes 🎁 ----
  get boxes() { return S.boxes; },
  addBoxes(n) {
    n = Math.floor(num(n));
    if (n > 0) { S.boxes += n; markDirty(); }
    return S.boxes;
  },
  openBox() {
    if (S.boxes <= 0) return null;
    S.boxes--;
    S.st.boxesOpened++;
    const { spec, rare } = rollBox();
    const out = grant(spec);
    out.rare = rare;
    out.kind = spec.skin ? 'skin' : spec.trail ? 'trail' : spec.crystals ? 'crystals' : spec.sleds ? 'sleds' : 'coins';
    if (rand() < 0.4) { const id = shardPick(); if (id) { giveShards(id, 1); out.shard = { id, n: 1 }; } } // chests also drop KARAKTER shards
    addXp(5);
    derive(null);
    persistNow();
    return out;
  },

  // ---- daily letter hunt ----
  letterHunt() {
    rollHunt();
    const H = S.h;
    const today = dateKey();
    const found = H.found.map(Boolean);
    const count = found.filter(Boolean).length;
    const alive = H.last && dayDiff(H.last, today) <= 1;
    const streak = alive ? H.streak : 0;
    const nextDayInStreak = H.done ? ((H.streak - 1) % HUNT_STREAK) + 1 : (streak % HUNT_STREAK) + 1;
    const nextLetter = H.done ? -1 : found.indexOf(false);
    return {
      word: huntWord(H.day || today), wordEn: huntWord(H.day || today, true), found, count, nextLetter, letter: nextLetter >= 0 ? huntWord(H.day || today)[nextLetter] : '', letterEn: nextLetter >= 0 ? huntWord(H.day || today, true)[nextLetter] : '',
      complete: !!H.done, streak, streakDay: nextDayInStreak, reward: huntReward(nextDayInStreak),
    };
  },
  collectLetter() {
    rollHunt();
    const H = S.h;
    if (H.done) return null;
    const idx = H.found.indexOf(0);
    if (idx < 0) return null;
    H.found[idx] = 1;
    S.st.lettersFound++;
    const res = { index: idx, letter: huntWord(H.day)[idx], letterEn: huntWord(H.day, true)[idx], word: huntWord(H.day), wordEn: huntWord(H.day, true), count: idx + 1, complete: false, reward: null };
    pushNotice({ kind: 'letter', letter: res.letter, count: res.count });
    fire('letter', res);
    if (idx === HUNT_LEN - 1) {
      const today = dateKey();
      H.streak = H.last && dayDiff(H.last, today) === 1 ? H.streak + 1 : 1;
      H.last = today;
      H.done = true;
      S.st.huntsDone++;
      res.complete = true;
      res.streak = H.streak;
      res.reward = grant(huntReward(((H.streak - 1) % HUNT_STREAK) + 1));
      addXp(40);
      derive(null);
      persistNow();
      pushNotice({ kind: 'hunt', reward: res.reward });
      fire('hunt', res);
    } else markDirty();
    return res;
  },

  // ---- campaign (100 levels, 10 acts; data in campaign.js) ----
  // unlocked = highest playable level, current = level the MACERA button plays (== unlocked, capped at 100).
  campaign() {
    const C = S.c;
    const stars = {};
    for (const k in C.stars) stars[k] = C.stars[k];
    return {
      unlocked: C.unlocked, current: Math.min(CAMPAIGN_SIZE, C.unlocked), stars, totalStars: campStars(S), maxStars: CAMPAIGN_SIZE * 3,
      cleared: campCleared(S), done: campCleared(S) >= CAMPAIGN_SIZE,
      bonusOpen: Math.min(BONUS_COUNT, Math.floor(unlockStars(S) / BONUS_STARS)), unlockStars: unlockStars(S), bonusStep: BONUS_STARS, bonusCount: BONUS_COUNT,
      actDone: (act) => (C.stars[Math.max(1, Math.min(10, act | 0)) * LEVELS_PER_ACT] || 0) > 0,
      actStars: (act) => { let n = 0; for (let i = 1; i <= LEVELS_PER_ACT; i++) n += C.stars[(act - 1) * LEVELS_PER_ACT + i] || 0; return n; },
    };
  },
  levelStars(id) { return S.c.stars[id] || 0; },
  levelBest(id) {
    const st = S.c.stars[id] || 0;
    if (!st) return null;
    const b = S.c.b[id] || [0, 0];
    const m = S.c.g[id] || 0;
    return { stars: st, flakesPct: b[0], time: b[1], goals: [!!(m & 1), !!(m & 2), !!(m & 4)] };
  },
  // Call when a campaign level ends successfully (stars >= 1; the runner decides stars via campaign.evalGoals).
  // Grants rewards immediately and returns them (or null for stars < 1 / bad id): { coins, crystals, boxes, skin, trail,
  // converted, stars (best), earned, newStars, firstClear, boss, act, chest (what the act chest gave, or null), perfect (bool),
  // actDone, next (next level id or 0), endlessUnlocked, justUnlockedEndless, achievements: [newly unlocked] }.
  completeLevel(id, stars, stats) {
    const lv = levelById(id);
    if (!lv) return null;
    stars = Math.max(0, Math.min(3, Math.floor(num(stars))));
    if (stars < 1) return null;
    const st = isObj(stats) ? stats : EMPTY;
    const C = S.c;
    const prev = C.stars[id] || 0;
    const firstClear = prev === 0;
    const newStars = Math.max(0, stars - prev);
    const wasEndless = meta.endlessUnlocked();
    if (lv.bonus && Math.floor(unlockStars(S) / BONUS_STARS) < lv.bonusN) return null;   // route not open yet
    C.stars[id] = Math.max(prev, stars);
    let storm = null;
    try {
      stormRoll();
      if (!lv.bonus && S.ss.ids.includes(id) && !S.ss.got[id]) {
        S.ss.got[id] = 1; S.ss.extra += stars;
        storm = { stars, coins: 40 + 30 * stars };
      }
    } catch { /* ignore */ }
    const b = C.b[id] || (C.b[id] = [0, 0]);
    b[0] = Math.max(b[0], Math.round(Math.max(0, Math.min(1, num(st.flakesPct))) * 100));
    const tm = Math.round(num(st.time));
    if (tm > 0 && (!b[1] || tm < b[1])) b[1] = tm;
    if (id < CAMPAIGN_SIZE) C.unlocked = Math.max(C.unlocked, id + 1);
    const bonusRw = lv.bonus && firstClear ? grant(bonusReward(lv.bonusN)) : null;
    // which goals were met: from stats.goalsMet / stats via campaign.evalGoals, else the first N goals
    let met = Array.isArray(st.goalsMet) ? st.goalsMet : (Object.keys(st).length ? evalGoals(lv, st) : null);
    let mask = 0;
    if (met && met.filter(Boolean).length === stars) { for (let i = 0; i < 3; i++) if (met[i]) mask |= 1 << i; }
    else mask = (1 << stars) - 1;
    if (mask) C.g[id] = (C.g[id] || 0) | mask;

    const parts = [];
    if (storm) parts.push(grant({ coins: storm.coins }));
    parts.push(grant({ coins: lv.bonus ? 10 + newStars * 30 : (firstClear ? 25 + Math.round(id * 1.2) : 5) + newStars * 20 }));
    let chest = null;
    if (bonusRw) { chest = bonusRw; parts.push(bonusRw); }
    if (lv.boss && firstClear && !C.chest[lv.act - 1]) {
      C.chest[lv.act - 1] = 1;
      chest = grant(ACT_CHEST[lv.act - 1]);
      chest.shard = { id: CHARS[(lv.act - 1) % CHARS.length], n: 2 }; // act reward: 2 shards of that act's KARAKTER
      giveShards(chest.shard.id, 2);
      parts.push(chest);
    }
    let perfect = false;
    if (!lv.bonus && !C.perfect[lv.act - 1]) {
      let all = true;
      for (let i = 1; i <= LEVELS_PER_ACT; i++) if ((C.stars[(lv.act - 1) * LEVELS_PER_ACT + i] || 0) < 3) { all = false; break; }
      if (all) { S.mastery.acts[lv.act] = 1; C.perfect[lv.act - 1] = 1; perfect = true; parts.push(grant({ crystals: 2, boxes: 1 })); }
    }
    const out = {};
    for (const p of parts) {
      for (const k of ['coins', 'crystals', 'boxes']) if (p[k]) out[k] = (out[k] || 0) + p[k];
      for (const k of ['skin', 'trail', 'converted']) if (p[k]) out[k] = p[k];
    }
    if (perfect) sweep();
    addXp(20 + stars * 15 + (lv.boss && firstClear ? 60 : 0) + (lv.bonus ? 40 : 0));
    const newly = [];
    derive(newly);
    persistNow();
    const nowEndless = meta.endlessUnlocked();
    return Object.assign(out, {
      id, act: lv.act, boss: lv.boss, stars: C.stars[id], earned: stars, newStars, firstClear, chest, perfect,
      actDone: C.stars[lv.act * LEVELS_PER_ACT] > 0, next: id < CAMPAIGN_SIZE ? id + 1 : 0, bonus: !!lv.bonus,
      storm, endlessUnlocked: nowEndless, justUnlockedEndless: nowEndless && !wasEndless, achievements: newly,
    });
  },
  // YILDIZ FIRTINASI: { ids: [3 level ids], got: {id:1}, extra, msLeft }
  storm() { stormRoll(); return { ids: S.ss.ids.slice(), got: Object.assign({}, S.ss.got), extra: S.ss.extra, msLeft: msToMidnight() }; },
  // YETİ RUSH is open from the first launch (it used to wait for Act 1's boss).
  endlessUnlocked() { return true; },
  introSeen(id) { return !!S.c.seen[id]; },
  markIntroSeen(id) { if (levelById(id)) { S.c.seen[id] = 1; markDirty(); } },
  // last mode picked on the main screen: 'camp' | 'endless' | 'cig' | 'daily'
  mode() { return S.mode; },
  setMode(m) { if (m === 'camp' || m === 'endless' || m === 'cig' || m === 'daily') { S.mode = m; markDirty(); } },

  // ---- testing hooks ----
  _setRandom(fn) { rand = typeof fn === 'function' ? fn : Math.random; },
};

// =================================================================================================== daily tasks (GÜNLÜK GÖREVLER)
// 3 tasks a day (one per mode family), own storage key so the main save format is untouched. Refresh at local midnight.
// Arena has no meta events: its tasks are derived from localStorage ('patpat.agar.xp' delta, 'patpat.agar.best' record).
const DT_KEY = 'patpat.dtask.v1';
const AGAR_BEST = 'patpat.agar.best', AGAR_XP = 'patpat.agar.xp';
const R3 = [{ coins: 80 }, { coins: 120 }, { coins: 100, crystals: 1 }];
const DT_TPL = [
  { id: 'y_dist', mode: 'yeti', icon: '📏', goals: [1200, 2000, 3000], text: (g) => `YETİ RUSH: tek koşuda ${fmtN(g)} m koş`, rw: R3 },
  { id: 'y_stomp', mode: 'yeti', icon: '🦶', goals: [8, 15, 25], text: (g) => `YETİ RUSH: toplam ${g} yaratık ez`, rw: R3 },
  { id: 'y_turn', mode: 'yeti', icon: '↪️', goals: [6, 12, 20], text: (g) => `YETİ RUSH: ${g} kavşakta dön`, rw: R3 },
  { id: 'c_tier', mode: 'cig', icon: '🌋', goals: [2, 3, 4], text: (g) => `ÇIĞ: ${TIER_NAMES[g]} boyutuna ulaş`, rw: R3 },
  { id: 'c_eat', mode: 'cig', icon: '🍽️', goals: [150, 300, 600], text: (g) => `ÇIĞ: ${fmtN(g)} şey ez`, rw: R3 },
  { id: 'a_xp', mode: 'arena', icon: '⚔️', goals: [300, 800, 2000], text: (g) => `ARENA: ${fmtN(g)} kütle kazan (yem + rakip)`, rw: R3 },
  { id: 'a_mass', mode: 'arena', icon: '🔴', goals: [1, 1, 1], text: () => 'ARENA: kütle rekorunu kır', rw: R3 },
  { id: 'm_win', mode: 'map', icon: '🗺️', goals: [1, 2, 3], text: (g) => `MACERA: ${g} bölüm bitir`, rw: R3 },
];
// three wishes a day from the four modes: only open ones, a different one rests each day
const DT_MODES = [['yeti'], ['cig', 'cig'], ['arena', 'arena'], ['map', 'map']];
let DT = null;
const dtLs = (k) => { try { const v = globalThis.localStorage && globalThis.localStorage.getItem(k); return v ? parseFloat(v) || 0 : 0; } catch { return 0; } };
function dtSave() { if (guard.restored) return; try { if (globalThis.localStorage) globalThis.localStorage.setItem(DT_KEY, JSON.stringify(DT)); queueBackup(); } catch { /* ignore */ } }
function dtRoll() {
  const key = dateKey();
  if (!DT) {
    let p = null;
    try { p = JSON.parse((globalThis.localStorage && globalThis.localStorage.getItem(DT_KEY)) || 'null'); } catch { p = null; }
    DT = isObj(p) && Array.isArray(p.t) ? p : { day: '', t: [] };
  }
  if (DT.day === key && DT.t.length === 3 && DT.t.every((k) => isObj(k) && DT_TPL.some((x) => x.id === k.id))) return;
  let h = 2166136261;
  for (const c of key + 'pp') { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  h >>>= 0;
  const r = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; };
  const t = [];
  const open = DT_MODES.filter(([, lock]) => !lock || meta.unlocked(lock)).map(([m]) => m);
  const skip = dayNum(key) % open.length;
  const modes = open.length > 3 ? open.filter((_, i) => i !== skip) : [...open, 'yeti', 'yeti'].slice(0, 3);
  for (const mode of modes) {
    const pool = DT_TPL.filter((x) => x.mode === mode && !t.some((k) => k.id === x.id));
    const tpl = pool[Math.floor(r() * pool.length)];
    t.push({ id: tpl.id, g: Math.min(2, Math.floor(r() * 3)), v: 0, c: 0 });
  }
  DT = { day: key, t, ax: dtLs(AGAR_XP), ab: dtLs(AGAR_BEST) };
  dtSave();
}
function dtSet(k, v) {
  const tpl = DT_TPL.find((x) => x.id === k.id);
  const g = tpl.goals[Math.max(0, Math.min(2, num(k.g)))];
  const nv = Math.min(g, Math.max(num(k.v), v));
  if (nv === k.v) return false;
  k.v = nv;
  return true;
}
function dtOn(ev, d) {
  dtRoll();
  if (ev === 'cig_tier' || ev === 'cig_endless_end') {
    const tr = Number.isFinite(d.tier) ? d.tier : tierFromName(d.name || d.tierName);
    try { if (tr > dtLs('patpat.cig.besttier')) globalThis.localStorage.setItem('patpat.cig.besttier', String(tr)); } catch { /* ignore */ }
  }
  let ch = false;
  for (const k of DT.t) {
    let v = null;
    switch (k.id) {
      case 'y_dist': if (ev === 'endless_end') v = nz(d.distance); break;
      case 'y_stomp': if (ev === 'stomp') v = k.v + 1; break;
      case 'y_turn': if (ev === 'turn') v = k.v + 1; break;
      case 'm_win': if (ev === 'endless_end' && d.campaign && d.cause === 'finish') v = k.v + 1; break;
      case 'c_tier': if (ev === 'cig_tier') v = Number.isFinite(d.tier) ? d.tier : tierFromName(d.name); else if (ev === 'cig_endless_end') v = Number.isFinite(d.tier) ? d.tier : tierFromName(d.tierName); break;
      case 'c_eat': if (ev === 'swallow') v = k.v + 1; break;
      default: break;
    }
    if (v !== null && dtSet(k, v)) ch = true;
  }
  if (ch) dtSave();
}
function dtSyncArena() {
  dtRoll();
  const xp = dtLs(AGAR_XP), b = dtLs(AGAR_BEST);
  let ch = false;
  if (xp < DT.ax) { DT.ax = xp; ch = true; }
  if (b < DT.ab) { DT.ab = b; ch = true; }
  for (const k of DT.t) {
    if (k.id === 'a_xp' && dtSet(k, xp - DT.ax)) ch = true;
    if (k.id === 'a_mass' && b > DT.ab && dtSet(k, 1)) ch = true;
  }
  if (ch) dtSave();
}
Object.assign(meta, {
  // -> { tasks: [{ i, id, mode, icon, text, value, goal, done, claimed, reward }], claimable, allClaimed, nextInMs }
  dailyTasks() {
    try { dtSyncArena(); } catch { /* ignore */ }
    const tasks = DT.t.map((k, i) => {
      const tpl = DT_TPL.find((x) => x.id === k.id);
      const g = Math.max(0, Math.min(2, num(k.g)));
      const goal = tpl.goals[g];
      return { i, id: k.id, mode: tpl.mode, icon: tpl.icon, text: tpl.text(goal), value: Math.floor(num(k.v)), goal, done: k.v >= goal, claimed: !!k.c, reward: tpl.rw[g] };
    });
    return { tasks, claimable: tasks.filter((t) => t.done && !t.claimed).length, allClaimed: tasks.every((t) => t.claimed), nextInMs: msToMidnight() };
  },
  claimDailyTask(i) {
    try {
      const t = meta.dailyTasks().tasks[i];
      if (!t || !t.done || t.claimed) return null;
      DT.t[i].c = 1;
      const given = grant(t.reward);
      const n = ++S.village.wish, joy = VILLAGE_JOYS.find((j) => j.at === n);
      if (joy) { grant({ crystals: joy.crystals }); pushNotice({ kind: 'reward', names: [joy.name] }); }
      dtSave();
      persistNow();
      return given;
    } catch { return null; }
  },
  // how far the villagers' wishes are: { n, next: { at, name, crystals } | null, got, total }
  villageGoal() { const n = S.village.wish, got = VILLAGE_JOYS.filter((j) => n >= j.at).length; return { n, next: VILLAGE_JOYS[got] || null, got, total: VILLAGE_JOYS.length }; },
  // per-mode records for the menu records panel
  records() {
    let cig = { tons: 0, dist: 0 };
    try { if (sv && sv.cigEndlessBest) cig = sv.cigEndlessBest() || cig; } catch { /* ignore */ }
    return {
      yeti: { dist: S.st.bestDist, score: S.st.bestScore },
      cig: { tons: num(cig.tons), dist: num(cig.dist), tier: dtLs('patpat.cig.besttier') },
      arena: { mass: dtLs(AGAR_BEST), xp: dtLs(AGAR_XP) },
    };
  },
});

// BUGUN hub helper (read-only): the visible, unfinished achievement closest to its goal.
Object.assign(meta, {
  nextAchievement() {
    let best = null;
    for (const def of DEFS) {
      if (def.secret) continue;
      const e = S.a[def.id];
      if (e && e.d) continue;
      const frac = Math.min(1, (e ? e.v : 0) / Math.max(1, def.goal));
      if (!best || frac > best.frac) best = { id: def.id, name: def.name, desc: def.desc, icon: def.icon, value: e ? Math.min(e.v, def.goal) : 0, goal: def.goal, frac };
    }
    return best;
  },
});
