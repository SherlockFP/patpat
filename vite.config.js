import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vite';

// The service worker's cache name carries a hash of public/ (those files keep their names when they change).
function swHash() {
  let cfg;
  return {
    name: 'sw-hash',
    apply: 'build',
    configResolved(c) { cfg = c; },
    closeBundle() {
      const sw = join(cfg.root, cfg.build.outDir, 'sw.js');
      if (!existsSync(sw)) return;
      const h = createHash('sha1'), dir = cfg.publicDir;
      for (const f of readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name)).sort()) h.update(f.slice(dir.length)).update(readFileSync(f));
      writeFileSync(sw, readFileSync(sw, 'utf8').replace("'patpat-v1'", `'patpat-${h.digest('hex').slice(0, 10)}'`));
    },
  };
}

export default defineConfig({
  base: './',
  server: { port: 5173 },
  // (the ~27 English dictionaries ship as ONE lazy chunk: one request instead of 27 on a phone network)
  build: { target: 'es2020', chunkSizeWarningLimit: 1500, rollupOptions: { output: { manualChunks: (id) => (/[\\/]src[\\/]i18n[\\/]en_/.test(id) ? 'en_ui' : undefined) } } },
  plugins: [swHash()],
});
