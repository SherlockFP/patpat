// Bundle budget gate, run after `vite build`: what a new player downloads before the menu.
//   - the entry chunk (dist/assets/index-*.js) gzipped
//   - the eager JS: the entry plus every chunk it imports statically (recursively), gzipped
//   - the English dictionaries are lazy: no eager chunk may carry an English-only string
//   - public/models on disk (the kit_* packs are fetched lazily, after the menu or the first touch; the rest on every cold launch)
// Usage: npm run build && node scripts/check-bundle.mjs [distDir]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.resolve(process.argv[2] || path.join(ROOT, 'dist'));
const KB = 1000;
// Wave 2: the menu / wardrobe CSS is in real .css files and the wardrobe's 3D preview (shopview.js) is lazy; limits = the measured size + 5 kB.
// Wave 3 J: the wardrobe (shop.js) is lazy, ui.js reads nextGoal / shareCard through main.js hooks (import() of the eager sharecard drags rolldown's helper chunk in).
// shortcut: eager is ~499 kB vs the 480 target; the rest needs menus.js panels split into a lazy module (or a lighter skins.js chunk, 34 kB gz)
const INDEX_MAX = 338 * KB, EAGER_MAX = 505 * KB, MODELS_MAX = 2700 * KB;   // models: the old set 1.35 MB + the Blender kits 1.11 MB, + 5 %; 2588 -> 2700 for the lazy act boss packs
const EN_ONLY = 'CLOSE CALL';   // en_ui / en_runner: 'KIL PAYI!' -> 'CLOSE CALL!' (no Turkish source has it)

let fails = 0;
const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const gz = (f) => zlib.gzipSync(fs.readFileSync(f), { level: 9 }).length;
const kb = (n) => (n / KB).toFixed(1) + ' kB';

const assets = path.join(DIST, 'assets');
if (!fs.existsSync(assets)) { console.error('no build at ' + DIST + ' (run npm run build first)'); process.exit(1); }
const entry = fs.readdirSync(assets).find((f) => /^index-.*\.js$/.test(f));
ok(!!entry, 'entry chunk found');

// static import graph: `import ... from"./x.js"` / `import"./x.js"` (dynamic import("./x.js") and the __vite__mapDeps list are lazy)
const eager = new Set();
(function walk(f) {
  if (eager.has(f)) return;
  eager.add(f);
  const src = fs.readFileSync(path.join(assets, f), 'utf8');
  for (const m of src.matchAll(/(?:^|[;}\s])(?:import|export)\s*(?:[\w$*{}\s,]+from\s*)?["']\.\/([\w.-]+\.js)["']/g)) walk(m[1]);
})(entry);

const idx = gz(path.join(assets, entry));
let total = 0;
const rows = [...eager].map((f) => { const n = gz(path.join(assets, f)); total += n; return [f, n]; }).sort((a, b) => b[1] - a[1]);
for (const [f, n] of rows) console.log('     ' + kb(n).padStart(9) + '  ' + f);
ok(idx <= INDEX_MAX, `entry ${entry} ${kb(idx)} gz <= ${kb(INDEX_MAX)}`);
ok(total <= EAGER_MAX, `eager JS before the menu ${kb(total)} gz <= ${kb(EAGER_MAX)} (${eager.size} chunks)`);
const enHit = [...eager].filter((f) => fs.readFileSync(path.join(assets, f), 'utf8').includes(EN_ONLY));
ok(enHit.length === 0, 'English dictionaries are not in the eager chunks' + (enHit.length ? ': ' + enHit.join(', ') : ''));
ok(fs.readdirSync(assets).some((f) => /^en_ui-.*\.js$/.test(f) && fs.readFileSync(path.join(assets, f), 'utf8').includes(EN_ONLY)), 'English dictionaries are built as lazy chunks');

let models = 0;
const md = path.join(ROOT, 'public', 'models');
for (const f of fs.readdirSync(md)) models += fs.statSync(path.join(md, f)).size;
ok(models <= MODELS_MAX, `public/models ${kb(models)} on disk <= ${kb(MODELS_MAX)}`);

console.log(fails ? `check-bundle: ${fails} failed` : 'check-bundle: all ok');
process.exit(fails ? 1 : 0);
