// KARTOPU ARENA - agar.io style snowball mode. Own scene + camera, own DOM overlay, own pointer input.
// Single player runs entirely here (no network code is loaded). Online (all lazily imported): PeerJS game link (net.js) + Trystero serverless room discovery (lobby.js):
// the host runs the whole simulation, clients only send input and render snapshots.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { VERSION, MAX_HUMANS, NET_LOCAL, pickRival } from './proto.js';
import { LIM, QUICK_CHAT, cleanText, cleanName, nickKey, pairCode, nickTag, maskCode, nextCode, rkHash } from './validate.js';
import { Terrain, NICE, NDEEP, NRAMP, NPAD, PAD_R, PAD_T, PAD_CD } from './terrain.js';
import { generateNames, BOT_CHAT, RIVALS } from './names.js';
import { Town } from './town.js';
import { Trails, Snowfall } from './snowfx.js';
import { paintSnow, paintIce, paintDrift } from './ground.js';
import { MapScene, LOOKS, FERRY_EVERY, FERRY_FIRST, FERRY_WARN, FERRY_SPEED, FERRY_HALF, FERRY_W } from './mapscene.js';
import { MAPS, mapById, unlockedMaps, mapOfDay, ICE as Z_ICE, DEEP as Z_DEEP, CUR_N, CUR_S, AWNING, STRAIT_W, FERRY_LANES, straitX, flowAt, TILT_EVERY, TILT_T, TILT_WARN, SHAKE_EVERY, SHAKE_T } from './maps.js';
import { SKINS, TRAILS, makeSkin, disposeSkin } from '../skins.js';
import { newRx } from '../ballreact.js';

const IDLE_RX = newRx();
const VALID_SKIN = new Set(SKINS.map((k) => k.id)), VALID_TRAIL = new Set(TRAILS.map((k) => k.id));
const SKIN_COL = new Map(SKINS.map((k) => [k.id, parseInt(String((k.preview && (k.preview.b || k.preview.a)) || '#ffffff').slice(1), 16) || 0xffffff]));
import { ArenaProps, TIER_NAMES, TIER_HINT, tierOfM } from './props.js';
import { meta } from '../meta.js';
import { lanternLine } from '../lanternui.js';
import { t, KEYS } from '../i18n.js';
import { takeArenaInvite, arenaInviteUrl } from './invite.js';
import { SPD, EAT_K, KR, MATCH_T, speedFor, camLz, boostFor, pullOf, suckReach, tireMul, RING_AT, RING_K, RING_WARN, RAIN_FIRST, RAIN_GAP, RAIN_NEAR } from './chase.js';
const hyp = (x, z) => Math.sqrt(x * x + z * z); // Math.hypot boxed its result (~20 KB/frame in think/simulate)
try { import.meta.glob('./agar.css', { eager: true }); } catch { /* node sims: no vite transform */ }
export { SPD };
// bot personalities: 0 none(human/boss) 1 Avci 2 Korkak 3 Toplayici 4 Kurnaz 5 Zorba
const PERS_PREY = [1, 1.7, 0.45, 0.5, 0.8, 1]; // prey scan range multiplier
const PERS_THR = [1, 0.8, 1.7, 1, 0.6, 1]; // threat scan range multiplier
const PERS_PROP = [1.2, 1.3, 1.4, 0.6, 1.2, 1.3]; // lower = prefers props over pellets

// ------------------------------------------------------------------ constants
let R = LIM.R; // playable radius of the current map (setMap; LIM.R is the widest there is)
const CAP = LIM.CAP; // max live cells
const NOWN = LIM.NOWN; // owners (players + bots): up to 8 humans, the rest are bots
const FOOD = LIM.FOOD, SPARE = LIM.SPARE, FT = FOOD + SPARE; // permanent pellets + slots for boost-trail pellets
const NVIR = LIM.NVIR, NPUP = LIM.NPUP; // shared with validate.js (network message bounds)
const FR = 26; // kar kalesi radius
const PAINT_R = 90;
const NBUR = 8, BUR_R = 6, BUR_IN = 3.4, BUR_M = 80, BUR_T = 5, BUR_CD = 4; // GİZLİ YUVA: snow burrows small balls can hide in
let BUR = MAPS[0].bur.map(([x, z]) => ({ x, z })); // (per map, like R)
const FLEE_ANG = [0.8, -0.8, 1.6, -1.6];
const GS = 40, GN = 55; // food grid (GN * GS >= 2 * R)
const MAXM = LIM.MAXM;
// bot personalities: each bot settles at its own share of the dynamic bot cap (0.55x .. 1.6x), so the leaderboard never
// shows a flat wall of equal masses and there are always a few bigger fish worth hunting
const capK = (id) => 0.55 + 1.05 * ((((id + 3) * 2654435761) >>> 0) % 997) / 996;
// APEX: the 3 top personalities (ids 17, 36, 37), the named RIVALS. In a solo match they start at 310-500 (APEX_M0 x RIVALS.k) and their cap follows the player or the step floor: 1.6x at the start,
// level (1x) from 2 min on, and below it they are pulled up at up to APEX_G/s, so #1 is reached around mid-match, not in the first minute (scripts/sim-arena.mjs)
const APEX_K = 1.515, APEX_M0 = 500, APEX_G = 1.4, apexLead = (el) => Math.max(0.88, 1.6 - el / 170);   // ends a bit under the player: a strong run can still finish top 3
const BOSSM = 3600; // boss ball mass (fixed)
const TITLES = [[0, 'Çömez'], [60, 'Kar Tanesi'], [150, 'Kartopu'], [400, 'Dev Kartopu'], [1000, 'Çığ'], [2500, 'Buzul'], [6000, 'Kış Kralı'], [15000, 'Efsane Yeti'], [35000, 'Kartopu Tanrısı']];
const titleOf = (m) => { let k = 0; for (let i = 1; i < TITLES.length; i++) if (m >= TITLES[i][0]) k = i; return k; };
const VIRR = 3, VIR_MIN = 130; // ice crystal radius / smallest mass that gets shattered
const MAXPIECES = 16;
const HIDE_D = 60; // awnings hide a ball from anyone further than this
const CURRENT = 0.4, FLOW_CAP = 1.35; // BOĞAZ current / KÜRE tilt: share of a ball's own speed; own speed + current never passes FLOW_CAP
const TIP_KEY = 'patpat.agar.tip';
const BEST_KEY = 'patpat.agar.best', XP_KEY = 'patpat.agar.xp', NICK_KEY = 'patpat.agar.nick';
const FRIENDS_KEY = 'patpat.agar.friends';
const END_S = 15; // online: how long the podium stays before the next round starts by itself
const streakBonus = (mass, n) => Math.min(600, Math.round(mass * 0.05 * (n - 1)) + 4 * n);
const SEARCH_MS = 7000, MERGE_MS = 60000;   // a search looks this long for a room with people; a lonely new room keeps looking this long
const HOLD_S = 30, IDLE_S = 30;   // a lost person's ball waits this long (a bot drives it); this long without input = gone
const WAIT_MS = 2000, STALL_MS = 6000, AWAY_MS = 8000;   // client: say "waiting" / give the link up; host: the loop stood still so long that the others have moved on
const TURN_MS = 3000, REJOIN_MS = 25000;   // taking over: the next in line waits this long for the one before; then give up
const INTERP_S = 0.15, NS = 6;   // other balls are drawn this far in the past, out of the last NS snapshots
const NET_OK_KEY = 'patpat.agar.netok'; // first-use online notice acknowledged
const BTY_KEY = 'patpat.agar.bty', BTY_PAY = 30; // KRAL AVI: per-match bounty, picked by the solo match counter; pays snowflakes + one KÜRSÜ ÖDÜLÜ tick
const BTY = [['Rakibini 2 kez yut', 2], ['Tacı 30 sn tut', 30], ['Bir kale ele geçir', 1]];
const PUP_TYPES = [
  { id: 'mag', emoji: '🧲', name: 'MIKNATIS', col: 0xff5a5a, t: 9 },
  { id: 'shd', emoji: '🛡️', name: 'KALKAN', col: 0x4aa8ff, t: 7 },
  { id: 'spd', emoji: '⚡', name: 'HIZ', col: 0xffd23f, t: 7 },
  { id: 'big', emoji: '🍄', name: 'DEV', col: 0xb06bff, t: 0 },
  { id: 'gld', emoji: '❄️', name: 'ALTIN KAR TANESİ', col: 0xffc400, t: 0 },
];
const MS = [100, 250, 500, 1000];
const WAKE = 24, WAKE_S = 0.45;
const MY_RIM = 0xffb400; // the player's own colour: rim and ground ring. No bot is tinted in it
const BOT_TINTS = [0xff9e8a, 0xffc766, 0xb9a2ff, 0xff9fd0, 0xbfe06a, 0x8fb4ff, 0xffe45c, 0xd8b08c]; // classic-skin bots
// the banner under the minimap: one message at a time. P_DANGER (death, ring) > P_EVENT > P_SWALLOW > P_MINOR (streak, ranks, tips)
const P_DANGER = 3, P_EVENT = 2, P_SWALLOW = 1, P_MINOR = 0, BANNER_MS = 2200, FEED_S = 3, MINOR_GAP = 4, TURN = 4; // TURN: rad/s a grazing bot's heading swings at
// the named rivals start small and climb in visible steps (mass floor: +APEX_STEP every APEX_STEP_S s)
const APEX_STEP = 300, APEX_STEP_S = 10, APEX_MAX = 1500;
const RAIN_PAL = [0xff4f86, 0xffc400, 0x2fd67a, 0x3fa8ff, 0xb070ff];
const FOOD_PAL = [0x5fa8e0, 0xe58aa4, 0xe8c566];   // three calm colours: the balls are what should catch the eye
const VOWELS = 'aeıioöuü';
const BAD = new Set(['amk', 'aq', 'mk', 'orospu', 'piç', 'pic', 'siktir', 'sik', 'sikik', 'yarrak', 'yarak', 'göt', 'oç', 'ananı', 'anani', 'amına', 'amina', 'amcık', 'amcik', 'sikerim', 'bok']);

const rnd = (a, b) => a + Math.random() * (b - a);
const clampN = (v, a, b) => (v < a ? a : v > b ? b : v);
const fmtM = (m) => (m >= 100000 ? Math.floor(m / 1000) + 'k' : String(Math.floor(m)));
const fmtT = (s) => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function accSuffix(name) {
  const low = name.toLocaleLowerCase('tr');
  let lv = 'e';
  for (let i = low.length - 1; i >= 0; i--) { if (VOWELS.includes(low[i])) { lv = low[i]; break; } }
  const endsV = VOWELS.includes(low[low.length - 1]);
  const s = (lv === 'a' || lv === 'ı') ? 'ı' : (lv === 'e' || lv === 'i') ? 'i' : (lv === 'o' || lv === 'u') ? 'u' : 'ü';
  if (endsV && /(si|sı|su|sü)$/.test(low)) return "'n" + s;
  return "'" + (endsV ? 'y' : '') + s;
}
const WHITE = new THREE.Color(1, 1, 1);
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, String(v)); } catch { /* ignore */ } };
const fract = (x) => x - Math.floor(x);
const lvlOf = (xp) => Math.floor(Math.sqrt(Math.max(0, xp) / 60)) + 1;


// matrix = translation * scale(sx,sy,sz) * rotation(q)  (instanced snowballs roll and can be squashed in world axes)
function wmq(a, p, x, y, z, sx, sy, sz, qx, qy, qz, qw) {
  const xx = qx * qx, yy = qy * qy, zz = qz * qz, xy = qx * qy, xz = qx * qz, yz = qy * qz, wx = qw * qx, wy = qw * qy, wz = qw * qz;
  a[p] = sx * (1 - 2 * (yy + zz)); a[p + 1] = sy * 2 * (xy + wz); a[p + 2] = sz * 2 * (xz - wy); a[p + 3] = 0;
  a[p + 4] = sx * 2 * (xy - wz); a[p + 5] = sy * (1 - 2 * (xx + zz)); a[p + 6] = sz * 2 * (yz + wx); a[p + 7] = 0;
  a[p + 8] = sx * 2 * (xz + wy); a[p + 9] = sy * 2 * (yz - wx); a[p + 10] = sz * (1 - 2 * (xx + yy)); a[p + 11] = 0;
  a[p + 12] = x; a[p + 13] = y; a[p + 14] = z; a[p + 15] = 1;
}

const GROUND_PX = typeof window !== 'undefined' && 'ontouchstart' in window ? 1024 : 2048;      // a snow tile is ~800 px wide on a desktop screen: 512 was a blur
function canvasTex(w, h, draw, repeat) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8; }
  return t;
}

function sm(k) { return k * k * (3 - 2 * k); }
const keyOf = (rec) => (rec.rk ? rkHash(rec.rk) : 0);
/** what went wrong with a connection, in a sentence the player can act on */
const netSays = (type) => (type === 'ice' ? 'Bu ağ doğrudan bağlantıyı engelliyor; Wi-Fi dene' : type === 'signal' || type === 'network' || type === 'server-error' || type === 'socket-error' ? 'Bağlantı sunucusuna ulaşılamadı, internetini kontrol et' : 'Bağlanılamadı');
/** place a remote ball on its snapshot track at host time t (holds the newest point, runs on for at most 0.1 s past it) */
function lerpAt(c, t) {
  const h = c.hs, n = c.hn;
  if (n < 2) { c.x = c.tx; c.z = c.tz; return; }
  let a = n - 2;
  while (a > 0 && h[a * 3] > t) a--;
  const i = a * 3, span = h[i + 3] - h[i];
  const k = span > 0 ? Math.max(0, Math.min((t - h[i]) / span, 1 + Math.min(0.1 / span, 1))) : 1;
  c.x = h[i + 1] + (h[i + 4] - h[i + 1]) * k; c.z = h[i + 2] + (h[i + 5] - h[i + 2]) * k;
}
function nearPeer(peer, orr, keep, x, z) { return peer !== null && hyp(x - peer.x, z - peer.z) < peer.r + orr + keep; }

function uploadSpan(attr, first, end) {
  if (end <= first) return;
  attr.clearUpdateRanges();
  attr.addUpdateRange(first * attr.itemSize, (end - first) * attr.itemSize);
  attr.needsUpdate = true;
}

function hudText(el, txt) {
  if (el._txt !== txt) { el._txt = txt; el.textContent = txt; }
}

function wm(a, p, x, y, z, s) {
  a[p] = s; a[p + 1] = 0; a[p + 2] = 0; a[p + 3] = 0;
  a[p + 4] = 0; a[p + 5] = s; a[p + 6] = 0; a[p + 7] = 0;
  a[p + 8] = 0; a[p + 9] = 0; a[p + 10] = s; a[p + 11] = 0;
  a[p + 12] = x; a[p + 13] = y; a[p + 14] = z; a[p + 15] = 1;
}

/** a pellet: a small upright crystal (lit top, shaded sides) on a dark foot; the instance colour tints all of it */
function crystalGeometry() {
  const gem = new THREE.OctahedronGeometry(0.56, 0).scale(1, 1.3, 1).translate(0, -0.2, 0).toNonIndexed();
  const foot = new THREE.CircleGeometry(0.72, 8).rotateX(-Math.PI / 2).translate(0, -0.9, 0).toNonIndexed();
  const shade = (g, fn) => { g.deleteAttribute('uv'); const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.fill(fn(n.getX(i), n.getY(i)), i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  shade(gem, (nx, ny) => (ny > 0 ? (nx < 0 ? 1.15 : 0.88) : nx < 0 ? 0.62 : 0.45));
  shade(foot, () => 0.42);
  const g = mergeGeometries([foot, gem]); gem.dispose(); foot.dispose();
  return g;
}

function spikyGeometry() {
  const g = new THREE.IcosahedronGeometry(1, 1);
  const base = new THREE.IcosahedronGeometry(1, 0).attributes.position;
  const keys = [];
  const v = new THREE.Vector3();
  for (let i = 0; i < base.count; i++) { v.fromBufferAttribute(base, i).normalize(); keys.push(v.clone()); }
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    let spike = false;
    for (let k = 0; k < keys.length; k++) if (v.dot(keys[k]) > 0.9995) { spike = true; break; }
    if (spike) v.multiplyScalar(1.55);
    else v.multiplyScalar(0.92);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export class AgarMode {
  constructor({ renderer, post, ui, audio, save, platform, onExit, lib, track, qLevel } = {}) {
    this.lib = lib || {}; this.qLevel0 = qLevel; this.cigTier = 0; this.camKick = 0;
    this.renderer = renderer; this.post = post; this.ui = ui; this.audio = audio; this.save = save; this.platform = platform; this.onExit = onExit;
    this.playerLv = arguments[0].level || 1; // the game-wide level: it opens the maps
    this._track = typeof track === 'function' ? track : null; // meta.track bridge (GÖREVLER); optional
    this._scene = new THREE.Scene();
    this._scene.background = new THREE.Color(0x6fb0e6);
    this._camera = new THREE.PerspectiveCamera(50, 0.5, 4, 9000);
    this.app = document.getElementById('app') || document.body;
    this.dom = this.renderer.domElement;
    this.sz = new THREE.Vector2();
    this._pv3 = new THREE.Vector3();
    this._ghostCam = { cx: 0, cz: 0, mass: 24, ext: 0 };
    this.tmpC = new THREE.Color();
    this.state = 'title'; // title | lobby | play | dead
    this.mp = null; // null | 'host' | 'client'
    this.net = null;
    this.presence = null; this._tok = 0; this.badRooms = new Set(); this.badPeers = new Set(); this.callMute = new Set(); this.callQuiet = 0; this.rm = null; this.privRoom = false; this.humans = 1;
    this.me = 0;
    this.time = 0;
    this.nick = (lsGet(NICK_KEY, '') || '').slice(0, 12);
    this.best = parseFloat(lsGet(BEST_KEY, '0')) || 0;
    this.xp = parseFloat(lsGet(XP_KEY, '0')) || 0;
    this.camH = 110; this.camX = 0; this.camZ = 0; this.fs = 1;
    this.inp = { dx: 0, dz: 0, mag: 0, ldx: 0, ldz: 1 };
    this.stickId = null; this.sx = 0; this.sy = 0; this.keys = { l: 0, r: 0, u: 0, d: 0 };
    this.hudT = 0; this.lbT = 0; this.mapT = 0; this.netT = 0; this.sendT = 0; this.lastSnapW = 0;
    this.mDirty = true; this.cDirty = true; this.vDirty = true;
    this.deadT = 0; this.disposed = false;
    this.spareHint = FOOD;
    this.fdn = 0;
    this.lb = []; this.lbN = 0;
    this.lastLevel = 1;
    this.terrain = new Terrain(R); this.padT = new Float32Array(NPAD); this.seed = 1; this.uTime = { value: 0 };
    this.storm = { on: false, x: 0, z: 0, dx: 0, dz: 0, t: 0, next: 40, r: 170 }; this.stormSndT = 0; this.rain = { st: 0, x: 0, z: 0, t: 0, next: 150 + Math.random() * 60, acc: 0 };
    this.duel = { on: false, a: -1, b: -1, ia: -1, ib: -1, cx: 0, cz: 0, nx: 1, nz: 0, r: 20, s: 0, t: 0, cd: 12, bt: [0, 0] };
    this.zn = { st: 0, t: 0, cx: 0, cz: 0, r: R, rt: R * RING_K, next: 300 }; this.sessT = 0; this.wo = { st: 0, t: 0, next: 240 + Math.random() * 120, k: 0 }; this.dirCalm = 25;
    this.av = { st: 0, t: 0, next: 150 + Math.random() * 60, a: 0, off: 0, w: 55, id: 0, rum: 0, s: 0 }; this.tipT = 0; this.tipDone = false; this.boss = { id: -1, hp: 0, max: 0, next: 280 + Math.random() * 40, hitCd: 0, t: 0 };
    this.titleIdx = 0; this.meZone = 0; this.lastMyMass = 0; this.botChatT = 20; this.botCap = 400;
    this.under = false; this.vacT = 0; this.vacX = this.vacZ = this.vacR = 0; this.hitT = 0; this.chainPts = 0; this.prevKing = -1; this.podium = null;
    this.chatLog = []; this.lastChat = 0;
    this.bq = []; this.cur = null; this.hbAt = 0; this.push = 0; this.wakeT = 0;
    this.gulps = []; for (let i = 0; i < 8; i++) this.gulps.push({ t: -1, x: 0, z: 0, r: 0, c: 0, o: 0 });
    this.town = new Town(this);
    this.trN = 0;
    this.resultEl = null; this.screenEl = null;
    this._lbCmp = (a, b) => b.mass - a.mass;

    this.sumT = 0; this.prevRank = 99; this.rival = -1; this.rivalT = 0;
    // every field the match adds later, declared up front: each late `this.x =` was a new hidden class that deoptimised simulate/think (~50 KB/frame of boxed doubles)
    this.tmpP = { x: 0, z: 0 }; this.tmpF = { x: 0, z: 0 };
    this._ts = { thr: null, thrD: 0, prey: null, preyD: 0, preyNear: false, peer: null, peerD: 0, lurk: null, bd: 0 }; // thinkScan / thinkFood results this.kLastT = -99; this.revId = -1; this.strT = false;
    this.apexM = this._pm = this.revT = this._ageT = this._lm = this.relocT = this._sfT = this._dT = this.arrAng = this.earned = this.xpGain = this.nearT = this.bigT = 0;
    this.deaths = this.bestStreak = this.kStreak = this.earlyEats = this.lastRankToast = 0; this.rankBest = 99; this.firstEat = this.matchDone = this.newBest = this.feedDirty = this.chatDirty = this.arrOn = this._early = false;
    this.match = this.bty = this._brRender = this.msDone = this.ghost = this._sf = null;
    this._seen = this._kArrow = this._thr = this._cd = this._mapBg = this._mapSeed = this.arrT = this.deadKiller = undefined;
    this.mapId = 'classic'; this.map = mapById('classic'); R = this.map.r; BUR = this.map.bur.map(([x, z]) => ({ x, z })); this.mt = 0; this._fl = { x: 0, z: 0 }; this.ferry = { on: false, warn: false, x: 0, z: 0, dir: 1, k: -1 }; this.tilt = { on: false, warn: false, x: 0, z: 0, k: -1, shake: -1, white: 0 };
    this.initData();
    this.buildScene();
    this.buildForts();
    this.buildZone();
    this.buildHud();
    this.bindInput();
    this.initWorld();
  }

  get scene() { return this._scene; }
  get camera() { return this._camera; }

  // ------------------------------------------------------------------ data
  initData() {
    this.cells = [];
    for (let i = 0; i < CAP; i++) this.cells.push({ on: false, o: 0, x: 0, z: 0, vx: 0, vz: 0, m: 0, r: 0, merge: 0, tx: 0, tz: 0, killer: -1, mvx: 0, mvz: 0, qx: 0, qy: 0, qz: 0, qw: 1, px0: 0, pz0: 0, lsx: 0, lsz: 0, rampT: 0, pcd: 0, bt: 0, pop: 0, avId: -1, hs: new Float64Array(NS * 3), hn: 0, tr: [], tt: 0 }); // (every field declared up front: one hidden class, so simulate stays optimised)
    this.act = new Int16Array(CAP);
    this.tmpIdx = new Int16Array(CAP);
    this.owners = [];
    for (let i = 0; i < NOWN; i++) {
      const o = {
        id: i, name: '', col: 0xffffff, cr: 1, cg: 1, cb: 1, bot: true, human: null, alive: false, wasAlive: false, cellN: 0, mass: 0, cx: 0, cz: 0, lx: 0, lz: 0, maxR: 1, maxM: 0, ext: 0,
        dx: 0, dz: 1, mag: 0, ldx: 0, ldz: 1, boostT: 0, boostCd: 0, boostMul: 2.4, boostCdMax: 2.4, tire: 0, tiring: false, hadThr: false, reactT: 0, trailT: 0, splitCd: 0, shield: 0, magnet: 0, speed: 0, away: false, respawnT: 0, aiT: Math.random(), tx: 0, tz: 0, wanderT: 0, dumbT: 0,
        bc: 0, hideT: 0, burCd: 0, fleeT: 0, bur: -1, kills: 0, xpRun: 0, t0: 0, bestRank: 99, maxMass: 0, seen: 0, killer: -1, spriteName: '', pers: 0, emoteAt: -9, hid: false, side: 1, escT: 0, escX: 0, escZ: 0, stX: 0, stZ: 0, stT: 0,
        skin: 'classic', trail: 'classic', boss: false, prot: false, key: 0, hold: 0, preyT: 0, hiT: 0, realName: '', chatAt: -9, ejCd: 0, isMeTag: null, lost: 0, ks: 0, kt: -99, // (all fields up front: one hidden class for every owner keeps the hot loops monomorphic)
      };
      this.owners.push(o);
    }
    // food
    this.fx = new Float32Array(FT); this.fz = new Float32Array(FT); this.fv = new Float32Array(FT);
    this.fej = new Uint8Array(FT); this.ejList = [];
    this.fcol = new Int32Array(FT); this.fcr = new Float32Array(FT); this.fcg = new Float32Array(FT); this.fcb = new Float32Array(FT);
    this.fnext = new Int32Array(FT); this.fprev = new Int32Array(FT); this.fcell = new Int32Array(FT); this.fin = new Uint8Array(FT);
    this.fd = new Uint8Array(FT); this.fdl = new Int32Array(FT);
    this.ghead = new Int32Array(GN * GN).fill(-1);
    // viruses + pickups
    this.vx = new Float32Array(NVIR); this.vz = new Float32Array(NVIR); this.vf = new Uint8Array(NVIR); this.von = new Uint8Array(NVIR); this.vt = new Float32Array(NVIR);
    this.px = new Float32Array(NPUP); this.pz = new Float32Array(NPUP); this.pon = new Uint8Array(NPUP); this.ptype = new Uint8Array(NPUP); this.pt = new Float32Array(NPUP);
    this.forts = this.map.forts.map(([x, z]) => ({ x, z, own: -1, prog: 0, cand: -1, list: [], lbl: '#' }));
    // feed
    this.feed = [{ t: '', until: 0 }, { t: '', until: 0 }, { t: '', until: 0 }, { t: '', until: 0 }];
  }

  // ------------------------------------------------------------------ scene
  buildScene() {
    const sc = this._scene;
    this.ambient = new THREE.HemisphereLight(0xffffff, 0x7f9ee0, 1.05); sc.add(this.ambient);
    const dl = new THREE.DirectionalLight(0xffffff, 1.35);
    dl.position.set(0.5, 1, 0.35);
    sc.add(dl);
    // ground, edge and set pieces belong to the map (mapscene.js); the snow tile is shared by all of them
    this.groundTex = canvasTex(GROUND_PX, GROUND_PX, (g, W) => { g.scale(W / 512, W / 512); paintSnow(g, 512, 512); }, 26); this.groundTex.userData = { keep: true };
    this.buildMapScene();
    const mk = (geo, mat, n, color) => {
      const m = new THREE.InstancedMesh(geo, mat, n);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false;
      if (color) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); }
      m.count = 0;
      sc.add(m);
      return m;
    };
    this._mk = mk;
    const decal = (opts) => new THREE.MeshBasicMaterial(Object.assign({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, opts));
    const flat = (n) => new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
    // terrain: deep snow, ice, drifts (ramps)
    const deepTex = canvasTex(256, 256, paintDrift), iceTex = canvasTex(256, 256, paintIce);
    this.deepMesh = mk(flat(), decal({ map: deepTex }), NDEEP, false); this.deepMesh.position.y = 0.1; this.deepMesh.renderOrder = 1;
    this.iceMesh = mk(flat(), decal({ map: iceTex }), NICE, false); this.iceMesh.position.y = 0.14; this.iceMesh.renderOrder = 2;
    this.rampMesh = mk(new THREE.SphereGeometry(1, 14, 8, 0, 6.2832, 0, 1.5708), new THREE.MeshLambertMaterial({ color: 0xe9f4ff }), NRAMP, false);
    // HIZ PEDİ: glowing chevron decals (instance colour dims a used pad)
    const padTex = canvasTex(128, 128, (g, W, H) => {
      const gr = g.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, W / 2); gr.addColorStop(0, 'rgba(255,230,90,0.9)'); gr.addColorStop(0.75, 'rgba(255,200,40,0.6)'); gr.addColorStop(1, 'rgba(255,200,40,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#fffbe0'; g.lineWidth = 11; g.lineCap = g.lineJoin = 'round';
      for (let k = 0; k < 3; k++) { const y = 34 + k * 26; g.beginPath(); g.moveTo(W * 0.27, y + 20); g.lineTo(W / 2, y); g.lineTo(W * 0.73, y + 20); g.stroke(); }
    });
    this.padMesh = mk(flat(), decal({ map: padTex }), NPAD, true); this.padMesh.position.y = 0.18; this.padMesh.renderOrder = 3;
    // storm: two counter-rotating swirl discs
    const stormTex = canvasTex(256, 256, (g, W, H) => {
      const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2); gr.addColorStop(0, 'rgba(235,245,255,0.35)'); gr.addColorStop(0.7, 'rgba(235,245,255,0.28)'); gr.addColorStop(1, 'rgba(235,245,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 5; g.lineCap = 'round';
      for (let k = 0; k < 9; k++) { g.beginPath(); for (let t = 0; t < 1; t += 0.05) { const ang = k * 0.7 + t * 5, rr = 20 + t * 100; const x = W / 2 + Math.cos(ang) * rr, y = H / 2 + Math.sin(ang) * rr; if (t === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
    });
    this.stormA = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), decal({ map: stormTex, opacity: 0.9 }));
    this.stormB = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), decal({ map: stormTex, opacity: 0.6 }));
    this.stormA.position.y = 0.5; this.stormB.position.y = 1.4; this.stormA.visible = this.stormB.visible = false; this.stormA.renderOrder = this.stormB.renderOrder = 6;
    sc.add(this.stormA); sc.add(this.stormB);
    // avalanche event: warning band + moving wave
    const avM = (col) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.3, depthWrite: false, fog: false });
    this.avBand = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), avM(0xff3b30)); this.avBand.position.y = 0.9; this.avBand.renderOrder = 7; this.avBand.visible = false;
    this.avWave = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), avM(0xf4fbff)); this.avWave.material.opacity = 0.85; this.avWave.renderOrder = 8; this.avWave.visible = false;
    sc.add(this.avBand); sc.add(this.avWave);
    // continuous snow grooves + snowfall
    this.trails = new Trails(sc, CAP);
    this.snowfall = new Snowfall(sc, 2400);
    // adaptive quality: 0 high, 1 medium, 2 low (frame-time EMA drives it)
    this.qLv = -1; this.qEma = 16; this.qLast = 0; this.qBad = 0; this.qGood = 0; this.fmask = 0;
    // start on the main governor's rung (0 full, 1 trimmed, 2+ low); without one, touch devices start trimmed
    this.setQuality(Number.isFinite(this.qLevel0) ? Math.min(2, Math.max(0, this.qLevel0 | 0)) : typeof window !== 'undefined' && ('ontouchstart' in window || (navigator.maxTouchPoints | 0) > 0) ? 1 : 0);
    // the player's rim: a slightly bigger shell drawn from the inside, so only its outline shows round every piece
    this.rimMesh = mk(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: MY_RIM, side: THREE.BackSide, fog: false }), 16, false);
    // HIZLAN wake: snow puffs left behind a boosting ball
    this.wakeMesh = mk(new THREE.RingGeometry(0.45, 1, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false, fog: false }), WAKE, false);
    this.wakeMesh.renderOrder = 4; this.wk = new Float32Array(WAKE * 4); this.wkN = 0; // x, z, size, age
    // cells (+ soft blob shadows)
    const shTex = canvasTex(64, 64, (g, W, H) => { const gr = g.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, W / 2); gr.addColorStop(0, 'rgba(25,55,100,0.55)'); gr.addColorStop(0.6, 'rgba(25,55,100,0.28)'); gr.addColorStop(1, 'rgba(25,55,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
    this.shadowMesh = mk(flat(), decal({ map: shTex }), CAP, false);
    this.shadowMesh.position.y = 0.22; this.shadowMesh.renderOrder = 4;
    this.skinPool = new Map(); this.skinList = []; this.botPool = ['classic'];
    this.foodMesh = mk(crystalGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true }), FT, true); // (shading baked into the crystal)
    this.ejMesh = mk(new THREE.SphereGeometry(1, 9, 7), new THREE.MeshLambertMaterial({ color: 0xffffff }), 160, true);
    this.virMesh = mk(spikyGeometry(), new THREE.MeshLambertMaterial({ color: 0x9fe8ff, flatShading: true, emissive: 0x1a6a8a }), NVIR, false);
    this.pupMesh = mk(new THREE.OctahedronGeometry(1.3, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), NPUP, true);
    this.pupMesh.count = NPUP;
    { // GIZLI YUVA mounds + dark entrances (static)
      const mound = mk(new THREE.SphereGeometry(1, 14, 8, 0, 6.2832, 0, 1.5708), new THREE.MeshLambertMaterial({ color: 0xf2f8ff }), NBUR, false);
      const hole = mk(new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x14203a }), NBUR, false);
      const ma = mound.instanceMatrix.array, ha = hole.instanceMatrix.array;
      for (let b = 0; b < NBUR; b++) { wm(ma, b * 16, BUR[b].x, 0, BUR[b].z, BUR_R); wm(ma, b * 16, BUR[b].x, 0, BUR[b].z, BUR_R * 1.4); ma[b * 16 + 5] = BUR_R * 0.7; wm(ha, b * 16, BUR[b].x, BUR_R * 0.7 + 0.08, BUR[b].z, BUR_IN * 1.05); }
      mound.count = hole.count = NBUR; mound.instanceMatrix.needsUpdate = hole.instanceMatrix.needsUpdate = true;
      mound.instanceMatrix.setUsage(THREE.StaticDrawUsage); hole.instanceMatrix.setUsage(THREE.StaticDrawUsage); hole.renderOrder = 3;
      this.burMounds = mound; this.burHoles = hole; this.burRings = [];
    }
    this.burRingM = new THREE.MeshBasicMaterial({ color: 0x7fe9ff, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.AdditiveBlending, fog: false });
    { const rg = new THREE.RingGeometry(0.82, 1, 40).rotateX(-Math.PI / 2); for (let b = 0; b < NBUR; b++) { const m = new THREE.Mesh(rg, this.burRingM); m.position.set(BUR[b].x, 0.35, BUR[b].z); m.scale.setScalar(BUR_R * 1.9); m.renderOrder = 4; sc.add(m); this.burRings.push(m); } } // (static: frustum-culled)
    this.aura = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0x66bbff, transparent: true, opacity: 0.16, depthWrite: false }));
    this.aura.visible = false; this.aura.frustumCulled = false;
    sc.add(this.aura);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff6a6a, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }));
    this.ring.visible = false; this.ring.position.y = 0.3; this.ring.frustumCulled = false;
    sc.add(this.ring);
    this.props = new ArenaProps(this, sc, this.lib, R, MAXM);
    this.props.prewarm(this.renderer, this._camera);
    if (this.qLv != null) this.props.setQuality([1, 0.8, 0.6][this.qLv], [12, 6, 3][this.qLv]); // quality was picked before props existed
    // name tags: one 1024x1024 atlas (4 x 16 slots of 256x64, slot = owner id) on one instanced, camera-facing quad mesh (was 52 sprites + 52 textures)
    {
      const cv = document.createElement('canvas'); cv.width = cv.height = 1024;
      const tex = this.tagTex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      const g = new THREE.PlaneGeometry(1, 1), slot = this.tagSlot = new THREE.InstancedBufferAttribute(new Float32Array(NOWN * 2), 2);
      slot.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aSlot', slot);
      const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false });
      m.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute vec2 aSlot;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = uv * vec2(0.25, 0.0625) + aSlot;'); };
      const tm = this.tagMesh = new THREE.InstancedMesh(g, m, NOWN);
      tm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); tm.count = 0; tm.frustumCulled = false; tm.renderOrder = 10; sc.add(tm);
      this.tagDirty = false; this.tagUpT = 0; this._tq = new THREE.Quaternion(); this._tm4 = new THREE.Matrix4(); this._tp = new THREE.Vector3(); this._ts = new THREE.Vector3(1, 1, 1);
    }
    // emote bubbles (4 pooled sprites) + swallow shockwave rings (3 pooled meshes)
    this.emo = [];
    for (let i = 0; i < 4; i++) {
      const cvs = document.createElement('canvas'); cvs.width = 128; cvs.height = 64;
      const tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
      sp.renderOrder = 12; sp.visible = false; sp.frustumCulled = false; sc.add(sp);
      this.emo.push({ sp, cvs, tex, o: null, until: 0, t0: 0 });
    }
    this.emoteG = 0; this.slowT = 0; this.swStreak = 0; this.swAt = -9;
    this.shk = [];
    { const sg = new THREE.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2);
      for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false })); m.visible = false; m.frustumCulled = false; m.renderOrder = 8; sc.add(m); this.shk.push({ m, t: -1, r: 10 }); } }
    this.meRing = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: MY_RIM, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false }));
    this.meRing.visible = false; this.meRing.frustumCulled = false; this.meRing.renderOrder = 6; sc.add(this.meRing);
    this.meShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
    this.meShadow.visible = false; this.meShadow.frustumCulled = false; this.meShadow.renderOrder = 5; sc.add(this.meShadow);
    this.pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false }));
    this.pulseRing.visible = false; this.pulseRing.frustumCulled = false; this.pulseRing.renderOrder = 7; sc.add(this.pulseRing); this.pulseT = -1; this.msIdx = 0;
    {
      const parts = [], col = new THREE.Color(), put = (g, c, x = 0, y = 0, z = 0) => { g = g.toNonIndexed().translate(x, y, z); col.setHex(c); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); parts.push(g); };
      put(new THREE.CylinderGeometry(0.62, 0.55, 0.38, 12, 1, true), 0xffc400, 0, 0.19, 0);
      for (let k = 0; k < 5; k++) { const an = k * 1.2566, cx = Math.cos(an) * 0.58, cz = Math.sin(an) * 0.58; put(new THREE.ConeGeometry(0.17, 0.6, 5), 0xffd23a, cx, 0.66, cz); put(new THREE.SphereGeometry(0.1, 6, 6), k % 2 ? 0xff4d6d : 0x4dd2ff, cx, 1.02, cz); }
      const cg = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); // crown: one draw (was 11 meshes)
      for (const g of parts) g.dispose();
      cg.visible = false; cg.frustumCulled = false; cg.renderOrder = 11; sc.add(cg); this.crown = cg; this.king = null; this.kingId = -1;
      const bm = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.6, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.AdditiveBlending, fog: false }));
      bm.visible = false; bm.frustumCulled = false; bm.renderOrder = 9; sc.add(bm); this.beam = bm;
    }
  }

  buildMapScene() {
    this.mapScene = new MapScene(this._scene, { map: this.map, terrain: this.terrain, lib: this.lib, groundTex: this.groundTex, plazaR: FR + 38, makeTex: (draw) => canvasTex(1024, 1024, draw) });
    const ms = this.mapScene, L = LOOKS[this.map.id];
    this.patches = ms.patches; this.cones = ms.cones; this.coneMesh = ms.coneMesh; this._m4 = ms._m4; this._pv = ms._pv; this._sv = ms._sv;
    this.ambient.color.setHex(L.amb); this.ambient.intensity = L.ambK * 1.25;
  }

  /** switch the whole arena to another map and start a fresh world on it (title card, online rooms) */
  setMap(id, seed) {
    const map = mapById(id);
    if (map.id === this.mapId) return false;
    this.mapId = map.id; this.map = map; R = map.r; BUR = map.bur.map(([x, z]) => ({ x, z }));
    this.mapScene.dispose(this._scene);
    this.initWorld(seed); // (the mask first: the scenery reads it)
    this.buildMapScene();
    this.forts.forEach((f, i) => { [f.x, f.z] = map.forts[i]; f.grp.position.set(f.x, 0, f.z); f.grp.visible = Math.abs(f.x) < 1e4; f.lbl = '#'; });
    const ma = this.burMounds.instanceMatrix.array, ha = this.burHoles.instanceMatrix.array;
    for (let b = 0; b < NBUR; b++) { wm(ma, b * 16, BUR[b].x, 0, BUR[b].z, BUR_R * 1.4); ma[b * 16 + 5] = BUR_R * 0.7; wm(ha, b * 16, BUR[b].x, BUR_R * 0.7 + 0.08, BUR[b].z, BUR_IN * 1.05); this.burRings[b].position.set(BUR[b].x, 0.35, BUR[b].z); }
    this.burMounds.instanceMatrix.needsUpdate = this.burHoles.instanceMatrix.needsUpdate = true;
    this.camX = this.camZ = 0; this._mapSeed = null;
    return true;
  }

  setName(o, name, isMe) {
    name = cleanText(name, 14, 'Yeti'); // single gate for every displayed name (network, bots, local): control/markup stripped, profanity masked
    if (o.spriteName === name && o.isMeTag === isMe) return;
    o.name = name; o.spriteName = name; o.isMeTag = isMe;
    const g = this.tagTex.image.getContext('2d'), sx = (o.id & 3) * 256, sy = (o.id >> 2) * 64;
    g.save(); g.clearRect(sx, sy, 256, 64); g.beginPath(); g.rect(sx, sy, 256, 64); g.clip(); g.translate(sx, sy);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (isMe) {
      g.font = '900 36px "Trebuchet MS", system-ui, sans-serif';
      g.lineWidth = 10; g.strokeStyle = 'rgba(10,30,60,0.95)';
      g.strokeText(name, 128, 22, 246); g.fillStyle = '#ffe066'; g.fillText(name, 128, 22, 246);
      g.font = '900 26px system-ui, sans-serif'; g.lineWidth = 7;
      g.strokeText('\u25BC', 128, 51); g.fillStyle = '#fff7b0'; g.fillText('\u25BC', 128, 51);
    } else {
      g.font = '800 30px "Trebuchet MS", system-ui, sans-serif'; // (rival names: readable on the bright snow at phone size, still quieter than your own)
      g.lineWidth = 7; g.strokeStyle = 'rgba(10,30,60,0.7)';
      const tag = this.icon(o) + name;
      g.strokeText(tag, 128, 34, 246); g.fillStyle = !o.bot || o.human ? '#9dffb0' : 'rgba(240,248,255,0.92)'; g.fillText(tag, 128, 34, 246);
    }
    g.restore();
    this.tagDirty = true;
  }

  /** 0..1 for the music's intensity: calm at the start, up with rank and mass, full in the last minute */
  musicK() {
    if (this.match && this.match.t <= MATCH_T - RING_AT) return 1;
    const me = this.owners[this.me];
    if (!me.alive) return 0.35;
    let above = 0; for (let k = 0; k < NOWN; k++) { const q = this.owners[k]; if (q !== me && q.alive && q.mass > me.mass) above++; }
    return Math.min(0.95, 0.35 + 0.3 * Math.max(0, 1 - above / 20) + 0.3 * Math.min(1, me.mass / 3000));
  }
  /** bots are marked as what they are */
  icon(o) { return o.id === this.me || o.boss ? '' : !o.bot || o.human ? '👤 ' : '🤖 '; }
  /** people other than me in the game? Chat, join and leave lines are only told then */
  peers() { return this.mp === 'client' || (this.mp === 'host' && !!this.net && this.net.clients.size > 0); }

  // ---- per-player skins: one shared InstancedMesh per skin id
  validSkin(id) { return VALID_SKIN.has(id) ? id : 'classic'; }
  validTrail(id) { return VALID_TRAIL.has(id) ? id : 'classic'; }
  mySkin() { try { return this.validSkin(this.save.selected('skin')); } catch { return 'classic'; } }
  myTrail() { try { return this.validTrail(this.save.selected('trail')); } catch { return 'classic'; } }
  skinEntry(id) {
    let e = this.skinPool.get(id);
    if (e) return e;
    let skin;
    try { skin = makeSkin(id, 0, true); } catch { skin = makeSkin('classic'); }
    const mesh = new THREE.InstancedMesh(skin.geometry, skin.material, CAP);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0;
    if (id === 'classic') { mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 3).fill(1), 3); mesh.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    this._scene.add(mesh);
    e = { skin, mesh, n: 0 }; this.skinPool.set(id, e); this.skinList.push(e);
    skin.pending?.then((ok) => {   // a set skin's lazy pack arrived: the same mesh wears the real thing
      if (!ok || this.skinPool.get(id) !== e) return;
      const next = makeSkin(id, 0, true);
      mesh.geometry = next.geometry; mesh.material = next.material; disposeSkin(e.skin); e.skin = next;
    });
    return e;
  }
  /** set a player's skin/trail ids (unknown -> classic) and the colour derived from the skin */
  setSkin(o, sk, tr) {
    o.skin = this.validSkin(sk); o.trail = this.validTrail(tr);
    this.setColor(o, SKIN_COL.get(o.skin) || 0xffffff);
  }
  botLook(o) {
    const P = this.botPool, rv = !this.mp && RIVALS[o.id];
    this.setSkin(o, rv ? 'classic' : P[(Math.random() * P.length) | 0], Math.random() < 0.5 ? 'classic' : TRAILS[(Math.random() * TRAILS.length) | 0].id);
    if (o.skin === 'classic') this.setColor(o, rv ? rv.col : BOT_TINTS[o.id % BOT_TINTS.length]);
  }

  setColor(o, hex) {
    o.col = hex;
    this.tmpC.setHex(hex);
    o.cr = this.tmpC.r; o.cg = this.tmpC.g; o.cb = this.tmpC.b;
  }

  // ------------------------------------------------------------------ food grid
  gIdx(x, z) { return clampN(((x + R) / GS) | 0, 0, GN - 1) * GN + clampN(((z + R) / GS) | 0, 0, GN - 1); }
  gAdd(i) {
    const c = this.gIdx(this.fx[i], this.fz[i]);
    const h = this.ghead[c];
    this.fnext[i] = h; this.fprev[i] = -1;
    if (h !== -1) this.fprev[h] = i;
    this.ghead[c] = i; this.fcell[i] = c; this.fin[i] = 1;
  }
  gRemove(i) {
    if (!this.fin[i]) return;
    const p = this.fprev[i], n = this.fnext[i];
    if (p !== -1) this.fnext[p] = n; else this.ghead[this.fcell[i]] = n;
    if (n !== -1) this.fprev[n] = p;
    this.fin[i] = 0;
  }
  foodSize(v) { return (v >= 5 ? 1.05 : v >= 2 ? 0.76 : 0.62) * this.fs; }
  writeFood() { /* pellets are drawn compactly from the grid every frame (see render) */ }
  setFoodColor(i, hex) {
    this.fcol[i] = hex;
    this.tmpC.setHex(hex); if (hex !== 0xffc400) this.tmpC.lerp(WHITE, 0.2); // pastel crystals
    this.fcr[i] = this.tmpC.r; this.fcg[i] = this.tmpC.g; this.fcb[i] = this.tmpC.b;
  }
  foodMark(i) { if (this.mp === 'host' && !this.fd[i]) { this.fd[i] = 1; this.fdl[this.fdn++] = i; } }
  foodPlace(i, x, z, v) {
    this.gRemove(i);
    this.fx[i] = x; this.fz[i] = z; this.fv[i] = v;
    if (v > 0) this.gAdd(i);
    this.writeFood(i);
    this.foodMark(i);
  }
  foodMove(i, x, z) {
    this.gRemove(i);
    this.fx[i] = x; this.fz[i] = z;
    this.gAdd(i);
    this.writeFood(i);
    this.foodMark(i);
  }
  baseVal(i) { return this.map.food < 1 && i % 100 >= this.map.food * 100 ? 0 : i % 60 === 0 ? 5 : 1; } // small maps use a share of the pellet pool
  randPos(out, pad) {
    const a = Math.random() * 6.2832, d = Math.sqrt(Math.random()) * (R - pad);
    out.x = Math.cos(a) * d; out.z = Math.sin(a) * d;
    if (this.terrain.walls) this.terrain.free(out, pad);
  }
  /** pellet respawn position: ~65% in a ring around a random active human (keeps the player's view ~3x denser) */
  foodPos(out) {
    if (Math.random() < 0.8) {
      const o = this.hum();
      if (o) { const a = Math.random() * 6.2832, d = 6 + Math.sqrt(Math.random()) * 110, x = o.lx + Math.cos(a) * d, z = o.lz + Math.sin(a) * d; if (x * x + z * z < (R - 4) * (R - 4) && !this.terrain.solid(x, z, 1)) { out.x = x; out.z = z; return; } }
    }
    this.randPos(out, 2);
  }
  hum() {
    const ow = this.owners; let n = 0, pick = null;
    for (let k = 0; k < NOWN; k++) { const o = ow[k]; if (o.alive && (k === this.me || (o.human && !o.bot))) { n++; if (Math.random() * n < 1) pick = o; } }
    return pick;
  }
  /** teleport a small single-cell bot next to (x,z) with mass m */
  placeBot(o, x, z, m) {
    if (this.terrain.walls) { const p = { x, z }; this.terrain.free(p, KR * Math.sqrt(m)); x = p.x; z = p.z; }
    for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (c.on && c.o === o.id) { c.x = c.tx = c.px0 = c.lsx = x; c.z = c.tz = c.pz0 = c.lsz = z; c.vx = c.vz = 0; c.m = m; c.r = KR * Math.sqrt(m); } }
    o.cx = o.lx = o.tx = x; o.cz = o.lz = o.tz = z; o.mass = m; o.wanderT = 4;
  }
  /** lively start: dense pellets + 3 bots (2 prey, 1 slight threat) close to a freshly spawned player */
  seedAround(x, z, m) {
    if (this.mp === 'client') return;
    for (let k = 0, n = 0; k < 7000 && n < 650; k++) {
      const i = (Math.random() * FOOD) | 0; if (i % 60 === 0 || this.fv[i] === 0) continue;
      const a = Math.random() * 6.2832, d = 5 + Math.sqrt(Math.random()) * 55, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      if (px * px + pz * pz > (R - 4) * (R - 4)) continue;
      this.foodMove(i, px, pz); n++;
    }
    for (let c = 0; c < 6; c++) { const ca = c * 1.047 + Math.random() * 0.5, cd = 14 + Math.random() * 36, qx = x + Math.cos(ca) * cd, qz = z + Math.sin(ca) * cd, hex = FOOD_PAL[(Math.random() * FOOD_PAL.length) | 0]; for (let k = 0; k < 14; k++) { const a = Math.random() * 6.2832, d = Math.random() * 5, px = qx + Math.cos(a) * d, pz = qz + Math.sin(a) * d; if (px * px + pz * pz < (R - 4) * (R - 4)) this.spawnPellet(px, pz, 2, hex); } }
    const sp = [0.5, 0.6, 0.7, 0.8, 0.55, 0.65, 1.0]; let j = 0;
    for (let k = 0; k < 40; k++) { const a = k * 0.157 + Math.random() * 0.1, d = 7 + Math.random() * 9, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (px * px + pz * pz < (R - 4) * (R - 4)) this.spawnPellet(px, pz, 3, [0xff4f86, 0xffc400, 0x2fd67a, 0x3fa8ff, 0xb070ff][k % 5]); }
    for (let k = 1; k < NOWN && j < 7; k++) {
      const o = this.owners[k];
      if (!o.alive || !o.bot || o.human || o.cellN !== 1) continue;
      const a = Math.random() * 6.2832, d = 24 + j * 7 + Math.random() * 8;
      this.placeBot(o, x + Math.cos(a) * d, z + Math.sin(a) * d, m * sp[j]); j++;
    }
    this.nearT = 3;
  }
  /** keep a few bots roaming near the human player */
  nearTick(dt) {
    if (this.mp === 'client' || this.state !== 'play') return;
    this.nearT = (this.nearT || 0) - dt;
    if (this.nearT > 0) return;
    this.nearT = 2.5;
    const me = this.owners[this.me];
    if (!me.alive) return;
    const early = this.time - me.t0 < 90;
    if (early && (this.strT = !this.strT)) { const ux = me.ldx || 0, uz = me.ldz || 1, hex = FOOD_PAL[(Math.random() * FOOD_PAL.length) | 0]; for (let k = 0; k < 6; k++) { const px = me.lx + ux * (16 + k * 3.2) - uz * Math.sin(k * 0.7) * 3, pz = me.lz + uz * (16 + k * 3.2) + ux * Math.sin(k * 0.7) * 3; if (px * px + pz * pz < (R - 4) * (R - 4)) this.spawnPellet(px, pz, 2, hex); } }
    if (!early && this.time - me.t0 > 60 && (this.bigT = (this.bigT || 0) + 2.5) >= 30) { // büyük lokma: rare big pellet cluster near the player
      this.bigT = 0; const ca = Math.random() * 6.2832, cd = 30 + Math.random() * 40, qx = me.lx + Math.cos(ca) * cd, qz = me.lz + Math.sin(ca) * cd, n = 5 + ((Math.random() * 3) | 0);
      for (let k = 0; k < n; k++) { const a2 = Math.random() * 6.2832, d2 = Math.random() * 9, px = qx + Math.cos(a2) * d2, pz = qz + Math.sin(a2) * d2; if (px * px + pz * pz < (R - 4) * (R - 4)) this.spawnPellet(px, pz, 20 + ((Math.random() * 21) | 0), 0xffd24a); }
      this.toast('BÜYÜK LOKMA! 🍖', 1800, P_MINOR);
    }
    if (me.mass < 500) { const nb = Math.min(6, 1 + ((me.mass / 50) | 0)), hx = FOOD_PAL[(Math.random() * FOOD_PAL.length) | 0]; for (let k = 0; k < nb; k++) { const a1 = Math.random() * 6.2832, d1 = 8 + Math.random() * 50, px = me.lx + Math.cos(a1) * d1, pz = me.lz + Math.sin(a1) * d1; if (px * px + pz * pz < (R - 4) * (R - 4)) this.spawnPellet(px, pz, 1, hx); } } // density scales with player mass
    let near = 0, far = null, pn = 0;
    for (let k = 1; k < NOWN; k++) {
      const o = this.owners[k];
      if (!o.alive || !o.bot || o.human) continue;
      const d = hyp(o.lx - me.lx, o.lz - me.lz);
      if (d < 90) { near++; if (o.mass > me.mass * 0.35 && o.mass < me.mass * 0.85 && o.cellN === 1) pn++; } else if (d > 160 && o.cellN === 1 && (!far || Math.random() < 0.3)) far = o;
    }
    if ((near >= (early ? 5 : this.time - me.t0 > 60 ? 4 : 3) && pn > 0) || !far) return;
    // relocations are rare and always happen OFF-SCREEN (both where the bot was and where it lands), so nobody sees a bot pop in/out
    if (this.time < (this.relocT || 0)) return;
    const view = this.camH * 1.25 + 30;
    if (hyp(far.lx - this.camX, far.lz - this.camZ) < view) return;
    this.relocT = this.time + 9 + Math.random() * 5;
    const a = Math.random() * 6.2832, d = view + 10 + Math.random() * 25, m = me.mass * (early ? 0.4 + Math.random() * 0.45 : pn === 0 ? 0.5 + Math.random() * 0.3 : 0.5 + Math.random() * 0.8);
    this.placeBot(far, me.lx + Math.cos(a) * d, me.lz + Math.sin(a) * d, Math.max(12, m));
    far.tx = me.lx; far.tz = me.lz; far.wanderT = 3; // drift in from the edge of the screen
  }
  spawnPellet(x, z, v, hex) {
    if (this.terrain.walls && this.terrain.solid(x, z, 1)) return -1;
    for (let k = 0; k < SPARE; k++) {
      let i = this.spareHint + k; if (i >= FT) i -= SPARE;
      if (this.fv[i] === 0) { this.fej[i] = 0; this.spareHint = i + 1 >= FT ? FOOD : i + 1; this.setFoodColor(i, hex); this.foodPlace(i, x, z, v); return i; }
    }
    return -1;
  }

  // ------------------------------------------------------------------ world init
  initWorld(seed) {
    const p = { x: 0, z: 0 };
    this.fs = 1;
    this.mt = 0; this.ferry.on = this.ferry.warn = false; this.tilt.on = this.tilt.warn = false; this.tilt.white = 0; this.tilt.shake = -1;
    this.genTerrain(seed === undefined ? (Math.random() * 2147483647) | 0 : seed);
    this.zn.st = 0; this.zn.r = R; this.zn.next = 150 + Math.random() * 30;
    this.rain.st = 0; this.rain.next = 150 + Math.random() * 60; this.storm.on = false; this.storm.next = 35 + Math.random() * 25; this.stormA.visible = this.stormB.visible = false;
    this.wo.st = 0; this.wo.k = 0; this.wo.next = 240 + Math.random() * 120; this.dirCalm = 25; this.boss.id = -1; this.boss.next = 280 + Math.random() * 40; this.av.st = 0; this.av.next = 150 + Math.random() * 60; for (const f of this.forts) { f.own = -1; f.prog = 0; f.cand = -1; }
    this.trails.clear();
    for (let i = 0; i < FT; i++) { this.gRemove(i); this.fv[i] = 0; }
    this.ghead.fill(-1); this.fin.fill(0);
    this.town.reset();
    for (let i = 0; i < FOOD; i++) {
      this.randPos(p, 2);
      const gold = i % 60 === 0;
      this.setFoodColor(i, gold ? 0xffc400 : FOOD_PAL[(Math.random() * FOOD_PAL.length) | 0]);
      this.fx[i] = p.x; this.fz[i] = p.z; this.fv[i] = this.baseVal(i);
      if (this.fv[i]) this.gAdd(i);
    }
    for (let i = 0; i < NVIR; i++) { this.randPos(p, 12); this.vx[i] = p.x; this.vz[i] = p.z; this.von[i] = 1; this.vt[i] = 0; }
    this.vDirty = true;
    for (let i = 0; i < NPUP; i++) { this.randPos(p, 12); this.px[i] = p.x; this.pz[i] = p.z; this.pon[i] = 1; this.ptype[i] = i === 7 || i === 23 ? 4 : i % 4; this.pt[i] = 0; this.setPupColor(i); }
    for (const c of this.cells) c.on = false;
    if (this.town) { if (!this.map.ev.town) this.town.at = 1e9; else if (this.town.at >= 1e9) this.town.reset(); } // no balloon town on other maps (and no events held back for it)
    { const ids = SKINS.filter((k) => k.id !== 'classic' && !k.set).map((k) => k.id);   // (no set skins: each would pull its lazy pack)
      for (let i = ids.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [ids[i], ids[j]] = [ids[j], ids[i]]; } this.botPool = ['classic'].concat(ids.slice(0, 11)); }
    // bots
    const names = generateNames(NOWN, [this.nick]);
    for (let i = 0; i < NOWN; i++) {
      const o = this.owners[i];
      o.bot = i !== 0; o.human = null; o.hold = 0; o.key = 0; o.away = false; o.alive = false; o.wasAlive = false; o.respawnT = 0; o.shield = o.magnet = o.speed = o.boostT = o.boostCd = 0;
      if (i === 0) { this.setSkin(o, this.mySkin(), this.myTrail()); this.setName(o, this.nick || 'Sen', true); } else {
        this.tmpC.setHSL((i * 0.6180339) % 1, 0.72, 0.56);
        this.setColor(o, this.tmpC.getHex()); this.botLook(o);
        this.setName(o, !this.mp && RIVALS[i] ? RIVALS[i].name : names[i], false);
        o.isMeTag = false;
      }
    }
    this.fdn = 0; this.fd.fill(0);
    if (this.mp !== 'client') {
      for (let i = 1; i < NOWN; i++) {
        let m = 22 * Math.exp(Math.random() * 3.4);
        if (i <= 3) m = rnd(900, 2600);
        this.spawnOwner(this.owners[i], m);
      }
      this.popTarget = this.map.pop || this.popCenter(); this.popT = rnd(4, 9);
      const want = Math.round(this.popTarget);
      const cand = [];
      for (let i = 4; i < NOWN; i++) if (this.mp || !RIVALS[i]) cand.push(i);
      for (let n = NOWN - want; n > 0 && cand.length; n--) { const j = (Math.random() * cand.length) | 0; this.removeBot(this.owners[cand[j]], false); cand.splice(j, 1); }
    }
  }

  genTerrain(seed) {
    this.seed = seed;
    const T = this.terrain;
    T.gen(seed, this.mapId);
    if (this.props) { this.props.R = R; this.props.gen(seed); }
    const w = (mesh, arr, n, h) => {
      const a = mesh.instanceMatrix.array;
      for (let i = 0; i < n; i++) wm(a, i * 16, arr[i * 3], h, arr[i * 3 + 1], arr[i * 3 + 2]);
      mesh.count = n; mesh.instanceMatrix.needsUpdate = true;
    };
    w(this.deepMesh, T.deep, T.nDeep, 0);
    w(this.iceMesh, T.ice, T.nIce, 0);
    const ra = this.rampMesh.instanceMatrix.array;
    for (let i = 0; i < NRAMP; i++) { const r = T.ramp[i * 3 + 2]; wm(ra, i * 16, T.ramp[i * 3], 0, T.ramp[i * 3 + 1], r); ra[i * 16 + 5] = r * 0.45; }
    this.rampMesh.count = T.nRamp; this.rampMesh.instanceMatrix.needsUpdate = true;
    const pa = this.padMesh.instanceMatrix.array;
    for (let i = 0; i < NPAD; i++) { const h = T.pad[i * 3 + 2] / 2; wmq(pa, i * 16, T.pad[i * 3], 0, T.pad[i * 3 + 1], PAD_R, 1, PAD_R, 0, Math.sin(h), 0, Math.cos(h)); }
    this.padMesh.count = T.nPad; this.padMesh.instanceMatrix.needsUpdate = true;
    this.padT.fill(0); this.padMesh.instanceColor.array.fill(1); this.padMesh.instanceColor.needsUpdate = true;
  }

  /** HIZ PEDİ: a lit pad under any ball fires once and goes dark for PAD_CD s. Host / solo grants the HIZ power-up (it reaches clients through the snapshot);
   *  a client runs the same check on the smoothed cells only to dim the pad (visual, no effect). */
  padTick(dt) {
    const T = this.terrain, pt = this.padT, col = this.padMesh.instanceColor, auth = this.mp !== 'client';
    for (let p = 0; p < NPAD; p++) if (pt[p] > 0 && (pt[p] -= dt) <= 0) { col.array.fill(1, p * 3, p * 3 + 3); col.needsUpdate = true; }
    for (let i = 0; i < CAP; i++) {
      const c = this.cells[i];
      if (!c.on) continue;
      const p = T.padAt(c.x, c.z, c.r), o = this.owners[c.o];
      if (p < 0 || pt[p] > 0 || o.hideT > 0) continue;
      pt[p] = PAD_CD; col.array[p * 3] = col.array[p * 3 + 1] = 0.3; col.array[p * 3 + 2] = 0.38; col.needsUpdate = true;
      if (auth) { o.speed = Math.max(o.speed, PAD_T); this.sfxTo(o.id, 'slide', 1, c.x, c.z); }
    }
  }

  setPupColor(i) {
    this.tmpC.setHex(PUP_TYPES[this.ptype[i]].col);
    const a = this.pupMesh.instanceColor.array;
    a[i * 3] = this.tmpC.r; a[i * 3 + 1] = this.tmpC.g; a[i * 3 + 2] = this.tmpC.b;
    this.pupMesh.instanceColor.needsUpdate = true;
  }

  newCell(o, x, z, m) {
    for (let i = 0; i < CAP; i++) {
      const c = this.cells[i];
      if (!c.on) { c.on = true; c.o = o.id; c.x = c.tx = x; c.z = c.tz = z; c.vx = c.vz = 0; c.pop = 0; c.m = m; c.r = KR * Math.sqrt(m); c.merge = 0; c.killer = -1; c.mvx = c.mvz = 0; c.qx = c.qy = c.qz = 0; c.qw = 1; c.px0 = x; c.pz0 = z; c.lsx = x; c.lsz = z; c.rampT = 0; c.pcd = 0; c.bt = 0; return c; }
    }
    return null;
  }

  spawnOwner(o, m) {
    const p = { x: 0, z: 0 };
    for (let t = 0; t < 10; t++) {
      this.randPos(p, 25);
      let ok = !this.props.blockedAt(p.x, p.z, 4);
      if (ok && o.bot && t < 9 && this.state === 'play' && hyp(p.x - this.camX, p.z - this.camZ) < this.camH * 1.25 + 30) ok = false; // bots never pop in on screen
      for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (c.on && c.m > m * 0.8 && (c.x - p.x) * (c.x - p.x) + (c.z - p.z) * (c.z - p.z) < 900) { ok = false; break; } }
      if (ok) break;
    }
    if (!o.bot && o.id === this.me && this.state !== 'title' && this.mp !== 'client') {
      // fort-side spawn, but never next to a big cell (spawning beside the leader felt unfair)
      let best = -1, bx = p.x, bz = p.z;
      for (let t = 0; t < 12; t++) {
        const f = this.forts[(Math.random() * this.map.forts.filter((q) => Math.abs(q[0]) < 1e4).length) | 0], a0 = Math.atan2(-f.z, -f.x) + (Math.random() - 0.5) * 1.2, dd = FR + 34, x = f.x + Math.cos(a0) * dd, z = f.z + Math.sin(a0) * dd;
        let near = 1e9;
        for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (!c.on || c.m < m * 2) continue; const sd = 45 + 5 * Math.sqrt(c.m); const d = hyp(c.x - x, c.z - z) - sd; if (d < near) near = d; }
        if (near > best) { best = near; bx = x; bz = z; }
        if (near > 0) break;
      }
      p.x = bx; p.z = bz;
    }
    const pal = this.net?.friend && o.human && o.id !== this.me && this.owners[this.me];      // (a friend starts next to you, not somewhere on a huge map)
    if (pal && pal.alive) for (let t = 0, a = Math.random() * 6.28; t < 12; t++, a += 0.55) {
      const d = pal.maxR * 2 + 22, x = pal.cx + Math.cos(a) * d, z = pal.cz + Math.sin(a) * d;
      if (hyp(x, z) > R - 20 || this.props.blockedAt(x, z, 4)) continue;
      p.x = x; p.z = z; break;
    }
    if (this.terrain.walls) this.terrain.free(p, KR * Math.sqrt(m) + 1);
    this.newCell(o, p.x, p.z, m);
    this.props.clearStuck(o.id);
    if (o.id === this.me) { this.titleIdx = 0; this.msIdx = 0; this.camSnap = true; }
    o.away = false; o.alive = true; o.wasAlive = true; o.cellN = 1; o.mass = m; o.cx = p.x; o.cz = p.z; o.lx = p.x; o.lz = p.z;
    o.boostT = o.boostCd = o.splitCd = o.magnet = o.speed = 0; o.hideT = o.burCd = o.fleeT = 0; o.tire = o.reactT = 0; o.hadThr = o.tiring = false; o.shield = o.bot ? 0 : (o.id === this.me ? 60 : 6); o.prot = !o.bot && o.id === this.me;
    o.kills = 0; o.xpRun = 0; o.t0 = this.time; o.bestRank = 99; o.maxMass = m; o.killer = -1;
    o.pers = o.bot && !o.boss ? 1 + ((Math.random() * 5) | 0) : 0;
    o.tx = p.x; o.tz = p.z; o.wanderT = 0; o.mag = 0;
    o.dx = Math.cos(Math.random() * 6.28); o.dz = Math.sin(Math.random() * 6.28);
    if (!o.bot && this.state !== 'title') this.seedAround(p.x, p.z, m);
    if (o.id === this.me && this.mp !== 'client' && this.state !== 'title') { this.sessT = this.time; for (let k = this.match ? 1 : 4; k < NOWN; k++) { const b = this.owners[k]; const ap = this.match && capK(b.id) > APEX_K; if (!b.alive || !b.bot || b.human || b.cellN !== 1 || (!ap && (b.mass < 60 || Math.random() < 0.4))) continue; const nm = ap ? APEX_M0 * (RIVALS[b.id]?.k || 1) : 14 * Math.exp(Math.random() * 3.2); for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (c.on && c.o === b.id) { c.m = nm; c.r = KR * Math.sqrt(nm); } } b.mass = nm; } }
    if (o.id === this.me && this.mp !== 'client' && this.state !== 'title') this.spawnPrey(o);
    if (o.id === this.me) { this.earlyEats = 0; this.firstEat = false; this.lastRankToast = 0; this.msDone = null; this.bigT = 0; this.rankBest = 99; }
  }

  startMass() { return 24; } // everybody starts equal (XP / level is cosmetic only)

  // ------------------------------------------------------------------ lifecycle
  start() {
    this.state = 'title';
    this.pick = mapOfDay(this.playerLv); // GÜNÜN HARİTASI is chosen until the player taps another one
    this.showTitle();
    this.hud.root.classList.add('ag-menu');
    this.link();
    const inv = takeArenaInvite();
    if (inv && !NET_LOCAL) setTimeout(() => { if (!this.disposed && this.state === 'title') this.onlineGate(() => this.doJoin(inv, () => this.openBrowser())); }, 150);
  }

  playSolo() {
    if (this.mp) return;
    this.stopPresence();
    this.deaths = 0; this.bestStreak = 0; this.kStreak = 0; this.chainPts = 0;
    this.startMatch();
    this.state = 'play';
    this.clearScreen();
    this.hud.root.classList.remove('ag-menu');
    const o = this.owners[this.me];
    this.setName(o, this.nick || 'Sen', true);
    o.bot = false;
    this.spawnOwner(o, this.startMass());
    this.lastLevel = lvlOf(this.xp);
    this.audio?.init?.();
    this.audio?.whoosh?.();
  }

  /** solo match: MATCH_T seconds, the final rank decides the medal and a snowflake bonus */
  startMatch() {
    this.match = this.mp ? null : { t: MATCH_T, w1: 0, s: 0 };
    this.matchDone = false;
    this.town.reset(); if (!this.map.ev.town) this.town.at = 1e9; this.clearBanner(); this.mt = 0;
    this.rival = -1; this.rivalT = 0;
    this.bty = null; if (this.match) { const n = parseInt(lsGet(BTY_KEY, '0'), 10) || 0; lsSet(BTY_KEY, n + 1); this.bty = { k: n % BTY.length, v: 0, done: false }; } // seeded by the match index: rotates every match
    if (this.match) { this.zn.st = 0; this.zn.r = R; this.zn.next = 1e9; } // online rooms keep their ring; the ring of a solo match belongs to the last minute only
    if (this.match) { this.rain.st = 0; this.rain.next = RAIN_FIRST + Math.random() * 6; this.toast(this.map.hint || "4 dakikada ilk 3'e gir!", 3500, P_EVENT); }
    this.link();
  }
  // hand every shader to the driver at once (they link in parallel) instead of one blocking link per object on the first frame
  link() { try { this.renderer.compile(this._scene, this._camera); } catch { /* a failed warm-up never stops the match */ } }
  /** one named rival: a bit heavier than you, it hunts you (think) and is marked on the leaderboard; eating it pays a bonus */
  rivalTick(dt) {
    this.rivalT -= dt;
    if (this.rivalT > 0) return;
    this.rivalT = 1;
    const me = this.owners[this.me], r = this.rival >= 0 ? this.owners[this.rival] : null;
    if (r && r.alive && !r.away && r.mass > me.mass * 0.6) return;
    if (!me.alive) return;
    const id = pickRival(this.owners, this.me, me.mass);
    if (id < 0 || id === this.rival) return;
    this.rival = id;
  }
  /** KRAL AVI progress (solo match only): goal k gets n more; completing pays once */
  bountyAdd(k, n) {
    const b = this.bty; if (!b || b.done || b.k !== k || this.matchDone) return;
    b.v += n; if (b.v < BTY[k][1]) return;
    b.done = true; this.toast('🎯 KRAL AVI TAMAM! +' + BTY_PAY + ' ❄️', 2600); this.audio?.milestone?.(4);
    try { this.save?.addCoins?.(BTY_PAY); } catch { /* ignore */ }
    try { this._track?.('arena_bounty', { bounty: 1 }); } catch { /* ignore */ } // meta.js counts it as one KÜRSÜ ÖDÜLÜ tick
  }
  matchTick(dt) {
    const M = this.match;
    if (!M || this.matchDone || this.mp || (this.state !== 'play' && this.state !== 'dead')) return;
    if (this.resultEl) { this.match = null; return; } // final death already showed the result: this match is over
    M.t -= dt;
    if (M.t > 0) {
      this.rivalTick(dt);
      if (this.kingId === this.me && this.state === 'play') this.bountyAdd(1, dt);
      if (!M.w1 && M.t < RING_AT) { M.w1 = 1; this.toast('BUZ ÇEMBERİ! Dövüş zamanı', 2200, P_DANGER); this.audio?.milestone?.(2); this.zoneBegin(); }
      const s = Math.ceil(M.t);
      if (M.t < 6 && s !== M.s) { M.s = s; this.toast(String(s), 700, P_DANGER); this.snd('tick'); }
      return;
    }
    this.matchEnd();
  }
  matchEnd() {
    const o = this.owners[this.me];
    this.matchDone = true;
    this.town.report();
    if (this.ghost) this.ghostClean(this.ghost);
    let rank = NOWN; // dead at the final bell = unranked (bestRank would reward a ghost)
    if (o.alive) {
      rank = 1;
      for (let k = 0; k < NOWN; k++) { const q = this.owners[k]; if (q !== o && q.alive && q.mass > o.mass) rank++; }
    }
    this.finishMatch(rank, this.owners.filter((q) => q.alive && !q.boss).sort((a, b) => b.mass - a.mass).slice(0, 3).map((q) => ({ n: q.name, m: q.mass, me: q === o })));
  }
  finishMatch(rank, podium) {
    const o = this.owners[this.me];
    this.matchRank = rank;
    const again = !!this.mp && performance.now() - (this.paidAt ?? -1e9) < 60000; if (this.mp && !again) this.paidAt = performance.now();      // (dropped and back under the same podium: already paid)
    if (again) { this.earned = 0; this.xpGain = 0; }
    if (o.alive) { if (!again) this.bank(o); o.shield = 1e9; o.mag = 0; } // frozen and untouchable under the result card
    this.inp.mag = 0; this.stickId = null; this.hud.stick.style.display = 'none';
    this.endMass = o.alive ? o.mass : 0;
    this.podium = podium;
    const bonus = again ? 0 : rank === 1 ? 100 : rank <= 3 ? 50 : rank <= 10 ? 25 : 0;
    this.matchBonus = bonus;
    if (bonus > 0) { this.earned = (this.earned || 0) + bonus; try { if (this.save && typeof this.save.addCoins === 'function') this.save.addCoins(bonus); } catch { /* ignore */ } }
    this.state = 'dead'; this.deadT = 0;
    this.audio?.milestone?.(rank <= 3 ? 5 : 2);
  }
  /** result screen -> new match: drop the old balls first (the player may still be alive when the clock ran out) */
  retireMe() {
    for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (c.on && c.o === this.me) c.on = false; }
    const o = this.owners[this.me]; o.alive = false; o.wasAlive = false; o.shield = 0; o.cellN = 0;
  }

/** online: the other people stay findable, an arrow with the name at the screen edge while their ball is out of view (nearest three) */
  matesTick(me) {
    const M = this.mates || (this.mates = []);
    let n = 0;
    if (this.mp && this.state === 'play' && me.alive) {
      const far = (o) => (o.cx - me.cx) ** 2 + (o.cz - me.cz) ** 2;
      for (const o of this.owners.filter((q) => q !== me && !q.bot && q.alive && q.hideT <= 0).sort((a, b) => far(a) - far(b)).slice(0, 3)) {
        const dx = o.cx - this.camX, dz = o.cz - this.camZ, asp = this.sz.x / Math.max(1, this.sz.y);
        if (Math.abs(dx) < this.camH * 0.62 * asp && Math.abs(dz) < this.camH * 0.62) continue;      // on screen
        let e = M[n]; if (!e) { e = M[n] = document.createElement('div'); e.className = 'ag-town ag-mate'; e.innerHTML = '<i>▲</i><b></b>'; this.hud.root.appendChild(e); }
        const a = Math.atan2(dx, -dz), deg = Math.round(a * 19.1) * 3, key = deg + o.name; n++;
        if (e._k === key) continue;
        e._k = key; e.style.display = 'block'; e.style.left = (50 + Math.sin(a) * 36).toFixed(1) + '%'; e.style.top = (50 - Math.cos(a) * 30).toFixed(1) + '%';
        e.firstChild.style.transform = 'rotate(' + deg + 'deg)'; e.lastChild.textContent = o.name;
      }
    }
    for (; n < M.length; n++) if (M[n]._k) { M[n]._k = ''; M[n].style.display = 'none'; }
  }

  respawnMe() {
    this.closeResult();
    if (this.hud.btns) this.hud.btns.style.display = '';
    if (this.mp === 'client') { this.net && this.net.send({ t: 'respawn' }); this.titleIdx = 0; this.msIdx = 0; this.lastMyMass = 0; this.state = 'play'; this.owners[this.me].t0 = this.time; this.owners[this.me].maxMass = 0; this.owners[this.me].bestRank = 99; return; }
    const o = this.owners[this.me];
    o.bot = false;
    this.spawnOwner(o, this.startMass());
    this.state = 'play';
    this.audio?.whoosh?.();
  }

  /** Back / Escape: in a match it toggles the pause card, anywhere else it leaves (as before) */
  onBack() {
    if (this.state === 'play' || this.state === 'dead' || this.pauseEl) this.setPaused(!this.pauseEl);
    else this.exit();
  }

  setPaused(on) {
    if (!on === !this.pauseEl || this.disposed) return;
    if (!on) { this.pauseEl.remove(); this.pauseEl = null; this.paused = false; return; }
    this.paused = !this.mp; // (online the host keeps simulating: the card only covers the screen)
    const el = document.createElement('div'); el.className = 'screen ag-pause';
    el.style.cssText = 'position:absolute;inset:0;z-index:40;pointer-events:auto;background:rgba(12,28,52,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)';
    el.innerHTML = '<div class="pause-card"><div class="pause-title">DURDU</div><div class="pause-stats"></div><button type="button" class="btn big">▶ DEVAM</button><div class="pause-row"><button type="button" class="btn mid alt">⌂ MENÜ</button></div></div>';
    const [res, menu] = el.querySelectorAll('button');
    res.addEventListener('click', (e) => { e.stopPropagation(); this.audio?.ui?.('confirm'); this.setPaused(false); });
    menu.addEventListener('click', (e) => { e.stopPropagation(); if (this.holdLeave(menu)) return; this.audio?.ui?.('back'); this.setPaused(false); this.exit(); });
    if (this.mp && this.net) {
      const st = el.querySelector('.pause-stats');
      st.textContent = 'Çevrimiçi maç sürüyor';
      const code = document.createElement('div'); code.className = 'ag-code'; code.textContent = 'Oda kodu: ' + this.net.code; st.after(code);
      this.roomButtons(res.parentNode, res);
    }
    for (const k of ['pointerdown', 'pointermove', 'pointerup']) el.addEventListener(k, (e) => e.stopPropagation()); // (taps on the card never steer the ball)
    this.hud.root.appendChild(el); this.pauseEl = el;
    if (this.inp) this.inp.mag = 0;
  }

  exit() {
    this._tok++;
    this.match = null; clearInterval(this._brT); this._brRender = null;
    if (this.net) { try { this.net.close(); } catch { /* ignore */ } this.net = null; }
    this.stopPresence();
    this.mp = null;
    if (this.onExit) this.onExit();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    clearInterval(this._brT); clearTimeout(this._tbT);
    if (this._escKey) window.removeEventListener("keydown", this._escKey);
    if (this.net) { try { this.net.close(); } catch { /* ignore */ } this.net = null; }
    this.stopPresence();
    this.unbindInput();
    if (this.worker) { this.worker.terminate(); URL.revokeObjectURL(this.workerUrl); this.worker = null; }
    if (this.hud && this.hud.root) this.hud.root.remove();
    if (this.screenEl) this.screenEl.remove();
    if (this.resultEl) this.resultEl.remove();
    this.snowfall.dispose(); this.trails.dispose(); this.mapScene.dispose(this._scene);
    const tx = (v) => { if (v && v.isTexture) v.dispose(); };
    this._scene.traverse((n) => {
      if (n.isInstancedMesh) n.dispose(); // frees the instanceMatrix / instanceColor GL buffers (keepGeo still guards shared geometry)
      if (n.geometry && !(n.userData && n.userData.keepGeo)) n.geometry.dispose();
      if (n.material) for (const m of [].concat(n.material)) { for (const k in m) tx(m[k]); if (m.uniforms) for (const k in m.uniforms) tx(m.uniforms[k].value); m.dispose(); }
    });
    for (const e of this.skinPool.values()) { try { disposeSkin(e.skin); } catch (er) { /* ignore */ } }
    this.skinPool.clear(); this.skinList.length = 0;
    this.groundTex.dispose();
    this._scene.clear();
  }

  // ------------------------------------------------------------------ input
  bindInput() {
    const d = this.dom;
    this._style = d.style.touchAction;
    d.style.touchAction = 'none';
    this.onDown = (e) => {
      this.audio?.init?.();
      if (this.state !== 'play' && !this.ghost) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (this.stickId !== null) return;
      if (this.tipT > 0 && this.tipT < 4) this.tipT = 4;
      this.stickId = e.pointerId; this.sx = e.clientX; this.sy = e.clientY;
      try { d.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      this.stickMouse = e.pointerType === 'mouse';
      if (!this.stickMouse) { this.hud.stick.style.display = 'block'; this.hud.stick.style.left = this.sx + 'px'; this.hud.stick.style.top = this.sy + 'px'; this.hud.knob.style.transform = 'translate(0px,0px)'; }
      this.onMove(e);
    };
    this.onMove = (e) => {
      if (e.pointerType === 'mouse') {
        this.mouse = { x: e.clientX, y: e.clientY };
        this.mouseSteer();
        return;
      }
      if (e.pointerId !== this.stickId) return;
      const dx = e.clientX - this.sx, dy = e.clientY - this.sy, len = hyp(dx, dy);
      this.setDir(dx, dy, len, 55);
      const k = len > 55 ? 55 / len : 1;
      this.hud.knob.style.transform = 'translate(' + dx * k + 'px,' + dy * k + 'px)';
    };
    this.onUp = (e) => {
      if (e.pointerId !== this.stickId) return;
      this.stickId = null;
      if (e.pointerType !== 'mouse') { this.inp.mag = 0; this.hud.stick.style.display = 'none'; }
    };
    d.addEventListener('pointerdown', this.onDown);
    d.addEventListener('pointermove', this.onMove);
    d.addEventListener('pointerup', this.onUp);
    d.addEventListener('pointercancel', this.onUp);
    this.mouse = null;
    this.onKey = (e) => {
      this.mouse = null;   // (keys take over until the mouse moves again)
      const dn = e.type === 'keydown' ? 1 : 0;
      if (e.target && e.target.tagName === 'INPUT') return;
      switch (e.code) {
        case 'KeyA': case 'ArrowLeft': this.keys.l = dn; break;
        case 'KeyD': case 'ArrowRight': this.keys.r = dn; break;
        case 'KeyW': case 'ArrowUp': this.keys.u = dn; break;
        case 'KeyS': case 'ArrowDown': this.keys.d = dn; break;
        case 'KeyQ': case 'KeyF': if (dn && !e.repeat) this.doEject(); break;
        case 'Space': if (dn && !e.repeat) this.doSplit(); e.preventDefault(); break;
        case 'ShiftLeft': case 'ShiftRight': case 'KeyE': if (dn && !e.repeat) this.doBoost(); break;
        default: break;
      }
      const kx = this.keys.r - this.keys.l, kz = this.keys.d - this.keys.u;
      if (kx || kz) this.setDir(kx, kz, hyp(kx, kz), 1);
      else if (this.stickId === null && dn === 0) this.inp.mag = 0;
    };
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('keyup', this.onKey);
  }

  unbindInput() {
    const d = this.dom;
    d.removeEventListener('pointerdown', this.onDown);
    d.removeEventListener('pointermove', this.onMove);
    d.removeEventListener('pointerup', this.onUp);
    d.removeEventListener('pointercancel', this.onUp);
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('keyup', this.onKey);
    d.style.touchAction = this._style || '';
  }

  /** the cursor steers from where the ball is on screen, not from the screen's centre: a cursor resting on the ball stops it */
  mouseSteer() {
    const m = this.mouse, me = this.owners[this.me], d = this.dom;
    if (!m || !me || !me.alive || !this._camera) return;
    this._camera.updateMatrixWorld();
    const v = this._pv3.set(me.lx, me.maxR, me.lz).project(this._camera), w = d.clientWidth || 1, h = d.clientHeight || 1;
    const dx = m.x - (v.x * 0.5 + 0.5) * w, dy = (m.y - (-v.y * 0.5 + 0.5) * h) / 0.857;   // (0.857: the ground is foreshortened by the camera's tilt)
    this.setDir(dx, dy, hyp(dx, dy), 0.18 * Math.min(w, h));
  }

  setDir(dx, dy, len, full) {
    const i = this.inp;
    if (len < 4 && full > 2) { i.mag = 0; return; }
    i.dx = dx / len; i.dz = dy / len;
    i.mag = clampN(len / full, 0, 1);
    if (i.mag < 0.12) i.mag = 0; else { i.ldx = i.dx; i.ldz = i.dz; }
  }

  doBoost() {
    if (this.state !== 'play') return;
    if (this.mp === 'client') { this.net && this.net.send({ t: 'b' }); return; }
    this.boost(this.owners[this.me]);
  }
  doEject() {
    if (this.state !== 'play') return;
    if (this.mp === 'client') { this.net && this.net.send({ t: 'e' }); return; }
    this.eject(this.owners[this.me]);
  }
  /** FIRLAT: each cell >= 40 mass spits a 12-mass snowball (costs 16); a pellet that hits an ice spike feeds it, 6 feeds shoot a new spike */
  eject(o) {
    if (!o.alive || o.hideT > 0 || (o.ejCd || 0) > 0) return false;
    o.ejCd = 0.12;
    const L = hyp(o.ldx, o.ldz) || 1, ux = o.ldx / L, uz = o.ldz / L;
    let did = false;
    for (let i = 0; i < CAP; i++) {
      const c = this.cells[i];
      if (!c.on || c.o !== o.id || c.m < 40) continue;
      c.m -= 16; did = true;
      const d = c.r + 4, px = c.x + ux * d, pz = c.z + uz * d;
      let hit = -1;
      for (let v = 0; v < NVIR; v++) {
        if (!this.von[v]) continue;
        const rx = this.vx[v] - c.x, rz = this.vz[v] - c.z, t = rx * ux + rz * uz;
        if (t > c.r && t < c.r + 40 && Math.abs(rx * uz - rz * ux) < VIRR + 1.5) { hit = v; break; }
      }
      if (hit < 0) { if (px * px + pz * pz < (R - 3) * (R - 3)) { const pi = this.spawnPellet(px, pz, 12, o.col); if (pi >= 0) { this.fej[pi] = 1; if (this.ejList.length < 40) this.ejList.push({ i: pi, sx: c.x, sz: c.z, t: 0 }); } } if (o.id === this.me) this.floatTxt('-16', c.x, c.z, '#cfeaff'); continue; }
      this.vf[hit]++;
      if (o.id === this.me && this._track) { try { this._track('arena_feed', {}); } catch (e) { /* ignore */ } }
      if (this.vf[hit] >= 6) {
        this.vf[hit] = 0;
        for (let v = 0; v < NVIR; v++) if (!this.von[v]) {
          const nx = this.vx[hit] + ux * 16, nz = this.vz[hit] + uz * 16;
          if (nx * nx + nz * nz < (R - 6) * (R - 6)) { this.vx[v] = nx; this.vz[v] = nz; this.von[v] = 1; this.vDirty = true; if (o.id === this.me) { this.toast('DİKEN FIRLADI!', 1800); for (let k = 0; k < 6; k++) this.floatTxt('❄', nx + rnd(-14, 14), nz + rnd(-14, 14), '#bfefff'); this.snd('crash'); } }
          break;
        }
      }
    }
    if (did && (o.id === this.me || o.human === 'host')) this.audio?.pop?.(0.4, 1);
    return did;
  }
  doSplit() {
    if (this.state !== 'play') return;
    if (this.mp === 'client') { this.net && this.net.send({ t: 's' }); return; }
    this.split(this.owners[this.me]);
  }

  // ------------------------------------------------------------------ abilities
  boost(o) {
    if (o.hideT > 0) { this.burOut(o); return false; }
    if (!o.alive || o.boostCd > 0 || o.mass < 30) return false;
    for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (c.on && c.o === o.id) c.m = Math.max(15, c.m * 0.97); }
    const B = boostFor(o.mass); o.boostT = B.t; o.boostMul = B.mul; o.boostCd = o.boostCdMax = B.cd * (o.bot ? 1.5 : 1); o.trailT = 0; // big balls charge longer/harder/more often; bots recover slower (no endless counter-boosting)
    if (o.id === this.me || o.human === 'host') this.audio?.whoosh?.();
    if (o.id === this.me) this.camKick = Math.max(this.camKick, 0.05);
    return true;
  }

  split(o) {
    if (!o.alive || o.hideT > 0 || o.splitCd > 0) return false;
    let n = 0;
    for (let i = 0; i < CAP; i++) if (this.cells[i].on && this.cells[i].o === o.id) this.tmpIdx[n++] = i;
    if (n >= MAXPIECES) return false;
    let did = false, total = n;
    for (let k = 0; k < n && total < MAXPIECES; k++) {
      const c = this.cells[this.tmpIdx[k]];
      if (!c.on || c.m < 40) continue;
      const half = c.m / 2;
      const nc = this.newCell(o, c.x, c.z, half);
      if (!nc) break;
      c.m = half; total++;
      nc.r = c.r;
      nc.vx = o.ldx * 30 * SPD; nc.vz = o.ldz * 30 * SPD;
      nc.merge = c.merge = 10 + Math.min(8, half * 0.004);
      did = true;
    }
    if (did) { o.splitCd = 0.3; if (o.id === this.me || o.human === 'host') this.audio?.pop?.(0.6, 1); }
    return did;
  }

  /** a ball hit something it cannot eat: leave the obstacle (n = unit normal pointing away from it, ov = overlap) and bounce back.
   *  The knockback grows with the speed into the contact (gentle when rolling, snappy on boost); squash + thud are rate limited. */
  bounceOff(c, o, nx, nz, ov, massHit) {
    c.x += nx * ov; c.z += nz * ov;
    const vin = c.vx * nx + c.vz * nz;
    if (vin < 0) { c.vx -= vin * nx; c.vz -= vin * nz; } // never keep velocity into the obstacle
    const into = -(c.mvx * nx + c.mvz * nz) - vin;
    if (into < 1.5 || c.pcd > 0) return into;
    const k = massHit === 0 ? Math.min(30, 1.5 + into * 0.7) : Math.min(70, 2.5 + into * 1.6);
    c.vx += nx * k; c.vz += nz * k;
    c.pcd = 0.3; c.bt = 0.24;
    if (massHit && into > 12 && o.shield <= 0) c.m = Math.max(12, c.m * (1 - 0.01 * clampN(into / 20, 0.5, 1.5)));
    const v = clampN(into / 30, 0.2, 0.9);
    if (c.o === this.me) { this.platform?.haptic?.('light'); if (into > 20) this.camKick = Math.max(this.camKick, 0.04); }
    if (o.human || c.o === this.me) this.sfxTo(c.o, 'bump', v);
    return into;
  }
  /** two balls of similar size (neither can eat the other) collide and bounce apart; mass-weighted */
  cellBump(ca, cb, d2, rs) {
    const d = Math.sqrt(d2) + 1e-4, nx = (cb.x - ca.x) / d, nz = (cb.z - ca.z) / d, ov = rs - d;
    const closing = ((ca.mvx + ca.vx) - (cb.mvx + cb.vx)) * nx + ((ca.mvz + ca.vz) - (cb.mvz + cb.vz)) * nz;
    const hi = Math.max(ca.m, cb.m), lo = Math.min(ca.m, cb.m);
    if (closing >= 14 && lo >= 25 && hi <= lo * 1.15 && this.state === 'play') return; // a fast clash between equals becomes a GÜREŞ duel
    const wa = cb.m / (ca.m + cb.m), wb = 1 - wa;
    this.bounceOff(ca, this.owners[ca.o], -nx, -nz, ov * wa, 0);
    this.bounceOff(cb, this.owners[cb.o], nx, nz, ov * wb, 0);
  }

  /** EMME: the heavier ball drags a smaller one that slips past its edge toward its centre; reach and pull grow with size (chase.js pullOf) */
  suck(ca, cb, dt) { // (d2 recomputed here: a double argument was boxed on every pair, every frame)
    const big = ca.m > cb.m ? ca : cb, sm = big === ca ? cb : ca, so = this.owners[sm.o], bo = this.owners[big.o];
    if (so.shield > 0 || so.hideT > 0 || so.boss || bo.boss || bo.hideT > 0) return;
    const ex = cb.x - ca.x, ez = cb.z - ca.z, d = Math.sqrt(ex * ex + ez * ez) + 1e-4, p = pullOf(big.m, sm.m, big.r, d - big.r - sm.r, false);
    if (p <= 0) return;
    const k = Math.min(0.9, p * dt / d); sm.x += (big.x - sm.x) * k; sm.z += (big.z - sm.z) * k;
    if (big.o === this.me || sm.o === this.me || !(this.vacT > 0)) { this.vacT = 0.2; this.vacX = big.x; this.vacZ = big.z; this.vacR = big.r + suckReach(big.m, big.r); }
  }

  popCell(c, vi) {
    // an ice crystal shatters a big ball into pieces
    this.von[vi] = 0; this.vt[vi] = 15; this.vDirty = true;
    const o = this.owners[c.o];
    let n = 0;
    for (let i = 0; i < CAP; i++) if (this.cells[i].on && this.cells[i].o === o.id) n++;
    const k = Math.min(7, MAXPIECES - n, Math.floor(c.m / 30));
    if (k < 1) { c.m += 30; return; }
    const part = c.m / (k + 1);
    c.m = part;
    const a0 = Math.random() * 6.28;
    for (let j = 0; j < k; j++) {
      const nc = this.newCell(o, c.x, c.z, part);
      if (!nc) { c.m += part; continue; }
      const a = a0 + (j * 6.2832) / k;
      nc.vx = Math.cos(a) * 32 * SPD; nc.vz = Math.sin(a) * 32 * SPD;
      nc.merge = 12; nc.r = c.r * 0.7;
    }
    c.merge = 12;
    if (o.id === this.me || o.human === 'host') { this.audio?.crash?.(0.5); this.platform?.haptic?.('heavy'); }
    this.sfxTo(o.id, 'ice', 1);
    if (o.id !== this.me) this.snd('ice', c.x, c.z, 0.6);
  }

  applyPickup(o, type) {
    const t = PUP_TYPES[type];
    if (type === 0) o.magnet = t.t; else if (type === 1) o.shield = Math.max(o.shield, t.t); else if (type === 2) o.speed = t.t;
    else if (type === 4) { for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (c.on && c.o === o.id) c.m = Math.min(MAXM, c.m + 80 + c.m * 0.2); } }
    else for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (c.on && c.o === o.id) c.m = Math.min(MAXM, c.m * 1.3 + 10); }
    this.sfxTo(o.id, type === 4 ? 'golden' : 'chime', 1);
  }

  // ------------------------------------------------------------------ simulation (single player + host)
  simulate(dt) {
    const owners = this.owners;
    if (this.mp !== 'client') { this.dirTick(dt); this.mapTick(dt); }
    if (this.map.ev.storm) this.stormTick(dt);
    if (this.map.ev.rain) this.rainTick(dt);
    if (this.map.ev.town) this.town.tick(dt);
    this.props.tick(dt);
    this.padTick(dt);
    this.nearTick(dt);
    { const me0 = this.owners[this.me]; this.botCap = Math.max(220, 3 * (me0 && me0.alive && !me0.bot ? me0.mass : 0), 3 * (this.medHuman || 0)); const el = this.match ? MATCH_T - this.match.t : 0; this.apexM = this.match ? Math.max(Math.min(APEX_MAX, APEX_M0 + APEX_STEP * Math.floor(el / APEX_STEP_S)), (me0 && me0.alive ? me0.mass : 0) * apexLead(el)) : 0; }
    this.botChatTick(dt);
    if (this.mp !== 'client') { this.fortTick(dt); this.zoneTick(dt); this.duelTick(dt); }
    if (this.mp !== 'client' && this.state === 'play') this.popTick(dt);
    // local player input
    const me = owners[this.me];
    if (me.alive && this.state === 'play') {
      const i = this.inp;
      me.dx = i.dx; me.dz = i.dz; me.mag = i.mag;
      if (i.mag > 0) { me.ldx = i.dx; me.ldz = i.dz; }
    }
    this.simOwners(dt); const n = this.simMove(dt); this.simPairs(n, dt); this.simFood(n, dt); // split: a rare branch deopts one small method, not all of simulate (boxed doubles while it re-warms)
    for (let v = 0; v < NVIR; v++) if (!this.von[v]) { this.vt[v] -= dt; if (this.vt[v] <= 0) { const p = this.tmpP || (this.tmpP = { x: 0, z: 0 }); this.randPos(p, 12); this.vx[v] = p.x; this.vz[v] = p.z; this.von[v] = 1; this.vDirty = true; } }
    for (let p = 0; p < NPUP; p++) if (!this.pon[p]) { this.pt[p] -= dt; if (this.pt[p] <= 0) { const q = this.tmpP || (this.tmpP = { x: 0, z: 0 }); this.randPos(q, 12); this.px[p] = q.x; this.pz[p] = q.z; this.ptype[p] = Math.random() < 0.04 ? 4 : (Math.random() * 4) | 0; this.pon[p] = 1; this.setPupColor(p); } }
  }

  /** owners: timers + ai */
  simOwners(dt) {
    const owners = this.owners, cells = this.cells;
    for (let k = 0; k < NOWN; k++) {
      const o = owners[k];
      if (o.boostT > 0) o.boostT -= dt;
      if (o.boostCd > 0) o.boostCd -= dt;
      if (o.splitCd > 0) o.splitCd -= dt;
      if (o.ejCd > 0) o.ejCd -= dt;
      if (o.shield > 0) o.shield -= dt;
      if (o.magnet > 0) o.magnet -= dt;
      if (o.speed > 0) o.speed -= dt;
      if (o.fleeT > 0) o.fleeT -= dt;
      if (o.hold && this.time > o.hold) { o.hold = 0; o.key = 0; this.removeBot(o, true); }
      o.tire = clampN(o.tire + (o.tiring ? dt * (o.pers === 4 ? 0.6 : o.pers === 2 ? 1.2 : 1) : -dt * 0.5), 0, 8);
      if (o.hideT > 0) {
        if (!o.alive) o.hideT = 0;
        else { o.hideT -= dt; const hc = cells[o.bc]; if (hc && hc.on && hc.o === o.id) hc.m = Math.min(MAXM, hc.m + dt * 0.9); if (o.hideT <= 0) this.burOut(o); continue; }
      }
      if (o.burCd > 0) o.burCd -= dt;
      if (!o.alive) {
        if (o.bot && !o.human && !o.away) { o.respawnT -= dt; if (o.respawnT <= 0 && o.wasAlive === false) this.spawnOwner(o, this.match && RIVALS[o.id] ? APEX_M0 * RIVALS[o.id].k : rnd(20, 45)); }
        continue;
      }
      if (o.boss) { this.bossThink(o); if (this.terrain.walls) this.wallSense(o, o.lx, o.lz, o.maxR); } else if (o.preyT > this.time && o.bot && !o.human) { this.preyThink(o); if (this.terrain.walls) this.wallSense(o, o.lx, o.lz, o.maxR); } else if (o.bot) { o.aiT -= dt; if (o.aiT <= 0) { o.aiT = 0.18 + Math.random() * 0.1; if (this.qLv > 0 && !o.human) { const fd = Math.abs(o.lx - this.camX) + Math.abs(o.lz - this.camZ); if (fd > this.camH * 1.8 + 60) o.aiT *= 3; } this.think(o); } this.turnBot(o, dt); }
      else if (o.human && o.human !== 'host' && this.time - o.seen > 3) { o.mag = 0; if (this.time - o.seen > IDLE_S) this.holdHuman(o.human); }
      if (o.boostT > 0) {
        o.trailT -= dt;
        if (o.trailT <= 0) {
          o.trailT = 0.07;
          for (let i = 0; i < CAP; i++) {
            const c = cells[i];
            if (!c.on || c.o !== o.id || c.m < 20) continue;
            c.m -= 0.9;
            this.spawnPellet(c.x - o.ldx * (c.r + 0.8) + rnd(-0.4, 0.4), c.z - o.ldz * (c.r + 0.8) + rnd(-0.4, 0.4), 2, o.col);
          }
        }
      }
    }
  }
  /** movement + per-cell timers; fills this.act, returns how many cells are active */
  simMove(dt) {
    const owners = this.owners, cells = this.cells;
    // movement
    const f = Math.exp(-4 * dt);
    let n = 0;
    for (let i = 0; i < CAP; i++) {
      const c = cells[i];
      if (!c.on) continue;
      const o = owners[c.o];
      if (o.hideT > 0) continue;
      if (this.duel.on && (i === this.duel.ia || i === this.duel.ib)) continue;
      this.act[n++] = i;
      const zone = this.terrain.zone(c.x, c.z);
      let sp = speedFor(c.m) * (o.speed > 0 ? 1.45 : 1) * (zone === Z_DEEP ? 0.62 : 1) * (o.preyT > this.time ? 0.72 : 1) * (o.tire > 0 ? tireMul(o.tire) : 1) * (this.under && c.o === this.me ? 1.05 : 1);
      let dx = o.dx, dz = o.dz, mg = o.mag;
      if (o.boostT > 0) { sp *= o.boostMul; dx = o.ldx; dz = o.ldz; mg = 1; }
      // ice: the velocity only slowly follows the steering (slide + momentum); everywhere else it snaps to it
      const ik = zone === 1 ? Math.min(1, dt * 0.9) : 1;
      c.mvx += (dx * sp * mg - c.mvx) * ik; c.mvz += (dz * sp * mg - c.mvz) * ik;
      if (zone === 2) c.m = Math.min(MAXM, c.m + dt * clampN(c.m * 0.003, 0.5, 5)); // deep snow: slow, but it packs on mass
      if (c.rampT > 0) c.rampT -= dt;
      if (c.pop > 0) c.pop -= dt;
      if (c.bt > 0) c.bt -= dt;
      else if (this.terrain.rampAt(c.x, c.z, c.r) >= 0) {
        c.rampT = 1.2;
        const rl = hyp(c.mvx, c.mvz) + 0.001;
        c.vx += (c.mvx / rl) * 55; c.vz += (c.mvz / rl) * 55;
        if (c.o === this.me) this.snd('slide', undefined, undefined, 0.9); else this.snd('slide', c.x, c.z, 0.6);
      }
      if (zone === 1 && c.o === this.me && hyp(c.mvx, c.mvz) > 6) this.snd('slide');
      let vx = c.mvx + c.vx, vz = c.mvz + c.vz;
      if (zone === CUR_N || zone === CUR_S || this.tilt.on) { // the current (or the tilted globe) carries everybody
        const f = this.tilt.on ? this.tilt : flowAt(c.z, zone, this._fl), base = speedFor(c.m), cur = base * CURRENT, cap = Math.max(sp, base) * FLOW_CAP;
        const ux = c.mvx + f.x * cur, uz = c.mvz + f.z * cur, l = Math.sqrt(ux * ux + uz * uz), k = l > cap ? cap / l : 1;
        vx = ux * k + c.vx; vz = uz * k + c.vz;
      }
      if (c.merge <= 0 && o.cellN > 1) { const ax = o.cx - c.x, az = o.cz - c.z; const ad = hyp(ax, az) + 0.01; vx += (ax / ad) * 2.5; vz += (az / ad) * 2.5; }
      c.x += vx * dt; c.z += vz * dt;
      c.vx *= f; c.vz *= f;
      if (c.merge > 0) c.merge -= dt;
      const d2 = c.x * c.x + c.z * c.z, lim = R - 1;
      if (d2 > lim * lim) { const k = lim / Math.sqrt(d2); c.x *= k; c.z *= k; }
      if (this.terrain.walls) this.terrain.resolve(c);
      if (o.burCd <= 0 && c.m < BUR_M && o.cellN === 1 && this.mp !== 'client' && (!o.bot || o.fleeT > 0)) { for (let b = 0; b < NBUR; b++) { const bx = BUR[b].x - c.x, bz = BUR[b].z - c.z; if (bx * bx + bz * bz < BUR_IN * BUR_IN) { this.burIn(o, c, b); break; } } }
      const ap = o.bot && this.apexM > 0 && capK(o.id) > APEX_K, cap = ap ? this.apexM * (RIVALS[o.id]?.k || 1) : this.botCap * capK(o.id); // apex bots: their cap follows the player (ahead early, level late)
      if (o.bot && c.m > cap) c.m -= c.m * 0.012 * dt;
      else if (ap && o.mass < cap) c.m += c.m * Math.min(1, cap / o.mass - 1) * APEX_G * dt; // ...and they are pulled up to it, so #1 has to be earned
      if (c.m > 400) c.m -= c.m * 0.0006 * dt; // big balls slowly shrink: growth stays gradual (halved: a big ball is not punished for being big)
      if (this.zn.st === 2 && this.mp !== 'client' && c.m > 10 && !(o.shield > 0 && o.prot)) { const zx = c.x - this.zn.cx, zz = c.z - this.zn.cz; if (zx * zx + zz * zz > this.zn.r * this.zn.r) c.m = Math.max(10, c.m - (c.m * 0.025 + 0.6) * dt); }
    }
    return n;
  }
  /** cell vs cell: merge, eat, suction, duel */
  simPairs(n, dt) {
    const owners = this.owners, cells = this.cells;
    // cell vs cell
    const gk = Math.min(1, dt * 10);
    for (let a = 0; a < n; a++) {
      const ca = cells[this.act[a]];
      if (!ca.on) continue;
      for (let b = a + 1; b < n; b++) {
        const cb = cells[this.act[b]];
        if (!cb.on || !ca.on) continue;
        const dx = cb.x - ca.x, dz = cb.z - ca.z;
        if (dx > 150 || dx < -150 || dz > 150 || dz < -150) continue;
        const d2 = dx * dx + dz * dz, rs = ca.r + cb.r;
        if (ca.o !== cb.o && this.terrain.walls && !this.terrain.los(ca.x, ca.z, cb.x, cb.z)) continue; // nothing is eaten or pulled through a wall
        if (ca.o !== cb.o && this.allies(ca.o, cb.o)) continue;
        if (d2 >= rs * rs) { if (ca.o !== cb.o && this.mp !== 'client' && (ca.m >= 60 || cb.m >= 60)) this.suck(ca, cb, dt); continue; }
        if (ca.o === cb.o) {
          if (ca.merge > 0 || cb.merge > 0) {
            const d = Math.sqrt(d2) + 0.001, push = (rs - d) * 0.5 * gk;
            const nx = dx / d, nz = dz / d;
            ca.x -= nx * push; ca.z -= nz * push; cb.x += nx * push; cb.z += nz * push;
          } else if (d2 < Math.pow(Math.max(ca.r, cb.r) * 0.6, 2)) {
            if (ca.m >= cb.m) { ca.m = Math.min(MAXM, ca.m + cb.m); cb.on = false; } else { cb.m = Math.min(MAXM, cb.m + ca.m); ca.on = false; }
            this.sfxTo(ca.o, 'merge', 0.8);
          }
          continue;
        }
        { const oa = owners[ca.o], ob = owners[cb.o]; if (oa.boss || ob.boss) { this.bossContact(oa.boss ? ca : cb, oa.boss ? cb : ca, d2); continue; } }
        if (this.mp !== 'client' && !this.duel.on && this.duel.cd <= 0 && this.duelTry(ca, cb, d2)) continue;
        // EAT_K: how much heavier you must be to eat (was 1.25 — with the bounce that read as "I can't eat it, we just collide")
        if (ca.m > cb.m * EAT_K && d2 < Math.pow(ca.r - cb.r * 0.25, 2)) this.eatCell(ca, cb);
        else if (cb.m > ca.m * EAT_K && d2 < Math.pow(cb.r - ca.r * 0.25, 2)) this.eatCell(cb, ca);
        else if (this.mp !== 'client' && (ca.m >= 60 || cb.m >= 60)) this.suck(ca, cb, dt); // overlapping but not inside yet: keep reeling it in
        // near-equal balls just pass through each other (agar.io) — bumping them read as "we can't eat each other, we only collide"
      }
    }
  }
  /** one ball against the pellets under it (small method: hot every frame, it reaches optimised code quickly; the interpreter boxed every double) */
  simEat(c, o, dt) {
    const pull = o.magnet > 0 ? 14 : 0, reach = c.r + pull;
    const gx0 = clampN(((c.x - reach + R) / GS) | 0, 0, GN - 1), gx1 = clampN(((c.x + reach + R) / GS) | 0, 0, GN - 1);
    const gz0 = clampN(((c.z - reach + R) / GS) | 0, 0, GN - 1), gz1 = clampN(((c.z + reach + R) / GS) | 0, 0, GN - 1);
    const r2 = c.r * c.r, p2 = reach * reach;
    for (let gx = gx0; gx <= gx1; gx++) {
      for (let gz = gz0; gz <= gz1; gz++) {
        let i = this.ghead[gx * GN + gz];
        while (i !== -1) {
          const nx = this.fnext[i];
          const dx = this.fx[i] - c.x, dz = this.fz[i] - c.z, d2 = dx * dx + dz * dz;
          if (d2 < r2) {
            this.eatPellet(c, o, i);
          } else if (pull && d2 < p2) {
            const dd = Math.sqrt(d2), st = Math.min(dd - c.r * 0.5, 30 * dt);
            if (st > 0) this.foodMove(i, this.fx[i] - (dx / dd) * st, this.fz[i] - (dz / dd) * st);
          }
          i = nx;
        }
      }
    }
  }
  eatPellet(c, o, i) {
    const v = this.fv[i];
    let pv = o.bot ? v * (this.time - this.sessT < 150 ? 0.5 : this.time - this.sessT < 240 ? 0.75 : 1) : v;
    if (o.bot && c.m > this.botCap * capK(o.id)) pv *= 0.1;
    for (let q = 0; q < this.forts.length; q++) { const f = this.forts[q]; if (!(f.pa > 0.5 && f.pc === c.o)) continue; const px = this.fx[i] - f.x, pz = this.fz[i] - f.z; if (px * px + pz * pz < PAINT_R * PAINT_R) { pv *= 1.2; break; } }
    if (!o.bot && c.o === this.me) { const ag = this.time - o.t0; if (ag < 45) pv *= 1 + 1.6 * (1 - ag / 45); if (this.under) pv *= 1.35; } // early-game reward: pellets feed up to 2.6x for the first 45 s
    c.m = Math.min(MAXM, c.m + pv); o.xpRun += v;
    if (c.o === this.me) { this.snd('pellet'); if (!this.firstEat && this.state === 'play') { this.firstEat = true; this.toast('İLK YEMEK! 🎉'); this.audio?.milestone?.(1); } }
    if (i < FOOD) { const p = this.tmpP || (this.tmpP = { x: 0, z: 0 }); this.foodPos(p); this.foodPlace(i, p.x, p.z, this.baseVal(i)); } else this.foodPlace(i, 0, 0, 0);
  }
  /** ice spikes (obstacle or shatter) and power-ups for one ball (own small method, see simEat) */
  simHazards(c, o) {
    if (c.m < VIR_MIN && !o.boss) {
      // an ice spike this ball is too small to shatter is a solid obstacle: push out + knock back
      for (let v = 0; v < NVIR; v++) {
        if (!this.von[v]) continue;
        const dx = c.x - this.vx[v], dz = c.z - this.vz[v], lim = c.r + VIRR * 0.95, d2 = dx * dx + dz * dz;
        if (d2 >= lim * lim) continue;
        const d = Math.sqrt(d2) + 1e-4;
        this.bounceOff(c, o, dx / d, dz / d, lim - d, 0);
      }
    }
    if (c.m >= VIR_MIN && o.shield <= 0 && !o.boss) {
      for (let v = 0; v < NVIR; v++) {
        if (!this.von[v]) continue;
        const dx = this.vx[v] - c.x, dz = this.vz[v] - c.z, lim = c.r - 0.9;
        if (dx * dx + dz * dz < lim * lim) { this.popCell(c, v); break; }
      }
    }
    if (!o.bot) {
      for (let p = 0; p < NPUP; p++) {
        if (!this.pon[p]) continue;
        const dx = this.px[p] - c.x, dz = this.pz[p] - c.z, lim = c.r + 1.4;
        if (dx * dx + dz * dz < lim * lim) { this.pon[p] = 0; this.pt[p] = 18; this.applyPickup(o, this.ptype[p]); }
      }
    }
  }
  /** food, crystals, power-ups, props */
  simFood(n, dt) {
    const owners = this.owners, cells = this.cells;
    // food, crystals, power-ups
    for (let a = 0; a < n; a++) {
      const c = cells[this.act[a]];
      if (!c.on) continue;
      const o = owners[c.o];
      this.simEat(c, o, dt);
      this.props.interact(c, this.act[a], o, dt);
      this.town.hit(c, o);
      this.simHazards(c, o);
    }
  }

  // ------------------------------------------------------------------ GİZLİ YUVA
  burIn(o, c, b) {
    o.hideT = BUR_T; o.bur = b; o.boostT = 0; o.fleeT = 0;
    c.x = BUR[b].x; c.z = BUR[b].z; c.mvx = c.mvz = c.vx = c.vz = 0; o.cx = o.lx = c.x; o.cz = o.lz = c.z; o.bc = this.cells.indexOf(c);
    if (o.id === this.me) { this.toast('YUVADASIN! HIZLAN ile çık', 0, P_EVENT); this.snd('slide', undefined, undefined, 0.8); } else this.snd('slide', c.x, c.z, 0.5);
  }
  burOut(o) {
    const B = BUR[o.bur >= 0 ? o.bur : 0], a = Math.random() * 6.2832, ca = Math.cos(a), sa = Math.sin(a);
    o.hideT = 0; o.burCd = BUR_CD;
    for (let i = 0; i < CAP; i++) {
      const c = this.cells[i];
      if (!c.on || c.o !== o.id) continue;
      c.x = B.x + ca * (BUR_R + c.r + 1); c.z = B.z + sa * (BUR_R + c.r + 1); c.vx = ca * 28; c.vz = sa * 28; c.mvx = c.mvz = 0; c.px0 = c.x; c.pz0 = c.z; c.lsx = c.x; c.lsz = c.z;
    }
    if (o.id === this.me) this.snd('tick', undefined, undefined, 0.7); else this.snd('tick', B.x, B.z, 0.5);
  }

  // ------------------------------------------------------------------ sound / events
  /** arena sound; x,z = world position of the event (distance-attenuated), none = own sound at full volume */
  snd(kind, x, z, k) {
    const a = this.audio;
    if (!a || !a.arena) return;
    let v = k === undefined ? 1 : k;
    if (x !== undefined) v *= clampN(1 - hyp(x - this.camX, z - this.camZ) / (this.camH * 1.3 + 40), 0, 1);
    if (v > 0.04) { if (kind === 'bump') a.bump?.(v); else a.arena(kind, v); }
  }
  /** an event that belongs to one owner: local sound, a message to the remote human, or a faint positional sound for bots */
  sfxTo(id, kind, v, x, z) {
    const o = this.owners[id];
    if (!o) return;
    if (id === this.me) { if (kind === 'chime') this.audio?.chime?.(); else this.snd(kind, undefined, undefined, v); } else if (o.human && o.human !== 'host') { if (this.net) this.net.sendTo(o.human, { t: 'sfx', k: kind, v }); } else if (x !== undefined) this.snd(kind, x, z, 0.5);
  }

  // ------------------------------------------------------------------ small prey bots near the player (first-minute 'hunt' moment)
  spawnPrey(me) {
    const cand = [];
    for (let k = 4; k < NOWN; k++) { const b = this.owners[k]; if (b.alive && b.bot && !b.human && !b.boss && b.cellN === 1 && b.hideT <= 0 && b.mass < 400) cand.push(b); }
    const want = Math.min(4, cand.length);
    for (let n = 0; n < want; n++) {
      const b = cand.splice((Math.random() * cand.length) | 0, 1)[0];
      const a = (n / 4) * 6.2832 + Math.random() * 1.2, d = 20 + Math.random() * 24, x = me.cx + Math.cos(a) * d, z = me.cz + Math.sin(a) * d, nm = 6 + Math.random() * 4;
      const k2 = x * x + z * z > (R - 8) * (R - 8) ? (R - 8) / hyp(x, z) : 1, px = x * k2, pz = z * k2;
      for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (c.on && c.o === b.id) { c.x = c.tx = px; c.z = c.tz = pz; c.px0 = c.lsx = px; c.pz0 = c.lsz = pz; c.m = nm; c.r = KR * Math.sqrt(nm); c.vx = c.vz = 0; } }
      b.mass = nm; b.cx = b.lx = px; b.cz = b.lz = pz; b.preyT = this.time + 25; b.shield = 0;
      if (n === 0) { b.realName = b.name; this.setName(b, t('🎯 av'), false); b.name = b.realName; b.hiT = this.time + 25; }
    }
    if (want) this.toast('Küçükleri ye!');
  }
  preyThink(o) {
    const me = this.owners[this.me];
    if (o.wanderT <= 0 || hyp(o.tx - o.lx, o.tz - o.lz) < 5) { o.wanderT = 2 + Math.random() * 2; const a = Math.random() * 6.2832, d = 18 + Math.random() * 34; o.tx = me.cx + Math.cos(a) * d; o.tz = me.cz + Math.sin(a) * d; }
    o.wanderT -= 0.016;
    const dx = o.tx - o.lx, dz = o.tz - o.lz, dl = hyp(dx, dz) + 0.001;
    o.dx = dx / dl; o.dz = dz / dl; o.mag = 0.7; o.ldx = o.dx; o.ldz = o.dz;
    if (o.hiT && this.time > o.hiT) { o.hiT = 0; this.setName(o, o.realName, false); }
  }

  // ------------------------------------------------------------------ MEVSIM BOSS TOPU (host-authoritative; rammed at boost speed it takes hits, then drops a pellet shower)
  bossTick(dt) {
    const b = this.boss;
    if (this.mp === 'client' || this.state !== 'play') return;
    if (b.id < 0) { b.next -= dt; if (b.next <= 0 && this.map.ev.boss && this.dirOk()) this.spawnBoss(); return; }
    const o = this.owners[b.id];
    if (!o || !o.boss || !o.alive) { this.endBoss(false); return; }
    b.t += dt; if (b.hitCd > 0) b.hitCd -= dt;
    o.shield = 0;
    for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (c.on && c.o === o.id) c.m = BOSSM; }
    if (b.t > 170) { this.pushFeed('BOSS TOPU kayboldu...'); this.endBoss(false); }
  }
  spawnBoss() {
    const b = this.boss; let o = null;
    for (let i = NOWN - 1; i >= 4 && !o; i--) { const q = this.owners[i]; if (q.bot && !q.human && q.away) o = q; }
    for (let i = NOWN - 1; i >= 4 && !o; i--) { const q = this.owners[i]; if (q.bot && !q.human && i !== this.me) o = q; }
    if (!o) { b.next = 30; return; }
    if (!o.away) this.removeBot(o, false);
    const me = this.owners[this.me], p = { x: 0, z: 0 };
    for (let t = 0; t < 12; t++) { this.randPos(p, 90); if (!me.alive || hyp(p.x - me.cx, p.z - me.cz) > 260) break; }
    this.setColor(o, 0x7a3cff); this.setName(o, t('👑💀 BOSS TOPU'), false);
    this.newCell(o, p.x, p.z, BOSSM);
    o.boss = true; o.bot = true; o.human = null; o.away = false; o.alive = true; o.wasAlive = true; o.cellN = 1; o.mass = BOSSM; o.cx = o.lx = p.x; o.cz = o.lz = p.z; o.shield = 0; o.preyT = 0; o.hideT = 0;
    o.dx = 0; o.dz = 1; o.mag = 0; o.tx = p.x; o.tz = p.z; o.wanderT = 0; o.aiT = 0;
    b.id = o.id; b.t = 0; b.hitCd = 0; b.max = b.hp = 12 + 4 * (this.net ? this.net.clients.size : 0);
    this.dirCalm = 40;
    this.toast('BOSS TOPU GELİYOR!', 0, P_EVENT); this.pushFeed('BOSS TOPU geldi! HIZLAN ile çarp, küçükleri yutar'); this.audio?.milestone?.(5);
    if (this.net) this.net.broadcast({ t: 'own', i: o.id, n: o.name, c: o.col, h: 0, sk: o.skin, tr: o.trail });
  }
  endBoss() {
    const b = this.boss, o = this.owners[b.id];
    b.id = -1; b.next = 270 + Math.random() * 60; this.dirCalm = 40;
    if (o) { o.boss = false; this.removeBot(o, false); }
  }
  bossThink(o) {
    o.aiT -= 0.016; if (o.aiT > 0) return; o.aiT = 0.25;
    let best = null, bd = 190;
    for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (!c.on || c.o === o.id || c.m * 1.25 > BOSSM) continue; const ow = this.owners[c.o]; if (ow.hideT > 0) continue; const d = hyp(c.x - o.lx, c.z - o.lz) + (ow.bot ? 40 : 0); if (d < bd) { bd = d; best = c; } }
    if (best) { o.tx = best.x; o.tz = best.z; }
    else { o.wanderT -= 0.25; if (o.wanderT <= 0 || hyp(o.tx - o.lx, o.tz - o.lz) < 20) { const p = this.tmpP || (this.tmpP = { x: 0, z: 0 }); this.randPos(p, 90); o.tx = p.x; o.tz = p.z; o.wanderT = 10; } }
    const dx = o.tx - o.lx, dz = o.tz - o.lz, dl = hyp(dx, dz) + 0.001;
    o.dx = dx / dl; o.dz = dz / dl; o.mag = best ? 0.9 : 0.5; o.ldx = o.dx; o.ldz = o.dz;
  }
  bossContact(B, X, d2) {
    const ox = this.owners[X.o], b = this.boss, d = Math.sqrt(d2) + 0.001, nx = (X.x - B.x) / d, nz = (X.z - B.z) / d;
    if (ox.hideT > 0) return;
    if (!ox.bot && ox.boostT > 0 && X.m >= 12) {
      if (b.hitCd > 0) return;
      b.hitCd = 0.7; b.hp--; ox.boostT = 0; X.vx += nx * 75; X.vz += nz * 75; ox.xpRun += 4;
      this.sfxTo(X.o, 'crash', 0.9, X.x, X.z);
      if (X.o === this.me) this.toast('VURDUN! ' + Math.max(0, b.hp) + ' kaldı', 0, P_SWALLOW);
      if (b.hp <= 0) this.defeatBoss(B, ox);
      return;
    }
    if (ox.boostT > 0) return;
    if (d2 < Math.pow(B.r - X.r * 0.4, 2) && ox.shield <= 0) this.eatCell(B, X);
    else { const rs = B.r + X.r, push = (rs - d) * 0.6; X.x += nx * push; X.z += nz * push; }
  }
  defeatBoss(B, killer) {
    const cols = [0xffd35a, 0xff4f86, 0xb070ff, 0x3fa8ff, 0x2fd67a, 0xffffff];
    for (let k = 0; k < 260; k++) { const a = Math.random() * 6.2832, d = Math.sqrt(Math.random()) * (B.r * 1.5 + 14); this.spawnPellet(B.x + Math.cos(a) * d, B.z + Math.sin(a) * d, 6, cols[k % cols.length]); }
    killer.kills++; killer.xpRun += 120;
    this.pushFeed('BOSS DÜŞTÜ! ' + killer.name + ' son vuruşu yaptı - peletler herkese!');
    if (killer.id === this.me) { this.toast('BOSS DÜŞTÜ! Peletleri topla', 0, P_EVENT); this.audio?.milestone?.(6); } else this.sfxTo(killer.id, 'chime', 1);
    this.endBoss();
  }
  bossHud() {
    const el = this.hud && this.hud.bb; if (!el) return;
    const b = this.boss, on = b.id >= 0 && this.state === 'play';
    if (!on) { if (el._on) { el.style.display = 'none'; el._on = 0; } return; }
    if (!el._on) { el.style.display = 'block'; el._on = 1; el._k = ''; }
    const k = b.hp + '/' + b.max;
    if (k !== el._k) { el._k = k; el.lastChild.firstChild.style.width = Math.max(0, Math.round(100 * b.hp / Math.max(1, b.max))) + '%'; }
  }

  // ------------------------------------------------------------------ event director: one big event at a time, >= 40 s calm between them
  evBusy() { return this.town.busy() || this.boss.id >= 0 || this.av.st > 0 || this.rain.st > 0 || this.zn.st > 0 || this.storm.on || this.wo.st > 0; }
  dirOk() { return this.dirCalm <= 0 && !this.evBusy() && !this.town.hold(); }
  dirTick(dt) { if (this.state !== 'play') return; if (this.evBusy()) this.dirCalm = 40; else if (this.dirCalm > 0) this.dirCalm -= dt; }
  // ------------------------------------------------------------------ GORUS FIRTINASI (whiteout blizzard; host-authoritative state, local fog)
  woTick(dt) {
    if (!this.map.ev.storm) return;
    const w = this.wo;
    if (this.mp === 'client') { if (w.st > 0) w.t = Math.max(0, w.t - dt); }
    else if (this.state === 'play') {
      if (w.st === 0) {
        w.next -= dt;
        if (w.next <= 0 && this.dirOk()) { w.st = 1; w.t = 5; this.dirCalm = 40; this.toast('BEYAZ FIRTINA GELİYOR!', 0, P_EVENT); this.pushFeed('Beyaz fırtına geliyor! Görüş düşecek, pusuya dikkat'); this.audio?.arena?.('storm', 0.8); }
      } else {
        w.t -= dt;
        if (w.st === 1 && w.t <= 0) { w.st = 2; w.t = 25; this.audio?.arena?.('storm', 1); }
        else if (w.st === 2 && w.t <= 0) { w.st = 0; w.next = 240 + Math.random() * 120; this.dirCalm = 40; this.pushFeed('Beyaz fırtına dindi'); }
      }
    } else if (w.st) { w.st = 0; }
    const tgt = w.st === 2 ? (w.t < 2.5 ? Math.max(0, w.t / 2.5) : 1) : w.st === 1 ? 0.3 : 0;
    w.k += (tgt - w.k) * Math.min(1, dt * 1.6);
    const el = this.hud?.wo; if (!el) return;
    const k = this.qLv === 2 ? Math.round(w.k * 10) / 10 : Math.round(w.k * 50) / 50;
    if (k !== el._k) {
      el._k = k; el.style.opacity = k > 0.01 ? String(k) : '0';
      if (k > 0.01 && !el._r) { /* radius (px) set per frame below */ }
    }
    if (w.k > 0.01) {
      const r = Math.round(Math.min(this.sz.x, this.sz.y) * 0.2 + 30 * (1 - w.k) * 0 + 40 * (1 - w.k));
      if (r !== el._rr) { el._rr = r; el.style.background = 'radial-gradient(circle at 50% 50%, rgba(232,242,255,0) 0, rgba(232,242,255,0) ' + r + 'px, rgba(232,242,255,0.78) ' + Math.round(r * 1.7) + 'px, rgba(240,247,255,0.97) ' + Math.round(r * 2.6) + 'px)'; }
    }
  }
  /** world radius a player can see during whiteout (0 = no limit) */
  woVis() { return this.wo.k > 0.35 ? Math.max(40, this.camH * 0.55) / (0.4 + this.wo.k * 0.6) : 0; }

  // ------------------------------------------------------------------ pellet rain (PELET YAĞMURU)
  rainTick(dt) {
    const r = this.rain;
    if (this.mp === 'client' || this.state !== 'play') return;
    if (r.st === 0) {
      r.next -= dt;
      if (r.next <= 0 && (this.match ? !this.town.busy() && !this.town.hold() && this.boss.id < 0 && this.av.st === 0 && this.wo.st === 0 : this.dirOk())) { const a = Math.random() * 6.2832, me = this.owners[this.me];
        if (this.match && me.alive) { const d = RAIN_NEAR[0] + Math.random() * (RAIN_NEAR[1] - RAIN_NEAR[0]); r.x = me.lx + Math.cos(a) * d; r.z = me.lz + Math.sin(a) * d; } else { const d = Math.sqrt(Math.random()) * (R - 140); r.x = Math.cos(a) * d; r.z = Math.sin(a) * d; } // match: it lands near you, so the crowd meets you there
        const lim = this.zn.st === 2 ? this.zn.r - 70 : R - 140, ex = r.x - (this.zn.st === 2 ? this.zn.cx : 0), ez = r.z - (this.zn.st === 2 ? this.zn.cz : 0), el = hyp(ex, ez); if (el > lim) { const k = lim / el, ox = this.zn.st === 2 ? this.zn.cx : 0, oz = this.zn.st === 2 ? this.zn.cz : 0; r.x = ox + ex * k; r.z = oz + ez * k; }
        r.st = 1; r.t = 5; this.toast('PELET YAĞMURU GELİYOR!', 0, P_EVENT); this.pushFeed('Pelet yağmuru geliyor! Haritadaki işarete koş'); this.audio?.milestone?.(2); }
      return;
    }
    r.t -= dt;
    if (r.st === 1) { if (r.t <= 0) { r.st = 2; r.t = 8; r.acc = 0; this.toast('PELETLER YAĞIYOR!', 0, P_EVENT); } return; }
    r.acc += dt * 45;
    while (r.acc >= 1) { r.acc--; const a = Math.random() * 6.2832, d = Math.sqrt(Math.random()) * 65; this.spawnPellet(r.x + Math.cos(a) * d, r.z + Math.sin(a) * d, 6, RAIN_PAL[(Math.random() * 5) | 0]); }
    if (r.t <= 0) { r.st = 0; r.next = this.match ? RAIN_GAP[0] + Math.random() * (RAIN_GAP[1] - RAIN_GAP[0]) : 150 + Math.random() * 60; }
  }
  // ------------------------------------------------------------------ snow storm
  stormTick(dt) {
    const s = this.storm;
    if (!s.on) {
      s.next -= dt;
      if (s.next <= 0 && this.state === 'play' && this.dirOk()) {
        s.on = true; s.t = 38; s.x = rnd(-80, 80); s.z = rnd(-80, 80);
        const a = Math.random() * 6.2832; s.dx = Math.cos(a) * 16; s.dz = Math.sin(a) * 16;
        this.pushFeed('❄ Kar fırtınası başladı! Yemler savruluyor');
      }
      return;
    }
    s.t -= dt; s.x += s.dx * dt; s.z += s.dz * dt;
    if (hyp(s.x, s.z) > R - 60) { s.dx = -s.dx; s.dz = -s.dz; }
    // scatter pellets that sit inside the storm
    const n = Math.ceil(dt * 220), p = this.tmpP || (this.tmpP = { x: 0, z: 0 });
    for (let k = 0; k < n; k++) {
      const a = Math.random() * 6.2832, d = Math.sqrt(Math.random()) * s.r;
      const gx = clampN(((s.x + Math.cos(a) * d + R) / GS) | 0, 0, GN - 1), gz = clampN(((s.z + Math.sin(a) * d + R) / GS) | 0, 0, GN - 1);
      const i = this.ghead[gx * GN + gz];
      if (i === -1 || i >= FOOD) continue;
      p.x = this.fx[i] + rnd(-48, 48); p.z = this.fz[i] + rnd(-48, 48);
      const e = hyp(p.x, p.z); if (e > R - 3) { p.x *= (R - 3) / e; p.z *= (R - 3) / e; }
      if (!this.terrain.solid(p.x, p.z, 1)) this.foodMove(i, p.x, p.z);
    }
    for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (c.on && (c.x - s.x) * (c.x - s.x) + (c.z - s.z) * (c.z - s.z) < s.r * s.r) { c.vx += s.dx * 0.8 * dt; c.vz += s.dz * 0.8 * dt; } }
    if (s.t <= 0) { s.on = false; s.next = 80 + Math.random() * 60; }
  }

  /** BUZ ÇEMBERİ: every ~5 min the playable circle shrinks toward a glowing centre for 60 s (host-authoritative) */
  zoneTick(dt) {
    const z = this.zn;
    if (z.st === 0) {
      z.next -= dt;
      if (z.next <= 0 && this.state === 'play' && this.dirOk()) this.zoneBegin();
      return;
    }
    if (z.st === 1) { z.t -= dt; z.r = R; if (z.t <= 0) { z.st = 2; z.t = 0; } return; }
    z.t += dt;
    if (this.match && z.t > 47) z.t = 47; // solo match: the ring holds until the final whistle
    if (z.t < 12) z.r = R - (R - z.rt) * sm(z.t / 12);
    else if (z.t < 48) z.r = z.rt;
    else if (z.t < 60) z.r = z.rt + (R - z.rt) * sm((z.t - 48) / 12);
    else { z.st = 0; z.r = R; z.next = 150 + Math.random() * 40; this.pushFeed('Buz çemberi çözüldü'); }
  }

  zoneBegin() {
    const z = this.zn;
    if (z.st !== 0) return;
    z.st = 1; z.t = RING_WARN; z.rt = R * RING_K; const a = Math.random() * 6.2832, d = Math.random() * R * 0.3; z.cx = Math.cos(a) * d; z.cz = Math.sin(a) * d; z.r = R;
    if (this.town.ring) { z.cx = this.town.ringX; z.cz = this.town.ringZ; } // the ring cuts through the town: half of it lies outside
    if (this.map.ring) [z.cx, z.cz] = this.map.ring[(Math.random() * this.map.ring.length) | 0]; // a square / a shore / the village
    this.pushFeed('❄ BUZ ÇEMBERİ! Çember daralıyor'); this.audio?.milestone?.(3);
  }

  buildZone() {
    const sc = this._scene, z = this.zn, D = THREE.DoubleSide;
    const bm = (col, op) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, fog: false, side: D, forceSinglePass: true, blending: THREE.AdditiveBlending });
    z.ring = new THREE.Mesh(new THREE.RingGeometry(0.982, 1, 128).rotateX(-Math.PI / 2), bm(0x66f6ff, 0.95)); z.ring.position.y = 0.7;
    z.wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 34, 128, 1, true), bm(0x66d8ff, 0.1)); z.wall.position.y = 17;
    z.out = new THREE.Mesh(new THREE.RingGeometry(1, 3, 128).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1b3a8a, transparent: true, opacity: 0.12, depthWrite: false, fog: false })); z.out.position.y = 0.55; z.out.renderOrder = 5;
    z.tgt = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 128).rotateX(-Math.PI / 2), bm(0xff5a4d, 0.9)); z.tgt.position.y = 0.75;
    z.beam = new THREE.Mesh(new THREE.CylinderGeometry(4, 6, 140, 16, 1, true), bm(0xfff09a, 0.38)); z.beam.position.y = 70;
    z.glow = new THREE.Mesh(new THREE.CircleGeometry(24, 40).rotateX(-Math.PI / 2), bm(0xffe680, 0.5)); z.glow.position.y = 0.8;
    this.vacRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64).rotateX(-Math.PI / 2), bm(0xc9a0ff, 0.6)); this.vacRing.position.y = 0.9; // EMME: the pull reach of a big ball (shrinks inward)
    const nm = (col, op) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, fog: false, side: D, forceSinglePass: true }); // normal blending: an additive ring vanishes on the white snow
    this.rainBeam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.5, 1, 14, 1, true), nm(0xff9a10, 0.35)); // PELET YAĞMURU beacon
    this.rainRing = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 64).rotateX(-Math.PI / 2), nm(0xff8a00, 0.8)); this.rainRing.position.y = 0.9;
    for (const m of [z.ring, z.wall, z.out, z.tgt, z.beam, z.glow, this.vacRing, this.rainBeam, this.rainRing]) { m.visible = false; m.frustumCulled = false; sc.add(m); }
  }

  // ------------------------------------------------------------------ avalanche event (CIG OLAYI)
  avStart(a, off, broadcast) {
    const v = this.av; v.st = 1; v.t = 5; v.a = a; v.off = off; v.id++; v.rum = 0; v.meHit = false;
    this.pushFeed('🏔 ÇIĞ GELİYOR! Kristal arkasına ya da derin kara saklan');
    this.audio?.arena?.('storm', 0.9);
    if (broadcast && this.mp === 'host' && this.net) this.net.broadcast({ t: 'av', a, o: off });
  }
  avHidden(c, x, z, r, m) {
    if (x !== undefined) { c.x = x; c.z = z; c.r = r; c.m = m; }
    if (c.m < VIR_MIN) for (let v = 0; v < NVIR; v++) if (this.von[v] && hyp(this.vx[v] - c.x, this.vz[v] - c.z) < c.r + 9) return true;
    return c.m < 500 && this.terrain.zone(c.x, c.z) === 2;
  }
  avTick(dt) {
    const v = this.av, client = this.mp === 'client';
    if (v.st === 0) {
      if (client || this.state !== 'play' || !this.map.ev.av) return;
      v.next -= dt;
      if (v.next <= 0 && this.dirOk()) this.avStart(rnd(0, 3.1416), rnd(-R * 0.45, R * 0.45), true);
      return;
    }
    v.t -= dt;
    const dxn = Math.cos(v.a), dzn = Math.sin(v.a), nx = -dzn, nz = dxn;
    if (v.st === 1) {
      v.rum -= dt; if (v.rum <= 0) { v.rum = 1; this.audio?.arena?.('storm', 0.6); }
      if (v.t <= 0) { v.st = 2; v.t = 6; this.audio?.arena?.('storm', 1); }
      return;
    }
    v.rum -= dt; if (v.rum <= 0) { v.rum = 0.7; this.audio?.arena?.('storm', 1); }
    const s = -R - 40 + (6 - v.t) / 6 * (2 * R + 80);
    v.s = s;
    if (!client) {
      for (let i = 0; i < CAP; i++) {
        const c = this.cells[i];
        if (!c.on || c.avId === v.id || this.owners[c.o].hideT > 0) continue;
        const ps = (c.x * dxn + c.z * dzn) - s, pn = c.x * nx + c.z * nz - v.off;
        if (Math.abs(ps) > 32 || Math.abs(pn) > v.w) continue;
        c.avId = v.id;
        if (this.avHidden(c)) continue;
        const lost = c.m * 0.35; c.m -= lost;
        const o = this.owners[c.o], k = Math.min(10, Math.ceil(lost / 5));
        for (let q = 0; q < k; q++) this.spawnPellet(c.x + rnd(-c.r, c.r) * 1.5, c.z + rnd(-c.r, c.r) * 1.5, lost / k, o ? o.col : 0xffffff);
        if (c.o === this.me) { v.meHit = true; this.snd('crash'); this.toast('ÇIĞ vurdu! -%35', 0, P_DANGER); } else if (o && !o.bot) this.sfxTo(c.o, 'crash', 1);
      }
    }
    if (v.t <= 0) {
      v.st = 0; v.next = 180 + Math.random() * 60;
      if (!v.meHit && this.owners[this.me]?.alive) meta.stamp?.('avalanche'); // Kış Pasaportu: survived the avalanche
    }
  }

  // ------------------------------------------------------------------ chat
  cleanChat(t) {
    t = String(t || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!t) return '';
    return t.split(' ').map((w) => (BAD.has(w.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]/g, '')) ? '*'.repeat(Math.min(5, w.length)) : w)).join(' ');
  }
  chatAdd(name, col, text) {
    const L = this.chatLog;
    L.push({ n: name, c: col, x: text, until: this.time + 5 });
    if (L.length > 6) L.shift();
    this.chatDirty = true;
    this.snd('tick');
  }
  /** the local player types / taps a phrase */
  sendChat(q) { // only the predefined quick phrases exist (no free text, so no user generated text to moderate); the wire carries the index
    if (!this.mp || !(q >= 0 && q < QUICK_CHAT.length)) return;
    if (this.time - this.lastChat < 1.2) { this.toast('Yavaş yaz!'); return; }
    this.lastChat = this.time;
    if (this.mp === 'client') this.net && this.net.send({ t: 'chat', q });
    else this.hostChat(this.owners[this.me], QUICK_CHAT[q]);
  }
  hostChat(o, text) {
    text = this.cleanChat(text);
    if (!text) return;
    if (o.id !== this.me) { if (this.time - (o.chatAt || -9) < 1) return; o.chatAt = this.time; }
    this.chatAdd(o.name, o.col, text);
    if (this.net) this.net.broadcast({ t: 'chat', n: o.name, c: o.col, x: text });
  }
  botChatTick(dt) {
    if (this.state !== 'play' || !this.peers()) return; // alone with bots: no fake chat
    this.botChatT -= dt;
    if (this.botChatT > 0) return;
    this.botChatT = 14 + Math.random() * 30;
    const bots = [];
    for (let k = 1; k < NOWN; k++) { const o = this.owners[k]; if (o.bot && !o.human && o.alive) bots.push(o); }
    if (!bots.length) return;
    const o = bots[(Math.random() * bots.length) | 0];
    this.chatAdd(o.name, o.col, BOT_CHAT[(Math.random() * BOT_CHAT.length) | 0]);
    if (this.net) this.net.broadcast({ t: 'chat', n: o.name, c: o.col, x: this.chatLog[this.chatLog.length - 1].x });
  }

  // KARTOPU GÜREŞİ: similar-mass head-on collision -> 6 s ring duel (host-authoritative)
  duelTry(ca, cb, d2) {
    const oa = this.owners[ca.o], ob = this.owners[cb.o];
    if (this.state !== 'play' || oa.shield > 0 || ob.shield > 0 || oa.hideT > 0 || ob.hideT > 0 || oa.boss || ob.boss) return false;
    const hi = Math.max(ca.m, cb.m), lo = Math.min(ca.m, cb.m);
    if (lo < 25 || hi > lo * 1.15) return false;
    const rs = ca.r + cb.r; if (d2 > rs * rs * 0.7) return false;
    const d = Math.sqrt(d2) + 0.001, nx = (cb.x - ca.x) / d, nz = (cb.z - ca.z) / d;
    const rv = ((ca.mvx + ca.vx) - (cb.mvx + cb.vx)) * nx + ((ca.mvz + ca.vz) - (cb.mvz + cb.vz)) * nz;
    if (rv < 14) return false;
    if (!oa.human && !ob.human && oa.id !== this.me && ob.id !== this.me && Math.random() < 0.6) { this.duel.cd = 6; return false; }
    const D = this.duel;
    D.on = true; D.a = ca.o; D.b = cb.o; D.ia = this.cells.indexOf(ca); D.ib = this.cells.indexOf(cb);
    D.cx = (ca.x + cb.x) / 2; D.cz = (ca.z + cb.z) / 2; D.nx = nx; D.nz = nz; D.r = (ca.r + cb.r) * 1.15 + 7; D.s = 0; D.t = 6; D.bt[0] = D.bt[1] = 0;
    ca.mvx = ca.mvz = ca.vx = ca.vz = cb.mvx = cb.mvz = cb.vx = cb.vz = 0;
    this.sfxTo(ca.o, 'merge', 0.8); this.sfxTo(cb.o, 'merge', 0.8);
    if (ca.o === this.me || cb.o === this.me) this.toast('GÜREŞ! Rakibe doğru it, HIZLAN ile patlat', 0, P_EVENT);
    return true;
  }
  duelPush(o, sg, k, dt) {
    const D = this.duel;
    if (o.bot && !o.human && o.id !== this.me) { o.dx = sg * D.nx; o.dz = sg * D.nz; o.mag = 0.55 + 0.35 * Math.sin(this.time * 2.3 + o.id * 1.7); if (o.boostCd <= 0 && o.mass > 40 && Math.random() < dt * 0.7) this.boost(o); }
    const dd = o.dx * sg * D.nx + o.dz * sg * D.nz;
    let p = 0.5 + 0.9 * Math.max(0, dd) * (o.mag || 0);
    if (o.boostT > D.bt[k] + 0.05) p += 3.5; // boost burst
    D.bt[k] = o.boostT;
    return p;
  }
  duelTick(dt) {
    const D = this.duel;
    if (!D.on) { if (D.cd > 0) D.cd -= dt; return; }
    const ca = this.cells[D.ia], cb = this.cells[D.ib], oa = this.owners[D.a], ob = this.owners[D.b];
    if (!ca.on || !cb.on || ca.o !== D.a || cb.o !== D.b || !oa.alive || !ob.alive || this.state !== 'play') { D.on = false; D.cd = 15; return; }
    D.t -= dt;
    const pa = this.duelPush(oa, 1, 0, dt), pb = this.duelPush(ob, -1, 1, dt);
    D.s = clampN(D.s + (pa - pb) * dt * 0.33, -1, 1);
    const half = (ca.r + cb.r) * 0.45, sh = D.s * (D.r - half - Math.max(ca.r, cb.r)) * 0.95;
    ca.x = D.cx + D.nx * (-half + sh); ca.z = D.cz + D.nz * (-half + sh);
    cb.x = D.cx + D.nx * (half + sh); cb.z = D.cz + D.nz * (half + sh);
    ca.mvx = ca.mvz = cb.mvx = cb.mvz = 0;
    if (Math.abs(D.s) >= 1 || D.t <= 0) {
      D.on = false; D.cd = 25;
      const w = D.s > 0.2 ? 0 : D.s < -0.2 ? 1 : -1;
      if (w >= 0) {
        const win = w ? cb : ca, los = w ? ca : cb, wo = this.owners[win.o], lo = this.owners[los.o];
        const take = los.m * 0.3; los.m -= take; win.m = Math.min(MAXM, win.m + take);
        this.pushFeed(wo.name + ', ' + lo.name + accSuffix(lo.name) + ' güreşte yendi!');
        if (win.o === this.me) { this.toast('GÜREŞİ KAZANDIN! +kütle', 0, P_SWALLOW); this.audio?.milestone?.(2); }
      } else this.pushFeed(oa.name + ' ve ' + ob.name + ' güreşte berabere kaldı');
      for (const c of [ca, cb]) { const k = c === ca ? -1 : 1; c.vx = D.nx * k * 22; c.vz = D.nz * k * 22; }
      oa.shield = Math.max(oa.shield, 1.2); ob.shield = Math.max(ob.shield, 1.2);
    }
  }

  eatCell(pred, prey) {
    const po = this.owners[prey.o];
    if (po.shield > 0) return;
    let kb = 0;
    if (this.kingId === prey.o && pred.o !== prey.o && prey.m > po.mass * 0.4) { kb = prey.m * 0.25; this.pushFeed('KRAL DÜŞTÜ! ' + this.owners[pred.o].name + ', ' + po.name + accSuffix(po.name) + ' devirdi'); if (pred.o === this.me) { this.toast('LİDERİ DEVİRDİN! +%25 kütle', 2400, P_SWALLOW); this.audio?.milestone?.(4); this.pulseT = 0; this.camKick = Math.max(this.camKick, 0.2); } this.kingId = -1; this.king = null; }
    if (pred.o === this.me && prey.o !== this.me && (this.earlyEats | 0) < 4) { this.earlyEats = (this.earlyEats | 0) + 1; kb += 5; } // first swallows give a bit extra
    if (pred.o === this.me && prey.o === this.rival && this.match) { kb += prey.m * 0.5; this.rival = -1; this.rivalT = 0; this.toast('RAKİBİNİ YUTTUN! +bonus', 2200, P_SWALLOW); this.bountyAdd(0, 1); this.audio?.milestone?.(4); }
    pred.m = Math.min(MAXM, pred.m + prey.m + kb);
    if (pred.o === this.me && prey.o !== this.me && prey.m >= 6 && prey.m < 12) this.floatTxt('+' + Math.round(prey.m + kb), prey.x, prey.z, '#7dffb0');
    { const pw = this.owners[pred.o]; if (pw.prot && pw.shield > 0) { pw.shield = 0; pw.prot = false; if (pred.o === this.me) this.toast('KORUMA BİTTİ'); } }
    this.owners[pred.o].xpRun += prey.m;
    prey.on = false;
    if (Math.abs(prey.x - this.camX) < this.camH && Math.abs(prey.z - this.camZ) < this.camH) for (let k = 0; k < 8; k++) { const G = this.gulps[k]; if (G.t < 0) { G.t = 0; G.x = prey.x; G.z = prey.z; G.r = prey.r; G.c = this.cells.indexOf(pred); G.o = prey.o; break; } }
    po.killer = pred.o; po.lost = prey.m;
    if (prey.o === this.me && pred.o !== this.me) { this.revId = pred.o; this.revT = this.time + 20; }
    else if (pred.o === this.me && prey.o === this.revId && this.time < (this.revT || 0)) { pred.m = Math.min(MAXM, pred.m + prey.m * 0.25); this.revT = 0; this.revId = -1; this.toast('İNTİKAM ALINDI! +bonus', 0, P_SWALLOW); this.audio?.milestone?.(3); }
    if (pred.o === this.me && prey.o !== this.me && prey.m >= 12) this.swallowJuice(pred, prey.m + kb, po);
    else this.sfxTo(pred.o, 'gulp', 1, pred.x, pred.z);
  }

  /** player swallowed something big (host/single): shockwave ring, camera punch, rising gulp, +kutle text, kill feed */
  swallowJuice(pred, gain, po) {
    this.swStreak = this.time - this.swAt < 5 ? Math.min(12, this.swStreak + 1) : 0; this.swAt = this.time;
    const big = Math.min(1, gain / 300);
    let s = null; for (let i = 0; i < 3; i++) { if (this.shk[i].t < 0) { s = this.shk[i]; break; } } if (!s) s = this.shk[0];
    s.t = 0; s.r = pred.r * 2 + 6 + big * 18; s.m.position.set(pred.x, 0.6, pred.z); s.m.visible = true;
    this.camKick = Math.max(this.camKick, 0.05 + big * 0.1);
    pred.pop = 0.3; if (gain >= 25) this.hitT = Math.max(this.hitT, Math.min(0.09, 0.04 + gain / 4000));
    this.audio?.arena?.('gulp', 1, this.swStreak);
    this.platform?.haptic?.('light');
    this._sf = this.floatTxt('+' + Math.round(gain), pred.x, pred.z - pred.r, '#7dffb0'); this._sfT = this.time; // meKill appends the chain to this one float
    if (po) this.pushFeed('Sen ➜ ' + po.name + accSuffix(po.name) + ' yuttun!', true);
  }

  /** big prop swallowed (called by props.js) */
  propJuice(c, gain) { if (c.o === this.me) this.swallowJuice(c, gain, null); }

  /** bot emote bubble above the name: rate-limited (7 s per bot, 0.8 s overall, 4 at once), only near the camera */
  emote(o, text) {
    if (this.time - o.emoteAt < 7 || this.time < this.emoteG || (!o.alive && text !== '😭')) return;
    if (Math.abs(o.lx - this.camX) > this.camH * 1.3 || Math.abs(o.lz - this.camZ) > this.camH * 1.3) return;
    let e = null; for (let i = 0; i < 4; i++) if (this.emo[i].until < this.time) { e = this.emo[i]; break; }
    if (!e) return;
    o.emoteAt = this.time; this.emoteG = this.time + 0.8;
    const g = e.cvs.getContext('2d'); g.clearRect(0, 0, 128, 64);
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); if (g.roundRect) g.roundRect(4, 4, 120, 48, 18); else g.rect(4, 4, 120, 48); g.fill();
    g.beginPath(); g.moveTo(54, 52); g.lineTo(64, 62); g.lineTo(74, 52); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#16304f'; g.font = '800 30px "Trebuchet MS", system-ui, sans-serif'; g.fillText(t(text), 64, 29, 108);
    e.tex.needsUpdate = true; e.o = o; e.t0 = this.time; e.until = this.time + 2.2;
  }

  /** per frame: emote bubble placement/fade + shockwave rings (no allocations) */
  fxTick(dt) {
    if (this.vacT > 0) this.vacT -= dt;
    for (let i = 0; i < 4; i++) {
      const e = this.emo[i];
      if (e.until < this.time) { if (e.sp.visible) e.sp.visible = false; continue; }
      const o = e.o, w = Math.max(o.maxR * 2.2, this.camH * 0.1) * 0.8, k = this.time - e.t0, pop = Math.min(1, k * 7);
      e.sp.visible = true; e.sp.scale.set(w * 0.55 * pop, w * 0.275 * pop, 1);
      e.sp.position.set(o.lx, o.maxR + 0.3 + w * 0.55 + k * w * 0.05, o.lz + o.maxR * 0.2);
      e.sp.material.opacity = Math.min(1, (e.until - this.time) * 2.5);
    }
    for (let i = 0; i < 3; i++) {
      const s = this.shk[i];
      if (s.t < 0) continue;
      s.t += dt; const q = s.t / 0.6;
      if (q >= 1) { s.t = -1; s.m.visible = false; continue; }
      s.m.scale.setScalar(s.r * (0.3 + 1.4 * (1 - (1 - q) * (1 - q)))); s.m.material.opacity = 0.85 * (1 - q);
    }
  }

  // ------------------------------------------------------------------ bot AI
  /** think, food: the best pellet near the bot (own method, see thinkScan); its weighted distance in this._ts.bd */
  thinkFood(o, peer) {
    const cx = o.lx, cz = o.lz, orr = o.maxR, keep = 32 + orr * 2;
    let best = -1, bd = 1e9;
    const rad = 28;
    const gx0 = clampN(((cx - rad + R) / GS) | 0, 0, GN - 1), gx1 = clampN(((cx + rad + R) / GS) | 0, 0, GN - 1);
    const gz0 = clampN(((cz - rad + R) / GS) | 0, 0, GN - 1), gz1 = clampN(((cz + rad + R) / GS) | 0, 0, GN - 1);
    for (let gx = gx0; gx <= gx1; gx++) for (let gz = gz0; gz <= gz1; gz++) {
      for (let i = this.ghead[gx * GN + gz]; i !== -1; i = this.fnext[i]) {
        if (nearPeer(peer, orr, keep, this.fx[i], this.fz[i])) continue;
        const d = hyp(this.fx[i] - cx, this.fz[i] - cz) / (this.fv[i] >= 5 ? 3 : this.fv[i] >= 2 ? 1.5 : 1);
        if (d < bd && (!this.terrain.walls || this.terrain.los(cx, cz, this.fx[i], this.fz[i]))) { bd = d; best = i; }
      }
    }
    this._ts.bd = bd;
    return best;
  }
  /** think, part 1: one pass over the balls (own method: a rare branch in think no longer drops this hot loop to the interpreter). Results in this._ts */
  thinkScan(o, blind) {
    const cells = this.cells, S = this._ts;
    let thr = null, thrD = 1e9, prey = null, preyS = 0, preyD = 0, preyNear = false, peer = null, peerD = 0;
    const cx = o.lx, cz = o.lz, om = o.maxM, orr = o.maxR;
    const pe = o.pers, pmul = PERS_PREY[pe], tmul = PERS_THR[pe];
    let lurk = null, lurkD = 260;
    for (let i = 0; i < CAP; i++) {
      const c = cells[i];
      if (!c.on || c.o === o.id || this.owners[c.o].hideT > 0) continue;
      const dx = c.x - cx, dz = c.z - cz, d = Math.sqrt(dx * dx + dz * dz);
      if (this.terrain.walls && d > HIDE_D && this.terrain.zone(c.x, c.z) === AWNING) continue;
      if (c.m > om * EAT_K) {
        if (blind) continue;
        const e = d - c.r;
        if (e < (14 + orr * 2.5 + c.r * 1.5) * tmul && e < thrD) { thrD = e; thr = c; }
        if (pe === 4 && c.m > om * 1.5) { const ld = this.owners[c.o].cellN > 1 ? d * 0.5 : d; if (ld < lurkD) { lurkD = ld; lurk = c; } }
      } else if (c.m * EAT_K < om) {
        const gap = d - c.r - orr; // edge to edge: a big prey right next to us must not fall outside a centre-distance scan
        if (this.owners[c.o].shield > 0 || (gap > 10 + orr * 4 && d - c.r > (c.o === this.kingId ? 60 + orr * 6 : 22 + orr * 4) * pmul * (pe === 5 && c.o === this.me ? 5 : 1))) continue;
        const s = (c.m / (d + 6)) * (c.o === this.kingId ? 2.5 : 1);
        if (s > preyS && this.terrain.walls && !this.terrain.los(cx, cz, c.x, c.z)) continue; // prey behind a wall: forget it, the maze is not for head-butting
        if (s > preyS) { preyS = s; prey = c; preyD = d; preyNear = gap < 10 + orr * 4; }
      } else if (!this.owners[c.o].bot && d < 260 && (!peer || d < peerD)) { peer = c; peerD = d; } // a human we can neither eat nor fear: do not hover around him (seen far off, so a goal by him is dropped before the bot gets there)
    }
    S.thr = thr; S.thrD = thrD; S.prey = prey; S.preyD = preyD; S.preyNear = preyNear; S.peer = peer; S.peerD = peerD; S.lurk = lurk;
  }
  think(o) {
    const cx = o.lx, cz = o.lz, om = o.maxM, orr = o.maxR, pe = o.pers;
    const keep = 32 + orr * 2; // edge gap kept from a near-equal human: food, pickups, the king next to him are not worth hovering around him
    const blind = o.dumbT > this.time; // a mistake: for a second the bot does not notice bigger balls
    this.thinkScan(o, blind);
    const S = this._ts, prey = S.prey, preyD = S.preyD, preyNear = S.preyNear, peer = S.peer, peerD = S.peerD, lurk = S.lurk;
    let thr = S.thr; const thrD = S.thrD;
    let tx = 0, tz = 0, mode = 0, pk = -1, hunt = false;
    if (thr) { if (!o.hadThr) { o.hadThr = true; o.reactT = this.time + (pe === 2 ? 0.15 : 0.35) + Math.random() * 0.4; } if (this.time < o.reactT) thr = null; } else o.hadThr = false; // late reaction: the threat is noticed 0.35-0.75 s after it shows up
    if (thr) {
      mode = 1;
      tx = cx - (thr.x - cx); tz = cz - (thr.z - cz);
      if (om < VIR_MIN) {
        let bd = 45, bv = -1;
        for (let v = 0; v < NVIR; v++) { if (!this.von[v]) continue; const d = hyp(this.vx[v] - cx, this.vz[v] - cz); if (d < bd) { bd = d; bv = v; } }
        if (bv >= 0) { tx = this.vx[bv]; tz = this.vz[bv]; }
      }
      if (om < BUR_M && o.cellN === 1 && o.burCd <= 0) {
        let bb = -1, bdd = 90;
        for (let b = 0; b < NBUR; b++) { const d = hyp(BUR[b].x - cx, BUR[b].z - cz); if (d < bdd) { bdd = d; bb = b; } }
        if (bb >= 0) { tx = BUR[bb].x; tz = BUR[bb].z; o.fleeT = 1.2; }
      }
      if (thrD < orr * 1.5 + 4 && o.boostCd <= 0 && om > 40 && Math.random() < 0.18) this.boost(o);
      if (pe === 2 && Math.random() < 0.3) this.emote(o, 'kaç!');
    } else if (o.id === this.rival && this.rivalGo(o)) {
      mode = 2; hunt = true; const me = this.owners[this.me];
      tx = me.lx + (me.lx - cx) * 0.05; tz = me.lz + (me.lz - cz) * 0.05;
      if (o.boostCd <= 0 && om > 60 && hyp(me.lx - cx, me.lz - cz) < orr * 3.2 + me.maxR && Math.random() < 0.4) this.boost(o);
    } else if (prey && (o.id % 3 !== 0 || pe === 1 || pe === 5 || preyNear)) { // within reach every personality commits (it used to orbit the prey eating the pellets around it)
      mode = 2; hunt = true;
      if ((pe === 1 || pe === 5) && Math.random() < 0.12) this.emote(o, '😈');
      tx = prey.x + (prey.mvx + prey.vx) * 0.2; tz = prey.z + (prey.mvz + prey.vz) * 0.2; // lead by the real velocity (vx alone is only the knock-back)
      if (preyD < orr * 3.2 + prey.r) {
        if (o.boostCd <= 0 && om > 60 && Math.random() < 0.4) this.boost(o);
        else if (om > prey.m * 2.6 && om > 120 && o.cellN < 3 && o.splitCd <= 0 && Math.random() < 0.25) { o.ldx = (tx - cx) / (preyD + 0.01); o.ldz = (tz - cz) / (preyD + 0.01); this.split(o); }
      }
    } else if (lurk) {
      mode = 2; const ld = hyp(lurk.x - cx, lurk.z - cz) + 0.01, st = lurk.r * 2.2 + orr * 1.6 + 14;
      tx = lurk.x + (-(lurk.z - cz) / ld) * st; tz = lurk.z + ((lurk.x - cx) / ld) * st; // circle the big one at a safe distance, wait for a split
    } else if (this.town.goal(o, this.tmpF)) {
      mode = 3; tx = this.tmpF.x; tz = this.tmpF.z;
    } else if (this.king && this.king.alive && this.king !== o && o.id % 4 === 1 && om > this.king.mass * 0.5 && hyp(this.king.lx - cx, this.king.lz - cz) < 240 && !nearPeer(peer, orr, keep, this.king.lx, this.king.lz)) {
      mode = 2; tx = this.king.lx; tz = this.king.lz;
    } else if (this.rain.st > 0 && o.id % 2 === 0 && hyp(this.rain.x - cx, this.rain.z - cz) < 650 && !nearPeer(peer, orr, keep, this.rain.x, this.rain.z)) {
      mode = 3; tx = this.rain.x; tz = this.rain.z; // the PELET YAĞMURU beacon gathers the crowd
    } else if (o.id % 3 !== 1 && (pk = this.pickupNear(cx, cz, 70 + orr * 2)) >= 0 && !nearPeer(peer, orr, keep, this.px[pk], this.pz[pk])) {
      mode = 3; tx = this.px[pk]; tz = this.pz[pk]; // contest power-ups with the player
    } else if (om > 50 && o.id % 3 === 0 && this.fortGoal(o) && !nearPeer(peer, orr, keep, this.tmpF.x, this.tmpF.z)) {
      mode = 3; tx = this.tmpF.x; tz = this.tmpF.z;
    } else {
      // food
      const best = this.thinkFood(o, peer), bd = this._ts.bd;
      const pt = this.props.tmpT;
      if (this.props.bestFor(cx, cz, om, orr, pt) && !nearPeer(peer, orr, keep, pt.x, pt.z) && (best < 0 || pt.g * (bd + 12) > PERS_PROP[pe] * (pt.d + 12))) { tx = pt.x; tz = pt.z; if (pe === 3 && Math.random() < 0.06) this.emote(o, '🍕'); } else if (best >= 0) { tx = this.fx[best]; tz = this.fz[best]; if (pe === 2 && Math.random() < 0.02) this.emote(o, '🍕'); } else {
        o.wanderT -= 0.2;
        if (o.wanderT <= 0 || hyp(o.tx - cx, o.tz - cz) < 8) { const p = this.tmpP || (this.tmpP = { x: 0, z: 0 }); this.randPos(p, 20); o.tx = p.x; o.tz = p.z; o.wanderT = 8; }
        tx = o.tx; tz = o.tz;
      }
    }
    // what is left by the near-equal human (a wander point, a lurk spot): go the other way, the bot used to graze around him at bump range
    if (mode !== 1 && !hunt && nearPeer(peer, orr, keep, tx, tz)) { tx = cx + cx - peer.x; tz = cz + cz - peer.z; }
    let dx = tx - cx, dz = tz - cz;
    const dl = hyp(dx, dz) + 0.001;
    dx /= dl; dz /= dl;
    // HIZ PEDİ: a lit pad that is close and roughly on the way (within ~35 deg; a hunter only if it is nearer than the prey) is worth the small detour
    for (let p = 0, pd = this.terrain.pad; p < NPAD; p++) { if (this.padT[p] > 0) continue; const px = pd[p * 3] - cx, pz = pd[p * 3 + 1] - cz, pl = hyp(px, pz); if (pl > PAD_R && pl < 70 + orr * 3 && (mode !== 2 || pl < dl) && px * dx + pz * dz > pl * 0.82) { dx = px / pl; dz = pz / pl; break; } }
    // a bot that is being chased stays off the ice (it would slide straight into the hunter); everybody dodges the storm
    if (mode === 1) {
      const T = this.terrain, la = 28;
      if (T.zone(cx, cz) === 1 || T.zone(cx + dx * la, cz + dz * la) === 1) {
        for (const ang of FLEE_ANG) {
          const cs = Math.cos(ang), sn = Math.sin(ang), nx = dx * cs - dz * sn, nz = dx * sn + dz * cs;
          if (T.zone(cx + nx * la, cz + nz * la) !== 1) { dx = nx; dz = nz; break; }
        }
      }
    }
    if (peer && mode !== 2 && peerD - peer.r - orr < 12 + orr * 2) { dx -= ((peer.x - cx) / (peerD + 0.01)) * 1.5; dz -= ((peer.z - cz) / (peerD + 0.01)) * 1.5; }
    o.tiring = mode === 1;
    if (mode === 1) {
      if (thrD < orr * 1.2 + 3 && Math.random() < (pe === 4 ? 0.1 : 0.3)) { const a = (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.8), cs = Math.cos(a), sn = Math.sin(a), px = dx * cs - dz * sn; dz = dx * sn + dz * cs; dx = px; } // panic: a wrong turn when the hunter is right there
      if (hyp(cx, cz) > R - 45 || (this.zn.st === 2 && hyp(cx - this.zn.cx, cz - this.zn.cz) > this.zn.r - 40)) o.tire = Math.min(8, o.tire + 1.2); // cornered against the wall / ring: tires fast
    }
    if (this.storm.on) { const sx = cx - this.storm.x, sz = cz - this.storm.z, sd = hyp(sx, sz); if (sd < this.storm.r + 30) { dx += (sx / (sd + 0.01)) * 1.3; dz += (sz / (sd + 0.01)) * 1.3; } }
    if (this.av.st > 0 && !this.avHidden(this._ah || (this._ah = { x: 0, z: 0, r: 0, m: 0 }), cx, cz, orr, om)) {
      const av = this.av, anx = -Math.sin(av.a), anz = Math.cos(av.a), pn = cx * anx + cz * anz - av.off;
      if (Math.abs(pn) < av.w + 25 && !(av.st === 2 && (cx * Math.cos(av.a) + cz * Math.sin(av.a)) < av.s - 40)) { const sg = pn >= 0 ? 1 : -1; dx += anx * sg * 2.2; dz += anz * sg * 2.2; }
    }
    if (om > 150) {
      for (let v = 0; v < NVIR; v++) {
        if (!this.von[v]) continue;
        const vx = cx - this.vx[v], vz = cz - this.vz[v], vd = hyp(vx, vz);
        if (vd < orr + 8) { dx += (vx / vd) * 1.6; dz += (vz / vd) * 1.6; }
      }
    }
    { const rp = this.props.tmpT; rp.x = 0; rp.z = 0; this.props.repel(cx, cz, orr, rp); dx += rp.x; dz += rp.z; }
    { const f = this.ferry; if ((f.on || f.warn) && Math.abs(cz - f.z) < FERRY_W + orr + 14 && Math.abs(cx - straitX(f.z)) < STRAIT_W + orr) dz += (cz >= f.z ? 2.5 : -2.5); } // out of the ferry's lane
    if (this.zn.st === 2) { const zx = cx - this.zn.cx, zz = cz - this.zn.cz, zd = hyp(zx, zz); if (zd > this.zn.r - 30) { dx -= (zx / (zd + 0.01)) * 2.6; dz -= (zz / (zd + 0.01)) * 2.6; } }
    const ed = hyp(cx, cz);
    if (ed > R - 14) { dx -= (cx / ed) * 1.8; dz -= (cz / ed) * 1.8; }
    const l2 = hyp(dx, dz) + 0.001;
    o.wx = dx / l2; o.wz = dz / l2; o.mag = 1;
    if (mode === 1 || hunt || (peer && peerD - peer.r - orr < keep)) { o.dx = o.wx; o.dz = o.wz; }   // fleeing, hunting and keeping off a human react at once; grazing swings round in turnBot (no twitching)
    if (this.terrain.walls) this.wallSense(o, cx, cz, orr);
    o.ldx = o.dx; o.ldz = o.dz;
    if (mode === 0 && o.mag) o.mag = 1;
    if (!blind && !thr && o.cellN === 1 && o.id !== this.rival && Math.random() < 0.012) o.dumbT = this.time + 0.8 + Math.random() * 0.9;
  }
  turnBot(o, dt) {
    if (o.wx === undefined) return;
    const c = Math.atan2(o.dz, o.dx), w = Math.atan2(o.wz, o.wx), d = Math.atan2(Math.sin(w - c), Math.cos(w - c)), k = TURN * dt, a = c + clampN(d, -k, k);
    o.dx = Math.cos(a); o.dz = Math.sin(a);
  }
  /** the rival hunts the player only while it can eat him (heavier) and he is close and not shielded */
  rivalGo(o) {
    const me = this.owners[this.me];
    return me.alive && me.shield <= 0 && me.hideT <= 0 && me.mass * EAT_K < o.maxM && Math.abs(me.lx - o.lx) + Math.abs(me.lz - o.lz) < 650;
  }
  pickupNear(cx, cz, rg) {
    let bi = -1, bd = rg * rg;
    for (let i = 0; i < NPUP; i++) { if (!this.pon[i]) continue; const dx = this.px[i] - cx, dz = this.pz[i] - cz, d2 = dx * dx + dz * dz; if (d2 < bd) { bd = d2; bi = i; } }
    return bi;
  }

  /** bots see walls: turn to the freer side one cell-run ahead; a bot that has not moved for a while strikes out in a new direction */
  wallSense(o, cx, cz, r) {
    const T = this.terrain;
    if (this.time > o.stT) {
      if (o.stT > 0 && Math.abs(cx - o.stX) + Math.abs(cz - o.stZ) < 6 && o.stT > this.time - 1) { const a = Math.random() * 6.2832; o.escT = this.time + 2.5; o.escX = Math.cos(a); o.escZ = Math.sin(a); o.side = -o.side; }
      o.stX = cx; o.stZ = cz; o.stT = this.time + 1.5;
    }
    const esc = this.time < o.escT, w = T.steer(cx, cz, esc ? o.escX : o.dx, esc ? o.escZ : o.dz, r, o.side, this._way || (this._way = { x: 0, z: 0, side: 1 }));
    o.dx = w.x; o.dz = w.z; o.side = w.side;
    if (esc) { o.escX = w.x; o.escZ = w.z; }
  }

  // ------------------------------------------------------------------ the map's own rules: ferry, drifting fort, tilt, shake (all read off the map clock, so host and clients agree)
  mapTick(dt) {
    this.mt += dt;
    const id = this.mapId;
    if (id === 'bogaz') {
      const t = this.mt - FERRY_FIRST, k = Math.floor((t + FERRY_WARN) / FERRY_EVERY), u = t - k * FERRY_EVERY, f = this.ferry;
      const reach = STRAIT_W + FERRY_HALF + 20, was = f.warn;
      f.warn = k >= 0 && u < 0; f.on = k >= 0 && u >= 0 && u < (2 * reach) / FERRY_SPEED;
      if (f.warn || f.on) { f.z = FERRY_LANES[k % 3]; f.dir = k % 2 ? -1 : 1; f.x = straitX(f.z) - f.dir * (reach - FERRY_SPEED * Math.max(0, u)); }
      if (f.warn && !was && this.state === 'play') { this.toast('VAPUR GELİYOR!', 0, P_EVENT); this.audio?.arena?.('horn', 1); }
      if (f.on && dt > 0) this.ferryPush(dt);
      const mid = this.forts[2];
      mid.z = this.map.forts[2][1] + 60 * Math.sin((this.mt * 6.2832) / 40); mid.x = straitX(mid.z); if (mid.grp) mid.grp.position.set(mid.x, 0, mid.z);
      this.drift(dt, 7);
    } else if (id === 'kure') {
      const k = Math.floor(this.mt / TILT_EVERY), u = this.mt - k * TILT_EVERY, T = this.tilt, at = TILT_EVERY - TILT_T;
      T.warn = u >= at - TILT_WARN && u < at; T.on = u >= at;
      if (T.warn || T.on) { const a = ((Math.imul(this.seed | 0, 2654435761) + Math.imul(k + 1, 1540483477)) >>> 0) % 6283 / 1000; T.x = Math.cos(a); T.z = Math.sin(a); }
      if (T.on && k !== T.k) { T.k = k; this.audio?.arena?.('slide', 1); }
      if (T.on) this.drift(dt, 9);
      const sk = Math.floor(this.mt / SHAKE_EVERY);
      if (sk > 0 && sk !== T.shake) { T.shake = sk; this.shake(); }
      T.white = Math.max(0, T.white - dt / SHAKE_T);
    }
  }
  /** the ferry shoves whatever is in its way (a capsule along its length); it never eats */
  ferryPush() {
    const f = this.ferry;
    for (let i = 0; i < CAP; i++) {
      const c = this.cells[i];
      if (!c.on) continue;
      const dx = c.x - f.x - clampN(c.x - f.x, -FERRY_HALF, FERRY_HALF), dz = c.z - f.z, d = hyp(dx, dz) + 1e-4, lim = Math.min(c.r, 22) + FERRY_W;
      if (d >= lim) continue;
      const nx = dx / d, nz = dz / d;
      c.x += nx * (lim - d); c.z += nz * (lim - d);
      if (!(c.bt > 0)) { c.vx += nx * 30; c.vz += nz * 30; c.bt = 0.3; if (c.o === this.me) { this.platform?.haptic?.('light'); this.snd('bump', undefined, undefined, 0.8); } }
    }
  }
  /** loose food rides the current / slides down the tilted globe, and piles up where it cannot go on.
   *  shortcut: solo only (every moved pellet would go into each online snapshot); send a drift seed instead if rooms should see it too */
  drift(dt, speed) {
    const me = this.owners[this.me];
    if (this.mp || !(dt > 0) || !me.alive) return;
    const T = this.terrain, reach = 130, tilt = this.tilt.on;
    const gx1 = clampN(((me.lx + reach + R) / GS) | 0, 0, GN - 1), gz1 = clampN(((me.lz + reach + R) / GS) | 0, 0, GN - 1);
    for (let gx = clampN(((me.lx - reach + R) / GS) | 0, 0, GN - 1); gx <= gx1; gx++) for (let gz = clampN(((me.lz - reach + R) / GS) | 0, 0, GN - 1); gz <= gz1; gz++) {
      for (let i = this.ghead[gx * GN + gz], next; i !== -1; i = next) {
        next = this.fnext[i];
        const x = this.fx[i], z = this.fz[i], zone = T.zone(x, z);
        if (!tilt && zone !== CUR_N && zone !== CUR_S) continue;
        const f = tilt ? this.tilt : flowAt(z, zone, this._fl), nx = x + f.x * speed * dt, nz = z + f.z * speed * dt;
        if (nx * nx + nz * nz < (R - 4) * (R - 4) && (tilt || T.zone(nx, nz) === zone)) this.foodMove(i, nx, nz);
      }
    }
  }
  /** KÜRE: the globe is shaken: everything loose flies up and lands somewhere else */
  shake() {
    this.tilt.white = 1;
    if (this.state === 'play') { this.toast('KÜRE SALLANIYOR!', 0, P_DANGER); this.audio?.arena?.('storm', 1); this.platform?.haptic?.('heavy'); this.camKick = Math.max(this.camKick, 0.12); }
    for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (c.on) { const a = Math.random() * 6.2832; c.vx += Math.cos(a) * 30; c.vz += Math.sin(a) * 30; } }
    if (this.mp) return; // (online: the balls fly, the pellets stay, see drift)
    const p = this.tmpP || (this.tmpP = { x: 0, z: 0 });
    for (let i = 0; i < FOOD; i++) if (this.fv[i] > 0) { this.randPos(p, 4); this.foodMove(i, p.x, p.z); }
  }
  /** per frame: moving scenery, the tilt arrow and the whiteout of a shaken globe */
  mapRender(me) {
    const T = this.terrain;
    this.mapScene.tick(this.mt, this.ferry, me.alive && T.zone(me.lx, me.lz) === AWNING);
    const tl = this.tilt, show = tl.on || tl.warn;
    if (!show && !this.tiltEl) { /* nothing to draw */ } else {
      let el = this.tiltEl;
      if (!el) { el = this.tiltEl = document.createElement('div'); el.className = 'ag-tilt'; el.innerHTML = '<i>▲</i>'; this.hud.root.appendChild(el); }
      el.style.display = show && this.state === 'play' ? 'block' : 'none';
      if (show) { el.style.transform = 'rotate(' + Math.atan2(tl.x, -tl.z).toFixed(3) + 'rad)'; el.classList.toggle('on', tl.on); }
    }
    if (tl.white > 0.01 || this.whiteEl) {
      let w = this.whiteEl;
      if (!w) { w = this.whiteEl = document.createElement('div'); w.className = 'ag-white'; this.hud.root.prepend(w); }
      w.style.opacity = (tl.white * (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0.25 : 0.6)).toFixed(2);
      if (tl.white <= 0.01) { w.remove(); this.whiteEl = null; }
    }
  }

  // ------------------------------------------------------------------ accumulate owner stats
  buildForts() {
    const sc = this._scene, mat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false });
    for (const f of this.forts) {
      const g = new THREE.Group(); g.position.set(f.x, 0, f.z);
      const wall = new THREE.Mesh(new THREE.TorusGeometry(FR, 2.6, 6, 40).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x5a8fc8 })); wall.position.y = 5; wall.scale.y = 3.2;
      const tw = new THREE.InstancedMesh(new THREE.CylinderGeometry(2.6, 3.2, 14, 7), new THREE.MeshLambertMaterial({ color: 0xffe2a0, emissive: 0x6a4a10 }), 8);
      { const m4 = new THREE.Matrix4(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; tw.setMatrixAt(k, m4.makeTranslation(Math.cos(a) * FR, 7, Math.sin(a) * FR)); } }
      const base = new THREE.Mesh(new THREE.CircleGeometry(FR, 36).rotateX(-Math.PI / 2), mat(0x7fd0ff, 0.35)); base.position.y = 0.2; base.renderOrder = 3;
      const fill = new THREE.Mesh(new THREE.CircleGeometry(FR, 36).rotateX(-Math.PI / 2), mat(0xffffff, 0.35)); fill.position.y = 0.3; fill.renderOrder = 4;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 30, 6), new THREE.MeshLambertMaterial({ color: 0xdddddd })); pole.position.y = 15;
      const flag = new THREE.Mesh(new THREE.BoxGeometry(16, 9, 0.6), new THREE.MeshLambertMaterial({ color: 0xffffff })); flag.position.set(8, 25, 0);
      const cvs = document.createElement('canvas'); cvs.width = 512; cvs.height = 64;
      const tex = new THREE.CanvasTexture(cvs);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); sp.position.y = 38; sp.scale.set(60, 7.5, 1); sp.visible = false;
      const paint = new THREE.Mesh(new THREE.CircleGeometry(PAINT_R, 40).rotateX(-Math.PI / 2), mat(0xffffff, 0)); paint.position.y = 0.15; paint.renderOrder = 2; paint.visible = false;
      g.add(paint, wall, tw, base, fill, pole, flag, sp); sc.add(g);
      f.paint = paint; f.pa = 0; f.pc = -1;
      f.fill = fill; f.flag = flag; f.sp = sp; f.tex = tex; f.grp = g; f.wallM = wall.material; f.twM = tw.material;
    }
  }

  fortTick(dt) {
    const F = this.forts, ow = this.owners, cells = this.cells;
    for (const f of F) f.list.length = 0;
    for (let i = 0; i < CAP; i++) {
      const c = cells[i];
      if (!c.on || ow[c.o].hideT > 0) continue;
      for (let q = 0; q < F.length; q++) { const f = F[q], fx = c.x - f.x, fz = c.z - f.z; if (fx * fx + fz * fz < FR * FR && !f.list.includes(c.o)) f.list.push(c.o); }
    }
    for (const f of F) {
      const L = f.list;
      if (f.own >= 0 && !ow[f.own].alive) { f.own = -1; f.prog = 0; }
      if (L.length === 0) { if (f.own < 0 && f.prog > 0) f.prog = Math.max(0, f.prog - dt * 0.1); }
      else if (L.length === 1) {
        const x = L[0];
        if (x === f.own) f.prog = Math.min(1, f.prog + dt / 2);
        else if (f.own >= 0) { f.prog -= dt / 5; if (f.prog <= 0) { f.own = -1; f.prog = 0; f.cand = x; } }
        else { if (f.cand !== x) { f.cand = x; f.prog = 0; } f.prog += dt / 5; if (f.prog >= 1) { f.own = x; f.prog = 1; this.fortTaken(x); } }
      } else if (f.own >= 0) {
        let big = L[0]; for (const x of L) if (ow[x].mass > ow[big].mass) big = x;
        if (big !== f.own) { f.prog -= dt / 5; if (f.prog <= 0) { f.own = -1; f.prog = 0; f.cand = -1; } } else f.prog = Math.min(1, f.prog + dt / 2);
      }
      if (f.own >= 0 && f.prog >= 1) { const o = ow[f.own], c = cells[o.bc]; if (c && c.on && c.o === o.id && c.m < MAXM) c.m += 2.5 * dt; }
    }
  }

  fortTaken(id) {
    const o = this.owners[id];
    if (id === this.me) { this.toast('KAR KALESİ senin! +kütle'); this.audio?.milestone?.(2); this.bountyAdd(2, 1); }
  }

  fortGoal(o) {
    let bd = 1e9, bf = null;
    for (const f of this.forts) { if (f.own === o.id && f.prog >= 1) continue; const d = hyp(f.x - o.lx, f.z - o.lz); if (d < bd) { bd = d; bf = f; } }
    if (!bf || bd > 700) return false;
    const t = this.tmpF || (this.tmpF = { x: 0, z: 0 }); t.x = bf.x; t.z = bf.z; return true;
  }

  accumulate() {
    const owners = this.owners, cells = this.cells;
    for (let k = 0; k < NOWN; k++) { const o = owners[k]; o.mass = 0; o.cellN = 0; o.cx = 0; o.cz = 0; o.maxM = 0; o.maxR = 0; o.ext = 0; }
    for (let i = 0; i < CAP; i++) {
      const c = cells[i];
      if (!c.on) continue;
      const o = owners[c.o];
      o.mass += c.m; o.cellN++; o.cx += c.x * c.m; o.cz += c.z * c.m;
      if (c.m > o.maxM) { o.maxM = c.m; o.maxR = c.r; o.lx = c.x; o.lz = c.z; o.bc = i; }
    }
    for (let k = 0; k < NOWN; k++) {
      const o = owners[k];
      if (o.cellN > 0) { o.cx /= o.mass; o.cz /= o.mass; o.alive = true; if (o.mass > o.maxMass) o.maxMass = o.mass; } else o.alive = false;
    }
    for (let i = 0; i < CAP; i++) {
      const c = cells[i];
      if (!c.on) continue;
      const o = owners[c.o];
      const e = hyp(c.x - o.cx, c.z - o.cz) + c.r;
      if (e > o.ext) o.ext = e;
    }
    if (this.terrain.awnings.length) { // under an awning nobody sees you from afar
      const me = owners[this.me];
      for (let k = 0; k < NOWN; k++) { const o = owners[k]; o.hid = o !== me && o.alive && me.alive && this.terrain.zone(o.lx, o.lz) === AWNING && hyp(o.lx - me.lx, o.lz - me.lz) > HIDE_D; }
    } else if (this.hidAny) for (const o of owners) o.hid = false;
    this.hidAny = this.terrain.awnings.length > 0;
  }

  checkDeaths() {
    for (let k = 0; k < NOWN; k++) {
      const o = this.owners[k];
      if (!(o.wasAlive && !o.alive)) { if (o.alive) o.wasAlive = true; continue; }
      o.wasAlive = false;
      const killer = o.killer >= 0 ? this.owners[o.killer] : null;
      if (killer && killer !== o && killer.id === this.me && this.mp !== 'client') this.meKill(o);
      if (killer && killer !== o) { killer.kills++; if (this.mp === 'host' && (o.human || killer.human)) this.swallowNews(killer, o); else if (killer.id !== this.me && (o.id === this.me || o.id === this.kingId || killer.id === this.kingId)) this.pushFeed(killer.name + ', ' + o.name + accSuffix(o.name) + ' yuttu!'); }
      if (o.bot && !o.human) { o.respawnT = 3 + Math.random() * 3; if (killer) { if (Math.random() < 0.5) this.emote(o, '😭'); else if (killer.bot && Math.random() < 0.3) this.emote(killer, 'gg'); } }
      else if (k === this.me) { this.onMeDead(killer); if (killer && killer !== o) { this.slowT = 0.9; this.toast(killer.name + ' seni yuttu', 2200, P_DANGER); } }
      else if (o.human && o.human !== 'host') this.net && this.net.sendTo(o.human, { t: 'dead', k: killer ? killer.name : '' });
      o.killer = -1;
    }
  }

  // ---- population: bots 'join' and 'leave' like real players (slow random walk of the player count)
  popCenter() {
    const d = new Date(), hr = d.getHours() + d.getMinutes() / 60;
    const ev = Math.cos(((hr - 21) / 24) * Math.PI * 2); // 1 at 21:00, -1 at 09:00
    return 45 + ev * 4.5;
  }
  presentCount() { let n = 0; for (let i = 0; i < NOWN; i++) if (!this.owners[i].away) n++; return n; }
  /** take a bot out of the game: its balls dissolve into pellets, the slot stays free for a later 'join' */
  removeBot(o, announce) {
    for (let i = 0; i < CAP; i++) {
      const c = this.cells[i];
      if (c.on && c.o === o.id) { c.on = false; for (let k = 0; k < Math.min(8, c.m / 8); k++) this.spawnPellet(c.x + rnd(-c.r, c.r), c.z + rnd(-c.r, c.r), 1, o.col); }
    }
    o.alive = false; o.wasAlive = false; o.away = true; o.cellN = 0; o.mass = 0; o.respawnT = 0;
    if (announce && this.peers()) this.pushFeed(o.name + ' oyundan ayrıldı');
  }
  joinBot() {
    const free = [];
    for (let i = 1; i < NOWN; i++) { const o = this.owners[i]; if (o.away && o.bot && !o.human) free.push(o); }
    if (!free.length) return;
    const o = free[(Math.random() * free.length) | 0];
    const used = this.owners.filter((q) => !q.away).map((q) => q.name);
    const nm = generateNames(1, used)[0];
    this.tmpC.setHSL(Math.random(), 0.72, 0.56);
    this.setColor(o, this.tmpC.getHex()); this.botLook(o);
    this.setName(o, nm, false);
    this.spawnOwner(o, rnd(18, 32));
    if (this.peers()) this.pushFeed(nm + ' oyuna katıldı');
    if (this.net) this.net.broadcast({ t: 'own', i: o.id, n: o.name, c: o.col, h: 0, sk: o.skin, tr: o.trail });
  }
  leaveBot() {
    let best = null, bs = 1e18;
    for (let i = 4; i < NOWN; i++) {
      const o = this.owners[i];
      if (o.away || !o.bot || o.human || o.hold || o.boss || i === this.me || (!this.mp && RIVALS[i])) continue;
      const sc = (o.alive ? o.mass : 0) * (0.6 + Math.random() * 0.8); // dead / small ones go first
      if (sc < bs) { bs = sc; best = o; }
    }
    if (best) this.removeBot(best, true);
  }
  popTick(dt) {
    this.popT -= dt;
    if (this.popT > 0) return;
    this.popT = rnd(5, 16);
    const ctr = this.popCenter();
    this.popTarget = this.map.pop || clampN(this.popTarget + (ctr - this.popTarget) * 0.12 + rnd(-2.2, 2.2), 38, 52);
    const want = Math.round(this.popTarget), have = this.presentCount();
    if (have < want) this.joinBot(); else if (have > want) this.leaveBot();
  }

  dropHuman(id) {
    for (let k = 0; k < NOWN; k++) {
      const o = this.owners[k];
      if (o.human === id) {
        this.pushFeed(o.name + ' oyundan ayrıldı'); this.toast(o.name + ' oyundan ayrıldı', BANNER_MS, P_EVENT); // (also when the last friend leaves: peers() is false by now)
        o.human = null; o.bot = true; this.botLook(o);
        this.removeBot(o, false); // slot freed; the population walk may refill it with a new 'player' later
        if (this.net) this.net.broadcast({ t: 'own', i: o.id, n: o.name, c: o.col, h: 0, sk: o.skin, tr: o.trail });
      }
    }
    if (this.net) this.net.kick(id);
  }

  /** a lost link (not a goodbye): the ball stays, a bot drives it until its owner is back or HOLD_S is over */
  holdHuman(id) {
    const o = this.owners.find((q) => q.human === id);
    if (!o || !o.key) { this.dropHuman(id); return; }
    o.human = null; o.bot = true; o.hold = this.time + HOLD_S; o.aiT = 0; o.pers = 1 + ((Math.random() * 5) | 0);
    if (this.net) { this.net.broadcast({ t: 'own', i: o.id, n: o.name, c: o.col, h: 0, sk: o.skin, tr: o.trail }); this.net.kick(id); }
    this.pushFeed(o.name + ' bağlantısı koptu');
  }

  // ------------------------------------------------------------------ result
  /** YUTUŞ SERİSİ: every bot you finish off pops a callout; kills within 6 s chain into a streak with a mass bonus */
  meKill(v) {
    const me = this.owners[this.me];
    if (!me || !me.alive) return;
    const n = this.kStreak = this.time - (this.kLastT ?? -99) < 6 ? (this.kStreak || 0) + 1 : 1;
    this.kLastT = this.time; this.chainPts = (this.chainPts | 0) + 5 * n; this.hitT = Math.max(this.hitT, 0.09);
    this.platform?.haptic?.(n > 1 ? 'success' : 'medium');
    this.camKick = Math.max(this.camKick, n > 1 ? 0.12 + 0.04 * Math.min(4, n) : 0.07);
    if (n < 2) return;
    const bonus = streakBonus(me.mass, n);
    const c = this.cells[me.bc];
    if (c && c.on && c.o === this.me) c.m = Math.min(MAXM, c.m + bonus);
    if (this._sf && this._sf.isConnected && this.time - this._sfT < 0.5) this._sf.textContent += ' 🔥x' + n; else if (c && c.on) this.floatTxt('🔥 x' + n, c.x, c.z, '#ffd24a');
    this.audio?.milestone?.(Math.min(5, n + 1));
    if (n > (this.bestStreak || 0)) this.bestStreak = n;
  }

  /** online host: people are eaten and eat for everybody to see; the eating client also gets its swallow feel and streak bonus */
  swallowNews(killer, v) {
    const line = killer.name + ', ' + v.name + accSuffix(v.name) + ' yuttu!';
    if (killer.id !== this.me) this.pushFeed(line, true); // (the host's own swallow has its 'Sen ➜' line)
    for (const id of this.net.clients.keys()) if (id !== killer.human) this.net.sendTo(id, { t: 'k', x: line });
    if (!killer.human || killer.id === this.me) return;
    const n = killer.ks = this.time - killer.kt < 6 ? killer.ks + 1 : 1, c = this.cells[killer.bc];
    killer.kt = this.time;
    if (n > 1 && c && c.on && c.o === killer.id) c.m = Math.min(MAXM, c.m + streakBonus(killer.mass, n));
    this.net.sendTo(killer.human, { t: 'm', k: 'ate', n: v.name, g: Math.round(v.lost) });
  }

  onMeDead(killer) {
    if (this.matchDone) return; // the clock already ended this match
    this.kStreak = 0;
    const o = this.owners[this.me];
    this.state = 'dead';
    this.deadT = 1.1;
    this.deadKiller = killer ? killer.name : '';
    this.deaths = (this.deaths || 0) + 1;
    if (this.mp !== 'client' && this.deaths < 3) { this.ghostStart(o, killer); this.deadT = 1e9; } // GÖLGE AV: soft elimination
    this.audio?.lose?.();
    this.platform?.haptic?.('heavy');
    this.bank(o);
  }

  /** GÖLGE AV: after being eaten you roam 10 s as a ghost, collect a few pellets, then respawn with that bonus mass */
  ghostStart(o, killer) {
    if (this.hud.btns) this.hud.btns.style.display = 'none';
    this.ghost = { x: o.lx, z: o.lz, t: 10, bonus: 0, n: 0, ct: 0, kl: killer && killer !== o ? killer : null, rev: false };
    const el = document.createElement('div');
    el.className = 'ag-ghost';
    el.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;font-size:34px;filter:drop-shadow(0 0 8px #bfeaff);opacity:.85;z-index:5';
    el.textContent = '👻';
    const bar = document.createElement('div');
    bar.style.cssText = 'position:absolute;left:50%;top:30%;transform:translateX(-50%);text-align:center;color:#eaf6ff;font:800 15px system-ui,sans-serif;text-shadow:0 2px 6px #0007;z-index:6;pointer-events:none;background:rgba(10,20,40,.55);border-radius:16px;padding:6px 14px;white-space:nowrap';
    const menu = document.createElement('button'); menu.type = 'button'; menu.className = 'ag-btn'; menu.textContent = 'MENÜ'; menu.style.cssText = 'pointer-events:auto;width:auto;min-width:0;display:inline-block;margin:8px 0 0 6px;font-size:13px;padding:6px 14px;opacity:.8';
    const again = document.createElement('button'); again.type = 'button'; again.className = 'ag-btn'; again.textContent = 'TEKRAR DOĞ'; again.style.cssText = 'pointer-events:auto;width:auto;min-width:0;display:inline-block;margin-top:8px;font-size:15px;padding:7px 18px;font-weight:900';
    again.addEventListener('click', (e) => { e.stopPropagation(); this.audio?.init?.(); this.ghostEnd(true); });
    again.addEventListener('pointerdown', (e) => e.stopPropagation());
    const rv = document.createElement('div'); rv.style.cssText = 'color:#ff6a6a;font-size:13px;margin-top:2px';
    const kar = document.createElement('div'); kar.style.cssText = 'position:absolute;left:0;top:0;font-size:26px;color:#ff3a3a;text-shadow:0 2px 0 #3a0000,0 0 8px #ff2a2a;pointer-events:none;font-weight:900;z-index:6;opacity:0'; kar.textContent = '➤';
    this.hud.root.append(kar); this.ghost.kar = kar; this.ghost.rv = rv;
    this.foodMesh.material.transparent = true; this.foodMesh.material.opacity = 0.35; this.foodMesh.material.needsUpdate = true;
    menu.addEventListener('click', (e) => { e.stopPropagation(); this.ghostEnd(false); });
    menu.addEventListener('pointerdown', (e) => e.stopPropagation());
    const lab = document.createElement('div'); bar.append(lab, rv, again, menu);
    if (this.ghost.kl) rv.textContent = 'İntikam: katiline dokun +10 kütle';
    this.hud.root.append(el, bar);
    this.ghost.el = el; this.ghost.bar = bar; this.ghost.lab = lab;
  }
  ghostClean(g) {
    if (this.hud.btns) this.hud.btns.style.display = '';
    this.ghost = null; g.el.remove(); g.bar.remove(); g.kar?.remove();
    const m = this.foodMesh.material; m.transparent = false; m.opacity = 1; m.needsUpdate = true;
  }
  ghostEnd(respawn) {
    const g = this.ghost; if (!g) return;
    this.ghostClean(g);
    this.inp.mag = 0;
    if (!respawn) { this.deadT = 0; return; } // MENÜ -> result screen
    const o = this.owners[this.me];
    this.closeResult(); o.bot = false;
    this.spawnOwner(o, this.startMass() + g.bonus);
    this.state = 'play'; this.toast(g.bonus > 0 ? 'GERİ DÖNDÜN! +' + Math.round(g.bonus) + ' kütle' : 'GERİ DÖNDÜN!', 2000);
    this.audio?.whoosh?.();
  }
  ghostTick(dt) {
    const g = this.ghost; if (!g) return;
    if (this.state !== 'dead') { this.ghostClean(g); return; }
    g.t -= dt;
    const i = this.inp, sp = 24;
    g.x += i.dx * i.mag * sp * dt; g.z += i.dz * i.mag * sp * dt;
    const d = hyp(g.x, g.z); if (d > R - 3) { g.x *= (R - 3) / d; g.z *= (R - 3) / d; }
    g.ct -= dt;
    if (g.ct <= 0 && g.n < 7) {
      g.ct = 0.1;
      for (let k = 0; k < FT; k++) {
        const v = this.fv[k]; if (v <= 0 || v > 5) continue;
        const dx = this.fx[k] - g.x, dz = this.fz[k] - g.z;
        if (dx * dx + dz * dz < 36) {
          g.bonus += v * 1.5; g.n++; this.snd('pellet');
          if (k < FOOD) { const p = this.tmpP || (this.tmpP = { x: 0, z: 0 }); this.foodPos(p); this.foodPlace(k, p.x, p.z, this.baseVal(k)); } else this.foodPlace(k, 0, 0, 0);
          if (g.n >= 7) break;
        }
      }
    }
    hudText(g.lab, 'GÖLGE: ' + Math.max(0, Math.ceil(g.t)) + ' sn · +' + Math.round(g.bonus) + ' kütle');
    const K = g.kl;
    if (K && K.alive && K.cellN > 0) {
      const kdist = hyp(K.lx - g.x, K.lz - g.z);
      if (kdist > K.maxR + 16) g.armed = true;  // ghost starts on the killer: must leave and come back
      if (!g.rev && g.armed && kdist < K.maxR + 4) { g.rev = true; g.bonus += 10; g.rv.textContent = 'İNTİKAM ALINDI! +10 kütle'; g.rv.style.color = '#7dff9a'; this.snd('pellet'); }
      let tx = K.lx, tz = K.lz, bm = -1;
      for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (c.on && c.o === K.id && c.m > bm) { bm = c.m; tx = c.x; tz = c.z; } }
      const cam = this._camera, w = this._pv3, W = this.sz.x || 1, H = this.sz.y || 1;
      w.set(tx, 0, tz).project(cam);
      let dx = w.x, dy = w.y; if (w.z > 1) { dx = -dx; dy = -dy; }
      const k = Math.max(Math.abs(dx) / 0.9, Math.abs(dy) / 0.8, 1e-4), kk = Math.min(1, 1 / k * 1.0);
      const on = !g.rev, px = (dx * (k > 1 || w.z > 1 ? 1 / k : 1) * 0.5 + 0.5) * W, py = (-dy * (k > 1 || w.z > 1 ? 1 / k : 1) * 0.5 + 0.5) * H;
      g.kar.style.transform = 'translate(' + (px - 16) + 'px,' + (py - 16) + 'px) rotate(' + Math.atan2(-dy, dx) * 57.3 + 'deg)';
      g.kar.style.opacity = on ? '1' : '0';
    } else g.kar.style.opacity = '0';
    if (g.t <= 0) { this.ghostEnd(true); return; }
    const cam = this._camera, v = this._pv3;
    v.set(g.x, 0.5, g.z).project(cam);
    g.el.style.transform = 'translate(' + ((v.x * 0.5 + 0.5) * this.sz.x - 17) + 'px,' + ((-v.y * 0.5 + 0.5) * this.sz.y - 17) + 'px)';
  }

  bank(o) {
    if (o.maxMass > this.best) { this.best = o.maxMass; lsSet(BEST_KEY, Math.floor(this.best)); this.newBest = true; } else this.newBest = false;
    if (o.id === this.me && this._track) { try { this._track('arena_end', { mass: o.maxMass, streak: this.bestStreak || 0, rank: o.bestRank, fin: this.matchDone ? this.matchRank : 99 }); } catch (e) { /* ignore */ } }
    this.xpGain = o.xpRun; this.xp += o.xpRun; lsSet(XP_KEY, Math.floor(this.xp));
    o.xpRun = 0;
    // ties into the main game's economy: snowflakes (coins) for the run
    this.earned = Math.max(0, Math.floor(Math.sqrt(Math.max(0, o.maxMass)) * 1.2 + o.kills * 3 + (this.chainPts | 0))); this.chainPts = 0;
    try { if (this.earned > 0 && this.save && typeof this.save.addCoins === 'function') this.save.addCoins(this.earned); } catch { /* ignore */ }
  }

  showResult() {
    const o = this.owners[this.me];
    this.closeResult();
    const el = document.createElement('div');
    el.className = 'ag-screen';
    const card = document.createElement('div');
    card.className = 'ag-card ag-result';
    const row = (k, v) => `<div class="ag-r"><span>${k}</span><b>${v}</b></div>`;
    const rk = o.bestRank >= 99 ? 0 : o.bestRank;
    const ms = this.owners.filter(q => q.alive && q !== o).map(q => q.mass).sort((x, y) => y - x);
    const gap = Math.max(1, Math.ceil((ms[2] || 0) - o.maxMass + 1));
    const hook = rk > 3 ? `En iyi sıran #${rk} — ilk 3'e ${gap} kütle!` : rk >= 1 ? `En iyi sıran #${rk} — bir üstüne çık!` : 'Bir dahaki sefere sıralamaya gir!';
    const md = this.matchDone;
    const elim = md && this.matchRank >= NOWN; // dead at the final bell: no placement
    const pod = md && !elim && this.podium;
    this.clearBanner();
    card.innerHTML = (md ? '<div class="ag-logo sm">MAÇ BİTTİ!</div>' + (pod ? '<div class="pod-slot"></div>' : '') + '<div class="ag-earn" style="margin-bottom:4px' + (pod ? ';display:none' : '') + '"><small>' + (elim ? 'durum' : 'sıran') + '</small>' + (elim ? '<b>ELENDİN</b>' : '<b>#' + this.matchRank + (this.matchRank === 1 ? ' 🥇' : this.matchRank === 2 ? ' 🥈' : this.matchRank === 3 ? ' 🥉' : this.matchRank <= 10 ? ' 🏅' : '') + '</b>') + '</div>' : '<div class="ag-logo sm">YENDİN: <span class="kn"></span></div>') +
      `<div class="ag-earn"><small>kazanılan</small><b>+${this.earned || 0} ❄️</b></div>` + this.xpBarHtml() +
      (md && !elim ? '<div class="ag-near"></div>' : '') +
      '<button type="button" class="ag-more">Detaylar ▾</button><div class="ag-stats">' +
      row('SÜRE', fmtT(this.time - o.t0)) + row('MAX KÜTLE', fmtM(o.maxMass) + (this.newBest ? t(' 🏆 REKOR') : '')) + row('EN İYİ SIRA', rk ? '#' + rk : '-') + row('YEDİĞİN', o.kills) + (md && this.bty ? row('KRAL AVI', this.bty.done ? '✔ +' + BTY_PAY + ' ❄️' : Math.floor(this.bty.v) + '/' + BTY[this.bty.k][1]) : '') + (this.bestStreak >= 2 ? row('EN İYİ SERİ', '🔥 x' + this.bestStreak) : '') + (md && this.town.fired ? row('KASABA', this.town.mine + ' bina') : '') +
      '</div><div class="ag-sub" style="margin:0;font-weight:800;color:#ffd23a"></div>';
    if (pod) card.querySelector('.pod-slot').replaceWith(this.podiumEl());
    if (md) { let pg = null; try { pg = meta.progress('ch_podium3'); } catch (e) { /* ignore */ } if (pg) card.querySelector('.ag-stats').insertAdjacentHTML('beforeend', row('KÜRSÜ ÖDÜLÜ', pg.claimed || pg.done ? '✔ Kara Delik açıldı' : 'Kara Delik ' + pg.value + '/' + pg.goal)); }
    const near = card.querySelector('.ag-near'); // the next target: one more match
    if (near) { const need = this.podium[2] ? Math.ceil(this.podium[2].m - this.endMass) + 1 : 0; near.textContent = this.matchRank === 1 ? 'Şampiyon! Tacını koru 👑' : this.matchRank <= 3 ? 'Kürsüdesin! Şimdi birinci ol' : 'İlk 3\'e ' + Math.max(1, need) + ' kütle kalmıştı!'; }
    const more = card.querySelector('.ag-more');
    more.addEventListener('click', () => { this.audio?.ui?.('click'); const open = card.querySelector('.ag-stats').classList.toggle('on'); card.classList.toggle('open', open); more.textContent = open ? 'Detaylar ▴' : 'Detaylar ▾'; });
    const kn = card.querySelector('.kn'); if (kn) kn.textContent = this.deadKiller || 'Kar Fırtınası';
    card.querySelector('.ag-sub').textContent = md ? (elim ? 'Süre dolmadan elendin.' : this.matchRank <= 10 ? 'Madalya bonusu: +' + this.matchBonus + ' ❄️' : "İlk 10'a girersen bonus kazanırsın.") : hook;
    const b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'ag-btn go'; b1.textContent = md ? 'YENİ MAÇ' : 'TEKRAR DOĞ';
    const b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'ag-btn'; b2.textContent = 'MENÜ';
    const room = this.mp && md; // online match over: the room stays together for the next round
    b1.addEventListener('click', () => {
      this.audio?.init?.(); this.audio?.ui?.('confirm');
      if (room) { if (this.mp === 'host') this.rm.again.add('host'); else this.net && this.net.send({ t: 'again' }); b1.textContent = '✔ HAZIR'; b1.disabled = true; return; }
      this.deaths = 0; this.bestStreak = 0; if (this.matchDone) this.retireMe(); this.respawnMe(); if (!this.mp) this.startMatch(); // (online the clock, town and map belong to the whole room)
    });
    b2.addEventListener('click', () => { if (this.holdLeave(b2)) return; this.audio?.ui?.('back'); this.exit(); });
    const lant = lanternLine();
    if (lant) card.append(lant);
    if (room) {
      b1.textContent = 'TEKRAR OYNA';
      const w = document.createElement('div'); w.className = 'ag-sub ag-next'; card.append(w);
      this.roomButtons(card);
    }
    card.append(b1, b2);
    el.appendChild(card);
    this.hud.root.appendChild(el);
    this.resultEl = el;
  }
  /** arena level bar of the result: fills from the pre-match XP to now, '+N XP' */
  xpBarHtml() {
    const g = Math.max(0, this.xpGain || 0), L = lvlOf(this.xp), lo = 60 * (L - 1) ** 2, hi = 60 * L ** 2;
    const at = (x) => Math.max(0, Math.min(1, (x - lo) / (hi - lo))), up = lvlOf(this.xp - g) < L, f0 = up ? 0 : at(this.xp - g), f1 = at(this.xp);
    setTimeout(() => { const i = this.resultEl && this.resultEl.querySelector('.ag-xp i'); if (i) i.style.width = (f1 * 100).toFixed(1) + '%'; }, 400);
    return `<div class="ag-xp${up ? ' up' : ''}"><span>${t('SEVİYE ' + L)}${up ? ' ▲' : ''}</span><div><i style="width:${(f0 * 100).toFixed(1)}%"></i></div><b>+${Math.floor(g)} XP</b></div>`;
  }
  /** MAÇ BİTTİ podium: the top 3 on 1-2-3 steps (centre = winner); a rank below 3 gets its own line */
  podiumEl() {
    const w = document.createElement('div'); w.className = 'ag-pod';
    const P = this.podium, H = [60, 44, 32], MED = ['🥇', '🥈', '🥉'];
    for (const i of [1, 0, 2]) {
      const p = P[i]; if (!p) continue;
      const c = document.createElement('div'); c.className = 'pc' + (p.me ? ' me' : '');
      const m = document.createElement('span'), n = document.createElement('b'), s = document.createElement('small'), bar = document.createElement('i');
      m.textContent = MED[i]; n.textContent = (p.h && !p.me ? '👤 ' : '') + p.n; s.textContent = fmtM(p.m); bar.style.height = H[i] + 'px'; bar.textContent = String(i + 1);
      c.append(m, n, s, bar); w.appendChild(c);
    }
    if (this.matchRank > 3 && this.matchRank < NOWN) { const r = document.createElement('div'); r.className = 'pme'; r.innerHTML = '<span>sıran</span><b></b>'; r.lastChild.textContent = '#' + this.matchRank; w.appendChild(r); }
    return w;
  }
  closeResult() { if (this.resultEl) { this.resultEl.remove(); this.resultEl = null; } }

  // ------------------------------------------------------------------ title / lobby screens
  clearScreen() { clearInterval(this._brT); this._brRender = null; if (this.screenEl) { this.screenEl.remove(); this.screenEl = null; } if (this.hud.btns && !this.ghost) this.hud.btns.style.display = ''; }

  /** wallet pills: the player's PATPAT snowflakes + crystals */
  wallet() {
    const w = document.createElement('div'); w.className = 'ag-wallet';
    let c = 0, g = 0;
    try { c = this.save ? this.save.coins | 0 : 0; g = this.save && this.save.crystals ? this.save.crystals() | 0 : 0; } catch { /* ignore */ }
    w.innerHTML = `<span class="ag-pill"><i>❄️</i>${c}</span><span class="ag-pill cr"><i>💎</i>${g}</span>`;
    return w;
  }
  /** card(title, back?) - back: a function makes a round '←' button in the corner (same look as the main menu's back/close) */
  card(title, back) {
    this.clearScreen();
    if (this.hud.btns) this.hud.btns.style.display = 'none'; // no BÖL/FIRLAT/HIZLAN over menus
    const el = document.createElement('div');
    el.className = 'ag-screen';
    const card = document.createElement('div');
    card.className = 'ag-card';
    const top = document.createElement('div'); top.className = 'ag-top';
    if (back) {
      const bb = document.createElement('button'); bb.type = 'button'; bb.className = 'ag-x'; bb.textContent = '←'; bb.setAttribute('aria-label', 'Geri');
      bb.addEventListener('click', () => { this.audio?.init?.(); this.audio?.ui?.('back'); back(); });
      top.appendChild(bb);
    }
    top.appendChild(this.wallet());
    card.appendChild(top);
    if (title) { const h = document.createElement('h2'); h.textContent = title; card.appendChild(h); }
    el.appendChild(card);
    this.hud.root.appendChild(el);
    this.screenEl = el;
    return card;
  }
  btn(parent, text, fn, cls) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ag-btn' + (cls ? ' ' + cls : ''); b.textContent = text;
    const kind = cls === 'go' ? 'confirm' : /GERİ|ÇIK|KAPAT|MENÜ/.test(text) ? 'back' : 'click';
    b.addEventListener('click', () => { this.audio?.init?.(); this.audio?.ui?.(kind); fn(); });
    parent.appendChild(b);
    return b;
  }
  nickInput(card) {
    const inp = document.createElement('input');
    inp.className = 'ag-inp ag-nick'; inp.maxLength = 12; inp.placeholder = t('Takma adın'); inp.value = this.nick; inp.autocomplete = 'off';
    inp.style.cssText = 'flex:1 1 auto;min-width:0;width:auto;max-width:220px';
    inp.addEventListener('input', () => { this.nick = inp.value.slice(0, 12); lsSet(NICK_KEY, this.nick); });
    if (!inp.value.trim()) { inp.value = generateNames(1, [])[0].slice(0, 12); this.nick = inp.value; lsSet(NICK_KEY, this.nick); }
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:6px;align-items:center;justify-content:center;width:100%;max-width:290px;margin:0 auto';
    const dice = document.createElement('button'); dice.type = 'button'; dice.className = 'ag-btn'; dice.textContent = '🎲'; dice.title = t('Rastgele isim'); dice.style.cssText = 'flex:0 0 auto;width:auto;min-width:48px;padding:6px 10px';
    dice.addEventListener('click', () => { this.audio?.init?.(); this.audio?.ui?.('click'); inp.value = generateNames(1, [])[0].slice(0, 12); this.nick = inp.value; lsSet(NICK_KEY, this.nick); });
    row.appendChild(inp); row.appendChild(dice); card.appendChild(row);
    return inp;
  }
  ensureNick() {
    if (!nickKey(this.nick) || /^\*+$/.test(nickKey(this.nick))) { // nothing left after cleaning (or all masked): a friend could never type it
      this.nick = 'Yeti' + ((Math.random() * 900 + 100) | 0); lsSet(NICK_KEY, this.nick);
      const i = this.screenEl?.querySelector('.ag-nick'); if (i) i.value = this.nick;
    }
    return this.nick.trim();
  }

  showTitle() {
    this._tok++;
    this.closedShown = false;
    if (this.pick && !this.mp && this.state === 'title') this.setMap(this.pick); // (back from a room on another map)
    const c = this.card('', () => this.exit());
    c.classList.add('ag-title'); this.screenEl.dataset.idle = '1';
    const logo = document.createElement('div'); logo.className = 'ag-logo'; logo.innerHTML = 'KARTOPU<br>ARENA'; c.appendChild(logo);
    const o = this.owners[this.me];
    const ball = document.createElement('div'); ball.className = 'ag-ball';
    let hex = '#' + ('000000' + ((o && o.col) || 0xff7a2f).toString(16)).slice(-6);
    try {
      const sid = this.save && this.save.selected ? this.save.selected('skin') : null;
      const sk = sid ? SKINS.find((k) => k.id === sid) : null;
      if (sk && sk.preview && sk.preview.a) { hex = sk.preview.b || sk.preview.a; ball.style.setProperty('--ba', sk.preview.a); }
    } catch { /* ignore */ }
    ball.style.setProperty('--bc', hex);  c.appendChild(ball);
    const s = document.createElement('div'); s.className = 'ag-sub'; s.textContent = this.best > 0 ? 'Büyü, yut, hayatta kal! Rekor kütle: ' + fmtM(this.best) + ' · Seviye ' + lvlOf(this.xp) : '4:00 içinde en büyük ol'; c.appendChild(s);   // (no dead 'best mass 0': the goal instead)
    if (this.pick) this.mapChips(c);
    this.btn(c, '▶ OYNA', () => { this.ensureNick(); this.playSolo(); }, 'go'); // offline vs bots: the one obvious action
    if (!NET_LOCAL) {
      this.btn(c, '⚡ OYUNCU ARA', () => this.onlineGate(() => this.quickPlay()), 'blue');
      this.btn(c, '👫 ARKADAŞLA OYNA', () => this.onlineGate(() => this.friendScreen()), 'blue');
      if (lsGet(NET_OK_KEY, '') === '1') this.ensurePresence();   // (the lobby takes seconds to connect: ready before the first tap, and a friend's call reaches this screen)
    }
  }

  /** the map choice: the title card previews the chosen map behind itself; locked maps say at which level they open */
  mapChips(card) {
    const row = document.createElement('div'); row.className = 'ag-maps';
    const today = mapOfDay(this.playerLv), open = unlockedMaps(this.playerLv);
    const name = document.createElement('div'); name.className = 'ag-sub ag-mapname';
    const upd = () => {
      const m = mapById(this.pick);
      name.textContent = m.name;
      if (m.id === today) { const tag = document.createElement('em'); tag.textContent = 'GÜNÜN HARİTASI'; name.appendChild(tag); }
      for (const b of row.children) { b.classList.toggle('on', b.dataset.map === this.pick); b.setAttribute('aria-pressed', b.dataset.map === this.pick); }
    };
    for (const m of MAPS) {
      const ok = open.includes(m), b = document.createElement('button'); b.type = 'button'; b.className = 'ag-map m-' + m.id + (ok ? '' : ' locked'); b.dataset.map = m.id;
      b.setAttribute('aria-label', t(m.name)); b.innerHTML = '<i></i>';
      if (!ok) { // a locked map shows what is waiting: its name over its own colours, and the level
        for (const [tag, txt] of [['small', t(m.name)], ['small', '🔒 Sv ' + m.unlock]]) { const e = document.createElement(tag); e.textContent = txt; b.appendChild(e); }
      }
      b.addEventListener('click', () => {
        this.audio?.init?.(); this.audio?.ui?.('click');
        if (!ok) { this.toast(t(m.name) + ' · Sv ' + m.unlock); return; }
        this.pick = m.id; upd();
        if (this.state === 'title' && !this.mp) this.setMap(m.id);
      });
      row.appendChild(b);
    }
    card.append(row, name);
    upd();
  }

  /** every way into the online lobby passes here: ?net=local blocks it, the first use shows a short notice once */
  onlineGate(next) {
    if (NET_LOCAL || this.disposed) return;
    if (lsGet(NET_OK_KEY, '') === '1') { next(); return; }
    const c = this.card('ÇEVRİMİÇİ OYUN', () => this.showTitle());
    const s = document.createElement('div'); s.className = 'ag-sub'; s.textContent = 'Çevrimiçi odalarda başka oyuncularla karşılaşırsın. İsimler filtrelenir, sohbet yalnızca hazır cümlelerle yapılır.'; c.appendChild(s);
    const ip = document.createElement('div'); ip.className = 'ag-sub'; ip.textContent = 'Bağlantı doğrudan kurulur; diğer oyuncular IP adresini görebilir.'; c.appendChild(ip);
    this.btn(c, 'ANLADIM', () => { lsSet(NET_OK_KEY, '1'); next(); }, 'go');
  }

  onlineScreen() {
    if (NET_LOCAL) { this.showTitle(); return; } // ?net=local: no online screen is ever reachable
    this._tok++;
    this.closedShown = false;
    const c = this.card('ÇEVRİMİÇİ', () => this.showTitle());
    this.nickInput(c);
    this.btn(c, '⚡ HIZLI OYNA', () => this.quickPlay(), 'go');
    const g = document.createElement('div'); g.className = 'ag-grid'; c.appendChild(g);
    this.btn(g, '🌐 AÇIK ODALAR', () => this.openBrowser(), 'blue');
    this.btn(g, '👥 ODA KUR', () => this.hostScreen(), 'blue');
    this.btn(c, '🔑 KODLA KATIL', () => this.joinScreen(), 'blue');
  }

  statusEl(card) { const s = document.createElement('div'); s.className = 'ag-status'; card.appendChild(s); return s; }

  // ---- helpers
  closeNet() { if (this.net) { try { this.net.close(); } catch { /* ignore */ } this.net = null; } }
  stopPresence() { if (this.presence) { try { this.presence.stop(); } catch { /* ignore */ } this.presence = null; } }
  /** back to the (bot demo) title world after an online session */
  resetToMenu() {
    this.closeNet();
    this.rj = 0; this.roster = null; this.rm = null; this.matchDone = false; this.bty = null;
    this.mp = null; this.me = 0; this.state = 'title';
    this.closeResult();
    this.initWorld();
    this.hud.root.classList.add('ag-menu');
  }
  async ensurePresence() {
    if (this.disposed || NET_LOCAL) return null; // ?net=local: never touch the public lobby
    if (!this.presence || this.presence.dead) {
      const { Presence } = await import('./lobby.js');
      if (this.disposed) return null;
      this.presence = new Presence(() => this.onPresence());
      this.presence.onCall = (r, peer) => this.onCall(r, peer);
    }
    const p = this.presence;
    p.start();
    return p;
  }
  onPresence() { if (this._brRender) this._brRender(); this.mergeRooms(); }

  /** two players searched at the same moment and each opened a room: the one still alone moves over (more people win, else the smaller code) */
  mergeRooms() {
    const n = this.net, p = this.presence;
    if (!n || !p || !n.quickT || n.role !== 'host' || n.dead || n.clients.size || performance.now() - n.quickT > MERGE_MS) return;
    const r = p.list(VERSION).find((x) => x.code !== n.code && x.n < x.max && !this.badRooms.has(x.code) && (x.n > 1 || x.code < n.code));
    if (!r) return;
    p.retract(n.code);
    this.resetToMenu();
    this.doJoin(r.code, () => { this.badRooms.add(r.code); this.badPeers.add(r.peer); this.quickPlay(); });
  }

  // ---- friends: both type the other's nickname and meet in the same private room; friends who only have the Arena open get a call
  friendScreen(msg) {
    if (NET_LOCAL) { this.showTitle(); return; }
    this._tok++; this.closedShown = false;
    this.ensurePresence();
    const c = this.card('ARKADAŞLA OYNA', () => this.showTitle()), label = (txt) => { const s = document.createElement('div'); s.className = 'ag-sub'; s.textContent = txt; c.appendChild(s); };
    let known = []; try { known = JSON.parse(lsGet(FRIENDS_KEY, '[]')).map((x) => cleanName(x, '')).filter(Boolean).slice(0, 4); } catch { /* ignore */ }
    this.screenEl.dataset.idle = '1';
    label('Senin adın'); this.nickInput(c);
    label('Arkadaşının adı (birden çoksa virgülle)');
    const inp = document.createElement('input'); inp.className = 'ag-inp'; inp.maxLength = 60; inp.placeholder = t('Arkadaşının adı'); inp.autocomplete = 'off'; inp.value = known[0] || ''; c.appendChild(inp);
    if (known.length > 1) {
      const row = document.createElement('div'); row.className = 'ag-friends'; c.appendChild(row);
      for (const f of known) this.btn(row, f, () => { const v = inp.value.trim(); inp.value = v && !v.split(/[,;]/).some((x) => nickKey(x) === nickKey(f)) ? v + ', ' + f : v || f; }, 'blue');
    }
    const st = this.statusEl(c); st.textContent = msg || 'Arkadaşın da Arena\'yı açıp senin adını yazsın: aynı odada buluşursunuz.';
    const go = () => {
      const typed = inp.value.split(/[,;]/).map((x) => cleanName(x, '')).filter((x) => nickKey(x));
      if (!typed.length) { st.textContent = 'Arkadaşının adını yaz.'; inp.focus(); return; }
      const mine = nickKey(this.ensureNick()), names = [...new Map(typed.map((x) => [nickKey(x), x])).values()].filter((x) => nickKey(x) !== mine).slice(0, 4);
      if (!names.length) { st.textContent = 'Bu senin adın. Arkadaşının adını yaz.'; return; }
      lsSet(FRIENDS_KEY, JSON.stringify([...names, ...known.filter((x) => !names.some((y) => nickKey(y) === nickKey(x)))].slice(0, 4)));
      this.retry = 0; this.playWith(names);
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    this.btn(c, '👫 BİRLİKTE OYNA', go, 'go');
    const g = document.createElement('div'); g.className = 'ag-grid'; c.appendChild(g);
    this.btn(g, '🔑 KODLA KATIL', () => this.joinScreen(), 'blue');
    this.btn(g, '🌐 AÇIK ODALAR', () => this.openBrowser(), 'blue');
    const n = document.createElement('div'); n.className = 'ag-status'; n.textContent = 'Adlarınızı bilen başkaları da bu odaya girebilir.'; c.appendChild(n);
  }

  async playWith(friends) {
    const tok = ++this._tok, keys = friends.map(nickKey), back = () => this.friendScreen(), c = this.card('ARKADAŞLA OYNA');
    this.seek = { keys, friends, tok };
    const st = this.statusEl(c); st.textContent = friends.join(', ') + ' aranıyor...';
    this.btn(c, 'İPTAL', () => { this._tok++; back(); });
    const p = await this.ensurePresence(), t0 = performance.now();
    while (p && !p.failed && performance.now() - t0 < 2500) {      // already in an open room of their own? go there
      if (tok !== this._tok || this.disposed) return;
      const r = p.list(VERSION).find((x) => keys.includes(nickKey(x.host)) && x.n < x.max);
      if (r) { this.doJoin(r.code, back, back, friends); return; }
      await new Promise((res) => setTimeout(res, 250));
    }
    if (tok === this._tok && !this.disposed) this.createRoom(false, friends);
  }

  /** a friend calls this nickname: a card on a resting menu; a host still waiting for that friend just moves over */
  onCall(r, peer) {
    if (this.disposed || r.v !== VERSION || !this.nick || r.to !== nickTag(this.nick) || this.callMute.has(nickKey(r.from)) || this.callMute.has(peer)) return;
    const from = nickKey(r.from), code = maskCode(r.code, this.nick, r.from, -1), n = this.net;
    if (n) { // two friend rooms (more than two friends): the alone host with the larger code joins the other
      if (n.role === 'host' && n.wants?.includes(from) && !n.clients.size && !n.dead && code !== n.code && (r.n > 1 || code < n.code)) { const w = n.friends; this.resetToMenu(); this.doJoin(code, () => this.friendScreen(), undefined, w); }
      return;
    }
    if (this.state !== 'title' || document.activeElement?.tagName === 'INPUT') return;
    if (this.seek && this.seek.tok === this._tok) {      // looking for a friend myself: when it is this one, go straight in (a card would stop the search)
      if (this.seek.keys.includes(from)) this.doJoin(code, () => this.friendScreen(), undefined, this.seek.friends);
      return;
    }
    if (!this.screenEl?.dataset.idle || performance.now() < this.callQuiet) return;      // (only over a resting menu: while a room is being opened or joined a card would cancel it)
    this._tok++;
    const no = () => { this.callMute.add(from); if (peer) this.callMute.add(peer); this.callQuiet = performance.now() + 30000; this.showTitle(); }, c = this.card('ARKADAŞIN ÇAĞIRIYOR', no);
    const b = document.createElement('div'); b.className = 'ag-caller'; b.textContent = '👫 ' + r.from; c.appendChild(b);
    this.audio?.ui?.('confirm');
    this.btn(c, 'KATIL', () => this.doJoin(code, () => this.showTitle()), 'go');
    this.btn(c, 'ŞİMDİ DEĞİL', no);
  }

  // ---- host: public (default) or private room, starts playing immediately
  hostScreen() {
    if (NET_LOCAL) { this.showTitle(); return; } // ?net=local: no online screen is ever reachable
    const c = this.card('ODA KUR', () => this.onlineScreen());
    const s = document.createElement('div'); s.className = 'ag-sub'; s.textContent = 'Oda hemen açılır, oyun başlar. Herkes istediği an katılabilir (en fazla ' + MAX_HUMANS + ' kişi), boşlukları botlar doldurur.'; c.appendChild(s);
    this.nickInput(c);
    if (this.pick) this.mapChips(c);
    const tg = this.btn(c, '', () => { this.privRoom = !this.privRoom; upd(); }, 'blue');
    const note = document.createElement('div'); note.className = 'ag-sub'; c.appendChild(note);
    const upd = () => {
      tg.textContent = this.privRoom ? '🔒 Özel oda: AÇIK' : '🌐 Özel oda: KAPALI';
      note.textContent = this.privRoom ? 'Sadece kodu bilenler katılır, listede görünmez.' : 'Oda herkese açık: Açık Odalar listesinde görünür.';
    };
    upd();
    this.btn(c, 'KUR VE OYNA', () => this.createRoom(!this.privRoom), 'go');
  }

  /** friends: a private room two sides can work out from the two nicknames; when it already exists, the friend is there: join */
  async createRoom(pub, friends) {
    if (NET_LOCAL) return;
    const nick = this.ensureNick(), fixed = friends ? pairCode(nick, friends[0]) : null;
    const tok = ++this._tok;
    const c = this.card('ODA KURULUYOR');
    const st = this.statusEl(c); st.textContent = 'Oda açılıyor...';
    this.btn(c, 'İPTAL', () => { this._tok++; this.closeNet(); this.showTitle(); });
    try {
      const { ArenaNet } = await import('./net.js');
      if (this.disposed || tok !== this._tok) return;
      this.net = new ArenaNet(this.hostHandlers());
      const code = await this.net.host(nick, fixed);
      if (this.disposed || tok !== this._tok) { this.closeNet(); return; }
      this.net.pub = !!pub; this.net.friend = !!friends; this.net.wants = friends ? friends.map(nickKey) : null; this.net.friends = friends;
      if (this.pick) this.setMap(this.pick);
      this.hostStart();
      if (pub) { if (pub === 'quick') this.net.quickT = performance.now(); this.announceRoom(); } else if (friends) this.callFriend(friends); else this.stopPresence();
      this.toast(friends ? friends.join(', ') + ' bekleniyor · o gelene kadar botlarla ısın' : pub === 'quick' ? 'Oyuncu bekleniyor · gelince aynı maçta olacaksınız' : pub ? '🌐 Herkese açık oda kuruldu · ' + code : '🔒 Özel oda · kod: ' + code);
    } catch (e) {
      this.closeNet();
      if (tok !== this._tok) return;
      if (fixed && e && e.type === 'unavailable-id') { this.doJoin(fixed, () => { if (this.retry++ < 2) this.playWith(friends); else this.friendScreen('Oda şu an açılamadı, birkaç saniye sonra tekrar dene.'); }, undefined, friends); return; }
      const c2 = this.card('ODA KURULAMADI');
      const s2 = this.statusEl(c2); s2.textContent = 'İnternet bağlantını kontrol et ve tekrar dene.';
      this.btn(c2, 'GERİ', () => this.showTitle());
    }
  }

  /** ring the friends who are not in the room yet; a friend who joined rings too, or somebody only he named would wait alone */
  async callFriend(friends) {
    const p = await this.ensurePresence(), n = this.net;
    if (!p || !n) return;
    p.call(() => {
      if (this.net !== n || n.dead) return null;
      if (!this.mp) return [];
      const host = n.role === 'host', here = new Set((host ? [n, ...n.clients.values()] : this.owners.filter((o) => !o.bot)).map((q) => nickKey(host ? q.nick : q.name)));
      const missing = friends.filter((f) => !here.has(nickKey(f)));
      if (!missing.length) { setTimeout(() => this.stopPresence(), 0); return null; }      // they are here
      return missing.map((f) => ({ to: nickTag(f), from: n.nick, code: maskCode(n.code, f, n.nick), v: VERSION, n: here.size }));
    });
  }

  async announceRoom() {
    const p = await this.ensurePresence();
    if (!p || !this.net || this.net.role !== 'host') return;
    p.announce(() => {
      const n = this.net;
      if (!n || n.dead) return null;
      return { code: n.code, name: n.nick + ' odası', host: n.nick, n: n.clients.size + 1, max: MAX_HUMANS, map: this.mapId, v: VERSION };
    });
  }

  // ---- public room browser
  async openBrowser() {
    if (NET_LOCAL) { this.showTitle(); return; } // ?net=local: no online screen is ever reachable
    this._tok++;
    this.closedShown = false;
    const c = this.card('AÇIK ODALAR', () => this.onlineScreen());
    const st = this.statusEl(c);
    const list = document.createElement('div');
    list.className = 'ag-list';
    c.appendChild(list);
    this.btn(c, '⚡ HIZLI OYNA', () => this.quickPlay(), 'go');
    this.btn(c, '🔑 KODLA KATIL', () => this.joinScreen(), 'blue');
    this.btn(c, '👥 ODA KUR', () => this.hostScreen(), 'blue');
    let spin = 0;
    const render = () => {
      if (!list.isConnected) return;
      const p = this.presence;
      const rooms = p ? p.list(VERSION) : [];
      spin++;
      const on = p && p.ok && p.online > 1 ? '🟢 ' + p.online + ' çevrimiçi · ' : '';
      if (p && p.failed) st.textContent = 'Oda listesine ulaşılamadı. Kodla katılabilir veya oda kurabilirsin.';
      else st.textContent = on + (['◐', '◓', '◑', '◒'][spin % 4]) + ' ' + (p && p.ok ? 'Odalar aranıyor...' : 'Bağlanılıyor...');
      list.textContent = '';
      if (!rooms.length) {
        const d = document.createElement('div'); d.className = 'ag-empty';
        d.innerHTML = '<div style="font-size:34px;line-height:1">🏔️</div><b>Şu an açık oda yok</b><span>HIZLI OYNA ile hemen oda kur — botlar dolduracak, arkadaşların kodla katılabilir.</span>';
        d.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 10px;margin:4px 0 8px;border-radius:14px;background:rgba(10,30,70,.35);color:#eaf6ff;text-align:center;font-size:13px';
        list.appendChild(d);
        return;
      }
      const now = Date.now();
      rooms.sort((a, b) => (a.n >= a.max) - (b.n >= b.max) || b.n - a.n);
      const hd = document.createElement('div'); hd.style.cssText = 'display:flex;justify-content:space-between;font-size:11px;letter-spacing:.08em;color:#cfe6ff;padding:0 6px 4px'; hd.innerHTML = '<span>ODA</span><span>OYUNCU</span>'; list.appendChild(hd);
      for (const r of rooms) {
        const full = r.n >= r.max;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'ag-btn blue room';
        b.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:8px 12px;margin:0 0 6px;opacity:' + (full ? '.55' : '1');
        const nm = document.createElement('span'); nm.style.cssText = 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px'; nm.textContent = (full ? '⛔ ' : '🟢 ') + r.name + ' · ' + t(mapById(r.map).name);
        const bar = document.createElement('span'); bar.style.cssText = 'flex:none;width:54px;height:7px;border-radius:4px;background:rgba(255,255,255,.25);overflow:hidden';
        const fill = document.createElement('i'); fill.style.cssText = 'display:block;height:100%;width:' + Math.round(100 * Math.min(1, r.n / r.max)) + '%;background:' + (full ? '#ff6b6b' : '#7dff9a'); bar.appendChild(fill);
        const cnt = document.createElement('span'); cnt.style.cssText = 'flex:none;font-size:13px;min-width:40px;text-align:right'; cnt.textContent = r.n + '/' + r.max;
        const go = document.createElement('span'); go.style.cssText = 'flex:none;font-size:12px;padding:3px 9px;border-radius:9px;background:' + (full ? '#5a6b8c' : '#ff7a2f'); go.textContent = full ? 'DOLU' : 'KATIL';
        b.append(nm, bar, cnt, go);
        b.title = t(Math.max(0, Math.round((now - r.ts) / 1000)) + ' sn önce görüldü');
        b.addEventListener('click', () => { this.audio?.init?.(); this.audio?.ui?.('click'); if (full) { this.toast('Oda dolu'); return; } this.doJoin(r.code, () => this.openBrowser(), () => this.openBrowser()); });
        list.appendChild(b);
      }
    };
    this._brRender = render;
    this._brT = setInterval(render, 1000);
    render();
    await this.ensurePresence();
    render();
  }

  // ---- quick play: a random open public room (a fake listing cannot put itself first), else create one
  async quickPlay(fails = 0) {
    if (NET_LOCAL) { this.showTitle(); return; } // ?net=local: no online screen is ever reachable
    this.ensureNick();
    const tok = ++this._tok;
    this.closedShown = false;
    const c = this.card('OYUNCU ARANIYOR');
    const st = this.statusEl(c); st.textContent = 'Oyuncu aranıyor...';
    this.btn(c, '🤖 BOTLARLA BAŞLA', () => { this._tok++; this.playSolo(); }, 'blue');
    this.btn(c, 'İPTAL', () => { this._tok++; this.showTitle(); });
    const p = await this.ensurePresence();
    if (!p || tok !== this._tok) return;
    const today = mapOfDay(this.playerLv), t0 = performance.now(); let okT = 0;
    const step = () => {
      if (tok !== this._tok || this.disposed) return;
      const now = performance.now(), open = fails < 2 ? p.list(VERSION).filter((r) => r.n < r.max && !this.badRooms.has(r.code) && !this.badPeers.has(r.peer)) : [];
      if (open.length) { const r = open[(Math.random() * open.length) | 0]; st.textContent = r.name + ' odasına giriliyor...'; this.doJoin(r.code, () => { this.badRooms.add(r.code); this.badPeers.add(r.peer); this.quickPlay(fails + 1); }); return; }
      if (p.ok && !okT) okT = now;
      if (fails >= 2 || p.failed || (okT && now - okT > SEARCH_MS) || now - t0 > SEARCH_MS * 1.6) { st.textContent = 'Açık oda yok, yenisi kuruluyor...'; if (this.pick) this.pick = today; this.createRoom('quick'); return; }
      st.textContent = p.online > 1 ? 'Oyuncu aranıyor... 🟢 ' + p.online + ' çevrimiçi' : 'Oyuncu aranıyor...';
      setTimeout(step, 300);
    };
    step();
  }

  // ---- join a room by code (from the browser list, quick play or the code screen)
  async doJoin(code, back, cancel = () => this.showTitle(), friends = null) {
    if (NET_LOCAL) return;
    const nick = this.ensureNick();
    const tok = ++this._tok;
    this.closedShown = false;
    this.closeNet();
    const c = this.card('BAĞLANILIYOR');
    const st = this.statusEl(c); st.textContent = 'Odaya bağlanılıyor...';
    this.btn(c, 'İPTAL', () => { this._tok++; this.closeNet(); cancel(); });
    try {
      const { ArenaNet } = await import('./net.js');
      if (this.disposed || tok !== this._tok) return;
      // (a room whose host was lost lives on under the next code, so an old invite still finds it)
      for (const c2 of [code, nextCode(code)]) {
        this.net = new ArenaNet(this.clientHandlers(c2, back));
        try { await this.net.join(c2, nick, this.mySkin(), this.myTrail()); break; } catch (e) {
          if (c2 !== code || !e || e.type !== 'peer-unavailable' || tok !== this._tok) throw e;
          this.closeNet();
        }
      }
      if (this.disposed || tok !== this._tok) { this.closeNet(); return; }
      if (friends) this.callFriend(friends); else this.stopPresence(); // players leave the discovery mesh once they are in a room
      st.textContent = 'Katıldın, oyun yükleniyor...';
    } catch (e) {
      this.closeNet();
      if (this.disposed || tok !== this._tok) return;
      this.toast(e && e.type === 'peer-unavailable' ? 'Bu oda bulunamadı, kod yanlış ya da oda kapanmış olabilir' : netSays(e && e.type), 4000);
      back();
    }
  }

  renderLobby(list, code) {
    if (this.state === 'play') return;
    const c = this.card('ODADASIN: ' + code);
    c.querySelector('h2').classList.add('code');
    const s = document.createElement('div'); s.className = 'ag-sub'; s.textContent = 'Oyun yükleniyor...'; c.appendChild(s);
    const ul = document.createElement('div'); ul.className = 'ag-plist';
    list.forEach((n, i) => { const d = document.createElement('div'); d.textContent = (i === 0 ? '👑 ' : '⛄ ') + n; ul.appendChild(d); });
    c.appendChild(ul);
    this.btn(c, '👥 Arkadaşını davet et', () => this.invite(code));
    this.btn(c, 'ÇIK', () => { this._tok++; this.closeNet(); this.openBrowser(); });
  }

  /** share the room code + link (navigator.share, else clipboard) */
  async invite(code) {
    const url = arenaInviteUrl(code);
    const text = 'PATPAT Arena odama gel! Oda kodu: ' + code;
    try {
      if (navigator.share) { await navigator.share({ title: 'PATPAT Arena', text, url }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); this.toast('Davet kopyalandı!'); } catch (e) { this.toast('Kod: ' + code); }
  }

  joinScreen() {
    if (NET_LOCAL) { this.showTitle(); return; } // ?net=local: no online screen is ever reachable
    const c = this.card('KODLA KATIL', () => this.onlineScreen());
    const inp = document.createElement('input');
    inp.className = 'ag-inp code'; inp.maxLength = 5; inp.placeholder = 'KOD'; inp.autocomplete = 'off'; inp.autocapitalize = 'characters';
    c.appendChild(inp);
    this.nickInput(c);
    const st = this.statusEl(c);
    this.btn(c, 'KATIL', () => {
      const code = inp.value.trim().toUpperCase();
      if (code.length !== 5) { st.textContent = '5 haneli kodu gir.'; return; }
      this.doJoin(code, () => this.joinScreen(), () => this.joinScreen());
    }, 'go');
  }

  hostHandlers() {
    return { onData: (id, msg) => this.onHostData(id, msg), onGone: (id, left) => (left ? this.dropHuman(id) : this.holdHuman(id)), onLate: (id, rec) => this.lateJoin(id, rec), onClosed: () => { /* host side: nothing */ } };
  }
  clientHandlers(code, back) {
    return { onLobby: (list) => { if (this.state !== 'play') this.renderLobby(list, code, false); }, onStart: (m) => this.clientStart(m), onData: (id, msg) => this.onClientData(msg), onClosed: (why) => this.onRoomClosed(why, back) };
  }

  onRoomClosed(why, back) {
    if (this.disposed || this.rj) return;
    if (this.mp === 'client' && this.net?.started) { if (why === 'full' || why === 'ver') this.hostGone(why); else this.rejoin(why); return; }
    if (this.closedShown) return;
    this.closedShown = true;
    this._tok++;
    const msg = why === 'full' ? 'Oda dolu' : why === 'ver' ? 'Sürüm uyumsuz — oyunu güncelle' : why === 'lost' ? 'Bağlantı zaman aşımı' : 'Oda kapandı';
    this.resetToMenu();
    this.toast(msg); (back || (() => this.openBrowser()))();
  }

  /** the link to the room is lost (or, as host, this device slept): the same room again, else everybody meets under the next code,
   *  where the first in the roster opens it from the last snapshot and the others join. why: 'closed' = the host left on purpose */
  async rejoin(why) {
    const old = this.net;
    if (this.rj || this.disposed || !old || !old.code) return;
    const tok = ++this._tok, code = old.code, hosted = this.mp === 'host', ro = this.roster;
    let rank = 1;
    for (let k = 0; !hosted && ro && k < ro.length; k += 2) if (ro[k] === this.me) rank = k / 2;
    this.rj = tok; this.mp = 'client';
    this.setPaused(false); old.close(true); this.net = null; this.stopPresence(); this.inp.mag = 0; this.stickId = null; this.hud.stick.style.display = 'none'; this.closeResult(); this.clearBanner();
    const c = this.card('BAĞLANTI KOPTU');
    this.statusEl(c).textContent = why === 'closed' ? 'Oda sahibi ayrıldı, birlikte devam ediliyor...' : 'Yeniden bağlanılıyor...';
    this.btn(c, 'MENÜ', () => { this._tok++; this.resetToMenu(); this.showTitle(); });
    const { ArenaNet } = await import('./net.js');
    const live = () => this.rj === tok && this._tok === tok && !this.disposed;
    const nap = (ms) => new Promise((r) => setTimeout(r, ms));
    let last = '';
    const open = async (to, asHost, ms) => {
      if (!live()) return false;
      let refused = '';
      const n = this.net = new ArenaNet(asHost ? this.hostHandlers() : Object.assign(this.clientHandlers(to), { onClosed: (w) => { if (this.net === n && !this.rj) this.onRoomClosed(w); else refused = w; } }));
      try {
        if (asHost) { await n.host(this.nick, to, ms); if (live()) { this.becomeHost(); return true; } } else {
          await n.join(to, this.nick, this.mySkin(), this.myTrail(), ms);
          for (let w = 0; w < ms && !n.started && !refused && live(); w += 100) await nap(100);
          if (n.started) return true;
          last = refused;
        }
      } catch (e) { last = (e && e.type) || ''; }
      n.close(true); if (this.net === n) this.net = null;
      return false;
    };
    while (document.hidden && live()) await nap(500);
    if (!hosted && why !== 'closed' && await open(code, false, 3500)) return;
    const next = nextCode(code), t0 = performance.now();
    while (live() && performance.now() - t0 < REJOIN_MS) {
      if (performance.now() - t0 >= rank * TURN_MS) { if (await open(next, true, 5000)) return; if (last === 'unavailable-id' && await open(next, false, 4000)) return; }
      else if (await open(next, false, 3500)) return;
      await nap(700);
    }
    if (!live()) return;
    this.rj = 0;
    this.hostGone(last, code);
  }

  /** everybody who was in the room finds this one; the world goes on from what the last snapshot showed */
  becomeHost() {
    const n = this.net, ro = this.roster;
    this.rj = 0; this.closedShown = false; this.mp = 'host'; n.started = true; n.pub = this.roomPub; n.friend = this.roomFr;
    this.clearScreen();
    if (this.matchDone) { this.hostStart(); if (n.pub) this.announceRoom(); return; }   // lost under the podium: it is paid out, open the next round
    this.takeWorld();
    const mine = this.owners[this.me];
    mine.human = 'host'; mine.key = rkHash(n.rk);
    for (let k = 0; ro && k + 1 < ro.length; k += 2) { const o = this.owners[ro[k]]; if (o && o !== mine) { o.hold = this.time + HOLD_S; o.key = ro[k + 1]; o.away = false; o.shield = Math.max(o.shield, 8); } }
    mine.shield = Math.max(mine.shield, 5); // (the handover must not get anybody eaten)
    this.state = mine.alive ? 'play' : 'dead';
    this.deadT = mine.alive ? 0 : 0.3;
    if (this.hud.btns) this.hud.btns.style.display = '';
    this.netT = 0; this._sent = null;
    this.hostClock();
    if (n.pub) this.announceRoom();
    this.toast('Oda artık sende, maç sürüyor', BANNER_MS, P_EVENT);
  }

  /** a client's picture of the world becomes a world this device can simulate (everybody but me is a bot) */
  takeWorld() {
    this.match = null; this.matchDone = false; this.rival = -1; this.fdn = 0; this.fd.fill(0);
    this.boss.id = -1; this.boss.next = 280; this.duel.on = false; this.av.st = 0; this.av.next = 150; this.wo.st = 0; this.wo.next = 240; this.dirCalm = 25;
    this.zn.st = 0; this.zn.r = R; this.zn.next = 150; this.rain.st = 0; this.rain.next = 150; this.storm.on = false; this.storm.next = 40;
    this.popTarget = this.map.pop || this.popCenter(); this.popT = 8;
    for (const f of this.forts) f.cand = -1;
    for (let i = 0; i < NVIR; i++) if (!this.von[i]) this.vt[i] = 4 + Math.random() * 8;
    for (let i = 0; i < NPUP; i++) if (!this.pon[i]) this.pt[i] = 4 + Math.random() * 8;
    for (const c of this.cells) { c.killer = -1; c.vx = c.vz = c.mvx = c.mvz = 0; c.pop = c.bt = c.rampT = 0; c.merge = 0; c.tx = c.x; c.tz = c.z; c.px0 = c.lsx = c.x; c.pz0 = c.lsz = c.z; }
    this.accumulate();
    for (const o of this.owners) { o.bot = o.id !== this.me; o.human = null; o.hold = 0; o.boss = false; o.hideT = 0; o.away = false; o.pers = o.bot ? 1 + ((Math.random() * 5) | 0) : 0; o.respawnT = o.alive ? 0 : 3 + Math.random() * 3; o.wasAlive = o.alive; o.killer = -1; o.aiT = 0; if (o.shield > 100) o.shield = 0; }   // (> 100: frozen under a podium)
  }

  /** a hidden tab or a switched-away app gets no animation frames: a worker's timer keeps a hosted room running (nothing is drawn) */
  hostClock() {
    if (this.worker || typeof Worker === 'undefined' || typeof Blob === 'undefined') return;
    this.workerUrl = URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 50)'], { type: 'text/javascript' }));
    this.worker = new Worker(this.workerUrl);
    this.worker.onmessage = () => {
      if (!document.hidden || this.mp !== 'host') return;
      this.bg = true; this.inp.mag = 0; this.update(0.05); this.bg = false;
    };
  }

  /** the room could not be reached again: carry on alone, or try once more */
  hostGone(why, code = this.net?.code) {
    this.closeNet(); this.stopPresence(); this.closeResult();
    this.deadT = 1e9; this.inp.mag = 0; this.stickId = null; this.hud.stick.style.display = 'none';
    const c = this.card('BAĞLANTI KOPTU');
    const s = document.createElement('div'); s.className = 'ag-sub'; s.textContent = why === 'full' ? 'Oda dolu' : why === 'ver' ? 'Sürüm uyumsuz — oyunu güncelle' : why === 'ice' || why === 'signal' ? netSays(why) : 'Odaya yeniden bağlanılamadı.'; c.appendChild(s);
    if (code && why !== 'ver') this.btn(c, 'TEKRAR KATIL', () => { this.mp = null; this.doJoin(code, () => { this.resetToMenu(); this.showTitle(); }); }, 'go');
    this.btn(c, '🤖 BOTLARLA DEVAM', () => this.continueSolo(), 'go');
    this.btn(c, 'MENÜ', () => { this.resetToMenu(); this.showTitle(); });
  }
  continueSolo() {
    this.clearScreen();
    this.closedShown = false; this.mp = null; this.net = null; this.rm = null; this.bty = null;
    this.takeWorld();
    const me = this.owners[this.me];
    this.state = me.alive ? 'play' : 'dead';
    this.deadT = me.alive ? 0 : 0.3; this.deaths = 2; // no ghost phase for a late death: straight to the result card
    this.hud.root.classList.remove('ag-menu');
    if (this.hud.btns) this.hud.btns.style.display = '';
    this.pushFeed('Botlarla devam ediyorsun');
  }

  /** short rising text at a world position (DOM, auto-removed) */
  floatTxt(t, x, z, col) {
    try {
      const num = /^\+(\d+)$/.exec(t), last = this._plus;
      if (num && last && last.isConnected && this.time - this._plusT < 0.3) { last._n += +num[1]; last.textContent = last.textContent.replace(/^\+\d+/, '+' + last._n); return last; }   // one +N for a burst
      const v = this._pv3; v.set(x, 0.5, z).project(this._camera);
      if (v.z > 1) return;
      const el = document.createElement('div');
      el.textContent = t;
      el.style.cssText = 'position:absolute;left:0;top:0;font-weight:900;font-size:17px;pointer-events:none;color:' + col + ';text-shadow:0 2px 0 #0a2a4a,1px 1px 0 #0a2a4a,-1px 1px 0 #0a2a4a';
      const px = (v.x * 0.5 + 0.5) * this.sz.x - 12, py = (-v.y * 0.5 + 0.5) * this.sz.y - 24;
      this.hud.root.appendChild(el);
      if (num) { el._n = +num[1]; this._plus = el; this._plusT = this.time; }
      const an = el.animate([{ transform: 'translate(' + px + 'px,' + py + 'px)', opacity: 1 }, { transform: 'translate(' + px + 'px,' + (py - 46) + 'px)', opacity: 0 }], { duration: 850, easing: 'ease-out' });
      an.onfinish = () => el.remove();
      setTimeout(() => el.remove(), 1200);
      return el;
    } catch (e) { /* cosmetic */ }
    return null;
  }
  /** one banner at a time; a more urgent message takes the slot, the rest wait (and are dropped when stale) */
  toast(text, ms, pri = P_MINOR, sub = '') {
    if (pri < P_EVENT && this.state === 'play') { if (this.time - (this.minorT ?? -9) < MINOR_GAP) return; this.minorT = this.time; }   // small news: one per MINOR_GAP, the rest is dropped
    const m = { text, sub, pri, s: (ms && ms < 1200 ? ms : BANNER_MS) / 1000, born: this.time, until: 0 };
    if (!this.cur || pri > this.cur.pri || (pri === this.cur.pri && m.s < 1.2)) { this.showBanner(m); return; }
    const q = this.bq;
    let i = q.length; while (i > 0 && q[i - 1].pri < pri) i--;
    q.splice(i, 0, m); if (q.length > 3) q.pop();
  }
  showBanner(m) {
    const el = this.hud.toast;
    this.cur = m;
    if (!m) { el.classList.remove('on'); return; }
    m.until = this.time + m.s;
    el.firstChild.textContent = m.text; el.lastChild.textContent = m.sub;
    el.className = 'ag-banner on p' + m.pri;
  }
  bannerTick() {
    if (!this.cur || this.time < this.cur.until) return;
    let m = this.bq.shift();
    while (m && this.time - m.born > 4) m = this.bq.shift();
    this.showBanner(m || null);
  }
  clearBanner() { this.bq.length = 0; this.showBanner(null); for (const f of this.feed) f.until = 0; this.feedDirty = true; }

  // ------------------------------------------------------------------ multiplayer: host
  hostStart() {
    if (!this.net || this.net.role !== 'host') return;
    const ids = Array.from(this.net.clients.keys());
    this.mp = 'host';
    this.net.started = true;
    this.clearScreen();
    this.hud.root.classList.remove('ag-menu');
    this.me = 0;
    this.initWorld(); // fresh world, bots filled (owner 0 left empty)
    this._sent = null; this.hostClock();
    const used = new Set();
    const mine = this.owners[0];
    mine.bot = false; mine.human = 'host'; mine.key = rkHash(this.net.rk || '');
    this.setName(mine, this.net.nick, true);
    used.add(this.net.nick);
    this.spawnOwner(mine, this.startMass());
    ids.forEach((id, k) => {
      const o = this.owners[k + 1];
      // replace the bot occupying this slot
      for (let i = 0; i < CAP; i++) if (this.cells[i].on && this.cells[i].o === o.id) this.cells[i].on = false;
      let nm = this.net.clients.get(id).nick;
      while (used.has(nm)) nm += '2';
      used.add(nm);
      o.bot = false; o.human = id; o.seen = this.time; o.key = keyOf(this.net.clients.get(id)); this.setSkin(o, this.net.clients.get(id).sk, this.net.clients.get(id).tr);
      this.setName(o, nm, false);
      this.spawnOwner(o, 24);
      this.pushFeed(nm + ' oyuna katıldı');
    });
    this.fdn = 0; this.fd.fill(0);
    ids.forEach((id, k) => this.sendStart(id, this.owners[k + 1]));
    this.state = 'play';
    this.lastLevel = lvlOf(this.xp);
    this.pushFeed('Oda açıldı - katılmak serbest!');
    this.roomStart();
  }

  // ------------------------------------------------------------------ online match: clock, end, next round (the host decides; wire: t 'm', vMatch)
  roomStart() {
    this.rm = { end: performance.now() + MATCH_T * 1000, s: 0, next: 0, tm: this.rm ? this.rm.tm : 0, again: new Set() };
    this.matchDone = false; this.deaths = 0; this.bestStreak = 0; this.kStreak = 0; this.chainPts = 0;
    const n = parseInt(lsGet(BTY_KEY, '0'), 10) || 0; lsSet(BTY_KEY, n + 1); this.bty = { k: 1 + (n % (BTY.length - 1)), v: 0, done: false }; // (no rival online: the other goals)
    this.closeResult(); if (this.ghost) this.ghostClean(this.ghost);
  }
  roomTick(dt) {
    const M = this.rm, host = this.mp === 'host', now = performance.now();
    if (this.matchDone) {
      const w = this.resultEl && this.resultEl.querySelector('.ag-next');
      if (w) hudText(w, 'Yeni maç ' + Math.max(0, Math.ceil((M.next - now) / 1000)) + ' sn sonra');
      if (host && this.net && (now >= M.next || (M.again.has('host') && [...this.net.clients.keys()].every((id) => M.again.has(id))))) { this.net.broadcast({ t: 'm', k: 'new' }); this.clearBanner(); this.hostStart(); }
      return;
    }
    if (this.kingId === this.me && this.state === 'play') this.bountyAdd(1, dt);
    const s = Math.max(0, Math.ceil((M.end - now) / 1000));
    if (s !== M.s) {
      M.s = s;
      if (host && this.net) this.net.broadcast({ t: 'm', k: 'clk', s, tm: M.tm });
      if (s > 0 && s <= 5) { this.toast(String(s), 700, P_DANGER); this.snd('tick'); }
    }
    if (host && this.net && now >= M.end) this.roomEnd();
  }
  /** everybody alive, biggest first; in TAKIM all people are one row with their summed mass */
  standings() {
    let a = this.owners.filter((q) => (q.alive || (this.rm.tm && q.human)) && !q.boss).map((q) => ({ ids: [q.id], n: q.name, m: q.alive ? Math.round(q.mass) : 0, h: q.human ? 1 : 0 }));
    if (this.rm.tm) { const team = a.filter((e) => e.h); a = a.filter((e) => !e.h); a.push({ ids: team.flatMap((e) => e.ids), n: 'TAKIM', m: team.reduce((s, e) => s + e.m, 0), h: 1 }); }
    return a.sort((x, y) => y.m - x.m);
  }
  roomEnd() {
    const all = this.standings();
    const msg = (o) => { const i = all.findIndex((e) => e.ids.includes(o.id)); return { t: 'm', k: 'end', r: i < 0 ? NOWN : i + 1, s: END_S, pod: all.slice(0, 3).map((e, j) => ({ n: e.n, m: e.m, h: e.h, y: j === i ? 1 : 0 })) }; };
    this.rm.endMsg = msg;
    for (const id of this.net.clients.keys()) { const o = this.owners.find((q) => q.human === id); if (o) this.net.sendTo(id, msg(o)); }
    this.showEnd(msg(this.owners[this.me]));
  }
  showEnd(d) {
    this.matchDone = true;
    this.rm.next = performance.now() + d.s * 1000; this.rm.again.clear();
    if (this.ghost) this.ghostClean(this.ghost);
    this.setPaused(false); this.closeResult(); this.clearScreen();
    if (!this.owners[this.me].alive) { this.earned = 0; this.xpGain = 0; } // that life was already paid out when it ended
    this.finishMatch(d.r, d.pod.map((p) => ({ n: p.n, m: p.m, h: p.h, me: !!p.y })));
    this.showResult();
  }
  onMatchMsg(d) {
    if (d.k === 'clk') { if (!this.rm) return; this.rm.tm = d.tm; if (!this.matchDone) this.rm.end = performance.now() + d.s * 1000; } else if (d.k === 'end') { if (this.rm && !this.matchDone) this.showEnd(d); } else if (d.k === 'new') { if (this.net) this.net.started = false; } // (the next 'start' is accepted again)
    else if (d.k === 'ate') { const c = this.cells[this.owners[this.me].bc]; if (c && c.on && c.o === this.me) { this.swallowJuice(c, d.g, { name: d.n }); this.meKill(); } }
  }
  /** TAKIM: people do not pull or eat each other (host sim) */
  allies(a, b) { return !!(this.rm && this.rm.tm && this.owners[a].human && this.owners[b].human); }
  /** pause and end card of a room: invite, and in a friends / private room the host's mode switch */
  roomButtons(parent, before = null) {
    const make = (text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn mid alt ag-room-btn'; b.textContent = text; b.addEventListener('click', (e) => { e.stopPropagation(); this.audio?.ui?.('click'); fn(b); }); parent.insertBefore(b, before); return b; };
    make('👥 Arkadaşını davet et', () => this.invite(this.net.code));
    if (this.mp !== 'host' || this.net.pub || !this.rm) return;
    const label = () => (this.rm.tm ? '🤝 Mod: TAKIM' : '⚔️ Mod: HERKES TEK');
    make(label(), (b) => { this.rm.tm = this.rm.tm ? 0 : 1; this.rm.s = -1; b.textContent = label(); });
  }
  /** the host leaving stalls everybody while the room moves to someone else: ask once */
  holdLeave(btn) {
    if (this.mp !== 'host' || !this.net || !this.net.clients.size || btn.dataset.sure) return false;
    btn.dataset.sure = '1'; btn.textContent = '⌂ YİNE DE ÇIK';
    const w = document.createElement('div'); w.className = 'ag-warn'; w.textContent = 'Odayı sen kurdun: çıkarsan oda başka oyuncuya geçer'; btn.parentNode.insertBefore(w, btn);
    return true;
  }

  sendStart(id, o) {
    const own = this.owners.map((q) => [q.name, q.col, q.human ? 1 : 0, q.skin, q.trail]);
    const rec = this.net.clients.get(id);
    if (rec) rec.full = true; // the next snapshot carries what is otherwise only sent on change
    this.net.sendTo(id, { t: 'start', map: this.mapId, me: o.id, owners: own, food: this.foodPositions(), fc: this.foodColors(), seed: this.seed, pd: Uint32Array.from(this.props.deadList()), ro: this.rosterList(), pub: this.net.pub ? 1 : 0, fr: this.net.friend ? 1 : 0 });
  }

  /** [slot, rejoin key] of every person, in the order they would take over as host; this host last */
  rosterList() {
    const a = [];
    for (const [id, rec] of this.net.clients) { const o = this.owners.find((q) => q.human === id); if (o) a.push(o.id, keyOf(rec)); }
    for (const o of this.owners) if (o.hold) a.push(o.id, o.key);
    a.push(this.me, rkHash(this.net.rk || ''));
    return Int32Array.from(a);
  }

  foodColors() { const a = new Uint32Array(FOOD); for (let i = 0; i < FOOD; i++) a[i] = this.fcol[i]; return a; }

  /** a human connected while the match is running: he takes over the smallest bot slot as a fresh small ball */
  lateJoin(id, rec) {
    const key = keyOf(rec);
    const back = key ? this.owners.find((o) => o.hold && o.key === key) : null; // the same person again: same ball
    let slot = back, slotW = 0;
    for (let k = 0; !back && k < NOWN; k++) {
      const o = this.owners[k];
      if (!o.bot || o.human || o.hold) continue;
      const w = o.away ? -2 : o.alive ? o.mass : -1; // free slots first, then dead bots, then the smallest
      if (!slot || w < slotW) { slot = o; slotW = w; }
    }
    if (!slot) return false;
    let nm = slot.name;
    if (!back) {
      if (!slot.away) this.pushFeed(slot.name + ' oyundan ayrıldı');
      for (let i = 0; i < CAP; i++) {
        const c = this.cells[i];
        if (c.on && c.o === slot.id) { c.on = false; for (let k = 0; k < Math.min(8, c.m / 8); k++) this.spawnPellet(c.x + rnd(-c.r, c.r), c.z + rnd(-c.r, c.r), 1, slot.col); } // despawn with a poof of pellets
      }
      const used = new Set(this.owners.filter((q) => q !== slot && (q.human || q.id === this.me)).map((q) => q.name));
      nm = rec.nick;
      while (used.has(nm)) nm = nm.slice(0, 11) + ((Math.random() * 9 + 1) | 0);
    }
    slot.bot = false; slot.human = id; slot.hold = 0; slot.key = key; slot.seen = this.time; this.setSkin(slot, rec.sk, rec.tr);
    this.setName(slot, nm, false);
    if (!back || !this.cells.some((c) => c.on && c.o === slot.id)) this.spawnOwner(slot, 24); else { slot.mag = 0; slot.shield = Math.max(slot.shield, 3); }
    this.sendStart(id, slot);
    this.net.broadcast({ t: 'own', i: slot.id, n: slot.name, c: slot.col, h: 1, sk: slot.skin, tr: slot.trail });
    const said = nm + (back ? ' geri döndü' : ' oyuna katıldı');
    this.pushFeed(said); this.toast('👋 ' + said, BANNER_MS, P_EVENT);
    if (this.matchDone && this.rm) this.net.sendTo(id, { ...this.rm.endMsg(slot), s: Math.max(1, Math.ceil((this.rm.next - performance.now()) / 1000)) });
    return true;
  }

  foodPositions() {
    const food = new Int16Array(FOOD * 2);      // (binary: the packer recurses once per item of a plain list, so one this long overflowed its stack and was never sent)
    for (let i = 0; i < FOOD; i++) { food[i * 2] = Math.round(this.fx[i] * 10); food[i * 2 + 1] = Math.round(this.fz[i] * 10); }
    return food;
  }

  onHostData(id, msg) {
    const o = this.owners.find((q) => q.human === id);
    if (!o) return;
    o.seen = this.time;
    if (msg.t === 'i') {
      const dx = +msg.x || 0, dz = +msg.z || 0, m = clampN(+msg.m || 0, 0, 1);
      o.dx = dx; o.dz = dz; o.mag = m;
      if (m > 0) { o.ldx = dx; o.ldz = dz; }
    } else if (msg.t === 'b') this.boost(o);
    else if (msg.t === 's') this.split(o);
    else if (msg.t === 'e') this.eject(o);
    else if (msg.t === 'chat') this.hostChat(o, msg.x);
    else if (msg.t === 'respawn') { if (!o.alive && !this.matchDone) this.spawnOwner(o, 24); }
    else if (msg.t === 'again') { if (this.rm && this.matchDone) this.rm.again.add(id); }
  }

  sendSnapshot() {
    const net = this.net;
    if (!net || net.clients.size === 0) { this.fdn = 0; this.fd.fill(0); this.props.dropDelta(); return; }
    this.sentW = performance.now();
    // one message object reused for every client and every tick (the send serialises synchronously); number lists go as raw bytes
    const S = this._sn || (this._sn = { t: 's', hn: 0, pn: 0, pd: null, st: [0, 0, 0], pr: [0, 0, 0], wo: [0, 0], mt: 0, du: 0, bs: 0, zn: [0, 0, 0, 0, 0, 0], fk: new Array(this.forts.length * 2).fill(0), hd: [], c: null, fd: null, me: [0, 0, 0, 0, 0, 0, 0] });
    const B = this._sb || (this._sb = { c: new Int16Array(CAP * 5), fd: new Int32Array(400 * 5), v: new Int32Array(NVIR * 2), p: new Int32Array(NPUP * 3) });
    S.pd = Uint32Array.from(this.props.takeDelta());
    let n = 0;
    for (let i = 0; i < CAP; i++) { const q = this.cells[i]; if (!q.on) continue; const c = B.c; c[n++] = i; c[n++] = q.o; c[n++] = Math.round(q.x * 10); c[n++] = Math.round(q.z * 10); c[n++] = Math.round(Math.sqrt(q.m) * 100); }
    S.c = B.c.slice(0, n);
    const fn = Math.min(this.fdn, 400);      // (the rest follows in the next snapshots: a pellet rain must not overflow the packer)
    for (let k = 0; k < fn; k++) { const i = this.fdl[k], fd = B.fd; fd[k * 5] = i; fd[k * 5 + 1] = Math.round(this.fx[i] * 10); fd[k * 5 + 2] = Math.round(this.fz[i] * 10); fd[k * 5 + 3] = this.fv[i]; fd[k * 5 + 4] = this.fcol[i]; this.fd[i] = 0; }
    S.fd = B.fd.slice(0, fn * 5);
    this.fdl.copyWithin(0, fn, this.fdn); this.fdn -= fn;
    for (let i = 0; i < this.forts.length; i++) { const f = this.forts[i]; S.fk[i * 2] = f.own; S.fk[i * 2 + 1] = Math.round(f.prog * 100); }
    const hd = S.hd; hd.length = 0;
    for (let i = 0; i < NOWN; i++) if (this.owners[i].hideT > 0) hd.push(i);
    // crystals, power-ups and the roster rarely change: sent when they do, and once to a newcomer
    const last = this._sent || (this._sent = { v: '', p: '', ro: '' });
    for (let i = 0; i < NVIR; i++) { B.v[i * 2] = this.von[i] ? Math.round(this.vx[i] * 10) : 999999; B.v[i * 2 + 1] = Math.round(this.vz[i] * 10); }
    for (let i = 0; i < NPUP; i++) { B.p[i * 3] = this.pon[i] ? Math.round(this.px[i] * 10) : 999999; B.p[i * 3 + 1] = Math.round(this.pz[i] * 10); B.p[i * 3 + 2] = this.ptype[i]; }
    const now = { v: B.v, p: B.p, ro: this.rosterList() }, changed = [];
    for (const k in now) { const key = now[k].join(); if (key !== last[k]) { last[k] = key; changed.push(k); } }
    S.hn = net.clients.size + 1; S.pn = this.presentCount(); S.mt = Math.round(this.mt * 1000) / 1000;
    S.st[0] = this.storm.on ? 1 : 0; S.st[1] = Math.round(this.storm.x); S.st[2] = Math.round(this.storm.z);
    S.pr[0] = this.rain.st; S.pr[1] = Math.round(this.rain.x); S.pr[2] = Math.round(this.rain.z);
    S.wo[0] = this.wo.st; S.wo[1] = Math.round(this.wo.t * 10) / 10;
    S.du = this.duel.on ? [this.duel.a, this.duel.b, Math.round(this.duel.cx), Math.round(this.duel.cz), Math.round(this.duel.r), Math.round(this.duel.s * 100) / 100, Math.round(this.duel.t * 10) / 10] : 0; // rare
    S.bs = this.boss.id >= 0 ? [this.boss.id, this.boss.hp, this.boss.max] : 0; // rare
    const z = S.zn; z[0] = this.zn.st; z[1] = Math.round(this.zn.cx); z[2] = Math.round(this.zn.cz); z[3] = Math.round(this.zn.r); z[4] = Math.round(this.zn.rt); z[5] = Math.round(this.zn.t * 10) / 10;
    for (const [id, rec] of net.clients) {
      const o = this.owners.find((q) => q.human === id);
      if (!o || !rec.conn.open) continue;
      const me = S.me; me[0] = o.shield; me[1] = o.magnet; me[2] = o.speed; me[3] = o.boostCd; me[4] = o.kills; me[5] = o.xpRun; me[6] = o.maxMass;
      for (const k in now) { if (rec.full || changed.includes(k)) S[k] = now[k]; else delete S[k]; }
      rec.full = false;
      net.sendTo(id, S);
    }
  }

  // ------------------------------------------------------------------ multiplayer: client
  clientStart(m) {
    this.mp = 'client';
    this.me = m.me;
    if (!this.setMap(m.map, m.seed | 0)) this.genTerrain(m.seed | 0); this.mt = 0; this.titleIdx = 0; this.lastMyMass = 0; this.chatLog.length = 0; this.chatDirty = true; this.trails.clear(); this.storm.on = false;
    this.clearScreen();
    this.hud.root.classList.remove('ag-menu');
    for (const c of this.cells) c.on = false;
    this.rj = 0; this.closedShown = false; this.closeResult(); this.deadT = 0;
    this.roster = m.ro; this.roomPub = !!m.pub; this.roomFr = !!m.fr;
    if (this.net) { this.net.pub = this.roomPub; this.net.friend = this.roomFr; }
    this.rt = null; this.snapMt = 0; this.lastSnapW = performance.now(); this.sentIn = ''; this.lastMyMass = 0;
    m.owners.forEach((d, i) => {
      const o = this.owners[i];
      this.setSkin(o, d[3], d[4]); this.setColor(o, d[1]);
      o.bot = !d[2];
      this.setName(o, d[0], i === this.me);
      o.alive = false; o.wasAlive = false; o.boss = false; o.hold = 0;
    });
    for (let i = 0; i < FT; i++) { this.gRemove(i); this.fv[i] = 0; }
    this.ghead.fill(-1);
    for (let i = 0; i < FOOD; i++) {
      this.setFoodColor(i, m.fc && m.fc[i] ? m.fc[i] : i % 60 === 0 ? 0xffc400 : FOOD_PAL[i % FOOD_PAL.length]);
      this.fx[i] = m.food[i * 2] / 10; this.fz[i] = m.food[i * 2 + 1] / 10; this.fv[i] = this.baseVal(i); if (this.fv[i]) this.gAdd(i);
    }
    for (let i = 0; i < FT; i++) this.writeFood(i);
    this.props.setDead(m.pd);
    const me = this.owners[this.me];
    me.t0 = this.time; me.maxMass = 0; me.bestRank = 99; me.kills = 0; me.xpRun = 0;
    this.state = 'play';
    this.lastLevel = lvlOf(this.xp);
    this.roomStart();
  }

  onClientData(msg) {
    if (msg.t === 's') this.applySnapshot(msg);
    else if (msg.t === 'k') this.pushFeed(msg.x);
    else if (msg.t === 'av') { const a = +msg.a, o = +msg.o; if (isFinite(a) && isFinite(o)) this.avStart(a, clampN(o, -R, R), false); }
    else if (msg.t === 'chat') this.chatAdd(String(msg.n || '').slice(0, 14), msg.c | 0, String(msg.x || '').slice(0, 80));
    else if (msg.t === 'sfx') { if (msg.k === 'chime') this.audio?.chime?.(); else this.snd(String(msg.k), undefined, undefined, +msg.v || 1); }
    else if (msg.t === 'own') { const o = this.owners[msg.i]; if (o) { this.setSkin(o, msg.sk, msg.tr); this.setColor(o, msg.c); o.bot = !msg.h; this.setName(o, msg.n, msg.i === this.me); } }
    else if (msg.t === 'm') this.onMatchMsg(msg);
    else if (msg.t === 'dead') { if (this.matchDone) return; this.deadKiller = msg.k || ''; this.state = 'dead'; this.deadT = 1.1; this.bank(this.owners[this.me]); this.audio?.crash?.(); }
  }

  applySnapshot(m) {
    this.lastSnapW = performance.now();
    this.mt = this.snapMt = m.mt;
    if (m.ro) this.roster = m.ro;
    if (m.hn) this.humans = m.hn;
    if (m.pn) this.presentN = m.pn;
    { const b = m.bs, bb = this.boss; for (const q of this.owners) q.boss = false; if (b) { bb.id = b[0]; bb.hp = b[1]; bb.max = b[2]; if (this.owners[b[0]]) this.owners[b[0]].boss = true; } else bb.id = -1; }
    { const u = m.du, D = this.duel; if (u) { D.on = true; D.a = u[0]; D.b = u[1]; D.cx = u[2]; D.cz = u[3]; D.r = u[4]; D.s = u[5]; D.t = u[6]; } else D.on = false; D.ia = D.ib = -1; }
    if (m.wo) { const ow = this.wo.st; this.wo.st = m.wo[0] | 0; this.wo.t = +m.wo[1] || 0; if (this.wo.st === 1 && ow !== 1) this.toast('BEYAZ FIRTINA GELİYOR!', 0, P_EVENT); }
    if (m.pr) { const pw = this.rain.st; this.rain.st = m.pr[0]; this.rain.x = m.pr[1]; this.rain.z = m.pr[2]; if (this.rain.st === 1 && pw !== 1) this.toast('PELET YAĞMURU GELİYOR!', 0, P_EVENT); }
    if (m.st) { const sw = this.storm.on; this.storm.on = !!m.st[0]; this.storm.x = m.st[1]; this.storm.z = m.st[2]; if (this.storm.on && !sw) { this.pushFeed('❄ Kar fırtınası başladı!'); this.stormSndT = 0; } }
    if (m.zn) { const z = this.zn, was = z.st; z.st = m.zn[0]; z.cx = m.zn[1]; z.cz = m.zn[2]; z.r = m.zn[3]; z.rt = m.zn[4]; z.t = m.zn[5]; if (z.st === 1 && was !== 1) this.pushFeed('❄ BUZ ÇEMBERİ! Çember daralıyor'); }
    if (m.fk) this.forts.forEach((f, i) => { const ow = m.fk[i * 2]; if (ow !== f.own && ow >= 0) this.fortTaken(ow); f.own = ow; f.prog = m.fk[i * 2 + 1] / 100; });
    for (let i = 0; i < NOWN; i++) this.owners[i].hideT = 0;
    if (m.hd) for (let k = 0; k < m.hd.length; k++) { const ho = this.owners[m.hd[k]]; if (ho) ho.hideT = 1; }
    const cells = this.cells;
    for (let i = 0; i < CAP; i++) cells[i].killer = 0; // 0 = not seen this snapshot
    const c = m.c;
    for (let k = 0; k + 4 < c.length; k += 5) {
      const q = cells[c[k]];
      if (!q) continue;
      const x = c[k + 2] / 10, z = c[k + 3] / 10, mass = (c[k + 4] / 100) ** 2;
      if (!q.on || q.o !== c[k + 1]) { q.on = true; q.x = x; q.z = z; q.r = KR * Math.sqrt(mass); q.vx = q.vz = q.mvx = q.mvz = 0; q.px0 = x; q.pz0 = z; q.lsx = x; q.lsz = z; q.qx = q.qy = q.qz = 0; q.qw = 1; q.hn = 0; q.tr.length = 0; }
      q.o = c[k + 1]; q.tx = x; q.tz = z; q.m = mass; q.killer = 1;
      const h = q.hs;
      if (q.hn === NS) h.copyWithin(0, 3); else q.hn++;
      const e = (q.hn - 1) * 3; h[e] = m.mt; h[e + 1] = x; h[e + 2] = z;
    }
    for (let i = 0; i < CAP; i++) if (cells[i].on && cells[i].killer === 0) cells[i].on = false;
    this.props.applyDelta(m.pd);
    const fd = m.fd;
    for (let k = 0; k + 4 < fd.length; k += 5) {
      const i = fd[k];
      if (fd[k + 4]) this.setFoodColor(i, fd[k + 4]);
      this.foodPlace(i, fd[k + 1] / 10, fd[k + 2] / 10, fd[k + 3]);
    }
    if (m.v) { for (let i = 0; i < NVIR; i++) { const x = m.v[i * 2]; this.von[i] = x < 900000 ? 1 : 0; this.vx[i] = x / 10; this.vz[i] = m.v[i * 2 + 1] / 10; } this.vDirty = true; }
    for (let i = 0; m.p && i < NPUP; i++) { const x = m.p[i * 3]; this.pon[i] = x < 900000 ? 1 : 0; this.px[i] = x / 10; this.pz[i] = m.p[i * 3 + 1] / 10; const t = m.p[i * 3 + 2]; if (t !== this.ptype[i]) { this.ptype[i] = t; this.setPupColor(i); } }
    const o = this.owners[this.me], a = m.me;
    // my own pellet / gulp sounds are inferred from the mass change (the host does the real simulation)
    let mm = 0; for (let i = 0; i < CAP; i++) if (cells[i].on && cells[i].o === this.me) mm += cells[i].m;
    if (this.lastMyMass > 0 && this.state === 'play') { const d = mm - this.lastMyMass; if (d >= 0.9 && d < 8) this.snd('pellet'); }
    this.lastMyMass = mm;
    o.shield = a[0]; o.magnet = a[1]; o.speed = a[2]; o.boostCd = a[3]; o.kills = a[4]; o.xpRun = a[5];
  }

  clientSmooth(dt) {
    if (this.rj) return; // reconnecting: the picture stands still under the card
    this.mt += dt; this.mapTick(0);
    // the others are drawn INTERP_S in the past, on a clock that follows the host's gently, so uneven arrival does not show
    const want = this.snapMt - INTERP_S;
    this.rt = this.rt == null || Math.abs(want - this.rt) > 1 ? want : this.rt + dt + (want - this.rt - dt) * Math.min(1, dt * 2);
    for (let i = 0; i < CAP; i++) {
      const c = this.cells[i];
      if (!c.on) continue;
      if (c.o === this.me) this.predict(c, dt); else if (c.hn) lerpAt(c, this.rt);
    }
    for (const o of this.owners) { if (o.boostCd > 0) o.boostCd -= dt; if (o.shield > 0) o.shield -= dt; if (o.magnet > 0) o.magnet -= dt; if (o.speed > 0) o.speed -= dt; }
    this.padTick(dt);
    const now = performance.now();
    this.sendT -= dt;
    if (this.sendT <= 0 && this.state === 'play' && this.net) {
      const i = this.inp, x = Math.round(i.dx * 100) / 100, z = Math.round(i.dz * 100) / 100, m = Math.round(i.mag * 100) / 100, key = x + ' ' + z + ' ' + m;
      // only changes (and a heartbeat) go out, and none while the link is still choking on the last ones
      if ((key !== this.sentIn || now - this.sentAt > 1000) && !(this.net.conn?.dataChannel?.bufferedAmount > 2000)) { this.sendT = 0.05; this.sentIn = key; this.sentAt = now; this.net.send({ t: 'i', x, z, m }); }
    }
    const quiet = now - this.lastSnapW;
    if (quiet > STALL_MS) this.onRoomClosed('lost');
    else if (quiet > WAIT_MS && this.state !== 'title') this.toast('Oda sahibi bekleniyor...', 0, P_DANGER);
  }

  /** my own balls answer at once: moved by my input, then eased toward where the host last put them */
  predict(c, dt) {
    const o = this.owners[c.o], i = this.inp, on = this.state === 'play' && !this.matchDone;
    const zone = this.terrain.zone(c.x, c.z);
    const sp = speedFor(c.m) * (o.speed > 0 ? 1.45 : 1) * (zone === Z_DEEP ? 0.62 : 1) * (on ? i.mag : 0), ik = zone === 1 ? Math.min(1, dt * 0.9) : 1;
    c.mvx += (i.dx * sp - c.mvx) * ik; c.mvz += (i.dz * sp - c.mvz) * ik;
    c.x += c.mvx * dt; c.z += c.mvz * dt;
    // the host's position is a round trip behind mine: only what lies off my recent path is an error (easing to the raw position undid every turn)
    const tr = c.tr;
    let ax = c.x, az = c.z, ex = c.tx - ax, ez = c.tz - az, best = ex * ex + ez * ez;
    for (let j = tr.length - 2; j >= 0; j -= 2) {
      const bx = tr[j], bz = tr[j + 1], dx = bx - ax, dz = bz - az, u = clampN(((c.tx - ax) * dx + (c.tz - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
      const qx = c.tx - ax - dx * u, qz = c.tz - az - dz * u, d = qx * qx + qz * qz;
      if (d < best) { best = d; ex = qx; ez = qz; }
      ax = bx; az = bz;
    }
    const e = Math.sqrt(best), k = e > 30 ? 1 : Math.min(1, dt * (3 + e * 0.15)); // far off = a jump (split, respawn): go there
    if (e > 30) tr.length = 0;
    c.x += ex * k; c.z += ez * k;
    for (let j = 0; j < tr.length; j += 2) { tr[j] += ex * k; tr[j + 1] += ez * k; }
    if (this.terrain.walls) this.terrain.resolve(c);
    if ((c.tt += dt) >= 0.05) { c.tt = 0; tr.push(c.x, c.z); if (tr.length > 40) tr.splice(0, 2); }      // (about a second of path)
  }

  // ------------------------------------------------------------------ feed
  pushFeed(text, localOnly) {
    const f = this.feed;
    for (let i = 0; i < 3; i++) { f[i].t = f[i + 1].t; f[i].until = f[i + 1].until; }
    f[3].t = text; f[3].until = this.time + FEED_S;
    this.feedDirty = true;
    if (!localOnly && this.mp === 'host' && this.net && !text.startsWith('Oda açıldı')) this.net.broadcast({ t: 'k', x: text });
  }

  // ------------------------------------------------------------------ main update
  update(dt) {
    if (this.disposed) return;
    if (this.paused) { this.render(0); return; } // solo pause: the frozen arena is still drawn under the card
    const wall = performance.now(), gap = wall - (this.tickW || wall);
    this.tickW = wall;
    if (gap > 1000) this.lastSnapW = wall; // I was away, not the host
    if (gap > AWAY_MS && this.mp === 'host' && wall - this.sentW < gap + 2000) { this.rejoin('lost'); return; } // this device slept: the others have moved on
    if (dt > 0.05) dt = 0.05;
    // a slow host takes extra steps instead of putting the whole room into slow motion
    let late = this.mp === 'host' && this.net?.clients.size && !(this.rm && this.matchDone) ? Math.min(gap / 1000, 0.15) - dt : 0, extra = 0;
    for (; late > 0.01; late -= 0.05) { const h = Math.min(late, 0.05); extra += h; this.time += h; this.simulate(h); this.accumulate(); this.checkDeaths(); }
    if (this.hitT > 0) { this.hitT -= dt; if (!this.mp) dt *= 0.12; } // hit-stop on a big swallow (never online: it would slow everybody)
    if (this.slowT > 0) { this.slowT -= dt; if (!this.mp) dt *= 0.4; } // slow-mo when swallowed
    this.time += dt;
    if (this.state === 'play') this.mouseSteer();
    if (this.mp === 'client') this.clientSmooth(dt);
    else if (!(this.rm && this.matchDone) && (this.state === 'play' || this.state === 'dead' || this.state === 'title' || this.state === 'lobby')) this.simulate(dt); // (a finished room match is frozen under the podium)
    this.props.updatePulls(dt); this.fxTick(dt);
    if (this.match) this.matchTick(dt);
    if (this.rm && this.mp) this.roomTick(dt);
    if (!(this.rm && this.matchDone)) { this.avTick(dt); this.woTick(dt); this.bossTick(dt); } this.bossHud();
    // radii
    const k = Math.min(1, dt * 9);
    for (let i = 0; i < CAP; i++) { const c = this.cells[i]; if (c.on) c.r += (KR * Math.sqrt(c.m) - c.r) * k; }
    this.accumulate();
    this.watch(dt);
    if (this.mp !== 'client') this.checkDeaths();
    // host snapshots
    if (this.mp === 'host') { this.netT -= dt + extra; if (this.netT <= 0) { this.netT = Math.max(0, this.netT + 0.08); this.sendSnapshot(); } }
    this.ghostTick(dt);
    if (this.state === 'dead') { this.deadT -= dt; if (this.deadT <= 0 && !this.resultEl) this.showResult(); }
    if (this.bg) return; // hidden host: nothing to draw
    this.render(dt);
    this.updateHud(dt);
  }

  setQuality(l) {
    if (l === this.qLv) return;
    this.qLv = l;
    this.snowfall?.setCap([2400, 1800, 1200][l]);
    this.trails?.setCap([26000, 20000, 14000][l]);
    this.props?.setQuality(1, [12, 8, 5][l]);
    this.fmask = 0;      // (the crystals never thin out: a low rung only trims the falling snow and the length of old grooves)
    this.qBad = this.qGood = 0;
  }

  /** frame-time EMA: >22 ms for 2 s steps down, <15 ms for 5 s steps up */
  adaptQuality(dt) {
    const now = performance.now(), ft = this.qLast ? now - this.qLast : 16;
    this.qLast = now;
    if (ft > 250 || this.time < 3) return; // tab switch / hitch, or the first seconds (uploads, shader links)
    this.qEma += (ft - this.qEma) * 0.08;
    if (this.qEma > 22) { this.qBad += dt; this.qGood = 0; } else if (this.qEma < 15) { this.qGood += dt; this.qBad = 0; } else { this.qBad = this.qGood = 0; }
    if (this.qBad > 2 && this.qLv < 2) this.setQuality(this.qLv + 1);
    else if (this.qGood > 5 && this.qLv > 0) this.setQuality(this.qLv - 1);
  }

  render(dt) {
    this.adaptQuality(dt);
    const owners = this.owners, cells = this.cells;
    const me = owners[this.me];
    this.uTime.value = this.time;
    // follow target
    let fo = me;
    if (!me.alive && this.ghost) { fo = this._ghostCam; fo.cx = this.ghost.x; fo.cz = this.ghost.z; }
    else if (!me.alive) { fo = null; let bm = -1; for (let i = 0; i < NOWN; i++) if (owners[i].alive && owners[i].mass > bm) { bm = owners[i].mass; fo = owners[i]; } }
    // camera: zooms out smoothly with size, stays inside the arena
    this.renderer.getSize(this.sz);
    const asp = (this.sz.x || 1) / (this.sz.y || 1);
    if (Math.abs(asp - this._camera.aspect) > 0.001) { this._camera.aspect = asp; this._camera.updateProjectionMatrix(); }
    const zf = asp < 1 ? 1 + (1 / asp - 1) * 0.5 : 1;
    let ht = 120 * zf;
    // a fresh ball: the lens starts on it (no flight across the map)
    const born = me.alive && (this.camSnap || !this._camAlive);
    this._camAlive = me.alive;
    if (born) { this.camSnap = false; this.camKick = this.push = 0; }
    if (fo) {
      const rm = KR * Math.sqrt(fo.mass), rEff = Math.min(Math.max(rm, fo.ext * 0.8), 1.5 * rm);   // (a split zooms out by half at most; pieces that fly farther may leave the frame)
      const lz = camLz(fo.mass); // big balls: pull back further (gentler than before: too far back made a big ball crawl across the screen)
      ht = me.alive ? Math.max(30 * zf, (14 + 11 * rEff) * zf * lz * (0.72 + 0.28 * Math.min(1, (this.time - me.t0) / 50))) : Math.max(120 * zf, (16 + 7.5 * rEff) * zf * lz);
      const kk = born ? 1 : Math.min(1, dt * (me.alive ? 6 : 1.5));
      this.camX += (fo.cx - this.camX) * kk;
      this.camZ += (fo.cz - this.camZ) * kk;
      if (born) this.camH = ht;
    }
    if (this.camKick > 0) { this.camKick = Math.max(0, this.camKick - dt * 0.12); ht *= 1 + this.camKick; }
    ht = Math.min(ht, 1500);
    this.push += ((me.alive && me.boostT > 0 ? 1 : 0) - this.push) * Math.min(1, dt * 8); // HIZLAN: the camera drops in and runs ahead
    this.camH += (ht - this.camH) * Math.min(1, dt * 1.4);
    const cdist = hyp(this.camX, this.camZ), clim = R * 0.97;
    if (cdist > clim) { this.camX *= clim / cdist; this.camZ *= clim / cdist; }
    const pk = 1 - 0.09 * this.push, px = me.ldx * this.push * this.camH * 0.05, pz = me.ldz * this.push * this.camH * 0.05;
    this._camera.position.set(this.camX + px, this.camH * pk, this.camZ + pz + this.camH * pk * 0.6);
    this._camera.lookAt(this.camX + px, 0, this.camZ + pz);
    this.wakeTick(dt, me);
    // visible ground rectangle (everything outside is skipped: pellets are drawn compactly from the grid)
    const H = this.camH, hx = H * (0.85 * asp + 0.12) * 1.15 + 25, zmin = this.camZ - 0.95 * H - 25, zmax = this.camZ + 0.62 * H + 25;
    this.renderFood(me, H, hx, zmin, zmax);
    this.renderEj(dt);
    this.renderCells(dt, H, hx, zmin, zmax);
    this.trails.build(this.time, cells, this.camX, this.camZ, hx, zmin, zmax);
    this.props.render(this.camX, this.camH, hx, zmin, zmax, cells, owners, me, this.camZ);
    this.town.render(dt);
    this.mapRender(me);
    {
      const st0 = this.storm; let heavy = 0;
      if (st0.on) { const d = hyp(this.camX - st0.x, this.camZ - st0.z); heavy = clampN(1.4 - d / (st0.r * 1.2), 0, 1); }
      if (this.wo.k > heavy) heavy = this.wo.k;
      if (this.tilt.white > heavy) heavy = this.tilt.white;
      this.snowfall.pts.visible = heavy > 0.01;   // snow falls only in a storm, a whiteout or a tilt
      if (heavy > 0.01) this.snowfall.update(dt, this.time, this.camX, this.camZ, this.camH, asp, this._camera.fov, this.sz.y * this.renderer.getPixelRatio(), heavy);
    }
    if (this.vDirty) {
      const va = this.virMesh.instanceMatrix.array;
      let vn = 0;
      for (let i = 0; i < NVIR; i++) if (this.von[i]) { wm(va, vn * 16, this.vx[i], VIRR, this.vz[i], VIRR); vn++; }
      this.virMesh.count = vn; this.virMesh.instanceMatrix.needsUpdate = true; this.vDirty = false;
    }
    const pa = this.pupMesh.instanceMatrix.array;
    for (let i = 0; i < NPUP; i++) {
      if (this.pon[i]) wm(pa, i * 16, this.px[i], 2 + Math.sin(this.time * 3 + i) * 0.5, this.pz[i], (this.ptype[i] === 4 ? 1.9 : 1) * (1 + Math.sin(this.time * 4 + i) * 0.1)); else wm(pa, i * 16, 0, -9, 0, 0);
    }
    this.pupMesh.instanceMatrix.needsUpdate = true;
    this.renderEvents(dt, owners);
    // auras (local player)
    const gold = this.town.glowT > 0;
    this.aura.material.color.setHex(gold ? 0xffc400 : 0x66bbff);
    if (me.alive && (me.shield > 0 || gold)) { this.aura.visible = true; this.aura.position.set(me.lx, me.maxR, me.lz); this.aura.scale.setScalar(me.maxR * 1.18 + 0.4); } else this.aura.visible = false;
    if (me.alive && me.magnet > 0) { this.ring.visible = true; this.ring.position.set(me.lx, 0.3, me.lz); this.ring.scale.setScalar(me.maxR + 14); } else this.ring.visible = false;
    const camH = this.camH, camX = this.camX, camZ = this.camZ, king = this.king;
    this.renderTags(owners, me, camH, king);
    // local player ring + crown + height caps / occlusion fade
    const mr = this.meRing, pls = 0.5 + 0.5 * Math.sin(this.time * 6);
    if (me.alive && king === me) { mr.visible = true; mr.position.set(me.lx, 0.6, me.lz); mr.scale.setScalar(me.maxR * (1.12 + 0.08 * pls) + 0.8); mr.material.opacity = 0.85 + 0.15 * pls; } else mr.visible = false;
    { const sh = this.meShadow; if (me.alive) { sh.visible = true; sh.position.set(me.lx + me.maxR * 0.08, 0.4, me.lz + me.maxR * 0.14); sh.scale.setScalar(me.maxR * 1.32 + 1); } else sh.visible = false;
      const pr = this.pulseRing; if (this.pulseT >= 0 && me.alive) { this.pulseT += 0.016; const q = this.pulseT / 1.1; if (q >= 1) { this.pulseT = -1; pr.visible = false; } else { pr.visible = true; pr.position.set(me.lx, 0.7, me.lz); pr.scale.setScalar(me.maxR * (1.2 + q * 3.5) + 2); pr.material.opacity = 0.9 * (1 - q); } } else pr.visible = false; }
    const cr = this.crown;
    if (king && king.alive && !king.hid) { const cs = king === me ? Math.min(Math.max(king.maxR * 1.1, camH * 0.06), king.maxR * 0.55) : Math.max(king.maxR * 0.5, camH * 0.05); { const bm = this.beam, bh = camH * 1.6, bw = Math.max(king.maxR * 0.5, camH * 0.012); bm.visible = true; bm.position.set(king.lx, bh * 0.5, king.lz); bm.scale.set(bw, bh, bw); const kd = me.alive ? hyp(king.lx - me.lx, king.lz - me.lz) / (camH * 0.9) : 1; bm.material.opacity = (0.26 + 0.1 * Math.sin(this.time * 4)) * Math.min(1, Math.max(0.15, kd * kd)); } cr.visible = true; cr.position.set(king.lx, king.maxR * 2 + cs * 0.5, king.lz); cr.scale.setScalar(cs); if (this.qLv < 2) cr.rotation.y = this.time * 1.6; } else { cr.visible = false; if (this.beam) this.beam.visible = false; }
    this.burRingM.opacity = 0.45 + 0.25 * Math.sin(this.time * 3);
    mr.material.color.setHex(0xffd23a); // the king of the arena is ringed in gold under its crown
    { const v = this.vacRing; if (this.vacT > 0) { const q = (this.time * 2.4) % 1; v.visible = true; v.position.x = this.vacX; v.position.z = this.vacZ; v.scale.setScalar(this.vacR * (1.12 - 0.3 * q)); v.material.opacity = 0.7 * (1 - q * q); } else v.visible = false; }
    { const rn = this.rain, b = this.rainBeam, g = this.rainRing; if (rn.st > 0) { const bh = camH * 1.6, bw = Math.max(camH * 0.012, 2.5); b.visible = g.visible = true; b.position.set(rn.x, bh * 0.5, rn.z); b.scale.set(bw, bh, bw); b.material.opacity = (rn.st === 1 ? 0.2 : 0.38) + 0.12 * Math.sin(this.time * 6); g.position.x = rn.x; g.position.z = rn.z; g.scale.setScalar(rn.st === 1 ? 65 * (0.7 + 0.3 * pls) : 65); g.material.opacity = rn.st === 1 ? 0.5 : 0.85; } else b.visible = g.visible = false; }
    this.discover(me, king, camH);
    {
      const cs = this.cones, cmesh = this.coneMesh;
      if (cs) {
        let cdirty = false;
        const cap = camH * 0.16, m4 = this._m4, pv = this._pv, sv = this._sv;
        for (let k = 0; k < cs.length; k++) {
          const c = cs[k]; let h = Math.min(c[2], cap);
          if (Math.abs(c[0] - camX) < c[3] + 5 + camH * 0.1 && c[1] - c[3] < camZ + h * 0.8 + camH * 0.08 && c[1] + c[3] > camZ - 4 - camH * 0.04) h *= 0.18;
          if (Math.abs(h - (c[5] || 0)) < 0.05) continue;
          c[5] = h; cdirty = true;
          cmesh.setMatrixAt(k, m4.compose(pv.set(c[0], h / 2, c[1]), c[4], sv.set(c[3], h, c[3])));
        }
        if (cdirty) cmesh.instanceMatrix.needsUpdate = true;
      }
      const fs = Math.max(0.35, Math.min(1, camH * 0.3 / 30));
      for (const f of this.forts) {
        if (!f.grp) continue;
        f.grp.scale.y = fs;
        const near = Math.abs(me.lx - f.x) < FR + 30 && me.lz - f.z > -FR - 30 && me.lz - f.z < FR + 10 + camH * 0.4;
        const op = near ? 0.28 : 1;
        if (f.wallM.opacity !== op) { f.wallM.transparent = f.twM.transparent = near; f.wallM.opacity = f.twM.opacity = op; f.wallM.depthWrite = f.twM.depthWrite = !near; f.wallM.needsUpdate = f.twM.needsUpdate = true; }
      }
    }
  }


  renderFood(me, H, hx, zmin, zmax) {
    const gx0 = clampN(((this.camX - hx + R) / GS) | 0, 0, GN - 1), gx1 = clampN(((this.camX + hx + R) / GS) | 0, 0, GN - 1);
    const gz0 = clampN(((zmin + R) / GS) | 0, 0, GN - 1), gz1 = clampN(((zmax + R) / GS) | 0, 0, GN - 1);
    const fs = 1 + Math.floor(H / 70) * 0.45;
    this.fs = fs;
    const fa = this.foodMesh.instanceMatrix.array, fcc = this.foodMesh.instanceColor.array;
    let fn = 0, m0 = FT, m1 = 0, c0 = FT, c1 = 0;
    const thin = this.fmask | (H > 320 ? 3 : H > 150 ? 1 : 0);
    const fmx = me.lx, fmz = me.lz, fr2 = me.alive ? Math.pow(me.maxR * 1.5 + 6, 2) : 0;
    for (let gx = gx0; gx <= gx1; gx++) {
      for (let gz = gz0; gz <= gz1; gz++) {
        for (let i = this.ghead[gx * GN + gz]; i !== -1; i = this.fnext[i]) {
          const v = this.fv[i];
          if (v <= 0 || this.fej[i] || (v < 2 && (i & thin) !== 0)) continue; // thinned on screen only (quality rung / far camera); the simulation keeps them all
          let sz = this.foodSize(v);
          if (fr2 > 0) { const ddx = this.fx[i] - fmx, ddz = this.fz[i] - fmz, d2 = ddx * ddx + ddz * ddz; if (d2 < fr2) sz *= 0.4 + 0.6 * d2 / fr2; } // calmer ground right around the player
          // Compare packed slots at GPU precision: nearby pellets resize without recolouring.
          const m = fn * 16, c = fn * 3;
          sz = Math.fround(sz);
          if (fa[m] !== sz || fa[m + 12] !== this.fx[i] || fa[m + 14] !== this.fz[i]) {
            wm(fa, m, this.fx[i], sz, this.fz[i], sz);
            if (!m1) m0 = fn;
            m1 = fn + 1;
          }
          if (fcc[c] !== this.fcr[i] || fcc[c + 1] !== this.fcg[i] || fcc[c + 2] !== this.fcb[i]) {
            fcc[c] = this.fcr[i]; fcc[c + 1] = this.fcg[i]; fcc[c + 2] = this.fcb[i];
            if (!c1) c0 = fn;
            c1 = fn + 1;
          }
          fn++;
        }
      }
    }
    this.foodMesh.count = fn;
    uploadSpan(this.foodMesh.instanceMatrix, m0, m1);
    uploadSpan(this.foodMesh.instanceColor, c0, c1);
  }

  renderEj(dt) {
    { // ejected snowballs: coloured spheres with a short trail while flying
      const ea = this.ejMesh.instanceMatrix.array, ec = this.ejMesh.instanceColor.array, L = this.ejList;
      let en = 0;
      for (let k = L.length - 1; k >= 0; k--) {
        const e = L[k], i = e.i;
        if (this.fv[i] <= 0 || !this.fej[i]) { L.splice(k, 1); continue; }
        e.t += dt;
        const r = 2 * this.fs, fl = Math.min(1, e.t / 0.32);
        for (let q = fl < 1 ? 3 : 0; q >= 0; q--) {
          const f = Math.max(0, fl - q * 0.12), ez = 1 - (1 - f) * (1 - f);
          const x = e.sx + (this.fx[i] - e.sx) * ez, z = e.sz + (this.fz[i] - e.sz) * ez, y = 1.2 * this.fs + Math.sin(f * 3.14159) * 7;
          wm(ea, en * 16, x, y, z, r * (q === 0 ? 1 : 0.8 - q * 0.17));
          ec[en * 3] = this.fcr[i] * (q ? 0.8 : 1); ec[en * 3 + 1] = this.fcg[i] * (q ? 0.8 : 1); ec[en * 3 + 2] = this.fcb[i] * (q ? 0.8 : 1);
          en++;
        }
        if (en > 156) break;
      }
      this.ejMesh.count = en; this.ejMesh.instanceMatrix.needsUpdate = true; this.ejMesh.instanceColor.needsUpdate = true;
    }
  }

  renderCells(dt, H, hx, zmin, zmax) {
    const owners = this.owners, cells = this.cells;
    // snowballs: roll in the movement direction, squash on boost, belt/cap carry the player colour; grooves behind them
    const sa = this.shadowMesh.instanceMatrix.array;
    for (let k = 0; k < this.skinList.length; k++) this.skinList[k].n = 0;
    let n = 0, rim = 0;
    const ra = this.rimMesh.instanceMatrix.array;
    for (let i = 0; i < CAP; i++) {
      const c = cells[i];
      if (!c.on) continue;
      const o = owners[c.o];
      let r = c.r;
      if (o.hid) { c.px0 = c.x; c.pz0 = c.z; continue; }
      if (o.hideT > 0) { if (c.o !== this.me) { c.px0 = c.x; c.pz0 = c.z; continue; } r *= 0.4; } // hidden in a burrow: only the owner sees a tiny ghost
      if (r < H * 0.05) r = H * 0.05; // small cells stay readable from the camera
      const ddx = c.x - c.px0, ddz = c.z - c.pz0;
      c.px0 = c.x; c.pz0 = c.z;
      const dd = Math.sqrt(ddx * ddx + ddz * ddz);
      if (dd > 1e-4 && dd < 40) {
        const ang = dd / Math.max(0.5, r), sh = Math.sin(ang * 0.5), ch = Math.cos(ang * 0.5);
        const ex = (ddz / dd) * sh, ez = (-ddx / dd) * sh;
        const nw = ch * c.qw - ex * c.qx - ez * c.qz;
        const nx = ch * c.qx + ex * c.qw - ez * c.qy;
        const ny = ch * c.qy - ex * c.qz + ez * c.qx;
        const nz = ch * c.qz + ex * c.qy + ez * c.qw;
        const nl = 1 / Math.sqrt(nw * nw + nx * nx + ny * ny + nz * nz);
        c.qw = nw * nl; c.qx = nx * nl; c.qy = ny * nl; c.qz = nz * nl;
      }
      const sq = o.boostT > 0, bk = c.bt > 0 ? Math.sin(Math.min(1, c.bt / 0.24) * Math.PI) * 0.2 : 0; // bump: short squash
      const pp = c.pop > 0 ? 1 + Math.sin(Math.min(1, c.pop / 0.3) * Math.PI) * 0.2 : 1; // swallow pop
      const sx = (sq ? r * 1.12 : r) * (1 + bk * 0.6) * pp, sy = (sq ? r * 0.8 : r) * (1 - bk) * pp;
      const se = this.skinEntry(o.boss ? 'classic' : o.skin), k16 = se.n++;
      wmq(se.mesh.instanceMatrix.array, k16 * 16, c.x, sy, c.z, sx, sy, sx, c.qx, c.qy, c.qz, c.qw);
      if (se.skin.upright) wm(se.mesh.instanceMatrix.array, k16 * 16, c.x, sy, c.z, sx);   // (an upright toy does not tumble)
      wm(sa, n * 16, c.x + r * 0.12, 0, c.z + r * 0.18, r * 1.6);
      const mine = c.o === this.me;
      if (mine && rim < 16) { wm(ra, rim * 16, c.x, sy, c.z, sx * 1.085); ra[rim * 16 + 5] = sy * 1.085; rim++; }
      if (se.mesh.instanceColor) { const ic = se.mesh.instanceColor.array; ic[k16 * 3] = mine ? 1.14 : o.cr; ic[k16 * 3 + 1] = mine ? 1.14 : o.cg; ic[k16 * 3 + 2] = mine ? 1.14 : o.cb; } // mine: brighter snow; classic bots: their tint
      n++;
      if (o.hideT <= 0 && Math.abs(c.x - this.camX) < hx + 60 && c.z > zmin - 60 && c.z < zmax + 60) this.trails.sample(i, c.o, c.x, c.z, r, this.time);
    }
    for (let k = 0; k < 8; k++) { // swallowed balls: pulled into the mouth of their eater over 120 ms
      const G = this.gulps[k];
      if (G.t < 0) continue;
      G.t += dt; const u = G.t / 0.12, p = cells[G.c], o = owners[G.o];
      if (u >= 1 || !p.on) { G.t = -1; continue; }
      const q = G.r * (1 - 0.75 * u), se = this.skinEntry(o.skin), k16 = se.n++;
      wm(se.mesh.instanceMatrix.array, k16 * 16, G.x + (p.x - G.x) * u * u, q, G.z + (p.z - G.z) * u * u, q);
      if (se.mesh.instanceColor) { const ic = se.mesh.instanceColor.array; ic[k16 * 3] = o.cr; ic[k16 * 3 + 1] = o.cg; ic[k16 * 3 + 2] = o.cb; }
    }
    this.rimMesh.count = rim; this.rimMesh.visible = rim > 0; if (rim) this.rimMesh.instanceMatrix.needsUpdate = true;
    this.shadowMesh.count = n; this.shadowMesh.instanceMatrix.needsUpdate = true;
    for (let k = 0; k < this.skinList.length; k++) { const e = this.skinList[k]; // one update() per skin id per frame
      e.mesh.count = e.n; e.mesh.visible = e.n > 0;
      if (e.n > 0) { e.mesh.instanceMatrix.needsUpdate = true; if (e.mesh.instanceColor) e.mesh.instanceColor.needsUpdate = true; if (e.skin.update) { try { e.skin.update(dt, this.time, e.mesh, IDLE_RX); } catch (er) { e.skin.update = null; } } }
    }
  }

  wakeTick(dt, me) {
    const W = this.wk;
    this.wakeT -= dt;
    if (me.alive && me.boostT > 0 && this.wakeT <= 0) {
      this.wakeT = 0.035;
      const k = (this.wkN = (this.wkN + 1) % WAKE) * 4, side = (this.wkN % 3 - 1) * me.maxR * 0.5;
      W[k] = me.lx - me.ldx * me.maxR * 1.1 - me.ldz * side; W[k + 1] = me.lz - me.ldz * me.maxR * 1.1 + me.ldx * side; W[k + 2] = me.maxR * 0.55; W[k + 3] = WAKE_S;
    }
    const a = this.wakeMesh.instanceMatrix.array;
    let n = 0;
    for (let i = 0; i < WAKE; i++) {
      const k = i * 4;
      if (!(W[k + 3] > 0)) continue;
      W[k + 3] -= dt;
      const u = 1 - Math.max(0, W[k + 3]) / WAKE_S, q = W[k + 2] * (0.5 + 1.3 * u) * (1 - u * u);
      wm(a, n * 16, W[k], 0.45, W[k + 1], q); n++;
    }
    this.wakeMesh.count = n; this.wakeMesh.visible = n > 0; if (n) this.wakeMesh.instanceMatrix.needsUpdate = true;
  }

  renderEvents(dt, owners) {
    // storm
    const st = this.storm;
    const ql = this.qLv;
    this.stormA.visible = st.on; this.stormB.visible = st.on && ql < 2;
    if (st.on) {
      this.stormA.position.x = this.stormB.position.x = st.x; this.stormA.position.z = this.stormB.position.z = st.z;
      this.stormA.scale.set(st.r, 1, st.r); this.stormB.scale.set(st.r * 1.25, 1, st.r * 1.25);
      this.stormA.rotation.y += dt * 0.9; if (ql < 2) this.stormB.rotation.y -= dt * 0.55;
    }
    {
      const v = this.av, on = v.st > 0;
      this.avBand.visible = on; this.avWave.visible = v.st === 2;
      if (on) {
        const L = R * 2.6;
        this.avBand.position.set(-Math.sin(v.a) * v.off, 0.9, Math.cos(v.a) * v.off); this.avBand.rotation.y = -v.a; this.avBand.scale.set(L, 1, v.w * 2);
        this.avBand.material.opacity = v.st === 1 ? 0.18 + 0.2 * Math.abs(Math.sin(this.time * 6)) : 0.12;
        if (v.st === 2) { const s = v.s || 0; this.avWave.position.set(Math.cos(v.a) * s - Math.sin(v.a) * v.off, 12, Math.sin(v.a) * s + Math.cos(v.a) * v.off); this.avWave.rotation.y = -v.a; this.avWave.scale.set(46, 26, v.w * 2); }
      }
      const at = v.st === 1 ? 'ÇIĞ GELİYOR! ' + Math.max(1, Math.ceil(v.t)) : '';
      if (at !== this._avT) { this._avT = at; if (at) this.toast(at, 1100, P_DANGER); }
    }
    for (const f of this.forts) {
      const ho = f.own >= 0 ? owners[f.own] : null, col = ho ? ho.col : 0xffffff, k = Math.max(0.01, f.prog);
      { const held = ho && f.prog >= 1; if (held) f.pc = f.own; f.pa = clampN(f.pa + (held ? 1 : -1) * dt / (held ? 20 : 6), 0, 1);
        if (f.pa > 0 && f.pc >= 0 && this.qLv < 2) { f.paint.visible = true; f.paint.material.color.setHex(owners[f.pc].col); f.paint.material.opacity = 0.32 * f.pa; } else f.paint.visible = false; }
      f.fill.scale.set(k, 1, k); f.fill.material.color.setHex(ho ? col : 0xdff3ff);
      f.flag.material.color.setHex(ho ? col : 0xff4d4d); f.flag.position.y = 12 + 13 * (ho ? f.prog : 0);
      const a = ho ? accSuffix(ho.name) : '', txt = ho ? ho.name + (a.includes("'y") ? a.replace("'y", "'n") : a) + 'n KALESİ' : '';
      if (txt !== f.lbl) {
        f.lbl = txt; const g = f.tex.image.getContext('2d'); g.clearRect(0, 0, 512, 64);
        if (txt) { g.font = '900 40px "Trebuchet MS", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(10,30,60,0.92)'; g.strokeText(t(txt), 256, 34, 500); g.fillStyle = '#' + ('000000' + col.toString(16)).slice(-6); g.fillText(t(txt), 256, 34, 500); }
        f.tex.needsUpdate = true;
      }
      f.sp.visible = !!txt;
    }
    {
      const z = this.zn, on2 = z.st === 2, pu = 0.65 + 0.35 * Math.sin(this.time * 5);
      const zq = this.qLv;
      z.ring.visible = z.out.visible = on2; z.wall.visible = on2 && zq < 2; z.tgt.visible = z.st === 1; z.beam.visible = z.st > 0 && zq < 2; z.glow.visible = z.st > 0 && zq < 2;
      if (z.st > 0) {
        z.beam.position.x = z.glow.position.x = z.cx; z.beam.position.z = z.glow.position.z = z.cz; z.beam.material.opacity = 0.25 + 0.2 * pu; z.glow.scale.setScalar(0.8 + 0.3 * pu);
        if (on2) { const zm = this._zm || (this._zm = [z.ring, z.wall, z.out]); for (let q = 0; q < 3; q++) { const m = zm[q]; m.position.x = z.cx; m.position.z = z.cz; m.scale.set(z.r, 1, z.r); } z.ring.material.opacity = 0.6 + 0.4 * pu; }
        else { z.tgt.position.x = z.cx; z.tgt.position.z = z.cz; z.tgt.scale.set(z.rt, 1, z.rt); z.tgt.material.opacity = 0.35 + 0.6 * pu; }
      }
    }
  }

  renderTags(owners, me, camH, king) {
    // name tags (one instanced draw; own tag last so it sits on top)
    const woR = this.woVis();
    { const tm = this.tagMesh, ma = tm.instanceMatrix.array, sl = this.tagSlot.array, M = this._tm4, P = this._tp, S = this._ts; let n = 0;
      this._camera.getWorldQuaternion(this._tq);
      for (let k = 0; k <= NOWN; k++) {
        const i = k === NOWN ? this.me : k; if (k < NOWN && i === this.me) continue;
        const o = owners[i]; if (!o) continue;
        if (!o.alive || o.hid || (o.hideT > 0 && i !== this.me)) continue;
        const isM = i === this.me;
        if (!isM && woR && (o.lx - me.lx) * (o.lx - me.lx) + (o.lz - me.lz) * (o.lz - me.lz) > woR * woR) continue;
        const w = isM ? Math.max(o.maxR * 2.2, camH * 0.1) * 1.3 : Math.max(o.maxR * 2, camH * 0.09, camH * 121 / (this.sz.y || 800)), under = o.maxR * 1.1 + w * 0.14;   // (121: a 30 px atlas font lands at >= 13 px on screen)
        if (isM) P.set(o.lx, o.maxR + 0.3 + w * 0.18 + (o === king ? w * 0.35 : 0), o.lz - o.maxR * 1.9);   // (own tag sits above the ball on screen, not over its face)
        else P.set(o.lx, o.maxR - 0.515 * under, o.lz + 0.857 * under);   // (rival names under the ball: "down on screen" for this camera)
        S.set(w, w * 0.25, 1); M.compose(P, this._tq, S).toArray(ma, n * 16);
        sl[n * 2] = (i & 3) * 0.25; sl[n * 2 + 1] = 1 - ((i >> 2) + 1) * 0.0625; n++;
      }
      tm.count = n;
      if (n) { tm.instanceMatrix.clearUpdateRanges(); tm.instanceMatrix.addUpdateRange(0, n * 16); tm.instanceMatrix.needsUpdate = true; this.tagSlot.clearUpdateRanges(); this.tagSlot.addUpdateRange(0, n * 2); this.tagSlot.needsUpdate = true; }
      if (this.tagDirty && this.time - this.tagUpT > 0.25) { this.tagDirty = false; this.tagUpT = this.time; this.tagTex.needsUpdate = true; } // (one atlas upload per burst of joins)
    }
  }
  discover(me, king, camH) {
    const hud = this.hud, cam = this._camera, W = this.sz.x || 1, H = this.sz.y || 1;
    if (!cam) return;
    if (!this._seen) { try { this._seen = JSON.parse(localStorage.getItem('patpat.agar.seen') || '{}') || {}; } catch (e) { this._seen = {}; } this._dT = 0; }
    const v = this._pv3, play = this.state === 'play';
    let ar = this._kArrow;
    if (!ar) { ar = this._kArrow = document.createElement('div'); ar.textContent = '➤'; ar.style.cssText = 'position:absolute;left:0;top:0;font-size:26px;color:#ffd23a;text-shadow:0 2px 0 #3a2a00,0 0 8px #ffb400;pointer-events:none;opacity:0;font-weight:900;z-index:3'; hud.root.appendChild(ar); }
    let showAr = false;
    if (play && king && king.alive && king.id !== this.me) {
      v.set(king.lx, 0, king.lz).project(cam);
      const off = v.z > 1 || Math.abs(v.x) > 0.92 || Math.abs(v.y) > 0.88;
      if (off) {
        let dx = v.x, dy = v.y; if (v.z > 1) { dx = -dx; dy = -dy; }
        const k = Math.max(Math.abs(dx) / 0.9, Math.abs(dy) / 0.8, 1e-4), px = (dx / k * 0.5 + 0.5) * W, py = (-dy / k * 0.5 + 0.5) * H;
        ar.style.transform = 'translate(' + (px - 16) + 'px,' + (py - 16) + 'px) rotate(' + Math.atan2(-dy, dx) * 57.3 + 'deg)'; showAr = true;
      }
    }
    ar.style.opacity = showAr ? '1' : '0';
    // threat / prey cues
    { let TR = this._thr;
      if (!TR) { TR = this._thr = { rings: [], ars: [], gm: new THREE.RingGeometry(0.9, 1, 40).rotateX(-Math.PI / 2) }; }
      let ri = 0, ai = 0, near = 1;
      if (play && me.alive) {
        const mm = me.maxM, dg = Math.max(60, me.maxR * 7), woR = this.woVis();
        for (let k = 0; k < NOWN; k++) {
          const o = this.owners[k]; if (o === me || !o.alive || o.cellN < 1 || o.hideT > 0) continue;
          const dx = o.lx - me.lx, dz = o.lz - me.lz, d = Math.sqrt(dx * dx + dz * dz) - o.maxR - me.maxR;
          const thr = o.maxM > mm * EAT_K, prey = !thr && !o.boss && mm > o.maxM * EAT_K;
          if (!thr && !prey) continue;
          if (woR && d > woR) continue;   // (whiteout hides them)
          v.set(o.lx, 0, o.lz).project(cam);
          const off = v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1;
          if (off && !(thr && d <= dg)) continue;
          if (thr) near = Math.min(near, Math.max(0, d) / dg);
          if (!off) {
            let r = TR.rings[ri];
            if (!r) { r = TR.rings[ri] = new THREE.Mesh(TR.gm, new THREE.MeshBasicMaterial({ color: 0xff3a3a, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true })); this._scene.add(r); }
            r.visible = true; r.material.color.setHex(thr ? 0xff3a3a : 0x5cff8a); r.material.opacity = 0.9;
            r.position.set(o.lx, 0.5, o.lz); r.scale.setScalar(o.maxR * 1.12 + 1); ri++;
          }
          if (thr && ai < 3 && d <= dg) {
            v.set(o.lx, 0, o.lz).project(cam);
            if (v.z > 1 || Math.abs(v.x) > 0.92 || Math.abs(v.y) > 0.88) {
              let e = TR.ars[ai]; if (!e) { e = TR.ars[ai] = document.createElement('div'); e.style.cssText = 'position:absolute;left:0;top:0;font-size:22px;color:#ff3a3a;text-shadow:0 2px 0 #3a0000,0 0 8px #ff0000;pointer-events:none;font-weight:900;z-index:3;display:none'; e.textContent = '➤'; hud.root.appendChild(e); }
              let ex = v.x, ey = v.y; if (v.z > 1) { ex = -ex; ey = -ey; }
              const kk = Math.max(Math.abs(ex) / 0.9, Math.abs(ey) / 0.8, 1e-4), px = (ex / kk * 0.5 + 0.5) * W, py = (-ey / kk * 0.5 + 0.5) * H;
              e.style.display = 'block'; e.style.transform = 'translate(' + (px - 12) + 'px,' + (py - 12) + 'px) rotate(' + Math.atan2(-ey, ex) * 57.3 + 'deg)'; ai++;
            }
          }
        }
      }
      if (near < 1 && me.shield <= 0 && this.time >= this.hbAt) { this.hbAt = this.time + 0.3 + 0.7 * near; this.audio?.bump?.(0.25 + 0.55 * (1 - near)); } // a hunter is heard: a heartbeat that quickens as it closes in
      for (let q = ri; q < TR.rings.length; q++) TR.rings[q].visible = false;
      for (let q = ai; q < TR.ars.length; q++) TR.ars[q].style.display = 'none';
    }
    if (!play || this.time < this._dT) return;
    this._dT = this.time + 0.3;
    const seen = this._seen;
    if (!seen.king && king && king.alive && king.id !== this.me && this.hintVisible(king.lx, 0, king.lz)) this.addHint('king', 'KRAL ♛');
    if (!seen.bur) for (let b = 0; b < NBUR; b++) if (this.hintVisible(BUR[b].x, 0, BUR[b].z)) { this.addHint('bur', 'YUVA: saklan!'); break; }
    if (!seen.fort) for (const f of this.forts) if (this.hintVisible(f.x, 0, f.z)) { this.addHint('fort', 'KALE: ele geçir'); break; }
    if (!seen.crys) for (let q = 0; q < NVIR; q++) if (this.von[q] && this.hintVisible(this.vx[q], 0, this.vz[q])) { this.addHint('crys', 'KRİSTAL: büyükleri patlatır'); break; }
  }

  hintVisible(x, y, z) {
    const v = this._pv3.set(x, y, z).project(this._camera);
    return v.z < 1 && Math.abs(v.x) < 0.8 && Math.abs(v.y) < 0.8;
  }

  addHint(key, txt) {
    this._seen[key] = 1; try { localStorage.setItem('patpat.agar.seen', JSON.stringify(this._seen)); } catch (e) { /* ignore */ }
    this.toast(txt, BANNER_MS, P_MINOR);
  }

  tierBanner(t) {
    this.toast('🔼 ' + TIER_NAMES[t] + ' boyutu!' + (TIER_HINT[t] ? ' ' + TIER_HINT[t] : ''), 2000);
    this.camKick = 0.35;
    if (this.mp !== 'client') this.owners[this.me].xpRun += 25 * t;
    this.audio?.milestone?.(Math.min(6, t + 1));
    this.platform?.haptic?.('success');
  }

  /** per-frame watchers: terrain-entry sounds, size titles, storm rumble */
  watch(dt) {
    const me = this.owners[this.me];
    if (!me.alive || this.state !== 'play') this._pm = 0;
    if (me.alive && this.state === 'play') {
      const z = this.terrain.zone(me.lx, me.lz);
      if (z !== this.meZone) { this.meZone = z; if (z === Z_DEEP) this.snd('deep'); else if (z === Z_ICE || z === CUR_N || z === CUR_S) this.snd('slide'); }
      if (this._pm > 0 && me.mass < this._pm * 0.6 && this.time > (this._cbT || 0)) {
        this._cbT = this.time + 8;
        if (this.mp !== 'client') {
          me.shield = Math.max(me.shield, 4);
          const ux = me.cx, uz = me.cz, hex = FOOD_PAL[(Math.random() * FOOD_PAL.length) | 0];
          for (let k = 0; k < 14; k++) { const a = Math.random() * 6.2832, d = 8 + Math.random() * 10, px = ux + Math.cos(a) * d, pz = uz + Math.sin(a) * d; if (px * px + pz * pz < (R - 4) * (R - 4)) this.spawnPellet(px, pz, 2, hex); }
        }
        this.toast('TOPARLAN! 🛡️', BANNER_MS, P_EVENT);
      }
      this._pm = me.mass;
      while (this.msIdx < MS.length && me.mass >= MS[this.msIdx]) { this.toast('KÜTLE ' + MS[this.msIdx] + '! 🔥', 2000); this.pulseT = 0; this.camKick = Math.max(this.camKick, 0.28); this.audio?.milestone?.(Math.min(6, 2 + this.msIdx)); this.msIdx++; }
      const ct = tierOfM(me.mass);
      if (ct > this.cigTier) { this.cigTier = ct; this.tierBanner(ct); }
      const ti = titleOf(me.mass);
      if (ti > this.titleIdx) { this.titleIdx = ti; this.toast('★ ' + TITLES[ti][1] + '!'); this.audio?.milestone?.(Math.min(6, ti)); }
    }
    if (!me.alive) this.cigTier = 0;
    const st = this.storm;
    if (st.on && this.state !== 'title') {
      this.stormSndT -= dt;
      if (this.stormSndT <= 0) {
        this.stormSndT = 3;
        const v = clampN(1 - hyp(st.x - this.camX, st.z - this.camZ) / (st.r * 3.5), 0, 1);
        if (v > 0.05) this.audio?.arena?.('storm', v);
      }
    }
  }

  // ------------------------------------------------------------------ HUD
  buildHud() {
    const root = document.createElement('div');
    root.id = 'ag-root';
    root.className = 'ag-root';
    root.innerHTML =
      '<div class="ag-tl"><div class="ag-mass"><div class="r1"><b class="m">0</b><span class="ag-rank"><b>-</b></span></div><small class="tt"></small><div class="rg"><i></i></div><div class="ag-lvl"><span class="lv">Sv 1</span><div class="bar"><i></i></div></div></div>' +
      '<div class="ag-room"></div><div class="ag-bty"></div><div class="ag-chips"></div></div>' +
      '<div class="ag-tr"><div class="ag-lb"><div class="t"><span>LİDERLER</span><span class="ag-online"><span class="oi">🟢</span><span class="on">0</span></span><span class="tg">▾</span></div><div class="rows"></div></div><canvas class="ag-map" width="84" height="84"></canvas></div>' +
      '<div class="ag-mid"><div class="ag-goal">EN BÜYÜK OL</div><div class="ag-zn"></div><div class="ag-banner"><b></b><small></small></div><div class="ag-feed"></div></div>' +
      '<div class="ag-stick"><i></i></div><div class="ag-arrow" style="position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none;opacity:0;transition:opacity .4s"><div style="position:absolute;left:-14px;top:-150px;font-size:34px;color:#ffe066;opacity:.7">▲</div></div>' +
      '<div class="ag-btns"><button type="button" class="ag-act split" data-key="SPACE"><span>✂️</span><small>BÖL</small></button>' +
      '<button type="button" class="ag-act eject" data-key="Q"><span>❄️</span><small>FIRLAT</small></button>' +
      '<button type="button" class="ag-act boost" data-key="E"><span>🚀</span><small>HIZLAN</small><i class="cd"></i></button></div>';
    this.app.appendChild(root);
    const q = (s) => root.querySelector(s);
    const rows = [];
    const rowsEl = q('.rows');
    for (let i = 0; i < 6; i++) { const d = document.createElement('div'); d.className = 'row'; d.innerHTML = '<span class="n"></span><span class="v"></span>'; rowsEl.appendChild(d); rows.push(d); }
    const chips = [];
    for (let i = 0; i < 3; i++) { const d = document.createElement('div'); d.className = 'chip'; q('.ag-chips').appendChild(d); chips.push(d); }
    const feeds = [];
    for (let i = 0; i < 2; i++) { const d = document.createElement('div'); d.className = 'f'; q('.ag-feed').appendChild(d); feeds.push(d); }
    this.hud = {
      root, rows, chips, feeds, mass: q('.m'), tt: q('.tt'), rg: q('.rg'), rgBar: q('.rg i'), lv: q('.lv'), bar: q('.bar i'), online: q('.on'), room: q('.ag-room'), rank: q('.ag-rank b'), stick: q('.ag-stick'), knob: q('.ag-stick i'), toast: q('.ag-banner'), bty: q('.ag-bty'), oi: q('.ag-online .oi'), zn: q('.ag-zn'), lbBox: q('.ag-lb'), arrow: q('.ag-arrow'),
      map: q('.ag-map'), mctx: q('.ag-map').getContext('2d'), boost: q('.boost'), cd: q('.cd'), bsplit: q('.split'), beject: q('.eject'), btns: q('.ag-btns'),
    };
    { const w = document.createElement('div'); w.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;z-index:3;will-change:opacity'; root.appendChild(w); this.hud.wo = w; }
    { const w = document.createElement('div'); w.style.cssText = 'position:absolute;left:50%;top:46px;transform:translateX(-50%);width:min(300px,56vw);pointer-events:none;z-index:4;display:none;text-align:center;font:900 13px "Trebuchet MS",system-ui,sans-serif;color:#ffe9a8;text-shadow:0 1px 3px #000'; w.innerHTML = '<span>BOSS TOPU</span><div style="height:11px;margin-top:3px;border-radius:6px;background:rgba(20,10,40,.7);border:2px solid #ffd35a;overflow:hidden"><i style="display:block;height:100%;width:100%;background:linear-gradient(90deg,#b13cff,#ff4f86)"></i></div>'; root.appendChild(w); this.hud.bb = w; }
    if (window.innerWidth < 400) this.lbMini = true; // narrow phone: 3-row mini leaderboard (top 2 + you) instead of folding it
    else if (window.innerHeight < 640) { this.hud.lbBox.classList.add('col'); q('.ag-lb .tg').textContent = '▸'; } // short phone: leaderboard starts folded
    q('.ag-lb .t').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); const c = this.hud.lbBox.classList.toggle('col'); q('.ag-lb .tg').textContent = c ? '▸' : '▾'; });
    const press = (el, fn) => {
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.audio?.init?.(); fn(); });
    };
    // chat (log is always shown - bots talk too; online rooms offer quick phrases only, no free text)
    const chat = document.createElement('div');
    chat.className = 'ag-chat';
    chat.innerHTML = '<div class="ag-clog"></div><div class="ag-cpanel"><div class="ag-cq"></div></div><button type="button" class="ag-cbtn">💬</button>';
    root.appendChild(chat);
    const cl = chat.querySelector('.ag-clog'), cpanel = chat.querySelector('.ag-cpanel'), cbtn = chat.querySelector('.ag-cbtn');
    const cels = [];
    for (let i = 0; i < 6; i++) { const d = document.createElement('div'); d.className = 'ag-cl'; d.innerHTML = '<b></b><span></span>'; cl.appendChild(d); cels.push(d); }
    QUICK_CHAT.forEach((ph, qi) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = ph;
      b.addEventListener('click', () => { this.audio?.init?.(); this.sendChat(qi); });
      chat.querySelector('.ag-cq').appendChild(b);
    });
    cbtn.addEventListener('click', () => { this.audio?.init?.(); this.audio?.ui?.('click'); cpanel.classList.toggle('on'); });
    this.hud.chat = { root: chat, els: cels, btn: cbtn, panel: cpanel };
    // pause: a 44x44 top-left button (the old red top-centre MENU sat on the action); the card leaves or resumes. Solo freezes the match, online keeps running
    const pz = document.createElement('button');
    pz.type = 'button'; pz.className = 'icon-btn ag-pz'; pz.textContent = '❚❚'; pz.setAttribute('aria-label', 'Durdur');
    pz.style.cssText = 'position:absolute;top:calc(var(--sat,0px) + 8px);left:10px;width:44px;height:44px;z-index:5;padding:0;font-size:17px;';
    pz.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.audio?.init?.(); this.audio?.ui?.('click'); this.setPaused(true); });
    root.appendChild(pz);
    this.hud.quit = pz;
    this._escKey = (e) => { if (e.key === 'Escape' && !this.disposed) { e.preventDefault(); this.onBack(); } };
    window.addEventListener('keydown', this._escKey);
    press(this.hud.boost, () => this.doBoost());
    press(this.hud.bsplit, () => this.doSplit());
    press(this.hud.beject, () => this.doEject());
  }

  duelHud() {
    const D = this.duel, h = this.hud;
    if (!h.duelEl) {
      const w = document.createElement('div'); w.style.cssText = 'position:absolute;left:50%;top:38%;transform:translateX(-50%);width:min(220px,50vw);pointer-events:none;z-index:4;display:none;text-align:center;font:900 12px "Trebuchet MS",system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000';
      w.innerHTML = '<span>GÜREŞ</span><div style="position:relative;height:10px;margin-top:2px;border-radius:6px;background:#e8584a;border:2px solid #fff;overflow:hidden"><i style="display:block;height:100%;width:50%;background:#4ab0ff"></i></div><div style="display:flex;justify-content:space-between;font-size:10px"><b></b><b></b></div>';
      h.root.appendChild(w); h.duelEl = w; h.duelBar = w.querySelector('i'); h.duelN = w.querySelectorAll('b');
      const rg = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd35a, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false }));
      rg.position.y = 0.8; rg.renderOrder = 6; rg.visible = false; this._scene.add(rg); h.duelRing = rg;
    }
    const on = D.on && this.state === 'play';
    h.duelEl.style.display = on ? 'block' : 'none'; h.duelRing.visible = on;
    if (!on) return;
    const oa = this.owners[D.a], ob = this.owners[D.b];
    h.duelRing.position.x = D.cx; h.duelRing.position.z = D.cz; h.duelRing.scale.setScalar(D.r);
    h.duelBar.style.width = ((D.s + 1) * 50).toFixed(0) + '%';
    hudText(h.duelN[0], oa.name); hudText(h.duelN[1], ob.name);
  }

  updateHud(dt) {
    const h = this.hud, me = this.owners[this.me];
    this.duelHud();
    this.hudT -= dt; this.lbT -= dt; this.mapT -= dt;
    this._ageT = this.state === 'play' ? (this._ageT || 0) + dt : 0;
    const early = this.state === 'play' && this._ageT < 10;      // the first 10 s: only the mass, the goal and the buttons (no LEADERS / minimap)
    if (early !== this._early) { this._early = early; h.root.classList.toggle('early', early); }
    if (this.state === 'play' && !this.tipDone) {
      if (this.tipT === 0 && (parseInt(lsGet(TIP_KEY, '0'), 10) || 0) >= 2) this.tipDone = true;
      else {
        if (this.tipT === 0) { this.toast(KEYS ? 'Fareyle yön ver · küçüğü ye, büyükten kaç' : 'Sürükle: yön · küçüğü ye, büyükten kaç', BANNER_MS, P_EVENT); lsSet(TIP_KEY, String((parseInt(lsGet(TIP_KEY, '0'), 10) || 0) + 1)); if (lsGet(TIP_KEY + '.v', '') !== '1') { lsSet(TIP_KEY + '.v', '1'); this.toast('❄ Buz dikeni büyükleri böler', BANNER_MS, P_MINOR); } }
        this.tipT += dt;
        if (this.tipT >= 30) this.tipDone = true;
      }
    }
    if (this.state === 'play' && me.alive && this.time - me.t0 < 60) {
      if (this.arrT === undefined || this.time - this.arrT > 0.35) {
        this.arrT = this.time; let bd = 160, tx = 0, tz = 0, f = false;
        for (let k = 0; k < NOWN; k++) { const o = this.owners[k]; if (o === me || !o.alive || o.mass > me.mass * 0.8) continue; const d = hyp(o.cx - me.cx, o.cz - me.cz); if (d < bd) { bd = d; tx = o.cx - me.cx; tz = o.cz - me.cz; f = true; } }
        if (!f) { bd = 260; for (let i = FOOD; i < FT; i++) { if (this.fv[i] < 2) continue; const d = hyp(this.fx[i] - me.cx, this.fz[i] - me.cz); if (d > 12 && d < bd) { bd = d; tx = this.fx[i] - me.cx; tz = this.fz[i] - me.cz; f = true; } } }
        if (!f) { let sx = 0, sz = 0, n = 0; for (let k = 0; k < 160; k++) { const i = (Math.random() * FOOD) | 0; if (this.fv[i] <= 0) continue; const d = hyp(this.fx[i] - me.cx, this.fz[i] - me.cz); if (d < 30 || d > 320) continue; sx += this.fx[i] - me.cx; sz += this.fz[i] - me.cz; n++; } if (n) { tx = sx; tz = sz; f = true; } }
        this.arrOn = f; if (f) this.arrAng = Math.atan2(tx, -tz);
      }
      h.arrow.style.opacity = this.arrOn ? '0.9' : '0'; h.arrow.style.transform = 'rotate(' + (this.arrAng || 0) + 'rad)';
    } else if (this.arrOn) { this.arrOn = false; h.arrow.style.opacity = '0'; }
    this.bannerTick(); this.matesTick(me);
    if (this.feedDirty || this.hudT <= 0) {
      // first 10 s of a run: no chat / kill feed, only the steer hint
      for (let i = 0; i < 2; i++) { const f = this.feed[i + 2], e = h.feeds[i]; const on = f.until > this.time && this.time - me.t0 >= 10; if (e._t !== f.t || e._on !== on) { e.textContent = on ? f.t : ''; e.style.opacity = on ? '1' : '0'; e._t = f.t; e._on = on; } }
      this.feedDirty = false;
    }
    if (this.lbT <= 0) {
      this.lbT = 0.25;
      let n = 0;
      for (let i = 0; i < NOWN; i++) if (this.owners[i].alive && !this.owners[i].boss) this.lb[n++] = this.owners[i];
      this.lbN = n; this.lb.length = n;
      this.lb.sort(this._lbCmp);
      { const k0 = this.lb[0]; this.king = k0 && n >= 3 && k0.mass > 60 ? k0 : null; this.kingId = this.king ? this.king.id : -1;
        if (this.kingId !== this.prevKing) { if (this.state === 'play' && me.alive) { if (this.kingId === this.me) { this.toast('TAHTA OTURDUN ♛', BANNER_MS, P_SWALLOW, 'Herkes seni avlıyor'); this.audio?.milestone?.(4); this.pulseT = 0; } else if (this.prevKing === this.me) this.pushFeed('Tahtı kaybettin ♛', true); } this.prevKing = this.kingId; }
        const un = !!(this.king && me.alive && this.state === 'play' && this.king !== me && me.mass < this.king.mass * 0.3); // comeback help for small players
        if (un && !this.under) this.pushFeed('TOPARLANMA: yem +%35, hız +%5', true);
        this.under = un; }
      let myRank = -1;
      for (let i = 0; i < n; i++) if (this.lb[i] === me) { myRank = i; break; }
      const cut = this.lbMini ? 2 : 5;
      for (let i = 0; i < 5; i++) {
        const r = h.rows[i], o = i < cut ? this.lb[i] : null;
        if (o) { r.style.display = 'flex'; r.classList.toggle('me', o === me); hudText(r.children[0], (i + 1) + '. ' + (o === this.king ? '👑 ' : o.id === this.rival ? '⚔ ' : '') + this.icon(o) + o.name); hudText(r.children[1], fmtM(o.mass)); } else r.style.display = 'none';
      }
      const yr = h.rows[5];
      if (myRank >= cut) { yr.style.display = 'flex'; yr.classList.add('me'); hudText(yr.children[0], (myRank + 1) + '. ' + me.name); hudText(yr.children[1], fmtM(me.mass)); } else yr.style.display = 'none';
      if (myRank >= 0 && this.state === 'play') {
        if (myRank < this.prevRank && this.prevRank < 99) { const row = myRank < cut ? h.rows[myRank] : yr; if (row.animate) row.animate([{ background: 'rgba(255,224,102,0.9)' }, { background: 'rgba(255,224,102,0)' }], { duration: 900 }); }
        this.prevRank = myRank;
      } else this.prevRank = 99;
      if (this.state === 'play' && this.lb[0]) { this.sumT += 0.25; if (this.sumT >= 300) { this.sumT = 0; this.toast('En büyük: ' + this.lb[0].name + ' · Sen: ' + (myRank >= 0 ? '#' + (myRank + 1) : '-')); } }
      {
        hudText(h.rank, myRank >= 0 ? '#' + (myRank + 1) + '/' + n : '-');
        let g = '0%'; // progress bar toward the next rank
        if (me.alive && this.state === 'play') { if (myRank > 0) g = clampN(me.mass / Math.max(1, this.lb[myRank - 1].mass) * 100, 0, 100).toFixed(0) + '%'; else if (myRank === 0) g = '100%'; }
        if (h.rgBar.style.width !== g) h.rgBar.style.width = g; }
      hudText(h.oi, this.mp ? '🟢' : '🤖'); // solo: bots, not people online
      hudText(h.online, String(this.mp === 'host' && this.net ? this.net.clients.size + 1 : this.mp ? this.humans : this.presentCount())); // online: people, not bots
      if (myRank >= 0 && this.state === 'play' && myRank + 1 < me.bestRank) me.bestRank = myRank + 1;
      if (myRank >= 0 && this.state === 'play' && me.alive) {
        const rk = myRank + 1, rb = this.rankBest === undefined ? 99 : this.rankBest;
        const ms = rk <= 1 ? 1 : rk <= 5 ? 5 : rk <= 10 ? 10 : 0; this.msDone = this.msDone || {};
        if (ms && !this.msDone[ms] && this.time - me.t0 > 15) { for (const q of [1, 5, 10]) if (q >= ms) this.msDone[q] = 1; this.audio?.milestone?.(ms === 1 ? 4 : 2); if (this.mp !== 'client') for (let i = 0; i < CAP; i++) { const cc = this.cells[i]; if (cc.on && cc.o === this.me) { cc.m = Math.min(MAXM, cc.m + (ms === 1 ? 30 : ms === 5 ? 20 : 12)); break; } } }
        if (rk < rb) { if (rb < 99 && this.time - (this.lastRankToast || 0) > 3) { this.lastRankToast = this.time; this.audio?.milestone?.(2); } this.rankBest = rk; }
      }
    }
    if (this.hudT <= 0) {
      this.hudT = 0.1;
      const mv = me.alive ? me.mass : 0;
      if (mv > (this._lm || 0) + 0.9) {
        if (h.pulse) { h.pulse.currentTime = 0; h.pulse.play(); }
        else if (h.mass.animate) h.pulse = h.mass.animate([
          { transform: 'scale(1.25)', color: '#ffe066', easing: 'ease' }, { offset: 0.7, transform: 'none' }, {}
        ], 500);
      }
      this._lm = mv;
      hudText(h.mass, fmtM(mv));
      hudText(h.tt, t(TITLES[titleOf(mv)][1]) + ' · ' + t(TIER_NAMES[tierOfM(mv)])); // each part separately: the joined string has no dictionary entry
      const ch = h.chat;
      ch.btn.style.display = this.mp ? '' : 'none';
      h.root.classList.toggle('ag-solo', !this.mp);
      if (!this.mp) ch.panel.classList.remove('on');
      if (this.chatDirty) {
        const L = this.chatLog;
        for (let i = 0; i < 6; i++) { const e = ch.els[i], m = L[L.length - 6 + i]; if (m) { hudText(e.children[0], m.n + ': '); e.children[0].style.color = '#' + ('000000' + m.c.toString(16)).slice(-6); hudText(e.children[1], m.x); } else { hudText(e.children[0], ''); hudText(e.children[1], ''); } }
        this.chatDirty = false;
      }
      for (let i = 0; i < 6; i++) { const m = this.chatLog[this.chatLog.length - 6 + i]; ch.els[i].style.opacity = m && this.time - me.t0 >= 10 ? clampN((m.until - this.time) / 1.5, 0, 1).toFixed(2) : '0'; }
      if (this.mp && this.net) { const hn = this.mp === 'host' ? this.net.clients.size + 1 : this.humans; h.room.style.display = ''; let team = 0; if (this.rm && this.rm.tm) for (const o of this.owners) if (!o.bot || o.human) team += o.mass; hudText(h.room, (this.rm && !this.matchDone ? '⏱ ' + fmtT(Math.max(0, this.rm.s)) + ' · ' : '') + (this.rm && this.rm.tm ? '🤝 ' + fmtM(team) : (this.net.pub === false ? '🔒 ' : this.net.pub ? '🌐 ' : '') + '👤' + hn + '/' + MAX_HUMANS)); }   // (short: the code is on the pause card) else { h.room.style.display = ''; hudText(h.room, (this.match && !this.matchDone && this.state !== 'title' ? '⏱ ' + fmtT(Math.ceil(Math.max(0, this.match.t))) + ' · ' : '') + (me.prot && me.shield > 0 ? '🛡 ' + fmtT(Math.ceil(me.shield)) : this.match ? '🤖' : t('🤖 Botlarla'))); }   // timer + shield in ONE pill (short: '⏱ 3:57 · 🤖')
      { const b = this.bty, s = b && this.state !== 'title' ? (b.done ? '✔ ' : '🎯 ') + t(BTY[b.k][0]) + (b.done ? '' : ' ' + Math.floor(b.v) + '/' + BTY[b.k][1]) : ''; if (h.bty._t !== s) { h.bty._t = s; h.bty.textContent = s; h.bty.style.display = s ? '' : 'none'; } }
      const xp = this.xp + me.xpRun, lv = lvlOf(xp), lo = 60 * (lv - 1) * (lv - 1), hi = 60 * lv * lv;
      hudText(h.lv, 'Sv ' + lv);
      h.bar.style.width = clampN(((xp - lo) / (hi - lo)) * 100, 0, 100).toFixed(0) + '%';
      if (lv > this.lastLevel && this.state === 'play') this.audio?.milestone?.(Math.min(6, lv));
      this.lastLevel = lv;
      // chips
      let ci = 0;
      for (let i = 0; i < 3; i++) {
        const t = i === 0 ? me.magnet : i === 1 ? me.shield : me.speed, d = PUP_TYPES[i];
        if (t > 0 && t < 999 && !(i === 1 && me.prot)) { const c = h.chips[ci++]; c.style.display = 'block'; hudText(c, d.emoji + ' ' + Math.ceil(t) + 's'); c.style.fontSize = ''; }
      }
      for (; ci < 3; ci++) h.chips[ci].style.display = 'none';
      const cd = me.boostCd > 0 ? me.boostCd / (me.boostCdMax || 2.4) : 0;
      if (cd !== this._cd) { this._cd = cd; h.cd.style.height = (cd * 100).toFixed(0) + '%'; }
    }
    {
      const z = this.zn; let txt = '', out = false;
      if (z.st === 1) txt = '❄ BUZ ÇEMBERİ! Çember ' + Math.ceil(z.t) + ' sn sonra daralıyor';
      else if (z.st === 2) { out = me.alive && hyp(me.cx - z.cx, me.cz - z.cz) > z.r; if (out) txt = '⚠ ÇEMBERİN DIŞINDASIN! Kütle eriyor'; else txt = '❄ Çemberin içinde kal · ' + Math.max(1, Math.ceil(this.match ? this.match.t : 60 - z.t)) + ' sn'; }
      if (txt !== h.zn._t) { h.zn._t = txt; h.zn.textContent = txt; h.zn.classList.toggle('out', out); }
    }
    if (this.mapT <= 0) { this.mapT = 0.2; this.drawMap(); }
  }

  drawMap() {
    const g = this.hud.mctx, W = 84, c0 = W / 2, sc = (W / 2 - 3) / R;
    g.clearRect(0, 0, W, W);
    const me = this.owners[this.me];
    const T = this.terrain;
    // static layer (disc, ice, deep snow, patches, burrows) is cached on an offscreen canvas; rebuilt only when the terrain seed changes
    if (!this._mapBg || this._mapSeed !== this.seed) { // (setMap also clears it)
      const bc = this._mapBg || (this._mapBg = document.createElement('canvas'));
      bc.width = bc.height = W; const b = bc.getContext('2d'); b.clearRect(0, 0, W, W);
      b.fillStyle = 'rgba(20,50,95,0.55)'; b.beginPath(); b.arc(c0, c0, c0 - 1, 0, 6.2832); b.fill();
      b.fillStyle = 'rgba(140,215,255,0.35)';
      this.mapScene.paintMap(b, c0, sc);
      for (let i = 0; i < T.nIce; i++) { b.beginPath(); b.arc(c0 + T.ice[i * 3] * sc, c0 + T.ice[i * 3 + 1] * sc, Math.max(1, T.ice[i * 3 + 2] * sc), 0, 6.2832); b.fill(); }
      b.fillStyle = 'rgba(255,255,255,0.22)';
      for (let i = 0; i < T.nDeep; i++) { b.beginPath(); b.arc(c0 + T.deep[i * 3] * sc, c0 + T.deep[i * 3 + 1] * sc, Math.max(1, T.deep[i * 3 + 2] * sc), 0, 6.2832); b.fill(); }
      if (this.patches) for (const p of this.patches) { b.fillStyle = '#' + ('000000' + p[3].toString(16)).slice(-6); b.globalAlpha = 0.28; b.beginPath(); b.arc(c0 + p[0] * sc, c0 + p[1] * sc, Math.max(1, p[2] * sc), 0, 6.2832); b.fill(); }
      b.globalAlpha = 1; b.fillStyle = '#1a2a4a'; b.strokeStyle = '#eaf6ff'; b.lineWidth = 1;
      for (let k = 0; k < NBUR; k++) { b.beginPath(); b.arc(c0 + BUR[k].x * sc, c0 + BUR[k].z * sc, 2, 0, 6.2832); b.fill(); b.stroke(); }
      this._mapSeed = this.seed;
    }
    g.drawImage(this._mapBg, 0, 0);
    if (this.revId >= 0 && this.time < (this.revT || 0)) { const ro = this.owners[this.revId]; if (ro && ro.alive) { const rx = c0 + ro.cx * sc, rz = c0 + ro.cz * sc; g.fillStyle = '#ff2a2a'; g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.arc(rx, rz, 3.2, 0, 6.2832); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '700 7px sans-serif'; g.textAlign = 'center'; g.fillText(t('İNTİKAM'), Math.min(W - 16, Math.max(16, rx)), Math.max(8, rz - 5)); g.textAlign = 'start'; } }
    const wr = this.wo.k > 0.35 && me.alive ? Math.max(6, this.woVis() * sc * 1.3) : 0;
    if (wr) { g.save(); g.beginPath(); g.arc(c0 + me.cx * sc, c0 + me.cz * sc, wr, 0, 6.2832); g.clip(); }
    if (this.rain.st) { const rx = c0 + this.rain.x * sc, rz = c0 + this.rain.z * sc, pu = 0.6 + 0.4 * Math.sin(this.time * 8); g.strokeStyle = this.rain.st === 1 ? 'rgba(255,220,60,' + pu + ')' : '#ffd23f'; g.fillStyle = 'rgba(255,210,60,0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(rx, rz, Math.max(5, 65 * sc), 0, 6.2832); g.fill(); g.stroke(); }
    if (this.storm.on) { g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1.5; g.beginPath(); g.arc(c0 + this.storm.x * sc, c0 + this.storm.z * sc, this.storm.r * sc, 0, 6.2832); g.stroke(); }
    if (this.zn.st > 0) { const z = this.zn; g.strokeStyle = z.st === 1 ? '#ff6b5e' : '#6ff2ff'; g.lineWidth = 1.5; g.beginPath(); g.arc(c0 + z.cx * sc, c0 + z.cz * sc, (z.st === 1 ? z.rt : z.r) * sc, 0, 6.2832); g.stroke(); }
    for (const f of this.forts) if (f.pa > 0 && f.pc >= 0) { g.fillStyle = '#' + ('000000' + this.owners[f.pc].col.toString(16)).slice(-6); g.globalAlpha = 0.35 * f.pa; g.beginPath(); g.arc(c0 + f.x * sc, c0 + f.z * sc, PAINT_R * sc, 0, 6.2832); g.fill(); g.globalAlpha = 1; }
    for (const f of this.forts) {
      const fo = f.own >= 0 ? this.owners[f.own] : null;
      g.fillStyle = fo ? '#' + ('000000' + fo.col.toString(16)).slice(-6) : 'rgba(255,255,255,0.5)'; g.strokeStyle = '#fff'; g.lineWidth = 1;
      g.beginPath(); g.rect(c0 + f.x * sc - 4, c0 + f.z * sc - 4, 8, 8); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.arc(c0 + f.x * sc, c0 + f.z * sc, 7, 0, 6.2832); g.stroke();
    }
    if (this.town.busy()) { const x = c0 + this.town.x * sc, y = c0 + this.town.z * sc; g.fillStyle = '#ffc84a'; g.strokeStyle = '#17345c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 6, y - 1); g.lineTo(x + 4, y - 1); g.lineTo(x + 4, y + 5); g.lineTo(x - 4, y + 5); g.lineTo(x - 4, y - 1); g.lineTo(x - 6, y - 1); g.closePath(); g.fill(); g.stroke(); }
    for (let i = 0; i < NOWN; i++) {
      const o = this.owners[i];
      if (!o.alive || o === me || o.hideT > 0 || o.hid) continue;
      if (wr && hyp(o.cx - me.cx, o.cz - me.cz) * sc > wr) continue;
      g.fillStyle = o.mass > me.mass * EAT_K && me.alive ? '#ff6b6b' : '#d8ecff';
      const s = 1.2 + Math.min(2.2, Math.log10(o.mass + 1) * 0.6);
      g.fillRect(c0 + o.cx * sc - s / 2, c0 + o.cz * sc - s / 2, s, s);
    }
    if (me.alive) { g.fillStyle = '#ffe066'; g.beginPath(); g.arc(c0 + me.cx * sc, c0 + me.cz * sc, 3, 0, 6.2832); g.fill(); }
    if (wr) { g.restore(); g.fillStyle = 'rgba(225,238,255,0.55)'; g.beginPath(); g.arc(c0, c0, c0 - 1, 0, 6.2832); g.arc(c0 + me.cx * sc, c0 + me.cz * sc, wr, 0, 6.2832, true); g.fill('evenodd'); }
    const kg = wr ? null : this.king;
    if (kg && kg.alive) { g.font = '900 11px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = '#5a3a00'; g.fillStyle = '#ffd23a'; g.strokeText('\u265B', c0 + kg.cx * sc, c0 + kg.cz * sc - 4); g.fillText('\u265B', c0 + kg.cx * sc, c0 + kg.cz * sc - 4); }
  }
}
