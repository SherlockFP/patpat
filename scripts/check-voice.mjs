// ONE VOICE: a bot drives a Rush run in a real browser; every 0.25 s the texts standing in the middle of the screen are counted
// (opacity > 0.3; the top HUD row and the edge columns do not count). Never two at once, mostly none, never over the ball or the next obstacle.
// Usage: NODE_PATH=$(npm root -g) node scripts/check-voice.mjs [port=5866] [width height] [seconds=95] [seed]
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const [PORT = '5866', W, H, SECS = '95', SEED = '1'] = process.argv.slice(2);
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const srv = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', PORT, '--strictPort', '--host', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
let fails = 0, browser;
const ok = (name, good, got) => { if (!good) fails++; console.log(`${good ? 'ok  ' : 'FAIL'} ${name}: ${got}`); };
try {
  await new Promise((r) => setTimeout(r, 3500));
  browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [width, height] of W ? [[+W, +H]] : [[390, 844], [1920, 940]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    page.setDefaultTimeout(120000);
    page.on('pageerror', (e) => console.log('pageerror', e.message));
    page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text().slice(0, 200)); });
    await page.route(/^https:/, (r) => r.abort());
    await page.addInitScript(() => { localStorage.setItem('patpat.ftue', '1'); localStorage.setItem('patpat.rushRuns', '9'); localStorage.setItem('cig.save.v1', '{"runnerTutDone":true}'); });
    await page.goto(`http://127.0.0.1:${PORT}/?debug`);
    await page.waitForFunction(() => window.cig); await page.waitForTimeout(2500);
    await page.evaluate(() => { window.cig.skipTutorial(); window.cig.endless(); });
    await page.waitForFunction(() => window.cig.runner && window.cig.runner.state === 'play');
    const res = await page.evaluate(async ([secs, seed]) => {
      const r = window.cig.runner; r.ctx.noMut = true; r.start(seed, null, {});
      const dbg = document.getElementById('debug'); if (dbg) dbg.style.display = 'none';
      const drive = () => { r.invulnT = 1; r.meltK = 0; r.gap = Math.max(r.gap, 14); r.pickDue = false; if (r.grounded && r.gapEdgeAhead(r.b.s, r.b.vs * 0.3)) r.jumpBufT = 0.15; if (r.jnJ && r.jnOpen) r.commitTurn(r.jnJ, true); };
      const spy = () => { drive(); if (!stop) requestAnimationFrame(spy); };
      let stop = false; spy();
      const vis = (el) => { let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden') return 0; o *= +c.opacity; } return o; };
      const box = (el) => { let e = el; while (e.parentElement && e.parentElement !== document.body) { const p = getComputedStyle(e).position; if (p === 'absolute' || p === 'fixed') break; e = e.parentElement; } return e; };
      const out = { n: 0, hist: [0, 0, 0, 0], onBall: 0, ballBy: [], onOb: 0, who: {}, pairs: {}, dist: 0 };
      const V = r.camPos.constructor, q = new V();
      const screen = (v) => { q.copy(v).project(r.ctx.camera); return q.z > 1 ? null : [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight]; };
      const t0 = performance.now();
      while (performance.now() - t0 < secs * 1000 && r.state === 'play') {
        await new Promise((z) => setTimeout(z, 250));
        const W = innerWidth, H = innerHeight, msgs = new Map(), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let t; (t = tw.nextNode());) {
          const el = t.parentElement;
          // (not counted: the goal pill of the top HUD row, the ❗ that marks a lane hazard on the road itself)
          if (!t.textContent.trim() || el.closest('#debug, script, style, #hud-goal, .lane-warn')) continue;
          const g = document.createRange(); g.selectNodeContents(t); const a = g.getBoundingClientRect();
          if (!a.width || a.bottom < H * 0.135 || a.top > H * 0.93 || a.right < W * 0.14 || a.left > W * 0.86) continue;
          if (vis(el) <= 0.3) continue;
          const m = box(el), rec = msgs.get(m) || { rects: [], txt: '' }; rec.rects.push(a); rec.txt += t.textContent.trim() + ' '; msgs.set(m, rec);
        }
        out.n++; out.hist[Math.min(3, msgs.size)]++;
        const list = [...msgs.entries()];
        for (const [m, x] of list) { const k = (m.id ? '#' + m.id : '.' + String(m.className).split(' ')[0]) + ' ' + x.txt.replace(/[0-9]+/g, '#').slice(0, 40); out.who[k] = (out.who[k] || 0) + 1; }
        if (list.length > 1) { const k = list.map((x) => x[1].txt.trim().slice(0, 24)).join(' + '); out.pairs[k] = (out.pairs[k] || 0) + 1; }
        const rects = list.flatMap((x) => x[1].rects);
        const ball = screen(r.ctx.ball.group.position), rim = screen(q.copy(r.ctx.ball.group.position).setY(r.ctx.ball.group.position.y + (r.b.r || 0.5)).clone());
        if (ball && rim) { const rad = Math.abs(ball[1] - rim[1]); const hit = list.find((x) => x[1].rects.some((a) => ball[0] > a.left - rad && ball[0] < a.right + rad && ball[1] > a.top - rad && ball[1] < a.bottom + rad)); if (hit) { out.onBall++; out.ballBy.push(hit[1].txt.slice(0, 30) + '@' + Math.round(hit[1].rects[0].top) + ' ball ' + Math.round(ball[1])); } }
        let next = null; for (const o of r.obstacles.obs) if (o.alive && o.s > r.b.s + 4 && o.s < r.b.s + 45 && !['portal', 'slowmo', 'fog', 'wind', 'strip', 'aurora'].includes(o.kind) && (!next || o.s < next.s)) next = o;
        if (next) { const v = new V(); r.track.toWorld(next.s, next.u || 0, 0.6, v); v.z = -v.z; const p = screen(v); if (p && rects.some((a) => p[0] > a.left && p[0] < a.right && p[1] > a.top && p[1] < a.bottom)) out.onOb++; }
      }
      stop = true; out.dist = Math.round(r.b.s);
      return out;
    }, [+SECS, +SEED]);
    const pct = (x) => (100 * x / res.n).toFixed(1) + ' %', tag = `${width}x${height} (${res.dist} m, ${res.n} samples)`;
    console.log(tag, 'texts at once 0 / 1 / 2 / 3+:', res.hist.map(pct).join('  '));
    console.log('  most seen:', Object.entries(res.who).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${v} ${k}`).join(' | '));
    console.log('  together:', Object.entries(res.pairs).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${v} [${k}]`).join(' | '));
    ok(`${tag} never more than one centre text`, res.hist[2] + res.hist[3] === 0, pct(res.hist[2] + res.hist[3]));
    ok(`${tag} no centre text at least 60 % of the time`, res.hist[0] >= 0.6 * res.n, pct(res.hist[0]));
    ok(`${tag} no text over the ball`, res.onBall === 0, res.onBall + ' ' + res.ballBy.slice(0, 4).join(' | '));
    ok(`${tag} no text over the next obstacle`, res.onOb === 0, res.onOb);
    await page.close();
  }
} finally { await browser?.close(); srv.kill(); }
process.exit(fails ? 1 : 0);
