// Adanın gereçleri: hepsi aynı ışık modelini kullanır (pişmiş güneş görünürlüğü ×4 yön + yakın gölge + gök/yer ışığı + fener haritası + ufuk sisi).
// Tek tek three ışıkları yalnız karakterler içindir; dünya onlara bakmaz, bu yüzden ışık eklemek gölgelendirici derletmez.
import { THREE } from '../../shared/gfx3d.js';

export const X0 = -64, Z0 = -52, EN = 128, BOY = 104;
const v3 = (...a) => ({ value: new THREE.Vector3(...a) }), v4 = (...a) => ({ value: new THREE.Vector4(...a) }), f = v => ({ value: v }), renk = c => ({ value: new THREE.Color(c) });

/** Bütün gereçlerin ortak değerleri; gun.js / dunya.js yazar */
export const createU = stage => {
  const bos = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); bos.needsUpdate = true;
  const U = {
    uT: stage.uniforms.time, uPx: stage.uniforms.px, uDpr: stage.uniforms.dpr, uSv: v4(0, 0, 1, 0), uGd: v3(-.8, .315, .5), uGc: renk('#ffb870'), uGk: renk('#7a86b8'), uYr: renk('#6a5a4a'), uUf: renk('#ffc890'), uUg: renk('#ffd9a0'), uSis: f(.006), uGece: f(0), uLam: f(0), uYag: f(0),
    uGm: { value: new THREE.Matrix4() }, uGt: { get value() { return stage.ada_gunes?.shadow.map?.texture || bos; }, set value(_) {} }, uGp: v4(1 / 1024, 0, 0, 0), uK1: v4(0, -99, 0, 0), uK2: v4(0, -99, 0, 0), uKs: v3(), uKh: v3(),
    uIsik1: f(null), uIsik2: f(null), uFener: f(bos), uDoku: f(null), uZemin: f(null), uRenk: f(null), uMaske: f(null), uYuk: f(null), uYap: f(null), uGur: f(null), uGok: f(null), uRuz: v4(.7, .7, 0, 1), uUst: renk('#4a6ab0'), uOrt: renk('#ffb58a'), uAy: v4(.28, .6, -.42, 0), uBlt: renk('#fff'), uBlg: renk('#c88'), uYil: f(0), uSelale: v3(-.55, 1.55, -20.2), uSuS: renk('#5fc8c8'), uSuD: renk('#1f5f86'),
  };
  U.bos = bos; return U;
};

const ORTAK = `
uniform float uT,uGece,uLam,uSis,uYag; uniform vec3 uGd,uGc,uGk,uYr,uUf,uUg; uniform vec4 uSv;
vec3 ufuk(vec3 d){ float s=max(0.,.5+.5*dot(normalize(d.xz+1e-4),normalize(uGd.xz+1e-4))); return mix(uUf,uUg,s*s*s*(1.-uGece)); }
vec3 sisle(vec3 c, vec3 w){ vec3 d=w-cameraPosition; float l=length(d); float k=l*uSis; return mix(c,ufuk(d),1.-exp(-k*k-k*.25)); }`;
const DOGR = `vec3 dog(vec3 c){ return c*(c*(c*.305306011+.682171111)+.012522878); }`;
/* yakın gölge: yalnız karakter ve sonradan konan eşyalar düşürür */
const GOLGE = `
#include <packing>
uniform sampler2D uGt; uniform vec4 uGp,uK1,uK2; varying vec3 vG;
float gd(vec2 p){ return unpackRGBAToDepth(texture2D(uGt,p)); }
float golge(){ vec2 a=abs(vG.xy-.5); if(uGp.y<.5||max(a.x,a.y)>.5||vG.z>1.) return 1.; float z=vG.z-.0012; vec2 e=vec2(uGp.x,-uGp.x)*.9; float s=step(z,gd(vG.xy+e.xx))+step(z,gd(vG.xy+e.xy))+step(z,gd(vG.xy+e.yx))+step(z,gd(vG.xy+e.yy)); return mix(1.,s*.25,smoothstep(.5,.42,max(a.x,a.y))); }
float temas(vec3 w){ vec3 a=w-uK1.xyz,b=w-uK2.xyz; a.y*=.6; b.y*=.6; return (1.-.42*uK1.w*exp(-dot(a,a)*9.))*(1.-.42*uK2.w*exp(-dot(b,b)*9.)); }`;
const VG = `uniform mat4 uGm; varying vec3 vG;`;
const FENER = `uniform sampler2D uFener; vec3 fener(vec3 w){ vec4 l=texture2D(uFener,(w.xz-vec2(${X0}.,${Z0}.))/vec2(${EN}.,${BOY}.)); float h=l.a*20.-2.-w.y; vec3 f=l.rgb*l.rgb*3.2*uGece*exp(-max(h*.13,-h*.7)); return f/(1.+max(0.,f.r-.8)*.5); }`; // omuz: çok lambalı odada zemin ve eşya beyaza patlamasın
const KES = `uniform vec3 uKs,uKh; float kes(vec3 w){ vec3 d=uKh-uKs; float t=clamp(dot(w-uKs,d)/dot(d,d),0.,.88); float r=length(w-uKs-d*t); return smoothstep(.55,1.35,r-(1.-t)*.9); }
float bay(vec2 p){ vec2 q=floor(mod(p,4.)); vec4 m=q.y<1.?vec4(0.,8.,2.,10.):q.y<2.?vec4(12.,4.,14.,6.):q.y<3.?vec4(3.,11.,1.,9.):vec4(15.,7.,13.,5.); return ((q.x<1.?m.x:q.x<2.?m.y:q.x<3.?m.z:m.w)+.5)/16.; }`;
const gerec = (U, ad, o) => { const m = new THREE.ShaderMaterial({ uniforms: U, ...o }); m.name = 'ada-' + ad; m.toneMapped = false; return m; };

// ───────── arazi ─────────
export const arazi = U => gerec(U, 'arazi', { vertexShader: `${VG} varying vec3 vW,vN; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normal; vec4 g=uGm*w; vG=g.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `${ORTAK}${GOLGE}${FENER} uniform sampler2D uRenk,uMaske,uZemin,uIsik1,uIsik2; varying vec3 vW,vN;
  void main(){ vec2 q=(vW.xz-vec2(${X0}.,${Z0}.))/vec2(${EN}.,${BOY}.); vec3 c=texture2D(uRenk,q).rgb; vec3 m=texture2D(uMaske,q).rgb; vec3 s1=texture2D(uIsik1,q).rgb; vec3 s2=texture2D(uIsik2,q).rgb;
    vec2 t=vW.xz*.42; vec4 z=texture2D(uZemin,t); vec3 n=normalize(vN); float ym=clamp(1.-dot(m,vec3(1.)),0.,1.);
    float d=dot(z,vec4(ym,m))/max(.001,ym+m.r+m.g+m.b); float uz=texture2D(uZemin,vW.xz*.057).r; c*=(.12+1.76*d)*(.72+.56*uz);
    float dik=smoothstep(.66,.48,n.y); if(dik>0.){ float kz=texture2D(uZemin,vec2(vW.x+vW.z,vW.y*1.1)*.36).a; c=mix(c,vec3(.30,.262,.225)*(.25+1.5*kz),dik); }
    float gv=s1.r*uSv.x+s1.g*uSv.y+s1.b*uSv.z+s2.r*uSv.w; vec2 mg=abs(vW.xz-vec2(-.5,-23.7)); if(mg.x<3.4&&mg.y<3.4&&vW.y<5.6){ gv=0.; s2.g*=.34; } float ndl=max(0.,dot(n,uGd)*.78+.22); float g=golge();
    vec3 L=uGc*gv*ndl*g+mix(uYr,uGk,n.y*.5+.5)*s2.g*temas(vW)+fener(vW); c*=1.-uYag*.28; gl_FragColor=vec4(sisle(c*L,vW),1.); }` });

// ───────── katı nesneler (yapı, kaya, gövde, çit) ─────────
const KATI_V = `${VG} attribute vec4 c,m,s; attribute vec2 u; varying vec3 vW,vN,vC; varying vec4 vI; varying vec3 vU; ${DOGR} uniform vec4 uSv; uniform vec4 uRuz; uniform float uT;

#include <batching_pars_vertex>
  void main(){ vec3 p=position; vec3 no=normal;
    #ifdef USE_BATCHING
      mat4 bm=getBatchingMatrix(getIndirectIndex(gl_DrawID)); p=(bm*vec4(p,1.)).xyz; no=normalize(mat3(bm)*no);
    #endif
    vec4 w=modelMatrix*vec4(p,1.); vC=dog(c.rgb);
    #ifdef USE_BATCHING_COLOR
      vC*=getBatchingColor(getIndirectIndex(gl_DrawID));
    #endif
    vN=normalize(mat3(modelMatrix)*no); vW=w.xyz; vU=vec3(u/512.,m.x); vI=vec4(dot(s,uSv),c.a,m.y/255.,0.); vec4 g=uGm*w; vG=g.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const katiF = kes => `precision highp sampler2DArray; ${ORTAK}${GOLGE}${FENER}${kes ? KES : ''} uniform sampler2DArray uDoku; varying vec3 vW,vN,vC; varying vec4 vI; varying vec3 vU;
  void main(){ ${kes ? 'if(kes(vW)<bay(gl_FragCoord.xy)) discard;' : ''} float d=texture(uDoku,vec3(vU.xy,floor(vU.z+.5))).r*2.; vec3 c=vC*mix(1.,d,.92); vec3 n=normalize(vN); float ndl=max(0.,dot(n,uGd)*.72+.28);
    vec3 L=uGc*vI.x*ndl*golge()+mix(uYr,uGk,n.y*.5+.5)*vI.y+fener(vW)*(.45+.55*vI.y); L=max(L,vec3(.02)); c*=1.-uYag*.18*max(0.,n.y); vec3 o=c*L+vC*vI.z*(.25+3.4*uLam); gl_FragColor=vec4(sisle(o,vW),1.); }`;
export const kati = (U, kes) => gerec(U, 'kati' + (kes ? '-kes' : ''), { vertexShader: KATI_V, fragmentShader: katiF(kes) });

// ───────── yaprak kartları ─────────
export const yaprak = U => gerec(U, 'yaprak', { side: THREE.DoubleSide, alphaToCoverage: true, vertexShader: `${DOGR}
#include <common>
#include <batching_pars_vertex>
attribute vec4 c,m,s; attribute vec2 u; varying vec3 vW,vC,vN; varying vec4 vI; varying vec2 vU; uniform vec4 uSv,uRuz; uniform float uT;
  void main(){ vec3 p0=position,n0=normal; vec3 rb=vec3(1.);
#ifdef USE_BATCHING
    mat4 B=getBatchingMatrix(getIndirectIndex(gl_DrawID)); p0=(B*vec4(p0,1.)).xyz; n0=normalize(mat3(B)*n0);
    #ifdef USE_BATCHING_COLOR
    rb=getBatchingColor(getIndirectIndex(gl_DrawID)).rgb;
    #endif
#endif
    vec4 w=modelMatrix*vec4(p0,1.); float k=m.z/255.*uRuz.w; float a=uT*1.7+w.x*.35+w.z*.27, b=uT*4.1+w.x*1.7+w.y*2.1; w.xz+=uRuz.xy*k*(sin(a)*.09+sin(b)*.030+.03); w.y+=sin(b*.8+1.)*k*.022; vW=w.xyz; vC=dog(c.rgb)*rb; vN=n0; vU=u/16384.; vI=vec4(dot(s,uSv),c.a,m.y/255.,0.); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `${ORTAK}${FENER}${KES} uniform sampler2D uYap; varying vec3 vW,vC,vN; varying vec4 vI; varying vec2 vU;
  void main(){ vec4 t=texture2D(uYap,vU); vec2 fw=fwidth(vU)*1024.; float mp=max(0.,log2(max(fw.x,fw.y))); float al=(t.a*(1.+mp*.28)-.42)/max(fwidth(t.a),.08)+.5; if(al<.35||kes(vW)<bay(gl_FragCoord.xy)) discard;
    vec3 c=t.rgb*vC*1.55; vec3 n=normalize(vN); float ndl=dot(n,uGd); vec3 V=normalize(cameraPosition-vW); float ark=pow(max(0.,-dot(V,uGd)),3.)*.75; float isi=max(0.,ndl*.62+.38)+ark;
    vec3 L=uGc*vI.x*isi+mix(uYr,uGk,n.y*.5+.5)*vI.y+fener(vW)*.7; gl_FragColor=vec4(sisle(c*L+vC*vI.z*(.2+2.6*uLam),vW),clamp(al,0.,1.)); }` });

// ───────── çim: oyuncunun çevresinde sarılan tutam halkası ─────────
export const CIM = 30;
export const cim = U => gerec(U, 'cim', { side: THREE.DoubleSide, vertexShader: `attribute vec4 o; uniform sampler2D uYuk,uRenk,uIsik1,uIsik2; uniform vec3 uKh; uniform vec4 uSv,uRuz,uK1,uK2; uniform float uT; varying vec3 vC,vW; varying vec2 vI;
  void main(){ vec2 g=o.xy*${CIM}.; vec2 p=floor((uKh.xz-g)/${CIM}.+.5)*${CIM}.+g; vec2 q=(p-vec2(${X0}.,${Z0}.))/vec2(${EN}.,${BOY}.); vec3 s2=texture2D(uIsik2,q).rgb; float r=length(p-uKh.xz); float yk=s2.b*smoothstep(${CIM / 2}.,${CIM / 2 - 5}.,r)*smoothstep(.35,.75,s2.b+o.w*.3);
    float h=yk*(.55+.75*o.w)*.30; if(h<.03){ gl_Position=vec4(2.,2.,2.,1.); return; } float a=o.z*6.2832,ca=cos(a),sa=sin(a); vec3 b=position; b.xz=mat2(ca,-sa,sa,ca)*b.xz*(.8+.5*o.w); float y=texture2D(uYuk,q).r; vec3 w=vec3(p.x+b.x,y-.02+b.y*h,p.y+b.z);
    float k=b.y*b.y; float rz=sin(uT*1.9+p.x*.45+p.y*.33)*.5+sin(uT*4.3+p.x*1.9)*.18+.35; w.xz+=uRuz.xy*rz*k*.085*uRuz.w; vec2 e=w.xz-uK1.xz; float z=dot(e,e); w.xz+=e/sqrt(z+.01)*k*.20*exp(-z*5.)*uK1.w; e=w.xz-uK2.xz; z=dot(e,e); w.xz+=e/sqrt(z+.01)*k*.20*exp(-z*5.)*uK2.w;
    vec3 c=texture2D(uRenk,q).rgb; vC=c*(.62+.62*b.y)*mix(vec3(1.),vec3(1.18,1.12,.72),b.y*o.w); if(o.w>.965&&b.y>.9) vC=mix(vC,o.z>.66?vec3(1.,.82,.25):o.z>.33?vec3(1.,.93,.86):vec3(.92,.5,.62),.7); vec3 s1=texture2D(uIsik1,q).rgb; vI=vec2(s1.r*uSv.x+s1.g*uSv.y+s1.b*uSv.z+s2.r*uSv.w,s2.g); vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
  fragmentShader: `${ORTAK}${FENER} varying vec3 vC,vW; varying vec2 vI; void main(){ vec3 V=normalize(cameraPosition-vW); float ark=pow(max(0.,-dot(V,uGd)),3.)*.5; vec3 L=uGc*vI.x*(.62+.38*uGd.y+ark)+uGk*vI.y+fener(vW); gl_FragColor=vec4(sisle(vC*L,vW),1.); }` });

// ───────── su ─────────
const GOKR = `uniform vec3 uUst,uOrt; vec3 gokR(vec3 d){ float h=max(d.y,0.); vec3 c=mix(ufuk(d),uOrt,smoothstep(0.,.16,h)); return mix(c,uUst,smoothstep(.08,.62,h)); }`;
export const deniz = U => gerec(U, 'deniz', { vertexShader: `varying vec3 vW; uniform float uT; void main(){ vec4 w=modelMatrix*vec4(position,1.); w.y+=sin(uT*.55)*.035; vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `${ORTAK}${GOKR}${FENER} uniform sampler2D uYuk,uGur; uniform vec3 uSuS,uSuD; varying vec3 vW;
  void main(){ vec2 p=vW.xz; vec2 q=(p-vec2(${X0}.,${Z0}.))/vec2(${EN}.,${BOY}.); vec2 kq=abs(q-.5); float ic=smoothstep(.5,.47,max(kq.x,kq.y)); vec2 yk=texture2D(uYuk,clamp(q,0.,1.)).rg; float h=mix(-6.,yk.r,ic), ky=mix(9.,yk.g,ic); float d=max(0.,vW.y-h); vec3 V=cameraPosition-vW; float uz=length(V); V/=uz;
    vec4 a=texture2D(uGur,p*.055+vec2(uT*.012,uT*.008)),b=texture2D(uGur,p*.13+vec2(-uT*.016,uT*.021)),e=texture2D(uGur,p*.011-vec2(uT*.003,0.)); vec2 dl=(a.xy+b.xy-1.)*(.55+.4*e.z); vec3 n=normalize(vec3(dl.x*.42,1.,dl.y*.42)); float ks=1./(1.+uz*.012); n=normalize(mix(vec3(0.,1.,0.),n,ks));
    float fr=.03+.56*pow(1.-max(0.,dot(n,V)),3.6); vec3 c=mix(vec3(.74,.70,.52)*.8,uSuS,smoothstep(0.,.55,d)); c=mix(c,uSuD,smoothstep(.6,3.6,d+e.z*.5)); float isk=uGc.g*.62+uGk.g*.62; c*=(uGc*.55+uGk*.92); c*=.92+.16*a.z;
    float kt=smoothstep(.62,.9,b.z*.55+a.z*.55)*smoothstep(1.9,.3,d)*.32; c+=kt*(uGc*.6+uGk*.3);
    vec3 R=reflect(-V,n); R.y=abs(R.y); c=mix(c,gokR(R),fr);
    float ga=pow(max(0.,dot(R,normalize(uGd+vec3(0.,.02,0.)))),mix(240.,70.,uGece)); c+=uGc*ga*2.6*step(.32,b.w+a.w*.3)*(1.-.4*uGece);
    float kf=ky+(e.x-.5)*.9+(b.z-.5)*.34; float dv=fract(kf*.42+uT*.085+e.y*1.4); float kp=smoothstep(.42,.10,kf)*.95+smoothstep(.80,.97,dv)*smoothstep(1.,.985,dv)*smoothstep(3.6,1.1,kf)*.9; kp*=smoothstep(.16,.60,b.z*.55+a.w*.6+.22*smoothstep(.5,.0,kf)); kp*=ic; c=mix(c,(uGc*.62+uGk*.85),clamp(kp,0.,.88)); c+=fener(vW)*.35;
    gl_FragColor=vec4(sisle(c,vW),1.); }` });
export const tatli = U => gerec(U, 'su', { side: THREE.DoubleSide, vertexShader: `attribute vec4 m; attribute vec2 u; varying vec3 vW; varying vec2 vU; varying vec3 vK; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vU=u/256.; vK=vec3(m.x/100.,m.y/255.,m.z); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `${ORTAK}${GOKR}${FENER} uniform sampler2D uGur; uniform vec3 uSelale; uniform vec3 uSuS,uSuD; varying vec3 vW; varying vec2 vU; varying vec3 vK;
  void main(){ vec3 V=normalize(cameraPosition-vW); vec3 I=uGc*.5+uGk*.8; vec3 c; if(vK.z>1.5){ float y=vU.y-uT*2.9; float a=texture2D(uGur,vec2(vU.x*.32,y*.10)).z,b=texture2D(uGur,vec2(vU.x*.9+.3,y*.23+.4)).w; float k=smoothstep(.30,.75,a*.62+b*.5+smoothstep(.72,1.,vK.x)*.25+smoothstep(.70,1.,vK.y)*.5+smoothstep(.10,.0,vK.y)*.25); if(vK.x>.80+a*.32) discard; c=mix(vec3(.30,.66,.74),vec3(.90,1.,1.06),k)*I*1.08; }
    else { float ak=step(.5,vK.z); vec2 p=mix(vW.xz,vec2(vU.x,vU.y-uT*1.15),ak); float r=distance(vW.xz,uSelale.xz); vec4 a=texture2D(uGur,p*vec2(.16,mix(.16,.09,ak))+vec2(0.,uT*.012)),b=texture2D(uGur,p*vec2(.41,mix(.41,.2,ak))-vec2(uT*.02,0.)); vec2 dl=(a.xy+b.xy-1.); float hk=(1.-ak)*exp(-r*.22)*sin(r*5.2-uT*5.); dl+=normalize(vW.xz-uSelale.xz+.001)*hk*.45; vec3 n=normalize(vec3(dl.x*.36,1.,dl.y*.36));
      float dr=1.-vK.x; c=mix(vec3(.60,.72,.50)*.75,uSuS*.92,smoothstep(.0,.30,dr)); c=mix(c,uSuD*1.15,smoothstep(.2,.85,dr)*.75); c*=I; float fr=.04+.62*pow(1.-max(0.,dot(n,V)),3.6); vec3 R=reflect(-V,n); R.y=abs(R.y); c=mix(c,gokR(R)*.92,fr); c+=uGc*pow(max(0.,dot(R,uGd)),120.)*1.6;
      float kp=smoothstep(.95,1.03,vK.x+(b.z-.5)*.13)*.7+vK.y*smoothstep(.34,.66,a.z*.6+b.w*.6)+(1.-ak)*smoothstep(3.1,.7,r+(a.w-.5)*2.2)*.95+smoothstep(.70,.86,a.w*.6+b.z*.5)*.35*ak; c=mix(c,I*vec3(.95,1.02,1.06),clamp(kp,0.,.95)); }
    c+=fener(vW)*.4; gl_FragColor=vec4(sisle(c,vW),1.); }` });

// ───────── gök ─────────
export const gok = U => gerec(U, 'gok', { side: THREE.BackSide, depthWrite: false, vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
  fragmentShader: `${ORTAK}${GOKR} uniform sampler2D uGok,uGur; uniform vec4 uAy; uniform vec3 uBlt,uBlg; uniform float uYil; varying vec3 vD;
  float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13+p.y); }
  void main(){ vec3 d=normalize(vD); vec3 c=gokR(d); float s=dot(d,uGd); float gn=(1.-uGece); c+=uGc*gn*(pow(max(0.,s),10.)*.18+pow(max(0.,s),90.)*.42); 
    if(uYil>.01&&d.y>.0){ vec2 y=vec2(atan(d.x,d.z)*24.,d.y*32./(.4+length(d.xz))); vec2 i=floor(y),k=fract(y)-.5; float r=h1(i); vec2 o=(vec2(h1(i+7.),h1(i+13.))-.5)*.7; float p=length(k-o); c+=vec3(.9,.95,1.)*step(.72,r)*smoothstep(.085,.0,p)*(.55+.45*sin(uT*(1.+r*2.)+r*40.))*uYil*smoothstep(.0,.25,d.y)*1.5; }
    float az=atan(d.x,-d.z)/6.28318+.5; vec4 b=textureLod(uGok,vec2(az+uT*.00022,clamp((d.y+.012)*1.72,0.,.995)),0.); vec3 bc=mix(uBlg,uBlt,smoothstep(.35,1.,b.g)); bc+=uGc*gn*pow(max(0.,s),6.)*.5; 
    float di=smoothstep(.99945,.99972,s)*gn; c+=vec3(1.,.92,.74)*di*5.*(1.-b.r); vec3 ay=normalize(uAy.xyz); float m=dot(d,ay); float md=smoothstep(.99925,.99955,m); vec3 mu=normalize(cross(ay,vec3(0.,1.,0.))); float kr=smoothstep(.0,.012,dot(d-ay,mu)+.013); c=mix(c,vec3(1.35,1.32,1.18),md*kr*uAy.w); c+=vec3(.5,.6,.9)*pow(max(0.,m),220.)*.35*uAy.w; 
    c=mix(c,bc,b.r*.9*smoothstep(.0,.05,d.y)); float a2=atan(d.x,-d.z)/6.28318+.5; float il=textureLod(uGok,vec2(a2,clamp((d.y+.004)*2.6,0.02,.995)),0.).b*step(-.004,d.y); c=mix(c,mix(ufuk(d),uUst*.8+uGk*.1,.42),il*.85*step(d.y,.2)); gl_FragColor=vec4(c,1.); }` });

/** Kaynakta tek kare küçük dalga/gürültü dokusu (RG eğim, B yükseklik, A ikinci gürültü): dikişsiz */
export function gurultu(n = 128) {
  const uret = (s, tohum) => { let x = tohum; const r = () => (x = (x * 16807) % 2147483647) / 2147483647, o = new Float32Array(n * n); for (let k = s, a = 1; k <= 32; k *= 2, a *= .55) { const g = Array.from({ length: k * k }, r), S = t => t * t * (3 - 2 * t); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n * k, v = j / n * k, a0 = u | 0, b0 = v | 0, fu = S(u - a0), fv = S(v - b0), G = (p, q) => g[(q % k) * k + p % k]; o[j * n + i] += a * ((G(a0, b0) * (1 - fu) + G(a0 + 1, b0) * fu) * (1 - fv) + (G(a0, b0 + 1) * (1 - fu) + G(a0 + 1, b0 + 1) * fu) * fv); } } let lo = 9, hi = -9; for (const v of o) { lo = Math.min(lo, v); hi = Math.max(hi, v); } return o.map(v => (v - lo) / (hi - lo)); };
  const h = uret(4, 77), k = uret(4, 1234), d = new Uint8Array(n * n * 4), S = (i, j) => h[((j + n) % n) * n + (i + n) % n]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = (j * n + i) * 4; d[q] = 128 + (S(i - 1, j) - S(i + 1, j)) * 640 / 2; d[q + 1] = 128 + (S(i, j - 1) - S(i, j + 1)) * 640 / 2; d[q + 2] = h[q / 4] * 255; d[q + 3] = k[q / 4] * 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
