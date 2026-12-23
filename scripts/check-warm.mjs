// Browser check: after the menu has idled, the first run of a session must link (almost) no shader, and the hidden warm-up run must leave
// nothing behind (run counter, errors). Needs a build (dist/) and a global playwright.
// Usage: npx vite build && NODE_PATH=$(npm root -g) node scripts/check-warm.mjs [port]
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const { chromium } = createRequire(process.env.NODE_PATH ? process.env.NODE_PATH + '/' : import.meta.url)('playwright');
const port = +process.argv[2] || 6219;
const srv = spawn('npx', ['vite', 'preview', '--port', port, '--strictPort'], { stdio: 'ignore', detached: true });
let b;
try {
  await new Promise((r) => setTimeout(r, 1500));
  b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [mode, max] of [['endless', 3], ['cig', 5]]) {
    const c = await b.newContext({ viewport: { width: 640, height: 360 }, serviceWorkers: 'block' });
    await c.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
    await c.addInitScript(() => {
      localStorage.setItem('patpat.ftue', '1'); window.__link = 0;
      const P = WebGL2RenderingContext.prototype, l = P.linkProgram; P.linkProgram = function (p) { window.__link++; return l.apply(this, arguments); };
    });
    const p = await c.newPage(), errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => m.text().startsWith('[warm] Type') && errors.push(m.text()));
    await p.goto(`http://127.0.0.1:${port}/?debug&warm`);
    await p.waitForTimeout(15000);
    const [n, runs] = await p.evaluate(() => [window.__link, localStorage.getItem('patpat.rushRuns')]);
    assert.equal(runs, null, 'the warm-up run must not count as a run');
    await p.evaluate((m) => { cig.skipTutorial(); if (m === 'cig') cig.cigLevel(1); else cig.endless(); }, mode);
    await p.waitForTimeout(6000);
    const more = (await p.evaluate(() => window.__link)) - n;
    console.log(`${mode}: ${more} programs linked after the tap (bar ${max})`);
    assert.ok(more <= max, mode + ': too many shaders linked after the tap');
    assert.deepEqual(errors, []);
    await c.close();
  }
  console.log('check-warm: all ok');
} finally { await b?.close(); try { process.kill(-srv.pid); } catch { /* gone */ } }
