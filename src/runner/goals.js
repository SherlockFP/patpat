// Pure helpers for the run-goal layer (checkpoints, record chase, Yeti rage, additive score multiplier).
// No DOM / THREE here so they can be smoke-tested in node.

/** In-run score multiplier: everything adds to 1 and the in-run part is capped; permanent progression (`keep`) sits on top. */
export function scoreMult(tier, flow, chain, danger, risk, keep = 0, cap = 8) {
  return Math.round((Math.min(cap, 1 + tier + flow + chain + danger + risk) + keep) * 10) / 10;
}

/** near-miss chain → bonus (replaces the old ×2/×3/×5) */
export const chainBonus = (c) => (c >= 8 ? 3 : c >= 5 ? 2 : c >= 3 ? 1 : 0);

/** Yeti closeness → bonus: +1 while a stumble window is open (the Yeti is right behind you), else 0 */
export const dangerBonus = (stumbling) => (stumbling ? 1 : 0);

/** Coins for crossing checkpoint number n (1 = first layer boundary); a CLEAN layer (no crash since the last checkpoint) pays double. */
export const checkpointReward = (n, per = 25, clean = false) => per * Math.min(Math.max(1, n), 8) * (clean ? 2 : 1);


/**
 * Hunger: how fast the ball melts, in size tiers per second.
 * (base + perTier * tier) grows with distance (up to +meltGrow after `ramp` m); `k` scales it (campaign is gentler).
 */
export function meltRate(tier, s, cfg, k = 1) {
  return (cfg.meltBase + cfg.meltPerTier * tier) * (1 + cfg.meltGrow * Math.min(1, Math.max(0, s) / cfg.meltRamp)) * k;
}

/**
 * Goal strip state at distance s. Fills `out` { mode: 'cp' | 'rec', val, frac }:
 *   rec = record within `near` metres (val = metres left, rounded up to 10; frac fills as you close in),
 *   cp  = next checkpoint (val = its distance; frac = progress through the current layer).
 */
export function goalFor(s, layerLen, best, passed, near, out) {
  const left = best - s;
  if (!passed && best >= 50 && left <= near) {
    out.mode = 'rec';
    out.val = Math.max(10, Math.ceil(left / 10) * 10);
    out.frac = Math.min(1, Math.max(0, 1 - left / near));
    return out;
  }
  const k = Math.floor(Math.max(0, s) / layerLen);
  out.mode = 'cp';
  out.val = (k + 1) * layerLen;
  out.frac = (s - k * layerLen) / layerLen;
  return out;
}

// ---------- feel helpers (pure; scripts/check-feel.mjs) ----------

/** A turn swipe made up to this many seconds before its window opens is held and fires the moment it opens (never dropped). */
export const TURN_BUF = 0.12;
/** Where a turn lands in its window, f = (s - windowStart) / (cornerS - windowStart): before PERFECT_F0 it is early, up to LATE_F0 perfect, after that (and past the corner) late. */
export const TURN_PERFECT_F0 = 0.5;
export const TURN_LATE_F0 = 0.9;

/** True when a swipe at track position `s` falls inside the buffer just before a turn window that opens at `sA`. */
export const turnBuffered = (s, sA, vs) => s < sA && s >= sA - Math.max(1, vs) * TURN_BUF;

/** 0 early / 1 perfect / 2 late. */
export const turnGrade = (f) => (f >= TURN_LATE_F0 ? 2 : f >= TURN_PERFECT_F0 ? 1 : 0);

/** Score points (x mult), flow and hit-pause seconds of a turn; `streak` = perfect turns in a row before this one. */
export function turnReward(g, streak = 0) {
  if (g === 1) return { pts: 250 + 50 * Math.min(4, Math.max(0, streak)), flow: 8, stop: 0.05 };
  if (g === 2) return { pts: 150, flow: 5, stop: 0 };
  return { pts: 100, flow: 4, stop: 0 };
}

/** Tier of the HUD combo chip (5 / 10 / 20 / 50): the 3D feedback grows in the same steps as the number on screen. */
export const comboLevel = (n) => (n >= 50 ? 4 : n >= 20 ? 3 : n >= 10 ? 2 : n >= 5 ? 1 : 0);

/** FLOW STATE: seconds granted when the combo reaches tier L (it starts at tier 2); 0 below. */
export const flowStateSecs = (L) => (L >= 4 ? 8 : L === 3 ? 7 : L === 2 ? 6 : 0);

/**
 * The multiplier counted in whole steps (called every frame: returns a number, allocates nothing). `top` = the highest step already
 * announced, -1 before the first look. Returns the new top: announce when it is higher than the old one (and the old one was >= 0).
 * A fall of a whole step re-arms it; a flicker around a step stays quiet.
 */
export function multStep(m, top) {
  const k = Math.floor(m);
  if (top < 0 || k > top) return k;
  return k < top - 1 ? k : top;
}

/**
 * ÇIĞ RÜZGÂRI: deterministic crosswind schedule (so the obstacle spawner and the runner agree). From 1500 m, one slot per 520 m,
 * 75% of them hold a gust (95-150 m, ~4-6 s). Returns the shared { s0, s1, dir } (dir -1 / +1 = the side it blows toward) or null.
 */
const _gust = { s0: 0, s1: 0, dir: 1 };
const gh = (k, n) => { const x = Math.sin(k * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
export function gustAt(s, lead = 0) {
  if (s + lead < 1500) return null;
  const k = Math.floor((s + lead - 1500) / 520);
  for (let kk = k; kk >= Math.max(0, k - 1); kk--) {
    if (gh(kk, 1) > 0.75) continue;
    const s0 = 1500 + kk * 520 + 120 + gh(kk, 2) * 220, s1 = s0 + 95 + gh(kk, 3) * 55;
    if (s + lead >= s0 - 4 && s <= s1 + 4) { _gust.s0 = s0; _gust.s1 = s1; _gust.dir = gh(kk, 4) < 0.5 ? -1 : 1; return _gust; }
  }
  return null;
}

// ---------- score read-out (death screen) ----------

/** Round scores a player chases once the record is theirs (a new best has no "points left"). */
export const SCORE_STEPS = [500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000];

export { isScoreRecord } from './ladder.js';

/** The ONE next goal on the death screen: below the record = { k: 'rec', val: points that beat it }, else { k: 'next', val: the next round score }. */
export function nextGoal(score, best) {
  if (best > 0 && score <= best) return { k: 'rec', val: best - score + 1 };
  for (let i = 0; i < SCORE_STEPS.length; i++) if (SCORE_STEPS[i] > score) return { k: 'next', val: SCORE_STEPS[i] };
  return { k: 'next', val: (Math.floor(score / 1e6) + 1) * 1e6 };
}

// ---------- Yeti on screen / score record (pure) ----------

/** Scale (0.25..1) that keeps the Yeti at most ~`frac` of the view height: d3 = distance camera -> Yeti (m), fovDeg = vertical fov, H = its full height (m). */
export const yetiFit = (d3, fovDeg, H, frac = 0.2) => Math.min(1, Math.max(0.25, (2 * frac * d3 * Math.tan(fovDeg * Math.PI / 360)) / H));

/** How far (0..1) the Yeti slides to the far side of the track: full when it is within 4.5 m of the camera, none from 9.5 m. */
export const yetiSide = (dCam) => Math.min(1, Math.max(0, (9.5 - dCam) / 5));

/** "To the record" in METRES from a SCORE record: the points left, turned into metres at this run's own points-per-metre. 0 = unknown (too early). */
export const recordEqDist = (s, score, bestScore) => (s >= 50 && score > 0 ? s + (bestScore - score) * s / score : 0);

// ---------- goal chain (endless): always one visible goal ----------

/** ÇIĞ-only mission ids: they cannot advance in Rush (backs up rows without `modes`). */
const CIG_ONLY = { cigtier: 1, cigtons: 1, cigdist: 1, swallow: 1, stars: 1, destroy: 1 };
const EASY = { jump: 5, coins: 4, dist: 4, stomp: 3, smash: 3, buffs: 2 };
/** The open mission closest to done in `rows` (meta.missions(): { text, value, goal, done }): highest value / goal, a tie keeps the first. null when none is open. Allocates nothing. */
export function pickMission(rows, skip) {
  let best = null, bf = -1;
  if (!rows) return null;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.done || (skip && r.id === skip) || r.modes === 'cig' || CIG_ONLY[r.id] || !(r.goal > 0)) continue;
    const f = r.value / r.goal + (EASY[r.id] || 0) * 1e-3;   // (a tie at 0 goes to the mission that moves early: jump, flakes, distance; never the rare 'turn')
    if (f > bf) { bf = f; best = r; }
  }
  return best;
}
export const missionFrac = (r) => (r && r.goal > 0 ? Math.min(1, Math.max(0, r.value / r.goal)) : 0);
/** How many missions of the set are still open. */
export function missionsLeft(rows) {
  let n = 0;
  if (rows) for (let i = 0; i < rows.length; i++) if (rows[i] && !rows[i].done) n++;
  return n;
}
/** Result-card mission line: "3 yaratık ez (1/3) · 2 kaldı"; the "to go" comes from the SAME value/goal pair as the (x/3), never from the open-mission count. */
export function missionResultText(r, tr = (s) => s) {
  const v = Math.max(0, Math.floor(r.value || 0)), rem = Math.max(0, r.goal - v);
  return tr(r.text) + ' (' + v + '/' + r.goal + ')' + (v > 0 && rem > 0 ? ' · ' + rem + ' ' + tr('kaldı') : '');
}
/** What finishing the set pays: the permanent multiplier +1 (30 is meta's ceiling). */
export const nextMult = (m) => Math.min(30, Math.max(1, Math.round(m) || 1) + 1);
/** Run-start line (shown ~2 s): "GÖREV: 3 yaratık ez (1/3) · ÇARPAN x4". `tr` translates the parts, so the line is built in the player's language. */
export const missionLine = (r, mult, tr = (s) => s) => `${tr('GÖREV:')} ${tr(r.text)} (${r.value}/${r.goal})${mult > 0 ? ` · ${tr('ÇARPAN')} x${mult}` : ''}`;
/** Postcard moment: "KARTPOSTAL: Volkan 5/14". */
export const postcardLine = (name, n, total, tr = (s) => s) => `${tr('KARTPOSTAL:')} ${tr(name)} ${n}/${total}`;
/** Which ONE goal the death screen names: the record gap when it is within reach (>= 75% of it) or when no mission is open, else the closest mission, else the next round score. */
export function deathGoalKind(ng, score, best, row) {
  if (ng.k === 'rec' && (!row || score >= best * 0.75)) return 'rec';
  return row ? 'mission' : ng.k;
}

/** The ONE nearest miss of a run: the candidate { kind, text, missing, frac } with the smallest missing share, never the same kind a third time in a row (hist = the last two kinds, newest first) while there is another. */
export function pickMiss(cands, hist = []) {
  const ban = hist[0] && hist[0] === hist[1] ? hist[0] : null;
  let best = null, spare = null;
  for (const c of cands) {
    if (!c || !(c.missing > 0) || !(c.frac >= 0) || c.frac >= 1) continue;
    if (c.kind === ban) { spare = c; continue; }
    if (!best || c.frac > best.frac) best = c;
  }
  return best || spare;
}

// ---------- YETİ RUSH chapters (PLAN_V3 §9) ----------
// A run is a chain of named chapters (~500-700 m) with one signature rule each. The plan is a pure function of (seed, best distance):
// the track generator, the obstacle spawner and the runner all ask chapterAt(s) and always agree. Rule fields are read by track.js
// (set: forced set piece, plain: only plain pieces, gap: gap-piece chance, slalom) and obstacles.js (dens, pat / own: row-pattern weights,
// fog / wind: chance on plain pieces, pads: jump-pad chance, slide: ice strips, bonus: coin rain with no rows); runner.js (spd, pin, duel, lights).
// (first 8 are fixed: Yamaç, Orman, Sakura, Buz Tüneli, Volkan, Ray, Çığ, Düello)
// Replaced by a chapter of existing pieces (a whole new system each): "Gece Koşusu" (no night grade) -> YAY TARLASI, "Kızak" (rideable sled) -> BUZ KAYDIRAĞI.
export const CHAPTERS = [
  { id: 'yamac', name: 'YAMAÇ', unlock: 0, biome: 'snow', intro: 'Zıpla, eğil, şerit değiştir.' },
  { id: 'orman', name: 'ORMAN SLALOMU', unlock: 0, biome: 'forest', intro: 'Ağaç kapılarından sağa sola kay.', slalom: 1, gates: 0.95, pat: { phrase: 2.2, single: 1.2, _: 0.6 } },
  { id: 'tunel', name: 'BUZ TÜNELİ', unlock: 600, biome: 'icecave', intro: 'Tünelde duvarlara tırman, sarkıtlardan eğil.', set: 'tube', plain: 1 },
  { id: 'ray', name: 'RAY HATTI', unlock: 1200, biome: 'town', ground: { tileA: 0x9aa4b0, tileB: 0x808a98, edge: 0xd8e0ea, glow: 0xffd23f, under: 0x333a44 }, intro: 'Raylara bin, raydan raya atla.', pat: { rail: 8, _: 0.4 }, own: ['rail'], gap: 0.3 },
  { id: 'cig', name: 'ÇIĞ KAÇIŞI', unlock: 1800, biome: 'snow', intro: 'Çığ arkanda: durma, engel az.', plain: 1, dens: 0.55, spd: 1.1, pin: 6.5 },
  { id: 'duello', name: 'YETİ DÜELLOSU', unlock: 2400, biome: 'aurora', ground: { tileA: 0x6a5a8a, tileB: 0x57487a, edge: 0xc8a8ff, glow: 0xe0c8ff, under: 0x261c40 }, intro: 'Yeti kaya atıyor: 3 kıl payı onu sersemletir.', plain: 1, dens: 0.6, duel: 1, len: 680 },
  { id: 'damar', name: 'ALTIN DAMAR', unlock: 0, intro: 'Engel yok: kar tanesi yağıyor!', plain: 1, bonus: 1 },
  { id: 'sis', name: 'SİS VADİSİ', unlock: 3000, biome: 'bamboo', ground: { tileA: 0xb4b8c8, tileB: 0x9a9eb4, edge: 0xe6e8f4, glow: 0xffffff, under: 0x3c4056 }, intro: 'Görüş kısa: kenardaki ışıkları izle.', plain: 1, fog: 0.9, lights: 1 },
  { id: 'rampa', name: 'KAYAK RAMPALARI', unlock: 3600, biome: 'snow', intro: 'Art arda rampalar: havada kal, bonus kap.', set: 'skiJump', plain: 1 },
  { id: 'ruzgar', name: 'TERS RÜZGÂR', unlock: 4200, biome: 'istanbul', intro: 'Rüzgâr seni yana iter: şeridini tut.', plain: 1, wind: 0.9 },
  { id: 'yay', name: 'YAY TARLASI', unlock: 5000, biome: 'pirate', intro: 'Yaylara bas, havadaki kar tanelerini topla.', plain: 1, pads: 0.9 },
  { id: 'kaydirak', name: 'BUZ KAYDIRAĞI', unlock: 6000, biome: 'glacier', ground: { tileA: 0xb6e6ff, tileB: 0x92d2f6, edge: 0xffffff, glow: 0xe8faff, under: 0x3a78b0 }, intro: 'Buzda hızlan: dönüşler genişler.', plain: 1, dens: 0.7, slide: 1 },
  // ground: the track colours of a chapter (tileA / tileB top, edge, glow, under; runner.js groundPal over the biome's palette): consecutive chapters differ underfoot, not only in the sky.
  // Chapters 7+ (TOUR): each brings one NEW rule. word = the one-word label shown the first time per run; look = sky backdrop (public/sky) + radio tint (colour, strength).
  // zone: the track.zoneAt rule of a whole chapter (lasers / missiles / movers); lowg: half gravity; rain: boulders fall with a landing disc; boost: chance of a speed strip per plain piece.
  { id: 'ay', name: 'AY ZIPLAMASI', unlock: 0, biome: 'moon', ground: { tileA: 0xcfd3ee, tileB: 0xaeb4dc, edge: 0x9fb0ff, glow: 0xdfe6ff, under: 0x2a3258 }, intro: 'Yerçekimi yarıya indi: uzun uç, bol yay.', plain: 1, pads: 0.9, dens: 0.6, lowg: 1, word: 'AY!', look: { sky: 'night', tint: 0x8fb4ff, tk: 0.25 } },
  { id: 'ekspres', name: 'EKSPRES', unlock: 0, biome: 'kapadokya', ground: { tileA: 0xbfa387, tileB: 0xa08566, edge: 0xffb27a, glow: 0xffd2a0, under: 0x4a3626 }, intro: 'Karşıdan tren geliyor: boş şeride geç ya da çatısına zıpla.', plain: 1, nojunc: 1, pat: { oncoming: 8, train: 3, _: 0.4 }, own: ['oncoming'], sig: 'oncoming', word: 'TREN!', look: { sky: 'canyon', tint: 0xff9a6a, tk: 0.18 } },
  { id: 'kopru', name: 'ÇÖKEN KÖPRÜ', unlock: 0, biome: 'glacier', ground: { tileA: 0xd6efff, tileB: 0xb0d8f4, edge: 0x6fc8ff, glow: 0xbff0ff, under: 0x3a6ca4 }, intro: 'Köprü çatlıyor: durma, boşlukta zıpla.', set: 'iceBridge', gap: 0.35, plain: 1, dens: 0.5, word: 'ÇÖKÜYOR!', look: { sky: 'dawn', tint: 0xbfe3ff, tk: 0.2 } },
  { id: 'lazer', name: 'BUZ LAZERLERİ', unlock: 0, biome: 'neon', ground: { tileA: 0x6a4896, tileB: 0x56387c, edge: 0xff2a6a, glow: 0xff5a8a, under: 0x1a0e2c }, intro: 'Lazer kapıları: açık aralıktan geç.', plain: 1, zone: 'lasers', sig: 'laser', word: 'LAZER!', look: { sky: 'night', tint: 0xff2a6a, tk: 0.3 } },
  { id: 'fuze', name: 'FÜZE YAĞMURU', unlock: 0, biome: 'volcano', ground: { tileA: 0x5c3030, tileB: 0x482222, edge: 0xff6a3a, glow: 0xffa060, under: 0x241010 }, intro: 'Füzeler şeritlere iniyor: kırmızı işarete dikkat.', plain: 1, dens: 0.8, zone: 'missiles', sig: 'missile', word: 'FÜZE!', look: { sky: 'canyon', tint: 0xff5a3a, tk: 0.22 } },
  { id: 'hareket', name: 'HAREKETLİ ENGELLER', unlock: 0, biome: 'istanbul', ground: { tileA: 0xeed89c, tileB: 0xd8bf80, edge: 0xffd36a, glow: 0xfff0b0, under: 0x7a6038 }, intro: 'Engeller yana kayıyor: boşluğu kolla.', plain: 1, zone: 'movers', sig: 'mover', word: 'KAY!', look: { sky: 'dawn', tint: 0xffd36a, tk: 0.2 } },
  { id: 'heyelan', name: 'HEYELAN', unlock: 0, biome: 'kapadokya', ground: { tileA: 0x92929c, tileB: 0x777782, edge: 0xd8d8e4, glow: 0xffd8a8, under: 0x34343e }, intro: 'Kayalar yağıyor: kırmızı daireden uzak dur.', plain: 1, dens: 0.5, rain: 1, word: 'KAYA!', look: { sky: 'canyon', tint: 0x8a6a50, tk: 0.3 } },
  { id: 'turbo', name: 'HIZ ŞERİDİ', unlock: 0, biome: 'carnival', ground: { tileA: 0x2ab4d6, tileB: 0x1c98c0, edge: 0xffffff, glow: 0x7af4ff, under: 0x0e4a6a }, intro: 'Hız şeritleri: hızlan, ama engellere dikkat.', plain: 1, spd: 1.12, pads: 0.5, dens: 0.8, boost: 0.8, word: 'HIZ!', look: { sky: 'night', tint: 0x00e5ff, tk: 0.25 } },
  // Themed chapters: `biome` pins the track biome (props, music, look) for the chapter; the sky backdrop is one of the AI panoramas in public/sky.
  // VOLKAN: lava cracks (gap pieces) to jump + falling embers (the rain hook), red-black track.  SAKURA: calm fast flow, spring pads and long flake arcs to hop along (hops).
  // NEON ŞEHİR: dense traffic (oncoming trains in neon colours) + speed strips.  UZAY: half gravity, long jumps over gaps (floating platforms), dark track with bright edges.
  { id: 'volkan', name: 'VOLKAN', unlock: 0, biome: 'volcano', ground: { tileA: 0x2c1f22, tileB: 0x1d1416, edge: 0xff5a1a, glow: 0xff8a2a, under: 0x1a0805 }, intro: 'Yerde lav çatlakları: zıpla. Gökten kor yağıyor.', plain: 1, gap: 0.3, rain: 1, dens: 0.6, len: 500, pat: { low: 2, single: 1.2, duck: 0.6, phrase: 1, _: 0.7 }, word: 'LAV!', look: { sky: 'volcano', tint: 0xff5a2a, tk: 0.25 } },
  { id: 'sakura', name: 'SAKURA', unlock: 0, biome: 'sakura', ground: { tileA: 0xf4b6cc, tileB: 0xe79ab8, edge: 0xffe6f0, glow: 0xffd0e4, under: 0x8a3a5a }, intro: 'Sakura akışı: yaylara bas, kar tanesi yaylarında zıpla zıpla hızlan.', plain: 1, pads: 0.7, hops: 1, spd: 1.1, len: 500, boost: 0.4, pat: { rest: 3, single: 0.7, low: 0.9, _: 0.35 }, word: 'AKIŞ!', look: { sky: 'sakura', tint: 0xffa8c8, tk: 0.2 } },
  { id: 'neon', name: 'NEON ŞEHİR', unlock: 0, biome: 'neon', ground: { tileA: 0x1b1440, tileB: 0x120d30, edge: 0x00e5ff, glow: 0xff3ad8, under: 0x07041a }, intro: 'Yoğun trafik: karşıdan araçlar geliyor, hız şeritlerini kap.', plain: 1, nojunc: 1, len: 450, pat: { oncoming: 6, train: 4, mover: 1, _: 0.4 }, own: ['oncoming'], sig: 'oncoming', boost: 0.9, word: 'TRAFİK!', look: { sky: 'neon', tint: 0xff3ad8, tk: 0.25 } },
  { id: 'uzay', name: 'UZAY', unlock: 0, biome: 'moon', ground: { tileA: 0x1a1c34, tileB: 0x12142a, edge: 0x7af4ff, glow: 0xb89bff, under: 0x04050c }, intro: 'Düşük yerçekimi: uzun uçuşlar, yüzen platformlar arası boşluklar.', plain: 1, lowg: 1, gap: 0.3, pads: 0.5, dens: 0.6, len: 450, word: 'UZAY!', look: { sky: 'space', tint: 0x8a6aff, tk: 0.22 } },
  // Rush pass: six chapters built on mechanics borrowed from other games. dash: the panel -> spring -> panel chain (Sonic); curves: bends everywhere (drift); board: a hoverboard flight at the start (Subway Surfers);
  // chase: a boulder chase opens the chapter (Crash Bandicoot); crowd: critters swallowed, not stomped (Katamari).
  { id: 'gp', name: 'BUZ PİSTİ', unlock: 0, biome: 'glacier', ground: { tileA: 0xdadae6, tileB: 0x4a4a5c, edge: 0xff3a3a, glow: 0xffd23f, under: 0x22222e }, intro: 'Virajda parmağını basılı tut, bırak: drift hızlanması!', plain: 1, curves: 1, dash: 1, pads: 0.3, boost: 0.5, dens: 0.7, spd: 1.08, len: 520, word: 'DRİFT!', look: { sky: 'canyon', tint: 0xff9a3a, tk: 0.22 } },
  { id: 'halka', name: 'HALKA ADASI', unlock: 0, biome: 'greenhill', ground: { tileA: 0xf2d88a, tileB: 0xe0c070, edge: 0x6adf7a, glow: 0xffe27a, under: 0x6a5a22 }, intro: 'Çarpsan kar taneleri saçılır: topla! Halkalar, pedler, yaylar.', plain: 1, dash: 1, pads: 0.3, boost: 0.7, dens: 0.7, spd: 1.1, len: 560, word: 'HALKA!', look: { sky: 'dawn', tint: 0xffe27a, tk: 0.25 } },
  { id: 'gokyuzu', name: 'GÖKYÜZÜ OTOBANI', unlock: 0, biome: 'carnival', ground: { tileA: 0x9ad8ff, tileB: 0x6fb4ee, edge: 0xffffff, glow: 0xb8f0ff, under: 0x0e1a44 }, intro: 'Hoverboard ile havalan: kar tanelerini topla, boşluklara dikkat.', plain: 1, board: 1, gap: 0.4, pads: 0.4, dens: 0.6, len: 520, word: 'GÖKYÜZÜ!', look: { sky: 'neon', tint: 0x6af0ff, tk: 0.3 } },
  { id: 'tapinak', name: 'TAPINAK KAÇIŞI', unlock: 0, biome: 'desert', ground: { tileA: 0xc89a5a, tileB: 0xae8044, edge: 0xffb050, glow: 0xffd080, under: 0x4a2c14 }, intro: 'Dev kaya arkandan geliyor: durma, engellere tek zıpla!', plain: 1, chase: 1, nojunc: 1, dens: 0.85, len: 600, pat: { low: 2, single: 1.4, _: 0.5 }, word: 'KAÇ!', look: { sky: 'volcano', tint: 0xff7a3a, tk: 0.25 } },
  { id: 'magara', name: 'MAĞARA TIRMANIŞI', unlock: 0, biome: 'icecave', ground: { tileA: 0x4a5a88, tileB: 0x384670, edge: 0x9ae8ff, glow: 0xb8c8ff, under: 0x0a1030 }, intro: 'Düşük yerçekimi: yaydan yaya zıpla, yüksel!', plain: 1, lowg: 1, pads: 0.9, gap: 0.4, dens: 0.6, len: 500, word: 'YÜKSEL!', look: { sky: 'space', tint: 0x9ab0ff, tk: 0.28 } },
  { id: 'kalabalik', name: 'KALABALIK TOPU', unlock: 0, biome: 'candy', ground: { tileA: 0xf8d0e0, tileB: 0xeeb8d0, edge: 0xffffff, glow: 0xffe6f2, under: 0x9a4a70 }, intro: 'Yaratıkların üstünden geç: topa yapışırlar, top büyür!', plain: 1, crowd: 1, dens: 0.4, len: 520, word: 'YAPIŞTI!', look: { sky: 'sakura', tint: 0xffc0dc, tk: 0.2 } },
  // REGION CHAPTERS (worlds.js): each has one rule of its own, its own roadside and its own sound. awn / organ / doors: the row layout, dress: the scenery, mirror: the twin.
  { id: 'tente', name: 'TENTE PAZARI', unlock: 0, biome: 'town', ground: { tileA: 0xeaded0, tileB: 0xd8c6b6, edge: 0xe0503a, glow: 0xffc84a, under: 0x5a3a40 }, intro: 'Tentelere bas: birinden ötekine sek, yerde kalma!', plain: 1, awn: 1, dress: 'tente', dens: 0.4, len: 480, word: 'HOPLA!', look: { sky: 'dawn', tint: 0xffa870, tk: 0.24 } },
  { id: 'ikiz', name: 'AYNA GÖLÜ', unlock: 0, biome: 'glacier', ground: { tileA: 0xf8e2ea, tileB: 0xe8c8da, edge: 0xc05a8c, glow: 0xffd8ec, under: 0x7a466a }, intro: 'Aynadaki ikizin de topluyor: iki tarafı da kolla!', plain: 1, mirror: 1, dress: 'ikiz', dens: 1.6, len: 500, word: 'İKİZ!', look: { sky: 'sakura', tint: 0xff9ac0, tk: 0.26 } },
  { id: 'kapi', name: 'TAŞ KAPI', unlock: 0, biome: 'kapadokya', ground: { tileA: 0xe6c9a6, tileB: 0xd2b08a, edge: 0x8a5632, glow: 0xffc870, under: 0x3a2416 }, intro: 'Taş kapılar yuvarlanıyor: açık şeridi seç. Küçük toplar kestirmeye sığar!', plain: 1, doors: 1, dress: 'kapi', dens: 0.4, len: 500, word: 'KAPI!', look: { sky: 'canyon', tint: 0xc07040, tk: 0.28 } },
  { id: 'org', name: 'BUZ ORGU', unlock: 0, biome: 'icecave', ground: { tileA: 0x8fc2e4, tileB: 0x74aad2, edge: 0xc8f4ff, glow: 0x7ff4ff, under: 0x0c2a48 }, intro: 'Borular ritimle yükseliyor: halkası yanan şeritten kaç!', plain: 1, organ: 1, dress: 'org', dens: 0.4, len: 480, word: 'RİTİM!', look: { sky: 'space', tint: 0x60c8ff, tk: 0.24 } },
];
export const REGION_IDS = ['tente', 'ikiz', 'kapi', 'org'];
export const CHAPTER_BY_ID = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
export const CHAPTER_FIXED = ['yamac', 'orman', 'sakura', 'tunel', 'volkan', 'ray', 'cig', 'duello'];
// The tour: chapters 1-6 are fixed (a duel at 6); then every new rule once. After it (n > TOUR.length) REMIX chapters join two rule sets (A x B) without repeating the previous id.
export const TOUR = ['yamac', 'orman', 'sakura', 'tunel', 'volkan', 'ray', 'cig', 'duello', 'tente', 'ikiz', 'kapi', 'org', 'ekspres', 'halka', 'ay', 'gp', 'neon', 'gokyuzu', 'lazer', 'tapinak', 'kopru', 'kalabalik', 'uzay', 'magara', 'fuze', 'hareket', 'heyelan', 'turbo', 'rampa', 'sis', 'yay', 'ruzgar', 'kaydirak'];      // (SAKURA 3rd and VOLKAN 5th: two themed chapters inside the first 3 km)
export const REMIX_POOL = ['ekspres', 'volkan', 'sakura', 'neon', 'uzay', 'kopru', 'lazer', 'fuze', 'hareket', 'heyelan', 'turbo', 'ay', 'sis', 'ruzgar', 'rampa', 'yay', 'kaydirak', 'ray', 'tunel', 'gp', 'halka', 'gokyuzu', 'magara', 'kalabalik', 'tente', 'ikiz', 'kapi', 'org'];
export const BONUS_EVERY = 4;       // an ALTIN DAMAR interlude after every 4th chapter (it is not numbered)
export const BONUS_SECS = 10;
export const SPRINT_SECS = 4, SPRINT_K = 1.18;      // SPRINT: +18 % pace on a wide clear stretch full of flakes
export const FORK_SECS = 2.1;       // YOL AYRIMI: seconds of straight, empty road in front of the corner (at the design speed), behind 45 m of settling
export const FORK_ARM = 44;         // metres of the side road (corner + run-out) in front of the new world's portal
const ch1 = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7 + 7.7) * 43758.5453; return x - Math.floor(x); };

// TOUR REMIX: after the first 3 runs chapters 3+ are a seeded shuffle of the tour types the best distance has unlocked (still-locked ones follow in tour
// order, so the tour keeps every type once). Never the same biome twice in a row, themed (look) chapters at least 2 apart where the deck allows it.
export const TOUR_FIXED_RUNS = 3;
export function tourRemix(seed, best) {
  const rest = TOUR.slice(2), deck = rest.filter((id) => CHAPTER_BY_ID[id].unlock <= best), locked = rest.filter((id) => CHAPTER_BY_ID[id].unlock > best);
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(ch1(seed % 8191, i + 300) * (i + 1)) % (i + 1); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  const out = TOUR.slice(0, 2), THEMED = new Set(['volkan', 'sakura', 'neon', 'uzay', 'tente', 'ikiz', 'kapi', 'org']);
  let lastT = -9;
  while (deck.length) {
    const prevB = CHAPTER_BY_ID[out[out.length - 1]].biome, okB = (id) => CHAPTER_BY_ID[id].biome !== prevB, okT = (id) => !THEMED.has(id) || out.length - lastT > 2;
    let k = deck.findIndex((id) => okB(id) && okT(id)); if (k < 0) k = deck.findIndex(okB); if (k < 0) k = 0;
    if (THEMED.has(deck[k])) lastT = out.length;
    out.push(deck.splice(k, 1)[0]);
  }
  return out.concat(locked);
}

/**
 * The chapter plan of one run. at(s) returns a shared segment { n, id, def, s0, s1, bonus, i } (n = chapter number, the bonus interlude keeps the number of the
 * chapter before it), extending the plan lazily; nothing is allocated per call once the segment exists. speedFn(s) sizes the 10 s bonus.
 * Types unlock by the best distance (or the distance the run has reached: a chapter that starts at s can use every type unlocked <= max(best, s)).
 */
export class ChapterPlan {
  /** runs: finished Rush runs (0 for the daily and sims). first: the chapter a BÖLÜM N'DEN BAŞLA run opens with (its number, rules and length; the run still starts at s = 0).
   *  o: { len1 (length of chapter 1), lenK (chapter length factor), sprint (a 4 s SPRINT opens every chapter from the 2nd on), fork (forks.js makeFork: YOL AYRIMI, a route choice before every chapter from the 2nd on), seen(id), letter }. */
  constructor(seed = 1, best = 0, speedFn = () => 20, runs = 0, first = 1, o = {}) {
    this.seed = seed >>> 0; this.best = Math.max(0, +best || 0); this.speedFn = speedFn; this.segs = []; this._c = 0; this._n = 0; this._i = 0; this.first = Math.max(1, first | 0); this.o = o;
    this.order = runs > TOUR_FIXED_RUNS ? tourRemix(this.seed, this.best) : TOUR;
    if (o.fork) {      // (its own copy: a taken side road trades places with the planned chapter, so the tour still meets every type once)
      this.order = this.order.slice();
      if (runs > TOUR_FIXED_RUNS) { const O = this.order, j = 2 + Math.floor(ch1(this.seed % 8191, 555) * 5); if (CHAPTER_BY_ID[O[j]].biome !== 'snow' && CHAPTER_BY_ID[O[j]].unlock <= this.best) [O[1], O[j]] = [O[j], O[1]]; }      // (chapter 2 differs from run to run too)
      // NEVER SEEN FIRST: from the second run on, chapter 2 is a place this player has not met (the region chapters first), so there is something new within the first minute
      if (runs > 0 && o.seen) {
        const O = this.order, fresh = REGION_IDS.concat(O.slice(1)).find((id) => CHAPTER_BY_ID[id].unlock <= this.best && !o.seen(id));
        const j = O.indexOf(fresh);
        if (j > 1) [O[1], O[j]] = [O[j], O[1]];
      }
    }
  }

  /** chapter def for number n: the tour, then seeded A x B remixes (merged once here, cached in the segment; one zone / set at most: B's wins). */
  _def(n, prevId) {
    if (n <= this.order.length) return CHAPTER_BY_ID[this.order[n - 1]];
    const P = REMIX_POOL, i = Math.floor(ch1(this.seed % 9973, n) * P.length) % P.length;
    let j = Math.floor(ch1(this.seed % 7907, n + 9) * (P.length - 1)) % (P.length - 1); if (j >= i) j++;
    let A = CHAPTER_BY_ID[P[i]], B = CHAPTER_BY_ID[P[j]];
    if (B.id === prevId) [A, B] = [B, A];      // never the same look / word as the chapter before
    const k = n - this.order.length;
    return Object.assign({}, A, B, { biome: A.biome, id: A.id + '+' + B.id, name: A.name + ' × ' + B.name, parts: [A.name, B.name], spd: Math.min(1.25, (B.spd || 1) * (1 + 0.015 * k)), len: 0 });
  }

  _grow() {
    const last = this.segs[this.segs.length - 1], s0 = last ? last.s1 : 0;
    let seg;
    const real = this.lastChapter();
    if (last && last.fork) {      // the road taken
      const F = last.fork, O = F.opts[F.pick], n = real.n + 1;
      if (O.oi > n - 1) [this.order[n - 1], this.order[O.oi]] = [this.order[O.oi], this.order[n - 1]];
      seg = this._chapter(n, O.def, s0, F.arm); seg.pay = O.pay;
    } else if (this.o.fork && real && !(real === last && real.n % BONUS_EVERY === 0) && real.def.biome !== 'icecave') {      // YOL AYRIMI (not in the ice cave: its arch is built from straight cross-sections)
      seg = { n: real.n, id: 'yol', def: { biome: real.def.biome, ground: real.def.ground, plain: 1, nojunc: 1 }, s0, s1: s0 + Math.round(45 + FORK_SECS * 1.1 * this.speedFn(s0 + 60)), bonus: true, i: this.segs.length, fork: Object.assign(this.o.fork(this, real.n + 1, real, s0), { arm: FORK_ARM }) };
    } else if (last && !last.bonus && last.n % BONUS_EVERY === 0) {
      seg = { n: last.n, id: 'damar', def: CHAPTER_BY_ID.damar, s0, s1: s0 + Math.round(BONUS_SECS * this.speedFn(s0 + 60)), bonus: true, i: this.segs.length };
    } else {
      const n = last ? last.n + 1 : this.first;
      seg = this._chapter(n, this._def(n, real ? real.id : ''), s0, 0);
    }
    // a route choice comes right behind this chapter: track.js ends its landmark jump early enough for rows in between
    if (!seg.bonus) seg.forkNext = !!this.o.fork && seg.def.biome !== 'icecave' && seg.n % BONUS_EVERY !== 0;
    if (seg.forkNext && seg.n <= 2) seg.s1 += Math.round(2.8 * this.speedFn(seg.s1));      // (room between the chapter-end jump and the choice: track.js _lmStart)
    this.segs.push(seg);
  }

  lastChapter() { for (let i = this.segs.length - 1; i >= 0; i--) if (!this.segs[i].bonus) return this.segs[i]; return null; }

  /** the segment of chapter n from s0. arm: metres of side road before anything else. sp: [a, b] the SPRINT stretch; r0: where the chapter's own rows begin. */
  _chapter(n, def, s0, arm) {
    // 1-2: 350 m, 3-6: 500-700 m, 7+: about 16-22 s of play (450-750 m: something new at least every ~800 m, a bonus counts)
    const len = (n === 1 && this.o.len1) || (this.o.lenK || 1) * def.len || (this.o.lenK || 1) * (n <= 2 ? 350 : n <= 6 ? 500 + Math.floor(ch1(this.seed % 7919, n + 50) * 200) : Math.max(450, Math.min(750, Math.round((16 + ch1(this.seed % 7919, n + 50) * 6) * this.speedFn(s0 + 60)))));      // (lenK: the fast pace asks for longer chapters, or a third of each would be fork and sprint)
    const seg = { n, id: def.id, def, s0, s1: 0, bonus: false, i: this.segs.length, arm, sp: null, r0: s0 + arm };
    if (this.o.sprint && n >= 2 && !(def.chase || def.board || def.duel)) {      // (a chase, a hoverboard flight and the duel open with a show of their own)
      const a = s0 + (arm ? 16 : 40), v = 1.1 * this.speedFn(a + 60);
      seg.sp = [a, Math.round(a + SPRINT_SECS * SPRINT_K * v)]; seg.r0 = Math.round(seg.sp[1] + 0.7 * v);
    }
    seg.s1 = seg.r0 + Math.round(len);
    return seg;
  }

  /** the fork that starts at or after s inside the segment of s or right behind it, else null */
  forkAfter(s) { const c = this.at(s); if (c.fork || c.open) return c.fork ? c : null; const n = this.at(c.s1); return n.fork ? n : null; }

  at(s) {
    const S = this.segs;
    if (!S.length) this._grow();
    while (S[S.length - 1].s1 <= s) {
      const L = S[S.length - 1];
      if (L.fork && L.fork.pick < 0) return L.open || (L.open = { n: L.n, id: 'acik', def: L.def, s0: L.s1, s1: Infinity, bonus: true, open: true, i: L.i + 1 });      // nobody has chosen yet: the world past the fork does not exist
      this._grow();
    }
    let i = Math.min(this._i, S.length - 1);
    while (i > 0 && S[i].s0 > s) i--;
    while (S[i].s1 <= s) i++;
    this._i = i;
    return S[i];
  }
}

/** BÖLÜM N'DEN BAŞLA: where chapter n starts in a full run of this plan (the head start's pace offset), and its coin price. */
export const chapterStartS = (seed, best, runs, n, speedFn = (s) => 20) => { const p = new ChapterPlan(seed, best, speedFn, runs); let c = p.at(0); while (c.n < n || c.bonus) c = p.at(c.s1); return c.s0; };
export const startChapterPrice = (n) => 100 * Math.max(0, (n | 0) - 1);
/** "BÖLÜM 5'TEN BAŞLA" / "START AT CHAPTER 5" (the Turkish ablative follows the spoken number: 3'ten, 6'dan, 7'den, 40'tan ...) */
export function startChapterLabel(n, en = false) {
  if (en) return `START AT CHAPTER ${n}`;
  const d = n % 10, t = (n / 10 | 0) % 10, k = d ? d : t ? t : 1;      // the last spoken word: the units digit, else the tens, else yüz / bin
  const sfx = d ? ["'den", "'den", "'ten", "'ten", "'ten", "'dan", "'den", "'den", "'dan"][d - 1] : ["'dan", "'den", "'dan", "'tan", "'den", "'tan", "'ten", "'den", "'dan"][k - 1];
  return `BÖLÜM ${n}${(n % 100 === 0 ? "'den" : sfx).toUpperCase()} BAŞLA`;
}

/** The biome id a chapter run shows at s: every chapter pins one (CHAPTERS biome), the bonus interlude keeps the one before it. */
export const chapterBiome = (plan, s) => { const c = plan.at(s); let i = c.i; if (c.arm && s < c.s0 + c.arm) return chapterBiome(plan, c.s0 - 1); /* (a side road: the portal stands at its end) */ if (c.bonus) while (i > 0 && (i >= plan.segs.length || plan.segs[i].bonus)) i--; return (c.bonus ? plan.segs[i] : c).def.biome || null; };

/** Chapter-end pay: coins and XP grow with the chapter number (capped); a clean chapter (no crash) pays double. */
export const chapterReward = (n, clean) => { const k = clean ? 2 : 1, m = Math.min(8, Math.max(1, n | 0)); return { coins: 30 * m * k, xp: (12 + 4 * m) * k }; };

/** "BÖLÜM 3 · BUZ TÜNELİ" (the en_menus catch-all ^BÖLÜM (\d+) would turn it into "LEVEL 3 · BUZ TÜNELİ": the word is picked here, the name goes through `tr`). */
export const chapterLine = (n, name, tr = (s) => s, en = false) => `${en ? 'CHAPTER' : 'BÖLÜM'} ${n} · ${tr(name)}`;

// ---------- permanent upgrade hooks (PLAN_V3 §8.2): small, and the score share they add is capped ----------
export const UP_SCORE_CAP = 0.25;                 // upgrades add at most 25% to the score multiplier
export const upStartSize = (lv) => 0.15 * Math.min(5, Math.max(0, lv | 0));        // tiers added at the start (0..0.75)
export const upMeltMul = (lv) => 1 - 0.06 * Math.min(5, Math.max(0, lv | 0));      // melt rate x (1 .. 0.7)
export const upMagnet = (lv) => 0.35 * Math.min(5, Math.max(0, lv | 0));           // metres added to an active magnet's radius
/** The multiplier with its upgrade part limited: never more than (1 + cap) x what the same play earns without any upgrade. */
export const capUpgradeMult = (full, base, cap = UP_SCORE_CAP) => Math.min(full, base * (1 + cap));
/** Character level 1..5 (passive strength steps 0..4). */
export const charStep = (lv) => Math.min(4, Math.max(0, (lv | 0) - 1));
