// DÜELLO, end to end: two real browsers with real WebRTC; the PeerJS broker and the Nostr relays are played by this script (as in check-arena-net), nothing leaves the machine.
//   search   RAKİP ARA on both -> one race: same seed builds the same road for two different saves, result cards, TEKRAR, leaving, no record written
//   friends  each types the other's nickname (a call card shows for the one who only has the screen open); nobody found ends well
// Usage: NODE_PATH=$(npm root -g) node scripts/check-duel.mjs [search|friends ...]     (needs a global playwright; SHOTS=<dir> saves pictures)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { vMsg, vWait, outcome } from '../src/duel/proto.js';

let fails = 0;
const ok = (n, v, extra = '') => { console.log((v ? 'ok   ' : 'FAIL ') + n + (extra ? ': ' + extra : '')); if (!v) fails++; };
const p0 = { t: 'p', r: 1, d: 5, u: 0, h: 0, v: 9, a: 1 };
ok('a position is taken as sent', JSON.stringify(vMsg({ ...p0, extra: 1 })) === JSON.stringify(p0));
ok('bad messages are dropped', [null, 'p', { ...p0, d: NaN }, { ...p0, d: -1 }, { ...p0, u: 99 }, { ...p0, a: true }, { t: 'go', r: 1, seed: -1 }, { t: 'hi', v: '1' }, { t: 'chat', x: 'a' }].every((m) => vMsg(m) === null));
ok('a name is cleaned', vMsg({ t: 'hi', v: 1, nick: '<img>' + 'x'.repeat(50) }).nick.length <= 12 && !vMsg({ t: 'hi', v: 1, nick: '<b>' }).nick.includes('<'));
ok('a beacon needs a real code', !!vWait({ t: 'wait', code: 'ABCDE', v: 1 }) && !vWait({ t: 'wait', code: '<img>', v: 1 }));
const R = (d, alive, gone = false) => ({ d, alive, gone });
ok('who wins', [outcome(500, R(400, false)), outcome(400, R(500, true)), outcome(400, R(400.3, false)), outcome(500, R(400, true)), outcome(400, R(100, true, true)), outcome(400, R(100, false, true))].join() === 'win,lose,tie,running,left,win');

const { chromium } = createRequire(import.meta.url)('playwright');
const port = await new Promise((r) => { const s = net.createServer().listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
const srv = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', port, '--strictPort', '--host', '127.0.0.1'], { cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: 'ignore' });
const peers = new Map(), subs = new Set();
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
const SHOTS = process.env.SHOTS;
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}.png` }); };
async function player(nick, { viewport = { width: 390, height: 844 }, veteran = false, lang = 'tr' } = {}) {
  const c = await browser.newContext({ viewport });
  await c.routeWebSocket(/^wss:/, (ws) => (ws.url().includes('peerjs') ? broker(ws) : relay(ws)));
  await c.route(/^https:/, (r) => (/peerjs.*\/id/.test(r.request().url()) ? r.fulfill({ body: 'c' + Math.random().toString(36).slice(2), headers: { 'access-control-allow-origin': '*' } }) : r.abort()));
  await c.addInitScript(([n, l, vet]) => {
    const set = { patpat_lang: l, 'patpat.ftue': '1', 'patpat.agar.netok': '1', 'patpat.agar.nick': n };
    // a player who has seen places and made runs builds a different road on his own; a duel must not care
    if (vet) Object.assign(set, { 'patpat.rushRuns': '40', 'patpat.secSeen': '["pipe","awning"]', 'patpat.chapSeen': '["orman","ray"]', 'patpat.bestChapter': '6' });
    for (const k in set) localStorage.setItem(k, set[k]);
  }, [nick, lang, veteran]);
  const p = await c.newPage(); p.nick = nick;
  p.on('console', (m) => m.type() === 'error' && !/WebSocket|net::/.test(m.text()) && console.log(nick, m.text().slice(0, 300)));
  p.on('pageerror', (e) => ok(nick + ' page error', false, e.message));
  await p.goto(`http://127.0.0.1:${port}/?debug`);
  await p.waitForFunction(() => window.cig && document.querySelector('.fm-pvp'), null, { timeout: 60000 }); await p.waitForTimeout(1500);
  return p;
}
const enter = async (p) => { await p.evaluate(() => [...document.querySelectorAll('.fm-pvp button')].at(-1).click()); await p.waitForSelector('.du-card', { timeout: 30000 }); };
const tap = (p, text) => p.evaluate((x) => { const b = [...document.querySelectorAll('.du-root:not([hidden]) button, .du-panel:not([hidden]) button')].find((e) => e.textContent.includes(x)); if (!b) throw new Error('no button ' + x + ' in ' + document.querySelector('.du-root')?.innerText); b.click(); }, text);
const info = (p) => p.evaluate(() => window.__duel?.debug());
const text = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return e && !e.hidden ? e.innerText : ''; }, sel);
const until = async (p, fn, arg, ms = 30000) => !!(await p.waitForFunction(fn, arg, { timeout: ms }).catch(() => null));
const racing = (p, round) => until(p, (r) => window.__duel?.debug().state === 'race' && window.__duel.debug().round === r && window.__duel.runner()?.duel && window.__duel.runner().countT <= 0, round, 60000);
const road = (p, step) => p.evaluate((st) => {
  const r = window.__duel.runner();
  for (let s = st; s <= 2600; s += st) r.track.ensure(s);
  const f = (x) => Math.round(x * 100) / 100;
  return { seed: r.seed, pieces: r.track.pieces.filter((q) => q.s0 < 2400).map((q) => [q.kind, f(q.s0), f(q.len), q.n || 3].join()), obs: r.obstacles.obs.filter((q) => q.s < 2300).map((q) => [q.kind, q.type || '', f(q.s), f(q.u)].join()), picks: r.obstacles.picks.filter((q) => q.s < 2300).map((q) => [q.kind, f(q.s), f(q.u)].join()) };
}, step);
const records = (p) => p.evaluate(() => { const s = JSON.parse(localStorage.getItem('cig.save.v1') || '{}').runner || {}, m = JSON.parse(localStorage.getItem('freemon.meta.v1') || '{}'); return JSON.stringify([s.best || 0, s.bestDist || 0, s.runs || 0, localStorage.getItem('patpat.rushRuns'), localStorage.getItem('patpat.bestChapter'), localStorage.getItem('patpat.secSeen'), localStorage.getItem('patpat.dailyRush'), m.m, m.st]); });
const paid = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('freemon.meta.v1') || '{}').du?.n | 0);
// put a ball somewhere far down the road, or end its run
const jump = (p, s) => p.evaluate((x) => { const r = window.__duel.runner(); r.invulnT = 1e9; r.gap = 40; r.b.s = x; }, s);
const die = (p) => p.evaluate(() => window.__duel.runner().die('yeti'));
const card = (p, title) => until(p, (x) => document.querySelector('.du-root:not([hidden]) h2')?.textContent === x, title);

const RUN = {
  async search() {
    const [a, b] = await Promise.all([player('Ada'), player('Bora', { viewport: { width: 1920, height: 940 }, veteran: true })]);
    await a.evaluate(() => { document.querySelector('.fm-pvp button').style.display = ''; }); await shot(a, 'menu-390'); // (the Arena pill opens at player level 5: shown here for the layout)
    await shot(b, 'menu-1920');
    await Promise.all([enter(a), enter(b)]); await shot(a, 'duel-390'); await shot(b, 'duel-1920');
    const before = await Promise.all([a, b].map(records));
    await Promise.all([tap(a, 'RAKİP ARA'), tap(b, 'RAKİP ARA')]); await shot(a, 'search-390');
    const t0 = Date.now(), both = await Promise.all([racing(a, 1), racing(b, 1)]);
    const [A, B] = await Promise.all([info(a), info(b)]);
    ok('search: two searchers meet in one race', both[0] && both[1] && A.seed === B.seed && A.host !== B.host && A.rivalName === 'Bora' && B.rivalName === 'Ada', `${((Date.now() - t0) / 1000).toFixed(1)} s ` + JSON.stringify([A, B]));
    await a.waitForTimeout(1200); await shot(a, 'race-390'); await shot(b, 'race-1920');
    ok('the rival is seen live', await until(a, () => window.__duel.debug().rival.got && window.__duel.debug().rival.d > 25) && /Bora [+−]\d+ m/.test(await text(a, '.du-pill')), await text(a, '.du-pill'));
    const [ra, rb] = await Promise.all([road(a, 2600), road(b, 130)]);
    const same = (k) => JSON.stringify(ra[k]) === JSON.stringify(rb[k]);
    ok('one seed builds one road', ra.seed === rb.seed && same('pieces') && same('obs') && same('picks') && ra.obs.length > 50, `${ra.pieces.length} pieces, ${ra.obs.length} obstacles, ${ra.picks.length} pickups; differs: ${['pieces', 'obs', 'picks'].filter((k) => !same(k))}`);
    const st = (p) => p.evaluate(() => { const r = window.__duel.runner(); return [r.tier, r.upSize, r.upMelt, r.upMag, r.abil, r.perk, r.bestDist, r.week].join(); });
    ok('same start, nothing bought', (await st(a)) === (await st(b)) && (await st(a)).startsWith('2,0,0,0,,'), await st(a));
    await jump(a, 700); await jump(b, 300); await a.waitForTimeout(600); await die(b);
    ok('crashed and behind: the other one wins', await card(b, 'KAYBETTİN'), await text(b, '.du-root'));
    ok('passing a crashed rival says so', await until(a, () => document.querySelector('.du-pill:not([hidden])')?.textContent.includes('GEÇTİN')));
    await a.waitForTimeout(300); await shot(a, 'passed-390'); await shot(b, 'lost-1920');
    await die(a);
    ok('the winner gets his card', await card(a, 'KAZANDIN!'), await text(a, '.du-root')); await shot(a, 'won-390');
    ok('both distances are on the card', /Sen\s+7\d\d m[\s\S]*Bora/.test(await text(a, '.du-root')), await text(a, '.du-root'));
    await a.waitForTimeout(1500);   // (the cards repaint meanwhile)
    const n = await Promise.all([a, b].map(paid));
    ok('the duel is counted once for each', n[0] === 1 && n[1] === 1, n.join());
    const after = await Promise.all([a, b].map(records));
    ok('no record, mission or run count moved', after[0] === before[0] && after[1] === before[1], JSON.stringify([before, after]));
    await tap(b, 'TEKRAR');
    ok('a rematch request is shown', await until(a, () => document.querySelector('.du-root')?.textContent.includes('tekrar istiyor')));
    await tap(a, 'TEKRAR');
    const again = await Promise.all([racing(a, 2), racing(b, 2)]), [A2, B2] = await Promise.all([info(a), info(b)]);
    ok('TEKRAR: a new road for both', again[0] && again[1] && A2.seed === B2.seed && A2.seed !== A.seed, JSON.stringify([A2.seed, B2.seed]));
    await die(a);
    await a.waitForTimeout(500); await shot(a, 'watch-390');
    ok('a crash with the rival behind waits for him', /koşuyor/.test(await text(a, '.du-panel')) || await until(a, () => window.__duel.debug().state === 'done', null, 12000));
    await b.evaluate(() => window.__duel.back()); await shot(b, 'quit-1920');
    await tap(b, 'ÇIK');
    ok('leaving goes to the menu', await until(b, () => !document.querySelector('.du-root') && window.cig.G.state === 'menu'));
    ok('the other one is told', await until(a, () => /ayrıldı|AYRILDI/.test(document.body.innerText), null, 20000), await text(a, '.du-root'));
  },
  async friends() {
    const [a, b] = await Promise.all([player('Cem'), player('Işıl', { lang: 'en' })]);
    await Promise.all([enter(a), enter(b)]);
    const friend = (p, n) => p.evaluate((x) => { const i = document.querySelectorAll('.du-inp')[1]; i.value = x; i.dispatchEvent(new Event('input')); }, n);
    await friend(a, 'IŞIL'); await tap(a, 'BİRLİKTE');
    const called = await until(b, () => document.querySelector('.du-calls')?.textContent.includes('Cem'), null, 45000);
    ok('the friend with the screen open is called', called, await text(b, '.du-root')); await shot(b, 'call-en-390');
    if (called) await tap(b, 'JOIN');
    const both = await Promise.all([racing(a, 1), racing(b, 1)]), [A, B] = await Promise.all([info(a), info(b)]);
    ok('friends meet in one race', both[0] && both[1] && A.seed === B.seed && A.code === B.code, JSON.stringify([A, B]));
    await a.evaluate(() => window.__duel.back()); await tap(a, 'ÇIK');
    await b.evaluate(() => window.__duel.back()); await tap(b, 'LEAVE');
    const search = (p) => p.evaluate(() => document.querySelector('.du-btn.go').click());
    await Promise.all([enter(a), enter(b)]); await Promise.all([search(a), search(b)]);
    ok('a second visit finds a rival again', (await Promise.all([racing(a, 1), racing(b, 1)])).every(Boolean));
    await b.evaluate(() => window.__duel.back()); await tap(b, 'LEAVE');
    await a.evaluate(() => window.__duel.back()); await tap(a, 'ÇIK');
    await enter(a); await search(a);
    await a.waitForTimeout(500); await a.evaluate(() => window.__duel.expire());
    ok('nobody found ends with a way on', await until(a, () => /bulunamadı/.test(document.querySelector('.du-root')?.innerText)) && /TEKRAR DENE/.test(await text(a, '.du-root'))); await shot(a, 'nobody-390');
    await tap(a, 'GERİ'); await tap(a, 'GERİ');
    ok('and back to the menu', await until(a, () => !document.querySelector('.du-root') && window.cig.G.state === 'menu'));
  },
};
try {
  await new Promise((r) => setTimeout(r, 2000));
  browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  for (const k of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(RUN)) { await RUN[k](); for (const c of browser.contexts()) await c.close(); }
} catch (e) { ok('run', false, e.message); } finally { await browser?.close(); srv.kill(); }
console.log(fails ? fails + ' FAILED' : 'check-duel ok');
process.exit(fails ? 1 : 0);
