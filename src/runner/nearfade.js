// nearfade.js — nearFade() is intentionally a no-op. It used to dither-dissolve everything near the camera / on the ball's line of sight,
// which made props, terrain and the Yeti look see-through ("screen door"). The API stays so call sites and the materials' cache keys are unchanged.
// nearCut() is the narrow replacement: only STEEP faces (walls, gantries, half-pipe / loop sides, tree trunks, cloud flanks) closer than `far`
// to the lens dissolve (gone at `near`), so a wall the chase camera grazes never fills the frame; road tops and the ball's own surroundings stay solid.
import { Vector4 } from 'three';
export const nfBall = { value: new Vector4() };
export const ncOn = { value: 1 };      // runner.js: 0 inside the ice tube (its walls ARE the view)
export function nearFade(mat) { return mat; }
/** dissolve steep faces between `near` and `far` m of view depth (|view-space normal y| < steep: a road / deck seen from above never cuts) */
export function nearCut(mat, near = 3.5, far = 6, steep = 0.6) {
  if (!mat || mat.__nearCut) return mat;
  mat.__nearCut = true; mat.__nc = { near, far, steep };      // (read by check-camera-clearance.mjs / ppview.js)
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prev) prev.call(mat, shader, renderer);
    shader.uniforms.uNcOn = ncOn;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNcP;').replace('#include <project_vertex>', '#include <project_vertex>\nvNcP = mvPosition.xyz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNcP; uniform float uNcOn;').replace('void main() {', `void main() {
  if (uNcOn > 0.5 && -vNcP.z < ${far.toFixed(2)}) {
    vec3 ncN = normalize(cross(dFdx(vNcP), dFdy(vNcP)));
    if (abs(ncN.y) < ${steep.toFixed(2)} && clamp((-vNcP.z - ${near.toFixed(2)}) / ${(far - near).toFixed(2)}, 0.0, 1.0) <= max(0.35, fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))))) discard;   // (below ~0.35 it is gone: no ghost wall)
  }`);
  };
  const pk = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : null;
  mat.customProgramCacheKey = () => (pk ? pk() : '') + '|nearcut' + near + far + steep;
  mat.needsUpdate = true;
  return mat;
}
