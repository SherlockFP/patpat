const MIRROR = 'patpat.backup.v1';
const MAIN = ['cig.save.v1', 'freemon.meta.v1'];
const fixed = [...MAIN, 'freemon.meta.hw', 'patpat.season', 'patpat.dtask.v1'];
const gameKey = (k) => fixed.includes(k) || (k.startsWith('patpat.') && k !== MIRROR && k !== 'patpat.q');
let timer, flushMeta, cancelMeta;
// Set by restore(): in-memory wallets are stale until the page reloads, so their writes must not overwrite the import.
export const guard = { restored: false };

export function bindBackup(flush, cancel) { flushMeta = flush; cancelMeta = cancel; }

function read() {
  const keys = new Set(fixed);
  for (let i = 0; i < localStorage.length; i++) keys.add(localStorage.key(i));
  const data = {};
  for (const k of keys) if (k && gameKey(k)) {
    const v = localStorage.getItem(k);
    if (v != null) data[k] = v;
  }
  return data;
}

export function snapshot() {
  flushMeta?.();
  return JSON.stringify(read());
}

function parse(json) {
  const data = JSON.parse(json);
  if (!data || !MAIN.some((k) => typeof data[k] === 'string')) throw Error('empty');
  for (const [k, v] of Object.entries(data)) {
    if (!gameKey(k) || typeof v !== 'string') throw Error('key');
    if (fixed.includes(k) && k !== 'freemon.meta.hw') {
      const o = JSON.parse(v);
      if (!o || typeof o !== 'object' || Array.isArray(o)) throw Error('shape');
    }
  }
  return data;
}

function replace(data) {
  for (const k of Object.keys(read())) if (!(k in data)) localStorage.removeItem(k);
  for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v);
}

// Reload after import so cached wallets and the season use the restored state.
export function restore(json) {
  try {
    const data = parse(json), old = read();
    try { replace(data); } catch (e) { replace(old); throw e; }
    cancelMeta?.();
    guard.restored = true;
    clearTimeout(timer);
    mirror();
    return true;
  } catch { return false; }
}

function mirror() {
  try {
    const json = JSON.stringify(read());
    parse(json);
    localStorage.setItem(MIRROR, json);
  } catch { /* preserve the last readable copy */ }
}

export function queueBackup() {
  clearTimeout(timer);
  timer = setTimeout(mirror, 2000); // long quiet gap: never re-serialise every key mid-run
  timer.unref?.();
}

const isObject = (v) => { try { const o = JSON.parse(v); return !!o && typeof o === 'object' && !Array.isArray(o); } catch { return false; } };

export function recover() {
  try {
    // a half-written main save is as good as a missing one: keep it aside, then let the mirror (or a fresh save) take its place
    for (const k of MAIN) {
      const v = localStorage.getItem(k);
      if (v == null || isObject(v)) continue;
      try { localStorage.setItem(k + '.corrupt', v); } catch { /* full storage: the mirror still matters more */ }
      localStorage.removeItem(k);
    }
    if (MAIN.every((k) => localStorage.getItem(k) != null)) return;
    const data = parse(localStorage.getItem(MIRROR));
    for (const [k, v] of Object.entries(data)) if (localStorage.getItem(k) == null) localStorage.setItem(k, v);
  } catch { /* unavailable storage or no valid mirror */ }
}
recover();
function flushBackup() {
  if (guard.restored) return;
  flushMeta?.();
  clearTimeout(timer);
  mirror();
}
globalThis.addEventListener?.('pagehide', flushBackup);
globalThis.document?.addEventListener?.('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushBackup();
});

function checksum(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function exportCode() {
  let raw = '';
  for (const b of new TextEncoder().encode(snapshot())) raw += String.fromCharCode(b);
  const body = btoa(raw);
  return body + '.' + checksum(body);
}

export function importCode(code) {
  try {
    const parts = code.trim().split('.');
    if (parts.length !== 2 || checksum(parts[0]) !== parts[1]) return { ok: false, error: 'checksum' };
    const bytes = Uint8Array.from(atob(parts[0]), (c) => c.charCodeAt(0));
    if (restore(new TextDecoder('utf-8', { fatal: true }).decode(bytes))) {
      globalThis.location?.reload();
      return { ok: true };
    }
  } catch { /* malformed code */ }
  return { ok: false, error: 'invalid' };
}

export const backup = { snapshot, restore, exportCode, importCode, guard };
