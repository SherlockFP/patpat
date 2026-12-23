import{At as e,Cr as t,It as n,Un as r,Wn as i,_ as a,br as o,bt as s,ct as c,vr as l,zt as u}from"./three.core-BQZWkHg4.js";var d=[{id:`normal`,name:`NORMAL`},{id:`toon`,name:`ÇİZGİ FİLM`},{id:`pixel`,name:`PİKSEL`},{id:`postcard`,name:`KARTPOSTAL`}],f=.6,p=1/255,m={uTime:{value:0},uToon:{value:0},uSnap:{value:new l(0,0)},uSparkle:{value:1},uTail:{value:0},uGrade:{value:new o(1.12,.22,.26,.5)},uSh:{value:new a().setRGB(.94,.97,1.04)},uHi:{value:new a().setRGB(1.04,1.01,.96)},uRim:{value:new a(7314136)},uFlash:{value:new o(1,1,1,0)},uView:{value:new l(1,1)},uBall:{value:new o(0,0,0,0)},uAO:{value:f},uFx:{value:1},uLite:{value:0}},h=0,g=1;function _(){m.uTail.value=h*g}function v(e){h=+!!e,_()}var y=`
varying vec3 vCigW;
uniform vec2 uSnap;
`,b=`
#include <project_vertex>
{
  vec4 cigW = vec4( transformed, 1.0 );
  #ifdef USE_BATCHING
    cigW = batchingMatrix * cigW;
  #endif
  #ifdef USE_INSTANCING
    cigW = instanceMatrix * cigW;
  #endif
  vCigW = ( modelMatrix * cigW ).xyz;
  // PSX-style vertex wobble: snap clip-space positions to the low-res pixel grid.
  if ( uSnap.x > 0.0 ) {
    gl_Position.xy = floor( gl_Position.xy / gl_Position.w * uSnap + 0.5 ) / uSnap * gl_Position.w;
  }
}
`,x=`
uniform float uToon;
uniform float uTail;
uniform vec4 uGrade;
uniform vec3 uSh;
uniform vec3 uHi;
uniform vec2 uView;
uniform vec4 uFlash;
// Final colour (display space, after fog): saturation, soft S-curve contrast, cool-shadow / warm-highlight split, vignette, dither.
vec3 cigFinish( vec3 c ) {
  if ( uTail < 0.5 ) return c;
  float gk = 1.0 - uToon; // the cartoon look keeps its own colours: only the vignette applies
  c = clamp( c, 0.0, 1.0 );
  float l = dot( c, vec3( 0.299, 0.587, 0.114 ) );
  c = clamp( mix( vec3( l ), c, mix( 1.0, uGrade.x, gk ) ), 0.0, 1.0 );
  c = mix( c, c * c * ( 3.0 - 2.0 * c ), uGrade.y * gk );
  c *= mix( vec3( 1.0 ), mix( uSh, uHi, smoothstep( 0.15, 0.85, l ) ), gk );
  vec2 q = gl_FragCoord.xy / uView - 0.5;
  c *= 1.0 - uGrade.z * smoothstep( 0.45, 1.1, length( q * vec2( 1.0, 0.85 ) ) * 1.414 );
  if ( uFlash.w > 0.001 ) c = mix( c, uFlash.rgb, uFlash.w );
  float n = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
  return c + ( n - 0.5 ) * ${p.toFixed(6)};
}
`,S=`gl_FragColor.rgb = cigFinish( gl_FragColor.rgb );`,C=`
varying vec3 vCigW;
uniform float uTime;
uniform float uSparkle;
uniform vec4 uBall;
uniform float uAO;
uniform vec3 uRim;
#ifdef CIG_KIT
uniform vec2 uKit; // x: window glow, y: the least share of its own colour
#endif
float cigHash( vec3 p ) {
  p = fract( p * 0.3183099 + 0.1 );
  p *= 17.0;
  return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) );
}
`,w=`
{
  vec3 cigAlb = max( diffuseColor.rgb, vec3( 0.02 ) );
  float cigAlbL = dot( cigAlb, vec3( 0.299, 0.587, 0.114 ) );
  float cigL = dot( outgoingLight, vec3( 0.299, 0.587, 0.114 ) );
  float cigShade = cigL / cigAlbL; // ≈ received light
  vec3 cigView = normalize( vViewPosition );
  float cigCool = 0.0; // snow: the warm half of the grade stays off it

  // The snowball (view space): squared distance from this fragment to its centre (uBall.w = 0 means no ball: nothing is ever "near").
  vec3 cigD = uBall.xyz + vViewPosition;
  float cigD2 = max( dot( cigD, cigD ), 0.0001 );
  float cigR2 = uBall.w * uBall.w;

  #ifdef CIG_SNOW
    // Only bright, near-white texels are "snow" (dirt, roads and stripes stay as they are).
    float cigWhite = smoothstep( 0.6, 0.82, min( cigAlb.r, min( cigAlb.g, cigAlb.b ) ) );
    cigCool = cigWhite;
    float cigDist = length( vViewPosition );
    #ifndef CIG_KIT
    // Ground relief (world space): wide wind drifts as a fake height field, blue on the lee side and where the snow tilts, a soft
    // shadow where a bank rises out of the track. No texture, no extra draw call. Far from the lens the drifts are seven times wider
    // (a giant ball's camera sits hundreds of metres out: the near ones would shimmer there as a fine weave). Not on the ball itself.
    if ( cigD2 > cigR2 * 1.5 || dot( normal, cigD ) > 0.0 ) {
      vec3 cigAx = ( viewMatrix * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz; // the world x axis as the camera sees it
      float far = smoothstep( 70.0, 240.0, cigDist );
      vec2 p = vCigW.xz, q = p * 0.14;
      float a1 = p.x * 0.33 + p.y * 0.21 + 2.2 * sin( p.y * 0.047 + p.x * 0.028 );
      float a2 = p.x * -0.14 + p.y * 0.36 + 1.6 * sin( p.x * 0.11 );
      float b1 = q.x * 0.33 + q.y * 0.21 + 2.2 * sin( q.y * 0.047 + q.x * 0.028 );
      float b2 = q.x * -0.14 + q.y * 0.36 + 1.6 * sin( q.x * 0.11 );
      float drift = mix( sin( a1 ) * 0.65 + sin( a2 ) * 0.35, sin( b1 ) * 0.65 + sin( b2 ) * 0.35, far );                  // -1..1
      float lee = mix( cos( a1 ) * 0.65 + cos( a2 ) * 0.35, cos( b1 ) * 0.65 + cos( b2 ) * 0.35, far );                    // slope of that field: which side of the drift this is
      float tilt = abs( dot( normal, cigAx ) );                            // how far the snow leans sideways
      float shade = clamp( smoothstep( 0.0, 0.75, -lee ) * 0.75 + smoothstep( 0.18, 0.75, tilt ), 0.0, 1.0 );
      shade = max( shade, 0.8 * smoothstep( 0.1, 0.2, tilt ) * ( 1.0 - smoothstep( 0.24, 0.36, tilt ) ) );   // the foot of the bank
      outgoingLight *= mix( vec3( 1.0 ), vec3( 0.80, 0.88, 0.99 ), shade * cigWhite );
      outgoingLight *= 1.0 + cigWhite * ( 0.05 * smoothstep( 0.2, 0.9, lee ) - 0.035 * smoothstep( 0.1, 1.0, -drift ) );
      // Fine wind ripples across the powder, gone where they would be thinner than a few pixels.
      float cigRip = sin( vCigW.x * 0.85 + sin( vCigW.z * 0.23 ) * 3.0 + vCigW.z * 0.31 );
      outgoingLight *= 1.0 - cigWhite * 0.045 * ( cigRip * 0.5 + 0.5 ) * ( 1.0 - far );
    }
    #endif
    // Snow is never grey in shade: it goes cool blue. Lit snow is the lightest, coolest thing in the picture: a warm sun may not turn it beige.
    float cigSh = 1.0 - smoothstep( 0.5, 1.05, cigShade );
    outgoingLight = mix( outgoingLight, outgoingLight * vec3( 0.72, 0.84, 1.06 ) * 1.1, cigSh * cigWhite );
    outgoingLight = mix( outgoingLight, dot( outgoingLight, vec3( 0.299, 0.587, 0.114 ) ) * vec3( 1.02, 1.09, 1.19 ), 0.6 * cigWhite * smoothstep( 0.55, 1.05, cigShade ) );
    // Glitter: tiny world-anchored points that twinkle as the camera moves; the snow the ball just churned up glitters more.
    if ( uSparkle > 0.0 && cigDist < 70.0 ) {
      float cigFresh = cigD2 < cigR2 * 64.0 ? 1.0 - smoothstep( 1.4 * uBall.w, 8.0 * uBall.w, sqrt( cigD2 ) ) : 0.0;
      float cellK = 2.6;
      vec3 cell = floor( vCigW * cellK );
      float h = cigHash( cell );
      vec3 f = fract( vCigW * cellK ) - 0.5;
      float pr = 0.09 + cigDist * 0.0035;
      float dotMask = 1.0 - smoothstep( pr * 0.5, pr, length( f ) );
      float tw = fract( h * 37.1 + dot( cigView, vec3( 2.7, 4.1, 1.9 ) ) * 1.3 + uTime * 0.25 );
      float twinkle = smoothstep( 0.7, 1.0, tw );
      float spark = step( 0.82 - 0.14 * cigFresh, h ) * dotMask * twinkle * ( 1.0 - cigDist / 70.0 );
      outgoingLight += vec3( 1.0, 0.98, 0.92 ) * spark * cigWhite * ( 1.4 + 1.2 * cigFresh ) * uSparkle;
    }
  #endif

  if ( cigD2 < cigR2 * 30.0 ) {
    // Does this fragment's normal look away from the ball's centre (< 0: the ball's own skin) or at it (> 0: a surface near the ball)?
    float cigFacing = dot( normal, cigD ) * inversesqrt( cigD2 );
    if ( cigFacing < -0.6 ) {
      // The ball's own skin: a tinted rim at grazing angles lifts it off the background (dark blue on pale biomes, bright on dark ones).
      if ( cigD2 < cigR2 * 1.5 ) {
        // (also outside YETI RUSH, at 80%: the lobby / ÇIĞ ball is white on white otherwise)
        // The ball is the star: near-white skin lifted toward pure white, a soft tinted rim for depth, a crisp dark-blue ink outline and a glint.
        // (the outline uses the shading normal, not the ball centre: the squashed / lumpy ball is no sphere. Dark on every biome: the white body pops on the dark ones.)
        vec3 cigSn = -cigD * inversesqrt( cigD2 );
        float cigNv = clamp( dot( normal, cigView ), 0.0, 1.0 );
        float cigRim = pow( 1.0 - cigNv, 1.7 );
        float cigWh = smoothstep( 0.55, 0.8, min( cigAlb.r, min( cigAlb.g, cigAlb.b ) ) );
        outgoingLight = mix( outgoingLight, vec3( 1.0 ), 0.52 * cigWh );
        // Form light by the sphere direction (the lumps do not break it up): warm white where the key light falls, snow-blue round the far side and under.
        float cigKey = smoothstep( -0.15, 0.92, dot( cigSn, vec3( -0.42, 0.62, 0.66 ) ) );
        outgoingLight *= mix( vec3( 1.0 ), mix( vec3( 0.52, 0.66, 0.94 ), vec3( 1.07, 1.04, 0.98 ), cigKey ), cigWh );
        outgoingLight = mix( outgoingLight, uRim, clamp( cigRim * uGrade.w * mix( 0.8, 1.0, uTail ) * 0.5, 0.0, 1.0 ) );
        float cigGl = smoothstep( 0.955, 0.99, dot( cigSn, vec3( -0.42, 0.62, 0.66 ) ) );
        outgoingLight += vec3( 1.0 ) * cigGl * ( 0.55 + 0.45 * sin( uTime * 7.0 ) ) * cigWh;
        outgoingLight = mix( outgoingLight, vec3( 0.003, 0.012, 0.075 ), ( 1.0 - smoothstep( 0.27, 0.37, cigNv ) ) * 0.96 );
      }
    } else if ( cigFacing > 0.0 ) {
      // Soft contact shadow on whatever surface is near the ball (sphere ambient occlusion): follows the track, ramps, walls and props.
      float cigOcc = clamp( cigFacing * cigR2 / cigD2, 0.0, 1.0 ) * uAO * ( 1.0 - 0.5 * uToon );
      outgoingLight *= vec3( 1.0 - 0.55 * cigOcc, 1.0 - 0.45 * cigOcc, 1.0 - 0.28 * cigOcc );
    }
  }

  #ifdef CIG_KIT
    // A kit model never goes muddy in dark or tinted light, and its lamp-yellow panes glow.
    outgoingLight = max( outgoingLight, diffuseColor.rgb * uKit.y );
    #ifdef USE_COLOR
    {
      vec3 w = vColor.rgb;
      float pane = step( 0.55, w.r ) * step( 0.56, w.g / max( w.r, 0.001 ) ) * step( w.g, w.r * 0.73 ) * step( w.r * 0.052, w.b ) * step( w.b, w.r * 0.18 );
      outgoingLight += diffuseColor.rgb * pane * uKit.x;
    }
    #endif
  #endif

  if ( uToon > 0.5 ) {
    // Cel shading: 3 flat light bands, hue of the lighting kept.
    float band = cigShade < 0.55 ? 0.55 : ( cigShade < 0.95 ? 0.84 : 1.12 );
    outgoingLight = outgoingLight * ( band / max( cigShade, 0.05 ) );
    // Comic colours: push saturation.
    float tl = dot( outgoingLight, vec3( 0.299, 0.587, 0.114 ) );
    outgoingLight = max( mix( vec3( tl ), outgoingLight, 1.35 ), 0.0 );
    // Ink edges where faces turn away from the camera.
    float ndv = abs( dot( normal, cigView ) );
    outgoingLight *= mix( 0.12, 1.0, smoothstep( 0.16, 0.34, ndv ) );
  }
  else if ( uTail < 0.5 ) {
    // Legacy grade (ÇIĞ, pixel, postcard): gentle saturation, cool shadows / warm highlights.
    float gl = dot( outgoingLight, vec3( 0.299, 0.587, 0.114 ) );
    outgoingLight = max( mix( vec3( gl ), outgoingLight, 1.14 ), 0.0 );
    outgoingLight *= mix( vec3( 0.93, 0.97, 1.05 ), mix( vec3( 1.05, 1.01, 0.95 ), vec3( 1.0, 1.01, 1.03 ), cigCool ), smoothstep( 0.15, 0.85, gl ) );
  }
}
#include <opaque_fragment>
`,T=new WeakSet;function E(e,{snow:t=!1,kit:n=null}={}){if(!e||T.has(e))return e;T.add(e);let r=e.onBeforeCompile;e.onBeforeCompile=(i,a)=>{r?.call(e,i,a);for(let e of[`uTime`,`uToon`,`uSnap`,`uSparkle`,`uTail`,`uGrade`,`uSh`,`uHi`,`uRim`,`uView`,`uFlash`,`uBall`,`uAO`])i.uniforms[e]=m[e];i.vertexShader=i.vertexShader.replace(`#include <common>`,`#include <common>\n${y}`).replace(`#include <project_vertex>`,b),n&&(i.uniforms.uKit={value:new l(n.glow,n.floor)});let o=i.fragmentShader.replace(`#include <common>`,`#include <common>\n${t?`#define CIG_SNOW
`:``}${n?`#define CIG_KIT
`:``}${x}${C}`);o=o.replace(`#include <opaque_fragment>`,w),i.fragmentShader=o.replace(`#include <fog_fragment>`,`#include <fog_fragment>\n${S}`)};let i=n?`cig-kit`:t?`cig-snow`:`cig-std`,a=e.customProgramCacheKey?.bind(e);return e.customProgramCacheKey=()=>`${a?a():``}|${i}`,e.needsUpdate=!0,e}var D=new WeakSet;function O(e){if(!e||D.has(e)||T.has(e))return e;D.add(e);let t=e.onBeforeCompile;e.onBeforeCompile=(n,r)=>{t?.call(e,n,r);for(let e of[`uToon`,`uTail`,`uGrade`,`uSh`,`uHi`,`uView`,`uFlash`])n.uniforms[e]=m[e];n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>\n${x}`).replace(`#include <fog_fragment>`,`#include <fog_fragment>\n${S}`)};let n=e.customProgramCacheKey?.bind(e);return e.customProgramCacheKey=()=>`${n?n():``}|cig-tail`,e.needsUpdate=!0,e}function k(e={}){let t=e.dprMax||1,n=Math.min(e.dprMin??1,t),r=e.step||.25,i=e.downMs??21,a=e.upMs??17.5,o=(e.windowS??2)*1e3,s=e.upWindows??3,c=e.cooldownS??6,l=e.stallMs??100,u=e.severe??1.35,d=Math.ceil((t-n)/r-1e-6),f=d+1,p={level:0,dpr:t,lite:!1,tick:S},m=()=>{p.dpr=Math.max(n,t-r*Math.min(p.level,d)),p.lite=p.level>d};p.level=Math.max(0,Math.min(f,e.start|0)),m();let h=0,g=0,_=0,v=s,y=0,b=1e9,x=1e9;function S(e){if(!(e>0)||e>l||(h+=e,g++,y-=e/1e3,h<o))return!1;let t=h/g;h=0,g=0,b+=o/1e3,x+=o/1e3;let n=!1;return t>i?(_=0,p.level<f&&(p.level=Math.min(f,p.level+(t>i*u?2:1)),n=!0,y=c,b<15&&(v=Math.min(s*8,v*2)),x=0)):t<a?++_>=v&&y<=0&&p.level>0&&(p.level--,n=!0,_=0,y=c,b=x=0):_=0,x>90&&(v=s),n&&m(),n}return p}var A=`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }
`,j=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene;
uniform vec2 uRes;
uniform float uTime;
uniform int uMode; // 2 = pixel, 3 = postcard
uniform float uPal; // pixel: colour levels per channel (9; a RETRO PİKSEL secret zone uses fewer)

float bayer4( vec2 p ) {
  vec2 q = mod( floor( p ), 4.0 );
  int i = int( q.x ) + int( q.y ) * 4;
  int m[16] = int[16]( 0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5 );
  return ( float( m[i] ) + 0.5 ) / 16.0;
}
float hash12( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}

void main() {
  vec3 c = texture2D( tScene, vUv ).rgb;
  c = pow( max( c, 0.0 ), vec3( 1.0 / 2.2 ) ); // linear → display

  if ( uMode == 2 ) {
    // Retro: limited palette with ordered dithering on the low-res grid.
    float levels = uPal;
    float d = bayer4( vUv * uRes ) - 0.5;
    c = floor( c * ( levels - 1.0 ) + 0.5 + d * 0.55 ) / ( levels - 1.0 );
    c = mix( c, c * vec3( 1.02, 1.0, 1.06 ), 0.5);
  } else if ( uMode == 3 ) {
    // Postcard: warm, slightly faded print with vignette and paper grain.
    float l = dot( c, vec3( 0.299, 0.587, 0.114 ) );
    c = mix( vec3( l ), c, 1.35 );
    c = ( c - 0.5 ) * 1.12 + 0.5;
    c = c * vec3( 1.07, 1.0, 0.86 ) + vec3( 0.02, 0.012, 0.0 );
    c = mix( c, vec3( 1.0, 0.95, 0.85 ), 0.03 );
    vec2 v = vUv - 0.5;
    c *= 1.0 - 0.42 * pow( length( v * vec2( 1.0, 0.8 ) ) * 1.35, 2.6 );
    c += ( hash12( vUv * uRes + fract( uTime ) * 91.0 ) - 0.5 ) * 0.045;
  }
  gl_FragColor = vec4( clamp( c, 0.0, 1.0 ), 1.0 );
}
`,M=class{constructor(e){this.renderer=e,this.mode=`normal`,this.lite=!1,this.rt=null,this.quadScene=new r,this.quadCam=new n(-1,1,1,-1,0,1),this.mat=new i({vertexShader:A,fragmentShader:j,uniforms:{tScene:{value:null},uRes:{value:new l(1,1)},uTime:m.uTime,uMode:{value:0},uPal:{value:9}},depthTest:!1,depthWrite:!1});let t=new s(new u(2,2),this.mat);t.frustumCulled=!1,this.quadScene.add(t),this.size=new l}setMode(e){this.mode=d.some(t=>t.id===e)?e:`normal`,m.uToon.value=+(this.mode===`toon`),g=+(this.mode===`normal`||this.mode===`toon`),this.applyFlags(),this.mat.uniforms.uMode.value=this.mode===`pixel`?2:this.mode===`postcard`?3:0,this.resize()}setLite(e){this.lite=!!e,this.applyFlags()}applyFlags(){let e=this.mode===`pixel`||this.lite;m.uSparkle.value=+!e,m.uFx.value=+!e,m.uAO.value=f,m.uLite.value=+!!this.lite,_()}usesTarget(){return this.mode===`pixel`||this.mode===`postcard`}resize(){if(this.renderer.getDrawingBufferSize(this.size),m.uView.value.copy(this.size),!this.usesTarget()){m.uSnap.value.set(0,0),this.rt&&(this.rt.dispose(),this.rt=null);return}let n=this.size.x,r=this.size.y;if(this.mode===`pixel`){let e=Math.min(1,400/r);n=Math.max(64,Math.round(n*e)),r=Math.round(r*e),m.uSnap.value.set(n/2,r/2)}else m.uSnap.value.set(0,0);let i=this.mode===`pixel`?e:c;(!this.rt||this.rt.width!==n||this.rt.height!==r||this.rt.texture.magFilter!==i)&&(this.rt?.dispose(),this.rt=new t(n,r,{minFilter:i,magFilter:i,depthBuffer:!0})),this.mat.uniforms.uRes.value.set(n,r)}render(e,t){let n=this.renderer;if(!this.usesTarget()){n.render(e,t);return}n.setRenderTarget(this.rt),n.render(e,t),n.setRenderTarget(null),this.mat.uniforms.tScene.value=this.rt.texture,n.render(this.quadScene,this.quadCam)}};export{E as a,k as i,m as n,O as o,d as r,v as s,M as t};