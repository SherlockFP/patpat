import * as THREE from 'three';
import { t, getLang, KEYS } from '../i18n.js';
const UP = (s) => { const x = t(s); return x.toLocaleUpperCase(getLang() === 'en' ? 'en-US' : 'tr-TR'); };
const UPL = (s) => s.toLocaleUpperCase(getLang() === 'en' ? 'en-US' : 'tr-TR');
const NUM = (n) => Math.round(n).toLocaleString(getLang() === 'en' ? 'en-US' : 'tr-TR');
import { SpeedCues, calmMotion } from '../speedcues.js';
import { Track, flightDist, LANES, setLanes, SECS } from './track.js';
import { install as installWorldRun } from './worldrun.js';
import { Obstacles, merge } from './obstacles.js';
import { ABILITIES, SKINS, trailStyle } from '../skins.js';
import { fxOf, equipped, hopGeometry, Glyphs } from '../cosmetics.js';
import { buildYetiAcc } from '../accessories.js';
import { Environment, biomeAt, trackPalette, musicStyleAt } from './biomes.js';
import * as Biomes from './biomes.js';
import { BuffSet, BUFFS, rollBuff, BUFF_LEN, DESTRUCTION, destructionTier, RUN_PERK_BY_ID, rollPerks, synergyFor } from './perks.js';
import { music } from './music.js';
import { RhythmLane } from './rhythm.js';
import { patchMaterial } from '../shaders.js';
import { nfBall, ncOn, nearFade, nearCut } from './nearfade.js';
import { ppView, ppOcc } from './ppview.js';
import { cloneYeti, GLB } from '../glb.js';
import { isScoreRecord, gustAt, scoreMult, nextGoal, chainBonus, dangerBonus, checkpointReward, goalFor, meltRate, TURN_BUF, turnBuffered, turnGrade, turnReward, comboLevel, flowStateSecs, multStep, yetiFit, yetiSide, recordEqDist, pickMission, missionFrac, missionsLeft, nextMult, missionResultText, postcardLine, deathGoalKind, pickMiss, ChapterPlan, chapterStartS, startChapterPrice, startChapterLabel, chapterBiome, chapterReward, chapterLine, SPRINT_K, FORK_SECS, capUpgradeMult, charStep } from './goals.js';
import { starProgress, bossOf } from '../campaign.js';
import { tierOf, tierInfo, TIER_AT, MAX_TIER, REC_POP, pbBeats, PB_NAME, PB_ICON, recPops, recMetres, beatHz, RECORD_NEAR } from './ladder.js';
import { rivalScores, rivalName, nextAbove, weekDay, weekKey, weekInfo, RIVAL_ICON } from './rivals.js';
import { rollWeek, settleRun } from './progress.js';
import { makeFork, placeIcon, PAYS, paintSigns, signMesh } from './forks.js';
import { YetiRide, RODE_KEY } from './yetiride.js';
import { Voice, voiceUi } from './voice.js';
import { HUNT_LEN, pickGoal1, goal1Text, mboxRoll, PEN_CAP, PEN_PAY, PEN_FULL, PEN_COIN, PEN_GOAL, penTarget } from './hunt.js';

// YETİ RUSH — endless Temple-Run-style downhill run (RUNNER.md).
// Core loop: the ball's SIZE is its health AND its hunger. It melts all the time; snow piles refill it, so you steer for
// snow trails as much as away from obstacles. Crashing knocks a layer off and opens a STUMBLE window (the Yeti is right
// behind you): crash again inside it and the Yeti catches you. Head-on hits with the big solid things (rock, cabin, cars, wall)
// end the run at once (a shield forgives one). Sharp junctions need a swipe toward the turn (miss = the barrier). Little
// critters can be stomped (Mario). Temporary buff cards arrive on their own — nothing ever pauses the game.
// Physics live in track-local coordinates: s along the path, u sideways (+right), h above the surface.
export const RCFG = {
  startSpeed: 18,
  maxSpeed: 38,
  refSpeed: 30,          // "fast" for visuals (FOV, speed lines)
  speedTau: 2400,        // metres of the ease-out from startSpeed to maxSpeed
  evMax: 0.22,           // sprint, momentum, chapter, hop, drift ... together never add more than this (a rocket or a BLAST: 0.3)
  layerLen: 600,         // a new difficulty layer every 600 m (also a buff-card checkpoint)
  sizeSpeed: 0.025,      // top speed +2.5% per size tier
  hardRamp: 0.1,         // hardness grows by this much per layer (smoothly, every ~60 m)
  bpm0: 100,
  bpmMax: 150,
  bpmPerM: 0.012,
  accel: 6,
  gravity: 28,
  jumpV: 8.5,
  jumpPadV: 11,
  coyote: 0.12,
  jumpBuf: 0.25,         // a jump pressed this long before landing still fires at touchdown
  hopPre: 0.12, hopPost: 0.12,   // perfect bunny hop: the jump was pressed up to this long before touchdown / after it
  landTol: 0.45,         // m: a falling ball this close above the surface lands on it
  laneW: 2.4,            // 3 lanes at u = -2.4, 0, +2.4 (Subway Surfers style)
  laneStiff: 560,        // lane-change spring: on the new lane after ~0.15 s at every speed, with a ~3 % overshoot (laneDamp)
  laneDamp: 0.74,
  diveV: -20,            // swipe down while airborne: slam back onto the snow (and duck on landing)
  // Size tiers = health. Index 0 is "about to burst". Max fits a lane (diameter 2.1 < 2.4).
  tierR: [0.45, 0.6, 0.75, 0.9, 1.05],
  pilesPerTier: [4, 6, 8, 11],   // snow piles needed to grow one tier (by current tier)
  smashMargin: 2,        // you must be this many sizes above an obstacle's toughness to plough through it
  smashCost: 0.08,       // growth lost per toughness point when smashing (not with the rocket / giant)
  crashSlow: 0.65,       // speed kept after a crash
  invulnAfterCrash: 1.0,
  // The Yeti: right behind you at the start and for a stumble window, otherwise it falls back off screen.
  yetiStart: 9,
  yetiHold: 2.5,         // seconds it stays right behind you at the start / after a revive
  yetiStumbleGap: 6,
  stumbleWin: 5.0,       // + 0.25 per layer (max 6); the Yeti catches only on the 3rd crash inside the window
  yetiMax: 16,
  yetiRecover: 2.0,      // m/s you pull away at full speed
  yetiStumbleSpeed: 0.8, // below this fraction of target speed you are not pulling away
  yetiH: 3.3,            // Yeti height in m
  wallMaxT: 1.3,         // s: a missed turn ends at the barrier at the latest after this long
  fallDeath: -5,         // m below the track plane over a real hole: the fall is final (quick — a fall must feel instant)
  fallDeep: 2.0,         // a ball this far below a SOLID surface is pulled up onto it (never a fall death), unless it really fell off a ledge
  helmetT: 20,
  sledCd: 45,
  // Hunger (melting). tiers per second = (meltBase + meltPerTier * tier) * (1 + meltGrow * min(1, s / meltRamp)).
  // Start = tier 2 + half a tier: a player who eats nothing melts away in about 45 s (eased in the v2 wave-1 QA pass: a decent bot
  // collecting snow still starved in 2 of 4 runs with 0.072 / 0.013 / 3 s grace).
  // The snow supply (obstacles._trails) offers ~0.3 tiers/s early, so collecting a quarter of it sustains you.
  meltBase: 0.055,
  meltPerTier: 0.010,
  meltGrow: 0.6,
  meltRamp: 4000,
  meltGrace: 4,          // s: no melting at the start of a run
  // Buff cards.
  buffFirst: [40, 45],   // first card gate of a run
  buffEvery: [65, 80],   // then one every ... seconds of play (~1200 m at mid-run speed; checkpoints no longer add one)
  // Junctions.
  juncMinSecs: 0.9,      // the turn window is never shorter than this (seconds at the current speed)
  // Head-on hits with the BIG solid things (rock, cabin, snow car, oncoming car, sliding wall, missile) end the run — a shield
  // forgives one. Only a centred hit counts (a side clip is a stumble). The obstacle generator paces them (lethalK, never two
  // in a row early on). Set false to turn every collision back into a stumble.
  lethal: true,
  // Critters.
  stompV: 9,
  critterSlow: 0.8,      // speed kept after bumping a critter (a crash keeps crashSlow)
  // Power-up durations (seconds) when the meta module isn't there to supply upgraded values.
  dur: { magnet: 8, x2: 10, superjump: 9, rocket: 6, sled: 20 },
  superJumpK: 1.55,
  rocketH: 6,
  // Goals & pressure (endless only).
  cpCoins: 25,           // checkpoint (every layerLen) pays this × layer (layer capped at 8)
  recNear: 300,          // metres out: the goal strip switches to "REKORA n m"
  recCoins: 50,          // one-off payout for passing your record distance
  multCap: 6,            // + layer, at most 12
  closeCall: 4,
};

/** One smooth curve for everybody: 18 m/s at the start, 22 at 500 m, 25 at 1 km, 29 at 2 km, 34 at 4 km, never above 38. */
export const speedAt = (s) => RCFG.startSpeed + (RCFG.maxSpeed - RCFG.startSpeed) * (1 - Math.exp(-Math.max(0, s) / RCFG.speedTau));
export const rushSpeedAt = speedAt;
export const PACE_K = 1.05;      // the authored opening rows (metres laid out for 17.5 m/s) are stretched by this at the faster start
export const bpmAt = (s) => Math.min(RCFG.bpmMax, RCFG.bpm0 + Math.max(0, s) * RCFG.bpmPerM);
/** Turn window (seconds before the corner) the junction accepts a swipe in; shrinks with distance. */
export const juncWinAt = (s) => 0.8 + 0.3 * Math.min(1, Math.max(0, 1 - (s - 350) / 4650));

const DEATH_TEXT = {
  explode: 'PATLADIN!', yeti: 'YETİ SENİ YAKALADI!', fall: 'UÇURUMA DÜŞTÜN!', wall: 'DUVARA ÇARPTIN!', melt: 'ERİDİN!', smash: 'ÇARPTIN!',
};
// What a fatal hit ran into (the obstacle's event kind): named on the death card, so you can see WHAT got you.
const KILL_NAME = {
  rock: 'KAYA', stone: 'TAŞ', cabin: 'DAĞ EVİ', pine: 'ÇAM', logpile: 'KÜTÜK YIĞINI', fallenLog: 'KÜTÜK', longLog: 'KÜTÜK', crate: 'AHŞAP KASA', snowman: 'KARDAN ADAM',
  sign: 'TABELA', sled: 'KIZAK', fence: 'ÇİT', snowcat: 'KAR ARACI', oncoming: 'KARŞI ARAÇ', slidewall: 'KAYAN DUVAR', overhead: 'ÜST BAR', laser: 'LAZER',
  boulder: 'KAYA TOPU', missile: 'FÜZE',
};
const FLOAT_PRI = { '': 1, big: 2, bad: 3 };
const TEACH_MSG = new Set(['DÖN!', 'KAYDIR!', 'ERİYORSUN!']);   // the only floats of the first two runs: they teach a control / the melt
// Skill callout (see skillTag): colour by heat, one reused element, one reused animation.
const TAG_COL = ['#e4f4ff', '#ffe066', '#ffa23a', '#ff6ad5'];
const TAG_KF = [
  { transform: 'translate(-50%,-30%) scale(.55)', opacity: 0, offset: 0 },
  { transform: 'translate(-50%,-62%) scale(1.18)', opacity: 1, offset: 0.16 },
  { transform: 'translate(-50%,-78%) scale(1)', opacity: 1, offset: 0.62 },
  { transform: 'translate(-50%,-112%) scale(.96)', opacity: 0, offset: 1 },
];
let _penMesh = null;      // (module singleton: a retry builds nothing and links nothing)
// head and shoulders of yeti.glb in model units: height, half width, the height of their middle
const PEEK_H = 1.8, PEEK_W = 1.45, PEEK_Y = 2.55;
const YETI_FACE = '<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true"><path d="M13 17 2 5q-2 14 7 18zM35 17 46 5q2 14-7 18z" fill="#e0a458"/><circle cx="24" cy="27" r="18" fill="#f3f0e8"/><ellipse cx="24" cy="30" rx="13" ry="12" fill="#3466c4"/><circle cx="18" cy="25" r="4.5" fill="#fff"/><circle cx="30" cy="25" r="4.5" fill="#fff"/><circle cx="19" cy="26" r="2.3" fill="#17345c"/><circle cx="29" cy="26" r="2.3" fill="#17345c"/><path d="M15 34q9 9 18 0z" fill="#17345c"/><path d="m18 34 2 4 2-3zM26 35l2 3 2-4z" fill="#fff"/></svg>';
const TAG_OPT = { duration: 900, easing: 'ease-out', fill: 'forwards' };

const TIERS = RCFG.tierR.length;
const _f = { pos: new THREE.Vector3(), tan: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() };
const _fc = { pos: new THREE.Vector3(), tan: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() };
const _f2 = { pos: new THREE.Vector3(), tan: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() };
const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _look = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _x = new THREE.Vector3();
const _ax = new THREE.Vector3();
const _upC = new THREE.Vector3();
const WORLD_UP = new THREE.Vector3(0, 1, 0);
const DUEL_META = { stats: () => ({ runs: 9 }) };      // a DÜELLO run moves no mission, record or gem: the runner sees a meta with nothing to write to
const Z_AXIS = new THREE.Vector3(0, 0, 1);
const _qs = new THREE.Quaternion();
const _bc = new THREE.Color();
const _tp = new THREE.Vector3();
const _yp = new THREE.Vector3();
const _lc = new THREE.Vector3(), _ls = new THREE.Vector3();      // Sonic ring camera: ring centre (target / smoothed) and the side it is seen from
const _goal = { mode: 'cp', val: 0, frac: 0 };
const _lst = {};   // live campaign stats scratch (starProgress)
const RUN_START = 16;
const BIO_IX = {}; Biomes.BIOMES.forEach((b, i) => { BIO_IX[b.id] = i; });
const _bi = { biome: null, index: 0, t: 0, next: null };   // biomeAt() scratch: read it right away, never keep it
const RAGE_SKIP = new Set(['zipline', 'rail', 'loop', 'corkscrew']); // sections where the Yeti keeps its boulders
const GLOW_KINDS = new Set(['star', 'x2', 'superjump', 'crystal', 'timewarp', 'ghost', 'risk', 'clone', 'helmet', 'magnet', 'rocket', 'cannon', 'board']);
const _gp = new Map();      // (chapter def -> biome track palette -> tinted palette): built once per pair, the track asks per piece
// The road of a bright chapter is packed snow with that chapter's colour in it (a full pink or green road hid the flakes); night, lava and space roads stay dark.
const snowy = (o) => {
  for (const [k, snow] of [['tileA', 0xeef4ff], ['tileB', 0xd3e0f6]]) {
    const c = o[k], l = (0.3 * (c >> 16) + 0.59 * (c >> 8 & 255) + 0.11 * (c & 255)) / 255, f = Math.min(1, Math.max(0, (l - 0.3) / 0.15)) * 0.55, m = (h) => Math.round((c >> h & 255) * (1 - f) + (snow >> h & 255) * f);
    o[k] = m(16) << 16 | m(8) << 8 | m(0);
  }
};
const groundPal = (base, d) => { let m = _gp.get(d); if (!m) _gp.set(d, m = new Map()); let o = m.get(base); if (!o) { m.set(base, o = Object.assign({}, base, d.ground, d.ground && { checker: false })); snowy(o); } return o; };
const NO_DEF = {};

const LOOP_IN = 1.2, LOOP_OUT = 0.9, LOOP_TURN = 3 * 60 * Math.PI / 180;      // seconds into and out of the ring view; rad/s the view may turn while it blends
const softLimit = (v, knee, max) => Math.abs(v) <= knee ? v : Math.sign(v) * (knee + (max - knee) * Math.tanh((Math.abs(v) - knee) / (max - knee)));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth01 = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
const BALL_Y = 0.36;      // the ball's place in Rush: this share of the half screen below the middle (68 % down)
const CH_SKY = { orman: 'dawn', ray: 'canyon', rampa: 'canyon', duello: 'night', kaydirak: 'night' };      // chapter -> sky backdrop (biomes.js setBackdrop); the rest keep the procedural sky
const SP_RMAX = 0.05;      // set-piece camera: the ball's largest on-screen radius, as a share of the screen height
const ROUND_KINDS = new Set(['helix', 'halfpipe', 'tube', 'loop', 'corkscrew']);
// set pieces that get a name strip when the ball enters them ("BUZ TÜNELİ", no number: CHAPTER n is the only counted noun): variety you can read, not only see
const DEG = Math.PI / 180;
const MAX_ROLL = 12 * DEG;                                            // chase camera roll limit (banked / twisted track)
const COS_LOOK = Math.cos(25 * DEG), SIN_LOOK = Math.sin(25 * DEG);   // look direction limit off the track's forward
const LETHAL_BASE = new Set(['rock', 'cabin']);                  // campaign: from level 16
const LETHAL_CAR = new Set(['snowcat', 'oncoming', 'missile']);  // campaign: from level 30
const LETHAL_WALL = new Set(['slidewall']);                      // campaign: from level 60

/** GÜNÜN RUSH'I: same seed for everybody on a given local date. */
export function dailyInfo() {
  const d = new Date(), key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  let h = 2166136261; for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  const num = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 86400000) + 1;
  return { key, num, seed: (h >>> 0) % 1000000000 };
}
function storeDaily(dl, dist, score) {
  let r = null;
  try { r = JSON.parse(localStorage.getItem('patpat.dailyRush') || 'null'); } catch (e) { r = null; }
  if (!r || r.key !== dl.key) r = { key: dl.key, dist: 0, score: 0 };
  if (dist > r.dist) { r.dist = dist; r.score = score; }
  try { localStorage.setItem('patpat.dailyRush', JSON.stringify(r)); } catch (e) { /* ignore */ }
  return r;
}
/**
 * HYPER-CASUAL FIRST MINUTE: how many Rush runs this player started BEFORE this one (own counter; a save with a record counts as a veteran).
 * Runs 1-2 (depth < DEPTH_FULL) start instantly: no perk pick, no weekly mutator, no card gates. From the 3rd run every system is on.
 */
const RUNS_KEY = 'patpat.rushRuns', DEPTH_FULL = 2, PERK_AT = 110;
export function rushDepth(save, bump) {
  let n;
  try {
    const raw = localStorage.getItem(RUNS_KEY);
    const completed = save?.rushRuns?.() || 0;
    // A personal best *after run one* is normal. Only migrate pre-counter saves.
    n = raw === null && save?.runnerBestDist?.() > 0 ? Math.max(completed, DEPTH_FULL)
      : Math.max(completed, Number(raw) || 0);
    if (bump) localStorage.setItem(RUNS_KEY, String(n + 1));
  } catch { n = DEPTH_FULL; }
  return n;
}
export const depthFull = (d) => d >= DEPTH_FULL;

export { MUTATORS, weekInfo } from './rivals.js';      // (moved to the chunk-light rivals.js: the menu reads the week without pulling the runner)

// Menu hook: `window.patpatDailyRush()` flags the next runner.start() as the daily run (call it right before main's startEndless()).
if (typeof window !== 'undefined') window.patpatDailyRush = () => { window.__patpatDailyRush = true; return dailyInfo(); };

export class Runner {
  constructor(ctx) {
    // { scene, camera, lib, ball, fx, ui, audio, platform, save, input, meta, menus }; ui: the voiced view (voice.js)
    const real = ctx.ui;
    this.voice = new Voice(() => this.hushText(), () => !!real?.annBusy?.());
    this.ctx = Object.create(ctx, { ui: { value: voiceUi(real, this.voice) } });
    if (real && typeof real.runnerMilestone === 'function') real.runnerMilestone = () => { if (this.state === 'play') this.ctx.audio.milestone?.(1); };      // (the metres are in the HUD)
    window.__ppv = ppView; ppView.occ = () => ppOcc(ctx.scene, ctx.camera, ctx.ball.group);   // readability probe for scripts/smoke-e2e.mjs
    this.events = [];
    this.camPos = new THREE.Vector3();
    this.camLook = new THREE.Vector3();
    this.camUp = new THREE.Vector3(0, 1, 0);
    this.state = 'idle';
    this.closed = true;
    this.buffs = new BuffSet();
    this._yeti = { mode: null, frac: 0 };
    this._vit = { tier: 0, tiers: TIERS, grow: 0, gap: 0, yetiMax: RCFG.yetiMax, helmet: false, helmetT: 0, magnet: false, rocket: false, x2: false, superjump: false, sled: false, sledCd: 0, yeti: this._yeti };
    this._groups = [];
    this.trailPool = null;
    this.camNear0 = null;
    // (created once: the buff expiry callback must not allocate every frame)
    this._onBuffEnd = (e) => { this.ctx.ui.buffRemove?.(e.id); this.ctx.audio.chime?.('end'); };
  }

  start(seed = (Math.random() * 1e9) | 0, level = null, opts = {}) {
    const { scene } = this.ctx;
    this.closeOut();           // bank / record the previous run BEFORE anything is wiped
    this.dispose();
    const save = this.ctx.save;
    this.level = level;
    // GÜNÜN RUSH'I: the menu sets window.__patpatDailyRush = true right before startEndless(); retries of a daily stay daily
    let dly = null;
    // DÜELLO (src/duel): both players must get the same road and the same start, so it runs like a daily (nothing of the save in it) on the seed the two agreed on
    const duel = this.duel = opts.duel || null;
    if (this.meta0 === undefined) this.meta0 = this.ctx.meta;
    this.ctx.meta = duel ? DUEL_META : this.meta0;
    if (duel) { dly = { duel: true }; seed = duel.seed >>> 0; }
    else if (!level && (window.__patpatDailyRush || (opts.retry && this.daily && !this.daily.duel))) { dly = dailyInfo(); seed = dly.seed; }
    window.__patpatDailyRush = false;
    this.daily = dly;
    if (level) seed = level.seed >>> 0;
    this.seed = seed;
    this.tut = !level && !dly && !this.ctx.noTut && !(save.runnerTutDone?.() ?? true);
    this.lesson = this.tut ? { step: 0, passed: 0, crashes: 0, acted: false, until: 0 } : null;
    this.depth = level || duel ? DEPTH_FULL : rushDepth(save, true);
    // HAFTALIK MUTATÖR: normal Rush only (not daily / campaign / tutorial), not in the first runs
    this.week = (!level && !dly && !this.tut && !this.ctx.noMut && depthFull(this.depth)) ? weekInfo() : null;      // ctx.noMut: sims stay date-independent
    this.mut = this.week ? this.week.mut : null;
    this.mutSpd = this.mut?.speed || 1; this.mutScore = this.mut?.score || 1; this.mutCoin = this.mut?.coin || 1;
    this.mutInv = this.mut?.id === 'ters'; this.mutFog = this.mut?.fog || 0; this.mutMag = !!this.mut?.magnet;
    this.mutYMax = this.mut?.yetiMax || RCFG.yetiMax;
    Biomes.setBiomeOverride?.(level ? level.biome : null);
    // RUSH BÖLÜMLERİ (goals.js CHAPTERS): a pure plan of (seed, best distance); the track and the obstacles read it through track.chapterAt. A daily uses best 0 so everyone gets the same chapters.
    // TOUR REMIX: after 3 runs chapters 3+ shuffle by seed (the daily and sims pass runs 0: same tour for everyone). BÖLÜM N'DEN BAŞLA (opts.startChapter, paid in startChapterOptions):
    // the plan opens at chapter N and the pace runs sOff metres ahead (the speed that chapter would have in a full run).
    const best = dly ? 0 : (save.runnerBestDist?.() ?? 0), runs = dly || this.ctx.noMut ? 0 : (save.rushRuns?.() ?? 0), sc = !level && !this.tut && !dly && opts.startChapter > 1 && !opts.retry && save.spend?.(startChapterPrice(opts.startChapter | 0)) ? opts.startChapter | 0 : 1;      // (paid here, once: no coins = a normal run)
    // PACE: the tutorial, the first two runs and Macera keep the old curve; a daily is the same track for everybody, so it always runs the fast one
    const fast = this.fast = !level && !this.tut && (!!dly || depthFull(this.depth)), pace = fast ? rushSpeedAt : speedAt;
    this.sOff = sc > 1 ? chapterStartS(seed, best, runs, sc, pace) : 0; this.startCh = sc;
    const spd = this.sOff ? (s) => pace(s + this.sOff) : pace; this.spd = spd;
    // YOL AYRIMI (forks.js): "never seen" and the hunt letter are this player's own, so a daily offers its roads without them
    const mine = !dly, plan = fast ? { len1: 470, lenK: 1.3, sprint: 1, fork: this.ctx.noForks || duel ? null : makeFork, seen: mine ? (id) => this.chapterSeen(id) : null, letter: mine && !!this.ctx.meta?.letterHunt?.()?.letter } : {};
    const chp = this.chapters = !level && !this.tut ? opts.chapterPlan || new ChapterPlan(seed, best, spd, runs, sc, plan) : null;       // (opts.chapterPlan: a hand-made plan for tests)
    Biomes.setBiomeMap?.(chp ? (s) => { const bm = chapterBiome(chp, s); return bm ? BIO_IX[bm] : -1; } : null);      // every chapter pins its biome (the bonus keeps the one before): portals only at chapter borders
    this.track = new Track(scene, {
      seed,
      chapterAt: chp ? (s) => chp.at(s) : null,
      gravityAt: chp ? (s) => (chp.at(s).def.lowg ? RCFG.gravity * 0.5 : RCFG.gravity) : null,      // AY ZIPLAMASI: pad / spring arcs and flake arcs match the floaty jump
      palette: chp ? (s) => { const q = this.track?.secAt?.(s), d = q && SECS[q.k].ground ? SECS[q.k] : chp.at(s).def; return groundPal(trackPalette(s), d); } : (s) => { const q = this.track?.secAt?.(s); return groundPal(trackPalette(s), q && SECS[q.k].ground ? SECS[q.k] : NO_DEF); },      // (a running section may repaint the road)
      forkPalette: (d) => { const b = (Biomes.BIOMES[BIO_IX[d.biome]] || Biomes.BIOMES[0]).track; return groundPal(b, d); },
      plainTo: fast ? 400 : 300, lenK: fast ? 1.2 : 1,
      speedAt: pace,
      bpmAt,
      biomeIndexAt: (s) => biomeAt(s, _bi).index,
      vGen: (s) => 1.2 * spd(s),
      juncWinAt,
      junctionOk: (s) => Biomes.junctionOkAt?.(s) ?? true,
      tutorial: this.tut,
    });
    this.rhythm?.dispose();
    if (typeof document !== 'undefined') document.getElementById('hud')?.classList.remove('goal-intro');
    this.rhythm = new RhythmLane(this);
    if (duel) this.rhythm.nextS = Infinity;      // (its pads are placed by Math.random and the player's speed)
    this.obstacles = new Obstacles(scene, this.track, { seed: seed ^ 0x9e3779b9, jumpPadV: RCFG.jumpPadV, vGen: (s) => 1.2 * spd(s), tutorial: this.tut, endless: !level, scarves: !level && !this.tut, paceK: fast ? PACE_K : 1,
      roadK: dly || duel ? undefined : save.rushRuns?.() });      // a player's own runs take turns at the four road events; a duel or a daily goes by the seed
    // SÜRÜ SEFERİ: penguin chicks only in chapter runs (not the tutorial / Macera levels, which have no chapters, nor the daily: its seed stays comparable). Set before the first ensure() lays pieces.
    this.penOn = !!(chp && !dly);
    { let nr = 0; try { nr = this.ctx.meta?.stats?.().runs || 0; } catch (e) { nr = 0; } this.obstacles.setPens(this.penOn, nr < 3); }
    this.levelFlakes = 0;
    this.levelSupply = 0;
    this.recK = 0; this._rvS = undefined; this._rvSI = -1; this.recT = 0; this.sprK = 0; this.evK = 0; this.camPitch = undefined; this.camDir = null; this.camLift = 0; this._spr = null; this.payK = 1; this.route = []; this.forkS = -1; this._fkOpen = false; { const m = signMesh(); if (m) m.visible = false; } this._fkCards(null);
    this.lb?.dispose(); this.lb = null;
    const fight = (this.bossLv = bossOf(level));
    this.track.onPiece = (piece) => {
      if (piece.fork) this.forkSigns(piece);
      const bi = biomeAt(piece.s0, _bi);
      const picks = this.obstacles.picks, first = picks.length;
      if (duel) { const k = Math.min(3, 1 + RCFG.hardRamp * piece.s0 / RCFG.layerLen); this.obstacles.setHardness(k); this.track.setHardness(k); }      // hardness by the piece, not by the frame the ball crossed a line
      if (fight) return;      // ON PATRON: the road is bare, the boss brings every hazard and every flake
      this.obstacles.spawn(piece, piece.diff ?? Math.min(1, piece.s0 / 5000), piece.biome ?? bi.index, bi.biome.id);
      // Only count flakes actually laid on the course. Spawn appends each new
      // piece before the old pickups are recycled behind the player.
      if (level) for (let i = first; i < picks.length; i++) {
        const p = picks[i];
        if (p.kind === 'flake' && p.s >= RUN_START && p.s <= level.length) this.levelSupply++;
      }
    };
    if (level) {
      // Campaign gating helpers (harmless when the track ignores them): junction turns from level 11, critters from level 3.
      const feats = (level.features || []).slice();
      if (level.id >= 11 && !feats.includes('junction')) feats.push('junction');
      if (level.id >= 3 && !feats.includes('critters')) feats.push('critters');
      // (a boss fight: a long bare road, no set pieces; it ends when the boss does)
      this.track.setLevel?.(fight ? { id: null, length: 9000, features: [], hardness: level.hardness, seed, plain: true }
        : { id: level.id, length: level.length, features: feats, hardness: level.hardness, seed, boss: level.boss, course: level.course, rule: level.rule });
      this.obstacles.reset?.();
      this.obstacles.setHardness?.(level.hardness);
    }
    this.track.ensure(140);
    this.track._ease = true;      // (the far end of the first screen arrives one piece a frame during the countdown: a shorter hitch on every retry)
    this.env = new Environment(scene, this.track, { lib: this.ctx.lib });
    if (this.tut || level?.biome === 'snow') this.env.setBackdrop('dawn');
    this.yeti = makeYeti(scene, this.ctx.lib, this.ctx.save);
    this.ride = new YetiRide(this);
    this.avalanche = makeAvalanche(scene);

    // ---- size / hunger ----
    this.tier = level ? Math.max(0, Math.min(4, level.startTier ?? 1)) : (this.mut?.tier || 2);
    this.grow = level ? 0 : 0.5;            // progress to the next tier (0..1)
    // permanent upgrades (meta, GÜÇ / TOP branch; 0 when meta cannot say): start size, melt resistance, magnet range
    this.upSize = duel ? 0 : this.upVal('topSize', 1.2); this.upMelt = duel ? 0 : this.upVal('topMelt', 0.45); this.upMag = duel ? 0 : this.upVal('topMagnet', 3);      // (values, village perks folded in: tiers added, share of the melt removed, metres of magnet)
    { const t0 = this.tier, add = this.upSize; if (add > 0) { const tot = Math.min(TIERS - 1.001, this.tier + this.grow + add); this.tier = Math.floor(tot); this.grow = tot - this.tier; } this.upTier = this.tier - t0; }
    const b = (this.b = { s: RUN_START, u: 0, h: 0, r: RCFG.tierR[this.tier], vs: opts.retry ? spd(0) : RCFG.startSpeed * 0.6, vu: 0, ve: 0, vh: 0, size: 2 });
    this.buffs.reset();
    b.r = this.radiusNow();
    b.size = this.sizeNow();
    this.rShown = b.r;
    this.meltK = level ? (level.id < 6 ? 0 : 0.35 + 0.25 * Math.min(1, (level.id - 6) / 40)) : 1;   // campaign: none before level 6, then gentle
    this.meltK *= 1 - this.upMelt;
    this.meltGraceT = 0;
    this.meltWarnT = 0;
    this.hungerWarn = false;
    this.maxTier = this.tier;

    // ---- movement ----
    this.grounded = true;
    this.coyoteT = 0;
    this.lane = 0;
    this.targetU = 0;
    this.lastSurf = 0;
    this.lastSlope = 0;
    this.holeRun = 0;        // metres travelled over a hole while still held up by its edge
    this.holeAir = false;    // this flight has been over a real hole (a fall that is allowed to kill)
    this.wallRun = null;     // a missed turn: the ball keeps going straight into the barrier
    this.fallLock = false;   // dropped off the track: no more steering
    this.groundT = 0;        // time since landing (stomp combo reset)
    this.jumpBufT = 0;
    this.duckOnLand = false;
    this.edgeS = -1;         // jump held until the take-off edge of a gap (assist)
    this.diveT = 0;
    this.duckT = 0;
    this.duckK = 0;
    this.zip = null;
    this.grind = null;
    this.rampAirT = 0;
    this.iceT = 0;
    this.lastSafe = { s: RUN_START, u: 0 };
    this.safeT = 0;
    this.timeScale = 1;
    this.slowUntil = -1;
    this.slowScale = 1;
    this.warpT = 0;
    // ---- Sonic layer (Rush only): bunny-hop chain, momentum -> BLAST, dive bounce, hold jump, Yeti lunge, opening shot ----
    this.hopN = 0; this.hopV = 0; this.hopWinT = 0; this.holdT = 0; this.diveAir = false; this.diveN = 0; this._tagSeen = 0;
    this.mom = 0; this.momIdle = 0; this.blastT = 0; this._momQ = -1; this.gearT = 0; this.yFall = 0; this.topV = 0; this.gapV = 0;
    this.lungeT = 0; this.lungeCd = rand(7, 10);
    this.introK0 = level || duel || opts.retry || this._introSeen ? 0 : 1; if (this.introK0) this._introSeen = true; this.introK = this.introK0 > 0 ? 1 : 0; this.introE = 0; this._introPuff = this.introK0 === 1;

    // ---- the Yeti ----
    this.gap = RCFG.yetiStart;
    this.yetiHoldT = RCFG.yetiHold;
    this.stumbleT = 0; this.stumbleHits = 0;
    this.stumbleMax = RCFG.stumbleWin;
    this.stumbles = 0;
    this.minGap = Infinity;
    this.closeArmed = false;
    this.roarT = 4;
    this.pulseCd = rand(11, 15); this.pulseT = 0;      // YETİ SOLUĞU: the first glimpse of the chaser ~15 s in

    // ---- score / bookkeeping ----
    this.score = 0;
    this.coins = 0;
    this.coinsBanked = 0;
    this.coinsF = 0;
    this.closed = false;
    this.recorded = false;
    this.recInfo = null;
    this.finalized = false;
    this.time = 0;
    this.deadT = 0;
    this.revived = false; this.coinUsed = false; this.coinRev = false; this.wxT = 0;
    this.revives = 0;
    this.reviveCost = 0;
    this.invulnT = 1.2;
    this.helmet = false;
    this.helmetT = 0;
    this.magnetT = 0;
    this.rocketT = 0;
    this.x2T = 0;
    this.superT = 0;
    this.sledT = 0;
    this.sledCdT = 0;
    this.boxes = 0;
    this.mystery = [];
    this.crystals = 0;
    this.jumps = 0;
    this.smashes = 0;
    this.turns = 0;
    this.crashes = 0;
    this.layersLost = 0;
    this.perfects = 0;
    this.powerups = 0;
    this.destTons = 0;
    this.destTier = 0;
    this.cause = '';
    this.killKind = null;
    const lid = level ? level.id || 0 : 1e9;
    // endless Rush: nothing kills in one touch (only gaps and the Yeti); campaign keeps its level gates
    this.lethalOn = level ? { base: RCFG.lethal && lid >= 16, car: RCFG.lethal && lid >= 30, wall: RCFG.lethal && lid >= 60 } : { base: false, car: false, wall: false };
    this.state = 'play';
    this.countT = duel ? 3.05 : opts.retry ? 0 : this.introK0 === 1 ? 0.6 : level ? 0.9 : 0.3;     // the Yeti's opening shot only once a session; a retry is already rolling when the first frame shows
    this.countQuiet = !!opts.retry;
    this.layer = 0; this.layerCrash0 = 0;
    this.speedTier = 0;
    this.flow = 0;
    this.flowLvl = 0;
    this._lblKey = null; this._stormShown = false; this._flowL = -1; this._flowF = -1;
    this.flowT = 0; this.cmbN = 0; this.cmbAt = 0; this.cmbT = 0; this.stormKm = undefined; this.stormOn = false; this.stormHit = false;
    this.gustK = 0; this.gustDir = 1; this.gustWarn = false; this.gustSndT = 0;
    this.bestDist = duel ? 0 : save.runnerBestDist?.() ?? 0;
    this.bestScore = duel ? 0 : save.runnerBest?.() ?? 0;
    this.passedDist = this.bestDist < 50;
    this.passedScore = this.bestScore < 100;
    // goal layer: record chase (flag, countdown, pass moment, +10% pops), personal bests, weekly rival ticker
    this.recEq = 0; this._recT = 0; this._rcPop = 0; this._rcAt = 0; this._beatT = 0; this._recNear = false; this._slowT = 0; this._goldT = 0; this._pbN = 0; this._pbSeen = {};
    this.maxChain = 0; this.maxVs = 0; this.maxBlast = 0; this._bl = 0; this.runChap = 0; this._pb0 = save.runnerPb?.() || {};
    this._rvPend = null; this._rvAt = 0; this._rvI = -1; this._rvKT = -9; this._rvK = 0; this._rvN = 0; this._top10 = false; this._rvTop = false; this._pbT = 0; this._rvPK = -1;
    if (!this._rvSc) this._rvSc = new Float64Array(30);
    this.rvOn = false; this.rvSettle = null;
    if (!level && !duel && save.runnerRv) {
      const wk = weekKey();
      try {
        this.rvSettle = rollWeek(save, this.ctx.meta, wk, this.bestScore);
        rivalScores(wk, save.runnerRv().A, weekDay(), this._rvSc); this._rvWk = wk; this._rvI = nextAbove(this._rvSc, 0); this.rvOn = nRuns >= 1 && !this.tut;      // (computer rivals: not on the first run, not while learning)
      } catch (e) { this.rvOn = false; }      // (a save without the Rush league fields just plays without rivals)
    }
    let nRuns = 0; try { nRuns = this.ctx.meta?.stats?.().runs || 0; } catch (e) { nRuns = 0; }
    if (this.tut) nRuns = 0;
    this._nRuns = nRuns;
    if (nRuns < 2 && typeof document !== 'undefined') { const h = document.getElementById('hud'); h?.classList.add('goal-intro'); setTimeout(() => h?.classList.remove('goal-intro'), 4500); }   // first runs: the goal pill is big for 4 s
    if (typeof document !== 'undefined') document.getElementById('hud')?.classList.toggle('run1', nRuns < 1 && !level);      // the very first run: score, distance and the Yeti only (no BLAST letters / SET pill / power meter yet)
    if (typeof document !== 'undefined') { const h = document.getElementById('hud'); h?.classList.add('no-chap'); if (nRuns >= 3) setTimeout(() => h?.classList.remove('no-chap'), 10000); }   // chapter bar: not in the first 3 runs, not in the first 10 s of later ones (one goal at a time)
    this.quietRun = nRuns < 2;      // the first two runs: no jargon, no scoring toasts; only what teaches a control (TEACH_MSG)
    this.baseHard = level ? level.hardness : 1;
    this.hardS = -1e9;
    this.perm = duel ? {} : save.perm?.() ?? {};
    this.gateChain = 0;
    this.newRecT = 0;
    this.nearChain = 0;
    this.nearT = 0;
    this.fury = 0; this.furyT = 0; this.furyCd = 0;
    this.punch = 0;
    // ---- feel: input buffers, skill callouts, FLOW STATE, fov ----
    this.turnBufT = 0;                  // a turn swipe made just before its window opened waits here (s)
    this.laneBuf = 0; this.laneBufT = 0;   // a lane swipe made on the rope waits for the landing
    this.pTurns = 0;                    // PERFECT turns in a row
    this.tagT = 0; this.tagPrio = 0; this._slotT = 0; this._slotP = 0;    // skill callout lock (game time) and its priority
    this.cmbLvl = 0;                    // combo tier already celebrated (5 / 10 / 20 / 50)
    this.flowSt = 0; this.flowK = 0;    // FLOW STATE seconds left / its smoothed 0..1
    this.fovP = 0; this.fovX = 0;       // fov punch (decays) / sustained fov extras (smoothed), degrees
    this._multTop = -1;                 // highest multiplier step announced
    this._dieAt = 0;
    this._progT = 0;
    this.smashTimes = [];
    this.rampT = 0;
    this.cannonN = 0; this.cannonCd = 0; this.cannonT = 0; this.slideT = 0; this.slideMsgT = 0; this.tunnelMsgT = 0;
    this.fogK = 0;
    this.fogTarget = 0;
    this.lmNext = undefined; this.lmLabel = null; this.lmPassed = false;   // 500 m landmark gate: a longer previous run left lmNext far ahead, so a new run never saw its early gates
    this._nmAt = -9; this.ringChain = 0; this.slalom = null; this.deathZoom = 0;
    this.auroraId = -1; this.auroraN = 0; this.auroraWins = 0;

    // ---- buff cards ----
    this.buffT = level || duel ? Infinity : rand(RCFG.buffFirst[0], RCFG.buffFirst[1]);   // campaign levels have no auto cards
    this.lastBuff = '';
    this.buffTickT = 0;
    this.cardRiskT = 0;
    this.killGate?.();

    // ---- critters ----
    this.stompN = 0;
    this.stompTotal = 0;
    this.penN = 0; this.penHist = [];   // KAR SÜRÜSÜ: little penguins following the ball
    this.penRun = 0; this.penLost = 0; this.penWild = 0; this.penFull = 0; this.penTarget = penTarget(save.runnerPenBest?.() || 0, nRuns); this._village = save.runnerPen?.() || 0; this._igS = undefined; this._penK = -1;      // SÜRÜ SEFERİ: banked / snatched this run, chicks of the herd rescued this run (Penguen Top's starters are not), the run's target, the village before it
    this.snowChain = 0;
    this.snowT = -9;

    // ---- junctions ----
    this.jnId = null;
    this.jnDone = false;
    this.jnOpen = false;
    this.jnNear = false;
    this.jnJ = null;
    this.jnSA = 0;
    this.jnCueT = 0;
    this.jnLean = 0;
    this.jnLeanT = 0;
    this.juncSlow = false;
    this.tipCd = 4; this.tipSlowT = 0;
    this.jnTutMiss = 0;
    this.cornerK = 0;
    this.camLookBias = 0;
    this.camLookBiasT = 0;

    // ---- queues ----
    this.bannerQ = [];        // queued banners [text, level, hold, ...]
    this.bannerT = 0;
    this.later = [];          // delayed callbacks that follow game time (and die with the run)
    this.zone = null; this._rainDone = false;      // staged rule change { kind, from, until, name, announced }
    this.inZone = null;
    this.warned = null;
    this.floatT = -9; this.floatSeen = new Map(); this.floatPend = null; this._bnSeen = new Map();
    this.floatPri = 0;
    this.threatT = 0;

    // ---- power-up leftovers ----
    this.ghostT = 0;
    this.riskT = 0;
    this.cloneT = 0;
    this.clone = null;

    // ---- camera / juice ----
    this.shake = 0;
    this.trauma = 0;
    this.shakeClock = 0;
    this.kick = 0; this.camTurn = 0; this.surgeT = 9; this.dip = 0;
    this.rollS = 0;
    this.rollU = 0;
    this.closeK = 1;
    this.camBackS = 9;
    this.camUpH = 5.6;
    this.camLa = 12;
    this.camU = 0;
    this.camLookU = 0;
    this.camRoundK = 0; this.camAirK = 0;
    this.camLoopK = 0; this.camLoop = null; this.camLC = new THREE.Vector3(); this.camLS = new THREE.Vector3(); this.camLT = new THREE.Vector3(); this.camCorkK = 0; this.camSw = 1; this.camAim = new THREE.Vector3(); this.camSide = new THREE.Vector3(); this.camWait = new THREE.Vector3(); this.camFrom = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]; this.setPiece = false; this.spLow = 0;     // ring camera: the ring being framed, its smoothed centre, the side the camera sits on
    this.tilt = 0;
    this.leanT = 0;
    this.hitStop = 0;
    this.squash = 0;
    this.sqV = 0;
    this.trailN = 0;
    this.patchedCount = -1;
    this.deadSlowT = 0;
    this.off = null;
    const cam = this.ctx.camera;
    if (this.camNear0 === null) this.camNear0 = cam.near;
    if (cam.near > 0.05) { cam.near = 0.05; cam.updateProjectionMatrix?.(); }

    this.obstacles.setHardness?.(this.baseHard);
    this.track.setHardness?.(this.baseHard);
    this.makeRecordFlag();
    this.makeShadow();
    this.obstacles.markSmashable?.(this.sizeNow() - 1);
    this.markedSize = this.sizeNow();
    // wardrobe: hop ring / stomp burst / BLAST aura / death effect + the shaped-trail particles of the equipped trail
    { const sv = this.ctx.save, ts = trailStyle(sv.selected?.('trail'));
      this.cosHop = fxOf(sv, 'hop'); this.cosStomp = fxOf(sv, 'stomp'); this.cosBlast = fxOf(sv, 'blast'); this.cosDeath = fxOf(sv, 'death');
      this._jag = ts.jag || 0; this._dxHide = false; this._dxStars = null;
      if (ts.emit && !this.glyphs) this.glyphs = new Glyphs(this.ctx.scene);
      if (this.glyphs) this.glyphs.setEmit(ts.emit); }
    // KARAKTER ability (endless Rush only)
    { let id = null; try { id = this.level || duel ? null : this.ctx.save.selected?.('skin'); } catch (e) { id = null; }
      this.abil = ABILITIES[id] ? (ABILITIES[id].as || id) : null; this.simitUsed = false; this.simitN = 0; this.gapBonus = 0; this._gemNext = 0;
      let cl = 1; try { cl = this.ctx.meta?.charLevel?.(id) ?? 1; } catch (e) { cl = 1; }       // KARAKTER level 1..5 strengthens the passive (step 0..4)
      this.cs = this.abil ? charStep(cl) : 0; this.simitMax = 1 + (this.cs >= 3 ? 1 : 0);
      if (this.abil === 'nazar') { this.gapBonus = 3 + this.cs; this.gap += 3 + this.cs; }
      if (this.abil === 'penguen') this.penN = 1 + (this.cs >> 1);
      if (this.abil) this.charIntro(id); }
    this.initRunPerk(opts);
    this.mutChip();
    this.ctx.meta?.track?.('run_start', { mode: 'endless' });
    this.obstacles.setNextLetter?.(this.ctx.meta?.letterHunt?.()?.nextLetter ?? null);
    this._loopInit();
    this.yetiN = 0; this.dblT = 0; this.turboN = 0; this.turboT = 0;
    this.swallowN = 0; this.crowd = false; this.endChase(false); this.chase = null; this._chaseSeg = null; this.chaseK = 0; this.boardOn = false; this.dashT = 0; this.drift = 0; this.driftHold = 0; this.driftT = 0; this.driftK = 0; this.burstN = 0; this.burstGot = 0; this.burstT = 0;      // FLAKE BURST: flakes dropped by the last hit / picked up again / seconds left to pick them up
    this._secPc = null;
    this.bait = 0; this.baitT = 0; this.baitBonus = 0; this.baitTap = -9; this.baitChip(); this.seasonTokens = 0; this.scarfChip(); this.bread = 0; this.breadChip(); this.cannonChip();
    this.obstacles.setYetiLetter?.('Y');
    this.bossIntro = 0; this.ghostPassed = false; this.ghostRec = null; this.ghostLen = 0;
    this.initGhost();
    this.boss = null; this.nextBossS = 1800; this.glowT = 0; this.camHelixK = 0; this.camInK = 0; this.track.bossHold = !!this.bossLv; this.finishAt = 0;
    if (this.bossLv) {
      this.meltK = 0;
      const run = (this.lbRun = (this.lbRun || 0) + 1);      // (a restart while the chunk loads must not build two)
      import('./bosses.js').then((m) => { if (run === this.lbRun && this.bossLv && this.level === level) this.lb = new m.BossFight(this, this.bossLv, level); })
        .catch(() => { if (run === this.lbRun) this.finishAt = this.b.s + 200; });
    }

    const ball = this.ctx.ball;
    ball.reset(b.r); if (opts.retry) ball.emote('happy', 0.9, 7);      // (over the defeated face of the result screen)
    ball.group.visible = true;
    this.ctx.fx.reset();
    const input = this.ctx.input;
    input.clear ? input.clear() : (input.consumeDx(), input.consumeJump(), input.consumeDive?.(), input.consumeLane(), input.consumeDoubleTap?.());

    music.init();
    music.start(musicStyleAt(0), bpmAt(0));
    music.duck?.(false);
    music.setIntensity(0.55);
    const ui = this.ctx.ui;
    ui.runnerHud(true, biomeAt(0).biome.name);
    ui.runnerTurn?.(null);
    ui.runnerTutor?.(null);
    ui.hideRunnerRevive?.();
    ui.turnCue?.(0, 0);
    ui.stompCombo?.(0);
    ui.runnerMom?.(0, false);
    if (this.introK0 === 1) this.introRoar(); else if (opts.retry) this.ctx.audio.whoosh?.();
    ui.hunger?.(this.hungerFrac(), false);
    if (level) ui.runnerGoal?.(null); // campaign has its own finish-line progress bar
    this.hintOn = false;
    if (this.tut) {
      ui.hint?.(false);
      this.hintOn = true;
    } else if (level?.id === 1) {
      ui.hint?.(true, '↔ ↑ ↓ KAYDIR');
      this.hintOn = true;
      this.after(5, () => { this.hintOn = false; if (!this.jnOpen) ui.hint?.(false); });
    }
    this._pcId = null; this._mStuck = false; this._jnTip = false; this._mT0 = 0; this._mrow = null; this._msT = 0; this._mSkip = null; this._mPk = null; this._recV = -1; this._starK = -1;
    this.chapterInit();
    this.worldStart();
    // MACERA: the act's rule (campaign.js) plays through the chapter fields the runner reads
    const R = this.bossLv ? null : level?.rule; this._lvlSeg = R?.chase ? { def: R, s0: 100, s1: level.length - 40 } : null;
    if (R) { this.chapSpd = R.spd || 1; this.crowd = !!R.crowd; this.rainT = 0.1; this.rainN = 0; }
    this.starPips = this.starPips || [1, 1, 1];
    if (!level && !this.hintOn) this.goalIntro();
    else if (!level && !this.tut) this._mrow = this._missionNow();      // (first runs show a hint instead of the intro line: the mission pill is still there from frame one)
    if (!level) this._loopTick(true);      // (after the mission row exists: an open mission keeps the strip)
    this.updateHud();
    this.placeBall(true);
  }

  // Score multiplier: size, flow, near-miss chain, Yeti closeness and the x2 / twin power-ups all ADD to 1 (capped at
  // RCFG.multCap); permanent progression (mission sets, upgrades) sits on top of the cap. No more compounding.
  get mult() {
    if (!this.buffs) return 1;
    const full = this._mult0(false);
    // what upgrades add to the multiplier (start size, Yeti Kaçağı, longer 2x) is capped at 25% of the same play without them (goals.js UP_SCORE_CAP)
    return (this.ride?.on ? 2 : 1) * this.mutScore * (this.upOn || this.x2Up > 0 ? capUpgradeMult(full, this._mult0(true)) : full);
  }

  _mult0(noUp) {
    // Combo is earned: flow (skill events only) adds +0.5 per point (x10 / x25 / x50 at 18 / 48 / 98); size counts for at most +2.
    // Rebalanced: the skill combo (flow) saturates at x5 with diminishing returns; size / chain / danger / power-ups add at most
    // +2.5 together, permanent progression at most +1.5, ÖFKE +1. Everything ADDS, nothing multiplies: hard ceiling ~x10.
    const comboM = 1 + 4 * (1 - Math.exp(-this.flow / 12));
    const extras = Math.min(2.5, Math.min(2, noUp ? Math.max(0, this.tier - this.upTier) : this.tier) * 0.5 + 0.1 * Math.min(PEN_CAP, this.penN || 0) + this.chainBonus() * 0.5 + this.dangerBonus() * 0.5 + this.riskBonus(noUp) * 0.5);
    const keep = Math.min(1.5, 0.1 * ((this.ctx.meta?.multiplier?.() ?? 1) - 1) + (noUp ? 0 : 0.15 * Math.min(5, this.perm.speed || 0)));
    // (FLOW STATE gives the same +1 as ÖFKE and the two never stack: the ceiling stays ~x10)
    // (YETİ KOŞUSU gives +2 instead of that +1, never on top of it)
    return Math.round((comboM + extras + keep + (this.pulseT > 0 ? 2 : this.furyT > 0 || this.flowSt > 0 ? 1 : 0)) * 10) / 10;
  }

  // chip on the run start: "BU HAFTA: Ters Dünya ⇄" (once per start, not per frame)
  mutChip() {
    this._mutLine = this.mut ? `BU HAFTA: ${this.mut.name} ${this.mut.icon}` : '';   // (folded into the start banner, goalIntro: no separate pill)
    this.ctx.ui.runnerMutator?.(null);
  }

  dangerBonus() { return dangerBonus(this.stumbleT > 0); }

  chainBonus() { return chainBonus(this.nearChain || 0); }

  // Power-ups: flat bonuses instead of multipliers.
  riskBonus(noUp) {
    let m = 0;
    if (this.x2T > (noUp ? this.x2Up : 0)) m += 3;
    if (this.riskT > 0) m += 4;
    if (this.clone) m += 2;
    return m;
  }

  dur(kind) { return this.ctx.meta?.duration?.(kind) || RCFG.dur[kind]; }

  /** a permanent upgrade's value (meta.upgradeValue; 0 when meta cannot say), never past max */
  upVal(id, max) { try { const v = this.ctx.meta?.upgradeValue?.(id); return v > 0 ? Math.min(max, v) : 0; } catch (e) { return 0; } }

  // ---------- size ----------
  /** b.size: 1 + tier (obstacle "smash" comparisons use it). */
  sizeNow() { return this.tier + 1 + (this.buffs.has('dev') ? 1 : 0); }

  /** Radius from tier + progress (+ the giant card). Computed from scratch every time: nothing ratchets. */
  radiusNow() {
    const dev = this.buffs.has('dev');
    const t = Math.min(TIERS - 1, this.tier + (dev ? 1 : 0));
    const g = this.tier >= TIERS - 1 ? (dev ? this.grow : 0) : this.grow;
    const r0 = RCFG.tierR[t];
    const r1 = t >= TIERS - 1 ? r0 + 0.15 : RCFG.tierR[t + 1];
    return r0 + (r1 - r0) * g * 0.6;
  }

  syncRadius() {
    this.b.r = this.radiusNow();
    const sz = this.sizeNow();
    this.b.size = sz;
    if (sz !== this.markedSize) { this.markedSize = sz; this.obstacles.markSmashable?.(sz - 1); }
  }

  /** 0..1: the whole size meter (5 tiers) as one bar; 0 = about to melt away. */
  hungerFrac() {
    return clamp((this.tier + this.grow) / TIERS, 0, 1);
  }

  // ---------- frame ----------
  // Teach one action at a time, in the real lane. Award it only AFTER the
  // obstacle has been cleared. The last prompt stays up briefly on either outcome.
  lessonTick() {
    const l = this.lesson, { ui, audio, platform } = this.ctx;
    if (this.time < l.until) return 1;
    if (l.step === 3) {
      this.lesson = null; this.hintOn = false;
      ui.runnerCoach?.(null); this.finger(null);
      return 1;
    }
    const side = this.obstacles.lessonSide;
    const ahead = this.obstacles.opening[l.step].s - this.b.s;
    const action = l.step === 0 ? (side === -1 ? 'left' : 'right') : l.step === 1 ? 'jump' : 'duck';
    const correct = l.step === 0 ? this.lane !== 0 : l.step === 1 ? !this.grounded : this.duckT > 0;
    if (ahead < 12 && ahead > -2 && correct) l.acted = true;
    if (ahead < -3.5) {
      const clean = l.acted && l.crashes === this.crashes;
      if (clean) {
        l.passed |= 1 << l.step;
        this.coins += 5;
        audio.star?.(l.step); platform.haptic('success');
        this.burst(12, 0xffd84c, 4);
      }
      ui.runnerCoach?.(clean ? 'clear' : 'miss', l.step, l.passed); this.finger(null);
      l.step++; l.crashes = this.crashes; l.acted = false; l.until = this.time + 0.95;
      return 1;
    }
    const intro = this.introK > 0.15;
    const ready = l.step === 0 || ahead < (l.step === 1 ? 10 : 11);
    ui.runnerCoach?.(intro ? 'yeti' : ready ? action : l.step === 1 ? 'grow' : 'bar', l.step, l.passed);
    this.finger(!intro && ready && !correct && ahead > 0 ? (action === 'jump' ? 'up' : action === 'duck' ? 'down' : action) : null);
    if (intro || correct || ahead <= 0) return 1;
    return ready ? (l.step === 0 ? 0.62 : 0.32) : ahead < 18 ? 0.65 : 1;
  }

  /** the tutorial's finger: swipes the way the player should, again and again, until they do (dir null: gone) */
  finger(dir) {
    if (typeof document === 'undefined' || dir === this._fgDir) return;
    this._fgDir = dir;
    let e = this._fgEl;
    if (!dir) { e?.remove(); this._fgEl = null; return; }
    if (!e) { e = this._fgEl = document.createElement('div'); e.innerHTML = '<i></i>'; document.body.appendChild(e); }
    e.className = 'rn-finger ' + dir;
  }

  /** SHELL's 3-2-1 after a resume: the world waits sec seconds (silently: the caller draws the numbers), nothing swiped meanwhile counts */
  holdFor(sec) {
    if (this.state !== 'play') return;
    this.countT = Math.max(this.countT, sec); this.countQuiet = true; this.holding = true;
    this.jumpBufT = 0; this.turnBufT = 0; this.laneBuf = 0; this.laneBufT = 0;
    const i = this.ctx.input;
    if (i.clear) i.clear(); else { i.consumeDx?.(); i.consumeLane?.(); i.consumeJump?.(); i.consumeDive?.(); i.consumeDoubleTap?.(); }
  }

  update(rdt) {
    if (this.state === 'idle') return;
    if (rdt > 0.1) rdt = 0.1;
    const play = this.state === 'play';
    // Ski-jump slow-mo and the first-junction tutorial: ease into the slowed window, ease back out after.
    let want = 1;
    if (play && this.lesson) want = this.lessonTick();
    if (play && this.b.s < this.slowUntil && !this.grounded && !this.ride.busy) want = this.slowScale;
    if (play && this.juncSlow) want = Math.min(want, 0.5);
    if (this.tipSlowT > 0) { this.tipSlowT -= rdt; if (play) want = Math.min(want, 0.6); }
    if (this.tipCd > 0 && play) this.tipCd -= rdt;
    if (this._slowT > 0) { this._slowT -= rdt; if (play) want = Math.min(want, 0.3); }      // the record pass: a 0.3 s slow-mo
    this.timeScale += (want - this.timeScale) * Math.min(1, rdt * 8);
    let dt = rdt * this.timeScale;
    // Hit-stop: a crash freezes the world for a heartbeat so it lands.
    if (this.hitStop > 0) { this.hitStop -= rdt; dt *= 0.06; }
    if (this.warpT > 0) { this.warpT -= rdt; dt *= 0.5; }
    // The first moments of a death run in slow motion so the read-out lands.
    if (this.state === 'dying') { if (this.deadT < 0.12) dt *= 0.02; else if (this.deadT < 0.7) dt *= 0.4; }
    // Countdown before the chase starts (2 s the first time, 1 s on retries): the world is frozen.
    if (this.pickT > 0 && (this.countT > 0 || play)) dt = 0;       // PERK PICK: the world waits (the UI calls pickPerk)
    else if (this.countT > 0) {
      const before = Math.ceil(this.countT);
      this.countT -= rdt;
      const after = Math.ceil(this.countT);
      if (after !== before) {
        if (after > 0) { if (!this.countQuiet) { this.ctx.ui.banner(String(after), 3); this.ctx.audio.ui('select'); } }
        else if (this.countQuiet) this.ctx.audio.whoosh();       // retry / revive: no banner, no roar — just go
        else { if (!this.lesson) this.topMsg('KAÇ!', 'big'); this.roar(true); }
      }
      dt = 0;
    }
    if (play && this.introK0 > 0) this.introTick(rdt);
    if (this._introPend && this.countT <= 0 && this.introEl) {
      this._introPend = false; const ie = this.introEl; ie.style.visibility = ''; ie.style.animation = 'none'; void ie.offsetWidth; ie.style.animation = '';
      setTimeout(() => ie.remove(), 1500);      // (no corner badge after it: it sat on the multiplier)
    }
    if (play && this.countT <= 0) this.tickBanner(rdt);
    const beat = music.beat;
    this.time += dt;
    if (play) this.updatePlay(dt, beat);
    else if (this.state === 'dying') this.updateDying(dt, rdt);
    else if (this.state === 'finished') {
      this.finishT += dt;
      this.b.vs *= Math.exp(-1.2 * dt);
      this.b.s += this.b.vs * dt;
      this.gap = Math.min(RCFG.yetiMax, this.gap + 20 * dt);
      this.rollS += this.b.vs * dt;
    }

    this.track.ensure(this.b.s + 320);
    // Look-ahead shader warm-up: the track, props and obstacles are built ~320 m (>= 8 s) ahead, but a material variant seen for the first time
    // linked on its first draw (15-45 ms in getProgramInfoLog, at chapter / biome changes). compile() starts the link now, the driver finishes it off-thread.
    if (play && performance.now() - (this._warmW || 0) > 2500) {      // (wall clock: a debug sim stepping minutes in one call warms once, not per 2.5 game-s)
      this._warmW = performance.now();
      const nc = this.chapters?.at(this.b.s + 400);      // the next chapter's sky backdrop: loaded and uploaded before its portal
      if (nc && !nc.bonus) this.env?.preloadBackdrop?.(nc.def.look ? nc.def.look.sky : CH_SKY[nc.id]);
      const R = this.ctx.fx.renderer; if (R) try { this.ctx.fx.warmNew?.(R, this.ctx.scene, this.ctx.camera); this.env?.warmBackdrop?.(R, this.ctx.camera, this.ctx.scene); } catch (e) { /* a failed warm-up never stops the run */ }      // (compileAsync: KHR_parallel_shader_compile links off the frame)
    }
    this.track.trim(this.b.s - 70);
    this.obstacles.trim(this.b.s - 70);
    this.obstacles.update(dt, beat, this.b);
    if (play) { this.rhythm?.update(dt, beat); if (this.rhythm?.strip) this.tip('rhythm', 'RİTİM HATTI: altın pedlere vuruşta bas!', false); }
    this.env.fogPress = this.fogK > this.mutFog ? this.fogK : this.mutFog;
    this.env.ballVs = this.b.vs;
    this.env.update(dt, this.ctx.camera, this.b, beat);
    if (this.recK > 0.01 && this.env.sunL) { const k = this.recK * (1 + (calmMotion() ? 0 : 0.12 * Math.sin(this.time * 6.3))); this.env.sunL.intensity *= 1 + 0.45 * k; this.env.hemi.intensity *= 1 + 0.15 * k; }
    // Size changes animate quickly instead of popping (crash = visible shrink).
    this.rShown += (this.b.r - this.rShown) * Math.min(1, dt * 12);
    this.ctx.ball.setRadius(this.rShown);
    this.placeBall(false, dt);
    this.updatePenguins(dt);
    this.updateYeti(this.countT > 0 ? rdt : dt);      // (the opening shot: the Yeti roars and runs in real time while the world waits)
    this.ctx.fx.update(dt, this.ctx.ball);
    this.updateCamera(rdt);
    this.yetiPeek(rdt);
  }

  // lane count of the piece under the ball (3 -> 4 -> 5 as the track widens); lane = signed lane offset (half lanes when even)
  laneW() { return RCFG.laneW; }
  laneMax() { return (LANES.length - 1) / 2; }
  laneSnap(l) { const n = LANES.length, m = (n - 1) / 2; return clamp(n % 2 ? Math.round(l) : Math.floor(l) + 0.5, -m, m); }
  sectionStrip(pc) {
    this._secPc = pc;
    if (pc.secName && !this.level && !this.daily) this.markSection(pc.secK);
    const nm = pc.secName;      // (track.js SECS: a section names its first piece; a plain set piece needs no name, it is in view)
    if (!nm || pc.loop || (this.level && !pc.secName) || this.state !== 'play' || this.tut) return;      // (a ring: its DÖNGÜ! call-out says it, a strip would sit on the ball at the top)
    if (this.chap && this.b.s < this.chap.s0 + 30) return;      // the chapter pill + first-entry sentence own the first 30 m (one message at a time)
    if (ROUND_KINDS.has(pc.kind) || this.peak()) this.slot(7.5, true);      // the set piece's name always shows (a small pill) and holds the centre slot: flavour and skill tags wait (its own DÖNGÜ! call-out, 11, still lands)
    this.ctx.ui.runnerSection?.(nm);
  }
  syncLanes() {
    const b = this.b, pc = this.track.pieceAt(b.s);
    if (b.s < 100) this.widenS = -1;
    if (pc && pc !== this._secPc) this.sectionStrip(pc);
    if (!pc || !pc.n) return;
    if (pc.n !== LANES.length) { setLanes(pc.n); this.lane = this.laneSnap(this.lane); }
    if (pc.widen && pc.s0 > (this.widenS ?? -1)) { this.widenS = pc.s0; this.float('ŞERİT AÇILDI!', 'big'); this.kick += 1.5; }
    if (pc.narrow) {
      if (pc.s0 > (this.narrowS ?? -1)) { this.narrowS = pc.s0; this.kick += 1; }
      // the outer lanes close: a ball in a closing lane is pushed one lane inward at a time (never killed by the narrowing)
      if (pc.hwAt && this.lane !== 0) {
        const lim = pc.hwAt(Math.min(pc.s1 - 0.5, b.s + 7)) - 1.4 + 0.01;
        let g = 0;
        while (Math.abs(this.lane * RCFG.laneW) > lim && Math.abs(this.lane) > (LANES.length % 2 ? 0.01 : 0.51) && g++ < 4) this.lane -= Math.sign(this.lane);
      }
    }
  }

  updatePlay(dt, beat) {
    const { input, ui } = this.ctx;
    const b = this.b;
    const tr = this.track;
    this.syncLanes();
    const counting = this.countT > 0;

    // ---- junction runtime (inert when the track has no junctions) ----
    const J = this.juncTick(b, tr);
    if (this.state !== 'play') return;
    this.forkTick(dt, b, tr);
    this.sprintTick(dt, b);

    // ---- input ----
    const hw = Math.max(1, tr.halfWidth(b.s) || tr.pieceAt(b.s)?.halfWidth || 3.5);
    input.consumeDx(); // free drag isn't used here — lanes are
    if (counting) {      // the countdown eats these ... except a jump pressed in its last 120 ms, which fires at "go"
      if (input.consumeJump() && this.countT <= 0.12) this.jumpBufT = RCFG.jumpBuf;
      input.consumeDive(); input.consumeDoubleTap();
    }
    let lane = input.consumeLane();
    if (this.mutInv) lane = -lane;      // TERS DÜNYA
    if (!counting) this.holding = false; else if (this.holding) lane = 0;
    if (lane && this._fkOpen && !counting) { this.chooseRoad(lane > 0 ? 1 : 0, false); input.endGesture?.(); lane = 0; }      // YOL AYRIMI: here a swipe picks the road
    if (this.wallRun) {
      // a missed turn is already a crash: nothing you do now counts
      lane = 0;
      input.consumeJump(); input.consumeDive(); input.consumeDoubleTap();
    } else {
      // No swipe is dropped for coming a hair early: a swipe toward the corner up to 120 ms before the turn window opens is held
      // and fires the moment it opens; a lane swipe made on the rope (it can't steer) fires when the rope lets go.
      if (this.turnBufT > 0) this.turnBufT -= dt;
      const toward = lane !== 0 && J && !this.jnDone && Math.sign(lane) === J.dir;
      if (J && this.jnOpen && (toward || this.turnBufT > 0)) {
        // A swipe toward the corner inside the turn window IS the turn (not a lane change): the touch is spent.
        this.turnBufT = 0;
        this.commitTurn(J, false);
        input.endGesture?.();
        if (toward) lane = 0;
      } else if (toward && turnBuffered(b.s, this.jnSA, b.vs)) {
        this.turnBufT = TURN_BUF * 2;
        input.endGesture?.();
        lane = 0;
      }
      if (this.zip && lane) { this.laneBuf = lane; this.laneBufT = TURN_BUF; lane = 0; }
      else if (this.laneBufT > 0) {
        this.laneBufT -= dt;
        if (!this.zip) { this.laneBufT = 0; lane = clamp(lane + this.laneBuf, -2, 2); this.laneBuf = 0; }
      }
    }
    if (lane) { this.laneChange(lane); if (this.hintOn && !counting) { this.hintOn = false; ui.hint?.(false); } }
    this.targetU = this.lane * RCFG.laneW;
    if (!counting && !this.wallRun) {
      if (input.consumeJump()) { ui.hint(false); this.hintOn = false; if (this.ride.on) this.ride.launch(); else this.jumpBufT = RCFG.jumpBuf; }
      if (this.ride.on) { if (input.consumeDive()) this.ride.pound(); }
      else if (input.consumeDive()) {
        const now = this.time, dbl = this.bait > 0 && now - this.baitTap < 0.4;      // down, down: drop the bait
        this.baitTap = now;
        if (dbl && this.useBait(false)) this.baitTap = -9; else this.dive();
      }
      if (input.consumeDoubleTap()) this.trySled();
    }
    this.tickJump(dt);
    this.driftTick(dt);
    this.diveT -= dt;
    this.duckT -= dt;

    // ---- speed: downhill pace + size bonus; rocket overrides ----
    const base = this.spd(b.s) * this.mutSpd * (1 + this.tier * RCFG.sizeSpeed);
    // Everything that makes you faster adds up here, is capped together and eases in and out over about a second: you feel a push that swells, never a jerk or a pile of jerks.
    const flat = (SPRINT_K - 1) * this.sprK + (this.cardRiskT > 0 ? 0.04 : 0) + (this.riskT > 0 ? 0.2 : 0) + (this.slideT > 0 ? 0.15 : 0) + (this.rhythm ? this.rhythm.speedK - 1 : 0) + (this.chapSpd - 1) + (this.ride.speedK - 1)
      + (this.level ? 0 : 0.1 * this.mom + this.hopV / base + (this.dashT > 0 ? 0.15 : 0) + (this.driftT > 0 ? this.driftK : 0)), big = this.rocketT > 0 ? (this.boardOn ? 0.05 : 0.3) : this.blastT > 0 ? 0.25 : 0;
    this.evK += (Math.max(big, Math.min(RCFG.evMax, flat)) - this.evK) * (1 - Math.exp(-1.8 * dt));
    const top0 = base, top = base * (1 + this.evK);      // (the Yeti's logic reads the plain pace top0, so a surge never reads as a stumble)
    this.topV = top;
    if (b.vs < top) b.vs = Math.min(top, b.vs + (this.recT > 0 ? RCFG.accel + 0.7 * top : Math.min(RCFG.accel, 0.8 + 1.6 * (top - b.vs))) * dt);
    else b.vs = Math.max(top, b.vs - Math.min(4, 0.8 + 1.2 * (b.vs - top)) * dt);
    this.invulnT -= dt; this.recT -= dt;
    this.coyoteT -= dt;
    this.iceT -= dt;
    this.slideT -= dt; this.slideMsgT -= dt; this.tunnelMsgT -= dt;
    if (this.magnetT > 0) this.magnetT -= dt;
    if (this.abil === 'altin') { const n = this.obstacles.next; if (n) { if (this._gemNext && n.gem > this._gemNext) n.gem -= 200 + 40 * this.cs; this._gemNext = n.gem; } }
    if (this.x2T > 0) this.x2T -= dt;
    if (this.superT > 0) this.superT -= dt;
    if (this.helmetT > 0) { this.helmetT -= dt; if (this.helmetT <= 0 && this.helmet) { this.helmet = false; this.float('KASK GİTTİ', ''); } }
    if (this.sledCdT > 0) this.sledCdT -= dt;
    if (this.sledT > 0) { this.sledT -= dt; if (this.sledT <= 0) { this.sledCdT = RCFG.sledCd; this.float('KIZAK BİTTİ', ''); } }
    if (this.rocketT > 0) {
      this.rocketT -= dt;
      if (Math.random() < dt * 40) this.burst(1, 0xffa040, 2);
      if (this.boardOn && this.rocketT > 0 && this.rocketT < 1.5 && (this.rocketT * 4 | 0) !== ((this.rocketT + dt) * 4 | 0)) this.ctx.audio.hop?.(0.3, 4);      // the last 1.5 s: a tick every 0.25 s
      if (this.rocketT <= 0) { this.invulnT = Math.max(this.invulnT, this.boardOn ? 1.5 : 1); this.yetiHoldT = 0; if (this.boardOn) { this.boardOn = false; this.mistBurst(10, 0x6af0ff, 4, 1); this.ctx.audio.bump?.(0.6); } }
    }
    if (this.cannonN > 0) this.cannonTick(dt);
    this.furyTick(dt);
    this.flowStateTick(dt / Math.max(0.2, this.timeScale));      // (FLOW STATE counts real seconds: a jump slow-mo does not stretch it)
    if (this.rampT > 0) { this.rampT -= dt; if (Math.random() < dt * 30) this.burst(1, 0xffd060, 2); if (this.rampT <= 0) this.float('YIKIM BİTTİ', ''); }
    if (this.ghostT > 0) { this.ghostT -= dt; if (this.ghostT <= 0) { this.setGhost(false); this.float('HAYALET BİTTİ', ''); } }
    if (this.riskT > 0) { this.riskT -= dt; if (this.riskT <= 0) this.float('RİSK BİTTİ', ''); }
    if (this.cloneT > 0) { this.cloneT -= dt; if (this.cloneT <= 0) this.endClone(false); }
    if (this.nearT > 0) { this.nearT -= dt; if (this.nearT <= 0) this.nearChain = 0; }
    this.punch = Math.max(0, this.punch - dt * 4);
    this.tickLater(dt);
    if (!counting) {
      this.buffTick(dt);
      this.hungerTick(dt);
      this.hardTick();
    }
    if (this.state !== 'play') return;

    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = dt / steps;
    for (let i = 0; i < steps && this.state === 'play'; i++) this.step(h, hw);
    if (this.state !== 'play') return;
    if (this.grounded) {
      this.groundT += dt;
      if (this.stompN && this.groundT > 0.25) { this.stompN = 0; ui.stompCombo?.(0); }
      if (this.groundT > 0.25) { this.hopN = 0; this.diveN = 0; }      // standing on the snow breaks the hop / dive chains
    } else this.groundT = 0;

    // ---- Yeti: right behind you at the start and while you stumble, otherwise it falls back ----
    this.yetiTick(dt, top0);
    this.sonicTick(dt);

    this.bossTick(dt);
    this.rideGift();
    this.ride.tick(dt);
    this.lb?.tick(dt);
    if (this.finishAt && this.b.s >= this.finishAt) this.finish();      // (the fight could not load)
    this.chaseTick(dt);
    this.progression(dt); this.perkTick();
    this.zoneTick();
    this.fogK += (this.fogTarget - this.fogK) * Math.min(1, dt * 2.5);
    this.fogTarget = 0;

    // ---- scoring / music ----
    if (this.dblT > 0) this.dblT -= dt;
    if (this.turboT > 0) this.turboT -= dt; else this.turboN = 0;
    if (this.dashT > 0) this.dashT -= dt;
    if (this.driftT > 0) this.driftT -= dt;
    if (this.burstT > 0 && (this.burstT -= dt) <= 0) this.burstEnd();
    this.score += b.vs * dt * this.mult * (this.dblT > 0 ? 2 : 1);
    if (b.vs > this.maxVs) this.maxVs = b.vs;
    this._bl = this.blastT > 0 ? this._bl + dt : 0; if (this._bl > this.maxBlast) this.maxBlast = this._bl;
    music.setBpm(bpmAt(b.s) + (this.blastT > 0 ? 10 : 0));
    music.setIntensity(this.blastT > 0 || this._recNear || this.sprK > 0.5 ? 1 : clamp(0.55 + 0.4 * this.recK + b.s / 4000 + (this.stumbleT > 0 ? 0.35 : 0), 0.55, 1));
    this.ctx.audio.setRoll(this.grounded ? 0.12 + 0.88 * clamp((b.vs - 14) / 42, 0, 1) : 0, clamp(b.r / 1.5, 0, 1) * 0.5);
    this.updateHud();

    // Remember a safe spot for "DEVAM ET" (never inside a junction approach: reviving there would be a trap).
    this.safeT -= dt;
    if (this.safeT <= 0 && this.grounded && !this.jnNear && Math.abs(b.u) < hw - 0.8 && tr.surfaceAt(b.s, b.u) !== -Infinity) {
      this.safeT = 0.4;
      this.lastSafe.s = b.s;
      this.lastSafe.u = b.u;
    }
  }

  // KAR KANONU: auto-fires a snowball every 0.3 s at the nearest breakable blocker ahead in the ball's lane (5 shots, 25 s).
  cannonTick(dt) {
    this.cannonT -= dt; this.cannonCd -= dt;
    if (this.cannonT <= 0) { this.cannonN = 0; this.cannonChip(); return; }
    if (this.cannonCd > 0 || this.grind || this.zip) return;
    const b = this.b, o = this.obstacles.snipe?.(b.s, b.u, 26 + b.vs * 0.25);
    if (!o) return;
    this.cannonCd = 0.3; this.cannonN--;
    const { audio, platform } = this.ctx;
    for (let i = 1; i <= 5; i++) {      // the snowball's streak from the ball to the target
      const t = i / 5;
      this.track.toWorld(b.s + (o.s - b.s) * t, b.u + (o.u - b.u) * t, b.h + 0.9 + 0.2 * Math.sin(t * Math.PI), _v);
      this.ctx.fx.puff(_v.x, _v.y, _v.z, 0, 0.3, 0, 0.5, 0.35, 0xffffff, 0.9);
    }
    this.debris({ s: o.s, u: o.u, h: 0, color: o.color }, 12);
    this.smashes++; this.addFlow(1.5); this.score += 40 * Math.max(1, o.tough) * this.mult;
    audio.crash?.(0.5); platform.haptic('light');
    this.kick += 1; this.trauma = Math.min(1, this.trauma + 0.1);
    if (this.cannonN <= 0) this.cannonT = 0;
    this.cannonChip();
  }

  // YETİ ÖFKESİ meter: near misses + stomp chains fill it (~8 near misses); full -> 5 s of snowball rain, invulnerable, score x2.
  addFury(a) {
    if (this.furyT > 0 || this.state !== 'play') return;
    this.fury = Math.min(1, this.fury + a * (this.abil === 'kizilkaos' ? 1.2 + 0.05 * this.cs : 1));
    if (this.fury < 1) return;
    this.fury = 1; this.furyT = 5; this.furyCd = 0;
    const { audio, platform } = this.ctx;
    this.queueBanner('YETİ ÖFKESİ!', 5, 1.6, true);
    audio.milestone?.(5); audio.win?.(); platform.haptic('success');
    this.mistBurst(24, 0xff6a3a, 6, 1.3); this.kick += 4; this.punch = Math.min(1.5, this.punch + 1);
  }

  furyTick(dt) {
    const ui = this.ctx.ui;
    if (this.furyT <= 0) {
      if (this.fury > 0 && this.state === 'play') { this.fury = Math.max(0, this.fury - 0.012 * dt); ui.runnerGoal?.('fury', 0, this.fury); }
      return;
    }
    this.furyT -= dt;
    this.fury = Math.max(0, this.furyT / 5);
    this.invulnT = Math.max(this.invulnT, 0.25);
    this.glowT = Math.max(this.glowT, 0.2);
    ui.runnerGoal?.('fury', 0, this.fury);
    if (this.furyT <= 0) { this.fury = 0; this.furyT = 0; this.float('ÖFKE BİTTİ', ''); if (this.level) ui.runnerGoal?.(null); return; }
    this.furyCd -= dt;
    const b = this.b;
    if (Math.random() < dt * 14) {       // fiery sparks around the ball
      this.track.toWorld(b.s + 1 + Math.random() * 3, b.u + (Math.random() - 0.5) * 2, b.h + 0.5 + Math.random(), _v);
      this.ctx.fx.puff(_v.x, _v.y, _v.z, 0, 0.8, 0, 0.5, 0.4, Math.random() < 0.5 ? 0xff5a2a : 0xffb040, 0.9);
    }
    if (this.furyCd > 0 || this.grind || this.zip) return;
    const o = this.obstacles.snipe?.(b.s, b.u, 40 + b.vs * 0.3);
    if (!o) return;
    this.furyCd = 0.22;
    for (let i = 1; i <= 5; i++) {
      const t = i / 5;
      this.track.toWorld(b.s + (o.s - b.s) * t, b.u + (o.u - b.u) * t, b.h + 1.6 - 1.2 * t, _v);
      this.ctx.fx.puff(_v.x, _v.y, _v.z, 0, 0.3, 0, 0.6, 0.4, 0xffffff, 0.9);
    }
    this.debris({ s: o.s, u: o.u, h: 0, color: o.color }, 12);
    this.smashes++; this.addFlow(1.5); this.score += 40 * Math.max(1, o.tough) * this.mult;
    this.ctx.audio.crash?.(0.5); this.kick += 0.8; this.trauma = Math.min(1, this.trauma + 0.08);
  }

  // ---------- input actions ----------
  laneChange(lane) {
    if (this.chaseK > 0.5) lane = -lane;      // BOULDER CHASE: the camera looks back at the ball, so a swipe right moves it to the right of the screen
    const { ui, platform, audio } = this.ctx;
    const b = this.b;
    ui.hint(false);
    if (this.grind) { this.grind = null; this.grounded = false; b.vh = 2.5; }   // hop off the rail sideways
    const prev = this.lane;
    this.lane = clamp(prev + lane, -this.laneMax(), this.laneMax());
    if (this.lane === prev) {
      // Already on the edge lane: a soft nudge into the snow bank instead of a fake lane change.
      b.vu += Math.sign(lane) * 5;
      audio.bump(0.15);
      platform.haptic('light');
      return;
    }
    platform.haptic('select'); audio.swish?.(Math.sign(lane));
    this.mistBurst(4, 0xffffff, 2, 0.8);
    // Snappy: the move starts this very frame; the ball answers with a tiny anticipation squash (the squash spring overshoots
    // into a stretch = the settle) and powder flung off the side it just left.
    if (this.grounded && !this.grind) { this.squash = Math.max(this.squash, 0.16); this.sqV = Math.min(this.sqV, 0); }
    this.laneSpray(Math.sign(lane));
  }

  // Three puffs thrown out of the trailing side of the ball (dir = the way it is moving). Allocation-free (ring-buffer puffs).
  laneSpray(dir) {
    const f = _f2, p = this.ctx.ball.group.position, r = this.rShown, fx = this.ctx.fx;
    this.track.frame(this.b.s, f);
    for (let i = 0; i < 3; i++) {
      const v = 2.4 + i * 0.9;
      fx.puff(p.x - f.right.x * dir * r * 0.9, p.y - r * 0.8 + i * 0.12, p.z - f.right.z * dir * r * 0.9,
        -f.right.x * dir * v, 1.2, -f.right.z * dir * v, 0.35 + r * 0.35, 0.55, this.biomeMist ?? 0xffffff, 0.5);
    }
  }

  dive() {
    if (this.grind) return;     // swipes down are ignored on a rail
    if (this.boardOn && this.rocketT > 0) this.rocketT = 0.001;      // HOVERBOARD: a down swipe ends the flight early and slams to the snow
    const b = this.b;
    this.diveT = 0.7;
    if (!this.grounded && !this.zip) {
      // Slam: drop to the snow fast and duck on landing (the low-bar phrase right after a log needs it).
      let dv = RCFG.diveV;
      if (!this.level) {
        this.diveAir = true;
        // homing: a critter 1-12 m ahead within one lane pulls the dive into its lane, and when its head is in reach the slam is AIMED (the fall speed that arrives on top of it
        // after ds / vs seconds, never faster than the plain slam), so the dive-stomp lands where the ball was aimed and cannot tunnel through the critter's thin stomp window
        const c = this.obstacles.critters?.nextAhead(b.s + 1);
        if (c && c.s - b.s < 12) {
          const da = this.laneSnap(c.cu / RCFG.laneW) - this.lane;
          if (Math.abs(da) <= 1) {
            if (da) this.laneChange(da);
            const t = Math.max(0.05, (c.s - b.s - 0.3) / Math.max(10, b.vs)), need = ((c.ht || 0.5) * 0.9 - b.h + 0.5 * RCFG.gravity * (this.lowG ? 0.5 : 1) * t * t) / t;
            if (need <= -1) dv = Math.max(RCFG.diveV, need);
          }
        }
      }
      if (b.vh > dv) b.vh = dv;
      this.duckOnLand = true;
      this.ctx.audio.whoosh();
    } else if (this.grounded) {
      this.duckT = 0.65;
      this.ctx.audio.whoosh();
      this.mistBurst(5, 0xffffff, 2, 0.8);
    }
  }

  // Jump buffer: a press shortly before landing (or while a gap edge is still ahead) still counts.
  tickJump(dt) {
    const b = this.b;
    if (this.hopWinT > 0) this.hopWinT -= dt;
    if (this.jumpBufT > 0) {
      let fired = false;
      if (this.grind) { this.grind = null; fired = true; this.jump(RCFG.jumpV, false); }       // hop off the rail
      else if (!this.zip && this.edgeS < 0 && (this.grounded || this.coyoteT > 0)) {
        fired = true;
        if (!this.edgeAssist()) this.jump(RCFG.jumpV, false, this.hopWinT > 0);      // a press within 80 ms AFTER touchdown is a perfect hop too
      }
      else if (this.airJ > 0 && !this.grounded && !this.zip && this.coyoteT <= 0 && this.edgeS < 0 && this.b.vh < 6) { fired = true; this.airJ--; this.jump(RCFG.jumpV * 0.9, true); }
      if (fired) this.jumpBufT = 0; else this.jumpBufT -= dt;
    }
    if (this.edgeS >= 0) {
      if (!this.grounded || this.zip) this.edgeS = -1;
      else if (b.s >= this.edgeS - b.vs * 0.03) { this.edgeS = -1; this.jump(RCFG.jumpV, false); }
    }
  }

  // A jump pressed a little BEFORE the take-off edge of a plain gap would land in the hole: hold it until the edge
  // (only when jumping right now would not clear the gap anyway). Returns true when the jump is being held.
  edgeAssist() {
    const b = this.b;
    if (!this.grounded) return false;
    const g = this.gapEdgeAhead(b.s, b.vs * 0.2);
    if (!g) return false;
    let v = RCFG.jumpV;
    if (this.superT > 0) v *= RCFG.superJumpK;
    if (this.buffs.has('yay')) v *= 1.35;
    const fl = flightDist(b.vs, v, 0, RCFG.gravity * (this.lowG ? 0.5 : 1));
    if (b.s + fl >= g.far + 0.3) return false;      // jumping right now already clears it
    this.edgeS = g.edge;
    return true;
  }

  gapEdgeAhead(s, maxD) {
    const tr = this.track;
    let p = tr.pieceAt(s);
    for (let k = 0; k < 2 && p; k++) {
      if (p.kind === 'gapJump' && p.gapS0 !== undefined && p.gapS0 > s && p.gapS0 - s <= maxD) {
        const r = this._gapRes || (this._gapRes = { edge: 0, far: 0 });
        r.edge = p.gapS0; r.far = p.gapS1;
        return r;
      }
      p = tr.pieceAt(p.s1 + 0.1);
    }
    return null;
  }

  // Double-tap: ride a sled (Subway's hoverboard) — one free crash for its duration, then a cooldown.
  trySled() {
    const { ui } = this.ctx;
    const meta = this.ctx.meta;
    if (this.sledT > 0) return;
    if (this.sledCdT > 0 || this.helmetT > 0 || this.helmet) {
      if ((meta?.sleds?.() ?? 0) > 0) ui.toastSoft?.(this.sledCdT > 0 ? `Kızak ${Math.ceil(this.sledCdT)} sn sonra hazır` : 'Zaten korunuyorsun');
      return;
    }
    if (meta?.useSled?.()) {
      this.sledT = this.dur('sled');
      this.ctx.audio.milestone(2);
      this.float('KIZAK!', 'big');
      this.powerups = (this.powerups || 0) + 1; meta?.track?.('powerup', { kind: 'sled' });
    }
  }

  // ---------- junctions (Temple Run turns) ----------
  // Consumes track.junctionAt(s) -> { s0, s, dir, id } (the junction whose [s0 - 60, s + 6] contains s, else null).
  // Inside the window [s0, s) a swipe toward `dir` is a TURN. Passing the corner without one is the barrier (lethal).
  juncTick(b, tr) {
    const { ui } = this.ctx;
    const J = tr.junctionAt ? tr.junctionAt(b.s) : null;
    this.jnJ = J;
    if (!J) {
      if (this.jnId !== null) { this.jnId = null; this.jnOpen = false; this.jnNear = false; this.juncSlow = false; this.cornerK = 0; }
      this.turnBufT = 0;
      return null;
    }
    const id = J.id !== undefined ? J.id : J.s;
    if (id !== this.jnId) {
      this.jnId = id;
      this.jnDone = false;
      this.jnOpen = false;
      this.jnTut = (this.ctx.save.runnerTurnHints?.() ?? 9) < 1;
    }
    const vs = Math.max(b.vs, 1);
    const win = Math.max(J.s - J.s0, RCFG.juncMinSecs * vs);     // never shorter than ~0.9 s at the current speed
    const sA = this.jnSA = J.s - win;
    const grace = this.jnGrace = Math.max(0.8, 0.06 * vs);
    this.jnNear = b.s >= sA - vs;
    const open = !this.jnDone && b.s >= sA && b.s <= J.s + grace;
    if (open) {
      if (!this.jnOpen) {
        this.jnCueT = -1;
        this.tip('turn', KEYS ? 'VİRAJ: köşede ← → ya da A D ile dön!' : 'VİRAJ: köşede dönüş yönüne kaydır!', false);
        if (this.jnTut) {
          this.juncSlow = true;
          ui.hint?.(true, KEYS ? (J.dir > 0 ? '→ ya da D: SAĞA DÖN' : '← ya da A: SOLA DÖN') : J.dir > 0 ? 'SAĞA KAYDIR ➜' : '⬅ SOLA KAYDIR');
        }
      }
      if (this.time - this.jnCueT >= 0.08) {
        this.jnCueT = this.time;
        ui.turnCue?.(J.dir, clamp((b.s - sA) / Math.max(1, J.s - sA), 0, 1));
      }
    } else if (this.jnOpen) {
      ui.turnCue?.(0, 0);
      this.juncSlow = false;
    }
    this.jnOpen = open;
    if (!this.jnDone && b.s > J.s + grace) this.missTurn(J);
    return J;
  }

  // ---------- YOL AYRIMI (route forks): track.held = the fork ahead while nobody has chosen ----------
  /** the fork piece has just been laid (~300 m ahead): paint its two signs and stand them in the crook of the road */
  forkSigns(p) {
    const F = p.fork.fork;
    this._fkTxt = F.opts.map((o, i) => { const P = PAYS[o.pay], d = o.def; return { icon: o.icon, name: UPL(d.parts ? d.parts.map(t).join(' × ') : t(d.name)), pay: P[0] + ' ' + t(P[1]), tag: t(i === F.calm ? 'SAKİN' : 'ÇILGIN'), isNew: o.isNew ? t('HİÇ GÖRMEDİN!') : '', wild: i !== F.calm }; });
    if (typeof document === 'undefined') return;
    const m = paintSigns(this._fkTxt, 1 - F.calm);
    this.track.frame(p.s1, _f2);
    _x.copy(_f2.tan).setY(0).normalize();
    _m.makeBasis(_ax.set(-_x.z, 0, _x.x), WORLD_UP, _v.copy(_x).negate()).setPosition(_f2.pos.x + _x.x * 20, _f2.pos.y, _f2.pos.z + _x.z * 20);
    m.matrix.copy(_m); m.matrixWorldNeedsUpdate = true; m.visible = true;
    if (m.parent !== this.ctx.scene) this.ctx.scene.add(m);
  }

  forkTick(dt, b, tr) {
    const p = tr.held;
    if (!p) { if (this.forkS > 0 && b.s > this.forkS + 40) { this.forkS = -1; const m = signMesh(); if (m) m.visible = false; } return; }
    const vs = Math.max(b.vs, 1), left = p.s1 - b.s;
    if (left > p.len + 2.4 * vs) return;
    if (this.boss && this.boss.ph !== 'out') { this.boss.ph = 'out'; this.boss.t = 0; this.boss.off0 = this.boss.off; }      // the duel is over before the signs matter
    if (b.s < p.s0) return;
    this.jnNear = true;      // (no card gates, boulders or Yeti sprints while you read)
    if (!this._fkOpen && left <= FORK_SECS * 1.1 * vs) {
      this._fkOpen = true;
      this.ctx.ui._annReset?.(); this._fkCards(this._fkTxt);
      this.ctx.audio.chime?.(); this.ctx.platform.haptic('light');
      this.tip('fork', KEYS ? 'YOL AYRIMI: ← → ya da A D ile yolunu seç!' : 'YOL AYRIMI: sola ya da sağa kaydır, yolunu seç!', true);
    }
    if (left < Math.max(4.5, vs * 0.13)) this.chooseRoad(p.fork.fork.calm, true);      // nobody swiped: the calm road
  }

  chooseRoad(side, auto) {
    const tr = this.track, p = tr.held;
    if (!p) return;
    const F = p.fork.fork, o = F.opts[side], { audio, platform } = this.ctx;
    F.pick = side; this._fkOpen = false; this.forkS = p.s1; this.forkSide = side;
    tr.takeFork(side);
    this._fkCards(null, side);
    this.ctx.ui.hint?.(false); this.hintOn = false;
    this.jnLean = (side ? 1 : -1) * 0.3; this.jnLeanT = 0.45; this.camLookBias = (side ? 1 : -1) * 1.8; this.camLookBiasT = 0.7;
    this.ctx.meta?.track?.('fork', { id: o.id, wild: side !== F.calm, auto: !!auto });
    if (auto) { audio.whoosh?.(); return; }
    this.score += 100 * this.mult; this.addFlow(3);
    this.fovPunch(4); this.kick += 2;
    if (audio.turnOk) audio.turnOk(true);
    platform.haptic('success'); this.laneSpray(side ? 1 : -1); this.mistBurst(8, 0xffffff, 3.5, 0.9);
  }

  /** the two cards at the screen edges that say what the signs say (readable from the first moment); null hides them, `pick` pops the taken one */
  _fkCards(txt, pick = -1) {
    if (typeof document === 'undefined') return;
    if (!txt) { const e = this._fkEl; if (e) { this._fkEl = null; if (pick >= 0) { e.classList.add('p' + pick); setTimeout(() => e.remove(), 420); } else e.remove(); } return; }
    this.voice.hold(3);      // the two signs are the message
    this._fkEl?.remove();
    const el = this._fkEl = document.createElement('div');
    el.className = 'rf';
    el.innerHTML = txt.map((o, i) => `<div class="rf-c rf-${i ? 'r' : 'l'}${o.wild ? ' w' : ''}"><i>${i ? '' : '◀'} ${o.icon} ${i ? '▶' : ''}</i><b>${o.name}</b><small>${o.pay}</small>${o.isNew ? `<em>${o.isNew}</em>` : ''}</div>`).join('');
    document.body.appendChild(el);
  }

  // ---------- SPRINT: about 4 s of +18 % pace on a clear road full of flakes, then a short calm; the lens, the wind and the music open with it ----------
  sprintTick(dt, b) {
    const sp = this.chap && this.chap.sp, on = !!sp && b.s >= sp[0] && b.s < sp[1] && this.countT <= 0 && !this.boss;
    if (on && this._spr !== sp) {
      this._spr = sp;
      const { audio, platform } = this.ctx;
      this.fovPunch(4);
      audio.gear?.(6); audio.whoosh?.(); platform.haptic('medium'); this.mistBurst(14, 0xffffff, 6, 1.2);
      this.skillTag('DEPAR!', this.payK > 1 ? 'KAR x2' : '', 2, 8);
    }
    this.sprK += ((on ? 1 : 0) - this.sprK) * Math.min(1, dt * (on ? 5 : 2.5));
    if (!on && this.sprK < 0.01) this.sprK = 0;
  }

  commitTurn(J, auto) {
    const { ui, audio, platform } = this.ctx;
    this.jnDone = true;
    this.jnOpen = false;
    this.juncSlow = false;
    ui.turnCue?.(0, 0);
    ui.hint?.(false);
    if (auto) return;
    this.turns++;
    // Timing inside the window: EARLY (reacted to the cue) pays as before, PERFECT (the last stretch before the bend) pays
    // more and hits harder, LATE (right on the corner) is a close call. 0 / 1 / 2.
    const g = turnGrade((this.b.s - this.jnSA) / Math.max(1, J.s - this.jnSA));
    const rw = turnReward(g, this.pTurns), pts = rw.pts * this.mult;
    this.pTurns = g === 1 ? this.pTurns + 1 : 0;
    this.score += pts;
    this.addFlow(rw.flow);
    if (g === 1 && audio.turnOk) audio.turnOk(true); else if (audio.turn) audio.turn(); else audio.whoosh();   // perfect: chord stab + shimmer
    platform.haptic(g === 1 ? 'success' : 'select');
    this.kick += g === 1 ? 3 : 2.5;
    this.jnLean = J.dir * (g === 1 ? 0.3 : 0.22);
    this.jnLeanT = 0.45;
    this.camLookBias = J.dir * 1.6;
    this.camLookBiasT = 0.7;
    this.mistBurst(6, 0xffffff, 3, 0.9);
    if (g === 1) {
      // PERFECT: an FOV punch, a gold flash, a bell in the song's key and a stretch pop
      this.fovPunch(5);
      this.trauma = Math.min(1, this.trauma + 0.1);
      this.squash = -0.3; this.sqV = 0;
      this.mistBurst(10, 0xffe27a, 4.5, 1.1);
      ui.flash?.('gold');
      music.perfect();
    } else if (g === 2) this.fovPunch(3);
    const hints = this.ctx.save.runnerTurnHints?.();
    const teach = hints !== undefined && hints < 3;       // the first three turns ever say "DÖN!" instead of the plain callout
    if (g || !teach) {
      this.skillTag(g === 1 ? (this.pTurns > 1 ? `MÜKEMMEL DÖNÜŞ x${this.pTurns}!` : 'MÜKEMMEL DÖNÜŞ!') : g === 2 ? 'SON ANDA!' : 'DÖNÜŞ',
        '+' + Math.round(pts), g === 1 ? Math.min(3, 1 + this.pTurns) : g === 2 ? 1 : 0, g === 1 ? 9 : 5);
    }
    ui.runnerTurnOk?.(J.dir);
    this.ctx.meta?.track?.('turn', {});
    if (teach) { this.float('DÖN!', 'big'); this.ctx.save.addRunnerTurnHint?.(); }
    if (this.tut) this.ctx.save.setRunnerTutDone?.();         // the first real turn ends the tutorial run for good
  }

  // Passed the corner without turning: shields / flying forgive it, the very first junctions ever teach, otherwise: the barrier.
  missTurn(J) {
    const { ui } = this.ctx;
    this.jnDone = true;
    this.jnOpen = false;
    this.juncSlow = false;
    this.pTurns = 0; this.turnBufT = 0;
    ui.turnCue?.(0, 0);
    ui.hint?.(false);
    if (this.rocketT > 0 || this.zip) { this.jnDone = true; return; }
    if (this.jnTut && this.jnTutMiss < 2) {
      this.jnTutMiss++;
      this.float('KAYDIR!', 'bad');
      return;
    }
    if (this.absorbShield(null)) {
      // the shield / sled / kabuk takes it: the ball is turned for you, you stumble
      this.openStumble();
      this.float('KALKAN KURTARDI!', 'big');
      this.kick += 2;
      return;
    }
    // The barrier: the ball keeps going straight while the road bends away under it, drifts to the OUTSIDE of the corner
    // and runs into the red-white wall (wallStep decides the moment of impact).
    const turn = (J.Lc > 0 && J.R > 0) ? 0.9 * J.Lc / J.R : 1.0;      // heading change of the corner (rad)
    this.wallRun = { dir: J.dir, sC: J.s, Lc: Math.max(4, J.Lc || 8), turn: Math.min(1.3, Math.max(0.6, turn)), t: 0 };
    this.killKind = 'wall';
    this.jumpBufT = 0;
    this.edgeS = -1;
    this.ctx.audio.bump(0.6);
  }

  // A missed turn in progress: the road bends by `turn` over Lc metres, the ball does not. Contact with the barrier = death.
  wallStep(dt, hw) {
    const w = this.wallRun, b = this.b;
    w.t += dt;
    const x = clamp((b.s - w.sC) / w.Lc, 0, 1);
    const ang = w.turn * x * x * (3 - 2 * x);                        // road heading relative to the ball's straight line
    b.u -= w.dir * b.vs * Math.sin(ang) * dt;                         // outside of the corner is -dir
    const wall = hw - 0.45 - b.r * 0.85;                              // the barrier's inner face (track.js _build_junction)
    if (b.s > w.sC + w.Lc * 1.5 || w.t > RCFG.wallMaxT || -w.dir * b.u >= wall) {
      if (-w.dir * b.u > wall) b.u = -w.dir * wall;
      this.hitWall();
    }
  }

  hitWall() {
    const b = this.b;
    this.wallRun = null;
    this.crashes++;
    this.layersLost++;
    this.ctx.meta?.track?.('crash', {});
    b.vs = 0;
    this.crashFx(40);
    this.ctx.audio.crash(1);
    this.ctx.audio.bump(1);
    this.die('wall');
  }

  // ---------- hunger ----------
  hungerTick(dt) {
    const b = this.b, ui = this.ctx.ui;
    if (this.meltGraceT > 0) this.meltGraceT -= dt;
    const melting = this.meltK > 0 && this.time >= RCFG.meltGrace && this.meltGraceT <= 0
      && !this.zip && this.rocketT <= 0 && this.invulnT <= 0 && !this.buffs.has('donma');
    if (melting) {
      this.grow -= meltRate(this.tier, b.s, RCFG, this.meltK) * dt;
      if (this.grow < 0) {
        if (this.tier > 0) { this.tier--; this.grow += 1; this.onMeltDrop(); }
        else { this.grow = 0; this.state === 'play' && this.die('melt'); return; }
      }
    }
    this.syncRadius();
    const warn = this.meltK > 0 && this.tier === 0 && this.grow < 0.5;
    if (warn && melting) {
      this.meltWarnT -= dt;
      if (this.meltWarnT <= 0) { this.meltWarnT = 5; this.float('ERİYORSUN!', 'bad'); this.ctx.platform.haptic('warning'); }
    } else if (!warn) this.meltWarnT = 0;
    this.hungerWarn = warn;
    ui.hunger?.(this.hungerFrac(), warn);
  }

  // A tier lost to melting: no Yeti, no stumble — just a soft blue puff.
  onMeltDrop() {
    this.syncRadius();
    this.mistBurst(8, 0xaed8ff, 2.5, 0.9);
    this.squash = Math.max(this.squash, 0.25);
    this.ctx.platform.haptic('light');
    this.ctx.audio.pop(0.25, 0);
  }

  // Hardness grows smoothly with distance (never in one step at a layer boundary).
  hardTick() {
    if (this.level || this.duel || this.b.s < this.hardS + 60) return;
    this.hardS = this.b.s;
    const k = Math.min(3, this.baseHard * (1 + RCFG.hardRamp * this.b.s / RCFG.layerLen));
    this.obstacles.setHardness?.(k);
    this.track.setHardness?.(k);
  }

  // ---------- buff cards ----------
  buffTick(dt) {
    const ui = this.ctx.ui;
    this.buffs.update(dt, this._onBuffEnd);
    if (this.buffs.size) {
      this.buffTickT -= dt;
      if (this.buffTickT <= 0) { this.buffTickT = 0.25; ui.buffTick?.(this.buffs.list); }
    }
    if (!this.level && depthFull(this.depth)) {       // the first runs have no cards at all: nothing to read, nothing to pick
      this.buffT -= dt;
      if (this.buffT <= 0) {
        if (this.jnNear || this.zip || this.rocketT > 0) this.buffT = 1.5;     // not in the middle of a corner approach
        else if (this.tut) this.grantBuff();
        else if (this.gate) this.buffT = 2;                       // the very first run keeps the old auto card
        else { this.spawnGate(); this.buffT = rand(RCFG.buffEvery[0], RCFG.buffEvery[1]); }
      }
    }
    if (this.cardRiskT > 0) this.cardRiskT -= dt;
    if (this.gate) this.gateTick(dt);
  }

  // KART KAPISI: ~60 m ahead two card billboards across the outer lanes (left / right): one SAFE, one RİSKLİ (longer card, but
  // the Yeti closes in and you run +8% for a while). Rolling through one grants it; missing both grants nothing.
  spawnGate() {
    const b = this.b, tr = this.track;
    const a = rollBuff(this.buffs, Math.random, this.lastBuff);
    let r = rollBuff(this.buffs, Math.random, a.id), k = 0;
    while (r.id === a.id && k++ < 6) r = rollBuff(this.buffs, Math.random, a.id);
    if (r.id === a.id) r = BUFFS.find((x) => x.id !== a.id);
    const flip = Math.random() < 0.5;
    const cards = [{ def: a, risky: false, secs: BUFF_LEN }, { def: r, risky: true, secs: Math.round(BUFF_LEN * 1.6) }];
    if (flip) cards.reverse();
    const n = LANES.length, us = [LANES[0], LANES[n - 1]];
    if (this.perk === 'sansli') {                     // ŞANSLI KART: a third (safe) card in the middle
      let m = rollBuff(this.buffs, Math.random, a.id), q = 0;
      while ((m.id === a.id || m.id === r.id) && q++ < 6) m = rollBuff(this.buffs, Math.random, a.id);
      cards.splice(1, 0, { def: m, risky: false, secs: BUFF_LEN });
      us.splice(1, 0, 0);
    }
    const gs = b.s + 75;
    const g = new THREE.Group();
    const poleG = this._gatePoleG || (this._gatePoleG = new THREE.CylinderGeometry(0.07, 0.07, 3.6, 5).translate(0, 1.8, 0));
    const poleM = this._gatePoleM || (this._gatePoleM = new THREE.MeshLambertMaterial({ color: 0xffffff }));
    const planeG = this._gatePlaneG || (this._gatePlaneG = new THREE.PlaneGeometry(2.8, 2.1));
    g.userData.mats = []; g.userData.cards = [];
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i], x = us[i];
      let mat;
      if (typeof document !== 'undefined') {
        const cv = document.createElement('canvas');
        cv.width = 256; cv.height = 192;
        const cx = cv.getContext('2d');
        cx.fillStyle = c.risky ? '#d8352a' : '#2a9d5c'; cx.fillRect(0, 0, 256, 192);
        cx.strokeStyle = '#17345c'; cx.lineWidth = 10; cx.strokeRect(5, 5, 246, 182);
        cx.textAlign = 'center'; cx.textBaseline = 'middle';
        cx.font = '72px system-ui, sans-serif'; cx.fillStyle = '#fff'; cx.fillText(c.def.icon, 128, 70);
        cx.font = '900 30px system-ui, sans-serif'; cx.lineWidth = 6; cx.strokeStyle = '#17345c';
        const nm = UP(c.def.name);
        cx.strokeText(nm, 128, 128); cx.fillText(nm, 128, 128);
        cx.font = '900 20px system-ui, sans-serif'; cx.fillStyle = c.risky ? '#ffe066' : '#d6ffe4';
        cx.fillText(t(c.risky ? 'RİSKLİ · UZUN' : 'GÜVENLİ'), 128, 164);
        mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide });
      } else mat = new THREE.MeshBasicMaterial({ color: c.risky ? 0xd8352a : 0x2a9d5c, side: THREE.DoubleSide });
      g.userData.mats.push(mat);
      const m = new THREE.Mesh(planeG, mat);
      m.position.set(x, 3.4, 0); m.scale.setScalar(1.2);
      g.add(m); g.userData.cards.push(m);
      for (const dx of [-1.75, 1.75]) { const p = new THREE.Mesh(poleG, poleM); p.position.set(x + dx, 0, 0); g.add(p); }
    }
    tr.frame(gs, _f);
    tr.toWorld(gs, 0, 0, _v);
    g.position.copy(_v);
    _x.copy(_f.right).negate();
    _m.makeBasis(_f.right, _f.up, _x.crossVectors(_f.right, _f.up));
    g.quaternion.setFromRotationMatrix(_m);
    this.ctx.scene.add(g);
    this.gate = { s: gs, g, cards, us, done: false, clrT: 0, t: 0 };
    const ui = this.ctx.ui, sd = (k) => (cards[k].risky ? 'RİSKLİ' : 'GÜVENLİ');
    ui.holdCentre?.(true);
    ui.toastSoft?.(cards.length > 2 ? '◀ 🍀 3 KART ▶' : `◀ ${sd(0)} · ${sd(1)} ▶`, { prio: 3, drop: true });
    this.obstacles.clearRange?.(gs - 15, gs + 15);
  }

  gateTick(dt) {
    const G = this.gate, b = this.b;
    G.t += dt;
    const cs = G.g.userData.cards, pu = 1 + 0.03 + 0.03 * Math.sin(G.t * 5);
    for (let k = 0; k < cs.length; k++) { cs[k].position.y = 3.4 + 0.08 * Math.sin(G.t * 2.2 + k * 1.7); cs[k].scale.setScalar(1.2 * pu); }
    if (!G.done) {
      G.clrT -= dt;
      if (G.clrT <= 0) { G.clrT = 0.4; this.obstacles.clearRange?.(G.s - 15, G.s + 15); }
      if (b.s >= G.s) {
        G.done = true;
        const w = RCFG.laneW * 0.6;
        let i = -1;
        for (let q = 0; q < G.us.length; q++) if (Math.abs(b.u - G.us[q]) < w) { i = q; break; }
        if (i >= 0) {
          const c = G.cards[i];
          this.grantBuff(c.def, c.secs);
          this.ctx.ui.toastSoft?.(`${c.def.icon} ${UP(c.def.name)}${c.risky ? ' · RİSKLİ' : ''}`, { prio: 2 });
          this.burst(10, c.risky ? 0xff5040 : 0xffe066, 4);
          if (c.risky) { this.cardRiskT = 20; this.gap = Math.max(4, this.gap - 2); }
          G.g.visible = false;
        }
        this.gateRelease();
      }
    } else if (b.s > G.s + 25) this.killGate();
  }

  gateRelease() {
    this.ctx.ui.holdCentre?.(false);
  }

  killGate() {
    const G = this.gate;
    if (!G) return;
    if (!G.done) { G.done = true; this.gateRelease(); }
    this.ctx.scene.remove(G.g);
    for (const m of G.g.userData.mats) { m.map?.dispose(); m.dispose(); }
    this.gate = null;
  }

  // A random temporary card (90 s). Max 3 active: a new one replaces the one with the least time left; the same card
  // just refreshes. The game never pauses — ui.buffAdd plays the card animation at the top edge.
  grantBuff(forced, secs = BUFF_LEN) {
    const { ui, audio, platform } = this.ctx;
    const def = forced || rollBuff(this.buffs, Math.random, this.lastBuff);
    this.lastBuff = def.id;
    const res = this.buffs.add(def.id, secs);
    if (!res) return;
    if (res.replaced) ui.buffRemove?.(res.replaced.id);
    this.buffT = rand(RCFG.buffEvery[0], RCFG.buffEvery[1]);
    if (ui.buffAdd) ui.buffAdd(def.id, def.icon, def.name, secs);
    else this.float(`${def.icon} ${UP(def.name)}`, 'big');
    if (this.perk) this.checkSynergy(def.id);
    if (def.id === 'akis') this.flow = Math.min(100, this.flow + 25);
    if (def.id === 'yetikov') this.stumbleT = 0;
    this.syncRadius();
    if (!ui.buffAdd) { if (audio.chime) audio.chime(); else audio.milestone(3); }     // (ui.buffAdd plays the chime itself)
    platform.haptic('success');
    this.ctx.meta?.track?.('perk', { id: def.id });
  }

  // ---------- RUN-START PERK ----------
  initRunPerk(opts) {
    this.perk = null; this.synHit = []; this.steelUsed = false; this.airJ = 0; this.airJumpMax = 0; this.pickT = 0; this.pickDue = false;
    const ui = this.ctx.ui;
    ui.runnerPerkIcon?.(null);
    if (this.level || this.daily || this.tut || !ui.runnerPerkPick || !depthFull(this.depth)) return;      // no pick screen in the first 2 runs
    if (opts && opts.retry && this._lastPerk) { this.pickT = 1; this.pickPerk(this._lastPerk); return; }      // quick retry keeps your perk: no 6 s pick screen between a death and the next run
    this.pickDue = true;      // the card comes after the first obstacle is cleared (perkTick), never in the first seconds: frame one = ball, Yeti, score, one mission
  }

  /** Offers the run perk once the first obstacle is behind the ball (PERK_AT m; the first one stands well before that). The world waits while the card is up. */
  perkTick() {
    if (!this.pickDue || !this.grounded || this.b.s < PERK_AT || this.gap < 6 || this.countT > 0) return;
    this.pickDue = false; this.pickT = 6.1;
    const offer = rollPerks(this._nRuns < 8 ? 2 : 3);   // early runs: a slim two-card pick
    this.ctx.ui.runnerPerkPick(offer, (id) => this.pickPerk(id), 6);
  }

  pickPerk(id) {
    if (!(this.pickT > 0)) return;
    this.pickT = 0;
    const def = RUN_PERK_BY_ID[id];
    if (!def) return;
    this.perk = this._lastPerk = id;
    if (id === 'kalin') { this.tier = Math.min(4, this.tier + 1); this.maxTier = Math.max(this.maxTier, this.tier); this.syncRadius(); this.rShown = this.b.r; }
    else if (id === 'yetidostu') { this.gapBonus = (this.gapBonus || 0) + 4; this.gap += 4; }
    else if (id === 'cifte') this.airJumpMax = 1;
    this.airJ = this.airJumpMax;
    this.ctx.ui.runnerPerkIcon?.(def.icon, def.name);
    this.ctx.audio.chime?.();
    this.ctx.platform.haptic('success');
    this.ctx.meta?.track?.('run_perk', { id });
  }

  checkSynergy(buffId) {
    const sy = synergyFor(this.perk, buffId);
    if (!sy) return;
    if (sy.perk === 'cifte') this.airJumpMax = 2;
    if (this.synHit.indexOf(sy.name) >= 0) return;
    this.synHit.push(sy.name);
    const ui = this.ctx.ui;
    ui.toastSoft?.(`SİNERJİ! ${RUN_PERK_BY_ID[sy.perk].icon}+${(BUFFS.find((x) => x.id === buffId) || {}).icon} ${sy.name}`, { prio: 3 });
    this.kick += 2; this.burst?.(12, 0xffd34d, 4);
    this.ctx.audio.star?.(2);
  }

  // The kabuk card is spent by absorbing one hit.
  spendBuff(id) {
    if (id === 'kabuk' && this.perk === 'kalin' && !this.steelUsed) { this.steelUsed = true; return; }     // SİNERJİ Çelik Kabuk: survives the first hit
    const e = this.buffs.remove(id);
    if (e) this.ctx.ui.buffRemove?.(id);
  }

  // ---------- the Yeti ----------
  yetiTick(dt, top) {
    const b = this.b;
    if (this.baitT > 0) {                      // the Yeti is busy eating the bait
      this.baitT -= dt;
      if (!this.boss) { this.baitBonus += b.vs * dt; this.stumbleT = 0; this.yetiHoldT = 0; }
      if (this.baitT <= 0) this.baitT = 0;
      if (!this.boss) return;
    } else if (this.baitBonus > 0) this.baitBonus = Math.max(0, this.baitBonus - (this.baitBonus > 12 ? 14 : 1.5) * dt);
    if (this.bread && !this.boss && this.baitT <= 0 && this.gap <= 6) this.useBread();
    if (this.bait > 0 && !this.boss && this.stumbleT > 0 && this.stumbleHits >= 2) this.useBait(true);     // about to be caught: auto-use
    const far = this.buffs.has('yetikov');
    this.pulseCd -= dt;
    if (this.bossLv) { this.pulseT = 0; this.stumbleT = 0; this.gap = RCFG.yetiMax; return; }      // (the Yeti stays home: one monster at a time)
    if (this.boss) { this.pulseT = 0; if (this.stumbleT > 0) this.stumbleT = Math.max(0, this.stumbleT - dt); this.gap = RCFG.yetiMax; return; }
    if (this.pulseT > 0 && !far) { this.pulseT -= dt; if (this.pulseT <= 0) this.pulseEnd(); }   // counts down in every branch (slow / hold / stumble no longer freeze the +2)
    if (far) {
      // The repellent: no window, no hold — it drops back and stays far.
      this.stumbleT = 0; this.pulseT = 0;
      this.yetiHoldT = 0;
      this.gap = Math.min(RCFG.yetiMax, this.gap + 6 * dt);
    } else if (this.yetiHoldT > 0) {
      this.yetiHoldT -= dt;
      this.gap = Math.min(this.gap, RCFG.yetiStart + (this.gapBonus || 0));
    } else if (this.stumbleT > 0) {
      this.stumbleT -= dt;
      this.gap += ((this.stumbleHits >= 2 ? RCFG.yetiStumbleGap - 2.2 : RCFG.yetiStumbleGap) - this.gap) * Math.min(1, dt * 4);
      if (this.stumbleT <= 0) {
        this.stumbleT = 0;
        this.score += 50 * this.mult;
        this.float('KURTULDUN!', 'big');
      }
    } else if (b.vs >= top * RCFG.yetiStumbleSpeed) {
      // YETİ SOLUĞU: every 24-36 s of clean running the Yeti sprints into view just behind you for 3 s (roar, rumble, red edge), then drops back: the chase stays alive without a stumble
      if (this.pulseT <= 0 && this.pulseCd <= 0 && this.gap > 10.5 && !this.jnNear && !this.zip && !this.grind) {
        this.pulseT = 4; this.pulseCd = rand(24, 36); this._pulseCr = this.crashes; this.roar(true);
        this.skillTag('YETİ KOŞUSU!', 'ÇARPAN +2', 3, 9);
      }
      if (this.pulseT > 0) this.gap += (8.2 - this.gap) * Math.min(1, dt * 2.5);
      else this.gap = Math.min(this.mutYMax, this.gap + RCFG.yetiRecover * dt);
    } else {
      this.gap = Math.max(RCFG.yetiStart, this.gap - (top * RCFG.yetiStumbleSpeed - b.vs) * 0.32 * dt);
    }
    if (this.stumbleT > 0) this.minGap = Math.min(this.minGap, this.gap);
    this.roarT -= dt;
    if (this.gap < 8 && !this._chaseHot && this.roarT <= 0) { this.roarT = 6; this.roar(true); }   // edge-triggered + rate-limited
    this._chaseHot = this.gap < 8;
    const pin = this.chap && this.chap.def.pin;       // ÇIĞ KAÇIŞI: the Yeti and its powder wall stay right behind you
    if (pin && !this.boss && this.gap > pin) this.gap = pin;
  }

  // YETİ KOŞUSU (every 24-36 s of clean running, first ~13 s in): for 4 s the Yeti sprints in just behind you; the multiplier is +2 and a near miss pays double.
  // Cleared with no crash it pays 150 x mult and a combo bump. A crash (openStumble) or the bait / repellent cancels it: no free multiplier while stumbling.
  pulseEnd() {
    const pts = Math.round(150 * this.mult);       // (paid at the sprint multiplier, before it drops)
    this.pulseT = 0;
    if (this.crashes !== this._pulseCr || this.state !== 'play') return;
    this.score += pts;
    this.addFlow(4);
    this.kick += 2;
    this.skillTag('KOŞUYU ATLATTIN!', '+' + pts, 2, 7);
    this.ctx.audio.chime?.();
    this.ctx.platform.haptic('success');
  }

  /** BALIK YEMİ: drops the bait; the Yeti stops to eat it for 3 s (gap +12 m and more, no stumble window); in the boss phase it skips the next throw. */
  useBait(auto) {
    if (this.bait <= 0 || this.baitT > 0 || this.state !== 'play') return false;
    if (!(this.boss || this.stumbleT > 0 || this.gap < 9)) return false;
    this.bait--; this.baitT = 3; this.baitBonus = Math.max(this.baitBonus, 12);
    if (this.boss) this.boss.baitSkip = 1;
    this.stumbleT = 0; this.stumbleHits = 0; this.yetiHoldT = 0; this.pulseT = 0;
    this.roar(true); this.ctx.audio.chime?.(); this.ctx.platform.haptic('success');
    this.float('🐟 AFİYET OLSUN!', 'big');
    this.baitChip();
    this.ctx.meta?.track?.('bait_use', { auto: !!auto, boss: !!this.boss });
    return true;
  }

  /** YETİ EKMEĞİ: a warm bread held (max 1); auto-used when the Yeti is within 6 m: it stops to sniff it for 3 s (gap +10 m). */
  useBread() {
    if (!this.bread || this.baitT > 0 || this.state !== 'play') return false;
    this.bread = 0; this.baitT = 3; this.baitBonus = Math.max(this.baitBonus, 10);
    this.stumbleT = 0; this.stumbleHits = 0; this.yetiHoldT = 0; this.pulseT = 0;
    this.roar(true); this.ctx.audio.chime?.(); this.ctx.platform.haptic('success');
    this.float('🥐 YETİ KOKLUYOR', 'big');
    this.breadChip();
    return true;
  }

  _col() {
    let c = document.getElementById('rcol');
    if (!c) { c = document.createElement('div'); c.id = 'rcol'; document.body.appendChild(c); }
    return c;
  }
  _chipEl(key, bottom) {
    let el = this[key];
    if (!el) {
      el = this[key] = document.createElement('div');
      el.className = 'rcol-chip';
      this._col().appendChild(el);
    }
    return el;
  }
  breadChip() {
    if (!this.bread && !this._breadEl) return;
    const el = this._chipEl('_breadEl', 41);
    el.style.display = this.bread ? 'block' : 'none';
    el.textContent = '🥐';
  }
  cannonChip() { /* no side chip: the goal strip already reads "KAR KANONU ×n" (one count on the HUD, not two) */ }

  scarfChip() { /* no side chip: the pickup has its sound and score; the season count lives in the menu */ }

  baitChip() {
    let el = this._baitEl;
    if (!this.bait) { if (el) el.style.display = 'none'; return; }
    if (!el) {
      el = this._baitEl = document.createElement('div');
      el.className = 'rcol-chip tap';
      el.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); this.useBait(false); });
      this._col().appendChild(el);
    }
    el.style.display = 'block';
    el.textContent = '🐟×' + this.bait;
  }

  /** A stumble: the Yeti is right behind you for a while; a second crash inside the window catches you. */
  openStumble() {
    if (this.buffs.has('yetikov') || this.baitT > 0) return;
    const layerK = Math.min(4, this.layer);
    this.stumbleMax = Math.min(6, RCFG.stumbleWin + 0.25 * layerK) * (1 - 0.04 * Math.min(5, this.perm.yeti || 0));
    if (this.stumbleT <= 0) this.stumbleHits = 1;
    this.stumbleT = this.stumbleMax; this.pulseT = 0;
    this.gap = Math.min(this.gap, RCFG.yetiStumbleGap + 4);
    this.yetiHoldT = 0;
    this.stumbles++;
  }

  // Difficulty layers, speed steps, the skill-combo ("AKIŞ") and record moments.
  progression(dt) {
    const b = this.b;
    const { ui, audio, platform } = this.ctx;
    const layer = this.level ? 0 : Math.floor(b.s / RCFG.layerLen);
    if (layer > this.layer) this.layerUp(layer);
    const tier = Math.floor((this.spd(b.s) - this.spd(0)) / 3.2);
    if (tier > this.speedTier) {
      this.speedTier = tier;       // a speed step (GEAR SHIFT): a wind rush that rises a semitone per gear. Heard, not seen: the old kick, held beat and shake at every step made the speed come in jerks
      if (!this.level && tier > 0) { this.gearT = 0.6; audio.gear?.(tier); platform.haptic('light'); }
    }
    this.gustTick(dt);
    this.stormTick(dt);
    // Flow decays when you stop doing skilful things.
    this.flowT -= dt;
    if (this.flowT <= 0 && this.flow > 0) this.flow = Math.max(0, this.flow - 18 * (this.buffs.has('akis') ? 0.5 : 1) * (this.perk === 'kombo' ? (this.buffs.has('akis') ? 0.12 : 0.4) : 1) * (1 - 0.06 * Math.min(5, this.perm.flow || 0)) * dt);
    const lvl = this.flow >= 98 ? 4 : this.flow >= 48 ? 3 : this.flow >= 18 ? 2 : this.flow >= 6 ? 1 : 0;
    if (lvl !== this.flowLvl) {
      if (lvl > this.flowLvl) {
        this.float(['', 'AKIŞ!', 'SÜPER AKIŞ!', 'EFSANE AKIŞ!', 'DURDURULAMAZ!'][lvl], 'big');
        if (audio.comboTier) audio.comboTier(lvl); else audio.star(Math.min(2, lvl - 1));
        platform.haptic('success');
      }
      this.flowLvl = lvl;
    }
    const ff = Math.round(this.flow);
    if (this.flowLvl !== this._flowL || ff !== this._flowF) { this._flowL = this.flowLvl; this._flowF = ff; ui.runnerFlow?.(this.flowLvl, this.flow / 100); }
    // Records.
    if (!this.passedScore && this.score > this.bestScore) {       // the record is the SCORE (PLAN_V3 §2-3); distance is a side stat
      this.passedScore = true;
      this.ctx.ball.emote('smug', 2.5, 4);   // record
      this.passedDist = true;
      // ONE record moment per run: a single top-edge toast (the HUD's score-record toast counts as it), never a centre banner
      if (!ui._recShown) { ui._recShown = true; ui.toastSoft?.(`★ YENİ REKOR! +${RCFG.recCoins} ❄️`, { prio: 2 }); }
      if (audio.newBest) audio.newBest(); else audio.win();
      platform.haptic('heavy');
      if (!this.level) {
        this.newRecT = 4;
        this.coins += RCFG.recCoins;
        this._slowT = 0.3; this._goldT = 0.1; this._rcAt = this.time;
        this.recFlagGold?.();
      }
    }
    if (this.newRecT > 0) this.newRecT -= dt;
    this.recordTick(dt);
    ui.runnerRecord?.(this.bestScore);       // one-argument form: a plain "REKOR <score>" label
    this.placeRecordFlag();
    this.landmarkTick();
    this.iglooTick();
    this.ghostTick();
    this.bossIntroTick();
    this.patchScene();
  }

  // ÇIĞ RÜZGÂRI (from 1.5 km): a 4-6 s crosswind, telegraphed ~1.5 s ahead by sideways snow streaks + a wind sound. Drives this.gustK / gustDir
  // (the lane-spring bias in step()); the obstacle spawner keeps lethal rows out of the whole zone (gustAt).
  gustTick(dt) {
    const b = this.b, vs = b.vs || 20;
    const calm = this.level || this.zip || this.grind || this.wallRun || this.jnNear || this.boss || this.inZone === 'boss' || this.rocketT > 0 || this.state !== 'play';
    const lead = Math.max(35, 1.5 * vs);
    const g = calm ? null : gustAt(b.s, lead);
    let want = 0, tele = false;
    if (g && b.s <= g.s1) {
      if (b.s >= g.s0) want = Math.min(1, (g.s1 - b.s) / 12, (b.s - g.s0) / 8 + 0.15);
      else tele = true;
      if (this.gustDir !== g.dir && this.gustK < 0.05) this.gustDir = g.dir;
      if (tele || want > 0) this.gustDir = g.dir;
      if (tele && !this.gustWarn) { this.gustWarn = true; this.float(g.dir < 0 ? '◀ ÇIĞ RÜZGÂRI' : 'ÇIĞ RÜZGÂRI ▶', 'big'); }
    } else this.gustWarn = false;
    this.gustK += (want - this.gustK) * Math.min(1, dt * 4);
    if (!(tele || want > 0)) return;
    this.gustSndT -= dt;
    if (this.gustSndT <= 0) { this.gustSndT = 0.7; this.ctx.audio.whoosh?.(); }
    // sideways snow streaks across the view (a bit of them already while telegraphing)
    const fx = this.ctx.fx;
    if (!fx?.puff) return;
    const n = (tele ? 0.45 : 1) * dt * 55, cnt = Math.floor(n) + (Math.random() < n - Math.floor(n) ? 1 : 0);
    if (!cnt) return;
    this.track.frame(b.s, _f);
    const d = this.gustDir;
    for (let i = 0; i < cnt; i++) {
      const ahead = 4 + Math.random() * 26, side = -d * (5 + Math.random() * 7);
      this.track.toWorld(b.s + ahead, b.u + side, 0.8 + Math.random() * 3.5, _v);
      fx.puff(_v.x, _v.y, _v.z, _f.right.x * d * 22, 0, _f.right.z * d * 22, 0.35, 0.55, 0xffffff, 0.55);
    }
  }

  // Hook the runner's meshes into the shared shader look (visual modes, snow sparkle). Cheap: only re-walks
  // the groups when their child count changes (new track pieces).
  patchScene() {
    const gs = this._groups;
    gs.length = 0;
    if (this.track?.group) gs.push(this.track.group);
    if (this.obstacles?.group) gs.push(this.obstacles.group);
    if (this.env?.group) gs.push(this.env.group);
    let n = 0;
    for (let i = 0; i < gs.length; i++) n += gs[i].children.length;
    if (n === this.patchedCount) return;
    this.patchedCount = n;
    for (const g of gs) {
      g.traverse((o) => {
        if (!o.isMesh || o.isPoints) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (m && (m.isMeshLambertMaterial || m.isMeshPhongMaterial) && !m.userData.noPatch && !m.onBeforeCompile.toString().includes('CIG')) {
            const snowy = g === this.track?.group;
            patchMaterial(m, { snow: snowy });
          }
        }
      });
    }
  }

  // Soft blob shadow on the track surface under the ball (grounds it visually; shrinks as it flies).
  makeShadow() {
    if (this.shadow) return;
    let tex = null;
    if (typeof document !== 'undefined') {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 64;
      const c = cv.getContext('2d');
      const grd = c.createRadialGradient(32, 32, 3, 32, 32, 32);
      grd.addColorStop(0, 'rgba(20,40,80,0.6)');
      grd.addColorStop(1, 'rgba(20,40,80,0)');
      c.fillStyle = grd;
      c.fillRect(0, 0, 64, 64);
      tex = new THREE.CanvasTexture(cv);
    }
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, color: tex ? 0xffffff : 0x203050, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    this.shadow.frustumCulled = false;
    this.shadow.renderOrder = 1;
    this.ctx.scene.add(this.shadow);
  }

  placeShadow() {
    const sh = this.shadow;
    if (!sh) return;
    const b = this.b;
    const surf = this.track.surfaceAt(b.s, b.u);
    sh.visible = surf !== -Infinity && this.state !== 'idle' && !this.zip && !this.off;
    if (!sh.visible) return;
    this.track.frame(b.s, _f);
    this.track.toWorld(b.s, b.u, surf + 0.05, _v);
    sh.position.copy(_v);
    _x.crossVectors(_f.right, _f.up);
    _m.makeBasis(_f.right, _x.negate(), _f.up);
    sh.quaternion.setFromRotationMatrix(_m);
    const lift = Math.max(0, b.h - surf);
    const k = 1 / (1 + lift * 0.18);
    sh.scale.setScalar(this.rShown * 2.6 * (0.6 + 0.4 * k));
    sh.material.opacity = 0.8 * k;
  }

  // A layer boundary is also a checkpoint: a few coins, a soft toast, a buff card and the next rule-change zone.
  // Nothing here blocks the view (no banner cluster) and nothing pauses.
  layerUp(layer) {
    const { ui, audio, platform } = this.ctx;
    const clean = this.crashes === this.layerCrash0;   // TEMİZ KAT: not one crash since the last checkpoint = double pay (the goal strip's 600 m is also a no-crash goal)
    this.layerCrash0 = this.crashes;
    this.layer = layer;
    this.stageZone(layer);
    // Checkpoint: a few coins through the normal run-coin path (banked with the run, like flakes).
    const pay = checkpointReward(layer, RCFG.cpCoins, clean);
    this.coins += pay;
    const text = `✔ ${layer * RCFG.layerLen} m · ${clean ? 'TEMİZ KAT! ' : ''}+${pay} ❄️`;
    if (clean) { this.addFlow(6); this.ctx.audio.chime?.(); }
    if (this.quietRun || this.chapters) { /* first two runs / chapters (they have their own strip and pay): the coins still pay, no toast */ } else if (ui.toastSoft) ui.toastSoft(text); else this.queueBanner(`✔ ${layer * RCFG.layerLen} m`, 3);
    audio.star(2);
    platform.haptic('success');
    ui.runnerGoalPop?.();
    this.after(1.1, () => audio.milestone(Math.min(5, 2 + (layer >> 1))));
    this.ctx.meta?.track?.('layer', { layer: layer + 1 });
  }

  // ui.banner is a single slot: queue banners so they show one after another instead of stomping.
  queueBanner(text, level, hold = 1.05, urgent = false) {
    const ls = this._bnSeen.get(text);
    if (ls !== undefined && this.time - ls < 4) return;
    this._bnSeen.set(text, this.time);
    if (!urgent && level <= 3 && this.ctx.ui.toastSoft) { this.ctx.ui.toastSoft(text); return; }   // info/milestones: top edge, never the road
    if (!this.slot(urgent ? 10 : 9)) return;      // a set piece / BLAST / rage: one centre call-out at a time
    if (urgent || (this.bannerT <= 0 && !this.bannerQ.length)) { this.ctx.ui.banner(text, level); this.bannerT = hold; }
    else this.bannerQ.push(text, level, hold);
  }

  // an act-now message clears the stage first
  hushText() {
    const ui = this.ctx.ui;
    ui._annReset?.(); if (ui.el?.floats) ui.el.floats.textContent = '';
    ui.el?.chapPill?.classList?.remove('on'); ui._secEl?.classList?.remove('on');
    this._tagA?.cancel();
    if (typeof document !== 'undefined') { document.getElementById('hud-card')?.classList.remove('on'); ui._tkEl?.classList?.remove('on'); }
  }

  tickBanner(rdt) {
    this.voice.tick(rdt);
    this.tickFloatQ();
    if (this.bannerT > 0) this.bannerT -= rdt;
    const q = this.bannerQ;
    if (this.bannerT <= 0 && q.length && !this.jnOpen) {
      this.ctx.ui.banner(q.shift(), q.shift());
      this.bannerT = q.shift();
    }
  }

  // Delayed callbacks that follow game time (setTimeout would outlive a restart and ignore pauses).
  after(sec, fn) { this.later.push({ t: sec, fn }); }

  tickLater(dt) {
    const q = this.later;
    for (let i = q.length - 1; i >= 0; i--) {
      const l = q[i];
      l.t -= dt;
      if (l.t <= 0) { q.splice(i, 1); l.fn(); }
    }
  }

  // Every layer the rules change (Jetpack Joyride-style zones) — announced ahead so you wonder what's next.
  stageZone(layer) {
    // Plain running is the default: a zone only on every 2nd layer (1.2 km apart), and the coin-rain bonanza at most once per run
    // and never before ~1.5 km (it is the 3rd zone, layer 6 = 3.6 km, or a later random pick).
    if (layer % 2 || this.chapters) return;       // (chapters carry the rule changes now)
    const ZONES = [
      { kind: 'movers', name: 'HAREKETLİ ENGELLER' },
      { kind: 'narrow', name: 'DAR KÖPRÜLER' },
      { kind: 'coinRain', name: 'KAR TANESİ YAĞMURU' },
      { kind: 'lasers', name: 'BUZ LAZERLERİ' },
      { kind: 'storm', name: 'FIRTINA' },
      { kind: 'lowgrav', name: 'DÜŞÜK YERÇEKİMİ', runner: true },
    ];
    const zi = layer / 2;
    let z = zi <= ZONES.length ? ZONES[zi - 1] : ZONES[Math.floor(Math.random() * ZONES.length)];
    if (z.kind === 'coinRain' && (this._rainDone || this.b.s < 1500)) z = ZONES[0];
    if (z.kind === 'coinRain') this._rainDone = true;
    const from = Math.max(this.b.s + 320, (this.zone && this.zone.until > this.b.s ? this.zone.until + 60 : 0)), until = from + 420;
    if (!z.runner) this.obstacles.setZone?.(z.kind, { from, until });
    this.zone = { ...z, from, until, announced: false };
  }

  zoneTick() {
    const z = this.zone;
    if (!z) return;
    const s = this.b.s;
    if (!z.announced && s >= z.from && !this.jnOpen) {
      z.announced = true;
      if (this.ctx.ui.toastSoft) this.ctx.ui.toastSoft(z.name, { prio: 2 }); else this.ctx.ui.banner(z.name, 4);     // top edge, never over the track
      this.ctx.audio.milestone(3);
      this.ctx.platform.haptic('success');
    }
    this.inZone = s >= z.from && s < z.until ? z.kind : null;
    if (s >= z.until) { this.zone = null; this.inZone = null; }
  }

  addFlow(n) {
    // first minute: the combo ceiling climbs slowly (8 + 0.25/s), so nobody is x15 at 15 s
    const cap = this.level ? 100 : Math.min(100, this.time < 60 ? 8 + this.time * 0.25 : 100);
    this.flow = Math.min(cap, this.flow + n);
    this.flowT = 1.8;
    // HUD KOMBO: its own earned counter. +1 per skill event (grind ticks don't count), at most one per 0.7 s,
    // breaks after 2 s without an event or on any hit.
    if (n >= 1 && !this.level) {
      const now = this.time || 0;
      if (!this.cmbAt || now - this.cmbAt >= 0.7) {
        this.cmbN = (this.cmbN || 0) + 1; this.cmbAt = now;
        this.ctx.ui?.combo?.(this.cmbN);
        this.comboFx();
      }
      this.cmbT = 2;
    }
  }

  // timeout: the combo just ran out of time (not a hit): the FLOW STATE rides it out, a hit ends it.
  breakCombo(timeout = false) {
    this.stormHit = true;
    if (this.cmbN) { this.cmbN = 0; this.cmbAt = 0; this.ctx.ui?.combo?.(0); }
    this.cmbT = 0;
    this.cmbLvl = 0;
    if (!timeout) { this.pTurns = 0; this.flowStateEnd(); this.momCrash(); }
  }

  // The HUD combo chip grows in tiers (5 / 10 / 20 / 50): the world answers each one with the same step, and from tier 2 on
  // (combo 10) the run enters a FLOW STATE.
  comboFx() {
    const L = comboLevel(this.cmbN);
    if (L <= this.cmbLvl) return;
    this.cmbLvl = L;
    this.ctx.ball.emote(L >= 3 ? 'victory' : 'happy', 1.1, 3);
    this.kick += 1 + L;
    this.glowT = Math.max(this.glowT, 0.5);
    this.fovPunch(2 + L);
    this.mistBurst(6 + 3 * L, L >= 3 ? 0xffd060 : 0xbfe6ff, 4, 1);
    this.ctx.platform.haptic(L >= 3 ? 'success' : 'select');
    if (L >= 2) this.flowStateStart(L);
  }

  // FLOW STATE (combo 10 / 20 / 50 -> 6 / 7 / 8 s): a brief reward for staying clean. +1 on the multiplier (never on top of ÖFKE),
  // a wider view, speed lines, sparkles in the ball's wake and a brighter beat. Any hit ends it.
  flowStateStart(L) {
    const secs = flowStateSecs(L), fresh = !(this.flowSt > 0);
    if (!secs) return;
    this.flowSt = Math.max(this.flowSt, secs);
    const { audio, ui } = this.ctx;
    audio.milestone?.(4);
    ui.flash?.('gold');
    this.fovPunch(6);
    this.mistBurst(14, 0xffe27a, 5, 1.2);
    this.skillTag(fresh ? 'AKIŞ HALİ!' : 'AKIŞ HALİ UZADI!', `ÇARPAN +1 · ${secs} sn`, 3, 9);
  }

  flowStateEnd() { this.flowSt = 0; }        // (a hit / death: silent)

  flowStateTick(dt) {
    if (this.flowSt > 0) { this.flowSt -= dt; if (this.flowSt <= 0) { this.flowSt = 0; this.ctx.audio.chime?.('end'); } }
    this.flowK += ((this.flowSt > 0 ? 1 : 0) - this.flowK) * Math.min(1, dt * 3);
  }

  // FIRTINA TÜNELİ: the last 100 m before every 1 km: snow-storm vignette + streaks; pass it without a hit = combo x2 + bonus.
  // YETİ RADYOSU: every km the sky/fog palette gets a subtle remix + a station toast (cosmetic only).
  radioTune(km) {
    const ST = [['Gün Batımı FM', 0xff9a6a], ['Kutup Işığı FM', 0x6affc8], ['Buz Lo-Fi', 0x8fb4ff], ['Pembe Kar FM', 0xff9ad0], ['Gece Vardiyası', 0x5a4cff], ['Altın Saat FM', 0xffd36a], ['Nane Esintisi', 0x9affb0]];
    const st = ST[(km - 1) % ST.length];
    if (!this._lookOn) this.env?.setRadio?.(st[1], 0.22);          // cosmetic palette remix only: no toast (one message at a time)
  }

  stormTick(dt) {
    if (this.cmbT > 0) { this.cmbT -= dt; if (this.cmbT <= 0 && this.cmbN) { const h = this.stormHit; this.breakCombo(true); this.stormHit = h; } }
    if (this.level) return;
    const s = this.b.s, km = Math.floor(s / 1000), inZ = s >= 900 && s % 1000 >= 900;
    if (this.stormKm === undefined) this.stormKm = km;
    if (km > this.stormKm) {                       // crossed a milestone
      this.stormKm = km;
      if (km > 0) this.radioTune(km, true);
      if (this.stormOn && !this.stormHit) {
        this.cmbN = Math.max(2, (this.cmbN || 0) * 2); this.cmbAt = this.time; this.cmbT = 2;
        this.ctx.ui?.combo?.(this.cmbN);
        this.flow = Math.min(100, this.flow + 10);
        this.score += 400 * km * Math.max(1, this.mult);
        this.float('TEMİZ GEÇİŞ!', 'big');
        this.ctx.audio.milestone?.(4); this.ctx.platform.haptic('success');
      }
      this.stormOn = false;
    }
    if (inZ && !this.stormOn) { this.stormOn = true; this.stormHit = false; }
    this.stormFx(inZ && this.stormOn);
  }

  stormFx(on) {
    let el = this.stormEl;
    if (!on) { if (el && this._stormShown) { el.style.opacity = '0'; this._stormShown = false; } return; }
    if (this._stormShown && el && el.isConnected) return;
    if (!el || !el.isConnected) {
      el = this.stormEl = document.createElement('div');
      el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .6s;animation:stormMv .35s linear infinite;' +
        'background:radial-gradient(ellipse at center,rgba(255,255,255,0) 60%,rgba(190,225,255,.3) 100%),' +
        'repeating-linear-gradient(100deg,rgba(255,255,255,0) 0 18px,rgba(255,255,255,.1) 19px 20px,rgba(255,255,255,0) 21px 60px);' +
        'background-size:100% 100%,200px 200px;';
      if (!document.getElementById('stormKf')) {
        const st = document.createElement('style'); st.id = 'stormKf';
        st.textContent = '@keyframes stormMv{to{background-position:0 0,-200px 200px}}'; document.head.appendChild(st);
      }
      document.body.appendChild(el);
      void el.offsetWidth;
    }
    el.style.opacity = '1';
    this._stormShown = true;
  }

  // Distance landmark: one reusable gate across the track, re-labelled for the next 500 m milestone (endless only).
  landmarkTick() {
    if (this.level) return;
    const s = this.b.s;
    let next = this.lmNext;
    if (next === undefined || s > next + 25) next = this.lmNext = (Math.floor(s / 500) + 1) * 500;
    const ds = next - s;
    let g = this.lmGate;
    if (ds > 260 || ds < -25 || next > this.track.genEnd) { if (g) g.visible = false; return; }
    if (!g) {
      g = this.lmGate = new THREE.Group();
      const m = nearCut(new THREE.MeshLambertMaterial({ color: 0xffffff }), 5, 10);   // (nearCut on all three: the chase camera rides through the gate at 6-8 m up and used to fill the screen with the flat sign)
      const pl = new THREE.CylinderGeometry(0.22, 0.22, 8, 6).translate(0, 4, 0);
      g.add(new THREE.Mesh(pl, m));
      this.lmPr = new THREE.Mesh(pl, m); g.add(this.lmPr);
      this.lmBeam = new THREE.Mesh(new THREE.BoxGeometry(1, 0.5, 0.5).translate(0.5, 8, 0), nearCut(new THREE.MeshLambertMaterial({ color: 0xe8322a }), 5, 10));
      g.add(this.lmBeam);
      const cv = this.lmCv = document.createElement('canvas'); cv.width = 256; cv.height = 96;
      this.lmTex = new THREE.CanvasTexture(cv);
      this.lmBan = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.9).translate(0, 6.9, 0), nearCut(new THREE.MeshBasicMaterial({ map: this.lmTex, side: THREE.DoubleSide }), 8, 16));      // (read from afar; gone before it can cover the ball)
      g.add(this.lmBan);
      this.ctx.scene.add(g);
    }
    if (this.lmLabel !== next) {
      this.lmLabel = next;
      const c = this.lmCv.getContext('2d');
      c.fillStyle = '#17345c'; c.fillRect(0, 0, 256, 96);
      c.lineWidth = 6; c.strokeStyle = '#ffd23a'; c.strokeRect(3, 3, 250, 90);
      c.fillStyle = '#fff'; c.font = '900 58px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(next % 1000 ? next + ' m' : next / 1000 + ' km', 128, 50);
      this.lmTex.needsUpdate = true;
      this.lmPassed = false;
    }
    g.visible = true;
    const tr = this.track, hw = (tr.halfWidth(next) || 3.8) + 0.8;
    tr.frame(next, _f);
    tr.toWorld(next, -hw, 0, _v);
    g.position.copy(_v);
    _x.copy(_f.right).negate();
    _m.makeBasis(_f.right, _f.up, _x.crossVectors(_f.right, _f.up));
    g.quaternion.setFromRotationMatrix(_m);
    this.lmPr.position.x = hw * 2;
    this.lmBeam.scale.x = hw * 2;
    this.lmBan.position.x = hw;
    if (ds <= 0 && !this.lmPassed) {
      this.lmPassed = true;
      this.kick += 1; this.ctx.audio.milestone?.(2);
      // gentle environment shift per 500 m (lerped by env.setRadio): snowfall -> clear -> sunset -> night
      const W = [[0xcfe3ff, 0.28, 0.35], [0xffffff, 0, 0], [0xff8a5a, 0.3, 0], [0x1a2a6a, 0.34, 0]], w = W[(next / 500) % 4 | 0];
      if (!this._lookOn) this.env?.setRadio?.(w[0], w[1]);
      this.wxFog = w[2]; this.wxT = w[2] ? 14 : 0;
    }
  }

  // SÜRÜ SEFERİ: the igloo at the end of the chapter (left edge, off the lanes) where the herd is banked, with a sign naming the next chapter and up to 6 village penguins
  iglooTick() {
    if (!this.penOn) return;
    const c = this.chap, s = this.b.s;
    if (c && !c.bonus && c.s1 !== this._igS && c.s1 - s <= 260) { this._igS = c.s1; this._igL = -1; }      // (kept after the crossing: the next chapter's igloo only takes over 260 m out)
    const at = this._igS ?? -1e9, ds = at - s;
    let g = this.igloo;
    if (ds > 260 || ds < -25) { if (g) g.visible = false; return; }
    if (!g) {      // 3 draws: the igloo (dome + door tunnel + door in one geometry), the sign, the village penguins (one instanced mesh)
      g = this.igloo = new THREE.Group(); g.matrixAutoUpdate = false;      // (the transform is set once per igloo, below)
      g.add(new THREE.Mesh(merge([[new THREE.SphereGeometry(2.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xffffff], [new THREE.CylinderGeometry(0.95, 0.95, 1.2, 10), 0xffffff, 2.5, 0.55, 0, 0, 0, Math.PI / 2], [new THREE.CircleGeometry(0.7, 12), 0x1d3a66, 3.11, 0.6, 0, 0, Math.PI / 2, 0]], false), nearFade(new THREE.MeshLambertMaterial({ vertexColors: true }))));      // the door tunnel points at the road
      const cv = this.igCv = document.createElement('canvas'); cv.width = 512; cv.height = 96;
      this.igTex = new THREE.CanvasTexture(cv);
      g.add(new THREE.Mesh(new THREE.PlaneGeometry(6, 1.125).translate(0, 3.6, 0), nearFade(new THREE.MeshBasicMaterial({ map: this.igTex, side: THREE.DoubleSide }), 3, 9)));
      const P = this.iglooPens = new THREE.InstancedMesh(this.obstacles.G.peng, this.obstacles.mats.glow, 6); P.count = 0; P.frustumCulled = false; g.add(P);      // (the chick's own geometry / material: owned by the obstacles, never disposed here)
      for (let i = 0; i < 6; i++) { _m.makeRotationY(Math.PI / 2).scale(_v.setScalar(0.9)).setPosition(1.6, 0.55, 3 + 0.9 * i); P.setMatrixAt(i, _m); }
      for (const o of g.children) o.matrixAutoUpdate = false;
      this.ctx.scene.add(g);
    }
    if (this._igL !== at) {
      this._igL = at;
      const nx = this.chapters.at(at + 1), d = nx.def, name = UPL(nx.fork ? t('YOL AYRIMI') : nx.bonus ? t('ALTIN DAMAR') : d.parts ? d.parts.map(t).join(' × ') : t(d.name));
      const c2 = this.igCv.getContext('2d'), txt = t('İGLO · SIRADAKİ:') + ' ' + name;
      c2.fillStyle = '#17345c'; c2.fillRect(0, 0, 512, 96);
      c2.lineWidth = 6; c2.strokeStyle = '#ffd23a'; c2.strokeRect(3, 3, 506, 90);
      c2.fillStyle = '#fff'; c2.font = '900 40px system-ui, sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle';
      const w = c2.measureText(txt).width; if (w > 480) c2.font = '900 ' + Math.floor(40 * 480 / w) + 'px system-ui, sans-serif';
      c2.fillText(txt, 256, 50);
      this.igTex.needsUpdate = true;
      this.iglooPens.count = Math.min(6, Math.floor((this._village + this.penRun) / 10));
      const tr = this.track, hw = (tr.halfWidth(at) || 3.8) + 3.2;
      tr.frame(at, _f);
      tr.toWorld(at, -hw, 0, _v);
      g.position.copy(_v);
      _m.makeBasis(_f.right, _f.up, _x.crossVectors(_f.right, _f.up));
      g.quaternion.setFromRotationMatrix(_m);
      g.updateMatrix();
    }
    g.visible = true;
  }

  // Record chase (once a frame, no allocation): equivalent-distance marker refreshed each second, last-300 m countdown + heartbeat,
  // after the pass a gold trail and a +25 pop for every +10% over the old record, then the personal-best and rival tickers.
  recordTick(dt) {
    const { ui, audio, platform } = this.ctx, s = this.b.s;
    if (this.level || this.state !== 'play') return;
    if (this.bestScore >= 100 && !this.passedScore) {
      this._recT -= dt;
      if (this._recT <= 0) { this._recT = 1; this.recEq = recordEqDist(s, this.score, this.bestScore); }
      const m = this.recEq > 0 ? this.recEq - s : 1e9;
      this._recNear = m <= RECORD_NEAR && m > 0;
      if (this._recNear) {
        this._beatT -= dt;
        if (this._beatT <= 0) { this._beatT = 1 / beatHz(m); audio.bump?.(0.22); }
      } else this._beatT = 0;
    } else this._recNear = false;
    if (this.passedScore && this.bestScore >= 100) {
      this._goldT -= dt;
      if (this._goldT <= 0) { this._goldT = 0.25; this.mistBurst(2, 0xffd060, 4, 1.0); }
      const k = recPops(this.score, this.bestScore);
      if (this._rcPop < k && this.time - this._rcAt >= 0.5) {
        this._rcPop++; this._rcAt = this.time; this.coins += REC_POP;
        ui.toastSoft?.(`★ YENİ REKOR +${NUM(this.score - this.bestScore)}`, { prio: 2 });
        audio.milestone?.(Math.min(5, this._rcPop)); platform.haptic('light');
      }
    }
    if ((this._pbT = (this._pbT || 0) + dt) >= 1) {           // personal bests: one small toast per stat, two per run
      this._pbT = 0;
      if (this._pbN < 2) this.pbCheck('hop', this.maxChain) || this.pbCheck('stomp', this.stompTotal) || this.pbCheck('spd', Math.round(this.maxVs)) || this.pbCheck('blast', Math.round(this.maxBlast)) || this.pbCheck('chap', this.runChap);
    }
    if (this.rvOn) { this.rivalTick(); this.rivalSign(); }
    // the last 15 % before the record: the light warms and rises, the music fills up; it drops back a second after the pass
    const up = this.passedScore || this.bestScore < 100 ? 0 : clamp((this.score / this.bestScore - 0.85) / 0.15, 0, 1);
    this.recK += (up - this.recK) * Math.min(1, dt * 2);
  }

  pbCheck(k, v) {
    if (this.duel || this._pbSeen[k] || !pbBeats(k, this._pb0[k] | 0, v)) return false;
    this._pbSeen[k] = 1; this._pbN++;
    this.ctx.ui.toastSoft?.(`★ ${t(PB_NAME[k])} ${NUM(v)}`, { prio: 1, icon: PB_ICON[k] });
    this.ctx.audio.chime?.(); this.ctx.platform.haptic('light');
    return true;
  }

  // The next weekly rival stands at the roadside on a signpost, where this run's points per metre will pass him ("#12 Bora"). One mesh (the pole is painted), kept while the runner lives.
  rivalSign() {
    const i = this._rvI, tr = this.track, s = this.b.s;
    let g = this.rvSign;
    const at = this.rvOn && !this.quietRun && i >= 0 ? recordEqDist(s, this.score, this._rvSc[i]) : 0;
    if (!(at > s && at - s < 260 && at < tr.genEnd - 2 && (!this._recNear || Math.abs(at - this.recEq) > 12))) { if (g && (this._rvS === undefined || s > this._rvS + 12 || at > 0)) g.visible = false; return; }
    if (!g) {
      if (typeof document === 'undefined') return;
      const cv = this._rvCv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
      g = this.rvSign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4).translate(0, 1.7, 0), nearCut(new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide, alphaTest: 0.5 }), 3, 6));
      this.ctx.scene.add(g);
    }
    if (this._rvSI !== i) {
      this._rvSI = i;
      const c = this._rvCv.getContext('2d'), nm = rivalName(this._rvWk, i + 1);
      c.clearRect(0, 0, 256, 256); c.fillStyle = '#6a4a2a'; c.fillRect(118, 110, 20, 146);
      c.fillStyle = '#17345c'; c.fillRect(4, 8, 248, 126); c.fillStyle = '#2f7fe0'; c.fillRect(12, 16, 232, 110);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffe27a'; c.font = '900 48px system-ui, sans-serif'; c.fillText('#' + (i + 1), 128, 46);
      let f = 48; c.font = `900 ${f}px system-ui, sans-serif`; const w = c.measureText(nm).width; if (w > 216) c.font = `900 ${Math.floor(f * 216 / w)}px system-ui, sans-serif`;
      c.fillStyle = '#fff'; c.fillText(nm, 128, 96); g.material.map.needsUpdate = true;
    }
    if (this._rvS === undefined || Math.abs(at - this._rvS) > 1.5 || !g.visible) {      // (it stands still between the once-a-second corrections)
      if (g.visible && this.time - (this._rvMv || -9) < 1) return;
      this._rvMv = this.time; this._rvS = at;
      tr.frame(at, _f2); tr.toWorld(at, (tr.halfWidth(at) || 3.8) + 1.7, 0, g.position);
      _x.copy(_f2.right).negate(); _m.makeBasis(_f2.right, _f2.up, _x.crossVectors(_f2.right, _f2.up)); g.quaternion.setFromRotationMatrix(_m);
    }
    g.visible = true;
  }

  // Weekly rivals: the live score walks up the sorted table; each bot passed ticks once (several within 0.6 s are one line, the pitch climbs).
  rivalTick() {
    const sc = this._rvSc, ui = this.ctx.ui;
    while (this._rvI >= 0 && this.score > sc[this._rvI]) {
      const rank = this._rvI + 1;
      if (this._rvPend) this._rvPend.b = rank; else this._rvPend = { a: rank, b: rank };
      this._rvAt = this.time; this._rvI--; this._rvN = (this._rvN || 0) + 1; this._rvLast = this.time;
      if (rank === 10 && !this._top10) { this._top10 = true; this._rvTop = true; }
    }
    const p = this._rvPend;
    if (p && this.time - this._rvAt > 0.35 && !ui.annBusy?.()) {      // lowest in the top-third slot: waits out a chapter / goal card
      this._rvPend = null;
      const txt = `#${p.b} ${rivalName(this._rvWk, p.b)} geçildi`;      // (several passed at once: only the best of them is named)
      const pod = p.b <= 3;
      ui.runnerTicker?.((this._rvTop ? t('İLK 10!') + ' ' : '') + (pod ? '🏆 ' : RIVAL_ICON + ' ') + t(txt), pod); this._rvTop = false;     // (translated before the prefixes: en_goals' anchored patterns miss '🏆 #3 …')
      this._rvK = this.time - (this._rvKT || -9) < 3 ? this._rvK + 1 : 1;      // chain overtakes: the pitch climbs
      this.ctx.audio.milestone?.(Math.min(5, this._rvK));
      this._rvKT = this.time; this.ctx.platform.haptic('light');
    }
  }

  // The record on the track: a red flag + line where your best score lands at THIS run's points-per-metre (recEq, refreshed each second);
  // gold once passed. Faint lines mark your 2nd and 3rd best scores. Normal Rush only (a record of < 100 points is no record).
  makeRecordFlag() {
    this.recFlag = null; this.recMarks = null; this._flagM = 0;
    if (this.level || this.bestScore < 100) return;
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 7, 6).translate(0, 3.5, 0), new THREE.MeshLambertMaterial({ color: 0xffffff })));
    let mat;
    if (typeof document !== 'undefined') {
      this._flagCv = document.createElement('canvas'); this._flagCv.width = 256; this._flagCv.height = 128;
      this._flagTex = new THREE.CanvasTexture(this._flagCv);
      this.paintFlag('#e8322a');
      mat = new THREE.MeshBasicMaterial({ map: this._flagTex, side: THREE.DoubleSide });
    } else mat = new THREE.MeshBasicMaterial({ color: 0xe8322a, side: THREE.DoubleSide });
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8).translate(1.8, 5.8, 0), mat));
    const line = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.6), new THREE.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: 0.75, depthWrite: false }));
    line.rotation.x = -Math.PI / 2;
    g.add(line);
    this.recLine = line;
    g.visible = false;
    this.ctx.scene.add(g);
    this.recFlag = g;
    this.recMarks = [];
    const tops = this.ctx.save.runnerTopScores?.() || [];
    for (let i = 1; i < 3; i++) {
      if (!(tops[i] >= 100 && tops[i] < this.bestScore)) continue;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.4), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.3, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.visible = false; m.userData = { sc: tops[i], eq: 0 };
      this.ctx.scene.add(m); this.recMarks.push(m);
    }
  }

  paintFlag(col) {
    const c = this._flagCv.getContext('2d');
    c.fillStyle = col; c.fillRect(0, 0, 256, 128);
    c.fillStyle = '#fff'; c.font = '900 56px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const m = this._flagM ? NUM(this._flagM) + ' m' : '', y = m ? 38 : 66;
    c.lineWidth = 8; c.strokeStyle = '#17345c'; if (m) c.font = '900 44px system-ui, sans-serif'; c.strokeText(t('REKORUN'), 128, y); c.fillText(t('REKORUN'), 128, y);
    if (m) { c.font = '900 54px system-ui, sans-serif'; c.strokeText(m, 128, 90); c.fillStyle = '#ffe27a'; c.fillText(m, 128, 90); }
    this._flagTex.needsUpdate = true;
  }

  recFlagGold() {
    if (this._flagCv) this.paintFlag('#e0a41c');
    if (this.recLine) this.recLine.material.color.set(0xffd060);
  }

  placeRecordFlag() {
    const f = this.recFlag;
    if (!f || this.state === 'idle') return;
    const eq = this.passedScore ? (this._flagEq || 0) : this.recEq;
    if (!this.passedScore) this._flagEq = eq;
    const ds = eq - this.b.s, tr = this.track;
    f.visible = eq > 0 && ds > -20 && ds < 280 && eq < tr.genEnd;
    if (f.visible) {
      const qm = Math.round(eq / 10) * 10; if (qm !== this._flagM && this._flagCv && !this.passedScore) { this._flagM = qm; this.paintFlag('#e8322a'); }
      tr.frame(eq, _f);
      const hw = tr.halfWidth(eq) || 3.8;
      tr.toWorld(eq, -hw - 0.6, 0, _v);
      f.position.copy(_v);
      _x.copy(_f.right).negate();
      _m.makeBasis(_f.right, _f.up, _x.crossVectors(_f.right, _f.up));
      f.quaternion.setFromRotationMatrix(_m);
      this.recLine.scale.set(hw * 2 + 1.2, 1, 1);
      this.recLine.position.set(hw + 0.6, 0.06, 0);
    }
    const ms = this.recMarks;
    if (!ms) return;
    for (let i = 0; i < ms.length; i++) {
      const m = ms[i], u = m.userData;
      if (this.time - (u.at || -9) >= 1) { u.at = this.time; u.eq = this.score < u.sc ? recordEqDist(this.b.s, this.score, u.sc) : 0; }
      const d = u.eq - this.b.s;
      m.visible = u.eq > 0 && d > 0 && d < 200 && u.eq < tr.genEnd;
      if (!m.visible) continue;
      tr.frame(u.eq, _f); const hw = tr.halfWidth(u.eq) || 3.8;
      tr.toWorld(u.eq, 0, 0.05, _v); m.position.copy(_v);
      _m.makeBasis(_f.right, _f.up, _x.crossVectors(_f.right, _f.up)); m.quaternion.setFromRotationMatrix(_m);
      m.rotateX(-Math.PI / 2); m.scale.set(hw * 2, 1, 1);
    }
  }


  // ---------- campaign boss levels: entrance in the last 150 m, celebration at the line ----------
  bossIntroTick() {
    const L = this.level;
    if (!L || !L.boss || this.bossLv || this.bossIntro !== 0 || this.b.s < L.length - 150) return;
    this.bossIntro = 1;
    this.queueBanner('BOSS!', 5, 1.6, true);
    this.kick += 4; this.trauma = Math.min(1, this.trauma + 0.5); this.punch = Math.min(1.5, (this.punch || 0) + 1);
    this.roar?.(false);
    this.ctx.audio.milestone?.(5); this.ctx.platform.haptic('heavy');
  }

  bossWin() {
    this.bossIntro = 2;
    const bonus = Math.round(1500 * Math.max(1, this.mult || 1)), coins = 100;
    this.score += bonus; this.coins += coins;
    this.ctx.ui.runnerGoal?.(null);
    this.mistBurst(30, 0xffd060, 6, 1.4);
    this.ctx.menus?.confetti?.(140);
    this.ctx.audio.milestone?.(5);
    this.topMsg('BOSS YENİLDİ!', 'big');
    this.ctx.ui.float('+' + NUM(bonus) + ' · +' + coins + ' ❄️', window.innerWidth * 0.5, window.innerHeight * 0.21, 'big');
  }

  // ---------- KAR YANKISI: ghost of your best Rush run (lane/height every 5 m, up to 5 km) ----------
  initGhost() {
    // record ghost disabled: no replayed best run, no recording
    this.gPlay = null; this.ghostRec = null; if (this.ghostMesh) this.ghostMesh.visible = false; return;
    // eslint-disable-next-line no-unreachable
    if (this.level) { this.ghost = this.ghost || null; if (this.ghostMesh) this.ghostMesh.visible = false; this.gPlay = null; return; }
    let g = null;
    try { const j = JSON.parse(localStorage.getItem('patpat.rush.ghost') || 'null'); if (j && j.t && j.t.length > 4 && j.t.length === j.u.length) g = j; } catch (e) { /* ignore */ }
    this.gPlay = g;                                   // { d: metres, t:[0.1 s], u:[0.1 u], h:[0.1 h] } index = 5 m step
    this.ghostRec = { t: new Int32Array(1000), u: new Int16Array(1000), h: new Int16Array(1000), n: 0 };
    if (this.ghostMesh) this.ghostMesh.visible = false;
  }

  ghostMeshMake() {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: 0x9ae8ff, transparent: true, opacity: 0.32, depthWrite: false }));
    if (typeof document !== 'undefined') {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
      const c = cv.getContext('2d');
      c.font = '900 44px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 7; c.strokeStyle = '#17345c'; c.strokeText(t('REKOR'), 128, 34); c.fillStyle = '#bff0ff'; c.fillText(t('REKOR'), 128, 34);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, depthTest: false }));
      sp.scale.set(3, 0.75, 1); sp.position.y = 1.9; sp.renderOrder = 10;
      m.add(sp);
    }
    this.ctx.scene.add(m);
    this.ghostMesh = m;
  }

  ghostTick() {
    if (!this.gPlay && !this.ghostRec) return;
    if (this.level || this.state !== 'play') return;
    const b = this.b, R = this.ghostRec;
    if (R) {
      const i = (b.s / 5) | 0;
      if (i >= R.n && i < 1000 && b.s > 0) { R.t[i] = Math.round(this.time * 10); R.u[i] = Math.round(b.u * 10); R.h[i] = Math.round(b.h * 10); R.n = i + 1; }
    }
    const G = this.gPlay;
    if (!G) return;
    const N = G.t.length, T10 = this.time * 10;
    // ghost position: the sample whose recorded time brackets now (ghost stays at its final spot after its run ended)
    let i = this.ghostIdx | 0;
    if (i >= N || (i > 0 && G.t[i] > T10)) i = 0;
    while (i < N - 1 && G.t[i + 1] <= T10) i++;
    this.ghostIdx = i;
    let gs, gu, gh;
    if (i >= N - 1) { gs = (N - 1) * 5; gu = G.u[N - 1] / 10; gh = G.h[N - 1] / 10; }
    else { const k = clamp((T10 - G.t[i]) / Math.max(1, G.t[i + 1] - G.t[i]), 0, 1); gs = (i + k) * 5; gu = (G.u[i] + (G.u[i + 1] - G.u[i]) * k) / 10; gh = (G.h[i] + (G.h[i + 1] - G.h[i]) * k) / 10; }
    const ds = gs - b.s;
    if (!this.ghostPassed && ds < -2 && b.s > 30) {
      this.ghostPassed = true;
      const bonus = 300; this.score += bonus; this.coins += 25;
      this.after(0.35, () => this.float('+' + bonus + ' · +25 ❄️', 'big'));
      this.ctx.audio.win?.(); this.ctx.platform.haptic('success');
    }
    if (!this.ghostMesh) this.ghostMeshMake();
    const gm = this.ghostMesh;
    gm.visible = ds > -60 && ds < 160;
    if (!gm.visible) return;
    this.track.toWorld(gs, gu, gh + b.r, _v);
    gm.position.copy(_v);
    gm.scale.setScalar(b.r);
    if (gm.children[0]) gm.children[0].position.y = 1.9 + 0.6 / Math.max(0.3, b.r);
  }

  saveGhost() {
    const R = this.ghostRec;
    if (this.level || !R || R.n < 5) return;
    const G = this.gPlay;
    if (G && G.t.length >= R.n) return;               // keep the better (longer) run
    try {
      localStorage.setItem('patpat.rush.ghost', JSON.stringify({ d: R.n * 5, t: Array.from(R.t.subarray(0, R.n)), u: Array.from(R.u.subarray(0, R.n)), h: Array.from(R.h.subarray(0, R.n)) }));
    } catch (e) { /* ignore */ }
  }

  // ---------- power-up helpers ----------
  setGhost(on) {
    const m = this.ctx.ball.snow.material;
    if (on) { this.ghostWas = { t: m.transparent, o: m.opacity }; m.transparent = true; m.opacity = 0.4; }
    else if (this.ghostWas) { m.transparent = this.ghostWas.t; m.opacity = this.ghostWas.o; this.ghostWas = null; }
    m.needsUpdate = true;
  }

  // İkiz Top (a power-up pickup): a twin rolls one lane over — it has to dodge too; while it lives, +2 on the multiplier.
  startClone(t) {
    this.cloneT = Math.max(this.cloneT, t);
    if (!this.clone) {
      const src = this.ctx.ball.snow;
      const mesh = new THREE.Mesh(src.geometry, src.material);
      mesh.frustumCulled = false;
      this.ctx.scene.add(mesh);
      this.clone = { mesh, u: this.b.u, vu: 0, events: [], ball: { id: 'clone', s: 0, u: 0, h: 0, r: 0, vs: 0, size: 1 } };
    }
    this.ctx.audio.milestone(3);
    this.float('İKİZ TOP!', 'big');
  }

  endClone(popped) {
    const c = this.clone;
    if (!c) return;
    if (popped) {
      const p = c.mesh.position;
      this.ctx.fx.burst(p.x, p.y, -p.z, 24, 0xffffff, 6, 0.2, 5);
      this.float('İKİZ PATLADI!', 'bad');
      this.ctx.audio.crash(0.4);
    } else this.float('İKİZ GİTTİ', '');
    this.ctx.scene.remove(c.mesh);
    this.clone = null;
    this.cloneT = 0;
  }

  updateClone() {
    const c = this.clone;
    if (!c) return;
    const b = this.b;
    const lane = this.lane + 1 > this.laneMax() ? this.lane - 1 : this.lane + 1; // always a different lane than you
    const dt = 1 / 60;
    c.vu += ((lane * RCFG.laneW - c.u) * 260 - c.vu * 2 * Math.sqrt(260) * 0.95) * dt;
    c.u += c.vu * dt;
    const cb = c.ball;
    cb.s = b.s; cb.u = c.u; cb.h = b.h; cb.r = b.r; cb.vs = b.vs; cb.size = b.size; cb.duck = b.duck;
    if (this.state === 'play' && this.countT <= 0) {
      c.events.length = 0;
      this.obstacles.collide(cb, c.events);
      for (const e of c.events) {
        if (e.type === 'hit' && !(this.sizeNow() >= (e.toughness ?? 5) + RCFG.smashMargin) && this.ghostT <= 0 && this.rocketT <= 0 && !(this.rampT > 0 && (e.toughness ?? 5) <= 4)) { this.endClone(true); return; }
        if (e.type === 'pickup' && (e.kind === 'flake' || e.kind === 'snow')) this.handle(e);
      }
    }
    this.track.toWorld(b.s, c.u, b.h + b.r * 0.96, _tp);
    c.mesh.position.copy(_tp);
    c.mesh.quaternion.copy(this.ctx.ball.spin.quaternion);
    c.mesh.scale.setScalar(this.rShown);
  }

  addTons(t) {
    this.destTons += t;
    const tier = destructionTier(this.destTons);
    if (tier > this.destTier) {
      this.destTier = tier;
      const text = `YIKIM: ${DESTRUCTION[tier].name}`;
      if (this.quietRun) { /* first two runs: silent */ } else if (this.ctx.ui.toastSoft) this.ctx.ui.toastSoft(text, { info: true }); else this.ctx.ui.banner(text, Math.min(5, 2 + tier));
      this.ctx.audio.milestone(Math.min(5, 1 + tier));
      this.ctx.platform.haptic('success');
    }
  }

  updateHud() {
    const ui = this.ctx.ui;
    // the +N jargon strip (RİSK / TEHLİKE / ZİNCİR) only when nothing else is talking, and never in the first two runs
    const hush = this.quietRun || this.bannerT > 0 || this.time - this.floatT < 1.3 || this.time < this.tagT || this.ctx.ui.annBusy?.();
    if (hush) ui.runnerDanger?.(0, 0, 0); else ui.runnerDanger?.(this.dangerBonus(), this.chainBonus(), this.riskT > 0 ? 4 : 0);
    const near = this.state === 'play' ? Math.max(0, Math.min(1, (9 - this.gap) / 5)) : 0;
    this._vigK = Math.min(0.7, this.state === 'play' && !this.boss ? Math.max(near, clamp(3.5 - this.time, 0, 1)) : near);      // (0.7 x 0.5 = 0.35: the overlay budget; speed lines get what is left)
    ui.chaseVig?.(this._vigK);   // (opening 3 s: a red edge even before the Yeti is close, so the chase reads from the first frame)
    this.ctx.audio.yetiNear?.(near);        // chase layer: rumble + footfalls speeding up as the Yeti closes in (fades out on its own)
    if (this.chapters && this.state === 'play' && this.countT <= 0) this.chapterTick();
    else if (this.level && !this.bossLv && this.countT <= 0 && this.b.s > 90) this.rainTick(this._secPc?.secDef || this.level.rule || NO_DEF, true);
    this.worldTick();
    this.updateGoal();
    this.roadTick();
    const bi = biomeAt(this.b.s, _bi);
    if (!this.level) {
      if (bi.biome.id !== this._pcId) { this._pcId = bi.biome.id; this.postcard(bi.biome); }
      if (this.time >= this._msT) { this._msT = this.time + 0.5; this._mrow = this.tut ? null : this._missionNow(); this.obstacles.critMul = this._mrow && this._mrow.id === 'stomp' ? 0.5 : 1; this._loopTick(); }   // (a fresh row list twice a second)
    } else if (this.time >= (this._msT || 0)) this.updateStars();
    const prog = this.level ? clamp(this.b.s / this.level.length, 0, 1) : bi.t;
    const key = this.level ? this.level : bi.biome;
    if (this._lblKey !== key) { this._lblKey = key; this._lbl = this.level ? `${this.level.act}-${this.level.idx} · ${this.level.name}` : bi.biome.name; }
    const label = this._lbl;
    const mult = this.mult;
    ui.runnerStats(this.score, this.coins, mult, prog, Math.round(this.b.s), label, this.hudInfo());
    // the multiplier climbing a whole step (x2 -> x3 ...) is announced once; a flicker around a step stays quiet
    const mt = multStep(mult, this._multTop);
    if (mt > this._multTop && this._multTop >= 0 && this.state === 'play') {
      this.skillTag(`ÇARPAN x${mt}`, this.flowSt > 0 || this.furyT > 0 ? 'AKIŞ SERİSİ' : this.chainBonus() > 0 ? 'KIL PAYI SERİSİ' : this.dangerBonus() > 0 ? 'YETİ ARKANDA' : this.flow > 12 ? 'EZME SERİSİ' : 'BÜYÜK TOP', Math.min(3, (mt >> 1) - 1), 7);   // why it grew
      this.kick += 1 + 0.3 * Math.min(6, mt); this.ctx.audio.star?.(Math.min(2, mt >> 1)); this.ctx.platform.haptic('light');      // felt: a nudge, a rising chime, a tick
    }
    this._multTop = mt;
    if ((this._progT = (this._progT || 0) + 1) % 30 === 0) this.ctx.meta?.track?.('run_progress', { distance: Math.round(this.b.s), coins: this.coins });
    const v = this._vit, y = this._yeti;
    v.tier = this.tier; v.grow = this.grow; v.gap = Math.min(RCFG.yetiMax, this.gap + (this.baitBonus || 0));
    v.helmet = this.helmet; v.helmetT = this.helmetT; v.magnet = this.mutMag || this.magnetT > 0 || this.buffs.has('miknatis'); v.rocket = this.rocketT > 0;
    v.x2 = this.x2T > 0; v.superjump = this.superT > 0 || this.buffs.has('yay'); v.sled = this.sledT > 0; v.sledCd = this.sledCdT;
    y.mode = this.stumbleT > 0 ? 'stumble' : this.yetiHoldT > 0 ? 'hold' : null;
    y.frac = this.stumbleT > 0 ? this.stumbleT / Math.max(0.1, this.stumbleMax) : this.yetiHoldT > 0 ? this.yetiHoldT / RCFG.yetiHold : 0;
    ui.runnerVitals(v);
  }

  // Goal strip: the next checkpoint (every layer), "REKORA n m" when your record is near.
  updateGoal() {
    if (this.lesson) return;
    if (this.tut) { this.ctx.ui.runnerGoal?.(null); return; }      // (learning: no mission line)
    if (this.level) { if (this.bossIntro === 1) this.ctx.ui.runnerGoal?.('boss', 0, clamp((this.level.length - this.b.s) / 150, 0, 1)); return; }
    if (this.furyT > 0 || this.fury > 0) return;
    const ui = this.ctx.ui, s = this.b.s;
    if (this.boss && this.boss.ph !== 'out') { ui.runnerGoal?.('boss', 0, this.boss.ph === 'in' ? 1 : Math.max(0, 1 - this.boss.t / this.boss.dur)); return; }
    if (this.cannonN > 0) { ui.runnerGoal?.('cannon', this.cannonN, this.cannonN / 5); return; }
    if (this.newRecT > 0) { ui.runnerGoal?.('new', 0, 1); return; }
    // ONE goal at a time: the closest open mission (also in the first two runs: the strip is never empty), else the record in POINTS, else the checkpoint strip
    const h = this._hud, m = this._mrow;
    // Let an imminent overtake briefly interrupt a distant record or igloo.
    // A closer score record, or the final 40 m of a rescue, takes priority.
    const rvGap = this.rvOn && this._rvI >= 0 ? this._rvSc[this._rvI] - this.score : Infinity;
    const nearRecord = !this.passedScore && this.recEq > 0 && this.recEq - s < 45 && this.recEq > s;
    const rvHot = !nearRecord && !this.quietRun && this.score >= 100 && rvGap >= 0 && rvGap <= 150
      && (this.passedScore || this.bestScore < 100 || rvGap < this.bestScore - this.score)
      && !(this.penOn && this.chap && this.chap.s1 - s < 40);
    if (!rvHot && !this.passedScore && this.recEq > 0 && this.bestScore >= 100) {      // the last 300 m to the record: the countdown beats the mission pill
      const dm = this.recEq - s;
      if (dm > 0 && dm <= RECORD_NEAR) {
        const q = recMetres(dm);
        if (q !== this._recQ) { this._recQ = q; this._recQT = t("REKOR'A " + q + ' m'); }
        h.goalKind = 'record'; h.goalText = this._recQT; h.goalFrac = clamp(1 - dm / RECORD_NEAR, 0, 1);
        this.goalStrip('rec', q, h.goalFrac, this._recQT);
        return;
      }
    }
    const ch = this.penOn ? this.chap || this.chapters.at(s) : null;      // (chap is set once the count-in is over: frame one already names the rescue)
    const letterAhead = this._g1?.kind === 'letter' ? this.obstacles.aheadOf('dletter', s) : -1;
    const pinLetter = this._g1?.kind === 'letter' && (this.time < 7 || (letterAhead >= 0 && letterAhead < 70));
    if (ch && !pinLetter && !rvHot && !this.quietRun && !ch.bonus) {      // SÜRÜ SEFERİ: rescued / target (+ the herd you carry) and the metres to the igloo; text rebuilt only when a number changes
      const q = Math.max(0, Math.ceil((ch.s1 - s) / 10) * 10), k = (this.penRun * 10 + this.penWild) * 1e5 + q;
      if (k !== this._penK) { this._penK = k; this._penT = `🐧 ${this.penRun}/${this.penTarget}${this.penWild ? ' +' + this.penWild : ''} · ${t('İGLO')} ${q} m`; }
      h.goalKind = 'pen'; h.goalText = this._penT; h.goalFrac = clamp(this.penRun / Math.max(1, this.penTarget), 0, 1);      // (the bar is the rescue: it only moves (and pulses) when the igloo banks, never per metre)
      this.goalStrip('rec', Math.max(1, q), h.goalFrac, this._penT);
      return;
    }
    const g1 = this._g1;
    if (g1 && !this.quietRun && !rvHot) {
      let q, frac;
      if (g1.kind === 'letter') { q = letterAhead < 0 ? -1 : Math.ceil(letterAhead / 10) * 10; frac = letterAhead < 0 ? 0 : clamp(1 - letterAhead / 260, 0, 1); }
      else { q = Math.max(10, Math.ceil((g1.target - this.score) / 10) * 10); frac = clamp(this.score / g1.target, 0, 1); }
      const k = g1.kind + q;
      if (k !== this._g1K) { this._g1K = k; this._g1T = this._g1Text(g1, q); }
      h.goalKind = g1.kind; h.goalText = this._g1T; h.goalFrac = frac;
      this.goalStrip('rec', Math.max(1, q), frac, this._g1T);
      return;
    }
    if (rvHot || (!m && !this.quietRun && rvGap >= 0 && rvGap < (this.passedScore || this.bestScore < 100 ? Infinity : this.bestScore - this.score) && this.score >= 100)) {
      const q = Math.max(10, Math.ceil(rvGap / 10) * 10), k = this._rvI * 100000 + q;
      if (k !== this._rvPK) { this._rvPK = k; this._rvPT = `#${this._rvI + 1} ${rivalName(this._rvWk, this._rvI + 1)} · ${NUM(q)}`; }
      h.goalKind = 'rival'; h.goalText = this._rvPT; h.goalFrac = clamp(this.score / this._rvSc[this._rvI], 0, 1);
      this.goalStrip('rec', q, h.goalFrac, this._rvPT);
      return;
    }
    if (m) {
      const intro = this._nRuns < 2 && m.id === 'jump' && m.value === 0 && this.time < 5;      // first 5 s of a first run: one word + the jump icon, pulsing
      const goal2 = this._nRuns < 3 && this.time < 2.5;      // first 2.5 s of the first runs: the goal AND what it pays ("5 kez zıpla 0/5 → x2")
      const k = m.id + ':' + m.value + (intro ? 'i' : '') + (goal2 ? 'g' : '');
      if (k !== this._mK) { this._mK = k; this._mT0 = this.time; this._mTxt = (m.icon ? m.icon + ' ' : '') + (goal2 ? t(m.text) : intro ? t('ZIPLA!') : t(m.text)) + ' ' + m.value + '/' + m.goal + (goal2 ? ' → x' + nextMult(this.ctx.meta?.multiplier?.() ?? 1) : ''); }
      const stuck = intro || (m.value === 0 && this.time - this._mT0 > 8);      // no progress for 8 s: the pill pulses; a jump mission also says how
      if (stuck !== this._mStuck) { this._mStuck = stuck; ui.runnerGoalNudge?.(stuck); }
      if (stuck && m.id === 'jump' && !this._jnTip) { this._jnTip = true; ui.hint?.(true, '↑ YUKARI KAYDIR'); }
      h.goalKind = 'mission'; h.goalText = this._mTxt; h.goalFrac = missionFrac(m);
      this.goalStrip('rec', Math.max(1, m.goal - m.value), h.goalFrac, this._mTxt);
      return;
    }
    if (!this.passedScore && this.bestScore >= 100 && this.bestScore > this.score) {
      const pts = Math.max(10, Math.ceil((this.bestScore - this.score) / 10) * 10);
      if (pts !== this._recV) { this._recV = pts; this._recTxt = t("REKOR'A " + NUM(pts) + ' PUAN'); }
      h.goalKind = 'record'; h.goalText = this._recTxt; h.goalFrac = clamp(this.score / this.bestScore, 0, 1);
      this.goalStrip('rec', pts, h.goalFrac, this._recTxt);
      return;
    }
    const g = goalFor(s, RCFG.layerLen, 0, true, RCFG.recNear, _goal);
    h.goalKind = 'checkpoint'; h.goalText = ''; h.goalFrac = g.frac;
    ui.runnerGoal?.(g.mode, g.val, g.frac);
  }

  // ---------- chapters (PLAN_V3 §9; plan, rules and pieces: goals.js CHAPTERS) ----------
  chapterInit() {
    this.chap = null; this.voice.reset(); this._gave = false; this._lookP = null; this.chapSpd = 1; this.lowG = false; this._lookOn = false; this._words = {}; this.rainT = 0; this.chapCrash0 = 0; this.chapDone = 0; this.chapClean = 0; this.chapXp = 0; this.duelNear = 0; this._air = 0; this._armed = null; this.x2Up = 0;
    this.upOn = !!((this.perm.speed | 0) || this.upTier > 0);
    this.bestChapter = this.chapters ? this.readBestChapter() : 0;
    this.nextBossS = this.chapters ? Infinity : 1800;      // (with chapters the Yeti boss is the duel chapter's: chapterTick arms it)
    this._hud = this._hud || { chapter: 0, chapterId: '', chapterName: '', chapterFrac: 0, chapterLeft: 0, chapterBonus: false, chapterClean: true, bestChapter: 0, duelNear: 0, goalKind: '', goalText: '', goalFrac: 0, mission: null };
    this._hud.chapter = 0; this._hud.chapterId = ''; this._hud.bestChapter = this.bestChapter;
  }

  /** BÖLÜM N'DEN BAŞLA for the menu: { n, price, ok, label } or null (n = best chapter - 2, offered from chapter 3; price grows with n). start(seed, null, { startChapter: n }) charges it. */
  static startChapterOptions(save) {
    let best = 0; try { best = save?.runnerBestChapter?.() | 0; } catch (e) { best = 0; }
    const n = Math.max(1, best - 2);
    if (n < 3) return null;
    const price = startChapterPrice(n);
    return { n, price, ok: (save?.coins | 0) >= price, label: startChapterLabel(n, getLang() === 'en') };
  }
  startChapterOptions(save = this.ctx.save) { return Runner.startChapterOptions(save); }

  readBestChapter() {
    let n = 0;
    try { n = this.ctx.save.runnerBestChapter?.() ?? 0; } catch (e) { n = 0; }
    if (!(n > 0)) try { n = +localStorage.getItem('patpat.bestChapter') || 0; } catch (e) { n = 0; }
    return n > 0 ? n | 0 : 0;
  }

  saveBestChapter() {
    if (this.duel) return;
    try { if (typeof this.ctx.save.setRunnerBestChapter === 'function') this.ctx.save.setRunnerBestChapter(this.bestChapter); else localStorage.setItem('patpat.bestChapter', String(this.bestChapter)); } catch (e) { /* storage may be blocked */ }
  }

  chapterSeen(id) {
    const m = this.ctx.meta;
    try { if (typeof m?.chapterSeen === 'function') return !!m.chapterSeen(id); } catch (e) { /* fall through */ }
    try { return (JSON.parse(localStorage.getItem('patpat.chapSeen') || '[]') || []).includes(id); } catch (e) { return false; }
  }

  markChapterSeen(id) {
    this.ctx.meta?.track?.('chapter_seen', { id });
    if (typeof this.ctx.meta?.chapterSeen === 'function') return;
    try { const a = JSON.parse(localStorage.getItem('patpat.chapSeen') || '[]') || []; if (!a.includes(id)) { a.push(id); localStorage.setItem('patpat.chapSeen', JSON.stringify(a)); } } catch (e) { /* storage may be blocked */ }
  }

  // every frame (from updateHud): enter / leave chapters, arm the duel, pay the air bonus
  chapterTick() {
    const P = this.chapters, b = this.b, seg = P.at(b.s);
    if (seg !== this.chap) this.chapterEnter(seg);
    if (this._lookP && (biomeAt(b.s, this._ba).index !== this._lookP.bi || b.s - this._lookP.s > 380)) this._lookApply();      // the chapter look arrives with the track biome
    const nx = P.at(b.s + 430);
    if (nx.def.duel && nx !== this._armed && !this.boss) { this._armed = nx; this.nextBossS = Math.max(b.s + 10, nx.s0 + 25, nx.r0 || 0); }
    if (!this.grounded && !this.zip && !this.grind && this.rocketT <= 0) this._air += this.stepDt || 0.016;
    else {
      if (this._air > 0.9 && seg.id === 'rampa') {      // KAYAK RAMPALARI: the air time of a jump pays (replaces the air trick: there is no trick input)
        const pts = Math.round(250 * (this._air - 0.6) * this.mult);
        this.score += pts; this.addFlow(3); this.skillTag('HAVA BONUSU', '+' + pts, 1, 4);
      }
      this._air = 0;
    }
    this.rainTick(this._secPc?.secDef || seg.def, !!seg.def.rain);
  }

  // the run's road event and the themed tense stretches (obstacles.js ROADS / THEMES): a small tag, a sound, a payout for a clean one
  roadTick() {
    const O = this.obstacles, b = this.b;
    if (this.state !== 'play' || this.countT > 0) return;
    const r = O.roadAt;
    if (r && !r.told && b.s >= r.s - 40) { r.told = true; this._roadTag = true; this.skillTag(r.name, '', 2, 8); this._roadTag = false;      // (new players see this one too)
      this.ctx.audio.milestone?.(2); }
    const q = O.themes[0];
    if (!q) return;
    if (q.c0 === undefined) { if (b.s >= q.a - 35) { q.c0 = this.crashes; this.skillTag(q.name, '', 2, 8); this.ctx.audio.milestone?.(1); music.mood?.('tense', Math.min(10, (q.b - b.s) / b.vs)); } }
    else if (b.s > q.b + 12) {
      O.themes.shift();
      music.mood?.('calm', 4);      // the breather
      if (this.crashes !== q.c0 || q.b - q.a < 40) return;
      const pts = Math.round(300 * this.mult);
      this.score += pts; this.addFlow(3); this.skillTag('TERTEMİZ!', '+' + pts, 2, 7); this.ctx.audio.milestone?.(3);
    }
  }

  // the Yeti ride is otherwise a duel prize 4 km out: whoever has never ridden him is offered it once a run, from the third run, after 900 m
  rideGift() {
    const b = this.b;
    if (this._gave || this.level || this.duel || this.daily || this.tut || !this.chap || this.chap.def.duel || this.depth < 2 || b.s < 900 || this.boss || this.ride.busy || this.chase || !this.grounded || this.jnOpen || this.jnJ || this.zip || this.grind || this.rocketT > 0 || this.stumbleT > 0) return;
    const far = b.s + Math.max(b.vs, 20) * 6, h = this.track.held;      // (a fork well ahead is fine: the ride sets him down short of it)
    if ((h && h.s1 < far) || this.track.pieces.some((p) => p.s1 > b.s && p.s0 < far && (p.gapS0 !== undefined || p.junction || ROUND_KINDS.has(p.kind)))) return;
    try { if (localStorage.getItem(RODE_KEY)) { this._gave = true; return; } } catch { return; }
    this._gave = true;
    this.hushText(); this.voice.reset();
    this.ride.offer();
  }

  // HEYELAN and the Macera acts with `rain`: a boulder lands ~1.9 s ahead, a red disc shows where
  rainTick(def, own) {
    if (!def.rain || this.duel || this.state !== 'play' || this.boss || (this.rainT -= this.stepDt || 0.016) > 0) return;
    if (this.level && this.b.s > this.level.length - 120) return;      // (the run-in to the finish is calm)
    const b = this.b, NLn = LANES.length, pl = Math.round(this.lane + (NLn - 1) / 2), lane = Math.random() < 0.55 ? pl : (Math.random() * NLn) | 0;
    this.rainT = this.obstacles.throwBoulder(lane, b.s + b.vs * 1.9 + 9, false, { soft: true, T: 1.9, sStart: b.s + 30, nearOk: !this.rainN && own, shatter: !own }) < 0 ? 0.35 : (this.rainN++, 2.6 + Math.random() * 1.2);      // (the first boulder may land near a row: it is the one that names the rule)
  }

  // SÜRÜ SEFERİ: the HUD settles chapters after physics; a crash / death in the frame the igloo was crossed settles it first
  iglooDue() { if (this.penOn && this.penWild && this.chap && !this.chap.bonus && this.b.s >= this.chap.s1 && this.state === 'play' && this.countT <= 0) this.chapterTick(); }

  chapterEnter(seg) {
    const prev = this.chap, def = seg.def, ui = this.ctx.ui;
    if (prev && !prev.bonus) this.chapterEnd(prev);
    this.payK = seg.pay === 'x2' ? 2 : 1;
    if (!seg.bonus) this.route.push({ id: seg.id, icon: placeIcon(seg.id), name: def.name });
    this.chap = seg; this.chapCrash0 = this.crashes; this.duelNear = 0; this._air = 0; this.chapSpd = def.spd || 1; this.lowG = !!def.lowg; this.crowd = !!def.crowd; this.rainT = def.rain ? 0.1 : 0; this.rainN = 0;
    if (!seg.bonus && seg.n > this.runChap) this.runChap = seg.n;
    if (!seg.bonus && seg.n > this.bestChapter) { this.bestChapter = seg.n; this.saveBestChapter(); }
    if (seg.fork) return;
    let line = seg.bonus ? t('ALTIN DAMAR') : chapterLine(seg.n, def.parts ? def.parts.map(t).join(' × ') : def.name, def.parts ? (x) => x : t, getLang() === 'en');
    if (prev && !prev.bonus && this.crashes === this._endCrash) line = '✓ ' + line;      // (the end of the chapter before and this one's name: one short line; ✓ = it was run clean)
    if (ui.runnerChapter) ui.runnerChapter(line, seg.n, seg.bonus); else this.queueBanner(line, 4, 1.0);      // a 1 s name strip
    const look = seg.bonus ? null : def.look;      // chapter look: sky backdrop + radio tint (the km / 500 m palette remix stays out of its way)
    const sky = seg.bonus ? null : look ? look.sky : CH_SKY[seg.id] || (seg.n === 1 ? 'dawn' : null);
    this._lookP = { sky, look, bi: biomeAt(this.b.s, this._ba || (this._ba = {})).index, s: this.b.s };
    this.env?.preloadBackdrop?.(sky);
    if (!sky || def.biome || seg.n === 1) this._lookApply();
    this.ctx.audio.milestone?.(2);
    if (def.board && this.state === 'play') this.after(1.0, () => { if (this.chap === seg && this.rocketT <= 0 && this.state === 'play') this.pickup({ kind: 'board', value: 1, dur: 14, s: this.b.s, u: this.b.u, h: this.b.h }); });      // GÖKYÜZÜ OTOBANI: a 14 s hoverboard flight to open it
    if (!def.parts && !this.chapterSeen(seg.id)) {
      this.markChapterSeen(seg.id);
      this.after(1.2, () => { if (this.chap === seg) ui.toastSoft?.(t(def.intro), { icon: '🗺️', prio: 2, info: true }); });      // first entry: one sentence
    }
  }

  _lookApply() {
    const p = this._lookP; this._lookP = null;
    if (!p) return;
    this.env?.setBackdrop?.(p.sky);
    if (p.look) { this.env?.setRadio?.(p.look.tint, p.look.tk); this._lookOn = true; } else if (this._lookOn) { this.env?.setRadio?.(0xffffff, 0); this._lookOn = false; }
  }

  chapterEnd(prev) {
    const meta = this.ctx.meta, clean = this.crashes === this.chapCrash0, R = chapterReward(prev.n, clean);
    this.coins += R.coins;       // (the run's coin path: banked with the run; it also feeds the run XP)
    this.chapXp += R.xp;         // the extra XP rides the run-end payload (endless_end.chapterXp): meta has no direct XP call
    this.chapDone++; if (clean) this.chapClean++;
    if (this.penOn && this.penWild > 0) {      // SÜRÜ SEFERİ: the chicks rescued this run are banked at the chapter's igloo; Penguen Top's starters keep following (bonus chapters skip chapterEnd: the herd rides through ALTIN DAMAR)
      const n = this.penWild, m = this.mult, was = this.penRun;
      this.penRun += n; this.score += PEN_PAY * n * m; this.coins += PEN_COIN * n;
      if (n >= Math.max(2, prev.pens | 0)) { this.penFull = (this.penFull || 0) + 1; this.score += PEN_FULL * m; this.gap = this.mutYMax; this.float('TAM SÜRÜ!', 'big'); }      // every chick the chapter laid (2+) brought home at once; it also shakes the Yeti off
      if (!this.quietRun) this.queueBanner(t('🐧 +' + n + ' KURTARILDI · İGLO'), 3);
      this.penN -= n; this.penWild = 0;
      if (was < this.penTarget && this.penRun >= this.penTarget && !this.quietRun) this.ctx.ui.runnerCard?.(t('HEDEF TAMAM!'), t(this.penRun + ' PENGUEN'), 'cer', 2200, '❄️ +' + PEN_GOAL);      // (the flakes come with the run's settle, once)
    }
    meta?.track?.('chapter_end', { n: prev.n, id: prev.id, clean, coins: R.coins, xp: R.xp });
    if (this.addFlow && clean) this.addFlow(4);
    this._endCrash = clean ? this.crashes : -1;
    this.ctx.audio.star?.(clean ? 2 : 1); this.ctx.platform.haptic('success');
  }

  duelNearHit() {
    const n = ++this.duelNear;
    this.float(n >= 3 ? 'YETİ SERSEMLEDİ!' : 'KIL PAYI ' + n + '/3', 'big');
    if (n >= 3 && this.boss && !this.boss.stun) {
      const B = this.boss, bonus = Math.round(1500 * this.mult), coins = 80;
      B.stun = true; B.ph = 'out'; B.t = 0; B.off0 = B.off;       // the Yeti reels and drops back; endBoss pays the usual prize on top
      this.score += bonus; this.coins += coins; this.roar(true);
      this.queueBanner('YETİ SERSEMLEDİ!', 5, 1.6, true);
      this.after(0.5, () => { this.float('+' + NUM(bonus) + ' · +' + coins + ' ❄️', 'big'); });
      this.endBoss(true);      // (the usual prize right away: he does not fall back, he drops in front of you)
      this.ride.offer();
    }
  }

  /** the HUD fields of the stats payload (one reused object: ui.runnerStats(..., label, info)) */
  hudInfo() {
    const h = this._hud, c = this.chap, s = this.b.s;
    if (c) {
      h.chapter = c.bonus ? 0 : c.n; h.chapterId = c.id; h.chapterName = c.def.name; h.chapterBonus = !!c.bonus;
      h.chapterFrac = clamp((s - c.s0) / Math.max(1, c.s1 - c.s0), 0, 1); h.chapterLeft = Math.max(0, Math.round(c.s1 - s)); h.chapterClean = this.crashes === this.chapCrash0;
    }
    h.bestChapter = this.bestChapter; h.duelNear = this.boss && c && c.def.duel ? this.duelNear : 0; h.mission = this._mrow;
    return h;
  }

  // The goal strip with a text of our own (the strip only knows its fixed labels): the 4th argument is for a UI that takes it; otherwise the label is set here.
  goalStrip(mode, val, frac, text) {
    const ui = this.ctx.ui;
    ui.runnerGoal?.(mode, val, frac, text);
    const l = ui.el?.goalLbl;
    if (l && l.textContent !== text) l.textContent = text;
  }

  // The mission strip's row: the closest open one; a mission that has not moved for 120 m is rotated out for the rest of the run.
  _missionNow() {
    const rows = this._mRows = this.ctx.meta?.missions?.();
    let m = (this._nRuns < 2 && this._mSkip !== 'jump' && rows && rows.find((r) => r.id === 'jump' && r.value < r.goal)) || pickMission(rows, this._mSkip);      // first runs: the first goal is the jump (the one control the pill can teach)
    if (m) {
      const k = m.id + ':' + m.value;
      if (k !== this._mPk) { this._mPk = k; this._mPs = this.b.s; }
      else if (this.b.s - this._mPs > 120) { this._mSkip = m.id; this._mPk = null; m = pickMission(rows, m.id) || m; }
    }
    return m;
  }

  // ---- the Subway loop: mission-set multiplier identity, the daily word, mystery boxes, ONE named goal ----
  _loopInit() {
    const meta = this.ctx.meta, ui = this.ctx.ui;
    for (const u of this._unsubs || []) u();
    this._unsubs = [];
    this.mystery = []; this._g1 = null; this._g1K = ''; this._idMult = -1; this._huntJust = false; this._chipT = 0;
    if (this.level || this.quietRun || !meta || !meta.letterHunt) { ui.runnerHunt?.(null); ui.runnerIdent?.(null); this.obstacles.setHunt?.(-1, ''); return; }
    this._huntSync(-1);
    if (meta.on) this._unsubs.push(meta.on('missionset', (d) => this._setCeremony(d)), meta.on('hunt', (d) => this._huntDone(d)));
  }
  // the daily word on the HUD and the track (i = the letter that was just found, -1: none)
  _huntSync(i) {
    const H = this._hunt = this.ctx.meta.letterHunt(), en = getLang() === 'en', ui = this.ctx.ui;
    this.obstacles.setHunt(H.complete ? -1 : H.nextLetter, H.complete ? '' : en ? H.letterEn : H.letter);
    if (i >= 0) this._chipT = this.time + 2.2;      // the word and SET chips: only when a letter is taken, and they fade (runner.css)
    this.chips(H, i);
  }
  chips(H, i) {
    const on = this.time < this._chipT, ui = this.ctx.ui, en = getLang() === 'en';
    if (on) ui.runnerHunt?.(H.complete && !this._huntJust ? null : { word: en ? H.wordEn : H.word, found: H.found, next: H.nextLetter }, i);
    else { ui.runnerHunt?.(null); ui.runnerIdent?.(null); }
  }
  _huntDone(res) {
    const ui = this.ctx.ui, r = res.reward || {};
    this._huntJust = true;
    ui.flash?.('gold'); this.ctx.audio.milestone?.(5); this.ctx.platform.haptic('success');
    ui.runnerCard?.(t('KELİME TAMAM!'), getLang() === 'en' ? res.wordEn : res.word, 'cer', 2600, `${r.coins ? '❄️ +' + NUM(r.coins) : ''}${r.boxes ? ' 🎁' : ''}${r.crystals ? ' 💎 +' + r.crystals : ''}${res.streak > 1 ? ' · 🔥 ' + res.streak : ''}`);
    this.after(4, () => { this._huntJust = false; this._huntSync(-1); });
  }
  _setCeremony(d) {
    const r = d.reward || {};
    this.ctx.ui.runnerCard?.(t('GÖREV SETİ TAMAM!'), 'x' + d.multiplier, 'cer', 2200, `${r.coins ? '❄️ +' + NUM(r.coins) : ''}${r.crystals ? ' 💎 +' + r.crystals : ''}${r.boxes ? ' 🎁' : ''}`);
    this.ctx.ui.flash?.('gold'); this.ctx.audio.milestone?.(5); this.ctx.platform.haptic('success');
    this.kick += 2;
  }
  _g1Text(g, q) {
    if (g.kind === 'letter') return `🔤 ${t('Harf:')} ${g.letter}${q > 0 ? ' · ' + q + ' m' : ''}`;
    return goal1Text(g, this.score, NUM, t, UPL);
  }
  // two times a second: the x-identity + SET n/3, and the named goal (replaced by the next one the moment it is done)
  _loopTick(first) {
    const meta = this.ctx.meta, ui = this.ctx.ui;
    if (this.level || this.quietRun || !meta) return;
    let done = 0; const rows = this._mRows; if (rows) for (let i = 0; i < rows.length; i++) if (rows[i].done) done++;
    const m = meta.multiplier?.() ?? 1;
    if (this.time < this._chipT) ui.runnerIdent?.(m, done, 3, !first && m > this._idMult && this._idMult > 0); else if (this._hunt) this.chips(this._hunt, -1);
    this._idMult = m;
    const g = this._g1, want = this._g1Pick();
    const same = !!g && !!want && g.kind === want.kind && (g.kind === 'letter' ? g.i === want.i : g.kind === 'rival' ? g.place === want.place : g.tier === want.tier);
    if (!same) {
      if (g && g.kind === 'ladder' && this.score >= g.target) ui.toastSoft?.('★ ' + goal1Text(g, g.target, NUM, t, UPL).replace(/:.*$/, ''), { prio: 2 });
      this._g1 = want; this._g1K = '';
    }
  }
  _g1Pick() {
    const H = this._hunt, en = getLang() === 'en', sc = Math.max(this.bestScore, this.score);
    const i = this.rvOn ? nextAbove(this._rvSc, sc) : -1;
    const g = pickGoal1({ letter: H && !H.complete && H.nextLetter >= 0 ? (en ? H.letterEn : H.letter) : '', best: this.bestScore, score: this.score, scoreGoals: !this._mrow && (this.passedScore || this.bestScore < 100), rvNext: i >= 0 ? { place: i + 1, name: rivalName(this._rvWk, i + 1), score: this._rvSc[i] } : null });
    if (g && g.kind === 'letter') g.i = H.nextLetter;
    return g;
  }
  // run start, 1.5 s: the one thing to chase, in the same words as the pinned strip
  _goalCard() {
    if (this.state !== 'play' || this.level || this.quietRun) return;
    this._loopTick();
    const g = this._g1, ui = this.ctx.ui;
    const sub = this.penOn ? '🐧 ' + t('Bu koşu: ' + this.penTarget + ' penguen kurtar') : '';      // SÜRÜ SEFERİ: the rescue target is the small second line under the run's goal
    if (g) { if (!this.penOn) this.updateGoal(); ui.runnerCard?.(t('HEDEF'), (!this.penOn && this._g1T) || this._g1Text(g, -1), 'goal', 1500, sub); return; }      // (penOn: the strip holds the rescue, so the letter / rival text is built here)
    const m = this._mrow;
    if (m) ui.runnerCard?.(t('HEDEF'), `${m.icon ? m.icon + ' ' : ''}${t(m.text)} ${m.value}/${m.goal} → x${nextMult(this.ctx.meta?.multiplier?.() ?? 1)}`, 'goal', 1500, sub);
    else if (sub) ui.runnerCard?.(t('HEDEF'), sub, 'goal', 1500);
  }

  // Run start, runs 3+: one 2-second line "GÖREV: 3 yaratık ez (1/3) · ÇARPAN x4" (the open mission closest to done and what the set pays).
  goalIntro() {
    const meta = this.ctx.meta;
    const m = this._mrow = pickMission(meta?.missions?.());
    if (this.penOn && this._nRuns >= 2) this.after(2.6, () => this.queueBanner(t(`KÖY ${this._village} 🐧 · HEDEF ${this.penTarget}`), 3));      // from run 3: the village so far and this run's target
    if (!m) return;
    this._msT = this.time + 0.5;
    const ui = this.ctx.ui;
    if (this.countQuiet) { this.ctx.ui.hint?.(false); this.after(0.45, () => this._goalCard()); return; }      // a retry: the goal card only, nothing at the thumb
    this.hintOn = true;
    if (this._nRuns >= 2) this.after(0.45, () => this._goalCard());
    ui.hint?.(true, t(this.penOn && !this.quietRun ? 'PENGUENLERİ İGLOYA GÖTÜR!' : "YETİ'DEN KAÇ!"));   // (frame one: ONE goal, the top pill; the bottom line only says why you run. This week's twist follows from run 4 on)
    this.after(2, () => {
      if (this._mutLine && this._nRuns >= 3 && !this.jnOpen) { ui.hint?.(true, t(this._mutLine)); this.after(2, () => { this.hintOn = false; if (!this.jnOpen) ui.hint?.(false); }); return; }
      this.hintOn = false; if (!this.jnOpen) ui.hint?.(false);
    });
  }

  // First time in a biome (endless): a gold flash and "KARTPOSTAL: Volkan 5/14"; the count lives in meta (biome_seen -> meta.cards()). Silent in the first two runs.
  postcard(bm) {
    const meta = this.ctx.meta;
    if (!meta) return;
    const seen = typeof meta.cardSeen === 'function' ? meta.cardSeen(bm.id) : null;     // null: this meta cannot tell, so count it and stay quiet
    if (seen) return;
    meta.track?.('biome_seen', { id: bm.id });
    const c = meta.cards?.();
    if (seen === null || !c || this.quietRun || this.state !== 'play' || this.time < 3) return;     // (the biome you START in is no arrival; the opening 3 s belong to the quest chip)
    this.ctx.ui.flash?.('gold');
    this.ctx.ui.toastSoft?.(postcardLine(bm.name, c.n, c.total, t), { icon: '📮', prio: 2, info: true });
    this.ctx.platform.haptic('light');
  }

  // Campaign: the three star pips (2 met / 1 still possible / 0 lost) four times a second; the HUD reads this.starPips or the runnerStars call.
  updateStars() {
    this._msT = this.time + 0.25;
    const st = _lst;
    // A percentage star cannot lock in while the denominator is still growing.
    st.flakes = this.levelFlakes; st.flakesPct = this.track.genEnd >= this.level.length ? this.levelFlakes / Math.max(1, this.levelSupply) : 0;
    st.stomps = this.stompTotal;
    st.crashes = this.crashes; st.layersLost = this.layersLost; st.maxTier = this.maxTier;
    st.stumbles = this.stumbles; st.perfects = this.perfects; st.powerups = this.powerups; st.finished = false;
    const p = starProgress(this.level, st, this.starPips);
    const k = p[0] * 9 + p[1] * 3 + p[2];
    if (k !== this._starK) { this._starK = k; this.ctx.ui.runnerStars?.(p); }
  }

  // ---------- physics ----------
  step(dt, hw) {
    const b = this.b;
    this.stepDt = dt;
    const tr = this.track;
    // Lateral: player spring (heavier when big, slippery on ice) + external knocks / curve drift.
    // Once the ball has dropped off the track it can no longer steer (no sliding back "through" the ground).
    const mass = 1 + this.tier * 0.06;
    const grip = this.slideT > 0 ? (this.abil === 'buzejder' ? 0.55 : 0.4) : this.iceT > 0 ? 0.5 : 1;   // BUZ KAYDIRAĞI: fast but lane changes are slow
    const k = (RCFG.laneStiff * grip * 1.21 * (this.perk === 'pateni' ? 1.3 : 1)) / mass;   // sideways moves 10% faster (spring response x1.1, so the faster pace stays controllable)
    const locked = this.fallLock || this.wallRun !== null;
    const tgtU = locked ? b.u : this.targetU;
    b.vu += ((tgtU - b.u) * k - b.vu * 2 * Math.sqrt(k) * RCFG.laneDamp) * dt;
    b.ve *= Math.exp(-2.5 * dt);
    b.ve -= clamp(tr.curvature(b.s) * b.vs * b.vs * 0.12, -3, 3) * dt;   // curves push outward, but never fling you
    if (locked) { b.vu = 0; b.ve = 0; }
    if (this.gustK > 0.01 && !locked) b.vu += this.gustDir * this.gustK * 700 * dt;   // ÇIĞ RÜZGÂRI: a lane-spring bias (equilibrium ~1.8 m downwind), counter-steer to hold the line
    const du = (b.vu + b.ve) * dt;
    b.u += du;
    if (this.gustK > 0.01 && !locked) { const gl = Math.min(hw - b.r * 0.9, this.laneMax() * RCFG.laneW + 0.5); if (Math.abs(b.u) > gl) { b.u = Math.sign(b.u) * gl; if (b.vu * b.u > 0) b.vu = 0; } }
    const ds = b.vs * dt;
    b.s += ds;
    if (this.wallRun) { this.wallStep(dt, hw); if (this.state !== 'play') return; }

    // Snow banks keep you in; cliffs (edge 0) don't.
    const edge = tr.edgeAt(b.s);
    const lim = hw - b.r * 0.9;
    if (edge > 0 && this.grounded && b.h < edge + 0.05 && Math.abs(b.u) > lim) {
      b.u = Math.sign(b.u) * lim;
      this.ctx.platform.haptic('light');
      b.ve *= -0.35;
      // Bounced off the snow bank: snap back to the nearest lane that fits.
      while (Math.abs(this.lane * RCFG.laneW) > lim + 0.01 && Math.abs(this.lane) > (LANES.length % 2 ? 0.01 : 0.51)) this.lane -= Math.sign(this.lane);
    }

    // Vertical. Rideable train roofs/ramps count as ground too. groundAt bridges one-sample seam holes between pieces.
    const ts = this.groundAt(b.s, b.u);
    const ps = this.obstacles.platformAt ? this.obstacles.platformAt(b.s, b.u) : -Infinity;
    const surf = Math.max(ts, ps ?? -Infinity);
    const rh = this.ride.height();
    if (rh !== null) {
      // on the Yeti: he carries the ball (no gravity, no holes)
      this.grounded = false; b.vh = 0; this.fallLock = false; this.jumpBufT = 0;
      b.h += (rh - b.h) * Math.min(1, dt * 14);
    } else if (this.zip) {
      // Hanging from the rope: centre lane, fixed height, no gravity until the far end.
      this.grounded = false;
      b.vh = 0;
      this.lane = this.laneSnap(0);
      b.h += (this.zip.h - b.h) * Math.min(1, dt * 10);
      if (b.s >= this.zip.s1) { this.zip = null; this.ctx.audio.whoosh(); }
    } else if (this.grind) {
      this.grounded = true;
      b.vh = 0;
      b.h = this.grind.h;
      this.lane = this.laneSnap(this.grind.u / RCFG.laneW);
      this.dashT = Math.max(this.dashT, 0.3);
      this.score += 30 * dt * this.mult;
      this.addFlow(1.5 * dt);
      this.addMom(0.15 * dt);
      if (Math.random() < dt * 30) this.burst(1, 0xffd060, 2);
      if (b.s >= this.grind.s1) this.endGrind();
    } else if (this.rocketT > 0) {
      this.grounded = false;
      b.vh = 0;
      // round / upside-down sections (now or ~0.6 s ahead): hug the surface — 6 m of 'up' would cross a 5.5-11 m loop
      const rnd = ROUND_KINDS.has(this.track.pieceAt(b.s)?.kind) || ROUND_KINDS.has(this.track.pieceAt(b.s + b.vs * 0.6)?.kind);
      b.h += ((rnd ? 0.6 : this.boardOn ? 4.5 : RCFG.rocketH) - b.h) * Math.min(1, dt * (rnd ? 6 : 4));
    } else if (this.grounded) {
      if (this.lastSlope > 0.08 && (surf === -Infinity || surf < this.lastSurf - 0.2)) {
        // Left the end of a ramp: launched along its slope (works over a gap as well as onto lower ground).
        this.holeRun = 0;
        this.jump(Math.max(6, b.vs * this.lastSlope * 1.1), true);
      } else if (surf === -Infinity) {
        // Over a hole. The ball is held up by the edge for about its own radius before it really falls (also covers 1-sample seams).
        this.holeRun += ds;
        if (this.holeRun > Math.min(0.9, 0.5 * b.r + 0.1)) {
          this.grounded = false;
          this.holeAir = true;
          this.coyoteT = RCFG.coyote;
          b.vh = 0;
        }
      } else if (surf < b.h - RCFG.landTol) {
        // A step down taller than a landing tolerance: drop instead of teleporting.
        this.holeRun = 0;
        this.grounded = false;
        this.holeAir = false;
        this.coyoteT = RCFG.coyote;
        b.vh = 0;
        this.lastSurf = surf;
      } else {
        this.holeRun = 0;
        if (ds > 1e-4) this.lastSlope = (surf - this.lastSurf) / ds;       // (a frozen step — countdown — must not fake a slope)
        if (this.lastSlope < -0.1) this.addMom(0.04 * dt);       // downhill feeds the momentum
        b.h = surf;
        this.lastSurf = surf;
      }
    } else {
      b.vh -= RCFG.gravity * (this.lowG ? 0.5 : 1) * dt;
      b.h += b.vh * dt;
      const pS = ps ?? -Infinity;
      if (pS > ts && b.vh <= 0 && b.h <= pS && b.h > pS - 1.2) {
        this.land(pS);                                  // onto a train roof / its ramp
      } else if (ts !== -Infinity) {
        // SOLID ground under the ball. It always wins: below the surface (the ball ended up inside the slab, e.g. after a seam
        // or a rising ramp) or descending within a landing tolerance of it -> snap to the surface and land. The tolerance is
        // about two steps of travel, so a touchdown never visibly pops.
        const tol = clamp(-b.vh * dt * 2.5, 0.05, RCFG.landTol);
        const below = b.h < ts - 0.05;
        if ((below && (b.h >= ts - RCFG.fallDeep || !this.holeAir)) || (b.vh <= 0 && b.h <= ts + tol)) {
          this.land(ts);
        } else if (below) {
          // Really fell off a ledge / out of a gap and is now far below the track again: that fall is final.
          this.fallLock = true;
          if (b.h < ts - 2) { this.die('fall'); return; }
        }
      } else {
        // Over a hole (not just a seam: groundAt already bridged those). Falling for real after a moment.
        this.holeRun = 0;
        this.holeAir = true;
        if (b.h < -0.6) this.fallLock = true;
        if (b.h < RCFG.fallDeath) { this.die('fall'); return; }
      }
    }

    // Collisions.
    b.size = this.sizeNow();
    b.duck = this.duckT > 0;
    b.magnet = this.magnetRadius();   // obstacles.collide may widen flake pickup radius by this
    const ev = this.events;
    ev.length = 0;
    if (!this.wallRun) this.obstacles.collide(b, ev);       // a missed turn is already a crash
    for (let i = 0; i < ev.length && this.state === 'play'; i++) this.handle(ev[i]);

    this.rollS += ds;
    this.rollU += du;
  }

  // The ground height under (s, u): the track surface, or -Infinity over a real hole. A "hole" that is only ONE sample wide
  // (both neighbours 0.35 m before and after are solid) is a seam between two pieces, not a hole: the ball is held up by it.
  groundAt(s, u) {
    const tr = this.track;
    const y = tr.surfaceAt(s, u);
    if (y !== -Infinity) return y;
    const a = tr.surfaceAt(s - 0.35, u);
    if (a === -Infinity) return y;
    const c = tr.surfaceAt(s + 0.35, u);
    return c === -Infinity ? y : Math.max(a, c);
  }

  // hop = a PERFECT bunny hop (pressed <=0.10 s before touchdown or <=0.08 s after): each one in a row springs a little higher, adds a little speed, pays momentum and flow.
  // Slide-jump: a jump out of a duck keeps the arc but adds a speed pop (it stays a full jump: logs are 0.85 m, a lower arc would not clear them).
  jump(vh, fromRamp, hop = false) {
    const b = this.b;
    let hopN = 0, slide = false;
    this.hopWinT = 0;
    if (!fromRamp) {
      this.jumps++;
      this.ctx.meta?.track?.('jump', {});
      if (this.superT > 0) vh *= RCFG.superJumpK;
      if (this.buffs.has('yay')) vh *= 1.35;
      if (!this.level) {
        this.holdT = 0.1;
        if (hop) {
          hopN = this.hopN = Math.min(12, this.hopN + 1);
          vh *= 1 + 0.02 * Math.min(hopN, 8);
          this.hopV = Math.min(3, this.hopV + 0.35);
          this.addMom(0.03 + 0.01 * Math.min(hopN, 6)); this.addFlow(1);
        } else if (this.duckT > 0) { slide = true; this.hopV = Math.min(3, this.hopV + 2.5); this.addMom(0.05); }
      }
    }
    this.grounded = false;
    this.holeAir = false;
    this.coyoteT = 0;
    this.edgeS = -1;
    this.duckT = 0;           // a jump cancels a duck
    b.vh = vh;
    this.lastSlope = 0;
    this.squash = -0.45; this.sqV = 0; // stretch up
    this.mistBurst(6, 0xffffff, 2.5, 1);
    if (this.ctx.audio.hop) this.ctx.audio.hop(fromRamp ? 0.8 : 0.6, hopN); else this.ctx.audio.whoosh();
    this.ctx.platform.haptic(fromRamp ? 'medium' : 'light');
    if (hopN) {
      this.ctx.meta?.track?.('hop', {});
      this.fovPunch(1 + 0.4 * Math.min(hopN, 6)); this.ringT = this.ringPos ? 0.3 : 0; this.ringGold = true;
      if (hopN >= 3 && hopN % 3 === 0) this.skillTag('TAVŞAN x' + hopN, '', Math.min(3, hopN >> 2), 4);       // (the chip beside the ball counts every hop; the callout marks 3 / 6 / 9)
      else if (hopN === 1) this.firstTag(1, 'TAVŞAN!', 1);
    } else if (slide) { this.fovPunch(3); this.firstTag(2, 'KAY!', 1); }
  }

  // The one-word label of a new mechanic: once per run (bit k of _tagSeen)
  firstTag(k, text, lvl) { if (this._tagSeen & k) return; this._tagSeen |= k; this.skillTag(text, '', lvl, 4); }

  land(surf) {
    const b = this.b;
    this.airJ = this.airJumpMax;
    const impact = clamp(-b.vh / 14, 0, 1);
    const cleared = this.holeAir && this.state === 'play';      // this flight crossed a real hole: a gap cleared
    this.grounded = true;
    this.fallLock = false;
    this.holeAir = false;
    this.holeRun = 0;
    this.groundT = 0;
    this.hopWinT = RCFG.hopPost; this.ringT = this.ringPos ? 0.3 : 0; this.ringGold = false;
    b.h = surf;
    b.vh = 0;
    this.lastSurf = surf;
    this.lastSlope = 0;
    this.squash = 0.25 + impact * 0.45; this.sqV = 0; this.dip = Math.max(this.dip, impact);
    if (impact > 0.15) this.mistBurst(Math.round(6 + impact * 16), 0xffffff, 3 + impact * 5, 1.2 + impact);
    if (impact > 0.3) {
      this.ctx.audio.land(impact);
      this.ctx.platform.haptic('medium');
      this.trauma = Math.min(1, this.trauma + impact * 0.3);
      this.burst(12, 0xffffff, 3);
    }
    if (impact > 0.6) this.kick += 1.5;
    if (this.duckOnLand) { this.duckOnLand = false; this.duckT = 0.65; }      // the slam: land into a duck
    if (cleared) {
      const pts = 60 * this.mult;
      this.score += pts;
      this.addFlow(2);
      this.fovPunch(2.5);
      this.mistBurst(8, 0xffffff, 4, 1.2);
      this.ctx.audio.star?.(1);
      this.skillTag('BOŞLUĞU GEÇTİN!', '+' + Math.round(pts), 1, 5);
      this.addMom(0.06);
    }
    if (!this.level && this.jumps > 0 && this.b.s < 300) this.tip('hop', 'İNİNCE HEMEN ZIPLA!', true);       // the bunny-hop lesson (first runs, once): lands from the first log, the next one is 14 m on
    if (this.jumpBufT > 0 && !this.grind && !this.zip) {       // buffered jump fires at touchdown; pressed within the last 0.12 s = a perfect hop
      const hop = this.jumpBufT >= RCFG.jumpBuf - RCFG.hopPre;
      this.jumpBufT = 0; this.jump(RCFG.jumpV, false, hop);
    }
  }

  // ---------- the core loop ----------
  addSnow(amount) {
    let up = false;
    if (this.tier >= TIERS - 1) {
      // Max size: the meter fills first, only the overflow is pure score.
      const prev = this.grow;
      this.grow = Math.min(1, this.grow + amount);
      if (amount > 0 && prev >= 1) this.score += 60 * this.mult;
    } else {
      this.grow += amount;
      if (this.grow >= 1) {
        this.grow -= 1;
        this.tier++;
        this.maxTier = Math.max(this.maxTier, this.tier);
        this.ctx.meta?.track?.('tier_up', { tier: this.tier });
        this.ctx.audio.milestone(this.tier + 1);
        this.ctx.platform.haptic('success');
        this.kick += 2;
        this.squash = Math.max(this.squash, 0.35);
        up = true;
      }
    }
    this.syncRadius();
    if (up && !this.level) {       // growth payoff: the ball swells past its new size and eases back, a ring
      this.rShown = this.b.r * 1.25;
      this.mistBurst(16, 0xffffff, 6, 1.5);
      this.fovPunch(5); this.addMom(0.05);
      this.skillTag('BÜYÜDÜN!', 'BOY ' + (this.tier + 1), 3, 8);
    }
  }

  // Smashing costs a little size (a fence is cheap, a cabin is not). Never fatal, never a stumble.
  drain(x) {
    this.grow -= x;
    if (this.grow < 0) {
      if (this.tier > 0) { this.tier--; this.grow += 1; this.mistBurst(10, 0xb8c2cc, 3, 1); this.float('KÜÇÜLDÜN', ''); }
      else this.grow = 0;
    }
    this.syncRadius();
    this.ctx.ui.runnerSizeTick?.();
  }

  // Hit something solid. Big enough (or rocketing / giant) → it shatters. Otherwise a shield takes it, or you stumble.
  hit(e) {
    const b = this.b;
    const { audio, platform } = this.ctx;
    const tough = e.toughness ?? 5;
    if ((e.kind === 'rock' || e.kind === 'stone') && !e.headOn) { this.obstacles.resolve?.(e.id, false); b.ve += Math.sign(e.du || 1) * 2; return; }   // glancing side contact with a rock: no damage
    const giant = this.buffs.has('dev');
    const cn = this.cannonN > 0 && tough <= 5;     // KAR KANONU: a blocker that slips through is smashed by the next shot
    if (cn && this.rocketT <= 0) { this.cannonN--; if (this.cannonN <= 0) this.cannonT = 0; }
    if (cn || this.rocketT > 0 || this.sizeNow() >= tough + RCFG.smashMargin || (giant && tough <= 3) || (this.rampT > 0 && tough <= 4) || (this.blastT > 0 && tough <= 3)) {
      this.obstacles.resolve?.(e.id, true);
      this.smashes++;
      if (tough >= 2) this.addMom(0.05);
      this.ctx.meta?.track?.('smash', { toughness: tough });
      const pts = 40 * tough * this.mult * (1 + 0.1 * Math.min(5, this.perm.smash || 0)) * (this.perk === 'cigguc' && this.tier >= 2 ? (this.buffs.has('dev') ? 2.6 : 1.6) : 1);
      this.score += pts;
      this.addTons([0, 3, 8, 20, 60, 180][Math.min(5, tough)] * (0.6 + b.r));
      audio.crash(clamp(tough / 5, 0.3, 1));
      platform.haptic('light');
      this.trauma = Math.min(1, this.trauma + 0.12 + 0.06 * tough);
      this.kick += 1.5 + 0.5 * tough;
      this.squash = Math.max(this.squash, 0.35);
      if (this.rocketT <= 0 && tough >= 2) audio.bump(0.3 + 0.14 * tough);
      this.shards(e);
      // Smashing makes you STRONGER: a little snow per toughness point (double in YIKIM MODU), a smash streak, a short 'GÜÇ!' flash.
      this.addSnow((0.04 + 0.03 * tough) * (this.rampT > 0 ? 2 : 1));
      this.ctx.ui.runnerSizeTick?.();
      this.smashTimes.push(this.time);
      while (this.smashTimes.length && this.time - this.smashTimes[0] > 4) this.smashTimes.shift();
      this.fovPunch(1.5 + 0.7 * tough);
      if (tough >= 2) { const sn = this.smashTimes.length; this.skillTag(sn > 1 ? `PARÇALADIN x${sn}` : 'PARÇALADIN', '+' + Math.round(pts), Math.min(3, sn - 1), 3); }
      if (this.rampT <= 0 && this.smashTimes.length >= 3) {
        this.rampT = 3; this.smashTimes.length = 0;
        this.queueBanner('YIKIM MODU!', 5, 1.2, true);
        this.kick += 3; this.trauma = Math.min(1, this.trauma + 0.25);
        this.mistBurst(14, 0xffd060, 4, 1);
      }
      return;
    }
    this.obstacles.resolve?.(e.id, false);
    if (e.soft && (this.obstacles.hk?.() ?? 1) < 2) { this.softHit(e); return; }
    this.hurt(e);
  }

  // A Yeti-phase hit (below high difficulty): a little size and speed, never a stumble window or death.
  softHit(e) {
    if (this.invulnT > 0 || this.ghostT > 0 || this.rocketT > 0) return;
    if (this.absorbShield(e)) return;
    const b = this.b;
    this.ctx.ball.emote('hurt', 0.9, 4);
    this.grow -= 0.5;
    if (this.grow < 0) { if (this.tier > 0) { this.tier--; this.grow += 1; this.syncRadius(); this.onMeltDrop?.(); } else this.grow = 0; }
    b.vs *= 0.88; this.squash = Math.max(this.squash, 0.45); this.trauma = Math.min(1, this.trauma + 0.35);
    this.invulnT = Math.max(this.invulnT, 0.9);
    this.flow = Math.max(0, this.flow - 3); this.nearChain = 0; this.breakCombo(); this.flakeBurst();
    this.debris(e, 10);
    this.float('YETİ ATTI!', 'bad'); this.ctx.audio.crash?.(0.4); this.ctx.platform.haptic('medium');
  }

  // ---------- YETİ BOSS FAZI ----------
  // Every ~2.5 km (first at 1.8 km) the Yeti roars, overtakes and runs AHEAD for ~20 s throwing telegraphed boulders back at
  // the lanes (red landing disc >= 1.3 s, at most 1 / 2 ahead so a lane is always free). Survive: it falls behind, reward + a card.
  bossSafe() {
    const b = this.b;
    if (this.state !== 'play' || this.jnNear || this.jnOpen || this.jnJ || this.zip || this.grind || this.wallRun || this.rocketT > 0 || this.stumbleT > 0 || this.inZone || this.fallLock) return false;
    const pc = this.track.pieceAt(b.s), L = RCFG.layerLen;
    if (pc && (RAGE_SKIP.has(pc.kind) || ROUND_KINDS.has(pc.kind) || pc.kind === 'junction')) return false;
    return this.layer < 2 || (Math.floor(b.s / L) + 1) * L - b.s > 120;
  }

  bossTick(dt) {
    if (this.level || this.duel) return;      // (the Yeti boss and the rain boulders aim with Math.random)
    const b = this.b, tr = this.track;
    let B = this.boss;
    if (!B) {
      tr.bossHold = b.s > this.nextBossS - 420;       // no corners / loops / helixes generated for the stretch the Yeti owns
      if (b.s < this.nextBossS || !this.bossSafe()) return;
      const o0 = -Math.max(4, this.gap);
      this.boss = B = { ph: 'in', t: 0, off: o0, off0: o0, throwT: 2.6, n: 0, crashes0: this.crashes, yu: 0, dur: this.chap && this.chap.def.duel ? 17 : 20, stun: false };
      this.duelNear = 0;
      this.yetiHoldT = 0; this.stumbleT = 0;
      this.roar(false);
      this.queueBanner('YETİ ÖNÜNDE!', 5, 1.8, true);
      this.kick += 3; this.trauma = Math.min(1, this.trauma + 0.35); this.punch = Math.min(1.5, (this.punch || 0) + 0.8);
      this.ctx.audio.milestone?.(5);
      return;
    }
    B.t += dt;
    tr.bossHold = true;
    const lo = LANES[0], hi = LANES[LANES.length - 1], sideU = b.u > 0 ? lo : hi, mid = (lo + hi) / 2;
    if (B.ph === 'in') {
      const k = Math.min(1, B.t / 2.4), e = k * k * (3 - 2 * k);
      B.off = B.off0 + (22 - B.off0) * e; B.yu = sideU;
      if (k >= 1) { B.ph = 'run'; B.t = 0; }
    } else if (B.ph === 'run') {
      B.off = 22 + Math.sin(B.t * 1.3) * 2; B.yu = mid + Math.sin(B.t * 0.9) * (hi - lo) * 0.3;
      B.throwT -= dt;
      if (B.throwT <= 0 && B.t < B.dur - 3 && this.baitT <= 0) this.bossThrow(B);
      if (B.t >= B.dur) { B.ph = 'out'; B.t = 0; B.off0 = B.off; }
    } else {
      const k = Math.min(1, B.t / 2.4), e = k * k * (3 - 2 * k);
      B.off = B.off0 + (-14 - B.off0) * e; B.yu = sideU;
      if (k >= 1) this.endBoss(true);
    }
  }

  bossThrow(B) {
    const b = this.b, NLn = LANES.length, hk = this.obstacles.hk?.() ?? 1;
    if (B.baitSkip) { B.baitSkip = 0; B.throwT = 2.6 + Math.random() * 1.8; return; }     // the Yeti was eating: this throw is skipped
    let ahead = 0;
    for (const d of (this.obstacles.dyn || [])) if (d.s > b.s - 3) ahead++;
    if (ahead >= 1 || this.stumbleT > 0 || this.zip || this.jnNear) { B.throwT = 0.4; return; }
    const T = 2.0, sLand = b.s + b.vs * T + 10;
    const pl = Math.round(this.lane + (NLn - 1) / 2);
    const lane = Math.random() < 0.6 ? pl : (pl + 1 + ((Math.random() * (NLn - 1)) | 0)) % NLn;
    if (this.obstacles.throwBoulder(lane, sLand, false, { soft: true, T, sStart: b.s + B.off }) < 0) { B.throwT = 0.7; return; }
    B.n++;
    B.throwT = (2.6 + Math.random() * 1.8) / Math.min(1.6, hk);
    this.ctx.audio.bump?.(0.7); this.ctx.platform.haptic('warning');
  }

  endBoss(won) {
    const B = this.boss;
    if (!B) return;
    this.boss = null;
    this.track.bossHold = false;
    this.nextBossS = this.chapters ? Infinity : this.b.s + (won ? 1900 : 1500);       // (with chapters the Yeti boss belongs to YETİ DÜELLOSU)
    if (!won) return;
    this.gap = Math.min(RCFG.yetiMax, 14);
    const bonus = Math.round(1000 * this.mult), coins = 120;
    this.score += bonus; this.coins += coins;
    this.queueBanner("YETİ'Yİ ATLATTIN!", 5, 1.8, true);
    this.after(0.4, () => { this.float('+' + NUM(bonus) + ' · +' + coins + ' ❄️', 'big'); });
    this.ctx.audio.win?.(); this.ctx.platform.haptic('success');
    this.mistBurst(18, 0xffd060, 5, 1.2);
    this.ctx.menus?.confetti?.(70); this.kick += 2;
    this.grantBuff();
    this.ctx.meta?.track?.('yeti_boss', { n: B.n, crashes: this.crashes - B.crashes0 });
  }

  // Power-up pickup: a brief glow burst + a pulse of the ball.
  pickPulse(kind) {
    this.ctx.ball.emote(kind === 'star' || kind === 'crystal' ? 'love' : 'victory', 1, 3);
    this.glowT = 0.5; this.kick += 1.2;
    const col = { star: 0xffe45a, x2: 0xffd24a, superjump: 0x7affb0, crystal: 0x9ae8ff, timewarp: 0xb48aff, ghost: 0xd8e8ff, risk: 0xff6a4a, clone: 0x7ad0ff, helmet: 0xffb050, magnet: 0xff7a7a, rocket: 0xffa040, board: 0x6af0ff }[kind] ?? 0xffffff;
    this.mistBurst(12, col, 3.2, 1.1); this.burst?.(8, col, 4);
  }

  // A hit that is not smashed: invulnerable / ghost → nothing; a shield → absorbed; otherwise a crash (stumble).
  hurt(e) {
    if (this.invulnT > 0 || this.ghostT > 0) return false;
    if (this.absorbShield(e)) { this.invulnT = RCFG.invulnAfterCrash; return false; }
    if (this.abil === 'simit' && this.simitN < this.simitMax) { this.simitUsed = true; this.simitN++; this.invulnT = RCFG.invulnAfterCrash; this.float('SİMİT KURTARDI!', 'big'); this.ctx.audio.chime?.(); return false; }
    if (this.isLethal(e)) { this.lethalHit(e); return true; }
    this.crash(e);
    return true;
  }

  // A centred, head-on hit with one of the big solid things. A side clip, a ball riding on top of a car and the very first
  // 300 m of the tutorial run are all merely stumbles.
  isLethal(e) {
    const k = e.kind;
    if (!k || !e.headOn || e.nonLethal) return false;
    if (k === 'rock' && this.b.s < 1500) return false;       // big boulders only kill head-on after 1.5 km (before: a stumble)
    const on = this.lethalOn;
    if (!(LETHAL_BASE.has(k) ? on.base : LETHAL_CAR.has(k) ? on.car : LETHAL_WALL.has(k) ? on.wall : false)) return false;
    const b = this.b;
    if (this.tut && b.s < 300) return false;
    if (e.ride && e.ht > 0 && b.h >= 0.5 * e.ht) return false;
    return Math.abs(b.u - (e.u !== undefined ? e.u : b.u)) < 0.5 * (b.r + (e.halfW || 1));
  }

  lethalHit(e) {
    this.killKind = e.kind;
    this.crashes++;
    this.flow = 0;
    this.flowLvl = 0;
    this.breakCombo();
    this.layersLost++;
    this.ctx.meta?.track?.('crash', {});
    this.debris(e, 16);
    this.obstacles.tintKiller?.(e.id);       // the killer glows red through the death read-out
    this.crashFx(30);
    this.ctx.audio.crash(1);
    this.die('smash');
  }

  // Character intro: big card at ~22% height for 1.5 s, then it shrinks into a corner badge; small accessory mesh on the ball.
  charIntro(id) {
    const A = ABILITIES[id]; if (!A) return;
    let name = id; try { name = this.ctx.save.skinName?.(id) || (SKINS?.find?.((s) => s.id === id)?.name) || id; } catch { /* ignore */ }
    const el = this.introEl = document.createElement('div');
    el.className = 'char-intro';
    el.innerHTML = '<span class="ci-ico">' + A.icon + '</span><b>' + UP(String(name)) + '</b><i>' + A.text + '</i>';
    document.body.appendChild(el);
    el.style.visibility = 'hidden'; this._introPend = true;      // revealed when the 3-2-1 ends (see step)
    this.ctx.ball.group.rotation.y = 0; this._introT = 1.5;
    try {
      const T = this.ctx.ball.group.constructor && this.ctx.THREE;
      const g = new THREE.Group();
      const m = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });
      const acc = { simit: [0xd98a2b, 'ring'], nazar: [0x2a6fdb, 'eye'], penguen: [0xffa31a, 'beak'], altin: [0xffd24a, 'hat'] }[id] || [0xc62d3a, 'scarf'];
      const r = this.b.r || 0.5;
      if (acc[1] === 'eye') { const e = new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 10, 8), m(acc[0])); e.position.set(0, r * 0.2, r * 0.92); g.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(r * 0.1, 8, 6), m(0x111111)); p.position.set(0, r * 0.2, r * 1.08); g.add(p); }
      else if (acc[1] === 'beak') { const e = new THREE.Mesh(new THREE.ConeGeometry(r * 0.14, r * 0.35, 8), m(acc[0])); e.rotation.x = Math.PI / 2; e.position.set(0, 0, r * 1.05); g.add(e); }
      else if (acc[1] === 'hat') { const e = new THREE.Mesh(new THREE.ConeGeometry(r * 0.32, r * 0.55, 10), m(acc[0])); e.position.set(0, r * 1.05, 0); g.add(e); }
      else { const e = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, r * 0.1, 8, 20), m(acc[0])); e.rotation.x = Math.PI / 2 - 0.35; e.position.y = r * 0.35; g.add(e); }
      this.ctx.ball.group.add(g); this.accGroup = g;
    } catch (e) { /* cosmetic */ }
  }

  // A shield (sled / helmet / kabuk) rescues a fall: respawn on the first solid ground beyond the gap.
  fallRescue() {
    if (this.level || !(this.sledT > 0 || this.helmet || this.buffs.has('kabuk'))) return false;
    const b = this.b, tr = this.track;
    let s = b.s, ok = false;
    for (let k = 0; k < 40; k++) { s = b.s + 3 + k * 2; if (tr.surfaceAt(s, b.u) !== -Infinity) { ok = true; break; } }
    if (!ok) return false;
    this.absorbShield(null);
    b.s = s; b.h = Math.max(0, tr.surfaceAt(s, b.u)) + 0.1; b.vh = 0;
    this.grounded = true; this.lastSurf = b.h; this.lastSlope = 0;
    this.fallLock = false; this.holeRun = 0; this.holeAir = false; this.edgeS = -1;
    this.invulnT = Math.max(this.invulnT, 1.5);
    this.obstacles.clearRange?.(s, s + b.vs * 1.0);
    this.float('KURTARILDIN!', 'big');
    this.placeBall(true);
    return true;
  }

  // Sled → helmet → kabuk card: each absorbs ONE hit (a missed turn included).
  absorbShield(e) {
    const { audio, platform } = this.ctx;
    let msg = null;
    if (this.sledT > 0) { this.sledT = 0; this.sledCdT = RCFG.sledCd; msg = 'KIZAK KIRILDI!'; }
    else if (this.helmet) { this.helmet = false; this.helmetT = 0; msg = 'KASK KURTARDI!'; }
    else if (this.buffs.has('kabuk')) { this.spendBuff('kabuk'); msg = 'KABUK KIRILDI!'; }
    if (!msg) return false;
    this.invulnT = RCFG.invulnAfterCrash;
    audio.crash(0.3);
    platform.haptic('medium');
    this.burst(14, 0xcfe6ff, 5);
    if (e) this.debris(e, 8);
    this.float(msg, 'bad');
    return true;
  }

  // KAR SÜRÜSÜ: up to 5 tiny penguins queue behind the ball (each +0.1 on the multiplier); a crash scatters them.
  addPenguin() {
    if ((this.penOn ? this.penWild : this.penN) >= PEN_CAP) { this.score += 50 * this.mult; if (this.penOn) this.float('SÜRÜ DOLU! İGLOYA GİT', 'big'); return; }      // (SÜRÜ SEFERİ: the cap counts rescued chicks, so Penguen Top's starters never block one)
    this.penN++; if (this.penOn) this.penWild++;
    this.float(`KAR SÜRÜSÜ x${this.penN}  +0.${this.penN}`, 'big');
    this.ctx.audio.chime?.();
  }

  scatterPenguins() {
    if (!this.penN) return;
    const n = this.penN; this.penN = 0; this.penWild = 0;
    this.burst(6 + n * 2, 0x1a1d26, 3);
    this.float('SÜRÜ DAĞILDI!', '');
  }

  /** all followers in one instanced mesh of the cast penguin (the procedural fallback: a dark-backed, white-faced blob) */
  penMesh() {
    if (_penMesh) return _penMesh;
    let geo = GLB.critter_penguin;
    if (!geo) { geo = new THREE.SphereGeometry(0.42, 10, 8).translate(0, 0.45, 0); const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const w = p.getZ(i) > 0.18 ? 0.9 : 0.04; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = w; } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
    const m = (_penMesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0x141a26 }), 5));
    m.name = 'followers'; m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    return m;
  }

  // They waddle BESIDE the ball (left, right, left ...), turned half back to the camera: face, white belly, scarf and feet show (seen from behind a penguin is a black egg).
  updatePenguins(dt) {
    const b = this.b, t = this.time || 0;
    const n = this.state === 'play' ? this.penN : 0;
    if (!n) { if (_penMesh) _penMesh.count = 0; return; }
    const m = this.penMesh(), tr = this.track;
    if (m.parent !== this.ctx.scene) this.ctx.scene.add(m);
    const H = this.penHist || (this.penHist = []);
    H.push(b.s, b.u); if (H.length > 160) H.splice(0, 2);
    let k = 0;
    for (let i = 0; i < n && i < 5; i++) {
      const side = i & 1 ? 1 : -1, row = i >> 1, j = Math.max(0, H.length - 2 - 6 * (row + 1)), hw = Math.max(2, tr.halfWidth(b.s) || 3.8) - 0.4;
      const ps = b.s - 0.2 - 1.15 * row - (i & 1) * 0.35, pu = clamp(H[j + 1] + side * (b.r + 0.75 + 0.18 * row), -hw, hw);
      if (ps < 0) continue;
      const sf = tr.surfaceAt(ps, pu), hop = Math.abs(Math.sin(t * 9 + i * 1.3));
      tr.toWorld(ps, pu, Math.max(0, sf === -Infinity ? 0 : sf) + hop * 0.22, _v2);
      tr.frame(ps, _f2);
      _q.setFromAxisAngle(WORLD_UP, Math.atan2(_f2.tan.x, _f2.tan.z) - side * 2.65);
      _q2.setFromAxisAngle(Z_AXIS, 0.16 * Math.sin(t * 9 + i * 1.3));
      m.setMatrixAt(k++, _m.compose(_v2, _q.multiply(_q2), _s.setScalar(0.85)));
    }
    m.count = k; m.instanceMatrix.needsUpdate = true;
  }

  crash(e) {
    const b = this.b;
    const { audio, platform, ui } = this.ctx;
    this.crashes++;
    this.ctx.ball.emote('hurt', 1.2, 5);
    this.drift = 0; this.driftHold = 0;
    const m0 = this.mult;
    this.flow = 0;
    this.flowLvl = 0;
    this.breakCombo();
    this.ctx.meta?.track?.('crash', {});
    this.layersLost++;
    this.debris(e, 10);
    this.iglooDue();
    if (this.penOn && !this.quietRun) { if (this.penN) { this.penN--; this.penWild = Math.max(0, this.penWild - 1); this.penLost++; this.float('YETİ 1 PENGUEN KAPTI!', 'bad'); } }      // SÜRÜ SEFERİ: a crash costs one chick, not the herd
    else this.scatterPenguins();
    // Give even a player who missed the first gestures a chance to learn
    // all three. Stumbles still cost a layer and break the combo.
    if (this.lesson && this.lesson.step < 3 && this.tier === 0) {
      this.invulnT = RCFG.invulnAfterCrash;
      this.grow = Math.max(this.grow, 0.45);
      ui.flash?.('hit'); audio.crash(0.5); platform.haptic('medium');
      return;
    }
    // A second crash while the Yeti is right behind you: it catches you.
    if (this.stumbleT > 0 && !this.buffs.has('yetikov') && !(this.tut && b.s < 300)) {      // (nobody is caught while learning the three moves)
      this.stumbleHits = (this.stumbleHits || 1) + 1;
      if (this.stumbleHits >= 3) { this.crashFx(30, false); this.die('yeti'); return; }
    }
    // Smallest size: the ball bursts.
    if (this.tier === 0) { this.killKind = e.kind || null; this.obstacles.tintKiller?.(e.id); this.explode(); return; }     // (what burst you is named on the death card and glows red)
    // Knock a layer off: the lost snow sprays out as chunks, the ball visibly shrinks and stumbles.
    const lostR = b.r - RCFG.tierR[this.tier - 1];
    this.tier--;
    // A hit costs ONE layer. Emptying the fractional layer as well made
    // the very next melt tick shrink (or kill) the ball a second time.
    if (this.meltK > 0) {
      this.grow = Math.max(this.grow, this.tier === 0 ? 0.28 : 0.12);
      this.meltGraceT = Math.max(this.meltGraceT, 2);
    }
    this.syncRadius();
    b.vs *= RCFG.crashSlow;
    if (e.headOn !== false) b.s -= 0.6; // bounce back off the obstacle
    b.ve += (b.u >= (e.u ?? 0) ? 1 : -1) * 3;
    this.nearChain = 0;
    this.invulnT = RCFG.invulnAfterCrash;
    this.openStumble();
    this.flakeBurst();
    this.burst(18 + Math.round(lostR * 40), 0xffffff, 6);
    this.mistBurst(14, 0xffffff, 5, 1.6);
    this.hitStop = 0.1; this.recT = 0.6;      // a 100 ms freeze, then the pace is back half a second later
    this.trauma = Math.min(1, this.trauma + 0.75);
    this.kick += 1;
    ui.flash?.('hit');
    audio.crash(0.5);
    audio.bump(1);
    platform.haptic('heavy');
    const m1 = this.mult, fm = (v) => String(v).replace('.', ',');
    this.float(this.tier === 0 ? 'EN KÜÇÜK BOY! Bir daha = PATLAR' : m1 < m0 ? `ÇARPTIN: x${fm(m0)} → x${fm(m1)}` : 'TÖKEZLEDİN!', 'bad');   // names the cause and what it cost
  }

  // The ball bursts into powder (and is hidden): used by explode / the barrier.
  crashFx(n, hide = true) {
    this.mistBurst(40, 0xffffff, 9, 3);
    this.hitStop = 0.2;
    this.trauma = 1;
    this.ctx.ui.flash?.('hit');
    this.burst(n + 20, 0xffffff, 10);
    this.burst(20, 0xd6e8ff, 6);
    if (hide) this.ctx.ball.group.visible = false;
  }

  explode() {
    this.crashFx(40);
    this.die('explode');
  }

  handle(e) {
    const b = this.b;
    const { audio, platform } = this.ctx;
    if (!(this.tipCd > 0)) this.tipFor(e);
    switch (e.type) {
      case 'hit':
        this.hit(e);
        break;
      case 'critter':
        this.critter(e);
        break;
      case 'snowball':
        // KARTOPU SAVAŞI: a hit costs a little size (never lethal) and a stumble in speed
        if (this.invulnT > 0 || this.ghostT > 0 || this.rocketT > 0) break;
        this.grow -= 0.3;
        if (this.grow < 0) { if (this.tier > 0) { this.tier--; this.grow += 1; this.onMeltDrop?.(); } else this.grow = 0; }
        b.vs *= 0.9; this.squash = Math.max(this.squash, 0.4); this.trauma = Math.min(1, this.trauma + 0.25);
        this.flow = Math.max(0, this.flow - 2); this.breakCombo();
        this.float('KARTOPU!', 'bad'); audio.bump?.(0.5); platform.haptic('medium');
        this.burst?.(12, 0xffffff, 3);
        break;
      case 'block': {
        // Older event shape: treat head-on blocks as a toughness-5 hit, glancing ones as a nudge.
        const headOn = Math.abs(e.ds) > Math.abs(e.du);
        if (headOn) this.hit({ toughness: 5, s: b.s, u: b.u, headOn: true });
        else b.ve += Math.sign(e.du || 1) * 2;
        break;
      }
      case 'knock':
        if (this.invulnT > 0 || this.rocketT > 0) break;
        b.ve += e.du * (e.strength ?? 1);
        if (e.dh > 0) { this.grounded = false; b.vh = Math.max(b.vh, e.dh); }
        audio.bump(0.5);
        platform.haptic('medium');
        this.trauma = Math.min(1, this.trauma + 0.3);
        break;
      case 'ice':
        this.iceT = 0.15;
        break;
      case 'slide':
        if (this.slideT <= 0 && this.slideMsgT <= 0) { this.float('BUZ KAYDIRAĞI!', 'big'); audio.whoosh?.(); this.slideMsgT = 6; this.kick += 2; this.surgeT = 0; }
        this.slideT = 0.2;
        if (Math.random() < 0.5) this.mistBurst(1, 0xcdeeff, 2.5, 0.7);
        break;
      case 'tunnel':
        if (e.enter && this.tunnelMsgT <= 0) { this.float('TÜNEL!', 'big'); this.tunnelMsgT = 5; }
        audio.whoosh?.(); this.kick += e.enter ? 3 : 1;
        break;
      case 'fx':
        if (e.value === 2 && e.kind === 'pensled') { this.addPenguin(); break; }
        if (e.value === 1) { if (e.kind === 'turret') audio.pop?.(); else if (e.kind === 'icegate') audio.bump?.(); else if (e.kind === 'pensled') audio.chime?.(); }
        break;
      case 'warn':
        if (e.kind === 'rumble') { audio.bump(0.5); this.trauma = Math.min(1, this.trauma + 0.12); break; }      // TAŞ KAPI: the door starts rolling
        if (!this.warned || this.warned !== e.kind + e.lane + Math.round(e.t * 10)) {
          this.warned = e.kind + e.lane + Math.round(e.t * 10);
          this.laneWarn(e);
          if (e.kind === 'oncoming') audio.ui('back');
          if (e.value) { this.trauma = Math.min(1, this.trauma + 0.15); }
          platform.haptic('light');
        }
        break;
      case 'wind':
        b.u += (e.du || 0) * this.stepDt;
        if (Math.random() < this.stepDt * 20) {
          const p = this.ctx.ball.group.position;
          this.ctx.fx.puff(p.x - (e.du || 0) * 4, p.y + 1 + Math.random() * 2, p.z, (e.du || 0) * 6, 0, 0, 0.4, 0.6, 0xffffff, 0.5);
        }
        break;
      case 'fog':
        this.fogTarget = Math.max(this.fogTarget, e.density || 0);
        break;
      case 'finish':
        this.finish();
        break;
      case 'near': {
        if ((e.toughness || 0) < 2) break;
        if (e.boulder && this.boss && this.chap && this.chap.def.duel) this.duelNearHit();
        this.nearChain = this.nearT > 0 ? this.nearChain + 1 : 1;
        if (this.nearChain > this.maxChain) this.maxChain = this.nearChain;
        this.nearT = 2.6;
        this.addFury(0.125);
        this.addFlow(3);
        this.addMom(0.1);
        const bonus = Math.round(80 * this.mult * (this.perk === 'yakin' ? 3 : 1) * (this.pulseT > 0 ? 2 : 1));
        this.score += bonus;
        if (this.perk === 'yakin') this.addFlow(2);
        const cm = this.chainBonus();
        if (this.stumbleT > 0) this.ctx.meta?.track?.('close_call', {});
        if (this.time - (this._nmAt ?? -9) >= 4) {              // a quiet extra, rate-limited (no flash, no centre text)
          this._nmAt = this.time;
          this.kick += 1;
        }
        this.punch = Math.min(1.5, this.punch + 0.3);
        this.kick += 1;
        this.mistBurst(6, 0xbfe6ff, 4, 0.9);
        if (audio.near) audio.near(0.6, e.side); else audio.whoosh();
        if (cm > 0) audio.star(Math.min(2, cm - 1));
        platform.haptic(cm > 1 ? 'select' : 'light');
        this.nearFx(bonus, cm, e.side || 1);
        this.ctx.meta?.track?.('near', {});
        break;
      }
      case 'over': {
        this.addFlow(1.5);
        const pts = 80 * this.mult;
        this.score += pts;
        this.fovPunch(1.5);
        this.skillTag('ÜSTÜNDEN!', '+' + Math.round(pts), 0, 3);
        break;
      }
      case 'push':
        b.u += (e.du || 0) * this.stepDt;
        break;
      case 'slowmo':
        if (this.slowUntil < e.s1) {
          this.slowUntil = e.s1;
          this.slowScale = 1;      // (the flight keeps the run's pace; a chapter-end flight gets no card: the next chapter's line says it)
        }
        break;
      case 'zip':
        if (!this.zip) {
          this.zip = { s1: e.s1, h: (e.h ?? 3.4) - this.b.r * 2.2 };
          this.lane = this.laneSnap(0);
          audio.whoosh();
          platform.haptic('medium');
          this.float('HALAT!', 'big');
          this.gap = Math.min(RCFG.yetiMax, this.gap + 6); // the Yeti can't follow on the rope
        }
        break;
      case 'loop':
        if (b.vs < (e.minSpeed || 0)) b.vs = e.minSpeed * 1.05; // the boost strips guarantee entry speed
        this.score += 150 * this.mult;
        if (this.mom >= 0.5 && !this.level) { this.score += 300 * this.mult; audio.chime?.(); }
        this.skillTag('DÖNGÜ!', '', 3, 11);      // (a call-out, not a float: it wins over a chapter banner and the BLAST it may light; first, so it holds the one centre slot)
        this.addMom(0.3);
        audio.whoosh?.(); platform.haptic('medium'); this.fovPunch(5); this.kick += 3;
        break;
      case 'grind':
        if (e.active && !this.grind) {
          this.grind = { s1: e.s1, u: e.u ?? b.u, h: e.h ?? 0.55 };
          audio.land(0.4);
          platform.haptic('medium');
          this.float('RAY!', 'big');
        } else if (!e.active || e.done) this.endGrind();
        break;
      case 'valley':
        if (e.ok && this.diveT > 0 && this.grounded) {
          this.dashT = Math.max(this.dashT, 0.9);
          this.score += 80 * this.mult;
          this.gap = Math.min(RCFG.yetiMax, this.gap + 2);
          this.float('SÜPER DALIŞ!', 'big');
          this.addFlow(4);
          platform.haptic('light');
        }
        break;
      case 'crack':
        audio.bump(0.15);
        break;
      case 'pickup':
        this.pickup(e);
        break;
      case 'pad':
        if (e.kind === 'awning') { this.awningBounce(e); break; }
        if (e.kind === 'boost') {
          this.dashT = Math.max(this.dashT, 1.6 * (e.power || 1));
          this.gap = Math.min(RCFG.yetiMax, this.gap + 4);
          this.kick += 5;
          this.addMom(e.onBeat ? 0.35 : 0.25);
          if (e.value) this.turboLink();
        } else { this.jump(RCFG.jumpPadV * (e.onBeat ? 1.15 : 1) * (e.power || 1), true); this.kick += 3; if (e.onBeat) this.addMom(0.1); if (e.value) this.turboLink(); }
        if (e.onBeat) {
          this.perfects++;
          this.addFlow(5);
          this.ctx.meta?.track?.('perfect', {});
          this.score += 150 * this.mult;
          music.perfect();
          this.float('PERFECT!', 'big');
          platform.haptic('success');
        }
        break;
      case 'smash':
        // Obstacles module decided it broke (older shape).
        this.score += 50 * this.mult;
        audio.crash(0.5);
        this.trauma = Math.min(1, this.trauma + 0.2);
        break;
      case 'melt':
        // Warm patches: they melt the ball faster (tiers per second). A soft drain, never a stumble.
        if (this.rocketT <= 0 && !this.buffs.has('donma')) this.drainSoft((e.rate || 0.2) * this.stepDt);
        break;
      case 'portal': {
        if (e.biome < 0) { this.score += 200 * this.mult; audio.milestone(2); this.gap = Math.min(RCFG.yetiMax, this.gap + 6); break; }       // chapter gate: no biome change
        const bi = biomeAt(b.s + 5);
        this.score += 200 * this.mult;
        music.setStyle(musicStyleAt(b.s + 5));
        music.stinger('portal');
        this.ctx.meta?.track?.('portal', { biome: bi.biome.id });
        audio.milestone(3);
        this.gap = Math.min(RCFG.yetiMax, this.gap + 8);
        break;
      }
      default:
        break;
    }
  }

  // Near miss: say it (streak xN, the payout, +0.5 on the multiplier when the chain crosses 3 / 5 / 8) and hit harder the longer
  // the chain and the hotter the combo. The tag shows on EVERY near miss (ui.float rations itself to about one a second).
  nearFx(bonus, cm, side = 1) {
    this.ctx.ball.emote('smug', 0.9, 3);
    const n = this.nearChain, hot = 1 + 0.5 * Math.min(1, this.cmbN / 30);
    const step = n === 3 || n === 5 || n === 8;
    this.fovPunch((1.8 + 0.8 * cm) * hot);
    this.kick += 0.4 * cm * hot;
    if (cm) this.mistBurst(2 + 2 * cm, cm > 1 ? 0xffe27a : 0xbfe6ff, 3 + cm, 0.8);
    this.skillTag(n > 1 ? `KIL PAYI x${n}` : 'KIL PAYI!', '+' + bonus + (step ? ' · ÇARPAN +0,5' : ''), cm, step ? 7 : 5);
    {      // a line of sparks torn off along the side the thing went past
      const f = _f2, p = this.ctx.ball.group.position, r = this.rShown, k = 3 + Math.min(4, n), v = 0.35 * this.b.vs;
      this.track.frame(this.b.s, f);
      for (let i = 0; i < k; i++) this.ctx.fx.puff(p.x + f.right.x * side * r * 1.15 + f.tan.x * (0.9 - 0.55 * i), p.y + r * (0.5 - 0.12 * i), p.z + f.right.z * side * r * 1.15 + f.tan.z * (0.9 - 0.55 * i), f.tan.x * v + f.right.x * side * 1.5, 0.6, f.tan.z * v + f.right.z * side * 1.5, 0.2 + 0.03 * n, 0.26, n >= 3 ? 0xffe27a : 0xffffff, 0.95, 1);
    }
    if (step) this.ctx.audio.chime?.();      // chain step 3 / 5 / 8
  }

  // Warm ground (volcano / desert): extra melt on top of hunger.
  drainSoft(x) {
    if (this.meltK <= 0 || this.invulnT > 0) return;
    this.grow -= x;
    if (this.grow < 0) {
      if (this.tier > 0) { this.tier--; this.grow += 1; this.onMeltDrop(); }
      else { this.grow = 0; if (this.state === 'play') this.die('melt'); }
    }
  }

  // Lane warning above the threatened lane (projected at a capped distance so the icons stay legible).
  laneWarn(e) {
    const ui = this.ctx.ui;
    if (!ui.laneWarn || this.setPiece) return;
    const b = this.b, pw = this.track.pieceAt(b.s + 45);
    if (pw && (pw.loop || pw.kind === 'corkscrew') || this.track.pieceAt(b.s)?.loop) return;     // (a warning lives 1.1 s: none may sit on the ball in a ring / corkscrew)
    const d = Math.min(18, b.vs * (e.t || 1));
    this.track.toWorld(b.s + d, (LANES[e.lane] ?? 0), 1.2, _v2);
    _v2.project(this.ctx.camera);
    if (_v2.z > 1) { ui.laneWarn(e.lane, e.kind); return; }
    ui.laneWarn(e.lane, e.kind, (_v2.x * 0.5 + 0.5) * window.innerWidth, (-_v2.y * 0.5 + 0.5) * window.innerHeight);
  }

  // Pickups. Everything is credited silently — the result screen is where rewards show up.
  pickup(e) {
    if (!e.miss && !(this.tipCd > 0)) this.tipFor({ type: e.kind });
    const b = this.b;
    const { audio, platform, ui } = this.ctx;
    const gold = this.buffs.has('altin');
    if (GLOW_KINDS.has(e.kind) && !e.miss) this.pickPulse(e.kind);
    switch (e.kind) {
      case 'note': case 'burrow': case 'visit': this.worldPickup(e); break;
      case 'aurora': {
        if (this.auroraId !== e.grp) { this.auroraId = e.grp; this.auroraN = 0; }
        if (e.miss || this.auroraN + 1 !== e.value) break;
        this.auroraN++;
        this.score += 60 * this.auroraN * this.mult;
        audio.star(this.auroraN - 1);
        this.burst(12, 0x33ffcb, 4);
        if (this.auroraN === 3) {
          this.auroraWins++;
          this.magnetT = Math.max(0, this.magnetT) + 5;
          this.coins += 15;
          platform.haptic('success');
          this.queueBanner(t('KUTUP AKIMI! +15 ❄ · 5 sn Mıknatıs'), 4);
        } else {
          platform.haptic('light');
          this.skillTag(t('KUTUP AKIMI') + ' ' + this.auroraN + '/3', t('3 halka → Mıknatıs'), 2, 5);
        }
        break;
      }
      case 'ring': {
        if (e.miss) { this.ringChain = 0; break; }
        this.ringChain = e.value > 1 ? (this.ringChain || 0) + 1 : 1;
        const n = this.ringChain;
        this.score += 100 * n * this.mult;
        this.addFlow(1 + 0.25 * n);
        audio.star(Math.min(2, n - 1));
        this.float(`HALKA x${n}!`, n >= 4 ? 'big' : '');
        if (n >= 2 && n < 4) this.skillTag(`HALKA x${n}!`, '+' + Math.round(100 * n * this.mult), n - 1, 3);     // (x4 and up use the centre float)
        this.kick += 1.5; this.burst?.(10, 0xffd24a, 3);
        break;
      }
      case 'gate':
        if (e.grp) {
          if (e.miss) { if (this.slalom && this.slalom.grp === e.grp) this.slalom = null; break; }
          if (!this.slalom || this.slalom.grp !== e.grp) this.slalom = { grp: e.grp, n: 0 };
          if (e.idx !== this.slalom.n + 1) { this.slalom = null; break; }      // (skipped one: the bonus is over)
          this.slalom.n = e.idx;
          this.score += 80 * e.idx * this.mult;
          audio.star(Math.min(2, e.idx - 1));
          this.float(`KAPI ${e.idx}/${e.n}`, '');
          if (e.idx >= e.n) {
            this.slalom = null;
            this.float('MÜKEMMEL SLALOM!', 'big');
            this.score += 500 * this.mult;
            this.addFlow(5);
            this.dashT = Math.max(this.dashT, 1.8);
            this.gap = Math.min(RCFG.yetiMax, this.gap + 5);
            this.kick += 5; platform.haptic('success');
          }
          break;
        }
        this.gateChain = e.value || 1;
        this.score += 50 * this.gateChain * this.mult;
        audio.star(Math.min(2, this.gateChain - 1));
        this.float(`KAPI x${this.gateChain}`, '');
        break;
      case 'flake':
        if (this.level && !e.burst && e.s >= RUN_START && e.s <= this.level.length) this.levelFlakes++;
        this.addFlakes(e.value || 1);
        if (e.burst) { this.burstGot++; audio.star?.(Math.min(2, this.burstGot >> 2)); }
        this.score += 10 * this.mult * (gold ? 2 : 1);
        if (audio.flake) audio.flake(); else music.note();
        platform.haptic('select');
        if (e.s !== undefined && e.s !== 0) {
          this.track.toWorld(e.s, e.u, e.h, _v);
          this.ctx.fx.burst(_v.x, _v.y, -_v.z, 3, 0xffe9a0, 2.5, 0.07, 1.5);
        }
        break;
      case 'snow': {
        this.snowChain = this.time - this.snowT < 1.5 ? this.snowChain + 1 : 0;
        this.snowT = this.time;
        this.addSnow((1 / RCFG.pilesPerTier[Math.min(3, this.tier)]) * (this.buffs.has('kar') ? 2 : 1) * (1 + 0.06 * Math.min(5, this.perm.size || 0)));
        audio.pop(0.4, Math.min(8, this.snowChain + 3));
        this.squash = -0.24; this.sqV = 0;      // (a swell: you got bigger)
        this.burst(8, 0xffffff, 2);
       
        if ((this.snowChain + 1) % 5 === 0) this.skillTag(`KAR SERİSİ x${this.snowChain + 1}`, '', Math.min(3, (this.snowChain + 1) / 5), 3);     // every 5th pile in a row
        break;
      }
      case 'star':
        this.score += 500;
        audio.milestone(2);
        break;
      case 'x2':
        this.x2T = this.dur('x2'); this.x2Up = Math.max(0, this.x2T - RCFG.dur.x2);      // (the seconds an upgrade added are the tail of the timer: see _mult0)
        audio.milestone(3);
        this.float('ÇARPAN +3!', 'big');
        this.powerups = (this.powerups || 0) + 1; this.ctx.meta?.track?.('powerup', { kind: 'x2' });
        break;
      case 'superjump':
        this.superT = this.dur('superjump');
        audio.milestone(3);
        this.float('SÜPER ZIPLAMA!', 'big');
        this.powerups = (this.powerups || 0) + 1; this.ctx.meta?.track?.('powerup', { kind: 'superjump' });
        break;
      case 'pen': this.addPenguin(); break;      // SÜRÜ SEFERİ chick
      case 'bread':
        if (this.bread) { this.score += 300 * this.mult; ui.toastSoft?.('🥐 Çörek dolu'); }
        else { this.bread = 1; this.breadChip(); this.float('🥐 SICAK ÇÖREK', 'big'); }
        audio.star(2); platform.haptic('success');
        break;
      case 'bait':
        if (this.bait >= 2) { this.score += 300 * this.mult; ui.toastSoft?.('🐟 Yem dolu (2/2)'); }
        else { this.bait++; this.baitChip(); ui.toastSoft?.('🐟 BALIK YEMİ!'); }
        audio.star(2); platform.haptic('success');
        break;
      case 'gem':
      case 'crystal':
        this.crystals++;              // the revive currency, credited the moment you grab it (a soft toast, no popup)
        this.ctx.meta?.addCrystals?.(1);
        audio.star(2);
        platform.haptic('success');
        ui.toastSoft?.('💎 +1');
        break;
      case 'box':
        this.boxes++;                 // credited when the run is recorded; no popup
        audio.star(1);
        platform.haptic('success');
        break;
      case 'plowdodge':
        this.score += 500 * this.mult; this.addFlakes(25);
        this.float('KAR SAVAŞI! +500', 'big'); audio.milestone?.(3);
        break;
      case 'dletter': {      // the daily word: the next letter in order
        const res = this.ctx.meta?.collectLetter?.();
        audio.milestone(4); platform.haptic('success');
        if (res) { const w = getLang() === 'en' ? res.wordEn : res.word; this.float(w.slice(0, res.count).split('').join(' ') + ' _'.repeat(w.length - res.count), 'big'); this.score += 100 * this.mult; }
        this._huntSync(res ? res.index : -1);
        break;
      }
      case 'mbox': {      // mystery box: a small random prize, paid now, revealed on the result screen
        const r = mboxRoll(Math.random());
        if (r.k === 'coins') this.addFlakes(r.v); else if (r.k === 'score') this.score += r.v; else if (r.k === 'gem') { this.crystals++; this.ctx.meta?.addCrystals?.(r.v); } else this.ctx.meta?.addBoxes?.(r.v);
        this.mystery.push(r);
        audio.milestone(3); platform.haptic('success'); this.float('🎁 ?', 'big');
        break;
      }
      case 'letter': {
        if (this.yetiN < 4 && e.letter === 'YETİ'[this.yetiN]) {
          this.yetiN++;
          audio.milestone(4); platform.haptic('success');
          const got = 'YETİ'.slice(0, this.yetiN).split('').join(' ') + ' _'.repeat(4 - this.yetiN);   // Y _ _ _: the word hunt reads as a word, not a lone letter
          if (this.yetiN < 4) { this.float(got, 'big'); this.obstacles.setYetiLetter?.('YETİ'[this.yetiN]); }
          else {
            this.obstacles.setYetiLetter?.(null);
            this.addFlakes(500 * this.mult); this.score += 2000 * this.mult; this.dblT = 15;
            ui.buffAdd?.('yeti', '❄️', 'ÇİFT SKOR', 15);
            this.float('YETİ TAMAM!', 'big');
          }
          break;
        }
        this.ctx.meta?.collectLetter?.();
        audio.milestone(4);
        platform.haptic('success');
        this.obstacles.setNextLetter?.(this.ctx.meta?.letterHunt?.()?.nextLetter ?? null);
        break;
      }
      case 'scarf':
        this.seasonTokens = (this.seasonTokens || 0) + 1;
        this.ctx.meta?.track?.('season_token', { n: 1 });
        this.score += 50 * this.mult; audio.star(3); platform.haptic('light'); this.scarfChip(true);
        break;
      case 'timewarp':
        this.warpT = 3.5;
        audio.milestone(3);
        this.float('ZAMAN BÜKÜCÜ!', 'big');
        this.powerups = (this.powerups || 0) + 1; this.ctx.meta?.track?.('powerup', { kind: 'timewarp' });
        break;
      case 'ghost':
        this.ghostT = 5;
        this.setGhost(true);
        audio.milestone(3);
        this.float('HAYALET!', 'big');
        this.powerups = (this.powerups || 0) + 1; this.ctx.meta?.track?.('powerup', { kind: 'ghost' });
        break;
      case 'risk':
        this.riskT = 10;
        audio.milestone(5);
        this.float('RİSK MODU!', 'big');
        this.powerups = (this.powerups || 0) + 1; this.ctx.meta?.track?.('powerup', { kind: 'risk' });
        break;
      case 'clone':
        this.startClone(12);
        this.powerups = (this.powerups || 0) + 1; this.ctx.meta?.track?.('powerup', { kind: 'clone' });
        break;
      case 'helmet':
        this.powerups = (this.powerups || 0) + 1; this.ctx.meta?.track?.('powerup', { kind: 'helmet' });
        if (this.helmet || this.sledT > 0) { this.coins += 50; this.float('+50 ❄️', ''); }   // already protected: a coin bonus instead
        else {
          this.helmet = true;
          this.helmetT = RCFG.helmetT;
          audio.milestone(3);
          platform.haptic('success');
          this.float('KASK!', 'big');
        }
        break;
      case 'magnet':
        this.magnetT = this.dur('magnet') * (this.abil === 'kofte' ? 1.3 + 0.1 * this.cs : 1);
        this.powerups = (this.powerups || 0) + 1; this.ctx.meta?.track?.('powerup', { kind: 'magnet' });
        audio.milestone(3);
        this.float('MIKNATIS!', 'big');
        break;
      case 'cannon':
        this.cannonN = 5; this.cannonT = 25; this.cannonCd = 0.5;
        this.powerups = (this.powerups || 0) + 1; this.ctx.meta?.track?.('powerup', { kind: 'cannon' });
        audio.milestone(3); platform.haptic('success');
        this.float('KAR KANONU!', 'big'); this.cannonChip();
        break;
      case 'board':
        this.rocketT = e.dur || 8; this.boardOn = true;
        this.powerups = (this.powerups || 0) + 1; this.ctx.meta?.track?.('powerup', { kind: 'board' });
        this.obstacles.spawnSkyCoins?.(b.s + 14, b.s + 14 + this.rocketT * b.vs, 5, Math.round(3.5 * this.rocketT));      // a sine lane of 28 flakes (3.5 a second) along the flight
        this.stumbleT = 0; this.gap = Math.max(this.gap, RCFG.yetiMax - 4);
        audio.whoosh(); platform.haptic('success'); this.addMom(0.1); this.fovPunch(4);
        this.float('HOVERBOARD!', 'big'); this.firstTag(64, 'HAVALAN!', 2);
        break;
      case 'rocket':
        this.surgeT = 0; this.rocketT = this.dur('rocket');
        this.powerups = (this.powerups || 0) + 1; this.ctx.meta?.track?.('powerup', { kind: 'rocket' });
        // Sky lane of snowflakes for the flight (if the obstacles module supports it).
        this.obstacles.spawnSkyCoins?.(b.s + 12, b.s + 12 + this.rocketT * b.vs * 1.2);
        this.stumbleT = 0;                    // flying: the Yeti loses you
        this.gap = Math.max(this.gap, RCFG.yetiMax - 4);
        audio.whoosh();
        platform.haptic('success');
        this.float('ROKET!', 'big');
        break;
      default:
        break;
    }
  }

  // Flakes (coins). The gold card doubles them; permanent upgrades add a little. Whole coins only.
  addFlakes(v) {
    this.coinsF += v * this.mutCoin * this.payK * (this.abil === 'cini' ? 1.1 + 0.03 * this.cs : 1) * (this.buffs.has('altin') ? 2 : 1) * (this.perk === 'altinkar' ? 1.25 : 1) * (this.perk === 'miknatis' && this.buffs.has('altin') ? 2 : 1) * (1 + 0.08 * Math.min(5, this.perm.coin || 0));
    const whole = Math.floor(this.coinsF);
    this.coins += whole;
    this.coinsF -= whole;
  }

  // Little critters (Mario goombas): land on one from above and it pops and you bounce, chaining combos; touch one head-on
  // or from the side and you stumble (never lethal). B decides `stomp` (ball moving down, ball bottom above 45% of its height).
  critter(e) {
    const b = this.b;
    const { audio, platform, ui } = this.ctx;
    const obs = this.obstacles;
    if (this.crowd) {      // KALABALIK TOPU (Katamari): in a crowd chapter every critter touched sticks to the ball (12 of them = a size step), no stomp, no stumble
      obs.killCritter?.(e.id);
      if (e.kind === 'penguin') this.addPenguin?.();
      this.swallowN = (this.swallowN || 0) + 1;
      if (this.tier < 4) this.addSnow(1 / 12);
      this.score += 30 * this.mult; this.addFlow(0.3); this.addMom(0.02); this.squash = Math.max(this.squash, 0.2);
      this.burst(4, 0xffc0e0, 3); audio.star?.(Math.min(2, this.swallowN % 12 >> 2)); platform.haptic('light');
      this.firstTag(512, 'YAPIŞTI!', 2);
      return;
    }
    if (e.stomp) {
      obs.killCritter?.(e.id);
      if (e.kind === 'penguin') this.addPenguin();
      if (e.kind === 'altin') {      // the rare guest pays
        const pts = Math.round(500 * this.mult);
        this.score += pts; this.coins += 15; this.skillTag('ALTIN!', '+' + pts, 3, 8); this.mistBurst(14, 0xffd24a, 6, 1.3); audio.milestone?.(3);
      }
      this.stompN += this.abil === 'kirpi' ? 2 : 1;
      if (this.stompN >= 2) this.addFury(0.06);
      this.stompTotal++;
      this.groundT = 0;
      this.grounded = false;
      this.holeAir = false;
      this.coyoteT = 0;
      this.duckT = 0;
      const dive = this.diveAir && !this.level;       // a DIVE-stomp (down-swipe in the air): bounces higher each time in a row
      if (dive) { this.diveN = Math.min(6, this.diveN + 1); this.diveAir = false; this.duckOnLand = false; }
      b.vh = (dive ? Math.min(16.4, 12 + 0.8 * (this.diveN - 1)) : RCFG.stompV) + (this.jumpBufT > 0 ? 3 : 0) + (this.abil === 'kirpi' ? 2 + 0.4 * this.cs : 0);      // a jump pressed just before = a higher bounce (Mario)
      this.jumpBufT = 0;
      const n = this.stompN;
      this.addFlakes(n);
      this.score += 100 * n * this.mult + (dive ? 50 * this.diveN * this.mult : 0);
      this.addFlow(2);
      this.addMom(dive ? 0.12 : 0.08);
      this.kick += 1.5;
      this.squash = -0.2; this.sqV = 0;
      this.trauma = Math.min(1, this.trauma + 0.1);
      if (audio.stomp) audio.stomp(Math.min(6, n - 1 + (dive ? this.diveN : 0))); else audio.pop(0.6, Math.min(8, n + 2));
      if (dive) { this.mistBurst(10, 0xffffff, 5, 1.2); this.fovPunch(2 + Math.min(4, this.diveN)); if (this.diveN >= 2) this.skillTag('ÇAK x' + this.diveN, '', Math.min(3, this.diveN - 1), 5); else this.firstTag(4, 'ÇAK!', 2); }
      platform.haptic('light');
      ui.stompCombo?.(n);              // (the HUD counts the 'stomp' mission event itself; endless_end carries the run total)
      this.stompFx(n);
      this.mistBurst(5, 0xffffff, 2.5, 0.8);
      this.fovPunch(2 + Math.min(4, n));        // a longer stomp chain hits harder
      if (n >= 3 && n % 2 === 1) this.float(`EZDİN x${n}!`, 'big');
      return;
    }
    obs.killCritter?.(e.id);
    this.burst(8, 0xffffff, 3);
    if (this.rocketT > 0 || this.buffs.has('dev') || this.blastT > 0) {
      // flying / giant / BLAST: you just plough through it
      this.score += 50 * this.mult;
      audio.crash(0.3);
      return;
    }
    this.critterHit();
  }

  // A critter bump: one size down, the Yeti closes in for the stumble window, 1 s of invulnerability. It never kills by
  // itself (no Yeti catch, no burst): at the smallest size it just eats most of what is left of the meter.
  critterHit() {
    if (this.invulnT > 0 || this.ghostT > 0) return;
    const b = this.b;
    const { audio, platform, ui } = this.ctx;
    const ce = this._ce || (this._ce = { s: 0, u: 0, h: 0.4, color: 0xffffff, toughness: 1, headOn: true });
    ce.s = b.s; ce.u = b.u; ce.h = 0.4;
    if (this.absorbShield(ce)) return;
    this.crashes++;
    this.ctx.ball.emote('hurt', 1, 4);
    this.flow = 0;
    this.flowLvl = 0;
    this.breakCombo();
    this.layersLost++;
    this.ctx.meta?.track?.('crash', {});
    if (this.tier > 0) { this.tier--; this.grow = Math.min(this.grow, 0.5); }
    else this.grow = Math.max(0.05, this.grow - 0.4);
    this.syncRadius();
    b.vs *= RCFG.critterSlow;
    this.nearChain = 0;
    this.invulnT = RCFG.invulnAfterCrash;
    this.openStumble();
    this.burst(12, 0xffffff, 5);
    this.mistBurst(5, 0xffffff, 3.2, 1.2);   // (a smaller cloud: the ball stays readable through a stumble)
    this.hitStop = Math.max(this.hitStop, 0.06);
    this.trauma = Math.min(1, this.trauma + 0.45);
    this.kick += 1;
    ui.flash?.('hit');
    audio.crash(0.3);
    audio.bump(0.6);
    platform.haptic('heavy');
    this.float('TÖKEZLEDİN!', 'bad');
  }

  // Magnet: pull nearby flakes in by widening the pickup radius for flakes only.
  magnetRadius() { const r = this.mutMag ? 4.5 : this.magnetT > 0 || this.buffs.has('miknatis') ? 4.5 : this.perk === 'miknatis' ? 3.2 : 0; return r > 0 ? r + this.upMag : 0; }

  finish() {
    if (this.state !== 'play') return;
    this.ride.abort();
    this.state = 'finished';
    this.ctx.ball.emote('victory', 6, 6);
    this.finishT = 0;
    this.ctx.ui.turnCue?.(0, 0);
    this.topMsg('BİTİŞ!', 'big');
    this.ctx.ui.flash?.('gold');
    this.ctx.audio.win();
    this.ctx.platform.haptic('success');
    this.ctx.menus?.confetti?.(80);
    if (this.level?.boss) this.bossWin();
    this.ctx.audio.setRoll(0, 0);
    music.duck(true);
    this.onFinish?.(this.levelStats());
    this.coinsBanked = this.coins;      // the campaign's finish handler credits the coins itself
  }

  levelStats() {
    const len = this.level ? this.level.length : this.b.s;
    return {
      finished: this.state === 'finished',
      distance: Math.round(this.b.s), score: Math.round(this.score), coins: this.coins,
      flakes: this.levelFlakes, flakesPct: clamp(this.levelFlakes / Math.max(1, this.levelSupply), 0, 1),
      crashes: this.crashes, layersLost: this.layersLost, maxTier: this.maxTier,
      minYetiGap: Number.isFinite(this.minGap) ? this.minGap : RCFG.yetiMax, perfects: this.perfects, powerups: this.powerups, time: this.time, seasonTokens: this.seasonTokens || 0,
      turns: this.turns, stumbles: this.stumbles, stomps: this.stompTotal, killKind: this.killKind,
      progress: clamp(this.b.s / len, 0, 1),     // how far the run got (0..1)
      failText: this.state === 'finished' ? '' : t('az kaldı: %' + Math.round(clamp(this.b.s / len, 0, 1) * 100)),     // "az kaldı: %87"
      ...this.lb?.stats(),
    };
  }

  // ---------- death / result / revive ----------
  die(cause) {
    if (this._baitEl) this._baitEl.style.display = 'none';
    if (this._scarfEl) this._scarfEl.style.display = 'none';
    if (this.state !== 'play') return;
    this.iglooDue();      // (an igloo crossed this frame banks the herd before the Yeti takes it)
    this.ride.abort(); this.finger(null); this.lb?.hide(true);
    this.saveGhost();
    this.endBoss(false);
    const { ui, audio, platform } = this.ctx;
    this.zip = null;
    this.grind = null;
    this.wallRun = null;
    this.bannerQ.length = 0;
    this.later.length = 0;
    this.juncSlow = false;
    this.jnOpen = false;
    this.jumpBufT = 0;
    ui.turnCue?.(0, 0);
    ui.hint?.(false);
    ui.stompCombo?.(0);
    this._fkCards(null); this._fkOpen = false;      // (a revive opens them again)
    this.state = 'dying';
    this.deadS = this.b.s;
    this.cause = cause;
    if (cause !== 'smash' && cause !== 'wall' && cause !== 'explode') this.killKind = null;       // (killKind only names what a head-on hit / the barrier / the burst was)
    this.deadT = 0;
    this.deathZoom = 0;
    this._dieAt = typeof performance !== 'undefined' ? performance.now() : 0;      // a tap after this skips the wait (see updateDying)
   
    this.flowStateEnd();
    ui._annReset?.();            // clear the announcement lanes: the death card must never be dropped behind a "TÖKEZLEDİN!"
    this.deathCard();
    if (this.penOn && this.penN) { const n = this.penN; this.penLost += n; this.penN = 0; this.penWild = 0; ui.float?.('🐧 ' + n + " penguen Yeti'de kaldı", window.innerWidth * 0.5, window.innerHeight * 0.38, 'bad'); }      // (a revive continues without them)
    music.stinger('death');
    music.duck(true);
    audio.setRoll(0, 0);
    audio.lose();
    platform.haptic('warning');
    this.trauma = Math.min(1, this.trauma + 0.5);
    if (this.recFlag) this.recFlag.visible = false;      // (the death camera cut the REKOR flag to a sliver at the screen edge)
    this.deathFx();
  }

  // the equipped DEATH effect: a colourful pop (the ball vanishes at once) or an orbit of stars; the plain death stays untouched
  deathFx() {
    const D = this.cosDeath;
    if (!D || D.t === 'none') return;
    this._dxStars = D.t === 'stars' ? D.cols : null;
    if (D.t === 'smoke') { this.mistBurst(14, D.cols[0], 3, 1.6); this.mistBurst(8, D.cols[1], 2, 1.2); return; }
    if (D.t === 'pop') {
      for (const c of D.cols) this.burst(Math.ceil((D.big ? 12 : 8) / D.cols.length) + 1, c, D.big ? 8 : 6);
      for (const c of D.cols) this.mistBurst(3, c, D.up ? 3 : 5, 1.3);      // big coloured puffs: the chunk bursts alone read tiny from the death camera
      this.mistBurst(D.big ? 10 : 6, 0xffffff, D.up ? 2 : 4, 1);
      this.ctx.audio.pop?.(0.8, 6);
      if (D.hide) this._dxHide = true;
    }
  }

  // Death read-out: cause icon + text + big distance, through the shared announcement scheduler.
  deathCard() {
    const ICON = { wall: '🧱', fall: '🕳️', melt: '💧', yeti: '👹', smash: '💥', explode: '💣' };
    const TXT = { wall: 'DUVARA ÇARPTIN', fall: 'DÜŞTÜN', melt: 'ERİDİN', yeti: 'YETİ YAKALADI', smash: 'ÇARPTIN', explode: 'PATLADIN' };
    const d = Math.round(this.b.s);
    const kn = this.killKind && (this.cause === 'smash' || this.cause === 'explode') ? KILL_NAME[this.killKind] : null;      // "ÇARPTIN (KAYA)": WHAT got you
    this.ctx.ui.float?.((ICON[this.cause] || '💀') + ' ' + (TXT[this.cause] || 'BİTTİ') + (kn ? ' (' + kn + ')' : '') + ' · ' + NUM(d) + ' m', window.innerWidth * 0.5, window.innerHeight * 0.3, 'bad');
  }

  updateDying(dt, rdt) {
    const b = this.b;
    this.deadT += rdt;
    // Retry should be fast: a tap skips the rest of the death scene. Only a touch that STARTS 0.35 s or more
    // after the hit counts, so the frantic swipes right at the crash can't skip what killed you.
    const inp = this.ctx.input;
    if (this.deadT > 0.35 && inp && inp.swipe && inp.swipe.t > this._dieAt + 350) { this.finishOver(); return; }
    if (this.deadT < 0.6) this.deathZoom = Math.min(1, this.deadT / 0.4);
    if (this._dxHide && this.deadT > 0.04) this.ctx.ball.group.visible = false;
    if (this._dxStars && this.deadT < 1) {      // three stars circle the dazed ball
      const p = this.ctx.ball.group.position, c = this._dxStars;
      for (let i = 0; i < 3; i++) { const a = this.deadT * 7 + i * 2.094; this.ctx.fx.puff(p.x + Math.cos(a) * this.rShown * 1.3, p.y + this.rShown * 1.1, p.z + Math.sin(a) * this.rShown * 1.3, 0, 0.2, 0, 0.5, 0.25, c[i % c.length], 0.95); }
    }
    let T = 0.5;            // death -> result in half a second, a tap after 0.35 s cuts it shorter
    if (this.cause === 'fall') {
      b.vh -= RCFG.gravity * dt;
      b.h = Math.max(-70, b.h + b.vh * dt);
      b.s += b.vs * 0.5 * dt;
      T = 0.65;
    } else if (this.cause === 'yeti') {
      // The Yeti catches up and scoops the ball.
      this.gap = Math.max(-1, this.gap - 25 * dt);
      b.vs *= Math.exp(-3 * dt);
      b.s += b.vs * dt;
      if (this.deadT > 0.5) this.ctx.ball.group.visible = false;
    } else if (this.cause === 'melt') {
      // The ball melts away: it shrinks to nothing in a cloud of blue-white drops.
      b.vs *= Math.exp(-1.5 * dt);
      b.s += b.vs * dt;
      b.r = Math.max(0.04, b.r - rdt);
      if (Math.random() < rdt * 40) this.mistBurst(1, 0xaed8ff, 1.5, 0.6);
      if (this.deadT > 0.55) this.ctx.ball.group.visible = false;
      T = 0.6;
    } else {
      b.vs *= Math.exp(-4 * dt);
    }
    if (this.deadT > T && this.state === 'dying') this.finishOver();
  }

  bankCoins() {
    const d = this.coins - this.coinsBanked;
    if (d > 0) this.ctx.save.addCoins(d);
    this.coinsBanked = this.coins;
  }

  // The run is over for good: record it (top list, daily best, missions) exactly once.
  recordRun() {
    if (this.recorded) return this.recInfo || { rank: 0, dailyBest: false, weeklyBest: false, prog: null };
    this.recorded = true;
    if (!this.level) this.ctx.meta?.track?.('season_run_end', { total: this.seasonTokens || 0, n: this.seasonTokens || 0 });
    const { save } = this.ctx;
    const meta = this.ctx.meta;
    const score = Math.round(this.score), dist = Math.round(this.b.s);
    const bestBefore = save.runnerBest?.() ?? 0;
    const rank = save.recordRunner?.(score, dist) || 0;
    const dailyBest = !!save.recordDailyRunner?.(score);
    if (this.daily) this.dailyRec = storeDaily(this.daily, dist, score);
    const weeklyBest = this.week ? !!save.recordWeeklyRunner?.(this.week.key, score) : false;
    let prog = null;
    try {
      prog = settleRun(save, meta, this.goalRun(score, dist, bestBefore));
      if (prog && this.rvSettle) { prog.settle = this.rvSettle; }
    } catch (e) { prog = null; }
    meta?.track?.('endless_end', {
      medal: prog ? prog.medal : 0, recStreak: prog && prog.streak ? prog.streak.n : 0,
      distance: dist, score, coins: this.coins, crashes: this.crashes, cause: this.cause, killKind: this.killKind,
      maxTier: this.maxTier, seasonTokens: this.seasonTokens || 0, jumps: this.jumps, smashes: this.smashes, turns: this.turns, stumbles: this.stumbles, stomps: this.stompTotal,
      chapters: this.chapDone, cleanChapters: this.chapClean, chapterXp: this.chapXp, bestChapter: this.bestChapter,
    });
    if (this.boxes) meta?.addBoxes?.(this.boxes);      // credited silently
    this.recInfo = { rank, dailyBest, weeklyBest, prog };
    return this.recInfo;
  }

  // Leaving the run (retry, menu, quit): bank the coins, and record it if it had really ended. Idempotent.
  closeOut() {
    if (this.closed) return;
    this.closed = true; ppView.on = false;
    this.bankCoins();
    if (this.level || this.duel || this.recorded) return;
    // a finished run, or one the player walked away from after real progress (quit / restart from the pause menu keeps the record)
    if (this.state === 'over' || this.state === 'dying' || (this.state === 'play' && this.b.s > 100)) this.recordRun();
  }

  finalizeRun() { this.closeOut(); }

  finishOver() {
    this.state = 'over';
    this.ctx.ball.emote('defeated', 6, 6);
    const meta = this.ctx.meta;
    this.bankCoins();
    if (this.duel) return;      // src/duel shows its own result card: no revive, no record
    if (this.level) {
      meta?.track?.('endless_end', { distance: Math.round(this.b.s), score: Math.round(this.score), coins: this.coins, crashes: this.crashes, cause: this.cause, maxTier: this.maxTier, campaign: true, turns: this.turns, stumbles: this.stumbles });
      this.onFail?.(this.cause, this.levelStats());
      return;
    }
    this.reviveCost = meta?.reviveCost?.(this.revives) ?? 0;
    let canRevive = meta ? (meta.crystals ?? 0) >= this.reviveCost : !this.revived;
    this.coinRev = false;
    const first = (this.ctx.save.runsTotal?.() ?? this.depth) === 0;
    if (!first && !canRevive && !this.revived && !this.coinUsed && (this.ctx.save.coins || 0) >= 50) canRevive = this.coinRev = true;
    this.showResult(canRevive);
  }

  // what the goal layer needs to know about this run
  goalRun(score, dist, bestBefore) {
    return { score, dist, bestBefore, wk: this.ctx.save.runnerRv ? weekKey() : '', daily: !!this.daily, hop: this.maxChain, stomp: this.stompTotal, spd: Math.round(this.maxVs * 10) / 10, blast: Math.round(this.maxBlast * 10) / 10, chap: this.runChap, pen: this.penRun || 0, penT: this.penOn ? this.penTarget : 0 };
  }

  // The result screen. While a revive is possible the run is NOT recorded yet (a revive continues the same run).
  showResult(canRevive) {
    const { save, ui } = this.ctx;
    const meta = this.ctx.meta;
    const b = this.b;
    const bestBefore = save.runnerBest?.() ?? 0, bestDistBefore = save.runnerBestDist?.() ?? 0;
    const dist = Math.round(b.s), score = Math.round(this.score);
    let rank = 0, dailyBest = false, weeklyBest = false, prog = null;
    if (!canRevive) { const info = this.recordRun(); prog = info.prog || null; rank = info.rank; dailyBest = info.dailyBest; weeklyBest = !!info.weeklyBest; }
    else { rank = save.previewRunnerRank?.(dist) ?? 0; try { prog = settleRun(save, meta, this.goalRun(score, dist, bestBefore), true); } catch (e) { prog = null; } }
    const isBestDist = dist >= 50 && dist > bestDistBefore;
    // score read-out: one big number (score), how far from the best (deltaBest, signed) and one next goal (text is ready to show)
    const ng = nextGoal(score, bestBefore);
    const mrep = meta?.missionsReport?.(), mrows = mrep ? mrep.rows : (meta?.missions?.() ?? []), mrow = pickMission(mrows), dk = deathGoalKind(ng, score, bestBefore, mrow);
    if (!canRevive && isScoreRecord(score, bestBefore, dist)) music.stinger('record');
    const nearest = this.nearestMiss(score, dist, bestBefore, mrow, prog);
    const dt = ui.runnerDeathText ? ui.runnerDeathText(this.cause, this.killKind) : null;
    ui.showRunnerResult({
      cause: this.cause,
      killKind: this.killKind,
      title: (dt && dt.title) || DEATH_TEXT[this.cause] || 'BİTTİ!',
      tip: dt ? dt.tip : '',
      dailyBest,
      mutator: this.mut ? { name: this.mut.name, icon: this.mut.icon, score: this.mut.score } : null,
      weeklyBest,
      weeklyRecord: this.week ? (save.weeklyRunnerBest?.(this.week.key) ?? 0) : 0,
      daily: this.daily ? { num: this.daily.num, best: (this.dailyRec || { dist }).dist } : null,
      perk: this.perk ? RUN_PERK_BY_ID[this.perk] : null,
      synergies: this.synHit.length ? this.synHit.slice() : null,
      destruction: DESTRUCTION[this.destTier].name,
      tons: Math.round(this.destTons),
      rank,
      prog,
      toRecord: Math.max(0, Math.round(bestDistBefore - dist)),   // (old, metres: kept for old readers)
      toRecordScore: Math.max(0, bestBefore - score),
      isRecord: isScoreRecord(score, bestBefore, dist),
      deltaBest: isScoreRecord(score, bestBefore, dist) ? score - bestBefore : 0,
      nearest,
      route: this.route.map((x) => x.icon),
      nextGoal: ng,
      nextGoalKind: dk,
      nextGoalText: dk === 'mission' ? missionResultText(mrow, t) : t(ng.k === 'rec' ? 'EN İYİYE ' + NUM(ng.val) + ' PUAN' : 'SIRADAKİ: ' + NUM(ng.val) + ' PUAN'),
      missions: mrows,
      layer: this.layer + 1,
      boxes: this.boxes,
      mystery: this.mystery.slice(),
      auroraWins: this.auroraWins,
      seasonTokens: this.seasonTokens || 0,
      reviveCost: this.reviveCost,
      coinRevive: this.coinRev ? 50 : 0,
      crystals: meta?.crystals ?? 0,
      distance: dist,
      score,
      coins: this.coins,
      best: Math.max(bestBefore, score),
      bestScore: Math.max(bestBefore, score),
      bestDist: Math.max(bestDistBefore, dist),
      isBest: isScoreRecord(score, bestBefore, dist),
      isBestDist,
      canRevive,
      onRevive: () => this.revive(),
    });
  }

  /** what this run nearly reached: { kind, text, missing, frac } (goals.js pickMiss), the result card's one big line */
  nearestMiss(score, dist, best, mrow, prog) {
    const H = this._hunt, c = [], sc = Math.max(score, best);
    if (best >= 100 && score < best && score > 0) { const m = Math.max(1, Math.ceil((best - score) * dist / score)); c.push({ kind: 'rec', missing: m, frac: score / best, text: t(`Rekora ${NUM(m)} m kaldı`) }); }
    const rv = prog && prog.rv && prog.rv.next;
    if (rv && rv.gap > 0) c.push({ kind: 'rival', missing: rv.gap, frac: score / (score + rv.gap), text: t(`Sıralamada #${rv.place} ${rv.name}: ${NUM(rv.gap)} puan kaldı`) });
    if (mrow && mrow.value > 0) { const k = Math.max(1, Math.ceil(mrow.goal - mrow.value)); c.push({ kind: 'mission', missing: k, frac: mrow.value / mrow.goal, text: `${t(mrow.text)}: ${t(NUM(k) + ' kaldı')}` }); }
    const tr = tierOf(sc); if (tr < MAX_TIER) { const li = tierInfo(tr + 1), gap = TIER_AT[tr] - score, lo = tr ? TIER_AT[tr - 1] : 0; c.push({ kind: 'ladder', missing: gap, frac: Math.max(0, (score - lo) / (TIER_AT[tr] - lo)), text: `${UPL(t(li.name))} ${li.label.slice(li.name.length + 1)}: ${t(NUM(gap) + ' puan kaldı')}` }); }
    if (H && !H.complete && H.found >= 2) { const k = HUNT_LEN - H.found; c.push({ kind: 'letter', missing: k, frac: H.found / HUNT_LEN, text: t(`Kelime: ${k} harf kaldı`) }); }
    const fk = this.chapters?.forkAfter?.(this.b.s);
    if (fk && fk.s0 > this.b.s) { const m = Math.ceil(fk.s0 - this.b.s); c.push({ kind: 'fork', missing: m, frac: dist / fk.s0, text: t(`Yeni yol ayrımına ${NUM(m)} m kaldı`) }); }
    let h = []; try { h = JSON.parse(localStorage.getItem('patpat.missHist') || '[]') || []; } catch (e) { h = []; }
    const pick = pickMiss(c, h);
    if (pick) try { localStorage.setItem('patpat.missHist', JSON.stringify([pick.kind, h[0]])); } catch (e) { /* storage may be blocked */ }
    return pick;
  }

  // "BENİ KURTAR": gems buy a continuation of the same run (1, 2, 4, 8 💎). Nothing is banked or recorded twice.
  revive() {
    if (this.state !== 'over' || this.level || this.recorded) return false;
    const meta = this.ctx.meta;
    if (this.coinRev) {
      if (this.coinUsed || !this.ctx.save.spend?.(50)) return false;
      this.coinUsed = true; this.coinRev = false;
    } else if (meta) {
      if (!meta.spendCrystals?.(this.reviveCost ?? 1)) return false;
    } else if (this.revived) return false;
    this.revived = true;
    this.revives++;
    const { ui } = this.ctx;
    const b = this.b;
    const tr = this.track;
    // The safe spot can be older than the part of the track that is still built (fast runs): take the first solid ground after it.
    let sSafe = this.lastSafe.s;
    for (let k = 0; k < 60 && sSafe < b.s && tr.surfaceAt(sSafe, this.lastSafe.u) === -Infinity; k++) sSafe += 4;
    b.s = sSafe;
    this.lane = this.laneSnap(this.lastSafe.u / RCFG.laneW);
    b.u = this.lane * RCFG.laneW;
    b.h = Math.max(0, tr.surfaceAt(b.s, b.u));
    b.vh = 0; b.vu = 0; b.ve = 0;
    b.vs = this.spd(b.s) * 0.7;
    this.killKind = null;
    this.tier = Math.max(this.tier, 1);
    this.grow = 0.5;
    this.syncRadius();
    this.rShown = b.r;
    this.targetU = b.u;
    this.grounded = true;
    this.lastSurf = b.h;
    this.lastSlope = 0;
    this.fallLock = false;
    this.holeRun = 0;
    this.holeAir = false;
    this.wallRun = null;
    this.groundT = 0;
    this.coyoteT = 0;
    this.jumpBufT = 0;
    this.edgeS = -1;
    this.duckT = 0;
    this.duckOnLand = false;
    this.zip = null;
    this.grind = null;
    this.rocketT = 0;
    this.stumbleT = 0;
    this.yetiHoldT = 2;
    this.gap = RCFG.yetiStart;
    this.invulnT = 3;
    this.meltGraceT = 4;
    this.hungerWarn = false;
    this.nearChain = 0;
    this.stompN = 0;
    this.turnBufT = 0; this.laneBuf = 0; this.laneBufT = 0; this.pTurns = 0; this.flowSt = 0; this.fovP = 0; this.pulseT = 0; this.warpT = 0;
    this.jnId = null; this.jnDone = false; this.jnOpen = false; this.jnNear = false; this.juncSlow = false;
    const J = tr.junctionAt ? tr.junctionAt(b.s) : null;
    if (J && b.s >= J.s - Math.max(J.s - J.s0, RCFG.juncMinSecs * b.vs) - 1) { this.jnId = J.id !== undefined ? J.id : J.s; this.jnDone = true; }   // revived inside a turn window: that corner is forgiven
    this.cornerK = 0;
    this.countT = 0.6;
    this.countQuiet = true;
    this.hitStop = 0;
    this.state = 'play';
    this.ctx.ball.group.visible = true;
    this.obstacles.clearRange?.(b.s, b.s + b.vs * 1.4);
    ui.hideRunnerRevive?.();
    ui.hideResult?.();
    music.duck(false);
    music.stinger('revive');
    this.ctx.input.clear ? this.ctx.input.clear() : (this.ctx.input.consumeDx(), this.ctx.input.consumeJump());
    this.placeBall(true);
    return true;
  }

  // The result screen's "BİTİR" (compat with a separate revive panel): give up the revive and show the final result.
  declineRevive() {
    if (this.state !== 'over' || this.level) return;
    this.ctx.ui.hideRunnerRevive?.();
    this.showResult(false);
  }

  endGrind() {
    if (!this.grind) return;
    this.grind = null;
    this.jump(6, true);
    this.dashT = Math.max(this.dashT, 0.9);
    this.float('RAY BİTTİ! +HIZ', '');
  }

  /** a retry disposes and rebuilds every material of the run: hold one user of each linked shader program, so three.js never drops it and nothing links again on "TEKRAR" */
  keepPrograms() {
    const P = this.ctx.fx?.renderer?.info?.programs;
    if (P) for (const p of P) if (!p.__kept) { p.__kept = true; p.usedTimes++; }
  }

  // ---------- visuals ----------
  placeBall(snap, dt = 1 / 60) {
    const b = this.b;
    const tr = this.track;
    tr.frame(b.s, _f);
    // Squash & stretch as a damped spring (frame-rate independent); the duck eases in and out.
    const sdt = Math.min(dt, 0.05);
    if (sdt > 0) {
      this.sqV += (-260 * this.squash - 2 * 0.35 * 16.1 * this.sqV) * sdt;
      this.squash += this.sqV * sdt;
    }
    this.duckK += ((this.duckT > 0 ? 1 : 0) - this.duckK) * Math.min(1, sdt * 25);
    const sq = this.squash, dk = this.duckK;
    const sy = Math.max(0.85, 1 - 0.3 * sq) * (1 - 0.25 * dk), sxz = Math.min(1.12, 1 + 0.25 * sq) * (1 + 0.08 * dk);   // (the ball always stays a ball: squash >= 0.85, stretch <= 1.12, the duck is mostly a shrink)
    // The bottom of the ball stays on the snow while it squashes.
    tr.toWorld(b.s, b.u, b.h + this.rShown * 0.96 * sy, _v);
    const ball = this.ctx.ball;
    // Rolling: forward motion turns about -right, sideways motion about the tangent.
    ball.rollAxis(_f.right, -this.rollS / Math.max(0.2, this.rShown));
    ball.rollAxis(_f.tan, this.rollU / Math.max(0.2, this.rShown));
    this.rollS = this.rollU = 0;
    ball.group.position.copy(_v);
    ball.x = _v.x; ball.y = _v.y; ball.d = -_v.z; ball.r = this.rShown;
    const gp = this.glowT > 0 ? 1 + 0.2 * Math.sin(Math.min(1, this.glowT / 0.5) * Math.PI) : 1;
    if (this.glowT > 0) this.glowT -= sdt;
    const bl = this.state === 'play' && this.invulnT > 0 && Math.floor(this.time * 14) % 4 === 0 ? 0.86 : 1;      // invulnerable: a quick shrink-blink (the ball is NEVER hidden: frame 0 and every screenshot show it)
    // a lane change leans the ball into it and pulls it a little longer that way
    const ln = this.state === 'play' ? clamp(b.vu / 18, -1, 1) : 0; this.leanK = (this.leanK || 0) + (ln - (this.leanK || 0)) * Math.min(1, sdt * 30);
    ball.group.quaternion.setFromAxisAngle(_f.tan, 0.3 * this.leanK);
    const lx = 1 + 0.12 * Math.abs(this.leanK);
    ball.group.scale.set(sxz * gp * bl * lx, sy * gp * bl / lx, sxz * gp * bl);
    this.juiceFrame(_f, _v, dt);
    this.updateClone();
    this.twinTick(dt);
    this.placeShadow();
    ball.airborne = !this.grounded;
    ball.fsIn = b.vs;   // (the face reads the run speed)
    if (this.state === 'play') {
      ball.group.visible = true;
    }
    if (snap) this.updateCamera(1, true);
  }

  // Powder spray, ribbon trail and speed lines — what makes speed *feel* like speed.
  juiceFrame(f, pos, dt) {
    const b = this.b;
    const fx = this.ctx.fx;
    const playing = this.state === 'play' && this.countT <= 0;
    const speedK = clamp((b.vs - RCFG.startSpeed) / (RCFG.refSpeed - RCFG.startSpeed), 0, 1);
    if (playing && this.grounded && !this.grind) {
      const rate = (0.35 + speedK * 0.9 + Math.min(1.2, Math.abs(b.vu) * 0.08)) * (this.blastT > 0 ? 2 : 1) * Math.min(3, dt * 60);
      if (Math.random() < rate) {
        const side = Math.random() < 0.5 ? -1 : 1;
        _tp.copy(pos).addScaledVector(f.right, side * this.rShown * 0.8).addScaledVector(f.up, -this.rShown * 0.7);
        fx.puff(_tp.x, _tp.y, _tp.z,
          f.right.x * side * 2 - f.tan.x * b.vs * 0.15, 1.2, f.right.z * side * 2 - f.tan.z * b.vs * 0.15,
          0.35 + this.rShown * 0.5, 0.7, this.biomeMist ?? 0xffffff, 0.3);
      }
    }
    if (playing && this.rocketT > 0) {
      _tp.copy(pos).addScaledVector(f.tan, -this.rShown);
      fx.puff(_tp.x, _tp.y, _tp.z, (Math.random() - 0.5) * 2, -1, (Math.random() - 0.5) * 2, 0.8, 0.6, Math.random() < 0.5 ? 0xffb050 : 0xdddddd, 0.6);
    }
    // FLOW STATE: sparkles trail off the ball (golden and icy), allocation-free ring-buffer puffs
    if (playing && this.flowK > 0.3 && Math.random() < dt * 16 * this.flowK) {
      const r = this.rShown;
      _tp.copy(pos).addScaledVector(f.tan, -r * (1.2 + Math.random() * 2.5)).addScaledVector(f.right, (Math.random() - 0.5) * r * 2.4).addScaledVector(f.up, -r * 0.5 + Math.random() * r * 1.2);
      fx.puff(_tp.x, _tp.y, _tp.z, 0, 1.5, 0, 0.16 + Math.random() * 0.12, 0.6, Math.random() < 0.5 ? 0xffe27a : 0xbfe6ff, 0.85);
    }
    // Ribbon trail pressed into the snow (uses the equipped trail's material).
    this.updateTrail(f, pos);
    // world cues: gate posts + ground streaks slide past at the real speed (the rhythm of the posts is what the eye counts)
    const cues = this.cues || (this.cues = new SpeedCues(this.ctx.scene));
    if (!cues.onPass) cues.onPass = (k, sd) => { if (this.state === 'play') this.ctx.audio.pass?.(k, sd); };
    if (this._cueTr !== this.track || b.s < (this._cueS || 0) - 60) { this._cueTr = this.track; cues.reset(); }
    this._cueS = b.s;
    cues.update(b.s, b.vs, 0.25 + 0.75 * clamp((b.vs - 14) / 40, 0, 1), 1 + 0.3 * clamp((this.rShown - 1) / 2, 0, 1), this.state !== 'idle' && this.state !== 'dying' && !this.introK, this._cuePlace || (this._cuePlace = (s, un, o) => {
      const tr = this.track, pc = tr.pieceAt(s);
      if (!pc || s < 4 || ROUND_KINDS.has(pc.kind) || pc.kind === 'tube') return false;
      const hw = tr.halfWidth(s);
      if (!(hw > 0) || !tr.solidAt(s, Math.max(-hw, Math.min(hw, un * hw)) * 0.9)) return false;
      tr.frame(s, _fc); tr.toWorld(s, un * hw, 0, o.p); o.t.copy(_fc.tan); o.u.copy(_fc.up);
      return true;
    }));
    if (this.glyphs) { _tp.copy(pos).addScaledVector(f.tan, -this.rShown * 1.1); this.glyphs.tick(dt, _tp.x, _tp.y - this.rShown * 0.4, _tp.z, this.rShown, playing); }
    this.ctx.ui.speedLines?.(playing && this.camLoopK < 0.2 && !ROUND_KINDS.has(this.track.pieceAt(b.s)?.kind) ? Math.min((0.35 - 0.5 * (this._vigK || 0)) / 0.4, Math.pow(Math.max(0, speedK - 0.2) / 0.8, 1.3) + (this.rocketT > 0 ? 0.5 : 0) + (b.vs > RCFG.maxSpeed ? 0.3 : 0) + 0.3 * this.flowK + 0.5 * this.mom + (this.gearT > 0 ? this.gearT * 0.67 : 0)) : 0);      // overlays (ui maps k to opacity k*0.4, vignette k*0.5) (lines + rage vignette) <= 0.35 combined
  }

  trailPush(x, y, z, rx, ry, rz, w, gap) {
    const TN = 18, P = this.tpt, G = this.tgap;
    if (this.tn === TN) { P.copyWithin(0, 7, TN * 7); G.copyWithin(0, 1, TN); this.tn--; }
    const i = this.tn++;
    P[i * 7] = x; P[i * 7 + 1] = y; P[i * 7 + 2] = z; P[i * 7 + 3] = rx; P[i * 7 + 4] = ry; P[i * 7 + 5] = rz; P[i * 7 + 6] = w;
    G[i] = gap ? 1 : 0;
  }

  updateTrail(f, pos) {
    const TN = 18; // ~12 m: a long ribbon reaches under the chase camera and reads as a giant wedge
    if (!this.trail) {
      const g = new THREE.BufferGeometry();
      this.trailPos = new Float32Array(TN * 2 * 3);
      g.setAttribute('position', new THREE.BufferAttribute(this.trailPos, 3).setUsage(THREE.DynamicDrawUsage));
      this.trailCol = new Float32Array(TN * 2 * 4).fill(1);      // RGBA: the alpha tapers the ribbon out behind the ball
      g.setAttribute('color', new THREE.BufferAttribute(this.trailCol, 4).setUsage(THREE.DynamicDrawUsage));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(TN * 4).map((_, i) => (i & 2 && !(i & 1) ? 1 : 0)), 2));      // (u across the ribbon: the material's alphaMap softens both edges)
      const idx = [];
      for (let i = 0; i < TN - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      g.setIndex(idx);
      this.trail = new THREE.Mesh(g, this.ctx.fx.trail.material);
      this.trail.frustumCulled = false;
      this.trail.renderOrder = 2;
      this.ctx.scene.add(this.trail);
      // preallocated ring of trail points: x y z, right x y z, half width, gap flag
      this.tpt = new Float32Array(TN * 7);
      this.tgap = new Uint8Array(TN);
      this.tn = 0;
    }
    const fx = this.ctx.fx, tm = fx.trail.material, C = this.trailCol;
    if (!tm.vertexColors) { tm.vertexColors = true; tm.needsUpdate = true; }
    if (this._tsN !== fx.trailStyleN) {      // the equipped trail's colours (rainbow palette or plain 1s), alpha kept
      this._tsN = fx.trailStyleN; this.trailCol0 = null;
      for (let i = 0; i < TN * 2; i++) { C[i * 4] = fx.trailCol[i * 3]; C[i * 4 + 1] = fx.trailCol[i * 3 + 1]; C[i * 4 + 2] = fx.trailCol[i * 3 + 2]; }
    }
    const P = this.tpt, G = this.tgap;
    const hw = this.rShown * (0.62 + 0.4 * this.mom + (this.blastT > 0 ? 0.3 : 0));       // the ribbon widens with momentum
    if (!this.grounded) {
      if (this.tn && !G[this.tn - 1]) this.trailPush(0, 0, 0, 0, 0, 0, 0, true);
    } else {
      _tp.copy(pos).addScaledVector(f.up, 0.04 - this.rShown * 0.96);
      const l = this.tn - 1;
      let far = true;
      if (l >= 0 && !G[l]) { const dx = _tp.x - P[l * 7], dy = _tp.y - P[l * 7 + 1], dz = _tp.z - P[l * 7 + 2]; far = dx * dx + dy * dy + dz * dz > 0.6; }
      if (far) this.trailPush(_tp.x, _tp.y, _tp.z, f.right.x, f.right.y, f.right.z, hw, false);
    }
    const arr = this.trailPos;
    let n = 0, cnt = 0;
    for (let i = 0; i < this.tn; i++) if (!G[i]) cnt++;
    for (let i = 0; i < this.tn; i++) {
      if (G[i]) continue;
      const o = i * 7;
      const u = cnt > 1 ? n / (cnt - 1) : 1;      // 0 at the tail .. 1 under the ball: a tapered, fading ribbon (not a flat stripe)
      const w = P[o + 6] * (0.1 + 0.9 * u);
      C[n * 8 + 3] = C[n * 8 + 7] = u * u * u;
      const jg = this._jag ? Math.sin(i * 2.4 + this.time * 25) * this._jag * this.rShown : 0;      // lightning trail: the ribbon zig-zags sideways
      arr[n * 6] = P[o] + P[o + 3] * (jg - w); arr[n * 6 + 1] = P[o + 1] + P[o + 4] * (jg - w); arr[n * 6 + 2] = P[o + 2] + P[o + 5] * (jg - w);
      arr[n * 6 + 3] = P[o] + P[o + 3] * (jg + w); arr[n * 6 + 4] = P[o + 1] + P[o + 4] * (jg + w); arr[n * 6 + 5] = P[o + 2] + P[o + 5] * (jg + w);
      n++;
    }
    this.trail.geometry.attributes.position.needsUpdate = true;
    this.trail.geometry.attributes.color.needsUpdate = true;
    this.trail.geometry.setDrawRange(0, Math.max(0, (n - 1) * 6));
    this.trail.visible = this.state !== 'idle' && this.state !== 'dying';      // (the death camera sits low behind the ball: the ribbon filled the screen as a white wedge)
  }

  // the equipped STOMP look: coloured chunk bursts (fx.burst caps a call at 12), puff rings, a little extra shake
  stompFx(n) {
    this.ctx.ball.emote('laugh', 0.6, 3);
    const S = this.cosStomp || { cols: [0xfff2b0], n: 10, sp: 3 };
    for (let i = 0; i < S.cols.length; i++) this.burst(Math.max(3, Math.round((S.n + Math.min(2, n)) / S.cols.length)), S.cols[i], S.sp + Math.min(3, n * 0.5));
    if (S.mist) this.mistBurst(S.mist, S.mcol || S.cols[0], 3, 0.8);
    if (S.ring) for (let i = 0; i < S.ring; i++) { const a = (i / S.ring) * 6.283, p = this.ctx.ball.group.position; this.ctx.fx.puff(p.x, p.y - this.rShown * 0.6, p.z, Math.cos(a) * 6, 1.5, Math.sin(a) * 6, 0.5, 0.6, S.cols[i % S.cols.length], 0.9); }
    if (S.shake) this.trauma = Math.min(1, this.trauma + S.shake);
  }

  mistBurst(n, color, speed, size) {
    const p = this.ctx.ball.group.position;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      this.ctx.fx.puff(p.x + Math.cos(a) * this.rShown, p.y - this.rShown * 0.5, p.z + Math.sin(a) * this.rShown,
        Math.cos(a) * speed, Math.random() * speed * 0.5, Math.sin(a) * speed, size * (0.6 + Math.random() * 0.6), 0.9, color, 0.6);
    }
  }

  burst(n, color, speed) {
    const p = this.ctx.ball.group.position;
    this.ctx.fx.burst(p.x, p.y - this.rShown * 0.3, -p.z, n, color, speed, 0.08 + this.rShown * 0.12, 4);
  }

  /** a smash: the pieces fly on down the road in front of you, so you see what you broke */
  shards(e) {
    const F = this.ctx.fx, n0 = F.n, v = this.b.vs * 1.05;
    this.debris(e, 12);
    this.track.frame(this.b.s, _f2);
    for (let i = n0; i < F.n; i++) { const k = v * (0.85 + 0.35 * Math.random()); F.pv[i * 3] += _f2.tan.x * k; F.pv[i * 3 + 1] += 1.5; F.pv[i * 3 + 2] += _f2.tan.z * k; }
  }

  debris(e, n) {
    this.track.toWorld(e.s ?? this.b.s, e.u ?? this.b.u, (e.h ?? 0) + 1, _v);
    this.ctx.fx.burst(_v.x, _v.y, -_v.z, n, e.color ?? 0x8a6a4a, 7, 0.25, 6);
  }

  // Floating callouts: at most about one per second (a higher-priority one may cut in after 0.35 s), spawned just BELOW the
  // ball over the trail — never on the strip of track the player is reading.
  // ---- first-encounter tips: once ever per mechanic (localStorage), max one per 8 s, never in danger ----
  tipSeen(key) {
    if (!this.tipsSeen) { try { this.tipsSeen = JSON.parse(localStorage.getItem('patpat.rush.tips') || '{}') || {}; } catch (e) { this.tipsSeen = {}; } }
    return !!this.tipsSeen[key];
  }

  // DIVE lesson (new players, once): the first critter ahead gets a pulsing gold ring; on the ground the prompt is one word (ZIPLA!), in the air above it one word + arrow (↓ ÇAK!)
  diveCue(dt) {
    const C = this.obstacles && this.obstacles.critters;
    const c = C && this.diveN === 0 && !this.level && this.state === 'play' && this.countT <= 0 && this.b.s < 1500 && !this.tipSeen('dive') ? C.nextAhead(this.b.s) : null, ds = c ? c.s - this.b.s : 99;
    const on = !!c && ds > 1.5 && ds < 26;
    if (on) {
      if (this.grounded && ds < 20) this.tip('hopc', 'ZIPLA!', false);
      else if (!this.grounded && ds < 12) this.tip('dive', '↓ ÇAK!', false);
    }
    if (on && !this.cring) {
      this.cring = new THREE.Mesh(new THREE.RingGeometry(0.78, 1, 32), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false }));
      this.cring.renderOrder = 3; this.cring.frustumCulled = false; this.ctx.scene.add(this.cring);
    }
    if (!this.cring) return;
    this.cring.visible = on;
    if (!on) return;
    const sf = this.groundAt(c.s, c.u);
    this.track.toWorld(c.s, c.u, (sf === -Infinity ? 0 : sf) + 0.08, _v); this.track.frame(c.s, _f2);
    this.cring.position.copy(_v); this.cring.quaternion.setFromUnitVectors(Z_AXIS, _f2.up); this.cring.scale.setScalar(1.1 + 0.25 * Math.sin(this.time * 9));
  }

  tip(key, text, slow) {
    if (this.lesson) return false;
    if (this.state !== 'play' || this.voice.t < this.voice.end || this.tipCd > 0 || this.countT > 0 || this.bannerT > 0 || this.hintOn || this.ctx.ui.annBusy?.() || (this.zone && this.zone.announced && this.b.s - this.zone.from < 60) || (this.time - this.floatT < 1.5 && this.floatPri >= 2)) return false;
    if ((this.ctx.ui._cmN || 0) > 3) return false;     // no tips in a combo / at speed
    let runs = 0; try { runs = this.ctx.meta?.stats?.().runs || 0; } catch (e) { runs = 0; }
    if (runs >= 2 && this.b.s > 400) return false;      // tips are for new players
    if (this.stumbleT > 0 || this.gap < 9 || this.boss || this.hungerWarn || this.zip || this.grind) return false;
    let seen = this.tipsSeen;
    if (!seen) {
      try { seen = JSON.parse(localStorage.getItem('patpat.rush.tips') || '{}') || {}; } catch (e) { seen = {}; }
      this.tipsSeen = seen;
    }
    if (seen[key]) return false;
    seen[key] = 1;
    try { localStorage.setItem('patpat.rush.tips', JSON.stringify(seen)); } catch (e) { /* ignore */ }
    this.tipCd = depthFull(this.depth) ? 8 : 14;       // the first runs: at most one short hint every 14 s
    this.ctx.ui.toastSoft?.(text, { drop: true });
    if (slow) this.tipSlowT = 0.9;
    return true;
  }

  tipFor(e) {
    switch (e.type) {
      case 'fx':
        if (e.value !== 0) break;
        if (e.kind === 'turret') this.tip('turret', 'KARTOPU TOPÇUSU: çizgili şeride dikkat, zıpla ya da kaç!', false);
        else if (e.kind === 'icegate') this.tip('icegate', 'BUZ KAPISI: çubuk yukarıdayken geç ya da eğil!', false);
        else if (e.kind === 'pensled') this.tip('pensled', 'PENGUEN KIZAĞI: hızını kolla, doğru anda şerit değiştir!', false);
        break;
      case 'critter': if (!e.stomp) this.tip('stomp', 'ŞİRİN YARATIK: üstüne zıpla, ez!', true); break;
      case 'slide': this.tip('ice', 'BUZ: hızlısın ama yan geçişler yavaş', false); break;
      case 'tunnel': this.tip('tunnel', 'TÜNEL: ışıkları takip et', false); break;
      case 'slowmo': this.tip('jump', 'ATLAYIŞ: boşlukta zıpla, havada kal!', true); break;
      case 'zip': this.tip('zip', 'HALAT: sadece tut, Yeti yetişemez', false); break;
      case 'grind': if (e.active) this.tip('rail', 'RAY: üstünde kay, yön ver', false); break;
      case 'ring': if (!e.miss) this.tip('ring', 'HALKA: art arda geç, çarpan artsın', false); break;
      case 'gate': if (e.grp && !e.miss) this.tip('slalom', 'SLALOM: kapıları sırayla geç', false); break;
      case 'loop': this.tip('loop', 'DÖNGÜ: hızını koru, devam et!', false); break;
      case 'pad': if (e.kind === 'boost') this.tip('boost', 'HIZ PEDİ: üstünden geç, hızlan', false); else this.tip('jumppad', 'ZIPLAMA PEDİ: yüksel, havada kal', false); break;
      case 'bait': this.tip('bait', 'BALIK YEMİ: Yeti yakınken ↓↓', false); break;
      case 'cannon': this.tip('cannon', 'KAR KANONU: engelleri otomatik vurur', false); break;
      case 'magnet': this.tip('magnet', 'MIKNATIS: kar ve altınlar sana gelir', false); break;
      case 'ghost': this.tip('ghostp', 'HAYALET: engellerden geçersin', false); break;
      case 'helmet': this.tip('helmet', 'KASK: bir çarpmayı affeder', false); break;
      case 'rocket': this.tip('rocket', 'ROKET: uç, her şeyi kır!', false); break;
      case 'board': this.tip('board', 'HOVERBOARD: havalan, kar tanelerini topla, ↓ ile in', false); break;
      case 'snow': this.tip('snow', 'KAR: topla, büyü! Top sürekli erir', false); break;
      case 'risk': case 'x2': case 'timewarp': case 'clone': case 'superjump': this.tip('buff', 'BONUS KARTI: kısa süreli güç!', false); break;
    }
  }

  float(text, cls) {
    const pri = FLOAT_PRI[cls] ?? 1;
    if (this.quietRun && !TEACH_MSG.has(text)) return;
    if (pri < 3 && this.time < this.tagT) return;    // a skill tag is on screen: one transient message at a time
    if (pri < 2) return;                           // low-value info text (buff ends, +50, KAPI 1/3 ...) is never shown
    if (pri < 3 && this.peak()) return;            // set piece / BLAST / rage: flavour (FLOW!, SUPER FLOW!, +N) is dropped
    if (this.bannerT > 0 && pri < 3) return;      // one big centre text at a time: a banner owns the slot
    const lastSame = this.floatSeen.get(text);
    if (lastSame !== undefined && this.time - lastSame < (pri >= 3 ? 1.5 : 4)) return;   // repeat throttle
    const since = this.time - this.floatT;
    if (since < 0.9 && !(pri > this.floatPri && since > 0.3)) {
      if (pri === 1) return;                       // info never queues
      const p = this.floatPend;
      if (!p || pri >= p.pri) this.floatPend = { text, cls, pri, t: this.time };   // reward/danger wait (<=1.2 s) for the slot
      return;
    }
    this._floatNow(text, cls, pri);
  }

  _floatNow(text, cls, pri) {
    const p = this.ctx.ball.group.position;
    _v2.copy(p).project(this.ctx.camera);
    if (_v2.z > 1) return;
    if (pri >= 2 && !this.slot(pri >= 3 ? 6 : 2)) return;
    this.floatT = this.time;
    this.floatPri = pri;
    this.floatSeen.set(text, this.time);
    if (this.floatSeen.size > 40) this.floatSeen.clear();
    const H = window.innerHeight;
    if (pri === 1) { this.ctx.ui.float(text, (_v2.x * 0.5 + 0.5) * window.innerWidth, H * 0.86, cls); return; }   // tiny info: below the ball, off the road
    if (/^\+\d/.test(text) && this.ctx.ui.annBusy?.()) return;      // one top-third slot: a +N score never floats under a chapter / goal card (the counter shows it)
    this.topMsg(text, cls);
  }

  // Peak moments (a set piece seen from the side / a helix, BLAST, YETİ ÖFKESİ): the screen is busy, so the centre call-outs share ONE slot.
  peak() { return this.setPiece || this.blastT > 0 || this.furyT > 0; }
  // May a centre call-out of this priority show now? Outside peaks always; in one it takes the slot for ~1.1 s and a lower or equal one waits it out (is dropped).
  slot(prio, force = false) {
    if (!force && !this.peak()) return true;
    if (this.time < (this._slotT || 0) && prio <= this._slotP) return false;
    this._slotT = this.time + 1.1; this._slotP = prio;
    if (prio > 7 && this._tagA && this.time < this.tagT + 0.4) this._tagA.cancel();      // a stronger call-out clears a skill tag still on screen
    return true;
  }

  // centre messages live just under the HUD (~21% of the screen height), never on the road
  topMsg(text, cls) {
    this.ctx.ui.float(text, window.innerWidth * 0.5, window.innerHeight * 0.21, cls || 'big');
  }

  // Skill callout: what you just did and what it paid ("KIL PAYI x3 +150"), one small element that rides just below the ball. ui.float
  // is rationed to about one centre message a second and drops what it cannot show, so a skill action would often get no reply;
  // this one answers EVERY time (a stronger callout holds the slot for ~0.5 s, a weaker one waits its turn by being skipped).
  // The animation is reused. While it plays the label can move down if the ball lands in its path.
  // lvl 0..3 = heat (colour), prio: 3 small stuff, 5 skill, 7 multiplier step, 9 milestones.
  skillTag(main, sub, lvl, prio) {
    if (this.state !== 'play' || this.countT > 0 || typeof document === 'undefined') return;
    if (this.quietRun && !this._roadTag && !/DÖNÜŞ|^TAVŞAN|^KAY|^DÖNGÜ/.test(main)) return;
    if (prio < 7 && this.ctx.ui.annBusy?.()) return;      // a banner / toast / chapter name owns the top: no second callout under it
    if (this.time - this.floatT < 0.9 && prio < 7) return;    // a centre float is showing: one transient message at a time
    if (this.time < this.tagT && prio < this.tagPrio) return;
    if (prio < 7 && this.peak()) return;      // set piece / BLAST / rage: only the call-outs that matter (multiplier step, DÖNGÜ!, milestones)
    if (!this.slot(prio)) return;
    if (/^(ÇARPAN x|TAVŞAN|DÖNÜŞ$)/.test(main)) return;      // (the multiplier chip / the hop chip / the turn itself already say it)
    this.voice.say(prio >= 8 ? 3 : prio >= 7 ? 2 : 1, 0.85, () => this._tagShow(main, sub, lvl, prio), prio >= 8 ? 2 : 0);
  }

  _tagShow(main, sub, lvl, prio) {
    this.tagT = this.time + (prio >= 5 ? 0.55 : 0.3);
    this.tagPrio = prio;
    let el = this._tagEl;
    if (!el) {
      el = this._tagEl = document.createElement('div');
      el.className = 'rtag';
      el.style.cssText = 'position:fixed;left:50%;top:80%;z-index:31;pointer-events:none;text-align:center;white-space:nowrap;opacity:0;font-weight:900;font-size:clamp(18px,5.6vw,27px);line-height:1.05;letter-spacing:.03em;' +
        'text-shadow:0 3px 0 var(--ink,#17345c),2px 2px 0 var(--ink,#17345c),-2px 2px 0 var(--ink,#17345c),2px -2px 0 var(--ink,#17345c),-2px -2px 0 var(--ink,#17345c),0 6px 12px rgba(10,30,60,.35)';
      el.innerHTML = '<div></div><small style="display:block;margin-top:3px;font-size:.6em;letter-spacing:.05em;color:#ffe9a0"></small>';
      this._tagM = el.firstChild; this._tagS = el.lastChild;
      document.body.appendChild(el);
      this._tagA = el.animate ? el.animate(TAG_KF, TAG_OPT) : null;
    }
    this._tagM.textContent = t(main);
    this._tagS.textContent = sub ? t(sub) : '';
    this._tagS.style.display = sub ? 'block' : 'none';
    el.style.color = TAG_COL[clamp(lvl | 0, 0, 3)];
    const W = window.innerWidth, H = window.innerHeight;
    _v2.copy(this.ctx.ball.group.position).project(this.ctx.camera);
    el.style.left = clamp((_v2.x * 0.5 + 0.5) * W, W * 0.26, W * 0.74) + 'px';
    // anchored on the ball's live screen circle (ppView): the callout's rising animation (up to 1.12 of its height) must stay clear of the circle's bottom edge
    const rc = ppView.on ? (1 - ppView.y) * 0.5 * H + ppView.ry * H * 0.5 : (-_v2.y * 0.5 + 0.5) * H + H * 0.06;
    el.style.top = clamp(rc + (sub ? 78 : 58), H * 0.3, H * 0.94) + 'px';       // below the ball, off the road ahead
    const mt = main.startsWith('ÇARPAN x');      // the multiplier call-out (+ why it grew) sits up in the sky, smaller: never under the ball or over its trail
    if (mt) { el.style.left = '50%'; el.style.top = Math.round(Math.max(H * 0.34, 170)) + 'px'; }      // centred, well under the score / SET pill / Yeti bar (the left clamp put it over the score column)
    if (this.setPiece) { el.style.left = '50%'; el.style.top = Math.round(H * 0.84) + 'px'; }      // seen from the side the ball sweeps the whole screen: the callout waits low and centred
    this._tagBottom = !mt || this.setPiece;
    this._tagY = parseFloat(el.style.top);
    this._tagClear = sub ? 73 : 52;
    el.style.visibility = '';
    el.style.fontSize = mt ? 'clamp(15px,4.4vw,21px)' : '';
    if (this._tagA) { this._tagA.cancel(); this._tagA.play(); }
    else { el.style.opacity = '1'; clearTimeout(this._tagTm); this._tagTm = setTimeout(() => { el.style.opacity = '0'; }, 800); }     // (no Web Animations: just show it for a moment)
  }

  /** A quick widening of the view (degrees as asked of main.js's low-pass: about a third of it shows). Decays in updateCamera. */
  fovPunch(deg) { this.fovP = Math.min(9, Math.max(this.fovP, deg)); }

  tickFloatQ() {
    const p = this.floatPend;
    if (!p) return;
    if (this.time - p.t > 1.2) { this.floatPend = null; return; }   // stale: drop
    if (this.time - this.floatT >= 0.9) { this.floatPend = null; this._floatNow(p.text, p.cls, p.pri); }
  }

  // ---- SONIC LAYER (Rush only; every method is a no-op in a campaign level) ----
  // Momentum 0..1: skill fills it (near miss, stomps, perfect hops, boost pads, rails, downhill), 4 s without a gain drains it, a crash keeps 40%.
  // Full = BLAST for 6 s: +30% pace, tough <= 3 things are ploughed through, the meter drains with the clock. Below that it adds up to +15% pace.
  /** BOULDER CHASE (Crash Bandicoot): a chapter with `chase` opens with a ~320 m run from a giant rock that starts 44 m behind and rolls at 1.12 x your pace (0.97 x for the first 2 s). The camera swings round to look back
   *  at you, left / right are mirrored to the screen. A hit costs the gap (the crash slows you), the rock reaching you is the end (a shell / helmet forgives it once and shoves the rock back 18 m).
   *  Past the 320 m: the rock smashes into a wall, +20 flakes and BLAST. */
  chaseTick(dt) {
    const C = this.chase, b = this.b, seg = this.chap || this._lvlSeg;
    if (!C) {
      if (seg && seg.def.chase && !seg.bonus && this._chaseSeg !== seg && b.s >= seg.s0 + 20 && b.s < seg.s1 - 340 && this.state === 'play' && !this.boss && this.countT <= 0) this.startChase(seg);
      return;
    }
    if (this.state !== 'play') return;
    C.t += dt;
    const v = Math.max(this.spd(b.s) * this.chapSpd, b.vs) * (C.t < 2 ? 0.97 : 1.12);      // (the rock runs at the track's pace, so a ball that slows or stops is caught)
    C.cs += v * dt;
    const gap = b.s - C.cs, m = C.mesh;
    if (m) {
      this.track.toWorld(C.cs, b.u * 0.35, 3.6, m.position); m.rotation.x -= v * dt / 3.6; m.rotation.z += 0.3 * dt;
      m.visible = gap < 130;
    }
    this.trauma = Math.max(this.trauma, clamp((26 - gap) / 26, 0, 1) * 0.3);
    this.yetiHoldT = Math.max(this.yetiHoldT, 2);
    if (gap < 2.6) {
      if (this.invulnT > 0 || this.ghostT > 0 || this.absorbShield({ kind: 'boulder', id: -1, u: b.u })) { C.cs = b.s - 20; this.trauma = Math.min(1, this.trauma + 0.5); }
      else { this.killKind = 'chaseRock'; this.crashes++; this.crashFx(30); this.ctx.audio.crash?.(1); this.die('smash'); return; }
    }
    if (b.s >= C.end) this.endChase(true);
  }
  startChase(seg) {
    const b = this.b;
    this._chaseSeg = seg;
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0x8c8274, flatShading: true }));
    m.scale.setScalar(3.6); this.ctx.scene.add(m);
    this.chase = { cs: b.s - 44, t: 0, end: b.s + 320, mesh: m };
    this.queueBanner('DUR YOK, KOŞ!', 5, 1.3, true); this.firstTag(256, 'KAÇ!', 3);
    this.ctx.audio.roar?.(); this.ctx.platform.haptic('heavy'); this.trauma = Math.min(1, this.trauma + 0.5); this.fovPunch(4);
  }
  endChase(win) {
    const C = this.chase; if (!C) return;
    if (C.mesh) { this.ctx.scene.remove(C.mesh); C.mesh.geometry.dispose(); C.mesh.material.dispose(); }
    this.chase = null;
    if (win && this.state === 'play') {
      this.addFlakes(20); this.score += 1500 * this.mult; this.addMom(1); this.kick += 5; this.trauma = Math.min(1, this.trauma + 0.6);
      this.queueBanner('KAYA PARÇALANDI!', 5, 1.3, true); this.ctx.audio.milestone?.(3); this.ctx.platform.haptic('success'); this.ctx.menus?.confetti?.();
    }
  }

  /** DRIFT TURBO (Mario Kart): on a bend (|curvature| > 0.008) a finger held down for 0.25 s starts charging; 0.9 s of it = blue sparks (stage 1), 1.8 s = orange (stage 2).
   *  Letting go (or leaving the bend) pays a mini-turbo: +18 % pace for 1.2 s (stage 1) or +30 % for 1.8 s (stage 2) and +0.15 momentum; below stage 1 nothing happens, a hit resets it. */
  driftTick(dt) {
    const b = this.b;
    if (!this._driftTip && !this.level && !this.tut && this.grounded && this.b.s > 150 && Math.abs(this.track.curvature(b.s + 8)) > 0.015 && this.tip('drift', 'DRİFT: virajda parmağını basılı tut, bırakınca hızlan', true)) this._driftTip = true;
    const on = this.grounded && !this.level && this.ctx.input.down && this.countT <= 0 && !this.zip && !this.grind && this.state === 'play' && Math.abs(this.track.curvature(b.s)) > 0.008;
    if (on) {
      if ((this.driftHold += dt) < 0.25) return;
      const was = this.drift; this.drift += dt / 0.9;
      if (was < 1 && this.drift >= 1) { this.ctx.audio.star?.(1); this.ctx.platform.haptic('light'); }
      else if (was < 2 && this.drift >= 2) { this.ctx.audio.star?.(2); this.ctx.platform.haptic('medium'); }
      if (Math.random() < dt * 40) this.burst(1, this.drift >= 2 ? 0xffa040 : this.drift >= 1 ? 0x58b8ff : 0xffffff, 2);
    } else {
      if (this.drift >= 1) this.driftRelease();
      this.drift = 0; this.driftHold = 0;
    }
  }
  driftRelease() {
    const L = this.drift >= 2 ? 2 : 1;
    this.driftT = L === 2 ? 1.8 : 1.2; this.driftK = L === 2 ? 0.30 : 0.18;
    this.addMom(0.15); this.fovPunch(3 + 2 * L); this.kick += 2 + L; this.score += 100 * L * this.mult;
    this.ctx.audio.whoosh?.(); this.ctx.platform.haptic('success'); this.mistBurst(8, L === 2 ? 0xffa040 : 0x58b8ff, 4, 1);
    this.firstTag(128, 'DRİFT!', 2);
  }

  /** SPRING-DASH CHAIN link (panel or spring of a chain): each link within 3.2 s of the last adds speed, score and a DASH of +18 % pace for 1.4 s (+0.3 s a link, up to x5); the chain feeds momentum. */
  turboLink() {
    const b = this.b, n = ++this.turboN;
    this.surgeT = 0; this.turboT = 3.2; this.dashT = Math.max(this.dashT, 1.4 + 0.3 * (Math.min(5, n) - 1));
    this.gap = Math.min(RCFG.yetiMax, this.gap + 2);
    this.score += 50 * n * this.mult; this.addMom(0.05 + 0.02 * Math.min(5, n));
    this.fovPunch(2 + Math.min(5, n)); this.kick += 2; this.ctx.audio.star?.(Math.min(2, n - 1)); this.ctx.platform.haptic(n >= 3 ? 'medium' : 'light');
    if (n >= 2) this.float(`TURBO x${n}!`, 'big'); else this.firstTag(32, 'ZİNCİR!', 2);
  }

  /** FLAKE BURST (Sonic ring loss): a hit that is not the end sprays min(12, 20 % of the held flakes, at least 4) of them around the spot; they stay 3 s and can be picked up again
   *  (>= 70 % back = GERİ ALDIN, +1 flow). Only with 10+ flakes held, one burst at a time. */
  flakeBurst() {
    if (this.level || this.coins < 10 || this.burstT > 0) return;
    const b = this.b, got = this.obstacles.spawnBurst?.(b.s, b.u, clamp(Math.round(this.coins * 0.2), 4, 12)) | 0;
    if (!got) return;
    this.coins -= got; this.burstN = got; this.burstGot = 0; this.burstT = 3.2;
    this.burst(14, 0xffd24a, 6); this.ctx.audio.star?.(0); this.ctx.platform.haptic('medium');
    this.firstTag(16, 'SAÇILDI!', 1);
  }
  burstEnd() {
    if (this.burstN > 0 && this.burstGot >= 0.7 * this.burstN) {
      this.addFlow(1); this.score += 100 * this.mult; this.kick += 2; this.fovPunch(2);
      this.ctx.audio.milestone?.(2); this.ctx.platform.haptic('success'); this.float('GERİ ALDIN!', 'big');
    }
    this.burstN = 0;
  }

  addMom(a) {
    if (this.level || this.state !== 'play' || this.blastT > 0) return;
    this.mom = Math.min(1, this.mom + a); this.momIdle = 0;
    if (this.mom >= 0.999999) this.blastStart();
  }

  blastStart() {
    const { audio, platform } = this.ctx;
    this.surgeT = 0; this.blastT = 6; this.mom = 1;
        this.kick += 4; this.fovPunch(5); this.trauma = Math.min(1, this.trauma + 0.2);
    this.mistBurst(24, 0xffd060, 6, 1.3);
    audio.milestone?.(5); audio.whoosh?.(); platform.haptic('success');
    this.queueBanner('PATLAMA!', 5, 1.2, true);
  }

  momCrash() {
    if (this.level) return;
    const was = this.blastT > 0 || this.mom > 0.3;
    this.mom *= 0.4; this.blastT = 0; this.momIdle = 0; this.hopN = 0; this.hopV = 0; this.diveN = 0; this.diveAir = false;
    if (was) this.ctx.audio.bump?.(0.3);       // the meter deflates with a dull thud
  }

  // BLAST look beyond the HUD: a gold ribbon trail and a soft additive halo round the ball (one sprite, made on the first BLAST)
  blastLook(dt) {
    const on = this.blastT > 0, B = this.cosBlast || { col: 0xffc850 };
    if (this.trail && this._trailBl !== on) {
      this._trailBl = on;
      // the equipped trail stays itself: BLAST boosts its colour and leans it toward the aura colour (never a flat gold override)
      const ca = this.trail.geometry.attributes.color, A = ca.array, m = this.ctx.fx.trail.material, T = _bc.setHex(B.hue ? 0xffd0ff : B.col);
      if (!this.trailCol0) this.trailCol0 = A.slice();
      if (on) {
        if (!this._tc0) this._tc0 = m.color.clone();
        m.color.copy(this._tc0).lerp(T, 0.35).multiplyScalar(1.3);
        for (let i = 0; i < A.length; i += 4) { A[i] = Math.min(1, this.trailCol0[i] * 1.25 + T.r * 0.25); A[i + 1] = Math.min(1, this.trailCol0[i + 1] * 1.25 + T.g * 0.25); A[i + 2] = Math.min(1, this.trailCol0[i + 2] * 1.25 + T.b * 0.25); }
      } else { if (this.trailCol0) A.set(this.trailCol0); if (this._tc0) { m.color.copy(this._tc0); this._tc0 = null; } }
      ca.needsUpdate = true;
    }
    if (!this.halo && on) {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      this.halo.renderOrder = 3; this.ctx.scene.add(this.halo);
    }
    const h = this.halo;
    if (!h) return;
    const m = h.material;
    if (B.hue) m.color.setHSL((this.time * 1.1) % 1, 0.9, 0.62); else m.color.setHex(B.col);
    m.opacity += ((on ? 0.6 + 0.25 * Math.sin(this.time * 18) : 0) - m.opacity) * Math.min(1, dt * 10);
    h.visible = m.opacity > 0.01;
    if (h.visible) {
      h.position.copy(this.ctx.ball.group.position); h.scale.setScalar(this.rShown * 5.4 * (B.big || 1));
      if (B.spark && on && Math.random() < dt * 22) this.mistBurst(1, B.spark, 2.4, 0.5);      // aura sparks fly off the ball
    }
  }

  // run over / left: hand the shared trail material its own colour back, free the shaped-trail particles
  cosRestore() {
    if (this._tc0) { this.ctx.fx.trail.material.color.copy(this._tc0); this._tc0 = null; }
    if (this.trail && this.trailCol0 && this._trailBl) { this.trail.geometry.attributes.color.array.set(this.trailCol0); this.trail.geometry.attributes.color.needsUpdate = true; }
    this._trailBl = false;
    if (this.glyphs) { this.glyphs.dispose(); this.glyphs = null; }
  }

  // HOP TIMING: a ring on the snow under the falling ball closes onto the landing spot; it turns gold for the last hopPre seconds (jump NOW = a perfect hop).
  // After touchdown it flashes out (white; gold when the next jump was a perfect hop). A chain chip 'x3' rides beside the ball (never on it) while hopN >= 2.
  hopRing(dt) {
    const b = this.b, play = this.state === 'play' && this.countT <= 0 && !this.zip && !this.grind;
    let k = 0, hot = false, rad = 0;
    if (play && !this.grounded && b.vh < -1.5) {
      const surf = this.groundAt(b.s, b.u), h = b.h - surf, g = RCFG.gravity * (this.lowG ? 0.5 : 1);
      if (surf !== -Infinity && h > 0.1 && h < 6) {
        const tl = (b.vh + Math.sqrt(b.vh * b.vh + 2 * g * h)) / g;
        if (tl < 0.45) {
          k = 0.85; hot = tl <= RCFG.hopPre; rad = (1.15 + 3 * tl) * this.rShown; this.ringT = 0;
          this.track.toWorld(b.s, b.u, surf + 0.07, _v); this.track.frame(b.s, _f2); _q.setFromUnitVectors(Z_AXIS, _f2.up);
          this.ringPos = this.ringPos || new THREE.Vector3(); this.ringPos.copy(_v); this.ringQ = this.ringQ || new THREE.Quaternion(); this.ringQ.copy(_q);
        }
      }
    }
    if (!k && this.ringT > 0 && this.ringPos) { this.ringT -= dt; const f = Math.max(0, this.ringT / 0.3); k = 0.9 * f; rad = this.rShown * (1.15 + 2.4 * (1 - f)); hot = this.ringGold; }
    const HS = this.cosHop || { shape: 'ring', hot: 0xffe066, cool: 0xe8f6ff };
    if (k > 0 && !this.ring) {
      this.ring = new THREE.Mesh(hopGeometry(HS.shape), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false }));
      this.ring.renderOrder = 3; this.ring.frustumCulled = false; this.ctx.scene.add(this.ring);
    }
    if (this.ring) {
      const rg = hopGeometry(HS.shape);      // (cached per shape: the wardrobe pick can change between runs)
      if (this.ring.geometry !== rg) this.ring.geometry = rg;
      this.ring.visible = k > 0.01;
      if (k > 0.01) {
        this.ring.material.opacity = k; this.ring.material.color.setHex(hot ? HS.hot : HS.cool); this.ring.position.copy(this.ringPos);
        if (HS.spin) this.ring.quaternion.copy(this.ringQ).multiply(_qs.setFromAxisAngle(Z_AXIS, this.time * HS.spin));
        else this.ring.quaternion.copy(this.ringQ);
        this.ring.scale.setScalar(rad);
      }
    }
    // chain chip
    const n = play ? this.hopN : 0;
    if (n >= 2 && !this.chip) {
      const el = this.chip = document.createElement('div');
      el.style.cssText = 'position:fixed;left:0;top:0;z-index:31;pointer-events:none;white-space:nowrap;font-weight:900;font-size:clamp(24px,7vw,34px);line-height:1;letter-spacing:.02em;opacity:0;transition:opacity .15s;' +
        'text-shadow:0 3px 0 var(--ink,#17345c),2px 2px 0 var(--ink,#17345c),-2px 2px 0 var(--ink,#17345c),2px -2px 0 var(--ink,#17345c),-2px -2px 0 var(--ink,#17345c)';
      document.body.appendChild(el);
    }
    const c = this.chip;
    if (!c) return;
    if (n !== this._chipN) {
      this._chipN = n;
      if (n >= 2) { c.textContent = 'x' + n; c.style.color = n >= 7 ? '#ff9a3a' : n >= 4 ? '#ffe066' : '#ffffff'; c.style.transform = 'scale(1.35)'; this._chipPop = 0.12; }
    }
    c.style.opacity = n >= 2 ? '1' : '0';
    if (n >= 2) {
      if (this._chipPop > 0 && (this._chipPop -= dt) <= 0) c.style.transform = 'scale(1)';
      const W = window.innerWidth, H = window.innerHeight, bx = (ppView.x + 1) * 0.5 * W, by = (1 - ppView.y) * 0.5 * H, rp = ppView.ry * H * 0.5;
      c.style.left = (bx + rp + 12 > W - 70 ? bx - rp - 70 : bx + rp + 12) + 'px'; c.style.top = clamp(by - rp * 0.4, H * 0.25, H * 0.9) + 'px';
    }
  }

  sonicTick(dt) {
    if (this.level) return;
    const b = this.b;
    if (this.hopN === 0 && this.hopV > 0) this.hopV = Math.max(0, this.hopV - 1.2 * dt);
    if (this.gearT > 0) this.gearT -= dt;
    // hold-long jump: a finger still down 0.10 s after the take-off stretches the arc (peak 1.3 -> ~1.8 m, 0.61 -> ~0.74 s in the air)
    if (this.holdT > 0 && (this.holdT -= dt) <= 0 && !this.grounded && !this.zip && b.vh > 2 && this.ctx.input.down) {
      b.vh += 2.2; this.fovPunch(2); this.mistBurst(4, 0xffffff, 2, 0.8); this.ctx.audio.hop?.(0.3, 5); this.firstTag(8, 'SÜZÜL!', 1);
    }
    if (this.diveAir && this.grounded) { this.diveAir = false; this.mistBurst(10, 0xffffff, 5, 1.2); this.addMom(0.03); this.kick += 1; }      // a dive with nothing under it: a shock ring
    if (this.blastT > 0) {
      this.blastT -= dt; this.mom = Math.max(0, this.blastT / 6);
      if (this.blastT <= 0) { this.blastT = 0; this.mom = 0; this.ctx.audio.whoosh?.(); }
    } else if (this.mom > 0 && (this.momIdle += dt) > 4) this.mom = Math.max(0, this.mom - 0.03 * dt);
    this.blastLook(dt); this.hopRing(dt); this.diveCue(dt);
    const bl = this.blastT > 0 && this.camLoopK < 0.2, q = Math.round(this.mom * 50) + (bl ? 100 : 0);      // (inside a ring: no body.blast edge streaks / forced speed lines over the side view)
    if (q !== this._momQ) { this._momQ = q; this.ctx.ui.runnerMom?.(this.mom, bl); }
    // the Yeti falls back visibly while you blast; every 7-10 s of clean running it lunges into the bottom edge of the picture (visual only: this.gap never changes)
    this.yFall += ((this.mom >= 0.6 || this.blastT > 0 ? 3 : 0) - this.yFall) * Math.min(1, dt * 2);
    if (this.lungeT > 0) this.lungeT -= dt;
    else if ((this.lungeCd -= dt) <= 0) {
      this.lungeCd = 1;
      if (this.mom < 0.6 && this.blastT <= 0 && this.time > 6 && !this.boss && !this.zip && !this.grind && !this.jnNear && this.countT <= 0) {
        this.lungeT = 0.9; this.lungeCd = rand(7, 10); this.roar(true, true);
      }
    }
  }

  // The opening shot (first run): the Yeti bursts out of the powder behind the ball with a roar while the world waits, then the camera eases to the normal chase rig
  introRoar() {
    const { audio, platform } = this.ctx, y = this.yeti;
    audio.roar?.(1); platform.haptic('heavy');
    this.trauma = 0.5;
    if (y) { y.roar = 1; const ra = y.roarA; if (ra && !ra.isRunning()) { ra.reset().play(); ra.crossFadeFrom(y.runA, 0.12, false); } }
  }

  // front shot: the camera starts ahead of the ball looking back at the whole Yeti (hold), then swings round the ball into the chase rig (swing). introK = how front-facing (1 -> 0)
  introTick(rdt) {
    this.introE = this.introPin ?? this.introE + rdt;       // (real time, from the first frame: the world is frozen during the hold; introPin = a bench hook that holds the shot still)
    const quick = this.introK0 < 1, hold = quick ? 0.2 : 1.0, q = clamp((this.introE - hold) / (quick ? 0.3 : 0.9), 0, 1);
    this.introK = 1 - q * q * (3 - 2 * q);
    if (q >= 1) { this.introK0 = 0; this.introK = 0; }
  }

  // camera override while introK > 0: orbit the chase offset round the ball (180 deg -> 0), height / radius / look blend from the front pose
  introCam() {
    const b = this.b, k = this.introK, ph = Math.PI * k, bp = this.ctx.ball.group.position, rf = 1 - 0.28 * k, cs = Math.cos(ph), sn = Math.sin(ph);
    this.track.frame(b.s, _f2);
    _ax.copy(_v).sub(bp);
    const a = _ax.dot(_f2.tan), c = _ax.dot(_f2.right), h = _ax.dot(_f2.up) + (2.9 - _ax.dot(_f2.up)) * k;
    _v.copy(bp).addScaledVector(_f2.tan, (a * cs - c * sn) * rf).addScaledVector(_f2.right, (a * sn + c * cs) * rf).addScaledVector(_f2.up, h);
    _tp.copy(bp).addScaledVector(_f2.tan, -4.8).addScaledVector(_f2.up, 1.3);
    _look.lerp(_tp, k);
    _look.lerp(bp, sn * 0.25);       // mid-swing the ball stays in frame
  }

  roar(quiet = false, soft = false) {
    const { audio, platform } = this.ctx;
    if (audio.roar) audio.roar(soft ? 0.3 : quiet ? 0.45 : clamp((9 - this.gap) / 5, 0.5, 1));
    else { audio.bump(1); audio.crash(0.25); }
    if (!soft) platform.haptic('heavy');
    if (this.yeti) { this.yeti.roar = quiet ? 0.7 : 1; const ra = this.yeti.roarA; if (ra && !ra.isRunning()) { ra.reset().play(); ra.crossFadeFrom(this.yeti.runA, 0.12, false); } }
    this.trauma = Math.min(1, this.trauma + (soft ? 0.06 : quiet ? 0.15 : 0.3));
  }

  // RUSH chase: the Yeti is never a cropped scrap of fur. Far (gap > 9 m) he is not drawn and a face badge says how far; close, on a lunge,
  // a sprint of his or a stumble he rises head and shoulders into the bottom corner away from the ball, in front of the lens, looking at it.
  yetiClose() { return this.gap <= 9 || this.lungeT > 0 || this.stumbleT > 0 || this.pulseT > 0; }

  yetiPeeks() { return !this.level && !this.boss && !this.ride?.busy && this.introK <= 0 && this.state === 'play' && !(this.chaseK > 0.01) && !(this.baitT > 0); }

  /** after the camera: stand the Yeti in camera space (all scalars and scratch vectors: nothing allocated) */
  yetiPeek(dt) {
    const y = this.yeti, peeks = y && this.yetiPeeks(), close = peeks && this.yetiClose();
    if (peeks) {
      const want = this.b.u > 0.6 ? -1 : this.b.u < -0.6 ? 1 : y.side || 1;
      if (want !== y.side) { if (y.side && y.peek > 0.05) y.peek = 0; y.side = want; }      // (changing corner: he ducks and comes up on the other side, never across the lane)
      y.peek += ((close ? 1 : 0) - y.peek) * Math.min(1, dt * (close ? 9 : 5));
      y.group.visible = y.peek > 0.03;
    } else if (y) y.peek = 0;
    this.yetiBadge(peeks && this.gap < 13 && !close && y.peek < 0.05 && this.countT <= 0 && !this.tut && !this.hintOn);
    if (!peeks || !y.group.visible) return;
    const cam = this.ctx.camera, D = 2.4, vh = 2 * D * Math.tan(cam.fov * DEG / 2), vw = vh * cam.aspect, lk = this.lungeT > 0 ? Math.sin(Math.PI * (1 - this.lungeT / 0.9)) : 0;
    const share = 0.15 + 0.025 * lk, sc = (share * vh) / PEEK_H, sd = y.side;
    const cy = -1 + share + 0.075 - (1 - y.peek) * (2 * share + 0.1) + 0.012 * Math.sin(y.t * 9);
    const cx = sd * Math.max(0.3, 1 - (PEEK_W * sc) / (vw / 2) - 0.02);
    cam.updateMatrixWorld();
    const e = cam.matrixWorld.elements;
    _x.set(e[0], e[1], e[2]); _ax.set(e[4], e[5], e[6]); _v2.set(e[8], e[9], e[10]);      // the lens's right, up and backwards
    _v.copy(cam.position).addScaledVector(_v2, -D).addScaledVector(_x, cx * vw / 2).addScaledVector(_ax, cy * vh / 2);
    _q.setFromRotationMatrix(cam.matrixWorld);
    _q2.setFromAxisAngle(_s.set(0, 1, 0), -sd * 0.38);      // turned in toward the ball, eyes still on the player
    _q.multiply(_q2);
    _q2.setFromAxisAngle(_s.set(0, 0, 1), sd * 0.1);
    y.mesh.quaternion.copy(_q).multiply(_q2);
    y.mesh.scale.setScalar(sc * (1 + y.roar * 0.05));
    y.mesh.position.copy(_v).sub(_s.set(0, PEEK_Y, 0.5).multiplyScalar(sc).applyQuaternion(y.mesh.quaternion));
  }

  yetiBadge(on) {
    if (typeof document === 'undefined') return;
    let el = this._ybEl;
    if (!on) { if (el && this._ybOn) { this._ybOn = false; el.style.display = 'none'; } return; }
    if (!el) { el = this._ybEl = document.createElement('div'); el.className = 'rn-yeti'; el.innerHTML = YETI_FACE + '<b></b>'; document.body.appendChild(el); this._ybM = -1; }
    if (!this._ybOn) { this._ybOn = true; el.style.display = ''; }
    const m = Math.round(this.gap);
    if (m !== this._ybM && el.lastChild) { this._ybM = m; el.lastChild.textContent = m + ' m'; }
  }

  updateYeti(dt) {
    const y = this.yeti;
    const b = this.b;
    if (this.ride.busy) { y.rim.value = 0.45; this.avalanche.group.visible = false; this.ride.pose(dt); return; }
    // Only when it's really on the track (at the very start it would be clamped onto the start line, right in
    // front of the camera).
    // (It is also shown on the start line: the first metres extrapolate the track backwards so it looms right behind the ball.)
    // opening 3 s (visual only): it looms ~5 m in front of the camera, right behind the ball, so the first frames show what you run from
    let loom = 0, edge = 0, lk = 0;
    let gapV = this.gap + (this.baitBonus || 0);
    if (this.level) { loom = this.boss ? 0 : clamp(3.5 - this.time, 0, 1); if (loom > 0) gapV += (Math.min(gapV, this.camBackS - 5) - gapV) * loom; }
    else if (!this.boss) {
      // Rush (all visual: this.gap decides the game). Opening shot: 4.8 m behind the ball, full size, while the camera is low and wide. Then for the first
      // ~20 s it stays in the bottom edge of the picture instead of vanishing (breathing a little), lunges in every 7-10 s and falls back while you blast.
      loom = this.introK;      // (front shot: 5.8 m behind the ball, full size, facing the camera)
      edge = clamp((26 - this.time) / 6, 0, 1);
      lk = this.lungeT > 0 ? Math.sin(Math.PI * (1 - this.lungeT / 0.9)) : 0;
      if (edge > 0) gapV += (Math.min(gapV, this.camBackS - 4.3 + 0.9 * Math.sin(this.time * 1.9)) - gapV) * edge;
      if (lk > 0) gapV += (this.camBackS - 3.5 - gapV) * lk;       // (the lunge: it swells toward the camera at the bottom edge)
      gapV += this.yFall;
      if (loom > 0) gapV += (5.8 - gapV) * loom;
    }
    this.gapV = gapV;
    const ik = this.boss || this.level ? 0 : this.introK;
    y.rim.value = Math.max(ik, this.yetiPeeks() ? 0.45 : 0);
    const peeks = this.yetiPeeks();
    const show = !this.bossLv && (ik > 0 || this.state !== 'idle') && (this.boss ? this.b.s + this.boss.off > 1 : this.b.s - gapV > 1 || (gapV < 12 && this.b.s < 40));
    y.group.visible = show && !peeks;      // (peeking: yetiPeek decides, after the camera)
    this.avalanche.group.visible = show && !peeks && ik <= 0;
    if (!show && !peeks) return;
    y.t += dt;
    if (y.lit !== ik) { y.lit = ik; y.mat.color.copy(y.tint).multiplyScalar(1 + 1.4 * ik); }   // (the opening shot faces him with the sun behind: a fill light, or the first thing a player sees is a dark lump)
    // life: the sprint (YETİ KOŞUSU) / a roar / a close chase make it run harder, pulse and glow (all scalars: no allocation, the glow is one emissive colour)
    y.spr += ((this.pulseT > 0 ? 1 : 0) - y.spr) * Math.min(1, dt * 5);
    y.roar = Math.max(0, y.roar - dt * 2.2);
    const heat = Math.max(y.spr * 0.8, y.roar, clamp((9 - this.gap) / 5, 0, 0.6));
    if (Math.abs(heat - y.heat) > 0.01) { y.heat = heat; y.mat.emissive.setRGB(0.03 + 0.2 * heat, 0.035, 0.06); }
    if (this.gap < 7 && this.state === 'play') this.ctx.ball.emote('scared', 0.35, 3);   // the Yeti is close
    if (this.boss) this.avalanche.group.visible = false;
    if (peeks) { if (y.mixer) { y.runA.timeScale = 1 + 0.5 * y.spr; y.mixer.update(dt); } return; }
    const gs = this.boss ? b.s + this.boss.off : b.s - Math.max(-0.5, gapV);
    const eat = this.baitT > 0 ? Math.min(1, (3 - this.baitT) * 5, this.baitT * 5) : 0;
    const tr = this.track;
    tr.frame(Math.max(0, gs), _f);
    // The Yeti tracks your lane with a lag and bounds along.
    // Close to the camera it must never wall off the screen, the ball or its lane: it slides to the far side of the track and
    // shrinks so it fills at most ~20% of the view height (threat is the red vignette, the roar and the shake, not a pink wall).
    // dCam = metres from the camera along the track; the camera sits camUpH above the road.
    let fit = 1, uT = this.boss ? this.boss.yu : b.u;
    if (!this.boss) {
      const dCam = this.camBackS - gapV;
      const d3 = Math.hypot(dCam, this.camUpH);
      const open = clamp((2.8 - this.time) / 1.2, 0, 1);       // the opening ~2 s: the Yeti is bigger and further inside the lane, so the first frames show what chases you
      const calm = clamp((gapV - 6) / 3, 0, 1) * clamp((this.time - 2.5) / 2.5, 0, 1);      // not close (gap > ~9 m) after the opening 5 s: the claw shrinks and slides off the lane edge instead of cropping the bottom corner
      const fr = this.level ? (0.09 + 0.05 * loom) * (1 - 0.5 * calm) * (1 + 0.15 * open) * 0.6 : 0.054 + 0.07 * edge + 0.075 * lk + 0.03 * loom;       // (share of the view height: a corner at normal play, ~12% on the edge, 20% on a lunge, ~30% in the opening shot)
      fit = yetiFit(d3, this.ctx.camera.fov, RCFG.yetiH, fr);   // (the opening 3 s: a bigger shape, so the first frame shows what chases you)   // (14% of the view height at most: the head never fills the bottom corner)
      const side = b.u > 0.01 ? -1 : 1, hw = (tr.halfWidth(Math.max(0, gs)) || 3.8) - 0.3;
      uT = clamp(b.u + side * (3.4 - (this.level ? 0.8 : 1.2) * loom + 1.2 * calm + 1.4 * open) * (this.level ? yetiSide(dCam) : Math.max(yetiSide(dCam), loom)), -hw - 1.2 - 1.2 * calm, hw + 1.2 + 1.2 * calm);
      if (dCam < 1.5 && ik <= 0) y.group.visible = false;      // right under / behind the camera: out of the picture anyway (and no draw call)
      if ((dCam < 5 && ik <= 0) || this.state === 'dying' || this.state === 'over') this.avalanche.group.visible = false;   // (the death view sits in front of the powder wall: it used to fill the screen white)   // its powder wall sits 6 m behind the Yeti: behind the camera too (3 draw calls saved while the Yeti is far)
    }
    if (ik > 0) {
      fit += (1.03 - fit) * ik * ik;
      uT += (0.65 - uT) * ik;
    }
    y.u += (uT - y.u) * (ik > 0 || this.time < 0.3 ? 1 : Math.min(1, dt * 2.5));   // (it starts already on its side of the track)
    if (y.mixer) { y.runA.timeScale = 1 + 0.5 * y.spr; y.mixer.update(dt); }
    if (y.mat.userData.pulse) y.mat.emissiveIntensity = 1 + y.mat.userData.pulse * Math.sin(this.time * 3.5);      // (YETI skins with a glow breathe)
    const hz = 7 + 4 * y.spr, run = Math.abs(Math.sin(y.t * hz)) * (1 - eat) * (1 + 0.5 * y.spr);
    const sf = tr.surfaceAt(gs, y.u);
    tr.toWorld(Math.max(0, gs), y.u, Math.max(0, sf === -Infinity ? 0 : sf) + run * 0.8, _v);
    if (gs < 0) _v.addScaledVector(_f.tan, gs);       // behind the start line: follow the tangent back
    _x.copy(_f.right).negate();
    _m.makeBasis(_x, _f.up, _f.tan);
    _q.setFromRotationMatrix(_m);
    // Lean in and pump: tilt forward with the stride.
    const lean = 0.25 + 0.2 * y.spr + Math.sin(y.t * hz) * (0.08 + 0.05 * y.spr) * (1 - eat) + eat * (0.55 + Math.sin(y.t * 16) * 0.12);   // head down, chomp chomp (more forward at a sprint)
    _q2.setFromAxisAngle(_ax.set(1, 0, 0), lean);
    y.mesh.quaternion.copy(_q).multiply(_q2);
    y.mesh.position.copy(_v);
    if (this._introPuff) { this._introPuff = false; for (let i = 0; i < 14; i++) { const c = Math.cos(i * 0.45), k = -1.8 - Math.abs(Math.sin(i * 0.45)) * 1.4; this.ctx.fx.puff(_v.x + _f.right.x * c * 1.4 + _f.tan.x * k, _v.y + 0.3 + (i % 3) * 0.5, _v.z + _f.right.z * c * 1.4 + _f.tan.z * k, _f.right.x * c * 3 - _f.tan.x * 2, 2.2, _f.right.z * c * 3 - _f.tan.z * 2, 1.1 + (i % 4) * 0.2, 1.1, 0xffffff, 0.7); } }      // (the opening shot: it bursts out of the powder behind it: a ring round it veiled the Yeti like a ghost)
    const rp = y.roar * (0.12 + 0.06 * Math.sin(y.t * 30));     // roar: a quick swell that rings out
    y.fit += (fit - y.fit) * (this.time < 0.3 || ik > 0 ? 1 : Math.min(1, dt * 6));   // (the first frame is already the small shape)
    const sc = y.scale * y.fit * (1 + Math.sin(y.t * 14) * 0.03 + eat * Math.sin(y.t * 16) * 0.06 + rp);
    y.mesh.scale.set(sc, sc * (1 - run * 0.06 - eat * Math.abs(Math.sin(y.t * 8)) * 0.12 + rp * 0.4), sc);

    // A wall of powder rolls behind it.
    const av = this.avalanche;
    av.t += dt;
    const as = gs - 6;
    tr.frame(Math.max(0, as), _f);
    if (as < 0) _f.pos.addScaledVector(_f.tan, as);
    const nv = av.meshes.length, kv = this._kv || (this._kv = [0, 0, 0]); kv[0] = kv[1] = kv[2] = 0;      // (reused: no per-frame array)
    for (let i = 0; i < av.count; i++) {
      const row = i % 3, vi = ((i / 3) | 0) % nv;
      const col = Math.floor(i / 3);
      const u = (col / (av.count / 3 - 1) - 0.5) * 20;
      const bob = Math.sin(av.t * 3 + i * 1.7) * 0.6;
      const size = 2 + ((i * 37) % 11) / 11 * 1.6 - row * 0.4;
      _v.copy(_f.pos).addScaledVector(_f.right, u).addScaledVector(_f.up, 1 + row * 2.2 + bob).addScaledVector(_f.tan, -row * 1.8);
      _q.setFromAxisAngle(_f.right, av.t * 2 + i);
      _s.setScalar(size);
      _m.compose(_v, _q, _s);
      av.meshes[vi].setMatrixAt(kv[vi]++, _m);
    }
    for (let v = 0; v < nv; v++) { av.meshes[v].count = kv[v]; av.meshes[v].instanceMatrix.needsUpdate = true; }
  }

  /** a Sonic ring came into view: ring centre (mean of the entry / exit circle centres: the ring drifts sideways one road width) and the side to watch from:
   *  the one AWAY from the drift (the exit pass lies farther from the lens). On the drift side the near road wall of the shifted pass hides the ball at 3 and 9 o'clock. */
  loopRig(L) {
    const tr = this.track, R = L.R;
    this.camSw = this.camLoopK > 0 && this.camLoop ? 0 : 1;      // (still up on the ring before: glide over from it)
    if (this.camSw < 1) { this.camFrom[0].copy(this.camAim); this.camFrom[1].copy(this.camSide); this.camFrom[2].copy(this.camWait); }
    this.camLoop = L;
    tr.frame(L.s0, _f2); _lc.copy(_f2.pos); _v2.copy(_f2.pos); _lc.addScaledVector(_f2.up, R);
    tr.frame(L.s1, _f2); _lc.add(_f2.pos).addScaledVector(_f2.up, R).multiplyScalar(0.5);
    _v2.subVectors(_f2.pos, _v2);
    tr.frame((L.s0 + L.s1) * 0.5, _f2); _ls.copy(_f2.right); _ls.y = 0; _ls.normalize(); this.camLT.copy(_f2.tan); this.camLT.y = 0; this.camLT.normalize();
    if (_v2.dot(_ls) > 0) _ls.negate();
    this.camLS.copy(_ls);
    this.camLC.copy(_lc);
  }

  /** The last word on the framing, in the camera's own space (so it holds for any roll): the ball is never near the top or under the bottom edge; inside a ring blend it
   *  also stays mid-width, and in a corkscrew it sits still while the world turns round it. Soft limits: nothing to see until the ball nears one. */
  keepBall(lk) {
    const cam = this.ctx.camera, th = Math.tan(cam.fov * 0.00872665), tw = th * cam.aspect, e = lk * lk * (3 - 2 * lk), k = this.camCorkK;
    cam.updateMatrixWorld();
    cam.worldToLocal(_v2.copy(this.ctx.ball.group.position));
    const d = -_v2.z;
    if (d < 0.1) return;
    const x = _v2.x / (d * tw), y = _v2.y / (d * th);
    const xMax = lerp(lerp(0.7, 0.4, Math.min(1, 4 * lk)), 0.85, smooth01((lk - 0.6) / 0.4));
    const wx = lerp(softLimit(x, xMax * 0.65, xMax), x * 0.3, k);
    const wy = lerp(y < 0 ? -softLimit(-y, 0.48 + 0.25 * e, 0.6 + 0.25 * e) : softLimit(y, 0.05 + 0.5 * e, 0.35 + 0.5 * e), -BALL_Y, k);
    if (wx !== x) cam.rotateY(Math.atan(wx * tw) - Math.atan(x * tw));
    if (wy !== y) cam.rotateX(Math.atan(y * th) - Math.atan(wy * th));
  }

  // The chase camera rides the path (exactly `camBackS` behind the ball along the track — no world-space lag, so it never
  // cuts corners into banks), looks at a point 12-18 m AHEAD on the track, tilts at most 25° on banked sections (it only
  // follows the track fully where the track itself turns upside down), climbs on high curvature / steep pitch and keeps
  // the ball in the lower-middle of the screen. Hit-stop freezes its filters with the world.
  updateCamera(dt, snap = false) {
    const b = this.b;
    const tr = this.track;
    const r = this.rShown;
    const cam = this.ctx.camera;
    const playing = this.state === 'play';
    const dying = this.state === 'dying' || this.state === 'over';
    const cdt = this.hitStop > 0 ? dt * 0.06 : dt;      // camera filters freeze with the world during hit-stop
    const speedK = clamp((b.vs - RCFG.startSpeed) / (RCFG.refSpeed - RCFG.startSpeed), 0, 1);

    // When the Yeti closes in, the camera climbs and looks down so it looms at the bottom of the screen
    // (Temple Run style) instead of blocking the view. Rises slowly, falls quickly.
    const close = playing ? clamp((10 - this.gap) / 5, 0, 1) : 0;
    this.closeK += (close - this.closeK) * (snap ? 1 : Math.min(1, cdt * (close > this.closeK ? 1.5 : 4)));

    // What kind of ground is the ball on? (round sections / sharp curves / steep pitch need a higher, longer view)
    const pc = tr.pieceAt(b.s);
    const kind = pc ? pc.kind : '';
    this.camRoundK += ((ROUND_KINDS.has(kind) ? 1 : 0) - this.camRoundK) * kfil(snap, cdt, 3);
    const curv = Math.abs(tr.curvature(b.s + 6));
    const curvK = clamp(curv / 0.045, 0, 1);
    tr.frame(b.s + 10, _f2);
    const pitchK = clamp((Math.abs(_f2.tan.y) - 0.25) / 0.45, 0, 1);
    const cornerT = this.jnJ && b.s >= this.jnJ.s - 12 && b.s <= this.jnJ.s + 18 || this.forkS > 0 && b.s >= this.forkS - 12 && b.s <= this.forkS + 18 ? 1 : 0;
    this.cornerK += (cornerT - this.cornerK) * kfil(snap, cdt, 8);

    // Helix / corkscrew: ride on the inside of the turn, close behind and low, so the camera never swings out into terrain or an upper pass.
    const helT = kind === 'helix' || kind === 'corkscrew' ? 1 : 0;
    this.camHelixK += (helT - this.camHelixK) * kfil(snap, cdt, 4);
    const hk2 = this.camHelixK;
    let inside = 0;
    if (hk2 > 0.01) { tr.frame(b.s - 4, _f2); _x.copy(_f2.tan); tr.frame(b.s + 8, _f2); _ax.copy(_f2.tan).sub(_x); tr.frame(b.s, _f2); inside = clamp(_ax.dot(_f2.right) * 12, -1, 1); }
    this.camInK += (inside - this.camInK) * kfil(snap, cdt, 3);
    // One steady rig: height and distance follow only the ball's size and the width of the screen. A surge lets the ball run ahead of the lens a little (evK), nothing else moves it.
    const wide = cam.aspect > 1 ? 1.18 : 1;
    let backT = (7.8 + r * 2.4 + 1.6 * this.evK) * wide;
    let upT = (4.7 + r * 1.3 + this.closeK * 0.5 + this.camRoundK * 0.8 + pitchK * 0.8) * wide;
    const dk = this.state === 'dying' && this.cause !== 'fall' ? clamp(this.deadT / 0.9, 0, 1) : 0;   // death pull-back: ease back and up
    if (dk > 0) { const e = dk * dk * (3 - 2 * dk); backT += 5 * e; upT += 3 * e; }
    let laT = 13 - 3 * this.cornerK;       // through a sharp corner: look a little shorter, swing a little slower
    if (hk2 > 0.001) { backT += (5.6 + r * 1.8 - backT) * hk2; upT += (Math.min(upT, 2.9 + r * 1.1) - upT) * hk2; laT += (8 - laT) * hk2; }      // (a touch higher and further ahead than before: the turn's track stays in view instead of a green flank)
    if (kind === 'tube') { upT = Math.min(upT, 4.6); backT = Math.min(backT, 7); }   // stay inside the 5.6 m tube (axis 4 m up)
    ncOn.value = kind === 'tube' ? 0 : 1;      // (nearfade.js nearCut: the tube's walls ARE the view)
    // Sonic ring (11-16 m): from ~1 s before it until ~0.8 s after it the camera leaves the chase rig and watches from the SIDE (see below); the chase framing itself is untouched.
    const lv = Math.max(1, b.vs / 32), pa = tr.pieceAt(b.s + 32 * lv), lpC = pc && pc.loop && b.s < pc.loop.s1 + 12 * lv ? pc : null, at = !dying ? (lpC || (pa && pa.loop ? pa : null)) : null;
    let ring = at && b.s > at.loop.s0 - 32 * lv && b.s < at.loop.s1 - 6 * lv ? at.loop : null;
    const two = this.camLoop && !dying ? tr.pieceAt(this.camLoop.s1 + 30)?.loop : null;      // DOUBLE LOOP: the side view stays up and glides on to the second ring
    if (two && two !== this.camLoop && this.camLoopK > 0 && b.s > this.camLoop.s1 - 12 * lv && b.s < two.s1 - 12 * lv) ring = two;
    if (!ring && !dying && this.camLoopK > 0 && this.camLoop && b.s < this.camLoop.s0 && b.s > this.camLoop.s0 - 60) ring = this.camLoop;      // (already gliding over to it)
    const loopT = ring ? 1 : 0;
    this.camLoopK = snap ? loopT : clamp(this.camLoopK + (loopT ? cdt / LOOP_IN : -cdt / LOOP_OUT), 0, 1);      // (a fixed glide: an exponential one started as a whip)
    if (ring && this.camLoop !== ring) this.loopRig(ring);
    const lk = this.camLoopK;
    backT *= this.ride.camK; upT *= this.ride.camK;      // (on the Yeti: 25 % farther out)
    this.camBackS += (backT - this.camBackS) * kfil(snap, cdt, 5);
    this.camUpH += (upT - this.camUpH) * kfil(snap, cdt, 5);
    this.camLa += (laT - this.camLa) * kfil(snap, cdt, 5);
    this.camU += (b.u * 0.45 + this.camInK * hk2 * 1.6 - this.camU) * kfil(snap, cdt, 9);
    if (this.camLookBiasT > 0) this.camLookBiasT -= dt;
    const biasT = this.camLookBiasT > 0 ? this.camLookBias : 0;
    this.camLookU += (b.u * 0.5 + biasT - this.camLookU) * kfil(snap, cdt, 6);

    const camS = Math.max(0, b.s - this.camBackS);
    tr.frame(camS, _f);
    // Camera "up": a stable blend, 70% world up + 30% the track's up, with the roll clamped to 12 deg. A banked or twisted
    // track can't flip or roll the view, and the camera's height / look offsets use this up too (not the track's own up,
    // which on a steep bank would park the camera off the side of the track).
    _x.copy(WORLD_UP).multiplyScalar(0.7).addScaledVector(_f.up, 0.3);
    if (_x.lengthSq() < 1e-6) _x.copy(WORLD_UP); else _x.normalize();
    const rollA = Math.acos(clamp(WORLD_UP.dot(_x), -1, 1));
    if (rollA > MAX_ROLL) {
      _ax.crossVectors(WORLD_UP, _x);
      const sA = _ax.length();
      if (sA > 1e-4) { _ax.multiplyScalar(1 / sA); _x.copy(WORLD_UP).applyAxisAngle(_ax, MAX_ROLL); }
    }
    _upC.copy(_x);
    // Corkscrew: the road rolls a full turn, so a camera above it in the world ends up on the wrong side of an upside-down deck (the road hides the ball): ride on the ball's side (the track's own up), the horizon stays level
    this.camCorkK += ((kind === 'corkscrew' && !dying ? 1 : 0) - this.camCorkK) * kfil(snap, cdt, 6);
    if (this.camCorkK > 0.001) _upC.lerp(_f.up, this.camCorkK).normalize();
    const camH = dying && this.cause === 'fall' ? Math.max(b.h + this.camUpH, -6) + this.camUpH * 0.5 : Math.max(b.h * 0.5, 0) + this.camUpH;
    tr.toWorld(camS, this.camU, 0, _v);
    _v.addScaledVector(_upC, camH);           // always above the ball's side of the track, never off to a bank's side
    if (lk > 0.001 && this.camLoop) {
      // Side view of the ring: the whole circle in frame, the ball going round it. Distance from the lens (the ring plus a margin must fit the narrower screen side), at the ring's height.
      const e = lk * lk * (3 - 2 * lk), R = this.camLoop.R, th = Math.tan(cam.fov * 0.00872665) * Math.min(1, cam.aspect);
      const D = clamp((R * 1.15 + 1.0) / th, 24, 90);      // (the ring fills the narrow side: the ball, ~R/13, is as big as a whole ring in frame allows)
      const cl = this.camLoop;
      this.camSw = snap ? 1 : Math.min(1, this.camSw + cdt / 1.5);
      const sw = this.camSw * this.camSw * (3 - 2 * this.camSw), F = this.camFrom;
      this.camAim.copy(this.camLC); this.camSide.copy(this.camLS);
      _ax.copy(this.camLT).multiplyScalar(-1.2 * R * clamp((cl.s0 + 2 - b.s) / 18, 0, 1));      // before a ring the lens waits behind the ball's end of the road: the ring's near wall never stands between lens and ball (double loop)
      this.camWait.copy(_ax);
      if (sw < 1) { this.camAim.lerpVectors(F[0], this.camLC, sw); this.camSide.lerpVectors(F[1], this.camLS, sw).normalize(); this.camWait.lerpVectors(F[2], _ax, sw); }
      _tp.copy(this.camAim).addScaledVector(this.camSide, D).add(this.camWait); _tp.y += 0.35 * R + 0.12 * D;   // + a lens lift that grows with the distance: a hill brow between a far lens and the far ball (r 7-9 px) hid it in ~1 of 4 Rush runs
      _v.lerp(_tp, e);
      // the blend in and out never swings the lens away from the ball faster than the view closes in (a speck 60 m away is lost): the distance grows with e^3 up to the full side view
      _ax.subVectors(_v, this.ctx.ball.group.position); _tp.x = 12 + (D + 2 * R - 12) * e * e * e;
      if (_ax.length() > _tp.x) _v.copy(this.ctx.ball.group.position).addScaledVector(_ax.normalize(), _tp.x);
      _x.lerp(WORLD_UP, e).normalize();
    }
    const spK = Math.max(hk2, this.camCorkK);
    if (spK > 0.01 && !dying) {      // helix / corkscrew ride close behind: the ball's screen radius stays <= 5% of the screen height (it filled a third of the width and hid the lane)
      const bp = this.ctx.ball.group.position;
      _ax.subVectors(_v, bp); const d = _ax.length(), fr = r / (Math.max(0.1, d) * Math.tan(cam.fov * 0.00872665)) * 0.5;
      if (fr > SP_RMAX) _v.copy(bp).addScaledVector(_ax, 1 + (fr / SP_RMAX - 1) * spK);
    }
    this.chaseK += ((this.chase && !dying && playing ? 1 : 0) - this.chaseK) * kfil(snap, cdt, 3);
    const ck = this.chaseK;
    if (ck > 0.001) {      // BOULDER CHASE: the lens swings round to 24 m ahead of the ball and looks back at it, the rock rolling in behind
      const e = ck * ck * (3 - 2 * ck);
      tr.toWorld(b.s + 24, b.u * 0.5, 0, _tp); _tp.addScaledVector(_upC, 7 + Math.max(b.h, 0) * 0.5);
      _v.lerp(_tp, e);
    }
    if (pc && (lk > 0.001 || ROUND_KINDS.has(kind) || dying || (playing && b.s > 30)) && this.env?.groundAt) {   // (also while playing past 30 m: a hill flank beside the chase camera filled a Rush frame with flat green; not at the start: the path is not there yet; dying: the death pull-back must not end up inside a slope wall = a white screen)
      // Safety net: never below the terrain under the camera (+2 m), at most 6 m of correction.
      const gy = this.env.groundAt(_v.x, _v.z, b.s);
      const lift = gy !== null && _v.y < gy + 2 ? Math.min(6, gy + 2 - _v.y) : 0;
      this.camLift = snap ? lift : (this.camLift || 0) + (lift - (this.camLift || 0)) * (1 - Math.exp(-cdt * (lift > (this.camLift || 0) ? 14 : 3)));      // (eased: a hill flank coming and going shook the view in the bends)
      _v.y += this.camLift;
    }
    if (dying && this.cause !== 'fall' && this.yeti?.group?.visible) {
      // never inside the Yeti's bounding sphere: push the camera out (and a touch up), and keep ball + Yeti both in frame
      const gsY = b.s - Math.max(-0.5, this.gap + (this.baitBonus || 0));
      tr.toWorld(gsY, b.u, 0, _yp); tr.frame(gsY, _f2); _yp.addScaledVector(_f2.up, 2);
      const YR = 4.2, dx = _v.x - _yp.x, dy = _v.y - _yp.y, dz = _v.z - _yp.z, dl = Math.hypot(dx, dy, dz) || 1e-3;
      if (dl < YR) { const k = YR / dl; _v.set(_yp.x + dx * k, _yp.y + dy * k + (YR - dl) * 0.5, _yp.z + dz * k); }
    }
    if (dying && this.cause !== 'fall' && this.cause !== 'yeti') {
      // the death view never drifts so far that the ball is a speck: >= ~40 px on a 390x844 screen (distance <= ~30 radii)
      const bp = this.ctx.ball.group.position, dx = _v.x - bp.x, dy = _v.y - bp.y, dz = _v.z - bp.z, dl = Math.hypot(dx, dy, dz) || 1e-3, mx = 30 * Math.max(0.3, b.r);
      if (dl > mx) _v.set(bp.x + dx * mx / dl, bp.y + dy * mx / dl, bp.z + dz * mx / dl);
    }
    if (dying && this.cause !== 'fall') {
      // pitch cap: the horizon stays in the upper half (never a view straight down at the ground): the camera backs off horizontally instead of tilting away from the ball
      const bp = this.ctx.ball.group.position, dx = _v.x - bp.x, dz = _v.z - bp.z, dy = _v.y - bp.y, hd = Math.hypot(dx, dz), need = dy / (0.6 * Math.tan(cam.fov * 0.00872665));
      if (dy > 0 && hd < need) { if (hd > 0.05) { _v.x = bp.x + dx * need / hd; _v.z = bp.z + dz * need / hd; } else { tr.frame(b.s, _f2); _v.x = bp.x - _f2.tan.x * need; _v.z = bp.z - _f2.tan.z * need; } }
    }
    // Look target: a point on the track ahead (the lead term cancels the filter's lag at speed).
    const laS = b.s + this.camLa + (snap ? 0 : b.vs * 0.1);
    tr.toWorld(laS, this.camLookU, 0, _look);
    _look.addScaledVector(_upC, Math.max(b.h * 0.6, 0) + 2);
    // Keep the ball horizontally centred: on a curve the track point ahead drifts sideways of the camera->ball line, so the
    // horizontal look direction is blended (85%) toward the camera->ball line, extended past the ball by camLa.
    if (!dying && lk < 0.5 && this.chaseK < 0.5) {
      tr.toWorld(b.s, cam.aspect > 1 ? this.camU : b.u, 0, _tp);      // (wide screen: aim short of the ball, so a lane change moves it)
      const dx = _tp.x - _v.x, dz = _tp.z - _v.z, dl = Math.hypot(dx, dz);
      if (dl > 0.5) { const e = (dl + this.camLa) / dl, bx = _v.x + dx * e, bz = _v.z + dz * e, w = 0.85 * (1 - 2 * lk); _look.x += (bx - _look.x) * w; _look.z += (bz - _look.z) * w; }
    }
    if (lk > 0.001) { const e = lk * lk * (3 - 2 * lk); _tp.copy(this.ctx.ball.group.position).lerp(this.camAim, e); _look.lerp(_tp, Math.min(1, lk * 3)); }      // (on the way to the side view the lens first locks on the ball, then opens to the whole ring)
    if (ck > 0.001) { _tp.copy(this.ctx.ball.group.position).addScaledVector(_upC, 1.5); tr.toWorld(b.s - 3, b.u, 0, _ax); _ax.addScaledVector(_upC, 2.2 + Math.max(b.h * 0.7, 0)); _look.lerp(_ax, ck * ck * (3 - 2 * ck)); }
    if (dying) {
      _look.copy(this.ctx.ball.group.position);
      if (this.cause === 'yeti' && this.yeti?.group?.visible) _look.lerp(_yp, 0.3 * clamp(this.deadT / 0.6, 0, 1));
    }
    // PITCH: the ball rests at the same height of the screen (BALL_Y) whatever the road, the speed or the lens do; a jump lifts it a little (the lens follows half the height).
    const steady = !dying && this.introK <= 0.001 ? (1 - Math.min(1, lk * 2)) * (1 - Math.min(1, ck * 2)) : 0;
    if (steady > 0) {
      tr.toWorld(b.s, b.u, r + 0.55 * Math.max(0, b.h), _tp);
      const hd = Math.hypot(_tp.x - _v.x, _tp.z - _v.z), dir = Math.hypot(_look.x - _v.x, _look.z - _v.z), th = Math.tan(cam.fov * 0.00872665);
      const ang = Math.atan2(_v.y - _tp.y, Math.max(1, hd)) - Math.atan(BALL_Y * th);
      this.camPitch = snap || this.camPitch === undefined ? ang : this.camPitch + (ang - this.camPitch) * (1 - Math.exp(-cdt * 7));
      _look.y += (_v.y - Math.tan(clamp(this.camPitch, -0.35, 0.9)) * dir - _look.y) * steady;
    }
    if (this.introK > 0.001 && !dying) this.introCam();
    this.camPos.copy(_v);
    // (the DIRECTION is smoothed, not a point in the world: a point lags behind by metres at speed and swung with every bend)
    _ax.copy(_look).sub(_v).normalize();
    if (snap || !this.camDir) (this.camDir ||= new THREE.Vector3()).copy(_ax); else {
      _tp.copy(this.camDir);
      this.camDir.lerp(_ax, 1 - Math.exp(-cdt * (9 - 3 * this.cornerK + 40 * lk))).normalize();
      const turn = lk > 0.001 && !dying ? _tp.angleTo(this.camDir) : 0, most = LOOP_TURN * cdt;
      if (turn > most) this.camDir.copy(_tp.lerp(this.camDir, most / turn)).normalize();      // (the ring view swings in, it never whips)
    }
    this.camLook.copy(_v).addScaledVector(this.camDir, 20);
    this.camUp.lerp(_x, snap ? 1 : 1 - Math.exp(-cdt * (7 + 9 * lk)));
    if (this.camUp.lengthSq() < 1e-4) this.camUp.copy(_x);       // (a half-turn between two opposite "ups" would cancel to nothing)
    this.camUp.normalize();
    cam.position.copy(this.camPos);
    cam.up.copy(this.camUp);
    cam.lookAt(this.camLook);
    // Lean into lane changes a touch (≤ 3°) and into a committed turn.
    if (this.jnLeanT > 0) this.jnLeanT -= dt;
    const lean = this.jnLeanT > 0 ? this.jnLean * (this.jnLeanT / 0.45) : 0;
    this.tilt += (clamp(-b.vu * 0.006 - lean * 0.35, -0.052, 0.052) - this.tilt) * Math.min(1, dt * 8);     // <= 3 degrees
    cam.rotateZ(this.tilt);
    const calm = calmMotion(), sf = speedK * (playing && lk < 0.2 && hk2 < 0.2 ? 1 : 0);
    // look into the bend (the view yaws up to ~3 deg toward it) and bank into it (<= 2.3 deg), fading in with speed
    tr.frame(b.s, _f2); _tp.copy(_f2.right); tr.frame(b.s + 14, _f2);
    this.camTurn += (calm ? 0 : clamp(_f2.tan.dot(_tp), -0.6, 0.6) * sf - this.camTurn) * kfil(snap, cdt, 3);
    cam.rotateY(-this.camTurn * 0.08); cam.rotateZ(-this.camTurn * 0.04);
    // boost: pull back, then surge past home and settle (a damped swing along the view); landing: a quick duck; top speed: a faint rumble
    this.surgeT += dt; this.dip *= Math.exp(-9 * dt);
    const sg = calm ? 0 : 0.6 * Math.sin(this.surgeT * 11) * Math.exp(-this.surgeT * 3) * (this.surgeT < 1.5 ? 1 : 0);
    if (sg || this.dip > 0.01) {
      _ax.subVectors(this.camLook, cam.position).normalize();
      cam.position.addScaledVector(_ax, -sg).addScaledVector(_upC, -0.5 * this.dip * (calm ? 0 : 1));
    }
    if (playing && this.introK <= 0.001 && ck <= 0.001) this.keepBall(lk);
    if (playing || dying) { cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); _v2.copy(this.ctx.ball.group.position).applyMatrix4(cam.matrixWorldInverse); const dp = -_v2.z; _v2.applyMatrix4(cam.projectionMatrix); const th = Math.tan(cam.fov * 0.00872665); if (playing) nfBall.value.set(_v2.x, _v2.y, dp, r / (dp * th)); ppView.on = dp > 0.5 && this.ctx.ball.group.visible; ppView.st = this.state + (dying ? ':' + this.cause : '') + (this.camLoopK > 0.3 ? ':ring' : ''); ppView.r = r; ppView.x = _v2.x; ppView.y = _v2.y; ppView.d = dp; ppView.th = th; ppView.ry = r / (dp * th); ppView.asp = cam.aspect; ppView.hy = Math.tan(Math.asin(cam.matrixWorld.elements[9])) / th; tr.toWorld(b.s + 150, 0, 0, _v2); _v2.project(cam); ppView.vy = _v2.y; ppView.vs = b.vs; } else ppView.on = false;
    // A pickup can happen at the apex of a jump. Let the falling ball push
    // the label down without snapping the text back up on the next jump.
    if (playing && this._tagEl && ppView.on && this.time < this.tagT + 0.65) {
      const H = window.innerHeight;
      const bottom = (1 - ppView.y + ppView.ry) * H * 0.5;
      const top = (1 - ppView.y - ppView.ry) * H * 0.5;
      if (this._tagBottom && bottom + this._tagClear > this._tagY) {
        this._tagY = Math.ceil(bottom + this._tagClear);
        this._tagEl.style.top = this._tagY + 'px';
      }
      if (this._tagY > H * 0.98 || (!this._tagBottom && top < this._tagY + 25)) this._tagEl.style.visibility = 'hidden';
    }
    // set pieces seen from the side (ring, corkscrew): a banner that would land on the ball moves down; lane warnings stay off
    const sp = playing && (lk > 0.05 || this.camCorkK > 0.3 || hk2 > 0.3);      // (helix too: its pulled-back lens put the ball where the lane warning sits)
    if (sp && !this.setPiece) this.ctx.ui.laneWarnClear?.();
    this.setPiece = sp;
    const spLow = this.setPiece && ppView.y > 0.02 ? 1 : 0;
    if (spLow !== this.spLow) { this.spLow = spLow; this.ctx.ui.bannerLow?.(spLow); }
    if (!playing || dying) nfBall.value.z = 0;   // (the shaders in nearfade.js fade what sits between camera and ball)
    // Trauma shake: smooth rotational noise that keeps running through hit-stop (peaks ≈ 3° at trauma 1).
    if (!snap && this.trauma > 0) {
      const a = Math.min(1, this.trauma) ** 2 * (calmMotion() ? 0.25 : 0.6), t = (this.shakeClock += dt);
      cam.rotateX(a * 0.035 * (Math.sin(t * 23.1) + 0.5 * Math.sin(t * 41.7)));
      cam.rotateY(a * 0.035 * (Math.sin(t * 19.3 + 1) + 0.5 * Math.sin(t * 37.9)));
      cam.rotateZ(a * 0.02 * Math.sin(t * 17.7 + 2));
      this.trauma = Math.max(0, this.trauma - dt * 1.8);
    }
    // FOV: a small speed widening plus unfiltered kicks (smash, near-miss, boost, speed steps). (Small on purpose: a steadily wide lens shrinks everything and takes away more
    // optical flow than the speed adds; the lens opens for events: a sprint, a BLAST, a turbo.)
    if (this.kick > 8) this.kick = 8;
    this.kick *= Math.exp(-7 * dt);
    if (this.kick < 0.01) this.kick = 0;
    // Sustained extras ease in and out here (and get low-passed again by main.js): the view keeps opening past the "fast" mark up
    // to top speed, and on boosts (turbo pads, ice slide, ÖFKE, FLOW STATE). The punch (perfect turn, near miss, stomp ...) is a
    // quick spike that decays on its own. Neither touches the camera's position, only its lens.
    const xT = playing ? Math.min(9, 3 * clamp((b.vs - RCFG.refSpeed) / (RCFG.maxSpeed - RCFG.refSpeed), 0, 1) + 2.5 * this.flowK + (this.furyT > 0 ? 2 : 0) + (this.turboT > 0 ? 1.5 : 0) + (this.slideT > 0 ? 1.2 : 0) + 5 * this.sprK + (this.blastT > 0 ? 7 : 4.5 * this.mom)) : 0;
    this.fovX += (xT - this.fovX) * kfil(snap, dt, 3);
    this.fovP *= Math.exp(-4.5 * dt);
    if (this.fovP < 0.02) this.fovP = 0;
    const ud = cam.userData;
    const rm = calmMotion() ? 0 : 1;      // reduce-motion: no FOV pumping (the slow speed widening stays)
    ud.fovKick = (this.kick + this.fovP * 0.35) * rm;
    // main.js low-passes fovBoost at 4/s, which keeps only ~27% of a short pulse: until it applies fovKick itself (and sets
    // fovKickOk) the pulse is sent through fovBoost with a gain that survives that filter (a smash or near miss: ~1.5 degrees).
    ud.fovBoost = speedK * 2 + this.fovX + 4 * this.introK + (this.rocketT > 0 ? 6 : 0) + (this.riskT > 0 ? 4 : 0) - 6 * this.camLoopK + (ud.fovKickOk ? 0 : (this.kick * 1.6 + this.fovP) * rm) - (this.state === 'dying' ? 5 * (this.deathZoom || 0) : 0);
  }

  dispose() {
    this.lb?.dispose(); this.lb = null; this.lbRun = (this.lbRun || 0) + 1;
    this.keepPrograms();
    this.ride?.abort();
    this.endChase(false);
    this.disposeTwin();
    if (_penMesh) { _penMesh.count = 0; this.ctx.scene.remove(_penMesh); }
    this.finger(null);
    this._ybEl?.remove(); this._ybEl = null; this._ybOn = false;
    this._fkCards(null); { const m = signMesh(); if (m) { m.visible = false; m.parent?.remove(m); } }
    this._tagA?.cancel(); clearTimeout(this._tagTm); this._tagEl?.remove(); this._tagEl = this._tagM = this._tagS = this._tagA = null;
    this.stormEl?.remove(); this.stormEl = null;
    if (this.igloo) { this.ctx.scene.remove(this.igloo); this.igloo.traverse((o) => { if (o.isMesh && o !== this.iglooPens) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }); this.iglooPens.dispose(); this.igloo = null; this.iglooPens = null; }
    if (this.lmGate) { this.ctx.scene.remove(this.lmGate); this.lmGate.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }); this.lmGate = null; }
    document.getElementById('rcol')?.remove(); this._baitEl = this._scarfEl = this._cannonEl = this._breadEl = null;
    this.introEl?.remove(); this.introEl = null; this._introPend = false; this.accGroup?.parent?.remove(this.accGroup); this.accGroup = null;
    this.closeOut();
    this.rhythm?.dispose(); this.rhythm = null;
    this.track?.dispose();
    this.obstacles?.dispose();
    this.env?.dispose();
    const ui = this.ctx.ui;
    if (this.buffs) { for (const e of this.buffs.list) ui.buffRemove?.(e.id); this.buffs.reset(); }
    ui.buffClear?.();
    this.pickT = 0; ui.runnerPerkPick?.(null); ui.runnerPerkIcon?.(null);
    ui.hungerHide?.();
    ui.turnCue?.(0, 0);
    ui.stompCombo?.(0);
    ui.runnerMom?.(0, false);
    if (this.clone) { this.ctx.scene.remove(this.clone.mesh); this.clone = null; }
    if (this.ghostWas) this.setGhost(false);
    if (this.cring) { this.ctx.scene.remove(this.cring); this.cring.geometry.dispose(); this.cring.material.dispose(); this.cring = null; }
    if (this.ring) { this.ctx.scene.remove(this.ring); this.ring.geometry.dispose(); this.ring.material.dispose(); this.ring = null; }
    this.chip?.remove(); this.chip = null;
    if (this.halo) { this.ctx.scene.remove(this.halo); this.halo.material.map.dispose(); this.halo.material.dispose(); this.halo = null; }
    if (this.rvSign) { this.ctx.scene.remove(this.rvSign); this.rvSign.geometry.dispose(); this.rvSign.material.map.dispose(); this.rvSign.material.dispose(); this.rvSign = null; }
    if (this.cues) { this.cues.dispose(); this.cues = null; }
    if (this.trail) { this.ctx.scene.remove(this.trail); this.trail.geometry.dispose(); this.trail = null; }
    if (this.shadow) { this.ctx.scene.remove(this.shadow); this.shadow.geometry.dispose(); this.shadow.material.map?.dispose(); this.shadow.material.dispose(); this.shadow = null; }
    if (this.ghostMesh) { this.ctx.scene.remove(this.ghostMesh); this.ghostMesh.geometry.dispose(); this.ghostMesh.material.dispose(); this.ghostMesh.children[0]?.material.map?.dispose(); this.ghostMesh = null; }
    if (this.recFlag) {
      this.ctx.scene.remove(this.recFlag);
      this.recFlag.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } });
      this.recFlag = null;
      if (this.recMarks) { for (const m of this.recMarks) { this.ctx.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } this.recMarks = null; }
    }
    ui.speedLines?.(0);
    if (this._baitEl) { this._baitEl.remove(); this._baitEl = null; }
    if (this._scarfEl) { this._scarfEl.remove(); this._scarfEl = null; }
    for (const o of [this.avalanche, this.yeti]) {
      if (!o) continue;
      this.ctx.scene.remove(o.group);
      o.dispose();
    }
    this.track = this.obstacles = this.env = this.avalanche = this.yeti = null;
    const cam = this.ctx.camera;
    cam.up.set(0, 1, 0);
    cam.userData.fovBoost = 0;
    cam.userData.fovKick = 0;
    if (this.camNear0 !== null && cam.near !== this.camNear0) { cam.near = this.camNear0; cam.updateProjectionMatrix?.(); }
    if (this.ctx.ball) { this.ctx.ball.group.visible = true; this.ctx.ball.group.quaternion.identity(); }
    music.stop();
    Biomes.setBiomeOverride?.(null); Biomes.setBiomeMap?.(null);
    this.state = 'idle';
    this.cosRestore();
  }
}

function makeYeti(scene, lib, save) {
  const group = new THREE.Group();
  const gl = cloneYeti();   // our own skinned Blender yeti (run / roar clips); the capsule only stands in when the file is missing
  const def = !gl && lib.yeti;
  const geo = def ? def.geometry : new THREE.CapsuleGeometry(0.8, 1.6, 4, 8);
  // the GLB bakes its cream fur: no tint. The old fallback keeps its dark cool tint (warm vertex colours x navy read as a shadowy snow monster).
  // nearFade: any fragment on the ball's line of sight dissolves (wide radius), so the Yeti never covers the ball.
  const mat = nearFade(new THREE.MeshLambertMaterial({ vertexColors: !!(gl || def), color: gl ? 0xffffff : 0x30508c, emissive: 0x0a1630, flatShading: true, side: THREE.DoubleSide }), 0.6, 1.4, { r: 0.12, w: 0.08, a: 1 });   // (near fade only when it is nearly inside the lens: no screen-door ghost on the Yeti)
  // a cool rim round him for the backlit opening shot and the corner peek (a uniform on the one material: no second light, no relink)
  const rim = { value: 0 };
  mat.onBeforeCompile = (sh) => { sh.uniforms.uYr = rim; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uYr;').replace('#include <opaque_fragment>', 'outgoingLight += uYr * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.0) * vec3(0.55, 0.8, 1.0);\n#include <opaque_fragment>'); };
  mat.customProgramCacheKey = () => 'yeti-rim';
  let mesh, mixer = null, runA = null, roarA = null, eg = null, em = null, eyes = null;
  if (gl) {
    { const y = fxOf(save, 'yeti'); mat.color.setRGB(y.tint[0], y.tint[1], y.tint[2]); if (y.em) mat.emissive.setHex(y.em); mat.userData.pulse = y.pulse || 0; mat.userData.em0 = mat.emissive.getHex(); }
    // (the baked fur is a mid tan: lift it to a pale icy cream so it reads as a Yeti, not a brown blob (colour channels may exceed 1)
    mesh = gl.model;
    mesh.traverse((o) => { if (o.isMesh) { o.material = mat; o.frustumCulled = false; } });
    mixer = new THREE.AnimationMixer(mesh);
    runA = mixer.clipAction(THREE.AnimationClip.findByName(gl.clips, 'run') || gl.clips[0]).play();
    roarA = mixer.clipAction(THREE.AnimationClip.findByName(gl.clips, 'roar') || gl.clips[0]);
    roarA.setLoop(THREE.LoopOnce, 1); roarA.clampWhenFinished = false;
    mixer.addEventListener('finished', () => { runA.reset().play(); runA.crossFadeFrom(roarA, 0.2, false); });
  } else {
    mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    // two glowing eyes on the side that faces the camera (one tiny instanced mesh)
    geo.computeBoundingBox();
    const bb = geo.boundingBox, hh = bb.max.y - bb.min.y;
    eg = new THREE.IcosahedronGeometry(Math.max(0.05, hh * 0.045), 0);
    em = new THREE.MeshBasicMaterial({ color: 0xff7a2a, toneMapped: false });
    eyes = new THREE.InstancedMesh(eg, em, 2);
    const ez = bb.min.z + (bb.max.z - bb.min.z) * 0.12, ey = bb.min.y + hh * 0.8, ex = (bb.max.x - bb.min.x) * 0.1;
    eyes.setMatrixAt(0, new THREE.Matrix4().makeTranslation(-ex, ey, ez));
    eyes.setMatrixAt(1, new THREE.Matrix4().makeTranslation(ex, ey, ez));
    eyes.frustumCulled = false;
    mesh.add(eyes);
  }
  let acc = null;      // YETİ AKS.: a hat / scarf / glasses riding on the head bone
  if (gl) { const hb = mesh.getObjectByName('head'), ya = equipped(save, 'yacc'); if (hb && ya.fx.m) { acc = buildYetiAcc(ya.id); if (acc) hb.add(acc.group); } }
  group.add(mesh);
  group.visible = false;
  scene.add(group);
  // ~3.3 m tall: big next to the ball, but it must not wall off the chase camera.
  const scale = gl ? RCFG.yetiH / 3.34 : def ? RCFG.yetiH / Math.max(0.5, def.height) : RCFG.yetiH / 3.2;
  return { group, mesh, mat, rim, side: 0, peek: 0, tint: mat.color.clone(), lit: 0, mixer, runA, roarA, scale, t: 0, u: 0, spr: 0, roar: 0, heat: -1, fit: 1, dispose: () => { mat.dispose(); acc?.dispose(); mixer?.stopAllAction(); if (gl) mesh.traverse((o) => o.isSkinnedMesh && o.skeleton.dispose());      /* (the clone's bone texture: one 8x8 float texture leaked per run) */ if (eyes) { em.dispose(); eg.dispose(); eyes.dispose(); } if (!gl && !def) geo.dispose(); } };
}

function makeAvalanche(scene) {
  const group = new THREE.Group();
  const geos = [], count = 36;
  const src = GLB.prop_snowchunk;   // Blender file holds 3 snow-lump variants side by side at x = -3, 0, 3: split by triangle and recentre
  if (src) {
    const g = src.index ? src.toNonIndexed() : src, p = g.attributes.position, c = g.attributes.color, nm = g.attributes.normal;
    for (let v = 0; v < 3; v++) {
      const P = [], C = [], N = [], cx = (v - 1) * 3;
      for (let i = 0; i < p.count; i += 3) {
        const mx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
        if ((mx < -1.5 ? 0 : mx > 1.5 ? 2 : 1) !== v) continue;
        for (let j = 0; j < 3; j++) { P.push(p.getX(i + j) - cx, p.getY(i + j) - 0.8, p.getZ(i + j)); C.push(c.getX(i + j), c.getY(i + j), c.getZ(i + j)); N.push(nm.getX(i + j), nm.getY(i + j), nm.getZ(i + j)); }
      }
      const o = new THREE.BufferGeometry();
      o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      geos.push(o);
    }
  } else geos.push(new THREE.IcosahedronGeometry(1, 1));
  const mat = new THREE.MeshLambertMaterial(src ? { vertexColors: true, flatShading: true } : { color: 0xf4f9ff, flatShading: true });
  const meshes = geos.map((geo) => {
    const m = new THREE.InstancedMesh(geo, mat, count);
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(m);
    return m;
  });
  group.visible = false;
  scene.add(group);
  return { group, meshes, count, t: 0, dispose: () => { for (const m of meshes) { m.geometry.dispose(); m.dispose(); } mat.dispose(); } };
}

installWorldRun(Runner, { RCFG });

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function kfil(snap, dt, rate) { return snap ? 1 : 1 - Math.exp(-dt * rate); }   // frame-rate independent smoothing factor
function rand(a, b) { return a + Math.random() * (b - a); }
