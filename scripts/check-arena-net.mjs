// Arena online, end to end: real browsers with real WebRTC, but the public servers (PeerJS broker, Nostr relays) are played by this script, so nothing leaves the machine.
//   search  two players press OYUNCU ARA at the same moment -> one match      friends  each types the other's nickname -> one match
//   migrate the host of a room of three leaves -> the other two carry on in one room, each in their own ball
//   drop    a client's link dies -> back into the same ball      hidden  the host's tab is hidden -> the room keeps running
//   lag     150 ms (+-50) added to every send -> a client's ball still follows its own stick
//   bytes   what the host uploads per client            podium  the host leaves under the podium -> the next round opens
//   match   a friends' room plays a clock out: podium on both, TEKRAR OYNA keeps the room, TAKIM friends cannot eat each other
//   trio    two friends wait alone, the third types both names -> one room of three
//   call    one types the nickname of a player who only has the Arena open -> that player gets the call, taps KATIL -> one match
// Usage: NODE_PATH=$(npm root -g) node scripts/check-arena-net.mjs [search|friends|match|call|trio|migrate|drop|hidden|podium|lag|bytes ...]     (needs a global playwright)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { nickKey, pairCode, vCall, vClientMsg, nickTag, maskCode, CODE_RE } from '../src/agar/validate.js';

let fails = 0;
const ok = (n, v, extra = '') => { console.log((v ? 'ok   ' : 'FAIL ') + n + (extra ? ': ' + extra : '')); if (!v) fails++; };
ok('a friends code is the same from both sides', pairCode('Ali', 'Işıl Su') === pairCode(' ışıl  su', 'ALİ') && CODE_RE.test(pairCode('a', 'b')));
ok('other friends, other code', new Set(Array.from({ length: 400 }, (_, i) => pairCode('Ali', 'veli' + i))).size === 400);
ok('a call is cleaned or refused', vCall({ to: 'VELİ', from: '<b>Ali', code: 'ABCDE', v: 6 })?.from === 'b Ali' && !vCall({ to: '', from: 'x', code: 'ABCDE' }) && !vCall({ to: 'x', from: 'y', code: '<img>' }) && nickKey('İPEK') === 'ipek');

const code = maskCode('ABCDE', 'Veli', 'Ali');
ok('a call hides its code and target', code !== 'ABCDE' && CODE_RE.test(code) && maskCode(code, 'VELİ', 'Ali', -1) === 'ABCDE' && vCall({ to: nickTag('Veli'), from: 'Ali', code, v: 8 })?.to === nickTag('veli') && vCall({ to: 'x', from: 'y', code, n: 99 }).n === 1);
ok('match messages are checked', vClientMsg({ t: 'm', k: 'clk', s: 12 }, {}) && !vClientMsg({ t: 'm', k: 'clk', s: 1e9 }, {}) && !vClientMsg({ t: 'm', k: 'end', r: 1, s: 15, pod: [1, 2, 3, 4] }, {}) && !vClientMsg({ t: 'm', k: 'end', r: 1, s: 15, pod: [null] }, {}) && !vClientMsg({ t: 'm', k: 'ate', n: '', g: 5 }, {}));

const { chromium } = createRequire(import.meta.url)('playwright');
const port = await new Promise((r) => { const s = net.createServer().listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
const srv = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', port, '--strictPort', '--host', '127.0.0.1'], { cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: 'ignore' });
const peers = new Map(), subs = new Set();   // PeerJS: id -> socket; Nostr: { ws, id, filter }
function broker(ws) {
  const id = new URL(ws.url()).searchParams.get('id');
  if (peers.has(id)) { ws.send(JSON.stringify({ type: 'ID-TAKEN', payload: { msg: 'taken' } })); return; }
  peers.set(id, ws); ws.send(JSON.stringify({ type: 'OPEN' }));
  ws.onMessage((m) => { const d = JSON.parse(m); if (d.type === 'HEARTBEAT') return; const to = peers.get(d.dst); if (to) to.send(JSON.stringify({ ...d, src: id })); else ws.send(JSON.stringify({ type: 'EXPIRE', src: d.dst, dst: id })); });
  ws.onClose(() => { if (peers.get(id) === ws) peers.delete(id); });
}
function relay(ws) {
  ws.onMessage((m) => {
    const [t, a, ...f] = JSON.parse(m);
    if (t === 'REQ') { subs.add({ ws, id: a, f }); ws.send(JSON.stringify(['EOSE', a])); }
    else if (t === 'CLOSE') { for (const s of subs) if (s.ws === ws && s.id === a) subs.delete(s); }
    else if (t === 'EVENT') {
      ws.send(JSON.stringify(['OK', a.id, true, '']));
      for (const s of subs) if (s.f.some((q) => (!q.kinds || q.kinds.includes(a.kind)) && Object.keys(q).filter((k) => k[0] === '#').every((k) => a.tags.some((g) => g[0] === k[1] && q[k].includes(g[1]))))) try { s.ws.send(JSON.stringify(['EVENT', s.id, a])); } catch { subs.delete(s); }
    }
  });
  ws.onClose(() => { for (const s of subs) if (s.ws === ws) subs.delete(s); });
}
let browser;
async function player(nick) {
  const c = await browser.newContext({ viewport: { width: 320, height: 568 } });
  await c.routeWebSocket(/^wss:/, (ws) => (ws.url().includes('peerjs') ? broker(ws) : relay(ws)));
  await c.route(/^https:/, (r) => (/peerjs.*\/id/.test(r.request().url()) ? r.fulfill({ body: 'c' + Math.random().toString(36).slice(2), headers: { 'access-control-allow-origin': '*' } }) : r.abort()));
  await c.addInitScript((n) => { for (const [k, v] of [['patpat_lang', 'tr'], ['patpat.ftue', '1'], ['patpat.agar.netok', '1'], ['patpat.agar.nick', n]]) localStorage.setItem(k, v);
    window.__tx = 0; const send = RTCDataChannel.prototype.send; RTCDataChannel.prototype.send = function (d) { window.__tx += d.byteLength ?? d.size ?? d.length; if (!window.__lag) return send.call(this, d);
      const at = this.__at = Math.max(performance.now() + window.__lag + (Math.random() - 0.5) * 100, (this.__at || 0) + 0.1), copy = d.slice(0); setTimeout(() => { try { send.call(this, copy); } catch { /* closed */ } }, at - performance.now()); }; }, nick);
  const p = await c.newPage(); p.nick = nick; p.on('console', (m) => m.type() === 'error' && !/WebSocket|net::/.test(m.text()) && console.log(nick, m.text().slice(0, 300))); p.on('pageerror', (e) => ok(nick + ' page error', false, e.message));
  await p.goto(`http://127.0.0.1:${port}/?debug`);
  await p.waitForFunction(() => window.cig, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => window.cig.agar());
  await p.waitForFunction(() => document.querySelector('.ag-title'), null, { timeout: 30000 });
  return p;
}
const tap = (p, text) => p.evaluate((x) => { const b = [...document.querySelectorAll('.ag-screen button')].find((e) => e.textContent.includes(x)); if (!b) throw new Error('no button ' + x + ' in ' + document.querySelector('.ag-screen')?.innerText); b.click(); }, text);
const look = (p) => p.evaluate(() => { const A = window.cig.agarMode, n = A.net; return { role: A.mp, code: n && n.code, humans: n ? n.clients.size + 1 : 0, state: A.state, names: A.owners.filter((o, i) => !o.bot && A.cells.some((c) => c.on && c.o === i)).map((o) => o.name), card: document.querySelector('.ag-screen')?.innerText.slice(0, 120) }; });
async function together(name, a, b) {
  let A, B; const t0 = Date.now();
  while (Date.now() - t0 < 55000) {
    [A, B] = await Promise.all([look(a), look(b)]);
    if (A.role && B.role && A.role !== B.role && A.code === B.code && [A, B].every((x) => x.state === 'play' && x.names.includes(a.nick) && x.names.includes(b.nick))) break;      // (each has both balls on the field)
    await new Promise((r) => setTimeout(r, 500));
  }
  ok(name, A.role && B.role && A.role !== B.role && A.code === B.code && [A, B].every((x) => x.names.includes(a.nick) && x.names.includes(b.nick)), `${((Date.now() - t0) / 1000).toFixed(1)} s ` + JSON.stringify([A, B]));
}
const friend = (p, n) => p.evaluate((x) => { document.querySelectorAll('.ag-screen input')[1].value = x; }, n);
const meet = async (x, y) => { const [a, b] = await Promise.all([player(x), player(y)]); for (const [p, n] of [[a, y], [b, x]]) { await tap(p, 'ARKADAŞLA'); await friend(p, n); } await Promise.all([a, b].map((p) => tap(p, 'BİRLİKTE'))); await together('meet ' + x + ' ' + y, a, b); return (await look(a)).role === 'host' ? [a, b] : [b, a]; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (ms, f) => { const t0 = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t0 > ms) return v; await sleep(400); } };
const mine = (p) => p.evaluate(() => { const A = window.cig.agarMode, o = A.owners[A.me]; return { slot: A.me, mass: Math.round(o.mass), x: o.cx, z: o.cz, role: A.mp, code: A.net?.code, mt: A.mt, state: A.state, card: document.querySelector('.ag-screen')?.innerText.slice(0, 80) || '', people: A.owners.filter((q) => !q.bot && q.alive).map((q) => q.name).sort().join() }; });
const safe = (h) => h.evaluate(() => { for (const o of window.cig.agarMode.owners) if (!o.bot) o.shield = 1e9; }); // (no bot may eat a test player mid-check)
const RUN = {
  async migrate() {
    const [h, a] = await meet('Ada', 'Bora'); await safe(h); const b = await player('Can'), code = (await look(h)).code;
    await b.evaluate((x) => window.cig.agarMode.doJoin(x, () => {}), code);
    await safe(h); ok('migrate: three in one room', await until(40000, async () => (await mine(b)).people === 'Ada,Bora,Can'));
    await safe(h); await sleep(2000); const before = [await mine(a), await mine(b)], t0 = Date.now();
    await h.context().close();
    const good = await until(40000, async () => { const [x, y] = [await mine(a), await mine(b)]; return x.role && y.role && x.role !== y.role && x.code === y.code && x.code !== code && ![x, y].some((v) => v.card.includes('BAĞLANTI')) && [x, y].every((v) => v.people.includes(a.nick) && v.people.includes(b.nick)); });
    const after = [await mine(a), await mine(b)];
    ok('migrate: the two go on together after the host leaves', good, `${((Date.now() - t0) / 1000).toFixed(1)} s ` + JSON.stringify(after.map((v) => [v.role, v.code, v.slot, v.people, v.card])));
    ok('migrate: each keeps their ball', after.every((v, i) => v.slot === before[i].slot), JSON.stringify([before.map((v) => [v.slot, v.mass]), after.map((v) => [v.slot, v.mass])]));
    const t1 = (await mine(a)).mt; await sleep(1500); ok('migrate: the world runs on', (await mine(a)).mt > t1 + 0.5 && (await mine(b)).mt > t1);
  },
  async drop() {
    const [h, c] = await meet('Ada', 'Bora'); await safe(h); await sleep(1500);
    await c.evaluate(() => { const A = window.cig.agarMode, i = A.inp; i.dx = 1; i.dz = 0; i.mag = 1; });
    const lag = await c.evaluate(async () => { const A = window.cig.agarMode, x = A.owners[A.me].cx, t0 = performance.now(); A.inp.dx = -1; let last = x; for (;;) { await new Promise((r) => requestAnimationFrame(r)); const n = A.owners[A.me].cx; if (n < last - 0.02) return Math.round(performance.now() - t0); last = n; if (performance.now() - t0 > 3000) return -1; } });
    ok('drop: my own ball turns at once', lag >= 0 && lag < 250, lag + ' ms');
    const before = await mine(c);
    await c.evaluate(() => window.cig.agarMode.net.conn.close());
    const good = await until(30000, async () => { const v = await mine(c); return v.role === 'client' && !v.card.includes('BAĞLANTI') && v.people === 'Ada,Bora' && (await h.evaluate(() => window.cig.agarMode.net.clients.size)) === 1; });
    const after = await mine(c);
    ok('drop: back into the same ball of the same room', good && after.slot === before.slot && after.code === before.code, JSON.stringify([before, after]));
  },
  async hidden() {
    const [h, c] = await meet('Ada', 'Bora'); await sleep(1500);
    await h.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); });
    const t1 = (await mine(c)).mt; await sleep(10000); const v = await mine(c);
    ok('hidden: the room keeps running while the host is away from the tab', v.mt - t1 > 7 && v.role === 'client' && !v.card.includes('BAĞLANTI'), `${(v.mt - t1).toFixed(1)} s of 10, ${v.card}`);
  },
  async podium() {
    const [h, c] = await meet('Ada', 'Bora'); await sleep(1500);
    await h.evaluate(() => { window.cig.agarMode.rm.end = performance.now() + 500; });
    await c.waitForFunction(() => window.cig.agarMode.matchDone, null, { timeout: 15000 });
    const coins = () => c.evaluate(() => JSON.stringify([window.cig.agarMode.xp, window.cig.agarMode.save.coins])), paid = await coins();
    await c.evaluate(() => { window.__r = window.cig.agarMode.resultEl; window.cig.agarMode.net.conn.close(); });
    ok('podium: dropped and back under it, not paid twice', await until(12000, () => c.evaluate(() => { const A = window.cig.agarMode; return A.matchDone && A.resultEl && A.resultEl !== window.__r; })) && (await coins()) === paid && !paid.includes('null'), paid + ' ' + await coins());
    await h.context().close();
    const v = () => c.evaluate(() => { const A = window.cig.agarMode; return { role: A.mp, done: A.matchDone, left: A.rm && Math.round((A.rm.end - performance.now()) / 1000), result: !!A.resultEl, alive: A.owners[A.me].alive }; });
    ok('podium: a host lost under the podium hands on a new round', await until(40000, async () => { const x = await v(); return x.role === 'host' && !x.done && x.left > 200 && !x.result && x.alive; }), JSON.stringify(await v()));
  },
  async lag() {
    const [h, c] = await meet('Ada', 'Bora');
    const turn = async () => {
      await h.evaluate(() => { const A = window.cig.agarMode; for (const q of A.owners) if (!q.bot) q.shield = 1e9; for (const b of A.cells) if (b.on && !A.owners[b.o].bot && b.o !== A.me) { b.x = b.z = 0; b.vx = b.vz = b.mvx = b.mvz = 0; } });
      await sleep(1500);
      return c.evaluate(async () => { const A = window.cig.agarMode, i = A.inp, me = () => A.cells.find((q) => q.on && q.o === A.me), nap = (ms) => new Promise((r) => setTimeout(r, ms)); A.mouseSteer = () => {}; i.dx = -1; i.dz = 0; i.mag = 1; await nap(1500); const x = me().x; i.dx = 1; await nap(1200); const d = me().x - x; i.mag = 0; return +d.toFixed(1); });
    };
    const near = await turn(); for (const p of [h, c]) await p.evaluate(() => { window.__lag = 150; }); const far = await turn();
    ok('lag: 150 ms each way, my ball still turns when I steer', far > near * 0.6, `${far} units in 1.2 s, ${near} without delay`);
  },
  async bytes() { const [h] = await meet('Ada', 'Bora'); await h.waitForTimeout(3000); await h.evaluate(() => { window.__tx = 0; }); await h.waitForTimeout(10000); const n = await h.evaluate(() => window.__tx / 10); ok('bytes: host upload per client', n < 14000, Math.round(n) + ' B/s'); },
  async search() { const [a, b] = await Promise.all([player('Ada'), player('Bora')]); await Promise.all([tap(a, 'OYUNCU ARA'), tap(b, 'OYUNCU ARA')]); await together('search: two players who search together share a match', a, b); },
  async friends() { const [a, b] = await Promise.all([player('Cem'), player('Işıl')]); for (const [p, n] of [[a, 'ışıl'], [b, 'CEM']]) { await tap(p, 'ARKADAŞLA'); await friend(p, n); } await Promise.all([a, b].map((p) => tap(p, 'BİRLİKTE'))); await together('friends: both type the nickname and meet', a, b);
    const r = await a.evaluate(() => { const A = window.cig.agarMode, h = A.owners.filter((o) => !o.bot && o.alive); return { d: h[1] ? Math.round(Math.hypot(h[0].cx - h[1].cx, h[0].cz - h[1].cz)) : 1e9, camH: Math.round(A.camH) }; }); ok('friends: start near each other', r.d < 90, JSON.stringify(r));
    await a.evaluate(() => { const A = window.cig.agarMode; A.camX += 600; A.matesTick(A.owners[A.me]); window.__m = [...document.querySelectorAll('.ag-mate')].some((e) => e.style.display === 'block' && e.lastChild.textContent); }); ok('friends: an arrow points to a friend out of view', await a.evaluate(() => window.__m)); },
  async match() {
    const [a, b] = await Promise.all([player('Fil'), player('Gül')]);
    for (const [p, n] of [[a, 'gül'], [b, 'fil']]) { await tap(p, 'ARKADAŞLA'); await friend(p, n); } await Promise.all([a, b].map((p) => tap(p, 'BİRLİKTE'))); await together('match: in one room', a, b);
    const [h, c] = (await look(a)).role === 'host' ? [a, b] : [b, a];
    const pause = await h.evaluate(() => { const A = window.cig.agarMode; A.setPaused(true); const q = () => A.pauseEl.innerText; const first = q(); [...A.pauseEl.querySelectorAll('button')].find((e) => e.textContent.includes('MENÜ')).click(); const warned = !!A.pauseEl && /başka oyuncuya geçer/.test(q()); [...A.pauseEl.querySelectorAll('button')].find((e) => e.textContent.includes('HERKES TEK')).click(); A.setPaused(false); return { first, warned }; });
    ok('match: the pause card shows the code and an invite', /Oda kodu: [A-Z2-9]{5}/.test(pause.first) && /davet et/.test(pause.first), JSON.stringify(pause.first));
    ok('match: the host is asked before closing the room', pause.warned);
    const team = await h.evaluate(() => { const A = window.cig.agarMode, me = A.owners[A.me], o = A.owners.find((q) => q.human && q.id !== A.me); const mine = A.cells.find((x) => x.on && x.o === me.id), his = A.cells.find((x) => x.on && x.o === o.id); me.shield = o.shield = 0; mine.m = 900; mine.r = 90; his.x = mine.x; his.z = mine.z; A.simulate(1 / 60); A.accumulate(); return { alive: his.on && his.o === o.id, rows: A.standings().filter((e) => e.n === 'TAKIM').length }; });
    ok('match: TAKIM friends cannot eat each other and score as one', team.alive && team.rows === 1, JSON.stringify(team));
    const timer = await c.waitForFunction(() => /⏱ [0-4]:\d\d · 🤝/.test(document.querySelector('.ag-room')?.textContent), null, { timeout: 15000 }).catch(() => null);
    ok('match: the client sees the clock and the team score', !!timer);
    await h.evaluate(() => { window.cig.agarMode.rm.end = performance.now() + 1500; });
    for (const p of [h, c]) ok('match: podium and TEKRAR OYNA for ' + p.nick, !!(await p.waitForFunction(() => document.querySelector('.ag-result .ag-pod') && /TEKRAR OYNA/.test(document.querySelector('.ag-result').textContent) && /TAKIM/.test(document.querySelector('.ag-pod').textContent), null, { timeout: 15000 }).catch(() => null)));
    if (process.env.SHOTS) for (const p of [h, c]) for (const [w, ht] of [[390, 844], [1920, 940]]) { await p.setViewportSize({ width: w, height: ht }); await p.waitForTimeout(1200); await p.screenshot({ path: `${process.env.SHOTS}/end-${p === h ? 'host' : 'client'}-${w}.png` }); }
    const t0 = Date.now();
    for (const p of [c, h]) await p.evaluate(() => [...document.querySelectorAll('.ag-result button')].find((e) => e.textContent === 'TEKRAR OYNA').click());
    await together('match: TEKRAR OYNA keeps the room together', a, b);
    ok('match: both taps start the next round before the countdown', Date.now() - t0 < 12000 && (await Promise.all([h, c].map((p) => p.evaluate(() => !window.cig.agarMode.matchDone && !window.cig.agarMode.resultEl && window.cig.agarMode.rm.tm === 1)))).every(Boolean));
    // free for all again: the client swallows the host and is told
    await c.evaluate(() => { const A = window.cig.agarMode, f = A.pushFeed; window.__f = []; A.pushFeed = function (x, y) { window.__f.push(x); return f.call(this, x, y); }; });
    await h.evaluate(() => { const A = window.cig.agarMode; A.rm.tm = 0; const me = A.owners[A.me], o = A.owners.find((q) => q.human && q.id !== A.me); const mine = A.cells.find((x) => x.on && x.o === me.id), his = A.cells.find((x) => x.on && x.o === o.id); me.shield = o.shield = 0; his.m = 900; his.r = 90; mine.x = his.x; mine.z = his.z; });
    ok('match: the client is told it swallowed the host', !!(await c.waitForFunction((n) => window.__f.some((x) => x.startsWith('Sen ➜ ' + n)), h.nick, { timeout: 15000 }).catch(() => null)));
    if (process.env.SHOTS) for (const [w, ht] of [[390, 844], [1920, 940]]) { await h.setViewportSize({ width: w, height: ht }); await c.setViewportSize({ width: w, height: ht }); await c.waitForTimeout(1500); await c.screenshot({ path: `${process.env.SHOTS}/play-${w}.png` }); await h.evaluate(() => { const A = window.cig.agarMode; if (A.ghost) A.ghostEnd(true); A.setPaused(true); }); await h.waitForTimeout(500); await h.screenshot({ path: `${process.env.SHOTS}/pause-${w}.png` }); await h.evaluate(() => window.cig.agarMode.setPaused(false)); }
    await c.evaluate(() => window.cig.agarMode.exit());
    ok('match: the host is told the friend left', !!(await h.waitForFunction(() => window.cig.agarMode.feed.some((f) => f.t.includes('oyundan ayrıldı')), null, { timeout: 15000 }).catch(() => null)));
  },
  async trio() {
    const [a, b, c] = await Promise.all([player('Ada'), player('Bora'), player('Can')]);
    for (const p of [b, c]) { await tap(p, 'ARKADAŞLA'); await friend(p, 'Ada'); await tap(p, 'BİRLİKTE'); }
    await sleep(7000);      // (both are alone in a room of their own by now)
    await a.evaluate(() => { if (document.querySelector('.ag-caller')) window.cig.agarMode.showTitle(); }); await tap(a, 'ARKADAŞLA'); await friend(a, 'Bora, Can'); await tap(a, 'BİRLİKTE');
    ok('trio: two friends wait alone, the third names both: one room', await until(45000, async () => (await Promise.all([a, b, c].map(mine))).every((v) => v.people === 'Ada,Bora,Can')), JSON.stringify((await Promise.all([a, b, c].map(mine))).map((v) => [v.role, v.code, v.people])));
  },
  async call() {
    const [a, b] = await Promise.all([player('Deniz'), player('Ece')]); await tap(a, 'ARKADAŞLA'); await friend(a, 'ece, Nil'); await tap(a, 'BİRLİKTE');
    const got = await b.waitForFunction(() => document.querySelector('.ag-caller')?.textContent.includes('Deniz'), null, { timeout: 45000 }).catch(() => null);
    ok('call: the friend on the title screen is called', !!got); if (got) { await tap(b, 'KATIL'); await together('call: KATIL joins the friend', a, b); }
  },
};
try {
  await new Promise((r) => setTimeout(r, 2000));
  browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  for (const k of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(RUN)) { await RUN[k](); for (const c of browser.contexts()) await c.close(); }
} catch (e) { ok('run', false, e.message); } finally { await browser?.close(); srv.kill(); }
console.log(fails ? fails + ' FAILED' : 'check-arena-net ok');
process.exit(fails ? 1 : 0);
