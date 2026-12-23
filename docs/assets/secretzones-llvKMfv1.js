import{o as e}from"./i18n-BMgesOD7.js";import{$n as t,D as n,Gn as r,Gt as i,M as a,Nn as o,Ot as s,St as c,Tt as l,Wn as ee,X as u,b as d,br as f,bt as p,jt as m,kt as h,l as g,ur as te,v as _,w as v,xt as y,yr as ne}from"./three.core-Bt74t4ZJ.js";import{n as b}from"./shaders-TIF7h7pd.js";import{G as x,K as S}from"./index-BJotyvk2.js";var C={zT:{value:0},zDpr:{value:1},zRes:{value:new ne(1,1)},zW:{value:2},zWob:{value:0},zInk:{value:new _(0)}},w=`vec3( 0.299, 0.587, 0.114 )`,T=`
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
`,re={real:{col:`vec3 zCol( vec3 c, vec3 w ) {
  float l = dot( c, ${w} );
  float s = max( smoothstep( 0.35, 0.7, l ), clamp( ( c.b - max( c.r, c.g ) ) * 2.5, 0.0, 1.0 ) );
  vec3 earth = mix( vec3( l ), c, 0.35 ) * vec3( 0.82, 0.76, 0.68 );
  vec3 snow = vec3( 0.8, 0.83, 0.87 ) * ( 0.82 + 0.35 * clamp( l * 1.5, 0.0, 1.0 ) );
  return mix( earth, snow, s ) * ( 0.92 + 0.14 * zN( w ) );
}`,lit:`vec3 zLit( vec3 o, vec3 a, vec3 w, vec3 n ) {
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
}`},cartoon:{col:`vec3 zCol( vec3 c, vec3 w ) {
  float l = dot( c, ${w} );
  c = clamp( mix( vec3( l ), c, 1.7 ), 0.0, 1.0 );
  return min( c * 1.08 + 0.03, vec3( 1.0 ) );
}`,lit:`vec3 zLit( vec3 o, vec3 a, vec3 w, vec3 n ) {
  float sh = dot( o, ${w} ) / max( dot( a, ${w} ), 0.02 );
  o *= ( sh < 0.45 ? 0.6 : ( sh < 0.9 ? 0.86 : 1.08 ) ) / max( sh, 0.05 );
  vec3 v = cameraPosition - w;
  float dist = length( v );
  float e = ( 1.0 - smoothstep( 0.12, 0.26, abs( dot( n, v / dist ) ) ) ) * ( 1.0 - smoothstep( 0.6, 0.85, abs( n.y ) ) ) * ( 1.0 - smoothstep( 60.0, 110.0, dist ) );
  return o * ( 1.0 - 0.92 * e );
}`},ink:{col:`vec3 zCol( vec3 c, vec3 w ) { return c; }`,lit:`vec3 zLit( vec3 o, vec3 a, vec3 w, vec3 n ) {
  float al = max( dot( a, ${w} ), 0.03 );
  float sh = dot( o, ${w} ) / al;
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
}`},forest:{col:`vec3 zCol( vec3 c, vec3 w ) {
  float l = dot( c, ${w} );
  float s = smoothstep( 0.6, 0.85, min( c.r, min( c.g, c.b ) ) );
  vec3 moss = mix( vec3( 0.26, 0.08, 0.42 ), vec3( 0.05, 0.46, 0.4 ), 0.5 + 0.5 * sin( w.x * 0.05 + w.z * 0.031 ) );
  return mix( c.gbr * vec3( 1.1, 0.85, 1.3 ), moss * ( 0.75 + 0.4 * l ), s );
}`,lit:`vec3 zLit( vec3 o, vec3 a, vec3 w, vec3 n ) {
  float h = zH( floor( w * 1.3 ) );
  return o + vec3( 0.9, 0.35, 0.85 ) * step( 0.965, h ) * ( 0.6 + 0.4 * sin( zT * 3.0 + h * 40.0 ) );
}`,vert:`{
  float zd = distance( mvPosition.xz, cameraPosition.xz );
  float zk = smoothstep( 70.0, 240.0, zd );      // (from 70 m: hazards the player is reading sit where their colliders are)
  mvPosition.x += sin( mvPosition.z * 0.035 + zT * 0.6 ) * zk * 14.0;
  mvPosition.y += ( sin( mvPosition.x * 0.03 + zT * 0.4 ) * 6.0 - zd * zd * 0.0005 ) * zk;
}`},neon:{col:`vec3 zCol( vec3 c, vec3 w ) {
  return vec3( 0.03, 0.008, 0.06 ) + c * 0.07;
}`,lit:`vec3 zLit( vec3 o, vec3 a, vec3 w, vec3 n ) {
  vec2 g = abs( fract( w.xz * 0.25 ) - 0.5 );
  float ln = 1.0 - smoothstep( 0.0, 0.04, 0.5 - max( g.x, g.y ) );
  float y = abs( fract( w.y * 0.5 ) - 0.5 );
  float hl = 1.0 - smoothstep( 0.0, 0.04, 0.5 - y );
  vec3 gc = mix( vec3( 1.0, 0.12, 0.75 ), vec3( 0.1, 0.85, 1.0 ), 0.5 + 0.5 * sin( w.z * 0.02 + zT * 0.5 ) );
  return o + gc * max( ln, hl * 0.5 ) * 1.5;
}`},block:{col:`vec3 zCol( vec3 c, vec3 w ) {
  float b = zH( floor( w * 2.0 ) );
  float px = zH( floor( w * 16.0 ) );
  c = c * ( 0.82 + 0.12 * b + 0.1 * px );
  return floor( c * 7.0 + 0.5 ) / 7.0;
}`,lit:`vec3 zLit( vec3 o, vec3 a, vec3 w, vec3 n ) {
  vec3 q = step( 0.45, abs( fract( w * 2.0 ) - 0.5 ) ) * ( 1.0 - step( 0.7, abs( n ) ) );
  return o * ( 1.0 - 0.3 * max( q.x, max( q.y, q.z ) ) );
}`}},E=e=>`
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelMatrix * mvPosition;
vZW = mvPosition.xyz;
${e||``}
mvPosition = viewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;
`,D=null;function O(){return D||(D=new n(new Uint8Array([70,160,255]),3,1,o),D.minFilter=D.magFilter=m,D.needsUpdate=!0),D}function k(e,t,n,r){let i={vertexColors:!!e.vertexColors,transparent:!!e.transparent,opacity:e.opacity,side:e.side,alphaTest:e.alphaTest,depthWrite:e.depthWrite,depthTest:e.depthTest,fog:e.fog!==!1,map:e.map||null},a;n===`toon`&&r&&(n=`lambert`),a=n===`std`?new s(Object.assign(i,{roughness:.86,metalness:0,flatShading:r,envMapIntensity:.7})):n===`toon`?new h(Object.assign(i,{gradientMap:O()})):n===`basic`?new c(i):new l(Object.assign(i,{flatShading:!0})),e.polygonOffset&&(a.polygonOffset=!0,a.polygonOffsetFactor=e.polygonOffsetFactor,a.polygonOffsetUnits=e.polygonOffsetUnits),e.color&&a.color&&a.color.copy(e.color);let o=re[t];return a.onBeforeCompile=e=>{e.uniforms.zT=C.zT,e.uniforms.zDpr=C.zDpr,e.uniforms.zBall=b.uBall,e.uniforms.zFlash=b.uFlash,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
uniform float zT;
varying vec3 vZW;
`).replace(`#include <project_vertex>`,E(o.vert));let t=e.fragmentShader.replace(`#include <common>`,`#include <common>
`+T+`uniform vec4 zFlash;
`+o.col+`
`+o.lit+`
`).replace(`#include <color_fragment>`,`#include <color_fragment>
diffuseColor.rgb = zCol( diffuseColor.rgb, vZW );`).replace(`#include <opaque_fragment>`,`outgoingLight = zLit( outgoingLight, diffuseColor.rgb, vZW, `+(n===`basic`?`vec3( 0.0, 1.0, 0.0 )`:`inverseTransformDirection( normal, viewMatrix )`)+` );
#include <opaque_fragment>`);n===`std`&&(t=t.replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, 0.42, smoothstep( 0.55, 0.7, min( diffuseColor.r, min( diffuseColor.g, diffuseColor.b ) ) ) ) * ( 0.8 + 0.4 * zN( vZW * 3.0 ) );`)),e.fragmentShader=t.replace(`#include <fog_fragment>`,`#include <fog_fragment>
if ( zFlash.w > 0.001 ) gl_FragColor.rgb = mix( gl_FragColor.rgb, zFlash.rgb, zFlash.w );`)},a.customProgramCacheKey=()=>`zone-`+t,a.userData.zone=t,a.userData.noPatch=!0,a}var A=`
varying vec3 vDir;
void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }
`,j=`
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
`;function M(){let e={zTop:{value:new _},zMid:{value:new _},zHor:{value:new _},zSun:{value:new f(0,.1,-1)},zSunC:{value:new _},zKind:{value:0}};return new r({uniforms:e,vertexShader:A,fragmentShader:j,side:1,depthWrite:!1,depthTest:!1,fog:!1})}var ie=`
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
`,ae=`
#include <common>
#include <fog_pars_fragment>
uniform vec3 zInk;
void main() {
  gl_FragColor = vec4( zInk, 1.0 );
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;function oe(){let e=te.merge([S.fog]);return Object.assign(e,{zW:C.zW,zWob:C.zWob,zT:C.zT,zRes:C.zRes,zInk:C.zInk}),new r({uniforms:e,vertexShader:ie,fragmentShader:ae,side:1,fog:!0})}var se={forest:[{geo:()=>new v(.35,.55,1,7).translate(0,.5,0),sc:[1.6,9,1.6],col:[15919103,14286836]},{geo:()=>new t(1,12,6,0,Math.PI*2,0,Math.PI/2),sc:[3.4,2.2,3.4],col:[16727988,3535048,16765754,9067519],top:9}],block:[{geo:()=>new g(1,1,1).translate(0,.5,0),sc:[1.5,7,1.5],col:[8016432]},{geo:()=>new g(1,1,1).translate(0,.5,0),sc:[6,5,6],col:[4171834,5816650,15267071],top:6.5}],neon:[{geo:()=>new d(1,1,4).translate(0,.5,0),sc:[9,12,9],col:[1311782]}]};function N(e){return se[e]||null}var P=e=>new _(e),F=[{id:`gercekci`,key:`real`,name:`GERÇEKÇİ`,base:`std`,sky:[4282490,10134445,15319962],kind:0,sunC:16761466,fog:[13483950,25,280],hemi:[9085636,4078650,.8],sun:[16764822,2.6],flash:16777215},{id:`cizgi`,key:`cartoon`,name:`ÇİZGİ FİLM`,base:`toon`,sky:[687103,3716863,12579071],kind:4,sunC:16769354,fog:[14218495,110,420],hemi:[16777215,14083327,1.2],sun:[16774876,2.2],ink:{c:723732,w:3.4,wob:0},flash:16773754},{id:`murekkep`,key:`ink`,name:`ÇÖP ADAM`,base:`lambert`,sky:[16117985,16117985,16117985],kind:2,sunC:0,fog:[16117985,70,320],hemi:[16777215,7829367,1],sun:[16777215,2.2],ink:{c:1118488,w:2.4,wob:.9},flash:16117985,stick:!0},{id:`orman`,key:`forest`,name:`TUHAF ORMAN`,base:`lambert`,sky:[1312302,5906032,14121632],kind:0,sunC:16751317,fog:[3874130,40,250],hemi:[13674751,1854008,1.4],sun:[16757734,1.3],flash:14121727},{id:`piksel`,key:`pixel`,name:`RETRO PİKSEL`,base:null,post:`pixel`,pal:5,sky:[1777006,4943584,16757867],kind:1,sunC:16769162,fog:[16757867,45,230],flash:16777215},{id:`neon`,key:`neon`,name:`NEON SYNTHWAVE`,base:`basic`,sky:[524828,3410266,16727968],kind:3,sunC:16764992,fog:[2229824,25,260],ink:{c:16722902,w:1.8,wob:0},flash:16728016},{id:`blok`,key:`block`,name:`BLOK DÜNYA`,base:`lambert`,sky:[5211903,9287935,13624575],kind:1,sunC:16774064,fog:[12376319,50,240],hemi:[16777215,9083514,1.35],sun:[16774880,1.7],flash:16777215}];for(let e of F)e.cSky=e.sky.map(P),e.cSun=P(e.sunC),e.cFog=P(e.fog[0]),e.cFlash=P(e.flash),e.hemi&&(e.cH0=P(e.hemi[0]),e.cH1=P(e.hemi[1])),e.sun&&(e.cS=P(e.sun[0])),e.ink&&(e.cInk=P(e.ink.c));var I=e=>F.find(t=>t.id===e||t.key===e)||null,L=.1,R=320,z=60,B=`patpat.secretZones`;function V(e,t){let n=(e^Math.imul(t+40503,2246822507))>>>0;return n=Math.imul(n^n>>>16,2146121005),n=Math.imul(n^n>>>15,2221713035),n^=n>>>16,(n>>>0)/4294967296}function H(e){e>>>=0;for(let t=2;t<=z;t++)if(V(e,t)<.1)return{n:t,id:F[Math.floor(V(e^1540483477,t)*F.length)].id};return null}var U=e=>e.depth>=1&&!e.duel&&!G().length?{n:2,id:F[(e.seed>>>0)%F.length].id}:H(e.seed),W=e=>!(!e||!e.chapters||e.level||e.tut||e.daily);function G(){try{let e=JSON.parse(localStorage.getItem(B)||`[]`);return Array.isArray(e)?e:[]}catch{return[]}}function ce(e){let t=G();if(!t.includes(e)){t.push(e);try{localStorage.setItem(B,JSON.stringify(t))}catch{}}return t.length}if(typeof location<`u`&&typeof window<`u`)try{let e=new URLSearchParams(location.search).get(`zone`);e&&(window.__forceZone=e)}catch{}new f,new f,new f,new f;var K=new f,q=new f,J=new i,Y=new f,X=new p,Z=new f(0,1,0),le=new _,ue=class{constructor({renderer:e=null,scene:t,camera:n=null,post:r=null,gov:i=null}){Object.assign(this,{renderer:e,scene:t,camera:n,post:r,gov:i}),this.Z=null,this.on=!1,this.trk=null,this.roll=null,this.used=!1,this.cache=new Map,this.cacheF=new Map,this.back=new Map,this.ckey=``,this.list=[],this.scanT=0,this.time=0,this.skyMat=null,this.hull=null,this.envTex=null,this.decor={},this.stick=null,this._visit=e=>this.swap(e),this._unvisit=e=>{let t=e.isMesh&&this.back.get(e.material);t&&(e.material=t,e.layers.disable(7))},this._sync=(e,t)=>{e.opacity=t.opacity,e.visible=t.visible,t.color&&e.color&&e.color.copy(t.color),t.emissive&&e.emissive&&e.emissive.copy(t.emissive)}}tick(e,t){if(!e||!e.track||e.state===`idle`){this.on&&this.exit(!1);return}e.track!==this.trk&&(this.on&&this.exit(!0),this.trk=e.track,this.used=!1,this.roll=W(e)?U(e):null,this.dropCache());let n=typeof window<`u`?window.__forceZone:null;if(n){window.__forceZone=null,this.on&&this.exit(!1);let t=I(n);t&&this.enter(t,e,e.b.s+320,!0)}let r=e.chap;if(!this.on&&!this.used&&this.roll&&r&&!r.bonus&&r.n===this.roll.n&&e.b.s>=(r.r0??r.s0)&&e.state===`play`&&this.enter(I(this.roll.id),e,Math.min(r.s1-10,(r.r0??r.s0??e.b.s)+320),!1),this.on){if(e.b.s>=this.s1||e.state===`over`||e.state===`finished`){this.exit(!1);return}this.frame(e,t)}}enter(t,n,r,i){this.Z=t,this.on=!0,this.used=!0,this.s1=r,this.run=n,this.env=n.env;let a=!!(this.post?.lite||this.gov?.lite);this.base=t.base===`std`&&a?`lambert`:t.base,this.ckey!==t.key+this.base&&this.dropCache(),this.ckey=t.key+this.base,this.mc=n.mutCoin,i||(n.mutCoin=this.mc*2),this.ball=n.ctx?.ball?.snow||null;let o=this.env;if(o?.sky){this.skyMat=this.skyMat||M(),this.sky0=o.sky.material,o.sky.material=this.skyMat;let e=this.skyMat.uniforms;e.zTop.value.copy(t.cSky[0]),e.zMid.value.copy(t.cSky[1]),e.zHor.value.copy(t.cSky[2]),e.zSunC.value.copy(t.cSun),e.zKind.value=t.kind}if(this.post&&(this.mode0=this.post.mode,this.post.setMode(t.post||`normal`),this.post.mat?.uniforms.uPal&&(this.post.mat.uniforms.uPal.value=t.pal||9)),t.ink&&(this.hull=this.hull||oe(),C.zInk.value.copy(t.cInk),C.zWob.value=t.ink.wob),this.env0=this.scene.environment,t.key===`real`&&this.renderer&&!this.envTex&&!a&&(this.envTex=de(this.renderer,t)),this.decorOn(t,n.b.s),t.stick&&this.stickOn(n.yeti),this.scanT=0,this.swapAll(),$(t.cFlash),!i){let r=n.ctx?.ui;n.queueBanner?.(e(`GİZLİ BÖLGE`)+`: `+e(t.name)+`! · `+e(`x2 KAR TANESİ`),5,1.8,!0);let i=ce(t.id),a=()=>r?.toastSoft?.(e(`${i}/${F.length} gizli bölge bulundu`),{icon:`🗝️`,prio:2,info:!0});n.after?n.after(2.2,a):a(),n.ctx?.meta?.track?.(`secret_zone`,{id:t.id,n:this.roll?.n||0,found:i})}}exit(e){let t=this.Z,n=this.env,r=this.run;this.on=!1;for(let e of this.list){let t=this.back.get(e.material);t&&(e.material=t),e.layers.disable(7)}this.list.length=0,this.scene.traverse(this._unvisit),n?.sky&&this.sky0&&(n.sky.material=this.sky0),this.sky0=null,n&&(n._lookDirty=!0),this.post&&t&&(this.post.setMode(this.mode0),this.post.mat?.uniforms.uPal&&(this.post.mat.uniforms.uPal.value=9)),t&&(this.scene.environment=this.env0||null);for(let e in this.decor)this.decor[e].forEach(e=>e.mesh.removeFromParent());this.stick&&this.stickOff(),!e&&r&&(r.mutCoin=this.mc),t&&!e&&$(t.cFlash),this.Z=null,this.run=null,this.env=null}dropCache(){this.cache.forEach(e=>e.dispose()),this.cacheF.forEach(e=>e.dispose()),this.cache.clear(),this.cacheF.clear(),this.back.clear(),this.ckey=``}swap(e){if(!e.isMesh||e===this.env?.sky)return;if(e===this.ball){this.Z.ink&&!e.layers.isEnabled(7)&&(e.layers.enable(7),this.list.push(e));return}let t=e.material;if(!t||Array.isArray(t)||t.isShaderMaterial||t.userData.zone||t.transparent&&!t.depthWrite)return;let n=!e.geometry?.attributes?.normal,r=n?this.cacheF:this.cache,i=r.get(t);i||(i=k(t,this.Z.key,this.base,n),r.set(t,i),this.back.set(i,t)),e.material=i,this.list.push(e),this.Z.ink&&!n&&!t.transparent&&e.layers.enable(7)}swapAll(){this.Z.base&&(this.scene.traverse(this._visit),this.cache.forEach(this._sync),this.cacheF.forEach(this._sync))}frame(e,t){let n=this.Z,r=this.env,i=!!(this.post?.lite||this.gov?.lite);this.time+=t,C.zT.value=this.time,(this.scanT-=t)<=0&&(this.scanT=.25,this.swapAll()),this.renderer&&(C.zDpr.value=this.renderer.getPixelRatio(),this.renderer.getDrawingBufferSize(C.zRes.value),C.zW.value=(n.ink?n.ink.w:2)*C.zDpr.value),this.outline=!!n.ink,n.key===`real`&&(this.scene.environment=!i&&(!this.gov||this.gov.level<=1)?this.envTex:null),r&&(r.fog.color.copy(n.cFog),r.bg?.copy?.(n.cFog),r.fog.near=n.fog[1],r.fog.far=Math.max(n.fog[2],2*(e.b.vs||0)),n.hemi&&r.hemi&&(r.hemi.color.copy(n.cH0),r.hemi.groundColor.copy(n.cH1),r.hemi.intensity=n.hemi[2]),n.sun&&r.sunL&&(r.sunL.color.copy(n.cS),r.sunL.intensity=n.sun[1]),r.bd&&(r.bd.visible=!1),r.disc&&(r.disc.visible=!1),r.stars&&(r.stars.visible=!1),r.aurora&&(r.aurora.visible=!1),this.skyMat&&this.skyMat.uniforms.zSun.value.set(r._fx||0,.07,r._fz||-1).normalize()),this.decorFrame(e,i),this.stick&&this.stickFrame(e.yeti)}render(){if(!this.on||!this.renderer)return!1;let e=this.renderer,t=this.scene,n=this.camera;if(this.post?this.post.render(t,n):e.render(t,n),this.outline&&!(this.post&&this.post.usesTarget())){let r=n.layers.mask,i=t.background,a=e.autoClear;n.layers.set(7),t.overrideMaterial=this.hull,t.background=null,e.autoClear=!1,e.render(t,n),n.layers.mask=r,t.overrideMaterial=null,t.background=i,e.autoClear=a}return!0}decorOn(e,t){let n=N(e.key);if(!n)return;let r=this.decor[e.key];r||(r=this.decor[e.key]=n.map(t=>{let n=new u(t.geo(),k(new l({color:16777215}),e.key,e.base===`basic`?`basic`:`lambert`,!1),22);n.frustumCulled=!1,n.instanceMatrix.setUsage(a);for(let e=0;e<22;e++)n.setColorAt(e,le.setHex(t.col[e%t.col.length]));return{mesh:n,k:t}}),this.dS=new Float32Array(22),this.dU=new Float32Array(22),this.dK=new Float32Array(22),this.dL=new Float32Array(22),this.dY=new Float32Array(22)),this.seed=12345;for(let n=0;n<22;n++)this.place(n,t+30+n*16,e);for(let t of r)this.scene.add(t.mesh),e.ink&&t.mesh.layers.enable(7)}rnd(){return this.seed=Math.imul(this.seed,1664525)+1013904223>>>0,this.seed/4294967296}place(e,t,n){this.dS[e]=t,this.dU[e]=(this.rnd()<.5?-1:1)*(15+this.rnd()*22),this.dK[e]=.6+this.rnd()*.9,this.dY[e]=this.rnd()*6.283,this.dL[e]=n.key===`forest`&&this.rnd()<.4?4+this.rnd()*10:n.key===`neon`?-2:0}decorFrame(e,t){let n=this.decor[this.Z.key],r=e.track;if(!n||!r?.toWorld)return;let i=e.b.s,a=t?10:22;for(let e=0;e<22;e++){this.dS[e]<i-20&&this.place(e,this.dS[e]+352,this.Z),r.toWorld(this.dS[e],this.dU[e],0,K);let t=this.dL[e]>0?this.dL[e]+Math.sin(this.time*.9+e)*.8:this.dL[e];for(let r=0;r<n.length;r++){let i=n[r],a=i.k,o=this.dK[e];J.setFromAxisAngle(Z,this.dY[e]+(this.dL[e]>0?this.time*.2:0)),q.set(K.x,K.y+t+(a.top||0)*o,K.z),Y.set(a.sc[0]*o,a.sc[1]*o,a.sc[2]*o),i.mesh.setMatrixAt(e,X.compose(q,J,Y))}}for(let e=0;e<n.length;e++)n[e].mesh.count=a,n[e].mesh.instanceMatrix.needsUpdate=!0}stickOn(e){let n=e?.mesh;if(!n)return;let r=[];if(n.traverse(e=>{e.isBone&&e.parent?.isBone&&r.push(e)}),!r.length)return;let i=new u(new v(1,1,1,5).translate(0,.5,0),new c({color:1118488}),r.length);i.frustumCulled=!1,i.instanceMatrix.setUsage(a);let o=new y(new t(1,14,10),new c({color:16117985}));o.layers.enable(7),o.frustumCulled=!1,i.material.userData.zone=o.material.userData.zone=`ink`,this.scene.add(i,o),this.stick={lines:i,head:o,bones:r,hb:n.getObjectByName(`head`)||r[r.length-1],vis0:n.visible,yeti:e}}stickFrame(e){let t=this.stick,n=!!e?.group?.visible;if(t.lines.visible=t.head.visible=n,e.mesh.visible=!n,n){for(let e=0;e<t.bones.length;e++){let n=t.bones[e];K.setFromMatrixPosition(n.parent.matrixWorld),q.setFromMatrixPosition(n.matrixWorld).sub(K);let r=q.length()||.001;J.setFromUnitVectors(Z,q.multiplyScalar(1/r)),Y.set(.07,r,.07),t.lines.setMatrixAt(e,X.compose(K,J,Y))}t.lines.instanceMatrix.needsUpdate=!0,t.head.position.setFromMatrixPosition(t.hb.matrixWorld),t.head.scale.setScalar(.34)}}stickOff(){let e=this.stick;this.stick=null,e.yeti.mesh&&(e.yeti.mesh.visible=e.vis0);for(let t of[e.lines,e.head])t.removeFromParent(),t.geometry.dispose(),t.material.dispose();e.lines.dispose()}};function de(e,n){try{let r=new x(e),i=new ee,a=M(),o=new t(1,24,12),s=a.uniforms;s.zTop.value.copy(n.cSky[0]),s.zMid.value.copy(n.cSky[1]),s.zHor.value.copy(n.cSky[2]),s.zSunC.value.copy(n.cSun),s.zSun.value.set(.4,.5,-.75).normalize(),i.add(new y(o,a));let c=r.fromScene(i,.02,.1,10).texture;return r.dispose(),o.dispose(),a.dispose(),c}catch{return null}}var Q=null;function $(e){typeof document<`u`&&document.body&&(Q||(Q=document.createElement(`div`),Q.style.cssText=`position:fixed;inset:0;pointer-events:none;z-index:50;opacity:0;`,document.body.appendChild(Q)),Q.style.background=`#`+e.getHexString(),Q.style.transition=`none`,Q.style.opacity=`0.4`,Q.offsetWidth,Q.style.transition=`opacity 0.5s ease-out`,Q.style.opacity=`0`)}export{ue as SecretZones,F as ZONES,R as ZONE_LEN,L as ZONE_P,W as zoneAllowed,I as zoneBy,U as zoneDue,H as zoneRoll,G as zonesFound};