import{U as yt,c as za,N as kt,S as on,C as ke,M as Bt,R as Xa,e as Je,w as ze,V as Et,l as Ci,F as Ka,a as Kr,W as Li,b as Ft,d as $e,L as Ht,H as Wt,D as Ot,B as xt,f as sn,g as Ge,p as qa,h as Pi,i as Ya,j as Za,A as pn,O as $a,k as ja,m as Qa,n as Ja,o as eo,q as to,r as no,s as io,t as ro,u as ao,v as oo,x as so,y as lo,z as co,Z as fo,E as qr,G as On,I as Fn,J as Nn,K as Mt,P as _n,Q as Yr,T as Vt,X as uo,Y as po,_ as Zr,$ as ho,a0 as $r,a1 as mo,a2 as jr,a3 as _o,a4 as Be,a5 as go,a6 as vo,a7 as So,a8 as ln,a9 as mt,aa as An,ab as En,ac as Zt,ad as Dn,ae as Eo,af as rn,ag as gn,ah as cn,ai as xn,aj as qt,ak as Tn,al as Qr,am as tn,an as wi,ao as Mo,ap as Jr,aq as en,ar as fn,as as Ye,at as xo,au as In,av as To,aw as Xn,ax as Yt,ay as Ro,az as Ao,aA as bo,aB as nn,aC as ea,aD as ta,aE as na,aF as Bn,aG as ia,aH as ra,aI as Co,aJ as Lo,aK as Po,aL as wo,aM as No,aN as Do,aO as Io,aP as Uo,aQ as Ni,aR as yo,aS as Un,aT as Oo,aU as Di,aV as Ii,aW as Ui,aX as Fo,aY as yi,aZ as Bo,a_ as hi,a$ as ai,b0 as aa,b1 as oa,b2 as sa,b3 as oi,b4 as la,b5 as Go,b6 as Ho,b7 as Vo,b8 as ko,b9 as ca,ba as Wo,bb as zo,bc as Xo,bd as Kn,be as qn,bf as Yn,bg as Zn,bh as Oi,bi as Fi,bj as Bi,bk as Gi,bl as Hi,bm as Vi,bn as ki,bo as Wi,bp as zi,bq as si,br as Xi,bs as Ki,bt as qi,bu as Yi,bv as Zi,bw as $i,bx as ji,by as Qi,bz as Ji,bA as er,bB as tr,bC as nr,bD as ir,bE as rr,bF as ar,bG as or,bH as sr,bI as lr,bJ as cr,bK as fr,bL as li,bM as ur,bN as fa,bO as dr,bP as ua,bQ as Ko,bR as qo,bS as pr,bT as St,bU as Yo,bV as da,bW as pa,bX as ha,bY as ma,bZ as _a,b_ as ga,b$ as va,c0 as $n,c1 as jn,c2 as Pt,c3 as Gn,c4 as Rn,c5 as Zo,c6 as $o,c7 as jo,c8 as Qo,c9 as Jo,ca as es,cb as ci,cc as ts,cd as ns,ce as is,cf as rs,cg as fi,ch as Sa,ci as as,cj as Mn,ck as Ea,cl as wt,cm as os,cn as ss,co as ls,cp as cs,cq as Ma,cr as hr,cs as xa,ct as fs,cu as us,cv as ds,cw as ps,cx as hs,cy as Qn,cz as ms,cA as Ta,cB as vn,cC as _s,cD as gs,cE as vs,cF as Ss,cG as Es,cH as Ms,cI as Jn,cJ as xs,cK as Ts,cL as Rs,cM as As,cN as bs,cO as Ra,cP as mr,cQ as _r,cR as gr,cS as Cs,cT as Ls,cU as Ps}from"./three-core-B3HT78JL.js";function Aa(){let e=null,n=!1,t=null,i=null;function r(a,o){i=e.requestAnimationFrame(r),t(a,o)}return{start:function(){n!==!0&&t!==null&&e!==null&&(i=e.requestAnimationFrame(r),n=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(i),n=!1},setAnimationLoop:function(a){t=a},setContext:function(a){e=a}}}function ws(e){const n=new WeakMap;function t(s,u){const p=s.array,_=s.usage,g=p.byteLength,m=e.createBuffer();e.bindBuffer(u,m),e.bufferData(u,p,_),s.onUploadCallback();let v;if(p instanceof Float32Array)v=e.FLOAT;else if(typeof Float16Array<"u"&&p instanceof Float16Array)v=e.HALF_FLOAT;else if(p instanceof Uint16Array)s.isFloat16BufferAttribute?v=e.HALF_FLOAT:v=e.UNSIGNED_SHORT;else if(p instanceof Int16Array)v=e.SHORT;else if(p instanceof Uint32Array)v=e.UNSIGNED_INT;else if(p instanceof Int32Array)v=e.INT;else if(p instanceof Int8Array)v=e.BYTE;else if(p instanceof Uint8Array)v=e.UNSIGNED_BYTE;else if(p instanceof Uint8ClampedArray)v=e.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+p);return{buffer:m,type:v,bytesPerElement:p.BYTES_PER_ELEMENT,version:s.version,size:g}}function i(s,u,p){const _=u.array,g=u.updateRanges;if(e.bindBuffer(p,s),g.length===0)e.bufferSubData(p,0,_);else{g.sort((v,M)=>v.start-M.start);let m=0;for(let v=1;v<g.length;v++){const M=g[m],N=g[v];N.start<=M.start+M.count+1?M.count=Math.max(M.count,N.start+N.count-M.start):(++m,g[m]=N)}g.length=m+1;for(let v=0,M=g.length;v<M;v++){const N=g[v];e.bufferSubData(p,N.start*_.BYTES_PER_ELEMENT,_,N.start,N.count)}u.clearUpdateRanges()}u.onUploadCallback()}function r(s){return s.isInterleavedBufferAttribute&&(s=s.data),n.get(s)}function a(s){s.isInterleavedBufferAttribute&&(s=s.data);const u=n.get(s);u&&(e.deleteBuffer(u.buffer),n.delete(s))}function o(s,u){if(s.isInterleavedBufferAttribute&&(s=s.data),s.isGLBufferAttribute){const _=n.get(s);(!_||_.version<s.version)&&n.set(s,{buffer:s.buffer,type:s.type,bytesPerElement:s.elementSize,version:s.version});return}const p=n.get(s);if(p===void 0)n.set(s,t(s,u));else if(p.version<s.version){if(p.size!==s.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(p.buffer,s,u),p.version=s.version}}return{get:r,remove:a,update:o}}var Ns=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ds=`#ifdef USE_ALPHAHASH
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
#endif`,Is=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Us=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ys=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Os=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Fs=`#ifdef USE_AOMAP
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
#endif`,Bs=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Gs=`#ifdef USE_BATCHING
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
#endif`,Hs=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Vs=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ks=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ws=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,zs=`#ifdef USE_IRIDESCENCE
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
#endif`,Xs=`#ifdef USE_BUMPMAP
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
#endif`,Ks=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,qs=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ys=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Zs=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,$s=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,js=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Qs=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Js=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,el=`#define PI 3.141592653589793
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
} // validated`,tl=`vec3 transformedNormal = objectNormal;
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
#endif`,nl=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,il=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,rl=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,al=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ol="gl_FragColor = linearToOutputTexel( gl_FragColor );",sl=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ll=`#ifdef USE_ENVMAP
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
#endif`,cl=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,fl=`#ifdef USE_ENVMAP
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
#endif`,ul=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,dl=`#ifdef USE_ENVMAP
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
#endif`,pl=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,hl=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ml=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,_l=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gl=`#ifdef USE_GRADIENTMAP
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
}`,vl=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Sl=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,El=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ml=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,xl=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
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
				#ifdef ENVMAP_TYPE_PMREM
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
#endif`,Tl=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Rl=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Al=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,bl=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Cl=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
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
#endif`,Ll=`uniform sampler2D dfgLUT;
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
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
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
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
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
}`,Pl=`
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
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,wl=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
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
#endif`,Nl=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Dl=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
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
#endif`,Il=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ul=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,yl=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ol=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Fl=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Bl=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Gl=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Hl=`#if defined( USE_POINTS_UV )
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
#endif`,Vl=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,kl=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Wl=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,zl=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Xl=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Kl=`#ifdef USE_MORPHTARGETS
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
#endif`,ql=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Yl=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Zl=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,$l=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,jl=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ql=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Jl=`#ifdef USE_NORMALMAP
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
#endif`,ec=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,tc=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,nc=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ic=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,rc=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ac=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,oc=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,sc=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,lc=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,cc=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,fc=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,uc=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,dc=`#if NUM_SPOT_LIGHT_COORDS > 0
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
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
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
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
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
#endif`,pc=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,hc=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,mc=`float getShadowMask() {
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
}`,_c=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,gc=`#ifdef USE_SKINNING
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
#endif`,vc=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Sc=`#ifdef USE_SKINNING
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
#endif`,Ec=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Mc=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,xc=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Tc=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Rc=`#ifdef USE_TRANSMISSION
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
#endif`,Ac=`#ifdef USE_TRANSMISSION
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
#endif`,bc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,Cc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,Lc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,Pc=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const wc=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Nc=`uniform sampler2D t2D;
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
}`,Dc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ic=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Uc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,yc=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Oc=`#include <common>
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
}`,Fc=`#if DEPTH_PACKING == 3200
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
}`,Bc=`#define DISTANCE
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
}`,Gc=`#define DISTANCE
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
}`,Hc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Vc=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kc=`uniform float scale;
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
}`,Wc=`uniform vec3 diffuse;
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
}`,zc=`#include <common>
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
}`,Xc=`uniform vec3 diffuse;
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
}`,Kc=`#define LAMBERT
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
}`,qc=`#define LAMBERT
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
}`,Yc=`#define MATCAP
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
}`,Zc=`#define MATCAP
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
}`,$c=`#define NORMAL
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
}`,jc=`#define NORMAL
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
}`,Qc=`#define PHONG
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
}`,Jc=`#define PHONG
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
}`,ef=`#define STANDARD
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
}`,tf=`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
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
}`,nf=`#define TOON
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
}`,rf=`#define TOON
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
}`,af=`uniform float size;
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
}`,of=`uniform vec3 diffuse;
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
}`,sf=`#include <common>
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
}`,lf=`uniform vec3 color;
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
}`,cf=`uniform float rotation;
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
}`,ff=`uniform vec3 diffuse;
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
}`,Ne={alphahash_fragment:Ns,alphahash_pars_fragment:Ds,alphamap_fragment:Is,alphamap_pars_fragment:Us,alphatest_fragment:ys,alphatest_pars_fragment:Os,aomap_fragment:Fs,aomap_pars_fragment:Bs,batching_pars_vertex:Gs,batching_vertex:Hs,begin_vertex:Vs,beginnormal_vertex:ks,bsdfs:Ws,iridescence_fragment:zs,bumpmap_pars_fragment:Xs,clipping_planes_fragment:Ks,clipping_planes_pars_fragment:qs,clipping_planes_pars_vertex:Ys,clipping_planes_vertex:Zs,color_fragment:$s,color_pars_fragment:js,color_pars_vertex:Qs,color_vertex:Js,common:el,defaultnormal_vertex:tl,displacementmap_pars_vertex:nl,displacementmap_vertex:il,emissivemap_fragment:rl,emissivemap_pars_fragment:al,colorspace_fragment:ol,colorspace_pars_fragment:sl,envmap_fragment:ll,envmap_common_pars_fragment:cl,envmap_pars_fragment:fl,envmap_pars_vertex:ul,envmap_physical_pars_fragment:xl,envmap_vertex:dl,fog_vertex:pl,fog_pars_vertex:hl,fog_fragment:ml,fog_pars_fragment:_l,gradientmap_pars_fragment:gl,lightmap_pars_fragment:vl,lights_lambert_fragment:Sl,lights_lambert_pars_fragment:El,lights_pars_begin:Ml,lights_toon_fragment:Tl,lights_toon_pars_fragment:Rl,lights_phong_fragment:Al,lights_phong_pars_fragment:bl,lights_physical_fragment:Cl,lights_physical_pars_fragment:Ll,lights_fragment_begin:Pl,lights_fragment_maps:wl,lights_fragment_end:Nl,lightprobes_pars_fragment:Dl,logdepthbuf_fragment:Il,logdepthbuf_pars_fragment:Ul,logdepthbuf_pars_vertex:yl,logdepthbuf_vertex:Ol,map_fragment:Fl,map_pars_fragment:Bl,map_particle_fragment:Gl,map_particle_pars_fragment:Hl,metalnessmap_fragment:Vl,metalnessmap_pars_fragment:kl,morphinstance_vertex:Wl,morphcolor_vertex:zl,morphnormal_vertex:Xl,morphtarget_pars_vertex:Kl,morphtarget_vertex:ql,normal_fragment_begin:Yl,normal_fragment_maps:Zl,normal_pars_fragment:$l,normal_pars_vertex:jl,normal_vertex:Ql,normalmap_pars_fragment:Jl,clearcoat_normal_fragment_begin:ec,clearcoat_normal_fragment_maps:tc,clearcoat_pars_fragment:nc,iridescence_pars_fragment:ic,opaque_fragment:rc,packing:ac,premultiplied_alpha_fragment:oc,project_vertex:sc,dithering_fragment:lc,dithering_pars_fragment:cc,roughnessmap_fragment:fc,roughnessmap_pars_fragment:uc,shadowmap_pars_fragment:dc,shadowmap_pars_vertex:pc,shadowmap_vertex:hc,shadowmask_pars_fragment:mc,skinbase_vertex:_c,skinning_pars_vertex:gc,skinning_vertex:vc,skinnormal_vertex:Sc,specularmap_fragment:Ec,specularmap_pars_fragment:Mc,tonemapping_fragment:xc,tonemapping_pars_fragment:Tc,transmission_fragment:Rc,transmission_pars_fragment:Ac,uv_pars_fragment:bc,uv_pars_vertex:Cc,uv_vertex:Lc,worldpos_vertex:Pc,background_vert:wc,background_frag:Nc,backgroundCube_vert:Dc,backgroundCube_frag:Ic,cube_vert:Uc,cube_frag:yc,depth_vert:Oc,depth_frag:Fc,distance_vert:Bc,distance_frag:Gc,equirect_vert:Hc,equirect_frag:Vc,linedashed_vert:kc,linedashed_frag:Wc,meshbasic_vert:zc,meshbasic_frag:Xc,meshlambert_vert:Kc,meshlambert_frag:qc,meshmatcap_vert:Yc,meshmatcap_frag:Zc,meshnormal_vert:$c,meshnormal_frag:jc,meshphong_vert:Qc,meshphong_frag:Jc,meshphysical_vert:ef,meshphysical_frag:tf,meshtoon_vert:nf,meshtoon_frag:rf,points_vert:af,points_frag:of,shadow_vert:sf,shadow_frag:lf,sprite_vert:cf,sprite_frag:ff},de={common:{diffuse:{value:new ke(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Be}},envmap:{envMap:{value:null},envMapRotation:{value:new Be},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Be}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Be}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Be},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Be},normalScale:{value:new mt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Be},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Be}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Be}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Be}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ke(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new ke(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0},uvTransform:{value:new Be}},sprite:{diffuse:{value:new ke(16777215)},opacity:{value:1},center:{value:new mt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}}},Ut={basic:{uniforms:St([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.fog]),vertexShader:Ne.meshbasic_vert,fragmentShader:Ne.meshbasic_frag},lambert:{uniforms:St([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.fog,de.lights,{emissive:{value:new ke(0)},envMapIntensity:{value:1}}]),vertexShader:Ne.meshlambert_vert,fragmentShader:Ne.meshlambert_frag},phong:{uniforms:St([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.fog,de.lights,{emissive:{value:new ke(0)},specular:{value:new ke(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ne.meshphong_vert,fragmentShader:Ne.meshphong_frag},standard:{uniforms:St([de.common,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.roughnessmap,de.metalnessmap,de.fog,de.lights,{emissive:{value:new ke(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ne.meshphysical_vert,fragmentShader:Ne.meshphysical_frag},toon:{uniforms:St([de.common,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.gradientmap,de.fog,de.lights,{emissive:{value:new ke(0)}}]),vertexShader:Ne.meshtoon_vert,fragmentShader:Ne.meshtoon_frag},matcap:{uniforms:St([de.common,de.bumpmap,de.normalmap,de.displacementmap,de.fog,{matcap:{value:null}}]),vertexShader:Ne.meshmatcap_vert,fragmentShader:Ne.meshmatcap_frag},points:{uniforms:St([de.points,de.fog]),vertexShader:Ne.points_vert,fragmentShader:Ne.points_frag},dashed:{uniforms:St([de.common,de.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ne.linedashed_vert,fragmentShader:Ne.linedashed_frag},depth:{uniforms:St([de.common,de.displacementmap]),vertexShader:Ne.depth_vert,fragmentShader:Ne.depth_frag},normal:{uniforms:St([de.common,de.bumpmap,de.normalmap,de.displacementmap,{opacity:{value:1}}]),vertexShader:Ne.meshnormal_vert,fragmentShader:Ne.meshnormal_frag},sprite:{uniforms:St([de.sprite,de.fog]),vertexShader:Ne.sprite_vert,fragmentShader:Ne.sprite_frag},background:{uniforms:{uvTransform:{value:new Be},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ne.background_vert,fragmentShader:Ne.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Be}},vertexShader:Ne.backgroundCube_vert,fragmentShader:Ne.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ne.cube_vert,fragmentShader:Ne.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ne.equirect_vert,fragmentShader:Ne.equirect_frag},distance:{uniforms:St([de.common,de.displacementmap,{referencePosition:{value:new Ge},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ne.distance_vert,fragmentShader:Ne.distance_frag},shadow:{uniforms:St([de.lights,de.fog,{color:{value:new ke(0)},opacity:{value:1}}]),vertexShader:Ne.shadow_vert,fragmentShader:Ne.shadow_frag}};Ut.physical={uniforms:St([Ut.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Be},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Be},clearcoatNormalScale:{value:new mt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Be},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Be},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Be},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Be},sheen:{value:0},sheenColor:{value:new ke(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Be},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Be},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Be},transmissionSamplerSize:{value:new mt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Be},attenuationDistance:{value:0},attenuationColor:{value:new ke(0)},specularColor:{value:new ke(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Be},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Be},anisotropyVector:{value:new mt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Be}}]),vertexShader:Ne.meshphysical_vert,fragmentShader:Ne.meshphysical_frag};const Pn={r:0,b:0,g:0},uf=new Bt,ba=new Be;ba.set(-1,0,0,0,1,0,0,0,1);function df(e,n,t,i,r,a){const o=new ke(0);let s=r===!0?0:1,u,p,_=null,g=0,m=null;function v(T){let P=T.isScene===!0?T.background:null;if(P&&P.isTexture){const R=T.backgroundBlurriness>0;P=n.get(P,R)}return P}function M(T){let P=!1;const R=v(T);R===null?h(o,s):R&&R.isColor&&(h(R,1),P=!0);const L=e.xr.getEnvironmentBlendMode();L==="additive"?t.buffers.color.setClear(0,0,0,1,a):L==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,a),(e.autoClear||P)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function N(T,P){const R=v(P);R&&R.isCubeTexture?(p===void 0&&(p=new Zt(new hi(1,1,1),new ln({name:"BackgroundCubeMaterial",uniforms:ai(Ut.backgroundCube.uniforms),vertexShader:Ut.backgroundCube.vertexShader,fragmentShader:Ut.backgroundCube.fragmentShader,side:xt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),p.geometry.deleteAttribute("normal"),p.geometry.deleteAttribute("uv"),p.onBeforeRender=function(L,A,l){this.matrixWorld.copyPosition(l.matrixWorld)},Object.defineProperty(p.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(p)),p.material.uniforms.envMap.value=R,p.material.uniforms.backgroundBlurriness.value=P.backgroundBlurriness,p.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,p.material.uniforms.backgroundRotation.value.setFromMatrix4(uf.makeRotationFromEuler(P.backgroundRotation)).transpose(),R.isRenderTargetTexture===!1&&p.material.uniforms.backgroundRotation.value.premultiply(ba),p.material.toneMapped=$e.getTransfer(R.colorSpace)!==Ye,(_!==R||g!==R.version||m!==e.toneMapping)&&(p.material.needsUpdate=!0,_=R,g=R.version,m=e.toneMapping),p.layers.enableAll(),T.unshift(p,p.geometry,p.material,0,0,null)):R&&R.isTexture&&(u===void 0&&(u=new Zt(new aa(2,2),new ln({name:"BackgroundMaterial",uniforms:ai(Ut.background.uniforms),vertexShader:Ut.background.vertexShader,fragmentShader:Ut.background.fragmentShader,side:sn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),Object.defineProperty(u.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(u)),u.material.uniforms.t2D.value=R,u.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,u.material.toneMapped=$e.getTransfer(R.colorSpace)!==Ye,R.matrixAutoUpdate===!0&&R.updateMatrix(),u.material.uniforms.uvTransform.value.copy(R.matrix),(_!==R||g!==R.version||m!==e.toneMapping)&&(u.material.needsUpdate=!0,_=R,g=R.version,m=e.toneMapping),u.layers.enableAll(),T.unshift(u,u.geometry,u.material,0,0,null))}function h(T,P){T.getRGB(Pn,oa(e)),t.buffers.color.setClear(Pn.r,Pn.g,Pn.b,P,a)}function d(){p!==void 0&&(p.geometry.dispose(),p.material.dispose(),p=void 0),u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0)}return{getClearColor:function(){return o},setClearColor:function(T,P=1){o.set(T),s=P,h(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(T){s=T,h(o,s)},render:M,addToRenderList:N,dispose:d}}function pf(e,n){const t=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},r=m(null);let a=r,o=!1;function s(F,K,Z,w,j){let Y=!1;const V=g(F,w,Z,K);a!==V&&(a=V,p(a.object)),Y=v(F,w,Z,j),Y&&M(F,w,Z,j),j!==null&&n.update(j,e.ELEMENT_ARRAY_BUFFER),(Y||o)&&(o=!1,R(F,K,Z,w),j!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.get(j).buffer))}function u(){return e.createVertexArray()}function p(F){return e.bindVertexArray(F)}function _(F){return e.deleteVertexArray(F)}function g(F,K,Z,w){const j=w.wireframe===!0;let Y=i[K.id];Y===void 0&&(Y={},i[K.id]=Y);const V=F.isInstancedMesh===!0?F.id:0;let fe=Y[V];fe===void 0&&(fe={},Y[V]=fe);let q=fe[Z.id];q===void 0&&(q={},fe[Z.id]=q);let J=q[j];return J===void 0&&(J=m(u()),q[j]=J),J}function m(F){const K=[],Z=[],w=[];for(let j=0;j<t;j++)K[j]=0,Z[j]=0,w[j]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:K,enabledAttributes:Z,attributeDivisors:w,object:F,attributes:{},index:null}}function v(F,K,Z,w){const j=a.attributes,Y=K.attributes;let V=0;const fe=Z.getAttributes();for(const q in fe)if(fe[q].location>=0){const ie=j[q];let Re=Y[q];if(Re===void 0&&(q==="instanceMatrix"&&F.instanceMatrix&&(Re=F.instanceMatrix),q==="instanceColor"&&F.instanceColor&&(Re=F.instanceColor)),ie===void 0||ie.attribute!==Re||Re&&ie.data!==Re.data)return!0;V++}return a.attributesNum!==V||a.index!==w}function M(F,K,Z,w){const j={},Y=K.attributes;let V=0;const fe=Z.getAttributes();for(const q in fe)if(fe[q].location>=0){let ie=Y[q];ie===void 0&&(q==="instanceMatrix"&&F.instanceMatrix&&(ie=F.instanceMatrix),q==="instanceColor"&&F.instanceColor&&(ie=F.instanceColor));const Re={};Re.attribute=ie,ie&&ie.data&&(Re.data=ie.data),j[q]=Re,V++}a.attributes=j,a.attributesNum=V,a.index=w}function N(){const F=a.newAttributes;for(let K=0,Z=F.length;K<Z;K++)F[K]=0}function h(F){d(F,0)}function d(F,K){const Z=a.newAttributes,w=a.enabledAttributes,j=a.attributeDivisors;Z[F]=1,w[F]===0&&(e.enableVertexAttribArray(F),w[F]=1),j[F]!==K&&(e.vertexAttribDivisor(F,K),j[F]=K)}function T(){const F=a.newAttributes,K=a.enabledAttributes;for(let Z=0,w=K.length;Z<w;Z++)K[Z]!==F[Z]&&(e.disableVertexAttribArray(Z),K[Z]=0)}function P(F,K,Z,w,j,Y,V){V===!0?e.vertexAttribIPointer(F,K,Z,j,Y):e.vertexAttribPointer(F,K,Z,w,j,Y)}function R(F,K,Z,w){N();const j=w.attributes,Y=Z.getAttributes(),V=K.defaultAttributeValues;for(const fe in Y){const q=Y[fe];if(q.location>=0){let J=j[fe];if(J===void 0&&(fe==="instanceMatrix"&&F.instanceMatrix&&(J=F.instanceMatrix),fe==="instanceColor"&&F.instanceColor&&(J=F.instanceColor)),J!==void 0){const ie=J.normalized,Re=J.itemSize,Ue=n.get(J);if(Ue===void 0)continue;const W=Ue.buffer,he=Ue.type,Se=Ue.bytesPerElement,Ae=he===e.INT||he===e.UNSIGNED_INT||J.gpuType===ca;if(J.isInterleavedBufferAttribute){const me=J.data,Ie=me.isInterleavedBuffer===!0?me.stride:me.itemSize,gt=J.offset;if(me.isInstancedInterleavedBuffer||me.isInstancedBufferAttribute){for(let be=0;be<q.locationSize;be++)d(q.location+be,me.meshPerAttribute);F.isInstancedMesh!==!0&&w._maxInstanceCount===void 0&&(w._maxInstanceCount=me.meshPerAttribute*me.count)}else for(let be=0;be<q.locationSize;be++)h(q.location+be);e.bindBuffer(e.ARRAY_BUFFER,W);for(let be=0;be<q.locationSize;be++)P(q.location+be,Re/q.locationSize,he,ie,Ie*Se,(gt+Re/q.locationSize*be)*Se,Ae)}else{if(J.isInstancedBufferAttribute){for(let me=0;me<q.locationSize;me++)d(q.location+me,J.meshPerAttribute);F.isInstancedMesh!==!0&&w._maxInstanceCount===void 0&&(w._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let me=0;me<q.locationSize;me++)h(q.location+me);e.bindBuffer(e.ARRAY_BUFFER,W);for(let me=0;me<q.locationSize;me++)P(q.location+me,Re/q.locationSize,he,ie,Re*Se,Re/q.locationSize*me*Se,Ae)}}else if(V!==void 0){const ie=V[fe];if(ie!==void 0)switch(ie.length){case 2:e.vertexAttrib2fv(q.location,ie);break;case 3:e.vertexAttrib3fv(q.location,ie);break;case 4:e.vertexAttrib4fv(q.location,ie);break;default:e.vertexAttrib1fv(q.location,ie)}}}}T()}function L(){X();for(const F in i){const K=i[F];for(const Z in K){const w=K[Z];for(const j in w){const Y=w[j];for(const V in Y)_(Y[V].object),delete Y[V];delete w[j]}}delete i[F]}}function A(F){if(i[F.id]===void 0)return;const K=i[F.id];for(const Z in K){const w=K[Z];for(const j in w){const Y=w[j];for(const V in Y)_(Y[V].object),delete Y[V];delete w[j]}}delete i[F.id]}function l(F){for(const K in i){const Z=i[K];for(const w in Z){const j=Z[w];if(j[F.id]===void 0)continue;const Y=j[F.id];for(const V in Y)_(Y[V].object),delete Y[V];delete j[F.id]}}}function E(F){for(const K in i){const Z=i[K],w=F.isInstancedMesh===!0?F.id:0,j=Z[w];if(j!==void 0){for(const Y in j){const V=j[Y];for(const fe in V)_(V[fe].object),delete V[fe];delete j[Y]}delete Z[w],Object.keys(Z).length===0&&delete i[K]}}}function X(){y(),o=!0,a!==r&&(a=r,p(a.object))}function y(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:s,reset:X,resetDefaultState:y,dispose:L,releaseStatesOfGeometry:A,releaseStatesOfObject:E,releaseStatesOfProgram:l,initAttributes:N,enableAttribute:h,disableUnusedAttributes:T}}function hf(e,n,t){let i;function r(u){i=u}function a(u,p){e.drawArrays(i,u,p),t.update(p,i,1)}function o(u,p,_){_!==0&&(e.drawArraysInstanced(i,u,p,_),t.update(p,i,_))}function s(u,p,_){if(_===0)return;n.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,u,0,p,0,_);let m=0;for(let v=0;v<_;v++)m+=p[v];t.update(m,i,1)}this.setMode=r,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function mf(e,n,t,i){let r;function a(){if(r!==void 0)return r;if(n.has("EXT_texture_filter_anisotropic")===!0){const l=n.get("EXT_texture_filter_anisotropic");r=e.getParameter(l.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(l){return!(l!==Yt&&i.convert(l)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))}function s(l){const E=l===Wt&&(n.has("EXT_color_buffer_half_float")||n.has("EXT_color_buffer_float"));return!(l!==yt&&l!==qt&&!E&&i.convert(l)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function u(l){if(l==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";l="mediump"}return l==="mediump"&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let p=t.precision!==void 0?t.precision:"highp";const _=u(p);_!==p&&(ze("WebGLRenderer:",p,"not supported, using",_,"instead."),p=_);const g=t.reversedDepthBuffer===!0&&n.has("EXT_clip_control"),m=t.logarithmicDepthBuffer===!0&&g===!1;t.reversedDepthBuffer===!0&&g===!1&&ze("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&g===!0&&ze("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const v=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),M=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),N=e.getParameter(e.MAX_TEXTURE_SIZE),h=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),d=e.getParameter(e.MAX_VERTEX_ATTRIBS),T=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),P=e.getParameter(e.MAX_VARYING_VECTORS),R=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),L=e.getParameter(e.MAX_SAMPLES),A=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:u,textureFormatReadable:o,textureTypeReadable:s,precision:p,logarithmicDepthBuffer:m,reversedDepthBuffer:g,maxTextures:v,maxVertexTextures:M,maxTextureSize:N,maxCubemapSize:h,maxAttributes:d,maxVertexUniforms:T,maxVaryings:P,maxFragmentUniforms:R,maxSamples:L,samples:A}}function _f(e){const n=this;let t=null,i=0,r=!1,a=!1;const o=new go,s=new Be,u={value:null,needsUpdate:!1};this.uniform=u,this.numPlanes=0,this.numIntersection=0,this.init=function(g,m){const v=g.length!==0||m||i!==0||r;return r=m,i=g.length,v},this.beginShadows=function(){a=!0,_(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(g,m){t=_(g,m,0)},this.setState=function(g,m,v){const M=g.clippingPlanes,N=g.clipIntersection,h=g.clipShadows,d=e.get(g);if(!r||M===null||M.length===0||a&&!h)a?_(null):p();else{const T=a?0:i,P=T*4;let R=d.clippingState||null;u.value=R,R=_(M,m,P,v);for(let L=0;L!==P;++L)R[L]=t[L];d.clippingState=R,this.numIntersection=N?this.numPlanes:0,this.numPlanes+=T}};function p(){u.value!==t&&(u.value=t,u.needsUpdate=i>0),n.numPlanes=i,n.numIntersection=0}function _(g,m,v,M){const N=g!==null?g.length:0;let h=null;if(N!==0){if(h=u.value,M!==!0||h===null){const d=v+N*4,T=m.matrixWorldInverse;s.getNormalMatrix(T),(h===null||h.length<d)&&(h=new Float32Array(d));for(let P=0,R=v;P!==N;++P,R+=4)o.copy(g[P]).applyMatrix4(T,s),o.normal.toArray(h,R),h[R+3]=o.constant}u.value=h,u.needsUpdate=!0}return n.numPlanes=N,n.numIntersection=0,h}}class mi extends Ft{constructor(n=1,t={}){super(n,n,t),this.isWebGLCubeRenderTarget=!0;const i={width:n,height:n,depth:1},r=[i,i,i,i,i,i];this.texture=new sa(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(n,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new hi(5,5,5),a=new ln({name:"CubemapFromEquirect",uniforms:ai(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:xt,blending:rn});a.uniforms.tEquirect.value=t;const o=new Zt(r,a),s=t.minFilter;return t.minFilter===Ht&&(t.minFilter=Mt),new oi(1,10,this).update(n,o),t.minFilter=s,o.geometry.dispose(),o.material.dispose(),this}clear(n,t=!0,i=!0,r=!0){const a=n.getRenderTarget();for(let o=0;o<6;o++)n.setRenderTarget(this,o),n.clear(t,i,r);n.setRenderTarget(a)}}const vr=256,gf=3,vf=20,Ca=256,La=16,Sf=3,Ef=new Ge,Mf=new ke;class Hn{constructor(n){this._renderer=n,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new oi(1,10,null),this._boxMesh=new Zt(new hi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(n,t=0,i=.1,r=100,a={}){const{size:o=256,position:s=Ef}=a,u=this._renderer;this._setSize(o);const p=this._allocateTarget(),_=this._getSourceTarget(!0);t>0&&(_.texture.mipmapsAutoUpdate=!1);const g=u.autoClear,m=u.autoClearColor,v=u.autoClearDepth,M=u.autoClearStencil,N=n.background;u.autoClear=!0,u.autoClearColor=!0,u.autoClearDepth=!0,u.autoClearStencil=!0,N===null&&(n.background=u.getClearColor(Mf));const h=new oi(i,r,_);return h.position.copy(s),h.update(u,n),u.autoClear=g,u.autoClearColor=m,u.autoClearDepth=v,u.autoClearStencil=M,n.background=N,t>0&&(_.texture.mipmapsAutoUpdate=!0,this._blur(p,t)),this._applyPMREM(p),p}fromEquirectangular(n,t=null){return this._fromTexture(n,t)}fromCubemap(n,t=null){return this._fromTexture(n,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Mr(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Er(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(n,t){return t>0?1-Math.sqrt(1-n/t):0}_setSize(n){this._cubeSize=Math.max(vr,Zo(n))}_fromTexture(n,t){n.mapping===Gn||n.mapping===Rn?this._setSize(n.image.length===0?vr:n.image[0].width||n.image[0].image.width):this._setSize(n.image.width/4);const i=t||this._allocateTarget();return this._textureToCubemap(n),this._applyPMREM(i),i}_allocateTarget(){const n=this._cubeSize,t=Sr(n,!1,!1),i=Math.log2(n)-gf;for(let r=0;r<=i;r++)t.texture.mipmaps.push({width:n>>r,height:n>>r});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(n=!1){const t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||n&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Sr(t,!0,n)),this._sourceTarget}_compileMaterial(n){this._boxMesh.material=n,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(n,t,i){const r=this._boxMesh,a=this._cubeCamera;r.material=i,a.renderTarget=n,a.activeMipmapLevel=t;const o=n.width>>t;n.viewport.set(0,0,o,o),a.update(this._renderer,r),n.viewport.set(0,0,n.width,n.height)}_textureToCubemap(n){let t;n.mapping===Gn||n.mapping===Rn?(this._cubemapMaterial===null&&(this._cubemapMaterial=Mr()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=n.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Er()),t=this._equirectMaterial),t.uniforms.envMap.value=n,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(n){this._ggxMaterial===null&&(this._ggxMaterial=xf(),this._integrationMaterial=Tf());const t=this._cubeSize,i=n.texture.mipmaps.length-1,r=this._ggxMaterial.uniforms;r.envMap.value=this._sourceTarget.texture;const a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(t/La);for(let o=0;o<=i;o++){const s=Hn.lodToRoughness(o,i);if(o>i-Sf)a.roughness.value=s,this._renderCube(n,o,this._integrationMaterial);else{const u=s>0?Math.log2(t)+.5*Math.log2(6/(Ca*Math.pow(s,4)))+.5:0;r.roughness.value=s,r.lodBias.value=u,this._renderCube(n,o,this._ggxMaterial)}}}_blur(n,t){this._blurMaterial===null&&(this._blurMaterial=Rf());const i=this._blurMaterial,r=i.uniforms,a=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=a.texture,this._renderCube(n,0,i),r.envMap.value=n.texture,this._renderCube(a,0,i)}}function Sr(e,n,t){return new mi(e,{minFilter:Ht,generateMipmaps:n,type:Wt,colorSpace:Pt,depthBuffer:t})}function bn(e,n,t){return new ln({name:e,uniforms:n,vertexShader:Ne.cube_vert,fragmentShader:t,side:xt,blending:rn,depthTest:!1,depthWrite:!1})}function xf(){return bn("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Ca}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Tf(){return bn("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:La}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Rf(){return bn("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${vf}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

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

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Er(){return bn("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Mr(){return bn("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Af(e){let n=new WeakMap,t=new WeakMap,i=null;function r(m,v=!1){return m==null?null:v?o(m):a(m)}function a(m){if(m&&m.isTexture){const v=m.mapping;if(v===$n||v===jn)if(n.has(m)){const M=n.get(m).texture;return s(M,m.mapping)}else{const M=m.image;if(M&&M.height>0){const N=new mi(M.height);return N.fromEquirectangularTexture(e,m),n.set(m,N),m.addEventListener("dispose",p),s(N.texture,m.mapping)}else return null}}return m}function o(m){if(m&&m.isTexture&&m.isPMREMTexture!==!0){const v=m.mapping,M=v===$n||v===jn,N=v===Gn||v===Rn;if(M||N){let h=t.get(m);const d=h!==void 0?h.texture.pmremVersion:0;if(m.isRenderTargetTexture&&m.pmremVersion!==d)return i===null&&(i=new Hn(e)),h=M?i.fromEquirectangular(m,h):i.fromCubemap(m,h),h.texture.pmremVersion=m.pmremVersion,t.set(m,h),h.texture;if(h!==void 0)return h.texture;{const T=m.image;return M&&T&&T.height>0||N&&T&&u(T)?(i===null&&(i=new Hn(e)),h=M?i.fromEquirectangular(m):i.fromCubemap(m),h.texture.pmremVersion=m.pmremVersion,t.set(m,h),m.addEventListener("dispose",_),h.texture):null}}}return m}function s(m,v){return v===$n?m.mapping=Gn:v===jn&&(m.mapping=Rn),m}function u(m){let v=0;const M=6;for(let N=0;N<M;N++)m[N]!==void 0&&v++;return v===M}function p(m){const v=m.target;v.removeEventListener("dispose",p);const M=n.get(v);M!==void 0&&(n.delete(v),M.dispose())}function _(m){const v=m.target;v.removeEventListener("dispose",_);const M=t.get(v);M!==void 0&&(t.delete(v),M.dispose())}function g(){n=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:r,dispose:g}}function bf(e){const n={};function t(i){if(n[i]!==void 0)return n[i];const r=e.getExtension(i);return n[i]=r,r}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const r=t(i);return r===null&&bo("WebGLRenderer: "+i+" extension not supported."),r}}}function Cf(e,n,t,i){const r={},a=new WeakMap,o=new FinalizationRegistry(M=>delete r[M]);function s(M){u(M.target)}function u(M){M.index!==null&&n.remove(M.index);for(const h in M.attributes)n.remove(M.attributes[h]);M.removeEventListener("dispose",s),delete r[M.id],o.unregister(M);const N=a.get(M);N&&(n.remove(N),a.delete(M)),i.releaseStatesOfGeometry(M),M.isInstancedBufferGeometry===!0&&delete M._maxInstanceCount,t.memory.geometries--}function p(M,N){return r[N.id]!==void 0||(N.addEventListener("dispose",s),r[N.id]=new WeakRef(N),o.register(N,N.id,N),t.memory.geometries++),N}function _(M){const N=M.attributes;for(const h in N)n.update(N[h],e.ARRAY_BUFFER)}function g(M){const N=M.index,h=M.attributes.position;let d=0;if(h===void 0)return;const T=N!==null?N.array.length:h.array.length/3-1,P=h.count>=65535?Ko:qo,R=new P(Math.ceil(T/3)*6,1),L=R.array;if(N!==null){const l=N.array;d=N.version;for(let E=0,X=0;E<T;E+=3){const y=l[E+0],F=l[E+1],K=l[E+2];L[X++]=y,L[X++]=F,L[X++]=F,L[X++]=K,L[X++]=K,L[X++]=y}}else{d=h.version;for(let l=0,E=0;l<T;l+=3){const X=l+0,y=l+1,F=l+2;L[E++]=X,L[E++]=y,L[E++]=y,L[E++]=F,L[E++]=F,L[E++]=X}}R.version=d;const A=a.get(M);A&&n.remove(A),a.set(M,R)}function m(M){const N=a.get(M);if(N){const h=M.index;h!==null&&N.version<h.version&&g(M)}else g(M);return a.get(M)}function v(){for(const M in r){const N=r[M].deref();N!==void 0&&u(N)}}return{get:p,update:_,getWireframeAttribute:m,dispose:v}}function Lf(e,n,t){let i;function r(g){i=g}let a,o;function s(g){a=g.type,o=g.bytesPerElement}function u(g,m){e.drawElements(i,m,a,g*o),t.update(m,i,1)}function p(g,m,v){v!==0&&(e.drawElementsInstanced(i,m,a,g*o,v),t.update(m,i,v))}function _(g,m,v){if(v===0)return;n.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,m,0,a,g,0,v);let N=0;for(let h=0;h<v;h++)N+=m[h];t.update(N,i,1)}this.setMode=r,this.setIndex=s,this.render=u,this.renderInstances=p,this.renderMultiDraw=_}function Pf(e){const n={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(a,o,s){switch(t.calls++,o){case e.TRIANGLES:t.triangles+=s*(a/3);break;case e.LINES:t.lines+=s*(a/2);break;case e.LINE_STRIP:t.lines+=s*(a-1);break;case e.LINE_LOOP:t.lines+=s*a;break;case e.POINTS:t.points+=s*a;break;default:Je("WebGLInfo: Unknown draw mode:",o);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:n,render:t,programs:null,autoReset:!0,reset:r,update:i}}function wf(e,n,t){const i=new WeakMap,r=new Et;function a(o,s,u){const p=o.morphTargetInfluences,_=s.morphAttributes.position||s.morphAttributes.normal||s.morphAttributes.color,g=_!==void 0?_.length:0;let m=i.get(s);if(m===void 0||m.count!==g){let X=function(){l.dispose(),i.delete(s),s.removeEventListener("dispose",X)};m!==void 0&&m.texture.dispose();const v=s.morphAttributes.position!==void 0,M=s.morphAttributes.normal!==void 0,N=s.morphAttributes.color!==void 0,h=s.morphAttributes.position||[],d=s.morphAttributes.normal||[],T=s.morphAttributes.color||[];let P=0;v===!0&&(P=1),M===!0&&(P=2),N===!0&&(P=3);let R=s.attributes.position.count*P,L=1;R>n.maxTextureSize&&(L=Math.ceil(R/n.maxTextureSize),R=n.maxTextureSize);const A=new Float32Array(R*L*4*g),l=new fa(A,R,L,g);l.type=qt,l.needsUpdate=!0;const E=P*4;for(let y=0;y<g;y++){const F=h[y],K=d[y],Z=T[y],w=R*L*4*y;for(let j=0;j<F.count;j++){const Y=j*E;v===!0&&(r.fromBufferAttribute(F,j),A[w+Y+0]=r.x,A[w+Y+1]=r.y,A[w+Y+2]=r.z,A[w+Y+3]=0),M===!0&&(r.fromBufferAttribute(K,j),A[w+Y+4]=r.x,A[w+Y+5]=r.y,A[w+Y+6]=r.z,A[w+Y+7]=0),N===!0&&(r.fromBufferAttribute(Z,j),A[w+Y+8]=r.x,A[w+Y+9]=r.y,A[w+Y+10]=r.z,A[w+Y+11]=Z.itemSize===4?r.w:1)}}m={count:g,texture:l,size:new mt(R,L)},i.set(s,m),s.addEventListener("dispose",X)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)u.getUniforms().setValue(e,"morphTexture",o.morphTexture,t);else{let v=0;for(let N=0;N<p.length;N++)v+=p[N];const M=s.morphTargetsRelative?1:1-v;u.getUniforms().setValue(e,"morphTargetBaseInfluence",M),u.getUniforms().setValue(e,"morphTargetInfluences",p)}u.getUniforms().setValue(e,"morphTargetsTexture",m.texture,t),u.getUniforms().setValue(e,"morphTargetsTextureSize",m.size)}return{update:a}}function Nf(e,n,t,i,r){let a=new WeakMap;function o(p){const _=r.render.frame,g=p.geometry,m=n.get(p,g);if(a.get(m)!==_&&(n.update(m),a.set(m,_)),p.isInstancedMesh&&(p.hasEventListener("dispose",u)===!1&&p.addEventListener("dispose",u),a.get(p)!==_&&(t.update(p.instanceMatrix,e.ARRAY_BUFFER),p.instanceColor!==null&&t.update(p.instanceColor,e.ARRAY_BUFFER),a.set(p,_))),p.isSkinnedMesh){const v=p.skeleton;a.get(v)!==_&&(v.update(),a.set(v,_))}return m}function s(){a=new WeakMap}function u(p){const _=p.target;_.removeEventListener("dispose",u),i.releaseStatesOfObject(_),t.remove(_.instanceMatrix),_.instanceColor!==null&&t.remove(_.instanceColor)}return{update:o,dispose:s}}const Df={[va]:"LINEAR_TONE_MAPPING",[ga]:"REINHARD_TONE_MAPPING",[_a]:"CINEON_TONE_MAPPING",[ma]:"ACES_FILMIC_TONE_MAPPING",[ha]:"AGX_TONE_MAPPING",[pa]:"NEUTRAL_TONE_MAPPING",[da]:"CUSTOM_TONE_MAPPING"};function If(e,n,t,i,r,a){const o=new Ft(n,t,{type:e,depthBuffer:r,stencilBuffer:a,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let s=null,u=null,p=null;const _=new An;_.setAttribute("position",new wi([-1,3,0,-1,-1,0,3,-1,0],3)),_.setAttribute("uv",new wi([0,2,0,0,2,0],2));const g=new Mo({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),m=new Zt(_,g),v=new Jr(-1,1,1,-1,0,1);let M=null,N=null,h=!1,d,T=null,P=[],R=!1;this.setSize=function(L,A){o.setSize(L,A),s!==null&&s.setSize(L,A),u!==null&&u.setSize(L,A);for(let l=0;l<P.length;l++){const E=P[l];E.setSize&&E.setSize(L,A)}},this.setEffects=function(L){P=L,R=P.length>0&&P[0].isRenderPass===!0;const A=o.width,l=o.height;P.length>0&&s===null&&(s=new Ft(A,l,{type:Wt,depthBuffer:!1,stencilBuffer:!1}),u=new Ft(A,l,{type:Wt,depthBuffer:!1,stencilBuffer:!1}));const E=r===!0&&P.some(X=>X.needsDepthTexture===!0);E!==(o.depthTexture!==null)&&(E===!0&&p===null&&(p=new xn(A,l),a===!0&&(p.format=en,p.type=fn)),o.dispose(),o.depthTexture=E?p:null,o.resolveDepthBuffer=E,o.storeMultisampledDepthBuffer=E);for(let X=0;X<P.length;X++){const y=P[X];y.setSize&&y.setSize(A,l),E&&y.needsDepthTexture===!0&&y.setDepthTexture&&y.setDepthTexture(p)}},this.begin=function(L,A){if(h||L.toneMapping===kt&&P.length===0)return!1;if(T=A,A!==null){const l=A.width,E=A.height;(o.width!==l||o.height!==E)&&this.setSize(l,E)}return R===!1&&L.setRenderTarget(o),d=L.toneMapping,L.toneMapping=kt,!0},this.hasRenderPass=function(){return R},this.end=function(L,A){L.toneMapping=d,h=!0;let l=o,E=s;for(let X=0;X<P.length;X++){const y=P[X];y.enabled!==!1&&(y.render(L,E,l,A),y.needsSwap!==!1&&(l=E,E=E===s?u:s))}if(M!==L.outputColorSpace||N!==L.toneMapping){M=L.outputColorSpace,N=L.toneMapping,g.defines={},$e.getTransfer(M)===Ye&&(g.defines.SRGB_TRANSFER="");const X=Df[N];X&&(g.defines[X]=""),g.needsUpdate=!0}g.uniforms.tDiffuse.value=l.texture,L.setRenderTarget(T),L.render(m,v),T=null,h=!1},this.isCompositing=function(){return h},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),u!==null&&u.dispose(),_.dispose(),g.dispose()}}const Pa=new ci,wa=new xn(1,1),Na=new Qr(1),Da=new fa,Ia=new es,Ua=new sa,xr=[],Tr=[],Rr=new Float32Array(16),Ar=new Float32Array(9),br=new Float32Array(4);function un(e,n,t){const i=e[0];if(i<=0||i>0)return e;const r=n*t;let a=xr[r];if(a===void 0&&(a=new Float32Array(r),xr[r]=a),n!==0){i.toArray(a,0);for(let o=1,s=0;o!==n;++o)s+=t,e[o].toArray(a,s)}return a}function ot(e,n){if(e.length!==n.length)return!1;for(let t=0,i=e.length;t<i;t++)if(e[t]!==n[t])return!1;return!0}function st(e,n){for(let t=0,i=n.length;t<i;t++)e[t]=n[t]}function Vn(e,n){let t=Tr[n];t===void 0&&(t=new Int32Array(n),Tr[n]=t);for(let i=0;i!==n;++i)t[i]=e.allocateTextureUnit();return t}function Uf(e,n){const t=this.cache;t[0]!==n&&(e.uniform1f(this.addr,n),t[0]=n)}function yf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2f(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(ot(t,n))return;e.uniform2fv(this.addr,n),st(t,n)}}function Of(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3f(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else if(n.r!==void 0)(t[0]!==n.r||t[1]!==n.g||t[2]!==n.b)&&(e.uniform3f(this.addr,n.r,n.g,n.b),t[0]=n.r,t[1]=n.g,t[2]=n.b);else{if(ot(t,n))return;e.uniform3fv(this.addr,n),st(t,n)}}function Ff(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4f(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(ot(t,n))return;e.uniform4fv(this.addr,n),st(t,n)}}function Bf(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(ot(t,n))return;e.uniformMatrix2fv(this.addr,!1,n),st(t,n)}else{if(ot(t,i))return;br.set(i),e.uniformMatrix2fv(this.addr,!1,br),st(t,i)}}function Gf(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(ot(t,n))return;e.uniformMatrix3fv(this.addr,!1,n),st(t,n)}else{if(ot(t,i))return;Ar.set(i),e.uniformMatrix3fv(this.addr,!1,Ar),st(t,i)}}function Hf(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(ot(t,n))return;e.uniformMatrix4fv(this.addr,!1,n),st(t,n)}else{if(ot(t,i))return;Rr.set(i),e.uniformMatrix4fv(this.addr,!1,Rr),st(t,i)}}function Vf(e,n){const t=this.cache;t[0]!==n&&(e.uniform1i(this.addr,n),t[0]=n)}function kf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2i(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(ot(t,n))return;e.uniform2iv(this.addr,n),st(t,n)}}function Wf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3i(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(ot(t,n))return;e.uniform3iv(this.addr,n),st(t,n)}}function zf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4i(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(ot(t,n))return;e.uniform4iv(this.addr,n),st(t,n)}}function Xf(e,n){const t=this.cache;t[0]!==n&&(e.uniform1ui(this.addr,n),t[0]=n)}function Kf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2ui(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(ot(t,n))return;e.uniform2uiv(this.addr,n),st(t,n)}}function qf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3ui(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(ot(t,n))return;e.uniform3uiv(this.addr,n),st(t,n)}}function Yf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4ui(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(ot(t,n))return;e.uniform4uiv(this.addr,n),st(t,n)}}function kn(e){return e.version===0&&(e.compareFunction=jr,e.needsUpdate=!0),e}function Zf(e,n,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r);let a;this.type===e.SAMPLER_2D_SHADOW?a=kn(wa):a=Pa,t.setTexture2D(n||a,r)}function $f(e,n,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),t.setTexture3D(n||Ia,r)}function jf(e,n,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r);let a;this.type===e.SAMPLER_CUBE_SHADOW?a=kn(Na):a=Ua,t.setTextureCube(n||a,r)}function Qf(e,n,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),t.setTexture2DArray(n||Da,r)}function Jf(e){switch(e){case 5126:return Uf;case 35664:return yf;case 35665:return Of;case 35666:return Ff;case 35674:return Bf;case 35675:return Gf;case 35676:return Hf;case 5124:case 35670:return Vf;case 35667:case 35671:return kf;case 35668:case 35672:return Wf;case 35669:case 35673:return zf;case 5125:return Xf;case 36294:return Kf;case 36295:return qf;case 36296:return Yf;case 35678:case 36198:case 36298:case 36306:case 35682:return Zf;case 35679:case 36299:case 36307:return $f;case 35680:case 36300:case 36308:case 36293:return jf;case 36289:case 36303:case 36311:case 36292:return Qf}}function eu(e,n){e.uniform1fv(this.addr,n)}function tu(e,n){const t=un(n,this.size,2);e.uniform2fv(this.addr,t)}function nu(e,n){const t=un(n,this.size,3);e.uniform3fv(this.addr,t)}function iu(e,n){const t=un(n,this.size,4);e.uniform4fv(this.addr,t)}function ru(e,n){const t=un(n,this.size,4);e.uniformMatrix2fv(this.addr,!1,t)}function au(e,n){const t=un(n,this.size,9);e.uniformMatrix3fv(this.addr,!1,t)}function ou(e,n){const t=un(n,this.size,16);e.uniformMatrix4fv(this.addr,!1,t)}function su(e,n){e.uniform1iv(this.addr,n)}function lu(e,n){e.uniform2iv(this.addr,n)}function cu(e,n){e.uniform3iv(this.addr,n)}function fu(e,n){e.uniform4iv(this.addr,n)}function uu(e,n){e.uniform1uiv(this.addr,n)}function du(e,n){e.uniform2uiv(this.addr,n)}function pu(e,n){e.uniform3uiv(this.addr,n)}function hu(e,n){e.uniform4uiv(this.addr,n)}function mu(e,n,t){const i=this.cache,r=n.length,a=Vn(t,r);ot(i,a)||(e.uniform1iv(this.addr,a),st(i,a));let o;this.type===e.SAMPLER_2D_SHADOW?o=kn(wa):o=Pa;for(let s=0;s!==r;++s)t.setTexture2D(n[s]||o,a[s])}function _u(e,n,t){const i=this.cache,r=n.length,a=Vn(t,r);ot(i,a)||(e.uniform1iv(this.addr,a),st(i,a));for(let o=0;o!==r;++o)t.setTexture3D(n[o]||Ia,a[o])}function gu(e,n,t){const i=this.cache,r=n.length,a=Vn(t,r);ot(i,a)||(e.uniform1iv(this.addr,a),st(i,a));let o;this.type===e.SAMPLER_CUBE_SHADOW?o=kn(Na):o=Ua;for(let s=0;s!==r;++s)t.setTextureCube(n[s]||o,a[s])}function vu(e,n,t){const i=this.cache,r=n.length,a=Vn(t,r);ot(i,a)||(e.uniform1iv(this.addr,a),st(i,a));for(let o=0;o!==r;++o)t.setTexture2DArray(n[o]||Da,a[o])}function Su(e){switch(e){case 5126:return eu;case 35664:return tu;case 35665:return nu;case 35666:return iu;case 35674:return ru;case 35675:return au;case 35676:return ou;case 5124:case 35670:return su;case 35667:case 35671:return lu;case 35668:case 35672:return cu;case 35669:case 35673:return fu;case 5125:return uu;case 36294:return du;case 36295:return pu;case 36296:return hu;case 35678:case 36198:case 36298:case 36306:case 35682:return mu;case 35679:case 36299:case 36307:return _u;case 35680:case 36300:case 36308:case 36293:return gu;case 36289:case 36303:case 36311:case 36292:return vu}}class Eu{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Jf(t.type)}}class Mu{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Su(t.type)}}class xu{constructor(n){this.id=n,this.seq=[],this.map={}}setValue(n,t,i){const r=this.seq;for(let a=0,o=r.length;a!==o;++a){const s=r[a];s.setValue(n,t[s.id],i)}}}const ei=/(\w+)(\])?(\[|\.)?/g;function Cr(e,n){e.seq.push(n),e.map[n.id]=n}function Tu(e,n,t){const i=e.name,r=i.length;for(ei.lastIndex=0;;){const a=ei.exec(i),o=ei.lastIndex;let s=a[1];const u=a[2]==="]",p=a[3];if(u&&(s=s|0),p===void 0||p==="["&&o+2===r){Cr(t,p===void 0?new Eu(s,e,n):new Mu(s,e,n));break}else{let g=t.map[s];g===void 0&&(g=new xu(s),Cr(t,g)),t=g}}}class yn{constructor(n,t){this.seq=[],this.map={};const i=n.getProgramParameter(t,n.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){const s=n.getActiveUniform(t,o),u=n.getUniformLocation(t,s.name);Tu(s,u,this)}const r=[],a=[];for(const o of this.seq)o.type===n.SAMPLER_2D_SHADOW||o.type===n.SAMPLER_CUBE_SHADOW||o.type===n.SAMPLER_2D_ARRAY_SHADOW?r.push(o):a.push(o);r.length>0&&(this.seq=r.concat(a))}setValue(n,t,i,r){const a=this.map[t];a!==void 0&&a.setValue(n,i,r)}setOptional(n,t,i){const r=t[i];r!==void 0&&this.setValue(n,i,r)}static upload(n,t,i,r){for(let a=0,o=t.length;a!==o;++a){const s=t[a],u=i[s.id];u.needsUpdate!==!1&&s.setValue(n,u.value,r)}}static seqWithValue(n,t){const i=[];for(let r=0,a=n.length;r!==a;++r){const o=n[r];o.id in t&&i.push(o)}return i}}function Lr(e,n,t){const i=e.createShader(n);return e.shaderSource(i,t),e.compileShader(i),i}const Ru=37297;let Au=0;function bu(e,n){const t=e.split(`
`),i=[],r=Math.max(n-6,0),a=Math.min(n+6,t.length);for(let o=r;o<a;o++){const s=o+1;i.push(`${s===n?">":" "} ${s}: ${t[o]}`)}return i.join(`
`)}const Pr=new Be;function Cu(e){$e._getMatrix(Pr,$e.workingColorSpace,e);const n=`mat3( ${Pr.elements.map(t=>t.toFixed(4))} )`;switch($e.getTransfer(e)){case ua:return[n,"LinearTransferOETF"];case Ye:return[n,"sRGBTransferOETF"];default:return ze("WebGLProgram: Unsupported color space: ",e),[n,"LinearTransferOETF"]}}function wr(e,n,t){const i=e.getShaderParameter(n,e.COMPILE_STATUS),a=(e.getShaderInfoLog(n)||"").trim();if(i&&a==="")return"";const o=/ERROR: 0:(\d+)/.exec(a);if(o){const s=parseInt(o[1]);return t.toUpperCase()+`

`+a+`

`+bu(e.getShaderSource(n),s)}else return a}function Lu(e,n){const t=Cu(n);return[`vec4 ${e}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Pu={[va]:"Linear",[ga]:"Reinhard",[_a]:"Cineon",[ma]:"ACESFilmic",[ha]:"AgX",[pa]:"Neutral",[da]:"Custom"};function wu(e,n){const t=Pu[n];return t===void 0?(ze("WebGLProgram: Unsupported toneMapping:",n),"vec3 "+e+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+e+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const wn=new Ge;function Nu(){$e.getLuminanceCoefficients(wn);const e=wn.x.toFixed(4),n=wn.y.toFixed(4),t=wn.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${e}, ${n}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Du(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Sn).join(`
`)}function Iu(e){const n=[];for(const t in e){const i=e[t];i!==!1&&n.push("#define "+t+" "+i)}return n.join(`
`)}function Uu(e,n){const t={},i=e.getProgramParameter(n,e.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const a=e.getActiveAttrib(n,r),o=a.name;let s=1;a.type===e.FLOAT_MAT2&&(s=2),a.type===e.FLOAT_MAT3&&(s=3),a.type===e.FLOAT_MAT4&&(s=4),t[o]={type:a.type,location:e.getAttribLocation(n,o),locationSize:s}}return t}function Sn(e){return e!==""}function Nr(e,n){const t=n.numSpotLightShadows+n.numSpotLightMaps-n.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,n.numSunLights).replace(/NUM_DIR_LIGHTS/g,n.numDirLights).replace(/NUM_SPOT_LIGHTS/g,n.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,n.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,n.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,n.numPointLights).replace(/NUM_HEMI_LIGHTS/g,n.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,n.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,n.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,n.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,n.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,n.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,n.numLightProbeGrids)}function Dr(e,n){return e.replace(/NUM_CLIPPING_PLANES/g,n.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,n.numClippingPlanes-n.numClipIntersection)}const yu=/^[ \t]*#include +<([\w\d./]+)>/gm;function ui(e){return e.replace(yu,Ou)}function Ou(e,n){const t=Ne[n];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+n+">");return ui(t)}const Fu=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ir(e){return e.replace(Fu,Bu)}function Bu(e,n,t,i){let r="";for(let a=parseInt(n);a<parseInt(t);a++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return r}function Ur(e){let n=`precision ${e.precision} float;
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
	`;return e.precision==="highp"?n+=`
#define HIGH_PRECISION`:e.precision==="mediump"?n+=`
#define MEDIUM_PRECISION`:e.precision==="lowp"&&(n+=`
#define LOW_PRECISION`),n}const Gu={[Dn]:"SHADOWMAP_TYPE_PCF",[gn]:"SHADOWMAP_TYPE_VSM"};function Hu(e){return Gu[e.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Vu={[Rn]:"ENVMAP_MODE_REFRACTION"};function ku(e){return e.envMap===!1?"ENVMAP_MODE_REFLECTION":Vu[e.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Wu={[Jo]:"ENVMAP_BLENDING_MULTIPLY",[Qo]:"ENVMAP_BLENDING_MIX",[jo]:"ENVMAP_BLENDING_ADD"};function zu(e){return e.envMap===!1?"ENVMAP_BLENDING_NONE":Wu[e.combine]||"ENVMAP_BLENDING_NONE"}function Xu(e,n,t,i){const r=e.getContext(),a=t.defines;let o=t.vertexShader,s=t.fragmentShader;const u=Hu(t),p=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",_=ku(t),g=zu(t),m=Du(t),v=Iu(a),M=r.createProgram();let N,h,d=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(N=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(Sn).join(`
`),N.length>0&&(N+=`
`),h=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(Sn).join(`
`),h.length>0&&(h+=`
`)):(N=[Ur(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+_:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+u:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Sn).join(`
`),h=[Ur(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+p:"",t.envMap?"#define "+_:"",t.envMap?"#define "+g:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+u:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==kt?"#define TONE_MAPPING":"",t.toneMapping!==kt?Ne.tonemapping_pars_fragment:"",t.toneMapping!==kt?wu("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ne.colorspace_pars_fragment,Lu("linearToOutputTexel",t.outputColorSpace),Nu(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Sn).join(`
`)),o=ui(o),o=Nr(o,t),o=Dr(o,t),s=ui(s),s=Nr(s,t),s=Dr(s,t),o=Ir(o),s=Ir(s),t.isRawShaderMaterial!==!0&&(d=`#version 300 es
`,N=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+N,h=["#define varying in",t.glslVersion===pr?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===pr?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+h);const T=d+N+o,P=d+h+s,R=Lr(r,r.VERTEX_SHADER,T),L=Lr(r,r.FRAGMENT_SHADER,P);r.attachShader(M,R),r.attachShader(M,L),t.index0AttributeName!==void 0?r.bindAttribLocation(M,0,t.index0AttributeName):t.hasPositionAttribute===!0&&r.bindAttribLocation(M,0,"position"),r.linkProgram(M);function A(y){if(e.debug.checkShaderErrors){const F=r.getProgramInfoLog(M)||"",K=r.getShaderInfoLog(R)||"",Z=r.getShaderInfoLog(L)||"",w=F.trim(),j=K.trim(),Y=Z.trim();let V=!0,fe=!0;if(r.getProgramParameter(M,r.LINK_STATUS)===!1)if(V=!1,typeof e.debug.onShaderError=="function")e.debug.onShaderError(r,M,R,L);else{const q=wr(r,R,"vertex"),J=wr(r,L,"fragment");Je("WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(M,r.VALIDATE_STATUS)+`

Material Name: `+y.name+`
Material Type: `+y.type+`

Program Info Log: `+w+`
`+q+`
`+J)}else w!==""?ze("WebGLProgram: Program Info Log:",w):(j===""||Y==="")&&(fe=!1);fe&&(y.diagnostics={runnable:V,programLog:w,vertexShader:{log:j,prefix:N},fragmentShader:{log:Y,prefix:h}})}r.deleteShader(R),r.deleteShader(L),l=new yn(r,M),E=Uu(r,M)}let l;this.getUniforms=function(){return l===void 0&&A(this),l};let E;this.getAttributes=function(){return E===void 0&&A(this),E};let X=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return X===!1&&(X=r.getProgramParameter(M,Ru)),X},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(M),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Au++,this.cacheKey=n,this.usedTimes=1,this.program=M,this.vertexShader=R,this.fragmentShader=L,this}let Ku=0;class qu{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(n,t,i){const r=this._getShaderCacheForMaterial(n);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(i)===!1&&(r.add(i),i.usedTimes++),this}remove(n){const t=this.materialCache.get(n);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(n),this}getVertexShaderStage(n){return this._getShaderStage(n.vertexShader)}getFragmentShaderStage(n){return this._getShaderStage(n.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(n){const t=this.materialCache;let i=t.get(n);return i===void 0&&(i=new Set,t.set(n,i)),i}_getShaderStage(n){const t=this.shaderCache;let i=t.get(n);return i===void 0&&(i=new Yu(n),t.set(n,i)),i}}class Yu{constructor(n){this.id=Ku++,this.code=n,this.usedTimes=0}}function Zu(e){return e===cn||e===si||e===li}function $u(e,n,t,i,r,a){const o=new Yo,s=new qu,u=new Set,p=[],_=new Map,g=i.logarithmicDepthBuffer,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(l){return u.add(l),l===0?"uv":`uv${l}`}function M(l,E,X,y,F,K){const Z=y.fog,w=F.geometry,j=l.isMeshStandardMaterial||l.isMeshLambertMaterial||l.isMeshPhongMaterial?y.environment:null,Y=l.isMeshStandardMaterial||l.isMeshLambertMaterial&&!l.envMap||l.isMeshPhongMaterial&&!l.envMap,V=n.get(l.envMap||j,Y),fe=m[l.type];let q=i.precision;l.precision!==null&&(q=i.getMaxPrecision(l.precision),q!==l.precision&&ze("WebGLProgram.getParameters:",l.precision,"not supported, using",q,"instead."));const J=w.morphAttributes.position||w.morphAttributes.normal||w.morphAttributes.color,ie=J!==void 0?J.length:0;let Re=0;w.morphAttributes.position!==void 0&&(Re=1),w.morphAttributes.normal!==void 0&&(Re=2),w.morphAttributes.color!==void 0&&(Re=3);let Ue,W,he,Se;if(fe){const ue=Ut[fe];Ue=ue.vertexShader,W=ue.fragmentShader}else{Ue=l.vertexShader,W=l.fragmentShader;const ue=s.getVertexShaderStage(l),We=s.getFragmentShaderStage(l);s.update(l,ue,We),he=ue.id,Se=We.id}const Ae=e.getRenderTarget(),me=e.state.buffers.depth.getReversed(),Ie=F.isInstancedMesh===!0,gt=F.isBatchedMesh===!0,be=!!l.map,Ze=!!l.matcap,Xe=!!V,ye=Xe&&V.isPMREMTexture===!0,ut=!!l.aoMap,rt=!!l.lightMap,vt=!!l.bumpMap&&l.wireframe===!1,et=!!l.normalMap,Nt=!!l.displacementMap,lt=!!l.emissiveMap,Tt=!!l.metalnessMap,Rt=!!l.roughnessMap,At=l.anisotropy>0,C=l.clearcoat>0,bt=l.diffuseRoughness>0,je=l.dispersion>0,Qe=l.retroreflectivity>0,ce=l.iridescence>0,at=l.sheen>0,Te=l.transmission>0,Ce=At&&!!l.anisotropyMap,S=C&&!!l.clearcoatMap,c=C&&!!l.clearcoatNormalMap,I=C&&!!l.clearcoatRoughnessMap,$=bt&&!!l.diffuseRoughnessMap,z=ce&&!!l.iridescenceMap,te=ce&&!!l.iridescenceThicknessMap,se=at&&!!l.sheenColorMap,G=at&&!!l.sheenRoughnessMap,H=!!l.specularMap,re=!!l.specularColorMap,x=!!l.specularIntensityMap,k=Te&&!!l.transmissionMap,B=Te&&!!l.thicknessMap,ae=!!l.gradientMap,ee=!!l.alphaMap,ne=l.alphaTest>0,Me=!!l.alphaHash,we=!!l.extensions;let Q=kt;l.toneMapped&&(Ae===null||Ae.isXRRenderTarget===!0)&&(Q=e.toneMapping);const xe=ye?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Pe={shaderID:fe,shaderType:l.type,shaderName:l.name,vertexShader:Ue,fragmentShader:W,defines:l.defines,customVertexShaderID:he,customFragmentShaderID:Se,isRawShaderMaterial:l.isRawShaderMaterial===!0,glslVersion:l.glslVersion,precision:q,batching:gt,batchingColor:gt&&F._colorsTexture!==null,instancing:Ie,instancingColor:Ie&&F.instanceColor!==null,instancingMorph:Ie&&F.morphTexture!==null,outputColorSpace:Ae===null?e.outputColorSpace:Ae.isXRRenderTarget===!0?Ae.texture.colorSpace:$e.workingColorSpace,alphaToCoverage:!!l.alphaToCoverage,map:be,matcap:Ze,envMap:Xe,envMapMode:Xe&&V.mapping,envMapPMREM:ye,envMapMaxLod:ye?xe.length-1:null,envMapSize:ye?xe[0].width:null,aoMap:ut,lightMap:rt,bumpMap:vt,normalMap:et,displacementMap:Nt,emissiveMap:lt,normalMapObjectSpace:et&&l.normalMapType===Bo,normalMapTangentSpace:et&&l.normalMapType===yi,packedNormalMap:et&&l.normalMapType===yi&&Zu(l.normalMap.format),metalnessMap:Tt,roughnessMap:Rt,anisotropy:At,anisotropyMap:Ce,clearcoat:C,clearcoatMap:S,clearcoatNormalMap:c,clearcoatRoughnessMap:I,diffuseRoughness:bt,diffuseRoughnessMap:$,dispersion:je,retroreflection:Qe,iridescence:ce,iridescenceMap:z,iridescenceThicknessMap:te,sheen:at,sheenColorMap:se,sheenRoughnessMap:G,specularMap:H,specularColorMap:re,specularIntensityMap:x,transmission:Te,transmissionMap:k,thicknessMap:B,gradientMap:ae,opaque:l.transparent===!1&&l.blending===Un&&l.alphaToCoverage===!1,alphaMap:ee,alphaTest:ne,alphaHash:Me,combine:l.combine,mapUv:be&&v(l.map.channel),aoMapUv:ut&&v(l.aoMap.channel),lightMapUv:rt&&v(l.lightMap.channel),bumpMapUv:vt&&v(l.bumpMap.channel),normalMapUv:et&&v(l.normalMap.channel),displacementMapUv:Nt&&v(l.displacementMap.channel),emissiveMapUv:lt&&v(l.emissiveMap.channel),metalnessMapUv:Tt&&v(l.metalnessMap.channel),roughnessMapUv:Rt&&v(l.roughnessMap.channel),anisotropyMapUv:Ce&&v(l.anisotropyMap.channel),clearcoatMapUv:S&&v(l.clearcoatMap.channel),clearcoatNormalMapUv:c&&v(l.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:I&&v(l.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:$&&v(l.diffuseRoughnessMap.channel),iridescenceMapUv:z&&v(l.iridescenceMap.channel),iridescenceThicknessMapUv:te&&v(l.iridescenceThicknessMap.channel),sheenColorMapUv:se&&v(l.sheenColorMap.channel),sheenRoughnessMapUv:G&&v(l.sheenRoughnessMap.channel),specularMapUv:H&&v(l.specularMap.channel),specularColorMapUv:re&&v(l.specularColorMap.channel),specularIntensityMapUv:x&&v(l.specularIntensityMap.channel),transmissionMapUv:k&&v(l.transmissionMap.channel),thicknessMapUv:B&&v(l.thicknessMap.channel),alphaMapUv:ee&&v(l.alphaMap.channel),vertexTangents:!!w.attributes.tangent&&(et||At),vertexNormals:!!w.attributes.normal,vertexColors:l.vertexColors,vertexAlphas:l.vertexColors===!0&&!!w.attributes.color&&w.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!w.attributes.uv&&(be||ee),fog:!!Z,useFog:l.fog===!0,fogExp2:!!Z&&Z.isFogExp2,flatShading:l.wireframe===!1&&(l.flatShading===!0||w.attributes.normal===void 0&&et===!1&&(l.isMeshLambertMaterial||l.isMeshPhongMaterial||l.isMeshStandardMaterial||l.isMeshPhysicalMaterial)),sizeAttenuation:l.sizeAttenuation===!0,logarithmicDepthBuffer:g,reversedDepthBuffer:me,skinning:F.isSkinnedMesh===!0,hasPositionAttribute:w.attributes.position!==void 0,morphTargets:w.morphAttributes.position!==void 0,morphNormals:w.morphAttributes.normal!==void 0,morphColors:w.morphAttributes.color!==void 0,morphTargetsCount:ie,morphTextureStride:Re,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numLightProbeGrids:K.filter(ue=>ue.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:l.dithering,shadowMapEnabled:e.shadowMap.enabled&&X.length>0,shadowMapType:e.shadowMap.type,toneMapping:Q,decodeVideoTexture:be&&l.map.isVideoTexture===!0&&$e.getTransfer(l.map.colorSpace)===Ye,decodeVideoTextureEmissive:lt&&l.emissiveMap.isVideoTexture===!0&&$e.getTransfer(l.emissiveMap.colorSpace)===Ye,premultipliedAlpha:l.premultipliedAlpha,doubleSided:l.side===Ot,flipSided:l.side===xt,useDepthPacking:l.depthPacking>=0,depthPacking:l.depthPacking||0,index0AttributeName:l.index0AttributeName,extensionClipCullDistance:we&&l.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(we&&l.extensions.multiDraw===!0||gt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:l.customProgramCacheKey()};return Pe.vertexUv1s=u.has(1),Pe.vertexUv2s=u.has(2),Pe.vertexUv3s=u.has(3),u.clear(),Pe}function N(l){const E=[];if(l.shaderID?E.push(l.shaderID):(E.push(l.customVertexShaderID),E.push(l.customFragmentShaderID)),l.defines!==void 0)for(const X in l.defines)E.push(X),E.push(l.defines[X]);return l.isRawShaderMaterial===!1&&(h(E,l),d(E,l),E.push(e.outputColorSpace)),E.push(l.customProgramCacheKey),E.join()}function h(l,E){l.push(E.precision),l.push(E.outputColorSpace),l.push(E.envMapMode),l.push(E.envMapPMREM),l.push(E.envMapMaxLod),l.push(E.envMapSize),l.push(E.mapUv),l.push(E.alphaMapUv),l.push(E.lightMapUv),l.push(E.aoMapUv),l.push(E.bumpMapUv),l.push(E.normalMapUv),l.push(E.displacementMapUv),l.push(E.emissiveMapUv),l.push(E.metalnessMapUv),l.push(E.roughnessMapUv),l.push(E.anisotropyMapUv),l.push(E.clearcoatMapUv),l.push(E.clearcoatNormalMapUv),l.push(E.clearcoatRoughnessMapUv),l.push(E.diffuseRoughnessMapUv),l.push(E.iridescenceMapUv),l.push(E.iridescenceThicknessMapUv),l.push(E.sheenColorMapUv),l.push(E.sheenRoughnessMapUv),l.push(E.specularMapUv),l.push(E.specularColorMapUv),l.push(E.specularIntensityMapUv),l.push(E.transmissionMapUv),l.push(E.thicknessMapUv),l.push(E.combine),l.push(E.fogExp2),l.push(E.sizeAttenuation),l.push(E.morphTargetsCount),l.push(E.numSunLights),l.push(E.numDirLights),l.push(E.numPointLights),l.push(E.numSpotLights),l.push(E.numSpotLightMaps),l.push(E.numHemiLights),l.push(E.numRectAreaLights),l.push(E.numSunLightShadows),l.push(E.numDirLightShadows),l.push(E.numPointLightShadows),l.push(E.numSpotLightShadows),l.push(E.numSpotLightShadowsWithMaps),l.push(E.numLightProbes),l.push(E.numLightProbeGrids),l.push(E.shadowMapType),l.push(E.toneMapping),l.push(E.numClippingPlanes),l.push(E.numClipIntersection),l.push(E.depthPacking)}function d(l,E){o.disableAll(),E.instancing&&o.enable(0),E.instancingColor&&o.enable(1),E.instancingMorph&&o.enable(2),E.matcap&&o.enable(3),E.envMap&&o.enable(4),E.normalMapObjectSpace&&o.enable(5),E.normalMapTangentSpace&&o.enable(6),E.clearcoat&&o.enable(7),E.iridescence&&o.enable(8),E.alphaTest&&o.enable(9),E.vertexColors&&o.enable(10),E.vertexAlphas&&o.enable(11),E.vertexUv1s&&o.enable(12),E.vertexUv2s&&o.enable(13),E.vertexUv3s&&o.enable(14),E.vertexTangents&&o.enable(15),E.anisotropy&&o.enable(16),E.alphaHash&&o.enable(17),E.batching&&o.enable(18),E.dispersion&&o.enable(19),E.retroreflection&&o.enable(24),E.diffuseRoughness&&o.enable(25),E.batchingColor&&o.enable(20),E.gradientMap&&o.enable(21),E.packedNormalMap&&o.enable(22),E.vertexNormals&&o.enable(23),l.push(o.mask),o.disableAll(),E.fog&&o.enable(0),E.useFog&&o.enable(1),E.flatShading&&o.enable(2),E.logarithmicDepthBuffer&&o.enable(3),E.reversedDepthBuffer&&o.enable(4),E.skinning&&o.enable(5),E.morphTargets&&o.enable(6),E.morphNormals&&o.enable(7),E.morphColors&&o.enable(8),E.premultipliedAlpha&&o.enable(9),E.shadowMapEnabled&&o.enable(10),E.doubleSided&&o.enable(11),E.flipSided&&o.enable(12),E.useDepthPacking&&o.enable(13),E.dithering&&o.enable(14),E.transmission&&o.enable(15),E.sheen&&o.enable(16),E.opaque&&o.enable(17),E.pointsUvs&&o.enable(18),E.decodeVideoTexture&&o.enable(19),E.decodeVideoTextureEmissive&&o.enable(20),E.alphaToCoverage&&o.enable(21),E.numLightProbeGrids>0&&o.enable(22),E.hasPositionAttribute&&o.enable(23),l.push(o.mask)}function T(l){const E=m[l.type];let X;if(E){const y=Ut[E];X=Fo.clone(y.uniforms)}else X=l.uniforms;return X}function P(l,E){let X=_.get(E);return X!==void 0?++X.usedTimes:(X=new Xu(e,E,l,r),p.push(X),_.set(E,X)),X}function R(l){if(--l.usedTimes===0){const E=p.indexOf(l);p[E]=p[p.length-1],p.pop(),_.delete(l.cacheKey),l.destroy()}}function L(l){s.remove(l)}function A(){s.dispose()}return{getParameters:M,getProgramCacheKey:N,getUniforms:T,acquireProgram:P,releaseProgram:R,releaseShaderCache:L,programs:p,dispose:A}}function ju(){let e=new WeakMap;function n(o){return e.has(o)}function t(o){let s=e.get(o);return s===void 0&&(s={},e.set(o,s)),s}function i(o){e.delete(o)}function r(o,s,u){e.get(o)[s]=u}function a(){e=new WeakMap}return{has:n,get:t,remove:i,update:r,dispose:a}}function Qu(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.material.id!==n.material.id?e.material.id-n.material.id:e.materialVariant!==n.materialVariant?e.materialVariant-n.materialVariant:e.z!==n.z?e.z-n.z:e.id-n.id}function yr(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.z!==n.z?n.z-e.z:e.id-n.id}function Or(){const e=[];let n=0;const t=[],i=[],r=[];function a(){n=0,t.length=0,i.length=0,r.length=0}function o(m){let v=0;return m.isInstancedMesh&&(v+=2),m.isSkinnedMesh&&(v+=1),v}function s(m,v,M,N,h,d){let T=e[n];return T===void 0?(T={id:m.id,object:m,geometry:v,material:M,materialVariant:o(m),groupOrder:N,renderOrder:m.renderOrder,z:h,group:d},e[n]=T):(T.id=m.id,T.object=m,T.geometry=v,T.material=M,T.materialVariant=o(m),T.groupOrder=N,T.renderOrder=m.renderOrder,T.z=h,T.group=d),n++,T}function u(m,v,M,N,h,d,T){T.reversedDepth===!0&&(h=-h);const P=s(m,v,M,N,h,d);M.transmission>0?i.push(P):M.transparent===!0?r.push(P):t.push(P)}function p(m,v,M,N,h,d){const T=s(m,v,M,N,h,d);M.transmission>0?i.unshift(T):M.transparent===!0?r.unshift(T):t.unshift(T)}function _(m,v){t.length>1&&t.sort(m||Qu),i.length>1&&i.sort(v||yr),r.length>1&&r.sort(v||yr)}function g(){for(let m=n,v=e.length;m<v;m++){const M=e[m];if(M.id===null)break;M.id=null,M.object=null,M.geometry=null,M.material=null,M.group=null}}return{opaque:t,transmissive:i,transparent:r,init:a,push:u,unshift:p,finish:g,sort:_}}function Ju(){let e=new WeakMap;function n(i,r){const a=e.get(i);let o;return a===void 0?(o=new Or,e.set(i,[o])):r>=a.length?(o=new Or,a.push(o)):o=a[r],o}function t(){e=new WeakMap}return{get:n,dispose:t}}function ed(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"SunLight":case"DirectionalLight":t={direction:new Ge,color:new ke};break;case"SpotLight":t={position:new Ge,direction:new Ge,color:new ke,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new Ge,color:new ke,distance:0,decay:0};break;case"HemisphereLight":t={direction:new Ge,skyColor:new ke,groundColor:new ke};break;case"RectAreaLight":t={color:new ke,position:new Ge,halfWidth:new Ge,halfHeight:new Ge};break}return e[n.id]=t,t}}}function td(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt,shadowCameraNear:1,shadowCameraFar:1e3};break}return e[n.id]=t,t}}}let nd=0;function id(e,n){return(n.castShadow?2:0)-(e.castShadow?2:0)+(n.map?1:0)-(e.map?1:0)}function rd(e){const n=new ed,t=td(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let p=0;p<9;p++)i.probe.push(new Ge);const r=new Ge,a=new Bt,o=new Bt;function s(p){let _=0,g=0,m=0;for(let K=0;K<9;K++)i.probe[K].set(0,0,0);let v=0,M=0,N=0,h=0,d=0,T=0,P=0,R=0,L=0,A=0,l=0,E=0,X=0,y=0;p.sort(id);for(let K=0,Z=p.length;K<Z;K++){const w=p[K],j=w.color,Y=w.intensity,V=w.distance;let fe=null;if(w.shadow&&w.shadow.map&&(w.shadow.map.texture.format===cn?fe=w.shadow.map.texture:fe=w.shadow.map.depthTexture||w.shadow.map.texture),w.isAmbientLight)_+=j.r*Y,g+=j.g*Y,m+=j.b*Y;else if(w.isLightProbe){for(let q=0;q<9;q++)i.probe[q].addScaledVector(w.sh.coefficients[q],Y);y++}else if(w.isSunLight){const q=n.get(w);if(q.color.copy(w.color).multiplyScalar(w.intensity),w.castShadow){const J=w.shadow,ie=t.get(w);ie.shadowIntensity=J.intensity,ie.shadowBias=J.bias,ie.shadowNormalBias=J.normalBias,ie.shadowRadius=J.radius,ie.shadowMapSize.copy(J.mapSize).multiply(J.getFrameExtents()),i.sunShadow[M]=ie,i.sunShadowMap[M]=fe;const Re=J.getViewportCount();for(let Ue=0;Ue<Re;Ue++)i.sunShadowMatrix[N+Ue]=J.getMatrix(Ue),i.sunShadowCascade[N+Ue]=J._cascadeData[Ue];N+=Re,M++}i.sun[v]=q,v++}else if(w.isDirectionalLight){const q=n.get(w);if(q.color.copy(w.color).multiplyScalar(w.intensity),w.castShadow){const J=w.shadow,ie=t.get(w);ie.shadowIntensity=J.intensity,ie.shadowBias=J.bias,ie.shadowNormalBias=J.normalBias,ie.shadowRadius=J.radius,ie.shadowMapSize=J.mapSize,i.directionalShadow[h]=ie,i.directionalShadowMap[h]=fe,i.directionalShadowMatrix[h]=w.shadow.matrix,L++}i.directional[h]=q,h++}else if(w.isSpotLight){const q=n.get(w);q.position.setFromMatrixPosition(w.matrixWorld),q.color.copy(j).multiplyScalar(Y),q.distance=V,q.coneCos=Math.cos(w.angle),q.penumbraCos=Math.cos(w.angle*(1-w.penumbra)),q.decay=w.decay,i.spot[T]=q;const J=w.shadow;if(w.map&&(i.spotLightMap[E]=w.map,E++,J.updateMatrices(w),w.castShadow&&X++),i.spotLightMatrix[T]=J.matrix,w.castShadow){const ie=t.get(w);ie.shadowIntensity=J.intensity,ie.shadowBias=J.bias,ie.shadowNormalBias=J.normalBias,ie.shadowRadius=J.radius,ie.shadowMapSize=J.mapSize,i.spotShadow[T]=ie,i.spotShadowMap[T]=fe,l++}T++}else if(w.isRectAreaLight){const q=n.get(w);q.color.copy(j).multiplyScalar(Y),q.halfWidth.set(w.width*.5,0,0),q.halfHeight.set(0,w.height*.5,0),i.rectArea[P]=q,P++}else if(w.isPointLight){const q=n.get(w);if(q.color.copy(w.color).multiplyScalar(w.intensity),q.distance=w.distance,q.decay=w.decay,w.castShadow){const J=w.shadow,ie=t.get(w);ie.shadowIntensity=J.intensity,ie.shadowBias=J.bias,ie.shadowNormalBias=J.normalBias,ie.shadowRadius=J.radius,ie.shadowMapSize=J.mapSize,ie.shadowCameraNear=J.camera.near,ie.shadowCameraFar=J.camera.far,i.pointShadow[d]=ie,i.pointShadowMap[d]=fe,i.pointShadowMatrix[d]=w.shadow.matrix,A++}i.point[d]=q,d++}else if(w.isHemisphereLight){const q=n.get(w);q.skyColor.copy(w.color).multiplyScalar(Y),q.groundColor.copy(w.groundColor).multiplyScalar(Y),i.hemi[R]=q,R++}}P>0&&(e.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=de.LTC_FLOAT_1,i.rectAreaLTC2=de.LTC_FLOAT_2):(i.rectAreaLTC1=de.LTC_HALF_1,i.rectAreaLTC2=de.LTC_HALF_2)),i.ambient[0]=_,i.ambient[1]=g,i.ambient[2]=m;const F=i.hash;(F.sunLength!==v||F.directionalLength!==h||F.pointLength!==d||F.spotLength!==T||F.rectAreaLength!==P||F.hemiLength!==R||F.numSunShadows!==M||F.numDirectionalShadows!==L||F.numPointShadows!==A||F.numSpotShadows!==l||F.numSpotMaps!==E||F.numLightProbes!==y)&&(i.sun.length=v,i.directional.length=h,i.spot.length=T,i.rectArea.length=P,i.point.length=d,i.hemi.length=R,i.sunShadow.length=M,i.sunShadowMap.length=M,i.sunShadowMatrix.length=N,i.sunShadowCascade.length=N,i.directionalShadow.length=L,i.directionalShadowMap.length=L,i.directionalShadowMatrix.length=L,i.pointShadow.length=A,i.pointShadowMap.length=A,i.pointShadowMatrix.length=A,i.spotShadow.length=l,i.spotShadowMap.length=l,i.spotLightMatrix.length=l+E-X,i.spotLightMap.length=E,i.numSpotLightShadowsWithMaps=X,i.numLightProbes=y,F.sunLength=v,F.directionalLength=h,F.pointLength=d,F.spotLength=T,F.rectAreaLength=P,F.hemiLength=R,F.numSunShadows=M,F.numDirectionalShadows=L,F.numPointShadows=A,F.numSpotShadows=l,F.numSpotMaps=E,F.numLightProbes=y,i.version=nd++)}function u(p,_){let g=0,m=0,v=0,M=0,N=0,h=0;const d=_.matrixWorldInverse;for(let T=0,P=p.length;T<P;T++){const R=p[T];if(R.isSunLight){const L=i.sun[g];L.direction.setFromMatrixPosition(R.matrixWorld),L.direction.transformDirection(d),g++}else if(R.isDirectionalLight){const L=i.directional[m];L.direction.setFromMatrixPosition(R.matrixWorld),r.setFromMatrixPosition(R.target.matrixWorld),L.direction.sub(r),L.direction.transformDirection(d),m++}else if(R.isSpotLight){const L=i.spot[M];L.position.setFromMatrixPosition(R.matrixWorld),L.position.applyMatrix4(d),L.direction.setFromMatrixPosition(R.matrixWorld),r.setFromMatrixPosition(R.target.matrixWorld),L.direction.sub(r),L.direction.transformDirection(d),M++}else if(R.isRectAreaLight){const L=i.rectArea[N];L.position.setFromMatrixPosition(R.matrixWorld),L.position.applyMatrix4(d),o.identity(),a.copy(R.matrixWorld),a.premultiply(d),o.extractRotation(a),L.halfWidth.set(R.width*.5,0,0),L.halfHeight.set(0,R.height*.5,0),L.halfWidth.applyMatrix4(o),L.halfHeight.applyMatrix4(o),N++}else if(R.isPointLight){const L=i.point[v];L.position.setFromMatrixPosition(R.matrixWorld),L.position.applyMatrix4(d),v++}else if(R.isHemisphereLight){const L=i.hemi[h];L.direction.setFromMatrixPosition(R.matrixWorld),L.direction.transformDirection(d),h++}}}return{setup:s,setupView:u,state:i}}function Fr(e){const n=new rd(e),t=[],i=[],r=[];function a(g){_.camera=g,t.length=0,i.length=0,r.length=0}function o(g){g.isLightProbeGrid?r.push(g):t.push(g)}function s(g){i.push(g)}function u(){n.setup(t),r.sort((g,m)=>g.priority-m.priority||g.id-m.id)}function p(g){n.setupView(t,g)}const _={lightsArray:t,shadowsArray:i,lightProbeGridArray:r,camera:null,lights:n,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:_,setupLights:u,setupLightsView:p,pushLight:o,pushShadow:s}}function ad(e){let n=new WeakMap;function t(r,a=0){const o=n.get(r);let s;return o===void 0?(s=new Fr(e),n.set(r,[s])):a>=o.length?(s=new Fr(e),o.push(s)):s=o[a],s}function i(){n=new WeakMap}return{get:t,dispose:i}}const od=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,sd=`uniform sampler2D shadow_pass;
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
}`,ld=[new Ge(1,0,0),new Ge(-1,0,0),new Ge(0,1,0),new Ge(0,-1,0),new Ge(0,0,1),new Ge(0,0,-1)],cd=[new Ge(0,-1,0),new Ge(0,-1,0),new Ge(0,0,1),new Ge(0,0,-1),new Ge(0,-1,0),new Ge(0,-1,0)],Br=new Bt,hn=new Ge,ti=new Ge;function fd(e,n,t){let i=new Kr;const r=new mt,a=new mt,o=new Et,s=new vo,u=new So,p={},_=t.maxTextureSize,g={[sn]:xt,[xt]:sn,[Ot]:Ot},m=new ln({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new mt},radius:{value:4}},vertexShader:od,fragmentShader:sd}),v=m.clone();v.defines.HORIZONTAL_PASS=1;const M=new An;M.setAttribute("position",new En(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const N=new Zt(M,m),h=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Dn;let d=this.type;this.render=function(A,l,E){if(h.enabled===!1||h.autoUpdate===!1&&h.needsUpdate===!1||A.length===0)return;this.type===Eo&&(ze("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Dn);const X=e.getRenderTarget(),y=e.getActiveCubeFace(),F=e.getActiveMipmapLevel(),K=e.state;K.setBlending(rn),K.buffers.depth.getReversed()===!0?K.buffers.color.setClear(0,0,0,0):K.buffers.color.setClear(1,1,1,1),K.buffers.depth.setTest(!0),K.setScissorTest(!1);const Z=d!==this.type;Z&&l.traverse(function(w){w.material&&(Array.isArray(w.material)?w.material.forEach(j=>j.needsUpdate=!0):w.material.needsUpdate=!0)});for(let w=0,j=A.length;w<j;w++){const Y=A[w],V=Y.shadow;if(V===void 0){ze("WebGLShadowMap:",Y,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;r.copy(V.mapSize);const fe=V.getFrameExtents();r.multiply(fe),a.copy(V.mapSize),(r.x>_||r.y>_)&&(r.x>_&&(a.x=Math.floor(_/fe.x),r.x=a.x*fe.x,V.mapSize.x=a.x),r.y>_&&(a.y=Math.floor(_/fe.y),r.y=a.y*fe.y,V.mapSize.y=a.y));const q=e.state.buffers.depth.getReversed();if(V.camera._reversedDepth=q,V.map===null||Z===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===gn){if(Y.isPointLight){ze("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Ft(r.x,r.y,{format:cn,type:Wt,minFilter:Mt,magFilter:Mt,generateMipmaps:!1}),V.map.texture.name=Y.name+".shadowMap",V.map.depthTexture=new xn(r.x,r.y,qt),V.map.depthTexture.name=Y.name+".shadowMapDepth",V.map.depthTexture.format=Tn,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Vt,V.map.depthTexture.magFilter=Vt}else Y.isPointLight?(V.map=new mi(r.x),V.map.depthTexture=new Qr(r.x,tn)):(V.map=new Ft(r.x,r.y),V.map.depthTexture=new xn(r.x,r.y,tn)),V.map.depthTexture.name=Y.name+".shadowMap",V.map.depthTexture.format=Tn,this.type===Dn?(V.map.depthTexture.compareFunction=q?Zr:$r,V.map.depthTexture.minFilter=Mt,V.map.depthTexture.magFilter=Mt):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Vt,V.map.depthTexture.magFilter=Vt);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==r.x||V.map.height!==r.y)&&V.map.setSize(r.x,r.y);const J=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();Y.isPointLight!==!0&&V.updateMatrices(Y,E);const ie=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:E.layers;for(let Re=0;Re<J;Re++){const Ue=V.getCamera(Re);if(Y.isPointLight){const W=V.camera,he=V.matrix,Se=Y.distance||W.far;Se!==W.far&&(W.far=Se,W.updateProjectionMatrix()),hn.setFromMatrixPosition(Y.matrixWorld),W.position.copy(hn),ti.copy(W.position),ti.add(ld[Re]),W.up.copy(cd[Re]),W.lookAt(ti),W.updateMatrixWorld(),he.makeTranslation(-hn.x,-hn.y,-hn.z),Br.multiplyMatrices(W.projectionMatrix,W.matrixWorldInverse),V._frustum.setFromProjectionMatrix(Br,W.coordinateSystem,W.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)e.setRenderTarget(V.map,Re),e.clear();else{Re===0&&(e.setRenderTarget(V.map),e.clear());const W=V.getViewport(Re);o.set(a.x*W.x,a.y*W.y,a.x*W.z,a.y*W.w),K.viewport(o)}i=V.getFrustum(Re),R(l,E,Ue,Y,ie,this.type)}V.isPointLightShadow!==!0&&this.type===gn&&T(V,E),V.needsUpdate=!1}d=this.type,h.needsUpdate=!1,e.setRenderTarget(X,y,F)};function T(A,l){const E=n.update(N);m.defines.VSM_SAMPLES!==A.blurSamples&&(m.defines.VSM_SAMPLES=A.blurSamples,v.defines.VSM_SAMPLES=A.blurSamples,m.needsUpdate=!0,v.needsUpdate=!0),A.mapPass===null?A.mapPass=new Ft(r.x,r.y,{format:cn,type:Wt}):(A.mapPass.width!==A.map.width||A.mapPass.height!==A.map.height)&&A.mapPass.setSize(A.map.width,A.map.height),m.uniforms.shadow_pass.value=A.map.depthTexture,m.uniforms.resolution.value.set(A.map.width,A.map.height),m.uniforms.radius.value=A.radius,e.setRenderTarget(A.mapPass),e.clear(),e.renderBufferDirect(l,null,E,m,N,null),v.uniforms.shadow_pass.value=A.mapPass.texture,v.uniforms.resolution.value.set(A.map.width,A.map.height),v.uniforms.radius.value=A.radius,e.setRenderTarget(A.map),e.clear(),e.renderBufferDirect(l,null,E,v,N,null)}function P(A,l,E,X){let y=null;const F=E.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(F!==void 0)y=F;else if(y=E.isPointLight===!0?u:s,e.localClippingEnabled&&l.clipShadows===!0&&Array.isArray(l.clippingPlanes)&&l.clippingPlanes.length!==0||l.displacementMap&&l.displacementScale!==0||l.alphaMap&&l.alphaTest>0||l.map&&l.alphaTest>0||l.alphaToCoverage===!0){const K=y.uuid,Z=l.uuid;let w=p[K];w===void 0&&(w={},p[K]=w);let j=w[Z];j===void 0&&(j=y.clone(),w[Z]=j,l.addEventListener("dispose",L)),y=j}if(y.visible=l.visible,y.wireframe=l.wireframe,X===gn?y.side=l.shadowSide!==null?l.shadowSide:l.side:y.side=l.shadowSide!==null?l.shadowSide:g[l.side],y.alphaMap=l.alphaMap,y.alphaTest=l.alphaToCoverage===!0?.5:l.alphaTest,y.map=l.map,y.clipShadows=l.clipShadows,y.clippingPlanes=l.clippingPlanes,y.clipIntersection=l.clipIntersection,y.displacementMap=l.displacementMap,y.displacementScale=l.displacementScale,y.displacementBias=l.displacementBias,y.wireframeLinewidth=l.wireframeLinewidth,y.linewidth=l.linewidth,E.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const K=e.properties.get(y);K.light=E}return y}function R(A,l,E,X,y,F){if(A.visible===!1)return;if(A.layers.test(y)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&F===gn)&&(!A.frustumCulled||A.intersectsFrustum(i))){A.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,A.matrixWorld);const w=n.update(A),j=A.material;if(Array.isArray(j)){const Y=w.groups;for(let V=0,fe=Y.length;V<fe;V++){const q=Y[V],J=j[q.materialIndex];if(J&&J.visible){const ie=P(A,J,X,F);A.onBeforeShadow(e,A,l,E,w,ie,q),e.renderBufferDirect(E,null,w,ie,A,q),A.onAfterShadow(e,A,l,E,w,ie,q)}}}else if(j.visible){const Y=P(A,j,X,F);A.onBeforeShadow(e,A,l,E,w,Y,null),e.renderBufferDirect(E,null,w,Y,A,null),A.onAfterShadow(e,A,l,E,w,Y,null)}}const Z=A.children;for(let w=0,j=Z.length;w<j;w++)R(Z[w],l,E,X,y,F)}function L(A){A.target.removeEventListener("dispose",L);for(const E in p){const X=p[E],y=A.target.uuid;y in X&&(X[y].dispose(),delete X[y])}}}function ud(e,n){function t(){let x=!1;const k=new Et;let B=null;const ae=new Et(0,0,0,0);return{setMask:function(ee){B!==ee&&!x&&(e.colorMask(ee,ee,ee,ee),B=ee)},setLocked:function(ee){x=ee},setClear:function(ee,ne,Me,we,Q){Q===!0&&(ee*=we,ne*=we,Me*=we),k.set(ee,ne,Me,we),ae.equals(k)===!1&&(e.clearColor(ee,ne,Me,we),ae.copy(k))},reset:function(){x=!1,B=null,ae.set(-1,0,0,0)}}}function i(){let x=!1,k=!1,B=null,ae=null,ee=null;return{setReversed:function(ne){if(k!==ne){const Me=n.get("EXT_clip_control");ne?Me.clipControlEXT(Me.LOWER_LEFT_EXT,Me.ZERO_TO_ONE_EXT):Me.clipControlEXT(Me.LOWER_LEFT_EXT,Me.NEGATIVE_ONE_TO_ONE_EXT),k=ne;const we=ee;ee=null,this.setClear(we)}},getReversed:function(){return k},setTest:function(ne){ne?me(e.DEPTH_TEST):Ie(e.DEPTH_TEST)},setMask:function(ne){B!==ne&&!x&&(e.depthMask(ne),B=ne)},setFunc:function(ne){if(k&&(ne=ts[ne]),ae!==ne){switch(ne){case Io:e.depthFunc(e.NEVER);break;case Do:e.depthFunc(e.ALWAYS);break;case No:e.depthFunc(e.LESS);break;case Pi:e.depthFunc(e.LEQUAL);break;case wo:e.depthFunc(e.EQUAL);break;case Po:e.depthFunc(e.GEQUAL);break;case Lo:e.depthFunc(e.GREATER);break;case Co:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}ae=ne}},setLocked:function(ne){x=ne},setClear:function(ne){ee!==ne&&(ee=ne,k&&(ne=1-ne),e.clearDepth(ne))},reset:function(){x=!1,B=null,ae=null,ee=null,k=!1}}}function r(){let x=!1,k=null,B=null,ae=null,ee=null,ne=null,Me=null,we=null,Q=null;return{setTest:function(xe){x||(xe?me(e.STENCIL_TEST):Ie(e.STENCIL_TEST))},setMask:function(xe){k!==xe&&!x&&(e.stencilMask(xe),k=xe)},setFunc:function(xe,Pe,ue){(B!==xe||ae!==Pe||ee!==ue)&&(e.stencilFunc(xe,Pe,ue),B=xe,ae=Pe,ee=ue)},setOp:function(xe,Pe,ue){(ne!==xe||Me!==Pe||we!==ue)&&(e.stencilOp(xe,Pe,ue),ne=xe,Me=Pe,we=ue)},setLocked:function(xe){x=xe},setClear:function(xe){Q!==xe&&(e.clearStencil(xe),Q=xe)},reset:function(){x=!1,k=null,B=null,ae=null,ee=null,ne=null,Me=null,we=null,Q=null}}}const a=new t,o=new i,s=new r;let u={};const p=new WeakMap;let _={},g={},m={},v=new WeakMap,M=[],N=null,h=!1,d=null,T=null,P=null,R=null,L=null,A=null,l=null,E=new ke(0,0,0),X=0,y=!1,F=null,K=null,Z=null,w=null,j=null;const Y=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let V=!1,fe=0;const q=e.getParameter(e.VERSION);q.indexOf("WebGL")!==-1?(fe=parseFloat(/^WebGL (\d)/.exec(q)[1]),V=fe>=1):q.indexOf("OpenGL ES")!==-1&&(fe=parseFloat(/^OpenGL ES (\d)/.exec(q)[1]),V=fe>=2);let J=null,ie={};const Re=e.getParameter(e.SCISSOR_BOX),Ue=e.getParameter(e.VIEWPORT),W=new Et().fromArray(Re),he=new Et().fromArray(Ue);function Se(x,k,B,ae){const ee=new Uint8Array(4),ne=e.createTexture();e.bindTexture(x,ne),e.texParameteri(x,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(x,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let Me=0;Me<B;Me++)x===e.TEXTURE_3D||x===e.TEXTURE_2D_ARRAY?e.texImage3D(k,0,e.RGBA,1,1,ae,0,e.RGBA,e.UNSIGNED_BYTE,ee):e.texImage2D(k+Me,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,ee);return ne}const Ae={};Ae[e.TEXTURE_2D]=Se(e.TEXTURE_2D,e.TEXTURE_2D,1),Ae[e.TEXTURE_CUBE_MAP]=Se(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ae[e.TEXTURE_2D_ARRAY]=Se(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),Ae[e.TEXTURE_3D]=Se(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),me(e.DEPTH_TEST),o.setFunc(Pi),vt(!1),et(Ni),me(e.CULL_FACE),ut(rn);function me(x){_[x]!==!0&&(e.enable(x),_[x]=!0)}function Ie(x){_[x]!==!1&&(e.disable(x),_[x]=!1)}function gt(x,k){return m[x]!==k?(e.bindFramebuffer(x,k),m[x]=k,x===e.DRAW_FRAMEBUFFER&&(m[e.FRAMEBUFFER]=k),x===e.FRAMEBUFFER&&(m[e.DRAW_FRAMEBUFFER]=k),!0):!1}function be(x,k){let B=M,ae=!1;if(x){B=v.get(k),B===void 0&&(B=[],v.set(k,B));const ee=x.textures;if(B.length!==ee.length||B[0]!==e.COLOR_ATTACHMENT0){for(let ne=0,Me=ee.length;ne<Me;ne++)B[ne]=e.COLOR_ATTACHMENT0+ne;B.length=ee.length,ae=!0}}else B[0]!==e.BACK&&(B[0]=e.BACK,ae=!0);ae&&e.drawBuffers(B)}function Ze(x){return N!==x?(e.useProgram(x),N=x,!0):!1}const Xe={[pn]:e.FUNC_ADD,[Za]:e.FUNC_SUBTRACT,[Ya]:e.FUNC_REVERSE_SUBTRACT};Xe[ns]=e.MIN,Xe[is]=e.MAX;const ye={[fo]:e.ZERO,[co]:e.ONE,[lo]:e.SRC_COLOR,[so]:e.SRC_ALPHA,[oo]:e.SRC_ALPHA_SATURATE,[ao]:e.DST_COLOR,[ro]:e.DST_ALPHA,[io]:e.ONE_MINUS_SRC_COLOR,[no]:e.ONE_MINUS_SRC_ALPHA,[to]:e.ONE_MINUS_DST_COLOR,[eo]:e.ONE_MINUS_DST_ALPHA,[Ja]:e.CONSTANT_COLOR,[Qa]:e.ONE_MINUS_CONSTANT_COLOR,[ja]:e.CONSTANT_ALPHA,[$a]:e.ONE_MINUS_CONSTANT_ALPHA};function ut(x,k,B,ae,ee,ne,Me,we,Q,xe){if(x===rn){h===!0&&(Ie(e.BLEND),h=!1);return}if(h===!1&&(me(e.BLEND),h=!0),x!==Oo){if(x!==d||xe!==y){if((T!==pn||L!==pn)&&(e.blendEquation(e.FUNC_ADD),T=pn,L=pn),xe)switch(x){case Un:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Ui:e.blendFunc(e.ONE,e.ONE);break;case Ii:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case Di:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:Je("WebGLState: Invalid blending: ",x);break}else switch(x){case Un:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Ui:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case Ii:Je("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Di:Je("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Je("WebGLState: Invalid blending: ",x);break}P=null,R=null,A=null,l=null,E.set(0,0,0),X=0,d=x,y=xe}return}ee=ee||k,ne=ne||B,Me=Me||ae,(k!==T||ee!==L)&&(e.blendEquationSeparate(Xe[k],Xe[ee]),T=k,L=ee),(B!==P||ae!==R||ne!==A||Me!==l)&&(e.blendFuncSeparate(ye[B],ye[ae],ye[ne],ye[Me]),P=B,R=ae,A=ne,l=Me),(we.equals(E)===!1||Q!==X)&&(e.blendColor(we.r,we.g,we.b,Q),E.copy(we),X=Q),d=x,y=!1}function rt(x,k){x.side===Ot?Ie(e.CULL_FACE):me(e.CULL_FACE);let B=x.side===xt;k&&(B=!B),vt(B),x.blending===Un&&x.transparent===!1?ut(rn):ut(x.blending,x.blendEquation,x.blendSrc,x.blendDst,x.blendEquationAlpha,x.blendSrcAlpha,x.blendDstAlpha,x.blendColor,x.blendAlpha,x.premultipliedAlpha),o.setFunc(x.depthFunc),o.setTest(x.depthTest),o.setMask(x.depthWrite),a.setMask(x.colorWrite);const ae=x.stencilWrite;s.setTest(ae),ae&&(s.setMask(x.stencilWriteMask),s.setFunc(x.stencilFunc,x.stencilRef,x.stencilFuncMask),s.setOp(x.stencilFail,x.stencilZFail,x.stencilZPass)),lt(x.polygonOffset,x.polygonOffsetFactor,x.polygonOffsetUnits),x.alphaToCoverage===!0?me(e.SAMPLE_ALPHA_TO_COVERAGE):Ie(e.SAMPLE_ALPHA_TO_COVERAGE)}function vt(x){F!==x&&(x?e.frontFace(e.CW):e.frontFace(e.CCW),F=x)}function et(x){x!==Uo?(me(e.CULL_FACE),x!==K&&(x===Ni?e.cullFace(e.BACK):x===yo?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))):Ie(e.CULL_FACE),K=x}function Nt(x){x!==Z&&(V&&e.lineWidth(x),Z=x)}function lt(x,k,B){x?(me(e.POLYGON_OFFSET_FILL),(w!==k||j!==B)&&(w=k,j=B,o.getReversed()&&(k=-k,B=-B),e.polygonOffset(k,B))):Ie(e.POLYGON_OFFSET_FILL)}function Tt(x){x?me(e.SCISSOR_TEST):Ie(e.SCISSOR_TEST)}function Rt(x){x===void 0&&(x=e.TEXTURE0+Y-1),J!==x&&(e.activeTexture(x),J=x)}function At(x,k,B){B===void 0&&(J===null?B=e.TEXTURE0+Y-1:B=J);let ae=ie[B];ae===void 0&&(ae={type:void 0,texture:void 0},ie[B]=ae),(ae.type!==x||ae.texture!==k)&&(J!==B&&(e.activeTexture(B),J=B),e.bindTexture(x,k||Ae[x]),ae.type=x,ae.texture=k)}function C(){const x=ie[J];x!==void 0&&x.type!==void 0&&(e.bindTexture(x.type,null),x.type=void 0,x.texture=void 0)}function bt(){try{e.compressedTexImage2D(...arguments)}catch(x){Je("WebGLState:",x)}}function je(){try{e.compressedTexImage3D(...arguments)}catch(x){Je("WebGLState:",x)}}function Qe(){try{e.texSubImage2D(...arguments)}catch(x){Je("WebGLState:",x)}}function ce(){try{e.texSubImage3D(...arguments)}catch(x){Je("WebGLState:",x)}}function at(){try{e.compressedTexSubImage2D(...arguments)}catch(x){Je("WebGLState:",x)}}function Te(){try{e.compressedTexSubImage3D(...arguments)}catch(x){Je("WebGLState:",x)}}function Ce(){try{e.texStorage2D(...arguments)}catch(x){Je("WebGLState:",x)}}function S(){try{e.texStorage3D(...arguments)}catch(x){Je("WebGLState:",x)}}function c(){try{e.texImage2D(...arguments)}catch(x){Je("WebGLState:",x)}}function I(){try{e.texImage3D(...arguments)}catch(x){Je("WebGLState:",x)}}function $(x){return g[x]!==void 0?g[x]:e.getParameter(x)}function z(x,k){g[x]!==k&&(e.pixelStorei(x,k),g[x]=k)}function te(x){W.equals(x)===!1&&(e.scissor(x.x,x.y,x.z,x.w),W.copy(x))}function se(x){he.equals(x)===!1&&(e.viewport(x.x,x.y,x.z,x.w),he.copy(x))}function G(x,k){let B=p.get(k);B===void 0&&(B=new WeakMap,p.set(k,B));let ae=B.get(x);ae===void 0&&(ae=e.getUniformBlockIndex(k,x.name),e.uniformBlockBinding(k,ae,ae),B.set(x,ae))}function H(x,k,B){const ee=p.get(k).get(x);u[ee]!==B&&(e.bindBufferBase(e.UNIFORM_BUFFER,ee,B),u[ee]=B)}function re(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),_={},g={},J=null,ie={},m={},u={},v=new WeakMap,M=[],N=null,h=!1,d=null,T=null,P=null,R=null,L=null,A=null,l=null,E=new ke(0,0,0),X=0,y=!1,F=null,K=null,Z=null,w=null,j=null,W.set(0,0,e.canvas.width,e.canvas.height),he.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:me,disable:Ie,bindFramebuffer:gt,drawBuffers:be,useProgram:Ze,setBlending:ut,setMaterial:rt,setFlipSided:vt,setCullFace:et,setLineWidth:Nt,setPolygonOffset:lt,setScissorTest:Tt,activeTexture:Rt,bindTexture:At,unbindTexture:C,compressedTexImage2D:bt,compressedTexImage3D:je,texImage2D:c,texImage3D:I,pixelStorei:z,getParameter:$,updateUBOMapping:G,uniformBlockBinding:H,texStorage2D:Ce,texStorage3D:S,texSubImage2D:Qe,texSubImage3D:ce,compressedTexSubImage2D:at,compressedTexSubImage3D:Te,scissor:te,viewport:se,reset:re}}function dd(e,n,t,i,r,a,o){const s=n.has("WEBGL_multisampled_render_to_texture")?n.get("WEBGL_multisampled_render_to_texture"):null,u=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),p=new mt,_=new WeakMap,g=new Set;let m;const v=new WeakMap,M=new Set,N=new FinalizationRegistry(S=>M.delete(S));let h=!1;try{h=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function d(S,c){return h?new OffscreenCanvas(S,c):$o("canvas")}function T(S,c,I){let $=1;const z=Ce(S);if((z.width>I||z.height>I)&&($=I/Math.max(z.width,z.height)),$<1)if(typeof HTMLImageElement<"u"&&S instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&S instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&S instanceof ImageBitmap||typeof VideoFrame<"u"&&S instanceof VideoFrame){const te=Math.floor($*z.width),se=Math.floor($*z.height);m===void 0&&(m=d(te,se));const G=c?d(te,se):m;return G.width=te,G.height=se,G.getContext("2d").drawImage(S,0,0,te,se),ze("WebGLRenderer: Texture has been resized from ("+z.width+"x"+z.height+") to ("+te+"x"+se+")."),G}else return"data"in S&&ze("WebGLRenderer: Image in DataTexture is too big ("+z.width+"x"+z.height+")."),S;return S}function P(S){return S.generateMipmaps}function R(S){e.generateMipmap(S)}function L(S){return S.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:S.isWebGL3DRenderTarget?e.TEXTURE_3D:S.isWebGLArrayRenderTarget||S.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function A(S,c,I,$,z,te=!1){if(S!==null){if(e[S]!==void 0)return e[S];ze("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+S+"'")}let se;$&&(se=n.get("EXT_texture_norm16"),se||ze("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let G=c;if(c===e.RED&&(I===e.FLOAT&&(G=e.R32F),I===e.HALF_FLOAT&&(G=e.R16F),I===e.UNSIGNED_BYTE&&(G=e.R8),I===e.UNSIGNED_SHORT&&se&&(G=se.R16_EXT),I===e.SHORT&&se&&(G=se.R16_SNORM_EXT)),c===e.RED_INTEGER&&(I===e.UNSIGNED_BYTE&&(G=e.R8UI),I===e.UNSIGNED_SHORT&&(G=e.R16UI),I===e.UNSIGNED_INT&&(G=e.R32UI),I===e.BYTE&&(G=e.R8I),I===e.SHORT&&(G=e.R16I),I===e.INT&&(G=e.R32I)),c===e.RG&&(I===e.FLOAT&&(G=e.RG32F),I===e.HALF_FLOAT&&(G=e.RG16F),I===e.UNSIGNED_BYTE&&(G=e.RG8),I===e.UNSIGNED_SHORT&&se&&(G=se.RG16_EXT),I===e.SHORT&&se&&(G=se.RG16_SNORM_EXT)),c===e.RG_INTEGER&&(I===e.UNSIGNED_BYTE&&(G=e.RG8UI),I===e.UNSIGNED_SHORT&&(G=e.RG16UI),I===e.UNSIGNED_INT&&(G=e.RG32UI),I===e.BYTE&&(G=e.RG8I),I===e.SHORT&&(G=e.RG16I),I===e.INT&&(G=e.RG32I)),c===e.RGB_INTEGER&&(I===e.UNSIGNED_BYTE&&(G=e.RGB8UI),I===e.UNSIGNED_SHORT&&(G=e.RGB16UI),I===e.UNSIGNED_INT&&(G=e.RGB32UI),I===e.BYTE&&(G=e.RGB8I),I===e.SHORT&&(G=e.RGB16I),I===e.INT&&(G=e.RGB32I)),c===e.RGBA_INTEGER&&(I===e.UNSIGNED_BYTE&&(G=e.RGBA8UI),I===e.UNSIGNED_SHORT&&(G=e.RGBA16UI),I===e.UNSIGNED_INT&&(G=e.RGBA32UI),I===e.BYTE&&(G=e.RGBA8I),I===e.SHORT&&(G=e.RGBA16I),I===e.INT&&(G=e.RGBA32I)),c===e.RGB&&(I===e.UNSIGNED_SHORT&&se&&(G=se.RGB16_EXT),I===e.SHORT&&se&&(G=se.RGB16_SNORM_EXT),I===e.UNSIGNED_INT_5_9_9_9_REV&&(G=e.RGB9_E5),I===e.UNSIGNED_INT_10F_11F_11F_REV&&(G=e.R11F_G11F_B10F)),c===e.RGBA){const H=te?ua:$e.getTransfer(z);I===e.FLOAT&&(G=e.RGBA32F),I===e.HALF_FLOAT&&(G=e.RGBA16F),I===e.UNSIGNED_BYTE&&(G=H===Ye?e.SRGB8_ALPHA8:e.RGBA8),I===e.UNSIGNED_SHORT&&se&&(G=se.RGBA16_EXT),I===e.SHORT&&se&&(G=se.RGBA16_SNORM_EXT),I===e.UNSIGNED_SHORT_4_4_4_4&&(G=e.RGBA4),I===e.UNSIGNED_SHORT_5_5_5_1&&(G=e.RGB5_A1)}return(G===e.R16F||G===e.R32F||G===e.RG16F||G===e.RG32F||G===e.RGBA16F||G===e.RGBA32F)&&n.get("EXT_color_buffer_float"),G}function l(S,c){let I;return S?c===null||c===tn||c===fn?I=e.DEPTH24_STENCIL8:c===qt?I=e.DEPTH32F_STENCIL8:c===Bn&&(I=e.DEPTH24_STENCIL8,ze("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):c===null||c===tn||c===fn?I=e.DEPTH_COMPONENT24:c===qt?I=e.DEPTH_COMPONENT32F:c===Bn&&(I=e.DEPTH_COMPONENT16),I}function E(S,c){return P(S)===!0||S.isFramebufferTexture&&S.minFilter!==Vt&&S.minFilter!==Mt?Math.log2(Math.max(c.width,c.height))+1:S.mipmaps.length>0?S.mipmaps.length:S.isCompressedTexture&&Array.isArray(S.image)?c.mipmaps.length:1}function X(S){const c=new WeakRef(S);i.get(S).__ref=c,M.add(c),N.register(S,c,c)}function y(S){const c=i.get(S).__ref;c!==void 0&&(M.delete(c),N.unregister(c))}function F(S){Z(S.target)}function K(S){w(S.target)}function Z(S){S.removeEventListener("dispose",F),y(S),Y(S),S.isVideoTexture&&_.delete(S),S.isHTMLTexture&&g.delete(S)}function w(S){S.removeEventListener("dispose",K),y(S),fe(S)}function j(){for(const S of M){const c=S.deref();c!==void 0&&(c.isRenderTarget===!0?w(c):Z(c))}M.clear(),g.clear()}function Y(S){const c=i.get(S);if(c.__webglInit===void 0)return;const I=S.source,$=v.get(I);if($){const z=$[c.__cacheKey];z.usedTimes--,z.usedTimes===0&&V(S),Object.keys($).length===0&&v.delete(I)}i.remove(S)}function V(S){const c=i.get(S);e.deleteTexture(c.__webglTexture);const I=S.source,$=v.get(I);delete $[c.__cacheKey],o.memory.textures--}function fe(S){const c=i.get(S);c.__depthDisposeCallback&&c.__depthDisposeCallback();const I=S.depthTexture;if(I&&I.renderTarget===S&&Z(I),S.isWebGLCubeRenderTarget)for(let z=0;z<6;z++){if(Array.isArray(c.__webglFramebuffer[z]))for(let te=0;te<c.__webglFramebuffer[z].length;te++)e.deleteFramebuffer(c.__webglFramebuffer[z][te]);else e.deleteFramebuffer(c.__webglFramebuffer[z]);c.__webglDepthbuffer&&e.deleteRenderbuffer(c.__webglDepthbuffer[z])}else{if(Array.isArray(c.__webglFramebuffer))for(let z=0;z<c.__webglFramebuffer.length;z++)e.deleteFramebuffer(c.__webglFramebuffer[z]);else e.deleteFramebuffer(c.__webglFramebuffer);if(c.__webglDepthbuffer&&e.deleteRenderbuffer(c.__webglDepthbuffer),c.__webglMultisampledFramebuffer&&e.deleteFramebuffer(c.__webglMultisampledFramebuffer),c.__webglColorRenderbuffer)for(let z=0;z<c.__webglColorRenderbuffer.length;z++)c.__webglColorRenderbuffer[z]&&e.deleteRenderbuffer(c.__webglColorRenderbuffer[z]);c.__webglDepthRenderbuffer&&e.deleteRenderbuffer(c.__webglDepthRenderbuffer)}const $=S.textures;for(let z=0,te=$.length;z<te;z++){const se=i.get($[z]);se.__webglTexture&&(e.deleteTexture(se.__webglTexture),o.memory.textures--),i.remove($[z])}i.remove(S)}let q=0;function J(){q=0}function ie(){return q}function Re(S){q=S}function Ue(){const S=q;return S>=r.maxTextures&&ze("WebGLTextures: Trying to use "+(S+1)+" texture units while this GPU supports only "+r.maxTextures),q+=1,S}function W(S){const c=[];return c.push(S.wrapS),c.push(S.wrapT),c.push(S.wrapR||0),c.push(S.magFilter),c.push(S.minFilter),c.push(S.anisotropy),c.push(S.internalFormat),c.push(S.format),c.push(S.type),c.push(S.generateMipmaps),c.push(S.mipmapsAutoUpdate),c.push(S.premultiplyAlpha),c.push(S.flipY),c.push(S.unpackAlignment),c.push(S.colorSpace),c.join()}function he(S,c){const I=i.get(S);if(S.isVideoTexture&&at(S),S.isRenderTargetTexture===!1&&S.isExternalTexture!==!0&&S.version>0&&I.__version!==S.version){const $=S.image;if($===null)ze("WebGLRenderer: Texture marked for update but no image data found.");else if($.complete===!1)ze("WebGLRenderer: Texture marked for update but image is incomplete");else{rt(I,S,c);return}}else S.isExternalTexture&&(I.__webglTexture=S.sourceTexture?S.sourceTexture:null);t.bindTexture(e.TEXTURE_2D,I.__webglTexture,e.TEXTURE0+c)}function Se(S,c){const I=i.get(S);if(S.isRenderTargetTexture===!1&&S.version>0&&I.__version!==S.version){rt(I,S,c);return}else S.isExternalTexture&&(I.__webglTexture=S.sourceTexture?S.sourceTexture:null);t.bindTexture(e.TEXTURE_2D_ARRAY,I.__webglTexture,e.TEXTURE0+c)}function Ae(S,c){const I=i.get(S);if(S.isRenderTargetTexture===!1&&S.version>0&&I.__version!==S.version){rt(I,S,c);return}t.bindTexture(e.TEXTURE_3D,I.__webglTexture,e.TEXTURE0+c)}function me(S,c){const I=i.get(S);if(S.version>0&&I.__version!==S.version){vt(I,S,c);return}t.bindTexture(e.TEXTURE_CUBE_MAP,I.__webglTexture,e.TEXTURE0+c)}const Ie={[Fn]:e.REPEAT,[On]:e.CLAMP_TO_EDGE,[qr]:e.MIRRORED_REPEAT},gt={[Vt]:e.NEAREST,[Yr]:e.NEAREST_MIPMAP_NEAREST,[_n]:e.NEAREST_MIPMAP_LINEAR,[Mt]:e.LINEAR,[Nn]:e.LINEAR_MIPMAP_NEAREST,[Ht]:e.LINEAR_MIPMAP_LINEAR},be={[_o]:e.NEVER,[jr]:e.ALWAYS,[mo]:e.LESS,[$r]:e.LEQUAL,[ho]:e.EQUAL,[Zr]:e.GEQUAL,[po]:e.GREATER,[uo]:e.NOTEQUAL};function Ze(S,c){if(c.type===qt&&n.has("OES_texture_float_linear")===!1&&(c.magFilter===Mt||c.magFilter===Nn||c.magFilter===_n||c.magFilter===Ht||c.minFilter===Mt||c.minFilter===Nn||c.minFilter===_n||c.minFilter===Ht)&&ze("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),e.texParameteri(S,e.TEXTURE_WRAP_S,Ie[c.wrapS]),e.texParameteri(S,e.TEXTURE_WRAP_T,Ie[c.wrapT]),(S===e.TEXTURE_3D||S===e.TEXTURE_2D_ARRAY)&&e.texParameteri(S,e.TEXTURE_WRAP_R,Ie[c.wrapR]),e.texParameteri(S,e.TEXTURE_MAG_FILTER,gt[c.magFilter]),e.texParameteri(S,e.TEXTURE_MIN_FILTER,gt[c.minFilter]),c.compareFunction&&(e.texParameteri(S,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(S,e.TEXTURE_COMPARE_FUNC,be[c.compareFunction])),n.has("EXT_texture_filter_anisotropic")===!0){if(c.magFilter===Vt||c.minFilter!==_n&&c.minFilter!==Ht||c.type===qt&&n.has("OES_texture_float_linear")===!1)return;if(c.anisotropy>1||i.get(c).__currentAnisotropy){const I=n.get("EXT_texture_filter_anisotropic");e.texParameterf(S,I.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(c.anisotropy,r.getMaxAnisotropy())),i.get(c).__currentAnisotropy=c.anisotropy}}}function Xe(S,c){let I=!1;S.__webglInit===void 0&&(S.__webglInit=!0,c.addEventListener("dispose",F),X(c));const $=c.source;let z=v.get($);z===void 0&&(z={},v.set($,z));const te=W(c);if(te!==S.__cacheKey){z[te]===void 0&&(z[te]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,I=!0),z[te].usedTimes++;const se=z[S.__cacheKey];se!==void 0&&(z[S.__cacheKey].usedTimes--,se.usedTimes===0&&V(c)),S.__cacheKey=te,S.__webglTexture=z[te].texture}return I}function ye(S,c,I){return Math.floor(Math.floor(S/I)/c)}function ut(S,c,I,$){const te=S.updateRanges;if(te.length===0)t.texSubImage2D(e.TEXTURE_2D,0,0,0,c.width,c.height,I,$,c.data);else{te.sort((x,k)=>x.start-k.start);let se=0;for(let x=1;x<te.length;x++){const k=te[se],B=te[x],ae=k.start+k.count,ee=ye(B.start,c.width,4),ne=ye(k.start,c.width,4);B.start<=ae+1&&ee===ne&&ye(B.start+B.count-1,c.width,4)===ee?k.count=Math.max(k.count,B.start+B.count-k.start):(++se,te[se]=B)}te.length=se+1;const G=t.getParameter(e.UNPACK_ROW_LENGTH),H=t.getParameter(e.UNPACK_SKIP_PIXELS),re=t.getParameter(e.UNPACK_SKIP_ROWS);t.pixelStorei(e.UNPACK_ROW_LENGTH,c.width);for(let x=0,k=te.length;x<k;x++){const B=te[x],ae=Math.floor(B.start/4),ee=Math.ceil(B.count/4),ne=ae%c.width,Me=Math.floor(ae/c.width),we=ee,Q=1;t.pixelStorei(e.UNPACK_SKIP_PIXELS,ne),t.pixelStorei(e.UNPACK_SKIP_ROWS,Me),t.texSubImage2D(e.TEXTURE_2D,0,ne,Me,we,Q,I,$,c.data)}S.clearUpdateRanges(),t.pixelStorei(e.UNPACK_ROW_LENGTH,G),t.pixelStorei(e.UNPACK_SKIP_PIXELS,H),t.pixelStorei(e.UNPACK_SKIP_ROWS,re)}}function rt(S,c,I){let $=e.TEXTURE_2D;(c.isDataArrayTexture||c.isCompressedArrayTexture)&&($=e.TEXTURE_2D_ARRAY),c.isData3DTexture&&($=e.TEXTURE_3D);const z=Xe(S,c),te=c.source;t.bindTexture($,S.__webglTexture,e.TEXTURE0+I);const se=i.get(te);if(te.version!==se.__version||z===!0){if(t.activeTexture(e.TEXTURE0+I),(typeof ImageBitmap<"u"&&c.image instanceof ImageBitmap)===!1){const Q=$e.getPrimaries($e.workingColorSpace),xe=c.colorSpace===nn?null:$e.getPrimaries(c.colorSpace),Pe=c.colorSpace===nn||Q===xe?e.NONE:e.BROWSER_DEFAULT_WEBGL;t.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,c.flipY),t.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,c.premultiplyAlpha),t.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pe)}t.pixelStorei(e.UNPACK_ALIGNMENT,c.unpackAlignment);let H=T(c.image,!1,r.maxTextureSize);H=Te(c,H);const re=a.convert(c.format,c.colorSpace),x=a.convert(c.type);let k=A(c.internalFormat,re,x,c.normalized,c.colorSpace,c.isVideoTexture);Ze($,c);let B;const ae=c.mipmaps,ee=c.isVideoTexture!==!0,ne=se.__version===void 0||z===!0,Me=te.dataReady,we=E(c,H);if(c.isDepthTexture)k=l(c.format===en,c.type),ne&&(ee?t.texStorage2D(e.TEXTURE_2D,1,k,H.width,H.height):t.texImage2D(e.TEXTURE_2D,0,k,H.width,H.height,0,re,x,null));else if(c.isDataTexture)if(ae.length>0){ee&&ne&&t.texStorage2D(e.TEXTURE_2D,we,k,ae[0].width,ae[0].height);for(let Q=0,xe=ae.length;Q<xe;Q++)B=ae[Q],ee?Me&&t.texSubImage2D(e.TEXTURE_2D,Q,0,0,B.width,B.height,re,x,B.data):t.texImage2D(e.TEXTURE_2D,Q,k,B.width,B.height,0,re,x,B.data);c.generateMipmaps=!1}else ee?(ne&&t.texStorage2D(e.TEXTURE_2D,we,k,H.width,H.height),Me&&ut(c,H,re,x)):t.texImage2D(e.TEXTURE_2D,0,k,H.width,H.height,0,re,x,H.data);else if(c.isCompressedTexture)if(c.isCompressedArrayTexture){ee&&ne&&t.texStorage3D(e.TEXTURE_2D_ARRAY,we,k,ae[0].width,ae[0].height,H.depth);for(let Q=0,xe=ae.length;Q<xe;Q++)if(B=ae[Q],c.format!==Yt)if(re!==null)if(ee){if(Me)if(c.layerUpdates.size>0){const Pe=dr(B.width,B.height,c.format,c.type);for(const ue of c.layerUpdates){const We=B.data.subarray(ue*Pe/B.data.BYTES_PER_ELEMENT,(ue+1)*Pe/B.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,Q,0,0,ue,B.width,B.height,1,re,We)}}else t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,Q,0,0,0,B.width,B.height,H.depth,re,B.data)}else t.compressedTexImage3D(e.TEXTURE_2D_ARRAY,Q,k,B.width,B.height,H.depth,0,B.data,0,0);else ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ee?Me&&t.texSubImage3D(e.TEXTURE_2D_ARRAY,Q,0,0,0,B.width,B.height,H.depth,re,x,B.data):t.texImage3D(e.TEXTURE_2D_ARRAY,Q,k,B.width,B.height,H.depth,0,re,x,B.data);c.layerUpdates.size>0&&c.clearLayerUpdates()}else{ee&&ne&&t.texStorage2D(e.TEXTURE_2D,we,k,ae[0].width,ae[0].height);for(let Q=0,xe=ae.length;Q<xe;Q++)B=ae[Q],c.format!==Yt?re!==null?ee?Me&&t.compressedTexSubImage2D(e.TEXTURE_2D,Q,0,0,B.width,B.height,re,B.data):t.compressedTexImage2D(e.TEXTURE_2D,Q,k,B.width,B.height,0,B.data):ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ee?Me&&t.texSubImage2D(e.TEXTURE_2D,Q,0,0,B.width,B.height,re,x,B.data):t.texImage2D(e.TEXTURE_2D,Q,k,B.width,B.height,0,re,x,B.data)}else if(c.isDataArrayTexture)if(ee){if(ne&&t.texStorage3D(e.TEXTURE_2D_ARRAY,we,k,H.width,H.height,H.depth),Me)if(c.layerUpdates.size>0){const Q=dr(H.width,H.height,c.format,c.type);for(const xe of c.layerUpdates){const Pe=H.data.subarray(xe*Q/H.data.BYTES_PER_ELEMENT,(xe+1)*Q/H.data.BYTES_PER_ELEMENT);t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,xe,H.width,H.height,1,re,x,Pe)}c.clearLayerUpdates()}else t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,H.width,H.height,H.depth,re,x,H.data)}else t.texImage3D(e.TEXTURE_2D_ARRAY,0,k,H.width,H.height,H.depth,0,re,x,H.data);else if(c.isData3DTexture)ee?(ne&&t.texStorage3D(e.TEXTURE_3D,we,k,H.width,H.height,H.depth),Me&&t.texSubImage3D(e.TEXTURE_3D,0,0,0,0,H.width,H.height,H.depth,re,x,H.data)):t.texImage3D(e.TEXTURE_3D,0,k,H.width,H.height,H.depth,0,re,x,H.data);else if(c.isFramebufferTexture){if(ne)if(ee)t.texStorage2D(e.TEXTURE_2D,we,k,H.width,H.height);else{let Q=H.width,xe=H.height;for(let Pe=0;Pe<we;Pe++)t.texImage2D(e.TEXTURE_2D,Pe,k,Q,xe,0,re,x,null),Q>>=1,xe>>=1}}else if(c.isHTMLTexture){if("texElementImage2D"in e){const Q=e.canvas;if(Q.hasAttribute("layoutsubtree")||Q.setAttribute("layoutsubtree","true"),H.parentNode!==Q){Q.appendChild(H),g.add(c),Q.onpaint=xe=>{const Pe=xe.changedElements;for(const ue of g)Pe.includes(ue.image)&&(ue.needsUpdate=!0)},Q.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,H);else{const Pe=e.RGBA,ue=e.RGBA,We=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,Pe,ue,We,H)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(ae.length>0){if(ee&&ne){const Q=Ce(ae[0]);t.texStorage2D(e.TEXTURE_2D,we,k,Q.width,Q.height)}for(let Q=0,xe=ae.length;Q<xe;Q++)B=ae[Q],ee?Me&&t.texSubImage2D(e.TEXTURE_2D,Q,0,0,re,x,B):t.texImage2D(e.TEXTURE_2D,Q,k,re,x,B);c.generateMipmaps=!1}else if(ee){if(ne){const Q=Ce(H);t.texStorage2D(e.TEXTURE_2D,we,k,Q.width,Q.height)}Me&&t.texSubImage2D(e.TEXTURE_2D,0,0,0,re,x,H)}else t.texImage2D(e.TEXTURE_2D,0,k,re,x,H);P(c)&&c.mipmapsAutoUpdate===!0&&R($),se.__version=te.version,c.onUpdate&&c.onUpdate(c)}S.__version=c.version}function vt(S,c,I){if(c.image.length!==6)return;const $=Xe(S,c),z=c.source;t.bindTexture(e.TEXTURE_CUBE_MAP,S.__webglTexture,e.TEXTURE0+I);const te=i.get(z);if(z.version!==te.__version||$===!0){t.activeTexture(e.TEXTURE0+I);const se=$e.getPrimaries($e.workingColorSpace),G=c.colorSpace===nn?null:$e.getPrimaries(c.colorSpace),H=c.colorSpace===nn||se===G?e.NONE:e.BROWSER_DEFAULT_WEBGL;t.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,c.flipY),t.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,c.premultiplyAlpha),t.pixelStorei(e.UNPACK_ALIGNMENT,c.unpackAlignment),t.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,H);const re=c.isCompressedTexture||c.image[0].isCompressedTexture,x=c.image[0]&&c.image[0].isDataTexture,k=[];for(let ue=0;ue<6;ue++)!re&&!x?k[ue]=T(c.image[ue],!0,r.maxCubemapSize):k[ue]=x?c.image[ue].image:c.image[ue],k[ue]=Te(c,k[ue]);const B=k[0],ae=a.convert(c.format,c.colorSpace),ee=a.convert(c.type);let ne=A(c.internalFormat,ae,ee,c.normalized,c.colorSpace);const Me=c.isVideoTexture!==!0,we=te.__version===void 0||$===!0,Q=z.dataReady;let xe=E(c,B);Ze(e.TEXTURE_CUBE_MAP,c);let Pe;if(c.isDepthTexture){if(ne=l(c.format===en,c.type),we)if(Me)t.texStorage2D(e.TEXTURE_CUBE_MAP,1,ne,B.width,B.height);else for(let ue=0;ue<6;ue++)t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,ne,B.width,B.height,0,ae,ee,null)}else if(re){Me&&we&&t.texStorage2D(e.TEXTURE_CUBE_MAP,xe,ne,B.width,B.height);for(let ue=0;ue<6;ue++){Pe=k[ue].mipmaps;for(let We=0;We<Pe.length;We++){const ct=Pe[We];c.format!==Yt?ae!==null?Me?Q&&t.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,We,0,0,ct.width,ct.height,ae,ct.data):t.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,We,ne,ct.width,ct.height,0,ct.data):ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Me?Q&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,We,0,0,ct.width,ct.height,ae,ee,ct.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,We,ne,ct.width,ct.height,0,ae,ee,ct.data)}}}else{if(Pe=c.mipmaps,Me&&we){Pe.length>0&&xe++;const ue=Ce(k[0]);t.texStorage2D(e.TEXTURE_CUBE_MAP,xe,ne,ue.width,ue.height)}for(let ue=0;ue<6;ue++)if(x){Me?Q&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,0,0,k[ue].width,k[ue].height,ae,ee,k[ue].data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,ne,k[ue].width,k[ue].height,0,ae,ee,k[ue].data);for(let We=0;We<Pe.length;We++){const zt=Pe[We].image[ue].image;Me?Q&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,We+1,0,0,zt.width,zt.height,ae,ee,zt.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,We+1,ne,zt.width,zt.height,0,ae,ee,zt.data)}}else{Me?Q&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,0,0,ae,ee,k[ue]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,ne,ae,ee,k[ue]);for(let We=0;We<Pe.length;We++){const ct=Pe[We];Me?Q&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,We+1,0,0,ae,ee,ct.image[ue]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,We+1,ne,ae,ee,ct.image[ue])}}}P(c)&&c.mipmapsAutoUpdate===!0&&R(e.TEXTURE_CUBE_MAP),te.__version=z.version,c.onUpdate&&c.onUpdate(c)}S.__version=c.version}function et(S,c,I,$,z,te){const se=a.convert(I.format,I.colorSpace),G=a.convert(I.type),H=A(I.internalFormat,se,G,I.normalized,I.colorSpace),re=i.get(c),x=i.get(I);if(x.__renderTarget=c,!re.__hasExternalTextures){const k=Math.max(1,c.width>>te),B=Math.max(1,c.height>>te);z===e.TEXTURE_3D||z===e.TEXTURE_2D_ARRAY?t.texImage3D(z,te,H,k,B,c.depth,0,se,G,null):t.texImage2D(z,te,H,k,B,0,se,G,null)}t.bindFramebuffer(e.FRAMEBUFFER,S),ce(c)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,$,z,x.__webglTexture,0,Qe(c)):(z===e.TEXTURE_2D||z>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&z<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,$,z,x.__webglTexture,te),t.bindFramebuffer(e.FRAMEBUFFER,null)}function Nt(S,c,I){if(e.bindRenderbuffer(e.RENDERBUFFER,S),c.depthBuffer){const $=c.depthTexture,z=$&&$.isDepthTexture?$.type:null,te=l(c.stencilBuffer,z),se=c.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ce(c)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Qe(c),te,c.width,c.height):I?e.renderbufferStorageMultisample(e.RENDERBUFFER,Qe(c),te,c.width,c.height):e.renderbufferStorage(e.RENDERBUFFER,te,c.width,c.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,se,e.RENDERBUFFER,S)}else{const $=c.textures;for(let z=0;z<$.length;z++){const te=$[z],se=a.convert(te.format,te.colorSpace),G=a.convert(te.type),H=A(te.internalFormat,se,G,te.normalized,te.colorSpace);ce(c)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Qe(c),H,c.width,c.height):I?e.renderbufferStorageMultisample(e.RENDERBUFFER,Qe(c),H,c.width,c.height):e.renderbufferStorage(e.RENDERBUFFER,H,c.width,c.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function lt(S,c,I){const $=c.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(e.FRAMEBUFFER,S),!(c.depthTexture&&c.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const z=i.get(c.depthTexture);z.__renderTarget=c;const te=$?c.depthTexture.image[0]:c.depthTexture.image;(!z.__webglTexture||te.width!==c.width||te.height!==c.height)&&(te.width=c.width,te.height=c.height,c.depthTexture.needsUpdate=!0),$?me(c.depthTexture,0):he(c.depthTexture,0);const se=z.__webglTexture,G=Qe(c),H=$?e.TEXTURE_CUBE_MAP_POSITIVE_X+I:e.TEXTURE_2D,re=c.depthTexture.format===en?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(c.depthTexture.format===Tn)ce(c)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,re,H,se,0,G):e.framebufferTexture2D(e.FRAMEBUFFER,re,H,se,0);else if(c.depthTexture.format===en)ce(c)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,re,H,se,0,G):e.framebufferTexture2D(e.FRAMEBUFFER,re,H,se,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Tt(S){const c=i.get(S),I=S.isWebGLCubeRenderTarget===!0;if(c.__boundDepthTexture!==S.depthTexture){const $=S.depthTexture;if(c.__depthDisposeCallback&&c.__depthDisposeCallback(),$){const z=()=>{delete c.__boundDepthTexture,delete c.__depthDisposeCallback,$.removeEventListener("dispose",z)};$.addEventListener("dispose",z),c.__depthDisposeCallback=z}c.__boundDepthTexture=$}if(S.depthTexture&&!c.__autoAllocateDepthBuffer)if(I)for(let $=0;$<6;$++)lt(c.__webglFramebuffer[$],S,$);else S.texture.mipmaps.length>0?lt(c.__webglFramebuffer[0],S,0):lt(c.__webglFramebuffer,S,0);else if(I){c.__webglDepthbuffer=[];for(let $=0;$<6;$++)if(t.bindFramebuffer(e.FRAMEBUFFER,c.__webglFramebuffer[$]),c.__webglDepthbuffer[$]===void 0)c.__webglDepthbuffer[$]=e.createRenderbuffer(),Nt(c.__webglDepthbuffer[$],S,!1);else{const z=S.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,te=c.__webglDepthbuffer[$];e.bindRenderbuffer(e.RENDERBUFFER,te),e.framebufferRenderbuffer(e.FRAMEBUFFER,z,e.RENDERBUFFER,te)}}else if(S.texture.mipmaps.length>0?t.bindFramebuffer(e.FRAMEBUFFER,c.__webglFramebuffer[0]):t.bindFramebuffer(e.FRAMEBUFFER,c.__webglFramebuffer),c.__webglDepthbuffer===void 0)c.__webglDepthbuffer=e.createRenderbuffer(),Nt(c.__webglDepthbuffer,S,!1);else{const z=S.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,te=c.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,te),e.framebufferRenderbuffer(e.FRAMEBUFFER,z,e.RENDERBUFFER,te)}t.bindFramebuffer(e.FRAMEBUFFER,null)}function Rt(S,c,I){const $=i.get(S);c!==void 0&&et($.__webglFramebuffer,S,S.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),I!==void 0&&Tt(S)}function At(S){const c=S.texture,I=i.get(S),$=i.get(c);S.addEventListener("dispose",K),X(S);const z=S.textures,te=S.isWebGLCubeRenderTarget===!0,se=z.length>1;if(se||($.__webglTexture===void 0&&($.__webglTexture=e.createTexture()),$.__version=c.version,o.memory.textures++),te){I.__webglFramebuffer=[];for(let G=0;G<6;G++)if(c.mipmaps.length>0){I.__webglFramebuffer[G]=[];for(let H=0;H<c.mipmaps.length;H++)I.__webglFramebuffer[G][H]=e.createFramebuffer()}else I.__webglFramebuffer[G]=e.createFramebuffer()}else{if(c.mipmaps.length>0){I.__webglFramebuffer=[];for(let G=0;G<c.mipmaps.length;G++)I.__webglFramebuffer[G]=e.createFramebuffer()}else I.__webglFramebuffer=e.createFramebuffer();if(se)for(let G=0,H=z.length;G<H;G++){const re=i.get(z[G]);re.__webglTexture===void 0&&(re.__webglTexture=e.createTexture(),o.memory.textures++)}if(S.samples>0&&ce(S)===!1){I.__webglMultisampledFramebuffer=e.createFramebuffer(),I.__webglColorRenderbuffer=[],t.bindFramebuffer(e.FRAMEBUFFER,I.__webglMultisampledFramebuffer);for(let G=0;G<z.length;G++){const H=z[G];I.__webglColorRenderbuffer[G]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,I.__webglColorRenderbuffer[G]);const re=a.convert(H.format,H.colorSpace),x=a.convert(H.type),k=A(H.internalFormat,re,x,H.normalized,H.colorSpace,S.isXRRenderTarget===!0),B=Qe(S);e.renderbufferStorageMultisample(e.RENDERBUFFER,B,k,S.width,S.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+G,e.RENDERBUFFER,I.__webglColorRenderbuffer[G])}e.bindRenderbuffer(e.RENDERBUFFER,null),S.depthBuffer&&(I.__webglDepthRenderbuffer=e.createRenderbuffer(),Nt(I.__webglDepthRenderbuffer,S,!0)),t.bindFramebuffer(e.FRAMEBUFFER,null)}}if(te){t.bindTexture(e.TEXTURE_CUBE_MAP,$.__webglTexture),Ze(e.TEXTURE_CUBE_MAP,c);for(let G=0;G<6;G++)if(c.mipmaps.length>0)for(let H=0;H<c.mipmaps.length;H++)et(I.__webglFramebuffer[G][H],S,c,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+G,H);else et(I.__webglFramebuffer[G],S,c,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+G,0);P(c)?R(e.TEXTURE_CUBE_MAP):c.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,c.mipmaps.length-1),t.unbindTexture()}else if(se){for(let G=0,H=z.length;G<H;G++){const re=z[G],x=i.get(re);let k=e.TEXTURE_2D;(S.isWebGL3DRenderTarget||S.isWebGLArrayRenderTarget)&&(k=S.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(k,x.__webglTexture),Ze(k,re),et(I.__webglFramebuffer,S,re,e.COLOR_ATTACHMENT0+G,k,0),P(re)&&R(k)}t.unbindTexture()}else{let G=e.TEXTURE_2D;if((S.isWebGL3DRenderTarget||S.isWebGLArrayRenderTarget)&&(G=S.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(G,$.__webglTexture),Ze(G,c),c.mipmaps.length>0)for(let H=0;H<c.mipmaps.length;H++)et(I.__webglFramebuffer[H],S,c,e.COLOR_ATTACHMENT0,G,H);else et(I.__webglFramebuffer,S,c,e.COLOR_ATTACHMENT0,G,0);P(c)?R(G):c.mipmaps.length>0&&e.texParameteri(G,e.TEXTURE_MAX_LEVEL,c.mipmaps.length-1),t.unbindTexture()}S.depthBuffer&&Tt(S)}function C(S){const c=S.textures;for(let I=0,$=c.length;I<$;I++){const z=c[I];if(P(z)&&z.mipmapsAutoUpdate===!0){const te=L(S),se=i.get(z).__webglTexture;t.bindTexture(te,se),R(te),t.unbindTexture()}}}const bt=[];function je(S){if(S.samples>0){if(ce(S)===!1){const c=S.textures,I=S.width,$=S.height;let z=e.COLOR_BUFFER_BIT;const te=S.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,se=i.get(S),G=c.length>1;if(G)for(let re=0;re<c.length;re++)t.bindFramebuffer(e.FRAMEBUFFER,se.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+re,e.RENDERBUFFER,null),t.bindFramebuffer(e.FRAMEBUFFER,se.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+re,e.TEXTURE_2D,null,0);t.bindFramebuffer(e.READ_FRAMEBUFFER,se.__webglMultisampledFramebuffer),S.texture.mipmaps.length>0?t.bindFramebuffer(e.DRAW_FRAMEBUFFER,se.__webglFramebuffer[0]):t.bindFramebuffer(e.DRAW_FRAMEBUFFER,se.__webglFramebuffer);for(let re=0;re<c.length;re++){if(S.resolveDepthBuffer&&(S.depthBuffer&&(z|=e.DEPTH_BUFFER_BIT),S.stencilBuffer&&S.resolveStencilBuffer&&(z|=e.STENCIL_BUFFER_BIT)),G){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,se.__webglColorRenderbuffer[re]);const x=i.get(c[re]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,x,0)}e.blitFramebuffer(0,0,I,$,0,0,I,$,z,e.NEAREST),u===!0&&(bt.length=0,bt.push(e.COLOR_ATTACHMENT0+re),S.depthBuffer&&S.storeMultisampledDepthBuffer===!1&&bt.push(te),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,bt))}if(t.bindFramebuffer(e.READ_FRAMEBUFFER,null),t.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),G)for(let re=0;re<c.length;re++){t.bindFramebuffer(e.FRAMEBUFFER,se.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+re,e.RENDERBUFFER,se.__webglColorRenderbuffer[re]);const x=i.get(c[re]).__webglTexture;t.bindFramebuffer(e.FRAMEBUFFER,se.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+re,e.TEXTURE_2D,x,0)}t.bindFramebuffer(e.DRAW_FRAMEBUFFER,se.__webglMultisampledFramebuffer)}else if(S.depthBuffer&&S.storeMultisampledDepthBuffer===!1&&u){const c=S.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[c])}}}function Qe(S){return Math.min(r.maxSamples,S.samples)}function ce(S){const c=i.get(S);return S.samples>0&&n.has("WEBGL_multisampled_render_to_texture")===!0&&c.__useRenderToTexture!==!1}function at(S){const c=o.render.frame;_.get(S)!==c&&(_.set(S,c),S.update())}function Te(S,c){const I=S.colorSpace,$=S.format,z=S.type;return S.isCompressedTexture===!0||S.isVideoTexture===!0||I!==Pt&&I!==nn&&($e.getTransfer(I)===Ye?($!==Yt||z!==yt)&&ze("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Je("WebGLTextures: Unsupported texture color space:",I)),c}function Ce(S){return typeof HTMLImageElement<"u"&&S instanceof HTMLImageElement?(p.width=S.naturalWidth||S.width,p.height=S.naturalHeight||S.height):typeof VideoFrame<"u"&&S instanceof VideoFrame?(p.width=S.displayWidth,p.height=S.displayHeight):(p.width=S.width,p.height=S.height),p}this.allocateTextureUnit=Ue,this.resetTextureUnits=J,this.getTextureUnits=ie,this.setTextureUnits=Re,this.setTexture2D=he,this.setTexture2DArray=Se,this.setTexture3D=Ae,this.setTextureCube=me,this.rebindTextures=Rt,this.setupRenderTarget=At,this.updateRenderTargetMipmap=C,this.updateMultisampleRenderTarget=je,this.setupDepthRenderbuffer=Tt,this.setupFrameBufferTexture=et,this.useMultisampledRTT=ce,this.dispose=j}function pd(e,n){function t(i,r=nn){let a;const o=$e.getTransfer(r);if(i===yt)return e.UNSIGNED_BYTE;if(i===ia)return e.UNSIGNED_SHORT_4_4_4_4;if(i===ra)return e.UNSIGNED_SHORT_5_5_5_1;if(i===Go)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===Ho)return e.UNSIGNED_INT_10F_11F_11F_REV;if(i===Vo)return e.BYTE;if(i===ko)return e.SHORT;if(i===Bn)return e.UNSIGNED_SHORT;if(i===ca)return e.INT;if(i===tn)return e.UNSIGNED_INT;if(i===qt)return e.FLOAT;if(i===Wt)return e.HALF_FLOAT;if(i===Wo)return e.ALPHA;if(i===zo)return e.RGB;if(i===Yt)return e.RGBA;if(i===Tn)return e.DEPTH_COMPONENT;if(i===en)return e.DEPTH_STENCIL;if(i===Xo)return e.RED;if(i===na)return e.RED_INTEGER;if(i===cn)return e.RG;if(i===ta)return e.RG_INTEGER;if(i===ea)return e.RGBA_INTEGER;if(i===Kn||i===qn||i===Yn||i===Zn)if(o===Ye)if(a=n.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(i===Kn)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===qn)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Yn)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Zn)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=n.get("WEBGL_compressed_texture_s3tc"),a!==null){if(i===Kn)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===qn)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Yn)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Zn)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Oi||i===Fi||i===Bi||i===Gi)if(a=n.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(i===Oi)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Fi)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Bi)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Gi)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Hi||i===Vi||i===ki||i===Wi||i===zi||i===si||i===Xi)if(a=n.get("WEBGL_compressed_texture_etc"),a!==null){if(i===Hi||i===Vi)return o===Ye?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(i===ki)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC;if(i===Wi)return a.COMPRESSED_R11_EAC;if(i===zi)return a.COMPRESSED_SIGNED_R11_EAC;if(i===si)return a.COMPRESSED_RG11_EAC;if(i===Xi)return a.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Ki||i===qi||i===Yi||i===Zi||i===$i||i===ji||i===Qi||i===Ji||i===er||i===tr||i===nr||i===ir||i===rr||i===ar)if(a=n.get("WEBGL_compressed_texture_astc"),a!==null){if(i===Ki)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===qi)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Yi)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Zi)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===$i)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ji)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Qi)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Ji)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===er)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===tr)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===nr)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===ir)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===rr)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ar)return o===Ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===or||i===sr||i===lr)if(a=n.get("EXT_texture_compression_bptc"),a!==null){if(i===or)return o===Ye?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===sr)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===lr)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===cr||i===fr||i===li||i===ur)if(a=n.get("EXT_texture_compression_rgtc"),a!==null){if(i===cr)return a.COMPRESSED_RED_RGTC1_EXT;if(i===fr)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===li)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ur)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===fn?e.UNSIGNED_INT_24_8:e[i]!==void 0?e[i]:null}return{convert:t}}const hd=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,md=`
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

}`;class _d{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(n,t){if(this.texture===null){const i=new la(n.texture);(n.depthNear!==t.depthNear||n.depthFar!==t.depthFar)&&(this.depthNear=n.depthNear,this.depthFar=n.depthFar),this.texture=i}}getMesh(n){if(this.texture!==null&&this.mesh===null){const t=n.cameras[0].viewport,i=new ln({vertexShader:hd,fragmentShader:md,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Zt(new aa(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class gd extends xo{constructor(n,t){super();const i=this;let r=null,a=1,o=null,s="local-floor",u=1,p=null,_=null,g=null,m=null,v=null,M=null;const N=typeof XRWebGLBinding<"u",h=new _d,d={},T=t.getContextAttributes();let P=null,R=null;const L=[],A=[],l=new mt;let E=null,X=null;const y=new In;y.viewport=new Et;const F=new In;F.viewport=new Et;const K=[y,F],Z=new To;let w=null,j=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let he=L[W];return he===void 0&&(he=new Xn,L[W]=he),he.getTargetRaySpace()},this.getControllerGrip=function(W){let he=L[W];return he===void 0&&(he=new Xn,L[W]=he),he.getGripSpace()},this.getHand=function(W){let he=L[W];return he===void 0&&(he=new Xn,L[W]=he),he.getHandSpace()};function Y(W){const he=A.indexOf(W.inputSource);if(he===-1)return;const Se=L[he];Se!==void 0&&(Se.update(W.inputSource,W.frame,p||o),Se.dispatchEvent({type:W.type,data:W.inputSource}))}function V(){r.removeEventListener("select",Y),r.removeEventListener("selectstart",Y),r.removeEventListener("selectend",Y),r.removeEventListener("squeeze",Y),r.removeEventListener("squeezestart",Y),r.removeEventListener("squeezeend",Y),r.removeEventListener("end",V),r.removeEventListener("inputsourceschange",fe);for(let W=0;W<L.length;W++){const he=A[W];he!==null&&(A[W]=null,L[W].disconnect(he))}w=null,j=null,h.reset();for(const W in d)delete d[W];if(n.setRenderTarget(P),v=null,m=null,g=null,r=null,R=null,Ue.stop(),i.isPresenting=!1,n.setPixelRatio(E),n.setSize(l.width,l.height,!1),X!==null){const W=X.camera;W.fov=X.fov,W.zoom=X.zoom,W.updateProjectionMatrix(),X=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){a=W,i.isPresenting===!0&&ze("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){s=W,i.isPresenting===!0&&ze("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return p||o},this.setReferenceSpace=function(W){p=W},this.getBaseLayer=function(){return m!==null?m:v},this.getBinding=function(){return g===null&&N&&(g=new XRWebGLBinding(r,t)),g},this.getFrame=function(){return M},this.getSession=function(){return r},this.setSession=async function(W){if(r=W,r!==null){if(P=n.getRenderTarget(),r.addEventListener("select",Y),r.addEventListener("selectstart",Y),r.addEventListener("selectend",Y),r.addEventListener("squeeze",Y),r.addEventListener("squeezestart",Y),r.addEventListener("squeezeend",Y),r.addEventListener("end",V),r.addEventListener("inputsourceschange",fe),T.xrCompatible!==!0&&await t.makeXRCompatible(),E=n.getPixelRatio(),n.getSize(l),N&&"createProjectionLayer"in XRWebGLBinding.prototype){let Se=null,Ae=null,me=null;T.depth&&(me=T.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Se=T.stencil?en:Tn,Ae=T.stencil?fn:tn);const Ie={colorFormat:t.RGBA8,depthFormat:me,scaleFactor:a};g=this.getBinding(),m=g.createProjectionLayer(Ie),r.updateRenderState({layers:[m]}),n.setPixelRatio(1),n.setSize(m.textureWidth,m.textureHeight,!1),R=new Ft(m.textureWidth,m.textureHeight,{format:Yt,type:yt,depthTexture:new xn(m.textureWidth,m.textureHeight,Ae,void 0,void 0,void 0,void 0,void 0,void 0,Se),stencilBuffer:T.stencil,colorSpace:n.outputColorSpace,samples:T.antialias?4:0,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}else{const Se={antialias:T.antialias,alpha:!0,depth:T.depth,stencil:T.stencil,framebufferScaleFactor:a};v=new XRWebGLLayer(r,t,Se),r.updateRenderState({baseLayer:v}),n.setPixelRatio(1),n.setSize(v.framebufferWidth,v.framebufferHeight,!1),R=new Ft(v.framebufferWidth,v.framebufferHeight,{format:Yt,type:yt,colorSpace:n.outputColorSpace,stencilBuffer:T.stencil,resolveDepthBuffer:v.ignoreDepthValues===!1,resolveStencilBuffer:v.ignoreDepthValues===!1,storeMultisampledDepthBuffer:v.ignoreDepthValues===!1,storeMultisampledStencilBuffer:v.ignoreDepthValues===!1})}R.isXRRenderTarget=!0,this.setFoveation(u),p=null,o=await r.requestReferenceSpace(s),Ue.setContext(r),Ue.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function fe(W){for(let he=0;he<W.removed.length;he++){const Se=W.removed[he],Ae=A.indexOf(Se);Ae>=0&&(A[Ae]=null,L[Ae].disconnect(Se))}for(let he=0;he<W.added.length;he++){const Se=W.added[he];let Ae=A.indexOf(Se);if(Ae===-1){for(let Ie=0;Ie<L.length;Ie++)if(Ie>=A.length){A.push(Se),Ae=Ie;break}else if(A[Ie]===null){A[Ie]=Se,Ae=Ie;break}if(Ae===-1)break}const me=L[Ae];me&&me.connect(Se)}}function q(W,he){he===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(he.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(r===null)return;let he=W.near,Se=W.far;h.texture!==null&&(h.depthNear>0&&(he=h.depthNear),h.depthFar>0&&(Se=h.depthFar)),Z.near=F.near=y.near=he,Z.far=F.far=y.far=Se,(w!==Z.near||j!==Z.far)&&(r.updateRenderState({depthNear:Z.near,depthFar:Z.far}),w=Z.near,j=Z.far),Z.layers.mask=W.layers.mask|6,y.layers.mask=Z.layers.mask&-5,F.layers.mask=Z.layers.mask&-3;const Ae=W.parent,me=Z.cameras;q(Z,Ae);for(let Ie=0;Ie<me.length;Ie++)q(me[Ie],Ae);Z.projectionMatrix.copy(y.projectionMatrix),Z.projectionMatrixInverse.copy(y.projectionMatrixInverse),X===null&&W.isPerspectiveCamera&&(X={camera:W,fov:W.fov,zoom:W.zoom}),J(W,Z,Ae)};function J(W,he,Se){Se===null?W.matrix.copy(he.matrixWorld):(W.matrix.copy(Se.matrixWorld),W.matrix.invert(),W.matrix.multiply(he.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(he.projectionMatrix),W.projectionMatrixInverse.copy(he.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=Ro*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return Z},this.getFoveation=function(){if(!(m===null&&v===null))return u},this.setFoveation=function(W){u=W,m!==null&&(m.fixedFoveation=W),v!==null&&v.fixedFoveation!==void 0&&(v.fixedFoveation=W)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(Z)},this.getCameraTexture=function(W){return d[W]};let ie=null;function Re(W,he){if(_=he.getViewerPose(p||o),M=he,_!==null){const Se=_.views;v!==null&&(n.setRenderTargetFramebuffer(R,v.framebuffer),n.setRenderTarget(R));let Ae=!1;Se.length!==Z.cameras.length&&(Z.cameras.length=0,Ae=!0);for(let be=0;be<Se.length;be++){const Ze=Se[be];let Xe=null;if(v!==null)Xe=v.getViewport(Ze);else{const ut=g.getViewSubImage(m,Ze);Xe=ut.viewport,be===0&&(n.setRenderTargetTextures(R,ut.colorTexture,ut.depthStencilTexture),n.setRenderTarget(R))}let ye=K[be];ye===void 0&&(ye=new In,ye.layers.enable(be),ye.viewport=new Et,K[be]=ye),ye.matrix.fromArray(Ze.transform.matrix),ye.matrix.decompose(ye.position,ye.quaternion,ye.scale),ye.projectionMatrix.fromArray(Ze.projectionMatrix),ye.projectionMatrixInverse.copy(ye.projectionMatrix).invert(),ye.viewport.set(Xe.x,Xe.y,Xe.width,Xe.height),be===0&&(Z.matrix.copy(ye.matrix),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale)),Ae===!0&&Z.cameras.push(ye)}const me=r.enabledFeatures;if(me&&me.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&N){g=i.getBinding();const be=g.getDepthInformation(Se[0]);be&&be.isValid&&be.texture&&h.init(be,r.renderState)}if(me&&me.includes("camera-access")&&N){n.state.unbindTexture(),g=i.getBinding();for(let be=0;be<Se.length;be++){const Ze=Se[be].camera;if(Ze){let Xe=d[Ze];Xe||(Xe=new la,d[Ze]=Xe);const ye=g.getCameraImage(Ze);Xe.sourceTexture=ye}}}}for(let Se=0;Se<L.length;Se++){const Ae=A[Se],me=L[Se];Ae!==null&&me!==void 0&&me.update(Ae,he,p||o)}ie&&ie(W,he),he.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:he}),M=null}const Ue=new Aa;Ue.setAnimationLoop(Re),this.setAnimationLoop=function(W){ie=W},this.dispose=function(){}}}const vd=new Bt,ya=new Be;ya.set(-1,0,0,0,1,0,0,0,1);function Sd(e,n){function t(h,d){h.matrixAutoUpdate===!0&&h.updateMatrix(),d.value.copy(h.matrix)}function i(h,d){d.color.getRGB(h.fogColor.value,oa(e)),d.isFog?(h.fogNear.value=d.near,h.fogFar.value=d.far):d.isFogExp2&&(h.fogDensity.value=d.density)}function r(h,d,T,P,R){d.isNodeMaterial?d.uniformsNeedUpdate=!1:d.isMeshBasicMaterial?a(h,d):d.isMeshLambertMaterial?(a(h,d),d.envMap&&(h.envMapIntensity.value=d.envMapIntensity)):d.isMeshToonMaterial?(a(h,d),g(h,d)):d.isMeshPhongMaterial?(a(h,d),_(h,d),d.envMap&&(h.envMapIntensity.value=d.envMapIntensity)):d.isMeshStandardMaterial?(a(h,d),m(h,d),d.isMeshPhysicalMaterial&&v(h,d,R)):d.isMeshMatcapMaterial?(a(h,d),M(h,d)):d.isMeshDepthMaterial?a(h,d):d.isMeshDistanceMaterial?(a(h,d),N(h,d)):d.isMeshNormalMaterial?a(h,d):d.isLineBasicMaterial?(o(h,d),d.isLineDashedMaterial&&s(h,d)):d.isPointsMaterial?u(h,d,T,P):d.isSpriteMaterial?p(h,d):d.isShadowMaterial?(h.color.value.copy(d.color),h.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function a(h,d){h.opacity.value=d.opacity,d.color&&h.diffuse.value.copy(d.color),d.emissive&&h.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(h.map.value=d.map,t(d.map,h.mapTransform)),d.alphaMap&&(h.alphaMap.value=d.alphaMap,t(d.alphaMap,h.alphaMapTransform)),d.bumpMap&&(h.bumpMap.value=d.bumpMap,t(d.bumpMap,h.bumpMapTransform),h.bumpScale.value=d.bumpScale,d.side===xt&&(h.bumpScale.value*=-1)),d.normalMap&&(h.normalMap.value=d.normalMap,t(d.normalMap,h.normalMapTransform),h.normalScale.value.copy(d.normalScale),d.side===xt&&h.normalScale.value.negate()),d.displacementMap&&(h.displacementMap.value=d.displacementMap,t(d.displacementMap,h.displacementMapTransform),h.displacementScale.value=d.displacementScale,h.displacementBias.value=d.displacementBias),d.emissiveMap&&(h.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,h.emissiveMapTransform)),d.specularMap&&(h.specularMap.value=d.specularMap,t(d.specularMap,h.specularMapTransform)),d.alphaTest>0&&(h.alphaTest.value=d.alphaTest);const T=n.get(d),P=T.envMap,R=T.envMapRotation;P&&(h.envMap.value=P,h.envMapRotation.value.setFromMatrix4(vd.makeRotationFromEuler(R)).transpose(),P.isCubeTexture&&P.isRenderTargetTexture===!1&&h.envMapRotation.value.premultiply(ya),h.reflectivity.value=d.reflectivity,h.ior.value=d.ior,h.refractionRatio.value=d.refractionRatio),d.lightMap&&(h.lightMap.value=d.lightMap,h.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,h.lightMapTransform)),d.aoMap&&(h.aoMap.value=d.aoMap,h.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,h.aoMapTransform))}function o(h,d){h.diffuse.value.copy(d.color),h.opacity.value=d.opacity,d.map&&(h.map.value=d.map,t(d.map,h.mapTransform))}function s(h,d){h.dashSize.value=d.dashSize,h.totalSize.value=d.dashSize+d.gapSize,h.scale.value=d.scale}function u(h,d,T,P){h.diffuse.value.copy(d.color),h.opacity.value=d.opacity,h.size.value=d.size*T,h.scale.value=P*.5,d.map&&(h.map.value=d.map,t(d.map,h.uvTransform)),d.alphaMap&&(h.alphaMap.value=d.alphaMap,t(d.alphaMap,h.alphaMapTransform)),d.alphaTest>0&&(h.alphaTest.value=d.alphaTest)}function p(h,d){h.diffuse.value.copy(d.color),h.opacity.value=d.opacity,h.rotation.value=d.rotation,d.map&&(h.map.value=d.map,t(d.map,h.mapTransform)),d.alphaMap&&(h.alphaMap.value=d.alphaMap,t(d.alphaMap,h.alphaMapTransform)),d.alphaTest>0&&(h.alphaTest.value=d.alphaTest)}function _(h,d){h.specular.value.copy(d.specular),h.shininess.value=Math.max(d.shininess,1e-4)}function g(h,d){d.gradientMap&&(h.gradientMap.value=d.gradientMap)}function m(h,d){h.metalness.value=d.metalness,d.metalnessMap&&(h.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,h.metalnessMapTransform)),h.roughness.value=d.roughness,d.roughnessMap&&(h.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,h.roughnessMapTransform)),d.envMap&&(h.envMapIntensity.value=d.envMapIntensity)}function v(h,d,T){h.ior.value=d.ior,d.diffuseRoughness>0&&(h.diffuseRoughness.value=d.diffuseRoughness,d.diffuseRoughnessMap&&(h.diffuseRoughnessMap.value=d.diffuseRoughnessMap,t(d.diffuseRoughnessMap,h.diffuseRoughnessMapTransform))),d.sheen>0&&(h.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),h.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(h.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,h.sheenColorMapTransform)),d.sheenRoughnessMap&&(h.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,h.sheenRoughnessMapTransform))),d.clearcoat>0&&(h.clearcoat.value=d.clearcoat,h.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(h.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,h.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(h.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,h.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(h.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,h.clearcoatNormalMapTransform),h.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===xt&&h.clearcoatNormalScale.value.negate())),d.dispersion>0&&(h.dispersion.value=d.dispersion),d.retroreflectivity>0&&(h.retroreflectivity.value=d.retroreflectivity),d.iridescence>0&&(h.iridescence.value=d.iridescence,h.iridescenceIOR.value=d.iridescenceIOR,h.iridescenceThicknessMinimum.value=d.iridescenceThicknessMinimum,h.iridescenceThicknessMaximum.value=d.iridescenceThicknessMaximum,d.iridescenceMap&&(h.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,h.iridescenceMapTransform)),d.iridescenceThicknessMap&&(h.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,h.iridescenceThicknessMapTransform))),d.transmission>0&&(h.transmission.value=d.transmission,h.transmissionSamplerMap.value=T.texture,h.transmissionSamplerSize.value.set(T.width,T.height),d.transmissionMap&&(h.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,h.transmissionMapTransform)),h.thickness.value=d.thickness,d.thicknessMap&&(h.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,h.thicknessMapTransform)),h.attenuationDistance.value=d.attenuationDistance,h.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(h.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(h.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,h.anisotropyMapTransform))),h.specularIntensity.value=d.specularIntensity,h.specularColor.value.copy(d.specularColor),d.specularColorMap&&(h.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,h.specularColorMapTransform)),d.specularIntensityMap&&(h.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,h.specularIntensityMapTransform))}function M(h,d){d.matcap&&(h.matcap.value=d.matcap)}function N(h,d){const T=n.get(d).light;h.referencePosition.value.setFromMatrixPosition(T.matrixWorld),h.nearDistance.value=T.shadow.camera.near,h.farDistance.value=T.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function Ed(e,n,t,i){let r={},a={};function o(T,P){const R=P.program;i.uniformBlockBinding(T,R,r[T.id])}function s(T,P){let R=r[T.id];R===void 0&&(M(T),R=u(T),r[T.id]=R,T.addEventListener("dispose",h));const L=P.program;i.updateUBOMapping(T,L);const A=n.render.frame;a[T.id]!==A&&(p(T),a[T.id]=A)}function u(T){const P=e.createBuffer(),R=T.__size,L=T.usage;return e.bindBuffer(e.UNIFORM_BUFFER,P),e.bufferData(e.UNIFORM_BUFFER,R,L),e.bindBuffer(e.UNIFORM_BUFFER,null),P}function p(T){const P=r[T.id],R=T.uniforms,L=T.__cache;e.bindBuffer(e.UNIFORM_BUFFER,P);for(let A=0,l=R.length;A<l;A++){const E=R[A];if(Array.isArray(E))for(let X=0,y=E.length;X<y;X++)_(E[X],A,X,L);else _(E,A,0,L)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function _(T,P,R,L){if(m(T,P,R,L)===!0){const A=T.__offset,l=T.value;if(Array.isArray(l)){let E=0;for(let X=0;X<l.length;X++){const y=l[X],F=N(y,!0);g(y,T.__data,E),E+=F.storage/Float32Array.BYTES_PER_ELEMENT}}else g(l,T.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,A,T.__data)}}function g(T,P,R){typeof T=="number"||typeof T=="boolean"?P[R]=T:T.isMatrix3?(P[R]=T.elements[0],P[R+1]=T.elements[1],P[R+2]=T.elements[2],P[R+3]=0,P[R+4]=T.elements[3],P[R+5]=T.elements[4],P[R+6]=T.elements[5],P[R+7]=0,P[R+8]=T.elements[6],P[R+9]=T.elements[7],P[R+10]=T.elements[8],P[R+11]=0):ArrayBuffer.isView(T)?P.set(T.subarray(0,P.length-R),R):T.toArray(P,R)}function m(T,P,R,L){const A=T.value,l=P+"_"+R;if(Array.isArray(A)){L[l]===void 0&&(L[l]=[]);const E=L[l];let X=!1;for(let y=0;y<A.length;y++)v(A[y],E,y)===!0&&(X=!0);return X}return v(A,L,l)}function v(T,P,R){if(P[R]===void 0)return typeof T=="number"||typeof T=="boolean"?P[R]=T:ArrayBuffer.isView(T)?P[R]=T.slice():P[R]=T.clone(),!0;{const L=P[R];if(typeof T=="number"||typeof T=="boolean"){if(L!==T)return P[R]=T,!0}else{if(ArrayBuffer.isView(T))return!0;if(L.equals(T)===!1)return L.copy(T),!0}}return!1}function M(T){const P=T.uniforms;let R=0;const L=16;for(let l=0,E=P.length;l<E;l++){const X=Array.isArray(P[l])?P[l]:[P[l]];for(let y=0,F=X.length;y<F;y++){const K=X[y],Z=Array.isArray(K.value)?K.value:[K.value],w=Array.isArray(P[l])||Array.isArray(K.value);let j=R;for(let V=0,fe=Z.length;V<fe;V++){const q=Z[V],J=N(q,w),ie=R%L,Re=ie%J.boundary,Ue=ie+Re;R+=Re,Ue!==0&&L-Ue<J.storage&&(R+=L-Ue),V===0&&(j=R),R+=J.storage}const Y=K.type==="int"?Int32Array:K.type==="uint"?Uint32Array:Float32Array;K.__data=new Y((R-j)/Float32Array.BYTES_PER_ELEMENT),K.__offset=j}}const A=R%L;return A>0&&(R+=L-A),T.__size=R,T.__cache={},this}function N(T,P){const R={boundary:0,storage:0};return typeof T=="number"||typeof T=="boolean"?(R.boundary=4,R.storage=4):T.isVector2?(R.boundary=8,R.storage=8):T.isVector3||T.isColor?(R.boundary=16,R.storage=12):T.isVector4?(R.boundary=16,R.storage=16):T.isMatrix3?(R.boundary=16,R.storage=48):T.isMatrix4?(R.boundary=16,R.storage=64):T.isTexture?ze("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(T)?(R.boundary=16,R.storage=T.byteLength):ze("WebGLRenderer: Unsupported uniform value type.",T),P===!0&&(R.boundary=16,R.storage=Math.ceil(R.storage/16)*16),R}function h(T){const P=T.target;P.removeEventListener("dispose",h),e.deleteBuffer(r[P.id]),delete r[P.id],delete a[P.id]}function d(){for(const T in r)e.deleteBuffer(r[T]);r={},a={}}return{bind:o,update:s,dispose:d}}const Md=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Dt=null;function xd(){return Dt===null&&(Dt=new Ao(Md,16,16,cn,Wt),Dt.name="DFG_LUT",Dt.minFilter=Mt,Dt.magFilter=Mt,Dt.wrapS=On,Dt.wrapT=On,Dt.generateMipmaps=!1,Dt.needsUpdate=!0),Dt}class ap{constructor(n={}){const{canvas:t=za(),context:i=null,depth:r=!0,stencil:a=!1,alpha:o=!1,antialias:s=!1,premultipliedAlpha:u=!0,preserveDrawingBuffer:p=!1,powerPreference:_="default",failIfMajorPerformanceCaveat:g=!1,reversedDepthBuffer:m=!1,outputBufferType:v=yt}=n;this.isWebGLRenderer=!0;let M;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");M=i.getContextAttributes().alpha}else M=o;const N=v,h=new Set([ea,ta,na]),d=new Set([yt,tn,Bn,fn,ia,ra]),T=new Uint32Array(4),P=new Int32Array(4),R={textures:[],min:[],max:[],resolution:[]};let L=null,A=null;const l=[],E=[];let X=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=kt,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const y=this;let F=!1,K=null,Z=null,w=null,j=null;this._outputColorSpace=on;let Y=0,V=0,fe=null,q=-1,J=null;const ie=new Et,Re=new Et;let Ue=null;const W=new ke(0);let he=0,Se=t.width,Ae=t.height,me=1,Ie=null,gt=null;const be=new Et(0,0,Se,Ae),Ze=new Et(0,0,Se,Ae);let Xe=!1;const ye=new Kr,ut=new Ka;let rt=!1,vt=!1;const et=new Bt,Nt=new Ge,lt=new Et,Tt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Rt=!1;function At(){return fe===null?me:1}let C=i;function bt(f,b){return t.getContext(f,b)}let je,Qe,ce,at,Te,Ce,S,c,I,$,z,te,se,G,H,re,x,k,B,ae,ee,ne,Me;try{const f={alpha:!0,depth:r,stencil:a,antialias:s,premultipliedAlpha:u,preserveDrawingBuffer:p,powerPreference:_,failIfMajorPerformanceCaveat:g};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Xa}`),t.addEventListener("webglcontextlost",xe,!1),t.addEventListener("webglcontextrestored",Pe,!1),t.addEventListener("webglcontextcreationerror",ue,!1),C===null){const b="webgl2";if(C=bt(b,f),C===null)throw bt(b)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}we()}catch(f){throw t.removeEventListener("webglcontextlost",xe,!1),t.removeEventListener("webglcontextrestored",Pe,!1),t.removeEventListener("webglcontextcreationerror",ue,!1),Je("WebGLRenderer: "+f.message),f}function we(){je=new bf(C),je.init(),ee=new pd(C,je),Qe=new mf(C,je,n,ee),ce=new ud(C,je),Qe.reversedDepthBuffer&&m&&ce.buffers.depth.setReversed(!0),Z=C.createFramebuffer(),w=C.createFramebuffer(),j=C.createFramebuffer(),at=new Pf(C),Te=new ju,Ce=new dd(C,je,ce,Te,Qe,ee,at),S=new Af(y),c=new ws(C),ne=new pf(C,c),I=new Cf(C,c,at,ne),$=new Nf(C,I,c,ne,at),k=new wf(C,Qe,Ce),H=new _f(Te),z=new $u(y,S,je,Qe,ne,H),te=new Sd(y,Te),se=new Ju,G=new ad(je),x=new df(y,S,ce,$,M,u),re=new fd(y,$,Qe),Me=new Ed(C,at,Qe,ce),B=new hf(C,je,at),ae=new Lf(C,je,at),at.programs=z.programs,y.capabilities=Qe,y.extensions=je,y.properties=Te,y.renderLists=se,y.shadowMap=re,y.state=ce,y.info=at}N!==yt&&(X=new If(N,t.width,t.height,s,r,a));const Q=new gd(y,C);this.xr=Q,this.getContext=function(){return C},this.getContextAttributes=function(){return C.getContextAttributes()},this.forceContextLoss=function(){const f=je.get("WEBGL_lose_context");f&&f.loseContext()},this.forceContextRestore=function(){const f=je.get("WEBGL_lose_context");f&&f.restoreContext()},this.getPixelRatio=function(){return me},this.setPixelRatio=function(f){f!==void 0&&(me=f,this.setSize(Se,Ae,!1))},this.getSize=function(f){return f.set(Se,Ae)},this.setSize=function(f,b,O=!0){if(Q.isPresenting){ze("WebGLRenderer: Can't change size while VR device is presenting.");return}Se=f,Ae=b,t.width=Math.floor(f*me),t.height=Math.floor(b*me),O===!0&&(t.style.width=f+"px",t.style.height=b+"px"),X!==null&&X.setSize(t.width,t.height),this.setViewport(0,0,f,b)},this.getDrawingBufferSize=function(f){return f.set(Se*me,Ae*me).floor()},this.setDrawingBufferSize=function(f,b,O){Se=f,Ae=b,me=O,t.width=Math.floor(f*O),t.height=Math.floor(b*O),this.setViewport(0,0,f,b)},this.setEffects=function(f){if(N===yt){Je("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(f){for(let b=0;b<f.length;b++)if(f[b].isOutputPass===!0){ze("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}X.setEffects(f||[])},this.getCurrentViewport=function(f){return f.copy(ie)},this.getViewport=function(f){return f.copy(be)},this.setViewport=function(f,b,O,D){f.isVector4?be.set(f.x,f.y,f.z,f.w):be.set(f,b,O,D),ce.viewport(ie.copy(be).multiplyScalar(At()).round())},this.getScissor=function(f){return f.copy(Ze)},this.setScissor=function(f,b,O,D){f.isVector4?Ze.set(f.x,f.y,f.z,f.w):Ze.set(f,b,O,D),ce.scissor(Re.copy(Ze).multiplyScalar(At()).round())},this.getScissorTest=function(){return Xe},this.setScissorTest=function(f){ce.setScissorTest(Xe=f)},this.setOpaqueSort=function(f){Ie=f},this.setTransparentSort=function(f){gt=f},this.getClearColor=function(f){return f.copy(x.getClearColor())},this.setClearColor=function(){x.setClearColor(...arguments)},this.getClearAlpha=function(){return x.getClearAlpha()},this.setClearAlpha=function(){x.setClearAlpha(...arguments)},this.clear=function(f=!0,b=!0,O=!0){let D=0;if(f){let U=!1;if(fe!==null){const le=fe.texture.format;U=h.has(le)}if(U){const le=fe.texture.type,_e=d.has(le),oe=x.getClearColor(),pe=x.getClearAlpha(),Ee=oe.r,Le=oe.g,Oe=oe.b;_e?(T[0]=Ee,T[1]=Le,T[2]=Oe,T[3]=pe,C.clearBufferuiv(C.COLOR,0,T)):(P[0]=Ee,P[1]=Le,P[2]=Oe,P[3]=pe,C.clearBufferiv(C.COLOR,0,P))}else D|=C.COLOR_BUFFER_BIT}b&&(D|=C.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),O&&(D|=C.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D!==0&&C.clear(D)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(f){f.setRenderer(this),K=f},this.dispose=function(){t.removeEventListener("webglcontextlost",xe,!1),t.removeEventListener("webglcontextrestored",Pe,!1),t.removeEventListener("webglcontextcreationerror",ue,!1),x.dispose(),se.dispose(),G.dispose(),Ce.dispose(),Te.dispose(),S.dispose(),$.dispose(),I.dispose(),ne.dispose(),Me.dispose(),z.dispose(),Q.dispose(),Q.removeEventListener("sessionstart",gi),Q.removeEventListener("sessionend",vi),$t.stop()};function xe(f){f.preventDefault(),Ci("WebGLRenderer: Context Lost."),F=!0}function Pe(){Ci("WebGLRenderer: Context Restored."),F=!1;const f=at.autoReset,b=re.enabled,O=re.autoUpdate,D=re.needsUpdate,U=re.type;we(),at.autoReset=f,re.enabled=b,re.autoUpdate=O,re.needsUpdate=D,re.type=U}function ue(f){Je("WebGLRenderer: A WebGL context could not be created. Reason: ",f.statusMessage)}function We(f){const b=f.target;b.removeEventListener("dispose",We),ct(b)}function ct(f){zt(f),Te.remove(f)}function zt(f){const b=Te.get(f).programs;b!==void 0&&(b.forEach(function(O){z.releaseProgram(O)}),f.isShaderMaterial&&z.releaseShaderCache(f))}this.renderBufferDirect=function(f,b,O,D,U,le){b===null&&(b=Tt);const _e=U.isMesh&&U.matrixWorld.determinantAffine()<0,oe=Va(f,b,O,D,U);ce.setMaterial(D,_e);let pe=O.index,Ee=1;if(D.wireframe===!0){if(pe=I.getWireframeAttribute(O),pe===void 0)return;Ee=2}const Le=O.drawRange,Oe=O.attributes.position;let ge=Le.start*Ee,Fe=(Le.start+Le.count)*Ee;le!==null&&(ge=Math.max(ge,le.start*Ee),Fe=Math.min(Fe,(le.start+le.count)*Ee)),pe!==null?(ge=Math.max(ge,0),Fe=Math.min(Fe,pe.count)):Oe!=null&&(ge=Math.max(ge,0),Fe=Math.min(Fe,Oe.count));const it=Fe-ge;if(it<0||it===1/0)return;ne.setup(U,D,oe,O,pe);let qe,Ke=B;if(pe!==null&&(qe=c.get(pe),Ke=ae,Ke.setIndex(qe)),U.isMesh)D.wireframe===!0?(ce.setLineWidth(D.wireframeLinewidth*At()),Ke.setMode(C.LINES)):Ke.setMode(C.TRIANGLES);else if(U.isLine){let pt=D.linewidth;pt===void 0&&(pt=1),ce.setLineWidth(pt*At()),U.isLineSegments?Ke.setMode(C.LINES):U.isLineLoop?Ke.setMode(C.LINE_LOOP):Ke.setMode(C.LINE_STRIP)}else U.isPoints?Ke.setMode(C.POINTS):U.isSprite&&Ke.setMode(C.TRIANGLES);if(U.isBatchedMesh)if(je.get("WEBGL_multi_draw"))Ke.renderMultiDraw(U._multiDrawStarts,U._multiDrawCounts,U._multiDrawCount);else{const pt=U._multiDrawStarts,ve=U._multiDrawCounts,_t=U._multiDrawCount,Ve=pe?c.get(pe).bytesPerElement:1,jt=Te.get(D).currentProgram.getUniforms();for(let ht=0;ht<_t;ht++)jt.setValue(C,"_gl_DrawID",ht),Ke.render(pt[ht]/Ve,ve[ht])}else if(U.isInstancedMesh)Ke.renderInstances(ge,it,U.count);else if(O.isInstancedBufferGeometry){const pt=O._maxInstanceCount!==void 0?O._maxInstanceCount:1/0,ve=Math.min(O.instanceCount,pt);Ke.renderInstances(ge,it,ve)}else Ke.render(ge,it)};function _i(f,b,O,D){K!==null&&f.isNodeMaterial&&K.setObject(D,f),rt===!0&&H.setState(f,O,!1),f.transparent===!0&&f.side===Ot&&f.forceSinglePass===!1?(f.side=xt,f.needsUpdate=!0,dn(f,b,D),f.side=sn,f.needsUpdate=!0,dn(f,b,D),f.side=Ot):dn(f,b,D)}this.compile=function(f,b,O=null){O===null&&(O=f),K!==null&&K.renderStart(f,b,O),A=G.get(O),A.init(b),E.push(A),O.traverseVisible(function(U){U.isLight&&U.layers.test(b.layers)&&(A.pushLight(U),U.castShadow&&A.pushShadow(U))}),f!==O&&f.traverseVisible(function(U){U.isLight&&U.layers.test(b.layers)&&(A.pushLight(U),U.castShadow&&A.pushShadow(U))}),A.setupLights(),K!==null&&K.updateLights(A.state.lightsArray),vt=this.localClippingEnabled,rt=H.init(this.clippingPlanes,vt),rt===!0&&H.setGlobalState(this.clippingPlanes,b),K!==null&&re.render(A.state.shadowsArray,O,b);const D=new Set;return f.traverse(function(U){if(!(U.isMesh||U.isPoints||U.isLine||U.isSprite))return;const le=U.material;if(le)if(Array.isArray(le))for(let _e=0;_e<le.length;_e++){const oe=le[_e];_i(oe,O,b,U),D.add(oe)}else _i(le,O,b,U),D.add(le)}),A=E.pop(),K!==null&&K.renderEnd(),D},this.compileAsync=function(f,b,O=null){const D=this.compile(f,b,O);return new Promise(U=>{function le(){if(D.forEach(function(_e){const pe=Te.get(_e).currentProgram;(pe===void 0||pe.isReady())&&D.delete(_e)}),D.size===0){U(f);return}setTimeout(le,10)}je.get("KHR_parallel_shader_compile")!==null?le():setTimeout(le,10)})};let Wn=null;function Ga(f){Wn&&Wn(f)}function gi(){$t.stop()}function vi(){$t.start()}const $t=new Aa;$t.setAnimationLoop(Ga),typeof self<"u"&&$t.setContext(self),this.setAnimationLoop=function(f){Wn=f,Q.setAnimationLoop(f),f===null?$t.stop():$t.start()},Q.addEventListener("sessionstart",gi),Q.addEventListener("sessionend",vi),this.render=function(f,b){if(b!==void 0&&b.isCamera!==!0){Je("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(F===!0)return;K!==null&&K.renderStart(f,b);const O=Q.enabled===!0&&Q.isPresenting===!0,D=X!==null&&(fe===null||O)&&X.begin(y,fe);if(f.matrixWorldAutoUpdate===!0&&f.updateMatrixWorld(),b.parent===null&&b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),Q.enabled===!0&&Q.isPresenting===!0&&(X===null||X.isCompositing()===!1)&&(Q.cameraAutoUpdate===!0&&Q.updateCamera(b),b=Q.getCamera()),f.isScene===!0&&f.onBeforeRender(y,f,b,fe),A=G.get(f,E.length),A.init(b),A.state.textureUnits=Ce.getTextureUnits(),E.push(A),et.multiplyMatrices(b.projectionMatrix,b.matrixWorldInverse),b.isArrayCamera?ut.setFromArrayCamera(b):ye.setFromProjectionMatrix(et,Li,b.reversedDepth),vt=this.localClippingEnabled,rt=H.init(this.clippingPlanes,vt),L=se.get(f,l.length),L.init(),l.push(L),this.info.render.frame++,Q.enabled===!0&&Q.isPresenting===!0){const _e=y.xr.getDepthSensingMesh();_e!==null&&zn(_e,b,-1/0,y.sortObjects)}zn(f,b,0,y.sortObjects),L.finish(),K!==null&&K.updateLights(A.state.lightsArray),y.sortObjects===!0&&L.sort(Ie,gt),Rt=Q.enabled===!1||Q.isPresenting===!1||Q.hasDepthSensing()===!1,Rt&&x.addToRenderList(L,f),this.info.autoReset===!0&&this.info.reset(),rt===!0&&H.beginShadows();const U=A.state.shadowsArray;if(re.render(U,f,b),rt===!0&&H.endShadows(),(D&&X.hasRenderPass())===!1){const _e=L.opaque,oe=L.transmissive;if(A.setupLights(),b.isArrayCamera){const pe=b.cameras;if(oe.length>0)for(let Ee=0,Le=pe.length;Ee<Le;Ee++){const Oe=pe[Ee];Ei(_e,oe,f,Oe)}Rt&&x.render(f);for(let Ee=0,Le=pe.length;Ee<Le;Ee++){const Oe=pe[Ee];Si(L,f,Oe,Oe.viewport)}}else oe.length>0&&Ei(_e,oe,f,b),Rt&&x.render(f),Si(L,f,b)}fe!==null&&V===0&&(Ce.updateMultisampleRenderTarget(fe),Ce.updateRenderTargetMipmap(fe)),D&&X.end(y),f.isScene===!0&&f.onAfterRender(y,f,b),ne.resetDefaultState(),q=-1,J=null,E.pop(),E.length>0?(A=E[E.length-1],Ce.setTextureUnits(A.state.textureUnits),rt===!0&&H.setGlobalState(y.clippingPlanes,A.state.camera)):A=null,l.pop(),l.length>0?L=l[l.length-1]:L=null,K!==null&&K.renderEnd()};function zn(f,b,O,D){if(f.visible===!1)return;if(f.layers.test(b.layers)){if(f.isGroup)O=f.renderOrder;else if(f.isLOD)f.autoUpdate===!0&&f.update(b);else if(f.isLight)A.pushLight(f),f.castShadow&&A.pushShadow(f);else if(f.isSprite){const _e=b.isArrayCamera?ut:ye;if(!f.frustumCulled||f.intersectsFrustum(_e)){D&&lt.setFromMatrixPosition(f.matrixWorld).applyMatrix4(et);const oe=$.update(f),pe=f.material;pe.visible&&L.push(f,oe,pe,O,lt.z,null,b)}}else if(f.isMesh||f.isLine||f.isPoints){const _e=b.isArrayCamera?ut:ye;if(!f.frustumCulled||f.intersectsFrustum(_e)){const oe=$.update(f),pe=f.material;if(D&&(f.boundingSphere!==void 0?(f.boundingSphere===null&&f.computeBoundingSphere(),lt.copy(f.boundingSphere.center)):(oe.boundingSphere===null&&oe.computeBoundingSphere(),lt.copy(oe.boundingSphere.center)),lt.applyMatrix4(f.matrixWorld).applyMatrix4(et)),Array.isArray(pe)){const Ee=oe.groups;for(let Le=0,Oe=Ee.length;Le<Oe;Le++){const ge=Ee[Le],Fe=pe[ge.materialIndex];Fe&&Fe.visible&&L.push(f,oe,Fe,O,lt.z,ge,b)}}else pe.visible&&L.push(f,oe,pe,O,lt.z,null,b)}}}const le=f.children;for(let _e=0,oe=le.length;_e<oe;_e++)zn(le[_e],b,O,D)}function Si(f,b,O,D){const{opaque:U,transmissive:le,transparent:_e}=f;A.setupLightsView(O),rt===!0&&H.setGlobalState(y.clippingPlanes,O),D&&ce.viewport(ie.copy(D)),U.length>0&&Cn(U,b,O),le.length>0&&Cn(le,b,O),_e.length>0&&Cn(_e,b,O),ce.buffers.depth.setTest(!0),ce.buffers.depth.setMask(!0),ce.buffers.color.setMask(!0),ce.setPolygonOffset(!1)}function Ei(f,b,O,D){if((O.isScene===!0?O.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[D.id]===void 0){const ge=je.has("EXT_color_buffer_half_float")||je.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[D.id]=new Ft(1,1,{generateMipmaps:!0,type:ge?Wt:yt,minFilter:Ht,samples:Math.max(4,Qe.samples),stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:$e.workingColorSpace})}const le=A.state.transmissionRenderTarget[D.id],_e=D.viewport||ie;le.setSize(_e.z*y.transmissionResolutionScale,_e.w*y.transmissionResolutionScale);const oe=y.getRenderTarget(),pe=y.getActiveCubeFace(),Ee=y.getActiveMipmapLevel();y.setRenderTarget(le),y.getClearColor(W),he=y.getClearAlpha(),he<1&&y.setClearColor(16777215,.5),y.clear(),Rt&&x.render(O);const Le=y.toneMapping;y.toneMapping=kt;const Oe=D.viewport;if(D.viewport!==void 0&&(D.viewport=void 0),A.setupLightsView(D),rt===!0&&H.setGlobalState(y.clippingPlanes,D),Cn(f,O,D),Ce.updateMultisampleRenderTarget(le),Ce.updateRenderTargetMipmap(le),je.has("WEBGL_multisampled_render_to_texture")===!1){let ge=!1;for(let Fe=0,it=b.length;Fe<it;Fe++){const qe=b[Fe],{object:Ke,geometry:pt,material:ve,group:_t}=qe;if(ve.side===Ot&&Ke.layers.test(D.layers)){const Ve=ve.side;ve.side=xt,ve.needsUpdate=!0,Mi(Ke,O,D,pt,ve,_t),ve.side=Ve,ve.needsUpdate=!0,ge=!0}}ge===!0&&(Ce.updateMultisampleRenderTarget(le),Ce.updateRenderTargetMipmap(le))}y.setRenderTarget(oe,pe,Ee),y.setClearColor(W,he),Oe!==void 0&&(D.viewport=Oe),y.toneMapping=Le}function Cn(f,b,O){const D=b.isScene===!0?b.overrideMaterial:null;for(let U=0,le=f.length;U<le;U++){const _e=f[U],{object:oe,geometry:pe,group:Ee}=_e;let Le=_e.material;Le.allowOverride===!0&&D!==null&&(Le=D),oe.layers.test(O.layers)&&Mi(oe,b,O,pe,Le,Ee)}}function Mi(f,b,O,D,U,le){K!==null&&U.isNodeMaterial&&K.setObject(f,U),f.onBeforeRender(y,b,O,D,U,le),f.modelViewMatrix.multiplyMatrices(O.matrixWorldInverse,f.matrixWorld),f.normalMatrix.getNormalMatrix(f.modelViewMatrix),U.onBeforeRender(y,b,O,D,f,le),U.transparent===!0&&U.side===Ot&&U.forceSinglePass===!1?(U.side=xt,U.needsUpdate=!0,y.renderBufferDirect(O,b,D,U,f,le),U.side=sn,U.needsUpdate=!0,y.renderBufferDirect(O,b,D,U,f,le),U.side=Ot):y.renderBufferDirect(O,b,D,U,f,le),f.onAfterRender(y,b,O,D,U,le)}function xi(f){let b=0;for(const O of f)O.texture!==null&&b++;return b}function dn(f,b,O){b.isScene!==!0&&(b=Tt);const D=Te.get(f),U=A.state.lights,le=A.state.shadowsArray,_e=U.state.version,oe=z.getParameters(f,U.state,le,b,O,A.state.lightProbeGridArray),pe=z.getProgramCacheKey(oe);let Ee=D.programs;D.environment=f.isMeshStandardMaterial||f.isMeshLambertMaterial||f.isMeshPhongMaterial?b.environment:null,D.fog=b.fog;const Le=f.isMeshStandardMaterial||f.isMeshLambertMaterial&&!f.envMap||f.isMeshPhongMaterial&&!f.envMap;D.envMap=S.get(f.envMap||D.environment,Le),D.envMapRotation=D.environment!==null&&f.envMap===null?b.environmentRotation:f.envMapRotation,Ee===void 0&&(f.addEventListener("dispose",We),Ee=new Map,D.programs=Ee,D.programVariants=new Map);let Oe=Ee.get(pe);if(Oe!==void 0){if(D.currentProgram===Oe&&D.lightsStateVersion===_e)return Ri(f,oe),Oe}else oe.uniforms=z.getUniforms(f),K!==null&&f.isNodeMaterial&&K.build(f,O,oe),f.onBeforeCompile(oe,y),Oe=z.acquireProgram(oe,pe),Ee.set(pe,Oe),D.uniforms=oe.uniforms;const ge=D.uniforms;return(!f.isShaderMaterial&&!f.isRawShaderMaterial||f.clipping===!0)&&(ge.clippingPlanes=H.uniform),Ri(f,oe),D.needsLights=Wa(f),D.lightsStateVersion=_e,D.needsLights&&(ge.ambientLightColor.value=U.state.ambient,ge.lightProbe.value=U.state.probe,ge.sunLights.value=U.state.sun,ge.sunLightShadows.value=U.state.sunShadow,ge.directionalLights.value=U.state.directional,ge.directionalLightShadows.value=U.state.directionalShadow,ge.spotLights.value=U.state.spot,ge.spotLightShadows.value=U.state.spotShadow,ge.rectAreaLights.value=U.state.rectArea,ge.ltc_1.value=U.state.rectAreaLTC1,ge.ltc_2.value=U.state.rectAreaLTC2,ge.pointLights.value=U.state.point,ge.pointLightShadows.value=U.state.pointShadow,ge.hemisphereLights.value=U.state.hemi,ge.sunShadowMatrix.value=U.state.sunShadowMatrix,ge.sunShadowCascade.value=U.state.sunShadowCascade,ge.directionalShadowMatrix.value=U.state.directionalShadowMatrix,ge.spotLightMatrix.value=U.state.spotLightMatrix,ge.spotLightMap.value=U.state.spotLightMap,ge.pointShadowMatrix.value=U.state.pointShadowMatrix),D.numLightProbeGrids=xi(A.state.lightProbeGridArray),D.currentProgram=Oe,D.uniformsList=null,Oe}function Ha(f,b,O,D,U){const le=Te.get(f),_e=le.currentProgram.id+","+D+","+U;let oe=le.programVariants.get(_e);return oe===void 0?(oe=dn(f,b,O),le.programVariants.set(_e,oe)):(le.currentProgram=oe,le.uniformsList=null,le.outputColorSpace=D,le.toneMapping=U),oe}function Ti(f){if(f.uniformsList===null){const b=f.currentProgram.getUniforms();f.uniformsList=yn.seqWithValue(b.seq,f.uniforms)}return f.uniformsList}function Ri(f,b){const O=Te.get(f);O.outputColorSpace=b.outputColorSpace,O.batching=b.batching,O.batchingColor=b.batchingColor,O.instancing=b.instancing,O.instancingColor=b.instancingColor,O.instancingMorph=b.instancingMorph,O.skinning=b.skinning,O.morphTargets=b.morphTargets,O.morphNormals=b.morphNormals,O.morphColors=b.morphColors,O.morphTargetsCount=b.morphTargetsCount,O.numClippingPlanes=b.numClippingPlanes,O.numIntersection=b.numClipIntersection,O.vertexAlphas=b.vertexAlphas,O.vertexTangents=b.vertexTangents,O.toneMapping=b.toneMapping}function Va(f,b,O,D,U){b.isScene!==!0&&(b=Tt),Ce.resetTextureUnits();const le=b.fog,_e=D.isMeshStandardMaterial||D.isMeshLambertMaterial||D.isMeshPhongMaterial?b.environment:null,oe=fe===null?y.outputColorSpace:fe.isXRRenderTarget===!0?fe.texture.colorSpace:$e.workingColorSpace,pe=D.isMeshStandardMaterial||D.isMeshLambertMaterial&&!D.envMap||D.isMeshPhongMaterial&&!D.envMap,Ee=S.get(D.envMap||_e,pe),Le=D.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,Oe=!!O.attributes.tangent&&(!!D.normalMap||D.anisotropy>0),ge=!!O.morphAttributes.position,Fe=!!O.morphAttributes.normal,it=!!O.morphAttributes.color;let qe=kt;D.toneMapped&&(fe===null||fe.isXRRenderTarget===!0)&&(qe=y.toneMapping);const Ke=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,pt=Ke!==void 0?Ke.length:0,ve=Te.get(D),_t=A.state.lights;if(rt===!0&&(vt===!0||f!==J)){const tt=f===J&&D.id===q;H.setState(D,f,tt)}let Ve=!1,jt=!1;D.version===ve.__version?ve.needsLights&&ve.lightsStateVersion!==_t.state.version||U.isBatchedMesh&&ve.batching===!1||!U.isBatchedMesh&&ve.batching===!0||U.isBatchedMesh&&ve.batchingColor===!0&&U._colorsTexture===null||U.isBatchedMesh&&ve.batchingColor===!1&&U._colorsTexture!==null||U.isInstancedMesh&&ve.instancing===!1||!U.isInstancedMesh&&ve.instancing===!0||U.isSkinnedMesh&&ve.skinning===!1||!U.isSkinnedMesh&&ve.skinning===!0||U.isInstancedMesh&&ve.instancingColor===!0&&U.instanceColor===null||U.isInstancedMesh&&ve.instancingColor===!1&&U.instanceColor!==null||U.isInstancedMesh&&ve.instancingMorph===!0&&U.morphTexture===null||U.isInstancedMesh&&ve.instancingMorph===!1&&U.morphTexture!==null||ve.envMap!==Ee||D.fog===!0&&ve.fog!==le||ve.numClippingPlanes!==void 0&&(ve.numClippingPlanes!==H.numPlanes||ve.numIntersection!==H.numIntersection)||ve.vertexAlphas!==Le||ve.vertexTangents!==Oe||ve.morphTargets!==ge||ve.morphNormals!==Fe||ve.morphColors!==it||ve.morphTargetsCount!==pt||ve.numLightProbeGrids!==xi(A.state.lightProbeGridArray)?Ve=!0:(ve.outputColorSpace!==oe||ve.toneMapping!==qe)&&(jt=!0):(Ve=!0,ve.__version=D.version);let ht=ve.currentProgram;(Ve===!0||jt===!0)&&(ht=jt===!0?Ha(D,b,U,oe,qe):dn(D,b,U),K&&D.isNodeMaterial&&K.onUpdateProgram(D,ht,ve));let Ln=!1,Xt=!1,Qt=!1;const He=ht.getUniforms(),dt=ve.uniforms;if(ce.useProgram(ht.program)&&(Ln=!0,Xt=!0,Qt=!0),D.id!==q&&(q=D.id,Xt=!0),Ln||J!==f){ce.buffers.depth.getReversed()&&f.reversedDepth!==!0&&(f._reversedDepth=!0,f.updateProjectionMatrix()),He.setValue(C,"projectionMatrix",f.projectionMatrix),He.setValue(C,"viewMatrix",f.matrixWorldInverse);const ft=He.map.cameraPosition;ft!==void 0&&ft.setValue(C,Nt.setFromMatrixPosition(f.matrixWorld)),Qe.logarithmicDepthBuffer&&He.setValue(C,"logDepthBufFC",2/(Math.log(f.far+1)/Math.LN2)),(D.isMeshPhongMaterial||D.isMeshToonMaterial||D.isMeshLambertMaterial||D.isMeshBasicMaterial||D.isMeshStandardMaterial||D.isShaderMaterial)&&He.setValue(C,"isOrthographic",f.isOrthographicCamera===!0),J!==f&&(J=f,Xt=!0,Qt=!0)}if(ve.needsLights&&(_t.state.sunShadowMap.length>0&&He.setValue(C,"sunShadowMap",_t.state.sunShadowMap,Ce),_t.state.directionalShadowMap.length>0&&He.setValue(C,"directionalShadowMap",_t.state.directionalShadowMap,Ce),_t.state.spotShadowMap.length>0&&He.setValue(C,"spotShadowMap",_t.state.spotShadowMap,Ce),_t.state.pointShadowMap.length>0&&He.setValue(C,"pointShadowMap",_t.state.pointShadowMap,Ce)),U.isSkinnedMesh){He.setOptional(C,U,"bindMatrix"),He.setOptional(C,U,"bindMatrixInverse");const tt=U.skeleton;tt&&(tt.boneTexture===null&&tt.computeBoneTexture(),He.setValue(C,"boneTexture",tt.boneTexture,Ce))}U.isBatchedMesh&&(He.setOptional(C,U,"batchingTexture"),He.setValue(C,"batchingTexture",U._matricesTexture,Ce),He.setOptional(C,U,"batchingIdTexture"),He.setValue(C,"batchingIdTexture",U._indirectTexture,Ce),He.setOptional(C,U,"batchingColorTexture"),U._colorsTexture!==null&&He.setValue(C,"batchingColorTexture",U._colorsTexture,Ce));const Lt=O.morphAttributes;if((Lt.position!==void 0||Lt.normal!==void 0||Lt.color!==void 0)&&k.update(U,O,ht),(Xt||ve.receiveShadow!==U.receiveShadow)&&(ve.receiveShadow=U.receiveShadow,He.setValue(C,"receiveShadow",U.receiveShadow)),(D.isMeshStandardMaterial||D.isMeshLambertMaterial||D.isMeshPhongMaterial)&&D.envMap===null&&b.environment!==null&&(dt.envMapIntensity.value=b.environmentIntensity),dt.dfgLUT!==void 0&&(dt.dfgLUT.value=xd()),Xt){if(He.setValue(C,"toneMappingExposure",y.toneMappingExposure),ve.needsLights&&ka(dt,Qt),le&&D.fog===!0&&te.refreshFogUniforms(dt,le),te.refreshMaterialUniforms(dt,D,me,Ae,A.state.transmissionRenderTarget[f.id]),ve.needsLights&&ve.numLightProbeGrids>0){const tt=R;let ft=0;for(const Gt of A.state.lightProbeGridArray)Gt.texture!==null&&(tt.textures[ft]=Gt.texture,tt.min[ft]=Gt.boundingBox.min,tt.max[ft]=Gt.boundingBox.max,tt.resolution[ft]=Gt.resolution,ft++);for(const Gt in tt)tt[Gt].length=ft;dt.probesSH.value=tt.textures,dt.probesMin.value=tt.min,dt.probesMax.value=tt.max,dt.probesResolution.value=tt.resolution}yn.upload(C,Ti(ve),dt,Ce)}if(D.isShaderMaterial&&D.uniformsNeedUpdate===!0&&(yn.upload(C,Ti(ve),dt,Ce),D.uniformsNeedUpdate=!1),D.isSpriteMaterial&&He.setValue(C,"center",U.center),He.setValue(C,"modelViewMatrix",U.modelViewMatrix),He.setValue(C,"normalMatrix",U.normalMatrix),He.setValue(C,"modelMatrix",U.matrixWorld),D.uniformsGroups!==void 0){const tt=D.uniformsGroups;for(let ft=0,Gt=tt.length;ft<Gt;ft++){const bi=tt[ft];Me.update(bi,ht),Me.bind(bi,ht)}}return ht}function ka(f,b){f.ambientLightColor.needsUpdate=b,f.lightProbe.needsUpdate=b,f.sunLights.needsUpdate=b,f.sunLightShadows.needsUpdate=b,f.directionalLights.needsUpdate=b,f.directionalLightShadows.needsUpdate=b,f.pointLights.needsUpdate=b,f.pointLightShadows.needsUpdate=b,f.spotLights.needsUpdate=b,f.spotLightShadows.needsUpdate=b,f.rectAreaLights.needsUpdate=b,f.hemisphereLights.needsUpdate=b}function Wa(f){return f.isMeshLambertMaterial||f.isMeshToonMaterial||f.isMeshPhongMaterial||f.isMeshStandardMaterial||f.isShadowMaterial||f.isShaderMaterial&&f.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return fe},this.setRenderTargetTextures=function(f,b,O){const D=Te.get(f);D.__autoAllocateDepthBuffer=f.resolveDepthBuffer===!1,D.__autoAllocateDepthBuffer===!1&&(D.__useRenderToTexture=!1),Te.get(f.texture).__webglTexture=b,Te.get(f.depthTexture).__webglTexture=D.__autoAllocateDepthBuffer?void 0:O,D.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(f,b){const O=Te.get(f);O.__webglFramebuffer=b,O.__useDefaultFramebuffer=b===void 0},this.setRenderTarget=function(f,b=0,O=0){fe=f,Y=b,V=O;let D=null,U=!1,le=!1;if(f){const oe=Te.get(f);if(oe.__useDefaultFramebuffer!==void 0){ce.bindFramebuffer(C.FRAMEBUFFER,oe.__webglFramebuffer),ie.copy(f.viewport),Re.copy(f.scissor),Ue=f.scissorTest,ce.viewport(ie),ce.scissor(Re),ce.setScissorTest(Ue),q=-1;return}else if(oe.__webglFramebuffer===void 0)Ce.setupRenderTarget(f);else if(oe.__hasExternalTextures)Ce.rebindTextures(f,Te.get(f.texture).__webglTexture,Te.get(f.depthTexture).__webglTexture);else if(f.depthBuffer){const Le=f.depthTexture;if(oe.__boundDepthTexture!==Le){if(Le!==null&&Te.has(Le)&&(f.width!==Le.image.width||f.height!==Le.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ce.setupDepthRenderbuffer(f)}}const pe=f.texture;(pe.isData3DTexture||pe.isDataArrayTexture||pe.isCompressedArrayTexture)&&(le=!0);const Ee=Te.get(f).__webglFramebuffer;f.isWebGLCubeRenderTarget?(Array.isArray(Ee[b])?D=Ee[b][O]:D=Ee[b],U=!0):f.samples>0&&Ce.useMultisampledRTT(f)===!1?D=Te.get(f).__webglMultisampledFramebuffer:Array.isArray(Ee)?D=Ee[O]:D=Ee,ie.copy(f.viewport),Re.copy(f.scissor),Ue=f.scissorTest}else ie.copy(be).multiplyScalar(me).floor(),Re.copy(Ze).multiplyScalar(me).floor(),Ue=Xe;if(O!==0&&(D=Z),ce.bindFramebuffer(C.FRAMEBUFFER,D)&&ce.drawBuffers(f,D),ce.viewport(ie),ce.scissor(Re),ce.setScissorTest(Ue),U){const oe=Te.get(f.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_CUBE_MAP_POSITIVE_X+b,oe.__webglTexture,O)}else if(le){const oe=b;for(let pe=0;pe<f.textures.length;pe++){const Ee=Te.get(f.textures[pe]);C.framebufferTextureLayer(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0+pe,Ee.__webglTexture,O,oe)}}else if(f!==null&&O!==0){const oe=Te.get(f.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,oe.__webglTexture,O)}q=-1};function Ai(f){const b=Te.get(f);return(b.__readFormat!==f.format||b.__readType!==f.type)&&(b.__readFormat=f.format,b.__readType=f.type,b.__formatReadable=Qe.textureFormatReadable(f.format),b.__typeReadable=Qe.textureTypeReadable(f.type)),b}this.readRenderTargetPixels=function(f,b,O,D,U,le,_e,oe=0){if(!(f&&f.isWebGLRenderTarget)){Je("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let pe=Te.get(f).__webglFramebuffer;if(f.isWebGLCubeRenderTarget&&_e!==void 0&&(pe=pe[_e],Array.isArray(pe)&&(pe=pe[0])),pe){ce.bindFramebuffer(C.FRAMEBUFFER,pe);try{const Ee=f.textures[oe],Le=Ee.format,Oe=Ee.type;f.textures.length>1&&C.readBuffer(C.COLOR_ATTACHMENT0+oe);const ge=Ai(Ee);if(ge.__formatReadable===!1){Je("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ge.__typeReadable===!1){Je("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}b>=0&&b<=f.width-D&&O>=0&&O<=f.height-U&&C.readPixels(b,O,D,U,ee.convert(Le),ee.convert(Oe),le)}finally{const Ee=fe!==null?Te.get(fe).__webglFramebuffer:null;ce.bindFramebuffer(C.FRAMEBUFFER,Ee)}}},this.readRenderTargetPixelsAsync=async function(f,b,O,D,U,le,_e,oe=0){if(!(f&&f.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let pe=Te.get(f).__webglFramebuffer;if(f.isWebGLCubeRenderTarget&&_e!==void 0&&(pe=pe[_e],Array.isArray(pe)&&(pe=pe[0])),pe)if(b>=0&&b<=f.width-D&&O>=0&&O<=f.height-U){ce.bindFramebuffer(C.FRAMEBUFFER,pe);const Ee=f.textures[oe],Le=Ee.format,Oe=Ee.type;f.textures.length>1&&C.readBuffer(C.COLOR_ATTACHMENT0+oe);const ge=Ai(Ee);if(ge.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ge.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Fe=C.createBuffer();C.bindBuffer(C.PIXEL_PACK_BUFFER,Fe),C.bufferData(C.PIXEL_PACK_BUFFER,le.byteLength,C.STREAM_READ),C.readPixels(b,O,D,U,ee.convert(Le),ee.convert(Oe),0),C.bindBuffer(C.PIXEL_PACK_BUFFER,null);const it=fe!==null?Te.get(fe).__webglFramebuffer:null;ce.bindFramebuffer(C.FRAMEBUFFER,it);const qe=C.fenceSync(C.SYNC_GPU_COMMANDS_COMPLETE,0);return C.flush(),await qa(C,qe,4),C.bindBuffer(C.PIXEL_PACK_BUFFER,Fe),C.getBufferSubData(C.PIXEL_PACK_BUFFER,0,le),C.bindBuffer(C.PIXEL_PACK_BUFFER,null),C.deleteBuffer(Fe),C.deleteSync(qe),le}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(f,b=null,O=0){const D=Math.pow(2,-O),U=Math.floor(f.image.width*D),le=Math.floor(f.image.height*D),_e=b!==null?b.x:0,oe=b!==null?b.y:0;Ce.setTexture2D(f,0),C.copyTexSubImage2D(C.TEXTURE_2D,O,0,0,_e,oe,U,le),ce.unbindTexture()},this.copyTextureToTexture=function(f,b,O=null,D=null,U=0,le=0){let _e,oe,pe,Ee,Le,Oe,ge,Fe,it;const qe=f.isCompressedTexture?f.mipmaps[le]:f.image;if(O!==null)_e=O.max.x-O.min.x,oe=O.max.y-O.min.y,pe=O.isBox3?O.max.z-O.min.z:1,Ee=O.min.x,Le=O.min.y,Oe=O.isBox3?O.min.z:0;else{const He=Math.pow(2,-U);_e=Math.floor(qe.width*He),oe=Math.floor(qe.height*He),f.isDataArrayTexture?pe=qe.depth:f.isData3DTexture?pe=Math.floor(qe.depth*He):pe=1,Ee=0,Le=0,Oe=0}D!==null?(ge=D.x,Fe=D.y,it=D.z):(ge=0,Fe=0,it=0);const Ke=ee.convert(b.format),pt=ee.convert(b.type);let ve;b.isData3DTexture?(Ce.setTexture3D(b,0),ve=C.TEXTURE_3D):b.isDataArrayTexture||b.isCompressedArrayTexture?(Ce.setTexture2DArray(b,0),ve=C.TEXTURE_2D_ARRAY):(Ce.setTexture2D(b,0),ve=C.TEXTURE_2D),ce.activeTexture(C.TEXTURE0),ce.pixelStorei(C.UNPACK_FLIP_Y_WEBGL,b.flipY),ce.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),ce.pixelStorei(C.UNPACK_ALIGNMENT,b.unpackAlignment);const _t=ce.getParameter(C.UNPACK_ROW_LENGTH),Ve=ce.getParameter(C.UNPACK_IMAGE_HEIGHT),jt=ce.getParameter(C.UNPACK_SKIP_PIXELS),ht=ce.getParameter(C.UNPACK_SKIP_ROWS),Ln=ce.getParameter(C.UNPACK_SKIP_IMAGES);ce.pixelStorei(C.UNPACK_ROW_LENGTH,qe.width),ce.pixelStorei(C.UNPACK_IMAGE_HEIGHT,qe.height),ce.pixelStorei(C.UNPACK_SKIP_PIXELS,Ee),ce.pixelStorei(C.UNPACK_SKIP_ROWS,Le),ce.pixelStorei(C.UNPACK_SKIP_IMAGES,Oe);const Xt=f.isDataArrayTexture||f.isData3DTexture,Qt=b.isDataArrayTexture||b.isData3DTexture;if(f.isDepthTexture){const He=Te.get(f),dt=Te.get(b),Lt=Te.get(He.__renderTarget),tt=Te.get(dt.__renderTarget);ce.bindFramebuffer(C.READ_FRAMEBUFFER,Lt.__webglFramebuffer),ce.bindFramebuffer(C.DRAW_FRAMEBUFFER,tt.__webglFramebuffer);for(let ft=0;ft<pe;ft++)Xt&&(C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,Te.get(f).__webglTexture,U,Oe+ft),C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,Te.get(b).__webglTexture,le,it+ft)),C.blitFramebuffer(Ee,Le,Ee+_e,Le+oe,ge,Fe,ge+_e,Fe+oe,C.DEPTH_BUFFER_BIT,C.NEAREST);ce.bindFramebuffer(C.READ_FRAMEBUFFER,null),ce.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else if(U!==0||f.isRenderTargetTexture||Te.has(f)){const He=Te.get(f),dt=Te.get(b);ce.bindFramebuffer(C.READ_FRAMEBUFFER,w),ce.bindFramebuffer(C.DRAW_FRAMEBUFFER,j);for(let Lt=0;Lt<pe;Lt++)Xt?C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,He.__webglTexture,U,Oe+Lt):C.framebufferTexture2D(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,He.__webglTexture,U),Qt?C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,dt.__webglTexture,le,it+Lt):C.framebufferTexture2D(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,dt.__webglTexture,le),U!==0?C.blitFramebuffer(Ee,Le,Ee+_e,Le+oe,ge,Fe,ge+_e,Fe+oe,C.COLOR_BUFFER_BIT,C.NEAREST):Qt?C.copyTexSubImage3D(ve,le,ge,Fe,it+Lt,Ee,Le,_e,oe):C.copyTexSubImage2D(ve,le,ge,Fe,Ee,Le,_e,oe);ce.bindFramebuffer(C.READ_FRAMEBUFFER,null),ce.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else Qt?f.isDataTexture||f.isData3DTexture?C.texSubImage3D(ve,le,ge,Fe,it,_e,oe,pe,Ke,pt,qe.data):b.isCompressedArrayTexture?C.compressedTexSubImage3D(ve,le,ge,Fe,it,_e,oe,pe,Ke,qe.data):C.texSubImage3D(ve,le,ge,Fe,it,_e,oe,pe,Ke,pt,qe):f.isDataTexture?C.texSubImage2D(C.TEXTURE_2D,le,ge,Fe,_e,oe,Ke,pt,qe.data):f.isCompressedTexture?C.compressedTexSubImage2D(C.TEXTURE_2D,le,ge,Fe,qe.width,qe.height,Ke,qe.data):C.texSubImage2D(C.TEXTURE_2D,le,ge,Fe,_e,oe,Ke,pt,qe);ce.pixelStorei(C.UNPACK_ROW_LENGTH,_t),ce.pixelStorei(C.UNPACK_IMAGE_HEIGHT,Ve),ce.pixelStorei(C.UNPACK_SKIP_PIXELS,jt),ce.pixelStorei(C.UNPACK_SKIP_ROWS,ht),ce.pixelStorei(C.UNPACK_SKIP_IMAGES,Ln),le===0&&b.generateMipmaps===!0&&b.mipmapsAutoUpdate===!0&&C.generateMipmap(ve),ce.unbindTexture()},this.initRenderTarget=function(f){Te.get(f).__webglFramebuffer===void 0&&Ce.setupRenderTarget(f)},this.initTexture=function(f){f.isCubeTexture?Ce.setTextureCube(f,0):f.isData3DTexture?Ce.setTexture3D(f,0):f.isDataArrayTexture||f.isCompressedArrayTexture?Ce.setTexture2DArray(f,0):Ce.setTexture2D(f,0),ce.unbindTexture()},this.resetState=function(){Y=0,V=0,fe=null,ce.reset(),ne.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Li}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(n){this._outputColorSpace=n;const t=this.getContext();t.drawingBufferColorSpace=$e._getDrawingBufferColorSpace(n),t.unpackColorSpace=$e._getUnpackColorSpace()}}function op(e,n=!1){const t=e[0].index!==null,i=new Set(Object.keys(e[0].attributes)),r=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,u=new An;u.morphTargetsRelative=s;let p=0;for(let _=0;_<e.length;++_){const g=e[_];let m=0,v=0;if(t!==(g.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const M in g.attributes){if(!i.has(M))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+'. All geometries must have compatible attributes; make sure "'+M+'" attribute exists among all geometries, or in none of them.'),null;a[M]===void 0&&(a[M]=[]),a[M].push(g.attributes[M]),m++}if(m!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+". Make sure all geometries have the same number of attributes."),null;if(s!==g.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const M in g.morphAttributes){if(!r.has(M))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+".  .morphAttributes must be consistent throughout all geometries."),null;if(g.morphAttributes[M].length!==e[0].morphAttributes[M].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+'. All geometries must have the same number of morph targets for the "'+M+'" morph attribute.'),null;o[M]===void 0&&(o[M]=[]),o[M].push(g.morphAttributes[M]),v++}if(v!==r.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+". Make sure all geometries have the same number of morph attributes."),null;if(n){let M;if(t)M=g.index.count;else if(g.attributes.position!==void 0)M=g.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+". The geometry must have either an index or a position attribute"),null;u.addGroup(p,M,_),p+=M}}if(t){let _=0;const g=[];for(let m=0;m<e.length;++m){const v=e[m].index;for(let M=0;M<v.count;++M)g.push(v.getX(M)+_);_+=e[m].attributes.position.count}u.setIndex(g)}for(const _ in a){const g=Gr(a[_]);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+_+" attribute."),null;u.setAttribute(_,g)}for(const _ in o){const g=o[_][0].length;if(g!==0){u.morphAttributes=u.morphAttributes||{},u.morphAttributes[_]=[];for(let m=0;m<g;++m){const v=[];for(let N=0;N<o[_].length;++N)v.push(o[_][N][m]);const M=Gr(v);if(!M)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+_+" morphAttribute."),null;u.morphAttributes[_].push(M)}}}return u}function Gr(e){let n,t,i,r=-1,a=0;for(let p=0;p<e.length;++p){const _=e[p];if(n===void 0&&(n=_.array.constructor),n!==_.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=_.itemSize),t!==_.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=_.normalized),i!==_.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=_.gpuType),r!==_.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;a+=_.count*t}const o=new n(a),s=new En(o,t,i);let u=0;for(let p=0;p<e.length;++p){const _=e[p];if(_.isInterleavedBufferAttribute){const g=u/t;for(let m=0,v=_.count;m<v;m++)for(let M=0;M<t;M++){const N=_.getComponent(m,M);s.setComponent(m+g,M,N)}}else o.set(_.array,u);u+=_.count*t}return r!==void 0&&(s.gpuType=r),s}function Hr(e,n){if(n===rs)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),e;if(n===fi||n===Sa){let t=e.getIndex();if(t===null){const a=[],o=e.getAttribute("position");if(o!==void 0){for(let s=0;s<o.count;s++)a.push(s);e.setIndex(a),t=e.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),e}const i=t.count-2,r=[];if(n===fi)for(let a=1;a<=i;a++)r.push(t.getX(0)),r.push(t.getX(a)),r.push(t.getX(a+1));else for(let a=0;a<i;a++)a%2===0?(r.push(t.getX(a)),r.push(t.getX(a+1)),r.push(t.getX(a+2))):(r.push(t.getX(a+2)),r.push(t.getX(a+1)),r.push(t.getX(a)));return r.length/3!==i&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),e.setIndex(r),e.clearGroups(),e}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",n),e}function Td(e){const n=new Map,t=new Map,i=e.clone();return Oa(e,i,function(r,a){n.set(a,r),t.set(r,a)}),i.traverse(function(r){if(!r.isSkinnedMesh)return;const a=r,o=n.get(r),s=o.skeleton.bones;a.skeleton=o.skeleton.clone(),a.bindMatrix.copy(o.bindMatrix),a.skeleton.bones=s.map(function(u){return t.get(u)}),a.bind(a.skeleton,a.bindMatrix)}),i}function Oa(e,n,t){t(e,n);for(let i=0;i<e.children.length;i++)Oa(e.children[i],n.children[i],t)}class sp extends as{constructor(n){super(n),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Ld(t)}),this.register(function(t){return new Pd(t)}),this.register(function(t){return new wd(t)}),this.register(function(t){return new Gd(t)}),this.register(function(t){return new Hd(t)}),this.register(function(t){return new Vd(t)}),this.register(function(t){return new Dd(t)}),this.register(function(t){return new Id(t)}),this.register(function(t){return new Ud(t)}),this.register(function(t){return new yd(t)}),this.register(function(t){return new Cd(t)}),this.register(function(t){return new Od(t)}),this.register(function(t){return new Nd(t)}),this.register(function(t){return new Bd(t)}),this.register(function(t){return new Fd(t)}),this.register(function(t){return new Ad(t)}),this.register(function(t){return new Vr(t,De.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Vr(t,De.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new kd(t)})}load(n,t,i,r){const a=this;let o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){const p=Mn.extractUrlBase(n);o=Mn.resolveURL(p,this.path)}else o=Mn.extractUrlBase(n);this.manager.itemStart(n);const s=function(p){r?r(p):console.error(p),a.manager.itemError(n),a.manager.itemEnd(n)},u=new Ea(this.manager);u.setPriority(this.priority),u.setCache(this.cache),u.setPath(this.path),u.setResponseType("arraybuffer"),u.setRequestHeader(this.requestHeader),u.setWithCredentials(this.withCredentials),u.load(n,function(p){try{a.parse(p,o,function(_){t(_),a.manager.itemEnd(n)},s)}catch(_){s(_)}},i,s)}setDRACOLoader(n){return this.dracoLoader=n,this}setKTX2Loader(n){return this.ktx2Loader=n,this}setMeshoptDecoder(n){return this.meshoptDecoder=n,this}register(n){return this.pluginCallbacks.indexOf(n)===-1&&this.pluginCallbacks.push(n),this}unregister(n){return this.pluginCallbacks.indexOf(n)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(n),1),this}parse(n,t,i,r){let a;const o={},s={},u=new TextDecoder;if(typeof n=="string")a=JSON.parse(n);else if(n instanceof ArrayBuffer)if(u.decode(new Uint8Array(n,0,4))===Fa){try{o[De.KHR_BINARY_GLTF]=new Wd(n)}catch(g){r&&r(g);return}a=JSON.parse(o[De.KHR_BINARY_GLTF].content)}else a=JSON.parse(u.decode(n));else a=n;if(a.asset===void 0||a.asset.version[0]<2){r&&r(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const p=new np(a,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});p.fileLoader.setRequestHeader(this.requestHeader);for(let _=0;_<this.pluginCallbacks.length;_++){const g=this.pluginCallbacks[_](p);g.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),s[g.name]=g,o[g.name]=!0}if(a.extensionsUsed)for(let _=0;_<a.extensionsUsed.length;++_){const g=a.extensionsUsed[_],m=a.extensionsRequired||[];switch(g){case De.KHR_MATERIALS_UNLIT:o[g]=new bd;break;case De.KHR_DRACO_MESH_COMPRESSION:o[g]=new zd(a,this.dracoLoader);break;case De.KHR_TEXTURE_TRANSFORM:o[g]=new Xd;break;case De.KHR_MESH_QUANTIZATION:o[g]=new Kd;break;default:m.indexOf(g)>=0&&s[g]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+g+'".')}}p.setExtensions(o),p.setPlugins(s),p.parse(i,r)}parseAsync(n,t){const i=this;return new Promise(function(r,a){i.parse(n,t,r,a)})}}function Rd(){let e={};return{get:function(n){return e[n]},add:function(n,t){e[n]=t},remove:function(n){delete e[n]},removeAll:function(){e={}}}}function nt(e,n,t){const i=e.json.materials[n];return i.extensions&&i.extensions[t]?i.extensions[t]:null}const De={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class Ad{constructor(n){this.parser=n,this.name=De.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const n=this.parser,t=this.parser.json.nodes||[];for(let i=0,r=t.length;i<r;i++){const a=t[i];a.extensions&&a.extensions[this.name]&&a.extensions[this.name].light!==void 0&&n._addNodeRef(this.cache,a.extensions[this.name].light)}}_loadLight(n){const t=this.parser,i="light:"+n;let r=t.cache.get(i);if(r)return r;const a=t.json,u=((a.extensions&&a.extensions[this.name]||{}).lights||[])[n];let p;const _=new ke(16777215);u.color!==void 0&&_.setRGB(u.color[0],u.color[1],u.color[2],Pt);const g=u.range!==void 0?u.range:0;switch(u.type){case"directional":p=new ls(_),p.target.position.set(0,0,-1),p.add(p.target);break;case"point":p=new ss(_),p.distance=g;break;case"spot":p=new os(_),p.distance=g,u.spot=u.spot||{},u.spot.innerConeAngle=u.spot.innerConeAngle!==void 0?u.spot.innerConeAngle:0,u.spot.outerConeAngle=u.spot.outerConeAngle!==void 0?u.spot.outerConeAngle:Math.PI/4,p.angle=u.spot.outerConeAngle,p.penumbra=1-u.spot.innerConeAngle/u.spot.outerConeAngle,p.target.position.set(0,0,-1),p.add(p.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+u.type)}return p.position.set(0,0,0),It(p,u),u.intensity!==void 0&&(p.intensity=u.intensity),p.name=t.createUniqueName(u.name||"light_"+n),r=Promise.resolve(p),t.cache.add(i,r),r}getDependency(n,t){if(n==="light")return this._loadLight(t)}createNodeAttachment(n){const t=this,i=this.parser,a=i.json.nodes[n],s=(a.extensions&&a.extensions[this.name]||{}).light;return s===void 0?null:this._loadLight(s).then(function(u){return i._getNodeRef(t.cache,s,u)})}}class bd{constructor(){this.name=De.KHR_MATERIALS_UNLIT}getMaterialType(){return vn}extendParams(n,t,i){const r=[];n.color=new ke(1,1,1),n.opacity=1;const a=t.pbrMetallicRoughness;if(a){if(Array.isArray(a.baseColorFactor)){const o=a.baseColorFactor;n.color.setRGB(o[0],o[1],o[2],Pt),n.opacity=o[3]}a.baseColorTexture!==void 0&&r.push(i.assignTexture(n,"map",a.baseColorTexture,on))}return Promise.all(r)}}class Cd{constructor(n){this.parser=n,this.name=De.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(n,t){const i=nt(this.parser,n,this.name);return i===null||i.emissiveStrength!==void 0&&(t.emissiveIntensity=i.emissiveStrength),Promise.resolve()}}class Ld{constructor(n){this.parser=n,this.name=De.KHR_MATERIALS_CLEARCOAT}getMaterialType(n){return nt(this.parser,n,this.name)!==null?wt:null}extendMaterialParams(n,t){const i=nt(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];if(i.clearcoatFactor!==void 0&&(t.clearcoat=i.clearcoatFactor),i.clearcoatTexture!==void 0&&r.push(this.parser.assignTexture(t,"clearcoatMap",i.clearcoatTexture)),i.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=i.clearcoatRoughnessFactor),i.clearcoatRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",i.clearcoatRoughnessTexture)),i.clearcoatNormalTexture!==void 0&&(r.push(this.parser.assignTexture(t,"clearcoatNormalMap",i.clearcoatNormalTexture)),i.clearcoatNormalTexture.scale!==void 0)){const a=i.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new mt(a,a)}return Promise.all(r)}}class Pd{constructor(n){this.parser=n,this.name=De.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(n){return nt(this.parser,n,this.name)!==null?wt:null}extendMaterialParams(n,t){const i=nt(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];return t.diffuseRoughness=i.diffuseRoughnessFactor!==void 0?i.diffuseRoughnessFactor:0,i.diffuseRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,"diffuseRoughnessMap",i.diffuseRoughnessTexture)),Promise.all(r)}}class wd{constructor(n){this.parser=n,this.name=De.KHR_MATERIALS_DISPERSION}getMaterialType(n){return nt(this.parser,n,this.name)!==null?wt:null}extendMaterialParams(n,t){const i=nt(this.parser,n,this.name);return i===null||(t.dispersion=i.dispersion!==void 0?i.dispersion:0),Promise.resolve()}}class Nd{constructor(n){this.parser=n,this.name=De.KHR_MATERIALS_IRIDESCENCE}getMaterialType(n){return nt(this.parser,n,this.name)!==null?wt:null}extendMaterialParams(n,t){const i=nt(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];return i.iridescenceFactor!==void 0&&(t.iridescence=i.iridescenceFactor),i.iridescenceTexture!==void 0&&r.push(this.parser.assignTexture(t,"iridescenceMap",i.iridescenceTexture)),i.iridescenceIor!==void 0&&(t.iridescenceIOR=i.iridescenceIor),i.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=i.iridescenceThicknessMinimum),i.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=i.iridescenceThicknessMaximum),i.iridescenceThicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,"iridescenceThicknessMap",i.iridescenceThicknessTexture)),Promise.all(r)}}class Dd{constructor(n){this.parser=n,this.name=De.KHR_MATERIALS_SHEEN}getMaterialType(n){return nt(this.parser,n,this.name)!==null?wt:null}extendMaterialParams(n,t){const i=nt(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];if(t.sheenColor=new ke(0,0,0),t.sheenRoughness=0,t.sheen=1,i.sheenColorFactor!==void 0){const a=i.sheenColorFactor;t.sheenColor.setRGB(a[0],a[1],a[2],Pt)}return i.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=i.sheenRoughnessFactor),i.sheenColorTexture!==void 0&&r.push(this.parser.assignTexture(t,"sheenColorMap",i.sheenColorTexture,on)),i.sheenRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,"sheenRoughnessMap",i.sheenRoughnessTexture)),Promise.all(r)}}class Id{constructor(n){this.parser=n,this.name=De.KHR_MATERIALS_TRANSMISSION}getMaterialType(n){return nt(this.parser,n,this.name)!==null?wt:null}extendMaterialParams(n,t){const i=nt(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];return i.transmissionFactor!==void 0&&(t.transmission=i.transmissionFactor),i.transmissionTexture!==void 0&&r.push(this.parser.assignTexture(t,"transmissionMap",i.transmissionTexture)),Promise.all(r)}}class Ud{constructor(n){this.parser=n,this.name=De.KHR_MATERIALS_VOLUME}getMaterialType(n){return nt(this.parser,n,this.name)!==null?wt:null}extendMaterialParams(n,t){const i=nt(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];t.thickness=i.thicknessFactor!==void 0?i.thicknessFactor:0,i.thicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,"thicknessMap",i.thicknessTexture)),t.attenuationDistance=i.attenuationDistance||1/0;const a=i.attenuationColor||[1,1,1];return t.attenuationColor=new ke().setRGB(a[0],a[1],a[2],Pt),Promise.all(r)}}class yd{constructor(n){this.parser=n,this.name=De.KHR_MATERIALS_IOR}getMaterialType(n){return nt(this.parser,n,this.name)!==null?wt:null}extendMaterialParams(n,t){const i=nt(this.parser,n,this.name);return i===null||(t.ior=i.ior!==void 0?i.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}}class Od{constructor(n){this.parser=n,this.name=De.KHR_MATERIALS_SPECULAR}getMaterialType(n){return nt(this.parser,n,this.name)!==null?wt:null}extendMaterialParams(n,t){const i=nt(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];t.specularIntensity=i.specularFactor!==void 0?i.specularFactor:1,i.specularTexture!==void 0&&r.push(this.parser.assignTexture(t,"specularIntensityMap",i.specularTexture));const a=i.specularColorFactor||[1,1,1];return t.specularColor=new ke().setRGB(a[0],a[1],a[2],Pt),i.specularColorTexture!==void 0&&r.push(this.parser.assignTexture(t,"specularColorMap",i.specularColorTexture,on)),Promise.all(r)}}class Fd{constructor(n){this.parser=n,this.name=De.EXT_MATERIALS_BUMP}getMaterialType(n){return nt(this.parser,n,this.name)!==null?wt:null}extendMaterialParams(n,t){const i=nt(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];return t.bumpScale=i.bumpFactor!==void 0?i.bumpFactor:1,i.bumpTexture!==void 0&&r.push(this.parser.assignTexture(t,"bumpMap",i.bumpTexture)),Promise.all(r)}}class Bd{constructor(n){this.parser=n,this.name=De.KHR_MATERIALS_ANISOTROPY}getMaterialType(n){return nt(this.parser,n,this.name)!==null?wt:null}extendMaterialParams(n,t){const i=nt(this.parser,n,this.name);if(i===null)return Promise.resolve();const r=[];return i.anisotropyStrength!==void 0&&(t.anisotropy=i.anisotropyStrength),i.anisotropyRotation!==void 0&&(t.anisotropyRotation=i.anisotropyRotation),i.anisotropyTexture!==void 0&&r.push(this.parser.assignTexture(t,"anisotropyMap",i.anisotropyTexture)),Promise.all(r)}}class Gd{constructor(n){this.parser=n,this.name=De.KHR_TEXTURE_BASISU}loadTexture(n){const t=this.parser,i=t.json,r=i.textures[n];if(!r.extensions||!r.extensions[this.name])return null;const a=r.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(i.extensionsRequired&&i.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(n,a.source,o)}}class Hd{constructor(n){this.parser=n,this.name=De.EXT_TEXTURE_WEBP}loadTexture(n){const t=this.name,i=this.parser,r=i.json,a=r.textures[n];if(!a.extensions||!a.extensions[t])return null;const o=a.extensions[t],s=r.images[o.source];let u=i.textureLoader;if(s.uri){const p=i.options.manager.getHandler(s.uri);p!==null&&(u=p)}return i.loadTextureImage(n,o.source,u)}}class Vd{constructor(n){this.parser=n,this.name=De.EXT_TEXTURE_AVIF}loadTexture(n){const t=this.name,i=this.parser,r=i.json,a=r.textures[n];if(!a.extensions||!a.extensions[t])return null;const o=a.extensions[t],s=r.images[o.source];let u=i.textureLoader;if(s.uri){const p=i.options.manager.getHandler(s.uri);p!==null&&(u=p)}return i.loadTextureImage(n,o.source,u)}}class Vr{constructor(n,t){this.name=t,this.parser=n}loadBufferView(n){const t=this.parser.json,i=t.bufferViews[n];if(i.extensions&&i.extensions[this.name]){const r=i.extensions[this.name],a=this.parser.getDependency("buffer",r.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return a.then(function(s){const u=r.byteOffset||0,p=r.byteLength||0,_=r.count,g=r.byteStride,m=new Uint8Array(s,u,p);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(_,g,m,r.mode,r.filter).then(function(v){return v.buffer}):o.ready.then(function(){const v=new ArrayBuffer(_*g);return o.decodeGltfBuffer(new Uint8Array(v),_,g,m,r.mode,r.filter),v})})}else return null}}class kd{constructor(n){this.name=De.EXT_MESH_GPU_INSTANCING,this.parser=n}createNodeMesh(n){const t=this.parser.json,i=t.nodes[n];if(!i.extensions||!i.extensions[this.name]||i.mesh===void 0)return null;const r=t.meshes[i.mesh];for(const p of r.primitives)if(p.mode!==Ct.TRIANGLES&&p.mode!==Ct.TRIANGLE_STRIP&&p.mode!==Ct.TRIANGLE_FAN&&p.mode!==void 0)return null;const o=i.extensions[this.name].attributes,s=[],u={};for(const p in o)s.push(this.parser.getDependency("accessor",o[p]).then(_=>(u[p]=_,u[p])));return s.length<1?null:(s.push(this.parser.createNodeMesh(n)),Promise.all(s).then(p=>{const _=p.pop(),g=_.isGroup?_.children:[_],m=p[0].count,v=[];for(const M of g){const N=new Bt,h=new Ge,d=new Ma,T=new Ge(1,1,1),P=new cs(M.geometry,M.material,m);for(let L=0;L<m;L++)u.TRANSLATION&&h.fromBufferAttribute(u.TRANSLATION,L),u.ROTATION&&d.fromBufferAttribute(u.ROTATION,L),u.SCALE&&T.fromBufferAttribute(u.SCALE,L),P.setMatrixAt(L,N.compose(h,d,T));let R=null;for(const L in u)if(L==="_COLOR_0"){const A=u[L];P.instanceColor=new hr(A.array,A.itemSize,A.normalized)}else if(L!=="TRANSLATION"&&L!=="ROTATION"&&L!=="SCALE"){if(R===null){const l=P.geometry;R=new An,R.name=l.name;for(const E in l.attributes)R.setAttribute(E,l.attributes[E]);for(const E in l.morphAttributes)R.morphAttributes[E]=l.morphAttributes[E];l.index!==null&&R.setIndex(l.index),R.morphTargetsRelative=l.morphTargetsRelative;for(const E of l.groups)R.addGroup(E.start,E.count,E.materialIndex);l.boundingBox!==null&&(R.boundingBox=l.boundingBox.clone()),l.boundingSphere!==null&&(R.boundingSphere=l.boundingSphere.clone()),R.drawRange.start=l.drawRange.start,R.drawRange.count=l.drawRange.count,R.userData=Object.assign({},l.userData),P.geometry=R}const A=u[L];R.setAttribute(L,new hr(A.array,A.itemSize,A.normalized))}xa.prototype.copy.call(P,M),this.parser.assignFinalMaterial(P),v.push(P)}return _.isGroup?(_.clear(),_.add(...v),_):v[0]}))}}const Fa="glTF",mn=12,kr={JSON:1313821514,BIN:5130562};class Wd{constructor(n){this.name=De.KHR_BINARY_GLTF,this.content=null,this.body=null;const t=new DataView(n,0,mn),i=new TextDecoder;if(this.header={magic:i.decode(new Uint8Array(n.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Fa)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const r=this.header.length-mn,a=new DataView(n,mn);let o=0;for(;o<r;){const s=a.getUint32(o,!0);o+=4;const u=a.getUint32(o,!0);if(o+=4,u===kr.JSON){const p=new Uint8Array(n,mn+o,s);this.content=i.decode(p)}else if(u===kr.BIN){const p=mn+o;this.body=n.slice(p,p+s)}o+=s}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class zd{constructor(n,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=De.KHR_DRACO_MESH_COMPRESSION,this.json=n,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(n,t){const i=this.json,r=this.dracoLoader,a=n.extensions[this.name].bufferView,o=n.extensions[this.name].attributes,s={},u={},p={};for(const _ in o){const g=di[_]||_.toLowerCase();s[g]=o[_]}for(const _ in n.attributes){const g=di[_]||_.toLowerCase();if(o[_]!==void 0){const m=i.accessors[n.attributes[_]],v=an[m.componentType];p[g]=v.name,u[g]=m.normalized===!0}}return t.getDependency("bufferView",a).then(function(_){return new Promise(function(g,m){r.decodeDracoFile(_,function(v){for(const M in v.attributes){const N=v.attributes[M],h=u[M];h!==void 0&&(N.normalized=h)}g(v)},s,p,Pt,m)})})}}class Xd{constructor(){this.name=De.KHR_TEXTURE_TRANSFORM}extendTexture(n,t){if((t.texCoord===void 0||t.texCoord===n.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return n;if(n=n.clone(),t.texCoord!==void 0&&(n.channel=t.texCoord),t.offset!==void 0&&n.offset.fromArray(t.offset),t.rotation!==void 0&&(n.rotation=t.rotation),t.scale!==void 0&&n.repeat.fromArray(t.scale),t.rotation!==void 0){const i=Math.cos(n.rotation),r=Math.sin(n.rotation);n.matrix.set(n.repeat.x*i,n.repeat.y*r,n.offset.x,-n.repeat.x*r,n.repeat.y*i,n.offset.y,0,0,1),n.matrixAutoUpdate=!1}return n.needsUpdate=!0,n}}class Kd{constructor(){this.name=De.KHR_MESH_QUANTIZATION}}class Ba extends Cs{constructor(n,t,i,r){super(n,t,i,r)}copySampleValue_(n){const t=this.resultBuffer,i=this.sampleValues,r=this.valueSize,a=n*r*3+r;for(let o=0;o!==r;o++)t[o]=i[a+o];return t}interpolate_(n,t,i,r){const a=this.resultBuffer,o=this.sampleValues,s=this.valueSize,u=s*2,p=s*3,_=r-t,g=(i-t)/_,m=g*g,v=m*g,M=n*p,N=M-p,h=-2*v+3*m,d=v-m,T=1-h,P=d-m+g;for(let R=0;R!==s;R++){const L=o[N+R+s],A=o[N+R+u]*_,l=o[M+R+s],E=o[M+R]*_;a[R]=T*L+P*A+h*l+d*E}return a}}const qd=new Ma;class Yd extends Ba{interpolate_(n,t,i,r){const a=super.interpolate_(n,t,i,r);return qd.fromArray(a).normalize().toArray(a),a}}const Ct={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},an={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Wr={9728:Vt,9729:Mt,9984:Yr,9985:Nn,9986:_n,9987:Ht},zr={33071:On,33648:qr,10497:Fn},ni={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},di={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Kt={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Zd={CUBICSPLINE:void 0,LINEAR:Ra,STEP:bs},ii={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function $d(e){return e.DefaultMaterial===void 0&&(e.DefaultMaterial=new Ta({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:sn})),e.DefaultMaterial}function Jt(e,n,t){for(const i in t.extensions)e[i]===void 0&&(n.userData.gltfExtensions=n.userData.gltfExtensions||{},n.userData.gltfExtensions[i]=t.extensions[i])}function It(e,n){n.extras!==void 0&&(typeof n.extras=="object"?Object.assign(e.userData,n.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+n.extras))}function jd(e,n,t){let i=!1,r=!1,a=!1;for(let p=0,_=n.length;p<_;p++){const g=n[p];if(g.POSITION!==void 0&&(i=!0),g.NORMAL!==void 0&&(r=!0),g.COLOR_0!==void 0&&(a=!0),i&&r&&a)break}if(!i&&!r&&!a)return Promise.resolve(e);const o=[],s=[],u=[];for(let p=0,_=n.length;p<_;p++){const g=n[p];if(i){const m=g.POSITION!==void 0?t.getDependency("accessor",g.POSITION):e.attributes.position;o.push(m)}if(r){const m=g.NORMAL!==void 0?t.getDependency("accessor",g.NORMAL):e.attributes.normal;s.push(m)}if(a){const m=g.COLOR_0!==void 0?t.getDependency("accessor",g.COLOR_0):e.attributes.color;u.push(m)}}return Promise.all([Promise.all(o),Promise.all(s),Promise.all(u)]).then(function(p){const _=p[0],g=p[1],m=p[2];return i&&(e.morphAttributes.position=_),r&&(e.morphAttributes.normal=g),a&&(e.morphAttributes.color=m),e.morphTargetsRelative=!0,e})}function Qd(e,n){if(e.updateMorphTargets(),n.weights!==void 0)for(let t=0,i=n.weights.length;t<i;t++)e.morphTargetInfluences[t]=n.weights[t];if(n.extras&&Array.isArray(n.extras.targetNames)){const t=n.extras.targetNames;if(e.morphTargetInfluences.length===t.length){e.morphTargetDictionary={};for(let i=0,r=t.length;i<r;i++)e.morphTargetDictionary[t[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Jd(e){let n;const t=e.extensions&&e.extensions[De.KHR_DRACO_MESH_COMPRESSION];if(t?n="draco:"+t.bufferView+":"+t.indices+":"+ri(t.attributes):n=e.indices+":"+ri(e.attributes)+":"+e.mode,e.targets!==void 0)for(let i=0,r=e.targets.length;i<r;i++)n+=":"+ri(e.targets[i]);return n}function ri(e){let n="";const t=Object.keys(e).sort();for(let i=0,r=t.length;i<r;i++)n+=t[i]+":"+e[t[i]]+";";return n}function pi(e){switch(e){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function ep(e){return e.search(/\.jpe?g($|\?)/i)>0||e.search(/^data\:image\/jpeg/)===0?"image/jpeg":e.search(/\.webp($|\?)/i)>0||e.search(/^data\:image\/webp/)===0?"image/webp":e.search(/\.ktx2($|\?)/i)>0||e.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}const tp=new Bt;class np{constructor(n={},t={}){this.json=n,this.extensions={},this.plugins={},this.options=t,this.cache=new Rd,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let i=!1,r=-1,a=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){const s=navigator.userAgent;i=/^((?!chrome|android).)*safari/i.test(s)===!0;const u=s.match(/Version\/(\d+)/);r=i&&u?parseInt(u[1],10):-1,a=s.indexOf("Firefox")>-1,o=a?s.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||i&&r<17||a&&o<98?(this.textureLoader=new fs(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new us(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Ea(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(n){this.extensions=n}setPlugins(n){this.plugins=n}parse(n,t){const i=this,r=this.json,a=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([i.getDependencies("scene"),i.getDependencies("animation"),i.getDependencies("camera")])}).then(function(o){const s={scene:o[0][r.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:r.asset,parser:i,userData:{}};return Jt(a,s,r),It(s,r),Promise.all(i._invokeAll(function(u){return u.afterRoot&&u.afterRoot(s)})).then(function(){for(const u of s.scenes)u.updateMatrixWorld();n(s)})}).catch(t)}_markDefs(){const n=this.json.nodes||[],t=this.json.skins||[],i=this.json.meshes||[];for(let r=0,a=t.length;r<a;r++){const o=t[r].joints;for(let s=0,u=o.length;s<u;s++)n[o[s]].isBone=!0}for(let r=0,a=n.length;r<a;r++){const o=n[r];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(i[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(n,t){t!==void 0&&(n.refs[t]===void 0&&(n.refs[t]=n.uses[t]=0),n.refs[t]++)}_getNodeRef(n,t,i){if(n.refs[t]<=1)return i;const r=i.clone(),a=(o,s)=>{const u=this.associations.get(o);u!=null&&this.associations.set(s,u);for(const[p,_]of o.children.entries())a(_,s.children[p])};return a(i,r),r.name+="_instance_"+n.uses[t]++,r}_invokeOne(n){const t=Object.values(this.plugins);t.push(this);for(let i=0;i<t.length;i++){const r=n(t[i]);if(r)return r}return null}_invokeAll(n){const t=Object.values(this.plugins);t.unshift(this);const i=[];for(let r=0;r<t.length;r++){const a=n(t[r]);a&&i.push(a)}return i}getDependency(n,t){const i=n+":"+t;let r=this.cache.get(i);if(!r){switch(n){case"scene":r=this.loadScene(t);break;case"node":r=this._invokeOne(function(a){return a.loadNode&&a.loadNode(t)});break;case"mesh":r=this._invokeOne(function(a){return a.loadMesh&&a.loadMesh(t)});break;case"accessor":r=this.loadAccessor(t);break;case"bufferView":r=this._invokeOne(function(a){return a.loadBufferView&&a.loadBufferView(t)});break;case"buffer":r=this.loadBuffer(t);break;case"material":r=this._invokeOne(function(a){return a.loadMaterial&&a.loadMaterial(t)});break;case"texture":r=this._invokeOne(function(a){return a.loadTexture&&a.loadTexture(t)});break;case"skin":r=this.loadSkin(t);break;case"animation":r=this._invokeOne(function(a){return a.loadAnimation&&a.loadAnimation(t)});break;case"camera":r=this.loadCamera(t);break;default:if(r=this._invokeOne(function(a){return a!=this&&a.getDependency&&a.getDependency(n,t)}),!r)throw new Error("Unknown type: "+n);break}this.cache.add(i,r)}return r}getDependencies(n){let t=this.cache.get(n);if(!t){const i=this,r=this.json[n+(n==="mesh"?"es":"s")]||[];t=Promise.all(r.map(function(a,o){return i.getDependency(n,o)})),this.cache.add(n,t)}return t}loadBuffer(n){const t=this.json.buffers[n],i=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&n===0)return Promise.resolve(this.extensions[De.KHR_BINARY_GLTF].body);const r=this.options;return new Promise(function(a,o){i.load(Mn.resolveURL(t.uri,r.path),a,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(n){const t=this.json.bufferViews[n];return this.getDependency("buffer",t.buffer).then(function(i){const r=t.byteLength||0,a=t.byteOffset||0;return i.slice(a,a+r)})}loadAccessor(n){const t=this,i=this.json,r=this.json.accessors[n];if(r.bufferView===void 0&&r.sparse===void 0){const o=ni[r.type],s=an[r.componentType],u=r.normalized===!0,p=new s(r.count*o);return Promise.resolve(new En(p,o,u))}const a=[];return r.bufferView!==void 0?a.push(this.getDependency("bufferView",r.bufferView)):a.push(null),r.sparse!==void 0&&(a.push(this.getDependency("bufferView",r.sparse.indices.bufferView)),a.push(this.getDependency("bufferView",r.sparse.values.bufferView))),Promise.all(a).then(function(o){const s=o[0],u=ni[r.type],p=an[r.componentType],_=p.BYTES_PER_ELEMENT,g=_*u,m=r.byteOffset||0,v=r.bufferView!==void 0?i.bufferViews[r.bufferView].byteStride:void 0,M=r.normalized===!0;let N,h;if(v&&v!==g){const d=Math.floor(m/v),T="InterleavedBuffer:"+r.bufferView+":"+r.componentType+":"+d+":"+r.count;let P=t.cache.get(T);P||(N=new p(s,d*v,r.count*v/_),P=new ds(N,v/_),t.cache.add(T,P)),h=new ps(P,u,m%v/_,M)}else s===null?N=new p(r.count*u):N=new p(s,m,r.count*u),h=new En(N,u,M);if(r.sparse!==void 0){const d=ni.SCALAR,T=an[r.sparse.indices.componentType],P=r.sparse.indices.byteOffset||0,R=r.sparse.values.byteOffset||0,L=new T(o[1],P,r.sparse.count*d),A=new p(o[2],R,r.sparse.count*u);s!==null&&(h=new En(h.array.slice(),h.itemSize,h.normalized)),h.normalized=!1;for(let l=0,E=L.length;l<E;l++){const X=L[l];if(h.setX(X,A[l*u]),u>=2&&h.setY(X,A[l*u+1]),u>=3&&h.setZ(X,A[l*u+2]),u>=4&&h.setW(X,A[l*u+3]),u>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}h.normalized=M}return h})}loadTexture(n){const t=this.json,i=this.options,a=t.textures[n].source,o=t.images[a];let s=this.textureLoader;if(o.uri){const u=i.manager.getHandler(o.uri);u!==null&&(s=u)}return this.loadTextureImage(n,a,s)}loadTextureImage(n,t,i){const r=this,a=this.json,o=a.textures[n],s=a.images[t],u=(s.uri||s.bufferView)+":"+o.sampler;if(this.textureCache[u])return this.textureCache[u];const p=this.loadImageSource(t,i).then(function(_){_.flipY=!1,_.name=o.name||s.name||"",_.name===""&&typeof s.uri=="string"&&s.uri.startsWith("data:image/")===!1&&(_.name=s.uri);const m=(a.samplers||{})[o.sampler]||{};return _.magFilter=Wr[m.magFilter]||Mt,_.minFilter=Wr[m.minFilter]||Ht,_.wrapS=zr[m.wrapS]||Fn,_.wrapT=zr[m.wrapT]||Fn,_.generateMipmaps=!_.isCompressedTexture&&_.minFilter!==Vt&&_.minFilter!==Mt,r.associations.set(_,{textures:n}),_}).catch(function(){return null});return this.textureCache[u]=p,p}loadImageSource(n,t){const i=this,r=this.json,a=this.options;if(this.sourceCache[n]!==void 0)return this.sourceCache[n].then(m=>m.clone());const o=r.images[n],s=self.URL||self.webkitURL;let u=o.uri||"",p=!1,_;if(t.isKTX2Loader===!0&&o.bufferView!==void 0)_=i.getDependency("bufferView",o.bufferView).then(function(m){return new Promise(function(v,M){t.parse(m,v,M)})});else{if(o.bufferView!==void 0)u=i.getDependency("bufferView",o.bufferView).then(function(m){p=!0;const v=new Blob([m],{type:o.mimeType});return u=s.createObjectURL(v),u});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+n+" is missing URI and bufferView");_=Promise.resolve(u).then(function(m){return new Promise(function(v,M){let N=v;t.isImageBitmapLoader===!0&&(N=function(h){const d=new ci(h);d.needsUpdate=!0,v(d)}),t.load(Mn.resolveURL(m,a.path),N,void 0,M)})})}const g=_.then(function(m){return p===!0&&s.revokeObjectURL(u),It(m,o),m.userData.mimeType=o.mimeType||ep(o.uri),m}).catch(function(m){throw console.error("THREE.GLTFLoader: Couldn't load texture",u),m});return this.sourceCache[n]=g,g}assignTexture(n,t,i,r){const a=this;return this.getDependency("texture",i.index).then(function(o){if(!o)return null;if(i.texCoord!==void 0&&i.texCoord>0&&(o=o.clone(),o.channel=i.texCoord),a.extensions[De.KHR_TEXTURE_TRANSFORM]){const s=i.extensions!==void 0?i.extensions[De.KHR_TEXTURE_TRANSFORM]:void 0;if(s){const u=a.associations.get(o);o=a.extensions[De.KHR_TEXTURE_TRANSFORM].extendTexture(o,s),a.associations.set(o,u)}}return r!==void 0&&(o.colorSpace=r),n[t]=o,o})}assignFinalMaterial(n){const t=n.geometry;let i=n.material;const r=t.attributes.tangent===void 0,a=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(n.isPoints){const s="PointsMaterial:"+i.uuid;let u=this.cache.get(s);u||(u=new hs,Qn.prototype.copy.call(u,i),u.color.copy(i.color),u.map=i.map,u.sizeAttenuation=!1,this.cache.add(s,u)),i=u}else if(n.isLine){const s="LineBasicMaterial:"+i.uuid;let u=this.cache.get(s);u||(u=new ms,Qn.prototype.copy.call(u,i),u.color.copy(i.color),u.map=i.map,this.cache.add(s,u)),i=u}if(r||a||o){let s="ClonedMaterial:"+i.uuid+":";r&&(s+="derivative-tangents:"),a&&(s+="vertex-colors:"),o&&(s+="flat-shading:");let u=this.cache.get(s);u||(u=i.clone(),a&&(u.vertexColors=!0),o&&(u.flatShading=!0),r&&(u.normalScale&&(u.normalScale.y*=-1),u.clearcoatNormalScale&&(u.clearcoatNormalScale.y*=-1)),this.cache.add(s,u),this.associations.set(u,this.associations.get(i))),i=u}n.material=i}getMaterialType(){return Ta}loadMaterial(n){const t=this,i=this.json,r=this.extensions,a=i.materials[n];let o;const s={},u=a.extensions||{},p=[];if(u[De.KHR_MATERIALS_UNLIT]){const g=r[De.KHR_MATERIALS_UNLIT];o=g.getMaterialType(),p.push(g.extendParams(s,a,t))}else{const g=a.pbrMetallicRoughness||{};if(s.color=new ke(1,1,1),s.opacity=1,Array.isArray(g.baseColorFactor)){const m=g.baseColorFactor;s.color.setRGB(m[0],m[1],m[2],Pt),s.opacity=m[3]}g.baseColorTexture!==void 0&&p.push(t.assignTexture(s,"map",g.baseColorTexture,on)),s.metalness=g.metallicFactor!==void 0?g.metallicFactor:1,s.roughness=g.roughnessFactor!==void 0?g.roughnessFactor:1,g.metallicRoughnessTexture!==void 0&&(p.push(t.assignTexture(s,"metalnessMap",g.metallicRoughnessTexture)),p.push(t.assignTexture(s,"roughnessMap",g.metallicRoughnessTexture))),o=this._invokeOne(function(m){return m.getMaterialType&&m.getMaterialType(n)}),p.push(Promise.all(this._invokeAll(function(m){return m.extendMaterialParams&&m.extendMaterialParams(n,s)})))}a.doubleSided===!0&&(s.side=Ot);const _=a.alphaMode||ii.OPAQUE;if(_===ii.BLEND?(s.transparent=!0,s.depthWrite=!1):(s.transparent=!1,_===ii.MASK&&(s.alphaTest=a.alphaCutoff!==void 0?a.alphaCutoff:.5)),a.normalTexture!==void 0&&o!==vn&&(p.push(t.assignTexture(s,"normalMap",a.normalTexture)),s.normalScale=new mt(1,1),a.normalTexture.scale!==void 0)){const g=a.normalTexture.scale;s.normalScale.set(g,g)}if(a.occlusionTexture!==void 0&&o!==vn&&(p.push(t.assignTexture(s,"aoMap",a.occlusionTexture)),a.occlusionTexture.strength!==void 0&&(s.aoMapIntensity=a.occlusionTexture.strength)),a.emissiveFactor!==void 0&&o!==vn){const g=a.emissiveFactor;s.emissive=new ke().setRGB(g[0],g[1],g[2],Pt)}return a.emissiveTexture!==void 0&&o!==vn&&p.push(t.assignTexture(s,"emissiveMap",a.emissiveTexture,on)),Promise.all(p).then(function(){const g=new o(s);return a.name&&(g.name=a.name),It(g,a),t.associations.set(g,{materials:n}),a.extensions&&Jt(r,g,a),g})}createUniqueName(n){const t=_s.sanitizeNodeName(n||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(n){const t=this,i=this.extensions,r=this.primitiveCache;function a(s){return i[De.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(s,t).then(function(u){return Xr(u,s,t)})}const o=[];for(let s=0,u=n.length;s<u;s++){const p=n[s],_=Jd(p),g=r[_];if(g)o.push(g.promise);else{let m;p.extensions&&p.extensions[De.KHR_DRACO_MESH_COMPRESSION]?m=a(p):m=Xr(new An,p,t),p.mode===Ct.TRIANGLE_STRIP?m=m.then(v=>Hr(v,Sa)):p.mode===Ct.TRIANGLE_FAN&&(m=m.then(v=>Hr(v,fi))),r[_]={primitive:p,promise:m},o.push(m)}}return Promise.all(o)}loadMesh(n){const t=this,i=this.json,r=this.extensions,a=i.meshes[n],o=a.primitives,s=[];for(let u=0,p=o.length;u<p;u++){const _=o[u].material===void 0?$d(this.cache):this.getDependency("material",o[u].material);s.push(_)}return s.push(t.loadGeometries(o)),Promise.all(s).then(async function(u){const p=u.slice(0,u.length-1),_=u[u.length-1],g=[];for(let v=0,M=_.length;v<M;v++){const N=_[v],h=o[v];let d;const T=p[v];if(h.mode===Ct.TRIANGLES||h.mode===Ct.TRIANGLE_STRIP||h.mode===Ct.TRIANGLE_FAN||h.mode===void 0){const P=a.isSkinnedMesh===!0,R=N.hasAttribute("skinIndex")&&N.hasAttribute("skinWeight");P&&R===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),d=P&&R?new gs(N,T):new Zt(N,T),d.isSkinnedMesh===!0&&d.normalizeSkinWeights()}else if(h.mode===Ct.LINES)d=new vs(N,T);else if(h.mode===Ct.LINE_STRIP)d=new Ss(N,T);else if(h.mode===Ct.LINE_LOOP)d=new Es(N,T);else if(h.mode===Ct.POINTS)d=new Ms(N,T);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+h.mode);Object.keys(d.geometry.morphAttributes).length>0&&Qd(d,a),d.name=t.createUniqueName(a.name||"mesh_"+n),It(d,a),h.extensions&&Jt(r,d,h),t.assignFinalMaterial(d),g.push(d)}for(let v=0,M=g.length;v<M;v++)t.associations.set(g[v],{meshes:n,primitives:v});if(g.length===1)return a.extensions&&Jt(r,g[0],a),g[0];const m=new Jn;a.extensions&&Jt(r,m,a),t.associations.set(m,{meshes:n});for(let v=0,M=g.length;v<M;v++)m.add(g[v]);return m})}loadCamera(n){let t;const i=this.json.cameras[n],r=i[i.type];if(!r){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return i.type==="perspective"?t=new In(xs.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):i.type==="orthographic"&&(t=new Jr(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),i.name&&(t.name=this.createUniqueName(i.name)),It(t,i),Promise.resolve(t)}loadSkin(n){const t=this.json.skins[n],i=[];for(let r=0,a=t.joints.length;r<a;r++)i.push(this._loadNodeShallow(t.joints[r]));return t.inverseBindMatrices!==void 0?i.push(this.getDependency("accessor",t.inverseBindMatrices)):i.push(null),Promise.all(i).then(function(r){const a=r.pop(),o=r,s=[],u=[];for(let p=0,_=o.length;p<_;p++){const g=o[p];if(g){s.push(g);const m=new Bt;a!==null&&m.fromArray(a.array,p*16),u.push(m)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[p])}return new Ts(s,u)})}loadAnimation(n){const t=this.json,i=this,r=t.animations[n],a=r.name?r.name:"animation_"+n,o=[],s=[],u=[],p=[],_=[];for(let g=0,m=r.channels.length;g<m;g++){const v=r.channels[g],M=r.samplers[v.sampler],N=v.target,h=N.node,d=r.parameters!==void 0?r.parameters[M.input]:M.input,T=r.parameters!==void 0?r.parameters[M.output]:M.output;N.node!==void 0&&(o.push(this.getDependency("node",h)),s.push(this.getDependency("accessor",d)),u.push(this.getDependency("accessor",T)),p.push(M),_.push(N))}return Promise.all([Promise.all(o),Promise.all(s),Promise.all(u),Promise.all(p),Promise.all(_)]).then(function(g){const m=g[0],v=g[1],M=g[2],N=g[3],h=g[4],d=[];for(let P=0,R=m.length;P<R;P++){const L=m[P],A=v[P],l=M[P],E=N[P],X=h[P];if(L===void 0)continue;L.updateMatrix&&L.updateMatrix();const y=i._createAnimationTracks(L,A,l,E,X);if(y)for(let F=0;F<y.length;F++)d.push(y[F])}const T=new Rs(a,void 0,d);return It(T,r),T})}createNodeMesh(n){const t=this.json,i=this,r=t.nodes[n];return r.mesh===void 0?null:i.getDependency("mesh",r.mesh).then(function(a){const o=i._getNodeRef(i.meshCache,r.mesh,a);return r.weights!==void 0&&o.traverse(function(s){if(s.isMesh)for(let u=0,p=r.weights.length;u<p;u++)s.morphTargetInfluences[u]=r.weights[u]}),o})}loadNode(n){const t=this.json,i=this,r=t.nodes[n],a=i._loadNodeShallow(n),o=[],s=r.children||[];for(let p=0,_=s.length;p<_;p++)o.push(i.getDependency("node",s[p]));const u=r.skin===void 0?Promise.resolve(null):i.getDependency("skin",r.skin);return Promise.all([a,Promise.all(o),u]).then(function(p){const _=p[0],g=p[1],m=p[2];m!==null&&_.traverse(function(v){v.isSkinnedMesh&&v.bind(m,tp)});for(let v=0,M=g.length;v<M;v++)_.add(g[v]);if(_.userData.pivot!==void 0&&g.length>0){const v=_.userData.pivot,M=g[0];_.pivot=new Ge().fromArray(v),_.position.x-=v[0],_.position.y-=v[1],_.position.z-=v[2],M.position.set(0,0,0),delete _.userData.pivot}return _})}_loadNodeShallow(n){const t=this.json,i=this.extensions,r=this;if(this.nodeCache[n]!==void 0)return this.nodeCache[n];const a=t.nodes[n],o=a.name?r.createUniqueName(a.name):"",s=[],u=r._invokeOne(function(p){return p.createNodeMesh&&p.createNodeMesh(n)});return u&&s.push(u),a.camera!==void 0&&s.push(r.getDependency("camera",a.camera).then(function(p){return r._getNodeRef(r.cameraCache,a.camera,p)})),r._invokeAll(function(p){return p.createNodeAttachment&&p.createNodeAttachment(n)}).forEach(function(p){s.push(p)}),this.nodeCache[n]=Promise.all(s).then(function(p){let _;if(a.isBone===!0?_=new As:p.length>1?_=new Jn:p.length===1?_=p[0]:_=new xa,_!==p[0])for(let g=0,m=p.length;g<m;g++)_.add(p[g]);if(a.name&&(_.userData.name=a.name,_.name=o),It(_,a),a.extensions&&Jt(i,_,a),a.matrix!==void 0){const g=new Bt;g.fromArray(a.matrix),_.applyMatrix4(g)}else a.translation!==void 0&&_.position.fromArray(a.translation),a.rotation!==void 0&&_.quaternion.fromArray(a.rotation),a.scale!==void 0&&_.scale.fromArray(a.scale);if(!r.associations.has(_))r.associations.set(_,{});else if(a.mesh!==void 0&&r.meshCache.refs[a.mesh]>1){const g=r.associations.get(_);r.associations.set(_,{...g})}return r.associations.get(_).nodes=n,_}),this.nodeCache[n]}loadScene(n){const t=this.extensions,i=this.json.scenes[n],r=this,a=new Jn;i.name&&(a.name=r.createUniqueName(i.name)),It(a,i),i.extensions&&Jt(t,a,i);const o=i.nodes||[],s=[];for(let u=0,p=o.length;u<p;u++)s.push(r.getDependency("node",o[u]));return Promise.all(s).then(function(u){for(let _=0,g=u.length;_<g;_++){const m=u[_];m.parent!==null?a.add(Td(m)):a.add(m)}const p=_=>{const g=new Map;for(const[m,v]of r.associations)(m instanceof Qn||m instanceof ci)&&g.set(m,v);return _.traverse(m=>{const v=r.associations.get(m);v!=null&&g.set(m,v)}),g};return r.associations=p(a),a})}_createAnimationTracks(n,t,i,r,a){const o=[],s=n.name?n.name:n.uuid,u=[];function p(v){v.morphTargetInfluences&&u.push(v.name?v.name:v.uuid)}Kt[a.path]===Kt.weights?(p(n),n.isGroup&&n.children.forEach(p)):u.push(s);let _;switch(Kt[a.path]){case Kt.weights:_=_r;break;case Kt.rotation:_=gr;break;case Kt.translation:case Kt.scale:_=mr;break;default:i.itemSize===1?_=_r:_=mr;break}const g=r.interpolation!==void 0?Zd[r.interpolation]:Ra,m=this._getArrayFromAccessor(i);for(let v=0,M=u.length;v<M;v++){const N=new _(u[v]+"."+Kt[a.path],t.array,m,g);r.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(N),o.push(N)}return o}_getArrayFromAccessor(n){let t=n.array;if(n.normalized){const i=pi(t.constructor),r=new Float32Array(t.length);for(let a=0,o=t.length;a<o;a++)r[a]=t[a]*i;t=r}return t}_createCubicSplineTrackInterpolant(n){n.createInterpolant=function(i){const r=this instanceof gr?Yd:Ba;return new r(this.times,this.values,this.getValueSize()/3,i)},n.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function ip(e,n,t){const i=n.attributes,r=new Ls;if(i.POSITION!==void 0){const s=t.json.accessors[i.POSITION],u=s.min,p=s.max;if(u!==void 0&&p!==void 0){if(r.set(new Ge(u[0],u[1],u[2]),new Ge(p[0],p[1],p[2])),s.normalized){const _=pi(an[s.componentType]);r.min.multiplyScalar(_),r.max.multiplyScalar(_)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const a=n.targets;if(a!==void 0){const s=new Ge,u=new Ge;for(let p=0,_=a.length;p<_;p++){const g=a[p];if(g.POSITION!==void 0){const m=t.json.accessors[g.POSITION],v=m.min,M=m.max;if(v!==void 0&&M!==void 0){if(u.setX(Math.max(Math.abs(v[0]),Math.abs(M[0]))),u.setY(Math.max(Math.abs(v[1]),Math.abs(M[1]))),u.setZ(Math.max(Math.abs(v[2]),Math.abs(M[2]))),m.normalized){const N=pi(an[m.componentType]);u.multiplyScalar(N)}s.max(u)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}r.expandByVector(s)}e.boundingBox=r;const o=new Ps;r.getCenter(o.center),o.radius=r.min.distanceTo(r.max)/2,e.boundingSphere=o}function Xr(e,n,t){const i=n.attributes,r=[];function a(o,s){return t.getDependency("accessor",o).then(function(u){e.setAttribute(s,u)})}for(const o in i){const s=di[o]||o.toLowerCase();s in e.attributes||r.push(a(i[o],s))}if(n.indices!==void 0&&!e.index){const o=t.getDependency("accessor",n.indices).then(function(s){e.setIndex(s)});r.push(o)}return $e.workingColorSpace!==Pt&&"COLOR_0"in i&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${$e.workingColorSpace}" not supported.`),It(e,n),ip(e,n,t),Promise.all(r).then(function(){return n.targets!==void 0?jd(e,n.targets,t):e})}export{sp as G,ap as W,op as m};
