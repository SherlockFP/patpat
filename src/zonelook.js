// GİZLİ BÖLGE looks (YETİ RUSH secret zones, see runner/secretzones.js): one art style per zone, swapped in by material only.
// Every original material maps to ONE cached zone material (created on first sight, reused; restore puts the original back exactly).
// Geometry, transforms and collision never change: the shaders only re-colour, re-light and (far from the ball) bend what is drawn.
import * as THREE from 'three';
import { SU } from './shaders.js';

export const ZU = { zT: { value: 0 }, zDpr: { value: 1 }, zRes: { value: new THREE.Vector2(1, 1) }, zW: { value: 2 }, zWob: { value: 0 }, zInk: { value: new THREE.Color(0) } };   // shared by every zone program: no per-material uniforms to update
export const OUTLINE_LAYER = 7;      // meshes that get the inverted-hull ink pass

// ---------- GLSL (checked by scripts/check-shaders.mjs) ----------
const L = 'vec3( 0.299, 0.587, 0.114 )';
const COMMON = /* glsl */`
uniform float zT;
uniform float zDpr;
uniform vec4 zBall;
varying vec3 vZW;
float zH( vec3 p ) {
  p = fract( p * 0.3183099 + 0.1 );
  p *= 17.0;
  return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) );
}
float zN( vec3 w ) {
  return 0.5 + 0.5 * sin( w.x * 0.31 + sin( w.z * 0.17 ) * 2.0 ) * sin( w.z * 0.23 + w.x * 0.05 );
}
`;
export const ZCOMMON = COMMON;
// per zone: zCol (albedo, before lighting), zLit (lit colour + world normal, before output), ZVERT (world-space bend; only far away so the ball's surroundings stay true)
export const ZGLSL = {
  real: { // natural snow: icy-blue / bright parts become grey-white snow, the rest muted earth; contact shadow, view-dependent glints, filmic curve
    col: `vec3 zCol( vec3 c, vec3 w ) {
  float l = dot( c, ${L} );
  float s = max( smoothstep( 0.35, 0.7, l ), clamp( ( c.b - max( c.r, c.g ) ) * 2.5, 0.0, 1.0 ) );
  vec3 earth = mix( vec3( l ), c, 0.35 ) * vec3( 0.82, 0.76, 0.68 );
  vec3 snow = vec3( 0.8, 0.83, 0.87 ) * ( 0.82 + 0.35 * clamp( l * 1.5, 0.0, 1.0 ) );
  return mix( earth, snow, s ) * ( 0.92 + 0.14 * zN( w ) );
}`,
    lit: `vec3 zLit( vec3 o, vec3 a, vec3 w, vec3 n ) {
  vec3 d = zBall.xyz - ( viewMatrix * vec4( w, 1.0 ) ).xyz;
  float d2 = max( dot( d, d ), 0.0001 );
  float f = max( dot( ( viewMatrix * vec4( n, 0.0 ) ).xyz, d ), 0.0 ) * inversesqrt( d2 );
  o *= 1.0 - 0.6 * clamp( f * zBall.w * zBall.w / d2, 0.0, 1.0 );
  vec3 v = cameraPosition - w;
  float dist = length( v );
  float s = smoothstep( 0.55, 0.7, min( a.r, min( a.g, a.b ) ) );
  float h = zH( floor( w * 4.0 ) );
  float tw = smoothstep( 0.8, 1.0, fract( h * 91.0 + dot( v / dist, vec3( 3.1, 1.7, 2.3 ) ) * 1.5 ) );
  float pt = 1.0 - smoothstep( 0.12, 0.2, length( fract( w * 4.0 ) - 0.5 ) );
  o += vec3( 1.0, 0.95, 0.85 ) * step( 0.92, h ) * tw * pt * s * ( 1.0 - smoothstep( 8.0, 40.0, dist ) ) * 2.5;
  o *= 1.1;
  return ( o * ( 2.51 * o + 0.03 ) ) / ( o * ( 2.43 * o + 0.59 ) + 0.14 );
}`,
  },
  cartoon: { // comic colours; the toon ramp + black hull do the cel look
    col: `vec3 zCol( vec3 c, vec3 w ) {
  float l = dot( c, ${L} );
  c = clamp( mix( vec3( l ), c, 1.7 ), 0.0, 1.0 );
  return min( c * 1.08 + 0.03, vec3( 1.0 ) );
}`,
    lit: `vec3 zLit( vec3 o, vec3 a, vec3 w, vec3 n ) {
  float sh = dot( o, ${L} ) / max( dot( a, ${L} ), 0.02 );
  o *= ( sh < 0.45 ? 0.6 : ( sh < 0.9 ? 0.86 : 1.08 ) ) / max( sh, 0.05 );
  vec3 v = cameraPosition - w;
  float dist = length( v );
  float e = ( 1.0 - smoothstep( 0.12, 0.26, abs( dot( n, v / dist ) ) ) ) * ( 1.0 - smoothstep( 0.6, 0.85, abs( n.y ) ) ) * ( 1.0 - smoothstep( 60.0, 110.0, dist ) );
  return o * ( 1.0 - 0.92 * e );
}`,
  },
  ink: { // pen on paper: white paper, sparse anti-aliased hatching only where the light does not reach, contours at grazing faces + the hull
    col: 'vec3 zCol( vec3 c, vec3 w ) { return c; }',
    lit: `vec3 zLit( vec3 o, vec3 a, vec3 w, vec3 n ) {
  float al = max( dot( a, ${L} ), 0.03 );
  float sh = dot( o, ${L} ) / al;
  vec2 p = gl_FragCoord.xy / zDpr;
  float h1 = 1.0 - smoothstep( 0.6, 1.6, abs( fract( ( p.x + p.y ) * 0.09 ) - 0.5 ) / 0.09 );
  float h2 = 1.0 - smoothstep( 0.6, 1.6, abs( fract( ( p.x - p.y ) * 0.09 ) - 0.5 ) / 0.09 );
  float ink = h1 * max( 1.0 - smoothstep( 0.38, 0.5, sh ), 0.8 * ( 1.0 - smoothstep( 0.06, 0.2, al ) ) );
  ink = max( ink, h2 * ( 1.0 - smoothstep( 0.12, 0.22, sh ) ) );
  vec3 v = cameraPosition - w;
  float dist = length( v );
  ink = max( ink, ( 1.0 - smoothstep( 0.1, 0.22, abs( dot( n, v / dist ) ) ) ) * ( 1.0 - smoothstep( 0.6, 0.85, abs( n.y ) ) ) * ( 1.0 - smoothstep( 60.0, 110.0, dist ) ) );
  vec3 g = fract( w * 0.6 ) - 0.5;
  ink = max( ink, step( 0.96, zH( floor( w * 0.6 ) ) ) * ( 1.0 - step( 0.08, length( g ) ) ) * ( 1.0 - smoothstep( 15.0, 35.0, dist ) ) );
  vec3 paper = mix( vec3( 0.95, 0.92, 0.85 ), vec3( 0.66, 0.6, 0.48 ), smoothstep( 0.9, 0.97, n.y ) ); // the road (flat, facing up) is a darker paper
  paper = mix( paper, vec3( 1.0, 0.147, 0.069 ), smoothstep( 0.2, 0.35, a.r - a.b ) );                  // one accent: warm things (flakes, hazards) in coral
  return mix( paper, vec3( 0.06, 0.06, 0.08 ), ink * 0.9 );
}`,
  },
  forest: { // swapped channels, violet moss for snow, glowing spores; the far world sways and curves away
    col: `vec3 zCol( vec3 c, vec3 w ) {
  float l = dot( c, ${L} );
  float s = smoothstep( 0.6, 0.85, min( c.r, min( c.g, c.b ) ) );
  vec3 moss = mix( vec3( 0.26, 0.08, 0.42 ), vec3( 0.05, 0.46, 0.4 ), 0.5 + 0.5 * sin( w.x * 0.05 + w.z * 0.031 ) );
  return mix( c.gbr * vec3( 1.1, 0.85, 1.3 ), moss * ( 0.75 + 0.4 * l ), s );
}`,
    lit: `vec3 zLit( vec3 o, vec3 a, vec3 w, vec3 n ) {
  float h = zH( floor( w * 1.3 ) );
  return o + vec3( 0.9, 0.35, 0.85 ) * step( 0.965, h ) * ( 0.6 + 0.4 * sin( zT * 3.0 + h * 40.0 ) );
}`,
    vert: `{
  float zd = distance( mvPosition.xz, cameraPosition.xz );
  float zk = smoothstep( 70.0, 240.0, zd );      // (from 70 m: hazards the player is reading sit where their colliders are)
  mvPosition.x += sin( mvPosition.z * 0.035 + zT * 0.6 ) * zk * 14.0;
  mvPosition.y += ( sin( mvPosition.x * 0.03 + zT * 0.4 ) * 6.0 - zd * zd * 0.0005 ) * zk;
}`,
  },
  neon: { // black world, neon grid in world space (glow lines), the hull draws the neon edges
    col: `vec3 zCol( vec3 c, vec3 w ) {
  return vec3( 0.03, 0.008, 0.06 ) + c * 0.07;
}`,
    lit: `vec3 zLit( vec3 o, vec3 a, vec3 w, vec3 n ) {
  vec2 g = abs( fract( w.xz * 0.25 ) - 0.5 );
  float ln = 1.0 - smoothstep( 0.0, 0.04, 0.5 - max( g.x, g.y ) );
  float y = abs( fract( w.y * 0.5 ) - 0.5 );
  float hl = 1.0 - smoothstep( 0.0, 0.04, 0.5 - y );
  vec3 gc = mix( vec3( 1.0, 0.12, 0.75 ), vec3( 0.1, 0.85, 1.0 ), 0.5 + 0.5 * sin( w.z * 0.02 + zT * 0.5 ) );
  return o + gc * max( ln, hl * 0.5 ) * 1.5;
}`,
  },
  block: { // 0.5 m voxels: per-block tint, 1/8 m pixel-art texels, few colour steps
    col: `vec3 zCol( vec3 c, vec3 w ) {
  float b = zH( floor( w * 2.0 ) );
  float px = zH( floor( w * 16.0 ) );
  c = c * ( 0.82 + 0.12 * b + 0.1 * px );
  return floor( c * 7.0 + 0.5 ) / 7.0;
}`,
    lit: `vec3 zLit( vec3 o, vec3 a, vec3 w, vec3 n ) {
  vec3 q = step( 0.45, abs( fract( w * 2.0 ) - 0.5 ) ) * ( 1.0 - step( 0.7, abs( n ) ) );
  return o * ( 1.0 - 0.3 * max( q.x, max( q.y, q.z ) ) );
}`,
  },
};

const VERT_PARS = 'uniform float zT;\nvarying vec3 vZW;\n';
const projectVert = (bend) => `
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelMatrix * mvPosition;
vZW = mvPosition.xyz;
${bend || ''}
mvPosition = viewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;
`;
const FLASH_FRAG = '\nif ( zFlash.w > 0.001 ) gl_FragColor.rgb = mix( gl_FragColor.rgb, zFlash.rgb, zFlash.w );';

let GRAD = null;      // 3-step toon ramp (nearest: hard bands)
function grad() {
  if (!GRAD) { GRAD = new THREE.DataTexture(new Uint8Array([70, 160, 255]), 3, 1, THREE.RedFormat); GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true; }
  return GRAD;
}

/** The zone material for one original (pure: no renderer). base: std | toon | basic | lambert. flat: geometry without normals. */
export function zoneMaterial(orig, key, base, flat) {
  const P = { vertexColors: !!orig.vertexColors, transparent: !!orig.transparent, opacity: orig.opacity, side: orig.side, alphaTest: orig.alphaTest, depthWrite: orig.depthWrite, depthTest: orig.depthTest, fog: orig.fog !== false, map: orig.map || null };
  let m;
  if (base === 'toon' && flat) base = 'lambert';      // (MeshToon has no flat shading: a mesh without normals keeps the flat-shaded family)
  if (base === 'std') m = new THREE.MeshStandardMaterial(Object.assign(P, { roughness: 0.86, metalness: 0, flatShading: flat, envMapIntensity: 0.7 }));
  else if (base === 'toon') m = new THREE.MeshToonMaterial(Object.assign(P, { gradientMap: grad() }));
  else if (base === 'basic') m = new THREE.MeshBasicMaterial(P);
  else m = new THREE.MeshLambertMaterial(Object.assign(P, { flatShading: true }));
  if (orig.polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = orig.polygonOffsetFactor; m.polygonOffsetUnits = orig.polygonOffsetUnits; }
  if (orig.color && m.color) m.color.copy(orig.color);
  const G = ZGLSL[key];
  m.onBeforeCompile = (sh) => {
    sh.uniforms.zT = ZU.zT; sh.uniforms.zDpr = ZU.zDpr; sh.uniforms.zBall = SU.uBall; sh.uniforms.zFlash = SU.uFlash;      // (the hit flash keeps working in a zone)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_PARS).replace('#include <project_vertex>', projectVert(G.vert));
    let fs = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON + 'uniform vec4 zFlash;\n' + G.col + '\n' + G.lit + '\n')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = zCol( diffuseColor.rgb, vZW );')
      .replace('#include <opaque_fragment>', 'outgoingLight = zLit( outgoingLight, diffuseColor.rgb, vZW, ' + (base === 'basic' ? 'vec3( 0.0, 1.0, 0.0 )' : 'inverseTransformDirection( normal, viewMatrix )') + ' );\n#include <opaque_fragment>');
    if (base === 'std') fs = fs.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( roughnessFactor, 0.42, smoothstep( 0.55, 0.7, min( diffuseColor.r, min( diffuseColor.g, diffuseColor.b ) ) ) ) * ( 0.8 + 0.4 * zN( vZW * 3.0 ) );');      // wind-packed snow glossier than rock / bark, in patches
    sh.fragmentShader = fs.replace('#include <fog_fragment>', '#include <fog_fragment>' + FLASH_FRAG);
  };
  m.customProgramCacheKey = () => 'zone-' + key;
  m.userData.zone = key; m.userData.noPatch = true;      // the runner's streaming patcher must not chain its look onto ours (recompiles, vCigW unwritten)
  return m;
}

// ---------- sky (replaces the biome dome's material while a zone runs) ----------
const SKY_VS = /* glsl */`
varying vec3 vDir;
void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }
`;
const SKY_FS = /* glsl */`
uniform vec3 zTop;
uniform vec3 zMid;
uniform vec3 zHor;
uniform vec3 zSun;
uniform vec3 zSunC;
uniform float zKind;
varying vec3 vDir;
void main() {
  vec3 d = normalize( vDir );
  float e = d.y;
  vec3 c = e < 0.0 ? zHor : ( e < 0.3 ? mix( zHor, zMid, e / 0.3 ) : mix( zMid, zTop, ( e - 0.3 ) / 0.7 ) );
  float s = dot( d, zSun );
  if ( zKind > 0.5 && zKind < 1.5 ) c = floor( c * 5.0 + 0.5 ) / 5.0;
  if ( zKind > 2.5 && zKind < 3.5 ) {
    float disk = smoothstep( 0.972, 0.976, s ) * step( -0.02, e );
    float stripe = e > 0.06 ? 1.0 : step( 0.42, fract( e * 55.0 ) );
    c = mix( c, mix( vec3( 1.0, 0.2, 0.55 ), vec3( 1.0, 0.85, 0.25 ), clamp( e * 7.0 + 0.2, 0.0, 1.0 ) ), disk * stripe );
    c += vec3( 0.9, 0.1, 0.6 ) * 0.25 * ( 1.0 - smoothstep( 0.0, 0.12, abs( e ) ) );
  } else if ( zKind > 3.5 ) {
    c = e < 0.12 ? zHor : ( e < 0.35 ? zMid : zTop );
    float a = atan( d.x, d.z );
    float top = 0.065 + max( sin( a * 3.0 + 0.7 ), 0.0 ) * ( 0.05 + 0.05 * abs( sin( a * 14.0 ) ) + 0.03 * abs( sin( a * 23.0 + 1.0 ) ) );
    float cd = min( top - e, e - 0.06 );
    if ( top > 0.08 && cd > 0.0 ) c = cd < 0.007 ? vec3( 0.04, 0.04, 0.08 ) : ( e < 0.078 ? vec3( 0.78, 0.86, 1.0 ) : vec3( 1.0 ) );
    c = s > 0.988 ? zSunC : ( s > 0.984 ? vec3( 0.04, 0.04, 0.08 ) : c );
  } else {
    c += zSunC * ( pow( max( s, 0.0 ), 80.0 ) * 0.8 + pow( max( s, 0.0 ), 6.0 ) * 0.15 );
  }
  gl_FragColor = vec4( c, 1.0 );
  #include <colorspace_fragment>
}
`;
export const SKY_GLSL = { vs: SKY_VS, fs: SKY_FS };
export function makeSkyMat() {
  const u = { zTop: { value: new THREE.Color() }, zMid: { value: new THREE.Color() }, zHor: { value: new THREE.Color() }, zSun: { value: new THREE.Vector3(0, 0.1, -1) }, zSunC: { value: new THREE.Color() }, zKind: { value: 0 } };
  return new THREE.ShaderMaterial({ uniforms: u, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false });
}

// ---------- inverted hull (outline pass: back faces pushed out a constant number of pixels along the screen-space normal) ----------
const HULL_VS = /* glsl */`
#include <common>
#include <batching_pars_vertex>
#include <skinning_pars_vertex>
#include <fog_pars_vertex>
uniform float zW;
uniform float zWob;
uniform float zT;
uniform vec2 zRes;
void main() {
  #include <batching_vertex>
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  #include <fog_vertex>
  vec2 zN = ( projectionMatrix * vec4( transformedNormal, 0.0 ) ).xy;
  float zL = length( zN );
  zN = zL > 0.00001 ? zN / zL : vec2( 0.0 );
  float zJ = fract( sin( dot( position.xy + position.z + floor( zT * 8.0 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - 0.5;
  gl_Position.xy += zN * zW * ( 1.0 + zWob * zJ ) * gl_Position.w * 2.0 / zRes;
}
`;
const HULL_FS = /* glsl */`
#include <common>
#include <fog_pars_fragment>
uniform vec3 zInk;
void main() {
  gl_FragColor = vec4( zInk, 1.0 );
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;
export const HULL_GLSL = { vs: HULL_VS, fs: HULL_FS };
export function makeHullMat() {
  const u = THREE.UniformsUtils.merge([THREE.UniformsLib.fog]);
  Object.assign(u, { zW: ZU.zW, zWob: ZU.zWob, zT: ZU.zT, zRes: ZU.zRes, zInk: ZU.zInk });
  return new THREE.ShaderMaterial({ uniforms: u, vertexShader: HULL_VS, fragmentShader: HULL_FS, side: THREE.BackSide, fog: true });
}

// ---------- decor: oversized set dressing beside the track (instanced, recycled as the ball runs; never on the track) ----------
const DECOR = {
  forest: [ // giant mushrooms (some floating) + glowing caps
    { geo: () => new THREE.CylinderGeometry(0.35, 0.55, 1, 7).translate(0, 0.5, 0), sc: [1.6, 9, 1.6], col: [0xf2e7ff, 0xd9fff4] },
    { geo: () => new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), sc: [3.4, 2.2, 3.4], col: [0xff3fb4, 0x35f0c8, 0xffd33a, 0x8a5bff], top: 9 },
  ],
  block: [ // voxel trees: trunk + canopy cubes
    { geo: () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), sc: [1.5, 7, 1.5], col: [0x7a5230] },
    { geo: () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), sc: [6, 5, 6], col: [0x3fa83a, 0x58c14a, 0xe8f4ff], top: 6.5 },
  ],
  neon: [ // wire pyramids on the horizon
    { geo: () => new THREE.ConeGeometry(1, 1, 4).translate(0, 0.5, 0), sc: [9, 12, 9], col: [0x140426] },
  ],
};
export const DECOR_N = 22, DECOR_GAP = 16;
export function decorKinds(key) { return DECOR[key] || null; }
