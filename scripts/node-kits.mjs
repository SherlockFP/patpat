// The packed Blender kits in Node: fetch() reads public/, so assets.js loadKit() works in the checks and sims exactly as in the browser.
import fs from 'node:fs';
import { loadKit } from '../src/assets.js';
import { buildPropLibrary } from '../src/props.js';
import { loadModels } from '../src/assets.js';

const real = globalThis.fetch;
globalThis.fetch = async (url, o) => {
  if (!String(url).startsWith('./models/')) return real(url, o);
  const f = new URL('../public/' + String(url).slice(2), import.meta.url);
  return fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response('', { status: 404 });
};
export const loadTownKits = (...names) => Promise.all((names.length ? names : ['town', 'landmarks', 'nature']).map((k) => loadKit(k)));
/** The prop library as the browser has it: procedural props + the Kenney models. */
export const browserLib = async () => Object.assign(buildPropLibrary(), await loadModels());
