// uiicons.js: glossy low-poly UI icons (public/ui/*.webp, AI-generated, see store/src + CREDITS). Emoji stays the fallback when an image fails to load.
const MAP = {
  '❄️': 'cur_snowflake', '❄': 'cur_snowflake', '🎁': 'ui_gift', '🧲': 'pw_magnet', '🍄': 'pw_giant', '🚀': 'pw_rocket', '🛡️': 'pw_shield',
  '🧊': 'pw_freeze', '🌈': 'pw_rainbow', '🌟': 'pw_golden', logo: 'logo', rush: 'mode_rush', cig: 'mode_cig', macera: 'mode_macera', arena: 'mode_arena',
};
/** <img> for a mapped emoji / mode key, else null. fb = text shown when the image fails (default: the emoji, nothing for word keys). */
export function uiImg(k, cls = 'uim', fb) {
  const n = MAP[k];
  if (!n || typeof document === 'undefined') return null;
  const i = document.createElement('img');
  i.className = cls; i.alt = ''; i.draggable = false; i.decoding = 'async';
  i.onerror = () => { i.onerror = null; i.replaceWith(document.createTextNode(fb ?? (/^[a-z]+$/.test(k) ? '' : k))); };
  i.src = './ui/' + n + '.webp';
  return i;
}
// flat white-on-ink inline SVG icons for the menu buttons (the OS emoji read pastel and blurry on the coloured discs)
const SVG = {
  '💪': '<path d="M13.5 1.5 4 13.5h6.5L9 22.5l10-12.5h-6.5z"/>',
  '👕': '<path d="M8 2.5 2.5 6l2.5 4.5 2-1V21h10V9.5l2 1L21.5 6 16 2.5c-.8 2-6.2 2-8 0z"/>',
  '📜': '<rect x="4.5" y="3.5" width="15" height="18.5" rx="2.5"/><rect x="8.5" y="1.5" width="7" height="4" rx="1.5"/><path class="k" d="m7.8 10.5 1.6 1.6 2.6-2.8M14 10.8h3M7.8 16.5l1.6 1.6 2.6-2.8M14 16.8h3"/>',
  '🛂': '<rect x="4.5" y="2" width="15" height="20" rx="2.5"/><circle class="k" cx="12" cy="10.5" r="4"/><path class="k" d="M8 10.5h8M12 6.5c-1.6 2.4-1.6 5.6 0 8 1.6-2.4 1.6-5.6 0-8M9 17.8h6"/>',
  '⚙️': '<path fill-rule="evenodd" d="M19.7 9.9 22.3 10.2v3.6l-2.6.3-.8 1.9 1.7 2.1-2.5 2.5-2.1-1.7-1.9.8-.3 2.6h-3.6l-.3-2.6-1.9-.8-2.1 1.7-2.5-2.5 1.7-2.1-.8-1.9-2.6-.3v-3.6l2.6-.3.8-1.9-1.7-2.1 2.5-2.5 2.1 1.7 1.9-.8.3-2.6h3.6l.3 2.6 1.9.8 2.1-1.7 2.5 2.5-1.7 2.1zM15.3 12a3.3 3.3 0 1 0-6.6 0 3.3 3.3 0 1 0 6.6 0z"/>',
  '🏃': '<rect x="4" y="2" width="3" height="20.5" rx="1.5"/><path d="M7 3.5h13l-3 4.5 3 4.5h-13z"/><path class="k" d="M9 3.5v9M12.5 3.5v9M7 8h9.7"/>',
  '🧲': '<path d="M3.5 2.5h6v9.5a2.5 2.5 0 0 0 5 0V2.5h6V12a8.5 8.5 0 0 1-17 0z"/><path class="k" d="M3.5 7h6M14.5 7h6"/>',
  '📸': '<path d="M7.5 7 9.5 3h5l2 4z"/><rect x="1.5" y="6.5" width="21" height="15" rx="3"/><circle class="k" cx="12" cy="14" r="4.2"/>',
  '🎁': '<path d="M12 7C10.5 2.5 5.5 1.5 5.5 4.5S10 7 12 7c2 0 6.5.5 6.5-2.5S13.5 2.5 12 7z"/><rect x="3" y="11" width="18" height="11" rx="1.5"/><rect x="1.5" y="7" width="21" height="4.5" rx="1.5"/><path class="k" d="M12 7v15"/>',
  '🔮': '<path d="M5.5 23 7 18h10l1.5 5z"/><circle cx="12" cy="10.5" r="8.5"/><path class="k" d="M7.7 9.5a4.5 4.5 0 0 1 3.5-3.6"/>',
  '🛒': '<path class="k" d="M1 3h3.5l3 12.5h12"/><path d="M5.5 6h17l-2.5 8.5H7.5z"/><circle cx="9" cy="20" r="2.2"/><circle cx="18" cy="20" r="2.2"/>',
  '🏔': '<path d="M.5 21.5 8.5 6l4 6.5L16 8l7.5 13.5z"/><path class="k" d="m5.2 12.5 2 .8 1.3-1.3 1.6 1.4"/>',
  '🎡': '<path d="M7 23.5 12 14l5 9.5z"/><circle cx="12" cy="11" r="9"/><path class="k" d="M12 2v18M3 11h18M5.6 4.6l12.8 12.8M18.4 4.6 5.6 17.4"/><circle cx="12" cy="11" r="2.2"/><path d="M9.5.5h5L12 4.5z"/>',
};
SVG['⚙'] = SVG['⚙️'];
/** The SVG markup for innerHTML templates when k is mapped, else k unchanged (emoji text). */
export function uiSvgHtml(k, cls = 'uis') {
  return SVG[k] ? `<svg class="${cls}" viewBox="-1 -1 26 26" aria-hidden="true">${SVG[k]}</svg>` : k;
}
/** <svg> for a key in SVG, else null. */
export function uiSvg(k, cls = 'uis') {
  if (!SVG[k] || typeof document === 'undefined') return null;
  const w = document.createElement('span');
  w.innerHTML = uiSvgHtml(k, cls);
  return w.firstElementChild || w;   // (the node DOM stubs in scripts/ have no parser: the empty span stands in)
}
/** host.textContent = emoji, or the image / SVG when one is mapped. */
export function setIcon(host, k) {
  host.textContent = '';
  const i = uiImg(k) || uiSvg(k);
  if (i) host.appendChild(i); else host.textContent = k;
  return host;
}
