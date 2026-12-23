// Opens every screen of the built game and lists cut, off-screen and overlapping text (layout-probe.cjs). One size + language per call:
//   npm run build; NODE_PATH=$(npm root -g) node scripts/check-layout.cjs [desktop|laptop|phone] [tr|en] [port] [shotDir]
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
const probe = require('./layout-probe.cjs');
const [SIZE = 'desktop', LANG = 'tr', PORT = '6190', SHOTS = ''] = process.argv.slice(2);
const phone = SIZE === 'phone';
const PANELS = ['openToday', 'openDaily', 'openAchievements', 'openPassport', 'openPostcard', 'openMissions', 'openUpgrades', 'openPower', 'openLevelRoad', 'openVillage', 'openHunt', 'openSettings', 'openMap', 'openCigLevels'];
(async () => {
  const srv = spawn('npx', ['vite', 'preview', '--port', PORT, '--strictPort', '--host', '127.0.0.1'], { cwd: path.join(__dirname, '..'), stdio: 'ignore', detached: true });
  await new Promise((r) => setTimeout(r, 1500));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let bad = 0;
  try {
    const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : SIZE === 'laptop' ? { width: 1366, height: 768 } : { width: 1920, height: 940 }, hasTouch: phone, isMobile: phone, serviceWorkers: 'block' });
    await c.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
    await c.addInitScript((l) => { localStorage.setItem('patpat_lang', l); localStorage.setItem('patpat.ftue', '1'); }, LANG);
    const p = await c.newPage(); p.on('pageerror', (e) => { bad++; console.log('ERR', e.message); });
    await p.goto(`http://127.0.0.1:${PORT}/?debug`); await p.waitForTimeout(3500);
    const look = async (name, wait = 900) => {
      await p.waitForTimeout(wait);
      const found = await p.evaluate(probe); bad += found.length;
      console.log(found.length ? 'FAIL' : 'ok  ', SIZE, LANG, name, found.length ? '\n  ' + found.slice(0, 8).join('\n  ') : '');
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/${SIZE}_${LANG}_${name}.png` });
    };
    const run = (js) => p.evaluate(js).catch((e) => console.log('eval', e.message.split('\n')[0]));
    await run(() => { cig.unlock(30); cig.menus.closeAll(); });
    await look('lobby');
    await run(() => { for (const n of [8, 4, 3, 2, 1]) if (cig.menus.showLevelIntro(n, null, true)) break; }); await look('levelCard');
    await run(() => cig.menus.closeAll());
    for (const f of PANELS) { await run(`cig.menus.closeAll(); cig.menus.${f}()`); await look(f); }
    await run(() => { cig.menus.closeAll(); document.querySelector('.fm-chmodal .fm-btn')?.click(); cig.skipTutorial(); cig.endless(); });
    await look('rushHud', 4000);
    await run(() => { for (let i = 0; i < 40 && cig.simEndless(3).state !== 'over'; i++); });
    await look('rushResult', 3500);
    await run(() => { cig.cigLevel(12); }); await look('cigHud', 2500);
    await run(() => { cig.fail('melt'); for (let i = 0; i < 20; i++) cig.sim(0.5); }); await look('cigResult', 3500);
    await run(() => { cig.menus.closeAll(); cig.menus.showLevelFailed({ level: 12, distance: 900, cause: 'fall' }, {}); }); await look('maceraFail', 1500);
    await run(() => { cig.menus.showLevelComplete({ level: 12, stars: 2, goalsMet: [true, true, false], rewards: { coins: 60, chest: { coins: 200 } }, hasNext: true }, {}); }); await look('maceraDone', 1800);
    // ÇIĞ SONSUZ (with a combo running), KABUS and the weekly mountain
    await run(() => { cig.menus.closeAll(); cig.cigEndless(); cig.sim(4); }); await look('cigEndlessHud', 1200);
    await run(() => { cig.cigLevel(3, { kabus: true }); cig.sim(4); }); await look('kabusHud', 1200);
    await run(() => cig.week()); await look('weeklyHud', 2500);
    await run(() => cig.agar()); await look('arenaLobby', 3000);
  } finally { await b.close(); process.kill(-srv.pid); }
  console.log(bad ? `check-layout: ${bad} finding(s)` : 'check-layout: OK'); process.exit(bad ? 1 : 0);
})();
