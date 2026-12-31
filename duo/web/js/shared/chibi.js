/* chibi.js — DUO'nun iki kahramanı (3B chibi). Ayrıntı: docs/KIT.md

   await loadChibi();                              // preload içinde (iki karakter ≈ 0,9 MB)
   const can = createChibi({ kind:'boy', ...lookFor('boy','gunluk') });   // looks.js hazır kombinler; tek tek de verilebilir:
   createChibi({ kind:'girl', skin:'#f6cdb0', hair:'#5a3424', hairStyle:'uzun', eyes:'#6a4a2c', top:{type:'kazak',color:'#e8d5b8'}, bottom:{type:'kot',color:'#4a6c9c'}, shoes:{type:'spor',color:'#fff'}, accessory:['gozluk'], holo:null|'cyan'|'pink' })
   scene.add(can.group)                            // ayaklar y=0'da, yüzü +Z'ye bakar, boy ≈ 1,45 birim (can.group.scale ile büyüt)
   can.play('walk',{fade:.2, speed:1.2})           // speed: dünya birimi/sn (ayak kaymaz) — idle walk run jump wave cheer clap dance sit point think push sad hold hug
   can.setLook(v3|Object3D|null)  can.setEmotion('neutral'|'happy'|'surprised'|'love'|'sad'|'wink'|'laugh'|'think')  can.reach('L'|'R', dünyaV3|fn|null)  can.talk(true)
   her karede can.update(dt);   can.setOutfit({...}) kıyafet değiştir;  can.dispose()
   pair(a, b, 'hold'|'hug'|'sit', {pos, yaw, seat})  iki kişilik poz.   portraits([...görünümler]) → mağaza küçük resimleri (dataURL)

   Karakter başına tek çizim çağrısı (tek birleşik skinned mesh, tek malzeme, tek yüz dokusu), 21 kemik, < 12 bin üçgen; gölgesi ≈ 1300 üçgen.
   Ekranda küçük görünen karakter (boyu 150 pikselden kısa): createChibi({ ..., lod: 1 }) → üçgenin yarısından azı, aynı görünüş. */
import * as THREE from 'three';
import { mergeOutfit, resolveLook } from './chibi-parts.js';
import { faceTextures, EYES, MOUTHS, FACE } from './chibi-face.js';
import { CH, POSES, N as NP, BOY, KAFA, uzat } from './chibi-anim.js';
import { damp, clamp } from '../core/util.js';
import { shadowRange } from './golge.js';
import { bagla } from './bag.js';

const base = new URL('../../assets/shared/', import.meta.url).href, packs = {}, waiting = {};
async function fetchPack(kind) {
  const r = await fetch(`${base}chibi-${kind}.bin`); if (!r.ok) throw new Error('chibi-' + kind + ' yüklenemedi');
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), u = new Uint8Array(b, 4 + n); let o = 0; const parts = {}, sira = [];
  for (const [part, zone, nv, nf, ek] of head.parts) { // delta + bayt düzlemlerinden geri aç
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), ao = u.subarray(o + nv * 8, o + nv * 9), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4), ix = new Uint16Array(nf * 3);
    for (let k = 0; k < 3; k++) { let a = 0; const l = o + k * nv, h = o + (3 + k) * nv; for (let i = 0; i < nv; i++) { a = (a + u[l + i] + (u[h + i] << 8)) & 65535; pos[i * 3 + k] = a / 65535 * head.size + head.lo[k]; } }
    let x = 0, y = 0; for (let i = 0; i < nv; i++) { x = (x + u[o + 6 * nv + i]) & 255; y = (y + u[o + 7 * nv + i]) & 255; let a = x / 127.5 - 1, c = y / 127.5 - 1, z = 1 - Math.abs(a) - Math.abs(c); if (z < 0) { const t = a; a = (1 - Math.abs(c)) * (t >= 0 ? 1 : -1); c = (1 - Math.abs(t)) * (c >= 0 ? 1 : -1); } const m = Math.hypot(a, c, z) || 1; nor[i * 3] = a / m; nor[i * 3 + 1] = c / m; nor[i * 3 + 2] = z / m; }
    for (let k = 0; k < 4; k++) for (let i = 0; i < nv; i++) { si[i * 4 + k] = u[o + (9 + k) * nv + i]; sw[i * 4 + k] = u[o + (13 + k) * nv + i]; }
    o += nv * 17; let a = 0; const ni = nf * 3; for (let i = 0; i < ni; i++) ix[i] = a = (a + u[o + i] + (u[o + ni + i] << 8)) & 65535; o += ni * 2; const g = { zone, nv, pos, nor, ao, si, sw, ix }; if (ek) { /* saç: kesit, boy, tutam no, tel yönü */ g.tel = u.subarray(o, o + nv * 5); o += nv * 5; } (parts[part] ||= []).push(g); sira.push(g);
  }
  const sy = (await (seyrek ||= seyrekler()))[kind]; if (sy) sira.forEach((g, i) => Object.assign(g, sy[i]));
  return packs[kind] = { kind, bones: head.bones, parts };
}
/** Aynı köşelerin seyrek üçgen dizinleri (tools/uretim/chibi-seyrek.mjs): ix1 orta, ix2 kaba (yalnız gölge). Dosya yoksa tam ağ kullanılır */
let seyrek; const seyrekler = async () => { try {
  const r = await fetch(base + 'chibi-seyrek.bin'); if (!r.ok) throw 0; const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), u = new Uint8Array(b, 4 + n), out = {}; let o = 0;
  const al = n => { const d = new Uint16Array(n); let a = 0; for (let i = 0; i < n; i++) d[i] = a = (a + u[o + i] + (u[o + n + i] << 8)) & 65535; o += n * 2; return d; }; for (const [k, l] of head) out[k] = l.map(([a, c]) => ({ ix1: al(a), ix2: al(c) })); return out;
} catch { return {}; } };
/** Karakter verisini yükle (bir kez). kinds: ['boy','girl'] */
export const loadChibi = (kinds = ['boy', 'girl']) => Promise.all([].concat(kinds).map(k => packs[k] || (waiting[k] ||= fetchPack(k).catch(e => { delete waiting[k]; throw e; }))));

// ───────────────────────── Malzeme ─────────────────────────
const V_PARS = `attribute vec4 cA,cB,fx; attribute vec2 pat; varying vec4 vA,vB; varying vec4 vF; varying vec2 vP; varying vec3 vR,vT;
  vec3 lin(vec3 c){ return c*(c*(c*.305306011+.682171111)+.012522878); }`;
const V_MAIN = `vA=vec4(lin(cA.rgb),cA.a); vB=vec4(lin(cB.rgb),cB.a); vF=fx; vP=pat; vR=position; vR.y-=${BOY}*clamp((position.y-.16)/${.30 + BOY},0.,1.); vT=vec3(0.);`, V_TEL = 'if(abs(fx.x-2.)<.5){ vec2 o=fx.yz/127.5-1.; vec3 t=vec3(o,1.-abs(o.x)-abs(o.y)); if(t.z<0.) t.xy=(1.-abs(t.yx))*vec2(t.x<0.?-1.:1.,t.y<0.?-1.:1.); vT=normalMatrix*(skinMatrix*vec4(t,0.)).xyz; }'; // saç telinin görünüm uzayındaki yönü
const FACE_GLSL = `uniform sampler2D uFace,uIris; uniform vec4 uCell,uLook; uniform vec3 uIC; uniform float uBlush,uIS;
  vec3 un(vec4 t){ vec3 c=t.rgb/max(t.a,.004); return c*(c*(c*.305306011+.682171111)+.012522878); }
  /* x,y: yüz düzlemi (dinlenme pozu). Dönen: rgb + alfa */
  vec4 faceAt(vec2 q, float z){ if(z<.05) return vec4(0.); vec4 o=vec4(0.);
    vec2 e=(q-vec2(${FACE.eye.x0},${FACE.eye.y0}))/vec2(${FACE.eye.w},${FACE.eye.h}); if(e.x>0.&&e.x<1.&&e.y>0.&&e.y<1.){ vec2 cell=vec2((mod(uCell.x,2.)+e.x)*.5,1.-(floor(uCell.x*.5)+1.-e.y)*${(FACE.eyeH / FACE.H).toFixed(5)}); vec4 t=texture2D(uFace,cell); float m=texture2D(uIris,vec2(cell.x*.5,1.-(1.-cell.y)*${(FACE.H / (FACE.eyeH * 4)).toFixed(5)})).r;
      vec2 c=vec2(q.x<0.?-${FACE.ex}:${FACE.ex},${FACE.ey}); vec2 g=(q-c-uLook.xy)/(vec2(${FACE.iw},${FACE.ih})*uIS); if(q.x<0.&&uCell.z<.5) g.x=-g.x; vec4 ir=abs(g.x)<.5&&abs(g.y)<.5?texture2D(uIris,vec2(.5+(g.x+.5)*.5,.5*uCell.z+(g.y+.5)*.5)):vec4(0.);
      vec3 w=mix(vec3(.93,.94,.98),un(ir),ir.a); o=vec4(w,m); vec3 tc=un(t); o.rgb=mix(o.rgb,tc,t.a/max(t.a+o.a*(1.-t.a),.004)); o.a=t.a+o.a*(1.-t.a); }
    vec2 k=(q-vec2(${FACE.mouth.x0},${FACE.mouth.y0}))/vec2(${FACE.mouth.w},${FACE.mouth.h}); if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.){ vec4 t=texture2D(uFace,vec2((mod(uCell.y,4.)+k.x)*.25,(1.-floor(uCell.y*.25)+k.y)*${(FACE.mouthH / FACE.H).toFixed(5)})); if(t.a>.004) o=vec4(un(t),t.a); }
    return o; }`;
const F_PARS = `varying vec4 vA,vB; varying vec4 vF; varying vec2 vP; varying vec3 vR,vT; uniform vec3 uRim; uniform float uAmb,uTime; float chSpec; vec3 chSpecC; ${FACE_GLSL}
  float hs(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13+p.y); }
  float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
  float heart(vec2 p){ p.y+=.25; p.x=abs(p.x); if(p.y+p.x>1.) return length(p-vec2(.25,.75))-.3536; vec2 a=p-vec2(0.,1.),b=p-.5*max(p.x+p.y,0.); return sqrt(min(dot(a,a),dot(b,b)))*sign(p.x-p.y); }
  float star(vec2 p){ float a=atan(p.x,p.y); float s=6.28318/5.; a=abs(mod(a+s*.5,s)-s*.5); vec2 q=length(p)*vec2(cos(a),sin(a)); vec2 A=vec2(1.,0.),B=vec2(.42*cos(s*.5),.42*sin(s*.5)); vec2 e=B-A,w=q-A; return (w.x*e.y-w.y*e.x)/length(e); }
  float aa(float d){ float w=fwidth(d)*.7+1e-5; return smoothstep(w,-w,d); }
  bool ty(float t){ return abs(vF.x-t)<.5; }
  /* desen: 1 örgü 2 çizgi 3 kot 4 kalp puan 5 kareli 6 yıldız serpme 7 puantiye 8 degrade 9 kalın bant */
  /* kumaş kıvrımı (yükseklik). g: 1 üst, 2 pantolon; dikiş: d uzaklık, piksel altına inince söner */
  float kiv(vec3 r, float g){ float x=abs(r.x), a=0.; if(g<1.5){ vec2 q=vec2(x-.112,r.y-.755); float u=length(q); a=sin(atan(q.y,q.x)*7.+u*26.+sin(u*60.)*.6)*exp(-u*u*190.)*.6*step(x,.16)+sin(r.y*66.+sin(r.x*21.+1.3)*2.3+r.z*17.)*smoothstep(.62,.50,r.y)*.75*step(x,.15)+sin((x*.8-r.y*.6)*120.+r.z*22.)*smoothstep(.13,.20,x)*.55; }
    else a=sin(r.y*112.+r.x*34.+r.z*14.)*(exp(-(r.y-.262)*(r.y-.262)*420.)*.7+exp(-(r.y-.125)*(r.y-.125)*700.)*1.1)+sin((r.y-x*.9)*85.+r.z*26.)*exp(-(r.y-.405)*(r.y-.405)*600.)*.8; return a; }
  float dik(float d, float en){ float w=fwidth(d)*.7+1e-5; return smoothstep(w,-w,abs(d)-en)*min(1.,en*2.2/w); }
  float amb(vec2 q){ q=mat2(.985,.174,-.174,.985)*q; float a=abs(heart(q)+.03)-.082, b=heart((q-vec2(-.66,-.36))/.44)*.44; return min(max(a,.11-b),b); }
  vec3 cloth(vec3 c, vec3 d){ float k=floor(vF.y+.5); vec2 p=vP;
    if(k==1.){ if(vF.w>.5&&vF.w<1.5&&abs(vR.x)<.115){ /* saç örgüsü */ vec2 q=vec2(abs(abs(vR.x)-.040),vR.y); float s=sin(q.y*105.), v1=abs(q.x*sign(abs(vR.x)-.040)-.0085*s), z=smoothstep(.0085,.0,v1), z2=smoothstep(.0085,.0,abs(q.x*sign(abs(vR.x)-.040)+.0085*s)); c*=1.+(max(z,z2)-.45)*.26*smoothstep(.024,.018,q.x)-.16*dik(q.x-.022,.0016); } float r=sin(p.x*300.); float cc=sin(p.y*240.+abs(fract(p.x*24.)-.5)*9.); c*=.90+.10*smoothstep(-.6,.7,r)+.05*cc; }
    else if(k==2.){ c=mix(c,d,aa(abs(fract(p.y*17.)-.5)-.21)); }
    else if(k==3.){ float n=ns(p*vec2(420.,120.))*.5+ns(p*vec2(120.,420.))*.5; c*=.86+.28*n; float f=ns(p*9.)*.6+ns(p*21.)*.4; c=mix(c,c*1.35+.02,smoothstep(.45,.85,f)*.5); }
    else if(k==4.){ vec2 g=p*19.; g.x+=step(1.,mod(g.y,2.))*.5; vec2 f=fract(g)-.5; c=mix(c,d,aa(heart(f*3.1+vec2(0.,.35))*.3)); }
    else if(k==5.){ float a=smoothstep(.02,-.02,abs(fract(p.x*13.)-.5)-.24),b=smoothstep(.02,-.02,abs(fract(p.y*13.)-.5)-.24); c=mix(c,d,(a+b)*.42); float l=aa(abs(fract(p.x*13.+.5)-.5)-.035)+aa(abs(fract(p.y*13.+.5)-.5)-.035); c=mix(c,vec3(.95,.86,.7),min(1.,l)*.45); }
    else if(k==6.){ vec2 g=p*16.; vec2 i=floor(g),f=fract(g)-.5; f+=vec2(hs(i)-.5,hs(i+7.)-.5)*.45; float s=mix(.09,.24,hs(i+3.)); float a=hs(i+11.)*6.28; f=mat2(cos(a),-sin(a),sin(a),cos(a))*f; c=mix(c,d,aa(star(f/s)*s)*step(.3,hs(i+5.))); }
    else if(k==7.){ vec2 g=p*22.; g.x+=step(1.,mod(g.y,2.))*.5; c=mix(c,d,aa(length(fract(g)-.5)-.2)); }
    else if(k==8.){ c=mix(c,d,smoothstep(.72,.38,vR.y)); }
    else if(k==9.){ c=mix(c,d,aa(abs(p.y-.665)-.032)); }
    if(vF.w>.5&&vF.w<2.5){ float g=vF.w, e=(kiv(vR+vec3(0.,.007,0.),g)-kiv(vR,g)); c*=1.+clamp(e,-.8,.8)*.20;
      if(g>1.5){ /* pantolon: cep, ağ ve yan dikiş */ vec3 ip=k==3.?vec3(.62,.40,.19):c*1.5; float x=abs(vR.x), s=dik(vR.x,.0014)*step(.385,vR.y); if(vR.z<-.02){ vec2 q=vec2(x-.062,vR.y-.436); float b=max(max(abs(q.x)-.031,q.y-.030),-q.y-.040+abs(q.x)*.42); s=max(s,max(dik(b,.0015),dik(b+.0065,.0009))); c*=1.-.22*smoothstep(.012,.0,b)*step(0.,b); s=max(s,dik(vR.y-.484-x*.16,.0013)); } else if(vR.z>.02) s=max(s,dik(length(vec2(x-.128,vR.y-.500))-.050,.0013)*step(.44,vR.y)); c=mix(c,ip,s*.75); if(k==3.) c*=1.+.10*smoothstep(.05,.0,abs(x-.07))*smoothstep(.0,.05,abs(vR.z)); } }
    float w=floor(vF.z+.5); if(w>7.5){ float y=w>15.5?.678:.622; w=mod(w,8.); if(vR.z<-.02) c=mix(c,vB.rgb,aa(amb((vR.xy-vec2(0.,y))/.064))); } if(w>.5&&vR.z>.02){ vec2 q=(vR.xy-vec2(0.,.690))/.042; float s=w<1.5?heart(q*.92+vec2(0.,.3)):w<2.5?star(q*1.02+vec2(0.,-.08)):w<3.5?max(length(q)-.82,-(length(q-vec2(.38,.22))-.72)):w<4.5?min(abs(length(q)-.72)-.12,length(q)-.32):min(max(abs(q.y-.0)-.16,abs(q.x)-1.),9.); c=mix(c,d,aa(s)); }
    return c; }`;
const LAMBERT = `varying vec3 vViewPosition; struct LambertMaterial { vec3 diffuseColor; float specularStrength; };
  void RE_Direct_Lambert( const in IncidentLight L, const in vec3 gP, const in vec3 gN, const in vec3 gV, const in vec3 gC, const in LambertMaterial m, inout ReflectedLight R ) {
    float d=dot(gN,L.direction); float ao=vA.a; float w=smoothstep(-.42,.82,d); w=mix(w,smoothstep(-.12,.38,d),.45); vec3 t=vec3(w);
    if(ty(1.)) t=mix(t,vec3(1.),.22)+vec3(.13,.03,.02)*smoothstep(-.5,.05,d)*smoothstep(.62,.05,d); else t+=vec3(.03,.0,.06)*(1.-w);
    vec3 irr=t*L.color*mix(1.,ao,.62); R.directDiffuse+=irr*BRDF_Lambert(m.diffuseColor);
    vec3 h=normalize(L.direction+gV); float g=vB.a; chSpecC+=L.color*(pow(saturate(dot(gN,h)),mix(9.,90.,g))*g*g*.5)*ao; }
  void RE_IndirectDiffuse_Lambert( const in vec3 irr, const in vec3 gP, const in vec3 gN, const in vec3 gV, const in vec3 gC, const in LambertMaterial m, inout ReflectedLight R ) { R.indirectDiffuse+=irr*mix(.35,1.,vA.a)*uAmb*BRDF_Lambert(m.diffuseColor); }
  #define RE_Direct RE_Direct_Lambert
  #define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert`;
function solidMaterial(U) {
  const m = new THREE.MeshLambertMaterial({ color: '#fff', side: THREE.DoubleSide }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + V_PARS).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + V_MAIN + V_TEL);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + F_PARS).replace('#include <lights_lambert_pars_fragment>', LAMBERT)
      .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
      .replace('#include <color_fragment>', `chSpecC=vec3(0.); vec3 cc=vA.rgb; vec4 fc=vec4(0.); vec3 nv=normalize(vNormal), vv=normalize(vViewPosition); vec3 hl=vec3(0.);
        if(ty(1.)&&vF.w>.5){ vec2 b=vec2((abs(vR.x)-.150)/.052,(vR.y-1.012)/.034); cc=mix(cc,cc*vec3(1.05,.56,.55),exp(-dot(b,b)*1.3)*uBlush*step(0.,vR.z)); vec2 e2=vec2((abs(vR.x)-.268)/.03,(vR.y-1.06)/.05); cc=mix(cc,cc*vec3(1.,.72,.68),exp(-dot(e2,e2))*.6); vec2 n2=vec2(vR.x/.02,(vR.y-1.016)/.017); cc=mix(cc,cc*vec3(1.02,.74,.70),exp(-dot(n2,n2))*.42*step(.1,vR.z)); fc=faceAt(vR.xy,vR.z); cc=mix(cc,fc.rgb,fc.a); }
        else if(ty(2.)){ /* saç: tutam içi teller, kenarda gölge, tele dik parlaklık */ float id=floor(vP.x*.25+.5), u=vP.x-4.*id, k=smoothstep(.42,.10,fwidth(u)), s=hs(vec2(id,3.7)); float st=mix(.5,ns(vec2(u*4.+id*17.3,vP.y*2.2+id))*.6+ns(vec2(u*11.+id*7.1,vP.y*3.1))*.4,k);
          cc*=(.80+.20*s)*(.72+.56*st)*mix(.68,1.,smoothstep(1.02,.60,abs(u))); cc=mix(cc*vec3(.50,.45,.52),cc,smoothstep(.20,.92,vA.a)); cc=mix(cc,cc*1.30+vB.rgb*.05,smoothstep(.35,1.,vP.y)*.75);
          vec3 T=normalize(vT+vec3(1e-4)); float d=dot(T,normalize(vv+vec3(.12,.80,.10)))+(st-.5)*.34+(s-.5)*.16; hl=(cc*1.9+vB.rgb*.26+.016)*(exp(-d*d*30.)*.62+exp(-d*d*5.)*.12)*smoothstep(-.25,.45,nv.y+.25*nv.z)*vA.a*vA.a*(1.-.7*smoothstep(.72,1.,vP.y)); }
        else if(ty(3.)) cc=cloth(cc,vB.rgb);
        diffuseColor.rgb=cc;`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-min(1.,abs(dot(normal,vv))),2.6); outgoingLight+=uRim*fr*(.42+.58*saturate(normal.y*.6+.4))*vA.a*(.25+diffuseColor.rgb*1.4); outgoingLight+=hl*(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.02))*1.0+chSpecC*(ty(1.)?.35:1.);
        if(ty(5.)) outgoingLight+=vA.rgb*1.4; if(fc.a>.0){ float gw=fc.a*smoothstep(.55,.98,dot(fc.rgb,vec3(.3333))); outgoingLight+=vec3(.16)*gw; }
        #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'duo-chibi-9'; return m;
}
const HOLO = { cyan: ['#0b5fae', '#4fdcff', '#d8fbff'], pink: ['#96246f', '#ff74cf', '#ffe0f4'] };
function holoMaterial(U, tone) {
  const c = HOLO[tone] || HOLO.cyan; return new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false, depthFunc: THREE.LessEqualDepth, fog: false,
    uniforms: { ...U, c0: { value: new THREE.Color(c[0]) }, c1: { value: new THREE.Color(c[1]) }, c2: { value: new THREE.Color(c[2]) }, uGlow: { value: 1 } },
    vertexShader: `#include <common>\n#include <skinning_pars_vertex>\n${V_PARS}\nvarying vec3 vN,vV,vW; void main(){ ${V_MAIN}
      #include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>
      vec4 mv=modelViewMatrix*vec4(transformed,1.); vN=normalize(normalMatrix*objectNormal); vV=-mv.xyz; vW=(modelMatrix*vec4(transformed,1.)).xyz; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `#include <common>\nvarying vec3 vN,vV,vW; uniform vec3 c0,c1,c2; uniform float uGlow; ${F_PARS} void main(){ vec3 n=normalize(vN),v=normalize(vV); float f=1.-abs(dot(n,v)); float r=pow(f,2.2); float cr=smoothstep(.80,.30,vA.a); float lum=dot(vA.rgb,vec3(.3,.5,.2));
      float up=.5+.5*n.y; vec3 c=mix(c0,c1,.30+.34*up+lum*.30); c+=c1*r*1.5+c2*smoothstep(.62,.98,f)*1.0; c+=mix(c1,c2,.4)*cr*.75; float sc=.5+.5*sin(vW.y*210.-uTime*5.); c*=.90+.16*sc; float sw=exp(-pow((fract(vW.y*.55-uTime*.28)-.5)*16.,2.)); c+=c2*sw*.35; float a=.46+.30*r+.22*cr+.10*lum+sw*.1;
      if(ty(3.)){ vec3 q=cloth(vec3(0.),vec3(1.)); c+=c1*q.r*.12; }
      if(ty(1.)&&vF.w>.5){ vec4 t=faceAt(vR.xy,vR.z); float d=1.-dot(t.rgb,vec3(.3333)); c=mix(c,mix(c2*1.25,c0*.30,smoothstep(.15,.75,d)),t.a*.88); a=mix(a,.95,t.a); }
      gl_FragColor=vec4(c*uGlow,a); }` });
}

// ───────────────────────── Karakter ─────────────────────────
const v = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), e = new THREE.Euler(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qR = new THREE.Quaternion(), m4 = new THREE.Matrix4(), pole = new THREE.Vector3(), J = new THREE.Vector3();
const EMO = { // göz, ağız, iris, allık, iris boyu
  neutral: ['open', 'smile', 0, .55, 1], happy: ['happy', 'grin', 0, .85, 1], laugh: ['happy', 'laugh', 0, .95, 1], surprised: ['wide', 'o', 0, .6, .80], love: ['love', 'grin', 1, 1.15, 1.04], sad: ['sad', 'frown', 0, .45, .98], wink: ['wink', 'grin', 0, .85, 1], think: ['open', 'flat', 0, .5, 1], calm: ['closed', 'smile', 0, .7, 1] };
const GOZ = new Map(EYES.map((n, i) => [n, i])), AGIZ = new Map(MOUTHS.map((n, i) => [n, i])), KAPALI = new Set(['happy', 'wink', 'closed']), KONUS = ['small', 'o', 'grin', 'small', 'smile'];
/** İki kemikli IK: kök→hedef, kutup yönü pole; J'ye dirsek/diz konumunu yazar, hedefi erişime göre kısaltır */
function ik(root, target, l1, l2, pole) { const d = v2.copy(target).sub(root); let L = d.length(); const mx = (l1 + l2) * .9985, mn = Math.abs(l1 - l2) + .02; if (L < 1e-5) { d.set(0, -1, 0); L = 1e-5; } d.divideScalar(L); L = clamp(L, mn, mx); const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); v3.copy(pole).addScaledVector(d, -pole.dot(d)); if (v3.lengthSq() < 1e-6) v3.set(0, 0, 1).addScaledVector(d, -d.z); v3.normalize(); J.copy(root).addScaledVector(d, a).addScaledVector(v3, h); return target.copy(root).addScaledVector(d, L); }

export function createChibi(opts = {}) {
  const kind = opts.kind === 'girl' ? 'girl' : 'boy', group = new THREE.Group(); group.name = 'chibi-' + kind;
  const U = { uFace: { value: null }, uIris: { value: null }, uCell: { value: new THREE.Vector4(0, 0, 0, 0) }, uLook: { value: new THREE.Vector4() }, uIC: { value: new THREE.Color() }, uBlush: { value: .55 }, uIS: { value: 1 }, uRim: { value: new THREE.Color(opts.rim || '#b9ccff').multiplyScalar(opts.rimPower ?? .55) }, uAmb: { value: 1 }, uTime: { value: 0 } };
  let look = resolveLook(kind, opts), mesh, pre, mat, bones, B = {}, faceTx, dead = false, holo = opts.holo || null;
  const st = { t: 0, cur: null, prev: null, mix: 1, fade: .2, look: null, lx: 0, ly: 0, hx: 0, hy: 0, emo: 'neutral', blink: 2 + Math.random() * 2, bl: 0, talk: false, gl: 0, gx: 0, gy: 0, gt: 1.5, sway: [0, 0, 0, 0, 0, 0], reachL: null, reachR: null, rL: 0, rR: 0 };
  const P = new Float32Array(NP), PA = new Float32Array(NP), PB = new Float32Array(NP), lastPos = new THREE.Vector3(), vel = new THREE.Vector3(), rl = new THREE.Vector3(), rr = new THREE.Vector3(); let first = true;
  const rest = {}; let yan = null; const api = {
    group, kind, get look() { return look; }, get anim() { return st.cur?.name; }, get material() { return mat; }, uniforms: U, ready: null, headHeight: 1.14, height: 1.45,
    /** Kombini değiştir (verilmeyen alanlar korunur). {top, bottom, shoes, accessory, hair, hairStyle, skin, eyes, holo} */
    setOutfit(o) { if ('holo' in o) holo = o.holo; look = resolveLook(kind, { ...look, ...o }); if (packs[kind]) build(); return api; },
    /** opts: fade (sn), speed (yürü/koş: birim/sn; diğerlerinde hız çarpanı), loop, onEnd, seat, dir([x,y,z] point), arm */
    play(name, o = {}) { const d = POSES[name] || POSES.idle; if (st.cur?.name === name && !o.restart && d.loop !== false) { Object.assign(st.cur.o, o); return api; } PA.set(P); if (st.cur?.d.loop !== false) st.prev = st.cur; st.cur = { name: POSES[name] ? name : 'idle', d, o: { ...o }, t: 0, ph: ['walk', 'run'].includes(name) && ['walk', 'run'].includes(st.prev?.name) ? st.prev.ph : 0 }; st.from = PA; st.mix = 0; st.fade = o.fade ?? .22; if (d.emo && o.emotion !== false) { api.setEmotion(d.emo, d.loop === false ? d.dur + .6 : 0); st.auto = true; } else if (st.auto) api.setEmotion('neutral'); return api; },
    /** Yürüme/koşma hızını kare kare güncelle */ setSpeed(s) { if (st.cur) st.cur.o.speed = s; },
    setLook(t) { st.look = t || null; return api; },
    /** hold>0: o kadar saniye sonra neutral'a döner */ setEmotion(n, hold = 0) { if (EMO[n]) { st.emo = n; st.emoT = hold; st.auto = false; face(); } return api; }, get emotion() { return st.emo; },
    talk(on) { st.talk = on; if (!on) face(); return api; },
    /** Eli dünya noktasına uzat (Vector3 ya da fonksiyon); null → bırak */ reach(side, t) { st['reach' + side] = t; return api; },
    /** Kemik (dünya konumu için getWorldPosition): head, handL, handR, chest, hips… */ bone: n => B[n], get mesh() { return mesh; },
    /** Baş üstü noktası (etiket/balon için) */ headTop(out = new THREE.Vector3()) { return (B.head || group).getWorldPosition(out).add(v.set(0, B.head ? .55 : 1.5, 0).multiplyScalar(group.scale.y)); },
    update, dispose() { dead = true; group.removeFromParent(); mesh?.geometry.dispose(); mat?.dispose(); pre?.material.dispose(); mesh?.skeleton.dispose(); faceTx = null; },
  };
  function face() { const m = EMO[st.emo], c = U.uCell.value, bl = st.bl > 0 && !KAPALI.has(m[0]); c.x = GOZ.get(bl ? (st.bl > .035 && st.bl < .12 ? 'closed' : 'half') : m[0]) ?? -1; c.y = AGIZ.get(st.talk ? KONUS[Math.floor(st.t * 9 + Math.sin(st.t * 5) * 2) % 5 | 0] || 'small' : m[1]) ?? -1; c.z = m[2]; st.bk = m[3]; st.is = m[4]; }
  function build() {
    const pack = packs[kind], g = mergeOutfit(pack, look, opts.lod || 0); const tx = faceTextures(kind, look); U.uFace.value = tx.face; U.uIris.value = tx.iris; faceTx = tx;
    if (!bones) { bones = pack.bones.map(([n, p, pos]) => { const b = new THREE.Bone(); b.name = n; b.userData.r = new THREE.Vector3(pos[0], uzat(pos[1]), pos[2]); B[n] = b; return b; }); pack.bones.forEach(([n, p, pos], i) => { const b = bones[i]; if (p < 0) { group.add(b); b.position.copy(b.userData.r); } else { bones[p].add(b); b.position.copy(b.userData.r).sub(bones[p].userData.r); } }); const D = (a, b) => ({ d: B[b].userData.r.clone().sub(B[a].userData.r).normalize(), l: B[b].userData.r.distanceTo(B[a].userData.r) }); B.head.scale.setScalar(KAFA); for (const s of 'LR') { rest['a' + s] = D('arm' + s, 'fore' + s); rest['f' + s] = D('fore' + s, 'hand' + s); rest['t' + s] = D('thigh' + s, 'shin' + s); rest['s' + s] = D('shin' + s, 'foot' + s); }
      yan = ['L', 'R'].map((s, i) => ({ m: i ? -1 : 1, kol: i ? CH.rx : CH.lx, bacak: i ? CH.fr : CH.fl, arm: B['arm' + s], fore: B['fore' + s], hand: B['hand' + s], thigh: B['thigh' + s], shin: B['shin' + s], foot: B['foot' + s], f: B['foot' + s].userData.r, ra: rest['a' + s], rf: rest['f' + s], rt: rest['t' + s], rs: rest['s' + s], c: i ? rr : rl })); }
    const old = mesh, oldM = mat; mat = holo ? holoMaterial(U, holo) : solidMaterial(U); if (opts.receiveShadow && !holo) mat.name = 'chibi';
    mesh = new THREE.SkinnedMesh(g, mat); const inv = bones.map(b => new THREE.Matrix4().makeTranslation(-b.userData.r.x, -b.userData.r.y, -b.userData.r.z)); mesh.bind(new THREE.Skeleton(bones, inv), new THREE.Matrix4()); mesh.castShadow = !holo && opts.castShadow !== false; mesh.receiveShadow = !!opts.receiveShadow && !holo; mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .75, 0), 1.15); mesh.raycast = hit; mesh.renderOrder = holo ? 8 : 0; if (g.userData.golge) shadowRange(mesh, ...g.userData.golge);
    if (pre) { pre.removeFromParent(); pre.material.dispose(); pre = null; } if (holo) { pre = new THREE.SkinnedMesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide })); pre.bind(mesh.skeleton, new THREE.Matrix4()); pre.boundingSphere = mesh.boundingSphere; pre.renderOrder = 7; pre.raycast = () => {}; group.add(pre); }
    group.add(mesh); if (old) { old.removeFromParent(); old.geometry.dispose(); old.skeleton.dispose(); oldM.dispose(); } face(); update(0);
  }
  const inv = new THREE.Matrix4(), lr = new THREE.Ray(), bx = new THREE.Box3(new THREE.Vector3(-.3, 0, -.28), new THREE.Vector3(.3, 1.48, .3));
  function hit(rc, out) { inv.copy(group.matrixWorld).invert(); lr.copy(rc.ray).applyMatrix4(inv); const p = lr.intersectBox(bx, v); if (p) { p.applyMatrix4(group.matrixWorld); const d = rc.ray.origin.distanceTo(p); if (d >= rc.near && d <= rc.far) out.push({ distance: d, point: p.clone(), object: this }); } }

  function limb(up, lo, ra, rb, root, tgt, pol, parentQ) { // üst, alt kemik
    ik(root, tgt, ra.l, rb.l, pol); v.copy(J).sub(root).normalize(); q.setFromUnitVectors(ra.d, v); v.copy(tgt).sub(J).normalize(); q2.setFromUnitVectors(rb.d, v); if (parentQ) up.quaternion.copy(parentQ).invert().multiply(q); else up.quaternion.copy(q); lo.quaternion.copy(q).invert().multiply(q2); return q2; }
  // Kare işi bölük bölük durur: motor her bölüğü ayrı derler, ara sayılar bellekte çöp bırakmaz
  function update(dt) {
    if (!bones || dead) return; dt = Math.min(Math.max(dt, 0), .1); st.t += dt; U.uTime.value = st.t % 1000; const c = st.cur || (st.cur = { name: 'idle', d: POSES.idle, o: {}, t: 0, ph: 0 });
    poz(dt, c); bakis(dt); govde(); kollar(dt); bacaklar(); sac(dt); first = false;
  }
  function poz(dt, c) { // — poz —
    c.t += dt * (c.d.cycle ? 1 : c.o.speed || 1); if (c.d.cycle) c.ph += dt * c.d.cycle(c.o); POSES.base(PB, st.t); c.d.fn(PB, c.d.cycle ? c.ph : c.t, c.o, st.t, kind); st.mix = st.fade > 0 ? Math.min(1, st.mix + dt / st.fade) : 1; const k = st.mix * st.mix * (3 - 2 * st.mix); for (let i = 0; i < NP; i++) P[i] = PA[i] + (PB[i] - PA[i]) * k; if (first) P.set(PB);
    if (c.d.loop === false && c.t >= c.d.dur && !c.done) { c.done = true; c.o.onEnd?.(); if (st.cur === c && !c.o.hold) api.play(c.o.next || (st.prev?.d.loop !== false && st.prev?.name) || 'idle', { ...(st.prev?.o || {}), fade: .25 }); }
  }
  function bakis(dt) { // — bakış —
    let tx = 0, ty = 0; if (st.look) { const t = typeof st.look === 'function' ? st.look() : st.look; if (t) { t.isVector3 ? v.copy(t) : t.getWorldPosition(v); group.worldToLocal(v); v.y -= 1.10; const yaw = Math.atan2(v.x, v.z), d = Math.hypot(v.x, v.z); tx = Math.abs(yaw) > 2.3 ? 0 : clamp(yaw, -1.05, 1.05); ty = clamp(Math.atan2(v.y, d), -.55, .6); } } else { st.gt -= dt; if (st.gt < 0) { st.gt = 1.2 + Math.random() * 3; const z = Math.random() < .45; st.gx = z ? 0 : (Math.random() - .5) * .5; st.gy = z ? 0 : (Math.random() - .4) * .22; } }
    st.hx = damp(st.hx, tx * .72 + (st.look ? 0 : st.gx * .3), 6, dt); st.hy = damp(st.hy, ty * .7, 6, dt); const ex = clamp((st.look ? tx - st.hx : st.gx) * .05, -.0135, .0135), ey = clamp((st.look ? ty - st.hy : st.gy) * .05, -.010, .010); st.lx = damp(st.lx, ex + P[CH.ex] * .012, 16, dt); st.ly = damp(st.ly, ey + P[CH.ey] * .010, 16, dt); U.uLook.value.set(st.lx, st.ly, 0, 0);
    if (st.emoT > 0 && (st.emoT -= dt) <= 0) { st.emo = 'neutral'; face(); } st.blink -= dt; if (st.blink < 0) { st.bl = .001; st.blink = Math.random() < .15 ? .28 : 2 + Math.random() * 3.4; } if (st.bl > 0) { st.bl += dt; if (st.bl > .16) st.bl = 0; face(); } else if (st.talk) face(); U.uBlush.value = damp(U.uBlush.value, st.bk ?? .55, 5, dt); U.uIS.value = damp(U.uIS.value, st.is ?? 1, 12, dt);
  }
  function govde() { // — gövde —
    const r = B.hips.userData.r, sq = P[CH.sq]; B.hips.position.set(r.x + P[CH.x], r.y + P[CH.y] - BOY * clamp((-.30 - P[CH.y]) / .08), r.z + P[CH.z]); B.hips.quaternion.setFromEuler(e.set(P[CH.hx], P[CH.hy], P[CH.hz], 'YXZ')); B.spine.quaternion.setFromEuler(e.set(P[CH.sx], P[CH.sy], P[CH.sz], 'YXZ')); B.chest.quaternion.setFromEuler(e.set(P[CH.cx], P[CH.cy], P[CH.cz], 'YXZ')); B.neck.quaternion.setFromEuler(e.set(P[CH.nx] * .35 - st.hy * .3, P[CH.ny] * .35 + st.hx * .3, P[CH.nz] * .35, 'YXZ')); B.head.quaternion.setFromEuler(e.set(P[CH.nx] * .65 - st.hy * .7, P[CH.ny] * .65 + st.hx * .7, P[CH.nz] * .65, 'YXZ')); B.chest.scale.setScalar(1 + P[CH.br]); B.neck.scale.setScalar(1 / (1 + P[CH.br])); group.children.length && (B.hips.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)));
  }
  function kollar(dt) { // — kollar (göğüs uzayında) —
    st.rL = damp(st.rL, st.reachL ? 1 : 0, 9, dt); st.rR = damp(st.rR, st.reachR ? 1 : 0, 9, dt); let chestInv = null; if (st.rL > .01 || st.rR > .01) { B.chest.updateWorldMatrix(true, false); chestInv = m4.copy(B.chest.matrixWorld).invert(); }
    for (let i = 0; i < 2; i++) { const y = yan[i], o = y.kol, S = tmpS.copy(y.arm.position); tmpT.set(S.x + P[o], S.y + P[o + 1], S.z + P[o + 2]); pole.set(P[o + 3], P[o + 4], P[o + 5]); const w = i ? st.rR : st.rL, rt = i ? st.reachR : st.reachL; if (w > .01) { if (rt) y.c.copy(typeof rt === 'function' ? rt() : rt); tmpT.lerp(v.copy(y.c).applyMatrix4(chestInv), w); }
      limb(y.arm, y.fore, y.ra, y.rf, S, tmpT, pole, null); y.hand.quaternion.setFromEuler(e.set(P[o + 6], P[o + 7], P[o + 8])); }
  }
  function bacaklar() { // — bacaklar (grup uzayında) —
    for (let i = 0; i < 2; i++) { const y = yan[i], o = y.bacak, hipq = B.hips.quaternion, S = tmpS.copy(y.thigh.position).multiply(B.hips.scale).applyQuaternion(hipq).add(B.hips.position), f = y.f; tmpT.set(f.x + P[o], f.y + P[o + 1], f.z + P[o + 2]); pole.set(y.m * P[o + 5], P[o + 6], 1); const lq = limb(y.thigh, y.shin, y.rt, y.rs, S, tmpT, pole, hipq); y.foot.quaternion.copy(lq).invert().multiply(qR.setFromEuler(e.set(P[o + 3], P[o + 4], 0, 'YXZ'))); }
  }
  function sac(dt) { // — saç salınımı —
    group.getWorldPosition(v); if (first) lastPos.copy(v); const kd = dt > 0 ? 1 / dt : 0; v2.copy(v).sub(lastPos).multiplyScalar(kd); lastPos.copy(v); if (v2.lengthSq() > 60) v2.set(0, 0, 0); vel.lerp(v2, 1 - Math.exp(-10 * dt)); group.getWorldQuaternion(qR); v.copy(vel).applyQuaternion(qR.invert()); const s = st.sway, bob = (P[CH.y] - (st.py || 0)) * kd; st.py = P[CH.y]; const wind = Math.sin(st.t * 1.3) * .025 + Math.sin(st.t * 2.9 + 1) * .012, gx = clamp(v.z * .22 - bob * .10 - P[CH.nx] * .6 - P[CH.hx] * .7 - P[CH.sx], -.7, .8) + wind, gz = clamp(-v.x * .2 - P[CH.nz] * .8 - P[CH.hz] - st.hx * .12, -.6, .6) + wind * .7;
    for (let a = 0, n = Math.max(1, Math.ceil(dt / .02)), h = dt / n; a < n; a++) { s[1] += ((gx - s[0]) * 70 - s[1] * 7) * h; s[0] += s[1] * h; s[3] += ((gz - s[2]) * 70 - s[3] * 7) * h; s[2] += s[3] * h; } B.hair1.quaternion.setFromEuler(e.set(clamp(s[0], -.12, .9) * .55, 0, s[2] * .5)); B.hair2.quaternion.setFromEuler(e.set(clamp(s[0], -.2, .9) * .7, 0, s[2] * .7)); B.lockL.quaternion.setFromEuler(e.set(clamp(s[0], -.3, .8) * .7, 0, Math.max(-.05, s[2]) * .8)); B.lockR.quaternion.setFromEuler(e.set(clamp(s[0], -.3, .8) * .7, 0, Math.min(.05, s[2]) * .8));
  }
  const tmpS = new THREE.Vector3(), tmpT = new THREE.Vector3();
  api.ready = packs[kind] ? (build(), Promise.resolve(api)) : loadChibi([kind]).then(() => { if (!dead) build(); return api; }); api.setEmotion(opts.emotion || 'neutral'); api.play(opts.anim || 'idle', { fade: 0 }); return api;
}

// ───────────────────────── İkili pozlar ─────────────────────────
/** a: soldaki (ekranda sol), b: sağdaki. mode: 'hold' el ele · 'hug' sarılma · 'sit' yan yana oturup sarılma. pos: Vector3, yaw: baktıkları yön, seat: oturma yüksekliği, gap: aralık. Dönüş: bırakma fonksiyonu */
export function pair(a, b, mode = 'hold', { pos = new THREE.Vector3(), yaw = 0, seat = .30, gap, fade = .35 } = {}) {
  const put = (c, x, z, ry) => { v.set(x, 0, z).applyAxisAngle(v2.set(0, 1, 0), yaw); c.group.position.copy(pos).add(v); c.group.rotation.y = yaw + ry; }, mid = new THREE.Vector3(), A = new THREE.Vector3(), Bp = new THREE.Vector3(); let free = () => {};
  if (mode === 'hug') { const g = (gap ?? .36) / 2; put(a, -g, 0, Math.PI / 2 - .42); put(b, g, 0, -Math.PI / 2 + .42); a.play('hug', { fade, lead: true }); b.play('hug', { fade }); a.setEmotion('calm'); b.setEmotion('calm'); }
  else if (mode === 'sit') { const g = (gap ?? .37) / 2; put(a, -g, 0, .06); put(b, g, 0, -.10); a.play('sit', { fade, seat, lean: -.05, pairArm: 'L' }); b.play('sit', { fade, seat, lean: .13 }); a.reach('L', () => { b.group.updateWorldMatrix(true, false); return (b.bone('armL') || b.group).getWorldPosition(A).add(v.set(-.01, -.045, .035).applyQuaternion(b.group.quaternion)); }); }
  else { const g = (gap ?? .56) / 2; put(a, -g, 0, .10); put(b, g, 0, -.10); a.play('hold', { fade }); b.play('hold', { fade }); const f = () => { a.group.getWorldPosition(A); b.group.getWorldPosition(Bp); mid.addVectors(A, Bp).multiplyScalar(.5); mid.y += .585 * a.group.scale.y + Math.sin(performance.now() / 700) * .012; return mid; }; a.reach('L', f); b.reach('R', f); }
  return () => { a.reach('L', null); b.reach('R', null); };
}
/** Mağaza/kart küçük resimleri. looks: createChibi seçenekleri dizisi (+ isteğe bağlı anim, emotion, frame:'full'|'bust'). Tek geçici WebGL bağlamı kullanır. */
export async function portraits(looks, { w = 240, h = 320, bg = null } = {}) {
  await loadChibi([...new Set(looks.map(l => l.kind || 'boy'))]); const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); const birak = bagla(r); r.setSize(w, h, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, w / h, .1, 20), out = []; if (bg) s.background = new THREE.Color(bg);
  s.add(new THREE.HemisphereLight('#cfd8ff', '#8a5a78', 1.9)); const k = new THREE.DirectionalLight('#ffe9d2', 3); k.position.set(-2, 3, 4); s.add(k);
  for (const l of looks) { const ch = createChibi(l); ch.play(l.anim || 'idle', { fade: 0 }); for (let i = 0; i < 6; i++) ch.update(.05); ch.group.rotation.y = l.turn ?? .28; s.add(ch.group); if (l.frame === 'bust') { const z = 2 * Math.max(1.18, 1.0 / Math.min(1, cam.aspect)); cam.position.set(0, 1.1, z); cam.lookAt(0, 1.08, 0); } else { cam.position.set(0, .95, 4.1); cam.lookAt(0, .74, 0); } r.render(s, cam); out.push(c.toDataURL('image/webp', .9)); ch.dispose(); await new Promise(f => setTimeout(f)); }
  r.dispose(); r.forceContextLoss(); birak(); return out;
}
export { faceTextures };
