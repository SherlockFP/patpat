import { installI18n } from "./i18n.js";
import './fullscreen.js';
installI18n();
import * as THREE from 'three';
import './style.css';
import './menus.css';   // (the lobby and wardrobe styles are real stylesheets, not JS strings: node checks import menus.js / shop.js, so the CSS is pulled in here)
import './shop.css';
import { CFG, camGrowZ, camGrowFov } from './config.js';
import { buildPropLibrary } from './props.js';
import { World, clamp } from './world.js';
import { Ball } from './ball.js';
import { Fx } from './fx.js';
import { SpeedCues, calmMotion } from './speedcues.js';
import { Input } from './input.js';
import { UI, fmtTons, fmtN } from './ui.js';
import { setShareContext, shareCard } from './sharecard.js';
import { audio } from './audio.js';
import { platform, notify } from './platform.js';
import { save, CIG_LEVELS } from './save.js';
import { dailySeed, dailyNumber } from './rng.js';
import { PostFX, VISUAL_MODES, SU, patchMaterial, makeGovernor } from './shaders.js';
import { makeSkin, disposeSkin, trailStyle, setGoldBall } from './skins.js';
import { BallRig } from './ballrig.js';
import { createReact } from './ballreact.js';
import { Scenery, themeForLevel, themeById, skyOfTheme, SKY_CYCLE } from './scenery.js';
import { loadModels, loadKitsFor } from './assets.js';
import { applyKits } from './kitlib.js';
import { cigFraming } from './cigcam.js';
import { loadGlbs } from './glb.js';
import { meta } from './meta.js';
import { createMenus } from './menus.js';
import { Village, villageState } from './village.js';
import { affordItem, nextGoal } from './menus.js';   // (the wardrobe, shop.js, is a lazy chunk: openWardrobe imports it)
import { levelById, evalGoals, countStars } from './campaign.js';
import { setIcon } from './uiicons.js';
import { NET_LOCAL } from './agar/proto.js';
import { t as tr } from './i18n.js';
import { dagPlan, kabusPlan, DAG_COUNT, KABUS_COUNT, evalStars, validatePlan, fmtD } from './cigplan.js';
// (the save file decides how many mountains can be unlocked / recorded: never offer one it cannot store)
const MAX_DAG = Math.min(DAG_COUNT, CIG_LEVELS);
// YETİ RUSH (the runner) is loaded on demand (keeps the first load small and ÇIĞ SONSUZ independent of it).
let Runner = null;
// The ÇIĞ rules (cigplus.js) are lazy: the lobby needs none of them. Fetched right after the menu is up; a mode tapped sooner waits for them.
let CigPlus = null, CigGame = null, POWERS = null, rulesP = null;
const loadRules = () => rulesP || (rulesP = import('./cigplus.js').then((m) => { ({ CigPlus, CigGame, POWERS } = m); }, (e) => { rulesP = null; throw e; }));
const afterRules = (fn) => { const my = newStart(); menus.closeAll(); loadRules().then(() => { if (my === startGen) fn(); }, (e) => { console.error(e); ui.toast('Dağ yüklenemedi'); }); };
let music = { duck() {}, setMuted() {}, suspend() {}, resume() {} };
async function loadEndless() {
  if (Runner) return;
  const [r, mu, sz] = await Promise.all([import('./runner/runner.js'), import('./runner/music.js'), import('./runner/secretzones.js'), import('./runner/runner.css')]);
  if (!zones) zones = new sz.SecretZones({ renderer, scene, camera, post, gov });      // GİZLİ BÖLGE: rare look-only secret zones in YETİ RUSH (only matters once a run exists)
  Runner = r.Runner;
  try { menus.refresh?.(); } catch { /* menus not built yet */ }   // BÖLÜM N'DEN BAŞLA needs the runner's static helper
  music = mu.music;
  syncMusicMute();
}
// music is silent when EITHER the music toggle or the sound toggle is off
function syncMusicMuteOnly() { music.setMuted(!musicOn || audio.isMuted()); }
function syncMusicMute() {
  syncMusicMuteOnly();
  if (musicOn && !audio.isMuted() && G.state === 'menu') startMenuMusic();
}
// lobby theme: the music chunk (not the runner: a menu-only session never downloads it) is lazy, so it may arrive after the player already left the menu; every way out of the menu bumps the token
let menuMusicTok = 0;
function startMenuMusic() {
  const tok = ++menuMusicTok;
  if (!musicOn || audio.isMuted()) return;
  import('./runner/music.js').then((mu) => { music = mu.music; syncMusicMuteOnly(); if (tok === menuMusicTok && G.state === 'menu' && musicOn && !audio.isMuted()) { music.start('menu', 88); music.setIntensity(0.85); } }).catch(() => {});
}
function stopMenuMusic() { menuMusicTok++; modeOn = false; music.stop?.(); }

// ÇIĞ and Arena music (the runner starts its own). Same lazy chunk and token as the lobby theme: the latest request wins.
const BPM = { cig: 104, cigmoll: 100, kasaba: 108, arena: 118 };
let modeOn = false, modePend = -1, modeStyle = '', arenaDuck = false, waveDipAt = 0;
function modeMusic(style, bpm = BPM[style]) {
  const tok = ++menuMusicTok;
  if (!musicOn || audio.isMuted()) return;
  modePend = tok;
  import('./runner/music.js').then((mu) => {
    if (tok !== menuMusicTok || !musicOn || audio.isMuted()) return;
    music = mu.music;
    syncMusicMuteOnly();
    music.start(style, bpm);
    modeOn = true; modeStyle = style; arenaDuck = false;
  }).catch(() => { modePend = -1; });
}
// Once a tick: the style follows the run (town, KABUS), the intensity follows the ball, the result and every exit end it.
function syncModeMusic() {
  let want = null;
  if (G.mode === 'cig') { if (G.state === 'play' || G.state === 'end') want = G.finalBroken && G.lv?.town ? 'kasaba' : G.lv?.kabus ? 'cigmoll' : 'cig'; }
  else if (G.mode === 'agar') { if (agar && agar.state === 'play' && !agar.matchDone) want = 'arena'; }
  else return;
  if (G.state === 'menu') return;
  if (!want) { if (modeOn) stopMenuMusic(); return; }
  if (!musicOn || audio.isMuted()) return;
  if (!modeOn || !music.running) { if (modePend !== menuMusicTok) modeMusic(want); return; }
  if (modeStyle !== want) { modeStyle = want; music.setStyle(want); music.setBpm(BPM[want]); }
  if (want === 'arena') {
    const d = !!agar.pauseEl;
    if (d !== arenaDuck) { arenaDuck = d; music.duck(d); }
    music.setIntensity(agar.musicK?.() ?? 0.6);
    return;
  }
  const L = G.lv, boss = plus?.bossFx && !plus.bossFx.dead && game?._inArena?.();
  music.setIntensity(boss || (L?.town && ball.d >= L.town.d0) ? 1 : 0.35 + 0.5 * clamp(ball.r / (L?.rEnd || 20), 0, 1));
  const gates = G.gatesBroken | 0;
  if (gates > G.gateHeard) music.stinger('portal');
  G.gateHeard = gates;
  if (game?.wave.on && performance.now() > waveDipAt) { waveDipAt = performance.now() + 300; globalThis.__cigMusicDip?.(0.35, 0.4); }   // the avalanche is heard over the music
}

const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug');
let AUTO = params.has('auto');
const MAX_LEVEL = 99;

// ---------- renderer / scene ----------
const canvas = document.getElementById('c');
// Test browsers (navigator.webdriver) and software GL (SwiftShader / llvmpipe: the "GPU" is the CPU) get the cheapest settings from the start:
// no MSAA, pixel ratio 1 (0.5 on software GL), "lite" extras off. Real phones get MSAA at a pixel ratio of at most 2 (1.75 on a mid-range GPU) and the ladder below.
const HQ = DEBUG && params.has('hq');   // ?debug&hq: art screenshots at full phone quality, even on a test browser (slow there)
const AUTOMATED = !HQ && !!(typeof navigator !== 'undefined' && navigator.webdriver);
// (the GPU name must be known before the context exists: MSAA is a context creation flag)
const GPU = (() => {
  try {
    const gl = document.createElement('canvas').getContext('webgl'), e = gl.getExtension('WEBGL_debug_renderer_info');
    const r = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return r;
  } catch { return ''; }
})();
const SOFTWARE_GL = !HQ && /swiftshader|llvmpipe|software|basic render/i.test(GPU);
const MID_GPU = /Adreno \(TM\) [1-6]\d\d|Mali-G(3|5|6|7)\d|Mali-T\d|PowerVR/.test(GPU);
const AA = !SOFTWARE_GL && !AUTOMATED;
const dprMax0 = AUTOMATED ? 1 : Math.min(window.devicePixelRatio || 1, 2);
const dprMax = SOFTWARE_GL ? (AUTOMATED ? 0.5 : 1) : AA && MID_GPU ? Math.min(dprMax0, 1.75) : dprMax0;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: AA, powerPreference: 'high-performance' });
renderer.debug.checkShaderErrors = DEBUG || import.meta.env.DEV;   // (the status query after every link is a sync GPU round trip: release builds skip it)
// Adaptive quality (makeGovernor, shaders.js): the resolution never changes. When the mean frame time of a 2 s window is above ADAPT_DOWN_MS only the
// optional extras go ("lite": no contact shadow / glitter / streaks); a few calm windows below ADAPT_UP_MS bring them back.
// The choice that held for 30 s is saved (patpat.q) and is the next launch's start.
const ADAPT_DOWN_MS = 21, ADAPT_UP_MS = 17.5, Q_KEY = 'patpat.q';
let qLite = false;
try { qLite = !!JSON.parse(localStorage.getItem(Q_KEY))?.lite; } catch { /* ignore */ }
const gov = makeGovernor({ dprMax, dprMin: dprMax, downMs: ADAPT_DOWN_MS, upMs: ADAPT_UP_MS, start: qLite && !HQ ? 1 : 0 });
const dpr = dprMax;
renderer.setPixelRatio(dpr);

const HORIZON = 0xdcefff;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(HORIZON, 90, 340);
scene.background = new THREE.Color(HORIZON);

// (No sky dome or lights here: the ÇIĞ slope gets its own from scenery.js, the YETİ RUSH world from Environment in runner/biomes.js.)

const camera = new THREE.PerspectiveCamera(60, 1, 0.5, 2600);
setShareContext({ renderer, scene, camera });
const post = new PostFX(renderer);
let visualMode = 'normal';
try { visualMode = localStorage.getItem('cig.visual') || 'normal'; } catch { /* ignore */ }
post.setMode(visualMode);
if (SOFTWARE_GL || gov.lite) post.setLite(true);
let zones = null;      // GİZLİ BÖLGE (lazy, with the runner chunk)
let pausedDrawn = false;   // a paused screen is static: it is drawn once, then the GPU / CPU rest until resume
let frozen = false, frozenDrawn = false;   // a full-screen opaque panel covers the game: same, see setFrozen
const camLook = new THREE.Vector3();
let baseFov = 60;

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // Portrait phones need a wide horizontal view; derive vertical FOV from a target horizontal FOV.
  const hfov = 46 * Math.PI / 180;
  const vfov = 2 * Math.atan(Math.tan(hfov / 2) / camera.aspect) * 180 / Math.PI;
  baseFov = clamp(vfov, 52, 76);
  camera.fov = baseFov + (camera.userData.fovBoost || 0);
  camera.updateProjectionMatrix();
  post?.resize();
  pausedDrawn = frozenDrawn = false;
}
// (a drag-resize / the Android URL bar fire many events: one real resize per frame; iOS reports the new size late after a rotation)
let resizeQ = 0;
function resizeSoon() { if (!resizeQ) resizeQ = requestAnimationFrame(() => { resizeQ = 0; resize(); }); }
window.addEventListener('resize', resizeSoon);
window.addEventListener('orientationchange', () => { resizeSoon(); setTimeout(resizeSoon, 250); });
if (window.visualViewport) window.visualViewport.addEventListener('resize', resizeSoon);
resize();

// WebGL context loss (the OS reclaims the GPU: backgrounded tab, memory pressure): stop drawing and pause the run; three.js rebuilds its GPU state
// itself on restore, we only have to draw again at the right size.
let glLost = false;
// a context that does not come back within 4 s of being looked at never will: start over (saves are written on pagehide)
let glTimer = 0;
const glWatch = () => { clearTimeout(glTimer); glTimer = setTimeout(() => { if (!glLost) return; if (document.hidden) glWatch(); else location.reload(); }, 4000); };
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); glLost = true; pause(true); glWatch(); });
canvas.addEventListener('webglcontextrestored', () => { glLost = false; clearTimeout(glTimer); pausedDrawn = false; resize(); });

// ---------- systems ----------
const lib = buildPropLibrary();
// The ~1 MB imported models: the download starts NOW and is off the critical path of the first screen (boot() gives it a short head start only).
// Anything that builds a world waits for it (afterModels), so a very fast tap never plays on a half-filled prop library.
let modelsDone = false;
// A brand-new player (no FTUE flag, no runs) goes straight into YETİ RUSH: the runner chunk is fetched first and the models after it, so the
// 1.3 MB of models do not share the slow link with the chunk the first run is waiting for (the run starts on procedural props if they are late).
const DIRECT = params.has('play') || params.has('cig') || params.has('endless') || DEBUG;
const FTUE_FIRST = (() => { try { return !DIRECT && localStorage.getItem('patpat.ftue') === null && !(save.runsTotal() > 0); } catch { return false; } })();
const firstP = FTUE_FIRST ? loadEndless().catch(() => {}).then(() => loadGlbs('./models/', ['yeti', 'prop_coin'])) : null;   // (the chaser and the coins are the first run's face: 0.2 MB)
const modelsP = (firstP || Promise.resolve()).then(() => Promise.all([loadModels().then((m) => { Object.assign(lib, m); }, (e) => console.warn(e)), loadGlbs()])).then(() => { modelsDone = true; });
// the Blender kits (assets.js) come after the models above and nothing waits for them: a world built before its pack is in uses the old models
const kitsFor = (mode) => modelsP.then(() => loadKitsFor(mode)).then(() => {
  if (applyKits(lib) && village) village.key = '';   // (same types, new geometry: the village rebuilds)
  if (G.state === 'menu') refreshVillage();
});
// (the wait takes a start token: a mode tapped meanwhile wins over this one)
const afterModels = (fn) => { if (modelsDone) return fn(); const my = ++startGen; return modelsP.then(() => { if (my === startGen) fn(); }); };
const propMat = patchMaterial(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
const ball = new Ball(scene, lib, propMat);
// YETİ KÖYÜ: the lobby backdrop (village.js); built on the first menu, rebuilt only when a building / trophy / settler changes
let village = null;
function refreshVillage() {
  if (!village) { village = new Village(lib, propMat); scene.add(village.group); }
  let st = null;
  try { st = villageState(meta, meta.levelInfo()); } catch (e) { console.warn('[village]', e); return; }
  if (village.build(st)) frozenDrawn = false;   // (a frozen frame is redrawn once with the new village)
}
function showVillage(on) {
  if (on) refreshVillage();
  if (!village) return;
  village.group.visible = on;
  if (scenery?.clouds) scenery.clouds.visible = !on;   // (bright white blocks do not belong to the lobby's evening sky)
  if (on) village.group.position.set(0, ball.y - ball.r * 0.92, -ball.d);
}
let menuHot = 0;   // (touch devices draw calm screens at half rate; full rate for 2 s after a touch)
window.addEventListener('pointerdown', () => { menuHot = performance.now() + 2000; }, { passive: true, capture: true });
const rig = new BallRig();      // effect-ball particles + rings + the hat: rides on the ball group, does not spin with it
ball.group.add(rig.root);
const react = createReact();   // how the ball is being played: skins, rides and their sounds react to it
rig.play = (name, rate, vol) => audio.sample(name, rate, vol);
const _dbs = new THREE.Vector2();
const ui = new UI();
const input = new Input(canvas);
let world = null;
let fx = null;
let runner = null;
// Cash out an unanswered revive when the page is discarded. A bfcache entry
// keeps its live controls and the run can still be continued on return.
window.addEventListener('pagehide', (event) => {
  if (!event.persisted && (runner?.state === 'over' || runner?.state === 'dying')) runner.closeOut();
});
let scenery = null;
let plus = null;
let game = null;
let rainbowTrail = false;
let agar = null;      // AGAR mode (another module, loaded on demand)
// Particles in endless mode fall into the void instead of bouncing on the ÇIĞ terrain.
const groundless = { groundY: () => -1e9, rampAt: () => 0 };

const G = {
  mode: 'cig',          // 'cig' (ÇIĞ SONSUZ / lobby) | 'runner' (YETİ RUSH, MACERA)
  state: 'menu',        // menu | play | end | result | runner
  paused: false,
  level: save.level, daily: false, dailyNo: 0, dailySeed: 0,
  runNo: 0,
  // gameplay state lives here too (CigGame fills it in reset())
  targetX: 0, combo: 0, comboT: 0, swallowed: 0, townTons: 0, destroyed: 0, bonusTons: 0,
  bumpCd: 0, recoverT: 0, momentumT: 0, shake: 0, endT: 0, slowT: 0, timeScale: 1, hitStop: 0, hitStopCd: 0,
  onRamp: false, lastRamp: 0, tier: 0, avl: 0, peakR: CFG.startR, fovKick: 0,
  hinted: false, result: null,
  lv: null, peakD: 0,    // ÇIĞ DAĞLAR: the plan being played (null = endless / lobby)
};
const _v = new THREE.Vector3();

// ---------- wardrobe ----------
let skin = null, skinId = '', skinLv = -1;
function applySkin(id) {
  let lv = 0; try { lv = meta.charLevel(id) | 0; } catch { lv = 0; }
  skinId = id; skinLv = lv;
  const next = makeSkin(id, lv);
  // Lava ships its own shader patch; everything else gets the shared look (classic = sparkly snow).
  if (id !== 'lav') patchMaterial(next.material, { snow: id === 'classic' || id === 'pamuk' });
  if (!skin) ball.snow.geometry.dispose(); // the placeholder sphere the Ball was built with
  ball.snow.geometry = next.geometry;
  ball.snow.material = next.material;
  if (skin) disposeSkin(skin);
  skin = next;
  if (next.ride) ball.rim.visible = false;   // (worn straight from the lobby: the rim shell must not ride along)
  refreshRig();
  applyTrail(save.selected('trail'));
  // a set skin's pack is lazy: the plain ball stands in until it is here
  next.pending?.then((ok) => { if (ok && skin === next) applySkin(id); });
}
let rigKey = '';
function refreshRig() {
  let hat = null; try { hat = save.selected('hat') || null; } catch { hat = null; }
  if (hat === 'std') hat = null;
  const key = skin?.ride?.mesh.id + '|' + skinId + '|' + skinLv + '|' + (hat || '');
  if (key === rigKey) return;
  rigKey = key;
  rig.set({ skin: skinId, level: skinLv, hat, obj: skin });
  if (rig.hat) patchMaterial(rig.hat.material);
  if (rig.ride) patchMaterial(rig.ride.mesh.material);
}
// the character level ring follows meta.charLevel: rebuild only when the chosen ball or its level changed (menu / run start)
function refreshSkin() {
  const id = save.selected('skin');
  let lv = 0; try { lv = meta.charLevel(id) | 0; } catch { lv = 0; }
  if (id !== skinId || lv !== skinLv) applySkin(id);
}
function tintGold() {
  setGoldBall(true); // classic skin only; makeSkin re-applies the tint for every later build
}
function applyTrail(id) {
  fx?.setTrailStyle(id === 'classic' && skin?.trail ? skin.trail : trailStyle(id));   // (a set skin brings its own trail; a chosen one wins)
}
let closeShop = null;
window.__cigSfx = audio;

// ---------- meta (missions, achievements, daily rewards) + PATPAT main menu ----------
meta.init(save);
let musicOn = true;
try { musicOn = localStorage.getItem('cig.music.muted') !== '1'; } catch { /* ignore */ }
async function openWardrobe() {
  const my = ++startGen;   // (a mode still loading must not start over the wardrobe)
  let openShop;
  try { ({ openShop } = await import('./shop.js')); } catch (e) { console.error(e); ui.toast('Dolap yüklenemedi'); return; }
  if (my !== startGen) return;   // another tap won while the chunk loaded
  audio.init();
  menus.hideMain(); stopMenuMusic();
  setFrozen(true);   // the wardrobe is opaque: the lobby under it stops drawing
  closeShop = openShop({
    save,
    onSelect: (kind, id) => {
      if (kind === 'skin') { applySkin(id); meta.track('skin_select', { id }); }
      else if (kind === 'trail') { applyTrail(id); meta.track('trail_select', { id }); }
      else if (kind === 'hat') { refreshRig(); meta.track('hat_select', { id }); }
      else meta.track(kind + '_select', { id });      // hop / stomp / blast / yeti / death / emote: the runner and the result screen read the pick when they need it
    },
    onClose: () => { closeShop = null; setFrozen(false); toMenu(); },
    onGo: (mode) => { if (mode === 'rush') startEndless(); else if (mode === 'arena') startAgar(); else if (mode === 'cig') afterModels(() => playCigLevel(save.cigNext())); else if (mode === 'village') menus.openVillage(); else if (mode === 'camp') menus.openMap(); },
  });
}
// YUTTUKLARIM (album.js, lazy): opaque like the wardrobe; Back closes it through closeShop.
async function openAlbumPanel() {
  const my = ++startGen;
  let openAlbum;
  try { ({ openAlbum } = await import('./album.js')); } catch (e) { console.error(e); ui.toast('Albüm yüklenemedi'); return; }
  if (my !== startGen) return;
  let album = null, closed = false;
  const close = () => {
    if (closed) return;
    closed = true; closeShop = null;
    album?.close(); setFrozen(false); toMenu();
  };
  album = openAlbum({
    root: document.getElementById('app'), save, meta, lib, onClose: close,
    onGo: (mode) => { close(); if (mode === 'rush') startEndless(); else if (mode === 'arena') startAgar(); else if (mode === 'cig') afterModels(() => playCigLevel(save.cigNext())); },
  });
  if (!album) return;
  menus.hideMain();
  setFrozen(true);
  closeShop = close;
}
function cycleVisual() {
  const i = VISUAL_MODES.findIndex((v) => v.id === visualMode);
  visualMode = VISUAL_MODES[(i + 1) % VISUAL_MODES.length].id;
  post.setMode(visualMode);
  try { localStorage.setItem('cig.visual', visualMode); } catch { /* ignore */ }
  setVisualLabel();
  meta.track('visual_mode', { id: visualMode });
  return VISUAL_MODES.find((v) => v.id === visualMode).name;
}
const menus = createMenus({
  save,
  meta,
  root: document.getElementById('app'),
  callbacks: {
    // OYNA = YETİ RUSH straight away; ÇIĞ SONSUZ and MACERA are small buttons.
    onEndless: (o) => startEndless(null, o || {}),
    chapterOpts: () => Runner?.startChapterOptions(save) ?? null,   // (null until the runner chunk is in: the lobby refreshes then)
    onDailyRush: () => { window.patpatDailyRush?.(); startEndless(); },  // GÜNÜN RUSH'I (seeded by date)
    onCigEndless: () => afterModels(() => startCigEndless()),    // (the menu only offers it once DAĞ 10 is cleared)
    onCigLevel: (n, o) => afterModels(() => startCigLevel(n, o)),
    kabusRec: (n) => kabusRec()['kabus' + n] || { stars: 0, best: null },
    onAgar: () => startAgar(),
    onDuel: () => openDuel(),
    onPlayLevel: (id) => startLevel(id),
    onBallTap: () => lobbyBounce(),
    onBallGold: () => { window.__patpatGold = true; tintGold(); },
    onSneeze: () => { fx?.burst(ball.x, ball.y + ball.r, ball.d, 30, 0xffffff, 6, 0.15, 6); audio.pop(0.2, 4); },
    onLevels: () => afterModels(() => playCigLevel(save.cigNext())),
    onDaily: () => afterModels(() => startCigLevel({ daily: true })),
    onWeekly: (plan) => afterModels(() => startCigLevel(plan)),
    onShop: () => openWardrobe(),
    onVisualCycle: () => cycleVisual(),
    onSound: (on) => { audio.init(); audio.setMuted(!on); ui.setToggle('sound', on); syncMusicMute(); },
    onMusic: (on) => { musicOn = on; syncMusicMute(); try { localStorage.setItem('cig.music.muted', on ? '0' : '1'); } catch { /* ignore */ } },
    onHaptics: (on) => { platform.setHapticsEnabled(on); ui.setToggle('haptic', on); if (on) platform.haptic('medium'); },
    getToggles: () => ({ sound: !audio.isMuted(), music: musicOn, haptics: platform.hapticsEnabled(), visualName: (VISUAL_MODES.find((v) => v.id === visualMode) || VISUAL_MODES[0]).name }),
    sfx: (kind) => { audio.init(); audio.ui(kind); },
    onReward: () => menus.refresh(),
    onFrozen: (on) => setFrozen(on),
    onVillage: () => refreshVillage(),
    onVillageFocus: (id) => village?.focus?.(id),
    onLanterns: (o, step) => village?.lanterns(o, (n, done) => { frozenDrawn = false; step?.(n, done); }),
    onFeast: () => { ball._nap = 0; ball.emote('happy', 45, 4); return village?.feast(); },
    onAlbum: () => openAlbumPanel(),
    villagePick: (x, y) => (G.state === 'menu' && village ? village.pick((x / window.innerWidth) * 2 - 1, 1 - (y / window.innerHeight) * 2, camera) : null),
  },
});
meta.track('session', {});

platform.init();
platform.onPause(() => {
  if (G.state === 'play' || (G.state === 'runner' && runner?.state === 'play')) pause(true);
  if (agar && !agar.mp && !agar.pauseEl && (agar.state === 'play' || agar.state === 'dead')) agar.setPaused?.(true);
  audio.suspend();
  music.suspend?.();
});
platform.onResume(() => { audio.resume(); music.resume?.(); });
function onBack() {
  if (closeShop) { closeShop(); return; }
  if (duel) { duel.back(); return; }
  if (menus.back()) return; // lobby panels / cards close first
  if (G.mode === 'agar') { if (agar && agar.onBack) agar.onBack(); else toMenu(); return; }
  if (G.state === 'runner') {
    // playing: pause / resume; on the result screen (or before the run has started) Back leaves to the menu
    const rs = runner?.state;
    if (rs === 'play') pause(!G.paused);
    else if (rs === 'over' || rs === 'finished' || rs === 'idle' || !rs) toMenu();
  } else if (G.state === 'play') pause(!G.paused);
  else if (G.state === 'result' || G.state === 'end') toMenu();
  else if (G.state === 'menu' && platform.isNative) import('@capacitor/app').then(({ App }) => App.exitApp()).catch(() => {});
}
platform.onBack(onBack);

// Desktop keys (capture phase, so a jump press never reaches the game once a result card is up). Arena and the shop / menu panels keep their own Esc.
window.addEventListener('keydown', (e) => {
  if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || closeShop || G.mode === 'agar') return;
  const k = e.key.toLowerCase(), playing = G.state === 'play' || (G.state === 'runner' && runner?.state === 'play');
  if (k === 'escape' || k === 'p') {
    if (menus.isOpen() || !(playing || (k === 'escape' && G.state !== 'menu'))) return;
    e.stopPropagation(); onBack(); return;
  }
  if (playing || (k !== 'enter' && k !== ' ' && k !== 'r')) return;
  const focus = document.activeElement;
  if (k !== 'r' && focus?.tagName === 'BUTTON' && focus.offsetParent) return;   // (a focused button is the browser's business)
  const card = document.querySelector('.fm-resov') || (ui.el.result.classList.contains('hidden') ? null : ui.el.result);
  const btn = card ? (card.classList.contains('fm-resov') ? card.querySelector('.fm-btn.big.green') : ui.el.retry.classList.contains('hidden') ? ui.el.next : ui.el.retry)
    : k === 'enter' && G.state === 'menu' ? document.querySelector('.fm-play') : null;
  if (!btn) return;
  e.preventDefault(); e.stopPropagation();
  if (card && performance.now() - (+card.dataset.t || 0) < 600) return;   // (a late jump press must not skip the result)
  const r = btn.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  if (btn.contains(hit)) btn.click();   // (nothing on top of it: a modal or a sheet wins)
}, true);

input.onRelease(() => audio.init());

// ---------- flow ----------
function randomSeed() {
  return (((Math.random() * 0x7fffffff) | 0) ^ (Date.now() & 0xffffff)) >>> 0 || 1;
}

// Dispose + rebuild everything that belongs to the ÇIĞ slope (world, scenery, extras, the rules).
function buildWorld(seed, themeIdx, daily, plan = null) {
  showVillage(false);
  game?.dispose?.();
  plus?.dispose();
  if (world) world.dispose();
  world = new World(scene, lib, { seed, level: plan });
  scenery?.dispose();
  scenery = new Scenery(scene, { world, lib, theme: (plan?.week && themeById(plan.week.sky)) || themeForLevel(themeIdx, daily), kabus: !!plan?.kabus, onEgg: (id) => meta.egg(id) });
  const pt = scenery.theme.pt;
  world.pt0 = pt ? pt[0] : 1; world.pt1 = pt ? pt[1] : 1; world.pt2 = pt ? pt[2] : 1;
  plus = CigPlus && new CigPlus(scene, world, { seed, lib, ui, hud: typeof ui.buffAdd !== 'function', level: plan });
  if (!fx) { fx = new Fx(scene, world, camera); applyTrail(save.selected('trail')); }
  fx.world = world;
  fx.reset();
  if (rainbowTrail) { rainbowTrail = false; applyTrail(save.selected('trail')); } // the run ended mid-rainbow: back to the chosen trail
  game = CigGame && new CigGame({ world, ball, plus, G, host: cigHost, level: plan, ctx: { meta, input } });
  if (game) {
    game.auto = AUTO;
    game.bestTons = plan ? (plan.week ? 0 : save.cigLvBest(plan.n)?.tons || 0) : (save.cigEndlessBest?.().tons || 0);
  }
  G.eaten = {}; G.gatesBroken = G.gateHeard = 0;
}

// What the rules (cigplus.js) ask of the page: sounds, particles, HUD, camera kicks.
const cigHost = {
  sfx(name, a, b) {
    switch (name) {
      case 'pop': audio.pop(a, b); break;
      case 'step': audio.flake(9); audio.pop(1, 0); break;   // a size pop: the pop ladder resolves
      case 'bump': audio.bump(a); break;
      case 'crash': audio.crash(a); break;
      case 'whoosh': audio.whoosh(); break;
      case 'land': audio.land(a); break;
      case 'milestone': audio.milestone(a); break;
      case 'rumble': audio.crash(0.22); break;
      default: break;
    }
  },
  plusSfx(name) {
    switch (name) {
      case 'power': audio.milestone(1); break;
      case 'freeze': audio.ui('toggle'); audio.whoosh(); break;
      case 'shield': audio.bump(0.4); break;
      case 'whoosh': audio.whoosh(); break;
      case 'flip': audio.milestone(3); break;
      case 'boing': audio.pop(0.2, 14); break;
      case 'rumble': audio.crash(0.3); break;
      default: break;
    }
  },
  haptic(kind) { platform.haptic(kind); },
  burst(x, y, d, n, color, speed, size, up) { fx.burst(x, y, d, n, color, speed, size, up); },
  puff(x, y, z, vx, vy, vz, size, life, color, alpha) { fx.puff(x, y, z, vx, vy, vz, size, life, color, alpha); },
  text(str, at, cls) { popText(str, at, cls); },
  toast(str, long, pri) { if (ui.toastSoft) ui.toastSoft(str, long || pri >= 3 ? { long: !!long, prio: 3 } : undefined); },   // (danger = priority 3: it jumps the message lane: a hit, the avalanche, a second chance)
  shake(v) { G.shake += v; },
  debris(x, y, d, n) { fx.debris?.({ x, y, z: -d }, 0xb08a5a, n); },
  dust(x, y, d, r) { fx.dust?.({ x, y, z: -d }, r); },
  rubble(x, y, d, r, h, wall, roof, night) { fx.rubble?.(x, y, -d, r, h, wall, roof, night); },
  photoFlash() { fx.photoFlash?.(); },
  hitStop(s) { if (G.hitStopCd <= 0) { G.hitStop = Math.max(G.hitStop, s); G.hitStopCd = 0.15; } },
  flash(kind) { ui.flash?.(kind); },
  kick(zoom, fov) { camZoom = Math.max(camZoom, zoom); G.fovKick = Math.max(G.fovKick, fov); },
  track(ev, data) {
    meta.track(ev, data);
    if (ev === 'swallow' && data?.type) G.eaten[data.type] = (G.eaten[data.type] || 0) + 1;   // (the shake-out's count when the rules keep none)
  },
  tier(name, i) {
    G.tier = i;
    if (G.state === 'play') { G.timeScale = Math.min(G.timeScale, 0.7); camZoom = Math.max(camZoom, 0.45); }   // tier-up: ~0.6 s of slow-mo (timeScale climbs back 0.5/s) and a zoom-out that shows the new, bigger world
    if (ui.cigTier) ui.cigTier(name);
    else ui.banner?.(name, i);
  },
  hud(info) {
    ui.cigWave?.(info.waveGap, info.waveMax);
    waveEdge(info.waveGap);
    ui.cigLadder?.(info.ladder, info.ladderNew);
    if (ui.cigHud) ui.cigHud(info);
    else { ui.setTons(info.tons); ui.setProgress(info.frac); }
    if (G.lv && info.lv) {
      showPowerChoice(info.choice);
      // (ui.cigHud labels the run "ÇIĞ SONSUZ" and hides the progress bar: put the mountain's own label and bar back)
      ui.el.hud.classList.add('cig-lvl');
      ui.setProgress(info.lv.prog);
      showSizeReadout(info);
      updateLevelHud(info.lv);
    }
  },
  hunger(frac, warn) { ui.hunger?.(frac, warn); },
  // how many "⛔ X m" size tags to hang on too-big obstacles before you reach them (many on the first runs, fewer later)
  labelBudget() {
    if (G.lv) return G.lv.n <= 2 ? 6 : G.lv.n <= 6 ? 3 : 1;
    return Math.max(2, 7 - Math.min(5, save.cigEndlessRuns?.() || 0));
  },
  combo(n) { if (!G.lv) ui.setCombo(n); if (n > 0) ui.pulse(); comboMilestone(n); },
  onPower(kind) { if (kind === 'rainbow') { rainbowTrail = true; fx.setTrailStyle({ rainbow: true, glow: true }); } },
  onPowerEnd(kind) { if (kind === 'rainbow') { rainbowTrail = false; applyTrail(save.selected('trail')); } },
  ended(cause) {
    audio.setRoll(0, 0);
    ui.hint(false);
    ui.speedLines?.(0);
    if (cause === 'melt') { audio.lose(); platform.haptic('warning'); }
    else if (cause === 'win') { audio.win(); platform.haptic('success'); }
    else { audio.crash(0.5); platform.haptic('heavy'); }
    meta.track('cig_progress', { tons: game.totalTons(), dist: ball.d });
  },
};

// The avalanche at the screen edge, by distance: hidden at 100 m+ (only the gauge pill), a thin rim 100-50 m, then the snow band and a red vignette ramp up.
// shortcut: restyles ui.cigWave's own DOM (ui._cw2) after each call; move this mapping into ui.cigWave when ui.js is free.
function waveEdge(gap) {
  const w = ui._cw2;
  if (!w || !w.on || Math.round(gap) === w._eg) return;
  w._eg = Math.round(gap);
  const k = clamp((50 - gap) / 35, 0, 1), rim = clamp((100 - gap) / 50, 0, 1);
  w.wall.style.height = (rim * 3 + 37 * Math.pow(k, 1.1)).toFixed(1) + '%';
  w.wall.style.opacity = rim > 0 ? '1' : '0';
  w.dust.style.opacity = (0.9 * k).toFixed(2);
  w.root.style.boxShadow = k > 0 ? 'inset 0 0 ' + Math.round(40 + 80 * k) + 'px rgba(225,30,30,' + (0.55 * k).toFixed(2) + ')' : '';
}

// KOMBO ÖDÜLÜ: x10 / x25 / x50 = size punch + a short speed/growth burst (the existing fever state), a coin shower and a big popup.
// Coins are banked in G.comboCoins and paid out (and listed) on the result screen. Allocation-free: constant tables, pooled fx.burst.
const CM_AT = [10, 25, 50], CM_COINS = [5, 15, 40], CM_FEVER = [1.2, 2, 3];
function comboMilestone(n) {
  if (n <= 0) { G.cmTier = 0; return; }
  const tier = n >= 50 ? 3 : n >= 25 ? 2 : n >= 10 ? 1 : 0;
  if (tier <= (G.cmTier | 0)) return;
  G.cmTier = tier;
  if (!game || !plus || G.state !== 'play') return;
  const k = tier - 1;
  const coins = Math.round(CM_COINS[k] * (G.lv && G.lv.coinK ? G.lv.coinK : 1));
  G.comboCoins = (G.comboCoins | 0) + coins;
  if (plus.feverT < CM_FEVER[k]) plus.feverT = CM_FEVER[k];
  ball.punch?.(0.05 + 0.03 * k);
  ball.emote(k > 1 ? 'victory' : 'happy', 1.2, 3);
  for (let i = 0; i <= k; i++) fx.burst(ball.x, ball.y + ball.r * (0.8 + 0.3 * i), ball.d, 14, 0xffd23a, 7 + 2 * i, 0.22, 7 + 2 * i);
  G.shake += 0.15 + 0.1 * k; camZoom = Math.max(camZoom, 0.1); G.fovKick = Math.max(G.fovKick, 5 + 2 * k);
  audio.milestone(1 + k); audio.pop(0.9, CM_AT[k]);
  platform.haptic(k ? 'success' : 'medium');
  ui.banner?.('KOMBO x' + CM_AT[k] + '!', 2 + (k > 1 ? 1 : 0), 800);
  if (k >= 1 && performance.now() - (G.cmMsgAt || -1e9) > 6000) { G.cmMsgAt = performance.now(); game._msg?.(2, '🪙 +' + coins + ' KOMBO ÖDÜLÜ'); }   // (x10 only banks its coins + the banner: the bonus toast is for x25 / x50, at most every 6 s)
}

// level intro chip: PATRON SEVİYESİ and/or the chapter modifier, ~3 s, then it fades (one pooled element)
let introChip = null, introChipT = 0, nightEl = null;
function showIntroChip(plan) {
  if (!introChip) {
    introChip = document.createElement('div');
    introChip.id = 'cig-introchip';
    document.body.appendChild(introChip);
    nightEl = document.createElement('div');
    nightEl.id = 'cig-night';
    document.body.appendChild(nightEl);
  }
  const parts = [];
  if (plan.daily) parts.push('<b class="mod"><span>' + plan.label + '</span></b>');   // GÜNÜN DAĞI #N
  if (plan.boss && !plan.daily) parts.push('<b class="pat' + (plan.bigBoss ? ' big' : '') + '">' + (plan.bigBoss ? '👑 ' : '👹 ') + 'PATRON SEVİYESİ</b>');
  if (plan.mod && (!plan.daily || plan.mod.special)) parts.push('<b class="mod">' + plan.mod.icon + ' <span>' + plan.mod.name + '</span>' + (plan.mod.coinK > 1 ? ' · ×' + plan.mod.coinK + ' ❄️' : '') + '</b>');   // (says what it does: the coin multiplier)
  if (plan.town && !plan.daily) parts.push('<b class="mod town">🏘️ Yuvarlan, yut, büyü!<br>Kasabayı ezmek için ' + fmtD(2 * plan.town.min) + ' m ol</b>');   // the goal and WHY you grow, told up front
  nightEl.style.display = plan.mod && plan.mod.night && !plan.daily ? 'block' : 'none';
  if (!parts.length) { introChip.style.display = 'none'; return; }
  introChip.innerHTML = parts.join('');
  // the chip is a message like any other: it takes the HUD's single message lane (ui._say), so it never stacks with a toast / banner
  ui._say('c', {
    text: 'intro:' + plan.n, prio: 2, ms: 2000,
    show: () => {
      introChip.style.display = 'flex';
      introChip.classList.remove('out');
      clearTimeout(introChipT);
      introChipT = setTimeout(() => { introChip.classList.add('out'); introChipT = setTimeout(() => { introChip.style.display = 'none'; }, 600); }, 2000);
      return () => { clearTimeout(introChipT); introChip.style.display = 'none'; };
    },
  });
}
function hideIntroChip() { if (introChip) { clearTimeout(introChipT); introChip.style.display = 'none'; } if (nightEl) nightEl.style.display = 'none'; }
const NIGHT_C = new THREE.Color(0x14204a);

function setCigVisible(on) {
  if (!on) showVillage(false);
  if (world) world.group.visible = on;
  if (plus) plus.group.visible = on;
  if (scenery) scenery.group.visible = on;
  if (fx) { fx.trail.visible = on; fx.shadow.visible = on; }
  if (waveVis) waveVis.mesh.visible = on && waveVis.on;
}

// Campaign level (1..100): an endless-mode run locked to one biome with a finish line.
function startLevel(id) {
  const lv = levelById(id);
  if (!lv) return;
  startEndless(lv);
}

function levelDone(lv, stats) {
  const goalsMet = evalGoals(lv, { ...stats, finished: true });
  const stars = Math.max(1, countStars(goalsMet));
  meta.track('endless_end', { distance: stats.distance, score: stats.score, coins: stats.coins, crashes: stats.crashes, cause: 'finish', maxTier: stats.maxTier, campaign: true });
  save.addCoins(stats.coins);
  const rewards = meta.completeLevel(lv.id, stars, { ...stats, goalsMet });
  meta.awardSeasonRun({ mode: 'adventure', stars });
  setTimeout(() => {
    ui.runnerHud(false, '');
    menus.showLevelComplete({ level: lv, stars, goalsMet, rewards, hasNext: !!(rewards && rewards.next) }, {
      onNext: () => { const n = levelById(rewards.next); if (n && !menus.showLevelIntro(n, () => startLevel(n.id))) startLevel(n.id); },
      onRetry: () => startEndless(lv, { retry: true }),
      onMap: () => { toMenu(); menus.openMap(lv.id); },
    });
  }, 1600);
}

function levelFailed(lv, cause, stats) {
  ui.runnerHud(false, '');
  menus.showLevelFailed({ level: lv, cause, killKind: stats?.killKind, stats, distance: stats?.distance }, {
    onRetry: () => startEndless(lv, { retry: true }),
    onMap: () => { toMenu(); menus.openMap(lv.id); },
  });
}

// Every mode start (and the menu) takes a new token; an async start that finds a newer token after its await gives up.
let startGen = 0;
function newStart() { frameErrors = 0; frameErrorShown = false; endShake(); endHold(); pinPrograms(); return ++startGen; }
// three.js deletes a shader program when its last material is disposed, so every restart linked the same 12 to 17 again (the start hitch). Each start
// holds one extra use of every program there is, before the old world goes. shortcut: programs are never freed (bounded by the shader variants), free them if a mode ever makes unbounded ones.
const pinned = new WeakSet();
function pinPrograms() { for (const p of renderer.info.programs || []) if (!pinned.has(p)) { pinned.add(p); p.usedTimes++; } }

// ---------- YETİ RUSH (endless runner) / MACERA levels ----------
// DÜELLO (src/duel, lazy): the screens and the rival; the run itself is an ordinary YETİ RUSH on an agreed seed
let duel = null;
async function openDuel() {
  if (NET_LOCAL) return; // ?net=local: the duel is online only
  const my = ++startGen;
  let mod;
  try { mod = await import('./duel/duel.js'); } catch (e) { console.error(e); ui.toast('Düello yüklenemedi'); return; }
  if (my !== startGen || duel) return;
  menus.hideMain();
  duel = mod.openDuel({ scene, audio, runner: () => runner, warm: () => Promise.all([loadEndless(), modelsP]), race: (run) => startEndless(null, { duel: run }), exit: () => toMenu() });
  if (DEBUG) window.__duel = { ...duel, runner: () => runner };
}
function endDuel() { duel?.close(); duel = null; }

async function startEndless(level = null, opts = {}) {
  if (!opts.duel) endDuel();
  menus.closeAll();
  audio.init();
  audio.ui();
  const my = newStart();
  kitsFor('rush');
  try {
    // the first run of a session does not wait for the whole model set (27 s on slow 4G for a new player): the runner has procedural
    // fallbacks and builds its props per run, so the next run picks the models up
    // (a retry on a cold slow link waits at most 1.5 s for them too: it used to hang on the whole model set)
    await Promise.all([loadEndless(), modelsDone ? null : Promise.race([runner ? modelsP : firstP || modelsP, new Promise((r) => setTimeout(r, firstP && !runner ? 4000 : 1500))])]);
  } catch (e) {
    console.error(e);
    if (my === startGen && navigator.onLine !== false) ui.toast('Sonsuz mod yüklenemedi');
    return;
  }
  if (my !== startGen) return;   // another mode was asked for while this one loaded: the last tap wins
  if (G.mode === 'cig' && G.state === 'play') meta.track('cig_progress', { tons: game?.totalTons() || 0, dist: ball.d });
  leaveAgar();
  hideEnemyBars();
  G.mode = 'runner';
  G.state = 'runner';
  G.paused = false;
  G.result = null;
  ui.showPause(false);
  ui.cigReset?.();
  G.lv = null;
  hideLevelHud();
  menus.hideMain(); stopMenuMusic();
  setCigVisible(false);
  if (!fx) { fx = new Fx(scene, groundless, camera); applyTrail(save.selected('trail')); }
  fx.world = groundless;
  scene.fog.near = 60;
  scene.fog.far = 330;
  if (!runner) runner = new Runner({ scene, camera, lib, ball, fx, ui, audio, platform, save, input, meta, menus });
  runner.ctx.noTut = params.has('notut') || !!debugNoTut;
  input.consumeLane();
  input.consumeDive?.();
  input.consumeDoubleTap?.();
  runner.onFinish = level ? (stats) => levelDone(level, stats) : null;
  runner.onFail = level ? (cause, stats) => levelFailed(level, cause, stats) : null;
  refreshSkin();
  zones?.tick(null, 0);      // GİZLİ BÖLGE: a retry mid-zone restores before start() disposes the old run
  G.lastRun = null;
  runner.start(level || opts.duel ? undefined : warmSeed, level, { retry: !!opts.retry, startChapter: opts.startChapter | 0, duel: opts.duel });
  if (!level && !opts.duel) warmSeed = undefined;
  if (!prewarmed) { prewarmed = true; fx.prewarm?.(renderer, scene, camera); }   // compile the streak shader before the first fast frame (the 383 ms hitch)
}
let prewarmed = false;
// result screen hooks: GÜÇ button + the player level-up screen (menus owns both screens)
ui.hooks = {
  power: (id) => menus.openPower(id),
  nextPower: () => { try { return menus.cheapestPower() || null; } catch { return null; } },   // { name, icon, price, have, afford } of the cheapest open upgrade
  affordItem: () => { try { return affordItem(save); } catch { return null; } },      // the priciest wardrobe item the wallet can pay now
  nextGoal: () => nextGoal(save),
  shareCard: (o) => shareCard(shake && G.mode === 'cig' ? { ...o, photo: shake.photo, line: shake.line } : o),   // (a hook, not a dynamic import in ui.js: sharecard is eager via main / menus, and import() of it drags rolldown's namespace helper chunk in)
  shopItem: (kind, id) => { try { localStorage.setItem('patpat.shopItem', kind + ':' + id); } catch { /* ignore */ } openWardrobe(); },
  affordPower: () => { try { return !!menus.cheapestPower()?.afford; } catch { return false; } },
  levelUp: () => { try { if (meta.pendingLevelUps().length) { fx?.levelUp?.(ball.group.position); menus.openLevelUp(); } } catch { /* optional */ } },
};
let debugNoTut = false;

let warmSeed;   // the first endless run takes the warm-up's seed: same road, same materials, nothing left to link
// The first Rush run of a session linked ~30 shaders on the tap. After 2 s of quiet menu they are built ahead, one step per idle period; any touch stops it.
function warmRush() {
  let stopped = false, w = null;
  const stop = () => { stopped = true; w?.dispose(); w = null; };
  const idle = () => new Promise((r) => (window.requestIdleCallback || ((f) => setTimeout(f, 50)))(r, { timeout: 500 }));
  for (const e of ['pointerdown', 'keydown']) window.addEventListener(e, stop, { once: true, capture: true });
  setTimeout(async () => {
    try {
      if (stopped || G.state !== 'menu' || runner) return;
      const [{ rushWarmSteps }] = await Promise.all([import('./warm.js'), loadEndless(), modelsP]);
      await kitsFor('rush');
      if (stopped || G.state !== 'menu' || runner) return;
      w = rushWarmSteps({ Runner, music, renderer, camera, lib, propMat, platform, pin: pinPrograms, world: groundless, save, seed: (warmSeed = (Math.random() * 1e9) | 0 || 1) });
      for (const step of w.steps) {
        let more = true;
        while (more) { await idle(); if (stopped || G.state !== 'menu') return stop(); more = step() === true; }
      }
    } catch (e) { console.warn('[warm]', e); }
    stop();
  }, 2000);
}

function leaveEndless() {
  endDuel();
  if (G.mode !== 'runner') return;
  ui.runnerHud(false, '');
  try { runner?.closeOut?.(); } catch (e) { console.warn(e); }
  if (runner?.b?.s > 100) G.lastRun = { mode: 'rush', town70: false, record: !!runner.passedScore && runner.bestScore >= 100, lost: false };
  zones?.tick(null, 0);      // GİZLİ BÖLGE: originals back before dispose (else it frees the zone copies and leaks the originals; agar never ticks zones)
  runner?.dispose();
  G.mode = 'cig';
  scene.fog.color.set(HORIZON);
  scene.background = new THREE.Color(HORIZON);
  camera.up.set(0, 1, 0);
  camera.userData.fovBoost = 0;
  ball.group.visible = true;
  ball.reset(CFG.startR);
  setCigVisible(true);
}

// ---------- AGAR mode (module in ./agar/agar.js; it owns its own scene + camera) ----------
// After a redeploy, lazily loaded chunks of a cached page may 404: reload once instead of failing silently.
window.addEventListener('vite:preloadError', (e) => {
  if (navigator.onLine === false) {   // offline: a reload cannot help. Say so (the import rejects), and reload once the network is back, from the menu only
    menus.toast({ icon: '📡', title: 'İnternet yok. Bağlanınca tekrar dene', ms: 2600 });   // (the menu's toast: ui.toast sits under the lobby)
    window.addEventListener('online', () => { if (G.state === 'menu') location.reload(); }, { once: true });
    return;
  }
  if (sessionStorage.getItem('patpat.reloaded')) return;
  e.preventDefault?.(); sessionStorage.setItem('patpat.reloaded', '1'); location.reload();
});
async function startAgar() {
  menus.closeAll();
  audio.init();
  audio.ui();
  let mod;
  const my = newStart();
  kitsFor('arena');
  try {
    [mod] = await Promise.all([import('./agar/agar.js'), modelsP]);
  } catch (e) {
    console.error(e);
    if (my === startGen) ui.toast('Agar modu yüklenemedi');
    return;
  }
  if (my !== startGen || agar) return;
  if (G.mode === 'cig' && G.state === 'play') meta.track('cig_progress', { tons: game?.totalTons() || 0, dist: ball.d });
  leaveEndless();
  ui.hint(false);
  ui.speedLines?.(0);
  ui.cigReset?.();
  G.lv = null;
  hideLevelHud();
  ui.showPause(false);
  hideEnemyBars();
  menus.hideMain(); stopMenuMusic();
  audio.setRoll(0, 0);
  setCigVisible(false);
  agar = new mod.AgarMode({
    renderer, post, ui, audio, save, platform, lib, music, level: meta.level, qLevel: gov.lite && TOUCH ? 2 : MID_GPU ? 1 : 0,
    onExit: () => { pinPrograms(); if (agar) { agar.dispose(); agar = null; } toMenu(); },
    track: (ev, d) => {
      meta.track(ev, d);
      if (ev !== 'arena_end') return;
      meta.awardSeasonRun({ mode: 'arena', place: d.fin < 99 ? d.fin : d.rank });
      G.lastRun = { mode: 'arena', town70: false, record: !!agar?.newBest, lost: false };
    },
  });
  G.mode = 'agar';
  G.state = 'agar';
  G.paused = false;
  G.lastRun = null;
  agar.start();
  modeMusic('arena');
}

// Leaving AGAR (any way): dispose it and restore the normal ÇIĞ scene / mode.
function leaveAgar() {
  if (G.mode !== 'agar') return;
  if (agar) { try { agar.dispose(); } catch (e) { console.warn(e); } agar = null; }
  G.mode = 'cig';
  G.paused = false;
  ui.showPause(false);
  ball.group.visible = true;
  setCigVisible(true);
  resize();
}

// ---------- menu / lobby ----------
function toMenu() {
  newStart();
  leaveAgar();
  leaveEndless();
  ui.hint(false); // the runner's swipe hint must not linger on the menu
  ui.speedLines?.(0);
  ui.cigReset?.();
  G.lv = null;
  hideLevelHud();
  G.state = 'menu';
  // lobby theme (the music chunk is lazy; skip if the player already left the menu when it arrives)
  startMenuMusic();
  G.paused = false;
  G.level = Math.min(save.level, MAX_LEVEL);
  G.hitStop = 0; G.timeScale = 1; G.shake = 0; G.fovKick = 0;
  camZoom = 0;
  buildWorld(4242, 1, false);   // (the lobby sky is always the bright first theme: YETİ KÖYÜ is what changes with progress)
  clearWaveVis();
  ball.reset(CFG.startR);
  ball.y = world.groundY(0, 0) + ball.r * 0.92;
  ball.speed = 0;
  refreshSkin();
  ball.sync();
  // the lobby shows YETİ KÖYÜ, not the slope: the world stays (the camera swoop into a ÇIĞ run starts from it) but is not drawn
  world.group.visible = false; if (plus) plus.group.visible = false;
  showVillage(true);
  village?.light?.(scenery);
  if (G.lastRun) { village?.react?.(G.lastRun); G.lastRun = null; }
  const ds = dailySeed();
  const best = save.dailyFor(ds);
  ui.showMenu({ level: G.level, stars: save.starsFor(G.level), dailyNum: dailyNumber(), dailyBest: best ? best.tons : 0, theme: scenery.theme.name });
  ui.el.menu.classList.add('hidden'); // the PATPAT menu (menus.js) replaces the old screen
  const cb = save.cigEndlessBest?.() || { tons: 0, dist: 0 };
  menus.showMain({
    level: G.level,
    levelStars: save.starsFor(G.level),
    theme: scenery.theme.name,
    endlessBest: save.runnerBest(),
    endlessBestDist: save.runnerBestDist(),
    cigBest: cb,
    dailyNum: dailyNumber(),
    dailyBest: best ? best.tons : 0,
    coins: save.coins,
    cig: { next: save.cigNext(), stars: save.cigLvStars(save.cigNext()), cleared: save.cigCleared(), total: save.cigLvTotalStars(), endlessOpen: save.cigEndlessOpen(), dailyOpen: save.cigDailyOpen() },
  });
  // (the daily reward is a badge in the menu now, never a pop-up)
  audio.setRoll(0, 0);
  ball.sync();
  updateCamera(0, true);
}

// Tap the snowball in the menu: squash & stretch hop + a puff of powder.
let lobbyPuffT = 0;
function lobbyBounce() {
  if (G.state !== 'menu') return;
  ball.bounce(6.5 + Math.random() * 1.5);
  ball.emote(['laugh', 'love', 'wow', 'happy', 'smug', 'dizzy', 'yum'][(Math.random() * 7) | 0], 1.4, 2);   // tap the ball: a random reaction
  fx?.burst(ball.x, ball.y - ball.r * 0.6, ball.d, 8, 0xffffff, 2.5, 0.12 + ball.r * 0.05, 3);
  lobbyPuffT = 0.12;
}

// ---------- ÇIĞ SONSUZ ----------
function startCigEndless(opts = {}) {
  if (!CigPlus) return afterRules(() => startCigEndless(opts));
  loadShake();
  menus.closeAll();
  newStart();
  kitsFor('cig');
  G.lv = null;
  hideLevelHud();
  const daily = !!opts.daily;
  const fromMenu = G.state === 'menu' && G.mode === 'cig'; // lobby -> slope: the camera swoops out; retries cut cleanly
  leaveAgar();
  leaveEndless();
  G.lastRun = null;
  ui.cigReset?.();
  menus.hideMain(); stopMenuMusic();
  audio.init();
  if (!opts.retry) audio.ui();
  meta.track('run_start', { mode: 'cigEndless', daily });
  G.mode = 'cig';
  G.daily = daily;
  G.dailyNo = dailyNumber();
  G.dailySeed = dailySeed();
  G.runNo++;
  const seed = opts.seed ?? (daily ? G.dailySeed * 7919 + 13 : randomSeed());
  buildWorld(seed, (save.cigEndlessRuns?.() || 0) + G.runNo, daily);
  clearWaveVis();
  game.reset();
  G.paused = false;
  G.state = 'play';
  G.fovKick = 0; camZoom = 0;
  input.clear();
  lastPlusPlan = -1;
  ui.showPause(false);
  ui.startRun(daily ? `GÜNÜN DAĞI #${G.dailyNo}` : 'ÇIĞ SONSUZ');
  const showHint = !G.hinted && (save.cigTut?.() ?? 0) < 3;
  ui.hint(showHint, 'sürükle · küçükleri ye, büyüklerden kaç');
  if (showHint) { holdHint(); save.bumpCigTut?.(); }
  scene.fog.near = 70; scene.fog.far = 300;
  ball.sync();
  updateCamera(0, !fromMenu);
  plus.planTo(world.genD - 30);
  modeMusic('cig');
}
let lastPlusPlan = -1;
// The drag hint stays 6 s (or until the first drag, cigPlay). shortcut: ui.hint hides after 2 s and takes no duration, so its timer is replaced here; pass 6000 to ui.hint once it does.
function holdHint() {
  G.hintUp = true;
  clearTimeout(ui._hintT);
  ui._hintT = setTimeout(() => ui.el.hint.classList.add('hidden'), 6000);
}

// ---------- ÇIĞ DAĞLAR: 30 finite mountains ----------
// HUD: progress bar (gate marks + flag) from the existing top bar, plus #cig-lv: next barrier chip, size/speed chip, chain chip.
let lvHud = null;
function ensureLevelHud(plan) {
  const hud = ui.el.hud;
  if (!lvHud) {
    const mk = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
    const root = mk('div'); root.id = 'cig-lv';
    const row = mk('div', 'cgl-row');
    const gc = mk('div', 'cgl gc'), gs = mk('small'), gt = mk('b');
    gc.appendChild(gs); gc.appendChild(gt);
    const sz = mk('div', 'cgl sz');
    const ch = mk('div', 'cgl ch');
    row.appendChild(gc); row.appendChild(sz);
    root.appendChild(row); root.appendChild(ch);
    hud.appendChild(root);
    // ONE permanent gauge: ball size -> town size (stage gates = notches); once the town is being destroyed the same bar shows the destroyed % (notch = the 2-star goal)
    const g = mk('div'); g.id = 'cig-gauge';
    const gb = mk('div', 'gb'), gf = mk('i', 'gf');
    gb.appendChild(gf);
    const gi = mk('span', 'gi'), gtn = mk('span', 'gt');
    gi.textContent = '⚪'; gtn.textContent = '🏘️';
    const gl = mk('small'); gl.textContent = 'KASABA'; gtn.appendChild(gl);
    g.append(gi, gb, gtn);
    hud.appendChild(g);
    lvHud = { root, gc, gs, gt, sz, ch, g, gb, gf, gIco: gi, gl, gd: -1, gnotch: [], gk: '', s: '', t: '', z: '', c: '', r: -1, marks: [], gi: -1 };
  }
  lvHud.root.style.display = '';
  lvHud.g.style.display = 'none'; lvHud.gk = '';   // shown by the first payload that carries a gauge
  lvHud.s = lvHud.t = lvHud.z = lvHud.c = ''; lvHud.r = -1; lvHud.gi = -1; lvHud.marks.length = 0;
  lvHud.ch.style.display = 'none';
  hud.classList.add('cig-lvl');
  // ONE compact top bar: [ETAP chip | progress bar (+ star pips) | size chip | pause]
  const topBar = hud.querySelector('.hud-top'), pauseBtn = hud.querySelector('#btn-pause'), prog = hud.querySelector('.hud-progress');
  if (topBar && pauseBtn && ui.el.tons && ui.el.tons.parentNode !== topBar) topBar.insertBefore(ui.el.tons, pauseBtn);
  if (prog) {
    let sp = prog.querySelector('.cig-stars');
    if (!sp) { sp = document.createElement('div'); sp.className = 'cig-stars'; sp.innerHTML = '<i>★</i><i>★</i><i>★</i>'; prog.appendChild(sp); }
    lvHud.stars = Array.from(sp.children); lvHud.sc = '';
    sp.title = plan.stars.map((g) => g.text).join(' · ');
  }
  const town = hud.querySelector('.hud-progress .town');
  if (town) town.textContent = plan.town ? '🏘️' : '🏁';
  const bar = hud.querySelector('.hud-progress .bar');
  if (bar) {
    for (const e of Array.from(bar.querySelectorAll('.pt'))) e.remove();
    for (const g of plan.gates) {
      if (g.i === plan.S - 1 && !plan.town) continue;   // (with a town the final gate is a tick too: the town is the stretch after it)
      const m = document.createElement('i');
      m.className = 'pt gate';
      m.textContent = '⛔';
      m.style.left = (g.d / plan.length * 100).toFixed(1) + '%';
      bar.appendChild(m);
      lvHud.marks.push(m);
    }
  }
}
// level mode: the ball DIAMETER is the headline number, the (exploding) tons shrink to a compact secondary line
function tonsCompact(t) {
  const f = (v, u) => (v < 10 ? v.toFixed(1) : String(Math.round(v))).replace('.', fmtD(1.5)[1]) + u;   // (the decimal separator follows the language: fmtD(1.5) = "1,5" / "1.5")
  if (t < 1000) return f(t, ' t');
  if (t < 1e6) return f(t / 1e3, ' kt');
  return f(t / 1e6, ' Mt');
}
let lastHave = 0;
function showSizeReadout(info) {
  const el = ui.el.tons;
  if (!el) return;
  lastHave = info.lv.have;
  const main = '⚪ ' + tonsCompact(info.tons || 0);     // tons only: the metres already ride in the left "have → need" pill
  const c = el.firstChild;
  if (c && c.nodeType === 3 && c.nodeValue === main && el.childElementCount === 0) return;
  el.textContent = main;
}
function updateLevelHud(V) {
  const h = lvHud;
  if (!h) return;
  const m5 = Math.round(V.left / 5) * 5;
  const s = V.finalBroken ? 'BİTİŞ' : V.final ? 'FİNAL' : 'ETAP ' + (V.gateI + 1) + '/' + V.S;
  const t0 = V.finalBroken ? '🏁' : V.locked ? '👹 ' + fmtD(V.need) + ' m' : V.need > 0 ? '⛔ ' + fmtD(V.need) + ' m' : m5 + ' m';
  // KASABA mountains: ONE gauge "⚪ have → 🏘️ target" (the stage gates are ticks on the bar), the destroyed % once the town starts
  // one goal: the next town landmark your size does not smash yet (+ the town time your lead on the avalanche buys), in the town its % and clock
  const t = V.townNeed > 0 ? (V.finalBroken ? '🏘️ KASABA %' + (V.pct | 0) + (V.townT >= 0 ? ' · ⏳ ' + V.townT + ' SN' : '') : '⚪ ' + fmtD(V.have) + ' m ' + (V.lmkAll ? '✓ ' : '→ ') + V.lmkIcon + ' ' + V.lmkName + ' ' + fmtD(V.townNeed) + ' m' + (V.lead > 0 ? ' · ⏳ ' + V.lead + ' SN' : ''))
    : V.final || V.finalBroken ? s + ' · ' + t0 : t0;   // plain target (⛔ 1.6 m); the stage count lives in the bar's gate pips
  const r = V.finalBroken ? 2 : V.ready;
  if (h.s !== '-') { h.s = '-'; h.gs.textContent = ''; h.gs.style.display = 'none'; }
  if (t !== h.t) { h.t = t; h.gt.textContent = t; }
  const lv = ui.el.level;
  if (lv.textContent !== t) lv.textContent = t;   // the level label IS the ETAP chip now
  const lvOff = '';   // the size -> town pill stays up the whole run (the bar shows how far, the pill says what size the town needs)
  if (lv.style.display !== lvOff) lv.style.display = lvOff;
  if (r !== h.r) { h.r = r; h.gc.className = 'cgl gc r' + r; lv.classList.remove('lr0', 'lr1', 'lr2'); lv.classList.add('lr' + r); }
  if (h.stars) updateStars(V);
  const gk = V.finalBroken ? 99 : V.gateI;
  if (gk !== h.gi) { h.gi = gk; for (let i = 0; i < h.marks.length; i++) h.marks[i].classList.toggle('passed', i < gk); }
  updateGauge(V);
  if (introChip && introChip.style.display !== 'none' && (G.t > 5 || G.crushT > 0 || G.finalBroken)) introChip.style.display = 'none';   // the opening tip never lingers into the run / the town crush
  h.sz.style.display = 'none';   // the size/speed pill lives in the ETAP strip now
  const c = V.ters > 0 ? '🏔 ÇIĞ: ' + Math.round(V.ters) + ' m ↑' : V.chainMul >= 2 && !(G.crushT > 0) ? 'ZİNCİR x' + V.chainMul : '';   // (muted in the town-crush shot)
  if (c !== h.c) { h.c = c; h.ch.textContent = c; h.ch.style.display = c ? '' : 'none'; h.ch.classList.toggle('zn', c.startsWith('ZİNCİR')); }
  // the avalanche is close: red edge pulse
  const cl = ui.el.hud.classList;
  if (V.gap < CFG.lvl.chaseRed) cl.add('chase-near'); else if (V.gap > CFG.lvl.chaseRed + 10) cl.remove('chase-near');
}
// the ball-size -> town gauge (V.gauge / notchF / townPct / townGoal from cigplus); DOM is only written when the rounded state changes
function updateGauge(V) {
  const h = lvHud;
  if (!h || !(V.gaugeTo > 0)) return;
  const town = V.townNeed > 0 && (V.townPct > 0 || V.finalBroken);   // phase 2: the destroyed share of the town
  const ovf = !town && V.gauge >= 1 && V.ovf > 0;   // at the size cap the full bar turns into the overflow meter (bites -> a rampage); never an empty bar before the first capped bite
  const f = town ? V.townPct / 100 : ovf ? V.ovf : V.gauge, pct = Math.round(Math.max(0, Math.min(1, f)) * 100);
  const nf = town ? (V.townGoal > 0 ? [V.townGoal / 100] : []) : V.notchF;
  if (G.lv && G.lv.length > 0) {   // the goal is a number: "KASABA 340 m" under a big town icon (DOM only when the 10 m step changes)
    const dl = town ? 0 : Math.max(0, Math.ceil((G.lv.length - ball.d) / 10)) * 10;
    if (dl !== h.gd) { h.gd = dl; h.gl.textContent = dl > 0 ? 'KASABA ' + dl + ' m' : 'KASABA'; }
  }
  const k = (town ? 't' : 's') + pct + ':' + nf.length + ':' + (town ? 0 : Math.round(V.gauge * 50)) + (ovf ? 'o' : '');
  if (k === h.gk) return;
  if (h.gk === '' || h.gk[0] !== k[0]) {     // first payload or phase flip: rebuild the notches
    h.g.style.display = 'flex'; ui.el.hud.classList.add('has-gauge');
    for (const e of h.gnotch) e.remove();
    h.gnotch.length = 0;
    for (const x of nf) { const e = document.createElement('i'); e.className = 'gn'; e.style.left = (x * 100).toFixed(1) + '%'; h.gb.appendChild(e); h.gnotch.push(e); }
    h.gb.classList.toggle('t', town);
    h.gIco.textContent = town ? '🏘️' : '⚪';
  }
  h.gk = k;
  h.gb.classList.toggle('ovf', ovf);
  h.gf.style.width = pct + '%';
  for (let i = 0; i < h.gnotch.length; i++) h.gnotch[i].classList.toggle('passed', f >= nf[i]);
  const tp = V.townNeed > 0 ? (V.townPct >= V.townGoal && V.townGoal > 0 ? 3 : V.townPct >= V.townGoal * 0.55 ? 2 : V.townPct > 0 ? 1 : 0) : 0;
  if (ui.el.level.dataset.tp !== String(tp)) ui.el.level.dataset.tp = String(tp);
  const nr = V.townNeed > 0 && V.have < V.townNeed && V.have >= 0.8 * V.townNeed ? '1' : '0';   // within 20% of the town size: the chip glows
  if (ui.el.level.dataset.near !== nr) ui.el.level.dataset.near = nr;
}
// star pips: 0 = not yet, 1 = earned, 2 = impossible now (grey)
function updateStars(V) {
  const P = G.lv, st = game && game.stats;
  if (!P || !st || !P.stars) return;
  const fin = !!V.finalBroken, g3 = P.stars[2];
  const a = [fin ? 1 : 0, P.town ? ((st.townPct || 0) >= P.town.need - 1e-6 ? 1 : 0) : lastHave >= 2 * P.r2 - 1e-6 ? 1 : 0, 0];
  const neg = (bad) => (bad ? 2 : fin ? 1 : 0);
  switch (g3.kind) {
    case 'nobounce': a[2] = neg((st.bounces | 0) > 0); break;
    case 'nohit': a[2] = neg((st.hits | 0) > 0); break;
    case 'time': a[2] = neg(G.t > g3.t); break;
    case 'chain': a[2] = (st.maxMul | 0) >= g3.mul ? 1 : 0; break;
    case 'crates': a[2] = (st.crates | 0) >= g3.count ? 1 : 0; break;
    case 'gold': a[2] = (st.gold | 0) >= g3.count ? 1 : 0; break;
    case 'rival': a[2] = (st.rivalEaten | 0) > 0 ? 1 : 0; break;
    case 'statues': a[2] = (st.statues | 0) >= g3.count ? 1 : 0; break;
    case 'throne': a[2] = (st.throne | 0) >= 1 ? 1 : 0; break;
    case 'secret': a[2] = (st.secret | 0) >= 1 ? 1 : 0; break;
    case 'express': a[2] = st.express ? 1 : 0; break;
    case 'rolls': a[2] = (st.rolls | 0) >= g3.count ? 1 : 0; break;
    default: a[2] = fin ? 1 : 0;
  }
  const vis = V.final || fin ? '1' : '0', sp = lvHud.stars[0].parentNode;   // the pip row fades in at the finale only (one row up top)
  if (sp.style.opacity !== vis) { sp.style.transition = 'opacity .6s'; sp.style.opacity = vis; }
  const k = a.join('');
  if (k === lvHud.sc) return;
  lvHud.sc = k;
  for (let i = 0; i < 3; i++) lvHud.stars[i].className = a[i] === 1 ? 'on' : a[i] === 2 ? 'dead' : '';
}
function hideLevelHud() {
  hideIntroChip();
  if (lvHud) { lvHud.root.style.display = 'none'; lvHud.g.style.display = 'none'; }
  if (ui.el.level) ui.el.level.style.display = '';
  document.getElementById('hud')?.classList.remove('has-gauge');
  try { if (ui.el.tons) { ui.el.tons.textContent = ''; ui.lastTonsText = ''; if (ui._cg) ui._cg.kg = -1; } } catch { /* optional */ }
  const hud = ui.el?.hud;
  if (hud) {
    hud.classList.remove('cig-lvl', 'chase-near');
    const tb = hud.querySelector('.hud-top');
    if (tb && ui.el.tons && ui.el.tons.parentNode === tb) tb.parentNode.insertBefore(ui.el.tons, tb.nextSibling);
    hud.querySelector('.cig-stars')?.remove();
    if (lvHud) lvHud.stars = null;
    ui.el.level?.classList.remove('lr0', 'lr1', 'lr2');
    if (ui.el.level) delete ui.el.level.dataset.tp;
    const town = hud.querySelector('.hud-progress .town');
    if (town && town.textContent === '🏁') town.textContent = '🏘️';
    const bar = hud.querySelector('.hud-progress .bar');
    if (bar) for (const e of Array.from(bar.querySelectorAll('.pt.gate'))) e.remove();
  }
}

// the menu cards read a "level"-shaped object (name, boss, length, goals)
function planAsLevel(plan) {
  return { id: plan.n, name: plan.name, boss: plan.boss, act: 1, length: plan.length, goals: plan.stars.map((s) => ({ text: s.text })) };
}

// intro card (first time a mechanic appears), then the mountain
function playCigLevel(n, opts = {}) {
  const plan = dagPlan(n);
  if (!opts.retry && plan.intro && !save.cigIntroSeen(n) && menus.showCigIntro) {
    if (menus.showCigIntro(plan, () => { save.markCigIntro(n); startCigLevel(n, opts); })) return;
  }
  startCigLevel(n, opts);
}

// arg: 1..30 or { daily: true }. opts: { retry, force (debug: ignore the locks) }
// ÇIĞ EŞLİĞİ: consecutive mountain wins (no fail between) = +5% start size per level, max +25%
const streakGet = () => { try { return Math.max(0, Math.min(5, parseInt(localStorage.getItem('cigStreak') || '0', 10) || 0)); } catch { return 0; } };
const streakSet = (v) => { try { localStorage.setItem('cigStreak', String(Math.max(0, v | 0))); } catch { /* optional */ } };

// KABUS records keyed by plan.id ('kabus'+n): save.recordCigLevel clamps to the DAĞ numbers, so they would overwrite DAĞ n
const kabusRec = () => { try { return JSON.parse(localStorage.getItem('patpat.kabus') || '{}') || {}; } catch { return {}; } };
function kabusRecord(id, r) {
  const all = kabusRec(), o = all[id] || { stars: 0, best: null };
  o.stars = Math.max(o.stars, r.stars);
  if (!o.best || r.tons > o.best.tons) o.best = { tons: r.tons, size: r.size, time: r.time };
  all[id] = o;
  try { localStorage.setItem('patpat.kabus', JSON.stringify(all)); } catch { /* optional */ }
  return o;
}

const DAILY_N = [5, 7, 8, 10, 12, 13, 15];   // the daily mountain's tier by weekday (Sun..Sat): the same for every save, ~90 s
function startCigLevel(arg, opts = {}) {
  menus.closeAll();
  const daily = !!(arg && typeof arg === 'object' && arg.daily);
  const force = !!opts.force || DEBUG;
  const week = arg?.week ? arg : null;   // HAFTANIN KASABASI: a ready plan (weekly.js)
  const kabus = !daily && !!opts.kabus && (force || save.cigCleared() >= KABUS_COUNT);
  if (daily && !force && !save.cigDailyOpen()) { ui.toast?.("Günün Dağı için DAĞ 3'ü bitir"); return; }
  let n = week ? week.n : daily ? DAILY_N[new Date().getDay()] : Math.max(1, Math.min(MAX_DAG, Math.round(Number(arg)) || 1));
  if (!daily && !week && !force && n > save.cigUnlocked()) n = save.cigUnlocked();
  if (!CigPlus) return afterRules(() => startCigLevel(arg, opts));
  loadShake();
  newStart();
  kitsFor('cig');
  const fromMenu = G.state === 'menu' && G.mode === 'cig'; // lobby -> slope: the camera swoops out; retries cut cleanly
  leaveAgar();
  leaveEndless();
  G.lastRun = null;
  ui.cigReset?.();
  menus.hideMain(); stopMenuMusic();
  audio.init();
  if (!opts.retry) audio.ui();
  G.dailySeed = dailySeed();
  G.dailyNo = dailyNumber();
  const assist = !daily && !week && !kabus && save.cigLvFails(n) >= 3 ? 1 : 0;   // three losses in a row on the same mountain: a quiet helping hand
  const basePlan = week || (kabus ? kabusPlan(n) : dagPlan(n, daily ? { daily: true, seed: G.dailySeed * 7919 + 13, dailyNo: G.dailyNo } : { assist }));
  meta.track('run_start', { mode: 'cigLevel', level: n, daily });
  const streak = daily || week || kabus ? 0 : streakGet();
  // dagPlan caches a frozen plan: apply the streak start bonus to a shallow copy
  const plan = streak > 0 ? { ...basePlan, r0: basePlan.r0 * (1 + 0.05 * streak) } : basePlan;
  G.mode = 'cig';
  G.daily = daily;
  G.lv = plan;
  G.runNo++;
  G.comboCoins = 0; G.cmTier = 0; G.lootGot = null; G.crown = false;
  buildWorld(plan.seed, plan.n, daily, plan);
  if (plan.mod && plan.mod.night && !daily) { scene.fog.color.lerp(NIGHT_C, 0.5); if (scene.background && scene.background.isColor) scene.background.lerp(NIGHT_C, 0.5); }   // GECE: darker fog tint
  clearWaveVis();
  game.reset();
  G.paused = false;
  G.state = 'play';
  G.fovKick = 0; camZoom = 0; G.peakD = 0;
  input.clear();
  lastPlusPlan = -1;
  ui.showPause(false);
  ui.startRun(plan.label);
  if (plan.crown) { try { game._msg(2, '👑 ' + plan.crown.text); } catch { /* optional */ } }   // KABUS: the 4th star up front
  if (streak > 0) { try { game._msg(2, '🔥 SERİ x' + streak + ' · +' + 5 * streak + '% BAŞLANGIÇ'); } catch { /* optional */ } }
  ensureLevelHud(plan);
  showIntroChip(plan);
  if (week) { const t = week.week.begin(); game._msg(2, t.counted ? '🏘️ DENEME ' + t.no + '/3' : '🏘️ ANTRENMAN (hak bitti)'); }
  const showHint = plan.n <= 2 && (plan.n === 1 || (!G.hinted && (save.cigTut?.() ?? 0) < 3));
  ui.hint(showHint, 'sürükle · küçükleri ye, kapıyı kır');
  if (showHint && plan.n !== 1) save.bumpCigTut?.();
  if (showHint && plan.n === 1) holdHint();
  scene.fog.near = 70; scene.fog.far = 300;
  ball.sync();
  updateCamera(0, !fromMenu);
  plus.planTo(Math.min(world.genD, world.planEnd || Infinity) - 30);
  modeMusic(plan.kabus ? 'cigmoll' : 'cig');
}

const clock = (t) => { const s = Math.max(0, Math.round(t)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

function finishCigLevel() {
  if (G.state !== 'end') return;
  const plan = G.lv;
  const win = G.cause === 'win';
  const r = game.result();
  const st = game.stats;
  const n = plan.n, daily = G.daily;
  const peakD = Math.max(G.peakD || 0, ball.d);
  const sim = !!window.__cigCalib;   // (debug balance runs must not touch the save file or open menus)
  G.result = r;
  ui.hint(false);
  hideLevelHud();
  if (!sim) { ui.buffClear?.(); ui.hungerHide?.(); ui.cigReset?.(); ui.speedLines?.(0); ui.el.hud.classList.add('hidden'); }   // (the menu card replaces the HUD)
  G.state = 'result';
  if (plan.week) { if (!sim) finishWeekRun(plan, win, r, st, peakD); return; }
  if (win) {
    const goalsMet = evalStars(plan, { finished: true, finalR: G.finalR, bounces: st.bounces, hits: st.hits, crates: st.crates, gold: st.gold, maxMul: st.maxMul, time: st.time, rivalEaten: st.rivalEaten, statues: st.statues, secret: st.secret, throne: st.throne, rolls: st.rolls, townPct: st.townPct, express: st.express });
    const townPct = plan.town ? Math.round(100 * (st.townPct || 0)) : -1;
    const stars = Math.max(1, goalsMet.filter(Boolean).length);
    G.lastEval = { win, stars, goalsMet };
    if (sim) return;
    G.lastRun = { mode: 'cig', town70: townPct >= 70, record: false, lost: false };
    if (plan.kabus) {   // KABUS: own record under plan.id, no DAĞ progress / streak / boss loot; the crown (cigplus already saved it) is the 4th star
      const prevK = (kabusRec()[plan.id] || { stars: 0 }).stars;
      kabusRecord(plan.id, { stars, tons: r.tons, size: 2 * G.finalR, time: st.time });
      const bonus = [15, 22, 30];
      let coins = 5 + 2 * stars + (G.comboCoins | 0);
      for (let k = prevK + 1; k <= stars; k++) coins += bonus[k - 1];
      coins = Math.round(coins * plan.coinK); G.comboCoins = 0;
      save.addCoins(coins); save.recordRun(r.tons); notifSync(true);
      if (G.destroyed) meta.track('destroy', { n: G.destroyed });
      meta.track('cig_end', { level: n, stars, tons: r.tons, pct: plan.town ? st.townPct || 0 : 0.9, reached: true, daily: false, kabus: true, theme: scenery.theme.id, endless: false });
      const seasonT = meta.awardSeasonRun({ mode: 'cig', stars });
      const lvK = planAsLevel(plan);
      menus.showLevelComplete({
        level: lvK, stars, goalsMet, rewards: { coins, crystals: 0 }, hasNext: n < MAX_DAG,
        labels: { banner: 'KABUS ' + n + ' TAMAM!', bossBanner: 'PATRON YENİLDİ!', next: 'SONRAKİ KABUS ▶', map: 'KABUS', retry: '↻ TEKRAR' },
        chips: [G.crown ? '👑 KABUS TACI!' : '👑 TAÇ YOK', '⚪ ' + fmtD(2 * G.finalR) + ' m', '⚖️ ' + tonsCompact(r.tons), '⏱ ' + clock(st.time)].concat(seasonT && meta.unlocked('season') ? ['🧣 +' + seasonT] : []),
      }, {
        onNext: () => startCigLevel(n + 1, { kabus: true }),
        onRetry: () => startCigLevel(n, { kabus: true, retry: true }),
        onMap: () => { toMenu(); menus.openCigLevels?.(n); },
      });
      return;
    }
    const prevBest = daily ? 0 : save.cigTownPct(n);   // (read before the record overwrites it: a replay pays for every % above your best)
    const rec = daily ? null : save.recordCigLevel(n, { stars, tons: r.tons, size: 2 * G.finalR, time: st.time, pct: townPct >= 0 ? townPct : undefined });
    if (!daily) { save.cigLvFailReset(n); streakSet(streakGet() + 1); }
    const firstClear = !!(rec && rec.firstClear);
    const prev = rec ? rec.prevStars : 0;
    const dailyRe = daily && (save.dailyFor(G.dailySeed)?.pct || 0) >= 1;   // the daily mountain pays in full once a day, 5 ❄️ after that
    let coins = daily ? 20 + 4 * n : firstClear ? 25 + 4 * n + (plan.boss ? (plan.bigBoss ? 250 : 100) : 0) : 5 + 2 * stars + Math.max(0, townPct - prevBest);
    const newBest = !daily && !firstClear && townPct > prevBest ? townPct - prevBest : 0;
    G.lastRun.record = newBest > 0;
    const bonus = [15, 22, 30];
    for (let k = prev + 1; k <= stars; k++) coins += bonus[k - 1];
    if (dailyRe) coins = 5;
    let crystals = 0;
    if (plan.boss && !daily) { if (firstClear) crystals += plan.bigBoss ? 5 : 2; if (stars === 3 && prev < 3) crystals += plan.bigBoss ? 2 : 1; }
    if (plan.coinK > 1 && !dailyRe) coins = Math.round(coins * plan.coinK);   // ALTIN / HAZİNE / ŞİMŞEK modifiers (the daily one too)
    const comboC = G.comboCoins | 0; G.comboCoins = 0;
    coins += comboC;
    let lootChip = null;
    if (G.lootGot && !daily) {   // BOSS GANİMETİ: boss-themed unlock the first time, else ❄️ + 💎
      const LOOT = { yeti: ['trail', 'simsek'], robot: ['skin', 'robot'], golem: ['trail', 'fire'] }[G.lootGot];
      if (LOOT && !save.isOwned(LOOT[0], LOOT[1])) { save.own(LOOT[0], LOOT[1]); lootChip = '✨ Ganimet: yeni ' + (LOOT[0] === 'skin' ? 'top' : 'iz') + '!'; }
      else { crystals += 1; coins += 40; lootChip = '✨ Ganimet: +40 ❄️ +1 💎'; }
    }
    save.addCoins(coins);
    if (crystals) save.addCrystals(crystals);
    save.recordRun(r.tons); notifSync(true);
    if (daily) save.recordDaily(G.dailySeed, { tons: r.tons, pct: 1, stars });
    if (G.destroyed) meta.track('destroy', { n: G.destroyed });
    meta.track('cig_end', { level: n, stars, tons: r.tons, pct: plan.town ? st.townPct || 0 : 0.9, reached: true, daily, theme: scenery.theme.id, endless: false });
    const seasonT = meta.awardSeasonRun({ mode: 'cig', stars });
    const trophy = !daily && firstClear && n % 5 === 0;   // a world's last town conquered: its KALE / KULE joins the YETİ KÖYÜ plaza
    if (trophy) meta.addTrophy(n / 5);   // (meta's cig_end handler may have placed it already: addTrophy is idempotent)
    meta.track('cig_progress', { tons: r.tons, dist: peakD });
    const hasNext = !daily && n < MAX_DAG;
    const townOk = townPct >= 0 && townPct >= Math.round(100 * plan.town.need);   // below the town goal: a neutral banner and the shortfall first (not "TOWN 0% DESTROYED")
    menus.showLevelComplete({
      level: planAsLevel(plan), stars, goalsMet, rewards: { coins, crystals }, hasNext, simple: !daily && !plan.kabus && firstClear && n <= 2,
      labels: { banner: townOk ? 'KASABA %' + townPct + ' YIKILDI' : 'DAĞ TAMAM!', bossBanner: 'PATRON YENİLDİ!', next: 'SONRAKİ KASABA ▶', map: 'KASABALAR', retry: '↻ TEKRAR' },
      chips: (st.near ? [st.near.text] : []).concat(townPct >= 0 ? [!daily && !firstClear ? '🏘️ %' + townPct + ' · rekor %' + Math.max(townPct, prevBest) : '🏘️ ' + townPct + '%' + (townOk ? '' : ' / ' + Math.round(100 * plan.town.need) + '%')] : []).concat(newBest ? ['YENİ REKOR! +' + newBest + ' ❄️'] : [], townPct >= 100 ? ['KASABA DÜMDÜZ!'] : []).concat(['⚪ ' + fmtD(2 * G.finalR) + ' m', '⚖️ ' + tonsCompact(r.tons), '⏱ ' + clock(st.time)]).concat(comboC ? ['🔥 +' + comboC] : [], plan.bigBoss && firstClear ? ['👑 PATRON ÖDÜLÜ'] : [], lootChip ? [lootChip] : [], trophy ? ['🏆 KUPA KÖYÜNDE!'] : [], seasonT && meta.unlocked('season') ? ['🧣 +' + seasonT] : []),
      special: !daily && firstClear && n === 10 ? '∞ ÇIĞ SONSUZ AÇILDI!' : !daily && firstClear && n === MAX_DAG ? '🏆 TÜM DAĞLAR TAMAM!' : null,
    }, {
      onNext: () => playCigLevel(n + 1),
      onRetry: () => startCigLevel(daily ? { daily: true } : n, { retry: true }),
      onMap: () => { toMenu(); menus.openCigLevels?.(n); },
    });
  } else {
    G.lastEval = { win, stars: 0, goalsMet: [false, false, false] };
    if (sim) return;
    G.lastRun = { mode: 'cig', town70: false, record: false, lost: G.cause === 'wave' };
    if (!daily && !plan.kabus) { save.cigLvFail(n); streakSet(0); }
    if (G.comboCoins) { save.addCoins(G.comboCoins | 0); G.comboCoins = 0; }   // combo coins are kept even on a loss
    save.recordRun(r.tons); notifSync(true);
    if (G.destroyed) meta.track('destroy', { n: G.destroyed });
    meta.track('cig_end', { level: n, stars: 0, tons: r.tons, pct: Math.min(0.99, peakD / plan.length), reached: false, daily, theme: scenery.theme.id, endless: false });
    meta.track('cig_progress', { tons: r.tons, dist: peakD });
    const wave = G.cause === 'wave', bossF = G.cause === 'boss' && G.bossFail, crash = G.cause === 'crash';
    const lb = G.lastBounce && G.lastBounce.i >= (G.gateIdx || 0) ? G.lastBounce : null;   // (only while that barrier is still the one that stopped you)
    const tip = bossF ? 'PATRON ' + fmtD(G.bossFail.need * 2) + ' m idi, sen ' + fmtD(G.bossFail.have * 2) + ' m. Yolda daha çok ye, daha büyük gel!' : lb ? 'KAPI ' + (lb.i + 1) + ': ' + fmtD(lb.need * 2) + ' m gerekiyordu, sen ' + fmtD(lb.have * 2) + ' m idin.'
      : crash ? 'Kırmızı işaretlere dikkat: engellerin etrafından dolan.' : wave ? 'Durma: çığ arkandan geliyor.' : 'Küçükleri ye, durursan kar erir.';
    menus.showLevelFailed({
      level: planAsLevel(plan), cause: G.cause, title: bossF ? 'PATRONA ÇARPTIN — daha büyük gel!' : crash ? 'ÇARPTIN!' : wave ? 'ÇIĞ SENİ YAKALADI!' : 'ERİDİN!', icon: bossF || crash ? '💥' : wave ? '🌨️' : '💧', tip,
      distance: peakD, stats: { distance: peakD }, labels: { retry: '↻ TEKRAR DENE', map: 'KASABALAR' }, ...(st.near && st.near.frac < 0.25 ? { tip: st.near.text } : {}),
    }, {
      onRetry: () => startCigLevel(daily ? { daily: true } : n, { retry: true, kabus: plan.kabus }),
      onMap: () => { toMenu(); menus.openCigLevels?.(n); },
    });
  }
}

// HAFTANIN KASABASI: medals instead of stars, this device's own best (weekly.js); no DAĞ record, no streak
function finishWeekRun(plan, win, r, st, peakD) {
  const wk = plan.week, W = wk.finish({ pct: 100 * (st.townPct || 0) }, save);
  G.lastEval = { win, stars: W.medal, goalsMet: [W.medal > 0, W.medal > 1, W.medal > 2] };
  G.lastRun = { mode: 'cig', town70: W.pct >= 70, record: W.newBest, lost: !win };
  const comboC = G.comboCoins | 0; G.comboCoins = 0;
  if (comboC) save.addCoins(comboC);
  save.recordRun(r.tons); notifSync(true);
  if (G.destroyed) meta.track('destroy', { n: G.destroyed });
  meta.track('cig_progress', { tons: r.tons, dist: peakD });
  const tries = W.left ? W.left + ' hak daha var' : 'Haklar bitti: sırada antrenman';
  const handlers = {
    onNext: () => { toMenu(); menus.openCigLevels?.(); },
    onRetry: () => startCigLevel(wk.again(), { retry: true }),
    onMap: () => { toMenu(); menus.openCigLevels?.(); },
  };
  const labels = { banner: 'KASABA %' + W.pct + ' YIKILDI', retry: W.left ? '↻ TEKRAR (' + W.left + ')' : '↻ ANTRENMAN', map: 'KASABALAR', next: 'KASABALAR' };
  if (win) {
    menus.showLevelComplete({
      level: { id: wk.weekNo, name: plan.name, act: 1, goals: [{ text: '%60 · BRONZ · 100 ❄️' }, { text: '%80 · GÜMÜŞ · 200 ❄️ 💎2' }, { text: '%95 · ALTIN · 300 ❄️ 💎5' }] },
      stars: W.medal, goalsMet: G.lastEval.goalsMet, rewards: { coins: W.coins + comboC, crystals: W.crystals }, hasNext: false, labels,
      chips: ['🏘️ %' + W.pct + ' · rekor %' + W.best].concat(W.got.length ? [W.got.map((m) => m.icon).join('') + ' MADALYA!'] : [], [W.counted ? tries : 'Antrenman: rekora sayılmaz']),
    }, handlers);
  } else {
    menus.showLevelFailed({
      level: { id: wk.weekNo, name: plan.name, act: 1, goals: [] }, cause: G.cause, title: G.cause === 'wave' ? 'ÇIĞ SENİ YAKALADI!' : G.cause === 'crash' ? 'ÇARPTIN!' : 'ERİDİN!', icon: wk.icon, tip: tries,
      distance: peakD, stats: { distance: peakD }, labels: { retry: labels.retry, map: 'KASABALAR' },
    }, handlers);
  }
}

// Rewards go quietly into the counters; one clean result screen.
function finishCig() {
  if (G.state !== 'end') return;
  if (G.lv) { finishCigLevel(); return; }
  G.state = 'result';
  const r = game.result();
  G.result = r;
  ui.hint(false);
  const comboC = G.comboCoins | 0; G.comboCoins = 0;
  const coins = Math.round(Math.sqrt(Math.max(0, r.tons)) * 1.5 + r.dist / 40) + comboC;
  save.addCoins(coins);
  save.recordRun(r.tons); notifSync(true);
  if (G.daily) save.recordDaily(G.dailySeed, { tons: r.tons, pct: 0, stars: 0 });
  const rec = { tons: r.tons, dist: r.dist, tier: r.tier, tierName: r.tierName };
  let isBest = false;
  if (save.recordCigEndless) isBest = !!save.recordCigEndless(rec);
  else meta.track('cig_endless_end', { ...rec, endless: true });
  G.lastRun = { mode: 'cig', town70: false, record: isBest, lost: r.cause === 'wave' };
  const best = save.cigEndlessBest?.() || { tons: r.tons, dist: r.dist };
  meta.track('cig_progress', { tons: r.tons, dist: r.dist });
  const wave = r.cause === 'wave';
  ui.showResult({
    endless: true,
    title: wave ? 'ÇIĞ SENİ YAKALADI!' : r.cause === 'crash' ? 'ÇARPTIN!' : 'ERİDİN!',
    tip: r.cause === 'crash' ? 'Kırmızı işaretlere dikkat: engellerin etrafından dolan.' : wave ? 'Hızını koru ve yemeye devam et: durursan çığ yakalar.' : 'Beyaz olanları ye, turuncu ve kırmızılardan kaç. Yemezsen erirsin.',
    tons: r.tons, dist: r.dist, distance: r.dist, best, isBest, newBest: isBest, cause: wave ? 'wave' : r.cause,
    tierName: r.tierName, coins, hasNext: false,
  }, audio);
  G.state = 'result';
  if (isBest) { audio.win(); platform.haptic('success'); }
}

// ---------- SİLKELEN! (shakeout.js, lazy): between a ÇIĞ win / an endless run and its card ----------
let shakeMod = null, shake = null;
function loadShake() { if (!shakeMod) import('./shakeout.js').then((m) => { shakeMod = m; }, () => {}); }
// true while the heap is (about to be) on screen: the card waits for it
function shakeFrame(dt) {
  if (shake) return !shake.done;
  G.endReal = (G.endReal || 0) + dt;
  const win = G.cause === 'win';
  if (window.__cigCalib || !shakeMod || (G.lv && !win) || G.endReal < (win ? 0.2 : 1.25) || game?.tx?.busyT > 0) return false;   // (a town finale plays out first)
  const eaten = game.stats.eaten || G.eaten;
  if (!win) { ball.setRadius(Math.max(ball.r, Math.min(G.peakR || ball.r, 40))); clearWaveVis(); }   // an endless run ends melted / buried: the ball comes back for its heap
  try { shake = shakeMod.Shakeout.make({ scene, ball, world, lib, material: propMat, eaten, camera, reduced: calmMotion(), scenery, sfx: (k) => cigHost.sfx(k, 0.7, 3) }); }
  catch (e) { console.error(e); shakeMod = null; }   // (the result card must come, heap or no heap)
  if (!shake) return false;
  hideEnemyBars(); hideLevelHud(); hideIntroChip();
  ui.hint(false); ui.speedLines?.(0); ui.cigReset?.(); ui.el.hud.classList.add('hidden');
  if (cues) cues.posts.visible = cues.streaks.visible = false;
  return true;
}
// the card is up: keep a picture of the heap for sharing and let the card show it
function dressCard() {
  if (!shake) return;
  post.render(scene, camera);   // (the drawing buffer is only readable in the tick that drew it)
  const src = renderer.domElement, photo = document.createElement('canvas');
  photo.width = src.width; photo.height = src.height;
  photo.getContext('2d').drawImage(src, 0, 0);
  shake.photo = photo;
  const r = G.result, mountain = !!G.lv;
  const card = mountain ? document.querySelector('.fm-resov:not(.fail)') : document.getElementById('result');
  shake.dress(card, {
    onShare: mountain ? () => shareCard({ mode: G.daily ? 'Günün Dağı' : G.lv.name, big: tonsCompact(r.tons), unit: '', challenge: 'Beni geçebilir misin? 🏔️', photo: shake.photo, line: shake.line }) : null,
    onAgain: (n) => { if (n === 3) { save.addCoins(25); ui.toast('Sürpriz! +25 ❄️'); } },
  });
}
function endShake() { if (!shake) return; shake.dispose(); shake = null; }

// ---------- pause / buttons ----------
function pause(on) {
  if (G.state !== 'play' && !(G.state === 'runner' && runner?.state === 'play')) return;
  if (duel?.racing()) { if (on) duel.askLeave(); return; }   // (a duel never stops: the other player keeps running)
  G.paused = on;
  ui.showPause(on);
  if (on) {
    syncPauseToggles();
    const st = document.getElementById('pause-stats');
    if (st) {
      st.textContent = G.mode === 'runner' && runner
        ? `${fmtN(runner.b.s)} m · ${fmtN(runner.score)} puan`
        : G.lv ? `${fmtN(ball.d)} / ${fmtN(G.lv.length)} m · ${fmtD(2 * ball.r)} m`
          : `${fmtN(ball.d)} m · ${fmtTons(game ? game.totalTons() : 0)}`;
    }
  }
  if (on) audio.setRoll(0, 0);
  music.duck(on);
  if (on) endHold(); else startHold();
  if (input.clear) input.clear(); else input.consumeDx(); // swipes made on the pause screen must not fire (lane / jump / drag) on resume
}

// Resuming holds the run for a second with 3-2-1 and swallowed input, so nothing hits you before your thumb is back.
let holdEl = null;
function startHold() {
  if (G.mode === 'runner' && runner?.holdFor) { runner.holdFor(0.9); G.holdRunner = true; } else G.holdRunner = false;
  G.hold = 1;
  if (!holdEl) {
    holdEl = document.createElement('div');
    holdEl.id = 'resume-count';
    holdEl.style.cssText = 'position:fixed;left:0;right:0;top:30%;z-index:40;pointer-events:none;text-align:center;font-size:96px;font-weight:900;color:#fff;-webkit-text-stroke:5px #17345C;paint-order:stroke fill';
    document.body.appendChild(holdEl);
  }
  holdEl.textContent = '3';
  holdEl.hidden = false;
}
function endHold() { G.hold = 0; if (holdEl) holdEl.hidden = true; }
function tickHold(dt) {
  if (!(G.hold > 0) || G.paused) return;
  input.clear();
  if ((G.hold -= dt) <= 0) return endHold();
  const n = String(Math.ceil(G.hold * 3));
  if (holdEl.textContent !== n) holdEl.textContent = n;
}

// Buttons may be missing/renamed by the HTML: never throw from the boot path.
function bind(id, fn) {
  if (document.getElementById(id)) ui.on(id, fn);
}
function restartSame() {
  audio.ui();
  G.paused = false;
  ui.showPause(false);
  music.duck(false);
  if (G.mode === 'runner') { startEndless(runner?.level || null, { retry: true }); }
  else if (G.lv) startCigLevel(G.lv.week ? G.lv.week.again() : G.daily ? { daily: true } : G.lv.n, { retry: true });
  else startCigEndless({ daily: G.daily, retry: true });
}

bind('btn-play', () => startEndless());            // OYNA / BAŞLA = YETİ RUSH
bind('btn-daily', () => afterModels(() => startCigLevel({ daily: true })));
bind('btn-pause', () => { audio.ui(); pause(true); });
bind('cig-pulse', () => { if (G.mode === 'cig') game?.firePulse(); });
bind('btn-resume', () => { audio.ui(); pause(false); });
bind('btn-restart', restartSame);
function syncPauseToggles() {
  for (const [id, on] of [['btn-p-sound', !audio.isMuted()], ['btn-p-music', musicOn], ['btn-p-haptic', platform.hapticsEnabled()]]) {
    document.getElementById(id)?.classList.toggle('off', !on);
  }
}
bind('btn-p-sound', () => { audio.setMuted(!audio.isMuted()); ui.setToggle('sound', !audio.isMuted()); syncMusicMute(); syncPauseToggles(); audio.ui('toggle'); });
bind('btn-p-music', () => { musicOn = !musicOn; syncMusicMute(); try { localStorage.setItem('cig.music.muted', musicOn ? '0' : '1'); } catch { /* ignore */ } syncPauseToggles(); });
bind('btn-p-haptic', () => { platform.setHapticsEnabled(!platform.hapticsEnabled()); syncPauseToggles(); platform.haptic('medium'); });
bind('btn-quit', () => { audio.ui(); toMenu(); });
bind('btn-menu', () => { audio.ui(); toMenu(); });
bind('btn-endless', () => startEndless());
bind('btn-shop', () => openWardrobe());
bind('btn-retry', () => {
  audio.ui();
  if (G.mode === 'runner') startEndless(runner?.level || null, { retry: true });
  else if (G.lv) startCigLevel(G.lv.week ? G.lv.week.again() : G.daily ? { daily: true } : G.lv.n, { retry: true });
  else startCigEndless({ daily: G.daily, retry: true });
});
bind('btn-next', () => {
  audio.ui();
  if (G.mode === 'runner') {
    // A second (and third...) revive is allowed: the runner charges the escalating crystal price (1, 2, 4, 8) itself
    // and stays in 'over' when it can't be paid; only then does this button read as "ANA MENÜ".
    if (runner && runner.state === 'over') {
      runner.revive?.();
      if (runner.state !== 'over') { ui.hideResult(); return; }   // revived: the run goes on, no menu bounce
    }
    toMenu();
    return;
  }
  toMenu();
});
bind('btn-revive', () => { if (runner?.state === 'over') runner.revive?.(); });
bind('btn-revive-end', () => { if (runner?.declineRevive) runner.declineRevive(); else toMenu(); });
bind('btn-share', async () => {
  audio.ui();
  let text;
  if (G.mode === 'runner' && runner?.daily && ui.lastShareText) {
    text = ui.lastShareText;
  } else if (G.mode === 'runner' && runner) {
    text = `❄️ PATPAT · ${tr('Yeti Kaçışı')}
📏 ${fmtN(runner.b.s)} m
🏆 ${tr('Skor')} ${fmtN(runner.score)}
❄️ ${runner.coins}
${tr('Beni geçebilir misin?')}`;
  } else {
    if (!G.result) return;
    text = shareText(G.result);
  }
  const res = await platform.share({ text });
  meta.track('share', {});
  if (res === 'copied') ui.toast('Panoya kopyalandı!');
});
bind('btn-sound', () => {
  audio.init();
  audio.setMuted(!audio.isMuted());
  syncMusicMute();
  ui.setToggle('sound', !audio.isMuted());
  audio.ui();
});
bind('btn-haptic', () => {
  platform.setHapticsEnabled(!platform.hapticsEnabled());
  ui.setToggle('haptic', platform.hapticsEnabled());
  platform.haptic('medium');
});
function setVisualLabel() {
  const mode = VISUAL_MODES.find((v) => v.id === visualMode) || VISUAL_MODES[0];
  const el = document.getElementById('btn-visual');
  if (el) el.textContent = `🎨 ${mode.name}`;
}
bind('btn-visual', () => {
  audio.ui();
  cycleVisual();
});
setVisualLabel();
try { ui.setToggle('sound', !audio.isMuted()); ui.setToggle('haptic', platform.hapticsEnabled()); } catch { /* optional buttons */ }

function shareText(r) {
  return `❄️ PATPAT · ${tr("ÇIĞ SONSUZ")}\n🌋 ${tr(r.tierName)}\n⚖️ ${fmtTons(r.tons)}\n📏 ${fmtN(r.dist)} m\n${tr("Beni geçebilir misin?")}`;
}

// ---------- ÇIĞ SONSUZ: per-frame ----------
function popText(text, at, cls) {
  _v.set(at.x, (at.y ?? 0) + (at.h ?? at.r ?? 1) * 0.8, -at.d).project(camera);
  if (_v.z > 1) return;
  ui.float(text, (_v.x * 0.5 + 0.5) * window.innerWidth, (-_v.y * 0.5 + 0.5) * window.innerHeight, cls);
}

function cigAhead() {
  return clamp(scene.fog.far + 20, CFG.viewAhead, CFG.viewAheadMax);
}

// One ÇIĞ frame. `dt` is real time; the rules get the time-scaled (slow-mo / hit-stop) step.
function cigFrame(dt) {
  if (G.state === 'play') G.endReal = 0;
  if (!G.paused && !(G.hold > 0)) {
    let gdt = dt * G.timeScale;
    if (G.timeScale < 1) G.timeScale = Math.min(1, G.timeScale + dt * 0.5);
    G.hitStopCd -= dt;
    if (G.hitStop > 0) { G.hitStop -= dt; gdt *= 0.05; }
    if (G.fovKick > 0) G.fovKick = Math.max(0, G.fovKick - dt * 12);
    camZoom = Math.max(0, camZoom - dt * 0.12);
    if (G.state === 'play') cigPlay(gdt);
    else if (G.state === 'end') {
      if (shake) { if (shake.done) { finishCig(); dressCard(); } }
      else {
        game.updateEnd(gdt);
        if (!shakeFrame(dt) && !shake && !(game?.tx?.busyT > 0) && G.endT > (G.cause === 'win' ? (G.crushDone ? 2.6 : 2.0) : 1.25)) finishCig();
      }
    } else if (G.state === 'result' && !shake) game.updateEnd(gdt * 0.5);
    if (plus) {
      plus.update(gdt, ball, G);
      plus.planTo(Math.min(world.genD, world.planEnd || Infinity) - 30);
    }
    ball.tick(dt);
    if (G.state === 'menu') lobbyUpdate(dt);
    ball.sync();
    world.update(gdt, ball.d, cigAhead(), Math.max(CFG.viewBehind, camBack + 15), ball);
    fx.update(gdt, ball);
    updateCues();
    updateWaveVis(gdt);
    ui.cigCrush?.(G.crushDone && (G.state === 'play' || G.state === 'end') ? G.crushTons : -1);
    if (G.crushT > 0 && ui.el.toastSoft?.firstChild) ui.el.toastSoft.querySelectorAll('.ts:not(.p3)').forEach((e) => e.remove());   // the town-crush shot owns the screen: no leftover tip toast over it
    if (ui._cc2 && !ui._cc2.top) { ui._cc2.top = 1; ui._cc2.el.style.top = '30%'; }   // the ton counter rides in the upper third: the crush (street + buildings) owns the middle
    updateCamera(dt);
    scenery.setBackdrop(G.state === 'menu' ? 'dawn' : G.lv || G.tier < 1 ? skyOfTheme(scenery.theme) || (G.lv?.n === 1 ? 'dawn' : null) : SKY_CYCLE[(G.tier - 1) % SKY_CYCLE.length]);
    scenery.update(gdt, camera, ball);
  }
  if (!shake) updateEnemyBars();
}

// speed cues (gate posts + ground streaks, see speedcues.js): sized by the camera's distance, so a giant ball still sweeps past things
let cues = null, cuesD = 0, cuesW = 0;
const _ct = new THREE.Vector3(), _cp = (d, x, o) => { o.p.set(x, world.groundY(x, d), -d); _ct.set(0, world.groundY(x, d + 1) - o.p.y, -1).normalize(); o.t.copy(_ct); o.u.set(0, 1, 0); return true; };
// posts stand just outside the screen edge at the ball's depth, streaks across it (the course is far wider than the view: edge posts would never be near the lens)
const cuePlace = (d, un, o) => d > 4 && d < Math.min(world.planEnd || Infinity, (G.lv && G.lv.town && G.lv.dF) || Infinity) - 4 && _cp(d, clamp(ball.x + un * camVisW * 0.5, -world.halfWidth(d) * 0.97, world.halfWidth(d) * 0.97), o);
function updateCues() {
  const on = G.mode === 'cig' && G.state === 'play' && !!world;
  if (!cues) { if (!on) return; cues = new SpeedCues(scene, false); }
  if (Math.abs(ball.d - cuesD) > 80 || ball.d < cuesD - 4 || Math.abs(camVisW - cuesW) > 0.15 * cuesW) { cues.reset(); cuesW = camVisW; }   // (the view widens as the ball grows: the posts move out with it)
  cuesD = ball.d;
  cues.onPass ||= (k, sd) => { if (G.state === 'play') audio.pass(k, sd); };
  cues.update(ball.d, ball.speed, 0.25 + 0.75 * clamp((ball.speed - 10) / 35, 0, 1), clamp(Math.max(camera.position.distanceTo(ball.group.position) / 14, ball.r * 0.9), 1, 8), on, cuePlace, 0.5, ball.x, 2.6 * ball.r + 1);
}

const pulseButton = document.getElementById('cig-pulse');
const powerChoice = document.getElementById('cig-choice');
let shownChoice = null;
function showPowerChoice(pair) {
  if (pair === shownChoice) return;
  shownChoice = pair;
  powerChoice.hidden = !pair;
  if (!pair) return;
  const fill = (el, power) => {
    setIcon(el.querySelector('i'), power.icon);
    el.querySelector('b').textContent = tr(power.name);
    el.style.borderColor = '#' + power.color.toString(16).padStart(6, '0');
  };
  fill(powerChoice.firstElementChild, POWERS[pair.kind]);
  fill(powerChoice.lastElementChild, POWERS[pair.other.kind]);
}
let pulseReadout = '';
function updatePulseButton() {
  const active = game.pulseT > 0;
  const ready = !active && game.chargeFrac === 1;
  const pct = Math.floor(game.chargeFrac * 100);
  const label = active ? (Math.ceil(game.pulseT * 10) / 10).toFixed(1) + ' s' : ready ? tr('HAZIR') : pct + '%';
  if (pulseReadout === label) return;
  pulseReadout = label;
  pulseButton.disabled = !ready;
  pulseButton.classList.toggle('ready', ready);
  pulseButton.classList.toggle('active', active);
  pulseButton.style.setProperty('--charge', pct + '%');
  pulseButton.lastElementChild.textContent = label;
}
function cigPlay(gdt) {
  const b = ball;
  const dx = input.consumeDx();
  if ((dx !== 0 || input.keyAxis() !== 0) && (!G.hinted || G.hintUp)) { G.hinted = true; G.hintUp = false; ui.hint(false); }
  const hw = world.halfWidth(b.d);
  // gain follows what the camera shows (a full-screen swipe = ~1.6 visible widths), not the ball size
  const swipeM = Math.max(CFG.swipeVis * camVisW, CFG.swipeTrack * 2 * hw);
  const sens = swipeM / Math.max(320, window.innerWidth);
  const flipK = Math.cos(plus.rollNow || 0) < 0 ? -1 : 1; // the TAKLA barrel roll must not mirror the steering
  const steerM = (dx * sens + input.keyAxis() * (14 + 3 * b.r + hw * 0.3) * gdt) * flipK;
  if (input.consumeJump()) game.firePulse();
  game.update(gdt, steerM);
  updatePulseButton();
  if (b.d > G.peakD) G.peakD = b.d;
  G.progT2 = (G.progT2 || 0) + gdt;
  if (G.progT2 > 10) { G.progT2 = 0; meta.track('cig_progress', { tons: game.totalTons(), dist: b.d }); }
  audio.setRoll(b.airborne ? 0 : 0.12 + 0.88 * clamp((b.speed - 8) / 34, 0, 1), clamp(b.r / 10, 0, 1));
  // speed cues: wider FOV and speed lines as the ball gets heavy and fast
  const slk = G.lv ? clamp((b.speed / (CFG.baseSpeed * G.lv.speedK) - 1.1) / 0.9, 0, 1) * 0.7 : clamp((b.speed - 20) / 25, 0, 1) * 0.6;   // (levels: relative to the mountain's own speed)
  ui.speedLines?.(slk + (plus.T.rocket > 0 || game.powerT > 0 || G.stripT > 0 ? 0.4 : game.feverT > 0 ? 0.3 : 0));
}

// ---------- the avalanche wave (white wall rolling in from behind when you stall) ----------
let waveVis = null;
function ensureWaveVis() {
  if (waveVis) return waveVis;
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const mat = new THREE.MeshLambertMaterial({ color: 0xf4f8ff, flatShading: true, emissive: 0x7e92b3, emissiveIntensity: 0.55 });
  const N = 26;
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  waveVis = { mesh, N, on: false, t: 0, m: new THREE.Matrix4(), p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(), puffT: 0 };
  return waveVis;
}
function clearWaveVis() {
  if (waveVis) { waveVis.on = false; waveVis.mesh.visible = false; }
}
function updateWaveVis(dt) {
  const W = game?.wave;
  if (!W || !W.on || !world) { if (waveVis && waveVis.on) clearWaveVis(); return; }
  const v = ensureWaveVis();
  v.on = true;
  v.mesh.visible = true;
  v.t += dt;
  const hw = world.halfWidth(W.d);
  const ters = !!(game.L && game.L.chase && game.L.chase.ters);
  if (ters && (game.G.tersDone || W.d < ball.d + 4)) { clearWaveVis(); return; }
  const sc = (4.5 + ball.r * 0.55) * (ters ? 1.9 : 1);
  for (let i = 0; i < v.N; i++) {
    const u = i / (v.N - 1);
    const x = (u - 0.5) * (2 * hw + 16) + Math.sin(v.t * 1.7 + i * 1.9) * 1.4;
    let d = W.d - (i % 3) * sc * 0.45 + Math.sin(v.t * 2.3 + i * 1.3) * sc * 0.25;
    const s = sc * (0.85 + 0.35 * Math.sin(i * 2.1 + v.t * 1.3 + 1));
    if (ters) d = Math.max(d, ball.d + ball.r + s * 0.9 + 4);   // Ters: the wall is always AHEAD of the ball
    v.p.set(x, world.groundY(x, d) + s * 0.55, -d);
    v.s.set(s, s * 0.85, s);
    v.q.setFromAxisAngle(_upY, v.t * 0.6 + i);
    v.m.compose(v.p, v.q, v.s);
    v.mesh.setMatrixAt(i, v.m);
  }
  v.mesh.instanceMatrix.needsUpdate = true;
  // rolling powder in front of the wall
  v.puffT -= dt;
  if (v.puffT <= 0 && fx) {
    v.puffT = 0.05;
    const x = (Math.random() - 0.5) * (2 * hw);
    fx.puff(x, world.groundY(x, W.d) + sc * 0.5, -(W.d + sc * 0.6), 0, 2, -3, sc * 0.9, 0.9, 0xf4f8ff, 0.5);
  }
}
const _upY = new THREE.Vector3(0, 1, 0);

// Lobby: tiny hop physics for the bounce lives in ball.js; here only the powder when it lands.
function lobbyUpdate(dt) {
  if (lobbyPuffT > 0) lobbyPuffT -= dt;
  if (village) village.hold = !menus.isOpen();   // a run has been asked for: no lamp work while it loads
  village?.update?.(dt, camera);
  if (village?.busy) { menuHot = performance.now() + 500; ball._nap = 0; }   // (a lantern in flight or the feast: full frame rate, nobody dozes off)
  if ((lobbyGapT -= dt) <= 0) { lobbyGapT = 0.4; lobbyGap = menus.ballGap(); }
}
// The menu's free strip differs per screen shape: the ball is fitted into it, so no card ever covers its face.
let lobbyGapT = 0, lobbyGap = null, lobbyDy = 0;
function frameLobbyBall(k) {
  const h = window.innerHeight, w = window.innerWidth, y = lobbyGap ? lobbyGap.top + lobbyGap.height * 0.55 : h * 0.5;
  lobbyDy += (h / 2 - y - lobbyDy) * k;
  camera.setViewOffset(w, h, 0, lobbyDy, w, h);
}
ball.onHopLand = (v) => {
  if (G.state !== 'menu' || !fx) return;
  fx.burst(ball.x, ball.y - ball.r * 0.85, ball.d, 10, 0xffffff, 3 + v * 0.3, 0.12 + ball.r * 0.05, 2.5);
};

// ---------- camera ----------
const camPos = new THREE.Vector3();
let camBack = 10;
let camVisW = 8;   // metres of ground the screen shows across the ball's depth (steering gain follows it)
let camR = 0;
let camBank = 0;
let camZoom = 0;   // extra zoom-out after a tier-up (decays)
// what cigFraming (cigcam.js, the ÇIĞ camera) and village.framing (the lobby camera) are told; one reused object each
const camS = { fov: 60, r: 0, rc: 0, d: 0, x: 0, speed: 0, dt: 0, state: '', crushT: 0, finalBroken: false, plan: null, town: null, boss: null, fx: null, aspect: 1 };
const menuS = { r: 0, gapTop: 0, gapH: 0, gapX: 0, H: 0, W: 0, fov: 0, t: 0, dt: 0 };
const camEnd = { t: 0, p: new THREE.Vector3(), l: new THREE.Vector3() };   // ÇIĞ: where the chase lens was (from the ball) when the run ended
const camOff = { x: 0, y: 0, ang: 0, gy: 0, on: false };   // the ÇIĞ lens, relative to the ball: smoothed there, so speed never pulls it away
/** ÇIĞ in play: the lens rides with the ball. Only sideways and up/down moves are eased. */
function cigPlayCamera(dt, snap, r, rc) {
  const b = ball;
  camS.r = r; camS.rc = rc; camS.d = b.d; camS.x = b.x; camS.speed = b.speed; camS.dt = dt; camS.state = G.state; camS.crushT = G.crushT; camS.finalBroken = !!G.finalBroken;
  camS.plan = G.lv; camS.town = world.townInfo || null; camS.boss = world.bossProp || null; camS.fx = plus?.bossFx || null; camS.aspect = camera.aspect; camS.fov = Math.max(60, baseFov);
  const F = cigFraming(camS), first = snap || !camOff.on, k = (rate) => (first ? 1 : 1 - Math.exp(-dt * rate));
  camOff.on = true;
  const base = world.baseY(b.d) + r;                            // the slope under the ball without its bumps: hops and dents move the ball in the picture, not the picture
  camOff.y += (clamp(b.y - base, -0.5 * r, 4 * r) * 0.45 - camOff.y) * k(5);
  camOff.x += (b.x * 0.9 - camOff.x) * k(9);
  camBack = F.back;
  const cz = b.d - F.back, want = base + camOff.y + F.up, floor = world.groundY(camOff.x, cz) + (1.5 + 0.8 * r);
  camOff.gy += (Math.max(0, floor - want) - camOff.gy) * k(floor > want + camOff.gy ? 12 : 3);
  camera.position.set(camOff.x, want + camOff.gy, -cz);
  const dy = camera.position.y - (base + camOff.y * 1.2), th = Math.tan(camera.fov * Math.PI / 360);
  camOff.ang += (Math.atan2(dy, F.back) - Math.atan((2 * F.Y - 1) * th) - camOff.ang) * k(8);
  // the look point sits at the ball's depth: a near one turned a small sideways lag into a large yaw on the long lens of a giant ball
  camLook.set(camOff.x + (b.x - camOff.x) * 0.7, camera.position.y - Math.tan(camOff.ang) * F.back, camera.position.z - F.back);
  camEnd.p.copy(camera.position).sub(ball.group.position); camEnd.l.copy(camLook).sub(ball.group.position);
  return F;
}
function updateCamera(dt, snap = false) {
  if (shake) { shake.step(dt, camera); return; }
  const b = ball;
  const r = b.r;
  const rc = G.mode === 'cig' && game && game.camStepR ? game.camStepR : r;   // ÇIĞ: the camera steps out at each size pop, the ball swells on screen in between
  // pull back as the ball grows so it keeps ~20-25% of the screen height instead of half
  // (smoothed radius, and the pull-back keeps growing past r = 9 so big balls stay ~20-25% of the screen height)
  camR = snap || camR === 0 ? rc : camR + (rc - camR) * (1 - Math.exp(-dt * 4));
  const z = (1 + camZoom) * (1 + 0.4 * clamp((camR - 1) / 8, 0, 1) + 0.045 * clamp(camR - 9, 0, 14)) * (G.mode === 'cig' && G.state === 'play' ? camGrowZ(camR, G.lv ? G.lv.r0 : CFG.startR) : 1);   // (+ the world shrinks as the ball grows)
  // steep enough that <= ~20-25% of the portrait screen is sky and the path stays visible over a big ball
  const near = G.lv && G.lv.n <= 5 ? 0.72 : 0.82;
  const tight = 1 - 0.2 * clamp((2.2 - camR) / 1.4, 0, 1);   // a small ball (the opening seconds) gets a closer camera: it is not a speck in a white field
  const spK = G.mode === 'cig' && G.state === 'play' ? clamp((ball.speed - 14) / 30, 0, 1) : 0;   // closer and lower as the speed climbs (both scale with the ball: a giant one keeps its framing)
  let back = (6.8 + rc * 2.5) * z * near * tight * (1 - 0.08 * spK);
  let up = (6.4 + rc * 3.5) * z * near * tight * (1 - 0.12 * spK);
  let ox = b.x * 0.88;
  const menu = G.state === 'menu';
  let L = null;   // the village's own lobby camera: ox / up / back and aimX / aimY / aimZ are offsets from the ball, dy is the view offset
  if (menu && village?.framing) {
    menuS.r = r; menuS.H = window.innerHeight; menuS.W = window.innerWidth; menuS.fov = camera.fov; menuS.t = performance.now() / 1000; menuS.dt = dt;
    menuS.gapTop = lobbyGap ? lobbyGap.top : 0; menuS.gapH = lobbyGap ? lobbyGap.height : menuS.H; menuS.gapX = lobbyGap ? lobbyGap.left + lobbyGap.width / 2 : 0;
    L = village.framing(menuS);
  }
  if (L) {
    back = L.back; up = L.up; ox = b.x + L.ox;
    ball.spin.rotateY(dt * 0.7);
  } else if (menu) {
    // Lobby: the ball is the hero — close, centred, slowly orbited, spinning on the snow.
    const t = performance.now() * 0.00025;
    // (far enough back that the ball, 1.25 r with its hop, fits 80 % of the free strip)
    const fit = lobbyGap ? 1.25 * r * window.innerHeight / (0.8 * lobbyGap.height * Math.tan(camera.fov * Math.PI / 360)) : 0;
    back = clamp(fit, 5.4 + r * 1.2, 20); up = back * 0.33; ox = b.x + Math.sin(t) * 0.6;   // (just high enough to see the village over the ledge)
    ball.spin.rotateY(dt * 0.7);
  }
  ball.rim.visible = menu && !skin?.ride;   // (an upright toy is not a sphere: no rim shell)
  if (skin?.ride) { const k = menu && scenery ? Math.min(2.2, Math.max(1, 4.4 / (scenery.hemi.intensity + scenery.sun.intensity))) : 1; skin.ride.mesh.material.color.setRGB(k * (1 + 0.3 * (k - 1)), k, k * (1 - 0.18 * (k - 1))); }   // (the toy on show is lit like a shop window: the evening village alone leaves it dark and blue)
  const ending = (G.state === 'end' && !(game?.tx?.busyT > 0)) || G.state === 'result';   // (a town finale keeps the chase view)
  if (ending) {
    const et = Math.min(G.endT, 6);
    const a = et * 0.25;
    back = (7 + r * 2.5) * Math.cos(a);
    ox = b.x + (7 + r * 2.5) * Math.sin(a);
    up = 7 + r * 3.2 + et * 0.6;
    if (G.mode === 'cig') {   // never closer than ~8 r: the ball ends near a fifth of the screen, not as a face behind the result cards
      const q = Math.max(1, 8 * r / Math.hypot(back, up));
      back *= q; up *= q; ox = b.x + (ox - b.x) * q;
    }
  } else camEnd.t = 0;
  let F = null;
  if (!menu && !ending && G.mode === 'cig') F = cigPlayCamera(dt, snap, r, rc); else camOff.on = false;
  if (!F) camBack = Math.abs(back);
  world.camBack = camBack; world.camXlo = Math.min(camera.position.x, b.x); world.camXhi = Math.max(camera.position.x, b.x);
  if (camera.view && !menu) camera.clearViewOffset();
  if (!F) {
    camPos.set(ox, b.y + up, -(b.d - back));
    if (!menu) camPos.y = Math.max(camPos.y, world.groundY(camPos.x, -camPos.z) + (3 + r));   // (the lobby stands on YETI KÖYÜ's ledge, not on the slope)
    const k = snap ? 1 : 1 - Math.exp(-dt * 7);
    const glide = ending && G.mode === 'cig' && !snap;   // ÇIĞ: ~1.5 s eased hand-over from the chase to the orbit (a lerp lunged at the ball)
    let e = 1;
    if (glide) {
      const bp = ball.group.position;
      camEnd.t += dt;
      e = Math.min(1, camEnd.t / 1.5); e = e * e * (3 - 2 * e);
      _v.copy(camEnd.p).add(bp); camPos.lerpVectors(_v, camPos, e);
      camera.position.copy(camPos);
    } else camera.position.lerp(camPos, k);
    // look down the slope: the look-at point follows the slope's drop, so the pitch stays steep over the ball
    const ahead = (8 + r * 2.6);
    _v.set(b.x * 0.92, b.y - (world.baseY(b.d) - world.baseY(b.d + ahead)), -(b.d + ahead));
    if (L) { _v.set(b.x + L.aimX, b.y + L.aimY, -b.d + L.aimZ); lobbyDy = L.dy; const z = L.zoom; camera.setViewOffset(menuS.W * z, menuS.H * z, (menuS.W * (z - 1)) / 2 + L.dx, (menuS.H * (z - 1)) / 2 + L.dy, menuS.W, menuS.H); }
    else if (menu) { _v.set(b.x, b.y, -b.d); frameLobbyBall(k); } else if (camera.view) camera.clearViewOffset();
    if (ending) _v.set(b.x, b.y, -b.d);
    if (glide) camLook.copy(camEnd.l).add(ball.group.position).lerp(_v, e);
    else camLook.lerp(_v, snap ? 1 : 1 - Math.exp(-dt * 8));
  }
  plus ? plus.lookAt(camera, camLook) : camera.lookAt(camLook);
  if (spK > 0 && !calmMotion()) {      // bank into a sideways dash, a faint rumble at speed (both fade with it)
    camBank += (clamp(-b.vx * 0.006, -0.04, 0.04) * spK - camBank) * (1 - Math.exp(-dt * 6));
    camera.rotateZ(camBank + 0.002 * spK * Math.sin(performance.now() * 0.05));
  } else camBank = 0;
  // real (angular) screen shake: it does not build up and looks the same at any camera distance
  if (G.shake > 0) {
    const a = 0.028 * Math.min(G.shake, 1.4) * (calmMotion() ? 0.25 : 1);
    camera.rotateX((Math.random() - 0.5) * a);
    camera.rotateY((Math.random() - 0.5) * a);
    camera.rotateZ((Math.random() - 0.5) * a * 0.6);
    G.shake = Math.max(0, G.shake - dt * 3.5);
  }
  const fs = (scenery?.theme?.fogScale ?? 1) * (G.lv && (G.lv.twist === 'fog' || G.lv.rule === 'mist') ? 0.6 : 1);
  const cd = camera.position.distanceTo(ball.group.position);   // a big ball's camera sits 10+ radii back: fog starts past the ball
  scene.fog.near = Math.max(70 + r * 6, cd + 40) * fs;
  scene.fog.far = Math.min(1500, Math.max(300 + r * 9, cd + 400)) * fs;
  if (F) { scene.fog.near = Math.max(scene.fog.near, F.fogNear); scene.fog.far = Math.max(scene.fog.far, F.fogFar); }
  if (menu) { scene.fog.near = L ? L.fogNear : 110; scene.fog.far = L ? L.fogFar : 420; }   // the trophy plaza stands 80 m out
  const wantNear = Math.max(0.5, r * 0.12);
  if (Math.abs(camera.near - wantNear) > 0.05 * wantNear) { camera.near = wantNear; camera.updateProjectionMatrix(); }
  // what the camera shows around the ball (for steering gain); uses the base FOV so power-up FOV kicks don't change it
  camVisW = 2 * camera.position.distanceTo(ball.group.position) * Math.tan(baseFov * Math.PI / 360) * camera.aspect;
}

// ---------- enemy HP bars (DOM, pooled) + boss bar ----------
const BAR_N = 8;
let barRoot = null, bossEl = null;
const barPool = [];
function ensureBars() {
  if (barRoot) return;
  barRoot = document.createElement('div');
  barRoot.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:14;overflow:hidden;display:none;';
  for (let i = 0; i < BAR_N; i++) {
    const el = document.createElement('div');
    el.style.cssText = 'position:absolute;left:0;top:0;height:7px;border-radius:4px;background:rgba(10,16,32,.7);border:1px solid rgba(255,255,255,.55);overflow:hidden;display:none;will-change:transform;';
    const fill = document.createElement('i');
    fill.style.cssText = 'display:block;height:100%;width:100%;background:linear-gradient(#ff7a6b,#e02f3d);transform-origin:left center;';
    el.appendChild(fill);
    barRoot.appendChild(el);
    barPool.push({ el, fill, on: false });
  }
  bossEl = document.createElement('div');
  bossEl.className = 'cig-boss';
  bossEl.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);width:min(66vw,400px);display:none;text-align:center;font:800 13px system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7);letter-spacing:.06em;';
  const nm = document.createElement('div');
  nm.style.cssText = 'line-height:16px;height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  const track = document.createElement('div');
  track.style.cssText = 'position:relative;margin-top:4px;height:20px;border-radius:10px;background:rgba(10,16,32,.72);border:2px solid #fff;overflow:hidden;';
  const bf = document.createElement('i');
  bf.style.cssText = 'display:block;height:100%;width:100%;background:linear-gradient(#ff8a5b,#d4202f);transform-origin:left center;';
  const num = document.createElement('span');
  num.style.cssText = 'position:absolute;left:0;right:0;top:0;line-height:16px;font-size:12px;';
  track.appendChild(bf); track.appendChild(num);
  const gg = document.createElement('div');   // BUZ KIRACAK speed gauge (only while the boss holds an ice shield)
  gg.style.cssText = 'position:relative;display:none;margin-top:4px;height:16px;border-radius:8px;background:rgba(10,16,32,.72);border:2px solid #9fe0ff;overflow:hidden;';
  const gf = document.createElement('i');
  gf.style.cssText = 'display:block;height:100%;width:100%;background:linear-gradient(#bff0ff,#4aa8ff);transform-origin:left center;';
  const gm = document.createElement('b');
  gm.style.cssText = 'position:absolute;top:0;bottom:0;width:2px;background:#fff;left:85%;';
  const gt = document.createElement('span');
  gt.style.cssText = 'position:absolute;left:0;right:0;top:0;line-height:12px;font-size:10px;letter-spacing:.12em;';
  gg.appendChild(gf); gg.appendChild(gm); gg.appendChild(gt);
  bossEl.appendChild(nm); bossEl.appendChild(track); bossEl.appendChild(gg);
  bossEl._gg = gg; bossEl._gf = gf; bossEl._gt = gt;
  if (!document.getElementById('cig-boss-css')) {
    const st = document.createElement('style'); st.id = 'cig-boss-css';
    // boss fight = ONE top block: hide the level strip / ETAP chip / size readout / goal, and park every message just below the block
    // (:where = zero specificity: a .cig-boss rule in style.css wins over this default)
    st.textContent = ':where(.cig-boss){top:calc(env(safe-area-inset-top,0px) + 52px)}'
      + '#hud.bossfight #cig-lv,#hud.bossfight .hud-goal,#hud.bossfight #hud-chal{display:none!important}'
      + '#hud.bossfight.bossfight.bossfight.bossfight ~ #toast-soft:not(.res){top:calc(var(--sat,0px) + 108px)}'
      + '#hud.bossfight ~ #toast-soft .ts:nth-child(n+2){display:none}';
    document.head.appendChild(st);
  }
  bossEl._nm = nm; bossEl._bf = bf; bossEl._num = num;
  barRoot.appendChild(bossEl);
  document.body.appendChild(barRoot);
}
function hideEnemyBars() {
  if (!barRoot) return;
  barRoot.style.display = 'none';
  for (const b of barPool) { b.on = false; b.el.style.display = 'none'; }
  bossEl.style.display = 'none';
  ui.el.hud?.classList.remove('bossfight');
  for (const e of trapEls) e.style.display = 'none';
}
// dark rim around the white ball: strengthens with the storm / fog around it so it never melts into the white-blue
let rimMesh = null;
function updateBallRim() {
  if (G.mode !== 'cig' && G.mode !== 'runner' || skin?.ride) { if (rimMesh) rimMesh.visible = false; return; }   // (an upright toy is not a sphere)
  if (!rimMesh) {
    rimMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0x1d3c68, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    rimMesh.renderOrder = 2; rimMesh.frustumCulled = false;
    ball.group.add(rimMesh);
  }
  const o = G.mode === 'runner' || ball.rim.visible ? 0.9 : Math.min(0.75, 0.12 + (fx.mistNear || 0) * 0.6 + (G.lv && (G.lv.twist === 'fog' || G.lv.rule === 'mist') ? 0.25 : 0));   // Rush: always a navy edge (white ball on pale dust / blue slope)
  rimMesh.material.opacity += (o - rimMesh.material.opacity) * 0.15;
  rimMesh.visible = ball.group.visible;
  rimMesh.scale.setScalar(ball.snow.scale.x * 1.07);
}
function updateEnemyBars() {
  updateBallRim();
  if (G.mode !== 'cig' || G.state !== 'play' || !world || !world.enemies.length) { if (barRoot && barRoot.style.display !== 'none') hideEnemyBars(); return; }
  ensureBars();
  barRoot.style.display = 'block';
  camera.updateMatrixWorld();
  const W = window.innerWidth, H = window.innerHeight;
  const en = world.enemies;
  let n = 0, boss = null;
  for (let i = 0; i < en.length; i++) {
    const p = en[i];
    if (!p.alive) continue;
    const dd = p.d - ball.d;
    if (dd < -6 || dd > (p.enemy.ai === 'arena' ? 220 : 130)) continue;
    if (p.enemy.rival) continue;
    if (p.enemy.boss) { if (!boss || dd < boss.d - ball.d) boss = p; continue; }
    if (n >= BAR_N) continue;
    _v.set(p.x, p.y + p.h * 1.08 + 0.2, -p.d).project(camera);
    if (_v.z > 1 || Math.abs(_v.x) > 1.1 || _v.y < -1.1 || _v.y > 1.2) continue;
    const B = barPool[n];
    const w = clamp(34 + p.r * 5, 44, 90);
    B.el.style.width = w + 'px';
    B.el.style.transform = 'translate(' + ((_v.x * 0.5 + 0.5) * W - w / 2).toFixed(1) + 'px,' + ((-_v.y * 0.5 + 0.5) * H - 8).toFixed(1) + 'px)';
    B.fill.style.transform = 'scaleX(' + clamp(p.enemy.hp / p.enemy.max, 0, 1).toFixed(3) + ')';
    if (!B.on) { B.on = true; B.el.style.display = 'block'; }
    n++;
  }
  for (let i = n; i < BAR_N; i++) if (barPool[i].on) { barPool[i].on = false; barPool[i].el.style.display = 'none'; }
  if (boss) {
    bossEl.style.display = 'block';
    ui.el.hud.classList.add('bossfight');
    const pat = boss.enemy.ai === 'arena' && G.lv && G.lv.bossNeedR ? G.lv.bossNeedR * 2 : 0;   // PATRON: a size duel, not HP
    const nmT = pat ? 'PATRON: ' + fmtD(pat) + ' m — sen: ' + fmtD(ball.r * 2) + ' m' : boss.enemy.name + (G.lv && lastHave ? '  ·  ⚪ ' + fmtD(lastHave) + ' m' : '');
    if (bossEl._nmT !== nmT) { bossEl._nmT = nmT; bossEl._nm.textContent = nmT; }
    const gz = game && game.shieldGauge ? game.shieldGauge() : null;
    if (gz) {
      const ok = gz.f >= gz.need;
      bossEl._gg.style.display = 'block';
      bossEl._gf.style.transform = 'scaleX(' + clamp(gz.f, 0, 1).toFixed(3) + ')';
      bossEl._gf.style.background = ok ? 'linear-gradient(#fff,#7fe0ff)' : 'linear-gradient(#bff0ff,#4aa8ff)';
      bossEl._gg.style.borderColor = ok ? '#fff' : '#9fe0ff';
      bossEl._gg.style.opacity = ok ? '1' : (0.7 + 0.3 * Math.sin(performance.now() * 0.012)).toFixed(2);
      bossEl._gt.textContent = ok ? '🧊 ŞİMDİ ÇARP!' : 'HIZLAN!';
    } else if (bossEl._gg.style.display !== 'none') bossEl._gg.style.display = 'none';
    if (pat) {
      const ok = ball.r * 2 >= pat * 0.995;
      const t = ok ? '✓ YUTABİLİRSİN!' : 'BÜYÜ! ' + fmtD(Math.max(0, pat - ball.r * 2)) + ' m eksik';
      if (bossEl._num.textContent !== t) bossEl._num.textContent = t;
      bossEl._bf.style.transform = 'scaleX(' + clamp(ball.r * 2 / pat, 0, 1).toFixed(3) + ')';
      bossEl._bf.style.background = ok ? 'linear-gradient(#bfffd0,#2fd36b)' : '';
    } else {
      bossEl._num.textContent = Math.max(0, Math.ceil(boss.enemy.hp)) + ' / ' + Math.ceil(boss.enemy.max);
      bossEl._bf.style.transform = 'scaleX(' + clamp(boss.enemy.hp / boss.enemy.max, 0, 1).toFixed(3) + ')';
    }
    ui.el.hint.classList.add('hidden');   // boss HP bar up: no generic hint line
  } else { bossEl.style.display = 'none'; ui.el.hud.classList.remove('bossfight'); }
  // 👑 icon above the standing throne tower, so it is noticed from afar
  {
    let tw = null;
    const th = world.thrones;
    if (th) for (let i = 0; i < th.length; i++) { const t = th[i]; if (!t.hit && !t.done && t.crownPos && t.crownPos.d - ball.d > -4 && t.crownPos.d - ball.d < 260) { tw = t; break; } }
    let el = crownEl;
    if (!el && tw) { el = crownEl = document.createElement('div'); el.style.cssText = 'position:absolute;left:0;top:0;font-size:34px;line-height:1;pointer-events:none;filter:drop-shadow(0 0 8px #ffd860);'; el.textContent = '👑'; barRoot.appendChild(el); }
    if (el) {
      if (!tw) el.style.display = 'none';
      else {
        const c = tw.crownPos;
        _v.set(c.x, c.y + c.r * 1.6 + 1.5, -c.d).project(camera);
        if (_v.z > 1 || Math.abs(_v.x) > 1.1 || _v.y < -1.1 || _v.y > 1.2) el.style.display = 'none';
        else {
          el.style.display = 'block';
          el.style.transform = 'translate(' + ((_v.x * 0.5 + 0.5) * W - 17).toFixed(1) + 'px,' + ((-_v.y * 0.5 + 0.5) * H - 17 + 4 * Math.sin(performance.now() * 0.004)).toFixed(1) + 'px) scale(' + (1 + 0.12 * Math.sin(performance.now() * 0.007)).toFixed(2) + ')';
        }
      }
    }
  }
  // trap icons (pooled DOM): 🧊 / 🪞 / ❄ floating above each ready trap
  const TR = boss && plus && plus.bossFx && !plus.bossFx.dead ? plus.bossFx.traps : null;
  for (let i = 0; i < 3; i++) {
    let el = trapEls[i];
    const T = TR && TR[i];
    if (!T || T.cd > 0) { if (el && el.style.display !== 'none') el.style.display = 'none'; continue; }
    if (!el) { el = trapEls[i] = document.createElement('div'); el.style.cssText = 'position:absolute;left:0;top:0;font-size:34px;line-height:1;pointer-events:none;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6));'; barRoot.appendChild(el); }
    _v.set(T.x, world.groundY(T.x, T.d) + 6, -T.d).project(camera);
    if (_v.z > 1 || Math.abs(_v.x) > 1.1 || _v.y < -1.1 || _v.y > 1.2) { el.style.display = 'none'; continue; }
    el.textContent = T.k === 'ice' ? '🧊' : T.k === 'mirror' ? '🪞' : '❄';
    el.style.display = 'block';
    el.style.transform = 'translate(' + ((_v.x * 0.5 + 0.5) * W - 17).toFixed(1) + 'px,' + ((-_v.y * 0.5 + 0.5) * H - 17).toFixed(1) + 'px) scale(' + (1 + 0.15 * Math.sin(performance.now() * 0.008)).toFixed(2) + ')';
  }
}
const trapEls = [];
let crownEl = null;

// ---------- loop ----------
let last = performance.now();
let frameErrors = 0, frameErrorShown = false;
let fpsT = 0, frames = 0, fps = 0, ticks = 0, renders = 0, prevRaf = 0, hz = 1000 / 60, skipped = 0;   // hz: ms between two refreshes of this screen (smoothed)
const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/** A full-screen opaque panel is up (on) / gone (off): the game under it is drawn once more, then nothing runs until it closes. */
export function setFrozen(on) { frozen = !!on; frozenDrawn = false; }

// An update that throws every frame would freeze the picture silently: after 30 in a run, stop, say so, and keep it in the error log.
function frameError(tag, e) {
  if (frameErrors++ < 5) console.error(tag, e);
  if (frameErrors <= 30 || frameErrorShown) return;
  frameErrorShown = true;
  try { window.dispatchEvent(new ErrorEvent('error', { message: tag + ' x30: ' + ((e && (e.stack || e.message)) || e), error: e })); } catch { /* best effort */ }   // (platform's window 'error' listener writes the log)
  ui.toast('Bir hata oldu');
  if (G.state === 'play' || G.state === 'runner') pause(true);
  else if (G.state !== 'menu') { try { toMenu(); } catch (e2) { console.error(e2); } }
}

function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) { last = now; return; }   // (a hidden tab / backgrounded app draws and simulates nothing)
  const rawMs = now - last;
  // Even pacing: every n-th refresh of THIS screen (60, 75, 90 Hz: each one; 120, 144, 165: every second; 240: every fourth). A fixed 16.7 ms cap drew 75-144 Hz
  // screens in an uneven 1-2-1-2 rhythm that looks like stutter. The menu and result screens run at half that on a touch device (battery).
  const gap = now - prevRaf; prevRaf = now;
  if (gap > 3 && gap < 40) hz += (Math.min(gap, hz * 1.5) - hz) * 0.05;
  const calm = TOUCH && now > menuHot && (G.state === 'menu' || G.state === 'result' || (G.mode === 'runner' && (runner?.state === 'over' || runner?.state === 'finished')));
  const every = Math.max(1, Math.floor(17.2 / hz + 0.12)) * (calm ? 2 : 1);
  if (++skipped < every) return;
  skipped = 0;
  if (frozen) { if (frozenDrawn) { last = now; return; } frozenDrawn = true; }
  ticks++;
  const even = hz * every, dt = Number.isFinite(rawMs) ? Math.max(0, Math.min(0.05, (Math.abs(rawMs - even) < 0.25 * even ? even : rawMs) / 1000)) : 0;   // (the first rAF stamp can be older than `last`: never a negative / NaN step)
  last = now;

  // A bug in one system must never freeze the picture (the pause / menu buttons still need a live page): log and carry on.
  try {
    tickHold(dt);
    syncModeMusic();
    if (G.mode === 'runner') {
      if (runner && !G.paused && !(G.hold > 0 && !G.holdRunner)) { runner.update(dt); zones?.tick(runner, dt); }      // GİZLİ BÖLGE: after the biome look, before the draw
    } else if (G.mode === 'agar') {
      if (agar && !G.paused) agar.update(dt);
    } else if (world) { zones?.tick(null, dt); cigFrame(dt); }      // (leaving YETİ RUSH restores any secret-zone look; a new player's first run starts before any lobby exists)
    duel?.frame(dt);
  } catch (e) {
    frameError('[frame]', e);
  }

  if (camera.view && G.state !== 'menu' && G.mode === 'runner') camera.clearViewOffset();   // (the lobby shifts its picture to fit the ball between the cards; carried into a run it pushed the whole game 22 % up)
  if (cues && G.mode !== 'cig') cues.posts.visible = cues.streaks.visible = false;
  // AGAR owns its scene + camera: skip the normal ÇIĞ / runner render
  if (G.mode === 'agar' && agar) {
    SU.uTime.value = now / 1000;
    try { post.render(agar.scene, agar.camera); } catch (e) { frameError('[agar render]', e); }
    return;   // (AGAR runs its own quality ladder: the ÇIĞ governor must not fight it over the pixel ratio)
  }

  // a lost GL context draws nothing; a paused screen is static: draw it once, then the CPU and GPU rest until resume (resize() redraws it)
  if (glLost || (G.mode === 'cig' && !world)) return;
  if (G.paused) { if (pausedDrawn) return; pausedDrawn = true; } else pausedDrawn = false;

  // widen the FOV with speed (endless modes)
  let wantFov = (G.state === 'menu' ? baseFov : Math.max(60, baseFov)) + (camera.userData.fovBoost || 0);   // (a wide screen: 52 degrees put the ball too big and the road too near)
  if (G.mode === 'cig' && G.state === 'play') {
    const sk = G.lv ? G.lv.speedK : 1;
    wantFov += (12 + (G.lv ? 6 * clamp((sk - 0.92) / 0.35, 0, 1) : 0)) * clamp((ball.speed - 18 * sk) / (27 * sk), 0, 1) + (calmMotion() ? 0 : G.fovKick) + camGrowFov(ball.r, G.lv ? G.lv.r0 : CFG.startR) + (G.crushT > 0.5 ? 6 : 0);
  }
  if (Math.abs(camera.fov - wantFov) > 0.05) {
    camera.fov += (wantFov - camera.fov) * Math.min(1, dt * 4);
    camera.updateProjectionMatrix();
  }
  SU.uTime.value = now / 1000;
  const rx = react.read(dt, ball, G.mode === 'runner' ? runner?.cmbN : G.combo);
  skin?.update?.(dt, now / 1000, ball.snow, rx);
  renderer.getDrawingBufferSize(_dbs);
  rig.update(dt, now / 1000, ball.snow.scale.x, _dbs.y, ball.group.visible, rx);
  updateBallUniform();
  if (!zones?.render()) post.render(scene, camera);      // GİZLİ BÖLGE draws its own frame (+ outline pass) while active
  if (calm) warmMs = 0;   // (30 fps by choice is not a slow phone)
  else if ((warmMs += Math.min(rawMs, 100)) > WARM_MS) adaptQuality(rawMs);   // (nor is a run's first seconds: shaders and textures still upload)

  if (DEBUG) {
    renders++;
    frames++;
    fpsT += dt;
    if (fpsT > 0.5) { fps = Math.round(frames / fpsT); frames = 0; fpsT = 0; }
    const info = renderer.info.render;
    if (G.mode === 'runner' && runner) ui.debug(`fps ${fps}  dpr ${dpr.toFixed(2)}${gov.lite ? ' lite' : ''}
calls ${info.calls}  tris ${(info.triangles / 1000).toFixed(0)}k
s ${runner.b.s.toFixed(0)} u ${runner.b.u.toFixed(2)} h ${runner.b.h.toFixed(2)}
v ${runner.b.vs.toFixed(1)} gap ${runner.gap.toFixed(0)} r ${runner.b.r.toFixed(2)} ${runner.state}`);
    else ui.debug(`fps ${fps}  dpr ${dpr.toFixed(2)}${gov.lite ? ' lite' : ''}\ncalls ${info.calls}  tris ${(info.triangles / 1000).toFixed(0)}k\nr ${ball.r.toFixed(2)}  v ${ball.speed.toFixed(1)}  d ${ball.d.toFixed(0)}\ntier ${G.tier + 1}  stuck ${ball.stuckCount()}  pulls ${world?.pulls.length ?? 0}`);
  }
}

// Drop the optional extras when the phone struggles, bring them back when it's comfortable (makeGovernor). The resolution never drops.
let qCalm = 0, warmMs = 0;
const WARM_MS = 3000;
function adaptQuality(rawMs) {
  if (HQ) return;
  if (gov.tick(rawMs)) { qCalm = 0; post.setLite(gov.lite || SOFTWARE_GL); }
  else if ((qCalm += Math.min(rawMs, 100)) > 30000 && gov.lite !== qLite) {
    qLite = gov.lite;
    try { localStorage.setItem(Q_KEY, JSON.stringify({ lite: qLite })); } catch { /* ignore */ }
  }
}

// The snowball in view space for the shaders: contact shadow, rim and fresh-snow glitter (see shaders.js SU.uBall). 0 radius = no ball.
const _bv = new THREE.Vector3();
function updateBallUniform() {
  const b = SU.uBall.value, g = ball.group;
  if (!g.visible || G.mode === 'agar') { b.w = 0; return; }
  camera.updateMatrixWorld();
  _bv.copy(g.position).applyMatrix4(camera.matrixWorldInverse);
  b.set(_bv.x, _bv.y, _bv.z, ball.snow.scale.x * (g.scale.x + g.scale.y) * 0.5);
}

// Debug hooks: advance the simulation with a fixed step regardless of rAF throttling (muted headless tests use these).
if (DEBUG) {
  window.cig = {
    G, ball, CFG, menus,
    set auto(v) { AUTO = !!v; if (game) game.auto = AUTO; },
    get auto() { return AUTO; },
    get world() { return world; },
    get game() { return game; },
    get bot() { return game?.bot; },
    // ÇIĞ SONSUZ: mirrors the real frame (rules, suction, world, fx, camera, scenery) with a fixed step.
    sim(seconds, step = 1 / 60) {
      const n = Math.round(seconds / step);
      for (let i = 0; i < n && G.mode === 'cig'; i++) {
        cigFrame(step);
        if (G.state === 'result' && i > 0) break;
      }
      // end -> result is intentional (end animation, then finishCig); settle it so a finished run always reports 'result'
      for (let k = 0; k < 400 && G.state === 'end' && G.mode === 'cig'; k++) cigFrame(step);
      post.render(scene, camera);
      return cigSummary();
    },
    step(n = 1) { for (let i = 0; i < n; i++) cigFrame(1 / 60); post.render(scene, camera); },   // (screenshots: exact frames)
    get shake() { return shake; }, get cam() { return camera; },
    get music() { return music; },
    start: (a = false) => startCigEndless(typeof a === 'number' ? { seed: a } : { daily: !!a }),
    // ---- ÇIĞ DAĞLAR
    album: () => openAlbumPanel(),
    week: async (key) => { const w = await import('./weekly.js'); startCigLevel(w.weekPlan(key), { force: true }); },
    cigLevel: (n, opts = {}) => { startCigLevel(opts.daily ? { daily: true } : n, { ...opts, force: true }); return cigSummary(); },
    plan: (n) => { const P = dagPlan(n); return { ...JSON.parse(JSON.stringify(P)), problems: validatePlan(P) }; },
    warp(d) {
      if (!game || !G.lv) return null;
      const dd = d - ball.d;
      ball.d = d;
      ball.y = world.groundY(ball.x, d) + ball.r * 0.92;
      world.stream(d, 400, 40, true);
      plus.planTo(Math.min(world.genD, world.planEnd || Infinity) - 30);
      game.progD = d; game.progT = 0;
      if (game.wave.on) game.wave.d += dd;
      ball.sync(); updateCamera(0, true);
      return cigSummary();
    },
    face(n, secs = 99) { ball.emote(n, secs, 99); const p = _v.copy(ball.group.position).project(camera), r = renderer.domElement.getBoundingClientRect(); return { x: (p.x + 1) / 2 * r.width, y: (1 - p.y) / 2 * r.height }; },   // (smoke: force an expression, returns the ball's screen position)
    setR(r) { ball.setRadius(r); G.peakR = r; ball.sync(); return +ball.r.toFixed(3); },
    look(id, hat, yacc) { if (yacc !== undefined) save.select('yacc', yacc); if (id) { save.select('skin', id); refreshSkin(); } if (hat !== undefined) { save.select('hat', hat); refreshRig(); } return { skin: skinId, rig: rig.calls(), stage: rig.stage }; },      // (smoke: wear a ball / hat without the shop)
    gate() {
      const g = game?._next;
      return g ? { i: g.i, d: g.d, kind: g.kind, minR: +g.minR.toFixed(3), need: +(2 * g.minR).toFixed(2), ready: game._readyOf(g), cracks: g.cracks, bounces: g.bounces, supplyLeft: g.supplyLeft, broken: g.broken, locked: g.locked } : null;
    },
    win() { if (G.lv && G.state === 'play') { G.finalBroken = true; G.finalR = ball.r; ball.d = Math.max(ball.d, G.lv.length); game._win(); } return cigSummary(); },
    fail(cause = 'melt') { if (G.state === 'play') game.end(cause); return cigSummary(); },
    unlock(n) { save.cigSetCleared(n); menus.refresh?.(); return { cleared: save.cigCleared(), next: save.cigNext(), endless: save.cigEndlessOpen(), daily: save.cigDailyOpen() }; },
    // balance run: the greedy bot plays mountain n a few times; returns one row per run (nothing is saved)
    calib(n, o = {}) {
      const rows = [];
      const keepAuto = AUTO;
      window.__cigCalib = true;
      try {
        for (let i = 0; i < (o.runs || 3); i++) {
          startCigLevel(n, { force: true, retry: true });
          AUTO = true; game.auto = true;
          game.bot.mode = o.mode || 'greedy'; game.bot.noise = o.noise ?? 0.5; game.bot.latency = o.latency ?? 0.3;
          for (let k = 0; k < Math.round((o.maxT || 200) * 60) && G.state !== 'result'; k++) cigFrame(1 / 60);
          const ev = G.lastEval || { win: false, stars: 0 };
          rows.push({ win: !!ev.win, cause: G.cause, t: +game.stats.time.toFixed(1), d: Math.round(ball.d), bounces: game.stats.bounces, hits: game.stats.hits, crates: game.stats.crates, maxMul: game.stats.maxMul, stars: ev.stars, finalR: +G.finalR.toFixed(2), gates: G.gateLog.map((x) => ({ i: x.i, r: +x.r.toFixed(2), need: +x.need.toFixed(2), ok: x.ok })) });
        }
      } finally { window.__cigCalib = false; AUTO = keepAuto; if (game) game.auto = AUTO; }
      return rows;
    },
    cigEndlessDebug: () => startCigEndless(),
    cigEndless: (opts = {}) => startCigEndless(opts),
    endless: () => startEndless(),
    menu: () => toMenu(),
    level: (id) => startEndless(levelById(id)),
    skipTutorial() { debugNoTut = true; if (runner) runner.ctx.noTut = true; },
    simEndless(seconds, step = 1 / 60) {
      const n = Math.round(seconds / step);
      for (let i = 0; i < n && runner; i++) runner.update(step);
      post.render(scene, camera);
      window.__gl?.flush?.();   // (smoke draw counter: a sim loop has no rAF between its renders; one render = one frame)
      const b = runner.b;
      return { state: runner.state, s: +b.s.toFixed(1), u: +b.u.toFixed(2), h: +b.h.toFixed(2), v: +b.vs.toFixed(1), r: +b.r.toFixed(2), gap: +runner.gap.toFixed(1), score: Math.round(runner.score), coins: runner.coins, cause: runner.cause };
    },
    agar: () => startAgar(),
    get agarMode() { return agar; },
    get ticks() { return ticks; },      // rAF ticks that did work (the 60 / 30 fps caps)
    get renders() { return renders; },  // frames actually drawn (0 while an opaque panel is up)
    get programs() { return renderer.info.programs?.length ?? 0; },
    gpu: GPU, setFrozen,
    get runner() { return runner; },
    get cues() { return cues; },      // (debug: the speed cues, toggled by the measuring script)
    get plus() { return plus; },
    get ui() { return ui; },
    get menus() { return menus; },
    get camera() { return camera; },
    get result() { return G.result; },
  };
  const cigSummary = () => ({
    state: G.state, r: +ball.r.toFixed(2), d: +ball.d.toFixed(1), v: +ball.speed.toFixed(1), tier: G.tier + 1,
    tons: game ? Math.round(game.totalTons()) : 0, eats: game?.stats.eats ?? 0, bumps: game?.stats.bumps ?? 0, cause: G.cause || '',
    pulls: world?.pulls.length ?? 0, stuck: ball.stuckCount(), statics: world?.statics.length ?? 0, hunger: game ? +game.hungerFrac().toFixed(2) : 0,
    wave: !!game?.wave.on, hw: world ? +world.halfWidth(ball.d + 100).toFixed(1) : 0,
    lv: G.lv ? G.lv.n : 0, stage: G.gateIdx || 0, gate: game?._next ? +(2 * game._next.minR).toFixed(2) : 0, hits: game?.stats.hits ?? 0, chain: G.chain || 0, finalBroken: !!G.finalBroken,
    gap: game?.wave.on ? +(ball.d - game.wave.d).toFixed(1) : 0, bounces2: game?.stats.bounces ?? 0,
  });
  window.cig.summary = cigSummary;
}

// ---- retention: local notifications (native only; no-ops on web) ----
async function notifSync(afterRun) {
  if (!platform.isNative) return;
  try {
    await notify.cancelAll();
    if (afterRun && save.runsTotal() >= 2) await notify.requestOnce();
    const t = Date.now();
    const list = [];
    let n = 0;
    try { n = meta.daily().streak | 0; } catch { /* ignore */ }
    list.push({ id: 9101, at: new Date(t + 20 * 3600e3), body: tr(n > 0 ? '🔥 ' + n + ' günlük serin bitmek üzere! Bir koşu yeter.' : '🔥 Serin bitmek üzere! Bir koşu yeter.') });
    const d = new Date(t); d.setDate(d.getDate() + 1); d.setHours(10, 0, 0, 0);
    list.push({ id: 9102, at: d, body: tr('🏃 Günün Rush’ı hazır — bugünkü parkuru herkes aynı oynuyor!') });
    try {
      const s = meta.season();
      if (s && s.msLeft > 0 && s.msLeft <= 3 * 86400000) list.push({ id: 9103, at: new Date(t + Math.max(60000, s.msLeft - 12 * 3600e3)), body: tr('⏳ Sezon bitiyor! Ödüllerini topla.') });
    } catch { /* ignore */ }
    await notify.schedule(list.filter((x) => x.at.getTime() > t + 30000));
  } catch { /* ignore */ }
}
if (platform.isNative) {
  notify.cancelAll();
  document.addEventListener('visibilitychange', () => { if (document.hidden) notifSync(false); else notify.cancelAll(); });
  import('@capacitor/app').then(({ App }) => {
    App.addListener('pause', () => notifSync(false));
    App.addListener('resume', () => notify.cancelAll());
  }).catch(() => {});
}

// Boot: pull in the imported models (≈1 MB) first; the game still runs on procedural props if they fail.
async function boot() {
  applySkin(save.selected('skin'));
  // the logo cover stays over the boot work (menu build + shader compile; for a new player the menu -> run swap) and lifts when it is done
  const sp = document.createElement('div');
  sp.className = 'ftue-splash';
  sp.innerHTML = '<div class="fs-logo">PATPAT</div>';
  document.body.appendChild(sp);
  const lift = () => { sp.classList.add('out'); setTimeout(() => sp.remove(), 60); };   // (no fade: no ghost logo over the first frame)
  const direct = DIRECT;
  // models: deep links / debug hooks want the full prop library (and the rules) from frame 1; a normal launch waits at most 1.2 s under the splash for
  // the menu kits (local files in the app: the village does not pop in) and then shows the menu anyway; a new player's first run waits for nothing
  const menuKits = FTUE_FIRST ? null : kitsFor('menu').catch((e) => console.warn(e));
  await Promise.all([installI18n(), FTUE_FIRST || Promise.race([direct ? Promise.all([modelsP, loadRules()]) : menuKits, new Promise((r) => setTimeout(r, direct ? 8000 : 1200))])]);
  // FTUE: existing saves count as done; a brand-new player goes straight into YETİ RUSH (no splash timer, no extra tap).
  let ftueNew = false;
  try {
    if (localStorage.getItem('patpat.ftue') === null) {
      if (save.runsTotal() > 0) localStorage.setItem('patpat.ftue', '1');
      else { localStorage.setItem('patpat.ftueGate', 'on'); ftueNew = !direct; }
    }
  } catch { /* ignore */ }
  toMenu();      // (models that land later are used by the next world build: no second lobby rebuild under the player's finger)
  updateCamera(0, true);
  if (ftueNew) {
    // a new player goes menu -> run under the cover (the run chunk may still be loading); it lifts as soon as the run has started. Audio unlocks on the first touch.
    sp.insertAdjacentHTML('beforeend', '<div class="fs-sub">YETİ RUSH</div>');
    setFrozen(true);   // (the lobby under the cover is never seen: no frames for it while the run loads)
    const go = () => { setFrozen(false); lift(); };
    startEndless().then(go, go);
  } else {
    // link the menu's shaders in parallel (KHR_parallel_shader_compile) behind the cover instead of ~33 synchronous links on its first frame
    const p0 = renderer.info.programs?.length ?? 0;
    try {
      await Promise.race([Promise.all([renderer.compileAsync(scene, camera), renderer.compileAsync(post.quadScene, post.quadCam)]), new Promise((r) => setTimeout(r, 2500))]);
    } catch (e) { console.warn('[boot] compileAsync', e); }
    if (DEBUG) console.log(`[boot] programs before compile ${p0}, after ${renderer.info.programs?.length ?? 0}`);
    lift();
    if (!direct || params.has('warm')) warmRush();
  }
  if (!ftueNew) loadRules().catch(() => {});
  // the runner chunk (then the kits of the slope modes) is prefetched on the first touch after the models (most touches lead to OYNA; a look-only visit downloads nothing more)
  window.addEventListener('pointerdown', () => { loadRules().catch(() => {}); modelsP.then(() => loadEndless()).catch(() => {}).then(() => { kitsFor('cig'); kitsFor('rush'); }); }, { once: true, passive: true });
  // repeat web visits load the assets from the cache (Capacitor serves local files already)
  if (!platform.isNative && !import.meta.env.DEV && 'serviceWorker' in navigator) {
    // a first visit fetched its files before the worker existed: hand it what already loaded (and the models once they are in) to cache
    const seed = (reg) => reg.active?.postMessage(performance.getEntriesByType('resource').map((e) => e.name));
    const wasControlled = !!navigator.serviceWorker.controller;   // (read before register: clients.claim sets it before ready resolves)
    navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then((reg) => {
      if (wasControlled) return;
      seed(reg);
      modelsP.then(() => seed(reg));
    }).catch((e) => console.warn('[sw]', e));
  }
  if (params.has('play') || params.has('cig')) {
    const cp = params.get('cig');
    if (cp === 'endless') startCigEndless({ daily: params.has('daily') });
    else if (params.has('daily')) startCigLevel({ daily: true });
    else { const n = parseInt(cp, 10); startCigLevel(Number.isFinite(n) ? n : save.cigNext()); }
  }
  else if (params.has('endless')) startEndless();
  if (DEBUG && params.has('gallery')) return (await import('./gallery.js')).showGallery(params, renderer);   // (one still picture: no frame loop)
  requestAnimationFrame(frame);
}
boot();
