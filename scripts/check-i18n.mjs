// English build lint: builds the game, opens the key menu panels and both HUDs in English (headless Chromium via Playwright)
// and fails when visible text or an aria-label still carries Turkish-only letters (ğ ş ı İ Ğ Ş).
// Usage: node scripts/check-i18n.mjs   (needs Playwright: a local dependency or the global install, NODE_PATH=$(npm root -g))
import { execSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import net from 'node:net';

const ROOT = new URL('..', import.meta.url).pathname;
// no browser needed: the Level Road line stayed Turkish (a catch-all pattern hid its own), and ç is not in the letter lint below
Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => 'en', setItem() {} }, configurable: true });
const { t, KEY_TEXT } = await import('../src/i18n.js');
for (const k in KEY_TEXT) for (const x of [k, KEY_TEXT[k]]) if (t(x) === x) { console.error('check-i18n: no English for', x); process.exit(1); }
if (t('👑 Taç yolu: 0/8 · 🟡 Altın Halka ×89') !== '👑 Crown road: 0/8 · 🟡 Gold Ring ×89') { console.error('check-i18n: the crown road line is not translated'); process.exit(1); }
let chromium;
try { ({ chromium } = await import('playwright')); } catch {
  try { ({ chromium } = createRequire(join(execSync('npm root -g').toString().trim(), 'x'))('playwright')); } catch { /* below */ }
}
if (!chromium) { console.log('check-i18n: SKIP (Playwright not installed)'); process.exit(0); }

const TR = /[ğşıİĞŞ]/;
const out = mkdtempSync(join(tmpdir(), 'patpat-i18n-'));
const port = await new Promise((res) => { const s = net.createServer().listen(0, () => { const p = s.address().port; s.close(() => res(p)); }); });
execSync(`npx vite build --outDir ${out} --emptyOutDir --logLevel error`, { cwd: ROOT, stdio: 'inherit' });
const srv = spawn('npx', ['vite', 'preview', '--outDir', out, '--port', String(port), '--strictPort'], { cwd: ROOT, stdio: 'ignore', detached: true });
const bad = new Map();
let browser;
try {
  await new Promise((r) => setTimeout(r, 2500));
  browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'en-US' });
  await ctx.addInitScript(() => { localStorage.setItem('patpat_lang', 'en'); localStorage.setItem('patpat.ftue', '1'); });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  // visible text nodes + aria-labels with a Turkish-only letter (the i18n observer runs async: give it a frame first)
  const scan = async (where) => {
    await p.waitForTimeout(500);
    const hits = await p.evaluate((src) => {
      const re = new RegExp(src), o = [];
      const vis = (e) => { for (let n = e; n && n !== document.body; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; } return e.getClientRects().length > 0; };
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = tw.nextNode());) { const e = n.parentElement; if (e && !e.closest('#debug, script, style') && re.test(n.data) && vis(e)) o.push(n.data.trim().slice(0, 80)); }
      for (const e of document.querySelectorAll('[aria-label]')) if (re.test(e.getAttribute('aria-label')) && vis(e)) o.push('aria: ' + e.getAttribute('aria-label'));
      return o;
    }, TR.source);
    for (const h of hits) { if (!bad.has(h)) bad.set(h, where); }
  };
  const call = (fn) => p.evaluate(fn).catch((e) => errs.push(String(e.message || e)));
  await p.goto(`http://127.0.0.1:${port}/?debug`);
  await p.waitForTimeout(4000);
  await call(() => { window.cig.unlock(12); });
  await scan('menu');
  for (const fn of ['openCigLevels', 'openMap', 'openPassport', 'openMissions', 'openAchievements', 'openPower', 'openSettings', 'openToday']) {
    await call(`window.cig.menus.${fn}()`); await p.waitForTimeout(700); await scan(fn);
    if (fn === 'openMap') { await call(() => document.querySelector('.fm-node.cur, .fm-node.done')?.click()); await scan('map card'); }
    if (fn === 'openCigLevels') { await call(() => document.querySelector('.fm-cgn.cur')?.click()); await scan('cig card'); }
    await call(() => window.cig.menus.closePanel(true)); await p.waitForTimeout(300);
  }
  // wardrobe: every group, its sub-chips and the market
  await call(() => { for (const b of document.querySelectorAll('button')) if (/Wardrobe/i.test(b.textContent) && b.offsetParent) { b.click(); break; } });
  await p.waitForTimeout(1200);
  const tabs = await p.$$eval('.cs-tab', (b) => b.length);
  for (let i = 0; i < tabs; i++) {
    await call(`document.querySelectorAll('.cs-tab')[${i}].click()`); await scan('wardrobe tab ' + i);
    const subs = await p.$$eval('.cs-subs .cs-chip', (b) => b.length);
    for (let k = 1; k < subs; k++) { await call(`document.querySelectorAll('.cs-subs .cs-chip')[${k}].click()`); await scan(`wardrobe tab ${i}.${k}`); }
  }
  await call(() => document.querySelector('.cs-plus')?.click()); await scan('market');
  await call(() => document.querySelector('.cs-close')?.click()); await p.waitForTimeout(400);
  // the two HUDs (a few seconds of play each)
  await call(() => { window.cig.skipTutorial(); window.cig.endless(); window.cig.auto = true; }); await p.waitForTimeout(5000); await scan('rush hud');
  await call(() => { window.cig.cigLevel(1); window.cig.auto = true; }); await p.waitForTimeout(5000); await scan('cig hud');
  if (errs.length) console.log('check-i18n: page errors:', errs.slice(0, 5));
} finally {
  if (browser) await browser.close();
  try { process.kill(-srv.pid); } catch { /* gone */ }   // (npx starts a child: end the group)
  rmSync(out, { recursive: true, force: true });
}
if (bad.size) {
  console.error(`check-i18n: FAIL, ${bad.size} Turkish string(s) visible in the English build:`);
  for (const [s, w] of bad) console.error(`  [${w}] ${s}`);
  process.exit(1);
}
console.log('check-i18n: OK');
