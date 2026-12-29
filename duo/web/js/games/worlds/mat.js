// Boyut malzemeleri: tek “boyalı” ışıklandırma (yarı Lambert güneş + gök/zemin dolgusu + sis). Her renk çift tutulur: [gündüz, gece].
// Partnerin çevresindeki hâle öteki boyutu gösterir: aynı nesne, dairenin içinde öteki paletle boyanır (uLens: x, y, yarıçap, dalga; px).
import { THREE, sprite } from '../../shared/gfx3d.js';
const C = c => new THREE.Color(c), V = v => ({ value: v }), two = (p, f) => V([f(p.A), f(p.B)]);
export const LENS = `uniform vec4 uLens; uniform float uBase,uSee; float dk;
  float lensD(){ vec2 p=gl_FragCoord.xy-uLens.xy; float a=atan(p.y,p.x); return uLens.z-length(p)+uLens.w*(sin(a*5.+uT*1.7)+sin(a*9.-uT*2.3)*.6); }
  void dims(){ dk=mix(uBase,1.-uBase,uLens.z>1.?smoothstep(-3.,3.,lensD()):0.); if(uSee>.5&&(uSee<1.5?dk>.5:dk<.5)) discard; }
  #define P(u) mix(u[0],u[1],dk)
`;
/** Ortak uniform'lar; p: {A: gündüz görünümü, B: gece görünümü} */
export function dimUniforms(stage, p, tex, lens, base) {
  return { uT: stage.uniforms.time, uLens: lens, uBase: V(base), uSee: V(0), tD: V(tex), uSunD: two(p, q => new THREE.Vector3(...q.sunDir).normalize()), uSunC: two(p, q => C(q.sun).multiplyScalar(q.sunI)), uAmbT: two(p, q => C(q.ambT).multiplyScalar(q.ambI)), uAmbG: two(p, q => C(q.ambG).multiplyScalar(q.ambI * .8)), uFog: two(p, q => C(q.fog)), uAby: two(p, q => C(q.abyss)), uFogP: V(new THREE.Vector4(24, 74, -2.5, -11)), uGlow: two(p, q => C(q.glow)), cRock: two(p, q => C(q.rock)), cRock2: two(p, q => C(q.rock2)), cPave: two(p, q => C(q.pave)), cGr0: two(p, q => C(q.gr0)), cGr1: two(p, q => C(q.gr1)), cStone: two(p, q => C(q.stone)), cFol0: two(p, q => C(q.fol0)), cFol1: two(p, q => C(q.fol1)), uFolK: V([p.A.folK, p.B.folK]), uCrA: two(p, q => C(q.crA)), uCrB: two(p, q => C(q.crB)), uPulse: V(1), uPush: V(new THREE.Vector3(99, 0, 99)) };
}
const FOG = `uniform vec3 uFog[2],uAby[2]; uniform vec4 uFogP; vec3 fogged(vec3 c){ float d=length(vW-cameraPosition); float f=smoothstep(uFogP.x,uFogP.y,d); float a=smoothstep(uFogP.z,uFogP.w,vW.y); c=mix(c,P(uAby),a*.85); return mix(c,P(uFog),f*f*(3.-2.*f)*.96); }`;
const VERT = `#include <common>
  #include <shadowmap_pars_vertex>
  attribute vec4 aC; attribute vec2 aM; varying vec3 vW,vN,vP; varying vec4 vC; varying vec2 vM; uniform float uT; uniform vec3 uPush;
  #ifdef INST
  attribute vec3 iC;
  #endif
  void main(){ vec3 p=position; vec3 n=normal; vC=aC; vM=aM;
    #ifdef USE_INSTANCING
    vec4 w=modelMatrix*instanceMatrix*vec4(p,1.); n=mat3(instanceMatrix)*n; vP=(instanceMatrix*vec4(p,1.)).xyz;
    #else
    vec4 w=modelMatrix*vec4(p,1.); vP=p;
    #endif
    #ifdef INST
    vC.rgb*=iC;
    #endif
    if(aM.x>2.5&&aM.x<3.5){ float s=min(aM.y,1.2); float t=uT*1.5+w.x*.7+w.z*.9; vec2 b=vec2(sin(t)+.4*sin(t*2.7+1.),cos(t*.8)+.3*sin(t*2.1))*.055*s; vec2 d=w.xz-uPush.xy; float k=exp(-dot(d,d)*5.)*step(abs(w.y-uPush.z-.3),1.); w.xz+=b+normalize(d+1e-4)*k*.22*min(s,.5); w.y-=k*.1*s; }
    vec3 transformedNormal=normalize(mat3(viewMatrix)*mat3(modelMatrix)*n); vec4 worldPosition=w; vN=normalize(mat3(modelMatrix)*n); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
    #include <shadowmap_vertex>
  }`;
const FRAG = `#include <common>
  #include <packing>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>
  varying vec3 vW,vN,vP; varying vec4 vC; varying vec2 vM; uniform float uT,uFolK[2],uEmK,uPulse,uFade,uHurt; uniform sampler2D tD; uniform vec3 uSunD[2],uSunC[2],uAmbT[2],uAmbG[2],uGlow[2],uEm,cRock[2],cRock2[2],cPave[2],cGr0[2],cGr1[2],cStone[2],cFol0[2],cFol1[2]; ${LENS} ${FOG}
  vec3 bump(vec3 N,float h,float k){ vec3 a=dFdx(vW),b=dFdy(vW); vec3 r1=cross(b,N),r2=cross(N,a); float d=dot(a,r1); vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(d)*N-k*g); }
  void main(){ dims(); if(uFade<1.&&uFade<fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))) discard; vec3 N=normalize(vN),V=normalize(cameraPosition-vW); float mt=floor(vM.x+.5); if(mt==3.&&!gl_FrontFacing) N=normalize(N*.4+vec3(0.,.6,0.));
    vec3 sD=normalize(P(uSunD)),sC=P(uSunC),aT=P(uAmbT),aG=P(uAmbG),g0=P(cGr0),g1=P(cGr1),glow=P(uGlow);
    vec3 q=(mt==6.?vP:vP*1.25)*.36; vec3 s1=texture2D(tD,q.zy).rgb,s2=texture2D(tD,q.xy).rgb,s3=texture2D(tD,q.xz).rgb; vec3 w=pow(abs(N),vec3(4.)); w/=w.x+w.y+w.z; float R=s1.r*w.x+s2.r*w.z+s3.r*w.y; vec3 a=vC.rgb*vC.rgb; float em=vC.a,ao=1.,sp=0.; vec3 lo=texture2D(tD,vec2(vW.x+vW.z*.4,vW.y+vW.z*.7)*.031+vec2(uT*.0045,uT*.002)).rgb;
    if(mt==6.){ float up=smoothstep(.5,.78,N.y+(s3.b-.5)*.3); float dep=vC.b*3.; float gz=1.-vC.g; float drip=smoothstep(.10,-.12,dep-.26-(s1.b*w.x+s2.b*w.z)*.5-(R-.5)*.25)*(1.-up)*gz; vec3 gr=mix(g0,g1,clamp(s3.b*.85+(lo.r-.5)*1.1+.08,0.,1.)); float pk=smoothstep(.40,.62,vC.g+(R-.5)*.34); vec3 pave=P(cPave); vec3 pv=mix(g0*.42,pave*(.42+.86*s3.g),smoothstep(.17,.42,s3.g)); pv=mix(pv,gr*.92,smoothstep(.62,.9,lo.r+(s3.b-.5)*.5)*.6); vec3 top=mix(gr,pv,pk);
      float str=.5+.5*sin(vP.y*5.+R*5.+vP.x*.4); vec3 rk=mix(P(cRock2),P(cRock),clamp(R*1.3-.12+str*.10,0.,1.))*(.55+.62*R); rk=mix(rk,g0*.7,smoothstep(.55,.8,s2.b*.5+R*.5)*.30*smoothstep(1.6,.2,dep)); vec3 dg=mix(g0*.75,g1*.85,s1.b*w.x+s2.b*w.z); a=mix(mix(rk,dg,drip),top,up); float in_=smoothstep(.9,3.,dep)*(1.-up); a=mix(a,a*vec3(.50,.50,.62),in_*.8); ao=vC.r; N=bump(N,mix(R,mix(s3.b*.35,s3.g,pk),up),mix(.06,mix(.015,.03,pk),up)); em=0.; }
    else if(mt==1.){ vec3 g=mix(g0,g1,s3.b); a*=P(cStone)*(.50+.92*R); float ms=vM.y*smoothstep(.45,.95,N.y*.75+s3.b*.55); a=mix(a,g*.85,clamp(ms*1.25,0.,.92)); }
    else if(mt==2.){ sp=1.; a*=.75+.5*R; } else if(mt==3.){ float l=dot(a,vec3(.35,.5,.15)); a=mix(a,mix(P(cFol0),P(cFol1),clamp(l*2.1,0.,1.)),P(uFolK)*(1.-smoothstep(.02,.2,em))*step(max(a.r,a.b)*.98,a.g+.02)); } else if(mt==5.) sp=2.2;
    a=mix(a,a*uEm,clamp(em,0.,1.)*uEmK*(1.-dk)*.9); float sh=getShadowMask(); float nl=dot(N,sD); float d=mt==3.?smoothstep(-.55,.9,nl):smoothstep(-.12,.85,nl); d*=mix(1.,sh,.88); d*=.80+.42*smoothstep(.25,.75,lo.r);
    vec3 am=mix(aG,aT,.5+.5*N.y); vec3 c=a*(am*ao+sC*d*mix(1.,ao,.55)); if(mt==3.) c+=a*sC*pow(max(0.,dot(-V,sD)),3.)*.35*sh;
    float fr=pow(1.-max(0.,dot(N,V)),3.5); c+=aT*fr*.16*ao*(mt==3.?.4:1.);
    if(sp>0.){ vec3 r=reflect(-V,N); vec3 sk=mix(aG*.6,aT*1.4,smoothstep(-.3,.5,r.y)); c+=sk*(.18+.5*fr)*sp*mix(vec3(1.),a*2.,.5)+sC*pow(max(0.,dot(r,sD)),28.)*.8*sh*sp; }
    vec3 ec=mix(glow,uEm,uEmK); if(mt==2.||mt==3.) ec=mix(a*2.,ec,.25); c+=ec*em*(1.15+.35*sin(uT*2.2+vP.y*4.+vP.x*2.))*uPulse; c=mix(c,vec3(1.,.35,.3)*(.4+dot(c,vec3(.5))),uHurt*.6); c=fogged(c);
    gl_FragColor=vec4(c,1.); }`;
/** Katı malzeme. em: özel parıltı rengi (yoksa boyutun rengi) */
export function solid(U, { em, side = THREE.FrontSide, inst, see = 0 } = {}) {
  return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side, lights: true, fog: false, defines: inst ? { INST: 1 } : {}, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...U, uPulse: V(1), uEm: V(C(em || '#fff')), uEmK: V(em ? 1 : 0), uFade: V(1), uHurt: V(0), uSee: V(see) } });
}
const FXV = `attribute vec4 aC; attribute vec2 aM; varying vec3 vW,vN,vP; varying vec4 vC; varying vec2 vU; void main(){ vC=aC; vU=aM; vP=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const FXH = `#include <common>
  varying vec3 vW,vN,vP; varying vec4 vC; varying vec2 vU; uniform float uT,uP,uK; uniform sampler2D tD; uniform vec3 uGlow[2],uAmbT[2],uSunC[2],uSunD[2],uCrA[2],uCrB[2],uA,uB; ${LENS} ${FOG}`;
const fx = (U, frag, u, o) => new THREE.ShaderMaterial({ vertexShader: FXV, fragmentShader: FXH + frag, transparent: true, depthWrite: false, uniforms: { ...U, uP: V(1), uK: V(1), uA: V(C('#7fe9ff')), uB: V(C('#b06bff')), ...u }, ...o });
/** Kristal: taş bloklar, mücevherler, süs kümeleri. dim: renk boyuttan gelir */
export const crystalMat = (U, a, b, { k = 1, dim = false, al = .86 } = {}) => fx(U, `void main(){ dims(); vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(!gl_FrontFacing) N=-N; float f=pow(1.-max(0.,dot(N,V)),2.2); vec3 a0=${dim ? 'P(uCrA)' : 'uA'},b0=${dim ? 'P(uCrB)' : 'uB'};
    float r1=texture2D(tD,vW.xy*.42+vP.z*.3).r,r2=texture2D(tD,vW.yx*.8+vP.z*.2+.3).r; float cr=smoothstep(.06,.0,abs(r1-.5))*.8+smoothstep(.05,.0,abs(r2-.52))*.5;
    float g=clamp(vP.y*1.2+(r1-.5)*.4,0.,1.); vec3 c=mix(a0,b0,g); float fac=.5+.5*dot(N,normalize(vec3(-.4,.8,.45))); float in2=.35+.65*r2;
    vec3 o=c*(.20+.55*fac*fac)*in2+c*c*(.35+.35*r1); o+=mix(c,vec3(1.),.65)*(f*.75+cr*.30); vec3 R=reflect(-V,N); o+=vec3(1.)*pow(max(0.,dot(R,normalize(P(uSunD)))),40.)*1.6; float tw=pow(max(0.,sin(vP.x*13.+uT*1.6)*sin(vP.z*17.-uT*1.1)*sin(vP.y*9.+uT)),10.); o+=tw*2.;
    ${dim ? '' : 'o=mix(o,mix(b0,a0,g*.4)*(.42+.72*fac)+f*.3+cr*.16,(1.-dk)*.7);'} o=mix(o*uK,fogged(o*uK),.7); gl_FragColor=vec4(o*${k.toFixed(2)},${al.toFixed(2)}*min(1.,uK+.4)*uP); }`, { uA: V(C(a)), uB: V(C(b)) }, { side: THREE.DoubleSide, depthWrite: true });
/** Soluk iz: öteki boyutun taşı, kapalı köprü */
/** İkizin tehlikesi: yerden yükselen eğik uyarı şeritleri */
export const traceMat = (U, col) => fx(U, `void main(){ dims(); float s=smoothstep(.42,.5,abs(fract((vW.x-vW.y)*1.8-uT*.3)-.5)*2.); float a=(.22+.62*s)*smoothstep(1.,.15,vU.y); gl_FragColor=vec4(uA,a*uK); }`, { uA: V(C(col)) }, { side: THREE.DoubleSide });
export const ghostMat = (U, col, dash = 1) => fx(U, `void main(){ dims(); vec2 e=abs(vU*2.-1.); float ed=smoothstep(.80,.92,max(e.x,e.y)); float d=${dash ? 'step(.42,fract((vW.x+vW.y)*2.6-uT*.25))' : '1.'}; float r=texture2D(tD,vW.xy*.3+uT*.01).r; vec3 o=uA*(ed*d*.85+.10+.10*r); gl_FragColor=vec4(o*uK,(ed*d*.75+.16)*uK); }`, { uA: V(C(col)) }, { side: THREE.DoubleSide });
/** Geçit girdabı. vU: 0..1 */
export const swirlMat = (U, a, b, c) => fx(U, `uniform vec3 uC; void main(){ dims(); vec2 p=vU*2.-1.; float r=length(p),t=atan(p.y,p.x); float s=t/6.2832; float q=log(r+.12); float n=texture2D(tD,vec2(s*2.+q*.45-uT*.05,q*.35+uT*.09)).r,m=texture2D(tD,vec2(s*3.-q*.6+uT*.03,q*.5-uT*.05)).r; float arm=.5+.5*sin(t*3.+q*7.-uT*1.6+n*4.); float k=clamp(n*.55+arm*.5+(m-.5)*.5,0.,1.); vec3 o=mix(uB*.35,uA,k); o=mix(o,uC,smoothstep(.62,.95,k)*.9); o+=mix(uA,vec3(1.),.6)*exp(-r*r*7.)*.9; float ed=vC.a; o+=mix(uA,vec3(1.),.35)*pow(1.-ed,2.)*1.5; gl_FragColor=vec4(o*(.75+.5*uP)*uK,min(1.,.82+.18*k)*smoothstep(0.,.05,uK)); }`, { uA: V(C(a)), uB: V(C(b)), uC: V(C(c)) }, { side: THREE.DoubleSide });
/** Şelale: vU.x enine, vU.y 0 üst → 1 alt */
export const waterMat = (U, a, b) => fx(U, `void main(){ dims(); float y=vU.y,x=vU.x*2.-1.; float s=pow(y,.75); float n=texture2D(tD,vec2(vU.x*.55+vP.x*.1,s*1.1-uT*.42)).r,m=texture2D(tD,vec2(vU.x*1.1+.4,s*.7-uT*.62)).r; float st=smoothstep(.35,.85,n*.6+m*.5); vec3 o=mix(uB,uA,.35+st*.65); o+=vec3(1.)*smoothstep(.72,.98,n*.5+m*.55)*.55; o+=vec3(1.)*exp(-y*16.)*.7; float al=smoothstep(1.,.72,abs(x)+(n-.5)*.35)*(.30+.60*st)*smoothstep(1.,.45,y)*(.75+.25*smoothstep(0.,.06,y)); o=mix(o,fogged(o),.5); gl_FragColor=vec4(o,al*uK); }`, { uA: V(C(a)), uB: V(C(b)) }, { side: THREE.DoubleSide });
/** Havuz: kind 0 ışık, 1 gölge lavı, 2 zehir. aM: (0 üst / 1 ön, derinlik) */
export const poolMat = (U, kind) => fx(U, `void main(){ dims(); float top=1.-vU.x,d=vU.y; vec2 p=top>.5?vec2(vW.x,vW.z*1.5):vec2(vW.x,vW.y*1.2); float n=texture2D(tD,p*.22+vec2(uT*.035,-uT*.02)).r,m=texture2D(tD,p*.47+vec2(-uT*.05,uT*${kind === 2 ? '-.09' : '.03'})+n*.12).r; float k=n*.55+m*.55; vec3 o;
    ${kind === 0 ? 'o=mix(vec3(.10,.55,.85),vec3(.55,.95,1.),smoothstep(.3,.75,k)); float ca=smoothstep(.045,.0,abs(n-.5+(m-.5)*.4)); o+=vec3(.9,1.,1.)*ca*.8; o+=vec3(1.,.95,.75)*pow(max(0.,1.-d),5.)*.9; o*=1.-d*.45;' : kind === 1 ? 'float cr=smoothstep(.10,.0,abs(k-.56)); o=mix(vec3(.13,.03,.20),vec3(.42,.07,.42),smoothstep(.3,.8,n)); o+=vec3(1.,.28,.66)*cr*1.35; o+=vec3(1.,.55,.85)*pow(max(0.,1.-d),6.)*.8; o*=1.-d*.35;' : 'float b=smoothstep(.66,.72,k); o=mix(vec3(.10,.24,.05),vec3(.45,.78,.10),smoothstep(.25,.8,k)); o+=vec3(.85,1.,.35)*b*.7; o+=vec3(.8,1.,.3)*pow(max(0.,1.-d),6.)*.6; o*=1.-d*.45;'}
    if(top>.5) o*=1.08; gl_FragColor=vec4(fogged(o),.96); }`, {}, { side: THREE.DoubleSide, depthWrite: true });
/** Işın: silindir, toplamsal; uK 1 öldürücü, .3 uyarı */
export const beamMat = (U, col) => fx(U, `void main(){ dims(); vec3 V=normalize(cameraPosition-vW); float f=abs(dot(normalize(vN),V)); float n=texture2D(tD,vec2(vU.x*.5-uT*.7,.3)).r; float core=pow(f,9.),halo=pow(f,2.2); vec3 o=uA*halo*(.55+.4*n)+vec3(1.)*core*1.5*step(.6,uK); float hd=pow(f,1.3); /* gündüz göğü açık: doygun, koyu kenarlı ışın */ vec3 od=uA*uA*hd*(.62+.3*n)+vec3(1.,.95,.8)*pow(f,16.)*.55*step(.6,uK); gl_FragColor=vec4(mix(od,o,dk)*uK,clamp(mix(hd*1.15,halo*.35,dk)*uK,0.,1.)); }`, { uA: V(C(col)) }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.FrontSide });
/** Bağlantı hattı: kaynaktan hedefe noktalı ışık. vU.x uzunluk (birim), uP açık mı */
export const wireMat = (U, col) => fx(U, `void main(){ dims(); float s=fract(vU.x*2.2); float dt=smoothstep(.34,.22,length(vec2((s-.5)*.95,(vU.y-.5)*.8))); float run=pow(max(0.,sin(vU.x*1.4-uT*5.)),6.)*uP; vec3 o=uA*(.42+.75*uP+run*1.6); gl_FragColor=vec4(o,dt*(.42+.5*uP)*uK); }`, { uA: V(C(col)), uP: V(0) }, { side: THREE.DoubleSide });
/** Rüzgâr sütunu: vU 0..1 */
export const windMat = (U, dir) => fx(U, `void main(){ dims(); vec2 u=vU; ${dir[1] ? '' : 'u=u.yx;'} float s=${dir[1] < 0 || dir[0] < 0 ? '1.' : '-1.'}; float n=texture2D(tD,vec2(u.x*1.6+.2,(vW.${dir[1] ? 'y' : 'x'})*.10+s*uT*.55)).r,m=texture2D(tD,vec2(u.x*3.1,(vW.${dir[1] ? 'y' : 'x'})*.16+s*uT*.9)).g; float st=smoothstep(.52,.8,n*.75+m*.35); float e=smoothstep(0.,.22,u.x)*smoothstep(1.,.78,u.x)*smoothstep(0.,.08,u.y)*smoothstep(1.,.7,u.y); gl_FragColor=vec4(mix(P(uAmbT)*1.6,vec3(1.),.6)*st*e*uK*.75,1.); }`, {}, { blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
/** Kovalayan karanlık: vU.y 0 iç → 1 ön kenar */
export const chaseMat = (U, a, b) => fx(U, `void main(){ dims(); float y=vU.y; float n=texture2D(tD,vW.xy*vec2(.10,.13)+vec2(uT*.04,-uT*.12)).r,m=texture2D(tD,vW.xy*.24+vec2(-uT*.07,-uT*.22)).r; float e=y+(n-.5)*.16+(m-.5)*.10; float al=smoothstep(1.,.86,e); vec3 o=mix(uB*.22,uB,smoothstep(.35,.75,n*.6+m*.5)); o=mix(o,uA,smoothstep(.72,.95,e)); o+=vec3(1.)*smoothstep(.90,.97,e)*.55; gl_FragColor=vec4(o,al*(.80+.2*y)); }`, { uA: V(C(a)), uB: V(C(b)) }, { side: THREE.DoubleSide });
/** Geri sayım halkası: uP 1 → 0 */
/** Plakanın üstünden yükselen ışık perdesi: çimenin içinde bile seçilir */
export const padMat = (U, col) => fx(U, `void main(){ dims(); float v=1.-vU.y; float n=.8+.2*sin(vU.x*21.+uT*2.); float e=smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x); float line=smoothstep(.86,.98,v); gl_FragColor=vec4(uA*(1.+line*.7),e*clamp(v*v*.62*n+line*.5,0.,1.)*uK); }`, { uA: V(C(col)) }, { side: THREE.DoubleSide });
export const arcMat = (U, col) => fx(U, `void main(){ dims(); vec2 p=vU*2.-1.; float r=length(p); float a=atan(p.x,p.y)/6.2832; a=a<0.?a+1.:a; float w=smoothstep(.62,.68,r)*smoothstep(1.,.93,r); float on=step(a,uP); gl_FragColor=vec4(mix(uA*.25,uA*1.7,on),w*(.35+.65*on)*step(.001,uP)); }`, { uA: V(C(col)), uP: V(0) }, { side: THREE.DoubleSide });
/** Ayna çizgisi: dikey ışıklı perde */
export const veilMat = (U, col) => fx(U, `void main(){ dims(); float n=texture2D(tD,vec2(vW.y*.12+uT*.05,.3)).r; float x=abs(vU.x*2.-1.); float c=exp(-x*x*60.)+exp(-x*x*5.)*.25*(.4+n); gl_FragColor=vec4(uA*c*(.6+.6*n)*smoothstep(0.,.1,vU.y)*smoothstep(1.,.6,vU.y),1.); }`, { uA: V(C(col)) }, { blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
/** Yer simgesi (kanvas dokusu), ışır */
export const decalMat = (U, map, col) => fx(U, `uniform sampler2D tI; void main(){ dims(); float a=texture2D(tI,vU).a; gl_FragColor=vec4(uA*uK*(1.05+.2*sin(uT*2.6)),a*min(1.,uK)); }`, { tI: V(map), uA: V(C(col)) }, {});
/** Hâle kenarı: tam ekran üçgen */
export function lensRing(stage, U) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uLens: U.uLens, uBase: U.uBase, uSee: V(0), uK: V(1), uS: V(1), uA: V(C('#8fe9ff')), uB: V(C('#ff9ad2')) }, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `uniform float uT,uK,uS; uniform vec3 uA,uB; ${LENS} void main(){ if(uLens.z<=1.) discard; float d=lensD()/uS; float e=exp(-d*d*.35)*.9+exp(-abs(d)*.16)*.32; if(e<.012) discard; vec2 p=normalize(gl_FragCoord.xy-uLens.xy); float k=.5+.5*sin(atan(p.y,p.x)*2.+uT*.8); gl_FragColor=vec4((mix(uA,uB,k)+vec3(.3)*exp(-d*d*.5))*e*uK,1.); }` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 40; stage.scene.add(o); return o; }
/** Yumuşak, döşenebilir bulut gürültüsü (256², tek kanal; bir kez üretilir) */
let CT; export function cloudTex() {
  if (CT) return CT; const S = 256, f = new Float32Array(S * S); let sd = 11; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647; let amp = .5, tot = 0; for (let P = 4; P <= 64; P *= 2, amp *= .52) { tot += amp; const g = Float32Array.from({ length: P * P }, R), sc = P / S; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x * sc, v = y * sc, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a * a * a * (a * (a * 6 - 15) + 10); b = b * b * b * (b * (b * 6 - 15) + 10); const i1 = (i + 1) % P, j1 = (j + 1) % P, t = g[j * P + i] + (g[j * P + i1] - g[j * P + i]) * a, w = g[j1 * P + i] + (g[j1 * P + i1] - g[j1 * P + i]) * a; f[y * S + x] += (t + (w - t) * b) * amp; } }
  const d = new Uint8Array(S * S); for (let i = 0; i < d.length; i++) d[i] = 255 * Math.min(1, Math.max(0, (f[i] / tot - .5) * 1.7 + .5)); CT = new THREE.DataTexture(d, S, S, THREE.RedFormat); CT.wrapS = CT.wrapT = THREE.RepeatWrapping; CT.magFilter = THREE.LinearFilter; CT.minFilter = THREE.LinearMipmapLinearFilter; CT.generateMipmaps = true; CT.unpackAlignment = 1; CT.needsUpdate = true; return CT;
}
/** Ayak altındaki bulut denizi: kenarları aydınlık, derinlik payıyla kabarık */
export const seaMat = (U, look) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, tC: V(cloudTex()), uA: two(look, q => C(q.sky.clouds.color)), uS: two(look, q => C(q.sky.clouds.shade)), uB: two(look, q => C(q.abyss)), uO: V(0) }, vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `varying vec3 vW; uniform float uT,uO; uniform sampler2D tC; uniform vec3 uA[2],uS[2],uB[2],uFog[2],uSunD[2]; ${LENS}
    float cl(vec2 p){ return texture2D(tC,p+vec2(uT*.0014,uT*.0006)).r*.62+texture2D(tC,p*2.7-vec2(uT*.0021,uT*.0004)).r*.38; }
    void main(){ dims(); vec3 V=normalize(cameraPosition-vW),fg=P(uFog); vec2 p=vW.xz*.026; float n=cl(p); p+=V.xz/max(.25,V.y)*(.5-n)*.05; n=cl(p); float li=cl(p+P(uSunD).xz*.03); float lo=cl(p*.55+.37); float a=smoothstep(.33,.53,n*.66+lo*.34); float lit=clamp(.52+(n-li)*3.6,0.,1.); float r=clamp((-vW.z)/75.,0.,1.);
      vec3 deep=mix(P(uB),fg,smoothstep(.35,.7,lo)*.35); vec3 c=mix(P(uS),P(uA),lit); c=mix(deep,c,a*.92); c=mix(c,fg,smoothstep(.12,.9,r)); gl_FragColor=vec4(c,smoothstep(1.,.75,r)); }` });
/** gradientSky malzemesi iki kez çizilir; inner: hâlenin içi */
export function lensSky(sky, U, inner) { const m = sky.material; Object.assign(m.uniforms, { uLens: U.uLens, uBase: U.uBase, uSee: V(0), uT: U.uT }); m.fragmentShader = m.fragmentShader.replace('void main(){', LENS.replace('uniform vec4', 'uniform float uT; uniform vec4') + `\nvoid main(){ if((uLens.z>1.?lensD():-1.)${inner ? '<0.' : '>=0.'}) discard; `); m.needsUpdate = true; return sky; }
export { sprite, C, V };
