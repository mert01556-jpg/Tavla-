// Boyut malzemeleri: tek "boyalı" ışıklandırma (yarı Lambert güneş + gök/zemin dolgusu + sis) ve yarık merceği.
// Mercek: aynı karede iki dünya çizilir; uLens dairesinin içini bir taraf, dışını öteki taraf boyar. Bölünmüş ekran = çok büyük yarıçaplı daire.
import { THREE, sprite } from '../../shared/gfx3d.js';
const C = c => new THREE.Color(c), V = v => ({ value: v });
export const LENS = `uniform vec4 uLens; uniform float uSide;
  float lensD(){ vec2 p=gl_FragCoord.xy-uLens.xy; float a=atan(p.y,p.x); return uLens.z-length(p)+uLens.w*(sin(a*5.+uT*1.7)+sin(a*9.-uT*2.3)*.6); }
  void lens(){ if(uLens.z>0.&&lensD()*uSide<0.) discard; }`;
/** Bir boyutun ortak uniform'ları; bütün malzemeler aynı nesneleri paylaşır */
export function dimUniforms(stage, p, tex, lens, side) {
  return { uT: stage.uniforms.time, uLens: lens, uSide: V(side), tD: V(tex), uSunD: V(new THREE.Vector3(...p.sunDir).normalize()), uSunC: V(C(p.sun).multiplyScalar(p.sunI)), uAmbT: V(C(p.ambT).multiplyScalar(p.ambI)), uAmbG: V(C(p.ambG).multiplyScalar(p.ambI * .8)), uFog: V(C(p.fog)), uAby: V(C(p.abyss)), uFogP: V(new THREE.Vector4(p.fogN, p.fogF, -1.2, -9)), uGlow: V(C(p.glow)), cRock: V(C(p.rock)), cRock2: V(C(p.rock2)), cPave: V(C(p.pave)), cGr0: V(C(p.gr0)), cGr1: V(C(p.gr1)), cStone: V(C(p.stone)), cFol0: V(C(p.fol0)), cFol1: V(C(p.fol1)), uFolK: V(p.folK), uPulse: V(1), uWho: V(new THREE.Vector4(0, 0, 0, 0)) };
}
const FOG = `uniform vec3 uFog,uAby; uniform vec4 uFogP; vec3 fogged(vec3 c){ float d=length(vW-cameraPosition); float f=smoothstep(uFogP.x,uFogP.y,d); float a=smoothstep(uFogP.z,uFogP.w,vW.y); c=mix(c,uAby,a*.92); return mix(c,uFog,f*f*(3.-2.*f)*.96); }`;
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
  varying vec3 vW,vN,vP; varying vec4 vC; varying vec2 vM; uniform float uT,uFolK,uEmK,uDis,uPulse; uniform sampler2D tD; uniform vec3 uSunD,uSunC,uAmbT,uAmbG,uGlow,uEm,cRock,cRock2,cPave,cGr0,cGr1,cStone,cFol0,cFol1; uniform vec4 uWho; ${LENS} ${FOG}
  /** Kamera ile oyuncu arasına giren yüksek parçalar noktalı eriyerek açılır */
  void reveal(){ if(uWho.w<=0.||vW.y<uWho.y+.35) return; vec3 pc=uWho.xyz-cameraPosition,r=vW-cameraPosition; float L=length(pc),s=dot(r,pc)/L; if(s>L-.95) return; float q=length(r-pc*(s/L))*L/s; float k=smoothstep(1.35,.62,q)*smoothstep(L-.95,L-1.6,s)*uWho.w; if(k*.96>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))) discard; }
  vec3 bump(vec3 N,float h,float k){ vec3 a=dFdx(vW),b=dFdy(vW); vec3 r1=cross(b,N),r2=cross(N,a); float d=dot(a,r1); vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(d)*N-k*g); }
  void main(){ lens(); vec3 N=normalize(vN),V=normalize(cameraPosition-vW); float mt=floor(vM.x+.5); if(mt<5.5) reveal(); if(mt==3.&&!gl_FrontFacing) N=normalize(N*.4+vec3(0.,.6,0.));
    vec3 q=vP*.36; vec3 s1=texture2D(tD,q.zy).rgb,s2=texture2D(tD,q.xy).rgb,s3=texture2D(tD,q.xz).rgb; vec3 w=pow(abs(N),vec3(4.)); w/=w.x+w.y+w.z; float R=s1.r*w.x+s2.r*w.z+s3.r*w.y; vec3 a=vC.rgb*vC.rgb; float em=vC.a,ao=1.,sp=0.; vec3 lo=texture2D(tD,vW.xz*.031+vec2(uT*.0045,uT*.002)).rgb;
    if(mt==6.){ float up=smoothstep(.5,.78,N.y+(s3.b-.5)*.3); float dep=vC.b*2.; float drip=smoothstep(.10,-.12,dep-.30-(s1.b*w.x+s2.b*w.z)*.55-(R-.5)*.25)*(1.-up); vec3 gr=mix(cGr0,cGr1,clamp(s3.b*.85+(lo.r-.5)*1.1+.08,0.,1.)); float pk=smoothstep(.40,.62,vC.g+(R-.5)*.34); vec3 pv=mix(cGr0*.42,cPave*(.42+.86*s3.g),smoothstep(.17,.42,s3.g)); pv=mix(pv,gr*.92,smoothstep(.62,.9,lo.r+(s3.b-.5)*.5)*.6); vec3 top=mix(gr,pv,pk);
      float str=.5+.5*sin(vP.y*7.+R*5.+vP.x*.6); vec3 rk=mix(cRock2,cRock,clamp(R*1.25-.12+str*.12,0.,1.))*(.55+.62*R); rk=mix(rk,cGr0*.7,smoothstep(.55,.8,s2.b*.5+R*.5)*.30*smoothstep(1.6,.2,dep)); vec3 dg=mix(cGr0*.75,cGr1*.85,s1.b*w.x+s2.b*w.z); a=mix(mix(rk,dg,drip),top,up); ao=vC.r; N=bump(N,mix(R,mix(s3.b*.35,s3.g,pk),up),mix(.05,mix(.015,.03,pk),up)); em=0.; }
    else if(mt==1.){ vec3 g=mix(cGr0,cGr1,s3.b); a*=cStone*(.50+.92*R); float ms=vM.y*smoothstep(.45,.95,N.y*.75+s3.b*.55); a=mix(a,g*.85,clamp(ms*1.25,0.,.92)); }
    else if(mt==2.){ sp=1.; a*=.75+.5*R; } else if(mt==3.){ float l=dot(a,vec3(.35,.5,.15)); a=mix(a,mix(cFol0,cFol1,clamp(l*2.1,0.,1.)),uFolK*(1.-smoothstep(.02,.2,em))*step(max(a.r,a.b)*.98,a.g+.02)); } else if(mt==5.) sp=2.2;
    float sh=getShadowMask(); float nl=dot(N,uSunD); float d=mt==3.?smoothstep(-.55,.9,nl):smoothstep(-.12,.85,nl); d*=mix(1.,sh,.88); d*=.80+.42*smoothstep(.25,.75,lo.r);
    vec3 am=mix(uAmbG,uAmbT,.5+.5*N.y); vec3 c=a*(am*ao+uSunC*d*mix(1.,ao,.4)); if(mt==3.) c+=a*uSunC*pow(max(0.,dot(-V,uSunD)),3.)*.35*sh;
    float fr=pow(1.-max(0.,dot(N,V)),3.5); c+=uAmbT*fr*.16*ao*(mt==3.?.4:1.);
    if(sp>0.){ vec3 r=reflect(-V,N); vec3 sk=mix(uAmbG*.6,uAmbT*1.4,smoothstep(-.3,.5,r.y)); c+=sk*(.18+.5*fr)*sp*mix(vec3(1.),a*2.,.5)+uSunC*pow(max(0.,dot(r,uSunD)),28.)*.8*sh*sp; }
    vec3 ec=mix(uGlow,uEm,uEmK); if(mt==2.||mt==3.) ec=mix(a*2.,ec,.25); c+=ec*em*(1.15+.35*sin(uT*2.2+vP.y*4.+vP.x*2.))*uPulse; c=fogged(c);
    if(uDis<1.){ float k=s1.r*.5+s2.r*.5; float e=uDis*1.25-k*.35-clamp((vP.y+.4)*.0,0.,1.); if(k>uDis*1.3-.15) discard; c+=ec*smoothstep(.16,0.,uDis*1.3-.15-k)*2.; }
    gl_FragColor=vec4(c,1.); }`;
/** Katı malzeme. em: özel parıltı rengi (yoksa boyutun rengi) */
export function solid(U, { em, side = THREE.FrontSide, inst } = {}) {
  const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side, lights: true, fog: false, defines: inst ? { INST: 1 } : {}, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...U, uPush: U.uPush || V(new THREE.Vector3(99, 99, 99)), uEm: V(C(em || '#fff')), uEmK: V(em ? 1 : 0), uDis: V(1) } }); return m;
}
const FXV = `attribute vec4 aC; attribute vec2 aM; varying vec3 vW,vN,vP; varying vec4 vC; varying vec2 vU; void main(){ vC=aC; vU=aM; vP=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const FXH = `#include <common>
  varying vec3 vW,vN,vP; varying vec4 vC; varying vec2 vU; uniform float uT,uP,uK; uniform sampler2D tD; uniform vec3 uGlow,uAmbT,uSunC,uSunD,uA,uB; ${LENS} ${FOG}`;
const fx = (U, frag, u, o) => new THREE.ShaderMaterial({ vertexShader: FXV, fragmentShader: FXH + frag, transparent: true, depthWrite: false, uniforms: { ...U, uP: V(1), uK: V(1), uA: V(C('#7fe9ff')), uB: V(C('#b06bff')), ...u }, ...o });
/** Kristal: köprü (vU.x = boyuna 0..1, vU.y = enine -1..1), mücevher, süs kümeleri. uP: beliriş */
export const crystalMat = (U, a, b, { bridge = false, k = 1 } = {}) => fx(U, `void main(){ lens(); vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(!gl_FrontFacing) N=-N; float f=pow(1.-max(0.,dot(N,V)),2.2);
    vec2 pr=V.xz/max(.35,abs(V.y)); float r1=texture2D(tD,vP.xz*.42-pr*.10+vP.y*.3).r,r2=texture2D(tD,vP.zx*.8-pr*.22+.3).r; float cr=${bridge ? 'smoothstep(.035,.0,abs(r1-.5))*.35; vec3 bc=vC.gba; vec3 bw=fwidth(bc)*1.4; vec3 be=smoothstep(vec3(0.),bw,bc); cr+=(1.-min(be.x,min(be.y,be.z)))*.95; float pn=(1.-smoothstep(0.,.16,min(bc.x,min(bc.y,bc.z))))*.18; cr+=pn' : 'smoothstep(.06,.0,abs(r1-.5))*.8+smoothstep(.05,.0,abs(r2-.52))*.5'};
    float g=${bridge ? 'clamp(vU.x+(r1-.5)*.5,0.,1.)' : 'clamp(vP.y*1.4+(r1-.5)*.4,0.,1.)'}; vec3 c=mix(uA,uB,g); float fac=.5+.5*dot(N,normalize(vec3(.4,.8,.45))); ${bridge ? 'fac=clamp(fac*.35+vC.r*.75,0.,1.);' : ''} float in2=${bridge ? '.62+.38*r2' : '.35+.65*r2'};
    vec3 o=c*(.20+.55*fac*fac)*in2+c*c*(.35+.35*r1); o+=mix(c,vec3(1.),.65)*(f*.75+cr*.30); vec3 R=reflect(-V,N); o+=vec3(1.)*pow(max(0.,dot(R,uSunD)),40.)*1.6; float tw=pow(max(0.,sin(vP.x*13.+uT*1.6)*sin(vP.z*17.-uT*1.1)*sin(vP.y*9.+uT)),10.); o+=tw*2.;
    float al=${bridge ? '.70+.22*f+.18*cr' : '.86'}; ${bridge ? `float ed=smoothstep(.80,1.,abs(vU.y)); o+=mix(uA,vec3(1.),.5)*ed*(.55+.25*sin(uT*3.+vU.x*18.)); float n=r2*.22; float e=uP*1.35-vU.x-n; if(e<0.) discard; o+=vec3(1.,.95,.8)*smoothstep(.12,0.,e)*2.5*step(uP,.995); al=max(al,ed*.9);` : ''}
    o=mix(o*uK,fogged(o*uK),.7); gl_FragColor=vec4(o*${k.toFixed(2)},al*min(1.,uK+.4)); }`, { uA: V(C(a)), uB: V(C(b)) }, { side: THREE.DoubleSide, depthWrite: true });
/** Katılaşan gölge / ay ışığı köprüsü */
export const shadeMat = (U, light) => fx(U, `void main(){ lens(); float r=texture2D(tD,vP.xz*.30+vec2(uT*.02,-uT*.013)).r,r2=texture2D(tD,vP.zx*.55-uT*.03).r; vec2 e=abs(vU*2.-1.); float ed=max(e.x*.0+smoothstep(.60,1.,e.y),0.); float line=smoothstep(.80,.93,e.y)*smoothstep(1.,.95,e.y); float body=${light ? '.55' : '.80'}; vec3 dk=mix(uB*.18,uB*.42,r); vec3 o=dk+uA*(line*1.6+smoothstep(.55,.62,r*.6+r2*.4)*smoothstep(.70,.62,r*.6+r2*.4)*.75); float run=exp(-pow((fract(vU.x*.5-uT*.22)-.5)*9.,2.)); o+=uA*run*.35*(1.-e.y); float al=(body+line*.4)*smoothstep(1.02,.9,e.y+(r-.5)*.06); float p=smoothstep(0.,.25,uP*1.25-vU.x*.9-r2*.1); al*=p*vC.a; o=mix(o,fogged(o),.5); gl_FragColor=vec4(o,al); }`, {}, { side: THREE.DoubleSide });
/** Geçit girdabı. vU: 0..1 */
export const swirlMat = (U, a, b, c) => fx(U, `uniform vec3 uC; void main(){ lens(); vec2 p=vU*2.-1.; p.y*=1.0; float r=length(p),t=atan(p.y,p.x); float s=t/6.2832; float q=log(r+.12); float n=texture2D(tD,vec2(s*2.+q*.45-uT*.05,q*.35+uT*.09)).r,m=texture2D(tD,vec2(s*3.-q*.6+uT*.03,q*.5-uT*.05)).r; float arm=.5+.5*sin(t*3.+q*7.-uT*1.6+n*4.); float k=clamp(n*.55+arm*.5+(m-.5)*.5,0.,1.); vec3 o=mix(uB*.35,uA,k); o=mix(o,uC,smoothstep(.62,.95,k)*.9); o+=mix(uA,vec3(1.),.6)*exp(-r*r*7.)*.9; float ed=vC.a; o+=mix(uA,vec3(1.),.35)*pow(1.-ed,2.)*1.5; gl_FragColor=vec4(o*(.75+.5*uP)*uK,min(1.,.82+.18*k)*smoothstep(0.,.05,uK)); }`, { uA: V(C(a)), uB: V(C(b)), uC: V(C(c)) }, { side: THREE.DoubleSide });
/** Şelale: vU.x enine, vU.y 0 üst → 1 alt */
export const waterMat = (U, a, b) => fx(U, `void main(){ lens(); float y=vU.y,x=vU.x*2.-1.; float s=pow(y,.75); float n=texture2D(tD,vec2(vU.x*.55+vP.x*.1,s*1.1-uT*.42)).r,m=texture2D(tD,vec2(vU.x*1.1+.4,s*.7-uT*.62)).r; float st=smoothstep(.35,.85,n*.6+m*.5); vec3 o=mix(uB,uA,.35+st*.65); o+=vec3(1.)*smoothstep(.72,.98,n*.5+m*.55)*.55; o+=vec3(1.)*exp(-y*16.)*.7; float al=smoothstep(1.,.72,abs(x)+(n-.5)*.35)*(.30+.60*st)*smoothstep(1.,.45,y)*(.75+.25*smoothstep(0.,.06,y)); o=mix(o,fogged(o),.5); gl_FragColor=vec4(o,al*uK); }`, { uA: V(C(a)), uB: V(C(b)) }, { side: THREE.DoubleSide });
/** Işın: silindir, toplamsal */
export const beamMat = (U, col) => fx(U, `void main(){ lens(); vec3 V=normalize(cameraPosition-vW); float f=abs(dot(normalize(vN),V)); float n=texture2D(tD,vec2(vU.x*.5-uT*.7,.3)).r; float core=pow(f,9.),halo=pow(f,2.2); vec3 o=uA*halo*(.45+.4*n)+vec3(1.)*core*1.5; gl_FragColor=vec4(o*uK,1.); }`, { uA: V(C(col)) }, { blending: THREE.AdditiveBlending, side: THREE.FrontSide });
/** Zemin simgesi (kanvas dokusu), toplamsal ışır */
export const decalMat = (U, map, col) => fx(U, `uniform sampler2D tI; void main(){ lens(); float a=texture2D(tI,vU).a; gl_FragColor=vec4(uA*a*uK*(1.1+.25*sin(uT*2.6)),a*min(1.,uK)); }`, { tI: V(map), uA: V(C(col)) }, { polygonOffset: true, polygonOffsetFactor: -2 });
/** Mercek kenarı: tam ekran üçgen */
export function lensRing(stage, U) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uLens: U.uLens, uSide: V(1), uK: V(1), uS: V(1), uA: V(C('#8fe9ff')), uB: V(C('#ff9ad2')) }, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `uniform float uT,uK,uS; uniform vec3 uA,uB; ${LENS} void main(){ if(uLens.z<=0.) discard; float d=lensD()/uS; float e=exp(-d*d*.12)*1.5+exp(-abs(d)*.10)*.55; if(e<.01) discard; vec2 p=normalize(gl_FragCoord.xy-uLens.xy); float k=.5+.5*sin(atan(p.y,p.x)*2.+uT*.8); gl_FragColor=vec4((mix(uA,uB,k)+vec3(.35)*exp(-d*d*.25))*e*uK,1.); }` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 40; stage.scene.add(o); return o; }
/** Yumuşak, döşenebilir bulut gürültüsü (256², tek kanal; bir kez üretilir) */
let CT; export function cloudTex() {
  if (CT) return CT; const S = 256, f = new Float32Array(S * S); let sd = 11; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647; let amp = .5, tot = 0; for (let P = 4; P <= 64; P *= 2, amp *= .52) { tot += amp; const g = Float32Array.from({ length: P * P }, R), sc = P / S; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x * sc, v = y * sc, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a * a * a * (a * (a * 6 - 15) + 10); b = b * b * b * (b * (b * 6 - 15) + 10); const i1 = (i + 1) % P, j1 = (j + 1) % P, t = g[j * P + i] + (g[j * P + i1] - g[j * P + i]) * a, w = g[j1 * P + i] + (g[j1 * P + i1] - g[j1 * P + i]) * a; f[y * S + x] += (t + (w - t) * b) * amp; } }
  const d = new Uint8Array(S * S); for (let i = 0; i < d.length; i++) d[i] = 255 * Math.min(1, Math.max(0, (f[i] / tot - .5) * 1.7 + .5)); CT = new THREE.DataTexture(d, S, S, THREE.RedFormat); CT.wrapS = CT.wrapT = THREE.RepeatWrapping; CT.magFilter = THREE.LinearFilter; CT.minFilter = THREE.LinearMipmapLinearFilter; CT.generateMipmaps = true; CT.unpackAlignment = 1; CT.needsUpdate = true; return CT;
}
/** Ayak altındaki bulut denizi: iki katman, güneşe bakan kenarları aydınlık, derinlik payıyla kabarık */
export const seaMat = (U, look) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, tC: V(cloudTex()), uA: V(C(look.sky.clouds.color)), uS: V(C(look.sky.clouds.shade)), uB: V(C(look.abyss)) }, vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `varying vec3 vW; uniform float uT; uniform sampler2D tC; uniform vec3 uA,uS,uB,uFog,uSunD; ${LENS}
    float cl(vec2 p){ return texture2D(tC,p+vec2(uT*.0014,uT*.0006)).r*.62+texture2D(tC,p*2.7-vec2(uT*.0021,uT*.0004)).r*.38; }
    void main(){ lens(); vec3 V=normalize(cameraPosition-vW); vec2 p=vW.xz*.026; float n=cl(p); p+=V.xz/max(.25,V.y)*(.5-n)*.05; n=cl(p); float li=cl(p+uSunD.xz*.03); float lo=cl(p*.55+.37); float a=smoothstep(.33,.53,n*.66+lo*.34); float lit=clamp(.52+(n-li)*3.6,0.,1.); float r=length(vW.xz)/60.;
      vec3 deep=mix(uB,uFog,smoothstep(.35,.7,lo)*.35); vec3 c=mix(uS,uA,lit); c=mix(deep,c,a*.92); c=mix(c,uFog,smoothstep(.18,.85,r)); gl_FragColor=vec4(c,smoothstep(1.,.6,r)); }` });
/** gradientSky malzemesine merceği ekler */
export function lensSky(sky, U) { const m = sky.material; Object.assign(m.uniforms, { uLens: U.uLens, uSide: U.uSide, uT: U.uT }); m.fragmentShader = m.fragmentShader.replace('void main(){', LENS.replace('uniform vec4', 'uniform float uT; uniform vec4') + '\nvoid main(){ lens(); '); m.needsUpdate = true; return sky; }
export { sprite, C, V };
