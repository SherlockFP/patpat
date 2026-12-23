// In-page probe: visible text boxes that are cut (ellipsis / clipped), off screen, or lying on top of each other. Used by check-layout.cjs.
module.exports = function probe() {
  const W = innerWidth, H = innerHeight, out = [], boxes = [];
  const seen = (e) => { for (let n = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; } return true; };
  const name = (e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + [...e.classList].join('.')) + ' "' + e.textContent.trim().slice(0, 40) + '"';
  const all = document.createElement('style'); all.textContent = '*{pointer-events:auto!important}';   // (so the hit test also sees what clicks pass through)
  document.head.appendChild(all);
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = walk.nextNode());) {
    const e = t.parentElement;
    if (!t.textContent.trim() || !e || e.closest('#debug,script,style') || !seen(e)) continue;
    const rg = document.createRange(); rg.selectNodeContents(t);
    const r = rg.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    // clip by scrollers / hidden boxes: a row scrolled away is not a fault, a cut line in a fixed box is
    let cut = false, gone = false;
    for (let n = e; n && n !== document.body; n = n.parentElement) {
      const s = getComputedStyle(n), c = n.getBoundingClientRect();
      if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      if (r.bottom <= c.top + 1 || r.top >= c.bottom - 1 || r.right <= c.left + 1 || r.left >= c.right - 1) { gone = true; break; }
      const sx = /auto|scroll/.test(s.overflowX), sy = /auto|scroll/.test(s.overflowY);
      if ((!sx && (r.right > c.right + 2 || r.left < c.left - 2)) || (!sy && (r.bottom > c.bottom + 3 || r.top < c.top - 3))) cut = true;
      if (sx || sy) { if (r.top < c.top - 1 || r.bottom > c.bottom + 1 || r.left < c.left - 1 || r.right > c.right + 1) { gone = true; break; } }   // (else go on: the scroller may itself be clipped away)
    }
    if (gone) continue;
    if (r.right <= 0 || r.left >= W) continue;   // (a whole page to the side: the next act of a swipe strip)
    if (cut) out.push('CUT ' + name(e));
    if (!e.closest('.fm-toast') && (r.left < -2 || r.right > W + 2 || r.top < -2 || r.bottom > H + 2)) out.push('OFF ' + name(e));   // (toasts slide in from outside)
    // only text the player can really see: the box's centre must hit the element (or something inside it)
    const hit = document.elementFromPoint(Math.min(W - 1, Math.max(0, r.x + r.width / 2)), Math.min(H - 1, Math.max(0, r.y + r.height / 2)));
    if (hit && !(e.contains(hit) || hit.contains(e))) continue;
    const pad = r.height * 0.15;   // line boxes of big figures reach past their ink
    boxes.push({ e, r: { left: r.left, right: r.right, top: r.top + pad, bottom: r.bottom - pad, height: r.height - 2 * pad } });
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > 3 && h > 0.3 * Math.min(a.r.height, b.r.height)) out.push('OVERLAP ' + name(a.e) + ' x ' + name(b.e));
  }
  all.remove();
  return [...new Set(out)];
};
