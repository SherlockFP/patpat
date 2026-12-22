// Arena online, end to end: real browsers with real WebRTC, but the public servers (PeerJS broker, Nostr relays) are played by this script, so nothing leaves the machine.
//   search  two players press OYUNCU ARA at the same moment -> one match      friends  each types the other's nickname -> one match
//   call    one types the nickname of a player who only has the Arena open -> that player gets the call, taps KATIL -> one match
// Usage: NODE_PATH=$(npm root -g) node scripts/check-arena-net.mjs [search|friends|call ...]     (needs a global playwright)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { nickKey, pairCode, vCall, CODE_RE } from '../src/agar/validate.js';

let fails = 0;
const ok = (n, v, extra = '') => { console.log((v ? 'ok   ' : 'FAIL ') + n + (extra ? ': ' + extra : '')); if (!v) fails++; };
ok('a friends code is the same from both sides', pairCode('Ali', 'Işıl Su') === pairCode(' ışıl  su', 'ALİ') && CODE_RE.test(pairCode('a', 'b')));
ok('other friends, other code', new Set(Array.from({ length: 400 }, (_, i) => pairCode('Ali', 'veli' + i))).size === 400);
ok('a call is cleaned or refused', vCall({ to: 'VELİ', from: '<b>Ali', code: 'ABCDE', v: 6 })?.from === 'b Ali' && !vCall({ to: '', from: 'x', code: 'ABCDE' }) && !vCall({ to: 'x', from: 'y', code: '<img>' }) && nickKey('İPEK') === 'ipek');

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
  await c.addInitScript((n) => { for (const [k, v] of [['patpat_lang', 'tr'], ['patpat.ftue', '1'], ['patpat.agar.netok', '1'], ['patpat.agar.nick', n]]) localStorage.setItem(k, v); }, nick);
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
const RUN = {
  async search() { const [a, b] = await Promise.all([player('Ada'), player('Bora')]); await Promise.all([tap(a, 'OYUNCU ARA'), tap(b, 'OYUNCU ARA')]); await together('search: two players who search together share a match', a, b); },
  async friends() { const [a, b] = await Promise.all([player('Cem'), player('Işıl')]); for (const [p, n] of [[a, 'ışıl'], [b, 'CEM']]) { await tap(p, 'ARKADAŞLA'); await friend(p, n); } await Promise.all([a, b].map((p) => tap(p, 'BİRLİKTE'))); await together('friends: both type the nickname and meet', a, b);
    const r = await a.evaluate(() => { const A = window.cig.agarMode, h = A.owners.filter((o) => !o.bot && o.alive); return { d: h[1] ? Math.round(Math.hypot(h[0].cx - h[1].cx, h[0].cz - h[1].cz)) : 1e9, camH: Math.round(A.camH) }; }); ok('friends: start near each other', r.d < 90, JSON.stringify(r));
    await a.evaluate(() => { const A = window.cig.agarMode; A.camX += 600; A.matesTick(A.owners[A.me]); window.__m = [...document.querySelectorAll('.ag-mate')].some((e) => e.style.display === 'block' && e.lastChild.textContent); }); ok('friends: an arrow points to a friend out of view', await a.evaluate(() => window.__m)); },
  async call() {
    const [a, b] = await Promise.all([player('Deniz'), player('Ece')]); await tap(a, 'ARKADAŞLA'); await friend(a, 'ece'); await tap(a, 'BİRLİKTE');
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
