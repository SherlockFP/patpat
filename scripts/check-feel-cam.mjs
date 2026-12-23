// Regression check (headless browser) for the Rush camera: a bot runs 3 km of seed 1 (a loop, a corkscrew, a big jump) and a queued double loop on a desktop and a phone screen.
// Bugs it guards: the lens nearly straight above the ball at a ring exit (the view spun, the ball leapt 560 px in a frame), the ball swinging off the top and bottom
// edge in a corkscrew and on big air, and freezes / slow beats on a run that never crashes.
// Usage: NODE_PATH=$(npm root -g) node scripts/check-feel-cam.mjs [port=5865]     (needs a global playwright)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = fileURLToPath(new URL('..', import.meta.url)), PORT = process.argv[2] || 5865;
const srv = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', PORT, '--strictPort', '--host', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
let fails = 0, browser;
const ok = (name, got, good) => { if (!good) fails++; console.log(`${good ? 'ok  ' : 'FAIL'} ${name}: ${got}`); };
try {
  await new Promise((r) => setTimeout(r, 3500));
  browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [width, height] of [[1920, 940], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    page.setDefaultTimeout(120000);
    await page.addInitScript(() => { localStorage.setItem('patpat.ftue', '1'); localStorage.setItem('patpat.rushRuns', '9'); localStorage.setItem('cig.save.v1', '{"runnerTutDone":true}'); });
    await page.goto(`http://127.0.0.1:${PORT}/?debug`);
    await page.waitForFunction(() => window.cig); await page.waitForTimeout(3000);
    await page.evaluate(() => { window.cig.skipTutorial(); window.cig.endless(); });
    await page.waitForFunction(() => window.cig.runner && window.cig.runner.state === 'play');
    const bot = (dbl) => page.evaluate((dbl) => {
      const r = window.cig.runner; r.ctx.noMut = true; r.start(1, null, {});
      if (dbl) { const T = r.track, pick = T._pickRound.bind(T); T._pickRound = (a, b) => { const k = pick(a, b); if (k === 'loop') T._dbl = true; return k; }; }      // (a double loop is rare: the first ring of the run is made one)
      const c = r.ctx.camera, V = r.camPos.constructor, dir = new V(), q = new V();
      const m = { s: 0, rings: new Set(), yaw: 0, step: 0, top: 100, bottom: 0, left: 100, right: 0, slow: 0 };
      let was = null;
      for (let n = 0; r.b.s < (dbl ? 1100 : 3000) && n < 12000 && r.state === 'play'; n++) {
        r.invulnT = 0.1; r.ghostT = 0; r.meltK = 0; r.pickDue = false; r.pickT = 0; r.buffT = 99; r.gap = Math.max(r.gap, 15); r.lungeCd = 9; r.pulseCd = 99;
        if (r.tier < 2) { r.tier = 2; r.grow = 0.4; }
        if (r.track.held && r.track.held.s1 - r.b.s < 30) r.chooseRoad(1, false);
        if (r.grounded && r.gapEdgeAhead(r.b.s, r.b.vs * 0.3)) r.jumpBufT = 0.15;
        if (r.jnJ && r.jnOpen) r.commitTurn(r.jnJ, true);
        r.update(1 / 60); c.updateMatrixWorld();
        if (r.countT > 0 || r.b.s < 30) continue;
        q.copy(r.ctx.ball.group.position).project(c); c.getWorldDirection(dir);
        const x = (q.x + 1) * 50, y = (1 - q.y) * 50, yaw = Math.atan2(dir.x, dir.z) * 180 / Math.PI;
        m.top = Math.min(m.top, y); m.bottom = Math.max(m.bottom, y); m.left = Math.min(m.left, x); m.right = Math.max(m.right, x);
        if (r.timeScale < 0.95 || r.hitStop > 0 || r.warpT > 0) m.slow++;
        if (r.camLoopK > 0.01) {
          m.rings.add(r.camLoop.s0);
          if (was) { m.yaw = Math.max(m.yaw, Math.abs((yaw - was.yaw + 540) % 360 - 180)); m.step = Math.max(m.step, Math.hypot((x - was.x) * innerWidth / 100, (y - was.y) * innerHeight / 100)); }
        }
        was = { x, y, yaw };
      }
      return { ...m, s: r.b.s, rings: m.rings.size };
    }, dbl);
    for (const dbl of [false, true]) {
    const m = await bot(dbl), f = (v) => +v.toFixed(1), tag = `${width}x${height} ${dbl ? 'double loop' : '3 km'}`;
    ok(`${tag} run finishes`, `${f(m.s)} m, ${m.rings} ring(s)`, m.s >= (dbl ? 1100 : 3000) && m.rings >= (dbl ? 2 : 1));
    ok(`${tag} view turn in a ring <= 6 deg/frame`, f(m.yaw), m.yaw <= 6);
    ok(`${tag} ball step in a ring <= 34 px/frame`, f(m.step), m.step <= 34)      // (30 at the old camera distance of 7.8; it now rides at 6.9);
    ok(`${tag} ball height stays 7-85 % (ring top included)`, `${f(m.top)}-${f(m.bottom)}`, m.top >= 7 && m.bottom <= 85);
    ok(`${tag} ball stays 12-90 % across`, `${f(m.left)}-${f(m.right)}`, m.left >= 12 && m.right <= 90);
    ok(`${tag} no freeze or slow motion without a crash (frames)`, m.slow, m.slow === 0);
    }
    await page.close();
  }
} finally { await browser?.close(); srv.kill(); }
console.log(fails ? `${fails} FAILED` : 'camera feel ok');
process.exit(fails ? 1 : 0);
