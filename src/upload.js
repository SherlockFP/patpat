// Instance buffers rewritten every frame but mostly unchanged: upload only the span that really differs from what the GPU already holds.
export function sendChanged(attr, n) {   // n: floats in use
  const a = attr.array, s = attr.shadow || (attr.shadow = new Float32Array(a.length));
  let lo = 0, hi = n;
  while (lo < hi && a[lo] === s[lo]) lo++;
  if (lo === hi) return;
  while (a[hi - 1] === s[hi - 1]) hi--;
  for (let i = lo; i < hi; i++) s[i] = a[i];
  const r = attr.range || (attr.range = { start: 0, count: 0 });   // (one reused object: addUpdateRange allocates)
  if (attr.updateRanges.length) { hi = Math.max(hi, r.start + r.count); lo = Math.min(lo, r.start); }   // (not drawn since the last call: that span is still owed)
  r.start = lo; r.count = hi - lo;
  attr.updateRanges.length = 0; attr.updateRanges.push(r);
  attr.needsUpdate = true;
}
