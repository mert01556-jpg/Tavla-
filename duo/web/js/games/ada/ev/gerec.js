// Evin gereci: adanın ışığı + ev içi. Tek gölgelendirici: duvar kâğıdı/zemin deseni, açılan kapılar, oyuncuyla kamera arasındaki duvarın silinmesi, tavanın kalkması, inşaatın yükselmesi.
// Köşe verisi: m = [doku katmanı, ışıma, boya grubu, bayrak]. Bayrak: 0 düz · 1 x boyunca duvar · 2 z boyunca duvar · 3 köşe · 4/5 cam (x/z) · 6 zemin · 7/8 alt/üst katın çatısı · 16+2i+eksen kapı i
import { THREE } from '../../../shared/gfx3d.js';
import { ARSA, Y0, KH } from './plan.js';
export const NG = 40, NK = 20, PM = 8, EW = (ARSA.x1 - ARSA.x0) * PM, ED = (ARSA.z1 - ARSA.z0) * PM; // boya grubu, kapı, ev ışığı dokusu (px/m, iki kat yan yana)
const g1 = n => n.toFixed(2);
/** Bütün eşyanın (ortak BatchedMesh) ev içinde de doğru ışık alması için adanın katı ve yaprak gerecine eklenir. Isıtmadan önce, bir kez */
const EVI = `uniform sampler2D uEvS,uEvB; float evIsik(vec3 w,inout vec4 s,inout float ao){ vec2 q=(w.xz-vec2(${g1(ARSA.x0)},${g1(ARSA.z0)}))/vec2(${g1(ARSA.x1 - ARSA.x0)},${g1(ARSA.z1 - ARSA.z0)}); if(q.x<.004||q.x>.996||q.y<.004||q.y>.996||w.y<2.2) return 0.; vec2 t=vec2((q.x+step(${g1(Y0 + KH - .35)},w.y))*.5,q.y); s*=texture2D(uEvS,t); vec4 b=texture2D(uEvB,t); ao*=b.r; return b.g; }`;
const IC = 'vec3(.50,.385,.275)*(1.-.42*uGece)'; // ev içinin sıcak dolgu ışığı
export function dunyayaEkle(dunya) {
  const { U, M } = dunya; U.uEvS = { value: U.bos }; U.uEvB = { value: U.siyah ||= (() => { const t = new THREE.DataTexture(new Uint8Array([255, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })() };
  const deg = (s, a, b) => { if (!s.includes(a)) console.warn('ev gereci: bulunamadı', a.slice(0, 40)); return s.replace(a, b); };
  const son = 'vI=vec4(dot(s,uSv),c.a,m.y/255.,0.);', ev = (el) => `vec4 se=s; float ae=c.a,ie=0.,ya=1.;
#ifdef USE_BATCHING
    ie=evIsik(w.xyz,se,ae);
    #ifdef USE_BATCHING_COLOR
    { int bi=int(getIndirectIndex(gl_DrawID)),bn=textureSize(batchingColorTexture,0).x; ya=texelFetch(batchingColorTexture,ivec2(bi%bn,bi/bn),0).a; }
    #endif
#endif
    vI=vec4(dot(se,uSv),ae,m.y/255.*ya,ie);`;
  for (const m of [M.kati, M.yaprak]) {
    m.vertexShader = deg(deg(m.vertexShader, 'void main(){', EVI + '\n  void main(){'), son, ev());
    m.fragmentShader = m === M.kati ? deg(m.fragmentShader, '*vI.y+fener(vW)', `*vI.y+vI.w*vI.y*${IC}+fener(vW)`) : deg(m.fragmentShader, '*vI.y+fener(vW)*.7', `*vI.y+vI.w*vI.y*${IC}+fener(vW)*.7`);
  }
  // boyanmayan parça: m.z = 1 ise eşyanın rengi uygulanmaz (öteki modüllerin eşyası 0: hepsi boyanır)
  M.kati.vertexShader = deg(M.kati.vertexShader, 'vC*=getBatchingColor(getIndirectIndex(gl_DrawID));', 'if(m.z<.5||m.z>1.5) vC*=getBatchingColor(getIndirectIndex(gl_DrawID));');
}
/** Ev ışığı dokuları (CPU kopyasıyla) */
export function isikDokusu() { const yap = (v) => { const a = new Uint8Array(EW * 2 * ED * 4).fill(v), t = new THREE.DataTexture(a, EW * 2, ED); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return { a, t }; }; const S = yap(255), B = yap(255); for (let i = 0; i < B.a.length; i += 4) B.a[i + 1] = 0; return { S, B }; }

/** Duvar kâğıdı desenleri: tek kanallı dizi doku, dikişsiz. Sıra katalog.js DUVAR/ZEMIN'deki sayılarla aynı */
export function kagitlar(n = 256) {
  const c = new OffscreenCanvas(n, n), g = c.getContext('2d', { willReadFrequently: true }), K = 10, A = new Uint8Array(n * n * K); g.lineCap = g.lineJoin = 'round';
  const sar = (x, y, f) => { for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { g.save(); g.translate(x + i * n, y + j * n); f(); g.restore(); } }, yap = (x, y, a, r) => sar(x, y, () => { g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .5, -r * .5, r, 0); g.quadraticCurveTo(r * .5, r * .5, 0, 0); g.fill(); });
  const C = [
    () => { let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647; g.globalAlpha = .16; for (let i = 0; i < 260; i++) sar(r() * n, r() * n, () => { g.rotate(r() * 6); g.beginPath(); g.ellipse(0, 0, 10 + r() * 26, 3 + r() * 7, 0, 0, 7); g.fill(); }); g.globalAlpha = 1; },
    () => { for (let i = 0; i < 4; i++) g.fillRect(i * n / 4, 0, n / 8, n); },
    () => { for (const [x, y, r] of [[64, 64, 26], [192, 192, 26], [192, 60, 14], [64, 190, 14]]) sar(x, y, () => { for (let i = 0; i < 9; i++) { g.rotate(Math.PI * 2 / 9); g.beginPath(); g.ellipse(r * .72, 0, r * .42, r * .17, 0, 0, 7); g.fill(); } g.beginPath(); g.arc(0, 0, r * .2, 0, 7); g.fill(); }); },
    () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc((i + (j & 1 ? .5 : 0)) * 64 + 16, j * 64 + 32, 9, 0, 7); g.fill(); } },
    () => { g.lineWidth = 4; for (const x of [64, 192]) { g.beginPath(); for (let y = -8; y <= n + 8; y += 4) g.lineTo(x + Math.sin(y / n * Math.PI * 2 + x) * 20, y); g.stroke(); for (let i = 0; i < 8; i++) { const y = i * 32 + 8, X = x + Math.sin(y / n * Math.PI * 2 + x) * 20; yap(X, y, i & 1 ? -.7 : Math.PI + .7, 34); } } },
    () => { for (const [x, y, a] of [[64, 56, -.2], [192, 184, .2], [190, 60, .15], [62, 188, -.12]]) sar(x, y, () => { g.rotate(a); const r = 17; g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(-r * 1.7, -r * .2, -r * .8, -r * 1.3, 0, -r * .4); g.bezierCurveTo(r * .8, -r * 1.3, r * 1.7, -r * .2, 0, r); g.fill(); }); },
    () => { let q = 11; const r = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) sar((i % 3 + .2 + r() * .6) * 85, ((i / 3 | 0) + .2 + r() * .6) * 85, () => { const R = 7 + r() * 9; g.beginPath(); for (let k = 0; k < 10; k++) g.lineTo(Math.cos(k * .6283 - 1.57) * (k & 1 ? R * .45 : R), Math.sin(k * .6283 - 1.57) * (k & 1 ? R * .45 : R)); g.fill(); }); for (let i = 0; i < 22; i++) { g.beginPath(); g.arc(r() * n, r() * n, 1.6, 0, 7); g.fill(); } },
    () => { g.lineWidth = 7; for (let j = 0; j < 9; j++) for (let i = -1; i < 5; i++) { const x = (i + (j & 1 ? .5 : 0)) * 64; g.beginPath(); g.arc(x + 32, j * 32 - 32, 32, 0, Math.PI); g.stroke(); } },
    () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) & 1) g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); },
    () => { g.lineWidth = 6; const w = n / 4, h = w * 1.5 * .5774 * (n / (Math.round(n / (w * .866)) * w * .866)); for (let j = -1; j < 7; j++) for (let i = -1; i < 5; i++) { const x = (i + (j & 1 ? .5 : 0)) * w, y = j * n / 4 * .75 / .75; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + w * .5 * [0, 1, 1, 0, -1, -1][k], y + n / 4 * [-.66, -.34, .34, .66, .34, -.34][k]); g.closePath(); g.stroke(); void h; } },
  ];
  for (let k = 0; k < K; k++) { g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.fillStyle = g.strokeStyle = '#fff'; C[k](); const d = g.getImageData(0, 0, n, n).data; for (let i = 0; i < n * n; i++) A[k * n * n + i] = d[i * 4]; }
  const t = new THREE.DataArrayTexture(A, n, n, K); t.format = THREE.RedFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

/** Ortak ev değerleri. uBoy[2g], uBoy[2g+1]: grup g → (renk a, tür) (renk b, ölçek). tür < 16: ayrıntı katmanı, 16+: kâğıt deseni */
export function evU(U) { const v4 = n => Array.from({ length: n }, () => new THREE.Vector4(1, 1, 1, 0)); return { uBoy: { value: v4(NG * 2) }, uKapi: { value: v4(NK).map(v => v.set(0, 0, 0, 0)) }, uTav: { value: 99 }, uIc: { value: 0 }, uKat: { value: Y0 }, uKagit: { value: kagitlar() }, uIsikli: { value: 1 }, uEvS: U.uEvS, uEvB: U.uEvB, uKh: { value: new THREE.Vector3() } }; }
export function evGereci(M, U, E, ek) {
  const ks = M.katiKes.fragmentShader, bas = ks.slice(0, ks.indexOf('uniform sampler2DArray uDoku')); // ORTAK, GOLGE, FENER, KES aynen
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, ...E, uIns: { value: new THREE.Vector4(99, -99, 0, 0) }, uHam: { value: 99 }, ...ek }, vertexShader: `uniform mat4 uGm; varying vec3 vG; attribute vec4 c,m,s; attribute vec2 u; varying vec3 vW,vN,vC; varying vec4 vI; varying vec2 vU; varying vec4 vF; uniform vec4 uSv,uKapi[${NK}]; uniform vec3 uKh; uniform float uIc,uKat;
  vec3 dog(vec3 c){ return c*(c*(c*.305306011+.682171111)+.012522878); }
  void main(){ vec3 p=position,n=normal; float f=m.w,gz=0.; vec2 e=p.xz; if(f>15.5){ int i=int(f-16.)/2; vec4 K=uKapi[i]; float a=K.z,ca=cos(a),sa=sin(a); p.xz=K.xy+mat2(ca,-sa,sa,ca)*(p.xz-K.xy); n.xz=mat2(ca,-sa,sa,ca)*n.xz; f=mod(f,2.)<.5?1.:2.; e=K.xy; }
    vec2 D=normalize(cameraPosition.xz-uKh.xz+1e-4); float ax=smoothstep(.02,.5,(e.y-uKh.z)*sign(D.y))*smoothstep(.10,.34,abs(D.y)), az=smoothstep(.02,.5,(e.x-uKh.x)*sign(D.x))*smoothstep(.10,.34,abs(D.x)); float x=(f>.5&&f<1.5||f>3.5&&f<4.5)?ax:(f>1.5&&f<2.5||f>4.5&&f<5.5)?az:(f>2.5&&f<3.5)?min(ax,az):0.;
    x*=uIc*step(uKat-.05,p.y)*step(p.y,uKat+2.7); if(f>6.5&&f<7.5) x=uIc*step(uKat,5.); else if(f>7.5&&f<8.5) x=uIc; vF=vec4(f,x,m.x,m.z); vC=dog(c.rgb); vW=p; vN=n; vU=u; vI=vec4(dot(s,uSv),c.a,m.y/255.,0.); vec4 g=uGm*vec4(p,1.); vG=g.xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `${bas} uniform sampler2DArray uDoku,uKagit; uniform sampler2D uEvS,uEvB; uniform vec4 uBoy[${NG * 2}],uIns; uniform float uTav,uKat,uIsikli,uIc,uHam; uniform vec3 uUst,uOrt; varying vec3 vW,vN,vC; varying vec4 vI,vF; varying vec2 vU;
  float hs(vec3 p){ p=fract(p*vec3(.1031,.11369,.13787)); p+=dot(p,p.yzx+19.19); return fract((p.x+p.y)*p.z); }
  void main(){ if(vW.y>uTav) discard; float bb=bay(gl_FragCoord.xy); if(vF.y>.001&&vW.y>uKat+.13&&vF.y>bb) discard; if(uIns.w<.5&&(vF.x<5.5||vF.x>6.5)&&kes(vW)+uIc*1.4<bb) discard;
    vec3 parla=vec3(0.); if(uIns.x<50.||uIns.y>-50.){ vec3 bl=floor(vW*vec3(1.7,2.6,1.7)+.01); float h=vW.y+(hs(bl)-.5)*.9; if(h>uIns.x||h<uIns.y) discard; parla=vec3(1.,.72,.34)*(smoothstep(.35,.0,uIns.x-h)+smoothstep(.35,.0,h-uIns.y))*uIns.z; }
    vec3 n=normalize(vN); int gr=int(vF.w+.5),f=int(vF.x+.5); vec3 c=vC; 
    if(f==4||f==5){ vec3 V=normalize(vW-cameraPosition),R=reflect(V,n); R.y=abs(R.y)+.02; float fr=.16+.5*pow(1.-max(0.,-dot(V,n)),3.); vec3 gk=mix(mix(ufuk(R),uOrt,smoothstep(0.,.16,R.y)),uUst,smoothstep(.08,.62,R.y)); float yk=vU.y,yx=abs(vU.x-.5)*2.; float pd=smoothstep(.60,.66,yx-.10*sin(yk*5.2-.7)-.05*step(.82,yk)*2.); float kv=.86+.14*sin(vU.x*46.); vec3 ic=mix(vec3(.10,.085,.08),vec3(.62,.52,.42)*kv,pd)*(uGk*.75+uGc*.22*vI.x); float isi=(.20+.95*uGece)*uIsikli*vI.z; ic+=mix(vec3(1.,.64,.30),vec3(1.,.70,.42)*kv,pd)*isi*(.62+.55*smoothstep(0.,.9,yk)); float s=max(0.,dot(R,uGd)); vec3 o=mix(ic,gk,fr*(1.-.55*uGece*vI.z))+uGc*pow(s,160.)*1.6*vI.x; gl_FragColor=vec4(sisle(o,vW)+parla,1.); return; }
    float d=1.; if(gr>0){ vec4 a=uBoy[gr*2],b=uBoy[gr*2+1]; if(a.w>15.5){ float k=texture(uKagit,vec3(vU*b.w,a.w-16.)).r; c*=mix(a.rgb,b.rgb,k); d=mix(1.,texture(uDoku,vec3(vU*.5,5.)).r*2.,.35); } else { c*=a.rgb; d=texture(uDoku,vec3(vU*b.w,a.w)).r*2.; } } else d=texture(uDoku,vec3(vU,floor(vF.z+.5))).r*2.; c*=mix(1.,d,.92); if(uHam<50.){ float h=vW.y+(hs(floor(vW*vec3(1.3,1.6,1.3)+.01))-.5)*1.1-uHam; float q=smoothstep(-.02,.06,h); c=mix(c,vec3(dot(c,vec3(.4,.4,.2)))*vec3(.86,.64,.43)*(.82+.36*step(.5,fract(vW.y*2.6+floor((vW.x+vW.z)*.7)*.5))),q*.90); parla+=vec3(1.,.70,.32)*exp(-abs(h)*3.2)*1.3; }
    vec4 I=vI; if(uHam<50.&&vW.y>uHam) I.z*=.0; float ie=0.; if(f==6){ vec2 q=(vW.xz-vec2(${g1(ARSA.x0)},${g1(ARSA.z0)}))/vec2(${g1(ARSA.x1 - ARSA.x0)},${g1(ARSA.z1 - ARSA.z0)}); vec2 t=vec2((q.x+step(${g1(Y0 + KH - .35)},vW.y))*.5,q.y); I.x=dot(texture2D(uEvS,t),uSv); vec4 e=texture2D(uEvB,t); I.y*=e.r; ie=e.g; } else ie=gr>0?1.:0.;
    float ndl=max(0.,dot(n,uGd)*.72+.28); vec3 L=uGc*I.x*ndl*golge()+mix(uYr,uGk,n.y*.5+.5)*I.y*mix(1.,.62,ie)*(f==6?temas(vW):1.)+ie*I.y*${IC}+fener(vW)*(.45+.55*I.y); L=max(L,vec3(.02)); c*=1.-uYag*.18*max(0.,n.y)*(1.-ie); vec3 o=c*L+vC*I.z*(.25+3.4*uGece); gl_FragColor=vec4(sisle(o,vW)+parla,1.); }` });
  m.name = 'ada-ev'; m.toneMapped = false; return m;
}
