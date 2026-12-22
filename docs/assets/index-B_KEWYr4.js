const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./townbuild-9uxu8tqN.js","./three.core-CHEYeGBo.js","./config-BBjqwSvL.js","./rng-Djcx-H7i.js","./cigplan-BUuTjhGJ.js","./i18n-Cgd2jODm.js","./preload-helper-BaNbYf_w.js","./ballface-HWkDoNrl.js","./villagebuild-Cx-b2gKY.js","./assets-DjG2yWn7.js","./shaders-Bp0eju51.js","./glb-BIIiSVIS.js","./villagelife-20Lax6fG.js","./speedcues-e-1aXTgj.js","./cigplus-FKpBLlo8.js","./save-D8vTQgJQ.js","./backup-ChS_glL0.js","./ladder-n2ARtejj.js","./dist-CFbM1JHx.js","./uiicons-lQUZJAag.js","./runner-M5kRbVc-.js","./campaign-12IHPxXD.js","./skins-BGaL7dis.js","./cosmetics-CorE0xQ6.js","./accessories-CRiOFzDr.js","./biomes-AshMsO6r.js","./BufferGeometryUtils-Cv-Ho7rz.js","./music-DmcHlbZA.js","./secretzones-Cr1nJRCb.js","./runner-Cxx0E2eH.css","./shop-CJMmj2Z5.js","./meta-YRlnmpMu.js","./album-Z0GBtTA4.js","./esm-Bu-3w-fq.js","./agar-B2CTcW3F.js","./bundler-BGU2h-im.js","./agar-Be2nabMV.css","./shakeout-Dorj_HkV.js","./gallery-DTwx8PFz.js"])))=>i.map(i=>d[i]);
import{t as e}from"./preload-helper-BaNbYf_w.js";import{i as t,n,r,t as i}from"./i18n-Cgd2jODm.js";import{$n as a,A as o,An as s,Ar as c,At as l,B as u,Bn as d,Bt as f,C as p,Cr as m,Ct as h,D as g,Dn as _,Dr as v,E as y,Er as b,F as x,Fn as S,Ft as C,G as w,Hn as T,It as E,J as D,K as O,Kt as ee,Lt as k,Mn as te,Mr as ne,N as re,Nn as ie,O as ae,On as oe,Or as se,Ot as ce,P as le,Pn as ue,Qn as de,R as fe,Rt as pe,S as me,Sr as he,St as ge,T as _e,Tr as ve,U as ye,Un as be,Ut as xe,V as Se,Vn as Ce,Vt as we,W as Te,Xn as Ee,Xt as De,Y as Oe,Zt as ke,_ as A,_r as Ae,_t as je,a as Me,ar as Ne,b as Pe,br as Fe,bt as Ie,ct as Le,d as Re,dr as ze,dt as Be,fr as Ve,g as He,gr as j,h as M,hr as Ue,i as We,ir as Ge,j as N,jr as Ke,jt as qe,k as P,kn as Je,kr as Ye,kt as Xe,l as Ze,lr as Qe,lt as $e,mr as et,nr as tt,nt,or as rt,p as it,pr as at,r as ot,sr as st,st as ct,tr as lt,u as ut,ut as dt,v as ft,vt as pt,w as mt,wr as ht,x as gt,xr as _t,xt as vt,y as yt,yr as bt,yt as xt,z as St}from"./three.core-CHEYeGBo.js";import{c as Ct,f as wt,i as Tt,l as Et,o as Dt,r as Ot,s as kt,t as F,u as At}from"./config-BBjqwSvL.js";import{t as jt}from"./BufferGeometryUtils-Cv-Ho7rz.js";import{n as Mt,r as Nt,t as Pt}from"./rng-Djcx-H7i.js";import{_ as Ft,c as It,d as Lt,f as Rt,g as zt,h as Bt,l as Vt,m as Ht,n as Ut,o as Wt,p as Gt,r as Kt,t as qt,v as Jt}from"./cigplan-BUuTjhGJ.js";import{a as Yt,i as Xt,n as Zt,r as Qt,t as $t}from"./shaders-Bp0eju51.js";import{r as en,t as tn}from"./glb-BIIiSVIS.js";import{a as nn,i as rn,n as an,t as on}from"./assets-DjG2yWn7.js";import{n as sn,t as cn}from"./speedcues-e-1aXTgj.js";import{i as ln,n as un}from"./backup-ChS_glL0.js";import{C as dn,S as fn,a as pn,c as mn,d as hn,f as gn,i as _n,n as vn,r as yn,t as bn,u as xn}from"./ladder-n2ARtejj.js";import{c as Sn,i as Cn,n as wn,o as Tn,s as En,t as Dn}from"./campaign-12IHPxXD.js";import{a as On,d as kn,i as An,l as jn,o as Mn,r as Nn,s as Pn,u as Fn}from"./skins-BGaL7dis.js";import{a as In,c as Ln,d as Rn,f as I,i as zn,l as Bn,o as Vn,p as Hn,r as Un,s as Wn,t as Gn}from"./meta-YRlnmpMu.js";import{n as Kn,r as qn,t as L}from"./save-D8vTQgJQ.js";import{i as Jn,o as Yn,r as Xn}from"./cosmetics-CorE0xQ6.js";import{n as Zn,r as Qn,t as $n}from"./uiicons-lQUZJAag.js";import{t as er}from"./accessories-CRiOFzDr.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var tr=document.documentElement,nr=tr.requestFullscreen||tr.webkitRequestFullscreen,rr=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()),ir=typeof matchMedia==`function`&&matchMedia(`(pointer: coarse)`).matches;if(nr&&!rr&&ir){let e=!1,t=()=>{if(!(e||document.fullscreenElement||document.webkitFullscreenElement)){e=!0;try{Promise.resolve(nr.call(tr,{navigationUI:`hide`})).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock(`portrait`)).catch(()=>{}).then(()=>{e=!1})}catch{e=!1}}};addEventListener(`pointerup`,t,{passive:!0}),addEventListener(`touchend`,t,{passive:!0})}function ar(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function or(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var sr={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},R={common:{diffuse:{value:new A(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new je},alphaMap:{value:null},alphaMapTransform:{value:new je},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new je}},envmap:{envMap:{value:null},envMapRotation:{value:new je},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new je}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new je}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new je},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new je},normalScale:{value:new Ue(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new je},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new je}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new je}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new je}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new A(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new j},probesMax:{value:new j},probesResolution:{value:new j}},points:{diffuse:{value:new A(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new je},alphaTest:{value:0},uvTransform:{value:new je}},sprite:{diffuse:{value:new A(16777215)},opacity:{value:1},center:{value:new Ue(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new je},alphaMap:{value:null},alphaMapTransform:{value:new je},alphaTest:{value:0}}},cr={basic:{uniforms:Ye([R.common,R.specularmap,R.envmap,R.aomap,R.lightmap,R.fog]),vertexShader:sr.meshbasic_vert,fragmentShader:sr.meshbasic_frag},lambert:{uniforms:Ye([R.common,R.specularmap,R.envmap,R.aomap,R.lightmap,R.emissivemap,R.bumpmap,R.normalmap,R.displacementmap,R.fog,R.lights,{emissive:{value:new A(0)},envMapIntensity:{value:1}}]),vertexShader:sr.meshlambert_vert,fragmentShader:sr.meshlambert_frag},phong:{uniforms:Ye([R.common,R.specularmap,R.envmap,R.aomap,R.lightmap,R.emissivemap,R.bumpmap,R.normalmap,R.displacementmap,R.fog,R.lights,{emissive:{value:new A(0)},specular:{value:new A(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:sr.meshphong_vert,fragmentShader:sr.meshphong_frag},standard:{uniforms:Ye([R.common,R.envmap,R.aomap,R.lightmap,R.emissivemap,R.bumpmap,R.normalmap,R.displacementmap,R.roughnessmap,R.metalnessmap,R.fog,R.lights,{emissive:{value:new A(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:sr.meshphysical_vert,fragmentShader:sr.meshphysical_frag},toon:{uniforms:Ye([R.common,R.aomap,R.lightmap,R.emissivemap,R.bumpmap,R.normalmap,R.displacementmap,R.gradientmap,R.fog,R.lights,{emissive:{value:new A(0)}}]),vertexShader:sr.meshtoon_vert,fragmentShader:sr.meshtoon_frag},matcap:{uniforms:Ye([R.common,R.bumpmap,R.normalmap,R.displacementmap,R.fog,{matcap:{value:null}}]),vertexShader:sr.meshmatcap_vert,fragmentShader:sr.meshmatcap_frag},points:{uniforms:Ye([R.points,R.fog]),vertexShader:sr.points_vert,fragmentShader:sr.points_frag},dashed:{uniforms:Ye([R.common,R.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:sr.linedashed_vert,fragmentShader:sr.linedashed_frag},depth:{uniforms:Ye([R.common,R.displacementmap]),vertexShader:sr.depth_vert,fragmentShader:sr.depth_frag},normal:{uniforms:Ye([R.common,R.bumpmap,R.normalmap,R.displacementmap,{opacity:{value:1}}]),vertexShader:sr.meshnormal_vert,fragmentShader:sr.meshnormal_frag},sprite:{uniforms:Ye([R.sprite,R.fog]),vertexShader:sr.sprite_vert,fragmentShader:sr.sprite_frag},background:{uniforms:{uvTransform:{value:new je},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:sr.background_vert,fragmentShader:sr.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new je}},vertexShader:sr.backgroundCube_vert,fragmentShader:sr.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:sr.cube_vert,fragmentShader:sr.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:sr.equirect_vert,fragmentShader:sr.equirect_frag},distance:{uniforms:Ye([R.common,R.displacementmap,{referencePosition:{value:new j},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:sr.distance_vert,fragmentShader:sr.distance_frag},shadow:{uniforms:Ye([R.lights,R.fog,{color:{value:new A(0)},opacity:{value:1}}]),vertexShader:sr.shadow_vert,fragmentShader:sr.shadow_frag}};cr.physical={uniforms:Ye([cr.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new je},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new je},clearcoatNormalScale:{value:new Ue(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new je},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new je},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new je},sheen:{value:0},sheenColor:{value:new A(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new je},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new je},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new je},transmissionSamplerSize:{value:new Ue},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new je},attenuationDistance:{value:0},attenuationColor:{value:new A(0)},specularColor:{value:new A(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new je},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new je},anisotropyVector:{value:new Ue},anisotropyMap:{value:null},anisotropyMapTransform:{value:new je}}]),vertexShader:sr.meshphysical_vert,fragmentShader:sr.meshphysical_frag};var lr={r:0,b:0,g:0},ur=new pt,dr=new je;dr.set(-1,0,0,0,1,0,0,0,1);function fr(e,t,n,r,i,a){let o=new A(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&(i.isCubeTexture||i.mapping===306)?(l===void 0&&(l=new xt(new Ze(1,1,1),new be({name:`BackgroundCubeMaterial`,uniforms:he(cr.backgroundCube.uniforms),vertexShader:cr.backgroundCube.vertexShader,fragmentShader:cr.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(ur.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isCubeTexture&&i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(dr),l.material.toneMapped=ft.getTransfer(i.colorSpace)!==Ce,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new xt(new pe(2,2),new be({name:`BackgroundMaterial`,uniforms:he(cr.background.uniforms),vertexShader:cr.background.vertexShader,fragmentShader:cr.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=ft.getTransfer(i.colorSpace)!==Ce,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(lr,v(e)),n.buffers.color.setClear(lr.r,lr.g,lr.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function pr(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function mr(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function hr(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(Ke(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.logarithmicDepthBuffer===!0,f=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`);n.reversedDepthBuffer===!0&&f===!1&&Ke(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function gr(e){let t=this,n=null,r=0,i=!1,a=!1,o=new k,s=new je,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var _r=4,vr=6,yr=20,br=256,xr=new C,Sr=new A,Cr=null,wr=0,Tr=0,Er=!1,Dr=new j,Or=new j,kr=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Dr}=i;Cr=this._renderer.getRenderTarget(),wr=this._renderer.getActiveCubeFace(),Tr=this._renderer.getActiveMipmapLevel(),Er=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ir(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Fr(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Cr,wr,Tr),this._renderer.xr.enabled=Er,e.scissorTest=!1,Mr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Cr=this._renderer.getRenderTarget(),wr=this._renderer.getActiveCubeFace(),Tr=this._renderer.getActiveMipmapLevel(),Er=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:ct,minFilter:ct,generateMipmaps:!1,type:Te,format:De,colorSpace:dt,depthBuffer:!1},r=jr(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=jr(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Ar(r)),this._blurMaterial=Pr(r,e,t),this._ggxMaterial=Nr(r,e,t)}return r}_compileMaterial(e){let t=new xt(new Re,e);this._renderer.compile(t,xr)}_sceneToCubeUV(e,t,n,r,i){let a=new E(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(Sr),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new xt(new Ze,new Ie({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1})));let d=this._backgroundBox,f=d.material,p=!1,m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,p=!0):(f.color.copy(Sr),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;Mr(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(d,a),c.render(e,a)}c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ir()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Fr());let i=r?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=i;let o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;Mr(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,xr)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodMeshes.length;for(let t=1;t<r;t++)this._applyGGXFilter(e,t-1,t);t.autoClear=n}_applyGGXFilter(e,t,n){let r=this._renderer,i=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let s=a.uniforms,c=n/(this._lodMeshes.length-1),l=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-l*l)*(c*1.25),{_lodMax:d}=this,f=this._sizeLods[n],p=3*f*(n>d-_r?n-d+_r:0),m=4*(this._cubeSize-f);s.envMap.value=e.texture,s.roughness.value=u,s.mipInt.value=d-t,Mr(i,p,m,3*f,2*f),r.setRenderTarget(i),r.render(o,xr),s.envMap.value=i.texture,s.roughness.value=0,s.mipInt.value=d-n,Mr(e,p,m,3*f,2*f),r.setRenderTarget(e),r.render(o,xr)}_blur(e,t,n,r){let i=this._pingPongRenderTarget,a=Math.min(r,Math.PI)/Math.SQRT2;this._blurPass(e,i,t,n,a),this._blurPass(i,e,n,n,a)}_blurPass(e,t,n,r,i){let a=this._renderer,o=this._blurMaterial,s=this._lodMeshes[r];s.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=i,c.mipInt.value=this._lodMax-n;let l=this._sizeLods[r];Mr(t,3*l*(r>this._lodMax-_r?r-this._lodMax+_r:0),4*(this._cubeSize-l),3*l,2*l),a.setRenderTarget(t),a.render(s,xr)}};function Ar(e){let t=[],n=[],r=e,i=e-_r+1+vr;for(let e=0;e<i;e++){let e=2**r;t.push(e);let i=1/(e-2),a=-i,o=1+i,s=[a,a,o,a,o,o,a,a,o,o,a,o],c=new Float32Array(108),l=new Float32Array(108);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];c.set(r,18*e);for(let t=0;t<6;t++){let n=s[t*2]*2-1,r=s[t*2+1]*2-1;e===0?Or.set(1,r,n):e===1?Or.set(-n,1,-r):e===2?Or.set(-n,r,1):e===3?Or.set(-1,r,-n):e===4?Or.set(-n,-1,r):Or.set(n,r,-1),Or.toArray(l,(e*6+t)*3)}}let u=new Re;u.setAttribute(`position`,new ut(c,3)),u.setAttribute(`outputDirection`,new ut(l,3)),n.push(new xt(u,null)),r>_r&&r--}return{lodMeshes:n,sizeLods:t}}function jr(e,t,n){let r=new Fe(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function Mr(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function Nr(e,t,n){return new be({name:`PMREMGGXConvolution`,defines:{GGX_SAMPLES:br,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Lr(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Pr(e,t,n){return new be({name:`SphericalGaussianBlur`,defines:{SAMPLES:yr,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Lr(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Fr(){return new be({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:Lr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Ir(){return new be({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Lr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Lr(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var Rr=class extends Fe{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new me(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Ze(5,5,5),i=new be({name:`CubemapFromEquirect`,uniforms:he(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new xt(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=ct),new Pe(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}};function zr(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new Rr(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new kr(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new kr(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Br(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&ne(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Vr(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0?t:(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++,t)}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function l(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(i===void 0)return;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else{let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}let s=new(i.count>=65535?Ne:Ge)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function u(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:u}}function Hr(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Ur(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:ve(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Wr(e,t,n){let r=new WeakMap,i=new Ae;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new _e(h,p,m,u);g.type=St,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new Ue(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function Gr(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var Kr={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function qr(e,t,n,r,i,a){let o=new Fe(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=new Re;l.setAttribute(`position`,new fe([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute(`uv`,new fe([0,2,0,0,2,0],2));let u=new Je({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new xt(l,u),f=new C(-1,1,1,-1,0,1),p=null,m=null,h=!1,g,_=null,v=[],y=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<v.length;n++){let r=v[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){v=e,y=v.length>0&&v[0].isRenderPass===!0;let t=o.width,n=o.height;v.length>0&&s===null&&(s=new Fe(t,n,{type:Te,depthBuffer:!1,stencilBuffer:!1}),c=new Fe(t,n,{type:Te,depthBuffer:!1,stencilBuffer:!1}));for(let e=0;e<v.length;e++){let r=v[e];r.setSize&&r.setSize(t,n)}},this.begin=function(e,t){if(h||e.toneMapping===0&&v.length===0)return!1;if(_=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return y===!1&&e.setRenderTarget(o),g=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return y},this.end=function(e,t){e.toneMapping=g,h=!0;let n=o,r=s;for(let i=0;i<v.length;i++){let a=v[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(p!==e.outputColorSpace||m!==e.toneMapping){p=e.outputColorSpace,m=e.toneMapping,u.defines={},ft.getTransfer(p)===`srgb`&&(u.defines.SRGB_TRANSFER=``);let t=Kr[m];t&&(u.defines[t]=``),u.needsUpdate=!0}u.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(_),e.render(d,f),_=null,h=!1},this.isCompositing=function(){return h},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}var Jr=new lt,Yr=new P(1,1),Xr=new _e,Zr=new mt,Qr=new me,$r=[],ei=[],ti=new Float32Array(16),ni=new Float32Array(9),ri=new Float32Array(4);function ii(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=$r[i];if(a===void 0&&(a=new Float32Array(i),$r[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function ai(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function oi(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function si(e,t){let n=ei[t];n===void 0&&(n=new Int32Array(t),ei[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function ci(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function li(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ai(n,t))return;e.uniform2fv(this.addr,t),oi(n,t)}}function ui(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ai(n,t))return;e.uniform3fv(this.addr,t),oi(n,t)}}function di(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ai(n,t))return;e.uniform4fv(this.addr,t),oi(n,t)}}function fi(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ai(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),oi(n,t)}else{if(ai(n,r))return;ri.set(r),e.uniformMatrix2fv(this.addr,!1,ri),oi(n,r)}}function pi(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ai(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),oi(n,t)}else{if(ai(n,r))return;ni.set(r),e.uniformMatrix3fv(this.addr,!1,ni),oi(n,r)}}function mi(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ai(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),oi(n,t)}else{if(ai(n,r))return;ti.set(r),e.uniformMatrix4fv(this.addr,!1,ti),oi(n,r)}}function hi(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function gi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ai(n,t))return;e.uniform2iv(this.addr,t),oi(n,t)}}function _i(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ai(n,t))return;e.uniform3iv(this.addr,t),oi(n,t)}}function vi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ai(n,t))return;e.uniform4iv(this.addr,t),oi(n,t)}}function yi(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function bi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ai(n,t))return;e.uniform2uiv(this.addr,t),oi(n,t)}}function xi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ai(n,t))return;e.uniform3uiv(this.addr,t),oi(n,t)}}function Si(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ai(n,t))return;e.uniform4uiv(this.addr,t),oi(n,t)}}function Ci(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;this.type===e.SAMPLER_2D_SHADOW?(Yr.compareFunction=n.isReversedDepthBuffer()?518:515,a=Yr):a=Jr,n.setTexture2D(t||a,i)}function wi(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Zr,i)}function Ti(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||Qr,i)}function Ei(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Xr,i)}function Di(e){switch(e){case 5126:return ci;case 35664:return li;case 35665:return ui;case 35666:return di;case 35674:return fi;case 35675:return pi;case 35676:return mi;case 5124:case 35670:return hi;case 35667:case 35671:return gi;case 35668:case 35672:return _i;case 35669:case 35673:return vi;case 5125:return yi;case 36294:return bi;case 36295:return xi;case 36296:return Si;case 35678:case 36198:case 36298:case 36306:case 35682:return Ci;case 35679:case 36299:case 36307:return wi;case 35680:case 36300:case 36308:case 36293:return Ti;case 36289:case 36303:case 36311:case 36292:return Ei}}function Oi(e,t){e.uniform1fv(this.addr,t)}function ki(e,t){let n=ii(t,this.size,2);e.uniform2fv(this.addr,n)}function Ai(e,t){let n=ii(t,this.size,3);e.uniform3fv(this.addr,n)}function ji(e,t){let n=ii(t,this.size,4);e.uniform4fv(this.addr,n)}function Mi(e,t){let n=ii(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Ni(e,t){let n=ii(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Pi(e,t){let n=ii(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Fi(e,t){e.uniform1iv(this.addr,t)}function Ii(e,t){e.uniform2iv(this.addr,t)}function Li(e,t){e.uniform3iv(this.addr,t)}function Ri(e,t){e.uniform4iv(this.addr,t)}function zi(e,t){e.uniform1uiv(this.addr,t)}function Bi(e,t){e.uniform2uiv(this.addr,t)}function Vi(e,t){e.uniform3uiv(this.addr,t)}function Hi(e,t){e.uniform4uiv(this.addr,t)}function Ui(e,t,n){let r=this.cache,i=t.length,a=si(n,i);ai(r,a)||(e.uniform1iv(this.addr,a),oi(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Yr:Jr;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Wi(e,t,n){let r=this.cache,i=t.length,a=si(n,i);ai(r,a)||(e.uniform1iv(this.addr,a),oi(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Zr,a[e])}function Gi(e,t,n){let r=this.cache,i=t.length,a=si(n,i);ai(r,a)||(e.uniform1iv(this.addr,a),oi(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||Qr,a[e])}function Ki(e,t,n){let r=this.cache,i=t.length,a=si(n,i);ai(r,a)||(e.uniform1iv(this.addr,a),oi(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Xr,a[e])}function qi(e){switch(e){case 5126:return Oi;case 35664:return ki;case 35665:return Ai;case 35666:return ji;case 35674:return Mi;case 35675:return Ni;case 35676:return Pi;case 5124:case 35670:return Fi;case 35667:case 35671:return Ii;case 35668:case 35672:return Li;case 35669:case 35673:return Ri;case 5125:return zi;case 36294:return Bi;case 36295:return Vi;case 36296:return Hi;case 35678:case 36198:case 36298:case 36306:case 35682:return Ui;case 35679:case 36299:case 36307:return Wi;case 35680:case 36300:case 36308:case 36293:return Gi;case 36289:case 36303:case 36311:case 36292:return Ki}}var Ji=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Di(t.type)}},Yi=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=qi(t.type)}},Xi=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Zi=/(\w+)(\])?(\[|\.)?/g;function Qi(e,t){e.seq.push(t),e.map[t.id]=t}function $i(e,t,n){let r=e.name,i=r.length;for(Zi.lastIndex=0;;){let a=Zi.exec(r),o=Zi.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Qi(n,l===void 0?new Ji(s,e,t):new Yi(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Xi(s),Qi(n,e)),n=e}}}var ea=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);$i(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function ta(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var na=37297,ra=0;function ia(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var aa=new je;function oa(e){ft._getMatrix(aa,ft.workingColorSpace,e);let t=`mat3( ${aa.elements.map(e=>e.toFixed(4))} )`;switch(ft.getTransfer(e)){case Be:return[t,`LinearTransferOETF`];case Ce:return[t,`sRGBTransferOETF`];default:return Ke(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function sa(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+ia(e.getShaderSource(t),r)}return i}function ca(e,t){let n=oa(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}var la={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function ua(e,t){let n=la[t];return n===void 0?(Ke(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var da=new j;function fa(){return ft.getLuminanceCoefficients(da),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${da.x.toFixed(4)}, ${da.y.toFixed(4)}, ${da.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function pa(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(ga).join(`
`)}function ma(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function ha(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function ga(e){return e!==``}function _a(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function va(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var ya=/^[ \t]*#include +<([\w\d./]+)>/gm;function ba(e){return e.replace(ya,Sa)}var xa=new Map;function Sa(e,t){let n=sr[t];if(n===void 0){let e=xa.get(t);if(e!==void 0)n=sr[e],Ke(`WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`)}return ba(n)}var Ca=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function wa(e){return e.replace(Ca,Ta)}function Ta(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Ea(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var Da={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Oa(e){return Da[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var ka={301:`ENVMAP_TYPE_CUBE`,302:`ENVMAP_TYPE_CUBE`,306:`ENVMAP_TYPE_CUBE_UV`};function Aa(e){return e.envMap===!1?`ENVMAP_TYPE_CUBE`:ka[e.envMapMode]||`ENVMAP_TYPE_CUBE`}var ja={302:`ENVMAP_MODE_REFRACTION`};function Ma(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:ja[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Na={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Pa(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Na[e.combine]||`ENVMAP_BLENDING_NONE`}function Fa(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function Ia(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Oa(n),l=Aa(n),u=Ma(n),d=Pa(n),f=Fa(n),p=pa(n),m=ma(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(ga).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(ga).join(`
`),_.length>0&&(_+=`
`)):(g=[Ea(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(ga).join(`
`),_=[Ea(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.numLightProbeGrids>0?`#define USE_LIGHT_PROBES_GRID`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:sr.tonemapping_pars_fragment,n.toneMapping===0?``:ua(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,sr.colorspace_pars_fragment,ca(`linearToOutputTexel`,n.outputColorSpace),fa(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(ga).join(`
`)),o=ba(o),o=_a(o,n),o=va(o,n),s=ba(s),s=_a(s,n),s=va(s,n),o=wa(o),s=wa(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=ta(i,i.VERTEX_SHADER,y),S=ta(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=sa(i,x,`vertex`),n=sa(i,S,`fragment`);ve(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):Ke(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:c,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new ea(i,h),T=ha(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,na)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=ra++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var La=0,Ra=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new za(e),t.set(e,n)),n}},za=class{constructor(e){this.id=La++,this.code=e,this.usedTimes=0}};function Ba(e){return e===1030||e===37490||e===36285}function Va(e,t,n,r,i,a){let o=new nt,s=new Ra,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f=r.precision,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return c.add(e),e===0?`uv`:`uv${e}`}function h(i,o,l,u,h,g){let _=u.fog,v=h.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=x&&x.mapping===306?x.image.height:null,C=p[i.type];i.precision!==null&&(f=r.getMaxPrecision(i.precision),f!==i.precision&&Ke(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,f,`instead.`));let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0;v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3);let D,O,ee,k;if(C){let e=cr[C];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),ee=e.id,k=t.id}let te=e.getRenderTarget(),ne=e.state.buffers.depth.getReversed(),re=h.isInstancedMesh===!0,ie=h.isBatchedMesh===!0,ae=!!i.map,oe=!!i.matcap,se=!!x,ce=!!i.aoMap,le=!!i.lightMap,ue=!!i.bumpMap&&i.wireframe===!1,de=!!i.normalMap,fe=!!i.displacementMap,pe=!!i.emissiveMap,me=!!i.metalnessMap,he=!!i.roughnessMap,ge=i.anisotropy>0,_e=i.clearcoat>0,ve=i.dispersion>0,ye=i.retroreflectivity>0,be=i.iridescence>0,xe=i.sheen>0,Se=i.transmission>0,Ce=ge&&!!i.anisotropyMap,we=_e&&!!i.clearcoatMap,Te=_e&&!!i.clearcoatNormalMap,Ee=_e&&!!i.clearcoatRoughnessMap,De=be&&!!i.iridescenceMap,Oe=be&&!!i.iridescenceThicknessMap,ke=xe&&!!i.sheenColorMap,A=xe&&!!i.sheenRoughnessMap,Ae=!!i.specularMap,je=!!i.specularColorMap,Me=!!i.specularIntensityMap,Ne=Se&&!!i.transmissionMap,Pe=Se&&!!i.thicknessMap,Fe=!!i.gradientMap,Ie=!!i.alphaMap,Le=i.alphaTest>0,Re=!!i.alphaHash,ze=!!i.extensions,Be=0;i.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(Be=e.toneMapping);let Ve={shaderID:C,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:ee,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:f,batching:ie,batchingColor:ie&&h._colorsTexture!==null,instancing:re,instancingColor:re&&h.instanceColor!==null,instancingMorph:re&&h.morphTexture!==null,outputColorSpace:te===null?e.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:ft.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ae,matcap:oe,envMap:se,envMapMode:se&&x.mapping,envMapCubeUVHeight:S,aoMap:ce,lightMap:le,bumpMap:ue,normalMap:de,displacementMap:fe,emissiveMap:pe,normalMapObjectSpace:de&&i.normalMapType===1,normalMapTangentSpace:de&&i.normalMapType===0,packedNormalMap:de&&i.normalMapType===0&&Ba(i.normalMap.format),metalnessMap:me,roughnessMap:he,anisotropy:ge,anisotropyMap:Ce,clearcoat:_e,clearcoatMap:we,clearcoatNormalMap:Te,clearcoatRoughnessMap:Ee,dispersion:ve,retroreflection:ye,iridescence:be,iridescenceMap:De,iridescenceThicknessMap:Oe,sheen:xe,sheenColorMap:ke,sheenRoughnessMap:A,specularMap:Ae,specularColorMap:je,specularIntensityMap:Me,transmission:Se,transmissionMap:Ne,thicknessMap:Pe,gradientMap:Fe,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ie,alphaTest:Le,alphaHash:Re,combine:i.combine,mapUv:ae&&m(i.map.channel),aoMapUv:ce&&m(i.aoMap.channel),lightMapUv:le&&m(i.lightMap.channel),bumpMapUv:ue&&m(i.bumpMap.channel),normalMapUv:de&&m(i.normalMap.channel),displacementMapUv:fe&&m(i.displacementMap.channel),emissiveMapUv:pe&&m(i.emissiveMap.channel),metalnessMapUv:me&&m(i.metalnessMap.channel),roughnessMapUv:he&&m(i.roughnessMap.channel),anisotropyMapUv:Ce&&m(i.anisotropyMap.channel),clearcoatMapUv:we&&m(i.clearcoatMap.channel),clearcoatNormalMapUv:Te&&m(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ee&&m(i.clearcoatRoughnessMap.channel),iridescenceMapUv:De&&m(i.iridescenceMap.channel),iridescenceThicknessMapUv:Oe&&m(i.iridescenceThicknessMap.channel),sheenColorMapUv:ke&&m(i.sheenColorMap.channel),sheenRoughnessMapUv:A&&m(i.sheenRoughnessMap.channel),specularMapUv:Ae&&m(i.specularMap.channel),specularColorMapUv:je&&m(i.specularColorMap.channel),specularIntensityMapUv:Me&&m(i.specularIntensityMap.channel),transmissionMapUv:Ne&&m(i.transmissionMap.channel),thicknessMapUv:Pe&&m(i.thicknessMap.channel),alphaMapUv:Ie&&m(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(de||ge),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!v.attributes.uv&&(ae||Ie),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&de===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ne,skinning:h.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:g.length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Be,decodeVideoTexture:ae&&i.map.isVideoTexture===!0&&ft.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:pe&&i.emissiveMap.isVideoTexture===!0&&ft.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:ze&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(ze&&i.extensions.multiDraw===!0||ie)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Ve.vertexUv1s=c.has(1),Ve.vertexUv2s=c.has(2),Ve.vertexUv3s=c.has(3),c.clear(),Ve}function g(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(_(n,t),v(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function _(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function v(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function y(e){let t=p[e.type],n;if(t){let e=cr[t];n=rt.clone(e.uniforms)}else n=e.uniforms;return n}function b(t,n){let r=u.get(n);return r===void 0?(r=new Ia(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function x(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function S(e){s.remove(e)}function C(){s.dispose()}return{getParameters:h,getProgramCacheKey:g,getUniforms:y,acquireProgram:b,releaseProgram:x,releaseShaderCache:S,programs:l,dispose:C}}function Ha(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Ua(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Wa(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Ga(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Ua),r.length>1&&r.sort(t||Wa),i.length>1&&i.sort(t||Wa)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Ka(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Ga,e.set(t,[i])):n>=r.length?(i=new Ga,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function qa(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new j,color:new A};break;case`SpotLight`:n={position:new j,direction:new j,color:new A,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new j,color:new A,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new j,skyColor:new A,groundColor:new A};break;case`RectAreaLight`:n={color:new A,position:new j,halfWidth:new j,halfHeight:new j}}return e[t.id]=n,n}}}function Ja(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ue};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ue};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ue,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Ya=0;function Xa(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Za(e){let t=new qa,n=Ja(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new j);let i=new j,a=new pt,o=new pt;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Xa);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=R.LTC_FLOAT_1,r.rectAreaLTC2=R.LTC_FLOAT_2):(r.rectAreaLTC1=R.LTC_HALF_1,r.rectAreaLTC2=R.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Ya++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Qa(e){let t=new Za(e),n=[],r=[],i=[];function a(e){d.camera=e,n.length=0,r.length=0,i.length=0}function o(e){n.push(e)}function s(e){r.push(e)}function c(e){i.push(e)}function l(){t.setup(n)}function u(e){t.setupView(n,e)}let d={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:d,setupLights:l,setupLightsView:u,pushLight:o,pushShadow:s,pushLightProbeGrid:c}}function $a(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Qa(e),t.set(n,[a])):r>=i.length?(a=new Qa(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var eo=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,to=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,no=[new j(1,0,0),new j(-1,0,0),new j(0,1,0),new j(0,-1,0),new j(0,0,1),new j(0,0,-1)],ro=[new j(0,-1,0),new j(0,-1,0),new j(0,0,1),new j(0,0,-1),new j(0,-1,0),new j(0,-1,0)],io=new pt,ao=new j,oo=new j;function so(e,t,n){let r=new Se,i=new Ue,a=new Ue,o=new Ae,s=new vt,c=new ge,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new be({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ue},radius:{value:4}},vertexShader:eo,fragmentShader:to}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Re;m.setAttribute(`position`,new ut(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new xt(m,f),v=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let y=this.type;this.render=function(t,n,s){if(v.enabled===!1||v.autoUpdate===!1&&v.needsUpdate===!1||t.length===0)return;this.type===2&&(Ke(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=y!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){Ke(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){Ke(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new Fe(i.x,i.y,{format:_,type:Te,minFilter:ct,magFilter:ct,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new P(i.x,i.y,St),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=g,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Xe,d.map.depthTexture.magFilter=Xe}else l.isPointLight?(d.map=new Rr(i.x),d.map.depthTexture=new gt(i.x,ze)):(d.map=new Fe(i.x,i.y),d.map.depthTexture=new P(i.x,i.y,ze)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=g,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=ct,d.map.depthTexture.magFilter=ct):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Xe,d.map.depthTexture.magFilter=Xe);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let v=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);for(let t=0;t<v;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),ao.setFromMatrixPosition(l.matrixWorld),e.position.copy(ao),oo.copy(e.position),oo.add(no[t]),e.up.copy(ro[t]),e.lookAt(oo),e.updateMatrixWorld(),n.makeTranslation(-ao.x,-ao.y,-ao.z),io.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(io,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),S(n,s,i,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&b(d,s),d.needsUpdate=!1}y=this.type,v.needsUpdate=!1,e.setRenderTarget(c,l,d)};function b(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new Fe(i.x,i.y,{format:_,type:Te}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function x(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,C)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function S(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=x(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=x(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)S(c[e],i,a,o,s)}function C(e){e.target.removeEventListener(`dispose`,C);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function co(e,t){function n(){let t=!1,n=new Ae,r=null,i=new Ae(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?he(e.DEPTH_TEST):ge(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ue[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?he(e.STENCIL_TEST):ge(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c=new WeakMap,l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new A(0,0,0),T=0,E=!1,D=null,O=null,ee=null,k=null,te=null,ne=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),re=!1,ie=0,ae=e.getParameter(e.VERSION);ae.indexOf(`WebGL`)===-1?ae.indexOf(`OpenGL ES`)!==-1&&(ie=parseFloat(/^OpenGL ES (\d)/.exec(ae)[1]),re=ie>=2):(ie=parseFloat(/^WebGL (\d)/.exec(ae)[1]),re=ie>=1);let oe=null,se={},ce=e.getParameter(e.SCISSOR_BOX),le=e.getParameter(e.VIEWPORT),de=new Ae().fromArray(ce),fe=new Ae().fromArray(le);function pe(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let me={};me[e.TEXTURE_2D]=pe(e.TEXTURE_2D,e.TEXTURE_2D,1),me[e.TEXTURE_CUBE_MAP]=pe(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),me[e.TEXTURE_2D_ARRAY]=pe(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),me[e.TEXTURE_3D]=pe(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),he(e.DEPTH_TEST),o.setFunc(3),Te(!1),Ee(1),he(e.CULL_FACE),Ce(0);function he(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function ge(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function _e(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function ye(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function be(t){return h!==t&&(e.useProgram(t),h=t,!0)}let xe={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};xe[103]=e.MIN,xe[104]=e.MAX;let Se={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function Ce(t,n,r,i,a,o,s,c,l,u){if(t===0){g===!0&&(ge(e.BLEND),g=!1);return}if(g===!1&&(he(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:ve(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:ve(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:ve(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:ve(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}return}a=a||n,o=o||r,s=s||i,(n!==v||a!==x)&&(e.blendEquationSeparate(xe[n],xe[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(Se[r],Se[i],Se[o],Se[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function we(t,n){t.side===2?ge(e.CULL_FACE):he(e.CULL_FACE);let r=t.side===1;n&&(r=!r),Te(r),t.blending===1&&t.transparent===!1?Ce(0):Ce(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),Oe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?he(e.SAMPLE_ALPHA_TO_COVERAGE):ge(e.SAMPLE_ALPHA_TO_COVERAGE)}function Te(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function Ee(t){t===0?ge(e.CULL_FACE):(he(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function De(t){t!==ee&&(re&&e.lineWidth(t),ee=t)}function Oe(t,n,r){t?(he(e.POLYGON_OFFSET_FILL),(k!==n||te!==r)&&(k=n,te=r,o.getReversed()&&(n=-n),e.polygonOffset(n,r))):ge(e.POLYGON_OFFSET_FILL)}function ke(t){t?he(e.SCISSOR_TEST):ge(e.SCISSOR_TEST)}function je(t){t===void 0&&(t=e.TEXTURE0+ne-1),oe!==t&&(e.activeTexture(t),oe=t)}function Me(t,n,r){r===void 0&&(r=oe===null?e.TEXTURE0+ne-1:oe);let i=se[r];i===void 0&&(i={type:void 0,texture:void 0},se[r]=i),(i.type!==t||i.texture!==n)&&(oe!==r&&(e.activeTexture(r),oe=r),e.bindTexture(t,n||me[t]),i.type=t,i.texture=n)}function Ne(){let t=se[oe];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Pe(){try{e.compressedTexImage2D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function Fe(){try{e.compressedTexImage3D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function Ie(){try{e.texSubImage2D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function Le(){try{e.texSubImage3D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function Re(){try{e.compressedTexSubImage2D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function ze(){try{e.compressedTexSubImage3D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function Be(){try{e.texStorage2D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function Ve(){try{e.texStorage3D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function He(){try{e.texImage2D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function j(){try{e.texImage3D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function M(t){return d[t]===void 0?e.getParameter(t):d[t]}function Ue(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function We(t){de.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),de.copy(t))}function Ge(t){fe.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),fe.copy(t))}function N(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function Ke(t,n){let r=l.get(n).get(t);c.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),c.set(n,r))}function qe(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},oe=null,se={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new A(0,0,0),T=0,E=!1,D=null,O=null,ee=null,k=null,te=null,de.set(0,0,e.canvas.width,e.canvas.height),fe.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:he,disable:ge,bindFramebuffer:_e,drawBuffers:ye,useProgram:be,setBlending:Ce,setMaterial:we,setFlipSided:Te,setCullFace:Ee,setLineWidth:De,setPolygonOffset:Oe,setScissorTest:ke,activeTexture:je,bindTexture:Me,unbindTexture:Ne,compressedTexImage2D:Pe,compressedTexImage3D:Fe,texImage2D:He,texImage3D:j,pixelStorei:Ue,getParameter:M,updateUBOMapping:N,uniformBlockBinding:Ke,texStorage2D:Be,texStorage3D:Ve,texSubImage2D:Ie,texSubImage3D:Le,compressedTexSubImage2D:Re,compressedTexSubImage3D:ze,scissor:We,viewport:Ge,reset:qe}}function lo(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),u=new Ue,d=new WeakMap,f=new Set,p,m=new WeakMap,h=!1;try{h=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function g(e,t){return h?new OffscreenCanvas(e,t):ht(`canvas`)}function _(e,t,n){let r=1,i=Ie(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);p===void 0&&(p=g(n,a));let o=t?g(n,a):p;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),Ke(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&Ke(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function v(e){return e.generateMipmaps}function y(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];Ke(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||Ke(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Be:ft.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,Ke(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return v(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=e.target;t.removeEventListener(`dispose`,T),D(t),t.isVideoTexture&&d.delete(t),t.isHTMLTexture&&f.delete(t)}function E(e){let t=e.target;t.removeEventListener(`dispose`,E),ee(t)}function D(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=m.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&O(e),Object.keys(i).length===0&&m.delete(n)}r.remove(e)}function O(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=m.get(i);delete a[n.__cacheKey],o.memory.textures--}function ee(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let k=0;function te(){k=0}function ne(){return k}function re(e){k=e}function oe(){let e=k;return e>=i.maxTextures&&Ke(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),k+=1,e}function se(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function le(t,i){let a=r.get(t);if(t.isVideoTexture&&Pe(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)Ke(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)Ke(`WebGLRenderer: Texture marked for update but image is incomplete`);else{xe(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ue(t,i){let a=r.get(t);if(t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version){xe(a,t,i);return}t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i)}function de(t,i){let a=r.get(t);if(t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version){xe(a,t,i);return}n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function fe(t,i){let a=r.get(t);if(t.isCubeDepthTexture!==!0&&t.version>0&&a.__version!==t.version){Se(a,t,i);return}n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let pe={[ie]:e.REPEAT,[He]:e.CLAMP_TO_EDGE,[ce]:e.MIRRORED_REPEAT},me={[Xe]:e.NEAREST,[qe]:e.NEAREST_MIPMAP_NEAREST,[l]:e.NEAREST_MIPMAP_LINEAR,[ct]:e.LINEAR,[$e]:e.LINEAR_MIPMAP_NEAREST,[Le]:e.LINEAR_MIPMAP_LINEAR},he={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ge(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&Ke(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,pe[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,pe[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,pe[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,me[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,me[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,he[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function _e(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,T));let i=n.source,a=m.get(i);a===void 0&&(a={},m.set(i,a));let s=se(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&O(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ye(e,t,n){return Math.floor(Math.floor(e/n)/t)}function be(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ye(n.start,r.width,4),c=ye(t.start,r.width,4);n.start<=i+1&&a===c&&ye(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function xe(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=_e(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=ft.getPrimaries(ft.workingColorSpace),r=o.colorSpace===``?null:ft.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=_(o.image,!1,i.maxTextureSize);t=Fe(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);ge(c,o);let h,g=o.mipmaps,x=o.isVideoTexture!==!0,T=d.__version===void 0||l===!0,E=u.dataReady,D=w(o,t);if(o.isDepthTexture)m=C(o.format===ae,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,m,t.width,t.height),E&&be(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(x){if(E){if(o.layerUpdates.size>0){let t=b(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else Ke(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?Ke(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,m,t.width,t.height,t.depth),E){if(o.layerUpdates.size>0){let i=b(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,m,t.width,t.height,t.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<D;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),f.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of f)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(x&&T){let t=Ie(g[0]);n.texStorage2D(e.TEXTURE_2D,D,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(x){if(T){let r=Ie(t);n.texStorage2D(e.TEXTURE_2D,D,m,r.width,r.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);v(o)&&y(c),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function Se(t,o,s){if(o.image.length!==6)return;let c=_e(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=ft.getPrimaries(ft.workingColorSpace),r=o.colorSpace===``?null:ft.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=_(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=Fe(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),b=a.convert(o.type),x=S(o.internalFormat,g,b,o.normalized,o.colorSpace),C=o.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=w(o,h);ge(e.TEXTURE_CUBE_MAP,o);let O;if(f){C&&T&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,x,h.width,h.height);for(let t=0;t<6;t++){O=m[t].mipmaps;for(let r=0;r<O.length;r++){let i=O[r];o.format===1023?C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,b,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,b,i.data):g===null?Ke(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):C?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(O=o.mipmaps,C&&T){O.length>0&&D++;let t=Ie(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,b,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,b,m[t].data);for(let r=0;r<O.length;r++){let i=O[r].image[t].image;C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,b,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,b,i.data)}}else{C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,b,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,b,m[t]);for(let r=0;r<O.length;r++){let i=O[r];C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,b,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,b,i.image[t])}}}v(o)&&y(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function Ce(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),Ne(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,Me(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function we(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Ne(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Me(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Me(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);Ne(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Me(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Me(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Te(t,i,o){let c=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let l=r.get(i.depthTexture);if(l.__renderTarget=i,(!l.__webglTexture||i.depthTexture.image.width!==i.width||i.depthTexture.image.height!==i.height)&&(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),c){if(l.__webglInit===void 0&&(l.__webglInit=!0,i.depthTexture.addEventListener(`dispose`,T)),l.__webglTexture===void 0){l.__webglTexture=e.createTexture(),n.bindTexture(e.TEXTURE_CUBE_MAP,l.__webglTexture),ge(e.TEXTURE_CUBE_MAP,i.depthTexture);let t=a.convert(i.depthTexture.format),r=a.convert(i.depthTexture.type),o;i.depthTexture.format===1026?o=e.DEPTH_COMPONENT24:i.depthTexture.format===1027&&(o=e.DEPTH24_STENCIL8);for(let n=0;n<6;n++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0,o,i.width,i.height,0,t,r,null)}}else le(i.depthTexture,0);let u=l.__webglTexture,d=Me(i),f=c?e.TEXTURE_CUBE_MAP_POSITIVE_X+o:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)Ne(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)Ne(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Ee(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)Te(i.__webglFramebuffer[e],t,e);else{let e=t.texture.mipmaps;e&&e.length>0?Te(i.__webglFramebuffer[0],t,0):Te(i.__webglFramebuffer,t,0)}}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),we(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),we(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}function De(t,n,i){let a=r.get(t);n!==void 0&&Ce(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&Ee(t)}function Oe(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,E);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&Ne(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=Me(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),we(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ge(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)Ce(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else Ce(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);v(i)&&y(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ge(c,a),Ce(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),v(a)&&y(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ge(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)Ce(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else Ce(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);v(i)&&y(r),n.unbindTexture()}t.depthBuffer&&Ee(t)}function ke(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(v(a)){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),y(t),n.unbindTexture()}}}let A=[],Ae=[];function je(t){if(t.samples>0){if(Ne(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=t.texture.mipmaps;f&&f.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(A.length=0,Ae.length=0,A.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&(A.push(l),Ae.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,Ae)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,A))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function Me(e){return Math.min(i.maxSamples,e.samples)}function Ne(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function Pe(e){let t=o.render.frame;d.get(e)!==t&&(d.set(e,t),e.update())}function Fe(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(ft.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&Ke(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):ve(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ie(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(u.width=e.naturalWidth||e.width,u.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(u.width=e.displayWidth,u.height=e.displayHeight):(u.width=e.width,u.height=e.height),u}this.allocateTextureUnit=oe,this.resetTextureUnits=te,this.getTextureUnits=ne,this.setTextureUnits=re,this.setTexture2D=le,this.setTexture2DArray=ue,this.setTexture3D=de,this.setTextureCube=fe,this.rebindTextures=De,this.setupRenderTarget=Oe,this.updateRenderTargetMipmap=ke,this.updateMultisampleRenderTarget=je,this.setupDepthRenderbuffer=Ee,this.setupFrameBufferTexture=Ce,this.useMultisampledRTT=Ne,this.isReversedDepthBuffer=function(){return n.buffers.depth.getReversed()}}function uo(e,t){function n(n,r=``){let i,a=ft.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var fo=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,po=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,mo=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new x(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new be({vertexShader:fo,fragmentShader:po,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new xt(new pe(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ho=class extends le{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new mo,_={},v=t.getContextAttributes(),y=null,b=null,S=[],C=[],w=new Ue,T=null,D=null,O=new E;O.viewport=new Ae;let k=new E;k.viewport=new Ae;let te=[O,k],ne=new Me,re=null,ie=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=S[e];return t===void 0&&(t=new _t,S[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=S[e];return t===void 0&&(t=new _t,S[e]=t),t.getGripSpace()},this.getHand=function(e){let t=S[e];return t===void 0&&(t=new _t,S[e]=t),t.getHandSpace()};function oe(e){let t=C.indexOf(e.inputSource);if(t===-1)return;let n=S[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function se(){r.removeEventListener(`select`,oe),r.removeEventListener(`selectstart`,oe),r.removeEventListener(`selectend`,oe),r.removeEventListener(`squeeze`,oe),r.removeEventListener(`squeezestart`,oe),r.removeEventListener(`squeezeend`,oe),r.removeEventListener(`end`,se),r.removeEventListener(`inputsourceschange`,ce);for(let e=0;e<S.length;e++){let t=C[e];t!==null&&(C[e]=null,S[e].disconnect(t))}re=null,ie=null,h.reset();for(let e in _)delete _[e];if(e.setRenderTarget(y),f=null,d=null,u=null,r=null,b=null,ge.stop(),n.isPresenting=!1,e.setPixelRatio(T),e.setSize(w.width,w.height,!1),D!==null){let e=D.camera;e.fov=D.fov,e.zoom=D.zoom,e.updateProjectionMatrix(),D=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&Ke(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&Ke(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(y=e.getRenderTarget(),r.addEventListener(`select`,oe),r.addEventListener(`selectstart`,oe),r.addEventListener(`selectend`,oe),r.addEventListener(`squeeze`,oe),r.addEventListener(`squeezestart`,oe),r.addEventListener(`squeezeend`,oe),r.addEventListener(`end`,se),r.addEventListener(`inputsourceschange`,ce),v.xrCompatible!==!0&&await t.makeXRCompatible(),T=e.getPixelRatio(),e.getSize(w),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;v.depth&&(o=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=v.stencil?ae:g,a=v.stencil?Qe:ze);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),b=new Fe(d.textureWidth,d.textureHeight,{format:De,type:st,depthTexture:new P(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new Fe(f.framebufferWidth,f.framebufferHeight,{format:De,type:st,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ge.setContext(r),ge.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function ce(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=C.indexOf(n);r>=0&&(C[r]=null,S[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=C.indexOf(n);if(r===-1){for(let e=0;e<S.length;e++)if(e>=C.length){C.push(n),r=e;break}else if(C[e]===null){C[e]=n,r=e;break}if(r===-1)break}let i=S[r];i&&i.connect(n)}}let le=new j,ue=new j;function de(e,t,n){le.setFromMatrixPosition(t.matrixWorld),ue.setFromMatrixPosition(n.matrixWorld);let r=le.distanceTo(ue),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function fe(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),ne.near=k.near=O.near=t,ne.far=k.far=O.far=n,(re!==ne.near||ie!==ne.far)&&(r.updateRenderState({depthNear:ne.near,depthFar:ne.far}),re=ne.near,ie=ne.far),ne.layers.mask=e.layers.mask|6,O.layers.mask=ne.layers.mask&-5,k.layers.mask=ne.layers.mask&-3;let i=e.parent,a=ne.cameras;fe(ne,i);for(let e=0;e<a.length;e++)fe(a[e],i);a.length===2?de(ne,O,k):ne.projectionMatrix.copy(O.projectionMatrix),D===null&&e.isPerspectiveCamera&&(D={camera:e,fov:e.fov,zoom:e.zoom}),pe(e,ne,i)};function pe(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ee*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return ne},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(ne)},this.getCameraTexture=function(e){return _[e]};let me=null;function he(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let i=!1;t.length!==ne.cameras.length&&(ne.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(b,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(b))}let o=te[n];o===void 0&&(o=new E,o.layers.enable(n),o.viewport=new Ae,te[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(ne.matrix.copy(o.matrix),ne.matrix.decompose(ne.position,ne.quaternion,ne.scale)),i===!0&&ne.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=_[n];e||(e=new x,_[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<S.length;e++){let t=C[e],n=S[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}me&&me(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let ge=new ar;ge.setAnimationLoop(he),this.setAnimationLoop=function(e){me=e},this.dispose=function(){}}},go=new pt,_o=new je;_o.set(-1,0,0,0,1,0,0,0,1);function vo(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,v(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(go.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(_o),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function yo(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(g(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,v));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return ve(`WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)p(t[n],e,n,a);else p(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(t,n,r,i){if(h(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=_(i);m(i,t.__data,e),typeof i!=`number`&&typeof i!=`boolean`&&!i.isMatrix3&&!ArrayBuffer.isView(i)&&(e+=a.storage/Float32Array.BYTES_PER_ELEMENT)}}else m(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function m(e,t,n){typeof e==`number`||typeof e==`boolean`?t[0]=e:e.isMatrix3?(t[0]=e.elements[0],t[1]=e.elements[1],t[2]=e.elements[2],t[3]=0,t[4]=e.elements[3],t[5]=e.elements[4],t[6]=e.elements[5],t[7]=0,t[8]=e.elements[6],t[9]=e.elements[7],t[10]=e.elements[8],t[11]=0):ArrayBuffer.isView(e)?t.set(new e.constructor(e.buffer,e.byteOffset,t.length)):e.toArray(t,n)}function h(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:ArrayBuffer.isView(i)?i.slice():i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(ArrayBuffer.isView(i))return!0;else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function g(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=i[e],a=_(r),o=n%16,s=o%a.boundary,c=o+s;n+=s,c!==0&&16-c<a.storage&&(n+=16-c),t.__data=new Float32Array(a.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=a.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function _(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?Ke(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(t.boundary=16,t.storage=e.byteLength):Ke(`WebGLRenderer: Unsupported uniform value type.`,e),t}function v(t){let n=t.target;n.removeEventListener(`dispose`,v);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function y(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:y}}var bo=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),xo=null;function So(){return xo===null&&(xo=new y(bo,16,16,_,Te),xo.name=`DFG_LUT`,xo.minFilter=ct,xo.magFilter=ct,xo.wrapS=He,xo.wrapT=He,xo.generateMipmaps=!1,xo.needsUpdate=!0),xo}var Co=class{constructor(e={}){let{canvas:t=m(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:l=!1,powerPreference:u=`default`,failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:p=!1,outputBufferType:h=st}=e;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);g=n.getContextAttributes().alpha}else g=a;let _=h,v=new Set([ke,oe,te]),y=new Set([st,ze,et,Qe,Ve,at]),b=new Uint32Array(4),x=new Int32Array(4),S=new j,C=null,w=null,T=[],E=[],D=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let O=this,ee=!1,k=null,ne=null,re=null,ie=null;this._outputColorSpace=d;let ae=0,ce=0,le=null,ue=-1,de=null,fe=new Ae,pe=new Ae,me=null,he=new A(0),ge=0,_e=t.width,ye=t.height,be=1,xe=null,Ce=null,we=new Ae(0,0,_e,ye),Ee=new Ae(0,0,_e,ye),De=!1,Oe=new Se,je=!1,Me=!1,Ne=new pt,Pe=new j,Ie=new Ae,Re={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Be=!1;function He(){return le===null?be:1}let M=n;function Ue(e,n){return t.getContext(e,n)}let We,Ge,N,qe,P,Je,Ye,Xe,Ze,$e,tt,nt,rt,it,ot,ct,lt,ut,dt,mt,ht,gt,_t;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:f};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r186`),t.addEventListener(`webglcontextlost`,xt,!1),t.addEventListener(`webglcontextrestored`,St,!1),t.addEventListener(`webglcontextcreationerror`,Ct,!1),M===null){let t=`webgl2`;if(M=Ue(t,e),M===null)throw Ue(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}vt()}catch(e){throw t.removeEventListener(`webglcontextlost`,xt,!1),t.removeEventListener(`webglcontextrestored`,St,!1),t.removeEventListener(`webglcontextcreationerror`,Ct,!1),ve(`WebGLRenderer: `+e.message),e}function vt(){We=new Br(M),We.init(),ht=new uo(M,We),Ge=new hr(M,We,e,ht),N=new co(M,We),Ge.reversedDepthBuffer&&p&&N.buffers.depth.setReversed(!0),ne=M.createFramebuffer(),re=M.createFramebuffer(),ie=M.createFramebuffer(),qe=new Ur(M),P=new Ha,Je=new lo(M,We,N,P,Ge,ht,qe),Ye=new zr(O),Xe=new or(M),gt=new pr(M,Xe),Ze=new Vr(M,Xe,qe,gt),$e=new Gr(M,Ze,Xe,gt,qe),ut=new Wr(M,Ge,Je),ot=new gr(P),tt=new Va(O,Ye,We,Ge,gt,ot),nt=new vo(O,P),rt=new Ka,it=new $a(We),lt=new fr(O,Ye,N,$e,g,s),ct=new so(O,$e,Ge),_t=new yo(M,qe,Ge,N),dt=new mr(M,We,qe),mt=new Hr(M,We,qe),qe.programs=tt.programs,O.capabilities=Ge,O.extensions=We,O.properties=P,O.renderLists=rt,O.shadowMap=ct,O.state=N,O.info=qe}_!==1009&&(D=new qr(_,t.width,t.height,o,r,i));let yt=new ho(O,M);this.xr=yt,this.getContext=function(){return M},this.getContextAttributes=function(){return M.getContextAttributes()},this.forceContextLoss=function(){let e=We.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=We.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return be},this.setPixelRatio=function(e){e!==void 0&&(be=e,this.setSize(_e,ye,!1))},this.getSize=function(e){return e.set(_e,ye)},this.setSize=function(e,n,r=!0){if(yt.isPresenting){Ke(`WebGLRenderer: Can't change size while VR device is presenting.`);return}_e=e,ye=n,t.width=Math.floor(e*be),t.height=Math.floor(n*be),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),D!==null&&D.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.getDrawingBufferSize=function(e){return e.set(_e*be,ye*be).floor()},this.setDrawingBufferSize=function(e,n,r){_e=e,ye=n,be=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(_===1009){ve(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);return}if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){Ke(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}D.setEffects(e||[])},this.getCurrentViewport=function(e){return e.copy(fe)},this.getViewport=function(e){return e.copy(we)},this.setViewport=function(e,t,n,r){e.isVector4?we.set(e.x,e.y,e.z,e.w):we.set(e,t,n,r),N.viewport(fe.copy(we).multiplyScalar(be).round())},this.getScissor=function(e){return e.copy(Ee)},this.setScissor=function(e,t,n,r){e.isVector4?Ee.set(e.x,e.y,e.z,e.w):Ee.set(e,t,n,r),N.scissor(pe.copy(Ee).multiplyScalar(be).round())},this.getScissorTest=function(){return De},this.setScissorTest=function(e){N.setScissorTest(De=e)},this.setOpaqueSort=function(e){xe=e},this.setTransparentSort=function(e){Ce=e},this.getClearColor=function(e){return e.copy(lt.getClearColor())},this.setClearColor=function(){lt.setClearColor(...arguments)},this.getClearAlpha=function(){return lt.getClearAlpha()},this.setClearAlpha=function(){lt.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(le!==null){let t=le.texture.format;e=v.has(t)}if(e){let e=le.texture.type,t=y.has(e),n=lt.getClearColor(),r=lt.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(b[0]=i,b[1]=a,b[2]=o,b[3]=r,M.clearBufferuiv(M.COLOR,0,b)):(x[0]=i,x[1]=a,x[2]=o,x[3]=r,M.clearBufferiv(M.COLOR,0,x))}else r|=M.COLOR_BUFFER_BIT}t&&(r|=M.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=M.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&M.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),k=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,xt,!1),t.removeEventListener(`webglcontextrestored`,St,!1),t.removeEventListener(`webglcontextcreationerror`,Ct,!1),lt.dispose(),rt.dispose(),it.dispose(),P.dispose(),Ye.dispose(),$e.dispose(),gt.dispose(),_t.dispose(),tt.dispose(),yt.dispose(),yt.removeEventListener(`sessionstart`,F),yt.removeEventListener(`sessionend`,At),jt.stop()};function xt(e){e.preventDefault(),se(`WebGLRenderer: Context Lost.`),ee=!0}function St(){se(`WebGLRenderer: Context Restored.`),ee=!1;let e=qe.autoReset,t=ct.enabled,n=ct.autoUpdate,r=ct.needsUpdate,i=ct.type;vt(),qe.autoReset=e,ct.enabled=t,ct.autoUpdate=n,ct.needsUpdate=r,ct.type=i}function Ct(e){ve(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function wt(e){let t=e.target;t.removeEventListener(`dispose`,wt),Tt(t)}function Tt(e){Et(e),P.remove(e)}function Et(e){let t=P.get(e).programs;t!==void 0&&(t.forEach(function(e){tt.releaseProgram(e)}),e.isShaderMaterial&&tt.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Re);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Vt(e,t,n,r,i);N.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ze.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;gt.setup(i,r,s,n,c);let h,g=dt;if(c!==null&&(h=Xe.get(c),g=mt,g.setIndex(h)),i.isMesh)r.wireframe===!0?(N.setLineWidth(r.wireframeLinewidth*He()),g.setMode(M.LINES)):g.setMode(M.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),N.setLineWidth(e*He()),i.isLineSegments?g.setMode(M.LINES):i.isLineLoop?g.setMode(M.LINE_LOOP):g.setMode(M.LINE_STRIP)}else i.isPoints?g.setMode(M.POINTS):i.isSprite&&g.setMode(M.TRIANGLES);if(i.isBatchedMesh){if(We.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Xe.get(c).bytesPerElement:1,o=P.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(M,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function Dt(e,t,n,r){k!==null&&e.isNodeMaterial&&k.setObject(r,e),je===!0&&ot.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Lt(e,t,r),e.side=0,e.needsUpdate=!0,Lt(e,t,r),e.side=2):Lt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),k!==null&&k.renderStart(e,t,n),w=it.get(n),w.init(t),E.push(w),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(w.pushLight(e),e.castShadow&&w.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(w.pushLight(e),e.castShadow&&w.pushShadow(e))}),w.setupLights(),k!==null&&k.updateLights(w.state.lightsArray),Me=this.localClippingEnabled,je=ot.init(this.clippingPlanes,Me),je===!0&&ot.setGlobalState(this.clippingPlanes,t),k!==null&&ct.render(w.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];Dt(o,n,t,e),r.add(o)}else Dt(i,n,t,e),r.add(i)}}),w=E.pop(),k!==null&&k.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){if(r.forEach(function(e){let t=P.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0){t(e);return}setTimeout(n,10)}We.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let Ot=null;function kt(e){Ot&&Ot(e)}function F(){jt.stop()}function At(){jt.start()}let jt=new ar;jt.setAnimationLoop(kt),typeof self<`u`&&jt.setContext(self),this.setAnimationLoop=function(e){Ot=e,yt.setAnimationLoop(e),e===null?jt.stop():jt.start()},yt.addEventListener(`sessionstart`,F),yt.addEventListener(`sessionend`,At),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){ve(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ee===!0)return;k!==null&&k.renderStart(e,t);let n=yt.enabled===!0&&yt.isPresenting===!0,r=D!==null&&(le===null||n)&&D.begin(O,le);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),yt.enabled===!0&&yt.isPresenting===!0&&(D===null||D.isCompositing()===!1)&&(yt.cameraAutoUpdate===!0&&yt.updateCamera(t),t=yt.getCamera()),e.isScene===!0&&e.onBeforeRender(O,e,t,le),w=it.get(e,E.length),w.init(t),w.state.textureUnits=Je.getTextureUnits(),E.push(w),Ne.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),Oe.setFromProjectionMatrix(Ne,bt,t.reversedDepth),Me=this.localClippingEnabled,je=ot.init(this.clippingPlanes,Me),C=rt.get(e,T.length),C.init(),T.push(C),yt.enabled===!0&&yt.isPresenting===!0){let e=O.xr.getDepthSensingMesh();e!==null&&Mt(e,t,-1/0,O.sortObjects)}Mt(e,t,0,O.sortObjects),C.finish(),k!==null&&k.updateLights(w.state.lightsArray),O.sortObjects===!0&&C.sort(xe,Ce),Be=yt.enabled===!1||yt.isPresenting===!1||yt.hasDepthSensing()===!1,Be&&lt.addToRenderList(C,e),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),je===!0&&ot.beginShadows();let i=w.state.shadowsArray;if(ct.render(i,e,t),je===!0&&ot.endShadows(),(r&&D.hasRenderPass())===!1){let n=C.opaque,r=C.transmissive;if(w.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];Pt(n,r,e,a)}Be&&lt.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Nt(C,e,n,n.viewport)}}else r.length>0&&Pt(n,r,e,t),Be&&lt.render(e),Nt(C,e,t)}le!==null&&ce===0&&(Je.updateMultisampleRenderTarget(le),Je.updateRenderTargetMipmap(le)),r&&D.end(O),e.isScene===!0&&e.onAfterRender(O,e,t),gt.resetDefaultState(),ue=-1,de=null,E.pop(),E.length>0?(w=E[E.length-1],Je.setTextureUnits(w.state.textureUnits),je===!0&&ot.setGlobalState(O.clippingPlanes,w.state.camera)):w=null,T.pop(),C=T.length>0?T[T.length-1]:null,k!==null&&k.renderEnd()};function Mt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLightProbeGrid)w.pushLightProbeGrid(e);else if(e.isLight)w.pushLight(e),e.castShadow&&w.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||e.intersectsFrustum(Oe)){r&&Ie.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Ne);let i=$e.update(e),a=e.material;a.visible&&C.push(e,i,a,n,Ie.z,null,t)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||e.intersectsFrustum(Oe))){let i=$e.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Ie.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Ie.copy(e.boundingSphere.center)),Ie.applyMatrix4(e.matrixWorld).applyMatrix4(Ne)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&C.push(e,i,c,n,Ie.z,s,t)}}else a.visible&&C.push(e,i,a,n,Ie.z,null,t)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)Mt(i[e],t,n,r)}function Nt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;w.setupLightsView(n),je===!0&&ot.setGlobalState(O.clippingPlanes,n),r&&N.viewport(fe.copy(r)),i.length>0&&Ft(i,t,n),a.length>0&&Ft(a,t,n),o.length>0&&Ft(o,t,n),N.buffers.depth.setTest(!0),N.buffers.depth.setMask(!0),N.buffers.color.setMask(!0),N.setPolygonOffset(!1)}function Pt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[r.id]===void 0){let e=We.has(`EXT_color_buffer_half_float`)||We.has(`EXT_color_buffer_float`);w.state.transmissionRenderTarget[r.id]=new Fe(1,1,{generateMipmaps:!0,type:e?Te:st,minFilter:Le,samples:Math.max(4,Ge.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ft.workingColorSpace})}let a=w.state.transmissionRenderTarget[r.id],o=r.viewport||fe;a.setSize(o.z*O.transmissionResolutionScale,o.w*O.transmissionResolutionScale);let s=O.getRenderTarget(),c=O.getActiveCubeFace(),l=O.getActiveMipmapLevel();O.setRenderTarget(a),O.getClearColor(he),ge=O.getClearAlpha(),ge<1&&O.setClearColor(16777215,.5),O.clear(),Be&&lt.render(n);let u=O.toneMapping;O.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),w.setupLightsView(r),je===!0&&ot.setGlobalState(O.clippingPlanes,r),Ft(e,n,r),Je.updateMultisampleRenderTarget(a),Je.updateRenderTargetMipmap(a),We.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,It(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Je.updateMultisampleRenderTarget(a),Je.updateRenderTargetMipmap(a))}O.setRenderTarget(s,c,l),O.setClearColor(he,ge),d!==void 0&&(r.viewport=d),O.toneMapping=u}function Ft(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&It(o,t,n,s,l,c)}}function It(e,t,n,r,i,a){k!==null&&i.isNodeMaterial&&k.setObject(e,i),e.onBeforeRender(O,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(O,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,O.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,O.renderBufferDirect(n,t,r,i,e,a),i.side=2):O.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(O,t,n,r,i,a)}function Lt(e,t,n){t.isScene!==!0&&(t=Re);let r=P.get(e),i=w.state.lights,a=w.state.shadowsArray,o=i.state.version,s=tt.getParameters(e,i.state,a,t,n,w.state.lightProbeGridArray),c=tt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ye.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,wt),l=new Map,r.programs=l);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return zt(e,s),d}else s.uniforms=tt.getUniforms(e),k!==null&&e.isNodeMaterial&&k.build(e,n,s),e.onBeforeCompile(s,O),d=tt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=ot.uniform),zt(e,s),r.needsLights=Ut(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.lightProbeGrid=w.state.lightProbeGridArray.length>0,r.currentProgram=d,r.uniformsList=null,d}function Rt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=ea.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function zt(e,t){let n=P.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Bt(e,t){if(e.length===0)return null;if(e.length===1)return e[0].texture===null?null:e[0];S.setFromMatrixPosition(t.matrixWorld);for(let t=0,n=e.length;t<n;t++){let n=e[t];if(n.texture!==null&&n.boundingBox.containsPoint(S))return n}return null}function Vt(e,t,n,r,i){t.isScene!==!0&&(t=Re),Je.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=le===null?O.outputColorSpace:le.isXRRenderTarget===!0?le.texture.colorSpace:ft.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ye.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(le===null||le.isXRRenderTarget===!0)&&(h=O.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=P.get(r),y=w.state.lights;if(je===!0&&(Me===!0||e!==de)){let t=e===de&&r.id===ue;ot.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==ot.numPlanes||v.numIntersection!==ot.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.toneMapping===h&&v.morphTargetsCount===_?!!v.lightProbeGrid!=w.state.lightProbeGridArray.length>0&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let x=v.currentProgram;b===!0&&(x=Lt(r,t,i),k&&r.isNodeMaterial&&k.onUpdateProgram(r,x,v));let S=!1,C=!1,T=!1,E=x.getUniforms(),D=v.uniforms;if(N.useProgram(x.program)&&(S=!0,C=!0,T=!0),r.id!==ue&&(ue=r.id,C=!0),v.needsLights){let e=Bt(w.state.lightProbeGridArray,i);v.lightProbeGrid!==e&&(v.lightProbeGrid=e,C=!0)}if(S||de!==e){N.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(M,`projectionMatrix`,e.projectionMatrix),E.setValue(M,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(M,Pe.setFromMatrixPosition(e.matrixWorld)),Ge.logarithmicDepthBuffer&&E.setValue(M,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(M,`isOrthographic`,e.isOrthographicCamera===!0),de!==e&&(de=e,C=!0,T=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(M,`sunShadowMap`,y.state.sunShadowMap,Je),y.state.directionalShadowMap.length>0&&E.setValue(M,`directionalShadowMap`,y.state.directionalShadowMap,Je),y.state.spotShadowMap.length>0&&E.setValue(M,`spotShadowMap`,y.state.spotShadowMap,Je),y.state.pointShadowMap.length>0&&E.setValue(M,`pointShadowMap`,y.state.pointShadowMap,Je)),i.isSkinnedMesh){E.setOptional(M,i,`bindMatrix`),E.setOptional(M,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(M,`boneTexture`,e.boneTexture,Je))}i.isBatchedMesh&&(E.setOptional(M,i,`batchingTexture`),E.setValue(M,`batchingTexture`,i._matricesTexture,Je),E.setOptional(M,i,`batchingIdTexture`),E.setValue(M,`batchingIdTexture`,i._indirectTexture,Je),E.setOptional(M,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(M,`batchingColorTexture`,i._colorsTexture,Je));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&ut.update(i,n,x),(C||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(M,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(D.envMapIntensity.value=t.environmentIntensity),D.dfgLUT!==void 0&&(D.dfgLUT.value=So()),C){if(E.setValue(M,`toneMappingExposure`,O.toneMappingExposure),v.needsLights&&Ht(D,T),a&&r.fog===!0&&nt.refreshFogUniforms(D,a),nt.refreshMaterialUniforms(D,r,be,ye,w.state.transmissionRenderTarget[e.id]),v.needsLights&&v.lightProbeGrid){let e=v.lightProbeGrid;D.probesSH.value=e.texture,D.probesMin.value.copy(e.boundingBox.min),D.probesMax.value.copy(e.boundingBox.max),D.probesResolution.value.copy(e.resolution)}ea.upload(M,Rt(v),D,Je)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(ea.upload(M,Rt(v),D,Je),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(M,`center`,i.center),E.setValue(M,`modelViewMatrix`,i.modelViewMatrix),E.setValue(M,`normalMatrix`,i.normalMatrix),E.setValue(M,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];_t.update(n,x),_t.bind(n,x)}}return x}function Ht(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Ut(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return ae},this.getActiveMipmapLevel=function(){return ce},this.getRenderTarget=function(){return le},this.setRenderTargetTextures=function(e,t,n){let r=P.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),P.get(e.texture).__webglTexture=t,P.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=P.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){le=e,ae=t,ce=n;let r=null,i=!1,a=!1;if(e){let o=P.get(e);if(o.__useDefaultFramebuffer!==void 0){N.bindFramebuffer(M.FRAMEBUFFER,o.__webglFramebuffer),fe.copy(e.viewport),pe.copy(e.scissor),me=e.scissorTest,N.viewport(fe),N.scissor(pe),N.setScissorTest(me),ue=-1;return}if(o.__webglFramebuffer===void 0)Je.setupRenderTarget(e);else if(o.__hasExternalTextures)Je.rebindTextures(e,P.get(e.texture).__webglTexture,P.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&P.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Je.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=P.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Je.useMultisampledRTT(e)===!1?P.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,fe.copy(e.viewport),pe.copy(e.scissor),me=e.scissorTest}else fe.copy(we).multiplyScalar(be).floor(),pe.copy(Ee).multiplyScalar(be).floor(),me=De;if(n!==0&&(r=ne),N.bindFramebuffer(M.FRAMEBUFFER,r)&&N.drawBuffers(e,r),N.viewport(fe),N.scissor(pe),N.setScissorTest(me),i){let r=P.get(e.texture);M.framebufferTexture2D(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=P.get(e.textures[t]);M.framebufferTextureLayer(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=P.get(e.texture);M.framebufferTexture2D(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_2D,t.__webglTexture,n)}ue=-1};function Wt(e){let t=P.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Ge.textureFormatReadable(e.format),t.__typeReadable=Ge.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){ve(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=P.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){N.bindFramebuffer(M.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&M.readBuffer(M.COLOR_ATTACHMENT0+s);let u=Wt(o);if(u.__formatReadable===!1){ve(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){ve(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&M.readPixels(t,n,r,i,ht.convert(c),ht.convert(l),a)}finally{let e=le===null?null:P.get(le).__webglFramebuffer;N.bindFramebuffer(M.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let l=P.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(l=l[o]),l){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){N.bindFramebuffer(M.FRAMEBUFFER,l);let o=e.textures[s],u=o.format,d=o.type;e.textures.length>1&&M.readBuffer(M.COLOR_ATTACHMENT0+s);let f=Wt(o);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=M.createBuffer();M.bindBuffer(M.PIXEL_PACK_BUFFER,p),M.bufferData(M.PIXEL_PACK_BUFFER,a.byteLength,M.STREAM_READ),M.readPixels(t,n,r,i,ht.convert(u),ht.convert(d),0),M.bindBuffer(M.PIXEL_PACK_BUFFER,null);let m=le===null?null:P.get(le).__webglFramebuffer;N.bindFramebuffer(M.FRAMEBUFFER,m);let h=M.fenceSync(M.SYNC_GPU_COMMANDS_COMPLETE,0);return M.flush(),await c(M,h,4),M.bindBuffer(M.PIXEL_PACK_BUFFER,p),M.getBufferSubData(M.PIXEL_PACK_BUFFER,0,a),M.bindBuffer(M.PIXEL_PACK_BUFFER,null),M.deleteBuffer(p),M.deleteSync(h),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Je.setTexture2D(e,0),M.copyTexSubImage2D(M.TEXTURE_2D,n,0,0,o,s,i,a),N.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=ht.convert(t.format),_=ht.convert(t.type),v;t.isData3DTexture?(Je.setTexture3D(t,0),v=M.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Je.setTexture2DArray(t,0),v=M.TEXTURE_2D_ARRAY):(Je.setTexture2D(t,0),v=M.TEXTURE_2D),N.activeTexture(M.TEXTURE0),N.pixelStorei(M.UNPACK_FLIP_Y_WEBGL,t.flipY),N.pixelStorei(M.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),N.pixelStorei(M.UNPACK_ALIGNMENT,t.unpackAlignment);let y=N.getParameter(M.UNPACK_ROW_LENGTH),b=N.getParameter(M.UNPACK_IMAGE_HEIGHT),x=N.getParameter(M.UNPACK_SKIP_PIXELS),S=N.getParameter(M.UNPACK_SKIP_ROWS),C=N.getParameter(M.UNPACK_SKIP_IMAGES);N.pixelStorei(M.UNPACK_ROW_LENGTH,h.width),N.pixelStorei(M.UNPACK_IMAGE_HEIGHT,h.height),N.pixelStorei(M.UNPACK_SKIP_PIXELS,l),N.pixelStorei(M.UNPACK_SKIP_ROWS,u),N.pixelStorei(M.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=P.get(e),r=P.get(t),h=P.get(n.__renderTarget),g=P.get(r.__renderTarget);N.bindFramebuffer(M.READ_FRAMEBUFFER,h.__webglFramebuffer),N.bindFramebuffer(M.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(M.framebufferTextureLayer(M.READ_FRAMEBUFFER,M.COLOR_ATTACHMENT0,P.get(e).__webglTexture,i,d+n),M.framebufferTextureLayer(M.DRAW_FRAMEBUFFER,M.COLOR_ATTACHMENT0,P.get(t).__webglTexture,a,m+n)),M.blitFramebuffer(l,u,o,s,f,p,o,s,M.DEPTH_BUFFER_BIT,M.NEAREST);N.bindFramebuffer(M.READ_FRAMEBUFFER,null),N.bindFramebuffer(M.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||P.has(e)){let n=P.get(e),r=P.get(t);N.bindFramebuffer(M.READ_FRAMEBUFFER,re),N.bindFramebuffer(M.DRAW_FRAMEBUFFER,ie);for(let e=0;e<c;e++)w?M.framebufferTextureLayer(M.READ_FRAMEBUFFER,M.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):M.framebufferTexture2D(M.READ_FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_2D,n.__webglTexture,i),T?M.framebufferTextureLayer(M.DRAW_FRAMEBUFFER,M.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):M.framebufferTexture2D(M.DRAW_FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_2D,r.__webglTexture,a),i===0?T?M.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):M.copyTexSubImage2D(v,a,f,p,l,u,o,s):M.blitFramebuffer(l,u,o,s,f,p,o,s,M.COLOR_BUFFER_BIT,M.NEAREST);N.bindFramebuffer(M.READ_FRAMEBUFFER,null),N.bindFramebuffer(M.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?M.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?M.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):M.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?M.texSubImage2D(M.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?M.compressedTexSubImage2D(M.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):M.texSubImage2D(M.TEXTURE_2D,a,f,p,o,s,g,_,h);N.pixelStorei(M.UNPACK_ROW_LENGTH,y),N.pixelStorei(M.UNPACK_IMAGE_HEIGHT,b),N.pixelStorei(M.UNPACK_SKIP_PIXELS,x),N.pixelStorei(M.UNPACK_SKIP_ROWS,S),N.pixelStorei(M.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&M.generateMipmap(v),N.unbindTexture()},this.initRenderTarget=function(e){P.get(e).__webglFramebuffer===void 0&&Je.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Je.setTextureCube(e,0):e.isData3DTexture?Je.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Je.setTexture2DArray(e,0):Je.setTexture2D(e,0),N.unbindTexture()},this.resetState=function(){ae=0,ce=0,le=null,N.reset(),gt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return bt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ft._getDrawingBufferColorSpace(e),t.unpackColorSpace=ft._getUnpackColorSpace()}},wo=Math.PI,To=wo/2,Eo=new re,Do=new xe,Oo=new j,ko=new j,Ao=new pt,jo=new j(0,1,0),Mo=new j,No=new j,Po=new j,Fo=new j,Io=new j;function Lo(e,t,n,r=0){let i=Math.sin(Math.round(e*1e3)*12.9898+Math.round(t*1e3)*78.233+Math.round(n*1e3)*37.719+r*19.19)*43758.5453;return i-Math.floor(i)}function Ro(e,t,n){let r=e.attributes.position;for(let e=0;e<r.count;e++){let i=r.getX(e),a=r.getY(e),o=r.getZ(e),s=1+t*(Lo(i,a,o,n)*2-1);r.setXYZ(e,i*s,a*s,o*s)}}function zo(e=9213610,t=.55,n=0){let r=new A(e),i=r.clone().multiplyScalar(.7),a=r.clone().lerp(new A(16777215),.22),o=new A(16777215),s=new A(15003899),c=new A;return(e,r)=>{let l=Lo(r.x,r.y,r.z,n);if(e.y>t)return l>.45?o:s;let u=Math.min(1,Math.max(0,.15+e.y*.5+l*.45));return c.copy(i).lerp(a,u).clone()}}function Bo(e,t,n){switch(e){case`+z`:return[t,n,0];case`-z`:return[-t,-n,wo];case`+x`:return[n,-t,To];default:return[-n,t,-To]}}var Vo=class{constructor(){this.parts=[],this.stack=[new pt]}push(e=0,t=0,n=0,r=0,i=0,a=0,o=1){Eo.set(r,i,a),Do.setFromEuler(Eo),Oo.set(e,t,n),ko.set(o,o,o);let s=new pt().compose(Oo,Do,ko);return this.stack.push(this.stack[this.stack.length-1].clone().multiply(s)),this}pop(){return this.stack.pop(),this}add(e,t,n=0,r=0,i=0,a=null,o=null){let s=e.index?e.toNonIndexed():e;for(let e of Object.keys(s.attributes))e!==`position`&&s.deleteAttribute(e);return Eo.set(a?a[0]:0,a?a[1]:0,a?a[2]:0),Do.setFromEuler(Eo),o==null?ko.set(1,1,1):typeof o==`number`?ko.set(o,o,o):ko.set(o[0],o[1],o[2]),Oo.set(n,r,i),Ao.compose(Oo,Do,ko),Ao.premultiply(this.stack[this.stack.length-1]),s.applyMatrix4(Ao),this.parts.push({g:s,col:t}),this}box(e,t,n,r,i=0,a=0,o=0,s=null){return this.add(new Ze(e,t,n),r,i,a,o,s)}boxB(e,t,n,r,i=0,a=0,o=0,s=null){return this.box(e,t,n,r,i,a+t/2,o,s)}cyl(e,t,n,r,i,a=0,o=0,s=0,c=null,l=!1){return this.add(new p(e,t,n,r,1,l),i,a,o,s,c)}cylB(e,t,n,r,i,a=0,o=0,s=0,c=null,l=!1){return this.cyl(e,t,n,r,i,a,o+n/2,s,c,l)}cone(e,t,n,r,i=0,a=0,o=0,s=null,c=!1){return this.cyl(0,e,t,n,r,i,a,o,s,c)}coneB(e,t,n,r,i=0,a=0,o=0,s=null,c=!1){return this.cyl(0,e,t,n,r,i,a+t/2,o,s,c)}ball(e,t,n=0,r=0,i=0,a=null,o=1,s=0,c=0){let l=new O(e,o);return s&&Ro(l,s,c),this.add(l,t,n,r,i,null,a)}blob(e,t,n=0,r=0,i=0,a=null,o=7,s=5){return this.add(new Ee(e,o,s),t,n,r,i,null,a)}quad(e,t,n,r=0,i=0,a=0,o=null){return this.add(new pe(e,t),n,r,i,a,o)}disc(e,t,n,r=0,i=0,a=0,o=null){return this.add(new M(e,t),n,r,i,a,o)}tbox(e,t,n,r,i=0,a=0,o=0,s=1,c=1,l=0,u=null){let d=new Ze(e,t,n),f=d.attributes.position;for(let e=0;e<f.count;e++)f.getY(e)>0&&(f.setX(e,f.getX(e)*s),f.setZ(e,f.getZ(e)*c+l));return this.add(d,r,i,a,o,u)}tboxB(e,t,n,r,i=0,a=0,o=0,s=1,c=1,l=0,u=null){return this.tbox(e,t,n,r,i,a+t/2,o,s,c,l,u)}rod(e,t,n,r,i,a=6,o=!0){Mo.set(e[0],e[1],e[2]),No.set(t[0],t[1],t[2]),Io.copy(No).sub(Mo);let s=Io.length();Io.normalize(),Do.setFromUnitVectors(jo,Io),Eo.setFromQuaternion(Do);let c=new p(r,n,s,a,1,!o);return this.add(c,i,(e[0]+t[0])/2,(e[1]+t[1])/2,(e[2]+t[2])/2,[Eo.x,Eo.y,Eo.z])}strut(e,t,n,r,i=n){Mo.set(e[0],e[1],e[2]),No.set(t[0],t[1],t[2]),Io.copy(No).sub(Mo);let a=Io.length();Io.normalize(),Do.setFromUnitVectors(jo,Io),Eo.setFromQuaternion(Do);let o=new Ze(n,a,i);return this.add(o,r,(e[0]+t[0])/2,(e[1]+t[1])/2,(e[2]+t[2])/2,[Eo.x,Eo.y,Eo.z])}extrudeZ(e,t,n,r=0,i=0,a=0){let o=[],s=e.length;for(let n=1;n<s-1;n++)o.push(e[0][0],e[0][1],t/2,e[n][0],e[n][1],t/2,e[n+1][0],e[n+1][1],t/2),o.push(e[0][0],e[0][1],-t/2,e[n+1][0],e[n+1][1],-t/2,e[n][0],e[n][1],-t/2);let c=new Re;return c.setAttribute(`position`,new fe(o,3)),this.add(c,n,r,i,a)}fq(e,t,n,r,i,a,o,s=0){let[c,l,u]=Bo(e,i,o);return this.quad(t,n,r,c,a,l,[0,u,s])}fdisc(e,t,n,r,i,a,o){let[s,c,l]=Bo(e,i,o);return this.disc(t,n,r,s,a,c,[0,l,0])}fbox(e,t,n,r,i,a,o,s){let[c,l,u]=Bo(e,a,s);return this.box(t,n,r,i,c,o,l,[0,u,0])}win(e,t,n,r,i,a,o={}){let s=o.frame??16777215,c=o.glass??8176878;return this.fq(e,i+.3,a+.3,s,t,n,r+.03),this.fq(e,i,a,c,t,n,r+.06),o.bars!==!1&&(this.fq(e,.08,a,s,t,n,r+.09),this.fq(e,i,.08,s,t,n,r+.09)),o.sill&&this.fbox(e,i+.5,.14,.34,s,t,n-a/2-.22,r+.14),this}build(e,t,n,r={}){let i=[];for(let{g:e,col:t}of this.parts){let n=e.attributes.position,r=n.count,a=new Float32Array(r*3);if(typeof t==`function`)for(let e=0;e<r;e+=3){Mo.fromBufferAttribute(n,e),No.fromBufferAttribute(n,e+1),Po.fromBufferAttribute(n,e+2),Fo.subVectors(Po,No).cross(Io.subVectors(Mo,No)).normalize(),Oo.copy(Mo).add(No).add(Po).multiplyScalar(1/3);let r=t(Fo,Oo);r.isColor||(r=new A(r));for(let t=0;t<3;t++)a[(e+t)*3]=r.r,a[(e+t)*3+1]=r.g,a[(e+t)*3+2]=r.b}else{let e=new A(t);for(let t=0;t<r;t++)a[t*3]=e.r,a[t*3+1]=e.g,a[t*3+2]=e.b}e.setAttribute(`color`,new ut(a,3)),i.push(e)}let a=jt(i,!1);if(!a)throw Error(`props: merge failed for "${e}"`);return a.computeBoundingBox(),r.ground&&(a.translate(0,-a.boundingBox.min.y,0),a.computeBoundingBox()),a.computeVertexNormals(),a.computeBoundingSphere(),{name:e,geometry:a,radius:a.boundingSphere.radius,height:a.boundingBox.max.y,tier:t,kind:n}}},Ho=16777215;function Uo(e,t){e.cylB(t.trunkR*.7,t.trunkR,t.trunkH,6,8014634),t.tiers.forEach(([n,r,i],a)=>{let o=t.greens[Math.min(a,t.greens.length-1)],s=[0,a*.45,0];e.coneB(r,i,t.seg,o,0,n,0,s),e.coneB(r*.5800000000000001*1.07,i*.5800000000000001+.03,t.seg,Ho,0,n+i*.42,0,s,!0)})}function Wo(e,t){let n=t.lean||0,r=t.hem??t.jacket;for(let n of[-1,1])e.boxB(.17,.64,.2,t.pants,n*.1,.1,0),e.boxB(.18,.11,.3,t.boots,n*.1,0,.04);e.push(0,.74,0,n),e.boxB(.46,.56,.28,t.jacket,0,0,0),e.boxB(.48,.1,.3,r,0,0,0),e.boxB(.48,.07,.3,t.stripe??16777215,0,.32,0),e.boxB(.34,.1,.34,t.scarf,0,.5,0),e.boxB(.09,.28,.04,t.scarf,.1,.24,.17),t.pack&&e.boxB(.3,.38,.14,t.pack,0,.12,-.21),t.helmet?(e.blob(.19,t.skin,0,.71,.01,null,6,4),e.blob(.21,t.beanie,0,.77,-.01,[1,.8,1.03],6,4),e.box(.4,.06,.38,2106414,0,.7,0),e.box(.3,.11,.05,t.goggles,0,.7,.19),e.box(.34,.15,.03,2106414,0,.7,.175),e.box(.12,.05,.03,12597547,0,.6,.19)):(e.blob(.19,t.skin,0,.7,.01),e.box(.05,.06,.04,2040880,-.07,.7,.19),e.box(.05,.06,.04,2040880,.07,.7,.19),e.box(.03,.03,.03,15043206,0,.65,.2),e.box(.06,.02,.03,11549242,0,.6,.19),e.blob(.21,t.beanie,0,.8,0,[1,.78,1]),e.cylB(.205,.205,.07,8,t.mitt,0,.74,0),e.ball(.06,16777215,0,.98,0,null,0));for(let n of[-1,1])e.push(n*.3,.5,0,t.armSwing||0,0,n*.1),e.box(.12,.5,.14,t.sleeve??t.jacket,0,-.26,0),e.box(.13,.1,.15,t.mitt,0,-.55,0),e.pop();e.pop()}function Go(e,t,n,r){let i=r.t??.18,a=r.ts??.26,o=r.ovh??.5,s=r.oz??.4,c=r.snow!==!1,l=r.snowInset??.5,u=n+2*s;if(e.push(r.x||0,r.y||0,r.z||0,0,r.ry||0,0),r.wallCol!=null){let i=t.concat(t.slice(0,-1).reverse().map(([e,t])=>[-e,t]));e.extrudeZ(i,n,r.wallCol)}let d=(t,n,r,i,a,o,s,c,l)=>{let u=n[0]-t[0],d=n[1]-t[1],f=Math.hypot(u,d);u/=f,d/=f;let p=d,m=-u,h=f+i-r,g=(r+f+i)/2,_=t[0]+u*g+p*(a+o/2),v=t[1]+d*g+m*(a+o/2);e.box(h,o,s,c,l*_,v,0,[0,0,Math.atan2(d,l*u)])},f=t.length-2;for(let e of[1,-1])for(let n=0;n<=f;n++){let s=t[n],p=t[n+1];d(s,p,n===0?-o:-.04,n===f?0:.04,0,i,u,r.roofCol,e),c&&d(s,p,n===0?l:-.04,n===f?0:.04,i,a,u+.14,Ho,e)}{let n=t[f],o=t[f+1],s=o[0]-n[0],l=o[1]-n[1],d=Math.hypot(s,l);s/=d,l/=d;let p=Math.max(.3,Math.abs(s)),m=o[1],h=(t,n,r)=>{let i=t/p,a=i/Math.SQRT2;e.box(a,a,r,n,0,m+i/2,0,[0,0,wo/4])};h(i,r.roofCol,u),c&&h(i+a,Ho,u+.14)}e.pop()}function Ko(e,t){return[[e/2,0],[0,t]]}function qo(e,t,n,r=.4){e.tboxB(t+.9,r,n+.9,Ho,0,0,0,.93,.93)}function Jo(e,t,n,r,i,a){e.fdisc(t,a*1.12,10,2765656,n,r,i+.03),e.fdisc(t,a,10,16776692,n,r,i+.06);for(let o=0;o<4;o++){let s=o*To,c=a*.78;e.fq(t,.16,a*.2,2765656,n+Math.sin(s)*c,r+Math.cos(s)*c,i+.09,-s)}let o=(a,o,s)=>{e.fq(t,s,o,2765656,n+Math.sin(a)*o/2,r+Math.cos(a)*o/2,i+.12,-a)};o(-1,a*.55,.2),o(1.05,a*.8,.13)}function Yo(e,t,n,r,i){e.strut([t,n,r],[t,n-1.2,r],.14,4870750),e.boxB(.5,.3,.5,4870750,t,n-1.35,r),e.tboxB(1.7,1.5,1.5,i,t,n-2.9,r,.86,.86),e.boxB(1.4,.18,1.2,Ho,t,n-1.4,r),e.fq(`+z`,1.3,.8,8176878,t,n-2.1,r+.745),e.fq(`-z`,1.3,.8,8176878,-t,n-2.1,-r+.745),e.fq(`+x`,1.1,.8,8176878,-r,n-2.1,t+.815),e.fq(`-x`,1.1,.8,8176878,r,n-2.1,-t+.815)}function Xo(){let e=new Vo,t=zo(10134456,2,1);return e.ball(.22,t,0,.14,0,[1.15,.72,.9],1,.16,1),e.ball(.12,t,.2,.08,.14,[1,.7,.9],0,.12,2),e.build(`pebble`,0,`rock`,{ground:!0})}function Zo(){let e=new Vo;e.ball(.3,3122010,0,.23,0,[1.05,.8,1],1,.06,3),e.blob(.2,3981418,.26,.15,.12,[1,.85,1],6,4),e.blob(.18,2593871,-.24,.14,.14,[1,.85,1],6,4),e.blob(.17,Ho,.02,.41,-.02,[1.1,.5,1.1],6,3);for(let[t,n,r]of[[.12,.34,.24],[-.1,.3,.27]])e.ball(.035,15218223,t,n,r,null,0);return e.build(`bush_small`,0,`static`,{ground:!0})}function Qo(){let e=new Vo,t=2504013;e.ball(1,t,0,.24,0,[.15,.22,.13],1),e.blob(1,16054267,0,.23,.065,[.11,.18,.09]),e.blob(.1,t,0,.5,.015),e.coneB(.035,.09,6,16751903,0,.485,.105,[To,0,0]),e.box(.03,.035,.03,16777215,-.045,.52,.095),e.box(.03,.035,.03,16777215,.045,.52,.095),e.quad(.018,.022,1382172,-.045,.52,.1115),e.quad(.018,.022,1382172,.045,.52,.1115);for(let n of[-1,1])e.box(.04,.2,.09,t,n*.165,.26,0,[0,0,n*.3]),e.boxB(.09,.03,.14,16751903,n*.07,0,.05);return e.build(`penguin`,0,`walker`,{ground:!0})}function $o(){let e=new Vo,t=14271397,n=16447215,r=16752565;e.blob(1,t,0,.15,0,[.13,.14,.2],7,5),e.blob(.1,t,0,.27,.17,[.95,.95,1.1]);for(let i of[-1,1])e.blob(1,t,i*.045,.43,.14,[.035,.14,.02],5,3),e.quad(.03,.17,r,i*.045,.43,.16),e.boxB(.06,.03,.12,n,i*.08,0,-.03),e.quad(.035,.04,2040880,i*.088,.295,.22,[0,i*1.1,0]);return e.ball(.065,n,0,.18,-.2,null,0),e.box(.04,.03,.03,r,0,.255,.285),e.build(`rabbit`,0,`walker`,{ground:!0})}function es(){let e=new Vo,t=16765503;return e.boxB(.44,.3,.44,14036826,0,0,0),e.boxB(.48,.12,.48,11870794,0,.28,0),e.boxB(.09,.3,.47,t,0,0,0),e.boxB(.47,.3,.09,t,0,0,0),e.boxB(.09,.124,.51,t,0,.28,0),e.boxB(.51,.124,.09,t,0,.28,0),e.blob(1,t,-.07,.45,0,[.09,.06,.04],6,4),e.blob(1,t,.07,.45,0,[.09,.06,.04],6,4),e.box(.06,.06,.06,16103452,0,.43,0),e.build(`gift`,0,`static`)}function ts(){let e=new Vo;return e.boxB(.38,.04,.38,2829107),e.cylB(.03,.13,.46,8,16734751,0,.04,0),e.cylB(.0757+.006,.097+.006,.1,8,16777215,0,.19,0),e.build(`traffic_cone`,0,`static`)}function ns(){let e=new Vo;return Wo(e,{jacket:16739116,hem:14241818,sleeve:16747069,pants:2962785,boots:3878703,beanie:2147512,scarf:16777215,skin:16764057,mitt:2147512,stripe:16765503,pack:2147512}),e.build(`person`,1,`walker`)}function rs(){let e=new Vo;e.push(0,.04,0),Wo(e,{jacket:3107839,pants:1846110,boots:2106414,beanie:16765503,scarf:16731501,skin:16764057,mitt:2106414,lean:.38,armSwing:-.95,helmet:!0,goggles:16753434}),e.pop();for(let t of[-1,1])e.boxB(.1,.035,1.5,15087942,t*.13,0,.1),e.box(.1,.03,.24,15087942,t*.13,.065,.96,[-.5,0,0]),e.strut([t*.42,.04,-.4],[t*.38,1,.45],.03,4870750),e.disc(.07,6,4870750,t*.42,.1,-.4,[-To,0,0]);return e.build(`skier`,1,`skier`,{ground:!0})}function is(){let e=new Vo;e.blob(.4,Ho,0,.4,0,null,8,5),e.blob(.3,Ho,0,.8,0,null,7,5),e.blob(.22,Ho,0,1.17,0,null,7,4),e.cylB(.25,.25,.08,6,15218223,0,.96,0),e.coneB(.04,.26,5,16742938,0,1.15,.2,[To,0,0]),e.quad(.06,.06,2040880,-.08,1.24,.205),e.quad(.06,.06,2040880,.08,1.24,.205);for(let t=0;t<3;t++)e.quad(.06,.06,2040880,0,.88-t*.14-.05+.1,.298-t*.012+0);e.cylB(.2,.2,.03,5,2106414,0,1.33,0),e.cylB(.12,.12,.24,5,2106414,0,1.35,0);for(let t of[-1,1])e.strut([t*.26,.85,0],[t*.7,1.05,.05],.04,8014634),e.strut([t*.55,.99,.03],[t*.66,1.2,.05],.03,8014634);return e.build(`snowman`,1,`static`)}function as(){let e=new Vo,t=10119738,n=7042692;for(let r of[-1,1])e.boxB(.05,.08,1.3,n,r*.24,0,0),e.box(.05,.05,.28,n,r*.24,.1,.72,[-.8,0,0]),e.boxB(.05,.12,.05,n,r*.24,.08,-.45),e.boxB(.05,.12,.05,n,r*.24,.08,.35),e.boxB(.05,.05,1.3,t,r*.24,.2,0);for(let t=0;t<5;t++)e.boxB(.66,.04,.17,15022139,0,.25,-.5+t*.25);return e.boxB(.6,.05,.05,t,0,.22,.65),e.strut([0,.25,.65],[0,.12,1],.025,16765503),e.build(`sled`,1,`static`,{ground:!0})}function os(){let e=new Vo,t=11893055,n=3818063;for(let t of[-1,1])e.boxB(.07,.45,.5,n,t*.72,0,0),e.boxB(.07,.45,.07,n,t*.72,.45,-.22);for(let n=0;n<3;n++)e.boxB(1.6,.05,.14,t,0,.45,-.17+n*.17);for(let n=0;n<2;n++)e.box(1.6,.14,.04,t,0,.75+n*.18,-.24,[-.12,0,0]);return e.boxB(1.4,.08,.5,Ho,0,.5,0),e.build(`bench`,1,`static`)}function ss(){let e=new Vo,t=9067054;for(let n of[-1,1])e.boxB(.14,1,.14,t,n*.93,0,0),e.boxB(.2,.07,.2,Ho,n*.93,1,0);e.boxB(2,.1,.06,t,0,.3,-.06),e.boxB(2,.1,.06,t,0,.66,-.06);for(let t=0;t<5;t++){let n=-.72+t*.36;e.boxB(.18,.86,.04,11893055,n,.05,0),e.boxB(.2,.05,.06,Ho,n,.91,0)}return e.boxB(2,.05,.14,Ho,0,.76,-.06),e.build(`fence`,1,`static`)}function cs(){let e=new Vo;return Uo(e,{trunkH:.7,trunkR:.14,seg:7,tiers:[[.45,.95,1],[1.05,.72,.95],[1.65,.46,.85]],greens:[2001484,2596954,3192168]}),e.build(`pine_small`,1,`tree`)}function ls(e,t,n={}){let r=new Vo;r.boxB(1.85,.55,4.2,t,0,.32,0),r.tboxB(1.65,.62,2.3,3493995,0,.87,-.2,.82,.62,-.15),r.boxB(1.4,.08,1.48,t,0,1.49,-.35),n.roofBox?(r.boxB(1,.3,1.3,2830138,0,1.57,-.35),r.boxB(.9,.1,1.2,Ho,0,1.87,-.35)):r.boxB(1.3,.12,1.3,Ho,0,1.57,-.35),r.boxB(1.5,.07,.95,Ho,0,.87,1.52),r.boxB(1.5,.07,.55,Ho,0,.87,-1.74);for(let e of[-1,1])for(let t of[-1.32,1.32])r.cyl(.38,.38,.3,8,1909033,e*.93,.38,t,[0,0,To]),r.disc(.22,6,13226460,e*1.1,.38,t,[0,e*To,0]);for(let e of[-1,1])r.boxB(.34,.16,.06,16773280,e*.6,.55,2.1),r.boxB(.3,.14,.06,9376017,e*.62,.58,-2.1);return r.boxB(1.9,.18,.14,3159100,0,.26,2.04),r.boxB(1.9,.18,.14,3159100,0,.26,-2.04),r.build(e,2,`car`)}function us(){return ls(`car`,15218223)}function ds(){return ls(`car_blue`,3112417,{roofBox:!0})}function fs(){let e=new Vo,t=2017494,n=2961721;e.boxB(.55,.5,1.5,n,0,0,-.75),e.cyl(.25,.25,.55,8,n,0,.25,-1.5,[0,0,To]),e.cyl(.25,.25,.55,8,n,0,.25,0,[0,0,To]),e.tboxB(.95,.55,2,t,0,.5,-.6,.85,.85),e.boxB(.5,.18,1.3,n,0,1.05,-.75),e.boxB(.52,.04,.5,16765503,0,.7,-.6),e.tboxB(1,.65,1.5,t,0,.45,1.05,.62,.62),e.boxB(.52,.05,.9,Ho,0,1.1,1),e.boxB(.5,.18,.08,16774584,0,.7,1.82),e.box(.75,.45,.05,10738175,0,1.3,.35,[-.45,0,0]),e.strut([-.48,1.12,.3],[.48,1.12,.3],.07,n),e.strut([0,.9,.5],[0,1.12,.3],.08,n);for(let t of[-1,1])e.boxB(.16,.05,1.3,n,t*.58,0,1.35),e.box(.16,.05,.4,n,t*.58,.12,2.18,[-.5,0,0]),e.strut([t*.58,.1,1.3],[t*.36,.7,1],.08,n);return e.build(`snowmobile`,2,`static`)}function ps(){let e=new Vo,t=12088115,n=3811874,r=15720637;e.ball(1,t,0,1.3,0,[.45,.48,1],1),e.blob(1,15387551,0,1.12,.05,[.38,.3,.8],7,4),e.ball(.14,16777215,0,1.55,-1,[1,1.2,.9],0);for(let r of[-1,1])e.rod([r*.25,1.1,.62],[r*.25,.1,.68],.15,.08,t,6,!1),e.rod([r*.27,1.15,-.62],[r*.26,.1,-.7],.17,.08,t,6,!1),e.boxB(.13,.12,.17,n,r*.25,0,.68),e.boxB(.13,.12,.17,n,r*.26,0,-.7);e.rod([0,1.45,.7],[0,2.1,1.1],.33,.2,t,6,!1),e.ball(1,t,0,2.18,1.28,[.21,.2,.34],1),e.blob(.07,2827040,0,2.12,1.6,null,5,4);for(let n of[-1,1])e.box(.04,.05,.04,1382172,n*.17,2.25,1.4),e.cone(.1,.34,5,t,n*.27,2.36,1.12,[.2,0,-n*1.1]),e.rod([n*.12,2.35,1.12],[n*.5,3.1,.95],.065,.04,r,5,!1),e.rod([n*.27,2.68,1.05],[n*.2,3.02,1.3],.045,.025,r,5,!1),e.rod([n*.4,2.88,.99],[n*.72,3.25,1],.045,.025,r,5,!1),e.rod([n*.36,2.78,.99],[n*.38,3.15,.72],.04,.025,r,5,!1);return e.build(`deer`,2,`walker`)}function ms(){let e=new Vo,t=4165592,n=2765656;qo(e,3.2,2.6,.3),e.boxB(3.2,2.4,2.6,t,0,.15,0);for(let t of[-1,1])for(let n of[-1,1])e.boxB(.16,2.4,.16,Ho,t*1.6,.15,n*1.3);e.fq(`+z`,2.1,1.3,Ho,0,1.55,1.33),e.fq(`+z`,1.9,1.1,n,0,1.55,1.36),e.boxB(2.3,.1,.55,13079127,0,.95,1.55),e.fq(`+z`,.8,.8,16765503,-1.3,1.65,1.33),e.fq(`+z`,.08,.7,15087942,-1.3,1.65,1.36,.5),e.fq(`+z`,.08,.7,3107839,-1.3,1.65,1.37,-.5);for(let t=0;t<7;t++){let n=-1.5+t*.5;e.box(.5,.07,1,t%2?Ho:15218223,n,2.45,1.75,[.33,0,0]),e.quad(.5,.22,t%2?Ho:15218223,n,2.14,2.23)}return Go(e,Ko(2.6,1),3.2,{y:2.55,ry:To,roofCol:8014379,wallCol:t,ovh:.35,oz:.3,ts:.2}),e.fq(`-z`,1.4,.9,Ho,0,1.6,1.33),e.fq(`-z`,1.2,.7,n,0,1.6,1.36),[15087942,16765503,3127658].forEach((t,n)=>e.box(.1,1.9,.04,t,1.82+n*.01,1.1,-.7+n*.28,[0,0,-.12])),e.build(`kiosk`,2,`static`)}function hs(){let e=new Vo;return Uo(e,{trunkH:1.3,trunkR:.28,seg:8,tiers:[[.9,1.95,2],[2.2,1.55,1.9],[3.5,1.15,1.8],[4.6,.75,1.55]],greens:[1802312,2200917,2730594,3325294]}),e.build(`pine`,2,`tree`)}function gs(){let e=new Vo,t=$s(15661055,12836852,1),n=$s(13624823,10733798,2),r=2042436,i=15985096;for(let t of[-1,1])e.blob(1,n,t*.46,.6,0,[.42,.62,.45],6,4),e.ball(.5,n,t*.46,.16,.2,[.7,.3,.9],0,.1,7+t);e.ball(1,t,0,1.45,-.05,[.95,.88,.78],2,.1,3),e.ball(.6,16251903,0,1.3,.55,[.75,.85,.45],0,.08,9),e.ball(.6,t,0,2.05,-.25,[1.3,.7,.9],0,.12,4),e.ball(1,t,0,2.15,.28,[.52,.47,.5],1,.08,5),e.blob(1,9421542,0,2.06,.66,[.38,.3,.16],7,4);for(let a of[-1,1]){e.ball(1,t,a*1,1.5,.05,[.34,.72,.36],1,.1,20+a),e.ball(.38,n,a*1.02,.7,.3,null,0,.12,30+a);for(let t of[-1,1])e.cone(.05,.2,4,i,a*1.02+t*.1,.5,.58,[2.6,0,0]);e.blob(.12,t,a*.5,2.25,.15,null,5,3),e.quad(.14,.1,16777215,a*.17,2.2,.84),e.quad(.07,.08,16756736,a*.17,2.19,.845),e.quad(.03,.06,r,a*.17,2.19,.85),e.quad(.2,.06,r,a*.17,2.31,.84,[0,0,a*.45]),e.rod([a*.3,2.45,.2],[a*.52,2.75,.2],.1,.07,i,5,!1),e.rod([a*.52,2.75,.2],[a*.42,2.98,.3],.07,.02,i,5,!1),e.cone(.2,.5,5,n,a*.72,2.3,-.1,[0,0,-a*.7])}e.ball(.07,r,0,2.12,.86,null,0),e.quad(.34,.14,r,0,1.97,.835);for(let t of[-.1,.1])e.quad(.06,.07,16777215,t,2,.84),e.quad(.06,.06,16777215,t*.7,1.94,.84);return e.cone(.2,.5,6,n,0,2,-.7,[-1.2,0,0]),e.cone(.18,.45,6,n,0,1.5,-.8,[-1.5,0,0]),e.cone(.15,.4,6,n,0,2.55,0,[-.2,0,0]),e.build(`yeti`,2,`walker`,{ground:!0})}function _s(){let e=new Vo,t=zo(8753059,.68,4);return e.ball(1.5,t,0,1.15,0,[1.12,.82,1],1,.2,4),e.ball(.95,t,1.3,.55,.7,[1,.75,1],1,.2,5),e.ball(.6,t,-1.2,.35,.9,[1,.7,1],1,.2,6),e.build(`boulder`,2,`rock`,{ground:!0})}function vs(){let e=new Vo,t=8.4,n=7.2,r=.5,i=8357780;e.boxB(8.700000000000001,r,7.5,i,0,0,0),e.boxB(t,3.6,n,11037242,0,r,0);for(let t=0;t<4;t++)e.boxB(8.5,.12,7.3,8276516,0,1.1+t*.85,0);Go(e,Ko(t,2.6),n,{y:4.1,roofCol:5978665,wallCol:12155463,ovh:1,oz:.9,t:.22,ts:.34,snowInset:.7});let a=n/2;e.boxB(2.8,.3,1.3,i,0,0,4),e.fbox(`+z`,1.8,2.7,.14,15324080,0,1.85,3.65),e.fbox(`+z`,1.4,2.5,.14,5911072,0,1.75,3.7),e.fq(`+z`,.6,.8,16767095,0,2.3,3.79);for(let t of[-1,1]){let n=t*2.9;e.win(`+z`,n,2.4,a,1.1,1.2,{glass:16767095,sill:!0}),e.fbox(`+z`,.45,1.5,.1,13120815,n-.95,2.4,3.66),e.fbox(`+z`,.45,1.5,.1,13120815,n+.95,2.4,3.66)}e.win(`+z`,0,5.05,a,.9,.9,{glass:16767095});for(let n of[`+x`,`-x`])for(let r of[-1.6,1.6])e.win(n,r,2.4,t/2,1,1.2,{glass:16767095});return e.win(`-z`,-1.6,2.4,a,1,1.2,{glass:16767095}),e.win(`-z`,1.6,2.4,a,1,1.2,{glass:16767095}),e.boxB(1,3,1,9080728,2.4,4.5,-1.2),e.boxB(1.25,.2,1.25,6251629,2.4,7.5,-1.2),e.boxB(1.15,.2,1.15,Ho,2.4,4.1+3.6,-1.2),e.build(`cabin`,3,`static`)}function ys(){let e=new Vo,t=3493995,n=2830138;e.boxB(2.55,2.35,11,16761370,0,.55,0),e.boxB(2.62,.4,10.6,3112417,0,.75,0),e.boxB(2.62,.12,11,n,0,1.3,0);for(let n=0;n<6;n++){let r=4-n*1.55;e.fq(`+x`,1.2,.85,t,-r,2.15,1.33),e.fq(`-x`,1.2,.85,t,r,2.15,1.33)}e.fq(`+z`,2.2,1,t,0,2.15,5.53),e.fq(`-z`,1.9,.8,t,0,2.2,5.53),e.fq(`+z`,1.5,.28,16756736,0,2.78,5.53),e.boxB(2.3,.28,10.4,Ho,0,2.9,0);for(let t=0;t<3;t++)e.boxB(.12,.05,3,[15087942,3107839,3127658][t],-.6+t*.6,3.15,-1.5);for(let t of[-1,1])for(let n of[-3.4,3.4])e.cyl(.58,.58,.4,8,1909033,t*1.2,.58,n,[0,0,To]),e.disc(.32,6,13226460,t*1.42,.58,n,[0,t*To,0]);for(let t of[-1,1])e.boxB(.36,.26,.08,16773280,t*.95,.85,5.5),e.boxB(.3,.22,.08,16726570,t*.95,.85,-5.5);return e.boxB(2.65,.22,.2,n,0,.45,5.52),e.boxB(2.65,.22,.2,n,0,.45,-5.52),e.build(`bus`,3,`car`)}function bs(){let e=new Vo,t=7109257,n=15223354,r=3818063;e.boxB(2.6,.5,1.8,10133931);for(let n of[-1,1])e.strut([n*.95,.4,0],[n*.28,10.4,0],.32,t,.32);for(let n of[2.6,5.4,8]){let r=.95-n/10*.67;e.strut([-r,n,0],[r,n,0],.16,t)}e.strut([-.9,.5,0],[.45,5.4,0],.12,t),e.strut([.9,.5,0],[-.45,5.4,0],.12,t),e.boxB(6.4,.38,.4,n,0,10.4,0),e.boxB(.6,.25,.7,r,0,10.2,0);for(let t of[-1,1])e.strut([t*2.7,10.7,0],[t*2.7,11,0],.3,r),e.cyl(.38,.38,.24,8,r,t*2.7,11.05,0,[0,0,To]),e.boxB(.07,.07,3.6,2106414,t*2.7,11.4,0),e.boxB(.34,.5,.34,n,t*3.1,10,0);return e.boxB(.7,.45,.05,16765503,0,9.4,.28),e.boxB(1.8,.12,1.4,Ho,0,.5,0),e.build(`lift_pylon`,3,`static`)}function xs(){let e=new Vo,t=16747039,n=15231504,r=2830138,i=3493995;e.boxB(2.2,.4,7.2,r,0,.7,-.2),e.boxB(2.4,1.7,2.1,t,0,1.1,1.55),e.boxB(1.95,1,1.1,t,0,1.1,3.15),e.boxB(2.5,.12,2.2,n,0,2.8,1.55),e.boxB(2.2,.16,1.9,Ho,0,2.92,1.55),e.fq(`+z`,1.95,.9,i,0,2.3,2.63),e.fq(`+x`,1.4,.85,i,-1.7,2.3,1.23),e.fq(`-x`,1.4,.85,i,1.7,2.3,1.23),e.fq(`+z`,1.5,.6,r,0,1.5,3.73);for(let t of[-1,1])e.boxB(.34,.26,.08,16773280,t*.72,1.7,3.7);e.boxB(2.4,.3,.3,r,0,.75,3.75),e.boxB(1.2,.22,.32,16757504,0,3.08,1.9),e.cylB(.09,.09,1.4,6,10134448,1,2.4,.5);for(let t of[-1,1])e.box(1.75,1.3,.22,16765471,t*.84,1.05,4.5,[0,t*.3,0]),e.box(1.75,.18,.26,r,t*.84,1.62,4.5,[0,t*.3,0]),e.strut([t*.7,.95,3.6],[t*.85,.95,4.35],.16,r);e.boxB(2.4,1.2,3.4,n,0,1.1,-1.75),e.boxB(2.55,.14,3.5,r,0,2.3,-1.75),e.blob(1,15133938,0,2.3,-1.75,[1.05,.5,1.6],7,4);for(let t of[-1,1])e.boxB(.34,.22,.08,16726570,t*.8,1,-3.5);for(let t of[-1,1])for(let n of[2.4,-1.4,-2.9])e.cyl(.7,.7,.45,8,1909033,t*1.1,.7,n,[0,0,To]),e.disc(.38,6,13226460,t*1.35,.7,n,[0,t*To,0]);return e.build(`truck`,3,`car`)}function Ss(){let e=new Vo;return Uo(e,{trunkH:2.6,trunkR:.55,seg:8,tiers:[[1.8,3.8,3.4],[4.2,3.2,3.2],[6.4,2.6,3],[8.6,1.95,2.7],[10.6,1.3,2.6]],greens:[1473090,1805646,2203480,2732643,3326064]}),e.build(`pine_big`,3,`tree`)}function Cs(){let e=new Vo,t=15983555,n=12155463,r=9080728,i=8010544;e.boxB(18.4,1.2,9.4,r,0,0,0),e.boxB(18,10,9,t,0,1.2,0),e.boxB(7,15.2,10,16248018,0,0,.5),Go(e,Ko(9,3.6),18,{y:11.2,ry:To,roofCol:i,wallCol:t,ovh:.8,oz:.6,ts:.34}),Go(e,Ko(7,4.6),10,{y:15.2,z:.5,roofCol:i,wallCol:16248018,ovh:.7,oz:.6,ts:.34});for(let t of[-1,1])for(let r of[4.7,8.2])e.boxB(5,.22,1.2,n,t*6.2,r,5.1),e.boxB(5,.8,.1,14235198,t*6.2,r+.22,5.65);for(let t of[-1,1])for(let n of[3,6.5,9.7])for(let r of[-1.3,1.3])e.win(`+z`,t*6.2+r,n,4.5,1.2,1.6,{frame:16777215,bars:!0});for(let t of[7,10.5,14])for(let n of[-1.5,1.5])e.win(`+z`,n,t,5.5,1.3,1.6,{glass:16769162});e.boxB(4.2,.22,2.4,14235198,0,4,6.5),e.boxB(4.4,.16,2.6,Ho,0,4.22,6.5),e.fbox(`+z`,2.6,3,.15,5911072,0,2.7,5.55),e.fq(`+z`,1,1.7,16769162,-.55,3.1,5.64),e.fq(`+z`,1,1.7,16769162,.55,3.1,5.64);for(let t of[-1,1])e.boxB(.25,4,.25,n,t*1.9,0,7.4);e.fbox(`+z`,4.6,.9,.15,3029593,0,5.4,5.55);for(let t=0;t<5;t++)e.fq(`+z`,.5,.6,16765503,-1.7+t*.85,5.4,5.64);for(let t of[`+x`,`-x`])for(let n of[3,6.5,9.7])for(let r of[-1.8,1.8])e.win(t,r,n,9,1.2,1.5);for(let t of[3,6.5,9.7])for(let n of[-6.5,-3,3,6.5])e.win(`-z`,n,t,4.5,1.2,1.5);for(let t of[-1,1])e.boxB(1.1,4.2,1.1,r,t*7.4,11.2,-1.4),e.boxB(1.4,.25,1.4,Ho,t*7.4,15.4,-1.4);return qo(e,18.4,9.4,.5),e.build(`hotel`,4,`static`)}function ws(){let e=new Vo;e.push(0,0,0,0,0,0,.92);let t=15134197,n=14235198,r=3818063;e.boxB(12.4,.5,8.4,9080728),e.boxB(12,6.2,8,t,0,.5,0),e.boxB(12.12,.9,8.12,n,0,4.4,0),Go(e,Ko(8,1.7),12,{y:6.7,ry:To,roofCol:n,wallCol:t,ovh:.7,oz:.6,ts:.34}),e.fq(`+z`,9.6,3.6,Ho,0,2.6,4.03),e.fq(`+z`,9.2,3.2,7059174,0,2.6,4.06);for(let t=-3;t<=3;t++)e.fq(`+z`,.12,3.2,Ho,t*1.3,2.6,4.09);e.fq(`+z`,9.2,.12,Ho,0,2.6,4.09),e.fbox(`+z`,5,.8,.15,3029593,0,5.3,4.05);for(let t=0;t<4;t++)e.fq(`+z`,.6,.5,16765503,-1.5+t*1,5.3,4.14);e.boxB(3.6,.5,1.2,13226460,0,0,4.8);for(let t of[`+x`,`-x`])for(let n of[-2,2])e.win(t,n,3,6,1.6,1.8);for(let t of[-3.5,0,3.5])e.win(`-z`,t,3,4,1.8,1.8);e.boxB(1.8,.6,1.8,10133931,9,0,0),e.rod([9,.6,0],[9,14.2,0],.46,.28,7109257,8),e.boxB(.4,.4,4.4,15223354,9,13.5,0);for(let t of[-1,1])e.cyl(.55,.55,.28,8,r,9,14.2,t*1.7,[To,0,0]),e.strut([6.2,6.4,t*1.7],[9,14.7,t*1.7],.1,2106414),e.strut([9,14.7,t*1.7],[11.6,15.5,t*1.7],.1,2106414),e.boxB(1,1,1,r,6.5,5.8,t*1.7);let i=e=>6.4+(e-6.2)*(14.7-6.4)/2.8;return Yo(e,7.1,i(7.1),1.7,15218223),Yo(e,8.1,i(8.1),-1.7,16761370),e.build(`gondola_station`,4,`static`)}function Ts(){let e=new Vo;e.push(0,0,0,0,0,0,.94);let t=7109257,n=e=>3.2-e/10*.8;for(let n of[-1,1])for(let r of[-1,1])e.strut([n*3.2,0,r*3.2],[n*2.4,10.1,r*2.4],.38,t),e.boxB(.9,.3,.9,10133931,n*3.2,0,r*3.2);for(let r of[3.4,6.7,9.7]){let i=n(r);e.strut([-i,r,i],[i,r,i],.22,t),e.strut([-i,r,-i],[i,r,-i],.22,t),e.strut([i,r,-i],[i,r,i],.22,t),e.strut([-i,r,-i],[-i,r,i],.22,t)}[[.2,3.4],[3.4,6.7]].forEach(([r,i])=>{let a=n(r),o=n(i);e.strut([-a,r,a],[o,i,o],.14,t),e.strut([a,r,-a],[-o,i,-o],.14,t),e.strut([a,r,a],[o,i,-o],.14,t),e.strut([-a,r,-a],[-o,i,o],.14,t)}),e.cylB(.25,.25,10.2,6,10134448),e.cylB(3.7,3.7,.3,8,4870750,0,9.9,0),e.cylB(3.2,3.2,4.2,8,4175536,0,10.2,0),e.cylB(3.3,3.3,.7,8,16777215,0,11.6,0),e.cylB(3.3,3.3,.25,8,15218223,0,12.4,0);let r=3.7;return e.coneB(r,2.2,8,14235198,0,14.4,0),e.coneB(r*.55*1.07,1.2500000000000002,8,Ho,0,15.39,0,null,!0),e.cylB(.06,.06,.8,5,4870750,0,16.5,0),e.ball(.22,16765503,0,17.3,0,null,0),e.build(`water_tower`,4,`static`,{ground:!0})}function Es(){let e=new Vo,t=zo(8094873,.45,9);return e.ball(3.6,t,0,3.8,0,[1,1.5,.9],1,.26,11),e.ball(2.8,t,3.8,2.2,1.2,[1,1.2,1],1,.26,12),e.ball(2.5,t,-3.5,2,1.6,[1,1.1,1],1,.26,13),e.ball(1.9,t,1,1.3,3.4,[1,.9,1],1,.24,14),e.ball(1.6,t,-1.5,1.1,-3.3,[1,1,1],1,.24,15),e.build(`rock_big`,4,`rock`,{ground:!0})}function Ds(){let e=new Vo,t=7.2,n=11069121,r=16777215;qo(e,t,6,.4),e.boxB(t,4.2,6,n,0,.2,0),Go(e,Ko(t,2.6),6,{y:4.4,roofCol:14248266,wallCol:n,ovh:.45,oz:.4}),e.boxB(2.2,.35,.7,12107980,0,0,3.35),e.fbox(`+z`,1.7,2.5,.12,r,0,1.6,3.02),e.fbox(`+z`,1.3,2.3,.12,12738618,0,1.5,3.06),e.fq(`+z`,.5,.6,10475775,0,1.9,3.13),e.fq(`+z`,.12,.12,16765503,.42,1.3,3.13);for(let t of[-1,1]){let n=t*2.3;e.win(`+z`,n,2.9,3,1.3,1.4,{sill:!0}),e.fbox(`+z`,.4,1.6,.1,6989528,n-1,2.9,3.05),e.fbox(`+z`,.4,1.6,.1,6989528,n+1,2.9,3.05)}e.fdisc(`+z`,.68,8,r,0,5.4,3.03),e.fdisc(`+z`,.52,8,8176878,0,5.4,3.06);for(let n of[`+x`,`-x`])e.win(n,0,2.9,t/2,1.3,1.4);for(let t of[-2.3,2.3])e.win(`-z`,t,2.9,3,1.3,1.4);return e.boxB(.95,3.2,.95,11818826,2.1,4.4+.4,-1),e.boxB(1.2,.25,1.2,Ho,2.1,8,-1),e.build(`house`,3,`building`)}function Os(){let e=new Vo,t=2.8,n=.2,r=16761249,i=16777215,a=5/2;qo(e,5,5,.4),e.boxB(5,8.399999999999999,5,r,0,n,0);for(let r=1;r<3;r++)e.boxB(5.12,.16,5.12,i,0,n+r*t-.08,0);Go(e,Ko(5,2.1),5,{y:8.599999999999998,roofCol:3906222,wallCol:r,ovh:.4,oz:.35}),e.boxB(1.9,.35,.7,12107980,-1,0,2.85),e.fbox(`+z`,1.5,2.4,.12,i,-1,.35+1.2,2.52),e.fbox(`+z`,1.15,2.2,.12,8081320,-1,.35+1.1,2.56),e.win(`+z`,1.15,1.7,a,1.2,1.3,{sill:!0});for(let r=1;r<3;r++){let i=n+r*t+1.5;for(let t of[-1.15,1.15])e.win(`+z`,t,i,a,1.1,1.4,{sill:r===1})}e.boxB(3.4,.16,.95,i,0,3.05,2.95),e.boxB(3.4,.75,.08,3906222,0,3.21,3.38),e.fdisc(`+z`,.55,8,i,0,9.549999999999997,2.53),e.fdisc(`+z`,.42,8,8176878,0,9.549999999999997,2.56);for(let r of[`+x`,`-x`])for(let i=0;i<3;i++)e.win(r,0,n+i*t+1.6,5/2,1.1,1.4);for(let r=0;r<3;r++)for(let i of[-1.15,1.15])e.win(`-z`,i,n+r*t+1.6,a,1.1,1.4);return e.boxB(.8,2.2,.8,11818826,-1.3,8.999999999999998,-.8),e.boxB(1,.22,1,Ho,-1.3,11.199999999999998,-.8),e.build(`house_tall`,3,`building`)}function ks(){let e=new Vo,t=7.4,n=13218544,r=16777215,i=[16735370,16777215];qo(e,t,6,.4),e.boxB(t,4.4,6,n,0,.2,0),e.boxB(7.6000000000000005,1.9,.6,n,0,4.300000000000001,3.05),e.boxB(7.9,.25,.9,Ho,0,6.200000000000001,3.05),e.fq(`+z`,6.6,1.2,2765656,0,5.250000000000001,3.38);for(let t=0;t<3;t++)e.fdisc(`+z`,.36,8,16763187,-1.8+t*1.8,5.250000000000001,3.41);Go(e,Ko(6,1.9),t,{y:4.6000000000000005,ry:To,roofCol:8015418,wallCol:n,ovh:.15,oz:.2,ts:.3,snowInset:.2});for(let t=0;t<7;t++){let n=-3.17+t*1.057;e.box(1.057,.08,1.7,i[t%2],n,3.88,3.85,[.33,0,0]),e.quad(1.057,.32,i[t%2],n,3.5,4.62)}e.fq(`+z`,4.4,2.3,r,-1.3,2.1,3.03),e.fq(`+z`,4,1.9,11461631,-1.3,2.1,3.06);for(let t of[-2.3,-1.3,-.3])e.fq(`+z`,.08,1.9,r,t,2.1,3.09);e.fbox(`+z`,1.5,2.6,.12,r,2.55,1.65,3.02),e.fbox(`+z`,1.2,2.4,.12,3127206,2.55,.35+1.2,3.06),e.fq(`+z`,.6,.8,11461631,2.55,1.9,3.13),e.boxB(1.9,.35,.7,12107980,2.55,0,3.35);for(let n of[`+x`,`-x`])for(let r of[-1.4,1.4])e.win(n,r,2.7,t/2,1.2,1.4);for(let t of[-2.3,0,2.3])e.win(`-z`,t,2.7,3,1.2,1.4);return e.boxB(.8,2,.8,11818826,-2.4,4.9,-1),e.boxB(1,.22,1,Ho,-2.4,6.9,-1),e.build(`shop`,3,`building`)}function As(){let e=new Vo,t=2.9,n=.5,r=5*t,i=14725962;e.boxB(12.4,n,8.4,10133931),e.boxB(12,r,8,16769162,0,n,0);for(let t of[-1,1])for(let a of[-1,1])e.boxB(.6,r,.6,i,t*5.73,n,a*3.73);e.boxB(12.2,.3,8.2,i,0,6.3-.15,0),e.boxB(12.5,.55,8.5,16052712,0,15,0),e.boxB(11.8,.4,7.8,Ho,0,15.3,0),e.boxB(3.2,2,3,i,-3.2,15.5,-1),e.boxB(3.4,.3,3.2,Ho,-3.2,17.5,-1),e.cylB(.7,.7,1.4,6,7109257,3,15.5,1),e.boxB(1.8,.2,1.8,Ho,3,16.9,1),e.boxB(2.8,.3,1,12107980,0,0,4.5),e.fbox(`+z`,2.4,2.7,.14,16777215,0,1.85,4.03),e.fbox(`+z`,1,2.5,.12,3112417,-.55,1.75,4.08),e.fbox(`+z`,1,2.5,.12,3112417,.55,1.75,4.08),e.boxB(3.4,.2,1.4,14235198,0,3.5,4.7),e.boxB(3.5,.14,1.5,Ho,0,3.7,4.7);for(let t of[-3.9,3.9])e.win(`+z`,t,2,4,1.4,1.5);for(let r=1;r<5;r++){let i=n+r*t+1.5;for(let t of[-4.2,-1.4,1.4,4.2])e.win(`+z`,t,i,4,1.3,1.5,{glass:(r+(t>0))%3==0?16771496:8176878})}for(let r of[`+x`,`-x`])for(let i=0;i<5;i++)for(let a of[-1.8,1.8])e.win(r,a,n+i*t+1.5,6,1.3,1.5);for(let r=0;r<5;r++)for(let i of[-4.2,-1.4,1.4,4.2])e.win(`-z`,i,n+r*t+1.5,4,1.3,1.5);for(let r of[2,4])for(let a of[-1,1]){let o=n+r*t;e.boxB(2.2,.16,1,i,a*2.8,o,4.45),e.boxB(2.2,.7,.08,16777215,a*2.8,o+.16,4.9)}return qo(e,12,8,.35),e.build(`apartment`,4,`building`)}function js(){let e=new Vo,t=15721414,n=16182483,r=10133931,i=3120798;e.boxB(7.2,1,7.2,r),e.boxB(6.2,6,6.2,t,0,1,0),e.boxB(6.5,.4,6.5,r,0,6.8,0),e.boxB(5,8.5,5,n,0,7,0),e.boxB(5.8,5,5.8,t,0,15.5,0),e.boxB(6.4,.5,6.4,r,0,20.5,0),e.fbox(`+z`,2,3.2,.14,16777215,0,2.6,3.15),e.fbox(`+z`,1.6,3,.14,7028522,0,2.5,3.2),e.boxB(2.8,.3,1,12107980,0,0,3.5);for(let t of[`+z`,`-z`,`+x`,`-x`]){for(let n of[10,13.5])e.fq(t,.9,1.8,16777215,0,n,2.53),e.fq(t,.6,1.5,2765656,0,n,2.56);Jo(e,t,0,18,2.9,2)}for(let t of[`+x`,`-x`])for(let n of[-1.4,1.4])e.win(t,n,3.6,3.1,1,1.6);for(let t of[-1.4,1.4])e.win(`-z`,t,3.6,3.1,1,1.6);e.win(`+z`,-2,3.6,3.1,.8,1.6),e.win(`+z`,2,3.6,3.1,.8,1.6);let a=3.5*Math.SQRT2*1;e.coneB(a,4.2,4,i,0,21,0,[0,wo/4,0]),e.coneB(a*.6*1.05,2.56,4,Ho,0,22.68,0,[0,wo/4,0],!0);for(let t of[-1,1])for(let r of[-1,1])e.boxB(.5,.9,.5,n,t*2.9,21,r*2.9),e.coneB(.5*Math.SQRT2*.6,.9,4,i,t*2.9,21.9,r*2.9,[0,wo/4,0]);return e.cylB(.1,.1,1.2,5,16765503,0,25,0),e.ball(.3,16765503,0,26.2,0,null,0),qo(e,7.2,7.2,.35),e.build(`clocktower`,4,`building`)}function Ms(){let e=new Vo,t=4.4,n=.2,r=14236206,i=11545120,a=16777215;qo(e,9,11,.4),e.boxB(9,t,11,r,0,n,0),Go(e,[[9/2,0],[3,2.2],[0,3.6]],11,{y:4.6000000000000005,roofCol:6120824,wallCol:r,ovh:.45,oz:.5,t:.2,ts:.3,snowInset:.4});for(let r of[-1,1])for(let i of[-1,1])e.boxB(.3,t,.3,a,r*(9/2-.1),n,i*5.4);e.fq(`+z`,3.9,3.9,a,0,2.35,5.53);for(let t of[-1,1]){e.fq(`+z`,1.8,3.7,i,t*.93,2.25,5.56);let n=Math.atan2(1.8,3.7),r=Math.hypot(1.8,3.7)*.97;e.fq(`+z`,.16,r,a,t*.93,2.25,5.59,n),e.fq(`+z`,.16,r,a,t*.93,2.25,5.59,-n)}e.fq(`+z`,1.7,1.5,a,0,5.9,5.53),e.fq(`+z`,1.3,1.1,3813162,0,5.9,5.56),e.fq(`+z`,.1,1.1,a,0,5.9,5.59),e.fq(`-z`,1.7,1.5,a,0,5.9,5.53),e.fq(`-z`,1.3,1.1,3813162,0,5.9,5.56),e.fq(`-z`,2.2,2.4,a,0,1.6,5.53),e.fq(`-z`,1.9,2.1,i,0,.4+1.05,5.56);for(let t of[`+x`,`-x`])for(let n of[-3,0,3])e.fq(t,1.5,1.3,a,n,2.8,4.53),e.fq(t,1.1,.9,3813162,n,2.8,4.56);return e.build(`barn`,3,`building`)}function Ns(){let e=new Vo,t=[6269144,4887497,7780832],n=.4;return e.boxB(8,.4,8,10133931),[[6,14],[5,12],[3.8,9],[2.6,6]].forEach(([r,i],a)=>{e.boxB(r,i,r,t[a%3],0,n,0);for(let t=1;t<i/2.2;t++)e.boxB(r+.12,.25,r+.12,14674162,0,n+t*2.2,0);e.boxB(r+.3,.4,r+.3,Ho,0,n+i,0),n+=i+.4}),e.cylB(.12,.2,9,5,14235198,0,n,0),e.build(`skyscraper`,4,`building`,{ground:!0})}function Ps(){let e=new Vo;e.cylB(15,16,5,14,13225688,0,0,0),e.cylB(14.6,14.6,.1,14,Ho,0,5,0),e.cylB(11,11,.2,14,4173402,0,4.9,0),e.cylB(5,5,.25,12,16054271,0,5,0),e.cylB(3.5,3.5,.3,12,4173402,0,5,0);for(let t=0;t<6;t++){let n=t/6*Math.PI*2;e.rod([Math.cos(n)*15,4,Math.sin(n)*15],[Math.cos(n)*15,17,Math.sin(n)*15],.4,.3,7109257,5),e.boxB(2.2,1.1,.6,16774056,Math.cos(n)*15,17,Math.sin(n)*15,[0,-n,0])}return e.build(`stadium`,4,`building`,{ground:!0})}function Fs(){let e=new Vo,t=12169893,n=12597547;e.boxB(16,5,16,t,0,0,0),e.boxB(16.4,.5,16.4,Ho,0,5,0),e.boxB(7,11,7,13090995,0,5,0),e.coneB(5.4,6,4,n,0,16,0,[0,Math.PI/4,0]);for(let r of[-1,1])for(let i of[-1,1])e.cylB(2.1,2.3,11,8,t,r*8,0,i*8),e.coneB(2.9,4,8,n,r*8,11,i*8);return e.boxB(3,3.6,.5,3813162,0,0,8.1),e.boxB(.12,3,.12,3355443,0,22,0),e.boxB(1.6,1,.08,14725962,.8,24.2,0),e.build(`castle`,4,`building`,{ground:!0})}function Is(){let e=new Vo;e.tboxB(8,3.4,22,3104655,0,.6,0,1,1),e.boxB(8.3,.4,22.3,14235198,0,.3,0),e.boxB(8.2,.4,22.2,16054271,0,4,0),e.boxB(6,3,8,16054271,0,4.4,-2),e.boxB(5,2.2,5,15330803,0,7.4,-2);for(let t of[-1,-4])e.cylB(1,1.2,3.6,8,14725962,0,9.4,t);return e.cone(3.4,6,4,3104655,0,3.4,13,[To,0,0]),e.build(`ship`,4,`building`,{ground:!0})}function Ls(){let e=new Vo,t=16054271;e.cyl(1.5,1.5,17,8,t,0,3.4,0,[To,0,0]),e.cone(1.5,3.4,8,14235198,0,3.4,10.2,[To,0,0]),e.cone(1.5,4,8,t,0,3.4,-10.5,[-To,0,0]),e.boxB(20,.35,4,14674162,0,3.2,1),e.boxB(7,.3,2.2,14674162,0,3.8,-8.5),e.boxB(.35,4.5,3,14235198,0,4.2,-8.5);for(let t of[-1,1])e.cylB(.7,.7,2.6,8,7109257,t*5.5,1.7,2,[To,0,0]),e.cylB(.35,.35,1.7,5,3357254,t*2.2,0,3);return e.boxB(1,1.5,1,7109257,0,0,-3),e.build(`airplane`,4,`building`,{ground:!0})}function Rs(){let e=new Vo;e.cylB(.55,1,22,8,16054271,0,0,0),e.boxB(1.8,1.8,4,14674162,0,22,0),e.ball(.9,14235198,0,23,2.2,null,0);for(let t=0;t<3;t++){let n=t/3*Math.PI*2+.4;e.rod([0,23,2.4],[Math.sin(n)*11,23+Math.cos(n)*11,2.4],.4,.12,16054271,4)}return e.build(`wind_turbine`,4,`building`,{ground:!0})}function zs(){let e=new Vo,t=3.4;for(let n of[-1,1])for(let r of[-1,1])e.strut([n*t,0,r*t],[n*.3,38,r*.3],.35,14235198);for(let n=1;n<6;n++){let r=38/6*n,i=t+r/38*-3.1,a=n%2?16054271:14235198;e.strut([-i,r,i],[i,r,i],.2,a),e.strut([-i,r,-i],[i,r,-i],.2,a),e.strut([i,r,-i],[i,r,i],.2,14674162),e.strut([-i,r,-i],[-i,r,i],.2,14674162)}return e.cylB(1.6,1.6,1.4,8,14674162,0,26,0),e.cylB(.1,.25,8,5,14235198,0,38,0),e.build(`radio_tower`,4,`building`,{ground:!0})}function Bs(){let e=new Vo,t=[16731486,16762938,4054148,4171775];for(let n=0;n<14;n++){let r=n/14*Math.PI*2,i=(n+1)/14*Math.PI*2;e.rod([Math.cos(r)*10,12+Math.sin(r)*10,0],[Math.cos(i)*10,12+Math.sin(i)*10,0],.25,.25,16054271,5),e.rod([0,12,0],[Math.cos(r)*10,12+Math.sin(r)*10,0],.15,.15,14674162,4),e.boxB(1.6,1.6,1.6,t[n%4],Math.cos(r)*10,12+Math.sin(r)*10-1.7,0)}for(let t of[-4,4])for(let n of[-1.5,1.5])e.strut([t,0,n],[0,12,0],.5,7109257);return e.build(`ferris_wheel`,4,`building`,{ground:!0})}function Vs(){let e=new Vo;e.cylB(7,8,1.2,10,7109257,0,0,0),e.cylB(1.7,1.9,22,10,16054271,0,1.2,0),e.cylB(1.72,1.72,2,10,14235198,0,9,0),e.coneB(1.7,6,10,14235198,0,23.2,0);for(let t=0;t<4;t++){let n=t/4*Math.PI*2;e.boxB(.4,5,1.8,14235198,Math.cos(n)*2.2,1.2,Math.sin(n)*2.2,[0,-n,0])}return e.boxB(1.4,24,1.4,7109257,5.5,1.2,0),e.boxB(3.6,.5,.5,7109257,3.6,20,0),e.build(`rocket_pad`,4,`building`,{ground:!0})}function Hs(){let e=new Vo;e.tboxB(14,6,46,2047850,0,0,0,1.12,1),e.boxB(15.8,.6,46.6,14235198,0,1,0),e.cone(7.4,12,4,2047850,0,4.2,28,[To,Math.PI/4,0]),e.boxB(15.6,.5,46,16054271,0,6,0),[[13,4,34,0],[11.4,3.4,28,-1.5],[9.6,3,20,-3],[7,2.6,11,-4]].forEach(([t,n,r,i],a)=>{let o=6.5+a*3.6;e.boxB(t,n-.4,r,16054271,0,o,i),e.boxB(t+.2,.7,r+.2,4887497,0,o+1.1,i)});for(let t of[-6,-13])e.cylB(2.1,2.5,7,10,14725962,0,20.5,t),e.cylB(2.2,2.2,1.4,10,1778224,0,27.5,t);for(let t of[-1,1])for(let n=0;n<6;n++)e.boxB(1.4,1.1,2.2,16742959,t*7.4,8.4,-14+n*6);return e.build(`cruise_ship`,5,`building`,{ground:!0})}function Us(){let e=new Vo,t=(e,t)=>e.y>.55?Lo(t.x,t.y,t.z,4)>.5?16777215:15398655:Lo(t.x,t.y,t.z,5)>.5?10475250:8175846;return e.ball(16,t,0,14,0,[1.25,1.5,1],1,.22,21),e.ball(11,t,15,9,4,[1,1.4,1],1,.24,22),e.ball(9,t,-15,7,-3,[1.1,1.2,1],1,.24,23),e.cone(7,22,5,t,3,38,0,[.1,0,.08]),e.cylB(26,28,1.4,12,5941718,0,0,0),e.build(`iceberg`,5,`rock`,{ground:!0})}function Ws(){let e=new Vo;e.tboxB(70,26,10,13225688,0,0,0,1,.45,-1.5),e.boxB(72,2,6,14673388,0,26,-1.5);for(let t=-3;t<=3;t++)e.boxB(1.6,24,1.6,9081764,t*9.5,0,4.4);for(let t of[-12,0,12])e.tboxB(6,18,4,9425663,t,0,6.5,1,.3,-1.4);e.boxB(70,1.2,12,4887497,0,0,12);for(let t of[-1,1])e.boxB(6,8,6,12169893,t*33,28,-1.5),e.boxB(6.4,.6,6.4,Ho,t*33,36,-1.5);return e.build(`dam`,5,`building`,{ground:!0})}function Gs(){let e=new Vo,t=zo(8025488,.62,31),n=(n,r,i,a,o,s)=>{let c=new yt(n,r,7,3);Ro(c,.18,o),e.add(c,t,i,r/2,a,[0,s,0])};n(30,62,0,0,32,.2),n(20,40,24,8,33,1.1),n(17,32,-24,-6,34,2.3),n(12,22,8,26,35,.7);for(let t=0;t<5;t++){let n=t*1.3+.4;e.coneB(3.2,9,6,1805646,Math.cos(n)*33,0,Math.sin(n)*30)}return e.build(`mountain_peak`,5,`rock`,{ground:!0})}function Ks(){let e=new Vo,t=e=>e.y>.2?16777215:e.y>-.3?15134460:12899054;for(let n=0;n<7;n++){let r=n/7*Math.PI*2;e.blob(11+n%3*2,t,Math.cos(r)*20,9+n%2*3,Math.sin(r)*16,[1.2,.7,1.1],8,6)}e.blob(22,t,0,12,0,[1.3,.55,1.1],10,6);let n=15327988,r=6970061;e.boxB(18,7,14,n,0,22,0),e.boxB(8,15,8,n,0,29,0),e.coneB(6,10,4,r,0,44,0,[0,Math.PI/4,0]);for(let t of[-1,1])for(let i of[-1,1])e.cylB(2.2,2.4,14,8,n,t*9,22,i*7),e.coneB(3,6,8,r,t*9,36,i*7);return e.boxB(.2,6,.2,3355443,0,54,0),e.boxB(3,1.6,.1,16762938,1.5,58,0),e.build(`cloud_island`,5,`building`,{ground:!0})}function qs(){let e=new Vo;e.ball(30,(e,t)=>{let n=Lo(Math.round(t.x/9),Math.round(t.y/9),Math.round(t.z/9),41);return e.y>.86?16777215:n>.62?5223274:n>.55?15255418:4161494},0,34,0,null,2);let t=new S(38,52,28,1);return e.add(t,16766362,0,34,0,[-To+.35,0,.2]),e.add(new S(38,52,28,1),15775856,0,34,0,[To+.35,0,.2]),e.ball(5,13686498,40,62,-8,null,1,.15,42),e.cylB(12,16,4,10,7109257,0,0,0),e.build(`planet`,5,`building`,{ground:!0})}function Js(){let e=new Vo,t=10475250,n=3890042;for(let r of[-1,1])e.boxB(1.3,3,1.4,n,r*1.1,0,0),e.boxB(1.8,.5,2.2,t,r*1.1,0,.3),e.boxB(1.1,3.4,1.1,t,r*2.7,3.3,0),e.boxB(1.4,1.4,1.4,14235198,r*2.7,2.1,.4);return e.boxB(4.2,3.6,2.6,t,0,3,0),e.boxB(2.4,1.6,.2,16734778,0,4.2,1.35),e.boxB(2.2,1.8,2,14674162,0,6.6,0),e.boxB(.5,.5,.2,16726843,-.55,7.2,1.05),e.boxB(.5,.5,.2,16726843,.55,7.2,1.05),e.cylB(.1,.12,1.4,4,n,0,8.4,0),e.build(`robot`,3,`enemy`,{ground:!0})}function Ys(){let e=new Vo;return e.ball(1,15397887,0,1,0,null,1,.05,3),e.ball(.2,1778224,-.38,1.35,.9,null,0),e.ball(.2,1778224,.38,1.35,.9,null,0),e.boxB(.5,.1,.1,1778224,-.38,1.62,.92,[0,0,.45]),e.boxB(.5,.1,.1,1778224,.38,1.62,.92,[0,0,-.45]),e.cone(.14,.45,5,16747050,0,1.05,1,[To,0,0]),e.build(`rival_ball`,3,`ball`)}function Xs(e,t,n,r){let i=new Vo,a=1.2;i.boxB(a,a,a,t,0,0,0);for(let e of[-1,1])for(let t of[-1,1])i.boxB(.16,1.24,.16,n,e*(a/2-.06),-.02,t*(a/2-.06));for(let e of[0,1.06])i.boxB(1.24,.14,.12,n,0,e,a/2-.02),i.boxB(1.24,.14,.12,n,0,e,-.58),i.boxB(.12,.14,1.24,n,a/2-.02,e,0),i.boxB(.12,.14,1.24,n,-.58,e,0);for(let e of[-1,1])i.boxB(.1,1.5,.05,r,0,-.15,e*.62,[0,0,.78]),i.boxB(.1,1.5,.05,r,0,-.15,e*.62,[0,0,-.78]);return i.boxB(a*.9,.06,a*.9,r,0,a,0),i.build(e,1,`obstacle`)}function Zs(){return Xs(`crate`,13933144,9067051,11039290)}function Qs(){return Xs(`crate_gold`,16763176,14064144,16773280)}function $s(e,t,n){let r=new A(e),i=new A(t),a=new A;return(e,t)=>{let o=Lo(t.x,t.y,t.z,n),s=Math.min(1,Math.max(0,.5-e.y*.15+(o-.5)*1.1));return a.copy(r).lerp(i,s).clone()}}var ec=[Xo,Zo,Qo,$o,es,ts,ns,rs,is,as,os,ss,cs,us,ds,fs,ps,ms,hs,gs,_s,vs,ys,bs,xs,Ss,Cs,ws,Ts,Es,Ds,Os,ks,As,js,Ms,Ns,Ps,Fs,Is,Ls,Rs,zs,Bs,Vs,Hs,Us,Ws,Gs,Ks,qs,Js,Ys,Zs,Qs];function tc(){let e={};for(let t of ec){let n=t();e[n.name]=n}return e.golem={...e.boulder,name:`golem`},e}var nc=new pt,rc=new xe,ic=new j,ac=new j,oc=new j(0,1,0),sc=new xe,cc=new A;function z(e,t,n){return e<t?t:e>n?n:e}var lc=(e,t,n)=>e+(t-e)*n,uc=e=>(e=e<0?0:e>1?1:e,e*e*(3-2*e)),dc=128,fc=32,pc=dc/fc,mc=10,hc=[1,.88,.72,.56,.42,.3,.2,.12,.06,.02],gc=hc.length,_c=2*gc+mc+1,vc=100,yc=e=>Math.max(vc,e*1.7+50),bc=e=>z(5+3.2*e,9,320),xc=.55,Sc=700,Cc=200,wc=8,Tc=95,Ec=140,Dc=85;function Oc(e,t){let n=(Math.imul(e.d*64|0,2654435761)^Math.imul(e.x*64|0,40503))>>>30;return t<170?n<2:n!==0}var kc=[[[.6,.25,.42],[.3,.42,.65],[.1,.65,.86]],[[.62,.17,.34],[.3,.34,.56],[.08,.56,.86]],[[.66,.11,.26],[.28,.26,.46],[.06,.46,.84]],[[.55,.12,.26],[.35,.26,.46],[.1,.46,.82]],[[.45,.14,.28],[.4,.28,.5],[.15,.5,.82]],[[.35,.2,.34],[.45,.34,.58],[.2,.58,.86]]],Ac=[1,1.3,1.75,2.3,3],jc=[3,4,4,5,6,6],Mc=.05,Nc=[[`stadium`,`skyscraper`,`radio_tower`,`ferris_wheel`,`castle`,`hotel`],[`skyscraper`,`stadium`,`cruise_ship`,`castle`,`ship`,`wind_turbine`,`airplane`],[`mountain_peak`,`skyscraper`,`iceberg`,`dam`,`cruise_ship`,`rocket_pad`],[`cloud_island`,`mountain_peak`,`dam`,`iceberg`,`planet`],[`planet`,`cloud_island`,`mountain_peak`,`dam`]],Pc={forest:[`pine_small`,`pine`,`pine_big`,`k_pine_small`,`k_pine_a`,`k_pine_b`,`k_pine_c`,`k_tree_small`,`k_tree_large`,`k_pine_a_big`,`k_pine_b_big`,`k_pine_c_big`,`deer`,`cabin`],rocks:[`boulder`,`rock_big`,`k_rock_small`,`k_rock_a`,`k_rock_b`,`k_rock_c`,`k_rock_d`,`k_rock_snow`,`mountain_peak`],city:[`shop`,`house_tall`,`apartment`,`hotel`,`clocktower`,`k_sedan`,`k_taxi`,`k_van`,`bus`,`k_truck`,`kiosk`,`skyscraper`,`radio_tower`,`stadium`],ice:[`k_rock_snow`,`snowman`,`k_snowman`,`iceberg`,`boulder`,`gondola_station`],gold:[`gift`,`k_present_a`,`k_present_b`,`kiosk`,`hotel`,`castle`],army:[`robot`,`snowman`,`yeti`,`castle`,`radio_tower`,`rocket_pad`]},Fc=e=>new h({vertexColors:!0,flatShading:!0,...e}),Ic=Yt(Fc()),Lc=Yt(Fc(),{snow:!0}),Rc=Yt(Fc({side:2}),{snow:!0}),zc=Yt(Fc({polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),{snow:!0}),Bc=new h({color:16777215}),Vc=[],Hc=e=>{var t;return Vc[t=+e]||(Vc[t]=an({glow:e?1:.35,floor:.35}))},Uc=new Set([Ic,Lc,Rc,zc,Bc]),Wc=[0,.45,1.05,3.55,4.3,6.9,7.8,10.6,12.5],Gc=[0,.05,.7,.75,1.75,1.82,3.1,3.2,5];function Kc(e,t){let n=e/t,r=Wc.length-1;if(n>=Wc[r])return(Gc[r]+(n-Wc[r])*.8)*t;let i=1;for(;n>Wc[i];)i++;return(Gc[i-1]+(Gc[i]-Gc[i-1])*(n-Wc[i-1])/(Wc[i]-Wc[i-1]))*t}var qc=new Set([`lift_pylon`,`water_tower`,`gondola_station`,`hotel`,`clocktower`,`apartment`]),Jc=class{constructor(e,t,{seed:n=1,level:r=null}={}){this.lvl=r||null,this.endless=!r,this.scene=e,this.lib=t,this.seed=n>>>0||1,this.rng=Nt(this.seed),this.rngD=Nt(this.seed^1540483477),this.time=0,this.ballD=0,this.ballR=F.startR,this.ballX=0,this.ahead=F.viewAhead,this.behind=F.viewBehind,this.group=new ye,e.add(this.group),this.mat=Ic,this.snowMat=Lc,this.statics=[],this.decor=[],this.movers=[],this.enemies=[],this.pulls=[],this.pullPool=[],this.falls=[],this.rubbleMesh=null,this.rubbleI=0,this.ramps=[],this.patches=[],this.heats=[],this.nextHeatD=170,this.gates=[],this.arches=[],this.events=[],this.zones=[],this.forks=[],this.specialQueue=[],this.secrets=[],this.boxItems=[],this.trans=[],this.hw0=F.tierWidth[0]/2,this.curTier=0,this.maxPropR=1,this.meshes={},this.meshList=[],this.recent=[],this.obsRecent=[],this.credit=0,this.spent=0,this.genD=4,this.decorD=-70,this.nextFeatureD=230,this.nextEventD=F.firstEvent,this.nextGateD=F.firstGate,this.nextEnemyD=F.firstEnemy,this.nextBossD=F.firstBoss,this.nextRivalD=F.firstRival,this.eventNo=0,this.lastEventKind=``,this.cullT=0,this.dOff=0,this.nextBandD=qt,this.labels=[],this.onArrive=null,this.lastGen={gr:F.startR,T:0},this.tintR=0,this.tintEat=F.eatRatio,this.pt0=this.pt1=this.pt2=1,this.finalGate=null,this.bossProp=null,this.cratesLeft=0,this.townVol=0,r&&this.initLevel(r),this.buildCatalog(),this.buildShared(),this.initTerrain(),this.lvl?this.levelOpening():this.breadcrumbs(),this.openingCarpet();for(let e=0;e<40&&this.genD<150;e++)this.genSegment();this.stream(0,300,40,!0),this.render(0)}initLevel(e){if(this.endD=e.length,this.planEnd=e.length+60,this.hw0=e.hw0,this.trans=e.widths.map(e=>({d0:e.d0,d1:e.d1,from:e.from,to:e.to,tier:e.tier,scale:e.scale})),this.ballR=e.r0,this.terr=e.terrain&&e.terrain.length>0,this.lastGen.gr=e.r0,e.town){let t=e.town.Ut,n=Math.max(60,4*t);this.tz={U:t,a:e.town.d0-n,b:n,d0:e.town.d0},this.townIt=e.items.find(e=>e.kind===`townrun`)}this.items=e.items.filter(e=>!e.overlay);for(let t of e.items)t.overlay&&this.specialQueue.push({...t});this.qi=0,this.genDone=!1,this.nextEventD=this.nextFeatureD=this.nextGateD=this.nextEnemyD=this.nextBossD=this.nextRivalD=1/0;let t=e.tierStart;for(let e of this.trans)e.tier>t&&(t=e.tier,this.addArch(e.d1,e.to,Math.min(4,e.tier)))}expectAt(e){return this.lvl?Ht(this.lvl,e):Ct(e+this.dOff)}setEndlessStart(e){if(this.lvl||!(e>F.startR))return;let t=0,n=4e4;for(let r=0;r<40;r++){let r=(t+n)/2;Ct(r)<e?t=r:n=r}this.dOff=Math.round(t),this.nextBandD=qt*Math.ceil((this.dOff+1)/qt)-this.dOff}foodMulAt(e,t){if(!this.lvl)return 1;let n=F.lvl,r=n.feed*(this.lvl.feedMul||1)*3*zt(this.lvl,e)/Math.max(1e-4,At(t))*(this.lvl.n>=6?.8:1),i=this.lvl.n<=5?n.feedMaxEarly:n.feedMax;return r<n.feedMin?n.feedMin:r>i?i:r}halfWidth(e){let t=this.trans,n=this.hw0;for(let r=0;r<t.length;r++){let i=t[r];if(e<=i.d0)break;if(e>=i.d1)n=i.to;else{n=lc(i.from,i.to,uc((e-i.d0)/(i.d1-i.d0)));break}}return n}scaleAtD(e){let t=1;for(let n=0;n<this.trans.length&&e>this.trans[n].d0;n++)t=this.trans[n].scale||Ac[Math.min(this.trans[n].tier,4)];return t}tierAtD(e){let t=0;for(let n=0;n<this.trans.length&&e>this.trans[n].d0;n++)t=this.trans[n].tier;return t}baseY(e){return-F.grade*e+4*Math.sin(e*.011)+2.2*Math.sin(e*.0037+1.3)+(this.terr?Ft(this.lvl,e):0)}groundY(e,t){let n=this.baseY(t),r=this.halfWidth(t),i=Math.abs(e)-r,a=this.tz?this.townW(t):0;if(i>0){let r=a<1?i*i*.014+i*.22+i*.1*Math.sin(t*.05+e*.13):0;n+=a>0?lc(r,Kc(i,this.tz.U),a):r}return a<1&&(n+=(1-a)*.2*Math.sin(e*.45+t*.09)*Math.sin(t*.13-e*.2)),n}townW(e){let t=this.tz;return e<=t.a?0:e>=t.d0?1:uc((e-t.a)/t.b)}ridgeX(e){let t=this.halfWidth(e),n=this.tz?this.townW(e):0;return n>0?lc(Math.max(100,t),this.townEdge(t),n):t}townEdge(e){return Math.max(vc,e+18*this.tz.U)}rampAt(e,t){for(let n=0;n<this.ramps.length;n++){let r=this.ramps[n],i=t-r.d;if(!(i<0||i>r.len||Math.abs(e-r.x)>r.w/2))return r.h*(i/r.len)**1.4}return 0}footY(e){let t=Math.min(e.r*.7,6);return Math.min(this.groundY(e.x,e.d),this.groundY(e.x,e.d+t),this.groundY(e.x,e.d-t),this.groundY(e.x+t,e.d),this.groundY(e.x-t,e.d))}_forkSign(e,t,n){if(!e)return;let r=this.makeLabel(t,n);r&&(e.tag=r,r.scale.set(12,3.6,1),r.position.set(e.x,e.y+e.h+3.4,-e.d),this.group.add(r),this.labels.push(e))}placeFork(e,t,n,r){let i=this.rng,a=this.lvl,o=e.start,s=e.start+e.len,c=this.halfWidth(o+e.len*.5),l=e.side||1,u=-l,d=l*c*.3;this.forks=this.forks||[],this.forks.push({d0:o,d1:s,risk:l});let f=z(t*1.4,1,c*.15),p=this.pick(this.obst,f,.6,1.7);if(p){let e=z(f/p.r,.3,22);for(let t=o+6;t<=s-6;t+=f*1.4){let n=Math.min(1,(t-o)/14,(s-t)/14),r=this.place(p.type,d,t,c,{s:e*i.range(.95,1.08)*(.55+.45*n),pad:.1});r&&(r.obstacle=!0)}}let m=this.pick(this.decorPool,3.4,.6,1.7);if(m){let e=z(3.4/m.r,.3,8);this._forkSign(this.add(m.type,u*c*.55,o+4,{s:e,decor:!0}),`GÜVENLİ`,`#2fd36b`),this._forkSign(this.add(m.type,l*c*.7,o+4,{s:e,decor:!0}),`KISA YOL ⚡ RİSKLİ`,`#ff7a1a`)}for(let n=0;n<24;n++)this.food1(i.range(.22,.5),t,u*c*i.range(.3,.8),o+14+n*((e.len-28)/24),c,{spacing:.1});let h=Ht(a,o+40),g=It(h),_=Math.max(1,c-g-1.5);for(let e=0;e<4;e++){let n=t*i.range(1.4,2),r=this.pick(this.obst,n,.6,1.7);if(!r)break;let a=this.place(r.type,l*c*(e%2?.8:.62),o+26+e*20,c,{s:z(n/r.r,.3,22),pad:.8});a&&(a.obstacle=!0)}this.specialQueue.push({kind:`strip`,at:o+14,xf:l*.68}),this.specialQueue.push({kind:`strip`,at:o+74,xf:l*.68});for(let e=0;e<8;e++)this.food1(i.range(.6,.8),t,l*c*i.range(.6,.82),o+20+e*12,c,{spacing:.1});let v=e=>z(l*c*e,-_,_);return this.crateAt(v(.7),o+30,g*1.15,`gold`,h),this.crateAt(v(.78),o+48,g*1.15,`gold`,h),this.crateAt(v(.64),o+66,g,`plain`,h),this.crateAt(v(.76),o+84,g*1.15,`gold`,h),this.crateAt(v(.66),o+100,g*1.15,`gold`,h),this.crateAt(v(.72),o+112,g,`plain`,h),this.zones.push({d0:o-4,d1:s+6,kind:`crates`}),e.len}inHeat(e,t){for(let n=0;n<this.heats.length;n++){let r=this.heats[n],i=(e-r.x)/r.rx,a=(t-r.d)/r.rd;if(i*i+a*a<1)return r}return null}inPatch(e,t){for(let n=0;n<this.patches.length;n++){let r=this.patches[n],i=(e-r.x)/r.rx,a=(t-r.d)/r.rd;if(i*i+a*a<1)return!0}return!1}buildCatalog(){let e=this.lib,t=new Set([`static`,`walker`,`skier`,`car`,`building`,`rock`,`tree`]),n=[],r=[],i=[],a=[],o=[],s=[],c=[];for(let s in e){if(s===`chunk`||s===`golem`)continue;let l=e[s];if(!l||!l.geometry||l.town||!(l.radius>.2))continue;let u=l.kind;if(!t.has(u))continue;let d={type:s,r:l.radius,h:l.height,kind:u,w:1},f=u===`rock`||u===`tree`;r.push({...d,w:f?.35:u===`building`||qc.has(s)?2.2:1}),(f||qc.has(s)||u===`building`)&&i.push({...d,w:u===`rock`?1.2:u===`building`?1.6:1}),u===`building`&&!qc.has(s)&&n.push(d),!f&&d.r>.3&&a.push(d),(u===`walker`||u===`skier`)&&o.push(d),f&&c.push({...d,w:u===`tree`?3:1})}let l=(e,t)=>e.r-t.r;r.sort(l),i.sort(l),a.sort(l),o.sort(l),c.sort(l),s.sort(l),n.sort(l),this.landmarks=[`snowman`,`fence`,`kiosk`,`boulder`,`bench`,`sled`].filter(t=>e[t]&&e[t].geometry).map(t=>({type:t,r:e[t].radius})),this.houses=n,this.food=r,this.obst=i,this.town=a,this.walkers=o,this.decorPool=c,this.themed=Nc.map(e=>({names:e,list:i.filter(t=>e.includes(t.type)).map(t=>({...t,w:t.type===e[0]?2:1}))}));let u=t=>({type:t,r:e[t].radius,h:e[t].height,kind:e[t].kind,w:1});this.looks={};for(let t in Pc)this.looks[t]=Pc[t].filter(t=>e[t]&&e[t].geometry).map(u).sort(l);this.snackNames=[`pebble`,`gift`,`traffic_cone`,`penguin`,`bush_small`,`rabbit`].filter(t=>e[t]),this.snackNames.length||(this.snackNames=r.slice(0,4).map(e=>e.type))}pick(e,t,n=.6,r=1.6){let i=e.length;if(!i)return null;let a=0,o=i,s=t/r;for(;a<o;){let t=a+o>>1;e[t].r<s?a=t+1:o=t}let c=a;a=c,o=i;let l=t/n;for(;a<o;){let t=a+o>>1;e[t].r<=l?a=t+1:o=t}let u=a;if(u<=c){let n=z(c,0,i-1);return n>0&&Math.abs(e[n-1].r-t)<Math.abs(e[n].r-t)&&n--,e[n]}let d=0;for(let t=c;t<u;t++)d+=e[t].w;let f=this.rng.next()*d;for(let t=c;t<u;t++)if(f-=e[t].w,f<=0)return e[t];return e[u-1]}rollQ(e){let t=kc[Math.min(e,kc.length-1)],n=this.rng.next();for(let e=0;e<t.length;e++)if(n-=t[e][0],n<=0||e===t.length-1)return this.rng.range(t[e][1],t[e][2]);return .3}colorOf(e){let t=this.lib[e];return t?(t._avg||(t._avg=dl(t.geometry)),t._avg):cc.setHex(13421772)}add(e,t,n,r={}){let i=this.lib[e];if(!i)return null;let a=z(r.s??.9+this.rng.next()*.25,r.sMin??.2,24),o={type:e,def:i,x:t,d:n,y:0,rot:r.rot??this.rng.range(0,Math.PI*2),s:a,r:i.radius*a,h:i.height*a*(r.sy||1),sy:r.sy||1,tier:i.tier,kind:i.kind,mass:(Tt[e]??Et(i.radius))*a*a*a,alive:!0,decor:!!r.decor,move:r.move??0,m:null,ox:t,od:n,vx:r.vx??0,vd:r.vd??0,phase:r.phase??Math.random()*6.28,tonK:r.tonK??1,id:0};return o.y=this.footY(o)-.05,o.move===0?(o.m=new Float32Array(16),ic.set(o.x,o.y,-o.d),rc.setFromAxisAngle(oc,o.rot),ac.set(o.s,o.s*o.sy,o.s),nc.compose(ic,rc,ac),nc.toArray(o.m),o.decor?ul(this.decor,o):(ul(this.statics,o),o.r>this.maxPropR&&(this.maxPropR=o.r))):(this.movers.push(o),o.r>this.maxPropR&&(this.maxPropR=o.r)),o}place(e,t,n,r,i={}){let a=this.lib[e];if(!a)return null;let o=z(i.s??1,.2,24),s=a.radius*o*.8,c=this.recent,l=i.pad??.4;for(let a=0;a<6;a++){let a=!0;for(let e=c.length-1;e>=0;e--){let r=c[e];if(!(Math.abs(r.d-n)>s+r.r+1)&&Math.hypot(r.x-t,r.d-n)<(s+r.r)*.95+l){a=!1;break}}if(a){let r=this.add(e,t,n,i);return r&&(c.push({x:t,d:n,r:s}),c.length>260&&c.splice(0,100)),r}t=z(t+this.rng.range(-1,1)*(s*2+1),-r,r),n+=this.rng.range(-.5,1)*(s+.6)}return null}offCenter(e,t,n,r){if(t<120)return e;let i=Math.min(r*.6,(n*1.35*F.suctionK+F.suctionC)*1.15);return Math.abs(e)>=i?e:(e===0?this.rng.sign():Math.sign(e))*(i+this.rng.next()**1.4*Math.max(0,r-i-1))}food1(e,t,n,r,i,a={}){n=this.offCenter(n,r,t,i),this.lvl&&this.lvl.n<=5&&!a.list&&(e=Math.min(.86,e*(this.lvl.n<=2?1.9:1.6)));let o=Math.max(.12,e*t),s=a.list||this.food,c=this.pick(s,o,a.sLo??.62,a.sHi??1.6);if(!c)return 0;let l=z(o/c.r*this.rng.range(.94,1.06),.22,22),u=Math.min(.5+o*.5,i*.3),d=this.place(c.type,z(n,-i+u,i-u),r,i,{s:l,tonK:a.tonK,rot:a.rot,pad:a.spacing});if(!d)return 0;let f=d.r**3;return this.spent+=f,f}genRad(){let e=this.lvl,t=e&&e.n>=6?z(Ht(e,this.genD)/Ht(e,this.ballD),1,1.35):1;return Math.max(F.startR,this.ballR*t)}breadcrumbs(){let e=this.rng,t=this.snackNames,n=(e,t)=>Math.min(1,F.startR*F.eatRatio*t/Math.max(.05,this.lib[e].radius));for(let r=0;r<9;r++){let i=t[r%t.length],a=Math.sin(r*.55)*1.6;this.add(i,a,6+r*2.8,{s:e.range(.85,1.05)*n(i,.9)})}for(let r=0;r<12;r++){let i=t[(r+2)%t.length];this.add(i,Math.cos(r*.7)*(3+r*.35),36+r*3.4,{s:e.range(.7,1)*n(i,.9)})}}levelOpening(){let e=this.rng,t=this.lvl,n=t.r0,r=z(n*.7,1,3);for(let t=0;t<9;t++){let i=(6+t*2.8)*r,a=this.halfWidth(i);this.food1(e.range(.3,.55),n,Math.sin(t*.55)*1.6*r,i,a,{spacing:.1})}for(let t=0;t<12;t++){let i=(36+t*3.4)*r,a=this.halfWidth(i);this.food1(e.range(.3,.55),n,Math.cos(t*.7)*(3+t*.35)*r,i,a,{spacing:.1})}if(t.n<=8)for(let e=0;e<6;e++){let t=e%2?1:-1,r=70+e*40;this.patLane(r,38,n,this.halfWidth(r+20),t,.4+e%3*.1)}}patLane(e,t,n,r,i,a){let o=this.rng,s=wt(n),c=z(this.rollQ(s)*.8,.14,.6),l=Math.max(1.9,c*n*2.1+.7),u=z(Math.floor(t/l),4,12),d=o.range(0,6.28),f=r*.12,p=0;for(let t=0;t<u;t++){let s=i*r*a+Math.sin(d+t*.55)*f;p+=this.food1(z(c*o.range(.9,1.1),.12,.7),n,s,e+t*l,r,{spacing:.1})}return p}placeLandmark(e,t,n){let r=this.rng,i=this.landmarks;if(!i||!i.length)return;let a=i[r.int(0,i.length-1)],o=r.range(.8,1.7),s=z(o*t/a.r,.3,14),c=a.r*s,l=r.sign()*r.range(n*.5,Math.max(n*.52,n-c*.8-.8)),u=this.place(a.type,l,e,n,{s,pad:.6});u&&o>1.05&&(u.obstacle=!0)}placeCluster(e,t,n,r){let i=this.rng,a=i.sign();for(let n=0;n<2;n++)this.placeLandmark(e+n*7+i.range(0,4),t,r);this.houses&&this.houses.length&&this.placeHouse(e+10,t,Math.max(1,n),r);let o=-a*r*i.range(.15,.4);for(let i=0;i<6;i++)this.food1(z(this.rollQ(n)*.85,.12,.6),t,z(o+Math.sin(i*1.2)*1.8,-r,r),e+2+i*3.2,r,{spacing:.1});this.placeObstacle(e+14,t,n,r)}placeHeat(e,t,n,r,i=0){let a=this.rng,o=this.lvl,s=Math.min(r*.36,4.2+t*1.3),c=12+t*1.6,l=z((i||a.sign())*r*a.range(.38,.55),-r+s+.5,r-s-.5),u=e+c+6,d={x:l,d:u,rx:s,rd:c,mesh:null,tex:a.range(0,6.28)};this.heats.push(d),this.zones.push({d0:u-c-8,d1:u+c+8,kind:`heat`}),this.buildHeatMesh(d);let f=Ht(o,u),p=It(f),m=o.n>=12?3:2;for(let e=0;e<m;e++){let t=(e+.5)/m;this.crateAt(z(l+(e%2?1:-1)*s*.45,-r+1.5,r-1.5),u-c*.6+t*c*1.2,p*1.1,`gold`,f)}for(let e=0;e<8;e++){let n=e/8*6.283+d.tex;this.food1(z(a.range(.55,.8),.3,.86),t,l+Math.cos(n)*s*.62,u+Math.sin(n)*c*.62,r,{spacing:.1})}return 2*c+12}buildHeatMesh(e){let t=new M(1,20),n=t.attributes.position;for(let t=0;t<n.count;t++){let r=n.getX(t)*e.rx,i=n.getY(t)*e.rd;n.setXYZ(t,e.x+r,this.groundY(e.x+r,e.d+i)+.18,-(e.d+i))}t.computeBoundingSphere();let r=new Ie({color:16742938,transparent:!0,opacity:.4,blending:2,depthWrite:!1,side:2,forceSinglePass:!0,fog:!1}),i=new xt(t,r);i.frustumCulled=!1,i.renderOrder=3;let a=new ye;a.add(i);let o=new Ie({color:16756832,transparent:!0,opacity:.16,blending:2,depthWrite:!1,side:2,forceSinglePass:!0,fog:!1}),s=[];for(let t=0;t<4;t++){let n=t/4*6.283+.6,r=t%2?.45:.2,i=new xt(new p(.9,1.5,5.5,10,1,!0),o),c=e.x+Math.cos(n)*e.rx*r*2,l=e.d+Math.sin(n)*e.rd*r*2;i.position.set(c,this.groundY(c,l)+2.6,-l),i.scale.set(e.rx*.28,1,e.rx*.28),i.frustumCulled=!1,i.renderOrder=4,i.userData.ph=t*1.7,a.add(i),s.push(i)}this.group.add(a),e.mesh=a,e.disc=i,e.cols=s,e.cm=o}animateHeat(e){let t=this.time;for(let n=0;n<this.heats.length;n++){let r=this.heats[n];if(!r.mesh)continue;let i=Math.abs(r.d-e)<260;if(r.mesh.visible=i,i){r.disc.material.opacity=.32+.14*Math.sin(t*4+r.tex),r.cm.opacity=.13+.06*Math.sin(t*3+r.tex);for(let e of r.cols){let n=e.userData.ph;e.scale.y=.85+.35*Math.sin(t*2.4+n),e.rotation.y=t*.6+n}}}}genLevelSegment(){let e=this.genRad(),t=wt(e);this.lastGen.gr=e,this.lastGen.T=t;let n=this.genD;if(n>=this.endD){this.genD=1/0,this.genDone=!0;return}let r=this.items[this.qi];if(r&&n>=r.start-.01){this.qi++;let i=this.placeLevelItem(r,n,e,t,this.halfWidth(n+10))||4,a=this.items[this.qi];this.genD=n+Math.max(4,a?Math.min(i,a.start-n):i);return}let i=r?r.start:this.endD;if(this.lvl.n>=6&&n>=this.nextHeatD&&n>160){let r=2*(12+e*1.6)+18;if(i-n>=r&&this.zoneFree(n-8,n+r,null)){let r=this.placeHeat(n,e,t,this.halfWidth(n+10));this.genD=n+r,this.nextHeatD=this.genD+this.rng.range(230,340);return}}let a=Math.max(4,Math.min(bc(e),i-n));n>36&&this.regular(n,a,e,t,this.halfWidth(n+10),0),n>90&&n>=(this.nextClusterD||0)&&i-n>30&&this.zoneFree(n-4,n+30,null)&&(this.nextClusterD=n+this.rng.range(130,170),this.placeCluster(n+6,e,t,this.halfWidth(n+16))),this.genD=n+a;let o=this.recent;if(o.length&&o[0].d<n-60){let e=0;for(;e<o.length&&o[e].d<n-60;)e++;o.splice(0,e)}let s=this.obsRecent;if(s.length&&s[0].d<n-60){let e=0;for(;e<s.length&&s[e].d<n-60;)e++;s.splice(0,e)}}placeLevelItem(e,t,n,r,i){switch(e.kind){case`gate`:return this.placeGate(t,n,r,i,{gd:e.gd,minR:e.minR,skin:e.skin,i:e.i,final:e.final,locked:e.locked,start:e.start});case`crateLine`:return this.placeCrateLine(e,n,i);case`crateWall`:return this.placeCrateWall(e,n,i);case`iceWall`:return this.placeIceWall(e,n,i);case`statues`:return this.placeStatues(e,n,i);case`domino`:return this.placeDomino(e,n,i);case`throne`:return this.placeThrone(e,n,i);case`secret`:return this.placeSecret(e,n,i);case`ramp`:return this.placeRamp(t,n,r,i);case`patch`:return this.placePatch(t,n,r,i);case`town`:return this.placeTown(t,n,r,i);case`townrun`:return this.townInfo||this.zones.push({d0:e.start-6,d1:e.start+e.len+6,kind:`town`}),e.len;case`golden`:return this.placeGolden(t,n,r,i);case`rival`:return this.placeRival(t,n,r,i,1.1);case`arena`:return this.placeArena(e,n,r,i);case`fork`:return this.placeFork(e,n,r,i);case`finish`:return this.addFinish(e.at),4;case`army`:case`mush`:case`strip`:case`cannon`:case`bridge`:case`pickup`:case`puddle`:case`salt`:case`rollers`:case`obst`:return this.specialQueue.push({...e}),this.zones.push({d0:e.start-6,d1:e.start+e.len+6,kind:e.kind===`strip`||e.kind===`pickup`?`plus`:e.kind}),e.len;default:return 4}}genSegment(){if(this.lvl){this.genLevelSegment();return}let e=this.genRad(),t=wt(e);this.lastGen.gr=e,this.lastGen.T=t;let n=this.genD,r=this.halfWidth(n+10),i=bc(e);if(n>=this.nextBandD-40){this.nextBandD+=qt;let i=this.placeGate(n,e,t,r),a=this.genD=n+i,o=z(e*.6,.4,22);for(let t=0;t<3;t++)this.crateAt((t-1)*Math.min(r*.3,3*o),a+6+t%2*2*o,o,`gold`,e);this.zones.push({d0:a,d1:a+20,kind:`crates`}),this.genD=a+20,this.nextGateD<this.genD+150&&(this.nextGateD=this.genD+150);return}if(n>=this.nextGateD&&n>200){let i=this.placeGate(n,e,t,r);this.genD=n+i,this.nextGateD=this.genD+this.rng.range(F.gateGap[0],F.gateGap[1]),this.nextEventD<this.genD+70&&(this.nextEventD=this.genD+70),this.nextFeatureD<this.genD+70&&(this.nextFeatureD=this.genD+70);return}if(n>=this.nextEventD){let i=this.placeEvent(n,e,t,r);this.genD=n+i,this.nextEventD=this.genD+this.rng.range(F.eventGap[0],F.eventGap[1]),this.nextFeatureD<this.genD+120&&(this.nextFeatureD=this.genD+120);return}if(n>=this.nextFeatureD&&n>150){let i=this.placeFeature(n,e,t,r);this.genD=n+i,this.nextFeatureD=this.genD+this.rng.range(190,330),this.nextEventD<this.genD+120&&this.nextEventD-this.genD<120&&(this.nextEventD=this.genD+120);return}n>36&&this.regular(n,i,e,t,r,0),this.genD=n+i;let a=this.recent;if(a.length&&a[0].d<n-60){let e=0;for(;e<a.length&&a[e].d<n-60;)e++;a.splice(0,e)}let o=this.obsRecent;if(o.length&&o[0].d<n-60){let e=0;for(;e<o.length&&o[e].d<n-60;)e++;o.splice(0,e)}}regular(e,t,n,r,i,a){let o=this.rng,s=a>0?z((i-a)/i,0,1):1,c=Math.min(n,Math.max(F.startR,this.ballR)),l=At(c)*c**3*t*s/F.growK;if(e<400&&(l*=e<60&&(!this.lvl||this.lvl.n<=5)?4:1.35),!this.lvl&&e<1500&&(l*=1.5),this.lvl){l*=this.foodMulAt(e,c);let t=this.lvl.n;l*=t<=5?2:t<=8?1.4:1.15}this.credit+=l,a<=0&&e>6&&this.carpet(e,t,n,i);let u=Math.max(this.credit-this.spent,l*.25),d=8e-4*n**3,f=0;for(;u>d&&f++<60;){let s=o.next(),c=0;if(c=a>0||s>=.58?this.patScatter(e,t,n,r,i,u,a):s<.34?this.patTrail(e,t,n,r,i,u):this.patCluster(e,t,n,r,i,u),c<=0){u-=d*4;continue}u-=c}if(this.credit=Math.min(this.credit,this.spent+3*l),!(a>0)){if(this.lvl&&this.lvl.n<=8&&e>36&&o.next()<(this.lvl.n<=5?.7:.4)&&(this.laneSide=-(this.laneSide||1),this.patLane(e,t,n,i,this.laneSide,o.range(.35,.6))),this.lvl&&this.lvl.n<=8&&e>60&&o.next()<.5&&this.placeLandmark(e+o.range(0,t),n,i),e>130){let a=F.obstacleRate[r]*t/100,s=Math.floor(a);o.next()<a-s&&s++;for(let a=0;a<s;a++)this.placeObstacle(e+o.range(0,t),n,r,i)}if(r>=1&&this.houses.length&&o.next()<.3*t/12&&this.placeHouse(e+o.range(0,t),n,r,i),e>140&&e>=this.nextBossD?(this.placeBoss(e+o.range(4,t),n,r,i),this.nextBossD=e+F.bossGap,this.nextEnemyD<e+60&&(this.nextEnemyD=e+60)):e>140&&e>=this.nextEnemyD&&(this.placeEnemies(e+o.range(0,t*.5),n,r,i),this.nextEnemyD=e+o.range(F.enemyGap[0],F.enemyGap[1])*(1-.13*Math.min(r,4))),r>=5&&a<=0){let a=this.themed[Math.min(r-5,this.themed.length-1)];if(a&&a.list.length){let s=o.int(1,3);for(let r=0;r<s;r++)this.food1(o.range(.3,.8),n,o.range(-i,i),e+o.range(0,t),i,{list:a.list,sLo:.25,sHi:4});o.chance(.35*t/20)&&this.placeObstacle(e+o.range(0,t),n,r,i)}}if(this.lookList()&&e>100&&this.sigDress(e,t,n,i),e>60&&e>=(this.nextTeaseD||0)&&Ot[r+1]&&this.lib[Ot[r+1][1]]){let a=this.rngT||(this.rngT=Nt(this.seed^625341585));this.nextTeaseD=e+a.range(60,100);let o=Ot[r+1][1],s=Math.min(1,1.05*n/this.lib[o].radius),c=this.lib[o].radius*s,l=this.rng;if(this.rng=a,2*c<i*.6)for(let l=0,u=jc[Math.min(r,jc.length-1)];l<u;l++)this.place(o,(l%2?1:-1)*z(a.range(.3,.55)*i,c+1.2*n,i-c*.6),e+(l+a.next())*t/u,i,{s,rot:a.range(0,6.28),pad:.6})&&(this.spent+=c**3);this.rng=l}e>200&&e>=this.nextRivalD&&(this.placeRival(e+o.range(10,t),n,r,i),this.nextRivalD=e+o.range(F.rivalGap[0],F.rivalGap[1])),e>90&&o.next()<.1*t/12&&this.patMovers(e,t,n,r,i)}}lookList(){let e=this.lvl&&this.lvl.sig&&this.lvl.sig.look,t=e&&this.looks[e];return t&&t.length?t:null}sigDress(e,t,n,r){let i=this.rng,a=this.lookList(),o=this.lvl.sig.look,s=o===`forest`?3:o===`city`||o===`rocks`||o===`army`?2:1;for(let o=0;o<3;o++)this.food1(i.range(.3,.7),n,i.sign()*i.range(.3,.8)*r,e+i.range(0,t),r,{list:a,sLo:.4,sHi:3,spacing:.1});for(let c=0;c<2*s;c++){let s=o===`army`&&c<2,l=c%2?1:-1,u=i.range(1.3,2.6)*(s?1.4:1),d=s&&a.find(e=>e.type===`robot`)||this.pick(a,u*n,.5,3);if(!d)continue;let f=z(u*n/d.r,.3,22),p=d.r*f;p>r*.6||this.add(d.type,l*(r+p*i.range(.1,.6)),e+i.range(0,t),{s:f,decor:!0})}}carpet(e,t,n,r,i=0,a=0){let o=this.lvl&&this.lvl.n<=5,s=this.rng,c=i||Math.max(2,Math.round(t/(o?3.6:2.6))),l=t/c,u=s.range(0,6.28)+a*2;this.carpetList||(this.carpetList=this.snackNames.concat([`snowman`,`person`,`skier`,`sled`,`gift`]).filter((e,t,n)=>this.lib[e]&&n.indexOf(e)===t).map(e=>({type:e,r:this.lib[e].radius,h:this.lib[e].height,kind:this.lib[e].kind,w:1})).sort((e,t)=>e.r-t.r));let d=n<1.2?1.7:n>=10?1.3:1,f=n>=10?this.food:this.carpetList;for(let t=0;t<c;t++)this.food1(s.range(.16,.34)*d,n,Math.sin(u+t*.9)*r*.55*s.range(.5,1),e+t*l,r,{list:f,sLo:n>=10?.5:.15,sHi:n>=10?2:40,spacing:.1})}openingCarpet(){let e=this.genRad(),t=z(e*.9,2.5,9);for(let n=4,r=0;n<84;n+=t,r++)this.carpet(n,t,e,this.halfWidth(n),1,r)}feast(e,t,n,r){if(this.lvl&&t>this.endD-200)return;this.carpetList||this.carpet(e,4,n,this.halfWidth(e));let i=this.rng,a=this.halfWidth((e+t)*.5),o=(t-e)/14;for(let t=0;t<14;t++)this.food1(i.range(.14,.32),n,i.range(-.75,.75)*a,e+t*o,a,{list:this.carpetList,sLo:.15,sHi:40,spacing:.1});let s=this.lib[r];if(s)for(let o=0;o<2;o++){let c=i.range(.5,.7),l=e+(o+.5)*(t-e)/2.4,u=this.place(r,(o?1:-1)*i.range(.25,.6)*a,l,a,{s:z(c*n/s.radius,.2,24),pad:.5});u&&(u.hi=1,this.spent+=u.r**3)}}patScatter(e,t,n,r,i,a,o){let s=this.rng,c=s.int(3,8),l=0;for(let u=0;u<c&&l<a;u++){let a=this.rollQ(r),c;c=o>0?s.sign()*s.range(o,i):s.range(-i,i),l+=this.food1(a,n,c,e+s.range(0,t),i)}return l}patTrail(e,t,n,r,i,a){let o=this.rng,s=o.int(6,11),c=o.range(-i*.75,i*.75),l=o.range(0,i*.35),u=o.range(.04,.1),d=this.rollQ(r),f=0,p=e+o.range(0,t*.4);for(let e=0;e<s&&f<a*1.3;e++){let e=z(d*o.range(.85,1.15),.1,.86),t=Math.max(.12,e*n),r=z(c+Math.sin(p*u)*l,-i,i);f+=this.food1(e,n,r,p,i,{spacing:.1}),p+=Math.max(1.5,t*2.1+.4)}return f}patCluster(e,t,n,r,i,a){let o=this.rng,s=o.range(-i*.7,i*.7),c=e+o.range(0,t*.6),l=o.range(.45,.8),u=l*n,d=this.food1(l,n,s,c,i),f=u*.9+o.range(.8,2)+n*.5,p=o.int(5,9);for(let e=0;e<p;e++){let t=e/p*Math.PI*2+o.next()*.4,l=z(this.rollQ(r)*.8,.1,.5);if(d+=this.food1(l,n,s+Math.cos(t)*f*o.range(.9,1.3),c+Math.sin(t)*f*o.range(.9,1.3),i),d>a*1.6)break}return d}patMovers(e,t,n,r,i){let a=this.rng;if(!this.walkers.length)return;let o=a.chance(.55),s=a.int(3,6),c=a.range(.3,.7),l=this.pick(this.walkers,c*n,.6,1.6);if(!l)return;let u=z(c*n/l.r,.25,20),d=a.range(-i*.6,i*.6);for(let t=0;t<s;t++){let t=z(d+a.range(-5,5)*(1+n*.3),-i+1,i-1);o?this.add(l.type,t,e+a.range(0,10),{s:u*a.range(.92,1.08),move:1,vd:a.range(5,8.5),rot:Math.PI}):this.add(l.type,t,e+a.range(0,10),{s:u*a.range(.92,1.08),move:2})}}placeHouse(e,t,n,r){let i=this.rng,a=this.houses[i.int(0,this.houses.length-1)];if(!a)return;let o=z(i.range(.45,.85)*t/a.r,.22,22),s=Math.min(a.r*o*.6,r*.3);this.place(a.type,z(i.range(-r*.8,r*.8),-r+s,r-s),e,r,{s:o,tonK:1.5})}enemyDefs(){let e=this.lib,t=(...t)=>t.find(t=>e[t]);return[{id:`soldier`,name:`KARDAN ASKER`,lib:t(`snowman`,`k_snowman_hat`,`k_snowman`),hp:.8,ai:`throw`,ratio:[.9,1.3],tint:[1,.62,.6],spd:5},{id:`sled`,name:`KAR ARACI`,lib:t(`snowmobile`,`k_tractor`,`car`),hp:1,ai:`chase`,ratio:[1,1.4],tint:[1,.78,.45],spd:9},{id:`yeti`,name:`YETİ`,lib:t(`yeti`,`snowman`),hp:1.25,ai:`chase`,ratio:[1.05,1.5],tint:[.8,.88,1],spd:7},{id:`robot`,name:`BUZ ROBOTU`,lib:t(`robot`),hp:2.2,ai:`throw`,ratio:[1.2,1.7],tint:[.8,.9,1],spd:6,boss:`DEV ROBOT`},{id:`golem`,name:`BUZ GOLEMİ`,lib:t(`golem`,`boulder`),hp:1.8,ai:`throw`,ratio:[1.2,1.7],tint:[.85,.95,1],spd:0}].filter(e=>e.lib)}makeEnemy(e,t,n,r,i){let a=this.lib[e.lib],o=z(r/a.radius,.25,24),s=this.add(e.lib,t,n,{s:o,rot:0,move:55,tonK:i?4:2});if(!s)return null;let c=Math.max(8,s.r*F.hpPerR*e.hp*(i?2:1)*(1+.28*Math.min(4,wt(this.genRad()))));return s.enemy={id:e.id,name:i?e.boss||`DEV YETİ`:e.name,ai:i?`boss`:e.ai,boss:!!i,hp:c,max:c,spd:e.spd*(i?.7:1),cd:1.5+Math.random()*2,hitCd:0,kbD:0,kbX:0,flash:0,woke:!1,tint:i?[1,.5,.46]:e.tint},s.tint=s.enemy.tint,s.ox=t,s.od=n,this.enemies.push(s),s}placeEnemies(e,t,n,r){let i=this.rng,a=this.enemyDefs();if(!a.length)return;let o=n>=5?a.findIndex(e=>e.id===`robot`):-1,s=o>=0?o:Math.min(n,a.length-1),c=i.int(1+ +(n>=1),2+n),l=i.chance(.5)?i.range(-r*.12,r*.12):i.range(-r*.6,r*.6);for(let o=0;o<c;o++){let c=a[i.chance(.65)?s:Math.max(0,s-1)],u=t*i.range(c.ratio[0],c.ratio[1])*(1+.06*n);this.makeEnemy(c,z(l+i.range(-4,4)*(1+t*.3),-r+1.5,r-1.5),e+o*(2+u),u,!1)}}placeRival(e,t,n,r,i=0){let a=this.lib.rival_ball;if(!a)return 70;let o=this.rng,s=z(t*(i||o.range(.8,1.3))/a.radius,.3,40),c=o.range(-r*.5,r*.5),l=this.add(`rival_ball`,c,e+30,{s,rot:0,move:55,tonK:3});return l?(l.enemy={id:`rival`,name:`RAKİP KARTOPU`,ai:`rival`,rival:!0,boss:!1,hp:1,max:1,spd:8,cd:0,hitCd:0,kbD:0,kbX:0,flash:0,woke:!0,tint:[1,1,1],rcd:0},l.tint=l.enemy.tint,l.ox=c,l.od=l.d,this.enemies.push(l),this.zones.push({d0:e+5,d1:e+55,kind:`rival`}),70):70}placeBoss(e,t,n,r){let i=this.enemyDefs(),a=(n>=5?i.find(e=>e.id===`robot`):null)||i.find(e=>e.id===`yeti`)||i[i.length-1];if(!a)return;let o=t*this.rng.range(2.4,3)+1;this.zones.push({d0:e-12,d1:e+40,kind:`boss`}),this.makeEnemy(a,this.rng.range(-r*.15,r*.15),e+10,o,!0)}placeObstacle(e,t,n,r){let i=this.rng,a=i.chance(.15)?i.range(2.6,3.6):i.range(1.3,2.5),o=a*t,s=this.lookList(),c=s&&i.chance(.5)?{list:s}:n>=5&&i.chance(.65)?this.themed[Math.min(n-5,this.themed.length-1)]:null,l=this.pick(c&&c.list.length?c.list:this.obst,o,.6,c?3:1.7);if(!l)return;let u=z(o/l.r*i.range(.95,1.08),.3,22),d=l.r*u,f=a>2;for(let a=0;a<5;a++){let a=Math.min(r*.6,(t*1.35*F.suctionK+F.suctionC)*1.15),o=i.chance(.55)?i.range(-a*.8,a*.8):f?i.sign()*i.range(r*.35,r*.9):i.range(-r*.85,r*.85);if(Math.abs(o)+d*.7>r+d*.3)continue;let s=Math.max(3.2*t+2,4),c=[[o-d*F.contactK,o+d*F.contactK]];for(let n of this.obsRecent)Math.abs(n.d-e)<(n.r+d)*.7+t*5&&c.push([n.x-n.r*F.contactK,n.x+n.r*F.contactK]);c.sort((e,t)=>e[0]-t[0]);let p=-r,m=0;for(let e of c)m=Math.max(m,e[0]-p),p=Math.max(p,e[1]);if(m=Math.max(m,r-p),m<s)continue;let h=this.place(l.type,o,e,r,{s:u,pad:1});if(!h)continue;h.obstacle=!0,this.obsRecent.push({x:o,d:e,r:d});let g=o>0?-1:1;for(let i=0;i<6;i++){let a=i/5;this.food1(z(this.rollQ(n)*.75,.12,.45),t,o+g*(d*F.contactK+t*1.2+1.2+Math.sin(a*Math.PI)*1.5),e-d+a*d*2.4,r,{spacing:.1})}return}}placeFeature(e,t,n,r){return(this.rng.chance(.55)?`ramp`:`patch`)==`ramp`?this.placeRamp(e,t,n,r):this.placePatch(e,t,n,r)}placeRamp(e,t,n,r){let i=this.rng,a=Math.min(r*1.1,i.range(6,8)+t*1.3),o=9+t*1.2,s=2.6+t*.3,c=i.range(-r+a/2+.5,r-a/2-.5)*.9,l={x:c,d:e,w:a,len:o,h:s,flip:!1,mesh:null,R:t};this.ramps.push(l),this.zones.push({d0:e-8,d1:e+o+60+t*3,kind:`ramp`});let u=Math.min(F.maxSpeed,F.baseSpeed+F.sizeSpeed*Math.sqrt(t)),d=(this.lvl?Kt:1)*Math.min(F.hopMax,4+.18*u)+F.grade*u,f=(d+Math.sqrt(d*d+2*F.gravity*s))/F.gravity,p=e+o+u*f;for(let e=0;e<14;e++){let e=z(this.rollQ(n)*i.range(.8,1.1),.12,.86);this.food1(e,t,z(c+i.range(-7,7),-r+1,r-1),p+i.range(-8,10),r,{spacing:.1})}return this.buildRampMesh(l),p-e+14}placePatch(e,t,n,r){let i=this.rng,a=Math.min(r*.4,i.range(4,7)+t*1.6),o=i.range(8,14)+t*2.6,s=i.range(-r+a*.6,r-a*.6),c=e+o+4;this.patches.push({x:s,d:c,rx:a,rd:o}),this.zones.push({d0:c-o-6,d1:c+o+6,kind:`patch`}),this.markDirty(c-o-8);for(let e=0;e<7;e++){let e=z(this.rollQ(n),.15,.7);this.food1(e,t,z(s+i.range(-a,a)*.7,-r+1,r-1),c+o*i.range(.4,1.1),r)}return o*2+14}zoneFree(e,t,n){for(let r=0;r<this.zones.length;r++){let i=this.zones[r];if(!(n&&n.indexOf(i.kind)<0)&&e<i.d1&&t>i.d0)return!1}return!0}placeEvent(e,t,n,r){let i=[`town`,`golden`],a;if(this.eventNo===0)a=`town`;else{let e=i.filter(e=>e!==this.lastEventKind);a=e[Math.floor(this.rng.next()*e.length)]}return this.eventNo++,this.lastEventKind=a,a===`town`?this.placeTown(e,t,n,r):a===`gate`?this.placeGate(e,t,n,r):this.placeGolden(e,t,n,r)}placeTown(e,t,n,r){let i=this.rng,a=t*.58,o=Math.max(2.6,a*2+2.2),s=z(Math.round(70/o),5,8),c=s*o+16,l=Math.max(2.4+t*.9,4),u=e+8;this.events.push({kind:`town`,d0:u,d1:u+s*o,name:`KASABA`,seen:!1}),this.zones.push({d0:e-10,d1:e+c+10,kind:`town`});for(let e=0;e<s;e++){let a=u+e*o;for(let e of[-1,1]){let n=i.range(.3,.62),o=this.pick(this.town,n*t,.55,1.7);if(!o)continue;let s=z(n*t/o.r,.25,20),c=o.r*s,u=e*(l+c*F.contactK+i.range(0,.8));Math.abs(u)+c*.5>r||this.place(o.type,u,a+i.range(-.5,.5),r,{s,rot:e>0?-Math.PI/2:Math.PI/2,tonK:1.5,pad:.1})}this.food1(z(this.rollQ(n)*.9,.12,.6),t,i.range(-l*.6,l*.6),a+o*.5,r,{tonK:1.5,spacing:.1})}return c}plainTown(e,t){let n=this.lvl,r=n.town,i=r.theme||Wt[0],a=e.start,o=Math.min(a+e.len,r.d1),s=i.houses.filter(e=>this.lib[e]);for(let e=0;e<40;e++){let n=s[e%s.length],r=this.add(n,(e%2?1:-1)*(e%4<2?1.2:3.4)*t,lc(a+2*t,o-2*t,e/40),{s:1.1*t/this.lib[n].radius,sMin:.02,tonK:1.5});r&&(r.twn=1,r.lad=0,r.tw=1/40,this.townVol+=r.tw)}this.zones.push({d0:a-6,d1:o+6,kind:`town`}),this.townInfo={d0:a,d1:o,sh:.75*t,Wt:5*t,U:t,theme:i.id,n:40,houses:40,hot:[],far:n.length+8*this.tz.U}}clearTown(){for(let e of this.statics)e.twn&&(e.alive=!1);for(let e of this.movers)e.flee&&(e.alive=!1);this.statics=this.statics.filter(e=>!e.twn),this.zones=this.zones.filter(e=>e.kind!==`town`),this.townRoad&&(this.group.remove(this.townRoad),this.townRoad.geometry.dispose()),this.townVol=0,this.townInfo=null,this.townIt=this.townRun}buildTown(e){let t=this.townIt,n=this.lvl;t&&(this.townIt=null,this.zones=this.zones.filter(e=>e.kind!==`town`||e.d0!==t.start-6),this.townRun=t,(this.placeFinaleTown||this.plainTown).call(this,t,z(e,n.rEnd,n.town.Umax)))}placeGolden(e,t,n,r){let i=this.rng.range(-r*.5,r*.5),a=e+22;this.specialQueue.push({kind:`golden`,x:i,d:a}),this.events.push({kind:`golden`,d0:a-25,d1:a+4,name:`ALTIN KARTOPU`,seen:!1}),this.zones.push({d0:e-6,d1:e+46,kind:`golden`});for(let e=0;e<12;e++){let o=e/12*Math.PI*2;this.food1(z(this.rollQ(n)*.8,.12,.5),t,i+Math.cos(o)*(3+t*1.6),a+Math.sin(o)*(4+t*1.6),r,{spacing:.1})}return 46}placeGate(e,t,n,r,i={}){let a=this.rng,o=i.gd??e+70,s=i.minR==null?Math.max(t*(.9+.05*n),Math.min(t*(1.25+.1*n),this.expectAt(o)*.85),F.startR+.1):i.minR,c=this.buildGate(o,s,Math.max(r,this.halfWidth(o)),i);i.final&&(this.finalGate=c),this.events.push({kind:`gate`,d0:o-60,d1:o+5,name:`KAPI`,seen:!1,gate:c}),this.zones.push({d0:e-6,d1:o+14,kind:`gate`});let l=this.lvl?Math.min(2.2+t*.4,4.6):2.2+t*.4,u=this.lvl?Math.min(e,o-70):e;for(let e=0;e<2;e++){let i=a.range(-r*.5,r*.5),o=a.range(2,r*.3);for(let a=0;a<11;a++){let s=u+8+e*14+a*l;this.food1(z(this.rollQ(n)*.9,.12,.7),t,z(i+Math.sin(a*.6+e)*o,-r,r),s,r,{spacing:.1})}}return o+14-e}buildGate(e,t,n,r={}){let i=!!r.mini,a=n+1.4,o=i?r.x0:-a,s=i?r.x1:a,c=Math.max(1.8,Math.min(3.4,t*.7)),l=r.locked?0:Math.max(i?2:4,Math.ceil((s-o)/c)),u=(s-o)/l,d=i?Math.max(2,t*1.6):Math.max(2.4,t*2.1),f=i?Math.max(1.2,t*.4):Math.max(1.5,t*.45),p=r.skin||`ice`,m=tl[p]||tl.ice,h={d:e,minR:t,minR0:t,hw:a,H:d,T:f,cols:[],caps:[],broken:!1,t:0,weak:!1,label:null,labelText:``,labelCol:``,hit:!1,i:r.i??-1,kind:i?`mini`:r.locked?`boss`:r.final?`final`:`gate`,skin:p,x0:o,x1:s,cracks:0,bounces:0,supplyLeft:F.lvl.supplyMax,cd:0,ready:-1,locked:!!r.locked};for(let t=0;t<l;t++){let n=o+u*(t+.5),r=this.groundY(n,e),i={x:n,y:r+d/2-.2,d:e,sx:u*.96,sy:d,sz:f,rot:0,rx:0,color:m[t%2],vx:0,vy:0,vd:0,wx:0,wy:0,alive:!0,big:!0},a={x:n,y:r+d+.35,d:e,sx:u*.96,sy:Math.max(.5,d*.14),sz:f*1.08,rot:0,rx:0,color:t%2?16731469:16777215,vx:0,vy:0,vd:0,wx:0,wy:0,alive:!0,big:!0};h.cols.push(i,a),h.caps.push(a),this.boxItems.push(i,a)}if(h.label=r.locked?null:this.makeLabel(``,`#ff5a4a`),h.label){let n=(o+s)/2;h.label.position.set(n,this.groundY(n,e)+d+Math.max(1.4,d*.35),-e);let r=i?z((s-o)*.35,4,9):z(2.6+t*1.1,5,11);h.label.scale.set(r,r*.3,1),this.group.add(h.label)}return this.setGateLabel(h),p===`big`&&!i&&!r.locked&&this.addArch(e,a,2),this.gates.push(h),h}setGateLabel(e){if(!e.label)return;let t=e.locked?`🔒 PATRON`:`⛔ `+ol(e.minR*2)+` m`,n=e.ready===2?`#2fd36b`:e.ready===1?`#ffb03a`:`#ff5a4a`;e.labelText=t,(n!==e.labelCol||e._lt!==t)&&(e.labelCol=n,e._lt=t,al(e.label,t,n))}setGateReady(e,t){if(e.ready===t)return;e.ready=t;let n=t===2?3134315:t===1?16756794:16731469;for(let t=0;t<e.caps.length;t++)e.caps[t].color=t%2?16777215:n;this.setGateLabel(e)}unlockGate(e){e.locked=!1,this.setGateLabel(e)}breakGate(e,t=0,n=1){if(!e.broken){e.broken=!0,e.t=0;for(let r of e.cols)r.vx=(r.x-t)*.5*n+(Math.random()-.5)*3,r.vy=(2+Math.random()*4)*n,r.vd=(7+Math.random()*9)*n,r.wx=(Math.random()-.5)*8,r.wy=(Math.random()-.5)*6;e.label&&(e.label.visible=!1)}}makeLabel(e,t=`#ffffff`,n=320){if(typeof document>`u`)return null;let r=document.createElement(`canvas`);r.width=n,r.height=96;let i=new it(r),o=new de(new a({map:i,transparent:!0,depthWrite:!1,fog:!1}));return o.userData.cv=r,o.renderOrder=8,o.frustumCulled=!1,al(o,e,t),o}crateAt(e,t,n,r,i){let a=F.lvl,o=r===`gold`&&this.lib.crate_gold?`crate_gold`:`crate`,s=this.lib[o];if(!s)return null;let c=this.add(o,e,t,{s:z(n/s.radius,.2,24),rot:this.rng.range(-.25,.25)});if(!c)return null;let l=a.crateYield*i**3*(r===`gold`?a.goldMul:r===`iron`?a.ironMul:1);return c.crate={gold:r===`gold`,iron:r===`iron`,y:l,need:r===`iron`?.62*i:0},c.tint=r===`iron`?rl:nl,this.spent+=l/F.growK,c}placeCrateLine(e,t,n){let r=Ht(this.lvl,e.start+20),i=It(r),a=this.halfWidth(e.start+20),o=e.n,s=e.gold||0,c=Math.max((e.len-12)/Math.max(1,o-1),1.9*i),l=Math.min(a*.5,4+1.4*t),u=Math.max(1,a-i-1.5);for(let t=0;t<o;t++){let n=t>=o-s,a=Math.sin(e.phase+t*.95)*l;n&&(a=(t%2?1:-1)*Math.min(u,l*1.5)),this.crateAt(z(a,-u,u),e.start+6+t*c,n?i*1.15:i,n?`gold`:`plain`,r)}return this.zones.push({d0:e.start-4,d1:e.start+e.len+8,kind:`crates`}),e.len}placeCrateWall(e,t,n){let r=Ht(this.lvl,e.start+20),i=It(r),a=this.halfWidth(e.start+20),o=Math.max(2.4,2.3*i),s=e.rows,c=e.cols,l=c*o,u=z(e.side*.2*a,-(a-1-l/2),a-1-l/2),d=Math.floor(c/2),f=e.gold||0,p=e.iron||0;for(let t=0;t<s;t++)for(let n=0;n<c;n++){let a=`plain`;p>0&&t===1&&(c>=3?Math.abs(n-d)<=1:n===d)?(a=`iron`,p--):f>0&&t===s-1&&(n===0||n===c-1)&&(a=`gold`,f--);let l=u+(n-(c-1)/2)*o;this.crateAt(l,e.start+8+t*o,a===`iron`?i*1.25:a===`gold`?i*1.15:i,a,r)}return this.zones.push({d0:e.start-4,d1:e.start+e.len+8,kind:`crates`}),e.len}placeStatues(e,t,n){let r=[[`snowman`,`KARDAN ADAM`],[`yeti`,`YETİ`],[`snowman`,`DEV KARDAN ADAM`],[`yeti`,`YETİ KRALI`],[`boulder`,`KAYA HEYKEL`]],i=e.count,a={total:i,got:0,done:!1};for(let n=0;n<i;n++){let[o,s]=r[n%r.length],c=this.lib[o]||this.lib.snowman;if(!c)continue;let l=z(t*(.7+.85*(i===1?.5:n/(i-1)))/c.radius,.3,24),u=this.halfWidth(e.start+10+n*12),d=z((n%2?1:-1)*e.side*u*.42,-u+1,u-1),f=this.add(this.lib[o]?o:`snowman`,d,e.start+8+n*(e.len-16)/Math.max(1,i-1),{s:l,rot:Math.PI,tonK:2});f&&(f.statue={name:s,set:a},this.tagObstacle(f,`🗿 `+s+` · `+ol(f.r/F.smashRatio*2)+` m`))}return this.zones.push({d0:e.start-4,d1:e.start+e.len+6,kind:`plus`}),e.len}placeDomino(e,t,n){let r=this.lib.pine;if(!r)return e.len;let i=e.start+e.len*.5,a=this.halfWidth(i),o={trees:[],n:7,got:0,hit:!1},s=z(t*.5/r.radius,.3,24),c=Math.min(a-2,Math.max(8,r.radius*s*2.6*6/2));for(let e=0;e<7;e++){let t=-c+2*c*e/6,n=this.add(`pine`,t,i+(e%2?.8:-.8),{s,rot:this.rng.range(0,6.28),tonK:1.5});n&&(n.domino={row:o,i:e},o.trees.push(n))}return o.n=o.trees.length,this.zones.push({d0:e.start-4,d1:e.start+e.len+6,kind:`plus`}),e.len}placeThrone(e,t,n){let r=this.lib.snowman;if(!r)return e.len;let i=e.start+e.len*.5,a=this.halfWidth(i),o={blocks:[],n:5,got:0,hit:!1,done:!1},s=z(t*.55/r.radius,.3,24),c=z(e.side*a*.62,-a+s*r.radius+1,a-s*r.radius-1),l=0;for(let e=0;e<o.n;e++){let t=s*(1-e*.1),n=this.add(`snowman`,c+(e%2?.25:-.25)*s,i+e*.02,{s:t,rot:this.rng.range(0,6.28),tonK:1.3});n&&(n.y+=l,l+=n.h*.85,ic.set(n.x,n.y,-n.d),rc.setFromAxisAngle(oc,n.rot),ac.setScalar(n.s),nc.compose(ic,rc,ac),nc.toArray(n.m),n.throne={tw:o,i:e},n.tint=e===o.n-1?[1.5,1.3,.55]:e%2?[1.05,1.18,1.5]:[1.4,1.4,1.45],o.blocks.push(n))}let u=o.blocks[o.blocks.length-1];if(u){let e=new ye;o.deco=e;let t=[],n=[];for(let e=0;e<o.blocks.length;e++){let r=o.blocks[e],i=r.y+r.h*.5,a=r.r||r.h*.5;n.push({g:new Ee(a*1.07,14,10),x:r.x,y:i,z:-r.d,c:e%2?4892927:16777215});let s=-r.d+a*.92;for(let e of[-1,1])t.push({g:new Ee(a*.09,8,6),x:r.x+e*a*.26,y:i+a*.2,z:s-a*.1,c:1318958});t.push({g:new yt(a*.08,a*.38,8),x:r.x,y:i+a*.02,z:s+a*.1,rx:Math.PI/2,c:16742938})}let r=u.r||u.h*.5,i=u.y+u.h,a=u.x,s=-u.d,c=i+r*.12;t.push({g:new p(r*.55,r*.5,r*.3,12),x:a,y:c+r*.15,z:s,c:16763187});for(let e=0;e<5;e++){let n=e/5*6.283;t.push({g:new yt(r*.13,r*.4,6),x:a+Math.cos(n)*r*.45,y:c+r*.5,z:s+Math.sin(n)*r*.45,c:16763187})}e.add(sl(n,new Ie({vertexColors:!0,side:1}))),e.add(sl(t,new Ie({vertexColors:!0})));let l=new ye;l.position.set(a,c,s);let d=new Ie({color:16767072,transparent:!0,opacity:.35,blending:2,depthWrite:!1,fog:!1}),f=new xt(new Ee(r*1.4,12,8),d);f.position.y=r*.3,l.add(f),e.add(l);let m=new xt(new p(r*.35,r*.7,70,12,1,!0),new Ie({color:16767072,transparent:!0,opacity:.22,blending:2,depthWrite:!1,side:2,forceSinglePass:!0,fog:!1}));m.position.set(u.x,i+35,-u.d),m.frustumCulled=!1,m.renderOrder=4,e.add(m),o.crownPos={x:u.x,y:i,d:u.d,r},(this.thrones||(this.thrones=[])).push(o),this.group.add(e)}return u&&this.tagObstacle(u,`👑 TAHT · YIK!`),o.n=o.blocks.length,this.zones.push({d0:e.start-4,d1:e.start+e.len+6,kind:`plus`}),e.len}topple(e,t,n,r=.55,i=0,a=0){if(!e.alive)return;e.alive=!1;let o=Math.hypot(i,a),s=o?-a/o:0,c=o?-i/o:-n,l=e.twn&&(e.kind===`building`||e.lad);l&&(r=z(.42+.16*e.h/e.r,.5,.9)*(e.lad?1.15:1)),this.falls.push({type:e.type,def:e.def,kind:e.kind,x:e.x,y:e.y,d:e.d,rot:e.rot,s:e.s,r:e.r,h:e.h,t:0,delay:t,dur:r,dir:n,ax:s,az:c,fired:!1,p:e,tint:null,bld:l,rb:-1})}updateFalls(e){let t=this.falls,n=0;for(let r=0;r<t.length;r++){let i=t[r];if(i.t+=e,!i.fired&&i.t>=i.delay&&(i.fired=!0,this.onTopple&&this.onTopple(i.p)),i.bld){let e=(i.t-i.delay)/i.dur;e>.35&&this.rubbleAt?.(i,Math.min(1,(e-.35)/.65)),e<1&&(t[n++]=i)}else i.t<i.delay+i.dur+3.5&&(t[n++]=i)}t.length=n}placeSecret(e,t,n){let r=e.start+10,i=Ht(this.lvl,r),a=this.halfWidth(r+8),o=z(1.3*It(i),1.3,4.2),s=e.side*(a-o*.8),c=this.crateAt(s,r,o,`iron`,i);if(!c)return e.len;c.crate.secret={side:e.side,gr:t,pr:i,open:!1},c.tint=il.slice(),this.tagObstacle(c,`❄ ÇATLAK BUZ · `+ol(2*c.crate.need)+` m`),this.secrets.push(c);let l=wt(t);for(let n=0;n<4;n++)this.food1(z(this.rollQ(l)*.8,.12,.5),t,s-e.side*(o+1.2),r-18+n*4,a,{spacing:.1});return this.zones.push({d0:e.start-4,d1:e.start+e.len,kind:`plus`}),e.len}openSecret(e){let t=e.crate.secret,n=this.rng;if(!t||t.open)return 0;t.open=!0;let r=n.int(62,80),i=wt(t.gr),a=Math.min(3.4,.55*t.pr)*1.15,o=0;for(let n=0;n<16;n++){let s=e.d+8+n*((r-12)/15),c=this.halfWidth(s),l=t.side*(c-z(.9*t.gr+1.2,2,c*.5))+Math.sin(n*.7)*.6;n%5==2?this.crateAt(z(l,-c+a+.5,c-a-.5),s,a,`gold`,t.pr)&&o++:this.food1(z(this.rollQ(i)*.9,.12,.7),t.gr,l,s,c,{spacing:.1})}return r}placeIceWall(e,t,n){let r=e.start+24,i=Math.max(n,this.halfWidth(r)),a=Math.max(3.2*t+2,4),o=2*i*e.cover;2*i-o<a&&(o=Math.max(4,2*i-a));let s=e.side>0?i-o:-i,c=s+o;this.buildGate(r,e.minR,i,{mini:!0,x0:s,x1:c,skin:`ice`,i:-1}),this.zones.push({d0:e.start-4,d1:r+14,kind:`gate`});let l=e.side>0?(-i+s)/2:(c+i)/2,u=wt(t);for(let e=0;e<6;e++)this.food1(z(this.rollQ(u)*.8,.12,.6),t,l+Math.sin(e*1.1)*Math.min(2,a*.2),r-14+e*5,i,{spacing:.1});return e.len}placeArena(e,t,n,r){let i=this.lvl,a=this.enemyDefs(),o=a.find(t=>t.id===e.boss)||a.find(e=>e.id===`yeti`)||a[a.length-1];if(!o)return 100;let s=this.makeEnemy(o,0,i.dF-20,i.bossR,!0);if(s){let t=s.enemy;t.hp=t.max=1,t.ai=`arena`,t.homeD=s.d,t.spd=0,t.name=i.n===30?`KIŞ KRALI`:i.n===20?`YETİ KRALI`:e.boss===`robot`?`DEV ROBOT`:e.boss===`golem`?`BUZ GOLEMİ`:`DEV YETİ`,t.woke=!1,this.bossProp=s;let n=this.makeLabel(`👹 `+t.name+` · `+ol(i.bossNeedR*2)+` m`,`#ff5a4a`);if(n){s.tag=n;let e=z(s.r*2.2,8,26);n.scale.set(e,e*.3,1),n.position.set(s.x,s.y+s.h+e*.25,-s.d),this.group.add(n),this.labels.push(s)}}return this.zones.push({d0:i.dF-175,d1:i.dF+20,kind:`boss`}),i.village&&this.placeBossVillage?.(),100}addFinish(e){let t=Math.max(this.halfWidth(e),this.halfWidth(e-30)),n=Math.max(2.4,t/18),r=Math.ceil(2*t/n);for(let i=0;i<r;i++)for(let r=0;r<2;r++){let a=-t+n*(i+.5);this.boxItems.push({x:a,y:this.groundY(a,e)+.1,d:e+(r-.5)*n,sx:n*.98,sy:.16,sz:n*.98,rot:0,rx:0,color:(i+r)%2?1844272:16777215,alive:!0})}let i=this.lvl?Math.min(4,this.lvl.tierCap):1;this.addArch(e,t,i);let a=this.makeLabel(`🏁 FİNİŞ`,`#2fd36b`);if(a){let n=z(t*.7,12,50);a.scale.set(n,n*.3,1),a.position.set(0,this.groundY(0,e)+7+i*3.2+n*.2,-e),this.group.add(a)}}supplyChunks(e,t,n,r,i){let a=r,o=this.halfWidth((t+n)/2);for(let r=0;r<i;r++){let s=i-r,c=Math.max(.12,Math.cbrt(Math.max(1e-6,a)/s)),l=(r+.5)/i;this.spawnChunk(z(e+Math.sin(r*1.3)*Math.min(1.2,o*.1),-o+1,o-1),t+(n-t)*l,c)&&(a-=c**3)}}tagObstacle(e,t){if(e.tag)return;let n=this.makeLabel(t,`#ff5a4a`);if(!n)return;e.tag=n;let r=z(e.r*1.3,2.6,22);n.scale.set(r,r*.3,1),n.position.set(e.x,e.y+e.h+r*.22,-e.d),this.group.add(n),this.labels=this.labels||[],this.labels.push(e)}setTier(e,t){this.lvl||e<=this.curTier||(this.curTier=e,this.widen(Math.max(F.tierWidth[Math.min(e,F.tierWidth.length-1)]/2,this.ballR*5.2),t,!0))}growWidth(e){if(this.lvl)return;let t=this.trans.length?this.trans[this.trans.length-1].to:this.hw0,n=Math.max(F.tierWidth[Math.min(this.curTier,F.tierWidth.length-1)]/2,this.ballR*5.2);n<t*1.15||e<(this._lastWiden||0)+30||(this._lastWiden=e,this.widen(n,e,!1))}widen(e,t,n){let r=this.curTier,i=this.trans.length?this.trans[this.trans.length-1].to:this.hw0,a=this.genRad(),o=Math.max(F.widthLead,a*9),s=Math.max(F.widthBlend,a*6),c=t+o;this.trans.length&&(c=Math.max(c,this.trans[this.trans.length-1].d1+4)),this.trans.push({d0:c,d1:c+s,from:i,to:e,tier:r,scale:Math.max(Ac[Math.min(r,4)],a/3.3)});let l=ll(this.decor,c-10);this.decor.length=Math.min(this.decor.length,l),this.decorD=Math.min(this.decorD,c-10),this.markDirty(c-dc),n&&this.addArch(c+s,e,r);let u=wt(a),d=this.halfWidth(t+55),f=t+42;for(let e=0;e<3;e++)this.food1(this.rng.range(.45,.7),a,this.rng.range(-d*.6,d*.6),f+e*9,d);for(let e=0;e<9;e++)this.food1(z(this.rollQ(u),.15,.55),a,this.rng.range(-d*.7,d*.7),f+this.rng.range(0,34),d,{spacing:.1});if(this.food1(this.rng.range(.72,.84),a,this.rng.range(-d*.3,d*.3),f+24,d),this.genD>c)for(let e=c;e<this.genD;e+=bc(a)){let t=this.halfWidth(e+20),n=this.halfWidth(c-1);t>n+1&&this.regular(e,bc(a),a,u,t,n)}}addArch(e,t,n){let r=7+n*3.2,i=1.6+n*.5,a=[16738858,3112447,16762938,11560703,16732120],o={d:e,hw:t,tier:n,items:[]};for(let s of[-1,1]){let c=s*(t+i),l=this.groundY(c,e);for(let t=0;t<4;t++){let s={x:c,y:l+r/4*(t+.5),d:e,sx:i,sy:r/4,sz:i,rot:0,rx:0,color:t%2?16777215:a[Math.min(n,4)],alive:!0};o.items.push(s),this.boxItems.push(s)}let u={x:c,y:l+r+i*.4,d:e,sx:i*1.4,sy:i*.8,sz:i*1.4,rot:0,rx:0,color:2046566,alive:!0};o.items.push(u),this.boxItems.push(u)}this.arches.push(o)}genDecor(){let e=this.rngD,t=this.decorD;this.tierAtD(t);let n=this.scaleAtD(t),r=this.lvl&&this.lvl.n<=8,i=(2.6+this.ballR*.5)*n*(r?.55:1);if(this.decorD=t+i*e.range(.8,1.25),!this.decorPool.length)return;let a=this.halfWidth(t);for(let o of[-1,1]){if(e.chance(r?.04:.14))continue;let s=e.range(1.2,r?22:30)*n,c=s<7*n;if(this.tz&&t>this.tz.a+.5*this.tz.b)continue;let l=n*(c?e.range(1.2,2.6):s<18*n?e.range(2.2,4.8):e.range(4.5,9)),u=this.pick(this.decorPool,l,.6,1.7);if(!u)continue;let d=z(l/u.r*e.range(.92,1.18),.3,8),f=o*(a+s+u.r*d*.4+1.2);Math.abs(f)>yc(a)-4||this.add(u.type,f,t+e.range(-1,1)*i*.4,{s:d,decor:!0,phase:e.range(0,6.28)})}}buildShared(){let e=new O(1,0),t=new Float32Array(e.attributes.position.count*3);cc.setHex(16186111);for(let e=0;e<t.length;e+=3)t[e]=cc.r,t[e+1]=cc.g,t[e+2]=cc.b;e.setAttribute(`color`,new ut(t,3)),e.translate(0,.8,0),e.computeBoundingSphere(),this.chunkDef={name:`chunk`,geometry:e,radius:1,height:2,tier:0,kind:`chunk`},this.lib.chunk=this.chunkDef;let n=new Ze(1,1,1).toNonIndexed(),r=new Float32Array(n.attributes.position.count*3).fill(1);n.setAttribute(`color`,new ut(r,3)),this.boxMesh=new Oe(n,this.mat,420),this.boxMesh.instanceMatrix.setUsage(N),this.boxMesh.setColorAt(0,cc.setHex(16777215)),this.boxMesh.frustumCulled=!1,this.boxMesh.count=0,this.group.add(this.boxMesh);let i=new p(.09,.09,1.8,5).translate(0,.9,0);this.poleMesh=new Oe(i,Bc,96),this.poleMesh.instanceMatrix.setUsage(N),this.poleMesh.setColorAt(0,cc.setHex(16738858)),this.poleMesh.frustumCulled=!1,this.poleMesh.count=0,this.group.add(this.poleMesh),this.poleA=new A(16738858),this.poleB=new A(3112447)}getMesh(e){let t=this.meshes[e];if(t)return t;let n=this.lib[e];return t=new Oe(n.geometry,n.kit||n.town?Hc(!!(this.townLook&&this.townLook.night)):this.mat,Sc),t.instanceMatrix.setUsage(N),t.instanceColor=new D(new Float32Array(Sc*3).fill(1),3).setUsage(N),t.frustumCulled=!1,t.count=0,t.userData.prev=0,this.meshes[e]=t,this.meshList.push(t),this.group.add(t),t}initTerrain(){this.chunks=new Map,this.chunkPool=[];let e=new Uint32Array(fc*(_c-1)*6),t=0;for(let n=0;n<fc;n++)for(let r=0;r<_c-1;r++){let i=n*_c+r,a=i+1,o=i+_c,s=o+1;e[t++]=i,e[t++]=a,e[t++]=o,e[t++]=a,e[t++]=s,e[t++]=o}this.terrIndex=new ut(e,1),this.cSnow=new A(16054527),this.cShade=new A(14543094),this.cBank=new A(14871800),this.cDirt=new A(9069639),this.cGrass=new A(7314002)}newChunk(){let e=new Float32Array(33*_c*3),t=new Float32Array(33*_c*3),n=new Re;n.setAttribute(`position`,new ut(e,3).setUsage(N)),n.setAttribute(`color`,new ut(t,3).setUsage(N)),n.setIndex(this.terrIndex);let r=new xt(n,this.snowMat);return this.group.add(r),{mesh:r,geo:n,pos:e,col:t,k:-9999,stale:!1}}colX(e,t,n=0){if(e>=gc&&e<=gc+mc)return-t+2*t*(e-gc)/mc;let r=e<gc?e:gc-1-(e-gc-mc-1),i=hc[r]*(yc(t)-t);if(n>0){let e=this.townEdge(t)-t,a=Wc[gc-r]*this.tz.U;i=lc(i,r===0?e:r===1?(e+Wc[gc-2]*this.tz.U)/2:a,n)}return e<gc?-(t+i):t+i}fillChunk(e,t){e.k=t,e.stale=!1;let n=t*dc,{pos:r,col:i}=e,a=cc,o=0;for(let e=0;e<=fc;e++){let t=n+e*pc,s=this.halfWidth(t),c=0;for(let e=0;e<this.trans.length;e++){if(this.tz&&this.trans[e].d1>this.lvl.dF)continue;let n=Math.abs(t-this.trans[e].d1);n<2.4&&(c=Math.max(c,1-n/2.4))}let l=this.tz?this.townW(t):0,u=l>0?uc((t-this.tz.d0+25)/25):0;u>0&&Zc.setHex(this.lvl.town.theme.ground);for(let e=0;e<_c;e++){let n=this.colX(e,s,l);r[o]=n,r[o+1]=this.groundY(n,t),r[o+2]=-t;let d=Math.abs(n)-s;if(d>.001?a.copy(this.cBank).lerp(this.cShade,Math.min(1,.5+.5*Math.sin(t*.07+n))).lerp(this.cSnow,Math.max(0,1-d/6)):a.copy(this.cSnow).lerp(this.cShade,.25+.25*Math.sin(n*.7+t*.21)),u>0){let e=d/this.tz.U,t=z((e-8)/4,0,1),n=e>.4&&e<11&&(e>.4&&e<1.06||e>3.5&&e<4.31||e>6.8&&e<7.81);a.lerp(Zc,u*(1-t)),n&&a.lerp(Xc.setHex(11126512),.4*u)}for(let e=0;e<this.patches.length;e++){let r=this.patches[e],i=(n-r.x)/(r.rx+1.5),o=(t-r.d)/(r.rd+1.5),s=i*i+o*o;s<1&&a.copy(s<.6?this.cDirt:this.cGrass).lerp(this.cDirt,Math.sin(n*3+t)*.3+.3)}c>0&&d<.5&&a.lerp(Xc.setHex(8376575),c*.8),i[o]=a.r,i[o+1]=a.g,i[o+2]=a.b,o+=3}}e.geo.attributes.position.needsUpdate=!0,e.geo.attributes.color.needsUpdate=!0,e.geo.computeVertexNormals(),e.geo.computeBoundingSphere()}syncTerrain(e,t,n,r=!1){let i=Math.max(-1,Math.floor((e-n-10)/dc)),a=Math.floor((e+t)/dc);for(let e of this.chunks.values()){let t=e.k;(t<i||t>a)&&(this.chunks.delete(t),this.chunkPool.push(e),e.mesh.visible=!1)}let o=r?99:1;for(let e=i;e<=a&&o>0;e++){let t=this.chunks.get(e);t?t.stale&&(this.fillChunk(t,e),o--):(t=this.chunkPool.pop()||this.newChunk(),t.mesh.visible=!0,this.chunks.set(e,t),this.fillChunk(t,e),o--)}}markDirty(e){for(let t of this.chunks.values())(t.k+1)*dc>e&&(t.stale=!0)}buildRampMesh(e){let t=[],n=[],r=new A(16777215),i=new A(4892927),a=new A(16742959),o=new A(16732120),s=new A(4186367),c=new A(16769082),l=new A(6962672),u=(e,r,i,a)=>{t.push(e,r,-i),n.push(a.r,a.g,a.b)},d=(t,n)=>this.groundY(t,e.d+n)+e.h*(n/e.len)**1.4,f=e.x-e.w/2,p=e.x+e.w/2;for(let t=0;t<8;t++){let n=t/8*e.len,m=(t+1)/8*e.len,h=e.flip?t>=7?c:t%2?o:s:t>=7?a:t%2?r:i;u(f,d(f,n),e.d+n,h),u(p,d(p,n),e.d+n,h),u(f,d(f,m),e.d+m,h),u(p,d(p,n),e.d+n,h),u(p,d(p,m),e.d+m,h),u(f,d(f,m),e.d+m,h);let g=e.flip?l:i;for(let t of[f,p]){let r=this.groundY(t,e.d+n)-.3,i=this.groundY(t,e.d+m)-.3;u(t,r,e.d+n,g),u(t,d(t,n),e.d+n,g),u(t,i,e.d+m,g),u(t,d(t,n),e.d+n,g),u(t,d(t,m),e.d+m,g),u(t,i,e.d+m,g)}}let m=e.len,h=e.flip?o:a;u(f,this.groundY(f,e.d+m)-.3,e.d+m,h),u(f,d(f,m),e.d+m,h),u(p,d(p,m),e.d+m,h),u(f,this.groundY(f,e.d+m)-.3,e.d+m,h),u(p,d(p,m),e.d+m,h),u(p,this.groundY(p,e.d+m)-.3,e.d+m,h);let g=new Re;g.setAttribute(`position`,new fe(t,3)),g.setAttribute(`color`,new fe(n,3)),g.computeVertexNormals(),e.mesh=new xt(g,Rc),e.mesh.frustumCulled=!1,this.group.add(e.mesh)}stream(e,t,n,r=!1){let i=z(140+20*this.ballR,150,900),a=0;for(;this.genD<e+i&&(r||a++<5);)this.genSegment();a=0;let o=Math.max(t,i)+20;for(;this.decorD<e+o&&(r||a++<10);)this.genDecor();if(this.syncTerrain(e,t,n,r),--this.cullT,this.cullT<=0||r){this.cullT=45;let t=e-n-70,r=ll(this.statics,t);r>0&&this.statics.splice(0,r),r=ll(this.decor,t),r>0&&this.decor.splice(0,r);for(let e=this.ramps.length-1;e>=0;e--){let n=this.ramps[e];n.d+n.len<t&&(n.mesh&&(this.group.remove(n.mesh),n.mesh.geometry.dispose()),this.ramps.splice(e,1))}for(let e=this.patches.length-1;e>=0;e--)this.patches[e].d+this.patches[e].rd<t&&this.patches.splice(e,1);for(let e=this.heats.length-1;e>=0;e--){let n=this.heats[e];if(n.d+n.rd<t){if(n.mesh){this.group.remove(n.mesh),n.disc.geometry.dispose(),n.disc.material.dispose(),n.cm.dispose();for(let e of n.cols)e.geometry.dispose()}this.heats.splice(e,1)}}for(let e=this.zones.length-1;e>=0;e--)this.zones[e].d1<t&&this.zones.splice(e,1);for(let e=this.events.length-1;e>=0;e--)this.events[e].d1<t&&this.events.splice(e,1);for(let e=this.gates.length-1;e>=0;e--){let n=this.gates[e];n.d<t&&(n.label&&(this.group.remove(n.label),n.label.material.map?.dispose(),n.label.material.dispose()),this.gates.splice(e,1))}for(let e=this.arches.length-1;e>=0;e--)if(this.arches[e].d<t){for(let t of this.arches[e].items)t.alive=!1;this.arches.splice(e,1)}let i=0;for(let e=0;e<this.boxItems.length;e++){let n=this.boxItems[e];n.alive&&n.d>t&&(this.boxItems[i++]=n)}if(this.boxItems.length=i,this.labels)for(let e=this.labels.length-1;e>=0;e--){let n=this.labels[e];(!n.alive||n.d<t)&&(this.group.remove(n.tag),n.tag.material.map?.dispose(),n.tag.material.dispose(),n.tag=null,this.labels.splice(e,1))}}}update(e,t,n=F.viewAhead,r=F.viewBehind,i=null){this.ahead=n,this.behind=r,this.time+=e,this.ballD=t,i&&(this.ballR=i.r,this.ballX=i.x),this.growWidth(t),this.tz&&t>this.lvl.dF-Math.max(430,340+12*this.tz.U)&&(!this.skyDone&&this.placeSkyline?this.placeSkyline():this.townIt?this.buildTown(this.tz.U):i&&this.townInfo&&!this.townFit&&t>this.lvl.dF-Math.max(70,7*i.r)&&(this.townFit=1,Math.abs(Math.log(i.r/this.townInfo.U))>.24&&(this.clearTown(),this.buildTown(i.r)))),this.stream(t,n,r),this.updateMovers(e),this.pruneEnemies(t),i&&this.updatePulls(e,i),this.falls.length&&this.updateFalls(e),this.updateGateAnim(e),this.heats.length&&this.animateHeat(t),this.render(t)}pruneEnemies(e){let t=this.enemies,n=0;for(let r=0;r<t.length;r++){let i=t[r];i.alive&&(i.d>e-80||i.enemy&&i.enemy.ai===`arena`)&&(t[n++]=i)}t.length=n}updateMovers(e){let t=this.time,n=this.movers,r=0;for(let i=0;i<n.length;i++){let a=n[i];if(a.alive){if(a.move!==99&&a.d<this.ballD-this.behind-90&&!(a.enemy&&a.enemy.ai===`arena`)){a.alive=!1;continue}if(a.kind===`chunk`&&a.d<this.ballD-60){a.alive=!1;continue}if(n[r++]=a,a.move===1){a.d+=a.vd*e;let n=this.halfWidth(a.d);a.x=z(a.ox+Math.sin(t*.9+a.phase)*4,-n+1,n-1),a.rot=Math.PI+Math.cos(t*.9+a.phase)*.5}else if(a.move===2){if(a.flee){let t=a.ox-this.ballX,n=a.od-this.ballD,r=Math.max(1,this.ballR);if(n>-r&&n<7*r&&Math.abs(t)<3*r){let n=this.halfWidth(a.od)-1;a.ox=z(a.ox+(t<0?-1:1)*1.6*r*e,-n,n),a.od+=.6*r*e}}let n=t*.5+a.phase;a.x=a.ox+Math.sin(n)*2.5,a.d=a.od+Math.sin(n*.7)*2,a.rot=Math.atan2(Math.cos(n)*2.5,Math.cos(n*.7)*-1.4)}else a.move===3&&(a.x+=a.vx*e,a.x>45&&(a.x=-45),a.x<-45&&(a.x=45));a.y=this.footY(a)-.05}}n.length=r}pull(e,t,n){if(this.pulls.length>=F.maxPulls)return!1;let r=this.pullPool.pop()||{def:null};return r.type=e.type,r.def=e.def,r.kind=e.kind,r.tier=e.tier,r.mass=e.mass,r.tonK=e.tonK||1,r.twn=e.twn|0,r.tw=e.tw||0,r.s0=e.s,r.s=e.s,r.r=e.r,r.h=e.h,r.x=e.x,r.y=e.y+e.h*.3,r.d=e.d,r.rot=e.rot,r.sx=e.x,r.sy=r.y,r.sd=e.d,r.t=0,r.dur=Math.max(.05,n),r.spin=(Math.random()<.5?-1:1)*(8+Math.random()*8),r.arc=(Math.random()-.5)*2.2,r.lift=.6+Math.random()*.6,e.alive=!1,this.pulls.push(r),!0}updatePulls(e,t){let n=this.pulls,r=0,i=t.x,a=t.y,o=t.d,s=t.r;for(let t=0;t<n.length;t++){let c=n[t];c.t+=e;let l=c.t/c.dur;if(l>=1){c.x=i,c.y=a+s*.4,c.d=o,this.onArrive&&this.onArrive(c,i,a,o),c.def=null,this.pullPool.push(c);continue}let u=l*l*(1.7-.7*l),d=c.sx-i,f=c.sd-o,p=Math.hypot(d,f)||1,m=i+d/p*s*.6,h=o+f/p*s*.6,g=a+s*.25;c.x=lc(c.sx,m,u)+-f/p*c.arc*Math.sin(l*Math.PI),c.d=lc(c.sd,h,u)+d/p*c.arc*Math.sin(l*Math.PI),c.y=lc(c.sy,g,u)+Math.sin(l*Math.PI)*c.lift*Math.min(c.h,s*1.5+1),c.s=c.s0*(1-.4*l*l),c.rot+=c.spin*e,n[r++]=c}n.length=r}updateGateAnim(e){for(let t=0;t<this.gates.length;t++){let n=this.gates[t];if(!n.broken)continue;n.t+=e;let r=z(1-(n.t-.1)/.5,0,1);for(let t of n.cols)t.alive&&(t.vy-=24*e,t.x+=t.vx*e,t.y+=t.vy*e,t.d+=t.vd*e,t.rot+=t.wy*e,t.rx+=t.wx*e,t.k=r,r<=0&&(t.alive=!1))}}paintTint(e,t,n,r,i,a){let o=e.instanceColor.array,s=t*3;if(n.tint){let e=n.enemy&&n.enemy.flash>0?1:0;o[s]=e?1.6:n.tint[0],o[s+1]=e?1.3:n.tint[1],o[s+2]=e?1.3:n.tint[2];return}if(n.hot){let e=.5+.5*Math.sin(this.time*5+n.phase);o[s]=1.08+.42*e,o[s+1]=1+.2*e,o[s+2]=.92;return}if(n.hi){let e=.5+.5*Math.sin(this.time*8+n.phase);o[s]=1+.5*e,o[s+1]=1+.35*e,o[s+2]=1;return}let c=1,l=1;if(i>0&&n.kind!==`chunk`){let e=i*a;if(n.r>e){let e=n.d-r;if(e<110){let t=e<70?1:(110-e)/40;n.r>i*F.smashRatio?(c=1-.42*t,l=1-.46*t):(c=1-.16*t,l=1-.38*t)}}}o[s]=this.pt0,o[s+1]=c*this.pt1,o[s+2]=l*this.pt2}render(e){this.camBack===void 0&&(this.camBack=12,this.camXlo=-2,this.camXhi=2);let t=this.villageSign;t&&(t.visible=-t.position.z-e>50+6*this.ballR);let n=this.townSign;if(n){let t=.3*(-n.position.z-e+this.camBack);n.visible=e<this.tz.d0-3*this.ballR,n.scale.set(t,t*96/560,1),n.position.y=n.userData.y+.14*t}let r=this.meshList;for(let e=0;e<r.length;e++)r[e].userData.prev=r[e].count,r[e].count=0,r[e].userData.nd=0;let i=e-Math.min(this.behind,Math.max(this.camBack+8,26)),a=e+this.ahead,o=this.tintR,s=this.tintEat;this._cD=e-this.camBack-2,this._cE=e-Math.max(.3,.6*this.ballR);let c=this.skyDone&&this.ballR>6?.1*this.ballR:0,l=this.statics;for(let t=ll(l,i),n=ll(l,a);t<n;t++){let n=l[t];if(!n.alive||this.occ(n))continue;let r=n.d-e;if(r>Cc*n.r||n.r<Mc*this.ballR&&r>4+2*this.ballR||c&&n.r<c)continue;let i=this.getMesh(n.type);i.count>=Sc||((!i.count||r<i.userData.nd)&&(i.userData.nd=r),i.instanceMatrix.array.set(n.m,i.count*16),this.paintTint(i,i.count,n,e,o,s),n.def.spin&&this.spinPart(n,i,i.count),i.count++)}let u=this.decor;for(let t=ll(u,i),n=ll(u,a);t<n;t++){let n=u[t];if(!n.alive||this.occ(n))continue;let r=n.d-e;if(!n.sky&&(r>Cc*n.r||r>Dc&&Oc(n,r)))continue;let i=this.getMesh(n.type);i.count>=Sc||(n.sky?i.userData.nd=0:(!i.count||r<i.userData.nd)&&(i.userData.nd=r),i.instanceMatrix.array.set(n.m,i.count*16),this.paintTint(i,i.count,n,e,0,s),n.def.spin&&this.spinPart(n,i,i.count),i.count++)}let d=this.movers;for(let t=0;t<d.length;t++){let n=d[t];if(!n.alive||n.d<i||n.d>a||this.occ(n))continue;let r=this.getMesh(n.type);r.count>=Sc||(r.userData.nd=0,ic.set(n.x,n.y,-n.d),rc.setFromAxisAngle(oc,n.rot),ac.setScalar(n.s),nc.compose(ic,rc,ac),nc.toArray(r.instanceMatrix.array,r.count*16),this.paintTint(r,r.count,n,e,o,s),r.count++)}let f=this.pulls;for(let t=0;t<f.length;t++){let n=f[t],r=this.getMesh(n.type);r.count>=Sc||!r.count&&n.r<.12*this.ballR||(r.userData.nd=0,ic.set(n.x,n.y,-n.d),rc.setFromAxisAngle(oc,n.rot),ac.setScalar(n.s),nc.compose(ic,rc,ac),nc.toArray(r.instanceMatrix.array,r.count*16),this.paintTint(r,r.count,n,e,0,s),r.count++)}let p=this.falls;for(let t=0;t<p.length;t++){let n=p[t];if(n.d<i||n.d>a||this.occ(n))continue;let r=this.getMesh(n.type);if(r.count>=Sc)continue;r.userData.nd=0;let o=z((n.t-n.delay)/n.dur,0,1),c=n.fired?n.bld?.42*o*(2-o):(Math.PI/2-.12)*o*o*(3-2*o):0,l=n.t>n.delay+n.dur+2.5?(n.t-n.delay-n.dur-2.5)*.8:0;if(ic.set(n.x,n.y-l,-n.d),rc.setFromAxisAngle(oc,n.rot),sc.setFromAxisAngle(Qc.set(n.ax,0,n.az),c),rc.premultiply(sc),n.bld){let e=o*o;ac.set(n.s*(1+.28*e),n.s*n.p.sy*(1-.9*e),n.s*(1+.28*e))}else ac.setScalar(n.s);nc.compose(ic,rc,ac),nc.toArray(r.instanceMatrix.array,r.count*16),this.paintTint(r,r.count,n,e,0,s),n.def.spin&&this.spinPart(n,r,r.count),r.count++}for(let e=0;e<r.length;e++){let t=r[e];if(t.count<=wc&&t.userData.nd>Tc&&(t.count=0),t.visible=t.count>0,!t.count&&!t.userData.prev)continue;let n=Math.max(1,t.count),i=t.userData,a=i.rm||(i.rm={start:0,count:0}),o=i.rc||(i.rc={start:0,count:0}),s=t.instanceMatrix;a.count=n*16,s.updateRanges.length=0,s.updateRanges.push(a),s.needsUpdate=!0;let c=t.instanceColor;o.count=n*3,c.updateRanges.length=0,c.updateRanges.push(o),c.needsUpdate=!0}this.renderBoxes(i,a),this.renderPoles(e);let m=this.gates,h=this.labels;for(let t=0;t<m.length;t++){let n=m[t];n.label&&!n.broken&&(n.label.visible=n.d-e<Ec&&n.d-e>-25)}for(let t=0;t<h.length;t++){let n=h[t];n.tag&&(n.tag.visible=n.d-e<Ec&&n.d-e>-25)}}spinPart(e,t,n){let r=this.getMesh(e.type+`_spin`),i=e.def.hub;r.count>=Sc||(r.userData.nd=0,nc.fromArray(t.instanceMatrix.array,n*16).multiply(Yc.makeRotationZ(sn()?0:this.time*.5).setPosition(i[0],i[1],i[2])).toArray(r.instanceMatrix.array,r.count*16),r.instanceColor.array.set(t.instanceColor.array.subarray(n*3,n*3+3),r.count*3),r.count++)}occ(e){if(e.d>=this._cE||e.d<=this._cD||e.r<=.5)return!1;let t=4+e.r+.35*(e.d-this._cD);return e.x>this.camXlo-t&&e.x<this.camXhi+t}renderBoxes(e,t){let n=this.boxMesh,r=0,i=this.boxItems;for(let a=0;a<i.length&&r<420;a++){let o=i[a];if(!o.alive||o.d<e-20||o.d>t+20)continue;let s=o.k===void 0?1:o.k;ic.set(o.x,o.y,-o.d),rc.setFromAxisAngle(oc,o.rot),o.rx&&rc.multiply($c.setFromAxisAngle(el,o.rx)),ac.set(o.sx*s,o.sy*s,o.sz*s),nc.compose(ic,rc,ac),n.setMatrixAt(r,nc),n.setColorAt(r,cc.setHex(o.color)),r++}n.count=r,n.visible=r>0,n.instanceMatrix.needsUpdate=!0,n.instanceColor&&(n.instanceColor.needsUpdate=!0)}renderPoles(e){let t=this.poleMesh,n=e-this.behind*.6,r=e+Math.min(this.ahead,340),i=0;for(let e=Math.ceil(n/14)*14;e<r&&i<94&&!(this.tz&&e>this.lvl.dF);e+=14){let n=this.scaleAtD(e),r=this.halfWidth(e);for(let a=0;a<2;a++){let o=a?1:-1,s=o*(r+.6);ic.set(s,this.groundY(s,e),-e),rc.identity(),ac.set(n,n,n),nc.compose(ic,rc,ac),t.setMatrixAt(i,nc),t.setColorAt(i,o<0?this.poleA:this.poleB),i++}}t.count=i,t.visible=i>0,t.instanceMatrix.needsUpdate=!0,t.instanceColor&&(t.instanceColor.needsUpdate=!0)}query(e,t,n,r){r.length=0;let i=this.statics,a=n+this.maxPropR,o=ll(i,t+a);for(let s=ll(i,t-a);s<o;s++){let t=i[s];t.alive&&Math.abs(t.x-e)<n+t.r&&r.push(t)}let s=this.movers;for(let i=0;i<s.length;i++){let a=s[i];a.alive&&Math.abs(a.d-t)<n+a.r&&Math.abs(a.x-e)<n+a.r&&r.push(a)}return r}spawnChunk(e,t,n){let r=0;for(let e of this.movers)e.move===99&&e.alive&&e.d>t-40&&r++;if(r>=110)return null;let i=this.halfWidth(t),a={type:`chunk`,def:this.chunkDef,x:z(e,-i+1,i-1),d:t,y:0,rot:0,s:n,r:n,h:n*2,tier:0,kind:`chunk`,mass:Tt.chunk*n*n*n*20,alive:!0,decor:!1,move:99,m:null,ox:e,od:t,vx:0,vd:0,phase:0,tonK:1,id:0};return a.y=this.footY(a)-.05,this.movers.push(a),a}spawnRoller(e,t,n,r,i){let a=this.lib.rival_ball;if(!a)return null;let o=this.add(`rival_ball`,e,t,{s:z(n/a.radius,.2,40),rot:0,move:55,tonK:2});return o?(o.enemy={id:`roll`,name:`TOP`,ai:`roll`,rival:!0,roll:!0,boss:!1,hp:1,max:1,spd:0,cd:0,hitCd:0,kbD:0,kbX:0,flash:0,woke:!0,tint:[1,1,1],rcd:0,vx:r,vd:i},o.tint=o.enemy.tint,o.ox=e,o.od=t,this.enemies.push(o),o):null}kill(e){e.alive=!1}dispose(){this.scene.remove(this.group);let e=new Set;for(let t in this.lib)t!==`chunk`&&e.add(this.lib[t].geometry);this.rubbleMesh&&e.add(this.rubbleMesh.geometry),this.group.traverse(t=>{if(t.isSprite){t.material.map?.dispose(),t.material.dispose();return}t.isMesh&&(t.isInstancedMesh&&t.dispose(),e.has(t.geometry)||t.geometry.dispose(),t.material&&!Uc.has(t.material)&&!Vc.includes(t.material)&&(t.material.map?.dispose(),t.material.dispose()))}),this.chunks.clear(),delete this.lib.chunk}},Yc=new pt,Xc=new A,Zc=new A,Qc=new j,$c=new xe,el=new j(1,0,0),tl={ice:[12573943,14216447],wall:[13220006,11573894],big:[16777215,15853256]},nl=[1,1,1],rl=[.62,.68,.8],il=[.7,.9,1.15];function al(e,n,r){n=t(n);let i=e.userData.cv,a=i.getContext(`2d`),o=i.width;a.clearRect(0,0,o,96),a.fillStyle=`rgba(20,28,48,0.78)`,a.beginPath(),a.moveTo(26,4),a.lineTo(o-4-26,4),a.quadraticCurveTo(o-4,4,o-4,26),a.lineTo(o-4,66),a.quadraticCurveTo(o-4,92,o-4-26,92),a.lineTo(26,92),a.quadraticCurveTo(4,92,4,66),a.lineTo(4,26),a.quadraticCurveTo(4,4,26,4),a.closePath(),a.fill(),a.lineWidth=5,a.strokeStyle=r,a.stroke();let s=54;for(a.font=`800 `+s+`px system-ui, -apple-system, Segoe UI, sans-serif`;s>26&&a.measureText(n).width>o-50;)s-=2,a.font=`800 `+s+`px system-ui, -apple-system, Segoe UI, sans-serif`;a.textAlign=`center`,a.textBaseline=`middle`,a.fillStyle=`#ffffff`,a.fillText(n,o/2,52),e.material.map.needsUpdate=!0}function ol(e){if(e>=10)return String(Math.round(e));let t=(Math.round(e*10)/10).toFixed(1).replace(/\.0$/,``);return i()===`en`?t:t.replace(`.`,`,`)}function sl(e,t){let n=[],r=[],i=new A,a=new pt,o=new re;for(let t of e){let e=t.g.index?t.g.toNonIndexed():t.g.clone();a.compose(ic.set(t.x,t.y,t.z),rc.setFromEuler(o.set(t.rx||0,0,0)),ac.set(1,1,1)),e.applyMatrix4(a);let s=e.attributes.position.array;i.setHex(t.c);for(let e=0;e<s.length;e+=3)n.push(s[e],s[e+1],s[e+2]),r.push(i.r,i.g,i.b);e.dispose(),t.g.dispose()}let s=new Re;s.setAttribute(`position`,new fe(n,3)),s.setAttribute(`color`,new fe(r,3));let c=new xt(s,t);return c.frustumCulled=!1,c}var cl=e=>e.install(Jc,{kit:on,clamp:z,lerp:lc,ROW:pc,LAD_W:xc,ROAD_MAT:zc,MOVE_WANDER:2});e(()=>import(`./townbuild-9uxu8tqN.js`).then(cl),__vite__mapDeps([0,1,2,3,4,5,6]),import.meta.url).catch(e=>console.warn(e));function ll(e,t){let n=0,r=e.length;for(;n<r;){let i=n+r>>1;e[i].d<t?n=i+1:r=i}return n}function ul(e,t){let n=e.length;for(e.push(t);n>0&&e[n-1].d>t.d;)e[n]=e[n-1],n--;e[n]=t}function dl(e){let t=e.attributes.color;if(!t)return new A(13421772);let n=0,r=0,i=0;for(let e=0;e<t.count;e++)n+=t.getX(e),r+=t.getY(e),i+=t.getZ(e);return new A(n/t.count,r/t.count,i/t.count)}var fl=28,pl=22,ml=new j,hl=new xe,gl=new xe,_l=new pt,vl=new j,yl=new j(0,1,0),bl=new j,xl=[10475775,8060826,16765498,16747050,16735472],Sl=null,Cl=class{constructor(t,n,r){this.lib=n,this.material=r,this.group=new ye,this.spin=new ye,this.group.add(this.spin),t.add(this.group),this._ownGeo=Dl(),this._ownMat=Yt(new h({vertexColors:!0,flatShading:!0}),{snow:!0}),this.snow=new xt(this._ownGeo,this._ownMat),this.spin.add(this.snow),this.rim=new xt(new O(1.012,3),new be({transparent:!0,depthWrite:!1,vertexShader:`varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,fragmentShader:`varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 3.0); float sh = clamp(-vN.y * 0.6, 0.0, 0.34); gl_FragColor = vec4(0.11, 0.24, 0.41, clamp(max(f * 1.25, sh), 0.0, 0.85)); }`})),this.rim.visible=!1,this.rim.renderOrder=3,this.rim.frustumCulled=!1,this.snow.add(this.rim),Sl||(Sl=xl.map((e,t)=>new S(1.14,1.3,40,1,0,Math.PI*2*(t+1)/5).rotateX(-Math.PI/2))),this.badge=new xt(Sl[0],new Ie({color:xl[0],transparent:!0,opacity:.8,depthWrite:!1,side:2,forceSinglePass:!0})),this.badge.visible=!1,this.badge.frustumCulled=!1,this.badge.renderOrder=2,this.group.add(this.badge),this.face=null,this.eyes=null,this.ids=null,this._fp=new j,this._ft=performance.now(),this._fa=0,this._nap=0,this._fpk=0,this.fsIn=0,e(()=>import(`./ballface-HWkDoNrl.js`).then(e=>{this._dead||(this.face=new e.BallFace(1),this.ids=e.ID,this.eyes=this.face.mesh,this.eyes.onBeforeRender=(e,t,n)=>this.faceFrame(n),t.add(this.eyes),this.applyScale())}),__vite__mapDeps([7,1]),import.meta.url).catch(()=>{}),this._bl=0,this._bt=0,this.pp=0,this.pv=0,this.sq=0,this.sqv=0,this.hopY=0,this.hopV=0,this.hopping=!1,this.onHopLand=null,this.visK=1,this.visT=1,this.stuck={},this.stuckT=0,this.riders=[],this.flee=[],this.rt=0,this.reset(.55)}reset(e){this.r=e,this.x=0,this.d=0,this.y=0,this.vx=0,this.vy=0,this.speed=0,this.airborne=!1,this.airTime=0,this.spin.quaternion.identity();for(let e of Object.keys(this.stuck))this.dropSlot(e);this.pp=0,this.pv=0,this.sq=0,this.sqv=0,this.hopY=0,this.hopV=0,this.hopping=!1,this.visK=1,this.visT=1,this.setRiders(0);for(let e of this.flee)e.m.parent&&e.m.parent.remove(e.m);this.flee.length=0,this.applyScale(),this.group.scale.set(1,1,1)}dispose(){for(let e of Object.keys(this.stuck))this.dropSlot(e);this.setRiders(0);for(let e of this.flee)e.m.parent&&e.m.parent.remove(e.m);this.flee.length=0,this.group.parent&&this.group.parent.remove(this.group),this._dead=!0,this.eyes?.removeFromParent(),this.snow.geometry===this._ownGeo&&this._ownGeo.dispose(),this.snow.material===this._ownMat&&this._ownMat.dispose(),this.badge.material.dispose(),this.face?.dispose()}riderN(){return this.riders.length}setRiders(e){for(;this.riders.length>e;)this.group.remove(this.riders.pop());for(;this.riders.length<e;){let e=El();this.group.add(e),this.riders.push(e)}}dropRider(){let e=this.riders.pop();if(!e)return;this.group.remove(e);let t=this.group.parent;if(!t)return;e.position.copy(this.group.position).add(ml.set(e.userData.ox*this.r,this.r*.95,0)),e.scale.setScalar(e.userData.sc),t.add(e);let n=e.userData.ox<0?-1:e.userData.ox>0?1:Math.random()<.5?-1:1;this.flee.push({m:e,vx:n*(5+Math.random()*2),vy:5,vz:-this.speed*.2,t:0,gy:this.y-this.r*.9,s0:e.userData.sc})}applyScale(){this.snow.scale.setScalar(this.r*(1+this.pp)*this.visK),this.eyes&&(this.eyes.visible=this.snow.material?.userData?.skinId===`classic`)}emote(e,t=1,n=1){let r=this.ids?.[e];r!==void 0&&this.face.emote(0,r,t,n)}faceFrame(e){let t=this.eyes,n=this.group,r=this.face,i=this.ids,a=performance.now(),o=Math.min(.05,(a-this._ft)/1e3);this._ft=a;let s=n.visible&&!!n.parent,c=this.snow.scale,l=n.scale;if(!s){t.scale.setScalar(1e-6),t.updateMatrixWorld();return}ml.copy(n.position);let u=e.matrixWorld.elements,d=((ml.x-this._fp.x)*u[0]+(ml.y-this._fp.y)*u[1]+(ml.z-this._fp.z)*u[2])/Math.max(o,.001);this._fp.copy(ml);let f=o>0?Math.max(-1,Math.min(1,d/7)):0,p=Math.max(this.speed,this.fsIn);this.fsIn=0;let m=this.airborne;this._fa=m?this._fa+o:0;let h=1-l.y;this.pp>.03&&this.pv>0&&this._fpk<=0?(r.emote(0,i.yum,.55,1),this._fpk=.4):this._fpk-=o;let g=this.rim.visible&&p<.5;this._nap=g&&!this.hopping?this._nap+o:0;let _=g?this.hopping?i.happy:this._nap>14?i.sleepy:i.idle:this._fa>.4?i.wow:h>.16?i.effort:p>26?i.determined:i.idle;r.step(0,o,_,f,0),r.place(0,0,0,0,1,1,1,null),t.position.copy(ml),t.up.set(0,1,0).applyQuaternion(e.quaternion),t.lookAt(e.position);let v=1-Math.min(.5,c.x*l.x/Math.max(.001,e.position.distanceTo(ml)));t.position.lerpVectors(e.position,ml,v),t.scale.copy(c).multiply(l).multiplyScalar(v),t.updateMatrixWorld()}punch(e){this.pv+=e*45}squash(e){this.sqv+=e*40}bounce(e=7.5){this.hopV=e,this.hopping=!0,this.sqv-=5}setVisual(e){this.visT=e}tick(e){let t=Math.min(e,.033);if((this.pp!==0||this.pv!==0)&&(this.pv+=(-1024*this.pp-20.48*this.pv)*t,this.pp+=this.pv*t,Math.abs(this.pp)<1e-4&&Math.abs(this.pv)<.001&&(this.pp=0,this.pv=0)),(this.sq!==0||this.sqv!==0)&&(this.sqv+=(-676*this.sq-17.68*this.sqv)*t,this.sq+=this.sqv*t,this.sq=Math.max(-.35,Math.min(.5,this.sq)),Math.abs(this.sq)<.001&&Math.abs(this.sqv)<.01&&(this.sq=0,this.sqv=0)),this.hopping&&(this.hopV-=24*t,this.hopY+=this.hopV*t,this.hopY<=0&&this.hopV<0)){let e=-this.hopV;this.hopY=0,this.hopV=0,this.hopping=!1,this.sqv+=2.4+e*.5,this.onHopLand&&this.onHopLand(e)}this.visK!==this.visT&&(this.visK+=(this.visT-this.visK)*Math.min(1,e*6),Math.abs(this.visT-this.visK)<.002&&(this.visK=this.visT)),this.applyScale(),this.tickBadge(e),this.tickRiders(e)}tickBadge(e){let t=this.snow.material&&this.snow.material.userData,n=this.badge,r=t&&t.level>0?Math.min(5,t.level|0):0;r!==this._bl&&(this._bl=r,n.visible=r>0,r&&(n.geometry=Sl[r-1],n.material.color.setHex(xl[r-1]))),r&&(this._bt+=e,n.rotation.y+=e*(.8+.3*r),n.scale.setScalar(this.r*this.visK*(1+.04*Math.sin(this._bt*4))),n.position.y=-this.r*this.visK*.35,n.material.opacity=.55+.05*r)}tickRiders(e){this.rt+=e;let t=this.r*this.visK,n=Math.max(.3,Math.min(2.4,.3*this.r+.15));for(let r=0;r<this.riders.length;r++){let i=this.riders[r],a=i.userData,o=wl[r];a.pop=Math.min(1,a.pop+e*5),a.ox=o[0];let s=Math.abs(Math.sin(this.rt*6+r*2.1))*.22*n;i.position.set(o[0]*t,o[1]*t*.97+s+(1-a.pop)*n,o[2]*t),a.sc=n*(.6+.4*a.pop),i.scale.set(a.sc*(1+.06*Math.sin(this.rt*12+r)),a.sc*(1-.06*Math.sin(this.rt*12+r)),a.sc),i.rotation.y=Math.sin(this.rt*3+r)*.35}for(let t=this.flee.length-1;t>=0;t--){let n=this.flee[t],r=Math.min(e,.033);n.t+=r,n.vy-=24*r,n.m.position.x+=n.vx*r,n.m.position.y+=n.vy*r,n.m.position.z+=n.vz*r,n.m.position.y<n.gy&&(n.m.position.y=n.gy,n.vy=n.t<1.2?3.5:0),n.m.scale.setScalar(n.s0*Math.max(0,1-Math.max(0,n.t-1.4)/.8)),n.m.rotation.y+=r*9,n.t>2.2&&(n.m.parent&&n.m.parent.remove(n.m),this.flee.splice(t,1))}}setRadius(e,t=!1){this.r=e,this.applyScale(),t||this.bury()}roll(e,t){let n=Math.hypot(e,t);n<1e-5||(bl.set(-t,0,-e).normalize(),hl.setFromAxisAngle(bl,n/(this.r*this.visK)),this.spin.quaternion.premultiply(hl))}rollAxis(e,t){Math.abs(t)<1e-6||(hl.setFromAxisAngle(e,t),this.spin.quaternion.premultiply(hl))}sync(){let e=1-this.sq,t=1+this.sq*.55,n=this.r*this.visK;this.group.position.set(this.x,this.y+this.hopY-n*(1-e),-this.d),(e!==1||this.group.scale.y!==1)&&this.group.scale.set(t,e,t)}stick(e,t,n,r=.6){let i=this.stuck[e.name];if(!i){if(Object.keys(this.stuck).length>=pl){let e=null;for(let t in this.stuck)(!e||this.stuck[t].t<this.stuck[e].t)&&(e=t);e&&this.dropSlot(e)}let t=new Oe(e.geometry,this.material,fl);t.count=0,t.frustumCulled=!1,this.spin.add(t),i=this.stuck[e.name]={mesh:t,items:[],t:0}}i.t=++this.stuckT,ml.copy(t).sub(this.group.position),ml.lengthSq()<1e-6&&ml.set(Math.random()-.5,1,Math.random()-.5),ml.normalize(),ml.y=Math.abs(ml.y)*.6+.35,ml.z=Math.abs(ml.z)*.5+.3,ml.x+=(Math.random()-.5)*.6,ml.normalize(),gl.copy(this.spin.quaternion).invert(),ml.applyQuaternion(gl);let a=n*r,o=this.r*.78,s={px:ml.x*o,py:ml.y*o,pz:ml.z*o,q:new xe().setFromUnitVectors(yl,ml),s:a,top:o+e.height*a*.8};hl.setFromAxisAngle(yl,Math.random()*Math.PI*2),s.q.multiply(hl),bl.set(Math.random()-.5,0,Math.random()-.5).normalize(),hl.setFromAxisAngle(bl,(Math.random()-.5)*.9),s.q.multiply(hl),i.items.length>=fl&&i.items.shift(),i.items.push(s),this.writeSlot(i)}dropSlot(e){let t=this.stuck[e];t&&(this.spin.remove(t.mesh),t.mesh.dispose(),delete this.stuck[e])}bury(){let e=this.r*1.02;for(let t in this.stuck){let n=this.stuck[t],r=n.items,i=0;for(let t=0;t<r.length;t++)r[t].top>e&&(r[i++]=r[t]);i!==r.length&&(r.length=i,this.writeSlot(n))}}writeSlot(e){let{mesh:t,items:n}=e;for(let e=0;e<n.length;e++){let r=n[e];ml.set(r.px,r.py,r.pz),vl.setScalar(r.s),_l.compose(ml,r.q,vl),t.setMatrixAt(e,_l)}t.count=n.length,t.instanceMatrix.needsUpdate=!0}stuckCount(){let e=0;for(let t in this.stuck)e+=this.stuck[t].items.length;return e}},wl=[[0,1,.05],[-.52,.85,.1],[.52,.85,.1]],Tl=null;function El(){Tl||(Tl={sph:new Ee(1,10,8),cone:new yt(.12,.5,6),hat:new p(.38,.38,.5,8),white:new h({color:16777215}),orange:new h({color:16747039}),dark:new h({color:2832999})});let e=new ye,t=new xt(Tl.sph,Tl.white);t.scale.setScalar(.5),t.position.y=.5;let n=new xt(Tl.sph,Tl.white);n.scale.setScalar(.36),n.position.y=1.2;let r=new xt(Tl.cone,Tl.orange);r.rotation.x=Math.PI/2,r.position.set(0,1.2,.4),r.scale.setScalar(.8);let i=new xt(Tl.hat,Tl.dark);return i.position.y=1.62,i.scale.set(.8,.6,.8),e.add(t,n,r,i),e.userData={ox:0,sc:1,pop:0},e}function Dl(){let e=new O(1,3),t=e.attributes.position,n=new Float32Array(t.count*3),r=new A(16777215),i=new A(13624055),a=new A,o=new j;for(let e=0;e<t.count;e++){o.fromBufferAttribute(t,e).normalize();let s=Math.sin(o.x*5.1+o.y*2.3)*Math.sin(o.z*4.3-o.x*1.7)+Math.sin(o.y*7.7+o.z*3.1)*.5;o.multiplyScalar(1+s*.045),t.setXYZ(e,o.x,o.y,o.z),a.copy(r).lerp(i,Math.max(0,s)*.6),n[e*3]=a.r,n[e*3+1]=a.g,n[e*3+2]=a.b}return e.setAttribute(`color`,new ut(n,3)),e.computeVertexNormals(),e}var Ol={value:new Ae},kl={value:1};function Al(e){return e}function jl(e,t=3.5,n=6,r=.6){if(!e||e.__nearCut)return e;e.__nearCut=!0,e.__nc={near:t,far:n,steep:r};let i=e.onBeforeCompile;e.onBeforeCompile=(a,o)=>{i&&i.call(e,a,o),a.uniforms.uNcOn=kl,a.vertexShader=a.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vNcP;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vNcP = mvPosition.xyz;`),a.fragmentShader=a.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vNcP; uniform float uNcOn;`).replace(`void main() {`,`void main() {
  if (uNcOn > 0.5 && -vNcP.z < ${n.toFixed(2)}) {
    vec3 ncN = normalize(cross(dFdx(vNcP), dFdy(vNcP)));
    if (abs(ncN.y) < ${r.toFixed(2)} && clamp((-vNcP.z - ${t.toFixed(2)}) / ${(n-t).toFixed(2)}, 0.0, 1.0) <= fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;
  }`)};let a=e.customProgramCacheKey?e.customProgramCacheKey.bind(e):null;return e.customProgramCacheKey=()=>(a?a():``)+`|nearcut`+t+n+r,e.needsUpdate=!0,e}var Ml={on:!1,x:0,y:0,d:1,ry:.1,r:.5,th:.6,st:``,hy:0,vy:0,vs:0,asp:.46,w:new Float32Array(25),sx:new Float32Array(25),sy:new Float32Array(25),what:``},Nl=new s,Pl=new j,Fl={x:0,y:0},Il=[],Ll=[],Rl=e=>{for(let t=e;t;t=t.parent)if(t.name===`obstacles`)return!0;return!1};function zl(e,t,n){let r=Ml;Il.length=0,Ll.length=0,e.traverseVisible(e=>{if((e.isMesh||e.isPoints&&e.geometry.attributes.size&&e.geometry.attributes.alpha)&&e.material&&!e.material.polygonOffset){for(let t=e;t;t=t.parent)if(t===n)return;Il.push(e),Ll.push(Rl(e))}}),t.updateMatrixWorld(),t.matrixWorldInverse.copy(t.matrixWorld).invert(),Pl.copy(n.position).applyMatrix4(t.matrixWorldInverse),r.d=-Pl.z,Pl.applyMatrix4(t.projectionMatrix),r.x=Pl.x,r.y=Pl.y,r.asp=t.aspect,r.th=Math.tan(t.fov*.00872665),r.ry=r.r/(r.d*r.th),r.hy=Math.tan(Math.asin(t.matrixWorld.elements[9]))/Math.tan(t.fov*.00872665);let i=0,a=r.ry,o=r.asp>0?r.asp:1,s=t.position.distanceTo(n.position);r.what=``;let c=0;for(let e=0;e<3;e++)for(let n=0,l=e?e===1?8:16:1;n<l&&i<25;n++,i++){let u=e===0?0:e===1?.5:.95,d=n/l*6.2832;Fl.x=r.x+Math.cos(d)*u*a*o,Fl.y=r.y+Math.sin(d)*u*a,r.sx[i]=Fl.x,r.sy[i]=Fl.y,Nl.setFromCamera(Fl,t),Nl.far=s+2;let f=1,p=``,m=1;for(let e=0;e<Il.length;e++){let n=Il[e],i=n.material,a=i.__nf;if(n.isPoints){let e=n.geometry.attributes.position,a=n.geometry.attributes.size,s=n.geometry.attributes.alpha,c=i.uniforms.uScale.value;for(let n=0;n<e.count;n++){if(s.array[n]<.05)continue;Pl.set(e.array[n*3],e.array[n*3+1],e.array[n*3+2]).applyMatrix4(t.matrixWorldInverse);let i=-Pl.z;if(i<.5||i>r.d-.4)continue;let l=Math.min(a.array[n]*c/i,256)*.5/(innerHeight*.5);Pl.applyMatrix4(t.projectionMatrix),Math.hypot((Pl.x-Fl.x)*o,Pl.y-Fl.y)<l*.65&&(m*=1-s.array[n]*.5)}continue}let s=Nl.intersectObject(n,!1);if(!s.length)continue;let c=s[0];Pl.copy(c.point).applyMatrix4(t.matrixWorldInverse);let l=-Pl.z;if(l>r.d-.4||Ll[e]&&r.d-l<r.vs*.5+.4)continue;let u=i.transparent?i.opacity:1;if(a){let e=1;c.distance<a.far&&(e=Math.min(1,Math.max(0,(c.distance-a.near)/(a.far-a.near)))),e=Math.min(e,Math.min(1,Math.max(0,(Math.hypot((Fl.x-r.x)*o,Fl.y-r.y)-Math.max(a.R,r.ry*1.05))/a.W))),Fl.y<-.4&&l<14&&(e=Math.min(e,a.A)),u*=e}u>.02&&(f*=1-u,p=(n.parent?.name||n.name||i.type)+``)}m<.5&&(f*=m,p=`mist`),r.w[i]=1-f,r.w[i]>c&&(c=r.w[i],r.what=p)}return r.w}var Bl=700,Vl=90,Hl=24,Ul=Math.PI*2,Wl=typeof window<`u`&&window.innerHeight||844;typeof window<`u`&&window.addEventListener&&window.addEventListener(`resize`,()=>{Wl=window.innerHeight||Wl});var Gl=300,Kl=7,ql=32,Jl=22,Yl=56,Xl=.32,Zl=1.4,Ql=10,$l=`.fxfl{position:fixed;left:0;top:0;z-index:30;pointer-events:none;opacity:0;font:900 22px/1 system-ui,sans-serif;white-space:nowrap;text-shadow:0 2px 0 rgba(0,0,0,.45),0 0 6px rgba(0,0,0,.35);will-change:transform,opacity;animation-duration:.85s;animation-timing-function:ease-out;animation-fill-mode:forwards}
@keyframes fxflA{0%{opacity:0;transform:translate(-50%,-30%) scale(.6)}15%{opacity:1;transform:translate(-50%,-70%) scale(1.25)}100%{opacity:0;transform:translate(-50%,-230%) scale(1)}}
@keyframes fxflB{0%{opacity:0;transform:translate(-50%,-30%) scale(.6)}15%{opacity:1;transform:translate(-50%,-70%) scale(1.25)}100%{opacity:0;transform:translate(-50%,-230%) scale(1)}}
@keyframes fxpopA{0%{transform:scale(1)}35%{transform:scale(1.28)}100%{transform:scale(1)}}
@keyframes fxpopB{0%{transform:scale(1)}35%{transform:scale(1.28)}100%{transform:scale(1)}}`,eu=new Float32Array(360).map((e,t)=>t&2&&!(t&1)?1:0);function tu(){let e=new Uint8Array(128);for(let t=0;t<32;t++){let n=Math.sin(Math.PI*(t+.5)/32),r=Math.round(255*n**.8);e.set([r,r,r,255],t*4)}let t=new y(e,32,1);return t.magFilter=t.minFilter=ct,t.wrapS=He,t.needsUpdate=!0,t}var nu=e=>e<0?0:e>1?1:e,ru=e=>nu((e-Kl)/33),iu=(e,t)=>ql*ru(e)*(.6+.4*nu(t/1.5)),au=e=>{let t=nu((e-Jl)/30);return t*t*(3-2*t)},ou=`
uniform vec3 uDir;
uniform float uLen;
uniform float uBox;
uniform float uHalfW;
uniform float uAspect;
uniform float uK;
uniform vec3 uBall;
uniform float uBallR;
attribute vec2 aCorner;
attribute float aRnd;
varying float vA;
varying float vT;
void main() {
  vT = aCorner.x;
  vA = 0.0;
  vec3 e = vec3( uBox, uBox * 0.6, uBox );
  vec3 centre = cameraPosition + uDir * ( uBox * 0.6 );
  vec3 q = mod( position * ( 2.0 * e ) - centre + e, 2.0 * e ) - e;
  vec3 p0 = centre + q;
  vec3 p1 = p0 + uDir * ( uLen * ( 0.6 + 0.8 * aRnd ) );
  vec4 v0 = viewMatrix * vec4( p0, 1.0 );
  vec4 v1 = viewMatrix * vec4( p1, 1.0 );
  if ( v0.z > -0.8 || v1.z > -0.8 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
  vec4 c0 = projectionMatrix * v0;
  vec4 c1 = projectionMatrix * v1;
  vec2 asp = vec2( uAspect, 1.0 );
  vec2 d = ( c1.xy / c1.w - c0.xy / c0.w ) * asp;
  float dl = length( d );
  vec2 dn = dl > 0.00001 ? d / dl : vec2( 1.0, 0.0 );
  vec4 c = aCorner.x < 0.5 ? c0 : c1;
  vec2 ndc = c.xy / c.w + vec2( -dn.y, dn.x ) / asp * ( aCorner.y * uHalfW );
  gl_Position = vec4( ndc * c.w, c.z, c.w );
  // opacity: nothing on the lens, nothing at the box edges (the wrap), nothing across the camera -> ball line of sight
  float dCam = length( p0 - cameraPosition );
  vec3 ab = uBall - cameraPosition;
  float tt = clamp( dot( p0 - cameraPosition, ab ) / max( dot( ab, ab ), 0.001 ), 0.0, 1.0 );
  float dLos = length( p0 - ( cameraPosition + ab * tt ) );
  float edge = max( max( abs( q.x ) / e.x, abs( q.y ) / e.y ), abs( q.z ) / e.z );
  vA = uK * ( 0.35 + 0.65 * aRnd ) * smoothstep( 3.0, 9.0, dCam ) * ( 1.0 - smoothstep( uBox, uBox * 1.6, dCam ) )
     * smoothstep( uBallR * 1.5 + 1.5, uBallR * 1.5 + 5.0, dLos ) * ( 1.0 - smoothstep( 0.72, 1.0, edge ) );
}
`,su=`
uniform vec3 uTint;
varying float vA;
varying float vT;
void main() {
  float a = vA * ( 1.0 - vT );
  if ( a < 0.004 ) discard;
  gl_FragColor = vec4( uTint, a );
}
`,cu=new pt,lu=new xe,uu=new j,du=new j,fu=new A,pu=new A,mu={r:0,g:0,b:0},hu=new A(1,1,1),gu=class{constructor(e,t,n=null){this.scene=e,this.world=t,this.camera=n;let r=new O(1,0),i=Al(Yt(new h({flatShading:!0})));this.parts=new Oe(r,i,Bl),this.parts.instanceMatrix.setUsage(N),this.parts.frustumCulled=!1,this.parts.count=0;for(let e=0;e<Bl;e++)this.parts.setColorAt(e,fu.setRGB(1,1,1));e.add(this.parts),this.px=new Float32Array(Bl*3),this.pv=new Float32Array(Bl*3),this.life=new Float32Array(Bl),this.maxLife=new Float32Array(Bl),this.size=new Float32Array(Bl),this.spinA=new Float32Array(Bl),this.asp=new Float32Array(Bl*3).fill(1),this.n=0,this.axis=new j(.3,1,.5).normalize(),this._shk=0,this._st=0,this.shakeOff={x:0,y:0};let a=new Re;this.trailPos=new Float32Array(540),a.setAttribute(`position`,new ut(this.trailPos,3).setUsage(N)),this.trailCol=new Float32Array(540).fill(1),a.setAttribute(`color`,new ut(this.trailCol,3));let o=[];for(let e=0;e<89;e++){let t=e*2;o.push(t,t+1,t+2,t+1,t+3,t+2)}a.setIndex(o),a.setAttribute(`uv`,new ut(eu,2)),this.trail=new xt(a,new Ie({color:12375022,transparent:!0,opacity:.75,depthWrite:!1,alphaMap:tu(),polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:2,forceSinglePass:!0})),this.trail.frustumCulled=!1,e.add(this.trail),this.trailPts=[],this.trailAcc=0;let s=document.createElement(`canvas`);s.width=s.height=64;let c=s.getContext(`2d`),l=c.createRadialGradient(32,32,4,32,32,32);l.addColorStop(0,`rgba(20,40,95,0.9)`),l.addColorStop(.55,`rgba(20,40,95,0.55)`),l.addColorStop(1,`rgba(20,40,95,0)`),c.fillStyle=l,c.fillRect(0,0,64,64),this.shadow=new xt(new pe(1,1).rotateX(-Math.PI/2),new Ie({map:new it(s),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4})),this.shadow.frustumCulled=!1,e.add(this.shadow);let u=Gl;this.mN=u,this.mPos=new Float32Array(u*3),this.mVel=new Float32Array(u*3),this.mCol=new Float32Array(u*3),this.mLife=new Float32Array(u),this.mMax=new Float32Array(u),this.mSize=new Float32Array(u),this.mSizeAttr=new Float32Array(u),this.mAlpha=new Float32Array(u),this.mKeep=new Uint8Array(u),this.mHead=0,this.mAlive=0,this.mDirty=!1;let d=new Re;d.setAttribute(`position`,new ut(this.mPos,3).setUsage(N)),d.setAttribute(`color`,new ut(this.mCol,3).setUsage(N)),d.setAttribute(`size`,new ut(this.mSizeAttr,1).setUsage(N)),d.setAttribute(`alpha`,new ut(this.mAlpha,1).setUsage(N)),this.mist=new f(d,new be({transparent:!0,depthWrite:!1,uniforms:{uScale:{value:400}},vertexShader:`
        attribute float size; attribute float alpha; attribute vec3 color;
        varying float vA; varying vec3 vC; uniform float uScale;
        void main() {
          vA = alpha; vC = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = min(size * uScale / max(0.5, -mv.z), 256.0);   // (a puff right at the lens would be a full-screen fill)
          gl_Position = projectionMatrix * mv;
        }`,fragmentShader:`
        varying float vA; varying vec3 vC;
        void main() {
          vec2 d = gl_PointCoord - 0.5;
          float r = dot(d, d) * 4.0;
          float a = vA * (1.0 - smoothstep(0.0, 1.0, r)) * (0.7 + 0.3 * (1.0 - r));   // (smoothstep with edge0 > edge1 is undefined in GLSL ES)
          if (a < 0.01) discard;
          gl_FragColor = vec4(vC, a);
        }`})),this.mist.frustumCulled=!1,this.mistNear=0,e.add(this.mist),this.speed=0,this._kp=new j,this._kv=new j,this._kReady=!1,this._ka=0,this._sk=0,this._ss=1,this._sc=new A,this.streaks=this._buildStreaks(),e.add(this.streaks),this._fl=null,this._flStyle=null,this._flI=0,this._flA=0,this._popA=0}_buildStreaks(){let e=Yl,t=new Float32Array(672),n=new Float32Array(448),r=new Float32Array(224),i=new Uint16Array(336),a=12345,o=()=>(a=Math.imul(a,1664525)+1013904223>>>0)/4294967296;for(let a=0;a<e;a++){let e=o(),s=o(),c=o(),l=o();for(let i=0;i<4;i++){let o=a*4+i;t[o*3]=e,t[o*3+1]=s,t[o*3+2]=c,n[o*2]=i>>1,n[o*2+1]=i&1?1:-1,r[o]=l}let u=a*4;i.set([u,u+1,u+2,u+1,u+3,u+2],a*6)}let s=new Re;s.setAttribute(`position`,new ut(t,3)),s.setAttribute(`aCorner`,new ut(n,2)),s.setAttribute(`aRnd`,new ut(r,1)),s.setIndex(new ut(i,1));let c=new xt(s,new be({vertexShader:ou,fragmentShader:su,uniforms:{uDir:{value:new j(0,0,-1)},uLen:{value:2},uBox:{value:24},uHalfW:{value:.002},uAspect:{value:.5},uK:{value:0},uBall:{value:new j},uBallR:{value:1},uTint:{value:new A(1,1,1)}},transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0}));return c.frustumCulled=!1,c.renderOrder=4,c.visible=!1,c}puff(e,t,n,r,i,a,o,s,c=16777215,l=.55,u=0){let d=this.mHead;this.mHead=(this.mHead+1)%this.mN,this.mLife[d]>0||this.mAlive++;let f=typeof c==`number`?fu.setHex(c):c;this.mPos[d*3]=e,this.mPos[d*3+1]=t,this.mPos[d*3+2]=n,this.mVel[d*3]=r,this.mVel[d*3+1]=i,this.mVel[d*3+2]=a,this.mCol[d*3]=f.r,this.mCol[d*3+1]=f.g,this.mCol[d*3+2]=f.b,this.mLife[d]=this.mMax[d]=s,this.mSize[d]=o,this.mAlpha[d]=l,this.mKeep[d]=u,this.mBase=this.mBase||new Float32Array(this.mN),this.mBase[d]=l}updateMist(e,t){if(!this.mAlive&&(this.mistNear-=this.mistNear*Math.min(1,e*4),!this.mDirty))return;let n=this.mN,r=t&&t.group?t.group.position:null,i=t&&t.r||1,a=i*3+6,o=0,s=n,c=-1,l=Ml.on&&this.camera?this.camera.matrixWorldInverse.elements:null,u=Math.exp(-2.2*e),d=null;if(!l&&r&&this.camera){let e=this.camera.matrixWorldInverse.elements,t=-(e[2]*r.x+e[6]*r.y+e[10]*r.z+e[14]);t>.5&&(d=this._lv||(this._lv={e:null,x:0,y:0,z:0,r:0}),d.e=e,d.z=t,d.r=i*1.05/t,d.x=(e[0]*r.x+e[4]*r.y+e[8]*r.z+e[12])/t,d.y=(e[1]*r.x+e[5]*r.y+e[9]*r.z+e[13])/t)}for(let t=0;t<n;t++){if(this.mLife[t]<=0){this.mAlpha[t]!==0&&(this.mAlpha[t]=0,this.mSizeAttr[t]=0,t<s&&(s=t),c=t);continue}if(t<s&&(s=t),c=t,this.mLife[t]-=e,this.mLife[t]<=0){this.mAlive--,this.mAlpha[t]=0,this.mSizeAttr[t]=0;continue}let n=1-this.mLife[t]/this.mMax[t],i=t*3;this.mVel[i]*=u,this.mVel[i+1]=this.mVel[i+1]*u+.6*e,this.mVel[i+2]*=u,this.mPos[i]+=this.mVel[i]*e,this.mPos[i+1]+=this.mVel[i+1]*e,this.mPos[i+2]+=this.mVel[i+2]*e,this.mSizeAttr[t]=this.mSize[t]*(.5+1.6*n);let f=(this.mBase?this.mBase[t]:.5)*(n<.15?n/.15:1-(n-.15)/.85);if(r){let e=this.mPos[i]-r.x,n=this.mPos[i+1]-r.y,s=this.mPos[i+2]-r.z,c=(e*e+n*n+s*s)/(a*a);c<1&&(this.mKeep[t]?f*=.4+.6*c:(o+=f*(1-c),f*=.3+.7*c))}if(l&&f>.02){let e=this.mPos[i],n=this.mPos[i+1],r=this.mPos[i+2],a=-(l[2]*e+l[6]*n+l[10]*r+l[14]);if(a>.5&&a<Ml.d-.4){let i=1/(a*Ml.th),o=(l[0]*e+l[4]*n+l[8]*r+l[12])*i/Ml.asp-Ml.x,s=(l[1]*e+l[5]*n+l[9]*r+l[13])*i-Ml.y;f*=Math.max(this.mKeep[t]?.1:.05,Math.min(1,((Math.hypot(o*Ml.asp,s)-this.mSizeAttr[t]*.45/a)/Ml.ry-.9)/.8))}}else if(d&&f>.02){let e=d.e,n=this.mPos[i],r=this.mPos[i+1],a=this.mPos[i+2],o=-(e[2]*n+e[6]*r+e[10]*a+e[14]);if(o>.5&&o<d.z){let i=(e[0]*n+e[4]*r+e[8]*a+e[12])/o-d.x,s=(e[1]*n+e[5]*r+e[9]*a+e[13])/o-d.y;f*=Math.max(this.mKeep[t]?.1:.05,Math.min(1,((Math.sqrt(i*i+s*s)-this.mSizeAttr[t]*.5/o)/d.r-.9)/.8))}}this.mAlpha[t]=f}if(this.mAlive<0&&(this.mAlive=0),this.mDirty=this.mAlive>0,this.mistNear+=(Math.min(1,o/2.5)-this.mistNear)*Math.min(1,e*4),c>=s){let e=this.mist.geometry.attributes,t=this._mA||(this._mA=[e.position,e.color,e.size,e.alpha]);for(let e of t)e.clearUpdateRanges(),e.addUpdateRange(s*e.itemSize,(c-s+1)*e.itemSize),e.needsUpdate=!0}this.mist.material.uniforms.uScale.value=Wl*.9}setTrailStyle(e){let t=this.trail.material;if(t.color.setHex(e.rainbow?16777215:e.color),t.vertexColors=!0,e.rainbow||(this.trailCol.fill(1),this.trail.geometry.attributes.color.needsUpdate=!0),this.trailStyleN=(this.trailStyleN||0)+1,t.blending=e.glow?2:1,t.opacity=e.glow?.9:.75,t.needsUpdate=!0,e.rainbow){let t=new A;for(let n=0;n<Vl;n++){e.palette?t.setHex(e.palette[Math.floor(n/6)%e.palette.length]):t.setHSL(n/Vl*2%1,.85,.6);for(let e of[0,3])this.trailCol[n*6+e]=t.r,this.trailCol[n*6+e+1]=t.g,this.trailCol[n*6+e+2]=t.b}this.trail.geometry.attributes.color.needsUpdate=!0}}reset(){this.mLife&&(this.mLife.fill(0),this.mDirty=this.mAlive>0||this.mDirty,this.mAlive=0),this._kReady=!1,this._ka=0,this._sk=0,this.speed=0,this._shk=0,this.shakeOff.x=this.shakeOff.y=0,this.streaks.visible=!1,this.n=0,this.parts.count=0,this.trailPts.length=0,this.trail.geometry.setDrawRange(0,0)}burst(e,t,n,r,i,a=6,o=.25,s=4){let c=typeof i==`number`?fu.setHex(i):i,l=r>=3;if(r=Math.min(r,12),this._bb===void 0&&(this._bb=0),r=Math.min(r,Math.max(0,40-this._bb)),this._bb+=r,o*=.75,l&&(pu.copy(c).lerp(hu,.4),this.puff(e,t+o,-n-o,0,.6,0,o*9+.6,.28,pu,.8,1),this.puff(e,t+o*2,-n-o,0,1.2,0,o*14+1,.55,c,.4,1),!Zt.uLite.value))for(let r=0;r<5;r++){let i=r*1.2566+.4;this.puff(e,t+o,-n-o,Math.cos(i)*4,Math.sin(i)*3+1,0,o*3+.25,.32,pu,.75,1)}for(let i=0;i<r;i++){let r;r=this.n<Bl?this.n++:Math.random()*Bl|0;let i=Math.random()*Math.PI*2,l=Math.random();this.px[r*3]=e+(Math.random()-.5)*o*2,this.px[r*3+1]=t+Math.random()*o,this.px[r*3+2]=-n-Math.random()*o*2,this.pv[r*3]=Math.cos(i)*a*(.3+l),this.pv[r*3+1]=s*(.4+Math.random()*.6)*.8,this.pv[r*3+2]=-Math.abs(Math.sin(i))*a*(.3+l),this.maxLife[r]=this.life[r]=.4+Math.random()*.4,this.size[r]=o*(.5+Math.random()),this.spinA[r]=Math.random()*6,this.asp[r*3]=this.asp[r*3+1]=this.asp[r*3+2]=1,this.parts.setColorAt(r,c)}this.parts.instanceColor.needsUpdate=!0}update(e,t){let n=this.world;this.updateMist(e,t),this._bb=0;let r=Zt.uFlash.value;r.w>0&&(r.w=r.w<.004?0:r.w*Math.exp(-e*9)),this._shk>.005?(this._shk*=Math.exp(-e*7),this._st+=e*55,this.shakeOff.x=Math.sin(this._st)*this._shk,this.shakeOff.y=Math.cos(this._st*1.3)*this._shk*.7):(this._shk=0,this.shakeOff.x=this.shakeOff.y=0);let i=this.n;for(let t=0;t<i;t++){if(this.life[t]-=e,this.life[t]<=0){i--,this.copyPart(i,t),t--;continue}let r=t*3;this.pv[r+1]-=22*e,this.px[r]+=this.pv[r]*e,this.px[r+1]+=this.pv[r+1]*e,this.px[r+2]+=this.pv[r+2]*e;let a=n.groundY(this.px[r],-this.px[r+2]);this.px[r+1]<a&&(this.px[r+1]=a,this.pv[r+1]*=-.3,this.pv[r]*=.6,this.pv[r+2]*=.6),this.spinA[t]+=e*8;let o=this.life[t]/this.maxLife[t];uu.set(this.px[r],this.px[r+1],this.px[r+2]),lu.setFromAxisAngle(this.axis,this.spinA[t]);let s=this.size[t]*Math.min(1,o*3),c=this.asp;du.set(s*c[r],s*c[r+1],s*c[r+2]),cu.compose(uu,lu,du),this.parts.setMatrixAt(t,cu)}if(this.n=i,this.parts.count=i,i){let e=this.parts.instanceMatrix;e.clearUpdateRanges(),e.addUpdateRange(0,i*16),e.needsUpdate=!0}let a=n.groundY(t.x,t.d)+n.rampAt(t.x,t.d),o=Math.max(0,t.y-t.r-a);this.shadow.position.set(t.x,a+.06,-t.d);let s=t.rim&&t.rim.visible;this.shadow.scale.setScalar(t.r*(s?3.3:2.6)*(1+o*.05));let c=Math.max(.5,t.r);this.shadow.rotation.x=-Math.atan((n.groundY(t.x,t.d-c)-n.groundY(t.x,t.d+c))/(2*c)),this.shadow.material.opacity=Math.max(.2,1-o*.08)*(s?1:.85),this.updateTrail(e,t),this.updateKick(e,t),this.updateStreaks(e,t)}updateKick(e,t){let n=t.group;if(!n||!(e>1e-4))return;let r=n.position,i=this._kv;if(!this._kReady){this._kp.copy(r),i.set(0,0,0),this._kReady=!0,this.speed=0;return}let a=r.x-this._kp.x,o=r.y-this._kp.y,s=r.z-this._kp.z;if(this._kp.copy(r),a*a+o*o+s*s>25){i.set(0,0,0),this.speed=0;return}let c=1-Math.exp(-e*12);i.x+=(a/e-i.x)*c,i.y+=(o/e-i.y)*c,i.z+=(s/e-i.z)*c;let l=this.speed=Math.sqrt(i.x*i.x+i.y*i.y+i.z*i.z);if(t.airborne||!n.visible||l<Kl||Math.abs(i.y)>l*.7){this._ka=0;return}this._ka+=e*iu(l,t.r)*(Zt.uLite.value?.5:1);let u=Math.min(3,this._ka|0);if(this._ka-=this._ka|0,!u)return;let f=t.r,p=ru(l),m=i.x,h=i.z,g=Math.sqrt(m*m+h*h)||1;m/=g,h/=g;let _=this.scene.fog;_?(_.color.getRGB(mu,d),this._sc.setRGB(mu.r+(1-mu.r)*.55,mu.g+(1-mu.g)*.55,mu.b+(1-mu.b)*.55,dt)):this._sc.setRGB(1,1,1,dt);for(let e=0;e<u;e++){let e=Math.random()<.5?-1:1,t=Math.random(),n=f*(.5+Math.random()*.6),i=e*f*(.35+t*.6);this.puff(r.x-m*n-h*i,r.y-f*.82,r.z-h*n+m*i,-m*l*.08-h*e*(.8+t*1.6),1+Math.random()*2.4*p,-h*l*.08+m*e*(.8+t*1.6),(.28+.42*f)*(.8+.4*p),.5,this._sc,.4)}}updateStreaks(e,t){let n=this.streaks,r=this.camera,i=r&&Zt.uFx.value&&t.group.visible?au(this.speed):0;if(this._sk+=(i-this._sk)*(1-Math.exp(-e*3)),this._sk<.01){n.visible=!1;return}n.visible=!0;let a=n.material.uniforms,o=this._kv,s=this.speed,c=1/Math.max(s,.001),l=t.group.position;this._ss+=(Math.min(6,Math.max(.8,r.position.distanceTo(l)/11))-this._ss)*Math.min(1,e*2),a.uDir.value.set(o.x*c,o.y*c,o.z*c),a.uK.value=this._sk*Xl,a.uBox.value=24*this._ss,a.uLen.value=Math.min(4,Math.max(1,s*.05))*this._ss,a.uBall.value.copy(l),a.uBallR.value=t.r,a.uAspect.value=r.aspect,a.uHalfW.value=Zl/Wl;let u=this.scene.fog;u&&(u.color.getRGB(mu,d),.299*mu.r+.587*mu.g+.114*mu.b>.55?a.uTint.value.setRGB(mu.r*.8,mu.g*.84,mu.b*.9,dt):a.uTint.value.setRGB(mu.r+(1-mu.r)*.65,mu.g+(1-mu.g)*.65,mu.b+(1-mu.b)*.65,dt))}hitFlash(e=.55,t=1,n=1,r=1){let i=Zt.uFlash.value;i.set(t,n,r,Math.max(i.w,Math.min(.9,e)))}photoFlash(){this.hitFlash(.9,1,1,1)}debris(e,t=11569754,n=8){if(Zt.uLite.value||!e)return;let r=typeof t==`number`?fu.setHex(t):t;n=Math.min(n|0,Hl);for(let t=0;t<n;t++){let t=this.n<Bl?this.n++:Math.random()*Bl|0,n=Math.random()*Ul,i=3+Math.random()*7,a=.3+Math.random()*.5;this.px[t*3]=e.x+Math.cos(n)*.4,this.px[t*3+1]=e.y+Math.random()*.6,this.px[t*3+2]=e.z+Math.sin(n)*.4,this.pv[t*3]=Math.cos(n)*i,this.pv[t*3+1]=5+Math.random()*9,this.pv[t*3+2]=Math.sin(n)*i,this.maxLife[t]=this.life[t]=.8+Math.random()*.7,this.size[t]=a,this.spinA[t]=Math.random()*6,this.asp[t*3]=this.asp[t*3+1]=this.asp[t*3+2]=1,this.parts.setColorAt(t,r)}this.parts.instanceColor.needsUpdate=!0}rubble(e,t,n,r,i,a,o,s=!1){if(!Zt.uLite.value){pu.set(a);for(let a=0;a<14;a++){let s=this.n<Bl?this.n++:Math.random()*Bl|0,c=a<4?0:a<8?1:2,l=Math.random()*Ul,u=r*(1+Math.random()*1.6);this.px[s*3]=e+Math.cos(l)*r*.4,this.px[s*3+1]=t+i*(c===0?.8:.25+.5*Math.random()),this.px[s*3+2]=n+Math.sin(l)*r*.4,this.pv[s*3]=Math.cos(l)*u+(e<0?-1:1)*r*.6,this.pv[s*3+1]=5+Math.random()*(5+i*.9),this.pv[s*3+2]=-Math.abs(Math.sin(l))*u,this.maxLife[s]=this.life[s]=.8+Math.random()*.6,this.size[s]=r*(.11+Math.random()*.08)*(c?1:.65),this.spinA[s]=Math.random()*6;let d=s*3;this.asp[d]=c===0?2.2:c===1?2.8:1,this.asp[d+1]=c===0?.35:c===1?.3:.9,this.asp[d+2]=c===0?1.5:c===1?.4:1,this.parts.setColorAt(s,c===0?fu.setHex(o):c===1?fu.setHex(10119744):pu)}this.parts.instanceColor.needsUpdate=!0;for(let a=0;a<4;a++){let o=a*1.5708+Math.random();this.puff(e+Math.cos(o)*r*.6,t+(a<2?i*.85:r*.3),n+Math.sin(o)*r*.6,Math.cos(o)*r,.6+r*.3,Math.sin(o)*r,r*.55,.8,a<3?16186111:pu,.55)}if(s)for(let a=0;a<6;a++)this.puff(e+(Math.random()-.5)*r,t+i*(.2+.5*Math.random()),n+(Math.random()-.5)*r,(Math.random()-.5)*r*5,2+Math.random()*r*2,(Math.random()-.5)*r*3,r*.12+.2,.55,16762954,.95,1)}}dust(e,t=3,n=13483944){if(!Zt.uLite.value&&e){for(let r=0;r<8;r++){let i=r*.7854+Math.random()*.4;this.puff(e.x+Math.cos(i)*t*.3,e.y+.3,e.z+Math.sin(i)*t*.3,Math.cos(i)*t*1.6,.8,Math.sin(i)*t*1.6,t*.5+.6,.9,n,.55,1)}for(let r=0;r<3;r++)this.puff(e.x+(Math.random()-.5)*t*.6,e.y+.5,e.z+(Math.random()-.5)*t*.6,0,2.5+Math.random()*2,0,t*.6+.8,1.2,n,.5,1)}}shake(e=.4){Zt.uLite.value||(this._shk=Math.max(this._shk,Math.min(1.2,e)))}floater(e,t,n,r=16777215){let i=typeof document<`u`?document:null;if(!i||!i.body||!i.head)return;if(!this._fl){this._ensureCss(),this._fl=[];for(let e=0;e<Ql;e++){let e=i.createElement(`div`);e.className=`fxfl`,e.setAttribute(`aria-hidden`,`true`),i.body.appendChild(e),this._fl.push(e)}}let a=this._fl[this._flI];this._flI=(this._flI+1)%Ql,a.textContent=e,a.style.left=Math.max(48,Math.min((typeof innerWidth==`number`?innerWidth:390)-48,t))+`px`,a.style.top=n+`px`,a.style.color=typeof r==`number`?`#`+r.toString(16).padStart(6,`0`):r,a.style.animationName=(this._flA^=1)?`fxflA`:`fxflB`}scorePop(e){e&&e.style&&(this._ensureCss(),e.style.animationName=(this._popA^=1)?`fxpopA`:`fxpopB`,e.style.animationDuration=`0.18s`,e.style.animationTimingFunction=`ease-out`)}_ensureCss(){let e=typeof document<`u`?document:null;if(!e||!e.head||this._flStyle)return;let t=e.createElement(`style`);t.textContent=$l,e.head.appendChild(t),this._flStyle=t}levelUp(e){if(!e)return;let t=this.camera;if(t&&typeof innerWidth==`number`){let n=1-112/innerWidth;uu.copy(e).project(t),uu.z<1&&(uu.x>n||uu.x<-n)&&(uu.x=uu.x>0?n:-n,uu.unproject(t),e=uu)}let n=Zt.uLite.value?6:12;pu.setHex(16765498);for(let t=0;t<n;t++){let r=t*Ul/n;this.puff(e.x+Math.cos(r)*.4,e.y,e.z+Math.sin(r)*.4,Math.cos(r)*5,1.2,Math.sin(r)*5,.7,.7,pu,.85,1)}for(let t=0;t<3;t++)this.puff(e.x,e.y+t*.5,e.z,0,3+t,0,1.1,.9,pu,.6,1);this.hitFlash(.3,1,.9,.5)}prewarm(e,t=this.scene,n=this.camera){if(!e||!e.compile||!t||!n)return;this.renderer=e;let r=this.streaks,i=r.visible;r.visible=!0;try{e.compile(t,n)}catch{}r.visible=i}dispose(){Zt.uFlash.value.w=0;for(let e of[this.parts,this.trail,this.shadow,this.mist,this.streaks])this.scene.remove(e),e.geometry&&e.geometry.dispose(),e.material&&(e.material.map&&e.material.map.dispose(),e.material.dispose());if(this.parts.dispose&&this.parts.dispose(),this._fl)for(let e of this._fl)e.remove();this._flStyle&&this._flStyle.remove(),this._fl=null,this._flStyle=null}copyPart(e,t){if(e!==t){for(let n=0;n<3;n++)this.px[t*3+n]=this.px[e*3+n],this.pv[t*3+n]=this.pv[e*3+n];this.life[t]=this.life[e],this.maxLife[t]=this.maxLife[e],this.size[t]=this.size[e],this.spinA[t]=this.spinA[e];for(let n=0;n<3;n++)this.asp[t*3+n]=this.asp[e*3+n];this.parts.getColorAt(e,fu),this.parts.setColorAt(t,fu),this.parts.instanceColor.needsUpdate=!0}}updateTrail(e,t){let n=this.trailPts,r=n[n.length-1],i=.6+t.r*.25;t.airborne?r&&!r.gap&&this._trailPt(r.x,r.d,0,!0):(!r||Math.hypot(t.x-r.x,t.d-r.d)>i)&&(r&&r.gap&&this._trailPt(t.x,t.d,0,!0),this._trailPt(t.x,t.d,t.r*.85,!1));let a=this.world,o=this.trailPos,s=n.length;for(let e=0;e<s;e++){let t=n[e],r=n[Math.min(s-1,e+1)],i=n[Math.max(0,e-1)],c=r.x-i.x,l=r.d-i.d,u=Math.hypot(c,l)||1;c/=u,l/=u;let d=Math.min(1,e/12),f=t.w*d,p=t.x+l*f,m=t.d-c*f,h=t.x-l*f,g=t.d+c*f;o[e*6]=p,o[e*6+1]=a.groundY(p,m)+.04,o[e*6+2]=-m,o[e*6+3]=h,o[e*6+4]=a.groundY(h,g)+.04,o[e*6+5]=-g}if(s){let e=this.trail.geometry.attributes.position;e.clearUpdateRanges(),e.addUpdateRange(0,s*6),e.needsUpdate=!0}this.trail.geometry.setDrawRange(0,Math.max(0,(s-1)*6))}_trailPt(e,t,n,r){let i=this.trailPts,a=i.length>=Vl?i.shift():{};a.x=e,a.d=t,a.w=n,a.gap=r,i.push(a)}},_u=12,vu=22,yu=220,bu=1.7,xu=28,Su=16,Cu=200,wu=14,Tu=150,Eu=18,Du=28,Ou=16,ku=120,Au=52,ju=10,Mu=class{constructor(e){this.dx=0,this.down=!1,this.pointerId=null,this.lastX=0,this.keys={left:!1,right:!1},this.tapHandlers=[],this.jumpQueued=!1,this.swipe={x:0,y:0,t:0},this.laneQueued=0,this.diveQueued=!1,this.doubleTapQueued=!1,this.lastTapT=-1/0,this.ax=0,this.ay=0,this.at=0,this.hDir=0,this.extX=0,this.swallow=!1,this.fired=!1,this.ring=new Float64Array(30),this.ringN=0,this.ringI=0,e.addEventListener(`pointerdown`,t=>{if(t.pointerType===`mouse`&&t.button!==0)return;this.down&&(this.lastTapT=-1/0),this.pointerId=t.pointerId,this.down=!0,this.lastX=t.clientX;let n=performance.now();this.swipe.x=t.clientX,this.swipe.y=t.clientY,this.swipe.t=n,this.swallow=!1,this.fired=!1,this.tapPossible=!0,this.vDir=0,this.hDir=0,this.anchor(t.clientX,t.clientY,n);try{e.setPointerCapture(t.pointerId)}catch{}}),e.addEventListener(`pointermove`,e=>{if(e.pointerId!==this.pointerId)return;let t=e.getCoalescedEvents?e.getCoalescedEvents():null,n=t&&t.length?t[t.length-1]:e,r=n.clientX,i=n.clientY;if((Math.abs(r-this.swipe.x)>=wu||Math.abs(i-this.swipe.y)>=wu)&&(this.tapPossible=!1),this.dx+=r-this.lastX,this.lastX=r,this.swallow)return;let a=performance.now();this.pushSample(a,r,i),this.gesture(a,r,i)});let t=e=>{if(e.pointerId!==this.pointerId)return;let t=this.swallow||this.fired;if(this.pointerId=null,this.down=!1,this.swallow=!1,e.type!==`pointerup`){this.lastTapT=-1/0;return}this.dx+=e.clientX-this.lastX;let n=this.swipe,r=performance.now(),i=e.clientX-n.x,a=e.clientY-n.y,o=Math.abs(i),s=Math.abs(a);if(!t){let t=r-n.t<Cu?Su:xu,c=Math.max(o,s)>=24?1:1.2;o>=t&&o>s*c?this.fireLane(Math.sign(i),e.clientX,e.clientY):s>=t&&s>o*c&&this.fireVertical(a<0,e.clientX,e.clientY)}let c=!t&&this.tapPossible&&r-n.t<220&&o<wu&&s<wu;c&&r-this.lastTapT<300?(this.doubleTapQueued=!0,this.lastTapT=-1/0):this.lastTapT=c?r:-1/0;for(let t of this.tapHandlers)t(e)};e.addEventListener(`pointerup`,t),e.addEventListener(`pointercancel`,t),e.addEventListener(`lostpointercapture`,t),e.addEventListener(`contextmenu`,e=>e.preventDefault());for(let t of[`gesturestart`,`gesturechange`,`gestureend`,`touchmove`])e.addEventListener(t,e=>{e.cancelable&&e.preventDefault()},{passive:!1});window.addEventListener(`keydown`,e=>{e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)||(e.key===`ArrowLeft`||e.key===`a`||e.key===`A`?(this.keys.left=!0,this.laneQueued=Math.max(-2,this.laneQueued-1)):e.key===`ArrowRight`||e.key===`d`||e.key===`D`?(this.keys.right=!0,this.laneQueued=Math.min(2,this.laneQueued+1)):e.key===` `||e.key===`ArrowUp`||e.key===`w`||e.key===`W`?this.jumpQueued=!0:(e.key===`ArrowDown`||e.key===`s`||e.key===`S`)&&(this.diveQueued=!0))}),window.addEventListener(`blur`,()=>this.clear()),window.addEventListener(`keyup`,e=>{(e.key===`ArrowLeft`||e.key===`a`||e.key===`A`)&&(this.keys.left=!1),(e.key===`ArrowRight`||e.key===`d`||e.key===`D`)&&(this.keys.right=!1)})}onRelease(e){this.tapHandlers.push(e)}anchor(e,t,n=performance.now()){this.ax=e,this.ay=t,this.extX=e,this.at=n,this.ringN=0,this.ringI=0,this.pushSample(n,e,t)}pushSample(e,t,n){let r=this.ringI,i=this.ring;i[r*3]=e,i[r*3+1]=t,i[r*3+2]=n,this.ringI=(r+1)%ju,this.ringN<ju&&this.ringN++}fireLane(e,t,n){this.laneQueued=Math.max(-2,Math.min(2,this.laneQueued+e)),this.vDir=0,this.hDir=e,this.fired=!0,this.anchor(t,n)}fireVertical(e,t,n){let r=e?-1:1;r!==this.vDir&&(e?this.jumpQueued=!0:this.diveQueued=!0,this.vDir=r),this.fired=!0,this.anchor(t,n)}gesture(e,t,n){let r=this.ring,i=this.ringN;if(i>=2){let e=(this.ringI-1+ju)%ju,a=r[e*3],o=r[e*3+1],s=r[e*3+2],c=o,l=s;for(let t=1;t<i&&(e=(e-1+ju)%ju,!(a-r[e*3]>ku));t++)c=r[e*3+1],l=r[e*3+2];let u=s-l,d=o-c;if(Math.abs(u)>(Math.abs(u)>Math.abs(d)*bu?Ou:Du)&&Math.abs(u)>Math.abs(d)*1.1){this.fireVertical(u<0,t,n);return}}let a=t-this.ax,o=n-this.ay,s=this.hDir;if(Math.abs(o)>=Au&&Math.abs(o)>Math.abs(a)*1.25){this.fireVertical(o<0,t,n);return}if(s===0){Math.abs(a)>=(Math.abs(a)>=Math.abs(o)*bu&&e-this.at<yu?_u:vu)&&Math.abs(a)>=Math.abs(o)&&this.fireLane(Math.sign(a),t,n);return}if((t-this.extX)*s>0&&(this.extX=t),(this.extX-t)*s>=Eu){this.fireLane(-s,t,n);return}a*s>=Tu&&Math.abs(a)>=Math.abs(o)&&this.fireLane(s,t,n)}endGesture(){this.swallow=!0,this.laneQueued=0,this.hDir=0}clear(){this.pointerId=null,this.down=!1,this.swallow=!1,this.keys.left=this.keys.right=!1,this.lastTapT=-1/0,this.dx=0,this.laneQueued=0,this.jumpQueued=!1,this.diveQueued=!1,this.doubleTapQueued=!1}consumeDx(){let e=this.dx;return this.dx=0,e}consumeJump(){let e=this.jumpQueued;return this.jumpQueued=!1,e}consumeLane(){let e=this.laneQueued;return this.laneQueued=0,e}consumeDoubleTap(){let e=this.doubleTapQueued;return this.doubleTapQueued=!1,e}consumeDive(){let e=this.diveQueued;return this.diveQueued=!1,e}keyAxis(){return+!!this.keys.right-!!this.keys.left}},B=e=>document.getElementById(e),Nu=i()===`en`,Pu=new Intl.NumberFormat(Nu?`en-US`:`tr-TR`),Fu=Nu?`.`:`,`,V=e=>Pu.format(Math.max(0,Math.round(Number.isFinite(e)?e:0)));function Iu(e){let t=Math.round(e*1e3);if(t<1e3)return`${t} kg`;let n=Math.round(e*10)/10;return n<10?`${n.toFixed(1).replace(`.`,Fu)} ton`:`${Pu.format(Math.round(e))} ton`}var Lu=e=>e>0?e<1?e:1:0,Ru=[`GÜZEL!`,`HARİKA!`,`SÜPER!`,`MUHTEŞEM!`,`EFSANE!`],zu=(e,t)=>{let n=Math.floor(Math.max(0,Number(e)||0)/500);return n>t?n:0},Bu=e=>{let t=e*500;return t%1e3?`${V(t)} m`:`${V(t/1e3)} km`},Vu=e=>Ru[Math.max(0,Math.min(Ru.length-1,e-1))];function Hu(e,t){let n=t.level>e.level,r=n?0:Lu(e.frac);return{from:r,to:Math.max(r,Lu(t.frac)),up:n}}function Uu(e,t,n){e=Math.min(e,t);let r=0,i=0,a=0;for(let e of n)if(e<=t)r=e;else{i=e;break}if(!i)return{from:1,to:1,up:!1,left:0,hi:0,done:!0};for(let t of n)t<=e&&(a=t);let o=a<r,s=i-r,c=o?0:Lu((e-r)/s);return{from:c,to:Math.max(c,Lu((t-r)/s)),up:o,left:i-t,hi:i,done:!1}}var Wu=(e,t,n)=>({dist:!!e,score:n>0&&t>n}),Gu=e=>e.dist&&e.score?`★ ÇİFT REKOR! ★`:e.dist?`YENİ REKOR!`:e.score?`YENİ SKOR REKORU!`:``;function Ku(e,t){let n=Number(e.score)||0,r=t>0?t:0,i=e.isRecord===void 0?hn(n,r):!!e.isRecord,a=e.nextGoalText||``,o=e.nextGoal&&e.nextGoal.k;if(i){let t=e.deltaBest>0?e.deltaBest:n-r;return{rec:i,delta:t>0?`+`+V(t):``,goal:o===`next`?a:``}}return r>0&&n<=r?{rec:i,delta:o===`rec`&&a?a:`EN İYİYE `+V(Math.max(1,r-n+1))+` PUAN`,goal:`EN İYİ `+V(r)}:{rec:i,delta:``,goal:a}}var qu=e=>String(e||``).toLocaleUpperCase(Nu?`en-US`:`tr-TR`);function Ju(e,t=e&&e.gap){if(!e)return``;let n=V(t);if(e.k===`rival`)return`#${e.place} ${e.name} · ${n} puan`;if(e.k===`medal`)return`${vn[e.medal].name[0]+vn[e.medal].name.slice(1).toLocaleLowerCase(`tr-TR`)} madalyaya ${n}`;if(e.k===`rec`)return`EN İYİYE `+n+` PUAN`;let r=fn(e.tier);return`▲ ${r.name} ${r.label.slice(r.name.length+1)} · ${n} kaldı`}var Yu=e=>t(e.name)+` `+e.label.slice(e.name.length+1);function Xu(e,t){let n=Math.max(0,gn(Math.max(1,t)))*3,r=``;for(let t=1;t<=3;t++){let i=n+t-2>=0?pn[n+t-2]:0,a=pn[n+t-1];r+=`<i style="--f:${Math.round(Lu((e-i)/(a-i))*100)}%"></i>`}return r}var Zu=typeof matchMedia==`function`?matchMedia(`(prefers-reduced-motion: reduce)`):null,Qu=()=>!!(Zu&&Zu.matches);function $u(e,t=1.1,n=150){if(e&&e.animate&&!Qu())try{e.animate([{transform:`scale(1)`},{transform:`scale(${t})`,offset:.35},{transform:`scale(1)`}],{duration:n,easing:`ease-out`})}catch{}}function ed(e,t){try{let n=typeof window<`u`?window.__cigSfx:null;n&&n[e]&&n[e](t)}catch{}}function td(){let e=typeof document<`u`?document.getElementById(`boot`):null;e&&(e.classList.add(`out`),setTimeout(()=>e.remove(),300))}var nd={wall:{icon:`🚧`,title:`DÖNEMEDİN!`,tip:`Kavşakta okun gösterdiği yöne kaydır.`},turn:{icon:`🚧`,title:`DÖNEMEDİN!`,tip:`Kavşakta okun gösterdiği yöne kaydır.`},turnFall:{icon:`🕳️`,title:`DÜŞTÜN!`,tip:`Kavşağı geç kaçırdın. Okları erken takip et.`},melt:{icon:`💧`,title:`ERİDİN!`,tip:`Kar yığınlarını ve kar izlerini topla, boyunu koru.`},yeti:{icon:`👹`,title:`YETİ YAKALADI!`,tip:`Üst üste çarpma. Yeti ensende bekliyor.`},explode:{icon:`💥`,title:`PATLADIN!`,tip:`Küçülünce mavi kar topla, yeniden büyü.`},fall:{icon:`🕳️`,title:`DÜŞTÜN!`,tip:`Boşlukları zıplayarak geç.`},smash:{icon:`💢`,title:`ÇARPTIN!`,tip:`Büyük engellerin yanından dolan.`},finish:{icon:`🏁`,title:`BİTİŞ!`,tip:``}},rd={rock:`Küçük kayaya zıpla, büyük kayanın yanından dolan.`,boulder:`Gölgeye dikkat: yuvarlanan kaya şeridi kapatır.`,overhead:`Üstten geçen barın altından eğilerek geç.`,laser:`Lazerin altından eğilerek geç.`,slidewall:`Kayan duvarın açıklığına gir.`,oncoming:`Karşıdan gelen araca çarpma, şerit değiştir.`,chaseRock:`Kaya arkandan geliyor: durma, engellere tek zıpla.`};function id(e,t){let n=nd[e]||{icon:`❄️`,title:`OLMADI!`,tip:``};return{icon:n.icon,title:n.title,tip:t&&rd[t]||n.tip}}var ad={miknatis:`#ff7a7a`,kar:`#9be7ff`,kabuk:`#ffd23a`,akis:`#7dff9a`,altin:`#ffc21a`,yay:`#c79bff`,donma:`#bfe9ff`,yetikov:`#ffa05a`,dev:`#ff8ad0`};function od(e){if(ad[e])return ad[e];let t=0;for(let n=0;n<e.length;n++)t=(t*31+e.charCodeAt(n))%360;return`hsl(${t} 85% 62%)`}var sd=(e,t)=>{e&&e._t!==t&&(e._t=t,e.textContent=t)},cd=(e,t)=>{e&&e._tf!==t&&(e._tf=t,e.style.transform=t)};function ld(e,t){let n=e._odo,r=t.replace(/[0-9]/g,`0`);if(!n||n.shape!==r||e.firstChild!==n.t){e.textContent=``,n=e._odo={shape:r,t:document.createElement(`span`),c:[]},n.t.className=`odo-t`,e.appendChild(n.t);for(let r of t){let t=document.createElement(`i`);t.className=r>=`0`&&r<=`9`?`odo`:`odo odo-s`,t.dataset.c=r,e.appendChild(t),n.c.push(t)}}n.t.textContent!==t&&(n.t.textContent=t);for(let e=0;e<t.length;e++){let r=t.charCodeAt(e)-48;r>=0&&r<=9&&n.c[e]._d!==r&&(n.c[e]._d=r,n.c[e].style.setProperty(`--d`,r))}}var ud=e=>`${Math.floor(e/60)}:${String(Math.floor(e%60)).padStart(2,`0`)}`;function dd(e,t){e?.style&&requestAnimationFrame(()=>{e.style.fontSize=``;let n=window.innerWidth*t,r=e.scrollWidth;r>n&&(e.style.fontSize=`${Math.floor(parseFloat(getComputedStyle(e).fontSize)*n/r)}px`)})}var fd=class{constructor(){if(this.el={hud:B(`hud`),level:B(`hud-level`),prog:B(`hud-prog`),dot:B(`hud-dot`),tons:B(`hud-tons`),combo:B(`hud-combo`),floats:B(`floats`),banner:B(`banner`),hint:B(`hint`),menu:B(`menu`),menuLevel:B(`menu-level`),menuStars:B(`menu-stars`),daily:B(`btn-daily`),result:B(`result`),resTitle:B(`res-title`),resStars:B(`res-stars`),resPct:B(`res-pct`),resTons:B(`res-tons`),resSub:B(`res-sub`),resBadge:B(`res-badge`),next:B(`btn-next`),retry:B(`btn-retry`),menuBtn:B(`btn-menu`),toast:B(`toast`),pause:B(`pause`),debug:B(`debug`),sound:B(`btn-sound`),haptic:B(`btn-haptic`),coins:B(`hud-coins`),vitals:B(`hud-vitals`),pips:B(`hud-pips`),grow:B(`hud-grow`),powers:B(`hud-powers`),yeti:B(`hud-yeti`),yetiFill:B(`hud-yetifill`),yetiLbl:B(`hud-yeti-lbl`),goal:B(`hud-goal`),goalFill:B(`hud-goal-fill`),goalLbl:B(`hud-goal-lbl`),flow:B(`hud-flow`),flowFill:B(`hud-flow-fill`),flowLbl:B(`hud-flow-lbl`),record:B(`hud-record`),resExtra:B(`res-extra`),resCoins:B(`res-coins`),menuBest:B(`menu-best`),resLabel:document.querySelector(`.res-label`),buffs:B(`buffs`),buffFly:B(`buff-fly`),hunger:B(`hunger`),hgFill:B(`hg-fill`),hgIco:B(`hg-ico`),turn:B(`turn-cue`),stomp:B(`stomp`),cigHud:B(`cig-hud`),cgTn:B(`cg-tn`),cgFill:B(`cg-fill`),cgDist:B(`cg-dist`),cgBest:B(`cg-best`),cigBanner:B(`cig-banner`),cbN:B(`cb-n`),toastSoft:B(`toast-soft`),tutor:B(`tutor`),revive:B(`revive-panel`),rvTitle:B(`rv-title`),rvDist:B(`rv-dist`),btnRevive:B(`btn-revive`),btnReviveEnd:B(`btn-revive-end`)},this.floatCount=0,typeof document<`u`&&document.head&&!B(`hc-css`)){let e=document.createElement(`style`);e.id=`hc-css`,e.textContent=[`#hud.hc-new .mut-chip,#hud.hc-new .perk-ico{display:none!important}`,`#hud.rush.rush.rush .hud-tons{font-size:34px;line-height:1;top:calc(var(--sat) + 13px);left:58px;right:auto;text-align:left;-webkit-text-stroke:6px var(--ink);paint-order:stroke fill;transform-origin:left center}`,`#hud.rush.rush.rush .hud-coins{top:calc(var(--sat) + 8px);right:8px}`,`#hud.rush.rush.rush .buffs{top:calc(var(--sat) + 60px)}`,`#hud.rush.rush.rush .perk-ico{top:calc(var(--sat) + 114px);right:8px}`,`#rcol{top:calc(var(--sat) + 128px)!important}`,`#hud.rush .hud-coins,#hud.rush .buffs,#hud.rush .perk-ico,#hud.rush .mut-chip{transition:opacity .5s}`,`#hud.rush.chips-dim .buffs,#hud.rush.chips-dim .perk-ico,#hud.rush.chips-dim .mut-chip{opacity:.3}#hud.rush.chips-dim .hud-coins{opacity:.8}#hud.rush.rush.rush .hud-coins{font-size:17px}`,`.perk-pick .buff-card.perk-card{opacity:1!important;animation:none!important;background:#eef6ff;color:#10264a}`,`.perk-pick .perk-card .bc-n{color:#10264a}.perk-pick .perk-card .bc-s{color:#2c4a78;font-weight:800}`,`#result.rr #btn-retry{order:-3;font-size:34px;padding:18px 0}`,`#result.rr #btn-next.revive{order:-2;font-size:21px;padding:9px 0;width:100%;background:linear-gradient(180deg,#7fd0ff,#2f7dff);text-shadow:0 2px 0 #1d55b8}`,`#result.rr #btn-card{order:1;align-self:center;width:auto;font-size:14px;padding:5px 18px;border-width:2px;border-radius:14px;box-shadow:0 3px 0 var(--ink)}`,`.res-extra .rx-up{display:block;width:100%;box-sizing:border-box;font-family:inherit;margin:0 auto 6px;padding:8px 12px;border-radius:12px;background:rgba(23,52,92,.85);border:2px solid #ffcf3a;color:#fff;font-weight:900;font-size:17px;text-align:center;cursor:pointer}`,`.res-extra .rx-up.ok{background:linear-gradient(180deg,#ffd45a,#ff9a1a);color:#3a1c00;border-color:var(--ink)}`,`.res-extra .rx-up .ru-b{height:9px;margin-top:6px;border-radius:4px;background:rgba(255,255,255,.25);overflow:hidden}.res-extra .rx-up .ru-b i{display:block;height:100%;background:linear-gradient(90deg,#ffe066,#ff9a3a)}`,`.res-extra .rx-up.ok{animation:pwPulse 1s ease-in-out infinite}.res-extra .rx-up.ok .ru-b{background:rgba(58,28,0,.4)}.res-extra .rx-up.ok .ru-b i{background:#fff6c0}`,`#result.rr .res-tons.dl,#result.rr .res-tons{font-size:22px}`,`#result.runner.rr .res-top{margin-top:auto}#result.runner.rr .res-mid{margin:4px 0 auto}`,`#result.rr .res-sub{font-size:15px;color:#cfe6ff}`,`#result.rr.rec .res-title{color:#ffe066}`,`.res-extra .rx-row{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}`,`.res-extra .rx-c{background:rgba(23,52,92,.7);border:2px solid var(--ink);border-radius:12px;padding:3px 9px;font-weight:900;font-size:15px;color:#fff;white-space:nowrap}`,`.res-extra .rx-c.gold{color:var(--gold)}`,`@media (max-height:640px){#result.rr #btn-retry{font-size:28px;padding:12px 0}#result.rr #btn-next.revive{font-size:17px;padding:6px 0}}`].join(``),document.head.appendChild(e)}try{I.onStamp(e=>this.toastSoft(`Yeni damga: ${e.name}!`,{icon:e.icon}))}catch{}this.lastTonsText=``,this.pulseT=0,this.timers=[],this.buffMap=new Map,this.reviveFn=null,this._lastFloat=0,this._banAt=0,this._banLv=0,this._tcDir=0,this._tcU=-1,this._hgOn=!1,this._hgQ=-1,this._hgHue=-1,this._hgWarn=!1,this._stompAt=0,this._cg={kg:-1,tnRaw:null,fill:-1,dm:-1,bk:-1,nx:null},this._tsLast=``,this._tsAt=0,this._ms=0,this._tkAt=0,this._noTick=0,this._pre=null,this._best=0,this._bestD=0,this._hc=null,this._tutorTap=null,this.el.next?.addEventListener(`click`,e=>{if(this.reviveFn){e.stopImmediatePropagation(),e.stopPropagation();let t=this.reviveFn;ed(`ui`,`confirm`);try{t()}catch{}}}),this.el.tutor?.addEventListener(`click`,e=>{e.stopPropagation();let t=this._tutorTap;this.runnerTutor(null),t&&t()})}on(e,t){B(e).addEventListener(`click`,e=>{e.stopPropagation(),t(e)})}showMenu({level:e,stars:t,dailyNum:n,dailyBest:r,theme:i}){td(),this.clearTimers(),this.el.menu.classList.remove(`hidden`),this.el.result.classList.add(`hidden`),this.el.pause.classList.add(`hidden`),this.el.hud.classList.add(`hidden`),this.resetHud(),this.el.menuLevel.textContent=i?`DAĞ ${e} · ${qu(i)}`:`DAĞ ${e}`,this.el.menuStars.innerHTML=[0,1,2].map(e=>`<span class="${e<t?``:`off`}">★</span>`).join(``),this.el.daily.textContent=r?`🏔️ GÜNÜN DAĞI #${n} · ${Iu(r)}`:`🏔️ GÜNÜN DAĞI #${n}`}resetHud(){this._crushOn=!1,this._cmBonus=``,this._sc=this._co=this._di=this._mu=null,this._rg=0,this._prog=-1,this.lastVitals=``,this.el.hud.classList.remove(`rush`,`hc-new`,`chips-dim`),this.buffClear(),this.turnCue(0),this.hungerHide(),this.cigReset(),this.runnerMom(0,!1),this.el.stomp.classList.add(`hidden`),this.el.cigBanner.classList.remove(`on`),this.el.cigBanner.classList.add(`hidden`),this.el.buffFly.innerHTML=``,this._annReset(),this.el.toastSoft.innerHTML=``,this._pillHome(),clearTimeout(this._mutT),this._mutChip?.classList.add(`hidden`),this.runnerTutor(null),this.hideRunnerRevive(),this.el.banner.innerHTML=``,this.el.banner.classList.remove(`runner`),this.reviveFn=null}runnerHud(e,t){if(this.runnerCoach(null),td(),this.el.menu.classList.add(`hidden`),this.el.result.classList.add(`hidden`),this.el.result.classList.toggle(`runner`,e),this.el.hud.classList.toggle(`hidden`,!e),e?this._chipsTouch():clearTimeout(this._chipT),this.el.hud.classList.remove(`cig-endless`),this.el.coins.classList.toggle(`hidden`,!e),this.el.vitals.classList.toggle(`hidden`,!e),this.el.yeti.classList.toggle(`hidden`,!e),this.el.flow.classList.toggle(`hidden`,!e),this.resetHud(),this.el.hud.classList.toggle(`rush`,e),this.el.hud.classList.toggle(`hc-new`,e&&this._firstRuns()),e||this.runnerDanger(0,0,0),this.runnerGoal(null),this.el.chapBar&&(this.el.chapBar.hidden=!0),this._chK=-1,this.runnerSurge(!1),this.el.record.classList.toggle(`hidden`,!e),this.lastFlow=this.lastRec=null,this.lastVitals=``,!e)return;this.el.banner.classList.add(`runner`),this._annReset(),this.el.level.textContent=qu(t||``),this.el.floats.innerHTML=``,this.floatCount=0,this._annReset(),this.comboReset(),this.scoreReset(),this._ms=0,this._pre=this._progSnap();let n=0;try{n=I.stats().runs||0}catch{n=0}this.hint(n<3,`kaydır · yukarı: zıpla`),this.lastBiome=t}_firstRuns(){try{return(I.stats().runs||0)<3}catch{return!1}}_coinsRender(){let e=this.el.coins,t=this._hc;if(!t||t.p!==e){let n=e=>{let t=document.createElement(`span`);return t.className=e,t};e.textContent=``,t=this._hc={p:e,c:n(`hc-c`),cn:n(`hc-n`),d:n(`hc-d`),g:n(`rec-gap`),co:null,di:null,rg:-1,pt:0},t.c.append(Zn(`❄️`)||`❄️`,t.cn),e.append(t.c,`
`,t.d,t.g)}if(t.co!==this._co){let e=t.co!==null&&this._co>t.co;if(t.co=this._co,ld(t.cn,String(this._co)),this._chipsTouch(),e){let e=performance.now();e-t.pt>90&&(t.pt=e,$u(t.c,1.22,170))}}t.di!==this._di&&(t.di=this._di,ld(t.d,`${this._di} m`));let n=this._rg>0?this._rg:0;if(t.rg!==n){let e=!t.rg!=!n;t.rg=n,e&&this._chipsTouch(),t.g.textContent=n?`\nREKOR −${n} m`:``}}runnerStats(e,t,n,r,i,a,o){let s=Math.round(e);s!==this._sc&&this.scoreTo(s),(t!==this._co||i!==this._di)&&(this._co=t,this._di=i,this._coinsRender()),a&&a!==this.lastBiome&&(this.el.level.textContent=qu(a),this.lastBiome=a);let c=n>1?n:0;if(c!==(this._mu||0)||!this._mSh&&this.el.hud.classList.contains(`rush`)){let e=Math.floor(c)>Math.floor(this._mu||0);this._mu=c,this._cmRender(),e&&($u(this._cmK,1.35,300),this._gold(1e3))}if(i>=500){let e=zu(i,this._ms);e&&(this._ms=e,/^\d+-\d+ · /.test(this.lastBiome||``)||this.runnerMilestone(e))}this.setProgress(r),o&&(this._chapBar(o),this._mOn=!!o.mission)}runnerChapter(e,t,n){let r=this.el.chapPill;r||(r=this.el.chapPill=document.createElement(`div`),r.className=`chap-pill`,this.el.hud.appendChild(r)),this._say(`c`,{text:`chap`+e,prio:t>1||n?3:2,ms:1400,show:()=>(this.el.banner.innerHTML=``,r.textContent=e,r.classList.toggle(`bonus`,!!n),r.classList.remove(`on`),r.offsetWidth,r.classList.add(`on`),clearTimeout(this._chapT),this._chapT=setTimeout(()=>r.classList.remove(`on`),1400),()=>{clearTimeout(this._chapT),r.classList.remove(`on`)})})}_chapBar(e){let n=this.el.chapBar;if(!e.chapterId&&!e.chapter){n&&!n.hidden&&(n.hidden=!0);return}n||(n=this.el.chapBar=document.createElement(`div`),n.className=`chap-bar`,n.append(document.createElement(`i`),document.createElement(`b`)),this.el.goal.appendChild(n));let r=Math.round(Lu(e.chapterFrac)*100),i=e.chapterLeft>0&&e.chapterLeft<=100,a=(e.chapter*128+r)*8+ +!!e.chapterBonus+(e.chapterClean?2:0)+(i?4:0);if(a===this._chK&&!n.hidden)return;this._chK=a,n.hidden=!1,r>(this._chP||0)&&!n.classList.contains(`pulse`)&&(n.classList.add(`pulse`),setTimeout(()=>n.classList.remove(`pulse`),450)),this._chP=r,n.classList.toggle(`bonus`,!!e.chapterBonus),n.classList.toggle(`dirty`,!e.chapterClean),n.classList.toggle(`near`,i),n.firstChild.style.transform=`scaleX(${r/100})`;let o=e.chapterBonus?`BONUS`:`BÖL `+e.chapter;o!==this._chL&&(this._chL=o,n.lastChild.textContent=o,this.el.goal.dataset.ch=t(o))}runnerMilestone(e){let t=Bu(e),n=Vu(e);this._say(`c`,{text:`ms`+e,prio:2,ms:1500,show:()=>{let r=document.createElement(`div`);r.className=`b ms${e%2?``:` km`}`;let i=document.createElement(`b`);i.textContent=t;let a=document.createElement(`small`);return a.textContent=n,r.append(i,a),this.el.banner.innerHTML=``,this.el.banner.appendChild(r),this.el.chapPill?.classList.remove(`on`),this.flash(`gold`),ed(`chime`),()=>{r.getAnimations?.().forEach(e=>e.cancel()),r.style.opacity=`0`,this.el.banner.innerHTML=``}}})}_progSnap(){let e={level:1,frac:0,xp:0,tok:0,sid:``,needs:[]};try{let t=I.levelInfo();e.level=t.level,e.frac=t.frac,e.xp=I.xp}catch{}try{let t=I.season();e.tok=t.tokens,e.sid=t.id,e.needs=t.tiers.map(e=>e.need)}catch{}return e}runnerVitals(e){let{tier:t,tiers:n,grow:r,gap:i,yetiMax:a,helmet:o,helmetT:s,magnet:c,rocket:l,x2:u,superjump:d,sled:f,sledCd:p,yeti:m}=e,h=m&&m.mode||``,g=m?Math.round(Lu(m.frac)*50):a?Math.round(Lu(1-i/a)*50):0,_=this._vit||(this._vit={tier:-2,g:-1,yf:-1,ym:``,h:0,m:0,r:0,x:0,s:0,sl:0,sc:0}),v=Math.round(r*20);if(this.lastVitals===``||_.tier!==t||_.g!==v||_.yf!==g||_.ym!==h||_.h!==+!!o||_.m!==+!!c||_.r!==+!!l||_.x!==+!!u||_.s!==+!!d||_.sl!==+!!f||_.sc!==+!!p){if(_.tier=t,_.g=v,_.yf=g,_.ym=h,_.h=+!!o,_.m=+!!c,_.r=+!!l,_.x=+!!u,_.s=+!!d,_.sl=+!!f,_.sc=+!!p,this.lastVitals=`x`,this.lastTier!==t||!this.el.pips.children.length){this.lastTier=t;let e=``;for(let r=0;r<n;r++){let n=12+r*3.5;e+=`<div class="pip ${r>t?`off`:t===0?`danger`:``}" style="width:${n}px;height:${n}px"></div>`}this.el.pips.innerHTML=e}if(cd(this.el.grow,`scaleX(${v/20})`),m||a){let e=Lu(m?m.frac:1-i/a);cd(this.el.yetiFill,`scaleX(${Math.round(e*50)/50})`),this.el.yeti.classList.toggle(`close`,m?h===`stumble`:i<14),sd(this.el.yetiLbl,h===`stumble`?`YETİ ARKANDA!`:h===`hold`?`YETİ ENSENDE`:``)}sd(this.el.powers,`${f?`🛷`:``}${o?`⛑️`:``}${c?`🧲`:``}${l?`🚀`:``}${u?`✖️+3`:``}${d?`👟`:``}`)}}runnerSizeTick(){let e=B(`hud-growbar`);e&&(e.classList.remove(`tick`),e.offsetWidth,e.classList.add(`tick`),setTimeout(()=>e.classList.remove(`tick`),520))}_pillHome(){let e=this.el.toastSoft;e.classList.remove(`res`,`inres`),this._tsHome||(this._tsHome=e.parentNode),this._tsHome&&e.parentNode!==this._tsHome&&this._tsHome.appendChild(e)}shareCardBtn(e){let t=document.getElementById(`btn-card`);t||(t=document.createElement(`button`),t.id=`btn-card`,t.className=`btn big`,this.el.retry.after(t)),e.mode===`YETİ RUSH`?this.el.menuBtn.after(t):this.el.retry.after(t),window.__cigUi=this,t.style.display=``;{let e=document.getElementById(`btn-share`);e&&(e.style.display=`none`)}t.innerHTML=Qn(`📸`),t.setAttribute(`aria-label`,`PAYLAŞ`),t.title=`PAYLAŞ`,t.classList.toggle(`rec`,!!e.isRec),t.onclick=()=>{t.disabled=!0,Promise.resolve().then(()=>this.hooks?.shareCard?.(e)).catch(()=>{}).finally(()=>{t.disabled=!1})}}showRunnerResult(e){let{distance:n=0,score:r=0,coins:i=0,canRevive:a=!1,onRevive:o=null}=e||{};this.runnerDanger(0,0,0),this.chaseVig(0),this.runnerGoal(null),this.runnerTicker(null),this.el.chapBar&&(this.el.chapBar.hidden=!0),this.runnerSurge(!1),this.clearTimers(),this.turnCue(0),this.hideRunnerRevive(),this.runnerTutor(null),this.el.hud.classList.add(`hidden`),this.el.coins.classList.add(`hidden`),this.el.flow.classList.add(`hidden`),this.el.record.classList.add(`hidden`),this.el.vitals.classList.add(`hidden`),this.el.yeti.classList.add(`hidden`),this.el.toastSoft.classList.add(`res`),this.hint(!1);let s=id(e&&e.cause,e&&e.killKind),c=(e&&e.cause&&nd[e.cause]?s.title:e&&e.title)||s.title,l=!!(e&&(e.isBestDist??e.isBest)),u=Wu(l,r,this._best),d=Ku(e||{},this._best);u.score=d.rec;let f=9;try{f=L.runsTotal()}catch{}let p=f<=2,m=f>=4,h=f>=5,g=e&&e.prog,_=e&&e.nearest?null:g&&g.near,v=u.score,y=Gu({dist:!1,score:u.score}),b=this.missionBlock(e&&e.missions);m||(b.html=``,b.notices=b.notices.filter(e=>e.kind!==`mission`&&e.kind!==`missionset`));let x=this.el.resExtra,S=e&&e.tip||s.tip,C=(e,t=``)=>`<span class="rx-c${t}">${e}</span>`,w=[C(`🏔 ${V(n)} m`,u.dist?` gold`:``)];e?.auroraWins&&w.push(C(`${t(`KUTUP AKIMI`)} ×${e.auroraWins}`,` cy`)),this._coinsEarned=i>0,e&&e.perk&&w.push(C(`${e.perk.icon}`)),(this._bestCombo||0)>=3&&w.push(C(`🔥 x${this._bestCombo}`));let T=0;try{T=Math.floor(Number(e&&(e.seasonTokens??(e.stats&&e.stats.seasonTokens)))||I.stats().seasonTokens||0)}catch{T=0}T>0&&w.push(C(`+${V(T)} 🧣`));let E=i+(g?g.coins:0),D=[];this._gainTot=E,E>0&&D.push(C(`❄️ +${V(E)}`,` rx-coin`)),h&&g&&g.rv&&g.rv.place&&D.push(C(`🏁 #${g.rv.place}${g.rv.was>g.rv.place?` ▲`+(g.rv.was-g.rv.place):``}`,` cy`));let O=null;if(g&&g.pb&&g.pb.improved.length){for(let e of g.pb.improved)(!O||e.v/e.old>O.v/O.old)&&(O=e);D.push(C(`${yn[O.k]} ${t(_n[O.k])} ▲`,` cy`))}g&&g.streak&&g.streak.n>=2&&D.push(C(`🔥 ${t(`REKOR SERİSİ`)} ${g.streak.n}`,` fire`));let ee=D.length?`<div class="rx-row">${D.join(``)}</div>`:``;if(e&&e.mystery&&e.mystery.length){let n={coins:0,score:0,gem:0,chest:0};for(let t of e.mystery)n[t.k]+=t.v;let r=[n.coins?`❄️ +${V(n.coins)}`:``,n.score?`★ +${V(n.score)}`:``,n.gem?`💎 +${n.gem}`:``,n.chest?`🎁 +${n.chest}`:``].filter(Boolean).join(` · `);ee=`<div class="rx-mb"><span>${Qn(`🎁`)} ${t(`GİZEM KUTUSU`)} ×${e.mystery.length}</span><b>${r}</b></div>`+ee}g&&g.pen&&(ee+=`<div class="rx-line rx-pg2">🐧 ${t(`KURTARILAN:`)} ${V(g.pen.run)} · ${t(`KÖY:`)} ${V(g.pen.total)}${g.pen.goal?` · ❄️ +`+g.pen.goal:``}${g.pen.ms&&g.pen.ms.length?` · <b class="rv-you">${t(`YENİ KÖY ROZETİ!`)}</b>`:``}</div>`);let k=null;try{k=this.hooks?.nextPower?.()||null}catch{k=null}let te=null;try{te=this.hooks?.affordItem?.()||null}catch{te=null}let ne=null;try{let e=I.firstSteps();if(e.runs<=1&&!(this._best>0)){let t=e.pending.map(e=>(/Bedava skin: ([^·]+)/.exec(e)||[])[1]).find(Boolean);ne=t?Nn.find(e=>e.name===t.trim())||null:e.next===1&&Nn.filter(e=>e.price>0&&!e.unlock&&!L.isOwned(`skin`,e.id)).sort((e,t)=>e.price-t.price)[0]||null}}catch{ne=null}let re=!ne&&!!(k&&k.name)&&(k.afford||!(te&&i>0)),ie=!ne&&!re&&!!te&&i>0;this._nupAfford=!!(k&&k.afford),this._nupOn=re,ie&&(ee=`<button type="button" class="rx-aff"><div>${Qn(te.icon)} <b>${t(te.name)}</b></div><small class="ru-d">${t(`ALABİLİRSİN!`)} ❄️ ${V(te.price)} ▶</small></button>`+ee);let ae=``;if(ne&&(ee=(ae=`<button type="button" class="rx-up ok rx-ftue${p?` big`:``}"><div>${Qn(`🎁`)} ${t(`Bedava top açıldı:`)} <b>${t(ne.name)}</b></div><small class="ru-d">${t(L.selected(`skin`)===ne.id?`TAKILDI ✓`:`TAK ▶`)}</small></button>`)+ee),re){let e=Math.max(0,k.price-k.have),n=Math.round(Lu(k.have/Math.max(1,k.price))*100);ee=`<button type="button" class="rx-up${k.afford?` ok`:``}"><div>${Qn(k.icon)} ${t(`Sıradaki:`)} <b>${t(k.name)}</b> · ${k.afford?t(`ALABİLİRSİN!`)+` ▶`:V(e)+` ❄️ `+t(`kaldı`)}</div>${k.desc?`<small class="ru-d">${t(k.desc)}</small>`:``}<div class="ru-b"><i style="width:${k.afford?100:n}%"></i></div></button>`+ee}let oe=this.progressBlock()+`<div class="rx-row">${w.join(``)}</div>`;if(e&&e.perk&&(oe+=`<div class="rx-line">${e.perk.icon} ${t(e.perk.name)}</div>`),e&&e.mutator&&(oe+=`<div class="rx-line"><span>${t(`BU HAFTA: `+e.mutator.name)}</span> ${e.mutator.icon}${e.mutator.score>1?` · `:``}${e.mutator.score>1?`<span>${t(`x`+e.mutator.score+` puan`)}</span>`:``}</div>`),e&&e.weeklyBest&&(oe+=`<div class="rx-line">🏆 Haftalık rekor! ${V(e.weeklyRecord||r)}</div>`),g){let e=[];if(g.medal&&e.push(`${vn[g.medal].icon} ${t(vn[g.medal].name)} +${vn[g.medal].coins} ❄️`),g.lad&&g.lad.up?e.push(`${g.lad.info.icon} ${Yu(g.lad.info)} +${V(g.lad.coins)} ❄️`):g.lad&&g.lad.retro&&g.lad.coins&&e.push(`${t(`Eski puanların:`)} ${V(g.lad.coins)} ❄️`),g.pb)for(let n of g.pb.improved)e.push(`${yn[n.k]} ${t(_n[n.k])} ${V(n.old)} → ${V(n.v)}`);g.streak&&g.streak.n>=2&&e.push(`🔥 ${t(`REKOR SERİSİ`)} ${g.streak.n}${g.streak.reward?` +`+g.streak.reward.coins+` ❄️`:``}`);let n=g.rv;if(h&&n&&n.place){e.push(`${t(`Haftalık sıra`)} #${n.place}${n.was>n.place?` ▲`+(n.was-n.place):``}`);for(let r of n.rows)e.push(`<span class="${r.you?`rv-you`:`rv-bot`}">#${r.place} ${r.you?t(`Sen`):r.name} · ${V(r.score)}</span>`);e.push(`<small class="rv-note">${t(n.note||`Bilgisayar rakipleri`)}</small>`)}g.dc&&e.push(`🎯 ${[0,1,2].map(e=>g.dc.claimed&1<<e?`●`:`○`).join(` `)} · ${t(`Deneme`)} ${Math.min(3,g.dc.n)}/3${g.dc.counted?``:` (-)`}${g.dc.coins?` +`+g.dc.coins+` ❄️`:``}`);let r=g.settle;r&&r.place&&e.push(`${t(`Geçen hafta`)} #${r.place}: +${V(r.coins)} ❄️`),oe+=e.map(e=>`<div class="rx-line rx-pg2">${e}</div>`).join(``)}e&&e.synergies&&(oe+=`<div class="rx-line">${t(`SİNERJİ:`)} ${e.synergies.map(e=>t(e)).join(` · `)}</div>`);let se=e&&e.daily,ce=``;if(se){let e=Math.max(se.best||0,n);ce=`🏔 PATPAT Günün Rush'ı #${se.num} — ${V(n)} m`+((this._bestCombo||0)>=3?` 🔥x${this._bestCombo}`:``),oe+=`<div class="rx-line">GÜNÜN RUSH'I #${se.num}: ${V(n)} m${e>n?` · EN İYİ ${V(e)} m`:``}</div>`}let le=[];try{let e=I.missionsReport();le=e&&e.rows||[]}catch{le=[]}!le.length&&Array.isArray(e&&e.missions)&&(le=e.missions.slice(0,3)),le=m?le.slice(0,3):[];let ue=null,de=-1;for(let e of le){if(e.done||!(e.goal>0))continue;let t=(e.value||0)/e.goal;t>de&&(de=t,ue=e)}oe+=ue?`<div class="rx-goal rx-next"><div class="rg-h">SIRADAKİ HEDEF</div><div class="rg-goal">${Qn(ue.icon||`📜`)} ${ue.text} <b>${V(Math.floor(ue.value||0))}/${V(ue.goal)}</b></div><div class="rg-b"><i class="gain" style="width:${Math.round(Lu(de)*100)}%" data-to="${Math.round(Lu(de)*100)}"></i></div></div>`:this.goalBlock(i,!0),b.html&&(oe+=b.html),S&&!u.score&&(ee=`<div class="rx-advice">${t(S)}</div>`+ee),p&&(oe=``,ee=`<div class="rx-line rx-dist">🏔 ${V(n)} m · ${t(`MESAFE REKORU`)} ${V(Math.max(this._bestD||0,n))} m</div>`+ae,this._nupOn=!0,this._nupAfford=!1),oe&&(ee+=`<div class="rx-qtoggle">▸ Detaylar</div><div class="rx-qlist hidden">${oe}</div>`);let fe=!g&&!!ue&&!!d.goal&&d.goal===e.nextGoalText&&e.nextGoalKind===`mission`;if(fe&&!p&&!this._nupAfford&&(ee=`<div class="rx-ms" style="--f:${Math.round(Lu(de)*100)}%">${t(d.goal)}<span class="rx-pips">${le.map(e=>e.done?`●`:`○`).join(``)}</span></div>`+ee),!p&&g&&g.lad&&(g.lad.info||!(g.rv&&g.rv.place))){let e=g.lad.info,n=Math.max(this._best||0,r),i=e?e.col:`#d9a066`,a=g.lad.to>=bn?0:pn[g.lad.to]-n;ee=`<div class="rx-lad${g.lad.up?` up`:``}" style="--lc:${i}"><span class="lb">${e?e.icon+` `+qu(Yu(e)):`❄️ `+qu(t(`SIRA YOK`))}</span><span class="lp">${Xu(n,g.lad.to)}</span>${a>0&&!(_&&_.k===`ladder`)?`<small>${t(V(a)+` kaldı`)}</small>`:``}</div>`+ee}e&&e.route&&e.route.length>1&&(ee=`<div class="rn-road">${t(`ROTAN`)} <span>${e.route.slice(-9).join(`›`)}</span></div>`+ee),e&&e.nearest&&(ee=`<div class="rn-near"><b>${e.nearest.text}</b><div><i style="width:${Math.round(Lu(e.nearest.frac)*100)}%"></i></div></div>`+ee),this._pillHome(),x.innerHTML=ee;{let e=this.el.toastSoft,t=x.querySelector(`.rx-lad`);e.classList.add(`res`,`inres`),t?t.after(e):x.insertBefore(e,x.firstChild)}let pe=x.querySelector(`.rx-qtoggle`),me=x.querySelector(`.rx-aff`);me&&te&&(me.onclick=()=>{try{this.hooks?.shopItem?.(te.kind,te.id)}catch{}});let he=x.querySelector(`.rx-ftue`);he&&(he.onclick=()=>{try{L.select(`skin`,ne.id)}catch{}he.querySelector(`small`).textContent=t(`TAKILDI ✓`)});let ge=x.querySelector(`.rx-up:not(.rx-ftue)`);ge&&(ge.onclick=()=>{try{this.hooks?.power?.(k&&k.id)}catch{}}),pe&&(pe.onclick=()=>{let e=x.querySelector(`.rx-qlist`).classList.toggle(`hidden`);pe.textContent=pe.textContent.replace(/^[▸▾]/,e?`▸`:`▾`);let t=x.parentNode;!e&&t&&(t.scrollTop=Math.max(0,pe.offsetTop-t.offsetTop-4))}),x.classList.toggle(`hidden`,!ee),this.lastShareText=ce,this._fxSkip=!1,this.el.result.classList.remove(`fast`),this._skipOn||(this._skipOn=1,this.el.result.addEventListener(`pointerdown`,e=>{e.target.closest(`button`)||(this._fxSkip=!0,this.el.result.classList.add(`fast`))})),this.el.result.classList.remove(`hidden`),this.el.result.classList.add(`runner`,`rr`),this.shareCardBtn({mode:`YETİ RUSH`,big:V(n),unit:`metre`,isRec:l,challenge:g&&g.lad&&g.lad.info?`${g.lad.info.icon} ${Yu(g.lad.info)}${g.rv&&g.rv.place?` · #`+g.rv.place:``} · ${t(`Beni geçebilir misin?`)}`:`Beni geçebilir misin? 🏔️`}),this.el.resTitle.textContent=c;let _e=v&&!Qu(),ve=g&&!v&&g.medal?`${vn[g.medal].icon} ${qu(t(vn[g.medal].name))}`:g&&!v&&O?qu(t(`YENİ EN İYİ`)):``;this.el.resBadge.classList.toggle(`hidden`,!v&&!ve||_e),this.el.resBadge.classList.toggle(`medal`,!!ve),this.el.resBadge.style.setProperty(`--mc`,g&&g.medal?vn[g.medal].col:`#7fe9ff`),this.el.resBadge.textContent=ve||y,this.el.resLabel.textContent=t(`SKOR`);let ye=t(d.delta&&d.delta[0]===`+`?d.delta+` ESKİ REKORDAN`:d.delta),be=_?t(Ju(_)):``;if(this.el.resTons.textContent=_e?``:g&&!d.rec?be:ye,g&&_&&!_e&&!Qu()){let e=d.rec?this.el.resSub:this.el.resTons,n=performance.now(),r=()=>{let i=Math.min(1,(performance.now()-n)/400);e.textContent=t(Ju(_,Math.round(_.gap*(1.5-.5*i)))),i<1&&(this._nearRaf=requestAnimationFrame(r))};cancelAnimationFrame(this._nearRaf),r()}this._recReveal=_e?()=>{this.el.resBadge.classList.remove(`hidden`),this.el.resTons.textContent=ye}:null,this.el.resTons.classList.toggle(`dl`,g&&!d.rec?!!be:!!d.delta&&d.delta[0]!==`+`);let xe=!m&&g&&be&&e.nextGoalKind===`mission`;this.el.resSub.textContent=fe||xe&&!d.rec?``:g&&d.rec?be:t(d.goal),this.el.resSub.classList.remove(`chip`),this.el.resSub.style.setProperty(`--f`,`${Math.round(Lu(de)*100)}%`),this.el.resCoins.classList.add(`hidden`),this.el.resCoins.innerHTML=``;let Se=e&&e.reviveCost?e.reviveCost:0,Ce=e&&Number.isFinite(e.crystals)?e.crystals:null;try{Ce===null&&(Ce=L.crystals())}catch{Ce=0}let we=e&&e.coinRevive||0,Te=a&&(!!we||(Se>0?Ce>=Se:Ce>0));if(this.reviveFn=Te&&typeof o==`function`?o:null,this.el.next.classList.toggle(`hidden`,!Te),this.el.next.classList.toggle(`revive`,Te),this.el.next.classList.remove(`next`),this.el.next.textContent=Te?we?`DEVAM ❄ ${we}`:`BENİ KURTAR 💎${Se||1}`:``,this.el.next.classList.remove(`rv-ring`),Te&&(this.el.next.offsetWidth,this.el.next.classList.add(`rv-ring`)),clearTimeout(this._rvTm),this._rvTm=Te?setTimeout(()=>{this.el.next.classList.remove(`rv-ring`)},3e3):0,this.el.retry.classList.remove(`hidden`),this.retryLabel(``),this.el.retry.classList.toggle(`pulse`,!!(g&&g.pulse)),this.el.menuBtn.classList.remove(`hidden`),this.powerBtn(),p){let e=document.getElementById(`btn-card`),t=document.getElementById(`btn-share`);e&&(e.style.display=`none`),t&&(t.style.display=`none`)}this.resultEmote(v),this.resultFx(v),he&&he.classList.remove(`slidein`),this.goalAnimate(),this.el.resPct.classList.toggle(`long`,V(r).length>9),this.countUp(r,e=>{this.el.resPct.textContent=V(e)},600,{tick:!0,done:()=>this.resultScoreDone(v)}),this.flushNotices(b.notices),g&&g.dc&&g.dc.hits.length&&this.timers.push(setTimeout(()=>{ed(g.dc.chest?`milestone`:`chime`,4),g.dc.chest&&(this.confetti(60),this.toastSoft(`🎁 ${t(`GÜNLÜK HEDEF`)}`,{prio:2}))},900)),g&&g.lad&&(g.lad.up||g.lad.retro&&g.lad.coins)&&this.ladderCeremony(g)}ladderCeremony(e){let n=e.lad,r=n.leagueUp||n.retro&&!n.up;this.timers.push(setTimeout(()=>{let e=this.el.resExtra.querySelector(`.rx-lad`);if(!e||!this.el.result||this.el.result.classList.contains(`hidden`))return;if(!Qu()){let t=document.createElement(`div`);t.className=`rx-dim-ov`,document.body.appendChild(t),t.animate([{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:400}).onfinish=()=>t.remove(),setTimeout(()=>t.remove(),700);try{e.animate([{transform:`scale(1.6)`,opacity:0},{transform:`scale(1)`,opacity:1}],{duration:250,easing:`cubic-bezier(.2,1.6,.4,1)`})}catch{}}ed(`milestone`,5);try{qn.haptic(`success`)}catch{}this.confetti(r?140:60),n.leagueUp&&n.info?this.toastSoft(`${t(`TERFİ`)}: ${t(n.info.name)}`,{prio:2,icon:n.info.icon}):n.retro&&n.coins&&this.toastSoft(`${t(`Eski puanların:`)} ${V(n.coins)} ❄️`,{prio:2});let i=this.el.resExtra.querySelector(`.rx-coin`);if(i){let e=this._gainTot||0;this.countUp(e,e=>{i.textContent=`❄️ +`+V(e)},600)}},700))}resultEmote(e){this._emEl&&(this._emEl.remove(),this._emEl=null);let t=null;try{t=Yn(L,`emote`)}catch{t=null}if(!t||!t.e||!this.el.result)return;let n=document.createElement(`div`);n.className=`rx-emote `+t.css,n.textContent=t.e,this.el.result.appendChild(n),this._emEl=n,t.conf&&e&&!Qu()&&this.timers.push(setTimeout(()=>this.confetti(),600))}powerBtn(){let e=this.hooks,t=document.getElementById(`btn-power`);try{L.runsTotal()}catch{}let n=!1;try{n=!!e?.affordPower?.()}catch{n=!1}if(!(e&&e.power&&(n||this._nupAfford||this._coinsEarned)&&!this._nupOn))t&&(t.style.display=`none`);else{if(!t){t=document.createElement(`button`),t.id=`btn-power`,t.className=`btn mid`;let e=document.getElementById(`btn-card`);e?e.before(t):this.el.retry.after(t)}let n=!1;try{n=!!e.affordPower?.()}catch{n=!1}t.style.display=``,t.textContent=`💪 GÜÇ`,t.classList.toggle(`pulse`,n),t.onclick=()=>e.power()}}retryLabel(e){let t=this.el.retry;if(t.textContent=`↻ TEKRAR`,t.classList.remove(`pulse`),e){let n=document.createElement(`small`);n.className=`rt-sub`,n.textContent=e,t.appendChild(n)}}progressBlock(){let e=this._pre;if(!e)return``;let t=this._progSnap(),n=(e,t,n,r)=>`<div class="pg-row ${e}${n.up?` up`:``}"><span class="pg-l">${t}</span><div class="pg-b"><i class="gain" style="transform:scaleX(${n.from.toFixed(3)})" data-to="${n.to.toFixed(3)}"></i></div><b class="pg-v">${r}</b></div>`,r=Hu(e,t),i=Math.max(0,Math.round(t.xp-e.xp)),a=n(`lv`,`SEVİYE ${t.level}${r.up?` ▲`:``}`,r,i?`+${V(i)} XP`:``);if(t.needs.length&&e.sid===t.sid){let r=Uu(e.tok,t.tok,t.needs),i=t.tok-e.tok;r.done||(a+=n(`sz`,`SEZON`,r,`${V(t.tok)}/${V(r.hi)} 🧣${i>0?` +${V(i)}`:``}`))}return`<div class="rx-pg">${a}</div>`}nearQuest(e){let t=null;try{let e=I.missionsReport();t=e&&e.rows}catch{t=null}(!t||!t.length)&&(t=Array.isArray(e)?e:[]);let n=null,r=-1;for(let e of t){if(e.done||!(e.goal>0))continue;let t=(e.value||0)/e.goal;t>r&&(r=t,n=e)}return n?`${V(Math.floor(n.value||0))}/${V(n.goal)} ${n.text}`:``}chaseVig(e){let t=Math.round(e*12)/12;if(t===this._cvK)return;this._cvK=t;let n=this._cvEl;if(!n){if(!t)return;n=this._cvEl=document.createElement(`div`),n.style.cssText=`position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:opacity .25s;background:radial-gradient(ellipse at center,rgba(255,0,0,0) 68%,rgba(220,20,20,.6) 100%)`,document.body.appendChild(n)}n.style.opacity=String(t*.5)}missionBlock(e){let t=null;try{t=I.missionsReport()}catch{t=null}let n=[];try{n=I.takeNotices()}catch{n=[]}let r=t&&t.rows?t.rows:Array.isArray(e)?e.slice(0,3):[];if(!r.length)return{html:``,notices:n};let i=t?t.mult:1,a=!!(t&&t.setDone),o=`<div class="rx-head"><span>GÖREVLER</span><span class="rx-mult${a?` up`:``}">ÇARPAN x${i}${a?` ▲`:``}</span></div>`;for(let e of r.slice(0,3)){let t=Lu((e.value||0)/(e.goal||1));o+=`<div class="rx-m${e.done?` done`:``}${e.justDone?` just`:``}"><span>${Qn(e.icon||`📜`)}</span><span class="rx-t">${e.text}</span><span class="rx-b"><i style="width:${Math.round(t*100)}%"></i></span><span class="rx-c">${e.done?`✓`:``}</span></div>`}return{html:o,notices:n}}goalBlock(e=0,n=!1){e=Math.max(0,Number(e)||0);let r=null;try{r=this.hooks?.nextGoal?.()||null}catch{r=null}let a=null;try{a=I.levelInfo()}catch{a=null}let o=null;try{let e=I.dailyTasks().tasks.filter(e=>!e.done);e.sort((e,t)=>t.value/t.goal-e.value/e.goal),o=e[0]||null}catch{o=null}if(r&&!(r.price>0)&&(r=null),o&&!(o.goal>0)&&(o=null),a&&!(a.need>0)&&(a=null),!r&&!a&&!o)return``;n&&(r?(a=null,o=null):a&&(o=null));let s=`<div class="rx-goal${n?` rx-next`:``}"><div class="rg-h">${n?`SIRADAKİ HEDEF`:`SONRAKİ ÖDÜL`}</div>`,c=(e,t,n=``)=>`<div class="rg-b ${n}"><i class="gain" style="width:${Math.round(Lu(e)*100)}%" data-to="${Math.round(Lu(t)*100)}"></i></div>`;if(r){let n=Math.max(0,r.price-r.have),a=String(r.name).replace(/\s*Sv\d+$/,``),o=(a.match(/[aeıioöuüAEIİOÖUÜ](?=[^aeıioöuüAEIİOÖUÜ]*$)/)||[`e`])[0],l=/[aıouAIOU]/.test(o),u=/[aeıioöuüAEIİOÖUÜ]$/.test(a),d=i()===`en`?t(a)+`:`:`${a}'${u?`y`:``}${l?`a`:`e`}`;s+=n>0?`<div class="rg-goal">${Qn(r.icon)} ${d} <b>${V(n)} ❄️</b> kaldı</div>`:`<div class="rg-goal">${Qn(r.icon)} ${t(r.name)} <b>${t(`HAZIR!`)}</b></div>`,s+=c(r.price>0?Math.max(0,r.have-e)/r.price:0,r.frac),s+=`<div class="rg-sub"><span>${V(r.have)} / ${V(r.price)} ❄️</span>${e?`<em>+${V(e)}</em>`:``}</div>`}return a&&(s+=`<div class="rg-row${a.up?` up`:``}"><span>SEVİYE ${a.level}${a.up?` ▲`:``}</span>${c(a.from??a.frac,a.frac,`sm`)}<b>${a.gain>0?`+${V(a.gain)} XP`:`${V(Math.max(0,a.need-a.cur))} XP`}</b></div>`),o&&(s+=`<div class="rg-row"><span>${o.icon} ${String(o.text).replace(/^[^:]+:s*/,``)}</span>${c(o.value/o.goal,o.value/o.goal,`sm`)}<b>${V(o.value)}/${V(o.goal)}</b></div>`),s+`</div>`}goalAnimate(){this.timers.push(setTimeout(()=>{for(let e of this.el.resExtra.querySelectorAll(`.rg-b i.gain`))e.style.width=`${e.dataset.to}%`;for(let e of this.el.resExtra.querySelectorAll(`.pg-b i.gain`))e.style.transform=`scaleX(${e.dataset.to})`},900))}flushNotices(e){if(!e||!e.length)return;let n=0;for(let r of e)if(r.kind===`mission`&&n<3){let e=r,i=``;try{i=` · `+I.missionsReport().rows.slice(0,3).map(e=>e.done?`●`:`○`).join(``)}catch{}this.timers.push(setTimeout(()=>this.toastSoft(`${e.icon||`🎯`} ${t(`GÖREV TAMAM:`)} ${t(e.text)}${i}`,{long:!0}),700+n*900)),n++}else if(r.kind===`hunt`){let e=r.reward||{};this.timers.push(setTimeout(()=>this.toastSoft(`🔤 ${t(`KELİME TAMAM!`)}${e.coins?` · +❄️${V(e.coins)}`:``}${e.crystals?` +💎${e.crystals}`:``}${e.boxes?` +🎁`:``}`,{prio:2}),700+n*900)),n++}else if(r.kind===`reward`)this.timers.push(setTimeout(()=>this.toastSoft(`🎁 ${t(`ÖDÜL:`)} ${r.names.slice(0,3).map(e=>t(e)).join(` · `)}${r.names.length>3?` +`+(r.names.length-3):``}`,{long:!0,prio:2}),700+n*900)),n++;else if(r.kind===`missionset`){let e=r,t=r.reward||{},i=`${t.coins?` · +❄️${V(t.coins)}`:``}${t.crystals?` +💎${t.crystals}`:``}${t.boxes?` +🎁`:``}`;this.timers.push(setTimeout(()=>this.toastSoft(`✖️ ÇARPAN x${e.multiplier}!${i||` Görev seti tamam`}`),700+n*900)),n++}}countUp(e,t,n=800,r=null){let i=performance.now(),a=0,o=()=>{let s=performance.now(),c=this._fxSkip?1:Math.min(1,(s-i)/n),l=1-(1-c)**3;t(e*l,l),r&&r.tick&&c<1&&s-a>65&&(a=s,ed(`ui`)),c<1?this.raf=requestAnimationFrame(o):r&&r.done&&r.done()};o()}resultFx(e){let t=this.el.result;t.classList.remove(`rec`),this.el.resTons.classList.remove(`pop`);let n=0;for(let e of this.el.resExtra.children)e.classList.add(`slidein`),e.style.animationDelay=`${.5+n*.12}s`,n++;e&&(t.classList.add(`rec`),Qu()||this.timers.push(setTimeout(()=>this.confetti(),1100))),Qu()||this.timers.push(setTimeout(()=>this.coinFly(),1e3))}resultScoreDone(e){let t=this.el.resTons;this._recReveal&&(this._recReveal(),this._recReveal=null),t.classList.remove(`pop`),t.offsetWidth,t.classList.add(`pop`),e?($u(this.el.resPct,1.14,420),ed(`chime`)):ed(`ui`,`confirm`)}confetti(e=34){let t=this.el.result,n=[`#ffd23a`,`#ff5c8a`,`#4fd3ff`,`#7dff6a`,`#fff`,`#b46bff`],r=document.createElement(`div`);r.className=`confetti`;let i=``;for(let t=0;t<e;t++){let e=Math.random()*Math.PI*2,r=90+Math.random()*190;i+=`<i style="background:${n[t%n.length]};--x:${Math.round(Math.cos(e)*r)}px;--y:${Math.round(Math.sin(e)*r-60)}px;--r:${Math.round(Math.random()*720-360)}deg;animation-delay:${(Math.random()*.15).toFixed(2)}s"></i>`}for(let e=0;e<6;e++){let t=e/6*Math.PI*2;i+=`<b style="--x:${Math.round(Math.cos(t)*130)}px;--y:${Math.round(Math.sin(t)*130-60)}px">★</b>`}r.innerHTML=i,t.appendChild(r),ed(`chime`),setTimeout(()=>r.remove(),2200)}coinFly(){let e=this.el.resCoins,t=this.el.resPct;if(!e||e.classList.contains(`hidden`)||!e.textContent)return;let n,r;try{n=t.getBoundingClientRect(),r=e.getBoundingClientRect()}catch{return}for(let t=0;t<6;t++){let i=document.createElement(`div`);i.className=`coin-fly`,i.textContent=`❄️`,i.style.left=`${n.left+n.width/2}px`,i.style.top=`${n.top+n.height/2}px`,this.el.result.appendChild(i);let a=r.left+r.width/2-(n.left+n.width/2),o=r.top+r.height/2-(n.top+n.height/2);try{let n=i.animate([{transform:`translate(-50%,-50%) scale(1.2)`,opacity:1},{transform:`translate(calc(-50% + ${a*.5+(t-3)*14}px),calc(-50% + ${o*.3-30}px)) scale(1)`,opacity:1,offset:.5},{transform:`translate(calc(-50% + ${a}px),calc(-50% + ${o}px)) scale(0.5)`,opacity:.6}],{duration:650,delay:t*70,easing:`ease-in`,fill:`backwards`});n.onfinish=()=>{i.remove(),t===5&&(e.classList.remove(`pop`),e.offsetWidth,e.classList.add(`pop`),ed(`ui`))}}catch{i.remove()}}}hideResult(){this.el.result.classList.remove(`rec`),this.el.result.querySelectorAll(`.confetti,.coin-fly`).forEach(e=>e.remove()),this.clearTimers(),this._pillHome(),this.el.toastSoft.innerHTML=``,this.el.result.classList.add(`hidden`),this.el.flow.classList.remove(`hidden`),this.lastFlow=null,this.el.record.classList.remove(`hidden`),this.el.hud.classList.remove(`hidden`),this.el.coins.classList.remove(`hidden`),this.el.vitals.classList.remove(`hidden`),this.el.yeti.classList.remove(`hidden`),this.reviveFn=null,this.lastVitals=``}showRunnerRevive({title:e,distance:t,cost:n,crystals:r}){this.el.rvTitle.textContent=e||`PATLADIN!`,this.el.rvDist.textContent=`${V(t||0)} m`,this.el.btnRevive.textContent=`BENİ KURTAR 💎${n}`,this.el.btnRevive.classList.toggle(`poor`,Number.isFinite(r)&&r<n),this.el.btnReviveEnd.textContent=`KOŞUYU BİTİR`,this.el.revive.classList.remove(`hidden`)}hideRunnerRevive(){this.el.revive.classList.add(`hidden`)}laneWarnClear(){this.el.floats.querySelectorAll(`.lane-warn`).forEach(e=>e.remove())}bannerLow(e){this.el.banner.classList.toggle(`sp-low`,!!e)}laneWarn(e,t,n,r){let i=performance.now();if(i-(this._laneAt||0)<500)return;this._laneAt=i;let a=document.createElement(`div`);if(a.className=`lane-warn`,a.textContent=t===`boulder`?`⚠`:`❗`,Number.isFinite(n)){let e=window.innerHeight||800;a.style.left=`${Math.round(Math.max(24,Math.min((window.innerWidth||390)-24,n)))}px`,Number.isFinite(r)&&(a.style.top=`${Math.round(Math.max(e*.2,Math.min(e*.62,r-36)))}px`)}else a.style.left=`${50+(e-1)*26}%`;this.el.floats.appendChild(a),setTimeout(()=>a.remove(),1100)}showPerks(e,t,n){if(!e||!e.length||/KALICI/i.test(String(t)))return;let r=e[Math.floor(Math.random()*e.length)];this.toastSoft(`${r.icon} ${r.name}`);try{n&&n(r)}catch{}}runnerDanger(e,n,r){if(e===this._dgD&&n===this._dgC&&r===this._dgR)return;this._dgD=e,this._dgC=n,this._dgR=r;let i=this.dangerEl||(this.dangerEl=document.getElementById(`danger`)),a=[];r&&a.push(t(`RİSK MODU: ÇARPAN +${r}`));let o=a.join(` · `);o!==this.lastDanger&&(this.lastDanger=o,i.textContent=o,i.classList.toggle(`hidden`,!o))}runnerGoal(e,t=0,n,r){e===`fury`&&(n===void 0&&(n=t),t=0),n===void 0&&(n=0),e===`cp`&&n<.8&&(e=null);let i=Math.round(Math.max(0,Math.min(1,n))*100);if(e===this.gMode&&t===this.gVal&&i===this.gPct&&r===this.gTxt)return;let a=this.el.goal,o=e!==this.gMode;o&&(a.classList.toggle(`hidden`,!e),this.el.hud.classList.toggle(`has-goal`,!!e),a.classList.remove(`cp`,`rec`,`rage`,`new`,`fury`,`cannon`),e&&a.classList.add(e===`boss`?`rage`:e===`fury`?`fury`:e===`cannon`?`cannon`:e===`clean`?`cp`:e)),e&&(o||t!==this.gVal||r!==this.gTxt)&&(this.el.goalLbl.textContent=r||(e===`clean`?t>0?`TEMİZ KAT: ${t} m`:`TEMİZ KAT`:e===`cp`?`SIRADAKİ: ${t} m`:e===`rec`?`REKORA ${t} m`:e===`new`?`YENİ REKOR!`:e===`cannon`?`KAR KANONU ×${t}`:e===`boss`?`YETİ ÖNÜNDE!`:e===`fury`?`YETİ ÖFKESİ`:`⚠ YETİ ÖFKESİ`)),e&&(o||i!==this.gPct)&&(this.el.goalFill.style.transform=`scaleX(${i/100})`),r&&!o&&i>this.gPct&&this.runnerGoalPop(),this.gMode=e,this.gVal=t,this.gPct=i,this.gTxt=r}_hudEl(e,t){let n=this[`_e`+e];return n||(n=this[`_e`+e]=document.createElement(`div`),n.id=e,n.innerHTML=t,(e===`hud-ident`||e===`hud-hunt`?this._row2():this.el.hud).appendChild(n)),n}_row2(){let e=this._r2;return e||(e=this._r2=document.createElement(`div`),e.id=`hud-row2`,this.el.hud.appendChild(e)),e}runnerIdent(e,n,r,i){if(e==null){this._eIdent&&this._eIdent.classList.add(`hidden`),this._idK=``;return}let a=this._hudEl(`hud-ident`,`<b></b><small></small>`),o=e+`:`+n+`:`+r;o!==this._idK&&(this._idK=o,a.classList.remove(`hidden`),a.firstChild.textContent=`x`+e,a.lastChild.textContent=t(`SET`)+` `+n+`/`+r),i&&(a.classList.remove(`pop`),a.offsetWidth,a.classList.add(`pop`))}runnerIdentBig(e){this._eIdent&&this._eIdent.classList.toggle(`big`,!!e)}runnerHunt(e,t){if(!e){this._eHunt&&this._eHunt.classList.add(`hidden`),this._huK=``;return}let n=this._hudEl(`hud-hunt`,``),r=e.word+e.found.join(``);if(r!==this._huK){this._huK=r,n.classList.remove(`hidden`),n.textContent=``;for(let t=0;t<e.word.length;t++){let r=document.createElement(`i`);r.textContent=e.word[t],r.className=e.found[t]?`on`:t===e.next?`nx`:``,n.appendChild(r)}}if(t>=0&&n.children[t]){let e=n.children[t];e.classList.remove(`pop`),e.offsetWidth,e.classList.add(`pop`)}}runnerCard(e,t,n,r,i){let a=this._hudEl(`hud-card`,`<small></small><b></b><em></em>`);a.children[0].textContent=e||``,a.children[1].textContent=t||``,a.children[2].textContent=i||``,dd(a.children[1],.86),a.className=`on `+(n||`goal`),a.style.animationDuration=(r||1500)+`ms`,a.style.animation=`none`,a.offsetWidth,a.style.animation=``,clearTimeout(this._cardTm),this._cardTm=setTimeout(()=>a.classList.remove(`on`),r||1500)}runnerStars(e){let t=this.el.rStars;if(!e){t&&(t.style.display=`none`);return}t||(t=this.el.rStars=document.createElement(`div`),t.style.cssText=`position:absolute;left:50%;transform:translateX(-50%);top:calc(var(--sat,0px) + 58px);font-size:18px;letter-spacing:4px;pointer-events:none;text-shadow:0 1px 3px #0008`,this.el.hud.appendChild(t));let n=e.join(``);n!==this._rsK&&(this._rsK=n,t.style.display=``,t.textContent=e.map(e=>e===2?`★`:e===1?`☆`:`·`).join(``))}runnerGoalPop(){let e=this.el.goal;e.classList.remove(`pop`),requestAnimationFrame(()=>e.classList.add(`pop`)),clearTimeout(this.popT),this.popT=setTimeout(()=>e.classList.remove(`pop`),650)}runnerGoalNudge(e){this.el.goal.classList.toggle(`nudge`,!!e)}runnerSurge(e){e!==this.surgeOn&&(this.surgeOn=e,this.el.yeti.classList.toggle(`surge`,e))}runnerMom(e,t){let n=this.el.mom||(this.el.mom=document.getElementById(`hud-mom`));n&&(n.style.setProperty(`--m`,e.toFixed(2)),n.classList.toggle(`on`,e>.02||!!t),n.classList.toggle(`hot`,e>.9&&!t),n.classList.toggle(`blast`,!!t),n.classList.toggle(`s1`,e>=.34&&e<.67),n.classList.toggle(`s2`,e>=.67),document.body.classList.toggle(`blast`,!!t))}runnerFlow(e,t){let n=e*100+Math.round(t*50);n!==this.lastFlow&&(this.lastFlow=n,this.el.flowFill.style.width=`${Math.round(t*100)}%`,this.el.flowLbl.textContent=e?`AKIŞ +${e}`:`AKIŞ`,this.el.flow.className=`hud-flow l${e}${e===0&&t<.04?` hidden`:``}`)}runnerRecord(e,t){if(t===void 0){if(e===this.lastRec)return;this.lastRec=e,this.el.record.textContent=e?`REKOR ${V(e)}`:``;return}let n=t>e,r=!n&&e>=50&&e-t<=400?Math.max(1,Math.ceil(e-t)):0;r!==(this._rg||0)&&(this._rg=r,this._co!=null&&this._coinsRender());let i=n?Math.floor(t/1e3):-1,a=Math.round(e);if(a!==this._rb||i!==this._rk||this.lastRec!==`d`){if(this._rb=a,this._rk=i,this.lastRec=`d`,!e){this.el.record.textContent=``;return}this.el.record.textContent=n?`HEDEF ${i+1} km`:`REKOR ${V(e)} m`}}speedLines(e){let t=this.speedEl||(this.speedEl=document.getElementById(`speedlines`)),n=Math.max(0,Math.min(1,(e-.6)/.4)),r=Math.round(n*10)/10;r!==this.lastSpeed&&(this.lastSpeed=r,t.style.opacity=String(r*.25),t.classList.toggle(`on`,r>0))}flash(e=`hit`){let t=this.flashEl||(this.flashEl=document.getElementById(`flash`)),n=performance.now();n-(this._flashAt||0)<250||(this._flashAt=n,t.className=``,t.offsetWidth,t.className=e)}setMenuBest(e){this.el.menuBest.textContent=e}startRun(e){td(),this.clearTimers(),this.resetHud(),this.el.resExtra?.classList.add(`hidden`),this.el.flow?.classList.add(`hidden`),this.el.record?.classList.add(`hidden`),this.el.vitals.classList.add(`hidden`),this.el.yeti.classList.add(`hidden`),this.el.result.classList.remove(`runner`,`rr`),this.el.resCoins.classList.add(`hidden`),this.el.resLabel.textContent=`kasaba yıkıldı`,this.el.coins.classList.add(`hidden`),this.runnerGoal(null),this.el.hud.classList.remove(`cig-endless`),this.el.menu.classList.add(`hidden`),this.el.result.classList.add(`hidden`),this.el.hud.classList.remove(`hidden`),this.el.level.textContent=e,this.el.floats.innerHTML=``,this.floatCount=0,this._annReset(),this.comboReset(),this.scoreReset()}hint(e,t=`sürükle`,n=2e3){this.el.hint.classList.toggle(`hidden`,!e),e&&(this.el.hint.lastElementChild.textContent=t),clearTimeout(this._hintT),e&&(this._hintT=setTimeout(()=>this.el.hint.classList.add(`hidden`),Math.min(n,3500))),e&&dd(this.el.hint.lastElementChild,.7)}setTons(e){let t=Iu(e);t!==this.lastTonsText&&(this.el.tons.textContent=t,this.lastTonsText=t)}pulse(){this.el.tons.classList.add(`pulse`),clearTimeout(this.pulseT),this.pulseT=setTimeout(()=>this.el.tons.classList.remove(`pulse`),90)}setProgress(e){let t=Math.round(Math.max(0,Math.min(1,e))*200)/2;if(t===this._prog)return;this._prog=t;let n=`${t}%`;this.el.prog.style.width=n,this.el.dot.style.left=n}_comboMsg(e){let t=this.el.hud;if(!t||t.classList.contains(`rush`)||t.classList.contains(`hidden`)||!/KOMBO/.test(e))return!1;if(this._crushOn)return!0;let n=/KOMBO x(\d+)/.exec(e),r=/\+(\d+) KOMBO/.exec(e);return r&&(this._cmBonus=`+${r[1]} 🪙`),n&&+n[1]>this._cmN?this._comboSet(+n[1],1600):this._cmRender(),clearTimeout(this._cmMsgT),this._cmMsgT=setTimeout(()=>{this._cmBonus=``,this._extCombo?this._cmRender():(this._cmN=0,this._cmT=0,this._cmb&&(this._cmb.className=`cmb`))},1800),!0}setCombo(e){e>0&&(this._extCombo=!0),this._comboSet(e,3200)}comboReset(){clearTimeout(this._dT),this._dN=0,this._cmN=0,this._mu=0,this._bestCombo=0,this._extCombo=!1,this._cmT=0,this._mSh=0,this._mLb=0,this._mFirst=!1,clearTimeout(this._mLbT),clearTimeout(this._mFT),this._cmb&&(this._cmb.className=`cmb`)}_mkCmb(){let e=document.createElement(`div`);return e.className=`cmb`,e.innerHTML=`<span class="cmb-n"></span><i class="cmb-bar"><b></b></i>`,this._cmK=document.createElement(`b`),this._cmK.className=`ch k`,this._cmKs=document.createElement(`small`),this._cmKe=document.createElement(`em`),this._cmKu=document.createElement(`u`),this._cmK.append(this._cmKs,this._cmKe,this._cmKu),this._cmM=document.createElement(`b`),this._cmM.className=`ch m`,e.firstChild.appendChild(this._cmK),e.firstChild.appendChild(this._cmM),this._row2().appendChild(e),this._cmb=e,this._cmn=e.firstChild,this._cmbar=e.lastChild.firstChild,e}_cmRender(){let e=this._cmb||this._mkCmb();if(e.classList.contains(`broke`))return;let n=this._cmN>=3?this._cmN:0,r=this._mu||0;if(this.el.hud.classList.contains(`rush`)){let n=r>1?Math.round(r*10)/10:1,i=this._mSh||0;this._mSh=n,!i&&n>1&&(this._mFirst=!0,clearTimeout(this._mFT),this._mFT=setTimeout(()=>{this._mFirst=!1,this._cmRender()},4e3)),i&&n!==i&&(this._mLbV=Math.abs(n-i)>=.3?(n>i?`+`:``)+Math.round((n-i)*10)/10:``,this._mLb=n>i?1:2,clearTimeout(this._mLbT),this._mLbT=setTimeout(()=>{this._mLb=0,this._cmRender()},1600)),sd(this._cmKs,this._mLb===1?`▲ `+this._mLbV:this._mLb===2?`▼ `+this._mLbV:``),this._cmKs.style.color=this._mLb===1?`#6dff8f`:`#ff7a7a`,this._cmKe._t!==`x${n}`&&(sd(this._cmKe,`x${n}`),this._cmKe.dataset.t=`x${n}`),sd(this._cmKu,!this._mLb&&this._mFirst?t(`SKOR`):``),this._cmK.style.display=``,this._cmM.style.display=`none`;let a=`t${Math.min(4,Math.max(1,Math.floor(n)-1))}`;if((!e.classList.contains(`on`)||!e.classList.contains(a))&&(e.classList.remove(`t0`,`t1`,`t2`,`t3`,`t4`),e.classList.add(`on`,`nobar`,a)),e.classList.add(`nobar`),e.classList.toggle(`dim`,n<=1),i&&n<i){let t=performance.now();(!this._dcAt||t-this._dcAt>600)&&(this._dcAt=t,e.classList.remove(`decay`),e.offsetWidth,e.classList.add(`decay`))}return}if(!n){e.classList.contains(`on`)&&(e.className=`cmb`);return}sd(this._cmKs,`KOMBO`),sd(this._cmKe,`x${n}`),this._cmKe.dataset.t=`x${n}`,sd(this._cmKu,this._cmBonus||(r>1?`x${Math.round(r*10)/10} SKOR`:``)),this._cmK.style.display=n?``:`none`,sd(this._cmM,``),this._cmM.style.display=`none`,this._cmM.className=`ch m m${Math.min(4,Math.max(0,Math.floor(r)-1))}`,n||(e.className=`cmb on t${r>=6?3:r>=4?2:+(r>=3)} nobar`)}_comboSet(e,t){let n=this._cmb||this._mkCmb();if(e>=(this.el.hud.classList.contains(`cig-endless`)?5:3)){if(e===this._cmN)return;let r=e>this._cmN;this._cmN=e,e>(this._bestCombo||0)&&(this._bestCombo=e);let i=e>=50?4:e>=20?3:e>=10?2:+(e>=5),a=i>(this._cmT||0);if(this._cmT=i,this.el.hud.classList.contains(`rush`)){this._cmRender();try{n.animate([{filter:`drop-shadow(0 0 6px #ffae00) brightness(1.35)`},{filter:`none`}],{duration:380,easing:`ease-out`})}catch{}return}if(n.className=`cmb on t${i}`,this._cmRender(),n.offsetWidth,n.classList.add(a?`tierup`:`hit`),a&&ed(`chime`),r){let e=this._cmbar;e.style.transition=`none`,e.style.transform=`scaleX(1)`,e.offsetWidth,e.style.transition=`transform ${t}ms linear`,e.style.transform=`scaleX(0)`}}else if(this._cmN>=3){if(this._cmN=0,this._cmT=0,this.el.hud.classList.contains(`rush`)){this._cmRender();return}sd(this._cmKs,``),sd(this._cmKe,`KOMBO KIRILDI`),this._cmKe.dataset.t=``,sd(this._cmKu,``),this._cmK.style.display=``,this._cmM.style.display=`none`,n.className=`cmb broke`,clearTimeout(this._cmBk),this._cmBk=setTimeout(()=>{n.classList.contains(`broke`)&&(n.className=`cmb`,this._cmRender())},1150)}}scoreReset(){cancelAnimationFrame(this._sraf),this._sraf=0,this._disp=0,this._tgt=0,this._rate=0,this._sc=-1,this._shown=-1,this._recShown=!1,this._pops=0;let e=0;try{e=L.runnerBest()}catch{e=0}this._best=e;try{this._bestD=L.runnerBestDist()||0}catch{this._bestD=0}this._noTick=0,this.el.tons.className=`hud-tons`,this.el.tons.textContent=`0`,this.lastTonsText=`0`,this._tonsR=null}scoreTo(e){let t=this._sc<0?0:this._tgt;this._sc=e,this._tgt=e;let n=e-t;if(n<0){this._disp=e,this._shown=e,this._scoreTxt(V(e));return}let r=n>=20&&n>this._rate*4+10;r||(this._rate=this._rate*.9+n*.1);let i=this.el.tons,a=performance.now();if(r){let e=n>=300?1.5:n>=100?1.3:1.18;if(this._noTick=a+450,!Qu())try{i.animate([{transform:`scale(1)`,color:`#fff`},{transform:`scale(${e})`,color:`#ffd23a`,offset:.3},{transform:`scale(1)`,color:`#fff`}],{duration:420,easing:`cubic-bezier(.2,1.6,.4,1)`})}catch{}this.scorePop(n),this.comboDerive()}else n>=8&&a-this._tkAt>170&&a>this._noTick&&(this._tkAt=a,$u(i,1.07,130));let o=(e,t)=>Math.floor(e/t);if(o(e,1e3)>o(t,1e3)){let n=o(e,1e4)>o(t,1e4)?3:o(e,5e3)>o(t,5e3)?2:1;this._noTick=a+(n===3?1900:n===2?1400:1e3),this._gold(n===3?1900:n===2?1400:1e3),ed(`chime`)}!this._recShown&&hn(e,this._best)&&(this._recShown=!0,this.recRibbon()),this._sraf||(this._sraf=requestAnimationFrame(this._scoreTick||(this._scoreTick=()=>this.scoreStep())))}_scoreTxt(e){e!==this.lastTonsText&&(this.lastTonsText=e,ld(this.el.tons,e))}_chipsTouch(){let e=this.el.hud;e.classList.remove(`chips-dim`),clearTimeout(this._chipT),this._chipT=setTimeout(this._dim||(this._dim=()=>e.classList.add(`chips-dim`)),2e3)}scoreStep(){this._sraf=0;let e=this._tgt-this._disp;this._disp=Math.abs(e)<1.5?this._tgt:this._disp+e*.2;let t=Math.round(this._disp);t!==this._shown&&(this._shown=t,this._scoreTxt(V(t))),this._disp!==this._tgt&&(this._sraf=requestAnimationFrame(this._scoreTick))}_gold(e){if(!Qu())try{this.el.tons.animate([{color:`#fff`},{color:`#fff3a8`,filter:`drop-shadow(0 0 10px #ffcf3a)`,offset:.15},{color:`#ffd23a`,filter:`drop-shadow(0 0 6px #ffcf3a)`,offset:.6},{color:`#fff`,filter:`none`}],{duration:e,easing:`ease-out`})}catch{}}scorePop(e){let t=this.el.hud.classList.contains(`rush`),n=performance.now();if(this._pops>=(t?1:3)||t&&n-(this._popAt||0)<1400||typeof document>`u`||Qu())return;this._pops++,this._popAt=n;let r=t?.18:.3,i=0,a=-90,o=window.innerWidth||390,s=window.innerHeight||800;try{let e=this._tonsR||(this._tonsR=this.el.tons.getBoundingClientRect());i=e.left+e.width/2-o/2,a=e.top+e.height/2-s*r}catch{}let c=this._popPool||(this._popPool=[]),l=c.pop();(!l||l.parentNode!==this.el.hud)&&(l=document.createElement(`div`),l.className=`score-pop`,this.el.hud.appendChild(l)),l.textContent=`+${V(e)}`,l.style.top=r*100+`%`,l.style.visibility=``;let u=()=>{l.style.visibility=`hidden`,c.push(l),this._pops--};try{let e=l.animate([{transform:`translate(-50%,0) scale(0.6)`,opacity:0},{transform:`translate(-50%,0) scale(1.35)`,opacity:1,offset:.2},{transform:`translate(-50%,0) scale(1.2)`,opacity:1,offset:.4},{transform:`translate(calc(-50% + ${i}px),${a}px) scale(0.45)`,opacity:.1}],{duration:750,easing:`ease-in`});e.onfinish=u}catch{u()}}recRibbon(){ed(`chime`),this.toastSoft(`★ YENİ REKOR!`)}comboDerive(){this._extCombo||(this._dN=(this._dN||0)+1,this._comboSet(this._dN,2200),clearTimeout(this._dT),this._dT=setTimeout(()=>{this._comboSet(0),this._dN=0},2200))}float(e,t,n,r=``){let i=performance.now(),a=r===`big`||r===`bad`;this.el.hud.classList.contains(`rush`)&&n<window.innerHeight*.22&&(n=window.innerHeight*.22);let o=()=>{let i=document.createElement(`div`);i.className=`float ${r}`,i.textContent=e,i.style.left=`${t}px`,i.style.top=`${n}px`,this.floatCount++;let a=!1,o=()=>{a||(a=!0,this.floatCount--,i.getAnimations?.().forEach(e=>e.cancel()),i.style.opacity=`0`,i.remove())};return i.addEventListener(`animationend`,o),this.el.floats.appendChild(i),setTimeout(o,2200),o};if(a){this._say(`c`,{text:e,prio:r===`bad`?3:2,ms:1100,drop:!0,show:o});return}i-this._lastFloat<1e3||this.floatCount>2||this.el.hud.classList.contains(`rush`)&&this.annBusy()||(this._lastFloat=i,o())}banner(e,t=1,n=0){let r=String(e);if(this._comboMsg(r))return;let i=/^\d+$/.test(r);this._say(`c`,{text:r,prio:t>=4?3:t>=2?2:1,ms:n||(i?900:1400),count:i,drop:!!n,show:()=>{let e=document.createElement(`div`);e.className=`b l${t}${i?` cnt`:``}`,e.textContent=r,n&&(e.style.animationDuration=n+`ms`),this.el.banner.innerHTML=``,this.el.banner.appendChild(e);let a=setTimeout(()=>{e.parentNode&&e.remove()},(n||1400)+150);return()=>{clearTimeout(a),e.getAnimations?.().forEach(e=>e.cancel()),e.style.opacity=`0`,this.el.banner.innerHTML=``}}})}buffAdd(e,t,n,r){e=String(e);let i=this.buffMap.get(e);if(i)i.total=r,i.q=72,i.low=!1,i.el.classList.remove(`low`,`out`),i.el.style.setProperty(`--p`,`1`);else{let a=document.createElement(`div`);a.className=`buff`,a.style.setProperty(`--bc`,od(e)),a.style.setProperty(`--p`,`1`),a.innerHTML=`<span class="bi"></span>`,$n(a.firstChild,t||`✨`),a.setAttribute(`aria-label`,n||e),this.el.buffs.appendChild(a),i={el:a,q:72,total:r,low:!1},this.buffMap.set(e,i),this._chipsTouch()}try{I.track(`buff`,{id:e})}catch{}ed(`chime`),this.el.hud.classList.contains(`rush`)||this._say(`c`,{text:`buff:`+n,prio:2,ms:1e3,drop:!0,show:()=>this._buffCardNow(i,t,n,r)})}_buffCardNow(e,t,n,r){{let i=document.createElement(`div`);i.className=`buff-card`;let a=document.createElement(`div`);a.className=`bc-i`,a.textContent=t||`✨`;let o=document.createElement(`div`),s=document.createElement(`div`);s.className=`bc-n`,s.textContent=n||``;let c=document.createElement(`div`);c.className=`bc-s`,c.textContent=`${ud(r)} SÜRESİNCE`,o.appendChild(s),o.appendChild(c),i.appendChild(a),i.appendChild(o);let l=e.el.getBoundingClientRect(),u=window.innerWidth||390;i.style.setProperty(`--dx`,`${Math.round(l.left+l.width/2-u/2)}px`),i.style.setProperty(`--dy`,`${Math.round(l.top+l.height/2-188)}px`),i.addEventListener(`animationend`,()=>i.remove()),this.el.buffFly.appendChild(i)}}buffTick(e){if(e)for(let t=0;t<e.length;t++){let n=e[t],r=this.buffMap.get(String(n.id));if(!r)continue;let i=n.total>0?n.total:r.total||1,a=Math.round(Lu(n.left/i)*72);a!==r.q&&(r.q=a,r.el.style.setProperty(`--p`,String(a/72)));let o=n.left>0&&n.left<=Math.min(8,i*.3);o!==r.low&&(r.low=o,r.el.classList.toggle(`low`,o))}}buffRemove(e){e=String(e);let t=this.buffMap.get(e);t&&(this.buffMap.delete(e),t.el.classList.remove(`low`),t.el.classList.add(`out`),setTimeout(()=>t.el.remove(),320))}runnerPerkPick(e,t,n=6){if(this._perkEl&&(clearTimeout(this._perkTm),clearInterval(this._perkIv),this._perkEl.remove(),this._perkEl=null),!e||!e.length)return;n=Math.min(n,3.5);let r=document.createElement(`div`);r.className=`perk-pick`,r.style.gridTemplateColumns=`repeat(${e.length}, 1fr)`;let i=document.createElement(`div`);i.className=`pp-h`,i.textContent=`YETENEK SEÇ`,r.appendChild(i);let a=!1,o=e=>{a||(a=!0,clearTimeout(this._perkTm),clearInterval(this._perkIv),r.classList.add(`out`),setTimeout(()=>r.remove(),220),this._perkEl=null,ed(`chime`),t&&t(e))};for(let t of e){let e=document.createElement(`button`);e.className=`buff-card perk-card`,e.innerHTML=`<div class="bc-i"></div><div><div class="bc-n"></div><div class="bc-s"></div></div>`,$n(e.children[0],t.icon),e.querySelector(`.bc-n`).textContent=t.name,e.querySelector(`.bc-s`).textContent=t.desc,e.addEventListener(`pointerdown`,e=>{e.preventDefault(),e.stopPropagation(),o(t.id)}),r.appendChild(e)}let s=document.createElement(`div`);s.className=`pp-bar`,s.innerHTML=`<i></i>`,r.appendChild(s);let c=s.firstChild;document.body.appendChild(r),this._perkEl=r;let l=performance.now();c.style.width=`100%`,this._perkIv=setInterval(()=>{c.style.width=Math.max(0,100-(performance.now()-l)/(n*10))+`%`},100),this._perkTm=setTimeout(()=>o(e[Math.floor(Math.random()*e.length)].id),n*1e3)}runnerMutator(e,t){let n=this._mutChip;if(!e){n&&n.classList.add(`hidden`);return}n||(n=this._mutChip=document.createElement(`div`),n.className=`mut-chip`,this.el.hud.appendChild(n)),n.textContent=e,n.title=t||``,this._chipsTouch(),n.classList.remove(`hidden`),n.style.animation=`none`,n.offsetWidth,n.style.animation=``,clearTimeout(this._mutT),this._mutT=setTimeout(()=>n.classList.add(`hidden`),5e3)}runnerCoach(e,n=0,r=0){if(!e){this._coachKey=null,this._ecoach?.classList.add(`hidden`);return}if(e===this._coachKey)return;this._coachKey=e;let i=this._hudEl(`coach`,`<strong></strong><div><b></b><small></small></div><i><em></em><em></em><em></em></i>`),[a,o,s]={yeti:[`!`,`YETİ'DEN KAÇ!`,`Üç hareket öğren`],left:[`←`,`SOLA KAYDIR`,`Altınları takip et`],right:[`→`,`SAĞA KAYDIR`,`Altınları takip et`],grow:[`❄`,`KAR TOPLA`,`Mavi karla büyü`],jump:[`↑`,`ŞİMDİ ZIPLA`,`Yukarı kaydır`],bar:[`↓`,`BARA HAZIRLAN`,`Altından geçeceksin`],duck:[`↓`,`ŞİMDİ EĞİL`,`Aşağı kaydır`],clear:[`✓`,r===7?`KUSURSUZ!`:`HARİKA!`,`+5 ❄`],miss:[`↻`,`DEVAM ET!`,[`Kutunun yanından geç`,`Engele yaklaşınca zıpla`,`Bara yaklaşınca eğil`][n]]}[e];i.className=`coach `+e,i.firstChild.textContent=a,i.children[1].firstChild.textContent=t(o),i.children[1].lastChild.textContent=t(s),Array.from(i.lastChild.children).forEach((t,i)=>{t.className=r&1<<i?`done`:i===n&&e!==`miss`?`now`:``})}runnerSection(e){let t=this._secEl;t||(t=this._secEl=document.createElement(`div`),t.className=`sec-strip`,this.el.hud.appendChild(t)),t.textContent=e,t.classList.remove(`on`),t.offsetWidth,t.classList.add(`on`)}runnerPerkIcon(e,t){let n=this._perkIco;if(!e){n&&n.classList.add(`hidden`);return}n||(n=this._perkIco=document.createElement(`div`),n.className=`perk-ico`,this.el.hud.appendChild(n)),$n(n,e);let r=document.createElement(`span`);r.className=`pn`,r.textContent=t||``,n.appendChild(r),n.classList.add(`say`),clearTimeout(this._perkSayT),this._perkSayT=setTimeout(()=>n.classList.remove(`say`),3500),this._chipsTouch(),n.setAttribute(`aria-label`,t||``),n.classList.remove(`hidden`)}buffClear(){for(let e of this.buffMap.values())e.el.remove();this.buffMap.clear(),this.el.buffs&&(this.el.buffs.innerHTML=``)}turnCue(e,t=0){let n=this.el.turn;if(!e){this._tcDir&&(this._tcDir=0,this._tcU=-1,n.classList.add(`hidden`));return}let r=e<0?-1:1,i=Math.round(Lu(t)*10)/10;r!==this._tcDir&&(this._tcDir=r,n.className=r<0?`tc-l`:`tc-r`,this._tcU=-1),i!==this._tcU&&(this._tcU=i,n.style.setProperty(`--tcp`,`${(.8-.58*i).toFixed(2)}s`))}runnerTurn(e){this.turnCue(e||0,this._tcU>0?this._tcU:.3)}runnerTurnOk(e){let t=this.el.turn;e&&(ed(`turn`),this.turnCue(e,1),t.classList.add(`ok`),clearTimeout(this._tcOkT),this._tcOkT=setTimeout(()=>{t.classList.remove(`ok`),this.turnCue(0)},450))}hunger(e,t=!1){this._hgOn||(this._hgOn=!0,this._hgQ=-1,this._hgHue=-1,this._hgWarn=!1,this._hgShow=!0,this.el.hunger.classList.remove(`hidden`),this.el.hud.classList.add(`has-hunger`));let n=Lu(e),r=Math.round(n*100);if(r!==this._hgQ){this._hgQ=r,this.el.hgFill.style.setProperty(`--f`,String(r/100));let e=Math.round(205*Lu((n-.1)/.55)/4)*4;e!==this._hgHue&&(this._hgHue=e,this.el.hgFill.style.setProperty(`--hc`,`hsl(${e} 88% 56%)`))}let i=!!t;i!==this._hgWarn&&(this._hgWarn=i,this.el.hunger.classList.toggle(`warn`,i));let a=i||n<.5;a!==this._hgShow&&(this._hgShow=a,this.el.hunger.classList.toggle(`hidden`,!a))}hungerHide(){this._hgOn&&(this._hgOn=!1,this._hgWarn=!1,this.el.hunger.classList.add(`hidden`),this.el.hunger.classList.remove(`warn`),this.el.hud.classList.remove(`has-hunger`))}stompCombo(e){let t=this.el.stomp;if(!(e>0)){t.classList.add(`hidden`),t.classList.remove(`pop`);return}let n=performance.now();if(!(n-this._stompAt<60)){this._stompAt=n;try{I.track(`stomp`,{combo:e})}catch{}ed(`stomp`,e-1),t.textContent=e>1?`EZ x${e}!`:`EZ!`,t.classList.remove(`hidden`,`pop`),t.offsetWidth,t.classList.add(`pop`),clearTimeout(this._stompT),this._stompT=setTimeout(()=>{t.classList.add(`hidden`),t.classList.remove(`pop`)},950)}}cigHud(e){if(!e)return;let t=this._cg;this.el.cigHud.classList.contains(`hidden`)&&(this.el.cigHud.classList.remove(`hidden`),this.el.hud.classList.add(`cig-endless`),this.el.level.textContent=`ÇIĞ SONSUZ`,this._cgFirst=(L.cigEndlessRuns?.()||0)<3);let n=Math.round((e.tons||0)*1e3);if(n!==t.kg){t.kg=n;let e=Iu(n/1e3);this.el.tons.textContent=e,this.lastTonsText=e}let r=e.tierName||``;r!==t.tnRaw&&(t.tnRaw=r,this.el.cgTn.textContent=qu(r));let i=Math.round(Lu(e.frac)*100);i!==t.fill&&(t.fill=i,this.el.cgFill.style.setProperty(`--f`,String(i/100)));let a=Math.round(e.dist||0);a!==t.dm&&(t.dm=a,this.el.cgDist.textContent=`${V(a)} m`);let o=e.best&&typeof e.best==`object`?e.best.tons:e.best,s=o>0&&!this._cgFirst?Math.round(o*1e3):0;s!==t.bk&&(t.bk=s,this.el.cgBest.textContent=s?`REKOR ${Iu(s/1e3)}`:``);let c=this.el.cgNext;c||(c=this.el.cgNext=document.createElement(`span`),c.className=`cg-nx`,this.el.cgFill.parentNode.appendChild(c));let l=e.nextWord?`sıradaki: `+qu(e.nextWord)+` · `+Math.round(e.nextD*10)/10+` m`:e.nextName?`sıradaki: `+qu(e.nextName)+` · `+Iu(Math.ceil(e.nextTons||0)):``;l!==t.nx&&(t.nx=l,c.textContent=l)}cigWave(e,t){let n=this._cw2,r=e>0&&e<900;if(!n){if(!r)return;let e=document.createElement(`div`);e.id=`cig-wave`,e.innerHTML=`<div class="cw-dust"></div><div class="cw-wall"><i class="cw-a"></i><i class="cw-b"></i></div>`,this.el.hud.appendChild(e);let t=document.createElement(`i`);t.className=`cw-mk`,t.innerHTML=`<b></b><em></em>`,n=this._cw2={root:e,dust:e.firstChild,wall:e.querySelector(`.cw-wall`),mk:t,bar:t.firstChild,txt:t.lastChild,g:-1,on:!1}}let i=document.querySelector(`#cig-gauge .gb`)||this.el.cgFill?.parentNode;if(i&&n.mk.parentNode!==i&&i.appendChild(n.mk),r!==n.on&&(n.on=r,n.root.classList.toggle(`on`,r),n.mk.classList.toggle(`on`,r)),!r)return;let a=Math.round(e);if(a===n.g)return;n.g=a,n.dust.style.opacity=String(Math.round(Lu((130-e)/115)*90)/100);let o=Lu((170-e)/140);n.wall.style.height=(4+36*o**1.1).toFixed(1)+`%`,n.wall.style.opacity=o>0?`1`:`0`,cd(n.bar,`scaleX(${Math.round(100*Lu(1-e/Math.max(60,t||150)))/100})`),sd(n.txt,e<60?a+` m`:``),n.root.classList.toggle(`near`,e<45),n.mk.classList.toggle(`near`,e<45)}cigLadder(e,t){let n=this._cl2;if(!n){let e=document.createElement(`div`);e.id=`cig-ladder`,this.el.hud.appendChild(e),n=this._cl2={root:e,kids:e.children,t:-1,nw:!1,w0:-1}}let r=Math.min(Math.max(0,e|0),Ot.length-1),i=t<3;if(r===n.t&&i===n.nw)return;let a=Math.max(0,Math.min(r-2,Ot.length-6));a!==n.w0&&(n.w0=a,n.root.innerHTML=Ot.slice(a,a+6).map(e=>`<i>`+e[0]+`</i>`).join(``)),r!==n.t&&(n.root.classList.add(`show`),clearTimeout(n.ht),n.ht=setTimeout(()=>n.root.classList.remove(`show`),2e3)),n.t=r,n.nw=i;for(let e=0;e<n.kids.length;e++){let t=n.kids[e].classList;t.toggle(`on`,e+n.w0<=r),t.toggle(`new`,i&&e+n.w0===r)}}cigCrush(e){let t=this._cc2;if(!t){if(e<0)return;let n=document.createElement(`div`);n.id=`cig-crush`,this.el.hud.appendChild(n),t=this._cc2={el:n,v:-2,pt:0}}let n=e<0?-1:Math.round(e*10);if(n===t.v)return;let r=t.v>0&&n-t.v>=Math.max(200,t.v*.25);if(t.v=n,this._crushOn=n>=0,t.el.classList.toggle(`on`,n>=0),n<0)return;ld(t.el,`+`+Iu(e));let i=performance.now();r&&i-t.pt>400&&(t.pt=i,t.el.classList.remove(`pop`),t.el.offsetWidth,t.el.classList.add(`pop`))}cigReset(){let e=document.getElementById(`cig-choice`);e&&(e.hidden=!0),this.cigWave?.(999),this._cl2&&(this._cl2.t=-1,this._cl2.root.classList.remove(`show`)),this.cigCrush?.(-1),this.el.cigHud.classList.add(`hidden`),this.el.hud.classList.remove(`cig-endless`),this._cg={kg:-1,tnRaw:null,fill:-1,dm:-1,bk:-1,nx:null}}_say(e,t){if(this._crushOn&&(t.prio||0)<3&&!t.count)return;e===`t`&&!this.el.hud.classList.contains(`hidden`)&&(e=`c`);let n=performance.now(),r=this._dd||(this._dd=new Map);if(t.text&&!t.count){let i=e+t.text,a=r.get(i);if(a!==void 0&&n-a<3e3)return;if(r.set(i,n),r.size>40)for(let[e,t]of r)n-t>3e3&&r.delete(e)}if(e===`c`&&this._hold&&t.prio<3&&!t.count){let e=this._heldQ||(this._heldQ=[]);!t.drop&&e.length<3&&e.push(t);return}let i=(this._chs||(this._chs={}))[e]||(this._chs[e]={cur:null,q:[],t:null,last:-1e9});if(t.at=n,t.gap=e===`c`&&!t.count?1200:0,t.count){this._annStart(i,t,n);return}let a=i.cur&&n<i.cur.until;if(!a&&n-i.last>=t.gap){this._annStart(i,t,n);return}if(a&&e===`c`&&t.prio>=3&&t.prio>i.cur.prio&&n-i.last>=400){this._annStart(i,t,n);return}if(!t.drop){if(i.q.length>=4){let e=i.q.reduce((e,t,n)=>t.prio<i.q[e].prio?n:e,0);i.q.splice(e,1)}i.q.push(t),this._annSched(i,e)}}holdCentre(e){if(this._hold=!!e,e)return;let t=this._heldQ||[];this._heldQ=[];for(let e of t)this._say(`c`,e)}annBusy(){let e=performance.now(),t=this._chs||{};return!!(t.c&&t.c.cur&&e<t.c.cur.until||t.t&&t.t.cur&&e<t.t.cur.until)}_annStart(e,t,n){try{e.cur?.clear?.()}catch{}let r=null;try{r=t.show()}catch{}if(t.prio>=2&&this.floatCount>0)for(let e of this.el.floats.querySelectorAll(`.float:not(.big):not(.bad)`))e.remove();e.cur={prio:t.prio,until:n+t.ms,clear:r},e.last=n}_annSched(e,t){clearTimeout(e.t);let n=performance.now(),r=t===`c`?1200:0,i=Math.max(e.cur?e.cur.until:0,e.last+r)-n;e.t=setTimeout(()=>this._annPump(e,t),Math.max(30,i+20))}_annPump(e,t){let n=performance.now();if(e.q=e.q.filter(e=>n-e.at<(e.prio>=3?8e3:e.prio===2?5e3:2e3)),!e.q.length)return;let r=t===`c`?1200:0;if(e.cur&&n<e.cur.until||n-e.last<r){this._annSched(e,t);return}let i=0;e.q.forEach((t,n)=>{t.prio>e.q[i].prio&&(i=n)});let a=e.q.splice(i,1)[0];this._annStart(e,a,n),e.q.length&&this._annSched(e,t)}_annReset(){this._hold=!1,this._heldQ=[];for(let e in this._chs||{}){let t=this._chs[e];clearTimeout(t.t);try{t.cur?.clear?.()}catch{}t.cur=null,t.q=[],t.last=-1e9}this._dd=new Map,clearTimeout(this._cbT);let e=this.el.cigBanner;e.getAnimations?.().forEach(e=>e.cancel()),e.classList.remove(`on`),e.classList.add(`hidden`),this.el.banner.innerHTML=``,this.el.toastSoft.innerHTML=``}cigTier(e){let t=qu(e||``);this._say(`c`,{text:t,prio:2,ms:1350,show:()=>{let n=this.el.cigBanner;this.el.cbN.textContent=t,n.getAnimations?.().forEach(e=>e.cancel()),n.classList.remove(`hidden`,`on`),n.offsetWidth,n.classList.add(`on`),clearTimeout(this._cbT),this._cbT=setTimeout(()=>{n.classList.remove(`on`),n.classList.add(`hidden`)},1300),this.flash(`gold`);try{I.track(`cig_tier`,{name:String(e||``)})}catch{}return()=>{clearTimeout(this._cbT),n.getAnimations?.().forEach(e=>e.cancel()),n.classList.remove(`on`),n.classList.add(`hidden`)}}})}toastSoft(e,t){if(!e||this._comboMsg(String(e)))return;let n=t&&t.prio||(/REKOR|GÖREV|ÇARPAN|Yeni damga|YENİ/i.test(e)?2:1),r=this.el.hud&&this._cmN>3&&this.el.hud.classList.contains(`rush`);n<2&&r||t&&t.info&&this._mOn||this._say(`t`,{text:String(e),prio:n,ms:t&&t.long?3e3:2200,drop:!!(t&&t.drop),show:()=>this._toastNow(e,t)})}_toastNow(e,t){let n=this.el.toastSoft;n.querySelectorAll(`.ts`).forEach(e=>{e.getAnimations?.().forEach(e=>e.cancel()),e.remove()});let r=document.createElement(`div`);r.className=(t&&t.long?`ts long`:`ts`)+(t&&t.prio>=3?` p3`:``);let i=t&&t.icon;if(i){let e=document.createElement(`span`);e.className=`ti`,e.textContent=i,r.appendChild(e)}let a=document.createElement(`span`);return a.textContent=e,r.appendChild(a),r.addEventListener(`animationend`,()=>r.remove()),setTimeout(()=>r.remove(),n.classList.contains(`res`)?6300:t&&t.long?3300:2200),n.appendChild(r),()=>{r.getAnimations?.().forEach(e=>e.cancel()),r.style.opacity=`0`,r.remove()}}runnerTicker(e,n){let r=this._tkEl;if(!e){r&&r.classList.remove(`on`),clearTimeout(this._tkTm);return}r||(r=this._tkEl=document.createElement(`div`),r.className=`rk-tick`,document.body.appendChild(r)),r.textContent=t(e),r.classList.toggle(`gold`,!!n),r.classList.remove(`on`),r.offsetWidth,r.classList.add(`on`),clearTimeout(this._tkTm),this._tkTm=setTimeout(()=>r.classList.remove(`on`),1350)}runnerTutor(e,t){let n=this.el.tutor;if(n){if(!e){n.classList.add(`hidden`),this._tutorTap=null;return}n.querySelector(`.tt-icon`).textContent=e.icon||``,n.querySelector(`.tt-title`).textContent=e.title||``,n.querySelector(`.tt-text`).textContent=e.text||``,this._tutorTap=t||null,n.classList.remove(`hidden`)}}showResult({title:e,pct:t,stars:n,tons:r,sub:i,coins:a,hasNext:o,endless:s,dist:c,distance:l,best:u,isBest:d,newBest:f,cause:p,tip:m,tierName:h,onRevive:g},_){this.clearTimers(),this.buffClear(),this.hungerHide(),this.cigReset(),this.hideRunnerRevive(),this.hint(!1);let v=!!(s||c!=null||l!=null||h);this.el.toastSoft.classList.add(`res`),this.el.hud.classList.add(`hidden`),this.el.result.classList.remove(`hidden`),this.el.result.classList.toggle(`runner`,v),this.el.result.classList.remove(`rr`),this.el.next.classList.remove(`revive`),this.el.next.classList.add(`next`),this.el.retry.classList.remove(`hidden`),this.retryLabel(``),this.el.resBadge.textContent=`YENİ REKOR!`,this.el.menuBtn.classList.remove(`hidden`),this.reviveFn=null,this.el.resCoins.classList.toggle(`hidden`,!a),this.el.resCoins.innerHTML=a?`❄️ +${V(a)}`:``;let y=id(p),b=!!(d||f),x=9;try{x=L.runsTotal()}catch{}let S=x<=2,C=this.missionBlock(null);if(x<4&&(C.html=``,C.notices=C.notices.filter(e=>e.kind!==`mission`&&e.kind!==`missionset`)),v){let t=c??(l||0),n=u&&typeof u==`object`?u.tons:u,o=u&&typeof u==`object`?u.dist:0;if(this.el.resTitle.textContent=p&&nd[p]?y.title:e||y.title,this.el.resBadge.classList.toggle(`hidden`,!b),this.el.resLabel.textContent=h?`ulaşılan kademe: `+qu(h):`çığ boyutu`,this.el.resSub.textContent=b?``:n>0?`REKOR ${Iu(n)}${o>0?` · ${V(o)} m`:``}`:i||``,this.el.next.classList.add(`hidden`),S)for(let e of[`btn-card`,`btn-share`]){let t=document.getElementById(e);t&&(t.style.display=`none`)}S||this.shareCardBtn({mode:`ÇIĞ`,big:Iu(r),unit:h?String(h):`çığ boyutu`,isRec:b,challenge:`Beni geçebilir misin? 🏔️`});let s=!b&&(m||y.tip)?`<div class="rx-dim">${m||y.tip}</div>`:``;!S&&(this._bestCombo||0)>=3&&(s+=`<div class="rx-line rx-combo">\u{1F525} EN \u0130Y\u0130 KOMBO x${this._bestCombo}</div>`),s+=C.html+this.goalBlock(a,S),this.el.resExtra.innerHTML=s,this.el.resExtra.classList.toggle(`hidden`,!s),this.resultFx(b),this.goalAnimate(),this.el.resPct.classList.toggle(`long`,Iu(r).length>7),this.countUp(r,e=>{this.el.resPct.textContent=Iu(e),this.el.resTons.textContent=`${V(e/Math.max(r,1e-4)*t)} m`},1200,{tick:!0,done:()=>this.resultScoreDone(b)}),this.flushNotices(C.notices);return}{let e=document.getElementById(`btn-card`);e&&(e.style.display=`none`);let t=document.getElementById(`btn-share`);t&&(t.style.display=``)}this.el.resPct.classList.remove(`long`),this.el.resBadge.classList.add(`hidden`),this.el.resTitle.textContent=e,this.el.resSub.textContent=i||``,this.el.resLabel.textContent=`kasaba yıkıldı`,this.el.next.textContent=`SONRAKİ KASABA ▶`,this.el.next.classList.toggle(`hidden`,!o);let w=C.html+this.goalBlock(a,S);this.el.resExtra.innerHTML=w,this.el.resExtra.classList.toggle(`hidden`,!w),this.goalAnimate();let T=this.el.resStars.children;for(let e of T)e.classList.remove(`on`);this.countUp(1,(e,n)=>{this.el.resPct.textContent=`%${Math.round(t*100*n)}`,this.el.resTons.textContent=Iu(r*n)},1100);for(let e=0;e<n;e++)this.timers.push(setTimeout(()=>{T[e].classList.add(`on`),_?.star(e)},500+e*380));this.flushNotices(C.notices)}clearTimers(){for(let e of this.timers)clearTimeout(e);this.timers.length=0,cancelAnimationFrame(this.raf)}toast(e){this.el.toast.textContent=e,this.el.toast.classList.add(`on`),clearTimeout(this.toastT),this.toastT=setTimeout(()=>this.el.toast.classList.remove(`on`),1600)}showPause(e){this.el.pause.classList.toggle(`hidden`,!e)}setToggle(e,t){this.el[e].classList.toggle(`off`,!t)}debug(e){this.el.debug.classList.remove(`hidden`),this.el.debug.textContent=e}};fd.prototype.runnerDeathText=id;var pd=null;function md(e){pd=e}var hd=`https://sherlockfp.github.io/patpat/`;function gd(){try{let{protocol:e,hostname:t,origin:n,pathname:r}=location;return/^https?:$/.test(e)&&t&&t!==`localhost`&&!/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[)/.test(t)&&!t.endsWith(`.local`)?n+r.replace(/index\.html$/,``):hd}catch{return hd}}var _d=1080,vd=1350,yd=`#14213d`;function bd(){let e=`classic`;try{e=L.selected(`skin`)||`classic`}catch{}let t=Nn.find(t=>t.id===e)||Nn[0],n=t&&t.preview||{};return{name:t&&t.name||`Klasik Kar`,a:n.a||`#ffffff`,b:n.b||`#cfe2f7`}}function xd(){try{let e=null;if(pd&&pd.renderer){let{renderer:t,scene:n,camera:r}=pd;n&&r&&t.render(n,r),e=t.domElement}else e=document.querySelector(`canvas`);if(!e||!e.width||!e.height)return null;let t=document.createElement(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0);let r=n.getImageData(0,0,t.width,t.height,{willReadFrequently:!0}).data,i=0;for(let e=0;e<r.length;e+=3988)r[e+3]>0&&r[e]+r[e+1]+r[e+2]>30&&i++;return i>8?t:null}catch{return null}}function Sd(e,t,n,r,i,a){e.beginPath(),e.moveTo(t+a,n),e.arcTo(t+r,n,t+r,n+i,a),e.arcTo(t+r,n+i,t,n+i,a),e.arcTo(t,n+i,t,n,a),e.arcTo(t,n,t+r,n,a),e.closePath()}function Cd(e,n,r,i,a,o,s=14,c=`"Arial Black", Impact, system-ui, sans-serif`){n=t(n),e.font=`900 ${a}px ${c}`,e.lineJoin=`round`,e.lineWidth=s,e.strokeStyle=yd,e.strokeText(n,r,i),e.fillStyle=o,e.fillText(n,r,i)}function wd(e,n,r,i,a,o,s,c){n=t(n);let l=o;for(e.font=`900 ${l}px "Arial Black", Impact, system-ui, sans-serif`;l>24&&e.measureText(n).width>a;)l-=4,e.font=`900 ${l}px "Arial Black", Impact, system-ui, sans-serif`;Cd(e,n,r,i,l,s,c)}function Td({mode:e,big:n,unit:r,isRec:i,challenge:a,photo:o,line:s}){let c=bd(),l=document.createElement(`canvas`);l.width=_d,l.height=vd;let u=l.getContext(`2d`);u.textAlign=`center`,u.textBaseline=`middle`;let d=o?null:xd(),f=u.createLinearGradient(0,0,0,vd);if(f.addColorStop(0,`#6ec6ff`),f.addColorStop(.55,`#bfe6ff`),f.addColorStop(1,`#f4fbff`),u.fillStyle=f,u.fillRect(0,0,_d,vd),d){let e=Math.max(_d/d.width,vd/d.height),t=_d/e,n=vd/e;u.drawImage(d,(d.width-t)/2,(d.height-n)/2,t,n,0,0,_d,vd),u.fillStyle=`rgba(10,30,70,0.28)`,u.fillRect(0,0,_d,vd)}else{u.fillStyle=`rgba(255,255,255,0.65)`;for(let e=0;e<26;e++)u.beginPath(),u.arc(e*337%_d,e*211%vd,6+e%4*4,0,7),u.fill();let e=u.createRadialGradient(_d/2,760,20,_d/2,760,330);e.addColorStop(0,c.a),e.addColorStop(1,c.b),u.fillStyle=e,u.strokeStyle=yd,u.lineWidth=18,u.beginPath(),u.arc(_d/2,760,300,0,7),u.fill(),u.stroke(),u.fillStyle=`rgba(255,255,255,0.55)`,u.beginPath(),u.ellipse(_d/2-100,660,90,55,-.6,0,7),u.fill()}u.save(),u.translate(_d/2,190),u.rotate(-.04),Cd(u,`PATPAT`,0,0,230,`#ffd23f`,34),u.restore();{let e=[`#ffd23f`,`#ff5a3c`,`#2f9bff`,`#43d17a`,`#ffffff`];for(let t=0;t<(i?46:22);t++)u.save(),u.translate((t*241+70)%_d,330+t*173%640),u.rotate(t),u.fillStyle=e[t%5],u.globalAlpha=.85,u.fillRect(-9,-5,18,10),u.restore()}if(o){let t=Math.max(900/o.width,660/o.height),r=900/t,i=660/t;if(u.save(),Sd(u,90,310,900,660,48),u.clip(),u.drawImage(o,(o.width-r)/2,(o.height-i)*.55,r,i,90,310,900,660),u.restore(),u.strokeStyle=yd,u.lineWidth=14,Sd(u,90,310,900,660,48),u.stroke(),Cd(u,e,_d/2,370,52,`#2f9bff`,12),wd(u,n,_d/2,450,780,96,`#ff5a3c`,16),s){let e=s.split(` · `),t=[];u.font=`900 40px system-ui, sans-serif`;for(let n of e){let e=t[t.length-1];e&&u.measureText(e+` · `+n).width<900?t[t.length-1]=e+` · `+n:t.push(n)}u.fillStyle=yd,Sd(u,60,975,960,30+46*Math.min(3,t.length),30),u.fill(),u.fillStyle=`#ffffff`,t.slice(0,3).forEach((e,t)=>u.fillText(e,_d/2,1013+t*46))}}else u.save(),u.shadowColor=`rgba(10,30,70,0.45)`,u.shadowBlur=40,u.shadowOffsetY=18,u.fillStyle=`rgba(255,255,255,0.96)`,u.strokeStyle=yd,u.lineWidth=14,Sd(u,90,380,900,520,56),u.fill(),u.restore(),u.strokeStyle=yd,u.lineWidth=14,Sd(u,90,380,900,520,56),u.stroke(),Cd(u,e,_d/2,450,62,`#2f9bff`,12),wd(u,String(n),_d/2,620,820,190,`#ff5a3c`,22),u.fillStyle=yd,u.font=`900 56px "Arial Black", Impact, system-ui, sans-serif`,u.fillText(t(r),_d/2,760),i&&(u.save(),u.translate(_d/2,850),u.rotate(-.05),u.fillStyle=`#ffd23f`,u.strokeStyle=yd,u.lineWidth=12,Sd(u,-270,-48,540,96,30),u.fill(),u.stroke(),Cd(u,`★ YENİ REKOR! ★`,0,4,54,`#d6204a`,8),u.restore()),u.save(),u.translate(910,392),u.rotate(.18),u.fillStyle=`#ffffff`,u.strokeStyle=yd,u.lineWidth=10,u.beginPath(),u.arc(0,0,66,0,7),u.fill(),u.stroke(),u.fillStyle=yd,u.beginPath(),u.arc(-22,-10,8,0,7),u.arc(22,-10,8,0,7),u.fill(),u.fillStyle=`#ff8a2a`,u.beginPath(),u.moveTo(0,-2),u.lineTo(34,10),u.lineTo(0,20),u.closePath(),u.fill(),u.restore(),u.fillStyle=c.a,u.strokeStyle=yd,u.lineWidth=10,u.beginPath(),u.arc(300,990,34,0,7),u.fill(),u.stroke(),u.textAlign=`left`,Cd(u,c.name,350,990,46,`#ffffff`,10),u.textAlign=`center`;(!o||!s)&&(u.fillStyle=`rgba(20,33,61,0.55)`,Sd(u,60,1060,960,100,50),u.fill()),wd(u,a,_d/2,o&&s?1150:1110,880,o&&s?44:64,`#ffffff`,12);let p=gd();u.fillStyle=yd,Sd(u,90,1190,900,96,40),u.fill(),u.fillStyle=`#ffd23f`,u.font=`900 40px system-ui, sans-serif`;let m=p.replace(/^https?:\/\//,``);for(;u.measureText(m).width>820&&m.length>8;)m=m.slice(0,-2);return u.fillText(m===p.replace(/^https?:\/\//,``)?m:m+`…`,_d/2,1240),l}async function Ed(e){try{let t=window.__cigUi;if(t&&t.toast)return t.toast(e)}catch{}let t=document.createElement(`div`);t.textContent=e,t.style.cssText=`position:fixed;left:50%;top:14%;transform:translateX(-50%);background:#14213d;color:#fff;font:900 16px system-ui;padding:10px 18px;border-radius:14px;z-index:99999;pointer-events:none`,document.body.appendChild(t),setTimeout(()=>t.remove(),2200)}async function Dd(e){let n=gd(),r=e.text||`🏔️ PATPAT ${t(e.mode)}: ${e.big} ${t(e.unit)}${e.isRec?` ★ `+t(`YENİ REKOR!`):``}\n${t(e.challenge)}`,i=r.includes(n)?r:`${r}\n${n}`,a;try{a=Td(e)}catch{a=null}if(!a)return Ed(t(`Kart oluşturulamadı`)),`failed`;let o=await new Promise(e=>{try{a.toBlob(e,`image/png`)}catch{e(null)}});if(!o)return Ed(t(`Kart oluşturulamadı`)),`failed`;let s=new File([o],`patpat.png`,{type:`image/png`});try{if(navigator.share&&navigator.canShare&&navigator.canShare({files:[s]}))return await navigator.share({files:[s],text:i}),`shared`}catch(e){if(e&&e.name===`AbortError`)return`failed`}try{let e=document.createElement(`a`);e.href=URL.createObjectURL(o),e.download=`patpat.png`,document.body.appendChild(e),e.click(),e.remove(),setTimeout(()=>URL.revokeObjectURL(e.href),4e3)}catch{}try{await navigator.clipboard.writeText(i)}catch{}return Ed(t(`Görsel indirildi, link kopyalandı!`)),`copied`}var Od=[[`snow_crunch_1`,.85],[`snow_crunch_2`,.57],[`snow_crunch_3`,.57],[`snow_crunch_4`,.94],[`snow_crunch_5`,.82],[`impact_soft_1`,.54],[`impact_soft_2`,.56],[`impact_soft_3`,.51],[`hit_1`,1.25],[`hit_2`,1.16],[`hit_3`,.86],[`crash_wood_1`,1.2],[`crash_wood_2`,1.16],[`crash_wood_3`,1.07],[`crash_glass_1`,1.68],[`crash_glass_2`,1],[`crash_rock_1`,1.25],[`crash_rock_2`,1.36],[`break_1`,1.44],[`break_2`,1.82],[`break_3`,1.25],[`break_4`,1.17],[`ui_click`,.75],[`ui_select`,.58],[`ui_confirm`,.37],[`ui_back`,.72],[`ui_toggle`,.33],[`ui_tap`,.6],[`ui_pick`,.6],[`ui_ok`,.55],[`ui_return`,.55],[`ui_close`,.55],[`ui_open`,.55],[`ui_switch`,.55],[`ui_nope`,.5],[`ui_reward`,.6],[`coin_1`,.8],[`coin_2`,.62],[`jingle_win`,.55],[`jingle_lose`,.59],[`jingle_milestone`,.59],[`jingle_star`,.77]],kd=12,Ad=.004,jd=.012,Md=null,Nd=null,Pd=null,Fd=0,Id=0,Ld=Object.create(null),Rd=Object.create(null),zd=Object.create(null),Bd=Array(kd).fill(null),Vd=e=>{let t=/^(.*)_\d+$/.exec(e);return t?t[1]:e};function Hd(e,t,n){let r={buf:t,gain:n};(Ld[e]||(Ld[e]=[])).push(r);let i=Vd(e);i!==e&&(Ld[i]||(Ld[i]=[])).push(r)}function Ud(e,t){return new Promise(n=>{let r=!1,i=e=>{r||(r=!0,n(e||null))},a=()=>{r||(r=!0,n(null))};try{let n=e.decodeAudioData(t,i,a);n&&typeof n.then==`function`&&n.then(i,a)}catch{a()}})}function Wd(e,t){try{if(!t||t.numberOfChannels<2)return t;let n=e.createBuffer(1,t.length,t.sampleRate),r=n.getChannelData(0),i=t.getChannelData(0),a=t.getChannelData(1);for(let e=0;e<r.length;e++)r[e]=(i[e]+a[e])*.5;return n}catch{return t}}async function Gd(e,t,n){if(!e||typeof e.decodeAudioData!=`function`||typeof fetch!=`function`)return 0;Md=e,Nd=t||e.destination;let r=0,i=async t=>{try{let i=await fetch(n+t[0]+`.ogg`);if(!i||i.status>=400)return!1;let a=await Ud(e,await i.arrayBuffer());return a?(Hd(t[0],Wd(e,a),t[1]),r++,!0):!1}catch{return!1}},a=await Promise.all([i(Od[0]),i(Od[Od.length-1])]);return!a[0]&&!a[1]?0:(await Promise.all(Od.slice(1,-1).map(i)),r)}function Kd(){this.onended=null;try{this.disconnect()}catch{}let e=this._g;if(this._g=null,e)try{e.disconnect()}catch{}Bd[this._s]===this&&(Bd[this._s]=null,Id--)}function qd(e){let t=Bd[e];Bd[e]=null,Id--;try{let e=Md.currentTime;t._g.gain.cancelScheduledValues(e),t._g.gain.setTargetAtTime(0,e,Ad),t.stop(e+.03)}catch{}}var Jd={volume:1,rate:1,detune:0,when:0,prio:0,dur:0},Yd=-1,Xd=(e,t)=>typeof e==`number`&&e===e&&e!==1/0&&e!==-1/0?e:t;function Zd(e,t){let n=Ld[e];if(!n||!Md||!Nd)return null;let r=t?Xd(t.prio,0):0,i=t?Xd(t.when,0):0,a=i>0?i:Md.currentTime,o=zd[e];if(o!==void 0&&a-o>=0&&a-o<jd)return null;zd[e]=a;let s=-1;for(let e=0;e<kd;e++)if(Bd[e]===null){s=e;break}if(s<0){for(let e=0;e<kd;e++){let t=Bd[e];t._p<=r&&(s<0||t._p<Bd[s]._p||t._p===Bd[s]._p&&t._n<Bd[s]._n)&&(s=e)}if(s<0)return null;qd(s)}let c=n.length,l=0;c>1&&(l=Math.random()*c|0,l===Rd[e]&&(l=(l+1)%c),Rd[e]=l);let u=n[l],d=Math.max(0,Xd(t&&t.volume,1)),f=Math.min(4,Math.max(.1,Xd(t&&t.rate,1))),p=Xd(t&&t.detune,0),m=Xd(t&&t.when,0),h=Xd(t&&t.dur,0),g=Md.createBufferSource();g.buffer=u.buf,f!==1&&(g.playbackRate.value=f),p!==0&&(g.detune.value=p);let _=Md.createGain(),v=d*u.gain;_.gain.value=v,g.connect(_),_.connect(Nd),g._g=_,g._s=s,g._p=r,g._n=++Fd,g.onended=Kd,Bd[s]=g,Id++;try{let e=m>0?m:Md.currentTime;if(g.start(e),h>0){let t=Math.min(.05,h*.5);_.gain.setValueAtTime(v,e+h-t),_.gain.linearRampToValueAtTime(0,e+h),g.stop(e+h+.005)}}catch{return Kd.call(g),null}return g}var Qd={load(e,t,n=`./sfx/`){if(Pd){if(e&&e!==Md){Md=e,Nd=t||e.destination;for(let e=0;e<kd;e++)Bd[e]=null;Id=0;for(let e in zd)delete zd[e]}return Pd}return Pd=Gd(e,t,n).catch(()=>0).then(e=>(e||(Pd=null),e)),Pd},has(e){let t=Ld[e];return!!t&&t.length>0},play(e,t){try{return Zd(e,t)}catch{return null}},crash(e){if(!Md||!Nd)return null;let t=Md.currentTime;if(t-Yd<.08)return null;Yd=t,e=Math.min(1,Math.max(0,Xd(e,.5))),Jd.volume=.35+.5*e,Jd.rate=(1.5-.65*e)*(.94+Math.random()*.12),Jd.dur=.25+.6*e,Jd.prio=e;let n=Zd(e>.5?`crash_wood`:`break`,Jd);return e>.6&&Ld.crash_rock&&(Jd.volume*=.6,Jd.rate*=.8,Zd(`crash_rock`,Jd)),n},active(){return Id}},$d=`cig.muted`,ef=16,tf=.36,nf=6500,rf=392,af=[0,2,4,7,9],of=1976,sf=-.22,cf=2**(.78/12),lf=2**(10.78/12),uf={pop:1.1,bump:.85,crash:.6,roll:.9,whoosh:.7,land:.9,milestone:.5,ui:1.2,star:.9,win:1,lose:1,hop:.9,flake:1,stomp:1,chime:.9,pof:1,near:.7,turn:.8,tier:.8,best:.8,burst:.9,roar:.9,yeti:1},df=9,ff=7,pf=.9,mf=.055,hf=[7,6,5,6,4,5,7,df],gf=[67,71,74],_f=6,vf=.1,yf={pop:.28,bumpSoft:.8,bumpHit:.6,crashBreak:.65,crashWood:.6,crashRock:.5,crashGlass:.3,landSoft:.9,landCrunch:.5,ui:.8,coin:.4,starJingle:.45,win:.8,lose:.8,milestone:.5},bf={__proto__:null,click:`ui_tap`,tap:`ui_tap`,select:`ui_pick`,pick:`ui_pick`,confirm:`ui_ok`,ok:`ui_ok`,play:`ui_ok`,back:`ui_return`,close:`ui_close`,open:`ui_open`,toggle:`ui_switch`,error:`ui_nope`,locked:`ui_nope`,deny:`ui_nope`,reward:`ui_reward`,coin:`ui_reward`},xf={__proto__:null,ui_tap:`ui_click`,ui_pick:`ui_select`,ui_ok:`ui_confirm`,ui_return:`ui_back`,ui_close:`ui_back`,ui_open:`ui_select`,ui_switch:`ui_toggle`,ui_nope:`ui_back`,ui_reward:`ui_confirm`},Sf={__proto__:null,ui_tap:.8,ui_pick:.8,ui_ok:.95,ui_return:.7,ui_close:.7,ui_open:.75,ui_switch:.8,ui_nope:.65,ui_reward:.8},Cf=1,wf=2,Tf=2,Ef=3,Df=4,H=null,Of=null,kf=null,Af=!1,jf=0,Mf=null,Nf=null,Pf=null,Ff=()=>Mf||(Mf=ap(H,1)),If=()=>Nf||(Nf=op(H,1)),Lf=()=>Pf||(Pf=sp(H,1)),Rf=np(),zf=!1,Bf=0,Vf=0,Hf=[],Uf=null,Wf=null,Gf={milestone:-1,pop:-1,popS:-1,bump:-1,crash:-1,land:-1,ui:-1,whoosh:-1,hop:-1,flake:-1,stomp:-1,near:-1,turn:-1,pof:-1,chime:-1,star:-1,starFinal:-99,minor:-99,shim:-99,spark:-99,tier:-99,best:-99,burst:-99,roar:-99},Kf=0,qf=-9,Jf=new Float64Array(_f).fill(-9),Yf=0,Xf=(e,t)=>e+Math.random()*(t-e),Zf=(e,t)=>typeof e==`number`&&Number.isFinite(e)?e:t,Qf=e=>e>0?e<1?e:1:0,$f=e=>440*2**((e-69)/12),ep=(e,t)=>{try{let n=globalThis.__cigMusicDip;n&&n(e,t)}catch{}},tp=()=>typeof performance<`u`?performance.now():Date.now();function np(){try{return globalThis.localStorage.getItem($d)===`1`}catch{return!1}}function rp(){try{globalThis.localStorage.setItem($d,Rf?`1`:`0`)}catch{}}function ip(e,t){let n=0;for(let t=0;t<e.length;t++)n+=e[t]*e[t];let r=t/(Math.sqrt(n/e.length)||1);for(let t=0;t<e.length;t++)e[t]*=r}function ap(e,t){let n=e.createBuffer(1,Math.floor(e.sampleRate*t),e.sampleRate),r=n.getChannelData(0);for(let e=0;e<r.length;e++)r[e]=Math.random()*2-1;return ip(r,.3),n}function op(e,t){let n=Math.floor(e.sampleRate*t),r=Math.floor(e.sampleRate*.25),i=new Float32Array(n+r),a=0;for(let e=0;e<i.length;e++)a=(a+.02*(Math.random()*2-1))/1.02,i[e]=a;let o=e.createBuffer(1,n,e.sampleRate),s=o.getChannelData(0);for(let e=0;e<n;e++)s[e]=i[e];for(let e=0;e<r;e++){let t=e/r*Math.PI*.5;s[e]=i[n+e]*Math.cos(t)+i[e]*Math.sin(t)}return ip(s,.3),o}function sp(e,t){let n=e.createBuffer(1,Math.floor(e.sampleRate*t),e.sampleRate),r=n.getChannelData(0),i=300/e.sampleRate,a=Math.exp(-1/(e.sampleRate*.0012)),o=0;for(let e=0;e<r.length;e++)Math.random()<i&&(o=Math.max(o,.35+.65*Math.random())),r[e]=(Math.random()*2-1)*o,o*=a;return ip(r,.25),n}function cp(){Bf=tp()+400;try{let e=H.resume();e&&typeof e.catch==`function`&&e.catch(()=>{})}catch{}}function lp(){if(!H||!Of||Rf||zf)return!1;let e=H.state;if(e===`running`)return!0;if(e===`closed`)return up(),!1;let t=tp();if(t<Bf)return!0;if(t-Vf>600){Vf=t;try{let e=H.resume();e&&typeof e.catch==`function`&&e.catch(()=>{})}catch{}}return!1}function up(){Hf=[],Uf=null,Wf=null,Hm&&(clearInterval(Hm),Hm=0),Bm=Vm=null,Gm=!1,Um=0,Af=!1,jf=0;for(let e in Gf)Gf[e]=-99;Jf.fill(-9),qf=-9,xm=-9,Em=-9,ym=0,H=Of=kf=null,Mf=Nf=Pf=null}function dp(e,t){let n=H.currentTime;return n-Gf[e]<t?!1:(Gf[e]=n,!0)}function fp(e){if(e.done)return;e.done=!0;let t=Hf.indexOf(e);t>=0&&Hf.splice(t,1);try{e.out.disconnect()}catch{}}function pp(e){let t=Hf.indexOf(e);t>=0&&Hf.splice(t,1);try{let t=H.currentTime;e.out.gain.cancelScheduledValues(t),e.out.gain.setTargetAtTime(0,t,.005);for(let n=0;n<e.nodes.length;n++)try{e.nodes[n].stop(t+.04)}catch{}}catch{}}function mp(e,t,n){let r=H.currentTime;if(e<Ef&&r-Jf[Yf]<vf)return null;Jf[Yf]=r,Yf=(Yf+1)%_f;for(let e=Hf.length-1;e>=0;e--)Hf[e].end<r-.25&&fp(Hf[e]);if(Hf.length>=ef){let t=-1;for(let n=0;n<Hf.length;n++)Hf[n].prio<=e&&(t<0||Hf[n].prio<Hf[t].prio)&&(t=n);if(t<0)return null;pp(Hf[t])}let i=_p(n);i.connect(Of);let a={out:i,prio:e,end:r+t+.1,live:0,done:!1,nodes:[]};return Hf.push(a),a}function hp(e,t){let n=Math.max(-1,Math.min(1,Zf(t,0)));if(!n||!H.createStereoPanner)return;let r=H.createStereoPanner();r.pan.value=.75*n,e.out.disconnect(),e.out.connect(r),r.connect(Of)}function gp(e,t){e.live++,e.nodes.push(t),t.onended=()=>{try{t.disconnect()}catch{}--e.live<=0&&fp(e)}}function _p(e){let t=H.createGain();return t.gain.value=e===void 0?0:e,t}function vp(e,t,n){let r=H.createBiquadFilter();return r.type=e,r.frequency.value=t,n!==void 0&&(r.Q.value=n),r}function yp(){for(let e=0;e<arguments.length-1;e++)arguments[e].connect(arguments[e+1])}function bp(e,t,n,r,i){e.setValueAtTime(1e-4,t),e.linearRampToValueAtTime(Math.max(n,2e-4),t+r),e.exponentialRampToValueAtTime(1e-4,t+r+i)}function xp(e,t,n,r,i){e.setValueAtTime(n,t),e.exponentialRampToValueAtTime(r,t+i)}function Sp(e,t,n,r){let i=H.createBufferSource();return i.buffer=t,i.loop=!0,gp(e,i),i.start(n,Xf(0,Math.max(0,t.duration-.05))),i.stop(n+r),i}function Cp(e,t,n,r,i){let a=H.createOscillator();return a.type=t,a.frequency.value=n,gp(e,a),a.start(r),a.stop(r+i),a}function U(e,t,n,r,i,a,o,s,c,l){let u=Cp(e,t,r,n,s+c+.03);i&&i!==r&&xp(u.frequency,n,r,i,a);let d=_p();return bp(d.gain,n,o,s,c),yp(u,d,l||e.out),u}function wp(e,t,n,r,i,a,o,s,c,l,u){let d=Sp(e,t,n,l+u+.04),f=vp(r,i,o);a&&a!==i&&xp(f.frequency,n,i,a,s);let p=_p();bp(p.gain,n,c,l,u),yp(d,f,p,e.out)}function Tp(e,t,n,r,i,a,o,s,c,l,u){let d=Sp(e,t,n,u+.05),f=vp(r,i,s);f.frequency.setValueAtTime(i,n),f.frequency.exponentialRampToValueAtTime(a,n+l),f.frequency.exponentialRampToValueAtTime(o,n+u);let p=_p();p.gain.setValueAtTime(1e-4,n),p.gain.linearRampToValueAtTime(Math.max(c,2e-4),n+l),p.gain.exponentialRampToValueAtTime(1e-4,n+u),yp(d,f,p,e.out)}function Ep(e,t,n,r,i,a,o,s){let c=Cp(e,t,r,n,s+.05);xp(c.frequency,n,r,i,o);let l=_p();l.gain.setValueAtTime(1e-4,n),l.gain.linearRampToValueAtTime(Math.max(a,2e-4),n+o),l.gain.exponentialRampToValueAtTime(1e-4,n+s),yp(c,l,e.out)}function Dp(e,t,n,r,i,a,o,s,c){let l=Sp(e,Lf(),t,n+r+.1),u=vp(`bandpass`,(a+o)*.5,s),d=_p();d.gain.setValueAtTime(1e-4,t);let f=r/i,p=t+n,m=p;for(let e=0;e<i;e++){let e=Math.max(.006,Math.min(Xf(.018,.04),f*.8)),t=c*(1-.7*((m-p)/r))*Xf(.5,1);u.frequency.setValueAtTime(Xf(a,o),m),d.gain.setValueAtTime(1e-4,m),d.gain.linearRampToValueAtTime(Math.max(t,2e-4),m+.002),d.gain.exponentialRampToValueAtTime(1e-4,m+e),m+=f*Xf(.85,1.15)}yp(l,u,d,e.out)}var Op={volume:1,rate:1,detune:0,when:0,prio:0,dur:0};function kp(e,t,n,r,i,a){return Op.volume=t,Op.rate=n,Op.prio=r,Op.when=i,Op.dur=a||0,Qd.play(e,Op)}var Ap=e=>Qd.has(e),jp=null;function Mp(){if(!Af&&H&&kf){if(H.state===`suspended`&&H.addEventListener){if(jp!==H){let e=jp=H;e.addEventListener(`statechange`,function t(){e.state===`running`&&(e.removeEventListener(`statechange`,t),e===H&&Mp())})}return}Af=!0;try{let e=Qd.load(H,kf);e&&typeof e.then==`function`&&e.then(e=>{e?jf=0:++jf<3&&setTimeout(()=>{Af=!1,Mp()},4e3*jf)},()=>{})}catch{}}}function Np(e){let t=e;t>10&&(t=5+(t-11)%6);let n=Math.floor(t/5);return 12*n+af[t-5*n]}var Pp=()=>globalThis.__cigMusicKey||null;function Fp(e){let t=e>10?5+(e-11)%6:e,n=Pp();if(n){let e=n.ladder(t);if(e>=0)return $f(e)}return rf*2*2**(Np(t)/12)}var Ip=[0,0,0];function Lp(){let e=Pp();return e&&e.chord(Ip)>=3?Ip:(Ip[0]=gf[0],Ip[1]=gf[1],Ip[2]=gf[2],Ip)}var Rp=.7;function zp(){let e=2048,t=new Float32Array(e),n=.30000000000000004;for(let r=0;r<e;r++){let e=r/2047*2-1,i=Math.abs(e),a=i<=Rp?i:Rp+n*Math.tanh((i-Rp)/n);t[r]=e<0?-a:a}return t}function Bp(e){try{let t=e.createBufferSource();t.buffer=e.createBuffer(1,1,22050),t.connect(e.destination),t.onended=()=>{try{t.disconnect()}catch{}},t.start(0)}catch{}}function Vp(e){let t=e.createGain();t.gain.value=Rf?0:tf;let n=e.createDynamicsCompressor();n.threshold.value=-12,n.knee.value=20,n.ratio.value=6,n.attack.value=.004,n.release.value=.2;let r=e.createBiquadFilter();r.type=`lowpass`,r.frequency.value=Math.min(nf,e.sampleRate*.45),r.Q.value=.55;let i=e.createWaveShaper();i.curve=zp(),t.connect(r),r.connect(n),n.connect(i),i.connect(e.destination),Bp(e);let a=e.createGain();a.gain.value=1,a.connect(t),H=e,Of=t,kf=a}function Hp(){try{let e=globalThis.navigator;e&&e.audioSession&&(e.audioSession.type=`playback`)}catch{}try{if(H?.state===`closed`&&up(),!H){let e=globalThis.AudioContext||globalThis.webkitAudioContext;if(!e)return;let t;try{t=new e({latencyHint:`interactive`})}catch{t=new e}try{Vp(t)}catch{H=null,Of=null,kf=null,Mf=Nf=Pf=null;try{t.close()}catch{}return}}zf=!1,H.state!==`running`&&cp(),Jm(),Mp()}catch{}}function Up(){(!H||H.state!==`running`||zf)&&(Hp(),H&&H.state!==`running`&&Bp(H))}try{if(typeof window<`u`&&window.addEventListener&&typeof document<`u`){for(let e of[`pointerdown`,`pointerup`,`touchstart`,`touchend`,`mousedown`,`click`,`keydown`])window.addEventListener(e,Up,{capture:!0,passive:!0});let e=()=>{H&&!document.hidden&&(zf=!1,H.state!==`running`&&cp())};document.addEventListener(`visibilitychange`,e),window.addEventListener(`pageshow`,e)}}catch{}function Wp(e){if(Rf=!!e,rp(),H&&Of){let e=H.currentTime;Of.gain.cancelScheduledValues(e),Of.gain.setTargetAtTime(Rf?0:tf,e,.015)}Rf&&(Jp(),Fm())}function Gp(){return Rf}function Kp(){if(!H)return;zf=!0,Jp(),Fm();let e=H.suspend();e&&typeof e.catch==`function`&&e.catch(()=>{})}function qp(){H&&(zf=!1,cp())}function Jp(){if(!Uf||!H)return;let e=H.currentTime;Uf.out.gain.cancelScheduledValues(e),Uf.out.gain.setTargetAtTime(0,e,.03),Uf.lfoG.gain.cancelScheduledValues(e),Uf.lfoG.gain.setTargetAtTime(0,e,.03),Uf.sp=0}function Yp(){let e=_p(0);e.connect(Of);let t=H.createBufferSource();t.buffer=If(),t.loop=!0;let n=vp(`lowpass`,200,.7);yp(t,n,_p(1.2),e),t.start(0,Xf(0,If().duration-.1));let r=H.createOscillator();r.type=`triangle`,r.frequency.value=70;let i=_p(0);yp(r,i,e),r.start();let a=H.createBufferSource();a.buffer=Ff(),a.loop=!0;let o=vp(`bandpass`,1300,.6),s=_p(0);yp(a,o,s,e),a.start(0,Xf(0,Ff().duration-.1));let c=H.createOscillator();c.type=`sine`,c.frequency.value=3;let l=_p(0);return yp(c,l),l.connect(e.gain),c.start(),{out:e,lp:n,sub:r,subG:i,hbp:o,hg:s,lfo:c,lfoG:l,sp:-1,sz:-1}}function Xp(e,t){if(!lp())return;let n=Qf(Zf(e,0)),r=Qf(Zf(t,0));if(n<.01&&(n=0),!Uf){if(n===0)return;Uf=Yp()}if(Math.abs(n-Uf.sp)+Math.abs(r-Uf.sz)<.003)return;Uf.sp=n,Uf.sz=r;let i=H.currentTime,a=n===0?0:n**1.2*(.16+.2*r)*uf.roll;Uf.out.gain.setTargetAtTime(a,i,.09),Uf.lp.frequency.setTargetAtTime((140+620*n)*(1-.5*r),i,.12),Uf.sub.frequency.setTargetAtTime(96-44*r+14*n,i,.15),Uf.subG.gain.setTargetAtTime(n===0?0:.05+.1*r,i,.12),Uf.hbp.frequency.setTargetAtTime(1e3+1100*n,i,.12),Uf.hg.gain.setTargetAtTime(.38*n*n*(1-.4*r),i,.1),Uf.lfo.frequency.setTargetAtTime((1.5+5*n)/(.8+.8*r),i,.15),Uf.lfoG.gain.setTargetAtTime(a*.16,i,.1)}function Zp(e,t){if(!lp()||!dp(`pop`,.06))return;let n=Qf(Zf(e,.3)),r=Math.max(0,Math.floor(Zf(t,0))),i=mp(Cf,.35,uf.pop);if(!i)return;let a=H.currentTime+.002,o=Math.min(r,10)/10,s=Fp(r-Math.round(n*3))*.5*Xf(.99,1.01),c=vp(`lowpass`,2400-600*n,.6);c.connect(i.out);let l=Cp(i,`sine`,s*.8,a,.2);l.frequency.setValueAtTime(s*.8,a),l.frequency.exponentialRampToValueAtTime(s,a+.028);let u=_p();bp(u.gain,a,.26*(1+.25*o),.004,.11+.05*n),yp(l,u,c),U(i,`triangle`,a,s*2,0,0,.035,.002,.05),r>=ff&&(r<=12||Math.random()<.5)&&Qp(i,a,(r-ff+1)/3,s*2),wp(i,Ff(),a,`bandpass`,900-300*n,600,.9,.08,.35*(.6+.4*n),.004,.06+.05*n),n>.25&&U(i,`sine`,a,Xf(120,150)*(1-.25*n),55,.1,.22*n,.003,.11),Ap(`snow_crunch`)&&dp(`popS`,.09)&&kp(`snow_crunch`,yf.pop*(.6+.4*n),(1-.4*n)*Xf(.94,1.04),Cf,a,.1+.12*n)}function Qp(e,t,n,r){let i=Qf(n);if(i<.1||!dp(`spark`,.12))return;let a=i>.6?3:2;for(let n=0;n<a;n++){let a=r*(n===0?1:n===1?1.5:2);a<5200&&U(e,`sine`,t+.034*(n+1),a,0,0,.02+.05*i,.002,.07+.04*n)}wp(e,Ff(),t+.02,`highpass`,4200,0,.7,0,.05*i,.002,.08)}function $p(e){if(!lp()||!dp(`flake`,mf))return;let t=H.currentTime;Kf=Number.isFinite(e)?Math.min(df,Math.max(0,Math.floor(e))):t-qf>pf?0:Kf+1,qf=t;let n=Kf>df,r=n?hf[(Kf-df-1)%hf.length]:Kf,i=mp(Cf,.45,uf.flake*(n&&r!==df?.76:1));if(!i)return;let a=t+.002,o=r/df,s=Fp(r),c=vp(`lowpass`,3400+1400*o,.5);c.connect(i.out),U(i,`sine`,a,s,0,0,.17-.03*o,.003,.1+.05*o,c),U(i,`sine`,a,s*2,0,0,.03+.03*o,.002,.06,c),U(i,`sine`,a,s*2.76,0,0,.01+.014*o,.001,.04,c),wp(i,Ff(),a,`highpass`,3200,0,.7,0,.03,.001,.012),(!n||r===df)&&Qp(i,a,(r-ff+1)/3,s)}function em(e){$p(e)}function tm(e){if(!lp()||!dp(`stomp`,.07))return;let t=Math.max(0,Math.min(6,Math.floor(Zf(e,0)))),n=mp(Ef,.4,uf.stomp);if(!n)return;let r=H.currentTime+.002,i=2**(t/12);U(n,`sine`,r,190*i,70*i,.1,.55,.003,.2),U(n,`triangle`,r,300*i,140*i,.07,.16,.002,.1),wp(n,Ff(),r,`lowpass`,1100,350,.7,.12,.35,.003,.1),U(n,`sine`,r+.03,380*i,560*i,.12,.08,.004,.14)}function nm(){if(!lp()||!dp(`pof`,.06))return;let e=mp(wf,.3,uf.pof);if(!e)return;let t=H.currentTime+.001,n=Xf(190,235);U(e,`sine`,t,n*1.5,n*.6,.07,.5,.003,.15),wp(e,Ff(),t,`lowpass`,1500,500,.7,.1,.4,.004,.1),U(e,`sine`,t+.01,n*3,n*2.2,.08,.06,.003,.07)}function rm(e){if(!lp()||!dp(`chime`,.25))return;let t=mp(Df,1.2,uf.chime);if(!t)return;let n=H.currentTime+.005,r=e===`end`,i=r?784:587.33,a=r?587.33:880,o=vp(`lowpass`,3600,.5);o.connect(t.out);let s=(e,n,r,i)=>{let a=Cp(t,`sine`,n,e,i+.05),s=_p();bp(s.gain,e,r,.006,i),yp(a,s,o);let c=Cp(t,`sine`,n*2,e,i*.5+.05),l=_p();bp(l.gain,e,r*.18,.004,i*.4),yp(c,l,o)};s(n,i,.2,.5),s(n+.09,a,.18,.7)}function im(e,t,n,r,i,a){let o=vp(`lowpass`,a*.4,.9);o.frequency.setValueAtTime(a*.4,t),o.frequency.exponentialRampToValueAtTime(a,t+.015),o.frequency.exponentialRampToValueAtTime(a*.3,t+i);let s=_p();bp(s.gain,t,r,.004,i),yp(o,s,e.out);for(let r=0;r<2;r++){let a=Cp(e,`sawtooth`,n,t,i+.04);a.detune.value=r?7:-7,a.connect(o)}U(e,`sine`,t,n*2,0,0,r*.45,.003,i*.6)}function am(e,t,n){for(let r=0;r<5;r++){let i=$f(n[r%3]+24+12*(r/3|0));if(i>5e3)continue;let a=t+r*.045;U(e,`sine`,a,i,0,0,.1-.012*r,.002,.45),U(e,`sine`,a,i*2.76,0,0,.02,.001,.14)}Tp(e,Ff(),t,`bandpass`,2500,6e3,4e3,1.2,.16,.18,.5)}function om(e){if(!lp())return;let t=dp(`turn`,.25),n=(e===!0||e>0)&&dp(`shim`,.3);if(!t&&!n)return;let r=mp(Ef,1.1,uf.turn);if(!r)return;let i=H.currentTime+.002,a=Lp();if(t){ep(.12,.3),Tp(r,Ff(),i,`bandpass`,500,1300,700,.9,.35,.12,.34);for(let e=0;e<3;e++)im(r,i+.012+e*.012,$f(a[e]+12),.07,.3,4200)}n&&(ep(.18,.5),am(r,i+.03,a))}function sm(e){om(e)}var cm=[2,4,3],lm=0;function um(e,t){if(!lp()||!dp(`near`,.22))return;let n=mp(Tf,.5,uf.near*(.75+.25*Qf(Zf(e,.6))));if(!n)return;hp(n,t);let r=H.currentTime+.002;Tp(n,Ff(),r,`bandpass`,500,2400,900,.9,.6,.1,.3),Tp(n,If(),r,`lowpass`,260,520,200,.7,.35,.1,.28);let i=r+.045;lm=(lm+1)%cm.length;let a=Fp(cm[lm]);U(n,`triangle`,i,a,a*.85,.03,.2,.001,.07),U(n,`sine`,i,a*2,0,0,.05,.001,.04),wp(n,Ff(),i,`highpass`,2600,0,.8,0,.22,.001,.014)}function dm(e,t){if(!lp()||!dp(`hop`,.09))return;let n=Qf(Zf(e,.6)),r=2**(Math.max(0,Math.min(12,Zf(t,0)))/12),i=mp(Tf,.3,uf.hop);if(!i)return;let a=H.currentTime+.002;wp(i,Ff(),a,`bandpass`,450*r,1700*r,1,.1,.55*(.6+.4*n),.012,.13),U(i,`sine`,a,190*r,95*r,.09,.24*n,.004,.1)}function fm(e){if(!lp()||!dp(`gear`,.5))return;let t=2**(Math.max(0,Math.min(8,Math.floor(Zf(e,0))))/12),n=mp(Tf,1,uf.whoosh);if(!n)return;let r=H.currentTime+.002;Tp(n,Ff(),r,`bandpass`,400*t,2200*t,800*t,1,.6,.25,.9),U(n,`sine`,r,140*t,260*t,.4,.1,.01,.5)}function pm(e,t){if(!lp()||!dp(`pass`,.11))return;let n=Qf(Zf(e,.5)),r=Qf(Math.abs(Zf(t,0))),i=mp(Tf,.3,uf.whoosh*.5);if(!i)return;hp(i,t);let a=H.currentTime+.002;Tp(i,Ff(),a,`bandpass`,700+900*n,1900+1500*n,800+500*r,1.2,.35+.65*n,.04,.17)}function mm(e){if(!lp()||!dp(`swish`,.06))return;let t=mp(Tf,.2,uf.whoosh*.42);if(!t)return;hp(t,e);let n=H.currentTime+.002;Tp(t,Ff(),n,`bandpass`,900,2300,1300,1,.5,.03,.12)}function hm(e){if(!lp()||!dp(`bump`,.12))return;let t=Qf(Zf(e,.5)),n=mp(Ef,.9,uf.bump);if(!n)return;t>.5&&ep(.08+.2*t,.15+.2*t);let r=H.currentTime+.002,i=.4+.6*t,a=Ap(`impact_soft`),o=Ap(`hit`),s=a||o?.65:1;U(n,`sine`,r,Xf(105,125),40,.16,.6*i*s,.003,.3),U(n,`triangle`,r,Xf(170,200),80,.12,.45*i*(o?.4:1),.002,.14),wp(n,If(),r,`lowpass`,280,120,.7,.2,.6*i*s,.004,.22),wp(n,Ff(),r,`lowpass`,1200,300,.7,.2,.7*i*(a||o?.8:1),.004,.16),Dp(n,r,.03,.22+.12*t,3+Math.round(5*t),600,1500,.8,.55*i*(a||o?.8:1)),a&&kp(`impact_soft`,yf.bumpSoft*(.55+.45*t),(1.1-.15*t)*Xf(.94,1.06),Ef,r,0),o&&kp(`hit`,yf.bumpHit*(.45+.55*t),Xf(.94,1.06),Ef,r,.4)}function gm(e){if(!lp()||!dp(`crash`,.12))return;let t=Qf(Zf(e,.7)),n=mp(3.5,1.8,uf.crash);if(!n)return;ep(.15+.3*t,.35+.5*t);let r=H.currentTime+.002,i=.55+.45*t,a=Ap(`break`)||Ap(`crash_wood`)||Ap(`crash_rock`)||Ap(`crash_glass`),o=a?.5:1;U(n,`sine`,r,Xf(115,135),36,.07,.8*i,.001,.22),wp(n,Lf(),r,`bandpass`,2400,1e3,.8,.12,.85*i,.001,.16),Ap(`snow_crunch`)&&kp(`snow_crunch`,yf.landCrunch*(.7+.3*t),.85*Xf(.95,1.05),3.5,r,0),U(n,`sine`,r,Xf(70,90),26,.6,.5*i,.004,.8),U(n,`triangle`,r,Xf(150,190),55,.25,.5*i*(a?.7:1),.002,.28),wp(n,If(),r,`lowpass`,650,150,.8,.7,.8*i*(a?.85:1),.004,.8),wp(n,Ff(),r,`lowpass`,3800,300,.8,.6,.75*i*o,.004,.5),Dp(n,r,.08,.6+.4*t,6+Math.round(9*t),500,2600,1,.42*i*o),Dp(n,r,.2,.8+.3*t,4+Math.round(6*t),250,1200,.9,.4*i*o),a&&_m(t,r)}function _m(e,t){let n=3.5,r=(1.1-.22*e)*Xf(.95,1.05),i=.7+.5*e;if(e<.4){!kp(`crash_wood`,yf.crashWood*i,r,n,t,0)&&!kp(`break`,yf.crashBreak*i,r,n,t,0)&&(kp(`crash_rock`,yf.crashRock*i,r,n,t,0)||kp(`crash_glass`,yf.crashGlass*i,r,n,t,0));return}if(kp(`break`,yf.crashBreak*i,r,n,t,0)||kp(`crash_rock`,yf.crashRock*i,r,n,t,0),kp(`crash_wood`,yf.crashWood*.6*i,r*Xf(.95,1.05),n,t+.015,0),e>.65){let i=Math.random()<.4;kp(i?`crash_glass`:`crash_rock`,(i?yf.crashGlass:yf.crashRock)*(.5+.5*e),r,n,t+.04,0)}}var vm=0,ym=0;function bm(e,t,n){if(!lp())return;let r=Qf(Zf(t,1));if(r<.04)return;let i=H.currentTime+.003;if(e===`pellet`){if(!dp(`apel`,.07))return;vm=i-ym>.6?0:Math.min(vm+1,9),ym=i;let e=mp(Cf,.25,.8*r);if(!e)return;let t=rf*2*2**(Np(vm)/12),n=vp(`lowpass`,2600,.5);n.connect(e.out);let a=Cp(e,`sine`,t,i,.15),o=_p();bp(o.gain,i,.12,.003,.07),yp(a,o,n),wp(e,Ff(),i,`bandpass`,1400,700,.8,.05,.1,.003,.05),Ap(`snow_crunch`)&&dp(`apelS`,.16)&&kp(`snow_crunch`,.22*r,Xf(1.1,1.4),Cf,i,.09)}else if(e===`gulp`){if(!dp(`agulp`,.1))return;let e=mp(Ef,.5,.9*r);if(!e)return;let t=2**(Math.min(12,Math.max(0,Zf(n,0)))/12);U(e,`sine`,i,330*t,150*t,.12,.26,.004,.18),U(e,`sine`,i+.07,520*t,760*t,.1,.12,.004,.14),wp(e,Ff(),i,`lowpass`,700,300,.7,.1,.12,.004,.1),Ap(`impact_soft`)&&kp(`impact_soft`,.5*r,Xf(.9,1.1),Ef,i,0),Ap(`coin`)&&kp(`coin`,.25*r,Xf(.95,1.1),Cf,i+.08,0)}else if(e===`merge`){if(!dp(`amrg`,.15))return;let e=mp(Cf,.3,.7*r);e&&U(e,`sine`,i,300,520,.09,.2,.004,.14)}else if(e===`ice`){if(!dp(`aice`,.2))return;let e=mp(Ef,.6,.9*r);if(!e)return;wp(e,Ff(),i,`highpass`,2500,4500,.7,.1,.12,.002,.18),U(e,`triangle`,i,1800,900,.15,.08,.002,.2),Ap(`crash_glass`)&&kp(`crash_glass`,.45*r,Xf(.95,1.15),Ef,i,.5)}else if(e===`golden`){if(!dp(`agold`,.3))return;let e=mp(Df,1.1,.8*r);if(!e)return;[0,4,7,12].forEach((t,n)=>U(e,`sine`,i+n*.08,rf*2*2**(t/12),0,0,.16,.004,.3)),Ap(`jingle_star`)&&kp(`jingle_star`,.5*r,1,Df,i,0)}else if(e===`slide`){if(!dp(`aslide`,.35))return;let e=mp(Tf,.45,.5*r);e&&Tp(e,Ff(),i,`bandpass`,2200,3600,2400,.6,.1,.12,.4)}else if(e===`deep`){if(!dp(`adeep`,.5))return;let e=mp(Tf,.6,.8*r);e&&Tp(e,If(),i,`lowpass`,300,450,200,.7,.35,.15,.55)}else if(e===`storm`){if(!dp(`astorm`,3))return;let e=mp(Tf,3.2,.9*r);if(!e)return;Tp(e,If(),i,`lowpass`,160,380,120,.8,.6,1.2,3),Ep(e,`sine`,i,45,38,.25,1.2,3),Tp(e,Ff(),i,`bandpass`,500,1200,400,.5,.07,1.3,3)}else if(e===`tick`){if(!dp(`atick`,.12))return;let e=mp(wf,.12,.6*r);e&&U(e,`sine`,i,1500,1100,.04,.12,.002,.05)}else if(e===`crash`)gm(.45*r+.1);else if(e===`pad`){if(!dp(`apad`,.08))return;let e=mp(wf,.5,.8*r);if(!e)return;let t=rf*2**(Np(Math.floor(Zf(n,0)))/12);U(e,`sine`,i,t,0,0,.2,.004,.3),U(e,`triangle`,i,t*2,0,0,.04,.003,.15)}else if(e===`rain`){if(!dp(`arain`,.9))return;let e=mp(Tf,1.3,.7*r);if(!e)return;for(let t=0;t<7;t++)U(e,`sine`,i+t*Xf(.06,.14),rf*2*2**(af[Math.random()*5|0]/12),0,0,.07,.003,.12);wp(e,Ff(),i,`bandpass`,1800,1200,.6,.5,.05,.1,.6)}else if(e===`fanfare`){if(!dp(`afan`,1))return;ep(.25,1);let e=mp(Df,1.4,.8*r);if(!e)return;[0,4,7,12].forEach((t,n)=>{let r=rf*2**(t/12);U(e,`triangle`,i+n*.1,r,0,0,.14,.01,n===3?.8:.25)})}else if(e===`roar`){if(!dp(`aroar`,1.5))return;ep(.25,1.2);let e=mp(Ef,1.6,.8*r);if(!e)return;Tp(e,If(),i,`lowpass`,140,320,110,.9,.7,.4,1.5),Ep(e,`sawtooth`,i,70,48,.07,.4,1.4)}else if(e===`wood`){if(!dp(`awood`,.06))return;let e=mp(Cf,.25,.7*r);if(e){let t=Xf(200,330);U(e,`triangle`,i,t,t*.6,.05,.25,.002,.1),wp(e,Ff(),i,`bandpass`,900,600,.9,.04,.1,.002,.04)}}else{if(!dp(`atick`,.12))return;let e=mp(wf,.12,.4*r);e&&U(e,`sine`,i,900,700,.04,.1,.002,.05)}}var xm=-9;function Sm(){if(!lp())return;let e=H.currentTime;if(e-xm<1.6&&e-xm>.3){if(!dp(`gust`,.6))return;xm=e;let t=mp(Tf,1.9,.5);if(!t)return;let n=e+.002;Tp(t,Ff(),n,`bandpass`,420,750,500,.6,.2,.7,1.7),Tp(t,If(),n,`lowpass`,250,400,220,.7,.3,.7,1.7);return}if(!dp(`whoosh`,.5))return;xm=e;let t=mp(Tf,1.3,uf.whoosh);if(!t)return;let n=H.currentTime+.002,r=Sp(t,Ff(),n,1.25),i=vp(`bandpass`,280,1);i.frequency.setValueAtTime(280,n),i.frequency.exponentialRampToValueAtTime(1800,n+.5),i.frequency.exponentialRampToValueAtTime(700,n+1.15);let a=_p();a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(1,n+.38),a.gain.exponentialRampToValueAtTime(1e-4,n+1.2),yp(r,i,a,t.out),Tp(t,If(),n,`lowpass`,300,500,200,.7,.5,.3,1)}function Cm(e){if(!lp()||!dp(`land`,.12))return;let t=Qf(Zf(e,.5)),n=mp(Ef,.9,uf.land);if(!n)return;let r=H.currentTime+.002,i=.4+.6*t,a=Ap(`impact_soft`),o=Ap(`snow_crunch`),s=a?.75:1,c=o?.6:1;U(n,`sine`,r,Xf(100,120),42,.14,.75*i*s,.003,.28),U(n,`triangle`,r,Xf(150,175),70,.12,.4*i,.002,.16),wp(n,If(),r,`lowpass`,240,110,.7,.25,.55*i*s,.004,.3),wp(n,Ff(),r,`lowpass`,1800,450,.7,.3,.6*i*c,.01,.28),Dp(n,r,.04,.28,2+Math.round(5*t),800,1800,.8,.5*i*c),a&&kp(`impact_soft`,yf.landSoft*(.5+.5*t),(1.1-.2*t)*Xf(.95,1.05),Ef,r,.45),o&&kp(`snow_crunch`,yf.landCrunch*(.6+.4*t),(1-.3*t)*Xf(.94,1.06),Ef,r+.012,0)}function wm(e){if(!lp())return;let t=Math.max(1,Math.min(6,Math.floor(Zf(e,1))));if(t<3){if(H.currentTime-Gf.milestone<.65||!dp(`minor`,.45))return;let e=mp(Tf,.6,uf.milestone);if(!e)return;let n=Lp(),r=H.currentTime+.002;for(let i=0;i<=t;i++){let a=$f(n[i]+12),o=r+i*.06;U(e,`triangle`,o,a,0,0,.28,.003,i===t?.38:.18),U(e,`sine`,o,a*2,0,0,.08,.002,.1)}return}if(!dp(`milestone`,.9))return;ep(.25,.9);let n=mp(Df,2.4,uf.milestone);if(!n)return;let r=H.currentTime+.01,i=Math.min(8,4+t),a=Math.max(.045,.075-t*.005);if(Ap(`jingle_milestone`))kp(`jingle_milestone`,yf.milestone*(.85+.03*t),2**((Np(t-1)+sf)/12),Df,r,0);else{let e=[0,4,7,12,16,19,24,28],o=261.63*2**((t-1)*2/12);for(let s=0;s<i;s++){let c=r+s*a,l=s===i-1,u=o*2**(e[s]/12)*Xf(.998,1.002),d=.17+s/i*.1;U(n,`triangle`,c,u,0,0,d,.004,l?.7+.1*t:.2),U(n,`sine`,c,u*2,0,0,d*.4,.003,l?.5:.14),l&&t>=2&&(U(n,`sine`,c,u*1.5,0,0,d*.5,.006,.8),U(n,`sine`,c,u*.5,0,0,d*.5,.006,.9))}}let o=.4+.05*t;Tp(n,If(),r,`lowpass`,90,520,140,.8,.9+.1*t,o,1.9),Ep(n,`sine`,r,50,78,.28+.04*t,o,1.8),Tp(n,Ff(),r,`bandpass`,500,2500,900,.8,.5+.05*t,o,1.5)}var Tm=0,Em=-9;function Dm(e){if(e===`pof`){nm();return}if(e===`chime`){rm();return}if(e===`coin`&&(e=`reward`),e===`pop`){Zp(.3,0);return}if(e===`stomp`){tm(0);return}if(!lp()||!dp(`ui`,.03))return;let t=typeof e==`string`?bf[e]:void 0;if(t||(t=`ui_tap`),Ap(t)||(t=xf[t]||`ui_click`),Ap(t)||(t=`ui_click`),Ap(t)){let n=Xf(.97,1.03);if(e===`select`){let e=H.currentTime;Tm=e-Em<.7?Math.min(Tm+1,8):0,Em=e,n=2**(Np(Tm)/12)*Xf(.995,1.005)}kp(t,yf.ui*(Sf[t]||1),n,wf,H.currentTime+.001,0);return}let n=mp(wf,.15,uf.ui);if(!n)return;let r=H.currentTime+.001;U(n,`sine`,r,1100,700,.04,.22,.002,.06),U(n,`sine`,r,2200,1400,.04,.04,.002,.03)}function Om(e){if(!lp()||!dp(`star`,.25))return;let t=Math.max(0,Math.min(2,Math.round(Zf(e,0)))),n=t===2&&!dp(`starFinal`,1),r=mp(Df,1.6,uf.star*(n?.65:1));if(!r)return;let i=H.currentTime+.005,a=i+.07,o=784*2**([0,4,7][t]/12);U(r,`sine`,i,o*.5,o,.09,.1,.01,.08),U(r,`sine`,a,o,0,0,.28,.003,.7+.15*t),U(r,`sine`,a,o*2.76,0,0,.035,.002,.28),U(r,`sine`,a,o*5.4,0,0,.012,.002,.12),t===2&&!n&&(U(r,`triangle`,a,o*2,0,0,.12,.004,1),U(r,`sine`,a,o*1.5,0,0,.1,.004,.9)),Ap(`coin`)&&kp(`coin`,yf.coin,o*2/of,Df,a,0),t===2&&!n&&Ap(`jingle_star`)&&kp(`jingle_star`,yf.starJingle,lf,Df,a,0)}function km(){if(!lp())return;if(ep(.35,1.6),Ap(`jingle_win`)){kp(`jingle_win`,yf.win,cf,Df,H.currentTime+.01,0);return}let e=mp(Df,1.6,uf.win);if(!e)return;let t=H.currentTime+.01,n=vp(`lowpass`,3200,.7);n.connect(e.out);let r=(t,r,i,a)=>{let o=_p();o.gain.setValueAtTime(1e-4,t),o.gain.linearRampToValueAtTime(a,t+.012),o.gain.linearRampToValueAtTime(a*.8,t+i*.6),o.gain.exponentialRampToValueAtTime(1e-4,t+i);let s=Cp(e,`sawtooth`,r*Xf(.998,1.002),t,i+.03),c=Cp(e,`triangle`,r,t,i+.03);yp(s,o),yp(c,o),o.connect(n)};r(t,523.25,.13,.1),r(t+.11,659.25,.13,.1),r(t+.22,783.99,.13,.1);let i=t+.36;r(i,523.25,.9,.07),r(i,659.25,.9,.07),r(i,783.99,.9,.07),r(i,1046.5,.9,.08),U(e,`sine`,i+.04,1568,0,0,.04,.004,.25),U(e,`sine`,i+.16,1976,0,0,.04,.004,.25),U(e,`sine`,i+.28,2349,0,0,.04,.004,.3)}function Am(e){if(!lp()||!dp(`burst`,.5))return;let t=Qf(Zf(e,.6)),n=mp(3.5,1.4,uf.burst);if(!n)return;ep(.3+.2*t,.6+.4*t);let r=H.currentTime+.002,i=.6+.4*t;wp(n,Ff(),r,`highpass`,2800,0,.7,0,.5*i,.001,.02),U(n,`sine`,r,1100,220,.07,.35*i,.001,.09),Tp(n,Ff(),r,`bandpass`,3e3,900,350,.7,.85*i,.03,.55),U(n,`sine`,r,150,45,.22,.7*i,.002,.4),U(n,`triangle`,r,260,90,.12,.28*i,.002,.16),Dp(n,r,.04,.35+.15*t,5+Math.round(6*t),700,2200,.8,.45*i);for(let e=0;e<5;e++)U(n,`sine`,r+.07+e*.055,Fp(8-e-(e>>1)),0,0,.05*(1-e*.14),.002,.12);Ap(`impact_soft`)&&kp(`impact_soft`,yf.landSoft*(.6+.4*t),.9*Xf(.95,1.05),Ef,r,.5),Ap(`snow_crunch`)&&kp(`snow_crunch`,yf.landCrunch*(.6+.4*t),.8*Xf(.95,1.05),Ef,r+.012,0)}function jm(){if(!lp())return;Am(H.currentTime-Gf.crash<.4?.3:.8);let e=H.currentTime+.15;if(Ap(`jingle_lose`)){kp(`jingle_lose`,yf.lose,1,Df,e,0);return}let t=mp(Df,1.8,uf.lose);if(!t)return;let n=e,r=[[466.16,.26],[440,.26],[415.3,.26],[392,.9]],i=0;for(let e=0;e<r.length;e++)i+=r[e][1]+.03;let a=vp(`lowpass`,500,3),o=_p();yp(o,a,t.out);let s=Cp(t,`sawtooth`,r[0][0],n,i+.1),c=Cp(t,`triangle`,r[0][0]*.5,n,i+.1);yp(s,o),yp(c,o);let l=Cp(t,`sine`,5.5,n,i+.1),u=_p(0);yp(l,u),u.connect(s.detune),u.connect(c.detune),o.gain.setValueAtTime(1e-4,n),a.frequency.setValueAtTime(380,n);let d=.16,f=n;for(let e=0;e<r.length;e++){let t=r[e][0],n=r[e][1],i=e===r.length-1;s.frequency.setValueAtTime(t,f),c.frequency.setValueAtTime(t*.5,f),i&&(s.frequency.exponentialRampToValueAtTime(t*.92,f+n),c.frequency.exponentialRampToValueAtTime(t*.46,f+n),u.gain.setValueAtTime(0,f),u.gain.linearRampToValueAtTime(24,f+n*.6)),o.gain.setValueAtTime(1e-4,f),o.gain.linearRampToValueAtTime(d,f+.025),o.gain.linearRampToValueAtTime(d*.85,f+n*.75),o.gain.exponentialRampToValueAtTime(1e-4,f+n),a.frequency.setValueAtTime(380,f),a.frequency.exponentialRampToValueAtTime(1500,f+(i?.25:.09)),a.frequency.exponentialRampToValueAtTime(500,f+n),f+=n+.03}}function Mm(e){if(!lp()||!dp(`tier`,.4))return;let t=Math.max(1,Math.min(8,Math.floor(Zf(e,1)))),n=mp(Df,1.6,uf.tier);if(!n)return;ep(.16+.02*t,.5+.06*t);try{let e=globalThis.__cigMusicBoost;e&&e(.08+.04*t)}catch{}let r=H.currentTime+.004,i=Lp(),a=Math.min(8,3+t),o=Math.max(.04,.07-.004*t),s=0;for(let e=0;e<a;e++){let t=r+e*o;s=$f(i[e%3]+12*(e/3|0));let c=e===a-1,l=.11+e/a*.1;U(n,`triangle`,t,s,0,0,l,.003,c?.9:.2),U(n,`sine`,t,s*2,0,0,l*.45,.003,c?.6:.14),c&&(U(n,`sine`,t,s*1.5,0,0,l*.35,.004,.7),U(n,`sine`,t+.05,s*3,0,0,l*.2,.003,.35),Ap(`coin`)&&kp(`coin`,yf.coin*.8,Math.min(2.2,Math.max(.4,s*2/of)),Df,t,0))}}function Nm(){if(!lp()||!dp(`best`,3))return;let e=mp(Df,2,uf.best);if(!e)return;ep(.35,1.5);let t=H.currentTime+.01,n=Lp();Tp(e,Ff(),t,`bandpass`,500,4500,1500,1,.25,.3,.5);let r=t+.25;for(let t=0;t<3;t++)im(e,r+t*.1,$f(n[t]+12),.07,.16,4800);let i=r+.34;for(let t=0;t<3;t++)im(e,i,$f(n[t]+(t===0?24:12)),.07,.9,5200);for(let t=0;t<4;t++){let r=$f(n[t%3]+36);r<5200&&U(e,`sine`,i+.05+t*.07,r,0,0,.07-.01*t,.002,.4)}Ap(`coin`)&&kp(`coin`,yf.coin,Math.min(2.2,$f(n[0]+24)*2/of),Df,i,0)}function Pm(e){if(!lp()||!dp(`roar`,1.2))return;let t=Qf(Zf(e,.6)),n=.9+.5*t,r=mp(3.2,n+.3,uf.roar*(.55+.45*t));if(!r)return;ep(.25+.15*t,.8+.5*t);let i=H.currentTime+.002,a=92-22*t,o=vp(`lowpass`,260,1.6);o.frequency.setValueAtTime(260,i),o.frequency.exponentialRampToValueAtTime(900+500*t,i+.18),o.frequency.exponentialRampToValueAtTime(260,i+n);let s=_p(.5);yp(Cp(r,`sine`,24+10*t,i,n+.1),_p(.5),s.gain);let c=_p();c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(.9,i+.12),c.gain.linearRampToValueAtTime(.7,i+n*.6),c.gain.exponentialRampToValueAtTime(1e-4,i+n),yp(o,s,c,r.out);for(let e=0;e<2;e++){let t=Cp(r,`sawtooth`,a,i,n+.1);t.detune.value=e?9:-9,xp(t.frequency,i,a,a*.65,n),t.connect(o)}Tp(r,Ff(),i,`bandpass`,700,1200,500,1.4,.3,.15,n),Ep(r,`sine`,i,62,38,.3+.2*t,.15,n)}function Fm(){if(!Wf||!H)return;let e=H.currentTime;Wf.out.gain.cancelScheduledValues(e),Wf.out.gain.setTargetAtTime(0,e,.05),Wf.p=-1}function Im(){let e=_p(0);e.connect(Of);let t=H.createBufferSource();t.buffer=If(),t.loop=!0;let n=vp(`lowpass`,120,.9);yp(t,n,e),t.start(0,Xf(0,If().duration-.1));let r=vp(`lowpass`,150,1.1),i=_p(0);yp(r,i,e);let a=H.createOscillator(),o=H.createOscillator();return a.type=o.type=`sawtooth`,a.frequency.value=46,o.frequency.value=47.4,yp(a,r),yp(o,r),a.start(),o.start(),{out:e,lp:n,glp:r,gg:i,a,b:o,p:-1,at:-9,next:0}}function Lm(e){if(!lp())return;let t=Qf(Zf(e,0)),n=H.currentTime;if(!Wf){if(t<.08)return;Wf=Im(),Wf.next=n+.15}if(!(t<.08&&Wf.p>=0&&Wf.p<.08)){if(Math.abs(t-Wf.p)>.04||n-Wf.at>.2){Wf.p=t,Wf.at=n;let e=t*t;Wf.out.gain.cancelScheduledValues(n),Wf.out.gain.setTargetAtTime(t<.08?0:(.2+.6*e)*uf.yeti,n,.15),Wf.out.gain.setTargetAtTime(0,n+.6,.25),Wf.lp.frequency.setTargetAtTime(100+260*t,n,.2),Wf.glp.frequency.setTargetAtTime(160+330*t,n,.2),Wf.gg.gain.setTargetAtTime(.25*e,n,.2),Wf.a.frequency.setTargetAtTime(44+14*t,n,.3),Wf.b.frequency.setTargetAtTime(45.4+14*t,n,.3)}if(t>=.15&&n>=Wf.next){Wf.next=n+.66-.36*t;let e=mp(Tf,.4,uf.yeti*(.5+.5*t));if(!e)return;let r=n+.003;U(e,`sine`,r,78-16*t,36,.1,.5,.003,.2),U(e,`triangle`,r,150-20*t,70,.08,.28,.002,.12),wp(e,If(),r,`lowpass`,220,90,.7,.12,.4,.003,.14)}}}var Rm=.07,zm=[[0,7,16],[-3,4,12],[-7,0,9],[-5,2,11]],Bm=null,Vm=null,Hm=0,Um=0,Wm=0,Gm=!1;function Km(){if(!H||Rf||zf||H.state!==`running`)return!1;let e=null;try{e=globalThis.__cigMusicState}catch{}if(e)return!e.muted&&!e.running;try{return globalThis.localStorage.getItem(`cig.music.muted`)!==`1`}catch{return!0}}function qm(){try{if(!H||!Bm)return;let e=Km(),t=H.currentTime;if(e!==Gm&&(Gm=e,Bm.gain.cancelScheduledValues(t),Bm.gain.setTargetAtTime(e?Rm:0,t,e?1.5:.5),e&&(Um=Math.max(Um,t+.2))),!e||t<Um-1)return;let n=zm[Wm++%zm.length],r=Math.max(t+.05,Um);for(let e=0;e<n.length;e++){let t=H.createOscillator();t.type=e===1?`triangle`:`sine`,t.frequency.value=196*2**(n[e]/12),t.detune.value=Xf(-5,5);let i=_p();i.gain.setValueAtTime(1e-4,r),i.gain.linearRampToValueAtTime(.5-e*.1,r+3),i.gain.linearRampToValueAtTime(1e-4,r+9+1.5),t.onended=()=>{try{t.disconnect(),i.disconnect()}catch{}},yp(t,i,Vm),t.start(r),t.stop(r+9+1.6)}if(Wm%2==0){let e=H.createOscillator();e.type=`sine`,e.frequency.value=rf*2*2**(af[Math.random()*5|0]/12);let t=_p();bp(t.gain,r+2.5,.22,.01,2.2),e.onended=()=>{try{e.disconnect(),t.disconnect()}catch{}},yp(e,t,Vm),e.start(r+2.5),e.stop(r+5)}Um=r+9}catch{}}function Jm(){!Hm&&H&&kf&&(Bm=_p(0),Vm=vp(`lowpass`,1100,.5),yp(Vm,Bm,kf),Hm=setInterval(qm,700),qm())}var Ym=(e,t)=>function(){try{return e.apply(null,arguments)}catch(n){return globalThis.__cigAudioDebug&&console.error(`[audio]`,e.name,n&&n.message),t}},W={init:Ym(Hp),setMuted:Ym(Wp),isMuted:Ym(Gp,!1),pop:Ym(Zp),swallow:Ym(Zp),flake:Ym(em),stomp:Ym(tm),pof:Ym(nm),chime:Ym(rm),near:Ym(um),turn:Ym(sm),pickupStreak:Ym($p),turnOk:Ym(om),nearMiss:Ym(um),comboTier:Ym(Mm),newBest:Ym(Nm),popBurst:Ym(Am),roar:Ym(Pm),yetiNear:Ym(Lm),hop:Ym(dm),gear:Ym(fm),bump:Ym(hm),swish:Ym(mm),crash:Ym(gm),setRoll:Ym(Xp),whoosh:Ym(Sm),pass:Ym(pm),arena:Ym(bm),land:Ym(Cm),milestone:Ym(wm),ui:Ym(Dm),star:Ym(Om),win:Ym(km),lose:Ym(jm),suspend:Ym(Kp),resume:Ym(qp)},Xm=[`dot`,`spark`,`smoke`,`star`,`flake`,`petal`,`heart`,`note`,`bubble`,`pixel`,`bolt`,`moon`],Zm=e=>Math.max(0,Xm.indexOf(e)),Qm=null;function $m(){if(Qm)return Qm;let e=document.createElement(`canvas`);e.width=e.height=256;let t=e.getContext(`2d`);t.fillStyle=`#fff`,t.strokeStyle=`#fff`,t.lineCap=`round`,t.lineJoin=`round`;let n=e=>{t.beginPath(),e.forEach(([e,n],r)=>r?t.lineTo(e,n):t.moveTo(e,n)),t.closePath(),t.fill()},r=(e,n)=>{let r=t.createRadialGradient(32,32,e,32,32,30);r.addColorStop(0,`rgba(255,255,255,${n})`),r.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=r,t.fillRect(0,0,64,64),t.fillStyle=`#fff`};return Xm.forEach((e,i)=>{if(t.save(),t.translate(i%4*64,Math.floor(i/4)*64),t.beginPath(),t.rect(0,0,64,64),t.clip(),e===`dot`)r(2,1);else if(e===`smoke`)r(0,.8);else if(e===`spark`)n([[32,2],[38,26],[62,32],[38,38],[32,62],[26,38],[2,32],[26,26]]);else if(e===`star`){let e=[];for(let t=0;t<10;t++){let n=-Math.PI/2+t*Math.PI/5,r=t%2?12:29;e.push([32+Math.cos(n)*r,33+Math.sin(n)*r])}n(e)}else if(e===`flake`){t.lineWidth=5;for(let e=0;e<3;e++){let n=e*Math.PI/3;t.beginPath(),t.moveTo(32-Math.cos(n)*27,32-Math.sin(n)*27),t.lineTo(32+Math.cos(n)*27,32+Math.sin(n)*27),t.stroke()}t.lineWidth=3;for(let e=0;e<6;e++){let n=e*Math.PI/3,r=32+Math.cos(n)*17,i=32+Math.sin(n)*17;t.beginPath(),t.moveTo(r,i),t.lineTo(r+Math.cos(n+.9)*8,i+Math.sin(n+.9)*8),t.moveTo(r,i),t.lineTo(r+Math.cos(n-.9)*8,i+Math.sin(n-.9)*8),t.stroke()}}else e===`petal`?(t.beginPath(),t.moveTo(32,58),t.bezierCurveTo(4,40,6,10,26,6),t.lineTo(32,14),t.lineTo(38,6),t.bezierCurveTo(58,10,60,40,32,58),t.fill()):e===`heart`?(t.beginPath(),t.moveTo(32,56),t.bezierCurveTo(2,34,8,8,32,22),t.bezierCurveTo(56,8,62,34,32,56),t.fill()):e===`note`?(t.beginPath(),t.ellipse(20,47,14,10,-.4,0,7),t.fill(),t.lineWidth=8,t.beginPath(),t.moveTo(31,44),t.lineTo(31,8),t.quadraticCurveTo(44,14,50,30),t.stroke()):e===`bubble`?(t.lineWidth=5,t.beginPath(),t.arc(32,32,22,0,7),t.stroke(),t.globalAlpha=.5,t.beginPath(),t.arc(24,24,5,0,7),t.fill()):e===`pixel`?t.fillRect(14,14,36,36):e===`bolt`?n([[38,2],[14,36],[30,36],[24,62],[50,26],[34,26]]):e===`moon`&&(t.beginPath(),t.arc(32,32,26,0,7),t.fill(),t.globalCompositeOperation=`destination-out`,t.beginPath(),t.arc(42,26,22,0,7),t.fill());t.restore()}),Qm=new it(e),Qm.flipY=!1,Qm}var eh=`attribute float aSize; attribute float aTile; attribute float aRot; attribute vec4 aCol;
uniform float uPx; uniform float uS; varying vec4 vC; varying float vT; varying float vR;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vC = aCol; vT = aTile; vR = aRot;
  gl_PointSize = min(aSize * uS * uPx * projectionMatrix[1][1] / max(0.5, -mv.z), 200.0); }`,th=`uniform sampler2D uTex; varying vec4 vC; varying float vT; varying float vR;
void main() { vec2 p = gl_PointCoord - 0.5; float c = cos(vR), s = sin(vR); p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) + 0.5;
  if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) discard;
  vec4 t = texture2D(uTex, (vec2(mod(vT, 4.0), floor(vT / 4.0)) + p) * 0.25); float a = vC.a * t.a; if (a < 0.02) discard;
  gl_FragColor = vec4(vC.rgb, a);
  #include <colorspace_fragment>
}`,nh=new A,rh=()=>Math.random(),ih=class{constructor(e,t,n){this.sp=e;let r=this.n=e.n||8;this.m=e.m,this.pos=new Float32Array(r*3),this.col=new Float32Array(r*4),this.size=new Float32Array(r),this.tile=new Float32Array(r).fill(Zm(e.s)),this.rot=new Float32Array(r),this.vel=new Float32Array(r*3),this.life=new Float32Array(r),this.max=new Float32Array(r).fill(1),this.ph=new Float32Array(r),this.rv=new Float32Array(r),this.s0=new Float32Array(r),this.cols=(e.cols||[16777215]).map(e=>new A(e));for(let e=0;e<r;e++)this.ph[e]=rh()*6.283;let i=this.geo=new Re,a=(e,t)=>new ut(e,t).setUsage(N);i.setAttribute(`position`,a(this.pos,3)),i.setAttribute(`aCol`,a(this.col,4)),i.setAttribute(`aSize`,a(this.size,1)),i.setAttribute(`aRot`,a(this.rot,1)),i.setAttribute(`aTile`,a(this.tile,1)),this.mat=new be({vertexShader:eh,fragmentShader:th,transparent:!0,depthWrite:!1,blending:e.add?2:1,uniforms:{uTex:{value:$m()},uPx:n.px,uS:n.s}}),this.pts=new f(i,this.mat),this.pts.frustumCulled=!1,this.pts.renderOrder=4,t.add(this.pts),this.acc=0,this.t=0,this.head=0}spawn(e){let t=this.sp,n=this.m,r=this.cols,i=this.pos,a=this.vel,o=e*3,s=rh()*2-1,c=rh()*6.283,l=Math.sqrt(1-s*s),u=l*Math.cos(c),d=s,f=l*Math.sin(c),p=t.R||1.02;this.max[e]=this.life[e]=(t.life||1)*(.7+rh()*.6),this.s0[e]=(t.size||.3)*(.7+rh()*.6),nh.copy(r[rh()*r.length|0]),this.col[e*4]=nh.r,this.col[e*4+1]=nh.g,this.col[e*4+2]=nh.b,this.rot[e]=rh()*6.283,this.rv[e]=t.spin?(rh()-.5)*6:0,this.ph[e]=rh()*6.283;let m=t.sp||1;n===`rise`?(i[o]=u*.95,i[o+1]=d*.5+.5,i[o+2]=f*.95,a[o]=u*m*.3+(rh()-.5)*m*.5,a[o+1]=(t.up===void 0?1.4:t.up)*(.6+rh()*.8),a[o+2]=f*m*.3+(rh()-.5)*m*.5+(t.back||0)):n===`fall`?(i[o]=(rh()-.5)*2.6,i[o+1]=1.5+rh()*.7,i[o+2]=(rh()-.5)*2.6,a[o]=(rh()-.5)*m,a[o+1]=t.up,a[o+2]=(rh()-.5)*m):n===`surf`?(i[o]=u*p,i[o+1]=d*p,i[o+2]=f*p,a[o]=a[o+1]=a[o+2]=0):n===`out`?(i[o]=u*p,i[o+1]=d*p,i[o+2]=f*p,a[o]=u*m,a[o+1]=d*m+(t.up||0),a[o+2]=f*m):n===`sink`&&(this.ph[e]=c,a[o]=p)}update(e,t,n,r){let i=this.sp,a=this.m,o=this.n,s=this.pos,c=this.vel,l=this.col,u=!(i.minSt&&r<i.minSt),d=i.a===void 0?1:i.a;if(a===`halo`){this.size[0]=i.size*(1+.06*Math.sin(t*3)),this.col[0]=this.cols[0].r,this.col[1]=this.cols[0].g,this.col[2]=this.cols[0].b,this.col[3]=u?d*(.8+.2*Math.sin(t*2.2)):0,s[0]=s[1]=s[2]=0,this.flush();return}if(a===`orbit`){let e=u?Math.min(o,Math.ceil(o*n/(i.kMax||1))):0,r=Math.cos(i.tilt||0),a=Math.sin(i.tilt||0),c=i.R||1.5;for(let n=0;n<o;n++){let u=this.ph[n]+t*(i.spd||1)*(1+n%3*.12)+6.283/o*n,f=n*3,p=c*(1+.08*Math.sin(n*2.1+t)),m=Math.cos(u)*p,h=Math.sin(u)*p;s[f]=m,s[f+1]=h*a,s[f+2]=h*r;let g=this.cols[n%this.cols.length];l[n*4]=g.r,l[n*4+1]=g.g,l[n*4+2]=g.b,l[n*4+3]=n<e?d:0,this.size[n]=n<e?(i.size||.3)*(.85+.15*Math.sin(t*4+n)):0,this.rot[n]=i.spin?t*1.5+n:0}this.flush();return}if(u&&i.rate)for(this.acc+=e*i.rate*n;this.acc>=1;){--this.acc;let e=-1;for(let t=0;t<o;t++){let n=(this.head+t)%o;if(this.life[n]<=0){e=n;break}}e<0&&(e=this.head),this.head=(e+1)%o,this.spawn(e)}let f=Math.cos(i.tilt||0),p=Math.sin(i.tilt||0);for(let n=0;n<o;n++){let r=n*3;if(this.life[n]<=0){l[n*4+3]=0,this.size[n]=0;continue}this.life[n]-=e;let o=1-Math.max(0,this.life[n])/this.max[n],u=Math.min(1,(1-o)*2.4)*Math.min(1,o*14+.25);if(a===`sink`){let t=(i.R||2)*(1-o)+.95*o;this.ph[n]+=(i.spd||2)*e*(1.8/t);let a=Math.cos(this.ph[n])*t,c=Math.sin(this.ph[n])*t;s[r]=a,s[r+1]=c*p,s[r+2]=c*f}else s[r]+=c[r]*e,s[r+1]+=c[r+1]*e,s[r+2]+=c[r+2]*e,a===`fall`&&(s[r]+=Math.sin(t*2.2+this.ph[n])*e*.5);this.rot[n]+=this.rv[n]*e;let m=u;a===`surf`&&(m*=.6+.4*Math.sin(t*60+n*7)),l[n*4+3]=m*d,this.size[n]=this.s0[n]*(i.grow?.6+o*1.1:a===`out`?1-o*.7:.55+.45*Math.min(1,o*5))}this.flush()}flush(){let e=this.geo.attributes;e.position.needsUpdate=e.aCol.needsUpdate=e.aSize.needsUpdate=e.aRot.needsUpdate=!0}dispose(e){e.remove(this.pts),this.geo.dispose(),this.mat.dispose()}};function ah(e){let t=new Float32Array(342),n=new Float32Array(342),r=[],i=new A(e.col===void 0?16777215:e.col),a=new A(e.col2===void 0?e.col===void 0?16777215:e.col:e.col2);for(let o=0;o<=56;o++){let s=o/56*6.283,c=Math.cos(s),l=Math.sin(s),u=o/56,d=.12+.88*u**1.4;if(t.set([c*e.r0,0,l*e.r0,c*e.r1,0,l*e.r1],o*6),nh.copy(a).lerp(i,u).multiplyScalar(d),n.set([nh.r,nh.g,nh.b,nh.r,nh.g,nh.b],o*6),o<56){let e=o*2;r.push(e,e+1,e+2,e+1,e+3,e+2)}}let o=new Re;o.setAttribute(`position`,new ut(t,3)),o.setAttribute(`color`,new ut(n,3)),o.setIndex(r);let s=new xt(o,new Ie({vertexColors:!0,transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0,blending:2,opacity:e.op||.7,fog:!1}));return s.frustumCulled=!1,s.renderOrder=3,s.rotation.x=e.face?Math.PI/2:e.tilt||0,s.userData.spec=e,s}var oh=class{constructor(){this.root=new ye,this.root.name=`ballrig`,this.layers=[],this.rings=[],this.hat=null,this.stage=0,this.k=1,this.t=0,this.mk={px:{value:400},s:{value:1}},this.on=!1}set({skin:e,level:t=0,hat:n=null}={}){this.clear();let r=Fn[e];if(r){this.stage=r.myth?kn(t):0;let e=r.st||[1,1,1];this.k=e[this.stage];let n=e[e.length-1];for(let e of r.rig||[]){let t=n>1?{...e,kMax:n}:e;this.layers.push(new ih(t,this.root,this.mk))}for(let e of r.rings||[])if((e.st||0)<=this.stage){let t=ah(e);this.rings.push(t),this.root.add(t)}}n&&(this.hat=er(n),this.hat&&this.root.add(this.hat.group)),this.on=!!(this.layers.length||this.rings.length||this.hat)}clear(){for(let e of this.layers)e.dispose(this.root);for(let e of this.rings)this.root.remove(e),e.geometry.dispose(),e.material.dispose();this.hat&&(this.root.remove(this.hat.group),this.hat.dispose()),this.layers.length=0,this.rings.length=0,this.hat=null,this.on=!1,this.stage=0,this.k=1}update(e,t,n,r,i=!0){if(this.root.visible=i&&this.on,this.on&&i){this.root.scale.setScalar(n),this.mk.s.value=n,this.mk.px.value=r*.5;for(let n of this.layers)n.update(e,t,this.k,this.stage);for(let n of this.rings){let r=n.userData.spec;n.rotation.y+=e*(r.spin||1),n.material.opacity=(r.op||.7)*(.85+.15*Math.sin(t*3+r.r0*4)),r.hue&&n.material.color.setHSL(t*.4%1,.9,.62)}this.hat&&this.hat.update&&this.hat.update(e,t)}}calls(){return this.layers.length+this.rings.length+ +!!this.hat}dispose(){this.clear(),this.root.parent&&this.root.parent.remove(this.root)}},sh=Math.PI*2,ch=(e,t,n)=>e<t?t:e>n?n:e,lh=(e,t,n)=>e+(t-e)*n,uh=(e,t,n)=>{let r=ch((n-e)/(t-e),0,1);return r*r*(3-2*r)},dh=[{id:`day`,name:`Güneşli`,skyTop:6269183,skyMid:11130111,horizon:14479359,fog:14479359,hemiSky:16777215,hemiGround:11453411,hemiIntensity:1.55,sunColor:16773596,sunIntensity:1.9,sunDir:[.25,1,.6],disc:`sun`,discDir:[-.3,.36,-1],discSize:150,discColor:16774344,discGlow:16773296,glow:.22,snowfall:.14,windX:1.5,snowSpeed:2,stars:!1,aurora:!1,clouds:.55,cloudColor:16777215,rock:9413567,snow:16777215,birds:!0,fogScale:1},{id:`sunset`,name:`Gün Batımı`,skyTop:3091834,skyMid:12866959,horizon:16760970,fog:16760970,hemiSky:16051455,hemiGround:9411280,hemiIntensity:1.95,sunColor:16761488,sunIntensity:2.1,sunDir:[.75,.42,.5],disc:`sun`,discDir:[-.1,.1,-1],discSize:330,discColor:16761466,discGlow:16752720,glow:.95,snowfall:.1,windX:1,snowSpeed:1.8,stars:!1,aurora:!1,clouds:.6,cloudColor:16757664,rock:8220579,snow:16771554,birds:!0,fogScale:1},{id:`night`,name:`Gece`,skyTop:330794,skyMid:1321578,horizon:4022952,fog:4022952,hemiSky:11124991,hemiGround:4479119,hemiIntensity:1.6,sunColor:12570879,sunIntensity:1.15,sunDir:[-.3,.85,.5],disc:`moon`,discDir:[.24,.22,-1],discSize:190,discColor:15922943,discGlow:10336511,glow:.2,snowfall:.22,windX:1.2,snowSpeed:1.8,stars:!0,aurora:!0,clouds:.28,cloudColor:11058406,rock:4874130,snow:14411519,birds:!1,ufo:!0,fogScale:1},{id:`blizzard`,name:`Tipi`,skyTop:9345968,skyMid:12174289,horizon:14673388,fog:14673388,hemiSky:15922939,hemiGround:12042962,hemiIntensity:1.7,sunColor:16777215,sunIntensity:.75,sunDir:[.2,1,.4],disc:null,discDir:[0,.3,-1],discSize:0,discColor:16777215,discGlow:16777215,glow:0,snowfall:1,windX:17,snowSpeed:7.5,stars:!1,aurora:!1,clouds:.9,cloudColor:14015718,rock:9213864,snow:15922939,birds:!1,fogScale:.55},{id:`pink`,name:`Pembe Şafak`,skyTop:5992400,skyMid:15901391,horizon:16769254,fog:16769254,hemiSky:15920895,hemiGround:12035298,hemiIntensity:1.85,sunColor:16767160,sunIntensity:1.8,sunDir:[.45,.75,.5],disc:`sun`,discDir:[.14,.1,-1],discSize:250,discColor:16769712,discGlow:16758984,glow:.7,snowfall:.16,windX:1,snowSpeed:1.8,stars:!1,aurora:!1,clouds:.7,cloudColor:16765158,rock:9076144,snow:16773366,birds:!0,fogScale:1},{id:`crystal`,name:`Kristal Gün`,skyTop:2983679,skyMid:7324159,horizon:13628415,fog:13628415,hemiSky:15400959,hemiGround:10473712,hemiIntensity:1.6,sunColor:16777215,sunIntensity:2,sunDir:[-.2,1,.55],disc:`sun`,discDir:[.32,.4,-1],discSize:140,discColor:16777215,discGlow:13626111,glow:.18,snowfall:.3,windX:.6,snowSpeed:1.4,stars:!1,aurora:!1,clouds:.35,cloudColor:15924223,rock:7313609,snow:16777215,birds:!0,fogScale:1}],fh={dawn:`dawn`,canyon:`canyon`,nightcity:`night`,volcano:`volcano`,sakura:`sakura`,neon:`neon`,space:`space`},ph=[`dawn`,`canyon`,`night`,`volcano`,`sakura`,`neon`,`space`],mh=e=>fh[e&&e.id]||null,hh={};for(let e of dh)hh[e.id]=e;var gh=dh[0],_h=[null,{...gh,id:`dawn`,name:`Şafak Köyü`,hemiIntensity:1.95,skyTop:5932768,skyMid:15773888,horizon:16770256,fog:16770256,hemiSky:16052991,hemiGround:11056352,sunColor:16768180,sunDir:[.55,.6,.5],discColor:16769200,discGlow:16758666,glow:.7,cloudColor:16766148,rock:9079480,snow:16317183,pt:[1.04,1,.97]},{...gh,id:`canyon`,name:`Kanyon`,hemiIntensity:1.95,skyTop:4095952,skyMid:11063536,horizon:16770764,fog:16770764,hemiSky:16643824,hemiGround:12101824,sunColor:16770240,sunDir:[.6,.55,.4],discColor:16767392,discGlow:16751184,glow:.6,cloudColor:16771288,rock:11821630,snow:16775924,pt:[1.02,.96,.9]},{...dh[2],id:`nightcity`,name:`Gece Şehri`,skyTop:657968,skyMid:2894456,horizon:5657768,fog:5657768,hemiSky:11846900,hemiGround:4868736,hemiIntensity:1.55,rock:3947120,snow:14739711,pt:[1.04,1,.98]},{...gh,id:`volcano`,name:`Yanardağ Külü`,skyTop:2366004,skyMid:8008776,horizon:12088440,fog:12088440,hemiSky:12898542,hemiGround:6834256,hemiIntensity:1.5,sunColor:16757908,sunIntensity:1.1,sunDir:[.5,.45,.5],discColor:16756848,discGlow:16734768,glow:.8,snowfall:.35,clouds:.8,cloudColor:8018534,rock:4864064,snow:15001844,birds:!1,fogScale:1,pt:[1.04,.96,.92]},{...dh[4],id:`sakura`,name:`Sakura`,skyTop:6984416,skyMid:16300248,horizon:16770800,fog:16770800,hemiSky:16184575,hemiGround:11186400,hemiIntensity:1.85,rock:10126516,snow:16513279,pt:[1.04,.97,1]},{...gh,id:`neon`,name:`Neon`,skyTop:1313348,skyMid:6957728,horizon:3826360,fog:3826360,hemiSky:12897535,hemiGround:3816070,hemiIntensity:1.5,sunColor:13162751,sunIntensity:1.2,sunDir:[-.4,.8,.5],disc:`moon`,discColor:16751339,discGlow:3205375,glow:.6,stars:!0,aurora:!0,snowfall:.2,birds:!1,clouds:.3,cloudColor:12098303,rock:4534412,snow:15002879,pt:[1.02,.98,1.04]},{...dh[2],id:`space`,name:`Uzay`,skyTop:131852,skyMid:1055304,horizon:3428492,fog:3428492,hemiSky:12241140,hemiGround:3293292,hemiIntensity:1.55,sunColor:14213887,disc:`moon`,discSize:260,rock:4873362,snow:15002879,snowfall:.12,clouds:.1,ufo:!1,pt:[1.06,1,.96]}],vh={...dh[2],id:`kabus`,name:`Kabus`,skyTop:787208,skyMid:3803156,horizon:7217200,fog:7217200,hemiSky:11187428,hemiGround:6300716,hemiIntensity:1.45,sunColor:16730680,sunIntensity:1.5,sunDir:[.85,.3,-.45],discColor:16738896,discGlow:16722464,glow:.5,snowfall:.45,flake:16751176,aurora:!1,stars:!0,ufo:!1,birds:!1,clouds:.4,cloudColor:4856356,rock:3808296,snow:14673142,pt:[1.02,.94,.96]};for(let e of _h)e&&(hh[e.id]=e);var yh=[`day`,`crystal`,`sunset`,`day`,`night`,`blizzard`,`pink`,`sunset`,`night`,`crystal`,`pink`,`blizzard`,`sunset`,`day`,`night`];function bh(e){let t=new Date(e.getFullYear(),0,0);return Math.floor((e-t)/864e5)}function xh(e,t,n=new Date){if(t)return dh[bh(n)%dh.length];let r=Math.max(1,e|0),i=Math.min(_h.length-1,Math.floor((r-1)/5));return _h[i]?_h[i]:hh[yh[(r-1)%yh.length]]}function Sh(e,t,n){let r=Math.imul(e,374761393)+Math.imul(t,668265263)+Math.imul(n,1442695041);return r=Math.imul(r^r>>>13,1274126177),r^=r>>>16,(r>>>0)/4294967296}function Ch(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=Sh(r,i,n),u=Sh(r+1,i,n),d=Sh(r,i+1,n),f=Sh(r+1,i+1,n);return l+(u-l)*s+(d-l)*c+(l-u-d+f)*s*c}var wh=(e,t)=>Ch(e,.5,t)*.55+Ch(e*2.07,1.5,t+7)*.3+Ch(e*4.3,2.5,t+13)*.15,Th=e=>1-Math.abs(2*e-1),Eh=new pt,Dh=new xe,Oh=new j,kh=new j,Ah=new re,jh=new A,Mh=new A,Nh=new A,Ph=new j(0,1,0),Fh=class{constructor(e=4096){this.cap=e,this.pos=new Float32Array(e*3),this.col=new Float32Array(e*3),this.n=0}grow(e){if(this.n+e<=this.cap)return;let t=this.cap;for(;t<this.n+e;)t*=2;let n=new Float32Array(t*3),r=new Float32Array(t*3);n.set(this.pos.subarray(0,this.n*3)),r.set(this.col.subarray(0,this.n*3)),this.pos=n,this.col=r,this.cap=t}vert(e,t,n,r){let i=this.n*3;this.pos[i]=e,this.pos[i+1]=t,this.pos[i+2]=n,this.col[i]=r.r,this.col[i+1]=r.g,this.col[i+2]=r.b,this.n++}tri(e,t,n,r,i,a,o,s,c,l,u=l,d=l){this.grow(3),this.vert(e,t,n,l),this.vert(r,i,a,u),this.vert(o,s,c,d)}triOut(e,t,n,r,i,a,o,s,c,l,u,d,f,p=f,m=f){let h=(i-t)*(c-n)-(a-n)*(s-t),g=(a-n)*(o-e)-(r-e)*(c-n),_=(r-e)*(s-t)-(i-t)*(o-e),v=(e+r+o)/3-l,y=(t+i+s)/3-u,b=(n+a+c)/3-d;h*v+g*y+_*b>=0?this.tri(e,t,n,r,i,a,o,s,c,f,p,m):this.tri(e,t,n,o,s,c,r,i,a,f,m,p)}quad(e,t,n,r,i){this.tri(e[0],e[1],e[2],t[0],t[1],t[2],n[0],n[1],n[2],i),this.tri(e[0],e[1],e[2],n[0],n[1],n[2],r[0],r[1],r[2],i)}boxFrame(e,t,n,r,i,a,o,s,c,l,u,d,f){this.grow(36);let p=(f,p,m)=>[e+f*r+p*o+m*l,t+f*i+p*s+m*u,n+f*a+p*c+m*d];this.quad(p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1),f),this.quad(p(-1,-1,-1),p(-1,1,-1),p(1,1,-1),p(1,-1,-1),f),this.quad(p(1,-1,-1),p(1,1,-1),p(1,1,1),p(1,-1,1),f),this.quad(p(-1,-1,-1),p(-1,-1,1),p(-1,1,1),p(-1,1,-1),f),this.quad(p(-1,1,-1),p(-1,1,1),p(1,1,1),p(1,1,-1),f),this.quad(p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1),f)}box(e,t,n,r,i,a,o,s){let c=Math.cos(o),l=Math.sin(o);this.boxFrame(e,t,n,c*r,0,-l*r,0,i,0,l*a,0,c*a,s)}beam(e,t,n,r,i,a,o,s){let c=r-e,l=i-t,u=a-n,d=Math.hypot(c,l,u)||1e-6;c/=d,l/=d,u/=d;let f=0,p=1;Math.abs(l)>.95&&(f=1,p=0);let m=p*u-0*l,h=0*c-f*u,g=f*l-p*c,_=Math.hypot(m,h,g)||1e-6;m/=_,h/=_,g/=_;let v=l*g-u*h,y=u*m-c*g,b=c*h-l*m,x=o/2;this.boxFrame((e+r)/2,(t+i)/2,(n+a)/2,m*x,h*x,g*x,v*x,y*x,b*x,c*d/2,l*d/2,u*d/2,s)}cone(e,t,n,r,i,a,o,s,c){this.grow(a*3);let l=e,u=t+i*.3,d=n;for(let f=0;f<a;f++){let p=o+f/a*sh,m=o+(f+1)/a*sh;this.triOut(e,t+i,n,e+r*Math.cos(p),t,n+r*Math.sin(p),e+r*Math.cos(m),t,n+r*Math.sin(m),l,u,d,c,s,s)}}blob(e,t,n,r,i,a,o,s=1){let c=Lh(s);this.grow(c.length/3);for(let s=0;s<c.length;s+=9)this.triOut(e+c[s]*r,t+c[s+1]*i,n+c[s+2]*a,e+c[s+3]*r,t+c[s+4]*i,n+c[s+5]*a,e+c[s+6]*r,t+c[s+7]*i,n+c[s+8]*a,e,t,n,o)}geo(e,t,n){let r=e.attributes.position.array,i=e.attributes.color?e.attributes.color.array:null,a=e.attributes.position.count;this.grow(a);let o=t.elements,s=this.n*3,c=n?n[0]:1,l=n?n[1]:1,u=n?n[2]:1;for(let e=0;e<a;e++){let t=r[e*3],n=r[e*3+1],a=r[e*3+2];this.pos[s+e*3]=o[0]*t+o[4]*n+o[8]*a+o[12],this.pos[s+e*3+1]=o[1]*t+o[5]*n+o[9]*a+o[13],this.pos[s+e*3+2]=o[2]*t+o[6]*n+o[10]*a+o[14],this.col[s+e*3]=(i?i[e*3]:.8)*c,this.col[s+e*3+1]=(i?i[e*3+1]:.8)*l,this.col[s+e*3+2]=(i?i[e*3+2]:.8)*u}this.n+=a}build(e=!0){let t=new Re;return t.setAttribute(`position`,new ut(this.pos.slice(0,this.n*3),3)),t.setAttribute(`color`,new ut(this.col.slice(0,this.n*3),3)),e&&t.computeVertexNormals(),t}},Ih=[];function Lh(e){if(!Ih[e]){let t=new O(1,e);Ih[e]=t.attributes.position.array.slice(),t.dispose()}return Ih[e]}var Rh=new pt;new pt,new pt,new pt;var zh={day:{h:1,jag:.35,forest:1},crystal:{h:.85,jag:.15,shelf:26},sunset:{h:.8,jag:.3,open:1},night:{h:1.15,jag:.6,forest:1},blizzard:{h:.6,jag:.15},pink:{h:.7,jag:.2,open:1},dawn:{h:.65,jag:.12,forest:1},canyon:{h:.95,jag:.1,strata:22},nightcity:{h:.75,jag:.35,open:1},volcano:{h:1.25,jag:.8},sakura:{h:.5,jag:.1,forest:1},neon:{h:.95,jag:.15,shelf:34},space:{h:.25,jag:.6},kabus:{h:1.1,jag:.9}};function Bh(e,t){let n=0,r=e.length;for(;n<r;){let i=n+r>>1;e[i]<t?n=i+1:r=i}return n}var Vh=(e,t)=>{let n=e/t,r=Math.floor(n);return(r+uh(.55,1,n-r))*t},Hh={},Uh={};function Wh(e,t){let n=Hh[e];return n||(n=Hh[e]=t(),n.userData.keep=!0),n}var Gh=()=>Wh(`lambert`,()=>new h({vertexColors:!0,flatShading:!0})),Kh=e=>Uh[e]||(Uh[e]=Object.assign(Zh(e),{userData:{keep:!0}})),qh={value:0},Jh=[`pine_tall`,`pine_classic`,`birch_single`,`cliff_wall_a`,`cliff_wall_b`,`rock_large`,`snow_bank`],Yh=[`cliff_wall_a`,`cliff_wall_b`,`rock_large`,`snow_bank`],Xh={canyon:[`balloon_coral`,`windmill`,`galata_tower`],nightcity:[`galata_tower`,`observatory`,`balloon_teal`],volcano:[`volcano_crater`,`yeti_statue`,`windmill`],sakura:[`balloon_coral`,`galata_tower`,`windmill`],neon:[`observatory`,`ice_palace`,`balloon_teal`],space:[`observatory`,`ice_palace`,`yeti_statue`],kabus:[`yeti_statue`,`volcano_crater`,`ice_palace`]};function Zh(e){let t=e===`flake`?32:128,n=new Uint8Array(t*t*4),r=[[-.09,.07,.07],[.1,-.08,.09],[-.06,-.13,.05],[.12,.1,.04],[0,.02,.05]];for(let i=0;i<t;i++)for(let a=0;a<t;a++){let o=(a+.5)/t*2-1,s=(i+.5)/t*2-1,c=Math.hypot(o,s),l=255,u=255,d=255,f=0;if(e===`flake`)f=1-uh(.25,1,c);else if(e===`sun`){let e=1-uh(.16,.21,c);f=ch(e+(Math.exp(-c*c*7)*.55+Math.exp(-c*c*38)*.4),0,1)*(1-uh(.8,1,c)),u=252,d=235+20*(1-e)}else{let e=1-uh(.26,.285,c);f=ch(e+Math.exp(-(c-.27)*9)*.35*(1-e)*(c>.27)*(1-uh(.7,1,c)),0,1);let t=1;for(let e of r){let n=Math.hypot(o-e[0],s-e[1]);t-=.16*(1-uh(e[2]*.7,e[2],n))}l=238*t,u=242*t,d=255*t,e<.5&&(l=200,u=215,d=255)}let p=(i*t+a)*4;n[p]=l,n[p+1]=u,n[p+2]=d,n[p+3]=Math.round(ch(f,0,1)*255)}let i=new y(n,t,t,De);return i.colorSpace=d,i.magFilter=ct,i.minFilter=ct,i.generateMipmaps=!1,i.needsUpdate=!0,i}var Qh=class{constructor(e,{world:t,lib:n,theme:r,seed:i,kabus:a=!1}={}){a&&(r=vh),this.scene=e,this.world=t,this.lib=n||{},this.theme=!a&&t&&t.lvl&&t.lvl.sig&&hh[t.lvl.sig.sky]||r||dh[0],this.group=new ye,this.group.name=`scenery`,e.add(this.group),this.t=0,this.disposed=!1,this.ballState={x:0,d:0,y:0,r:1};let o=t;if(this.endless=!!(o&&(o.endless||o.lvl)),this.seed=(i??Math.imul(o?.seed||1,2654435761))>>>0,this.sd=this.seed%9973,this.rng=Nt(this.seed),this.applyAtmosphere(),this.rp=zh[this.theme.id]||zh.day,this.openSide=this.rp.open?this.seed&1:-1,o){let e=this.theme,t=new A(e.snow||16777215),n=e.pt||[1,1,1],r=Math.max(t.r,t.g,t.b)||1;o.townLook={night:/^(night|nightcity|neon|space|sunset|volcano|kabus)$/.test(e.id),tint:[t.r/r*n[0],t.g/r*n[1],t.b/r*n[2]]}}this.buildLights(),this.buildSky(),this.buildSnow(),this.buildClouds(),this.initEndlessRidges(),this.buildBirds(),o&&o.lvl&&this.planBank(o.lvl.length)&&this.planSetPieces(),this.computeInfo()}applyAtmosphere(){let e=this.theme,t=this.scene;t.fog&&t.fog.color.set(e.fog),t.background&&t.background.isColor?t.background.set(e.fog):t.background=new A(e.fog)}buildLights(){let e=this.theme;this.hemi=new w(e.hemiSky,e.hemiGround,e.hemiIntensity),this.sun=new o(e.sunColor,e.sunIntensity),this.sun.position.set(e.sunDir[0],e.sunDir[1],e.sunDir[2]).normalize().multiplyScalar(100),this.group.add(this.hemi,this.sun)}buildBackdrop(){let e=[-90,-55,-34,-22,-15,-8,0,5,10,15,20,28,38,50,90],t=Math.PI/180,n=[],r=[],i=[];for(let i=0;i<e.length;i++){let a=e[i]*t,o=Math.cos(a),s=ch(.46+e[i]/56,0,1);for(let e=0;e<=36;e++){let t=e/36*sh;n.push(Math.sin(t)*o*990,Math.sin(a)*990,Math.cos(t)*o*990),r.push(e*3/36,s)}}for(let t=0;t<e.length-1;t++)for(let e=0;e<36;e++){let n=t*37+e,r=n+36+1;i.push(n,n+1,r,n+1,r+1,r)}let a=new Re;a.setAttribute(`position`,new fe(n,3)),a.setAttribute(`uv`,new fe(r,2)),a.setIndex(i),this._bdU=qh,qh.value=0;let o=Wh(`backdrop`,()=>new Ie({side:1,fog:!1,depthWrite:!1,depthTest:!1}));o.map=null,o.onBeforeCompile=e=>{e.uniforms.uBd=this._bdU,e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uBd;`).replace(`void main() {`,`void main() {
  if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > uBd) discard;`)},o.customProgramCacheKey=()=>`scn-bd`,o.needsUpdate=!0,this.bd=new xt(a,o),this.bd.renderOrder=-999,this.bd.frustumCulled=!1,this.bd.visible=!1,this.sky.add(this.bd),this._bdTex={},this._bdWant=null,this._bdCur=null,this._bdK=0}setBackdrop(e){if(e=e||null,e!==this._bdWant&&(this._bdWant=e,e&&!this._bdTex[e])){let t=this._bdTex[e]={tex:null};try{new tt().load(`./sky/${e}.jpg`,e=>{if(this.disposed){e.dispose();return}e.colorSpace=d,e.wrapS=ie,e.wrapT=He,e.anisotropy=1,t.tex=e},void 0,()=>{t.failed=!0})}catch{t.failed=!0}}}updateBackdrop(e){let t=this._bdWant,n=t?this._bdTex[t]:null;this._bdCur!==t&&(this._bdK<=0||!this._bdCur)&&(t?n&&n.tex&&(this._bdCur=t,this.bd.material.map=n.tex,this.bd.material.needsUpdate=!0):this._bdCur=null),this._bdK=ch(this._bdK+(this._bdCur&&this._bdCur===t?e:-e)*2.2,0,1),this._bdU.value=this._bdK,this.bd.visible=this._bdK>.004&&!!this._bdCur}buildSky(){let e=this.theme,t=1e3;this.sky=new ye,this.sky.name=`sky`,this.group.add(this.sky);let n=new A(e.skyTop),r=new A(e.skyMid),i=new A(e.horizon),o=new A(e.discGlow),s=new j(e.discDir[0],e.discDir[1],e.discDir[2]).normalize(),c=new Fh(4096),l=[],u=[];for(let a=0;a<=18;a++){let c=a/18*Math.PI;for(let a=0;a<=36;a++){let d=a/36*sh,f=Math.sin(c)*Math.cos(d),p=Math.cos(c),m=Math.sin(c)*Math.sin(d),h=new A;p>.3?h.copy(r).lerp(n,ch((p-.3)/.65,0,1)):h.copy(i).lerp(r,uh(0,.3,p));let g=Math.max(0,f*s.x+p*s.y+m*s.z),_=e.glow*(g**5*.35+g**36*.5);h.r=Math.min(1,h.r+o.r*_),h.g=Math.min(1,h.g+o.g*_),h.b=Math.min(1,h.b+o.b*_),l.push(h),u.push(f*t,p*t,m*t)}}for(let e=0;e<18;e++)for(let t=0;t<36;t++){let n=e*37+t,r=n+1,i=n+36+1,a=i+1,o=e=>[u[e*3],u[e*3+1],u[e*3+2]],s=o(n),d=o(r),f=o(i),p=o(a);e>0&&c.triOut(s[0],s[1],s[2],d[0],d[1],d[2],f[0],f[1],f[2],0,0,0,l[n],l[r],l[i]),e<17&&c.triOut(d[0],d[1],d[2],p[0],p[1],p[2],f[0],f[1],f[2],0,0,0,l[r],l[a],l[i])}this.buildSkyline(c,i,s);let d=c.build(!1),p=Wh(`dome`,()=>new Ie({vertexColors:!0,side:1,fog:!1,depthWrite:!1,depthTest:!1})),m=new xt(d,p);if(m.frustumCulled=!1,m.renderOrder=-1e3,this.sky.add(m),this.buildBackdrop(),e.disc){let t=Kh(e.disc),n=Wh(`disc-`+e.disc,()=>new a({map:t,transparent:!0,depthWrite:!1,fog:!1,blending:e.disc===`sun`?2:1}));n.color.set(e.discColor);let r=new de(n);r.position.copy(s).multiplyScalar(900),r.scale.setScalar(e.discSize*1.8),r.renderOrder=-900,r.frustumCulled=!1,this.sky.add(r)}if(e.stars){let e=new Float32Array(1560),t=new Float32Array(1560);this.starBase=new Float32Array(1560),this.starPh=new Float32Array(520);let n=Nt(this.seed^333175);for(let r=0;r<520;r++){let i,a,o,s;if(r%5<3){let e=n.range(.05,.42),t=n.next()*sh;i=Math.cos(e)*Math.sin(t),a=Math.sin(e),o=-Math.cos(e)*Math.cos(t),s=1}else do i=n.next()*2-1,a=n.next()*2-1,o=n.next()*2-1,s=Math.hypot(i,a,o);while(s>1||s<.2||a/s<.06);e[r*3]=i/s*960,e[r*3+1]=a/s*960,e[r*3+2]=o/s*960;let c=.5+.5*n.next()**2,l=n.next();this.starBase[r*3]=c*(.82+.18*l),this.starBase[r*3+1]=c*(.88+.08*l),this.starBase[r*3+2]=c,t[r*3]=this.starBase[r*3],t[r*3+1]=this.starBase[r*3+1],t[r*3+2]=this.starBase[r*3+2],this.starPh[r]=n.next()*sh}let r=new Re;r.setAttribute(`position`,new ut(e,3)),this.starColor=new ut(t,3),r.setAttribute(`color`,this.starColor);let i=Wh(`stars`,()=>new we({size:2.8,sizeAttenuation:!1,vertexColors:!0,map:Kh(`flake`),transparent:!0,depthWrite:!1,fog:!1,blending:2}));this.stars=new f(r,i),this.stars.frustumCulled=!1,this.stars.renderOrder=-800,this.sky.add(this.stars),this.starCursor=0}if(e.aurora){this.auroraDefs=[{R:720,az:-.4,span:1.2,y0:60,h:200,ph:0},{R:830,az:.42,span:1,y0:85,h:170,ph:2.3}];let e=this.auroraDefs.length*44*3,t=new Float32Array(e*3),n=new Float32Array(e*4),r=[];for(let e=0;e<this.auroraDefs.length;e++)for(let t=0;t<43;t++)for(let n=0;n<2;n++){let i=(e*44+t)*3+n,a=(e*44+t+1)*3+n;r.push(i,a,a+1,i,a+1,i+1)}let i=new Re;this.auroraPos=new ut(t,3),this.auroraCol=new ut(n,4),i.setAttribute(`position`,this.auroraPos),i.setAttribute(`color`,this.auroraCol),i.setIndex(r);let a=Wh(`aurora`,()=>new Ie({vertexColors:!0,transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0,fog:!1,blending:2}));this.aurora=new xt(i,a),this.aurora.frustumCulled=!1,this.aurora.renderOrder=-850,this.aurora.userData.cols=44,this.aurora.userData.rows=3,this.sky.add(this.aurora),this.updateAurora(0)}}buildSkyline(e,t,n){let r=this.theme,i=new A(r.rock),a=new A(r.snow),o=this.sd,s=.55+.45*this.rp.h,c=[985,930,865,795,715,625],l=[-110,-135,-170,-210,-255,-320],u=[205,175,150,125,95,50],d=c.map((e,t)=>{let n=[];for(let r=0;r<=84;r++){let i=r%84,a=(i+(t&1)*.5+(Sh(i,t,o)-.5)*.5)/84*sh,c=Th(Ch(i*.21+t*.7,t*.55,o)),d=Ch(i*.1,t*.35+9,o+5);n.push(new j(e*Math.sin(a),l[t]+u[t]*s*(.25+1*c*(.35+.9*d)+.22*(Sh(i,t+40,o)-.5)),-e*Math.cos(a)))}return n}),f=new j,p=new j,m=new j,h=[jh,Mh,Nh],g=new A,_=(r,o,c,d)=>{m.crossVectors(f.subVectors(o,r),p.subVectors(c,r)).normalize(),m.y<0&&m.negate();let _=.6+.62*Math.max(0,m.dot(n)),v=(r.y+o.y+c.y)/3,y=m.y>.5||v>l[d]+u[d]*.62*s;g.copy(y?a:i).multiplyScalar(y?Math.min(1,_*1.05):_),y&&_<.75&&g.lerp(i,.3),[r,o,c].forEach((e,n)=>h[n].copy(g).lerp(t,lh(1,.46-.05*d,uh(l[d]-5,l[d]+u[d]*.45,e.y)))),e.triOut(r.x,r.y,r.z,o.x,o.y,o.z,c.x,c.y,c.z,0,0,0,h[0],h[1],h[2])};for(let e=0;e<c.length-1;e++)for(let t=0;t<84;t++){let n=d[e][t],r=d[e][t+1],i=d[e+1][t],a=d[e+1][t+1];e&1?(_(n,r,i,e),_(r,a,i,e)):(_(n,r,a,e),_(n,a,i,e))}}updateAurora(e){let t=this.aurora.userData,n=t.cols,r=t.rows,i=this.auroraPos.array,a=this.auroraCol.array,o=0;for(let t=0;t<this.auroraDefs.length;t++){let s=this.auroraDefs[t];for(let t=0;t<n;t++){let c=t/(n-1),l=Math.sin(e*.45+c*6+s.ph)*.5+Math.sin(e*.8+c*13+s.ph*2)*.25,u=s.R+l*70,d=s.az+(c-.5)*s.span+Math.sin(e*.2+s.ph)*.05,f=u*Math.sin(d),p=-u*Math.cos(d),m=s.y0+18*Math.sin(e*.55+c*4+s.ph),h=s.h*(.72+.28*Math.sin(e*.38+c*7+s.ph)),g=.55+.45*Math.sin(e*.7+c*9+s.ph*1.7),_=Math.min(1,c*6,(1-c)*6);for(let e=0;e<r;e++){let t=e/(r-1),n=o*3,s=o*4;i[n]=f+l*30*t,i[n+1]=m+h*t,i[n+2]=p,a[s]=lh(.15,.55,t),a[s+1]=lh(1,.45,t*t),a[s+2]=lh(.45,1,t),a[s+3]=(e===0?.5:e===1?.3:0)*g*_,o++}}}this.auroraPos.needsUpdate=!0,this.auroraCol.needsUpdate=!0}buildSnow(){let e=this.theme;if(e.snowfall<=.01)return;this.snowN=Math.floor(lh(240,800,ch(e.snowfall,0,1)));let t=Nt(this.seed^368881),n=new Float32Array(2400);this.snowPh=new Float32Array(800),this.snowSp=new Float32Array(800);for(let e=0;e<800;e++)n[e*3]=t.range(-36,36),n[e*3+1]=t.range(-24,24),n[e*3+2]=t.range(-105,15),this.snowPh[e]=t.next()*sh,this.snowSp[e]=.7+.6*t.next();let r=new Re;this.snowPos=new ut(n,3),this.snowPos.setUsage(N),r.setAttribute(`position`,this.snowPos),r.setDrawRange(0,this.snowN);let i=Wh(`snow`,()=>new we({size:.6,sizeAttenuation:!0,map:Zh(`flake`),transparent:!0,depthWrite:!1,fog:!1}));i.color.set(this.theme.flake||(e.id===`night`?14477567:16777215)),i.opacity=.55+.4*e.snowfall,this.snow=new f(r,i),this.snow.frustumCulled=!1,this.snow.renderOrder=10,this.group.add(this.snow),this.snowK=1,this.snowInit=!1,this.lcx=0,this.lcy=0,this.lcz=0}updateSnow(e,t,n){let r=this.theme,i=t.position;this.snowInit||(this.lcx=i.x,this.lcy=i.y,this.lcz=i.z,this.snowInit=!0);let a=i.x-this.lcx,o=i.y-this.lcy,s=i.z-this.lcz;this.lcx=i.x,this.lcy=i.y,this.lcz=i.z,this.snow.position.copy(i),this.snowK+=(ch(1+n.r*.17,1,3.4)-this.snowK)*Math.min(1,e*2);let c=this.snowK;this.snow.material.size=.6*c;let l=36*c,u=24*c,d=60*c,f=45*c,p=this.snowPos.array,m=this.snowPh,h=this.snowSp,g=r.snowSpeed*c,_=r.windX*c,v=this.t,y=this.snowN,b=2*l,x=2*u,S=2*d;for(let t=0;t<y;t++){let n=t*3,r=m[t],i=p[n]-a+(_+Math.sin(v*.9+r)*.9*c)*e,y=p[n+1]-o-g*h[t]*e,C=p[n+2]-s+Math.cos(v*.7+r)*.6*c*e+f;(i<-l||i>l)&&(i=((i+l)%b+b)%b-l),(y<-u||y>u)&&(y=((y+u)%x+x)%x-u),(C<-d||C>d)&&(C=((C+d)%S+S)%S-d),p[n]=i,p[n+1]=y,p[n+2]=C-f}this.snowPos.needsUpdate=!0}buildClouds(){let e=this.theme;if(e.clouds<.05)return;let t=new Fh(512),n=new O(1,0),r=n.attributes.position.array,i=[[0,0,0,1],[.95,-.12,.1,.75],[-.95,-.1,-.1,.72],[1.7,-.28,0,.5],[-1.65,-.3,.1,.48],[.35,.5,0,.7],[-.45,.32,.25,.55]],a=new A(1,1,1),o=new A(.9,.93,1),s=new A(.74,.8,.93);for(let[e,n,c,l]of i)for(let i=0;i<r.length;i+=9){let u=[r[i]*l+e,r[i+1]*l*.62+n,r[i+2]*l*.85+c],d=[r[i+3]*l+e,r[i+4]*l*.62+n,r[i+5]*l*.85+c],f=[r[i+6]*l+e,r[i+7]*l*.62+n,r[i+8]*l*.85+c],p=(u[1]+d[1]+f[1])/3-n,m=p>.22*l?a:p>-.2*l?o:s;t.triOut(u[0],u[1],u[2],d[0],d[1],d[2],f[0],f[1],f[2],e,n,c,m)}n.dispose();let c=t.build(!1),l=Wh(`cloud`,()=>new Ie({vertexColors:!0,fog:!1})),u=Math.round(6+18*e.clouds);this.cloudN=u,this.clouds=new Oe(c,l,u),this.clouds.instanceMatrix.setUsage(N),this.clouds.frustumCulled=!1;let d=new A(e.cloudColor);this.cloudD=new Float32Array(u),this.cloudX=new Float32Array(u),this.cloudH=new Float32Array(u),this.cloudS=new Float32Array(u),this.cloudYaw=new Float32Array(u),this.cloudV=new Float32Array(u);let f=Nt(this.seed^49421);for(let e=0;e<u;e++)this.respawnCloud(e,f,0,!0),this.clouds.setColorAt(e,d);this.cloudRng=f,this.group.add(this.clouds)}respawnCloud(e,t,n,r){let i=t.range(-520,520);this.cloudX[e]=i,this.cloudD[e]=n+(r?t.range(160,1100):t.range(800,1250)),this.cloudH[e]=Math.abs(i)<190?t.range(200,310):t.range(90,270),this.cloudS[e]=t.range(15,36),this.cloudYaw[e]=t.range(0,sh),this.cloudV[e]=t.range(1.5,4.5)}updateClouds(e,t){let n=this.world,r=this.cloudN;for(let i=0;i<r;i++){this.cloudX[i]+=this.cloudV[i]*e,this.cloudX[i]>560&&(this.cloudX[i]=-560),this.cloudD[i]<t.d-90&&this.respawnCloud(i,this.cloudRng,t.d,!1);let r=this.cloudD[i],a=this.cloudS[i];Oh.set(this.cloudX[i],n.baseY(r)+this.cloudH[i],-r),Dh.setFromAxisAngle(Ph,this.cloudYaw[i]),kh.set(a*1.3,a,a*1),Eh.compose(Oh,Dh,kh),this.clouds.setMatrixAt(i,Eh)}this.clouds.instanceMatrix.needsUpdate=!0}ridgeH(e,t,n=!1){let r=this.world,i=this.sd,a=this.endless?1/0:r.dEnd,o=this.endless?-64:-70,s=t<o?o:t>a?a:t,c=t<o?o-t:t>a?t-a:0,l=Math.max(100,r.ridgeX?r.ridgeX(s):r.halfWidth(s)),u=Math.abs(e)-(l-100),d;if(u<=100)d=r.groundY(e,s);else{let t=e<0?0:1,n=r.baseY(s),a=r.groundY(t?l:-l,s)-n,o=this.rp,c=a+(55+120*wh(s*.0052+t*31.7,i+t*5))*o.h*(.65+.7*Ch(s*.0013,t*3.7,i+77)),f=200+70*wh(s*.0041+9.3+t*17.1,i+3),p;if(u<=f){let e=(u-100)/(f-100);p=a+(c-a)*e*(1.7-.7*e)}else{let e=ch((u-f)/(440-f),0,1);p=c*(1-.74*e*e*(3-2*e))}let m=uh(100,175,u);if(p+=m*o.jag*(62*Th(Ch(u*.03+t*50,s*.022,i+9))+20*Th(Ch(u*.065+3,s*.05,i+21))-41),t===this.openSide)p=lh(a,14,uh(100,200,u))+Math.max(0,p-30)*uh(240,380,u);else{(o.strata||o.shelf)&&(p=lh(p,Vh(p,o.strata||o.shelf),m));let e=a*.85+(u-100)*.15;p<e&&(p=e)}d=n+p}if(c>0){let n=t<0?0:1,r=uh(110,330,c)*(1-.65*uh(330,480,c)),a=Ch(e*.011+n*7.1,c*.011,i+31),o=1-.35*uh(250,430,u),s=(Th(Ch(e*.026+5,c*.026+n*11,i+41))-.5)*90*this.rp.jag;d+=Math.max(0,r*((105+160*a)*o*(.35+.65*this.rp.h)+s))}return u<=(this.endless?100.01:80.01)&&(n&&t>o+.01&&t<a-.01?d-=3:d-=u<99?.04*l:.5*(1-uh(0,32,c))),d}surfaceY(e,t){let n=this.world;return Math.abs(e)<=100&&t>=(this.endless?-64:-70)&&t<=(this.endless?1/0:n.dEnd)?n.groundY(e,t):this.ridgeH(e,t,!1)}initEndlessRidges(){this.ridgeMat=Gh(),this.ridgeChunks=new Map,this.ridgeCol=this.makeRidgeCol(),this.ridgeTransN=0,this.ridgeNear=[-80,-60,-40,-20,0,20,40,60,80],this.ridgeOuterR=[96,100,112,126,142,160,182,206,236,276,322,374,430],this.ridgeOuterL=this.ridgeOuterR.map(e=>-e).reverse(),this.updateEndlessRidges({d:0},!0);let e=new Fh(16384),t=[];for(let e=16;e<=480;e+=16)t.push(e);let n=[...t.map(e=>-64-e).reverse(),-64];this.ridgeGrid(e,this.ridgeNear,[...n,-58],!0),this.ridgeGrid(e,this.ridgeOuterL,n,!1),this.ridgeGrid(e,this.ridgeOuterR,n,!1),this.summit=new xt(e.build(!0),this.ridgeMat),this.summit.frustumCulled=!1,this.group.add(this.summit)}makeRidgeCol(){let e=this.theme,t=new A(e.rock),n=new A(e.snow);return{rock:t,rockDark:t.clone().multiplyScalar(.7),rockLight:t.clone().lerp(new A(16777215),.22),strata:[t.clone().multiplyScalar(.72),t.clone(),t.clone().lerp(new A(16767392),.55)],ice:[new A(7317728),new A(10474740)].map(t=>/^(night|neon)/.test(e.id)?t.multiplyScalar(.6):t),wood:new A(2059862).lerp(new A(e.horizon),.3),woodTip:n.clone().lerp(new A(e.horizon),.25),snow:n,snowShade:n.clone().lerp(new A(e.horizon),.28),hor:new A(e.horizon),tmp:new A}}ridgeFaceColor(e,t,n,r,i){let a=this.world,o=this.ridgeCol,s=Math.abs(t),c=n-a.baseY(Math.max(-64,r)),l=1.3*(1-uh(80,160,s)),u=(e-.45)*2.4+(c-150)/130+l+(i-.5)*.6,d=o.tmp,f=this.rp;return f.strata&&e<.93?d.copy(o.strata[(Math.floor(c/f.strata*2)%3+3)%3]).multiplyScalar(.9+i*.2):f.shelf&&e<.62?d.copy(o.ice[i<.5?0:1]):u>0?d.copy(o.snow).lerp(o.snowShade,i*.5):d.copy(o.rockDark).lerp(o.rockLight,ch(.2+e*.7+i*.4,0,1)),d.lerp(o.hor,Math.max(uh(180,440,s)*.4,this.endless?0:uh(0,60,r-a.dEnd)*.45)),d}ridgeGrid(e,t,n,r){let i=t.length,a=n.length,o=new Float32Array(i*a);for(let e=0;e<a;e++)for(let a=0;a<i;a++)o[e*i+a]=this.ridgeH(t[a],n[e],r);let s=this.sd,c=new A,l=(t,n,r,i,a,o,l,u,d)=>{let f=-r,p=-o,m=-d,h=(a-n)*(m-f)-(p-f)*(u-n),g=(p-f)*(l-t)-(i-t)*(m-f),_=(i-t)*(u-n)-(a-n)*(l-t),v=Math.hypot(h,g,_)||1,y=Sh(Math.round((t+i+l)*3),Math.round((r+o+d)*3),s);c.copy(this.ridgeFaceColor(g/v,(t+i+l)/3,(n+a+u)/3,(r+o+d)/3,y)),e.tri(t,n,f,i,a,p,l,u,m,c)};for(let e=0;e<a-1;e++)for(let r=0;r<i-1;r++){let a=t[r],s=t[r+1],c=n[e],u=n[e+1],d=o[e*i+r],f=o[e*i+r+1],p=o[(e+1)*i+r],m=o[(e+1)*i+r+1];e+r&1?(l(a,d,c,s,f,c,s,m,u),l(a,d,c,s,m,u,a,p,u)):(l(a,d,c,s,f,c,a,p,u),l(s,f,c,s,m,u,a,p,u))}}ridgeForest(e,t,n){if(!this.rp.forest)return;let r=this.ridgeCol||this.makeRidgeCol();for(let i=t;i<n;i+=9)for(let t=0;t<4;t++){let n=t&1?1:-1,a=Sh(Math.round(i*7),t,this.sd),o=Sh(t,Math.round(i*3),this.sd+5),s=n*(Math.max(100,this.world.halfWidth(i))+4+a*70),c=3+o*3.5,l=i+o*8,u=this.ridgeH(s,l,!1)-1;e.cone(s,u,-l,c*.62,c*1.5,5,a*3,r.wood,r.wood),e.cone(s,u+c*.8,-l,c*.45,c*1.25,5,a*3+.5,r.wood,r.woodTip)}}buildRidgeChunk(e){let t=e*112,n=[];for(let e=t;e<t+112;e+=14)n.push(e);n.push(t+112);let r=new Fh(4096);this.ridgeGrid(r,this.ridgeOuterL,n,!1),this.ridgeGrid(r,this.ridgeOuterR,n,!1),this.ridgeForest(r,t,t+112);let i=new xt(r.build(!0),this.ridgeMat);return this.group.add(i),i}updateEndlessRidges(e,t=!1){let n=this.world,r=n.trans?n.trans.length:0;if(r!==this.ridgeTransN){this.ridgeTransN=r;let e=r?n.trans[r-1]:null;if(e){let t=e.d0-80;for(let[e,n]of this.ridgeChunks)(e+1)*112>t&&(this.group.remove(n),n.geometry.dispose(),this.ridgeChunks.delete(e))}}let i=this.scene.fog,a=i?Math.min(520,i.far+60):520,o=Math.max(-1,Math.floor((e.d-160)/112)),s=Math.floor((e.d+a)/112);for(let[e,t]of this.ridgeChunks)(e<o-1||e>s+1)&&(this.group.remove(t),t.geometry.dispose(),this.ridgeChunks.delete(e));let c=t?99:1;for(let e=o;e<=s&&c>0;e++)this.ridgeChunks.has(e)||(this.ridgeChunks.set(e,this.buildRidgeChunk(e)),c--)}planBank(e){let t=Jh.map(on);if(t.some(e=>!e||!e.geometry))return!1;let n=this.world,r=this.rng,i=e,a=this.theme,o=Jh.map(()=>[]),s=(e,t,n,r)=>Math.min(this.surfaceY(e-n,t),this.surfaceY(e+n,t),this.surfaceY(e,t-r),this.surfaceY(e,t+r),this.surfaceY(e,t)),c=(e,t,n,r,i,a,c,l=1.5*r,u=l)=>o[Jh.indexOf(e)].push({d:n,x:t,y:s(t,n,l,u)-a,s:r,yaw:i,tint:c}),l=e=>1+.5*ch(e/i,0,1),u=(e,t)=>{let n=r.range(0,1),i=n<.45?`pine_tall`:n<.8||a.id===`volcano`?`pine_classic`:`birch_single`,o=r.range(.85,1.7)*l(t)*(i===`pine_tall`?1:1.35),s=r.range(.9,1.08);c(i,e,t,o,r.range(0,sh),.3*o,[s,s,s])},d=Math.max(1,e/2200);for(let t of[-1,1]){for(let i=-45;i<e+40;i+=r.range(9,16)*d)for(let e=r.int(1,2);e>0;e--){let e=i+r.range(-5,5);u(t*Math.min(n.halfWidth(e)+r.range(30,76),99),e)}let i=a.id===`canyon`?[1.3,.82,.6]:a.id===`volcano`||a.id===`kabus`?[.72,.62,.66]:[1,1,1];for(let a=r.range(30,70);a<e;a+=r.range(75,130)*d){let e=r.range(19,34),o=r.int(2,4),s=a,d=-1;for(let a=0;a<o;a++){let a=r.int(0,Yh.length-2);a>=d&&d>=0&&a++,d=a;let o=Yh[a],u=r.range(1.5,2.3)*l(s)*(o===`rock_large`?1.5:o===`snow_bank`?1.8:1),f=t*Math.min(n.halfWidth(s)+e+r.range(-3,3),96),p=(o===`rock_large`?2:o===`snow_bank`?2.6:4)*u;c(o,f,s,u,-t*Math.PI/2+r.range(-.25,.25),.9*u,o===`snow_bank`?[1,1,1]:i,u*1.2,p*.5),s+=p*1.7}u(t*Math.min(n.halfWidth(s)+e,98),s+3)}}let f=Wh(`bank-kit`,()=>an({glow:.35}));return this.bank=o.map((e,n)=>{if(!e.length)return null;e.sort((e,t)=>e.d-t.d);let r=e.length,i=new Float32Array(r),a=new Float32Array(r*16),o=new Float32Array(r*3);e.forEach((e,t)=>{i[t]=e.d,Eh.compose(Oh.set(e.x,e.y,-e.d),Dh.setFromAxisAngle(Ph,e.yaw),kh.set(e.s,e.s,e.s)).toArray(a,t*16),o.set(e.tint,t*3)});let s=t[n].geometry.clone(),c=new Oe(s,f,r);return c.instanceColor=new D(new Float32Array(r*3),3),c.frustumCulled=!1,c.count=0,this.group.add(c),{mesh:c,d:i,m:a,c:o,i0:-1,i1:-1}}).filter(Boolean),!0}updateBank(e,t){for(let n=0;this.bank&&n<this.bank.length;n++){let r=this.bank[n],i=r.d,a=Bh(i,e),o=Bh(i,t);if(a===r.i0&&o===r.i1)continue;r.i0=a,r.i1=o;let s=r.mesh.instanceMatrix.array,c=r.mesh.instanceColor.array;for(let e=a*16,t=0;e<o*16;e++,t++)s[t]=r.m[e];for(let e=a*3,t=0;e<o*3;e++,t++)c[t]=r.c[e];r.mesh.count=o-a,r.mesh.instanceMatrix.needsUpdate=!0,r.mesh.instanceColor.needsUpdate=!0}for(let n=0;this.setPieces&&n<this.setPieces.length;n++){let r=this.setPieces[n];r.mesh.visible=r.d>e&&r.d<t}}planSetPieces(){let e=this.world,t=e.lvl;if(!(t.n>=11)||!t.gates)return;let n=Xh[this.theme.id]||Xh.canyon;t.gates.forEach((t,r)=>{let i=on(n[(this.seed+r)%n.length]);if(!i||!i.geometry)return;let a=t.d-40,o=this.seed+r&1?1:-1,s=ch(.75+t.minR*.09,.8,2.6),c=Math.max(-i.bbox[0],i.bbox[3])*s,l=o*Math.min(e.halfWidth(a)+14+c,110),u=new Fh(4096),d=e=>e.index?e.toNonIndexed():e;Eh.makeScale(1,1,1),u.geo(d(i.geometry),Eh),i.spin&&u.geo(d(i.spin),Rh.makeTranslation(i.hub[0],i.hub[1],i.hub[2]));let f=new xt(u.build(!0),Gh());f.position.set(l,this.surfaceY(l,a)-.12*i.height*s,-a),f.rotation.y=-o*Math.PI/2*.7,f.scale.setScalar(s),this.group.add(f),(this.setPieces||(this.setPieces=[])).push({d:a,x:l,mesh:f})})}buildBirds(){if(!this.theme.birds)return;let e=new Fh(16),t=new A(2898514),n=[0,0,.8],r=[0,0,-.55],i=[-2.4,.5,-.2],a=[2.4,.5,-.2];e.tri(n[0],n[1],n[2],i[0],i[1],i[2],r[0],r[1],r[2],t),e.tri(n[0],n[1],n[2],r[0],r[1],r[2],a[0],a[1],a[2],t);let o=e.build(!0),s=Wh(`birds`,()=>new Ie({vertexColors:!0,side:2,fog:!1}));this.birdN=9,this.birds=new Oe(o,s,this.birdN),this.birds.instanceMatrix.setUsage(N),this.birds.frustumCulled=!1,this.birdC={x:0,d:0,y:0,ok:!1},this.birdRng=Nt(this.seed^45357),this.group.add(this.birds)}updateBirds(e,t){if(!this.birds)return;let n=this.world,r=this.birdC,i=this.birdRng,a=1+t.r*.17;(!r.ok||r.d<t.d-90*a)&&(r.ok=!0,r.d=t.d+(250+i.next()*170)*a,r.x=(i.next()-.5)*120*a,r.y=n.baseY(ch(r.d,-70,Number.isFinite(n.dEnd)?n.dEnd+300:1e9))+(45+i.next()*40)*a);let o=48*a;for(let t=0;t<this.birdN;t++){let n=.24*e+t*.33,i=r.x+o*Math.cos(n)*(1+.06*t),s=r.d+o*Math.sin(n)*(1+.06*t),c=r.y+Math.sin(e*.7+t)*3*a,l=-Math.sin(n),u=-Math.cos(n);Oh.set(i,c,-s),Ah.set(0,Math.atan2(l,u),0,`YXZ`),Dh.setFromEuler(Ah);let d=.25+.75*Math.abs(Math.sin(e*5.5+t*1.9));kh.set(1.1*a,1.1*a*d,1.1*a),Eh.compose(Oh,Dh,kh),this.birds.setMatrixAt(t,Eh)}this.birds.instanceMatrix.needsUpdate=!0}setDetail(e){if(!this.snow)return;let t=this.theme;this.snowN=Math.floor(lh(120,800,ch(t.snowfall,0,1))*lh(.4,1,ch(e,0,1))),this.snow.geometry.setDrawRange(0,this.snowN)}update(e,t,n){if(this.disposed)return;e>0||(e=0),e>.1&&(e=.1);let r=this.ballState;r.x=n.x||0,r.d=n.d||0,r.y=n.y||0,r.r=n.r>0?n.r:1,n=r,this.t+=e;let i=this.t;if(this.sky.position.copy(t.position),this.world&&this.world.endless&&this.updateBand(e,n),this.updateBackdrop(e),this.stars){let e=this.starColor.array,t=this.starBase,n=this.starPh,r=n.length;for(let a=0;a<48;a++){let o=(this.starCursor+a)%r,s=.65+.35*Math.sin(i*2.2+n[o]*3);e[o*3]=t[o*3]*s,e[o*3+1]=t[o*3+1]*s,e[o*3+2]=t[o*3+2]*s}this.starCursor=(this.starCursor+48)%r,this.starColor.needsUpdate=!0}this.aurora&&this.updateAurora(i),this.snow&&this.updateSnow(e,t,n),this.clouds&&this.updateClouds(e,n),this.updateBank(n.d-110-7*n.r,n.d+340+14*n.r),this.updateEndlessRidges(n),this.updateBirds(i,n)}updateBand(e,t){let n=this.world,r=Math.floor((t.d+(n.dOff||0))/qt),i=r>0&&hh[Ut[(r-1)%Ut.length].id]||this.theme;if(this.setBackdrop(mh(i)),i!==this._bandTh){let e=this.scene.fog;this._bandTh=i,this._bandK=+!this._bandTh0,this._bandTh0=1,this._bf={fog:e?e.color.clone():null,hs:this.hemi.color.clone(),hg:this.hemi.groundColor.clone(),hi:this.hemi.intensity,sc:this.sun.color.clone(),si:this.sun.intensity,pt:[n.pt0,n.pt1,n.pt2]}}if(this._bandK>=1)return;this._bandK=Math.min(1,this._bandK+e/2.5);let a=this._bandK,o=this._bf,s=this.scene.fog,c=i.pt||[1,1,1];s&&o.fog&&(s.color.copy(o.fog).lerp(jh.set(i.fog),a),this.scene.background&&this.scene.background.isColor&&this.scene.background.copy(s.color)),this.hemi.color.copy(o.hs).lerp(jh.set(i.hemiSky),a),this.hemi.groundColor.copy(o.hg).lerp(jh.set(i.hemiGround),a),this.hemi.intensity=o.hi+(i.hemiIntensity-o.hi)*a,this.sun.color.copy(o.sc).lerp(jh.set(i.sunColor),a),this.sun.intensity=o.si+(i.sunIntensity-o.si)*a,n.pt0=o.pt[0]+(c[0]-o.pt[0])*a,n.pt1=o.pt[1]+(c[1]-o.pt[1])*a,n.pt2=o.pt[2]+(c[2]-o.pt[2])*a}computeInfo(){let e=0,t=0;this.group.traverse(n=>{if((n.isMesh||n.isPoints||n.isSprite||n.isLine)&&(e++,n.isMesh)){let e=n.geometry,r=(e.index?e.index.count:e.attributes.position.count)/3;t+=r*(n.isInstancedMesh?n.count:1)}}),this.info={drawCalls:e,triangles:Math.round(t)}}dispose(){if(!this.disposed){this.disposed=!0,this.scene.remove(this.group),this.group.traverse(e=>{if(e.geometry&&e.geometry.dispose(),e.material){let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e.userData.keep||(e.map?.dispose(),e.dispose())}e.isInstancedMesh&&e.dispose()});for(let e in this._bdTex)this._bdTex[e].tex?.dispose();this.hemi.dispose?.(),this.sun.dispose?.(),this.group.clear()}}},$h={pine:`pine_classic`,pine_small:`pine_young`,k_pine_small:`pine_young`,pine_big:`pine_old_wide`,k_pine_a:`pine_tall`,k_pine_a_big:`pine_tall`,k_pine_b:`pine_classic`,k_pine_b_big:`pine_classic`,k_pine_c:`pine_crooked`,k_pine_c_big:`pine_crooked`,k_tree_small:`birch_single`,bush_small:`bush_frozen`,pebble:`rock_small`,boulder:`rock_large`,rock_big:`rock_huge`,k_rock_small:`rock_small`,k_rock_a:`rock_medium`,k_rock_b:`rock_medium`,k_rock_c:`rock_medium`,k_rock_d:`rock_medium`,snowman:`prop_snowman`,k_snowman:`prop_snowman`,penguin:`critter_penguin`,person:`villager_mail`,skier:`villager_skier`,cabin:`house_cottage`,house:`house_chalet`,house_tall:`house_townhouse`,shop:`house_bakery`,apartment:`apt_step`,hotel:`house_inn`,clocktower:`clocktower`,castle:`castle`,stadium:`stadium`,car:`car`,bus:`bus`,ferris_wheel:`ferris_wheel`,robot:`critter_robot`,yeti:`yeti`,golem:`golem`,k_house_a:`house_chalet`,k_house_b:`house_townhouse`,k_house_c:`house_cottage`,k_house_d:`house_bakery`,k_house_e:`house_toyshop`,k_house_f:`house_inn`,k_house_g:`house_cottage`,k_house_h:`house_chalet`,k_house_i:`house_toyshop`,k_house_j:`house_townhouse`,k_house_k:`house_bakery`,k_house_l:`house_inn`},eg=[2,1.95,2];function tg(e){let t=new Re,n=[e.geometry,e.spin.clone().translate(...e.hub)].map(e=>e.index?e.toNonIndexed():e);for(let e of[`position`,`normal`,`color`]){let r=new Float32Array((n[0].attributes[e].count+n[1].attributes[e].count)*3),i=0;for(let{attributes:{[e]:t}}of n)for(let e=0;e<t.count;e++)for(let n=0;n<3;n++)r[i++]=t.getComponent(e,n);t.setAttribute(e,new ut(r,3))}return t}function ng({scene:e,clips:t}){let n=null;if(e.traverse(e=>{e.isSkinnedMesh&&!n&&(n=e)}),!n)return null;let r=n.skeleton.bones.map(e=>[e.position.clone(),e.quaternion.clone(),e.scale.clone()]),i=new We(e);i.clipAction(ot.findByName(t,`run`)||t[0]).play(),i.setTime(0),e.updateMatrixWorld(!0),n.skeleton.update();let a=n.geometry,o=a.index,s=o?o.count:a.attributes.position.count,c=new Float32Array(s*3),l=new Float32Array(s*3),u=new j,d=a.attributes.color;for(let e=0;e<s;e++){let t=o?o.getX(e):e;n.getVertexPosition(t,u).applyMatrix4(n.matrixWorld).toArray(c,e*3);for(let n=0;n<3;n++)l[e*3+n]=(d?d.getComponent(t,n):.8)*eg[n]}i.stopAllAction(),i.uncacheRoot(e),n.skeleton.bones.forEach((e,t)=>{e.position.copy(r[t][0]),e.quaternion.copy(r[t][1]),e.scale.copy(r[t][2])});let f=new Re;return f.setAttribute(`position`,new ut(c,3)),f.setAttribute(`color`,new ut(l,3)),f.computeVertexNormals(),f.computeBoundingBox(),f.translate(0,-f.boundingBox.min.y,0),f}function rg(e){if(e===`yeti`)return tn.yeti?ng(tn.yeti):null;let t=on(e);return!t||!t.geometry?null:t.spin?tg(t):t.geometry.clone()}function ig(e){let t=0;for(let n in $h){let r=e[n];if(!r||r.kit||r.kitSkip||!r.geometry)continue;let i=rg($h[n]);if(!i)continue;i.computeBoundingSphere();let a=r.radius/i.boundingSphere.radius;i.scale(a,a,a),i.computeBoundingBox(),i.computeBoundingSphere();let o=i.boundingBox,s=o.max.y/r.height;if(s>1.6||s<1/1.6){r.kitSkip=1,i.dispose();continue}e[n]={...r,geometry:i,radius:r.radius,bbox:[o.min.x,o.min.y,o.min.z,o.max.x,o.max.y,o.max.z],kit:1},t++}return t}var ag=(e,t,n)=>e<t?t:e>n?n:e,og=e=>(e=ag(e,0,1),e*e*(3-2*e)),sg={backK:1,upK:1,oxK:1,aheadK:0,leadK:1,clearK:1,aimX:0,aimUp:0,aimD:0,fogNear:0,fogFar:0},cg={B:7.9,H:3.9,Y:.67},lg=12.5,ug=Math.tan(40.5*Math.PI/180);function dg(e,t,n,r){let i=Math.min(3,Math.log2(Math.max(1,e/Math.max(.3,t)))),a=(1+.4*ag((e-1)/8,0,1)+.045*ag(e-9,0,14))*(1+.5*i)*(1+.15*Math.min(3,Math.max(0,Math.log2(t/2))))*(n&&n<=5?.72:.82)*(1-.2*ag((2.2-e)/1.4,0,1));return r.b=(6.8+e*2.5)*a,r.u=(6.4+e*3.5)*a,r}var fg={b:1,u:1},pg={B:7,H:8,Y:.6,t:0},mg=null,hg=``,gg=0;function _g(e){let t=e.plan,n=e.r,r=e.rc||n;if(e.state!==`play`)return hg=e.state,sg.backK=sg.upK=sg.oxK=sg.leadK=sg.clearK=sg.aheadK=1,sg.aimX=sg.aimUp=sg.aimD=0,sg.fogNear=sg.fogFar=0,sg;dg(r,t?t.r0:.8,t?t.n:0,fg);let i=fg.b/r,a=fg.u/r,o=.63,s=0,c=1,l=Math.min(1,lg/Math.hypot(i,a));if(i*=l,a*=l,sg.fogNear=sg.fogFar=0,t&&t.town){s=og((e.d-(t.dF-420))/220);let r=og((e.d-(t.dF-430))/100);if(r>0){let i=(e.town?e.town.far:t.length+8*t.town.Ut)-e.d+6*n;sg.fogNear=r*Math.max(.8*i,60),sg.fogFar=r*(i*1.5+260)}i+=(cg.B-i)*s,a+=(cg.H-a)*s,o+=(cg.Y-o)*s,e.crushT>0&&(c=1-.12*ag(e.crushT/.5,0,1))}let u=e.boss;if(u&&u.alive!==!1&&u.d>e.d-u.r){let t=Math.max(250,9*n),r=og((t-(u.d-e.d))/(.64*t)),s=u.r/n;i+=(Math.max(7.6,5.4+2.2*s)-i)*r,a+=(Math.max(6.6,4.6+2*s)-a)*r,o+=(.74-o)*r,sg.fogNear=Math.max(sg.fogNear,r*(u.d-e.d+6*u.r)),sg.fogFar=Math.max(sg.fogFar,sg.fogNear*2)}else e.fx&&!e.fx.dead&&(i*=1.1,a*=1.28);let d=t!==mg||hg!==`play`||Math.abs(e.d-gg)>60+4*n?1:1-Math.exp(-e.dt/.22);mg=t,hg=`play`,gg=e.d,pg.B+=(i*c-pg.B)*d,pg.H+=(a*c-pg.H)*d,pg.Y+=(o-pg.Y)*d,pg.t+=(s-pg.t)*d,sg.backK=pg.B*r/fg.b,sg.upK=pg.H*r/fg.u,sg.oxK=1-.3*pg.t,sg.clearK=1-.55*pg.t,sg.leadK=1-.5*pg.t;let f=6*n,p=Math.atan2(pg.H,pg.B)-Math.atan((2*pg.Y-1)*ug);return sg.aheadK=0,sg.aimD=f,sg.aimUp=pg.H*r-Math.tan(p)*(pg.B*r+f),sg}var vg=`Ayşe.Mert.Deniz.Kerem.Zeynep.Efe.Elif.Can.Selin.Burak.Defne.Emre.Ece.Yiğit.Naz.Kaan.Irmak.Arda.Duru.Onur.Yeti_Avcısı.Kar_Kral.Buz_Pati.Çığ_1907.Pofuduk.Kartopu_34.Zirve_06.Bora.Ilgaz.Tuna`.split(`.`),yg=(e,t,n)=>{let r=n*2654435761;for(let e=0;e<t.length;e++)r=Math.imul(r^t.charCodeAt(e),16777619);return Nt((r^e*40503)>>>0).next()},bg=(e=new Date)=>(e.getDay()+6)%7;function xg(e=new Date){let t=new Date(Date.UTC(e.getFullYear(),e.getMonth(),e.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);let r=t.getUTCFullYear(),i=Math.ceil(((t-Date.UTC(r,0,1))/864e5+1)/7);return r+`-W`+String(i).padStart(2,`0`)}var Sg=e=>Math.max(2e3,e|0);function Cg(e,t,n,r=new Float64Array(30)){n=Math.max(0,Math.min(6,n|0));for(let i=1;i<=30;i++){let a=t*1.9**((15.5-i)/7.5)*(.92+.16*yg(i,e,1));r[i-1]=Math.round(a*(.55+.45*n/6*(.6+.8*yg(i,e,2))))}return r.sort(),r.reverse(),r}function wg(e,t){let n=[];for(let e=0;e<30;e++)n.push(e);let r=Nt(Math.round(yg(0,e,3)*4294967295));for(let e=29;e>0;e--){let t=Math.floor(r.next()*(e+1)),i=n[e];n[e]=n[t],n[t]=i}return vg[n[(t-1)%30]]}function Tg(e,t){if(!(t>0))return 0;let n=1;for(let r=0;r<e.length;r++)e[r]>t&&n++;return n}function Eg(e,t){let n=e.length-1;for(;n>=0&&e[n]<=t;)n--;return n}var Dg=e=>e<=0?{coins:0}:e===1?{coins:1e3,boxes:1}:e<=3?{coins:600}:e<=10?{coins:300}:e<=20?{coins:150}:e<=30?{coins:60}:{coins:0};function Og(e){if(!e||!e.wk||!(e.wb>0))return null;let t=Tg(Cg(e.wk,e.A||2e3,6),e.wb);return{wk:e.wk,place:t,...Dg(t)}}var kg=[{id:`hiz`,name:`Hız Çılgınlığı`,icon:`⚡`,score:1.5,speed:1.3,desc:`+%30 hız, x1.5 puan`},{id:`dev`,name:`Dev Kar`,icon:`🏔️`,score:1,tier:3,desc:`Büyük başla`},{id:`altin`,name:`Altın Hafta`,icon:`🪙`,score:1,coin:2,desc:`x2 altın`},{id:`sis`,name:`Sisli Vadi`,icon:`🌫️`,score:1.3,fog:.55,desc:`Yoğun sis, x1.3 puan`},{id:`yeti`,name:`Yeti Öfkeli`,icon:`👹`,score:1.4,yetiMax:11,desc:`Yeti yakın, x1.4 puan`},{id:`mik`,name:`Mıknatıs Haftası`,icon:`🧲`,score:1,magnet:!0,desc:`Tüm ganimet sana gelir`}];function Ag(e=new Date){let t=new Date(Date.UTC(e.getFullYear(),e.getMonth(),e.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);let r=t.getUTCFullYear(),i=Math.ceil(((t-Date.UTC(r,0,1))/864e5+1)/7),a=2166136261,o=r*100+i;return a=Math.imul(a^o,16777619),a^=a>>>15,a=Math.imul(a,2246822519),a^=a>>>13,{key:r+`-W`+String(i).padStart(2,`0`),year:r,week:i,mut:kg[(a>>>0)%kg.length]}}var jg=[2,4,7,10,14,19,25,32],Mg=[`castle`,`ski_jump`,`galleon`,`clocktower`,`stadium`,`tower_spire`,`sky_castle`,`observatory`],Ng=e=>[0,1,2,2,3,3][Math.max(0,Math.min(5,e|0))],Pg=(e,t)=>t>=jg[e]+30?3:t>=jg[e]+12?2:+(t>=jg[e]);function Fg(e,t){let n=e.village();return{levels:n.slots.map(e=>e.level),open:n.slots.map(e=>e.open),cost:n.slots.map(e=>e.cost),unlock:n.slots.map(e=>e.unlock),trophies:n.trophies,level:t?.level|0}}var Ig=null,Lg=e(()=>import(`./villagebuild-Cx-b2gKY.js`).then(e=>{Ig=e,Object.assign(Rg.prototype,e.builder)}),__vite__mapDeps([8,5,6,1,3,9,10,11]),import.meta.url).catch(e=>console.warn(`[village]`,e)),Rg=class{constructor(e,t){this.lib=e,this.mat=t,this.kitMat=an({glow:.8}),this.group=new ye,this.group.name=`village`,this.local={},this.meshes=[],this.plan=null,this.key=``,this.want=null,this.life=null,this._lifeP=null,this.pendingReact=null,this.popId=-1,this.popT=0,this.popGroup=null,this.ghost=null,this.ghostMat=null,this.focusId=null,this.focusK=0,this.focusAt=null,this.ballTop=0,this.gapTop=0,this._frame={back:8,up:1.5,ox:0,aimX:0,aimY:1.5,aimZ:-30,dy:0,fogNear:70,fogFar:520},this._t=0}build(e){return Ig?this.rebuild(e):(this.want||Lg.then(()=>{Ig&&!this.dead&&this.rebuild(this.want)}),this.want=e,!1)}light(e){e?.hemi&&(e.hemi.color.set(13625087),e.hemi.groundColor.set(15265535),e.hemi.intensity=1.75,e.sun.color.set(16773330),e.sun.intensity=1.55,e.sun.position.set(55,60,60),e.scene?.fog?.color.set(15129842))}framing(e){let t=2*Math.tan(e.fov*Math.PI/360),n=e.W/e.H,r=this._frame,i=e.gapH||e.H*.3,a=e.gapTop?e.gapTop+i*.55:e.H*.46,o=Math.max(5.2,Math.min(30,Math.max(2*e.r/(.28*t*n),2*e.r*e.H/(.86*i*t)))),s=Math.max(.07,Math.min(.2,a/e.H-.28));this.ballTop=a-e.r*e.H/(o*t),this.gapTop=e.gapTop;let c=sn()?0:Math.sin(e.t*.23)*.3,l=this.focusId===null?0:1;this.focusK+=(l-this.focusK)*Math.min(1,1-Math.exp(-e.dt*4)),!l&&this.focusK<.002&&(this.focusK=0);let u=o,d=s*t*o,f=c,p=c*.6,m=d,h=-34,g=e.H/2+s*e.H-a,_=this.focusAt;if(_&&this.focusK>0){let t=this.focusK,n=_.w*.9,r=Math.max(12,_.w*3.6),i=-e.r*.92;u+=(r+_.z-u)*t,d+=(_.y+i+n*.5+r*.32-d)*t,f+=(_.x*.7-f)*t,p+=(_.x-p)*t,m+=(_.y+i+n*.4-m)*t,h+=(_.z-h)*t,g+=(e.H*.33-g)*t}return r.back=u,r.up=d,r.ox=f,r.aimX=p,r.aimY=m,r.aimZ=h,r.dy=g,r}focus(e){let t=e==null?null:this.plan?.slots[e];this.focusId=t?e:null,t&&(this.focusAt=t)}react(e){this.pendingReact=e}update(t,n){if(this._t+=t,Ig&&(this._lifeP||(this._lifeP=e(()=>import(`./villagelife-20Lax6fG.js`).then(e=>{this.dead||(this.life=new e.VillageLife(this),this.life.setPlan(this.plan))}),__vite__mapDeps([12,1,13,8,5,6,3,9,10,11]),import.meta.url).catch(e=>console.warn(`[life]`,e)))),this.life&&(this.pendingReact&&(this.life.react(this.pendingReact),this.pendingReact=null),this.life.update(t,n)),this.popId>=0&&this.popGroup){this.popT+=t;let e=Math.max(0,Math.min(1,this.popT/.6)),n=1+Math.sin(e*Math.PI*2.5)*(1-e)*.35,r=Math.min(1,.05+e*2.5);this.popGroup.scale.set(r*(2-n),r*n,r*(2-n)),e>=1&&(this.popGroup.scale.setScalar(1),this.popId=-1)}this.ghost&&(this.ghostMat.opacity=.55+.16*Math.sin(this._t*2.4))}pick(e,t,n){if(!this.plan||!this.group.visible)return null;this.group.updateMatrixWorld();let r=this.life?.pick(e,t,n);if(r)return r;let i=null,a=1/0,o=new j,s=new j,c=(r,c,l)=>{if(o.set(r.x,r.y+c*.5,r.z).applyMatrix4(this.group.matrixWorld),s.copy(o).project(n),s.z>1)return;let u=Math.max(.06,c*.7/o.distanceTo(n.position)),d=Math.hypot((s.x-e)*n.aspect,s.y-t);d<u&&d<a&&(a=d,i={kind:l,...r})};for(let e of this.plan.slots)c(e,e.w,`slot`);for(let e of this.plan.trophies)c(e,7,`trophy`);return i}dispose(){this.dead=!0,this._clear?.(),this.life?.dispose();for(let e of Object.values(this.local))e.geometry.dispose();this.kitMat.dispose(),this.ghostMat?.dispose(),this.edgeMat?.dispose(),this.group.removeFromParent()}},zg=null;try{let e=/[#&?]arena=([A-Za-z0-9]{3,8})/i.exec(location.hash)||/[?&]arena=([A-Za-z0-9]{3,8})/i.exec(location.search);if(e){zg=e[1].toUpperCase();let t=new URLSearchParams(location.search);t.delete(`arena`);let n=t.toString();history.replaceState(null,``,location.pathname+(n?`?`+n:``))}}catch{}var Bg=()=>!!zg;function Vg(){let e=zg;return zg=null,e}function Hg(e){let t=gd();return t+(t.includes(`?`)?`&`:`?`)+`arena=`+encodeURIComponent(e)}var Ug=[{id:`miknatis`,icon:`🧲`,name:`Mıknatıs`,desc:`Kar taneleri sana akar`},{id:`kar`,icon:`⛄`,name:`Çift Kar`,desc:`Kar yığınları 2 kat büyütür`},{id:`kabuk`,icon:`🛡️`,name:`Kabuk`,desc:`Bir çarpışmayı affeder`,once:!0},{id:`akis`,icon:`🌊`,name:`Akış`,desc:`Akış kombosu yavaş söner`},{id:`altin`,icon:`💰`,name:`Altın Yağmuru`,desc:`Kar taneleri 2 kat değerli`},{id:`yay`,icon:`🦘`,name:`Süper Yay`,desc:`Zıplama +%35`},{id:`donma`,icon:`🧊`,name:`Donma`,desc:`Erime durur`},{id:`yetikov`,icon:`🦶`,name:`Yeti Kovucu`,desc:`Yeti uzak durur`},{id:`dev`,icon:`🗿`,name:`Dev Top`,desc:`+1 boy, küçük engelleri ezer`}],Wg=Object.fromEntries(Ug.map(e=>[e.id,e])),Gg=class{constructor(){this.list=[]}reset(){this.list.length=0}has(e){let t=this.list;for(let n=0;n<t.length;n++)if(t[n].id===e)return!0;return!1}left(e){let t=this.list;for(let n=0;n<t.length;n++)if(t[n].id===e)return t[n].left;return 0}get size(){return this.list.length}add(e,t=90){let n=Wg[e];if(!n)return null;let r=this.list;for(let n=0;n<r.length;n++)if(r[n].id===e)return r[n].left=r[n].total=t,{refreshed:!0,replaced:null};let i=null;if(r.length>=3){let e=0;for(let t=1;t<r.length;t++)r[t].left<r[e].left&&(e=t);i=r.splice(e,1)[0]}return r.push({id:e,icon:n.icon,name:n.name,left:t,total:t}),{refreshed:!1,replaced:i}}remove(e){let t=this.list;for(let n=0;n<t.length;n++)if(t[n].id===e)return t.splice(n,1)[0];return null}update(e,t){let n=this.list;for(let r=n.length-1;r>=0;r--){let i=n[r];i.left-=e,i.left<=0&&(n.splice(r,1),t&&t(i))}}};function Kg(e,t=Math.random,n=``){let r=0,i=[];for(let t=0;t<Ug.length;t++){let a=Ug[t].id,o=e.has(a)?.25:1;a===n&&(o*=.3),i.push(o),r+=o}let a=t()*r;for(let e=0;e<Ug.length;e++)if(a-=i[e],a<=0)return Ug[e];return Ug[Ug.length-1]}var qg=[{id:`size`,icon:`🧊`,name:`Kartopu`,desc:`Kar yığınları %6 daha çok büyütür`},{id:`speed`,icon:`🦬`,name:`Yeti Kaçağı`,desc:`Çarpan +0,15`},{id:`smash`,icon:`🏔️`,name:`Çığ`,desc:`Yıkım puanı ve tonu +%10`},{id:`coin`,icon:`💰`,name:`Altın`,desc:`Kar taneleri %8 daha değerli`},{id:`yeti`,icon:`🧤`,name:`Kalın Eldiven`,desc:`Tökezleme süresi %4 kısalır`},{id:`flow`,icon:`🌊`,name:`Akış`,desc:`Akış kombosu %6 daha yavaş söner`}],Jg=[{t:0,name:`KULÜBE`},{t:100,name:`EV`},{t:500,name:`OTEL`},{t:2e3,name:`KÖY`},{t:1e4,name:`KASABA`},{t:1e5,name:`MEGA ÇIĞ`}],Yg=e=>{let t=0;for(;t+1<Jg.length&&e>=Jg[t+1].t;)t++;return t},Xg=[{id:`miknatis`,icon:`🧲`,name:`Kartopu Mıknatısı`,desc:`Yandaki şeritten de toplar`},{id:`kalin`,icon:`🛡️`,name:`Kalın Kabuk`,desc:`Bir boy büyük başla`},{id:`yetidostu`,icon:`🦶`,name:`Yeti Dostu`,desc:`Yeti daha uzakta başlar`},{id:`altinkar`,icon:`🌟`,name:`Altın Kar`,desc:`Kar taneleri +%25`},{id:`cifte`,icon:`🦘`,name:`Çifte Zıplama`,desc:`Havada bir kez daha zıpla`},{id:`pateni`,icon:`⛸️`,name:`Buz Pateni`,desc:`Şerit değiştirme hızlı`},{id:`kombo`,icon:`🔥`,name:`Kombo Ustası`,desc:`Kombo yavaş söner`},{id:`sansli`,icon:`🍀`,name:`Şanslı Kart`,desc:`Kart kapısında 3 seçenek`},{id:`yakin`,icon:`😮‍💨`,name:`Yakın Kaçış`,desc:`Kıl payı bonusu x3`},{id:`cigguc`,icon:`💥`,name:`Çığ Gücü`,desc:`Büyükken ezmek +%60 puan`}],Zg=Object.fromEntries(Xg.map(e=>[e.id,e])),Qg=[{perk:`miknatis`,buff:`altin`,name:`Altın Mıknatıs`,desc:`Kar taneleri x2 değerli`},{perk:`kalin`,buff:`kabuk`,name:`Çelik Kabuk`,desc:`Kabuk ilk darbede kırılmaz`},{perk:`cifte`,buff:`yay`,name:`Üçlü Zıplama`,desc:`Havada 2 kez zıpla`},{perk:`kombo`,buff:`akis`,name:`Durmayan Akış`,desc:`Kombo neredeyse hiç sönmez`},{perk:`cigguc`,buff:`dev`,name:`Titan Çığ`,desc:`Ezme puanı x2`}];function $g(e=3,t=Math.random){let n=Xg.slice();for(let r=0;r<e&&r<n.length;r++){let e=r+Math.floor(t()*(n.length-r)),i=n[r];n[r]=n[e],n[e]=i}return n.slice(0,e)}var e_=(e,t)=>Qg.find(n=>n.perk===e&&n.buff===t)||null,t_=`1.0.0`,n_=hd+`privacy.html`,r_=10,i_=[`Köy Konağı`,`Fırın`,`Kızak Atölyesi`,`Sıcak Çikolata`,`Kayak Dükkanı`,`Buz Hamamı`,`Postane`,`Gözlemevi`],a_=[`🏛️`,`🥐`,`🛷`,`☕`,`🎿`,`♨️`,`📮`,`🔭`],o_={castle:`🏰`,ski_jump:`🎿`,galleon:`🚢`,clocktower:`🕰️`,stadium:`🏟️`,tower_spire:`🏙️`,sky_castle:`✨`,observatory:`🔭`},s_=`PATPAT`,c_=[`i`,`yi`,`ü`,`ü`,`i`,`yı`,`yi`,`i`,`u`,`u`],l_=[[`three.js`,`MIT License, Copyright (c) 2010-2026 three.js authors`],[`PeerJS`,`MIT License, Copyright (c) 2015 Michelle Bu and Eric Zhang`],[`Trystero`,`MIT License, Copyright (c) 2021 Dan Motzenbecker`],[`Capacitor (@capacitor/core, app, haptics, local-notifications)`,`MIT License, Copyright (c) Drifty Co. / Ionic`],[`Kenney asset packs (kenney.nl)`,`CC0 1.0: 3D models and sound effects`],[`rubberduck (OpenGameArt)`,`CC0 1.0: sound effects`],[`PATPAT logo and UI icons (public/ui)`,`AI image generation for PATPAT; source sheets in store/src (lp_logo, lp_modes, lp_powers_alpha)`],[`Lilita One (Juan Montoreano)`,`SIL Open Font License 1.1 · fonts/Lilita-One-OFL.txt`]],u_=`Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`,d_=[`up`,`up`,`down`,`down`,`left`,`right`,`left`,`right`,`b`,`a`],f_=(e=new Date)=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`,p_=i()===`en`?`,`:`.`,m_=e=>String(Math.max(0,Math.floor(Number.isFinite(e)?e:0))).replace(/\B(?=(\d{3})+(?!\d))/g,p_);function h_(e){return e=Math.max(0,Math.round(e||0)),e>=1e3?`${(e/1e3).toFixed(1).replace(`.`,`,`)} km`:`${e} m`}function g_(e){let t=Math.round((e||0)*1e3);if(t<1e3)return`${t} kg`;let n=Math.round(e*10)/10;return n<10?`${n.toFixed(1).replace(`.`,`,`)} ton`:`${m_(Math.round(e))} ton`}function __(e){let t=Math.max(0,Math.ceil(e/1e3)),n=e=>(e<10?`0`:``)+e;return`${n(Math.floor(t/3600))}:${n(Math.floor(t%3600/60))}:${n(t%60)}`}function G(e,t,n){let r=document.createElement(e);return t&&(r.className=t),n!=null&&(r.textContent=n),r}function K(e,...t){for(let n of t)n&&e.appendChild(n);return e}function v_(e){for(;e.firstChild;)e.removeChild(e.firstChild)}function q(e,t,n,r){let i=G(`button`,e,t);return i.setAttribute(`type`,`button`),r&&i.setAttribute(`aria-label`,r),n&&i.addEventListener(`click`,e=>{e&&e.stopPropagation&&e.stopPropagation(),n(e)}),i}function y_(e,t,n){e.style.setProperty(t,n)}var b_=(e,t)=>(e.find(e=>e.id===t)||{name:t}).name,x_=[{a:`⛰️⛄`,t:`Dağın Eteği`,x:`Yeti ilk kez minik bir kar topunun dağdan yuvarlandığını gördü. "Bu da kim?" diye homurdandı. Kar topu cevap yerine neşeyle zıpladı. Yarış başlamıştı bile!`,u:`a1`},{a:`🌲❄️`,t:`Çam Ormanı`,x:`Kar topu büyüdükçe ağaçların arasından kıkırdayarak geçti. Yeti peşinden koştu ama kocaman ayakları çamlara takıldı. "Bir dakika bekle!" diye seslendi.`,u:`a2`},{a:`🧊🐧`,t:`Buz Gölü`,x:`Penguenler gölde kayanları izledi. Kar topu kaydı, Yeti de kaydı. İkisi aynı anda poposunun üstüne düştü. Birlikte güldüler, ilk kez!`,u:`a3`},{a:`🔥🏕️`,t:`Kamp Ateşi`,x:`Gece Yeti küçük bir ateş yaktı. Kar topu uzaktan baktı, erimekten korktu. Yeti ona sıcak kakao yerine bir kar bardağı uzattı. Dostluk böyle başladı.`,u:`a5`},{a:`🌨️🎿`,t:`Fırtına Gecesi`,x:`Dev bir fırtına dağı sardı. Kar topu rüzgarda savrulurken Yeti onu iki eliyle yakaladı. "Seni kaybetmem," dedi. Sabaha kadar sarılıp beklediler.`,u:`a7`},{a:`🏔️👑`,t:`Zirvenin Sırrı`,x:`Zirveye varınca Yeti anladı: her şey yarış değildi. Kar topu en büyük kış armağanıydı. Birlikte gün doğumunu izlediler, ikisi de çok mutluydu.`,u:`a10`},{a:`🗻😤`,t:`Dev Çığ`,x:`Dağın tepesinden kocaman bir çığ koptu! Kar topu telaşla yuvarlandı. Yeti: "Hızlı ol, benim sırtıma atla!" Çığ onları bir an bile yakalayamadı.`,u:`c8`},{a:`🪨💨`,t:`Kaya Tarlası`,x:`Kayaların arasında zıplayan kar topu tek başına kaldı. Yeti yolu temizlemek için koca bir kayayı itti. "Hep birlikte," dedi gülümseyerek.`,u:`c16`},{a:`🌌✨`,t:`Yıldızlı Yamaç`,x:`Gökyüzü yıldızlarla doldu. Kar topu bir dilek tuttu: "Hiç küçülmeyeyim." Yeti de gizlice dilekte bulundu: "Hep yanımda olsun."`,u:`c24`},{a:`🎉⛄`,t:`Kış Şenliği`,x:`Son dağ da aşıldı! Tüm dağ halkı şenlik yaptı. Yeti ve kar topu el ele, yani el ve top, dans etti. Artık rakip değil, en iyi arkadaştılar. SON`,u:`c30`}];function S_(e){try{let t=x_[e].u,n=+t.slice(1);return t[0]===`a`?!!meta.campaign().actDone(n):(save.cigCleared()|0)>=n}catch{return!1}}function C_(e){let t=[];return e?(e.coins&&t.push(`❄️ ${m_(e.coins)}`),e.crystals&&t.push(`💎 ${e.crystals}`),e.boxes&&t.push(`🎁 ${e.boxes}`),e.sleds&&t.push(`🛷 ${e.sleds}`),e.skin&&t.push(`👕 ${b_(Nn,e.skin)}`),e.trail&&t.push(`✨ ${b_(An,e.trail)}`),t):t}var w_=e=>C_(e).join(`  `);function T_(e,t){let n=(e===`skin`?Nn:An).find(e=>e.id===t),r=n&&n.preview||{a:`#fff`,b:`#cfe2f7`},i=G(`div`,`fm-prev ${e===`trail`?`trail`:`ball`}`);return i.style.background=e===`trail`?`linear-gradient(270deg, ${r.a}, ${r.b})`:`radial-gradient(circle at 34% 30%, ${r.a}, ${r.b} 92%)`,i}function E_({save:e,meta:n,root:a,callbacks:o={}}={}){let s=a||document.getElementById(`app`)||document.body,c=`patpat.lastMode`,l=e=>{try{localStorage.setItem(c,JSON.stringify(e))}catch{}},u=()=>{try{return JSON.parse(localStorage.getItem(c)||`null`)}catch{return null}},d={onEndless:()=>({k:`rush`}),onCigEndless:()=>({k:`cigE`}),onAgar:()=>({k:`arena`}),onCigLevel:e=>({k:`cigL`,n:e[0]}),onPlayLevel:e=>({k:`camp`,n:e[0]})},f=new Proxy(o||{},{get(e,t){let n=e[t];return typeof n==`function`&&d[t]?(...r)=>{try{l(d[t](r))}catch{}return n.apply(e,r)}:n}}),p=e=>{try{f.sfx&&f.sfx(e)}catch{}},m=()=>{try{return{sound:!0,music:!0,haptics:!0,visualName:`NORMAL`,...f.getToggles?f.getToggles():{}}}catch{return{sound:!0,music:!0,haptics:!0,visualName:`NORMAL`}}},h=typeof requestAnimationFrame==`function`,g=null,_=!1,v={level:1,levelStars:0,theme:``,endlessBest:0,endlessBestDist:0,dailyNum:1,dailyBest:0,coins:0},y=null,b=null,x=null,S=0,C=0,w=[],T=G(`div`,`fm-toasts`);T.setAttribute(`aria-live`,`polite`);let E=G(`div`,`fm-fx`);s.appendChild(T),s.appendChild(E);let D=()=>e&&Number.isFinite(e.coins)?e.coins:v.coins||0,O=t=>{try{return e.shopPrice?e.shopPrice(t):t}catch{return t}};function ee(e=60){let t=[`#ff5d73`,`#ffb02e`,`#ffe14a`,`#5fe08a`,`#3fc1ff`,`#b07bff`,`#ffffff`],n=!_&&!y&&!b&&!x&&!P;n&&(e=Math.min(e,16));let r=E;if(P&&(r=P.querySelector(`:scope > .fm-cfl`),r||(r=G(`div`,`fm-cfl`),P.insertBefore(r,P.lastElementChild))),!(r.childElementCount>140))for(let i=0;i<e;i++){let e=G(`i`,`fm-cf`);y_(e,`--x`,`${Math.random()*100}%`),y_(e,`--dx`,`${Math.round((Math.random()-.5)*160)}px`),y_(e,`--r`,`${Math.round(360+Math.random()*900)}deg`),y_(e,`--d`,`${(n?1+Math.random()*.7:1.8+Math.random()*1.6).toFixed(2)}s`),y_(e,`--c`,t[i%t.length]),e.style.animationDelay=`${(Math.random()*.4).toFixed(2)}s`,r.appendChild(e),setTimeout(()=>e.remove(),n?2400:3800)}}function k(e,t,n=14,r=90){for(let i=0;i<n;i++){let a=G(`span`,`fm-burst`,t),o=i/n*Math.PI*2+Math.random()*.5,s=r*(.55+Math.random()*.6);y_(a,`--dx`,`${Math.round(Math.cos(o)*s)}px`),y_(a,`--dy`,`${Math.round(Math.sin(o)*s*.85-10)}px`),e.appendChild(a),setTimeout(()=>a.remove(),1200)}}let te=e=>{let t=e&&e.getBoundingClientRect?e.getBoundingClientRect():{left:0,top:0,width:0,height:0},n=E.getBoundingClientRect?E.getBoundingClientRect():{left:0,top:0};return{x:t.left-n.left+t.width/2,y:t.top-n.top+t.height/2}};function ne(e,t,n,r,i){if(!e||!t){i&&i();return}let a=te(e),o=te(t);for(let e=0;e<r;e++){let t=G(`span`,`fm-fly`,n);t.style.left=`${Math.round(a.x+(Math.random()-.5)*30)}px`,t.style.top=`${Math.round(a.y+(Math.random()-.5)*20)}px`,y_(t,`--dx`,`${Math.round(o.x-a.x)}px`),y_(t,`--dy`,`${Math.round(o.y-a.y)}px`),t.style.animationDelay=`${e*55}ms`,E.appendChild(t),setTimeout(()=>t.remove(),900+e*55+80)}setTimeout(()=>{i&&i()},780+r*55)}function re(e,t,n,r){let i=G(`div`,`${r||`fm-pill`} ${t||``}`.trim()),a=$n(G(`span`,`ico`),e),o=G(`span`,`num`,`0`);K(i,a,o),n&&i.appendChild(q(`fm-plus`,`+`,n,`Ekle`));let s=0,c=0;return{el:i,num:o,set(e,t){let n=s;if(s=e,h&&c&&typeof cancelAnimationFrame==`function`&&cancelAnimationFrame(c),!t||n===e||!h){o.textContent=m_(e);return}i.classList.remove(`bump`),i.offsetWidth,i.classList.add(`bump`);let r=performance.now(),a=t=>{let i=Math.min(1,(t-r)/450);o.textContent=m_(Math.round(n+(e-n)*(1-(1-i)**3))),i<1&&(c=requestAnimationFrame(a))};c=requestAnimationFrame(a)}}}let ie=[],ae=!1,oe=!1,se=new Map,ce=new Set;function le(){if(oe||!ie.length)return;oe=!0;let e=ie.shift(),t=G(`div`,`fm-toast ${e.kind||``}`.trim());e.menuOnly&&t.setAttribute(`data-menu`,`1`);let n=G(`div`,`tb`);K(n,G(`div`,`tt`,e.title),e.sub?G(`div`,`ts`,e.sub):null),K(t,G(`div`,`ti`,e.icon||`🏆`),n),T.appendChild(t),t.offsetWidth,e.onTap&&(t.classList.add(`tap`),t.addEventListener(`click`,()=>{try{e.onTap()}catch{}t.remove(),oe=!1,le()})),t.classList.add(`on`),setTimeout(()=>{t.classList.remove(`on`),setTimeout(()=>{t.isConnected&&(t.remove(),oe=!1,le())},380)},e.ms||2700)}function ue(e){if(e&&e.title){if(/^Yeni damga/.test(e.title)){let t=`${e.title}|${e.sub||``}`;if(ce.has(t))return;ce.add(t)}ie.length>=4&&ie.splice(1,1),ie.push(e),le()}}function de(e,t){if(!e)return;let n=Date.now();if(se.has(e.id)&&n-se.get(e.id)<4e3)return;se.set(e.id,n);let r=w_(t&&t.reward?t.reward:e.reward);ue({icon:e.icon||`🏆`,title:`🏆 ${e.name}`,sub:t&&t.auto?`${r?`${r} · `:``}SIR BULUNDU!`:r?`${r} · ÖDÜL BAŞARIMLAR'DA`:``,kind:e.secret?`egg`:``}),_&&Ht()}function fe(e){let t=y;if(t){y=null;for(let e of t.timers)clearInterval(e),clearTimeout(e);t.el.remove(),f.onFrozen?.(!1),t.onClose&&t.onClose(),!e&&_&&Ht()}}function pe({id:e,title:t,sub:r=``,pills:i=[`coins`],tabs:a=null,onTab:o=null,raw:c=!1}){p(`open`),fe(!0);let l=G(`div`,`fm-ov fm-p-${e}`);l.setAttribute(`role`,`dialog`),l.setAttribute(`aria-modal`,`true`),l.setAttribute(`aria-label`,t);let u={id:e,el:l,timers:[],pills:{},onClose:null,list:null,body:null,setSub:null,refreshPills:null,tab:0},d=G(`div`,`fm-head`),m=G(`div`,`fm-titles`),h=G(`div`,`fm-sub`,r);K(m,G(`div`,t.length>11?`fm-title long`:`fm-title`,t),h),u.setSub=e=>{h.textContent=e};let g=G(`div`,`fm-pills`);if(i.includes(`coins`)&&(u.pills.coins=re(`❄️`),K(g,u.pills.coins.el)),i.includes(`crystals`)&&(u.pills.crystals=re(`💎`,`cr`),K(g,u.pills.crystals.el)),u.refreshPills=e=>{u.pills.coins&&u.pills.coins.set(D(),e),u.pills.crystals&&u.pills.crystals.set(n.crystals,e)},u.refreshPills(!1),K(d,m,q(`fm-x`,`✕`,()=>{p(`close`),fe()},`Kapat`)),g.firstChild&&d.appendChild(g),K(l,d),a){let e=G(`div`,`fm-tabs`),t=a.map((e,n)=>q(`fm-tab${n===0?` on`:``}`,e,()=>{u.tab!==n&&(u.tab=n,t.forEach((e,t)=>e.classList.toggle(`on`,t===n)),p(`click`),u.body&&(u.body.scrollTop=0),o&&o(n))}));K(e,...t),K(l,e)}let _=G(`div`,`fm-body`),v=G(`div`,`fm-list`);return c||_.appendChild(v),_.addEventListener(`touchmove`,e=>e.stopPropagation(),{passive:!0}),K(l,_),u.body=_,u.list=v,s.appendChild(l),y=u,f.onFrozen?.(e!==`village`),u}function me(){p(`click`);let e=pe({id:`daily`,title:`GÜNLÜK ÖDÜL`,pills:[`coins`,`crystals`]}),t=!1,r=null,i=null;function a(e,t){let i=n.dailyReward(e),a=e<=(t.available?t.day-1:t.day)?`claimed`:t.available&&e===t.day?`today`:`locked`,o=G(`div`,`fm-dcard ${a}${e===7?` big`:``}`),s=G(`div`,e===7?`fm-dinfo`:``),c=G(`div`,`dl`,e===7?`GÜN 7 · BÜYÜK ÖDÜL`:`GÜN ${e}`),l,u;i.skin||i.trail?(l=G(`div`,`di`),l.appendChild(T_(i.skin?`skin`:`trail`,i.skin||i.trail)),u=G(`div`,`dn`,i.skin?b_(Nn,i.skin):b_(An,i.trail))):(l=G(`div`,`di`,e>=6?`❄️❄️`:`❄️`),u=G(`div`,`dv`,`+${m_(i.coins)}`));let d=i.crystals?G(`div`,`dx`,`+💎 ${i.crystals}`):null,f=G(`div`,`dst`,a===`claimed`?`✓`:a===`today`?`AL!`:`🔒`);return e===7?(K(s,c,u,d),K(o,l,s,f)):K(o,c,l,u,d,f),a===`today`&&(r=o),o}function o(){let c=n.daily();v_(e.list),r=null,i=null,e.setSub(c.streak>0?`🔥 SERİ ${c.streak} GÜN`:`HER GÜN GEL, KAZAN`);let l=null;try{l=n.holiday()}catch{l=null}if(l&&!l.claimed){let t=q(`fm-btn big green`,`${l.emoji} ${l.name}: AL ${w_({coins:l.coins})}`,()=>{let r=n.claimHoliday();if(!r){o();return}if(p(`reward`),f.onReward)try{f.onReward(`holiday`,r)}catch{}ee(40),ne(t,e.pills.coins&&e.pills.coins.el,`❄️`,8,()=>e.refreshPills(!0)),setTimeout(()=>{y===e&&o(),_&&Ht()},900)});e.list.appendChild(t),e.list.appendChild(G(`div`,`fm-note`,l.msg))}let u=G(`div`,`fm-streak`),d=G(`div`,`fl`,c.streak>0?`🔥`:`🌱`),m=G(`div`,``);K(m,G(`div`,`st`,c.streak>0?`${c.streak} günlük seri!`:`Serini başlat!`)),K(m,G(`div`,`sd`,c.grace?`Bir günü kaçırdın ama seri bozulmadı. Bu hoşgörü günü!`:`Bir gün atlarsan seri bozulmaz. İki gün atlarsan sıfırlanır.`)),K(u,d,m),e.list.appendChild(u);let h=G(`div`,`fm-dgrid`);for(let e=1;e<=7;e++)h.appendChild(a(e,c));if(e.list.appendChild(h),c.available)i=q(`fm-btn big glow`,`ÖDÜLÜ AL!`,s),e.list.appendChild(i);else{let r=G(`div`,`fm-cd`),i=G(`span`,``,`SONRAKİ ÖDÜL`),a=G(`b`,``,__(c.nextInMs));K(r,i,a),e.list.appendChild(r);let s=setInterval(()=>{let r=n.daily();if(r.available){clearInterval(s),y===e&&!t&&o();return}a.textContent=__(r.nextInMs)},1e3);e.timers.push(s)}}function s(){if(t)return;let a=n.claimDaily();if(!a){o();return}if(t=!0,p(`reward`),f.onReward)try{f.onReward(`daily`,a)}catch{}let s=r||i;a.coins&&ne(s,e.pills.coins&&e.pills.coins.el,`❄️`,9,()=>e.refreshPills(!0)),a.crystals&&ne(s,e.pills.crystals&&e.pills.crystals.el,`💎`,Math.min(6,2+a.crystals),()=>e.refreshPills(!0)),(a.skin||a.trail)&&ue({icon:`👕`,title:`YENİ EŞYA!`,sub:a.skin?b_(Nn,a.skin):b_(An,a.trail),kind:`gold`}),ee(a.skin||a.trail?70:36),r&&r.classList.add(`fm-popc`);let c=setTimeout(()=>{t=!1,y===e&&(o(),e.refreshPills(!0)),_&&Ht()},1150);e.timers.push(c)}return o(),e}function he(e){return e.coins?[`❄️`,`+`+e.coins]:e.crystals?[`💎`,`+`+e.crystals]:e.boxes?[`🎁`,`Kutu x`+e.boxes]:e.trail?[`✨`,b_(An,e.trail)]:[`👕`,b_(Nn,e.skin)]}function ge(){p(`click`);let e=pe({id:`season`,title:`SEZON: `+t(n.season().name||`Kış`).toLocaleUpperCase(i()===`en`?`en`:`tr-TR`),pills:[`coins`,`crystals`]}),r=()=>{let t=n.season();e.setSub(`🧣 ${t.tokens} · Ödül ${t.claimed}/${t.total} · ${t.daysLeft} gün kaldı`),v_(e.list);let i=t.tiers.find(e=>e.state===`locked`),a=i&&t.tiers[i.n-2]?t.tiers[i.n-2].need:0,o=i?Math.min(1,(t.tokens-a)/Math.max(1,i.need-a)):1,s=G(`div`,`fm-seabar`),c=G(`i`);c.style.width=Math.round(o*100)+`%`,s.appendChild(c);let l=xe;if(l&&l.mut){e.list.appendChild(G(`div`,`fm-sec`,`BU HAFTANIN RUSH'I`));let t=G(`div`,`fm-row fm-td-row`);K(t,G(`div`,`fm-aico`,l.mut.icon),K(G(`div`,`fm-amid`),G(`div`,`fm-an`,l.mut.name),G(`div`,`fm-ad`,l.mut.desc)),q(`fm-btn sm`,`OYNA`,()=>{fe(!0),p(`confirm`),Xe(`endless`)})),e.list.appendChild(t)}e.list.appendChild(G(`div`,`fm-sec`,i?`SONRAKİ ÖDÜL: ${t.tokens}/${i.need} 🧣`:`TÜM ÖDÜLLER TAMAM!`)),e.list.appendChild(s),e.list.appendChild(G(`div`,`fm-sec`,`Her mod sezonu doldurur: Rush eşarpları, ÇIĞ ve MACERA yıldızları, ARENA sıralaması. Sezon bitince yeni tema gelir.`));let u=G(`div`,`fm-seatrack`);for(let i of t.tiers){let[t,a]=he(i),o=G(`div`,`fm-seacard ${i.state===`ready`?`ready`:i.state===`claimed`?`claimed`:`lk`}`);K(o,G(`div`,`sn`,`#`+i.n),G(`div`,`si`,t),G(`div`,`sn`,a),G(`div`,`sn`,i.state===`claimed`?`✓`:`🧣 ${i.need}`)),i.state===`ready`&&o.appendChild(q(`sb`,`AL!`,()=>{n.seasonClaim(i.n)&&(p(`confirm`),ee(30),ue({icon:t,title:`SEZON ÖDÜLÜ`,sub:a,kind:`gold`,ms:1800}),e.refreshPills(!0),r(),Ht())})),u.appendChild(o)}e.list.appendChild(u)};if(r(),!xe)try{xe=Ag(),r()}catch{}}function _e(){p(`click`);let e=pe({id:`pass`,title:`KIŞ PASAPORTU`,pills:[`coins`]}),r=n.stamps();e.setSub(`${r.filter(e=>e.got).length}/${r.length} DAMGA`);let i=G(`div`,`fm-stamps`);for(let e of r)i.appendChild(K(G(`div`,`fm-stamp${e.got?` got`:``}`),G(`div`,`si`,e.got?e.icon:`❔`),G(`div`,`sn`,e.name),G(`div`,`sd`,e.desc)));let a=Gn.map(e=>({d:e,pr:n.progress(e.id)})),o=(e,n,r,i)=>{let a=G(`div`,`fm-shelf`),o=G(`div`,`fm-board`),s=G(`div`,`fm-shcap`,``);for(let e of n){let t=G(`div`,`fm-troph ${r}`,e.icon);t.title=e.name,t.addEventListener(`click`,()=>{s.textContent=e.name}),o.appendChild(t)}let c=(i||[]).slice(0,Math.max(3,Math.min(5,6-n.length))),l=e=>`🔒 ${t(e.name)}${e.desc?`: `+t(e.desc).replace(/^(?:YETİ RUSH|YETI RUSH|ÇIĞ|AVALANCHE|MACERA|ADVENTURE|ARENA)\s*[:·]\s*/i,``):``}`;for(let e of c){let t=G(`div`,`fm-troph lock ${r}`,e.icon);t.title=`${e.name} (kilitli)`,t.appendChild(G(`span`,`lk`,`🔒`)),t.addEventListener(`click`,()=>{s.textContent=l(e)}),o.appendChild(t)}return!n.length&&c.length&&(s.textContent=l(c[0])),!n.length&&!c.length&&o.appendChild(G(`div`,`fm-empty`,`Henüz yok...`)),K(a,G(`div`,`hd`,e),o,G(`div`,`fm-plank`),s),a};e.list.appendChild(G(`div`,`fm-note`,`ROZET RAFI`));let s=e=>/^ARENA/.test(e.desc)?`ARENA`:/^(ÇIĞ|Gece|Günün)/.test(e.desc)?`ÇIĞ`:/^MACERA/.test(e.desc)?`MACERA`:`YETİ RUSH`,c={},l={};for(let e of r){let t=e.got?c:l;(t[s(e)]=t[s(e)]||[]).push(e)}for(let t of[`YETİ RUSH`,`ÇIĞ`,`MACERA`,`ARENA`])e.list.appendChild(o(`${t} · ${(c[t]||[]).length} damga`,c[t]||[],`st`,l[t]||[]));let u=a.filter(e=>e.pr.done).map(e=>e.d);e.list.appendChild(o(`BAŞARIMLAR · ${u.length}/${a.length}`,u.slice(0,40),`ach`,a.filter(e=>!e.pr.done&&!e.d.secret).map(e=>e.d)));let d=a.filter(e=>!e.pr.done&&!e.d.secret&&e.pr.goal>1).sort((e,t)=>t.pr.value/t.pr.goal-e.pr.value/e.pr.goal).slice(0,3);if(d.length){e.list.appendChild(G(`div`,`fm-note`,`AÇILMAYA EN YAKIN 3`));for(let t of d){let n=G(`div`,`fm-row`),r=G(`div`,`fm-abar`),i=G(`div`,`fm-bar`),a=G(`i`);y_(a,`--p`,`${Math.round(t.pr.value/t.pr.goal*100)}%`),i.appendChild(a),K(r,i,G(`div`,`fm-bn`,`${m_(t.pr.value)}/${m_(t.pr.goal)}`)),K(n,G(`div`,`fm-aico`,t.d.icon),K(G(`div`,`fm-amid`),G(`div`,`fm-an`,t.d.name),G(`div`,`fm-ad`,t.d.desc),r)),e.list.appendChild(n)}}return e}function ve(e){try{let t=e.getBoundingClientRect(),n=s.getBoundingClientRect();for(let e=0;e<8;e++){let r=G(`div`,`fm-cfly`,`❄️`);r.style.left=`${t.left-n.left+t.width/2+(e-4)*8}px`,r.style.top=`${t.top-n.top+t.height/2}px`,r.style.animationDelay=`${e*60}ms`,s.appendChild(r),setTimeout(()=>r.remove(),1300+e*60)}}catch{}}function ye(){let t={daily:!1,holiday:!1,tasks:[],season:[],ach:[],village:!1,wheel:!1};try{t.daily=!!n.daily().available}catch{}try{let e=n.holiday();t.holiday=!(!e||e.claimed)}catch{}try{t.tasks=n.dailyTasks().tasks.filter(e=>e.done&&!e.claimed).map(e=>e.i)}catch{}try{t.season=n.season().tiers.filter(e=>e.state===`ready`).map(e=>e.n)}catch{}try{t.ach=Gn.filter(e=>{let t=n.progress(e.id);return t.done&&!t.claimed}).map(e=>e.id)}catch{}try{t.village=!!n.village().available}catch{}try{t.wheel=!!(!$t&&e.wheelSeen&&e.wheelSeen()&&e.wheelDay()!==n.today())}catch{}return t.count=+!!t.daily+ +!!t.holiday+t.tasks.length+t.season.length+t.ach.length+ +!!t.village+ +!!t.wheel,t.collectable=t.count-+!!t.wheel,t}function be(e,t){let r=ye(),i={coins:0,crystals:0,boxes:0,items:0,n:0},a=(e,t)=>{if(e&&(i.n++,i.coins+=e.coins|0,i.crystals+=e.crystals|0,i.boxes+=e.boxes|0,(e.skin||e.trail)&&i.items++,t&&f.onReward))try{f.onReward(t,e)}catch{}};try{r.daily&&a(n.claimDaily(),`daily`)}catch{}try{r.holiday&&a(n.claimHoliday(),`holiday`)}catch{}for(let e of r.tasks)try{a(n.claimDailyTask(e),`daily`)}catch{}for(let e of r.season)try{a(n.seasonClaim(e))}catch{}for(let e of r.ach)try{a(n.claimAchievement(e),`achievement`)}catch{}try{r.village&&(a(n.collectVillage()),f.onVillage?.())}catch{}if(!i.n){p(`error`);return}p(`reward`),ee(80);for(let t=0;t<3;t++)setTimeout(()=>ve(e),t*220);t&&t.pills.coins&&ne(e,t.pills.coins.el,`❄️`,12,()=>t.refreshPills(!0)),t&&t.pills.crystals&&i.crystals&&ne(e,t.pills.crystals.el,`💎`,Math.min(8,2+i.crystals),()=>t.refreshPills(!0));let o=[];i.coins&&o.push(`+${m_(i.coins)} ❄️`),i.crystals&&o.push(`+${i.crystals} 💎`),i.boxes&&o.push(`+${i.boxes} 🧩`),i.items&&o.push(`${i.items} yeni eşya`),ue({icon:`🎁`,title:`HEPSİ TOPLANDI!`,sub:o.join(` · `)||`${i.n} ödül`,kind:`gold`,ms:3e3})}let xe=null;function Se(){p(`click`);let t=pe({id:`today`,title:`BUGÜN`,pills:[`coins`,`crystals`]}),r=e=>t.list.appendChild(G(`div`,`fm-sec`,e)),a=(e,t)=>{let n=G(`div`,`fm-bar`),r=G(`i`);return y_(r,`--p`,`${Math.round(Math.max(0,Math.min(1,e/Math.max(1,t)))*100)}%`),n.appendChild(r),n},o=e=>()=>{e(),setTimeout(()=>{if(y===t){let e=t.body.scrollTop;l(),t.body.scrollTop=e}_&&Ht()},650)},s=(e,t,n,r,i)=>{let a=G(`div`,`fm-row fm-td-row`),o=K(G(`div`,`fm-amid`),G(`div`,`fm-an`,t));return n&&o.appendChild(G(`div`,`fm-ad`,n)),i&&o.appendChild(i),K(a,G(`div`,`fm-aico`,e),o,r),a},c=e=>()=>{let n=e();return n&&(p(`reward`),ee(30),ve(t.list),t.refreshPills(!0)),n};function l(){v_(t.list);let u=ye(),d=q(`fm-btn big${u.collectable?` glow`:``}`,u.collectable?`HEPSİNİ TOPLA (${u.collectable})`:`HEPSİ TOPLANDI ✓`,()=>{if(!ye().collectable){p(`error`);return}be(d,t),setTimeout(()=>{y===t&&l(),_&&Ht()},900)});u.collectable||(d.disabled=!0),t.list.appendChild(d),t.setSub(u.count?`${u.count} HAZIR`:`BUGÜN TAMAM`),r(`GÜNÜN KOŞULARI`);try{let r=null;try{r=JSON.parse(localStorage.getItem(`patpat.dailyRush`)||`null`)}catch{}let i=r&&r.dist>0&&r.key===f_()?r.dist:0,a=null;try{let t=e.runnerBest?e.runnerBest():0;t>=100&&(a=xn(e.runnerDc?e.runnerDc():null,mn(),t))}catch{}t.list.appendChild(s(`🏃`,`Günün Rush'ı`,a?`Hedef ${a.hit}/3 · Deneme ${a.n}/3`:i?`${Math.round(i)} m`:`Herkese aynı pist: bugün dene`,q(`fm-btn sm${i?``:` glow`}`,`OYNA`,()=>{fe(!0),p(`confirm`),f.onDailyRush&&f.onDailyRush()}))),f.onDaily&&e.cigDailyOpen&&e.cigDailyOpen()&&t.list.appendChild(s(`🏔`,`Günün Dağı`,v.dailyBest>0?`Rekor: ${g_(v.dailyBest)}`:`Her gün yeni bir dağ`,q(`fm-btn sm${v.dailyBest>0?``:` glow`}`,`OYNA`,()=>{fe(!0),p(`confirm`);try{n.setMode(`daily`)}catch{}f.onDaily()})))}catch{}r(`GÜNLÜK ÖDÜL`);try{let e=n.daily(),r=e.available?q(`fm-btn sm glow`,`AL`,o(c(()=>{let e=n.claimDaily();if(e&&f.onReward)try{f.onReward(`daily`,e)}catch{}return e}))):q(`fm-btn sm`,`AÇ`,()=>me());t.list.appendChild(s(e.streak>0?`🔥`:`🌱`,e.streak>0?`${e.streak} günlük seri`:`Serini başlat`,e.available?`Gün ${e.day}: ${w_(e.reward)}`:`Sonraki ödül ${Ee(e.nextInMs)} sonra`,r));let i=n.holiday();i&&!i.claimed&&t.list.appendChild(s(i.emoji||`🎉`,i.name,w_({coins:i.coins}),q(`fm-btn sm glow`,`AL`,o(c(()=>n.claimHoliday())))))}catch{}r(`GÜNLÜK GÖREVLER`);try{for(let e of n.dailyTasks().tasks){let r=e.claimed?G(`div`,`fm-ok`,`✓`):e.done?q(`fm-btn sm glow`,`AL`,o(c(()=>{let t=n.claimDailyTask(e.i);if(t&&f.onReward)try{f.onReward(`daily`,t)}catch{}return t}))):null;t.list.appendChild(s(e.icon,e.text,`Ödül: `+w_(e.reward),r,K(G(`div`,`fm-abar`),a(e.value,e.goal),G(`div`,`fm-bn`,e.goal>1?`${m_(e.value)}/${m_(e.goal)}`:e.done?`1/1`:`0/1`))))}}catch{}try{if(!qt(`season`))throw Error(`locked`);let e=n.season();r(`SEZON AVI`);let i=e.tiers.find(e=>e.state===`locked`),l=e.tiers.filter(e=>e.state===`ready`),u=l.length?q(`fm-btn sm glow`,`AL`,o(c(()=>{let e=null;for(let t of l){let r=n.seasonClaim(t.n);r&&(e=r)}return e}))):q(`fm-btn sm`,`AÇ`,()=>ge());t.list.appendChild(s(`🧣`,`Sezon ${e.claimed}/${e.total}`,i?`Sıradaki ödül: ${e.tokens}/${i.need} 🧣 · ${e.daysLeft}g kaldı`:`Tüm ödüller tamam!`,u,i?K(G(`div`,`fm-abar`),a(e.tokens,i.need)):null))}catch{}r(`ŞANS · KÖY`);try{let r=!(e.wheelSeen&&e.wheelSeen()&&e.wheelDay()!==n.today());t.list.appendChild(s(`🎡`,`ŞANS ÇARKI`,r?`Yarın yeniden çevir!`:`Günlük bedava çevirme hazır!`,r?null:q(`fm-btn sm glow`,`ÇEVİR`,()=>{fe(!0),cn(!1)})))}catch{}try{let e=n.village();t.list.appendChild(s(`📖`,`ALBÜM`,`Yuttukların burada birikir`,q(`fm-btn sm`,`AÇ`,()=>{fe(!0),f.onAlbum?.()}))),t.list.appendChild(s(`🏡`,`YETİ KÖYÜ`,e.available?`Köy vergisi: +${e.coins} ❄️`:`Bugün toplandı · yarın yine gel`,e.available?q(`fm-btn sm glow`,`TOPLA`,o(c(()=>{let e=n.collectVillage();return f.onVillage?.(),e}))):q(`fm-btn sm`,`AÇ`,()=>Fe())))}catch{}try{let e=n.letterHunt(),a=i()===`en`?e.wordEn:e.word;r(`GÜNÜN KELİMESİ`);let o=G(`div`,`fm-word fm-td-word`);e.found.forEach((t,n)=>o.appendChild(G(`div`,`fm-chip${t?` got`:n===e.nextLetter?` next`:``}`,t||n===e.nextLetter?a[n]:`?`))),t.list.appendChild(s(`🔤`,e.complete?`Bugün tamam!`:`${e.count}/${a.length} harf`,`Ödül: ${w_(e.reward)} · seri ${e.streakDay}/5`,q(`fm-btn sm`,`AÇ`,()=>Re()),o))}catch{}try{let e=n.nextAchievement();e&&(r(`YAKIN BAŞARIM`),t.list.appendChild(s(e.icon,e.name,e.desc,q(`fm-btn sm`,`AÇ`,()=>we()),K(G(`div`,`fm-abar`),a(e.value,e.goal),G(`div`,`fm-bn`,`${m_(e.value)}/${m_(e.goal)}`)))))}catch{}r(`DİĞER`);let m=G(`div`,`fm-td-more`);K(m,q(`fm-btn sm`,`🏆 Başarımlar`,()=>we()),q(`fm-btn sm`,`📜 Görevler`,()=>De()),qt(`season`)?q(`fm-btn sm`,`🧣 Sezon`,()=>ge()):null,q(`fm-btn sm`,`🎁 Günlük`,()=>me()),q(`fm-btn sm`,`🛂 Pasaport`,()=>_e()),q(`fm-btn sm`,`💪 GÜÇ`,()=>Oe())),t.list.appendChild(m)}return l(),t}function Ce(){p(`click`);let e=pe({id:`post`,title:`YETİ POSTASI`,pills:[`coins`]}),t=null;try{t=n.postcard()}catch{}if(!t)return e;e.setSub(t.available?`BUGÜNKÜ KART`:`BUGÜNÜN KARTI`);let r=K(G(`div`,`fm-card`),G(`div`,`st`,`YETİ POSTASI`),G(`div`,`yt`,`🦣`),G(`div`,`tx`,t.msg),G(`div`,`cp`,`🎟️ KUPON: +${t.coins} ❄️`));if(e.list.appendChild(r),t.available){let t=q(`fm-btn glow`,`KUPONU AL`,()=>{let e=null;try{e=n.openPostcard()}catch{}e&&(p(`confirm`),ee(40),ve(t),ue({icon:`✉️`,title:`+${e.coins} ❄️`,sub:`Yeti Postası kuponu`,kind:`gold`,ms:2200})),t.remove(),Ht()});e.list.appendChild(t)}else e.list.appendChild(G(`div`,`fm-note`,`Kupon alındı. Yarın yeni kart gelecek!`));return e}function we(){p(`click`);let e=pe({id:`ach`,title:`BAŞARIMLAR`,tabs:[`TÜMÜ`,`AÇIK`,`GİZLİ`],onTab:()=>a(),pills:[`coins`,`crystals`]}),t=e=>e.hint||`Gizli bir şey var...`;function r(e){let r=n.progress(e.id),a=e.secret&&!r.done,o=G(`div`,`fm-row${r.done?` done`:``}${r.claimed?` claimed`:``}${a?` secret`:``}`),s=G(`div`,`fm-aico`,a?`❓`:e.icon),c=G(`div`,`fm-amid`);if(K(c,G(`div`,`fm-an`,a?`???`:e.name),G(`div`,`fm-ad`,a?`İpucu: ${t(e)}`:e.desc)),!a&&e.goal>1){let e=G(`div`,`fm-abar`),t=G(`div`,`fm-bar`),n=G(`i`);y_(n,`--p`,`${Math.round(r.value/r.goal*100)}%`),t.appendChild(n),K(e,t,G(`div`,`fm-bn`,`${m_(r.value)}/${m_(r.goal)}`)),c.appendChild(e)}if(c.appendChild(G(`div`,`fm-ar`,a?`🎁 ???`:w_(e.reward))),K(o,s,c),r.done&&!r.claimed){let t=q(`fm-btn sm glow`,`AL`,()=>i(e,o,t));o.appendChild(t)}else r.claimed&&o.appendChild(G(`div`,`fm-ok`,`✓`));return o}function i(t,r,i){let o=n.claimAchievement(t.id);if(!o){a();return}if(p(`reward`),f.onReward)try{f.onReward(`achievement`,o)}catch{}o.coins&&ne(i,e.pills.coins.el,`❄️`,6,()=>e.refreshPills(!0)),o.crystals&&ne(i,e.pills.crystals.el,`💎`,3,()=>e.refreshPills(!0)),(o.skin||o.trail)&&ue({icon:`🎁`,title:`YENİ EŞYA!`,sub:o.skin?b_(Nn,o.skin):b_(An,o.trail),kind:`gold`}),r.classList.add(`fm-popc`);let s=e.body.scrollTop,c=setTimeout(()=>{y===e&&(a(),e.body.scrollTop=s)},700);e.timers.push(c)}function a(){v_(e.list);let t=n.unclaimedCount();try{t+=n.season().ready|0}catch{}try{t+=Math.max(0,n.stamps().filter(e=>e.got).length-(parseInt(localStorage.getItem(`patpat.stampsSeen`)||`0`,10)||0))}catch{}e.setSub(`${n.doneCount()}/${Gn.length} AÇIK${t?` · ${t} ÖDÜL BEKLİYOR`:``}`);let i=Gn.slice(),o=e=>n.progress(e.id);e.tab===1?i=i.filter(e=>o(e).done):e.tab===2&&(i=i.filter(e=>e.secret));let s=e=>{let t=o(e);return t.done&&!t.claimed?0:e.secret&&!t.done?3:t.claimed?2:1};i.sort((e,t)=>{let n=s(e),r=s(t);return n===r?n===1?o(t).value/o(t).goal-o(e).value/o(e).goal:0:n-r}),e.tab===0&&t>1&&e.list.appendChild(q(`fm-btn big green`,`HEPSİNİ AL (${t})`,()=>{p(`reward`);let t=0,r=0;for(let e of Gn){let i=n.progress(e.id);if(i.done&&!i.claimed){let i=n.claimAchievement(e.id);if(i&&(t+=i.coins||0,r+=i.crystals||0,f.onReward))try{f.onReward(`achievement`,i)}catch{}}}ee(40),t&&ne(e.body,e.pills.coins.el,`❄️`,10,()=>e.refreshPills(!0)),r&&ne(e.body,e.pills.crystals.el,`💎`,4,()=>e.refreshPills(!0));let i=setTimeout(()=>{y===e&&a()},700);e.timers.push(i)})),i.length||e.list.appendChild(G(`div`,`fm-note`,e.tab===1?`Henüz açık başarım yok. Oyna, kazan!`:`Burada bir şey yok.`));for(let t of i)e.list.appendChild(r(t));e.tab===2&&e.list.appendChild(G(`div`,`fm-note`,`🐇 ${n.stats().eggs}/${Un.length} sır bulundu. Menüde, oyunda, her yerde bir şeyler saklı...`))}return a(),e}function Te(){p(`click`);let a=pe({id:`settings`,title:`AYARLAR`,sub:`PATPAT v${t_}`,pills:[]});function o(e,t,n,r){let i=G(`div`,`fm-row`),a=q(`fm-sw${m()[n]?` on`:``}`,``,()=>{let e=!m()[n];try{r&&r(e)}catch{}p(`toggle`),a.classList.toggle(`on`,!!m()[n])},t);return a.setAttribute(`role`,`switch`),a.setAttribute(`aria-checked`,String(!!m()[n])),K(i,G(`div`,`fm-aico`,e),G(`div`,`fm-tgl`,t),a),i}K(a.list,o(`🔊`,`SES`,`sound`,f.onSound),o(`🎵`,`MÜZİK`,`music`,f.onMusic),o(`📳`,`TİTREŞİM`,`haptics`,f.onHaptics));let s=G(`div`,`fm-row`),c=q(`fm-btn blue`,i()===`en`?`🇬🇧 English`:`🇹🇷 Türkçe`,()=>{p(`toggle`),r(i()===`en`?`tr`:`en`)});K(s,G(`div`,`fm-aico`,i()===`en`?`🇬🇧`:`🇹🇷`),G(`div`,`fm-tgl`,`DİL`),c),a.list.appendChild(s);let l=G(`div`,`fm-row`),u=G(`div`,`fm-tgl`,`GÖRÜNÜM`),d=q(`fm-btn blue`,`Görünüm: ${m().visualName}`,()=>{let e;try{e=f.onVisualCycle?f.onVisualCycle():null}catch{e=null}p(`toggle`),d.textContent=`Görünüm: ${e||m().visualName}`});K(l,G(`div`,`fm-aico`,`🖼️`),u,d),a.list.appendChild(l);let h=G(`div`,`fm-row`),g=q(`fm-btn blue`,`KOPYALA`,async()=>{p(`click`);let e=!1;try{e=await qn.copyText(qn.errorLogText(t_))}catch{e=!1}ue({icon:e?`📋`:`⚠️`,title:e?`Hata kaydı kopyalandı`:`Kopyalanamadı`,sub:e?`Geliştiriciye gönderebilirsin`:``,ms:2200})});K(h,G(`div`,`fm-aico`,`🐞`),G(`div`,`fm-tgl`,`Hata bildir`),g),a.list.appendChild(h),a.list.appendChild(G(`div`,`fm-sec`,`KAYIT`));let _=G(`textarea`,`fm-code`);_.setAttribute(`aria-label`,`Kayıt kodu`),_.spellcheck=!1,_.style.display=`none`,_.addEventListener(`touchmove`,e=>e.stopPropagation(),{passive:!0});let v=G(`div`,`fm-row`);K(v,G(`div`,`fm-aico`,`📤`),G(`div`,`fm-tgl`,`KAYDI AKTAR`),q(`fm-btn blue`,`KOPYALA`,async()=>{p(`click`);let e=``;try{e=un()}catch{e=``}_.value=e,_.readOnly=!0,_.style.display=``,_.select?.();let t=!1;try{t=!!e&&await qn.copyText(e)}catch{t=!1}ue({icon:t?`📋`:`📤`,title:t?`Kayıt kodu kopyalandı`:`Kodu seç ve kopyala`,sub:`Yeni telefonda AYARLAR > KAYDI YÜKLE`,ms:2600})}));let y=G(`div`,`fm-row`);K(y,G(`div`,`fm-aico`,`📥`),G(`div`,`fm-tgl`,`KAYDI YÜKLE`),q(`fm-btn blue`,`YAPIŞTIR`,async()=>{if(p(`click`),_.style.display===`none`||_.readOnly){_.readOnly=!1,_.value=``,_.style.display=``;try{_.value=await navigator.clipboard?.readText?.()||``}catch{}if(_.placeholder=t(`Kayıt kodunu buraya yapıştır`),_.focus(),!_.value)return}let e=_.value.trim();if(!e){p(`error`);return}Be(`KAYDI YÜKLE`,`Bu telefondaki ilerleme silinip koddaki kayıt yüklenecek. Emin misin?`,`YÜKLE`,()=>{let t=ln(e);t.ok||(p(`error`),ue({icon:`⚠️`,title:`Kod geçersiz`,sub:t.error===`checksum`?`Kod eksik ya da bozuk kopyalanmış`:`Bu bir PATPAT kayıt kodu değil`,ms:2600}))})})),K(a.list,v,y,_,G(`div`,`fm-note`,`Kod sadece sende kalır: hiçbir yere gönderilmez.`)),a.list.appendChild(G(`div`,`fm-sec`,`İSTATİSTİKLER`));let b=n.stats(),x=[[`SEVİYE`,b.level],[`TOPLAM KOŞU`,m_(b.runs)],[`EN UZUN KOŞU`,h_(b.bestDistance)],[`TOPLAM MESAFE`,h_(b.totalDistance)],[`YUTULAN`,m_(b.swallowed)],[`SONSUZ REKORU`,g_(e&&e.cigEndlessBest?e.cigEndlessBest().tons:0)],[`KIRILAN ENGEL`,m_(b.smashed)],[`KIL PAYI`,m_(b.closeCalls)],[`TOPLANAN TON`,g_(b.totalTons)],[`YILDIZ`,`⭐ ${b.stars}`],[`BAŞARIM`,`${b.achievements}/${b.achievementsTotal}`],[`SIRLAR`,`${b.eggs}/${b.eggsTotal}`],[`ÇARPAN`,`x${b.multiplier}`],[`GÖREV SETİ`,m_(b.missionSets)],[`MACERA`,`⭐ ${b.campaignStars}/300`],[`BÖLÜM`,`${b.campaignCleared}/100`],[`KASABA`,`${e&&e.cigCleared?e.cigCleared():0}/40`],[`KOSTÜM`,`${Nn.filter(t=>e.isOwned(`skin`,t.id)).length}/${Nn.length}`],[`KARTPOSTAL`,(()=>{try{let e=n.cards();return`${e.n}/${e.total}`}catch{return`0/18`}})()],[`ÇIĞ ⭐`,`⭐ ${e&&e.cigLvTotalStars?e.cigLvTotalStars():0}/120`]],S=G(`div`,`fm-stats`);for(let[e,t]of x)K(S,K(G(`div`,`fm-stat`),G(`b`,``,String(t)),G(`span`,``,e)));a.list.appendChild(S);let C=G(`div`,`fm-credits`);C.appendChild(G(`div`,``,`3D modeller: Kenney (kenney.nl) — CC0 · Ses efektleri: Kenney, rubberduck (OpenGameArt) — CC0 · Müzik ve kod: PATPAT ekibi`)),C.appendChild(G(`div`,``,`Görseller PATPAT için yapay zekâ ile üretildi · Modeller PATPAT için Blender’da yapıldı`)),C.appendChild(G(`em`,``,`PATPAT v${t_}`));let w=G(`a`,`fm-priv`,`Gizlilik Politikası`);w.href=n_,w.target=`_blank`,w.rel=`noopener noreferrer`,w.addEventListener(`click`,()=>p(`click`)),C.appendChild(w);let T=G(`div`,`fm-lic`);T.style.display=`none`;for(let[e,t]of l_)K(T,G(`b`,``,e),G(`span`,``,t));K(T,G(`b`,``,`MIT`),G(`span`,``,u_));let E=q(`fm-priv fm-licbtn`,`Açık kaynak lisansları`,()=>{if(p(`click`),T.style.display=T.style.display===`none`?``:`none`,E.setAttribute(`aria-expanded`,String(T.style.display!==`none`)),T.style.display!==`none`)try{T.scrollIntoView({block:`nearest`})}catch{}});return E.setAttribute(`aria-expanded`,`false`),C.appendChild(E),C.appendChild(T),a.list.appendChild(C),a}let Ee=e=>{let t=Math.max(0,Math.ceil(e/6e4));return`${Math.floor(t/60)} sa ${t%60} dk`};function De(){p(`click`);let t=pe({id:`missions`,title:`GÖREVLER`,pills:[`coins`,`crystals`]});function r(){v_(t.list);let i=n.multiplier(),a=n.maxMultiplier();t.setSub(`SET #${n.missionSetsDone()+1}`);let o=G(`div`,`fm-multbig`),s=G(`div`,`fm-mult`,`x${i}`),c=G(`div`,``);K(c,G(`div`,`mt`,`KALICI SKOR ÇARPANI`)),K(c,G(`div`,`ms`,i>=a?`Maksimum çarpana ulaştın!`:`3 görevi bitir, çarpan x${i+1} olsun. En fazla x${a}. Skorun her zaman bu çarpanla çarpılır.`)),K(o,s,c),t.list.appendChild(o),n.missions().forEach((e,i)=>{let a=G(`div`,`fm-row fm-mrow${e.done?` done`:``}`),o=G(`div`,`fm-amid`);K(o,G(`div`,`fm-an`,e.text));let s=G(`div`,`fm-abar`),c=G(`div`,`fm-bar`),l=G(`i`);if(y_(l,`--p`,`${Math.round(e.value/e.goal*100)}%`),c.appendChild(l),K(s,c,G(`div`,`fm-bn`,`${m_(e.value)}/${m_(e.goal)}`)),o.appendChild(s),K(a,G(`div`,`fm-aico`,e.icon),o),e.done)a.appendChild(G(`div`,`fm-ok`,`✓`));else{n.skipCost();let e=q(`fm-skip`,``,()=>{if(!n.skipMission(i)){e.classList.add(`fm-shake`),p(`error`),setTimeout(()=>e.classList.remove(`fm-shake`),340);return}p(`confirm`),t.refreshPills(!0),r()},`Görevi değiştir`);K(e,G(`b`,``,`↻`),document.createTextNode(`💎 1`)),a.appendChild(e)}t.list.appendChild(a)});let l=n.missionSetReward();t.list.appendChild(G(`div`,`fm-note`,`SET ÖDÜLÜ: ${w_(l)}`));let u=n.unclaimedCount(),d=(e,n,r,i,a,o)=>{let s=G(`div`,`fm-row`);K(s,G(`div`,`fm-aico`,e),K(G(`div`,`fm-amid`),G(`div`,`fm-an`,n),G(`div`,`fm-ad`,r)),q(`fm-btn sm${a?` glow`:``}`,i,o)),t.list.appendChild(s)};d(`🏆`,`Başarımlar`,`${n.doneCount()}/${Gn.length} açık${u?` · ${u} ödül seni bekliyor`:``}`,u?`AL`:`AÇ`,u>0,()=>we());{let e=n.stamps();d(`🛂`,`Kış Pasaportu`,`${e.filter(e=>e.got).length}/${e.length} damga`,`AÇ`,!1,()=>_e())}let m=n.letterHunt();d(`🔤`,`Günün kelimesi`,m.complete?`Bugün tamam!`:`${m.count}/${m.word.length} harf · koşarken harfleri topla`,`AÇ`,!1,()=>Re()),d(`⚡`,`Güçlendirmeler`,`Kar tanesiyle kalıcı güçlen`,`GÜÇ`,!1,()=>Oe()),f.onDaily&&d(`🏔️`,`Günün Dağı #${v.dailyNum}`,e.cigDailyOpen()?v.dailyBest>0?`Rekorun: ${g_(v.dailyBest)}`:`Bugünün özel dağı`:`DAĞ 3'ü bitirince açılır`,e.cigDailyOpen()?`OYNA`:`🔒`,!1,()=>{if(!e.cigDailyOpen()){ue({icon:`🔒`,title:`Günün Dağı için DAĞ 3'ü bitir`,ms:1800});return}fe(!0);try{n.setMode(`daily`)}catch{}f.onDaily()})}return r(),t}function Oe(t){p(`click`);let r=[...In,{id:`perm`,name:`KALICI`,icon:`🏔️`,ids:[]}],i=pe({id:`up`,title:`GÜÇ`,sub:`KALICI GÜÇLENME`,pills:[`coins`,`crystals`],tabs:r.map(e=>`${e.icon} ${e.name}`),onTab:()=>u()}),a=(e,t)=>e.durations?`${String(t).replace(`.`,`,`)} sn`:e.id===`flakes`||e.id===`xp`?`×${t}`:e.id===`topSize`?`+${t.toFixed(2)} kademe`:e.id===`topMagnet`?`+${t.toFixed(2)} m`:e.id===`topMelt`?`-${Math.round(t*100)}%`:`+${Math.round(t*100)}%`,o=e=>{e.classList.add(`fm-shake`),p(`error`),setTimeout(()=>e.classList.remove(`fm-shake`),340)},s=null;function c(e){let t=n.upgradeLevel(e.id),r=n.upgradeCost(e.id),c=e.durations||e.values,l=G(`div`,`fm-row fm-up`);l.dataset.up=e.id;let d=G(`div`,`fm-amid`);K(d,G(`div`,`fm-an`,e.name),G(`div`,`fm-ad`,e.desc),G(`div`,`fm-ar`,t<5?`${a(e,c[t])} → ${a(e,c[t+1])}`:`${a(e,c[t])} (en yüksek)`));let m=G(`div`,`fm-pips`);for(let e=0;e<5;e++)m.appendChild(G(`i`,e<t?`on`:``));if(m.appendChild(G(`b`,`fm-pn`,`${t}/5`)),d.appendChild(m),s&&s.id===e.id&&d.firstChild.appendChild(G(`span`,`fm-bb`,`EN İYİ ALIM`)),K(l,$n(G(`div`,`fm-aico`),e.icon),d),r===null)l.appendChild(q(`fm-btn sm on`,`MAKS ✓`));else{let t=O(r),a=D()>=t,s=q(`fm-btn${a?``:` poor`}`,`❄️ ${m_(t<r?t:r)}`,()=>{if(!a||!n.buyUpgrade(e.id)){o(s);return}if(p(`confirm`),f.onReward)try{f.onReward(`upgrade`,{upgrade:e.id})}catch{}i.refreshPills(!0),u(),ee(14)});t<r&&s.prepend(G(`s`,`fm-was`,m_(r))),l.appendChild(s)}return l}function l(t,n){let r=e.permCost?e.permCost(t.id):null,a=G(`div`,`fm-row fm-up`),s=G(`div`,`fm-amid`),c=G(`div`,`fm-pips`);for(let e=0;e<5;e++)c.appendChild(G(`i`,e<n?`on`:``));if(c.appendChild(G(`b`,`fm-pn`,`${n}/5`)),K(s,G(`div`,`fm-an`,t.name),G(`div`,`fm-ad`,t.desc),c),K(a,$n(G(`div`,`fm-aico`),t.icon),s),r==null)a.appendChild(q(`fm-btn sm on`,`MAKS ✓`));else{let n=O(r),s=D()>=n,c=q(`fm-btn${s?``:` poor`}`,`❄️ ${m_(n<r?n:r)}`,()=>{if(!s||!e.buyPerm(t.id,r)){o(c);return}p(`confirm`),i.refreshPills(!0),u(),ee(14)});n<r&&c.prepend(G(`s`,`fm-was`,m_(r))),a.appendChild(c)}return a}function u(){v_(i.list);let t=r[i.tab]||r[0];if(t.id===`perm`){let t=e.perm?e.perm():{};for(let e of qg)i.list.appendChild(l(e,Math.min(5,t[e.id]||0)));return}s=null;try{let e=ke();e&&e.afford&&(s=e)}catch{}for(let e of t.ids){let t=Ln.find(t=>t.id===e)||zn.find(t=>t.id===e);t&&i.list.appendChild(c(t))}if(t.id===`power`){let e=G(`div`,`fm-row fm-up sled`),t=G(`div`,`fm-amid`);K(t,G(`div`,`fm-an`,`KIZAK · 🛷 ${n.sleds()}`),G(`div`,`fm-ad`,`Bir çarpışmayı affeder. Koşuda çift dokunarak kullan.`)),K(e,G(`div`,`fm-aico`,`🛷`),t);let r=O(Vn.price),a=D()>=r,s=q(`fm-btn blue${a?``:` poor`}`,`${Vn.count}'LÜ ❄️ ${m_(r)}`,()=>{if(!a||!n.buySled(1)){o(s);return}p(`confirm`),i.refreshPills(!0),u()});e.appendChild(s),i.list.appendChild(e),i.list.appendChild(G(`div`,`fm-note`,`💎 Kristal: devam etmek için (her seferinde 2 katı). Şu an: ${n.crystals}`))}if(t.id===`gain`&&qn.rewardedAvailable()){let e=G(`div`,`fm-row fm-up`);K(e,G(`div`,`fm-aico`,`🎁`),K(G(`div`,`fm-amid`),G(`div`,`fm-an`,`BEDAVA SANDIK`),G(`div`,`fm-ad`,`Kısa bir reklam izle, bir sandık kazan.`))),e.appendChild(q(`fm-btn blue`,`📺 İZLE`,()=>{qn.rewarded(`chest`).then(e=>{e&&(n.addBoxes(1),p(`reward`),ee(30),_&&Ht(),u())}).catch(()=>{})})),i.list.appendChild(e)}}let d=0;try{let e=ke();e&&e.afford&&(d=e.tab)}catch{}if(t&&(d=Math.max(0,In.findIndex(e=>e.ids.includes(t)))),u(),d>0){let e=i.el.querySelectorAll(`.fm-tab`);e[d]&&e[d].click()}if(t){let e=i.list.querySelector(`[data-up="${t}"]`);e&&(e.classList.add(`fm-hl`),e.scrollIntoView({block:`center`}))}return i}function ke(){let e=null;if(In.forEach((t,r)=>{for(let i of t.ids){let t=n.upgradeCost(i);t!==null&&(!e||t<e.cost)&&(e={id:i,tab:r,cost:t})}}),!e)return null;e.price=O(e.cost),e.have=D(),e.afford=e.have>=e.price;let t=zn.find(t=>t.id===e.id)||Ln.find(t=>t.id===e.id);return e.name=t?t.name:``,e.icon=t?t.icon:`⚡`,e.desc=t&&t.desc?t.desc:``,e}let A=Oe,Ae={map:[`🗺️`,`MACERA AÇILDI!`,`Bölüm bölüm haritada ilerle, yıldız topla.`],cig:[`⛰️`,`ÇIĞ AÇILDI!`,`Büyü ve dağın dibindeki kasabayı yık.`],daily:[`🎁`,`GÜNLÜK ÖDÜL AÇILDI!`,`Her gün gir, seri yaptıkça ödül büyür.`],arena:[`⚔️`,`ARENA AÇILDI!`,`Botlara karşı dev haritada büyü.`],season:[`🧣`,`SEZON AÇILDI!`,`Haftalık Rush ve sezon ödülleri burada.`]};function je(e){He();let t=[];try{t=n.pendingLevelUps()}catch{t=[]}if(!t.length){if(e)try{e()}catch{}return null}p(`open`);let r=G(`div`,`fm-boxov fm-lvup`);r.setAttribute(`role`,`dialog`),r.setAttribute(`aria-modal`,`true`),r.setAttribute(`aria-label`,`Seviye atladın`),s.appendChild(r),x=r;let i=!1,a=()=>{if(!i&&(i=!0,He(),_&&Ht(),e))try{e()}catch{}};function o(){let e=[];try{e=n.pendingLevelUps()}catch{e=[]}if(!e.length){a();return}let t={coins:0,crystals:0},i={},s=[],c=[];for(let{reward:n}of e)t.coins+=n.coins|0,t.crystals+=n.crystals|0,n.shard&&(i[n.shard.id]=(i[n.shard.id]||0)+n.shard.n),n.unlock&&Ae[n.unlock]&&s.push(Ae[n.unlock]),n.milestone&&c.push(n.milestone);let l=e[0].level-1,u=e[e.length-1].level;v_(r),K(r,G(`div`,`fm-boxt fm-ol`,`SEVİYE ATLADIN!`),G(`div`,`fm-lvbig fm-ol`,e.length>1?`SEVİYE ${l} → ${u}`:`SEVİYE ${u}`));for(let[e,t,n]of s.slice(0,2))r.appendChild(K(G(`div`,`fm-rcard rare`),G(`div`,`ri`,e),G(`div`,`rt`,t),G(`div`,`rs`,n)));for(let e of c.slice(0,2))r.appendChild(K(G(`div`,`fm-rcard rare`),G(`div`,`ri`,e.type===`village`?`🏡`:e.type===`arena`?`🗺️`:`✨`),G(`div`,`rt`,e.name),G(`div`,`rs`,`YENİ!`)));let d=Object.keys(i);if(d.length){let e=G(`div`,`fm-rcard`),t=G(`div`,`ri`);t.appendChild(T_(`skin`,d[0])),K(e,t,G(`div`,`rt`,d.map(e=>b_(Nn,e)).slice(0,3).join(`, `)),G(`div`,`rs`,`🧩 +${d.reduce((e,t)=>e+i[t],0)} parça`)),r.appendChild(e)}let m=w_(t);m&&r.appendChild(K(G(`div`,`fm-sumlist`),G(`span`,``,m))),r.appendChild(q(`fm-btn big green`,`AL`,()=>{p(`reward`);for(let t=0;t<e.length;t++){let e=null;try{e=n.claimLevelUp()}catch{e=null}if(!e)break;if(f.onReward)try{f.onReward(`level`,e)}catch{}}f.onVillage?.(),ee(60),o()}))}return o(),{close:a}}let Me=0;function Ne(e=900){clearTimeout(Me),Me=setTimeout(()=>{if(_){if(x||b||y||P||tn||an()||g&&g._ftueBusy){Ne(1500);return}try{(ae===!1||ae===`level`)&&n.pendingLevelUps().length&&je()}catch{}}},e)}function Pe(){let e=n.levelInfo(),r=pe({id:`road`,title:`SEVİYE YOLU`,sub:`SEVİYE ${e.level} · ${m_(e.cur)}/${m_(e.need)} XP`,pills:[`coins`,`crystals`]}),i=G(`div`,`fm-road`),a=null;for(let r of n.levelRoad()){let n=r.reward||{},o=r.milestone,s=o?o.type===`village`?`🏡`:o.type===`arena`?`🗺️`:`✨`:n.unlock?`🔓`:n.shard?`🧩`:n.crystals?`💎`:n.coins?`❄️`:`⛄`,c=K(G(`div`,`fm-rn${r.unlocked?` on`:``}${o?` ms`:``}${r.level===e.level?` cur`:``}`),G(`b`,``,String(r.level)),G(`i`,``,s),G(`small`,``,o?o.name:n.unlock?t(Jt[n.unlock]||n.unlock):n.coins?`+`+n.coins:n.shard?`+`+n.shard.n:``));o&&o.type===`prestige`&&c.classList.add(`ring`),r.level===e.level&&(a=c),i.appendChild(c)}i.addEventListener(`touchmove`,e=>e.stopPropagation(),{passive:!0}),r.list.appendChild(i);try{let e=n.crownRoad(),t=n.prestige();r.list.appendChild(G(`div`,`fm-note`,`👑 Taç yolu: ${e.filter(e=>e.got).length}/${e.length}${t?` · 🟡 Altın Halka ×${t}`:``}`))}catch{}let o=n.levelRoad().find(e=>e.milestone&&!e.unlocked);return r.list.appendChild(G(`div`,`fm-note`,o?`Sıradaki büyük ödül: SEVİYE ${o.level} · ${o.milestone.name}`:`Tüm yol tamam!`)),r.list.appendChild(G(`div`,`fm-note`,`Her koşu XP verir. Her 5 seviyede 💎, her 15 seviyede yeni bir köy arsası.`)),n.pendingLevelUps().length&&r.list.appendChild(q(`fm-btn big green`,`ÖDÜLLERİ AL`,()=>{fe(!0),je()})),requestAnimationFrame(()=>{try{a?.scrollIntoView({inline:`center`,block:`nearest`})}catch{}}),r}function Fe(r){let i=pe({id:`village`,title:`YETİ KÖYÜ`,pills:[`coins`]}),a=e=>{r=e;for(let t of i.list.querySelectorAll?.(`.fm-vrow`)||[])t.classList.toggle(`focus`,+t.dataset.slot===e);f.onVillageFocus?.(e)};g?.root.classList.add(`fm-under`),i.onClose=()=>{g?.root.classList.remove(`fm-under`),f.onVillageFocus?.(null)},f.onVillageFocus?.(r??null);let o=()=>{let s=n.village(),c=n.levelInfo().level,l=i.body.scrollTop;v_(i.list),i.setSub(`${t(`Günlük vergi`)}: +${s.coins} ❄️ · ${Object.keys(s.trophies).length}/8 🏆`);let u=q(`fm-btn big${s.available?` glow green`:``}`,s.available?`TOPLA +${s.coins} ❄️`:`YARIN YİNE TOPLA`,()=>{if(!n.collectVillage()){p(`error`);return}p(`reward`),ee(30),ve(u),i.refreshPills(!0),f.onVillage?.(),o(),_&&Ht()});s.available||(u.disabled=!0),i.list.appendChild(u),i.list.appendChild(q(`fm-btn blue`,`📖 ALBÜM`,()=>{p(`open`),fe(!0),f.onAlbum?.()})),i.list.appendChild(G(`div`,`fm-sec`,`BİNALAR`));for(let e of s.slots){let t=G(`div`,`fm-row fm-vrow${e.id===r?` focus`:``}`),s=G(`div`,`fm-vlv`);for(let t=1;t<=5;t++)s.appendChild(G(`i`,t<=e.level?`on`:``));let c=e.perk,l=G(`div`,`fm-ad`,e.open?c?``:e.cost?`+4 ❄️/gün · ${Ng(e.level+1)>Ng(e.level)?`yeni görünüm`:`daha büyük`}`:`EN ÜST SEVİYE`:`🔒 Açılış: SEVİYE ${e.unlock}`);e.open&&c&&K(l,G(`span`,``,c.now),c.next?G(`span`,`nx`,` → `):null,c.next?G(`b`,`nx`,c.next):null);let u=!e.open||!e.cost?null:q(`fm-btn sm${e.cost<=D()?` glow`:``}`,`${m_(e.cost)} ❄️`,()=>{if(!n.buyVillage(e.id)){p(`error`),ue({icon:`❄️`,title:`Kar tanesi yetmiyor`,sub:`${m_(e.cost)} ❄️`,ms:1600});return}p(`confirm`),qn.haptic(`success`),i.refreshPills(!0),a(e.id),f.onVillage?.(),o(),_&&Ht()});K(t,G(`div`,`fm-aico`,a_[e.id]),K(G(`div`,`fm-amid`),G(`div`,`fm-an`,i_[e.id]),l,s),u),t.dataset&&(t.dataset.slot=e.id),t.addEventListener(`click`,t=>{t.target?.closest?.(`button`)||(p(`click`),a(e.id))}),i.list.appendChild(t),e.id===r&&requestAnimationFrame(()=>{try{t.scrollIntoView({block:`center`})}catch{}})}let d=jg.filter((e,t)=>Pg(t,c)>0).length,m=jg.find(e=>e>c);i.list.appendChild(G(`div`,`fm-sec`,`YERLEŞENLER ${d}/${jg.length}`)),i.list.appendChild(G(`div`,`fm-note`,m?`Seviye atladıkça yeni aileler taşınır. Sıradaki: SEVİYE ${m}`:`Bütün aileler taşındı: evleri seviyenle büyür.`)),i.list.appendChild(G(`div`,`fm-sec`,`KUPA MEYDANI`));let h=G(`div`,`fm-trophies`);for(let n=1;n<=8;n++){let r=!!s.trophies[n],i=e.cigTownPct?e.cigTownPct(n*5):0,a=q(`fm-tro${r?` got`:``}`,``,()=>{p(`click`),Ie(n)});K(a,G(`i`,``,r?o_[Mg[n-1]]||`🏆`:`🔒`),G(`b`,``,`DAĞ ${n*5}`),G(`small`,``,r?`%${i}`:`${t(`Dünya`)} ${n}`)),h.appendChild(a)}i.list.appendChild(h),i.body.scrollTop=l};return o(),i}function Ie(t){let r=!1;try{r=!!n.village().trophies[t]}catch{}let i=e.cigTownPct?e.cigTownPct(t*5):0;ue({icon:r?o_[Mg[t-1]]||`🏆`:`🔒`,title:`DAĞ ${t*5} KUPASI`,sub:r?`En iyi yıkım: %${i}`:`DAĞ ${t*5} fethedilince kupası meydana gelir`,ms:2200})}function Le(e){if(!e)return!1;if(p(`click`),e.kind===`villager`)return!0;if(e.kind===`trophy`)return Ie(e.w),!0;if(e.buy)Fe(e.id);else{let t=e.id-8;ue({icon:`🏠`,title:`YERLEŞEN AİLE`,sub:`${e.tier?`Taşındı`:`Taşınacak`}: SEVİYE ${jg[t]}`,ms:1800})}return!0}function Re(){p(`click`);let e=pe({id:`hunt`,title:`GÜNÜN KELİMESİ`,pills:[`coins`]}),t=n.letterHunt(),r=i()===`en`?t.wordEn:t.word;e.setSub(t.complete?`BUGÜN TAMAM!`:`${t.count}/${r.length} HARF`);let a=G(`div`,`fm-word`);t.found.forEach((e,n)=>a.appendChild(G(`div`,`fm-chip${e?` got`:n===t.nextLetter?` next`:``}`,e||n===t.nextLetter?r[n]:`?`))),e.list.appendChild(a),e.list.appendChild(G(`div`,`fm-note`,t.complete?`Bugünkü kelimeyi tamamladın! Yarın yeni bir av seni bekliyor.`:`Koşu sırasında ${r.split(``).join(`-`)} harfleri sırayla belirir. Bir günde hepsini topla! Sıradaki harf: ${t.letter}`));let o=G(`div`,`fm-row`);K(o,G(`div`,`fm-aico`,`🔤`),K(G(`div`,`fm-amid`),G(`div`,`fm-an`,t.complete?`KAZANDIN`:`ÖDÜL`),G(`div`,`fm-ar`,w_(t.reward)))),e.list.appendChild(o);let s=G(`div`,`fm-streak`);return K(s,G(`div`,`fl`,t.streak>0?`🔥`:`🌱`),K(G(`div`,``),G(`div`,`st`,t.streak>0?`${t.streak} günlük seri`:`Seri yok`),G(`div`,`sd`,`Her gün tamamla, ödül büyüsün. Seri günü: ${t.streakDay}/5`))),e.list.appendChild(s),e}function ze(){b&&(b.remove(),b=null)}function Be(e,t,n,r){ze();let i=G(`div`,`fm-boxov fm-confirm`);i.setAttribute(`role`,`alertdialog`),i.setAttribute(`aria-modal`,`true`),K(i,G(`div`,`fm-boxt fm-ol`,e),G(`div`,`fm-note`,t),K(G(`div`,`fm-cbtns`),q(`fm-btn`,`VAZGEÇ`,()=>{p(`close`),ze()}),q(`fm-btn green`,n,()=>{ze(),r()}))),s.appendChild(i),b=i}function Ve(){clearTimeout(Me),He(),ze(),fe(!0),Je&&nt(),Ke&&Ze()}function He(){x&&(x.remove(),x=null)}function j(e){let t=!!e.rare,n=G(`div`,`fm-rcard${t?` rare`:``}`),r=`❄️`,i=e.coins?`+${m_(e.coins)} ❄️`:``,a=t?`NADİR!`:`Kar tanesi`;if(e.skin?(r=`👕`,i=b_(Nn,e.skin),a=`YENİ TOP!`):e.trail?(r=`✨`,i=b_(An,e.trail),a=`YENİ İZ!`):e.crystals?(r=`💎`,i=`+${e.crystals} KRİSTAL`,a=`Devam etmek için`):e.sleds?(r=`🛷`,i=`+${e.sleds} KIZAK`,a=`Bir çarpışmayı affeder`):e.converted&&(a=`Zaten sahiptin: kar tanesine döndü`),e.skin||e.trail){let t=G(`div`,`ri`);t.appendChild(T_(e.skin?`skin`:`trail`,e.skin||e.trail)),n.appendChild(t)}else n.appendChild(G(`div`,`ri`,r));return K(n,G(`div`,`rt`,i),G(`div`,`rs`,a)),e.shard&&K(n,G(`div`,`rs`,b_(Nn,e.shard.id)),G(`div`,`rs`,`🧩 +${e.shard.n} parça`)),n}function M(e,t){He();let r=Math.max(0,Math.floor(n.boxes)),i=Math.min(r,Math.max(1,Math.floor(e||r)));if(i<=0)return t&&t(),null;p(`click`);let a=G(`div`,`fm-boxov`);a.setAttribute(`role`,`dialog`),a.setAttribute(`aria-modal`,`true`),a.setAttribute(`aria-label`,`Sürpriz Kutu`),s.appendChild(a),x=a;let o=0,c=!1,l=!1;function u(){if(!l&&(l=!0,He(),_&&Ht(),t))try{t()}catch{}}function d(){v_(a),c=!1,K(a,G(`div`,`fm-boxt fm-ol`,`SÜRPRİZ KUTU`),G(`div`,`fm-boxs`,i>1?`${o+1} / ${i}`:``));let e=q(`fm-gift`,``,()=>h(e),`Kutuyu aç`);$n(e,`🎁`),a.appendChild(e),a.appendChild(G(`div`,`fm-boxs`,`DOKUN VE AÇ!`)),i-o>1&&a.appendChild(q(`fm-btn blue`,`HEPSİNİ AÇ (${i-o})`,g))}function m(e){if(f.onReward)try{f.onReward(`box`,e)}catch{}}function h(e){c||(c=!0,e.classList.add(`open`),p(`click`),setTimeout(()=>{if(l)return;let e=n.openBox();if(!e){u();return}m(e),p(`confirm`),v_(a),K(a,G(`div`,`fm-boxt fm-ol`,e.rare?`NADİR ÖDÜL!`:`ÖDÜLÜN`),j(e)),ee(e.rare?90:36),o++;let t=o>=i;a.appendChild(q(`fm-btn big green`,t?`TAMAM`:`SIRADAKİ`,()=>{p(`confirm`),t?u():d()})),c=!1},650))}function g(){if(c)return;c=!0,p(`confirm`);let e=[];for(;o<i;){let t=n.openBox();if(!t)break;m(t),e.push(t),o++}v_(a),K(a,G(`div`,`fm-boxt fm-ol`,`ÖDÜLLERİN`));let t=G(`div`,`fm-sumlist`);for(let n of e)t.appendChild(G(`span`,n.rare?`rare`:``,w_(n)||`❄️`));a.appendChild(t),ee(70),a.appendChild(q(`fm-btn big green`,`TAMAM`,()=>{p(`confirm`),u()})),c=!1}return d(),{close:u}}let Ue={unlocked:1,current:1,stars:{},totalStars:0,maxStars:300,cleared:0,done:!1,actDone:()=>!1,actStars:()=>0},We=()=>{try{return n.campaign()}catch{return Ue}},Ge=e=>e&&typeof e==`object`?e:Sn(e),N=e=>`Act ${e}'${c_[Math.max(0,Math.min(9,e-1))]}`,Ke=null,qe=0,P=null,Je=null;function Ye(e){let t=Ge(e);if(!t)return;let n=()=>{fe(!0),f.onPlayLevel?f.onPlayLevel(t.id):f.onLevels&&f.onLevels()};dt(t,n)||n()}function Xe(t){try{n.setMode(t)}catch{}g&&(t===`endless`||t===`cig`)&&(g.root.classList.add(`fm-starting`),setTimeout(()=>{g&&g.root.classList.remove(`fm-starting`)},2500)),t===`camp`?Ye(We().current):t===`endless`?f.onEndless&&f.onEndless():t===`cig`?Mt():f.onDaily&&(e&&e.cigDailyOpen&&!e.cigDailyOpen()?ue({icon:`🔒`,title:`Günün Dağı için DAĞ 3'ü bitir`,ms:1800}):f.onDaily())}function Ze(){qe&&(clearTimeout(qe),qe=0),Ke&&(Ke.remove(),Ke=null),g&&g.root.classList.remove(`fm-under`)}function Qe(){if(p(`back`),Ze(),g)try{g.play.focus({preventScroll:!0})}catch{}}function $e(){if(P)return!1;if(x)return!0;if(tn){let e=tn.querySelector(`.wx`);return e&&e.click(),!0}return g&&g._ftueEnd?(g._ftueEnd(),!0):b?(ze(),!0):Je?(nt(),!0):y?(p(`close`),fe(),!0):Ke?(Qe(),!0):!1}let et=[[20,90],[52,84],[82,72],[60,60],[28,54],[16,41],[40,31],[66,28],[84,17],[46,8]];function tt(e){if(e.length<2)return``;let t=`M ${e[0][0]} ${e[0][1]}`;for(let n=0;n<e.length-1;n++){let r=e[Math.max(0,n-1)],i=e[n],a=e[n+1],o=e[Math.min(e.length-1,n+2)],s=[i[0]+(a[0]-r[0])/6,i[1]+(a[1]-r[1])/6],c=[a[0]-(o[0]-i[0])/6,a[1]-(o[1]-i[1])/6];t+=` C ${s[0].toFixed(2)} ${s[1].toFixed(2)}, ${c[0].toFixed(2)} ${c[1].toFixed(2)}, ${a[0]} ${a[1]}`}return t}function nt(){Je&&(Je.back.remove(),Je.card.remove(),Je=null)}let rt=e=>i()===`en`?t(e).toUpperCase():e.toLocaleUpperCase(`tr-TR`);function it(e,t){nt(),p(`open`);let r=We(),i=Dn[t.act-1],a=t.bonus?t.bonusN>r.bonusOpen:t.id>r.unlocked,o=n.levelBest?n.levelBest(t.id):null,s=G(`div`,`fm-lback`);s.addEventListener(`click`,()=>{p(`close`),nt()});let c=G(`div`,`fm-lcard`);y_(c,`--ca`,i.colors.a),y_(c,`--cb`,i.colors.b);let l=G(`div`,`lbig`,t.boss?`👹`:i.icon);y_(l,`--ca`,i.colors.a),y_(l,`--cb`,i.colors.b);let u=G(`div`,`fm-lhead`);K(u,l,K(G(`div`,``),G(`div`,`l1`,t.bonus?`✨ GİZLİ ROTA ${t.bonusN} · ${rt(i.name)}`:`BÖLÜM ${t.id}${t.boss?` · BOSS`:``} · ${rt(i.name)}`),G(`div`,`l2`,t.name)),q(`fm-x`,`✕`,()=>{p(`close`),nt()},`Kapat`)),c.appendChild(u);let d=G(`div`,`fm-lgoals`);if(t.goals.forEach((e,t)=>{let n=!!(o&&(o.goals?o.goals[t]:o.stars>t));d.appendChild(K(G(`div`,`fm-lgoal${n?` got`:``}`),G(`span`,`gs`,`★`),G(`span`,``,e.text)))}),c.appendChild(d),t.intro&&c.appendChild(K(G(`div`,`fm-lintro`),G(`span`,`ii`,t.intro.icon),G(`span`,``,t.intro.text))),o&&c.appendChild(G(`div`,`fm-lbest`,`REKOR ${`⭐`.repeat(o.stars)}${`☆`.repeat(3-o.stars)} · %${o.flakesPct} kar tanesi${o.time?` · ${Math.floor(o.time/60)}:${String(o.time%60).padStart(2,`0`)}`:``}`)),a){c.appendChild(G(`div`,`fm-llock`,t.bonus?`🔒 ${t.bonusN*r.bonusStep} ⭐ topla (${r.unlockStars==null?r.totalStars:r.unlockStars}/${t.bonusN*r.bonusStep})`:`🔒 Önce ${r.unlocked}. bölümü bitir`));let e=q(`fm-btn big lock`,`KİLİTLİ`,()=>{e.classList.add(`fm-shake`),p(`error`),setTimeout(()=>e.classList.remove(`fm-shake`),340)});c.appendChild(e)}else c.appendChild(q(`fm-btn big green`,`OYNA ▶`,()=>{p(`confirm`),nt(),Ye(t.id)}));e.el.appendChild(s),e.el.appendChild(c),Je={back:s,card:c}}function at(e,t,n){let r=Dn[e-1],i=G(`div`,`fm-page`);i.setAttribute(`data-act`,String(e));let a=G(`div`,`fm-pagein`);y_(a,`--ca`,r.colors.a),y_(a,`--cb`,r.colors.b),y_(a,`--cc`,r.colors.c),K(a,K(G(`div`,`fm-acthero`),G(`div`,`big`,r.icon),K(G(`div`,``),G(`div`,`t1`,`ACT ${e}`),G(`div`,`t2`,r.name)),G(`div`,`st`,`⭐ ${t.actStars(e)}/30`)));let o=(e-1)*r_+1;o>t.unlocked&&a.appendChild(G(`div`,`fm-lockedbar`,`🔒 Önce ${N(e-1)} bitir`));let s=G(`div`,`fm-path`);if(typeof document.createElementNS==`function`){let e=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);e.setAttribute(`viewBox`,`0 0 100 100`),e.setAttribute(`preserveAspectRatio`,`none`),e.setAttribute(`aria-hidden`,`true`);let n=document.createElementNS(`http://www.w3.org/2000/svg`,`path`);n.setAttribute(`class`,`base`),n.setAttribute(`d`,tt(et)),e.appendChild(n);let r=0;for(let e=0;e<r_&&(t.stars[o+e]||0)>0;e++)r=e+1;let i=Math.min(r_,r+1),a=tt(et.slice(0,i));if(a){let t=document.createElementNS(`http://www.w3.org/2000/svg`,`path`);t.setAttribute(`class`,`prog`),t.setAttribute(`d`,a),e.appendChild(t)}s.appendChild(e)}let c=ot();for(let e=0;e<r_;e++){let r=Cn[o-1+e],i=t.stars[r.id]||0,a=r.id>t.unlocked,l=a?`lk`:i?`done`:`cur`,u=G(`button`,`fm-node ${l}${r.boss?` boss`:``}`);u.setAttribute(`type`,`button`),u.setAttribute(`aria-label`,`Bölüm ${r.id}: ${r.name}${i?`, ${i} yıldız`:a?`, kilitli`:``}`),u.style.left=`${et[e][0]}%`,u.style.top=`${et[e][1]}%`;let d=r.id-t.unlocked,f=a&&d>=1&&d<=3;if(f?u.classList.add(`near`):a&&u.classList.add(`far`),K(u,G(`span`,`n`,f?r.boss?`👹`:(Dn[r.act-1]||{}).icon||`🔒`:a?r.boss?`👹`:`🔒`:r.boss?`👹`:String(r.id))),f?u.appendChild(G(`span`,`nm`,r.name)):a&&u.appendChild(G(`span`,`nm gr`,r.name)),r.id===t.unlocked&&l===`cur`&&u.appendChild(G(`span`,`yav`,`🧊`)),r.boss&&!a&&u.appendChild(G(`span`,`bn`,String(r.id))),!a&&c.ids.includes(r.id)&&!c.got[r.id]&&(u.classList.add(`storm`),u.appendChild(G(`span`,`sx`,`⭐x2`))),!a){let e=G(`span`,`stars`);for(let t=1;t<=3;t++)e.appendChild(G(`b`,t<=i?`on`:``,`★`));u.appendChild(e)}u.addEventListener(`click`,e=>{e.stopPropagation(),!n.dragged&&it(n,r)}),s.appendChild(u)}for(let r of wn){if(r.act!==e)continue;let i=r.idx-1,a=et[i][0],o=et[i][1],c=a>50?a-27:a+27,l=Math.min(94,o+9),u=r.bonusN<=t.bonusOpen,d=t.stars[r.id]||0,f=s.querySelector&&s.querySelector(`svg`);if(f&&typeof document.createElementNS==`function`){let e=document.createElementNS(`http://www.w3.org/2000/svg`,`path`);e.setAttribute(`class`,`bbr`),e.setAttribute(`d`,`M ${a} ${o} L ${c} ${l}`),f.appendChild(e)}let p=G(`button`,`fm-node bonus ${u?d?`done`:`cur`:`lk`}`);if(p.setAttribute(`type`,`button`),p.setAttribute(`aria-label`,`${r.name}${d?`, ${d} yıldız`:u?``:`, kilitli: ${r.bonusN*t.bonusStep} yıldız gerek`}`),p.style.left=`${c}%`,p.style.top=`${l}%`,K(p,G(`span`,`n`,u?`✨`:`🔒`),G(`span`,`bn`,`GİZLİ ROTA`)),u){let e=G(`span`,`stars`);for(let t=1;t<=3;t++)e.appendChild(G(`b`,t<=d?`on`:``,`★`));p.appendChild(e)}p.addEventListener(`click`,e=>{e.stopPropagation(),!n.dragged&&it(n,r)}),s.appendChild(p)}return a.appendChild(s),i.appendChild(a),i}function ot(){try{return n.storm()}catch{return{ids:[],got:{},msLeft:0}}}function st(e){let t=Math.max(0,Math.floor(e/6e4));return`${Math.floor(t/60)}s ${String(t%60).padStart(2,`0`)}dk`}function ct(){p(`click`);let e=pe({id:`diary`,title:`YETİ GÜNLÜĞÜ`}),t=0;for(let e=0;e<x_.length;e++)S_(e)&&(t=e);let n=G(`div`,`fm-book`),r=q(`fm-arrow`,`‹`,()=>{p(`click`),s(t-1)},`Önceki sayfa`),i=q(`fm-arrow`,`›`,()=>{p(`click`),s(t+1)},`Sonraki sayfa`),a=G(`span`,``,``),o=G(`div`,`fm-dnav`);K(o,r,a,i);function s(e){t=Math.max(0,Math.min(x_.length-1,e));let o=x_[t],s=S_(t);n.className=`fm-book`+(s?``:` lk`),v_(n);let c=o.u[0]===`a`?`🔒 MACERA ${o.u.slice(1)}. Dağı'nı bitirince açılır.`:`🔒 ÇIĞ DAĞ ${o.u.slice(1)}'i geçince açılır.`;K(n,G(`div`,s?`art`:`art sil`,o.a),G(`div`,`pt`,o.t),s?G(`div`,`tx`,o.x):G(`div`,`hint`,c),G(`div`,`pg`,`Sayfa ${t+1}/${x_.length}`)),a.textContent=`${t+1}/${x_.length}`,r.classList.toggle(`off`,t<=0),i.classList.toggle(`off`,t>=x_.length-1)}let c=0;for(let e=0;e<x_.length;e++)S_(e)&&c++;e.setSub(`${c}/${x_.length} SAYFA`),K(e.list,n,o),s(t)}function lt(e){p(`click`);let t=We(),n=Ge(e)||Sn(t.current)||Cn[0],r=pe({id:`map`,title:`MACERA`,pills:[`coins`,`crystals`],raw:!0});r.dragged=!1,r.act=n.act-1;let i=r.body;i.className=`fm-body fm-mapbody`;let a=G(`div`,`fm-actnav`),o=q(`fm-arrow`,`‹`,()=>{p(`click`),b(r.act-1)},`Önceki act`),s=q(`fm-arrow`,`›`,()=>{p(`click`),b(r.act+1)},`Sonraki act`),c=G(`div`,`fm-dots`),l=Dn.map((e,t)=>{let n=G(`i`);return n.setAttribute(`aria-hidden`,`true`),c.appendChild(n),n});K(a,o,c,s);let u=G(`div`,`fm-viewport`),d=G(`div`,`fm-track`);u.appendChild(d);let f=G(`div`,`fm-bonushd`),m=G(`div`,`fm-stormhd`),h=q(`fm-diarybtn`,``,()=>ct(),`Yeti Günlüğü`);K(h,G(`span`,``,`📖`),G(`span`,``,`GÜNLÜK`)),K(i,m,f,a,u);try{r.el.querySelector(`.fm-titles`).appendChild(h)}catch{i.insertBefore(h,i.firstChild)}function g(){let e=ot(),t=e.ids.filter(t=>!e.got[t]).length;m.style.display=e.ids.length?``:`none`,m.textContent=t?`⭐ BUGÜN: YILDIZ FIRTINASI · ${t} bölüm ×2 · ⏳ ${st(e.msLeft)}`:`⭐ YILDIZ FIRTINASI tamam! · ⏳ ${st(e.msLeft)}`}let _=setInterval(()=>{if(!m.isConnected){clearInterval(_);return}g()},3e4);function v(){let e=We();v_(d);for(let t=1;t<=Dn.length;t++)d.appendChild(at(t,e,r));y(!1),l.forEach((t,n)=>{t.className=`${n===r.act?`on`:``}${n*r_+1>e.unlocked?` lk`:``}`.trim()}),r.setSub(`⭐ ${e.totalStars}/${e.maxStars}`);let t=e.bonusStep||15,n=e.bonusCount||wn.length,i=e.bonusOpen||0;f.classList.toggle(`full`,i>=n);let a=e.unlockStars==null?e.totalStars:e.unlockStars;g(),f.textContent=i>=n?`✨ Tüm Gizli Rotalar açık (${n}/${n})`:`${a}/${(i+1)*t} ★ → Gizli Rota ${i+1}`}function y(e){d.classList.toggle(`drag`,!e),d.style.setProperty(`transform`,`translateX(-${r.act*10}%)`),o.classList.toggle(`off`,r.act<=0),s.classList.toggle(`off`,r.act>=Dn.length-1);let t=We();l.forEach((e,n)=>{e.className=`${n===r.act?`on`:``}${n*r_+1>t.unlocked?` lk`:``}`.trim()}),e&&(d.offsetWidth,d.classList.remove(`drag`))}function b(e){if(e=Math.max(0,Math.min(Dn.length-1,e)),e===r.act){y(!0);return}r.act=e,nt(),y(!0)}r.goAct=b;let x=0,S=0,C=0,w=!1,T=!1,E=1;u.addEventListener(`pointerdown`,e=>{w=!0,T=!1,r.dragged=!1,x=e.clientX,S=e.clientY,C=Date.now(),E=u.getBoundingClientRect&&u.getBoundingClientRect().width||u.clientWidth||360}),u.addEventListener(`pointermove`,e=>{if(!w)return;let t=e.clientX-x,n=e.clientY-S;if(!T){if(Math.abs(t)>12&&Math.abs(t)>Math.abs(n)*1.3){T=!0,r.dragged=!0,d.classList.add(`drag`);try{u.setPointerCapture(e.pointerId)}catch{}}else return}let i=t;(r.act===0&&t>0||r.act===Dn.length-1&&t<0)&&(i=t*.3),d.style.setProperty(`transform`,`translateX(${-r.act*E+i}px)`)});let D=e=>{if(!w||(w=!1,!T))return;let t=e.clientX-x,n=Math.abs(t)/Math.max(1,Date.now()-C),i=r.act;t<-E*.18||t<-30&&n>.45?i=r.act+1:(t>E*.18||t>30&&n>.45)&&(i=r.act-1),T=!1,p(`click`),b(i),setTimeout(()=>{r.dragged=!1},60)};u.addEventListener(`pointerup`,D),u.addEventListener(`pointercancel`,e=>{D(e)}),u.addEventListener(`touchmove`,e=>e.stopPropagation(),{passive:!0}),v(),r.onClose=()=>nt();try{let e=d.children[r.act];if(e&&e.scrollTo){let t=Math.max(0,Math.min(9,n.idx-1)),r=et[t][1]/100*480;setTimeout(()=>{try{e.scrollTop=Math.max(0,r-220)}catch{}},30)}}catch{}return r}function ut(){P&&(P.remove(),P=null)}function dt(e,t,r){let i=Ge(e);if(!i||!i.intro)return!1;let a=!1;try{a=n.introSeen(i.id)}catch{a=!1}if(a&&!r)return!1;ze();let o=G(`div`,`fm-modal`),c=G(`div`,`fm-mcard`),l=q(`fm-btn big green`,`ANLADIM!`,()=>{p(`confirm`);try{n.markIntroSeen(i.id)}catch{}if(ze(),t)try{t()}catch{}});return K(c,G(`div`,`big`,i.intro.icon),G(`div`,`mt`,i.boss?`BOSS!`:`YENİ!`),G(`div`,`mm`,i.intro.text),l),o.appendChild(c),s.appendChild(o),b=o,p(`click`),!0}let ft=[`Kar yığınları seni büyütür. Büyük top daha çok dayanır.`,`Yeti yaklaşırsa çarpmamaya bak, hızını koru.`,`Havadayken aşağı kaydırırsan yere çakılırsın.`,`Mıknatıs kar tanelerini sana çeker.`,`Kızak bir çarpışmayı affeder. Çift dokun!`,`Ritmi dinle: PERFECT bonus verir.`];function pt(t,r){t=Math.max(0,Number(t)||0);let i=null,a=null;try{i=M_(e)}catch{i=null}try{a=n.levelInfo()}catch{a=null}if(!i&&!a)return null;let o=G(`div`,`fm-goal`);o.appendChild(G(`div`,`gh`,`SONRAKİ ÖDÜL`));let s=(e,t)=>{let n=G(`div`,`gb`),r=G(`i`);return r.style.width=Math.round(Math.max(0,Math.min(1,e))*100)+`%`,n.appendChild(r),setTimeout(()=>{r.style.width=Math.round(Math.max(0,Math.min(1,t))*100)+`%`},900),n};if(i){let e=Math.max(0,i.price-i.have);o.appendChild(G(`div`,`gt`,e>0?`${i.icon} ${String(i.name).replace(/s*Svd+$/,``)}: ${m_(e)} ❄️ kaldı`:`${i.icon} ${i.name}: HAZIR!`)),o.appendChild(s(i.price>0?Math.max(0,i.have-t)/i.price:0,i.frac)),o.appendChild(K(G(`div`,`gs`),G(`span`,``,`${m_(i.have)} / ${m_(i.price)} ❄️`),t?G(`em`,``,`+${m_(t)}`):G(`span`)))}return a&&(o.appendChild(K(G(`div`,`gs`),G(`span`,``,`SEVİYE ${a.level}${a.up?` ▲`:``}`),a.gain>0?G(`em`,``,`+${m_(a.gain)} XP`):G(`span`,``,`${m_(Math.max(0,a.need-a.cur))} XP`))),o.appendChild(s(a.from??a.frac,a.frac))),o}function mt(e,n){let r=e||{},i=n||{},a=Ge(r.level);ut(),ze();let o=Array.isArray(r.goalsMet)?r.goalsMet:[!0,!1,!1],c=Math.max(0,Math.min(3,r.stars===void 0?o.filter(Boolean).length:r.stars)),l=r.rewards||{},u=!!(a&&a.boss),d=G(`div`,`fm-resov`);d.setAttribute(`role`,`dialog`),d.setAttribute(`aria-modal`,`true`),d.setAttribute(`aria-label`,`Bölüm tamam`);let f=r.labels||{};K(d,G(`div`,`fm-banner${u?` boss`:``}`,u?f.bossBanner||`YETİ YENİLDİ!`:f.banner||`BÖLÜM TAMAM!`)),a&&K(d,G(`div`,`fm-rname`,`${a.id}. ${t(a.name)}`));let m=G(`div`,`fm-bigstars`),h=[0,1,2].map(()=>G(`span`,`fm-bigstar`,`★`));for(let e of h)m.appendChild(e);if(d.appendChild(m),a&&c<3){let e=a.goals.findIndex((e,t)=>!o[t]);e>=0&&a.goals[e].text&&d.appendChild(G(`div`,`fm-rhint`,`⭐ ${e+1}. yıldız: ${a.goals[e].text}`))}for(let e=0;e<c;e++)setTimeout(()=>{P===d&&(h[e].classList.add(`on`),p(`confirm`),qn.haptic(e===c-1?`success`:`light`),e===c-1&&ee(c>=3?90:40))},250+e*200);if(c===0&&ee(20),a){let e=G(`div`,`fm-rgoals`);a.goals.forEach((t,n)=>{let r=G(`div`,`fm-rgoal ${o[n]?`got`:`miss`}`);r.style.animationDelay=`${300+n*150}ms`,K(r,G(`span`,`gs`,`★`),G(`span`,``,t.text),G(`span`,`ck`,o[n]?`✓`:`✗`)),e.appendChild(r)}),d.appendChild(e)}let g=[...new Set((Array.isArray(r.chips)?r.chips.slice():[]).concat(C_(l)))].filter(e=>qt(`season`)||!e.startsWith(`🧣`));if(g.length){let e=G(`div`,`fm-rchips`),t=g.length-+!!/^(⚪|🏘️)/.test(g[0]),n=t<=3?Math.max(1,t):t%2==0&&t!==6?2:3;e.style.cssText=`display:grid;grid-template-columns:repeat(${n},minmax(0,1fr));gap:6px;justify-items:stretch;width:min(calc(100% - 24px),380px);margin-left:auto;margin-right:auto`,g.forEach((t,n)=>{let r=G(`div`,`fm-rchip${/^(👕|✨)/.test(t)?` gold`:``}${n===0&&/^(⚪|🏘️)/.test(t)?` hero`:``}`,t);r.style.animationDelay=`${450+n*90}ms`,e.appendChild(r)}),t>n&&t%n&&(e.lastChild.style.gridColumn=`span ${n-(t-1)%n}`),d.appendChild(e)}let _=[];if(l.chest){let e=w_(l.chest);_.push(`${a?Dn[a.act-1].icon:`🎁`} ACT TAMAM! SANDIK${e?`: ${e}`:``}`)}if(l.perfect&&_.push(`💎 KUSURSUZ ACT! +💎 2 · 🎁 1`),l.justUnlockedEndless&&_.push(`∞ YETİ RUSH AÇILDI!`),_.length){let e=G(`div`,`fm-rspecial multi`);_.forEach(t=>e.appendChild(G(`div`,``,t))),d.appendChild(e)}r.special&&d.appendChild(G(`div`,`fm-rspecial`,r.special));{let e=pt(l.coins||r.coins,!0);e&&d.appendChild(e)}let v=e=>()=>{if(p(`confirm`),ut(),e)try{e()}catch{}},y=G(`div`,`fm-rbtns`),b=!!a&&c<3&&!!r.hasNext;r.hasNext&&!b&&y.appendChild(q(`fm-btn big green`,f.next||`SONRAKİ BÖLÜM ▶`,v(i.onNext))),b&&y.appendChild(q(`fm-btn big green`,f.retry||`↻ TEKRAR`,v(i.onRetry)));let x=b?q(`fm-btn blue`,f.next||`SONRAKİ ▶`,v(i.onNext)):q(`fm-btn blue`,f.retry||`↻ TEKRAR`,v(i.onRetry));return b&&(x.style.flex=`1.2 1 0`),y.appendChild(K(G(`div`,`row`),x,q(`fm-btn`,f.map?`⛰️ `+f.map:`🗺️ HARİTA`,v(i.onMap)))),d.appendChild(y),d.addEventListener(`touchmove`,e=>e.stopPropagation(),{passive:!0}),s.appendChild(d),d.scrollHeight>d.clientHeight+1&&d.classList.add(`tight`),P=d,c===0&&p(`back`),{close:ut}}function ht(e,n){let r=e||{},i=n||{},a=Ge(r.level);ut(),ze();let o=r.labels||{},c=r.title?{icon:r.icon||`💥`,title:r.title,tip:r.tip||``}:id(r.cause===`crash`?`smash`:r.cause,r.killKind),l=[c.icon,c.title],u=G(`div`,`fm-resov fail`);u.setAttribute(`role`,`dialog`),u.setAttribute(`aria-modal`,`true`),u.setAttribute(`aria-label`,`Bölüm başarısız`),K(u,G(`div`,`fm-ficon`,l[0]),G(`div`,`fm-banner red`,l[1])),a&&K(u,G(`div`,`fm-rname`,`${a.id}. ${t(a.name)}`));let d=r.stats&&Number.isFinite(r.stats.distance)?r.stats.distance:r.distance;if(a&&Number.isFinite(d)&&a.length>0){let e=Math.max(0,Math.min(99,Math.floor(d/a.length*100))),t=G(`div`,`fm-abar`);t.style.width=`260px`;let n=G(`div`,`fm-bar`),i=G(`i`);y_(i,`--p`,`${e}%`),n.appendChild(i),t.appendChild(n),K(u,t,G(`div`,`fm-ftip`,`%${e} tamamlandı · bitişe ${m_(Math.max(0,a.length-d))} m kaldı!`)),(e<30||r.title)&&K(u,G(`div`,`fm-ftip`,c.tip||ft[Math.floor(Math.random()*ft.length)]))}else K(u,G(`div`,`fm-ftip`,c.tip||ft[Math.floor(Math.random()*ft.length)]));{let e=pt(0);e&&u.appendChild(e)}let f=e=>()=>{if(p(`confirm`),ut(),e)try{e()}catch{}},m=G(`div`,`fm-rbtns`);return m.appendChild(q(`fm-btn big green`,o.retry||`↻ TEKRAR DENE`,f(i.onRetry))),m.appendChild(q(`fm-btn blue`,o.map?`⛰️ `+o.map:`🗺️ HARİTA`,f(i.onMap))),u.appendChild(m),s.appendChild(u),P=u,p(`back`),{close:ut}}let gt=e=>e>=10?String(Math.round(e)):(Math.round(e*10)/10).toFixed(1).replace(`.`,`,`).replace(/,0$/,``),_t=e=>{let t=Math.max(0,Math.round(e||0));return Math.floor(t/60)+`:`+String(t%60).padStart(2,`0`)};function vt(t,n){if(!t||!t.intro)return!1;let r=!1;try{r=e.cigIntroSeen(t.n)}catch{r=!1}if(r)return!1;ze();let i=G(`div`,`fm-modal`),a=G(`div`,`fm-mcard`),o=q(`fm-btn big green`,`BAŞLA!`,()=>{p(`confirm`);try{e.markCigIntro(t.n)}catch{}if(ze(),n)try{n()}catch{}});return K(a,G(`div`,`big`,t.intro.icon),G(`div`,`mt`,t.boss?`PATRON!`:`YENİ!`),G(`div`,`mm`,t.intro.text),o),i.appendChild(a),s.appendChild(i),b=i,p(`click`),!0}function yt(e){let t=()=>{fe(!0),f.onCigLevel?f.onCigLevel(e,bt?{kabus:!0}:{}):f.onLevels&&f.onLevels()};(bt||!vt(Vt(e),t))&&t()}let bt=!1,xt=()=>(e.cigCleared()|0)>=40,St=e=>{try{return f.kabusRec?.(e)||{stars:0,best:null}}catch{return{stars:0,best:null}}},Ct=e=>{try{return!!n.mastery().kabus[e]}catch{return!1}},wt=t=>bt?St(t).stars:e.cigLvStars(t),Tt=()=>(Ut(`patpat.seenMtn`)||``).split(`,`),Et=t=>t<=30||Tt().includes(String(t))?!1:!e.cigLvStars(t)||(Wt(`patpat.seenMtn`,[...Tt(),String(t)].filter(Boolean).join(`,`)),!1),Dt=()=>{let t=[];try{let n=e.cigUnlocked();for(let e=31;e<=40;e++)e<=n&&Et(e)&&t.push(e)}catch{}return t};function Ot(n,r){r>30&&Wt(`patpat.seenMtn`,[...new Set([...Tt(),String(r)])].filter(Boolean).join(`,`)),nt(),p(`open`);let i=bt?Gt(r):Vt(r),a=Bt(r),o=wt(r),s=bt?St(r).best:e.cigLvBest(r),c=G(`div`,`fm-lback`);c.addEventListener(`click`,()=>{p(`close`),nt()});let l=G(`div`,`fm-lcard`),u=i.boss?`#ff8a7a`:`#8fd3ff`,d=i.boss?`#e0392b`:`#4a8cff`;y_(l,`--ca`,u),y_(l,`--cb`,d);let f=G(`div`,`lbig`,i.boss?`👹`:`⛰️`);y_(f,`--ca`,u),y_(f,`--cb`,d);let m=G(`div`,`fm-lhead`);K(m,f,K(G(`div`,``),G(`div`,`l1`,(bt?`KABUS `:`DAĞ `)+r+(i.boss?` · PATRON`:``)+` · `+a.S+` ETAP`),G(`div`,`l2`,i.name)),q(`fm-x`,`✕`,()=>{p(`close`),nt()},`Kapat`)),l.appendChild(m),l.appendChild(G(`div`,`fm-lbest`,t(a.tierFrom)+` → `+t(a.tierTo)));let h=G(`div`,`fm-lgoals`);i.stars.forEach((e,t)=>h.appendChild(K(G(`div`,`fm-lgoal`+(t<o?` got`:``)),G(`span`,`gs`,`★`),G(`span`,``,e.text)))),i.crown&&h.appendChild(K(G(`div`,`fm-lgoal crown`+(Ct(r)?` got`:``)),G(`span`,`gs`,`👑`),G(`span`,``,i.crown.text))),l.appendChild(h),i.town&&l.appendChild(G(`div`,`fm-lbest`,`Kasabada: ${F(r)}${i.boss?` · Patron 👹`:``}`)),i.intro&&l.appendChild(K(G(`div`,`fm-lintro`),G(`span`,`ii`,i.intro.icon),G(`span`,``,i.intro.text))),s&&o>0&&l.appendChild(G(`div`,`fm-lbest`,`REKOR `+`⭐`.repeat(o)+`☆`.repeat(3-o)+` · `+gt(s.size)+` m · `+g_(s.tons)+(s.time?` · `+_t(s.time):``))),l.appendChild(q(`fm-btn big green`,`OYNA ▶`,()=>{p(`confirm`),nt(),yt(r)})),n.el.appendChild(c),n.el.appendChild(l),Je={back:c,card:l}}let kt=[[1,`🎆`],[4,`💧`],[6,`🎁`],[8,`⚡`],[13,`💨`]],F=e=>{let t=kt.filter(t=>e>=t[0]).map(e=>e[1]),n=[t.pop(),...t.map((n,r)=>t[(r+e)%t.length])];return[...new Set(Array.from({length:e<2?1:e<10?2:e<25?3:4},(e,t)=>n[t%n.length]))].join(` `)};function At(e){e.classList.add(`fm-shake`),p(`error`),setTimeout(()=>e.classList.remove(`fm-shake`),340)}let jt=[{name:`KARLI ZİRVELER`,c:[`#cfe9ff`,`#8cc4f2`]},{name:`GÜN BATIMI`,c:[`#ffd9a8`,`#f39a6a`]},{name:`PEMBE ŞAFAK`,c:[`#f9d2ea`,`#c99ae0`]},{name:`GECE`,c:[`#5a6fc0`,`#2c3577`]},{name:`YANARDAĞ`,c:[`#c7795e`,`#5c2f36`]}];function Mt(r){p(`click`),xt()||(bt=!1);let i=e.cigNext();if(bt)for(i=1;i<40&&Ct(i);)i++;let a=e.cigCleared(),o=pe({id:`cig`,title:`ÇIĞ`,sub:`⭐ `+e.cigLvTotalStars()+`/120`,pills:[`coins`,`crystals`]}),s=o.list,c=Vt(i),l=q(`fm-btn big green fm-cgq`+(bt?` kabus`:``),``,()=>{p(`confirm`),yt(i)});K(l,G(`b`,``,bt?`KABUS ▶`:a>=40?`SON KASABA ▶`:`SONRAKİ KASABA ▶`),G(`small`,``,(bt?`KABUS `:`DAĞ `)+i+` · `+c.name));let u=G(`div`,`fm-cghead`);if(u.appendChild(l),o.el.insertBefore(u,o.body),xt()){let e=q(`fm-cgrow kabus`+(bt?` on`:``),``,()=>{bt=!bt,Mt()}),t=0;try{t=Object.keys(n.mastery().kabus).length}catch{}K(e,G(`span`,`ic`,bt?`⛰️`:`👑`),K(G(`span`,`tx`),G(`b`,``,bt?`DAĞLARA DÖN`:`KABUS MODU`),G(`small`,``,bt?`Normal dağlar`:`👑 `+t+`/40 · daha zor, 2x ❄️`))),u.appendChild(e)}let d=jt,m=3176,h=G(`div`,`fm-cmap`);y_(h,`height`,m+`px`);let g=[];for(let e=1;e<=40;e++){let t=e-1,n=t%8,r=Math.floor(t/8)%2?-1:1;g.push([+(50+r*30*Math.sin((n+.5)/8*Math.PI*2)).toFixed(1),46+t*78+39])}for(let e=0;e*8<40;e++){let t=d[e%d.length],n=G(`div`,`fm-cband`);y_(n,`top`,(e?46+e*8*78:0)+`px`),y_(n,`height`,(e?624:670)+`px`),y_(n,`--b1`,t.c[0]),y_(n,`--b2`,t.c[1]);let r=G(`span`,`bt`+(e%2?` r`:``),e*8+1+`-`+Math.min(40,e*8+8)+` · `);r.appendChild(G(`b`,``,t.name)),n.appendChild(r),h.appendChild(n)}if(typeof document.createElementNS==`function`){let e=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);e.setAttribute(`viewBox`,`0 0 100 `+m),e.setAttribute(`preserveAspectRatio`,`none`),e.setAttribute(`aria-hidden`,`true`);for(let[t,n]of[[`road`,40],[`base`,40],[`prog`,Math.min(40,a+1)]]){let r=tt(g.slice(0,n));if(!r)continue;let i=document.createElementNS(`http://www.w3.org/2000/svg`,`path`);i.setAttribute(`class`,t),i.setAttribute(`d`,r),e.appendChild(i)}h.appendChild(e)}let _=null;for(let n=1;n<=40;n++){let s=wt(n),c=!bt&&n>e.cigUnlocked(),l=n%5==0,u=G(`button`,`fm-cgn `+(c?`lk`:n===(bt?i:a+1)?`cur`:`done`)+(l?` boss`:``));if(u.setAttribute(`type`,`button`),u.setAttribute(`aria-label`,`Dağ `+n+`: `+Vt(n).name+(s?`, `+s+` yıldız`:c?`, kilitli`:``)),y_(u,`left`,g[n-1][0]+`%`),y_(u,`top`,g[n-1][1]+`px`),K(u,G(`span`,`n`,c?`🔒`:l?`👹`:String(n))),!bt&&!c&&Et(n)&&(u.classList.add(`fm-new`),u.setAttribute(`data-new`,t(`YENİ!`))),l&&!c&&u.appendChild(G(`span`,`bn`,String(n))),!c){let e=G(`span`,`stars`);for(let t=1;t<=3;t++)e.appendChild(G(`b`,t<=s?`on`:``,`★`));u.appendChild(e)}if(u.addEventListener(`click`,e=>{if(e.stopPropagation(),c){At(u),ue({icon:`🔒`,title:`Önce DAĞ `+(a+1)+`'i bitir`,ms:1500});return}p(`click`),Ot(o,n)}),(n===r||!r&&n===i)&&(_=u),h.appendChild(u),l){let e=G(`span`,`fm-ctown`+(c?` lk`:s?` done`:``),s?`🏚️`:n%10?`🏘️`:`🏰`),t=g[n-1][0];y_(e,`left`,(t<50?t+17:t-17)+`%`),y_(e,`top`,g[n-1][1]+`px`),h.appendChild(e)}}s.appendChild(h);let y=e.cigEndlessOpen(),b=e.cigEndlessBest?e.cigEndlessBest():{tons:0},x=q(`fm-cgrow`+(y?``:` lock`),``,()=>{if(!y){At(x),ue({icon:`🔒`,title:`ÇIĞ SONSUZ için DAĞ 10'u bitir`,ms:1600});return}p(`confirm`),fe(!0);try{n.setMode(`cig`)}catch{}f.onCigEndless&&f.onCigEndless()});K(x,G(`span`,`ic`,`∞`),K(G(`span`,`tx`),G(`b`,``,`ÇIĞ SONSUZ`),G(`small`,``,y?b.tons>0?`REKOR `+g_(b.tons):`Bitmeyen iniş`:`DAĞ 10'u bitir`))),s.appendChild(x);let S=e.cigDailyOpen(),C=q(`fm-cgrow`+(S?``:` lock`),``,()=>{if(!S){At(C),ue({icon:`🔒`,title:`Günün Dağı için DAĞ 3'ü bitir`,ms:1600});return}p(`confirm`),fe(!0);try{n.setMode(`daily`)}catch{}f.onDaily&&f.onDaily()});if(K(C,G(`span`,`ic`,`🏔️`),K(G(`span`,`tx`),G(`b`,``,`GÜNÜN DAĞI #`+v.dailyNum),G(`small`,``,S?v.dailyBest>0?`Rekorun: `+g_(v.dailyBest):`Bugünün özel dağı`:`DAĞ 3'ü bitir`))),s.appendChild(C),_)try{setTimeout(()=>_.scrollIntoView({block:`center`}),30)}catch{}return o}function Nt(e,t,n,r){let i=q(`fm-sb ${e}`,``,()=>{p(`click`),r()},n),a=$n(G(`span`,`ic`),t),o=G(`span`,`fm-bdg off`,``);return a.appendChild(o),K(i,a,G(`span`,`lb`,n)),{b:i,bdg:o,ic:a}}let Pt=()=>{let t=v.endlessBest|0;try{t=Math.max(t,(e&&e.runnerBest?e.runnerBest():0)|0)}catch{}return t};function Ft(){try{n.setMode(`camp`)}catch{}lt(We().current)}function It(){if(!qt(`cig`)){g&&At(g.sCig),ue({icon:`🔒`,title:`Sv ${Wn.cig}'de açılır`,sub:`Bir koşu daha!`,ms:1600});return}try{n.setMode(`cig`)}catch{}Mt()}function Lt(){let e=G(`div`,`fm-main fm-hide`),t={};t.root=e;let r=G(`div`,`fm-top`);t.av=q(`fm-av`,``,()=>{p(`click`),Pe()},`Seviye yolu`);let i=G(`div`,`fm-avc`,`⛄`);t.lvNum=G(`span`,`fm-lv`,`1`),i.appendChild(t.lvNum),t.avName=G(`span`,`fm-nm`,`Oyuncu`),t.avXp=G(`span`,`fm-xp`),t.avXpFill=G(`i`),t.avXpTxt=G(`b`),t.avXp.append(t.avXpFill,t.avXpTxt),K(t.av,i,K(G(`span`,`fm-avt fm-prof`),t.avName,t.avXp)),t.coinsPill=re(`❄️`,``,()=>{p(`click`),f.onShop&&f.onShop()},`fm-cur`),t.crPill=re(`💎`,`cr`,()=>{p(`click`),n.boxes>0?M(n.boxes):De()},`fm-cur`),t.boxBdg=G(`span`,`fm-bdg dot gold off`,`🎁`),t.crPill.el.appendChild(t.boxBdg);for(let[e,n]of[[t.coinsPill.el,`❄️ Al`],[t.crPill.el,`💎 Al`]])e.style.position=`relative`,e.title=n;K(r,t.av,t.coinsPill.el,t.crPill.el);{let t=new Date().getMonth(),n=t>=2&&t<=4?`spring`:t>=5&&t<=7?`summer`:t>=8&&t<=10?`autumn`:`winter`;e.setAttribute(`data-season`,n);let r={spring:`🌸`,summer:`☀️`,autumn:`🍂`,winter:``}[n];if(r){let t=G(`div`,`fm-season`);for(let e=0;e<7;e++){let n=G(`i`,``,r);n.style.left=`${6+e*14}%`,n.style.animationDuration=`${9+e*37%7}s`,n.style.animationDelay=`-${e*53%9}s`,n.style.fontSize=`${13+e%3*4}px`,t.appendChild(n)}e.appendChild(t)}}e.appendChild(r);let a=G(`div`,`fm-logo`);a.setAttribute(`role`,`img`),a.setAttribute(`aria-label`,`PATPAT`),a.appendChild(Zn(`logo`,`fm-wm`,`PATPAT`));let o=G(`span`,`fm-ball`);y_(o,`--i`,`6`),K(o,G(`i`,`e l`),G(`i`,`e r`),G(`i`,`n`)),a.appendChild(o),t.logo=a,t.logoBall=o,e.appendChild(K(G(`div`,`fm-logorow`),a));let c=G(`div`,`fm-mid`),l=G(`div`,`fm-hero`);t.hero=l,t.achoo=G(`div`,`fm-achoo`,`HAPŞUU!`),t.bestV=G(`span`,`bv`,``),t.bestS=G(`span`,`bs`,`Yeti seni bekliyor!`),t.lg=G(`span`,`lg`,``),t.best=K(G(`div`,`fm-best`),K(G(`span`,`bk`,`YETİ RUSH REKORU`),t.lg),t.bestV,t.bestS),t.aura=G(`div`,`fm-aura`),K(l,t.achoo),t.mid=c,t.railL=G(`div`,`fm-rail l`),t.railR=G(`div`,`fm-rail r`),t.rails=K(G(`div`,`fm-rails`),t.railL,t.railR),K(c,l,t.rails),e.appendChild(t.best),e.appendChild(c),e.appendChild(t.aura);let d=G(`div`,`fm-info`);d.setAttribute(`role`,`button`),d.setAttribute(`aria-label`,`Bugün`),d.tabIndex=0,t.multChip=G(`span`,`fm-ichip mult`,`✖️ ×1 ÇARPAN`),t.streakChip=G(`span`,`fm-ichip`,`🔥 0`),K(d,K(G(`div`,`fm-ihead`),t.ihTitle=G(`span`,``,`📅 GÜNLÜK GÖREVLER`),K(G(`div`,`fm-chips`),t.streakChip,t.multChip))),t.mrows=G(`div`,`fm-mrows`),d.appendChild(t.mrows),t.goalBtn=q(`fm-hgoal`,``,()=>{p(`click`),f.onShop&&f.onShop()},`Sıradaki hedef`),d.appendChild(t.goalBtn),d.addEventListener(`click`,()=>{p(`open`),Se()}),d.addEventListener(`keydown`,e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),Se())}),t.streakChip.addEventListener(`click`,e=>{e.stopPropagation(),p(`click`),me()}),t.info=d,e.appendChild(d),t.sum=G(`div`,`fm-sum`,``),d.insertBefore(t.sum,d.firstChild),t.sgoal=q(`fm-sgoal`,``,()=>{p(`click`),t._sgFn&&t._sgFn()},`Sıradaki hedef`),t.sgoal.addEventListener(`click`,e=>e.stopPropagation()),t.sgoal.style.display=`none`,t.twrap=t.rails;let m=G(`div`,`fm-bot`);t.lastChip=q(`fm-lastc`,``,()=>{let e=u();p(`confirm`),e&&(e.k===`cigL`&&f.onCigLevel?f.onCigLevel(e.n,{}):e.k===`cigE`&&f.onCigEndless?f.onCigEndless():e.k===`arena`&&f.onAgar?f.onAgar():e.k===`camp`&&f.onPlayLevel?f.onPlayLevel(e.n):Xe(`endless`))},`Son oynanan`),t.lastChip.style.display=`none`,m.appendChild(t.lastChip),t.play=q(`fm-play`,`OYNA`,()=>{p(`confirm`),Xe(`endless`)},`Oyna: Yeti Rush`),t.play.appendChild(G(`small`,``,`YETİ RUSH`)),K(m,K(G(`div`,`fm-playw`),t.play)),t.chap=q(`fm-chap`,``,()=>{let e=f.chapterOpts?.();if(!e||!e.ok){At(t.chap);return}p(`confirm`),f.onEndless&&f.onEndless({startChapter:e.n})},`Bölümden başla`),t.chap.style.display=`none`,m.appendChild(t.chap),m.appendChild(t.sgoal);let h=(e,t,n,r,i)=>{let a=q(`fm-sb fm-mode `+e,``,()=>{p(`click`),r()},i),o=G(`small`,``,``),s=G(`span`,`fm-bdg dot off`,``);return K(a,$n(G(`span`,`mic`),t),K(G(`span`,`mtx`),G(`b`,``,n),o),s),{b:a,sub:o,bdg:s}},v=h(`camp c-map`,`macera`,`MACERA`,()=>Ft(),`Macera`),y=h(`cig c-cig`,`cig`,`ÇIĞ`,()=>It(),`Çığ`);t.modes=K(G(`div`,`fm-modes`),v.b,y.b),t.cigName=y.b.querySelector?.(`.mtx b`),t.mapSub=v.sub,t.cigSub=y.sub,t.sMap=v.b,t.sCig=y.b,t.bCig=y.bdg,m.appendChild(t.modes),t.today=q(`fm-today`,``,()=>{p(`open`),Se()},`Bugün: ödüller ve görevler`),t.todayBdg=G(`span`,`fm-tbdg off`,``),t.tstat=G(`span`,`tstat`,``),t.tbarFill=G(`i`),K(t.today,G(`span`,`tic`,`📅`),G(`span`,`ttx`,`BUGÜN`),t.tstat,t.todayBdg,K(G(`span`,`tbar`),t.tbarFill)),d.appendChild(K(G(`div`,`fm-todaywrap`),t.today)),t.arena=q(`fm-arena`,``,()=>{p(`confirm`),f.onAgar&&f.onAgar()},`Kartopu Arena`),K(t.arena,$n(G(`span`,`ico`),`arena`),K(G(`span`,`tx`),G(`b`,``,`KARTOPU ARENA`),G(`small`,``,`Dev harita · botlar`))),m.appendChild(t.arena);let b=Nt(`c-pow`,`💪`,`GÜÇ`,()=>Oe());t.sPow=b.b,t.bPow=b.bdg;let x=Nt(`c-shop`,`👕`,`Dolap`,()=>{f.onShop&&f.onShop()}),S=Nt(`c-mis`,`📜`,`Görevler`,()=>De());t.sShop=x.b,t.sMis=S.b;let C=Nt(`c-pass`,`🛂`,`Pasaport`,()=>{try{localStorage.setItem(`patpat.stampsSeen`,String(n.stamps().filter(e=>e.got).length))}catch{}_e(),Ht()});t.passBdg=C.bdg,t.sPass=C.b,t.vil=q(`fm-rc fm-vil`,``,()=>{p(`click`),Fe()},`Yeti Köyü`),t.vilBdg=G(`span`,`fm-bdg dot gold off`,`!`),K(t.vil,$n(G(`span`,`ri`),`🏡`),G(`span`,`rl`,`KÖY`),t.vilBdg),t.railL.appendChild(t.vil);let w=Nt(`c-set`,`⚙️`,`Ayarlar`,()=>Te());t.xchip=G(`span`,`fm-xchip`,``),t.xchip.style.display=`none`,S.ic.appendChild(t.xchip),t.bMis=S.bdg,t.bShop=x.bdg,m.appendChild(K(G(`div`,`fm-secrow`),b.b,x.b,S.b,C.b,w.b)),e.appendChild(m),s.appendChild(e);{let e=0;window.addEventListener(`resize`,()=>{clearTimeout(e),e=setTimeout(()=>{if(_&&g)try{Ht()}catch{}},250)})}return Yn(t),g=t,t}function Rt(e){let t=e.tiers.find(e=>e.state===`locked`);if(!t)return 1;let n=[...e.tiers].reverse().find(t=>t.need<=e.tokens),r=n?n.need:0;return Math.max(0,Math.min(1,(e.tokens-r)/Math.max(1,t.need-r)))}function zt(){let r=qt,i=[],a=(()=>{try{return n.levelInfo().level}catch{return 1}})();try{let e=n.missions(),t=n.multiplier();if(r(`tasks`)&&e.length&&t<n.maxMultiplier()){let n=null;for(let t of e)!t.done&&t.goal>0&&(!n||t.value/t.goal>n.value/n.goal)&&(n=t);n?i.push({rank:4,name:n.text,frac:Math.min(1,n.value/n.goal),txt:`${Math.floor(n.value)}/${n.goal}`,fn:()=>De()}):i.push({rank:4,name:`Görev seti → ×${t+1}`,frac:1,txt:`${e.length}/${e.length}`,fn:()=>De()})}}catch{}try{let e=We();if(r(`map`)&&!e.done){let t=Sn(e.current),n=(e.current-1)%r_;i.push({name:`MACERA Act ${t?t.act:1}`,frac:n/r_,txt:`${n}/${r_}`,fn:()=>Ft()})}}catch{}try{let t=e.cigNext();if(r(`cig`)&&(e.cigCleared()|0)<40){let n=e.cigTownPct(t);i.push({rank:1,name:`Kasaba ${t}`,frac:n/100,txt:`%${n}`,fn:()=>It()})}}catch{}try{let e=ot(),t=e.ids.length,o=e.ids.filter(t=>e.got[t]).length;a>=8&&r(`map`)&&t&&o<t&&i.push({name:`Yıldız Fırtınası: 2 kat ödül`,frac:.5+.4*o/t,txt:`${o}/${t}`,fn:()=>{try{n.setMode(`camp`)}catch{}lt(e.ids.find(t=>!e.got[t]))}})}catch{}try{let e=n.village().slots.filter(e=>e.open&&e.cost).sort((e,t)=>e.cost-t.cost)[0];r(`rails`)&&e&&i.push({rank:2,name:`${t(`Köy`)}: ${t(i_[e.id])} ${e.level+1}`,frac:Math.min(.97,D()/e.cost),txt:`${m_(Math.min(D(),e.cost))}/${m_(e.cost)} ❄️`,fn:()=>Fe(e.id)})}catch{}try{let e=n.levelInfo(),r=n.levelRoad().find(e=>e.milestone&&!e.unlocked);r&&i.push({rank:3,name:`${t(`Sv`)} ${r.level}: ${t(r.milestone.name).split(` · `)[0]}`,frac:Math.min(.96,(e.level-1+e.cur/Math.max(1,e.need))/Math.max(1,r.level-1))*.9,txt:`${e.level}/${r.level}`,fn:()=>Pe()})}catch{}try{let t=We(),r=n.mastery(),a=Object.keys(r.kabus).length,o=Object.keys(r.acts).length;(e.cigCleared()|0)>=40&&a<40&&i.push({name:`KABUS tacı`,frac:.5+.4*a/40,txt:`👑 ${a}/40`,fn:()=>{bt=!0,It()}}),t.done&&o<10&&i.push({name:`Perde tacı`,frac:.5+.4*o/10,txt:`👑 ${o}/10`,fn:()=>Ft()})}catch{}let o=null;for(let e of i)(!o||(a<8?(e.rank||9)<(o.rank||9):e.frac>o.frac))&&(o=e);return o}function Ht(){let r=g;if(!r)return;let i=n.levelInfo();r.lvNum.textContent=String(i.level);let a=``;try{a=localStorage.getItem(`patpat.agar.nick`)||``}catch{}r.avName.textContent=a||`Oyuncu`,r.avXpTxt.textContent=`${m_(i.cur)}/${m_(i.need)}`,r.avXpFill.style.width=`${Math.round(Math.max(0,Math.min(1,i.cur/Math.max(1,i.need)))*100)}%`,r.coinsPill.set(D(),!1),r.crPill.set(n.crystals,!1);try{let e=ye().count;r.todayBdg.textContent=e>9?`9+`:String(e),r.todayBdg.classList.toggle(`off`,!e),r.today.classList.toggle(`hot`,e>0)}catch{}try{let e=n.season(),t=n.daily().streak;r.tstat.textContent=t>0?`🔥 ${t}`:``,y_(r.tbarFill,`--f`,String(Rt(e))),r.today.classList.toggle(`sea`,e.ready>0)}catch{}try{let t=We();r.mapSub.textContent=`Bölüm ${t.current} · ⭐ ${t.totalStars}/${t.maxStars}`,r.cigSub.textContent=`Kasabayı yık · ${e.cigCleared()|0}/40`;let n=!(e.cigCleared()|0)&&Kt()>=1&&qt(`cig`);r.cigName&&(r.cigName.textContent=n?`KASABAYI EZ!`:`ÇIĞ`),n&&(r.cigSub.textContent=`DAĞ 1`),qt(`cig`)||(r.cigSub.textContent=`🔒 Sv ${Wn.cig} · kasabayı ez`),r.sCig.classList.toggle(`locked`,!qt(`cig`)),r.sCig.classList.toggle(`first`,n)}catch{}try{let e=f.chapterOpts?.();r.chap.style.display=e?``:`none`,e&&(r.chap.textContent=e.label+` · ❄️ `+e.price,r.chap.disabled=!e.ok)}catch{}let o=n.multiplier();r.multChip.textContent=`✖️ ×${o} ÇARPAN`;let s=Pt(),c=(()=>{try{return e.cigEndlessBest?e.cigEndlessBest():null}catch{return null}})(),l=(()=>{try{return e.cigCleared()|0}catch{return 0}})();r.bestV.textContent=s>0?`${m_(s)} puan`:`İLK KOŞU?`;let d={tons:0,dist:0};try{d=e&&e.cigEndlessBest?e.cigEndlessBest():d}catch{}let m=0,h=0;try{m=e.cigCleared(),h=e.cigLvTotalStars()}catch{}let _=0;try{_=e.runnerTodayBestScore?e.runnerTodayBestScore()|0:0}catch{}try{let n=fn(dn(s)),i=e.runnerRv?e.runnerRv():null,a=xg(),o=i&&i.wk===a&&i.wb>0?Tg(Cg(a,i.A,bg()),i.wb):0;r.lg.textContent=n?` ${n.icon} ${(t(n.name)+` `+n.label.slice(n.name.length+1)).toUpperCase()}${o?` · #`+o:``}`:``,r.lg.style.color=n?`#23538d`:``}catch{r.lg.textContent=``}let v=``;try{let t=e.runnerRv?e.runnerRv():null,r=xg();if(t&&t.wk===r&&t.wb>0){let e=Cg(r,t.A,bg()),n=Eg(e,t.wb);n>=0&&(v=`Bu hafta: #${Tg(e,t.wb)} · sıradaki ${wg(r,n+1)} ${m_(e[n])} (senin haftan ${m_(t.wb)})`)}if(!v){let e=n.missionsReport();e&&e.rows&&e.rows.length&&(v=`Sıradaki: SET ${e.rows.filter(e=>e.done).length}/${e.rows.length} · ×${e.mult}`)}}catch{v=``}r.bestS.textContent=s>0?_>=s?`BUGÜN REKOR! ${m_(_)} puan`:_>0?`Bugün ${m_(_)} puan · rekora ${m_(s-_)}`:v||`Sıradaki: ${m_(s+1)} puan`:m>0?`ÇIĞ: DAĞ ${m} · ⭐ ${h}`:d.tons>0?`ÇIĞ: ${g_(d.tons)}`:`Yeti seni kovalıyor!`,v_(r.mrows);let y={tasks:[],claimable:0};try{y=n.dailyTasks()}catch{}r.ihTitle.textContent=`📅 GÜNLÜK GÖREVLER`,r.xchip.textContent=y.claimable?String(y.claimable):``,r.xchip.style.display=y.claimable?``:`none`;for(let e of y.tasks){let t=G(`div`,`fm-mr${e.claimed?` got done`:e.done?` done claim`:``}`),n=G(`span`,`mb`),i=G(`i`);i.style.width=`${Math.round(Math.max(0,Math.min(1,e.value/Math.max(1,e.goal)))*100)}%`,n.appendChild(i),K(t,G(`span`,`mi`,e.icon),G(`span`,`mt`,e.text.replace(/^[^:]+: /,``)),n,G(`span`,`mn`,e.claimed?`✓`:e.done?`AL!`:e.goal>1?`${m_(e.value)}/${m_(e.goal)}`:`0/1`)),r.mrows.appendChild(t)}let b={available:!1,streak:0};try{b=n.dailyBadge()}catch{}r.streakChip.textContent=b.reward?`🔥 ${b.streak} gün · AL`:`🔥 ${b.streak} gün`,r.streakChip.classList.toggle(`hot`,!!b.reward);let x=b.available||y.claimable?`reward`:s<=0?`first`:``;r.root.setAttribute(`data-att`,x),s<=0&&x!==`first`&&(r.bestV.textContent=l>0||c&&c.tons>0?`RUSH'I DENE!`:`İLK KOŞU?`);{let e=[];try{e=n.todayCard()}catch{}let t=(()=>{try{return ye()}catch{return{count:0}}})(),i=e.filter(e=>e.done||e.claimed).length,a={login:`🎁`,challenge:`🏃`,village:`🏡`};r.info.classList.add(`cmp`),r.info.classList.toggle(`hot`,t.count>0),v_(r.sum);let o=G(`span`,`sp tdc`);for(let t of e)o.appendChild(G(`i`,t.done||t.claimed?`on`:t.type===`task`&&t.done?`rdy`:``,t.done||t.claimed?`✓`:a[t.type]||t.icon||`•`));K(r.sum,G(`span`,`sl`,`BUGÜN ${i}/${e.length}`),o,b.streak>0?G(`span`,`ss`,`🔥${b.streak}`):null,t.count?G(`span`,`sr rdy`,`AL ${t.count}`):G(`span`,`sr`,`›`)),r._dailyBonus=!1}try{let e=[];try{if(!n.unlocked(`season`))throw Error(`locked`);let t=n.season(),r=Rt(t),i=Math.max(0,Math.min(1,t.claimed/Math.max(1,t.total)));t.daysLeft<=3&&t.msLeft>0&&e.push({ic:`⏳`,lb:`Sezon ${t.msLeft<864e5?Math.max(1,Math.ceil(t.msLeft/36e5))+`s`:t.daysLeft+`g`}`,red:!0,rank:-1,fn:()=>ge(),aria:`Sezon bitiyor`}),e.push({sez:!0,hot:t.ready>0,frac:r,gf:i,lb:`Sezon ${t.claimed}/${t.total}`,rank:-2,fn:()=>ge(),aria:`Sezon Avı`})}catch{}let t=e.map((e,t)=>({c:e,i:t})).sort((e,t)=>e.c.rank-(e.c.hot?.5:0)-(t.c.rank-(t.c.hot?.5:0))||e.i-t.i).map(e=>e.c),i=0;try{i=r.mid.clientHeight}catch{}i>0||(i=300);let a=Ut(`patpat.ftueGate`)===`on`||(n.level|0)<6,o=Math.max(1,Math.min(a?2:3,Math.floor((i+9)/72)));for(let e of[...r.railR.children])e.remove();for(let e of[...r.railL.querySelectorAll(`.fm-rc:not(.fm-vil)`)])e.remove();let s=e=>{let t=q(`fm-rc${e.red?` red`:e.hot?` hot`:``}`,``,()=>{p(`click`),e.fn()},e.aria||e.lb),n=G(`span`,`ri`);if(e.sez){let t=`http://www.w3.org/2000/svg`,r=2*Math.PI*9,i=document.createElementNS(t,`svg`);i.setAttribute(`viewBox`,`0 0 24 24`),i.setAttribute(`class`,`fm-sring`);let a=(e,n)=>{let r=document.createElementNS(t,e);for(let e in n)r.setAttribute(e,n[e]);return i.appendChild(r),r};a(`circle`,{class:`bg`,cx:12,cy:12,r:9}),a(`circle`,{class:`fg`,cx:12,cy:12,r:9,"stroke-dasharray":`${(r*e.frac).toFixed(1)} ${r.toFixed(1)}`});let o=a(`text`,{x:12,y:12.5});o.textContent=`🧣`,o.setAttribute(`style`,`filter:grayscale(${40-Math.round(e.gf*40)}%)`),n.appendChild(i)}else $n(n,e.ic);return K(t,n,G(`span`,`rl`,e.lb)),t};t.slice(0,o).forEach(e=>r.railR.appendChild(s(e))),t.slice(o,o+0).forEach(e=>r.railL.appendChild(s(e)))}catch{}try{let e=zt();if(e){r._sgFn=e.fn,r.sgoal.style.display=``,r.sgoal.classList.remove(`claim`),v_(r.sgoal);let t=G(`span`,`sg-b`),n=G(`i`);n.style.width=Math.round(e.frac*100)+`%`,t.appendChild(n),K(r.sgoal,G(`span`,`sg-t`,`HEDEF`),G(`span`,`sg-n`,e.name),t,G(`span`,`sg-c`,e.txt||``))}else r.sgoal.style.display=`none`}catch{r.sgoal.style.display=`none`}try{let e=n.firstSteps();e.pending.length&&!ae&&!an()&&Ut(`patpat.ftue`)===`1`&&(ae=!0,n.firstStepsSeen(),ue({icon:`🎁`,title:`İLK ADIMLAR ÖDÜLÜ!`,sub:e.pending.map(e=>e.split(` · `).map(e=>e.replace(/^(Bedava skin:) (.*)$/,(e,n,r)=>t(n)+` `+t(r))).map(t).join(` · `)).join(` | `),kind:`gold`,ms:3600,menuOnly:!0}))}catch{}let S=null;try{S=M_(e)}catch{S=null}r.goalBtn.style.display=`none`;{let t=L_(e);r.bShop.className=`fm-bdg dot gold`+(S&&S.ready||t?` pulse`:` off`),r.bShop.textContent=`!`}try{let e=n.stamps().filter(e=>e.got).length,t=0;try{t=parseInt(localStorage.getItem(`patpat.stampsSeen`)||`0`,10)||0}catch{}let i=Math.max(0,e-t);r.passBdg.textContent=i?String(i):``,r.passBdg.className=`fm-bdg dot${i?` pulse`:` off`}`}catch{}try{let e=n.village(),t=e.slots.some(e=>e.open&&e.cost&&e.cost<=D());r.vilBdg.className=`fm-bdg dot gold`+(e.available||t?` pulse`:` off`),r.vil.classList.toggle(`hot`,e.available)}catch{}let C=n.boxes|0;r.boxBdg.textContent=C>1?String(C):`🎁`,r.boxBdg.className=`fm-bdg dot gold${C>0?` pulse`:` off`}`;try{let e=ke();r.bPow.textContent=`!`,r.bPow.className=`fm-bdg dot gold${e&&e.afford?` pulse`:` off`}`}catch{}{let e=Dt().length;r.bCig.textContent=e?`!`:``,r.bCig.className=`fm-bdg dot${e?` pulse`:` off`}`}let w=n.unclaimedCount();r.bMis.textContent=String(w),r.bMis.className=`fm-bdg${w<=0?` off`:``}`;let T=!1;for(let e of[r.bMis,r.boxBdg,r.vilBdg,r.bPow,r.bShop,r.passBdg,r.bCig])if(e&&!e.classList.contains(`off`)){if(!T){T=!0;continue}e.classList.add(`off`)}try{Yt(r)}catch{}r.modes.style.display=r.sMap.style.display===`none`&&r.sCig.style.display===`none`?`none`:``;try{let e=u(),t=!e||e.k===`rush`?``:e.k===`cigE`?`ÇIĞ SONSUZ`:e.k===`cigL`?`ÇIĞ Sv `+e.n:e.k===`arena`?`KARTOPU ARENA`:`MACERA `+e.n;r.lastChip.textContent=t?`↻ Tekrar oyna: `+t:``,r.lastChip.style.display=t?``:`none`}catch{}}let Ut=e=>{try{return localStorage.getItem(e)}catch{return null}},Wt=(e,t)=>{try{localStorage.setItem(e,t)}catch{}};function Kt(){try{return e.runsTotal?e.runsTotal():99}catch{return 99}}function qt(e){return Ut(`patpat.ftueGate`)===`on`?Wn[e]?!!n.unlocked(e):Rn(e,Kt()):!0}let Jt={shop:`Dolap`,daily:`Günlük ödül`,tasks:`Görevler`,cig:`ÇIĞ`,map:`MACERA`,gems:`💎`,rails:`BUGÜN`,globe:`Kar Küresi`,post:`Yeti Postası`,pass:`Pasaport`,arena:`KARTOPU ARENA`};function Yt(e){if(!e._ftueBusy&&_&&!Qt&&Kt()>=1&&(Ut(`patpat.ftue`)!==`1`||an())&&Xt(e),Ut(`patpat.ftueGate`)!==`on`){e.arena&&(e.arena.style.display=n.unlocked(`arena`)?``:`none`);return}let r=Kt(),i=(()=>{try{return n.level}catch{return 6}})();r>=5&&i>=6&&Wt(`patpat.ftueGate`,`off`);let a=r<5||i<6,o=[],s=(e,i)=>{if(!e)return;let s=Wn[i]?!!n.unlocked(i):Rn(i,r);e.style.display=a&&!s?`none`:``,s&&a&&Ut(`patpat.new.`+i)!==`1`&&(e.classList.add(`fm-new`),e.setAttribute(`data-new`,t(`YENİ!`)),e._newWired||(e._newWired=!0,e.addEventListener(`click`,()=>{Wt(`patpat.new.`+i,`1`),e.classList.remove(`fm-new`)},!0)),Ut(`patpat.newt.`+i)!==`1`&&(Wt(`patpat.newt.`+i,`1`),o.push(i)))};s(e.crPill.el,`gems`),s(e.info,`tasks`),s(e.today,`rails`),s(e.railR,`rails`),s(e.vil,`rails`),s(e.sPass,`pass`),s(e.arena,`arena`),s(e.sCig,`cig`),s(e.sMap,`map`),s(e.sShop,`shop`),s(e.sPow,`shop`),s(e.sMis,`tasks`),e.sCig.style.display=``,o.length&&r>=2&&!ae&&(ae=!0,ue({icon:`✨`,title:`YENİ AÇILDI!`,sub:[...new Set(o.map(e=>t(Jt[e])))].slice(0,3).join(` · `),kind:`gold`,ms:2800,menuOnly:!0}))}function Xt(r){let i=an();if(Ut(`patpat.ftueCeleb`)===`1`&&!i){Wt(`patpat.ftue`,`1`);return}r._ftueBusy=!0,ae=!0;let a=0;try{if(i){rn=!1,e.grantCoupon(Bn.couponPct),e.markWheelSeen(),e.setWheelDay(n.today());let t=sn();e.addCoins(t),a+=t}}catch{}if(Ut(`patpat.ftueCeleb`)!==`1`){Wt(`patpat.ftueCeleb`,`1`);try{e.addCoins(Bn.ftue),a+=Bn.ftue}catch{}}let o=G(`div`,`fm-ftue`),s=G(`div`,`fm-ftcard`);o.appendChild(s);let c=e=>{Wt(`patpat.ftue`,`1`),o.remove(),r._ftueBusy=!1,r._ftueEnd=null,_&&Ht(),e&&f.onShop&&f.onShop()};r._ftueEnd=()=>c(!1),K(s,G(`div`,`ftc-ic`,`🎉`),G(`div`,`ftc-t`,`HOŞ GELDİN!`));let l=[];try{l=n.firstSteps().pending,l.length&&n.firstStepsSeen()}catch{l=[]}for(let e of l)K(s,G(`div`,`ftc-d`,`🎁 ${e.split(` · `).map(e=>e.replace(/^(Bedava skin:) (.*)$/,(e,n,r)=>t(n)+` `+t(r))).map(t).join(` · `)}`));a&&K(s,G(`div`,`ftc-d`,`❄️ Kar tanesi hediyesi: +${a}`)),i&&K(s,G(`div`,`ftc-d`,`🎟️ İlk alışverişte %${Bn.couponPct} indirim`));let u=G(`div`,`ftc-row`);u.appendChild(q(`ftc-skip`,`SONRA`,()=>{p(`click`),c(!1)})),u.appendChild(q(`ftc-go`,`DOLABA GİT!`,()=>{p(`confirm`),c(!0)})),s.appendChild(u);try{ee(70),p(`confirm`)}catch{}r.root.appendChild(o)}let Zt=(()=>{try{return new URLSearchParams(location.search)}catch{return new URLSearchParams(``)}})(),Qt=Zt.has(`wheel`),$t=!Qt&&[`debug`,`auto`,`play`,`cig`,`endless`].some(e=>Zt.has(e)),en=[{t:t(`İNDİRİM`),t2:i()===`en`?`50%`:`%50`,c:`url(#fmwD)`,disc:!0,w:0},{t:`❄ 100`,coins:100,c:`#3fc1ff`,w:25},{t:`💎 2`,cr:2,c:`#b07bff`,w:6},{t:`❄ 250`,coins:250,c:`#35c46a`,w:12},{t:`🎁`,t2:`SANDIK`,box:1,c:`#ffae00`,w:8},{t:`❄ 50`,coins:50,c:`#2f7dff`,w:30},{t:`💎 1`,cr:1,c:`#ff6fb5`,w:15},{t:`❄ 500`,coins:500,c:`#ffe14a`,dk:!0,w:4}],tn=null,nn=0,rn=Qt;function an(){if($t)return!1;if(rn)return!0;try{return!!e.wheelSeen&&!e.wheelSeen()}catch{return!1}}function on(e=650){clearTimeout(nn),!tn&&an()&&(Ut(`patpat.ftueGate`)===`on`&&Kt()<1||(nn=setTimeout(()=>{if(_&&!tn&&an()&&Qt&&!g?._ftueBusy){if(y||b||x||P||Ke||document.querySelector(`.ftue-splash, .fm-ftue, .cs-root`)){on(1500);return}cn(!0)}},e)))}function sn(){let t=0;try{t=Math.min(...Nn.filter(t=>t.price>0&&!(t.unlock&&(t.unlock.stars||t.unlock.secret))&&!e.isOwned(`skin`,t.id)).map(e=>e.price))}catch{}return Hn(t,e.coins)}function cn(r,i){if(tn)return;if(!r&&!i)try{if(e.wheelDay()===n.today()){qn.rewardedAvailable()?ue({icon:`🎡`,title:`EK ÇEVİRME`,sub:`Reklam izle, bir kez daha çevir`,kind:`gold`,ms:3500,onTap:()=>{qn.rewarded(`wheel`).then(e=>{e&&cn(!1,!0)}).catch(()=>{})}}):ue({icon:`🎡`,title:`ŞANS ÇARKI`,sub:`Yarın yeniden çevir!`,ms:1800});return}}catch{return}p(`open`);let a=`http://www.w3.org/2000/svg`,o=G(`div`,`fm-wheel`);o.setAttribute(`role`,`dialog`),o.setAttribute(`aria-modal`,`true`),o.setAttribute(`aria-label`,`Şans Çarkı`);let c=G(`div`,`wbox`),l=document.createElementNS(a,`svg`);l.setAttribute(`viewBox`,`-112 -112 224 224`),l.setAttribute(`class`,`wh`);let u=(e,t,n)=>{let r=document.createElementNS(a,t);for(let e in n)r.setAttribute(e,n[e]);return e.appendChild(r),r},d=u(u(l,`defs`,{}),`linearGradient`,{id:`fmwD`,x1:0,y1:0,x2:0,y2:1});u(d,`stop`,{offset:`0`,"stop-color":`#ff3d6e`}),u(d,`stop`,{offset:`1`,"stop-color":`#ff8a1f`}),u(l,`circle`,{r:108,fill:`#17345c`});let f=u(l,`g`,{class:`wrot`}),m=(e,t)=>{let n=e*Math.PI/180;return`${(Math.sin(n)*t).toFixed(2)} ${(-Math.cos(n)*t).toFixed(2)}`};en.forEach((e,t)=>{let n=t*45-22.5,r=t*45+22.5;u(f,`path`,{d:`M0 0 L${m(n,100)} A100 100 0 0 1 ${m(r,100)} Z`,fill:e.c,stroke:e.disc?`#ffe14a`:`#17345c`,"stroke-width":e.disc?4:2.5});let i=u(f,`g`,{transform:`rotate(${t*45})`}),a=u(i,`text`,{x:0,y:e.t2?-72:-64,"font-size":e.disc?14:e.t===`🎁`?24:16});if(a.textContent=e.t,e.dk&&a.setAttribute(`class`,`dk`),e.t2){let t=u(i,`text`,{x:0,y:e.disc?-52:-50,"font-size":e.disc?22:12});t.textContent=e.t2}});for(let e=0;e<8;e++)u(l,`circle`,{cx:m(e*45+22.5,104).split(` `)[0],cy:m(e*45+22.5,104).split(` `)[1],r:3.2,fill:`#fff3b0`});u(l,`circle`,{r:19,fill:`#fff`,stroke:`#17345c`,"stroke-width":4});let g=u(l,`text`,{x:0,y:1,"font-size":18,class:`dk`});g.textContent=`★`;let v=document.createElementNS(a,`svg`);v.setAttribute(`viewBox`,`0 0 38 46`),v.setAttribute(`class`,`wptr`),u(v,`path`,{d:`M4 6 Q19 -2 34 6 L19 44 Z`,fill:`#ff3d3d`,stroke:`#17345c`,"stroke-width":3.5,"stroke-linejoin":`round`}),u(v,`circle`,{cx:19,cy:10,r:4,fill:`#fff`}),K(c,l,v);let y=q(`wgo`,`ÇEVİR!`,()=>T(),`Çarkı çevir`);K(o,G(`div`,`wt`,`ŞANS ÇARKI`),G(`div`,`ws`,r?`Hoş geldin hediyesi: bir kez çevir!`:`Günlük bedava çevirme`),c,y),r||o.appendChild(q(`wx`,`✕`,()=>{b||C()},`Kapat`)),(s||document.body).appendChild(o),tn=o;let b=!1,x=0,S=0;function C(){if(o.remove(),tn===o&&(tn=null),_)try{Ht()}catch{}}function w(){let e=en.map((e,t)=>({s:e,i:t})).filter(e=>e.s.w>0),t=Math.random()*e.reduce((e,t)=>e+t.s.w,0);for(let n of e)if(t-=n.s.w,t<=0)return n.i;return e[0].i}function T(){if(b)return;b=!0,y.disabled=!0;let t=r?0:w(),i=en[t];try{r?(rn=!1,e.grantCoupon(Bn.couponPct),e.markWheelSeen(),e.setWheelDay(n.today()),S=sn(),e.addCoins(S)):(e.setWheelDay(n.today()),i.coins&&e.addCoins(i.coins),i.cr&&n.addCrystals(i.cr),i.box&&n.addBoxes(i.box))}catch{}let a=t*45+(Math.random()*2-1)*12,s=x+2160+((-a-x)%360+360)%360,c=4200,l=performance.now(),u=Math.floor((x+22.5)/45),d=0,m=e=>1-(1-e)**4,g=e=>{if(!o.isConnected)return;let t=e-l,n;if(t<c)n=x+(s+6-x)*m(t/c);else if(t<4650){let e=(t-c)/450;n=s+6-6*(.5-.5*Math.cos(Math.PI*e))}else n=s;f.setAttribute(`transform`,`rotate(${n.toFixed(2)})`);let r=Math.floor((n+22.5)/45);if(r!==u&&(u=r,e-d>45&&(d=e,p(`click`),v.classList.remove(`tk`),v.getBoundingClientRect(),v.classList.add(`tk`),setTimeout(()=>v.classList.remove(`tk`),110))),t<4650){h?requestAnimationFrame(g):setTimeout(()=>g(performance.now()),16);return}x=s%360,E(i)};h?requestAnimationFrame(g):setTimeout(()=>g(performance.now()),16)}function E(e){o.classList.add(`done`),y.remove();let n=o.querySelector(`.wx`);n&&n.remove();let r=G(`div`,`wres`);if(e.disc){let e=G(`div`,`rd`);K(e,document.createTextNode(`Marketteki ilk alımında `),G(`b`,``,`%50 İNDİRİM!`)),K(r,G(`div`,`ri`,`🎟`),G(`div`,`rt`,`TEBRİKLER!`),e,G(`div`,`rd`,`🎟 Kuponun Dolap'ta seni bekliyor.`),G(`div`,`rd`,t(`+${m_(S)} ❄️ hediye!`)))}else{let t=e.coins?`+${m_(e.coins)} ❄️`:e.cr?`+${e.cr} 💎`:`🎁 Kostüm sandığı (+1 kutu)`;K(r,G(`div`,`ri`,e.coins?`❄️`:e.cr?`💎`:`🎁`),G(`div`,`rt`,`TEBRİKLER!`),G(`div`,`rd`,t),G(`div`,`rd`,`Yarın yine çevir!`))}r.appendChild(q(`wok`,`TAMAM`,()=>{p(`click`),C()})),o.appendChild(r),p(`confirm`),ee(90),k(r,e.disc?`🎉`:e.coins?`❄️`:e.cr?`💎`:`🎁`,16,120)}}let pn=0,hn=0,gn=!1,_n=!1,vn=[],yn=``;function bn(e,t,n){ue({icon:e,title:t,sub:n,kind:`egg`,ms:2600})}function Tn(){g&&(g.logo.classList.remove(`spin`,`squish`),g.logo.offsetWidth,g.logo.classList.add(`spin`),setTimeout(()=>g&&g.logo.classList.remove(`spin`),1250),ee(70),p(`confirm`))}function En(){if(!g)return;let e=Date.now();if(e-hn>1500&&(pn=0),hn=e,pn++,pn>=7){pn=0,Tn(),n.egg(`logo`);return}g.logo.classList.remove(`squish`,`spin`),g.logo.offsetWidth,g.logo.classList.add(`squish`),p(`click`)}function On(e){if(vn.push(e),vn.length>d_.length&&vn.shift(),!(vn.length<d_.length)){for(let e=0;e<d_.length;e++){let t=d_[e],n=vn[e];if(n!==t&&(n!==`tap`||t!==`a`&&t!==`b`))return}vn.length=0,n.egg(`konami`),bn(`🎮`,`HİLE YOK!`,`Konami kodunu buldun... ama hile yok :)`),ee(50),p(`confirm`)}}function kn(){if(g){g.achoo.classList.remove(`on`),g.achoo.offsetWidth,g.achoo.classList.add(`on`),setTimeout(()=>{g&&(k(g.hero,`❄️`,18,130),p(`confirm`))},650),setTimeout(()=>{g&&g.achoo.classList.remove(`on`)},1700);try{f.onSneeze&&f.onSneeze()}catch{}n.egg(`sneeze`)}}let jn=0,Mn=0,Fn=!1;try{Fn=!!(typeof window<`u`&&window.__patpatGold)}catch{Fn=!1}function I(e,t){if(!g||g.hero.querySelectorAll(`.fm-puff`).length>16)return;let n=G(`i`,`fm-ring`);n.style.left=`${Math.round(e)}px`,n.style.top=`${Math.round(t)}px`,g.hero.appendChild(n),setTimeout(()=>n.remove(),560);for(let n=0;n<6;n++){let r=G(`i`,`fm-puff`),i=n/6*Math.PI*2+Math.random()*.8,a=34+Math.random()*30;y_(r,`--dx`,`${Math.round(Math.cos(i)*a)}px`),y_(r,`--dy`,`${Math.round(Math.sin(i)*a*.8-8)}px`),y_(r,`--s`,`${Math.round(9+Math.random()*9)}px`),r.style.left=`${Math.round(e)}px`,r.style.top=`${Math.round(t)}px`,g.hero.appendChild(r),setTimeout(()=>r.remove(),620)}}function Kn(){let e=typeof document<`u`?document.getElementById(`c`):null;e&&(e.classList.remove(`fm-hop`),e.offsetWidth,e.classList.add(`fm-hop`),setTimeout(()=>e.classList.remove(`fm-hop`),380))}function L(){Fn=!0;let e=Pn(!0);try{f.onBallGold&&(f.onBallGold(),e=!0)}catch{}g&&(g.root.classList.add(`fm-gold`),e&&g.root.classList.add(`fm-real`)),n.egg(`goldball`),ee(46),p(`confirm`),ue({icon:`🥇`,title:`ALTIN TOP!`,sub:`Kartopun bu oturumluk altına döndü`,kind:`gold`,ms:2200})}function Jn(e){if(!g)return;try{if(e&&f.villagePick&&Le(f.villagePick(e.clientX,e.clientY)))return}catch{}let t=performance.now();jn=t-Mn<1e3?jn+1:1,Mn=t,p(`pof`);let n=!1;try{f.onBallTap&&(f.onBallTap(jn),n=!0)}catch{}n||Kn();let r=g.hero.getBoundingClientRect();I(e&&Number.isFinite(e.clientX)?e.clientX-r.left:r.width/2,e&&Number.isFinite(e.clientY)?e.clientY-r.top:r.height/2),g.logoBall.classList.remove(`hop`),g.logoBall.offsetWidth,g.logoBall.classList.add(`hop`),jn>=10&&(jn=0,Fn?(ee(18),p(`confirm`)):L())}function Yn(e){Fn&&e.root.classList.add(`fm-gold`),e.logo.addEventListener(`click`,e=>{if(e.stopPropagation(),gn){gn=!1;return}En()});let t=0,n=0,r=!1,i=0,a=()=>{i&&(clearTimeout(i),i=0)},o=e=>{if(window.removeEventListener(`pointerup`,o),window.removeEventListener(`pointercancel`,s),a(),!r)return;if(r=!1,_n){_n=!1;return}let i=e.clientX-t,c=e.clientY-n,l=Math.abs(i),u=Math.abs(c);if(Math.max(l,u)<36){On(`tap`);return}gn=!0,On(l>u?i>0?`right`:`left`:c>0?`down`:`up`)},s=()=>{r=!1,a(),window.removeEventListener(`pointerup`,o),window.removeEventListener(`pointercancel`,s)};e.hero.addEventListener(`pointerdown`,e=>{Jn(e),r=!0,gn=!1,_n=!1,t=e.clientX,n=e.clientY,a(),i=setTimeout(()=>{i=0,_n=!0,kn()},3e3),window.addEventListener(`pointerup`,o),window.addEventListener(`pointercancel`,s)}),e.hero.addEventListener(`pointermove`,e=>{r&&i&&Math.hypot(e.clientX-t,e.clientY-n)>30&&a()}),e.hero.addEventListener(`contextmenu`,e=>e.preventDefault())}let Xn=e=>{if(!e||e.repeat)return;if(e.key===`Escape`){$e();return}if(y&&y.id===`map`&&y.goAct&&(e.key===`ArrowLeft`||e.key===`ArrowRight`)){y.goAct(y.act+(e.key===`ArrowRight`?1:-1));return}if(!_||y||b||x||Ke||P||e.ctrlKey||e.metaKey||e.altKey)return;let t=String(e.key||``),r={ArrowUp:`up`,ArrowDown:`down`,ArrowLeft:`left`,ArrowRight:`right`};if(r[t])On(r[t]);else if(t.length===1){let e=t.toLowerCase();(e===`b`||e===`a`)&&On(e),yn=(yn+e).slice(-6),yn===s_.toLowerCase()&&(yn=``,ee(110),p(`confirm`),bn(`⌨️`,`SİHİRLİ KELİME!`,`PATPAT! Konfeti yağsın.`),n.egg(`typed`))}};typeof window<`u`&&window.addEventListener&&window.addEventListener(`keydown`,Xn);function Qn(){er(),S=setInterval(()=>{C++,g&&C%4==0&&!y&&Ht()},5e3),S&&typeof S.unref==`function`&&S.unref()}function er(){S&&(clearInterval(S),S=0)}w.push(n.onUnlock((e,t)=>{_&&!y?de(e,t):_&&Ht()})),w.push(n.on(`stamp`,e=>{_&&(ue({icon:e.icon,title:`Yeni damga: ${e.name}!`,sub:`Pasaportu görmek için dokun`,kind:`gold`,ms:3200,onTap:()=>_e()}),Ht())})),w.push(n.on(`levelup`,()=>{_&&Ht()})),w.push(n.on(`mission`,()=>{_&&Ht()})),w.push(n.on(`missionset`,e=>{if(f.onReward)try{f.onReward(`missions`,e.reward)}catch{}_&&Ht()})),w.push(n.on(`letter`,()=>{_&&Ht()})),w.push(n.on(`hunt`,e=>{if(f.onReward)try{f.onReward(`hunt`,e.reward)}catch{}}));function tr(e){v={...v,...e||{}};try{n.refresh&&n.refresh()}catch{}g||Lt(),td(),fe(!0),ze(),Ze(),ut(),g.root.classList.remove(`fm-hide`,`fm-starting`),_=!0;let t=[];try{t=n.takeNotices()}catch{t=[]}let r=t.find(e=>e.kind===`missionset`);ae=!1;let i=!1;try{i=n.pendingLevelUps().length>0&&Kt()>1}catch{}i&&(ae=`level`),Ht(),g._ftueBusy&&(ae=`other`),r&&!ae&&ue({icon:`✖️`,title:`ÇARPAN x${r.multiplier}!`,sub:`Görev seti tamam`,kind:`gold`,ms:2200}),g.root.classList.remove(`enter`),g.root.offsetWidth,g.root.classList.add(`enter`),setTimeout(()=>{g&&g.root.classList.remove(`enter`)},1e3),Qn(),on(),Ne(),Bg()&&o.onAgar&&setTimeout(()=>{if(Bg())try{o.onAgar()}catch{}},350)}function nr(){_=!1;for(let e=ie.length-1;e>=0;e--)ie[e].menuOnly&&ie.splice(e,1);try{for(let e of T.querySelectorAll(`[data-menu]`))e.style.display=`none`}catch{}clearTimeout(nn),clearTimeout(Me),er(),fe(!0),ut(),ze(),Ze(),g&&g.root.classList.add(`fm-hide`)}function rr(){return!1}function ir(){g&&_&&Ht(),y&&y.refreshPills&&y.refreshPills(!1)}function ar(){return!!(_||y||b||x||Ke||P)}function or(){nr(),He(),ut();for(let e of w)try{e()}catch{}w.length=0,typeof window<`u`&&window.removeEventListener&&window.removeEventListener(`keydown`,Xn),T.remove(),E.remove(),g&&(g.root.remove(),g=null)}return{ballGap(){let e=g&&g.mid.getBoundingClientRect();return e&&e.height>0?e:null},showMain:tr,hideMain:nr,toastAchievement:de,showDailyIfAvailable:rr,refresh:ir,isOpen:ar,back:$e,setHold(){},showLevelComplete:mt,showLevelFailed:ht,showLevelIntro:dt,openMap:lt,openCigLevels:Mt,showCigIntro:vt,toast:ue,confetti:ee,openBoxes:(e,t,n)=>{if(n&&n.user)return M(e,t);if(t)try{t()}catch{}return null},closeAll:Ve,openVillage:Fe,openLevelRoad:Pe,openToday:Se,openDaily:me,openAchievements:we,openPassport:_e,openPostcard:Ce,openMissions:De,openUpgrades:A,openPower:Oe,openLevelUp:je,cheapestPower:ke,openHunt:Re,openSettings:Te,closePanel:fe,destroy:or}}var D_=[{id:`size`,icon:`🧊`,name:`Kartopu`,desc:`Kar yığınları daha çok büyütür`},{id:`speed`,icon:`🦬`,name:`Yeti Kaçağı`,desc:`Skor çarpanı artar`},{id:`smash`,icon:`🏔️`,name:`Çığ`,desc:`Yıkım puanı ve tonu artar`},{id:`coin`,icon:`💰`,name:`Altın`,desc:`Kar taneleri daha değerli`},{id:`yeti`,icon:`🧤`,name:`Kalın Eldiven`,desc:`Tökezleme süresi kısalır`},{id:`flow`,icon:`🌊`,name:`Akış`,desc:`Akış kombosu daha yavaş söner`}],O_=()=>Array.isArray(qg)&&qg.length?qg:D_;function k_(e){let t=[];for(let n of Xn)for(let r of Jn(n.k))r.price>0&&!(r.unlock&&(r.unlock.stars||r.unlock.secret||r.unlock.challenge))&&!e.isOwned(n.k,r.id)&&t.push([n,r]);return t}var A_=(e,t)=>e&&e.shopPrice?e.shopPrice(t):t;function j_(e){try{let t=e&&Number.isFinite(e.coins)?e.coins:0,n=null;for(let[r,i]of k_(e)){let a=A_(e,i.price);a<=t&&(!n||a>n.price)&&(n={kind:r.k,id:i.id,name:i.name,icon:r.k===`skin`?`👕`:r.ic,price:a})}return n}catch{return null}}function M_(e){let t=e&&Number.isFinite(e.coins)?e.coins:0,n=[];try{for(let[t,r]of k_(e))n.push({kind:t.k,id:r.id,name:t.k===`trail`&&!r.name.toLocaleLowerCase(`tr-TR`).includes(`izi`)?r.name+` izi`:r.name,icon:t.k===`skin`?`👕`:t.ic,price:r.price});let t=e.perm?e.perm():{};for(let r of O_()){let i=e.permCost?e.permCost(r.id):null;i!=null&&n.push({kind:`perm`,id:r.id,name:`${r.name} Sv${(t[r.id]||0)+1}`,icon:r.icon,price:i})}for(let e of Ln){let t=I.upgradeCost(e.id);t!=null&&n.push({kind:`power`,id:e.id,name:`${e.name} Sv${I.upgradeLevel(e.id)+1}`,icon:e.icon,price:t})}}catch{}if(!n.length)return null;for(let t of n)t.price=A_(e,t.price);let r=n.filter(e=>e.price>t).sort((e,t)=>e.price-t.price),i=r.length?r[0]:n.sort((e,t)=>t.price-e.price)[0];return{...i,have:t,frac:Math.max(0,Math.min(1,t/i.price)),ready:t>=i.price}}function N_(e,t){return e.length?e[(Math.imul(t,2654435761)>>>0)%e.length]:null}function P_(e){try{let t=new Date,n=new Date(t.getFullYear(),t.getMonth(),t.getDate()),r=Math.floor((n.getTime()-n.getTimezoneOffset()*6e4)/864e5),i=Math.floor(r/3),a=N_(Nn.filter(e=>e.price>0&&!(e.unlock&&(e.unlock.stars||e.unlock.secret))),i*31+5);if(!a)return null;let o=new Date(t.getFullYear(),t.getMonth(),t.getDate()+(3-r%3));return{id:a.id,name:a.name,was:a.price,price:Math.max(1,Math.round(a.price*.85)),msLeft:Math.max(0,o-t),owned:!!(e&&e.isOwned&&e.isOwned(`skin`,a.id))}}catch{return null}}var F_=`patpat.shopSeen`,I_=()=>{try{return new Set(JSON.parse(localStorage.getItem(`patpat.shopSeen`)||`[]`))}catch{return new Set}};function L_(e){try{let t=I_(),n=0;for(let r of Xn)for(let i of Jn(r.k))i.new&&!e.isOwned(r.k,i.id)&&!t.has(r.k+`:`+i.id)&&n++;return n}catch{return 0}}n();var R_=40,z_=null,B_=null,V_=null,H_=null,U_=null,W_=()=>U_||(U_=e(()=>import(`./cigplus-FKpBLlo8.js`).then(e=>{({CigPlus:B_,CigGame:V_,POWERS:H_}=e)},e=>{throw U_=null,e}),__vite__mapDeps([14,6,1,2,3,4,5,10,15,16,17,18,19]),import.meta.url)),G_=e=>{let t=qy();Dy.closeAll(),W_().then(()=>{t===Ky&&e()},e=>{console.error(e),X.toast(`Dağ yüklenemedi`)})},K_={duck(){},setMuted(){},suspend(){},resume(){}};async function q_(){if(z_)return;let[t,n,r]=await Promise.all([e(()=>import(`./runner-M5kRbVc-.js`),__vite__mapDeps([20,5,6,1,3,10,11,13,17,21,22,23,24,25,26,9,27]),import.meta.url),e(()=>import(`./music-DmcHlbZA.js`),[],import.meta.url),e(()=>import(`./secretzones-Cr1nJRCb.js`),__vite__mapDeps([28,5,6,1,10]),import.meta.url),e(()=>Promise.resolve({}),__vite__mapDeps([29]),import.meta.url)]);jv||(jv=new r.SecretZones({renderer:bv,scene:Ov,camera:J,post:kv,gov:Tv})),z_=t.Runner;try{Dy.refresh?.()}catch{}K_=n.music,Y_()}function J_(){K_.setMuted(!Cy||W.isMuted())}function Y_(){J_(),Cy&&!W.isMuted()&&$.state===`menu`&&Z_()}var X_=0;function Z_(){let t=++X_;Cy&&!W.isMuted()&&e(()=>import(`./music-DmcHlbZA.js`).then(e=>{K_=e.music,J_(),t===X_&&$.state===`menu`&&Cy&&!W.isMuted()&&(K_.start(`menu`,88),K_.setIntensity(.85))}),[],import.meta.url).catch(()=>{})}function Q_(){X_++,ev=!1,K_.stop?.()}var $_={cig:104,cigmoll:100,kasaba:108,arena:118},ev=!1,tv=-1,nv=``,rv=!1,iv=0;function av(t,n=$_[t]){let r=++X_;Cy&&!W.isMuted()&&(tv=r,e(()=>import(`./music-DmcHlbZA.js`).then(e=>{r===X_&&Cy&&!W.isMuted()&&(K_=e.music,J_(),K_.start(t,n),ev=!0,nv=t,rv=!1)}),[],import.meta.url).catch(()=>{tv=-1}))}function ov(){let e=null;if($.mode===`cig`)($.state===`play`||$.state===`end`)&&(e=$.finalBroken&&$.lv?.town?`kasaba`:$.lv?.kabus?`cigmoll`:`cig`);else if($.mode===`agar`)uy&&uy.state===`play`&&!uy.matchDone&&(e=`arena`);else return;if($.state===`menu`)return;if(!e){ev&&Q_();return}if(!Cy||W.isMuted())return;if(!ev||!K_.running){tv!==X_&&av(e);return}if(nv!==e&&(nv=e,K_.setStyle(e),K_.setBpm($_[e])),e===`arena`){let e=!!uy.pauseEl;e!==rv&&(rv=e,K_.duck(e)),K_.setIntensity(uy.musicK?.()??.6);return}let t=$.lv,n=cy?.bossFx&&!cy.bossFx.dead&&Q?._inArena?.();K_.setIntensity(n||t?.town&&Y.d>=t.town.d0?1:.35+.5*z(Y.r/(t?.rEnd||20),0,1));let r=$.gatesBroken|0;r>$.gateHeard&&K_.stinger(`portal`),$.gateHeard=r,Q?.wave.on&&performance.now()>iv&&(iv=performance.now()+300,globalThis.__cigMusicDip?.(.35,.4))}var sv=new URLSearchParams(location.search),cv=sv.has(`debug`),lv=sv.has(`auto`),uv=99,dv=document.getElementById(`c`),fv=cv&&sv.has(`hq`),pv=!fv&&!!(typeof navigator<`u`&&navigator.webdriver),mv=(()=>{try{let e=document.createElement(`canvas`).getContext(`webgl`),t=e.getExtension(`WEBGL_debug_renderer_info`),n=String(e.getParameter(t?t.UNMASKED_RENDERER_WEBGL:e.RENDERER));return e.getExtension(`WEBGL_lose_context`)?.loseContext(),n}catch{return``}})(),hv=!fv&&/swiftshader|llvmpipe|software|basic render/i.test(mv),gv=/Adreno \(TM\) [1-6]\d\d|Mali-G(3|5|6|7)\d|Mali-T\d|PowerVR/.test(mv),_v=!hv&&!pv,vv=pv?1:Math.min(window.devicePixelRatio||1,2),yv=hv?pv?.5:1:_v&&gv?Math.min(vv,1.75):vv,bv=new Co({canvas:dv,antialias:_v,powerPreference:`high-performance`});bv.debug.checkShaderErrors=cv||!1;var xv=21,Sv=17.5,Cv=`patpat.q`,wv=!1;try{wv=!!JSON.parse(localStorage.getItem(Cv))?.lite}catch{}var Tv=Xt({dprMax:yv,dprMin:yv,downMs:xv,upMs:Sv,start:wv&&!fv?1:0}),Ev=yv;bv.setPixelRatio(Ev);var Dv=14479359,Ov=new T;Ov.fog=new u(Dv,90,340),Ov.background=new A(Dv);var J=new E(60,1,.5,2600);md({renderer:bv,scene:Ov,camera:J});var kv=new $t(bv),Av=`normal`;try{Av=localStorage.getItem(`cig.visual`)||`normal`}catch{}kv.setMode(Av),(hv||Tv.lite)&&kv.setLite(!0);var jv=null,Mv=!1,Nv=!1,Pv=!1,Fv=new j,Iv=60;function Lv(){let e=window.innerWidth,t=window.innerHeight;bv.setSize(e,t,!1),J.aspect=e/t,Iv=z(2*Math.atan(Math.tan(46*Math.PI/180/2)/J.aspect)*180/Math.PI,52,76),J.fov=Iv+(J.userData.fovBoost||0),J.updateProjectionMatrix(),kv?.resize(),Mv=Pv=!1}var Rv=0;function zv(){Rv||(Rv=requestAnimationFrame(()=>{Rv=0,Lv()}))}window.addEventListener(`resize`,zv),window.addEventListener(`orientationchange`,()=>{zv(),setTimeout(zv,250)}),window.visualViewport&&window.visualViewport.addEventListener(`resize`,zv),Lv();var Bv=!1,Vv=0,Hv=()=>{clearTimeout(Vv),Vv=setTimeout(()=>{Bv&&(document.hidden?Hv():location.reload())},4e3)};dv.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),Bv=!0,Pb(!0),Hv()}),dv.addEventListener(`webglcontextrestored`,()=>{Bv=!1,clearTimeout(Vv),Mv=!1,Lv()});var Uv=tc(),Wv=!1,Gv=sv.has(`play`)||sv.has(`cig`)||sv.has(`endless`)||cv,Kv=(()=>{try{return!Gv&&localStorage.getItem(`patpat.ftue`)===null&&!(L.runsTotal()>0)}catch{return!1}})(),qv=Kv?q_().catch(()=>{}).then(()=>en(`./models/`,[`yeti`,`prop_coin`])):null,Jv=(qv||Promise.resolve()).then(()=>Promise.all([nn().then(e=>{Object.assign(Uv,e)},e=>console.warn(e)),en()])).then(()=>{Wv=!0}),Yv=e=>Jv.then(()=>rn(e)).then(()=>{ig(Uv)&&Qv&&(Qv.key=``),$.state===`menu`&&$v()}),Xv=e=>{if(Wv)return e();let t=++Ky;return Jv.then(()=>{t===Ky&&e()})},Zv=Yt(new h({vertexColors:!0,flatShading:!0})),Y=new Cl(Ov,Uv,Zv),Qv=null;function $v(){Qv||(Qv=new Rg(Uv,Zv),Ov.add(Qv.group));let e=null;try{e=Fg(I,I.levelInfo())}catch(e){console.warn(`[village]`,e);return}Qv.build(e)&&(Pv=!1)}function ey(e){e&&$v(),Qv&&(Qv.group.visible=e,e&&Qv.group.position.set(0,Y.y-Y.r*.92,-Y.d))}var ty=0;window.addEventListener(`pointerdown`,()=>{ty=performance.now()+2e3},{passive:!0,capture:!0});var ny=new oh;Y.group.add(ny.root);var ry=new Ue,X=new fd,iy=new Mu(dv),ay=null,oy=null,Z=null;window.addEventListener(`pagehide`,e=>{!e.persisted&&(Z?.state===`over`||Z?.state===`dying`)&&Z.closeOut()});var sy=null,cy=null,Q=null,ly=!1,uy=null,dy={groundY:()=>-1e9,rampAt:()=>0},$={mode:`cig`,state:`menu`,paused:!1,level:L.level,daily:!1,dailyNo:0,dailySeed:0,runNo:0,targetX:0,combo:0,comboT:0,swallowed:0,townTons:0,destroyed:0,bonusTons:0,bumpCd:0,recoverT:0,momentumT:0,shake:0,endT:0,slowT:0,timeScale:1,hitStop:0,hitStopCd:0,onRamp:!1,lastRamp:0,tier:0,avl:0,peakR:F.startR,fovKick:0,hinted:!1,result:null,lv:null,peakD:0},fy=new j,py=null,my=``,hy=-1;function gy(e){let t=0;try{t=I.charLevel(e)|0}catch{t=0}my=e,hy=t;let n=Mn(e,t);e!==`lav`&&Yt(n.material,{snow:e===`classic`||e===`pamuk`}),py||Y.snow.geometry.dispose(),Y.snow.geometry=n.geometry,Y.snow.material=n.material,py&&On(py),py=n,vy()}var _y=``;function vy(){let e=null;try{e=L.selected(`hat`)||null}catch{e=null}e===`std`&&(e=null);let t=my+`|`+hy+`|`+(e||``);t!==_y&&(_y=t,ny.set({skin:my,level:hy,hat:e}),ny.hat&&Yt(ny.hat.material))}function yy(){let e=L.selected(`skin`),t=0;try{t=I.charLevel(e)|0}catch{t=0}(e!==my||t!==hy)&&gy(e)}function by(){Pn(!0)}function xy(e){oy?.setTrailStyle(jn(e))}var Sy=null;window.__cigSfx=W,I.init(L);var Cy=!0;try{Cy=localStorage.getItem(`cig.music.muted`)!==`1`}catch{}async function wy(){let t=++Ky,n;try{({openShop:n}=await e(()=>import(`./shop-CJMmj2Z5.js`),__vite__mapDeps([30,6,5,22,1,31,3,16,17,21,23]),import.meta.url))}catch(e){console.error(e),X.toast(`Dolap yüklenemedi`);return}t===Ky&&(W.init(),Dy.hideMain(),Q_(),Kx(!0),Sy=n({save:L,onSelect:(e,t)=>{e===`skin`?(gy(t),I.track(`skin_select`,{id:t})):e===`trail`?(xy(t),I.track(`trail_select`,{id:t})):e===`hat`?(vy(),I.track(`hat_select`,{id:t})):I.track(e+`_select`,{id:t})},onClose:()=>{Sy=null,Kx(!1),nb()}}))}async function Ty(){let t=++Ky,n;try{({openAlbum:n}=await e(()=>import(`./album-Z0GBtTA4.js`),__vite__mapDeps([32,1,31,5,6,3,16,17,21,22]),import.meta.url))}catch(e){console.error(e),X.toast(`Albüm yüklenemedi`);return}if(t!==Ky)return;let r=null,i=!1,a=()=>{i||(i=!0,Sy=null,r?.close(),Kx(!1),nb())};r=n({root:document.getElementById(`app`),save:L,meta:I,lib:Uv,onClose:a,onGo:e=>{a(),e===`rush`?Xy():e===`arena`?eb():e===`cig`&&Xv(()=>vb(L.cigNext()))}}),r&&(Dy.hideMain(),Kx(!0),Sy=a)}function Ey(){let e=Qt.findIndex(e=>e.id===Av);Av=Qt[(e+1)%Qt.length].id,kv.setMode(Av);try{localStorage.setItem(`cig.visual`,Av)}catch{}return Hb(),I.track(`visual_mode`,{id:Av}),Qt.find(e=>e.id===Av).name}var Dy=E_({save:L,meta:I,root:document.getElementById(`app`),callbacks:{onEndless:e=>Xy(null,e||{}),chapterOpts:()=>z_?.startChapterOptions(L)??null,onDailyRush:()=>{window.patpatDailyRush?.(),Xy()},onCigEndless:()=>Xv(()=>ab()),onCigLevel:(e,t)=>Xv(()=>wb(e,t)),kabusRec:e=>xb()[`kabus`+e]||{stars:0,best:null},onAgar:()=>eb(),onPlayLevel:e=>Uy(e),onBallTap:()=>ib(),onBallGold:()=>{window.__patpatGold=!0,by()},onSneeze:()=>{oy?.burst(Y.x,Y.y+Y.r,Y.d,30,16777215,6,.15,6),W.pop(.2,4)},onLevels:()=>Xv(()=>vb(L.cigNext())),onDaily:()=>Xv(()=>wb({daily:!0})),onShop:()=>wy(),onVisualCycle:()=>Ey(),onSound:e=>{W.init(),W.setMuted(!e),X.setToggle(`sound`,e),Y_()},onMusic:e=>{Cy=e,Y_();try{localStorage.setItem(`cig.music.muted`,e?`0`:`1`)}catch{}},onHaptics:e=>{qn.setHapticsEnabled(e),X.setToggle(`haptic`,e),e&&qn.haptic(`medium`)},getToggles:()=>({sound:!W.isMuted(),music:Cy,haptics:qn.hapticsEnabled(),visualName:(Qt.find(e=>e.id===Av)||Qt[0]).name}),sfx:e=>{W.init(),W.ui(e)},onReward:()=>Dy.refresh(),onFrozen:e=>Kx(e),onVillage:()=>$v(),onVillageFocus:e=>Qv?.focus?.(e),onAlbum:()=>Ty(),villagePick:(e,t)=>$.state===`menu`&&Qv?Qv.pick(e/window.innerWidth*2-1,1-t/window.innerHeight*2,J):null}});I.track(`session`,{}),qn.init(),qn.onPause(()=>{($.state===`play`||$.state===`runner`&&Z?.state===`play`)&&Pb(!0),uy&&!uy.mp&&!uy.pauseEl&&(uy.state===`play`||uy.state===`dead`)&&uy.setPaused?.(!0),W.suspend(),K_.suspend?.()}),qn.onResume(()=>{W.resume(),K_.resume?.()}),qn.onBack(()=>{if(Sy){Sy();return}if(!Dy.back()){if($.mode===`agar`){uy&&uy.onBack?uy.onBack():nb();return}if($.state===`runner`){let e=Z?.state;e===`play`?Pb(!$.paused):(e===`over`||e===`finished`||e===`idle`||!e)&&nb()}else $.state===`play`?Pb(!$.paused):$.state===`result`||$.state===`end`?nb():$.state===`menu`&&qn.isNative&&e(async()=>{let{App:e}=await import(`./esm-Bu-3w-fq.js`);return{App:e}},__vite__mapDeps([33,6,18]),import.meta.url).then(({App:e})=>e.exitApp()).catch(()=>{})}}),iy.onRelease(()=>W.init());function Oy(){return((Math.random()*2147483647|0)^Date.now()&16777215)>>>0||1}function ky(e,t,n,r=null){ey(!1),Q?.dispose?.(),cy?.dispose(),ay&&ay.dispose(),ay=new Jc(Ov,Uv,{seed:e,level:r}),sy?.dispose(),sy=new Qh(Ov,{world:ay,lib:Uv,theme:xh(t,n),kabus:!!r?.kabus,onEgg:e=>I.egg(e)});let i=sy.theme.pt;ay.pt0=i?i[0]:1,ay.pt1=i?i[1]:1,ay.pt2=i?i[2]:1,cy=B_&&new B_(Ov,ay,{seed:e,lib:Uv,ui:X,hud:typeof X.buffAdd!=`function`,level:r}),oy||(oy=new gu(Ov,ay,J),xy(L.selected(`trail`))),oy.world=ay,oy.reset(),ly&&(ly=!1,xy(L.selected(`trail`))),Q=V_&&new V_({world:ay,ball:Y,plus:cy,G:$,host:Ay,level:r,ctx:{meta:I,input:iy}}),Q&&(Q.auto=lv,Q.bestTons=r?L.cigLvBest(r.n)?.tons||0:L.cigEndlessBest?.().tons||0),$.eaten={},$.gatesBroken=$.gateHeard=0}var Ay={sfx(e,t,n){switch(e){case`pop`:W.pop(t,n);break;case`step`:W.flake(9),W.pop(1,0);break;case`bump`:W.bump(t);break;case`crash`:W.crash(t);break;case`whoosh`:W.whoosh();break;case`land`:W.land(t);break;case`milestone`:W.milestone(t);break;case`rumble`:W.crash(.22)}},plusSfx(e){switch(e){case`power`:W.milestone(1);break;case`freeze`:W.ui(`toggle`),W.whoosh();break;case`shield`:W.bump(.4);break;case`whoosh`:W.whoosh();break;case`flip`:W.milestone(3);break;case`boing`:W.pop(.2,14);break;case`rumble`:W.crash(.3)}},haptic(e){qn.haptic(e)},burst(e,t,n,r,i,a,o,s){oy.burst(e,t,n,r,i,a,o,s)},puff(e,t,n,r,i,a,o,s,c,l){oy.puff(e,t,n,r,i,a,o,s,c,l)},text(e,t,n){Wb(e,t,n)},toast(e,t,n){X.toastSoft&&X.toastSoft(e,t||n>=3?{long:!!t,prio:3}:void 0)},shake(e){$.shake+=e},debris(e,t,n,r){oy.debris?.({x:e,y:t,z:-n},11569754,r)},dust(e,t,n,r){oy.dust?.({x:e,y:t,z:-n},r)},rubble(e,t,n,r,i,a,o,s){oy.rubble?.(e,t,-n,r,i,a,o,s)},photoFlash(){oy.photoFlash?.()},hitStop(e){$.hitStopCd<=0&&($.hitStop=Math.max($.hitStop,e),$.hitStopCd=.15)},flash(e){X.flash?.(e)},kick(e,t){Sx=Math.max(Sx,e),$.fovKick=Math.max($.fovKick,t)},track(e,t){I.track(e,t),e===`swallow`&&t?.type&&($.eaten[t.type]=($.eaten[t.type]||0)+1)},tier(e,t){$.tier=t,$.state===`play`&&($.timeScale=Math.min($.timeScale,.7),Sx=Math.max(Sx,.45)),X.cigTier?X.cigTier(e):X.banner?.(e,t)},hud(e){X.cigWave?.(e.waveGap,e.waveMax),jy(e.waveGap),X.cigLadder?.(e.ladder,e.ladderNew),X.cigHud?X.cigHud(e):(X.setTons(e.tons),X.setProgress(e.frac)),$.lv&&e.lv&&(rx(e.choice),X.el.hud.classList.add(`cig-lvl`),X.setProgress(e.lv.prog),fb(e),pb(e.lv))},hunger(e,t){X.hunger?.(e,t)},labelBudget(){return $.lv?$.lv.n<=2?6:$.lv.n<=6?3:1:Math.max(2,7-Math.min(5,L.cigEndlessRuns?.()||0))},combo(e){$.lv||X.setCombo(e),e>0&&X.pulse(),Fy(e)},onPower(e){e===`rainbow`&&(ly=!0,oy.setTrailStyle({rainbow:!0,glow:!0}))},onPowerEnd(e){e===`rainbow`&&(ly=!1,xy(L.selected(`trail`)))},ended(e){W.setRoll(0,0),X.hint(!1),X.speedLines?.(0),e===`melt`?(W.lose(),qn.haptic(`warning`)):e===`win`?(W.win(),qn.haptic(`success`)):(W.crash(.5),qn.haptic(`heavy`)),I.track(`cig_progress`,{tons:Q.totalTons(),dist:Y.d})}};function jy(e){let t=X._cw2;if(!t||!t.on||Math.round(e)===t._eg)return;t._eg=Math.round(e);let n=z((50-e)/35,0,1),r=z((100-e)/50,0,1);t.wall.style.height=(r*3+37*n**1.1).toFixed(1)+`%`,t.wall.style.opacity=r>0?`1`:`0`,t.dust.style.opacity=(.9*n).toFixed(2),t.root.style.boxShadow=n>0?`inset 0 0 `+Math.round(40+80*n)+`px rgba(225,30,30,`+(.55*n).toFixed(2)+`)`:``}var My=[10,25,50],Ny=[5,15,40],Py=[1.2,2,3];function Fy(e){if(e<=0){$.cmTier=0;return}let t=e>=50?3:e>=25?2:+(e>=10);if(t<=($.cmTier|0)||($.cmTier=t,!Q||!cy||$.state!==`play`))return;let n=t-1,r=Math.round(Ny[n]*($.lv&&$.lv.coinK?$.lv.coinK:1));$.comboCoins=($.comboCoins|0)+r,cy.feverT<Py[n]&&(cy.feverT=Py[n]),Y.punch?.(.05+.03*n),Y.emote(n>1?`victory`:`happy`,1.2,3);for(let e=0;e<=n;e++)oy.burst(Y.x,Y.y+Y.r*(.8+.3*e),Y.d,14,16765498,7+2*e,.22,7+2*e);$.shake+=.15+.1*n,Sx=Math.max(Sx,.1),$.fovKick=Math.max($.fovKick,5+2*n),W.milestone(1+n),W.pop(.9,My[n]),qn.haptic(n?`success`:`medium`),X.banner?.(`KOMBO x`+My[n]+`!`,2+ +(n>1),800),n>=1&&performance.now()-($.cmMsgAt||-1e9)>6e3&&($.cmMsgAt=performance.now(),Q._msg?.(2,`🪙 +`+r+` KOMBO ÖDÜLÜ`))}var Iy=null,Ly=0,Ry=null;function zy(e){Iy||(Iy=document.createElement(`div`),Iy.id=`cig-introchip`,document.body.appendChild(Iy),Ry=document.createElement(`div`),Ry.id=`cig-night`,document.body.appendChild(Ry));let t=[];if(e.daily&&t.push(`<b class="mod"><span>`+e.label+`</span></b>`),e.boss&&!e.daily&&t.push(`<b class="pat`+(e.bigBoss?` big`:``)+`">`+(e.bigBoss?`👑 `:`👹 `)+`PATRON SEVİYESİ</b>`),e.mod&&(!e.daily||e.mod.special)&&t.push(`<b class="mod">`+e.mod.icon+` <span>`+e.mod.name+`</span>`+(e.mod.coinK>1?` · ×`+e.mod.coinK+` ❄️`:``)+`</b>`),e.town&&!e.daily&&t.push(`<b class="mod town">🏘️ Yuvarlan, yut, büyü!<br>Kasabayı ezmek için `+Rt(2*e.town.min)+` m ol</b>`),Ry.style.display=e.mod&&e.mod.night&&!e.daily?`block`:`none`,!t.length){Iy.style.display=`none`;return}Iy.innerHTML=t.join(``),X._say(`c`,{text:`intro:`+e.n,prio:2,ms:2e3,show:()=>(Iy.style.display=`flex`,Iy.classList.remove(`out`),clearTimeout(Ly),Ly=setTimeout(()=>{Iy.classList.add(`out`),Ly=setTimeout(()=>{Iy.style.display=`none`},600)},2e3),()=>{clearTimeout(Ly),Iy.style.display=`none`})})}function By(){Iy&&(clearTimeout(Ly),Iy.style.display=`none`),Ry&&(Ry.style.display=`none`)}var Vy=new A(1318986);function Hy(e){e||ey(!1),ay&&(ay.group.visible=e),cy&&(cy.group.visible=e),sy&&(sy.group.visible=e),oy&&(oy.trail.visible=e,oy.shadow.visible=e),sx&&(sx.mesh.visible=e&&sx.on)}function Uy(e){let t=Sn(e);t&&Xy(t)}function Wy(e,t){let n=En(e,{...t,finished:!0}),r=Math.max(1,Tn(n));I.track(`endless_end`,{distance:t.distance,score:t.score,coins:t.coins,crashes:t.crashes,cause:`finish`,maxTier:t.maxTier,campaign:!0}),L.addCoins(t.coins);let i=I.completeLevel(e.id,r,{...t,goalsMet:n});I.awardSeasonRun({mode:`adventure`,stars:r}),setTimeout(()=>{X.runnerHud(!1,``),Dy.showLevelComplete({level:e,stars:r,goalsMet:n,rewards:i,hasNext:!!(i&&i.next)},{onNext:()=>{let e=Sn(i.next);e&&!Dy.showLevelIntro(e,()=>Uy(e.id))&&Uy(e.id)},onRetry:()=>Xy(e,{retry:!0}),onMap:()=>{nb(),Dy.openMap(e.id)}})},1600)}function Gy(e,t,n){X.runnerHud(!1,``),Dy.showLevelFailed({level:e,cause:t,killKind:n?.killKind,stats:n,distance:n?.distance},{onRetry:()=>Xy(e,{retry:!0}),onMap:()=>{nb(),Dy.openMap(e.id)}})}var Ky=0;function qy(){return Rx=0,zx=!1,Nb(),Lb(),Yy(),++Ky}var Jy=new WeakSet;function Yy(){for(let e of bv.info.programs||[])Jy.has(e)||(Jy.add(e),e.usedTimes++)}async function Xy(e=null,t={}){Dy.closeAll(),W.init(),W.ui();let n=qy();Yv(`rush`);try{await Promise.all([q_(),Wv?null:Promise.race([Z?Jv:qv||Jv,new Promise(e=>setTimeout(e,qv&&!Z?4e3:1500))])])}catch(e){console.error(e),n===Ky&&X.toast(`Sonsuz mod yüklenemedi`);return}n===Ky&&($.mode===`cig`&&$.state===`play`&&I.track(`cig_progress`,{tons:Q?.totalTons()||0,dist:Y.d}),tb(),jx(),$.mode=`runner`,$.state=`runner`,$.paused=!1,$.result=null,X.showPause(!1),X.cigReset?.(),$.lv=null,gb(),Dy.hideMain(),Q_(),Hy(!1),oy||(oy=new gu(Ov,dy,J),xy(L.selected(`trail`))),oy.world=dy,Ov.fog.near=60,Ov.fog.far=330,Z||(Z=new z_({scene:Ov,camera:J,lib:Uv,ball:Y,fx:oy,ui:X,audio:W,platform:qn,save:L,input:iy,meta:I,menus:Dy})),Z.ctx.noTut=sv.has(`notut`)||!!Qy,iy.consumeLane(),iy.consumeDive?.(),iy.consumeDoubleTap?.(),Z.onFinish=e?t=>Wy(e,t):null,Z.onFail=e?(t,n)=>Gy(e,t,n):null,yy(),jv?.tick(null,0),$.lastRun=null,Z.start(void 0,e,{retry:!!t.retry,startChapter:t.startChapter|0}),Zy||(Zy=!0,oy.prewarm?.(bv,Ov,J)))}var Zy=!1;X.hooks={power:e=>Dy.openPower(e),nextPower:()=>{try{return Dy.cheapestPower()||null}catch{return null}},affordItem:()=>{try{return j_(L)}catch{return null}},nextGoal:()=>M_(L),shareCard:e=>Dd(kb&&$.mode===`cig`?{...e,photo:kb.photo,line:kb.line}:e),shopItem:(e,t)=>{try{localStorage.setItem(`patpat.shopItem`,e+`:`+t)}catch{}wy()},affordPower:()=>{try{return!!Dy.cheapestPower()?.afford}catch{return!1}},levelUp:()=>{try{I.pendingLevelUps().length&&(oy?.levelUp?.(Y.group.position),Dy.openLevelUp())}catch{}}};var Qy=!1;function $y(){if($.mode===`runner`){X.runnerHud(!1,``);try{Z?.closeOut?.()}catch(e){console.warn(e)}Z?.b?.s>100&&($.lastRun={mode:`rush`,town70:!1,record:!!Z.passedScore&&Z.bestScore>=100,lost:!1}),jv?.tick(null,0),Z?.dispose(),$.mode=`cig`,Ov.fog.color.set(Dv),Ov.background=new A(Dv),J.up.set(0,1,0),J.userData.fovBoost=0,Y.group.visible=!0,Y.reset(F.startR),Hy(!0)}}window.addEventListener(`vite:preloadError`,e=>{sessionStorage.getItem(`patpat.reloaded`)||(e.preventDefault?.(),sessionStorage.setItem(`patpat.reloaded`,`1`),location.reload())});async function eb(){Dy.closeAll(),W.init(),W.ui();let t,n=qy();Yv(`arena`);try{[t]=await Promise.all([e(()=>import(`./agar-B2CTcW3F.js`).then(e=>e.t),__vite__mapDeps([34,6,5,1,2,26,9,10,11,22,31,3,16,17,21,35,36]),import.meta.url),Jv])}catch(e){console.error(e),n===Ky&&X.toast(`Agar modu yüklenemedi`);return}n!==Ky||uy||($.mode===`cig`&&$.state===`play`&&I.track(`cig_progress`,{tons:Q?.totalTons()||0,dist:Y.d}),$y(),X.hint(!1),X.speedLines?.(0),X.cigReset?.(),$.lv=null,gb(),X.showPause(!1),jx(),Dy.hideMain(),Q_(),W.setRoll(0,0),Hy(!1),uy=new t.AgarMode({renderer:bv,post:kv,ui:X,audio:W,save:L,platform:qn,lib:Uv,music:K_,qLevel:Tv.lite?2:+!!gv,onExit:()=>{Yy(),uy&&(uy.dispose(),uy=null),nb()},track:(e,t)=>{I.track(e,t),e===`arena_end`&&(I.awardSeasonRun({mode:`arena`,place:t.fin<99?t.fin:t.rank}),$.lastRun={mode:`arena`,town70:!1,record:!!uy?.newBest,lost:!1})}}),$.mode=`agar`,$.state=`agar`,$.paused=!1,$.lastRun=null,uy.start(),av(`arena`))}function tb(){if($.mode===`agar`){if(uy){try{uy.dispose()}catch(e){console.warn(e)}uy=null}$.mode=`cig`,$.paused=!1,X.showPause(!1),Y.group.visible=!0,Hy(!0),Lv()}}function nb(){qy(),tb(),$y(),X.hint(!1),X.speedLines?.(0),X.cigReset?.(),$.lv=null,gb(),$.state=`menu`,Z_(),$.paused=!1,$.level=Math.min(L.level,uv),$.hitStop=0,$.timeScale=1,$.shake=0,$.fovKick=0,Sx=0,ky(4242,1,!1),lx(),Y.reset(F.startR),Y.y=ay.groundY(0,0)+Y.r*.92,Y.speed=0,yy(),Y.sync(),ay.group.visible=!1,cy&&(cy.group.visible=!1),ey(!0),Qv?.light?.(sy),$.lastRun&&(Qv?.react?.($.lastRun),$.lastRun=null);let e=Mt(),t=L.dailyFor(e);X.showMenu({level:$.level,stars:L.starsFor($.level),dailyNum:Pt(),dailyBest:t?t.tons:0,theme:sy.theme.name}),X.el.menu.classList.add(`hidden`);let n=L.cigEndlessBest?.()||{tons:0,dist:0};Dy.showMain({level:$.level,levelStars:L.starsFor($.level),theme:sy.theme.name,endlessBest:L.runnerBest(),endlessBestDist:L.runnerBestDist(),cigBest:n,dailyNum:Pt(),dailyBest:t?t.tons:0,coins:L.coins,cig:{next:L.cigNext(),stars:L.cigLvStars(L.cigNext()),cleared:L.cigCleared(),total:L.cigLvTotalStars(),endlessOpen:L.cigEndlessOpen(),dailyOpen:L.cigDailyOpen()}}),W.setRoll(0,0),Y.sync(),Tx(0,!0)}var rb=0;function ib(){$.state===`menu`&&(Y.bounce(6.5+Math.random()*1.5),Y.emote([`laugh`,`love`,`wow`,`happy`,`smug`,`dizzy`,`yum`][Math.random()*7|0],1.4,2),oy?.burst(Y.x,Y.y-Y.r*.6,Y.d,8,16777215,2.5,.12+Y.r*.05,3),rb=.12)}function ab(e={}){if(!B_)return G_(()=>ab(e));Ab(),Dy.closeAll(),qy(),Yv(`cig`),$.lv=null,gb();let t=!!e.daily,n=$.state===`menu`&&$.mode===`cig`;tb(),$y(),$.lastRun=null,X.cigReset?.(),Dy.hideMain(),Q_(),W.init(),e.retry||W.ui(),I.track(`run_start`,{mode:`cigEndless`,daily:t}),$.mode=`cig`,$.daily=t,$.dailyNo=Pt(),$.dailySeed=Mt(),$.runNo++,ky(e.seed??(t?$.dailySeed*7919+13:Oy()),(L.cigEndlessRuns?.()||0)+$.runNo,t),lx(),Q.reset(),$.paused=!1,$.state=`play`,$.fovKick=0,Sx=0,iy.clear(),ob=-1,X.showPause(!1),X.startRun(t?`GÜNÜN DAĞI #${$.dailyNo}`:`ÇIĞ SONSUZ`);let r=!$.hinted&&(L.cigTut?.()??0)<3;X.hint(r,`sürükle · küçükleri ye, büyüklerden kaç`),r&&(sb(),L.bumpCigTut?.()),Ov.fog.near=70,Ov.fog.far=300,Y.sync(),Tx(0,!n),cy.planTo(ay.genD-30),av(`cig`)}var ob=-1;function sb(){$.hintUp=!0,clearTimeout(X._hintT),X._hintT=setTimeout(()=>X.el.hint.classList.add(`hidden`),6e3)}var cb=null;function lb(e){let t=X.el.hud;if(!cb){let e=(e,t)=>{let n=document.createElement(e);return t&&(n.className=t),n},n=e(`div`);n.id=`cig-lv`;let r=e(`div`,`cgl-row`),i=e(`div`,`cgl gc`),a=e(`small`),o=e(`b`);i.appendChild(a),i.appendChild(o);let s=e(`div`,`cgl sz`),c=e(`div`,`cgl ch`);r.appendChild(i),r.appendChild(s),n.appendChild(r),n.appendChild(c),t.appendChild(n);let l=e(`div`);l.id=`cig-gauge`;let u=e(`div`,`gb`),d=e(`i`,`gf`);u.appendChild(d);let f=e(`span`,`gi`),p=e(`span`,`gt`);f.textContent=`⚪`,p.textContent=`🏘️`;let m=e(`small`);m.textContent=`KASABA`,p.appendChild(m),l.append(f,u,p),t.appendChild(l),cb={root:n,gc:i,gs:a,gt:o,sz:s,ch:c,g:l,gb:u,gf:d,gIco:f,gl:m,gd:-1,gnotch:[],gk:``,s:``,t:``,z:``,c:``,r:-1,marks:[],gi:-1}}cb.root.style.display=``,cb.g.style.display=`none`,cb.gk=``,cb.s=cb.t=cb.z=cb.c=``,cb.r=-1,cb.gi=-1,cb.marks.length=0,cb.ch.style.display=`none`,t.classList.add(`cig-lvl`);let n=t.querySelector(`.hud-top`),r=t.querySelector(`#btn-pause`),i=t.querySelector(`.hud-progress`);if(n&&r&&X.el.tons&&X.el.tons.parentNode!==n&&n.insertBefore(X.el.tons,r),i){let t=i.querySelector(`.cig-stars`);t||(t=document.createElement(`div`),t.className=`cig-stars`,t.innerHTML=`<i>★</i><i>★</i><i>★</i>`,i.appendChild(t)),cb.stars=Array.from(t.children),cb.sc=``,t.title=e.stars.map(e=>e.text).join(` · `)}let a=t.querySelector(`.hud-progress .town`);a&&(a.textContent=e.town?`🏘️`:`🏁`);let o=t.querySelector(`.hud-progress .bar`);if(o){for(let e of Array.from(o.querySelectorAll(`.pt`)))e.remove();for(let t of e.gates){if(t.i===e.S-1&&!e.town)continue;let n=document.createElement(`i`);n.className=`pt gate`,n.textContent=`⛔`,n.style.left=(t.d/e.length*100).toFixed(1)+`%`,o.appendChild(n),cb.marks.push(n)}}}function ub(e){let t=(e,t)=>(e<10?e.toFixed(1):String(Math.round(e))).replace(`.`,Rt(1.5)[1])+t;return e<1e3?t(e,` t`):e<1e6?t(e/1e3,` kt`):t(e/1e6,` Mt`)}var db=0;function fb(e){let t=X.el.tons;if(!t)return;db=e.lv.have;let n=`⚪ `+ub(e.tons||0),r=t.firstChild;r&&r.nodeType===3&&r.nodeValue===n&&t.childElementCount===0||(t.textContent=n)}function pb(e){let t=cb;if(!t)return;let n=Math.round(e.left/5)*5,r=e.finalBroken?`BİTİŞ`:e.final?`FİNAL`:`ETAP `+(e.gateI+1)+`/`+e.S,i=e.finalBroken?`🏁`:e.locked?`👹 `+Rt(e.need)+` m`:e.need>0?`⛔ `+Rt(e.need)+` m`:n+` m`,a=e.townNeed>0?e.finalBroken?`🏘️ KASABA %`+(e.pct|0)+(e.townT>=0?` · ⏳ `+e.townT+` SN`:``):`⚪ `+Rt(e.have)+` m `+(e.lmkAll?`✓ `:`→ `)+e.lmkIcon+` `+e.lmkName+` `+Rt(e.townNeed)+` m`+(e.lead>0?` · ⏳ `+e.lead+` SN`:``):e.final||e.finalBroken?r+` · `+i:i,o=e.finalBroken?2:e.ready;t.s!==`-`&&(t.s=`-`,t.gs.textContent=``,t.gs.style.display=`none`),a!==t.t&&(t.t=a,t.gt.textContent=a);let s=X.el.level;s.textContent!==a&&(s.textContent=a),s.style.display!==``&&(s.style.display=``),o!==t.r&&(t.r=o,t.gc.className=`cgl gc r`+o,s.classList.remove(`lr0`,`lr1`,`lr2`),s.classList.add(`lr`+o)),t.stars&&hb(e);let c=e.finalBroken?99:e.gateI;if(c!==t.gi){t.gi=c;for(let e=0;e<t.marks.length;e++)t.marks[e].classList.toggle(`passed`,e<c)}mb(e),Iy&&Iy.style.display!==`none`&&($.t>5||$.crushT>0||$.finalBroken)&&(Iy.style.display=`none`),t.sz.style.display=`none`;let l=e.ters>0?`🏔 ÇIĞ: `+Math.round(e.ters)+` m ↑`:e.chainMul>=2&&!($.crushT>0)?`ZİNCİR x`+e.chainMul:``;l!==t.c&&(t.c=l,t.ch.textContent=l,t.ch.style.display=l?``:`none`);let u=X.el.hud.classList;e.gap<F.lvl.chaseRed?u.add(`chase-near`):e.gap>F.lvl.chaseRed+10&&u.remove(`chase-near`)}function mb(e){let t=cb;if(!t||!(e.gaugeTo>0))return;let n=e.townNeed>0&&(e.townPct>0||e.finalBroken),r=!n&&e.gauge>=1&&e.ovf>0,i=n?e.townPct/100:r?e.ovf:e.gauge,a=Math.round(Math.max(0,Math.min(1,i))*100),o=n?e.townGoal>0?[e.townGoal/100]:[]:e.notchF;if($.lv&&$.lv.length>0){let e=n?0:Math.max(0,Math.ceil(($.lv.length-Y.d)/10))*10;e!==t.gd&&(t.gd=e,t.gl.textContent=e>0?`KASABA `+e+` m`:`KASABA`)}let s=(n?`t`:`s`)+a+`:`+o.length+`:`+(n?0:Math.round(e.gauge*50))+(r?`o`:``);if(s===t.gk)return;if(t.gk===``||t.gk[0]!==s[0]){t.g.style.display=`flex`,X.el.hud.classList.add(`has-gauge`);for(let e of t.gnotch)e.remove();t.gnotch.length=0;for(let e of o){let n=document.createElement(`i`);n.className=`gn`,n.style.left=(e*100).toFixed(1)+`%`,t.gb.appendChild(n),t.gnotch.push(n)}t.gb.classList.toggle(`t`,n),t.gIco.textContent=n?`🏘️`:`⚪`}t.gk=s,t.gb.classList.toggle(`ovf`,r),t.gf.style.width=a+`%`;for(let e=0;e<t.gnotch.length;e++)t.gnotch[e].classList.toggle(`passed`,i>=o[e]);let c=e.townNeed>0?e.townPct>=e.townGoal&&e.townGoal>0?3:e.townPct>=e.townGoal*.55?2:+(e.townPct>0):0;X.el.level.dataset.tp!==String(c)&&(X.el.level.dataset.tp=String(c));let l=e.townNeed>0&&e.have<e.townNeed&&e.have>=.8*e.townNeed?`1`:`0`;X.el.level.dataset.near!==l&&(X.el.level.dataset.near=l)}function hb(e){let t=$.lv,n=Q&&Q.stats;if(!t||!n||!t.stars)return;let r=!!e.finalBroken,i=t.stars[2],a=[+!!r,t.town?+((n.townPct||0)>=t.town.need-1e-6):+(db>=2*t.r2-1e-6),0],o=e=>e?2:+!!r;switch(i.kind){case`nobounce`:a[2]=o((n.bounces|0)>0);break;case`nohit`:a[2]=o((n.hits|0)>0);break;case`time`:a[2]=o($.t>i.t);break;case`chain`:a[2]=+((n.maxMul|0)>=i.mul);break;case`crates`:a[2]=+((n.crates|0)>=i.count);break;case`gold`:a[2]=+((n.gold|0)>=i.count);break;case`rival`:a[2]=+((n.rivalEaten|0)>0);break;case`statues`:a[2]=+((n.statues|0)>=i.count);break;case`throne`:a[2]=+((n.throne|0)>=1);break;case`secret`:a[2]=+((n.secret|0)>=1);break;case`rolls`:a[2]=+((n.rolls|0)>=i.count);break;default:a[2]=+!!r}let s=e.final||r?`1`:`0`,c=cb.stars[0].parentNode;c.style.opacity!==s&&(c.style.transition=`opacity .6s`,c.style.opacity=s);let l=a.join(``);if(l!==cb.sc){cb.sc=l;for(let e=0;e<3;e++)cb.stars[e].className=a[e]===1?`on`:a[e]===2?`dead`:``}}function gb(){By(),cb&&(cb.root.style.display=`none`,cb.g.style.display=`none`),X.el.level&&(X.el.level.style.display=``),document.getElementById(`hud`)?.classList.remove(`has-gauge`);try{X.el.tons&&(X.el.tons.textContent=``,X.lastTonsText=``,X._cg&&(X._cg.kg=-1))}catch{}let e=X.el?.hud;if(e){e.classList.remove(`cig-lvl`,`chase-near`);let t=e.querySelector(`.hud-top`);t&&X.el.tons&&X.el.tons.parentNode===t&&t.parentNode.insertBefore(X.el.tons,t.nextSibling),e.querySelector(`.cig-stars`)?.remove(),cb&&(cb.stars=null),X.el.level?.classList.remove(`lr0`,`lr1`,`lr2`),X.el.level&&delete X.el.level.dataset.tp;let n=e.querySelector(`.hud-progress .town`);n&&n.textContent===`🏁`&&(n.textContent=`🏘️`);let r=e.querySelector(`.hud-progress .bar`);if(r)for(let e of Array.from(r.querySelectorAll(`.pt.gate`)))e.remove()}}function _b(e){return{id:e.n,name:e.name,boss:e.boss,act:1,length:e.length,goals:e.stars.map(e=>({text:e.text}))}}function vb(e,t={}){let n=Vt(e);!t.retry&&n.intro&&!L.cigIntroSeen(e)&&Dy.showCigIntro&&Dy.showCigIntro(n,()=>{L.markCigIntro(e),wb(e,t)})||wb(e,t)}var yb=()=>{try{return Math.max(0,Math.min(5,parseInt(localStorage.getItem(`cigStreak`)||`0`,10)||0))}catch{return 0}},bb=e=>{try{localStorage.setItem(`cigStreak`,String(Math.max(0,e|0)))}catch{}},xb=()=>{try{return JSON.parse(localStorage.getItem(`patpat.kabus`)||`{}`)||{}}catch{return{}}};function Sb(e,t){let n=xb(),r=n[e]||{stars:0,best:null};r.stars=Math.max(r.stars,t.stars),(!r.best||t.tons>r.best.tons)&&(r.best={tons:t.tons,size:t.size,time:t.time}),n[e]=r;try{localStorage.setItem(`patpat.kabus`,JSON.stringify(n))}catch{}return r}var Cb=[5,7,8,10,12,13,15];function wb(e,t={}){Dy.closeAll();let n=!!(e&&typeof e==`object`&&e.daily),r=!!t.force||cv,i=!n&&!!t.kabus&&(r||L.cigCleared()>=40);if(n&&!r&&!L.cigDailyOpen()){X.toast?.(`Günün Dağı için DAĞ 3'ü bitir`);return}let a=n?Cb[new Date().getDay()]:Math.max(1,Math.min(R_,Math.round(Number(e))||1));if(!n&&!r&&a>L.cigUnlocked()&&(a=L.cigUnlocked()),!B_)return G_(()=>wb(e,t));Ab(),qy(),Yv(`cig`);let o=$.state===`menu`&&$.mode===`cig`;tb(),$y(),$.lastRun=null,X.cigReset?.(),Dy.hideMain(),Q_(),W.init(),t.retry||W.ui(),$.dailySeed=Mt(),$.dailyNo=Pt();let s=+(!n&&!i&&L.cigLvFails(a)>=3),c=i?Gt(a):Vt(a,n?{daily:!0,seed:$.dailySeed*7919+13,dailyNo:$.dailyNo}:{assist:s});I.track(`run_start`,{mode:`cigLevel`,level:a,daily:n});let l=n||i?0:yb(),u=l>0?{...c,r0:c.r0*(1+.05*l)}:c;if($.mode=`cig`,$.daily=n,$.lv=u,$.runNo++,$.comboCoins=0,$.cmTier=0,$.lootGot=null,$.crown=!1,ky(u.seed,u.n,n,u),u.mod&&u.mod.night&&!n&&(Ov.fog.color.lerp(Vy,.5),Ov.background&&Ov.background.isColor&&Ov.background.lerp(Vy,.5)),lx(),Q.reset(),$.paused=!1,$.state=`play`,$.fovKick=0,Sx=0,$.peakD=0,iy.clear(),X.showPause(!1),X.startRun(u.label),u.crown)try{Q._msg(2,`👑 `+u.crown.text)}catch{}if(l>0)try{Q._msg(2,`🔥 SERİ x`+l+` · +`+5*l+`% BAŞLANGIÇ`)}catch{}lb(u),zy(u);let d=u.n<=2&&(u.n===1||!$.hinted&&(L.cigTut?.()??0)<3);X.hint(d,`sürükle · küçükleri ye, kapıyı kır`),d&&u.n!==1&&L.bumpCigTut?.(),d&&u.n===1&&sb(),Ov.fog.near=70,Ov.fog.far=300,Y.sync(),Tx(0,!o),cy.planTo(Math.min(ay.genD,ay.planEnd||1/0)-30),av(u.kabus?`cigmoll`:`cig`)}var Tb=e=>{let t=Math.max(0,Math.round(e));return Math.floor(t/60)+`:`+String(t%60).padStart(2,`0`)};function Eb(){if($.state!==`end`)return;let e=$.lv,t=$.cause===`win`,n=Q.result(),r=Q.stats,i=e.n,a=$.daily,o=Math.max($.peakD||0,Y.d),s=!!window.__cigCalib;if($.result=n,X.hint(!1),gb(),s||(X.buffClear?.(),X.hungerHide?.(),X.cigReset?.(),X.speedLines?.(0),X.el.hud.classList.add(`hidden`)),$.state=`result`,t){let c=Lt(e,{finished:!0,finalR:$.finalR,bounces:r.bounces,hits:r.hits,crates:r.crates,gold:r.gold,maxMul:r.maxMul,time:r.time,rivalEaten:r.rivalEaten,statues:r.statues,secret:r.secret,throne:r.throne,rolls:r.rolls,townPct:r.townPct}),l=e.town?Math.round(100*(r.townPct||0)):-1,u=Math.max(1,c.filter(Boolean).length);if($.lastEval={win:t,stars:u,goalsMet:c},s)return;if($.lastRun={mode:`cig`,town70:l>=70,record:!1,lost:!1},e.kabus){let t=(xb()[e.id]||{stars:0}).stars;Sb(e.id,{stars:u,tons:n.tons,size:2*$.finalR,time:r.time});let a=[15,22,30],o=5+2*u+($.comboCoins|0);for(let e=t+1;e<=u;e++)o+=a[e-1];o=Math.round(o*e.coinK),$.comboCoins=0,L.addCoins(o),L.recordRun(n.tons),tS(!0),I.track(`cig_end`,{level:i,stars:u,tons:n.tons,pct:e.town?r.townPct||0:.9,reached:!0,daily:!1,kabus:!0,theme:sy.theme.id,endless:!1});let s=I.awardSeasonRun({mode:`cig`,stars:u}),l=_b(e);Dy.showLevelComplete({level:l,stars:u,goalsMet:c,rewards:{coins:o,crystals:0},hasNext:i<R_,labels:{banner:`KABUS `+i+` TAMAM!`,bossBanner:`PATRON YENİLDİ!`,next:`SONRAKİ KABUS ▶`,map:`KABUS`,retry:`↻ TEKRAR`},chips:[$.crown?`👑 KABUS TACI!`:`👑 TAÇ YOK`,`⚪ `+Rt(2*$.finalR)+` m`,`⚖️ `+ub(n.tons),`⏱ `+Tb(r.time)].concat(s&&I.unlocked(`season`)?[`🧣 +`+s]:[])},{onNext:()=>wb(i+1,{kabus:!0}),onRetry:()=>wb(i,{kabus:!0,retry:!0}),onMap:()=>{nb(),Dy.openCigLevels?.(i)}});return}let d=a?0:L.cigTownPct(i),f=a?null:L.recordCigLevel(i,{stars:u,tons:n.tons,size:2*$.finalR,time:r.time,pct:l>=0?l:void 0});a||(L.cigLvFailReset(i),bb(yb()+1));let p=!!(f&&f.firstClear),m=f?f.prevStars:0,h=a&&(L.dailyFor($.dailySeed)?.pct||0)>=1,g=a?20+4*i:p?25+4*i+(e.boss?e.bigBoss?250:100:0):5+2*u+Math.max(0,l-d),_=!a&&!p&&l>d?l-d:0;$.lastRun.record=_>0;let v=[15,22,30];for(let e=m+1;e<=u;e++)g+=v[e-1];h&&(g=5);let y=0;e.boss&&!a&&(p&&(y+=e.bigBoss?5:2),u===3&&m<3&&(y+=e.bigBoss?2:1)),e.coinK>1&&!h&&(g=Math.round(g*e.coinK));let b=$.comboCoins|0;$.comboCoins=0,g+=b;let x=null;if($.lootGot&&!a){let e={yeti:[`trail`,`simsek`],robot:[`skin`,`robot`],golem:[`trail`,`fire`]}[$.lootGot];e&&!L.isOwned(e[0],e[1])?(L.own(e[0],e[1]),x=`✨ Ganimet: yeni `+(e[0]===`skin`?`top`:`iz`)+`!`):(y+=1,g+=40,x=`✨ Ganimet: +40 ❄️ +1 💎`)}L.addCoins(g),y&&L.addCrystals(y),L.recordRun(n.tons),tS(!0),a&&L.recordDaily($.dailySeed,{tons:n.tons,pct:1,stars:u}),I.track(`cig_end`,{level:i,stars:u,tons:n.tons,pct:e.town?r.townPct||0:.9,reached:!0,daily:a,theme:sy.theme.id,endless:!1});let S=I.awardSeasonRun({mode:`cig`,stars:u}),C=!a&&p&&i%5==0;C&&I.addTrophy(i/5),I.track(`cig_progress`,{tons:n.tons,dist:o});let w=!a&&i<R_,T=l>=0&&l>=Math.round(100*e.town.need);Dy.showLevelComplete({level:_b(e),stars:u,goalsMet:c,rewards:{coins:g,crystals:y},hasNext:w,labels:{banner:T?`KASABA %`+l+` YIKILDI`:`DAĞ TAMAM!`,bossBanner:`PATRON YENİLDİ!`,next:`SONRAKİ KASABA ▶`,map:`KASABALAR`,retry:`↻ TEKRAR`},chips:(r.near?[r.near.text]:[]).concat(l>=0?[!a&&!p?`🏘️ %`+l+` · rekor %`+Math.max(l,d):`🏘️ `+l+`%`+(T?``:` / `+Math.round(100*e.town.need)+`%`)]:[]).concat(_?[`YENİ REKOR! +`+_+` ❄️`]:[],l>=100?[`KASABA DÜMDÜZ!`]:[]).concat([`⚪ `+Rt(2*$.finalR)+` m`,`⚖️ `+ub(n.tons),`⏱ `+Tb(r.time)]).concat(b?[`🔥 +`+b]:[],e.bigBoss&&p?[`👑 PATRON ÖDÜLÜ`]:[],x?[x]:[],C?[`🏆 KUPA KÖYÜNDE!`]:[],S&&I.unlocked(`season`)?[`🧣 +`+S]:[]),special:!a&&p&&i===10?`∞ ÇIĞ SONSUZ AÇILDI!`:!a&&p&&i===R_?`🏆 TÜM DAĞLAR TAMAM!`:null},{onNext:()=>vb(i+1),onRetry:()=>wb(a?{daily:!0}:i,{retry:!0}),onMap:()=>{nb(),Dy.openCigLevels?.(i)}})}else{if($.lastEval={win:t,stars:0,goalsMet:[!1,!1,!1]},s)return;$.lastRun={mode:`cig`,town70:!1,record:!1,lost:$.cause===`wave`},!a&&!e.kabus&&(L.cigLvFail(i),bb(0)),$.comboCoins&&(L.addCoins($.comboCoins|0),$.comboCoins=0),L.recordRun(n.tons),tS(!0),I.track(`cig_end`,{level:i,stars:0,tons:n.tons,pct:Math.min(.99,o/e.length),reached:!1,daily:a,theme:sy.theme.id,endless:!1}),I.track(`cig_progress`,{tons:n.tons,dist:o});let c=$.cause===`wave`,l=$.cause===`boss`&&$.bossFail,u=$.cause===`crash`,d=$.lastBounce&&$.lastBounce.i>=($.gateIdx||0)?$.lastBounce:null,f=l?`PATRON `+Rt($.bossFail.need*2)+` m idi, sen `+Rt($.bossFail.have*2)+` m. Yolda daha çok ye, daha büyük gel!`:d?`KAPI `+(d.i+1)+`: `+Rt(d.need*2)+` m gerekiyordu, sen `+Rt(d.have*2)+` m idin.`:u?`Kırmızı işaretlere dikkat: engellerin etrafından dolan.`:c?`Durma: çığ arkandan geliyor.`:`Küçükleri ye, durursan kar erir.`;Dy.showLevelFailed({level:_b(e),cause:$.cause,title:l?`PATRONA ÇARPTIN — daha büyük gel!`:u?`ÇARPTIN!`:c?`ÇIĞ SENİ YAKALADI!`:`ERİDİN!`,icon:l||u?`💥`:c?`🌨️`:`💧`,tip:f,distance:o,stats:{distance:o},labels:{retry:`↻ TEKRAR DENE`,map:`KASABALAR`},...r.near&&r.near.frac<.25?{tip:r.near.text}:{}},{onRetry:()=>wb(a?{daily:!0}:i,{retry:!0,kabus:e.kabus}),onMap:()=>{nb(),Dy.openCigLevels?.(i)}})}}function Db(){if($.state!==`end`)return;if($.lv){Eb();return}$.state=`result`;let e=Q.result();$.result=e,X.hint(!1);let t=$.comboCoins|0;$.comboCoins=0;let n=Math.round(Math.sqrt(Math.max(0,e.tons))*1.5+e.dist/40)+t;L.addCoins(n),L.recordRun(e.tons),tS(!0),$.daily&&L.recordDaily($.dailySeed,{tons:e.tons,pct:0,stars:0});let r={tons:e.tons,dist:e.dist,tier:e.tier,tierName:e.tierName},i=!1;L.recordCigEndless?i=!!L.recordCigEndless(r):I.track(`cig_endless_end`,{...r,endless:!0}),$.lastRun={mode:`cig`,town70:!1,record:i,lost:e.cause===`wave`};let a=L.cigEndlessBest?.()||{tons:e.tons,dist:e.dist};I.track(`cig_progress`,{tons:e.tons,dist:e.dist});let o=e.cause===`wave`;X.showResult({endless:!0,title:o?`ÇIĞ SENİ YAKALADI!`:e.cause===`crash`?`ÇARPTIN!`:`ERİDİN!`,tip:e.cause===`crash`?`Kırmızı işaretlere dikkat: engellerin etrafından dolan.`:o?`Hızını koru ve yemeye devam et: durursan çığ yakalar.`:`Beyaz olanları ye, turuncu ve kırmızılardan kaç. Yemezsen erirsin.`,tons:e.tons,dist:e.dist,distance:e.dist,best:a,isBest:i,newBest:i,cause:o?`wave`:e.cause,tierName:e.tierName,coins:n,hasNext:!1},W),$.state=`result`,i&&(W.win(),qn.haptic(`success`))}var Ob=null,kb=null;function Ab(){Ob||e(()=>import(`./shakeout-Dorj_HkV.js`).then(e=>{Ob=e},()=>{}),__vite__mapDeps([37,5,6,1,2,9,10,11]),import.meta.url)}function jb(e){if(kb)return!kb.done;$.endReal=($.endReal||0)+e;let t=$.cause===`win`;if(window.__cigCalib||!Ob||$.lv&&!t||$.endReal<(t?.2:1.25))return!1;let n=Q.stats.eaten||$.eaten;t||(Y.setRadius(Math.max(Y.r,Math.min($.peakR||Y.r,40))),lx());try{kb=Ob.Shakeout.make({scene:Ov,ball:Y,world:ay,lib:Uv,material:Zv,eaten:n,camera:J,reduced:sn(),scenery:sy,sfx:e=>Ay.sfx(e,.7,3)})}catch(e){console.error(e),Ob=null}return kb?(jx(),gb(),By(),X.hint(!1),X.speedLines?.(0),X.cigReset?.(),X.el.hud.classList.add(`hidden`),qb&&(qb.posts.visible=qb.streaks.visible=!1),!0):!1}function Mb(){if(!kb)return;kv.render(Ov,J);let e=bv.domElement,t=document.createElement(`canvas`);t.width=e.width,t.height=e.height,t.getContext(`2d`).drawImage(e,0,0),kb.photo=t;let n=$.result,r=!!$.lv,i=r?document.querySelector(`.fm-resov:not(.fail)`):document.getElementById(`result`);kb.dress(i,{onShare:r?()=>Dd({mode:$.daily?`Günün Dağı`:$.lv.name,big:ub(n.tons),unit:``,challenge:`Beni geçebilir misin? 🏔️`,photo:kb.photo,line:kb.line}):null,onAgain:e=>{e===3&&(L.addCoins(25),X.toast(`Sürpriz! +25 ❄️`))}})}function Nb(){kb&&(kb.dispose(),kb=null)}function Pb(e){if($.state===`play`||$.state===`runner`&&Z?.state===`play`){if($.paused=e,X.showPause(e),e){Vb();let e=document.getElementById(`pause-stats`);e&&(e.textContent=$.mode===`runner`&&Z?`${V(Z.b.s)} m · ${V(Z.score)} puan`:$.lv?`${V(Y.d)} / ${V($.lv.length)} m · ${Rt(2*Y.r)} m`:`${V(Y.d)} m · ${Iu(Q?Q.totalTons():0)}`)}e&&W.setRoll(0,0),K_.duck(e),e?Lb():Ib(),iy.clear?iy.clear():iy.consumeDx()}}var Fb=null;function Ib(){$.mode===`runner`&&Z?.holdFor?(Z.holdFor(.9),$.holdRunner=!0):$.holdRunner=!1,$.hold=1,Fb||(Fb=document.createElement(`div`),Fb.id=`resume-count`,Fb.style.cssText=`position:fixed;left:0;right:0;top:30%;z-index:40;pointer-events:none;text-align:center;font-size:96px;font-weight:900;color:#fff;-webkit-text-stroke:5px #17345C;paint-order:stroke fill`,document.body.appendChild(Fb)),Fb.textContent=`3`,Fb.hidden=!1}function Lb(){$.hold=0,Fb&&(Fb.hidden=!0)}function Rb(e){if(!($.hold>0)||$.paused)return;if(iy.clear(),($.hold-=e)<=0)return Lb();let t=String(Math.ceil($.hold*3));Fb.textContent!==t&&(Fb.textContent=t)}function zb(e,t){document.getElementById(e)&&X.on(e,t)}function Bb(){W.ui(),$.paused=!1,X.showPause(!1),K_.duck(!1),$.mode===`runner`?Xy(Z?.level||null,{retry:!0}):$.lv?wb($.daily?{daily:!0}:$.lv.n,{retry:!0}):ab({daily:$.daily,retry:!0})}zb(`btn-play`,()=>Xy()),zb(`btn-daily`,()=>Xv(()=>wb({daily:!0}))),zb(`btn-pause`,()=>{W.ui(),Pb(!0)}),zb(`cig-pulse`,()=>{$.mode===`cig`&&Q?.firePulse()}),zb(`btn-resume`,()=>{W.ui(),Pb(!1)}),zb(`btn-restart`,Bb);function Vb(){for(let[e,t]of[[`btn-p-sound`,!W.isMuted()],[`btn-p-music`,Cy],[`btn-p-haptic`,qn.hapticsEnabled()]])document.getElementById(e)?.classList.toggle(`off`,!t)}zb(`btn-p-sound`,()=>{W.setMuted(!W.isMuted()),X.setToggle(`sound`,!W.isMuted()),Y_(),Vb(),W.ui(`toggle`)}),zb(`btn-p-music`,()=>{Cy=!Cy,Y_();try{localStorage.setItem(`cig.music.muted`,Cy?`0`:`1`)}catch{}Vb()}),zb(`btn-p-haptic`,()=>{qn.setHapticsEnabled(!qn.hapticsEnabled()),Vb(),qn.haptic(`medium`)}),zb(`btn-quit`,()=>{W.ui(),nb()}),zb(`btn-menu`,()=>{W.ui(),nb()}),zb(`btn-endless`,()=>Xy()),zb(`btn-shop`,()=>wy()),zb(`btn-retry`,()=>{W.ui(),$.mode===`runner`?Xy(Z?.level||null,{retry:!0}):$.lv?wb($.daily?{daily:!0}:$.lv.n,{retry:!0}):ab({daily:$.daily,retry:!0})}),zb(`btn-next`,()=>{if(W.ui(),$.mode===`runner`){if(Z&&Z.state===`over`&&(Z.revive?.(),Z.state!==`over`)){X.hideResult();return}nb();return}nb()}),zb(`btn-revive`,()=>{Z?.state===`over`&&Z.revive?.()}),zb(`btn-revive-end`,()=>{Z?.declineRevive?Z.declineRevive():nb()}),zb(`btn-share`,async()=>{W.ui();let e;if($.mode===`runner`&&Z?.daily&&X.lastShareText)e=X.lastShareText;else if($.mode===`runner`&&Z)e=`❄️ PATPAT · ${t(`Yeti Kaçışı`)}
📏 ${V(Z.b.s)} m
🏆 ${t(`Skor`)} ${V(Z.score)}
❄️ ${Z.coins}
${t(`Beni geçebilir misin?`)}`;else{if(!$.result)return;e=Ub($.result)}let n=await qn.share({text:e});I.track(`share`,{}),n===`copied`&&X.toast(`Panoya kopyalandı!`)}),zb(`btn-sound`,()=>{W.init(),W.setMuted(!W.isMuted()),Y_(),X.setToggle(`sound`,!W.isMuted()),W.ui()}),zb(`btn-haptic`,()=>{qn.setHapticsEnabled(!qn.hapticsEnabled()),X.setToggle(`haptic`,qn.hapticsEnabled()),qn.haptic(`medium`)});function Hb(){let e=Qt.find(e=>e.id===Av)||Qt[0],t=document.getElementById(`btn-visual`);t&&(t.textContent=`🎨 ${e.name}`)}zb(`btn-visual`,()=>{W.ui(),Ey()}),Hb();try{X.setToggle(`sound`,!W.isMuted()),X.setToggle(`haptic`,qn.hapticsEnabled())}catch{}function Ub(e){return`❄️ PATPAT · ${t(`ÇIĞ SONSUZ`)}\n🌋 ${t(e.tierName)}\n⚖️ ${Iu(e.tons)}\n📏 ${V(e.dist)} m\n${t(`Beni geçebilir misin?`)}`}function Wb(e,t,n){fy.set(t.x,(t.y??0)+(t.h??t.r??1)*.8,-t.d).project(J),!(fy.z>1)&&X.float(e,(fy.x*.5+.5)*window.innerWidth,(-fy.y*.5+.5)*window.innerHeight,n)}function Gb(){return z(Ov.fog.far+20,F.viewAhead,F.viewAheadMax)}function Kb(e){if($.state===`play`&&($.endReal=0),!$.paused&&!($.hold>0)){let t=e*$.timeScale;$.timeScale<1&&($.timeScale=Math.min(1,$.timeScale+e*.5)),$.hitStopCd-=e,$.hitStop>0&&($.hitStop-=e,t*=.05),$.fovKick>0&&($.fovKick=Math.max(0,$.fovKick-e*12)),Sx=Math.max(0,Sx-e*.12),$.state===`play`?ox(t):$.state===`end`?kb?kb.done&&(Db(),Mb()):(Q.updateEnd(t),!jb(e)&&!kb&&$.endT>($.cause===`win`?$.crushDone?2.6:2:1.25)&&Db()):$.state===`result`&&!kb&&Q.updateEnd(t*.5),cy&&(cy.update(t,Y,$),cy.planTo(Math.min(ay.genD,ay.planEnd||1/0)-30)),Y.tick(e),$.state===`menu`&&fx(e),Y.sync(),ay.update(t,Y.d,Gb(),Math.max(F.viewBehind,vx+15),Y),oy.update(t,Y),$b(),ux(t),X.cigCrush?.($.crushDone&&($.state===`play`||$.state===`end`)?$.crushTons:-1),$.crushT>0&&X.el.toastSoft?.firstChild&&X.el.toastSoft.querySelectorAll(`.ts:not(.p3)`).forEach(e=>e.remove()),X._cc2&&!X._cc2.top&&(X._cc2.top=1,X._cc2.el.style.top=`30%`),Tx(e),sy.setBackdrop($.state===`menu`?`dawn`:$.lv||$.tier<1?mh(sy.theme)||($.lv?.n===1?`dawn`:null):ph[($.tier-1)%ph.length]),sy.update(t,J,Y)}kb||Px()}var qb=null,Jb=0,Yb=0,Xb=new j,Zb=(e,t,n)=>(n.p.set(t,ay.groundY(t,e),-e),Xb.set(0,ay.groundY(t,e+1)-n.p.y,-1).normalize(),n.t.copy(Xb),n.u.set(0,1,0),!0),Qb=(e,t,n)=>e>4&&e<Math.min(ay.planEnd||1/0,$.lv&&$.lv.town&&$.lv.dF||1/0)-4&&Zb(e,z(Y.x+t*yx*.5,-ay.halfWidth(e)*.97,ay.halfWidth(e)*.97),n);function $b(){var e;let t=$.mode===`cig`&&$.state===`play`&&!!ay;if(!qb){if(!t)return;qb=new cn(Ov)}(Math.abs(Y.d-Jb)>80||Y.d<Jb-4||Math.abs(yx-Yb)>.15*Yb)&&(qb.reset(),Yb=yx),Jb=Y.d,(e=qb).onPass||(e.onPass=(e,t)=>{$.state===`play`&&W.pass(e,t)}),qb.update(Y.d,Y.speed,.25+.75*z((Y.speed-10)/35,0,1),z(Math.max(J.position.distanceTo(Y.group.position)/14,Y.r*.9),1,8),t,Qb,.7,Y.x,2.6*Y.r+1)}var ex=document.getElementById(`cig-pulse`),tx=document.getElementById(`cig-choice`),nx=null;function rx(e){if(e===nx||(nx=e,tx.hidden=!e,!e))return;let n=(e,n)=>{$n(e.querySelector(`i`),n.icon),e.querySelector(`b`).textContent=t(n.name),e.style.borderColor=`#`+n.color.toString(16).padStart(6,`0`)};n(tx.firstElementChild,H_[e.kind]),n(tx.lastElementChild,H_[e.other.kind])}var ix=``;function ax(){let e=Q.pulseT>0,n=!e&&Q.chargeFrac===1,r=Math.floor(Q.chargeFrac*100),i=e?(Math.ceil(Q.pulseT*10)/10).toFixed(1)+` s`:n?t(`HAZIR`):r+`%`;ix!==i&&(ix=i,ex.disabled=!n,ex.classList.toggle(`ready`,n),ex.classList.toggle(`active`,e),ex.style.setProperty(`--charge`,r+`%`),ex.lastElementChild.textContent=i)}function ox(e){let t=Y,n=iy.consumeDx();(n!==0||iy.keyAxis()!==0)&&(!$.hinted||$.hintUp)&&($.hinted=!0,$.hintUp=!1,X.hint(!1));let r=ay.halfWidth(t.d),i=Math.max(F.swipeVis*yx,F.swipeTrack*2*r)/Math.max(320,window.innerWidth),a=Math.cos(cy.rollNow||0)<0?-1:1,o=(n*i+iy.keyAxis()*(14+3*t.r+r*.3)*e)*a;iy.consumeJump()&&Q.firePulse(),Q.update(e,o),ax(),t.d>$.peakD&&($.peakD=t.d),$.progT2=($.progT2||0)+e,$.progT2>10&&($.progT2=0,I.track(`cig_progress`,{tons:Q.totalTons(),dist:t.d})),W.setRoll(t.airborne?0:.12+.88*z((t.speed-8)/34,0,1),z(t.r/10,0,1));let s=$.lv?z((t.speed/(F.baseSpeed*$.lv.speedK)-1.1)/.9,0,1)*.7:z((t.speed-20)/25,0,1)*.6;X.speedLines?.(s+(cy.T.rocket>0||Q.powerT>0||$.stripT>0?.4:Q.feverT>0?.3:0))}var sx=null;function cx(){if(sx)return sx;let e=new O(1,1),t=new h({color:16054527,flatShading:!0,emissive:8295091,emissiveIntensity:.55}),n=new Oe(e,t,26);return n.instanceMatrix.setUsage(N),n.frustumCulled=!1,n.visible=!1,Ov.add(n),sx={mesh:n,N:26,on:!1,t:0,m:new pt,p:new j,q:new xe,s:new j,puffT:0},sx}function lx(){sx&&(sx.on=!1,sx.mesh.visible=!1)}function ux(e){let t=Q?.wave;if(!t||!t.on||!ay){sx&&sx.on&&lx();return}let n=cx();n.on=!0,n.mesh.visible=!0,n.t+=e;let r=ay.halfWidth(t.d),i=!!(Q.L&&Q.L.chase&&Q.L.chase.ters);if(i&&(Q.G.tersDone||t.d<Y.d+4)){lx();return}let a=(4.5+Y.r*.55)*(i?1.9:1);for(let e=0;e<n.N;e++){let o=(e/(n.N-1)-.5)*(2*r+16)+Math.sin(n.t*1.7+e*1.9)*1.4,s=t.d-e%3*a*.45+Math.sin(n.t*2.3+e*1.3)*a*.25,c=a*(.85+.35*Math.sin(e*2.1+n.t*1.3+1));i&&(s=Math.max(s,Y.d+Y.r+c*.9+4)),n.p.set(o,ay.groundY(o,s)+c*.55,-s),n.s.set(c,c*.85,c),n.q.setFromAxisAngle(dx,n.t*.6+e),n.m.compose(n.p,n.q,n.s),n.mesh.setMatrixAt(e,n.m)}if(n.mesh.instanceMatrix.needsUpdate=!0,n.puffT-=e,n.puffT<=0&&oy){n.puffT=.05;let e=(Math.random()-.5)*(2*r);oy.puff(e,ay.groundY(e,t.d)+a*.5,-(t.d+a*.6),0,2,-3,a*.9,.9,16054527,.5)}}var dx=new j(0,1,0);function fx(e){rb>0&&(rb-=e),Qv?.update?.(e,J),(px-=e)<=0&&(px=.4,mx=Dy.ballGap())}var px=0,mx=null,hx=0;function gx(e){let t=window.innerHeight,n=window.innerWidth,r=mx?mx.top+mx.height*.55:t*.5;hx+=(t/2-r-hx)*e,J.setViewOffset(n,t,0,hx,n,t)}Y.onHopLand=e=>{$.state===`menu`&&oy&&oy.burst(Y.x,Y.y-Y.r*.85,Y.d,10,16777215,3+e*.3,.12+Y.r*.05,2.5)};var _x=new j,vx=10,yx=8,bx=0,xx=0,Sx=0,Cx={r:0,rc:0,d:0,x:0,speed:0,dt:0,state:``,crushT:0,finalBroken:!1,plan:null,town:null,boss:null,fx:null,aspect:1},wx={r:0,gapTop:0,gapH:0,H:0,W:0,fov:0,t:0,dt:0};function Tx(e,t=!1){if(kb){kb.step(e,J);return}let n=Y,r=n.r,i=$.mode===`cig`&&Q&&Q.camStepR?Q.camStepR:r;bx=t||bx===0?i:bx+(i-bx)*(1-Math.exp(-e*4));let a=(1+Sx)*(1+.4*z((bx-1)/8,0,1)+.045*z(bx-9,0,14))*($.mode===`cig`&&$.state===`play`?kt(bx,$.lv?$.lv.r0:F.startR):1),o=$.lv&&$.lv.n<=5?.72:.82,s=1-.2*z((2.2-bx)/1.4,0,1),c=$.mode===`cig`&&$.state===`play`?z((Y.speed-14)/30,0,1):0,l=(6.8+i*2.5)*a*o*s*(1-.08*c),u=(6.4+i*3.5)*a*o*s*(1-.12*c),d=n.x*.88,f=$.state===`menu`,p=null;if(f&&Qv?.framing&&(wx.r=r,wx.H=window.innerHeight,wx.W=window.innerWidth,wx.fov=J.fov,wx.t=performance.now()/1e3,wx.dt=e,wx.gapTop=mx?mx.top:0,wx.gapH=mx?mx.height:wx.H,p=Qv.framing(wx)),p)l=p.back,u=p.up,d=n.x+p.ox,Y.spin.rotateY(e*.7);else if(f){let t=performance.now()*25e-5;l=z(mx?1.25*r*window.innerHeight/(.8*mx.height*Math.tan(J.fov*Math.PI/360)):0,5.4+r*1.2,20),u=l*.33,d=n.x+Math.sin(t)*.6,Y.spin.rotateY(e*.7)}Y.rim.visible=f;let m=$.state===`end`||$.state===`result`;if(m){let e=Math.min($.endT,6),t=e*.25;l=(7+r*2.5)*Math.cos(t),d=n.x+(7+r*2.5)*Math.sin(t),u=7+r*3.2+e*.6}let h=null;!f&&$.mode===`cig`&&(Cx.r=r,Cx.rc=i,Cx.d=n.d,Cx.x=n.x,Cx.speed=n.speed,Cx.dt=e,Cx.state=$.state,Cx.crushT=$.crushT,Cx.finalBroken=!!$.finalBroken,Cx.plan=$.lv,Cx.town=ay.townInfo||null,Cx.boss=ay.bossProp||null,Cx.fx=cy?.bossFx||null,Cx.aspect=J.aspect,h=_g(Cx),l*=h.backK,u*=h.upK,d*=h.oxK),vx=Math.abs(l),ay.camBack=vx,ay.camXlo=Math.min(J.position.x,n.x),ay.camXhi=Math.max(J.position.x,n.x);let g=f||m?0:Math.min(3.5,Y.speed*.1)*(h?h.leadK:1);_x.set(d,n.y+u,-(n.d-l+g)),f||(_x.y=Math.max(_x.y,ay.groundY(_x.x,-_x.z)+(3+r)*(h?h.clearK:1)));let _=t?1:1-Math.exp(-e*7);J.position.lerp(_x,_);let v=(8+r*2.6)*(h?h.aheadK:1);if(fy.set(n.x*.92,n.y-(ay.baseY(n.d)-ay.baseY(n.d+v)),-(n.d+v)),p?(fy.set(n.x+p.aimX,n.y+p.aimY,-n.d+p.aimZ),hx=p.dy,J.setViewOffset(wx.W,wx.H,0,p.dy,wx.W,wx.H)):f?(fy.set(n.x,n.y,-n.d),gx(_)):J.view&&J.clearViewOffset(),m&&fy.set(n.x,n.y,-n.d),h&&(fy.x+=h.aimX,fy.y+=h.aimUp,fy.z-=h.aimD),Fv.lerp(fy,t?1:1-Math.exp(-e*8)),cy?cy.lookAt(J,Fv):J.lookAt(Fv),c>0&&!sn()?(xx+=(z(-n.vx*.006,-.04,.04)*c-xx)*(1-Math.exp(-e*6)),J.rotateZ(xx+.002*c*Math.sin(performance.now()*.05))):xx=0,$.shake>0){let t=.028*Math.min($.shake,1.4)*(sn()?.25:1);J.rotateX((Math.random()-.5)*t),J.rotateY((Math.random()-.5)*t),J.rotateZ((Math.random()-.5)*t*.6),$.shake=Math.max(0,$.shake-e*3.5)}let y=(sy?.theme?.fogScale??1)*($.lv&&$.lv.twist===`fog`?.6:1),b=J.position.distanceTo(Y.group.position);Ov.fog.near=Math.max(70+r*6,b+40)*y,Ov.fog.far=Math.min(1500,Math.max(300+r*9,b+400))*y,h&&(Ov.fog.near=Math.max(Ov.fog.near,h.fogNear),Ov.fog.far=Math.max(Ov.fog.far,h.fogFar)),f&&(Ov.fog.near=p?p.fogNear:110,Ov.fog.far=p?p.fogFar:420);let x=Math.max(.5,r*.12);Math.abs(J.near-x)>.05*x&&(J.near=x,J.updateProjectionMatrix()),yx=2*J.position.distanceTo(Y.group.position)*Math.tan(Iv*Math.PI/360)*J.aspect}var Ex=8,Dx=null,Ox=null,kx=[];function Ax(){if(Dx)return;Dx=document.createElement(`div`),Dx.style.cssText=`position:fixed;inset:0;pointer-events:none;z-index:14;overflow:hidden;display:none;`;for(let e=0;e<Ex;e++){let e=document.createElement(`div`);e.style.cssText=`position:absolute;left:0;top:0;height:7px;border-radius:4px;background:rgba(10,16,32,.7);border:1px solid rgba(255,255,255,.55);overflow:hidden;display:none;will-change:transform;`;let t=document.createElement(`i`);t.style.cssText=`display:block;height:100%;width:100%;background:linear-gradient(#ff7a6b,#e02f3d);transform-origin:left center;`,e.appendChild(t),Dx.appendChild(e),kx.push({el:e,fill:t,on:!1})}Ox=document.createElement(`div`),Ox.className=`cig-boss`,Ox.style.cssText=`position:absolute;left:50%;transform:translateX(-50%);width:min(66vw,400px);display:none;text-align:center;font:800 13px system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7);letter-spacing:.06em;`;let e=document.createElement(`div`);e.style.cssText=`line-height:16px;height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;`;let t=document.createElement(`div`);t.style.cssText=`position:relative;margin-top:4px;height:20px;border-radius:10px;background:rgba(10,16,32,.72);border:2px solid #fff;overflow:hidden;`;let n=document.createElement(`i`);n.style.cssText=`display:block;height:100%;width:100%;background:linear-gradient(#ff8a5b,#d4202f);transform-origin:left center;`;let r=document.createElement(`span`);r.style.cssText=`position:absolute;left:0;right:0;top:0;line-height:16px;font-size:12px;`,t.appendChild(n),t.appendChild(r);let i=document.createElement(`div`);i.style.cssText=`position:relative;display:none;margin-top:4px;height:16px;border-radius:8px;background:rgba(10,16,32,.72);border:2px solid #9fe0ff;overflow:hidden;`;let a=document.createElement(`i`);a.style.cssText=`display:block;height:100%;width:100%;background:linear-gradient(#bff0ff,#4aa8ff);transform-origin:left center;`;let o=document.createElement(`b`);o.style.cssText=`position:absolute;top:0;bottom:0;width:2px;background:#fff;left:85%;`;let s=document.createElement(`span`);if(s.style.cssText=`position:absolute;left:0;right:0;top:0;line-height:12px;font-size:10px;letter-spacing:.12em;`,i.appendChild(a),i.appendChild(o),i.appendChild(s),Ox.appendChild(e),Ox.appendChild(t),Ox.appendChild(i),Ox._gg=i,Ox._gf=a,Ox._gt=s,!document.getElementById(`cig-boss-css`)){let e=document.createElement(`style`);e.id=`cig-boss-css`,e.textContent=`:where(.cig-boss){top:calc(env(safe-area-inset-top,0px) + 52px)}#hud.bossfight #cig-lv,#hud.bossfight .hud-goal,#hud.bossfight #hud-chal{display:none!important}#hud.bossfight.bossfight.bossfight.bossfight ~ #toast-soft:not(.res){top:calc(var(--sat,0px) + 108px)}#hud.bossfight ~ #toast-soft .ts:nth-child(n+2){display:none}`,document.head.appendChild(e)}Ox._nm=e,Ox._bf=n,Ox._num=r,Dx.appendChild(Ox),document.body.appendChild(Dx)}function jx(){if(Dx){Dx.style.display=`none`;for(let e of kx)e.on=!1,e.el.style.display=`none`;Ox.style.display=`none`,X.el.hud?.classList.remove(`bossfight`);for(let e of Fx)e.style.display=`none`}}var Mx=null;function Nx(){if($.mode!==`cig`&&$.mode!==`runner`){Mx&&(Mx.visible=!1);return}Mx||(Mx=new xt(new Ee(1,20,14),new Ie({color:1916008,side:1,transparent:!0,opacity:0,depthWrite:!1,fog:!1})),Mx.renderOrder=2,Mx.frustumCulled=!1,Y.group.add(Mx));let e=$.mode===`runner`||Y.rim.visible?.9:Math.min(.75,.12+(oy.mistNear||0)*.6+($.lv&&$.lv.twist===`fog`?.25:0));Mx.material.opacity+=(e-Mx.material.opacity)*.15,Mx.visible=Y.group.visible,Mx.scale.setScalar(Y.snow.scale.x*1.07)}function Px(){if(Nx(),$.mode!==`cig`||$.state!==`play`||!ay||!ay.enemies.length){Dx&&Dx.style.display!==`none`&&jx();return}Ax(),Dx.style.display=`block`,J.updateMatrixWorld();let e=window.innerWidth,t=window.innerHeight,n=ay.enemies,r=0,i=null;for(let a=0;a<n.length;a++){let o=n[a];if(!o.alive)continue;let s=o.d-Y.d;if(s<-6||s>(o.enemy.ai===`arena`?220:130)||o.enemy.rival)continue;if(o.enemy.boss){(!i||s<i.d-Y.d)&&(i=o);continue}if(r>=Ex||(fy.set(o.x,o.y+o.h*1.08+.2,-o.d).project(J),fy.z>1||Math.abs(fy.x)>1.1||fy.y<-1.1||fy.y>1.2))continue;let c=kx[r],l=z(34+o.r*5,44,90);c.el.style.width=l+`px`,c.el.style.transform=`translate(`+((fy.x*.5+.5)*e-l/2).toFixed(1)+`px,`+((-fy.y*.5+.5)*t-8).toFixed(1)+`px)`,c.fill.style.transform=`scaleX(`+z(o.enemy.hp/o.enemy.max,0,1).toFixed(3)+`)`,c.on||(c.on=!0,c.el.style.display=`block`),r++}for(let e=r;e<Ex;e++)kx[e].on&&(kx[e].on=!1,kx[e].el.style.display=`none`);if(i){Ox.style.display=`block`,X.el.hud.classList.add(`bossfight`);let e=i.enemy.ai===`arena`&&$.lv&&$.lv.bossNeedR?$.lv.bossNeedR*2:0,t=e?`PATRON: `+Rt(e)+` m — sen: `+Rt(Y.r*2)+` m`:i.enemy.name+($.lv&&db?`  ·  ⚪ `+Rt(db)+` m`:``);Ox._nmT!==t&&(Ox._nmT=t,Ox._nm.textContent=t);let n=Q&&Q.shieldGauge?Q.shieldGauge():null;if(n){let e=n.f>=n.need;Ox._gg.style.display=`block`,Ox._gf.style.transform=`scaleX(`+z(n.f,0,1).toFixed(3)+`)`,Ox._gf.style.background=e?`linear-gradient(#fff,#7fe0ff)`:`linear-gradient(#bff0ff,#4aa8ff)`,Ox._gg.style.borderColor=e?`#fff`:`#9fe0ff`,Ox._gg.style.opacity=e?`1`:(.7+.3*Math.sin(performance.now()*.012)).toFixed(2),Ox._gt.textContent=e?`🧊 ŞİMDİ ÇARP!`:`HIZLAN!`}else Ox._gg.style.display!==`none`&&(Ox._gg.style.display=`none`);if(e){let t=Y.r*2>=e*.995,n=t?`✓ YUTABİLİRSİN!`:`BÜYÜ! `+Rt(Math.max(0,e-Y.r*2))+` m eksik`;Ox._num.textContent!==n&&(Ox._num.textContent=n),Ox._bf.style.transform=`scaleX(`+z(Y.r*2/e,0,1).toFixed(3)+`)`,Ox._bf.style.background=t?`linear-gradient(#bfffd0,#2fd36b)`:``}else Ox._num.textContent=Math.max(0,Math.ceil(i.enemy.hp))+` / `+Math.ceil(i.enemy.max),Ox._bf.style.transform=`scaleX(`+z(i.enemy.hp/i.enemy.max,0,1).toFixed(3)+`)`;X.el.hint.classList.add(`hidden`)}else Ox.style.display=`none`,X.el.hud.classList.remove(`bossfight`);{let n=null,r=ay.thrones;if(r)for(let e=0;e<r.length;e++){let t=r[e];if(!t.hit&&!t.done&&t.crownPos&&t.crownPos.d-Y.d>-4&&t.crownPos.d-Y.d<260){n=t;break}}let i=Ix;if(!i&&n&&(i=Ix=document.createElement(`div`),i.style.cssText=`position:absolute;left:0;top:0;font-size:34px;line-height:1;pointer-events:none;filter:drop-shadow(0 0 8px #ffd860);`,i.textContent=`👑`,Dx.appendChild(i)),i){if(!n)i.style.display=`none`;else{let r=n.crownPos;fy.set(r.x,r.y+r.r*1.6+1.5,-r.d).project(J),fy.z>1||Math.abs(fy.x)>1.1||fy.y<-1.1||fy.y>1.2?i.style.display=`none`:(i.style.display=`block`,i.style.transform=`translate(`+((fy.x*.5+.5)*e-17).toFixed(1)+`px,`+((-fy.y*.5+.5)*t-17+4*Math.sin(performance.now()*.004)).toFixed(1)+`px) scale(`+(1+.12*Math.sin(performance.now()*.007)).toFixed(2)+`)`)}}}let a=i&&cy&&cy.bossFx&&!cy.bossFx.dead?cy.bossFx.traps:null;for(let n=0;n<3;n++){let r=Fx[n],i=a&&a[n];if(!i||i.cd>0){r&&r.style.display!==`none`&&(r.style.display=`none`);continue}if(r||(r=Fx[n]=document.createElement(`div`),r.style.cssText=`position:absolute;left:0;top:0;font-size:34px;line-height:1;pointer-events:none;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6));`,Dx.appendChild(r)),fy.set(i.x,ay.groundY(i.x,i.d)+6,-i.d).project(J),fy.z>1||Math.abs(fy.x)>1.1||fy.y<-1.1||fy.y>1.2){r.style.display=`none`;continue}r.textContent=i.k===`ice`?`🧊`:i.k===`mirror`?`🪞`:`❄`,r.style.display=`block`,r.style.transform=`translate(`+((fy.x*.5+.5)*e-17).toFixed(1)+`px,`+((-fy.y*.5+.5)*t-17).toFixed(1)+`px) scale(`+(1+.15*Math.sin(performance.now()*.008)).toFixed(2)+`)`}}var Fx=[],Ix=null,Lx=performance.now(),Rx=0,zx=!1,Bx=0,Vx=0,Hx=0,Ux=0,Wx=0,Gx=0;function Kx(e){Nv=!!e,Pv=!1}function qx(e,t){if(Rx++<5&&console.error(e,t),!(Rx<=30||zx)){zx=!0;try{window.dispatchEvent(new ErrorEvent(`error`,{message:e+` x30: `+(t&&(t.stack||t.message)||t),error:t}))}catch{}if(X.toast(`Bir hata oldu`),$.state===`play`||$.state===`runner`)Pb(!0);else if($.state!==`menu`)try{nb()}catch(e){console.error(e)}}}function Jx(e){if(requestAnimationFrame(Jx),document.hidden){Lx=e;return}let t=e-Lx,n=$.state===`menu`||$.state===`result`||$.mode===`runner`&&(Z?.state===`over`||Z?.state===`finished`),r=$.state===`menu`&&$.mode===`cig`&&e>ty?1e3/15:n?1e3/30:1e3/60;if(e<Wx-2)return;if(Wx=Math.max(Wx+r,e+r-8),Nv){if(Pv){Lx=e;return}Pv=!0}Ux++;let i=Number.isFinite(t)?Math.max(0,Math.min(.05,t/1e3)):0;Lx=e;try{Rb(i),ov(),$.mode===`runner`?Z&&!$.paused&&!($.hold>0&&!$.holdRunner)&&(Z.update(i),jv?.tick(Z,i)):$.mode===`agar`?uy&&!$.paused&&uy.update(i):ay&&(jv?.tick(null,i),Kb(i))}catch(e){qx(`[frame]`,e)}if(qb&&$.mode!==`cig`&&(qb.posts.visible=qb.streaks.visible=!1),$.mode===`agar`&&uy){Zt.uTime.value=e/1e3;try{kv.render(uy.scene,uy.camera)}catch(e){qx(`[agar render]`,e)}return}if(Bv||$.mode===`cig`&&!ay)return;if($.paused){if(Mv)return;Mv=!0}else Mv=!1;let a=Iv+(J.userData.fovBoost||0);if($.mode===`cig`&&$.state===`play`){let e=$.lv?$.lv.speedK:1;a+=(12+($.lv?6*z((e-.92)/.35,0,1):0))*z((Y.speed-18*e)/(27*e),0,1)+(sn()?0:$.fovKick)+Dt(Y.r,$.lv?$.lv.r0:F.startR)+($.crushT>.5?6:0)}if(Math.abs(J.fov-a)>.05&&(J.fov+=(a-J.fov)*Math.min(1,i*4),J.updateProjectionMatrix()),Zt.uTime.value=e/1e3,py?.update?.(i,e/1e3,Y.snow),bv.getDrawingBufferSize(ry),ny.update(i,e/1e3,Y.snow.scale.x,ry.y,Y.group.visible),eS(),jv?.render()||kv.render(Ov,J),n?Xx=0:(Xx+=Math.min(t,100))>Zx&&Qx(t),cv){Gx++,Vx++,Bx+=i,Bx>.5&&(Hx=Math.round(Vx/Bx),Vx=0,Bx=0);let e=bv.info.render;$.mode===`runner`&&Z?X.debug(`fps ${Hx}  dpr ${Ev.toFixed(2)}${Tv.lite?` lite`:``}
calls ${e.calls}  tris ${(e.triangles/1e3).toFixed(0)}k
s ${Z.b.s.toFixed(0)} u ${Z.b.u.toFixed(2)} h ${Z.b.h.toFixed(2)}
v ${Z.b.vs.toFixed(1)} gap ${Z.gap.toFixed(0)} r ${Z.b.r.toFixed(2)} ${Z.state}`):X.debug(`fps ${Hx}  dpr ${Ev.toFixed(2)}${Tv.lite?` lite`:``}\ncalls ${e.calls}  tris ${(e.triangles/1e3).toFixed(0)}k\nr ${Y.r.toFixed(2)}  v ${Y.speed.toFixed(1)}  d ${Y.d.toFixed(0)}\ntier ${$.tier+1}  stuck ${Y.stuckCount()}  pulls ${ay?.pulls.length??0}`)}}var Yx=0,Xx=0,Zx=3e3;function Qx(e){if(!fv){if(Tv.tick(e))Yx=0,kv.setLite(Tv.lite||hv);else if((Yx+=Math.min(e,100))>3e4&&Tv.lite!==wv){wv=Tv.lite;try{localStorage.setItem(Cv,JSON.stringify({lite:wv}))}catch{}}}}var $x=new j;function eS(){let e=Zt.uBall.value,t=Y.group;if(!t.visible||$.mode===`agar`){e.w=0;return}J.updateMatrixWorld(),$x.copy(t.position).applyMatrix4(J.matrixWorldInverse),e.set($x.x,$x.y,$x.z,Y.snow.scale.x*(t.scale.x+t.scale.y)*.5)}if(cv){window.cig={G:$,ball:Y,CFG:F,menus:Dy,set auto(e){lv=!!e,Q&&(Q.auto=lv)},get auto(){return lv},get world(){return ay},get game(){return Q},get bot(){return Q?.bot},sim(t,n=1/60){let r=Math.round(t/n);for(let e=0;e<r&&$.mode===`cig`&&(Kb(n),!($.state===`result`&&e>0));e++);for(let e=0;e<400&&$.state===`end`&&$.mode===`cig`;e++)Kb(n);return kv.render(Ov,J),e()},get shake(){return kb},get music(){return K_},start:(e=!1)=>ab(typeof e==`number`?{seed:e}:{daily:!!e}),cigLevel:(t,n={})=>(wb(n.daily?{daily:!0}:t,{...n,force:!0}),e()),plan:e=>{let t=Vt(e);return{...JSON.parse(JSON.stringify(t)),problems:Jt(t)}},warp(t){if(!Q||!$.lv)return null;let n=t-Y.d;return Y.d=t,Y.y=ay.groundY(Y.x,t)+Y.r*.92,ay.stream(t,400,40,!0),cy.planTo(Math.min(ay.genD,ay.planEnd||1/0)-30),Q.progD=t,Q.progT=0,Q.wave.on&&(Q.wave.d+=n),Y.sync(),Tx(0,!0),e()},face(e,t=99){Y.emote(e,t,99);let n=fy.copy(Y.group.position).project(J),r=bv.domElement.getBoundingClientRect();return{x:(n.x+1)/2*r.width,y:(1-n.y)/2*r.height}},setR(e){return Y.setRadius(e),$.peakR=e,Y.sync(),+Y.r.toFixed(3)},look(e,t,n){return n!==void 0&&L.select(`yacc`,n),e&&(L.select(`skin`,e),yy()),t!==void 0&&(L.select(`hat`,t),vy()),{skin:my,rig:ny.calls(),stage:ny.stage}},gate(){let e=Q?._next;return e?{i:e.i,d:e.d,kind:e.kind,minR:+e.minR.toFixed(3),need:+(2*e.minR).toFixed(2),ready:Q._readyOf(e),cracks:e.cracks,bounces:e.bounces,supplyLeft:e.supplyLeft,broken:e.broken,locked:e.locked}:null},win(){return $.lv&&$.state===`play`&&($.finalBroken=!0,$.finalR=Y.r,Y.d=Math.max(Y.d,$.lv.length),Q._win()),e()},fail(t=`melt`){return $.state===`play`&&Q.end(t),e()},unlock(e){return L.cigSetCleared(e),Dy.refresh?.(),{cleared:L.cigCleared(),next:L.cigNext(),endless:L.cigEndlessOpen(),daily:L.cigDailyOpen()}},calib(e,t={}){let n=[],r=lv;window.__cigCalib=!0;try{for(let r=0;r<(t.runs||3);r++){wb(e,{force:!0,retry:!0}),lv=!0,Q.auto=!0,Q.bot.mode=t.mode||`greedy`,Q.bot.noise=t.noise??.5,Q.bot.latency=t.latency??.3;for(let e=0;e<Math.round((t.maxT||200)*60)&&$.state!==`result`;e++)Kb(1/60);let r=$.lastEval||{win:!1,stars:0};n.push({win:!!r.win,cause:$.cause,t:+Q.stats.time.toFixed(1),d:Math.round(Y.d),bounces:Q.stats.bounces,hits:Q.stats.hits,crates:Q.stats.crates,maxMul:Q.stats.maxMul,stars:r.stars,finalR:+$.finalR.toFixed(2),gates:$.gateLog.map(e=>({i:e.i,r:+e.r.toFixed(2),need:+e.need.toFixed(2),ok:e.ok}))})}}finally{window.__cigCalib=!1,lv=r,Q&&(Q.auto=lv)}return n},cigEndlessDebug:()=>ab(),cigEndless:(e={})=>ab(e),endless:()=>Xy(),level:e=>Xy(Sn(e)),skipTutorial(){Qy=!0,Z&&(Z.ctx.noTut=!0)},simEndless(e,t=1/60){let n=Math.round(e/t);for(let e=0;e<n&&Z;e++)Z.update(t);kv.render(Ov,J),window.__gl?.flush?.();let r=Z.b;return{state:Z.state,s:+r.s.toFixed(1),u:+r.u.toFixed(2),h:+r.h.toFixed(2),v:+r.vs.toFixed(1),r:+r.r.toFixed(2),gap:+Z.gap.toFixed(1),score:Math.round(Z.score),coins:Z.coins,cause:Z.cause}},agar:()=>eb(),get agarMode(){return uy},get ticks(){return Ux},get renders(){return Gx},get programs(){return bv.info.programs?.length??0},gpu:mv,setFrozen:Kx,get runner(){return Z},get cues(){return qb},get plus(){return cy},get ui(){return X},get menus(){return Dy},get camera(){return J},get result(){return $.result}};let e=()=>({state:$.state,r:+Y.r.toFixed(2),d:+Y.d.toFixed(1),v:+Y.speed.toFixed(1),tier:$.tier+1,tons:Q?Math.round(Q.totalTons()):0,eats:Q?.stats.eats??0,bumps:Q?.stats.bumps??0,cause:$.cause||``,pulls:ay?.pulls.length??0,stuck:Y.stuckCount(),statics:ay?.statics.length??0,hunger:Q?+Q.hungerFrac().toFixed(2):0,wave:!!Q?.wave.on,hw:ay?+ay.halfWidth(Y.d+100).toFixed(1):0,lv:$.lv?$.lv.n:0,stage:$.gateIdx||0,gate:Q?._next?+(2*Q._next.minR).toFixed(2):0,hits:Q?.stats.hits??0,chain:$.chain||0,finalBroken:!!$.finalBroken,gap:Q?.wave.on?+(Y.d-Q.wave.d).toFixed(1):0,bounces2:Q?.stats.bounces??0});window.cig.summary=e}async function tS(e){if(qn.isNative)try{await Kn.cancelAll(),e&&L.runsTotal()>=2&&await Kn.requestOnce();let n=Date.now(),r=[],i=0;try{i=I.daily().streak|0}catch{}r.push({id:9101,at:new Date(n+72e6),body:t(i>0?`🔥 `+i+` günlük serin bitmek üzere! Bir koşu yeter.`:`🔥 Serin bitmek üzere! Bir koşu yeter.`)});let a=new Date(n);a.setDate(a.getDate()+1),a.setHours(10,0,0,0),r.push({id:9102,at:a,body:t(`🏃 Günün Rush’ı hazır — bugünkü parkuru herkes aynı oynuyor!`)});try{let e=I.season();e&&e.msLeft>0&&e.msLeft<=2592e5&&r.push({id:9103,at:new Date(n+Math.max(6e4,e.msLeft-432e5)),body:t(`⏳ Sezon bitiyor! Ödüllerini topla.`)})}catch{}await Kn.schedule(r.filter(e=>e.at.getTime()>n+3e4))}catch{}}qn.isNative&&(Kn.cancelAll(),document.addEventListener(`visibilitychange`,()=>{document.hidden?tS(!1):Kn.cancelAll()}),e(async()=>{let{App:e}=await import(`./esm-Bu-3w-fq.js`);return{App:e}},__vite__mapDeps([33,6,18]),import.meta.url).then(({App:e})=>{e.addListener(`pause`,()=>tS(!1)),e.addListener(`resume`,()=>Kn.cancelAll())}).catch(()=>{}));async function nS(){gy(L.selected(`skin`));let t=document.createElement(`div`);t.className=`ftue-splash`,t.innerHTML=`<div class="fs-logo">PATPAT</div>`,document.body.appendChild(t);let r=()=>{t.classList.add(`out`),setTimeout(()=>t.remove(),60)},i=Gv,a=Kv?null:Yv(`menu`).catch(e=>console.warn(e));await Promise.all([n(),Kv||Promise.race([i?Promise.all([Jv,W_()]):a,new Promise(e=>setTimeout(e,i?8e3:1200))])]);let o=!1;try{localStorage.getItem(`patpat.ftue`)===null&&(L.runsTotal()>0?localStorage.setItem(`patpat.ftue`,`1`):(localStorage.setItem(`patpat.ftueGate`,`on`),o=!i))}catch{}if(nb(),Tx(0,!0),o){t.insertAdjacentHTML(`beforeend`,`<div class="fs-sub">YETİ RUSH</div>`),Kx(!0);let e=()=>{Kx(!1),r()};Xy().then(e,e)}else{let e=bv.info.programs?.length??0;try{await Promise.race([Promise.all([bv.compileAsync(Ov,J),bv.compileAsync(kv.quadScene,kv.quadCam)]),new Promise(e=>setTimeout(e,2500))])}catch(e){console.warn(`[boot] compileAsync`,e)}cv&&console.log(`[boot] programs before compile ${e}, after ${bv.info.programs?.length??0}`),r()}if(o||W_().catch(()=>{}),window.addEventListener(`pointerdown`,()=>{W_().catch(()=>{}),Jv.then(()=>q_()).catch(()=>{}).then(()=>{Yv(`cig`),Yv(`rush`)})},{once:!0,passive:!0}),!qn.isNative&&`serviceWorker`in navigator){let e=e=>e.active?.postMessage(performance.getEntriesByType(`resource`).map(e=>e.name)),t=!!navigator.serviceWorker.controller;navigator.serviceWorker.register(`./sw.js`).then(()=>navigator.serviceWorker.ready).then(n=>{t||(e(n),Jv.then(()=>e(n)))}).catch(e=>console.warn(`[sw]`,e))}if(sv.has(`play`)||sv.has(`cig`)){let e=sv.get(`cig`);if(e===`endless`)ab({daily:sv.has(`daily`)});else if(sv.has(`daily`))wb({daily:!0});else{let t=parseInt(e,10);wb(Number.isFinite(t)?t:L.cigNext())}}else sv.has(`endless`)&&Xy();if(cv&&sv.has(`gallery`))return(await e(async()=>{let{showGallery:e}=await import(`./gallery-DTwx8PFz.js`);return{showGallery:e}},__vite__mapDeps([38,6,1,10,9,11]),import.meta.url)).showGallery(sv,bv);requestAnimationFrame(Jx)}nS();export{dh as A,z as B,Tg as C,bg as D,Og as E,Ml as F,kr as H,kl as I,jl as L,oh as M,Qd as N,Ag as O,zl as P,Al as R,Eg as S,Cg as T,R as U,tc as V,Co as W,Mg as _,P_ as a,kg as b,Jg as c,Kg as d,$g as f,jg as g,Vg as h,I_ as i,xh as j,xg as k,Zg as l,Hg as m,M_ as n,Ug as o,e_ as p,N_ as r,Gg as s,F_ as t,Yg as u,Ng as v,wg as w,Sg as x,Pg as y,Ol as z};