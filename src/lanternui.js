// lanternui.js — the ONE lantern line of every result screen (menus, Rush / ÇIĞ, Arena): the new lanterns on their way to the village, or the
// next one to win. Styles: menus.css (.fm-lline).
import { meta } from './meta.js';
import { save } from './save.js';
import { TOTAL, lanternFacts, lanterns, pickNext, fenerState, srcOfLast } from './lantern.js';

export function lanternLine() {
  try {
    const f = lanternFacts(meta, save), n = lanterns(f).n, s = fenerState();
    const fresh = n - (s ? s.seen | 0 : n);
    let last = null; try { last = JSON.parse(localStorage.getItem('patpat.lastMode')); } catch { /* none */ }
    const next = fresh > 0 ? null : pickNext(f, { last: srcOfLast(last), pick: s?.pick, slots: meta.village().slots });
    if (fresh <= 0 && !next) return null;
    const el = document.createElement('div');
    el.className = 'fm-lline' + (fresh > 0 ? ' new' : '');
    const i = document.createElement('i'), b = document.createElement('b'), t = document.createElement('span');
    i.setAttribute('aria-hidden', 'true');
    b.textContent = fresh > 0 ? `+${fresh} FENER!` : `Sıradaki fener: ${next.text}`;
    t.textContent = fresh > 0 ? `Köyüne uçuyor · ${n}/${TOTAL}` : `${n}/${TOTAL}`;
    el.append(i, b, t);
    return el;
  } catch { return null; }   // (a result screen never breaks over its lantern line)
}
