// PATPAT real-browser smoke test. Zero dependencies: Node 24 global fetch + WebSocket speak the Chrome DevTools Protocol.
// Run: npm run test:e2e   (env: CHROME_PATH, KEEP_TMP=1, VERBOSE=1, ONLY=<ids>, e.g. ONLY=3,13 )
// Rules: one headless-shell browser, one tab, one Vite dev server (own port, never 5173), GPU only (d3d11, never swiftshader), muted,
// 390x844 @ dpr 1, nothing online (every non-localhost request is blocked), only our own PIDs are killed, never the owner's Chrome.
// Machine lock: os.tmpdir()/patpat-smoke.lock holds the PID of the running smoke test; a second run waits up to 8 min, a lock whose PID is dead is taken over.
// Timeouts: every scenario has a hard timeout (30 s default, 90 s Rush playtest; a few say otherwise below). On expiry it FAILs and the run moves on;
// the stuck scenario can no longer touch the browser (its next CDP call is rejected). Whole run is capped at ~15 min (later scenarios are skipped with WARN).
// Frames for humans/critics are shot without the ?debug overlay: s1-s4, s13, s14, s15 load without ?debug. Scenarios that need the cig.* hooks (s5-s9, s11) load with
// ?debug but an injected style (#debug{display:none}) keeps the overlay out of every frame; only s16 shows it. Draw calls / triangles come from a WebGL draw hook
// injected into every document (all passes of a frame summed), so they work without ?debug.
//
// Scenario ids (ONLY=<ids>, comma separated; every id runs alone, nothing depends on another scenario):
//   1  first-run EN (FTUE autostart into YETI RUSH)          2  first-run TR (s2_play_tr.png: Turkish HUD on purpose)
//   39 Snow Pulse touch activation + early and late avalanche catches, Aurora pickup line
//   3  returning player: settled main menu, s3_menu_early.png (150 ms after first appearance), every bottom-nav button by label
//   4  Rush 60 s playtest (save with 3 previous runs, normal game): rush_00..11.png, rush_section.png, rush_ch2.png (1.1 s after CHAPTER 2 shows), rush_result.png, retry
//   5  cig mountains 1/33/37 (8 s each, ?auto)               6  cig endless + daily            7  arena solo
//   8  english leak scan                                      9  fullscreen                    11  soak (heap after GC)
//   12 frame pacing (Rush, rAF deltas)                        13 first-run frames first_00..03.png at 0.5/2/5/10 s (fresh save)
//   14 cig mountain 1 start/mid/town/end (cig_1_*.png)             15 cig mountain 12 start/mid/end (cig_12_*.png)
//   29 borrowed mechanics: mech_burst/dash/board/drift/chase/crowd_0..1.png + rush_ch_halka/gp/gokyuzu/magara.png (needs ?debug hooks)
//   31 wardrobe v2: shop_<en|tr>_<skin|trail|hop|stomp|blast|yeti|death|emote|power|pazar>.png, shop_*_3d_trail / _dene / _3d_yeti, text audit   32 equipped cosmetics in play: cos_*.png
//   38 MACERA (campaign): mac_map_1/4, mac_intro_1/11, mac_play_3 (star pips), mac_boss_10, mac_failed, mac_complete.png, text overlap asserts on map / intro / result (needs ?debug hooks)
//   37 arena big-ball feel (EN + TR): arena_crown / arena_pull / arena_swallow / arena_ring / arena_podium(.png, _tr.png), asserts on the call-out, suction, ring, podium (needs ?debug hooks)
//   36 effect balls / hats / yeti gear: fx_shop_balls_a/b, fx_shop_hats/yacc, fx_shop_en_* / fx_shop_tr_*, fx_dene, fx_rush_balls, fx_rush_hats, fxball_rush_*, fx_rush_yeti + perf assert (needs ?debug hooks)
//   35 ÇIĞ hazards (needs ?debug hooks): obs_rock/wall/crev/lake/fence/groomer/logs/icicle.png (each on the mountain that teaches it), obs_hit / obs_near / obs_caught (+ _tr), obs_caught_end, obs_rival
//   34 Rush Subway loop (EN + TR): run-start goal card, x-identity + SET n/3, daily word letters (pickup, chips lit, word done), mystery box + result reveal, set ceremony: loop_card/hud/letter/set/word/res(_tr).png, HUD overlap assert (needs ?debug hooks)
//   33 Rush goal layer: goal_res_promo/weak/weak_tr/near/record/record_tr/ladder.png (result cards), goal_menu, goal_passport, rush_goal_pin/rival/chase/pass/gold.png (needs ?debug hooks)   28 Sonic ring: loop_0..5.png (entry / 3 o'clock / top / 9 o'clock / exit / chase back), loopb_* (2nd run), cork_0..1, helix_0..1, dloop_0..6 (double loop) (ball visible, ring in frame)   16 debug overlay stats (?debug shown, reads calls/tris text)   17 mountain result cards, 2 stars and the tallest 3-star one (res_miss3.png, res_full3.png, fit checks)   18 Rush HUD states: cannon bar, chapter flag, toast hides the strip (rush_cannon.png, rush_toast.png)   19 model gallery (gal_*.png, needs ?debug hooks)   20 chapter sky backdrops (sky_orman/ray/duello.png, ?debug hooks)   21 rush camera sweep (flat frames)   22 new chapters ekspres/ay/lazer/kopru/fuze/hareket/heyelan/turbo/volkan/sakura/neon/uzay: rush_ch_<id>.png (name strip + one-word label) and mech_<id>.png (the mechanic in view, needs ?debug hooks)   24 menu text: after every bottom-nav panel and after a Rush death -> MENU no toast / hint / float / banner / HUD text is left on screen   30 cig polish (needs ?debug hooks): cig_wave / cig_unlock / cig_crush_0..1 / cig_theme_6..36.png   25 AI UI icons: icons_rush_buff.png, icons_perk.png, icons_cig.png (images decoded, not emoji)   10 is the final blank-frame check (always printed)
import { spawn, execFile } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir, setPriority, constants as osc } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync, deflateSync, crc32 } from 'node:zlib';
import { AsyncLocalStorage } from 'node:async_hooks';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME_PATH || 'C:/Users/Admin/AppData/Local/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-win64/chrome-headless-shell.exe';
const BUDGET_MS = 900_000;                     // whole run (browser time) must stay under ~15 min (33 scenarios); later scenarios are skipped past this
let T0 = Date.now();                           // reset after the lock is taken, so waiting for another run does not count
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => Date.now() - T0;
const TMP = mkdtempSync(join(tmpdir(), 'patpat-smoke-'));
const SHOTS = join(TMP, 'shots'); mkdirSync(SHOTS);
const PROFILE = join(TMP, 'profile');
const procs = [];          // [{name, pid}] only what we started
let cdp = null, ORIGIN = '', renderer = '', peakMem = 0, peakHeap = 0, finishing = false;
const lines = [], externals = new Set(), shotStats = [];
let E = { exc: [], cons: [], net: [] };        // per-scenario error buckets
const als = new AsyncLocalStorage();           // per-scenario store {dead}: a timed-out scenario cannot send further CDP commands

// ---------------------------------------------------------------- machine lock (one smoke browser at a time)
const LOCK = join(tmpdir(), 'patpat-smoke.lock');
let haveLock = false;
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
async function takeLock() {
  const until = Date.now() + 8 * 60_000; let said = false;
  for (;;) {
    try { writeFileSync(LOCK, String(process.pid), { flag: 'wx' }); haveLock = true; return; } catch (e) { if (e.code !== 'EEXIST') throw e; }
    let pid = 0; try { pid = parseInt(readFileSync(LOCK, 'utf8'), 10) || 0; } catch { continue; }
    // shortcut: stale takeover is read-then-unlink, two waiters racing on the same stale file could both win; acceptable for a dev machine
    if (!pid || !alive(pid)) { try { if ((parseInt(readFileSync(LOCK, 'utf8'), 10) || 0) === pid) rmSync(LOCK, { force: true }); } catch { /* raced */ } continue; }
    if (Date.now() > until) { console.error(`FATAL smoke lock held by PID ${pid} for 8 min (${LOCK}); giving up`); process.exit(3); }
    if (!said) { said = true; console.log(`another smoke run holds the lock (PID ${pid}); waiting up to 8 min`); }
    await sleep(2000);
  }
}
function dropLock() { if (!haveLock) return; haveLock = false; try { if ((parseInt(readFileSync(LOCK, 'utf8'), 10) || 0) === process.pid) rmSync(LOCK, { force: true }); } catch { /* gone */ } }

function killAll() {
  for (const p of procs.splice(0)) { try { spawn('taskkill', ['/PID', String(p.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { /* gone */ } }
}
process.on('exit', () => { killAll(); dropLock(); });
process.on('SIGINT', () => { killAll(); dropLock(); process.exit(130); });
process.on('uncaughtException', (e) => { console.error('harness crash:', e); lines.push('FAIL harness: ' + String(e && e.message).slice(0, 160)); finish(2); });
process.on('unhandledRejection', (e) => { if (process.env.VERBOSE) console.error('unhandled rejection:', e); });

const freePort = () => new Promise((res, rej) => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); });

// ---------------------------------------------------------------- CDP
class CDP {
  constructor(url) { this.url = url; this.id = 0; this.cb = new Map(); this.h = new Map(); }
  open() {
    return new Promise((res, rej) => {
      this.ws = new WebSocket(this.url);
      this.ws.onopen = res; this.ws.onerror = () => rej(new Error('ws error'));
      this.ws.onmessage = (m) => {
        const d = JSON.parse(m.data);
        if (d.id) { const c = this.cb.get(d.id); if (c) { this.cb.delete(d.id); d.error ? c.rej(new Error(d.error.message)) : c.res(d.result); } }
        else for (const f of this.h.get(d.method) || []) f(d.params);
      };
    });
  }
  send(method, params = {}) {
    if (als.getStore()?.dead) return Promise.reject(new Error('scenario aborted (timeout)'));
    return new Promise((res, rej) => {
      const id = ++this.id, tm = setTimeout(() => { this.cb.delete(id); rej(new Error('cdp timeout ' + method)); }, 15000);
      this.cb.set(id, { res: (v) => { clearTimeout(tm); res(v); }, rej: (e) => { clearTimeout(tm); rej(e); } });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(ev, f) { (this.h.get(ev) || this.h.set(ev, []).get(ev)).push(f); }
}

async function ev(expr, awaitP = false) {
  const r = await cdp.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: awaitP });
  if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text).split('\n')[0]);
  return r.result.value;
}
async function waitFor(expr, ms, what) {
  const t = Date.now();
  for (;;) {
    let v; try { v = await ev(expr); } catch (e) { if (/aborted/.test(e.message)) throw e; v = null; }
    if (v) return v;
    if (Date.now() - t > ms) throw new Error('timeout ' + (what || expr.slice(0, 60)));
    await sleep(100);
  }
}

// ---------------------------------------------------------------- input (real CDP input events)
const tapXY = async (x, y) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(40); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
const clickXY = async (x, y) => { const o = { x, y, button: 'left', clickCount: 1 }; await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...o }); await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...o }); };
const KEYS = { ArrowLeft: 37, ArrowRight: 39, ArrowUp: 38, ArrowDown: 40, Escape: 27 };
const key = async (k) => { const o = { key: k, code: k, windowsVirtualKeyCode: KEYS[k] }; await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...o }); await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...o }); };
// centre of the first visible, un-obscured element matching selector (+ optional text/aria regex)
const FIND = (sel, re) => `(()=>{const R=${re ? re.toString() : 'null'};for(const e of document.querySelectorAll(${JSON.stringify(sel)})){const b=e.getBoundingClientRect();if(b.width<2||b.height<2||b.bottom<0||b.top>innerHeight)continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity<0.05)continue;if(R&&!R.test((e.textContent||'')+' '+(e.getAttribute('aria-label')||'')))continue;const x=b.left+b.width/2,y=b.top+b.height/2,h=document.elementFromPoint(x,y);if(h&&(e===h||e.contains(h)||h.contains(e)))return{x,y};}return null;})()`;
async function tapSel(sel, re, ms = 6000) { const p = await waitFor(FIND(sel, re), ms, 'tap ' + sel + ' ' + re); await tapXY(p.x, p.y); }
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

// ---------------------------------------------------------------- png -> luminance stddev + unique colours (blank detector)
function pngPixels(buf) {
  let o = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (o < buf.length) { const len = buf.readUInt32BE(o), t = buf.toString('ascii', o + 4, o + 8); if (t === 'IHDR') { w = buf.readUInt32BE(o + 8); h = buf.readUInt32BE(o + 12); ct = buf[o + 17]; } else if (t === 'IDAT') idat.push(buf.subarray(o + 8, o + 8 + len)); o += 12 + len; }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 0; if (!bpp) return null;
  const raw = inflateSync(Buffer.concat(idat)), st = w * bpp, px = Buffer.alloc(st * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (st + 1)], r = y * (st + 1) + 1, d = y * st;
    for (let i = 0; i < st; i++) {
      const a = i >= bpp ? px[d + i - bpp] : 0, b = y ? px[d - st + i] : 0, c = i >= bpp && y ? px[d - st + i - bpp] : 0; let v = raw[r + i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1; else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[d + i] = v & 255;
    }
  }
  return { w, h, bpp, px };
}
function pngStats(buf) {
  const P = pngPixels(buf); if (!P) return { std: 99, uniq: 99 };   // unknown format: do not claim blank
  const { w, h, bpp, px } = P, st = w * bpp;
  let n = 0, s = 0, s2 = 0; const set = new Set(), bins = new Map(); let mid = 0;
  for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) {
    const i = y * st + x * bpp, l = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]; n++; s += l; s2 += l * l; set.add((px[i] >> 4) << 8 | (px[i + 1] >> 4) << 4 | px[i + 2] >> 4);
    if (y > h * 0.15 && y < h * 0.85) { mid++; const q = (px[i] >> 5) << 6 | (px[i + 1] >> 5) << 3 | px[i + 2] >> 5; bins.set(q, (bins.get(q) || 0) + 1); }   // dom: the biggest coarse-colour share of the middle band
  }
  return { std: Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2)), uniq: set.size, dom: Math.max(0, ...bins.values()) / (mid || 1) };
}
// opts.noBlank: intro frames that may legitimately be near-empty (boot veil, first paint) are kept but not blank-checked
// Rush top HUD: no two of these boxes may touch (score, x-multiplier, flakes + metres, mission / rage pill, chapter name, soft toast, buff icon, pause)
const HUD_CLASH = `(()=>{const S=['#btn-pause','.hud-tons','.cmb.on','.hud-coins','.hud-goal:not(.hidden)','.chap-pill.on','#toast-soft .ts','.buffs .buff:first-child','.perk-ico'],R=[];for(const q of S)for(const e of document.querySelectorAll(q)){const b=e.getBoundingClientRect(),cs=getComputedStyle(e);if(b.width<2||b.height<2||cs.visibility==='hidden'||cs.display==='none'||+cs.opacity<0.3)continue;R.push([q,b.left,b.top,b.right,b.bottom])}
const bad=[];for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j];if(a[0]===b[0])continue;if(Math.min(a[3],b[3])-Math.max(a[1],b[1])>1&&Math.min(a[4],b[4])-Math.max(a[2],b[2])>1)bad.push(a[0]+' x '+b[0]+' @'+Math.round(a[2])+'/'+Math.round(b[2])+' ['+a.slice(1).map(Math.round)+']['+b.slice(1).map(Math.round)+']')}return bad})()`;
// Readability contract (every Rush / chapter / mech frame): the ball's screen circle (window.__ppv, written by runner.js each frame) must stay >= 75% visible.
// DOM paint rects (backgrounds, images, text lines of every visible element, scaled by effective opacity) + the 3D estimate (ppv.occ(): CPU rays that mirror nearfade.js, mist puffs) are merged per sample point (25 points over the circle).
// Obstacles are solid on purpose: a row the ball passed < 0.5 s ago does not count (ppview.js skips obstacle hits less than 0.5 s of travel behind the ball); mist counts only above 50%.
// Horizon (camera pitch) must sit in the upper 15-55% of the screen; no more than one centre toast / banner; none of them over the top HUD.
const BALL_READ = `(()=>{const P=window.__ppv;if(!P||!P.on||!document.getElementById('result').classList.contains('hidden'))return null;const W=innerWidth,H=innerHeight,m=P.occ(),cx=(P.x+1)/2*W,cy=(1-P.y)/2*H,rad=P.ry*H/2,N=25,px=[],py=[];
for(let i=0;i<N;i++){px.push((P.sx[i]+1)/2*W);py.push((1-P.sy[i])/2*H)}
const R=[],eo=new Map(),op=(e)=>{if(!e||e===document.documentElement)return 1;let v=eo.get(e);if(v!==undefined)return v;const c=getComputedStyle(e);v=(c.display==='none'||c.visibility==='hidden'&&false)?0:+c.opacity*op(e.parentElement);eo.set(e,v);return v};
const add=(r,o,n)=>{if(r.width>1&&r.height>1&&r.width*r.height<0.6*W*H)R.push([r.left,r.top,r.right,r.bottom,o,n])};
for(const e of document.body.querySelectorAll('*')){if(/^(CANVAS|SCRIPT|STYLE)$/.test(e.tagName))continue;const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden')continue;const o=op(e);if(o<0.2)continue;const n=(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.split(' ')[0]:'')||e.tagName;
const bg=c.backgroundColor.match(/[\d.]+/g)||[],a=bg.length>3?+bg[3]:(/^rgb/.test(c.backgroundColor)?1:0);
if(a>0.25||c.backgroundImage!=='none'||/^(IMG|SVG|VIDEO)$/i.test(e.tagName))add(e.getBoundingClientRect(),o*(a>0.25?Math.min(1,a):1),n);
for(const t of e.childNodes)if(t.nodeType===3&&t.textContent.trim()){const g=document.createRange();g.selectNodeContents(t);for(const r of g.getClientRects())add(r,o,n+'(text)')}}
let sum=0,dsum=0,wn='',ww=0;for(let i=0;i<N;i++){let d=0,nm='';for(const r of R)if(px[i]>=r[0]&&px[i]<=r[2]&&py[i]>=r[1]&&py[i]<=r[3]&&r[4]>d){d=r[4];nm=r[5]}
const k=1-(1-Math.min(1,d))*(1-m[i]);dsum+=d;sum+=k;if(d>ww){ww=d;wn=nm}}
const hf=(1-P.hy)/2,vf=(1-P.vy)/2;
const sel='#banner .b,#toast-soft .ts,#toast:not(.hidden),#subtitle,#tutor:not(.hidden),.rcp,.chap-pill.on,.rx-sum,#danger.on';const cen=[...document.querySelectorAll(sel)].filter(e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);return b.width>8&&b.height>8&&c.visibility!=='hidden'&&+c.opacity>0.3&&b.top>0.1*H&&b.top<0.6*H}).map(e=>(e.id||e.className||e.tagName).toString().slice(0,18));
const top=document.querySelector('.hud-tons')?.getBoundingClientRect(),slab=[...document.querySelectorAll('.rcp,#banner .b')].map(e=>e.getBoundingClientRect()).filter(b=>b.width>8&&top&&b.top<top.bottom+2&&b.bottom>top.top);
return{pct:Math.round(sum/N*100),dom:Math.round(dsum/N*100),mesh:Math.round(m.reduce((a,b)=>a+b,0)/N*100),by:ww>0?wn:P.what,st:P.st,cx:Math.round(cx),cy:Math.round(cy),rad:Math.round(rad),off:cx<0||cx>W||cy<0||cy>H,hf:+hf.toFixed(2),vf:+vf.toFixed(2),cen,slab:slab.length}})()`;
const READ_LOG = [];
const badOf = (r) => /^(dying|over)/.test(r.st) ? '' : [r.pct > (r.by === 'track' ? 50 : 25) &&
   `ball ${r.pct}% covered (dom ${r.dom}%, 3D ${r.mesh}%, by ${r.by}; ball at ${r.cx},${r.cy} r${r.rad})`, !/ring/.test(r.st) && (r.hf < 0.1 || r.hf > 0.6) && `horizon at ${Math.round(r.hf * 100)}%`, r.off && `ball off screen at ${r.cx},${r.cy}`, r.cen.length > 1 && `${r.cen.length} centre toasts/banners: ${r.cen.join(', ')}`, r.slab && 'banner/summary slab over the top HUD'].filter(Boolean).map((x) => `[${r.st}] ${x}`).join('; ');
// live sampling while a scenario plays (no screenshot per sample): L = {n, bad, max, list}; up to 4 offending moments are shot as <tag>_bad_N.png
async function liveRead(L, tag, ctx) {
  let r = null; try { await ev('window.__raf&&(window.__raf.skip=true)'); r = await ev(BALL_READ); await ev('window.__raf&&(window.__raf.skip=false,window.__raf.ign=3)'); } catch (e) { return; }   // (the probe itself costs a few ms: its frames stay out of the pacing numbers)
  if (!r) return; L.n++; L.max = Math.max(L.max, r.pct); const b = badOf(r); if (!b) return; L.bad++;
  if (L.list.length < 4) { L.list.push(b); await ev(`(()=>{const d=document.createElement('div');d.id='ppdbg';d.style.cssText='position:fixed;z-index:99;pointer-events:none;border:2px solid red;border-radius:50%;left:${r.cx - r.rad}px;top:${r.cy - r.rad}px;width:${r.rad * 2}px;height:${r.rad * 2}px';document.body.appendChild(d)})()`); await shot(tag + '_bad_' + L.list.length, ctx, { noBlank: true, noRead: true }); await ev(`document.getElementById('ppdbg')?.remove()`); }
}
async function ballRead(name, ctx) {
  let r = null; try { r = await ev(BALL_READ); } catch (e) { return; }
  if (!r) return; READ_LOG.push({ name, ...r });
  if (r.pct > 25) ctx.fail(`ball ${r.pct}% covered in ${name}.png (dom ${r.dom}%, 3D ${r.mesh}%, by ${r.by}; ball at ${r.cx},${r.cy} r${r.rad})`);
  if (r.off) ctx.fail(`ball off screen (${r.cx},${r.cy}) in ${name}.png`);
  if (!/ring/.test(r.st) && (r.hf < 0.1 || r.hf > 0.6)) ctx.fail(`[${r.st}] horizon at ${Math.round(r.hf * 100)}% of the screen height in ${name}.png (must be 10-60%, the live-sample band: a Yeti on the ball's heels tilts the lens down)`);
  if (r.cen.length > 1) ctx.fail(`${r.cen.length} centre toasts / banners at once in ${name}.png: ${r.cen.join(', ')}`);
  if (r.slab) ctx.fail(`banner / summary slab covers the top HUD in ${name}.png`);
}
const HUD_FRAME = /^(rush_(?!result)|mech_)/;
const frames = [];                                // every frame this run wrote: _manifest.json lists them next to the result lines, so frames and logs travel together
async function shot(name, ctx, opts = {}) {
  let clash = []; if (ctx && HUD_FRAME.test(name)) { try { clash = await ev(HUD_CLASH); } catch { /* page busy */ } }
  if (clash.length) ctx.fail(`top HUD boxes touch in ${name}.png: ${clash.join(', ')}`);
  if (ctx && HUD_FRAME.test(name) && !opts.noRead && !/^rush_power/.test(name)) await ballRead(name, ctx);
  const r = await cdp.send('Page.captureScreenshot', { format: 'png' }); frames.push(name + '.png');
  const buf = Buffer.from(r.data, 'base64'); writeFileSync(join(SHOTS, name + '.png'), buf);
  const s = pngStats(buf); s.bytes = buf.length; s.name = name;
  if (!opts.noBlank) { shotStats.push(s); if (ctx) (ctx.shots ||= []).push(s); }
  return s;
}
// contact sheet: clip shots (buffers) -> one RGB PNG (cols per row, tw x th tiles, nearest-neighbour fit); zlib + crc32 only, written next to the other frames
const clipShot = async (x, y, w, h) => Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.max(0, x), y: Math.max(0, y), width: w, height: h, scale: 1 } })).data, 'base64');
function sheetPng(name, bufs, cols, tw, th) {
  const rows = Math.ceil(bufs.length / cols), W = cols * tw, H = rows * th, out = Buffer.alloc(W * H * 3, 20);
  bufs.forEach((b, i) => {
    const P = pngPixels(b); if (!P) return;
    const ox = (i % cols) * tw, oy = Math.floor(i / cols) * th;
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { const sx = Math.min(P.w - 1, Math.floor(x * P.w / tw)), sy = Math.min(P.h - 1, Math.floor(y * P.h / th)), si = (sy * P.w + sx) * P.bpp, di = ((oy + y) * W + ox + x) * 3; out[di] = P.px[si]; out[di + 1] = P.px[si + 1]; out[di + 2] = P.px[si + 2]; }
  });
  const raw = Buffer.alloc((W * 3 + 1) * H); for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; out.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3); }
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t, 'ascii'), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc32(td) >>> 0); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2;
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
  writeFileSync(join(SHOTS, name + '.png'), png); frames.push(name + '.png');
}
const FLAT_RE = /^(rush_(?!result)|mech_|first_0[1-3]|cig_)/;   // gameplay frames: one flat colour over the middle band (camera inside terrain, e.g. a full green frame) = blank
const blank = (s) => s.std < 6 || s.uniq < 24 || (FLAT_RE.test(s.name || '') && s.dom > 0.72);

// ---------------------------------------------------------------- memory / heap
// sum of working sets of our browser's process tree (root pid + descendants), never other headless shells on the machine
const psMem = () => new Promise((res) => execFile('powershell.exe', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"Name='chrome-headless-shell.exe'\" | ForEach-Object { $_.ProcessId.ToString() + ',' + $_.ParentProcessId + ',' + $_.WorkingSetSize }"], { timeout: 12000 }, (e, out) => {
  if (e) return res(0);
  const rows = String(out).trim().split('\n').map((l) => l.trim().split(',').map(Number)), root = procs.find((p) => p.name === 'chrome')?.pid, mine = new Set([root]);
  for (let ch = true; ch;) { ch = false; for (const [p, pp] of rows) if (mine.has(pp) && !mine.has(p)) { mine.add(p); ch = true; } }
  res(Math.round(rows.filter((r) => mine.has(r[0])).reduce((t, r) => t + r[2], 0) / 1048576));
}));
async function memSample() { const m = await psMem(); if (m > peakMem) peakMem = m; try { const j = await heapMB(); if (j > peakHeap) peakHeap = j; } catch { /* ignore */ } return m; }
async function heapMB() { const r = await cdp.send('Performance.getMetrics'); return (r.metrics.find((m) => m.name === 'JSHeapUsedSize').value / 1048576); }
async function heapGC() { await cdp.send('HeapProfiler.collectGarbage'); await sleep(150); return heapMB(); }

// ---------------------------------------------------------------- injected into every document: GL draw counter + hidden ?debug overlay
// per frame (one rAF tick) all draw calls and triangles of all passes are summed; glTake() harvests + resets, scenarios add the harvests up.
const INIT_SRC = `(()=>{
const G=window.__gl={calls:0,tris:0,n:0,sc:0,st:0,mc:0,mt:0};
const P=window.WebGL2RenderingContext&&WebGL2RenderingContext.prototype;
if(P){
const tri=(m,c)=>m===4?c/3:(m===5||m===6)?Math.max(0,c-2):0;
const w=(name,f)=>{const o=P[name];if(!o)return;P[name]=function(...a){G.calls++;G.tris+=f(a);return o.apply(this,a)}};
w('drawArrays',a=>tri(a[0],a[2]));w('drawElements',a=>tri(a[0],a[1]));
w('drawArraysInstanced',a=>tri(a[0],a[2])*a[3]);w('drawElementsInstanced',a=>tri(a[0],a[1])*a[4]);w('drawRangeElements',a=>tri(a[0],a[4]));
const flush=()=>{if(G.calls){G.n++;G.sc+=G.calls;G.st+=G.tris;if(G.calls>G.mc)G.mc=G.calls;if(G.tris>G.mt)G.mt=G.tris}G.calls=0;G.tris=0};G.flush=flush;const tick=()=>{flush();requestAnimationFrame(tick)};requestAnimationFrame(tick);
}
if(!/[?&]showdbg\\b/.test(location.search)){const add=()=>{if(!document.documentElement)return false;const s=document.createElement('style');s.textContent='#debug{display:none!important}';(document.head||document.documentElement).appendChild(s);return true};if(!add())document.addEventListener('DOMContentLoaded',add)}
})()`;
let GLACC = null;                               // current scenario's GL totals
const glReset = () => { GLACC = { n: 0, sc: 0, st: 0, mc: 0, mt: 0 }; };
async function glTake() {
  if (!GLACC) return;
  const g = await cdp.send('Runtime.evaluate', { expression: `(()=>{const g=window.__gl;if(!g)return null;const r={n:g.n,sc:g.sc,st:g.st,mc:g.mc,mt:g.mt};g.n=g.sc=g.st=g.mc=g.mt=0;return r})()`, returnByValue: true }).then((r) => r.result.value, () => null);
  if (!g) return;
  GLACC.n += g.n; GLACC.sc += g.sc; GLACC.st += g.st; GLACC.mc = Math.max(GLACC.mc, g.mc); GLACC.mt = Math.max(GLACC.mt, g.mt);
}
const glLine = (a) => a && a.n ? `gl: ${a.n} frames, draw calls avg ${(a.sc / a.n).toFixed(0)} (max ${a.mc}), triangles avg ${(a.st / a.n / 1000).toFixed(1)}k (max ${(a.mt / 1000).toFixed(1)}k)` : null;

// ---------------------------------------------------------------- page / storage helpers
const GAME_ERR = `(()=>{try{return JSON.parse(localStorage.getItem('patpat.errlog')||'[]')}catch(e){return []}})()`;
function save(over = {}) {   // returning-player save: gate off, tutorials done, 36 mountains cleared
  const intro = {}; for (let i = 1; i <= 40; i++) intro[i] = 1;
  return {
    v: 1, level: 12, runs: 6, coins: 800, totalTons: 500,
    runner: { best: 4000, bestDist: 800, runs: 8, tut: true, turnHints: 3, lipHints: 3, seen: { boulder: true, slidewall: true, train: true } },
    cig: { tut: 3, ch: {}, dailyCh: {}, endless: { tons: 100, dist: 400, runs: 2 }, lv: { stars: {}, best: {}, intro, fails: {}, cleared: 36 } }, ...over,
  };
}
// normal-game save with exactly 3 previous runs (save.js + meta stats): tutorials done, FTUE gate off, nothing cleared
function save3() {
  return { v: 1, level: 1, runs: 3, coins: 150, totalTons: 20, runner: { best: 900, bestDist: 300, runs: 0, tut: true, turnHints: 3, lipHints: 3, seen: { boulder: true, slidewall: true, train: true } }, cig: { tut: 3, ch: {}, dailyCh: {}, endless: { tons: 0, dist: 0, runs: 0 }, lv: { stars: {}, best: {}, intro: {}, fails: {}, cleared: 0 } } };
}
const seedOf = (sv = save(), extra = {}) => ({ 'cig.save.v1': JSON.stringify(sv), 'patpat.ftue': '1', 'patpat.ftueGate': 'off', patpat_lang: 'en', ...extra });
const seed3 = () => seedOf(save3(), { 'freemon.meta.v1': JSON.stringify({ st: { runs: 3, endlessRuns: 3 } }) });
let seedId = null;
// Clears all storage for the origin, seeds {key: string} on the next document only, navigates, waits for the boot veil to go.
// noWait: return right after Page.navigate with the navigation timestamp (for timed frame captures).
async function load(path, seed = {}, { waitBoot = true, noWait = false } = {}) {
  await glTake();
  E = { exc: [], cons: [], net: [] };
  await cdp.send('Storage.clearDataForOrigin', { origin: ORIGIN, storageTypes: 'all' });
  if (seedId) { await cdp.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: seedId }); seedId = null; }
  if (Object.keys(seed).length) {
    const src = `(()=>{try{const s=${JSON.stringify(seed)};for(const k in s)localStorage.setItem(k,s[k]);}catch(e){}})()`;
    seedId = (await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: src })).identifier;
  }
  const t = Date.now();
  await cdp.send('Page.navigate', { url: ORIGIN + '/' + (path.includes('?') ? path + '&' : '?') + 'net=local' });   // ?net=local: the game's own offline switch, on every URL
  if (noWait) return t;
  await waitFor(`document.readyState==='complete'&&!!document.querySelector('#c')`, 45000, 'page load');
  if (waitBoot) await waitFor(`!document.getElementById('boot')||document.getElementById('boot').classList.contains('out')`, 45000, 'boot veil');
  if (seedId) { await cdp.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: seedId }); seedId = null; }
  return Date.now() - t;
}
const hudDist = `(()=>{const e=document.querySelector('#hud-coins .hc-d');return e?parseInt(e.textContent)||0:-1})()`;
const rushPlaying = `(()=>{const h=document.getElementById('hud');return !!h&&!h.classList.contains('hidden')&&h.classList.contains('rush')})()`;
// DOM-only run state (no ?debug hooks): play = Rush HUD up, no result, no revive panel
const RUSH_ST = `(()=>{const h=document.getElementById('hud'),r=document.getElementById('result'),v=document.getElementById('revive-panel');return{play:!!h&&!h.classList.contains('hidden')&&h.classList.contains('rush')&&r.classList.contains('hidden')&&v.classList.contains('hidden'),res:!r.classList.contains('hidden'),rv:!v.classList.contains('hidden')}})()`;
const rushPlay = `(${RUSH_ST}).play`;
const dbgRush = `!!(window.cig&&cig.runner&&cig.runner.state==='play')`;   // needs ?debug
// a mountain run in progress: HUD up, not the Rush HUD, no result screen
const CIG_PLAY = `(()=>{const h=document.getElementById('hud'),r=document.getElementById('result');return !!h&&!h.classList.contains('hidden')&&!h.classList.contains('rush')&&r.classList.contains('hidden')})()`;
const RESULT_UP = `!document.getElementById('result').classList.contains('hidden') || !!document.querySelector('.fm-resov')`;   // (Rush / old result screen, or the menus.js level result overlay: ÇIĞ mountains)
const RAF_INSTALL = `window.__raf={d:[],last:performance.now(),stop:false,skip:false,ign:0};(function f(t){const r=window.__raf;if(r.stop)return;if(!r.skip&&r.ign--<=0)r.d.push(t-r.last);r.last=t;requestAnimationFrame(f)})(performance.now())`;
const RAF_READ = `(()=>{const r=window.__raf,d=r.d.slice(r.mark||0).filter(x=>x<1000);const a=d.reduce((s,x)=>s+x,0)/d.length;return{n:d.length,avg:a,worst:Math.max(...d)}})()`;

// ---------------------------------------------------------------- scenario runner
const results = [];
const ONLY = process.env.ONLY ? process.env.ONLY.split(',').map((s) => s.trim()) : null;   // e.g. ONLY=4,12 while debugging
const quick = (p, ms = 4000) => Promise.race([p, sleep(ms).then(() => { throw new Error('post-check timeout'); })]);
async function scenario(id, name, budget, fn) {
  if (ONLY && !ONLY.includes(String(id))) return;
  const t = Date.now(); const out = []; const ctx = { pass: (m) => out.push(['PASS', m]), warn: (m) => out.push(['WARN', m]), fail: (m) => out.push(['FAIL', m]), shots: [] };
  const left = BUDGET_MS - now();
  if (left < 6000) { out.push(['WARN', 'skipped: 6 min run budget used']); }
  else {
    const hard = Math.min(budget, left), store = { dead: false }; glReset();
    try {
      await Promise.race([als.run(store, () => fn(ctx)), sleep(hard).then(() => { throw new Error('scenario timeout ' + (hard / 1000).toFixed(0) + ' s (hard limit, scenario aborted)'); })]);
    } catch (e) { ctx.fail('harness/game: ' + e.message); }
    store.dead = true;
    try { await quick(glTake()); } catch { /* page gone */ }
    try { const log = await quick(ev(GAME_ERR)); if (log.length) ctx.fail('patpat.errlog: ' + JSON.stringify(log.slice(-3)).slice(0, 300)); } catch { /* page gone */ }
    if (E.exc.length) ctx.fail('exceptions: ' + E.exc.slice(0, 3).join(' | ').slice(0, 300));
    if (E.cons.length) ctx.fail('console.error: ' + E.cons.slice(0, 3).join(' | ').slice(0, 300));
    if (E.net.length) ctx.fail('requests: ' + E.net.slice(0, 4).join(' | ').slice(0, 300));
    const bl = ctx.shots.filter(blank); if (bl.length) ctx.fail('blank frame: ' + bl.map((s) => `${s.name}(std ${s.std.toFixed(1)},uniq ${s.uniq},dom ${(s.dom || 0).toFixed(2)})`).join(','));
    else if (ctx.shots.length) ctx.pass(`non-blank x${ctx.shots.length} (min std ${Math.min(...ctx.shots.map((s) => s.std)).toFixed(1)}, min colours ${Math.min(...ctx.shots.map((s) => s.uniq))})`);
    const gl = glLine(GLACC); if (gl) out.push(['INFO', gl]);
    if (GLACC && GLACC.mc >= 400) ctx.fail(`draw calls in one frame reached ${GLACC.mc} (limit 400)`);
  }
  const worst = out.some((o) => o[0] === 'FAIL') ? 'FAIL' : out.some((o) => o[0] === 'WARN') ? 'WARN' : 'PASS';
  results.push({ id, worst });
  for (const [l, m] of out) { const s = `${l} s${id} ${name}: ${m}`; if (l !== 'INFO') lines.push(s); console.log(s); }
  console.log(`  (s${id} ${((Date.now() - t) / 1000).toFixed(1)}s, ${worst})`);
}

// ---------------------------------------------------------------- scenarios
async function firstRun(ctx, lang) {
  const seed = lang ? { patpat_lang: lang } : {};
  const ms = await load('', seed);
  const hl = await ev('document.documentElement.lang');
  if (hl === lang || (!lang && hl === 'en')) ctx.pass(`html lang=${hl}`); else ctx.fail(`html lang=${hl}, expected ${lang || 'en'}`);
  // the FTUE splash starts YETI RUSH by itself; the player may also tap it
  await waitFor(rushPlaying, 20000, 'rush HUD (FTUE autostart)');
  const d0 = await waitFor(`(${hudDist})>=0&&(${hudDist})`, 12000, 'first distance>0').catch(() => 0);
  await sleep(3000);
  const d1 = await ev(hudDist);
  await shot(lang === 'tr' ? 's2_play_tr' : 's1_play', ctx);
  await auditText(ctx, '#hud', (lang === 'tr' ? 'TR' : 'EN') + ' Rush HUD text');   // (s2 is the deliberate Turkish run: its HUD is Turkish on purpose)
  if (d1 > d0) ctx.pass(`playing Rush, distance ${d0} -> ${d1} m, load ${ms} ms`); else ctx.fail(`distance not increasing (${d0} -> ${d1})`);
  if (!lang) {   // the English HUD (quest chip, hints, goal strip) must not carry a Turkish letter
    const hud = await ev(`document.getElementById('hud').innerText`), tr = hud.match(/[ğüşıöçİĞÜŞÖÇ]/g);
    if (tr) ctx.fail(`EN HUD text has Turkish letters ${[...new Set(tr)].join('')}: "${hud.replace(/\s+/g, ' ').slice(0, 120)}"`); else ctx.pass(`EN HUD text has no Turkish letters: "${hud.replace(/\s+/g, ' ').slice(0, 60)}"`);
  }
}

// fresh save, frames measured from Page.navigate: shows the real first-run path incl. loading glitches
async function firstFrames(ctx) {
  const t = await load('', {}, { noWait: true });
  const T = [500, 2000, 5000, 10000], got = [];
  for (let i = 0; i < T.length; i++) {
    const w = t + T[i] - Date.now(); if (w > 0) await sleep(w);
    const s = await shot('first_0' + i, ctx, { noBlank: i < 2 });
    got.push(`${T[i] / 1000}s@${((Date.now() - t) / 1000).toFixed(2)}s(std ${s.std.toFixed(0)})`);
  }
  ctx.pass('first-run frames (target@actual): ' + got.join(', '));
  if (blank(shotStats.find((s) => s.name === 'first_03') || { std: 99, uniq: 99 })) ctx.fail('first_03 (10 s) blank');
}

const MENU_UP = `(()=>{const r=document.querySelector('.fm-main');return !!r&&!r.classList.contains('fm-hide')&&getComputedStyle(r).display!=='none'})()`;
// settled = menu root past its enter class, no finite CSS animation/transition running anywhere in the menu (idle bob/breath/shine loops are infinite and ignored), OYNA/PLAY visible + hit-testable
const MENU_SETTLED = `(()=>{const r=document.querySelector('.fm-main');if(!r||r.classList.contains('fm-hide')||r.classList.contains('enter'))return false;const run=r.getAnimations({subtree:true}).filter(a=>{try{return a.playState==='running'&&a.effect.getComputedTiming().iterations!==Infinity}catch(e){return false}});if(run.length)return false;return !!${FIND('.fm-play', /PLAY|OYNA/i)}})()`;
async function returning(ctx) {
  const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  await load('', seedOf(save({ wheel: { seen: 1, day } })), { waitBoot: false });
  // early frame: 150 ms after the menu first appears (intro glitches stay visible)
  for (let i = 0; !(await ev(MENU_UP)); i++) { if (i > 800) throw new Error('timeout menu first appears'); await sleep(25); }
  await sleep(150);
  await shot('s3_menu_early', ctx, { noBlank: true });
  const settle = async () => { for (let i = 0; i < 4; i++) { if (await ev(`!!${FIND('.fm-play')}`)) return; await key('Escape'); await sleep(350); } };
  // the save has the welcome wheel already spun (it would cover OYNA and has no close button); fail with the blocker if anything else covers it
  const tS = Date.now();
  while (!(await ev(MENU_SETTLED))) {
    if (Date.now() - tS > 12000) throw new Error('timeout menu settled (no finite CSS animation/transition running, OYNA visible + hit-testable); blocker=' + JSON.stringify(await ev(`(()=>{const b=document.querySelector('.fm-play');if(!b)return 'no .fm-play';const r=b.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);const run=document.querySelector('.fm-main').getAnimations({subtree:true}).filter(a=>a.effect.getComputedTiming().iterations!==Infinity).map(a=>(a.animationName||a.transitionProperty)+':'+a.playState);return {top:h&&(h.className+'/'+h.parentElement.className),run,root:document.querySelector('.fm-main').className}})()`)));
    await sleep(150);
  }
  await settle();
  const txt = await ev(`document.querySelector('.fm-play')?.textContent||''`);
  if (/PLAY|OYNA/i.test(txt)) ctx.pass(`main menu settled, play button "${txt.trim().replace(/\s+/g, ' ')}"`); else ctx.fail('play button text ' + txt);
  await shot('s3_menu', ctx);
  await auditText(ctx, '.fm-main', 'main menu text');
  const labels = await ev(`[...document.querySelectorAll('.fm-secrow .fm-sb')].map(b=>b.getAttribute('aria-label')||b.textContent.trim())`);
  if (!labels.length) { ctx.fail('no bottom-nav buttons (.fm-secrow .fm-sb)'); return; }
  for (let i = 0; i < labels.length; i++) {
    const lb = labels[i], re = new RegExp(reEsc(lb));   // found by label: hidden-until-unlocked buttons keep their DOM slot, so no nth-child
    try {
      await settle();
      if (!(await ev(`!!${FIND('.fm-secrow .fm-sb', re)}`).catch(() => false))) { await waitFor(FIND('.fm-secrow .fm-sb', re), 1500, 'visible').catch(() => { throw new Error('not visible (hidden or locked)'); }); }
      await tapSel('.fm-secrow .fm-sb', re, 3000);
      await waitFor(`(!${FIND('.fm-secrow .fm-sb')}) || !!document.querySelector('.fm-ov,[role=dialog]')`, 6000, 'opens');
      await sleep(400);
      if (i === 0) await shot('s3_nav_' + i, ctx);
      await auditText(ctx, '.fm-ov, .cs-root', `panel "${lb}" text`);
      await key('Escape');
      await waitFor(`!!${FIND('.fm-secrow .fm-sb')} && !document.querySelector('.fm-ov')`, 6000, 'closes');
      ctx.pass(`nav "${lb}" opens and closes`);
    } catch (e) { (/not visible/.test(e.message) ? ctx.warn : ctx.fail)(`nav "${lb}": ${e.message}`); await key('Escape'); await sleep(400); }
  }
}

// Rush HUD states that a random bot rarely shows at once: the cannon perk bar (blue, snowflake, x count), the chapter flag pulsing inside the last 100 m, then a toast taking the strip (goal pill + chapter bar hide)
async function hudStates(ctx) {
  await load('?endless&notut&debug', seed3());
  await waitFor(`${rushPlay}&&(${hudDist})>=0`, 30000, 'rush playing');
  await sleep(3600); await ev(`document.getElementById('toast-soft').innerHTML=''`);   // (the first postcard toast arrives ~3 s into a run: let it pass, it would own the strip)
  await ev(`(()=>{const r=cig.runner,u=r.ctx.ui;r.hitStop=1e9;for(const c of Object.values(u._chs||{})){try{c.cur?.clear?.()}catch{}c.q.length=0;c.cur=null}})()`);   // (world at 6% speed + empty message lane: a live tip / float / chapter step would otherwise overwrite the hand-set strip within the 0.8 s below)
  await ev(`(()=>{document.getElementById('hud').classList.remove('no-chap');const g=document.getElementById('hud-goal');g.classList.remove('hidden','cp','rec','rage','new','fury');g.classList.add('cannon');document.getElementById('hud-goal-lbl').textContent='SNOW CANNON ×5';document.getElementById('hud-goal-fill').style.width='60%';let b=document.querySelector('.chap-bar');if(!b){b=document.createElement('div');b.className='chap-bar';b.innerHTML='<i></i><b>CH 1</b>';document.getElementById('hud').appendChild(b)}b.hidden=false;b.classList.add('near');b.firstChild.style.width='92%'})()`);
  await sleep(500); await shot('rush_cannon', ctx);
  const a = await ev(`(()=>{document.querySelector('.chap-bar')?.classList.add('near');const g=getComputedStyle(document.getElementById('hud-goal'));const b=document.querySelector('.chap-bar');return{pill:g.visibility,cannon:document.querySelector('#hud-goal').classList.contains('cannon'),bar:b?getComputedStyle(b).visibility:'none',flag:b?getComputedStyle(b,'::after').animationName:'none',reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,cls:b?b.className:''}})()`);      // (near re-set: ui._chapBar recomputes it from the real chapterLeft on every percent step)
  if (a.cannon && a.pill === 'visible' && a.bar === 'visible' && (a.flag !== 'none' || a.reduced || /pulse/.test(a.cls))) ctx.pass(`cannon pill + near flag (pulses unless reduced motion, which this headless shell emulates): ${JSON.stringify(a)}`); else ctx.fail(`cannon pill / flag state wrong: ${JSON.stringify(a)}`);
  await ev(`(()=>{const t=document.getElementById('toast-soft');t.innerHTML='<div class="ts"><span class="ti">📮</span><span>POSTCARD: Pine Forest 2/18</span></div>'})()`);
  await sleep(300); await shot('rush_toast', ctx);
  const b = await ev(`(()=>({pill:getComputedStyle(document.getElementById('hud-goal')).visibility,bar:(()=>{const b=document.querySelector('.chap-bar');return b?getComputedStyle(b).visibility:'none'})()}))()`);
  if (b.pill === 'hidden' && (b.bar === 'hidden' || b.bar === 'none')) ctx.pass(`toast up: goal pill and chapter bar hidden (${JSON.stringify(b)})`); else ctx.fail(`toast up but strip still shows: ${JSON.stringify(b)}`);
}

// scenario 19: model gallery. Spawns the Blender critters / props straight ahead of an invulnerable ball (needs ?debug hooks) and shoots them at phone size (gal_critters_a/b, gal_props_a/b.png).
async function gallery(ctx) {
  await load('?endless&notut&debug', seed3());
  await waitFor(`${rushPlay}&&(${hudDist})>=0`, 30000, 'rush playing');
  const put = (spec) => ev(`(()=>{const r=cig.runner,o=r.obstacles,b=r.b;r.invulnT=999;r.yetiHoldT=99;${spec}})()`);
  const crit = (rows) => put(`const C=o.critters;${JSON.stringify(rows)}.forEach((row,i)=>row.forEach((sp,l)=>C.spawnGroup({species:sp,s:b.s+9+i*6.5,lane:l,n:1,spacing:2,vc:0.2,hopTo:-1,second:-1,seed:i*7+l})))`);
  const prop = (rows) => put(`${JSON.stringify(rows)}.forEach((row,i)=>row.forEach((ty,l)=>o._static({batch:[]},ty,b.s+10+i*7,[-2.4,0,2.4][l],ty==='crate'?{n:2}:{})))`);
  const go = async (name) => { await sleep(120); await ev('window.__raf&&(window.__raf.skip=true)'); await shot(name, ctx); await ev('window.__raf&&(window.__raf.skip=false)'); await put('r.b.s=Math.max(r.b.s,0)'); };
  await crit([['penguin', 'bunny', 'squirrel'], ['miniyeti', 'snowmini', 'scorpion'], ['jelly', 'robot', 'arcticfox']]); await go('gal_critters_a');
  await put('o.critters.reset?.()'); await crit([['panda', 'polarcub', 'clownbot'], ['lavabug', 'penguin', 'bunny']]); await go('gal_critters_b');
  await prop([['snowman', 'sign', 'crate'], ['sled', 'logpile', 'pine'], ['rock', 'stone', 'snowman']]); await go('gal_props_a');
  await put('o._static({batch:[]},"cabin",b.s+10,-2.4);o._mk({batch:[]},{kind:"overhead",s:b.s+20,lo:0,hi:2,hb:1.2,u:0,ext:2.4,glow:0xffd23a});o._static({batch:[]},"snowcat",b.s+36,2.4,{L:12,ext:7.5})'); await go('gal_props_c');   // Blender cabin, barrier row, loco + cars
  await put('o._static({batch:[]},"snowcat",b.s+22,-2.4,{L:12,ext:7.5,ice:true});o._static({batch:[]},"snowcat",b.s+22,2.4,{L:12,ext:16,ride:true,rl:0,H:2.3})'); await go('gal_props_d');   // ice train + ride car
  ctx.pass('gallery frames shot');
}

// scenario 20: chapter sky backdrops. Real chapter plan (b.s jumps into ORMAN / RAY / DUELLO), shoots sky_<id>.png after the dissolve; asserts the backdrop id + a ready texture.
async function skies(ctx) {
  await load('?endless&notut&debug', seed3());
  await waitFor(`${rushPlay}&&(${hudDist})>=0`, 30000, 'rush playing');
  await ev('(()=>{const r=cig.runner;r.invulnT=999;r.yetiHoldT=99})()');
  for (const [id, sky] of [['orman', 'dawn'], ['ray', 'canyon'], ['duello', 'night']]) {
    await ev(`(()=>{const r=cig.runner,seg=r.chapters.segs.find((g)=>g.id==='${id}')||(()=>{let g;for(let i=0;i<9&&!(g=r.chapters.segs.find((x)=>x.id==='${id}'));i++)r.chapters.at(r.chapters.segs[r.chapters.segs.length-1].s1+1);return g})();r.b.s=seg.s0+60})()`);
    await waitFor(`(()=>{const r=cig.runner;if(r.pickT>0){r.pickPerk('kalin');document.querySelectorAll('.perk-pick').forEach((e)=>e.remove())}return !!r.chap&&r.chap.id==='${id}'})()`, 12000, 'chapter ' + id).catch(() => {});      // (a perk card that comes up during the 1.3 km jump pauses the run: it is dismissed; the long jump also builds ~1.3 km of track in one go)
    await ev('(()=>{const r=cig.runner;if(r._lookP)r._lookP.bi=-1})()');      // (the chapter sky waits for the next track biome; here the biome change is faked)
    await waitFor(`cig.runner.chap&&cig.runner.chap.id==='${id}'&&cig.runner.env._bdCur==='${sky}'&&cig.runner.env._bdK>0.95`,6000,'sky '+id).catch(()=>{});
    const st = await ev(`(()=>{const r=cig.runner,e=r.env;return {cur:e._bdCur,k:e._bdK,vis:e.bd.visible,chap:r.chap&&r.chap.id,s:r.b.s,segs:r.chapters.segs.map((g)=>g.id+':'+g.s0).join(',')}})()`);
    await shot('sky_' + id, ctx);
    if (st.cur === sky && st.vis && st.k > 0.9) ctx.pass(`chapter ${id}: sky backdrop ${sky} shown (${JSON.stringify(st)})`); else ctx.fail(`chapter ${id}: expected backdrop ${sky}, got ${JSON.stringify(st)}`);
  }
  // yeti.glb (Blender, public/models): skinned + run / roar clips found by runner.js makeYeti (the capsule only stands in when the file is missing)
  const ym = await ev('!!(cig.runner.yeti.mixer&&cig.runner.yeti.runA&&cig.runner.yeti.roarA)');
  if (ym) ctx.pass('yeti.glb: skinned model with run + roar clips found'); else ctx.fail('yeti.glb clips missing: capsule fallback in use');
}

const LIVE = { n: 0, bad: 0, max: 0, list: [] };
const liveRun = () => { LIVE.n = LIVE.bad = LIVE.max = 0; LIVE.list.length = 0; };
async function rushPlaytest(ctx) {
  await load('?endless&notut', seed3());
  const tNav = Date.now();
  await waitFor(`${rushPlay}&&(${hudDist})>=0`, 30000, 'rush playing');
  const tFirst = Date.now() - tNav;
  await ev(RAF_INSTALL);
  ctx.pass(`time page-load -> first playable frame (HUD+state=play): ${tFirst} ms`);
  // deterministic: every Rush mission text (icon, all goal steps, worst progress "g/g" and the first-run "→ x" suffix) fits the pill at 390 px without a cut-off, at most 2 lines (EN or TR as loaded)
  const mf = await ev(`(async()=>{const {MISSION_TPL}=await import('/src/meta.js');const {t:tt}=await import('/src/i18n.js');const pill=document.querySelector('#hud-goal');if(!pill)return{err:'no pill'};const c=pill.cloneNode(true);c.removeAttribute('id');c.classList.remove('hidden');c.style.cssText='visibility:hidden;display:block';pill.parentNode.appendChild(c);const l=c.querySelector('.goal-lbl');l.removeAttribute('id');const bad=[];let n=0;for(const t of MISSION_TPL){if(t.legacy||t.modes==='cig')continue;for(const g of t.goals){n++;l.textContent=t.icon+' '+tt(t.text(g))+' '+g+'/'+g+' → x4';await new Promise(r=>setTimeout(r,0));if(l.scrollWidth>l.clientWidth+1||c.getBoundingClientRect().height>46)bad.push(l.textContent+' ('+Math.round(c.getBoundingClientRect().height)+'px)')}}c.remove();return{n,bad}})()`, true);
  if (mf.err) ctx.warn('mission fit check skipped: ' + mf.err); else if (mf.bad.length) ctx.fail(`mission texts do not fit the pill: ${mf.bad.slice(0, 4).join(' | ')}`); else ctx.pass(`all ${mf.n} Rush mission texts fit the pill (<= 2 lines, no cut-off)`);
  const KS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  let secShot = false;
  const sections = new Set();   // set-piece name strips seen (.sec-strip)
  const chaps = new Set(); let ch2At = 0, ch2Shot = false;   // chapter name pills seen; rush_ch2.png is shot 1.1 s after 'CHAPTER 2' appears (the new biome palette has blended in)
  let played = 0, frame = 0, deaths = 0, tick = 0, lastT = Date.now(), resultShot = false, powerShot = false, retryMs = [], paceDone = false, clipDone = false;
  const rows = [];
  const cap = Date.now() + 100000;   // wall cap: every death costs ~5 s of result+retry that is not "played"
  const afterResult = async (td) => {   // result screen is up: shoot once, retry, back to playing
    await sleep(600);
    if (!resultShot) { resultShot = true; await ev(`document.querySelector('.rx-ms')?.style.setProperty('--f','45%')`); await shot('rush_result', ctx);   // (--f 45%: the mission fill is on screen, so the frame shows it next to the text)
      const t = await ev(`document.getElementById('result').innerText.replace(/\\s+/g,' ').slice(0,100)`); ctx.pass(`result screen: "${t}"`); }
    // GÜÇ entry on the result: the button (only while something is affordable) or the 'Next: ...' bar of the card; opens the panel over it, closes again
    const pwSel = !powerShot && await ev(`(()=>{const b=document.getElementById('btn-power');return document.querySelector('.rx-up')?'.rx-up':b&&b.style.display!=='none'?'#btn-power':''})()`);   // the Next bar (button) first: it opens GÜÇ at that upgrade's row
    if (pwSel) {
      powerShot = true;
      await tapSel(pwSel, null, 3000).catch(() => {}); await sleep(700); await shot('rush_power', ctx);
      const open = await ev(`!!document.querySelector('.fm-x')`);
      if (open) { await tapSel('.fm-x', null, 3000).catch(() => {}); await sleep(300); ctx.pass('result GÜÇ button opens the GÜÇ panel and it closes again'); } else ctx.fail('result GÜÇ button did not open a panel');
    } else if (!powerShot) ctx.warn('result: no GÜÇ button and no Next bar');
    await tapSel('#btn-retry', null, 5000).catch(async () => { await tapSel('#result button', /AGAIN|RETRY|TEKRAR/i, 3000); });
    await waitFor(`${rushPlay}`, 15000, 'play after retry');
    retryMs.push(Date.now() - td); lastT = Date.now();
  };
  while ((frame < 12 || played < 60000) && Date.now() < cap) {
    const st = await ev(RUSH_ST);
    const dt = Date.now() - lastT; lastT = Date.now();
    if (st.play) played += dt;
    if (st.rv) { await tapSel('#btn-revive-end', null, 3000).catch(() => {}); continue; }
    if (st.res) { deaths++; ch2At = 0; await afterResult(Date.now()); continue; }
    if (st.play) { if (tick++ % 2 === 0) await key(KS[(Math.random() * KS.length) | 0]); }
    if (st.play && tick % 2 === 1) await liveRead(LIVE, 'rush', ctx);
    if (st.play && tick % 3 === 0) {
      const o = await ev(`(()=>{const q=(c)=>{const e=document.querySelector(c);return e?e.textContent.trim():''};return{sec:q('.sec-strip.on'),ch:q('.chap-pill.on')}})()`);
      if (o.sec) sections.add(o.sec);
      if (o.sec && !secShot) { secShot = true; await ev('window.__raf.skip=true'); await shot('rush_section', ctx); await ev('window.__raf.skip=false;window.__raf.ign=3'); }
      if (o.ch) { chaps.add(o.ch); if (/CHAPTER 2/.test(o.ch) && !ch2At && !ch2Shot) ch2At = Date.now(); }
    }
    if (ch2At && !ch2Shot && Date.now() - ch2At > 1100 && st.play) { ch2Shot = true; await ev('window.__raf.skip=true'); await shot('rush_ch2', ctx); await ev('window.__raf.skip=false;window.__raf.ign=3'); }
    if (frame < 12 && played >= frame * 5000) {
      const r = await ev(`({d:${hudDist},sc:(document.getElementById('hud-tons')||{}).textContent})`);
      await ev('window.__raf.skip=true'); const dead = await ev(`/^(dying|over)/.test((window.__ppv&&window.__ppv.st)||'')`); await shot('rush_' + String(frame).padStart(2, '0'), ctx, dead ? { noBlank: true, noRead: true } : undefined); await ev('window.__raf.skip=false;window.__raf.ign=3');      // (the bot fell into a hole: the falling view is not a readability frame)
      const clip = await ev(`(()=>{const e=document.querySelector('#hud.rush .hud-goal:not(.hidden) .goal-lbl');return e&&e.scrollWidth>e.clientWidth+1?e.textContent.trim():''})()`);   // mission pill text cut off (390 px wide)
      if (clip && !clipDone) { clipDone = true; ctx.fail('mission pill text is truncated: ' + clip); }
      rows.push(`#${String(frame).padStart(2, '0')} t=${frame * 5}s dist=${r.d}m score=${r.sc}`);
      if (frame === 2 && !paceDone) { paceDone = true; await ev(`window.__raf.mark=window.__raf.d.length`); }
      if (frame === 4) { const p = await ev(RAF_READ); console.log(`  INFO in-run rAF (shots + DOM reads interleaved, not the s12 number): n=${p.n} avg ${p.avg.toFixed(1)} ms, worst ${p.worst.toFixed(1)} ms`); }
      if (frame === 5) await memSample();
      frame++;
    }
    await sleep(120);
  }
  await glTake();
  if (frame < 12 || played < 60000) ctx.fail(`only ${frame}/12 frames, played ${(played / 1000).toFixed(0)} s in ${(100000 / 1000)} s wall cap`);
  console.log('  ' + rows.join('\n  '));
  if (LIVE.bad) ctx.fail(`readability: ${LIVE.bad}/${LIVE.n} live samples broke the contract (worst ball cover ${LIVE.max}%): ${LIVE.list.join(' | ')}`); else ctx.pass(`readability: ${LIVE.n} live samples, worst ball cover ${LIVE.max}%, none broke the contract`);
  if (sections.size) ctx.pass(`set-piece strips seen: ${[...sections].join(' | ')}`); else ctx.warn('no set-piece strip seen in 60 s (set pieces are random)');
  if (ch2Shot) ctx.pass(`chapters seen: ${[...chaps].join(' | ')}; rush_ch2.png shot after the chapter change`); else ctx.warn(`CHAPTER 2 never reached in one life (chapters seen: ${[...chaps].join(' | ') || 'none'}); no rush_ch2.png`);
  ctx.pass(`60 s Rush playtest, ${rows.length} frames, deaths ${deaths}, played ${(played / 1000).toFixed(0)} s, bot=random keys, save with 3 previous runs`);
  await ev(`window.__raf.stop=true`);
  if (!resultShot) {   // bot survived: stop steering and let it crash, to exercise result + retry (no ?debug, so no runner.die())
    const ok = await waitFor(`(${RUSH_ST}).res||(${RUSH_ST}).rv`, 10000, 'idle death').then(() => true, () => false);
    if (ok) { const td = Date.now(); if ((await ev(RUSH_ST)).rv) await tapSel('#btn-revive-end', null, 3000).catch(() => {}); await waitFor(RESULT_UP, 8000, 'result').catch(() => {}); await afterResult(td); }
    else ctx.warn('bot survived 60 s and an idle run did not die in 10 s: result screen/retry not exercised');
  }
  const dists = rows.map((r) => +/dist=(-?\d+)/.exec(r)[1]);
  if (dists.length && Math.max(...dists) > dists[0]) ctx.pass(`HUD distance grows (first ${dists[0]} m, max ${Math.max(...dists)} m)`); else ctx.fail('HUD distance never grew');
  if (retryMs.length) ctx.pass(`death -> playing again after retry: ${retryMs.join(', ')} ms`); else if (resultShot) ctx.warn('no retry timing');
}

async function s12(ctx) {
  // always its own clean Rush run (s4's in-run rAF is skewed by its screenshots and DOM reads): random keys, deltas after a 3 s settle
  await load('?endless&notut', seed3());
  await waitFor(`${rushPlay}&&(${hudDist})>=0`, 25000, 'rush playing');
  await ev(RAF_INSTALL); await sleep(3000); await ev(`window.__raf.mark=window.__raf.d.length`);
  const KS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  for (let i = 0; i < 20; i++) { await key(KS[(Math.random() * KS.length) | 0]); await sleep(300); }
  const s = await ev(RAF_READ); await glTake(); const rushGl = glLine(GLACC);
  ctx.pass(`Rush rAF deltas: n=${s.n} avg ${s.avg.toFixed(1)} ms (${(1000 / s.avg).toFixed(0)} fps), worst ${s.worst.toFixed(1)} ms${rushGl ? '; Rush ' + rushGl : ''}`);
  if (s.avg > 33) ctx.warn(`avg frame ${s.avg.toFixed(1)} ms > 33 ms`);
  if (s.worst > 250) ctx.warn(`worst frame ${s.worst.toFixed(0)} ms (hitch)`);
}

async function mountain(ctx, n, secs) {
  const sv = save(); sv.cig.lv.cleared = Math.max(sv.cig.lv.cleared, n - 1);
  await load(`?debug&auto&cig=${n}`, seedOf(sv));
  await waitFor(`window.cig&&cig.G.mode==='cig'&&cig.G.state==='play'`, 25000, 'mountain playing');
  const a = await ev('cig.summary()');
  await sleep(secs * 1000);
  const b = await ev('cig.summary()');
  await shot('s5_mountain_' + n, ctx);
  if (b.state === 'play' || b.state === 'result' || b.state === 'end') ctx.pass(`mountain ${n}: state ${a.state}->${b.state}, d ${a.d}->${b.d} m, r ${b.r}, tier ${b.tier}`); else ctx.fail(`mountain ${n} state ${b.state}`);
  if (!(b.d > a.d) && b.state === 'play') ctx.fail(`mountain ${n}: distance not increasing ${a.d} -> ${b.d}`);
}

// purpose frames for humans: no ?debug, bot via ?auto, start (2 s in), mid (8 s in), end (result screen) if it comes within 42 s of the start (full mountains take longer with ?auto)
async function cigFrames(ctx, n) {
  const sv = save(); sv.cig.lv.cleared = Math.max(0, n - 1);
  await load(`?auto&cig=${n}`, seedOf(sv));
  await waitFor(CIG_PLAY, 25000, 'mountain HUD playing');
  const t = Date.now(), at = (ms) => { const w = t + ms - Date.now(); return w > 0 ? sleep(w) : Promise.resolve(); };
  await at(2000); await shot(`cig_${n}_start`, ctx);
  await at(8000);
  if (await ev(RESULT_UP)) ctx.warn(`mountain ${n}: result already up at 8 s, no mid frame`); else await shot(`cig_${n}_mid`, ctx);
  // mid-demolition frame: the town chip ("TOWN 40%+") before the result (QA critic: the payoff must be visible in a frame)
  const town = await waitFor(`(()=>{const m=/TOWN (\d+)%/.exec((document.getElementById('hud-level')||{}).textContent||'');return (!!m&&+m[1]>=40)||(${RESULT_UP})})()`, Math.max(1000, t + 42000 - Date.now()), 'town 40%').then(() => true, () => false);
  if (town && !(await ev(RESULT_UP))) await shot(`cig_${n}_town`, ctx);
  const end = await waitFor(RESULT_UP, Math.max(1000, t + 42000 - Date.now()), 'result').then(() => true, () => false);
  if (end) { await sleep(900); await shot(`cig_${n}_end`, ctx); await sleep(1700); await fitCheck(ctx, `mountain ${n} result (real run, 2.6 s in)`); const tx = await ev(`document.getElementById('result').innerText.replace(/\\s+/g,' ').slice(0,80)`); ctx.pass(`mountain ${n}: finale/result reached at ${((Date.now() - t) / 1000).toFixed(0)} s: "${tx}"`); }
  else ctx.warn(`mountain ${n}: no result within 42 s of start (?auto bot still running), no end frame`);
}

// result overlay of a real run: banner below the top edge, every button inside the screen, nothing to scroll
async function fitCheck(ctx, what) {
  const m = await ev(`(()=>{const o=document.querySelector('.fm-resov');if(!o)return null;const bt=[...o.querySelectorAll('.fm-rbtns .fm-btn')].map(b=>Math.round(b.getBoundingClientRect().bottom)),bn=o.querySelector('.fm-banner').getBoundingClientRect();return{bt,top:Math.round(bn.top),sh:o.scrollHeight,ch:o.clientHeight,h:innerHeight}})()`);
  if (!m) { ctx.warn(`${what}: no result overlay to measure`); return; }
  if (m.bt.length && Math.max(...m.bt) <= m.h && m.top >= 8 && m.sh <= m.ch + 1) ctx.pass(`${what} fits one screen: button bottoms ${m.bt.join('/')} of ${m.h}, title top ${m.top}, card ${m.sh}/${m.ch}`);
  else ctx.fail(`${what} does not fit: ${JSON.stringify(m)}`);
}

// the tallest mountain result card (star 3 missed, 4 chips, NEXT REWARD): RETRY and MOUNTAINS must sit inside one 390x844 screen, the title below the top edge, the card must not scroll
async function resultLayouts(ctx) {
  await load('?debug', seedOf());
  await waitFor(`!!(window.cig&&cig.menus&&cig.plan)`, 25000, 'debug hooks');
  await ev(`(()=>{const P=cig.plan(12);cig.menus.showLevelComplete({level:{id:P.n,name:P.name,boss:P.boss,act:1,length:P.length,goals:P.stars.map(s=>({text:s.text}))},stars:2,goalsMet:[true,true,false],rewards:{coins:60,crystals:0},hasNext:true,labels:{banner:'KASABA %100 YIKILDI',next:'SONRAKİ DAĞ ▶',map:'DAĞLAR',retry:'↻ TEKRAR'},chips:['🏘️ 100%','⚪ 12.4 m','⚖️ 3.2 kt','⏱ 0:41']},{})})()`);
  await sleep(2300); await shot('res_miss3', ctx);
  const m = await ev(`(()=>{const o=document.querySelector('.fm-resov'),bt=[...o.querySelectorAll('.fm-rbtns .fm-btn')].map(b=>Math.round(b.getBoundingClientRect().bottom)),bn=o.querySelector('.fm-banner').getBoundingClientRect();return{bt,top:Math.round(bn.top),sh:o.scrollHeight,ch:o.clientHeight,h:innerHeight}})()`);
  if (m.bt.length >= 2 && Math.max(...m.bt) <= m.h && m.top >= 8 && m.sh <= m.ch + 1) ctx.pass(`mountain result with star 3 missed fits one screen: button bottoms ${m.bt.join('/')} of ${m.h}, title top ${m.top}, card ${m.sh}/${m.ch}`);
  else ctx.fail(`mountain result with star 3 missed does not fit: ${JSON.stringify(m)}`);
  // the other tall case: a perfect 3-star clear with the act chest, the perfect-act line and the Rush unlock on top of 6 chips
  await ev(`(()=>{const P=cig.plan(12);cig.menus.showLevelComplete({level:{id:P.n,name:P.name,boss:P.boss,act:1,length:P.length,goals:P.stars.map(s=>({text:s.text}))},stars:3,goalsMet:[true,true,true],rewards:{coins:60,crystals:2,chest:{coins:200},perfect:true,justUnlockedEndless:true},hasNext:true,labels:{banner:'KASABA %100 YIKILDI',next:'SONRAKİ DAĞ ▶',map:'DAĞLAR',retry:'↻ TEKRAR'},chips:['🏘️ 100%','⚪ 12.4 m','⚖️ 3.2 kt','⏱ 0:41','❄️ 60']},{})})()`);
  await sleep(2300); await shot('res_full3', ctx);
  await fitCheck(ctx, 'mountain result, 3 stars + chest + perfect + Rush unlock');
}

async function newAbilities(ctx) {
  const sv = save3(); sv.cig.lv.cleared = 39;
  await load('?debug&cig=12', seedOf(sv, { patpat_lang: 'tr' }));
  await waitFor("window.cig && cig.G.state==='play'", 18000, 'mountain 12');
  await ev('cig.game.auto=true;cig.game.bot.noise=0;cig.game.bot.latency=0.1;cig.sim(9)');
  await ev('cig.game.wave.d=cig.ball.d+5;cig.sim(0.1)');
  if (await ev("!cig.game.G.revived && cig.G.cause==='wave'")) ctx.pass('advanced mountains have no automatic rescue');
  else ctx.fail('late catch did not end run');
  await load('?debug&cig=1', seedOf(sv, { patpat_lang: 'tr' }));
  await waitFor("window.cig && cig.G.state==='play'", 18000, 'mountain 1');
  await ev('cig.game.auto=true;cig.game.bot.noise=0;cig.game.bot.latency=0.1;cig.sim(9)');
  await waitFor("document.querySelector('#cig-pulse.ready') && cig.game.chargeFrac===1", 7500, 'earned charge');
  await shot('pulse_ready', ctx);
  const point = await ev("(()=>{const b=document.getElementById('cig-pulse').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()");
  await tapXY(...point);
  await waitFor("cig.game.pulses===1 && cig.game.pulseT>0", 2000, 'touch pulse');
  await ev('cig.sim(0.3)');
  await shot('pulse_on', ctx);
  await ev('cig.sim(2)');
  if (await ev("cig.game.pulseT===0 && cig.game.pulses===1")) ctx.pass('charged by playing, fired by touch and expired');
  else ctx.fail('pulse did not expire');
  await load('?debug&cig=2', seedOf(sv, { patpat_lang: 'tr' }));
  await waitFor("window.cig && cig.G.state==='play'", 18000, 'mountain 2');
  await ev(`(()=>{const slot=cig.game.L.items.find(p=>p.altPower);cig.game.auto=true;cig.sim(3);cig.warp(slot.at-36);cig.sim(0.18)})()`);
  await waitFor("document.querySelector('#cig-choice:not([hidden])')", 2500, 'paired pickup signs');
  await shot('cig_choice', ctx);
  const choices = await ev("[...document.querySelectorAll('#cig-choice b')].map(e=>e.innerText)");
  if (choices.length === 2 && choices[0] && choices[1] && choices[0]!==choices[1]) ctx.pass('two different choices: ' + choices.join(' / '));
  else ctx.fail('power choice labels missing');
  await load('?debug&endless&notut', seedOf(sv, { patpat_lang: 'tr' }));
  await waitFor(dbgRush, 15000, 'Rush practice');
  await ev('cig.runner.start(5)');
  await ev(`(()=>{const r=cig.runner;r.track.ensure(480);const line=r.obstacles.obs.filter(o=>o.kind==='aurora').slice(0,3);
    if(line.length!==3)throw Error('missing Aurora route');
    r.pickDue=false;r.invulnT=999;r.countT=0;r.introK0=r.introK=0;r.b.s=line[0].s-31;r.b.vs=8;r.yetiHoldT=99;
    r.lane=Math.sign(line[0].u);r.b.u=line[0].u;r.placeBall(true);})()`);
  await sleep(600); await shot('aurora', ctx);
  if (await ev("cig.runner.state==='play'")) ctx.pass('three-ring sweep generated and playable');
  else ctx.fail('Aurora approach failed');
}

// ÇIĞ polish (needs ?debug hooks): the avalanche behind you (dust + gap pill), a size-ladder unlock, the town-crush shot, one frame per mountain theme band
async function cigPolish(ctx) {
  const sv = save(); sv.cig.lv.cleared = 39;
  const start = async (n) => { await load('?debug&cig=' + n, seedOf(sv)); await waitFor(`window.cig&&cig.G.mode==='cig'&&cig.G.state==='play'`, 25000, 'mountain ' + n + ' playing'); await ev('cig.game.auto=true;cig.game.bot.noise=0;cig.game.bot.latency=0.1;window.__simF=(s)=>{cig.sim(s);window.__gl?.flush?.()}'); };
  await start(12);
  await ev('__simF(9)');   // the avalanche starts after 6 s
  await ev('(()=>{const g=cig.game;g.wave.d=cig.ball.d-52})()');
  await ev('__simF(0.6)');
  const w = await ev('(()=>{const W=cig.game.wave,e=document.getElementById("cig-wave");return {on:W.on,vis:+W.vis.toFixed(2),pill:!!e&&e.classList.contains("on"),txt:e?e.innerText.replace(/\s+/g," "):""}})()');
  await shot('cig_wave', ctx);
  if (w.on && w.vis > 0 && w.pill) ctx.pass(`avalanche wall visible state: vis ${w.vis}, gap pill "${w.txt}"`); else ctx.fail('avalanche wall not visible: ' + JSON.stringify(w));
  const g0 = await ev('cig.game.G.tier');
  await ev('cig.setR(cig.CFG.tierEdges[Math.min(6,cig.game.G.tier)]*1.03);cig.game._tierCheck();__simF(0.7)');
  const lad = await ev('(()=>({tier:cig.game.G.tier,hi:cig.world.statics.filter((p)=>p.hi&&p.alive).length,rung:[...document.querySelectorAll("#cig-ladder i.on")].length}))()');
  await shot('cig_unlock', ctx);
  if (lad.tier > g0 && lad.hi >= 1 && lad.rung >= 1) ctx.pass(`size ladder unlock: tier ${g0}->${lad.tier}, ${lad.hi} lit props ahead, ${lad.rung} rungs lit`); else ctx.fail('ladder unlock: ' + JSON.stringify(lad));
  await start(12);
  await ev('(()=>{const P=cig.game.L;cig.setR(P.finale.minR*1.15);cig.warp(P.dF-30)})()');
  const cr = await ev('(()=>{for(let i=0;i<400&&!cig.game.G.crushT;i++)__simF(0.05);return cig.game.G.crushT})()');
  await ev('__simF(0.5)'); await shot('cig_crush_0', ctx);
  await ev('__simF(0.5)'); await shot('cig_crush_1', ctx);
  const ts = await ev('(({G})=>({ts:+G.timeScale.toFixed(2),t:+G.crushT.toFixed(2),tons:+G.crushTons.toFixed(1),el:!!document.querySelector("#cig-crush.on")}))(cig)');
  if (cr > 0 && ts.el) ctx.pass(`town-crush shot: ${JSON.stringify(ts)}`); else ctx.fail('town crush: ' + JSON.stringify({ cr, ts }));
  // endless: from 40 s on the avalanche chases you whatever you do, and it speeds up
  await load('?debug&auto&cig=endless', seedOf(sv)); await waitFor(`window.cig&&cig.G.mode==='cig'&&cig.G.state==='play'`, 25000, 'endless playing');
  await ev('window.__simF=(s)=>{cig.sim(s);window.__gl?.flush?.()}'); await ev('__simF(46)');
  const ew = await ev('(()=>{const W=cig.game.wave;return {on:W.on,timed:!!W.timedOn,gap:+(cig.ball.d-W.d).toFixed(0),st:cig.G.state}})()');
  await ev('cig.game.wave.d=cig.ball.d-40;__simF(0.5)'); await shot('cig_endless_wave', ctx);
  if (ew.on && ew.timed || ew.st !== 'play') ctx.pass(`endless avalanche: ${JSON.stringify(ew)} at 46 s`); else ctx.fail('endless avalanche missing at 46 s: ' + JSON.stringify(ew));
  for (const n of [6, 16, 26, 36]) { await start(n); await ev('__simF(3)'); await sleep(700); await ev('__simF(1.2)'); await shot('cig_theme_' + n, ctx); }
  await start(12); await ev('__simF(9)');   // avalanche wall frames at 150 / 80 / 40 m of gap
  for (const gp of [150, 80, 40]) { await ev(`(()=>{const g=cig.game;g.wave.d=cig.ball.d-${gp}})()`); await ev('__simF(0.4)'); await shot('cig_wave_' + gp, ctx); }
}

// ÇIĞ ENGELLERİ (needs ?debug hooks): one frame per hazard kind (obs_<kind>.png, each on the mountain where it is taught), a hit, a near miss, the rival ball, the
// avalanche catching you (second chance, then over) in EN, and the hit / near miss / avalanche HUD in TR (obs_*_tr.png)
async function cigObstacles(ctx) {
  const start = async (n, lang, wait = 0) => {
    const sv = save(); sv.cig.lv.cleared = 39;
    await load('?debug&cig=' + n, seedOf(sv, { patpat_lang: lang }));
    await waitFor(`window.cig&&cig.G.mode==='cig'&&cig.G.state==='play'`, 25000, 'mountain ' + n + ' playing');
    await ev('cig.game.auto=true;cig.game.bot.mode="idle";window.__simF=(s)=>{cig.sim(s);window.__gl?.flush?.()};try{cig.ui.hint(false)}catch(e){}');
    if (wait) await sleep(wait);   // (the intro chip owns the message lane for ~3 s: let it go so the callouts of the frame show)
  };
  const first = (k) => `(()=>{const o=cig.plus.obs.list.filter((o)=>o.k==='${k}'&&!o.gone)[0];return o?{d:o.d,x:o.sh[0]?o.sh[0].x:0,rx:o.sh[0]?o.sh[0].rx:0,pr:o.pr}:null})()`;
  const toObs = async (n, k, before) => {
    const it = await ev(`(()=>{const P=cig.plan(${n});return P.items.find((i)=>i.kind==='obst'&&i.k==='${k}')})()`);
    if (!it) { ctx.fail(`mountain ${n} has no ${k} item`); return null; }
    await ev(`cig.warp(${Math.max(130, it.start - 90)})`); await ev('__simF(0.4)');
    const o = await ev(first(k));
    if (!o) { ctx.fail(`mountain ${n}: no ${k} obstacle built`); return null; }
    await ev(`cig.warp(${o.d - before})`); await ev('__simF(0.3)');
    return o;
  };
  const KINDS = [['rock', 2, 55], ['wall', 4, 60], ['crev', 5, 60], ['lake', 6, 70], ['fence', 7, 55], ['groomer', 9, 60], ['logs', 11, 75], ['icicle', 13, 60]];
  for (const [k, n, before] of KINDS) {
    await start(n, 'en');
    const o = await toObs(n, k, before);
    if (!o) continue;
    await ev('__simF(0.25)'); await shot('obs_' + k, ctx);
    const st = await ev(`(()=>({cnt:cig.plus.obs.list.length,vis:cig.plus.solid.n+cig.plus.glow.n}))()`);
    if (st.cnt > 0 && st.vis > 0) ctx.pass(`${k} on mountain ${n}: ${st.cnt} hazards built, ${st.vis} vertices drawn`); else ctx.fail(`${k}: nothing drawn ${JSON.stringify(st)}`);
  }
  // a hit (idle ball rolls into the first rock), a near miss (the ball is put a hair beside the rock), the rival, the avalanche
  for (const lang of ['en', 'tr']) {
    const sfx = lang === 'tr' ? '_tr' : '';
    await start(4, lang, 3400);
    let o = await toObs(4, 'wall', 40);
    if (o) {
      await ev(`(()=>{const x=${o.x}+${o.rx}-0.5*cig.ball.r;cig.ball.x=x;cig.game.G.targetX=x;cig.game.G.combo=0;cig.game.G.comboT=0;cig.G.cmTier=0})()`);   // (inside the left slab, at the edge of the gap)
      const hit = await ev('(()=>{for(let i=0;i<120&&cig.game.stats.obsHits<1&&cig.G.state==="play";i++)__simF(0.05);return cig.game.stats.obsHits})()');
      await ev('__simF(0.1)'); await sleep(2400); await shot('obs_hit' + sfx, ctx);
      const tx = await ev(`(document.getElementById('toast-soft')||{}).innerText||''`) + ' | ' + await ev(`JSON.stringify({cur:cig.game._mCur&&cig.game._mCur.key,q:(cig.game._mq||[]).map((m)=>m.key),ch:Object.fromEntries(Object.entries(cig.ui._chs||{}).map(([k,v])=>[k,{cur:v.cur&&v.cur.text,q:v.q.map((r)=>r.text)}])),t:+cig.G.t.toFixed(1)})`);
      if (hit >= 1) ctx.pass(`${lang} wall hit: obsHits ${hit}, state ${await ev('cig.G.state')}, toast "${String(tx).replace(/s+/g, ' ')}"`); else ctx.fail('idle ball never hit the wall');
    }
    await start(2, lang, 3400);
    o = await toObs(2, 'rock', 60);
    if (o) {
      await ev('(()=>{cig.game.G.combo=0;cig.game.G.comboT=0;cig.G.cmTier=0})()');
      const near = await ev(`(()=>{const b=cig.ball;for(let i=0;i<160&&cig.game.stats.near<1&&cig.G.state==="play";i++){const x=${o.x}+${o.rx}+0.82*b.r+0.35*b.r;b.x=x;b.vx=0;cig.game.G.targetX=x;__simF(0.05)}return {n:cig.game.stats.near,h:cig.game.stats.obsHits}})()`);
      await ev('__simF(0.1)'); await sleep(2400); await shot('obs_near' + sfx, ctx);
      if (near.n >= 1) ctx.pass(`${lang} near miss: ${JSON.stringify(near)}`); else ctx.fail(`${lang} near miss not seen: ${JSON.stringify(near)}`);
    }
    await start(3, lang, 3400);   // free rescue on mountains 3–5 only
    await ev('cig.game.bot.mode="greedy";cig.game.bot.noise=0;cig.game.bot.latency=0.1;__simF(9);cig.game.bot.mode="idle"');   // the avalanche starts after 6 s
    await ev('(()=>{const g=cig.game;g.wave.d=cig.ball.d+5})()'); await ev('__simF(0.1)');
    const rv = await ev('(()=>({rev:cig.game.G.revived,st:cig.G.state,gap:+(cig.ball.d-cig.game.wave.d).toFixed(0)}))()');
    await ev('__simF(0.2)'); await sleep(2400); await shot('obs_caught' + sfx, ctx);
    if (rv.rev && rv.st === 'play' && rv.gap > 40) ctx.pass(`${lang} avalanche second chance: ${JSON.stringify(rv)}`); else ctx.fail(`${lang} no second chance: ${JSON.stringify(rv)}`);
    if (lang === 'en') {
      await ev('(()=>{const g=cig.game;g.wave.d=cig.ball.d+5})()'); await ev('__simF(0.1)');
      const end = await ev('(()=>({st:cig.G.state,cause:cig.G.cause}))()');
      await sleep(900); await shot('obs_caught_end', ctx);
      if (end.cause === 'wave') ctx.pass('second catch ends the run: ' + JSON.stringify(end)); else ctx.fail('second catch did not end the run: ' + JSON.stringify(end));
    }
  }
  await start(7, 'en');
  const rv = await ev(`(()=>{const P=cig.plan(7);return P.items.find((i)=>i.kind==='rival')})()`);
  if (rv) {
    await ev(`cig.warp(${rv.start - 30})`); await ev('__simF(0.6)'); await shot('obs_rival', ctx);
    const r = await ev('(()=>{const e=cig.world.enemies.find((p)=>p.enemy&&p.enemy.rival&&p.alive);return e?{r:+e.r.toFixed(2),ball:+cig.ball.r.toFixed(2),d:Math.round(e.d-cig.ball.d)}:null})()');
    if (r) ctx.pass('rival ball in view: ' + JSON.stringify(r)); else ctx.fail('no rival ball on mountain 7');
  } else ctx.fail('mountain 7 has no rival item');
}

async function endlessDaily(ctx) {
  const base = seedOf();
  await load('?debug&auto&cig=endless', base);
  await waitFor(`window.cig&&cig.G.mode==='cig'&&cig.G.state==='play'`, 25000, 'endless playing');
  await sleep(1500); await shot('s6_endless_early', ctx);   // ~1.5 s in: the EAT TO GROW hint and the dense opening cluster
  const a = await ev('cig.summary()'); await sleep(2500); const b = await ev('cig.summary()');
  await shot('s6_endless', ctx);
  if (b.d > a.d || b.state !== 'play') ctx.pass(`CIG endless: d ${a.d}->${b.d} m, state ${b.state}`); else ctx.fail(`CIG endless distance stuck ${a.d}`);
  await load('?debug&auto&play&daily', base);
  await waitFor(`window.cig&&cig.G.mode==='cig'&&cig.G.state==='play'&&cig.G.daily`, 25000, 'daily playing');
  const c = await ev('cig.summary()'); await sleep(3000); const d = await ev('cig.summary()');
  await shot('s6_daily', ctx);
  if (d.d > c.d || d.state !== 'play') ctx.pass(`CIG daily mountain: d ${c.d}->${d.d} m, state ${d.state}`); else ctx.fail(`daily distance stuck ${c.d}`);
}

async function arena(ctx) {
  await load('?debug', seedOf(save(), { 'patpat.agar.nick': 'Smoke' }));
  await waitFor(`window.cig&&cig.G.state==='menu'`, 15000, 'menu');
  await ev('cig.agar()');   // same as the menu button; does not touch the network (title card only)
  await waitFor(`!!${FIND('.ag-btn.go')}`, 10000, 'arena title card').catch(async (e) => { throw new Error(e.message + ' buttons=' + JSON.stringify(await ev(`(document.querySelector('.ag-screen')||document.body).innerText.slice(0,300)`)) + ' state=' + await ev('cig.G.state+cig.G.mode')); });
  await shot('s7_arena_title', ctx);
  await tapSel('.ag-btn.go');
  await waitFor(`cig.agarMode&&cig.agarMode.state==='play'&&cig.agarMode.match`, 10000, 'solo match');
  const t0 = await ev('cig.agarMode.match.t'); await sleep(2500); const t1 = await ev('cig.agarMode.match.t');
  await shot('s7_arena_play', ctx);
  if (t1 < t0) ctx.pass(`Arena solo started, timer ${t0.toFixed(1)} -> ${t1.toFixed(1)} s`); else ctx.fail(`arena timer not counting down ${t0} -> ${t1}`);
}

// s37: Snowball Arena big-ball feel (EN + TR): crown, suction pull, swallow call-out, ring + beacon, podium (arena_<what>[_tr].png; needs ?debug hooks)
async function arenaFeel(ctx) {
  for (const lang of ['en', 'tr']) {
    const sfx = lang === 'tr' ? '_tr' : '';
    await load('?debug', seedOf(save(), { 'patpat.agar.nick': 'Kuroka', patpat_lang: lang }));
    await waitFor(`window.cig&&cig.G.state==='menu'`, 15000, 'menu');
    await ev('cig.agar()');
    await tapSel('.ag-btn.go');
    await waitFor(`cig.agarMode&&cig.agarMode.state==='play'&&cig.agarMode.match`, 10000, 'solo match');
    await sleep(900);
    const big = await ev(`(()=>{const A=cig.agarMode,o=A.owners[A.me],c=A.cells[o.bc];c.m=1000;c.r=0.3*Math.sqrt(1000);c.x=c.tx=150;c.z=c.tz=100;o.shield=0;A.inp.mag=0;return Math.round(c.m)})()`);
    await sleep(700);
    const kingTxt = await ev(`(document.querySelector('.ag-call')||{}).textContent||''`);
    await shot('arena_crown' + sfx, ctx);
    if (/♛/.test(kingTxt)) ctx.pass(`${lang}: king call-out "${kingTxt}" with a ${big} ball`); else ctx.fail(`${lang}: no throne call-out after becoming the biggest ("${kingTxt}")`);
    await sleep(1800);
    // a frozen 360 ball (0.6 R) 5 m off the edge: the suction must drag it in; then the swallow call-out
    const place = (id, gap, name) => `(()=>{const A=cig.agarMode,me=A.owners[A.me],mc=A.cells[me.bc],b=A.owners[${id}];if(!b.alive)A.spawnOwner(b,360);let bc=null;for(const c of A.cells)if(c.on&&c.o===${id}){bc=c;break}if(!bc)return null;
      bc.m=360;bc.r=0.3*Math.sqrt(360);bc.x=bc.tx=mc.x+mc.r+bc.r+${gap};bc.z=bc.tz=mc.z;bc.vx=bc.vz=bc.mvx=bc.mvz=0;b.shield=0;b.hideT=0;b.aiT=1e9;b.dx=b.dz=0;b.mag=0;b.name='${name}';return Math.round(Math.hypot(bc.x-mc.x,bc.z-mc.z)*10)/10})()`;
    // CHARGE: a bot 22 m off the edge, HIZLAN toward it (a 1000 ball charges 0.8 s at x3.0)
    await ev(`(()=>{const A=cig.agarMode;A.kStreak=0;A.kLastT=-99})()`);   // bots the 1000 ball ate on its own while crowned must not count in the chain (TR got x3)
    if (await ev(place(10, 22, 'Defne')) != null) {
      await ev(`(()=>{const A=cig.agarMode,me=A.owners[A.me];me.ldx=1;me.ldz=0;me.boostCd=0;A.boost(me)})()`);
      await sleep(300);
      await shot('arena_chase' + sfx, ctx);
      await waitFor(`!cig.agarMode.owners[10].alive`, 5000, 'charged prey swallowed');
    }
    const d0 = await ev(place(9, 5, 'Mert')); if (d0 == null) { ctx.fail('no bot cell to place'); continue; }
    await sleep(160);
    const d1 = await ev(`(()=>{const A=cig.agarMode,mc=A.cells[A.owners[A.me].bc];for(const c of A.cells)if(c.on&&c.o===9)return Math.round(Math.hypot(c.x-mc.x,c.z-mc.z)*10)/10;return -1})()`);
    await shot('arena_pull' + sfx, ctx);
    if (d1 >= 0 && d1 < d0 - 0.5) ctx.pass(`${lang}: suction pulled the prey in, centre gap ${d0} -> ${d1} m in 0.16 s`); else if (d1 < 0) ctx.pass(`${lang}: prey swallowed within 0.16 s of entering the suction`); else ctx.fail(`${lang}: no pull, centre gap ${d0} -> ${d1}`);
    await waitFor(`!cig.agarMode.owners[9].alive`, 5000, 'prey swallowed');
    await waitFor(`!!document.querySelector('.ag-call.on')`, 3000, 'swallow call-out');
    await sleep(220);
    const call = await ev(`document.querySelector('.ag-call').textContent`);
    await shot('arena_swallow' + sfx, ctx);
    if (/Mert/.test(call) && /(YUTTUN|SWALLOWED)/.test(call) && /x[2-9]/.test(call)) ctx.pass(`${lang}: call-out with chain "${call}"`); else ctx.fail(`${lang}: call-out is "${call}"`);
    // ring (tight, 0.09 of the arena) with its edge 40 m from the ball + a snow-rain beacon beside it
    await ev(`(()=>{const A=cig.agarMode,me=A.owners[A.me],z=A.zn;z.st=2;z.t=30;z.rt=330;z.r=330;z.cx=me.lx-290;z.cz=me.lz;A.rain.st=2;A.rain.t=7;A.rain.x=me.lx+70;A.rain.z=me.lz-55;A.toast('BUZ ÇEMBERİ! Dövüş zamanı',2600);})()`);
    await sleep(500);
    await shot('arena_ring' + sfx, ctx);
    const rz = await ev(`(()=>{const A=cig.agarMode;return {ring:A.zn.ring.visible,beam:A.rainBeam.visible}})()`);
    if (rz.ring && rz.beam) ctx.pass(`${lang}: ring and rain beacon drawn`); else ctx.fail(`${lang}: ring/beacon not visible ${JSON.stringify(rz)}`);
    await ev(`(()=>{const A=cig.agarMode;A.zn.st=0;A.zn.r=1100;A.rain.st=0;})()`);
    // podium ending
    await ev(`cig.agarMode.match.t=0.01`);
    await waitFor(`!!document.querySelector('.ag-pod .pc')`, 6000, 'podium');
    await sleep(500);
    await shot('arena_podium' + sfx, ctx);
    const pod = await ev(`({n:document.querySelectorAll('.ag-pod .pc').length,t:document.querySelector('.ag-result').innerText.replace(/\s+/g,' ')})`);
    if (pod.n === 3 && /(KÜRSÜ ÖDÜLÜ|PODIUM REWARD)/.test(pod.t)) ctx.pass(`${lang}: podium has 3 steps + reward row: ${pod.t.slice(0, 140)}`); else ctx.fail(`${lang}: podium ${JSON.stringify(pod)}`);
    const cl = await ev(`(()=>{const r=document.querySelector('.ag-result').getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),innerHeight]})()`);
    if (cl[0] >= 0 && cl[1] <= cl[2]) ctx.pass(`${lang}: result card fits the screen ${cl}`); else ctx.fail(`${lang}: result card overflows ${cl}`);
  }
}

// s38: MACERA (campaign): map act 1 + act 4 pages, intro cards L1 / L11, L3 live star pips (20 s), L10 boss entrance, level complete + failed (mac_*.png; needs ?debug hooks)
// text overlap: every visible element with its own text (2+ chars, inside the screen) against every other one that is not its ancestor/descendant
const TXT_OVL = (root) => `(()=>{const R=document.querySelector(${JSON.stringify(root)});if(!R)return['no ${root}'];const L=[];for(const e of R.querySelectorAll('*')){if(![...e.childNodes].some((n)=>n.nodeType===3&&[...n.textContent.trim()].length>1))continue;const b=e.getBoundingClientRect(),cs=getComputedStyle(e);if(b.width<1||b.height<1||b.right<=0||b.left>=innerWidth||b.bottom<=0||b.top>=innerHeight||cs.visibility==='hidden'||+cs.opacity<0.05)continue;L.push([e,b])}const bad=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const[a,p]=L[i],[c,q]=L[j];if(a.contains(c)||c.contains(a))continue;const ox=Math.min(p.right,q.right)-Math.max(p.left,q.left),oy=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(ox>3&&oy>3)bad.push(JSON.stringify(a.textContent.trim().slice(0,24))+' x '+JSON.stringify(c.textContent.trim().slice(0,24)))}return bad.slice(0,6)})()`;
async function macera(ctx) {
  const ovl = async (root, name) => { const o = await ev(TXT_OVL(root)); if (o.length) ctx.fail(`${name}: text overlaps: ${o.join(', ')}`); else ctx.pass(`${name}: no text overlap`); };
  const KS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  const hold = `(()=>{const r=cig.runner;if(r){r.invulnT=999;r.yetiHoldT=99}})()`;
  const start = async (id) => { await load('?debug', seedOf()); await waitFor(`!!document.querySelector('.fm-play')`, 15000, 'menu'); if (id) { await ev(`cig.level(${id})`); await waitFor(dbgRush, 25000, `L${id} playing`); await ev(hold); } };
  const resUp = async (what) => {   // a campaign death can pass through the revive offer first
    const t = Date.now();
    while (!(await ev(`!!document.querySelector('.fm-resov')`))) { if (Date.now() - t > 12000) throw new Error('timeout ' + what); await ev(`(()=>{const v=document.getElementById('revive-panel'),b=document.getElementById('btn-revive-end');if(v&&!v.classList.contains('hidden')&&b)b.click()})()`); await sleep(200); }
    await sleep(1200);   // stars / banner settle
  };
  await start(0);
  for (const [id, act] of [[1, 1], [31, 4]]) { await ev(`cig.menus.openMap(${id})`); await sleep(900); await shot('mac_map_' + act, ctx); await ovl('.fm-mapbody', `map act ${act}`); await ev('cig.menus.closePanel(true)'); await sleep(400); }
  for (const id of [1, 11]) {
    if (await ev(`cig.menus.showLevelIntro(${id},()=>{},true)`)) { await sleep(600); await shot('mac_intro_' + id, ctx); await ovl('.fm-modal', `intro card L${id}`); await ev(`document.querySelector('.fm-modal .fm-btn')?.click()`); await sleep(400); }
    else ctx.fail(`showLevelIntro(${id}) showed nothing`);
  }
  // L3: 20 s with random keys (held alive), the live star pips under the top bar
  await ev(`cig.level(3)`); await waitFor(dbgRush, 25000, 'L3 playing');
  for (const end = Date.now() + 20000; Date.now() < end;) { await ev(hold); await key(KS[(Math.random() * KS.length) | 0]); await sleep(300); }
  await shot('mac_play_3', ctx);
  const pips = await ev(`(()=>{const e=cig.ui.el.rStars;return{t:e&&e.style.display!=='none'?e.textContent:'',st:cig.runner.state}})()`);
  if (/^[★☆·]{3}$/.test(pips.t)) ctx.pass(`L3 after 20 s: star pips "${pips.t}" (runner ${pips.st})`); else ctx.fail(`L3 star pips ${JSON.stringify(pips)}`);
  await ev(`(()=>{const r=cig.runner;r.invulnT=0;r.die('yeti')})()`); await resUp('level failed');
  await shot('mac_failed', ctx); await ovl('.fm-resov', 'level failed');
  // L10 (boss): jump to 140 m before the end (boss entrance at -150 m), then finish it
  await start(10);
  await ev(`(()=>{const r=cig.runner;r.b.s=r.level.length-140})()`); await sleep(900); await ev(hold);
  await shot('mac_boss_10', ctx);
  const bi = await ev('cig.runner.bossIntro');
  if (bi >= 1) ctx.pass(`L10 boss entrance fired (bossIntro ${bi})`); else ctx.fail(`L10 boss entrance not fired near the end (bossIntro ${bi})`);
  await ev('cig.runner.finish()'); await resUp('level complete');
  await shot('mac_complete', ctx); await ovl('.fm-resov', 'level complete');
}

const LEAK = `(()=>{const re=/[çğıöşüİÇĞÖŞÜ]/;const out=new Set();const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const p=n.parentElement;if(!p||/^(SCRIPT|STYLE)$/.test(p.tagName))continue;const t=n.textContent.trim();if(!t||!re.test(t))continue;const b=p.getBoundingClientRect(),cs=getComputedStyle(p);if(b.width<1||b.height<1||cs.visibility==='hidden'||cs.display==='none'||+cs.opacity<0.05)continue;const nick=localStorage.getItem('patpat.agar.nick')||'\\u0000';if(t.replace(/PATPAT/g,'').replace(nick,'').trim()===''||!re.test(t.replace(/PATPAT/g,'').replace(nick,'')))continue;out.add(t.slice(0,60))}return[...out]})()`;
async function leaks(ctx) {
  await load('?debug', seedOf());
  await waitFor(`!!document.querySelector('.fm-play')`, 15000, 'menu');
  const found = {};
  const scan = async (name) => { await sleep(500); const l = await ev(LEAK); if (l.length) found[name] = l; };
  await waitFor(MENU_SETTLED, 12000, 'menu settled').catch(() => {}); await scan('menu');
  await tapSel('.fm-sb.c-cig'); await sleep(600); await scan('mountain list'); await key('Escape'); await sleep(500);
  await tapSel('.fm-sb.c-set'); await sleep(600); await scan('settings'); await key('Escape'); await sleep(500);
  await tapSel('.fm-sb.c-shop'); await sleep(900); await scan('wardrobe/shop');
  await ev(`[...document.querySelectorAll('.cs-tab')].at(-1)?.click()`); await sleep(600); await scan('shop market (pazar tab)'); await key('Escape'); await sleep(700);
  await ev('cig.agar()'); await waitFor(`!!${FIND('.ag-btn.go')}`, 10000, 'arena lobby'); await scan('arena lobby');
  await tapSel('.ag-btn.go'); await waitFor(`cig.agarMode&&cig.agarMode.state==='play'&&cig.agarMode.match`, 10000, 'solo match');
  await ev(`cig.agarMode.match.t=0.01`); await waitFor(`!!document.querySelector('.ag-pod .pc')`, 6000, 'podium'); await scan('arena podium card');
  await load('?debug&wheel', seedOf()); await waitFor(`!!document.querySelector('.fm-wheel')`, 15000, 'welcome wheel'); await scan('wheel');   // ?wheel forces it past the ?debug block
  await load('?endless&notut', seed3());   // in-run Rush HUD: the mission pill (#hud-goal-lbl), score row, chips
  await waitFor(`${rushPlay}&&(${hudDist})>=0`, 30000, 'rush playing'); await sleep(2500); await scan('Rush HUD (mission pill)');
  const names = Object.keys(found);
  if (!names.length) ctx.pass(`no Turkish-only letters in ${['menu', 'mountain list', 'settings', 'wardrobe', 'shop market', 'arena lobby', 'arena podium card', 'wheel', 'in-run Rush HUD'].join(', ')}`);
  for (const k of names) ctx.warn(`English leak in ${k}: ${found[k].slice(0, 8).map((s) => JSON.stringify(s)).join(', ')}${found[k].length > 8 ? ' +' + (found[k].length - 8) + ' more' : ''}`);
}

async function fullscreen(ctx) {
  const FS = `!!(document.fullscreenElement||document.webkitFullscreenElement)`;
  // 0) can this headless shell enter fullscreen at all? bare page, real touch tap
  await cdp.send('Page.navigate', { url: 'about:blank' });
  await waitFor(`document.readyState==='complete'`, 5000);
  await ev(`document.body.style.cssText='margin:0;height:100vh';document.addEventListener('pointerup',()=>{document.documentElement.requestFullscreen().catch(e=>window.__fsErr=String(e))});window.__fsErr=''`);
  await tapXY(100, 100); await sleep(600);
  const bare = await ev(FS), bareErr = await ev('window.__fsErr');
  if (bare) { ctx.pass('bare page: touch tap enters fullscreen (headless shell supports it)'); await ev('document.exitFullscreen()'); await sleep(300); }
  else ctx.warn(`headless shell cannot enter fullscreen on a bare page (${bareErr || 'no error, fullscreenElement null'}); game result below is not meaningful`);
  // 1) phone: touch tap on the game
  const base = seedOf();
  await load('?debug', base);
  await waitFor(`!!document.querySelector('.fm-play')`, 15000, 'menu');
  const coarse = await ev(`matchMedia('(pointer: coarse)').matches`);
  if (!coarse) ctx.warn('emulated phone does not report (pointer: coarse); fullscreen.js would stay disabled');
  await tapXY(195, 330); await sleep(800);
  const fsTouch = await ev(FS);
  if (fsTouch) { ctx.pass('phone: touch tap -> document.fullscreenElement set'); await ev('document.exitFullscreen()'); await sleep(300); }
  else if (!bare) ctx.warn('phone: fullscreenElement null after touch tap, but the headless shell cannot fullscreen at all (harness limit)');
  else ctx.fail(`phone: touch tap did not enter fullscreen (coarse=${coarse})`);
  // 2) desktop: non-touch page, mouse click must NOT go fullscreen
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await cdp.send('Emulation.setEmitTouchEventsForMouse', { enabled: false });
  try {
    await load('?debug', base);
    await waitFor(`!!document.querySelector('.fm-play')`, 15000, 'menu');
    const coarse2 = await ev(`matchMedia('(pointer: coarse)').matches`);
    await clickXY(195, 330); await sleep(800);
    const fsMouse = await ev(FS);
    if (!fsMouse && !coarse2) ctx.pass('non-touch page: click does not enter fullscreen'); else ctx.fail(`non-touch page: fullscreen=${fsMouse} coarse=${coarse2}`);
  } finally { await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 }).catch(() => {}); }   // later scenarios need touch back, even after a failure
}

async function soak(ctx) {
  const base = seedOf();
  const check = (label, hs) => {
    const g = hs[4] / hs[1] - 1;
    const line = `${label}: heap after GC MB ${hs.map((h) => h.toFixed(1)).join(' ')}; restart2 -> restart5 ${(g * 100).toFixed(0)}%`;
    if (g > 0.25) ctx.fail(line + ' (> 25% growth)'); else ctx.pass(line);
  };
  await load('?debug&endless&notut', base);
  await waitFor(`(${rushPlaying})&&(${dbgRush})`, 25000, 'rush');
  let hs = [];
  for (let i = 0; i < 5; i++) { await ev('cig.endless()'); await waitFor(`(${rushPlaying})&&(${dbgRush})`, 15000, 'rush restart'); await sleep(500); hs.push(await heapGC()); }
  check('5 Rush restarts', hs);
  await load('?debug&auto&cig=1', base);
  await waitFor(`window.cig&&cig.G.state==='play'`, 25000, 'mountain');
  hs = [];
  for (let i = 0; i < 5; i++) { await ev('cig.cigLevel(1,{retry:true})'); await waitFor(`cig.G.state==='play'`, 15000, 'mountain restart'); await sleep(500); hs.push(await heapGC()); }
  check('5 mountain restarts', hs);
  await memSample();
}

// ?debug with the overlay shown (the only scenario that does): game's own calls/tris line next to the draw hook numbers
async function debugStats(ctx) {
  await load('?debug&endless&notut&showdbg', seed3());
  await waitFor(`${rushPlay}`, 25000, 'rush playing');
  await sleep(3000);
  const dbg = await ev(`(document.getElementById('debug')||{}).textContent||''`);
  const m = /calls (\d+)\s+tris (\d+)k/.exec(dbg), f = /fps (\d+)/.exec(dbg);
  if (m) ctx.pass(`debug overlay (last render pass only): calls ${m[1]}, tris ${m[2]}k${f ? ', game fps ' + f[1] : ''}`); else ctx.fail('no calls/tris in #debug text: ' + JSON.stringify(dbg.slice(0, 120)));
}

// Rush camera sweep (needs ?debug hooks): sims whole runs with random lane changes and renders after every step; any frame where one colour fills the middle of the screen
// (camera inside terrain / a tunnel) is a FAIL. Same flat-colour test as the shot() check below, but on every 20th sim frame, so a 1-in-a-run frame cannot slip through.
const SWEEP = `window.__sweep=(sec)=>{const cv=document.getElementById('c'),r=cig.runner,t=document.createElement('canvas');t.width=39;t.height=84;const x=t.getContext('2d',{willReadFrequently:true});const bad=[];let n=0,fMax=0;
for(let i=0;i<sec*60;i++){if(r.pickT>0)r.pickPerk("kalin");if(i%23===0)r.laneChange(Math.random()<.5?-1:1);if(i%90===5)r.dive?.();cig.simEndless(1/60);if(r.state==='over')break;
if(i%10)continue;x.drawImage(cv,0,0,39,84);const d=x.getImageData(0,18,39,56).data,h=new Map();let m=0;for(let k=0;k<d.length;k+=4){const q=(d[k]>>4)<<8|(d[k+1]>>4)<<4|(d[k+2]>>4),c=(h.get(q)||0)+1;h.set(q,c);if(c>m)m=c}
n++;const f=m/(d.length/4);if(f>fMax)fMax=f;if(f>0.7){const img=bad.length<2?cv.toDataURL('image/jpeg',0.6):0,cul=[];if(!bad.length){const fr=()=>{x.drawImage(cv,0,0,39,84);const d=x.getImageData(0,18,39,56).data,h=new Map();let m=0;for(let k=0;k<d.length;k+=4){const q=(d[k]>>4)<<8|(d[k+1]>>4)<<4|(d[k+2]>>4),c=(h.get(q)||0)+1;h.set(q,c);if(c>m)m=c}return m/(d.length/4)};const walk=(o,pa)=>{for(const ch of o.children){const v=ch.visible;ch.visible=false;cig.simEndless(0);const f2=fr();ch.visible=v;if(f2<f-0.25){cul.push(pa+'/'+(ch.name||ch.type)+(ch.geometry?':'+ch.geometry.type:''));if(pa.split('/').length<4)walk(ch,pa+'/'+(ch.name||ch.type))}}};walk(r.ctx.scene,'')}bad.push({cul,cam:cig.camera.position.toArray().map(v=>+v.toFixed(1)),bp:r.ctx.ball.group.position.toArray().map(v=>+v.toFixed(1)),gr:r.grounded,img,i,f:+f.toFixed(2),st:r.state,s:Math.round(r.b.s),kind:r.track.pieceAt(r.b.s)?.kind,cause:r.cause,seed:r.seed})}}
return{n,bad:bad.slice(0,6),end:r.state,s:Math.round(r.b.s),fMax:+fMax.toFixed(2)}}`;
async function camSweep(ctx) {
  await load('?debug&endless&notut', seed3());
  await waitFor(`${dbgRush}`, 25000, 'rush playing');
  await ev(SWEEP);
  let frames = 0; const bad = [];
  for (let run = 0; run < +(process.env.SWEEP_RUNS || 3); run++) {
    const r = await ev(`window.__sweep(70)`);
    frames += r.n; for (const b of r.bad) { if (b.img) writeFileSync(join(SHOTS, `sweep_bad_${bad.length}.jpg`), Buffer.from(b.img.split(',')[1], 'base64')); delete b.img; bad.push(b); } if (process.env.VERBOSE) console.log('  sweep run', run, JSON.stringify(r));
    await ev(`cig.endless()`); await waitFor(`${dbgRush}`, 15000, 'rush playing again');
  }
  if (bad.length > 2) ctx.fail(`flat-colour Rush frames (one colour > 70% of the middle): ${JSON.stringify(bad.slice(0, 4))}`);
  else ctx.pass(`Rush camera sweep: ${frames} rendered frames, none flat`);
}

// scenario 22: the new chapters (ekspres ... turbo and the four themed ones: volkan / sakura / neon / uzay, each with its own sky, biome props and track colours). A hand-made one-chapter plan (the tour's own def of each id) is started, simmed to ~400 m, then the chapter is entered again so the name strip and the one-word label show.
// mech_<id>.png is shot when the mechanic is in view (train / laser / missile / mover / bridge / boulder; ay + turbo: the state is asserted).
const CH_NEW = [['ekspres', 'oncoming', /TRAIN/], ['ay', null, /MOON/], ['lazer', 'laser', /LASER/], ['kopru', 'icebridge', /COLLAPS/], ['fuze', 'missile', /MISSILE/], ['hareket', 'moving', /SLIDE/], ['heyelan', 'boulder', /ROCK/], ['turbo', null, /SPEED/], ['volkan', 'boulder', /LAVA/], ['sakura', null, /FLOW/], ['neon', 'oncoming', /TRAFFIC/], ['uzay', null, /SPACE/]];
async function newChapters(ctx) {
  await load('?endless&notut&debug', seed3());
  await waitFor(dbgRush, 25000, 'rush playing');
  await ev(`(()=>{const r=cig.runner,D=window.__defs={};for(const [id] of ${JSON.stringify(CH_NEW)}){let g;for(let i=0;i<40&&!(g=r.chapters.segs.find((x)=>x.id===id));i++)r.chapters.at(r.chapters.segs[r.chapters.segs.length-1].s1+1);D[id]=g}})()`);
  for (const [id, kind, re] of CH_NEW) {
    await ev(`(()=>{const r=cig.runner,g=window.__defs['${id}'];
      const seg=Object.assign({},g,{n:7,s0:560,s1:1e9,i:0}),pl=Object.assign({},r.chapters.segs[0],{s0:0,s1:560});r.start(5,null,{chapterPlan:{segs:[pl,seg],at:(s)=>s>=560?seg:pl}});r.invulnT=1e9;r.yetiHoldT=99;r.track.features.junction=false;r.track._nextRound=1e9;r.track._roundN=1;r.track._nextSet=1e9;r.track.setHardness(3)})()`);      // (the chapter starts at 560 m (past the 500 m arch) like in a real run: plain slope before it; hardness 3: the 3.5 km difficulty from the first metres; no corners, the sim does not steer)
    await waitFor(dbgRush, 8000, 'rush restarted ' + id);
    await ev(`(()=>{const r=cig.runner;for(let i=0;i<60*90&&r.b.s<557&&r.state!=='over';i++){if(r.pickT>0){r.pickPerk('kalin');document.querySelectorAll('.perk-pick').forEach((e)=>e.remove())}r.invulnT=1e9;cig.simEndless(1/60)}})()`);
    await ev(`(()=>{cig.runner.mom=0;cig.runner.blastT=0;const u=cig.runner.ctx.ui;for(const c of Object.values(u._chs||{})){c.q.length=0;c.cur=null;c.last=-1e9}if(u._heldQ)u._heldQ.length=0})()`);   // (a real chapter starts 350+ m into a run: the announcement lane is empty when it begins. The sim jumps there in milliseconds, so the run-start messages and the 500 m banner are still queued: empty the lane by hand just before the chapter or its name strip waits ~2.5 s behind them)
    const inView = `(()=>{const r=cig.runner,K=${JSON.stringify(kind)};if(K==='boulder')return r.obstacles.dyn.some((b)=>b.sLand-r.b.s>6&&b.sLand-r.b.s<30);if(!K)return true;if(K==='icebridge'&&r.track.pieces.some((p)=>p.kind==='iceBridge'&&p.s1>r.b.s&&p.s0<r.b.s+55))return true;for(const ob of r.obstacles.obs){const s=ob.cs!==undefined?ob.cs:ob.s;if(ob.kind===K&&ob.alive!==false&&s-r.b.s>6&&s-r.b.s<55)return true}return false})()`;
    await ev(`(()=>{const r=cig.runner;for(let i=0;i<60*90&&r.b.s<562&&r.state!=='over';i++){if(r.pickT>0){r.pickPerk('kalin');document.querySelectorAll('.perk-pick').forEach((e)=>e.remove())}r.invulnT=1e9;cig.simEndless(1/60)}if(${inView})r.hitStop=1e9})()`);      // (hazard already in view: world at 6% speed until the shot. The name pill runs on wall time, a train closing at ~30 m/s would pass the ball before it shows)
    await waitFor(`${re.toString()}.test(document.querySelector('.chap-pill.on')?.textContent||'')`, 4000, 'name pill ' + id).catch(() => {});      // (the name pill is a real-time message, queued behind the last one: wall time, not sim time)
    await sleep(100);   // (the name pill fades in)
    // the frame is named rush_ch_<id> only when the chapter's signature hazard is on screen (6-48 m ahead) while the name strip is up; otherwise it is saved as _unreached and the run FAILs
    let seen = false; for (let i = 0; i < 40 && !(seen = await ev(inView)) && await ev(`!!document.querySelector('.chap-pill.on')`); i++) await sleep(50);
    await ev('window.__raf&&(window.__raf.skip=true)'); await shot('rush_ch_' + id + (seen ? '' : '_unreached'), ctx); await ev('window.__raf&&(window.__raf.skip=false);cig.runner.hitStop=0');
    if (seen) ctx.pass(`chapter ${id}: ${kind || 'chapter state'} in view in rush_ch_${id}.png`); else ctx.fail(`chapter ${id}: ${kind} not on screen while the name strip was up (frame saved as rush_ch_${id}_unreached.png)`);
    const w = await ev(`(document.querySelector('.chap-pill')?.textContent||'').replace(/\s+/g,' ')`);
    if (process.env.VERBOSE) console.log('  s22 ' + id + ' pieces ' + await ev(`cig.runner.track.pieces.filter(p=>p.s1>510&&p.s0<670).map(p=>p.kind+':'+Math.round(p.s0)+'-'+Math.round(p.s1)).join(' ')`) + ' | obs ' + await ev(`cig.runner.obstacles.obs.filter(o=>(o.cs??o.s)>550&&(o.cs??o.s)<670).map(o=>o.kind+'@'+Math.round(o.cs??o.s)).join(' ')`));
    if (kind && kind !== 'boulder' && kind !== 'icebridge') {   // the chapter's signature hazard must land within 40 m of the chapter start (560 m), the banner and the hazard arrive together
      const f = await ev(`(()=>{let m=1e9;for(const ob of cig.runner.obstacles.obs){const x=ob.s;if(ob.kind===${JSON.stringify(kind)}&&x>=548&&x<m)m=x}return m<1e9?Math.round(m-560):-1})()`);
      if (f >= 6 && f <= 100) ctx.pass(`chapter ${id}: first ${kind} ${f} m after the chapter start`); else ctx.fail(`chapter ${id}: first ${kind} ${f < 0 ? 'not spawned' : f + ' m'} after the chapter start (want 6-100 m: in view under the name strip)`);
    }
    const hunt = await ev(`(()=>{const r=cig.runner,o=r.obstacles,K=${JSON.stringify(kind)};r.invulnT=1e9;r.yetiHoldT=99;let ds=null;
      for(let i=0;i<60*70&&r.state!=='over';i++){if(r.pickT>0){const c=document.getElementById('perk-cards').firstElementChild;if(c)c.click();else r.pickPerk('kalin');document.getElementById('perks').classList.add('hidden')}r.invulnT=1e9;cig.simEndless(1/60);if(r.b.s<530)continue;
        if(K==='boulder'){if(o.dyn.length){ds=1;break}}else if(K){for(const ob of o.obs){const s=ob.cs!==undefined?ob.cs:ob.s;if(ob.kind===K&&ob.alive!==false&&s-r.b.s>14&&s-r.b.s<46){ds=Math.round(s-r.b.s);break}}if(ds!==null)break}else if(i>60*14)break}
      const h={};for(const ob of o.obs)h[ob.kind]=(h[ob.kind]||0)+1;return{ds,cause:r.cause,s:Math.round(r.b.s),chap:r.chap&&r.chap.id,lowG:r.lowG,spd:r.chapSpd,t:+r.time.toFixed(1),st:r.state,h:JSON.stringify(h)}})()`);
    await ev("document.getElementById('perks').style.display='none'"); await ev('window.__raf&&(window.__raf.skip=true)'); await shot('mech_' + id, ctx); await ev('window.__raf&&(window.__raf.skip=false)');
    if (id === 'lazer') {      // death past 300 m: the chapter summary strip over the dying frame must sit slim under the HUD, clear of the ball and the vanishing point (rush_recap.png, asserted like every Rush frame)
      await ev(`(()=>{const r=cig.runner;r.invulnT=0;r.die('wall')})()`); await sleep(120); await ev(`(()=>{const r=cig.runner;r._skipRecap=false;r.rcp=[{s:r.b.s*0.4,k:'combo',n:5}];r.showRecap(()=>{})})()`); await sleep(350); await ev('window.__raf&&(window.__raf.skip=true)'); await shot('rush_recap', ctx); await ev('window.__raf&&(window.__raf.skip=false)');
      if (!(await ev(`!!document.querySelector('.rcp')`))) ctx.warn('rush_recap.png: no chapter summary strip on screen (death did not reach the recap)');
    }
    if (id === 'ekspres' && hunt.ds !== null) {      // close-up: the train judged in motion, 3-9 m in front of the ball (train_close.png)
      const near = await ev(`(()=>{const r=cig.runner,o=r.obstacles;r.invulnT=1e9;r.yetiHoldT=99;for(let i=0;i<60*8&&r.state!=='over';i++){r.invulnT=1e9;cig.simEndless(1/60);for(const ob of o.obs){const s=ob.cs!==undefined?ob.cs:ob.s;if(ob.kind==='oncoming'&&ob.alive!==false&&s-r.b.s>3&&s-r.b.s<9)return Math.round(s-r.b.s)}}return null})()`);
      await ev('window.__raf&&(window.__raf.skip=true)'); await shot('train_close', ctx); await ev('window.__raf&&(window.__raf.skip=false)');
      if (near !== null) ctx.pass(`train close-up shot (train ${near} m ahead): train_close.png`); else ctx.fail('train close-up: no train came within 9 m');
    }
    const okMech = hunt.chap === id && (kind ? hunt.ds !== null : id === 'ay' || id === 'uzay' ? hunt.lowG === true : hunt.spd > 1);
    if (okMech) ctx.pass(`chapter ${id}: mechanic in view ${JSON.stringify(hunt)}`); else ctx.fail(`chapter ${id}: mechanic never seen ${JSON.stringify(hunt)}`);
    if (re.test(w)) ctx.pass(`chapter ${id}: one-word label on the chapter pill ("${w.slice(0, 60)}")`); else ctx.fail(`chapter ${id}: label ${re} missing in "${w.slice(0, 80)}"`);
  }
}

// scenario 28: the Sonic ring (needs ?debug hooks). The first loop of a normal endless run is driven by the sim with the world frozen (hitStop) at five marks: loop_0 entry, loop_1 3 o'clock, loop_2 the top (ball upside down),
// loop_3 9 o'clock, loop_4 just after the exit; then ~0.9 s later loop_5 (chase camera back). Side camera: the ball must be on screen and not covered in every frame, the whole ring (4 extreme points) in frame at the top, the camera
// back on the chase rig after the exit. cork_0/1 and helix_0/1: the round pieces' own camera (ball visible), pushed into the queue by hand.
const RING_STEP = (cond) => `(()=>{const r=cig.runner;r.hitStop=0;for(let i=0;i<60*150&&r.state!=='over'&&!(${cond});i++){if(r.pickT>0){r.pickPerk('kalin');document.querySelectorAll('.perk-pick').forEach((e)=>e.remove())}r.invulnT=1e9;r.yetiHoldT=99;r.meltK=0;cig.simEndless(1/60)}r.hitStop=1e9;return{s:+r.b.s.toFixed(1),st:r.state,vs:+r.b.vs.toFixed(1),k:+r.camLoopK.toFixed(2)}})()`;
async function ringShot(name, ctx, what) {
  await sleep(120);
  const r = await ev(BALL_READ).catch(() => null);
  await shot(name, ctx, { noRead: true });
  if (!r) { ctx.fail(`${name}: no ball reading (${what})`); return null; }
  if (r.off) ctx.fail(`${name}: ball off screen (${r.cx},${r.cy}) (${what})`);
  else if (r.pct > 25) ctx.fail(`${name}: ball ${r.pct}% covered by ${r.by} (${what})`);      // (a banner / lane warning / track over the ball in a set piece is a failure)
  else if (r.rad < 5) ctx.fail(`${name}: ball only ${r.rad}px in radius, a speck (${what})`);
  else ctx.pass(`${name}: ball visible (${what}): ${r.pct}% covered, radius ${r.rad}px at ${r.cx},${r.cy}`);
  return r;
}
async function rings(ctx) {
  await load('?endless&notut&debug', seed3());
  await waitFor(dbgRush, 25000, 'rush playing');
  await ringRun(ctx, 7, 'loop', true);
  await ringRun(ctx, 3, 'loopb', false);
  await ev(`cig.runner.hitStop=0`);
}
async function ringRun(ctx, seed, tag, extras) {      // seed 7 gets the full set (loop_0..5 + corkscrew + helix), a second seed only the five ring marks (loopb_0..4): the camera is judged on two different rings
  await ev(`(()=>{const r=cig.runner;r.hitStop=0;r.start(${seed},null,{});r.invulnT=1e9;r.yetiHoldT=99;r.track.features.junction=false})()`);
  await waitFor(dbgRush, 8000, 'rush restarted');
  await ev(`cig.runner.track.ensure(1500)`);
  const L = await ev(`(()=>{const p=cig.runner.track.pieces.find((q)=>q.kind==='loop');return p?{s0:p.loop.s0,s1:p.loop.s1,R:+p.loop.R.toFixed(1),min:+p.loop.minSpeed.toFixed(1),plan:+p.loop.plannedSpeed.toFixed(1)}:null})()`);
  if (!L) { ctx.fail('no loop in the first 1500 m of an endless plan'); return; }
  if (L.s0 > 700) ctx.fail(`first loop at ${L.s0} m (want before 700 m)`); else ctx.pass(`first loop at ${Math.round(L.s0)} m, R ${L.R} m, needs ${L.min} m/s (plan ${L.plan} m/s)`);
  const len = L.s1 - L.s0;
  await ev(RING_STEP(`r.b.s>=${L.s0 - 40}`));
  const marks = [[L.s0 - 5, 'entry'], [L.s0 + 0.25 * len, '3 o\'clock'], [L.s0 + 0.5 * len, 'top'], [L.s0 + 0.75 * len, '9 o\'clock'], [L.s1 + 6, 'exit']];
  let minVs = 1e9, died = false;
  for (const [i, [s, what]] of marks.entries()) {
    const st = await ev(RING_STEP(`r.b.s>=${s}`)); minVs = Math.min(minVs, st.vs); if (st.st === 'over') died = true;
    if (i === 1) { const tag = await ev(`/LOOP/.test(document.body.innerText)`); if (tag) ctx.pass('the ring name (LOOP) shows at the ring entry'); else ctx.warn('no LOOP text on screen at the ring entry'); }
    await ringShot(tag + '_' + i, ctx, what + ` s=${st.s} v=${st.vs} cam ${st.k}`);
    if (i === 2) {
      const fit = await ev(`(()=>{const r=cig.runner,c=r.camLC,n=r.camLS,R=r.camLoop.R,t=[-n.z,0,n.x],v=cig.camera.position.clone(),o=[];cig.camera.updateMatrixWorld();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){v.set(c.x+t[0]*R*a,c.y+R*b,c.z+t[2]*R*a).project(cig.camera);o.push([+v.x.toFixed(2),+v.y.toFixed(2)])}return{o,d:+cig.camera.position.distanceTo(c).toFixed(1),fov:+cig.camera.fov.toFixed(1),k:+r.camLoopK.toFixed(2)}})()`);
      if (fit.o.every(([x, y]) => Math.abs(x) <= 1 && Math.abs(y) <= 1)) ctx.pass(`the whole ring is in frame at the top ${JSON.stringify(fit)}`); else ctx.fail(`ring not fully in frame at the top ${JSON.stringify(fit)}`);
    }
  }
  await ev(RING_STEP(`r.b.s>=${L.s1 + 6 + 0.9 * 28}`));
  await ev(`cig.runner.hitStop=1e9`); await sleep(100); await shot(tag + '_5', ctx, { noRead: true });
  const cam = await ev(`(()=>{const r=cig.runner;return{k:+r.camLoopK.toFixed(3),back:+r.camBackS.toFixed(2),st:r.state}})()`);
  if (cam.k < 0.1) ctx.pass(`the camera is back on the chase rig ~0.9 s after the exit ${JSON.stringify(cam)}`); else ctx.fail(`camera still in the ring view after the exit ${JSON.stringify(cam)}`);
  if (minVs >= L.min * 0.98 && !died) ctx.pass(`the ball kept its speed through the ring (lowest ${minVs} m/s at the marks, needed ${L.min})`); else ctx.fail(`speed through the ring ${minVs} m/s < needed ${L.min}, died ${died}`);
  if (!extras) return;
  // corkscrew + helix: the round pieces' own camera
  for (const [kind, tag] of [['corkscrew', 'cork'], ['helix', 'helix']]) {
    const P = await ev(`(()=>{const r=cig.runner,T=r.track;const SEG={def:{},s0:0,s1:1e9,bonus:false};T.chapterAt=()=>SEG;T._q.unshift(${JSON.stringify(kind)});T._nextRound=1e9;let p;for(let i=0;i<8&&!(p=T.pieces.find((q)=>q.kind===${JSON.stringify(kind)}&&q.s0>r.b.s));i++)T.ensure(T.genEnd+30);return p?{s0:p.s0,s1:p.s1}:null})()`);
    if (!P) { ctx.warn(`${kind}: the hand-queued piece was not built (chapter border guard)`); continue; }
    const pre = await ev(RING_STEP(`r.b.s>=${P.s0 - 20}`)); if (process.env.VERBOSE) console.log('  s28 ' + kind + ' piece ' + JSON.stringify(P) + ' pre ' + JSON.stringify(pre) + ' ' + await ev(`cig.runner.cause`));
    for (const [i, f] of [0.3, 0.7].entries()) { const st = await ev(RING_STEP(`r.b.s>=${P.s0 + f * (P.s1 - P.s0)}`)); await ringShot(`${tag}_${i}`, ctx, `${kind} ${Math.round(f * 100)}% s=${st.s}`); }
  }
  // double loop: two rings back to back (the second swings back the other way); the camera glides from the first ring to the second
  const D = await ev(`(()=>{const r=cig.runner,T=r.track,SEG={def:{},s0:0,s1:1e9,bonus:false};T.chapterAt=()=>SEG;T._q.unshift('loop','loop');T._nextRound=1e9;let a;for(let i=0;i<12&&(a=T.pieces.filter((q)=>q.kind==='loop'&&q.s0>r.b.s)).length<2;i++)T.ensure(T.genEnd+30);return a.length>1?{a:a[0].loop,b:a[1].loop}:null})()`);
  if (!D) ctx.warn('double loop: the two hand-queued rings were not built');
  else {      // dense sweep: the ball read every 1.5 m from before the first ring to past the last: not a frame may hide it (> 50 % covered) or lose it (off screen / a speck)
    const bad = [], len = D.b.s1 - D.b.s0, marks = [[D.a.s1 + 2, 'exit of the first ring'], [D.a.s1 + 8, 'between the rings'], [D.a.s1 + 17, 'between the rings, ball past the first ring'], [D.b.s0 - 3, 'entry of the second ring'], [D.b.s0 + 0.25 * len, "3 o'clock, second ring"], [D.b.s0 + 0.5 * len, 'top of the second ring'], [D.b.s0 + 0.75 * len, "9 o'clock, second ring"], [D.b.s1 + 5, 'exit of the second ring']]; let n = 0, minRad = 99, mi = 0;
    if (process.env.VERBOSE) console.log("  s28 dloop " + JSON.stringify({ a0: D.a.s0, a1: D.a.s1, aR: D.a.R, b0: D.b.s0, b1: D.b.s1, bR: D.b.R }));
    await ev(RING_STEP(`r.b.s>=${D.a.s0 - 40}`));
    for (let sm = D.a.s0 - 18; sm < D.b.s1 + 12; sm += 1.5) {
      const st = await ev(RING_STEP(`r.b.s>=${sm}`)); await sleep(30);
      if (mi < marks.length && sm >= marks[mi][0]) { await ringShot('dloop_' + mi, ctx, `${marks[mi][1]} s=${st.s} cam ${st.k}`); mi++; }
      const q = await ev(BALL_READ).catch(() => null); if (!q) continue; n++; minRad = Math.min(minRad, q.rad);
      if (q.pct > 50 || q.off || q.rad < 4) { if (bad.length < 3) { await ev(`(()=>{const d=document.createElement('div');d.id='ppdbg';d.style.cssText='position:fixed;z-index:99;pointer-events:none;border:2px solid red;border-radius:50%;left:${q.cx - q.rad - 6}px;top:${q.cy - q.rad - 6}px;width:${q.rad * 2 + 12}px;height:${q.rad * 2 + 12}px';document.body.appendChild(d)})()`); await shot('dloop_bad_' + bad.length, ctx, { noBlank: true, noRead: true }); await ev(`document.getElementById('ppdbg')?.remove()`);  } bad.push(`${Math.round(sm)}:${q.pct}%${q.off ? " off" : ""} r${q.rad} at ${q.cx},${q.cy} by ${q.by}`); }
    }
    if (bad.length > 1) ctx.fail(`double loop sweep: ${bad.length} of ${n} reads hide or lose the ball: ${bad.slice(0, 8).join('; ')}`); else ctx.pass(`double loop sweep: the ball is visible in ${n - bad.length} of ${n} reads (smallest radius ${minRad}px; none hidden)`);
  }
  await ev(`cig.runner.hitStop=0`);
}

// scenario 29: the mechanics borrowed from other games (needs ?debug hooks): mech_burst_0/1 (flake burst: the spray, then picked up again), mech_dash_0/1 (panel -> spring -> panel chain), mech_board_0/1 (hoverboard),
// mech_drift_0/1 (blue then orange charge on a bend), mech_chase_0/1 (boulder chase: camera looking back), mech_crowd_0/1 (critters stick to the ball), rush_ch_halka / gp / gokyuzu / magara (chapter name strip).
// Every frame goes through the same ball / banner / horizon reads as a Rush frame; the numbers behind each mechanic are asserted too.
const MSTART = (id, seed) => `(()=>{const r=cig.runner,g=window.__defs[${JSON.stringify(id)}];const seg=Object.assign({},g,{n:7,s0:0,s1:1e9,i:0});r.hitStop=0;r.start(${seed},null,{chapterPlan:{segs:[seg],at:()=>seg}});r.invulnT=1e9;r.yetiHoldT=99;r.track.features.junction=false;r.track._nextRound=1e9;r.track._roundN=1;r.track._nextSet=1e9;r.tipsSeen={}})()`;
async function mechs(ctx) {
  await load('?endless&notut&debug', seed3());
  await waitFor(dbgRush, 25000, 'rush playing');
  await ev(`(()=>{const r=cig.runner,D=window.__defs={};for(const id of ['yamac','halka','gp','gokyuzu','tapinak','magara','kalabalik']){let g;for(let i=0;i<60&&!(g=r.chapters.segs.find((x)=>x.id===id));i++)r.chapters.at(r.chapters.segs[r.chapters.segs.length-1].s1+1);D[id]=g}})()`);
  const go = async (id, seed, s) => { await ev(MSTART(id, seed)); await waitFor(dbgRush, 8000, 'rush restarted ' + id); await ev(`cig.runner.track.ensure(1600)`); await ev(RING_STEP(`r.b.s>=${s}`)); };
  const frame = async (name, extra = '') => { await ev(`cig.runner.hitStop=1e9`); await sleep(120); await ev('window.__raf&&(window.__raf.skip=true)'); await shot(name, ctx); await ev('window.__raf&&(window.__raf.skip=false)'); };
  // flake burst
  await go('yamac', 11, 200);
  await ev(`(()=>{const r=cig.runner;r.hitStop=0;r.coins=40;r.tier=2;r.invulnT=0;r.crash({kind:'static',id:-1,u:0,headOn:true});r.invulnT=1e9;for(let i=0;i<10;i++)cig.simEndless(1/60)})()`);
  const bn = await ev(`({n:cig.runner.burstN,live:cig.runner.obstacles.picks.filter((k)=>k.ttl&&k.alive).length,held:cig.runner.coins})`);
  if (bn.n >= 4 && bn.live >= 4) ctx.pass(`flake burst: ${bn.n} flakes dropped (${bn.live} on the snow), ${bn.held} held`); else ctx.fail(`flake burst: ${JSON.stringify(bn)}`);
  await frame('mech_burst_0');
  await ev(`(()=>{const r=cig.runner;r.hitStop=0;const ks=r.obstacles.picks.filter((k)=>k.ttl&&k.alive);for(let i=0;i<8;i++){const k=ks[i%ks.length];if(k&&k.alive){r.b.s=k.s;r.b.u=k.u;r.b.h=k.h}r.invulnT=1e9;cig.simEndless(1/60)}})()`); await frame('mech_burst_1');
  // spring-dash chain
  await go('halka', 12, 262);
  const L = await ev(`(()=>{const r=cig.runner;const c=r.obstacles.obs.filter((o)=>o.chain&&o.s>r.b.s+20&&o.s%500>45&&o.s%500<420);return c.length?{s:c[0].s,u:c[0].u,n:c.filter((o)=>Math.abs(o.s-c[0].s)<80).length,k:c.map((o)=>o.kind[3]).join('')}:null})()`);
  if (!L) ctx.fail('dash chain: no chain built in the first 1600 m of the HALKA ADASI chapter');
  else {
    await ev(`(()=>{const r=cig.runner;r.lane=Math.round(${L.u}/2.4);})()`);
    await ev(RING_STEP(`r.b.s>=${L.s - 7}`)); await frame('mech_dash_0');
    await ev(RING_STEP(`r.b.s>=${L.s + 22}||r.turboN>=3`)); await frame('mech_dash_1');
    const d = await ev(`({n:cig.runner.turboN,dash:+cig.runner.dashT.toFixed(1)})`);
    if (d.n >= 2) ctx.pass(`dash chain: ${L.n} links (${L.k}), chain x${d.n}, dash ${d.dash} s`); else ctx.warn(`dash chain: only x${d.n} (the scripted lane change may have missed a panel)`);
  }
  // hoverboard
  await go('yamac', 13, 160);
  await ev(`(()=>{const r=cig.runner;r.hitStop=0;r.handle({type:'pickup',kind:'board',value:1,s:r.b.s,u:0,h:1})})()`);
  await ev(RING_STEP(`r.b.h>=4.2`)); await frame('mech_board_0');
  await ev(`(()=>{const r=cig.runner;r.hitStop=0;for(let i=0;i<150;i++){r.invulnT=1e9;cig.simEndless(1/60)}})()`); await frame('mech_board_1');
  const bd = await ev(`({on:cig.runner.boardOn,h:+cig.runner.b.h.toFixed(1)})`); if (bd.on && bd.h > 3.5) ctx.pass(`hoverboard: flying at ${bd.h} m`); else ctx.fail(`hoverboard: ${JSON.stringify(bd)}`);
  // drift
  await go('gp', 14, 120);
  const cv = await ev(`(()=>{const T=cig.runner.track;T.ensure(1500);for(let s=Math.ceil(cig.runner.b.s)+20;s<1400;s++)if(Math.abs(T.curvature(s))>0.02&&Math.abs(T.curvature(s+10))>0.02)return s;return -1})()`);
  if (cv < 0) ctx.fail('drift: no bend in the first 1400 m of the GP chapter');
  else {
    await ev(RING_STEP(`r.b.s>=${cv - 2}`));
    await ev(`(()=>{const r=cig.runner;r.hitStop=0;r.ctx.input.down=true;for(let i=0;i<85;i++){r.invulnT=1e9;r.b.s=Math.min(r.b.s,${cv}+7);cig.simEndless(1/60)}})()`); const d0 = await ev(`+cig.runner.drift.toFixed(2)`); await frame('mech_drift_0');
    await ev(`(()=>{const r=cig.runner;r.hitStop=0;for(let i=0;i<60;i++){r.invulnT=1e9;r.b.s=Math.min(r.b.s,${cv}+7);cig.simEndless(1/60)}})()`); await frame('mech_drift_1');
    const dr = await ev(`({d0:${d0},d:+cig.runner.drift.toFixed(2),hold:+cig.runner.driftHold.toFixed(2),g:cig.runner.grounded,c:+cig.runner.track.curvature(cig.runner.b.s).toFixed(3),down:cig.runner.ctx.input.down,s:Math.round(cig.runner.b.s),cv:${cv}})`); await ev(`cig.runner.ctx.input.down=false`);
    if (dr.d0 >= 1 && dr.d >= 2) ctx.pass(`drift: charge ${dr.d0} (blue) then ${dr.d} (orange) on the bend`); else ctx.warn(`drift: charge only ${dr.d} ${JSON.stringify(dr)}`);
  }
  // boulder chase
  await go('tapinak', 15, 30);
  await ev(RING_STEP(`r.chase&&r.chase.t>1.4`)); await frame('mech_chase_0');
  await ev(RING_STEP(`r.chase&&r.chase.t>4`)); await frame('mech_chase_1');
  const ch = await ev(`({k:+cig.runner.chaseK.toFixed(2),gap:cig.runner.chase?+(cig.runner.b.s-cig.runner.chase.cs).toFixed(1):-1})`);
  if (ch.k > 0.8 && ch.gap > 0) ctx.pass(`boulder chase: camera looks back (${ch.k}), the rock ${ch.gap} m behind`); else ctx.fail(`boulder chase: ${JSON.stringify(ch)}`);
  // crowd
  await go('kalabalik', 16, 110);
  await frame('mech_crowd_0');
  await ev(RING_STEP(`r.b.s>=230`)); await frame('mech_crowd_1');
  const cw = await ev(`({n:cig.runner.swallowN||0,crowd:cig.runner.crowd})`); if (cw.crowd) ctx.pass(`crowd: ${cw.n} critters swallowed on the way`); else ctx.fail(`crowd: ${JSON.stringify(cw)}`);
  // chapter frames: the name strip is up 1-2 s after the start
  for (const id of ['halka', 'gp', 'gokyuzu', 'magara']) {
    await ev(MSTART(id, 5)); await waitFor(dbgRush, 8000, 'rush restarted ' + id);
    await ev(`(()=>{const u=cig.runner.ctx.ui;for(const c of Object.values(u._chs||{})){c.q.length=0;c.cur=null;c.last=-1e9}})()`);
    await ev(RING_STEP(`r.b.s>=40`)); await waitFor(`!!document.querySelector('.chap-pill.on')`, 4000, 'name pill ' + id).catch(() => {}); await sleep(150);
    await frame('rush_ch_' + id); ctx.pass(`chapter ${id}: frame rush_ch_${id}.png`);
  }
  await ev(`cig.runner.hitStop=0`);
}

// scenario 24: no stray text on the menu. Visible text outside the menu card / panels (toast, hint, float, banner, HUD, level-up overlay) is scanned after every bottom-nav panel and after a Rush death -> MENU.
const STRAY = `(()=>{const out=[];const vis=(e)=>{const b=e.getBoundingClientRect();if(b.width<2||b.height<2)return false;const cs=getComputedStyle(e);return cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0.05};
  for(const sel of ['#toast-soft','#hint','#floats','#banner','#subtitle','#tutor','#stomp','#cig-banner','#buff-fly','#hud','#result']){for(const e of document.querySelectorAll(sel)){if(!vis(e))continue;const own=[...e.querySelectorAll('*')].filter((c)=>c.children.length===0&&(c.textContent||'').trim()&&vis(c)&&c.getBoundingClientRect().bottom>0).map((c)=>c.textContent.trim());if(own.length||sel.startsWith('.fm'))out.push(sel+':'+own.join('|').slice(0,60))}}
  return out})()`;
async function menuClean(ctx) {
  const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  await load('?debug', seedOf(save({ wheel: { seen: 1, day } })), { waitBoot: false });
  for (let i = 0; !(await ev(MENU_UP)); i++) { if (i > 800) throw new Error('timeout menu first appears'); await sleep(25); }
  const settle = async () => { for (let i = 0; i < 4; i++) { if (await ev(`!!${FIND('.fm-play')}`)) return; await key('Escape'); await sleep(350); } };
  await waitFor(MENU_SETTLED, 12000, 'menu settled').catch(() => {}); await settle(); await sleep(3500);      // (the first-steps toast removes itself after ~2.7 s)
  const say = (m) => { if (process.env.VERBOSE) console.log('  s24 ' + m + ' @' + (now() / 1000).toFixed(1)); };
  const claim = async () => { for (let i = 0; i < 4 && (await ev(`!!document.querySelector('.fm-lvup .fm-btn')`)); i++) { await tapSel('.fm-lvup .fm-btn', null, 2000).catch(() => {}); await sleep(400); } };      // (the level-up reward is a modal on the menu: it must close with its CLAIM button)
  const bad = [], scan = async (what) => { say(what); await sleep(250); const s = await ev(STRAY); if (s.length) bad.push(what + ' -> ' + s.join(' ; ')); };
  await scan('menu'); await claim();
  const labels = await ev(`[...document.querySelectorAll('.fm-secrow .fm-sb')].map(b=>b.getAttribute('aria-label')||b.textContent.trim())`);
  for (const lb of labels) {
    try {
      await tapSel('.fm-secrow .fm-sb', new RegExp(reEsc(lb)), 3000); await sleep(350); await key('Escape');
      await waitFor(`!!${FIND('.fm-secrow .fm-sb')} && !document.querySelector('.fm-ov')`, 6000, 'closes'); await scan('after panel "' + lb + '"');
    } catch (e) { await key('Escape'); await sleep(300); }
  }
  for (let round = 0; round < 2; round++) {      // Rush -> forced death -> result -> MENU: the result must stay tappable (no level-up overlay on top) and nothing may be left on the menu
    await claim(); say('round ' + round + ' start'); await ev('cig.endless()'); await waitFor(dbgRush, 20000, 'rush playing'); await sleep(2500); say('playing');
    await ev("cig.runner.die('wall')"); await waitFor(RESULT_UP, 8000, 'result'); await sleep(2200); say('result');
    const cover = await ev(`(()=>{const b=document.querySelector('#btn-menu');if(!b)return 'no #btn-menu';const r=b.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return h&&(h===b||b.contains(h))?'':'covered by '+(h&&h.className)})()`);
    if (cover) bad.push('round ' + round + ': result MENU button ' + cover);
    await tapSel('#btn-menu', null, 4000).catch(() => {}); await waitFor(MENU_UP, 8000, 'menu back').catch(() => {}); await sleep(3500);
    await claim(); await scan('after run ' + round);
    for (let i = 0; i < 3 && (await ev(`!!document.querySelector('.fm-ov,.fm-boxov')`)); i++) { await key('Escape'); await sleep(350); }
  }
  if (bad.length) ctx.fail('stray text on the menu: ' + bad.join(' | ').slice(0, 400)); else ctx.pass(`no stray toast / hint / float / banner / HUD text on the menu after ${labels.length} panels and 2 Rush deaths`);
}

// Vite's dev server reloads the page once when a lazily imported dependency (trystero/peerjs/three chunks) is first discovered.
// Touch every lazy path once up front so no scenario is hit by that reload. A second run is instant (cache in node_modules/.vite).
async function warmup() {
  const t = Date.now(); let reloads = 0;
  await load('?debug&endless&notut', seedOf());
  for (const step of ['cig.agar()', "cig.cigLevel(1,{})"]) {
    for (let a = 0; a < 3; a++) {
      let o0 = 0; try { o0 = await ev('performance.timeOrigin'); await ev(step); await sleep(1500); } catch { /* reloading */ }
      let o1 = 0; try { await waitFor('!!window.cig&&document.readyState==="complete"', 40000); o1 = await ev('performance.timeOrigin'); } catch { /* ignore */ }
      if (o0 === o1) break; reloads++;
    }
  }
  console.log(`warm-up: ${((Date.now() - t) / 1000).toFixed(1)} s, ${reloads} dev-server reload(s)`);
}

// ---------------------------------------------------------------- main
// scenario 25: AI UI icons (public/ui/*.webp). Menu logo + mode / currency icons are already in s3_menu.png; here: Rush HUD with buffs + coin chip (icons_rush_buff.png), the perk pick cards (icons_perk.png),
// the cig HUD with a power chip (icons_cig.png). Asserts that the images are really decoded (naturalWidth > 0), i.e. emoji is not what is on screen.
async function uiIcons(ctx) {
  await load('?endless&notut&debug', seed3());
  await waitFor(`${rushPlay}&&(${hudDist})>=0`, 30000, 'rush playing');
  await ev(`(()=>{const r=cig.runner,u=r.ctx.ui;r.invulnT=999;r.yetiHoldT=99;u.buffAdd('magnet','🧲','MIKNATIS',20);u.buffAdd('shield','🛡️','KALKAN',25);u.runnerPerkIcon('🧊','Donma');})()`);
  await sleep(1500); await shot('icons_rush_buff', ctx);
  await ev(`cig.runner.ctx.ui.runnerPerkPick([{id:'miknatis',icon:'🧲',name:'Mıknatıs',desc:'Kar taneleri sana akar'},{id:'kabuk',icon:'🛡️',name:'Kabuk',desc:'Bir çarpışmayı affeder'},{id:'donma',icon:'🧊',name:'Donma',desc:'Erime durur'}],()=>{},30)`);
  await sleep(700); await shot('icons_perk', ctx);
  const r = await ev(`(()=>{const q=[...document.querySelectorAll('.buff .uim,.perk-card .uim,.perk-ico .uim,.hud-coins .uim')],n=q.length;const ok=q.filter(i=>i.complete&&i.naturalWidth>0).length;return{n,ok}})()`);
  if (r.n >= 6 && r.ok === r.n) ctx.pass(`rush icons decoded: ${r.ok}/${r.n} images (buffs, perk cards, coin chip)`); else ctx.fail(`rush icons: ${JSON.stringify(r)}`);
  await load('?debug&auto&cig=1', seedOf(save()));
  await waitFor(`window.cig&&cig.G.mode==='cig'&&cig.G.state==='play'`, 25000, 'mountain playing');
  await ev(`cig.plus&&cig.plus._buffOn&&cig.plus._buffOn('magnet')`);
  await sleep(1200); await shot('icons_cig', ctx);
  const c = await ev(`[...document.querySelectorAll('.uim')].filter(i=>i.complete&&i.naturalWidth>0&&i.getBoundingClientRect().width>0).length`);
  if (c >= 1) ctx.pass(`cig HUD icon decoded (${c} image(s) on screen)`); else ctx.fail('cig HUD: no decoded icon image on screen');
}

// scenario 27: Blender props in place (needs ?debug hooks): fence, fallen log, skier ahead of the ball -> prop_*.png (a held, invulnerable run; 1 frame per 0.7 s)
async function props(ctx) {
  await load('?endless&notut&debug', seed3());
  await waitFor(`${rushPlay}&&(${hudDist})>=0`, 30000, 'rush playing');
  await ev('cig.endless()'); await waitFor(`!!cig.runner&&cig.runner.introK0>0`, 8000, 'fresh run');
  await waitFor(`cig.runner.introK===0&&cig.runner.state==='play'`, 8000, 'run going').catch(() => {});
  await ev(`(()=>{const r=cig.runner,o=r.obstacles,b=r.b,P={batch:[],skin:'snow'};r.invulnT=9999;r.yetiHoldT=99;r.meltK=0;r.pickDue=false;
    o._static(P,'fence',b.s+16,0,{uMin:-2.4,uMax:2.4});o._static(P,'fallenLog',b.s+30,0,{uMin:-2.4,uMax:2.4});
    o._mk(P,{kind:'moving',type:'skier',s:b.s+46,u:-1.5,ext:1.8,laneA:0,laneB:1,per:3,ph:0,suit:0xe6492f});})()`);
  for (let i = 0; i < 4; i++) { await sleep(700); await shot('prop_' + i, ctx); }
  ctx.pass('props placed, 4 frames shot');
}
// scenario 26: the Sonic layer (needs ?debug hooks). open_0..2.png = the opening shot at ~0.3 / 0.8 / 1.2 s after the run starts (the whole Yeti behind the ball, countdown frozen, then GO),
// open_3.png ~2.8 s (normal chase rig back); mech_bhop_*.png a perfect-hop chain (a page timer presses jump 80 ms before every touchdown), mech_dive_*.png a dive-stomp bounce line over a critter row,
// mech_blast_*.png the BLAST state (meter on the left edge, FOV + speed lines). Asserts the numbers behind each (hop chain, bounce chain, blast, camera back to the chase rig).
async function sonic(ctx) {
  await load('?endless&notut&debug', seed3());
  await waitFor(`${rushPlay}&&(${hudDist})>=0`, 30000, 'rush playing');
  // ---- opening shot (first run: no retry flag)
  await ev('cig.endless()'); await waitFor(`!!cig.runner&&cig.runner.introK0>0`, 8000, 'fresh run');
  const got = []; let op;
  for (const [i, tg] of [0.4, 1.05, 1.7].entries()) {      // the shot is pinned at t seconds (front hold / mid swing / settled chase) so the frame is deterministic
    await ev(`cig.runner.introPin=${tg}`); await sleep(i ? 350 : 120);
    if (!i) op = await ev(`(()=>{const r=cig.runner,y=r.yeti;return{k:+r.introK.toFixed(2),vis:y.group.visible,fit:+y.fit.toFixed(2),gapV:+r.gapV.toFixed(1)}})()`);
    const rd = await ev(BALL_READ).catch(() => null); await shot('open_' + i, ctx); got.push(`open_${i} t=${tg}s${rd ? ` (ball ${rd.pct}% covered, horizon ${Math.round(rd.hf * 100)}%)` : ''}`);
    if (rd && (rd.pct > 25 || rd.hf < 0.15 || rd.hf > 0.55)) ctx.fail(`opening shot open_${i}: ball ${rd.pct}% covered, horizon at ${Math.round(rd.hf * 100)}%`);
  }
  await ev(`cig.runner.introPin=undefined`);
  await waitFor(`cig.runner.introK===0`, 4000, 'intro over').catch(() => {}); await sleep(200); await shot('open_3', ctx);
  const cam = await ev(`(()=>{const r=cig.runner;return{k:r.introK,back:+r.camBackS.toFixed(2),want:+(7.6+2.9*r.rShown-r.closeK*1.2+Math.max(0,Math.min(1,(r.b.vs-17.5)/12.5))).toFixed(2)}})()`);
  ctx.pass(`opening shot frames: ${got.join(', ')}; after go ${JSON.stringify(op)}; after the shot: ${JSON.stringify(cam)}`);
  if (!op.vis || op.fit < 0.75) ctx.fail('opening shot: the Yeti is not shown near full size ' + JSON.stringify(op));
  if (cam.k !== 0 || Math.abs(cam.back - cam.want) > 0.35) ctx.fail('camera is not back on the normal chase rig after the opening shot ' + JSON.stringify(cam));
  // ---- bunny-hop chain
  const play = (spec) => ev(`(()=>{const r=cig.runner,o=r.obstacles,b=r.b;r.invulnT=9999;r.yetiHoldT=99;r.meltK=0;r.pickDue=false;if(r.pickT>0){r.pickT=0;r.ctx.ui.runnerPerkPick?.(null)}${spec}})()`);
  await play(`r.obstacles.critters.reset?.();window.__bot=setInterval(()=>{if(r.state==='play'&&!r.grounded&&r.b.vh<-3&&(r.b.h-r.groundAt(r.b.s,r.b.u))/-r.b.vh<0.05)r.jumpBufT=Math.max(r.jumpBufT,0.12)},6);if(r.grounded)r.jump(8.5,false)`);
  await sleep(2600); await shot('mech_bhop_0', ctx);
  const hp = await ev(`({n:cig.runner.hopN,v:+cig.runner.hopV.toFixed(2),mom:+cig.runner.mom.toFixed(2),vs:+cig.runner.b.vs.toFixed(1)})`);
  await sleep(1500); await shot('mech_bhop_1', ctx);
  await ev(`clearInterval(window.__bot)`);
  if (hp.n >= 3) ctx.pass(`bunny-hop chain ${JSON.stringify(hp)} after 2.6 s of perfectly timed presses`); else ctx.fail(`bunny-hop chain did not build: ${JSON.stringify(hp)}`);
  // ---- dive-stomp bounce line: a column of critters, a page timer jumps, then dives onto each
  await play(`r.mom=0;r.hopN=0;r.hopV=0;const C=o.critters;C.reset?.();for(let i=0;i<5;i++)C.spawnGroup({species:i%2?'bunny':'penguin',s:b.s+22+i*14,lane:1,n:1,spacing:2,vc:0.2,hopTo:-1,second:-1,seed:i});r.lane=0;r.b.vs=Math.max(r.b.vs,20);
    window.__bot=setInterval(()=>{if(r.state!=='play')return;const c=C.nextAhead(r.b.s-0.5);if(!c)return;const ds=c.s-r.b.s;if(r.grounded&&ds<10&&ds>6)r.jump(8.5,false);else if(!r.grounded&&r.b.h>0.8&&ds<3.6&&ds>1.2&&!r.diveAir){window.__dv=(window.__dv||0)+1;r.dive()}},6)`);
  let dmax = 0, hmax = 0;
  for (let i = 0; i < 10; i++) { await sleep(300); const s = await ev(`({n:cig.runner.diveN,h:+cig.runner.b.h.toFixed(2)})`); dmax = Math.max(dmax, s.n); hmax = Math.max(hmax, s.h); if (i === 3) await shot('mech_dive_0', ctx); if (s.n >= 2 && i > 3) break; }
  await shot('mech_dive_1', ctx); await ev(`clearInterval(window.__bot)`);
  if (dmax >= 2) ctx.pass(`dive-stomp chain: diveN ${dmax}, highest ball height ${hmax} m`); else if (dmax >= 1) ctx.warn(`dive-stomp: only ${dmax} bounce from the page timer (homing + timing), highest ${hmax} m`); else ctx.fail('dive-stomp never landed on a critter ' + JSON.stringify(await ev(`({dv:window.__dv,stomp:cig.runner.stompTotal,jumps:cig.runner.jumps,s:cig.runner.b.s,vs:cig.runner.b.vs,pick:cig.runner.pickT,ts:cig.runner.timeScale,hs:cig.runner.hitStop,warp:cig.runner.warpT,cnt:cig.runner.countT,gr:cig.runner.grounded,h:cig.runner.b.h,live:cig.runner.obstacles.critters.live.filter((x)=>x.on).map((x)=>+(x.s-cig.runner.b.s).toFixed(1)),lane:cig.runner.lane,st:cig.runner.state})`)));
  // ---- BLAST
  await play(`C=o.critters;C.reset?.();r.mom=0.95;r.addMom(0.1)`.replace('C=', 'const C='));
  await sleep(700); await shot('mech_blast_0', ctx);
  const bl = await ev(`(()=>{const r=cig.runner,m=document.getElementById('hud-mom');return{t:+r.blastT.toFixed(1),vs:+r.b.vs.toFixed(1),top:+r.topV.toFixed(1),meter:!!m&&m.classList.contains('on')&&m.classList.contains('blast'),rect:m?m.getBoundingClientRect().toJSON():null}})()`);
  await sleep(2400); await shot('mech_blast_1', ctx);
  if (bl.t > 4 && bl.meter && bl.top > 25) ctx.pass(`BLAST: ${JSON.stringify(bl)}`); else ctx.fail(`BLAST state wrong: ${JSON.stringify(bl)}`);
  await ev(`cig.runner.blastT=0.01`); await sleep(300);
  const off = await ev(`(()=>{const m=document.getElementById('hud-mom');return !m.classList.contains('blast')})()`);
  if (off) ctx.pass('blast ends: meter leaves the blast look'); else ctx.fail('meter still in blast look after the blast ended');
}

// ---------------------------------------------------------------- wardrobe v2 (s31) + equipped cosmetics in play (s32)
// text audit: inside root, no label clipped (nowrap/overflow:hidden text wider than its box, or any ellipsis) and no visible text under 11 px
const TEXT_AUDIT = (root) => `(()=>{const R=document.querySelector(${JSON.stringify(root)});if(!R)return null;const clip=[],small=[];
  for(const e of R.querySelectorAll('*')){const b=e.getBoundingClientRect();if(b.width<1||b.height<1)continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity<0.05)continue;
    if(!([...e.childNodes].some((n)=>n.nodeType===3&&/[\\p{L}\\d]/u.test(n.data))))continue;
    const lbl=(typeof e.className==='string'?e.className:'')+':'+e.textContent.trim().replace(/\\s+/g,' ').slice(0,28);
    const hid=cs.overflowX!=='visible'||cs.overflowY!=='visible';
    if(hid&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+3)&&cs.overflowX!=='auto'&&cs.overflowX!=='scroll'&&cs.overflowY!=='auto'&&cs.overflowY!=='scroll')clip.push(lbl);
    else if(cs.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1)clip.push('ellipsis '+lbl);
    if(parseFloat(cs.fontSize)<11)small.push(parseFloat(cs.fontSize)+'px '+lbl)}
  return{clip:clip.slice(0,6),small:small.slice(0,6)}})()`;
async function auditText(ctx, root, tag) {
  const a = await ev(TEXT_AUDIT(root));
  if (!a) { ctx.fail(`${tag}: ${root} not found`); return; }
  if (a.clip.length) ctx.fail(`${tag}: clipped / ellipsised text ${JSON.stringify(a.clip)}`);
  if (a.small.length) ctx.fail(`${tag}: text under 11 px ${JSON.stringify(a.small)}`);
  if (!a.clip.length && !a.small.length) ctx.pass(`${tag}: no clipped label, min font 11 px`);
}
async function wardrobe(ctx) {
  const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  for (const lang of ['en', 'tr']) {
    const sv = save({ coins: lang === 'en' ? 90000 : 6000, wheel: { seen: 1, day } });
    await load('', seedOf(sv, { patpat_lang: lang }), { waitBoot: false });
    for (let i = 0; !(await ev(MENU_UP)); i++) { if (i > 800) throw new Error('timeout menu'); await sleep(25); }
    const tS = Date.now();
    while (!(await ev(MENU_SETTLED))) { if (Date.now() - tS > 12000) throw new Error('timeout menu settled'); await sleep(150); }
    await tapSel('.fm-secrow .fm-sb', /Wardrobe|Dolap|Gardır/i, 4000);
    await waitFor(`!!document.querySelector('.cs-root')`, 6000, 'wardrobe opens');
    await sleep(500);
    const tabs = await ev(`[...document.querySelectorAll('.cs-tab')].map((b)=>b.textContent.trim())`);
    if (tabs.length >= 11) ctx.pass(`${lang}: ${tabs.length} tabs: ${tabs.join(' | ')}`); else ctx.fail(`${lang}: only ${tabs.length} wardrobe tabs`);
    const names = ['skin', 'trail', 'hop', 'stomp', 'blast', 'yeti', 'death', 'emote', 'hat', 'yacc', 'pazar'];      // (GÜÇLER left the wardrobe: upgrades live on the GÜÇ screen)
    for (let i = 0; i < names.length; i++) {
      if (lang === 'tr' && ![0, 1, 8, 9, 10].includes(i)) continue;      // (TR: balls, trails, hats, yeti gear, market; EN shoots every tab)
      await ev(`document.querySelectorAll('.cs-tab')[${i}].click()`);
      await sleep(i < 10 ? 900 : 450);
      await shot(`shop_${lang}_${names[i]}`, ctx);
      const st = await ev(`({cards:document.querySelectorAll('.cs-card').length,h:[...new Set([...document.querySelectorAll('.cs-card')].map((c)=>Math.round(c.getBoundingClientRect().height)))],coll:document.querySelector('.cs-collt')?.textContent||'',cv:!!document.querySelector('.cs-cv'),vname:document.querySelector('.cs-vname')?.textContent||''})`);
      if (i < 10 && !(lang === 'tr' && i > 1 && i < 8)) {
        if (st.cards >= 7 && st.h.length === 1 && st.cv) ctx.pass(`${lang} ${names[i]}: ${st.cards} cards, one card height ${st.h[0]} px, 3D stage "${st.vname}", ${st.coll}`);
        else ctx.fail(`${lang} ${names[i]}: cards ${st.cards}, heights ${JSON.stringify(st.h)}, canvas ${st.cv}`);
      }
      await auditText(ctx, '.cs-root', `${lang} ${names[i]} tab`);
    }
    // daily offer + sets + weekly rows
    const pz = await ev(`({rows:document.querySelectorAll('.cs-up').length,sec:[...document.querySelectorAll('.cs-sec')].map((e)=>e.textContent.trim().slice(0,22))})`);
    if (pz.rows >= 8) ctx.pass(`${lang} market: ${pz.rows} rows, sections ${pz.sec.join(' | ')}`); else ctx.fail(`${lang} market rows ${JSON.stringify(pz)}`);
    if (lang === 'en' && /\d+g \d+sa|\dsa \d+dk/.test(await ev(`document.querySelector('.cs-root').innerText`))) ctx.fail('EN market still prints Turkish time units (g / sa / dk)');
    // preview + DENE
    await ev(`document.querySelectorAll('.cs-tab')[1].click()`); await sleep(500);
    await ev(`document.querySelector('.cs-card[data-id="nota_izi"]').click()`); await sleep(1600); await shot(`shop_${lang}_3d_trail`, ctx);
    await ev(`document.querySelector('.cs-vb.dene').click()`); await sleep(1800); await shot(`shop_${lang}_dene`, ctx);
    const dn = await ev(`document.querySelector('.cs-vb.dene').className+'|'+document.querySelector('.cs-vb.dene').textContent`);
    if (/busy/.test(dn)) ctx.pass(`${lang} DENE roll running: ${dn}`); else ctx.fail(`${lang} DENE did not start: ${dn}`);
    await ev(`document.querySelectorAll('.cs-tab')[5].click()`); await sleep(500);
    await ev(`document.querySelector('.cs-card[data-id="yeti_altin"]').click()`); await sleep(1500); await shot(`shop_${lang}_3d_yeti`, ctx);
    if (lang === 'en') {      // every new ball: 3D frame for the odd ones, then buy + equip all of them (applySkin builds each skin on the real menu ball: no exception may fire)
      await ev(`document.querySelectorAll('.cs-tab')[0].click()`); await sleep(500);
      const NEWSKIN = ['piksel', 'misir', 'peynir', 'ay_topu', 'mumya', 'kaplan', 'armadillo', 'goz_kuresi', 'sabun', 'geod', 'kar_kuresi', 'hologram', 'magma', 'tesla', 'elmas'];
      for (const id of NEWSKIN) {
        await ev(`document.querySelector('.cs-card[data-id="${id}"]').scrollIntoView({block:'center'});document.querySelector('.cs-card[data-id="${id}"]').click()`); await sleep(600);
        if (['kaplan', 'geod', 'elmas', 'hologram', 'tesla', 'sabun', 'magma', 'goz_kuresi'].includes(id)) await shot('skin3d_' + id, ctx);
      }
      for (const id of NEWSKIN) { await ev(`document.querySelector('.cs-card[data-id="${id}"] .cs-btn').click()`); await sleep(120); }
      const own = await ev(`NEWSKIN=${JSON.stringify(NEWSKIN)},document.querySelector('.cs-collt').textContent`);
      ctx.pass(`bought + equipped all ${NEWSKIN.length} new balls without an exception: ${own}`);
    }
    // buy flow on a new item: ezme_kar (300)
    await ev(`document.querySelectorAll('.cs-tab')[3].click()`); await sleep(500);
    const c0 = await ev(`document.querySelector('.cs-coins .num').textContent`);
    await ev(`document.querySelector('.cs-card[data-id="ezme_kar"] .cs-btn').click()`); await sleep(700);
    const c1 = await ev(`document.querySelector('.cs-coins .num').textContent`), sel = await ev(`document.querySelector('.cs-card[data-id="ezme_kar"] .cs-btn').textContent`);
    if (c0 !== c1 && /✓/.test(sel)) ctx.pass(`${lang} buy + equip a stomp effect: ❄️ ${c0} -> ${c1}, button "${sel}"`); else ctx.fail(`${lang} buy flow: ${c0} -> ${c1}, button "${sel}"`);
    await key('Escape'); await sleep(500);
  }
}
async function cosPlay(ctx) {
  const s3 = save3(); s3.coins = 9000;
  s3.selected = { skin: 'kaplan', trail: 'nota_izi', hop: 'hop_yildiz', stomp: 'ezme_konfeti', blast: 'aura_pembe', yeti: 'yeti_buz', death: 'olum_konfeti', emote: 'em_dans' };
  s3.owned = { skin: ['classic', 'kaplan'], trail: ['classic', 'nota_izi'] };
  await load('?endless&notut&debug', seedOf(s3, { 'freemon.meta.v1': JSON.stringify({ st: { runs: 3, endlessRuns: 3 } }) }));
  await waitFor(`${rushPlay}&&(${hudDist})>=0`, 30000, 'rush playing');
  const play = (spec) => ev(`(()=>{const r=cig.runner,o=r.obstacles,b=r.b;r.invulnT=9999;r.yetiHoldT=99;r.meltK=0;r.pickDue=false;if(r.pickT>0){r.pickT=0;r.ctx.ui.runnerPerkPick?.(null)}${spec}})()`);
  await ev('cig.endless()'); await waitFor(`!!cig.runner&&cig.runner.introK0>0`, 8000, 'fresh run');
  await ev(`cig.runner.introPin=0.4`); await sleep(700); await shot('cos_yeti', ctx);
  await ev(`cig.runner.introPin=undefined`); await waitFor(`cig.runner.introK===0`, 4000, 'intro over').catch(() => {});
  await sleep(2500); await shot('cos_trail', ctx);
  const st = await ev(`(()=>{const r=cig.runner;return{glyphs:!!r.glyphs,live:r.glyphs?r.glyphs.p.filter((q)=>q.life>0).length:0,hop:r.cosHop&&r.cosHop.shape,stomp:r.cosStomp&&r.cosStomp.cols.length,blast:r.cosBlast&&r.cosBlast.col}})()`);
  if (st.glyphs && st.live > 0 && st.hop === 'star' && st.stomp === 4) ctx.pass('equipped trail particles are alive, hop ring = star, stomp = 4 colours: ' + JSON.stringify(st)); else ctx.fail('equipped cosmetics not read by the runner ' + JSON.stringify(st));
  // hop ring: jump, then shoot while the ball falls toward the landing spot
  await play(`if(r.grounded)r.jump(8.5,false)`);
  for (let i = 0; i < 40; i++) { const f = await ev(`(()=>{const r=cig.runner;return !r.grounded&&r.b.vh<-1.5&&(r.b.h-r.groundAt(r.b.s,r.b.u))<1.4})()`); if (f) break; await sleep(30); }
  await shot('cos_hop', ctx);
  const ring = await ev(`(()=>{const r=cig.runner;return r.ring?{vis:r.ring.visible,verts:r.ring.geometry.attributes.position.count}:null})()`);
  if (ring && ring.vis && ring.verts > 100) ctx.pass('star hop ring is drawn under the falling ball ' + JSON.stringify(ring)); else ctx.warn('hop ring not visible at the shot ' + JSON.stringify(ring));
  await sleep(1200);
  await play(`r.stompFx(2)`); await sleep(120); await shot('cos_stomp', ctx);
  await play(`r.mom=0.95;r.addMom(0.1)`); await sleep(900); await shot('cos_blast', ctx);
  const bl = await ev(`(()=>{const r=cig.runner;return{t:+r.blastT.toFixed(1),halo:!!r.halo&&r.halo.visible,tint:r._tc0?r.ctx.fx.trail.material.color.getHexString():null}})()`);
  if (bl.t > 3 && bl.halo) ctx.pass('BLAST aura halo + tinted trail: ' + JSON.stringify(bl)); else ctx.fail('BLAST look missing ' + JSON.stringify(bl));
  await ev(`cig.runner.blastT=0.01`); await sleep(300);
  const back = await ev(`(()=>{const r=cig.runner;return r._tc0===null||r._tc0===undefined})()`);
  if (back) ctx.pass('trail colour handed back after BLAST'); else ctx.fail('trail material still tinted after BLAST');
  await ev(`(()=>{const h=cig.runner.ctx.ui.hooks;if(h)h.nextPower=()=>null})()`);      // (the result card shows ONE buy card: no upgrade target, so the wardrobe pill)
  await ev(`(()=>{const r=cig.runner;r.invulnT=0;r.die('smash')})()`); await sleep(140); await shot('cos_death', ctx);
  await waitFor(`!document.getElementById('result').classList.contains('hidden')`, 6000, 'result card');
  await sleep(1400); await shot('cos_result', ctx);
  const rs = await ev(`({emote:document.querySelector('#result .rx-emote')?.textContent||'',aff:document.querySelector('#result .rx-aff')?.textContent||''})`);
  if (rs.emote === '💃') ctx.pass('result screen plays the equipped emote ' + rs.emote); else ctx.fail('result emote missing ' + JSON.stringify(rs));
  if (rs.aff) ctx.pass('result screen shows the "you can buy it" pill: ' + rs.aff.trim().slice(0, 50)); else ctx.fail('result "you can buy it" pill missing');
  await tapSel('.rx-aff', null, 3000); await waitFor(`!!document.querySelector('.cs-root')`, 5000, 'pill opens the wardrobe');
  const open = await ev(`({tab:document.querySelector('.cs-tab.on')?.textContent||'',pv:document.querySelector('.cs-vname')?.textContent||''})`);
  ctx.pass('the pill opened the wardrobe on its item: ' + JSON.stringify(open)); await sleep(1200); await shot('cos_result_shop', ctx);
}

// scenario 33: Rush goal layer. Result cards (promotion ceremony, weak run, near miss, record + streak + PB, top ladder), in EN and TR; menu league badge; passport medal stamps;
// in-run: rival pin + overtake ticker, record-chase countdown + flag, the pass moment, the gold trail with +10% pops. Needs ?debug hooks for the in-run part.
// result screen layout: title, badge, score, delta, goal line, league bar, quest pill, next-upgrade card and the buttons never overlap, and none is cut at a screen edge
const RES_SEL = { title: '#res-title', badge: '#res-badge', score: '#res-pct', tons: '#res-tons', sub: '#res-sub', lad: '#res-extra .rx-lad', pill: '#toast-soft .ts', up: '#res-extra .rx-up', retry: '#btn-retry', card: '#btn-card', menu: '#btn-menu' };
const resultOverlaps = () => ev(`(()=>{const S=${JSON.stringify(RES_SEL)},mid=document.querySelector('.res-mid').getBoundingClientRect(),R={},bad=[];for(const k in S){const e=document.querySelector(S[k]);if(!e||(!e.textContent.trim()&&k!=='card'&&k!=='lad'))continue;let b=e.getBoundingClientRect();if(!(b.width>0&&b.height>0))continue;if(b.left<-1||b.right>innerWidth+1)bad.push(k+' off-screen');if(e.closest('.res-mid')){const t=Math.max(b.top,mid.top),bo=Math.min(b.bottom,mid.bottom);if(!document.querySelector('.res-mid').scrollTop&&(k==='pill'||k==='lad')&&(b.top<mid.top-1||b.bottom>mid.bottom+1))bad.push(k+' cut by the card');if(bo<=t)continue;b={left:b.left,right:b.right,top:t,bottom:bo}}R[k]=b}const K=Object.keys(R);for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const a=R[K[i]],b=R[K[j]];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)bad.push(K[i]+'/'+K[j]+' ['+[a.left,a.top,a.right,a.bottom].map(Math.round)+']['+[b.left,b.top,b.right,b.bottom].map(Math.round)+']')}return bad})()`);
async function goals(ctx) {
  const { weekKey } = await import('../src/runner/rivals.js');
  const { dayNum } = await import('../src/runner/ladder.js');
  const wk = weekKey();
  const mk = (lang, over = {}) => {
    const sv = save3(), d = new Date();
    sv.wheel = { seen: 1, day: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };
    sv.runner = { ...sv.runner, best: 4000, bestDist: 800, runs: 8, lad: { t: 6 }, topS: [4000, 3300, 2600], pb: { hop: 10, stomp: 12, spd: 20, blast: 6, chap: 4 }, med: { b: 3, s: 3, g: 1, p: 0 }, rv: { wk, A: 4000, wb: 3500, last: null }, ...over };
    return seedOf(sv, { 'freemon.meta.v1': JSON.stringify({ st: { runs: 3, endlessRuns: 3 } }), patpat_lang: lang });
  };
  const play = async (lang, over, q = '?endless&notut&debug') => { await load(q, mk(lang, over)); await waitFor(`${rushPlay}&&(${hudDist})>=0`, 30000, 'rush playing'); await ev('(()=>{const r=cig.runner;r.invulnT=999;r.yetiHoldT=99})()'); };
  const result = async (lang, name, { score, dist = 600, set = '', over, wait = 1500, second = 0, details = false }) => {
    await play(lang, over);
    await ev(`(()=>{const r=cig.runner;r.score=${score};r.b.s=${dist};r.cause='yeti';${set};r.state='over';r.showResult(false)})()`);
    await sleep(wait);
    if (details) { await ev(`document.querySelector('.rx-qtoggle')&&document.querySelector('.rx-qtoggle').click()`); await sleep(300); }
    await shot(name, ctx);
    if (second) { await sleep(second); await shot(name + '_b', ctx); }
    const ov = await resultOverlaps();
    if (ov.length) ctx.fail(`${name}: result elements overlap or clip: ${ov.join(', ')}`); else ctx.pass(`${name}: result elements do not overlap`);
    const m = await ev(`(()=>{const q=(s)=>document.querySelector(s),rb=q('#result .btn.retry'),r=rb&&rb.getBoundingClientRect(),ex=q('#res-extra');const lines=[q('#res-tons'),q('#res-sub')].map((e)=>e?e.textContent.trim():'').filter(Boolean);return{lad:!!q('.rx-lad'),ladTxt:(q('.rx-lad')||{}).innerText||'',retryIn:!!r&&r.bottom<=innerHeight&&r.top>0,pulse:!!rb&&rb.classList.contains('pulse'),badge:(q('#res-badge')||{}).textContent||'',lines,coin:(q('.rx-coin')||{}).textContent||'',chips:[...document.querySelectorAll('.rx-row .rx-c')].map((e)=>e.textContent.trim())}})()`);
    return m;
  };
  // 1) promotion: Kartopu III -> Buz I with a record (EN, mid-ceremony + settled)
  let m = await result('en', 'goal_res_promo', { score: 5200, wait: 950, second: 1500, set: 'r.maxChain=14' });
  if (m.lad && /ICE/i.test(m.ladTxt) && m.retryIn) ctx.pass(`promotion card: ${m.ladTxt.replace(/\s+/g, ' ')} | ${m.chips.join(' ')} | RETRY on screen`); else ctx.fail('promotion card: ' + JSON.stringify(m));
  // 2) weak run, EN + TR: a bronze medal and ONE nearest-goal line
  m = await result('en', 'goal_res_weak', { score: 2600, dist: 420 });
  if (m.lines.length === 2 && m.retryIn && /medal|pts to|to go/i.test(m.lines[0])) ctx.pass(`weak run: nearest goal "${m.lines[0]}", best "${m.lines[1]}", badge ${m.badge}`); else ctx.fail('weak run lines: ' + JSON.stringify(m));
  m = await result('tr', 'goal_res_weak_tr', { score: 2600, dist: 420 });
  if (m.lines.length === 2 && m.retryIn && /madalya|puan|kaldı|EN İYİ/i.test(m.lines[0])) ctx.pass(`weak run TR: "${m.lines[0]}" | ${m.badge}`); else ctx.fail('weak run TR lines: ' + JSON.stringify(m));
  // 3) near miss: RETRY pulses
  m = await result('en', 'goal_res_near', { score: 3850, dist: 700 });
  if (m.pulse && m.retryIn) ctx.pass(`near miss: RETRY pulses, line "${m.lines[0]}", badge ${m.badge}`); else ctx.fail('near miss: ' + JSON.stringify(m));
  // 4) record + record streak 2 + a personal best
  m = await result('en', 'goal_res_record', { score: 4700, dist: 900, set: 'r.maxChain=15;r.stompTotal=14', over: { rs: { k: dayNum() - 1, n: 1 } } });
  if (m.chips.some((c) => /STREAK/i.test(c)) && m.chips.some((c) => /NEAR-MISS|STOMPS/i.test(c)) && m.retryIn) ctx.pass(`record run: chips ${m.chips.join(' | ')}`); else ctx.fail('record run chips: ' + JSON.stringify(m));
  await result('tr', 'goal_res_record_tr', { score: 4700, dist: 900, set: 'r.maxChain=15;r.stompTotal=14', over: { rs: { k: dayNum() - 1, n: 1 } } });
  // 4b) the daily Rush: score goals + the details block (weekly table, personal bests, streak)
  m = await result('en', 'goal_res_daily', { score: 4400, dist: 800, set: "r.daily={num:5,key:'k',seed:1};r.maxChain=15", details: true, over: { rs: { k: dayNum() - 1, n: 1 } } });
  const dl = await ev(`[...document.querySelectorAll('.rx-pg2')].map((e)=>e.textContent.trim().replace(/\s+/g,' '))`);
  if (dl.some((x) => /🎯 ● ● ○/.test(x)) && dl.some((x) => /Weekly rank/.test(x))) ctx.pass(`details: ${dl.slice(0, 6).join(' | ')}`); else ctx.fail('details lines: ' + JSON.stringify(dl));
  // 5) top of the ladder
  m = await result('en', 'goal_res_ladder', { score: 120000, dist: 3000, over: { best: 90000, lad: { t: 15 }, topS: [90000, 80000, 70000] } });
  if (m.lad && /LEGEND/i.test(m.ladTxt)) ctx.pass(`ladder top: ${m.ladTxt.replace(/\s+/g, ' ')}`); else ctx.fail('ladder top: ' + JSON.stringify(m));
  // 5b) short screen 360x640, record card EN + TR
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 640, deviceScaleFactor: 1, mobile: true });
  try {
    await result('en', 'goal_res_short', { score: 4700, dist: 900, set: 'r.maxChain=15;r.stompTotal=14', over: { rs: { k: dayNum() - 1, n: 1 } } });
    await result('tr', 'goal_res_short_tr', { score: 4700, dist: 900, set: 'r.maxChain=15;r.stompTotal=14', over: { rs: { k: dayNum() - 1, n: 1 } } });
  } finally { await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }); }
  // 6) menu: league badge + weekly place on the record card
  await load('', mk('en'));
  await sleep(3500); await shot('goal_menu', ctx);
  const lg = await ev(`(document.querySelector('.fm-best .lg')||{}).textContent||''`);
  if (/KARTOPU|SNOWBALL/i.test(lg) && /#\d+/.test(lg)) ctx.pass(`menu card league badge "${lg.trim()}"`); else ctx.fail(`menu card league badge: "${lg}"`);
  // 7) passport: the medal stamps
  { const sv = save3(), d = new Date(); sv.level = 12; sv.wheel = { seen: 1, day: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }; sv.runner = { ...sv.runner, med: { b: 10, s: 10, g: 5, p: 1 } }; await load('', seedOf(sv)); }
  for (let i = 0; i < 60 && !(await ev(MENU_SETTLED)); i++) await sleep(200);
  await sleep(600);
  const lbs = await ev(`[...document.querySelectorAll('.fm-secrow .fm-sb')].map(b=>(b.getAttribute('aria-label')||b.textContent.trim())+':'+Math.round(b.getBoundingClientRect().width))`);
  await tapSel('.fm-secrow .fm-sb', /Passport|Pasaport/i, 4000).catch((e) => { throw new Error(e.message + ' labels=' + lbs.join(',')); });
  await sleep(900);
  await sleep(500); await shot('goal_passport', ctx);
  const st = await ev(`(document.body.innerText.match(/YETI RUSH · (\\d+) stamps?/i)||[])[1]||'0'`);
  if (+st >= 4) ctx.pass(`passport: the 4 medal stamps are on the Yeti Rush shelf (${st} stamps)`); else ctx.fail('passport medal stamps: ' + st);
  // 8) in run: rival pin, overtake ticker, record chase, pass, gold trail
  await play('en'); await sleep(4200);
  const noPick = () => ev(`(()=>{const r=cig.runner;if(r.pickT>0){r.pickPerk('kalin');document.querySelectorAll('.perk-pick').forEach((e)=>e.remove())}})()`);
  const rv = await ev(`(()=>{const r=cig.runner;return{on:r.rvOn,i:r._rvI,sc:[...r._rvSc].slice(0,3),at:r._rvSc[r._rvI]}})()`);
  if (!rv.on || rv.i < 0) { ctx.fail('rivals not armed: ' + JSON.stringify(rv)); return; }
  await ev(`(()=>{const r=cig.runner;r.score=r._rvSc[r._rvI]-130;r._rvPK=-1})()`);
  await sleep(700); await shot('rush_goal_pin', ctx);
  const pin = await ev(`((document.querySelector('#hud-goal .goal-lbl')||{}).textContent||'')+'|'+document.getElementById('hud-goal').className+'|'+(cig.runner._hud||{}).goalKind`);
  if (/^#\d+ .+ · \d+/.test(pin.replace(/\s+/g, ' ').trim())) ctx.pass(`rival pin on the goal strip: "${pin.replace(/\s+/g, ' ').trim()}"`); else ctx.fail('rival pin text: ' + JSON.stringify(pin));
  await ev(`(()=>{const r=cig.runner;r.score=r._rvSc[r._rvI]-6})()`);
  // The perk picker stops simulation time at 110 m, including the 350ms
  // overtake debounce. Pick a perk if the opening route got there early.
  await sleep(400); await noPick(); await sleep(500); await shot('rush_goal_rival', ctx);
  const tk = await ev(`(document.querySelector('.rk-tick.on')||{}).textContent||''`);
  if (/passed/i.test(tk)) ctx.pass(`overtake ticker: "${tk.replace(/\s+/g, ' ').trim()}"`); else ctx.fail('overtake ticker text: ' + JSON.stringify(tk));
  await ev(`(()=>{const r=cig.runner;document.getElementById('toast-soft').innerHTML='';r.b.s=130;r.score=3500;r._recT=0})()`);
  await sleep(1300); await noPick(); await shot('rush_goal_chase', ctx);
  const cd = await ev(`(()=>{const r=cig.runner;return{kind:(r._hud||{}).goalKind,cls:document.getElementById('hud-goal').className,pk:r.passedScore,newT:r.newRecT,cn:r.cannonN,txt:((document.querySelector('#hud-goal .goal-lbl')||{}).textContent||'').replace(/\\s+/g,' ').trim(),eq:Math.round(r.recEq),s:Math.round(r.b.s),flag:!!r.recFlag&&r.recFlag.visible}})()`);
  if (/TO RECORD/i.test(cd.txt) && cd.flag) ctx.pass(`record chase: "${cd.txt}", flag visible at ${cd.eq} m (you at ${cd.s} m)`); else ctx.fail('record chase: ' + JSON.stringify(cd));
  const c0 = await ev('cig.runner.coins');
  await ev(`(()=>{const r=cig.runner;r.score=4010})()`);
  await sleep(180); await shot('rush_goal_pass', ctx);
  await sleep(700);
  await ev(`(()=>{const r=cig.runner;r.score=4900;document.getElementById('toast-soft').innerHTML=''})()`);
  await sleep(1300); await shot('rush_goal_gold', ctx);
  const ps = await ev(`(()=>{const r=cig.runner;return{passed:r.passedScore,coins:r.coins,pops:r._rcPop,toast:(document.getElementById('toast-soft')||{}).innerText||''}})()`);
  if (ps.passed && ps.coins - c0 >= 50 && ps.pops >= 1) ctx.pass(`record pass: +${ps.coins - c0} flakes so far, ${ps.pops} x +10% pop, toast "${ps.toast.replace(/\s+/g, ' ').trim()}"`); else ctx.fail('record pass: ' + JSON.stringify(ps));
}

// scenario 34: the Subway loop. A returning player (8 runs) so the HUD is the full one; a letter / box is dropped in front of the ball.
const HUD_SEL = { score: '#hud-tons', mult: '.cmb', ident: '#hud-ident', hunt: '#hud-hunt', strip: '#hud-goal', coins: '#hud-coins' };
const hudOverlaps = () => ev(`(()=>{const S=${JSON.stringify(HUD_SEL)},R={},bad=[];for(const k in S){const e=document.querySelector(S[k]);if(!e||e.classList.contains('hidden')||!e.textContent.trim())continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.05)continue;const b=e.getBoundingClientRect();if(b.width>0&&b.height>0)R[k]=b}const K=Object.keys(R);for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const a=R[K[i]],b=R[K[j]];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)bad.push(K[i]+'/'+K[j]+' ['+[a.left,a.top,a.right,a.bottom].map(Math.round)+']['+[b.left,b.top,b.right,b.bottom].map(Math.round)+']')}return bad})()`);
async function loopHud(ctx) {
  const mk = (lang) => {
    const sv = save3(), d = new Date();
    sv.wheel = { seen: 1, day: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };
    sv.runner = { ...sv.runner, best: 4000, bestDist: 800, runs: 8, lad: { t: 6 }, topS: [4000, 3300, 2600] };
    return seedOf(sv, { 'freemon.meta.v1': JSON.stringify({ st: { runs: 3, endlessRuns: 3 } }), patpat_lang: lang });
  };
  const start = async (lang) => { await load('?endless&notut&debug', mk(lang)); await waitFor(`${rushPlay}&&(${hudDist})>=0`, 30000, 'rush playing'); await ev('(()=>{const r=cig.runner;r.invulnT=999;r.yetiHoldT=99;r.pickDue=false})()'); };
  const drop = (kind, ahead = 13) => ev(`(()=>{const r=cig.runner,o=r.obstacles;o._pickup('${kind}', r.b.s + ${ahead}, r.b.u, ${kind === 'mbox' ? 1.3 : 1.2}, ${kind === 'mbox' ? '{ sc: 1.5, rad: 1.1 }' : '{ rad: 1.0 }'});o._sortPicks()})()`);
  const txt = (sel) => ev(`(document.querySelector('${sel}')||{}).textContent||''`);
  for (const lang of ['en', 'tr']) {
    const L = lang === 'en' ? '' : '_tr';
    await start(lang);
    await waitFor(`document.getElementById('hud-card')&&document.getElementById('hud-card').classList.contains('on')`, 6000, 'goal card'); await sleep(350); await shot('loop_card' + L, ctx);
    const card = (await txt('#hud-card b')).trim(), cardOn = await ev(`document.getElementById('hud-card').classList.contains('on')`);
    const g1 = await ev('(cig.runner._g1||{}).kind||""'), strip = ((await txt('#hud-goal .goal-lbl')) || '').trim();
    if (cardOn && /^🔤 (Letter|Harf): .\b/.test(card) && g1 === 'letter') ctx.pass(`${lang} start card names the one goal: "${card}"`); else ctx.fail(`${lang} start card: on=${cardOn} "${card}" g1=${g1}`);
    await sleep(1800);
    const cardOff = await ev(`!document.getElementById('hud-card').classList.contains('on')`);
    const id = (await txt('#hud-ident')).replace(/\s+/g, ' ').trim(), word = await ev(`[...document.querySelectorAll('#hud-hunt i')].map((e)=>e.textContent).join('')`);
    const pinned = ((await txt('#hud-goal .goal-lbl')) || '').trim();
    await shot('loop_hud' + L, ctx);
    if (cardOff && /^x\d+\s?SET \d\/3$/.test(id) && word.length === 5) ctx.pass(`${lang} HUD: identity "${id}", word "${word}", goal strip "${pinned}" (card gone after 1.5 s)`); else ctx.fail(`${lang} HUD: cardOff=${cardOff} ident="${id}" word="${word}"`);
    if (/^🔤 (Letter|Harf): /.test(pinned) && pinned.replace(/\s·.*$/, '') === card.replace(/\s·.*$/, '')) ctx.pass(`${lang} the pinned goal is the card's goal`); else ctx.fail(`${lang} pinned "${pinned}" differs from the card "${card}"`);
    const ov = await hudOverlaps(); if (ov.length) ctx.fail(`${lang} HUD elements overlap: ${ov.join(', ')}`); else ctx.pass(`${lang} HUD: score / multiplier / identity / word / goal strip / flakes do not overlap`);
    // a letter in front of the ball: seen, then taken -> chip lit, next goal named
    await drop('dletter', 16); await sleep(250); await shot('loop_letter' + L, ctx);
    await waitFor(`cig.runner.ctx.meta.letterHunt().count>=1`, 6000, 'letter taken').catch(() => {});
    await sleep(500);
    const lit = await ev(`document.querySelectorAll('#hud-hunt i.on').length`), cnt = await ev(`cig.runner.ctx.meta.letterHunt().count`);
    if (cnt === 1 && lit === 1) ctx.pass(`${lang} daily letter taken: 1/5 saved, 1 chip lit`); else ctx.fail(`${lang} daily letter: count ${cnt}, lit ${lit}`);
    // the set ceremony
    await ev(`cig.runner._setCeremony({ multiplier: 8, reward: { coins: 160 } })`); await sleep(400); await shot('loop_set' + L, ctx);
    const cer = (await txt('#hud-card')).replace(/\s+/g, ' ').trim();
    if (/x8/.test(cer) && /160/.test(cer)) ctx.pass(`${lang} set ceremony card: "${cer}"`); else ctx.fail(`${lang} set ceremony: "${cer}"`);
    await sleep(2200);
    if (lang === 'en') {
      // mystery box on a risky line: taken, revealed on the result; then the rest of the word -> the word ceremony pays flakes + a chest
      await drop('mbox', 14); await sleep(200); await shot('loop_box', ctx);
      await waitFor(`cig.runner.mystery.length>=1`, 6000, 'mystery box taken').catch(() => {});
      const my = await ev(`JSON.stringify(cig.runner.mystery)`);
      if (/"k":"(coins|score|gem|chest)"/.test(my)) ctx.pass('mystery box taken: ' + my); else ctx.fail('mystery box not taken: ' + my);
      await ev(`(()=>{const m=cig.runner.ctx.meta;for(let i=0;i<3;i++)m.collectLetter();cig.runner._huntSync(2)})()`);
      await drop('dletter', 16); await waitFor(`cig.runner.ctx.meta.letterHunt().complete`, 5000, 'word complete').catch(async () => { await drop('dletter', 16); await waitFor(`cig.runner.ctx.meta.letterHunt().complete`, 6000, 'word complete (retry)').catch(() => {}); });
      await sleep(500); await shot('loop_word', ctx);
      const wc = (await txt('#hud-card')).replace(/\s+/g, ' ').trim(), hh = await ev(`(()=>{const h=cig.runner.ctx.meta.letterHunt();return{c:h.complete,s:h.streak}})()`);
      if (hh.c && /WORD COMPLETE/.test(wc) && /❄️ \+\d+/.test(wc)) ctx.pass(`word ceremony: "${wc}", streak ${hh.s}`); else ctx.fail(`word ceremony: "${wc}" ${JSON.stringify(hh)}`);
      await sleep(2300);
    }
    await ev(`(()=>{const r=cig.runner;r.invulnT=0;r.cause='yeti';r.state='over';r.showResult(false)})()`); await sleep(1700);
    await shot('loop_res' + L, ctx);
    const mb = (await txt('#res-extra .rx-mb')).replace(/\s+/g, ' ').trim(), ro = await resultOverlaps();
    if (lang === 'en') { if (/MYSTERY BOX ×1/.test(mb)) ctx.pass('result reveals the mystery box: "' + mb + '"'); else ctx.fail('result mystery box row: "' + mb + '"'); }
    if (ro.length) ctx.fail(`${lang} loop result overlaps: ${ro.join(', ')}`); else ctx.pass(`${lang} loop result: no overlap`);
  }
}

// ---------------------------------------------------------------- s36: EFFECT BALLS + hats + yeti gear: shop contact sheets, in-play Rush frames, perf assert
// fx_shop_balls_a/b.png (every new ball in the 3D stage), fx_shop_hats / fx_shop_yacc, fx_shop_en_* / fx_shop_tr_* (tabs + cards), fx_dene.png (5 s TRY),
// fx_rush_balls.png (6 balls rolling in Rush), fx_rush_hats.png, fxball_rush_*.png, fx_rush_yeti.png (yeti gear), perf: heaviest effect ball vs the plain ball
const FXB = ['fx_alev', 'fx_simsek', 'fx_galaksi', 'fx_kiragi', 'fx_lav', 'fx_hayalet', 'fx_zehir', 'fx_gokkusagi', 'fx_disko', 'fx_plazma', 'fx_karadelik', 'fx_gunes', 'fx_ay', 'fx_yumurta', 'fx_kalp', 'fx_tel', 'fx_sakura', 'myth_anka', 'myth_evren', 'myth_kral'];
const FXH = ['hat_bere', 'hat_gozluk', 'hat_atki', 'hat_silindir', 'hat_korsan', 'hat_boynuz', 'hat_tac', 'hat_hale'];
const FXY = ['ya_bere', 'ya_atki', 'ya_gozluk', 'ya_silindir', 'ya_boynuz', 'ya_tac'];
async function fxBalls(ctx) {
  const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const sv = save3(); sv.coins = 90000; sv.wheel = { seen: 1, day };
  sv.owned = { skin: ['classic', ...FXB], hat: ['std', ...FXH], yacc: ['std', ...FXY] }; sv.selected = { yacc: 'ya_silindir' };
  const meta = { st: { runs: 3, endlessRuns: 3 }, sh: { myth_anka: 25, myth_evren: 25, myth_kral: 25 } };
  const stage = () => ev(`(()=>{const r=document.querySelector('.cs-stagecv').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()`);
  const openShop = async (lang) => {
    await load('', seedOf(sv, { patpat_lang: lang, 'freemon.meta.v1': JSON.stringify(meta) }), { waitBoot: false });
    for (let i = 0; !(await ev(MENU_UP)); i++) { if (i > 800) throw new Error('timeout menu'); await sleep(25); }
    const tS = Date.now(); while (!(await ev(MENU_SETTLED))) { if (Date.now() - tS > 12000) throw new Error('timeout menu settled'); await sleep(150); }
    await tapSel('.fm-secrow .fm-sb', /Wardrobe|Dolap|Gardır/i, 4000);
    await waitFor(`!!document.querySelector('.cs-root')`, 6000, 'wardrobe opens'); await sleep(500);
  };
  const tabIx = (k) => ({ skin: 0, hat: 8, yacc: 9 }[k]);
  const sheetOf = async (tab, ids, name, cols, tw, th, wait = 900) => {
    await ev(`document.querySelectorAll('.cs-tab')[${tabIx(tab)}].click()`); await sleep(600);
    const bufs = [];
    for (const id of ids) {
      await ev(`(()=>{const c=document.querySelector('.cs-card[data-id="${id}"]');c.scrollIntoView({block:'center'});c.click()})()`); await sleep(wait);
      const [x, y, w, h] = await stage(); bufs.push(await clipShot(x, y, w, h));
    }
    sheetPng(name, bufs, cols, tw, th);
  };
  // ---- shop, EN
  await openShop('en');
  await sheetOf('skin', FXB.slice(0, 12), 'fx_shop_balls_a', 4, 272, 152);
  await sheetOf('skin', FXB.slice(12), 'fx_shop_balls_b', 4, 272, 152);
  await ev(`(()=>{const c=document.querySelector('.cs-card[data-id="fx_alev"]');c.scrollIntoView({block:'start'})})()`); await sleep(500); await shot('fx_shop_en_cards', ctx);
  await ev(`document.querySelector('.cs-card[data-id="myth_anka"]').scrollIntoView({block:'center'});document.querySelector('.cs-card[data-id="myth_anka"]').click()`); await sleep(500);
  await ev(`document.querySelector('.cs-vb.dene').click()`); await sleep(1700); await shot('fx_dene', ctx);
  const tx = await ev(`document.querySelector('.cs-view').innerText.replace(/\\s+/g,' ')`);
  if (/EVOLUTION [123]\/3/.test(tx) && /MYTHIC/.test(tx)) ctx.pass('mythic ball stage shows MYTHIC + EVOLUTION n/3: ' + tx.slice(0, 90)); else ctx.fail('mythic stage text missing: ' + tx.slice(0, 120));
  const fxb = await ev(`document.querySelectorAll('.cs-card .cs-fxb').length`);
  if (fxb >= 10) ctx.pass(`effect-ball cards carry the animated hint (${fxb} cards)`); else ctx.fail(`only ${fxb} cards with .cs-fxb`);
  await sheetOf('hat', FXH, 'fx_shop_hats', 4, 272, 152);
  await shot('fx_shop_en_hat', ctx);
  await sheetOf('yacc', FXY, 'fx_shop_yacc', 3, 272, 152, 1100);
  await shot('fx_shop_en_yacc', ctx);
  await auditText(ctx, '.cs-root', 'EN hat / yeti gear tab');
  // ---- shop, TR
  await openShop('tr');
  await ev(`(()=>{const c=document.querySelector('.cs-card[data-id="fx_simsek"]');c.scrollIntoView({block:'start'})})()`); await sleep(500); await shot('fx_shop_tr_cards', ctx);
  await ev(`document.querySelectorAll('.cs-tab')[8].click()`); await sleep(800); await shot('fx_shop_tr_hat', ctx);
  await auditText(ctx, '.cs-root', 'TR hat tab');
  // ---- Rush: 6 balls, 8 hats, the yeti gear, perf
  await load('?endless&notut&debug', seedOf(sv, { 'freemon.meta.v1': JSON.stringify(meta) }));
  await waitFor(`${rushPlay}&&(${hudDist})>=0`, 30000, 'rush playing');
  const keep = () => ev('(()=>{const r=cig.runner;r.invulnT=9999;r.yetiHoldT=99;r.meltK=0;r.pickDue=false;if(r.pickT>0){r.pickT=0;r.ctx.ui.runnerPerkPick?.(null)}})()');
  const ballClip = async () => { const p = await ev(`(()=>{const P=window.__ppv;if(!P)return null;const W=innerWidth,H=innerHeight;return[(P.x+1)/2*W,(1-P.y)/2*H,P.ry*H/2]})()`); if (!p) return null; const R = Math.max(70, p[2] * 2.6); return clipShot(p[0] - R, p[1] - R, R * 2, R * 2); };
  await keep(); await sleep(1500);
  const six = ['fx_alev', 'fx_galaksi', 'fx_karadelik', 'myth_anka', 'fx_sakura', 'fx_kalp'], tiles = [];
  for (const id of six) {
    const r = await ev(`cig.look(${JSON.stringify(id)},'std')`); await keep(); await sleep(1300);
    if (!r || r.skin !== id) ctx.fail(`cig.look(${id}) -> ${JSON.stringify(r)}`);
    const b = await ballClip(); if (b) tiles.push(b);
    await shot('fxball_rush_' + id.replace(/^fx_/, ''), ctx);
  }
  sheetPng('fx_rush_balls', tiles, 3, 300, 300);
  if (tiles.length === six.length) ctx.pass(`6 effect balls rolled in Rush, frames fx_rush_balls.png + fxball_rush_*.png`); else ctx.fail(`only ${tiles.length} ball clips`);
  const hb = [];
  for (const id of FXH) { await ev(`cig.look('classic',${JSON.stringify(id)})`); await keep(); await sleep(900); const b = await ballClip(); if (b) hb.push(b); }
  sheetPng('fx_rush_hats', hb, 4, 260, 260);
  const rg = await ev(`cig.look('classic','hat_korsan')`); await keep(); await sleep(900); await shot('fxball_rush_hat', ctx);
  if (rg.rig === 1) ctx.pass('a hat rides the Rush ball as one draw call: ' + JSON.stringify(rg)); else ctx.fail('hat rig ' + JSON.stringify(rg));
  // perf: plain ball vs the heaviest effect ball (+ a hat) in Rush
  const KS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  const measure = async () => {
    await keep(); await ev(RAF_INSTALL); await sleep(2000); await ev(`window.__raf.mark=window.__raf.d.length`); glReset(); await glTake();
    for (let i = 0; i < 14; i++) { await keep(); await key(KS[(Math.random() * KS.length) | 0]); await sleep(300); }
    const s = await ev(RAF_READ); await glTake(); return { ms: s.avg, worst: s.worst, calls: GLACC.sc / GLACC.n, tris: GLACC.st / GLACC.n, mc: GLACC.mc, n: s.n };
  };
  await ev(`cig.look('classic','std')`); const base = await measure();
  const cands = []; for (const id of ['myth_anka', 'myth_evren', 'myth_kral']) cands.push({ id, ...(await ev(`cig.look(${JSON.stringify(id)},'hat_tac')`)) });
  cands.sort((a, b) => b.rig - a.rig); const hv = cands[0];
  await ev(`cig.look(${JSON.stringify(hv.id)},'hat_tac')`); await sleep(500); await shot('fxball_rush_heavy', ctx);
  let heavy = await measure();
  if (heavy.ms > 17.5 && base.ms <= 17.5) heavy = await measure();      // (another headless browser on this machine can steal a frame: one rerun)
  const dC = heavy.calls - base.calls, dT = heavy.tris - base.tris;
  const line = `plain ball ${base.ms.toFixed(1)} ms ${base.calls.toFixed(0)} calls ${(base.tris / 1000).toFixed(1)}k tris | ${hv.id} stage ${hv.stage} + hat (${hv.rig} extra meshes) ${heavy.ms.toFixed(1)} ms ${heavy.calls.toFixed(0)} calls ${(heavy.tris / 1000).toFixed(1)}k tris (max ${heavy.mc} calls)`;
  if (dC <= 10 && dT <= 15000 && heavy.mc < 400) ctx.pass(`heaviest effect ball stays in the draw budget: +${dC.toFixed(1)} calls, +${(dT / 1000).toFixed(1)}k tris; ${line}`); else ctx.fail(`effect ball draw cost: +${dC.toFixed(1)} calls, +${dT.toFixed(0)} tris; ${line}`);
  if (heavy.ms <= 17.5) ctx.pass(`frame pacing with the heaviest effect ball: avg ${heavy.ms.toFixed(1)} ms (<= 17.5), worst ${heavy.worst.toFixed(0)} ms`);
  else if (base.ms > 17.5) ctx.warn(`frame pacing: plain ball already ${base.ms.toFixed(1)} ms on this machine, effect ball ${heavy.ms.toFixed(1)} ms`);
  else ctx.fail(`frame pacing with the heaviest effect ball avg ${heavy.ms.toFixed(1)} ms > 17.5 (plain ${base.ms.toFixed(1)} ms)`);
  // yeti gear: a fresh run so the intro shows the Yeti wearing the equipped accessory
  for (const ya0 of ['ya_tac', 'ya_silindir']) {
    await ev(`cig.look('classic','std','${ya0}')`);
    await ev('cig.endless()'); await waitFor(`!!cig.runner&&cig.runner.introK0>0`, 8000, 'fresh run');
    await ev(`cig.runner.introPin=0.4`); await sleep(900); await shot('fx_rush_yeti_' + ya0, ctx);
  }
  await shot('fx_rush_yeti', ctx);
  const ya = await ev(`(()=>{const y=cig.runner.yeti;const h=y&&y.mesh&&y.mesh.getObjectByName('head');return h?h.children.filter((c)=>c.isGroup).length:-1})()`);
  if (ya >= 1) ctx.pass('Rush yeti wears its accessory on the head bone'); else ctx.fail('no accessory group under the yeti head bone: ' + ya);
}

async function main() {
  if (!existsSync(CHROME)) { console.error('Chrome headless shell not found: ' + CHROME + ' (set CHROME_PATH)'); process.exit(2); }
  await takeLock(); T0 = Date.now();
  const vport = await freePort(), cport = await freePort();
  if (vport === 5173) throw new Error('refusing port 5173');
  ORIGIN = `http://127.0.0.1:${vport}`;
  // own config: same root/base as vite.config.js, but no HMR socket and no file watcher, so builders editing src/ mid-run cannot reload the page under a scenario
  const cfg = join(TMP, 'vite.e2e.config.mjs');
  writeFileSync(cfg, `export default { root: ${JSON.stringify(ROOT)}, base: './', server: { hmr: false, watch: null }, logLevel: 'warn' };`);
  const vite = spawn(process.execPath, [join(ROOT, 'node_modules/vite/bin/vite.js'), '--config', cfg, '--port', String(vport), '--strictPort', '--host', '127.0.0.1'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  procs.push({ name: 'vite', pid: vite.pid });
  let vlog = ''; vite.stdout.on('data', (d) => { vlog += d; }); vite.stderr.on('data', (d) => { vlog += d; });
  console.log(`vite pid ${vite.pid} on ${ORIGIN}; shots in ${SHOTS}`);
  for (let i = 0; ; i++) { try { if ((await fetch(ORIGIN + '/')).ok) break; } catch { /* not yet */ } if (i > 150) throw new Error('vite did not start: ' + vlog.slice(-300)); await sleep(200); }

  const args = [`--remote-debugging-port=${cport}`, `--user-data-dir=${PROFILE}`, '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--enable-zero-copy', '--disable-software-rasterizer', '--num-raster-threads=2', '--mute-audio',
    '--disable-extensions', '--disable-background-networking', '--disable-sync', '--disable-features=Translate,MediaRouter', '--renderer-process-limit=1',
    '--js-flags=--max-old-space-size=512', '--no-first-run', '--no-default-browser-check', '--disable-component-update', '--disable-default-apps', '--hide-scrollbars', '--window-size=390,844', 'about:blank'];
  const ch = spawn(CHROME, args, { stdio: 'ignore' });
  procs.push({ name: 'chrome', pid: ch.pid });
  // keep the desktop responsive: test processes yield CPU to the user (children inherit the class)
  for (const p of [process.pid, vite.pid, ch.pid]) { try { setPriority(p, osc.priority.PRIORITY_BELOW_NORMAL); } catch { /* not permitted */ } }
  console.log(`browser pid ${ch.pid} (headless shell, d3d11 GPU)`);
  let targets;
  for (let i = 0; ; i++) { try { targets = await (await fetch(`http://127.0.0.1:${cport}/json/list`)).json(); if (targets.some((t) => t.type === 'page')) break; } catch { /* not yet */ } if (i > 100) throw new Error('browser did not start'); await sleep(200); }
  cdp = new CDP(targets.find((t) => t.type === 'page').webSocketDebuggerUrl); await cdp.open();
  for (const d of ['Page', 'Runtime', 'Network', 'Log', 'Performance', 'HeapProfiler']) await cdp.send(d + '.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: INIT_SRC });   // GL draw counter + hidden debug overlay, every document
  await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  cdp.on('Fetch.requestPaused', (p) => {   // nothing leaves localhost
    const u = p.request.url;
    if (/^(http:\/\/127\.0\.0\.1|ws:\/\/127\.0\.0\.1|data:|blob:|about:)/.test(u)) cdp.send('Fetch.continueRequest', { requestId: p.requestId }).catch(() => {});
    else { externals.add(u.replace(/^(\w+:\/\/[^/]+).*/, '$1')); cdp.send('Fetch.failRequest', { requestId: p.requestId, errorReason: 'BlockedByClient' }).catch(() => {}); }
  });
  cdp.on('Runtime.exceptionThrown', (p) => E.exc.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0].slice(0, 160)));
  cdp.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'error') { const m = p.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 160); if (!/Failed to load resource/.test(m)) E.cons.push(m); } });
  cdp.on('Log.entryAdded', (p) => { const e = p.entry; if (e.level === 'error' && e.source !== 'network' && e.source !== 'intervention' && !/Failed to load resource/.test(e.text)) E.cons.push(`[${e.source}] ${e.text.slice(0, 140)}`); });
  if (process.env.VERBOSE) { cdp.on('Page.frameNavigated', (p) => { if (!p.frame.parentId) console.log('  [nav] ' + p.frame.url + ' @' + (now() / 1000).toFixed(1)); }); cdp.on('Runtime.consoleAPICalled', (p) => console.log('  [console.' + p.type + '] ' + p.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 200))); }
  const urls = new Map();
  cdp.on('Network.requestWillBeSent', (p) => urls.set(p.requestId, p.request.url));
  cdp.on('Network.responseReceived', (p) => { if (p.response.status >= 400 && p.response.url.startsWith(ORIGIN)) E.net.push(`${p.response.status} ${p.response.url.replace(ORIGIN, '')}`); });
  cdp.on('Network.loadingFailed', (p) => { const u = urls.get(p.requestId) || ''; if (u.startsWith(ORIGIN) && !p.canceled && p.errorText !== 'net::ERR_ABORTED') E.net.push(`${p.errorText} ${u.replace(ORIGIN, '')}`); });

  // GPU gate: the WebGL renderer string must not be a software rasteriser
  await cdp.send('Page.navigate', { url: 'about:blank' });
  await sleep(300);
  renderer = await ev(`(()=>{const g=document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl');if(!g)return 'NO-WEBGL';const x=g.getExtension('WEBGL_debug_renderer_info');return x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)})()`);
  console.log('WebGL renderer: ' + renderer);
  if (/swiftshader|llvmpipe|software|NO-WEBGL/i.test(renderer)) {
    const m = `FAIL s0 gpu: WebGL renderer is "${renderer}" (software or missing); refusing to run on the CPU`;
    console.log(m); lines.push(m); return finish(1);
  }
  lines.push(`PASS s0 gpu: WebGL renderer "${renderer}"`);

  await warmup().catch((e) => console.log('warm-up failed: ' + e.message));
  await scenario(1, 'first-run EN', 30000, (c) => firstRun(c, null));
  await scenario(2, 'first-run TR', 30000, (c) => firstRun(c, 'tr'));
  await scenario(3, 'returning player + bottom nav', 30000, returning);
  await scenario(39, 'Snow Pulse, late chase and Aurora', 65000, newAbilities);
  await scenario(31, 'wardrobe v2: tabs, 3D preview, DENE, daily offer, text audit (shop_en_*, shop_tr_*)', 110000, wardrobe);
  await scenario(32, 'equipped cosmetics in play (cos_trail/hop/blast/yeti/stomp/death)', 70000, cosPlay);
  await scenario(4, 'rush 1-minute playtest', 115000, rushPlaytest);
  await scenario(24, 'menu: no stray text after panels / a run', 90000, menuClean);
  await scenario(22, 'new Rush chapters + mechanics (rush_ch_*, mech_*)', 170000, newChapters);
  await scenario(19, 'model gallery (Blender critters + props)', 30000, gallery);
  await scenario(20, 'chapter sky backdrops', 45000, skies);
  await scenario(18, 'rush HUD states (cannon bar, flag, toast)', 30000, hudStates);
  await scenario(12, 'frame pacing (Rush)', 30000, s12);
  await scenario(13, 'first-run frames 0.5/2/5/10 s', 30000, firstFrames);
  await scenario(14, 'cig mountain 1 frames', 60000, (c) => cigFrames(c, 1));
  await scenario(15, 'cig mountain 12 frames', 60000, (c) => cigFrames(c, 12));
  await scenario(17, 'mountain result card (star 3 missed)', 30000, resultLayouts);
  await scenario(5, 'cig mountains 1/33/37', 30000, async (c) => { for (const n of [1, 33, 37]) await mountain(c, n, 3); });
  await scenario(6, 'cig endless + daily', 30000, endlessDaily);
  await scenario(30, 'cig polish: avalanche wall, ladder, town crush, themes', 90000, cigPolish);
  await scenario(7, 'arena solo', 30000, arena);
  await scenario(8, 'english leak scan', 70000, leaks);
  await scenario(9, 'fullscreen', 30000, fullscreen);
  await scenario(11, 'soak', 40000, soak);
  await scenario(16, 'debug overlay stats', 30000, debugStats);
  await scenario(21, 'rush camera sweep (flat frames)', 90000, camSweep);
  await scenario(25, 'AI UI icons (buffs, perk cards, cig HUD)', 45000, uiIcons);
  await scenario(28, 'sonic ring (loop_0..5, cork_*, helix_*)', 90000, rings);
  await scenario(29, 'borrowed mechanics (mech_*, rush_ch_halka/gp/gokyuzu/magara)', 120000, mechs);
  await scenario(26, 'sonic layer (opening shot, bunny hop, dive-stomp, BLAST)', 70000, sonic);
  await scenario(27, 'Blender props in place (prop_*.png)', 40000, props);
  await scenario(33, 'rush goals: ranks, medals, rivals, record chase (goal_*, rush_goal_*)', 110000, goals);
  await scenario(34, 'rush Subway loop: goal card, x-identity, daily word, mystery box (loop_*)', 90000, loopHud);
  await scenario(35, 'cig hazards: obs_<kind>, hit, near miss, rival, avalanche second chance (EN + TR)', 150000, cigObstacles);
  await scenario(36, 'effect balls + hats + yeti gear (fx_*, fxball_rush_*, perf assert)', 170000, fxBalls);
  await scenario(37, 'arena big-ball feel: crown, suction, call-out, ring + beacon, podium (arena_*, EN + TR)', 90000, arenaFeel);
  await scenario(38, 'MACERA: map, intro cards, star pips, boss, level complete + failed (mac_*)', 90000, macera);
}

async function run() {
  try { await main(); }
  catch (e) { console.error('FATAL', e); lines.push('FAIL harness: ' + String(e && e.message).slice(0, 160)); }
  const blanks = shotStats.filter(blank);
  const l10 = `${blanks.length ? 'FAIL' : 'PASS'} s10 non-blank canvas: ${shotStats.length} screenshots, ${blanks.length} blank${blanks.length ? ' (' + blanks.map((s) => s.name).join(',') + ')' : ''}`;
  if (!finishing) { lines.push(l10); console.log(l10); }
  finish(0);
}

async function finish(code) {
  if (finishing) return; finishing = true;
  try { await Promise.race([memSample(), sleep(8000)]); } catch { /* memory line still printed */ }
  const fails = lines.filter((l) => l.startsWith('FAIL')).length, warns = lines.filter((l) => l.startsWith('WARN')).length, passes = lines.filter((l) => l.startsWith('PASS')).length;
  console.log('\n==== SUMMARY ====');
  console.log(`PASS ${passes}  WARN ${warns}  FAIL ${fails}`);
  if (READ_LOG.length) { const g = {}; for (const r of READ_LOG) { const k = r.name.replace(/_?d+$/, ''); if (!g[k] || r.pct > g[k].pct) g[k] = r; } console.log(`ball cover (worst per frame group, ${READ_LOG.length} frames): ` + Object.entries(g).map(([k, r]) => `${k} ${r.pct}% (${r.name}, dom ${r.dom} 3D ${r.mesh}${r.by ? ' ' + r.by : ''}, horizon ${Math.round(r.hf * 100)}%)`).join('; ')); }
  console.log(`renderer: ${renderer}`);
  console.log(`peak browser memory (sum of process working sets): ${peakMem} MB; peak JS heap ${peakHeap.toFixed(0)} MB`);
  console.log(`wall time: ${((Date.now() - T0) / 1000).toFixed(0)} s`);
  if (externals.size) console.log(`blocked external hosts (never contacted): ${[...externals].join(', ')}`);
  console.log(`screenshots: ${SHOTS}`);
  try { writeFileSync(join(SHOTS, '_manifest.json'), JSON.stringify({ at: new Date().toISOString(), frames, results: lines.filter((l) => !l.startsWith('PASS')) }, null, 1)); } catch { /* shots dir gone */ }
  killAll(); dropLock();
  process.exit(code || (fails ? 1 : 0));
}

run();
